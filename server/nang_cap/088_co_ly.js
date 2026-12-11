/**
 * Bước 088 (CO-LY-1; viết 079 — chat bàn 50 đánh lại 088 lúc gộp 11.12 sau 079–087): cỡ ly. Chỉ THÊM; chạy lại không đổi gì.
 * - pos_co_ly       danh sách cỡ của quán (Cài đặt › Cỡ ly, chỉ chủ quán ghi). Cỡ gốc `thuong` (utils/coLy.js CO_GOC): giá = pos_products.price,
 *                   hệ số 1 — không ẩn, không xoá. Gieo Thường (M, 1) + Lớn (L, 1,4) — chủ quán chốt 11.12 (phiếu CO-LY-1).
 * - pos_mon_co      món bán nhiều cỡ: một dòng mỗi cỡ KHÁC cỡ gốc (giá riêng, hệ số nguyên liệu). Món không có dòng = món một cỡ.
 * - pos_order_items.co_ma / co_ten / co_ten_ngan  cỡ chụp lúc bán (NULL = món một cỡ / đơn cũ).
 * - pos_damage_logs.co_ma                         đền / hàng hỏng theo đúng cỡ (trần tiền đền theo giá cỡ đó).
 */
const { getNow } = require('../utils/helpers');

module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_co_ly (
    ma TEXT PRIMARY KEY,
    ten TEXT NOT NULL,
    ten_ngan TEXT NOT NULL,
    he_so_mac_dinh REAL NOT NULL,
    thu_tu INTEGER NOT NULL,
    hien INTEGER NOT NULL DEFAULT 1,
    tao_luc TEXT,
    sua_luc TEXT)`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_mon_co (
    san_pham_id INTEGER NOT NULL,
    co_ma TEXT NOT NULL,
    gia INTEGER NOT NULL,
    he_so REAL NOT NULL,
    PRIMARY KEY (san_pham_id, co_ma))`);
  const luc = getNow();
  await tx.run("INSERT OR IGNORE INTO pos_co_ly (ma, ten, ten_ngan, he_so_mac_dinh, thu_tu, hien, tao_luc) VALUES ('thuong', 'Thường', 'M', 1, 1, 1, ?)", [luc]);
  await tx.run("INSERT OR IGNORE INTO pos_co_ly (ma, ten, ten_ngan, he_so_mac_dinh, thu_tu, hien, tao_luc) VALUES ('lon', 'Lớn', 'L', 1.4, 2, 1, ?)", [luc]);
  // Kho cũ / kho thử có thể chưa có bảng đơn / hàng hỏng (khuôn 036, 061) → chỉ thêm cột khi bảng có
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_order_items')) {
    await themCot('pos_order_items', 'co_ma TEXT');
    await themCot('pos_order_items', 'co_ten TEXT');
    await themCot('pos_order_items', 'co_ten_ngan TEXT');
  }
  if (await coBang('pos_damage_logs')) await themCot('pos_damage_logs', 'co_ma TEXT');
};
