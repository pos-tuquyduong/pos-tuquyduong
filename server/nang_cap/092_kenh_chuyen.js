/**
 * Bước 092 (KENH-1b; đánh số lại từ 090 lúc chat ghép — 090 là LAM-TRON-1): sổ "sàn đã chuyển" theo tuần. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_kenh_chuyen   số tiền sàn chuyển về cho quán của MỘT kênh trong MỘT tuần (thứ Hai → Chủ nhật; tuan_tu = thứ Hai YYYY-MM-DD).
 *                     Sổ chỉ thêm (khuôn pos_doi_soat_ghi): sửa số = thêm dòng mới; dòng id lớn nhất của (kênh, tuần) là số dùng — không UNIQUE.
 *                     Ghi ở Báo cáo › Kênh bán (server/kenh/duong.js POST /doi-soat); Đối soát tuần chỉ đọc.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_kenh_chuyen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kenh_id INTEGER NOT NULL,
    tuan_tu TEXT NOT NULL,
    so_tien INTEGER NOT NULL,
    ghi_chu TEXT,
    nguoi TEXT,
    luc TEXT NOT NULL)`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_kenh_chuyen_tuan ON pos_kenh_chuyen (kenh_id, tuan_tu, id)');
};
