/**
 * Bước 044 (BAO-MAT-POS-1): số phiên của nhân viên quầy.
 * - phien_so: vé quầy mang `pv` (routes/auth.js kyVe); đổi / đặt lại mật khẩu, đổi vai trò, tắt / bật tăng số này → vé cũ 401 (middleware/auth.js).
 *   Vé ký trước bước này không có pv = 0 = mặc định → vẫn chạy (không đăng xuất cả quán khi gộp). Khuôn phien_so của khách (bước 038).
 * Chỉ THÊM cột (themCot tự chép bảng sao lưu trước); chạy lại không đổi gì.
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('pos_users', 'phien_so INTEGER NOT NULL DEFAULT 0');
};
