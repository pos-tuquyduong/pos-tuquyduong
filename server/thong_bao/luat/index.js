/**
 * THONG-BAO-KM-2 bước 3 — Gợi ý hôm nay + Tự động = DANH SÁCH LUẬT, mỗi luật một file (kế hoạch KM-1 bản 4 §2 luật 2). Thêm luật = thêm file + một dòng LUAT.
 *   goi_y:   { ma, ten, loai: 'goi_y', loaiTin, goiY(csdl, luc, loai) → [{ tin, so_khach? }] }        — GET /thong-bao/goi-y, người bấm Soạn → Gửi
 *   tu_dong: { ma, ten, loai: 'tu_dong', loaiTin, theMau, tinCanGui(csdl, luc) → { khoa, the, mo, gui_cho, het_han } | null } — nhịp gửi tự tạo tin
 * Tin của MỌI luật qua cùng phép kiểm nội dung + nhóm của tin soạn tay (duLieu.kiemNoiDung, nhom.dieuKienNhom) — không đường kiểm riêng.
 * Công tắc + chữ mẫu luật tự động ở tb_km_luat (bước 085); thiếu dòng → bật, chữ = mẫu của loại tin.
 */
const H = require('../hangSo');
const tinh = require('../tinh');
const nhom = require('../nhomKhach');
const duLieu = require('../duLieu');

const LUAT = [require('./monMoi'), require('./lauChuaGhe'), require('./gioVang')];

const docLoai = (csdl, ma) => csdl.queryOne('SELECT * FROM tb_km_loai WHERE ma = ?', [ma]);

/** Tin dựng từ luật có gửi được không → null | lời lỗi (cùng phép kiểm chữ / mo / nhóm của tin soạn tay; thời gian do người gửi chọn). */
async function loiTin(csdl, tin, luc) {
  const nd = await duLieu.kiemNoiDung(csdl, tin, luc);
  if (nd.loi) return nd.loi[2];
  return (await nhom.dieuKienNhom(csdl, tin.gui_cho, luc)) ? null : 'Nhóm khách không hợp lệ';
}

/** Gợi ý hôm nay: [{ ma, ten, tin, so_khach?, loi? }] — `loi` có khi chữ dựng ra không qua phép kiểm (vd tên món quá dài): màn mở Soạn để sửa. */
async function goiY(csdl, luc) {
  const kq = [];
  for (const l of LUAT.filter((x) => x.loai === 'goi_y')) {
    const loai = await docLoai(csdl, l.loaiTin);
    if (!loai || !Number(loai.bat)) continue;
    for (const g of await l.goiY(csdl, luc, loai)) {
      const loi = await loiTin(csdl, g.tin, luc);
      kq.push({ ma: l.ma, ten: l.ten, ...g, ...(loi ? { loi } : {}) });
    }
  }
  return kq;
}

/** Công tắc + chữ đang dùng của một luật tự động. */
async function docLuat(csdl, l) {
  const r = await csdl.queryOne('SELECT bat, tieu_de, noi_dung FROM tb_km_luat WHERE ma = ?', [l.ma]);
  if (r) return { bat: Number(r.bat) === 1, tieu_de: r.tieu_de, noi_dung: r.noi_dung };
  const loai = await docLoai(csdl, l.loaiTin);
  return { bat: true, tieu_de: loai ? loai.tieu_de_mau : '', noi_dung: loai ? loai.noi_dung_mau : '' };
}
/** Khối Tự động của /khoi-tao. */
const dsTuDong = (csdl) => Promise.all(LUAT.filter((l) => l.loai === 'tu_dong').map(async (l) => ({ ma: l.ma, ten: l.ten, ...(await docLuat(csdl, l)), the: Object.keys(l.theMau) })));

