#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ANH-O-2 — ảnh cho 5 nhóm đặc biệt (Bán chạy · Mới · Hot · Đặc biệt · Nhiều ưu đãi nhất) ở Menu App + hai nút "Nhãn món" / "Nhu cầu món" ở Cài đặt
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (O_CO_DINH mới 3 mã; chưa ô ảnh ở Nhãn món; chưa hai thẻ nhanMon / nhuCau). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho:  node cong_cu/thu_ANHO2.js [--may-chu <thư mục server>]   (viec/ANH-O-2/dot_bien.py dùng --may-chu; giao diện đọc <may-chu>/../client/src, hợp đồng <may-chu>/../)
 *  Cách kiểm (nói thẳng): máy chủ = database.js thật + libsql thật trên file kho TẠM (khuôn thu_ANHAPP1.js); giao diện = NhanMon.jsx / AppKhachHang.jsx dựng thật bằng esbuild
 *  với bộ hook tối giản (KHÔNG trình duyệt, KHÔNG điện thoại thật — chủ quán thử tay); menu.js / theCaiDat.js nạp THẬT; Settings.jsx + dist đọc nguồn.
 *  Số mong đợi (mã → số lưu 4..8, tên khoá, chữ nút) viết TAY ở đây — không đọc lại từ code đang thử.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const BAN = path.join(MAY_CHU, '..');
const CLIENT = path.join(BAN, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_anho2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_anho2_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_anho2_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_anho2';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
const doc = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const js = (x) => JSON.stringify(x);
const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/(^|[ \t;,{}()])\/\/.*$/gm, '$1');   // bỏ chú thích (không đụng "https://")

// ── Số cứng viết TAY (phiếu A1): mã → số lưu; số 1–3 là của ANH-APP-1, KHÔNG đổi ──
const O_CU = { tat_ca: 1, nap: 2, the: 3 };
const O_MOI = { ban_chay: 4, moi: 5, hot: 6, dac_biet: 7, uu_dai: 8 };
const O_TAT_CA = { ...O_CU, ...O_MOI };
const TAT_CA_KHOA = Object.keys(O_TAT_CA).sort();
const nho = (hat) => crypto.createHash('sha256').update(String(hat)).digest();
const dem = (n, hat) => { const b = Buffer.alloc(n); for (let i = 0; i < n; i += 32) nho(hat + ':' + i).copy(b, i); return b; };
const png = (n, hat = 'p') => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), dem(n - 8, hat)]);
const phienBan = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
const DUONG_O = (id, pb) => `/api/pos/products/o/anh/${id}/${pb}`;

