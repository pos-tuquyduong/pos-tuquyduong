#!/usr/bin/env node
/**
 * THỬ TRAM-GON-1 — màn Trạm in: "Đã xong gần đây" một đơn một dòng (mở ra xem chi tiết) + nút "Học lại khổ tem" (lệnh TSPL học khe cho máy tem).
 *
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:  node cong_cu/thu_TRAMGON1.js [--goc <thư mục có server/ client/src/ tram_in/ (bản sao đột biến)>]
 *  [G] gom lệnh theo đơn (hàm thuần client/src/utils/tramIn.js) · [V] thành phần DaXong vẽ ở Node (renderToStaticMarkup — trạng thái mặc định)
 *  [S] máy chủ THẬT: danh sách đã xong theo SỐ ĐƠN · [H] lệnh học khổ qua hàng đợi · [N] không đụng tiền · [L] lỗi máy · [Q] quyền
 *  [M] trạm THẬT (tram_in.js) + POS giả + máy tem giả: báo hỗ trợ, gửi đúng chuỗi TSPL, lỗi không tự làm lại.
 *  [D] màn Trạm in THẬT trong Chromium (esbuild đóng gói index.jsx, chỉ inTramApi / useAuth giả): bấm mở / thu, In lại đúng id, Xem tất cả, 390 px,
 *      nút học khổ mờ / sáng. In ✓ / ✗ RIÊNG, KHÔNG vào dòng tổng (cổng GitHub không có Chromium — SỐ CA phải bằng nhau ở hai nơi); ca D đỏ vẫn làm bài
 *      thoát 1. Không có Chromium → CHƯA KIỂM. Số mong đợi viết TAY.
 */
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

const REPO = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : REPO;
const SV = path.join(GOC, 'server');
const CS = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tramgon1_'));
process.env.JWT_SECRET = 'thu_tramgon1_' + crypto.randomBytes(8).toString('hex');
const nm = (m) => require(path.join(REPO, 'node_modules', m));
const jwt = nm('jsonwebtoken');
const { createClient } = nm('@libsql/client');

