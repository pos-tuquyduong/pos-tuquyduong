#!/usr/bin/env node
/**
 * THỬ CUA-MO-1 (việc THU-VIEN-1) — không cửa nào của máy chủ mở ngoài DANH SÁCH dưới đây.
 * Bật máy chủ thật trên kho tạm, tự đi hết mọi đường đang gắn rồi gõ từng cửa KHÔNG kèm vé: cửa không trả 401 / 403 phải có tên trong CUA_MO.
 * Thêm cửa mới mà quên khoá → bài đỏ, nêu đúng tên cửa. Cửa cố ý công khai → thêm một dòng kèm lý do.
 * Chạy ở GỐC kho: node cong_cu/thu_CUAMO1.js [--goc <thư mục có server/>]
 */
const fs = require('fs');
const os = require('os');
const http = require('http');
const path = require('path');
const GOC = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC_THU = iG > 0 ? path.resolve(process.argv[iG + 1]) : GOC;
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_cuamo1_'));
const CONG = 20000 + (process.pid % 20000);
Object.assign(process.env, { TURSO_DATABASE_URL: 'file:' + path.join(THU_MUC, 'kho.db'), TURSO_AUTH_TOKEN: '', NODE_ENV: 'production', PORT: String(CONG),
  JWT_SECRET: 'thu_cuamo1_quay_0123456789abcdef', KH_JWT_SECRET: 'thu_cuamo1_khach_0123456789abcdef' });

const ANH = 'ảnh / tiếng hiện trên máy khách và thẻ <img>';
const APP = 'App đọc khi khách chưa đăng nhập (giá, giờ mở cửa, ưu đãi — không dữ liệu khách)';
const VAO = 'cửa đăng nhập (có giới hạn lượt)';
const NGOAI = 'bên ngoài báo về, chỉ tin chữ ký / khoá';
const CUA_MO = {
  'GET /api/pos': 'giới thiệu', 'GET /api/pos/health': 'dò sống',
  'POST /api/pos/auth/login': VAO, 'POST /api/nd/dang-nhap': VAO, 'POST /api/pos/man-khach/ghep': 'mã ghép ngắn hạn ở góc màn Bán hàng',
  'POST /api/kh/dang-nhap/xin-ma': VAO, 'POST /api/kh/dang-nhap/xac-minh': VAO, 'POST /api/kh/dang-nhap/mat-khau': VAO,
  'POST /api/kh/dang-nhap/passkey/bat-dau': VAO, 'POST /api/kh/dang-nhap/passkey/xong': VAO,
  'POST /api/payos/webhook': NGOAI, 'POST /api/giao-hang/ahamove-bao': NGOAI,
  'GET /api/nd/ban-dang-chay': APP, 'GET /api/nd/anh/:ma': ANH,
  'GET /api/pos/products/anh/:id/:phienBan': ANH, 'GET /api/pos/products/nhu-cau/anh/:ma/:phienBan': ANH, 'GET /api/pos/products/o/anh/:id/:phienBan': ANH,
  'GET /api/pos/products/nhom/anh/:id/:phienBan': ANH, 'GET /api/pos/rewards/anh/:id/:phienBan': ANH, 'GET /api/pos/tiers/anh/:id/:phienBan': ANH,
  'GET /api/pos/am-thanh/:id/:phienBan': ANH, 'GET /api/pos/man-khach/muc/anh/:id/:phienBan': ANH, 'GET /api/pos/chuong-trinh/anh/:id/:phienBan': ANH,
  'GET /api/pos/goi-nap/anh/:id/:phienBan': ANH, 'GET /api/pos/gift-card/menh-gia/anh/:id/:phienBan': ANH,
  'GET /api/pos/in/tep/:ten': 'tệp cài trạm in, danh sách tên cố định',
  'GET /api/kh/hang': APP, 'GET /api/kh/gio-vang': APP, 'GET /api/kh/gio-hoat-dong': APP, 'GET /api/kh/menu': APP, 'GET /api/kh/quan': APP,
  'GET /api/kh/chuong-trinh': APP, 'GET /api/kh/goi-nap': APP, 'GET /api/kh/quang-cao': APP, 'GET /api/kh/giao/cai-dat': APP, 'GET /api/kh/gift-card': APP,
  'GET /api/kh/ma-san-sale': APP, 'GET /api/kh/thong-bao/chung': APP, 'POST /api/kh/thong-bao/:id/cham': 'đếm lượt chạm tin chung',
};
const CUA_IT_NHAT = 565;   // bánh cóc: đếm được 565 ngày 30.12.2026 — tụt là cách đi đường của bài hỏng, không phải quầy bớt cửa

