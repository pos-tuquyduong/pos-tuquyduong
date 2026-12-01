/**
 * Bước 041 (KHO-MON-1): nhóm Topping cố định + % lệch theo nhóm món. Chỉ THÊM; bảng cũ (kho_nhom_cong_thuc, kho_san_pham.nhom_id) giữ nguyên.
 *   1. pos_nhom_mon.lech_cho_phep REAL — % lệch cho phép của thành phẩm theo NHÓM MÓN (thay nhóm công thức; NULL = không cảnh báo).
 *   2. Nhóm cố định mã 'topping' tên 'Topping' (INSERT OR IGNORE). Nhóm khác đã mang tên "Topping" (quán tự tạo) → "Topping (cũ)" (Q6 — chủ quán 30.11).
 *   3. Món la_topping = 1 → category 'topping'; món ở 'topping' mà cờ 0 → cờ 1 (topping ⇔ nhóm Topping, hai chiều).
 *   4. Chép % lệch sang nhóm món còn NULL (Q1a): các món của nhóm mang đúng một số → số đó; nhiều số → số NHỎ NHẤT (không bỏ sót cảnh báo cũ);
 *      chưa món nào có → nhóm công thức TRÙNG TÊN (gọn khoảng trắng, không phân biệt hoa thường).
 * Đổi dữ liệu → chép _sao_luu_041_<bảng> trước (cùng khuôn chay.js). Chạy lại: mọi câu có điều kiện → không đổi gì.
 */
const { getNow } = require('../utils/helpers');
const { MA_NHOM_TOPPING } = require('../utils/topping');

const TEN_NHOM_TOPPING = 'Topping';
const TEN_NHOM_CU = 'Topping (cũ)';
const gon = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

module.exports.chay = async (tx, { themCot }) => {
  const coBang = async (ten) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [ten]));
  const saoLuu = (bang) => tx.run(`CREATE TABLE IF NOT EXISTS _sao_luu_041_${bang} AS SELECT * FROM ${bang}`);
  if (!(await coBang('pos_nhom_mon'))) return;
  await themCot('pos_nhom_mon', 'lech_cho_phep REAL');

  const trungTen = (await tx.query('SELECT ma, ten FROM pos_nhom_mon WHERE ma <> ?', [MA_NHOM_TOPPING])).filter((g) => gon(g.ten) === gon(TEN_NHOM_TOPPING));
  if (trungTen.length) {
    await saoLuu('pos_nhom_mon');
    for (const g of trungTen) await tx.run('UPDATE pos_nhom_mon SET ten = ? WHERE ma = ?', [TEN_NHOM_CU, g.ma]);
  }
  const max = await tx.queryOne('SELECT COALESCE(MAX(thu_tu), 0) AS m FROM pos_nhom_mon');
  await tx.run('INSERT OR IGNORE INTO pos_nhom_mon (ma, ten, thu_tu, tao_luc) VALUES (?, ?, ?, ?)', [MA_NHOM_TOPPING, TEN_NHOM_TOPPING, Number(max.m) + 1, getNow()]);

  if (!(await coBang('pos_products'))) return;   // kho mới / kho thử không có bảng món: chỉ cột + nhóm cố định
  {
    const can = await tx.queryOne(`SELECT COUNT(*) AS n FROM pos_products WHERE (COALESCE(la_topping, 0) = 1 AND COALESCE(category, '') <> ?)
      OR (category = ? AND COALESCE(la_topping, 0) <> 1)`, [MA_NHOM_TOPPING, MA_NHOM_TOPPING]);
    if (Number(can.n) > 0) {
      await saoLuu('pos_products');
      await tx.run("UPDATE pos_products SET category = ? WHERE COALESCE(la_topping, 0) = 1 AND COALESCE(category, '') <> ?", [MA_NHOM_TOPPING, MA_NHOM_TOPPING]);
      await tx.run('UPDATE pos_products SET la_topping = 1 WHERE category = ? AND COALESCE(la_topping, 0) <> 1', [MA_NHOM_TOPPING]);
    }
  }

  if (!(await coBang('kho_nhom_cong_thuc')) || !(await coBang('kho_san_pham'))) return;
  const ct = await tx.query('SELECT ten, lech_cho_phep FROM kho_nhom_cong_thuc WHERE lech_cho_phep IS NOT NULL');
  for (const g of await tx.query('SELECT ma, ten FROM pos_nhom_mon WHERE lech_cho_phep IS NULL')) {
    const so = (await tx.query(`SELECT DISTINCT n.lech_cho_phep AS l FROM pos_products p JOIN kho_san_pham s ON s.pos_product_id = p.id
      JOIN kho_nhom_cong_thuc n ON n.id = s.nhom_id WHERE p.category = ? AND n.lech_cho_phep IS NOT NULL`, [g.ma])).map((r) => Number(r.l));
    const lech = so.length ? Math.min(...so) : ct.find((n) => gon(n.ten) === gon(g.ten))?.lech_cho_phep;
    if (lech != null) await tx.run('UPDATE pos_nhom_mon SET lech_cho_phep = ? WHERE ma = ? AND lech_cho_phep IS NULL', [Number(lech), g.ma]);
  }
};