let dat = 0, hong = 0, hongD = 0, soCaD = 0, chuaKiem = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const kD = (ten, dung, them = '') => {   // ca Chromium: ngoài dòng tổng
  soCaD++;
  if (dung) console.log(`  ✓ ${ten}`); else { hongD++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doan = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten} — sập`, false, e.stack ? e.stack.split('\n').slice(0, 2).join(' ') : e); } };
const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Đóng gói tệp quầy bằng esbuild. node → module CommonJS; browser → iife. `gia` = { tên tệp bị nhập: nội dung thay } (chỉ khi người nhập là index.jsx). */
async function dongGoi(noi, nenTang, gia = {}) {
  const esbuild = require(path.join(REPO, 'client', 'node_modules', 'esbuild'));
  const thayThe = { name: 'gia', setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => {
      if (!/TramIn[\\/]index\.jsx$/.test(a.importer)) return undefined;
      const ten = Object.keys(gia).find((x) => a.path.endsWith(x));
      return ten ? { path: ten, namespace: 'gia' } : undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ contents: gia[a.path], loader: 'js', resolveDir: path.join(CS, 'pages', 'TramIn') }));
  } };
  const kq = await esbuild.build({ stdin: { contents: noi, resolveDir: path.join(REPO, 'client'), loader: 'js' }, bundle: true, write: false,
    format: nenTang === 'node' ? 'cjs' : 'iife', platform: nenTang === 'node' ? 'node' : 'browser', jsx: 'automatic', plugins: [thayThe],
    loader: { '.css': 'empty', '.png': 'dataurl', '.svg': 'dataurl', '.jpg': 'dataurl' },
    nodePaths: [path.join(REPO, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"MODE":"production","PROD":true}' }, logLevel: 'silent' });
  if (nenTang !== 'node') return kq.outputFiles[0].text;
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

// Lệnh mẫu (dạng GET /api/pos/in/lenh) — id giảm dần như máy chủ trả
let soId = 1000;
const L = (o) => ({ id: ++soId, order_id: 1, loai: 'bill', to_so: 0, so_lien: 1, lan: 1, in_lai: false, nguon: 'quay', trang_thai: 'da_in', ma_loi: null,
  tao_luc: '2026-12-08T10:00:00', tao_boi: 'Lan', xong_luc: '2026-12-08T10:00:05', xu_ly_boi: null, code: 'ORD-1', co_lenh_sau: false, ...o });

async function phanThuan() {
  let T = {};
  try { T = await import(pathToFileURL(path.join(CS, 'utils', 'tramIn.js')).href); } catch (e) { k('G0 nạp tramIn.js', false, e.message); }
  const gom = (ds) => (typeof T.gomDonXong === 'function' ? T.gomDonXong(ds) : null);

  muc('[G] Gom lệnh đã xong theo đơn (hàm thuần gomDonXong)');
  soId = 1000;
  const a = [L({ order_id: 7, code: 'ORD-7', so_lien: 2 }), L({ order_id: 7, code: 'ORD-7', loai: 'tem' }), L({ order_id: 7, code: 'ORD-7', loai: 'pha_che' }),
    L({ order_id: 7, code: 'ORD-7', loai: 'bill', so_lien: 1, in_lai: true, lan: 2, tao_boi: 'Minh', xong_luc: '2026-12-08T10:09:30', xu_ly_boi: null })].reverse();
  const g1 = gom(a);
  k('G1 đơn có 4 lệnh (bill 2 liên · tem · pha chế · bill in lại) → MỘT dòng; tóm tắt đếm LỆNH mỗi loại "Bill ×2 · Tem · Pha chế · in lại" (liên không cộng vào — một đơn vị); giờ + người của lệnh MỚI nhất (10:09 Minh); ✓ đã in',
    g1?.length === 1 && g1[0].lenh.length === 4 && g1[0].tomTat === 'Bill ×2 · Tem · Pha chế · in lại' && g1[0].gio === '10:09' && g1[0].nguoi === 'Minh' && g1[0].du === true && g1[0].code === 'ORD-7',
    JSON.stringify(g1 && g1.map((g) => ({ ...g, lenh: g.lenh.length }))));
  soId = 2000;
  const b = [L({ order_id: 8, code: null, trang_thai: 'da_in' }), L({ order_id: 8, code: null, loai: 'tem', trang_thai: 'bo', ma_loi: 'MAT_KET_NOI' }),
    L({ order_id: 9, code: null, nguon: 'app', trang_thai: 'in_tay', xu_ly_boi: 'Hoa' })].reverse();
  const g2 = gom(b);
  k('G2 hai đơn khác nhau cùng không có mã (đơn đã xoá) → HAI dòng theo order_id; đơn có lệnh "bỏ" → du false (vàng); in bằng máy quầy (in_tay) tính là đã in; đơn App có cờ app; mã thay bằng #id',
    g2?.length === 2 && g2[0].code === '#9' && g2[0].app === true && g2[0].du === true && g2[0].nguoi === 'Hoa' && g2[1].code === '#8' && g2[1].du === false && g2[1].app === false,
    JSON.stringify(g2 && g2.map((g) => [g.code, g.app, g.du, g.nguoi])));
  soId = 3000;
  const c = [L({ order_id: 5, code: 'ORD-5' }), L({ order_id: 0, nguon: 'thu', code: null, loai: 'tem' }), L({ order_id: 0, nguon: 'thu', code: null, loai: 'hoc_kho' }),
    L({ order_id: 6, code: 'ORD-6' }), L({ order_id: 0, nguon: 'thu', code: null, loai: 'pha_che' }), L({ order_id: 5, code: 'ORD-5', loai: 'tem' })].reverse();
  const g3 = gom(c);
  k('G3 lệnh thử gom THEO LƯỢT (liền nhau) thành dòng "In thử" riêng, không trộn đơn thật; đơn 5 (lệnh cách quãng) vẫn MỘT dòng ở vị trí lệnh mới nhất',
    bang(g3?.map((g) => [g.thu, g.thu ? null : g.code, g.lenh.length]), [[false, 'ORD-5', 2], [true, null, 1], [false, 'ORD-6', 1], [true, null, 2]])
    && g3[3].tomTat === 'Tem · Học khổ tem',
    JSON.stringify(g3 && g3.map((g) => [g.thu, g.code, g.lenh.length, g.tomTat])));
  const g4 = gom([...c].reverse());
  k('G4 đầu vào KHÔNG xếp sẵn (id tăng dần) → cùng kết quả như id giảm dần', !!g4 && bang(g4.map((g) => g.lenh.map((l) => l.id)), g3?.map((g) => g.lenh.map((l) => l.id))),
    JSON.stringify(g4 && g4.map((g) => g.lenh.map((l) => l.id))));
  k('G5 hằng SO_DON_HIEN = 5 (một chỗ, có tên — so BẰNG)', T.SO_DON_HIEN === 5, T.SO_DON_HIEN);
  k('G6 danh sách rỗng → []', bang(gom([]), []), JSON.stringify(gom([])));
  soId = 4000;
  const thu2 = [L({ order_id: 0, nguon: 'thu', code: null, loai: 'tem' }), L({ order_id: 0, nguon: 'thu', code: null, loai: 'bill' })];
  const k1 = gom([...thu2].reverse())?.[0]?.khoa;
  const k2 = gom([L({ order_id: 0, nguon: 'thu', code: null, loai: 'hoc_kho' }), ...[...thu2].reverse()])?.[0]?.khoa;
  k('G7 lượt thử có thêm lệnh thử MỚI → khoá dòng không đổi (dòng đang mở không tự thu lại); khoá khác khoá đơn', !!k1 && k1 === k2 && k1 !== 'don-0', `${k1} ${k2}`);

  muc('[V] Thành phần DaXong vẽ ở Node — mặc định thu gọn, 5 đơn, nút "Xem tất cả"');
  let B = null;
  try {
    const co = fs.existsSync(path.join(CS, 'pages', 'TramIn', 'DaXong.jsx'));
    B = await dongGoi((co ? `import * as D from ${JSON.stringify(path.join(CS, 'pages', 'TramIn', 'DaXong.jsx'))};` : 'const D = {};')
      + "import { renderToStaticMarkup } from 'react-dom/server'; import { createElement as h } from 'react'; export { D, renderToStaticMarkup, h };", 'node');
  } catch (e) { k('V0 đóng gói DaXong.jsx', false, e.message); return; }
  const dong = (l) => B.h('tr', { key: l.id }, B.h('td', null, `HANG-${l.id}`), B.h('td', null, B.h('button', null, 'In lại')));
  const ve = (xong) => { try { return B.renderToStaticMarkup(B.h(B.D.DaXong, { xong, dong })); } catch (e) { return 'NÉM ' + e.message; } };
  const nDon = (n) => { soId = 5000; const ds = []; for (let i = 1; i <= n; i++) { ds.push(L({ order_id: i, code: `ORD-${i}` }), L({ order_id: i, code: `ORD-${i}`, loai: 'tem' })); } return ds.reverse(); };
  const s6 = ve(nDon(6));
  const s5 = ve(nDon(5));
  const dem = (s, re) => (s.match(re) || []).length;
  k('V1 6 đơn (12 lệnh) → đúng 5 dòng gộp (ORD-6…ORD-2, ORD-1 ẩn) + nút "Xem tất cả (6 đơn)"', dem(s6, /aria-expanded="false"/g) === 5 && /ORD-6/.test(s6) && /ORD-2/.test(s6) && !/ORD-1\b/.test(s6)
    && /Xem tất cả \(6 đơn\)/.test(s6), s6.slice(0, 300));
  k('V2 mặc định THU: không hàng chi tiết nào, dòng gộp không có nút "In lại"; mỗi dòng có ▸', dem(s6, /HANG-/g) === 0 && !/In lại/.test(s6) && dem(s6, /▸/g) === 5 && !/▾/.test(s6), s6.slice(0, 300));
  k('V3 đúng 5 đơn → 5 dòng, KHÔNG có nút Xem tất cả (ca ngay dưới)', dem(s5, /aria-expanded="false"/g) === 5 && !/Xem tất cả/.test(s5), s5.slice(0, 300));
  soId = 6000;
  const sV = ve([L({ order_id: 3, code: 'ORD-3', trang_thai: 'bo', ma_loi: 'MAT_KET_NOI' }), L({ order_id: 3, code: 'ORD-3', loai: 'tem' })].reverse());
  k('V4 dòng gộp có lệnh bỏ → chữ vàng "có tờ bị bỏ"; đơn đủ → "✓ Đã in"', /có tờ bị bỏ/.test(sV) && !/Đã in</.test(sV) && /✓ Đã in/.test(s5), sV.slice(0, 300));
  k('V5 không có lệnh nào → không vẽ gì', ve([]) === '', ve([]).slice(0, 80));
  soId = 6100;
  const sA = ve([L({ order_id: 4, code: 'ORD-4', nguon: 'app' }), L({ order_id: 0, code: null, nguon: 'thu', loai: 'tem' }), L({ order_id: 5, code: 'ORD-5' })].reverse());
  k('V6 dòng gộp vẽ đúng nhãn: lệnh thử → chữ "In thử" (không mã đơn); đơn App → "· App" đúng một lần (đơn quầy không có)', dem(sA, /<b[^>]*>In thử<\/b>/g) === 1
    && dem(sA, /· App/g) === 1 && /ORD-4<\/b><b[^>]*>· App/.test(sA) && /ORD-5<\/b><span/.test(sA), sA.slice(0, 400));
}

// ═══ Máy chủ thật ═══
function goiTho(cong, method, duong, { headers = {}, body } = {}) {
  return new Promise((ok, loi) => {
    const buf = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const h = { ...headers };
    if (buf) { h['Content-Length'] = buf.length; h['Content-Type'] = 'application/json'; }
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: h }, (res) => {
      const ph = [];
      res.on('data', (d) => ph.push(d));
      res.on('end', () => { const s = Buffer.concat(ph).toString('utf8'); let j = null; try { j = JSON.parse(s); } catch { /* không JSON */ } ok({ status: res.statusCode, b: s, j: j && typeof j === 'object' ? j : {} }); });
    });
    yc.on('error', loi);
    if (buf) yc.write(buf);
    yc.end();
  });
}
const congTrong = () => new Promise((ok, loi) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); s.on('error', loi); });

async function moMay() {
  const cong = await congTrong();
  const fileKho = path.join(THU_MUC, 'kho.db');
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: process.env.JWT_SECRET, TURSO_DATABASE_URL: 'file:' + fileKho, NODE_ENV: 'production' };
  const con = spawn(process.execPath, [path.join(SV, 'index.js')], { cwd: THU_MUC, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  con.stdout.on('data', (d) => { log = (log + d).slice(-100000); });
  con.stderr.on('data', (d) => { log = (log + d).slice(-100000); });
  process.on('exit', () => { try { con.kill(); } catch { /* đã thoát */ } });
  const han = Date.now() + 60000;
  for (;;) {
    if (con.exitCode !== null) throw new Error('máy thoát sớm: ' + log.slice(-400));
    try { if ((await goiTho(cong, 'GET', '/api/pos/health')).status === 200) break; } catch { /* chưa nghe */ }
    if (Date.now() > han) throw new Error('máy không lên trong 60 s: ' + log.slice(-400));
    await ngu(200);
  }
  const db = createClient({ url: 'file:' + fileKho });
  await db.execute('PRAGMA busy_timeout = 5000');
  const q = async (sql, a = []) => (await db.execute({ sql, args: a })).rows.map((r) => ({ ...r }));
  let ipDem = 10;
  const goi = (method, duong, { ve, body, headers = {} } = {}) => goiTho(cong, method, duong, {
    body, headers: { ...headers, 'cf-connecting-ip': `10.18.0.${++ipDem % 250 + 1}`, ...(ve ? { Authorization: 'Bearer ' + ve } : {}) } });
  const ownerId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"))[0].id);
  return { cong, q, goi, log: () => log, vePos: jwt.sign({ userId: ownerId }, process.env.JWT_SECRET, { expiresIn: '1h' }) };
}

const IN = '/api/pos/in';
const SAN = { bill: 'san_sang', tem: 'san_sang', pc: 'san_sang' };
const HOC = ['hoc_kho'];
const BANG_TIEN = ['pos_orders', 'pos_order_items', 'pos_invoice_logs', 'pos_balance_transactions', 'pos_point_transactions', 'pos_wallets', 'pos_customer_packages',
  'pos_stock_pending', 'pos_order_log', 'pos_so_hoa_don'];

async function phanMayChu() {
  const A = await moMay();
  const PIN = '4821';
  const bcrypt = nm('bcryptjs');
  await A.q("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'admin', '2026-11-14T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const taoNv = async (ten, role) => {
    const r = await A.goi('POST', '/api/pos/users', { ve: A.vePos, body: { username: ten, password: 'matkhau1', display_name: 'NV ' + ten, role } });
    return jwt.sign({ userId: r.j.user?.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  };
  const veQly = await taoNv('qly_gon', 'manager');
  const veNv = await taoNv('nv_gon', 'staff');
  const KHOA = String((await A.goi('POST', IN + '/tram/khoa', { ve: A.vePos, body: { pin: PIN } })).j.khoa || '');
  await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 2, ip: {} } });
  const nhan = (hoTro, may = SAN) => A.goi('POST', IN + '/may/nhan', { headers: { Authorization: 'Tram ' + KHOA }, body: { may, ...(hoTro ? { ho_tro: hoTro } : {}) } });
  const xong = (id, ok, maLoi) => A.goi('POST', `${IN}/may/xong/${id}`, { headers: { Authorization: 'Tram ' + KHOA }, body: { ok, ma_loi: maLoi } });
  const hoc = (ve = veNv) => A.goi('POST', IN + '/thu', { ve, body: { loai: 'hoc_kho' } });
  const tomTat = async () => (await A.goi('GET', IN + '/tom-tat', { ve: veNv })).j;
  const hangHoc = () => A.q("SELECT * FROM pos_lenh_in WHERE loai = 'hoc_kho' ORDER BY id");
  const donHoc = () => A.q("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE loai = 'hoc_kho' AND trang_thai IN ('cho', 'dang_in', 'loi')");
  const taoDon = async () => {
    const code = `ORD-20261208-${crypto.randomBytes(3).toString('hex')}`;
    await A.q(`INSERT INTO pos_orders (code, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_at, created_by)
      VALUES (?, 'Khách lẻ', 30000, 30000, 'cash', 30000, 'completed', 'paid', '2026-12-08T10:00:00', 'thu_ngan')`, [code]);
    const id = Number((await A.q('SELECT id FROM pos_orders WHERE code = ?', [code]))[0].id);
    await A.q("INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price) VALUES (?, 1, 'EP-CAM', 'Nước ép cam', 1, 30000, 30000)", [id]);
    return id;
  };

  muc('[H] Nút "Học lại khổ tem": lệnh qua CÙNG hàng đợi tới máy tem, chỉ trạm đã báo hỗ trợ');
  await doan('H', async () => {
    await nhan(null);   // trạm CŨ: không báo ho_tro
    const t0 = await tomTat();
    const r0 = await hoc();
    k('H0 trạm chưa báo hỗ trợ → tom-tat hoc_kho = false; bấm → 409 TRAM_CHUA_HO_TRO (lời "Cần cài lại trạm in"), không thêm lệnh',
      t0.hoc_kho === false && r0.status === 409 && r0.j.code === 'TRAM_CHUA_HO_TRO' && /cài lại trạm in/i.test(r0.j.error || '') && (await hangHoc()).length === 0, `${JSON.stringify(t0.hoc_kho)} ${moTa(r0)}`);
    await nhan(HOC, { bill: 'san_sang', tem: 'het_giay' });   // trạm MỚI, máy tem chưa sẵn sàng
    const t1 = await tomTat();
    const a = await hoc();
    const b = await hoc();
    k('H1 trạm báo ho_tro ["hoc_kho"] → tom-tat hoc_kho = true; bấm → 200 một lệnh; bấm thêm khi đang chờ → 409 DANG_CHO_HOC_KHO "đang chờ học khổ"',
      t1.hoc_kho === true && a.status === 200 && a.j.ids?.length === 1 && b.status === 409 && b.j.code === 'DANG_CHO_HOC_KHO' && /đang chờ học khổ/i.test(b.j.error || '')
      && (await hangHoc()).length === 1, `${t1.hoc_kho} ${moTa(a)} ${moTa(b)}`);
    const nTem = await nhan(HOC, { bill: 'san_sang', tem: 'het_giay' });
    k('H8 máy tem chưa sẵn sàng (hết giấy) → trạm KHÔNG nhận lệnh học khổ (không ra máy bill)', nTem.j.lenh === null, JSON.stringify(nTem.j.lenh)?.slice(0, 120));
    const o = await taoDon();
    await A.goi('POST', IN + '/lenh', { ve: veNv, body: { order_id: o, loai: ['bill'] } });
    const cu = await nhan(null);
    const cu2 = await nhan(null);
    const tCu = await tomTat();
    k('H5 trạm CŨ (không ho_tro) hỏi việc: nhận bill đơn thật như thường (K5), KHÔNG BAO GIỜ nhận lệnh học khổ đang chờ; tom-tat quay về hoc_kho = false',
      cu.j.lenh?.loai === 'bill' && cu.j.lenh?.du_lieu?.order?.id === o && cu2.j.lenh === null && (await hangHoc())[0]?.trang_thai === 'cho' && tCu.hoc_kho === false,
      `${JSON.stringify(cu.j.lenh?.loai)} ${JSON.stringify(cu2.j.lenh)?.slice(0, 80)} ${tCu.hoc_kho}`);
    await xong(cu.j.lenh?.id, true);
    const hoTroLuu = async () => String((await A.q('SELECT ho_tro FROM pos_tram_in WHERE id = 1'))[0]?.ho_tro);
    const la1 = await nhan('xhoc_kho');
    const luu1 = await hoTroLuu();
    const la2 = await nhan(['la', 'HOC_KHO']);
    const luu2 = await hoTroLuu();
    k('H9 ho_tro KHÔNG phải mảng ("xhoc_kho") hoặc mảng chữ lạ → coi như trạm cũ: không nhận lệnh học khổ đang chờ, lưu "[]", nút mờ',
      la1.status === 200 && la1.j.lenh === null && la2.j.lenh === null && luu1 === '[]' && luu2 === '[]' && (await tomTat()).hoc_kho === false && (await hangHoc())[0]?.trang_thai === 'cho',
      `${JSON.stringify(la1.j.lenh)?.slice(0, 60)} ${JSON.stringify(la2.j.lenh)?.slice(0, 60)} ${luu1} ${luu2}`);
    await A.q('ALTER TABLE pos_tram_in DROP COLUMN ho_tro');   // bước 075 hỏng / chưa chạy
    try {
      const o2 = await taoDon();
      await A.goi('POST', IN + '/lenh', { ve: veNv, body: { order_id: o2, loai: ['bill'] } });
      const thieu = await nhan(null);
      const tThieu = await A.goi('GET', IN + '/tom-tat', { ve: veNv });
      k('H10 kho THIẾU cột ho_tro (bước 075 hỏng) → trạm vẫn nhận bill đơn thật (200, việc phụ không kéo đổ đường chính); tom-tat 200, nút mờ',
        thieu.status === 200 && thieu.j.lenh?.loai === 'bill' && thieu.j.lenh?.du_lieu?.order?.id === o2 && tThieu.status === 200 && tThieu.j.hoc_kho === false,
        `${moTa(thieu)} ${JSON.stringify(thieu.j.lenh?.loai)} tom-tat ${tThieu.status}`);
      await xong(thieu.j.lenh?.id, true);
    } finally {
      await A.q("ALTER TABLE pos_tram_in ADD COLUMN ho_tro TEXT NOT NULL DEFAULT '[]'");
    }
    const HET = { bill: 'san_sang', tem: 'het_giay' };   // máy tem chưa sẵn sàng: lượt hỏi không nhận lệnh học khổ đang chờ
    await nhan(HOC, HET);
    await A.q('CREATE TABLE dem_ghi_ho_tro (n INTEGER)');
    await A.q('CREATE TRIGGER ghi_ho_tro AFTER UPDATE OF ho_tro ON pos_tram_in BEGIN INSERT INTO dem_ghi_ho_tro VALUES (1); END');
    const soGhi = async () => Number((await A.q('SELECT COUNT(*) AS n FROM dem_ghi_ho_tro'))[0].n);
    await nhan(HOC, HET);
    await nhan(HOC, HET);
    const g0 = await soGhi();
    await nhan(null);
    const g1 = await soGhi();
    await nhan(HOC, HET);
    const g2 = await soGhi();
    await A.q('DROP TRIGGER ghi_ho_tro');
    await A.q('DROP TABLE dem_ghi_ho_tro');
    k('H11 ho_tro CHỈ ghi khi đổi: hai lượt hỏi cùng ["hoc_kho"] → 0 dòng ghi; đổi sang trạm cũ → 1; đổi lại → 2 (nhịp 5 s không ghi Turso vô ích)',
      g0 === 0 && g1 === 1 && g2 === 2, `${g0} ${g1} ${g2}`);
    await A.q("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('invoice_print_set', ?)", [JSON.stringify({ tem: { rong: 40, cao: 25, khe: 3 } })]);
    const n2 = await nhan(HOC);
    k('H2 trạm mới hỏi việc → nhận lệnh học khổ: loai hoc_kho, máy "tem", du_lieu.kho = khổ Cài đặt hoá đơn {rong 40, cao 25, khe 3} (đủ đúng 3 khoá)',
      n2.j.lenh?.loai === 'hoc_kho' && n2.j.lenh?.may === 'tem' && bang(n2.j.lenh?.du_lieu, { kho: { rong: 40, cao: 25, khe: 3 } }), JSON.stringify(n2.j.lenh)?.slice(0, 200));
    const dang = await hoc();
    k('H6 lệnh đã giao trạm (đang in) vẫn tính là đang chờ → 409 (ca ngay trên)', dang.status === 409 && dang.j.code === 'DANG_CHO_HOC_KHO', moTa(dang));
    await xong(n2.j.lenh?.id, true);
    const lai = await hoc();
    k('H6b lệnh đó xong → bấm lại được 200 (ca ngay dưới)', lai.status === 200, moTa(lai));
    await A.q("DELETE FROM pos_settings WHERE key = 'invoice_print_set'");
    await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 3, ip: {} } });
    const n3 = await nhan(HOC);
    await xong(n3.j.lenh?.id, true);
    await A.goi('PUT', IN + '/tram', { ve: A.vePos, body: { che_do: 2, ip: {} } });
    k('H4 chế độ 3 máy → vẫn máy "tem"; chưa cài khổ → khổ mặc định {50, 30, 2}', n3.j.lenh?.may === 'tem' && bang(n3.j.lenh?.du_lieu?.kho, { rong: 50, cao: 30, khe: 2 }),
      JSON.stringify(n3.j.lenh)?.slice(0, 200));
    await donHoc();
    const song = await Promise.all([hoc(), hoc()]);
    const nCho = (await hangHoc()).filter((l) => l.trang_thai === 'cho').length;
    k('H7 hai người bấm CÙNG LÚC → đúng một lệnh chờ (200 + 409)', song.map((r) => r.status).sort().join() === '200,409' && nCho === 1, `${song.map(moTa).join(' | ')} cho=${nCho}`);
    await donHoc();
    const ds = await A.goi('GET', IN + '/lenh', { ve: veNv });
    const dh = (ds.j.lenh || []).filter((l) => l.loai === 'hoc_kho');
    k('H3 danh sách lệnh có các dòng học khổ (nguon thu, order 0)', dh.length >= 3 && dh.every((l) => l.nguon === 'thu' && l.order_id === 0), JSON.stringify(dh[0]));
  });

  muc('[L] Lỗi máy: báo lỗi như lệnh thường, KHÔNG tự làm lại; In lại cũng phải qua kiểm hỗ trợ');
  await doan('L', async () => {
    await donHoc();
    await hoc();
    const n = (await nhan(HOC)).j.lenh;
    await xong(n?.id, false, 'nap_mo');
    const l1 = (await hangHoc()).find((l) => l.id === n?.id);
    const n2 = await nhan(HOC);
    const dem = (await hangHoc()).length;
    k('L1 máy tem mở nắp → lệnh học khổ "loi" nap_mo; trạm hỏi tiếp KHÔNG nhận lại, không tự thêm lệnh', l1?.trang_thai === 'loi' && l1?.ma_loi === 'nap_mo' && n2.j.lenh === null
      && (await hangHoc()).length === dem, JSON.stringify(l1));
    await nhan(null);   // trạm cũ chạy lại (chưa cài bản mới)
    const r1 = await A.goi('POST', `${IN}/lenh/${n?.id}/in-lai`, { ve: veNv });
    k('L2 In lại lệnh học khổ khi trạm KHÔNG hỗ trợ → 409 TRAM_CHUA_HO_TRO, không thêm lệnh (đường song song của nút)', r1.status === 409 && r1.j.code === 'TRAM_CHUA_HO_TRO'
      && (await hangHoc()).length === dem, moTa(r1));
    await nhan(HOC);
    const r2 = await A.goi('POST', `${IN}/lenh/${n?.id}/in-lai`, { ve: veNv });
    const moi = (await hangHoc()).at(-1);
    k('L3 trạm hỗ trợ → In lại 200, thêm MỘT lệnh học khổ (nguon thu, order 0, không in_lai)', r2.status === 200 && (await hangHoc()).length === dem + 1 && moi.nguon === 'thu'
      && Number(moi.order_id) === 0 && Number(moi.in_lai) === 0, moTa(r2));
  });

  muc('[N] Học khổ không tạo đơn, không đụng tiền / kho / số hoá đơn');
  await doan('N', async () => {
    await donHoc();
    const dem = async () => {
      const r = {};
      for (const t of BANG_TIEN) r[t] = Number((await A.q(`SELECT COUNT(*) AS n FROM ${t}`).catch(() => [{ n: -1 }]))[0].n);
      r.lenh_don = Number((await A.q('SELECT COUNT(*) AS n FROM pos_lenh_in WHERE order_id <> 0'))[0].n);
      r.bao_cao = (await A.goi('GET', '/api/pos/reports/daily', { ve: A.vePos })).b;
      return JSON.stringify(r);
    };
    const truoc = await dem();
    await hoc();
    const n = (await nhan(HOC)).j.lenh;
    const x = await xong(n?.id, true);
    const sau = await dem();
    k('N1 học khổ in xong (200): số dòng đơn / món / nhật ký hoá đơn / ví / điểm / gói / kho chờ / số HD / lệnh đơn thật + báo cáo ngày KHÔNG đổi',
      n?.loai === 'hoc_kho' && x.status === 200 && truoc === sau && !/"n":-1/.test(truoc), `${moTa(x)} ${truoc === sau ? '' : truoc + ' → ' + sau}`);
  });

  muc('[Q] Quyền: cùng cổng với In thử');
  await doan('Q', async () => {
    await donHoc();
    const kq = [await A.goi('POST', IN + '/thu', { body: { loai: 'hoc_kho' } }), await A.goi('POST', IN + '/thu', { headers: { Authorization: 'Tram ' + KHOA }, body: { loai: 'hoc_kho' } })];
    k('Q1 không vé → 401; khoá trạm → 401', kq.every((r) => r.status === 401), kq.map(moTa).join(' | '));
    const vai = [];
    for (const ve of [veNv, veQly, A.vePos]) { vai.push(await hoc(ve)); await donHoc(); }
    k('Q2 nhân viên · quản lý · chủ quán → đều 200', vai.every((r) => r.status === 200), vai.map(moTa).join(' | '));
  });

  muc('[S] Danh sách "đã xong" theo SỐ ĐƠN (30), không theo số lệnh');
  await doan('S', async () => {
    await A.q('DELETE FROM pos_lenh_in');
    const them = async (orderId, loai, nguon = 'quay', lan = 1) => A.q(`INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, trang_thai, tao_luc, tao_boi, xong_luc)
      VALUES (?, ?, 0, 1, ?, 0, ?, 'da_in', '2026-12-08T10:00:00', 'x', '2026-12-08T10:00:01')`, [orderId, loai, lan, nguon]);
    for (const l of ['bill', 'tem', 'pha_che']) await them(9001, l);
    await them(9001, 'bill', 'quay', 2);               // đơn 9001: 4 lệnh CŨ nhất
    for (let i = 1; i <= 29; i++) await them(9100 + i, 'bill');   // 29 đơn, mỗi đơn 1 lệnh → 33 lệnh / 30 đơn
    const oCho = await taoDon();   // đơn CÓ THẬT — lệnh chờ của đơn không tồn tại bị bỏ (DON_DA_XOA) và thành lệnh "đã xong"
    await A.q("INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, trang_thai, tao_luc, tao_boi) VALUES (?, 'bill', 0, 1, 1, 0, 'quay', 'cho', '2026-12-08T10:00:00', 'x')", [oCho]);
    const ds = async () => (await A.goi('GET', IN + '/lenh', { ve: veNv })).j.lenh || [];
    const xongCua = (d) => d.filter((l) => l.trang_thai === 'da_in');
    const d1 = await ds();
    const don1 = new Set(xongCua(d1).map((l) => l.order_id));
    k('S1 33 lệnh xong / 30 đơn → trả ĐỦ 33 lệnh; đơn 9001 ở mép giới hạn có đủ 4 lệnh (không bị cắt nửa); lệnh chờ vẫn có',
      xongCua(d1).length === 33 && don1.size === 30 && xongCua(d1).filter((l) => l.order_id === 9001).length === 4 && d1.some((l) => l.order_id === oCho && l.trang_thai === 'cho'),
      `${xongCua(d1).length} lệnh / ${don1.size} đơn / 9001: ${xongCua(d1).filter((l) => l.order_id === 9001).length} · ${JSON.stringify(d1.map((l) => [l.order_id, l.trang_thai]).slice(0, 6))}`);
    await them(9200, 'bill');
    const d2 = xongCua(await ds());
    k('S2 thêm đơn thứ 31 → còn đúng 30 đơn; đơn cũ nhất (9001) rơi CẢ 4 lệnh, không còn mẩu', new Set(d2.map((l) => l.order_id)).size === 30 && d2.length === 30
      && !d2.some((l) => l.order_id === 9001), `${d2.length} lệnh / ${new Set(d2.map((l) => l.order_id)).size} đơn`);
    for (let i = 1; i <= 35; i++) await them(0, 'tem', 'thu', 100 + i);
    const d3 = xongCua(await ds());
    k('S3 35 lệnh thử mới hơn → mỗi lệnh thử tính MỘT chỗ trong 30: trả đúng 30 lệnh thử, không dồn vô hạn', d3.length === 30 && d3.every((l) => l.nguon === 'thu'),
      `${d3.length} lệnh · ${d3.filter((l) => l.nguon === 'thu').length} thử`);
    const nhieuLenh = async (soDon, moiDon) => {   // soDon đơn, mỗi đơn moiDon lệnh liền nhau → danh sách "đã xong" (đơn, lệnh)
      await A.q('DELETE FROM pos_lenh_in');
      for (let d = 1; d <= soDon; d++) for (let i = 1; i <= moiDon; i++) await them(9300 + d, 'bill', 'quay', i);
      const d = xongCua(await ds());
      return [new Set(d.map((l) => l.order_id)).size, d.length];
    };
    const [don4, lenh4] = await nhieuLenh(30, 4);
    k('S4 30 đơn × 4 lệnh (120 lệnh) → đủ 30 đơn, 120 lệnh (cửa sổ chọn đơn rộng hơn 30 lệnh)', don4 === 30 && lenh4 === 120, `${don4} đơn · ${lenh4} lệnh`);
    const [don5, lenh5] = await nhieuLenh(26, 8);
    k('S5 26 đơn × 8 lệnh (208) → đúng 25 đơn, 200 lệnh: chỉ chọn đơn trong 200 lệnh xong mới nhất (CUA_SO_XONG — giới hạn dòng Turso đọc)', don5 === 25 && lenh5 === 200,
      `${don5} đơn · ${lenh5} lệnh`);
    await A.q('DELETE FROM pos_lenh_in');
    await them(9400, 'bill');   // lệnh CŨ nhất = lệnh thứ 200 tính từ mới nhất, và là lệnh DUY NHẤT của đơn 9400
    for (let d = 1; d <= 25; d++) for (let i = 1; i <= (d === 1 ? 7 : 8); i++) await them(9500 + d, 'bill', 'quay', i);   // 199 lệnh / 25 đơn
    const d6 = xongCua(await ds());
    k('S6 đúng 200 lệnh xong, lệnh thứ 200 là lệnh duy nhất của đơn 9400 → 26 đơn, 200 lệnh (mép dưới: cửa sổ đủ 200, không 199)',
      new Set(d6.map((l) => l.order_id)).size === 26 && d6.length === 200 && d6.some((l) => l.order_id === 9400), `${new Set(d6.map((l) => l.order_id)).size} đơn · ${d6.length} lệnh`);
  });
}

// ═══ Trạm THẬT ═══
async function phanTram() {
  let M = {};
  try { M = require(path.join(GOC, 'tram_in', 'may_in.js')); } catch (e) { k('M0 nạp may_in.js', false, e.message); }
  muc('[M] Trạm thật: báo hỗ trợ, gửi máy tem đúng chuỗi TSPL học khe, lỗi không tự làm lại');
  // TRAM-HOC-2: lệnh không mang `cach` → cách mặc định gapdetect_so = GAPDETECT kèm số ước lượng (cao × 8, khe × 8 điểm)
  const CHUOI = 'SIZE 40 mm,25 mm\r\nGAP 3 mm,0 mm\r\nGAPDETECT 200,24\r\n';
  const s1 = typeof M.tsplHocKho === 'function' ? M.tsplHocKho({ rong: 40, cao: 25, khe: 3 }) : null;
  k('M1 tsplHocKho({40, 25, 3}) = "SIZE 40 mm,25 mm · GAP 3 mm,0 mm · GAPDETECT 200,24" (khổ đang cài rồi lệnh học khe; không CLS / PRINT)', Buffer.isBuffer(s1) && s1.toString('ascii') === CHUOI,
    s1 && JSON.stringify(s1.toString('ascii')));
  let ttTem = 0;
  const nhanMay = [];
  const may = net.createServer((s) => {
    const phan = [];
    s.on('data', (d) => {
      if (d[0] === 0x10 && d[1] === 0x04) return s.write(Buffer.from([0, 0, 0]));   // máy bill (cùng cổng giả) trả lời sẵn sàng
      if (d[0] === 0x1b && d[1] === 0x21 && d[2] === 0x3f) return s.write(Buffer.from([ttTem]));
      phan.push(d);
      return undefined;
    });
    s.on('end', () => { if (phan.length) nhanMay.push(Buffer.concat(phan)); s.end(); });
    s.on('error', () => {});
  });
  await new Promise((r) => may.listen(0, '127.0.0.1', r));
  const hang = [{ id: 71, loai: 'hoc_kho', may: 'tem', to_so: 0, so_lien: 1, lan: 1, in_lai: false, so_lan_in: null, du_lieu: { kho: { rong: 40, cao: 25, khe: 3 } } }];
  const thanNhan = [];
  const xong = [];
  let ipTem = '127.0.0.1';
  const pos = http.createServer((req, res) => {
    let than = '';
    req.on('data', (d) => { than += d; });
    req.on('end', () => {
      const b = JSON.parse(than || '{}');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (req.url === '/api/pos/in/may/nhan') {
        thanNhan.push(b);
        return res.end(JSON.stringify({ success: true, cau_hinh: { che_do: 2, ip: { bill: '127.0.0.1', ...(ipTem ? { tem: ipTem } : {}) }, nhip_giay: 1 }, lenh: hang.shift() || null }));
      }
      xong.push({ id: Number(req.url.split('/').pop()), ...b });
      return res.end('{"success":true}');
    });
  });
  await new Promise((r) => pos.listen(0, '127.0.0.1', r));
  const thuMuc = fs.mkdtempSync(path.join(THU_MUC, 'tram_'));
  const p = spawn(process.execPath, [path.join(GOC, 'tram_in', 'tram_in.js'), `http://127.0.0.1:${pos.address().port}`, thuMuc, `--cong-may=${may.address().port}`,
    `--edge=${path.join(THU_MUC, 'khong_co_trinh_duyet')}`], { stdio: ['pipe', 'ignore', 'pipe'] });
  let loiTram = '';
  p.stderr.on('data', (d) => { loiTram += d; });
  p.stdin.end('khoa_thu\n');
  const doi = async (dk, ms) => { const bd = Date.now(); while (!dk() && Date.now() - bd < ms) await ngu(100); return dk(); };
  try {
    await doi(() => xong.length >= 1, 20000);
    await ngu(300);
    k('M2 trạm báo ho_tro ["hoc_kho"] mỗi lượt hỏi; lệnh học khổ → máy tem nhận ĐÚNG một lần ĐÚNG chuỗi, KHÔNG mở trình duyệt; báo xong ok',
      thanNhan.length >= 1 && thanNhan.every((t) => Array.isArray(t.ho_tro) && t.ho_tro.includes('hoc_kho')) && nhanMay.length === 1 && nhanMay[0].toString('ascii') === CHUOI
      && xong[0]?.id === 71 && xong[0]?.ok === true, `${JSON.stringify(thanNhan[0])} · ${nhanMay.map((x) => JSON.stringify(x.toString('latin1').slice(0, 60)))} · ${JSON.stringify(xong)} ${loiTram.slice(0, 200)}`);
    const henNap = setInterval(() => { if (nhanMay.length >= 2) { ttTem = 0x01; clearInterval(henNap); } }, 5);
    hang.push({ ...hang[0] || {}, id: 72, loai: 'hoc_kho', may: 'tem', du_lieu: { kho: { rong: 50, cao: 30, khe: 2 } } });
    await doi(() => xong.length >= 2, 20000);
    clearInterval(henNap);
    await ngu(2500);
    k('M3 máy tem mở nắp sau khi nhận → báo lệnh LỖI nap_mo; KHÔNG tự gửi lại (máy nhận đúng 2 lệnh tổng)', xong[1]?.id === 72 && xong[1]?.ok === false && xong[1]?.ma_loi === 'nap_mo'
      && nhanMay.length === 2 && nhanMay[1].toString('ascii') === 'SIZE 50 mm,30 mm\r\nGAP 2 mm,0 mm\r\nGAPDETECT 240,16\r\n', `${JSON.stringify(xong[1])} · ${nhanMay.length} lệnh`);
    ttTem = 0;
    ipTem = '';   // cấu hình mới (cùng lượt trả lệnh) không còn IP máy tem — trạm không được gửi đi đâu khác (host trống = localhost)
    hang.push({ ...hang[0] || {}, id: 73, loai: 'hoc_kho', may: 'tem', du_lieu: { kho: { rong: 40, cao: 25, khe: 3 } } });
    await doi(() => xong.length >= 3, 20000);
    await ngu(300);
    k('M4 lệnh học khổ mà cấu hình không có IP máy tem → báo LỖI mat_ket_noi, KHÔNG gửi byte nào (máy vẫn chỉ nhận 2 lệnh)', xong[2]?.id === 73 && xong[2]?.ok === false
      && xong[2]?.ma_loi === 'mat_ket_noi' && nhanMay.length === 2, `${JSON.stringify(xong[2])} · ${nhanMay.length} lệnh`);
  } finally {
    p.kill();
    pos.close();
    may.close();
  }
}

