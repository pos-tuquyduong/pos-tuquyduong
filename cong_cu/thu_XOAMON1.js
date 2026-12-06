#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ XOA-MON-1 — xoá món (mềm, vào "Món đã xoá", khôi phục được) · xoá nhóm kèm món.
 *  Bất biến: món đã xoá ⇒ is_active = 0 (mọi chỗ "đang bán" tự ẩn); chỗ đọc MỌI món (Kho, thứ tự món, xoá nhóm, kiểm kê) lọc da_xoa.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_XOAMON1.js  [--may-chu <thư mục server>]
 *  Khuôn thu_KHOMON1.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò.
 *  Giao diện: XoaMon.jsx / DanhSachMon.jsx / KhoiCongThuc.jsx dựng thật bằng esbuild + bộ hook tối giản (khuôn chayMan của thu_PHACHEGON1.js), api giả.
 *  "Một giao dịch" của xoá nhóm kèm món: TRIGGER SQLite làm hỏng món thứ hai / chen một món mới vào nhóm giữa chừng — tất định, không đo giờ.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/XOA-MON-1/dot_bien.py)
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const GOC_BAN = path.dirname(MAY_CHU);
const CLIENT_SRC = path.join(GOC_BAN, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_xoamon1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_xm1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_xm1_kh_' + ngauNhien();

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
const js = (x) => JSON.stringify(x);
const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : x && typeof x === 'object' ? chuCua(x.props?.children) : x == null || typeof x === 'boolean' ? '' : String(x));

