#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KH-THEM-TT-1 — thêm thông tin cho App KH (CHỈ THÊM trường, tờ in / màn quầy không đổi)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS: node cong_cu/thu_KHTHEMTT1.js
 *  --goc <thư mục>: chạy trên bản sao cây kho (đột biến, viec/KH-THEM-TT-1/dot_bien.py). Mặc định: cây chứa file này.
 *
 *  Khuôn thu_HDKH1.js (kho thử libsql thật, route thật, payOS giả 127.0.0.1). Mục:
 *   [1] /menu `uu_dai_dot` (món + co[]) — không bao giờ chọn Giờ vàng
 *   [3] /don/:ma `giao.nguoi_nhan`, `giao.sdt_nhan_che` — SĐT luôn che (3 số đầu + 3 số cuối)
 *   [4] /don/:ma `da_tra_sau_hoan` — CÙNG hàm daTraSauHoan, không âm
 *   [5] hoa_don[] dòng `diem_thu_hoi` — số từ sổ điểm thật của ĐÚNG đơn
 *   [6] hoa_don[] dòng mon `nhan_uu_dai` — theo giá LƯU trong đơn, không theo giá hôm nay
 *   [K5] tờ in / hoa_don[] cũ / trường cũ giữ nguyên · [S] khách khác → 404, không lộ SĐT
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khthemtt1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_khthemtt1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_khthemtt1_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.khthemtt1.local/tra-ve';

