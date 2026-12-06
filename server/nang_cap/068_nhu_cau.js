/**
 * Bước 068 (NHU-CAU-1): danh sách nhu cầu của món là DỮ LIỆU. pos_nhu_cau: `ma` chữ cố định (món giữ mảng mã ở pos_products.nhu_cau — không đổi khi đổi
 * tên), tên, biểu tượng vẽ sẵn (bộ mã của App KH), thứ tự, ẩn / hiện. pos_anh_nhu_cau: ảnh riêng ≤ 23 KB (vừa ô Excel → nằm trong sao lưu, khuôn ảnh nguyên liệu).
 * Gieo 6 nhu cầu cũ ĐÚNG mã cũ (server/utils/thongTinMon.js trước việc này) → món đã tick giữ nguyên. Chỉ THÊM bảng; chạy lại không đổi gì.
 */
const { getNow } = require('../utils/helpers');

const GIEO = [['ngu_ngon', 'Ngủ ngon', 'moon'], ['dep_da', 'Đẹp da', 'blossom'], ['am_bung', 'Ấm bụng', 'flame'], ['tinh_tao', 'Tỉnh táo', 'sun'],
  ['bo_khi', 'Bổ khí', 'swirl'], ['giai_nhiet', 'Giải nhiệt', 'drop']];

module.exports.chay = async (tx) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_nhu_cau (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ma TEXT NOT NULL UNIQUE,
    ten TEXT NOT NULL,
    icon TEXT NOT NULL,
    thu_tu INTEGER NOT NULL,
    hien INTEGER NOT NULL DEFAULT 1,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT NOT NULL
  )`);
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_anh_nhu_cau (
    ma TEXT PRIMARY KEY,
    kieu TEXT NOT NULL,
    du_lieu TEXT NOT NULL,
    co INTEGER NOT NULL,
    phien_ban TEXT NOT NULL,
    sua_luc TEXT NOT NULL
  )`);
  const luc = getNow();
  for (const [i, [ma, ten, icon]] of GIEO.entries()) {
    await tx.run('INSERT INTO pos_nhu_cau (ma, ten, icon, thu_tu, hien, tao_luc, sua_luc) VALUES (?, ?, ?, ?, 1, ?, ?) ON CONFLICT(ma) DO NOTHING', [ma, ten, icon, i + 1, luc, luc]);
  }
};