// ═══ Màn thật trong Chromium ═══
async function phanManHinh() {
  muc('[D] Màn Trạm in THẬT (Chromium, 390 px) — ngoài dòng tổng');
  let pw = null;
  try { pw = nm('playwright'); } catch { /* không có */ }
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  let br = null;
  // QUYEN-THEM-1 (chủ quán duyệt 23.12): khối cài trạm in mở theo quyền thêm qt_may_in (cùng mã cổng máy chủ in.js), quản lý được trao gõ PIN duyệt của mình
  {
    const tram = fs.readFileSync(path.join(CS, 'pages', 'TramIn', 'index.jsx'), 'utf8');
    k('Q1 TramIn: chuQuan = hasPermission(\'qt_may_in\'); ô PIN của CaiTram đổi tên theo vai (PIN chủ quán / PIN duyệt của bạn)',
      /const chuQuan = hasPermission\('qt_may_in'\);/.test(tram) && /tenPin=\{user\?\.role === 'owner' \? 'PIN chủ quán' : 'PIN duyệt của bạn'\}/.test(tram));
  }
  try { br = pw ? await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-sandbox'] }) : null; } catch { /* không mở được */ }
  if (!br) { chuaKiem++; console.log('  ⚠ CHƯA KIỂM [D]: không có Chromium — chủ quán thử tay C2'); return; }
  try {
    const apiThat = JSON.stringify(path.join(CS, 'utils', 'api.js'));
    const js = await dongGoi(`import TramIn from ${JSON.stringify(path.join(CS, 'pages', 'TramIn', 'index.jsx'))};
import { createRoot } from 'react-dom/client'; import { createElement as h } from 'react'; import { MemoryRouter } from 'react-router-dom';
const d = document.createElement('div'); document.body.appendChild(d);
createRoot(d).render(h(MemoryRouter, { initialEntries: ['/tram-in'] }, h(TramIn)));`, 'browser', {
      'utils/api': `export * from ${apiThat};
export const inTramApi = { ds: async () => window.__ds, inLai: async (id) => { window.__goi.push(['inLai', id]); return {}; }, thu: async (l) => { window.__goi.push(['thu', l]); return {}; },
  tamDungApp: async () => ({}), tram: async () => ({ data: { che_do: 2, ip: {}, mac: {} } }), inTay: async () => ({ so_lenh: 0 }) };`,
      // QUYEN-THEM-1: màn Trạm in hỏi quyền qt_may_in qua hasPermission (chủ quán hoặc quản lý được trao) — nhân viên: không có
      'contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "staff" }, hasPermission: () => false });',
    });
    soId = 7000;
    const lenh = [];
    for (let i = 1; i <= 6; i++) lenh.push(L({ order_id: i, code: `ORD-${i}` }), L({ order_id: i, code: `ORD-${i}`, loai: 'tem', to_so: 0 }));
    lenh.push(L({ order_id: 6, code: 'ORD-6', loai: 'pha_che', in_lai: true, lan: 2 }));
    const loiLenh = L({ order_id: 9, code: 'ORD-9', trang_thai: 'loi', ma_loi: 'het_giay' });
    const choLenh = L({ order_id: 10, code: 'ORD-10', trang_thai: 'cho', xong_luc: null });
    const ds = { lenh: [choLenh, loiLenh, ...lenh.reverse()], tom_tat: { bat: true, tram_song: true, may: { bill: 'san_sang', tem: 'san_sang' }, hoc_kho: false } };
    const trang = await br.newPage({ viewport: { width: 390, height: 900 } });
    const loiTrang = [];
    trang.on('pageerror', (e) => loiTrang.push(String(e).slice(0, 160)));
    // trang có nguồn http (about:blank không có localStorage) — không mạng thật: route trả thẳng
    await trang.route('http://tram-in.thu/**', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>' }));
    await trang.goto('http://tram-in.thu/');
    await trang.evaluate((d) => { window.__ds = d; window.__goi = []; }, ds);
    await trang.addScriptTag({ content: js });
    try { await trang.getByText('Đã xong gần đây').waitFor({ timeout: 8000 }); } catch (e) {
      throw new Error(`màn không hiện khối Đã xong — lỗi trang: ${loiTrang.join(' | ')} · chữ: ${(await trang.innerText('body')).slice(0, 200)}`);
    }
    const khoi = trang.locator('div', { has: trang.locator('b', { hasText: /^Đã xong gần đây$/ }) }).last();
    const dongGop = khoi.locator('[aria-expanded]');
    kD('D1 màn thật: 5 dòng gộp, mặc định thu, khối "Đã xong" không có nút In lại; có "Xem tất cả (6 đơn)"', (await dongGop.count()) === 5
      && (await khoi.getByRole('button', { name: 'In lại', exact: true }).count()) === 0 && (await khoi.getByRole('button', { name: /Xem tất cả \(6 đơn\)/ }).count()) === 1, `${await dongGop.count()} ${loiTrang}`);
    await dongGop.first().click();
    const nutIn = khoi.getByRole('button', { name: 'In lại', exact: true });
    kD('D2 bấm dòng ORD-6 → ▾, mở ra đủ 3 hàng chi tiết (bill · tem · phiếu pha chế in lại) mỗi hàng một nút In lại', (await dongGop.first().getAttribute('aria-expanded')) === 'true'
      && (await nutIn.count()) === 3 && /▾/.test(await dongGop.first().innerText()), `${await nutIn.count()} ${await dongGop.first().innerText()}`);
    const idPha = lenh.find((l) => l.loai === 'pha_che').id;
    await khoi.locator('tr', { hasText: 'Phiếu pha chế' }).getByRole('button', { name: 'In lại', exact: true }).click();
    await ngu(300);
    const goi = await trang.evaluate(() => window.__goi);
    kD('D3 bấm In lại ở hàng phiếu pha chế → gọi inTramApi.inLai ĐÚNG id lệnh đó (một lần)', bang(goi.filter((g) => g[0] === 'inLai'), [['inLai', idPha]]), JSON.stringify(goi));
    await dongGop.first().click();
    kD('D4 bấm lại → thu vào, hết hàng chi tiết', (await nutIn.count()) === 0 && (await dongGop.first().getAttribute('aria-expanded')) === 'false', await nutIn.count());
    await khoi.getByRole('button', { name: /Xem tất cả/ }).click();
    const hetSau = await dongGop.count();
    await khoi.getByRole('button', { name: 'Thu gọn' }).click();
    kD('D4b "Xem tất cả" → 6 dòng; "Thu gọn" → 5', hetSau === 6 && (await dongGop.count()) === 5, `${hetSau} → ${await dongGop.count()}`);
    const khoiLoi = trang.locator('div', { has: trang.locator('b', { hasText: /^Lệnh in lỗi/ }) }).last();
    kD('D5 khối "Lệnh in lỗi" giữ nguyên: mỗi lệnh một hàng, có nút In lại (A4)', (await khoiLoi.locator('tr').count()) === 1 && (await khoiLoi.getByRole('button', { name: 'In lại', exact: true }).count()) === 1,
      await khoiLoi.locator('tr').count());
    const khoiCho = trang.locator('div', { has: trang.locator('b', { hasText: /^Đang chờ \/ đang in$/ }) }).last();
    const khoiDon = trang.locator('div', { has: trang.locator('b', { hasText: /^Đơn đang chờ in$/ }) }).last();
    kD('D5b khối "Đơn đang chờ in" (In bằng máy này theo đơn: ORD-10, ORD-9) + "Đang chờ / đang in" (một hàng lệnh) giữ nguyên (A4)',
      (await khoiDon.getByRole('button', { name: 'In bằng máy này' }).count()) === 2 && (await khoiCho.locator('tr').count()) === 1 && /ORD-10/.test(await khoiCho.innerText()),
      `${await khoiDon.getByRole('button', { name: 'In bằng máy này' }).count()} ${await khoiCho.locator('tr').count()}`);
    await dongGop.first().click();
    const rong = await trang.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    const cao = await dongGop.evaluateAll((ds2) => ds2.map((e) => e.getBoundingClientRect().height));
    kD('D6 390 px: không tràn ngang (scrollWidth ≤ clientWidth); mỗi dòng gộp cao ≥ 44 px', rong[0] <= rong[1] && cao.every((h) => h >= 44), `${rong} ${cao}`);
    const nutHoc = trang.getByRole('button', { name: 'Học lại khổ tem' });
    const chuMo = await trang.getByText(/Cần cài lại trạm in để dùng nút này/).count();
    const chuNho = await trang.getByText(/Dùng khi thay cuộn tem, hoặc tem in lệch \/ chạy thừa tem trắng\. Máy sẽ chạy ra vài tem trắng — xé bỏ\./).count();
    kD('D7 trạm chưa hỗ trợ: nút "Học lại khổ tem" MỜ (disabled) + chữ "Cần cài lại trạm in…"; có dòng chữ nhỏ hướng dẫn', (await nutHoc.count()) === 1 && (await nutHoc.isDisabled()) && chuMo === 1 && chuNho === 1,
      `${await nutHoc.count()} ${chuMo} ${chuNho}`);
    await trang.evaluate(() => { window.__ds = { ...window.__ds, tom_tat: { ...window.__ds.tom_tat, hoc_kho: true } }; });
    await trang.waitForFunction(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Học lại khổ tem'); return b && !b.disabled; }, null, { timeout: 8000 }).catch(() => {});
    await nutHoc.click({ timeout: 2000 }).catch(() => {});
    await ngu(300);
    kD('D8 trạm hỗ trợ: nút sáng, bấm → gọi inTramApi.thu("hoc_kho"); không lỗi trang', (await trang.evaluate(() => window.__goi)).some((g) => g[0] === 'thu' && g[1] === 'hoc_kho')
      && (await trang.getByText(/Cần cài lại trạm in để dùng nút này/).count()) === 0 && loiTrang.length === 0, `${JSON.stringify(await trang.evaluate(() => window.__goi))} ${loiTrang}`);
  } catch (e) {
    kD('D — sập', false, e.message.split('\n')[0]);
  } finally { await br.close(); }
}

(async () => {
  await doan('thuần', phanThuan);
  await doan('máy chủ', phanMayChu);
  await doan('trạm', phanTram);
  await phanManHinh();
})().catch((e) => k('bài sập', false, e.stack)).finally(() => {
  console.log(`\nChromium [D]: ${soCaD - hongD}/${soCaD} đạt${hongD ? ` · ${hongD} HỎNG` : ''}${chuaKiem ? ' · CHƯA KIỂM' : ''} (ngoài dòng tổng)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong || hongD ? 1 : 0);
});