// ── Dựng màn thật (khuôn chayMan của thu_PHACHEGON1.js / thu_HUONGDANPHA1.js) ────────────────────────────────────────────────────────────────────
/** tep + tên export → hàm (props, tra) dựng thành phần với hook tối giản; api giả: get → tra(url), post / put / delete → ghi vào goi. */
async function chayMan(tep, ten = 'default') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__HD = { R };
  const ghi = (m) => `async (u, b) => { globalThis.__XM.goi.push([${js(m)}, u, b]); return globalThis.__XM.tra(u, ${js(m)}) || {}; }`;
  const vo = { 'utils/api': `export const api = { get: async (u) => globalThis.__XM.tra(u, 'get'), post: ${ghi('post')}, put: ${ghi('put')}, delete: ${ghi('delete')} };`,
    'thongBaoKho.js': 'export const baoXong = (x) => globalThis.__XM.bao.push(["xong", x]); export const baoLoiTu = (v, e) => globalThis.__XM.bao.push(["loi", v, e && e.message]);',
    'contexts/AuthContext': 'export const useAuth = () => ({ hasPermission: () => true });',
    'BanHang/AnhMon': 'export default function AnhMon() { return null; }',
    'CaiDat/ToppingToiDa': 'export default function ToppingToiDa() { return null; }',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    react: 'module.exports = globalThis.__HD.R;', 'react/jsx-runtime': 'module.exports = globalThis.__HD.R;' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { ${ten} as C } from ${js(tep)};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  if (!globalThis.window) globalThis.window = { crypto: require('crypto').webcrypto };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const C = mo.exports.C;
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return async (props, tra = () => ({})) => {
    H.s = []; H.fx = [];
    globalThis.__XM = { tra, goi: [], bao: [] };
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await new Promise((ok) => setTimeout(ok, 10));
    const tim = (f) => duyet(ve(), f);
    const nut = (chu) => tim((e) => e.type === 'button' && chuCua(e.props.children).trim().startsWith(chu))[0];
    const bam = async (chu) => { const n = nut(chu); if (!n) throw new Error(`không thấy nút "${chu}"`); await n.props.onClick({ stopPropagation() {} }); await new Promise((ok) => setTimeout(ok, 10)); };
    return { tim, nut, bam, chu: () => chuCua(ve()), goi: () => globalThis.__XM.goi, bao: () => globalThis.__XM.bao, rong: () => ve() == null };
  };
}
/** Một nhóm ca: ném lỗi (phần tử chưa có trên bản chưa vá) = ✗ của nhóm, các nhóm sau VẪN chạy — bài đỏ chứ không sập (K3). */
const thu = async (ten, f) => { try { await f(); } catch (e) { noiLai(); k(`${ten} — nhóm ca sập giữa chừng`, false, String(e.message).split('\n')[0]); } };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  datGio('2026-12-06T08:00:00');
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['products', 'loyalty']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_xm1', 'manager'], ['nv', 'nv_xm1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'manage_settings', 0)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const chuoi = await r.text();
      let j = {}; try { j = JSON.parse(chuoi); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const sp = (id) => mot('SELECT * FROM pos_products WHERE id = ?', [id]);
  const dsTp = async (id) => { try { return JSON.parse((await sp(id))?.topping_cho_mon || '[]').map(Number); } catch { return []; } };
  const nhatKy = (id, moi) => q("SELECT * FROM kho_nhat_ky_sua WHERE doi_tuong = 'mon' AND doi_tuong_id = ? AND truong = 'da_xoa' AND moi = ? ORDER BY id", [id, moi]);
  const xoa = (ai, id) => goi(ai, 'POST', `/pos/products/${id}/xoa`, {});
  const khoiPhuc = (ai, id) => goi(ai, 'POST', `/pos/products/${id}/khoi-phuc`, {});
  const quay = async () => ((await goi('chu', 'GET', '/pos/products')).j || []).map((p) => Number(p.id));
  const khoSp = async () => (await goi('chu', 'GET', '/pos/kho/san-pham')).j || {};
  const coQuay = async (id) => (await quay()).includes(id);

  console.log('\nTHỬ XOA-MON-1 — xoá món (khôi phục được) · xoá nhóm kèm món');

  // ── Dữ liệu nền ──
  const nhomNL = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm XM1', 1)")).lastInsertRowid);
  const nlTra = Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, kiem_hang_ngay, tao_luc)
    VALUES ('Trà XM1', 'trà xm1', ?, 'kg', 'g', 0.001, 1000, 1, '2026-12-01T00:00:00')`, [nhomNL])).lastInsertRowid);
  const pn = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc)
    VALUES ('PN', 'XM1-1', 'da_duyet', 'nen', ?, 'nen', ?)`, [getNow(), getNow()])).lastInsertRowid);
  const loNl = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, 1000, NULL, ?, ?)', [nlTra, pn, getNow()])).lastInsertRowid);
  await ghiDb("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, lo_id, so_luong, loai) VALUES (?, ?, ?, 1000, 'nhap')", [pn, nlTra, loNl]);
  const taoMon = async (ten, category = 'tea', gia = 20000) => Number((await goi('chu', 'POST', '/pos/products', { name: ten, price: gia, category, unit: 'ly' })).j.product?.id);
  const congThuc = (id, kieu = 'pha_tai_cho', dong = [{ nguyen_lieu_id: nlTra, luong: 0.01 }]) => goi('chu', 'PUT', `/pos/kho/san-pham/${id}`, { kieu, cong_thuc: dong });
  const A = await taoMon('Trà A XM1'); await congThuc(A);
  const T = await taoMon('Thạch XM1', 'topping', 5000); await congThuc(T);
  const B = await taoMon('Trà B XM1'); await congThuc(B);
  const C = await taoMon('Trà C XM1'); await congThuc(C);
  const D = await taoMon('Trà D XM1'); await congThuc(D);
  const E = await taoMon('Trà E XM1'); await congThuc(E);
  const L = await taoMon('Cốt L XM1'); await congThuc(L, 'lam_san');
  const P = await taoMon('Trà P XM1'); await congThuc(P, 'pha_tai_cho', [{ thanh_phan_id: L, luong: 1 }]);
  const P2 = await taoMon('Trà P2 XM1'); await congThuc(P2, 'pha_tai_cho', [{ thanh_phan_id: L, luong: 1 }]);   // món ĐÃ XOÁ dùng L → không tính (A2b)
  const loL = Number((await ghiDb('INSERT INTO kho_lo (san_pham_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, 10, NULL, ?, ?)', [L, pn, getNow()])).lastInsertRowid);
  await ghiDb("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, 10, 'thanh_pham')", [pn, L, loL]);   // L còn lô → có trong kiểm kê (Q1a)
  for (const m of [B, C]) await goi('chu', 'PUT', `/pos/products/${m}`, { topping_cho_mon: [T] });
  await goi('chu', 'PUT', `/pos/kho/mon/${A}`, { cach_pha: ['Pha trà A'] });
  for (const [i, dong] of [[1, 2], [2, 1]]) {   // đơn 1 có HAI dòng món A, đơn 2 một dòng → số đơn = 2 (không phải 3)
    const o = Number((await ghiDb("INSERT INTO pos_orders (code, subtotal, total, status, payment_method, created_at) VALUES (?, 40000, 40000, 'completed', 'cash', ?)", [`XM1-DON-${i}`, getNow()])).lastInsertRowid);
    for (let j = 0; j < dong; j++) await ghiDb("INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, 'Trà A XM1', 1, 20000, 20000)", [o, A]);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] Bước nâng cấp 066_xoa_mon — chỉ thêm ba cột');
  await thu('A1', async () => {
    const cot = (await q('PRAGMA table_info(pos_products)')).map((c) => c.name);
    k('A1a pos_products có da_xoa · xoa_luc · xoa_boi', ['da_xoa', 'xoa_luc', 'xoa_boi'].every((c) => cot.includes(c)), js(cot.filter((c) => /xoa/.test(c))));
    const b = await mot('SELECT ten FROM pos_nang_cap WHERE so = 66');
    k('A1b pos_nang_cap ghi bước 066 tên xoa_mon', b && /xoa_mon/.test(b.ten || ''), js(b));
    k('A1c món cũ chưa xoá (da_xoa mặc định) vẫn bán ở quầy', await coQuay(A) && Number((await sp(A)).da_xoa ?? 0) === 0, js(await sp(A)));
    k('A1d tệp 066_xoa_mon.js dùng themCot (chỉ thêm, tự sao lưu), không DROP / DELETE', /themCot\(\s*'pos_products'/.test(fs.readFileSync(path.join(MAY_CHU, 'nang_cap', '066_xoa_mon.js'), 'utf8'))
      && !/\b(DROP|DELETE)\b/i.test(fs.readFileSync(path.join(MAY_CHU, 'nang_cap', '066_xoa_mon.js'), 'utf8')));
  });

  muc('[A2] Hộp hỏi: số đơn cũ + "đang là thành phần của" (GET /kho/mon/:id/trang-thai)');
  await thu('A2-tt', async () => {
    const t = await goi('chu', 'GET', `/pos/kho/mon/${A}/trang-thai?xoa=1`);
    k('A2a so_don = 2 (2 đơn, đơn 1 có hai dòng cùng món — đếm ĐƠN, không đếm dòng)', t.j.so_don === 2, js(t.j.so_don));
    const t0 = await goi('chu', 'GET', `/pos/kho/mon/${A}/trang-thai`);
    k('A2w mở màn sửa món (KHÔNG ?xoa=1) → 200, không đếm đơn: không có so_don / thanh_phan_cua (đếm quét bảng đơn chỉ lúc bấm Xoá)',
      t0.status === 200 && typeof t0.j.ban_duoc === 'boolean' && !('so_don' in t0.j) && !('thanh_phan_cua' in t0.j), js(t0.j));
    await xoa('chu', P2);
    const tl = await goi('chu', 'GET', `/pos/kho/mon/${L}/trang-thai?xoa=1`);
    k('A2b món làm sẵn L: thanh_phan_cua = ["Trà P XM1"] (Trà P2 cũng dùng L nhưng ĐÃ XOÁ → không kể)', js(tl.j.thanh_phan_cua) === js(['Trà P XM1']), js(tl.j.thanh_phan_cua));
    k('A2c món không là thành phần của ai: thanh_phan_cua = []', js(t.j.thanh_phan_cua) === '[]', js(t.j.thanh_phan_cua));
  });

  muc('[A6] Quyền — nhân viên thường 403, không token 401, dữ liệu không đổi');
  await thu('A6-quyen', async () => {
    const r = await xoa('nv', A);
    k('A6a nhân viên POST /xoa → 403', r.status === 403 && Number((await sp(A)).is_active) === 1 && !Number((await sp(A)).da_xoa), moTa(r));
    const r2 = await xoa(null, A);
    k('A6b không token POST /xoa → 401', r2.status === 401, moTa(r2));
  });

  muc('[A2] Xoá món');
  await thu('A2-xoa', async () => {
    datGio('2026-12-06T09:15:00');
    const r = await xoa('ql', A);
    const a = await sp(A);
    k('A2d quản lý xoá → 200; da_xoa 1 · is_active 0 · xoa_luc = giờ VN · xoa_boi = người bấm', r.status === 200 && Number(a.da_xoa) === 1 && Number(a.is_active) === 0
      && a.xoa_luc === '2026-12-06T09:15:00' && a.xoa_boi === 'ql_xm1', `${moTa(r)} · ${js({ da_xoa: a.da_xoa, is_active: a.is_active, xoa_luc: a.xoa_luc, xoa_boi: a.xoa_boi })}`);
    const nk = await nhatKy(A, '1');
    k('A2e một dòng nhật ký sửa món (mon · da_xoa · 0 → 1 · người bấm)', nk.length === 1 && nk[0].cu === '0' && nk[0].nguoi === 'ql_xm1', js(nk));
    datGio('2026-12-06T09:20:00');
    const r2 = await xoa('chu', A);
    k('A2f xoá lần hai → 200, KHÔNG ghi lại (xoa_luc / xoa_boi giữ, nhật ký vẫn 1 dòng)', r2.status === 200 && (await sp(A)).xoa_luc === '2026-12-06T09:15:00'
      && (await sp(A)).xoa_boi === 'ql_xm1' && (await nhatKy(A, '1')).length === 1, moTa(r2));
    const r3 = await xoa('chu', 987654);
    k('A2g món không có → 404 KHONG_THAY', la(r3, 404, 'KHONG_THAY'), moTa(r3));
    const r4 = await goi('chu', 'POST', `/pos/products/0x${B.toString(16)}/xoa`, {});   // Number('0x..') = id món B — không được trỏ sang B
    k('A2h id viết dạng hex của món B → không 200, B KHÔNG bị xoá', r4.status !== 200 && !Number((await sp(B))?.da_xoa), moTa(r4));
    k('A2i đơn cũ giữ nguyên tên món (pos_order_items không đổi)', (await q('SELECT product_name FROM pos_order_items WHERE product_id = ?', [A])).every((x) => x.product_name === 'Trà A XM1')
      && (await q('SELECT 1 FROM pos_order_items WHERE product_id = ?', [A])).length === 3);
  });

  muc('[A2] Xoá topping → gỡ khỏi danh sách topping của món khác (cùng giao dịch)');
  await thu('A2-tp', async () => {
    const dTruoc = (await sp(D)).updated_at;
    datGio('2026-12-06T09:30:00');
    const r = await xoa('chu', T);
    k('A2j xoá topping → B và C không còn topping này', r.status === 200 && !(await dsTp(B)).includes(T) && !(await dsTp(C)).includes(T), `${moTa(r)} · ${js([await dsTp(B), await dsTp(C)])}`);
    k('A2k món không dùng topping này không bị ghi (updated_at giữ)', (await sp(D)).updated_at === dTruoc, js([dTruoc, (await sp(D)).updated_at]));
  });

  muc('[A3] Món đã xoá KHÔNG hiện ở chỗ bán / chọn — CÓ ở ngăn "Món đã xoá"');
  await thu('A3', async () => {
    k('A3a quầy GET /products không có món đã xoá (A, topping T)', !(await coQuay(A)) && !(await coQuay(T)) && await coQuay(B));
    const menu = (await goi(null, 'GET', '/kh/menu')).j;
    const tenMenu = js(menu);
    k('A3b App /api/kh/menu không có "Trà A XM1" / "Thạch XM1", vẫn có "Trà B XM1"', !tenMenu.includes('Trà A XM1') && !tenMenu.includes('Thạch XM1') && tenMenu.includes('Trà B XM1'), tenMenu.slice(0, 120));
    const xt = (await goi('chu', 'GET', '/pos/products/nhom/xem-truoc')).j.data || [];
    k('A3c xem trước App (Kho) không có món đã xoá', !xt.some((x) => x.ten === 'Trà A XM1') && xt.some((x) => x.ten === 'Trà B XM1'), js(xt.map((x) => x.ten)));
    const ks = await khoSp();
    k('A3d Kho GET /kho/san-pham: san_pham (= danh sách + ô chọn topping / thành phần / món được thêm) KHÔNG có A, T', Array.isArray(ks.san_pham) && !ks.san_pham.some((p) => [A, T].includes(p.id))
      && ks.san_pham.some((p) => p.id === B), js((ks.san_pham || []).map((p) => p.id)));
    const dx = (ks.da_xoa || []).find((p) => p.id === A);
    k('A3e Kho GET /kho/san-pham: da_xoa có A kèm tên · xoá bởi · lúc', !!dx && dx.name === 'Trà A XM1' && dx.xoa_boi === 'ql_xm1' && dx.xoa_luc === '2026-12-06T09:15:00', js(ks.da_xoa));
    const gocCua = (ma) => (ks.nhom_mon || []).find((g) => g.ma === ma)?.goc;
    k('A3j nhom_mon đánh dấu goc: tea / juice true, Topping false (cùng MA_NHOM_GOC với route xoá nhóm)', gocCua('tea') === true && gocCua('juice') === true && gocCua('topping') === false,
      js((ks.nhom_mon || []).map((g) => [g.ma, g.goc])));
    const td = (await goi('chu', 'GET', '/pos/loyalty/tich-diem')).j.mon || [];
    k('A3f tích điểm theo món không có món đã xoá', !td.some((m) => m.id === A) && td.some((m) => m.id === B), js(td.map((m) => m.id)));
    const cp = (await goi('chu', 'GET', '/pos/kho/cach-pha')).j.mon || [];
    k('A3g Sổ cách pha không có món đã xoá', !cp.some((m) => m.id === A), js(cp.map((m) => m.id)));
    const idTea = ks.san_pham.filter((p) => p.category === 'tea').map((p) => p.id);
    const tt = await goi('chu', 'PUT', '/pos/products/nhom/tea/thu-tu-mon', { id: [...idTea].reverse() });
    k('A3h sắp thứ tự món nhóm: gửi đủ món CHƯA xoá (thiếu món đã xoá) → 200', tt.status === 200, moTa(tt));
    const tt2 = await goi('chu', 'PUT', '/pos/products/nhom/tea/thu-tu-mon', { id: [...idTea, A] });
    k('A3i sắp thứ tự món nhóm: gửi kèm món đã xoá → 400 (máy chủ đếm cùng tập với màn)', tt2.status === 400, moTa(tt2));
  });

  muc('[A2] Món đã xoá không sửa được (giữ bất biến "đã xoá ⇒ không bán")');
  await thu('A2-sua', async () => {
    const r1 = await goi('chu', 'PUT', `/pos/products/${A}`, { is_active: 1 });
    k('A2l PUT /products/:id { is_active: 1 } lên món đã xoá → 409 MON_DA_XOA, vẫn không ở quầy', la(r1, 409, 'MON_DA_XOA') && !(await coQuay(A)) && Number((await sp(A)).is_active) === 0, moTa(r1));
    const r2 = await goi('chu', 'PUT', `/pos/kho/mon/${A}`, { name: 'Trà A2 XM1' });
    k('A2m PUT /kho/mon/:id đổi tên món đã xoá → 409 MON_DA_XOA (ghiMon)', la(r2, 409, 'MON_DA_XOA') && (await sp(A)).name === 'Trà A XM1', moTa(r2));
    const r3 = await goi('chu', 'PUT', `/pos/kho/mon/${A}`, { price: 25000 });
    k('A2n PUT /kho/mon/:id chỉ đổi giá món đã xoá → 409 MON_DA_XOA (nhánh ghiLuuMon), giá giữ', la(r3, 409, 'MON_DA_XOA') && Number((await sp(A)).price) === 20000, moTa(r3));
    const r4 = await goi('chu', 'PUT', `/pos/kho/mon/${B}`, { price: 21000 });
    k('A2o K5: món chưa xoá đổi giá qua cùng đường → 200', r4.status === 200 && Number((await sp(B)).price) === 21000, moTa(r4));
  });

  muc('[A2] Hai người cùng bấm xoá');
  await thu('A2-dua', async () => {
    const [r1, r2] = await Promise.all([xoa('chu', E), xoa('ql', E)]);
    k('A2p hai POST /xoa song song → cả hai 200, MỘT dòng nhật ký', r1.status === 200 && r2.status === 200 && (await nhatKy(E, '1')).length === 1, `${moTa(r1)} · ${moTa(r2)} · ${(await nhatKy(E, '1')).length}`);
  });

  muc('[A6 K5] Món mới / sửa cùng tên món đã xoá vẫn được');
  let A2 = null;
  await thu('K5', async () => {
    A2 = await taoMon('Trà A XM1');
    k('K5a tạo món mới cùng tên món đã xoá → 200', Number.isInteger(A2) && A2 > 0 && A2 !== A, js(A2));
    const r = await goi('chu', 'PUT', `/pos/products/${D}`, { name: 'Trà E XM1' });
    k('K5b đổi tên món đang bán trùng tên món đã xoá → 200', r.status === 200 && (await sp(D)).name === 'Trà E XM1', moTa(r));
  });

  muc('[A2] Khôi phục');
  await thu('A2-kp', async () => {
    const n = await khoiPhuc('nv', A);
    k('A6c nhân viên POST /khoi-phuc → 403, món vẫn đã xoá', n.status === 403 && Number((await sp(A)).da_xoa) === 1, moTa(n));
    const r = await khoiPhuc('chu', A);
    k('A2q khôi phục khi đã có món ĐANG BÁN cùng tên → 409 TEN_TRUNG, không đổi gì', la(r, 409, 'TEN_TRUNG') && Number((await sp(A)).da_xoa) === 1, moTa(r));
    await goi('chu', 'PUT', `/pos/products/${A2}`, { is_active: 0 });
    datGio('2026-12-06T10:00:00');
    const r2 = await khoiPhuc('ql', A);
    const a = await sp(A);
    k('A2r món cùng tên chỉ đang ẨN → khôi phục 200; da_xoa 0 · is_active GIỮ 0 · xoa_luc / xoa_boi xoá', r2.status === 200 && Number(a.da_xoa) === 0 && Number(a.is_active) === 0
      && a.xoa_luc == null && a.xoa_boi == null, `${moTa(r2)} · ${js({ da_xoa: a.da_xoa, is_active: a.is_active, xoa_luc: a.xoa_luc })}`);
    const ks = await khoSp();
    k('A2s sau khôi phục: có lại trong Kho (san_pham), không trong da_xoa, KHÔNG ở quầy', ks.san_pham.some((p) => p.id === A) && !(ks.da_xoa || []).some((p) => p.id === A) && !(await coQuay(A)));
    const nk = await nhatKy(A, '0');
    k('A2t khôi phục ghi một dòng nhật ký (da_xoa 1 → 0)', nk.length === 1 && nk[0].cu === '1' && nk[0].nguoi === 'ql_xm1', js(nk));
    const r3 = await goi('chu', 'PUT', `/pos/products/${A}`, { is_active: 1 });
    k('A2u khôi phục rồi chủ quán bật bán lại → 200, có ở quầy', r3.status === 200 && await coQuay(A), moTa(r3));
    const r4 = await khoiPhuc('chu', 987654);
    k('A2v khôi phục món không có → 404 KHONG_THAY', la(r4, 404, 'KHONG_THAY'), moTa(r4));
  });

  muc('[Q1] Kiểm kê hằng ngày ẩn món làm sẵn đã xoá');
  await thu('Q1', async () => {
    const truoc = (await goi('chu', 'GET', '/pos/kho/kiem-ke?che_do=kiemke')).j;
    const coL = (x) => js(x).includes(`"san_pham_id":${L}`);
    k('Q1a đối chứng: trước khi xoá, kiểm kê có món làm sẵn L', coL(truoc), js(truoc).slice(0, 200));
    await xoa('chu', L);
    const sau = (await goi('chu', 'GET', '/pos/kho/kiem-ke?che_do=kiemke')).j;
    k('Q1b sau khi xoá L: kiểm kê không còn L', !coL(sau) && js(sau).includes('Trà XM1'), js(sau).slice(0, 200));
    // vế "dòng gửi lên" của CÙNG vị từ dsDuocKiem: máy khác còn mở màn kiểm cũ có L → gửi L bị từ chối (moc / moc_luc thật để chỉ vế dòng chặn)
    // gửi ĐỦ mọi dòng của danh sách (không thì KHO_THIEU_SO chặn trước — K3: chỉ vế "món đã xoá" được chặn)
    // bỏ L nếu còn trong danh sách (gốc: L gửi trùng → KHO_DONG_LA vì "gửi trùng" = xanh oan)
    const du = (sau.dong || []).filter((d) => d.san_pham_id !== L).map((d) => ({ ...(d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id } : { san_pham_id: d.san_pham_id }), thuc: '1' }));
    const gui = await goi('chu', 'POST', '/pos/kho/kiem-ke', { che_do: 'kiemke', moc: sau.moc, moc_luc: sau.moc_luc, dong: [...du, { san_pham_id: L, thuc: '5' }] });
    k('Q1c gửi kiểm kê ĐỦ dòng + dòng món đã xoá L → 400 KHO_DONG_LA, không ghi phiếu KK', la(gui, 400, 'KHO_DONG_LA')
      && !(await q("SELECT 1 FROM kho_phieu WHERE loai = 'KK'")).length, moTa(gui));
    const gui2 = await goi('chu', 'POST', '/pos/kho/kiem-ke', { che_do: 'kiemke', moc: sau.moc, moc_luc: sau.moc_luc, dong: du });
    k('Q1d K5: cùng lần gửi KHÔNG có L → 200 (kiểm kê vẫn lưu được sau khi xoá món)', gui2.status === 200 && du.length > 0, moTa(gui2));
  });

  muc('[A4] Xoá nhóm');
  const taoNhom = async (ten) => (await goi('chu', 'POST', '/pos/products/nhom', { ten })).j.nhom?.ma;
  await thu('A4', async () => {
    const X = await taoNhom('Nhóm X XM1');
    const X1 = await taoMon('X1 XM1', X), X2 = await taoMon('X2 XM1', X);
    await goi('chu', 'PUT', `/pos/products/${X2}`, { is_active: 0 });
    const r0 = await goi('chu', 'DELETE', `/pos/products/nhom/${X}`);
    k('A4a nhóm còn món (một đang ẩn), không kem_mon → 409 NHOM_CON_MON, nhóm còn', la(r0, 409, 'NHOM_CON_MON') && !!(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [X])), moTa(r0));
    const rn = await goi('nv', 'DELETE', `/pos/products/nhom/${X}?kem_mon=1`);
    k('A6d nhân viên DELETE ?kem_mon=1 → 403, không món nào bị xoá', rn.status === 403 && !Number((await sp(X1)).da_xoa) && !!(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [X])), moTa(rn));
    const r = await goi('chu', 'DELETE', `/pos/products/nhom/${X}?kem_mon=1`);
    const [x1, x2] = [await sp(X1), await sp(X2)];
    k('A4b kem_mon=1 → 200: hai món da_xoa 1 · is_active 0, nhóm mất', r.status === 200 && [x1, x2].every((m) => Number(m.da_xoa) === 1 && Number(m.is_active) === 0)
      && !(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [X])), `${moTa(r)} · ${js([x1?.da_xoa, x2?.da_xoa])}`);
    k('A4c món của nhóm đã xoá giữ category = mã cũ (mồ côi = "Chưa xếp nhóm"), có trong ngăn Món đã xoá + nhật ký từng món', x1.category === X
      && ((await khoSp()).da_xoa || []).filter((p) => [X1, X2].includes(p.id)).length === 2
      && (await nhatKy(X1, '1')).length === 1 && (await nhatKy(X2, '1')).length === 1, js([x1.category, X]));

    const Y = await taoNhom('Nhóm Y XM1');
    const Y1 = await taoMon('Y1 XM1', Y);
    await xoa('chu', Y1);
    const ry = await goi('chu', 'DELETE', `/pos/products/nhom/${Y}`);
    k('A4d nhóm chỉ còn món đã xoá, KHÔNG kem_mon → 200 (ngay dưới ngưỡng "còn món")', ry.status === 200 && !(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [Y])), moTa(ry));
    const Q = await taoNhom('Nhóm Q XM1');
    const rq = await goi('chu', 'DELETE', `/pos/products/nhom/${Q}`);
    k('A4e K5: nhóm rỗng xoá như cũ → 200', rq.status === 200, moTa(rq));

    const T2 = await taoMon('Trân châu XM1', 'topping', 5000);
    const rt = await goi('chu', 'DELETE', '/pos/products/nhom/topping?kem_mon=1');
    k('A4f nhóm Topping (cố định) kem_mon=1 → 409 NHOM_CO_DINH, topping không bị xoá', la(rt, 409, 'NHOM_CO_DINH') && !Number((await sp(T2)).da_xoa) && Number((await sp(T2)).is_active) === 1, moTa(rt));
    const rj = await goi('chu', 'DELETE', '/pos/products/nhom/juice?kem_mon=1');
    k('A4g nhóm gốc juice kem_mon=1 → 409 NHOM_GOC', la(rj, 409, 'NHOM_GOC'), moTa(rj));
  });

  muc('[A0.4] Lưu "món được thêm" của topping KHÔNG đụng món đã xoá (màn không còn thấy món đã xoá → không được coi là bỏ tick)');
  await thu('A0-duoc-them', async () => {
    const T3 = await taoMon('Đậu XM1', 'topping', 5000); await congThuc(T3);
    const M1 = await taoMon('Trà M1 XM1'), M2 = await taoMon('Trà M2 XM1');
    for (const m of [M1, M2]) await goi('chu', 'PUT', `/pos/products/${m}`, { topping_cho_mon: [T3] });
    await xoa('chu', M2);
    const truoc = await dsTp(M2);
    const r = await goi('chu', 'PUT', `/pos/kho/mon/${T3}`, { mon_duoc_them: [M1] });
    k('A0d topping Đậu: lưu "món được thêm" = [M1] (màn không thấy M2 đã xoá) → 200; M1 giữ Đậu; M2 ĐÃ XOÁ vẫn còn Đậu (khôi phục về nguyên)',
      r.status === 200 && js(truoc) === js([T3]) && js(await dsTp(M1)) === js([T3]) && js(await dsTp(M2)) === js([T3]), `${moTa(r)} · M1 ${js(await dsTp(M1))} · M2 ${js(await dsTp(M2))}`);
    // màn CŨ chưa tải lại (máy khác vừa xoá M3) còn tick M3 → bỏ qua M3, lần lưu vẫn qua (không 400 sai nghĩa, không huỷ thay đổi khác)
    const M3 = await taoMon('Trà M3 XM1');
    await xoa('chu', M3);
    const r2 = await goi('chu', 'PUT', `/pos/kho/mon/${T3}`, { mon_duoc_them: [M1, M3] });
    k('A0e màn cũ gửi [M1, M3] mà M3 vừa bị xoá → 200; M3 đã xoá KHÔNG được thêm Đậu; M1 giữ', r2.status === 200 && js(await dsTp(M3)) === '[]' && js(await dsTp(M1)) === js([T3]),
      `${moTa(r2)} · M3 ${js(await dsTp(M3))}`);
    // topping RA khỏi nhóm Topping: lời hỏi CAN_XAC_NHAN chỉ đếm / kể món CHƯA xoá (món đã xoá chủ quán không còn thấy) — vẫn gỡ khỏi cả món đã xoá
    const T4 = await taoMon('Thạch dừa XM1', 'topping', 5000); await congThuc(T4);
    const M4 = await taoMon('Trà M4 XM1'), M5 = await taoMon('Trà M5 XM1');
    for (const m of [M4, M5]) await goi('chu', 'PUT', `/pos/products/${m}`, { topping_cho_mon: [T4] });
    await xoa('chu', M4);
    const h = await goi('chu', 'PUT', `/pos/kho/mon/${T4}`, { category: 'tea' });
    k('A0f topping dùng ở M5 (đang bán) + M4 (đã xoá) ra khỏi nhóm Topping → 409 CAN_XAC_NHAN so_mon 1, tên chỉ "Trà M5 XM1"', la(h, 409, 'CAN_XAC_NHAN') && h.j.so_mon === 1
      && js(h.j.ten) === js(['Trà M5 XM1']), `${moTa(h)} · ${js(h.j)}`);
    await goi('chu', 'PUT', `/pos/products/${M5}`, { topping_cho_mon: [] });
    const h2 = await goi('chu', 'PUT', `/pos/kho/mon/${T4}`, { category: 'tea' });
    k('A0g chỉ còn món ĐÃ XOÁ dùng topping → 200 không hỏi; vẫn gỡ khỏi M4 (topping không còn là topping)', h2.status === 200 && js(await dsTp(M4)) === '[]', `${moTa(h2)} · M4 ${js(await dsTp(M4))}`);
  });

  muc('[A4] Xoá nhóm kèm món là MỘT giao dịch (TRIGGER làm hỏng giữa chừng)');
  await thu('A4-gd', async () => {
    const Z = await taoNhom('Nhóm Z XM1');
    const Z1 = await taoMon('Z1 XM1', Z), Z2 = await taoMon('Z2 XM1', Z);
    const [dau, sau] = Z1 < Z2 ? [Z1, Z2] : [Z2, Z1];
    await ghiDb(`CREATE TRIGGER thu_xm1_hong AFTER UPDATE OF da_xoa ON pos_products WHEN NEW.id = ${sau} AND NEW.da_xoa = 1 BEGIN SELECT RAISE(ABORT, 'thu_xm1 hong'); END`);
    const r = await goi('chu', 'DELETE', `/pos/products/nhom/${Z}?kem_mon=1`);
    await ghiDb('DROP TRIGGER IF EXISTS thu_xm1_hong');
    k('A4h món thứ hai hỏng → không 200; món THỨ NHẤT vẫn chưa xoá, đang bán; nhóm còn; không nhật ký', r.status !== 200 && !Number((await sp(dau)).da_xoa) && Number((await sp(dau)).is_active) === 1
      && !!(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [Z])) && (await nhatKy(dau, '1')).length === 0, `${moTa(r)} · ${js((await sp(dau)).da_xoa)}`);

    const W = await taoNhom('Nhóm W XM1');
    const W1 = await taoMon('W1 XM1', W);
    await ghiDb(`CREATE TRIGGER thu_xm1_chen AFTER UPDATE OF da_xoa ON pos_products WHEN NEW.id = ${W1} AND NEW.da_xoa = 1 BEGIN
      INSERT INTO pos_products (code, name, category, price, unit, is_active, created_at, updated_at) VALUES ('XM1-CHEN', 'Chen XM1', '${W}', 1000, 'ly', 1, '2026-12-06T10:00:00', '2026-12-06T10:00:00'); END`);
    const rw = await goi('chu', 'DELETE', `/pos/products/nhom/${W}?kem_mon=1`);
    await ghiDb('DROP TRIGGER IF EXISTS thu_xm1_chen');
    k('A4i có món chen vào nhóm giữa lúc xoá → 409 NHOM_CON_MON; W1 KHÔNG bị xoá (cả giao dịch huỷ), nhóm còn', la(rw, 409, 'NHOM_CON_MON') && !Number((await sp(W1)).da_xoa)
      && !!(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [W])), `${moTa(rw)} · ${js((await sp(W1)).da_xoa)}`);
  });

  sv.close();

  // ═════════════════════════════════════════════════════════════════════════
  const tepXoa = path.join(CLIENT_SRC, 'pages', 'Kho', 'XoaMon.jsx');
  muc('[A5] XoaMon.jsx — nút "Xoá món" + hỏi lại ngay trong màn (dựng thật)');
  await thu('A5-xoa', async () => {
    const man = await chayMan(tepXoa);
    let xong = 0;
    const m = await man({ sp: { id: 5, name: 'Trà A' }, xong: async () => { xong++; } },
      (u) => (u === '/kho/mon/5/trang-thai?xoa=1' ? { so_don: 3, thanh_phan_cua: ['Trà P', 'Trà Q'] } : null));
    k('A5a nút "Xoá món" có (không emoji — luật GIAODIEN4b A4a); chưa bấm thì không có hộp hỏi', !!m.nut('Xoá món') && !/đơn cũ/.test(m.chu()), m.chu());
    await m.bam('Xoá món');
    k('A5b bấm → hộp hỏi NGAY TRONG màn: "3 đơn cũ vẫn giữ tên món" + "Đang là thành phần của: Trà P, Trà Q"', /3 đơn cũ vẫn giữ tên món/.test(m.chu()) && /Đang là thành phần của: Trà P, Trà Q/.test(m.chu())
      && m.goi().length === 0, m.chu());
    await m.bam('Thôi');
    k('A5c "Thôi" → đóng hộp, không gọi gì', !/đơn cũ/.test(m.chu()) && m.goi().length === 0, m.chu());
    await m.bam('Xoá món');
    await m.bam('Xoá');
    k('A5d "Xoá" → POST /products/5/xoa một lần, rồi gọi xong()', js(m.goi().map((g) => [g[0], g[1]])) === js([['post', '/products/5/xoa']]) && xong === 1, js(m.goi()));
    const m2 = await man({ sp: { id: 6, name: 'Trà B' }, xong: async () => {} }, (u) => (u === '/kho/mon/6/trang-thai?xoa=1' ? { so_don: 0, thanh_phan_cua: [] } : null));
    await m2.bam('Xoá món');
    k('A5e món không là thành phần → không có dòng "Đang là thành phần"', /0 đơn cũ/.test(m2.chu()) && !/thành phần/.test(m2.chu()), m2.chu());
    k('A5f không dùng window.confirm (mã, bỏ chú thích)', !/window\.confirm|confirm\(/.test(fs.readFileSync(tepXoa, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')));
  });

  muc('[A5] Ngăn "Món đã xoá (N)" + Khôi phục (dựng thật)');
  await thu('A5-ngan', async () => {
    const man = await chayMan(tepXoa, 'MonDaXoa');
    let tai = 0;
    const ds = [{ id: 7, name: 'Trà A', xoa_boi: 'ql', xoa_luc: '2026-12-06T09:15:00' }, { id: 8, name: 'Trà B', xoa_boi: 'chu', xoa_luc: '2026-12-05T20:00:00' }];
    const m = await man({ ds, tai: async () => { tai++; } });
    k('A5g tiêu đề "Món đã xoá (2)"; dòng "Trà A · xoá bởi ql 06.12.2026"', /Món đã xoá \(2\)/.test(m.chu()) && /Trà A · xoá bởi ql 06\.12\.2026/.test(m.chu()), m.chu());
    await m.bam('Khôi phục');
    k('A5h "Khôi phục" (dòng đầu) → POST /products/7/khoi-phuc rồi tải lại', js(m.goi().map((g) => [g[0], g[1]])) === js([['post', '/products/7/khoi-phuc']]) && tai === 1, js(m.goi()));
    const m0 = await man({ ds: [], tai: async () => {} });
    k('A5i không có món đã xoá → ngăn không vẽ', m0.rong(), m0.chu());
  });

  muc('[A5] DanhSachMon.jsx — bút chì nhóm: "Xoá nhóm" không mờ, nhóm còn món → "Xoá nhóm và N món" (dựng thật)');
  await thu('A5-nhom', async () => {
    const man = await chayMan(path.join(CLIENT_SRC, 'pages', 'Kho', 'DanhSachMon.jsx'));
    const mon = (id, name, extra = {}) => ({ id, name, category: 'nm_x', is_active: 1, price: 10000, kieu: 'pha_tai_cho', cong_thuc: [], la_topping: 0, ...extra });
    const dl = { nhom_mon: [{ id: 1, ma: 'nm_x', ten: 'Nhóm X', thu_tu: 1 }, { id: 2, ma: 'nm_r', ten: 'Nhóm R', thu_tu: 2 }],
      san_pham: [mon(1, 'Món một'), mon(2, 'Món hai', { is_active: 0 })], da_xoa: [{ id: 9, name: 'Cũ', xoa_boi: 'chu', xoa_luc: '2026-12-01T08:00:00' }] };
    const tra = (u) => (u.startsWith('/kho/mon-chua-san') ? { mon: [], so: 0 } : u.startsWith('/products/nhom/xem-truoc') ? { data: [] } : null);
    const m = await man({ dl, quanLy: true, onMo() {}, onThem() {}, tai: async () => null }, tra);
    const ngan = m.tim((e) => typeof e.type === 'function' && e.type.name === 'MonDaXoa')[0];
    k('A5j cuối trang có ngăn MonDaXoa nhận đúng dl.da_xoa', !!ngan && ngan.props.ds === dl.da_xoa, js(ngan?.props?.ds));
    const but = m.tim((e) => e.type === 'button' && e.props['aria-label'] === 'Sửa nhóm Nhóm X')[0];
    await but.props.onClick();
    await new Promise((ok) => setTimeout(ok, 5));
    k('A5k nút "Xoá nhóm" KHÔNG mờ dù nhóm còn 2 món', m.nut('Xoá nhóm') && !m.nut('Xoá nhóm').props.disabled, js(m.nut('Xoá nhóm')?.props?.disabled));
    await m.bam('Xoá nhóm');
    k('A5l hỏi lại: dòng "Nhóm còn 2 món: Món một, Món hai" + nút "Xoá nhóm và 2 món"', /Nhóm còn 2 món: Món một, Món hai/.test(m.chu()) && !!m.nut('Xoá nhóm và 2 món'), m.chu());
    await m.bam('Xoá nhóm và 2 món');
    k('A5m bấm → DELETE /products/nhom/nm_x?kem_mon=1', js(m.goi().map((g) => [g[0], g[1]])) === js([['delete', '/products/nhom/nm_x?kem_mon=1']]), js(m.goi()));
    const m2 = await man({ dl, quanLy: true, onMo() {}, onThem() {}, tai: async () => null }, tra);
    await m2.tim((e) => e.type === 'button' && e.props['aria-label'] === 'Sửa nhóm Nhóm R')[0].props.onClick();
    await new Promise((ok) => setTimeout(ok, 5));
    await m2.bam('Xoá nhóm');
    await m2.bam('Xoá hẳn');
    k('A5n nhóm rỗng: "Xoá hẳn" → DELETE /products/nhom/nm_r (không kem_mon)', js(m2.goi().map((g) => [g[0], g[1]])) === js([['delete', '/products/nhom/nm_r']]), js(m2.goi()));
    // nhóm GỐC (máy chủ đánh dấu goc — 409 NHOM_GOC khi xoá): bút chì KHÔNG mời "Xoá nhóm" (trước XOA-MON-1 nút mờ khi còn món); vẫn đổi tên được
    const dlG = { ...dl, nhom_mon: [...dl.nhom_mon, { id: 3, ma: 'tea', ten: 'Trà', thu_tu: 3, goc: true }], san_pham: [...dl.san_pham, mon(3, 'Món ba', { category: 'tea' })] };
    const m3 = await man({ dl: dlG, quanLy: true, onMo() {}, onThem() {}, tai: async () => null }, tra);
    await m3.tim((e) => e.type === 'button' && e.props['aria-label'] === 'Sửa nhóm Trà')[0].props.onClick();
    await new Promise((ok) => setTimeout(ok, 5));
    k('A5s nhóm gốc (goc) còn món: bút chì có "Lưu nhóm", KHÔNG có nút "Xoá nhóm"', !!m3.nut('Lưu nhóm') && !m3.nut('Xoá nhóm'), m3.chu());
  });

  muc('[A5] KhoiCongThuc.jsx — thành phần là món đã xoá vẫn hiện tên (dựng thật)');
  await thu('A5-ct', async () => {
    const man = await chayMan(path.join(CLIENT_SRC, 'pages', 'Kho', 'KhoiCongThuc.jsx'));
    const f = { kieu: 'pha_tai_cho', dong: [{ loai: 'sp', id: 9, so: '1' }, { loai: 'sp', id: 4, so: '1' }] };
    const m = await man({ f, doi() {}, chuQuan: true, nl: [], dsMon: [{ id: 4, name: 'Cốt sống', kieu: 'lam_san' }], monDaXoa: [{ id: 9, name: 'Cốt cũ' }], spId: 1, banTheo: 'ly', taiNL() {} });
    k('A5o dòng công thức có thành phần đã xoá vẽ "Cốt cũ (đã xoá)", thành phần thường vẽ tên như cũ', /Cốt cũ \(đã xoá\)/.test(m.chu()) && /Cốt sống/.test(m.chu()) && !/Cốt sống \(đã xoá\)/.test(m.chu()), m.chu().slice(0, 200));
  });

  muc('[A5] SanPham.jsx gắn đủ: XoaMon cuối form món ĐÃ LƯU (có quyền), ngăn MonDaXoa ở DanhSachMon, monDaXoa vào KhoiCongThuc');
  await thu('A5-gan', async () => {
    const sp = fs.readFileSync(path.join(CLIENT_SRC, 'pages', 'Kho', 'SanPham.jsx'), 'utf8');
    const ds = fs.readFileSync(path.join(CLIENT_SRC, 'pages', 'Kho', 'DanhSachMon.jsx'), 'utf8');
    k('A5p SanPham: {sp && <quyền manage_settings> && <XoaMon sp={sp} …/>}', /\{sp && duocXoa && <XoaMon sp=\{sp\}/.test(sp) && /duocXoa = hasPermission\('manage_settings'\)/.test(sp), '');
    k('A5q SanPham: KhoiCongThuc nhận monDaXoa={dl.da_xoa}', /<KhoiCongThuc [^>]*monDaXoa=\{dl\.da_xoa\}/.test(sp));
    k('A5r DanhSachMon: <MonDaXoa ds={dl.da_xoa} …/> chỉ cho người sửa được', /quanLy && duocSua && <MonDaXoa ds=\{dl\.da_xoa\}/.test(ds));
  });

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
