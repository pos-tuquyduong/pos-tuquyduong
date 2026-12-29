/**
 * KENH-1a — đường /api/pos/kenh: nhận yêu cầu, kiểm quyền (ở MÁY CHỦ), gọi tinh.js / duLieu.js.
 * - GET  /             kênh ĐANG BẬT + bảng giá kênh (quầy — chỉ để hiển thị; máy chủ tính lại lúc ghi đơn). Mọi nhân viên đăng nhập.
 * - GET  /tat-ca       mọi kênh + giá riêng (Cài đặt › Kênh bán) — manage_products.
 * - POST /  · PUT /:id · PUT /:id/gia-rieng   CHỈ chủ quán + PIN chủ quán (% kênh / giá riêng là lối đổi tiền — khuôn goi-nap.js), nhật ký Cài đặt.
 * - POST /ban-san     COMBO-1d: bảng điều khiển sàn — tick bán + giá riêng của nhiều món / combo, % cộng giá và bật / tắt của các sàn, MỘT lần lưu, MỘT giao dịch;
 *                      cùng cổng chủ quán + PIN + nhật ký với giá riêng món. /:id/gia-rieng giữ cho máy quầy còn mở bản màn cũ.
 * - POST /don          tạo đơn sàn — mọi nhân viên đăng nhập (chủ quán 01.11: ai nhập cũng được). Thân / dòng chỉ nhận DANH SÁCH TRẮNG khoá: không
 *                      SĐT, ví, điểm, voucher, mã, gói, nạp, gift, giao… (khoá lạ → 400 KENH_KHONG_NHAN — tự chặn cả khoá thêm sau này).
 *                      MỘT giao dịch qua chongTrung.motLan — `ma_gui` BẮT BUỘC (bấm hai lần / mạng chập gửi lại → kết quả lần đầu, không đơn thứ hai).
 * - GET  /bao-cao      KENH-1b: báo cáo kênh kỳ × kênh (ngày / tuần / tháng) — view_reports.
 * - POST /doi-soat     KENH-1b: ghi số "sàn đã chuyển" của một kênh trong một tuần — view_reports (cùng quyền ghi sổ két). Sổ CHỈ THÊM (sửa = dòng mới),
 *                      `ma_gui` BẮT BUỘC (motLan), danh sách trắng khoá thân. Kênh đã tắt vẫn ghi được (tiền tuần cũ vẫn về).
 */
const express = require('express');
const csdl = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { loiGhi } = require('../routes/wallets');
const { getNow, getToday, addDaysToDateString } = require('../utils/helpers');
const { tinhKy, TRAN_KET } = require('../utils/doiSoat');   // KENH-1b: kỳ tuần thứ Hai–CN + trần số tiền nhập tay (một chỗ)
const { chiChuHoac, xacNhanPin } = require('../utils/quyenThem');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_ho_kenh (PIN duyệt của mình)
const { motLan } = require('../utils/chongTrung');
const { laTrungKhoa } = require('../kho/tinh');
const nk = require('../utils/nhatKyCaiDat');
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const { xemTheoHo } = require('../ho/loc');
const { laDongCombo, GIOI_HAN: GIOI_HAN_COMBO } = require('../utils/combo');   // COMBO-1d

const router = express.Router();
const KHOA_THAN = ['kenh_id', 'ma_san', 'ten_khach', 'giam_quan', 'items', 'ma_gui'];
const KHOA_DONG = ['product_id', 'sx_product_type', 'sx_product_id', 'quantity', 'co', 'topping', 'note', 'gia_sua'];
const KHOA_DONG_COMBO = ['combo_id', 'quantity', 'note', 'chon', 'gia_sua'];   // COMBO-1d: dòng combo (chọn món từng ô; không giá, không chênh)
const KHOA_KENH = ['ten', 'tien_to', 'mau', 'bat', 'cong_pn', 'phi_pn', 'thue_pn', 'thu_tu'];
const PN_TOI_DA = 1000;   // % phần nghìn: 0–100%
const TEN_TOI_DA = 40;
const TEN_KHACH_TOI_DA = 60;

