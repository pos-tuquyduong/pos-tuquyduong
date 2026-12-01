#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-LOI-1 — lời báo lỗi Ahamove đúng nguyên nhân: bận (5xx / 429 / 408 / hết giờ / đứt mạng) → "Máy chủ Ahamove đang bận — đợi 1 phút
 *  rồi bấm lại"; Ahamove không nhận (4xx khác) → "không nhận địa chỉ"; gọi xe từ chối → "Ahamove từ chối gọi xe — thử lại". `ly_do` chỉ ở quầy,
 *  /api/kh giữ đúng { error, code }. Log [GIAO] ahamove_loi chỉ status + mã. Màn KhungGiao: "Cách quán X km" thay "Ahamove hiểu".
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ.   Chạy ở GỐC kho POS:   node cong_cu/thu_GIAOLOI1.js
 *  Khuôn thu_GIAO4.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8); Ahamove là máy chủ GIẢ trong tiến trình
 *  (AHAMOVE_BASE_URL), khoá thử sinh ngẫu nhiên. Có MỘT ca hết giờ thật (~10 s — HAN_GOI_MS của ahamove.js).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giaoloi1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_giaoloi1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_giaoloi1_kh_' + ngauNhien();
const BI_MAT = { api: 'ahk_' + ngauNhien(), bao: 'ahb_' + ngauNhien(), token: 'aht_' + ngauNhien() };
process.env.AHAMOVE_API_KEY = BI_MAT.api;
process.env.AHAMOVE_SDT = '0900000071';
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

// Chữ CHỦ QUÁN (phiếu A2) — so NGUYÊN VĂN
const BAN = 'Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại';
const KHONG_NHAN = 'Ahamove không nhận địa chỉ này — ghi rõ số nhà, phường rồi bấm lại';
const TU_CHOI_XE = 'Ahamove từ chối gọi xe — thử lại';
const DIA_CHI = 'Số 71 Ngõ Lỗi, Hà Nội';
const SDT_LO = '0977123456';   // SĐT nằm trong thân lỗi Ahamove giả — không được lên log

