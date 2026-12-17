/**
 * Bước 091 (LAM-LAI-1 — 090 đã dành cho LAM-TRON-1): làm lại ly hỏng. Chỉ THÊM; chạy lại không đổi gì.
 * - kho_lam_lai       MỘT lượt bấm "In phiếu làm lại" (chống bấm hai lần: chongTrung.motLan). trang_thai cho_duyet · da_lam · tu_choi ("hết hạn" / hết hiệu lực
 *                     KHÔNG ghi vào đây — đọc từ yêu cầu lúc xem: duLieu.LAM_LAI_CON_GIU).
 *                     Phiếu kho của lượt = phiếu PS su_co 'lam_lai' (phieu_id) — KHÔNG dùng kho_phieu.don_hang_id (khoá duy nhất bước 031).
 *                     gia_von = giá vốn lượt (đếm vào hạn mức dùng nội bộ chung); NULL = có dòng thiếu giá. bo_qua_kho = công tắc "Bán không kiểm kho".
 * - kho_lam_lai_dong  mỗi món của lượt; ma_don / ten_mon / co_ten CHỤP lúc ghi — xoá đơn không làm mất dòng Đối soát. dong_id = pos_order_items.id gốc.
 * - pos_yeu_cau.nguoi_duyet_chon   người gửi CHỌN người duyệt (QUYET_DINH 518–519) — NULL = như cũ (theo Cài đặt việc).
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS kho_lam_lai (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    don_hang_id INTEGER NOT NULL,
    ma_don TEXT,
    trang_thai TEXT NOT NULL,
    phieu_id INTEGER,
    gia_von INTEGER,
    bo_qua_kho INTEGER NOT NULL DEFAULT 0,
    nguoi TEXT NOT NULL,
    luc TEXT NOT NULL,
    nguoi_duyet TEXT,
    duyet_luc TEXT)`);
  await tx.run(`CREATE TABLE IF NOT EXISTS kho_lam_lai_dong (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lam_lai_id INTEGER NOT NULL,
    dong_id INTEGER NOT NULL,
    ten_mon TEXT,
    co_ten TEXT,
    so_ly INTEGER NOT NULL,
    ly_do TEXT NOT NULL,
    ghi_chu TEXT,
    gia_von INTEGER)`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_lam_lai_don ON kho_lam_lai(don_hang_id)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_lam_lai_luc ON kho_lam_lai(luc)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_lam_lai_dong ON kho_lam_lai_dong(dong_id)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_lam_lai_dong_luot ON kho_lam_lai_dong(lam_lai_id)');
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_yeu_cau'")) {
    await themCot('pos_yeu_cau', 'nguoi_duyet_chon TEXT');
  }
};
