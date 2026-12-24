#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KH-MUA-2 — khách đặt GIAO AHAMOVE trên App: gợi ý địa chỉ · báo phí gắn khách · trả đúng phí máy chủ · một báo phí một đơn ·
 *  theo dõi đơn (khối giao) · quầy thấy đơn App giao ở cột Mới, "Nhận đơn" = "Đang làm" (chủ quán Q1 Cách 1, 29.11) · huỷ / hoàn
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (e055ac3: chưa có /api/kh/giao/*, giỏ giao → CHUA_GIAO). Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_KHMUA2.js
 *
 *  Khuôn thu_KHMUA1.js (database.js + libsql thật trên kho TẠM, chỉ thay ketNoiKho — P8; payOS giả) + Ahamove GIẢ của thu_GIAO1.js
 *  (AHAMOVE_BASE_URL — KHÔNG gọi Ahamove thật, phiếu mục Cấm). IP khách lấy bằng ĐÚNG hàm ipKhach của server/index.js (cf-connecting-ip) để
 *  mỗi ca trần lượt có một IP riêng. Số mong đợi tính TAY trong bài (K1): món 30.000, phí Ahamove giả 25.000. So HTTP + `code`, không dò lời.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khmua2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_khmua2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_khmua2_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.khmua2.local/tra-ve';
const BI_MAT = { api: 'ahk_' + ngauNhien(), diaChi: 'ahd_' + ngauNhien(), token: 'aht_' + ngauNhien() };
const SDT_AHA = '0900000001';
const datAhamove = (co = true) => { if (co) { process.env.AHAMOVE_API_KEY = BI_MAT.api; process.env.AHAMOVE_SDT = SDT_AHA; } else delete process.env.AHAMOVE_API_KEY; };
datAhamove();
delete process.env.AHAMOVE_MOI_TRUONG;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');

// Số TAY (K1): giá món, phí Ahamove giả, câu "không hoàn" chủ quán giữ (Q2 29.11), trần lượt của kế hoạch mục 2 P1.
const GIA_MON = 30000, PHI = 25000;
const CAU_KHONG_HOAN = 'Đơn giao trả trước. Giao không thành công vì người nhận (không nghe máy, sai địa chỉ, từ chối nhận) thì quán không hoàn tiền.';
const TRAN = { GOI_Y_KHACH: 60, GOI_Y_IP: 300, BAO_PHI_KHACH: 20, BAO_PHI_IP: 60 };

// ─── Ahamove GIẢ (khuôn thu_GIAO1.js — dạng tin giả định theo tài liệu tóm tắt) ───
const A = { phi: PHI, km: { 'Số 1 Ngõ Gần': 3, 'Số 9 Đường Xa': 50 }, hong: null, baoPhi: 0, chuyen: new Map(), soChuyen: 0 };
const DIA_CHI_GOI_Y = { G1: { label: 'Số 1 Ngõ Gần, Hà Nội', lat: 21.01, lng: 105.81 } };
function dungAhamoveGia(express) {
  const g = express();
  g.use(express.json());
  const coToken = (req) => req.headers.authorization === 'Bearer ' + BI_MAT.token;
  g.post('/v3/accounts/token', (req, res) => (req.body.api_key === BI_MAT.api ? res.json({ token: BI_MAT.token }) : res.status(401).json({})));
  g.post('/v3/orders/estimates', (req, res) => {
    if (!coToken(req)) return res.status(401).json({});
    A.baoPhi++;
    if (A.hong === 'bao_phi') return res.status(500).json({ title: 'loi' });
    const diem = req.body.path?.[1] || {};
    const km = Object.entries(A.km).find(([t]) => String(diem.address || '').startsWith(t))?.[1] ?? 2;
    res.json([{ _id: req.body.services?.[0]?._id, data: { distance: km, total_price: A.phi } }]);
  });
  g.post('/v3/orders', (req, res) => {
    if (!coToken(req)) return res.status(401).json({});
    const id = 'AHA' + (++A.soChuyen);
    A.chuyen.set(id, { _id: id, status: 'ASSIGNING', tracking_number: req.body.path?.[1]?.tracking_number, total_price: A.phi });
    res.json({ order_id: id, status: 'ASSIGNING', order: { total_price: A.phi } });
  });
  g.get('/v3/orders/:id', (req, res) => { const o = A.chuyen.get(req.params.id); return o ? res.json(o) : res.status(404).json({}); });
  const f = (ma, d) => ({ properties: { ref_id: ma, label: d.label }, geometry: { coordinates: [d.lng, d.lat] } });
  g.get('/dplaces/web/v2/autocomplete', (req, res) => (req.headers.apikey !== BI_MAT.diaChi ? res.status(401).json({})
    : res.json({ features: Object.entries(DIA_CHI_GOI_Y).map(([ma, d]) => f(ma, d)) })));
  g.get('/gplaces/web/v2/detail', (req, res) => {
    const d = req.headers.apikey === BI_MAT.diaChi && DIA_CHI_GOI_Y[req.query.id];
    return d ? res.json({ features: [f(req.query.id, d)] }) : res.status(404).json({});
  });
  return g;
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);

  // Rào: hai yêu cầu cùng tới một câu đọc rồi mới cùng đi tiếp (khuôn thu_KHMUA1 — hai đơn chồng thật, cùng tới INSERT giữ khoá).
  let rao = null;
  const qoGoc = db.queryOne;
  db.queryOne = async (sql, p) => {
    if (rao && rao.mau.test(sql)) {
      const r0 = rao;
      await new Promise((ok) => { r0.cho.push(ok); if (r0.cho.length >= 2) { rao = null; r0.cho.forEach((x) => x()); } });
    }
    return qoGoc(sql, p);
  };

  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;
  const svAha = await new Promise((ok) => { const s = dungAhamoveGia(express).listen(0, '127.0.0.1', () => ok(s)); });
  const gocAha = `http://127.0.0.1:${svAha.address().port}`;
  process.env.AHAMOVE_BASE_URL = gocAha;
  const datGoiY = (co) => { if (co) { process.env.AHAMOVE_DIA_CHI_URL = gocAha; process.env.AHAMOVE_DIA_CHI_KHOA = BI_MAT.diaChi; } else { delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA; } };
  datGoiY(false);

  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const { ipKhach } = require(path.join(GOC, 'server', 'utils', 'ipKhach.js'));
  const app = express();
  app.use((req, res, next) => { Object.defineProperty(req, 'ip', { value: ipKhach(req), configurable: true, enumerable: true, writable: true }); next(); });
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/payos/webhook', tt.webhook);
  app.use('/api/pos/giao-hang', require(R('giao-hang.js')));
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const donAppMod = require(path.join(GOC, 'server', 'utils', 'donApp.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const nguoi = { owner: (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id };
  for (const v of ['manager', 'staff']) {
    nguoi[v] = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['km2_' + v, 'km2_' + v, v])).lastInsertRowid);
  }
  const tk = Object.fromEntries(Object.entries(nguoi).map(([v, id]) => [v, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' })]));
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['giao_diem_lay', J({ dia_chi: 'Quán thử, Hà Nội', lat: 21.02, lng: 105.82 })], ['giao_gio_nhan', '']]) await datCaiDat(a, b);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [GIA_MON, sp.id]);
  const MA = `${sp.sx_product_type}_${sp.sx_product_id}`;
  const monQuay = (sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });

  let soIp = 0;
  const ipMoi = () => `10.9.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}`;
  const goi = async (method, url, body, token, ip = '10.0.0.1') => {
    const headers = { 'cf-connecting-ip': ip, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) };
    if (token) headers.Authorization = 'Bearer ' + token;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const soDu = async (sdt) => Number((await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const chup = async () => [await so('SELECT COUNT(*) AS n FROM pos_orders'), await so('SELECT COUNT(*) AS n FROM pos_don_app'),
    await so('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan'), await so('SELECT COUNT(*) AS n FROM pos_giao_chuyen')].join('/');
  const lui = (bang, cot, dk, p, giay) => db.run(`UPDATE ${bang} SET ${cot} = strftime('%Y-%m-%dT%H:%M:%S', ${cot}, '-${giay} seconds') WHERE ${dk}`, p);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

  let soSdt = 0;
  const khach = async (napVi = 0, pin = '1357') => {
    const sdt = '09' + String(42000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    if (napVi) await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: napVi }, tk.owner);
    if (pin) await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin, pin_lai: pin }, tk.owner);
    return { sdt, id, tk: kyTokenKhach(id), pin, ip: ipMoi() };
  };
  let soKhoa = 0;
  const khoaMoi = () => 'khoa-km2-' + String(++soKhoa).padStart(8, '0') + '-' + ngauNhien().slice(0, 6);
  const baoPhi = (kh, than = { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' }, ip = kh.ip) => goi('POST', '/kh/giao/bao-phi', than, kh.tk, ip);
  const NHAN = { ten: 'Chị Nhận', sdt: '0988000111', ghi_chu: 'Tầng 3' };
  const gioGiao = (ma, them = {}, giao = {}) => ({ mon: [{ ma: MA, so_luong: 1 }], cach_nhan: 'giao', giao: { ma_bao_phi: ma, ...NHAN, ...giao }, ...them });
  const gioQuan = (them = {}) => ({ mon: [{ ma: MA, so_luong: 1 }], cach_nhan: 'tai_quan', ...them });
  const baoGia = (kh, than) => goi('POST', '/kh/gio/bao-gia', than, kh.tk, kh.ip);
  const datDon = async (kh, than, cach = 'vi', them = {}) => {
    let tong = them.tong_da_xem;
    if (tong === undefined) tong = (await baoGia(kh, than)).j.tong;
    return goi('POST', '/kh/don', { ...than, khoa_gui: khoaMoi(), cach_tra: cach, tong_da_xem: tong, ...(cach !== 'qr' ? { pin: kh.pin } : {}), ...them }, kh.tk, kh.ip);
  };
  const phienCua = async (maDon) => db.queryOne('SELECT p.* FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id WHERE a.ma = ?', [maDon]).catch(() => null);
  const chuyenCuaDon = async (maDon) => db.queryOne(`SELECT c.* FROM pos_giao_chuyen c JOIN pos_phien_thanh_toan p ON p.order_id = c.order_id
    JOIN pos_don_app a ON a.phien_id = p.id WHERE a.ma = ?`, [maDon]).catch(() => null);
  let soRef = 0;
  const webhook = (p) => {
    const data = { orderCode: p.ma_payos, amount: p.con_lai, description: p.noi_dung || 'x', accountNumber: '12345678', reference: 'REF' + (++soRef),
      transactionDateTime: getNow().replace('T', ' '), currency: 'VND', paymentLinkId: 'pl_' + p.ma_payos, code: '00', desc: 'success',
      counterAccountBankId: '', counterAccountName: null };
    return goi('POST', '/payos/webhook', { code: '00', desc: 'success', success: true, data, signature: hmac(chuoiKy(data)) });
  };
  const hhmm = (phut) => new Date(Date.parse(getNow() + 'Z') + phut * 60000).toISOString().slice(11, 16);
  // Một đơn App giao trả ví đủ (đường hợp lệ) → { r, ma (mã đơn App), bp (mã báo phí), oid }.
  const donGiaoVi = async (kh) => {
    const bp = (await baoPhi(kh)).j.ma_bao_phi;
    const r = await datDon(kh, gioGiao(bp));
    const p = r.j.ma_don ? await phienCua(r.j.ma_don) : null;
    return { r, ma: r.j.ma_don, bp, oid: p?.order_id ?? null };
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A6] GET /kh/giao/cai-dat — App biết giao có mở không, km, giờ, câu "không hoàn" (không token)');
  await chay('A6', async () => {
    const r = await goi('GET', '/kh/giao/cai-dat');
    k('A6a đã cài Ahamove + điểm lấy → 200 mo: true, dang_nhan: true, km_toi_da 10 (mặc định), gio_nhan "", goi_y false, chu_khong_hoan = câu chủ quán giữ',
      la(r, 200) && r.j.mo === true && r.j.dang_nhan === true && r.j.km_toi_da === 10 && r.j.gio_nhan === '' && r.j.goi_y === false
      && r.j.chu_khong_hoan === CAU_KHONG_HOAN, moTa(r) + ' ' + r.tho.slice(0, 200));
    datGoiY(true);
    const rGy = await goi('GET', '/kh/giao/cai-dat');
    datGoiY(false);
    k('A6a2 (DIA-CHI-HN-1) dù đặt hai biến gợi ý → cai-dat vẫn goi_y: false (cách gợi ý đã bỏ)', la(rGy, 200) && rGy.j.goi_y === false, moTa(rGy) + ' ' + rGy.tho.slice(0, 200));
    k('A6b danh sách TRẮNG: đúng 6 trường + success', la(r, 200) && J(Object.keys(r.j).sort()) === J(['chu_khong_hoan', 'dang_nhan', 'gio_nhan', 'goi_y', 'km_toi_da', 'mo', 'success']), J(Object.keys(r.j)));
    datAhamove(false);
    const r2 = await goi('GET', '/kh/giao/cai-dat');
    datAhamove(true);
    k('A6c chưa cài Ahamove → mo: false', la(r2, 200) && r2.j.mo === false, moTa(r2));
    await datCaiDat('giao_gio_nhan', `${hhmm(60)}-${hhmm(120)}`);
    const r3 = await goi('GET', '/kh/giao/cai-dat');
    await datCaiDat('giao_gio_nhan', '');
    k('A6d ngoài giờ nhận giao → dang_nhan: false, gio_nhan = khung đã cài', la(r3, 200) && r3.j.dang_nhan === false && r3.j.gio_nhan === `${hhmm(60)}-${hhmm(120)}`, moTa(r3));
    const s1 = await goi('PUT', '/pos/settings', { settings: { giao_chu_khong_hoan: 'Quán không hoàn tiền khi giao lỗi do người nhận.' } }, tk.owner);
    const r4 = await goi('GET', '/kh/giao/cai-dat');
    const s2 = await goi('PUT', '/pos/settings', { settings: { giao_chu_khong_hoan: 'x'.repeat(301) } }, tk.owner);
    const s3 = await goi('PUT', '/pos/settings', { settings: { giao_chu_khong_hoan: 'y'.repeat(300) } }, tk.owner);
    k('A6e Cài đặt nhận giao_chu_khong_hoan (≤ 300 ký tự) → App đọc câu mới; 301 ký tự → 400; đúng 300 → 200', la(s1, 200) && r4.j.chu_khong_hoan === 'Quán không hoàn tiền khi giao lỗi do người nhận.'
      && s2.status === 400 && la(s3, 200), `${moTa(s1)} · ${r4.j.chu_khong_hoan} · ${moTa(s2)} · ${moTa(s3)}`);
    await db.run("DELETE FROM pos_settings WHERE key = 'giao_chu_khong_hoan'");
  });

  muc('[A1] GET /kh/giao/dia-chi — gợi ý Ahamove qua ĐÚNG goiY của quầy; trần lượt theo khách + IP');
  await chay('A1', async () => {
    const kh = await khach();
    datGoiY(true);
    const r = await goi('GET', '/kh/giao/dia-chi?q=' + encodeURIComponent('Số 1'), undefined, kh.tk, kh.ip);
    k('A1a (DIA-CHI-HN-1 lật ca) dù đặt hai biến gợi ý → 200 goi_y: false, data: [] (cách gợi ý đã bỏ; cửa giữ cho App cũ)', la(r, 200) && r.j.goi_y === false && J(r.j.data) === '[]'
      && J(Object.keys(r.j).sort()) === J(['data', 'goi_y', 'success']), moTa(r) + ' ' + r.tho.slice(0, 160));
    datGoiY(false);
    const r2 = await goi('GET', '/kh/giao/dia-chi?q=abc', undefined, kh.tk, kh.ip);
    k('A1b không đặt biến gợi ý → 200 goi_y: false, data: [] (App cho gõ chữ)', la(r2, 200) && r2.j.goi_y === false && J(r2.j.data) === '[]', moTa(r2) + ' ' + r2.tho.slice(0, 120));
    const r3 = await goi('GET', '/kh/giao/dia-chi?q=abc');
    k('A1c không token → 401', r3.status === 401, moTa(r3));
    const k2 = await khach(0, null);
    let cuoi = null, truoc = null;
    for (let i = 1; i <= TRAN.GOI_Y_KHACH + 1; i++) { const x = await goi('GET', '/kh/giao/dia-chi?q=ab', undefined, k2.tk, k2.ip); if (i === TRAN.GOI_Y_KHACH) truoc = x; cuoi = x; }
    k(`A1d trần khách: lượt ${TRAN.GOI_Y_KHACH} → 200, lượt ${TRAN.GOI_Y_KHACH + 1} → 429 QUA_NHIEU_LAN`, la(truoc, 200) && la(cuoi, 429, 'QUA_NHIEU_LAN'), `${moTa(truoc)} · ${moTa(cuoi)}`);
    const ip = ipMoi(), ds = [];
    for (let i = 0; i < TRAN.GOI_Y_IP / TRAN.GOI_Y_KHACH; i++) ds.push(await khach(0, null));
    let hongIp = 0;
    for (const x of ds) for (let i = 0; i < TRAN.GOI_Y_KHACH; i++) if ((await goi('GET', '/kh/giao/dia-chi?q=ab', undefined, x.tk, ip)).status !== 200) hongIp++;
    const thua = await goi('GET', '/kh/giao/dia-chi?q=ab', undefined, (await khach(0, null)).tk, ip);
    k(`A1e trần IP: ${TRAN.GOI_Y_IP} lượt của nhiều khách cùng IP → 200, lượt ${TRAN.GOI_Y_IP + 1} (khách mới) → 429`, hongIp === 0 && la(thua, 429, 'QUA_NHIEU_LAN'), `${hongIp} hỏng · ${moTa(thua)}`);
  });

  muc('[A2] POST /kh/giao/bao-phi — taoBaoPhi của quầy, người = app_kh:<id>, gắn khach_id; lỗi CÙNG mã quầy; trần lượt');
  await chay('A2', async () => {
    const kh = await khach();
    const r = await baoPhi(kh, { dia_chi: 'Số 1 Ngõ Gần, Hà Nội', loai_xe: 'HAN-EXPRESS', phi: 1, lat: 1 });
    const dong = r.j.ma_bao_phi ? await db.queryOne('SELECT * FROM pos_giao_bao_phi WHERE ma = ?', [r.j.ma_bao_phi]) : null;
    k('A2a 200: phi = phí Ahamove báo (25.000), km 3, het_han, dia_chi, dia_chi_ahamove, can_xac_nhan, toa_do (GIAO-TOA-DO-1), giam_ma_ahamove (GIAO-MA-1) — đúng 9 trường + success, KHÔNG lat / lng / loai_xe',
      la(r, 200) && r.j.phi === PHI && r.j.km === 3 && typeof r.j.het_han === 'string' && r.j.dia_chi === 'Số 1 Ngõ Gần, Hà Nội'
      && J(Object.keys(r.j).sort()) === J(['can_xac_nhan', 'dia_chi', 'dia_chi_ahamove', 'giam_ma_ahamove', 'het_han', 'km', 'ma_bao_phi', 'phi', 'success', 'toa_do']), moTa(r) + ' ' + r.tho.slice(0, 200));
    k('A2b dòng báo phí: khach_id = khách token, nguoi_tao = app_kh:<id>, loai_xe theo Cài đặt (thân gửi HAN-EXPRESS bị bỏ qua), phí 25.000',
      !!dong && Number(dong.khach_id) === kh.id && dong.nguoi_tao === `app_kh:${kh.id}` && dong.loai_xe === 'HAN-BIKE' && dong.phi === PHI, J(dong));
    const vuot = await baoPhi(kh, { dia_chi: 'Số 9 Đường Xa, Hà Nội' });
    k('A2c vượt km tối đa → 400 QUA_KHOANG_CACH (cùng mã quầy)', la(vuot, 400, 'QUA_KHOANG_CACH'), moTa(vuot));
    await datCaiDat('giao_gio_nhan', `${hhmm(60)}-${hhmm(120)}`);
    const ngoai = await baoPhi(kh);
    await datCaiDat('giao_gio_nhan', '');
    k('A2d ngoài giờ nhận giao → 400 NGOAI_GIO_GIAO', la(ngoai, 400, 'NGOAI_GIO_GIAO'), moTa(ngoai));
    const truoc0 = await so('SELECT COUNT(*) AS n FROM pos_giao_bao_phi');
    A.phi = 0;
    const p0 = await baoPhi(kh);
    A.phi = PHI;
    k('A2e Ahamove báo 0đ → 502 AHAMOVE_PHI_0, không lưu báo phí (GIAO-4 giữ nguyên)', la(p0, 502, 'AHAMOVE_PHI_0') && await so('SELECT COUNT(*) AS n FROM pos_giao_bao_phi') === truoc0, moTa(p0));
    A.hong = 'bao_phi';
    const ph = await baoPhi(kh);
    A.hong = null;
    k('A2f Ahamove lỗi → 502 AHAMOVE_LOI, câu trả không lộ lời Ahamove', la(ph, 502, 'AHAMOVE_LOI') && !ph.tho.includes('loi"'), moTa(ph));
    datAhamove(false);
    const chua = await baoPhi(kh);
    datAhamove(true);
    k('A2g chưa cài Ahamove → 503 AHAMOVE_CHUA_CAI', la(chua, 503, 'AHAMOVE_CHUA_CAI'), moTa(chua));
    const kt = await goi('POST', '/kh/giao/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' });
    k('A2h không token → 401', kt.status === 401, moTa(kt));
    // Trần khách: khách mới, IP riêng. Trần đếm cả lượt hỏng (giữ lượt TRƯỚC khi gọi Ahamove).
    const k2 = await khach(0, null);
    let truoc = null, cuoi = null;
    const goiTruoc = A.baoPhi;
    for (let i = 1; i <= TRAN.BAO_PHI_KHACH + 1; i++) { const x = await baoPhi(k2); if (i === TRAN.BAO_PHI_KHACH) truoc = x; cuoi = x; }
    k(`A2i trần khách: lượt ${TRAN.BAO_PHI_KHACH} → 200, lượt ${TRAN.BAO_PHI_KHACH + 1} → 429 và KHÔNG gọi Ahamove`, la(truoc, 200) && la(cuoi, 429, 'QUA_NHIEU_LAN')
      && A.baoPhi - goiTruoc === TRAN.BAO_PHI_KHACH, `${moTa(truoc)} · ${moTa(cuoi)} · gọi ${A.baoPhi - goiTruoc}`);
    const ip = ipMoi(), ds = [];
    for (let i = 0; i < TRAN.BAO_PHI_IP / 15; i++) ds.push(await khach(0, null));
    let hongIp = 0;
    for (const x of ds) for (let i = 0; i < 15; i++) if ((await baoPhi(x, undefined, ip)).status !== 200) hongIp++;
    const thua = await baoPhi(await khach(0, null), undefined, ip);
    k(`A2j trần IP: ${TRAN.BAO_PHI_IP} lượt nhiều khách cùng IP → 200, lượt ${TRAN.BAO_PHI_IP + 1} → 429`, hongIp === 0 && la(thua, 429, 'QUA_NHIEU_LAN'), `${hongIp} hỏng · ${moTa(thua)}`);
  });

  muc('[A4] giỏ giao — phí từ báo phí máy chủ, tổng = món + phí, không thu hộ, giảm không đụng phí giao');
  let donVi = null, khVi = null;
  await chay('A4', async () => {
    const kh = await khach(1000000);
    khVi = kh;
    const bp = (await baoPhi(kh)).j.ma_bao_phi;
    const b1 = await baoGia(kh, gioGiao(bp));
    k('A4a báo giá giao: tam_tinh 30.000, phi_giao 25.000, tong 55.000', la(b1, 200) && b1.j.tam_tinh === GIA_MON && b1.j.phi_giao === PHI && b1.j.tong === GIA_MON + PHI, moTa(b1) + ' ' + b1.tho.slice(0, 200));
    const b2 = await baoGia(kh, gioGiao(bp, { phi_giao: 1, shipping_fee: 1 }, { phi: 0 }));
    k('A4b App gửi phi_giao 1 / shipping_fee 1 / giao.phi 0 → vẫn phí báo 25.000, tong 55.000', la(b2, 200) && b2.j.phi_giao === PHI && b2.j.tong === GIA_MON + PHI, moTa(b2) + ' ' + b2.tho.slice(0, 120));
    const tm = await datDon(kh, gioGiao(bp), 'tien_mat');
    const kn = await datDon(kh, gioGiao(bp), 'khi_nhan');
    k('A4c cach_tra ngoài qr / vi / vi_qr (tien_mat, khi_nhan — "trả khi nhận") → 400 YEU_CAU_KHONG_HOP_LE (không thu hộ)', la(tm, 400, 'YEU_CAU_KHONG_HOP_LE') && la(kn, 400, 'YEU_CAU_KHONG_HOP_LE'), `${moTa(tm)} · ${moTa(kn)}`);
    const thieu = await baoGia(kh, gioGiao(bp, {}, { ten: '  ' }));
    const thieuSdt = await baoGia(kh, gioGiao(bp, {}, { sdt: '12345' }));
    k('A4d thiếu tên / SĐT người nhận sai → 400 GIAO_THIEU_NGUOI_NHAN (cả ở báo giá)', la(thieu, 400, 'GIAO_THIEU_NGUOI_NHAN') && la(thieuSdt, 400, 'GIAO_THIEU_NGUOI_NHAN'), `${moTa(thieu)} · ${moTa(thieuSdt)}`);
    const khongGiao = await baoGia(kh, { mon: [{ ma: MA, so_luong: 1 }], cach_nhan: 'giao' });
    k('A4e cach_nhan giao mà không có khối giao → 400 YEU_CAU_KHONG_HOP_LE', la(khongGiao, 400, 'YEU_CAU_KHONG_HOP_LE'), moTa(khongGiao));
    const truocVi = await soDu(kh.sdt);
    const d = await datDon(kh, gioGiao(bp, { phi_giao: 1 }, { phi: 1 }));
    const p = d.j.ma_don ? await phienCua(d.j.ma_don) : null;
    const o = p?.order_id ? await db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [p.order_id]) : null;
    const c = await chuyenCuaDon(d.j.ma_don);
    k('A4f đặt đơn giao trả ví: 200 da_tra; đơn thật shipping_fee 25.000, total 55.000; ví trừ đúng 55.000', la(d, 200) && d.j.tien_trinh === 'da_tra'
      && o && Number(o.shipping_fee) === PHI && Number(o.total) === GIA_MON + PHI && truocVi - await soDu(kh.sdt) === GIA_MON + PHI, `${moTa(d)} · ${J(o && { s: o.shipping_fee, t: o.total })}`);
    k('A4g chuyến giao: trang_thai moi (đơn App), nhan_luc NULL, người nhận + ghi chú App gửi, phi_khach 25.000', !!c && c.trang_thai === 'moi' && c.nhan_luc == null
      && c.ten_nhan === NHAN.ten && c.sdt_nhan === NHAN.sdt && c.ghi_chu === NHAN.ghi_chu && c.phi_khach === PHI && c.ma_bao_phi === bp, J(c));
    donVi = { ma: d.j.ma_don, oid: p?.order_id, bp };
    // mã giảm % + hạng: chỉ giảm món, phí giao nguyên 25.000
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('KM2PT10', 'percent', 10, 0, 0, 1)");
    const bp2 = (await baoPhi(kh)).j.ma_bao_phi;
    const g = await baoGia(kh, gioGiao(bp2, { ma_giam: 'KM2PT10' }));
    k('A4h mã giảm 10%: giảm 3.000 (chỉ tiền món), phi_giao 25.000, tong 52.000', la(g, 200) && g.j.phi_giao === PHI && g.j.tong === 52000
      && (g.j.giam || []).find((x) => x.loai === 'ma_giam')?.so_tien === 3000, moTa(g) + ' ' + J(g.j.giam) + ' ' + g.j.tong);
    const hang = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active)
      VALUES ('Vàng KM2', 1000, 10, 10, 9, 1)`)).lastInsertRowid);
    const kh2 = await khach(0, null);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng KM2', 1000, NULL, ?, datetime('now', '+7 hours', '+300 days'))`, [kh2.sdt, hang, getNow()]);
    const bp3 = (await baoPhi(kh2)).j.ma_bao_phi;
    const h = await baoGia(kh2, gioGiao(bp3));
    k('A4i khách hạng 10%: giảm hạng 3.000 (chỉ tiền món), phi_giao 25.000, tong 52.000', la(h, 200) && h.j.phi_giao === PHI && h.j.tong === 52000
      && (h.j.giam || []).find((x) => x.loai === 'hang')?.so_tien === 3000, moTa(h) + ' ' + J(h.j.giam) + ' ' + h.j.tong);
    // voucher ship (VOUCHER-2): giảm dòng phí giao; phi_giao in phí GỐC, giam[] có voucher_ship
    const vc = require(path.join(GOC, 'server', 'utils', 'voucherCode.js'));
    const tx = await db.beginTransaction();
    let maVc;
    try { maVc = (await vc.phatVoucher(tx, { ten: 'Ship KM2', kieu: 'ship_tien', gia_tri: 10000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30, chinh_chu: 0, id: null }, kh.sdt, 'tay', {})).code; await tx.commit(); } catch (e) { await tx.rollback(); throw e; }
    const bp4 = (await baoPhi(kh)).j.ma_bao_phi;
    const v = await baoGia(kh, gioGiao(bp4, { vouchers: [maVc] }));
    k('A4j voucher ship 10.000: phi_giao 25.000 (gốc), giam[] voucher_ship 10.000, tong 45.000', la(v, 200) && v.j.phi_giao === PHI && v.j.tong === 45000
      && (v.j.giam || []).find((x) => x.loai === 'voucher_ship')?.so_tien === 10000, moTa(v) + ' ' + J(v.j.giam) + ' ' + v.j.tong);
    const vd = await datDon(kh, gioGiao(bp4, { vouchers: [maVc] }));
    const vo = vd.j.ma_don ? await db.queryOne('SELECT o.* FROM pos_orders o JOIN pos_phien_thanh_toan p ON p.order_id = o.id JOIN pos_don_app a ON a.phien_id = p.id WHERE a.ma = ?', [vd.j.ma_don]) : null;
    const vc2 = await chuyenCuaDon(vd.j.ma_don);
    k('A4k đặt đơn voucher ship: shipping_fee 15.000 (phần khách trả), giam_ship 10.000, total 45.000, chuyến phi_khach 15.000', la(vd, 200) && Number(vo?.shipping_fee) === 15000
      && Number(vo?.giam_ship) === 10000 && Number(vo?.total) === 45000 && vc2?.phi_khach === 15000, `${moTa(vd)} · ${J(vo && { s: vo.shipping_fee, g: vo.giam_ship, t: vo.total })}`);
    // Soát vòng 2 (lỗi 3): báo phí MỚI, sạch — bp4 đã bị đơn A4k dùng (đột biến sẽ đỏ oan vì BAO_PHI_DA_DUNG chứ không vì giỏ chỉ thẻ)
    const bp5 = (await baoPhi(kh)).j.ma_bao_phi;
    // Soát vòng 3 (lỗi 1): hạng phải có gói 3 tháng ĐANG BÁN — không thì orders.js (goiBanDuoc) chặn trước, ca không bao giờ chạm nhánh nguy hiểm
    await db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', 1000, 'bat', json('true'))) WHERE id = ?", [hang]);
    const the = await baoGia(kh, { mon: [{ loai: 'the', hang_id: hang, so_thang: 3 }], cach_nhan: 'giao', giao: { ma_bao_phi: bp5, ...NHAN } });
    k('A4l giỏ không có món pha (chỉ thẻ) mà chọn giao → 400 YEU_CAU_KHONG_HOP_LE', la(the, 400, 'YEU_CAU_KHONG_HOP_LE'), moTa(the));
  });

  muc('[A3] báo phí GẮN khách tạo nó — một báo phí một đơn; hết hạn báo rõ');
  await chay('A3', async () => {
    const khA = await khach(500000), khB = await khach(500000);
    const bpA = (await baoPhi(khA)).j.ma_bao_phi;
    const truoc = await chup();
    const g = await baoGia(khB, gioGiao(bpA));
    const d = await datDon(khB, gioGiao(bpA), 'vi', { tong_da_xem: GIA_MON + PHI });
    k('A3a khách B dùng báo phí của khách A → 400 BAO_PHI_KHONG_HOP_LE ở CẢ báo giá lẫn đặt đơn; không phiên / dòng đơn App / đơn / chuyến nào',
      la(g, 400, 'BAO_PHI_KHONG_HOP_LE') && la(d, 400, 'BAO_PHI_KHONG_HOP_LE') && await chup() === truoc, `${moTa(g)} · ${moTa(d)} · ${truoc} → ${await chup()}`);
    const quay = await goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' }, tk.staff);
    const gq = await baoGia(khA, gioGiao(quay.j.ma_bao_phi));
    k('A3b báo phí của QUẦY → 400 BAO_PHI_KHONG_HOP_LE (cùng câu "không có" — không lộ báo phí tồn tại)', la(quay, 200) && la(gq, 400, 'BAO_PHI_KHONG_HOP_LE'), `${moTa(quay)} · ${moTa(gq)}`);
    const gk = await baoGia(khA, gioGiao('khongcoma0000000000000000000000'));
    k('A3c mã báo phí không có → cùng 400 BAO_PHI_KHONG_HOP_LE, cùng câu với A3a', la(gk, 400, 'BAO_PHI_KHONG_HOP_LE') && gk.j.error === g.j.error, `${moTa(gk)} · ${gk.j.error} | ${g.j.error}`);
    const bpH = (await baoPhi(khA)).j.ma_bao_phi;
    await lui('pos_giao_bao_phi', 'het_han', 'ma = ?', [bpH], 31 * 60);
    const h = await baoGia(khA, gioGiao(bpH));
    k('A3d báo phí quá hạn → 400 BAO_PHI_HET_HAN (App báo phí lại)', la(h, 400, 'BAO_PHI_HET_HAN'), moTa(h));
    // dùng lại báo phí đã có đơn
    const dv = await donGiaoVi(khA);
    const lai = await datDon(khA, gioGiao(dv.bp), 'vi', { tong_da_xem: GIA_MON + PHI });
    const laiG = await baoGia(khA, gioGiao(dv.bp));
    k('A3e báo phí đã có đơn → 400 BAO_PHI_DA_DUNG (đặt đơn + báo giá)', la(dv.r, 200) && la(lai, 400, 'BAO_PHI_DA_DUNG') && la(laiG, 400, 'BAO_PHI_DA_DUNG'), `${moTa(dv.r)} · ${moTa(lai)} · ${moTa(laiG)}`);
    // hai đơn CÙNG LÚC cùng báo phí, khoá gửi khác — rào ở câu kiểm báo phí đang bị giữ: cả hai cùng qua kiểm rồi cùng INSERT
    const bpC = (await baoPhi(khA)).j.ma_bao_phi;
    const tong = (await baoGia(khA, gioGiao(bpC))).j.tong;
    const phienTruoc = await so('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    rao = { mau: /FROM pos_don_app WHERE ma_bao_phi = \?/, cho: [] };
    const [x1, x2] = await Promise.all([datDon(khA, gioGiao(bpC), 'qr', { tong_da_xem: tong }), datDon(khA, gioGiao(bpC), 'qr', { tong_da_xem: tong })]);
    rao = null;
    const ok = [x1, x2].filter((x) => la(x, 200)), thua = [x1, x2].filter((x) => la(x, 400, 'BAO_PHI_DA_DUNG'));
    k('A3f hai POST /don cùng lúc cùng báo phí (khoá gửi khác) → đúng 1 đơn (200), cái kia 400 BAO_PHI_DA_DUNG (KHÔNG 503 DANG_XU_LY); đúng 1 phiên mới',
      ok.length === 1 && thua.length === 1 && await so('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan') - phienTruoc === 1
      && await so('SELECT COUNT(*) AS n FROM pos_don_app WHERE ma_bao_phi = ?', [bpC]) === 1, `${moTa(x1)} · ${moTa(x2)}`);
    // cùng khoá gửi hai lần cùng lúc → vẫn DANG_XU_LY như cũ (luật KH-MUA-1 không đổi)
    const bpK = (await baoPhi(khA)).j.ma_bao_phi;
    const khoa = khoaMoi();
    const than = { ...gioGiao(bpK), khoa_gui: khoa, cach_tra: 'qr', tong_da_xem: GIA_MON + PHI };
    rao = { mau: /FROM pos_don_app WHERE ma_bao_phi = \?/, cho: [] };
    const [y1, y2] = await Promise.all([goi('POST', '/kh/don', than, khA.tk, khA.ip), goi('POST', '/kh/don', than, khA.tk, khA.ip)]);
    rao = null;
    k('A3g cùng khoá gửi hai lần cùng lúc → một 200, một 503 DANG_XU_LY (không phải BAO_PHI_DA_DUNG)', [y1, y2].filter((x) => la(x, 200)).length === 1
      && [y1, y2].filter((x) => la(x, 503, 'DANG_XU_LY')).length === 1, `${moTa(y1)} · ${moTa(y2)}`);
    // phiên QR hết hạn chưa trả → đặt lại cùng báo phí → BAO_PHI_DA_DUNG (báo phí vẫn bị dòng đơn App giữ)
    const bpE = (await baoPhi(khA)).j.ma_bao_phi;
    const e1 = await datDon(khA, gioGiao(bpE), 'qr');
    await lui('pos_phien_thanh_toan', 'het_han', 'id = ?', [(await phienCua(e1.j.ma_don))?.id], 11 * 60);
    const e2 = await datDon(khA, gioGiao(bpE), 'qr', { tong_da_xem: GIA_MON + PHI });
    const e3 = await baoGia(khA, gioGiao(bpE));
    k('A3h phiên QR hết hạn chưa trả → đặt lại cùng báo phí → 400 BAO_PHI_DA_DUNG; báo giá với báo phí đó cũng BAO_PHI_DA_DUNG (báo sớm, trước khi đặt)',
      la(e1, 200) && la(e2, 400, 'BAO_PHI_DA_DUNG') && la(e3, 400, 'BAO_PHI_DA_DUNG'), `${moTa(e1)} · ${moTa(e2)} · ${moTa(e3)}`);
    // Soát vòng 1 (lỗi 1): lưới thứ hai của KH-MUA-1 (cùng giỏ, khoá gửi MỚI, đơn trước còn cho_tra, trong 10 giây → đơn trước, trung: true) phải
    // chạy cả với giỏ giao — kiemBaoPhi không được che nó (App bấm đúp sinh khoá mới).
    const khT = await khach();   // khách riêng: trần 10 lần đặt / 10 phút của KH-MUA-1 (giuLuotDat) không dính các ca trên
    const bpT = (await baoPhi(khT)).j.ma_bao_phi;
    const t1 = await datDon(khT, gioGiao(bpT), 'qr');
    const phienT = await so('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    const t2 = await datDon(khT, gioGiao(bpT), 'qr', { tong_da_xem: GIA_MON + PHI });
    k('A3k giỏ giao gửi lại với khoá MỚI trong 10 giây, đơn trước còn cho_tra → 200 đơn trước (trung: true, cùng ma_don), không phiên mới',
      la(t1, 200) && la(t2, 200) && t2.j.trung === true && t2.j.ma_don === t1.j.ma_don && await so('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan') === phienT,
      `${moTa(t1)} · ${moTa(t2)} · trung ${t2.j.trung}`);
    // Soát vòng 2 (lỗi 4): vế `bam` của phép bỏ qua — cùng khách nhưng giỏ KHÁC (đổi ghi chú) mà báo phí đang bị đơn trước giữ → kiemBaoPhi báo
    // BAO_PHI_DA_DUNG NGAY (trước GIA_DA_DOI) — không phải chỉ nhờ khoá UNIQUE ở sau.
    const t3 = await datDon(khT, { ...gioGiao(bpT), mon: [{ ma: MA, so_luong: 1, ghi_chu: 'ít đá' }] }, 'qr', { tong_da_xem: 1 });
    k('A3l cùng khách, giỏ KHÁC, báo phí đang bị giữ → 400 BAO_PHI_DA_DUNG ngay (không đi tiếp tới GIA_DA_DOI)', la(t3, 400, 'BAO_PHI_DA_DUNG'), moTa(t3));
    // QR về đúng hạn → đơn + chuyến; QR về SAU hết hạn → tiền vào ví, KHÔNG đơn, KHÔNG chuyến
    const bpQ = (await baoPhi(khA)).j.ma_bao_phi;
    const q1 = await datDon(khA, gioGiao(bpQ), 'qr');
    const pq = await phienCua(q1.j.ma_don);
    const w1 = await webhook(pq);
    const cq = await chuyenCuaDon(q1.j.ma_don);
    k('A3i QR về đủ đúng hạn → đơn thật shipping_fee 25.000 + chuyến moi', la(q1, 200) && la(w1, 200) && cq?.trang_thai === 'moi' && cq.phi_khach === PHI, `${moTa(q1)} · ${moTa(w1)} · ${J(cq)}`);
    const bpM = (await baoPhi(khA)).j.ma_bao_phi;
    const m1 = await datDon(khA, gioGiao(bpM), 'qr');
    const pm = await phienCua(m1.j.ma_don);
    await lui('pos_phien_thanh_toan', 'het_han', 'id = ?', [pm.id], 11 * 60);
    const viTruoc = await soDu(khA.sdt);
    await webhook(pm);
    const pm2 = await phienCua(m1.j.ma_don);
    k('A3j QR về SAU khi phiên hết hạn → không đơn, không chuyến, tiền vào ví, báo phí vẫn bị dòng đơn App giữ', !pm2?.order_id
      && await so('SELECT COUNT(*) AS n FROM pos_giao_chuyen WHERE ma_bao_phi = ?', [bpM]) === 0 && await soDu(khA.sdt) - viTruoc === pm.con_lai
      && await so('SELECT COUNT(*) AS n FROM pos_don_app WHERE ma_bao_phi = ?', [bpM]) === 1, `${J(pm2 && { o: pm2.order_id, tt: pm2.trang_thai })} · ví +${await soDu(khA.sdt) - viTruoc}`);
  });

  muc('[A5] theo dõi đơn — khối giao chỉ cho đơn của chính khách, danh sách TRẮNG, bảng trạng thái');
  await chay('A5', async () => {
    const kh = khVi, khB = await khach();
    const r = await goi('GET', '/kh/don/' + donVi.ma, undefined, kh.tk, kh.ip);
    const g = r.j.don?.giao;
    k('A5a /don/:ma: cach_nhan giao; giao { trang_thai cho_quan_nhan, dia_chi, phi 25.000, tai_xe null, cap_nhat_luc, nguoi_nhan, sdt_nhan_che (KH-THEM-TT-1 v67, LUAT §6.7) } — đúng 7 trường',
      la(r, 200) && r.j.don.cach_nhan === 'giao' && g?.trang_thai === 'cho_quan_nhan' && g.dia_chi === 'Số 1 Ngõ Gần, Hà Nội' && g.phi === PHI && g.tai_xe === null
      && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(g.cap_nhat_luc || '') && J(Object.keys(g).sort()) === J(['cap_nhat_luc', 'dia_chi', 'nguoi_nhan', 'phi', 'sdt_nhan_che', 'tai_xe', 'trang_thai']), moTa(r) + ' ' + J(g));
    k('A5b câu trả không lộ lat / lng / phi_that / chenh / phi_huy / ma_ahamove', la(r, 200) && !/"(lat|lng|phi_that|chenh|phi_huy|ma_ahamove)"/.test(r.tho), r.tho.slice(0, 80));
    const bang = [['moi', 'cho_quan_nhan', false], ['dang_pha', 'dang_pha', false], ['dang_goi', 'dang_pha', false], ['chuyen_huy', 'dang_pha', false],
      ['tim_xe', 'tim_tai_xe', false], ['doi_tai_xe', 'co_tai_xe', true], ['dang_giao', 'dang_giao', true], ['xong', 'da_giao', true],
      ['giao_loi', 'giao_loi', true], ['da_dong', 'giao_loi', true], ['huy', 'da_huy', false]];
    await db.run("UPDATE pos_giao_chuyen SET tai_xe_ten = 'Anh Xế', tai_xe_sdt = '0977000222', tai_xe_bien_so = '29A-12345', lat = 21.5, lng = 105.5, phi_that = 31000, chenh = 6000 WHERE order_id = ?", [donVi.oid]);
    const sai = [];
    for (const [cu, moi, coTx] of bang) {
      await db.run('UPDATE pos_giao_chuyen SET trang_thai = ? WHERE order_id = ?', [cu, donVi.oid]);
      const x = (await goi('GET', '/kh/don/' + donVi.ma, undefined, kh.tk, kh.ip)).j.don?.giao;
      const txOk = coTx ? J(x?.tai_xe) === J({ ten: 'Anh Xế', sdt: '0977000222', bien_so: '29A-12345' }) : x?.tai_xe === null;
      if (x?.trang_thai !== moi || !txOk) sai.push(`${cu}→${x?.trang_thai}/${J(x?.tai_xe)}`);
    }
    k('A5c bảng đổi trạng thái 11 dòng (kế hoạch mục 2 P4) + tai_xe chỉ từ lúc có tài xế', sai.length === 0, sai.join(' · '));
    await db.run("UPDATE pos_giao_chuyen SET trang_thai = 'moi' WHERE order_id = ?", [donVi.oid]);
    const lo = await goi('GET', '/kh/don/' + donVi.ma, undefined, kh.tk, kh.ip);
    k('A5d chuyến có lat / lng / phí thật → câu trả vẫn không có', la(lo, 200) && !/"(lat|lng|phi_that|chenh)"/.test(lo.tho) && !lo.tho.includes('31000'), lo.tho.slice(0, 60));
    const bB = await goi('GET', '/kh/don/' + donVi.ma, undefined, khB.tk, khB.ip);
    k('A5e khách B đọc đơn giao của khách A → 404 KHONG_THAY_DON', la(bB, 404, 'KHONG_THAY_DON'), moTa(bB));
    const ds = await goi('GET', '/kh/don', undefined, kh.tk, kh.ip);
    const dong = (ds.j.data || []).find((x) => x.ma === donVi.ma);
    k('A5f GET /don: đơn giao có cùng khối giao', la(ds, 200) && dong?.giao?.trang_thai === 'cho_quan_nhan' && dong.giao.phi === PHI, J(dong?.giao));
    const q = await datDon(kh, gioQuan());
    const dq = await goi('GET', '/kh/don/' + q.j.ma_don, undefined, kh.tk, kh.ip);
    k('A5g đơn nhận tại quán → giao: null, cach_nhan tai_quan', la(dq, 200) && dq.j.don.giao === null && dq.j.don.cach_nhan === 'tai_quan', moTa(dq) + ' ' + J(dq.j.don?.giao));
    const bpU = (await baoPhi(kh)).j.ma_bao_phi;
    const u = await datDon(kh, gioGiao(bpU), 'qr');
    const du = await goi('GET', '/kh/don/' + u.j.ma_don, undefined, kh.tk, kh.ip);
    k('A5h đơn giao CHƯA trả: cach_nhan giao, giao { trang_thai cho_tra, dia_chi, phi 25.000, tai_xe null }', la(du, 200) && du.j.don.cach_nhan === 'giao'
      && du.j.don.giao?.trang_thai === 'cho_tra' && du.j.don.giao.phi === PHI && du.j.don.giao.dia_chi === 'Số 1 Ngõ Gần, Hà Nội' && du.j.don.giao.tai_xe === null, moTa(du) + ' ' + J(du.j.don?.giao));
  });

  muc('[B1] quầy — đơn App giao ở cột Mới, nhãn App; "Nhận đơn" (Giao hàng) = "Đang làm" (Đơn App) — chủ quán Q1 Cách 1');
  await chay('B1', async () => {
    const ds = await goi('GET', '/pos/giao-hang', undefined, tk.staff);
    const the = (ds.j.chuyen || []).find((c) => c.order_id === donVi.oid);
    k('B1a màn Giao hàng: thẻ đơn App ở moi, cot moi, app: true', la(ds, 200) && the?.trang_thai === 'moi' && the.cot === 'moi' && the.app === true, J(the && { t: the.trang_thai, a: the.app }));
    const bq = await goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' }, tk.staff);
    const oq = await goi('POST', '/pos/orders', { items: [monQuay(1)], payment_method: 'cash', cash_amount: GIA_MON + PHI, cash_received: GIA_MON + PHI,
      customer_name: 'Khách quầy', giao: { ma_bao_phi: bq.j.ma_bao_phi, ten: 'Anh Quầy', sdt: '0988000333' } }, tk.staff);
    const cq = oq.j.order ? await db.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [oq.j.order.id]) : null;
    const theQ = ((await goi('GET', '/pos/giao-hang', undefined, tk.staff)).j.chuyen || []).find((c) => c.order_id === oq.j.order?.id);
    k('B1b (K5) đơn quầy có giao → dang_pha, nhan_luc có, app: false (hành vi quầy không đổi)', la(oq, 200) && cq?.trang_thai === 'dang_pha' && !!cq.nhan_luc && theQ?.app === false,
      `${moTa(oq)} · ${J(cq && { t: cq.trang_thai, n: cq.nhan_luc })} · app ${theQ?.app}`);
    const gx = await goi('POST', `/pos/giao-hang/${donVi.oid}/goi-xe`, {}, tk.staff);
    k('B1c gọi tài xế khi đơn App còn ở Mới (chưa nhận) → 409, không tạo chuyến Ahamove', gx.status === 409 && !(await db.queryOne('SELECT ma_ahamove FROM pos_giao_chuyen WHERE order_id = ?', [donVi.oid]))?.ma_ahamove, moTa(gx));
    // Đơn App (màn Đơn App) thấy đơn giao như đơn App thường → bấm Đang làm → thẻ giao sang Đang pha
    const da = await goi('GET', '/pos/kh/don-app', undefined, tk.staff);
    const dA = (da.j.data || []).find((x) => x.ma === donVi.ma);
    k('B1d màn Đơn App: đơn App giao có mặt, tien_trinh da_tra (dải báo + chuông vẫn đếm)', la(da, 200) && dA?.tien_trinh === 'da_tra', J(dA && { tt: dA.tien_trinh }));
    const dl = await goi('POST', `/pos/kh/don-app/${dA?.id}/dang-lam`, {}, tk.staff);
    const c1 = await db.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [donVi.oid]);
    const nh = await goi('POST', `/pos/giao-hang/${donVi.oid}/nhan`, {}, tk.staff);
    k('B1e bấm "Đang làm" ở Đơn App → thẻ giao sang dang_pha + nhan_luc; bấm "Nhận đơn" ở Giao hàng sau đó → 409 (đã nhận)', la(dl, 200) && c1?.trang_thai === 'dang_pha' && !!c1.nhan_luc
      && la(nh, 409, 'KHONG_O_COT_MOI'), `${moTa(dl)} · ${J(c1 && { t: c1.trang_thai, n: c1.nhan_luc })} · ${moTa(nh)}`);
    // chiều kia: Nhận đơn ở Giao hàng → đơn App sang dang_lam, ghi người nhận
    const d2 = await donGiaoVi(await khach(500000));
    const n2 = await goi('POST', `/pos/giao-hang/${d2.oid}/nhan`, {}, tk.staff);
    const a2 = await db.queryOne('SELECT * FROM pos_don_app WHERE ma = ?', [d2.ma]);
    const dl2 = await goi('POST', `/pos/kh/don-app/${a2?.id}/dang-lam`, {}, tk.staff);
    k('B1f bấm "Nhận đơn" ở Giao hàng → đơn App dang_lam, nguoi_lam = nhân viên; bấm "Đang làm" ở Đơn App sau đó → 409', la(n2, 200) && a2?.tien_trinh_quay === 'dang_lam'
      && a2.nguoi_lam === 'km2_staff' && dl2.status === 409, `${moTa(n2)} · ${J(a2 && { t: a2.tien_trinh_quay, n: a2.nguoi_lam })} · ${moTa(dl2)}`);
    // hai máy cùng bấm (một máy Nhận đơn, một máy Đang làm) → đúng một thắng
    const d3 = await donGiaoVi(await khach(500000));
    const a3 = await db.queryOne('SELECT id FROM pos_don_app WHERE ma = ?', [d3.ma]);
    const [z1, z2] = await Promise.all([goi('POST', `/pos/giao-hang/${d3.oid}/nhan`, {}, tk.staff), goi('POST', `/pos/kh/don-app/${a3.id}/dang-lam`, {}, tk.manager)]);
    const c3 = await db.queryOne('SELECT trang_thai FROM pos_giao_chuyen WHERE order_id = ?', [d3.oid]);
    const a3b = await db.queryOne('SELECT tien_trinh_quay FROM pos_don_app WHERE id = ?', [a3.id]);
    k('B1g hai máy cùng bấm (Nhận đơn + Đang làm) → đúng một 200, một 409; chuyến dang_pha, đơn App dang_lam', [z1, z2].filter((x) => la(x, 200)).length === 1
      && [z1, z2].filter((x) => x.status === 409).length === 1 && c3?.trang_thai === 'dang_pha' && a3b?.tien_trinh_quay === 'dang_lam', `${moTa(z1)} · ${moTa(z2)}`);
    // đơn App tại quán: Đang làm như cũ (K5)
    const kq = await khach(500000);
    const tq = await datDon(kq, gioQuan());
    const aq = await db.queryOne('SELECT id FROM pos_don_app WHERE ma = ?', [tq.j.ma_don]);
    const dq = await goi('POST', `/pos/kh/don-app/${aq?.id}/dang-lam`, {}, tk.staff);
    const xq = await goi('POST', `/pos/kh/don-app/${aq?.id}/xong`, {}, tk.staff);
    k('B1h (K5) đơn App nhận tại quán: Đang làm → Xong như cũ', la(tq, 200) && la(dq, 200) && la(xq, 200), `${moTa(tq)} · ${moTa(dq)} · ${moTa(xq)}`);
    // Nhãn "App" trên thẻ: màn đã build (Express serve client/dist — quên build là lỗi ÂM THẦM, P1) vẽ nhãn theo `app` của máy chủ
    const thuMucDist = path.join(GOC, 'client', 'dist', 'assets');
    const js = fs.existsSync(thuMucDist) ? fs.readdirSync(thuMucDist).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(thuMucDist, f), 'utf8')).join('\n') : '';
    k('B1i client/dist có nhãn "App" của thẻ giao (lớp gh-nhan-app, vẽ khi c.app)', /\.app&&[^;]{0,120}gh-nhan-app/.test(js), js ? 'không thấy mẫu' : 'không có client/dist/assets');
  });

  muc('[B2] huỷ — chưa trả khách tự huỷ; đã trả chỉ quầy huỷ theo bước GIAO-1, hoàn TOÀN BỘ vào tài khoản (HUY-1)');
  await chay('B2', async () => {
    const kh = await khach(500000);
    const bp = (await baoPhi(kh)).j.ma_bao_phi;
    const u = await datDon(kh, gioGiao(bp), 'qr');
    const hu = await goi('POST', `/kh/don/${u.j.ma_don}/huy`, {}, kh.tk, kh.ip);
    k('B2a đơn giao chưa trả: khách huỷ → 200 da_huy, không đơn, không chuyến', la(hu, 200) && hu.j.tien_trinh === 'da_huy' && !(await phienCua(u.j.ma_don))?.order_id
      && await so('SELECT COUNT(*) AS n FROM pos_giao_chuyen WHERE ma_bao_phi = ?', [bp]) === 0, moTa(hu));
    const d = await donGiaoVi(kh);
    const hk = await goi('POST', `/kh/don/${d.ma}/huy`, {}, kh.tk, kh.ip);
    k('B2b đơn giao đã trả: khách huỷ → 400 DA_TRA_GOI_QUAN', la(hk, 400, 'DA_TRA_GOI_QUAN'), moTa(hk));
    const ns = await goi('PUT', `/pos/orders/${d.oid}/cancel`, { reason: 'Khách đổi ý giao' }, tk.staff);
    k('B2c nhân viên thường huỷ đơn giao → 403', ns.status === 403, moTa(ns));
    const viTruoc = await soDu(kh.sdt);
    const hm = await goi('PUT', `/pos/orders/${d.oid}/cancel`, { reason: 'Từ chối đơn — hết món' }, tk.manager);
    const c = await db.queryOne('SELECT trang_thai FROM pos_giao_chuyen WHERE order_id = ?', [d.oid]);
    k('B2d quản lý "Từ chối" đơn App giao ở Mới → 200, hoàn 55.000 vào tài khoản khách, chuyến huy', la(hm, 200) && await soDu(kh.sdt) - viTruoc === GIA_MON + PHI && c?.trang_thai === 'huy',
      `${moTa(hm)} · hoàn ${await soDu(kh.sdt) - viTruoc} · ${c?.trang_thai}`);
    const d2 = await donGiaoVi(kh);
    const a2 = await db.queryOne('SELECT id FROM pos_don_app WHERE ma = ?', [d2.ma]);
    await goi('POST', `/pos/kh/don-app/${a2.id}/dang-lam`, {}, tk.staff);
    const h2 = await goi('PUT', `/pos/orders/${d2.oid}/cancel`, { reason: 'Khách đổi ý giao' }, tk.manager);
    const h3 = await goi('PUT', `/pos/orders/${d2.oid}/cancel`, { reason: 'Khách đổi ý giao', do_da_pha: 'dung_lai' }, tk.manager);
    k('B2e đã nhận ở màn Đơn App rồi huỷ → phải chọn đồ đã pha (400 CHON_DO_DA_PHA); chọn rồi → 200', la(h2, 400, 'CHON_DO_DA_PHA') && la(h3, 200), `${moTa(h2)} · ${moTa(h3)}`);
  });

  muc('[D1] luật cũ — đơn giao chưa thu đủ không gọi xe được');
  await chay('D1', async () => {
    const bq = await goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' }, tk.staff);
    const oq = await goi('POST', '/pos/orders', { items: [monQuay(1)], payment_method: 'cash', cash_amount: GIA_MON + PHI, cash_received: GIA_MON + PHI,
      customer_name: 'Khách quầy D1', giao: { ma_bao_phi: bq.j.ma_bao_phi, ten: 'Anh D1', sdt: '0988000444' } }, tk.staff);
    await db.run("UPDATE pos_orders SET payment_status = 'unpaid' WHERE id = ?", [oq.j.order?.id]);
    const truoc = A.soChuyen;
    const gx = await goi('POST', `/pos/giao-hang/${oq.j.order?.id}/goi-xe`, {}, tk.staff);
    k('D1a đơn giao (đang pha) chưa thu đủ → gọi tài xế 409 CHUA_THU_DU, không tạo chuyến Ahamove', la(oq, 200) && la(gx, 409, 'CHUA_THU_DU') && A.soChuyen === truoc,
      `${moTa(oq)} · ${moTa(gx)}`);
    // Soát vòng 1 (lỗi 3): câu GIÀNH báo phí trong giao dịch tạo đơn (ghiChuyenDon, order_id IS NULL + changes) là lớp cuối của "một báo phí — một
    // đơn". Rào ở câu đọc báo phí của docBaoPhiDon: hai đơn cùng qua phép đọc (order_id còn NULL) rồi cùng vào giao dịch → chỉ một đơn được.
    const bq2 = await goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' }, tk.staff);
    const than2 = (ten) => ({ items: [monQuay(1)], payment_method: 'cash', cash_amount: GIA_MON + PHI, cash_received: GIA_MON + PHI, customer_name: ten,
      giao: { ma_bao_phi: bq2.j.ma_bao_phi, ten, sdt: '0988000555' } });
    const donTruoc = await so('SELECT COUNT(*) AS n FROM pos_orders');
    rao = { mau: /SELECT \* FROM pos_giao_bao_phi WHERE ma = \?/, cho: [] };
    const [q1, q2] = await Promise.all([goi('POST', '/pos/orders', than2('Đua 1'), tk.staff), goi('POST', '/pos/orders', than2('Đua 2'), tk.staff)]);
    rao = null;
    k('D1b hai đơn quầy CÙNG LÚC cùng một báo phí (cả hai qua phép đọc) → đúng 1 đơn 200, đơn kia 400 BAO_PHI_DA_DUNG; một chuyến',
      [q1, q2].filter((x) => la(x, 200)).length === 1 && [q1, q2].filter((x) => la(x, 400, 'BAO_PHI_DA_DUNG')).length === 1
      && await so('SELECT COUNT(*) AS n FROM pos_orders') - donTruoc === 1 && await so('SELECT COUNT(*) AS n FROM pos_giao_chuyen WHERE ma_bao_phi = ?', [bq2.j.ma_bao_phi]) === 1,
    `${moTa(q1)} · ${moTa(q2)}`);
  });

  muc('[D2] K5 — luồng hợp lệ KHÔNG bị chặn');
  await chay('D2', async () => {
    const kh = await khach(500000);
    const t = await datDon(kh, gioQuan({ mon: [{ ma: MA, so_luong: 2, ghi_chu: 'ít đá' }] }));
    k('D2a đơn App nhận tại quán (App cũ — không khối giao) → 200, phi_giao 0', la(t, 200) && (await baoGia(kh, gioQuan())).j.phi_giao === 0, moTa(t));
    // băm giỏ tai_quan: CÙNG công thức trước KH-MUA-2 (chép tay — khoá gửi đang sống của App không lệch)
    const b = { mon: [{ ma: MA, so_luong: 2, ghi_chu: 'ít đá' }], ma_giam: 'X', cach_nhan: 'tai_quan', cach_tra: 'qr' };
    const cu = crypto.createHash('sha256').update(JSON.stringify([[[MA, 2, 'ít đá']], 'X', 'tai_quan', 'qr'])).digest('hex');
    k('D2b băm giỏ tai_quan = công thức cũ (không lệch khoá gửi)', donAppMod.bamGio(b) === cu);
    const bg = { ...b, cach_nhan: 'giao', giao: { ma_bao_phi: 'a'.repeat(32), ...NHAN } };
    k('D2c băm giỏ giao khác băm cùng giỏ đổi mã báo phí (khoá gửi cũ + báo phí mới → không trả nhầm đơn)', donAppMod.bamGio(bg) !== donAppMod.bamGio({ ...bg, giao: { ...bg.giao, ma_bao_phi: 'b'.repeat(32) } }));
    const nap = await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES ('Nạp KM2', 100000, 105000, 1, 0, ?, ?, 'thu')", [getNow(), getNow()]);
    const bn = await baoGia(kh, { mon: [{ loai: 'nap', ma_goi: Number(nap.lastInsertRowid) }], cach_nhan: 'tai_quan' });
    k('D2d giỏ nạp nhận tại quán → 200 (không đụng giao)', la(bn, 200) && bn.j.phi_giao === 0, moTa(bn));
  });

  sv.close(); svGia.close(); svAha.close();
  return ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
