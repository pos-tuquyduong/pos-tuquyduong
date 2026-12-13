#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-MA-TAI-1 — Ahamove báo đúng lỗi:
 *   A1 khoá / tài khoản Ahamove sai (lấy token 200 rỗng, lấy token bị 4xx, 401 lần hai) → 502 AHAMOVE_KHOA_SAI + chữ chủ quán, log [GIAO] khoa_sai;
 *      thẻ gọi xe + Huỷ chuyến cũng ra mã / chữ khoá sai (duyệt 03.12 câu 2 a+b); hợp đồng /api/kh ghi mã mới + PHIEN_BAN 28 (đánh lại khi ghép sau NGHI-LE-1).
 *   A2 báo phí 200 mà thiếu / không số / km âm → AHAMOVE_LOI chữ bận, không lưu; phí âm giữ AHAMOVE_PHI_0 (GIAO-4 — duyệt câu 1); gọi xe giữ chữ cũ.
 *   A3 lỗi máy chủ quán trong taoBaoPhi → 500 LOI_MAY_CHU, không tên Ahamove.
 *   A7 gộp lỗi Ahamove 15 phút → GET /giao-hang/canh-bao + thanh ở quầy (ThanhLoiAhamove.jsx, gắn Layout ở / và /giao-hang).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ.   Chạy ở GỐC kho POS:   node cong_cu/thu_GIAOMATAI1.js
 *  Khuôn thu_GIAOLOI1.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8); Ahamove là máy chủ GIẢ trong tiến trình
 *  (AHAMOVE_BASE_URL), khoá thử sinh ngẫu nhiên. Token Ahamove nằm trong biến cấp module ahamove.js: ca cần đi đường LẤY token thì cho Ahamove giả
 *  trả 401 MỘT lần trước (code tự xoá token) — mỗi ca đếm số lần lấy token để chắc ca chạy tới đường đó.
 *  GIỚI HẠN: thời gian A7 đi bằng tham số `bayGio` của hàm (không chờ 15 phút thật); thanh quầy chỉ dựng HTML (không đo pixel / điện thoại thật).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giaomatai1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_giaomatai1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_giaomatai1_kh_' + ngauNhien();
