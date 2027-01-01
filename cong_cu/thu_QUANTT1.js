#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ QUAN-TT-1 — hộp "Thông tin quán" (Cài đặt): 6 ô (+ 6 ô pháp lý QUAN-TT-2, mục [H]), tích web / hoá đơn, chữ riêng bill, GET /api/kh/quan (hợp đồng v45/v46), hộp hỏi chưa lưu
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa kiểm ô quán, /quan chưa ẩn theo tích, chưa có ban_do, chưa có hộp, chưa hỏi khi thu gọn).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUANTT1.js [--may-chu <thư mục server của bản sao đột biến>]
 *  (bản sao phải có cả client/src cạnh server/ — bài đọc màn ở <may-chu>/../client/src)
 *
 *  Máy chủ: database.js thật + libsql thật trên kho TẠM (khuôn thu_DANHGIA1.js), chỉ thay ketNoiKho (P8). So HTTP status + `code` (E12).
 *  Trần độ dài: số mong đợi viết TAY (ca đúng trần + trần + 1, K3). Hàm thuần của quầy dựng bằng esbuild. Màn: khuôn chayMan của thu_THONGTINMON1.js
 *  (bộ hook tối giản + api giả ghi lại từng lần gọi; component con không vẽ — đọc props của nó).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quantt1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_quantt1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_quantt1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_quantt1';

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

// Viết TAY theo phiếu A1 / kế hoạch: trường App ↔ khoá pos_settings; trần độ dài (email: trần chung của email khách — hoSoKhach.TOI_DA.EMAIL).
// QUAN-TT-2: + 6 ô pháp lý (chân trang web) — trần viết TAY theo phiếu K1; ma_so_thue kiểm bằng mẫu (MST_SAI), không trần riêng.
const KHOA = { ten: 'store_name', dia_chi: 'store_address', dien_thoai: 'store_phone', zalo: 'store_zalo', email: 'store_email', ban_do: 'store_ban_do',
  ten_ho_kd: 'store_ten_ho_kd', so_dkhkd: 'store_so_dkhkd', ngay_cap_dkhkd: 'store_ngay_cap_dkhkd', noi_cap_dkhkd: 'store_noi_cap_dkhkd',
  ma_so_thue: 'store_ma_so_thue', nguoi_dai_dien: 'store_nguoi_dai_dien' };
