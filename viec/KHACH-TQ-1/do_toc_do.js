#!/usr/bin/env node
/**
 * KHACH-TQ-1 — đo tốc độ tab Khách với 2.000 khách + 20.000 đơn (nghiệm thu: mở tab và bấm ô dưới 1 giây ở kho thử).
 * Chạy ở GỐC kho:   node viec/KHACH-TQ-1/do_toc_do.js
 * Máy chủ THẬT + kho TẠM (libsql file); mỗi cửa gọi 5 lần, ghi lần CHẬM NHẤT; rồi mở màn bằng Chromium đo từ lúc bấm tới lúc thấy dòng khách.
 * GIỚI HẠN (nói thẳng): kho nằm cùng máy, không qua mạng Render → Turso. Mỗi câu hỏi tới Turso thêm một vòng mạng; các câu của một cửa đi song song.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.resolve(path.join(__dirname, '..', '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'do_khachtq1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'do_khachtq1_' + crypto.randomBytes(12).toString('hex');
const CONG = 44000 + Math.floor(Math.random() * 900);
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'do_khachtq1_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = String(CONG);
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
const SO_KHACH = 2000, SO_DON = 20000, NGUONG_MS = 1000, SO_LAN = 5;

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const goc = `http://127.0.0.1:${CONG}`;
  for (let i = 0; i < 100; i++) { try { if ((await fetch(goc + '/api/pos/health')).ok) break; } catch { /* chưa lên */ } await new Promise((ok) => setTimeout(ok, 200)); }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const nay = getNow();
  const truoc = (n, s) => new Date(Date.parse(nay + 'Z') - n * 86400000 - s * 1000).toISOString().slice(0, 19);
  // sinh dữ liệu trong SQL: 1..N bằng CTE, số tất định (không ngẫu nhiên)
  await db.run(`INSERT INTO pos_customers (phone, name, ngay_sinh, created_at, updated_at) WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ${SO_KHACH})
    SELECT '09' || printf('%08d', i), 'Khách số ' || i, date('1990-01-01', '+' || (i % 365) || ' days'), datetime('${nay}', '-' || (i % 400) || ' days'), '${nay}' FROM n`);
  await db.run(`INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, qua) SELECT phone, (id % 7) * 10000, 0, 0, 0 FROM pos_customers`);
  await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, status, created_at) WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ${SO_DON})
    SELECT 'DO' || i, CASE WHEN i % 5 = 0 THEN NULL ELSE '09' || printf('%08d', 1 + (i * 37) % (CASE WHEN i % 2 = 0 THEN 300 ELSE ${SO_KHACH} END)) END, NULL, 45000, 45000, 'cash', CASE WHEN i % 50 = 0 THEN 'cancelled' ELSE 'completed' END,
      replace(datetime('${nay}', '-' || ((i * 7 + i / 300 * 5) % 300) || ' days', '-' || (i % 600) || ' minutes'), ' ', 'T') FROM n`);
  const dem = async (b) => Number((await db.queryOne(`SELECT COUNT(*) AS n FROM ${b}`)).n);
  logGoc(`Kho thử: ${await dem('pos_customers')} khách · ${await dem('pos_orders')} đơn · ${nay.slice(0, 10)}`);
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const the = jwt.sign({ userId: (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' LIMIT 1")).id }, KHOA_NV, { expiresIn: '1h' });
  let cham = 0;
  const ghi = (ten, ms) => { const ok = ms < NGUONG_MS; if (!ok) cham++; logGoc(`  ${ok ? '✓' : '✗'} ${String(Math.round(ms)).padStart(5)} ms  ${ten}`); };
  const cua = async (ten, u) => {
    let max = 0, co = 0;
    for (let i = 0; i < SO_LAN; i++) { const t = performance.now(); const r = await fetch(goc + '/api/pos' + u, { headers: { Authorization: 'Bearer ' + the } }); const c = await r.text(); if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`); max = Math.max(max, performance.now() - t); co = c.length; }
    ghi(`${ten} (${(co / 1024).toFixed(1)} kB)`, max);
  };
  await cua('tổng quan + sáu ô', '/khach/tong-quan');
  for (const [ten, m] of [['Vừa ghé quán', 'tat_ca'], ['Sinh nhật', 'sinh_nhat_7'], ['Lâu chưa ghé', 'lau_chua_ghe:30'], ['Thẻ sắp hết', 'the_sap_het'], ['Khách ruột', 'khach_ruot'], ['Khách mới', 'moi_30'], ['Có tiền ví', 'co_tien_vi']]) await cua('ô ' + ten, '/khach/ds?nhom=' + encodeURIComponent(m));
  await cua('trang cuối', '/khach/ds?nhom=tat_ca&tu=1980');
  await cua('tìm "so 19"', '/khach/ds?q=' + encodeURIComponent('so 19'));
  await cua('tìm theo số', '/khach/ds?q=0900000123');
  await cua('mở một khách', '/v2/customers/0900000123');
  await cua('Bán hàng: gợi ý khi gõ', '/v2/customers/search/00001');
  await cua('(để so) cửa cũ tải hết danh sách', '/v2/customers');

  const { chromium } = require('playwright');
  const tr = await chromium.launch();
  const ctx = await tr.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(goc) ? r.continue() : r.abort()));
  await ctx.addInitScript((t) => localStorage.setItem('pos_token', t), the);
  const p = await ctx.newPage();
  await p.goto(goc + '/orders'); await p.locator('a[href="/customers"]:visible').first().waitFor();
  const dem2 = async (ten, bam, thay) => { const t = performance.now(); await bam(); await thay(); ghi('màn: ' + ten, performance.now() - t); };
  await dem2('mở tab Khách tới khi thấy sáu ô + danh sách', () => p.locator('a[href="/customers"]:visible').first().click(), async () => { await p.locator('.kq-o6 button').first().waitFor(); await p.locator('.kh-dong').first().waitFor(); });
  for (const [ten, dau] of [['Khách ruột', 'khách ruột'], ['Lâu chưa ghé', '30 ngày chưa ghé'], ['Có tiền ví', 'còn tiền trong ví']]) {
    await dem2(`bấm ô ${ten}`, () => p.locator('.kq-o6 button', { hasText: ten }).click(), async () => { await p.locator('.kq-dau', { hasText: dau }).waitFor(); await p.locator('.kh-dong').first().waitFor(); });
  }
  await tr.close();
  logGoc(cham ? `→ ${cham} chỗ chậm hơn ${NGUONG_MS} ms` : `→ mọi chỗ dưới ${NGUONG_MS} ms`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(cham ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
