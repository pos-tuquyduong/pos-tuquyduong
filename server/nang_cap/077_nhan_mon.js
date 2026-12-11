/**
 * Bước nhãn món (NHAN-MON-1 — main đã có 077 → khi gộp đánh thành 078; xem viec/NHAN-MON-1/trang_thai.md): nhãn món là DỮ LIỆU. pos_nhan_mon:
 * tên ≤ 20 ký tự, màu (mã trong server/utils/nhanMon.js MAU_NHAN), thứ tự, ẩn / hiện, ma_he_thong ('moi' = nhãn "Mới" tự động — utils/nhanMon.js).
 * Món giữ mảng id ở pos_products.nhan (chuỗi JSON; NULL = không nhãn). Gieo 4 nhãn CHỈ khi bảng rỗng; cột qua themCot (tự sao lưu bảng có dòng).
 * Chạy lại không đổi gì.
 */
const { getNow } = require('../utils/helpers');

const GIEO = [['Mới', 'vang', 'moi'], ['Hot', 'do', null], ['Bán chạy', 'kem', null], ['Đặc biệt', 'do', null]];

module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_nhan_mon (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ten TEXT NOT NULL,
    mau TEXT NOT NULL,
    thu_tu INTEGER NOT NULL,
    hien INTEGER NOT NULL DEFAULT 1,
    ma_he_thong TEXT UNIQUE,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT NOT NULL
  )`);
  if (!Number((await tx.queryOne('SELECT COUNT(*) AS n FROM pos_nhan_mon')).n)) {
    const luc = getNow();
    for (const [i, [ten, mau, ma]] of GIEO.entries()) {
      await tx.run('INSERT INTO pos_nhan_mon (ten, mau, thu_tu, hien, ma_he_thong, tao_luc, sua_luc) VALUES (?, ?, ?, 1, ?, ?, ?)', [ten, mau, i + 1, ma, luc, luc]);
    }
  }
  if (await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_products'")) await themCot('pos_products', 'nhan TEXT');
};
