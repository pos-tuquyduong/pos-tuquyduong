/**
 * Bước 045 (BAO-MAT-POS-1): số phiên của nhân viên quầy. (Viết là 044; đổi 045 khi ghép main — 044 đã là 044_am_thanh, số bước là khoá pos_nang_cap.)
 * - phien_so: vé quầy mang `pv` (routes/auth.js kyVe); đổi / đặt lại mật khẩu, đổi vai trò, tắt / bật tăng số này → vé cũ 401 (middleware/auth.js).
 *   Vé ký trước bước này không có pv = 0 = mặc định → vẫn chạy (không đăng xuất cả quán khi gộp). Khuôn phien_so của khách (bước 038).
 * Chỉ THÊM cột (themCot tự chép bảng sao lưu trước); chạy lại không đổi gì. Chưa có bảng pos_users (kho thử toàn bảng kho) → bỏ qua.
 */
module.exports.chay = async (tx, { themCot }) => {
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_users'"))) return;   // khuôn 038: kho thử thiếu bảng
  await themCot('pos_users', 'phien_so INTEGER NOT NULL DEFAULT 0');
};
