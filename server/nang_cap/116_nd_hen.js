/**
 * Bước 116 (ND-HEN-1): hẹn giờ đăng nội dung App. CHỈ THÊM hai bảng nd_* mới (không khoá ngoại); chạy lại không đổi gì.
 *   nd_hen          một dòng / lịch: giờ đăng (giờ VN), giá trị các khoá CHỤP LÚC HẸN, ai hẹn, trạng thái cho → xong | huy | loi (ly_do lời thường),
 *                   so_ban = bản đã tạo, xong_luc = lúc đăng / huỷ / lỗi. gia_tri để CUỐI: đọc các cột khác không phải lướt qua 1 MB.
 *   nd_nhat_ky_hen  nhật ký các việc hẹn giờ (tinh.js VIEC_HEN), cùng cột nd_nhat_ky. Bảng riêng vì nd_nhat_ky (027) khoá cứng 6 tên việc bằng CHECK,
 *                   SQLite không nới CHECK được nếu không dựng lại bảng (bước nâng cấp chỉ THÊM) — khuôn bước 074. KHÔNG CHECK tên việc.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS nd_hen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    luc TEXT NOT NULL,
    so_muc INTEGER NOT NULL,
    ghi_chu TEXT,
    nguoi TEXT,
    tao_luc TEXT NOT NULL,
    trang_thai TEXT NOT NULL DEFAULT 'cho' CHECK (trang_thai IN ('cho', 'xong', 'huy', 'loi')),
    so_ban INTEGER,
    xong_luc TEXT,
    ly_do TEXT,
    gia_tri TEXT NOT NULL CHECK (json_valid(gia_tri))
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_nd_hen_cho ON nd_hen (trang_thai, luc)');
  await tx.run(`CREATE TABLE IF NOT EXISTS nd_nhat_ky_hen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nguoi TEXT,
    luc TEXT NOT NULL,
    viec TEXT NOT NULL,
    so_ban INTEGER,
    so_khoa INTEGER
  )`);
};