let dat = 0, hong = 0, soCa = 0;
const k = (ten, dung, them = '') => {
  soCa++;
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const J = (x) => JSON.stringify(x)?.slice(0, 300);

/** Cây tờ của hàm quầy → danh sách dòng theo thứ tự HoaDonTo vẽ (viết riêng, độc lập với detTo — khuôn thu_HDKH1.js). */
function chuCuaTo(to) {
  const d = to.dau, o = [];
  const them = (loai, trai, phai, gach, ghi_chu, dam) => o.push({ loai, trai, phai, dam, gach, ghi_chu });
  const tieuDe = (x) => x.khoa.startsWith('tieu_de');
  if (to.canh_bao) them('canh_bao', to.canh_bao, '', '', '', true);
  them('ten_quan', d.ten_quan, '', '', '', true);
  if (d.dia_chi) them('dia_chi', d.dia_chi, '', '', '', false);
  them('so_bill', d.chu_so_bill, String(d.so_bill), '', '', true);
  if (to.nhan) them('nhan', to.nhan, '', '', '', true);
  them('gio', d.gio, d.nhan_vien ? (d.nhan_nv ? d.nhan_nv + ': ' : '') + d.nhan_vien : '', '', '', false);
  them('khach', d.nhan_khach, d.khach, '', '', true);
  for (const m of to.mon) them('mon', m.topping ? m.ten : `${m.sl} x ${m.ten}`, m.tien, m.tien_goc, m.ghi_chu, false);
  for (const x of to.tien) them(x.khoa, x.ten, x.tien, '', '', !!x.dam);
  for (const x of [...to.thanh_toan, ...to.diem]) them(tieuDe(x) ? 'tieu_de' : x.khoa, x.ten, tieuDe(x) ? '' : x.tien, '', '', !!x.dam);
  for (const c of to.chan) them('chan', c.chu, '', '', '', false);
  return o;
}
const CHU_DONG = ['loai', 'trai', 'phai', 'dam', 'gach', 'ghi_chu'];

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require(path.join(GOC, 'cong_cu', 'gia_lap', 'monThu.js')).dungMonThu(db);
  const sx = require(path.join(GOC, 'server', 'utils', 'sxApi.js'));
  sx.checkStock = async () => ({ sufficient: true });

  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/hoa-don', require(R('hoaDon.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const { truDiemHoan } = require(path.join(GOC, 'server', 'utils', 'diemThat.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  const sps = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 4');
  if (sps.length < 4) throw new Error('kho thử cần ≥ 4 món đang bán');
  const GIA = [25000, 30000, 20000, 40000];   // P0: đợt 20 % + Giờ vàng 50 % · P1: chỉ Giờ vàng 50 % · P2: không ưu đãi · P3: chỉ đợt 20 %
  for (let i = 0; i < 4; i++) await db.run('UPDATE pos_products SET price = ?, ton_gan_nhat = NULL WHERE id = ?', [GIA[i], sps[i].id]);
  const uid = (i) => `${sps[i].sx_product_type}_${sps[i].sx_product_id}`;
  const monQuay = (i, sl = 1) => ({ product_id: sps[i].id, sx_product_type: sps[i].sx_product_type, sx_product_id: sps[i].sx_product_id, quantity: sl });
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['store_name', 'Quán Thử KHTT'], ['flash_enabled', 'true'], ['flash_start', '00:00'], ['flash_end', '23:59'], ['flash_percent', '50'],
    ['flash_product_keys', JSON.stringify([uid(0), uid(1)])]]) await datCaiDat(a, b);
  const HOM_NAY = getNow().slice(0, 10);
  const dotId = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc) VALUES ('Đợt Noel', ?, ?, 'ca_hai', 1, ?)",
    [HOM_NAY, HOM_NAY, getNow()])).lastInsertRowid);
  for (const i of [0, 3]) await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 20, 1)', [dotId, sps[i].id]);
  await db.run("INSERT OR IGNORE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 35000, 1.4)", [sps[0].id]);
  const hangId = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active)
    VALUES ('Vàng thử', 1000, 10, 10, 9, 1)`)).lastInsertRowid);
  const choHang = (sdt) => db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
    VALUES (?, ?, 'Vàng thử', 1000, NULL, ?, datetime('now', '+7 hours', '+300 days'))`, [sdt, hangId, getNow()]);

  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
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
  const khach = async (coHang = false) => {
    const sdt = '09' + String(71000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    if (coHang) await choHang(sdt);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const quay = async (kh, items) => {
    const tinh = await goi('POST', '/pos/orders/tinh-thu', { customer_phone: kh.sdt, items }, tkChu);
    const r = await goi('POST', '/pos/orders', { payment_method: 'cash', cash_amount: tinh.j.total, customer_phone: kh.sdt, customer_name: 'Chị Hoa', items }, tkChu);
    if (!r.j.order) throw new Error(`đơn quầy không tạo được: HTTP ${r.status} ${r.tho.slice(0, 200)}`);
    return r.j.order;
  };
  const mauCT = [];   // mọi câu trả lời /don/:ma 200 của bài — mục [B] đưa qua bảng xếp lá (bang_noi.js)
  const chiTiet = async (kh, ma) => {
    const r = await goi('GET', `/kh/don/${ma}`, undefined, kh.tk);
    if (r.status === 200 && r.j?.don) mauCT.push(r.j);
    return r;
  };
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack || e.message); } };
  let soYc = 9000;
  const hoanNgoai = (oid, soTien, cach = 'tien_mat') => db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, so_tien, cach, nguoi, luc) VALUES (?, ?, ?, ?, 'thu', ?)`,
    [oid, ++soYc, soTien, cach, getNow()]);
  const P = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'hoaDon.js')).href);
  const caiDatTo = async () => {
    const c = {};
    for (const r of await db.query("SELECT key, value FROM pos_settings WHERE key LIKE 'invoice%' OR key IN ('store_name','store_address','store_phone')")) c[r.key] = r.value;
    return c;
  };
  /** hoa_don[] của App, bỏ hai thứ MỚI (khoá nhan_uu_dai, dòng diem_thu_hoi) → phải GIỐNG HỆT tờ khách của hàm quầy (K5a). */
  const soVoiQuay = async (ten, kh, oid, ma) => {
    const ct = await chiTiet(kh, ma);
    const hd = await goi('GET', `/pos/hoa-don/${oid}`, undefined, tkChu);
    const mong = chuCuaTo(P.dungHoaDon(hd.j.hoa_don, await caiDatTo(), { lien: 'khach' }));
    const co = (ct.j.don?.hoa_don || []).filter((d) => d.loai !== 'diem_thu_hoi').map(({ nhan_uu_dai, ...d }) => d);   // eslint-disable-line no-unused-vars
    k(`K5a ${ten}: hoa_don[] bỏ khoá / dòng mới = tờ khách của hàm quầy từng dòng (${mong.length} dòng, 6 khoá cũ)`, ct.status === 200 && co.length > 0
      && co.every((d) => bang(Object.keys(d), CHU_DONG)) && bang(co, mong), `app ${J(co)} · quầy ${J(mong)}`);
    return { ct, hd };
  };

  const coPhieu = { o: {} };   // đơn mẫu dùng lại giữa các mục

  // ═════════════════════════════════════════════════════════════════════════
  muc('[1] GET /kh/menu — uu_dai_dot (món + co[]): giá đợt + hạng, KHÔNG BAO GIỜ chọn Giờ vàng');
  await chay('1', async () => {
    const khH = await khach(true);
    const mKhong = await goi('GET', '/kh/menu');
    const mCo = await goi('GET', '/kh/menu', undefined, khH.tk);
    const tim = (m, i) => (m.j.data || []).find((d) => d.ma === uid(i));
    const p0 = tim(mKhong, 0), p1 = tim(mKhong, 1), p2 = tim(mKhong, 2);
    const g0 = (p0?.gia_hang || []).find((h) => h.hang_id === hangId);
    k('1a món có đợt 20 % + Giờ vàng 50 % đang chạy: uu_dai = Giờ vàng 12.500; uu_dai_dot = { gia 20.000 = gia_dot, pt 20 }', p0?.uu_dai?.gia === 12500
      && p0?.gia_dot === 20000 && p0?.uu_dai_dot?.gia === 20000 && p0?.uu_dai_dot?.pt === 20, J(p0 && { uu_dai: p0.uu_dai, gia_dot: p0.gia_dot, uu_dai_dot: p0.uu_dai_dot }));
    const hDot = (p0?.uu_dai_dot?.hang || []).find((h) => h.hang_id === hangId);
    k('1a2 uu_dai_dot.hang[] hạng Vàng thử 10 % (+ hạng): 20.000 × 90 % = 18.000 = gia_hang, pt 28 (tính tay)', hDot?.gia === 18000 && hDot?.pt === 28 && g0?.gia === 18000,
      J({ hDot, g0 }));
    k('1a3 uu_dai_dot.hang[] mỗi hạng bằng gia_hang[] (luật B, cùng hàm giá hạng)', Array.isArray(p0?.uu_dai_dot?.hang) && p0.uu_dai_dot.hang.length === p0.gia_hang.length
      && p0.uu_dai_dot.hang.every((h) => p0.gia_hang.find((x) => x.hang_id === h.hang_id)?.gia === h.gia), J(p0?.uu_dai_dot?.hang));
    k('1b món CHỈ Giờ vàng (không đợt): uu_dai_dot = null (có khoá), uu_dai vẫn có (15.000)', !!p1 && 'uu_dai_dot' in p1 && p1.uu_dai_dot === null && p1.uu_dai?.gia === 15000,
      J(p1 && { uu_dai: p1.uu_dai, uu_dai_dot: p1.uu_dai_dot }));
    k('1c món không đợt, không Giờ vàng: uu_dai_dot = null (có khoá)', !!p2 && 'uu_dai_dot' in p2 && p2.uu_dai_dot === null, J(p2?.uu_dai_dot));
    const coL = (p0?.co || []).find((c) => c.ma === 'lon'), coT = (p0?.co || [])[0];
    k('1d co[]: cỡ Lớn 35.000 → uu_dai_dot.gia 28.000 (đợt 20 %), uu_dai Giờ vàng 17.500; cỡ gốc → 20.000', coL?.uu_dai_dot?.gia === 28000 && coL?.uu_dai_dot?.pt === 20
      && coL?.uu_dai?.gia === 17500 && coT?.uu_dai_dot?.gia === 20000, J(p0?.co));
    const p0c = tim(mCo, 0);
    k('1e có token khách hạng: uu_dai_dot y như không token (200 cả hai)', mKhong.status === 200 && mCo.status === 200 && !!p0c && bang(p0c.uu_dai_dot, p0?.uu_dai_dot),
      J(p0c?.uu_dai_dot));
    // K5c: trường cũ của món giữ nguyên giá trị
    k('K5c /menu trường cũ giữ nguyên: dot, gia_dot, gia_hang, uu_dai, uu_dai_gv_sap, co[].uu_dai', p0?.dot?.ten === 'Đợt Noel' && p0.dot.pt === 20 && g0?.gia === 18000
      && p0.uu_dai.gia === 12500 && 'uu_dai_gv_sap' in p0 && coL?.uu_dai?.gia === 17500, J(p0 && { dot: p0.dot, uu_dai_gv_sap: p0.uu_dai_gv_sap }));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[3] GET /kh/don/:ma — giao.nguoi_nhan, giao.sdt_nhan_che (máy chủ che sẵn, KHÔNG BAO GIỜ trả số đầy đủ)');
  await chay('3', async () => {
    const kh = await khach();
    const SDT_NHAN = '0961234555';
    const oG = await quay(kh, [monQuay(2)]);
    const chuyen = (oid, ten, sdt) => db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, tao_luc, phi_khach)
      VALUES (?, ?, ?, 'Số 2 Phố Thử', 'BIKE', 'dang_giao', ?, 0)`, [oid, ten, sdt, getNow()]);
    await chuyen(oG.id, 'Chị Lan', SDT_NHAN);
    const ct = await chiTiet(kh, oG.code);
    const g = ct.j.don?.giao;
    k('3a đơn giao có chuyến: nguoi_nhan "Chị Lan", sdt_nhan_che "096****555"', ct.status === 200 && g?.nguoi_nhan === 'Chị Lan' && g?.sdt_nhan_che === '096****555', J(g));
    k('3a2 KHÔNG có SĐT người nhận đầy đủ ở BẤT KỲ đâu trong câu trả lời /don/:ma', ct.status === 200 && !ct.tho.includes(SDT_NHAN) && !ct.tho.includes('1234555'), ct.tho.slice(0, 200));
    const ds = await goi('GET', '/kh/don', undefined, kh.tk);
    const gDs = (ds.j.data || []).find((d) => d.ma === oG.code)?.giao;
    k('3e GET /don (danh sách) cùng nguoi_nhan / sdt_nhan_che, không lộ số đủ', gDs?.nguoi_nhan === 'Chị Lan' && gDs?.sdt_nhan_che === '096****555' && !ds.tho.includes(SDT_NHAN), J(gDs));
    const oR = await quay(kh, [monQuay(2)]);
    await chuyen(oR.id, '', '');
    const cR = await chiTiet(kh, oR.code);
    k('3b chuyến có tên / SĐT người nhận rỗng → nguoi_nhan null, sdt_nhan_che null, 200', cR.status === 200 && !!cR.j.don?.giao && 'nguoi_nhan' in cR.j.don.giao
      && cR.j.don.giao.nguoi_nhan === null && cR.j.don.giao.sdt_nhan_che === null, J(cR.j.don?.giao));
    const oS = await quay(kh, [monQuay(2)]);
    await chuyen(oS.id, 'Anh Ba', '12345');
    const cS = await chiTiet(kh, oS.code);
    k('3c SĐT sai dạng (dữ liệu cũ "12345") → chỉ "****345", không lộ chuỗi gốc', cS.j.don?.giao?.sdt_nhan_che === '****345' && !cS.tho.includes('12345'), J(cS.j.don?.giao));
    const oK = await quay(kh, [monQuay(2)]);
    const cK = await chiTiet(kh, oK.code);
    k('3f đơn không giao → giao null như cũ', cK.status === 200 && cK.j.don?.giao === null, J(cK.j.don?.giao));
    coPhieu.o.giao = { kh, oG, SDT_NHAN };
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[4] GET /kh/don/:ma — da_tra_sau_hoan (CÙNG hàm daTraSauHoan; đơn không hoàn = da_tra; không âm)');
  await chay('4', async () => {
    const kh = await khach();
    const o1 = await quay(kh, [monQuay(2)]);
    const c1 = await chiTiet(kh, o1.code);
    k('4a đơn không hoàn: da_tra_sau_hoan = da_tra = 20.000', c1.j.don?.da_tra === 20000 && c1.j.don?.da_tra_sau_hoan === 20000, J(c1.j.don && [c1.j.don.da_tra, c1.j.don.da_tra_sau_hoan]));
    const o2 = await quay(kh, [monQuay(2, 2)]);
    await hoanNgoai(o2.id, 7000);
    const c2 = await chiTiet(kh, o2.code);
    k('4b một khoản hoàn ngoài máy 7.000 (tiền mặt): 40.000 − 7.000 = 33.000 (tính tay); da_tra cũ vẫn 40.000', c2.j.don?.da_tra_sau_hoan === 33000 && c2.j.don?.da_tra === 40000,
      J(c2.j.don && [c2.j.don.da_tra, c2.j.don.da_tra_sau_hoan, c2.j.don.hoan_ngoai]));
    await hoanNgoai(o2.id, 3000);
    const c3 = await chiTiet(kh, o2.code);
    k('4c hoàn hai lần (7.000 + 3.000): 30.000', c3.j.don?.da_tra_sau_hoan === 30000, J(c3.j.don?.da_tra_sau_hoan));
    await hoanNgoai(o2.id, 50000);
    const c4 = await chiTiet(kh, o2.code);
    k('4d hoàn vượt số đã trả (dữ liệu lệch): 0, không âm', c4.j.don?.da_tra_sau_hoan === 0, J(c4.j.don?.da_tra_sau_hoan));
    // soát vòng 1: da_tra_sau_hoan trừ MỌI cách hoàn có duyệt (hoanNgoaiDaGhi không lọc cach), còn hoan_ngoai[] bỏ 'vao_vi' — hai tập KHÁC nhau
    const o3 = await quay(kh, [monQuay(2, 3)]);
    await hoanNgoai(o3.id, 5000, 'vao_vi');
    await hoanNgoai(o3.id, 4000, 'chuyen_khoan');
    const c6 = await chiTiet(kh, o3.code);
    k('4f hoàn vào tài khoản 5.000 + chuyển khoản 4.000: 60.000 − 9.000 = 51.000 (tính tay); hoan_ngoai[] chỉ có dòng chuyển khoản 4.000 (không vao_vi)',
      c6.j.don?.da_tra === 60000 && c6.j.don?.da_tra_sau_hoan === 51000 && bang((c6.j.don?.hoan_ngoai || []).map((h) => [h.cach, h.so_tien]), [['chuyen_khoan', 4000]]),
      J(c6.j.don && [c6.j.don.da_tra, c6.j.don.da_tra_sau_hoan, c6.j.don.hoan_ngoai]));
    const ma = 'APPTHU' + ngauNhien().slice(0, 6).toUpperCase();
    // Đơn App giao, khách chưa quét QR (chưa có đơn thật): dựng thẳng hai dòng như POST /kh/don ghi (thân có khối giao — dữ liệu khách tự nhập)
    const phien = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc)
      VALUES ('{}', 30000, ?, 0, 30000, 'qr', 'cho', '2099-01-01T00:00:00', 'app', ?)`, [kh.sdt, getNow()])).lastInsertRowid);
    await db.run("INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, tao_luc, tien_trinh_quay, phien_id, xong) VALUES (?, ?, ?, 'x', ?, ?, '', ?, 1)",
      [ma, kh.sdt, 'k-' + ngauNhien(), JSON.stringify({ dong: [{ ma: uid(2), ten: 'Món', so_luong: 1, don_gia: 30000, thanh_tien: 30000 }], tong: 30000,
        giao: { dia_chi: 'Số 3', phi: 0, ten_nhan: 'Chị Mai', sdt_nhan: '0987654321' } }), getNow(), phien]);
    const c5 = await chiTiet(kh, ma);
    k('4e đơn App chưa có đơn thật: da_tra_sau_hoan = 0 (có khoá)', c5.status === 200 && c5.j.don?.da_tra_sau_hoan === 0, `HTTP ${c5.status} ${c5.tho.slice(0, 200)}`);
    k('3d đơn App chưa có đơn thật, giao từ thân lưu: nguoi_nhan null, sdt_nhan_che null', c5.status === 200 && !!c5.j.don?.giao && 'sdt_nhan_che' in c5.j.don.giao
      && c5.j.don.giao.nguoi_nhan === null && c5.j.don.giao.sdt_nhan_che === null && !c5.tho.includes('0987654321'), J(c5.j.don?.giao));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[5] hoa_don[] dòng diem_thu_hoi — số từ sổ điểm thật của ĐÚNG đơn, đứng trước "Điểm hiện có"');
  await chay('5', async () => {
    const kh = await khach();
    const lay = async (o) => (await chiTiet(kh, o.code)).j.don?.hoa_don || [];
    const thuHoi = (hd) => hd.filter((d) => d.loai === 'diem_thu_hoi');
    const oA = await quay(kh, [monQuay(2, 5)]);   // 100.000 → 10 điểm
    await hoanNgoai(oA.id, 50000);
    const tru = await truDiemHoan(db, await db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [oA.id]), 'thu', getNow(), `Hoàn tiền đơn ${oA.code}`, { khongAm: true });
    const hA = await lay(oA);
    const iCo = hA.findIndex((d) => d.loai === 'diem_co');
    k('5a hoàn có duyệt 50.000 / 100.000 → sổ trừ 5 điểm (tính tay); đúng MỘT dòng diem_thu_hoi "-5", đứng NGAY trước diem_co', tru === 5 && thuHoi(hA).length === 1
      && thuHoi(hA)[0].phai === '-5' && iCo > 0 && hA[iCo - 1].loai === 'diem_thu_hoi', `tru=${tru} · ${J(hA.slice(-8))}`);
    k('5a2 dòng diem_thu_hoi đủ 6 khoá, chữ "Điểm quán thu lại", ghi chú "Đã trừ sẵn trong số Cộng đơn này" (chủ quán 25.12)', bang(Object.keys(thuHoi(hA)[0] || {}), CHU_DONG)
      && thuHoi(hA)[0].trai === 'Điểm quán thu lại' && thuHoi(hA)[0].ghi_chu === 'Đã trừ sẵn trong số Cộng đơn này', J(thuHoi(hA)[0]));
    const oD = await quay(kh, [monQuay(2, 3)]);
    const hD = await lay(oD);
    k('5d đơn KHÁC cùng khách, không thu lại điểm → không có dòng diem_thu_hoi (điểm trừ của đơn kia không lọt)', hD.some((d) => d.loai === 'diem_co') && thuHoi(hD).length === 0,
      J(hD.slice(-6)));
    const oB = await quay(kh, [monQuay(2, 4)]);   // 80.000 → 8 điểm
    const huy = await goi('PUT', `/pos/orders/${oB.id}/cancel`, { reason: 'thử KHTT' }, tkChu);
    const hB = await lay(oB);
    k('5b đơn HUỶ (đường huỷ thật truDiemDon) → dòng "-8"', huy.status === 200 && thuHoi(hB).length === 1 && thuHoi(hB)[0].phai === '-8', `HTTP ${huy.status} · ${J(hB.slice(-6))}`);
    const oC = await quay(kh, [monQuay(2, 5)]);   // 100.000 → 10 điểm
    await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, order_id, payment_method, created_by, created_at)
      VALUES (?, 'compensation', 20000, ?, 'den', 'thu', ?)`, [kh.sdt, oC.id, getNow()]);
    const truC = await truDiemHoan(db, await db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [oC.id]), 'thu', getNow(), `Đền bù đơn ${oC.code}`);
    const hC = await lay(oC);
    k('5c đền bù 20.000 vào tài khoản (truDiemHoan) → dòng "-2"', truC === 2 && thuHoi(hC).length === 1 && thuHoi(hC)[0].phai === '-2', `tru=${truC} · ${J(thuHoi(hC))}`);
    await datCaiDat('invoice_an_tieu_de_diem', 'true');
    const hAn = await lay(oA);
    await datCaiDat('invoice_an_tieu_de_diem', 'false');
    k('5g quán ẩn mục ĐIỂM THƯỞNG trên bill → không dòng diem_* nào, KHÔNG có dòng diem_thu_hoi', hAn.length > 0 && !hAn.some((d) => d.loai.startsWith('diem_')), J(hAn.slice(-5)));
    coPhieu.o.diem = { kh, oA, oB };
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[6] hoa_don[] dòng mon — nhan_uu_dai theo giá LƯU trong đơn (không tính lại theo hôm nay)');
  await chay('6', async () => {
    const kLe = await khach(), kH = await khach(true);
    const nhanMon = (hd) => hd.filter((d) => d.loai === 'mon').map((d) => d.nhan_uu_dai);
    const oGv = await quay(kLe, [monQuay(1)]);
    const hGv = (await chiTiet(kLe, oGv.code)).j.don?.hoa_don || [];
    k('6a dòng Giờ vàng (30.000 → 15.000) → "Giờ vàng −50%"', bang(nhanMon(hGv), ['Giờ vàng −50%']), J(hGv.filter((d) => d.loai === 'mon')));
    const oDot = await quay(kLe, [monQuay(3)]);
    const hDot = (await chiTiet(kLe, oDot.code)).j.don?.hoa_don || [];
    k('6b dòng đợt (40.000 → 32.000) → "Ưu đãi Đợt Noel −20%"', bang(nhanMon(hDot), ['Ưu đãi Đợt Noel −20%']), J(hDot.filter((d) => d.loai === 'mon')));
    const oDH = await quay(kH, [monQuay(3)]);
    const hDH = (await chiTiet(kH, oDH.code)).j.don?.hoa_don || [];
    k('6c đợt + hạng (40.000 → 32.000 → 28.800) → "Ưu đãi Đợt Noel + hạng Vàng thử −28%" (tính tay)', bang(nhanMon(hDH), ['Ưu đãi Đợt Noel + hạng Vàng thử −28%']),
      J(hDH.filter((d) => d.loai === 'mon')));
    const oH = await quay(kH, [monQuay(2), monQuay(2)]);
    const hH = (await chiTiet(kH, oH.code)).j.don?.hoa_don || [];
    k('6d chỉ hạng (20.000 → 18.000) → "Giá hạng Vàng thử −10%"', nhanMon(hH).length === 2 && nhanMon(hH).every((n) => n === 'Giá hạng Vàng thử −10%'), J(hH.filter((d) => d.loai === 'mon')));
    const oK = await quay(kLe, [monQuay(2)]);
    const hK = (await chiTiet(kLe, oK.code)).j.don?.hoa_don || [];
    const mK = hK.filter((d) => d.loai === 'mon');
    k('6e dòng không giảm → KHÔNG có khoá nhan_uu_dai (đủ đúng 6 khoá cũ)', mK.length === 1 && bang(Object.keys(mK[0]), CHU_DONG), J(mK));
    // Đổi tên đợt + đổi giá món + tắt Giờ vàng HÔM NAY → nhãn đơn cũ KHÔNG đổi
    await db.run("UPDATE pos_dot_giam SET ten = 'Đợt Tết' WHERE id = ?", [dotId]);
    await db.run('UPDATE pos_products SET price = 99000 WHERE id IN (?, ?)', [sps[1].id, sps[3].id]);
    await datCaiDat('flash_enabled', 'false');
    const hDot2 = (await chiTiet(kLe, oDot.code)).j.don?.hoa_don || [];
    const hGv2 = (await chiTiet(kLe, oGv.code)).j.don?.hoa_don || [];
    k('6b2 sau khi ĐỔI tên đợt, đổi giá món, tắt Giờ vàng: nhãn đơn cũ giữ nguyên ("Ưu đãi Đợt Noel −20%", "Giờ vàng −50%")',
      bang(nhanMon(hDot2), ['Ưu đãi Đợt Noel −20%']) && bang(nhanMon(hGv2), ['Giờ vàng −50%']), J([nhanMon(hDot2), nhanMon(hGv2)]));
    await db.run("UPDATE pos_dot_giam SET ten = 'Đợt Noel' WHERE id = ?", [dotId]);
    await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [GIA[1], sps[1].id]);
    await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [GIA[3], sps[3].id]);
    await datCaiDat('flash_enabled', 'true');
    // 6f: dòng topping có giá hạng — dòng thứ hai của đơn hạng làm topping của dòng đầu (cùng một vị từ cho mọi dòng mon)
    const dongs = await db.query('SELECT id FROM pos_order_items WHERE order_id = ? ORDER BY id', [oH.id]);
    await db.run('UPDATE pos_order_items SET dong_cha_id = ? WHERE id = ?', [dongs[0].id, dongs[1].id]);
    const hT = (await chiTiet(kH, oH.code)).j.don?.hoa_don || [];
    const tp = hT.find((d) => d.loai === 'mon' && d.trai.startsWith('+ '));
    k('6f dòng topping có giảm hạng → cũng có nhãn "Giá hạng Vàng thử −10%"', tp?.nhan_uu_dai === 'Giá hạng Vàng thử −10%', J(hT.filter((d) => d.loai === 'mon')));
    // 6g: đơn sàn không ghi cột giá Giờ vàng / hạng / đợt (và không có SĐT khách → App không bao giờ thấy) → không thể có nhãn
    const kenh = fs.readFileSync(path.join(GOC, 'server', 'kenh', 'duLieu.js'), 'utf8');
    const ghiDong = (kenh.match(/INSERT INTO pos_order_items \(([^)]*)\)/) || [])[1] || '';
    k('6g đơn sàn: câu ghi dòng hàng (kenh/duLieu.js) KHÔNG có cột flash / tier / dot, đơn sàn ghi customer_phone NULL', ghiDong.includes('unit_price')
      && !/flash_unit_price|tier_unit_price|dot_unit_price/.test(ghiDong) && /VALUES \(\?, NULL, \?/.test(kenh), ghiDong.slice(0, 120));
    for (const [ten, kk, o] of [['Giờ vàng', kLe, oGv], ['đợt', kLe, oDot], ['đợt + hạng', kH, oDH], ['không giảm', kLe, oK]]) await soVoiQuay(ten, kk, o.id, o.code);
    coPhieu.o.nhan = { kH, oDH };
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5] tờ in quầy + in lại + đường quầy không đổi');
  await chay('K5', async () => {
    const { kh, oA, oB } = coPhieu.o.diem || {};
    if (oA) { await soVoiQuay('đơn có thu lại điểm (hoàn)', kh, oA.id, oA.code); await soVoiQuay('đơn huỷ có thu lại điểm', kh, oB.id, oB.code); }
    const g = coPhieu.o.giao;
    if (g) await soVoiQuay('đơn giao', g.kh, g.oG.id, g.oG.code);
    const { kH, oDH } = coPhieu.o.nhan || {};
    const hd = await goi('GET', `/pos/hoa-don/${oDH?.id}`, undefined, tkChu);
    const KHOA_MON = ['so_luong', 'ten', 'ghi_chu', 'gia_goc', 'gia_hang', 'thanh_tien_goc', 'thanh_tien', 'topping_cua', 'so_phan', 'he_so_diem'];
    k('K5b GET /api/pos/hoa-don/:id (nguồn tờ in + in lại): mon[] chỉ khoá cũ, không có nhan_uu_dai / diem_thu_hoi / sdt_nhan_che ở đâu cả', hd.status === 200
      && (hd.j.hoa_don?.mon || []).length > 0 && hd.j.hoa_don.mon.every((m) => Object.keys(m).every((x) => KHOA_MON.includes(x)))
      && !/nhan_uu_dai|diem_thu_hoi|sdt_nhan_che|uu_dai_dot|da_tra_sau_hoan/.test(hd.tho), `HTTP ${hd.status} ${J(hd.j.hoa_don?.mon)}`);
    const inLai = P.dungHoaDon(hd.j.hoa_don, await caiDatTo(), { lien: 'khach', inLai: true });
    k('K5-in lại: tờ in lại của hàm quầy vẫn có dòng "IN LẠI · LẦN n", không khoá mới', /^IN LẠI · LẦN \d+$/.test(inLai.in_lai || '') && !/nhan_uu_dai|diem_thu_hoi/.test(JSON.stringify(inLai)),
      J(inLai.in_lai));
    const ct = await chiTiet(kH, oDH.code);
    const CU = ['ma', 'so_hd', 'ngay', 'tong', 'da_tra', 'trang_thai', 'thanh_toan', 'tien_trinh', 'qr', 'tien_ve_cho_doi_soat', 'tien_ve_da_cong_vi', 'thong_bao_tien_ve',
      'hoan_vao_tai_khoan', 'ly_do_huy', 'hoan_ngoai', 'cach_tra', 'giu_vi', 'con_lai', 'kenh', 'cach_nhan', 'tra', 'so_mon', 'mon_dau', 'giam', 'giao', 'tra_qua_chao_mung', 'mon', 'hoa_don'];
    k('K5c /don/:ma trường cũ đủ, da_tra = tong = 28.800, mon[0].don_gia 40.000 = giá GỐC (luật SUA-TIEN-1 v67, ghép lúc gộp)', ct.status === 200 && CU.every((f) => f in ct.j.don) && ct.j.don.tong === 28800
      && ct.j.don.da_tra === 28800 && ct.j.don.mon?.[0]?.don_gia === 40000, J(ct.j.don && CU.filter((f) => !(f in ct.j.don))));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] khách chỉ thấy đơn của mình — không lộ SĐT người nhận, không giá vốn');
  await chay('S', async () => {
    const g = coPhieu.o.giao;
    const khac = await khach();
    const xem = await chiTiet(khac, g.oG.code);
    k('S1 khách B đọc đơn giao của khách A → 404 KHONG_THAY_DON (như không có — hợp đồng mục Chung, chủ quán duyệt Q5)', xem.status === 404 && xem.j.code === 'KHONG_THAY_DON'
      && !xem.tho.includes('Chị Lan') && !xem.tho.includes('096'), `HTTP ${xem.status} ${xem.tho.slice(0, 120)}`);
    const ok = await chiTiet(g.kh, g.oG.code);
    k('S1b chính khách A đọc được (không chặn oan)', ok.status === 200 && ok.j.don?.giao?.nguoi_nhan === 'Chị Lan', J(ok.j.don?.giao));
    const dsB = await goi('GET', '/kh/don', undefined, khac.tk);
    k('S2 danh sách đơn của B không có đơn / người nhận của A; /don/:ma của A không có giá vốn', dsB.status === 200 && !dsB.tho.includes(g.oG.code) && !dsB.tho.includes('Chị Lan')
      && ok.j.don?.giao?.sdt_nhan_che === '096****555' && !/"(cost|gia_von|cost_price)"/.test(ok.tho), dsB.tho.slice(0, 120));
    // soát vòng 1 (LUAT §3): hàm che SĐT dùng ở 2 chỗ → MỘT bản trong utils/helpers.js; donApp.js không nạp routes/thanh-toan chỉ để lấy cheSdt
    // (vòng require dễ vỡ — donApp còn nạp routes khác có sẵn từ trước, ngoài việc này)
    const H = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
    const nguon = (f) => fs.readFileSync(path.join(GOC, 'server', ...f.split('/')), 'utf8');
    k('S3 cheSdt ở utils/helpers.js ("0961234555" → "096****555", "12345" → "****345"); donApp.js không require routes/thanh-toan; thanh-toan.js không tự định nghĩa cheSdt',
      typeof H.cheSdt === 'function' && H.cheSdt('0961234555') === '096****555' && H.cheSdt('12345') === '****345'
      && !/require\(['"]\.\.\/routes\/thanh-toan/.test(nguon('utils/donApp.js')) && !/const cheSdt\s*=/.test(nguon('routes/thanh-toan.js')),
      `helpers.cheSdt ${typeof H.cheSdt}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] bảng xếp lá của thu_KHOPTIEN2 (cong_cu/khop/bang_noi.js) — trường mới đã xếp, trường cũ không rơi mất (Q6)');
  await chay('B', async () => {
    const DST = require(path.join(GOC, 'cong_cu', 'khop', 'danh_sach_trang.js'));
    const T = (noi) => DST.NOI[noi].truong;
    const ct = T('chi tiết đơn App'), ds = T('danh sách đơn App'), bill = T('bill trong App');
    const canCT = ['don.giao.nguoi_nhan', 'don.giao.sdt_nhan_che', 'don.da_tra_sau_hoan', 'don.hoan_ngoai[].so_tien', 'don.hoan_ngoai[].cach', 'don.hoan_ngoai[].luc'];
    const canDS = ['data[don].giao.nguoi_nhan', 'data[don].giao.sdt_nhan_che', 'data[don].hoan_ngoai[].so_tien', 'data[don].hoan_ngoai[].cach', 'data[don].hoan_ngoai[].luc'];
    const canBill = ['don.hoa_don[loai=diem_thu_hoi].phai', 'don.hoa_don[loai=mon].nhan_uu_dai'];
    const thieu = [...canCT.filter((d) => !(d in ct)), ...canDS.filter((d) => !(d in ds)), ...canBill.filter((d) => !(d in bill))];
    k('B1 bảng có luật cho 5 lá mới (giao.nguoi_nhan, giao.sdt_nhan_che, da_tra_sau_hoan, diem_thu_hoi, nhan_uu_dai) VÀ còn đủ 3 lá cũ hoan_ngoai[].so_tien/.cach/.luc',
      thieu.length === 0, `thiếu: ${thieu.join(', ')}`);
    // câu trả lời THẬT của bài đi qua bộ quét: không lá nào "Trường chưa xếp" (lỗi chờ đợt 2c của hoan_ngoai[].so_tien là của bộ khung, không xét ở đây)
    const chuaXep = (noi, tho, ngu) => DST.quet(noi, tho, ngu).hong.filter((h) => h.startsWith('Trường chưa xếp'));
    const coLa = (f) => mauCT.some(f);
    const phu = { hoan_ngoai_cach: coLa((j) => (j.don.hoan_ngoai || []).some((h) => h.cach)), nguoi_nhan: coLa((j) => j.don.giao?.nguoi_nhan),
      diem_thu_hoi: coLa((j) => (j.don.hoa_don || []).some((d) => d.loai === 'diem_thu_hoi')), nhan: coLa((j) => (j.don.hoa_don || []).some((d) => d.nhan_uu_dai)) };
    const loiCT = mauCT.flatMap((j) => [...chuaXep('chi tiết đơn App', j), ...chuaXep('bill trong App', j)]);
    const g = coPhieu.o.giao;
    const dsA = await goi('GET', '/kh/don', undefined, g.kh.tk);
    const loiDS = (dsA.j?.data || []).flatMap((d) => chuaXep('danh sách đơn App', dsA.j, { ma: d.ma, id: d.ma }));
    k(`B2 ${mauCT.length} câu trả lời /don/:ma thật (có hoan_ngoai[].cach, giao.nguoi_nhan, dòng diem_thu_hoi, nhan_uu_dai) + /don của khách A qua bộ quét: 0 "Trường chưa xếp"`,
      mauCT.length >= 5 && Object.values(phu).every(Boolean) && dsA.status === 200 && loiCT.length === 0 && loiDS.length === 0,
      `phủ ${J(phu)} · ${[...new Set([...loiCT, ...loiDS])].slice(0, 4).join(' | ')}`);
  });

  logGoc(`\nSỐ CA: ${soCa}`);
  logGoc(`\n${hong ? '✗' : '✓'} ${dat} đạt · ${hong} hỏng`);
  svGia.close(); sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e); process.exit(2); });