const loi = (res, status, code, error) => res.status(status).json({ error, code });
const laDoiTuong = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const khoaLa = (o, ds) => Object.keys(o).filter((k) => !ds.includes(k));
const chiChuQuan = chiChuHoac('qt_ho_kenh', 'Chỉ chủ quán thêm / sửa kênh bán và giá kênh');
/** PIN chủ quán (quản lý được trao: PIN duyệt) — gọi SAU khi kiểm dữ liệu (gõ sai không tốn lượt PIN). Sai → gửi lỗi, trả false. */
async function quaPin(req, res) {
  const sai = await xacNhanPin(req.user, req.body?.pin);
  if (!sai) return true;
  res.status(sai[0]).json({ error: sai[2], code: sai[1] });
  return false;
}
const nkKenh = (id) => ({ cua: 'kenh', man: 'Kênh bán', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, ten AS _ten, ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu FROM pos_kenh WHERE id = ?`,
    [Number(id ?? kq.lastInsertRowid)])) });
const nkGiaRieng = (kenhId, spId) => ({ cua: 'kenh', man: 'Kênh bán', chup: (tx) => nk.chupDong(tx, `SELECT p.id AS _id,
  (SELECT ten FROM pos_kenh WHERE id = ?) || ' › ' || p.name AS _ten, (SELECT gia FROM pos_gia_kenh WHERE kenh_id = ? AND product_id = p.id) AS gia_rieng
  FROM pos_products p WHERE p.id = ?`, [kenhId, kenhId, spId]) });

/** COMBO-1d: nhật ký mục "Bán trên sàn" — mỗi (kênh, món / combo) vừa lưu một dòng "GrabFood › <tên>" (bán trên sàn, giá riêng). */
const SQL_BAN_SAN = {
  combo: `SELECT k.id || ':combo:' || c.id AS _id, k.ten || ' › ' || c.ten AS _ten, COALESCE(x.ban_san, 0) AS ban_san, x.gia_rieng FROM pos_kenh k JOIN pos_chuong_trinh c ON c.id = ?
     LEFT JOIN pos_combo_kenh x ON x.kenh_id = k.id AND x.chuong_trinh_id = c.id`,
  mon: `SELECT k.id || ':mon:' || p.id AS _id, k.ten || ' › ' || p.name AS _ten, CASE WHEN n.product_id IS NULL THEN 1 ELSE 0 END AS ban_san, g.gia AS gia_rieng FROM pos_kenh k JOIN pos_products p ON p.id = ?
     LEFT JOIN pos_mon_ngung_kenh n ON n.kenh_id = k.id AND n.product_id = p.id LEFT JOIN pos_gia_kenh g ON g.kenh_id = k.id AND g.product_id = p.id`,
};
const nkBanSan = (ds, kenh) => ({ cua: 'kenh', man: 'Bán trên sàn', chup: async (tx) => {
  const ra = {};
  for (const k of kenh) Object.assign(ra, await nk.chupDong(tx, 'SELECT id AS _id, ten AS _ten, bat, cong_pn FROM pos_kenh WHERE id = ?', [k.id]));
  for (const d of ds) Object.assign(ra, await nk.chupDong(tx, SQL_BAN_SAN[d.loai], [d.id]));
  return ra;
} });

/** Kênh đủ trường (sau khi gộp phần sửa vào kênh cũ) → { kenh } chuẩn hoá | { sai: lời }. */
function kiemKenh(g) {
  const ten = typeof g.ten === 'string' ? g.ten.trim() : '';
  if (!ten || ten.length > TEN_TOI_DA) return { sai: `Tên kênh không được trống (tối đa ${TEN_TOI_DA} ký tự)` };
  const tienTo = tinh.kiemTienTo(g.tien_to);
  if (!tienTo) return { sai: 'Tiền tố 1–4 chữ cái, không dùng HD / APP (số hoá đơn của quầy / App)' };
  if (typeof g.mau !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(g.mau)) return { sai: 'Màu dạng #RRGGBB' };
  if (![0, 1, true, false].includes(g.bat)) return { sai: 'Bật / tắt không hợp lệ' };
  for (const k of ['cong_pn', 'phi_pn', 'thue_pn']) {
    if (!tinh.soNguyenKhongAm(g[k]) || g[k] > PN_TOI_DA) return { sai: '% cộng giá / phí / thuế: số nguyên phần nghìn từ 0 tới 1000 (25% = 250)' };
  }
  if (!Number.isInteger(g.thu_tu)) return { sai: 'Thứ tự phải là số nguyên' };
  return { kenh: { ...g, ten, tien_to: tienTo, bat: g.bat === true || g.bat === 1 ? 1 : 0 } };
}

/** Danh sách kênh kèm bảng giá: chiBat = chỉ kênh đang bật (màn Bán hàng) · false = mọi kênh (Cài đặt). */
const traKenh = (chiBat) => async (req, res) => {
  try {
    const ds = await duLieu.dsKenh(csdl, chiBat);
    const cb = ds.length ? await duLieu.comboChung(csdl, chiBat) : [];
    const kem = async (k) => {
      const bang = await duLieu.bangGia(csdl, k, cb);
      return { ...k, bang_gia: chiBat ? { ...bang, combo: bang.combo.filter((c) => c.ban) } : bang };   // quầy chỉ thấy combo đang bán ở kênh đó
    };
    res.json({ data: await Promise.all(ds.map(kem)) });
  } catch (err) {
    loiMayChu(res, err, 'đọc kênh bán');
  }
};
router.get('/', authenticate, traKenh(true));
router.get('/tat-ca', authenticate, checkPermission('manage_products'), traKenh(false));

router.post('/', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {};
    const k = kiemKenh({ ten: b.ten, tien_to: b.tien_to, mau: b.mau, bat: b.bat ?? 0, cong_pn: b.cong_pn, phi_pn: b.phi_pn, thue_pn: b.thue_pn, thu_tu: b.thu_tu ?? 0 });
    if (k.sai) return loi(res, 400, 'KENH_SAI', k.sai);
    if (!(await quaPin(req, res))) return undefined;
    const g = k.kenh;
    const now = getNow();
    const r = await nk.ghi(req, nkKenh(), (tx) => tx.run(`INSERT INTO pos_kenh (ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu, luc_tao, luc_sua)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [g.ten, g.tien_to, g.mau, g.bat, g.cong_pn, g.phi_pn, g.thue_pn, g.thu_tu, now, now]));
    return res.json({ success: true, data: await duLieu.docKenh(csdl, Number(r.lastInsertRowid)) });
  } catch (err) {
    if (laTrungKhoa(err)) return loi(res, 400, 'TIEN_TO_TRUNG', 'Tiền tố này đã có kênh khác dùng');
    return loiGhi(res, err);
  }
});