// ─── Ahamove GIẢ: A.baoPhi / A.tao / A.huy = cách trả lỗi (null = bình thường); { st, than } | 'dut' | 'treo' ───
const A = { chuyen: new Map(), so: 0, baoPhi: null, tao: null, huy: null, tokenHong: 0, soToken: 0 };
const THAN_LOI = (ma) => ({ code: ma, title: ma, description: `Không giao được tới ${DIA_CHI}, gọi ${SDT_LO}` });
function traLoi(res, cach) {
  if (cach === 'dut') { res.socket.destroy(); return true; }
  if (cach === 'treo') return true;   // không trả gì → máy chủ POS hết giờ (AbortSignal.timeout)
  if (cach) { res.status(cach.st).json(cach.than ?? THAN_LOI('SERVICE_BUSY')); return true; }
  return false;
}
function dungAhamoveGia(express) {
  const g = express();
  g.use(express.json());
  const coToken = (req) => req.headers.authorization === 'Bearer ' + BI_MAT.token + A.soToken;
  g.post('/v3/accounts/token', (req, res) => (req.body.api_key === BI_MAT.api ? res.json({ token: BI_MAT.token + (++A.soToken) }) : res.status(401).json({})));
  g.post('/v3/orders/estimates', (req, res) => {
    if (!coToken(req)) return res.status(401).json({});
    if (A.tokenHong > 0) { A.tokenHong--; return res.status(401).json({}); }
    if (traLoi(res, A.baoPhi)) return undefined;
    return res.json([{ _id: req.body.services?.[0]?._id, data: { distance: 3, total_price: 15000, path: [{}, { address: 'Ahamove hiểu chữ này' }] } }]);
  });
  g.post('/v3/orders', (req, res) => {
    if (!coToken(req)) return res.status(401).json({});
    if (traLoi(res, A.tao)) return undefined;
    const id = 'GL1AHA' + (++A.so);
    A.chuyen.set(id, { _id: id, status: 'ASSIGNING', tracking_number: req.body.path?.[1]?.tracking_number, total_price: 16000, path: req.body.path });
    return res.json({ order_id: id, status: 'ASSIGNING', order: { total_price: 16000 } });
  });
  g.delete('/v3/orders/:id', (req, res) => {
    if (traLoi(res, A.huy)) return undefined;
    const o = A.chuyen.get(req.params.id); if (o) o.status = 'CANCELLED';
    return res.json({});
  });
  g.get('/v3/orders/tracks/:tn', (req, res) => res.status(404).json({}));
  g.get('/v3/orders/:id', (req, res) => { const o = A.chuyen.get(req.params.id); return o ? res.json(o) : res.status(404).json({}); });
  return g;
}

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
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
  const SDT_KHACH = '0911000071';
  const khId = Number((await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Lỗi', ?)", [SDT_KHACH, getNow()])).lastInsertRowid);
  const tkKhach = kyTokenKhach(khId);

  const goi = async (method, url, body, token = tk) => {
    const r = await fetch(goc + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, 'cf-connecting-ip': '10.71.0.1' },
      body: body !== undefined ? JSON.stringify(body) : undefined });
    const tho = await r.text();
    let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
    return { status: r.status, j };
  };
  const tinhPhi = () => goi('POST', '/pos/giao-hang/bao-phi', { dia_chi: DIA_CHI });
  const soBaoPhi = async () => Number((await db.queryOne('SELECT count(*) AS n FROM pos_giao_bao_phi')).n);
  const logLoi = (tu) => nhatKy.slice(tu).filter((l) => l.startsWith('[GIAO] ahamove_loi'));
  const sach = (ds) => !/Ngõ Lỗi|Quán thử|0977123456|0900000777|0911000071|Không giao được|aht_|ahk_/.test(ds.join(' '));

  // ── B: báo phí ở quầy — bận / mất mạng / từ chối, ngưỡng 499 / 500 ──
  const BAO = [
    ['B1 HTTP 500', { st: 500 }, BAN, 'ban'],
    ['B2 HTTP 503', { st: 503 }, BAN, 'ban'],
    ['B3 HTTP 599', { st: 599 }, BAN, 'ban'],
    ['B4 HTTP 429 (quá nhiều lần)', { st: 429 }, BAN, 'ban'],
    ['B5 HTTP 408 (Ahamove hết giờ)', { st: 408 }, BAN, 'ban'],
    ['B6 HTTP 499 (ngay dưới ngưỡng 500)', { st: 499 }, KHONG_NHAN, 'tu_choi'],
    ['B7 HTTP 400', { st: 400, than: THAN_LOI('INVALID_ADDRESS') }, KHONG_NHAN, 'tu_choi'],
    ['B8 HTTP 422', { st: 422, than: THAN_LOI('INVALID_ADDRESS') }, KHONG_NHAN, 'tu_choi'],
    ['B9 đứt kết nối', 'dut', BAN, 'mat_mang'],
  ];
  for (const [ten, cach, chu, lyDo] of BAO) {
    A.baoPhi = cach;
    const n0 = await soBaoPhi();
    const r = await tinhPhi();
    k(`${ten} → 502 AHAMOVE_LOI "${chu.slice(0, 24)}…", ly_do ${lyDo}, không lưu báo phí`, r.status === 502 && r.j.code === 'AHAMOVE_LOI' && r.j.error === chu
      && r.j.ly_do === lyDo && (await soBaoPhi()) === n0, J([r.status, r.j]));
  }

  // ── L: log [GIAO] ahamove_loi — chỉ status + mã, không thân / địa chỉ / SĐT / khoá ──
  A.baoPhi = { st: 500 };
  let l0 = nhatKy.length;
  await tinhPhi();
  let l = logLoi(l0);
  k('L1 HTTP 500 thân code SERVICE_BUSY → log đúng MỘT dòng "[GIAO] ahamove_loi status=500 ma=SERVICE_BUSY"', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=500 ma=SERVICE_BUSY', J(l));
  k('L2 cả nhật ký lượt đó không có địa chỉ / SĐT / thân lỗi / khoá', sach(nhatKy.slice(l0)), J(nhatKy.slice(l0)));
  A.baoPhi = { st: 400, than: { code: `sai ${DIA_CHI}`, title: SDT_LO } };
  l0 = nhatKy.length;
  await tinhPhi();
  l = logLoi(l0);
  k('L3 `code` là câu có dấu cách (chứa địa chỉ) → ma=- (không in)', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=400 ma=-' && sach(nhatKy.slice(l0)), J(nhatKy.slice(l0)));
  A.baoPhi = { st: 400, than: { code: SDT_LO } };   // vòng soát 2: SĐT đặt ĐÚNG trường code đọc — khoá vế "phải có chữ cái"
  l0 = nhatKy.length;
  await tinhPhi();
  l = logLoi(l0);
  k('L3b `code` là SĐT (chỉ chữ số) → ma=- (không in)', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=400 ma=-' && sach(nhatKy.slice(l0)), J(nhatKy.slice(l0)));
  A.baoPhi = { st: 503, than: 'không phải JSON' };
  l0 = nhatKy.length;
  await tinhPhi();
  l = logLoi(l0);
  k('L4 thân không phải JSON → ma=-', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=503 ma=-', J(l));
  // vòng sửa 4 (soát vòng 3): mỗi vế của bộ lọc mã một ca — trần 40 ký tự (ngay trên / đúng trần), `code` không phải chữ / thiếu
  const motLog = async (than) => { A.baoPhi = { st: 400, than }; const t = nhatKy.length; await tinhPhi(); return logLoi(t); };
  const MA_40 = 'E' + 'X'.repeat(39);
  l = await motLog({ code: MA_40 + 'X' });
  k('L5 `code` 41 ký tự → ma=- (quá trần)', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=400 ma=-', J(l));
  l = await motLog({ code: MA_40 });
  k('L5b `code` đúng 40 ký tự → in nguyên mã', l.length === 1 && l[0] === `[GIAO] ahamove_loi status=400 ma=${MA_40}`, J(l));
  l = await motLog({});
  k('L6 thân JSON không có `code` → ma=-', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=400 ma=-', J(l));
  l = await motLog({ code: true });
  k('L6b `code` không phải chữ (true) → ma=-', l.length === 1 && l[0] === '[GIAO] ahamove_loi status=400 ma=-', J(l));

  // ── KH: /api/kh/giao/bao-phi — chữ mới, thân đúng { error, code } (KHÔNG ly_do) ──
  A.baoPhi = { st: 503 };
  const kh1 = await goi('POST', '/kh/giao/bao-phi', { dia_chi: DIA_CHI }, tkKhach);
  k('KH1 App KH, Ahamove 503 → 502 { error: chữ bận, code: AHAMOVE_LOI } — đúng HAI trường', kh1.status === 502 && J(Object.keys(kh1.j).sort()) === J(['code', 'error'])
    && kh1.j.error === BAN && kh1.j.code === 'AHAMOVE_LOI', J([kh1.status, kh1.j]));
  A.baoPhi = { st: 400 };
  const kh2 = await goi('POST', '/kh/giao/bao-phi', { dia_chi: DIA_CHI }, tkKhach);
  k('KH2 App KH, Ahamove 400 → chữ "không nhận địa chỉ", đúng HAI trường', kh2.status === 502 && J(Object.keys(kh2.j).sort()) === J(['code', 'error'])
    && kh2.j.error === KHONG_NHAN, J([kh2.status, kh2.j]));

  // ── H: hai máy cùng bấm Tính phí lúc Ahamove bận ──
  A.baoPhi = { st: 503 };
  let n0 = await soBaoPhi();
  const h = await Promise.all([tinhPhi(), tinhPhi()]);
  k('H1 hai máy cùng bấm, Ahamove 503 → cả hai chữ bận, 0 dòng báo phí mới', h.every((r) => r.status === 502 && r.j.error === BAN && r.j.ly_do === 'ban')
    && (await soBaoPhi()) === n0, J(h.map((r) => [r.status, r.j])));

  // ── K: luồng hợp lệ KHÔNG đổi ──
  A.baoPhi = null;
  n0 = await soBaoPhi();
  const ok1 = await tinhPhi();
  k('K1 Ahamove bình thường → 200, phí 15000, km 3, lưu một báo phí', ok1.status === 200 && ok1.j.phi === 15000 && ok1.j.km === 3 && (await soBaoPhi()) === n0 + 1, J([ok1.status, ok1.j]));
  A.tokenHong = 1;
  const t0 = A.soToken;
  const ok2 = await tinhPhi();
  k('K2 token hết hạn (401) → lấy token mới MỘT lần, báo phí 200', ok2.status === 200 && ok2.j.phi === 15000 && A.soToken === t0 + 1, J([ok2.status, ok2.j, A.soToken - t0]));

  // ── Đơn giao để gọi xe / huỷ chuyến ──
  const taoDonGiao = async () => {
    A.baoPhi = null;
    const bp = await tinhPhi();
    const tinh = await goi('POST', '/pos/orders/tinh-thu', { customer_phone: SDT_KHACH, customer_name: 'Khách Lỗi', items: [mon], giao: { ma_bao_phi: bp.j.ma_bao_phi } });
    const tong = Number(tinh.j.total || 0);
    const don = await goi('POST', '/pos/orders', { customer_phone: SDT_KHACH, customer_name: 'Khách Lỗi', items: [mon], payment_method: 'cash',
      cash_amount: tong, cash_received: tong, giao: { ma_bao_phi: bp.j.ma_bao_phi, ten: 'Chị Nhận Lỗi', sdt: '0988000771', ghi_chu: '' } });
    const id = don.j.order?.id;
    return id ? db.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [id]) : null;
  };
  const docThe = (id) => db.queryOne('SELECT * FROM pos_giao_chuyen WHERE id = ?', [id]);
  const goiXe = (c) => goi('POST', `/pos/giao-hang/${c.id}/goi-xe`, {});

  // ── X: gọi xe ──
  const c1 = await taoDonGiao();
  k('X0 tạo được đơn giao để thử gọi xe', !!c1, J(c1));
  if (c1) {
    A.tao = { st: 500 };
    const x1 = await goiXe(c1), t1 = await docThe(c1.id);
    k('X1 tạo chuyến Ahamove 500 → 502 chữ bận + ly_do ban; thẻ ghi chữ bận, về trạng thái cũ, chưa có mã chuyến', x1.status === 502 && x1.j.error === BAN && x1.j.ly_do === 'ban'
      && t1.loi === BAN && t1.trang_thai === c1.trang_thai && !t1.ma_ahamove && Number(t1.loi_mang) === 0, J([x1.status, x1.j, t1.loi, t1.trang_thai, t1.ma_ahamove]));
    A.tao = { st: 429 };
    const x1b = await goiXe(c1), t1b = await docThe(c1.id);
    k('X1b tạo chuyến Ahamove 429 → chữ bận (trả + thẻ), ly_do ban', x1b.status === 502 && x1b.j.error === BAN && x1b.j.ly_do === 'ban' && t1b.loi === BAN,
      J([x1b.status, x1b.j, t1b.loi]));
    A.tao = { st: 400, than: THAN_LOI('INVALID_PARAMS') };
    const x2 = await goiXe(c1), t2 = await docThe(c1.id);
    k('X2 tạo chuyến Ahamove 400 → "Ahamove từ chối gọi xe — thử lại" (trả + thẻ), ly_do tu_choi', x2.status === 502 && x2.j.error === TU_CHOI_XE && x2.j.ly_do === 'tu_choi'
      && t2.loi === TU_CHOI_XE, J([x2.status, x2.j, t2.loi]));
    A.tao = 'dut';
    const x3 = await goiXe(c1), t3 = await docThe(c1.id);
    k('X3 (KHÔNG đổi) đứt kết nối lúc tạo chuyến → vẫn 504 AHAMOVE_MAT_MANG "chưa rõ đã gọi xe chưa", loi_mang = 1', x3.status === 504 && x3.j.code === 'AHAMOVE_MAT_MANG'
      && Number(t3.loi_mang) === 1, J([x3.status, x3.j, t3.loi_mang]));
    A.tao = null;
    const x4 = await goiXe(c1), t4 = await docThe(c1.id);
    k('X4 Ahamove hết lỗi → gọi lại được, tim_xe, có mã chuyến', x4.status === 200 && t4.trang_thai === 'tim_xe' && !!t4.ma_ahamove, J([x4.status, x4.j, t4.trang_thai]));

    // ── U: huỷ chuyến ──
    A.huy = { st: 400 };
    const u1 = await goi('POST', `/pos/giao-hang/${c1.id}/huy-chuyen`, { ly_do: 'khách đổi ý' });
    k('U1 (KHÔNG đổi) Ahamove 400 khi huỷ → 409 AHAMOVE_KHONG_HUY', u1.status === 409 && u1.j.code === 'AHAMOVE_KHONG_HUY', J([u1.status, u1.j]));
    A.huy = { st: 503 };
    const u2 = await goi('POST', `/pos/giao-hang/${c1.id}/huy-chuyen`, { ly_do: 'khách đổi ý' });
    k('U2 Ahamove 503 khi huỷ → 502 chữ bận (không nói "không cho huỷ")', u2.status === 502 && u2.j.code === 'AHAMOVE_LOI' && u2.j.error === BAN, J([u2.status, u2.j]));
    A.huy = null;
  }

  // ── M: màn KhungGiao (nguồn + dist) ──
  const nguon = fs.readFileSync(path.join(GOC, 'client', 'src', 'pages', 'BanHang', 'KhungGiao.jsx'), 'utf8');
  k('M1 KhungGiao.jsx không còn "Ahamove hiểu", có "Cách quán <b>{cho.km} km</b> · {vnd(cho.phi)}"', !nguon.includes('Ahamove hiểu') && nguon.includes('Cách quán <b>{cho.km} km</b> · {vnd(cho.phi)}'));
  k('M2 dòng xác nhận không còn hiện chữ địa chỉ lặp (dia_chi_ahamove)', !nguon.includes('dia_chi_ahamove'));
  const thuMucDist = path.join(GOC, 'client', 'dist', 'assets');
  const js = fs.readdirSync(thuMucDist).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(thuMucDist, f), 'utf8')).join('\n');
  k('M3 dist đã build: có "Cách quán", không còn "Ahamove hiểu:"', js.includes('Cách quán') && !js.includes('Ahamove hiểu:'));

  // ── T: hết giờ THẬT (để cuối — ~10 s) ──
  A.baoPhi = 'treo';
  const tt = await tinhPhi();
  k('T1 Ahamove không trả lời (hết giờ) → 502 chữ bận, ly_do mat_mang', tt.status === 502 && tt.j.error === BAN && tt.j.ly_do === 'mat_mang', J([tt.status, tt.j]));

  ra(`\n${hong ? C.do : C.xanh}${C.dam}GIAO-LOI-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  sv.closeAllConnections?.(); svAha.closeAllConnections?.();
  return hong;
}

main().then((h) => { fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(h ? 1 : 0); },
  (e) => { ra('SẬP: ' + (e.stack || e)); fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(2); });
