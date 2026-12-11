/**
 * Bước 087 (GIAM-DOT-1; viết 083 — chat bàn 50 đánh lại 087 lúc gộp 11.12 sau 083–086): đợt giảm giá theo món. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_dot_giam: một đợt (tên, từ ngày – đến ngày theo lịch VN, kênh quay | app | ca_hai, bật / tắt). Không xoá đợt — chỉ tắt (chủ quán Q6).
 * - pos_dot_giam_mon: món của đợt (id riêng — sao lưu / khôi phục theo khoá id) — % giảm (số nguyên 1–90) + cong_hang (1 = hạng thẻ tính TIẾP trên giá đợt). Lưu đợt = thay cả danh sách.
 * - pos_order_items: dot_unit_price (giá một đơn vị sau đợt, trước hạng) · dot_id · ten_dot (tên LÚC bán — đổi tên đợt không đổi bill cũ).
 * - pos_orders.giam_dot: tổng tiền giảm theo đợt của đơn (đơn cũ 0). Kiểm / đọc / ghi: server/utils/dotGiam.js.
 * Chưa có bảng đơn (kho thử chỉ có bảng kho) → chỉ tạo hai bảng đợt (khuôn bước 073).
 */
module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_dot_giam (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    tu_ngay TEXT NOT NULL,
    den_ngay TEXT NOT NULL,
    kenh TEXT NOT NULL DEFAULT 'ca_hai',
    bat INTEGER NOT NULL DEFAULT 1,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT,
    nguoi_sua TEXT
  )`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_dot_giam_mon (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dot_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    pt INTEGER NOT NULL,
    cong_hang INTEGER NOT NULL DEFAULT 1,
    UNIQUE (dot_id, product_id)
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_dot_giam_mon_sp ON pos_dot_giam_mon(product_id)');
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_order_items')) {
    await themCot('pos_order_items', 'dot_unit_price REAL');
    await themCot('pos_order_items', 'dot_id INTEGER');
    await themCot('pos_order_items', 'ten_dot TEXT');
  }
  if (await coBang('pos_orders')) await themCot('pos_orders', 'giam_dot INTEGER NOT NULL DEFAULT 0');
};
