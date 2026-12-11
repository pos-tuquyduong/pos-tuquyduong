#!/usr/bin/env node
/**
 * CHONG-TRUNG-1 — ĐO (không phải bài thử): bấm hai lần CÙNG thân trên code hôm nay ra sao, cho bảng A1 của ke_hoach.md.
 * Chạy ở gốc kho: node viec/CHONG-TRUNG-1/do_A1.js — kho tạm, Express riêng (khuôn cong_cu/thu_NAP1.js), không gọi mạng ngoài.
 * In mỗi đường: status hai lần + số dòng sổ / đơn tăng thêm.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'do_chongtrung1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'do_ct1_' + Date.now();
const logGoc = console.log;
const G_DAI = require(path.join(MAY_CHU, 'utils', 'giftCard.js')).DO_DAI_MA || 12;
const imLang = () => { console.log = console.error = console.warn = () => {}; };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require(path.join(GOC, 'cong_cu', 'gia_lap', 'monThu')).dungMonThu(db);
  const { donCu } = require(path.join(GOC, 'cong_cu', 'gia_lap', 'donCu'));
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [require(path.join(GOC, 'node_modules', 'bcryptjs')).hashSync('2468', 4)]);
  const app = express();
  app.use(express.json());
  for (const [u, f] of [['orders', 'orders.js'], ['wallets', 'wallets.js'], ['refunds', 'refunds.js'], ['damages', 'damages.js'], ['orders', 'don-mo-rong.js'], ['gift-card', 'gift-card.js'], ['packages', 'packages.js']]) app.use('/api/pos/' + u, require(path.join(MAY_CHU, 'routes', f)));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body) => {
    const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return `${r.status}${j.code ? ' ' + j.code : ''}`;
  };
  const dem = async (sql, p = []) => Number((await db.queryOne(sql, p)).n);
  const soVi = (sdt) => dem('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [sdt]);
  const viCon = async (sdt) => Number((await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sp.id]);
  const mon = (sl) => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl }];
  const ra = [];
  const bao = (duong, kieu, a, b, truoc, sau, them = '') => ra.push(`${duong} · ${kieu}: lần 1 ${a} · lần 2 ${b} · thêm ${sau - truoc} dòng${them}`);

  // 1. Nạp tay — tuần tự rồi song song
  let s = '0901000001', t = await soVi(s);
  const nap = { phone: s, amount: 10000, customer_name: 'Đo', notes: 'đo', payment_method: 'cash' };
  bao('POST /wallets/topup', 'tuần tự', await goi('POST', '/wallets/topup', nap), await goi('POST', '/wallets/topup', nap), t, await soVi(s), ` · ví ${await viCon(s)}đ (đúng 10000)`);
  s = '0901000002'; t = await soVi(s);
  const [a1, a2] = await Promise.all([goi('POST', '/wallets/topup', { ...nap, phone: s }), goi('POST', '/wallets/topup', { ...nap, phone: s })]);
  bao('POST /wallets/topup', 'song song', a1, a2, t, await soVi(s), ` · ví ${await viCon(s)}đ (đúng 10000)`);
  // 2. Điều chỉnh (PIN chủ quán)
  s = '0901000003'; t = await soVi(s);
  const dc = { phone: s, amount: 5000, customer_name: 'Đo', reason: 'đo bấm hai lần', pin: '2468' };
  bao('POST /wallets/adjust', 'tuần tự', await goi('POST', '/wallets/adjust', dc), await goi('POST', '/wallets/adjust', dc), t, await soVi(s), ` · ví ${await viCon(s)}đ (đúng 5000)`);
  // 3. Đơn thẳng tiền mặt (không màn nào gọi — đơn quầy đi qua phiên)
  t = await dem('SELECT COUNT(*) AS n FROM pos_orders');
  const don = { customer_phone: '0901000004', customer_name: 'Đo', items: mon(2), payment_method: 'cash', cash_amount: 50000, cash_received: 50000 };
  bao('POST /orders (thẳng, tiền mặt)', 'tuần tự', await goi('POST', '/orders', don), await goi('POST', '/orders', don), t, await dem('SELECT COUNT(*) AS n FROM pos_orders'), ' đơn');
  const donId = Number((await db.queryOne('SELECT id FROM pos_orders ORDER BY id DESC LIMIT 1')).id);
  // 4. Thu nợ đơn cũ — đủ nợ (như màn Lịch sử đơn) và một phần
  const no = await donCu(MAY_CHU, { customer_phone: '0901000005', customer_name: 'Nợ', items: mon(2), payment_method: 'debt', debt_amount: 50000 });
  const noId = no.body.order.id;
  t = await dem("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE type = 'debt_payment'");
  const thuDu = { payment_method: 'cash', amount: 50000 };
  bao(`POST /orders/:id/pay-debt (đủ nợ)`, 'tuần tự', await goi('POST', `/orders/${noId}/pay-debt`, thuDu), await goi('POST', `/orders/${noId}/pay-debt`, thuDu), t,
    await dem("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE type = 'debt_payment'"), ' dòng debt_payment');
  const no2 = (await donCu(MAY_CHU, { customer_phone: '0901000006', customer_name: 'Nợ', items: mon(2), payment_method: 'debt', debt_amount: 50000 })).body.order.id;
  t = await dem("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE type = 'debt_payment'");
  const thuMot = { payment_method: 'cash', amount: 10000 };
  bao(`POST /orders/:id/pay-debt (một phần 10000)`, 'tuần tự', await goi('POST', `/orders/${no2}/pay-debt`, thuMot), await goi('POST', `/orders/${no2}/pay-debt`, thuMot), t,
    await dem("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE type = 'debt_payment'"), ` dòng · còn nợ ${(await db.queryOne('SELECT debt_amount FROM pos_orders WHERE id = ?', [no2])).debt_amount}đ (đúng 40000)`);
  // 5. Đền bù sự cố — đơn 2 ly, đền 1 ly × 2 lần bấm
  const ma = (await db.queryOne('SELECT product_code FROM pos_order_items WHERE order_id = ? LIMIT 1', [donId])).product_code;
  s = '0901000004'; t = await soVi(s);
  const den = { order_id: donId, product_code: ma, quantity: 1, reason: 'spilled', action: 'refund', refund_amount: 20000 };
  bao('POST /damages (đền 1 ly)', 'tuần tự', await goi('POST', '/damages', den), await goi('POST', '/damages', den), t, await soVi(s), ` · ví ${await viCon(s)}đ (đúng 20000)`);
  // 6. Huỷ đơn, yêu cầu hoàn / duyệt, xoá đơn — có cổng trạng thái (đơn trả ví: nạp trước)
  for (const x of ['0901000007', '0901000008', '0901000009']) await goi('POST', '/wallets/topup', { phone: x, amount: 25000, payment_method: 'cash' });
  const d2 = (await donCu(MAY_CHU, { customer_phone: '0901000007', customer_name: 'Hủy', items: mon(1), payment_method: 'balance', balance_amount: 25000 })).body;
  s = '0901000007'; t = await soVi(s);
  const huy = { ly_do_ma: 'bam_nham' };
  bao('PUT /orders/:id/cancel', 'tuần tự', await goi('PUT', `/orders/${d2?.order?.id}/cancel`, huy), await goi('PUT', `/orders/${d2?.order?.id}/cancel`, huy), t, await soVi(s));
  const d3 = (await donCu(MAY_CHU, { customer_phone: '0901000008', customer_name: 'Hoàn', items: mon(1), payment_method: 'balance', balance_amount: 25000 })).body.order.id;
  t = await dem('SELECT COUNT(*) AS n FROM pos_refund_requests');
  bao('POST /refunds', 'tuần tự', await goi('POST', '/refunds', { order_id: d3, reason: 'đo' }), await goi('POST', '/refunds', { order_id: d3, reason: 'đo' }), t, await dem('SELECT COUNT(*) AS n FROM pos_refund_requests'), ' yêu cầu');
  const rq = (await db.queryOne('SELECT id FROM pos_refund_requests ORDER BY id DESC LIMIT 1')).id;
  s = '0901000008'; t = await soVi(s);
  bao('POST /refunds/:id/approve', 'tuần tự', await goi('POST', `/refunds/${rq}/approve`, {}), await goi('POST', `/refunds/${rq}/approve`, {}), t, await soVi(s));
  const d4 = (await donCu(MAY_CHU, { customer_phone: '0901000009', customer_name: 'Xoá', items: mon(1), payment_method: 'balance', balance_amount: 25000 })).body.order.id;
  s = '0901000009'; t = await soVi(s);
  bao('DELETE /orders/:id', 'tuần tự', await goi('DELETE', `/orders/${d4}`), await goi('DELETE', `/orders/${d4}`), t, await soVi(s));
  // 7. Nhập gift card (thẻ dựng thẳng vào bảng), kết thúc gói không hoàn (gói dựng thẳng), đổi cách trả CK → tiền mặt (đơn cũ CK)
  const MA_GC = 'A'.repeat(G_DAI);
  await db.run(`INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, order_id, mua_luc, het_han_nhap) VALUES (?, 1, 'đo', 100000, 100000, ?, '2026-01-01T00:00:00', '2099-01-01T00:00:00')`, [MA_GC, donId]);
  s = '0901000010'; t = await soVi(s);
  bao('POST /gift-card/nhap', 'tuần tự', await goi('POST', '/gift-card/nhap', { phone: s, ma: MA_GC }), await goi('POST', '/gift-card/nhap', { phone: s, ma: MA_GC }), t, await soVi(s), ` · ví ${await viCon(s)}đ (đúng 100000)`);
  const goiMau = Number((await db.run("INSERT INTO pos_packages (code, name) VALUES ('DO_CT1', 'Gói đo')")).lastInsertRowid);
  const goiId = Number((await db.run("INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status) VALUES ('0901000011', ?, ?, 10, 2, 'active')", [goiMau, donId])).lastInsertRowid);
  const kt = { reason: 'đo bấm hai lần', hoan: false };
  bao('PUT /packages/customer-packages/:id/cancel', 'tuần tự', await goi('PUT', `/packages/customer-packages/${goiId}/cancel`, kt), await goi('PUT', `/packages/customer-packages/${goiId}/cancel`, kt), 0, 0, ' (không hoàn: không dòng sổ)');
  const ck = (await donCu(MAY_CHU, { customer_phone: '0901000012', customer_name: 'CK', items: mon(1), payment_method: 'transfer', transfer_amount: 25000 })).body.order.id;
  const doi = { sang: 'cash', ly_do: 'đo' };
  bao('POST /orders/:id/doi-cach-tra', 'tuần tự', await goi('POST', `/orders/${ck}/doi-cach-tra`, doi), await goi('POST', `/orders/${ck}/doi-cach-tra`, doi), 0, 0,
    ` · tiền mặt ${(await db.queryOne('SELECT cash_amount FROM pos_orders WHERE id = ?', [ck])).cash_amount} (đúng 25000)`);
  sv.close();
  console.log = logGoc;
  for (const d of ra) console.log(d);
  process.exit(0);
}
main().catch((e) => { console.log = logGoc; console.log('SẬP:', e.stack); process.exit(1); });
