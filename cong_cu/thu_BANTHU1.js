#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ BAN-THU-1 — công tắc tạm "Bán không kiểm kho" (khoá ban_khong_kiem_kho, chỉ chủ quán đổi)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_BANTHU1.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHO3a.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò, payOS giả, SX giả (đếm, không dùng).
 *  Phần giao diện (T20–T24): CaiDat/BanKhongKiemKho.jsx THẬT dựng bằng esbuild, chạy với bộ hook tối giản (khuôn thu_KHOTOPPINGHIEN1.js).
 *  Số mong đợi tính tay, ghi cạnh từng ca. Kho "không đổi" = ảnh chụp MỌI dòng phiếu kho (lô, số lượng, trạng thái phiếu) bằng nhau.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const FILE_KHO = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'thu_banthu1_')), 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_banthu1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_banthu1_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.banthu1.local/tra-ve';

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
const KHOA_CT = 'ban_khong_kiem_kho';

// ── Giao diện: dựng thẻ + dải THẬT, chạy bằng hook tối giản ──
async function dungGiaoDien() {
  const tep = path.join(CLIENT, 'pages', 'CaiDat', 'BanKhongKiemKho.jsx');
  if (!fs.existsSync(tep)) return null;
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx,
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; H.fx.push(fn); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; } });
  const T = globalThis.__BT = { R, goi: [], caiDat: {}, bao: [], hoi: [], dongY: true, loiGet: false, loiPut: false, coQuyen: true };
  const vo = { react: 'module.exports = globalThis.__BT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__BT.R;',
    'utils/api': `export const api = { get: async (u) => { globalThis.__BT.goi.push(['GET', u]); if (globalThis.__BT.loiGet) throw new Error('mạng hỏng (thử)');
      return { success: true, data: globalThis.__BT.caiDat }; }, put: async (u, b) => { globalThis.__BT.goi.push(['PUT', u, b]); if (globalThis.__BT.loiPut) throw new Error('máy chủ từ chối (thử)');
      return { success: true }; } };`,
    'thongBaoKho.js': 'export const baoXong = (m) => globalThis.__BT.bao.push(["xong", m]); export const baoLoiTu = (m) => globalThis.__BT.bao.push(["loi", m]); export const baoLoi = baoLoiTu;',
    // QUYEN-THEM-1: thẻ tự đọc quyền qt_ban_khong_kiem qua useAuth (chủ quán luôn có) — T.coQuyen = người xem có quyền đó
    'contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "manager" }, hasPermission: (m) => m === "qt_ban_khong_kiem" && !!globalThis.__BT.coQuyen });' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }] });
  globalThis.window = { confirm: (m) => { T.hoi.push(m); return T.dongY; } };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chu(x.props.children) : '');
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  const doi = () => new Promise((r) => setImmediate(r));
  /** Dựng một thành phần với khe hook riêng: vẽ, chạy effect, chờ lời hứa, vẽ lại → trả { cay, chu, nut } của lần vẽ cuối. */
  const lam = async (Comp, props = {}) => {
    const khe = [], nhip = [];   // nhip: setInterval GIẢ của thành phần này ({ fn, ms }) — toi() chạy một nhịp (soát vòng 3)
    const ve = () => { H.s = khe; H.i = 0; H.fx = []; const c = Comp(props); const goc = globalThis.setInterval;
      globalThis.setInterval = (fn, ms) => { nhip.push({ fn, ms }); return 0; };
      try { for (const fn of H.fx.splice(0)) fn(); } finally { globalThis.setInterval = goc; } return c; };
    ve(); await doi(); await doi();
    const xem = () => { const c = ve(); return { cay: c, chu: chu(c), nut: duyet(c, (e) => e.type === 'button') }; };
    const toi = async () => { for (const n of nhip) await n.fn(); await doi(); await doi(); };
    return { xem, nhip, toi, bam: async (re) => { const n = xem().nut.find((e) => re.test(chu(e.props.children))); if (!n) return false; await n.props.onClick(); await doi(); return true; } };
  };
  /** Chữ của phần tử đầu tiên có className = lop (null nếu không có). */
  const duyet1 = (cay, lop) => { const e = duyet(cay, (x) => x.props.className === lop)[0]; return e ? chu(e.props.children) : null; };
  return { T, mo: mo.exports, lam, duyet1 };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const sxApp = express();
  sxApp.use((q, r) => r.json(q.path.includes('products-with-stock') ? [] : { sufficient: true, ok: true }));
  const svSx = await new Promise((ok) => { const s = sxApp.listen(0, '127.0.0.1', () => ok(s)); });
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true, exports: { laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => `http://127.0.0.1:${svSx.address().port}`, FILE_THU: FILE_KHO } };
  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(R('products.js')));
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const banHang = require(path.join(MAY_CHU, 'kho', 'banHang.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a);
  const nguoi = { chu: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_bt1', 'manager'], ['nv', 'nv_bt1', 'staff'], ['nvq', 'nvq_bt1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body, tkKhach) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (tkKhach) headers.Authorization = 'Bearer ' + tkKhach;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, value) => ghiDb('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['gio_hd_lich', ''], ['gio_hd_ngung_truoc_phut', '0']]) await datCaiDat(a, b);
  await ghiDb('DELETE FROM pos_settings WHERE key = ?', [KHOA_CT]);
  const congTac = async () => (await mot('SELECT value FROM pos_settings WHERE key = ?', [KHOA_CT]))?.value;
  const doiCT = (ai, v) => goi(ai, 'PUT', '/pos/settings', { settings: { [KHOA_CT]: v } });

  // ── Dữ liệu: làm sẵn (lô 2), pha tại chỗ (đủ 3 phần), chưa công thức ──
  const nhom = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm BT1', 1)")).lastInsertRowid);
  const nlSua = Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES ('Sữa BT1', 'sữa bt1', ?, 'kg', 'kg', 1, 10000, '2026-12-01T00:00:00')`, [nhom])).lastInsertRowid);
  let soMa = 700;
  const themSP = async (ten, gia) => {
    const id = ++soMa;
    const r = await ghiDb(`INSERT INTO pos_products (code, name, category, price, unit, is_active, sort_order, sx_product_type, sx_product_id, created_at)
      VALUES (?, ?, 'juice', ?, 'ly', 1, ?, 'bt1', ?, ?)`, [`BT1${id}`, ten, gia, id, id, getNow()]);
    return { id: Number(r.lastInsertRowid), sx_product_type: 'bt1', sx_product_id: id, ten };
  };
  const spLS = await themSP('Làm sẵn BT1', 20000);
  const spPha = await themSP('Pha BT1', 15000);
  const spChua = await themSP('Chưa công thức BT1', 10000);
  await goi('chu', 'PUT', `/pos/kho/san-pham/${spLS.id}`, { kieu: 'lam_san', han_ngay: 2, cong_thuc: [{ nguyen_lieu_id: nlSua, luong: 0.2 }] });
  await goi('chu', 'PUT', `/pos/kho/san-pham/${spPha.id}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlSua, luong: 0.3 }] });
  const phieuNen = async (d) => {
    const id = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc)
      VALUES (?, ?, 'da_duyet', 'nen', ?, 'nen', ?)`, [d.sp ? 'PX' : 'PN', 'NEN-BT1-' + (d.sp || d.nl), getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, san_pham_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, ?, ?, NULL, ?, ?)',
      [d.nl ?? null, d.sp ?? null, d.sl, id, getNow()])).lastInsertRowid);
    await ghiDb('INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, ?, ?)',
      [id, d.nl ?? null, d.sp ?? null, lo, d.sl, d.nl ? 'nhap' : 'thanh_pham']);
    return lo;
  };
  const loLS = await phieuNen({ sp: spLS.id, sl: 2 });
  await phieuNen({ nl: nlSua, sl: 1 });   // pha tại chỗ: floor(1 / 0,3) = 3 phần
  const conLo = async (lo) => Number((await mot(`SELECT COALESCE(SUM(d.so_luong), 0) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.lo_id = ? AND p.trang_thai = 'da_duyet'`, [lo])).n);
  const anhKho = async () => JSON.stringify(await q(`SELECT d.id, d.lo_id, d.nguyen_lieu_id, d.san_pham_id, d.so_luong, p.trang_thai FROM kho_phieu_dong d
    JOIN kho_phieu p ON p.id = d.phieu_id ORDER BY d.id`)) + '|' + (await mot('SELECT COUNT(*) AS n FROM kho_phieu')).n;
  const phieuBanCua = (id) => q("SELECT id, trang_thai FROM kho_phieu WHERE su_co = 'ban_hang' AND don_hang_id = ?", [id]);
  const mon = (sp, sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });
  const banTM = async (items) => {
    const tong = Number((await goi('chu', 'POST', '/pos/orders/tinh-thu', { items })).j.total);
    return goi('chu', 'POST', '/pos/orders', { items, payment_method: 'cash', cash_amount: tong, cash_received: tong });
  };
  const huyDon = (id) => goi('chu', 'PUT', `/pos/orders/${id}/cancel`, { reason: 'khách đổi ý (thử)' });
  const menuQuay = async () => { const r = await goi('chu', 'GET', '/pos/products'); return Array.isArray(r.j) ? r.j : []; };
  const tren = (ds, sp) => ds.find((x) => x.sx_product_type === 'bt1' && String(x.sx_product_id) === String(sp.sx_product_id));
  const menuApp = async () => ((await goi(null, 'GET', '/kh/menu')).j.data || []);
  const maCua = (sp) => `${sp.sx_product_type}_${sp.sx_product_id}`;
  const kh = { sdt: '0955111222' };
  kh.tk = kyTokenKhach(Number((await ghiDb('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [kh.sdt, 'Khách BT1', getNow()])).lastInsertRowid));
  const datApp = async (mons) => {
    const than = { mon: mons, cach_nhan: 'tai_quan' };
    const bg = await goi(null, 'POST', '/kh/gio/bao-gia', than, kh.tk);
    if (bg.status !== 200) return bg;
    return goi(null, 'POST', '/kh/don', { ...than, khoa_gui: 'bt1-' + ngauNhien().slice(0, 16), cach_tra: 'qr', tong_da_xem: bg.j.tong }, kh.tk);
  };
  const tat = (m) => m && m.stock_quantity === null && m.khong_quan_kho === true && m.chua_cong_thuc === false && m.sellable === true;

  console.log('\nTHỬ BAN-THU-1 — công tắc "Bán không kiểm kho"');

  muc('[A1] Mặc định TẮT · một hàm đọc · chỉ chủ quán đổi · chỉ nhận 0 / 1');
  await chay('A1', async () => {
    k('T00 banHang xuất dangBanKhongKiem (MỘT chỗ đọc)', typeof banHang.dangBanKhongKiem === 'function');
    k('T01 không có khoá → dangBanKhongKiem = false', typeof banHang.dangBanKhongKiem === 'function' && (await banHang.dangBanKhongKiem(db)) === false);
    const mq = await menuQuay();
    k('T01 không có khoá → menu: món chưa công thức chua_cong_thuc, không bán được (như hôm nay)',
      tren(mq, spChua)?.chua_cong_thuc === true && tren(mq, spChua)?.sellable === false, JSON.stringify(tren(mq, spChua)?.chua_cong_thuc));
    const r = await banTM([mon(spChua)]);
    k('T01 không có khoá → POST /orders món chưa công thức 400 CHUA_CO_CONG_THUC', la(r, 400, 'CHUA_CO_CONG_THUC'), moTa(r));
    await datCaiDat(KHOA_CT, 'true');   // dữ liệu lạ (không qua cửa PUT) — chỉ '1' là bật
    const r2 = await banTM([mon(spChua)]);
    k("T01b khoá = 'true' (không phải '1') → vẫn TẮT", la(r2, 400, 'CHUA_CO_CONG_THUC') && tren(await menuQuay(), spChua)?.chua_cong_thuc === true, moTa(r2));
    await ghiDb('DELETE FROM pos_settings WHERE key = ?', [KHOA_CT]);
    const nv = await doiCT('nv', '1');
    const ql = await doiCT('ql', '1');
    k('T02 nhân viên đổi khoá → 403', nv.status === 403, moTa(nv));
    k('T02 quản lý đổi khoá → 403 CHI_CHU_QUAN', la(ql, 403, 'CHI_CHU_QUAN'), moTa(ql));
    const ql0 = await doiCT('ql', '0');   // soát vòng 1: cổng chặn MỌI giá trị (tắt cũng chỉ chủ quán), không chỉ '1'
    k("T02c quản lý gửi '0' (tắt) → 403 CHI_CHU_QUAN, khoá không ghi", la(ql0, 403, 'CHI_CHU_QUAN') && (await congTac()) === undefined, moTa(ql0));
    await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'manage_settings', 1)");
    const nvq = await doiCT('nvq', '1');
    await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'manage_settings', 0)");
    k('T02 nhân viên CÓ quyền manage_settings đổi khoá → 403', nvq.status === 403, moTa(nvq));
    for (const v of ['2', 'true', '', '01']) {
      const r3 = await doiCT('chu', v);
      k(`T02 chủ quán gửi '${v}' → 400 CAI_DAT_KHONG_HOP_LE`, la(r3, 400, 'CAI_DAT_KHONG_HOP_LE'), moTa(r3));
    }
    k('T02 sau các lần bị chặn: khoá vẫn KHÔNG có', (await congTac()) === undefined, String(await congTac()));
    const ok = await goi('ql', 'PUT', '/pos/settings', { settings: { invoice_so_to: '1' } });
    k('T02 K5 quản lý lưu khoá KHÁC (không gửi công tắc) → 200', la(ok, 200), moTa(ok));
    const r0 = await doiCT('chu', '0');
    k("T02 chủ quán gửi '0' → 200, vẫn tắt", la(r0, 200) && (await congTac()) === '0' && la(await banTM([mon(spChua)]), 400, 'CHUA_CO_CONG_THUC'), moTa(r0));
  });

  // ── Đơn tạo lúc TẮT (để huỷ lúc BẬT, T09) ──
  const donTat = (await banTM([mon(spLS, 1)])).j.order?.id;
  const loSauTat = await conLo(loLS);

  muc('[A2] BẬT — menu sáng, bán được, kho KHÔNG đổi, không phiếu bán');
  let donBat = null;
  await chay('A2', async () => {
    const r1 = await doiCT('chu', '1');
    k("T02 chủ quán gửi '1' → 200, khoá = '1'", la(r1, 200) && (await congTac()) === '1', moTa(r1));
    const mq = await menuQuay();
    k('T03 menu quầy: món chưa công thức {null, khong_quan_kho, chua_cong_thuc false}, bán được', tat(tren(mq, spChua)), JSON.stringify(tren(mq, spChua)));
    k('T03 menu quầy: món làm sẵn + pha tại chỗ cũng {null, khong_quan_kho} (mọi món)', tat(tren(mq, spLS)) && tat(tren(mq, spPha)),
      JSON.stringify([tren(mq, spLS)?.stock_quantity, tren(mq, spPha)?.stock_quantity]));
    const ma = await menuApp();
    k('T03 /api/kh/menu: món chưa công thức có mặt, con_hang true', ma.find((x) => x.ma === maCua(spChua))?.con_hang === true,
      JSON.stringify(ma.find((x) => x.ma === maCua(spChua))));
    const truoc = await anhKho();
    const r = await banTM([mon(spChua, 2), mon(spLS, 5), mon(spPha, 9)]);   // làm sẵn còn 1, cần 5; pha 3 phần, cần 9 — tắt thì HET_HANG / THIEU
    donBat = r.j.order?.id;
    k('T04 POST /orders (chưa công thức + làm sẵn vượt tồn + pha vượt nguyên liệu) → 200', la(r, 200) && !!donBat, moTa(r));
    k('T04 kho KHÔNG đổi (mọi dòng phiếu, số phiếu)', (await anhKho()) === truoc);
    k('T04 không có phiếu bán cho đơn', donBat && (await phieuBanCua(donBat)).length === 0);
    const tp = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { items: [mon(spChua, 1), mon(spLS, 4)] } });
    k('T05 tạo phiên quầy (giữ hàng) món chưa công thức + vượt tồn → 200', la(tp, 200) && !!tp.j.phien?.id, moTa(tp));
    const ch = await goi('chu', 'POST', `/pos/thanh-toan/phien/${tp.j.phien?.id}/chot`, {});
    const dPhien = (await mot('SELECT order_id FROM pos_phien_thanh_toan WHERE id = ?', [tp.j.phien?.id]))?.order_id;
    k('T05 chốt phiên → có đơn, kho không đổi, không phiếu bán', la(ch, 200) && !!dPhien && (await anhKho()) === truoc && (await phieuBanCua(dPhien)).length === 0,
      `${moTa(ch)} · đơn ${dPhien}`);
    const ap = await datApp([{ ma: maCua(spChua), so_luong: 1 }]);
    k('T06 App báo giá + đặt đơn món chưa công thức → 200', la(ap, 200), moTa(ap));
    const h = await huyDon(donBat);
    k('T07 huỷ đơn bán lúc bật → 200, kho không đổi', la(h, 200) && (await anhKho()) === truoc, moTa(h));
    const tk = typeof banHang.dangBanKhongKiem === 'function' ? await banHang.truKhoDon(db, { orderId: 987654, items: [mon(spLS, 1)], nguoi: 'thu', luc: getNow() }) : null;
    k('T04b truKhoDon lúc bật trả dấu { bo_qua_kho: true }, không phiếu', JSON.stringify(tk) === '{"bo_qua_kho":true}' && (await phieuBanCua(987654)).length === 0
      && (await anhKho()) === truoc, JSON.stringify(tk));
    const hTat = await huyDon(donTat);
    k('T09 đơn bán lúc TẮT, huỷ lúc BẬT → trả kho đúng lô (1 → 2), phiếu huy', la(hTat, 200) && loSauTat === 1 && (await conLo(loLS)) === 2
      && (await phieuBanCua(donTat))[0]?.trang_thai === 'huy', `${moTa(hTat)} · lô ${loSauTat} → ${await conLo(loLS)}`);
    const mcs = await goi('chu', 'GET', '/pos/kho/mon-chua-san');
    k('T08 bật: Kho › món chưa sẵn sàng vẫn nhắc món chưa công thức', (mcs.j.mon || []).some((m) => m.san_pham_id === spChua.id), moTa(mcs));
    const tm = await banHang.tonMenu(db, getNow());
    const kd = await banHang.kiemDuHang(db, [{ product_id: spChua.id, quantity: 1 }], { bayGio: getNow() });
    k('T08 bật: Việc hôm nay (tonMenu / kiemDuHang KHÔNG tham số) giữ nguyên — vẫn thấy chưa công thức',
      tm.get(spChua.id)?.chua_cong_thuc === true && kd?.body?.code === 'CHUA_CO_CONG_THUC', JSON.stringify([tm.get(spChua.id), kd?.body?.code]));
  });

  muc('[A3] TẮT lại — y như hôm nay');
  await chay('A3', async () => {
    const donBat2 = (await banTM([mon(spChua, 1)])).j.order?.id;   // bán lúc bật, huỷ lúc tắt
    const r0 = await doiCT('chu', '0');
    const truoc = await anhKho();
    const h = await huyDon(donBat2);
    k('T10 đơn bán lúc BẬT, huỷ lúc TẮT → 200, kho không đổi', la(r0, 200) && !!donBat2 && la(h, 200) && (await anhKho()) === truoc, moTa(h));
    const mq = await menuQuay();
    k('T11 tắt: menu món chưa công thức lại chua_cong_thuc; làm sẵn số thật 2', tren(mq, spChua)?.chua_cong_thuc === true && tren(mq, spLS)?.stock_quantity === 2,
      JSON.stringify([tren(mq, spChua)?.chua_cong_thuc, tren(mq, spLS)?.stock_quantity]));
    const r = await banTM([mon(spChua)]);
    k('T11 tắt: POST /orders món chưa công thức 400 CHUA_CO_CONG_THUC', la(r, 400, 'CHUA_CO_CONG_THUC'), moTa(r));
    const p = await goi('chu', 'POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { items: [mon(spChua, 1)] } });
    k('T11 tắt: tạo phiên món chưa công thức 400 CHUA_CO_CONG_THUC', la(p, 400, 'CHUA_CO_CONG_THUC'), moTa(p));
    const d = await banTM([mon(spLS, 1)]);
    k('T11 K5 tắt: bán làm sẵn 1 → 200, lô 2 → 1, có phiếu bán', la(d, 200) && (await conLo(loLS)) === 1 && (await phieuBanCua(d.j.order?.id)).length === 1,
      `${moTa(d)} · lô ${await conLo(loLS)}`);
    const v = await banTM([mon(spLS, 2)]);
    k('T11 tắt: vượt tồn (còn 1, cần 2) → 400 HET_HANG', la(v, 400, 'HET_HANG'), moTa(v));
    const hd = await huyDon(d.j.order?.id);
    k('T12 đơn bán lúc TẮT (sau một lượt bật → tắt), huỷ lúc TẮT → trả kho đúng lô (1 → 2)', la(hd, 200) && (await conLo(loLS)) === 2, `${moTa(hd)} · lô ${await conLo(loLS)}`);
    const dXoa = (await banTM([mon(spLS, 1)])).j.order?.id;   // tắt: lô 2 → 1
    await doiCT('chu', '1');
    const x1 = await goi('chu', 'DELETE', `/pos/orders/${dXoa}`);
    k('T13 đơn bán lúc TẮT, XOÁ lúc BẬT → trả kho đúng lô (1 → 2)', !!dXoa && la(x1, 200) && (await conLo(loLS)) === 2, `${moTa(x1)} · lô ${await conLo(loLS)}`);
    const dBat = (await banTM([mon(spLS, 1)])).j.order?.id;   // bật: không trừ
    await doiCT('chu', '0');
    const truocX = await anhKho();
    const x2 = await goi('chu', 'DELETE', `/pos/orders/${dBat}`);
    k('T13 đơn bán lúc BẬT, XOÁ lúc TẮT → 200, kho không đổi', !!dBat && la(x2, 200) && (await anhKho()) === truocX, moTa(x2));
  });

  muc('[A4] Giao diện — dải vàng, nút bật / tắt (CaiDat/BanKhongKiemKho.jsx thật)');
  await chay('A4', async () => {
    const G = await dungGiaoDien();
    k('T20 dựng được CaiDat/BanKhongKiemKho.jsx (default = thẻ, DaiBanKhongKiem = dải)', !!G && typeof G.mo.default === 'function' && typeof G.mo.DaiBanKhongKiem === 'function');
    if (!G) return;
    const { T, mo: M, lam, duyet1 } = G;
    T.caiDat = { [KHOA_CT]: '1' };
    const d1 = (await lam(M.DaiBanKhongKiem)).xem();
    k('T20 bật → dải vàng một dòng, đúng chữ', /^Đang bán không kiểm kho — tắt ở Kho › Bán không kiểm kho$/.test(d1.chu) && d1.cay?.props?.className === 'dai-ban-khong-kiem', d1.chu);
    k('T20 dải đọc qua GET /settings', T.goi.some((g) => g[0] === 'GET' && g[1] === '/settings'), JSON.stringify(T.goi));
    for (const [v, ten] of [['0', "'0'"], [undefined, 'không có khoá'], ['true', "'true'"]]) {
      T.caiDat = v === undefined ? {} : { [KHOA_CT]: v };
      k(`T21 ${ten} → không có dải`, (await lam(M.DaiBanKhongKiem)).xem().cay === null);
    }
    T.caiDat = { [KHOA_CT]: '1' }; T.loiGet = true;
    imLang();
    const dLoi = (await lam(M.DaiBanKhongKiem)).xem().cay;
    noiLai();
    k('T21 đọc cài đặt lỗi → không vẽ dải, không sập', dLoi === null);
    // T27 (soát vòng 2): chưa đọc được → thẻ nói "chưa biết", KHÔNG khẳng định đang tắt, không có nút
    imLang();
    const cb = (await (globalThis.__BT.coQuyen = true, lam(M.default, { chuQuan: true }))).xem();
    noiLai();
    k('T27 đọc công tắc lỗi → thẻ "Chưa đọc được", không nút, không nói "Đang tắt"', cb.nut.length === 0 && /Chưa đọc được trạng thái công tắc/.test(cb.chu) && !/Đang tắt/.test(cb.chu), cb.chu);
    T.loiGet = false;
    // T28 (soát vòng 3): đọc lại định kỳ — bật / tắt ở máy khác thì dải tự đổi sau MỘT nhịp, nhịp đúng 60 000 ms
    T.caiDat = {};
    const d28 = await lam(M.DaiBanKhongKiem);
    const truoc28 = d28.xem().cay;
    T.caiDat = { [KHOA_CT]: '1' };
    await d28.toi();
    const bat28 = d28.xem().cay;
    T.caiDat = { [KHOA_CT]: '0' };
    await d28.toi();
    k('T28 đọc lại mỗi 60 000 ms: máy khác bật → dải hiện sau một nhịp; tắt → dải ẩn', JSON.stringify(d28.nhip.map((n) => n.ms)) === '[60000]'
      && truoc28 === null && bat28?.props?.className === 'dai-ban-khong-kiem' && d28.xem().cay === null,
      JSON.stringify([d28.nhip.map((n) => n.ms), truoc28, bat28?.props?.className ?? null, d28.xem().cay?.props?.className ?? null]));
    // T29 (soát vòng 3): đã đọc được '1', lượt đọc SAU lỗi mạng → dải + thẻ giữ "đang bật" (không chỉ lỗi ở lượt đầu như T21 / T27)
    T.caiDat = { [KHOA_CT]: '1' };
    const d29 = await lam(M.DaiBanKhongKiem);
    const t29 = await (globalThis.__BT.coQuyen = true, lam(M.default, { chuQuan: true }));
    const getTruoc = T.goi.filter((g) => g[0] === 'GET').length;
    T.loiGet = true; imLang();
    await d29.toi(); await t29.toi();
    noiLai(); T.loiGet = false;
    const getLoi = T.goi.filter((g) => g[0] === 'GET').length - getTruoc;
    k('T29 đang bật, lượt đọc sau bị lỗi mạng → dải vẫn hiện, thẻ vẫn "Đang BẬT" + nút Tắt', getLoi === 2 && d29.xem().cay?.props?.className === 'dai-ban-khong-kiem'
      && /Đang BẬT/.test(t29.xem().chu) && t29.xem().nut.some((n) => /^Tắt/.test(n.props.children)), `GET lỗi ${getLoi} · ${t29.xem().chu}`);
    T.caiDat = {}; T.goi = []; T.hoi = []; T.dongY = false;
    const the = await (globalThis.__BT.coQuyen = true, lam(M.default, { chuQuan: true }));
    k('T22b thẻ có câu dặn của chủ quán (06.12, cách 1)', duyet1(the.xem().cay, 'the-ban-khong-kiem-dan') === 'Chỉ bật khi quán không bán thật. Tắt khi không có khách đang chờ quét QR.', the.xem().chu);
    k('T22 thẻ (chủ quán, đang tắt) có nút Bật', the.xem().nut.some((n) => /^Bật/.test(n.props.children)), the.xem().chu);
    await the.bam(/^Bật/);
    k('T22 bấm Bật → hỏi lại đúng câu; trả lời Không → KHÔNG gửi gì', T.hoi[0] === 'Món sẽ bán được dù kho chưa đủ; kho không bị trừ. Bật?' && !T.goi.some((g) => g[0] === 'PUT'),
      JSON.stringify([T.hoi, T.goi]));
    T.dongY = true; T.goi = [];
    await the.bam(/^Bật/);
    k("T23 trả lời Có → PUT /settings { ban_khong_kiem_kho: '1' }, thẻ chuyển sang nút Tắt",
      JSON.stringify(T.goi.filter((g) => g[0] === 'PUT')) === JSON.stringify([['PUT', '/settings', { settings: { [KHOA_CT]: '1' } }]]) && the.xem().nut.some((n) => /^Tắt/.test(n.props.children)),
      JSON.stringify(T.goi));
    T.goi = []; T.hoi = [];
    await the.bam(/^Tắt/);
    k("T23 bấm Tắt → KHÔNG hỏi, PUT { ban_khong_kiem_kho: '0' }", T.hoi.length === 0
      && JSON.stringify(T.goi.filter((g) => g[0] === 'PUT')) === JSON.stringify([['PUT', '/settings', { settings: { [KHOA_CT]: '0' } }]]), JSON.stringify(T.goi));
    // T25 (soát vòng 1): dải và thẻ CÙNG màn Kho dùng chung một trạng thái — bấm ở thẻ thì dải đổi NGAY, không chờ lượt đọc lại (GET giả vẫn trả 'tắt')
    T.caiDat = {}; T.dongY = true;
    const dai = await lam(M.DaiBanKhongKiem);
    const the2 = await (globalThis.__BT.coQuyen = true, lam(M.default, { chuQuan: true }));
    const truocBat = dai.xem().cay;
    await the2.bam(/^Bật/);
    const sauBat = dai.xem().cay;
    await the2.bam(/^Tắt/);
    k('T25 cùng màn: bấm Bật ở thẻ → dải hiện ngay; bấm Tắt → dải ẩn ngay', truocBat === null && sauBat?.props?.className === 'dai-ban-khong-kiem' && dai.xem().cay === null,
      JSON.stringify([truocBat, sauBat?.props?.className, dai.xem().cay]));
    // T26 (soát vòng 2): PUT bị từ chối → thẻ + dải giữ nguyên, không báo xong, có báo lỗi
    T.caiDat = {}; T.dongY = true; T.loiPut = true; T.bao = [];
    const dai3 = await lam(M.DaiBanKhongKiem);
    const the3 = await (globalThis.__BT.coQuyen = true, lam(M.default, { chuQuan: true }));
    await the3.bam(/^Bật/);
    T.loiPut = false;
    k('T26 PUT lỗi → thẻ vẫn nút Bật, dải không hiện, không baoXong, có baoLoiTu', the3.xem().nut.some((n) => /^Bật/.test(n.props.children)) && dai3.xem().cay === null
      && !T.bao.some((b) => b[0] === 'xong') && T.bao.some((b) => b[0] === 'loi'), JSON.stringify(T.bao));
    const ql = (await (globalThis.__BT.coQuyen = false, lam(M.default, { chuQuan: false }))).xem();
    k('T22b thẻ của quản lý cũng có câu dặn', duyet1(ql.cay, 'the-ban-khong-kiem-dan') === 'Chỉ bật khi quán không bán thật. Tắt khi không có khách đang chờ quét QR.', ql.chu);
    // QUYEN-THEM-1 luật 5 (chủ quán duyệt 23.12): không có quyền thì ẩn hẳn — không nút, không dòng "Chỉ chủ quán bật / tắt"
    k('T24 quản lý KHÔNG được trao qt_ban_khong_kiem: không có nút bật / tắt, không dòng "Chỉ chủ quán"', ql.nut.length === 0 && !/Chỉ chủ quán/.test(ql.chu), ql.chu);
    const qlTrao = (await (globalThis.__BT.coQuyen = true, lam(M.default, { chuQuan: false }))).xem();
    k('T24c quản lý ĐƯỢC trao qt_ban_khong_kiem (vai không phải chủ quán): có nút Bật / Tắt', qlTrao.nut.some((n) => /^(Bật|Tắt)$/.test(n.props.children)), qlTrao.chu);
    const bh = fs.readFileSync(path.join(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
    const kho = fs.readFileSync(path.join(CLIENT, 'pages', 'Kho', 'index.jsx'), 'utf8');
    const nhap = /import BanKhongKiemKho, \{ DaiBanKhongKiem \} from '\.\.\/CaiDat\/BanKhongKiemKho';|import \{ DaiBanKhongKiem \} from '\.\.\/CaiDat\/BanKhongKiemKho';/;
    k('T24 màn Bán hàng nhập + vẽ <DaiBanKhongKiem /> ở đầu cột món', nhap.test(bh) && /<div className="bh-cot-mon">\s*<DaiBanKhongKiem \/>/.test(bh));
    k('T24 màn Kho nhập + vẽ <DaiBanKhongKiem /> đầu trang và thẻ bật / tắt ở mục Bán không kiểm kho (KHO-GON-3; mục chỉ của chủ / quản lý, nút theo qt_ban_khong_kiem)', nhap.test(kho)
      && /<div className="page-content">\s*<DaiBanKhongKiem \/>/.test(kho) && /muc === 'bkk' && <BanKhongKiemKho \/>/.test(kho)
      && /\{ ma: 'bkk', ten: 'Bán không kiểm kho'[^\n]*quyen: QL/.test(fs.readFileSync(path.join(CLIENT, 'pages', 'Kho', 'mucKho.js'), 'utf8')));
  });

  noiLai();
  console.log(`\nBAN-THU-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca`);
  sv.close(); svGia.close(); svSx.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('LỖI CHẠY BÀI:', e.stack); console.log(`\nBAN-THU-1: ${dat} đạt · ${hong + 1} hỏng · tổng ${dat + hong + 1} ca`); process.exit(2); });
