#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TOPPING-2 — số phần tối đa mỗi topping nằm trong Cài đặt (mặc định 10, trần 20), không còn "3" viết cứng
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_TOPPING2.js  [--may-chu <thư mục server>]
 *  Khuôn thu_TOPPING1.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò, payOS giả.
 *  Mọi số tiền so với SỐ TÍNH TAY ghi ngay cạnh ca (KHUON_LOI K3 bổ sung 11.11) — không chép công thức của máy chủ.
 *  Mỗi ca ranh giới có CẶP "ngay dưới" (đạt) + "ngay trên" (lỗi) — nới `>` thành `>=` hay `+ 1` đều đỏ.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/TOPPING-2/dot_bien.py)
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const GOC_BAN = path.dirname(MAY_CHU);   // bản sao đột biến mang client/src + HOP_DONG cạnh server
const KHACH_SRC = path.join(GOC_BAN, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_topping2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_tp2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_tp2_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.topping2.local/tra-ve';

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
const docTep = (...p) => { try { return fs.readFileSync(path.join(GOC_BAN, ...p), 'utf8'); } catch { return ''; } };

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
  datGio('2026-11-30T08:00:00');
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['products', 'orders', 'wallets', 'settings', 'backup', 'damages', 'flash', 'tiers', 'membership']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/pos/hoa-don', require(R('hoaDon.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/payos/webhook', tt.webhook);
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
  for (const [ai, ten, vaiTro] of [['ql', 'ql_tp2', 'manager'], ['nv', 'nv_tp2', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 0)");
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'manage_settings', 0)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body, tkKhach) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (tkKhach) headers.Authorization = 'Bearer ' + tkKhach;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const chuoi = await r.text();
      let j = {}; try { j = JSON.parse(chuoi); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, value) => ghiDb(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['nhandiem_enabled', '0'],
    ['thanh_toan_payos_bat_buoc', '0'], ['gio_hd_lich', ''], ['gio_hd_ngung_truoc_phut', '0']]) await datCaiDat(a, b);
  datGio('2026-11-30T09:00:00');

  console.log('\nTHỬ TOPPING-2 — số phần tối đa mỗi topping theo Cài đặt (mặc định 10, trần 20)');

  // ── Dữ liệu nền ──
  const nhom = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm TP2', 1)")).lastInsertRowid);
  const themNL = async (ten) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES (?, ?, ?, 'kg', 'kg', 1, 1000, '2026-11-01T00:00:00')`, [ten, ten.toLowerCase(), nhom])).lastInsertRowid);
  const nlTra = await themNL('Trà TP2'), nlNep = await themNL('Nếp TP2');
  let soPhieu = 0;
  const phieuNen = async (loai, d) => {
    const id = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc)
      VALUES (?, ?, 'da_duyet', 'nen', ?, 'nen', ?)`, [loai, `TP2-${++soPhieu}`, getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, san_pham_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, ?, ?, NULL, ?, ?)',
      [d.nl ?? null, d.sp ?? null, d.sl, id, getNow()])).lastInsertRowid);
    await ghiDb('INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, ?, ?)',
      [id, d.nl ?? null, d.sp ?? null, lo, d.sl, d.nl ? 'nhap' : 'thanh_pham']);
    return lo;
  };
  await phieuNen('PN', { nl: nlTra, sl: 1000 });
  const taoMon = async (ten, giaTien, category = 'tea') => {
    const r = await goi('chu', 'POST', '/pos/products', { name: ten, price: giaTien, category, unit: 'ly' });
    const p = r.j.product;
    return { id: p.id, code: p.code, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, ten, gia: giaTien };
  };
  const nhomTp = await goi('chu', 'POST', '/pos/products/nhom', { ten: 'Topping TP2' });
  const MA_TP = nhomTp.j.nhom?.ma || 'topping';
  const TRA = await taoMon('Trà Dưỡng Nhan TP2', 45000);
  const CAM = await taoMon('Nước Cam TP2', 20000, 'juice');
  const NEP = await taoMon('Nếp cẩm TP2', 10000, MA_TP);
  for (const m of [TRA, CAM]) await goi('chu', 'PUT', `/pos/kho/san-pham/${m.id}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlTra, luong: 0.01 }] });
  await goi('chu', 'PUT', `/pos/kho/san-pham/${NEP.id}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nlNep, luong: 0.05 }] });
  await phieuNen('PX', { sp: NEP.id, sl: 1000 });
  await goi('chu', 'PUT', `/pos/products/${NEP.id}`, { la_topping: 1 });
  await goi('chu', 'PUT', `/pos/products/${TRA.id}`, { topping_cho_mon: [NEP.id] });
  const maCua = (sp) => `${sp.sx_product_type}_${sp.sx_product_id}`;

  const mon = (sp, sl = 1, topping) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl,
    ...(topping ? { topping: topping.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: n })) } : {}) });
  const tinhThu = (items, them = {}) => goi('chu', 'POST', '/pos/orders/tinh-thu', { items, ...them });
  const tongCua = async (items, them = {}) => Number((await tinhThu(items, them)).j.total);
  const banTM = async (items, them = {}) => {
    const tong = await tongCua(items, them);
    return goi('chu', 'POST', '/pos/orders', { items, payment_method: 'cash', cash_amount: tong, cash_received: tong, ...them });
  };
  const dongDon = (id) => q('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]);
  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(72000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await ghiDb('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách TP2 ' + soSdt, getNow()])).lastInsertRowid);
    return { sdt, id, tk: kyTokenKhach(id) };
  };

  // Khoá Cài đặt: null = chưa có hàng nào; còn lại ghi thẳng CSDL (cho phép giá trị hỏng mà cửa PUT không nhận).
  const datKhoa = (v) => (v === null ? ghiDb("DELETE FROM pos_settings WHERE key = 'topping_toi_da_phan'") : datCaiDat('topping_toi_da_phan', v));
  const docKhoa = async () => (await mot("SELECT value FROM pos_settings WHERE key = 'topping_toi_da_phan'"))?.value;
  const thuPhan = (n) => tinhThu([mon(TRA, 1, [[NEP, n]])]);
  /** Cặp ranh giới: `toiDa` phần ĐẠT, `toiDa + 1` phần → TOPPING_SO_PHAN, lời lỗi ghi đúng số đang áp. */
  const ranhGioi = async (ten, toiDa) => {
    const duoi = await thuPhan(toiDa), tren = await thuPhan(toiDa + 1);
    k(`${ten}: ${toiDa} phần → ĐẠT`, la(duoi, 200), moTa(duoi));
    k(`${ten}: ${toiDa + 1} phần → 400 TOPPING_SO_PHAN, lời lỗi "từ 1 tới ${toiDa} phần"`,
      la(tren, 400, 'TOPPING_SO_PHAN') && String(tren.j.error).includes(`từ 1 tới ${toiDa} phần`), moTa(tren));
  };
  const soTrenMenu = async () => {
    const quay = await goi('chu', 'GET', '/pos/products');
    const spQuay = Array.isArray(quay.j) ? quay.j.find((p) => p.id === TRA.id) : null;
    const app = await goi(null, 'GET', '/kh/menu');
    return { quay: spQuay?.topping_toi_da_phan, app: app.j.topping_toi_da_phan };
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1, A2] Máy chủ chặn theo Cài đặt — ranh giới ngay dưới / ngay trên');
  await chay('A', async () => {
    await datKhoa(null);
    await ranhGioi('T01 chưa cài → mặc định 10', 10);
    const p1 = await thuPhan(1);
    k('T01b chưa cài: 1 phần vẫn đạt (không chặn oan phần nhỏ)', la(p1, 200), moTa(p1));
    await datKhoa(4);
    await ranhGioi('T02 cài 4', 4);
    await datKhoa(1);
    await ranhGioi('T03 cài 1', 1);
    await datKhoa(20);
    await ranhGioi('T04 cài 20 (trần)', 20);
    for (const hong2 of ['abc', '0', '21', '2.5', '', '-3', '1e1', '  ']) {
      await datKhoa(hong2);
      await ranhGioi(`T05 khoá hỏng ${JSON.stringify(hong2)} trong CSDL → như chưa cài`, 10);
    }
    await datKhoa('  7 ');
    await ranhGioi('T05b khoá có khoảng trắng "  7 " → đọc là 7', 7);
    await datKhoa(null);
    const mang = await tinhThu([mon(TRA, 1, [[NEP, 3], [NEP, 3]])]);
    k('T06 vẫn chặn hai dòng topping trong một ly khi món chỉ cho một topping (chặn khác GIỮ NGUYÊN: 400 YEU_CAU_KHONG_HOP_LE)', la(mang, 400, 'YEU_CAU_KHONG_HOP_LE'), moTa(mang));
    const khong = await thuPhan(0);
    k('T06b vẫn chặn 0 phần', la(khong, 400, 'TOPPING_SO_PHAN'), moTa(khong));
    const le = await tinhThu([mon(TRA, 1, [[NEP, 1.5]])]);
    k('T06c vẫn chặn 1,5 phần', la(le, 400, 'TOPPING_SO_PHAN'), moTa(le));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A3] Menu quầy + /api/kh/menu trả đúng số đang áp (luôn số nguyên, không null)');
  await chay('A3', async () => {
    for (const [ten, khoa, mong] of [['chưa cài', null, 10], ['cài 4', 4, 4], ['cài 20', 20, 20], ['khoá hỏng "abc"', 'abc', 10], ['khoá "21"', '21', 10]]) {
      await datKhoa(khoa);
      const s = await soTrenMenu();
      k(`T10 menu quầy (${ten}) = ${mong}, số nguyên`, s.quay === mong && Number.isInteger(s.quay), String(s.quay));
      k(`T11 /api/kh/menu (${ten}) = ${mong}, số nguyên`, s.app === mong && Number.isInteger(s.app), String(s.app));
    }
    await datKhoa(null);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A4] PUT /settings — kiểm khoá topping_toi_da_phan, sai thì không ghi khoá nào');
  await chay('A4', async () => {
    await datKhoa(7);
    await datCaiDat('voucher_toi_da', '3');
    for (const sai of [0, '0', 21, '21', 2.5, 'abc', '-1', '1e1', ' 0 ', true, null]) {
      const r = await goi('chu', 'PUT', '/pos/settings', { settings: { topping_toi_da_phan: sai, voucher_toi_da: '6' } });
      k(`T20 PUT ${JSON.stringify(sai)} → 400 CAI_DAT_KHONG_HOP_LE`, la(r, 400, 'CAI_DAT_KHONG_HOP_LE'), moTa(r));
    }
    k('T20b sau mọi lần bị từ chối: khoá topping còn 7 và khoá đi cùng (voucher_toi_da) còn 3 — không ghi khoá nào',
      (await docKhoa()) === '7' && (await mot("SELECT value FROM pos_settings WHERE key = 'voucher_toi_da'"))?.value === '3', String(await docKhoa()));
    for (const [v, mong] of [['4', 4], [1, 1], ['20', 20], [' 5 ', 5]]) {
      const r = await goi('chu', 'PUT', '/pos/settings', { settings: { topping_toi_da_phan: v } });
      const s = await soTrenMenu();
      k(`T21 PUT ${JSON.stringify(v)} → 200, menu quầy + App = ${mong}`, la(r, 200) && s.quay === mong && s.app === mong, `${moTa(r)} · ${JSON.stringify(s)}`);
    }
    const rong = await goi('chu', 'PUT', '/pos/settings', { settings: { topping_toi_da_phan: '' } });
    const sRong = await soTrenMenu();
    k('T22 PUT "" → 200, về mặc định: menu quầy + App = 10', la(rong, 200) && sRong.quay === 10 && sRong.app === 10, `${moTa(rong)} · ${JSON.stringify(sRong)}`);
    await ranhGioi('T22b sau khi xoá ô: lại được tới 10 phần, 11 phần lỗi', 10);
    // Quyền: như mọi cài đặt bán hàng
    await datKhoa(7);
    const nv = await goi('nv', 'PUT', '/pos/settings', { settings: { topping_toi_da_phan: '2' } });
    k('T23 nhân viên PUT → 403, khoá không đổi', nv.status === 403 && (await docKhoa()) === '7', `${moTa(nv)} · ${await docKhoa()}`);
    const qlKhong = await goi('ql', 'PUT', '/pos/settings', { settings: { topping_toi_da_phan: '2' } });
    k('T23b quản lý chưa có quyền manage_settings → 403, khoá không đổi', qlKhong.status === 403 && (await docKhoa()) === '7', moTa(qlKhong));
    await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
    const qlCo = await goi('ql', 'PUT', '/pos/settings', { settings: { topping_toi_da_phan: '2' } });
    k('T23c K5: quản lý CÓ quyền manage_settings → 200 (không chặn oan luồng hợp lệ)', la(qlCo, 200) && (await docKhoa()) === '2', moTa(qlCo));
    await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 0)");
    await datKhoa(null);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D1, D3] Đơn quầy: tiền theo số tính tay; luồng cũ (1–3 phần, món không topping) KHÔNG bị chặn');
  await chay('D1', async () => {
    await datKhoa(null);
    const a5 = await banTM([mon(TRA, 1, [[NEP, 5]])]);
    const dd = a5.j.order ? await dongDon(a5.j.order.id) : [];
    const cha = dd.find((d) => d.product_id === TRA.id), con = dd.find((d) => d.product_id === NEP.id);
    k('T30 quầy 1 ly + 5 phần nếp (chưa cài) = 45.000 + 10.000×5 = 95.000đ; dòng con 5 phần, 50.000đ, trỏ về dòng ly',
      la(a5, 200) && Number(a5.j.order?.total) === 95000 && con?.quantity === 5 && Number(con?.total_price) === 50000 && con?.dong_cha_id === cha?.id,
      `${moTa(a5)} · ${JSON.stringify(dd.map((d) => [d.product_id, d.quantity, d.total_price]))}`);
    const a10 = await banTM([mon(TRA, 2, [[NEP, 10]])]);
    k('T31 quầy 2 ly + 10 phần nếp (đúng mức 10) = 45.000×2 + 10.000×10×2 = 290.000đ', la(a10, 200) && Number(a10.j.order?.total) === 290000,
      `${moTa(a10)} · ${a10.j.order?.total}`);
    const demTruoc = await so('SELECT COUNT(*) FROM pos_orders');
    const a11 = await goi('chu', 'POST', '/pos/orders', { items: [mon(TRA, 1, [[NEP, 11]])], payment_method: 'cash', cash_amount: 1, cash_received: 1 });
    k('T32 quầy 11 phần → 400 TOPPING_SO_PHAN, KHÔNG ghi đơn', la(a11, 400, 'TOPPING_SO_PHAN') && (await so('SELECT COUNT(*) FROM pos_orders')) === demTruoc, moTa(a11));
    for (const [n, tien] of [[1, 55000], [2, 65000], [3, 75000]]) {
      const r = await banTM([mon(TRA, 1, [[NEP, n]])]);
      k(`T33 K5 quầy ${n} phần như cũ = 45.000 + 10.000×${n} = ${tien.toLocaleString('vi-VN')}đ`, la(r, 200) && Number(r.j.order?.total) === tien, `${moTa(r)} · ${r.j.order?.total}`);
    }
    const kt = await banTM([mon(CAM, 2)]);
    k('T33b K5 món không topping: 2 ly cam = 40.000đ', la(kt, 200) && Number(kt.j.order?.total) === 40000, `${moTa(kt)} · ${kt.j.order?.total}`);
    await datKhoa(2);
    const c3 = await goi('chu', 'POST', '/pos/orders', { items: [mon(TRA, 1, [[NEP, 3]])], payment_method: 'cash', cash_amount: 1, cash_received: 1 });
    const c2 = await banTM([mon(TRA, 1, [[NEP, 2]])]);
    k('T34 cài 2: tạo đơn thật chặn 3 phần (TOPPING_SO_PHAN) và nhận 2 phần = 65.000đ (đường tạo đơn đọc Cài đặt, không chỉ tinh-thu)',
      la(c3, 400, 'TOPPING_SO_PHAN') && la(c2, 200) && Number(c2.j.order?.total) === 65000, `${moTa(c3)} · ${moTa(c2)}`);
    await datKhoa(null);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D1] App KH: đặt đơn 5 phần khi chưa cài → ĐẠT; trên mức → lỗi; cài 4 → 5 phần lỗi');
  await chay('D1App', async () => {
    await datKhoa(null);
    const kh = await khach();
    const than = (n, soLy = 2) => ({ mon: [{ ma: maCua(TRA), so_luong: soLy, topping: [{ ma: maCua(NEP), so_phan: n }] }], cach_nhan: 'tai_quan' });
    const bg = await goi(null, 'POST', '/kh/gio/bao-gia', than(5), kh.tk);
    const quay = await tongCua([mon(TRA, 2, [[NEP, 5]])], { customer_phone: kh.sdt });
    k('T40 App báo giá 2 ly + 5 phần nếp (chưa cài) = 45.000×2 + 10.000×5×2 = 190.000đ, bằng quầy', la(bg, 200) && bg.j.tong === 190000 && quay === 190000, `${moTa(bg)} · ${bg.j.tong} · ${quay}`);
    const dat2 = await goi(null, 'POST', '/kh/don', { ...than(5), khoa_gui: 'tp2-' + ngauNhien().slice(0, 16), cach_tra: 'qr', tong_da_xem: 190000 }, kh.tk);
    const ct = dat2.j.ma_don ? (await goi(null, 'GET', `/kh/don/${dat2.j.ma_don}`, undefined, kh.tk)).j.don : {};
    k('T41 App ĐẶT đơn 5 phần (chưa cài) → ĐẠT; chi tiết đơn: topping 5 phần, thành tiền 100.000đ', la(dat2, 200) && ct?.mon?.[0]?.topping?.[0]?.so_phan === 5
      && ct.mon[0].topping[0].thanh_tien === 100000, `${moTa(dat2)} · ${JSON.stringify(ct?.mon)}`);
    const tren = await goi(null, 'POST', '/kh/gio/bao-gia', than(11), kh.tk);
    k('T42 App 11 phần (chưa cài) → 400 TOPPING_SO_PHAN', la(tren, 400, 'TOPPING_SO_PHAN'), moTa(tren));
    await datKhoa(4);
    const b5 = await goi(null, 'POST', '/kh/gio/bao-gia', than(5), kh.tk);
    const b4 = await goi(null, 'POST', '/kh/gio/bao-gia', than(4), kh.tk);
    k('T43 App cài 4: 5 phần → 400 TOPPING_SO_PHAN, 4 phần → 200', la(b5, 400, 'TOPPING_SO_PHAN') && la(b4, 200), `${moTa(b5)} · ${moTa(b4)}`);
    await datKhoa(null);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1, B2] Giao diện — dựng thành phần thật rồi vẽ (không chỉ dò chuỗi)');
  await chay('B', async () => {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const dung = async (tep) => {
      const kq = await esbuild.build({
        stdin: { contents: `import C, * as M from ${JSON.stringify(path.join(KHACH_SRC, 'pages', ...tep))}; export const mo = M; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));`,
          resolveDir: path.join(GOC, 'client'), loader: 'js' },
        bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
        plugins: [{ name: 'vo', setup(b) {   // vỏ cho phần ngoài màn: quyền (đổi được qua globalThis.__TP2_QUYEN), api, thông báo
          b.onResolve({ filter: /(AuthContext|utils\/api|thongBaoKho)(\.js)?$/ }, (a) => ({ path: a.path.includes('AuthContext') ? 'auth' : a.path.includes('api') ? 'api' : 'bao', namespace: 'vo' }));
          b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ loader: 'js', contents: a.path === 'auth'
            ? 'module.exports = { useAuth: () => ({ hasPermission: () => !!globalThis.__TP2_QUYEN }) };'
            : a.path === 'api' ? 'const r = async () => ({ data: {} }); module.exports = { api: { get: r, put: r, post: r } };'
              : 'const f = () => {}; module.exports = { baoXong: f, baoLoi: f, baoLoiTu: f, lyDoLoi: () => "" };' })); } }],
        define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      });
      const mo = { exports: {} };
      new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
      return Object.assign(mo.exports.ve, { mo: mo.exports.mo });
    };
    let veKhung = null;
    try { veKhung = await dung(['BanHang', 'KhungChonMon.jsx']); } catch (e) { k('T50 dựng được KhungChonMon.jsx để vẽ thử', false, e.message); }
    if (veKhung) {
      const vẽ = (sp0) => veKhung({ sp: { id: 1, name: 'Trà', topping: [7], ghi_chu_nhanh: [], ...sp0 }, dsTopping: [{ id: 7, name: 'Nếp', price: 5000, sellable: true, stock_quantity: 99 }],
        gio: [], giaHang: (x) => x.price || 0, onLuu() {}, onXoa() {}, onDong() {} });
      k('T50 khung chọn món: máy chủ trả 15 → báo "tối đa 15"', /tối đa 15\b/.test(vẽ({ topping_toi_da_phan: 15 })));
      k('T50b khung chọn món: máy chủ trả 2 → báo "tối đa 2" (không phải 10)', /tối đa 2\b/.test(vẽ({ topping_toi_da_phan: 2 })));
      k('T51 khung chọn món: máy chủ CŨ không trả trường → mặc định "tối đa 10" (không còn tối đa 1)', /tối đa 10\b/.test(vẽ({})));
    }
    let veO = null;
    try { veO = await dung(['CaiDat', 'ToppingToiDa.jsx']); } catch (e) { k('T52 dựng được CaiDat/ToppingToiDa.jsx để vẽ thử', false, e.message); }
    if (veO) {
      globalThis.__TP2_QUYEN = true;
      const sua = veO({});
      k('T52 ô Cài đặt (có quyền): có ô số, nhãn "Số phần tối đa mỗi topping / ly", nút Lưu, không khoá ô', /<input[^>]*type="number"/.test(sua) && /Số phần tối đa mỗi topping/.test(sua)
        && />Lưu</.test(sua) && !/disabled/.test(sua), sua.slice(0, 240));
      globalThis.__TP2_QUYEN = false;
      const xem = veO({});
      k('T52b ô Cài đặt (nhân viên): chỉ xem — ô số bị khoá, không nút Lưu', /<input[^>]*disabled/.test(xem) && !/>Lưu</.test(xem), xem.slice(0, 240));
    }
    if (veO) {   // đường LƯU / ĐỌC khoá: thân ô gửi đi phải là đúng khoá máy chủ nhận, và đọc lại đúng khoá đó (K3: HTML tĩnh không chạy được nút Lưu)
      const TPm = require(path.join(MAY_CHU, 'utils', 'topping.js'));
      const than = veO.mo.thanLuu(' 4 ');
      k('T52c ô Cài đặt: thân lưu = { settings: { <khoá máy chủ>: "4" } } (đã cắt khoảng trắng)', JSON.stringify(than) === JSON.stringify({ settings: { [TPm.KHOA_TOI_DA_PHAN]: '4' } }), JSON.stringify(than));
      const put = await goi('chu', 'PUT', '/pos/settings', veO.mo.thanLuu('6'));
      const sau = await soTrenMenu();
      k('T52d thân lưu của ô, gửi thẳng PUT /settings thật → 200 và menu quầy + App = 6', la(put, 200) && sau.quay === 6 && sau.app === 6, `${moTa(put)} · ${JSON.stringify(sau)}`);
      const doc = await goi('chu', 'GET', '/pos/settings');
      k('T52e ô đọc lại đúng khoá từ GET /settings → "6"', veO.mo.docSo(doc.j.data) === '6' && veO.mo.docSo({}) === '', String(veO.mo.docSo(doc.j.data)));
      const xoa = await goi('chu', 'PUT', '/pos/settings', veO.mo.thanLuu(''));
      k('T52f ô để trống rồi Lưu → 200, về mặc định (menu = 10)', la(xoa, 200) && (await soTrenMenu()).quay === 10, moTa(xoa));
    }
    // ── Chạy component THẬT (không chỉ vẽ tĩnh): bộ chạy hook tối giản (useState / useEffect), lấy onClick / onChange từ cây trả về rồi gọi. ──
    // K3 (vòng 2 soát): đột biến phải đặt ở dòng DÙNG hàm (api.put / setSo(docSo…)), không chỉ ở dòng định nghĩa thanLuu / docSo.
    {
      const TPc = require(path.join(MAY_CHU, 'utils', 'topping.js'));
      const KHOA_MC = TPc.KHOA_TOI_DA_PHAN;
      const H = { slots: [], i: 0, fx: [], daChay: false };
      globalThis.__TP2_R = {
        Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }), jsxs: (type, props) => ({ type, props: props || {} }),
        useState(d) { const i = H.i++; if (!(i in H.slots)) H.slots[i] = { v: typeof d === 'function' ? d() : d }; const s = H.slots[i]; return [s.v, (x) => { s.v = typeof x === 'function' ? x(s.v) : x; }]; },
        useEffect(fn, deps) { if (!H.daChay) { H.fx.push(fn); H.deps = deps; } },
      };
      const NH = globalThis.__TP2_NHAT = { put: [], get: 0, getUrls: [], getLoi: false, msg: [], hoi: [], xong: 0, loi: 0, caiDat: { [KHOA_MC]: '  6 ' }, putLoi: false };
      let chayDuoc = null;
      try {
        const kq = await esbuild.build({
          stdin: { contents: `import C from ${JSON.stringify(path.join(KHACH_SRC, 'pages', 'CaiDat', 'ToppingToiDa.jsx'))}; export const C2 = C;`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
          bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
          plugins: [{ name: 'chay', setup(b) {
            b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'c' }));
            b.onResolve({ filter: /(AuthContext|utils\/api|thongBaoKho)(\.js)?$/ }, (a) => ({ path: a.path.includes('AuthContext') ? 'auth' : a.path.includes('api') ? 'api' : 'bao', namespace: 'c' }));
            b.onLoad({ filter: /.*/, namespace: 'c' }, (a) => ({ loader: 'js', contents: a.path === 'react' ? 'module.exports = globalThis.__TP2_R;'
              : a.path === 'auth' ? 'module.exports = { useAuth: () => ({ hasPermission: (p) => { globalThis.__TP2_NHAT.hoi.push(p); return true; } }) };'
                : a.path === 'api' ? 'const N = () => globalThis.__TP2_NHAT; module.exports = { api: { get: async (u) => { N().get++; N().getUrls.push(u); if (N().getLoi) throw new Error("hong"); return { data: N().caiDat }; }, put: async (u, b2) => { if (N().putLoi) throw new Error("hong"); N().put.push([u, b2]); return {}; } } };'
                  : 'module.exports = { baoXong: (m) => { globalThis.__TP2_NHAT.xong++; globalThis.__TP2_NHAT.msg.push(String(m)); }, baoLoiTu: () => { globalThis.__TP2_NHAT.loi++; } };' })); } }],
        });
        const mo2 = { exports: {} };
        new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo2, mo2.exports, require);
        chayDuoc = mo2.exports.C2;
      } catch (e) { k('T56 dựng được ToppingToiDa.jsx để CHẠY (không chỉ vẽ tĩnh)', false, e.message); }
      if (chayDuoc) {
        const ve = () => { H.i = 0; return chayDuoc(); };
        const tim = (n, f, ra = []) => { if (!n || typeof n !== 'object') return ra; if (Array.isArray(n)) { n.forEach((x) => tim(x, f, ra)); return ra; } if (f(n)) ra.push(n); tim(n.props?.children, f, ra); return ra; };
        ve();
        for (const fn of H.fx) fn();   // useEffect chạy sau lần vẽ đầu
        H.daChay = true;
        await new Promise((ok) => setTimeout(ok, 20));
        let cay = ve();
        const oSo = () => tim(cay, (n) => n.type === 'input')[0];
        const nutLuu = () => tim(cay, (n) => n.type === 'button')[0];
        k('T56 mở màn: gọi GET đúng đường /settings MỘT lần (effect chỉ chạy một lần — deps []) và điền ô bằng khoá máy chủ ("  6 " → "6")',
          NH.get === 1 && JSON.stringify(NH.getUrls) === '["/settings"]' && JSON.stringify(H.deps) === '[]' && oSo()?.props.value === '6',
          `get=${NH.get} · ${JSON.stringify(NH.getUrls)} · deps=${JSON.stringify(H.deps)} · ${JSON.stringify(oSo()?.props.value)}`);
        k('T56b ô hỏi quyền "manage_settings" (không quyền khác)', NH.hoi.length > 0 && NH.hoi.every((p) => p === 'manage_settings'), JSON.stringify(NH.hoi));
        oSo().props.onChange({ target: { value: ' 8 ' } });
        cay = ve();
        k('T56c gõ vào ô → ô nhận giá trị (onChange chạy thật)', oSo()?.props.value === ' 8 ', JSON.stringify(oSo()?.props.value));
        await nutLuu().props.onClick();
        k('T56d bấm Lưu → đúng MỘT lần PUT /settings, thân = { settings: { <khoá máy chủ>: "8" } }, rồi báo xong',
          NH.put.length === 1 && NH.put[0][0] === '/settings' && JSON.stringify(NH.put[0][1]) === JSON.stringify({ settings: { [KHOA_MC]: '8' } }) && NH.xong === 1 && NH.loi === 0, JSON.stringify(NH.put));
        oSo().props.onChange({ target: { value: '' } });
        cay = ve();
        await nutLuu().props.onClick();
        k('T56e để trống rồi Lưu → thân gửi khoá máy chủ = "" (về mặc định)', NH.put.length === 2 && JSON.stringify(NH.put[1][1]) === JSON.stringify({ settings: { [KHOA_MC]: '' } }), JSON.stringify(NH.put[1]));
        NH.putLoi = true;
        await nutLuu().props.onClick();
        k('T56f máy chủ từ chối → ô báo LỖI (không nuốt im lặng), không báo "đã lưu"', NH.loi === 1 && NH.xong === 2, `loi=${NH.loi} xong=${NH.xong}`);
        const O = oSo().props;
        k('T56g ô số: min = 1, max = trần máy chủ, placeholder = mặc định máy chủ', Number(O.min) === 1 && Number(O.max) === TPc.TOPPING_PHAN_TRAN && String(O.placeholder) === String(TPc.TOPPING_PHAN_MAC_DINH),
          JSON.stringify([O.min, O.max, O.placeholder]));
        k('T56h chữ báo sau khi lưu: "Đã lưu: tối đa 8 phần…" rồi (để trống) "Đã về mặc định: tối đa 10 phần…"', /^Đã lưu: tối đa 8 phần/.test(NH.msg[0] || '') && /^Đã về mặc định: tối đa 10 phần/.test(NH.msg[1] || ''), JSON.stringify(NH.msg));
        // Tải số đã lưu THẤT BẠI: màn mới (hook sạch), GET ném lỗi → phải báo lỗi, không nuốt im lặng
        Object.assign(H, { slots: [], i: 0, fx: [], daChay: false });
        NH.getLoi = true;
        const loiTruoc = NH.loi;
        ve();
        for (const fn of H.fx) fn();
        H.daChay = true;
        await new Promise((ok) => setTimeout(ok, 20));
        k('T56i tải số đã lưu THẤT BẠI → báo lỗi (không nuốt im lặng)', NH.loi === loiTruoc + 1, `loi ${loiTruoc} → ${NH.loi}`);
      }
    }
    // GON-MENU-1 (chủ quán 30.11): ToppingToiDa dời về Kho › Thiết lập; GON-MENU-2 (chủ quán 01.12): nhóm món chỉ ở Món & công thức — ToppingToiDa đi theo vào bút chì nhóm Topping
    // (Kho/DanhSachMon.jsx), vẫn MỘT chỗ vẽ trong cả client; tab Giá bán (NhomGiaBan.jsx) và Settings không còn
    const st = docTep('client', 'src', 'pages', 'Settings.jsx');
    const ng = docTep('client', 'src', 'pages', 'CaiDat', 'NhomGiaBan.jsx');
    const dsm = docTep('client', 'src', 'pages', 'Kho', 'DanhSachMon.jsx');
    const khoiTopping = dsm.slice(dsm.indexOf('nhap?.coDinh &&'), dsm.indexOf('nhap && !nhap.coDinh'));   // khối của nhóm Topping cố định
    k('T53 DanhSachMon.jsx nhập ToppingToiDa và vẽ <ToppingToiDa /> trong khối bút chì nhóm Topping (co_dinh); NhomGiaBan + Settings không còn', /import ToppingToiDa from '\.\.\/CaiDat\/ToppingToiDa'/.test(dsm)
      && khoiTopping.length > 20 && /<ToppingToiDa\s*\/>/.test(khoiTopping) && (dsm.match(/<ToppingToiDa\b/g) || []).length === 1 && !/ToppingToiDa/.test(st) && !/ToppingToiDa/.test(ng));
    // Hằng số client khớp máy chủ (một nguồn sự thật — lệch là App và quầy cãi nhau)
    const TP = require(path.join(MAY_CHU, 'utils', 'topping.js'));
    const so2 = (tep, ten) => Number((docTep('client', 'src', 'pages', ...tep).match(new RegExp(`const ${ten}\\s*=\\s*(\\d+)`)) || [])[1]);
    k('T54 hằng số mặc định ở quầy (KhungChonMon + ToppingToiDa) = máy chủ (TOPPING_PHAN_MAC_DINH = 10)',
      TP.TOPPING_PHAN_MAC_DINH === 10 && so2(['BanHang', 'KhungChonMon.jsx'], 'TOPPING_PHAN_MAC_DINH') === TP.TOPPING_PHAN_MAC_DINH
      && so2(['CaiDat', 'ToppingToiDa.jsx'], 'TOPPING_PHAN_MAC_DINH') === TP.TOPPING_PHAN_MAC_DINH, String(TP.TOPPING_PHAN_MAC_DINH));
    k('T54b trần ở ô Cài đặt = máy chủ (TOPPING_PHAN_TRAN = 20)', TP.TOPPING_PHAN_TRAN === 20 && so2(['CaiDat', 'ToppingToiDa.jsx'], 'TOPPING_PHAN_TRAN') === TP.TOPPING_PHAN_TRAN);
    k('T55 máy chủ không còn hằng cũ TOPPING_TOI_DA_PHAN (viết cứng 3)', !('TOPPING_TOI_DA_PHAN' in TP) && !/TOPPING_TOI_DA_PHAN\s*=\s*3/.test(docTep('server', 'utils', 'topping.js')));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C1] Hợp đồng /api/kh');
  await chay('C1', async () => {
    const hd = docTep('HOP_DONG_API_KH.md');
    const pb = Number((hd.match(/^PHIEN_BAN:\s*(\d+)/m) || [])[1]);
    k('T60 PHIEN_BAN ≥ 24 và nhật ký có dòng v24 nhắc TOPPING-2 (chat bàn 43: ghép sau MATKHAU-1 v22 + KH-MUA-2 v23)', pb >= 24 && /^- v24 · .*TOPPING-2/m.test(hd), String(pb));
    k('T60b dòng topping_toi_da_phan không còn "(hôm nay 3)", ghi "theo Cài đặt" + mặc định 10 + trần 20 + luôn số nguyên',
      !/topping_toi_da_phan`[^\n]*hôm nay 3/.test(hd) && /topping_toi_da_phan`[^\n]*theo Cài đặt[^\n]*10[^\n]*20[^\n]*số nguyên/.test(hd));
  });

  sv.close(); svGia.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