router.put('/:id', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {};
    const cu = await duLieu.docKenh(csdl, Number(req.params.id));
    if (!cu) return loi(res, 404, 'KENH_KHONG_CO', 'Không có kênh này');
    const g = { ...cu };
    for (const x of KHOA_KENH) if (b[x] !== undefined) g[x] = b[x];
    const k = kiemKenh(g);
    if (k.sai) return loi(res, 400, 'KENH_SAI', k.sai);
    if (!(await quaPin(req, res))) return undefined;
    const m = k.kenh;
    await nk.ghi(req, nkKenh(cu.id), (tx) => tx.run(`UPDATE pos_kenh SET ten = ?, tien_to = ?, mau = ?, bat = ?, cong_pn = ?, phi_pn = ?, thue_pn = ?, thu_tu = ?,
      luc_sua = ? WHERE id = ?`, [m.ten, m.tien_to, m.mau, m.bat, m.cong_pn, m.phi_pn, m.thue_pn, m.thu_tu, getNow(), cu.id]));
    return res.json({ success: true, data: await duLieu.docKenh(csdl, cu.id) });
  } catch (err) {
    if (laTrungKhoa(err)) return loi(res, 400, 'TIEN_TO_TRUNG', 'Tiền tố này đã có kênh khác dùng');
    return loiGhi(res, err);
  }
});

