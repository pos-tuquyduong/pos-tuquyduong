#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ NHU-CAU-1 — nhu cầu món là DỮ LIỆU (pos_nhu_cau, bước 068): sửa danh sách + bảng tick nhanh ở Cài đặt quán › App khách hàng (CHỈ chủ quán),
 *  nhãn "Mới" theo số ngày cài đặt, hợp đồng /api/kh/menu thêm nhu_cau_ds[] + moi.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_NHUCAU1.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHSP1.js: database.js thật + libsql trên kho TẠM (chỉ thay ketNoiKho), route thật products / settings / kh qua app.listen(0), JWT theo vai trò.
 *  Màn hình: khuôn chayMan của thu_HUONGDANPHA1.js (bộ hook tối giản + api giả ghi lại từng lần gọi) cho NhuCau.jsx, AppKhachHang.jsx, FormThongTinMon;
 *  BieuTuongNhuCau dựng THẬT bằng react-dom/server. Số mốc ngày TÍNH TAY từ getNow (ghi cạnh ca).
 * ════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_nhucau1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_nhucau1_nv_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_nhucau1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_nhucau1';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);
const bang = (a, b) => js(a) === js(b);
const cho = (ms = 30) => new Promise((ok) => setTimeout(ok, ms));
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

// Số mong đợi viết TAY (phiếu A1 / A4 + thư App KH 06.12 mục 2) — không đọc từ code đang thử.
const GIEO = [['ngu_ngon', 'Ngủ ngon', 'moon'], ['dep_da', 'Đẹp da', 'blossom'], ['am_bung', 'Ấm bụng', 'flame'], ['tinh_tao', 'Tỉnh táo', 'sun'],
  ['bo_khi', 'Bổ khí', 'swirl'], ['giai_nhiet', 'Giải nhiệt', 'drop']];
const BIEU_TUONG = ['moon', 'blossom', 'flame', 'sun', 'swirl', 'drop', 'leaf', 'heart', 'tea'];
const KHOA_DS_APP = ['anh', 'icon', 'id', 'ten', 'thu_tu'];
const png = (n) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(n - 8, 7)]);

