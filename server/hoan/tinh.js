/**
 * HOAN-TIEN-2 — phép tính THUẦN của hoàn tiền có duyệt (không đọc / ghi CSDL). Bài thử cong_cu/thu_HOANTIEN2.js.
 * Ba cách (chủ quán duyệt Q1 17.12): tiền mặt (ra két lúc duyệt) · chuyển khoản (ra tài khoản quán, ghi số TK khách) · vào tài khoản (ví khách — CHỈ khách
 * có tài khoản). Một trần chung cho cả ba (server/hoan/duLieu.js tranHoan).
 */
const CACH = ['tien_mat', 'chuyen_khoan', 'vao_vi'];
const TEN_CACH = { tien_mat: 'tiền mặt', chuyen_khoan: 'chuyển khoản', vao_vi: 'vào tài khoản' };
// đuôi lý do dòng điểm (App đọc nguyên lý do — /api/kh/diem): tiền mặt / CK không phải "trả vào tài khoản"
const DUOI_DIEM = { tien_mat: 'hoàn tiền mặt', chuyen_khoan: 'hoàn chuyển khoản', vao_vi: 'trả vào tài khoản' };
const LY_DO_TOI_DA = 200;
const SO_TK = /^\d{6,20}$/;
const NGAN_HANG_TOI_DA = 60, TEN_TK_TOI_DA = 80;

const chu = (v) => (typeof v === 'string' ? v.normalize('NFC').replace(/\s+/g, ' ').trim() : '');
const tien = (n) => `${String(Math.abs(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;

/** Thân xin / làm thẳng → { soTien, cach, taiKhoan, lyDo } | { loi: [status, code, error] }. */
function kiemThan(b) {
  const soTien = Number(b?.so_tien);
  if (!Number.isSafeInteger(soTien) || soTien <= 0) return { loi: [400, 'SO_TIEN_SAI', 'Số tiền hoàn phải là số nguyên đồng lớn hơn 0'] };
  if (!CACH.includes(b?.cach)) return { loi: [400, 'CACH_SAI', 'Chọn cách hoàn: Tiền mặt, Chuyển khoản hoặc Vào tài khoản'] };
  const lyDo = chu(b?.ly_do);
  if (!lyDo || lyDo.length > LY_DO_TOI_DA) return { loi: [400, 'THIEU_LY_DO', `Ghi lý do hoàn (tối đa ${LY_DO_TOI_DA} ký tự)`] };
  let taiKhoan = null;
  if (b.cach === 'chuyen_khoan') {
    const tk = b.tai_khoan || {};
    const so = String(tk.so_tk ?? '').replace(/[\s.-]/g, ''), nh = chu(tk.ngan_hang), ten = chu(tk.ten);
    if (!SO_TK.test(so) || !nh || nh.length > NGAN_HANG_TOI_DA || ten.length > TEN_TK_TOI_DA) {
      return { loi: [400, 'THIEU_TAI_KHOAN', 'Chuyển khoản: ghi số tài khoản (6–20 chữ số) và ngân hàng của khách'] };
    }
    taiKhoan = [so, nh, ten].filter(Boolean).join(' · ');
  }
  return { soTien, cach: b.cach, taiKhoan, lyDo };
}

/**
 * Q13 cách B (chủ quán duyệt 17.12): đơn tính "Tiền bán" ở NGÀY BÁN = còn 'completed', hoặc 'refunded' vì hoàn tiền có duyệt (có khoản pos_hoan_tien) — phần
 * hoàn trừ ở NGÀY HOÀN (dòng "Hoàn trả"). Đơn 'refunded' cũ (duyệt hoàn trước bản này, không khoản nào) vẫn rút khỏi ngày bán như trước. `o` = tên / bí danh bảng.
 */
const sqlTinhDoanhThu = (o) => `(${o}.status = 'completed' OR (${o}.status = 'refunded' AND EXISTS (SELECT 1 FROM pos_hoan_tien hdt WHERE hdt.order_id = ${o}.id)))`;
/** Khoản hoàn trừ doanh thu: của đơn còn tính doanh thu (đơn huỷ sau khi hoàn một phần đã rút khỏi ngày bán — không trừ lần hai). Bí danh h (sổ) + o (đơn). */
const SQL_HOAN_TRA = `pos_hoan_tien h JOIN pos_orders o ON o.id = h.order_id WHERE ${sqlTinhDoanhThu('o')}`;

/** Dòng "IN LẠI · LẦN n" của phiếu chi (lần 1 không có — DAC_TA luật 4). */
const inLai = (lan) => (lan > 1 ? `IN LẠI · LẦN ${lan}` : null);

module.exports = { CACH, TEN_CACH, DUOI_DIEM, LY_DO_TOI_DA, tien, kiemThan, inLai, sqlTinhDoanhThu, SQL_HOAN_TRA };