/** Giá riêng một món ở một kênh (cỡ Thường): `gia` số nguyên > 0, hoặc null = bỏ giá riêng (về giá theo %). */
router.put('/:id/gia-rieng', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {};
    const kenh = await duLieu.docKenh(csdl, Number(req.params.id));
    if (!kenh) return loi(res, 404, 'KENH_KHONG_CO', 'Không có kênh này');
    const sp = Number.isInteger(b.product_id) ? await csdl.queryOne('SELECT id FROM pos_products WHERE id = ? AND is_active = 1', [b.product_id]) : null;
    if (!sp) return loi(res, 400, 'GIA_RIENG_SAI', 'Món không tồn tại hoặc đã ngừng bán');
    if (b.gia !== null && !(Number.isInteger(b.gia) && b.gia > 0)) return loi(res, 400, 'GIA_RIENG_SAI', 'Giá riêng là số đồng nguyên lớn hơn 0 (để trống = theo %)');
    if (!(await quaPin(req, res))) return undefined;
    await nk.ghi(req, nkGiaRieng(kenh.id, sp.id), (tx) => (b.gia === null
      ? tx.run('DELETE FROM pos_gia_kenh WHERE kenh_id = ? AND product_id = ?', [kenh.id, sp.id])
      : tx.run('INSERT OR REPLACE INTO pos_gia_kenh (kenh_id, product_id, gia) VALUES (?, ?, ?)', [kenh.id, sp.id, b.gia])));
    return res.json({ success: true, data: { ...kenh, bang_gia: await duLieu.bangGia(csdl, kenh) } });
  } catch (err) {
    return loiGhi(res, err);
  }
});

