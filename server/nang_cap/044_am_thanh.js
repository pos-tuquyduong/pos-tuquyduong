/**
 * Bước 044 (AM-THANH-1): bảng tiếng báo của quán — chủ quán tải lên (≤ 100 KB / tiếng, tối đa 12), gán cho từng việc ở màn Quản lý › Âm thanh.
 * Khuôn pos_anh_mon (bước 037): du_lieu = base64 byte tiếng (chạy chắc trên file SQLite thử lẫn Turso); phien_ban = 12 ký tự đầu băm SHA-256 (vào đường dẫn).
 * Chỉ THÊM bảng; chạy lại không đổi gì. Bảng này KHÔNG nằm trong sao lưu Excel (server/routes/backup.js BANG_KHONG_XUAT_EXCEL) — byte lớn hơn một ô.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_am_thanh (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    loai TEXT NOT NULL,
    du_lieu TEXT NOT NULL,
    phien_ban TEXT NOT NULL,
    kich_thuoc INTEGER NOT NULL,
    thoi_luong_ms INTEGER NOT NULL DEFAULT 0,
    tao_luc TEXT NOT NULL
  )`);
};
