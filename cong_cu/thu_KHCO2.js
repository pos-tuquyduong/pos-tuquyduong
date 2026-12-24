#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KH-CO-2 — /api/kh v56: co[].uu_dai ở GET /menu (giá ưu đãi từng cỡ: đợt + Giờ vàng) và mon[].co ở GET /don/:ma.
 *  Ca QUAN TRỌNG NHẤT: giá App hiện (co[L].uu_dai) = đơn giá dòng máy chủ GHI khi đặt đơn App 1 ly L — chỉ đợt · chỉ Giờ vàng · cả hai · không gì,
 *  cho khách thường VÀ khách hạng (Kim Cương 10 %). Mọi số so với SỐ TÍNH TAY ghi cạnh ca (KHUON_LOI K3) — không chép công thức máy chủ.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_KHCO2.js  [--may-chu <thư mục server>]
 *  Khuôn thu_COLY1.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò, payOS giả.
 * ════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/KH-CO-2/dot_bien.py)
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khco2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_kc2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_kc2_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.khco2.local/tra-ve';

const DateGoc = Date;
let gioGia = null;
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length) super(...a); else super(gioGia ?? DateGoc.now()); }
  static now() { return gioGia ?? DateGoc.now(); }
};
const datGio = (vn) => { gioGia = vn ? DateGoc.parse(vn + '+07:00') : null; };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');
const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  datGio('2026-12-11T08:00:00');
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['products', 'orders', 'wallets', 'settings', 'flash', 'tiers', 'membership']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const the = { chu: jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '3650d' }) };
  const goi = async (ai, method, url, body, tkKhach) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (tkKhach) headers.Authorization = 'Bearer ' + tkKhach;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const chu = await r.text();
      let j = {}; try { j = JSON.parse(chu); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, value) => ghiDb(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['signup_enabled', '0'], ['nhandiem_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'], ['gio_hd_lich', ''], ['gio_hd_ngung_truoc_phut', '0'],
    ['uudai_chung_hang_percent', '1']]) await datCaiDat(a, b);
  datGio('2026-12-11T09:00:00');
  const HOM_NAY = getNow().slice(0, 10);

  console.log('\nTHỬ KH-CO-2 — co[].uu_dai (/menu) = giá máy chủ ghi khi đặt đơn App cỡ L · mon[].co (/don/:ma)');

  // ── Dữ liệu nền (khuôn thu_COLY1) ──
  const nhom = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm KC2', 1)")).lastInsertRowid);
  const themNL = async (ten) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES (?, ?, ?, 'kg', 'kg', 1, 1000, '2026-11-01T00:00:00')`, [ten, ten.toLowerCase(), nhom])).lastInsertRowid);
  const nlTra = await themNL('Trà KC2'), nlNep = await themNL('Nếp KC2');
  let soPhieu = 0;
  const phieuNen = async (d) => {
    const id = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc)
      VALUES (?, ?, 'da_duyet', 'nen', ?, 'nen', ?)`, [d.nl ? 'PN' : 'PX', `KC2-${++soPhieu}`, getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, san_pham_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, ?, ?, NULL, ?, ?)',
      [d.nl ?? null, d.sp ?? null, d.sl, id, getNow()])).lastInsertRowid);
    await ghiDb('INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, ?, ?)',
      [id, d.nl ?? null, d.sp ?? null, lo, d.sl, d.nl ? 'nhap' : 'thanh_pham']);
  };
  for (const nl of [nlTra, nlNep]) await phieuNen({ nl, sl: 1000 });
  const taoMon = async (ten, giaTien, category = 'tea') => {
    const r = await goi('chu', 'POST', '/pos/products', { name: ten, price: giaTien, category, unit: 'ly' });
    const p = r.j.product;
    return { id: p.id, code: p.code, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, ten, gia: giaTien };
  };
  const maCua = (sp) => `${sp.sx_product_type}_${sp.sx_product_id}`;
  const TRA = await taoMon('Trà Sen KC2', 35000);          // nhiều cỡ: Thường 35.000 · L 45.000
  const CAM = await taoMon('Nước Cam KC2', 20000, 'juice');   // MỘT cỡ
  const NEP = await taoMon('Nếp KC2', 10000, 'topping');   // topping
  await goi('chu', 'PUT', `/pos/kho/san-pham/${TRA.id}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlTra, luong: 0.015 }] });
  await goi('chu', 'PUT', `/pos/kho/san-pham/${CAM.id}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlTra, luong: 0.01 }] });
  await goi('chu', 'PUT', `/pos/kho/san-pham/${NEP.id}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nlNep, luong: 0.05 }] });
  await phieuNen({ sp: NEP.id, sl: 40 });
  await goi('chu', 'PUT', `/pos/products/${TRA.id}`, { topping_cho_mon: [NEP.id] });
  const luuCo = await goi('chu', 'PUT', `/pos/kho/mon/${TRA.id}`, { co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }] });
  const KC = Number((await ghiDb(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi)
    VALUES ('Kim Cương KC2', 0, 10, 20, 50, 1, 'ban', '[]')`)).lastInsertRowid);

  let soSdt = 0;
  const khach = async (coHang) => {
    const sdt = '09' + String(73000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await ghiDb('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách KC2 ' + soSdt, getNow()])).lastInsertRowid);
    if (coHang) {
      await ghiDb(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
        VALUES (?, ?, 'Kim Cương KC2', 0, NULL, ?, '2099-12-31T00:00:00')`, [sdt, KC, getNow()]);
    }
    await goi('chu', 'POST', '/pos/wallets/topup', { phone: sdt, amount: 300000, customer_name: 'Khách KC2', payment_method: 'cash' });
    await goi('chu', 'POST', '/pos/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' });
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  // Đặt đơn App (báo giá → POST /don) rồi đọc lại GET /don/:ma của chính khách. cach_tra 'vi' = đơn thật ngay; 'qr' = đơn App chưa trả.
  const datApp = async (kh, mon, cachTra = 'vi') => {
    const than = { mon, cach_nhan: 'tai_quan' };
    const bg = await goi(null, 'POST', '/kh/gio/bao-gia', than, kh.tk);
    const dv = await goi(null, 'POST', '/kh/don', { ...than, khoa_gui: 'kc2-' + ngauNhien().slice(0, 16), cach_tra: cachTra,
      ...(cachTra === 'vi' ? { pin: '1357' } : {}), tong_da_xem: bg.j.tong }, kh.tk);
    const ct = await goi(null, 'GET', `/kh/don/${encodeURIComponent(dv.j.ma_don || 'x')}`, undefined, kh.tk);
    return { bg, dv, ct, don: ct.j.don };
  };
  const dotThan = (pt, congHang) => ({ ten: 'Đợt KC2', tu_ngay: HOM_NAY, den_ngay: HOM_NAY, kenh: 'ca_hai', bat: true, mon: [{ product_id: TRA.id, pt, cong_hang: congHang }] });
  const datUuDai = async ({ dot, gv, congHang = true }) => {
    await ghiDb('UPDATE pos_dot_giam SET bat = 0').catch(() => null);
    if (dot) await goi('chu', 'POST', '/pos/flash/dot', dotThan(dot, congHang));
    for (const [key, v] of [['flash_enabled', gv ? 'true' : 'false'], ['flash_start', '08:00'], ['flash_end', '11:00'], ['flash_percent', gv || 0],
      ['flash_product_keys', JSON.stringify(gv ? [maCua(TRA)] : [])]]) await datCaiDat(key, v);
  };
  const kNen = await khach(true);
  const menuTra = async () => ((await goi(null, 'GET', '/kh/menu', undefined, kNen.tk)).j.data || []).find((x) => x.ma === maCua(TRA));
  const gKC = (ds) => (ds || []).find((h) => h.hang_id === KC);
  const L = (m) => (m?.co || []).find((c) => c.ma === 'lon');
  const monL = [{ ma: maCua(TRA), so_luong: 1, co: 'lon' }];

  // ═════════════════════════════════════════════════════════════════════════
  // Bốn trường hợp. Tay (L 45.000; Kim Cương 10 %; đợt "+ Hạng thẻ" → hạng tính trên giá sau đợt; Giờ vàng tắt hạng cả đơn khi được chọn):
  //  chỉ đợt 20 %   : thường 45.000 × 0,8 = 36.000 (20 %) · KC 36.000 × 0,9 = 32.400 (28 %)
  //  chỉ GV 30 %    : thường = KC = 45.000 × 0,7 = 31.500 (30 %)
  //  đợt 20 % + GV 25 %: GV 33.750; thường: 33.750 < 36.000 → GV 33.750 (25 %) · KC: 33.750 > 32.400 → đợt + hạng 32.400 (28 %)
  //  đợt 20 % KHÔNG "+ Hạng thẻ": giá thấp hơn trong hai → thường 36.000 (20 %) · KC min(36.000, 40.500) = 36.000 (20 %)
  //  không gì       : uu_dai null; thường 45.000 (= co[L].gia) · KC 40.500 (= co[L].gia_hang KC)
  const CA = [
    { ten: 'chỉ đợt 20 %', dot: 20, gv: 0, thuong: [36000, 20], kc: [32400, 28] },
    { ten: 'chỉ Giờ vàng 30 %', dot: 0, gv: 30, thuong: [31500, 30], kc: [31500, 30] },
    { ten: 'đợt 20 % + Giờ vàng 25 %', dot: 20, gv: 25, thuong: [33750, 25], kc: [32400, 28] },
    { ten: 'chỉ đợt 20 % KHÔNG "+ Hạng thẻ"', dot: 20, gv: 0, congHang: false, thuong: [36000, 20], kc: [36000, 20] },
    { ten: 'không đợt, không Giờ vàng', dot: 0, gv: 0, thuong: null, kc: null, tran: [45000, 40500] },
  ];
  for (const [i, c] of CA.entries()) {
    const n = i + 1;
    muc(`[${n}] ${c.ten}`);
    await chay(`[${n}]`, async () => {
      await datUuDai(c);
      const tra = await menuTra(), l = L(tra);
      if (c.thuong) {
        k(`M${n} co[L].uu_dai = tay: thường ${c.thuong[0]} (${c.thuong[1]} %) · Kim Cương ${c.kc[0]} (${c.kc[1]} %)`,
          l?.uu_dai?.gia === c.thuong[0] && l.uu_dai.pt === c.thuong[1] && gKC(l.uu_dai.hang)?.gia === c.kc[0] && gKC(l.uu_dai.hang)?.pt === c.kc[1],
          JSON.stringify(l?.uu_dai));
      } else {
        k(`M${n} co[L].uu_dai = null (khoá CÓ mặt) và co[0].uu_dai = null`, !!l && 'uu_dai' in l && l.uu_dai === null && tra.co[0].uu_dai === null,
          JSON.stringify(tra?.co));
      }
      k(`C${n} cỡ Thường: co[0].uu_dai GIỐNG HỆT uu_dai của món (cùng giá gốc 35.000)`, !!tra && 'uu_dai' in (tra.co?.[0] || {}) && giong(tra.co[0].uu_dai, tra.uu_dai),
        JSON.stringify({ co0: tra?.co?.[0]?.uu_dai, mon: tra?.uu_dai }));
      const dt = await datApp(await khach(false), monL);
      const giaThuong = c.thuong ? l?.uu_dai?.gia : l?.gia;
      const tayThuong = c.thuong ? c.thuong[0] : c.tran[0];
      // SUA-TIEN-1 P3 (v67, chủ quán duyệt 23.12): mon[].don_gia của đơn = giá GỐC cỡ L (45.000) mọi trạng thái; số khách trả = giá App hiện nằm ở tong
      k(`D${n}a khách thường đặt App 1 ly L → tong báo giá = tong đơn = giá App hiện (${c.thuong ? 'co[L].uu_dai.gia' : 'co[L].gia'}) = ${tayThuong}; mon[0].don_gia = giá gốc L 45.000`,
        dt.dv.status === 200 && dt.don?.mon?.[0]?.don_gia === 45000 && giaThuong === tayThuong && dt.bg.j.tong === tayThuong && dt.don?.tong === tayThuong,
        `${moTa(dt.dv)} · đơn ${dt.don?.mon?.[0]?.don_gia} · App ${giaThuong} · báo giá tong ${dt.bg.j.tong} · đơn tong ${dt.don?.tong}`);
      const dk = await datApp(await khach(true), monL);
      const giaKC = c.kc ? gKC(l?.uu_dai?.hang)?.gia : gKC(l?.gia_hang)?.gia;
      const tayKC = c.kc ? c.kc[0] : c.tran[1];
      k(`D${n}b khách Kim Cương đặt App 1 ly L → tong báo giá = tong đơn = giá App hiện (${c.kc ? 'co[L].uu_dai.hang[KC].gia' : 'co[L].gia_hang[KC].gia'}) = ${tayKC}; mon[0].don_gia = giá gốc L 45.000`,
        dk.dv.status === 200 && dk.don?.mon?.[0]?.don_gia === 45000 && giaKC === tayKC && dk.bg.j.tong === tayKC && dk.don?.tong === tayKC,
        `${moTa(dk.dv)} · đơn ${dk.don?.mon?.[0]?.don_gia} · App ${giaKC} · báo giá tong ${dk.bg.j.tong} · đơn tong ${dk.don?.tong}`);
    });
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O] GET /don/:ma — mon[].co');
  await chay('O', async () => {
    await datUuDai({ dot: 0, gv: 0 });
    const ka = await khach(false);
    const a = await datApp(ka, [{ ma: maCua(TRA), so_luong: 1, co: 'lon', topping: [{ ma: maCua(NEP), so_phan: 1 }] }, { ma: maCua(CAM), so_luong: 1 }]);
    const [m0, m1] = a.don?.mon || [];
    k('O1 đơn đã trả: dòng Trà cỡ L → co "lon"', a.dv.status === 200 && m0?.co === 'lon', `${moTa(a.dv)} · ${JSON.stringify(a.don?.mon)}`);
    k('O2 món một cỡ (Cam) → co null, khoá CÓ mặt', !!m1 && 'co' in m1 && m1.co === null, JSON.stringify(m1));
    k('O3 topping con (Nếp) KHÔNG có khoá co', m0?.topping?.length === 1 && !('co' in m0.topping[0]), JSON.stringify(m0?.topping));
    const q = await datApp(ka, [{ ma: maCua(TRA), so_luong: 1, co: 'lon', topping: [{ ma: maCua(NEP), so_phan: 1 }] }, { ma: maCua(CAM), so_luong: 1 }], 'qr');
    const [q0, q1] = q.don?.mon || [];
    k('O4 đơn App CHƯA trả (QR): Trà L → co "lon", Cam → co null (khoá có mặt); topping con của Trà KHÔNG có khoá co', q.dv.status === 200 && q0?.co === 'lon'
      && !!q1 && 'co' in q1 && q1.co === null && q0.topping?.length === 1 && !('co' in q0.topping[0]), `${moTa(q.dv)} · ${JSON.stringify(q.don?.mon)}`);
    // O5 dữ liệu cũ: thân đơn App lưu TRƯỚC CO-LY-1 không có co → null, khoá vẫn có mặt (không vỡ)
    const dong = await mot('SELECT than FROM pos_don_app WHERE ma = ?', [q.dv.j.ma_don]);
    const thanCu = JSON.parse(dong?.than || '{"dong":[]}');
    thanCu.dong = thanCu.dong.map(({ co, ...d }) => d);
    await ghiDb('UPDATE pos_don_app SET than = ? WHERE ma = ?', [JSON.stringify(thanCu), q.dv.j.ma_don]);
    const cu = (await goi(null, 'GET', `/kh/don/${q.dv.j.ma_don}`, undefined, ka.tk)).j.don;
    k('O5 đơn App chưa trả có thân cũ (không co) → co null, khoá có mặt', thanCu.dong.length === 2 && (cu?.mon || []).length === 2
      && cu.mon.every((m) => 'co' in m && m.co === null), JSON.stringify(cu?.mon));
    // O5b đơn thật cũ trước CO-LY-1: cột co_ma NULL → co null
    const oid = (await mot('SELECT id FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [ka.sdt]))?.id ?? -1;
    await ghiDb('UPDATE pos_order_items SET co_ma = NULL WHERE order_id = ?', [oid]);
    const cu2 = (await goi(null, 'GET', `/kh/don/${a.dv.j.ma_don}`, undefined, ka.tk)).j.don;
    k('O5b đơn thật cũ (co_ma NULL) → co null, khoá có mặt', oid > 0 && (cu2?.mon || []).length === 2 && cu2.mon.every((m) => 'co' in m && m.co === null),
      JSON.stringify({ oid, mon: cu2?.mon }));
    const kb = await khach(false);
    const b1 = await goi(null, 'GET', `/kh/don/${a.dv.j.ma_don}`, undefined, kb.tk);
    const b2 = await goi(null, 'GET', `/kh/don/${q.dv.j.ma_don}`, undefined, kb.tk);
    k('O6 khách B đọc đơn của khách A (đã trả / chưa trả) → 404 KHONG_THAY_DON, không lộ mon[]', b1.status === 404 && b1.j.code === 'KHONG_THAY_DON'
      && b2.status === 404 && b2.j.code === 'KHONG_THAY_DON' && !b1.j.don && !b2.j.don, `${moTa(b1)} · ${moTa(b2)}`);
  });
  k('N0 nền: lưu cỡ L cho Trà 200', luuCo.status === 200, moTa(luuCo));

  sv.close(); svGia.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
