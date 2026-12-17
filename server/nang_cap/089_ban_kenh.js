/**
 * Bước 089 (KENH-1a — số TẠM, chat đánh lại lúc gộp nếu main đã có 089): bán theo kênh (GrabFood · ShopeeFood · beFood · Xanh SM Ngon). Chỉ THÊM; chạy lại không đổi gì.
 * - pos_kenh       kênh bán của quán (Cài đặt › Kênh bán, chỉ chủ quán + PIN ghi). % tính PHẦN NGHÌN, số nguyên (25% = 250, 4,5% = 45).
 *                  Gieo 4 kênh TẮT — số % là số tạm theo demo 01.11, chủ quán sửa trong Cài đặt (số là DỮ LIỆU, code không viết số nào).
 * - pos_gia_kenh   "Giá riêng" một món ở một kênh (cỡ Thường) — không có dòng = giá tự tính theo %.
 * - pos_don_kenh   một dòng mỗi đơn sàn: mã đơn của sàn (UNIQUE theo kênh, chuẩn hoá — chặn trùng ngay trong câu ghi), % chụp lúc bán, phí / thuế / dự kiến về.
 * - pos_order_items.gia_kenh / sua_gia_boi   giá kênh máy tính + người sửa giá dòng (NULL = không sửa / đơn quầy).
 * - pos_orders.san_tra                        tiền sàn thu hộ (= tổng đơn sàn; 0 với đơn quầy). Bất biến I6 (cong_cu/gia_lap/bat_bien.js) cộng cột này;
 *                                             I21 canh riêng đơn sàn (cột quầy = 0, san_tra = tổng, dự kiến về, không hoàn) — KENH-1b.
 */
const { getNow } = require('../utils/helpers');

const KENH_GIEO = [   // [tên, tiền tố, màu, cong_pn, phi_pn, thue_pn, thứ tự] — gieo TẮT
  ['GrabFood', 'GF', '#00a64f', 250, 250, 45, 1],
  ['ShopeeFood', 'SF', '#ee4d2d', 250, 230, 45, 2],
  ['beFood', 'BE', '#ca8a04', 200, 180, 45, 3],
  ['Xanh SM Ngon', 'XS', '#0891b2', 200, 200, 45, 4],
];

module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_kenh (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    tien_to TEXT NOT NULL UNIQUE,
    mau TEXT NOT NULL,
    bat INTEGER NOT NULL DEFAULT 0,
    cong_pn INTEGER NOT NULL DEFAULT 0,
    phi_pn INTEGER NOT NULL DEFAULT 0,
    thue_pn INTEGER NOT NULL DEFAULT 0,
    thu_tu INTEGER NOT NULL DEFAULT 0,
    luc_tao TEXT,
    luc_sua TEXT)`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_gia_kenh (
    kenh_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    gia INTEGER NOT NULL,
    PRIMARY KEY (kenh_id, product_id))`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_don_kenh (
    id INTEGER PRIMARY KEY AUTOINCREMENT,   -- cột id như mọi bảng theo đơn: dọn dữ liệu thử (donThu) gom dòng theo id
    order_id INTEGER NOT NULL UNIQUE,
    kenh_id INTEGER NOT NULL,
    ma_san TEXT NOT NULL,
    ma_san_chuan TEXT NOT NULL,
    ten_khach TEXT,
    tong_gia_kenh INTEGER NOT NULL,
    giam_quan INTEGER NOT NULL DEFAULT 0,
    phi_pn INTEGER NOT NULL,
    thue_pn INTEGER NOT NULL,
    phi INTEGER NOT NULL,
    thue INTEGER NOT NULL,
    du_kien_ve INTEGER NOT NULL,
    nguoi TEXT,
    luc TEXT NOT NULL,
    UNIQUE (kenh_id, ma_san_chuan))`);
  const luc = getNow();
  for (const [ten, tt, mau, cong, phi, thue, thuTu] of KENH_GIEO) {
    await tx.run(`INSERT OR IGNORE INTO pos_kenh (ten, tien_to, mau, bat, cong_pn, phi_pn, thue_pn, thu_tu, luc_tao)
      VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?)`, [ten, tt, mau, cong, phi, thue, thuTu, luc]);
  }
  // Kho cũ / kho thử có thể chưa có bảng đơn (khuôn 088) → chỉ thêm cột khi bảng có
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  if (await coBang('pos_order_items')) {
    await themCot('pos_order_items', 'gia_kenh INTEGER');
    await themCot('pos_order_items', 'sua_gia_boi TEXT');
  }
  if (await coBang('pos_orders')) await themCot('pos_orders', 'san_tra INTEGER DEFAULT 0');
};
