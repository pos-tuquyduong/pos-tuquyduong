#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ HUONG-DAN-PHA-1 — "Cách pha" của từng món: ghi ở Kho › Món & công thức (PUT/POST /kho/mon), nhân viên xem nhanh ở quầy · thẻ Đơn App · Pha chế.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_HUONGDANPHA1.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOSUALOAT2.js: database.js thật + libsql trên kho TẠM, route thật `kho/duong.js` qua app.listen(0), JWT theo vai trò.
 *  Màn hình: NutCachPha / HopCachPha / KhoiCachPha / chung.js dựng THẬT bằng esbuild + react thật (renderToStaticMarkup); ba màn cha (KhungChonMon,
 *  DonApp, PhaChe) chạy với bộ hook tối giản + api giả — kiểm cha có đưa đúng món vào nút, không kiểm nút bằng dò chuỗi.
 *  Số mong đợi TÍNH TAY (ghi cạnh từng ca): chip "g" lưu kg, hiện g, he_so_doi 0,001 → công thức 0,02 kg = 20 g.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_huongdanpha1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_huongdanpha1_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const nap = (ten) => { try { return require(path.join(MAY_CHU, ten)); } catch (e) { return { loiNap: e.message }; } };
const js = (x) => JSON.stringify(x);
const gon = (x) => Number(Number(x).toFixed(6));
const trongKho = (...p) => path.join(MAY_CHU, 'kho', ...p);

// ── Dựng thành phần thật (react thật) → HTML tĩnh ────────────────────────────────────────────────────────────────────────────────────────────────
async function dungThat(noiDung) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    stdin: { contents: noiDung, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'khong-api', setup(b) {
      b.onResolve({ filter: /utils\/api$/ }, () => ({ path: 'api', namespace: 'rong' }));
      b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: 'export const api = {};', loader: 'js' }));
    } }],
  });
  if (!globalThis.window) globalThis.window = { crypto: require('crypto').webcrypto };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const veTinh = `import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (C, p) => renderToStaticMarkup(createElement(C, p));`;

