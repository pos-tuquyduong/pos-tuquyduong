// GIOVANG-1 — phép tính Giờ vàng dùng chung của quầy (màn Bán hàng xem trước + màn Cài đặt Giờ vàng). Chỉ để HIỆN — máy chủ tính lại.

/** SUA-TIEN-1 C1 — tiền giảm pt % của MỘT đơn vị giá: làm tròn SỐ GIẢM (nửa lên tới 1đ), người gọi lấy giá trừ đi. CÙNG công thức
 *  giamPhanTram (server/utils/uuDai.js) — quầy dùng cho Giờ vàng (dưới) và giá hạng / đợt xem trước (BanHang/tinh.js). */
export const giamPhanTram = (gia, pt) => Math.round(gia * pt / 100);

/** Giá Giờ vàng một đơn vị (CÙNG công thức giaGioVang, server/utils/giaHang.js): pt → giá − giamPhanTram; tru (giá còn lại) → giá − tru, cỡ khác giữ
 *  chênh lệch; không giảm thật (≤ 0 đ hoặc không thấp hơn) → null. */
export function giaGioVangQuay(gia, muc) {
  if (!muc || !(gia > 0)) return null;
  const g = muc.pt > 0 ? gia - giamPhanTram(gia, muc.pt) : muc.tru > 0 ? gia - muc.tru : null;
  return g != null && g > 0 && g < gia ? g : null;
}
