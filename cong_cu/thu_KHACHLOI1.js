#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHACH-LOI-1 — (A) GET /customers/:id hết 500 · (B) POST /customers thiếu SĐT / tên → 400 có `code`
 *                    · (C) 3 nhánh 404 "không tìm thấy đơn" (xem / huỷ / xoá) cùng mã KHONG_TIM_THAY_DON
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (A: cột customer_id không có → 500; B, C: thiếu `code`). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:  node cong_cu/thu_KHACHLOI1.js          Bản đột biến: --goc <thư mục có server/ và node_modules>
 *  Khuôn thu_P3.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8), Express riêng mount đúng đường như index.js.
 *  So HTTP status + `code`, không dò lời báo (E12). Mọi ca "phải KHÔNG bị chặn" (K5): khách thật 200 đủ dữ liệu · đơn thật xem / huỷ / xoá 200.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khachloi1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_khachloi1_nv';
process.env.KH_JWT_SECRET = 'thu_khachloi1_kh';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); }
  else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  await db.initDatabase();
  await require(path.join(__dirname, 'gia_lap', 'monThu')).dungMonThu(db);
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/customers', require(R('customers.js')));
  app.use('/api/pos/orders', require(R('orders.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers: { Authorization: 'Bearer ' + tk, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
        body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const soKhach = async () => Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_customers')).n);
  let so = 0;
  const sdtMoi = () => '09' + String(40000000 + (++so)).padStart(8, '0');
  const taoKhach = async (ten) => {
    const sdt = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name, password, pin_code, created_at) VALUES (?, ?, ?, ?, ?)', [sdt, ten, 'mat_khau_bam_thu', 'pin_bam_thu', '2026-12-01T10:00:00']);
    return db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
  };
  const themGd = (sdt, n) => db.run('INSERT INTO pos_balance_transactions (customer_phone, type, amount, created_at) VALUES (?, ?, ?, ?)',
    [sdt, 'topup', 1000 * n, `2026-12-01T10:${String(n).padStart(2, '0')}:00`]);
  const themDon = (sdt, ma, luc = '2026-12-01T11:00:00') => db.run("INSERT INTO pos_orders (code, customer_phone, total, payment_method, status, created_at) VALUES (?, ?, 25000, 'cash', 'completed', ?)", [ma, sdt, luc]);

  // ── A. GET /customers/:id ────────────────────────────────────────────────
  muc('A. GET /customers/:id — đọc giao dịch / đơn theo SĐT (cột có thật), không 500');
  const a = await taoKhach('Khách A'), b = await taoKhach('Khách B');
  for (let n = 1; n <= 12; n++) await themGd(a.phone, n);
  await themGd(b.phone, 30);
  await themDon(a.phone, 'KL1-A'); await themDon(b.phone, 'KL1-B');
  const ra = await goi('GET', `/customers/${a.id}`);
  k('A1 khách có thật → 200 (không 500)', la(ra, 200), moTa(ra));
  k('A2 K5: 200 đủ dữ liệu cũ — id, phone, name, children, parent', ra.j.id === a.id && ra.j.phone === a.phone && ra.j.name === 'Khách A' && Array.isArray(ra.j.children) && ra.j.parent === null, ra.tho.slice(0, 120));
  k('A3 recent_transactions: đúng 10 dòng, của CHÍNH khách A, mới nhất trước', Array.isArray(ra.j.recent_transactions) && ra.j.recent_transactions.length === 10
    && ra.j.recent_transactions.every((g) => g.customer_phone === a.phone) && ra.j.recent_transactions[0].amount === 12000, JSON.stringify(ra.j.recent_transactions?.[0]));
  k('A4 recent_orders: chỉ đơn của khách A (KL1-A), không lẫn đơn khách B', Array.isArray(ra.j.recent_orders) && ra.j.recent_orders.length === 1 && ra.j.recent_orders[0].code === 'KL1-A', JSON.stringify(ra.j.recent_orders));
  k('A5 không lộ password / pin_code (sửa 500 không mở lỗ lộ băm — P3 E6)', ra.status === 200 && !ra.tho.includes('"password"') && !ra.tho.includes('"pin_code"') && !ra.tho.includes('mat_khau_bam_thu'), ra.tho.slice(0, 80));
  const rb = await goi('GET', `/customers/${b.id}`);
  k('A6 khách B chỉ thấy giao dịch + đơn của B (1 dòng mỗi loại)', la(rb, 200) && rb.j.recent_transactions?.length === 1 && rb.j.recent_orders?.length === 1 && rb.j.recent_orders[0].code === 'KL1-B', moTa(rb));
  const cc = await taoKhach('Khách C nhiều đơn');
  for (let n = 1; n <= 12; n++) await themDon(cc.phone, 'KL1-C' + String(n).padStart(2, '0'), `2026-12-02T10:${String(n).padStart(2, '0')}:00`);
  const rc = await goi('GET', `/customers/${cc.id}`);
  k('A8 khách 12 đơn → recent_orders đúng 10 đơn, mới nhất trước (KL1-C12 … KL1-C03)', la(rc, 200) && rc.j.recent_orders?.length === 10
    && rc.j.recent_orders[0].code === 'KL1-C12' && rc.j.recent_orders[9].code === 'KL1-C03', JSON.stringify(rc.j.recent_orders?.map((d) => d.code)));
  const ro = await goi('GET', '/customers/999999');
  k('A7 id không có → 404 như trước', la(ro, 404), moTa(ro));

  // ── B. POST /customers — thiếu SĐT / tên ─────────────────────────────────
  muc('B. POST /customers — thiếu SĐT / tên → 400 có `code`, không ghi gì');
  const truoc = await soKhach();
  const b1 = await goi('POST', '/customers', { name: 'Không SĐT' });
  const b2 = await goi('POST', '/customers', { phone: '', name: 'SĐT rỗng' });
  const b3 = await goi('POST', '/customers', { phone: sdtMoi() });
  const b4 = await goi('POST', '/customers', {});
  const b5 = await goi('POST', '/customers', { phone: 'abc', name: 'SĐT sai' });
  k('B1 thiếu SĐT → 400 SDT_KHONG_HOP_LE', la(b1, 400, 'SDT_KHONG_HOP_LE'), moTa(b1));
  k('B2 SĐT rỗng → 400 SDT_KHONG_HOP_LE', la(b2, 400, 'SDT_KHONG_HOP_LE'), moTa(b2));
  k('B3 có SĐT, thiếu tên → 400 TEN_TRONG', la(b3, 400, 'TEN_TRONG'), moTa(b3));
  k('B4 thiếu cả hai → 400 có code', b4.status === 400 && typeof b4.j.code === 'string' && b4.j.code !== '', moTa(b4));
  k('B5 SĐT sai dạng (đã có code từ trước) → 400 SDT_KHONG_HOP_LE', la(b5, 400, 'SDT_KHONG_HOP_LE'), moTa(b5));
  k('B6 cả 5 ca 400: lời tiếng Việt cho người dùng + không ghi khách nào', [b1, b2, b3, b4, b5].every((r) => typeof r.j.error === 'string' && r.j.error.length > 0) && await soKhach() === truoc, `${truoc} → ${await soKhach()}`);
  const sdtTao = sdtMoi();
  const b7 = await goi('POST', '/customers', { phone: sdtTao, name: 'Khách mới hợp lệ' });
  k('B7 K5: khách hợp lệ vẫn tạo được → 201', la(b7, 201) && b7.j.customer?.phone === sdtTao, moTa(b7));
  const b8 = await goi('POST', '/customers', { phone: sdtTao, name: 'Trùng SĐT' });
  k('B8 K5: SĐT đã có → 400 SDT_DA_CO (như trước)', la(b8, 400, 'SDT_DA_CO'), moTa(b8));

  // ── C. orders.js — 3 nhánh 404 ───────────────────────────────────────────
  muc('C. orders.js — xem / huỷ / xoá đơn không có → 404 + KHONG_TIM_THAY_DON; đơn có thật như trước');
  const c1 = await goi('GET', '/orders/999999');
  const c2 = await goi('PUT', '/orders/999999/cancel', { ly_do_ma: 'pha_nham' });
  const c3 = await goi('DELETE', '/orders/999999');
  k('C1 xem đơn không có → 404 KHONG_TIM_THAY_DON', la(c1, 404, 'KHONG_TIM_THAY_DON'), moTa(c1));
  k('C2 huỷ đơn không có → 404 KHONG_TIM_THAY_DON', la(c2, 404, 'KHONG_TIM_THAY_DON'), moTa(c2));
  k('C3 xoá đơn không có → 404 KHONG_TIM_THAY_DON', la(c3, 404, 'KHONG_TIM_THAY_DON'), moTa(c3));
  k('C4 cả ba giữ lời "Không tìm thấy đơn hàng" (không đổi lời)', [c1, c2, c3].every((r) => r.j.error === 'Không tìm thấy đơn hàng'), [c1, c2, c3].map((r) => r.j.error).join(' | '));
  const dc = await db.queryOne("SELECT id FROM pos_orders WHERE code = 'KL1-A'");
  const c5 = await goi('GET', `/orders/${dc.id}`);
  k('C5 K5: đơn có thật → xem 200 đúng mã đơn', la(c5, 200) && (c5.j.code === 'KL1-A' || c5.j.order?.code === 'KL1-A' || c5.j.data?.code === 'KL1-A'), moTa(c5) + ' ' + c5.tho.slice(0, 80));
  await themDon(a.phone, 'KL1-HUY'); await themDon(a.phone, 'KL1-XOA');
  const dh = await db.queryOne("SELECT id FROM pos_orders WHERE code = 'KL1-HUY'"), dx = await db.queryOne("SELECT id FROM pos_orders WHERE code = 'KL1-XOA'");
  const c6 = await goi('PUT', `/orders/${dh.id}/cancel`, { ly_do_ma: 'pha_nham' });
  k('C6 K5: đơn có thật → huỷ 200, trạng thái cancelled', la(c6, 200) && (await db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [dh.id])).status === 'cancelled', moTa(c6));
  const c7 = await goi('DELETE', `/orders/${dx.id}`);
  k('C7 K5: đơn có thật → xoá 200, dòng đơn mất', la(c7, 200) && !(await db.queryOne('SELECT id FROM pos_orders WHERE id = ?', [dx.id])), moTa(c7));

  sv.close();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.log('✗ sập: ' + e.stack); process.exit(2); });
