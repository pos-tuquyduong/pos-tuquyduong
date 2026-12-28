/**
 * THUE-MAU-1 — đọc doanh thu TÍNH THUẾ, tách theo ngày × (tại chỗ / trên sàn) × món. Chỉ SELECT; không công thức tiền mới:
 *   tính thuế = doanh thu thuần của Báo cáo (doanhThuKy) − tiền bán gói trong kỳ + phần gói khách đã lấy + phần gói hết quyền (không hoàn).
 * Đơn nào tính doanh thu, hoàn theo ngày hoàn, số khách trả từng dòng, chia gói: gọi đúng các hàm đang chạy (hoan/tinh, tienDaTra, chimai khoanGoi).
 * `doc(sql, thamSo)` = hàm đọc đã qua kính lọc hộ (ho/loc.js xemTheoHo) cho đơn, khoản hoàn; gói đọc cả quán rồi lấy lượt của hộ `ho` (khách mua gói ở hộ này
 * lấy ở hộ kia thì doanh thu thuộc hộ GIAO món — cùng luật cửa Chi Mai).
 */
const { sqlTinhDoanhThu, SQL_HOAN_TRA } = require('../hoan/tinh');
const { sqlDonNap } = require('../utils/viKhach');
const { sqlKhongThu } = require('../utils/danhDauThu');
const { ID_THE_TU } = require('../utils/diemThat');
const { chiaDaTra, COT_DONG } = require('../utils/tienDaTra');
const { khoanGoi } = require('../chimai/duLieu');
const { phanDon, phanHoan, CHUNG } = require('./tinh');

const laGoi = (d) => Number(d.product_id) < 0 && Number(d.product_id) > ID_THE_TU;
const COT_DON = 'id, DATE(created_at) AS ngay, total, shipping_fee, lam_tron, giam_mon_thuong, EXISTS (SELECT 1 FROM pos_don_kenh k WHERE k.order_id = pos_orders.id) AS san';

/** Các đơn thoả `dk` → Map(id → { ngay, san, phan }). `dk` là điều kiện trên pos_orders (hằng của nơi gọi). */
async function docDon(doc, dk, thamSo) {
  const don = await doc(`SELECT ${COT_DON} FROM pos_orders WHERE ${dk}`, thamSo);
  const dong = new Map();
  for (const d of await doc(`SELECT order_id, ${COT_DONG} FROM pos_order_items WHERE order_id IN (SELECT id FROM pos_orders WHERE ${dk}) ORDER BY id`, thamSo)) {
    dong.set(Number(d.order_id), [...(dong.get(Number(d.order_id)) || []), d]);
  }
  return new Map(don.map((o) => [Number(o.id), { ngay: o.ngay, san: Number(o.san) ? 1 : 0, phan: phanDon(o.total, chiaDaTra(o, dong.get(Number(o.id)) || []), laGoi) }]));
}

/**
 * Khoản tính thuế trong [tu, den] của hộ `ho` (null = quán một hộ) → [{ ngay, san, mon, loai: 'ban' | 'hoan' | 'goi', tien }], gộp theo khoá, bỏ dòng 0.
 * Mảng trả ra kèm `soDon` = Map(ngày → số đơn tính doanh thu, gồm đơn 0 đồng lấy từ gói) cho cột diễn giải của sổ.
 * `csdl` = { query } gốc (cả quán), `doc` = hàm đọc của hộ.
 */
async function khoanThue(csdl, doc, ho, { tu, den }) {
  const DT = sqlTinhDoanhThu('pos_orders');
  const ban = await docDon(doc, `${DT} AND DATE(created_at) BETWEEN ? AND ? AND NOT ${sqlDonNap('pos_orders')} AND ${sqlKhongThu('pos_orders')}`, [tu, den]);
  const hoan = await doc(`SELECT h.order_id, DATE(h.luc) AS ngay, h.so_tien FROM ${SQL_HOAN_TRA} AND DATE(h.luc) BETWEEN ? AND ? ORDER BY h.id`, [tu, den]);
  const donHoan = hoan.length ? await docDon(doc, `id IN (SELECT hh.order_id FROM pos_hoan_tien hh WHERE DATE(hh.luc) BETWEEN ? AND ?)`, [tu, den]) : new Map();
  const goi = (await khoanGoi(csdl, { tu, den, choThue: true })).filter((x) => x.ngay >= tu && x.ngay <= den && x.loai !== 'tra_lai' && (ho === null || x.ho === ho));
  const theo = new Map(), soDon = new Map();
  for (const o of ban.values()) soDon.set(o.ngay, (soDon.get(o.ngay) || 0) + 1);
  const them = (ngay, san, mon, loai, tien) => {
    const k = `${ngay}|${san}|${mon}|${loai}`, d = theo.get(k) || { ngay, san, mon, loai, tien: 0 };
    d.tien += tien;
    theo.set(k, d);
  };
  for (const o of ban.values()) for (const x of o.phan) them(o.ngay, o.san, x.mon, 'ban', x.tien);
  for (const h of hoan) { const o = donHoan.get(Number(h.order_id)); for (const x of phanHoan(h.so_tien, o.phan)) them(h.ngay, o.san, x.mon, 'hoan', x.tien); }
  for (const x of goi) them(x.ngay, 0, x.mon ?? CHUNG, 'goi', x.gia_tri);
  const ra = [...theo.values()].filter((d) => d.tien !== 0).sort((a, b) => (a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : a.san - b.san || a.mon - b.mon || (a.loai < b.loai ? -1 : 1)));
  return Object.assign(ra, { soDon });
}

/** Nhóm món của từng món: Map(product_id → mã nhóm) — để tra loại hình đặt theo nhóm. */
const nhomCuaMon = async (csdl) => new Map((await csdl.query('SELECT id, category FROM pos_products')).map((p) => [Number(p.id), String(p.category || '')]));

module.exports = { khoanThue, nhomCuaMon };