// ── Dựng màn cha với bộ hook tối giản (khuôn chayMan của thu_KHOSUALOAT2.js) ───────────────────────────────────────────────────────────────────────
async function chayMan(tep, voThem = {}, tenXuat = 'default') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [], daHuy: false, setSauHuy: 0 };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },   // so deps như React thật: đổi deps / không deps → chạy lại, gỡ cái cũ trước
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { if (H.daHuy) H.setSauHuy++; s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__HD = { R, tra: () => ({}) };
  const vo = { 'utils/api': 'export const api = { get: async (u) => globalThis.__HD.tra(u), post: async () => ({}) }; export const ordersApi = {};',
    'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = () => {}; export const baoLoi = () => {};',
    '/DonAppNoi': 'export const mayOQuan = () => false; export const datMayOQuan = () => {}; export const keuViec = async () => {};',
    '/NutLui': 'export default function NutLui() { return null; }',   // DT-LUI-1: DonApp có nút ← (NutLui kéo react-router, bộ hook tối giản không có createContext)
    '/HopHuyDon': 'export const hienNutHuy = () => false; export default function HopHuyDon() { return null; }',
    'contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "owner" }, hasPermission: () => true });',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    react: 'module.exports = globalThis.__HD.R;', 'react/jsx-runtime': 'module.exports = globalThis.__HD.R;', ...voThem };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: tenXuat === 'default' ? `export { default } from ${js(tep)};` : `export { ${tenXuat} as default } from ${js(tep)};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  if (!globalThis.window) globalThis.window = { crypto: require('crypto').webcrypto };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const C = mo.exports.default;
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return async (props, tra) => {
    H.s = []; H.fx = []; H.daHuy = false; H.setSauHuy = 0;
    globalThis.__HD.tra = tra;
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await new Promise((ok) => setTimeout(ok, 20));   // cho các api.get trả về, setState chạy
    const tim = (f) => duyet(ve(), f);   // mỗi lần tìm = vẽ lại với state hiện tại
    const laCon = (ten) => (e) => typeof e.type === 'function' && e.type.name === ten;
    return { tim, laCon, nut: () => tim(laCon('NutCachPha')).map((e) => e.props), val: () => ve(),
      huy: () => { H.s.forEach((x) => x && x.cl && x.cl()); H.daHuy = true; }, setSauHuy: () => H.setSauHuy };
  };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_hdp1', 'manager'], ['nv', 'nv_hdp1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  const quyen = (vai, duoc) => ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', [vai, 'manage_settings', duoc ? 1 : 0]);
  await quyen('manager', true); await quyen('staff', false);
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const cachPhaDb = async (id) => (await mot('SELECT cach_pha FROM kho_san_pham WHERE pos_product_id = ?', [id]))?.cach_pha ?? null;
  const dsTrongKho = async (ai, id) => (await goi(ai, 'GET', '/kho/san-pham')).j.san_pham?.find((p) => p.id === id);
  const demNhatKy = (id) => mot("SELECT COUNT(*) AS n FROM kho_nhat_ky_sua WHERE doi_tuong = 'mon' AND doi_tuong_id = ? AND truong = 'cach_pha'", [id]).then((r) => Number(r?.n ?? -1));
  const BUOC = ['Cho đá vào ly', 'Đổ 150 ml trà', 'Thêm 30 ml siro, lắc đều'];

  // ── A4 — sao lưu / khôi phục (làm TRƯỚC mọi dữ liệu kho: khôi phục kho_* chỉ chạy khi kho trống) ──
  muc('A4 · cột mới nằm trong kho_san_pham, bước 064, sao lưu / khôi phục');
  await chay('A4', async () => {
    const cot = await q('PRAGMA table_info(kho_san_pham)');
    k('A4a bảng kho_san_pham có cột cach_pha (TEXT)', cot.some((c) => c.name === 'cach_pha' && /^TEXT$/i.test(c.type)), js(cot.map((c) => c.name)));
    const buoc064 = (await q('SELECT ten FROM pos_nang_cap WHERE so = 64'))[0]?.ten;
    k('A4b sổ nâng cấp ghi bước 064_cach_pha', buoc064 === '064_cach_pha', String(buoc064));
    const nguon = doc(path.join(MAY_CHU, 'nang_cap', '064_cach_pha.js'));
    k('A4c bước 064 chỉ THÊM qua themCot (không ALTER / DROP / DELETE thô)', /themCot\(\s*'kho_san_pham'\s*,\s*'cach_pha TEXT'/.test(nguon) && !/\b(ALTER|DROP|DELETE)\b/.test(nguon.replace(/\/\*[\s\S]*?\*\//g, '')), 'themCot / lệnh cấm');
    // chạy lại chính bước 064 qua bộ chạy thật (thư mục chỉ có tệp 064): số đã ghi cùng tên → bỏ qua, không hỏng
    const thuMucBuoc = path.join(THU_MUC, 'buoc'); fs.mkdirSync(thuMucBuoc, { recursive: true });
    if (nguon) fs.copyFileSync(path.join(MAY_CHU, 'nang_cap', '064_cach_pha.js'), path.join(thuMucBuoc, '064_cach_pha.js'));
    imLang();
    const kqChay = await require(path.join(MAY_CHU, 'nang_cap', 'chay.js')).chayNangCap({ beginTransaction: db.beginTransaction, query: db.query }, thuMucBuoc).catch((e) => ({ hong: e.message }));
    noiLai();
    k('A4d chạy lại bước 064 không hỏng, không đổi gì', nguon !== '' && !kqChay.hong, js(kqChay));
    const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
    k('A4e kho_san_pham nằm trong danh sách sao lưu + xuất bằng SELECT * (cột mới tự đi theo)', /name:\s*'kho_san_pham'/.test(bk) && /SELECT \* FROM \$\{tableName\}/.test(bk));
    // khôi phục khứ hồi qua khoiPhuc.js thật
    const kp = nap('utils/khoiPhuc.js');
    const BANG = [{ name: 'kho_san_pham', label: 'Kho - Sản phẩm', key: 'pos_product_id' }];
    const dungTep = (dong) => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dong), 'Kho - Sản phẩm'); return XLSX.read(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), { type: 'buffer' }); };
    const khoiPhuc = async (dong) => { imLang(); try { const kh = await kp.lapKeHoach(dungTep(dong), BANG); await kp.thucHien(kh); return kh[0]; } finally { noiLai(); } };
    const moi = await khoiPhuc([{ pos_product_id: 9001, kieu: 'pha_tai_cho', nhom_id: null, sua_luc: '2026-12-03T10:00:00', cach_pha: js(BUOC) }]);
    k('A4f khôi phục tệp MỚI: trang nhận cột cach_pha, dữ liệu về đúng', moi?.status === 'se_khoi_phuc' && moi.cot.includes('cach_pha') && !moi.cot_bo_qua.includes('cach_pha') && (await cachPhaDb(9001)) === js(BUOC), js(moi && { s: moi.status, cot: moi.cot }));
    const cu = await khoiPhuc([{ pos_product_id: 9002, kieu: 'lam_san', nhom_id: null, sua_luc: '2026-12-03T10:00:00' }]);
    k('A4g khôi phục tệp CŨ (thiếu cột cach_pha) vẫn được; cach_pha = NULL', cu?.status === 'se_khoi_phuc' && (await cachPhaDb(9002)) === null && Number((await mot('SELECT COUNT(*) AS n FROM kho_san_pham WHERE pos_product_id = 9002'))?.n) === 1);
    await ghiDb('DELETE FROM kho_san_pham');
  });

  // ── Chuẩn bị: nguyên liệu g + món có công thức ──
  const nl = await goi('chu', 'POST', '/kho/nguyen-lieu', { ten: 'Trà HDP1', don_vi: 'g' });
  const nlId = Number(nl.j.id);
  const monA = await goi('chu', 'POST', '/kho/mon', { name: 'Trà đào HDP1', category: 'tea', price: 30000, unit: 'ly', kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.02 }], cach_pha: BUOC });
  const idA = Number(monA.j.id);
  const monB = await goi('chu', 'POST', '/kho/mon', { name: 'Món trơn HDP1', category: 'tea', price: 20000, unit: 'ly', kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.01 }] });
  const idB = Number(monB.j.id);
  const monC = await goi('chu', 'POST', '/kho/mon', { name: 'Món chưa định lượng HDP1', category: 'tea', price: 15000, unit: 'ly' });
  const idC = Number(monC.j.id);

  muc('A1 · lưu / đọc / xoá bước');
  await chay('A1', async () => {
    k('A1a tạo món MỚI kèm cach_pha → 200 (không cần quyền thêm — chủ quán)', la(monA, 200), moTa(monA));
    const a = await dsTrongKho('chu', idA);
    k('A1b GET /kho/san-pham: cach_pha là mảng ĐÚNG thứ tự 3 bước', js(a?.cach_pha) === js(BUOC), js(a?.cach_pha));
    k('A1c máy chủ trả giới hạn (20 bước × 200 ký tự) cho màn — một nguồn', js((await goi('chu', 'GET', '/kho/san-pham')).j.gioi_han_cach_pha) === js({ buoc_toi_da: 20, dai_toi_da: 200 }));
    const b0 = await dsTrongKho('chu', idB);
    k('A1d món chưa gõ cách pha → mảng rỗng (dữ liệu cũ chạy như hôm nay)', Array.isArray(b0?.cach_pha) && b0.cach_pha.length === 0, js(b0?.cach_pha));

    // sửa (đổi thứ tự + bớt 1 bước), lưu y nguyên, rồi xoá
    const sua = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: ['Đổ 150 ml trà', '  Cho đá vào ly  '] });
    k('A1e sửa: bớt 1 bước, đổi thứ tự, bỏ khoảng trắng thừa → 200', la(sua, 200) && js((await dsTrongKho('chu', idA)).cach_pha) === js(['Đổ 150 ml trà', 'Cho đá vào ly']), moTa(sua));
    const trong = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: ['Đổ trà', '', '   ', 'Lắc'] });
    k('A1f dòng trống / toàn khoảng trắng bị bỏ — cả ở cột đang LƯU (không chỉ lúc đọc)', la(trong, 200) && js((await dsTrongKho('chu', idA)).cach_pha) === js(['Đổ trà', 'Lắc']) && (await cachPhaDb(idA)) === js(['Đổ trà', 'Lắc']), moTa(trong) + ' · ' + (await cachPhaDb(idA)));
    const xoa = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: [] });
    k('A1g gửi [] = xoá hết bước', la(xoa, 200) && (await dsTrongKho('chu', idA)).cach_pha.length === 0, moTa(xoa));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: BUOC });

    // ngưỡng: 20 / 21 bước, 200 / 201 ký tự (ngay dưới + ngay trên)
    const hai0 = Array.from({ length: 20 }, (_, i) => `Bước số ${i + 1}`);
    const r20 = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: hai0 });
    k('A1h ĐÚNG 20 bước → 200', la(r20, 200) && (await dsTrongKho('chu', idA)).cach_pha.length === 20, moTa(r20));
    const r21 = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: [...hai0, 'Bước thứ 21'] });
    k('A1i 21 bước → 400 CACH_PHA_QUA_NHIEU, bản đang có giữ nguyên (20 bước)', la(r21, 400, 'CACH_PHA_QUA_NHIEU') && (await dsTrongKho('chu', idA)).cach_pha.length === 20, moTa(r21));
    const dai200 = 'ạ'.repeat(200);   // "ạ" = 3 byte UTF-8: đếm KÝ TỰ, không đếm byte
    const r200 = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: [dai200] });
    k('A1j bước ĐÚNG 200 ký tự (chữ có dấu) → 200', la(r200, 200) && (await dsTrongKho('chu', idA)).cach_pha[0] === dai200, moTa(r200));
    const r201 = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: [dai200 + 'ạ'] });
    k('A1k bước 201 ký tự → 400 CACH_PHA_QUA_DAI, bản đang có giữ nguyên', la(r201, 400, 'CACH_PHA_QUA_DAI') && (await dsTrongKho('chu', idA)).cach_pha[0] === dai200, moTa(r201));
    for (const [ten, v] of [['chuỗi thay vì mảng', 'Đổ trà'], ['mảng có số', ['Đổ trà', 5]], ['null trong mảng', [null]], ['đối tượng', { a: 1 }]]) {
      const r = await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: v });
      k(`A1l cach_pha là ${ten} → 400 CACH_PHA_KHONG_HOP_LE`, la(r, 400, 'CACH_PHA_KHONG_HOP_LE'), moTa(r));
    }
    const ten0 = (await mot('SELECT name FROM pos_products WHERE id = ?', [idA])).name;
    const rLoi = await goi('chu', 'PUT', `/kho/mon/${idA}`, { name: 'Tên mới KHÔNG được lưu', cach_pha: [...hai0, 'thừa'] });
    k('A1m cách pha sai kèm đổi tên → 400 và KHÔNG ghi gì (cả lượt huỷ)', la(rLoi, 400) && (await mot('SELECT name FROM pos_products WHERE id = ?', [idA])).name === ten0, moTa(rLoi));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: BUOC });
  });

  muc('A1 · quyền (không thêm quyền mới) + không đụng công thức');
  await chay('A1q', async () => {
    const ql = await goi('ql', 'PUT', `/kho/mon/${idB}`, { cach_pha: ['Đổ trà', 'Lắc'] });
    k('A1n K5: QUẢN LÝ có quyền sửa món (manage_settings) lưu cách pha được dù KHÔNG phải chủ quán', la(ql, 200) && js((await dsTrongKho('chu', idB)).cach_pha) === js(['Đổ trà', 'Lắc']), moTa(ql));
    const nv = await goi('nv', 'PUT', `/kho/mon/${idB}`, { cach_pha: ['Phá'] });
    k('A1o nhân viên KHÔNG có quyền sửa món → 403 PERMISSION_DENIED, không ghi', la(nv, 403, 'PERMISSION_DENIED') && js((await dsTrongKho('chu', idB)).cach_pha) === js(['Đổ trà', 'Lắc']), moTa(nv));
    await quyen('manager', false);
    const qlKhong = await goi('ql', 'PUT', `/kho/mon/${idB}`, { cach_pha: ['Phá'] });
    k('A1p quản lý bị TẮT quyền sửa món → 403 (cùng cổng với các ô món khác)', la(qlKhong, 403, 'PERMISSION_DENIED'), moTa(qlKhong));
    await quyen('manager', true);

    await goi('chu', 'PUT', `/kho/mon/${idA}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.02 }] });   // dựng lại kiểu / công thức TRƯỚC khi chụp (các ca trên có thể đã làm lệch)
    const truocCt = js(await q('SELECT san_pham_id, nguyen_lieu_id, thanh_phan_id, luong FROM kho_cong_thuc ORDER BY id'));
    const truocKieu = js(await q('SELECT pos_product_id, kieu, han_ngay, cho_ban_thieu, me_ra FROM kho_san_pham ORDER BY pos_product_id'));
    const truocKho = js(await q('SELECT (SELECT COUNT(*) FROM kho_phieu) AS p, (SELECT COUNT(*) FROM kho_phieu_dong) AS d, (SELECT COUNT(*) FROM kho_lo) AS l'));
    await goi('ql', 'PUT', `/kho/mon/${idA}`, { cach_pha: ['Chỉ đổi cách pha'] });
    k('A1r lưu CHỈ cách pha: công thức, lượng, kiểu, hạn, phiếu / lô / tồn kho không đổi một chữ', truocKho === js(await q('SELECT (SELECT COUNT(*) FROM kho_phieu) AS p, (SELECT COUNT(*) FROM kho_phieu_dong) AS d, (SELECT COUNT(*) FROM kho_lo) AS l')) && js(await q('SELECT san_pham_id, nguyen_lieu_id, thanh_phan_id, luong FROM kho_cong_thuc ORDER BY id')) === truocCt
      && js(await q('SELECT pos_product_id, kieu, han_ngay, cho_ban_thieu, me_ra FROM kho_san_pham ORDER BY pos_product_id')) === truocKieu);
    const congThucSau = await goi('ql', 'PUT', `/kho/mon/${idA}`, { cach_pha: BUOC, kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.03 }] });
    k('A1s quản lý gửi cả công thức vẫn bị chặn 403 CHI_CHU_QUAN như cũ (luật công thức không đổi)', la(congThucSau, 403, 'CHI_CHU_QUAN'), moTa(congThucSau));

    await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: BUOC });
    const giaTen = await goi('ql', 'PUT', `/kho/mon/${idA}`, { price: 31000 });
    k('A1t K5: lưu món chỉ đổi giá (thân KHÔNG có cach_pha) → cách pha giữ nguyên', la(giaTen, 200) && js((await dsTrongKho('chu', idA)).cach_pha) === js(BUOC), moTa(giaTen));
    const ctChu = await goi('chu', 'PUT', `/kho/mon/${idA}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.025 }] });
    k('A1u K5: chủ quán lưu công thức MỚI (không gửi cach_pha) → cách pha giữ nguyên, công thức đổi', la(ctChu, 200) && js((await dsTrongKho('chu', idA)).cach_pha) === js(BUOC)
      && gon((await mot('SELECT luong FROM kho_cong_thuc WHERE san_pham_id = ?', [idA])).luong) === 0.025, moTa(ctChu));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.02 }] });

    // món chưa có dòng kho_san_pham
    const cTruoc = await mot('SELECT COUNT(*) AS n FROM kho_san_pham WHERE pos_product_id = ?', [idC]);
    const rC = await goi('ql', 'PUT', `/kho/mon/${idC}`, { cach_pha: ['Pha sẵn rồi rót'] });
    const c = await dsTrongKho('chu', idC);
    k('A1v món CHƯA có dòng kho_san_pham (chưa định lượng) lưu cách pha được; vẫn "chưa định lượng"', Number(cTruoc.n) === 0 && la(rC, 200) && js(c?.cach_pha) === js(['Pha sẵn rồi rót']) && c.kieu === 'chua_dinh_luong', moTa(rC) + ' · ' + js({ n: cTruoc.n, kieu: c?.kieu }));
    // dữ liệu cũ hỏng không làm sập
    await ghiDb("UPDATE kho_san_pham SET cach_pha = '{hỏng' WHERE pos_product_id = ?", [idA]);
    const hong = await goi('chu', 'GET', '/kho/san-pham');
    const cp = await goi('nv', 'GET', '/kho/cach-pha');
    k('A1w dữ liệu cũ HỎNG (JSON lỗi) → đọc ra [] ở cả hai đường, không 500', la(hong, 200) && js(hong.j.san_pham.find((p) => p.id === idA)?.cach_pha) === '[]' && la(cp, 200), moTa(hong) + ' · ' + moTa(cp));
    await ghiDb("UPDATE kho_san_pham SET cach_pha = '[5,null,\"Đổ trà\",\"  \"]' WHERE pos_product_id = ?", [idA]);
    k('A1w2 dữ liệu cũ có phần tử LẠ (số, null, dòng trắng) → chỉ giữ chuỗi có chữ', js((await dsTrongKho('chu', idA))?.cach_pha) === js(['Đổ trà']), js((await dsTrongKho('chu', idA))?.cach_pha));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { cach_pha: BUOC });
  });

  muc('A1 · nhật ký sửa');
  await chay('A1nk', async () => {
    const truoc = await demNhatKy(idB);
    await goi('ql', 'PUT', `/kho/mon/${idB}`, { cach_pha: ['Bước mới 1', 'Bước mới 2'] });
    const sau = await demNhatKy(idB);
    const dong = await mot("SELECT * FROM kho_nhat_ky_sua WHERE doi_tuong = 'mon' AND doi_tuong_id = ? AND truong = 'cach_pha' ORDER BY id DESC LIMIT 1", [idB]);
    k('A1x đổi cách pha → ĐÚNG 1 dòng nhật ký (người, giờ, cũ → mới)', sau === truoc + 1 && dong?.nguoi === 'ql_hdp1' && /Đổ trà/.test(dong?.cu || '') && /Bước mới 1/.test(dong?.moi || '') && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(dong?.luc || ''), js({ truoc, sau, dong }));
    await goi('ql', 'PUT', `/kho/mon/${idB}`, { cach_pha: ['Bước mới 1', 'Bước mới 2'] });
    k('A1y bấm Lưu lại y nguyên → KHÔNG thêm dòng nhật ký', (await demNhatKy(idB)) === sau);
  });

  muc('A2 · GET /kho/cach-pha (xem nhanh) + A3 quyền xem');
  await chay('A2', async () => {
    const r = await goi('nv', 'GET', '/kho/cach-pha');
    const a = r.j.mon?.find((m) => m.id === idA);
    k('A2a nhân viên GET /kho/cach-pha → 200', la(r, 200), moTa(r));
    k('A2b món có cách pha: id, tên, đủ 3 bước đúng thứ tự', a && a.ten === 'Trà đào HDP1' && js(a.buoc) === js(BUOC), js(a));
    k('A2c lượng nguyên liệu ĐỌC TỪ CÔNG THỨC: 0,02 kg → 20 g (tính tay)', a && a.dong?.length === 1 && a.dong[0].ten === 'Trà HDP1' && gon(a.dong[0].luong) === 20 && a.dong[0].don_vi === 'g', js(a?.dong));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.04 }] });
    const sau = (await goi('nv', 'GET', '/kho/cach-pha')).j.mon?.find((m) => m.id === idA);
    k('A2d đổi công thức sang 0,04 kg → hộp cách pha hiện 40 g (không có bản chép riêng)', gon(sau?.dong?.[0]?.luong) === 40, js(sau?.dong));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.02 }] });
    k('A2e món KHÔNG có cách pha vắng khỏi danh sách (nút ẩn)', !r.j.mon?.some((m) => m.id === idB && m.buoc.length === 0) && r.j.mon?.every((m) => m.buoc.length > 0), js(r.j.mon?.map((m) => m.id)));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { is_active: 0 });
    k('A2f món đã tắt bán không có trong danh sách xem nhanh', !(await goi('nv', 'GET', '/kho/cach-pha')).j.mon?.some((m) => m.id === idA));
    await goi('chu', 'PUT', `/kho/mon/${idA}`, { is_active: 1 });
    for (const ai of ['chu', 'ql']) k(`A3a ${ai === 'chu' ? 'chủ quán' : 'quản lý'} xem được`, la(await goi(ai, 'GET', '/kho/cach-pha'), 200));
    k('A3b không đăng nhập → 401', (await goi(null, 'GET', '/kho/cach-pha')).status === 401);
  });

  muc('A3 · không đưa ra khách / bill / tem');
  await chay('A3', async () => {
    const quet = (thuMuc) => { const ra = []; const di = (d) => { for (const t of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, t.name); if (t.isDirectory()) di(p); else if (/\.(js|jsx)$/.test(t.name) && /cach_pha|cachPha|CachPha/.test(doc(p))) ra.push(path.relative(MAY_CHU, p)); } }; try { di(thuMuc); } catch { /* không có */ } return ra; };
    k('A3d /api/kh (server/routes/kh/**) không nhắc tới cách pha', quet(path.join(MAY_CHU, 'routes', 'kh')).length === 0, js(quet(path.join(MAY_CHU, 'routes', 'kh'))));
    const ngoai = quet(path.join(MAY_CHU, 'routes')).concat(quet(path.join(MAY_CHU, 'utils')), quet(path.join(MAY_CHU, 'middleware')));
    k('A3e routes / utils / middleware (đơn, hoá đơn, tem, menu) không đọc cột này', ngoai.length === 0, js(ngoai));
    const bill = ['InvoicePrint.jsx', 'InvoicePreview.jsx', 'InPhieu.jsx'].filter((t) => /CachPha|cach_pha/.test(doc(path.join(CLIENT, 'components', t))));
    const tem = (() => { const ra = []; const di = (d) => { for (const t of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, t.name); if (t.isDirectory()) di(p); else if (/(In|Tem|Bill|Invoice|HoaDon)[A-Za-z]*\.(jsx|js)$/.test(t.name) && /CachPha|cach_pha/.test(doc(p))) ra.push(t.name); } }; di(path.join(CLIENT)); return ra; })();
    k('A3f thành phần in (hoá đơn · phiếu · tem) không nhập cách pha', bill.length === 0 && tem.length === 0, js({ bill, tem }));
    const menu = await goi('nv', 'GET', '/kho/mon-chua-san');   // đường kho khác nhân viên đọc: không rò
    k('A3g /kho/mon-chua-san (đường quầy đọc) không chứa cach_pha', !/cach_pha/.test(js(menu.j)));
  });

  // ── Màn hình ──
  muc('A2 · nút "Cách pha": nhánh vẽ (react thật)');
  const MON = { id: 7, ten: 'Trà đào HDP1', buoc: BUOC, dong: [{ ten: 'Trà HDP1', luong: 20, don_vi: 'g' }, { ten: 'Siro đào', luong: 1, don_vi: 'phần' }] };
  let CP = null;
  try { CP = await dungThat(`import { NutCachPha, HopCachPha } from ${js(path.join(CLIENT, 'components', 'CachPha.jsx'))}; export { NutCachPha, HopCachPha }; ${veTinh}`); } catch (e) { k('A2g dựng components/CachPha.jsx', false, String(e.message).split('\n')[0]); }
  const veAT = (C, pr) => { try { return CP.ve(C, pr); } catch (e) { return 'LỖI: ' + e.message; } };   // thành phần ném lỗi = ca ✗, không sập cả bài
  if (CP) {
    const nutTrong = [null, undefined, { ...MON, buoc: [] }].map((m) => veAT(CP.NutCachPha, { mon: m }));
    k('A2g món CHƯA có cách pha (mon rỗng, hoặc có món nhưng 0 bước) → KHÔNG vẽ gì', nutTrong.every((h) => h === ''), js(nutTrong));
    const nutCo = veAT(CP.NutCachPha, { mon: MON });
    k('A2h món có cách pha → vẽ đúng một nút "Cách pha"', (nutCo.match(/<button/g) || []).length === 1 && /Cách pha/.test(nutCo), nutCo.slice(0, 200));
    const hop = veAT(CP.HopCachPha, { mon: MON, dong() {} });
    const ol = /<ol[^>]*>([\s\S]*?)<\/ol>/.exec(hop)?.[1] || '';
    const li = ol.match(/<li[\s>][\s\S]*?<\/li>/g) || [];
    k('A2i hộp: các bước ĐÁNH SỐ (<ol>), đúng 3 dòng, đúng thứ tự', li.length === 3 && BUOC.every((b, i) => li[i].includes(b)), hop.slice(0, 300));
    k('A2j hộp: có tên món + lượng nguyên liệu của công thức (20 g · Trà HDP1)', /Trà đào HDP1/.test(hop) && /Trà HDP1/.test(hop) && /20/.test(hop) && /g\b/.test(hop), hop.slice(0, 400));
    const hopTrong = veAT(CP.HopCachPha, { mon: { ...MON, dong: [] }, dong() {} });
    k('A2k công thức rỗng → hộp vẫn hiện các bước, KHÔNG tiêu đề / danh sách nguyên liệu', /<ol/.test(hopTrong) && !/Trà HDP1/.test(hopTrong) && !/Nguyên liệu cho/.test(hopTrong) && !/<ul/.test(hopTrong), hopTrong.slice(0, 200));
  }

  muc('A2 · ba màn đưa đúng món vào nút; tải MỘT lần (api giả, bộ hook tối giản)');
  let soLanTai = 0;
  const traCachPha = (u) => { if (/\/kho\/cach-pha/.test(u)) soLanTai++; return /\/kho\/cach-pha/.test(u) ? { mon: [MON] } : u === '/kh/don-app' ? { data: DON } : u.startsWith('/kho/pha-che') ? PHA_CHE : {}; };
  const DON = [{ id: 1, tien_trinh: 'da_tra', so_hd: 'HD1', ma: 'A1', ma_bill: 'B1', ten_khach: 'Khách', da_tra: 20000, tra_vi: 0, tra_qr: 20000, gio: '2026-12-03T10:00:00',
    mon: [{ so_luong: 1, ten: 'Trà đào HDP1', topping: [] }, { so_luong: 2, ten: 'Món không có cách pha', topping: [] }] },
  { id: 3, tien_trinh: 'dang_lam', so_hd: 'HD3', ma: 'A3', ma_bill: 'B3', ten_khach: 'Khách', da_tra: 20000, tra_vi: 0, tra_qr: 20000, gio: '2026-12-03T10:30:00',
    mon: [{ so_luong: 1, ten: 'Trà đào HDP1', topping: [] }] },
  { id: 4, tien_trinh: 'da_huy', so_hd: 'HD4', ma: 'A4', ma_bill: 'B4', ten_khach: 'Khách', da_tra: 0, tra_vi: 0, tra_qr: 0, gio: '2026-12-03T10:40:00',
    mon: [{ so_luong: 1, ten: 'Trà đào HDP1', topping: [] }] },
  { id: 2, tien_trinh: 'xong', so_hd: 'HD2', ma: 'A2', ma_bill: 'B2', ten_khach: 'Khách', da_tra: 20000, tra_vi: 0, tra_qr: 20000, gio: '2026-12-03T09:00:00',
    mon: [{ so_luong: 1, ten: 'Trà đào HDP1', topping: [] }] }];
  const PHA_CHE = { thu: 4, ngay: '2026-12-03', nhom: [], kho: [], mon: [
    { san_pham_id: 7, ten: 'Trà đào HDP1', co_cong_thuc: true, can_lam: 0, dang_co: 0, dinh_muc: 0, toi_da: null, me_ra: null, mot_phan: [], nhom_id: 1 },
    { san_pham_id: 8, ten: 'Món không có cách pha', co_cong_thuc: true, can_lam: 0, dang_co: 0, dinh_muc: 0, toi_da: null, me_ra: null, mot_phan: [], nhom_id: 1 }] };
  const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : x && typeof x === 'object' ? chuCua(x.props?.children) : x == null || typeof x === 'boolean' ? '' : String(x));
  await chay('màn cha', async () => {
    const dungMan = async (tep, ten) => { try { return await chayMan(path.join(CLIENT, tep), {}, ten); } catch (e) { k(`dựng ${tep}`, false, String(e.message).split('\n')[0]); return null; } };
    const khungSrc = doc(path.join(CLIENT, 'pages', 'BanHang', 'KhungChonMon.jsx'));
    const quayMan = doc(path.join(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'));
    const quay = await dungMan('pages/BanHang/KhungChonMon.jsx');
    if (quay) {
      const nut = (await quay({ sp: { id: 7, name: 'Trà đào HDP1', price: 30000, ghi_chu_nhanh: [], topping: [] }, dsTopping: [], gio: [], giaHang: () => 30000, cachPha: MON, onLuu() {}, onDong() {} }, traCachPha)).nut();
      k('A2l KhungChonMon (quầy): có đúng 1 nút, mon = món màn cha đưa vào (id 7, 3 bước)', nut.length === 1 && nut[0].mon?.id === 7 && nut[0].mon.buoc.length === 3, js(nut.map((p) => p.mon?.id)));
      const khong = (await quay({ sp: { id: 8, name: 'Món không có cách pha', price: 1, ghi_chu_nhanh: [], topping: [] }, dsTopping: [], gio: [], giaHang: () => 1, onLuu() {}, onDong() {} }, traCachPha)).nut();
      k('A2m KhungChonMon: màn cha không đưa món vào → mon rỗng (nút ẩn)', khong.length <= 1 && khong.every((p) => !p.mon), js(khong.map((p) => p.mon?.id)));
    }
    k('A2q KhungChonMon KHÔNG tự tải (không nhập useCachPha / utils/api — mỗi lần chạm món không gọi máy chủ)', !/useCachPha|utils\/api/.test(khungSrc) && /import \{ NutCachPha \} from '..\/..\/components\/CachPha'/.test(khungSrc));
    k('A2r BanHangMoi (màn cha của khung): tải MỘT lần ở cấp màn và đưa đúng món theo id vào khung', (quayMan.match(/useCachPha\(\)/g) || []).length === 1
      && /const cachPha = useCachPha\(\);/.test(quayMan) && /<KhungChonMon[\s\S]{0,500}?cachPha=\{cachPha\.theoId\(khung\.sp\.id\)\}/.test(quayMan)
      && /import \{ useCachPha \} from '..\/..\/components\/useCachPha'/.test(quayMan));
<<<<<<< HEAD
    // DON-GOP-1: màn Đơn App gộp vào mục Đơn — nút Cách pha nằm ở chi tiết đơn (Orders/NutCachPhaDon.jsx), màn cha Orders.jsx tải MỘT lần rồi đưa vào
    const nutDon = await dungMan('pages/Orders/NutCachPhaDon.jsx');
    const ordersMan = doc(path.join(CLIENT, 'pages', 'Orders.jsx')), nutDonSrc = doc(path.join(CLIENT, 'pages', 'Orders', 'NutCachPhaDon.jsx'));
    if (nutDon) {
      const cachPha = { theoTen: (t) => (t === 'Trà đào HDP1' ? MON : null) };   // giả của useCachPha() — màn cha đưa vào
      const ve = async (don, ten) => (await nutDon({ don, ten, cachPha }, traCachPha)).nut()[0];
      const dsCa = [   // 6 ca: App chờ (''), App đang làm, App chờ + món không có cách pha, App xong, App huỷ, đơn quầy
        [{ nguon: 'app', status: 'completed', tien_trinh_quay: '' }, 'Trà đào HDP1'], [{ nguon: 'app', status: 'completed', tien_trinh_quay: 'dang_lam' }, 'Trà đào HDP1'],
        [{ nguon: 'app', status: 'completed', tien_trinh_quay: '' }, 'Món không có cách pha'], [{ nguon: 'app', status: 'completed', tien_trinh_quay: 'xong' }, 'Trà đào HDP1'],
        [{ nguon: 'app', status: 'cancelled', tien_trinh_quay: '' }, 'Trà đào HDP1'], [{ nguon: 'quay', status: 'completed', payment_status: 'pending' }, 'Trà đào HDP1']];
      const nut = [];
      for (const [d, t] of dsCa) nut.push(await ve(d, t));
      k('A2o Orders/NutCachPhaDon (đơn App CHỜ PHA: chưa nhận / đang làm): mỗi dòng món một nút, đúng 2 nút có món (id 7); đơn đã XONG / đã HUỶ / đơn quầy / món không có cách pha → mon rỗng', nut.length === 6 && nut.filter((p) => p?.mon?.id === 7).length === 2 && nut.filter((p) => p?.mon).length === 2, js(nut.map((p) => p?.mon?.id)));
      const giaoApp = await ve({ nguon: 'app', status: 'completed', tien_trinh_quay: 'dang_lam', giao: { buoc: 'da_giao' } }, 'Trà đào HDP1');
      k('A2o2 đơn App GIAO đã "Đã giao" (tien_trinh_quay kẹt ở dang_lam) → KHÔNG còn nút (bước lấy từ thẻ giao, không từ tien_trinh_quay)', !giaoApp?.mon, js(giaoApp?.mon?.id));
    }
    k('A2s Orders.jsx tải cách pha ĐÚNG MỘT lần ở cấp màn và đưa vào nút; nút KHÔNG tự tải (không nhập useCachPha / utils/api)', (ordersMan.match(/useCachPha\(\)/g) || []).length === 1
      && /const cachPha = useCachPha\(\);/.test(ordersMan) && /<NutCachPhaDon[^>]*cachPha=\{cachPha\}/.test(ordersMan) && !/useCachPha|utils\/api/.test(nutDonSrc));
    const hookLoi = await dungMan('components/useCachPha.js', 'useCachPha');
    if (hookLoi) {
=======
    const donApp = await dungMan('pages/DonApp.jsx');
    if (donApp) {
      soLanTai = 0;
      const man = await donApp({}, traCachPha);
      const nut = man.nut();
      man.nut(); man.nut();   // vẽ lại nhiều lần (như mỗi lượt poll) — không tải lại
      k('A2o DonApp (thẻ đơn CHỜ PHA): đơn da_tra + dang_lam: mỗi dòng món một nút, đúng 2 nút có món (id 7); đơn đã XONG / đã HUỶ và món không có cách pha → mon rỗng', nut.length === 5 && nut.filter((p) => p.mon?.id === 7).length === 2 && nut.filter((p) => p.mon).length === 2, js(nut.map((p) => p.mon?.id)));
      const nutLui = man.tim(man.laCon('NutLui'));
      k('A2o2 DT-LUI-1: DonApp dựng ĐÚNG MỘT nút ← (NutLui) với veTruoc, về Bán hàng khi không có màn trước', nutLui.length === 1 && nutLui[0].props.veTruoc === true && nutLui[0].props.den === '/', String(nutLui.length));
      k('A2s danh sách cách pha tải ĐÚNG 1 lần dù vẽ lại nhiều lần', soLanTai === 1, String(soLanTai));
>>>>>>> origin/main
      let roi = 0; const batRoi = () => { roi++; }; process.on('unhandledRejection', batRoi);   // lỗi mạng bị bỏ rơi = lời hứa rơi không ai bắt
      const h = await hookLoi({}, (u) => { if (/cach-pha/.test(u)) throw new Error('mạng'); return traCachPha(u); }).catch((e) => ({ loi: e.message }));
      await new Promise((ok) => setTimeout(ok, 30)); process.off('unhandledRejection', batRoi);
      const v = h.val ? h.val() : null;
      k('A2n lỗi mạng khi tải cách pha KHÔNG làm sập màn (hook trả danh sách rỗng, theoTen → null = không nút)', !h.loi && v && v.theoTen('Trà đào HDP1') === null && roi === 0, js(h.loi || v?.ds) + ' · lời hứa rơi: ' + roi);
    }
    const pha = await dungMan('pages/Kho/PhaChe.jsx');
    if (pha) {
      // PHA-CHE-GON-1: Pha chế không còn NutCachPha trên thẻ — nút "Công thức & cách pha" mở HopCachPha; món lấy theo id (7 có bước, 8 không → buoc rỗng)
      const traPhaChe = (u) => (u.startsWith('/kho/pha-che') ? { ...PHA_CHE, mon: PHA_CHE.mon.map((m) => ({ ...m, dinh_muc: 5, can_lam: 1 })) } : traCachPha(u));
      const man = await pha({ moPhieu() {} }, traPhaChe);
      const hopCua = (thuTu) => {   // hai thẻ cùng cần làm 1 → thứ tự màn = thứ tự máy chủ trả (món 7 rồi món 8)
        const nutHop = man.tim((e) => e.type === 'button' && chuCua(e.props.children).trim() === 'Công thức & cách pha')[thuTu];
        if (nutHop) nutHop.props.onClick({ stopPropagation() {} });
        return man.tim((e) => typeof e.type === 'function' && e.type.name === 'HopCachPha')[0]?.props.mon;
      };
      const h7 = hopCua(0);
      k('A2p Kho › Pha chế: bấm "Công thức & cách pha" ở thẻ món 7 → hộp lấy ĐÚNG món theo id (3 bước)', h7?.id === 7 && h7.buoc.length === 3, js(h7));
      man.tim((e) => typeof e.type === 'function' && e.type.name === 'HopCachPha')[0]?.props.dong();
      const h8 = hopCua(1);
      k('A2p2 Kho › Pha chế: món 8 chưa có cách pha → vẫn mở hộp, mon.buoc rỗng (hộp ghi "Chưa có cách pha")', h8 && h8.buoc.length === 0, js(h8));
    }
    // bấm nút → mở hộp (hành vi click, không chỉ vẽ tĩnh)
    const hookMan = await dungMan('components/useCachPha.js', 'useCachPha');
    if (hookMan) {
      soLanTai = 0;
      const h = await hookMan({}, traCachPha);
      h.val(); h.val(); h.val();
      const v = h.val();
      k('A2z1 hook: theoId / theoTen trả đúng món sau khi tải, món lạ → null', v.theoId(7)?.id === 7 && v.theoId('7')?.id === 7 && v.theoId(8) === null && v.theoTen('Trà đào HDP1')?.id === 7 && v.theoTen('khác') === null, js([v.theoId(7)?.id, v.theoId(8), v.theoTen('khác')]));
      k('A2z2 hook: vẽ lại nhiều lần KHÔNG tải lại (deps []) — đúng 1 lần gọi máy chủ', soLanTai === 1, String(soLanTai));
      const cham = await hookMan({}, (u) => new Promise((ok) => setTimeout(() => ok(traCachPha(u)), 40)));
      cham.huy();
      await new Promise((ok) => setTimeout(ok, 80));
      k('A2z3 hook: gỡ màn TRƯỚC khi tải xong → không setState sau khi gỡ (không rò)', cham.setSauHuy() === 0, String(cham.setSauHuy()));
    }
    const nutMan = await dungMan('components/CachPha.jsx', 'NutCachPha');
    if (nutMan) {
      const m = await nutMan({ mon: MON }, () => ({}));
      const nutBam = () => m.tim((e) => e.type === 'button' && chuCua(e.props.children).trim() === 'Cách pha')[0];
      let chan = 0;
      k('A2t chưa bấm → chưa có hộp', m.tim(m.laCon('HopCachPha')).length === 0);
      nutBam()?.props.onClick({ stopPropagation: () => { chan++; } });
      const hop = m.tim(m.laCon('HopCachPha'));
      k('A2u bấm nút → mở ĐÚNG món đó, và không để cú bấm lan lên khung cha (stopPropagation)', hop.length === 1 && hop[0].props.mon?.id === 7 && chan === 1, js({ hop: hop.length, chan }));
      hop[0]?.props.dong();
      k('A2v hộp gọi dong() → đóng', m.tim(m.laCon('HopCachPha')).length === 0);
    }
    const hopMan = await dungMan('components/CachPha.jsx', 'HopCachPha');
    if (hopMan) {
      let dong = 0, chan = 0;
      const h = await hopMan({ mon: MON, dong: () => { dong++; } }, () => ({}));
      const phu = h.tim((e) => e.props.className === 'modal-overlay')[0], khung = h.tim((e) => e.props.className === 'modal')[0];
      khung?.props.onClick?.({ stopPropagation: () => { chan++; } });
      k('A2w bấm TRONG hộp → không đóng, không lan lên khung cha', dong === 0 && chan === 1, js({ dong, chan }));
      phu?.props.onClick?.({ stopPropagation: () => { chan++; } });
      k('A2x bấm nền hộp → đóng hộp VÀ không lan lên khung chọn món bên dưới', dong === 1 && chan === 2, js({ dong, chan }));
      k('A2y hộp là hộp thoại: role + aria-modal', khung?.props.role === 'dialog' && khung?.props['aria-modal'] === 'true');
    }
  });

  muc('A1 · màn sửa món (Kho › Món & công thức)');
  await chay('man sua', async () => {
    let KM = null;
    try { KM = await dungThat(`import KhoiCachPha from ${js(path.join(CLIENT, 'pages', 'Kho', 'KhoiCachPha.jsx'))}; import * as chung from ${js(path.join(CLIENT, 'pages', 'Kho', 'chung.js'))}; export { KhoiCachPha, chung }; ${veTinh}`); }
    catch (e) { k('A1z dựng KhoiCachPha.jsx + chung.js', false, String(e.message).split('\n')[0]); }
    if (KM) {
      const dl = { san_pham: [], nhom_mon: [{ ma: 'tea', ten: 'Trà', co_dinh: false }], don_vi_ban: ['ly'] };
      const sp = { id: 1, name: 'x', category: 'tea', price: 1, unit: 'ly', is_active: 1, kieu: 'pha_tai_cho', cong_thuc: [], ghi_chu_nhanh: [], topping_cho_mon: [], cach_pha: ['A', 'B'] };
      k('A1z1 ô của màn sửa: cach_pha = các bước nối bằng xuống dòng', KM.chung.oCua(sp, dl).cach_pha === 'A\nB', js(KM.chung.oCua(sp, dl).cach_pha));
      k('A1z2 món cũ chưa có cách pha → ô trống, món mới → ô trống', KM.chung.oCua({ ...sp, cach_pha: undefined }, dl).cach_pha === '' && KM.chung.oCua(null, dl).cach_pha === '');
      k('A1z3 buocCuaO: tách dòng, bỏ khoảng trắng, bỏ dòng trống', js(KM.chung.buocCuaO?.('  A \n\n B\r\n   \nC')) === js(['A', 'B', 'C']), js(KM.chung.buocCuaO?.('  A \n\n B\r\n   \nC')));
      const gh = { buoc_toi_da: 20, dai_toi_da: 200 };
      const h2 = KM.ve(KM.KhoiCachPha, { f: { cach_pha: 'A\nB' }, doi() {}, gioiHan: gh });
      k('A1z4 ô nhập "Cách pha" (textarea) hiện giá trị + đếm "2/20 bước"', /<textarea[^>]*>A\nB<\/textarea>/.test(h2) && /2\/20/.test(h2), h2.slice(0, 300));
      const h21 = KM.ve(KM.KhoiCachPha, { f: { cach_pha: Array.from({ length: 21 }, (_, i) => `b${i}`).join('\n') }, doi() {}, gioiHan: gh });
      const h20 = KM.ve(KM.KhoiCachPha, { f: { cach_pha: Array.from({ length: 20 }, (_, i) => `b${i}`).join('\n') }, doi() {}, gioiHan: gh });
      k('A1z5 đếm bước: 20 bước chưa cảnh báo, 21 bước báo đỏ (ngay dưới / ngay trên)', /20\/20/.test(h20) && !/kho-thieu/.test(h20) && /21\/20/.test(h21) && /kho-thieu/.test(h21), js({ h20: /kho-thieu/.test(h20), h21: /kho-thieu/.test(h21) }));
    }
    const sanPham = doc(path.join(CLIENT, 'pages', 'Kho', 'SanPham.jsx'));
    k('A1z6 SanPham.jsx: ô cách pha vẽ ngay dưới công thức, CHỈ gửi khi đã đổi (K5: dữ liệu cũ không chặn lần lưu khác)',
      /<KhoiCongThuc[\s\S]*?\/>\s*<KhoiCachPha/.test(sanPham) && /if \(khac\('cach_pha'\)\) b\.cach_pha = buocCuaO\(f\.cach_pha\)/.test(sanPham) && !/PHAN_CONG_THUC = \[[^\]]*cach_pha/.test(sanPham));
    const monJs = doc(path.join(MAY_CHU, 'kho', 'mon.js'));
    k('A1z7 máy chủ: cach_pha KHÔNG nằm trong PHAN_CONG_THUC (không thêm quyền chủ-quán-only)', /PHAN_CONG_THUC = \[[^\]]*\]/.test(monJs) && !/PHAN_CONG_THUC = \[[^\]]*cach_pha/.test(monJs));
  });

  muc('Bộ kiểm');
  k('F1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_HUONGDANPHA1\.js'\)/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));

  sv.close();
  console.log(`\n  ${dat + hong} ca · ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
