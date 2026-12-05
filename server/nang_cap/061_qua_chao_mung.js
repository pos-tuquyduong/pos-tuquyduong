/**
 * Bước 061 (VI-QUA-1): quà chào mừng — ngăn thứ ba của ví (khuôn `thuong` của 014). Chỉ THÊM bảng / cột (themCot tự chép bảng sao lưu trước ALTER).
 *   pos_wallets.qua / qua_het_han         phần QUÀ CHÀO MỪNG còn trong số dư + hạn (giờ VN, so chuỗi). Tiền nạp = balance − thuong − qua.
 *   pos_balance_transactions.qua          phần của `amount` thuộc ngăn quà (có dấu). Dòng / ví cũ = 0 → không có quà.
 *   pos_orders.qua_amount                 phần đơn trả bằng quà (ví khách + ví mẹ) — điểm không tính phần này (diemThat.js tienTraDon).
 *   pos_qua_da_nhan                       dấu "SĐT đã nhận quà" = HMAC của SĐT (không lưu SĐT) — mỗi SĐT một lần, kể cả xoá tài khoản rồi đăng ký lại.
 * Cài đặt qua_chao_mung_* KHÔNG gieo: mặc định trống + tắt (chủ quán 03.12, 4c). Bảng ví / sổ / đơn chưa có → bỏ qua phần đó (kho thử chỉ có bảng kho).
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_qua_da_nhan (
    bam TEXT PRIMARY KEY,
    luc TEXT NOT NULL
  )`);
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_wallets')) {
    await themCot('pos_wallets', 'qua INTEGER NOT NULL DEFAULT 0');
    await themCot('pos_wallets', 'qua_het_han TEXT');
  }
  if (await coBang('pos_balance_transactions')) await themCot('pos_balance_transactions', 'qua INTEGER NOT NULL DEFAULT 0');
  if (await coBang('pos_orders')) await themCot('pos_orders', 'qua_amount INTEGER NOT NULL DEFAULT 0');
};
