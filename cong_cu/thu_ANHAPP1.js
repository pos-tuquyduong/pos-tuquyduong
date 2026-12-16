#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ANH-APP-1 — ảnh & thông tin quán từ POS tự sang App KH + ảnh 3 ô cố định / ô Topping ở màn Bán hàng (gộp ANH-O-1)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa loại `o` / `qua`, chưa nhom_ds / o_co_dinh / anh / /quan). Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_ANHAPP1.js [--may-chu <thư mục server>]
 *  (--may-chu: bản sao đột biến của viec/ANH-APP-1/dot_bien.py; giao diện đọc <may-chu>/../client/src)
 *
 *  Khuôn thu_ANHTHE1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8).
 *  Số mong đợi (trần 200 KB, mã ô cố định tat_ca=1 · nap=2 · the=3, đường dẫn, tên bảng) viết TAY ở đây — không đọc lại từ code đang thử.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_anhapp1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_anhapp1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_anhapp1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_anhapp1';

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

const KB = 1024;
const GIOI_HAN = 200 * KB;   // cùng trần ảnh thẻ (ANH-THE-1, chủ quán 07.12 cách 1) — số cứng ở ĐÂY là cố ý
const O_ID = { tat_ca: 1, nap: 2, the: 3 };   // ánh xạ cố định có tên (phiếu A2) — viết tay
const nho = (hat) => crypto.createHash('sha256').update(String(hat)).digest();
const dem = (n, hat) => { const b = Buffer.alloc(n); for (let i = 0; i < n; i += 32) nho(hat + ':' + i).copy(b, i); return b; };
const jpeg = (n, hat = 'j') => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]), Buffer.from('JFIF\0'), dem(n - 13, hat), Buffer.from([0xff, 0xd9])]);
const png = (n, hat = 'p') => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), dem(n - 8, hat)]);
const pdf = (n) => Buffer.concat([Buffer.from('%PDF-1.4\n'), dem(n - 9, 'pdf')]);
const phienBan = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
const DUONG_O = (id, pb) => `/api/pos/products/o/anh/${id}/${pb}`;
const DUONG_QUA = (id, pb) => `/api/pos/rewards/anh/${id}/${pb}`;
const DUONG_NHOM = (id, pb) => `/api/pos/products/nhom/anh/${id}/${pb}`;

// ── Dựng giao diện thật bằng esbuild (khuôn thu_ANHTHE1.js) ─────────────────────────────────────────────────────────────────────────────────────────
const esbuild = () => require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
const VO_CHUNG = {
  'utils/api': `const g = (ten) => (...a) => { globalThis.__AT.goi.push([ten, ...a]); return globalThis.__AT.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request') };
    export const goiNapApi = { tatCa: g('goiNap.tatCa'), them: g('goiNap.them'), sua: g('goiNap.sua') };
    export const hangApi = { ds: g('hang.ds'), luu: g('hang.luu'), xoa: g('hang.xoa') };
    export const anhTheApi = { gui: g('anhThe.gui'), tai: g('anhThe.tai'), xoa: g('anhThe.xoa'), oCoDinh: g('anhThe.oCoDinh') };`,
  '/Kho/anh': 'export const thuNhoAnh = async () => ({ type: "image/webp", size: 10 }); export const ANH_MON = { canh: 1000 };',
  'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__AT.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__AT.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__AT.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "lỗi";',
  '/contexts/AuthContext': 'export const useAuth = () => ({ user: globalThis.__AT.user, hasPermission: () => true });',
  'components/LoiO': 'export default () => null;', 'components/ThanhLuu': 'export default () => null;', 'components/HoiPin': 'export default () => null;',
  'components/useThayDoi': 'export default () => [false, () => {}];',
  'components/kiemCaiDat.js': 'export const kiemHang = () => null; export const ghepSauTai = (a, b) => b;',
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
async function veThat() {
  const tep = path.join(CLIENT, 'pages', 'BanHang', 'AnhMon.jsx');
  return dung(`import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import * as M from ${js(tep)};
    export const ve = (ten, p, ...con) => renderToStaticMarkup(createElement(M[ten], p, ...con)); export const co = (ten) => !!M[ten];`, VO_CHUNG);
}
/** Màn dựng với bộ hook tối giản: không bung component con → tìm phần tử theo tên hàm rồi đọc props. */
async function chayMan(tep, xuat = 'default') {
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
  const mo = await dung(`export { ${xuat} as default } from ${js(tep)};`, vo);
  const cho = () => new Promise((xong) => setTimeout(xong, 20));
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return async (tra, user, props = {}) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__AT, { goi: [], bao: [], tra, user });
    const ve = () => { H.i = 0; const c = mo.default(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); await cho();
    return { tim: (ten) => duyet(ve(), (e) => typeof e.type === 'function' && e.type.name === ten), cay: ve, cho, goi: () => globalThis.__AT.goi };
  };
}

