// GIOVANG-1 — phép tính Giờ vàng dùng chung của quầy (màn Bán hàng xem trước + màn Cài đặt Giờ vàng). Chỉ để HIỆN — máy chủ tính lại.

/** Giá Giờ vàng một đơn vị (CÙNG công thức giaGioVang, server/utils/giaHang.js): pt → làm tròn; tru (giá còn lại) → giá − tru, cỡ khác giữ
 *  chênh lệch; không giảm thật (≤ 0 đ hoặc không thấp hơn) → null. */
export function giaGioVangQuay(gia, muc) {
  if (!muc || !(gia > 0)) return null;
  const g = muc.pt > 0 ? Math.round(gia * (1 - muc.pt / 100)) : muc.tru > 0 ? gia - muc.tru : null;
  return g != null && g > 0 && g < gia ? g : null;
}