// ── Dựng giao diện thật bằng esbuild (khuôn thu_ANHAPP1.js) ──
const esbuild = () => require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
const VO_CHUNG = {
  'utils/api': `const g = (ten) => (...a) => { globalThis.__AT.goi.push([ten, ...a]); return globalThis.__AT.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request'), taiTep: g('taiTep') };
    export const nhuCauApi = { nhan: g('nhuCau.nhan'), luuNhan: g('nhuCau.luuNhan'), xoaNhan: g('nhuCau.xoaNhan') };
    export const anhTheApi = { gui: g('anhThe.gui'), tai: g('anhThe.tai'), xoa: g('anhThe.xoa'), oCoDinh: g('anhThe.oCoDinh') };
    export const ndKhoaApi = { ds: g('ndKhoa.ds'), tao: g('ndKhoa.tao'), thuHoi: g('ndKhoa.thuHoi') };
    export const theViApi = { trangThai: g('theVi.trangThai'), bat: g('theVi.bat') };`,
  '/Kho/anh': 'export const thuNhoAnh = async () => ({ type: "image/webp", size: 10 }); export const ANH_MON = { canh: 1000 };',
  'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__AT.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__AT.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__AT.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "";',
  '/contexts/AuthContext': 'export const useAuth = () => ({ user: globalThis.__AT.user, hasPermission: () => true });',
  'components/LoiO': 'export default () => null;', 'components/HoiPin': 'export default () => null;',
  'pages/CaiDat/ThongBaoKhach': 'export default () => null;', 'pages/CaiDat/NhuCau': 'export default function NhuCau() { return null; }',
  'utils/ngayVN': 'export const hienNgayGio = (s) => String(s);',
  'react-router-dom': 'export const Link = () => null;',
};
async function dung(contents, vo) {
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild().build({
    stdin: { contents, resolveDir: GOC, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
/** Màn dựng với bộ hook tối giản: không bung component con → tìm phần tử theo tên hàm rồi đọc props. */
async function chayMan(tep) {
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id', useCallback: (f) => f,
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { fn(); }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__AT = globalThis.__AT || {};
  globalThis.__AT.R = R;
  const vo = { ...VO_CHUNG, 'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    react: 'module.exports = globalThis.__AT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__AT.R;' };
  const mo = await dung(`export { default } from ${js(tep)};`, vo);
  const cho = () => new Promise((xong) => setTimeout(xong, 20));
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return async (tra, user) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__AT, { goi: [], bao: [], tra, user });
    const ve = () => { H.i = 0; const c = mo.default({}); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); await cho();
    return { cay: ve, duyet, cho, goi: () => globalThis.__AT.goi,
      tim: (f) => duyet(ve(), f), ten: (ten) => duyet(ve(), (e) => typeof e.type === 'function' && e.type.name === ten) };
  };
}
/** Chữ của một cây phần tử (component con không bung). */
const chuCay = (x) => (Array.isArray(x) ? x.map(chuCay).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && x.props ? chuCay(x.props.children) : '');

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/api/pos/products', require(R('products.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tk = { chu: jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' }) };
  for (const [ten, vaiTro] of [['quan_ly', 'manager'], ['nhan_vien', 'staff']]) {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [`thu_anho2_${ten}`, 'x', ten, vaiTro]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [`thu_anho2_${ten}`]);
    tk[ten] = jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
    for (const q of ['manage_settings', 'manage_products', 'manage_promotions', 'sua_mon_gia']) {   // KHÔNG cấp chi_chu_quan — quyền đang thử
      await db.run('DELETE FROM pos_permissions WHERE role = ? AND permission = ?', [vaiTro, q]);
      await db.run('INSERT INTO pos_permissions (role, permission, allowed) VALUES (?, ?, 1)', [vaiTro, q]);
    }
  }
  const goi = async (method, url, o = {}) => {
    const headers = {};
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    if (o.kieu) headers['Content-Type'] = o.kieu;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: o.than });
      const buf = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, buf };
    } finally { noiLai(); }
  };
  const tai = (ma, than, o = {}) => goi('PUT', `/api/pos/products/o/${ma}/anh`, { tk: o.tk === undefined ? tk.chu : o.tk, kieu: 'text/plain', than });
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const soHang = async () => Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_anh_the_them WHERE loai = 'o'")).n);
  const menuKh = async () => (await goi('GET', '/api/kh/menu')).j;
  const ocKh = async () => (await menuKh()).o_co_dinh || {};
  const ocQuay = async () => (await goi('GET', '/api/pos/products/nhom', { tk: tk.nhan_vien })).j.o_co_dinh || {};
  const anhCu = { tat_ca: png(3000, 'cu_tat_ca'), nap: png(3100, 'cu_nap'), the: png(3200, 'cu_the') };
  const anhMoi = Object.fromEntries(Object.keys(O_MOI).map((ma) => [ma, png(3300, `moi_${ma}`)]));
  const dg = (ma, anh) => DUONG_O(O_TAT_CA[ma], phienBan(anh));

  // ═══ [S] Máy chủ ═══
  muc('[S] GET /api/kh/menu + quầy: o_co_dinh đủ 8 khoá; tải ảnh 5 mã mới; mã lạ; quyền');
  await chay('S', async () => {
    const oc0 = await ocKh();
    k('S1 chưa tải gì → o_co_dinh ĐÚNG 8 khoá (3 cũ + ban_chay moi hot dac_biet uu_dai), cả 8 null', js(Object.keys(oc0).sort()) === js(TAT_CA_KHOA) && Object.values(oc0).every((v) => v === null), js(oc0));
    for (const ma of Object.keys(O_CU)) await tai(ma, anhCu[ma]);   // ảnh 3 ô cũ có sẵn (K5)
    const cu0 = js(Object.fromEntries(Object.keys(O_CU).map((ma) => [ma, dg(ma, anhCu[ma])])));
    const rHot = await tai('hot', anhMoi.hot);
    k('S2 chủ quán tải ảnh `hot` → 200, anh = /api/pos/products/o/anh/6/<băm>', la(rHot, 200) && rHot.j.anh === dg('hot', anhMoi.hot), `${moTa(rHot)} ${rHot.j.anh}`);
    const oc1 = await ocKh();
    k('S3 /api/kh/menu: `hot` có đường dẫn, 4 khoá mới còn lại + (không hot) vẫn null', oc1.hot === dg('hot', anhMoi.hot)
      && ['ban_chay', 'moi', 'dac_biet', 'uu_dai'].every((ma) => oc1[ma] === null), js(oc1));
    k('S4 ba khoá cũ KHÔNG đổi (tat_ca / nap / the vẫn đúng ảnh đã tải, số 1 · 2 · 3)', js(Object.fromEntries(Object.keys(O_CU).map((ma) => [ma, oc1[ma]]))) === cu0, js(oc1));
    const g = await goi('GET', dg('hot', anhMoi.hot));
    k('S5 đọc công khai đường dẫn `hot` (không token) → đúng byte', la(g, 200) && g.buf.equals(anhMoi.hot), moTa(g));
    for (const ma of ['ban_chay', 'moi', 'dac_biet', 'uu_dai']) {
      const r = await tai(ma, anhMoi[ma]);
      k(`S6 tải ảnh \`${ma}\` → 200, anh = …/o/anh/${O_MOI[ma]}/<băm> (mỗi mã một số riêng)`, la(r, 200) && r.j.anh === dg(ma, anhMoi[ma]), `${moTa(r)} ${r.j.anh}`);
    }
    const oc2 = await ocKh();
    const duong = Object.fromEntries(Object.keys(O_TAT_CA).map((ma) => [ma, dg(ma, anhCu[ma] || anhMoi[ma])]));
    k('S7 tải đủ 8 → /api/kh/menu mỗi khoá đúng đường dẫn của MÌNH (không chéo mã, 8 số lưu khác nhau)', js(Object.keys(oc2).sort()) === js(TAT_CA_KHOA) && TAT_CA_KHOA.every((ma) => oc2[ma] === duong[ma]) && (await soHang()) === 8, js(oc2));
    const q = await ocQuay();
    k('S8 quầy GET /products/nhom: o_co_dinh CÙNG 8 khoá, CÙNG giá trị với App', js(Object.keys(q).sort()) === js(TAT_CA_KHOA) && js(q) === js(oc2), js(q));
    const xoa = await goi('DELETE', '/api/pos/products/o/uu_dai/anh', { tk: tk.chu });
    const oc3 = await ocKh();
    k('S9 chủ quán xoá ảnh `uu_dai` → 200, chỉ khoá đó về null, 7 khoá còn lại giữ', la(xoa, 200) && oc3.uu_dai === null && TAT_CA_KHOA.filter((ma) => ma !== 'uu_dai').every((ma) => oc3[ma] === duong[ma]), `${moTa(xoa)} ${js(oc3)}`);
    const truoc = await soHang();
    for (const ma of ['abc', 'constructor', '__proto__', 'tat_ca2']) {
      const r = await tai(ma, png(3000, 'la'));
      k(`S10 mã lạ "${ma}" → 404 KHONG_THAY như hôm nay, không ghi dòng nào`, la(r, 404, 'KHONG_THAY') && (await soHang()) === truoc, moTa(r));
    }
    for (const ai of ['quan_ly', 'nhan_vien']) {
      const r = await tai('hot', png(3000, 'trai'), { tk: tk[ai] });
      const rx = await goi('DELETE', '/api/pos/products/o/hot/anh', { tk: tk[ai] });
      k(`S11 ${ai} (đủ manage_*, không chi_chu_quan) tải / xoá ảnh \`hot\` → 403 cả hai, ảnh giữ nguyên`, la(r, 403) && la(rx, 403) && (await ocKh()).hot === duong.hot, `${moTa(r)} · ${moTa(rx)}`);
    }
    const r401 = await tai('hot', png(3000, 'x'), { tk: null });
    k('S12 không token → 401', la(r401, 401), moTa(r401));
    // S13 (soát vòng 1): ẨN nhãn giữ ảnh · XOÁ HẲN nhãn có mã cố định xoá ảnh nhóm của mã đó (không để ảnh mồ côi) · nhãn tự thêm xoá không đụng ảnh nào
    const dsNhan = async () => (await goi('GET', '/api/pos/products/nhan-mon', { tk: tk.chu })).j.nhan || [];
    const luuNhan = (ds) => goi('PUT', '/api/pos/products/nhan-mon', { tk: tk.chu, kieu: 'application/json', than: js({ ds: ds.map(({ id, ten, mau, hien }) => ({ id: id ?? null, ten, mau, hien })) }) });
    const idMa = async (ma) => (await dsNhan()).find((x) => x.ma_he_thong === ma)?.id;
    const truocXoa = await ocKh();
    const an = await luuNhan((await dsNhan()).map((x) => (x.ma_he_thong === 'moi' ? { ...x, hien: 0 } : x)));
    k('S13a ẨN nhãn Mới → 200, ảnh `moi` vẫn còn (hiện lại là có lại)', la(an, 200) && (await ocKh()).moi === duong.moi, moTa(an));
    await luuNhan([...(await dsNhan()), { ten: 'Tự thêm', mau: 'do', hien: 1 }]);
    const idTuThem = (await dsNhan()).find((x) => x.ma_he_thong === null && x.ten === 'Tự thêm')?.id;
    const xTu = await goi('DELETE', `/api/pos/products/nhan-mon/${idTuThem}`, { tk: tk.chu });
    k('S13b XOÁ nhãn tự thêm (ma null) → 200, KHÔNG ảnh nào mất (7 khoá có ảnh giữ nguyên)', la(xTu, 200) && js(await ocKh()) === js(truocXoa), `${moTa(xTu)} ${js(await ocKh())}`);
    const idHot = await idMa('hot');
    const xHot = await goi('DELETE', `/api/pos/products/nhan-mon/${idHot}`, { tk: tk.chu });
    const sauXoa = await ocKh();
    k('S13c XOÁ HẲN nhãn Hot → 200, `hot` về null (ảnh bị xoá, bảng không còn dòng); 6 khoá còn lại giữ', la(xHot, 200) && sauXoa.hot === null && (await soHang()) === 6
      && TAT_CA_KHOA.filter((ma) => ma !== 'hot' && ma !== 'uu_dai').every((ma) => sauXoa[ma] === truocXoa[ma]), `${moTa(xHot)} ${js(sauXoa)}`);
  });

  // ═══ [G] Giao diện ═══
  muc('[G] Khối Nhãn món: ô ảnh (OAnhThe loai="o") cho nhãn có mã cố định + dòng "Nhiều ưu đãi nhất" + ô số ngày "Mới"');
  const NHAN = [
    { id: 1, ten: 'Mới', mau: 'vang', thu_tu: 1, hien: 1, so_mon: 2, ma_he_thong: 'moi' }, { id: 2, ten: 'Hot', mau: 'do', thu_tu: 2, hien: 1, so_mon: 0, ma_he_thong: 'hot' },
    { id: 3, ten: 'Bán chạy', mau: 'kem', thu_tu: 3, hien: 1, so_mon: 0, ma_he_thong: 'ban_chay' }, { id: 4, ten: 'Đặc biệt', mau: 'do', thu_tu: 4, hien: 0, so_mon: 0, ma_he_thong: 'dac_biet' },
    { id: 5, ten: 'Mùa đông', mau: 'kem', thu_tu: 5, hien: 1, so_mon: 1, ma_he_thong: null }];
  const traMan = (ocAnh, loiNgay) => async (ten, ...a) => {
    if (ten === 'nhuCau.nhan') return { nhan: NHAN, mau: [{ ma: 'do', ten: 'Đỏ', nen: '#fff', chu: '#000' }, { ma: 'vang', ten: 'Vàng', nen: '#fff', chu: '#000' }, { ma: 'kem', ten: 'Kem', nen: '#fff', chu: '#000' }], toi_da: 2 };
    if (ten === 'anhThe.oCoDinh') { if (ocAnh instanceof Error) throw ocAnh; return ocAnh; }
    if (ten === 'get' && /so_ngay_mon_moi/.test(a[0])) { const e = new Error(loiNgay ? 'máy chủ lỗi' : 'không có'); e.status = loiNgay ? 500 : 404; throw e; }
    if (ten === 'get') { const e = new Error('không có'); e.status = 404; throw e; }
    return {};
  };
  await chay('G', async () => {
    const tepNM = path.join(CLIENT, 'pages', 'CaiDat', 'NhanMon.jsx');
    const M = await (await chayMan(tepNM))(traMan({ ...Object.fromEntries(TAT_CA_KHOA.map((ma) => [ma, null])), hot: '/anh/hot' }), { role: 'owner' });
    await M.cho();
    const dong = M.tim((e) => e.props['data-dong-nhan'] !== undefined);
    const oTrong = (d) => M.duyet(d, (e) => typeof e.type === 'function' && e.type.name === 'OAnhThe');
    const maO = (d) => oTrong(d).map((e) => `${e.props.loai}:${e.props.ma}`);
    k('G1 mỗi nhãn có mã cố định có ĐÚNG MỘT ô OAnhThe loai="o" mang mã của nó (moi · hot · ban_chay · dac_biet)',
      dong.length === 5 && js(dong.slice(0, 4).map(maO)) === js([['o:moi'], ['o:hot'], ['o:ban_chay'], ['o:dac_biet']]), js(dong.map(maO)));
    k('G2 nhãn chủ quán tự thêm (ma: null) KHÔNG có ô ảnh', oTrong(dong[4]).length === 0, js(maO(dong[4])));
    const tatCa = M.ten('OAnhThe');
    k('G3 cả khối có ĐÚNG 5 ô ảnh: 4 nhãn + "uu_dai"; ô uu_dai nằm NGOÀI các dòng nhãn', tatCa.length === 5 && js(tatCa.map((e) => e.props.ma).sort()) === js(['ban_chay', 'dac_biet', 'hot', 'moi', 'uu_dai'])
      && dong.every((d) => !maO(d).includes('o:uu_dai')), js(tatCa.map((e) => e.props.ma)));
    const cu = (ma) => tatCa.find((e) => e.props.ma === ma);
    k('G4 ô nhận ảnh hiện tại từ o_co_dinh (hot có ảnh, moi chưa) và đúng quyền: chủ quán laChu = true, đổi ảnh gọi anhTheApi (api.tai / api.xoa)',
      cu('hot').props.anh === '/anh/hot' && !cu('moi').props.anh && tatCa.every((e) => e.props.laChu === true && typeof e.props.api?.tai === 'function' && typeof e.props.onDoi === 'function'), js(tatCa.map((e) => [e.props.ma, e.props.anh, e.props.laChu])));
    cu('hot').props.onDoi('/anh/hot2');
    cu('moi').props.onDoi('/anh/moi2');
    const sau = (ma) => M.ten('OAnhThe').find((e) => e.props.ma === ma).props.anh;
    k('G5 onDoi cập nhật ĐÚNG ô đó (hot → /anh/hot2, moi → /anh/moi2 — không chéo; ô khác giữ)', sau('hot') === '/anh/hot2' && sau('moi') === '/anh/moi2' && sau('uu_dai') == null && sau('ban_chay') == null,
      js(['hot', 'moi', 'uu_dai', 'ban_chay'].map(sau)));
    const chu = chuCay(M.cay());
    k('G6 có dòng chữ "Ảnh nhóm Nhiều ưu đãi nhất"', chu.includes('Ảnh nhóm Nhiều ưu đãi nhất'), chu.slice(0, 200));
    const nv = await (await chayMan(tepNM))(traMan(Object.fromEntries(TAT_CA_KHOA.map((ma) => [ma, null]))), { role: 'manager' });
    await nv.cho();
    // QUYEN-THEM-1: thẻ mở cho quản lý được trao qt_hoa_don CHỈ để sửa số ngày nhãn "Mới" — danh sách nhãn + ảnh nhóm chỉ chủ quán, ẩn hẳn (luật 5)
    k('G7 người không phải chủ quán → KHÔNG ô ảnh, KHÔNG dòng nhãn; còn ô số ngày nhãn "Mới"', nv.ten('OAnhThe').length === 0
      && nv.tim((e) => e.props['data-viec'] === 'so-ngay').length === 1 && nv.tim((e) => e.props['data-viec'] === 'luu-ds').length === 0,
      js([nv.ten('OAnhThe').length, nv.tim((e) => e.props['data-viec'] === 'so-ngay').length]));
    const o = M.tim((e) => e.props['data-viec'] === 'so-ngay')[0];
    k('G8 ô số ngày "Mới" đứng TRONG khối Nhãn món (mặc định 7 khi chưa cài)', !!o && String(o.props.value) === '7', o ? String(o.props.value) : 'không có ô');
    if (o) {
      o.props.onChange({ target: { value: '10' } });
      await M.tim((e) => e.props['data-viec'] === 'luu-so-ngay')[0].props.onClick();
      const p = M.goi().filter((x) => x[0] === 'put' && x[1] === '/settings');
      k('G9 đổi 10 rồi Lưu → gửi { so_ngay_mon_moi: "10" }', p.length === 1 && p[0][2]?.settings?.so_ngay_mon_moi === '10', js(p));
    }
    k('G14 tên ô ảnh nói rõ nhóm nào (dùng cho tên tệp "Tải ảnh về" + câu báo): hot → "nhóm Hot", uu_dai → "nhóm Nhiều ưu đãi nhất"', cu('hot').props.ten === 'nhóm Hot' && cu('uu_dai').props.ten === 'nhóm Nhiều ưu đãi nhất',
      js(tatCa.map((e) => e.props.ten)));
    const Mt = await (await chayMan(tepNM))(traMan({ hot: null }), { role: 'owner' });
    await Mt.cho();
    k('G12 máy chủ chỉ báo ô `hot` → chỉ MỘT ô ảnh (mã máy chủ không có thì không vẽ nút tải — nút sẽ ra 404)', Mt.ten('OAnhThe').length === 1 && Mt.ten('OAnhThe')[0].props.ma === 'hot', js(Mt.ten('OAnhThe').map((e) => e.props.ma)));
    const Ml = await (await chayMan(tepNM))(traMan(new Error('mất mạng')), { role: 'owner' });
    await Ml.cho();
    k('G13 không tải được ảnh các ô → KHÔNG ô ảnh nào (không vẽ "chưa ảnh" sai), danh sách 5 nhãn vẫn dùng được + có báo lỗi',
      Ml.ten('OAnhThe').length === 0 && Ml.tim((e) => e.props['data-dong-nhan'] !== undefined).length === 5 && Ml.goi().length > 0, js(Ml.ten('OAnhThe').length));
    const Mn = await (await chayMan(tepNM))(traMan({}, true), { role: 'owner' });
    await Mn.cho();
    k('G15 đọc số ngày "Mới" lỗi 500 → KHÔNG vẽ ô (không hiện "7" sai rồi bấm Lưu ghi đè)', Mn.tim((e) => e.props['data-viec'] === 'so-ngay').length === 0);
    const luuBtn = M.tim((e) => e.props['data-viec'] === 'luu-so-ngay')[0];
    o.props.onChange({ target: { value: 'abc' } });
    k('G16 gõ "abc" → nút Lưu số ngày KHOÁ; gõ 10 → mở', M.tim((e) => e.props['data-viec'] === 'luu-so-ngay')[0].props.disabled === true && (o.props.onChange({ target: { value: '10' } }), M.tim((e) => e.props['data-viec'] === 'luu-so-ngay')[0].props.disabled === false) && !!luuBtn);
    const bamXoa = async (i) => { await M.tim((e) => e.props['data-viec'] === 'xoa')[i].props.onClick(); return chuCay(M.cay()); };
    const chuXoaHot = await bamXoa(1);
    k('G17 hỏi xoá nhãn Hot (có ô ảnh nhóm) → câu hỏi nói rõ "Ảnh nhóm đã tải … cũng bị xoá theo" (không mất ảnh mà không báo)', /Xoá nhãn "Hot"/.test(chuXoaHot) && /Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo/.test(chuXoaHot), chuXoaHot.slice(0, 200));
    const chuXoaTuThem = await bamXoa(4);
    k('G17b hỏi xoá nhãn tự thêm (không có ô ảnh) → KHÔNG nhắc ảnh nhóm', /Xoá nhãn "Mùa đông"/.test(chuXoaTuThem) && !/Ảnh nhóm đã tải/.test(chuXoaTuThem), chuXoaTuThem.slice(0, 200));
    const ak = path.join(CLIENT, 'pages', 'CaiDat', 'AppKhachHang.jsx');
    const A = await (await chayMan(ak))(traMan({}), { role: 'owner' });
    await A.cho();
    const nguon = sach(doc(ak));
    k('G10 thẻ App khách hàng KHÔNG còn Nhãn món / Nhu cầu / ô số ngày (mỗi việc MỘT chỗ — đã dời sang hai thẻ riêng)', !/<NhanMon\b/.test(nguon) && !/<NhuCau\b/.test(nguon) && !/so-ngay|so_ngay_mon_moi/.test(nguon)
      && A.tim((e) => e.props['data-viec'] === 'so-ngay').length === 0, `${/<NhanMon\b/.test(nguon)} ${/<NhuCau\b/.test(nguon)}`);
    k('G11 ô ảnh dùng lại đúng thành phần OAnhThe của AnhMon.jsx (không chép code)', /import \{[^}]*\bOAnhThe\b[^}]*\} from '\.\.\/BanHang\/AnhMon'/.test(sach(doc(tepNM))));
  });

  muc('[L] Chữ chỉ đường ghi vào nhật ký Cài đặt (nay nói đúng chỗ sửa)');
  await chay('L', async () => {
    const nhan = sach(doc(path.join(MAY_CHU, 'utils', 'nhanMon.js'))), nc = sach(doc(path.join(MAY_CHU, 'utils', 'nhuCau.js'))), an = sach(doc(path.join(MAY_CHU, 'utils', 'anhThe.js')));
    k('L1 nhật ký Nhãn món ghi "Cài đặt quán › Nhãn món", Nhu cầu ghi "Cài đặt quán › Nhu cầu món" (không còn "› App khách hàng ›")', nhan.includes("LY_DO = 'Cài đặt quán › Nhãn món';") && nc.includes("LY_DO = 'Cài đặt quán › Nhu cầu món';"));
    k('L2 nhật ký ảnh ô cố định không còn nhãn "Kho › Ảnh ô bán hàng" (ảnh nhóm nay tải ở Nhãn món)', !an.includes('Kho › Ảnh ô bán hàng') && an.includes("o: 'Ảnh ô cố định (màn Bán hàng · Nhãn món)'"));
  });

  muc('[N] Hai nút ở Cài đặt › "Cài đặt quán" mở THẲNG đúng khối + tiêu đề trang = chữ nút');
  await chay('N', async () => {
    const MENU = await import(pathToFileURL(path.join(CLIENT, 'pages', 'QuanLy', 'menu.js')).href);
    const THE = await import(pathToFileURL(path.join(CLIENT, 'pages', 'CaiDat', 'theCaiDat.js')).href);
    const CHU_NHAN = 'Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)', CHU_NC = 'Nhu cầu món';
    const chuQuan = () => true;
    const nhom = MENU.luoiQuanLy(chuQuan).find((g) => g.ten === 'Cài đặt quán') || { nut: [] };
    const nhan = nhom.nut.find((n) => n.ten === CHU_NHAN), nc = nhom.nut.find((n) => n.ten === CHU_NC);
    k('N1 nhóm "Cài đặt quán" có nút "Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)" → /settings?the=nhanMon, quyền chủ quán hoặc qt_hoa_don (QUYEN-THEM-1)', !!nhan && nhan.to === '/settings?the=nhanMon' && js(nhan.quyen) === js(['chi_chu_quan', 'qt_hoa_don']), js(nhom.nut.map((n) => n.ten)));
    k('N2 …và nút "Nhu cầu món" → /settings?the=nhuCau, quyền chi_chu_quan', !!nc && nc.to === '/settings?the=nhuCau' && nc.quyen === 'chi_chu_quan');
    const quanLy = (q) => q !== 'chi_chu_quan' && !q.startsWith('qt_');   // quản lý KHÔNG được trao quyền thêm nào
    const ten = MENU.luoiQuanLy(quanLy).flatMap((g) => g.nut.map((n) => n.ten));
    k('N3 người không phải chủ quán (không quyền thêm) KHÔNG thấy hai nút (nhưng vẫn thấy các nút khác)', !ten.includes(CHU_NHAN) && !ten.includes(CHU_NC) && ten.includes('Giao hàng'), js(ten));
    const tenHd = MENU.luoiQuanLy((q) => q !== 'chi_chu_quan' && (!q.startsWith('qt_') || q === 'qt_hoa_don')).flatMap((g) => g.nut.map((n) => n.ten));
    k('N3b quản lý được trao qt_hoa_don THẤY "Nhãn món", vẫn KHÔNG thấy "Nhu cầu món" (QUYEN-THEM-1)', tenHd.includes(CHU_NHAN) && !tenHd.includes(CHU_NC), js(tenHd));
    const ttq = (MENU.luoiQuanLy(chuQuan).find((g) => g.ten === 'Cài đặt quán') || { nut: [] }).nut.find((n) => n.to === '/settings?the=gioHoatDong') || {};
    k('N4 nút Thông tin quán có thêm từ khoá `dang ky kinh doanh`, `ma so thue` (ô tìm nhanh tìm ra nó); từ khoá cũ còn nguyên',
      (ttq.tuKhoa || []).includes('dang ky kinh doanh') && (ttq.tuKhoa || []).includes('ma so thue') && (ttq.tuKhoa || []).includes('ho kinh doanh')
      && ['dang ky kinh doanh', 'ma so thue'].every((q) => MENU.timMuc(q, chuQuan).flatMap((g) => g.nut).some((n) => n.to === '/settings?the=gioHoatDong')), js(ttq.tuKhoa));
    k('N5 theCaiDat: nhanMon + nhuCau là thẻ hợp lệ, nhanMon = chủ quán hoặc qt_hoa_don (QUYEN-THEM-1), nhuCau = chi_chu_quan (thẻ lạ vẫn bị loại)', js(THE.QUYEN_THE.nhanMon) === js(['chi_chu_quan', 'qt_hoa_don']) && THE.QUYEN_THE.nhuCau === 'chi_chu_quan' && THE.laTheCaiDat('nhanMon') && THE.laTheCaiDat('nhuCau') && !THE.laTheCaiDat('khong_co'));
    const st = sach(doc(path.join(CLIENT, 'pages', 'Settings.jsx')));
    k('N6 Settings.jsx: tiêu đề thẻ = chữ nút (TEN_THE.nhanMon / nhuCau)', st.includes(`nhanMon: '${CHU_NHAN}'`) && st.includes(`nhuCau: '${CHU_NC}'`));
    k('N7 Settings.jsx: thẻ nhanMon mở THẲNG <NhanMon />, thẻ nhuCau mở THẲNG <NhuCau /> (nhập từ CaiDat/, không chép code)',
      /tab === 'nhanMon' \? \(\s*<NhanMon \/>/.test(st) && /tab === 'nhuCau' \? \(\s*<NhuCau \/>/.test(st)
      && /import NhanMon from '\.\/CaiDat\/NhanMon'/.test(st) && /import NhuCau from '\.\/CaiDat\/NhuCau'/.test(st));
  });

  muc('[H] Hợp đồng /api/kh + bản dựng quầy (dist)');
  await chay('H', async () => {
    const hd = doc(path.join(BAN, 'HOP_DONG_API_KH.md'));
    const pb = Number((hd.match(/^PHIEN_BAN:\s*(\d+)/m) || [])[1]);
    const moi = Object.keys(O_MOI);
    k('H1 hợp đồng: PHIEN_BAN ≥ 58 + nhật ký có dòng v… ANH-O-2', pb >= 58 && /^- v\d+ · [^\n]*ANH-O-2/m.test(hd), `PHIEN_BAN ${pb}`);
    k('H2 khối máy đọc /menu ghi đủ 5 khoá mới o_co_dinh.* (ban_chay, moi, hot, dac_biet, uu_dai)', moi.every((ma) => hd.includes(`"o_co_dinh.${ma}"`)), moi.filter((ma) => !hd.includes(`"o_co_dinh.${ma}"`)).join(', '));
    k('H3 bảng /menu + ghi chú nói o_co_dinh có 8 khoá (đủ tên 5 khoá mới ở dòng mô tả)', /o_co_dinh \{[^}]*ban_chay[^}]*moi[^}]*hot[^}]*dac_biet[^}]*uu_dai[^}]*\}/.test(hd));
    const dist = path.join(BAN, 'client', 'dist', 'assets');
    const js2 = fs.existsSync(dist) ? fs.readdirSync(dist).filter((f) => f.endsWith('.js')).map((f) => doc(path.join(dist, f))).join('\n') : '';
    k('H4 client/dist đã build lại (quầy chạy bản mới): có chữ "Ảnh nhóm Nhiều ưu đãi nhất" và tên nút "Nhu cầu món"', js2.includes('Ảnh nhóm Nhiều ưu đãi nhất') && js2.includes('Nhu cầu món'), `${js2.length} byte js`);
  });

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
  process.exit(1);
});
