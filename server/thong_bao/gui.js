/**
 * THONG-BAO-KM-1 — nhịp gửi tin hẹn (B6). MỘT đường gửi: "Gửi ngay" = tin hen_luc = bây giờ, đi đúng đường của tin hẹn.
 * Nhịp (index.js batNhip sau initDatabase: ngay lúc khởi động rồi mỗi NHIP_MS — Render free ngủ thì thức dậy gửi bù):
 *   1. xoá dòng hộp tin quá GIU_HOP_NGAY; công tắc quán bật → luật tự động (luat/index.js chayTuDong) tạo tin hẹn bây giờ (khoá tu_dong chống đôi);
 *   2. tin 'hen' tới giờ: công tắc quán tắt → lo_gio cong_tac_tat (Q5) · het_han đã qua → lo_gio uu_dai_het (Q3) · giờ yên lặng → dời tới hết giờ yên
 *      lặng (chờ; tin tự động thì không dời — chỉ vào hộp tin) · `mo` không còn → lo_gio cho_mo_khong_con · còn lại: GIÀNH tin + LẬP danh sách nhận trong MỘT giao dịch (điều kiện trạng thái trong
 *      câu ghi, kiểm changes — hai nhịp / hai máy chủ đua thì một bên thắng) rồi gửi;
 *   3. tin 'dang_gui' có nhip_luc cũ hơn NHIP_CU_GIAY (làn chết vì khởi động lại / dừng vì giờ yên lặng) → giành lại bằng `nhip_luc = <cũ>` rồi gửi nốt.
 * Vòng gửi: mỗi lượt giành MỘT dòng 'cho' (changes), đọc máy ưu đãi LÚC GỬI, gửi qua guiMay (utils/thongBao.js), ghi tb_km_gui theo máy.
 * Trước mỗi khách: het_han qua → dòng còn lại lo_gio; giờ yên lặng → DỪNG, dòng còn lại vẫn 'cho' (chủ quán 10.12 câu 2–3: chờ hết giờ yên lặng).
 * Độc lập hàng đợi tin đơn (tin đơn không phải chờ). Mọi lỗi bắt ở đây, không ném ra ngoài nhịp.
 */
const csdl = require('../database');
const { getNow } = require('../utils/helpers');
const { guiMay } = require('../utils/thongBao');
const H = require('./hangSo');
const tinh = require('./tinh');
const { kiemMo } = require('./mo');
const nhom = require('./nhomKhach');
const { docCaiDatKm } = require('./duLieu');
const luat = require('./luat');
const goi = require('./loiGoi');

/** Thân tin đẩy. Tin mang tên (KHACH-TQ-1) đã được chỗ gọi thay lời gọi — chỉ tên và xưng hô của CHÍNH người nhận, không dữ liệu nào khác của khách. APNs: không badge / content-available, trường riêng NGOÀI aps. */
const thanTin = (t) => {
  const rieng = { loai: 'khuyen_mai', id: String(t.id), nhom: t.nhom, mo: t.mo };
  return { apns: { aps: { alert: { title: t.tieu_de, body: t.noi_dung }, sound: 'default' }, ...rieng }, webpush: { tieu_de: t.tieu_de, noi_dung: t.noi_dung, ...rieng } };
};

/** Máy được đẩy của một khách, đọc lúc gửi. */
async function mayCua(khachId, cd) {
  const m = nhom.mayUuDai(cd.bat_lai_luc);
  return csdl.query(`SELECT m.* FROM tb_thiet_bi m WHERE m.khach_id = ? AND ${m.sql} ORDER BY m.id`, [khachId, ...m.ts]);
}

/** Gửi một tin tới danh sách máy; mỗi máy một dòng tb_km_gui. → { so_may, so_ok } */
async function guiCacMay(t, dsMay, nhanId, luc) {
  const than = thanTin(t);
  let ok = 0;
  for (const may of dsMay) {
    const kq = await guiMay(may, than);
    if (kq.ok) ok++;
    await csdl.run('INSERT INTO tb_km_gui (tin_id, nhan_id, nen_tang, ket_qua, luc) VALUES (?, ?, ?, ?, ?)',
      [t.id, nhanId, tinh.nenTang(may), kq.ok ? 'ok' : kq.go ? 'go' : 'loi', luc]);
  }
  return { so_may: dsMay.length, so_ok: ok };
}

/** Câu ghi lên tin hẹn t (bản nhịp đã đọc): chỉ khi tin còn hẹn VÀ chưa bị Sửa từ lúc đọc (so_sua) — tin sửa giữa chừng để nhịp sau đọc lại. */
const CON_BAN_DOC = "id = ? AND trang_thai = 'hen' AND so_sua = ?";
const loGio = (t, lyDo) => csdl.run(`UPDATE tb_km_tin SET trang_thai = 'lo_gio', ly_do = ? WHERE ${CON_BAN_DOC}`, [lyDo, t.id, t.so_sua]);