/** Chữ của một cây phần tử (chuỗi / số nối lại; phần tử con thì đi vào children — component con không bung). */
const chuCay = (x) => (Array.isArray(x) ? x.map(chuCay).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && x.props ? chuCay(x.props.children) : '');

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const sqlDoc = [];
  const dieu = { gay: false, loiLa: null };
  for (const ten of ['query', 'queryOne']) {
    const g = db[ten];
    db[ten] = (sql, ...a) => {
      sqlDoc.push(String(sql));
      if (dieu.gay && /pos_anh_the/.test(String(sql))) return Promise.reject(Object.assign(new Error('mất mạng'), { code: 'KHO_MAT_KET_NOI', status: 503 }));
      if (dieu.loiLa && dieu.loiLa.test(String(sql))) return Promise.reject(new Error('LOI_NOI_BO_bi_mat_xyz'));   // lỗi lạ có lời máy — không được lộ ra
      return g(sql, ...a);
    };
  }
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/api/pos/goi-nap', require(R('goi-nap.js')));
  app.use('/api/pos/tiers', require(R('tiers.js')));
  app.use('/api/pos/products', require(R('products.js')));
  app.use('/api/pos/rewards', require(R('rewards.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const tk = { chu: tkChu };
  for (const [ten, vaiTro] of [['quan_ly', 'manager'], ['nhan_vien', 'staff']]) {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [`thu_anhapp1_${ten}`, 'x', ten, vaiTro]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [`thu_anhapp1_${ten}`]);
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
      return { status: r.status, j, buf, h: r.headers };
    } finally { noiLai(); }
  };
  const tai = (url, than, o = {}) => goi('PUT', url, { tk: o.tk === undefined ? tkChu : o.tk, kieu: o.kieu || 'text/plain', than });
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  // Ảnh đọc công khai: kiểu THẬT, nhớ lâu (đường mang phiên bản), không cho trình duyệt đoán kiểu — so BẰNG chuỗi của anhMon.js CACHE_ANH
  const docAnhDung = (r, kieu) => r.h?.get('content-type') === kieu && r.h?.get('cache-control') === 'public, max-age=31536000, immutable' && r.h?.get('x-content-type-options') === 'nosniff';
  const soHang = async (loai, ma) => { try { return Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_anh_the_them WHERE loai = ? AND ma = ?', [loai, ma])).n); } catch { return -1; } };

  // ── Dữ liệu thử ──
  const now = '2026-12-07T08:00:00';
  await db.run('UPDATE pos_products SET is_active = 0');   // menu chỉ còn món bài dựng
  const themNhom = (ma, thuTu, hienApp = 1) => db.run('INSERT INTO pos_nhom_mon (ma, ten, thu_tu, hien_quay, hien_app, tao_luc) VALUES (?, ?, ?, 1, ?, ?)', [ma, `Nhóm ${ma}`, thuTu, hienApp, now]);
  let soMon = 0;
  const themMon = async (nhom, them = {}) => {
    soMon++;
    const r = await db.run(`INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id, la_topping, gia_ban_rieng)
      VALUES (?, ?, ?, ?, 1, 'tea', ?, ?, ?)`, [`ANHAPP1_${soMon}`, `Món ${soMon}`, nhom, 30000, 88000 + soMon, them.topping ? 1 : 0, them.giaRieng ?? null]);
    return Number(r.lastInsertRowid);
  };
  await themNhom('nm_a', 50); await themNhom('nm_b', 40); await themNhom('nm_an', 45, 0); await themNhom('nm_trong', 30);
  await db.run("UPDATE pos_nhom_mon SET thu_tu = 60 WHERE ma = 'topping'");
  await themMon('nm_a'); const monB = await themMon('nm_b'); await themMon('nm_an');
  await themMon('topping', { topping: true, giaRieng: 10000 });
  await require('./gia_lap/monThu').dungMonThu(db);
  const tier = Number((await db.run(`INSERT INTO pos_membership_tiers (name, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi, quyen_loi, created_at, updated_at)
    VALUES ('Hạng ảnh', 5, 0, 88, 1, 'ban', '[]', '', ?, ?)`, [now, now])).lastInsertRowid);
  const goiNap = Number((await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES ('Nạp ảnh', 100000, 110000, 1, 0, ?, ?, 'thu')", [now, now])).lastInsertRowid);
  const themQua = async (ten) => Number((await db.run("INSERT INTO pos_reward_catalog (name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active, loai) VALUES (?, 10, 'fixed', 5000, 0, 30, 1, 'voucher')", [ten])).lastInsertRowid);
  const q1 = await themQua('Quà ảnh 1'), q2 = await themQua('Quà ảnh 2'), q3 = await themQua('Quà ảnh 3');
  const sdt = '0952777001';
  const khId = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ảnh', getNow()])).lastInsertRowid);
  const tkKhach = kyTokenKhach(khId);

  // ═══ [B1] Bảng loại thêm (bước 074) + sao lưu ═══
  muc('[B1] Bảng pos_anh_the_them (bước 074, chỉ THÊM), danh sách sao lưu');
  await chay('B1', async () => {
    const cot = (await db.query('PRAGMA table_info(pos_anh_the_them)')).map((c) => c.name).sort();
    k('B1a pos_anh_the_them có đúng 7 cột như pos_anh_the', js(cot) === js(['co', 'du_lieu', 'kieu', 'loai', 'ma', 'phien_ban', 'sua_luc']), js(cot));
    const pk = (await db.query('PRAGMA table_info(pos_anh_the_them)')).filter((c) => Number(c.pk) > 0).sort((a, b) => a.pk - b.pk).map((c) => c.name);
    k('B1b khoá chính (loai, ma) — một ảnh / mục', js(pk) === js(['loai', 'ma']), js(pk));
    const b = await db.queryOne('SELECT ten FROM pos_nang_cap WHERE so = 74');
    k('B1c bước 074 đã chạy, tên 074_anh_the_them', b && b.ten === '074_anh_the_them', js(b));
    const cu = await db.queryOne("SELECT sql FROM sqlite_master WHERE name = 'pos_anh_the'");
    k('B1d bảng cũ pos_anh_the giữ nguyên (CHECK 4 loại — không dựng lại)', /CHECK \(loai IN \('nap', 'gift', 'hang', 'nhom'\)\)/.test(cu?.sql || ''), cu?.sql);
    const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
    k('B1e BANG_KHONG_XUAT_EXCEL = ĐÚNG 7 bảng (thêm pos_anh_the_them; GIAO-VIEC-1 thêm kho_anh_viec; NHATKY-CAIDAT-1 thêm pos_nhat_ky_cai_dat) — so BẰNG', /BANG_KHONG_XUAT_EXCEL = \['pos_anh_mon', 'kho_anh_phieu', 'pos_am_thanh', 'pos_anh_the', 'pos_anh_the_them', 'kho_anh_viec', 'pos_nhat_ky_cai_dat'\];/.test(bk));
    k('B1f lý do ghi cạnh (dòng chú thích nhắc pos_anh_the_them + Excel)', /\/\/[^\n]*pos_anh_the_them[^\n]*Excel/.test(bk));
  });

  // ═══ [B2] Ba ô cố định — loại `o` ═══
  muc('[B2] Ảnh 3 ô cố định (Tất cả · Nạp tiền · Thẻ thành viên): ghi / thay / xoá / đọc công khai / quyền / trần / chéo loại');
  await chay('B2', async () => {
    for (const [ma, id] of Object.entries(O_ID)) {
      const url = `/api/pos/products/o/${ma}/anh`;
      const A = png(3000, `o_${ma}`), B = jpeg(4000, `o2_${ma}`);
      const r1 = await tai(url, A);
      k(`B2a ${ma}: chủ quán tải ảnh → 200, anh = ${DUONG_O(id, phienBan(A))}`, la(r1, 200) && r1.j.anh === DUONG_O(id, phienBan(A)), `${moTa(r1)} ${r1.j.anh}`);
      const g1 = await goi('GET', DUONG_O(id, phienBan(A)));
      k(`B2b ${ma}: đọc công khai (không token) → đúng byte, đúng kiểu, nhớ lâu`, la(g1, 200) && g1.buf.equals(A) && docAnhDung(g1, 'image/png'), `${moTa(g1)} ${g1.h?.get('content-type')} · ${g1.h?.get('cache-control')} · ${g1.h?.get('x-content-type-options')}`);
      const r2 = await tai(url, B, { kieu: 'image/jpeg' });
      const cuA = await goi('GET', DUONG_O(id, phienBan(A)));
      k(`B2c ${ma}: đổi ảnh → phiên bản đổi, đường cũ 404`, la(r2, 200) && r2.j.anh === DUONG_O(id, phienBan(B)) && la(cuA, 404, 'ANH_KHONG_CO'), `${moTa(r2)} · cũ ${moTa(cuA)}`);
      for (const ai of ['quan_ly', 'nhan_vien']) {
        const r = await tai(url, png(3000, 'x'), { tk: tk[ai] });
        k(`B2d ${ma}: ${ai} (đủ manage_*) → 403, ảnh không đổi`, la(r, 403) && (await soHang('o', id)) === 1 && la(await goi('GET', DUONG_O(id, phienBan(B))), 200), moTa(r));
      }
      const r401 = await tai(url, png(3000, 'x'), { tk: null });
      k(`B2e ${ma}: không token → 401`, la(r401, 401), moTa(r401));
    }
    const la404 = await tai('/api/pos/products/o/khac/anh', png(3000, 'x'));
    k('B2f mã ô lạ (khac) → 404 KHONG_THAY, không ghi gì', la(la404, 404, 'KHONG_THAY'), moTa(la404));
    const proto = await tai('/api/pos/products/o/constructor/anh', png(3000, 'x'));
    k('B2g mã "constructor" (khoá kế thừa của đối tượng) → 404, không ghi', la(proto, 404, 'KHONG_THAY'), moTa(proto));
    const quaTran = await tai('/api/pos/products/o/nap/anh', png(GIOI_HAN + 1, 'qt'));
    const dungTran = await tai('/api/pos/products/o/nap/anh', png(GIOI_HAN, 'dt'));
    k('B2h ảnh quá trần (200 KB + 1) → 413 ANH_QUA_LON; đúng 200 KB → 200', la(quaTran, 413, 'ANH_QUA_LON') && la(dungTran, 200), `${moTa(quaTran)} · ${moTa(dungTran)}`);
    const gia = await tai('/api/pos/products/o/nap/anh', pdf(3000), { kieu: 'image/png' });
    k('B2i tệp giả (PDF khai image/png) → 400 ANH_KHONG_HOP_LE', la(gia, 400, 'ANH_KHONG_HOP_LE'), moTa(gia));
    const nhom = await goi('GET', '/api/pos/products/nhom', { tk: tk.nhan_vien });
    const oc = nhom.j.o_co_dinh || {};
    k('B2j GET /products/nhom (quầy) có o_co_dinh { tat_ca, nap, the + 5 khoá ANH-O-2 = null } đúng đường hiện tại', la(nhom, 200) && js(Object.keys(oc).sort()) === js(['ban_chay', 'dac_biet', 'hot', 'moi', 'nap', 'tat_ca', 'the', 'uu_dai'])   // ANH-O-2 (LUAT §6.7): danh sách khoá 3 → 8
      && ['ban_chay', 'dac_biet', 'hot', 'moi', 'uu_dai'].every((ma) => oc[ma] === null) && oc.nap === DUONG_O(2, phienBan(png(GIOI_HAN, 'dt'))) && oc.tat_ca === DUONG_O(1, phienBan(jpeg(4000, 'o2_tat_ca'))) && oc.the === DUONG_O(3, phienBan(jpeg(4000, 'o2_the'))), js(oc));
    const xoa = await goi('DELETE', '/api/pos/products/o/the/anh', { tk: tkChu });
    const xoaQl = await goi('DELETE', '/api/pos/products/o/nap/anh', { tk: tk.quan_ly });
    const sau = (await goi('GET', '/api/pos/products/nhom', { tk: tkChu })).j.o_co_dinh || {};
    k('B2k chủ quán xoá ảnh ô Thẻ → 200, o_co_dinh.the = null; quản lý xoá → 403, ô Nạp giữ ảnh', la(xoa, 200) && sau.the === null && la(xoaQl, 403) && !!sau.nap && (await soHang('o', 3)) === 0, js(sau));
  });

  // ═══ [B3] Ảnh quà đổi điểm — loại `qua` ═══
  muc('[B3] Ảnh quà (pos_reward_catalog.id): ghi / quyền / trần / danh sách / ẩn quà xoá ảnh / chéo loại');
  await chay('B3', async () => {
    const A1 = png(3000, 'qua1'), A3 = png(3000, 'qua3');
    const r1 = await tai(`/api/pos/rewards/${q1}/anh`, A1);
    await tai(`/api/pos/rewards/${q3}/anh`, A3);
    k('B3a chủ quán tải ảnh quà → 200, anh = /api/pos/rewards/anh/<id>/<phiên bản>', la(r1, 200) && r1.j.anh === DUONG_QUA(q1, phienBan(A1)), `${moTa(r1)} ${r1.j.anh}`);
    const g = await goi('GET', DUONG_QUA(q1, phienBan(A1)));
    k('B3b đọc công khai (không token) → đúng byte, đúng kiểu, nhớ lâu, nosniff', la(g, 200) && g.buf.equals(A1) && docAnhDung(g, 'image/png'), `${moTa(g)} ${g.h?.get('content-type')} · ${g.h?.get('cache-control')}`);
    const ql = await tai(`/api/pos/rewards/${q1}/anh`, png(3000, 'x'), { tk: tk.quan_ly });
    const qt = await tai(`/api/pos/rewards/${q2}/anh`, png(GIOI_HAN + 1, 'qt'));
    const kc = await tai('/api/pos/rewards/999999/anh', png(3000, 'x'));
    const kt = await tai(`/api/pos/rewards/${q2}/anh`, png(3000, 'x'), { tk: null });
    k('B3c quản lý (có manage_promotions) → 403; không token → 401; quá trần → 413; quà không có → 404', la(ql, 403) && la(kt, 401) && la(qt, 413, 'ANH_QUA_LON') && la(kc, 404, 'KHONG_THAY') && (await soHang('qua', q2)) === 0, `${moTa(ql)} · ${moTa(kt)} · ${moTa(qt)} · ${moTa(kc)}`);
    const A1b = jpeg(4000, 'qua1b');
    const r1b = await tai(`/api/pos/rewards/${q1}/anh`, A1b, { kieu: 'image/jpeg' });
    const cu1 = await goi('GET', DUONG_QUA(q1, phienBan(A1)));
    k('B3c2 đổi ảnh quà → phiên bản đổi, đường cũ 404', la(r1b, 200) && r1b.j.anh === DUONG_QUA(q1, phienBan(A1b)) && la(cu1, 404, 'ANH_KHONG_CO'), `${moTa(r1b)} · ${moTa(cu1)}`);
    await tai(`/api/pos/rewards/${q1}/anh`, A1);
    const ds = (await goi('GET', '/api/pos/rewards', { tk: tk.nhan_vien })).j.data || [];
    const tim = (id) => ds.find((x) => x.id === id);
    k('B3d GET /rewards (màn Kho quà): quà có ảnh → anh đúng đường; quà chưa ảnh → anh null', tim(q1)?.anh === DUONG_QUA(q1, phienBan(A1)) && tim(q2) && tim(q2).anh === null, js([tim(q1)?.anh, tim(q2)?.anh]));
    dieu.loiLa = /FROM pos_reward_catalog/;
    const dsLoi = await goi('GET', '/api/pos/rewards', { tk: tk.nhan_vien });
    dieu.loiLa = null;
    k('B3d2 GET /rewards kho lỗi lạ → 500 LOI_MAY_CHU, KHÔNG lộ lời máy (LUAT §4)', la(dsLoi, 500, 'LOI_MAY_CHU') && !dsLoi.buf.toString('utf8').includes('xyz'), `${moTa(dsLoi)} ${dsLoi.buf.toString('utf8').slice(0, 80)}`);
    const cheo = await goi('GET', DUONG_QUA(1, phienBan(jpeg(4000, 'o2_tat_ca'))));
    k('B3e chéo loại: ảnh ô Tất cả (o, id 1) KHÔNG đọc được qua đường quà id 1', la(cheo, 404, 'ANH_KHONG_CO'), moTa(cheo));
    const tat = await goi('PUT', `/api/pos/rewards/${q3}`, { tk: tkChu, kieu: 'application/json', than: JSON.stringify({ is_active: 0 }) });
    k('B3f TẮT quà bằng nút bật / tắt (không phải xoá) → ảnh GIỮ (bật lại còn ảnh)', la(tat, 200) && (await soHang('qua', q3)) === 1, moTa(tat));
    const an = await goi('DELETE', `/api/pos/rewards/${q1}`, { tk: tkChu });
    k('B3g XOÁ (ẩn) quà → 200, ảnh của quà đó HẾT (đường cũ 404); quà khác giữ ảnh', la(an, 200) && (await soHang('qua', q1)) === 0 && la(await goi('GET', DUONG_QUA(q1, phienBan(A1))), 404)
      && (await soHang('qua', q3)) === 1, moTa(an));
    const anQ2 = await goi('DELETE', `/api/pos/rewards/${q2}`, { tk: tkChu });
    const conQ2 = await db.queryOne('SELECT is_active FROM pos_reward_catalog WHERE id = ?', [q2]);
    k('B3h xoá quà CHƯA có ảnh vẫn 200 và quà ẩn (luồng cũ không bị chặn)', la(anQ2, 200) && Number(conQ2.is_active) === 0, moTa(anQ2));
    const maLa = await goi('DELETE', '/api/pos/rewards/abc', { tk: tkChu });
    k('B3h2 xoá quà mã KHÔNG phải số → 404 KHONG_TIM_THAY (không 500 vì câu xoá ảnh nhận NaN)', la(maLa, 404, 'KHONG_TIM_THAY'), moTa(maLa));
    const rw = doc(path.join(MAY_CHU, 'routes', 'rewards.js'));
    const thanXoa = rw.slice(rw.indexOf("router.delete('/:id'"), rw.indexOf('module.exports'));
    k('B3i xoá quà: ẩn + xoá ảnh trong CÙNG giao dịch (nk.ghi của NHATKY-CAIDAT-1 bọc giao dịch: UPDATE rồi xoaTheoMa(tx, \'qua\') trên CÙNG tx)',
      /await nk\.ghi\(req, nkQua\(id\), async \(tx\) => \{\s*await tx\.run\('UPDATE pos_reward_catalog SET is_active = 0[^\n]*\n\s*await anhThe\.xoaTheoMa\(tx, 'qua', id\);\s*\}\);/.test(thanXoa)
      && /const \{ loiGhi \} = require\('\.\/wallets'\)/.test(rw), thanXoa.slice(0, 200));
    await db.run('UPDATE pos_reward_catalog SET is_active = 1 WHERE id = ?', [q3]);
  });

  // ═══ [B4] /api/kh v43 ═══
  muc('[B4] /api/kh: /menu nhom_ds + o_co_dinh · /hang · /goi-nap · /qua thêm anh · /quan');
  await chay('B4', async () => {
    const AN = png(3000, 'nhom_a'), AT = png(3000, 'nhom_tp');
    await tai('/api/pos/products/nhom/nm_a/anh', AN);
    await tai('/api/pos/products/nhom/topping/anh', AT);
    const idNhom = async (ma) => Number((await db.queryOne('SELECT id FROM pos_nhom_mon WHERE ma = ?', [ma])).id);
    const m = await goi('GET', '/api/kh/menu');
    const nd = m.j.nhom_ds;
    const mong = [['nm_b', 'Nhóm nm_b', null, 40], ['nm_a', 'Nhóm nm_a', DUONG_NHOM(await idNhom('nm_a'), phienBan(AN)), 50], ['topping', 'Topping', DUONG_NHOM(await idNhom('topping'), phienBan(AT)), 60]];
    k('B4a /menu (không token) nhom_ds = ĐÚNG các nhóm có món bán, xếp thu_tu; kể cả Topping (bán riêng); anh null / đúng đường',
      la(m, 200) && Array.isArray(nd) && js(nd.map((x) => [x.ma, x.ten, x.anh, x.thu_tu])) === js(mong), js(nd));
    k('B4b mỗi phần tử nhom_ds ĐÚNG 4 khoá { ma, ten, anh, thu_tu } (không lộ id / công tắc)', Array.isArray(nd) && nd.length > 0 && nd.every((x) => js(Object.keys(x).sort()) === js(['anh', 'ma', 'ten', 'thu_tu'])), js(nd && nd[0]));
    k('B4c nhóm tắt "hiện trên App" (nm_an) và nhóm không món (nm_trong) KHÔNG ra', Array.isArray(nd) && !nd.some((x) => ['nm_an', 'nm_trong'].includes(x.ma)));
    const oc = m.j.o_co_dinh;
    k('B4d /menu o_co_dinh { tat_ca, nap, the + 5 khoá ANH-O-2 = null } — cùng giá trị quầy (the đã xoá → null)', !!oc && js(Object.keys(oc).sort()) === js(['ban_chay', 'dac_biet', 'hot', 'moi', 'nap', 'tat_ca', 'the', 'uu_dai'])   // ANH-O-2 (LUAT §6.7)
      && ['ban_chay', 'dac_biet', 'hot', 'moi', 'uu_dai'].every((ma) => oc[ma] === null) && oc.tat_ca === DUONG_O(1, phienBan(jpeg(4000, 'o2_tat_ca'))) && oc.nap === DUONG_O(2, phienBan(png(GIOI_HAN, 'dt'))) && oc.the === null, js(oc));
    k('B4e /menu trường cũ giữ nguyên (data[], topping_toi_da_phan, nhu_cau_ds)', Array.isArray(m.j.data) && m.j.data.length === 3 && 'topping_toi_da_phan' in m.j && Array.isArray(m.j.nhu_cau_ds), js(Object.keys(m.j)));
    // nhóm mới thêm ở POS (chỉ dữ liệu, không sửa code) → tự có; nhóm hết món → tự mất
    await themNhom('nm_moi', 10);
    await themMon('nm_moi');
    await require('./gia_lap/monThu').dungMonThu(db);
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [monB]);
    const m2 = (await goi('GET', '/api/kh/menu', { tk: tkKhach })).j.nhom_ds || [];
    k('B4f thêm nhóm "nm_moi" + món ở POS → tự có trong nhom_ds (đứng đầu theo thu_tu); nhóm nm_b hết món → tự mất (có token cũng vậy)',
      js(m2.map((x) => x.ma)) === js(['nm_moi', 'nm_a', 'topping']), js(m2.map((x) => x.ma)));
    // /hang · /goi-nap · /qua — mỗi phần tử có `anh`
    const AH = png(3000, 'hang'), AG = png(3000, 'goi');
    await tai(`/api/pos/tiers/${tier}/anh`, AH);
    await tai(`/api/pos/goi-nap/${goiNap}/anh`, AG);
    const h = (await goi('GET', '/api/kh/hang')).j.data || [];
    k('B4g /hang mỗi hạng có `anh`: hạng có ảnh → đúng đường /api/pos/tiers/anh/<id>/<pb>; hạng khác null', h.length > 1 && h.every((x) => 'anh' in x)
      && h.find((x) => x.id === tier)?.anh === `/api/pos/tiers/anh/${tier}/${phienBan(AH)}` && h.filter((x) => x.id !== tier).every((x) => x.anh === null), js(h.map((x) => [x.id, x.anh])));
    const gn = (await goi('GET', '/api/kh/goi-nap')).j.data || [];
    k('B4h /goi-nap mỗi gói có `anh` (gói có ảnh → đúng đường), giữ 4 trường cũ', gn.length >= 1 && gn.every((x) => js(Object.keys(x).sort()) === js(['anh', 'ma', 'ten', 'tra', 'vao']))
      && gn.find((x) => x.ma === goiNap)?.anh === `/api/pos/goi-nap/anh/${goiNap}/${phienBan(AG)}`, js(gn));
    const qr = await goi('GET', '/api/kh/qua', { tk: tkKhach });
    const qd = qr.j.data || [];
    k('B4i /qua mỗi quà có `anh`: q3 có ảnh → đúng đường; quà đã ẩn không ra', la(qr, 200) && qd.length >= 1 && qd.every((x) => 'anh' in x)
      && qd.find((x) => x.id === q3)?.anh === DUONG_QUA(q3, phienBan(png(3000, 'qua3'))) && !qd.some((x) => x.id === q1), js(qd.map((x) => [x.id, x.anh])));
    // /quan — kho thử không chắc có giá trị gieo sẵn (database.js chỉ gieo khi pos_settings rỗng) → bài tự đặt
    for (const [kk, v] of [['store_name', 'TÚ QUÝ ĐƯỜNG'], ['store_address', 'LK4 - 129 Trương Định'], ['store_phone', '024 2245 5565']]) {
      await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [kk, v]);
    }
    const q = await goi('GET', '/api/kh/quan');
    // QUAN-TT-1 (v45, LUAT §6.7): danh sách trắng thêm ban_do — vẫn so BẰNG. QUAN-TT-2 (v47, §6.7): thêm 6 ô pháp lý — vẫn so BẰNG
    k('B4j /quan KHÔNG token → 200, đúng 12 khoá + success, lấy từ khoá store_name / store_address / store_phone', la(q, 200) && js(Object.keys(q.j).sort()) === js(['ban_do', 'dia_chi',
      'dien_thoai', 'email', 'ma_so_thue', 'ngay_cap_dkhkd', 'nguoi_dai_dien', 'noi_cap_dkhkd', 'so_dkhkd', 'success', 'ten', 'ten_ho_kd', 'zalo'])
      && q.j.ten === 'TÚ QUÝ ĐƯỜNG' && q.j.dien_thoai === '024 2245 5565' && q.j.zalo === null && q.j.email === null && typeof q.j.dia_chi === 'string', js(q.j));
    await db.run("UPDATE pos_settings SET value = '' WHERE key = 'store_phone'");
    await db.run("UPDATE pos_settings SET value = '   ' WHERE key = 'store_address'");
    await db.run("DELETE FROM pos_settings WHERE key = 'store_name'");
    const q2r = await goi('GET', '/api/kh/quan');
    k('B4k /quan trường trống / chỉ khoảng trắng / chưa có → null (không chuỗi rỗng)', la(q2r, 200) && q2r.j.ten === null && q2r.j.dia_chi === null && q2r.j.dien_thoai === null, js(q2r.j));
    await db.run("INSERT INTO pos_settings (key, value) VALUES ('store_name', '  Quán Thử  ')");
    k('B4l /quan cắt khoảng trắng hai đầu', (await goi('GET', '/api/kh/quan')).j.ten === 'Quán Thử');
    const sai = await goi('GET', '/api/kh/quan', { tk: 'khong.phai.token' });
    k('B4m /quan đứng TRƯỚC cổng token: gửi token rác vẫn 200 (cửa công khai)', la(sai, 200), moTa(sai));
    const kh = doc(path.join(MAY_CHU, 'routes', 'kh', 'index.js'));
    const thanQuan = kh.slice(kh.indexOf("router.get('/quan'"), kh.indexOf('router.', kh.indexOf("router.get('/quan'") + 10));
    k("B4n /quan chung trần lượt / IP với /menu (giuLuotMenu → QUA_NHIEU_LAN) và đứng trước router.use(xacThucKhach)",
      /giuLuotMenu\(req\.ip/.test(thanQuan) && /QUA_NHIEU_LAN/.test(thanQuan) && kh.indexOf("router.get('/quan'") > 0 && kh.indexOf("router.get('/quan'") < kh.indexOf('router.use(xacThucKhach)'), thanQuan.slice(0, 80));
    // Kho ảnh hỏng → danh sách vẫn trả, anh null
    dieu.gay = true;
    const [mL, hL, gL, qL] = [await goi('GET', '/api/kh/menu'), await goi('GET', '/api/kh/hang'), await goi('GET', '/api/kh/goi-nap'), await goi('GET', '/api/kh/qua', { tk: tkKhach })];
    dieu.gay = false;
    k('B4o kho ảnh hỏng → /menu /hang /goi-nap /qua VẪN 200, mọi anh null (nhom_ds, o_co_dinh, hạng, gói, quà)',
      [mL, hL, gL, qL].every((r) => la(r, 200)) && (mL.j.nhom_ds || []).length === 3 && mL.j.nhom_ds.every((x) => x.anh === null) && js(mL.j.o_co_dinh) === js({ tat_ca: null, nap: null, the: null, ban_chay: null, moi: null, hot: null, dac_biet: null, uu_dai: null })   // ANH-O-2: 8 khoá
      && [hL, gL, qL].every((r) => (r.j.data || []).length > 0 && r.j.data.every((x) => x.anh === null)), js([mL.status, hL.status, gL.status, qL.status]));
    const docDuLieu = sqlDoc.filter((s) => /pos_anh_the/.test(s) && /du_lieu/.test(s) && !/phien_ban = \?/.test(s));
    k('B4p danh sách KHÔNG đọc du_lieu (byte ảnh) — chỉ đường đọc công khai đọc', docDuLieu.length === 0, docDuLieu.join(' | ').slice(0, 120));
  });

  // ═══ [B5] Giao diện ═══
  muc('[B5] Giao diện — tab màn Bán hàng (Topping + 3 ô cố định), ô ảnh Cài đặt');
  await chay('UI', async () => {
    const T = await veThat();
    k('B5a AnhMon.jsx xuất NutTab + OAnhCoDinh', T.co('NutTab') && T.co('OAnhCoDinh'));
    const URL1 = '/api/pos/products/o/anh/2/0123456789ab';
    const coAnh = T.ve('NutTab', { chon: true, anh: URL1, onClick() {} }, 'Nạp tiền');
    k('B5b tab chữ CÓ ảnh → ô ảnh nhỏ trước chữ (bh-tab-co-ic + <img> đúng đường), vẫn đang chọn', /class="bh-tab bh-tab-co-ic bh-chon"/.test(coAnh) && new RegExp(`<i class="bh-tab-ic"><img[^>]+src="${URL1}"`).test(coAnh) && /Nạp tiền<\/button>$/.test(coAnh), coAnh);
    const khong = T.ve('NutTab', { chon: false, anh: null, onClick() {} }, 'Thẻ thành viên');
    k('B5c tab chữ KHÔNG ảnh → đúng markup cũ (chỉ chữ, không ô ảnh)', khong === '<button class="bh-tab">Thẻ thành viên</button>', khong);
    const khongChon = T.ve('NutTab', { chon: true, anh: undefined, onClick() {} }, 'Topping');
    k('B5d tab chữ không ảnh đang chọn → "bh-tab bh-chon" như cũ', khongChon === '<button class="bh-tab bh-chon">Topping</button>', khongChon);
    const bh = doc(path.join(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'));
    k('B5e tab Tất cả: <AnhTab anh={anhO.tat_ca}> bọc LayoutGrid (không ảnh → biểu tượng cũ)', /n === 'all' \? <AnhTab anh=\{anhO\.tat_ca\}><LayoutGrid size=\{16\} \/><\/AnhTab>/.test(bh));
    k('B5f tab Topping (A1): NutTab với ảnh nhóm theo MÃ nhóm thật của topping bán riêng (dsRieng[0].category — không mã cứng)',
      /<NutTab chon=\{nhom === NHOM_TOPPING\} anh=\{anhNhom\[dsRieng\[0\]\.category\]\} onClick=\{\(\) => setNhom\(NHOM_TOPPING\)\}>Topping<\/NutTab>/.test(bh));
    k('B5g tab Nạp tiền / Thẻ thành viên: NutTab với anhO.nap / anhO.the',
      /<NutTab chon=\{nhom === NHOM_NAP\} anh=\{anhO\.nap\} onClick=\{\(\) => setNhom\(NHOM_NAP\)\}>Nạp tiền<\/NutTab>/.test(bh)
      && /<NutTab chon=\{nhom === NHOM_THE\} anh=\{anhO\.the\} onClick=\{\(\) => setNhom\(NHOM_THE\)\}>Thẻ thành viên<\/NutTab>/.test(bh));
    k('B5h không còn <button> chữ trần cho 3 tab đó (đường song song cũ đã thay)', !/<button className=\{`bh-tab\$\{nhom === NHOM_(TOPPING|NAP|THE)/.test(bh));
    // CHẠY biểu thức dựng anhO từ câu trả lời GET /products/nhom (lấy đúng đối số của setAnhO(...) trong lời gọi đã có)
    const iBd = bh.indexOf('setAnhO(');
    let bieuThuc = '';
    if (iBd >= 0) { let sau = 0; for (let i = iBd + 'setAnhO'.length; i < bh.length; i++) { if (bh[i] === '(') sau++; else if (bh[i] === ')' && --sau === 0) { bieuThuc = bh.slice(iBd + 'setAnhO('.length, i); break; } } }
    const chayBt = (r) => { try { return bieuThuc && new Function('r', `return ${bieuThuc};`)(r); } catch (e) { return String(e); } };
    k('B5i anhO lấy từ r.o_co_dinh của GET /products/nhom; thiếu → {} (tab giữ biểu tượng cũ)', js(chayBt({ data: [], o_co_dinh: { tat_ca: '/a', nap: null, the: '/c' } })) === js({ tat_ca: '/a', nap: null, the: '/c' })
      && js(chayBt({ data: [] })) === js({}), js([chayBt({ o_co_dinh: { tat_ca: '/a' } }), chayBt({})]));
    k('B5j setAnhO nằm trong lời gọi GET /products/nhom có sẵn (không thêm lời gọi máy chủ)', (bh.match(/api\.get\('\/products\/nhom'\)/g) || []).length === 1 && /api\.get\('\/products\/nhom'\)\.then\(\(r\) => \{[^\n]*setAnhO\(/.test(bh));

    // OAnhCoDinh dựng thật: tự đọc api.oCoDinh(), vẽ OAnhThe loại "o" đúng mã + ảnh; đổi → cập nhật; lỗi đọc → null
    const tepAnh = path.join(CLIENT, 'pages', 'BanHang', 'AnhMon.jsx');
    const mo = async (traO, ma, laChu = true) => {
      const apiGia = { oCoDinh: async () => { if (traO instanceof Error) throw traO; return traO; }, tai: async () => ({ anh: '/a/moi' }), xoa: async () => ({}) };
      return (await chayMan(tepAnh, 'OAnhCoDinh'))(() => null, {}, { api: apiGia, ma, ten: 'Nạp tiền', laChu });
    };
    const m1 = await mo({ tat_ca: '/a/t', nap: '/a/n', the: null }, 'nap');
    let o = m1.tim('OAnhThe');
    k('B5k OAnhCoDinh ma="nap": MỘT ô ảnh loại "o", mã "nap", ảnh từ oCoDinh().nap, chủ quán sửa được', o.length === 1 && o[0].props.loai === 'o' && o[0].props.ma === 'nap' && o[0].props.anh === '/a/n' && o[0].props.laChu === true,
      js(o.map((e) => [e.props.loai, e.props.ma, e.props.anh, e.props.laChu])));
    if (o[0]) { o[0].props.onDoi('/a/n2'); await m1.cho(); }
    o = m1.tim('OAnhThe');
    k('B5l đổi ảnh xong ô đổi theo (onDoi)', o[0] && o[0].props.anh === '/a/n2', js(o.map((e) => e.props.anh)));
    const m2 = await mo({ tat_ca: '/a/t', nap: '/a/n', the: null }, 'the', false);
    o = m2.tim('OAnhThe');
    k('B5m ma="the" chưa ảnh → anh null; không phải chủ quán → chỉ xem', o.length === 1 && o[0].props.ma === 'the' && o[0].props.anh === null && o[0].props.laChu === false, js(o.map((e) => [e.props.ma, e.props.anh, e.props.laChu])));
    const m3 = await mo(new Error('mất mạng'), 'tat_ca');
    o = m3.tim('OAnhThe');
    k('B5n đọc ảnh lỗi → ô vẫn hiện, anh null (không treo, không ảnh cũ bịa)', o.length === 1 && o[0].props.anh === null, js(o.map((e) => e.props.anh)));
    // Chủ quán 20:25 (chat bàn 48): nhãn ô ảnh mới nói rõ ảnh HIỆN Ở ĐÂU — chữ thật của cây vẽ (không dò nguồn)
    const nhanO = chuCay(m1.cay()).trim();
    k('B5t nhãn ô cố định nói rõ ảnh hiện ở đâu: "Ảnh ô Nạp tiền — hiện ở thanh nhóm màn Bán hàng và trên web"', nhanO === 'Ảnh ô Nạp tiền — hiện ở thanh nhóm màn Bán hàng và trên web', js(nhanO));

    // Ba màn Cài đặt / Kho: mỗi màn MỘT OAnhCoDinh đúng mã ô + đúng tên ô (nhãn "Ảnh ô {ten} — …" lấy ten từ màn — vòng sửa 4);
    // chủ quán sửa, người khác xem
    const MAN = [
      { tep: ['CaiDat', 'GoiNap.jsx'], ma: 'nap', ten: 'Nạp tiền', tra: (ten) => (ten === 'goiNap.tatCa' ? [] : {}) },
      { tep: ['CaiDat', 'HangThe.jsx'], ma: 'the', ten: 'Thẻ thành viên', tra: (ten) => (ten === 'hang.ds' ? { data: { tiers: [], round_to: 500, round_mode: 'nearest' } } : {}) },
      { tep: ['Kho', 'DanhSachMon.jsx'], ma: 'tat_ca', ten: 'Tất cả', tra: (ten, u) => Promise.resolve(ten !== 'get' ? {} : u === '/products/nhom' ? { data: [] } : u === '/kho/mon-chua-san' ? { mon: [], so: 0 } : u === '/products/nhom/xem-truoc' ? { data: [] } : {}),
        props: { dl: { nhom_mon: [], san_pham: [], da_xoa: [] }, quanLy: true, onMo: () => {}, onThem: () => {}, tai: () => {} } },
    ];
    for (const m of MAN) {
      const tep = path.join(CLIENT, 'pages', ...m.tep);
      for (const [role, laChu] of [['owner', true], ['manager', false]]) {
        const man = await (await chayMan(tep))(m.tra, { role }, m.props || {});
        const oc = man.tim('OAnhCoDinh');
        k(`B5o ${m.tep[1]} (${role}): đúng MỘT ô ảnh ô cố định mã "${m.ma}", tên "${m.ten}", laChu = ${laChu}, api có oCoDinh`, oc.length === 1 && oc[0].props.ma === m.ma && oc[0].props.ten === m.ten && oc[0].props.laChu === laChu && typeof oc[0].props.api?.oCoDinh === 'function',
          js(oc.map((e) => [e.props.ma, e.props.ten, e.props.laChu])));
      }
    }
    // A1 gốc: Kho › Món & công thức › ✎ nhóm CỐ ĐỊNH (Topping) phải có ô ảnh nhóm — trước đây khối này chỉ có "số phần tối đa"
    const tepKho = path.join(CLIENT, 'pages', 'Kho', 'DanhSachMon.jsx');
    const URL_TOP = '/api/pos/products/nhom/anh/9/abcdef012345';
    const traKho = (ten, u) => Promise.resolve(ten !== 'get' ? {} : u === '/products/nhom' ? { data: [{ ma: 'topping', anh: URL_TOP }] } : u === '/kho/mon-chua-san' ? { mon: [], so: 0 } : u === '/products/nhom/xem-truoc' ? { data: [] } : {});
    const dlKho = { nhom_mon: [{ ma: 'topping', ten: 'Topping', co_dinh: true, hien_quay: 1, hien_app: 1 }], san_pham: [], da_xoa: [] };
    const duyetCay = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyetCay(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyetCay(x.props.children, f, ra); } return ra; };
    for (const [role, laChu] of [['owner', true], ['manager', false]]) {
      const man = await (await chayMan(tepKho))(traKho, { role }, { dl: dlKho, quanLy: true, onMo: () => {}, onThem: () => {}, tai: () => {} });
      const truoc = man.tim('OAnhThe').length;
      const nut = duyetCay(man.cay(), (e) => e.props['aria-label'] === 'Sửa nhóm Topping');
      if (nut[0]) nut[0].props.onClick();
      const o2 = man.tim('OAnhThe');
      k(`B5s Kho › Món & công thức (${role}): bấm ✎ nhóm cố định Topping → MỘT ô ảnh loại "nhom" mã "topping", ảnh hiện tại, laChu = ${laChu}`,
        truoc === 0 && nut.length === 1 && o2.length === 1 && o2[0].props.loai === 'nhom' && o2[0].props.ma === 'topping' && o2[0].props.anh === URL_TOP && o2[0].props.laChu === laChu,
        js([truoc, nut.length, o2.map((e) => [e.props.loai, e.props.ma, e.props.anh, e.props.laChu])]));
      const chuaOAnh = (e) => e.type === 'div' && [].concat(e.props.children).some((c) => c && typeof c.type === 'function' && c.type.name === 'OAnhThe');   // khối chứa TRỰC TIẾP ô ảnh
      const nhanTop = duyetCay(man.cay(), chuaOAnh).map((e) => chuCay(e.props.children).trim());
      k(`B5u (${role}) nhãn ô ảnh nhóm Topping nói rõ ảnh hiện ở đâu, đứng cùng ô ảnh`, js(nhanTop) === js(['Ảnh nhóm Topping — hiện ở thanh nhóm màn Bán hàng và trên web']), js(nhanTop));
    }
    // Kho quà (Settings.jsx — tệp lớn: khoá bằng mẫu nguồn) + api.js
    const st = doc(path.join(CLIENT, 'pages', 'Settings.jsx'));
    k('B5p Cài đặt › Kho quà: mỗi dòng quà một <OAnhThe loai="qua" ma={r.id} anh={r.anh}>, chỉ chủ quán sửa, đổi xong cập nhật dòng',
      /<OAnhThe api=\{anhTheApi\} loai="qua" ma=\{r\.id\} anh=\{r\.anh\} ten=\{r\.name\} laChu=\{toi\?\.role === 'owner'\}/.test(st) && /onDoi=\{\(a\) => setRewards\(\(ds\) => ds\.map\(\(x\) => \(x\.id === r\.id \? \{ \.\.\.x, anh: a \} : x\)\)\)\}/.test(st));
    // CHẠY đúng đối số window.confirm(...) của deleteReward với ba trạng thái quà
    const iHoi = st.indexOf('window.confirm(', st.indexOf('const deleteReward'));
    let cauHoi = '';
    if (iHoi >= 0) { let sau = 0; for (let i = iHoi + 'window.confirm'.length; i < st.length; i++) { if (st[i] === '(') sau++; else if (st[i] === ')' && --sau === 0) { cauHoi = st.slice(iHoi + 'window.confirm('.length, i); break; } } }
    const hoi = (r) => { try { return new Function('r', `return ${cauHoi};`)(r); } catch (e) { return String(e); } };
    const hoiBat = hoi({ name: 'Ly sứ', anh: '/a', is_active: 1 }), hoiTat = hoi({ name: 'Ly sứ', anh: '/a', is_active: 0 }), hoiKhong = hoi({ name: 'Ly sứ', anh: null, is_active: 1 });
    k('B5p2 hộp hỏi "Ẩn quà": có ảnh + đang bật → báo mất ảnh + chỉ nút "Đang bật"; có ảnh + ĐÃ tắt → chỉ báo mất ảnh (không chỉ tới nút không có); không ảnh → như cũ',
      hoiBat === 'Ẩn quà "Ly sứ"? Ảnh của quà cũng bị xoá — muốn giữ ảnh thì bấm nút "Đang bật" (tắt tạm).' && hoiTat === 'Ẩn quà "Ly sứ"? Ảnh của quà cũng bị xoá.'
      && hoiKhong === 'Ẩn quà "Ly sứ"?', js([hoiBat, hoiTat, hoiKhong]));
    k('B5v Kho quà: dòng nhãn ngay trên bảng quà nói rõ ảnh quà hiện ở đâu (một lần, NGOÀI khung cuộn .table-responsive — giữ khuôn GIAODIEN5 B2c)',
      (st.match(/Ảnh quà \(ô tròn trước tên\) — khách thấy trong mục Đổi quà trên web/g) || []).length === 1
      && /<div className="kho-nho"[^>]*>Ảnh quà \(ô tròn trước tên\) — khách thấy trong mục Đổi quà trên web<\/div>[^\n]*\n\s*<div className="table-responsive">\s*<table className="table"/.test(st));
    const api = doc(path.join(CLIENT, 'utils', 'api.js'));
    k('B5q api.js: đường ghi loại o (/products/o/<mã>/anh) + qua (/rewards/<id>/anh); oCoDinh đọc o_co_dinh của /products/nhom',
      /o: \(ma\) => `\/products\/o\/\$\{ma\}\/anh`/.test(api) && /qua: \(ma\) => `\/rewards\/\$\{ma\}\/anh`/.test(api) && /oCoDinh: \(\) => api\.get\('\/products\/nhom'\)\.then\(\(r\) => r\.o_co_dinh \|\| \{\}\)/.test(api));
    const bt = T.ve('BieuTuongThe', { loai: 'qua', co: 40 });
    k('B5r ô ảnh quà chưa ảnh → biểu tượng quà (không thẻ)', /lucide-gift/.test(bt), (bt.match(/lucide-[a-z-]+/) || [''])[0]);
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
