/**
 * Bước 110 (FACEID-1 — 104–109 các nhánh đang mở đã lấy): đăng nhập App bằng Face ID / vân tay (passkey). Chỉ THÊM một bảng; chạy lại không đổi gì.
 * - pos_kh_passkey: mỗi dòng = một máy khách đã bật. ma_khoa = mã khoá (base64url) do máy khách sinh; khoa_cong_khai = khoá CÔNG KHAI (base64url) — khoá
 *   riêng nằm trong máy khách, POS không bao giờ có. dem = bộ đếm của máy; thach_luc = lúc phát (ms) của thử thách đăng nhập gần nhất ĐÃ dùng — thử
 *   thách sau phải mới hơn (dùng một lần, server/passkey/duLieu.js). bat_luc / dung_luc: giờ VN.
 *   Xoá tài khoản → xoá hẳn (utils/xoaTaiKhoan.js). Sao lưu không xuất mã / khoá, không khôi phục bằng file (routes/backup.js).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_kh_passkey (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL,
    ma_khoa TEXT NOT NULL UNIQUE,
    khoa_cong_khai TEXT NOT NULL,
    dem INTEGER NOT NULL DEFAULT 0,
    truyen TEXT,
    ten_may TEXT NOT NULL,
    thach_luc INTEGER NOT NULL DEFAULT 0,
    bat_luc TEXT NOT NULL,
    dung_luc TEXT
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_kh_passkey_khach ON pos_kh_passkey (khach_id, id)');
};