const PHAP_LY = ['ten_ho_kd', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd', 'ma_so_thue', 'nguoi_dai_dien'];
const TRAN = { ten: 100, dia_chi: 200, dien_thoai: 50, zalo: 100, ten_ho_kd: 150, so_dkhkd: 50, ngay_cap_dkhkd: 30, noi_cap_dkhkd: 150, nguoi_dai_dien: 100 };
const NHAN_PHAP_LY = { ten_ho_kd: 'Tên hộ kinh doanh', so_dkhkd: 'Số GCN đăng ký hộ kinh doanh', ngay_cap_dkhkd: 'Ngày cấp', noi_cap_dkhkd: 'Nơi cấp',
  ma_so_thue: 'Mã số thuế', nguoi_dai_dien: 'Người đại diện' };
const TRAN_EMAIL = 120, TRAN_BAN_DO = 500;
const LINK_DUNG = ['https://maps.app.goo.gl/AbCd1234', 'https://goo.gl/maps/XyZ987', 'https://www.google.com/maps/place/T%E1%BB%A9+Qu%C3%BD',
  'https://google.com/maps?q=21.0,105.8', 'https://maps.google.com/?cid=123456'];
const LINK_SAI = [['http', 'http://maps.app.goo.gl/AbCd'], ['tên miền khác', 'https://evil.vn/maps'], ['google.com không /maps', 'https://www.google.com/search?q=maps'],
  ['goo.gl không /maps', 'https://goo.gl/AbCd'], ['userinfo', 'https://a@maps.app.goo.gl/AbCd'], ['cổng', 'https://maps.app.goo.gl:8443/AbCd'],
  ['đuôi lạ', 'https://maps.app.goo.gl.evil.vn/AbCd'], ['không giao thức', 'maps.app.goo.gl/AbCd'], ['javascript', 'javascript:alert(1)'],
  ['khoảng trắng giữa', 'https://maps.app.goo.gl/Ab Cd'], ['/mapsx', 'https://www.google.com/mapsx/abc'], ['tên miền con khác', 'https://evil.google.com/maps']];

/** Dựng một tệp .js của quầy THẬT thành module (hàm thuần). */
async function dungModul(tep) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.js': 'jsx', '.jsx': 'jsx' } });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

/** Dựng NHIỀU tệp thật trong MỘT gói (chung trạng thái module): noiDung = mã nhập / xuất của gói. */
async function dungGoi(noiDung) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({ stdin: { contents: noiDung, resolveDir: GOC, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent' });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

// ── Màn dựng với bộ hook tối giản (khuôn chayMan thu_THONGTINMON1.js) — api giả ghi lại MỌI lần gọi vào __TT.goi ─────────────────────────────────────
async function chayMan(tep, tenXuat = 'default', them = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__TT = globalThis.__TT || {};
  Object.assign(globalThis.__TT, { R });
  globalThis.window = { addEventListener: (t) => globalThis.__TT.su.push(['them', t]), removeEventListener: (t) => globalThis.__TT.su.push(['go', t]),
    confirm: () => { globalThis.__TT.confirm++; return true; } };
  const apiGia = `const g = (ten) => (...a) => { globalThis.__TT.goi.push([ten, ...a]); return globalThis.__TT.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request') };
    export const nhuCauApi = new Proxy({}, { get: (_, ten) => g('nhuCau.' + String(ten)) });
    export const productsApi = new Proxy({}, { get: (_, ten) => g(String(ten)) });
    export const soNoApi = new Proxy({}, { get: (_, ten) => g('soNo.' + String(ten)) });
    export const giaoHangApi = new Proxy({}, { get: (_, ten) => g('giaoHang.' + String(ten)) });
    export const viecApi = new Proxy({}, { get: (_, ten) => g('viec.' + String(ten)) });`;
  const rong = 'export default function Rong() { return null; }';
  const vo = { 'utils/api': apiGia,
    'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__TT.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__TT.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__TT.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "lỗi"; export const laManBanHang = () => false; export const baoGoc = () => null;',
    'contexts/AuthContext': 'export const useAuth = () => globalThis.__TT.auth;',
    '/ErrorBoundary': rong, '/ThanhTramIn': rong, '/ThanhLoiAhamove': rong, 'logo_TQD_bieu_tuong.png': 'export default "logo.png";',
    '/ThongBao': `${rong}; export const DaiMang = Rong; export const NutChuong = Rong; export const VienBanHang = Rong;`,
    '/DonAppNoi': 'export const useDonApp = () => ({ soMoi: 0 }); export const keuViec = () => {};',
    // chuaLuu THẬT, chỉ đăng ký sẵn hộp chung ghi ra __TT.hoiChung (thay HopHoi của Layout); Layout dựng thật thì tự đăng ký đè (F7)
    'utils/chuaLuu': `export * from ${js(path.join(CLIENT, 'utils', 'chuaLuu.js'))}; import { dangKyHoi } from ${js(path.join(CLIENT, 'utils', 'chuaLuu.js'))};
      dangKyHoi((h) => { globalThis.__TT.hoiChung = h; });`,
    '/ViecNoi': 'export const useViec = () => ({ so: 0, moi: 0, deBiet: [] }); export const DaiViec = () => null;',
    '/shipBao': 'export const suKienShip = () => ({ daBao: [], suKien: [] }); export const docDaBao = () => []; export const ghiDaBao = () => {};',
    'thayDoiKho.js': 'export const datChuaLuu = (id, c) => { globalThis.__TT.so[id] = !!c; }; export const coChuaLuu = () => Object.values(globalThis.__TT.so).some(Boolean);',
    'react-router-dom': 'export const useNavigate = () => (x) => globalThis.__TT.di.push(x); export const useLocation = () => ({ pathname: globalThis.__TT.duong || "/settings", search: globalThis.__TT.tim || "" }); export function NavLink() { return null; } export function Outlet() { return null; }',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    'react-dom': 'export const createPortal = (x) => x;',
    react: 'module.exports = globalThis.__TT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__TT.R;', ...them };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { ${tenXuat} as default } from ${js(tep)};`, resolveDir: GOC, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js', resolveDir: GOC }));   // resolveDir: vỏ chuaLuu nạp file thật theo đường tuyệt đối
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const C = mo.exports.default;
  if (typeof C !== 'function') throw new Error(`${path.basename(tep)} không xuất ${tenXuat}`);
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return async (props, tra, so = {}) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__TT, { goi: [], bao: [], tra, so, di: [], su: [], confirm: 0, hoiChung: null });
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await cho();
    const tim = (f) => duyet(ve(), f);
    const bam = async (e, ev = { target: {}, preventDefault() {}, stopPropagation() {} }) => { await (e.props.onClick || e.props.onChange)(ev); await cho(); };
    const chu = (e) => { const ra = []; const d = (x) => { if (typeof x === 'string' || typeof x === 'number') ra.push(String(x)); else if (Array.isArray(x)) x.forEach(d); else if (x && x.props) d(x.props.children); }; d(e); return ra.join(''); };
    const hop = () => tim((e) => typeof e.type === 'function' && /^HopHoi\d*$/.test(e.type.name))[0]?.props   // HopHoi (props.hoi = null → không vẽ)
      ?? (globalThis.__TT.hoiChung ? { hoi: globalThis.__TT.hoiChung, onO: () => { globalThis.__TT.hoiChung = null; } } : undefined);   // hộp chung (ngoài màn)
    const dongY = async () => { const p = hop(); p?.onO?.(); p?.hoi?.onDongY?.(); await cho(); };   // y như nút đồng ý của HopHoi: đóng hộp rồi làm
    const trong = (cay, f) => duyet(cay, f);   // tìm trong cây con đã tự dựng (vd ruột NoiDungMenu)
    return { tim, trong, bam, chu, ve, hop, dongY, goi: () => globalThis.__TT.goi, bao: () => globalThis.__TT.bao, di: () => globalThis.__TT.di };
  };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const nguoi = async (ten, vaiTro) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro]);
    return jwt.sign({ userId: (await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id }, KHOA_NV, { expiresIn: '1h' });
  };
  const chuQuan = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chuQuan.id }, KHOA_NV, { expiresIn: '1h' });
  const tkQl = await nguoi('thu_ql_quantt1', 'manager');
  const tkNv = await nguoi('thu_nv_quantt1', 'staff');
  await db.run("DELETE FROM pos_permissions WHERE permission = 'manage_settings' AND role IN ('manager', 'staff')");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1), ('staff', 'manage_settings', 0)");

  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()); } catch { /* không JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const put = (settings, tk = tkChu) => goi('PUT', '/pos/settings', { settings }, tk);
  const caiDat = async () => (await goi('GET', '/pos/settings', undefined, tkChu)).j.data || {};
  const quan = () => goi('GET', '/kh/quan');
  const datTho = async (kv) => { for (const [kk, v] of Object.entries(kv)) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [kk, v]); };
  const xoaQuan = () => db.run("DELETE FROM pos_settings WHERE key LIKE 'store_%' AND key != 'store_logo'");
  const coKhoa = async (kk) => !!(await db.queryOne('SELECT key FROM pos_settings WHERE key = ?', [kk]));
  const DU = { store_name: 'Tứ Quý Đường', store_address: 'LK4 - 129 Trương Định', store_phone: '024 2245 5565', store_zalo: '0912345678',
    store_email: 'quan@tuquyduong.com', store_ban_do: 'https://maps.app.goo.gl/AbCd1234', store_ten_ho_kd: 'Hộ kinh doanh Tứ Quý Đường', store_so_dkhkd: '01A8012345',
    store_ngay_cap_dkhkd: '05/03/2024', store_noi_cap_dkhkd: 'Phòng Tài chính – Kế hoạch quận Hoàng Mai', store_ma_so_thue: '0123456789', store_nguoi_dai_dien: 'Nguyễn Văn A' };

  const hd = await dungModul(path.join(CLIENT, 'utils', 'hoaDon.js'));
  let tq = null, cl = null;
  try { tq = await dungModul(path.join(CLIENT, 'utils', 'thongTinQuan.js')); } catch { /* code gốc chưa có → các ca dưới tự đỏ */ }
  try { cl = await dungModul(path.join(CLIENT, 'utils', 'chuaLuu.js')); } catch { /* như trên */ }

  muc('[A] PUT /api/pos/settings — 12 ô Thông tin quán (A1; QUAN-TT-2 K1)');
  await chay('A', async () => {
    await xoaQuan();
    const r1 = await put({ ...DU, store_name: '  Tứ Quý Đường  ' });
    const s1 = await caiDat();
    k('A1 lưu 12 ô → 200; GET /settings đọc lại đúng 12 giá trị (cắt khoảng trắng hai đầu)', la(r1, 200)
      && bang(Object.values(KHOA).map((kk) => s1[kk]), Object.values(DU)), `${mt(r1)} ${js(Object.values(KHOA).map((kk) => s1[kk]))}`);
    for (const [ten, e] of [['không @', 'quan.tuquyduong.com'], ['thiếu tên miền', 'quan@tuquyduong'], ['khoảng trắng', 'quan @tuquyduong.com']]) {
      const r = await put({ store_name: 'Tên MỚI', store_email: e });
      k(`A2 email sai (${ten}) → 400 EMAIL_SAI, không ghi khoá nào (tên quán giữ)`, la(r, 400, 'EMAIL_SAI') && typeof r.j.error === 'string'
        && (await caiDat()).store_name === DU.store_name, mt(r));
    }
    const e120 = 'a'.repeat(TRAN_EMAIL - '@tuquyduong.com'.length) + '@tuquyduong.com';
    k(`A2b email đúng trần ${TRAN_EMAIL} ký tự → 200`, la(await put({ store_email: e120 }), 200) && (await caiDat()).store_email === e120);
    k(`A2b email ${TRAN_EMAIL + 1} ký tự → 400 EMAIL_SAI`, la(await put({ store_email: 'a' + e120 }), 400, 'EMAIL_SAI'));
    k('A2c email trống → 200 (xoá ô được)', la(await put({ store_email: '' }), 200) && (await caiDat()).store_email === '');
    for (const [ten, l] of LINK_SAI) {
      const r = await put({ store_ban_do: l });
      k(`A3 link chỉ đường sai (${ten}) → 400 BAN_DO_SAI`, la(r, 400, 'BAN_DO_SAI'), mt(r));
    }
    for (const l of LINK_DUNG) {
      const r = await put({ store_ban_do: l });
      k(`A3b link đúng ${l} → 200, lưu nguyên`, la(r, 200) && (await caiDat()).store_ban_do === l, mt(r));
    }
    const rHoa = await put({ store_ban_do: 'HTTPS://MAPS.APP.GOO.GL/AbCd' });
    k('A3c link chữ hoa → 200, lưu dạng chuẩn https://maps.app.goo.gl/AbCd', la(rHoa, 200) && (await caiDat()).store_ban_do === 'https://maps.app.goo.gl/AbCd', mt(rHoa));
    const goc500 = 'https://www.google.com/maps/place/';
    const l500 = goc500 + 'a'.repeat(TRAN_BAN_DO - goc500.length);
    k(`A4 link đúng trần ${TRAN_BAN_DO} ký tự → 200`, la(await put({ store_ban_do: l500 }), 200));
    const r501 = await put({ store_ban_do: l500 + 'a' });
    k(`A4 link ${TRAN_BAN_DO + 1} ký tự → 400 QUA_DAI`, la(r501, 400, 'QUA_DAI'), mt(r501));
    for (const [t, n] of Object.entries(TRAN)) {
      const rTran = await put({ [KHOA[t]]: 'á'.repeat(n) });
      const rQua = await put({ [KHOA[t]]: 'á'.repeat(n + 1) });
      k(`A4 ${t}: đúng trần ${n} ký tự → 200; ${n + 1} → 400 QUA_DAI`, la(rTran, 200) && la(rQua, 400, 'QUA_DAI') && (await caiDat())[KHOA[t]] === 'á'.repeat(n), `${mt(rTran)} · ${mt(rQua)}`);
    }
    const rSo = await put({ store_zalo: 123 });
    k('A4b ô quán không phải chữ (số / mảng) → 400 CAI_DAT_KHONG_HOP_LE, không ghi', la(rSo, 400, 'CAI_DAT_KHONG_HOP_LE') && la(await put({ store_zalo: ['x'] }), 400, 'CAI_DAT_KHONG_HOP_LE')
      && !['123', 'x'].includes((await caiDat()).store_zalo), mt(rSo));
    // A4c (soát vòng 1): trần kiểm trên giá trị SẼ LƯU — link có dấu: gõ 134 ký tự, dạng chuẩn %E1%BB%A9… = 934 ký tự > 500
    const lDau = 'https://www.google.com/maps/place/' + 'ứ'.repeat(100);
    const rDau = await put({ store_ban_do: lDau });
    k('A4c link có dấu: gõ 134 ký tự nhưng dạng lưu 934 > 500 → 400 QUA_DAI, không lưu', la(rDau, 400, 'QUA_DAI') && (await caiDat()).store_ban_do !== new URL(lDau).href, mt(rDau));
    const rNgan = await put({ store_ban_do: 'https://www.google.com/maps/place/Tứ+Quý' });
    const daLuu = (await caiDat()).store_ban_do;
    const rLai = await put({ store_ban_do: daLuu, store_phone: '0900000000' });
    k('A4d K5: lưu lại link ĐÃ lưu (dạng chuẩn) kèm sửa SĐT → 200, link giữ nguyên', la(rNgan, 200) && daLuu === 'https://www.google.com/maps/place/T%E1%BB%A9+Qu%C3%BD'
      && la(rLai, 200) && (await caiDat()).store_ban_do === daLuu, `${mt(rNgan)} · ${mt(rLai)}`);
    const rTenO = await put({ store_address: 'á'.repeat(201) });
    k('A4e lời lỗi QUA_DAI nói đúng ô: "Địa chỉ quán tối đa 200 ký tự"', la(rTenO, 400, 'QUA_DAI') && rTenO.j?.error === 'Địa chỉ quán tối đa 200 ký tự', mt(rTenO));
    await put(DU);
    const rNv = await put({ store_name: 'Nhân viên đổi' }, tkNv);
    k('A5 nhân viên không có quyền "Cài đặt quán" → 403, tên quán không đổi', rNv.status === 403 && (await caiDat()).store_name === DU.store_name, mt(rNv));
    const rQl = await put({ store_zalo: '0987654321' }, tkQl);
    k('A5b K5: quản lý có quyền "Cài đặt quán" → 200, lưu được', la(rQl, 200) && (await caiDat()).store_zalo === '0987654321', mt(rQl));
    for (const [ten, than] of [['cờ web "2"', { store_web_an_ten: '2' }], ['cờ web trường lạ', { store_web_an_la: '1' }], ['cờ web rỗng', { store_web_an_zalo: '' }], ['cờ web tên kế thừa toString', { store_web_an_toString: '1' }]]) {
      const r = await put({ store_name: 'Tên MỚI', ...than });
      k(`A6 ${ten} → 400 CAI_DAT_KHONG_HOP_LE, không ghi khoá nào`, la(r, 400, 'CAI_DAT_KHONG_HOP_LE') && (await caiDat()).store_name === DU.store_name, mt(r));
    }
    k('A6b cờ web "0" / "1" → 200', la(await put({ store_web_an_ten: '0', store_web_an_email: '1' }), 200));
    k('A7 K5: PUT khoá khác (không đụng ô quán) vẫn như cũ → 200', la(await put({ invoice_so_to: '1' }), 200) && (await caiDat()).invoice_so_to === '1');
  });

  muc('[B] GET /api/kh/quan — ẩn theo tích, ban_do (A2, A4)');
  await chay('B', async () => {
    await xoaQuan();
    await datTho(DU);
    const q1 = await quan();
    k('B1 chưa cài cờ web nào → mọi ô có giá trị đều HIỆN (12 trường đúng giá trị)', la(q1, 200) && bang(Object.keys(KHOA).map((t) => q1.j[t]), Object.values(DU)), js(q1.j));
    k('B5 đúng 14 khoá: 12 trường (gồm ban_do + 6 ô pháp lý) + ma_bill (LAM-TRON-1b) + success', bang(Object.keys(q1.j).sort(), ['ban_do', 'dia_chi', 'dien_thoai', 'email', 'ma_bill', 'ma_so_thue', 'ngay_cap_dkhkd',
      'nguoi_dai_dien', 'noi_cap_dkhkd', 'so_dkhkd', 'success', 'ten', 'ten_ho_kd', 'zalo']), js(Object.keys(q1.j)));
    for (const t of Object.keys(KHOA)) {
      await datTho({ [`store_web_an_${t}`]: '1' });
      const q = (await quan()).j;
      k(`B2 bỏ tích "Hiện trên web" ô ${t} (cờ '1') → ${t} null, ô khác vẫn hiện`, q[t] === null && Object.keys(KHOA).filter((x) => x !== t).every((x) => q[x] === DU[KHOA[x]]), js(q));
      await datTho({ [`store_web_an_${t}`]: '0' });
      k(`B3 tích lại (cờ '0') → ${t} hiện`, (await quan()).j[t] === DU[KHOA[t]]);
    }
    await datTho({ store_zalo: '   ', store_email: '' });
    await db.run("DELETE FROM pos_settings WHERE key = 'store_ban_do'");
    const q4 = (await quan()).j;
    k('B4 trống / chỉ khoảng trắng / chưa có → null (dù tích hiện)', q4.zalo === null && q4.email === null && q4.ban_do === null && q4.ten === DU.store_name, js(q4));
    await db.run(`DELETE FROM pos_settings WHERE key IN (${PHAP_LY.map(() => '?').join(', ')})`, PHAP_LY.map((t) => KHOA[t]));
    const q4b = (await quan()).j;
    k('B4b QUAN-TT-2 K2: 6 ô pháp lý chưa nhập (dữ liệu cũ) → có mặt, đều null; tên quán vẫn hiện', PHAP_LY.every((t) => t in q4b && q4b[t] === null) && q4b.ten === DU.store_name, js(q4b));
  });

  muc('[H] QUAN-TT-2 — 6 ô pháp lý (K1, K2, K4)');
  await chay('H', async () => {
    await xoaQuan();
    await datTho(DU);
    const phapLy = (s) => PHAP_LY.map((t) => s[KHOA[t]]);
    const moi = { store_ten_ho_kd: '  Hộ kinh doanh Tứ Quý Đường  ', store_so_dkhkd: ' 01A8099999 ', store_ngay_cap_dkhkd: 'ngày 5 tháng 3 năm 2024',
      store_noi_cap_dkhkd: 'UBND quận Hoàng Mai', store_ma_so_thue: ' 012345678901 ', store_nguoi_dai_dien: 'Trần Thị B' };
    const r1 = await put(moi);
    k('H1 lưu 6 ô pháp lý → 200; GET /settings đọc lại đủ 6 (cắt khoảng trắng hai đầu)', la(r1, 200) && bang(phapLy(await caiDat()),
      ['Hộ kinh doanh Tứ Quý Đường', '01A8099999', 'ngày 5 tháng 3 năm 2024', 'UBND quận Hoàng Mai', '012345678901', 'Trần Thị B']), `${mt(r1)} ${js(phapLy(await caiDat()))}`);
    for (const [ten, mst, luu] of [['10 số', '0123456789', '0123456789'], ['12 số (định danh cá nhân)', '001088012345', '001088012345'],
      ['chi nhánh 0123456789-001', '0123456789-001', '0123456789-001'], ['khoảng trắng hai đầu', '  0109876543  ', '0109876543']]) {
      const r = await put({ store_ma_so_thue: mst });
      k(`H2 MST ${ten} → 200, lưu "${luu}"`, la(r, 200) && (await caiDat()).store_ma_so_thue === luu, mt(r));
    }
    await put(DU);   // H1 đã đổi người đại diện — về DU để H3 so "giữ nguyên" với DU
    for (const [ten, mst] of [['9 số', '012345678'], ['11 số', '01234567890'], ['13 số liền', '0123456789001'], ['chữ', 'abcdefghij'], ['10 số lẫn chữ', '01234567a9'],
      ['chi nhánh 2 số', '0123456789-01'], ['chi nhánh 4 số', '0123456789-0011'], ['12 số + chi nhánh', '012345678901-001'], ['khoảng trắng giữa', '0123 456 789']]) {
      const r = await put({ store_name: 'Tên MỚI', store_nguoi_dai_dien: 'Người MỚI', store_ma_so_thue: mst });
      const s = await caiDat();
      k(`H3 MST ${ten} → 400 MST_SAI, không ghi khoá nào (tên quán, người đại diện, MST giữ)`, la(r, 400, 'MST_SAI') && typeof r.j.error === 'string'
        && s.store_name === DU.store_name && s.store_nguoi_dai_dien === DU.store_nguoi_dai_dien && s.store_ma_so_thue === '0123456789', mt(r));
    }
    for (const t of PHAP_LY.filter((x) => x !== 'ma_so_thue')) {
      const r = await put({ [KHOA[t]]: 'á'.repeat(TRAN[t] + 1) });
      k(`H4 ${t}: quá trần → lời lỗi nói đúng ô "${NHAN_PHAP_LY[t]} tối đa ${TRAN[t]} ký tự"`, la(r, 400, 'QUA_DAI') && r.j.error === `${NHAN_PHAP_LY[t]} tối đa ${TRAN[t]} ký tự`, `${mt(r)} ${r.j.error}`);
    }
    const r5 = await put(Object.fromEntries(PHAP_LY.map((t) => [KHOA[t], ''])));
    k('H5 ô trống được lưu (xoá) — cả 6 ô, kể cả MST → 200, đọc lại ""', la(r5, 200) && phapLy(await caiDat()).every((x) => x === ''), mt(r5));
    await put(DU);
    const r6 = await put({ store_web_an_ma_so_thue: '1' });
    const q6 = (await quan()).j;
    k('H6 PUT thật bỏ tích web ô MST (cờ "1") → 200; /quan ma_so_thue null, ô pháp lý khác vẫn hiện', la(r6, 200) && q6.ma_so_thue === null && q6.nguoi_dai_dien === DU.store_nguoi_dai_dien, `${mt(r6)} ${js(q6)}`);
    await put({ store_web_an_ma_so_thue: '0' });
    k('H6b tích lại (cờ "0") → /quan ma_so_thue hiện', (await quan()).j.ma_so_thue === DU.store_ma_so_thue);
    await db.run(`DELETE FROM pos_settings WHERE key IN (${PHAP_LY.map(() => '?').join(', ')})`, PHAP_LY.map((t) => KHOA[t]));
    const than7 = tq?.thanLuuQuan?.(tq.napQuan(await caiDat())) || {};
    const r7 = await put(than7);
    k('H7 K5 dữ liệu cũ (chưa có 6 khoá pháp lý): nạp hộp → Lưu nguyên (gửi "" cho 6 ô, MST "") → 200', la(r7, 200) && PHAP_LY.every((t) => than7[KHOA[t]] === ''), `${mt(r7)} ${js(phapLy(than7))}`);
  });

  muc('[C] Tích "In trên hoá đơn" = cờ ẩn của bill (A2)');
  await chay('C', async () => {
    await xoaQuan();
    await datTho(DU);
    await db.run("DELETE FROM pos_settings WHERE key LIKE 'invoice_an_%' OR key LIKE 'invoice_chu_%'");
    const s0 = await caiDat();
    const v = tq.napQuan(s0);
    k('C0 mặc định (chưa có cờ bill): tích hoá đơn địa chỉ + SĐT bật; bill in "địa chỉ · SĐT"', v.hd?.dia_chi === true
      && hd.docChu(s0).chu.dia_chi === 'LK4 - 129 Trương Định · 024 2245 5565' && hd.docChu(s0).an.dia_chi === false, js(v.hd));
    const than = tq.thanLuuQuan({ ...v, hd: { ...v.hd, dia_chi: false } });
    k('C1 bỏ tích → thân lưu ghi ĐÚNG cờ bill invoice_an_dia_chi (không cờ thứ hai)', than.invoice_an_dia_chi === 'true'
      && !Object.keys(than).some((kk) => /^invoice_/.test(kk) && kk !== 'invoice_an_dia_chi'), js(than));
    const rAn = await put(than);
    const sAn = await caiDat();
    k('C1b PUT thân đó (máy chủ thật) → docChu thấy dòng địa chỉ ẨN; tên quán vẫn in', la(rAn, 200) && hd.docChu(sAn).an.dia_chi === true && hd.docChu(sAn).an.ten_quan === false
      && hd.docChu(sAn).chu.ten_quan === DU.store_name, mt(rAn));
    const vAn = tq.napQuan(sAn);
    k('C1c nạp lại → tích hoá đơn địa chỉ TẮT', vAn.hd?.dia_chi === false);
    await put(tq.thanLuuQuan({ ...vAn, hd: { ...vAn.hd, dia_chi: true } }));
    k('C1d tích lại → invoice_an_dia_chi "false", docChu hiện dòng địa chỉ', (await caiDat()).invoice_an_dia_chi === 'false' && hd.docChu(await caiDat()).an.dia_chi === false);
    k('C2 thân lưu không có invoice_an_ten_quan (tên quán không ẩn được)', !('invoice_an_ten_quan' in than));
    const rTen = await put({ invoice_an_ten_quan: 'true' });
    k('C2b PUT invoice_an_ten_quan → 400 KHOA_KHONG_AN_DUOC; docChu vẫn in tên dù cờ ghi ẩn', la(rTen, 400, 'KHOA_KHONG_AN_DUOC')
      && hd.docChu({ ...DU, invoice_an_ten_quan: 'true' }).an.ten_quan === false, mt(rTen));
    const dsHd = (tq.O_QUAN || []).map((o) => [o.truong, o.hoaDon || null]);
    k('C3 danh sách ô: Tên → ten_quan · Địa chỉ + SĐT → dia_chi (chung một dòng bill) · Zalo / Email / Link / 6 ô pháp lý không in', bang(dsHd,
      [['ten', 'ten_quan'], ['dia_chi', 'dia_chi'], ['dien_thoai', 'dia_chi'], ['zalo', null], ['email', null], ['ban_do', null], ...PHAP_LY.map((t) => [t, null])]), js(dsHd));
  });

  muc('[D] Chữ riêng của bill → "Dùng theo Thông tin quán" (A3)');
  await chay('D', async () => {
    const rieng = (s) => tq.chuRiengHoaDon(s);
    k('D1 không khoá chữ riêng → không dòng vàng', bang(rieng({ ...DU }), []));
    k('D1b chữ riêng TRÙNG chữ tự động → không dòng vàng', bang(rieng({ ...DU, invoice_chu_ten_quan: DU.store_name, invoice_chu_dia_chi: 'LK4 - 129 Trương Định · 024 2245 5565' }), []));
    k('D1c chữ riêng khác → đúng khoá + đúng chữ bill đang in', bang(rieng({ ...DU, invoice_chu_dia_chi: 'Số 5 Ngõ Cũ' }), [{ khoa: 'invoice_chu_dia_chi', chu: 'Số 5 Ngõ Cũ' }]),
      js(rieng({ ...DU, invoice_chu_dia_chi: 'Số 5 Ngõ Cũ' })));
    k('D1d tên riêng rỗng → bill in chữ mặc định «TỨ QUÝ ĐƯỜNG» ≠ tên quán → có dòng (theo docChu, không so chuỗi thô)',
      bang(rieng({ ...DU, invoice_chu_ten_quan: '' }), [{ khoa: 'invoice_chu_ten_quan', chu: 'TỨ QUÝ ĐƯỜNG' }]), js(rieng({ ...DU, invoice_chu_ten_quan: '' })));
    k('D1e hộp đang sửa tên khác chữ riêng cũ (trùng tên cũ) → có dòng', bang(rieng({ ...DU, store_name: 'Tên Mới', invoice_chu_ten_quan: DU.store_name }),
      [{ khoa: 'invoice_chu_ten_quan', chu: DU.store_name }]));
    await datTho({ invoice_chu_ten_quan: 'Quán Cũ', invoice_chu_dia_chi: 'Số 5 Ngõ Cũ', invoice_chu_cam_on: 'Cảm ơn!' });
    const r = await put({ invoice_chu_dia_chi: null });
    const s = await caiDat();
    k('D2 PUT { invoice_chu_dia_chi: null } → 200, khoá bị XOÁ (không còn dòng), bill về store_* ; chữ riêng tên quán KHÔNG bị đụng', la(r, 200)
      && !(await coKhoa('invoice_chu_dia_chi')) && hd.docChu(s).chu.dia_chi === 'LK4 - 129 Trương Định · 024 2245 5565' && s.invoice_chu_ten_quan === 'Quán Cũ', mt(r));
    await put({ invoice_chu_ten_quan: null });
    k('D2b xoá chữ riêng tên → bill in tên quán', !(await coKhoa('invoice_chu_ten_quan')) && hd.docChu(await caiDat()).chu.ten_quan === DU.store_name);
    await put({ invoice_chu_cam_on: null });
    k('D2c K5: null cho khoá KHÁC (invoice_chu_cam_on) không xoá khoá', await coKhoa('invoice_chu_cam_on'));
    const rNv = await put({ invoice_chu_dia_chi: null }, tkNv);
    k('D2d nhân viên không quyền xoá chữ riêng → 403', rNv.status === 403, mt(rNv));
  });

  muc('[E] Hàm thuần + một nguồn (A4, A5)');
  await chay('E', async () => {
    const tq2 = require(path.join(MAY_CHU, 'utils', 'thongTinQuan.js'));
    k('E0 máy chủ: KHOA_QUAN = 12 trường viết tay', bang(tq2.KHOA_QUAN, KHOA), js(tq2.KHOA_QUAN));
    k('H1 quầy O_QUAN (trường ↔ khoá) = máy chủ KHOA_QUAN; cùng tiền tố cờ web', bang(Object.fromEntries((tq?.O_QUAN || []).map((o) => [o.truong, o.khoa])), tq2.KHOA_QUAN)
      && tq?.TIEN_TO_AN_WEB === 'store_web_an_' && tq2.TIEN_TO_AN_WEB === 'store_web_an_');
    const kh = doc(path.join(MAY_CHU, 'routes', 'kh', 'index.js'));
    k('E1 routes/kh/index.js không còn khoá store_* / zalo: null viết tay — /quan đọc từ utils/thongTinQuan', !/store_(name|address|phone)|zalo:\s*null/.test(kh) && /thongTinQuan/.test(kh));
    const ct = cl?.coThayDoi;
    const goc = { a: 'x', b: [1] };
    k('E2 coThayDoi: không sửa → false', typeof ct === 'function' && ct(goc, { a: 'x', b: [1] }) === false);
    k('E2 coThayDoi: sửa → true', typeof ct === 'function' && ct(goc, { a: 'y', b: [1] }) === true && ct(goc, { a: 'x', b: [1, 2] }) === true);
    k('E2 coThayDoi: lưu xong (gốc = giá trị mới) → false', typeof ct === 'function' && ct({ a: 'y', b: [1] }, { a: 'y', b: [1] }) === false);
    k('E2b coThayDoi: chưa có gốc (đang tải) → false', typeof ct === 'function' && ct(null, { a: 'y' }) === false);
    const h = cl?.hoiBo?.(() => {});
    k('E3 hộp hỏi: "Chưa lưu — bỏ thay đổi?" · nút [Bỏ thay đổi]', h?.tieuDe === 'Chưa lưu — bỏ thay đổi?' && h?.dongY === 'Bỏ thay đổi' && typeof h?.onDongY === 'function', js(h));
    const nguonMc = doc(path.join(MAY_CHU, 'utils', 'thongTinQuan.js'));
    k('E4 trần email: dùng hoSoKhach TOI_DA.EMAIL (một nguồn), không viết số 120', /TOI_DA\.EMAIL/.test(nguonMc) && !/\b120\b/.test(nguonMc));
    k('E6 QUAN-TT-2: mẫu MST của quán là hằng có tên trong thongTinQuan.js (MAU_MST_…), KHÔNG dùng MAU_MST của hồ sơ khách (không nhận 12 số)',
      /^const MAU_MST_\w+ = \//m.test(nguonMc) && !/\bMAU_MST\b/.test(nguonMc));
    let g = null;
    try { g = await dungGoi(`export * from ${js(path.join(CLIENT, 'utils', 'chuaLuu.js'))}; export { datChuaLuu } from ${js(path.join(CLIENT, 'components', 'thayDoiKho.js'))};`); } catch { /* gốc chưa có */ }
    const ghi = () => { const r = { di: 0, hoi: [], chan: 0 }; return { r, di: () => { r.di++; }, dat: (x) => r.hoi.push(x), e: { preventDefault: () => { r.chan++; } } }; };
    const a = ghi();
    g?.diHoacHoi?.(a.di, a.dat);
    k('E5 diHoacHoi: sổ chưa lưu rỗng → đi ngay, không hộp', a.r.di === 1 && a.r.hoi.length === 0, js(a.r));
    g?.datChuaLuu?.('thu', true);
    const b = ghi();
    g?.diHoacHoi?.(b.di, b.dat);
    k('E5b diHoacHoi: còn chưa lưu → hộp "Chưa lưu — bỏ thay đổi?", CHƯA đi', b.r.di === 0 && b.r.hoi.length === 1 && b.r.hoi[0]?.tieuDe === 'Chưa lưu — bỏ thay đổi?', js(b.r));
    b.r.hoi[0]?.onDongY?.();
    k('E5c [Bỏ thay đổi] → đi đúng một lần', b.r.di === 1, js(b.r));
    const c = ghi();
    g?.chanLink?.(c.e, c.di, c.dat);
    k('E5d chanLink (menu): còn chưa lưu → chặn Link (preventDefault) + hộp, CHƯA đi', c.r.chan === 1 && c.r.hoi.length === 1 && c.r.di === 0, js(c.r));
    c.r.hoi[0]?.onDongY?.();
    k('E5e chanLink: [Bỏ thay đổi] → đi đúng một lần', c.r.di === 1, js(c.r));
    g?.datChuaLuu?.('thu', false);
    const d = ghi();
    g?.chanLink?.(d.e, d.di, d.dat);
    k('E5f K5 chanLink: sổ rỗng → để Link tự đi (không chặn, không hộp, không gọi đi lần hai)', typeof g?.chanLink === 'function' && d.r.chan === 0 && d.r.hoi.length === 0 && d.r.di === 0, js(d.r));
    // E5g (soát vòng 2): thẻ thông báo / dải Cần duyệt / Trạm in đi bằng navigate bọc hoiTruoc → hộp DÙNG CHUNG do Layout đăng ký (dangKyHoi)
    const hoiChung = [], diToi = [];
    g?.dangKyHoi?.((x) => hoiChung.push(x));
    const diBoc = g?.hoiTruoc?.((...a) => diToi.push(a));
    g?.datChuaLuu?.('thu', true);
    diBoc?.('/don-app', { replace: true });
    k('E5g hoiTruoc(navigate): còn chưa lưu → hộp dùng chung của Layout, CHƯA đi', diToi.length === 0 && hoiChung.length === 1 && hoiChung[0]?.tieuDe === 'Chưa lưu — bỏ thay đổi?', js([diToi, hoiChung.length]));
    hoiChung[0]?.onDongY?.();
    k('E5h [Bỏ thay đổi] → navigate đúng MỘT lần, đúng đối số', bang(diToi, [['/don-app', { replace: true }]]), js(diToi));
    g?.datChuaLuu?.('thu', false);
    diBoc?.('/viec');
    k('E5i K5 hoiTruoc: sổ rỗng → đi ngay, không hộp', bang(diToi.slice(1), [['/viec']]) && hoiChung.length === 1, js(diToi));
    g?.dangKyHoi?.(null);
  });

  muc('[F] Hộp hỏi chưa lưu — khối "Mô tả hiển thị trên web", nút lui, Cài đặt (A5)');
  await chay('F', async () => {
    const MON = { sx_product_type: 'juice', sx_product_id: 811, name: 'Món thử', code: 'M1', nhu_cau: [], the_chat: [], mo_ta: 'Mát', cong_dung: '', thanh_phan: '', gioi_thieu: '', youtube: '' };
    // F1 ThongTinKhach: form báo có đổi (onDoi) → thu gọn hỏi
    const man = await chayMan(path.join(CLIENT, 'pages', 'Kho', 'ThongTinKhach.jsx'));
    const tra = async (ten) => (ten === 'thongTin' ? MON : {});
    let m = await man({ sp: { id: 7 }, duocSua: true }, tra);
    const nut = () => m.tim((e) => e.type === 'button' && e.props['aria-expanded'] !== undefined)[0];
    const form = () => m.tim((e) => typeof e.type === 'function' && /^FormThongTinMon\d*$/.test(e.type.name))[0];
    await m.bam(nut());
    k('F1 mở khối → form hiện, có onDoi', !!form() && typeof form()?.props.onDoi === 'function');
    await m.bam(nut());
    k('F1b KHÔNG sửa → thu gọn ngay, không hỏi', !form() && !m.hop()?.hoi);
    await m.bam(nut());
    form()?.props.onDoi?.(true); await cho();
    await m.bam(nut());
    const h1 = m.hop()?.hoi;
    k('F1c đã sửa chưa Lưu → thu gọn: hộp "Chưa lưu — bỏ thay đổi?", form VẪN mở', h1?.tieuDe === 'Chưa lưu — bỏ thay đổi?' && h1?.dongY === 'Bỏ thay đổi' && !!form(), js(h1 && h1.tieuDe));
    m.hop()?.onO?.(); await cho();
    k('F1d [Ở lại] → hộp đóng, form còn', !m.hop()?.hoi && !!form());
    await m.bam(nut());
    await m.dongY();
    k('F1e [Bỏ thay đổi] → khối thu gọn, hộp đóng', !form() && !m.hop()?.hoi);
    await m.bam(nut());
    form()?.props.onDoi?.(true); await cho(); form()?.props.onDoi?.(false); await cho();
    await m.bam(nut());
    k('F1f sửa rồi Lưu (form báo hết đổi) → thu gọn không hỏi', !form() && !m.hop()?.hoi);
    // F2 FormThongTinMon: sửa → báo onDoi(true) + ghi sổ chưa lưu; Lưu xong → false
    const manF = await chayMan(path.join(CLIENT, 'components', 'ThongTinMon.jsx'), 'FormThongTinMon');
    const doi = [];
    const traF = async (ten) => (ten === 'nhuCau.doc' ? { nhu_cau: [] } : ten === 'updateThongTin' ? { ...MON, mo_ta: 'Mát lạnh' } : {});
    const f = await manF({ mon: MON, onDoi: (x) => doi.push(x), onXong: () => {} }, traF);
    f.ve();
    k('F2 mở form chưa sửa → không báo đổi, sổ chưa lưu rỗng', !doi.includes(true) && !Object.values(globalThis.__TT.so).some(Boolean), js([doi, globalThis.__TT.so]));
    const oMoTa = () => f.tim((e) => e.type === 'textarea')[0];
    await f.bam(oMoTa(), { target: { value: 'Mát lạnh' } });
    f.ve();
    k('F2b sửa mô tả → onDoi(true) + sổ chưa lưu có mục (đổi tab Kho / lui hỏi theo sổ) + hộp đóng trang của trình duyệt', doi[doi.length - 1] === true
      && Object.values(globalThis.__TT.so).some(Boolean) && globalThis.__TT.su.some(([x, t]) => x === 'them' && t === 'beforeunload'), js([doi, globalThis.__TT.so]));
    await f.bam(f.tim((e) => e.type === 'button' && /Lưu thông tin món/.test(f.chu(e)))[0]);
    f.ve();
    k('F2c Lưu xong → onDoi(false), sổ chưa lưu rỗng', doi[doi.length - 1] === false && !Object.values(globalThis.__TT.so).some(Boolean), js([doi.slice(-2), globalThis.__TT.so]));
    const doi2 = [];
    const f2 = await manF({ mon: { ...MON, the_chat: ['binh_hoa', 'khi_hu'] }, onDoi: (x) => doi2.push(x), onXong: () => {} }, traF);
    const nutTc = (ma) => f2.tim((e) => e.type === 'button' && e.props['data-ma'] === ma)[0];
    await f2.bam(nutTc('binh_hoa')); f2.ve();
    const giua = doi2[doi2.length - 1];
    await f2.bam(nutTc('binh_hoa')); f2.ve();
    k('F2d bỏ tích rồi tích lại một thể chất (thứ tự mã đổi, nội dung y hệt) → hết "chưa lưu", không hỏi oan', giua === true && doi2[doi2.length - 1] === false
      && !Object.values(globalThis.__TT.so).some(Boolean), js([doi2, globalThis.__TT.so]));
    // F3 SanPham: lui đọc sổ chưa lưu (form mô tả nằm ngoài f của món)
    const sp = doc(path.join(CLIENT, 'pages', 'Kho', 'SanPham.jsx'));
    k('F3 Kho › món (KHO-GON-3): mũi tên ở đầu màn là NutLui chung nên hỏi khi sổ chưa lưu có mục — gồm cả món (ThanhLuu kho-mon) lẫn form mô tả; màn món không còn nút lùi riêng bỏ qua sổ', /<ThanhLuu id="kho-mon" coDoi=\{coDoi\}/.test(sp) && !/const lui =/.test(sp) && /<NutLui den=\{cha\.duong\}/.test(doc(path.join(CLIENT, 'pages', 'Kho', 'index.jsx'))));
    // F4 NutLui: sổ có mục → hộp, không đi; [Bỏ thay đổi] → đi; sổ rỗng → đi ngay
    const manL = await chayMan(path.join(CLIENT, 'components', 'NutLui.jsx'));
    const l1 = await manL({ den: '/quan-ly', ten: 'Quản lý' }, async () => ({}), { 'thong-tin-quan': true });
    await l1.bam(l1.tim((e) => e.type === 'button')[0]);
    k('F4 nút ← khi còn thay đổi chưa lưu → hộp chung "Chưa lưu — bỏ thay đổi?", CHƯA đi', l1.hop()?.hoi?.tieuDe === 'Chưa lưu — bỏ thay đổi?' && l1.di().length === 0, js(l1.di()));
    await l1.dongY();
    k('F4b [Bỏ thay đổi] → đi về Quản lý', bang(l1.di(), ['/quan-ly']), js(l1.di()));
    const l2 = await manL({ den: '/quan-ly', ten: 'Quản lý' }, async () => ({}), {});
    await l2.bam(l2.tim((e) => e.type === 'button')[0]);
    k('F4c K5: không có gì chưa lưu → đi ngay, không hộp', bang(l2.di(), ['/quan-ly']) && !l2.hop()?.hoi);
    const st = doc(path.join(CLIENT, 'pages', 'Settings.jsx'));
    const doiThe = st.slice(st.indexOf('const doiThe'), st.indexOf('const moThe'));
    const nutLui = doc(path.join(CLIENT, 'components', 'NutLui.jsx'));
    k('F5 Cài đặt: đổi thẻ khác → diHoacHoi(di) (hộp chung của Layout, E5g thử hành vi), cùng thẻ → di(); không window.confirm; Cài đặt + nút ← không dựng hộp riêng',
      doiThe.length > 0 && !/confirm\(/.test(doiThe) && /^const doiThe = \(t, sau = \(\) => \{\}\) => \{\n\s*const di = \(\) => \{ setTab\(t\); sau\(\); \};\n\s*if \(t !== tab\) diHoacHoi\(di\); else di\(\);\n\s*\};\n/.test(doiThe)
      && !/HopHoi|hoiThe/.test(st) && !/HopHoi|useState/.test(nutLui), doiThe.slice(0, 160));
    // F6 menu chính (Layout): MỌI NavLink (thanh trái + thanh đáy) chặn qua chanLink; Màn khách + Đăng xuất qua diHoacHoi (soát vòng 1 — K4)
    const lay = doc(path.join(CLIENT, 'components', 'Layout.jsx'));
    const soNav = (lay.match(/<NavLink\b/g) || []).length;
    k('F6 Layout: mọi <NavLink> (thanh trái + thanh đáy) gọi chanRoi(e, item.to) — chanRoi = chanLink(e, () => navigate(to), setHoiRoi) trừ đúng đường dẫn đang đứng (F7d)',
      soNav === 2 && (lay.match(/onClick=\{\(e\) => \{ chon\?\.\(\); chanRoi\(e, item\.to\); \}\}/g) || []).length === 1
      && (lay.match(/onClick=\{\(e\) => chanRoi\(e, item\.to\)\}/g) || []).length === 1
      && /const chanRoi = \(e, to\) => to !== location\.pathname \+ location\.search && chanLink\(e, \(\) => navigate\(to\), setHoiRoi\);/.test(lay), `NavLink: ${soNav}`);
    // file → số useNavigate() trần được phép (đi qua diHoacHoi ngay trong file, có bài thử hành vi): Layout F7, NutLui F4, ThongBao (thẻ + viên qua moTheHoi) F8, ViecNoi (dải) F8
    const MIEN = { 'Layout.jsx': 1, 'NutLui.jsx': 1, 'ThongBao.jsx': 2, 'ViecNoi.jsx': 1 };
    const thuMucCp = path.join(CLIENT, 'components');
    const sai = [];
    for (const f of fs.readdirSync(thuMucCp).filter((x) => x.endsWith('.jsx'))) {
      const src = doc(path.join(thuMucCp, f));
      const tran = (src.match(/useNavigate\(\)/g) || []).length - (src.match(/hoiTruoc\(useNavigate\(\)\)/g) || []).length;
      if (tran > (MIEN[f] || 0)) sai.push(`${f}: ${tran} useNavigate() trần`);
      if (MIEN[f] && !/diHoacHoi\(/.test(src)) sai.push(`${f}: miễn mà không qua diHoacHoi`);
      if (/<Link\b/.test(src)) sai.push(`${f}: <Link`);
    }
    k('F6c K4: mọi lối rời màn trong components/*.jsx (chuông, Trạm in…) dùng hoiTruoc(useNavigate()); chỉ Layout / NutLui / ThongBao (thẻ, viên) / ViecNoi (dải) dùng trần, đúng số, qua diHoacHoi', sai.length === 0, sai.join(' ‖ '));
    k('F6b Layout: Màn khách + Đăng xuất hỏi qua diHoacHoi; hộp HopHoi vẽ một lần và đăng ký làm hộp chung (dangKyHoi)', /if \(ma === 'man-khach'\) diHoacHoi\(\(\) => navigate\('\/'/.test(lay)
      && /const dangXuat = \(\) => diHoacHoi\(handleLogout, setHoiRoi\);/.test(lay) && !/dangXuat=\{handleLogout\}/.test(lay)
      && (lay.match(/dangXuat=\{dangXuat\}/g) || []).length === (lay.match(/<NoiDungMenu\b/g) || []).length
      && (lay.match(/<HopHoi hoi=\{hoiRoi\} onO=\{\(\) => setHoiRoi\(null\)\} \/>/g) || []).length === 1
      && /useEffect\(\(\) => \{ dangKyHoi\(setHoiRoi\); return \(\) => dangKyHoi\(null\); \}, \[\]\);/.test(lay));   // hộp chung cho hoiTruoc (E5g thử hành vi)
  });

  muc('[F7] Menu chính (Layout) — bấm thật: hỏi khi còn chưa lưu, đóng ngăn kéo trước khi hỏi, không hỏi oan (A5, soát vòng 2)');
  await chay('F7', async () => {
    const goc = { si: globalThis.setInterval, ci: globalThis.clearInterval };
    globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};   // Layout hỏi máy chủ theo nhịp — trong bài thử không chạy nhịp
    try {
      const manLay = await chayMan(path.join(CLIENT, 'components', 'Layout.jsx'));
      const thoat = [];
      const dung = async (duong, so) => {
        globalThis.__TT.duong = duong;
        globalThis.__TT.auth = { user: { username: 'chu', role: 'owner' }, logout: async () => { thoat.push(1); }, hasPermission: () => true };
        return manLay({}, async () => ({}), so);
      };
      const ruot = (m, coChon) => { const e = m.tim((x) => typeof x.type === 'function' && /^NoiDungMenu\d*$/.test(x.type.name) && !!x.props.chon === coChon)[0]; return e ? e.type(e.props) : null; };
      const nav = (m, cay, to) => m.trong(cay, (x) => typeof x.type === 'function' && /^NavLink\d*$/.test(x.type.name) && x.props.to === to)[0];
      const bamLink = async (m, el) => { const r = { chan: 0 }; await el?.props.onClick?.({ preventDefault: () => { r.chan++; } }); await cho(); return r.chan; };
      // thanh trái (máy tính): còn chưa lưu → chặn + hộp; [Bỏ thay đổi] → đi
      let m = await dung('/settings', { 'thong-tin-quan': true });
      const c1 = await bamLink(m, nav(m, ruot(m, false), '/quan-ly'));
      k('F7a thanh trái: bấm "Quản lý" khi còn chưa lưu → chặn Link + hộp "Chưa lưu — bỏ thay đổi?", CHƯA đi', c1 === 1 && m.hop()?.hoi?.tieuDe === 'Chưa lưu — bỏ thay đổi?' && m.di().length === 0, js([c1, m.di()]));
      await m.dongY();
      k('F7b [Bỏ thay đổi] → đi đúng "/quan-ly", hộp đóng', bang(m.di(), ['/quan-ly']) && !m.hop()?.hoi, js(m.di()));
      // thanh đáy (điện thoại)
      m = await dung('/settings', { 'thong-tin-quan': true });
      const c2 = await bamLink(m, nav(m, m.ve(), '/'));
      k('F7c thanh đáy: bấm "Bán hàng" khi còn chưa lưu → chặn + hộp, CHƯA đi', c2 === 1 && !!m.hop()?.hoi && m.di().length === 0, js([c2, m.di()]));
      // K5: mục của chính màn đang đứng → không hỏi oan (Link cùng đường không dựng lại màn, thay đổi không mất)
      m = await dung('/kho', { 'thong-tin-mon': true });
      const c3 = await bamLink(m, nav(m, ruot(m, false), '/kho'));
      k('F7d K5: đang ở Kho, bấm lại "Kho" → không chặn, không hộp', c3 === 0 && !m.hop()?.hoi && m.di().length === 0, js([c3, m.di()]));
      // KHO-GON-3: màn con của Kho nằm ở ?muc= — bấm "Kho" là rời màn con → phải hỏi
      globalThis.__TT.tim = '?muc=sp&mon=moi';
      m = await dung('/kho', { 'kho-mon': true });
      const c3b = await bamLink(m, nav(m, ruot(m, false), '/kho'));
      k('F7d2 đang sửa món ở Kho (/kho?muc=sp&mon=…), bấm "Kho" khi chưa lưu → chặn + hộp, CHƯA đi', c3b === 1 && !!m.hop()?.hoi && m.di().length === 0, js([c3b, m.di()]));
      await m.dongY();
      k('F7d3 [Bỏ thay đổi] → về trang Kho', bang(m.di(), ['/kho']), js(m.di()));
      globalThis.__TT.tim = '';
      // K5: không có gì chưa lưu → Link tự đi
      m = await dung('/settings', {});
      const c4 = await bamLink(m, nav(m, ruot(m, false), '/quan-ly'));
      k('F7e K5: không có gì chưa lưu → không chặn, không hộp (Link tự đi)', c4 === 0 && !m.hop()?.hoi, js(c4));
      // ngăn kéo điện thoại: Đăng xuất / Màn khách — đóng ngăn kéo TRƯỚC khi hỏi (hộp không bị ngăn kéo che)
      m = await dung('/settings', { 'thong-tin-quan': true });
      await m.bam(m.tim((x) => x.type === 'button' && /bottom-nav-item/.test(x.props.className || '') && /Thêm|Menu/.test(m.chu(x)))[0] || m.tim((x) => x.type === 'button' && /bottom-nav-item/.test(x.props.className || ''))[0]);
      const keo = ruot(m, true);
      const nutThoat = m.trong(keo, (x) => x.type === 'button' && /Đăng xuất/.test(m.chu(x)))[0];
      await m.bam(nutThoat);
      k('F7f ngăn kéo: bấm Đăng xuất khi còn chưa lưu → ngăn kéo ĐÓNG + hộp hỏi, CHƯA đăng xuất', !!keo && !ruot(m, true) && !!m.hop()?.hoi && thoat.length === 0, js([!!keo, !!ruot(m, true), thoat]));
      await m.dongY();
      k('F7g [Bỏ thay đổi] → đăng xuất + về /login', thoat.length === 1 && bang(m.di(), ['/login']), js([thoat, m.di()]));
      m = await dung('/settings', { 'thong-tin-quan': true });
      await m.bam(m.tim((x) => x.type === 'button' && /bottom-nav-item/.test(x.props.className || '') && /Thêm|Menu/.test(m.chu(x)))[0] || m.tim((x) => x.type === 'button' && /bottom-nav-item/.test(x.props.className || ''))[0]);
      await m.bam(m.trong(ruot(m, true), (x) => x.type === 'button' && /Màn khách/.test(m.chu(x)))[0]);
      k('F7h ngăn kéo: Màn khách khi còn chưa lưu → ngăn kéo đóng + hộp, CHƯA đi', !ruot(m, true) && !!m.hop()?.hoi && m.di().length === 0, js(m.di()));
      await m.dongY();
      k('F7i [Bỏ thay đổi] → về Bán hàng "/"', m.di().length === 1 && m.di()[0] === '/', js(m.di()));
    } finally { globalThis.setInterval = goc.si; globalThis.clearInterval = goc.ci; globalThis.__TT.duong = undefined; globalThis.__TT.tim = ''; }
  });

  muc('[F8] Viên thông báo + dải "Cần duyệt" — bấm thật: hỏi TRƯỚC cả bỏ thẻ / đánh dấu đã xem lẫn đi; [Ở lại] không mất gì (A5, soát vòng 3)');
  await chay('F8', async () => {
    const TEN_KHO = ['dangKy', 'laySnapshot', 'bo', 'layThe', 'theHien', 'boThe', 'moToi', 'laManBanHang', 'chonVien', 'coChoVien', 'ganDauVien', 'bamChuongDangHien',
      'layDai', 'dangKyDai', 'bamMoHet', 'chonDai', 'layMang', 'datMang', 'layLichSu', 'danhDauDaXem'];
    const khoGia = TEN_KHO.map((n) => `export const ${n} = () => null;`).join('\n')
      + '\nexport const moThe = (t, d) => { globalThis.__TT.bao.push(["moThe", t.id]); if (t.toi) d(t.toi); };';   // như thongBaoKho.moThe: bỏ thẻ rồi mở chỗ
    const manV = await chayMan(path.join(CLIENT, 'components', 'ThongBao.jsx'), 'Vien',
      { 'thongBaoKho.js': khoGia, 'chuongKeo.js': 'export const docViTri = () => null; export const taoKeo = () => ({}); export const kieuNut = () => ({});' });
    const the = { id: 7, loai: 'app', tieuDe: 'Đơn App mới', toi: '/giao-hang' };
    const dh = (x) => globalThis.__TT.di.push(x);
    const nutV = (m) => m.tim((e) => e.type === 'button' && e.props.className === 'vien-chu')[0];
    const v1 = await manV({ the, them: 0, dieuHuong: dh }, async () => ({}), { 'thong-tin-quan': true });
    await v1.bam(nutV(v1));
    k('F8 viên thông báo khi còn chưa lưu → hộp hỏi chung, thẻ CHƯA bỏ, CHƯA đi', v1.hop()?.hoi?.tieuDe === 'Chưa lưu — bỏ thay đổi?' && v1.bao().length === 0 && v1.di().length === 0,
      js([v1.bao(), v1.di()]));
    v1.hop()?.onO?.();   // [Ở lại]
    k('F8b [Ở lại] → thẻ còn nguyên (không bỏ thẻ), không đi', v1.bao().length === 0 && v1.di().length === 0 && !v1.hop()?.hoi, js([v1.bao(), v1.di()]));
    await v1.bam(nutV(v1));
    await v1.dongY();
    k('F8c [Bỏ thay đổi] → bỏ thẻ rồi mở đúng chỗ, mỗi việc một lần', bang(v1.bao(), [['moThe', 7]]) && bang(v1.di(), ['/giao-hang']), js([v1.bao(), v1.di()]));
    const v2 = await manV({ the, them: 0, dieuHuong: dh }, async () => ({}), {});
    await v2.bam(nutV(v2));
    k('F8d K5: sổ rỗng → bỏ thẻ + mở ngay, không hộp', bang(v2.bao(), [['moThe', 7]]) && bang(v2.di(), ['/giao-hang']) && !v2.hop()?.hoi, js([v2.bao(), v2.di()]));
    const v3 = await manV({ the: { id: 8, loai: 'ship', tieuDe: 'Ship xong' }, them: 0, dieuHuong: dh }, async () => ({}), { 'thong-tin-quan': true });
    await v3.bam(nutV(v3));
    k('F8e K5: thẻ không có chỗ mở → chỉ bỏ thẻ, không hỏi oan dù còn chưa lưu', bang(v3.bao(), [['moThe', 8]]) && v3.di().length === 0 && !v3.hop()?.hoi, js([v3.bao(), v3.di()]));
    const tb = doc(path.join(CLIENT, 'components', 'ThongBao.jsx'));
    k('F8f thẻ góc (TheGoc) + viên đi CÙNG moTheHoi; moThe chỉ được gọi trong moTheHoi (thử hành vi ở F8–F8e)', /const mo = \(t\) => moTheHoi\(t, navigate\);/.test(tb)
      && /onClick=\{\(\) => moTheHoi\(the, dieuHuong\)\}/.test(tb) && (tb.match(/\bmoThe\(/g) || []).length === 2
      && /^const moTheHoi = [^\n]*moThe\([^\n]*moThe\([^\n]*$/m.test(tb));
    const manD = await chayMan(path.join(CLIENT, 'components', 'ViecNoi.jsx'), 'DaiViec');
    const viec = { moi: 2, deBiet: [], xemMoi: () => globalThis.__TT.bao.push(['xemMoi']), anDeBiet: () => {} };
    const nutD = (m) => m.tim((e) => e.type === 'button' && e.props.className === 'dai-viec-cho')[0];
    const d1 = await manD({ viec }, async () => ({}), { 'thong-tin-quan': true });
    await d1.bam(nutD(d1));
    k('F8g dải "Cần duyệt" khi còn chưa lưu → hộp hỏi chung, CHƯA đánh dấu đã xem, CHƯA đi', d1.hop()?.hoi?.tieuDe === 'Chưa lưu — bỏ thay đổi?' && d1.bao().length === 0 && d1.di().length === 0,
      js([d1.bao(), d1.di()]));
    d1.hop()?.onO?.();
    k('F8h [Ở lại] → dải còn (không xemMoi), không đi', !!nutD(d1) && d1.bao().length === 0 && d1.di().length === 0, js([d1.bao(), d1.di()]));
    await d1.bam(nutD(d1));
    await d1.dongY();
    k('F8i [Bỏ thay đổi] → đánh dấu đã xem + mở /viec, mỗi việc một lần', bang(d1.bao(), [['xemMoi']]) && bang(d1.di(), ['/viec']), js([d1.bao(), d1.di()]));
    const d2 = await manD({ viec }, async () => ({}), {});
    await d2.bam(nutD(d2));
    k('F8j K5: sổ rỗng → đánh dấu đã xem + mở /viec ngay, không hộp', bang(d2.bao(), [['xemMoi']]) && bang(d2.di(), ['/viec']) && !d2.hop()?.hoi, js([d2.bao(), d2.di()]));
  });

  muc('[G] Màn hộp "Thông tin quán" (A1–A3)');
  await chay('G', async () => {
    const S = { ...DU, store_web_an_email: '1', invoice_chu_dia_chi: 'Số 5 Ngõ Cũ' };
    const man = await chayMan(path.join(CLIENT, 'pages', 'CaiDat', 'ThongTinQuan.jsx'));
    const tra = async (ten, url, than) => {   // máy chủ giả: PUT ghi vào S, GET trả bản đang có (như máy chủ thật)
      if (ten === 'put' && url === '/settings') Object.assign(S, than.settings);
      return ten === 'get' && url === '/settings' ? { data: { ...S } } : { success: true };
    };
    const m = await man({}, tra);
    const hang = (t) => m.tim((e) => e.props['data-o'] === t)[0];
    const web = (t) => m.tim((e) => e.props['data-web'] === t)[0];
    const hdO = (t) => m.tim((e) => e.props['data-hd'] === t)[0];
    k('G1 đủ 12 dòng theo thứ tự Tên · Địa chỉ · SĐT · Zalo · Email · Link · 6 ô pháp lý', bang(m.tim((e) => e.props['data-o'] !== undefined).map((e) => e.props['data-o']), Object.keys(KHOA)));
    k('G1b nhãn: Tên quán · Địa chỉ quán · Số điện thoại · Zalo · Email · Link chỉ đường Google Maps · 6 nhãn pháp lý', ['Tên quán', 'Địa chỉ quán', 'Số điện thoại', 'Zalo', 'Email',
      'Link chỉ đường Google Maps', ...PHAP_LY.map((t) => NHAN_PHAP_LY[t])].every((n, i) => m.chu(hang(Object.keys(KHOA)[i])).includes(n)));
    k('G1c ô "Hiện trên web" mỗi dòng; Email bỏ tích (cờ "1"), ô khác tích', Object.keys(KHOA).every((t) => web(t)?.props.checked === (t !== 'email')));
    k('G1d Tên: tích hoá đơn BẬT + khoá + chữ "luôn in"', hdO('ten')?.props.checked === true && hdO('ten')?.props.disabled === true && m.chu(hang('ten')).includes('luôn in'));
    const thuTu = m.tim((e) => e.props['data-o'] !== undefined || e.props['data-tieu-de'] !== undefined).map((e) => e.props['data-o'] ?? 'TIEU_DE');
    const tieuDe = m.tim((e) => e.props['data-tieu-de'] === 'phap-ly');
    k('G6 QUAN-TT-2: tiêu đề nhỏ "Thông tin pháp lý (hiện ở chân trang web)" đúng một lần, nằm GIỮA Link chỉ đường và 6 ô pháp lý', tieuDe.length === 1
      && m.chu(tieuDe[0]) === 'Thông tin pháp lý (hiện ở chân trang web)' && bang(thuTu, [...Object.keys(KHOA).filter((t) => !PHAP_LY.includes(t)), 'TIEU_DE', ...PHAP_LY]), js(thuTu));
    k('G1e Zalo / Email / Link / 6 ô pháp lý: cột hoá đơn ghi "—", không ô tích', ['zalo', 'email', 'ban_do', ...PHAP_LY].every((t) => hdO(t)?.type !== 'input' && m.chu(hdO(t)) === '—'));
    k('G1f Địa chỉ + SĐT: tích hoá đơn chung, có chữ "in chung một dòng"', hdO('dia_chi')?.type === 'input' && hdO('dien_thoai')?.type === 'input'
      && m.chu(hang('dia_chi')).concat(m.chu(hang('dien_thoai'))).includes('in chung một dòng'));
    await m.bam(hdO('dien_thoai'));
    k('G1g bỏ tích hoá đơn ở dòng SĐT → dòng Địa chỉ cũng bỏ (một cờ)', hdO('dia_chi')?.props.checked === false && hdO('dien_thoai')?.props.checked === false);
    const vang = m.tim((e) => e.props['data-chu-rieng'] === 'invoice_chu_dia_chi')[0];
    k('G3 bill có chữ riêng địa chỉ khác hộp → dòng vàng «Số 5 Ngõ Cũ» + nút "Dùng theo Thông tin quán"; tên không có dòng', !!vang
      && m.chu(vang).includes('Hoá đơn đang in chữ riêng: «Số 5 Ngõ Cũ»') && m.chu(vang).includes('Dùng theo Thông tin quán')
      && !m.tim((e) => e.props['data-chu-rieng'] === 'invoice_chu_ten_quan').length, vang ? m.chu(vang) : 'không có');
    k('G3b chưa bấm → không tự xoá (không lệnh PUT nào)', !m.goi().some(([t]) => t === 'put'));
    await m.bam(m.tim((e) => e.type === 'button' && /Dùng theo Thông tin quán/.test(m.chu(e)))[0]);
    const putXoa = m.goi().filter(([t]) => t === 'put');
    k('G3c bấm nút → PUT /settings { invoice_chu_dia_chi: null } (đúng một khoá), dòng vàng mất', putXoa.length === 1 && putXoa[0][1] === '/settings'
      && bang(putXoa[0][2], { settings: { invoice_chu_dia_chi: null } }) && !m.tim((e) => e.props['data-chu-rieng'] !== undefined).length, js(putXoa));
    const oTen = m.tim((e) => e.type === 'input' && e.props['aria-label'] === 'Tên quán')[0];
    await m.bam(oTen, { target: { value: 'Tứ Quý Đường 2' } });
    m.ve();
    k('G2 sửa ô → sổ chưa lưu có mục "thong-tin-quan"', globalThis.__TT.so['thong-tin-quan'] === true, js(globalThis.__TT.so));
    await m.bam(web('zalo'));
    m.ve();
    k('G2e bấm tích "Hiện trên web" ở dòng Zalo → ô bỏ tích (ô khác giữ nguyên)', web('zalo')?.props.checked === false && web('ten')?.props.checked === true && web('email')?.props.checked === false);
    await m.bam(m.tim((e) => e.type === 'button' && /^Lưu/.test(m.chu(e).trim()))[0]);
    const putLuu = m.goi().filter(([t]) => t === 'put').slice(1);
    const than = putLuu[0]?.[2]?.settings || {};
    k('G2b Lưu → PUT /settings đúng 25 khoá: 12 store_* + 12 store_web_an_* + invoice_an_dia_chi', putLuu.length === 1 && bang(Object.keys(than).sort(),
      [...Object.values(KHOA), ...Object.keys(KHOA).map((t) => 'store_web_an_' + t), 'invoice_an_dia_chi'].sort()), js(Object.keys(than)));
    k('G2c giá trị gửi: tên mới, email ẩn web "1", ô khác "0", địa chỉ bỏ in "true"', than.store_name === 'Tứ Quý Đường 2' && than.store_web_an_email === '1'
      && than.store_web_an_ten === '0' && than.invoice_an_dia_chi === 'true', js(than));
    k('G2f A2: Lưu gửi store_web_an_zalo "1" — do BẤM tích (dữ liệu nạp vào là hiện)', than.store_web_an_zalo === '1' && DU.store_web_an_zalo === undefined, js(than));
    m.ve();
    const nutLuu = m.tim((e) => e.type === 'button' && /Lưu thông tin quán/.test(m.chu(e)))[0];
    k('G2d A5: Lưu xong (máy chủ trả bản mới) → hết "chưa lưu" (rời đi không hỏi), nút Lưu mờ', globalThis.__TT.so['thong-tin-quan'] === false && nutLuu?.props.disabled === true,
      js([globalThis.__TT.so, nutLuu?.props.disabled]));
    const nguon = doc(path.join(CLIENT, 'pages', 'CaiDat', 'ThongTinQuan.jsx')) + doc(path.join(CLIENT, 'pages', 'Kho', 'ThongTinKhach.jsx')) + doc(path.join(CLIENT, 'components', 'NutLui.jsx'));
    k('G4 hộp mới không dùng window.confirm', nguon.length > 0 && !/confirm\(/.test(nguon) && globalThis.__TT.confirm === 0);
    const st = doc(path.join(CLIENT, 'pages', 'Settings.jsx'));
    k('G5 hộp nằm ở thẻ Giờ mở cửa (quyền manage_settings) của Cài đặt', /tab === 'gioHoatDong' \? \(\s*<>\s*<ThongTinQuan \/>\s*<GioHoatDong \/>/.test(st));
  });

  sv.close();
  ket();
}

function ket() {
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error('BÀI SẬP:', e);
  console.log(`\nTỔNG: ${dat} đạt · ${hong + 1} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
