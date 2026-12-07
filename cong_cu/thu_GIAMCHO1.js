#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAM-CHO-1 — /api/kh: đơn App CHƯA trả có `giam` = số đã giảm của báo giá (trước đây luôn 0)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (c15c08c: tomTat trả `giam: 0` cứng). Chạy ở GỐC kho POS:   node cong_cu/thu_GIAMCHO1.js
 *  --goc <thư mục>: chạy trên bản sao cây kho (đột biến — viec/GIAM-CHO-1/dot_bien.py; bằng chứng đỏ). Mặc định: cây chứa file này.
 *
 *  Khuôn thu_KHTOMTAT1.js (payOS giả, đặt đơn App cách `qr` để CHƯA trả) + Ahamove giả của thu_GIAOMA1.js (mã Ahamove). Đơn dựng bằng ĐƯỜNG THẬT
 *  (báo giá → POST /kh/don). Số mong đợi viết TAY (K3): món 30.000, phí giao gốc 25.000, mã 10 %, hạng 10 %, Giờ vàng 20 %, mã Ahamove 5.000, voucher ship 10.000.
 *  Bất biến cho App (đọc ở CẢ GET /don và GET /don/:ma): Σ (mon[].thanh_tien + topping[].thanh_tien) + (giao.phi || 0) − giam = tong.
 *  Hai ca dựng `than` bằng tay trên dòng đơn thật: topping lồng (dựng đơn có topping cần cả bộ topping — bài thu_TOPPING1 đã phủ báo giá) và dữ liệu hỏng / lệch.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giamcho1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_giamcho1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_giamcho1_kh_' + ngauNhien();