// ─── COMBO-1d (chủ quán 27.12 18:28: "một phần quản lý riêng cho sàn, vào mục đó rồi chọn món rồi set các giá") — mục "Bán trên sàn": sửa nhiều món / combo, lưu MỘT lần ───
const BAN_SAN_TOI_DA = 500;   // món + combo trong một lần lưu
const SQL_DOI_TUONG = {
  mon: 'SELECT id, 1 AS so_o FROM pos_products WHERE id = ? AND COALESCE(da_xoa, 0) = 0',
  combo: "SELECT id, json_array_length(o) AS so_o FROM pos_chuong_trinh WHERE id = ? AND kieu = 'combo'",
};
/** Danh sách sàn của một món / combo → câu lỗi | null. giá: số nguyên, ít nhất 1đ mỗi món (combo) — hoặc null = máy tự tính theo %. */
function kiemSan(ds, soO, coKenh) {
  if (!Array.isArray(ds) || !ds.length || !ds.every(laDoiTuong)) return 'Chưa có sàn nào để lưu';
  if (ds.some((x) => khoaLa(x, ['kenh_id', 'ban', 'gia']).length || typeof x.ban !== 'boolean')) return 'Bán / không bán không hợp lệ';
  if (ds.some((x) => !coKenh.has(x.kenh_id)) || new Set(ds.map((x) => x.kenh_id)).size !== ds.length) return 'Không có sàn này';
  return ds.some((x) => x.gia !== null && !(Number.isInteger(x.gia) && x.gia >= soO && x.gia <= GIOI_HAN_COMBO.GIA_TOI_DA))
    ? `Giá trên sàn là số đồng nguyên từ ${soO} tới ${GIOI_HAN_COMBO.GIA_TOI_DA.toLocaleString('vi-VN')} (để trống = máy tự tính)` : null;
}
/** Phần `kenh` của lần lưu: [{ id, cong_pn?, bat? }] — chỉ % cộng giá và bật / tắt (tên, màu, phí, thuế sửa ở PUT /:id). → câu lỗi | null */
function kiemKenhSan(ds, coKenh) {
  if (!ds.every(laDoiTuong) || ds.some((k) => khoaLa(k, ['id', 'cong_pn', 'bat']).length || (k.cong_pn === undefined && k.bat === undefined))) return 'Phần sàn không hợp lệ';
  if (ds.some((k) => !coKenh.has(k.id)) || new Set(ds.map((k) => k.id)).size !== ds.length) return 'Không có sàn này';
  if (ds.some((k) => k.cong_pn !== undefined && !(Number.isInteger(k.cong_pn) && k.cong_pn >= 0 && k.cong_pn <= PN_TOI_DA))) return 'Phần trăm cộng giá từ 0 tới 100, tối đa một chữ số sau dấu phẩy';
  return ds.some((k) => k.bat !== undefined && k.bat !== 0 && k.bat !== 1) ? 'Bật / tắt không hợp lệ' : null;
}
/** POST { ds: [{ loai: 'mon' | 'combo', id, san: [{ kenh_id, ban, gia }] }], kenh: [{ id, cong_pn?, bat? }], pin } — cả lần lưu trong một giao dịch; sai một chỗ thì không ghi gì. */
router.post('/ban-san', authenticate, chiChuQuan, async (req, res) => {
  try {
    const b = laDoiTuong(req.body) ? req.body : {}, { ds, kenh = [] } = b;
    if (!Array.isArray(ds) || !Array.isArray(kenh) || !(ds.length + kenh.length) || ds.length > BAN_SAN_TOI_DA || !ds.every(laDoiTuong)) return loi(res, 400, 'BAN_SAN_SAI', 'Chưa có món nào để lưu');
    if (new Set(ds.map((d) => `${d.loai}:${d.id}`)).size !== ds.length) return loi(res, 400, 'BAN_SAN_SAI', 'Một món gửi hai lần');
    const coKenh = new Set((await duLieu.dsKenh(csdl, false)).map((k) => Number(k.id)));
    const saiKenh = kiemKenhSan(kenh, coKenh);
    if (saiKenh) return loi(res, 400, 'BAN_SAN_SAI', saiKenh);
    for (const d of ds) {
      const sql = Object.prototype.hasOwnProperty.call(SQL_DOI_TUONG, d.loai) ? SQL_DOI_TUONG[d.loai] : null;
      const co = sql && Number.isInteger(d.id) ? await csdl.queryOne(sql, [d.id]) : null;
      if (!co) return loi(res, 400, 'BAN_SAN_SAI', 'Không thấy món / combo này');
      const sai = kiemSan(d.san, Number(co.so_o), coKenh);
      if (sai) return loi(res, 400, 'BAN_SAN_SAI', sai);
    }
    if (!(await quaPin(req, res))) return undefined;
    await nk.ghi(req, nkBanSan(ds, kenh), async (tx) => {
      for (const k of kenh) await tx.run('UPDATE pos_kenh SET cong_pn = COALESCE(?, cong_pn), bat = COALESCE(?, bat), luc_sua = ? WHERE id = ?', [k.cong_pn ?? null, k.bat ?? null, getNow(), k.id]);
      for (const d of ds) await duLieu.ghiBanSan(tx, d.loai, d.id, d.san);
    });
    return res.json({ success: true });
  } catch (err) {
    return loiGhi(res, err);
  }
});

