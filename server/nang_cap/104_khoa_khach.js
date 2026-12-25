/**
 * Bước 104 (KHOA-KH-1 — số tạm, chat đổi khi gộp nếu trùng): chủ quán khoá / đình chỉ / mở / xoá tài khoản khách. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_khoa_khach — nhật ký CHỈ-THÊM, nguồn sự thật DUY NHẤT của "đang khoá" (không cột mới trên pos_customers): đang khoá = dòng mới nhất của khách
 *   là viec 'khoa' VÀ (den IS NULL OR den > bây giờ) — hết hạn đình chỉ thì tự mở, không hẹn giờ (server/khoa_khach/duLieu.js).
 *   viec: 'khoa' | 'mo' | 'xoa'; den: giờ VN tự mở (chỉ dòng khoa; NULL = tới khi mở); ly_do, nguoi (tên đăng nhập chủ quán), luc (giờ VN).
 *   Có trong sao lưu, KHÔNG khôi phục bằng file vào máy đang bán (backup.js BANG_KHONG_KHOI_PHUC — file cũ không mở khoá ngầm).
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_khoa_khach (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL,
    viec TEXT NOT NULL,
    den TEXT,
    ly_do TEXT NOT NULL,
    nguoi TEXT NOT NULL,
    luc TEXT NOT NULL
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_khoa_khach_khach ON pos_khoa_khach (khach_id, id)');
};
