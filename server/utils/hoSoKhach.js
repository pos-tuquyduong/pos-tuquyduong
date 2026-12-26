/**
 * HO-SO-2 — MỘT chỗ cho các ô hồ sơ khách thêm sau: email, giới tính, thông tin xuất hoá đơn. App KH (PUT /api/kh/toi) và quầy
 * (PUT /api/pos/v2/customers/:phone/ho-so) cùng gọi. Hàm chuan* trả giá trị đã chuẩn | null (xoá) | { loi: '<MÃ>' }.
 * Thông tin hoá đơn ở bảng riêng pos_khach_hoa_don (bước 062) — chỉ đọc / nhận khi công tắc `hoa_don_hien` = '1' (chủ quán bật).
 */
const { queryOne, run } = require('../database');
const { getNow } = require('./helpers');

const GIOI_TINH = ['nu', 'nam', 'khac', 'khong_noi'];
const KHOA_HOA_DON_HIEN = 'hoa_don_hien';
const TOI_DA = { EMAIL: 120, TEN_DON_VI: 200, DIA_CHI: 300 };
const MAU_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAU_MST = /^\d{10}(-\d{3})?$/;   // 10 số, hoặc 13 số dạng 0123456789-001 (chi nhánh)
const rong = (v) => v === null || v === undefined || (typeof v === 'string' && !v.trim());

/** Email: rỗng / null → null (xoá); không phải chuỗi, sai dạng, quá TOI_DA.EMAIL → EMAIL_SAI. Lưu chữ thường. */
function chuanEmail(v) {
  if (rong(v)) return null;
  if (typeof v !== 'string') return { loi: 'EMAIL_SAI' };
  const e = v.trim().toLowerCase();
  return e.length <= TOI_DA.EMAIL && MAU_EMAIL.test(e) ? e : { loi: 'EMAIL_SAI' };
}

/** Giới tính: null → null (bỏ); ngoài GIOI_TINH → GIOI_TINH_SAI. */
function chuanGioiTinh(v) {
  if (v === null) return null;
  return GIOI_TINH.includes(v) ? v : { loi: 'GIOI_TINH_SAI' };
}

/** Hoá đơn: null → null (xoá); tên đơn vị, MST, địa chỉ bắt buộc; email nhận tuỳ chọn. Sai bất kỳ ô nào → HOA_DON_SAI. */
function chuanHoaDon(o) {
  if (o === null) return null;
  const sai = { loi: 'HOA_DON_SAI' };
  if (!o || typeof o !== 'object' || Array.isArray(o)) return sai;
  const chu = (v, toiDa) => (typeof v === 'string' && v.trim() && v.trim().length <= toiDa ? v.trim() : null);
  const hd = { ten_don_vi: chu(o.ten_don_vi, TOI_DA.TEN_DON_VI), ma_so_thue: typeof o.ma_so_thue === 'string' ? o.ma_so_thue.trim() : '',
    dia_chi: chu(o.dia_chi, TOI_DA.DIA_CHI), email_nhan: chuanEmail(o.email_nhan) };
  if (!hd.ten_don_vi || !MAU_MST.test(hd.ma_so_thue) || !hd.dia_chi || (hd.email_nhan && hd.email_nhan.loi)) return sai;
  return hd;
}

const hoaDonBat = async () => (await queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_HOA_DON_HIEN]))?.value === '1';

async function docHoaDon(phone) {
  return (await queryOne('SELECT ten_don_vi, ma_so_thue, dia_chi, email_nhan FROM pos_khach_hoa_don WHERE phone = ?', [phone])) || null;
}

/** hd đã qua chuanHoaDon: null → xoá dòng; có → UPSERT (hai lượt cùng lúc không đụng khoá trùng). `csdl` (NHAT-KY-1): giao dịch của cửa quầy — mặc định module. */
async function ghiHoaDon(phone, hd, nguoi, csdl = { run }) {
  if (hd === null) return csdl.run('DELETE FROM pos_khach_hoa_don WHERE phone = ?', [phone]);
  return csdl.run(`INSERT INTO pos_khach_hoa_don (phone, ten_don_vi, ma_so_thue, dia_chi, email_nhan, sua_luc, sua_boi) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(phone) DO UPDATE SET ten_don_vi = excluded.ten_don_vi, ma_so_thue = excluded.ma_so_thue, dia_chi = excluded.dia_chi,
      email_nhan = excluded.email_nhan, sua_luc = excluded.sua_luc, sua_boi = excluded.sua_boi`,
  [phone, hd.ten_don_vi, hd.ma_so_thue, hd.dia_chi, hd.email_nhan, getNow(), nguoi]);
}

/**
 * Thân yêu cầu → { cot: { email?, gioi_tinh? }, hoaDon: undefined | null | hd } hoặc { loi }. Khoá nào có trong thân mới xét (MỘT vị từ cho
 * App và quầy). `hoa_don` khi công tắc tắt → HOA_DON_DANG_TAT. Không ghi gì — chỗ gọi ghi SAU khi mọi kiểm khác đã qua.
 */
async function docThanHoSo(b) {
  const cot = {};
  for (const [khoa, ham] of [['email', chuanEmail], ['gioi_tinh', chuanGioiTinh]]) {
    if (!(khoa in b)) continue;
    cot[khoa] = ham(b[khoa]);
    if (cot[khoa] && cot[khoa].loi) return cot[khoa];
  }
  if (!('hoa_don' in b)) return { cot };
  if (!(await hoaDonBat())) return { loi: 'HOA_DON_DANG_TAT' };
  const hoaDon = chuanHoaDon(b.hoa_don);
  return hoaDon && hoaDon.loi ? hoaDon : { cot, hoaDon };
}

module.exports = { GIOI_TINH, KHOA_HOA_DON_HIEN, TOI_DA, chuanEmail, chuanGioiTinh, chuanHoaDon, hoaDonBat, docHoaDon, ghiHoaDon, docThanHoSo };
