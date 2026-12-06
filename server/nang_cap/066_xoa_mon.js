/**
 * Bước 066 (XOA-MON-1): xoá món MỀM — món đã xoá ra khỏi mọi chỗ bán / chọn nhưng dòng pos_products còn (đơn cũ, phiếu kho giữ tên; khôi phục được).
 * da_xoa 1 = đã xoá (NULL / 0 = chưa — dữ liệu cũ chạy như hôm nay); xoa_luc giờ VN (getNow), xoa_boi = tên đăng nhập người bấm.
 * Chỉ THÊM cột qua themCot (tự sao lưu bảng cũ khi bảng có dòng); chạy lại không đổi gì. Bảng chưa có → bỏ qua (kho thử chỉ có bảng kho, như bước 024).
 */
module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_products'"))) return;
  await themCot('pos_products', 'da_xoa INTEGER DEFAULT 0');
  await themCot('pos_products', 'xoa_luc TEXT');
  await themCot('pos_products', 'xoa_boi TEXT');
};
