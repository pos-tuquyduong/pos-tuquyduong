/**
 * Bước 093 (HOAN-TIEN-2 — 090 LAM-TRON-1, 091 LAM-LAI-1, 092 giữ chỗ KENH-1b): hoàn tiền có duyệt. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_hoan_tien   MỖI khoản hoàn đã duyệt (sổ chỉ thêm). cach 'tien_mat' (ra két lúc duyệt) · 'chuyen_khoan' (ra tài khoản quán) · 'vao_vi' (vào ví khách —
 *                   dòng ví 'refund' cùng giao dịch). yeu_cau_id UNIQUE = một yêu cầu một khoản. KHÔNG khoá ngoại tới pos_orders (khuôn pos_hoan_tien_mat:
 *                   xoá đơn thì sổ tiền ra vẫn còn) → ma_don, ngay_ban, nguoi_ban CHỤP lúc ghi (doanh thu theo ngày hoàn — Q13 cách B). Ảnh biên lai CK gắn
 *                   một lần (anh IS NULL). lan_in = số lần in phiếu chi.
 * - pos_orders.discount_code_id   id mã giảm đã tiêu (MA-GIAM-2): huỷ / hoàn trả lượt theo id; NULL (đơn cũ) = theo chữ mã như trước.
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_hoan_tien (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    yeu_cau_id INTEGER NOT NULL UNIQUE,
    ma_don TEXT,
    ngay_ban TEXT,
    nguoi_ban TEXT,
    khach_sdt TEXT,
    so_tien INTEGER NOT NULL,
    cach TEXT NOT NULL,
    tai_khoan TEXT,
    nguoi TEXT NOT NULL,
    luc TEXT NOT NULL,
    diem_tru INTEGER NOT NULL DEFAULT 0,
    lan_in INTEGER NOT NULL DEFAULT 0,
    anh BLOB,
    anh_kieu TEXT,
    anh_nguoi TEXT,
    anh_luc TEXT)`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_hoan_tien_don ON pos_hoan_tien(order_id)');
  await tx.run('CREATE INDEX IF NOT EXISTS idx_hoan_tien_luc ON pos_hoan_tien(luc)');
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_orders'")) {
    await themCot('pos_orders', 'discount_code_id INTEGER');
  }
};