const BI_MAT = { api: 'ahk_' + ngauNhien(), bao: 'ahb_' + ngauNhien(), token: 'aht_' + ngauNhien() };
process.env.AHAMOVE_API_KEY = BI_MAT.api;
process.env.AHAMOVE_SDT = '0900000072';
process.env.AHAMOVE_KHOA_BAO = BI_MAT.bao;
delete process.env.AHAMOVE_DIA_CHI_URL;
delete process.env.AHAMOVE_DIA_CHI_KHOA;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const ra = (s) => process.stdout.write(s + '\n');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; ra(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; ra(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const nhatKy = [];
console.log = console.error = console.warn = console.info = (...a) => nhatKy.push(a.map(String).join(' '));
const J = (x) => String(JSON.stringify(x) ?? 'undefined');

// Chữ CHỦ QUÁN — so NGUYÊN VĂN
const KHOA_SAI = 'Khoá Ahamove của quán đang sai hoặc hết hạn — báo chủ quán kiểm Cài đặt › Giao hàng';
const BAN = 'Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại';
const KHONG_NHAN = 'Ahamove không nhận địa chỉ này — ghi rõ số nhà, phường rồi bấm lại';
const TU_CHOI_XE = 'Ahamove từ chối gọi xe — thử lại';
const DIA_CHI = 'Số 72 Ngõ Khoá, Hà Nội';
const SDT_KHACH = '0911000072', SDT_NHAN = '0988000772';

// ─── Ahamove GIẢ ───
// A.token: null = bình thường | 'rong' (200 {}) | { st } ; A.tokenHong: số lần API trả 401 trước (xoá token) ; A.luon401: mọi API trả 401
// A.data: null = báo phí bình thường | object = `data` báo phí trả ; A.baoPhi / A.tao: { st } lỗi HTTP
const A = { chuyen: new Map(), so: 0, token: null, tokenHong: 0, luon401: false, soToken: 0, data: null, baoPhi: null, tao: null };
const DATA_OK = { distance: 3, total_price: 15000 };
function dungAhamoveGia(express) {
  const g = express();
  g.use(express.json());
  const coToken = (req) => req.headers.authorization === 'Bearer ' + BI_MAT.token + A.soToken;
  g.post('/v3/accounts/token', (req, res) => {
    A.soToken++;
    if (A.token === 'rong') return res.json({});
    if (A.token === 'trang') return res.json({ token: '   ' });   // soát vòng 2: token toàn khoảng trắng / không phải chuỗi
    if (A.token === 'so') return res.json({ token: 12345 });
    if (A.token === 'dut') return req.socket.destroy();   // soát vòng 3: đứt mạng lúc lấy token
    if (A.token) return res.status(A.token.st).json({ code: 'INVALID_API_KEY' });
    return req.body.api_key === BI_MAT.api ? res.json({ token: BI_MAT.token + A.soToken }) : res.status(401).json({});
  });
  g.use('/v3/orders', (req, res, next) => {
    if (A.luon401 || !coToken(req)) return res.status(401).json({});
    if (A.tokenHong > 0) { A.tokenHong--; return res.status(401).json({}); }
    return next();
  });
  g.post('/v3/orders/estimates', (req, res) => {
    if (A.baoPhi) return res.status(A.baoPhi.st).json({ code: 'SERVICE_BUSY' });
    return res.json([{ _id: req.body.services?.[0]?._id, data: { ...(A.data || DATA_OK), path: [{}, { address: 'Ahamove hiểu' }] } }]);
  });
  g.post('/v3/orders', (req, res) => {
    if (A.tao) return res.status(A.tao.st).json({ code: 'SERVICE_BUSY' });
    const id = 'GMT1AHA' + (++A.so);
    A.chuyen.set(id, { _id: id, status: 'ASSIGNING', total_price: 16000, path: req.body.path });
    return res.json({ order_id: id, status: 'ASSIGNING', order: { total_price: 16000 } });
  });
  g.delete('/v3/orders/:id', (req, res) => { const o = A.chuyen.get(req.params.id); if (o) o.status = 'CANCELLED'; return res.json({}); });
  // gợi ý địa chỉ (cách 1) — soát vòng 2: A.diaChi = Ahamove bận ở cửa gợi ý / chi tiết
  g.get('/dia/dplaces/web/v2/autocomplete', (req, res) => (A.diaChi ? res.status(503).json({}) : res.json([])));
  g.get('/dia/gplaces/web/v2/detail', (req, res) => (A.diaChi ? res.status(503).json({}) : res.json([])));
  g.get('/v3/orders/tracks/:tn',(req, res) => res.status(404).json({}));
  g.get('/v3/orders/:id', (req, res) => { if (A.docLoi) return res.status(503).json({}); const o = A.chuyen.get(req.params.id); return o ? res.json(o) : res.status(404).json({}); });
  return g;
}
const binhThuong = () => Object.assign(A, { token: null, tokenHong: 0, luon401: false, data: null, baoPhi: null, tao: null, diaChi: false, docLoi: false });

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const gh = require(path.join(GOC, 'server', 'utils', 'giaoHang.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const svAha = await new Promise((ok) => { const s = dungAhamoveGia(express).listen(0, '127.0.0.1', () => ok(s)); });
  process.env.AHAMOVE_BASE_URL = `http://127.0.0.1:${svAha.address().port}`;
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const { ipKhach } = require(path.join(GOC, 'server', 'utils', 'ipKhach.js'));
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const app = express();
  app.use((req, res, next) => { Object.defineProperty(req, 'ip', { value: ipKhach(req), configurable: true, enumerable: true, writable: true }); next(); });
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/giao-hang', require(R('giao-hang.js')));
  app.use('/api/kh', require(R('kh')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;

  const owner = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const tk = jwt.sign({ userId: owner }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['giao_diem_lay', J({ dia_chi: 'Quán thử, Hà Nội', lat: 21.02, lng: 105.82 })], ['giao_sdt_quan', '0900000777']]) await datCaiDat(a, b);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 30000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);
  const mon = { product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 };
  const khId = Number((await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Khoá', ?)", [SDT_KHACH, getNow()])).lastInsertRowid);
  const khId2 = Number((await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0911000073', 'Khách Hai', ?)", [getNow()])).lastInsertRowid);
  const tkKhach = kyTokenKhach(khId), tkKhach2 = kyTokenKhach(khId2);

  const goi = async (method, url, body, token = tk, ip = '10.72.0.1') => {
    const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), 'cf-connecting-ip': ip },
      body: body !== undefined ? JSON.stringify(body) : undefined });
    const tho = await r.text();
    let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
    return { status: r.status, j, tho };
  };
  const tinhPhi = () => goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: DIA_CHI });
  const tinhPhiApp = (t = tkKhach) => goi('POST', '/kh/giao/bao-phi', { dia_chi: DIA_CHI }, t);
  const soBaoPhi = async () => Number((await db.queryOne('SELECT count(*) AS n FROM pos_giao_bao_phi')).n);
  const logKhoa = (tu) => nhatKy.slice(tu).filter((l) => l.startsWith('[GIAO] khoa_sai'));
  const sach = (s) => !/Ngõ Khoá|Quán thử|0911000072|0911000073|0988000772|0900000072|0900000777|Khách Khoá|Chị Nhận|aht_|ahk_|ahb_/.test(s);
  const laKhoaSai = (r) => r.status === 502 && r.j.code === 'AHAMOVE_KHOA_SAI' && r.j.error === KHOA_SAI && r.j.ly_do === undefined;

  // ── K: khoá / tài khoản sai (A1) ──
  binhThuong();
  let n0 = await soBaoPhi(), t0 = A.soToken, l0 = nhatKy.length;
  Object.assign(A, { tokenHong: 1, token: 'rong' });
  const k1 = await tinhPhi();
  k('K1 lấy token trả 200 KHÔNG có token → 502 AHAMOVE_KHOA_SAI + chữ khoá sai, không ly_do, không lưu báo phí', laKhoaSai(k1) && (await soBaoPhi()) === n0
    && A.soToken === t0 + 1, J([k1.status, k1.j, A.soToken - t0]));
  const lk1 = logKhoa(l0);
  k('K5 log đúng MỘT dòng "[GIAO] khoa_sai buoc=token_rong"; cả lượt không khoá / SĐT / token', lk1.length === 1 && lk1[0] === '[GIAO] khoa_sai buoc=token_rong'
    && sach(nhatKy.slice(l0).join('\n')), J(nhatKy.slice(l0)));
  binhThuong(); t0 = A.soToken;
  Object.assign(A, { tokenHong: 1, token: { st: 401 } });
  const k2 = await tinhPhi();
  k('K2 lấy token bị Ahamove trả 401 (khoá / SĐT sai) → AHAMOVE_KHOA_SAI', laKhoaSai(k2) && A.soToken === t0 + 1, J([k2.status, k2.j, A.soToken - t0]));
  binhThuong(); t0 = A.soToken;
  Object.assign(A, { tokenHong: 1, token: { st: 403 } });
  const k2b = await tinhPhi();
  k('K2b lấy token bị 403 → AHAMOVE_KHOA_SAI', laKhoaSai(k2b), J([k2b.status, k2b.j]));
  for (const [ten, kieu] of [['K2c lấy token trả 200 token toàn khoảng trắng', 'trang'], ['K2d lấy token trả 200 token là SỐ', 'so']]) {
    binhThuong(); t0 = A.soToken;
    Object.assign(A, { tokenHong: 1, token: kieu });
    const r = await tinhPhi();
    k(`${ten} → AHAMOVE_KHOA_SAI (soát vòng 2)`, laKhoaSai(r) && A.soToken === t0 + 1, J([r.status, r.j, A.soToken - t0]));
  }
  binhThuong();
  await tinhPhi();   // làm ấm (soát vòng 1): K2b để token rỗng — K3 bắt đầu từ token TỐT để đếm đúng một lần lấy lại
  t0 = A.soToken;
  A.luon401 = true;
  const k3 = await tinhPhi();
  k('K3 Ahamove trả 401 cả với token MỚI (401 lần hai) → AHAMOVE_KHOA_SAI, lấy token đúng 1 lần (không lặp)', laKhoaSai(k3) && A.soToken - t0 === 1,
    J([k3.status, k3.j, A.soToken - t0]));
  const k4 = await tinhPhiApp();
  k('K4 App KH, 401 lần hai → 502 { error: chữ khoá sai, code: AHAMOVE_KHOA_SAI } đúng HAI trường', k4.status === 502 && J(Object.keys(k4.j).sort()) === J(['code', 'error'])
    && k4.j.code === 'AHAMOVE_KHOA_SAI' && k4.j.error === KHOA_SAI, J([k4.status, k4.j]));
  binhThuong(); t0 = A.soToken;
  Object.assign(A, { tokenHong: 1, token: { st: 503 } });
  const h5 = await tinhPhi();
  k('H5 lấy token gặp Ahamove 503 (bận) → chữ bận, ly_do ban — KHÔNG thành khoá sai', h5.status === 502 && h5.j.code === 'AHAMOVE_LOI' && h5.j.error === BAN
    && h5.j.ly_do === 'ban', J([h5.status, h5.j]));
  binhThuong(); t0 = A.soToken;
  Object.assign(A, { tokenHong: 1, token: 'dut' });
  const h6 = await tinhPhi();
  k('H6 lấy token gặp đứt mạng → chữ bận, ly_do mat_mang — KHÔNG thành khoá sai (soát vòng 3)', h6.status === 502 && h6.j.code === 'AHAMOVE_LOI'
    && h6.j.error === BAN && h6.j.ly_do === 'mat_mang' && A.soToken === t0 + 1, J([h6.status, h6.j, A.soToken - t0]));
  binhThuong();
  await tinhPhi();   // làm ấm: ca H5 / H6 để token rỗng — K8 bắt đầu từ token TỐT
  t0 = A.soToken;
  A.tokenHong = 1;
  const k8 = await tinhPhi();
  k('K8 token hết hạn (401 MỘT lần) → lấy token mới, báo phí 200 (không chặn oan)', k8.status === 200 && k8.j.phi === 15000 && A.soToken === t0 + 1, J([k8.status, k8.j]));

  // ── H: luồng cũ giữ nguyên (K5) ──
  binhThuong();
  n0 = await soBaoPhi();
  const h1 = await tinhPhi();
  k('H1 báo phí bình thường → 200, lưu một báo phí', h1.status === 200 && h1.j.km === 3 && (await soBaoPhi()) === n0 + 1, J([h1.status, h1.j]));
  A.baoPhi = { st: 503 };
  const h2 = await tinhPhi();
  k('H2 Ahamove 503 → AHAMOVE_LOI chữ bận, ly_do ban', h2.status === 502 && h2.j.code === 'AHAMOVE_LOI' && h2.j.error === BAN && h2.j.ly_do === 'ban', J([h2.status, h2.j]));
  A.baoPhi = { st: 400 };
  const h3 = await tinhPhi();
  k('H3 Ahamove 400 → "không nhận địa chỉ", ly_do tu_choi', h3.status === 502 && h3.j.error === KHONG_NHAN && h3.j.ly_do === 'tu_choi', J([h3.status, h3.j]));
  binhThuong();
  const giuKhoa = process.env.AHAMOVE_API_KEY;
  delete process.env.AHAMOVE_API_KEY;
  const h4 = await tinhPhi();
  process.env.AHAMOVE_API_KEY = giuKhoa;
  k('H4 chưa cài Ahamove → 503 AHAMOVE_CHUA_CAI', h4.status === 503 && h4.j.code === 'AHAMOVE_CHUA_CAI', J([h4.status, h4.j]));

  // ── M: báo phí "ma" (A2) ──
  const MA = [
    ['M1 thiếu distance', { total_price: 15000 }],
    ['M2 thiếu total_price + total_fee', { distance: 3 }],
    ['M3 distance chữ "abc"', { distance: 'abc', total_price: 15000 }],
    ['M4 distance âm -3', { distance: -3, total_price: 15000 }],
  ];
  for (const [ten, data] of MA) {
    binhThuong(); A.data = data;
    n0 = await soBaoPhi();
    const r = await tinhPhi();
    k(`${ten} → 502 AHAMOVE_LOI chữ bận, ly_do ban, KHÔNG lưu báo phí`, r.status === 502 && r.j.code === 'AHAMOVE_LOI' && r.j.error === BAN && r.j.ly_do === 'ban'
      && (await soBaoPhi()) === n0, J([r.status, r.j]));
  }
  binhThuong(); A.data = { distance: 3 };
  const m2a = await tinhPhiApp();
  k('M2a App KH, báo phí thiếu phí → 502 { error: chữ bận, code: AHAMOVE_LOI } đúng HAI trường', m2a.status === 502 && J(Object.keys(m2a.j).sort()) === J(['code', 'error'])
    && m2a.j.error === BAN, J([m2a.status, m2a.j]));
  binhThuong(); A.data = { distance: 3, total_price: -5000 };
  const m5 = await tinhPhi();
  k('M5 phí âm -5000 → vẫn 502 AHAMOVE_PHI_0 (GIAO-4, duyệt câu 1)', m5.status === 502 && m5.j.code === 'AHAMOVE_PHI_0', J([m5.status, m5.j]));
  binhThuong(); A.data = { distance: 0, total_price: 15000 };
  const m6 = await tinhPhi();
  k('M6 km = 0 (ngay trên ngưỡng âm) → 200 (không chặn oan)', m6.status === 200 && m6.j.km === 0, J([m6.status, m6.j]));

  // ── D: lỗi máy chủ quán (A3) ──
  binhThuong();
  await db.run('ALTER TABLE pos_giao_bao_phi RENAME TO pos_giao_bao_phi_tam');
  const d1 = await tinhPhi();
  const d2 = await tinhPhiApp(tkKhach2);
  await db.run('ALTER TABLE pos_giao_bao_phi_tam RENAME TO pos_giao_bao_phi');
  k('D1 quầy: ghi báo phí hỏng (lỗi CSDL) → 500 LOI_MAY_CHU, chữ KHÔNG có "Ahamove"', d1.status === 500 && d1.j.code === 'LOI_MAY_CHU' && !/Ahamove/i.test(d1.tho), J([d1.status, d1.j]));
  k('D2 App KH cùng lỗi → 500 LOI_MAY_CHU, KHÔNG có "Ahamove"', d2.status === 500 && d2.j.code === 'LOI_MAY_CHU' && !/Ahamove/i.test(d2.tho), J([d2.status, d2.j]));

  // ── Đơn giao để gọi xe / huỷ chuyến ──
  const taoDonGiao = async () => {
    binhThuong();
    const bp = await tinhPhi();
    const tinh = await goi('POST', '/pos/orders/tinh-thu', { customer_phone: SDT_KHACH, customer_name: 'Khách Khoá', items: [mon], giao: { ma_bao_phi: bp.j.ma_bao_phi } });
    const tong = Number(tinh.j.total || 0);
    const don = await goi('POST', '/pos/orders', { customer_phone: SDT_KHACH, customer_name: 'Khách Khoá', items: [mon], payment_method: 'cash',
      cash_amount: tong, cash_received: tong, giao: { ma_bao_phi: bp.j.ma_bao_phi, ten: 'Chị Nhận Khoá', sdt: SDT_NHAN, ghi_chu: '' } });
    const id = don.j.order?.id;
    return id ? db.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [id]) : null;
  };
  const docThe = (id) => db.queryOne('SELECT * FROM pos_giao_chuyen WHERE id = ?', [id]);
  const goiXe = (c) => goi('POST', `/pos/giao-hang/${c.order_id}/goi-xe`, {});   // cửa nhận MÃ ĐƠN (goiXe(orderId))

  const c1 = await taoDonGiao();
  k('X0 tạo được đơn giao để thử gọi xe', !!c1, J(c1));
  if (c1) {
    binhThuong(); A.luon401 = true;
    const k6 = await goiXe(c1), t6 = await docThe(c1.id);
    k('K6 gọi xe khi khoá sai → 502 AHAMOVE_KHOA_SAI; thẻ về dang_pha, ghi chữ khoá sai, chưa có mã chuyến', laKhoaSai(k6) && t6.trang_thai === 'dang_pha'
      && t6.loi === KHOA_SAI && !t6.ma_ahamove, J([k6.status, k6.j, t6.trang_thai, t6.loi]));
    binhThuong(); A.data = { total_price: 15000 };
    const g1 = await goiXe(c1), tg1 = await docThe(c1.id);
    k('G1 gọi xe khi báo phí thiếu số → GIỮ chữ cũ "Ahamove từ chối gọi xe — thử lại" + ly_do tu_choi (trả + thẻ)', g1.status === 502 && g1.j.code === 'AHAMOVE_LOI'
      && g1.j.error === TU_CHOI_XE && g1.j.ly_do === 'tu_choi' && tg1.loi === TU_CHOI_XE, J([g1.status, g1.j, tg1.loi]));
    binhThuong(); A.data = { distance: -3, total_price: 15000 };
    const g2 = await goiXe(c1), tg2 = await docThe(c1.id);
    k('G2 gọi xe khi Ahamove báo km âm → gọi xe bình thường (tim_xe, có mã chuyến) — km âm chỉ chặn ở Tính phí', g2.status === 200 && tg2.trang_thai === 'tim_xe'
      && !!tg2.ma_ahamove, J([g2.status, g2.j, tg2.trang_thai]));
    binhThuong(); A.luon401 = true;
    const k7 = await goi('POST', `/pos/giao-hang/${c1.order_id}/huy-chuyen`, { ly_do: 'khách đổi ý' });
    k('K7 Huỷ chuyến khi khoá sai → 502 AHAMOVE_KHOA_SAI (không còn "không cho huỷ — tài xế đã lấy hàng")', laKhoaSai(k7), J([k7.status, k7.j]));
    binhThuong();
  }

  // ── K9: hợp đồng /api/kh ghi mã mới ──
  const md = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
  const khoiMay = (md.match(/"ma_loi"\s*:\s*\[([\s\S]*?)\]/) || [])[1] || '';
  k('K9 hợp đồng: PHIEN_BAN ≥ 28, ma_loi có "AHAMOVE_KHOA_SAI", ≥ 2 chỗ liệt kê "`AHAMOVE_KHOA_SAI` 502", nhật ký v28', Number((md.match(/^PHIEN_BAN: (\d+)$/m) || [])[1]) >= 28
    && khoiMay.includes('"AHAMOVE_KHOA_SAI"') && (md.match(/`AHAMOVE_KHOA_SAI` 502/g) || []).length >= 2 && /^- v28 · [^\n]*GIAO-MA-TAI-1/m.test(md),
  J([(md.match(/^PHIEN_BAN: \d+/m) || [])[0], khoiMay.includes('AHAMOVE_KHOA_SAI')]));

  // ── W: gộp lỗi Ahamove 15 phút (A7) ──
  const coHam = typeof gh.ghiLoiAhamove === 'function' && typeof gh.docCanhBao === 'function';
  k('W0 giaoHang.js có ghiLoiAhamove + docCanhBao', coHam);
  const PHUT = 60000;
  const canh = async () => (await goi('GET', '/pos/giao-hang/canh-bao')).j.canh_bao;
  if (coHam) {
    const soLan = async () => (await canh())?.so_lan ?? 0;
    const dem = async () => { const c = await canh(); return [c?.so_lan ?? 0, c?.so_khach ?? 0]; };
    binhThuong();
    const [l0, kh0] = await dem();
    A.baoPhi = { st: 503 };
    await tinhPhi();
    const [l1, kh1] = await dem();
    const n1 = (await canh())?.ds?.[0]?.nguon;
    await tinhPhiApp(tkKhach2);                    // khách 2 chưa có lỗi Ahamove nào trước đó (D2 là lỗi máy chủ — không đếm)
    const [l2, kh2] = await dem();
    const n2 = (await canh())?.ds?.[0]?.nguon;
    k('W0a lỗi Ahamove ở quầy và ở App đều được đếm (mỗi lần +1), nơi "bao_phi" cả hai; quầy Tính phí không gắn khách, App gắn khách mới (+1 khách)',
      l1 === l0 + 1 && kh1 === kh0 && l2 === l0 + 2 && kh2 === kh0 + 1 && n1 === 'bao_phi' && n2 === 'bao_phi', J([[l0, kh0], [l1, kh1, n1], [l2, kh2, n2]]));
    // soát vòng 1: gọi xe + huỷ chuyến qua CỬA THẬT — mỗi đơn mới là một khách mới
    const c2 = await taoDonGiao(), c3 = await taoDonGiao();
    if (c2 && c3) {
      binhThuong(); A.luon401 = true;
      await goiXe(c2);
      const [l3, kh3] = await dem();
      binhThuong();
      const ok3 = await goiXe(c3);
      A.luon401 = true;
      const hc3 = await goi('POST', `/pos/giao-hang/${c3.order_id}/huy-chuyen`, { ly_do: 'khách đổi ý' });
      const [l4, kh4] = await dem();
      k('W0b gọi xe khoá sai (đơn mới) và Huỷ chuyến khoá sai (đơn mới) qua cửa thật → mỗi lần +1 lần, +1 khách', ok3.status === 200 && laKhoaSai(hc3)
        && l3 === l2 + 1 && kh3 === kh2 + 1 && l4 === l3 + 1 && kh4 === kh3 + 1, J([[l2, kh2], [l3, kh3], [l4, kh4], ok3.status, hc3.status]));
    } else k('W0b tạo được 2 đơn giao để thử', false);
    // soát vòng 2: cửa gợi ý địa chỉ (quầy + App) và điểm lấy hàng — đặt tạm hai biến gợi ý, Ahamove giả bận ở cửa gợi ý (nay: máy chủ không gọi tới)
    binhThuong(); A.diaChi = true;
    process.env.AHAMOVE_DIA_CHI_URL = process.env.AHAMOVE_BASE_URL + '/dia';
    process.env.AHAMOVE_DIA_CHI_KHOA = 'ahd_' + ngauNhien();
    const dau = async () => { const c = await canh(); return [c?.so_lan ?? 0, c?.so_khach ?? 0, c?.ds?.[0]?.nguon]; };
    const [g0, gk0] = await dau();
    const gq = await goi('GET', '/pos/giao-hang/dia-chi?q=' + encodeURIComponent('Ngõ'));
    const [g1, gk1, gn1] = await dau();
    const dl = await goi('POST', '/pos/giao-hang/diem-lay', { ma_goi_y: 'gy1' });
    const [g2, gk2, gn2] = await dau();
    const khId3 = Number((await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0911000074', 'Khách Ba', ?)", [getNow()])).lastInsertRowid);
    const ga = await goi('GET', '/kh/giao/dia-chi?q=' + encodeURIComponent('Ngõ'), undefined, kyTokenKhach(khId3));
    const [g3, gk3, gn3] = await dau();
    delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA;
    binhThuong();
    // DIA-CHI-HN-1 (lật ca): cách gợi ý đã bỏ — Ahamove "bận" ở địa chỉ gợi ý KHÔNG còn gây lỗi: cửa gợi ý (quầy + App) 200 rỗng, điểm lấy chỉ `ma_goi_y` → 400 chữ trống; không +1 lỗi nào
    k('W0c đặt biến gợi ý, Ahamove bận ở địa chỉ gợi ý → Gợi ý (quầy) 200, Điểm lấy hàng 400 DIA_CHI_TRONG, Gợi ý (App) 200; thanh lỗi KHÔNG đổi (máy chủ không gọi địa chỉ gợi ý)',
      gq.status === 200 && dl.status === 400 && ga.status === 200 && g1 === g0 && g2 === g0 && g3 === g0 && gk1 === gk0 && gk3 === gk0, J([[g0, gk0], [g1, gk1, gn1], [g2, gk2, gn2], [g3, gk3, gn3], gq.status, dl.status, ga.status]));
    // soát vòng 2: khoá sai gặp lúc ĐỌC LẠI chuyến ở nền (màn Giao hàng tự tải) cũng vào thanh — nơi "doc_lai"
    const [r0] = await dau();
    await db.run('UPDATE pos_giao_chuyen SET doc_luc = NULL');   // gọi xe vừa ghi doc_luc: giả như đã quá 5 s (nút Tải lại đọc ngay)
    A.luon401 = true;
    const dsGiao = await goi('GET', '/pos/giao-hang?doc_lai=1');
    binhThuong();
    const cr = await canh();
    k('W0d khoá sai lúc đọc lại chuyến ở nền → được đếm, nơi doc_lai, loại "Khoá Ahamove sai"; danh sách giao vẫn 200', dsGiao.status === 200
      && (cr?.so_lan ?? 0) > r0 && cr.ds[0].nguon === 'doc_lai' && cr.ds[0].loai === 'Khoá Ahamove sai' && cr.khoa_sai === true, J([dsGiao.status, r0, cr?.so_lan, cr?.ds?.[0]]));
    // soát vòng 3: ở nền CHỈ khoá sai vào thanh — Ahamove bận lúc đọc lại chuyến không đếm
    const [b0] = await dau();
    await db.run('UPDATE pos_giao_chuyen SET doc_luc = NULL');
    A.docLoi = true;
    const dsBan = await goi('GET', '/pos/giao-hang?doc_lai=1');
    binhThuong();
    const [b1] = await dau();
    k('W0e Ahamove bận lúc đọc lại chuyến ở nền → KHÔNG đếm (chỉ khoá sai ở nền vào thanh)', dsBan.status === 200 && b1 === b0, J([dsBan.status, b0, b1]));
    // soát vòng 3 (K4): hai đường đọc nền còn lại — phí huỷ chờ đọc (docLaiPhiHuy) và tin báo Ahamove (nhanTinBao)
    const maPH = (await db.queryOne('SELECT ma_ahamove FROM pos_giao_chuyen WHERE ma_ahamove IS NOT NULL ORDER BY id LIMIT 1'))?.ma_ahamove;
    await db.run("UPDATE pos_giao_chuyen SET doc_luc = ?", [getNow()]);   // danhSach KHÔNG đọc chuyến nào — chỉ đường phí huỷ gọi Ahamove
    await db.run("INSERT INTO pos_giao_tin (ma_ahamove, trang_thai, phu, luc) VALUES (?, 'CHO_PHI_HUY', '0', ?)", [maPH, getNow()]);
    const [p0] = await dau();
    A.luon401 = true;
    const dsPH = await goi('GET', '/pos/giao-hang');
    binhThuong();
    const cp = await canh();
    await db.run("DELETE FROM pos_giao_tin WHERE trang_thai = 'CHO_PHI_HUY'");
    k('W0f khoá sai lúc đọc lại phí huỷ ở nền → +1, nơi doc_lai, "Khoá Ahamove sai"', !!maPH && dsPH.status === 200 && cp?.so_lan === p0 + 1
      && cp.ds[0].nguon === 'doc_lai' && cp.ds[0].loai === 'Khoá Ahamove sai', J([maPH, dsPH.status, p0, cp?.so_lan, cp?.ds?.[0]]));
    const [q0] = await dau();
    A.luon401 = true;
    gh.nhanTinBaoNen({ _id: maPH });
    await gh.choTinBao();
    binhThuong();
    const ct = await canh();
    k('W0g khoá sai lúc đọc chuyến theo tin báo Ahamove → +1, nơi doc_lai, "Khoá Ahamove sai"', ct?.so_lan === q0 + 1 && ct.ds[0].nguon === 'doc_lai'
      && ct.ds[0].loai === 'Khoá Ahamove sai', J([q0, ct?.so_lan, ct?.ds?.[0]]));
    binhThuong();
    const s0 = await soLan();
    await tinhPhi();                               // thành công
    A.data = { distance: 50, total_price: 15000 };
    const qk = await tinhPhi();                    // QUA_KHOANG_CACH
    binhThuong();
    delete process.env.AHAMOVE_API_KEY;
    const cc = await tinhPhi();                    // AHAMOVE_CHUA_CAI
    process.env.AHAMOVE_API_KEY = giuKhoa;
    k('W5 báo phí thành công / QUA_KHOANG_CACH / AHAMOVE_CHUA_CAI KHÔNG đếm (K5)', qk.j.code === 'QUA_KHOANG_CACH' && cc.j.code === 'AHAMOVE_CHUA_CAI'
      && (await soLan()) === s0, J([s0, await soLan(), qk.j.code, cc.j.code]));
    const w6 = await goi('GET', '/pos/giao-hang/canh-bao', undefined, null);
    k('W6 cửa /canh-bao cần JWT quầy (không token → 401)', w6.status === 401, J([w6.status]));
    const w7 = await goi('GET', '/pos/giao-hang/canh-bao');
    k('W7 cảnh báo không chứa địa chỉ / SĐT / tên / khoá', w7.status === 200 && !!w7.j.canh_bao && sach(w7.tho), w7.tho.slice(0, 300));

    // thời gian đi bằng tham số: mốc cách bây giờ 1 giờ → mọi lỗi HTTP ở trên đã quá 15 phút so với mốc
    const T = Date.now() + 60 * PHUT;
    const loiBan = { status: 502, body: { code: 'AHAMOVE_LOI', error: BAN }, ly_do: 'ban' };
    k('W3a mốc +1 giờ, chưa ghi gì → canh_bao null (lỗi cũ đã hết)', gh.docCanhBao(T) === null, J(gh.docCanhBao(T)));
    gh.ghiLoiAhamove(loiBan, 'bao_phi', 'k1', T);
    gh.ghiLoiAhamove(loiBan, 'bao_phi', 'k2', T + 1000);
    gh.ghiLoiAhamove({ status: 502, body: { code: 'AHAMOVE_LOI', error: TU_CHOI_XE }, ly_do: 'tu_choi' }, 'goi_xe', 'd7', T + 2000);
    gh.ghiLoiAhamove(loiBan, 'bao_phi', 'k1', T + 3000);
    gh.ghiLoiAhamove(loiBan, 'bao_phi', null, T + 4000);
    const w1 = gh.docCanhBao(T + 5000);
    k('W1 5 lỗi trong 15 phút (khách k1 hai lần, k2, đơn d7, một lần quầy không khách) → MỘT cảnh báo so_lan 5, so_khach 3, không khoá sai, phut 15',
      w1 && w1.phut === 15 && w1.so_lan === 5 && w1.so_khach === 3 && w1.khoa_sai === false && Array.isArray(w1.ds) && w1.ds.length === 5
      && J([...w1.loai].sort()) === J(['Ahamove bận', 'Ahamove từ chối']), J(w1));
    const duoi = gh.docCanhBao(T + 15 * PHUT - 1), tren = gh.docCanhBao(T + 15 * PHUT);
    k('W2 lỗi đầu + 14:59.999 vẫn tính (so_lan 5); + 15:00 đúng thì hết (so_lan 4)', duoi?.so_lan === 5 && tren?.so_lan === 4, J([duoi?.so_lan, tren?.so_lan]));
    k('W3 lỗi cuối + 16 phút, không lỗi mới → canh_bao null', gh.docCanhBao(T + 4000 + 16 * PHUT) === null, J(gh.docCanhBao(T + 4000 + 16 * PHUT)));
    const T2 = T + 60 * PHUT;
    gh.ghiLoiAhamove(loiBan, 'bao_phi', null, T2);
    const w4a = gh.docCanhBao(T2 + 1);
    gh.ghiLoiAhamove({ status: 502, body: { code: 'AHAMOVE_KHOA_SAI', error: KHOA_SAI } }, 'goi_xe', 'd8', T2 + 2);
    const w4 = gh.docCanhBao(T2 + 3);
    k('W4 có khoá sai trong 15 phút → khoa_sai true, loại có "Khoá Ahamove sai"; trước đó false', w4a?.khoa_sai === false && w4?.khoa_sai === true
      && w4.loai.includes('Khoá Ahamove sai'), J([w4a, w4]));
    const T3 = T2 + 60 * PHUT;
    gh.ghiLoiAhamove({ status: 503, body: { code: 'AHAMOVE_CHUA_CAI', error: 'x' } }, 'bao_phi', null, T3);
    gh.ghiLoiAhamove({ status: 409, body: { code: 'AHAMOVE_KHONG_HUY', error: 'x' } }, 'huy_chuyen', 'd9', T3);
    k('W5b ghi trực tiếp AHAMOVE_CHUA_CAI / AHAMOVE_KHONG_HUY → không đếm', gh.docCanhBao(T3 + 1) === null, J(gh.docCanhBao(T3 + 1)));
    gh.ghiLoiAhamove({ status: 502, body: { code: 'AHAMOVE_PHI_0', error: 'x' } }, 'bao_phi', null, T3);
    gh.ghiLoiAhamove({ status: 504, body: { code: 'AHAMOVE_MAT_MANG', error: 'x' } }, 'goi_xe', 'd9', T3);
    const w5c = gh.docCanhBao(T3 + 1);
    k('W5c AHAMOVE_PHI_0 + AHAMOVE_MAT_MANG có đếm, đúng tên loại', w5c?.so_lan === 2 && J([...w5c.loai].sort()) === J(['Ahamove báo phí 0đ', 'Mất kết nối Ahamove']), J(w5c));
    // soát vòng 1: trần 500 — ca chạm trần (lần khoá sai ĐẦU bị đẩy ra vẫn giữ đỏ; lần MỚI nhất có trong danh sách) + ca ngay dưới trần
    const T4 = T3 + 60 * PHUT;
    gh.ghiLoiAhamove({ status: 502, body: { code: 'AHAMOVE_KHOA_SAI', error: KHOA_SAI } }, 'bao_phi', null, T4);
    for (let i = 1; i <= 499; i++) gh.ghiLoiAhamove(loiBan, 'bao_phi', null, T4 + i);
    const dung500 = gh.docCanhBao(T4 + 600);
    gh.ghiLoiAhamove(loiBan, 'goi_xe', 'd99', T4 + 500);
    const t501 = gh.docCanhBao(T4 + 600);
    k('W11 đúng 500 lần → so_lan 500, qua_tran false; lần thứ 501 → so_lan 500, qua_tran true, khoá sai (đã bị đẩy ra) VẪN đỏ, lần mới nhất đứng đầu, ds 20 lần',
      dung500?.so_lan === 500 && dung500.qua_tran === false && t501?.so_lan === 500 && t501.qua_tran === true && t501.khoa_sai === true
      && t501.ds.length === 20 && t501.ds[0].nguon === 'goi_xe' && t501.so_khach === 1, J([dung500 && [dung500.so_lan, dung500.qua_tran], t501 && [t501.so_lan, t501.qua_tran, t501.khoa_sai, t501.ds.length, t501.ds[0]]]));
  }

  // ── Q: thanh cảnh báo ở quầy (dựng thật) + gắn Layout + dist ──
  const CL = path.join(GOC, 'client', 'src');
  const tepThanh = path.join(CL, 'components', 'ThanhLoiAhamove.jsx');
  let ve = null;
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = esbuild.buildSync({
      stdin: { contents: `import C from ${JSON.stringify(tepThanh)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));`,
        resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    ve = mo.exports.ve;
  } catch (e) { k('W8 dựng được ThanhLoiAhamove.jsx để vẽ thử', false, String(e.message).slice(0, 200)); }
  if (ve) {
    const cb = { phut: 15, so_lan: 3, so_khach: 2, khoa_sai: false, loai: ['Ahamove bận', 'Ahamove từ chối'], ds: [{ luc: '2026-12-03T10:01:02', nguon: 'bao_phi', loai: 'Ahamove bận' }, { luc: '2026-12-03T10:00:09', nguon: 'doc_lai', loai: 'Khoá Ahamove sai' }] };
    const rong = ve({ canhBao: null }), co = ve({ canhBao: cb }), moDs = ve({ canhBao: cb, moBanDau: true }), doDo = ve({ canhBao: { ...cb, khoa_sai: true } });
    k('W8a không có cảnh báo → không vẽ gì', rong === '', rong);
    k('W8b có cảnh báo → đúng chữ "Ahamove lỗi 3 lần · 2 khách trong 15 phút qua — Ahamove bận · Ahamove từ chối", lớp vàng, chưa mở danh sách',
      co.includes('Ahamove lỗi 3 lần · 2 khách trong 15 phút qua — Ahamove bận · Ahamove từ chối') && /thanh-loi-aha vang/.test(co) && !co.includes('10:01:02'), co);
    k('W8c mở → có danh sách lần lỗi (giờ 10:01:02, nơi "Tính phí"; nơi "Đọc lại chuyến")', moDs.includes('10:01:02') && moDs.includes('Tính phí')
      && moDs.includes('Đọc lại chuyến'), moDs);
    k('W8d khoá sai → lớp đỏ', /thanh-loi-aha do/.test(doDo) && !/thanh-loi-aha vang/.test(doDo), doDo);
    const tran = ve({ canhBao: { ...cb, so_lan: 500, qua_tran: true } });
    const bay = ve({ canhBao: { ...cb, phut: 7 } });
    k('W8f số phút lấy từ máy chủ (phut 7 → "trong 7 phút qua", không "15") — soát vòng 2', bay.includes('2 khách trong 7 phút qua —') && !bay.includes('15 phút'), bay);
    k('W8e quá trần → "Ahamove lỗi 500+ lần"; không quá trần thì không có dấu +', tran.includes('Ahamove lỗi 500+ lần') && !co.includes('3+'), tran);
  }
  const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const layout = boCT((() => { try { return fs.readFileSync(path.join(CL, 'components', 'Layout.jsx'), 'utf8'); } catch { return ''; } })());
  k('W9 Layout.jsx gắn <ThanhLoiAhamove> chỉ ở "/" và "/giao-hang", hỏi qua giaoHangApi.canhBao (không fetch trần)',
    // soát vòng 1: neo NGUYÊN biểu thức (mảnh `pathname === '/'` khớp cả nút mở màn khách — xanh oan)
    layout.includes("const coThanhAha = location.pathname === '/' || location.pathname === '/giao-hang';")
    && layout.includes('{coThanhAha && <ThanhLoiAhamove canhBao={canhBaoAha} />}') && layout.includes('if (!coThanhAha) return undefined;')
    && /giaoHangApi\.canhBao\(/.test(layout) && !/\bfetch\(/.test(layout), '');
  // soát vòng 2: khoá nhịp hỏi, lỗi hỏi → bỏ thanh (không giữ số cũ mãi), chỗ bấm mở danh sách
  const thanh = boCT((() => { try { return fs.readFileSync(tepThanh, 'utf8'); } catch { return ''; } })());
  k('W9c Layout hỏi lại mỗi 30 giây (setInterval + clearInterval), hỏi lỗi → setCanhBaoAha(null); thanh có onClick mở / đóng danh sách',
    // soát vòng 3: khoá cả chỗ ĐỌC TRƯỜNG câu trả (r.canh_bao) và lần hỏi NGAY khi mở màn (xem(); trước setInterval)
    layout.includes('setCanhBaoAha(r.canh_bao ?? null)') && layout.includes('    xem();\n    const h = setInterval(xem, NHIP_CANH_BAO_AHA_MS);')
    && layout.includes('const NHIP_CANH_BAO_AHA_MS = 30000;') && layout.includes('const h = setInterval(xem, NHIP_CANH_BAO_AHA_MS);')
    && layout.includes('return () => clearInterval(h);') && layout.includes('.catch(() => setCanhBaoAha(null))') && !layout.includes('.catch(() => {')
    && thanh.includes('onClick={() => setMo(!mo)}'), '');
  const api = fs.readFileSync(path.join(CL, 'utils', 'api.js'), 'utf8');
  k('W9b api.js: giaoHangApi.canhBao gọi GET /giao-hang/canh-bao', /canhBao: \(\) => api\.get\('\/giao-hang\/canh-bao'\)/.test(api));
  const thuMucDist = path.join(GOC, 'client', 'dist', 'assets');
  const js = fs.readdirSync(thuMucDist).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(thuMucDist, f), 'utf8')).join('\n');
  k('W10 dist đã build: có " phút qua — ", "Đọc lại chuyến", "/giao-hang/canh-bao"; KHÔNG còn "trong 15 phút qua" viết cứng', js.includes(' phút qua — ')
    && js.includes('Đọc lại chuyến') && js.includes('/giao-hang/canh-bao') && !js.includes('trong 15 phút qua'));

  ra(`\n${hong ? C.do : C.xanh}${C.dam}GIAO-MA-TAI-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  sv.closeAllConnections?.(); svAha.closeAllConnections?.();
  return hong;
}

main().then((h) => { fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(h ? 1 : 0); },
  (e) => { ra('SẬP: ' + (e.stack || e)); fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(2); });