const KHOA = { ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = 'id_' + ngauNhien(); process.env.PAYOS_API_KEY = 'api_' + ngauNhien(); process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.giamcho1.local/tra-ve';
const BI_MAT = { api: 'ahk_' + ngauNhien(), token: 'aht_' + ngauNhien() };
process.env.AHAMOVE_API_KEY = BI_MAT.api; process.env.AHAMOVE_SDT = '0900000011';
delete process.env.AHAMOVE_MOI_TRUONG; delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA;

let dat = 0, hong = 0, soCa = 0;
const k = (ten, dung, them = '') => {
  soCa++;
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => JSON.stringify(x);
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');

const GIA_MON = 30000, PHI = 25000, GIAM_AHA = 5000;   // số TAY (K1)

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const vc = require(path.join(GOC, 'server', 'utils', 'voucherCode.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const sx = require(path.join(GOC, 'server', 'utils', 'sxApi.js'));
  sx.checkStock = async () => ({ sufficient: true });

  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  gia.post('/v3/accounts/token', (req, res) => (req.body.api_key === BI_MAT.api ? res.json({ token: BI_MAT.token }) : res.status(401).json({})));
  gia.post('/v3/orders/estimates', (req, res) => {   // Ahamove giả: phí gốc PHI; mã khuyến mãi MA_AHA bớt GIAM_AHA
    const id = req.body.services?.[0]?._id, ma = req.body.promo_code;
    if (ma && ma !== 'GCAHA1') return res.status(400).json({ code: 'PROMO_INVALID' });
    res.json([{ _id: id, data: { distance: 3, total_price: PHI - (ma ? GIAM_AHA : 0), total_fee: PHI } }]);
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = process.env.AHAMOVE_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const { ipKhach } = require(path.join(GOC, 'server', 'utils', 'ipKhach.js'));
  const app = express();
  app.use((req, res, next) => { Object.defineProperty(req, 'ip', { value: ipKhach(req), configurable: true, enumerable: true, writable: true }); next(); });
  app.use(express.json());
  for (const [url, f] of [['orders', 'orders.js'], ['wallets', 'wallets.js'], ['settings', 'settings.js'], ['hoa-don', 'hoaDon.js'], ['giao-hang', 'giao-hang.js']]) app.use('/api/pos/' + url, require(R(f)));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/payos/webhook', tt.webhook);
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'], ['giao_gio_nhan', ''],
    ['giao_km_toi_da', '10'], ['giao_sdt_quan', '0900000777'], ['giao_diem_lay', J({ dia_chi: 'Quán thử, Hà Nội', lat: 21.02, lng: 105.82 })],
    ['giao_ma_bat', '1'], ['giao_ma_nguong', '20000'], ['giao_ma_che_do', 'cho_khach']]) await datCaiDat(a, b);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = ?, ton_gan_nhat = NULL WHERE id = ?', [GIA_MON, sp.id]);
  const MA = `${sp.sx_product_type}_${sp.sx_product_id}`;
  const monQuay = { product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 };
  await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('GC10PT', 'percent', 10, 0, 0, 1)`);
  await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('GC5K', 'fixed', 5000, 0, 0, 1)`);
  // Topping THẬT (K5): món thứ hai = topping giá 4.000 / phần, món thứ nhất cho phép nó — đặt đơn qua đúng đường báo giá → POST /kh/don, không dựng `than` tay.
  const tp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 AND id <> ? ORDER BY id LIMIT 1', [sp.id]);
  await db.run('UPDATE pos_products SET price = 4000, la_topping = 1, ton_gan_nhat = NULL WHERE id = ?', [tp.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([tp.id]), sp.id]);
  const MA_TP = `${tp.sx_product_type}_${tp.sx_product_id}`;
  const hangId = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active)
    VALUES ('Vàng thử', 1000, 10, 5, 9, 1)`)).lastInsertRowid);

  let soIp = 0;
  const goi = async (method, url, body, tk, ip = '10.0.0.1') => {
    const headers = { 'cf-connecting-ip': ip, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  let soSdt = 0;
  const khach = async ({ hang = false, nap = 0, pin = null } = {}) => {
    const sdt = '09' + String(71000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    if (hang) await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng thử', 1000, NULL, ?, datetime('now', '+7 hours', '+300 days'))`, [sdt, hangId, getNow()]);
    if (nap) await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: nap }, tkChu);
    if (pin) await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin, pin_lai: pin }, tkChu);
    return { sdt, id, tk: kyTokenKhach(id), ip: `10.8.0.${++soIp}`, pin };
  };
  let soKhoa = 0;
  const NHAN = { ten: 'Chị Nhận', sdt: '0988000111', ghi_chu: 'Tầng 3' };
  /** Đặt đơn App qua đường thật: (giao ? báo phí →) báo giá → POST /kh/don. cach 'qr' = CHƯA trả. */
  const datApp = async (kh, { giao = false, them = {}, cach = 'qr' } = {}) => {
    let than = { mon: [{ ma: MA, so_luong: 1 }], cach_nhan: 'tai_quan', ...them };
    if (giao) than = { ...than, cach_nhan: 'giao', giao: { ma_bao_phi: (await goi('POST', '/kh/giao/bao-phi', { dia_chi: 'Số 1 Ngõ Gần, Hà Nội' }, kh.tk, kh.ip)).j.ma_bao_phi, ...NHAN } };
    const bg = await goi('POST', '/kh/gio/bao-gia', than, kh.tk, kh.ip);
    const r = await goi('POST', '/kh/don', { ...than, khoa_gui: 'khoa-gc1-' + String(++soKhoa).padStart(6, '0') + '-' + ngauNhien().slice(0, 6), cach_tra: cach, tong_da_xem: bg.j.tong,
      ...(kh.pin ? { pin: kh.pin } : {}) }, kh.tk, kh.ip);
    return { r, ma: r.j.ma_don, bg };
  };
  const tamTinh = (d) => (d.mon || []).reduce((s, m) => s + m.thanh_tien + (m.topping || []).reduce((t, x) => t + x.thanh_tien, 0), 0);
  /** Đọc ở CẢ hai cửa; mong = { giam, tong, giao_phi }; kèm bất biến Σ món + phí giao − giam = tong. Trả chi tiết. */
  const kiem = async (ten, kh, ma, mong) => {
    const ct = (await goi('GET', `/kh/don/${ma}`, undefined, kh.tk, kh.ip)).j.don || {};
    const ds = (await goi('GET', '/kh/don', undefined, kh.tk, kh.ip)).j.data || [];
    const trongDs = ds.find((d) => d.ma === ma) || {};
    const phi = ct.giao?.phi || 0;
    k(`${ten}: giam ${mong.giam} · tong ${mong.tong} · phí giao ${mong.giao_phi} — ở /don/:ma VÀ /don`,
      ct.giam === mong.giam && trongDs.giam === mong.giam && ct.tong === mong.tong && phi === mong.giao_phi,
      J({ giam: [ct.giam, trongDs.giam], tong: ct.tong, phi, tt: ct.tien_trinh }));
    k(`${ten}: bất biến Σ món + phí giao − giam = tong`, ct.giam != null && tamTinh(ct) + phi - ct.giam === ct.tong, J({ tam: tamTinh(ct), phi, giam: ct.giam, tong: ct.tong }));
    return ct;
  };
  const thanCua = async (ma) => JSON.parse((await db.queryOne('SELECT than FROM pos_don_app WHERE ma = ?', [ma])).than);
  const datThan = (ma, than) => db.run('UPDATE pos_don_app SET than = ? WHERE ma = ?', [J(than), ma]);
  const giamSau = async (kh, ma) => (await goi('GET', `/kh/don/${ma}`, undefined, kh.tk, kh.ip)).j.don?.giam;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack || e.message); } };
  const xoaMaAha = async () => { await db.run('DELETE FROM pos_ma_ahamove_dung').catch(() => {}); await db.run('DELETE FROM pos_ma_ahamove').catch(() => {}); };

  muc('[A] đơn App chưa trả, đường thật: giam = số đã giảm của báo giá (đọc ở /don/:ma và /don; bất biến đủ)');
  await chay('A', async () => {
    const k1 = await khach();
    const g1 = await datApp(k1);
    await kiem('G1 không giảm: 30.000', k1, g1.ma, { giam: 0, tong: 30000, giao_phi: 0 });
    const k2 = await khach();
    const g2 = await datApp(k2, { them: { ma_giam: 'GC10PT' } });
    await kiem('G2 mã giảm 10 % = 3.000 → tong 27.000', k2, g2.ma, { giam: 3000, tong: 27000, giao_phi: 0 });
    const k3 = await khach({ hang: true });
    await kiem('G3 hạng 10 % = 3.000 → tong 27.000', k3, (await datApp(k3)).ma, { giam: 3000, tong: 27000, giao_phi: 0 });
    for (const [a, b] of [['flash_enabled', 'true'], ['flash_start', '00:00'], ['flash_end', '23:59'], ['flash_percent', '20'], ['flash_product_keys', J([MA])]]) await datCaiDat(a, b);
    const k4 = await khach();
    await kiem('G4 Giờ vàng 20 % = 6.000 → tong 24.000', k4, (await datApp(k4)).ma, { giam: 6000, tong: 24000, giao_phi: 0 });
    await datCaiDat('flash_enabled', 'false');

    await xoaMaAha();
    const k5 = await khach();
    const tx = await db.beginTransaction();
    let maVc;
    try { maVc = (await vc.phatVoucher(tx, { ten: 'Ship GC1', kieu: 'ship_tien', gia_tri: 10000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30, chinh_chu: 0, id: null }, k5.sdt, 'tay', {})).code; await tx.commit(); }
    catch (e) { await tx.rollback(); throw e; }
    const g5 = await datApp(k5, { giao: true, them: { ma_giam: 'GC10PT', vouchers: [maVc] } });
    const c5 = await kiem('G5 giao + mã 10 % + voucher ship 10.000 (voucher ship KHÔNG nằm trong giam): tong 42.000, phí khách 15.000', k5, g5.ma, { giam: 3000, tong: 42000, giao_phi: 15000 });
    k('G5b đơn dựng đúng đường thật: 200, có giao, báo giá có dòng voucher_ship 10.000', g5.r.status === 200 && !!c5.giao && (g5.bg.j.giam || []).some((x) => x.loai === 'voucher_ship' && x.so_tien === 10000), J([g5.r.status, g5.bg.j.giam]));

    await goi('POST', '/pos/giao-hang/ma-aha/dan', { danh_sach: 'GCAHA1', han: '2099-12-31', kieu_giam: 'dong', gia_tri: GIAM_AHA }, tkChu);
    const k6 = await khach();
    const g6 = await datApp(k6, { giao: true, them: { ma_giam: 'GC10PT' } });
    const c6 = await kiem('G6 giao + mã 10 % + mã Ahamove 5.000 "cho khách" (mã Ahamove KHÔNG nằm trong giam): tong 47.000, phí khách 20.000', k6, g6.ma, { giam: 3000, tong: 47000, giao_phi: 20000 });
    k('G6b báo giá có dòng ma_ahamove 5.000 (đã nằm trong phí giao)', g6.r.status === 200 && (g6.bg.j.giam || []).some((x) => x.loai === 'ma_ahamove' && x.so_tien === GIAM_AHA) && !!c6.giao, J([g6.r.status, g6.bg.j.giam]));

    await goi('POST', `/kh/don/${g2.ma}/huy`, {}, k2.tk, k2.ip);
    // tay: 2 ly × 30.000 = 60.000 + topping 4.000 × 2 phần × 2 ly = 16.000 → gốc 76.000; mã cố định 5.000 → tong 71.000, giam 5.000 (bỏ topping: 60.000 − 71.000 → 0)
    const k8 = await khach();
    const g8 = await datApp(k8, { them: { ma_giam: 'GC5K', mon: [{ ma: MA, so_luong: 2, topping: [{ ma: MA_TP, so_phan: 2 }] }] } });
    const c8 = await kiem('G8 THẬT: 2 ly + topping 2 phần + mã 5.000 → tong 71.000', k8, g8.ma, { giam: 5000, tong: 71000, giao_phi: 0 });
    k('G8b đơn dựng đúng đường thật: 200, ly mang topping[] thanh_tien 16.000 (topping lồng, không nằm trong thanh_tien của ly 60.000)', g8.r.status === 200
      && c8.mon?.[0]?.thanh_tien === 60000 && c8.mon?.[0]?.topping?.[0]?.thanh_tien === 16000, J([g8.r.status, g8.r.tho.slice(0, 120), c8.mon]));

    const c7 = await kiem('G7 đơn App huỷ trước khi trả: cùng công thức (3.000)', k2, g2.ma, { giam: 3000, tong: 27000, giao_phi: 0 });
    k('G7b đã huỷ thật', c7.tien_trinh === 'da_huy', String(c7.tien_trinh));
  });

  muc('[B] dữ liệu thân đơn: topping lồng · thiếu số / hỏng → null · đơn cũ không có giao · không âm');
  await chay('B', async () => {
    const kh = await khach();
    const { ma } = await datApp(kh, { them: { ma_giam: 'GC10PT' } });
    const goc0 = await thanCua(ma);
    k('B0 thân đơn tại quán KHÔNG có khoá giao (luồng hợp lệ, cũng là dạng đơn cũ) và giam vẫn là số: 3.000', !('giao' in goc0) && await giamSau(kh, ma) === 3000, J([Object.keys(goc0), await giamSau(kh, ma)]));
    const sua = async (ten, bien, mong) => {
      const t = JSON.parse(J(goc0)); bien(t); await datThan(ma, t);
      const g = await giamSau(kh, ma);
      k(`B ${ten} → giam ${J(mong)}`, g === mong, J(g));
    };
    // tay: ly 30.000 + topping 8.000 = 38.000 gốc, tong lưu 35.000 → đã giảm 3.000 (nếu bỏ topping: 30.000 − 35.000 → 0)
    await sua('topping lồng: ly 30.000 + topping 8.000, tong 35.000', (t) => { t.dong[0].topping = [{ ma: 'tp', ten: 'Nếp', so_phan: 2, don_gia: 4000, thanh_tien: 8000 }]; t.tong = 35000; }, 3000);
    await sua('thiếu tong', (t) => { delete t.tong; }, null);
    await sua('tong là chuỗi', (t) => { t.tong = '27000'; }, null);
    await sua('thanh_tien hỏng', (t) => { t.dong[0].thanh_tien = 'x'; }, null);
    await sua('thanh_tien của topping hỏng', (t) => { t.dong[0].topping = [{ thanh_tien: null }]; }, null);
    await sua('giao có nhưng thiếu phi', (t) => { t.giao = { dia_chi: 'Số 1' }; }, null);
    await sua('giao.phi lẻ (không phải số nguyên)', (t) => { t.giao = { dia_chi: 'Số 1', phi: 1.5 }; }, null);
    await sua('tong lớn hơn Σ + phí (dữ liệu lệch) → không âm', (t) => { t.tong = 50000; }, 0);
    await sua('thân gốc không đổi → vẫn 3.000 (đối chứng)', () => {}, 3000);
  });

  muc('[C] đơn thật KHÔNG đổi: đơn quầy có mã · đơn App đã trả');
  await chay('C', async () => {
    const kq = await khach();
    const tinh = await goi('POST', '/pos/orders/tinh-thu', { customer_phone: kq.sdt, items: [monQuay], discount_code: 'GC10PT' }, tkChu);
    const o = (await goi('POST', '/pos/orders', { payment_method: 'cash', cash_amount: tinh.j.total, customer_phone: kq.sdt, customer_name: 'Chị Hoa', items: [monQuay], discount_code: 'GC10PT' }, tkChu)).j.order;
    const dq = (await goi('GET', `/kh/don/${o?.code}`, undefined, kq.tk, kq.ip)).j.don;
    k('C1 đơn quầy mã 10 %: giam 3.000, tong 27.000, đã trả tiền mặt 27.000 (không đổi)', dq?.giam === 3000 && dq?.tong === 27000 && J(dq?.tra) === J([{ cach: 'tien_mat', so_tien: 27000 }]), J([dq?.giam, dq?.tong, dq?.tra]));
    const kv = await khach({ hang: true, nap: 100000, pin: '1357' });
    const dv = await datApp(kv, { cach: 'vi' });
    const cv = (await goi('GET', `/kh/don/${dv.ma}`, undefined, kv.tk, kv.ip)).j.don;
    k('C2 đơn App đã trả bằng ví có hạng: giam 3.000 theo hoá đơn thật, tra ví 27.000 (không đổi)', dv.r.status === 200 && cv?.giam === 3000 && J(cv?.tra) === J([{ cach: 'tai_khoan', so_tien: 27000 }]), J([dv.r.status, cv?.giam, cv?.tra]));
  });

  muc('[D] hợp đồng: Ghi chú v12 có câu mới · nhật ký có dòng GIAM-CHO-1');
  {
    const hd = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
    const v12 = hd.slice(hd.indexOf('### Ghi chú v12'), hd.indexOf('### Ghi chú v11'));
    k('D1 Ghi chú v12 ghi: đơn App chưa trả giam = số đã giảm của báo giá; mã Ahamove / voucher ship không nằm trong giam', /Đơn App chưa trả: `giam` = số đã giảm của báo giá/.test(v12) && /không nằm trong `giam`/.test(v12), v12.slice(-300));
    k('D2 nhật ký có dòng "Bổ sung 07.12.2026 · GIAM-CHO-1" (không tăng PHIEN_BAN là tính chất của PR — soát bằng git diff, không ghim số ở bài thử)', /Bổ sung 07\.12\.2026 · GIAM-CHO-1/.test(hd));
  }

  logGoc(`\nSỐ CA: ${soCa}`);
  logGoc(`\n${hong ? '✗' : '✓'} ${dat} đạt · ${hong} hỏng`);
  svGia.close(); sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e); process.exit(2); });