// KHACH-TQ-1: nhóm "trong ngày" (Sinh nhật hôm nay) mà lúc gửi đã sang ngày khác với ngày hẹn (dời hết giờ yên lặng, máy chủ ngủ qua đêm, gửi nốt sáng hôm sau)
const quaNgay = (t, bay) => nhom.trongNgay(t.gui_cho) && bay.slice(0, 10) !== t.hen_luc.slice(0, 10);
/** Lý do DỪNG HẲN tin đang gửi (dòng còn lại lo_gio): công tắc quán tắt (Q5) · ưu đãi hết hạn (Q3) · đã qua ngày. Kiểm trước MỖI khách — cả lúc gửi nốt. */
const lyDoDung = (t, cd, bay) => (!cd.bat ? 'cong_tac_tat' : t.het_han && t.het_han <= bay ? 'uu_dai_het' : quaNgay(t, bay) ? H.LO_QUA_NGAY : null);

/** Vòng gửi của một tin đã giành. gio() = đồng hồ (gọi MỘT lần mỗi khách). Cài đặt đọc lại mỗi khách (chủ quán tắt công tắc giữa chừng → dừng ngay). */
async function guiTin(id, gio) {
  const t = await csdl.queryOne('SELECT * FROM tb_km_tin WHERE id = ?', [id]);
  let cuoi = t.nhip_luc;
  let dau = true;
  for (;;) {
    const bay = gio();
    cuoi = bay;
    const cd = await docCaiDatKm(csdl);
    // gửi nốt sau giờ yên lặng / làn chết: món ngừng bán, chương trình hết giữa chừng → không gửi tiếp (cùng kiemMo lúc bắt đầu)
    const lyDo = lyDoDung(t, cd, bay) || (dau && !(await kiemMo(csdl, t.mo, bay)) ? 'cho_mo_khong_con' : null);
    dau = false;
    if (lyDo) {
      await csdl.run("UPDATE tb_km_nhan SET trang_thai = 'lo_gio' WHERE tin_id = ? AND trang_thai = 'cho'", [id]);
      await csdl.run("UPDATE tb_km_tin SET ly_do = ? WHERE id = ? AND trang_thai = 'dang_gui'", [lyDo, id]);
      break;
    }
    const n = await csdl.queryOne("SELECT id, khach_id FROM tb_km_nhan WHERE tin_id = ? AND trang_thai = 'cho' ORDER BY id LIMIT 1", [id]);
    if (!n) break;   // hết dòng chờ (kể cả tin tự động lập trong giờ yên lặng: mọi dòng 'hop') → xong, không chờ giờ yên lặng
    if (tinh.trongGioYen(bay, cd)) return;   // chờ — nhịp sau (nhip_luc cũ) giành lại
    // giành dòng + dời luc sang giờ ĐẨY (trần ngày đếm theo ngày đẩy thật — gửi nốt sang ngày mới)
    if ((await csdl.run("UPDATE tb_km_nhan SET trang_thai = 'dang', luc = ? WHERE id = ? AND trang_thai = 'cho'", [bay, n.id])).changes !== 1) continue;
    if ((await nhom.daDay(csdl, n.khach_id, bay, n.id)) >= cd.toi_da_ngay) {   // hôm nay khách đã đủ trần (gửi nốt / hai tin đua) → chỉ vào hộp tin
      await csdl.run("UPDATE tb_km_nhan SET trang_thai = 'hop' WHERE id = ?", [n.id]);
      continue;
    }
    const chu = goi.coTen(t.noi_dung) ? goi.dienTen(t.noi_dung, await csdl.queryOne('SELECT * FROM pos_customers WHERE id = ?', [n.khach_id])) : t.noi_dung;
    await guiCacMay({ ...t, noi_dung: chu }, await mayCua(n.khach_id, cd), n.id, bay);
    await csdl.run("UPDATE tb_km_nhan SET trang_thai = 'da' WHERE id = ?", [n.id]);
    await csdl.run("UPDATE tb_km_tin SET nhip_luc = ? WHERE id = ? AND trang_thai = 'dang_gui'", [bay, id]);
  }
  await csdl.run(`UPDATE tb_km_tin SET trang_thai = 'xong', xong_luc = ? WHERE id = ? AND trang_thai = 'dang_gui'
    AND NOT EXISTS (SELECT 1 FROM tb_km_nhan WHERE tin_id = ? AND trang_thai = 'cho')`, [cuoi, id, id]);
}

