/**
 * Bước 084 (THONG-BAO-KM-1 bước 2; chat đánh lại từ 077 lúc gộp 11.12): tb_km_tin thêm hai cột — chỉ THÊM qua themCot (kho đã có cột thì bỏ qua; chạy lại không đổi gì).
 * - so_sua: mỗi lần Sửa +1 — nhịp chỉ ghi lên tin khi so_sua còn bằng bản nó đã đọc (tin sửa giữa chừng không bị gửi / lỡ giờ / dời giờ theo bản cũ).
 * - han_tu_dat: 1 = hạn do người soạn đặt; 0 = hạn mặc định máy chủ suy từ `mo` (Giờ vàng, chương trình) — tấm Sửa không gửi lại hạn mặc định,
 *   máy chủ tính lại theo giờ gửi mới.
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('tb_km_tin', 'so_sua INTEGER NOT NULL DEFAULT 0');
  await themCot('tb_km_tin', 'han_tu_dat INTEGER NOT NULL DEFAULT 0');
};