/** Lỗi thân đơn sàn trước giao dịch → [status, code, lời] | null. */
function kiemThanDon(b) {
  if (!laDoiTuong(b)) return [400, 'KENH_KHONG_NHAN', 'Đơn sàn không hợp lệ'];
  const la = khoaLa(b, KHOA_THAN);
  if (la.length) return [400, 'KENH_KHONG_NHAN', `Đơn sàn không nhận: ${la.join(', ')} (không khách, ví, điểm, mã, voucher, gói, giao)`];
  if (!Array.isArray(b.items) || !b.items.length) return [400, 'GIO_TRONG', 'Đơn chưa có món'];
  for (const d of b.items) {
    if (!laDoiTuong(d)) return [400, 'KENH_KHONG_NHAN', 'Dòng món không hợp lệ'];
    const laDong = khoaLa(d, laDongCombo(d) ? KHOA_DONG_COMBO : KHOA_DONG);
    if (laDong.length) return [400, 'KENH_KHONG_NHAN', `Đơn sàn không nhận: ${laDong.join(', ')}`];
    if (d.gia_sua !== undefined && !tinh.soNguyenKhongAm(d.gia_sua)) return [400, 'GIA_SUA_SAI', 'Giá sửa là số đồng nguyên từ 0'];
  }
  if (b.ma_gui === undefined || b.ma_gui === null) return [400, 'KHOA_GUI_SAI', 'Mã lượt bấm không hợp lệ'];
  if (!tinh.chuanMaSan(b.ma_san)) return [400, 'MA_SAN_SAI', 'Gõ mã đơn của sàn (chữ, số, - hoặc #; tối đa 30 ký tự)'];
  if (b.ten_khach != null && (typeof b.ten_khach !== 'string' || b.ten_khach.trim().length > TEN_KHACH_TOI_DA)) {
    return [400, 'TEN_KHACH_SAI', `Tên khách tối đa ${TEN_KHACH_TOI_DA} ký tự`];
  }
  if (b.giam_quan !== undefined && !tinh.soNguyenKhongAm(b.giam_quan)) return [400, 'GIAM_QUAN_SAI', 'Giảm quán chịu là số đồng nguyên từ 0'];
  if (!Number.isInteger(b.kenh_id)) return [400, 'KENH_SAI', 'Kênh không hợp lệ — chọn lại kênh'];
  return null;
}

router.post('/don', authenticate, async (req, res) => {
  try {
    const b = req.body;
    const sai = kiemThanDon(b);
    if (sai) return loi(res, ...sai);
    const nguoi = req.user.username;
    const maSan = String(b.ma_san).trim();
    const maSanChuan = tinh.chuanMaSan(b.ma_san);
    const tenKhach = b.ten_khach ? b.ten_khach.trim() : null;
    const giam = b.giam_quan ?? 0;
    const kq = await motLan({ ma: b.ma_gui, duong: 'kenh/don', nguoi, than: { kenh_id: b.kenh_id, ma_san: maSanChuan, ten_khach: tenKhach, giam, items: b.items } },
      async (tx) => {
        const kenh = await duLieu.docKenh(tx, b.kenh_id);
        if (!kenh || Number(kenh.bat) !== 1) return { huy: true, status: 400, body: { error: 'Kênh này đang tắt — bật ở Cài đặt › Bán trên sàn', code: 'KENH_TAT' } };
        const d = await duLieu.dungDong(tx, { kenh, items: b.items, nguoi });
        if (d.loi) return { huy: true, ...d.loi };
        const tien = tinh.tienDon(d.dong, giam, kenh.phi_pn, kenh.thue_pn);
        if (giam > tien.tong_gia_kenh) {
          return { huy: true, status: 400, body: { error: 'Giảm quán chịu không lớn hơn tổng giá kênh', code: 'GIAM_QUAN_SAI' } };
        }
        const now = getNow();
        const r = await duLieu.ghiDonSan(tx, { kenh, maSan, maSanChuan, tenKhach, giam, dong: d.dong, combo: d.combo, tien }, { nguoi, now });
        if (r.trung) {
          const cu = await duLieu.donCuaMaSan(tx, kenh.id, maSanChuan);
          return { huy: true, status: 409, body: { code: 'MA_SAN_TRUNG',
            error: `Mã đơn ${kenh.ten} ${maSanChuan} đã nhập${cu ? ` lúc ${cu.luc.slice(11, 16)} ${cu.luc.slice(8, 10)}/${cu.luc.slice(5, 7)} (đơn ${cu.code.split('-').pop()})` : ''}` } };
        }
        if (r.loi) return { huy: true, ...r.loi };
        return { status: 200, body: { success: true, order: r.order } };
      });
    return res.status(kq.status).json(kq.body);
  } catch (err) {
    return loiGhi(res, err);
  }
});

