/**
 * Bước 105 (TIEN-THUA-2; đánh lại từ 104 lúc gộp — KHOA-KH-1 đã lấy 104): quầy không đủ tiền thối — tiền thừa của khách (≤ trần) vào ví ngay hoặc chờ nhận qua mã bill. Chỉ THÊM cột (themCot tự sao lưu
 * bảng trước khi ALTER); đơn cũ để NULL (= không có tiền thối). Chạy lại không đổi gì.
 * - pos_orders.tien_thoi             đồng khách để lại (khách đưa − tổng chính xác; đơn này KHÔNG làm tròn — chủ quán Q2 24.12).
 * - pos_orders.tien_thoi_trang_thai  'vao_vi' (khách có tài khoản — dòng ví 'tien_thua' cùng giao dịch) · 'cho' (khách lẻ, mã bill) · 'da_nhan' · 'huy'.
 * - pos_orders.tien_thoi_het_han     giờ VN hết hạn nhận (chỉ 'cho') — ghi THEO ĐƠN lúc bán: đổi Cài đặt sau không đổi hạn bill đã in.
 * Cài đặt mặc định (chỉ chèn khi chưa có): trần + số ngày hạn — tên khoá một chỗ ở utils/tienThoi.js.
 */
const { getNow } = require('../utils/helpers');
const { KHOA_TRAN, KHOA_HAN, MAC_DINH } = require('../utils/tienThoi');

module.exports.chay = async (tx, { themCot }) => {
  // kho thử chỉ có bảng kho (không bảng POS) → bỏ qua, như 090
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_orders'"))) return;
  await themCot('pos_orders', 'tien_thoi INTEGER');
  await themCot('pos_orders', 'tien_thoi_trang_thai TEXT');
  await themCot('pos_orders', 'tien_thoi_het_han TEXT');
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_settings'"))) return;
  for (const [khoa, giaTri] of [[KHOA_TRAN, MAC_DINH.tran], [KHOA_HAN, MAC_DINH.hanNgay]]) {
    await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO NOTHING', [khoa, String(giaTri), getNow()]);
  }
};
