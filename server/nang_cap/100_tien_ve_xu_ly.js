/**
 * Bước 100 (DOISOAT-XULY-1): sổ "đã xử lý" cho dòng tiền về không tạo được đơn (dòng CK của Đối soát). Chỉ THÊM; chạy lại không đổi gì.
 * - pos_tien_ve_xu_ly   một dòng = một lần chủ quán bấm "Đã xử lý" (hanh_dong 'xu_ly', kèm cách) hoặc "Mở lại" ('mo_lai') trên một báo tiền về
 *                       (su_kien_id = pos_payos_su_kien.id). Sổ chỉ thêm (khuôn sổ "sàn đã chuyển" của bước 092): trạng thái = dòng id lớn nhất của báo đó.
 *                       Ghi ở server/utils/tienVeDaXuLy.js; Đối soát chỉ đọc. Không đụng dòng tiền gốc.
 */
module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_tien_ve_xu_ly (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    su_kien_id INTEGER NOT NULL,
    hanh_dong TEXT NOT NULL,
    cach TEXT,
    ghi_chu TEXT NOT NULL,
    nguoi TEXT NOT NULL,
    luc TEXT NOT NULL)`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_tien_ve_xu_ly ON pos_tien_ve_xu_ly (su_kien_id, id)');
};