// ── Màn dựng với bộ hook tối giản (khuôn chayMan thu_HUONGDANPHA1.js) — api giả ghi lại MỌI lần gọi vào __NC.goi ─────────────────────────────────────────
async function chayMan(tep, tenXuat = 'default') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__NC = globalThis.__NC || {};
  Object.assign(globalThis.__NC, { R });
  const apiGia = `const g = (ten) => (...a) => { globalThis.__NC.goi.push([ten, ...a]); return globalThis.__NC.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request') };
    export const nhuCauApi = new Proxy({}, { get: (_, ten) => g('nhuCau.' + String(ten)) });
    export const productsApi = { updateThongTin: g('updateThongTin') };
    export const ndKhoaApi = { ds: async () => ({ data: [] }), tao: g('ndTao'), thuHoi: g('ndThuHoi') };
    export const theViApi = { trangThai: async () => ({ da_cai: false, bat: false }), bat: async () => ({}) };
    export const usersApi = { datPinDuyet: g('datPinDuyet') };`;   // QUYEN-THEM-1: HoiPin đặt PIN duyệt lần đầu qua usersApi
  const vo = { 'utils/api': apiGia,
    'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__NC.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__NC.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__NC.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "lỗi";',
    '/Kho/anh': 'export const thuNhoAnh = async () => ({ type: "image/webp", size: 10 }); export const ANH_NGUYEN_LIEU = {};',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    'react-dom': 'export const createPortal = (x) => x;',
    '/components/ThongTinMon': 'export const quenNhuCau = () => { globalThis.__NC.goi.push(["quenNhuCau"]); };',
    react: 'module.exports = globalThis.__NC.R;', 'react/jsx-runtime': 'module.exports = globalThis.__NC.R;',
    // QUYEN-THEM-1: thẻ App khách hàng đọc quyền qua useAuth — __NC.quyen = null: chủ quán (mọi mã); mảng = quản lý được trao đúng các mã đó
    'contexts/AuthContext': 'export const useAuth = () => { const q = globalThis.__NC.quyen; return { user: { role: q ? "manager" : "owner" }, hasPermission: (m) => !q || q.includes(m) }; };' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `${tenXuat === 'default' ? `export { default } from ${js(tep)};` : `export { ${tenXuat} as default } from ${js(tep)};`} export * from ${js(tep)};`, resolveDir: GOC, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const C = mo.exports.default;
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return Object.assign(async (props, tra) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__NC, { goi: [], bao: [], tra });
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await cho();
    const tim = (f) => duyet(ve(), f);
    const viec = (v, them = () => true) => tim((e) => e.props['data-viec'] === v && them(e));
    const bam = async (e, ev = { target: {}, preventDefault() {}, stopPropagation() {} }) => { await (e.props.onClick || e.props.onChange)(ev); await cho(); };
    const chu = (e) => { const ra = []; const d = (x) => { if (typeof x === 'string' || typeof x === 'number') ra.push(String(x)); else if (Array.isArray(x)) x.forEach(d); else if (x && x.props) d(x.props.children); }; d(e); return ra.join(''); };
    const trong = (e, f) => duyet(e.props.children, f);
    return { tim, viec, bam, chu, trong, goi: () => globalThis.__NC.goi, bao: () => globalThis.__NC.bao };
  }, { xuat: mo.exports });
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const { getNow, truGiay } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(path.join(MAY_CHU, 'routes', 'products.js')));
  app.use('/api/pos/settings', require(path.join(MAY_CHU, 'routes', 'settings.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const nhieu = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const chuQuan = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chuQuan.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_nc1', 'manager'], ['nv', 'nv_nc1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  await ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', ['manager', 'manage_settings', 1]);
  await ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', ['staff', 'manage_settings', 0]);
  await ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', ['manager', 'sua_mon_gia', 1]);   // QUYEN-RA-1: sửa món & giá = quyền riêng (069 chép từ manage_settings)
  await ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', ['staff', 'sua_mon_gia', 0]);
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' })]));
  const goi = async (ai, method, url, body, kieu) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = kieu || 'application/json';
    if (ai) headers.Authorization = 'Bearer ' + the[ai];
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body) });
      const buf = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* ảnh */ }
      return { status: r.status, j, h: r.headers, buf };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, s, code) => r.status === s && (code === undefined || r.j.code === code);

  // 3 món đang bán + 1 món tắt bán. Món 1 gắn sẵn 2 mã CŨ (dữ liệu trước việc này).
  const MON = {};
  for (const [ten, loai, ma, bat] of [['Trà gừng mật ong', 'juice', 901, 1], ['Nước ép táo', 'juice', 902, 1], ['Trà sen', 'tea', 903, 1], ['Trà cũ ngừng bán', 'tea', 904, 0]]) {
    MON[ma] = Number((await ghiDb('INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id, created_at) VALUES (?, ?, ?, 30000, ?, ?, ?, ?)',
      [`NC1_${ma}`, ten, loai, bat, loai, ma, '2026-01-01T08:00:00'])).lastInsertRowid);
  }
  imLang(); await require('./gia_lap/monThu').dungMonThu(db); noiLai();
  const nhuCauMon = async (id) => { try { return JSON.parse((await mot('SELECT nhu_cau FROM pos_products WHERE id = ?', [id]))?.nhu_cau || '[]'); } catch { return 'hỏng'; } };
  const datNhuCau = (id, ds) => ghiDb('UPDATE pos_products SET nhu_cau = ? WHERE id = ?', [ds ? js(ds) : null, id]);
  const dsCsdl = () => nhieu('SELECT ma, ten, icon, thu_tu, hien FROM pos_nhu_cau ORDER BY thu_tu, id');
  const docDs = async () => (await goi('chu', 'GET', '/pos/products/nhu-cau')).j;
  const luuDs = (ai, ds) => goi(ai, 'PUT', '/pos/products/nhu-cau', { ds });
  const dsHienTai = async () => ((await docDs()).nhu_cau || []).map(({ ma, ten, icon, hien }) => ({ ma, ten, icon, hien }));
  const menu = async (ai) => (await goi(null, 'GET', '/kh/menu')).j;
  const monApp = async (id) => ((await menu()).data || []).find((m) => m.ma === `${id === MON[901] ? 'juice_901' : id === MON[902] ? 'juice_902' : 'tea_903'}`);
  const nhatKy = (doiTuong) => nhieu('SELECT * FROM kho_nhat_ky_sua WHERE doi_tuong = ? ORDER BY id', [doiTuong]);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] Bước 068 — bảng nhu cầu, gieo đúng 6 mã cũ, món cũ giữ tick');
  await chay('A1', async () => {
    const ds = await dsCsdl();
    k('A1a pos_nhu_cau có ĐÚNG 6 mã cũ, tên cũ, thứ tự 1–6, đang hiện', bang(ds.map((r) => [r.ma, r.ten, Number(r.thu_tu), Number(r.hien)]), GIEO.map(([m, t], i) => [m, t, i + 1, 1])), js(ds));
    k('A4c 6 mã gieo đúng cặp biểu tượng của App', bang(ds.map((r) => r.icon), GIEO.map((g) => g[2])), js(ds.map((r) => r.icon)));
    // Món gắn mã TRƯỚC 068: gỡ dấu bước 68 + hai bảng, gắn mã, chạy lại bộ nâng cấp.
    await ghiDb('DELETE FROM pos_nang_cap WHERE so = 68').catch(() => null);
    await ghiDb('DROP TABLE IF EXISTS pos_anh_nhu_cau'); await ghiDb('DROP TABLE IF EXISTS pos_nhu_cau');
    await datNhuCau(MON[901], ['bo_khi', 'ngu_ngon']);
    const { chayNangCap } = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    imLang(); const lai = await chayNangCap({ beginTransaction: db.beginTransaction, query: db.query }); noiLai();
    const ds2 = await dsCsdl();
    k('A1b món gắn ["bo_khi","ngu_ngon"] trước 068 còn nguyên sau 068; bảng gieo lại đủ 6', lai.hong === null && bang(await nhuCauMon(MON[901]), ['bo_khi', 'ngu_ngon']) && ds2.length === 6, js({ lai, ds2: ds2.length }));
    const m = await monApp(MON[901]);
    k('A1b2 /api/kh/menu vẫn trả 2 mã cũ của món (đều đang hiện)', !!m && bang(m.nhu_cau, ['bo_khi', 'ngu_ngon']), js(m && m.nhu_cau));
    const lai2 = await chayNangCap({ beginTransaction: db.beginTransaction, query: db.query });
    k('A1b3 chạy lại nâng cấp: không hỏng, vẫn 6 dòng', lai2.hong === null && (await dsCsdl()).length === 6, js(lai2));
  });

  muc('[A2] PUT /pos/products/nhu-cau — lưu CẢ danh sách một lần (kiểm hết rồi mới ghi)');
  let maMoi = null;
  await chay('A2', async () => {
    const goc6 = await dsHienTai();
    const r24 = await luuDs('chu', [...goc6, { ten: 'Ă'.repeat(24), icon: 'leaf', hien: 0 }]);
    const ds = await dsCsdl();
    maMoi = ds.find((r) => !GIEO.some((g) => g[0] === r.ma))?.ma || null;
    k('A2a thêm tên 24 ký tự → 200, dòng mới thứ 7, mã mới dạng chữ không dấu', la(r24, 200) && ds.length === 7 && Number(ds[6].thu_tu) === 7 && /^[a-z0-9_]+$/.test(maMoi || ''), `${mt(r24)} ${js(ds[6])}`);
    k('A2a4 dòng mới gửi hien 0 → lưu ĐÚNG là ẩn', Number(ds[6]?.hien) === 0, js(ds[6]));
    k('A7f nhật ký: dòng "thêm" mang mã mới + người = chủ quán', (await nhatKy('nhu_cau')).some((d) => d.truong === 'them' && d.moi === maMoi && d.nguoi === chuQuan.username), js((await nhatKy('nhu_cau')).slice(-2)));
    const truoc = js(await dsCsdl());
    const hien7 = await dsHienTai();
    const them7 = (ten, icon = 'leaf') => [...hien7, { ten, icon, hien: 1 }];
    const ca = [['tên 25 ký tự', them7('Ă'.repeat(25)), 'TEN_KHONG_HOP_LE'], ['tên rỗng', them7('   '), 'TEN_KHONG_HOP_LE'], ['biểu tượng lạ', them7('Tốt', 'star'), 'YEU_CAU_KHONG_HOP_LE'], ['ẩn/hiện lạ (5)', [...hien7, { ten: 'Tốt', icon: 'leaf', hien: 5 }], 'YEU_CAU_KHONG_HOP_LE'],
      ['thiếu một mã cũ', (await dsHienTai()).slice(1), 'MA_KHONG_HOP_LE'], ['trùng mã (đủ số dòng, thiếu một mã)', [...(await dsHienTai()).slice(1), (await dsHienTai())[1]], 'MA_KHONG_HOP_LE'], ['thừa một dòng trùng', [...(await dsHienTai()), (await dsHienTai())[0]], 'MA_KHONG_HOP_LE'],
      ['mã lạ', [...(await dsHienTai()), { ma: 'khong_co', ten: 'X', icon: 'tea', hien: 1 }], 'MA_KHONG_HOP_LE'], ['không phải mảng', 'x', 'YEU_CAU_KHONG_HOP_LE']];
    for (const [ten, than, code] of ca) {
      const r = await luuDs('chu', than);
      k(`A2a2 ${ten} → 400 ${code}`, la(r, 400, code), mt(r));
    }
    k('A2a3 mọi lần bị từ chối KHÔNG ghi gì', js(await dsCsdl()) === truoc);
    // A2b đổi tên + biểu tượng: món giữ tick (mã không đổi)
    const ds2 = (await dsHienTai()).map((x) => (x.ma === 'bo_khi' ? { ...x, ten: 'Bồi bổ', icon: 'heart' } : x));
    const r2 = await luuDs('chu', ds2);
    const bk = (await dsCsdl()).find((r) => r.ma === 'bo_khi');
    k('A2b đổi tên "Bổ khí" → "Bồi bổ" + biểu tượng: mã giữ, món vẫn tick bo_khi', la(r2, 200) && bk?.ten === 'Bồi bổ' && bk?.icon === 'heart' && (await nhuCauMon(MON[901])).includes('bo_khi'), js(bk));
    // A2c ẩn: tick giữ
    const r3 = await luuDs('chu', (await dsHienTai()).map((x) => (x.ma === 'ngu_ngon' ? { ...x, hien: 0 } : x)));
    k('A2c ẩn "Ngủ ngon" → hien 0, món VẪN giữ mã ngu_ngon', la(r3, 200) && Number((await dsCsdl()).find((r) => r.ma === 'ngu_ngon')?.hien) === 0 && (await nhuCauMon(MON[901])).includes('ngu_ngon'));
    // A2d đổi thứ tự: đảo 2 dòng đầu
    const h = await dsHienTai();
    const r4 = await luuDs('chu', [h[1], h[0], ...h.slice(2)]);
    const sau = await dsCsdl();
    k('A2d đổi thứ tự → thu_tu theo vị trí gửi', la(r4, 200) && sau[0].ma === h[1].ma && sau[1].ma === h[0].ma && sau.every((r, i) => Number(r.thu_tu) === i + 1), js(sau.map((r) => r.ma)));
    const nk = await nhatKy('nhu_cau');
    k('A7e nhật ký: dòng đổi tên mang người = chủ quán, cũ / mới đúng', nk.some((d) => d.truong === 'ten' && d.cu === 'Bổ khí' && d.moi === 'Bồi bổ' && d.nguoi === chuQuan.username), js(nk.slice(-3)));
    const truocL8 = (await nhatKy('nhu_cau')).length;
    const r5 = await luuDs('chu', await dsHienTai());
    k('L8 gửi lại đúng danh sách đang có → 200, không thêm dòng nhật ký', la(r5, 200) && (await nhatKy('nhu_cau')).length === truocL8, `${mt(r5)} ${truocL8}`);
    const r6 = await luuDs('chu', (await dsHienTai()).map((x) => (x.ma === 'tinh_tao' ? { ...x, ten: '  Tỉnh táo  ' } : x)));
    const tt = (await dsCsdl()).find((r) => r.ma === 'tinh_tao');
    k('A2a5 tên gửi có dấu cách đầu / cuối → lưu tên ĐÃ cắt "Tỉnh táo", không thêm dòng nhật ký', la(r6, 200) && tt?.ten === 'Tỉnh táo' && (await nhatKy('nhu_cau')).length === truocL8, `${mt(r6)} ${js(tt && tt.ten)}`);
  });

  muc('[A1c] PUT /thong-tin (Kho › Giá bán › Nhập) kiểm mã theo BẢNG');
  await chay('A1c', async () => {
    const ghi = (ai, nhuCau, id = 902) => goi(ai, 'PUT', '/pos/products/thong-tin', { sx_product_type: 'juice', sx_product_id: id, nhu_cau: nhuCau });
    await ghiDb('UPDATE pos_permissions SET allowed = 0 WHERE role = ? AND permission = ?', ['manager', 'sua_mon_gia']);
    const r0 = await ghi('ql', ['dep_da']);
    await ghiDb('UPDATE pos_permissions SET allowed = 1 WHERE role = ? AND permission = ?', ['manager', 'sua_mon_gia']);
    k('A1c0 QUYEN-RA-1: quản lý có manage_settings nhưng KHÔNG sua_mon_gia → 403 (form Nhập thuộc "Sửa món & giá")', r0.status === 403, mt(r0));
    const r1 = await ghi('ql', maMoi ? [maMoi, 'dep_da'] : ['x']);
    k('A1c mã vừa THÊM nhận được (quản lý có sua_mon_gia — QUYEN-RA-1)', la(r1, 200) && bang(r1.j.nhu_cau, [maMoi, 'dep_da']), mt(r1));
    const r2 = await ghi('ql', ['ngu_ngon']);
    k('A1c2 mã ĐANG ẨN vẫn nhận (giữ tick)', la(r2, 200), mt(r2));
    const r3 = await ghi('ql', ['khong_co_ma_nay']);
    k('A1c3 mã không có trong bảng → 400 MA_KHONG_HOP_LE', la(r3, 400, 'MA_KHONG_HOP_LE'), mt(r3));
    const r4 = await goi('ql', 'PUT', '/pos/products/thong-tin', { sx_product_type: 'tea', sx_product_id: 977, name: 'Chưa giá', nhu_cau: ['dep_da'] });
    k('L2 món CHƯA có dòng pos_products nhập được → 200, tạo dòng', la(r4, 200) && !!(await mot('SELECT 1 AS co FROM pos_products WHERE sx_product_id = 977')), mt(r4));
    const sv1 = doc(path.join(CLIENT, 'utils', 'thongTinMon.js'));
    const sv2 = doc(path.join(MAY_CHU, 'utils', 'thongTinMon.js'));
    k('A1d client/src/utils/thongTinMon.js không còn mã nhu cầu chép tay', !!sv1 && !GIEO.some(([m]) => sv1.includes(`'${m}'`)), GIEO.filter(([m]) => sv1.includes(`'${m}'`)).map((g) => g[0]).join(','));
    k('A1d2 server/utils/thongTinMon.js không còn mảng NHU_CAU cứng', !!sv2 && !/NHU_CAU\s*=\s*\[/.test(sv2) && !sv2.includes("'ngu_ngon'"));
  });

  muc('[A3] PUT /pos/products/nhu-cau/bang — bảng tick nhiều món MỘT lần, một giao dịch');
  await chay('A3', async () => {
    await datNhuCau(MON[902], null); await datNhuCau(MON[903], null); await datNhuCau(MON[904], null);
    const truocNk = (await nhatKy('mon')).length;
    const r1 = await goi('chu', 'PUT', '/pos/products/nhu-cau/bang', { mon: [{ id: MON[902], nhu_cau: ['dep_da'] }, { id: MON[903], nhu_cau: ['dep_da', 'am_bung'] }, { id: MON[904], nhu_cau: ['tinh_tao'] }] });
    k('A3a 3 món một lần → cả 3 đổi', la(r1, 200) && bang(await nhuCauMon(MON[902]), ['dep_da']) && bang(await nhuCauMon(MON[903]), ['dep_da', 'am_bung']) && bang(await nhuCauMon(MON[904]), ['tinh_tao']), mt(r1));
    k('A3a2 nhật ký mỗi món một dòng (trường nhu_cau, người = chủ quán)', (await nhatKy('mon')).length - truocNk === 3 && (await nhatKy('mon')).slice(-3).every((d) => d.truong === 'nhu_cau' && d.nguoi === chuQuan.username));
    const truoc = js([await nhuCauMon(MON[902]), await nhuCauMon(MON[903])]);
    const ca = [['một mã lạ', [{ id: MON[902], nhu_cau: ['am_bung'] }, { id: MON[903], nhu_cau: ['khong_co'] }], 'MA_KHONG_HOP_LE'],
      ['một món không có', [{ id: MON[902], nhu_cau: ['am_bung'] }, { id: 99999, nhu_cau: ['dep_da'] }], 'KHONG_THAY', 404],
      ['trùng mã trong một món', [{ id: MON[902], nhu_cau: ['am_bung', 'am_bung'] }], 'MA_KHONG_HOP_LE'],
      ['danh sách rỗng', [], 'YEU_CAU_KHONG_HOP_LE'], ['món lặp hai lần', [{ id: MON[902], nhu_cau: [] }, { id: MON[902], nhu_cau: ['dep_da'] }], 'YEU_CAU_KHONG_HOP_LE']];
    for (const [ten, mon, code, st = 400] of ca) {
      const r = await goi('chu', 'PUT', '/pos/products/nhu-cau/bang', { mon });
      k(`A3b ${ten} → ${st} ${code}`, la(r, st, code), mt(r));
    }
    k('A3b2 mọi lần bị từ chối KHÔNG món nào đổi (kể cả món đứng trước món lỗi)', js([await nhuCauMon(MON[902]), await nhuCauMon(MON[903])]) === truoc);
    const r2 = await goi('chu', 'PUT', '/pos/products/nhu-cau/bang', { mon: [{ id: MON[902], nhu_cau: [] }] });
    k('A3a3 bỏ hết tick → cột về NULL', la(r2, 200) && (await mot('SELECT nhu_cau FROM pos_products WHERE id = ?', [MON[902]]))?.nhu_cau === null, mt(r2));
    const nkTruoc = (await nhatKy('mon')).length;
    const r3 = await goi('chu', 'PUT', '/pos/products/nhu-cau/bang', { mon: [{ id: MON[903], nhu_cau: await nhuCauMon(MON[903]) }, { id: MON[904], nhu_cau: ['tinh_tao', 'am_bung'] }] });
    k('A3a4 món KHÔNG đổi bị bỏ qua: so_mon = 1, đúng 1 dòng nhật ký (món đổi)', la(r3, 200) && r3.j.so_mon === 1 && (await nhatKy('mon')).length - nkTruoc === 1 && bang(await nhuCauMon(MON[904]), ['tinh_tao', 'am_bung']), `${mt(r3)} ${js(r3.j)}`);
  });

  muc('[A2e] DELETE /pos/products/nhu-cau/:ma — gỡ mã khỏi MỌI món trong cùng giao dịch');
  await chay('A2e', async () => {
    const MA = 'dep_da';
    await ghiDb('UPDATE pos_products SET nhu_cau = NULL WHERE sx_product_id = 977');   // món của ca L2 — đúng 3 món mang mã khi xoá
    await datNhuCau(MON[901], ['bo_khi', MA, 'ngu_ngon']); await datNhuCau(MON[902], [MA]); await datNhuCau(MON[903], [MA, 'am_bung']);
    const anhMa = async () => !!(await mot('SELECT 1 AS co FROM pos_anh_nhu_cau WHERE ma = ?', [MA]));
    const rAnh = await goi('chu', 'PUT', `/pos/products/nhu-cau/${MA}/anh`, png(600), 'image/png');
    k('A2e0 nhu cầu sắp xoá CÓ ảnh riêng (để ca xoá kiểm ảnh mất)', la(rAnh, 200) && (await anhMa()), mt(rAnh));
    // A2f trước: trigger tạm làm hỏng ghi xoá dòng nhu cầu (câu ghi SAU khi đã gỡ món) → mọi thứ phải còn nguyên.
    await ghiDb("CREATE TRIGGER chan_xoa_nc BEFORE DELETE ON pos_nhu_cau BEGIN SELECT RAISE(ABORT, 'chan thu'); END").catch(() => null);
    const rHong = await goi('chu', 'DELETE', `/pos/products/nhu-cau/${MA}`);
    await ghiDb('DROP TRIGGER IF EXISTS chan_xoa_nc');
    k('A2f xoá hỏng giữa chừng → KHÔNG món nào mất mã, nhu cầu còn', rHong.status >= 400 && bang(await nhuCauMon(MON[902]), [MA]) && bang(await nhuCauMon(MON[903]), [MA, 'am_bung'])
      && (await dsCsdl()).some((r) => r.ma === MA) && (await anhMa()), `${mt(rHong)} ${js(await nhuCauMon(MON[903]))}`);
    // A3h hai người: người A xoá trong lúc người B còn màn cũ có dep_da
    const nkMon0 = (await nhatKy('mon')).length;
    const r = await goi('chu', 'DELETE', `/pos/products/nhu-cau/${MA}`);
    k('A2e xoá → 3 món mất ĐÚNG mã đó, mã khác còn, nhu cầu mất, trả số món đã gỡ', la(r, 200) && r.j.so_mon === 3 && bang(await nhuCauMon(MON[901]), ['bo_khi', 'ngu_ngon'])
      && (await mot('SELECT nhu_cau FROM pos_products WHERE id = ?', [MON[902]]))?.nhu_cau === null && bang(await nhuCauMon(MON[903]), ['am_bung']) && !(await dsCsdl()).some((x) => x.ma === MA), `${mt(r)} ${js(r.j)}`);
    k('A2e4 xoá nhu cầu → ảnh riêng của nó cũng mất (không để ảnh mồ côi trong sao lưu)', !(await anhMa()));
    const nkMonXoa = (await nhatKy('mon')).slice(nkMon0);
    k('A2e2 nhật ký có dòng xoá nhu cầu + ĐÚNG 3 dòng gỡ ở món (của lần xoá này, người = chủ quán)', (await nhatKy('nhu_cau')).some((d) => d.truong === 'xoa' && d.cu === 'Đẹp da')
      && nkMonXoa.length === 3 && nkMonXoa.every((d) => d.truong === 'nhu_cau' && /dep_da/.test(d.cu || '') && !/dep_da/.test(d.moi || '') && d.nguoi === chuQuan.username), js(nkMonXoa));
    const rB = await goi('chu', 'PUT', '/pos/products/nhu-cau/bang', { mon: [{ id: MON[902], nhu_cau: [MA] }, { id: MON[903], nhu_cau: ['am_bung', 'tinh_tao'] }] });
    k('A3h người thứ hai lưu bảng còn mã vừa xoá → 400, không món nào đổi', la(rB, 400, 'MA_KHONG_HOP_LE') && bang(await nhuCauMon(MON[903]), ['am_bung']), mt(rB));
    const r404 = await goi('chu', 'DELETE', '/pos/products/nhu-cau/khong_co');
    k('A2e3 xoá mã không có → 404 KHONG_THAY', la(r404, 404, 'KHONG_THAY'), mt(r404));
  });

  muc('[A2g] Ảnh nhu cầu — cùng kiểm với ảnh món, trần 23 KB (vừa ô Excel sao lưu), đọc CÔNG KHAI');
  await chay('A2g', async () => {
    const tai = (ai, buf, kieu = 'image/png', ma = 'am_bung') => goi(ai, 'PUT', `/pos/products/nhu-cau/${ma}/anh`, buf, kieu);
    const r1 = await tai('chu', png(2000), 'text/plain');
    const duong = r1.j.anh || '';
    k('A2g PNG thật (khai text/plain) → 200 + đường dẫn /api/pos/products/nhu-cau/anh/am_bung/<phiên bản>', la(r1, 200) && /^\/api\/pos\/products\/nhu-cau\/anh\/am_bung\/[0-9a-f]+$/.test(duong), `${mt(r1)} ${duong}`);
    const nkAnh = (await nhatKy('nhu_cau')).filter((d) => d.truong === 'anh' && d.ten === 'Ấm bụng');
    k('A7g nhật ký tải ảnh: dòng "anh" mang phiên bản mới + người = chủ quán', nkAnh.length === 1 && nkAnh[0].cu === null && nkAnh[0].moi === duong.split('/').pop() && nkAnh[0].nguoi === chuQuan.username, js(nkAnh));
    const d = await goi(null, 'GET', duong.replace(/^\/api/, ''));
    k('A2g2 đọc KHÔNG token → đúng byte, image/png, cache immutable, nosniff', d.status === 200 && d.buf.equals(png(2000)) && d.h.get('content-type') === 'image/png'
      && /immutable/.test(d.h.get('cache-control') || '') && d.h.get('x-content-type-options') === 'nosniff', `HTTP ${d.status} ${d.h.get('content-type')}`);
    const rGia = await tai('chu', Buffer.from('<svg onload=alert(1)>xxxxxxxxxxxxxxx'), 'image/png');
    k('A2g3 byte giả khai image/png → 400 ANH_KHONG_HOP_LE', la(rGia, 400, 'ANH_KHONG_HOP_LE'), mt(rGia));
    const rLon = await tai('chu', png(23 * 1024 + 1));
    k('A2g4 23 KB + 1 byte → 413 ANH_QUA_LON', la(rLon, 413, 'ANH_QUA_LON'), mt(rLon));
    const rVua = await tai('chu', png(23 * 1024));
    k('A2g5 đúng 23 KB → 200 (trần không chặn oan)', la(rVua, 200), mt(rVua));
    const cu = await goi(null, 'GET', duong.replace(/^\/api/, ''));
    k('A2g6 đường dẫn cũ sau khi đổi ảnh → 404 ANH_KHONG_CO', la(cu, 404, 'ANH_KHONG_CO'), mt(cu));
    const app = (await menu()).nhu_cau_ds?.find((x) => x.id === 'am_bung');
    k('A2g7 /api/kh/menu nhu_cau_ds mang đúng đường ảnh mới', !!app && app.anh === rVua.j.anh, js(app));
    const r404 = await tai('chu', png(100), 'image/png', 'khong_co');
    k('A2g8 tải ảnh cho mã không có → 404 KHONG_THAY', la(r404, 404, 'KHONG_THAY'), mt(r404));
    const rX = await goi('chu', 'DELETE', '/pos/products/nhu-cau/am_bung/anh');
    k('A2g9 xoá ảnh → anh null ở danh sách', la(rX, 200) && (await docDs()).nhu_cau?.find((x) => x.ma === 'am_bung')?.anh === null, mt(rX));
    const nkBo = (await nhatKy('nhu_cau')).filter((d) => d.truong === 'anh' && d.ten === 'Ấm bụng').pop();
    k('A7h nhật ký bỏ ảnh: dòng "anh" cũ "có ảnh" → mới null, người = chủ quán', !!nkBo && nkBo.cu === 'có ảnh' && nkBo.moi === null && nkBo.nguoi === chuQuan.username, js(nkBo));
    const soNk = (await nhatKy('nhu_cau')).length;
    const rX2 = await goi('chu', 'DELETE', '/pos/products/nhu-cau/am_bung/anh');
    k('A7h2 bỏ ảnh khi không có ảnh → 200, KHÔNG thêm dòng nhật ký', la(rX2, 200) && (await nhatKy('nhu_cau')).length === soNk, mt(rX2));
  });

  muc('[A7] Quyền — mọi cửa ghi CHỈ chủ quán (chi_chu_quan); đọc: mọi người đăng nhập');
  await chay('A7', async () => {
    const ds = await dsHienTai();
    const cua = [['PUT /nhu-cau', 'PUT', '/pos/products/nhu-cau', { ds }], ['PUT /nhu-cau/bang', 'PUT', '/pos/products/nhu-cau/bang', { mon: [{ id: MON[902], nhu_cau: ['am_bung'] }] }],
      ['DELETE /nhu-cau/tinh_tao', 'DELETE', '/pos/products/nhu-cau/tinh_tao'], ['PUT ảnh', 'PUT', '/pos/products/nhu-cau/tinh_tao/anh', png(500), 'image/png'],
      ['DELETE ảnh', 'DELETE', '/pos/products/nhu-cau/tinh_tao/anh']];
    const truoc = js([await dsCsdl(), await nhuCauMon(MON[902])]);
    for (const [ten, pt, url, than, kieu] of cua) {
      const nv = await goi('nv', pt, url, than, kieu), ql = await goi('ql', pt, url, than, kieu), kt = await goi(null, pt, url, than, kieu);
      k(`A7a ${ten}: nhân viên 403, quản lý (có manage_settings) 403, không token 401`, nv.status === 403 && ql.status === 403 && kt.status === 401, `${mt(nv)} / ${mt(ql)} / ${mt(kt)}`);
    }
    k('A7a2 các lần bị chặn KHÔNG ghi gì', js([await dsCsdl(), await nhuCauMon(MON[902])]) === truoc);
    const rd = await goi('nv', 'GET', '/pos/products/nhu-cau');
    k('A7d nhân viên ĐỌC được danh sách (quầy ⓘ, form Nhập) — L5', la(rd, 200) && Array.isArray(rd.j.nhu_cau) && rd.j.nhu_cau.length === 6 && Array.isArray(rd.j.mon), mt(rd));
    k('A7d2 không token → 401', (await goi(null, 'GET', '/pos/products/nhu-cau')).status === 401);
    const m = (rd.j.mon || []).find((x) => x.id === MON[904]);
    k('A3e2 danh sách món của bảng tick có cả món tắt bán (is_active 0) + mảng nhu_cau', !!m && Number(m.is_active) === 0 && Array.isArray(m.nhu_cau), js(m));
    const tp = async (code, gia) => Number((await ghiDb('INSERT INTO pos_products (code, name, category, price, is_active, la_topping, gia_ban_rieng, created_at) VALUES (?, ?, ?, 5000, 1, 1, ?, ?)',
      [code, code, 'topping', gia, getNow()])).lastInsertRowid);
    const tpKhong = await tp('NC1_TP0', 0), tpCo = await tp('NC1_TP5', 5000);
    const ids = ((await docDs()).mon || []).map((x) => x.id);
    k('A3e3 bảng tick: topping KHÔNG giá bán riêng bị loại, topping CÓ giá bán riêng (App bán lẻ) vẫn có', !ids.includes(tpKhong) && ids.includes(tpCo), js({ tpKhong, tpCo, co: ids.filter((x) => [tpKhong, tpCo].includes(x)) }));
    await ghiDb('DELETE FROM pos_products WHERE id IN (?, ?)', [tpKhong, tpCo]);
  });

  muc('[A5] Nhãn "Mới" — so_ngay_mon_moi (mặc định 7, 0 = tắt, chỉ chủ quán, 0–365)');
  await chay('A5', async () => {
    const tao = async (id, giay) => ghiDb('UPDATE pos_products SET created_at = ? WHERE id = ?', [truGiay(giay), id]);
    const moi = async (id) => (await monApp(id))?.moi;
    const NGAY = 86400;
    // Mốc tính tay: N ngày = N·86400 giây trước getNow; tạo cách 1 giây hai phía (mặc định N = 7).
    await tao(MON[901], 7 * NGAY - 60); await tao(MON[902], 7 * NGAY + 60);
    await ghiDb("DELETE FROM pos_settings WHERE key = 'so_ngay_mon_moi'");
    k('A5a không cài → N = 7: món tạo 7 ngày − 1 phút trước → moi true; 7 ngày + 1 phút → false', (await moi(MON[901])) === true && (await moi(MON[902])) === false, js([await moi(MON[901]), await moi(MON[902])]));
    await ghiDb("INSERT OR REPLACE INTO pos_settings (key, value, updated_at) VALUES ('so_ngay_mon_moi', '3', ?)", [getNow()]);
    await tao(MON[901], 3 * NGAY - 60); await tao(MON[902], 3 * NGAY + 60);
    k('A5b N = 3: hai ca kề mốc', (await moi(MON[901])) === true && (await moi(MON[902])) === false, js([await moi(MON[901]), await moi(MON[902])]));
    await ghiDb("UPDATE pos_settings SET value = '0' WHERE key = 'so_ngay_mon_moi'");
    await tao(MON[901], 10);
    k('A5c N = 0 → tắt: món vừa tạo cũng false', (await moi(MON[901])) === false, js(await moi(MON[901])));
    await ghiDb("UPDATE pos_settings SET value = '7' WHERE key = 'so_ngay_mon_moi'");
    // created_at luôn giờ VN dạng T: bước 012 + khôi phục sao lưu cũ chuẩn hoá (server/utils/chuanHoaGio.js), mọi INSERT dùng getNow.
    await ghiDb('UPDATE pos_products SET created_at = NULL WHERE id = ?', [MON[903]]);
    k('A5d2 không có ngày tạo → false (không đoán)', (await moi(MON[903])) === false);
    const datCD = (ai, v, them = {}) => goi(ai, 'PUT', '/pos/settings', { settings: { so_ngay_mon_moi: v, ...them } });
    const rQl = await datCD('ql', '5');
    k('A5e quản lý đổi số ngày → 403 CHI_CHU_QUAN', la(rQl, 403, 'CHI_CHU_QUAN'), mt(rQl));
    for (const v of ['-1', '366', 'a', '7.5', '']) {
      const r = await datCD('chu', v, { voucher_toi_da: '4' });
      k(`A5e2 giá trị ${js(v)} → 400, không ghi khoá nào`, la(r, 400, 'CAI_DAT_KHONG_HOP_LE') && (await mot("SELECT value FROM pos_settings WHERE key = 'voucher_toi_da'"))?.value !== '4', mt(r));
    }
    for (const v of ['0', '365']) { const r = await datCD('chu', v); k(`A5e3 chủ quán đặt ${v} → 200`, la(r, 200), mt(r)); }
    const rKhac = await goi('ql', 'PUT', '/pos/settings', { settings: { voucher_toi_da: '3' } });
    k('L7 quản lý đổi khoá KHÁC vẫn 200', la(rKhac, 200), mt(rKhac));
  });

  muc('[A3i] Món mang mã KHÔNG còn trong bảng (khôi phục sao lưu cũ / đua với xoá) — bảng tick không kẹt');
  await chay('A3i', async () => {
    await datNhuCau(MON[902], ['am_bung', 'ma_rac_khoi_phuc']);
    const m = ((await docDs()).mon || []).find((x) => x.id === MON[902]);
    k('A3i GET /nhu-cau: mảng nhu_cau của món chỉ còn mã CÓ trong bảng (mã rác không ra màn → bảng tick không gửi lại)', !!m && bang(m.nhu_cau, ['am_bung']), js(m && m.nhu_cau));
    const r = await goi('chu', 'PUT', '/pos/products/nhu-cau/bang', { mon: [{ id: MON[902], nhu_cau: [...(m ? m.nhu_cau : []), 'tinh_tao'] }] });
    k('A3i2 tick thêm trên món đó → 200, mã rác được thay bằng danh sách mới', la(r, 200) && bang(await nhuCauMon(MON[902]), ['am_bung', 'tinh_tao']), mt(r));
  });

  muc('[A6] GET /api/kh/menu — nhu_cau_ds[] { id, ten, anh, icon, thu_tu } chỉ nhu cầu hiện, nhu_cau[] chỉ mã hiện, moi');
  await chay('A6', async () => {
    await datNhuCau(MON[901], ['bo_khi', 'ngu_ngon', 'ma_rac_khoi_phuc']);
    const coTk = await goi(null, 'GET', '/kh/menu');
    const ds = coTk.j.nhu_cau_ds;
    const csdl = (await dsCsdl()).filter((r) => Number(r.hien) === 1);
    k('A6a không token → 200 + nhu_cau_ds đúng thứ tự thu_tu, chỉ nhu cầu đang hiện (L4)', la(coTk, 200) && Array.isArray(ds) && bang(ds.map((x) => x.id), csdl.map((r) => r.ma)) && !ds.some((x) => x.id === 'ngu_ngon'), js(ds && ds.map((x) => x.id)));
    k('A6a2 mỗi phần tử ĐÚNG 5 khoá { id, ten, anh, icon, thu_tu }, id = mã chữ', Array.isArray(ds) && ds.length > 0 && ds.every((x) => bang(Object.keys(x).sort(), KHOA_DS_APP) && typeof x.id === 'string' && typeof x.thu_tu === 'number'), js(ds && ds[0]));
    const m = await monApp(MON[901]);
    k('A6b món gắn mã ẩn + mã rác → nhu_cau[] chỉ còn mã đang hiện', !!m && bang(m.nhu_cau, ['bo_khi']), js(m && m.nhu_cau));
    k('A6c món có moi kiểu boolean', !!m && typeof m.moi === 'boolean', js(m && m.moi));
    await ghiDb('ALTER TABLE pos_nhu_cau RENAME TO pos_nhu_cau_hong');
    let hong;
    try { hong = await goi(null, 'GET', '/kh/menu'); } finally { await ghiDb('ALTER TABLE pos_nhu_cau_hong RENAME TO pos_nhu_cau'); }
    const mh = (hong.j.data || []).find((x) => x.ma === 'juice_901');
    k('A6g bảng nhu cầu hỏng → /api/kh/menu VẪN 200, món vẫn có, nhu_cau_ds [] và nhu_cau[] rỗng (CLAUDE.md §5.3)', la(hong, 200) && bang(hong.j.nhu_cau_ds, []) && !!mh && bang(mh.nhu_cau, []), `${mt(hong)} ${js(mh && mh.nhu_cau)}`);
    const quay = (await goi('nv', 'GET', '/pos/products')).j;
    const q = (Array.isArray(quay) ? quay : quay.data || []).find((x) => x.id === MON[901]);
    k('A6d quầy (GET /pos/products) giữ mã thô của món (gồm mã ẩn) — chỉ App lọc', !!q && bang(q.nhu_cau, ['bo_khi', 'ngu_ngon', 'ma_rac_khoi_phuc']), js(q && q.nhu_cau));
    const hd = doc(path.join(GOC, 'HOP_DONG_API_KH.md'));
    const khoi = (() => { try { return JSON.parse(hd.match(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)```/)[1]); } catch { return null; } })();
    const tra = khoi?.cua.find((c) => c.pt === 'GET' && c.duong === '/menu')?.tra || [];
    k('A6e hợp đồng: /menu có nhu_cau_ds[].id|ten|anh|icon|thu_tu và data[].moi', ['id', 'ten', 'anh', 'icon', 'thu_tu'].every((x) => tra.includes(`nhu_cau_ds[].${x}`)) && tra.includes('data[].moi'), tra.filter((t) => /nhu_cau|moi/.test(t)).join(','));
    k('A6f hợp đồng: PHIEN_BAN tăng (≥ 36) + nhật ký có dòng NHU-CAU-1', Number((hd.match(/^PHIEN_BAN:\s*(\d+)/m) || [])[1]) >= 36 && /^- v\d+ · .*NHU-CAU-1/m.test(hd));
  });

  muc('[A4] Bộ biểu tượng vẽ sẵn — 9 mã của App, máy chủ = màn POS');
  await chay('A4', async () => {
    let nc = {};
    try { nc = require(path.join(MAY_CHU, 'utils', 'nhuCau.js')); } catch { /* chưa có */ }
    k('A4a máy chủ BIEU_TUONG = 9 mã đúng thứ tự', bang(nc.BIEU_TUONG, BIEU_TUONG), js(nc.BIEU_TUONG));
    const tep = path.join(CLIENT, 'components', 'BieuTuongNhuCau.jsx');
    if (!fs.existsSync(tep)) { k('A4b BieuTuongNhuCau.jsx có mặt', false); return; }
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = await esbuild.build({ stdin: { contents: `import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import C, { BIEU_TUONG } from ${js(tep)};
      export const ve = (p) => renderToStaticMarkup(createElement(C, p)); export { BIEU_TUONG };`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' } });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    const { ve, BIEU_TUONG: bt } = mo.exports;
    k('A4b2 màn POS BIEU_TUONG = máy chủ (9 mã)', bang(bt, BIEU_TUONG), js(bt));
    const hinh = BIEU_TUONG.map((icon) => ve({ icon }));
    k('A4b3 vẽ ĐỦ 9 mã ra <svg>, 9 hình khác nhau', hinh.every((h) => /^<svg[\s>]/.test(h)) && new Set(hinh).size === 9, hinh.map((h) => h.slice(0, 20)).join(' | '));
    const a = ve({ icon: 'moon', anh: '/api/pos/products/nhu-cau/anh/x/abc' });
    k('A4b4 có ảnh riêng → vẽ <img> đúng đường dẫn (ưu tiên hơn biểu tượng)', /<img[^>]+src="\/api\/pos\/products\/nhu-cau\/anh\/x\/abc"/.test(a) && !/<svg/.test(a), a.slice(0, 80));
  });

  // ── Màn hình ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  const DS_MAN = [{ ma: 'ngu_ngon', ten: 'Ngủ ngon', icon: 'moon', anh: null, thu_tu: 1, hien: 1 }, { ma: 'dep_da', ten: 'Đẹp da', icon: 'blossom', anh: null, thu_tu: 2, hien: 1 },
    { ma: 'am_bung', ten: 'Ấm bụng', icon: 'flame', anh: '/api/pos/products/nhu-cau/anh/am_bung/abc', thu_tu: 3, hien: 0 }];
  const MON_MAN = [{ id: 4, name: 'Trà cũ', category: 'tea', is_active: 0, nhu_cau: [] }, { id: 1, name: 'Trà gừng', category: 'tea', is_active: 1, nhu_cau: ['ngu_ngon'] },
    { id: 2, name: 'Nước ép táo', category: 'juice', is_active: 1, nhu_cau: [] }, { id: 3, name: 'Trà sen', category: 'tea', is_active: 1, nhu_cau: ['ngu_ngon', 'dep_da'] }];
  const traMan = (loiBang) => async (ten, ...a) => {
    if (ten === 'nhuCau.doc') return { nhu_cau: DS_MAN.map((x) => ({ ...x })), mon: MON_MAN.map((m) => ({ ...m, nhu_cau: [...m.nhu_cau] })) };
    if (ten === 'nhuCau.luuBang' && loiBang) throw new Error('Máy chủ từ chối');
    if (ten === 'nhuCau.luuBang') return { success: true, so_mon: a[0].length };
    if (ten === 'nhuCau.luu') return { success: true, nhu_cau: DS_MAN };
    if (ten === 'nhuCau.xoa') return { success: true, so_mon: 2 };
    if (ten === 'nhuCau.guiAnh') return { success: true, anh: `/api/pos/products/nhu-cau/anh/${a[0]}/def`, co: 10 };
    if (ten === 'get') { const e = new Error('không có'); e.status = 404; throw e; }
    return { success: true };
  };
  const tepMan = path.join(CLIENT, 'pages', 'CaiDat', 'NhuCau.jsx');
  const coMan = fs.existsSync(tepMan);

  muc('[A2/A3 màn] Cài đặt quán › Nhu cầu món (NhuCau.jsx dựng thật)');
  await chay('Màn', async () => {
    if (!coMan) { k('A2h NhuCau.jsx có mặt', false); return; }
    const M = await (await chayMan(tepMan))({}, traMan(false));
    const dong = M.tim((e) => e.props['data-dong-nc'] !== undefined);
    k('A2h mỗi nhu cầu một dòng, đủ ↑ ↓ · ảnh tròn · ô tên · "N món đang gắn" · Ẩn/Hiện · Xoá', dong.length === 3 && ['len', 'xuong', 'doi-anh', 'ten', 'an-hien', 'xoa'].every((v) => M.viec(v).length === 3)
      && /2 món đang gắn/.test(M.chu(dong[0])) && /1 món đang gắn/.test(M.chu(dong[1])), `${dong.length} dòng · ${M.chu(dong[0]).slice(0, 60)}`);
    await M.bam(M.viec('xuong')[0]);
    k('A2h2 bấm ↓ ở dòng 1 → Ngủ ngon xuống dòng 2', M.tim((e) => e.props['data-dong-nc'] !== undefined).map((e) => e.props['data-dong-nc']).join(',') === 'dep_da,ngu_ngon,am_bung');
    const nhan = (i) => M.chu(M.viec('an-hien')[i]);
    k('A2h3 nhu cầu ẩn có nút "Hiện", đang hiện có nút "Ẩn"', /Hiện/.test(nhan(2)) && /Ẩn/.test(nhan(0)), `${nhan(0)} / ${nhan(2)}`);
    await M.bam(M.viec('an-hien')[0]);
    k('A2h4 bấm Ẩn → nhãn thành Hiện', /Hiện/.test(nhan(0)), nhan(0));
    await M.bam(M.viec('them')[0]);
    k('A2h5 "+ Thêm nhu cầu" → thêm một dòng trống', M.tim((e) => e.props['data-dong-nc'] !== undefined).length === 4);
    k('A2h8 còn dòng chưa có tên → nút "Lưu danh sách" KHOÁ', M.viec('luu-ds')[0]?.props.disabled === true, js(M.viec('luu-ds')[0]?.props.disabled));
    await M.bam(M.viec('ten')[3], { target: { value: 'Thanh lọc' } });
    k('A2h9 điền tên xong → nút Lưu mở', M.viec('luu-ds')[0]?.props.disabled === false, js(M.viec('luu-ds')[0]?.props.disabled));
    const quen = () => M.goi().filter((g) => g[0] === 'quenNhuCau').length;
    const quen0 = quen();
    await M.bam(M.viec('luu-ds')[0]);
    const luu = M.goi().filter((g) => g[0] === 'nhuCau.luu');
    k('A2h6 Lưu danh sách gọi ĐÚNG MỘT yêu cầu mang cả 4 dòng theo thứ tự mới', luu.length === 1 && bang(luu[0][1].map((x) => x.ma ?? null), ['dep_da', 'ngu_ngon', 'am_bung', null])
      && luu[0][1][3].ten === 'Thanh lọc' && luu[0][1][0].hien === 0 && luu[0][1][1].hien === 1 && luu[0][1][3].hien === 1, js(luu.map((g) => g[1])));
    k('A2h10 lưu danh sách xong → bỏ bản nhớ nhu cầu (quầy ⓘ / form Nhập đọc lại tên mới)', quen0 === 0 && quen() === 1, `${quen0} → ${quen()}`);
    // Hộp chọn ảnh
    await M.bam(M.viec('doi-anh')[0]);
    const bt = M.viec('chon-bieu-tuong');
    k('A2i bấm ảnh tròn → hộp chọn 9 biểu tượng + "Tải ảnh của bạn" (ô chọn tệp)', bt.length === 9 && M.viec('tai-anh', (e) => e.props.type === 'file').length === 1, `${bt.length} biểu tượng`);
    await M.bam(bt.find((e) => e.props['data-icon'] === 'tea') || bt[0]);
    const d0 = M.tim((e) => e.props['data-dong-nc'] !== undefined)[0];
    k('A2i2 chọn biểu tượng "tea" → DÒNG đó (không phải hộp chọn) mang icon tea, hộp chọn đóng', M.trong(d0, (e) => typeof e.type === 'function' && e.type.name === 'BieuTuongNhuCau' && e.props.icon === 'tea').length === 1
      && !M.viec('chon-bieu-tuong').length, d0 && M.chu(d0).slice(0, 40));
    await M.bam(M.viec('doi-anh')[0]);
    await M.bam(M.viec('tai-anh')[0], { target: { files: [{ name: 'anh.jpg' }], value: 'anh.jpg' } });
    const ga = M.goi().filter((g) => g[0] === 'nhuCau.guiAnh');
    const d1 = M.tim((e) => e.props['data-dong-nc'] !== undefined)[0];
    k('A2i3 "Tải ảnh của bạn" → thu nhỏ rồi gửi ĐÚNG MỘT ảnh cho đúng mã, dòng đổi sang ảnh mới', ga.length === 1 && ga[0][1] === 'ngu_ngon' && ga[0][2]?.type === 'image/webp'
      && M.trong(d1, (e) => typeof e.type === 'function' && e.type.name === 'BieuTuongNhuCau' && e.props.anh === '/api/pos/products/nhu-cau/anh/ngu_ngon/def').length === 1, js(ga));
    k('A2i4 tải ảnh xong → bỏ bản nhớ nhu cầu (ⓘ quầy thấy ảnh mới)', quen() === 2, String(quen()));
    await M.bam(M.viec('doi-anh')[2]);
    const bo = M.viec('bo-anh');
    if (bo[0]) await M.bam(bo[0]);
    const xa = M.goi().filter((g) => g[0] === 'nhuCau.xoaAnh');
    const d2 = M.tim((e) => e.props['data-dong-nc'] === 'am_bung')[0];
    k('A2i5 "Bỏ ảnh riêng" → gọi máy chủ xoá ảnh ĐÚNG mã, dòng về biểu tượng, bỏ bản nhớ', bo.length === 1 && xa.length === 1 && xa[0][1] === 'am_bung' && quen() === 3
      && !!d2 && M.trong(d2, (e) => typeof e.type === 'function' && e.type.name === 'BieuTuongNhuCau' && e.props.anh === null).length === 1, js(xa));
  });

  await chay('Màn xoá', async () => {
    if (!coMan) return;
    const M = await (await chayMan(tepMan))({}, traMan(false));
    await M.bam(M.viec('xoa')[0]);
    const hop = M.viec('hoi-xoa');
    k('A2j bấm Xoá → hộp hỏi TRONG màn nói "2 món" + có nút Ẩn thay vì xoá; CHƯA gọi DELETE', hop.length === 1 && /2 món/.test(M.chu(hop[0])) && M.viec('an-thay-xoa').length === 1
      && !M.goi().some((g) => g[0] === 'nhuCau.xoa'), hop[0] ? M.chu(hop[0]) : 'không có hộp');
    k('A2j2 nguồn NhuCau.jsx không dùng window.confirm / confirm(', !/\bconfirm\s*\(/.test(doc(tepMan)));
    await M.bam(M.viec('xac-nhan-xoa')[0]);
    const x = M.goi().filter((g) => g[0] === 'nhuCau.xoa');
    k('A2j3 xác nhận → ĐÚNG một DELETE đúng mã, dòng biến mất', x.length === 1 && x[0][1] === 'ngu_ngon' && !M.tim((e) => e.props['data-dong-nc'] === 'ngu_ngon').length, js(x));
    k('A2j4 xoá xong → bỏ bản nhớ nhu cầu', M.goi().filter((g) => g[0] === 'quenNhuCau').length === 1);
    const A = await (await chayMan(tepMan))({}, traMan(false));
    await A.bam(A.viec('xoa')[0]); await A.bam(A.viec('an-thay-xoa')[0]);
    k('A2j6 "Ẩn thay vì xoá" → dòng đó thành ẩn (nút "Hiện"), hộp hỏi đóng, KHÔNG gọi DELETE', /Hiện/.test(A.chu(A.viec('an-hien')[0])) && !A.viec('hoi-xoa').length
      && !A.goi().some((g) => g[0] === 'nhuCau.xoa'), `${A.chu(A.viec('an-hien')[0])} · ${js(A.goi())}`);
    await A.bam(A.viec('them')[0]);
    await A.bam(A.viec('xoa')[3]);
    k('A2j7 xoá dòng MỚI chưa lưu → dòng biến mất ngay, không hộp hỏi, KHÔNG gọi DELETE', A.tim((e) => e.props['data-dong-nc'] !== undefined).length === 3 && !A.viec('hoi-xoa').length
      && !A.goi().some((g) => g[0] === 'nhuCau.xoa'), js(A.goi()));
    // Đang tick dở thì xoá một nhu cầu: tick dở của mã đó bị dọn, món mất mã đó → Lưu KHÔNG gửi mã đã xoá (không 400, không mất tick dở).
    const T = await (await chayMan(tepMan))({}, traMan(false));
    const o = (id, ma) => T.viec('o-tick', (e) => e.props['data-mon-id'] === id && e.props['data-ma'] === ma)[0];
    await T.bam(o(1, 'dep_da')); await T.bam(o(2, 'ngu_ngon'));
    await T.bam(T.viec('xoa')[0]); await T.bam(T.viec('xac-nhan-xoa')[0]);
    await T.bam(o(3, 'dep_da'));
    await T.bam(T.viec('luu-bang')[0]);
    const lb = T.goi().filter((g) => g[0] === 'nhuCau.luuBang');
    const gui = lb[0] ? [...lb[0][1]].sort((a, b) => a.id - b.id).map((m) => [m.id, [...m.nhu_cau].sort()]) : null;
    k('A2j5 tick dở + xoá "Ngủ ngon" → Lưu gửi ĐÚNG [món 1: dep_da], [món 3: rỗng] — không còn ngu_ngon', lb.length === 1 && bang(gui, [[1, ['dep_da']], [3, []]]), js(gui));
  });

  await chay('Màn bảng tick', async () => {
    if (!coMan) { k('A3d bảng tick có mặt', false); return; }
    const M = await (await chayMan(tepMan))({}, traMan(false));
    const hang = () => M.tim((e) => e.props['data-mon'] !== undefined);
    const thuTu = hang().map((e) => e.props['data-mon']);
    k('A3e món tắt bán nằm SAU mọi món đang bán và mờ', thuTu[thuTu.length - 1] === 4 && /\bmo\b/.test(hang()[thuTu.length - 1].props.className || '') && !/\bmo\b/.test(hang()[0].props.className || ''), js(thuTu));
    const cot = M.tim((e) => e.props['data-cot'] !== undefined);
    k('A3e6 đầu cột đúng thứ tự, có biểu tượng nhỏ + tên', bang(cot.map((e) => e.props['data-cot']), ['ngu_ngon', 'dep_da', 'am_bung'])
      && cot.every((e) => M.trong(e, (x) => typeof x.type === 'function' && x.type.name === 'BieuTuongNhuCau').length === 1) &&/Ngủ ngon/.test(M.chu(cot[0])), js(cot.map((e) => M.chu(e))));
    k('A3e5 cột của nhu cầu ĐANG ẨN mờ (lớp nc-an), cột đang hiện không', bang(cot.map((e) => /\bnc-an\b/.test(e.props.className || '')), [false, false, true]), js(cot.map((e) => e.props.className)));
    const quyO = [...doc(path.join(CLIENT, 'index.css')).matchAll(/\.nc-o \{([^}]*)\}/g)].map((x) => x[1]);
    // NHU-CAU-BANG-1 A7: điện thoại cũng là bảng (không còn thẻ nút) → luật chung cao 40 px, không khối .nc-o nào khác (kể cả @media) đổi chiều cao
    k('A3i3 ô tick cao 40 px ở mọi bề rộng (luật chung height: 40px; khối điện thoại không đổi height / min-height) — phiếu A3 + NHU-CAU-BANG-1 A7', quyO.length >= 1 && /(^|[^-])height: 40px/.test(quyO[0]) && quyO.slice(1).every((x) => !/height/.test(x)), js(quyO));
    k('A3e7 không có cột / chữ thể chất trong bảng', !M.tim((e) => e.props['data-cot'] !== undefined && /th[ểe] ch[ấa]t/i.test(M.chu(e))).length && !/Thể chất/.test(M.chu({ props: { children: hang() } })));
    const o = (id, ma) => M.viec('o-tick', (e) => e.props['data-mon-id'] === id && e.props['data-ma'] === ma)[0];
    k('A3d chưa bấm gì: không chấm vàng, không nút Lưu', !M.tim((e) => e.props['data-cham-vang'] !== undefined).length && !M.viec('luu-bang').length);
    await M.bam(o(2, 'dep_da'));
    await M.bam(o(1, 'ngu_ngon'));
    const cham = M.tim((e) => e.props['data-cham-vang'] !== undefined).map((e) => e.props['data-cham-vang']).sort();
    k('A3d2 bấm ô → chấm vàng đúng ở 2 món đã đổi, nút Lưu hiện', bang(cham, [1, 2]) && M.viec('luu-bang').length === 1, js(cham));
    await M.bam(o(2, 'dep_da'));
    k('A3d3 bấm lại đúng ô vừa đổi → món đó hết chấm (về như cũ)', bang(M.tim((e) => e.props['data-cham-vang'] !== undefined).map((e) => e.props['data-cham-vang']), [1]));
    await M.bam(o(3, 'am_bung'));
    await M.bam(M.viec('luu-bang')[0]);
    const lb = M.goi().filter((g) => g[0] === 'nhuCau.luuBang');
    k('A3d4 Lưu gọi ĐÚNG MỘT yêu cầu mang đủ món đổi (id 1 bỏ ngu_ngon, id 3 thêm am_bung)', lb.length === 1 && bang(lb[0][1].map((x) => x.id).sort(), [1, 3])
      && bang(lb[0][1].find((x) => x.id === 1).nhu_cau, []) && bang([...lb[0][1].find((x) => x.id === 3).nhu_cau].sort(), ['am_bung', 'dep_da', 'ngu_ngon']), js(lb.map((g) => g[1])));
    k('A3d5 lưu xong → báo đã lưu, hết chấm vàng', M.bao().some((b) => b[0] === 'xong') && !M.tim((e) => e.props['data-cham-vang'] !== undefined).length, js(M.bao()));
    await M.bam(o(2, 'dep_da'));
    await M.bam(M.viec('bo-thay-doi')[0]);
    k('A3d6 "Bỏ thay đổi" → hết chấm vàng, không gọi máy chủ', !M.tim((e) => e.props['data-cham-vang'] !== undefined).length && M.goi().filter((g) => g[0] === 'nhuCau.luuBang').length === 1);
    await M.bam(M.viec('tim')[0], { target: { value: 'tra' } });
    k('A3e4 ô tìm "tra" (không dấu) → chỉ còn món có chữ "Trà"', bang(hang().map((e) => e.props['data-mon']).sort(), [1, 3, 4]), js(hang().map((e) => e.props['data-mon'])));
    const nut = M.viec('o-tick', (e) => e.props['data-mon-id'] === 1);
    // NHU-CAU-BANG-1: tên nhu cầu ở đầu cột DÍNH (mọi bề rộng) → ô chỉ có dấu tick; đọc màn hình nghe "món — nhu cầu" qua aria-label
    k('A3f mỗi ô tick có aria-label "món — nhu cầu" + aria-pressed; trong ô không còn chữ nhãn (tên ở đầu cột dính)', nut.length === 3
      && bang(nut.map((e) => e.props['aria-label']), ['Trà gừng — Ngủ ngon', 'Trà gừng — Đẹp da', 'Trà gừng — Ấm bụng']) && nut.every((e) => 'aria-pressed' in e.props && M.chu(e) === ''),
      js(nut.map((e) => [e.props['aria-label'], M.chu(e)])));
    // Lỗi máy chủ: báo lỗi, chấm vàng còn
    const L = await (await chayMan(tepMan))({}, traMan(true));
    await L.bam(L.viec('o-tick', (e) => e.props['data-mon-id'] === 2 && e.props['data-ma'] === 'dep_da')[0]);
    await L.bam(L.viec('luu-bang')[0]);
    k('A3d7 máy chủ trả lỗi → báo lỗi rõ, chấm vàng CÒN (không mất thay đổi)', L.bao().some((b) => b[0] === 'loi') && L.tim((e) => e.props['data-cham-vang'] === 2).length === 1, js(L.bao()));
  });

  await chay('Màn đang lưu', async () => {
    if (!coMan) return;
    let xong = null;
    const tra = traMan(false);
    const M = await (await chayMan(tepMan))({}, async (ten, ...a) => (ten === 'nhuCau.luuBang' || ten === 'nhuCau.luu' ? new Promise((ok) => { xong = () => ok(tra(ten, ...a)); }) : tra(ten, ...a)));
    const sua = () => ['o-tick', 'ten', 'an-hien', 'len', 'xuong', 'xoa', 'them', 'doi-anh'].map((v) => [v, M.viec(v)]);
    const khoa = () => sua().every(([, ds]) => ds.length > 0 && ds.every((e) => e.props.disabled === true));
    const mo = () => sua().filter(([v]) => v !== 'len' && v !== 'xuong').every(([, ds]) => ds.every((e) => !e.props.disabled));
    await M.bam(M.viec('o-tick', (e) => e.props['data-mon-id'] === 2 && e.props['data-ma'] === 'dep_da')[0]);
    const cho1 = M.viec('luu-bang')[0].props.onClick({});
    await cho();
    k('A3d8 Lưu bảng tick ĐANG chờ máy chủ → mọi ô tick / ô tên / Ẩn / ↑↓ / Xoá / Thêm / ảnh KHOÁ (tick thêm lúc này sẽ mất im lặng)', khoa(),
      js(sua().map(([v, ds]) => [v, ds.map((e) => !!e.props.disabled)])));
    xong(); await cho1; await cho();
    k('A3d9 lưu xong → các ô mở lại', mo(), js(sua().map(([v, ds]) => [v, ds.map((e) => !!e.props.disabled)])));
    await M.bam(M.viec('an-hien')[0]);
    await M.bam(M.viec('doi-anh')[1]); await M.bam(M.viec('xoa')[1]);   // hộp chọn ảnh + hộp hỏi xoá đang mở
    const cho2 = M.viec('luu-ds')[0].props.onClick({});
    await cho();
    const hop = ['chon-bieu-tuong', 'an-thay-xoa'].map((v) => [v, M.viec(v)]);
    k('A2h11 Lưu danh sách ĐANG chờ → các ô sửa + hộp chọn ảnh + "Ẩn thay vì xoá" cũng KHOÁ (sửa lúc này sẽ bị ghi đè)', khoa() && hop.every(([, ds]) => ds.length > 0 && ds.every((e) => e.props.disabled === true)),
      js([...sua(), ...hop].map(([v, ds]) => [v, ds.map((e) => !!e.props.disabled)])));
    xong(); await cho2; await cho();
  });

  await chay('Màn App khách hàng', async () => {
    const tep = path.join(CLIENT, 'pages', 'CaiDat', 'AppKhachHang.jsx');
    const M = await (await chayMan(tep))({}, traMan(false));
    // ANH-O-2 (chủ quán duyệt nút riêng): Nhu cầu + ô số ngày "Mới" dời khỏi thẻ App khách hàng — ô số ngày sang màn Nhãn món (thử ở thu_ANHO2.js G8–G9), Nhu cầu sang thẻ `nhuCau`
    const st = fs.readFileSync(path.join(CLIENT, 'pages', 'Settings.jsx'), 'utf8');
    k('A5f thẻ Cài đặt `nhuCau` mở màn Nhu cầu (NhuCau.jsx); thẻ App khách hàng KHÔNG còn ô số ngày "Mới" lẫn màn Nhu cầu', /tab === 'nhuCau' \? \(\s*<NhuCau \/>/.test(st)
      && M.viec('so-ngay').length === 0 && M.tim((e) => typeof e.type === 'function' && e.type.name === 'NhuCau').length === 0, `${M.viec('so-ngay').length}`);
    // WALLET-1 (ghép main b121eaed): thẻ cùng màn có mục "Thẻ Ví Apple" — trạng thái đọc qua theViApi (api giả: chưa cài chứng chỉ, công tắc tắt). ĐỎ trên code gốc b121eaed (chưa có mục này).
    await cho();
    const theVi = M.tim((e) => e.type === 'b' && /Thẻ Ví Apple: chưa cài/.test(M.chu(e)));
    k('A5g thẻ App khách hàng có mục "Thẻ Ví Apple: chưa cài" (đọc qua theViApi.trangThai) + nút Bật', theVi.length === 1
      && M.tim((e) => e.type === 'button' && M.chu(e) === 'Bật').length === 1, js(M.tim((e) => e.type === 'b').map((e) => M.chu(e))));
  });

  // QUYEN-THEM-1 luật 5 (chủ quán duyệt 23.12): quản lý chỉ được trao qt_ban_khong_kiem → thấy khối của quyền đó (Thẻ Ví Apple), phần chỉ chủ quán (ô bắt buộc đồng ý) ẩn hẳn
  await chay('Màn App khách hàng — quản lý được trao một quyền', async () => {
    const tep = path.join(CLIENT, 'pages', 'CaiDat', 'AppKhachHang.jsx');
    globalThis.__NC.quyen = ['qt_ban_khong_kiem'];
    try {
      const M = await (await chayMan(tep))({}, traMan(false));
      await cho();
      k('U5 quản lý chỉ có qt_ban_khong_kiem: có mục "Thẻ Ví Apple", KHÔNG ô dong-y-bat-buoc (chỉ chủ quán)', M.viec('dong-y-bat-buoc').length === 0
        && M.tim((e) => e.type === 'b' && /Thẻ Ví Apple/.test(M.chu(e))).length === 1, `${M.viec('dong-y-bat-buoc').length}`);
    } finally { globalThis.__NC.quyen = null; }
  });

  // DONG-Y-2: ô bắt buộc đồng ý — nay nhãn "Số phiên bản App bắt buộc …" (KH-CO-2) (khoá dong_y_bat_buoc, 0 = tắt, chỉ chủ quán — máy chủ thử ở thu_DONGY2.js). ĐỎ trên gốc bd037d1 (chưa có ô).
  await chay('Màn App khách hàng — ô bắt buộc đồng ý', async () => {
    const tep = path.join(CLIENT, 'pages', 'CaiDat', 'AppKhachHang.jsx');
    const M = await (await chayMan(tep))({}, traMan(false));
    const o = M.viec('dong-y-bat-buoc')[0];
    k('U1 có ô dong-y-bat-buoc, hiện 0 khi chưa cài (GET /settings/dong_y_bat_buoc 404)', !!o && String(o.props.value) === '0', o ? String(o.props.value) : 'không có ô');
    if (!o) return;
    await M.bam(o, { target: { value: '3' } });
    await M.bam(M.viec('luu-dong-y')[0]);
    const g = M.goi().filter((x) => x[0] === 'put' && x[1] === '/settings');
    k('U2 gõ 3 rồi Lưu (nút riêng) → gửi ĐÚNG MỘT lần { dong_y_bat_buoc: "3" }', g.length === 1 && bang(g[0][2], { settings: { dong_y_bat_buoc: '3' } }), js(g));
    await M.bam(M.viec('dong-y-bat-buoc')[0], { target: { value: 'abc' } });
    const nut = M.viec('luu-dong-y')[0];
    await M.bam(M.viec('dong-y-bat-buoc')[0], { target: { value: '2' } });
    k('U3 gõ "abc" → nút Lưu KHOÁ; gõ 2 → mở lại', nut?.props.disabled === true && M.viec('luu-dong-y')[0]?.props.disabled === false,
      `${nut?.props.disabled} · ${M.viec('luu-dong-y')[0]?.props.disabled}`);
    const traDaLuu = (loi) => async (ten, ...a) => {
      if (ten === 'get' && a[0] === '/settings/dong_y_bat_buoc') { if (loi) { const e = new Error('máy chủ lỗi'); e.status = 500; throw e; } return { data: { value: '2' } }; }
      return traMan(false)(ten, ...a);
    };
    const M2 = await (await chayMan(tep))({}, traDaLuu(false));
    const M3 = await (await chayMan(tep))({}, traDaLuu(true));
    k('U4 đã lưu 2 → ô hiện 2; tải lỗi 500 → KHÔNG vẽ ô (không hiện "0" sai)', String(M2.viec('dong-y-bat-buoc')[0]?.props.value) === '2'
      && M3.viec('dong-y-bat-buoc').length === 0, `${M2.viec('dong-y-bat-buoc')[0]?.props.value} · ${M3.viec('dong-y-bat-buoc').length}`);
    // KH-CO-2 (thư App KH 12.12): nhãn ô nói rõ đây là SỐ phiên bản App (bản chính sách 3 = số 2), 0 là tắt — chỉ đổi chữ. ĐỎ trên gốc d9a9b38.
    const CAU_NHAN = 'Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt';
    const nhan = M.tim((e) => e.type === 'span' && M.chu(e) === CAU_NHAN);
    const nhanCu = M.tim((e) => e.type === 'span' && (/từ bản số/.test(M.chu(e)) || M.chu(e) === '(0 = tắt)'));   // ô "Mới … ngày (0 = tắt)" là ô KHÁC — không đếm
    k('U5 nhãn ô ghi đúng "Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt", không còn nhãn cũ "từ bản số" / "(0 = tắt)"',
      nhan.length === 1 && nhanCu.length === 0, js(M.tim((e) => e.type === 'span').map((e) => M.chu(e))));
    // KH-CO-2 soát vòng 2 (K4): đoạn hướng dẫn cạnh ô và lời báo sau khi Lưu nói CÙNG một nghĩa với nhãn (số phiên bản App, không phải số bản chính
    // sách) — câu cũ "Gõ ĐÚNG số bản chính sách" dắt chủ quán gõ 3 → khoá đăng ký khách mới. ĐỎ trên gốc 93882214.
    const huongDan = M.tim((e) => e.type === 'p' && /Khi bật/.test(M.chu(e)));
    const nguon = fs.readFileSync(tep, 'utf8');
    k('U6 hướng dẫn cạnh ô ghi "Gõ SỐ PHIÊN BẢN App", không còn "số bản chính sách App đang hiện"; lời báo Lưu = "số phiên bản App ${v}", không còn "Chính sách riêng tư từ bản ${v}"',
      huongDan.length === 1 && M.chu(huongDan[0]).includes('Gõ SỐ PHIÊN BẢN App') && !/số bản chính sách App đang hiện/.test(M.chu(huongDan[0]))
      && nguon.includes('số phiên bản App ${v}') && !nguon.includes('Chính sách riêng tư từ bản ${v}'), js(huongDan.map((e) => M.chu(e))));
  });

  await chay('Form Nhập', async () => {
    const tep = path.join(CLIENT, 'components', 'ThongTinMon.jsx');
    const F = await chayMan(tep, 'FormThongTinMon');
    const tra = async (ten) => {
      if (ten === 'nhuCau.doc') return { nhu_cau: [...DS_MAN, { ma: 'nc_moi', ten: 'Thanh lọc', icon: 'leaf', anh: null, thu_tu: 4, hien: 1 }], mon: [] };
      if (ten === 'updateThongTin') return { nhu_cau: [], the_chat: [] };
      return {};
    };
    const M = await F({ mon: { sx_product_type: 'tea', sx_product_id: 1, name: 'Trà', nhu_cau: ['am_bung', 'ma_da_xoa'], the_chat: [] } }, tra);
    const nut = M.tim((e) => e.type === 'button' && e.props['data-ma'] !== undefined).map((e) => e.props['data-ma']);
    k('A3g form Nhập (Kho › Giá bán) có nút nhu cầu MỚI đọc từ bảng', nut.includes('nc_moi') && nut.includes('am_bung'), js(nut));
    await M.bam(M.tim((e) => e.type === 'button' && M.chu(e) === 'Lưu thông tin món')[0]);
    const g = M.goi().find((x) => x[0] === 'updateThongTin');
    k('L3 lưu form: GIỮ mã ẨN, bỏ mã không còn trong bảng', !!g && bang(g[1].nhu_cau, ['am_bung']), js(g && g[1].nhu_cau));
    const H = await F({ mon: { sx_product_type: 'tea', sx_product_id: 1, name: 'Trà', nhu_cau: ['am_bung'], the_chat: [] } }, async (ten) => {
      if (ten === 'nhuCau.doc') throw new Error('mất mạng');
      return { nhu_cau: [], the_chat: [] };
    });
    await H.bam(H.tim((e) => e.type === 'button' && H.chu(e) === 'Lưu thông tin món')[0]);
    const g2 = H.goi().find((x) => x[0] === 'updateThongTin');
    k('L3b chưa tải được danh sách nhu cầu → lưu form KHÔNG gửi nhu_cau (không xoá tick oan)', !!g2 && !('nhu_cau' in g2[1]), js(g2 && Object.keys(g2[1])));
  });

  await chay('Quầy ⓘ', async () => {
    globalThis.document = globalThis.document || { body: {} };   // createPortal(…, document.body) — react-dom giả trả nguyên cây
    const N =await chayMan(path.join(CLIENT, 'components', 'ThongTinMon.jsx'), 'NutThongTin');
    const mon = { name: 'Trà gừng', nhu_cau: ['ngu_ngon', 'am_bung', 'ma_da_xoa'], the_chat: [] };
    const M = await N({ mon }, traMan(false));
    const nut = M.tim((e) => e.props.role === 'button' && /Thông tin/.test(e.props['aria-label'] || ''))[0];
    k('A3j quầy: món có nhu cầu → có dấu ⓘ, CHƯA gọi máy chủ khi chưa bấm', !!nut && !M.goi().length, js(M.goi()));
    if (!nut) return;
    await M.bam(nut);
    const dong = M.tim((e) => typeof e.type === 'function' && e.type.name === 'DongThongTin' && e.props.ten === 'Nhu cầu')[0];
    k('A3j2 bấm ⓘ → dòng "Nhu cầu" hiện TÊN từ máy chủ (gồm nhu cầu đang ẩn), bỏ mã không còn trong bảng', !!dong && dong.props.noiDung === 'Ngủ ngon · Ấm bụng', dong && js(dong.props.noiDung));
    await M.bam(M.tim((e) => e.props.role === 'button' && /Thông tin/.test(e.props['aria-label'] || ''))[0]);
    k('A3j3 bấm ⓘ lần hai → KHÔNG đọc lại máy chủ (một yêu cầu cho cả trang)', M.goi().filter((g) => g[0] === 'nhuCau.doc').length === 1, js(M.goi()));
    const nutI = () => M.tim((e) => e.props.role === 'button' && /Thông tin/.test(e.props['aria-label'] || ''))[0];
    N.xuat.quenNhuCau();
    await M.bam(nutI());
    k('A3j4 quenNhuCau() THẬT (Cài đặt vừa đổi) → bấm ⓘ lại thì đọc lại máy chủ', M.goi().filter((g) => g[0] === 'nhuCau.doc').length === 2, js(M.goi()));
    // Lần đọc hỏng không được nhớ: bấm lại phải đọc lại.
    N.xuat.quenNhuCau();
    let lan = 0;
    const L = await N({ mon }, async (ten, ...a) => { if (ten === 'nhuCau.doc' && ++lan === 1) throw new Error('mất mạng'); return traMan(false)(ten, ...a); });
    const nutL = () => L.tim((e) => e.props.role === 'button' && /Thông tin/.test(e.props['aria-label'] || ''))[0];
    imLang(); await L.bam(nutL()); noiLai();
    await L.bam(nutL());
    const dL = L.tim((e) => typeof e.type === 'function' && e.type.name === 'DongThongTin' && e.props.ten === 'Nhu cầu')[0];
    k('A3j5 lần đọc đầu hỏng mạng → KHÔNG nhớ lỗi: bấm ⓘ lại đọc lại, hiện đúng tên', L.goi().filter((g) => g[0] === 'nhuCau.doc').length === 2 && !!dL && dL.props.noiDung === 'Ngủ ngon · Ấm bụng',
      `${js(L.goi())} ${dL && js(dL.props.noiDung)}`);
  });

  muc('[Sao lưu] Hai bảng mới trong BACKUP_TABLES (ảnh ≤ 23 KB vừa ô Excel)');
  await chay('SL', async () => {
    const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
    const iNc = bk.search(/name:\s*'pos_nhu_cau'/), iAnh = bk.search(/name:\s*'pos_anh_nhu_cau'/);
    k('SL1 pos_nhu_cau và pos_anh_nhu_cau trong BACKUP_TABLES, bảng nhu cầu đứng trước', iNc > 0 && iAnh > iNc);
    k('SL2 BANG_KHONG_XUAT_EXCEL đúng 7 bảng (ANH-APP-1 thêm pos_anh_the_them, GIAO-VIEC-1 thêm kho_anh_viec, NHATKY-CAIDAT-1 thêm sổ pos_nhat_ky_cai_dat — LUAT §6.7) (ảnh nhu cầu vẫn nằm trong sao lưu, KHÔNG thêm vào danh sách miễn)', /BANG_KHONG_XUAT_EXCEL = \['pos_anh_mon', 'kho_anh_phieu', 'pos_am_thanh', 'pos_anh_the', 'pos_anh_the_them', 'kho_anh_viec', 'pos_nhat_ky_cai_dat'\];/.test(bk));
  });

  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); console.log(`\nTỔNG: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