/** Sửa luật tự động { bat?, tieu_de?, noi_dung? } — chữ mẫu: thẻ chỉ trong theMau; điền giá trị dài nhất vẫn trong giới hạn. → {} | { loi } */
async function suaLuat(csdl, ma, b, ai, luc) {
  const l = LUAT.find((x) => x.loai === 'tu_dong' && x.ma === ma);
  if (!l) return { loi: [404, 'KHONG_TIM_THAY', 'Không có luật này'] };
  b = b || {};
  const cu = await docLuat(csdl, l);
  if (b.bat !== undefined && typeof b.bat !== 'boolean') return { loi: [400, 'TIN_KHONG_HOP_LE', 'Bật / tắt không hợp lệ'] };
  const moi = { bat: b.bat !== undefined ? b.bat : cu.bat, tieu_de: b.tieu_de !== undefined ? b.tieu_de : cu.tieu_de, noi_dung: b.noi_dung !== undefined ? b.noi_dung : cu.noi_dung };
  for (const truong of ['tieu_de', 'noi_dung']) {
    const la = tinh.theTrong(moi[truong]).filter((t) => !Object.prototype.hasOwnProperty.call(l.theMau, t));
    if (la.length) return { loi: [400, 'TIN_KHONG_HOP_LE', `Thẻ không dùng được: {${la.join('}, {')}}`] };
    // độ dài tính trên chữ ĐÃ điền giá trị dài nhất của thẻ (theMau) — chữ khách thật sự thấy
    if (typeof moi[truong] !== 'string' || !tinh.kiemChu(tinh.dienThe(moi[truong], l.theMau), H.GIOI_HAN[truong])) {
      return { loi: [400, 'TIN_KHONG_HOP_LE', `${truong === 'tieu_de' ? 'Tiêu đề' : 'Nội dung'} 1–${H.GIOI_HAN[truong]} ký tự (tính cả chữ điền vào thẻ), một dòng`] };
    }
    moi[truong] = moi[truong].trim();
  }
  await csdl.run(`INSERT INTO tb_km_luat (ma, bat, tieu_de, noi_dung, sua_boi, sua_luc) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(ma) DO UPDATE SET bat = excluded.bat, tieu_de = excluded.tieu_de, noi_dung = excluded.noi_dung, sua_boi = excluded.sua_boi, sua_luc = excluded.sua_luc`,
  [l.ma, moi.bat ? 1 : 0, moi.tieu_de, moi.noi_dung, ai.nguoi, luc]);
  return {};
}

/** Nhịp gửi gọi (công tắc quán bật): mỗi luật tự động đang bật cần gửi → MỘT tin hẹn bây giờ, tao_boi 'tu_dong'. INSERT OR IGNORE theo khoá
 *  tu_dong (UNIQUE) — nhịp sau / hai nhịp đua không tạo đôi. Chữ dựng ra không qua phép kiểm → bỏ, ghi log (không ném). */
async function chayTuDong(csdl, luc) {
  for (const l of LUAT.filter((x) => x.loai === 'tu_dong')) {
    try {
      const luat = await docLuat(csdl, l);
      const g = luat.bat ? await l.tinCanGui(csdl, luc) : null;
      if (!g) continue;
      const tin = { loai: l.loaiTin, tieu_de: tinh.dienThe(luat.tieu_de, g.the), noi_dung: tinh.dienThe(luat.noi_dung, g.the), mo: g.mo, gui_cho: g.gui_cho };
      const nd = await duLieu.kiemNoiDung(csdl, tin, luc);
      if (nd.loi) { console.error(`Thông báo tự động ${l.ma}: tin không hợp lệ —`, nd.loi[2]); continue; }
      await csdl.run(`INSERT OR IGNORE INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, het_han, gui_cho, hen_luc, trang_thai, tao_boi, tao_luc, tu_dong)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'hen', 'tu_dong', ?, ?)`, [nd.loai, nd.nhom, nd.tieu_de, nd.noi_dung, nd.mo, g.het_han || nd.hanMo, g.gui_cho, luc, luc, g.khoa]);
    } catch (e) {
      console.error(`Thông báo tự động ${l.ma}: lỗi —`, e && e.message);
    }
  }
}

module.exports = { LUAT, goiY, dsTuDong, suaLuat, chayTuDong };