let dat = 0, hong = 0;
const inRa = console.log.bind(console);
const k = (ten, dung, them = '') => { if (dung) { dat++; inRa(`  ✓ ${ten}`); } else { hong++; inRa(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 600) : ''}`); } };
for (const c of ['log', 'warn', 'error']) console[c] = () => {};

// Express không giữ lại tiền tố lúc gắn → ghi khi app.use / router.use chạy
const yeuCau = require('module').createRequire(path.join(GOC_THU, 'server', 'index.js'));
const express = yeuCau('express');
const jwt = yeuCau('jsonwebtoken');
const GAN = new Map();
let app = null;
const boc = (o) => {
  const goc = o.use;
  o.use = function use(p, ...r) {
    const ten = [].concat(p).filter((x) => typeof x === 'string');   // một đường hoặc một mảng đường
    for (const f of [p, ...r].flat(9)) if (f && f.stack) GAN.set(f, [...(GAN.get(f) || []), ...(ten.length ? ten : [''])]);
    return goc.call(this, p, ...r);
  };
};
boc(express.application);
boc(express.Router.prototype && express.Router.prototype.use ? express.Router.prototype : Object.getPrototypeOf(express.Router()));
const nghe = express.application.listen;
express.application.listen = function listen(...a) { app = this; return nghe.apply(this, a); };

const goi = (m, p, { ve, than, dau = {}, cat } = {}) => new Promise((xong) => {
  const d = than === undefined ? '' : Buffer.isBuffer(than) ? than : JSON.stringify(than);
  const r = http.request({ host: '127.0.0.1', port: CONG, method: m, path: p, agent: false, headers: {
    ...(than === undefined ? {} : { 'content-type': 'application/json', 'content-length': Buffer.byteLength(d) }), ...(ve ? { authorization: 'Bearer ' + ve } : {}), ...dau } }, (x) => {
    let s = ''; x.on('data', (c) => { s += c; }); x.on('end', () => { xong({ ma: x.statusCode, s }); r.destroy(); });
  });
  r.setTimeout(8000, () => { xong({ ma: 0, s: 'treo' }); r.destroy(); });
  r.on('error', (e) => xong({ ma: 0, s: e.code || 'lỗi' }));
  if (cat) r.write(d); else r.end(d);   // cat: gửi dở, để máy chủ phải tự quyết trước khi nhận đủ
});

(async () => {
  require(path.join(GOC_THU, 'server', 'index.js'));
  for (let i = 0; i < 600 && !app; i++) await new Promise((r) => { setTimeout(r, 50); });
  const cua = new Set();
  const di = (stack, tien) => {
    for (const l of stack) {
      if (l.route) for (const m of Object.keys(l.route.methods)) for (const p of [].concat(l.route.path)) cua.add(`${m === '_all' ? 'GET' : m.toUpperCase()} ${(tien + p).replace(/(.)\/$/, '$1')}`);
      else if (l.handle && l.handle.stack) for (const g of GAN.get(l.handle) || ['']) di(l.handle.stack, tien + (g === '/' ? '' : g));
    }
  };
  di(app.router.stack, '');
  const ds = [...cua].filter((c) => c.split(' ')[1].startsWith('/api/'));
  k(`đi hết mọi đường: ≥ ${CUA_IT_NHAT} cửa`, ds.length >= CUA_IT_NHAT, ds.length);
  const that = (c) => c.split(' ')[1].replace(/:(phone|sdt)/gi, '0900000001').replace(/:\w+/g, '1');
  const mo = [];
  for (const c of ds) {
    const m = c.split(' ')[0];
    const r = await goi(m, that(c), m === 'GET' ? {} : { than: {} });
    if (r.ma !== 401 && r.ma !== 403) mo.push(`${c} → ${r.ma}`);
  }
  const ten = mo.map((x) => x.split(' → ')[0]);
  k('gõ không vé: mọi cửa mở đều có tên trong CUA_MO', ten.every((c) => CUA_MO[c]), mo.filter((x) => !CUA_MO[x.split(' → ')[0]]).join(' | '));
  k('CUA_MO không còn tên thừa (cửa đã bỏ hoặc đã khoá)', Object.keys(CUA_MO).every((c) => ten.includes(c)), Object.keys(CUA_MO).filter((c) => !ten.includes(c)).join(' | '));

  const { query, run } = require(path.join(GOC_THU, 'server', 'database.js'));
  for (const [id, vai] of [[9001, 'owner'], [9002, 'staff']]) await run('INSERT INTO pos_users (id, username, password, role, is_active) VALUES (?, ?, ?, ?, 1)', [id, 'thu_' + vai, 'x', vai]);
  const ky = (id, khoa) => jwt.sign({ userId: id, loai: 'kh', id, pv: 0 }, khoa);
  const chu = ky(9001, process.env.JWT_SECRET), nv = ky(9002, process.env.JWT_SECRET);
  k('đối chứng: vé chủ quán vào được cửa quầy', (await goi('GET', '/api/pos/users', { ve: chu })).ma === 200);
  const lot = [];
  for (const c of ds.filter((x) => x.startsWith('GET /api/pos/') && !CUA_MO[x])) { const r = await goi('GET', that(c), { ve: ky(9001, process.env.KH_JWT_SECRET) }); if (r.ma !== 401 && r.ma !== 403) lot.push(`${c} → ${r.ma}`); }
  k('vé ký bằng khoá của App khách không mở được cửa quầy nào', !lot.length, lot.join(' | '));
  const rong = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from('{"userId":9001}').toString('base64url')}.`;
  k('vé không chữ ký (alg none) → 401', (await goi('GET', '/api/pos/users', { ve: rong })).ma === 401);

  // tệp khôi phục: nằm trọn trong bộ nhớ → chặn người không phải chủ quán TRƯỚC khi nhận, và có trần
  const BIEN = 'bien-thu';
  const dauTep = Buffer.from(`--${BIEN}\r\nContent-Disposition: form-data; name="file"; filename="a.xlsx"\r\nContent-Type: application/octet-stream\r\n\r\n`);
  const cuoi = Buffer.from(`\r\n--${BIEN}--\r\n`);
  const MB = 1024 * 1024;
  const kieu = { 'content-type': `multipart/form-data; boundary=${BIEN}` };
  for (const cuaTep of ['preview-restore', 'restore']) {
    const p = '/api/pos/backup/' + cuaTep;
    const r1 = await goi('POST', p, { ve: nv, cat: true, than: dauTep, dau: { ...kieu, 'content-length': 50 * MB } });
    k(`${cuaTep}: nhân viên bị từ chối ngay khi tệp mới gửi dở`, r1.ma === 403, `${r1.ma} ${r1.s}`);
    const qua = Buffer.concat([dauTep, Buffer.alloc(100 * MB + 1), cuoi]);
    const r2 = await goi('POST', p, { ve: chu, than: qua, dau: { ...kieu, 'content-length': qua.length } });
    k(`${cuaTep}: chủ quán gửi 100 MB + 1 byte → 413 TEP_QUA_LON`, r2.ma === 413 && JSON.parse(r2.s).code === 'TEP_QUA_LON', `${r2.ma} ${r2.s}`);
    const nho = Buffer.concat([dauTep, Buffer.from('khong phai tep sao luu'), cuoi]);
    const r3 = await goi('POST', p, { ve: chu, than: nho, dau: { ...kieu, 'content-length': nho.length } });
    k(`${cuaTep}: tệp nhỏ của chủ quán vẫn đi tới bước đọc tệp (không 403 / 413 / 500)`, ![0, 401, 403, 413, 500].includes(r3.ma), `${r3.ma} ${r3.s}`);
  }
  k('kho còn nguyên hai người thử', (await query('SELECT COUNT(*) AS n FROM pos_users WHERE id IN (9001, 9002)'))[0].n === 2);
})().catch((e) => k('bài sập', false, e.stack)).finally(() => {
  inRa(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* kho tạm đang mở trên Windows */ }
  process.exit(hong || !dat ? 1 : 0);
});