// ─── KENH-1b — báo cáo kênh + sổ "sàn đã chuyển" ───
const BAO_CAO_TOI_DA_NGAY = 366;   // khoảng báo cáo dài nhất (ngày) — chặn một yêu cầu đọc cả sổ
const GHI_CHU_TOI_DA = 200;
const KHOA_CHUYEN = ['kenh_id', 'tuan_tu', 'so_tien', 'ghi_chu', 'ma_gui'];
const MAU_NGAY = /^\d{4}-\d{2}-\d{2}$/;
const ngayDung = (s) => typeof s === 'string' && MAU_NGAY.test(s) && addDaysToDateString(s, 0) === s;   // 2026-02-30 → không
const soNgay = (tu, den) => Math.round((Date.parse(den + 'T00:00:00Z') - Date.parse(tu + 'T00:00:00Z')) / 864e5) + 1;

router.get('/bao-cao', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const hom = getToday();
    const { nhom = 'tuan', tu = hom, den = hom, kenh_id: kenhGo } = req.query;
    if (!['ngay', 'tuan', 'thang'].includes(nhom)) return loi(res, 400, 'BAO_CAO_SAI', 'Nhóm chỉ nhận ngay, tuan hoặc thang');
    if (!ngayDung(tu) || !ngayDung(den) || tu > den) return loi(res, 400, 'BAO_CAO_SAI', 'Ngày không đúng dạng YYYY-MM-DD (từ ≤ đến)');
    if (soNgay(tu, den) > BAO_CAO_TOI_DA_NGAY) return loi(res, 400, 'BAO_CAO_SAI', `Khoảng báo cáo tối đa ${BAO_CAO_TOI_DA_NGAY} ngày`);
    if (kenhGo !== undefined && kenhGo !== '' && !/^\d+$/.test(String(kenhGo))) return loi(res, 400, 'BAO_CAO_SAI', 'Kênh không hợp lệ');
    const kenhId = kenhGo === undefined || kenhGo === '' ? null : Number(kenhGo);
    const kyTu = tinhKy(nhom, tu).tu, kyDen = tinhKy(nhom, den).den;
    // tháng: tuần cuối bắt đầu trong tháng vắt sang tháng sau — đọc đơn tới hết tuần đó để tính dự kiến về của tuần
    const docDen = nhom === 'thang' ? addDaysToDateString(kyDen, 6) : kyDen;
    const { ho, doc, kem } = await xemTheoHo(csdl);   // DONVI-1c: đơn sàn của hộ đang bán; tiền sàn đã chuyển là của cả quán
    const don = await duLieu.donBaoCao({ query: doc }, kyTu, docDen, kenhId);
    const donVe = ho && nhom !== 'ngay' ? await duLieu.donBaoCao(csdl, kyTu, docDen, kenhId) : null;
    const chuyen = nhom === 'ngay' ? [] : await duLieu.chuyenTrongKhoang(csdl, kyTu, kyDen, kenhId);
    const dong = tinh.gomBaoCao(don, chuyen, { donVe, nhom, tu: kyTu, den: kyDen, kyCua: (n) => tinhKy(nhom, n), tuanCua: (n) => tinhKy('tuan', n) });
    if (nhom === 'ngay') for (const d of dong) for (const x of ['da_chuyen', 'lech', 'do', 'chua_ghi']) delete d[x];
    return res.json({ nhom, tu: kyTu, den: kyDen, lech_to_do: tinh.LECH_TO_DO, dong, ...kem });
  } catch (err) {
    return loiMayChu(res, err, 'đọc báo cáo kênh');
  }
});

