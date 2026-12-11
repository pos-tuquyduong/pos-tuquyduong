/**
 * QUAN-TT-1 — hộp "Thông tin quán" (Cài đặt › Thông tin quán · Giờ mở cửa). HÀM THUẦN: nạp / dựng thân lưu / tìm chữ riêng của bill.
 * Trường ↔ khoá là bản sao của server/utils/thongTinQuan.js KHOA_QUAN (máy chủ kiểm + trả /api/kh/quan) — bài thử cong_cu/thu_QUANTT1.js so hai bên.
 * Tích "In trên hoá đơn" dùng CHUNG cờ ẩn của bill `invoice_an_<dòng>` (hoaDon.js). Địa chỉ + SĐT in chung MỘT dòng bill `dia_chi` → một tích chung.
 */
import { docChu, KHONG_AN } from './hoaDon.js';

// hoaDon: dòng bill in ô này (không có = không in). Dòng trong KHONG_AN (tên quán) luôn in.
export const O_QUAN = [
  { truong: 'ten', khoa: 'store_name', nhan: 'Tên quán', hoaDon: 'ten_quan' },
  { truong: 'dia_chi', khoa: 'store_address', nhan: 'Địa chỉ quán', hoaDon: 'dia_chi' },
  { truong: 'dien_thoai', khoa: 'store_phone', nhan: 'Số điện thoại', hoaDon: 'dia_chi' },
  { truong: 'zalo', khoa: 'store_zalo', nhan: 'Zalo' },
  { truong: 'email', khoa: 'store_email', nhan: 'Email' },
  { truong: 'ban_do', khoa: 'store_ban_do', nhan: 'Link chỉ đường Google Maps' },
  // QUAN-TT-2: thông tin pháp lý hộ kinh doanh (chân trang web) — màn vẽ dưới tiêu đề nhỏ riêng; máy chủ kiểm MST (MST_SAI) + trần
  { truong: 'ten_ho_kd', khoa: 'store_ten_ho_kd', nhan: 'Tên hộ kinh doanh', phapLy: true },
  { truong: 'so_dkhkd', khoa: 'store_so_dkhkd', nhan: 'Số GCN đăng ký hộ kinh doanh', phapLy: true },
  { truong: 'ngay_cap_dkhkd', khoa: 'store_ngay_cap_dkhkd', nhan: 'Ngày cấp', phapLy: true },
  { truong: 'noi_cap_dkhkd', khoa: 'store_noi_cap_dkhkd', nhan: 'Nơi cấp', phapLy: true },
  { truong: 'ma_so_thue', khoa: 'store_ma_so_thue', nhan: 'Mã số thuế', phapLy: true },
  { truong: 'nguoi_dai_dien', khoa: 'store_nguoi_dai_dien', nhan: 'Người đại diện', phapLy: true },
];
export const TIEN_TO_AN_WEB = 'store_web_an_';
const DONG_BILL = [...new Set(O_QUAN.map((o) => o.hoaDon).filter((d) => d && !KHONG_AN.includes(d)))];   // dòng bill có tích: ['dia_chi']

/** Cài đặt (GET /settings) → { gt: {trường: chữ}, web: {trường: hiện?}, hd: {dòng bill: in?} }. */
export function napQuan(s) {
  const { an } = docChu(s);
  return {
    gt: Object.fromEntries(O_QUAN.map((o) => [o.truong, String(s[o.khoa] ?? '')])),
    web: Object.fromEntries(O_QUAN.map((o) => [o.truong, String(s[TIEN_TO_AN_WEB + o.truong]) !== '1'])),
    hd: Object.fromEntries(DONG_BILL.map((d) => [d, !an[d]])),
  };
}

/** Trạng thái hộp → thân PUT /settings: mọi ô + cờ web từng ô ('1' = ẩn) + cờ ẩn bill (dạng "true"/"false" như Cài đặt in bill). */
export function thanLuuQuan(v) {
  return {
    ...Object.fromEntries(O_QUAN.map((o) => [o.khoa, v.gt[o.truong].trim()])),
    ...Object.fromEntries(O_QUAN.map((o) => [TIEN_TO_AN_WEB + o.truong, v.web[o.truong] ? '0' : '1'])),
    ...Object.fromEntries(DONG_BILL.map((d) => [`invoice_an_${d}`, v.hd[d] ? 'false' : 'true'])),
  };
}

/** Bill đang in chữ riêng (Cài đặt in bill) khác chữ theo Thông tin quán → [{ khoa, chu }]. So bằng docChu: đúng thứ bill thật in. */
export function chuRiengHoaDon(s) {
  const { chu } = docChu(s);
  return ['ten_quan', 'dia_chi'].map((d) => `invoice_chu_${d}`).filter((khoa) => Object.prototype.hasOwnProperty.call(s, khoa)).flatMap((khoa) => {
    const { [khoa]: _bo, ...khongRieng } = s;
    const d = khoa.slice('invoice_chu_'.length);
    return chu[d] !== docChu(khongRieng).chu[d] ? [{ khoa, chu: chu[d] }] : [];
  });
}
