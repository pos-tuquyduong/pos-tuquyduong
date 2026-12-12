#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ CO-LY-1 — cỡ ly: bảng cỡ · giá từng cỡ · máy chủ tự tra giá ở MỌI đường tạo đơn · hạng / Giờ vàng / mã / voucher / điểm theo cỡ ·
 *  gói chỉ cỡ Thường · kho × hệ số · huỷ trả đúng · bill / tem / phiếu pha chế · màn khách · App · báo cáo · đền theo cỡ · hai người cùng bấm
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_COLY1.js  [--may-chu <thư mục server>]
 *  Khuôn thu_TOPPING1.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò, payOS giả.
 *  Mọi số tiền / lượng kho so với SỐ TÍNH TAY ghi ngay cạnh ca (KHUON_LOI K3) — không chép công thức của máy chủ.
 * ════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/CO-LY-1/dot_bien.py)
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHACH_SRC = path.join(path.dirname(MAY_CHU), 'client', 'src');   // bản sao đột biến mang client/src cạnh server
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_coly1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_cl1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_cl1_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.coly1.local/tra-ve';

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
const gan = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-9;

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
  for (const r of ['products', 'orders', 'wallets', 'settings', 'backup', 'damages', 'flash', 'tiers', 'membership', 'reports']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/pos/hoa-don', require(R('hoaDon.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_cl1', 'manager'], ['nv', 'nv_cl1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'sua_mon_gia', 1)");   // quản lý sửa được giá món (B3)
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'sua_mon_gia', 0)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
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
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, value) => ghiDb(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['signup_enabled', '0'], ['nhandiem_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'], ['gio_hd_lich', ''], ['gio_hd_ngung_truoc_phut', '0']]) await datCaiDat(a, b);
  datGio('2026-12-11T09:00:00');

  console.log('\nTHỬ CO-LY-1 — cỡ ly: bảng cỡ · giá · mọi đường tạo đơn · ưu đãi · gói · kho · in · App · báo cáo · đền');

  // ── Dữ liệu nền ──
  const nhom = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm CL1', 1)")).lastInsertRowid);
  const themNL = async (ten) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES (?, ?, ?, 'kg', 'kg', 1, 1000, '2026-11-01T00:00:00')`, [ten, ten.toLowerCase(), nhom])).lastInsertRowid);
  const nlTra = await themNL('Trà CL1'), nlGung = await themNL('Gừng CL1'), nlBot = await themNL('Bột CL1'), nlHiem = await themNL('Hiếm CL1'),
    nlDua = await themNL('Dừa CL1'), nlNep = await themNL('Nếp CL1');
  let soPhieu = 0;
  const phieuNen = async (d) => {
    const id = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc)
      VALUES (?, ?, 'da_duyet', 'nen', ?, 'nen', ?)`, [d.nl ? 'PN' : 'PX', `CL1-${++soPhieu}`, getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, san_pham_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, ?, ?, NULL, ?, ?)',
      [d.nl ?? null, d.sp ?? null, d.sl, id, getNow()])).lastInsertRowid);
    await ghiDb('INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, ?, ?)',
      [id, d.nl ?? null, d.sp ?? null, lo, d.sl, d.nl ? 'nhap' : 'thanh_pham']);
  };
  for (const nl of [nlTra, nlGung, nlBot, nlNep]) await phieuNen({ nl, sl: 1000 });
  await phieuNen({ nl: nlHiem, sl: 0.02 });   // đủ 2 ly M (0,01 / ly) — không đủ 2 ly L (0,028)
  await phieuNen({ nl: nlDua, sl: 0.014 });   // đúng 1 ly L (0,01 × 1,4) — hai quầy tranh
  const tonNL = (nl) => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id = ? AND p.trang_thai = 'da_duyet'`, [nl]);
  const tonSP = (sp) => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.san_pham_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [sp]);
  const taoMon = async (ten, giaTien, category = 'tea') => {
    const r = await goi('chu', 'POST', '/pos/products', { name: ten, price: giaTien, category, unit: 'ly' });
    const p = r.j.product;
    return { id: p.id, code: p.code, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, ten, gia: giaTien };
  };
  const luuKho = (sp, than) => goi('chu', 'PUT', `/pos/kho/san-pham/${sp.id}`, than);
  const luuMon = (sp, than, ai = 'chu') => goi(ai, 'PUT', `/pos/kho/mon/${sp.id}`, than);
  const maCua = (sp) => `${sp.sx_product_type}_${sp.sx_product_id}`;

  const TRA = await taoMon('Trà Sen CL1', 35000);        // nhiều cỡ: L 45.000 · công thức 15 g trà
  const GUNG = await taoMon('Trà Gừng CL1', 30000);      // nhiều cỡ: L hệ số riêng 1,25 · công thức 0,3 kg gừng
  const BOT = await taoMon('Sữa Bột CL1', 20000);        // nhiều cỡ: công thức 7 g bột (ca số lẻ 9,8 g)
  const HIEM = await taoMon('Trà Hiếm CL1', 25000);      // nhiều cỡ: nguyên liệu hiếm
  const DUA = await taoMon('Nước Dừa CL1', 25000);       // nhiều cỡ: hai quầy tranh phần cuối
  const CAM = await taoMon('Nước Cam CL1', 20000, 'juice');   // MỘT cỡ (K5: món cũ)
  const BANH = await taoMon('Bánh Sẵn CL1', 15000);      // làm sẵn nhiều cỡ (chat §9 câu 1: × hệ số phần lô)
  const NEP = await taoMon('Nếp CL1', 10000, 'topping');   // topping (nhóm cố định — bước 041)
  await luuKho(TRA, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlTra, luong: 0.015 }] });
  await luuKho(GUNG, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlGung, luong: 0.3 }] });
  await luuKho(BOT, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlBot, luong: 0.007 }] });
  await luuKho(HIEM, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlHiem, luong: 0.01 }] });
  await luuKho(DUA, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlDua, luong: 0.01 }] });
  await luuKho(CAM, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlTra, luong: 0.01 }] });
  await luuKho(BANH, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nlBot, luong: 0.05 }] });
  await luuKho(NEP, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nlNep, luong: 0.05 }] });
  await phieuNen({ sp: BANH.id, sl: 10 });
  await phieuNen({ sp: NEP.id, sl: 40 });
  await goi('chu', 'PUT', `/pos/products/${TRA.id}`, { topping_cho_mon: [NEP.id] });

  const mon = (sp, sl = 1, co, topping) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl,
    ...(co !== undefined ? { co } : {}),
    ...(topping ? { topping: topping.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: n })) } : {}) });
  const tinhThu = (items, them = {}) => goi('chu', 'POST', '/pos/orders/tinh-thu', { items, ...them });
  const tongCua = async (items, them = {}) => Number((await tinhThu(items, them)).j.total);
  const banTM = async (items, them = {}, ai = 'chu') => {
    const tong = await tongCua(items, them);
    return goi(ai, 'POST', '/pos/orders', { items, payment_method: 'cash', cash_amount: tong, cash_received: tong, ...them });
  };
  const dongDon = (id) => q('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]);
  const soDon = () => so('SELECT COUNT(*) FROM pos_orders');
  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(72000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await ghiDb('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách CL1 ' + soSdt, getNow()])).lastInsertRowid);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const menuQuay = async () => { const j = (await goi('nv', 'GET', '/pos/products')).j; return Array.isArray(j) ? j : []; };   // GET /pos/products trả MẢNG món
  const coLy = async (ai = 'nv') => (await goi(ai, 'GET', '/pos/products/co-ly')).j.data || [];
  const ghiCoLy = (ds, ai = 'chu') => goi(ai, 'PUT', '/pos/products/co-ly', { ds });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Danh sách cỡ là DỮ LIỆU — Cài đặt › Cỡ ly (chỉ chủ quán ghi)');
  await chay('A', async () => {
    const ds = await coLy();
    const m = ds.find((c) => c.ma === 'thuong'), l = ds.find((c) => c.ma === 'lon');
    k('A1 bước nâng cấp gieo Thường (M, hệ số 1, thứ tự 1) + Lớn (L, hệ số 1,4, thứ tự 2), cả hai đang hiện', ds.length === 2 && m?.ten === 'Thường' && m.ten_ngan === 'M'
      && gan(m.he_so_mac_dinh, 1) && l?.ten === 'Lớn' && l.ten_ngan === 'L' && gan(l.he_so_mac_dinh, 1.4) && ds[0].ma === 'thuong' && ds[1].ma === 'lon'
      && m.hien === 1 && l.hien === 1, JSON.stringify(ds));
    k('A1b cờ cỡ gốc: Thường goc = 1, Lớn goc = 0 (màn quầy / Kho đọc cờ, không viết cứng mã)', m?.goc === 1 && l?.goc === 0, JSON.stringify(ds));
    const gocDs = ds.map(({ ma, ten, ten_ngan, he_so_mac_dinh, hien }) => ({ ma, ten, ten_ngan, he_so_mac_dinh, hien }));
    const a3 = await ghiCoLy([...gocDs, { ten: 'Nhỏ', ten_ngan: 'S', he_so_mac_dinh: 0.8, hien: 1 }], 'ql');
    const a3b = await ghiCoLy([...gocDs, { ten: 'Nhỏ', ten_ngan: 'S', he_so_mac_dinh: 0.8, hien: 1 }], 'nv');
    k('A3 quản lý / nhân viên ghi Cỡ ly → 403, không thêm gì', a3.status === 403 && a3b.status === 403 && (await coLy()).length === 2, `${moTa(a3)} · ${moTa(a3b)}`);
    const a2 = await ghiCoLy([gocDs[0], { ten: 'Nhỏ', ten_ngan: 'S', he_so_mac_dinh: 0.8, hien: 1 }, { ...gocDs[1], ten: 'Lớn Đại' }]);
    const sau = await coLy();
    const nho = sau.find((c) => c.ten === 'Nhỏ');
    k('A2 chủ quán thêm "Nhỏ / S / 0,8", đổi tên Lớn, đổi thứ tự → GET thấy đúng thứ tự mới', la(a2, 200) && sau.length === 3 && sau[1].ten === 'Nhỏ'
      && sau[2].ma === 'lon' && sau[2].ten === 'Lớn Đại' && !!nho?.ma && gan(nho.he_so_mac_dinh, 0.8), `${moTa(a2)} · ${JSON.stringify(sau)}`);
    const a2b = await ghiCoLy([gocDs[0], { ...gocDs[1] }, { ma: nho?.ma, ten: 'Nhỏ', ten_ngan: 'S', he_so_mac_dinh: 0.8, hien: 0 }]);
    k('A2b ẩn cỡ Nhỏ + trả tên Lớn → hien 0', la(a2b, 200) && (await coLy()).find((c) => c.ma === nho?.ma)?.hien === 0 && (await coLy())[1].ten === 'Lớn', moTa(a2b));
    const a5 = await ghiCoLy([{ ...gocDs[0], hien: 0 }, gocDs[1]]);
    const a5b = await ghiCoLy([gocDs[1]]);
    k('A5 ẩn / xoá cỡ gốc Thường → 400 CO_GOC_CO_DINH', la(a5, 400, 'CO_GOC_CO_DINH') && la(a5b, 400, 'CO_GOC_CO_DINH'), `${moTa(a5)} · ${moTa(a5b)}`);
    const dai = (n) => 'L'.repeat(n);
    const a6 = await ghiCoLy([gocDs[0], { ...gocDs[1], ten: dai(21) }]);
    const a6b = await ghiCoLy([gocDs[0], { ...gocDs[1], ten_ngan: 'XXLL' }]);
    const a6c = await ghiCoLy([gocDs[0], { ...gocDs[1], he_so_mac_dinh: 0 }]);
    const a6d = await ghiCoLy([gocDs[0], { ...gocDs[1], he_so_mac_dinh: 5.01 }]);
    const a6e = await ghiCoLy([gocDs[0], { ...gocDs[1], he_so_mac_dinh: 1.234 }]);
    const a6f = await ghiCoLy([gocDs[0], { ...gocDs[1], ten: '  ' }]);
    k('A6 tên 21 ký tự / tên ngắn 4 / hệ số 0 / 5,01 / 3 số lẻ / tên trống → 400 CO_KHONG_HOP_LE', [a6, a6b, a6c, a6d, a6e, a6f].every((r) => la(r, 400, 'CO_KHONG_HOP_LE')),
      [a6, a6b, a6c, a6d, a6e, a6f].map(moTa).join(' · '));
    const a6g = await ghiCoLy([gocDs[0], { ...gocDs[1], ten: dai(20), ten_ngan: 'XXL', he_so_mac_dinh: 5 }, { ma: nho?.ma, ten: 'Nhỏ', ten_ngan: 'S', he_so_mac_dinh: 0.8, hien: 0 }]);
    k('A6b ngay dưới ngưỡng: tên 20 ký tự · tên ngắn 3 · hệ số 5 → 200', la(a6g, 200), moTa(a6g));
    await ghiCoLy([...gocDs, { ma: nho?.ma, ten: 'Nhỏ', ten_ngan: 'S', he_so_mac_dinh: 0.8, hien: 0 }]);
  });
  const NHO = (await coLy()).find((c) => c.ten === 'Nhỏ')?.ma || 'nho_khong_co';

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Từng món — trang món (PUT /pos/kho/mon/:id), giá riêng từng cỡ, hệ số');
  await chay('B', async () => {
    const b1 = await luuMon(TRA, { co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }] });
    const dongCo = await q('SELECT * FROM pos_mon_co WHERE san_pham_id = ?', [TRA.id]);
    k('B1 bật cỡ Lớn 45.000 → bảng món–cỡ có dòng; price (giá Thường) vẫn 35.000', la(b1, 200) && dongCo.length === 1 && dongCo[0].co_ma === 'lon'
      && Number(dongCo[0].gia) === 45000 && gan(dongCo[0].he_so, 1.4) && (await so('SELECT price FROM pos_products WHERE id = ?', [TRA.id])) === 35000,
      `${moTa(b1)} · ${JSON.stringify(dongCo)}`);
    const sai = [];
    for (const g of [0, -1, 1.5, '45000', null]) sai.push(await luuMon(TRA, { co: [{ ma: 'lon', gia: g, he_so: 1.4 }] }));
    k('B2 giá L 0 / −1 / 1,5 / "45000" / null → 400 GIA_KHONG_HOP_LE, giá cũ giữ nguyên', sai.every((r) => la(r, 400, 'GIA_KHONG_HOP_LE'))
      && (await so("SELECT gia FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = 'lon'", [TRA.id])) === 45000, sai.map(moTa).join(' · '));
    const b3 = await luuMon(TRA, { co: [{ ma: 'lon', gia: 46000, he_so: 2 }] }, 'ql');
    const b3b = await luuMon(TRA, { co: [{ ma: 'lon', gia: 45000 }] }, 'ql');
    k('B3 quản lý gửi hệ số → 403 CHI_CHU_QUAN; gửi chỉ giá → 200, hệ số giữ 1,4', la(b3, 403, 'CHI_CHU_QUAN') && la(b3b, 200)
      && gan(await so("SELECT he_so FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = 'lon'", [TRA.id]), 1.4), `${moTa(b3)} · ${moTa(b3b)}`);
    const b3c = await luuMon(CAM, { co: [{ ma: 'lon', gia: 26000 }] }, 'ql');
    k('B3b quản lý bật cỡ MỚI không gửi hệ số → lấy hệ số mặc định của cỡ (1,4)', la(b3c, 200)
      && gan(await so("SELECT he_so FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = 'lon'", [CAM.id]), 1.4), moTa(b3c));
    const b4 = await luuMon(CAM, { co: [] });
    k('B4 tắt nhiều cỡ (mảng rỗng) → hết dòng của món', la(b4, 200) && (await so('SELECT COUNT(*) FROM pos_mon_co WHERE san_pham_id = ?', [CAM.id])) === 0, moTa(b4));
    const b5 = await luuMon(NEP, { co: [{ ma: 'lon', gia: 15000, he_so: 1.4 }] });
    const b7 = await luuMon(TRA, { co: [{ ma: 'thuong', gia: 36000, he_so: 1 }] });
    const b7b = await luuMon(TRA, { co: [{ ma: 'khong_co', gia: 36000, he_so: 1 }] });
    const b7c = await luuMon(TRA, { co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }, { ma: 'lon', gia: 46000, he_so: 1.4 }] });
    const b7d = await luuMon(TRA, { co: [{ ma: 'lon', gia: 45000, he_so: 0 }] });
    const b7e = await luuMon(TRA, { co: 'lon' });
    k('B5 món topping bật cỡ → 400 CO_KHONG_HOP_LE', la(b5, 400, 'CO_KHONG_HOP_LE'), moTa(b5));
    k('B7 cỡ gốc trong danh sách / cỡ lạ / trùng cỡ / hệ số 0 / không phải mảng → 400 CO_KHONG_HOP_LE, không đổi', [b7, b7b, b7c, b7d, b7e].every((r) => la(r, 400, 'CO_KHONG_HOP_LE'))
      && (await so('SELECT COUNT(*) FROM pos_mon_co WHERE san_pham_id = ?', [TRA.id])) === 1, [b7, b7b, b7c, b7d, b7e].map(moTa).join(' · '));
    const ds = (await goi('chu', 'GET', '/pos/kho/san-pham')).j.san_pham || [];
    const traK = ds.find((p) => p.id === TRA.id);
    k('B8 màn Kho (GET /kho/san-pham) trả co[] của món để nạp bảng cỡ (có hệ số — màn nội bộ)', JSON.stringify(traK?.co) === JSON.stringify([{ ma: 'lon', gia: 45000, he_so: 1.4 }])
      && JSON.stringify(ds.find((p) => p.id === CAM.id)?.co) === '[]', JSON.stringify(traK?.co));
  });
  await luuMon(TRA, { co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }, { ma: NHO, gia: 30000, he_so: 0.8 }] });   // Nhỏ đang ẨN (A2b) — có giá mà không bán
  await luuMon(GUNG, { co: [{ ma: 'lon', gia: 40000, he_so: 1.25 }] });
  await luuMon(BOT, { co: [{ ma: 'lon', gia: 26000, he_so: 1.4 }] });
  await luuMon(HIEM, { co: [{ ma: 'lon', gia: 32000, he_so: 1.4 }] });
  await luuMon(DUA, { co: [{ ma: 'lon', gia: 32000, he_so: 1.4 }] });
  await luuMon(BANH, { co: [{ ma: 'lon', gia: 20000, he_so: 1.4 }] });

  // Soát vòng 1: luật "hệ số chỉ chủ quán" theo ĐỐI TƯỢNG — quản lý không được làm mất hệ số riêng qua đường gián tiếp "tắt rồi bật lại".
  muc('[B·hs] Hệ số riêng của món không đổi được gián tiếp');
  await chay('B·hs', async () => {
    const hsGung = () => so("SELECT he_so FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = 'lon'", [GUNG.id]);
    const t1 = await luuMon(GUNG, { co: [] }, 'ql');
    const sau1 = await hsGung();
    const t2 = await luuMon(GUNG, { co: [{ ma: 'lon', gia: 40000 }] }, 'ql');
    k('B3c quản lý tắt cỡ L có hệ số RIÊNG 1,25 → 403 CHI_CHU_QUAN, dòng còn 1,25; lưu lại chỉ giá → hệ số vẫn 1,25', la(t1, 403, 'CHI_CHU_QUAN')
      && gan(sau1, 1.25) && la(t2, 200) && gan(await hsGung(), 1.25), `${moTa(t1)} · ${sau1} · ${moTa(t2)} · ${await hsGung()}`);
    const t3 = await luuMon(CAM, { co: [{ ma: 'lon', gia: 26000 }] }, 'ql');
    const t4 = await luuMon(CAM, { co: [] }, 'ql');
    k('B3d (K5) quản lý tắt cỡ có hệ số MẶC ĐỊNH → 200, hết dòng', la(t3, 200) && la(t4, 200)
      && (await so('SELECT COUNT(*) FROM pos_mon_co WHERE san_pham_id = ?', [CAM.id])) === 0, `${moTa(t3)} · ${moTa(t4)}`);
    const t5 = await luuMon(GUNG, { co: [] });
    const n5 = await so('SELECT COUNT(*) FROM pos_mon_co WHERE san_pham_id = ?', [GUNG.id]);
    await luuMon(GUNG, { co: [{ ma: 'lon', gia: 40000, he_so: 1.25 }] });
    k('B3e (K5) chủ quán tắt cỡ có hệ số riêng → 200, hết dòng', la(t5, 200) && n5 === 0, `${moTa(t5)} · ${n5}`);
    // Soát vòng 2: (f) mặc định đổi SAU khi món đã bật cỡ → dòng cũ khác mặc định = chỉ chủ quán bỏ (chặn có chủ ý, lời nói đúng tình huống)
    const dsCo = await coLy('chu');
    const doiMd = (hs) => ghiCoLy(dsCo.map((c) => (c.ma === 'lon' ? { ...c, he_so_mac_dinh: hs } : c)));
    const md = await doiMd(1.5);
    const t6 = await luuMon(BOT, { co: [] }, 'ql');
    await doiMd(1.4);
    k('B3f mặc định L đổi 1,4 → 1,5 sau khi món đã bật L (1,4): quản lý bỏ L → 403 CHI_CHU_QUAN, lời nói "khác mặc định", dòng còn', la(md, 200)
      && la(t6, 403, 'CHI_CHU_QUAN') && /khác mặc định/.test(t6.j.error || '') && (await so('SELECT COUNT(*) FROM pos_mon_co WHERE san_pham_id = ?', [BOT.id])) === 1,
      `${moTa(md)} · ${moTa(t6)}`);
    // (g) quản lý đổi món nhiều cỡ có hệ số riêng sang nhóm Topping (màn gửi co: []) → chặn cả lần lưu, nhóm giữ nguyên (chủ quán làm)
    const t7 = await luuMon(GUNG, { category: 'topping', co: [] }, 'ql');
    k('B3g quản lý chuyển món có hệ số riêng sang Topping → 403 CHI_CHU_QUAN, nhóm + dòng cỡ giữ nguyên', la(t7, 403, 'CHI_CHU_QUAN')
      && (await mot('SELECT category FROM pos_products WHERE id = ?', [GUNG.id]))?.category === 'tea'
      && gan(await hsGung(), 1.25), moTa(t7));
    // (h) cỡ ĐÃ ẨN mà món còn dùng: màn Kho nạp + gửi lại → quản lý lưu giá L không bị chặn, dòng ẩn còn nguyên (K5)
    const traK2 = ((await goi('chu', 'GET', '/pos/kho/san-pham')).j.san_pham || []).find((p) => p.id === TRA.id);
    const t8 = await luuMon(TRA, { co: (traK2?.co || []).map(({ ma, gia }) => ({ ma, gia })) }, 'ql');
    const nho = await mot('SELECT gia, he_so FROM pos_mon_co WHERE san_pham_id = ? AND co_ma = ?', [TRA.id, NHO]);
    k('B3h (K5) món có dòng cỡ ẨN (Nhỏ): màn Kho trả cả dòng ẩn; quản lý lưu lại → 200, dòng Nhỏ còn 30.000 · 0,8', la(t8, 200)
      && (traK2?.co || []).some((c) => c.ma === NHO) && Number(nho?.gia) === 30000 && gan(nho?.he_so, 0.8), `${moTa(t8)} · ${JSON.stringify(traK2?.co)} · ${JSON.stringify(nho)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M] Menu quầy (GET /pos/products) — co[] cho món nhiều cỡ, null cho món một cỡ');
  await chay('M', async () => {
    const ds = await menuQuay();
    const tra = ds.find((p) => p.id === TRA.id), cam = ds.find((p) => p.id === CAM.id);
    k('M1 Trà: co = [Thường M 35.000, Lớn L 45.000]; Cam: co null', JSON.stringify(tra?.co) === JSON.stringify([{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 35000 },
      { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 45000 }]) && cam?.co === null, JSON.stringify({ t: tra?.co, c: cam?.co }));
    const pr = await goi('chu', 'PUT', '/pos/products/price', { sx_product_type: TRA.sx_product_type, sx_product_id: TRA.sx_product_id, price: 36000 });
    const sau = (await menuQuay()).find((p) => p.id === TRA.id);
    await goi('chu', 'PUT', '/pos/products/price', { sx_product_type: TRA.sx_product_type, sx_product_id: TRA.sx_product_id, price: 35000 });
    k('B6 đổi giá món qua PUT /products/price → giá cỡ Thường trên menu đổi theo (một nguồn)', la(pr, 200) && sau?.co?.[0]?.gia === 36000 && sau?.co?.[1]?.gia === 45000,
      `${moTa(pr)} · ${JSON.stringify(sau?.co)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Máy chủ tự tra giá theo (món, cỡ) ở MỌI đường tạo đơn');
  await chay('C', async () => {
    const c1 = await banTM([mon(TRA, 1, 'lon')]);
    const d1 = (await dongDon(c1.j.order?.id))[0];
    // tay: 1 × 45.000 = 45.000
    k('C1 quầy POST /orders cỡ L → đơn giá 45.000, tổng 45.000', la(c1, 200) && Number(d1?.unit_price) === 45000 && Number(c1.j.order?.total) === 45000,
      `${moTa(c1)} · ${d1?.unit_price} · ${c1.j.order?.total}`);
    k('C8 dòng đơn chụp cỡ: co_ma lon · co_ten Lớn · co_ten_ngan L · tên "Trà Sen CL1 (L)"', d1?.co_ma === 'lon' && d1?.co_ten === 'Lớn' && d1?.co_ten_ngan === 'L'
      && d1?.product_name === 'Trà Sen CL1 (L)', JSON.stringify(d1 && { m: d1.co_ma, t: d1.co_ten, n: d1.co_ten_ngan, p: d1.product_name }));
    const c2 = await tinhThu([mon(TRA, 2, 'lon')]);
    k('C2 tính thử 2 ly L → 90.000, dòng trả co_ma lon', Number(c2.j.total) === 90000 && c2.j.items?.[0]?.co_ma === 'lon', `${moTa(c2)} · ${c2.j.total}`);
    const ph = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { items: [mon(TRA, 1, 'lon')] } });
    const ch = await goi('chu', 'POST', `/pos/thanh-toan/phien/${ph.j.phien?.id}/chot`, { cash_received: 50000 });
    const oPh = ch.j.order?.id ?? ch.j.don?.id ?? ch.j.order_id;
    const dPh = oPh ? (await dongDon(oPh))[0] : null;
    k('C3 phiên thanh toán (tạo + chốt) cỡ L → đơn giá 45.000', la(ph, 200) && Number(ph.j.phien?.tong ?? ph.j.phien?.con_lai) === 45000 && Number(dPh?.unit_price) === 45000,
      `${moTa(ph)} · ${moTa(ch)} · ${JSON.stringify(ph.j.phien && { t: ph.j.phien.tong, c: ph.j.phien.con_lai })} · ${dPh?.unit_price}`);
    const items5 = [{ ...mon(TRA, 1, 'lon'), unit_price: 1, price: 1, total_price: 1 }];
    const c5 = await tinhThu(items5);
    k('C5 màn gửi unit_price 1 với cỡ L → máy chủ bỏ qua, vẫn 45.000', Number(c5.j.total) === 45000, `${c5.j.total}`);
    const truoc = await soDon();
    const c6 = [await banTM([mon(TRA, 1, NHO)]), await banTM([mon(TRA, 1, 5)]), await banTM([mon(TRA, 1, 'khong_co')]), await tinhThu([mon(CAM, 1, 'lon')]),
      await tinhThu([mon(TRA, 1, '')])];
    k('C6 cỡ ẩn (món có giá cỡ đó) / món không bán cỡ đó / co số / cỡ lạ / cỡ trống → 400 CO_KHONG_BAN, không đơn nào được ghi', c6.every((r) => la(r, 400, 'CO_KHONG_BAN'))
      && (await soDon()) === truoc, c6.map(moTa).join(' · '));
    const c7 = await banTM([mon(TRA, 1)]);
    const d7 = (await dongDon(c7.j.order?.id))[0];
    k('C7 không gửi cỡ → cỡ Thường 35.000, dòng ghi co_ma thuong, tên "(M)"', la(c7, 200) && Number(d7?.unit_price) === 35000 && d7?.co_ma === 'thuong'
      && d7?.product_name === 'Trà Sen CL1 (M)', JSON.stringify(d7 && { u: d7.unit_price, m: d7.co_ma, p: d7.product_name }));
    const k5 = await banTM([mon(CAM, 1)]);
    const k5b = await tinhThu([mon(CAM, 1, 'thuong')]);
    const dk5 = (await dongDon(k5.j.order?.id))[0];
    k('K5a món một cỡ (Cam) bán như cũ: 20.000, tên y cũ, cột cỡ NULL; gửi co = thuong vẫn được', la(k5, 200) && Number(dk5?.unit_price) === 20000
      && dk5?.product_name === 'Nước Cam CL1' && dk5?.co_ma == null && Number(k5b.j.total) === 20000, JSON.stringify(dk5 && { p: dk5.product_name, m: dk5.co_ma }) + ' · ' + moTa(k5b));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C·ưu đãi · D] Hạng · mã · voucher · điểm · Giờ vàng · gói — so số tính tay');
  const vang = Number((await ghiDb(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi)
    VALUES ('Vàng CL1', 0, 10, 10, 50, 1, 'ban', '[]')`)).lastInsertRowid);
  let soMa = 0;
  await chay('CD', async () => {
    const kv = await khach();
    await ghiDb(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng CL1', 0, NULL, ?, '2099-12-31T00:00:00')`, [kv.sdt, vang, getNow()]);
    const h = await tinhThu([mon(TRA, 1, 'lon')], { customer_phone: kv.sdt });
    // tay: 45.000 × 10 % = 4.500 → 40.500
    k('C·hạng khách Vàng 10 % mua L 45.000 → giá hạng 40.500 (giảm 4.500)', Number(h.j.total) === 40500 && Number(h.j.tier_discount) === 4500
      && h.j.items?.[0]?.tier_unit_price === 40500, `${h.j.total} · ${h.j.tier_discount}`);
    await ghiDb("INSERT INTO pos_product_groups (id, code, name) VALUES (941, 'NHOM_CL1', 'Nhóm thử CO-LY-1')");
    await ghiDb('INSERT INTO pos_product_group_members (group_id, sx_product_type, sx_product_id) VALUES (941, ?, ?)', [TRA.sx_product_type, TRA.sx_product_id]);
    const ma = 'CL1MA' + (++soMa);
    await ghiDb(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active, discount_scope, applicable_group_id)
      VALUES (?, 'percent', 100, 0, 0, 0, 0, 1, 'item', 941)`, [ma]);
    const cm = await tinhThu([mon(TRA, 1), mon(TRA, 1, 'lon')], { discount_code: ma });
    // tay: M 35.000 + L 45.000 = 80.000; mã "giảm 1 món" 100 % chọn ly đắt nhất = L → giảm 45.000 → 35.000
    k('C·mã mã "giảm 1 món" 100 % với giỏ M + L → giảm dòng L 45.000, còn 35.000', Number(cm.j.total) === 35000, `${moTa(cm)} · ${cm.j.total}`);
    const kh = await khach();
    const vma = 'CL1V' + (++soMa);
    await ghiDb(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, valid_to, is_active, ap_dung, ap_dung_ids)
      VALUES (?, 'percent', 10, 0, 0, 1, 0, '2099-12-31', 1, 'tat_ca', NULL)`, [vma]);
    await ghiDb("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at) VALUES (?, ?, 'available', ?, '2099-12-31')", [vma, kh.sdt, getNow()]);
    const cv = await tinhThu([mon(TRA, 1, 'lon')], { customer_phone: kh.sdt, vouchers: [vma] });
    // tay: 45.000 × 10 % = 4.500 → 40.500
    k('C·voucher voucher 10 % (khuôn quà đổi điểm) trên 1 ly L → giảm 4.500, tổng 40.500', Number(cv.j.total) === 40500, `${moTa(cv)} · ${cv.j.total}`);
    const kd = await khach();
    const bd = await banTM([mon(TRA, 1, 'lon')], { customer_phone: kd.sdt });
    const diem = await so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [bd.j.order?.id]);
    // tay: trả 45.000, 1 điểm / 1.000đ → 45 điểm
    k('C·điểm khách mua 1 L trả 45.000 → 45 điểm', la(bd, 200) && diem === 45, `${moTa(bd)} · ${diem}`);
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', '08:00'], ['flash_end', '11:00'], ['flash_percent', 20], ['flash_product_keys', JSON.stringify([maCua(TRA)])]]) await datCaiDat(key, v);
    const f = await tinhThu([mon(TRA, 1), mon(TRA, 1, 'lon')]);
    await datCaiDat('flash_enabled', 'false');
    // tay: Giờ vàng 20 %: M 35.000 → 28.000 · L 45.000 → 36.000 · tổng 64.000
    k('D1 Giờ vàng 20 %: M 28.000 · L 36.000 · tổng 64.000', Number(f.j.total) === 64000 && f.j.items?.[0]?.flash_unit_price === 28000
      && f.j.items?.[1]?.flash_unit_price === 36000, `${f.j.total} · ${JSON.stringify((f.j.items || []).map((x) => x.flash_unit_price))}`);
    // D2 — gói chỉ cỡ Thường: quầy đang chặn gói ở cửa taoDon (GOI_TAM_DUNG) → gọi thẳng taoDonGoc (khuôn thu_BOMANCU1 / gia_lap/donCu.js)
    const pkg = Number((await ghiDb(`INSERT INTO pos_packages (code, name, price, unit, total_qty, package_items, is_active) VALUES ('GOI-CL1', 'Gói CL1', 300000, 'ly', 10, NULL, 1)`)).lastInsertRowid);
    const { taoDonGoc } = require(R('orders.js'));
    const goiThang = async (co) => {
      const kg = await khach();
      let kq = { status: 200, j: null };
      const res = { status(s) { kq.status = s; return this; }, json(j) { kq.j = j; return this; } };
      imLang();
      try {
        await taoDonGoc({ body: { customer_phone: kg.sdt, customer_name: 'Khách gói', items: [{ ...mon(TRA, 1, co), from_package: true }], package_buy: { package_id: pkg },
          payment_method: 'cash', cash_amount: 300000, cash_received: 300000 }, user: { username: 'chu', id: nguoi.chu, role: 'owner' } }, res, null);
      } finally { noiLai(); }
      return kq;
    };
    const g1 = await goiThang('lon');
    const g2 = await goiThang(undefined);
    k('D2 gói: lấy từ gói cỡ L → 400 GOI_CHI_CO_THUONG', g1.status === 400 && g1.j?.code === 'GOI_CHI_CO_THUONG', `${g1.status} · ${g1.j?.code} · ${g1.j?.error}`);
    k('D2b gói: lấy từ gói không gửi cỡ (= Thường) → vẫn 0đ như cũ (K5)', g2.status === 200 && g2.j?.success !== false
      && (await dongDon(g2.j?.order?.id)).some((d) => d.product_id === TRA.id && Number(d.unit_price) === 0), `${g2.status} · ${g2.j?.code} · ${g2.j?.error}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Kho: công thức × hệ số cỡ — kiểm, giữ, trừ, huỷ');
  await chay('E', async () => {
    const t0 = await tonNL(nlTra);
    const e1 = await banTM([mon(TRA, 3, 'lon')]);
    // tay: 0,015 kg × 3 ly × 1,4 = 0,063 kg
    k('E1 3 ly L trà (15 g, hệ số 1,4) → trừ 0,063 kg', la(e1, 200) && gan(t0 - (await tonNL(nlTra)), 0.063), `${moTa(e1)} · ${t0 - (await tonNL(nlTra))}`);
    const b0 = await tonNL(nlBot), g0 = await tonNL(nlGung);
    await banTM([mon(BOT, 1, 'lon')]);
    await banTM([mon(GUNG, 2, 'lon')]);
    // tay: 0,007 × 1,4 = 0,0098 · 0,3 × 2 × 1,25 = 0,75
    k('E2 số lẻ: 7 g × 1 L → 9,8 g; hệ số riêng 1,25 × 2 ly × 0,3 kg → 0,75 kg', gan(b0 - (await tonNL(nlBot)), 0.0098) && gan(g0 - (await tonNL(nlGung)), 0.75),
      `${b0 - (await tonNL(nlBot))} · ${g0 - (await tonNL(nlGung))}`);
    const n0 = await tonSP(NEP.id), tr0 = await tonNL(nlTra);
    const e2c = await banTM([mon(TRA, 2, 'lon', [[NEP, 1]])]);
    // tay: topping 1 phần × 2 ly = 2 phần nếp (KHÔNG nhân 1,4) · trà 0,015 × 2 × 1,4 = 0,042
    k('E2b topping trong ly L KHÔNG nhân hệ số: 2 ly → 2 phần nếp; trà 0,042 kg', la(e2c, 200) && gan(n0 - (await tonSP(NEP.id)), 2) && gan(tr0 - (await tonNL(nlTra)), 0.042),
      `${moTa(e2c)} · ${n0 - (await tonSP(NEP.id))} · ${tr0 - (await tonNL(nlTra))}`);
    const s0 = await tonSP(BANH.id);
    await banTM([mon(BANH, 1, 'lon')]);
    // tay (chat §9 câu 1): làm sẵn L = 1,4 phần lô
    k('E2c món LÀM SẴN cỡ L → trừ 1,4 phần lô (cùng luật × hệ số)', gan(s0 - (await tonSP(BANH.id)), 1.4), String(s0 - (await tonSP(BANH.id))));
    const p2l = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'payos', don: { items: [mon(HIEM, 2, 'lon')] } });
    const p2m = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'payos', don: { items: [mon(HIEM, 2)] } });
    // tay: tồn 0,02 kg · 2 M cần 0,02 (đủ) · 2 L cần 0,028 (thiếu)
    k('E4 đủ cho 2 ly M mà thiếu cho 2 ly L → phiên 2 L 400 THIEU_NGUYEN_LIEU, phiên 2 M được', la(p2l, 400, 'THIEU_NGUYEN_LIEU') && la(p2m, 200), `${moTa(p2l)} · ${moTa(p2m)}`);
    if (p2m.j.phien?.id) await goi('chu', 'POST', `/pos/thanh-toan/phien/${p2m.j.phien.id}/huy`, {});
    const giu = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'payos', don: { items: [mon(HIEM, 1, 'lon')] } });
    const chan = await banTM([mon(HIEM, 1)]);
    // tay: phiên giữ 0,014 → còn 0,006 < 0,01 của 1 ly M
    k('E3 phiên chờ trả giữ 1 ly L (0,014) → quầy bán 1 ly M (0,01) bị THIEU_NGUYEN_LIEU', la(giu, 200) && la(chan, 400, 'THIEU_NGUYEN_LIEU'), `${moTa(giu)} · ${moTa(chan)}`);
    if (giu.j.phien?.id) await goi('chu', 'POST', `/pos/thanh-toan/phien/${giu.j.phien.id}/huy`, {});
    const h0 = await tonNL(nlTra);
    const bh = await banTM([mon(TRA, 2, 'lon')]);
    const giua = await tonNL(nlTra);
    const huy = await goi('chu', 'PUT', `/pos/orders/${bh.j.order?.id}/cancel`, { reason: 'Thử CO-LY-1' });
    const bx = await banTM([mon(TRA, 1, 'lon')]);
    const x0 = await tonNL(nlTra);
    const xoa = await goi('chu', 'DELETE', `/pos/orders/${bx.j.order?.id}`);
    // tay: 2 L = 0,042 trừ rồi trả lại đủ; 1 L = 0,021
    k('E5 huỷ đơn 2 L → trà về đúng số trước bán (đã trừ 0,042)', la(huy, 200) && gan(h0 - giua, 0.042) && gan(await tonNL(nlTra), h0), `${moTa(huy)} · ${h0 - giua} · ${(await tonNL(nlTra)) - h0}`);
    k('E5b xoá đơn 1 L → trà về đúng (đã trừ 0,021)', xoa.status < 300 && gan((await tonNL(nlTra)) - x0, 0.021), `${moTa(xoa)} · ${(await tonNL(nlTra)) - x0}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] In: bill · tem · phiếu pha chế · in lại · màn khách · danh sách đơn');
  await chay('F', async () => {
    const b = await banTM([mon(TRA, 1), mon(TRA, 1, 'lon')]);
    const hd = (await goi('chu', 'GET', `/pos/hoa-don/${b.j.order?.id}`)).j.hoa_don;
    k('F1 bill: dòng "Trà Sen CL1 (M)" và "Trà Sen CL1 (L)"', hd?.mon?.[0]?.ten === 'Trà Sen CL1 (M)' && hd?.mon?.[1]?.ten === 'Trà Sen CL1 (L)', JSON.stringify(hd?.mon?.map((m) => m.ten)));
    const don = (await goi('chu', 'GET', `/pos/orders/${b.j.order?.id}`)).j;
    const P = await import(pathToFileURL(path.join(KHACH_SRC, 'utils', 'inPhieu.js')).href);
    const cfg = P.docBoIn({});
    const tem = P.dungTem(don, {}, cfg);
    k('F2 tem ly: "Trà Sen CL1 · THƯỜNG" và "Trà Sen CL1 · LỚN"', tem.length === 2 && tem[0].ten === 'Trà Sen CL1 · THƯỜNG' && tem[1].ten === 'Trà Sen CL1 · LỚN',
      JSON.stringify(tem.map((t) => t.ten)));
    const pc = P.dungPhieuPhaChe(don, {}, cfg);
    const dongPc = pc?.dong || [];
    k('F3 phiếu pha chế: M và L cùng món là HAI dòng, dòng L có "LỚN"', dongPc.length === 2 && dongPc.some((d) => /LỚN/.test(d.ten)) && dongPc.some((d) => /THƯỜNG/.test(d.ten)),
      JSON.stringify(pc));
    const temLai = P.dungTem(don, {}, cfg, true);
    const hd2 = (await goi('chu', 'GET', `/pos/hoa-don/${b.j.order?.id}`)).j.hoa_don;
    k('F4 in lại giữ đúng cỡ (tem + bill)', temLai[1]?.ten === 'Trà Sen CL1 · LỚN' && hd2?.mon?.[1]?.ten === 'Trà Sen CL1 (L)', JSON.stringify(temLai.map((t) => t.ten)));
    const cu = await banTM([mon(CAM, 1)]);
    await ghiDb('UPDATE pos_order_items SET co_ma = NULL, co_ten = NULL, co_ten_ngan = NULL WHERE order_id = ?', [cu.j.order?.id]);
    const hdCu = (await goi('chu', 'GET', `/pos/hoa-don/${cu.j.order?.id}`)).j.hoa_don;
    const donCu = (await goi('chu', 'GET', `/pos/orders/${cu.j.order?.id}`)).j;
    k('K5b đơn cũ (cột cỡ NULL) in lại được: bill "Nước Cam CL1", tem "Nước Cam CL1"', hdCu?.mon?.[0]?.ten === 'Nước Cam CL1' && P.dungTem(donCu, {}, cfg, true)[0]?.ten === 'Nước Cam CL1',
      JSON.stringify(hdCu?.mon));
    const ds = (await goi('chu', 'GET', '/pos/orders')).j.orders || [];
    const o = ds.find((x) => x.id === b.j.order?.id);
    k('F6 danh sách đơn (mon_tom) có "(L)"', /Trà Sen CL1 \(L\)/.test(o?.mon_tom || ''), o?.mon_tom);
    const mk = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
    await ghiDb("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES ('quay_cl1', '000000', '2099-12-31T00:00:00', ?)", [getNow()]);
    const phk = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { items: [mon(TRA, 1, 'lon')] } });
    imLang();
    try { await mk.baoPhien('quay_cl1', phk.j.phien?.id, 'chu'); } finally { noiLai(); }
    const hien = JSON.parse((await mot("SELECT hien FROM pos_man_khach_quay WHERE id = 'quay_cl1'"))?.hien || '{}');
    k('F5 màn khách: dòng "Trà Sen CL1 (L)" 45.000', hien.mon?.[0]?.ten === 'Trà Sen CL1 (L)' && hien.mon[0].thanh_tien === 45000, JSON.stringify(hien.mon));
    if (phk.j.phien?.id) await goi('chu', 'POST', `/pos/thanh-toan/phien/${phk.j.phien.id}/huy`, {});
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] App / web — /api/kh/menu co[] · báo giá / đặt đơn nhận co');
  await chay('H', async () => {
    const menu = (await goi(null, 'GET', '/kh/menu')).j.data || [];
    const tra = menu.find((x) => x.ma === maCua(TRA)), cam = menu.find((x) => x.ma === maCua(CAM));
    k('H1 menu: Trà co[] 2 phần tử (gốc đầu, L 45.000, gia_hang theo cỡ), gia = giá Thường; Cam co null', Array.isArray(tra?.co) && tra.co.length === 2
      && tra.co[0].ma === 'thuong' && tra.co[0].gia === 35000 && tra.co[1].ma === 'lon' && tra.co[1].gia === 45000 && tra.co[1].ten === 'Lớn' && tra.co[1].ten_ngan === 'L'
      && tra.co[1].gia_hang?.find((g) => g.hang_id === vang)?.gia === 40500 && tra.gia === 35000 && cam?.co === null, JSON.stringify({ t: tra?.co, c: cam?.co }));
    k('H1b menu KHÔNG lộ hệ số nguyên liệu (danh sách trắng ma/ten/ten_ngan/gia/gia_hang/uu_dai — uu_dai: KH-CO-2 v56)', Array.isArray(tra?.co)
      && tra.co.every((c) => JSON.stringify(Object.keys(c).sort()) === JSON.stringify(['gia', 'gia_hang', 'ma', 'ten', 'ten_ngan', 'uu_dai'])), JSON.stringify(tra?.co));
    const kh = await khach();
    const than = { mon: [{ ma: maCua(TRA), so_luong: 1, co: 'lon' }], cach_nhan: 'tai_quan' };
    const bg = await goi(null, 'POST', '/kh/gio/bao-gia', than, kh.tk);
    k('H2 báo giá App cỡ L → tổng 45.000, dòng mang co lon', la(bg, 200) && Number(bg.j.tong) === 45000 && bg.j.dong?.[0]?.co === 'lon', `${moTa(bg)} · ${bg.j.tong} · ${JSON.stringify(bg.j.dong)}`);
    await goi('chu', 'POST', '/pos/wallets/topup', { phone: kh.sdt, amount: 300000, customer_name: 'Khách CL1', payment_method: 'cash' });
    await goi('chu', 'POST', '/pos/thanh-toan/pin', { phone: kh.sdt, pin: '1357', pin_lai: '1357' });
    const dv = await goi(null, 'POST', '/kh/don', { ...than, khoa_gui: 'cl1-' + ngauNhien().slice(0, 16), cach_tra: 'vi', pin: '1357', tong_da_xem: 45000 }, kh.tk);
    const DA = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
    const oId = (await DA.dsQuay()).find((x) => x.ma === dv.j.ma_don)?.oid ?? -1;   // ma_don = mã App; đơn thật lấy qua màn Đơn App của quầy
    const dApp = (await dongDon(oId))[0];
    k('H2b đặt đơn App (ví + PIN) cỡ L → đơn thật giá 45.000, cỡ L', la(dv, 200) && Number(dApp?.unit_price) === 45000 && dApp?.co_ma === 'lon', `${moTa(dv)} · ${dApp?.unit_price} · ${dApp?.co_ma}`);
    const h3 = await goi(null, 'POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(TRA), so_luong: 1, co: 5 }], cach_nhan: 'tai_quan' }, kh.tk);
    const h3b = await goi(null, 'POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(TRA), so_luong: 1, co: 'x'.repeat(21) }], cach_nhan: 'tai_quan' }, kh.tk);
    k('H3 co sai kiểu (số) / quá 20 ký tự → 400 YEU_CAU_KHONG_HOP_LE (chặn ở cửa App, trước khi tính đơn)', la(h3, 400, 'YEU_CAU_KHONG_HOP_LE')
      && la(h3b, 400, 'YEU_CAU_KHONG_HOP_LE'), `${moTa(h3)} · ${moTa(h3b)}`);
    const h6 = await goi(null, 'POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(CAM), so_luong: 1, co: 'lon' }], cach_nhan: 'tai_quan' }, kh.tk);
    k('H6 App gửi cỡ món không bán → 400 CO_KHONG_BAN (mã giữ nguyên tới App)', la(h6, 400, 'CO_KHONG_BAN'), moTa(h6));
    const k5c = await goi(null, 'POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(TRA), so_luong: 1 }], cach_nhan: 'tai_quan' }, kh.tk);
    k('K5c App cũ không gửi co → Thường 35.000', la(k5c, 200) && Number(k5c.j.tong) === 35000, `${moTa(k5c)} · ${k5c.j.tong}`);
    // băm giỏ của thân KHÔNG có co — số chụp trên gốc 342f11d (khoá gửi App cũ đang sống không được lệch)
    const thanCu = { mon: [{ ma: 'tea_1', so_luong: 2, ghi_chu: 'ít đá' }], ma_giam: null, cach_nhan: 'tai_quan', cach_tra: 'qr' };
    k('H4 băm giỏ thân KHÔNG co giữ nguyên như gốc; thân có co băm khác', DA.bamGio(thanCu) === BAM_GOC
      && DA.bamGio({ ...thanCu, mon: [{ ...thanCu.mon[0], co: 'lon' }] }) !== BAM_GOC, DA.bamGio(thanCu));
    const qr = await goi(null, 'POST', '/kh/don', { ...than, khoa_gui: 'cl1-' + ngauNhien().slice(0, 16), cach_tra: 'qr', tong_da_xem: 45000 }, kh.tk);
    const chuaTra = ((await goi(null, 'GET', '/kh/don', undefined, kh.tk)).j.data || []).find((x) => x.ma === qr.j.ma_don);
    const daTra = ((await goi(null, 'GET', '/kh/don', undefined, kh.tk)).j.data || []).find((x) => x.ma === dv.j.ma_don);
    k('F7 đơn App CHƯA trả và ĐÃ trả cùng tên dòng "Trà Sen CL1 (L)"', la(qr, 200) && chuaTra?.mon_dau === 'Trà Sen CL1 (L)' && daTra?.mon_dau === 'Trà Sen CL1 (L)',
      `${moTa(qr)} · ${chuaTra?.mon_dau} · ${daTra?.mon_dau}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] Quầy — hàm thuần màn Bán hàng (client/src/pages/BanHang/tinh.js)');
  await chay('G', async () => {
    const T = await import(pathToFileURL(path.join(KHACH_SRC, 'pages', 'BanHang', 'tinh.js')).href);
    const m = { product_id: 7, topping: [], note: '' };
    k('G1 khoá gộp dòng giỏ: cùng món khác cỡ → HAI dòng; cùng cỡ → một', T.khoaGop({ ...m, co: 'thuong' }) !== T.khoaGop({ ...m, co: 'lon' })
      && T.khoaGop({ ...m, co: 'lon' }) === T.khoaGop({ ...m, co: 'lon' }), `${T.khoaGop({ ...m, co: 'thuong' })} · ${T.khoaGop({ ...m, co: 'lon' })}`);
    const than = T.thanTinhThu([{ ...m, sx_product_type: 'pos', sx_product_id: 7, quantity: 1, co: 'lon' }, { ...m, product_id: 8, quantity: 1 }], null, '');
    k('G2 thân gửi máy chủ mang co của dòng (dòng món một cỡ không có co)', than.items[0].co === 'lon' && !('co' in than.items[1]), JSON.stringify(than.items));
    const mon = { id: 7, name: 'Trà', price: 35000 };
    const L = T.monTheoCo?.(mon, { ma: 'lon', ten_ngan: 'L', gia: 45000 });
    k('G3 chạm nút cỡ L → món mang giá cỡ + tên "Trà (L)" + mã cỡ; không cỡ → món y nguyên', L?.price === 45000 && L.name === 'Trà (L)' && L.co_chon === 'lon'
      && L.id === 7 && T.monTheoCo?.(mon, null) === mon, JSON.stringify(L));
    const C = await import(pathToFileURL(path.join(KHACH_SRC, 'pages', 'Kho', 'chung.js')).href);
    const dlG = { san_pham: [], nhom_mon: [{ ma: 'tea', ten: 'Trà' }], don_vi_ban: [] };
    const o1 = C.oCua({ id: 7, name: 'Trà', category: 'tea', price: 35000, co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }] }, dlG);
    const o2 = C.oCua({ id: 8, name: 'Cà phê', category: 'tea', price: 20000 }, dlG);
    k('G4 màn sửa món nạp bảng cỡ: món có cỡ → bật "nhiều cỡ" + giá / hệ số; món cũ không cỡ → tắt, bảng rỗng', o1.co_nhieu === true
      && JSON.stringify(o1.co) === JSON.stringify([{ ma: 'lon', gia: '45000', he_so: '1.4' }]) && o2.co_nhieu === false && o2.co.length === 0, JSON.stringify([o1.co, o2.co]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[J] Báo cáo bán theo món — tách theo cỡ, tổng không lệch');
  await chay('J', async () => {
    const r = await goi('chu', 'GET', '/pos/reports/products?from=2026-12-11&to=2026-12-11');
    const ds = Array.isArray(r.j) ? r.j : [];   // GET /reports/products trả MẢNG
    const m = ds.find((x) => x.product_name === 'Trà Sen CL1 (M)'), l = ds.find((x) => x.product_name === 'Trà Sen CL1 (L)');
    const tong = await so(`SELECT COALESCE(SUM(oi.total_price), 0) FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id
      WHERE o.status = 'completed' AND oi.product_id = ? AND DATE(o.created_at) = '2026-12-11'`, [TRA.id]);
    k('J1 báo cáo: Trà (M) và Trà (L) hai dòng', la(r, 200) && !!m && !!l && m.co_ma === 'thuong' && l.co_ma === 'lon', JSON.stringify(ds.filter((x) => x.product_id === TRA.id)));
    k('J2 Σ doanh thu hai dòng = Σ total_price các dòng trà (không lệch)', Number(m?.total_revenue) + Number(l?.total_revenue) === tong, `${m?.total_revenue} + ${l?.total_revenue} vs ${tong}`);
    const d = await goi('chu', 'GET', '/pos/reports/daily?date=2026-12-11');
    const top = (d.j.top_products || []).filter((x) => /Trà Sen CL1/.test(x.product_name));
    k('J1b bán chạy trong ngày cũng tách cỡ (hai dòng trà)', top.length === 2, JSON.stringify(top));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[R] Đền / sự cố theo cỡ — đường TIỀN song song');
  await chay('R', async () => {
    const b = await banTM([mon(TRA, 1), mon(TRA, 1, 'lon')]);
    const den = (co_ma, tien) => goi('chu', 'POST', '/pos/damages', { order_id: b.j.order?.id, product_code: TRA.code, ...(co_ma ? { co_ma } : {}), quantity: 1,
      reason: 'damaged', action: 'refund', refund_amount: tien });
    // tay: ly M khách trả 35.000 → đền tối đa 35.000; ly L 45.000
    const r1 = await den('thuong', 45000);
    k('R1a đền 1 ly M 45.000 → 400 VUOT_GIA (trần = 35.000 đã trả cho ly M)', la(r1, 400, 'VUOT_GIA'), moTa(r1));
    const r2 = await den('thuong', 35000);
    const r3 = await den('lon', 45000);
    k('R1b đền ly M 35.000 → được · ly L 45.000 → được', la(r2, 200) && la(r3, 200), `${moTa(r2)} · ${moTa(r3)}`);
    const log = await q('SELECT co_ma, unit_price, product_name FROM pos_damage_logs WHERE order_id = ? ORDER BY id', [b.j.order?.id]);
    k('R1d sổ hàng hỏng ghi đúng cỡ + giá từng cỡ', log.length === 2 && log[0].co_ma === 'thuong' && Number(log[0].unit_price) === 35000
      && log[1].co_ma === 'lon' && Number(log[1].unit_price) === 45000, JSON.stringify(log));
    const c = await banTM([mon(CAM, 1)]);
    const r4 = await goi('chu', 'POST', '/pos/damages', { order_id: c.j.order?.id, product_code: CAM.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000 });
    k('R1c đơn món một cỡ đền như cũ (không gửi cỡ)', la(r4, 200), moTa(r4));
    // Soát vòng 2: co_ma '' = không gửi cỡ (MỘT vị từ cho câu SQL và phép trần) — món một cỡ đền được, sổ ghi cỡ NULL
    const c2 = await banTM([mon(CAM, 1)]);
    const r4b = await goi('chu', 'POST', '/pos/damages', { order_id: c2.j.order?.id, product_code: CAM.code, co_ma: '', quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000 });
    const l4b = await mot('SELECT co_ma FROM pos_damage_logs WHERE order_id = ?', [c2.j.order?.id]);
    k('R1g gửi co_ma rỗng cho món một cỡ → như không gửi: đền 20.000 được, sổ cỡ NULL', la(r4b, 200) && l4b && l4b.co_ma === null, `${moTa(r4b)} · ${JSON.stringify(l4b)}`);
    // Soát vòng 1: sai cỡ ≠ topping trong ly — lời + mã đúng tình huống; topping trong ly vẫn báo theo ly (K5)
    const tp = await banTM([mon(TRA, 1, undefined, [[NEP, 1]]), mon(TRA, 1, 'lon', [[NEP, 2]])]);
    const ghiNhan = (co_ma, code = TRA.code) => goi('chu', 'POST', '/pos/damages', { order_id: tp.j.order?.id, product_code: code, ...(co_ma ? { co_ma } : {}),
      quantity: 1, reason: 'damaged', action: 'none' });
    const r1e = await ghiNhan(NHO);
    const r1f = await ghiNhan(null, NEP.code);
    k('R1e đơn có Trà M + L, báo cỡ Nhỏ (không có trong đơn) → 400 CO_KHONG_HOP_LE; báo topping trong ly → 400 TOPPING_BAO_THEO_LY', la(r1e, 400, 'CO_KHONG_HOP_LE')
      && la(r1f, 400, 'TOPPING_BAO_THEO_LY'), `${moTa(r1e)} · ${moTa(r1f)}`);
    const r2m = await ghiNhan('thuong');
    const r2l = await ghiNhan('lon');
    const hl = await q('SELECT co_ma, unit_price FROM pos_damage_logs WHERE order_id = ? ORDER BY id', [tp.j.order?.id]);
    // tay: ly M 35.000 + 1 nếp 10.000 = 45.000 · ly L 45.000 + 2 nếp 20.000 = 65.000 (topping của ly NÀO tính cho ly đó)
    k('R2 giá trị hàng hỏng 1 ly = ly + topping của CHÍNH cỡ đó: M 45.000 · L 65.000', la(r2m, 200) && la(r2l, 200) && hl.length === 2
      && Number(hl[0].unit_price) === 45000 && Number(hl[1].unit_price) === 65000, `${moTa(r2m)} · ${moTa(r2l)} · ${JSON.stringify(hl)}`);
    const tk = (await goi('chu', 'GET', '/pos/damages/stats')).j.byProduct || [];
    const traTk = tk.filter((d) => d.product_code === TRA.code).map((d) => `${d.co_ma}|${d.product_name}|${d.total_qty}`).sort();
    // tay: tháng này Trà M báo 2 lần (R1b + R2), Trà L 2 lần
    k('R4 thống kê hàng hỏng tháng tách theo cỡ, nhãn đúng cỡ', JSON.stringify(traTk) === JSON.stringify([`lon|${TRA.ten} (L)|2`, `thuong|${TRA.ten} (M)|2`]),
      JSON.stringify(traTk));
    const g = await banTM([mon(TRA, 1), mon(TRA, 1, 'lon')]);
    const gh = require(path.join(MAY_CHU, 'utils', 'giaoHang.js'));
    const o = await mot('SELECT * FROM pos_orders WHERE id = ?', [g.j.order?.id]);
    imLang();
    try { await gh.chotHuyGiao(db, { c: { id: -1, trang_thai: 'x' }, doDaPha: 'bo_di' }, o, { id: nguoi.chu, username: 'chu' }, getNow()); } finally { noiLai(); }
    const hh = await q('SELECT co_ma, unit_price, quantity FROM pos_damage_logs WHERE order_id = ? ORDER BY unit_price', [o.id]);
    k('R3 huỷ đơn giao "bỏ đi" M + L → hai dòng hàng hỏng đúng giá từng cỡ', hh.length === 2 && Number(hh[0].unit_price) === 35000 && Number(hh[1].unit_price) === 45000,
      JSON.stringify(hh));
  });

  // ═════════════════════════════════════════════════════════════════════════
  // Soát vòng 1–2: các luồng hợp lệ của kế hoạch §6 chưa có ca riêng
  muc('[K5·§6] Topping bán riêng · Bán không kiểm kho với L · ẩn cỡ L khi món còn dùng');
  await chay('K5·§6', async () => {
    await luuMon(NEP, { gia_ban_rieng: 12000 });
    const tr = await banTM([mon(NEP, 1)]);
    const dTr = await mot('SELECT unit_price, product_name, co_ma FROM pos_order_items WHERE order_id = ?', [tr.j.order?.id]);
    k('K5d topping bán riêng (món một cỡ) qua tra cỡ → 200, giá bán riêng 12.000, tên không hậu tố, cỡ NULL', la(tr, 200) && Number(dTr?.unit_price) === 12000
      && dTr?.product_name === 'Nếp CL1' && dTr?.co_ma === null, `${moTa(tr)} · ${JSON.stringify(dTr)}`);
    const h0 = await tonNL(nlHiem);
    await ghiDb("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('ban_khong_kiem_kho', '1')");
    let bk;
    try { bk = await banTM([mon(HIEM, 3, 'lon')]); } finally { await ghiDb("UPDATE pos_settings SET value = '0' WHERE key = 'ban_khong_kiem_kho'"); }
    // tay: 3 L cần 0,042 > tồn — công tắc bật thì không chặn, không trừ
    k('K5e Bán không kiểm kho bật: 3 ly L món thiếu nguyên liệu → 200, giá L 32.000/ly, kho không đổi', la(bk, 200) && Number(bk.j.order?.total) === 96000
      && gan(await tonNL(nlHiem), h0), `${moTa(bk)} · ${bk.j.order?.total} · ${h0} → ${await tonNL(nlHiem)}`);
    const dsCo = await coLy('chu');
    const an = await ghiCoLy(dsCo.map((c) => (c.ma === 'lon' ? { ...c, hien: 0 } : c)));
    const menuAn = (await menuQuay()).find((p) => p.id === TRA.id);
    const banAn = await banTM([mon(TRA, 1, 'lon')]);
    const hien = await ghiCoLy(dsCo);
    k('K5f chủ quán ẨN cỡ L khi món còn dùng → 200 (ẩn được); lúc ẩn menu không còn L, bán L → 400 CO_KHONG_BAN; hiện lại → 200', la(an, 200) && la(hien, 200)
      && !(menuAn?.co || []).some((c) => c.ma === 'lon') && la(banAn, 400, 'CO_KHONG_BAN'), `${moTa(an)} · ${JSON.stringify(menuAn?.co)} · ${moTa(banAn)} · ${moTa(hien)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[2N] Hai người cùng bấm');
  await chay('2N', async () => {
    const [a, b] = await Promise.all([banTM([mon(DUA, 1, 'lon')], {}, 'chu'), banTM([mon(DUA, 1, 'lon')], {}, 'ql')]);
    const qua = [a, b].filter((r) => r.status === 200).length;
    // tay: tồn 0,014 = đúng 1 ly L
    k('2a hai quầy cùng bán 1 ly L cho phần dừa cuối → một qua, một 400, kho không âm', qua === 1 && [a, b].some((r) => la(r, 400, 'THIEU_NGUYEN_LIEU'))
      && (await tonNL(nlDua)) > -1e-9 && gan(await tonNL(nlDua), 0), `${moTa(a)} · ${moTa(b)} · ${await tonNL(nlDua)}`);
    const [t, o] = await Promise.all([luuMon(BOT, { co: [] }), banTM([mon(BOT, 1, 'lon')])]);
    const dong = await q('SELECT co_ma, unit_price FROM pos_order_items WHERE product_id = ?', [BOT.id]);
    k('2b chủ quán tắt cỡ L đúng lúc quầy bán L → đơn hoặc ghi L giá 26.000, hoặc 400; KHÔNG có dòng L giá khác / dòng giá L không cỡ',
      la(t, 200) && (o.status === 200 || la(o, 400, 'CO_KHONG_BAN')) && dong.every((d) => (d.co_ma === 'lon') === (Number(d.unit_price) === 26000)),
      `${moTa(t)} · ${moTa(o)} · ${JSON.stringify(dong)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A4 · A7] Cỡ đang có món dùng không xoá được · sao lưu mang bảng mới');
  await chay('A4', async () => {
    const ds = (await coLy()).map(({ ma, ten, ten_ngan, he_so_mac_dinh, hien }) => ({ ma, ten, ten_ngan, he_so_mac_dinh, hien }));
    const a4 = await ghiCoLy(ds.filter((c) => c.ma !== 'lon'));
    k('A4 xoá cỡ Lớn khi còn món dùng → 409 CO_DANG_DUNG, dữ liệu không đổi', la(a4, 409, 'CO_DANG_DUNG') && (await coLy()).some((c) => c.ma === 'lon'), moTa(a4));
    await luuMon(TRA, { co: [{ ma: 'lon', gia: 45000 }] });   // bỏ cỡ Nhỏ khỏi món Trà → không còn món nào dùng Nhỏ
    const a4b = await ghiCoLy(ds.filter((c) => c.ma !== NHO));
    k('A4b xoá cỡ Nhỏ (không món nào dùng) → 200', la(a4b, 200) && !(await coLy()).some((c) => c.ma === NHO), moTa(a4b));
    const backup = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    k('A7 sao lưu có bảng pos_co_ly + pos_mon_co', /name: 'pos_co_ly'/.test(backup) && /name: 'pos_mon_co'/.test(backup));
    // A7b chạy THẬT "Sao lưu toàn bộ" (vòng 1: nhãn trang có "/" làm Excel ném lỗi → 500 cả tệp — A7 dò chữ không bắt được)
    const XLSX = require(path.join(__dirname, '..', 'node_modules', 'xlsx'));
    const sl = await fetch(goc + '/pos/backup/export-all', { headers: { Authorization: 'Bearer ' + the.chu } });
    const wb = sl.status === 200 ? XLSX.read(Buffer.from(await sl.arrayBuffer()), { type: 'buffer' }) : null;
    const dongTrang = (ten) => (wb?.Sheets[ten] ? XLSX.utils.sheet_to_json(wb.Sheets[ten]) : []);
    k('A7b "Sao lưu toàn bộ" chạy (200) — trang "Cỡ ly" có Thường + Lớn, trang giá từng cỡ có dòng Trà Lớn 45.000',
      dongTrang('Cỡ ly').length === 2 && dongTrang('Giá và hệ số từng cỡ').some((d) => Number(d.san_pham_id) === TRA.id && d.co_ma === 'lon' && Number(d.gia) === 45000),
      `HTTP ${sl.status} · ${wb ? wb.SheetNames.filter((s) => /cỡ/i.test(s)).join(', ') : ''}`);
  });

  sv.close(); svGia.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
const BAM_GOC = 'bf7de341ed44d5e468b0fd3a60d41cdd53fd4a742efd8580d113f07cd3a0f753';   // = sha256(JSON [[["tea_1",2,"ít đá"]],null,"tai_quan","qr"]) — công thức gốc 8f9b27e
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