/** Tin hẹn tới giờ: kiểm, giành + lập danh sách (một giao dịch), gửi. */
async function batDau(t, cd, luc, gio) {
  if (!cd.bat) return loGio(t, 'cong_tac_tat');
  if (t.het_han && t.het_han <= luc) return loGio(t, 'uu_dai_het');
  // tin TỰ ĐỘNG (luat/, vd Giờ vàng) trong giờ yên lặng: không dời (ưu đãi đã chạy) — lập danh sách với trần 0 → mọi khách chỉ vào hộp tin (B10)
  const yen = tinh.trongGioYen(luc, cd);
  const guiLuc = yen && !t.tu_dong ? tinh.hetGioYen(luc, cd) : luc;
  if (quaNgay(t, guiLuc)) return loGio(t, H.LO_QUA_NGAY);
  if (guiLuc !== luc) return csdl.run(`UPDATE tb_km_tin SET hen_luc = ? WHERE ${CON_BAN_DOC}`, [guiLuc, t.id, t.so_sua]);
  if (!(await kiemMo(csdl, t.mo, luc))) return loGio(t, 'cho_mo_khong_con');
  const dk = await nhom.dieuKienNhom(csdl, t.gui_cho, luc);
  if (!dk) return loGio(t, 'nhom_khong_con');
  const c = nhom.cauKhach(dk, cd, luc);
  const tx = await csdl.beginTransaction();
  try {
    const r = await tx.run(`UPDATE tb_km_tin SET trang_thai = 'dang_gui', nhip_luc = ?, bat_dau_luc = ? WHERE ${CON_BAN_DOC} AND hen_luc <= ?`,
      [luc, luc, t.id, t.so_sua, luc]);
    if (r.changes !== 1) { await tx.rollback(); return undefined; }
    // KHACH-TQ-1: tin mang tên chỉ tới khách có App và đang nhận Ưu đãi — người khác không nằm trong danh sách nhận (ngăn soạn đã nói rõ)
    await tx.run(`INSERT OR IGNORE INTO tb_km_nhan (tin_id, khach_id, luc, trang_thai) SELECT ?, khach_id, ?, ${nhom.TRANG_THAI_NHAN} FROM (${c.sql})${goi.coTen(t.noi_dung) ? ' WHERE co_may' : ''}`,
      [t.id, luc, yen ? 0 : cd.toi_da_ngay, ...c.ts]);
    await tx.commit();
  } catch (e) {
    await tx.rollback();
    throw e;
  }
  return guiTin(t.id, gio);
}

/** Một nhịp. gio = đồng hồ (mặc định getNow) — bài thử truyền đồng hồ giả. Không ném. */
async function chayNhip(gio = getNow) {
  try {
    const luc = gio();
    const cd = await docCaiDatKm(csdl);
    await csdl.run('DELETE FROM tb_km_nhan WHERE luc < ?', [tinh.congNgay(luc, -H.GIU_HOP_NGAY)]);
    if (cd.bat) await luat.chayTuDong(csdl, luc);   // THONG-BAO-KM-2: luật tự động tạo tin hẹn bây giờ → đi đúng đường gửi ngay dưới đây
    for (const t of await csdl.query("SELECT * FROM tb_km_tin WHERE trang_thai = 'hen' AND hen_luc <= ? ORDER BY hen_luc, id", [luc])) {
      try { await batDau(t, cd, luc, gio); } catch (e) { console.error(`Thông báo ưu đãi: lỗi tin ${t.id} —`, e && e.message); }
    }
    for (const t of await csdl.query("SELECT id, nhip_luc FROM tb_km_tin WHERE trang_thai = 'dang_gui' AND nhip_luc <= ? ORDER BY id", [tinh.congGiay(luc, -H.NHIP_CU_GIAY)])) {
      try {   // mỗi tin một try (như bước bắt đầu) — một tin lỗi không chặn các tin gửi nốt sau nó
        if ((await csdl.run("UPDATE tb_km_tin SET nhip_luc = ? WHERE id = ? AND trang_thai = 'dang_gui' AND nhip_luc = ?", [luc, t.id, t.nhip_luc])).changes === 1) {
          await guiTin(t.id, gio);
        }
      } catch (e) { console.error(`Thông báo ưu đãi: lỗi gửi nốt tin ${t.id} —`, e && e.message); }
    }
  } catch (e) {
    console.error('Thông báo ưu đãi: lỗi nhịp —', e && e.message);
  }
}

let henNhip = null;
/** Gọi MỘT lần sau initDatabase (index.js). */
function batNhip() {
  if (henNhip) return;
  chayNhip();
  henNhip = setInterval(() => { chayNhip(); }, H.NHIP_MS);
}

module.exports = { chayNhip, batNhip, batDau, guiTin, thanTin, mayCua, guiCacMay };
