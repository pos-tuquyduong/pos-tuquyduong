/**
 * Bước 063 (DANH-GIA-1): bảng lời mời đánh giá Google — mỗi dòng = một lần mời MỘT khách vì MỘT đơn.
 * - don_id UNIQUE: một đơn chỉ được mời một lần. Luật "mời lại sau N ngày / đã mở link thì không mời lại" nằm ở câu ghi của server/utils/danhGia.js.
 * - mo_luc: khách bấm "Đánh giá trên Google" (App báo qua /api/kh). da_danh_gia_luc: khách tự bấm "Tôi đã đánh giá" (Google không báo cho quán).
 * - Giờ là giờ VN dạng YYYY-MM-DDTHH:mm:ss (getNow) — không có giá trị mặc định ở cột.
 * Chỉ THÊM bảng và chỉ mục; chạy lại không đổi gì.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_danh_gia_moi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL,
    don_id INTEGER NOT NULL UNIQUE,
    moi_luc TEXT NOT NULL,
    mo_luc TEXT,
    da_danh_gia_luc TEXT
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_danh_gia_moi_khach ON pos_danh_gia_moi(khach_id)');
};
