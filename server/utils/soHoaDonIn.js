/**
 * P17 — số hoá đơn + nhật ký in hoá đơn: MỘT chỗ cho in qua trình duyệt (routes/settings.js /invoice/next-number, /invoice/log) và in qua trạm
 * (utils/hangDoiIn.js khi lệnh bill in xong). Số đếm theo năm (giờ VN) như cũ: 00001/2026.
 */
const { queryOne, run } = require('../database');
const { getNow, getToday } = require('./helpers');

/** Số hoá đơn kế tiếp của năm hiện tại: { invoiceNumber, nextNumber, year }. */
async function soHoaDonKeTiep() {
  const year = Number(getToday().slice(0, 4));   // GIO-VN-1: năm theo giờ VN
  // BAN-THAT-2: sau khi xoá số liệu thử mà giữ vài đơn, số dòng ít hơn số lớn nhất đã in → lấy số lớn hơn, không cấp lại số đã in
  const r = await queryOne('SELECT COUNT(*) AS n, MAX(CAST(invoice_number AS INTEGER)) AS lon FROM pos_invoice_logs WHERE invoice_number LIKE ?', [`%/${year}`]);
  const nextNumber = Math.max(Number(r?.n || 0), Number(r?.lon || 0)) + 1;
  return { invoiceNumber: `${String(nextNumber).padStart(5, '0')}/${year}`, nextNumber, year };
}

/** Ghi một dòng nhật ký in hoá đơn + gắn số hoá đơn vào đơn. Trả id dòng nhật ký. */
async function ghiLogHoaDon({ order_id, order_code, invoice_number, paper_size = '80mm', print_type = 'print', printed_by = null, printed_by_name = null }) {
  const r = await run(`INSERT INTO pos_invoice_logs (order_id, order_code, invoice_number, paper_size, printed_by, printed_by_name, print_type, printed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [order_id, order_code, invoice_number, paper_size, printed_by, printed_by_name, print_type, getNow()]);
  await run('UPDATE pos_orders SET invoice_number = ? WHERE id = ?', [invoice_number, order_id]);
  return r.lastInsertRowid;
}

/** Số lần đã in bill của đơn (dòng nhật ký còn hiệu lực) — nguồn của "IN LẠI · LẦN n" (client/src/utils/hoaDon.js soLanInLai). */
async function demLanIn(orderId) {
  return Math.round(Number((await queryOne('SELECT COUNT(*) AS n FROM pos_invoice_logs WHERE order_id = ? AND is_deleted = 0', [orderId]))?.n) || 0);
}

module.exports = { soHoaDonKeTiep, ghiLogHoaDon, demLanIn };
