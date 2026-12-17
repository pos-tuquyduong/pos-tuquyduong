/**
 * Bước 090 (LAM-TRON-1a): làm tròn tiền mặt tới 1.000đ. Chỉ THÊM cột; đơn cũ để NULL (= không làm tròn). themCot tự sao lưu bảng trước khi ALTER;
 * chạy lại không đổi gì.
 * - pos_orders.lam_tron            ± đồng làm tròn PHẦN tiền mặt (cash_amount giữ số CHƯA tròn; tiền mặt thật thu = cash_amount + lam_tron).
 * - pos_orders.tien_le_trang_thai  phần lẻ tròn LÊN đi đâu: 'vao_vi' (khách có tài khoản — dòng ví 'tien_le' cùng giao dịch) · 'cho' (vãng lai, chờ nhận
 *                                  qua mã bill — LAM-TRON-1b) · 'da_nhan' (1b) · 'huy' (đơn huỷ / đơn thử: đã hoàn hoặc thu hồi). NULL = không có phần lẻ.
 */
module.exports.chay = async (tx, { themCot }) => {
  // kho thật luôn có bảng đơn (database.js tạo bảng trước khi chạy nâng cấp); chỉ kho thử chạy nâng cấp riêng không có → bỏ qua, như 089
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_orders'"))) return;
  await themCot('pos_orders', 'lam_tron INTEGER');
  await themCot('pos_orders', 'tien_le_trang_thai TEXT');
};