/** Lỗi thân POST /doi-soat trước giao dịch → [status, code, lời] | null. */
function kiemThanChuyen(b) {
  if (!laDoiTuong(b)) return [400, 'CHUYEN_KHONG_NHAN', 'Dữ liệu không hợp lệ'];
  const la = khoaLa(b, KHOA_CHUYEN);
  if (la.length) return [400, 'CHUYEN_KHONG_NHAN', `Không nhận: ${la.join(', ')}`];
  if (b.ma_gui === undefined || b.ma_gui === null) return [400, 'KHOA_GUI_SAI', 'Mã lượt bấm không hợp lệ'];
  if (!Number.isInteger(b.kenh_id)) return [400, 'KENH_SAI', 'Kênh không hợp lệ'];
  if (!ngayDung(b.tuan_tu) || tinhKy('tuan', b.tuan_tu).tu !== b.tuan_tu || b.tuan_tu > getToday()) {
    return [400, 'TUAN_SAI', 'Tuần ghi bằng ngày THỨ HAI (YYYY-MM-DD) của một tuần đã bắt đầu'];
  }
  if (!tinh.soNguyenKhongAm(b.so_tien) || b.so_tien > TRAN_KET) {
    return [400, 'DOI_SOAT_SO_TIEN_SAI', `Số tiền là số đồng nguyên từ 0 đến ${TRAN_KET.toLocaleString('vi-VN')}`];
  }
  if (b.ghi_chu != null && (typeof b.ghi_chu !== 'string' || b.ghi_chu.trim().length > GHI_CHU_TOI_DA)) {
    return [400, 'GHI_CHU_SAI', `Ghi chú tối đa ${GHI_CHU_TOI_DA} ký tự`];
  }
  return null;
}

router.post('/doi-soat', authenticate, checkPermission('view_reports'), async (req, res) => {
  try {
    const b = req.body;
    const sai = kiemThanChuyen(b);
    if (sai) return loi(res, ...sai);
    const ghiChu = b.ghi_chu ? b.ghi_chu.trim() || null : null;
    const nguoi = req.user.username;
    const kq = await motLan({ ma: b.ma_gui, duong: 'kenh/doi-soat', nguoi, than: { kenh_id: b.kenh_id, tuan_tu: b.tuan_tu, so_tien: b.so_tien, ghi_chu: ghiChu } },
      async (tx) => {
        if (!(await duLieu.docKenh(tx, b.kenh_id))) return { huy: true, status: 400, body: { error: 'Kênh không tồn tại', code: 'KENH_SAI' } };
        const chuyen = await duLieu.ghiChuyen(tx, { kenhId: b.kenh_id, tuanTu: b.tuan_tu, soTien: b.so_tien, ghiChu, nguoi, luc: getNow() });
        const den = addDaysToDateString(b.tuan_tu, 6);
        const ve = (await duLieu.donBaoCao(tx, b.tuan_tu, den, b.kenh_id))
          .filter(tinh.vaoTien).reduce((s, d) => s + Number(d.du_kien_ve), 0);
        return { status: 200, body: { success: true, chuyen, du_kien_ve: ve, ...tinh.lechSan(chuyen.so_tien, ve) } };
      });
    return res.status(kq.status).json(kq.body);
  } catch (err) {
    return loiGhi(res, err);
  }
});

module.exports = router;
module.exports.KHOA_THAN = KHOA_THAN;
module.exports.KHOA_DONG = KHOA_DONG;
