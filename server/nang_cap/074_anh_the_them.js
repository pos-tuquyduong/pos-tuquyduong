/**
 * Bước 074 (ANH-APP-1): bảng ảnh cho các loại thêm sau 071 — ô cố định màn Bán hàng ('o') và quà đổi điểm ('qua').
 * Bảng 071 (pos_anh_the) có CHECK đóng 4 loại; SQLite không đổi CHECK được nếu không dựng lại bảng (DROP — bước nâng cấp chỉ THÊM),
 * nên thêm bảng CÙNG cấu trúc. KHÔNG CHECK loại: loại được giữ MỘT chỗ ở LOAI của server/utils/anhThe.js (loại sau không vướng lại).
 * Không nằm trong tệp xuất Excel (ảnh ≤ 200 KB vượt ô Excel) — BANG_KHONG_XUAT_EXCEL ở server/routes/backup.js. Chạy lại không đổi gì.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_anh_the_them (
    loai TEXT NOT NULL,
    ma INTEGER NOT NULL,
    kieu TEXT NOT NULL,
    du_lieu TEXT NOT NULL,
    co INTEGER NOT NULL,
    phien_ban TEXT NOT NULL,
    sua_luc TEXT NOT NULL,
    PRIMARY KEY (loai, ma)
  )`);
};
