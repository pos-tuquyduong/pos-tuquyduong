/**
 * Bước 043 (KHO-THE-1): thẻ nguyên liệu. Chỉ THÊM; chạy lại không đổi gì (themCot tự sao lưu bảng trước khi thêm cột).
 * - kho_phieu_dong.so_go REAL, don_vi_go TEXT — số + đơn vị người nhập đã gõ (vd 2 gói) để Lịch sử lô hiện đúng; dòng cũ để trống.
 * - kho_anh_nguyen_lieu — một ảnh nhận diện / nguyên liệu, base64 trong CSDL (khuôn kho_anh_phieu, bước 034), ≤ 23 KB → NẰM trong sao lưu Excel
 *   (server/routes/backup.js BACKUP_TABLES — chủ quán 2A, 01.12).
 * Số lô KHÔNG lưu cột: tính lúc đọc từ thứ tự lô gốc (kho/loNguyenLieu.js) — khôi phục sao lưu cũ không làm số lô đếm lại.
 */
module.exports.chay = async (tx, { themCot }) => {
  await themCot('kho_phieu_dong', 'so_go REAL');
  await themCot('kho_phieu_dong', 'don_vi_go TEXT');
  await tx.run(`CREATE TABLE IF NOT EXISTS kho_anh_nguyen_lieu (
    nguyen_lieu_id INTEGER PRIMARY KEY,
    kieu TEXT NOT NULL,
    du_lieu TEXT NOT NULL,
    co INTEGER NOT NULL,
    phien_ban TEXT NOT NULL,
    nguoi TEXT,
    sua_luc TEXT NOT NULL
  )`);
};
