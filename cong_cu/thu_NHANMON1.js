#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ NHAN-MON-1 — nhãn món (Mới · Hot · Bán chạy · Đặc biệt) là DỮ LIỆU (pos_nhan_mon, bước 077): sửa ở Cài đặt › App khách hàng › Nhãn món
 *  (CHỈ chủ quán), tích ở trang món (PUT /products/thong-tin, tối đa 2), MỘT hàm quyết nhãn (server/utils/nhanMon.js) cho quầy (nhan_hien) và
 *  App (/api/kh/menu nhan[]), chip ở màn Bán hàng.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_NHANMON1.js [--may-chu <thư mục server>]
 *  Khuôn thu_NHUCAU1.js: database.js thật + libsql trên kho TẠM (chỉ thay ketNoiKho), route thật products / kh qua app.listen(0), JWT theo vai trò.
 *  Màn hình: khuôn chayMan (bộ hook tối giản + api giả ghi lại từng lần gọi) cho NhanMon.jsx, AppKhachHang.jsx, FormThongTinMon, ChipNhan.
 *  Số mong đợi viết TAY theo phiếu (không đọc từ code đang thử).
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_nhanmon1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_nhanmon1_nv_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_nhanmon1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_nhanmon1';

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

// Số mong đợi viết TAY (phiếu A + Chat bổ sung 11.12): 4 nhãn theo thứ tự, màu trong đỏ / vàng / kem, mỗi nhãn gieo một mã cố định.
const GIEO_TEN = ['Mới', 'Hot', 'Bán chạy', 'Đặc biệt'];
const GIEO_MA = ['moi', 'hot', 'ban_chay', 'dac_biet'];   // phiếu "Chat bổ sung" 11.12: mã cố định cho App, nhãn chủ quán tự thêm → null
const MAU_GIEO_DUOC = ['do', 'vang', 'kem'];

// ── Màn dựng với bộ hook tối giản (khuôn chayMan thu_NHUCAU1.js) — api giả ghi lại MỌI lần gọi vào __NM.goi ─────────────────────────────────────────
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
  globalThis.__NM = globalThis.__NM || {};
  Object.assign(globalThis.__NM, { R });
  const apiGia = `const g = (ten) => (...a) => { globalThis.__NM.goi.push([ten, ...a]); return globalThis.__NM.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request'), taiTep: g('taiTep') };
    export const nhuCauApi = new Proxy({}, { get: (_, ten) => g('nhuCau.' + String(ten)) });
    export const anhTheApi = { oCoDinh: g('anhThe.oCoDinh') };   // ANH-O-2: NhanMon đọc ảnh các ô cố định
    export const productsApi = { updateThongTin: g('updateThongTin') };
    export const ndKhoaApi = { ds: async () => ({ data: [] }), tao: g('ndTao'), thuHoi: g('ndThuHoi') };
    export const theViApi = { trangThai: async () => ({ da_cai: false, bat: false }), bat: async () => ({}) };`;
  const vo = { 'utils/api': apiGia,
    'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__NM.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__NM.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__NM.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "lỗi";',
    '/Kho/anh': 'export const thuNhoAnh = async () => ({ type: "image/webp", size: 10 }); export const ANH_NGUYEN_LIEU = {};',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    'react-dom': 'export const createPortal = (x) => x;',
    '/contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "owner" } });',   // ANH-O-2: NhanMon cần biết ai là chủ quán (ô ảnh)
    '/BanHang/AnhMon': 'export function OAnhThe() { return null; }',   // ANH-O-2: ô ảnh thật thử ở thu_ANHO2.js
    '/components/ThongTinMon': 'export const quenNhuCau = () => { globalThis.__NM.goi.push(["quenNhuCau"]); };',
    react: 'module.exports = globalThis.__NM.R;', 'react/jsx-runtime': 'module.exports = globalThis.__NM.R;' };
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
    Object.assign(globalThis.__NM, { goi: [], bao: [], tra });
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await cho();
    const tim = (f) => duyet(ve(), f);
    const goc = () => ve();
    const viec = (v, them = () => true) => tim((e) => e.props['data-viec'] === v && them(e));
    const bam = async (e, ev = { target: {}, preventDefault() {}, stopPropagation() {} }) => { await (e.props.onClick || e.props.onChange)(ev); await cho(); };
    const chu = (e) => { const ra = []; const d = (x) => { if (typeof x === 'string' || typeof x === 'number') ra.push(String(x)); else if (Array.isArray(x)) x.forEach(d); else if (x && x.props) d(x.props.children); }; d(e); return ra.join(''); };
    return { tim, goc, viec, bam, chu, goi: () => globalThis.__NM.goi, bao: () => globalThis.__NM.bao };
  }, { xuat: mo.exports });
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(path.join(MAY_CHU, 'routes', 'products.js')));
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
  for (const [ai, ten, vaiTro] of [['ql', 'ql_nm1', 'manager'], ['nv', 'nv_nm1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  for (const [vt, q, v] of [['manager', 'manage_settings', 1], ['manager', 'sua_mon_gia', 1], ['staff', 'manage_settings', 0], ['staff', 'sua_mon_gia', 0]]) {
    await ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', [vt, q, v]);
  }
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' })]));
  const goi = async (ai, method, url, body) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (ai) headers.Authorization = 'Bearer ' + the[ai];
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
      let j = {}; try { j = await r.json(); } catch { /* không JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, s, code) => r.status === s && (code === undefined || r.j.code === code);

  // Món: 801 CŨ (tạo 01.01) · 802 CŨ · 803 MỚI (tạo hôm nay) · 804 MỚI · 805 CŨ không nhãn (đối chứng)
  const MON = {};
  const homNay = getNow();
  for (const [ten, ma, tao] of [['Trà cũ một', 801, '2026-01-01T08:00:00'], ['Trà cũ hai', 802, '2026-01-01T08:00:00'], ['Trà mới ba', 803, homNay],
    ['Trà mới bốn', 804, homNay], ['Trà cũ năm', 805, '2026-01-01T08:00:00']]) {
    MON[ma] = Number((await ghiDb('INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id, created_at) VALUES (?, ?, ?, 30000, 1, ?, ?, ?)',
      [`NM1_${ma}`, ten, 'tea', 'tea', ma, tao])).lastInsertRowid);
  }
  imLang(); await require('./gia_lap/monThu').dungMonThu(db); noiLai();
  const nhanCot = async (id) => (await mot('SELECT nhan FROM pos_products WHERE id = ?', [id]))?.nhan ?? null;
  const dsCsdl = () => nhieu('SELECT id, ten, mau, thu_tu, hien, ma_he_thong FROM pos_nhan_mon ORDER BY thu_tu, id');
  const idTen = async (ten) => Number((await dsCsdl()).find((r) => r.ten === ten)?.id || 0);
  const docCaiDat = async () => (await goi('chu', 'GET', '/pos/products/nhan-mon')).j;
  const dsGui = async () => ((await docCaiDat()).nhan || []).map(({ id, ten, mau, hien }) => ({ id, ten, mau, hien }));
  const luuDs = (ai, ds) => goi(ai, 'PUT', '/pos/products/nhan-mon', { ds });
  const ghiTT = (ai, ma, them) => goi(ai, 'PUT', '/pos/products/thong-tin', { sx_product_type: 'tea', sx_product_id: ma, ...them });
  const menuQuay = async () => (await goi('chu', 'GET', '/pos/products')).j;
  const quay = async (ma) => (Array.isArray(await menuQuay()) ? await menuQuay() : []).find((p) => Number(p.sx_product_id) === ma);
  const tenQuay = async (ma) => ((await quay(ma))?.nhan_hien ?? 'không có nhan_hien');
  const appMon = async (ma) => ((await goi(null, 'GET', '/kh/menu')).j.data || []).find((m) => m.ma === `tea_${ma}`);
  const tenCua = (ds) => (Array.isArray(ds) ? ds.map((x) => x.ten) : ds);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Bước 077 — bảng pos_nhan_mon, gieo 4 nhãn, cột pos_products.nhan');
  await chay('A', async () => {
    const ds = await dsCsdl();
    k('A1 pos_nhan_mon có ĐÚNG 4 nhãn Mới · Hot · Bán chạy · Đặc biệt, thứ tự 1–4, đang hiện', bang(ds.map((r) => [r.ten, Number(r.thu_tu), Number(r.hien)]), GIEO_TEN.map((t, i) => [t, i + 1, 1])), js(ds));
    k('A1b mã cố định (App đọc `ma`): Mới "moi" · Hot "hot" · Bán chạy "ban_chay" · Đặc biệt "dac_biet"', bang(ds.map((r) => r.ma_he_thong ?? null), GIEO_MA), js(ds.map((r) => r.ma_he_thong)));
    k('A1c màu gieo nằm trong bộ đỏ / vàng / kem (không đen)', ds.length === 4 && ds.every((r) => MAU_GIEO_DUOC.includes(r.mau)), js(ds.map((r) => r.mau)));
    const cot = (await nhieu('PRAGMA table_info(pos_products)')).find((c) => c.name === 'nhan');
    k('A2 pos_products có cột nhan TEXT; món cũ NULL', cot?.type === 'TEXT' && (await nhanCot(MON[801])) === null, js(cot));
    const cotBang = (await nhieu('PRAGMA table_info(pos_nhan_mon)')).map((c) => c.name).sort();
    k('A2b pos_nhan_mon đủ cột id, ten, mau, thu_tu, hien, ma_he_thong', ['hien', 'id', 'ma_he_thong', 'mau', 'ten', 'thu_tu'].every((c) => cotBang.includes(c)), js(cotBang));
    const { chayNangCap } = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    // Số bước tìm theo TÊN tệp (*_nhan_mon.js) — chat đánh số lại lúc gộp (077 → 078) không phải sửa bài.
    const tep = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^\d{3}_nhan_mon\.js$/.test(f));
    k('A0 có ĐÚNG một bước nâng cấp *_nhan_mon.js', tep.length === 1, js(tep));
    const so3 = (tep[0] || '000').slice(0, 3), so = Number(so3);
    const vanTay = async () => js({ bang: await nhieu('SELECT * FROM pos_nhan_mon ORDER BY id'), cot: (await nhieu('PRAGMA table_info(pos_products)')).map((c) => c.name),
      sl: (await nhieu(`SELECT name FROM sqlite_master WHERE name LIKE '_sao_luu_${so3}_%'`)).map((r) => r.name) });
    const lai = async () => { await ghiDb('DELETE FROM pos_nang_cap WHERE so = ?', [so]).catch(() => null); imLang(); const kq = await chayNangCap({ beginTransaction: db.beginTransaction, query: db.query }); noiLai(); return kq; };
    const v0 = await vanTay();
    for (const lan of [1, 2]) {
      const kq = await lai();
      k(`A3 chạy lại bước ${so3} lần ${lan}: không hỏng, vân tay (bảng nhãn + cột món + bản sao lưu) KHÔNG đổi`, kq.hong === null && (await vanTay()) === v0, js(kq));
    }
    // Từ kho chưa có bảng: gieo đúng 4 dòng, chạy lần hai không thêm dòng.
    await ghiDb('DROP TABLE IF EXISTS pos_nhan_mon');
    await lai();
    const v1 = await vanTay();
    await lai();
    k('A3b kho chưa có bảng → gieo lại đúng 4 dòng; chạy thêm lần nữa vân tay giữ nguyên (không gieo đôi)', (await dsCsdl()).length === 4 && (await vanTay()) === v1, String((await dsCsdl()).length));
    // Kho có món nhưng chưa có cột nhan: bước tự chép pos_products sang _sao_luu_<số>_pos_products TRƯỚC khi ALTER.
    await ghiDb(`DROP TABLE IF EXISTS _sao_luu_${so3}_pos_products`);
    await ghiDb('ALTER TABLE pos_products DROP COLUMN nhan').catch(() => null);
    const kq4 = await lai();
    const sl = await mot(`SELECT COUNT(*) AS n FROM _sao_luu_${so3}_pos_products`);
    const coCot = (await nhieu(`PRAGMA table_info(_sao_luu_${so3}_pos_products)`)).some((c) => c.name === 'nhan');
    k(`A4 thêm cột nhan vào bảng món có dòng → có bản _sao_luu_${so3}_pos_products chụp TRƯỚC khi ALTER (đủ ${Object.keys(MON).length} món thử trở lên, chưa có cột nhan)`,
      kq4.hong === null && Number(sl?.n) >= Object.keys(MON).length && !coCot && (await nhieu('PRAGMA table_info(pos_products)')).some((c) => c.name === 'nhan'), js({ kq4, sl, coCot }));
    const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
    const dsSL = bk.slice(bk.indexOf('BACKUP_TABLES'), bk.indexOf('];', bk.indexOf('BACKUP_TABLES')));
    k('A5 sao lưu: dòng { name: \'pos_nhan_mon\', label: \'Nhãn món\', key: \'id\' } nằm trong BACKUP_TABLES', /^\s*\{ name: 'pos_nhan_mon', label: 'Nhãn món', key: 'id' \}/m.test(dsSL));
    // Bảng đã có từ bản nhánh CŨ (chỉ "Mới" có mã) + bước chạy dưới số CHƯA ghi sổ (`lai()` gỡ dòng sổ = trạng thái khi gộp đánh thành 078 trên kho đã
    // ghi '077_nhan_mon' và đã gỡ dòng sổ cũ theo lời báo "đánh số lại" của chay.js — bộ chạy BỎ QUA bước đã ghi sổ cùng số + tên, câu gán mã không chạy):
    // gán mã cho 4 dòng của LƯỢT GIEO (không theo tên): nhãn gieo đã đổi tên ("Hot 🔥") VẪN "hot"; nhãn chủ quán tự thêm trùng tên "Bán chạy" (tạo lúc
    // khác) giữ null; không đụng tên / màu / thứ tự / ẩn hiện. Chạy thêm lần nữa vân tay giữ nguyên.
    await ghiDb("UPDATE pos_nhan_mon SET ma_he_thong = NULL WHERE ma_he_thong <> 'moi'");
    await ghiDb("UPDATE pos_nhan_mon SET ten = 'Hot 🔥' WHERE ten = 'Hot'");
    // chủ quán đã kéo đổi thứ tự: "Bán chạy" lên trước "Hot" — gán theo thứ_tự thay vì lượt gieo sẽ gán nhầm
    await ghiDb("UPDATE pos_nhan_mon SET thu_tu = CASE ten WHEN 'Hot 🔥' THEN 3 ELSE 2 END WHERE ten IN ('Hot 🔥', 'Bán chạy') AND thu_tu IN (2, 3)");
    await ghiDb("INSERT INTO pos_nhan_mon (ten, mau, thu_tu, hien, tao_luc, sua_luc) VALUES ('Bán chạy', 'do', 5, 0, '2026-12-01T08:00:00', '2026-12-01T08:00:00')");
    const truoc6 = await dsCsdl();
    const maTheoId = (ds) => [...ds].sort((a, b) => Number(a.id) - Number(b.id)).map((r) => r.ma_he_thong ?? null);
    const kq6 = await lai();
    const ds6 = await dsCsdl();
    const v6 = await vanTay();
    await lai();
    k('A6 bảng từ bản nhánh cũ + bước chạy dưới số chưa ghi sổ (gộp thành 078) → gán mã theo lượt gieo (theo id): [moi, hot (đã đổi tên "Hot 🔥" + đổi thứ tự), '
      + 'ban_chay, dac_biet, null (nhãn tự thêm trùng tên)]; tên / màu / thứ tự / ẩn hiện giữ nguyên; chạy lại không đổi', kq6.hong === null
      && bang(maTheoId(ds6), ['moi', 'hot', 'ban_chay', 'dac_biet', null])
      && bang(ds6.map(({ id, ten, mau, thu_tu, hien }) => [id, ten, mau, thu_tu, hien]), truoc6.map(({ id, ten, mau, thu_tu, hien }) => [id, ten, mau, thu_tu, hien]))
      && (await vanTay()) === v6, js({ kq6, ds6 }));
    // Mã "hot" ĐÃ nằm ở dòng khác (vd khôi phục sao lưu / sửa tay) mà dòng gieo Hot chưa có mã → bước KHÔNG gán trùng (UNIQUE), không hỏng, gán đủ mã khác.
    await ghiDb("UPDATE pos_nhan_mon SET ma_he_thong = NULL WHERE ma_he_thong <> 'moi'");
    await ghiDb("UPDATE pos_nhan_mon SET ma_he_thong = 'hot' WHERE thu_tu = 5");
    // + dòng gieo "Bán chạy" (id 'moi' + 2) ĐÃ có mã khác (sửa tay) → bước CHỈ điền ô trống, không ghi đè.
    await ghiDb("UPDATE pos_nhan_mon SET ma_he_thong = 'tu_sua' WHERE id = (SELECT id + 2 FROM pos_nhan_mon WHERE ma_he_thong = 'moi')");
    const kq6d = await lai();
    const ds6d = await dsCsdl();
    k('A6d mã "hot" đã ở dòng khác → không gán trùng; dòng gieo đã có mã "tu_sua" → không ghi đè; không hỏng (theo id): [moi, null, tu_sua, dac_biet, hot]',
      kq6d.hong === null && bang(maTheoId(ds6d), ['moi', null, 'tu_sua', 'dac_biet', 'hot']), js({ kq6d, ma: ds6d.map((r) => r.ma_he_thong) }));
    // Dòng gieo "Hot" (id 'moi' + 1) đã bị XOÁ → bước gán theo VỊ TRÍ CỐ ĐỊNH (id 'moi' + i), không đếm hạng: Bán chạy vẫn "ban_chay", Đặc biệt "dac_biet",
    // nhãn tự thêm giữ null.
    await ghiDb("UPDATE pos_nhan_mon SET ma_he_thong = NULL WHERE ma_he_thong <> 'moi'");
    await ghiDb("DELETE FROM pos_nhan_mon WHERE id = (SELECT id + 1 FROM pos_nhan_mon WHERE ma_he_thong = 'moi')");
    const kq6e = await lai();
    const ds6e = await dsCsdl();
    k('A6e dòng gieo "Hot" đã xoá → không đếm hạng (theo id): [moi, ban_chay, dac_biet, null]', kq6e.hong === null
      && bang(maTheoId(ds6e), ['moi', 'ban_chay', 'dac_biet', null]), js({ kq6e, ma: ds6e.map((r) => [r.id, r.ma_he_thong]) }));
    // Kho cũ đã XOÁ nhãn "Mới" (không còn dòng 'moi' để nhận lượt gieo) → không đoán, giữ null, không hỏng.
    await ghiDb("UPDATE pos_nhan_mon SET ma_he_thong = NULL WHERE ma_he_thong <> 'moi'");
    await ghiDb("DELETE FROM pos_nhan_mon WHERE ma_he_thong = 'moi'");
    const kq6c = await lai();
    const ds6c = await dsCsdl();
    k('A6c kho cũ đã xoá "Mới" → bước KHÔNG gán mã nào (không đoán), không hỏng', kq6c.hong === null && ds6c.length === 3 && ds6c.every((r) => r.ma_he_thong == null),
      js({ kq6c, ds6c }));
    await ghiDb('DROP TABLE IF EXISTS pos_nhan_mon');
    await lai();
    k('A6b dựng lại bảng cho các mục sau: 4 nhãn gieo đủ mã', bang((await dsCsdl()).map((r) => r.ma_he_thong), GIEO_MA), js(await dsCsdl()));
  });

  muc('[B] Cài đặt › App khách hàng › Nhãn món — GET / PUT / DELETE /pos/products/nhan-mon');
  await chay('B', async () => {
    const d = await docCaiDat();
    k('B1 GET trả danh sách theo thứ tự + bảng màu ĐÚNG đỏ / vàng / kem (phiếu A — không màu khác, không đen) có tên + toi_da = 2', bang((d.nhan || []).map((x) => x.ten), GIEO_TEN)
      && Array.isArray(d.mau) && bang(d.mau.map((m) => m.ma), ['do', 'vang', 'kem'])
      && d.mau.every((m) => m.ma && m.ten && /^#[0-9a-f]{6}$/i.test(m.nen) && /^#[0-9a-f]{6}$/i.test(m.chu)) && d.toi_da === 2, js(d));
    const g = await dsGui();
    const rThem = await luuDs('chu', [...g, { ten: 'Ă'.repeat(20), mau: 'kem', hien: 1 }]);
    const sau = await dsCsdl();
    k('B2 thêm nhãn tên 20 ký tự → 200, dòng thứ 5', la(rThem, 200) && sau.length === 5 && sau[4].ten === 'Ă'.repeat(20) && Number(sau[4].thu_tu) === 5, `${mt(rThem)} ${js(sau[4])}`);
    const truoc = js(await dsCsdl());
    const g5 = await dsGui();
    const ca = [['tên 21 ký tự', [...g5, { ten: 'Ă'.repeat(21), mau: 'do', hien: 1 }], 'TEN_KHONG_HOP_LE'], ['tên rỗng', [...g5, { ten: '  ', mau: 'do', hien: 1 }], 'TEN_KHONG_HOP_LE'],
      ['màu lạ (den)', [...g5, { ten: 'X', mau: 'den', hien: 1 }], 'YEU_CAU_KHONG_HOP_LE'], ['ẩn/hiện lạ', [...g5, { ten: 'X', mau: 'do', hien: 7 }], 'YEU_CAU_KHONG_HOP_LE'],
      ['thiếu một nhãn cũ', g5.slice(1), 'MA_KHONG_HOP_LE'], ['id lạ', [...g5, { id: 99999, ten: 'X', mau: 'do', hien: 1 }], 'MA_KHONG_HOP_LE'], ['không phải mảng', 'x', 'YEU_CAU_KHONG_HOP_LE'],
      // đủ số dòng (chỉ vi phạm MỘT vế mỗi ca — vế "độ dài" không chặn trước): một id lặp lại · một id đổi thành id không có
      ['đủ số dòng, một id trùng', [g5[0], g5[0], ...g5.slice(2)], 'MA_KHONG_HOP_LE'], ['đủ số dòng, một id không có', [{ ...g5[0], id: 99999 }, ...g5.slice(1)], 'MA_KHONG_HOP_LE']];
    for (const [ten, than, code] of ca) {
      const r = await luuDs('chu', than);
      k(`B3 ${ten} → 400 ${code}`, la(r, 400, code), mt(r));
    }
    k('B3b mọi lần bị từ chối KHÔNG ghi gì', js(await dsCsdl()) === truoc);
    // Đổi tên Hot → "Hot 🔥" (5 ký tự), đổi màu, đảo thứ tự 2 dòng đầu, ẩn Đặc biệt
    const h = await dsGui();
    const doi = h.map((x) => (x.ten === 'Hot' ? { ...x, ten: 'Hot 🔥', mau: 'kem' } : x.ten === 'Đặc biệt' ? { ...x, hien: 0 } : x));
    const r2 = await luuDs('chu', [doi[1], doi[0], ...doi.slice(2)]);
    const ds2 = await dsCsdl();
    k('B2b đổi tên "Hot" → "Hot 🔥" + màu kem, đảo thứ tự, ẩn "Đặc biệt" → 200, id giữ nguyên', la(r2, 200) && ds2[0].ten === 'Hot 🔥' && ds2[0].mau === 'kem'
      && Number(ds2[0].id) === h[1].id && ds2[1].ten === 'Mới' && Number(ds2.find((x) => x.ten === 'Đặc biệt')?.hien) === 0, `${mt(r2)} ${js(ds2)}`);
    const nk = await nhieu("SELECT * FROM kho_nhat_ky_sua WHERE doi_tuong = 'nhan_mon' ORDER BY id");
    k('B2c nhật ký: dòng đổi tên Hot → Hot 🔥, người = chủ quán', nk.some((x) => x.truong === 'ten' && x.cu === 'Hot' && x.moi === 'Hot 🔥' && x.nguoi === chuQuan.username), js(nk.slice(-3)));
    // trả lại thứ tự / màu gốc cho các mục sau (Hot đỏ, đứng thứ 2), vẫn ẩn Đặc biệt, bỏ dòng 5
    const h3 = await dsGui();
    const rTra = await luuDs('chu', [h3[1], { ...h3[0], ten: 'Hot', mau: 'do' }, ...h3.slice(2)]);
    k('B2d trả lại thứ tự Mới · Hot → 200', la(rTra, 200) && bang((await dsCsdl()).slice(0, 2).map((x) => x.ten), ['Mới', 'Hot']), mt(rTra));
    for (const ai of ['ql', 'nv']) {
      const r = await luuDs(ai, await dsGui());
      const rx = await goi(ai, 'DELETE', `/pos/products/nhan-mon/${await idTen('Bán chạy')}`);
      k(`B4 ${ai === 'ql' ? 'quản lý (có manage_settings + sua_mon_gia)' : 'nhân viên'} ghi danh sách / xoá nhãn → 403 cả hai, không đổi`, r.status === 403 && rx.status === 403 && (await dsCsdl()).length === 5, `${mt(r)} ${mt(rx)}`);
    }
    const rKhong = await goi('chu', 'DELETE', '/pos/products/nhan-mon/99999');
    k('B5a xoá id không có → 404 KHONG_THAY', la(rKhong, 404, 'KHONG_THAY'), mt(rKhong));
    // xoá nhãn 5 (gắn 1 món) → gỡ khỏi món
    const id5 = Number((await dsCsdl())[4].id);
    await ghiDb('UPDATE pos_products SET nhan = ? WHERE id = ?', [js([id5]), MON[805]]);
    const rX = await goi('chu', 'DELETE', `/pos/products/nhan-mon/${id5}`);
    k('B5 xoá nhãn đang gắn 1 món → 200 so_mon 1, món không còn id đó, bảng còn 4', la(rX, 200) && rX.j.so_mon === 1 && (await nhanCot(MON[805])) === null && (await dsCsdl()).length === 4,
      `${mt(rX)} ${js(rX.j)} ${await nhanCot(MON[805])}`);
    const d2 = await docCaiDat();
    k('B1b GET kèm so_mon mỗi nhãn (số món đang gắn)', (d2.nhan || []).every((x) => Number.isInteger(x.so_mon)), js(d2.nhan));
    // so_mon = số TÍNH TAY: 801 gắn [nhãn 2, nhãn 3] · 802 gắn [nhãn 2] → nhãn 2: 2 món, nhãn 3: 1 món, hai nhãn còn lại 0 (hộp hỏi xoá đọc số này)
    const idT = (await dsCsdl()).map((r) => Number(r.id)).sort((a, b) => a - b);
    await ghiDb('UPDATE pos_products SET nhan = ? WHERE id = ?', [js([idT[1], idT[2]]), MON[801]]);
    await ghiDb('UPDATE pos_products SET nhan = ? WHERE id = ?', [js([idT[1]]), MON[802]]);
    const dem = Object.fromEntries(((await docCaiDat()).nhan || []).map((x) => [x.id, x.so_mon]));
    k('B1c so_mon đếm đúng: nhãn gắn 2 món → 2, gắn 1 món → 1, không gắn → 0', dem[idT[0]] === 0 && dem[idT[1]] === 2 && dem[idT[2]] === 1 && dem[idT[3]] === 0, js(dem));
    await ghiDb('UPDATE pos_products SET nhan = NULL WHERE id IN (?, ?)', [MON[801], MON[802]]);
    const r401 = await goi(null, 'GET', '/pos/products/nhan-mon');
    k('B1d GET /nhan-mon không đăng nhập → 401', r401.status === 401, mt(r401));
  });

  muc('[C] Tích ở trang món — PUT /pos/products/thong-tin nhận nhan[] (tối đa 2, id trong bảng)');
  const ID = {};
  await chay('C', async () => {
    for (const t of GIEO_TEN) ID[t] = await idTen(t);
    k('C0 có đủ id 4 nhãn', Object.values(ID).every((x) => x > 0), js(ID));
    for (const [ten, nh] of [['0 nhãn ([])', []], ['1 nhãn', [ID.Hot]], ['2 nhãn', [ID.Hot, ID['Bán chạy']]]]) {
      const r = await ghiTT('ql', 802, { nhan: nh });
      const luu = await nhanCot(MON[802]);
      k(`C1 lưu ${ten} → 200, cột nhan = ${nh.length ? js(nh) : 'NULL'}, trả nhan[]`, la(r, 200) && luu === (nh.length ? js(nh) : null) && bang(r.j.nhan, nh), `${mt(r)} ${luu} ${js(r.j.nhan)}`);
    }
    const truoc = await mot('SELECT nhan, mo_ta FROM pos_products WHERE id = ?', [MON[802]]);
    const r3 = await ghiTT('ql', 802, { nhan: [ID.Hot, ID['Bán chạy'], ID['Đặc biệt']], mo_ta: 'Không được ghi' });
    k('C2 3 nhãn → 400 QUA_NHIEU_NHAN, KHÔNG ghi gì cả lượt (cả mô tả gửi kèm)', la(r3, 400, 'QUA_NHIEU_NHAN') && bang(await mot('SELECT nhan, mo_ta FROM pos_products WHERE id = ?', [MON[802]]), truoc), mt(r3));
    for (const [ten, nh] of [['id lạ', [99999]], ['id chữ', ['Hot']], ['trùng id', [ID.Hot, ID.Hot]], ['không phải mảng', 'Hot']]) {
      const r = await ghiTT('ql', 802, { nhan: nh, mo_ta: 'Không được ghi' });
      k(`C3 ${ten} → 400 NHAN_SAI, không ghi gì`, la(r, 400, 'NHAN_SAI') && bang(await mot('SELECT nhan, mo_ta FROM pos_products WHERE id = ?', [MON[802]]), truoc), mt(r));
    }
    const rAn = await ghiTT('ql', 801, { nhan: [ID['Đặc biệt']] });
    k('C1b nhãn ĐANG ẨN vẫn tích được (giữ tích, như nhu cầu ẩn)', la(rAn, 200) && (await nhanCot(MON[801])) === js([ID['Đặc biệt']]), mt(rAn));
    const r403 = await ghiTT('nv', 802, { nhan: [ID.Hot] });
    k('C4 nhân viên không sua_mon_gia → 403, không ghi', r403.status === 403 && bang(await mot('SELECT nhan, mo_ta FROM pos_products WHERE id = ?', [MON[802]]), truoc), mt(r403));
    const g = await goi('chu', 'GET', `/pos/products/${MON[802]}/thong-tin`);
    k('C5 GET /:id/thong-tin (form Kho) trả nhan[] id đã tích', la(g, 200) && bang(g.j.nhan, [ID.Hot, ID['Bán chạy']]), js(g.j.nhan));
  });

  muc('[K5] Luồng hợp lệ KHÔNG bị chặn');
  await chay('K5', async () => {
    const r = await ghiTT('ql', 802, { mo_ta: 'Trà thơm' });
    k('K1 lưu thông tin món KHÔNG gửi nhan (màn cũ / App cũ) → 200, nhãn giữ nguyên', la(r, 200) && (await nhanCot(MON[802])) === js([ID.Hot, ID['Bán chạy']]), `${mt(r)} ${await nhanCot(MON[802])}`);
    const g = await goi('chu', 'GET', `/pos/products/${MON[805]}/thong-tin`);
    k('K2 món NULL đọc ra nhan [] (không lỗi)', la(g, 200) && bang(g.j.nhan, []), js(g.j.nhan));
    await ghiDb('UPDATE pos_products SET nhan = ? WHERE id = ?', ['hỏng{', MON[805]]);
    const q = await quay(805);
    k('K3 cột nhan hỏng / id sót → menu quầy vẫn trả món, nhan_hien []', !!q && bang(q.nhan_hien, []), js(q && q.nhan_hien));
    await ghiDb('UPDATE pos_products SET nhan = NULL WHERE id = ?', [MON[805]]);
    const r2 = await ghiTT('ql', 803, { nhan: null });
    k('K4 nhan null = bỏ hết → 200, cột NULL', la(r2, 200) && (await nhanCot(MON[803])) === null, mt(r2));
  });

  muc('[D] MỘT hàm quyết nhãn (server/utils/nhanMon.js) — quầy nhan_hien');
  await chay('D', async () => {
    // Đặc biệt đang ẩn (B2b). 801 cũ tích [Đặc biệt (ẩn)] · 802 cũ tích [Hot, Bán chạy] · 803 mới chưa tích · 804 mới tích [Bán chạy, Hot] (đảo thứ tự)
    await ghiTT('ql', 804, { nhan: [ID['Bán chạy'], ID.Hot] });
    k('D1 món MỚI chưa tích → [Mới] (tự động)', bang(tenCua(await tenQuay(803)), ['Mới']), js(await tenQuay(803)));
    const a3 = await appMon(803);
    k('D1b App: nhãn "Mới" TỰ THÊM vẫn mang mã của nhãn gieo — nhan = [{ ma: "moi", ten: "Mới" }]', !!a3 && bang((a3.nhan || []).map((x) => [x.ma, x.ten]), [['moi', 'Mới']]),
      js(a3 && a3.nhan));
    k('D2 món MỚI đã tích Hot + Bán chạy → đúng 2 nhãn tích, KHÔNG thêm Mới; thứ tự theo danh sách (Hot trước)', bang(tenCua(await tenQuay(804)), ['Hot', 'Bán chạy']), js(await tenQuay(804)));
    k('D4 nhãn ĐANG ẨN không ra (món cũ chỉ tích Đặc biệt ẩn → [])', bang(tenCua(await tenQuay(801)), []), js(await tenQuay(801)));
    const h = (await quay(802))?.nhan_hien || [];
    k('D7 mỗi nhãn có id, ten, mau (#hex nền), mau_chu (#hex chữ)', h.length === 2 && h.every((x) => Number.isInteger(x.id) && x.ten && /^#[0-9a-f]{6}$/i.test(x.mau) && /^#[0-9a-f]{6}$/i.test(x.mau_chu)), js(h));
    await ghiTT('ql', 801, { nhan: [ID['Mới']] });
    k('D3 món CŨ tích tay Mới → có [Mới]', bang(tenCua(await tenQuay(801)), ['Mới']), js(await tenQuay(801)));
    await ghiTT('ql', 803, { nhan: [ID['Bán chạy']] });
    k('D8 món MỚI tích 1 nhãn (Bán chạy) → [Mới, Bán chạy] (Mới tự thêm khi chưa đủ 2, theo thứ tự danh sách)', bang(tenCua(await tenQuay(803)), ['Mới', 'Bán chạy']), js(await tenQuay(803)));
    await ghiDb("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('so_ngay_mon_moi', '0')");
    k('D6 so_ngay_mon_moi = 0 → không tự thêm Mới (món mới tích Bán chạy → [Bán chạy]); món tích tay Mới vẫn có', bang(tenCua(await tenQuay(803)), ['Bán chạy'])
      && bang(tenCua(await tenQuay(801)), ['Mới']), js([await tenQuay(803), await tenQuay(801)]));
    await ghiDb("DELETE FROM pos_settings WHERE key = 'so_ngay_mon_moi'");
    const g = await dsGui();
    await luuDs('chu', g.map((x) => (x.ten === 'Mới' ? { ...x, hien: 0 } : x)));
    k('D5 nhãn Mới bị ẨN → không tự thêm (món mới tích Bán chạy → [Bán chạy]), món tích tay Mới cũng không hiện', bang(tenCua(await tenQuay(803)), ['Bán chạy'])
      && bang(tenCua(await tenQuay(801)), []), js([await tenQuay(803), await tenQuay(801)]));
    await luuDs('chu', g);
    // "chưa đủ 2 nhãn tích" đếm nhãn tích ĐANG HIỆN (nhãn ẩn không chiếm chỗ chip) — Đặc biệt đang ẩn từ B2b
    await ghiTT('ql', 803, { nhan: [ID.Hot, ID['Đặc biệt']] });
    k('D11 món MỚI tích Hot + Đặc biệt (ĐANG ẨN) → [Mới, Hot] (nhãn ẩn không tính vào "đủ 2")', bang(tenCua(await tenQuay(803)), ['Mới', 'Hot']), js(await tenQuay(803)));
    await ghiTT('ql', 803, { nhan: [ID['Bán chạy']] });
    // thuần: tối đa 2 dù dữ liệu cũ có 3 (khôi phục sao lưu, ghi tay)
    await ghiDb('UPDATE pos_products SET nhan = ? WHERE id = ?', [js([ID['Bán chạy'], ID.Hot, ID['Mới']]), MON[805]]);
    k('D9 dữ liệu cũ tích 3 nhãn → quầy chỉ hiện 2 đầu theo thứ tự danh sách [Mới, Hot]', bang(tenCua(await tenQuay(805)), ['Mới', 'Hot']), js(await tenQuay(805)));
    await ghiDb('UPDATE pos_products SET nhan = NULL WHERE id = ?', [MON[805]]);
  });

  muc('[D10] Xoá hẳn nhãn "Mới" → không tự thêm, món tích tay được gỡ');
  await chay('D10', async () => {
    const rx = await goi('chu', 'DELETE', `/pos/products/nhan-mon/${ID['Mới']}`);
    k('D10 xoá "Mới" → 200; món MỚI tích Bán chạy → [Bán chạy]; món cũ tích tay Mới → [] và cột không còn id Mới', la(rx, 200)
      && bang(tenCua(await tenQuay(803)), ['Bán chạy']) && bang(tenCua(await tenQuay(801)), []) && (await nhanCot(MON[801])) === null,
    `${mt(rx)} ${js([await tenQuay(803), await tenQuay(801), await nhanCot(MON[801])])}`);
    k('D10b món mới đã tích Bán chạy + Hot vẫn ra [Hot, Bán chạy] khi danh sách không còn "Mới" (không lỗi)', bang(tenCua(await tenQuay(804)), ['Hot', 'Bán chạy']), js(await tenQuay(804)));
  });

  muc('[F] App / web — /api/kh/menu mỗi món thêm nhan[] { ma, ten, mau, mau_chu }');
  await chay('F', async () => {
    const m = await appMon(802);
    k('F1 món có nhãn → nhan = [{ma, ten, mau, mau_chu}] đúng thứ tự, ĐÚNG 4 khoá (không id nội bộ), ma = ["hot", "ban_chay"]', !!m && bang(tenCua(m.nhan), ['Hot', 'Bán chạy'])
      && m.nhan.every((x) => bang(Object.keys(x).sort(), ['ma', 'mau', 'mau_chu', 'ten'])) && bang(m.nhan.map((x) => x.ma), ['hot', 'ban_chay']), js(m && m.nhan));
    const q = (await quay(802))?.nhan_hien || [];
    k('F1b App và quầy CÙNG một hàm: ma / ten / mau / mau_chu khớp từng nhãn', !!m && bang(m.nhan, q.map(({ ma, ten, mau, mau_chu }) => ({ ma, ten, mau, mau_chu }))), js([m && m.nhan, q]));
    // Đổi tên hiển thị KHÔNG đổi mã
    const g = await dsGui();
    const rDoi = await luuDs('chu', g.map((x) => (x.id === ID.Hot ? { ...x, ten: 'Đang hot' } : x)));
    const mDoi = await appMon(802);
    k('F4 đổi tên "Hot" → "Đang hot" ở Cài đặt → App vẫn ma "hot", ten "Đang hot"', la(rDoi, 200) && !!mDoi
      && bang(mDoi.nhan.map((x) => [x.ma, x.ten]), [['hot', 'Đang hot'], ['ban_chay', 'Bán chạy']]), `${mt(rDoi)} ${js(mDoi && mDoi.nhan)}`);
    // Màn Cài đặt KHÔNG sửa được mã: gửi kèm ma / ma_he_thong lạ → vẫn lưu tên, mã giữ nguyên
    const g2 = await dsGui();
    const rMa = await luuDs('chu', g2.map((x) => (x.id === ID.Hot ? { ...x, ten: 'Hot', ma: 'xyz', ma_he_thong: 'xyz' } : x)));
    const hot = (await dsCsdl()).find((x) => Number(x.id) === ID.Hot);
    k('F7 PUT danh sách gửi kèm ma / ma_he_thong "xyz" → 200, tên đổi về "Hot", mã VẪN "hot"', la(rMa, 200) && hot?.ten === 'Hot' && hot?.ma_he_thong === 'hot', `${mt(rMa)} ${js(hot)}`);
    // Nhãn chủ quán tự thêm → ma null; nhãn gieo "Đặc biệt" (hiện lại) → "dac_biet"
    const g3 = await dsGui();
    const rThem = await luuDs('chu', [...g3.map((x) => (x.id === ID['Đặc biệt'] ? { ...x, hien: 1 } : x)), { ten: 'Mùa thu', mau: 'vang', hien: 1 }]);
    const rTich = await ghiTT('ql', 801, { nhan: [ID['Đặc biệt'], await idTen('Mùa thu')] });
    const m5b = await appMon(801);
    k('F5 nhãn tự thêm "Mùa thu" → khoá ma CÓ MẶT, giá trị null (không vắng); "Đặc biệt" → ma "dac_biet" (món tích cả hai)', la(rThem, 200) && la(rTich, 200) && !!m5b
      && bang(m5b.nhan.map((x) => [x.ma, x.ten]), [['dac_biet', 'Đặc biệt'], [null, 'Mùa thu']])
      && m5b.nhan.every((x) => bang(Object.keys(x).sort(), ['ma', 'mau', 'mau_chu', 'ten'])) && m5b.nhan[1].ma === null, `${mt(rThem)} ${mt(rTich)} ${js(m5b && m5b.nhan)}`);
    const toan = (await goi(null, 'GET', '/kh/menu')).j.data || [];
    const thieu = toan.filter((x) => !Array.isArray(x.nhan));
    k('F6 MỌI món của /menu có trường nhan là mảng (kể cả món không gắn nhãn)', toan.length >= Object.keys(MON).length && thieu.length === 0,
      `${toan.length} món · thiếu: ${js(thieu.map((x) => x.ma))}`);
    const m5 = await appMon(805);
    k('F2 món không nhãn → nhan [] (khoá có mặt)', !!m5 && bang(m5.nhan, []), js(m5 && m5.nhan));
    const m3 = await appMon(803), m2 = await appMon(802);
    k('F3 đối chứng: moi cũ không đổi (món mới → true, món cũ → false)', !!m3 && m3.moi === true && !!m2 && m2.moi === false, js([m3 && m3.moi, m2 && m2.moi]));
  });

  muc('[E] Màn Bán hàng — chip nhãn trong ô món');
  await chay('E', async () => {
    const tep = path.join(CLIENT, 'pages', 'BanHang', 'ChipNhan.jsx');
    k('E0 có client/src/pages/BanHang/ChipNhan.jsx', fs.existsSync(tep));
    if (!fs.existsSync(tep)) return;
    const C = await chayMan(tep);
    const M = await C({ ds: [{ id: 1, ten: 'Hot', mau: '#b91c1c', mau_chu: '#ffffff' }, { id: 2, ten: 'Bán chạy', mau: '#fef3c7', mau_chu: '#92400e' }] }, async () => ({}));
    const chip = M.tim((e) => e.props['data-nhan'] !== undefined);
    k('E1 ChipNhan vẽ 2 chip đúng chữ + nền + màu chữ', chip.length === 2 && M.chu(chip[0]) === 'Hot' && chip[0].props.style?.background === '#b91c1c' && chip[0].props.style?.color === '#ffffff'
      && M.chu(chip[1]) === 'Bán chạy', js(chip.map((c) => [M.chu(c), c.props.style])));
    const R = await C({ ds: [] }, async () => ({}));
    k('E1b ds rỗng → không vẽ gì', R.goc() === null || R.goc() === undefined || R.goc() === false, js(R.goc()));
    k('E1c chip KHÔNG có onClick riêng (chạm chip = chạm món)', chip.every((c) => !c.props.onClick), '');
    const bh = doc(path.join(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'));
    const i = bh.indexOf('<button className="bh-mon" disabled={het || chuaCT');
    const khoi = i < 0 ? '' : bh.slice(i, bh.indexOf('</button>', i));
    k('E2 BanHangMoi: <ChipNhan ds={s.nhan_hien} /> nối NGAY sau tên món, BÊN TRONG nút món (bh-mon) — chạm chip = chạm món', /<span className="bh-mon-ten">\{s\.name\}<ChipNhan ds=\{s\.nhan_hien\} \/><\/span>/.test(khoi), khoi.slice(0, 200));
    const css = doc(path.join(CLIENT, 'pages', 'BanHang', 'banHang.css'));
    k('E3 CSS hàng chip xuống dòng được (flex-wrap: wrap)', /\.bh-nhan-mon\s*\{[^}]*flex-wrap:\s*wrap/.test(css));
    const chipCss = (css.match(/\.bh-chip-nhan\s*\{([^}]*)\}/) || [])[1] || '';
    const khoiCss = (css.match(/\.bh-nhan-mon\s*\{([^}]*)\}/) || [])[1] || '';
    k('E3b một chip dài hơn ô thì THU GỌN, không bị cắt mép: hàng chip .bh-nhan-mon max-width: 100% (không lan ra ngoài ô) + chip max-width: 100% + overflow hidden'
      + ' + text-overflow: ellipsis', /max-width:\s*100%/.test(khoiCss) && /max-width:\s*100%/.test(chipCss)
      && /overflow:\s*hidden/.test(chipCss) && /text-overflow:\s*ellipsis/.test(chipCss), `.bh-nhan-mon{${khoiCss}} .bh-chip-nhan{${chipCss}}`);
  });

  muc('[B6] Màn Cài đặt › App khách hàng › Nhãn món (NhanMon.jsx)');
  const DS_MAN = [{ id: 1, ten: 'Mới', mau: 'vang', thu_tu: 1, hien: 1, ma_he_thong: 'moi', so_mon: 0 }, { id: 2, ten: 'Hot', mau: 'do', thu_tu: 2, hien: 1, ma_he_thong: null, so_mon: 3 },
    { id: 3, ten: 'Bán chạy', mau: 'kem', thu_tu: 3, hien: 1, ma_he_thong: null, so_mon: 0 }, { id: 4, ten: 'Đặc biệt', mau: 'do', thu_tu: 4, hien: 0, ma_he_thong: null, so_mon: 1 }];
  const MAU_MAN = [{ ma: 'do', ten: 'Đỏ', nen: '#b91c1c', chu: '#ffffff' }, { ma: 'vang', ten: 'Vàng', nen: '#f59e0b', chu: '#7f1d1d' }, { ma: 'kem', ten: 'Kem', nen: '#fef3c7', chu: '#92400e' }];
  const traMan = async (ten, ...a) => {
    if (ten === 'nhuCau.nhan') return { nhan: DS_MAN, mau: MAU_MAN, toi_da: 2 };
    if (ten === 'nhuCau.luuNhan') return { nhan: a[0].map((x, i) => ({ ...x, id: x.id ?? 9, thu_tu: i + 1, so_mon: 0 })) };
    if (ten === 'nhuCau.xoaNhan') return { so_mon: 3 };
    if (ten === 'nhuCau.doc') return { nhu_cau: [], mon: [] };
    if (ten === 'updateThongTin') return { nhu_cau: [], the_chat: [], nhan: [] };
    return {};
  };
  await chay('B6', async () => {
    const tep = path.join(CLIENT, 'pages', 'CaiDat', 'NhanMon.jsx');
    k('B6a có client/src/pages/CaiDat/NhanMon.jsx', fs.existsSync(tep));
    if (!fs.existsSync(tep)) return;
    const M = await (await chayMan(tep))({}, traMan);
    k('B6b tiêu đề nói rõ nơi hiện: "Nhãn món (hiện ở màn Bán hàng, App và web)"', M.chu(M.goc()).includes('Nhãn món (hiện ở màn Bán hàng, App và web)'));
    const dong = M.tim((e) => e.props['data-dong-nhan'] !== undefined);
    k('B6c 4 dòng theo thứ tự đọc từ máy chủ', dong.length === 4, String(dong.length));
    const M3 = await (await chayMan(tep))({}, async (ten, ...a) => (ten === 'nhuCau.nhan' ? { nhan: DS_MAN, mau: MAU_MAN, toi_da: 3 } : traMan(ten, ...a)));
    k('B6h câu "tối đa N nhãn" theo toi_da máy chủ trả (3 → "tối đa 3"), không viết cứng 2', /tối đa 3 nhãn/.test(M3.chu(M3.goc())) && !/tối đa 2 nhãn/.test(M3.chu(M3.goc())),
      M3.chu(M3.goc()).slice(0, 200));
    await M.bam(M.viec('xoa')[1]);
    const hoi = M.viec('hoi-xoa')[0];
    k('B6d Xoá "Hot" → hỏi NGAY trong màn, nói "3 món" sẽ bị gỡ, gợi ý Ẩn', !!hoi && /3 món/.test(M.chu(hoi)) && M.viec('an-thay-xoa').length === 1, hoi && M.chu(hoi));
    k('B6d2 chưa xác nhận → CHƯA gọi xoá', !M.goi().some((g) => g[0] === 'nhuCau.xoaNhan'));
    await M.bam(M.viec('xac-nhan-xoa')[0]);
    k('B6e xác nhận → gọi nhuCauApi.xoaNhan(2), dòng biến mất', M.goi().some((g) => g[0] === 'nhuCau.xoaNhan' && g[1] === 2) && M.tim((e) => e.props['data-dong-nhan'] !== undefined).length === 3, js(M.goi()));
    await M.bam(M.viec('ten')[0], { target: { value: 'Mới về' } });
    await M.bam(M.viec('mau')[1], { target: { value: 'vang' } });
    await M.bam(M.viec('len')[2]);
    await M.bam(M.viec('them')[0]);
    await M.bam(M.viec('ten')[3], { target: { value: 'Mùa đông' } });
    await M.bam(M.viec('luu-ds')[0]);
    const g = M.goi().find((x) => x[0] === 'nhuCau.luuNhan');
    k('B6f Lưu danh sách → MỘT lần nhuCauApi.luuNhan: đổi tên, màu, thứ tự, dòng mới id null', !!g && bang(g[1], [{ id: 1, ten: 'Mới về', mau: 'vang', hien: 1 }, { id: 4, ten: 'Đặc biệt', mau: 'do', hien: 0 },
      { id: 3, ten: 'Bán chạy', mau: 'vang', hien: 1 }, { id: null, ten: 'Mùa đông', mau: 'do', hien: 1 }]), js(g && g[1]));
    // ANH-O-2 (chủ quán duyệt nút riêng): màn Nhãn món dời khỏi thẻ App khách hàng sang thẻ riêng `nhanMon` của Settings.jsx
    const st = fs.readFileSync(path.join(CLIENT, 'pages', 'Settings.jsx'), 'utf8');
    k('B6g thẻ Cài đặt `nhanMon` mở màn Nhãn món (NhanMon.jsx), thẻ App khách hàng không còn gắn nó', /tab === 'nhanMon' \? \(\s*<NhanMon \/>/.test(st)
      && !/<NhanMon\b/.test(fs.readFileSync(path.join(CLIENT, 'pages', 'CaiDat', 'AppKhachHang.jsx'), 'utf8')));
  });

  muc('[C5] Form "Mô tả hiển thị trên web" — hàng ô tích Nhãn món, tối đa 2');
  await chay('C5', async () => {
    const F = await chayMan(path.join(CLIENT, 'components', 'ThongTinMon.jsx'), 'FormThongTinMon');
    const M = await F({ mon: { sx_product_type: 'tea', sx_product_id: 1, name: 'Trà', nhu_cau: [], the_chat: [], nhan: [2, 77] } }, traMan);
    const nut = () => M.tim((e) => e.type === 'button' && e.props['data-nhan'] !== undefined);
    k('C5a form có hàng nút Nhãn món (4 nhãn, cả nhãn đang ẩn)', nut().length === 4, js(nut().map((e) => M.chu(e))));
    await M.bam(nut().find((e) => e.props['data-nhan'] === 3));
    const nhac = () => M.tim((e) => e.props['data-viec'] === 'nhac-toi-da');
    k('C5b tích thứ 2 (Bán chạy) được, chưa có dòng nhắc (data-viec="nhac-toi-da")', nhac().length === 0, js(nhac().map((e) => M.chu(e))));
    await M.bam(nut().find((e) => e.props['data-nhan'] === 1));
    k('C5c tích thứ 3 → KHÔNG thêm + MỘT dòng nhắc (data-viec="nhac-toi-da") nêu số tối đa máy chủ trả (2)', nhac().length === 1 && /\b2\b/.test(M.chu(nhac()[0])),
      js(nhac().map((e) => M.chu(e))));
    await M.bam(M.tim((e) => e.type === 'button' && M.chu(e) === 'Lưu thông tin món')[0]);
    const g = M.goi().find((x) => x[0] === 'updateThongTin');
    k('C5d Lưu chung nút Lưu: gửi nhan [2, 3] (bỏ id không còn trong bảng, không có nhãn thứ 3)', !!g && bang(g[1].nhan, [2, 3]), js(g && g[1].nhan));
    const H = await F({ mon: { sx_product_type: 'tea', sx_product_id: 1, name: 'Trà', nhu_cau: [], the_chat: [], nhan: [2] } }, async (ten, ...a) => {
      if (ten === 'nhuCau.nhan') throw new Error('mất mạng');
      return traMan(ten, ...a);
    });
    await H.bam(H.tim((e) => e.type === 'button' && H.chu(e) === 'Lưu thông tin món')[0]);
    const g2 = H.goi().find((x) => x[0] === 'updateThongTin');
    k('C5e chưa tải được danh sách nhãn → lưu KHÔNG gửi nhan (giữ tích cũ)', !!g2 && !('nhan' in g2[1]), js(g2 && Object.keys(g2[1])));
    // máy chủ trả toi_da = 3 → form cho tích đủ 3, chỉ chặn lần thứ 4, dòng nhắc nói 3 (không viết cứng 2 ở phép chặn lẫn câu nhắc)
    const B = await F({ mon: { sx_product_type: 'tea', sx_product_id: 1, name: 'Trà', nhu_cau: [], the_chat: [], nhan: [2] } },
      async (ten, ...a) => (ten === 'nhuCau.nhan' ? { nhan: DS_MAN, mau: MAU_MAN, toi_da: 3 } : traMan(ten, ...a)));
    const nutB = (id) => B.tim((e) => e.type === 'button' && e.props['data-nhan'] === id)[0];
    const nhacB = () => B.tim((e) => e.props['data-viec'] === 'nhac-toi-da');
    await B.bam(nutB(3)); await B.bam(nutB(1));
    const coNhac3 = nhacB().length;
    await B.bam(nutB(4));
    k('C5f máy chủ trả toi_da 3 → tích thứ 3 được, không nhắc; tích thứ 4 bị chặn, nhắc nói "3"', coNhac3 === 0 && nhacB().length === 1 && /\b3\b/.test(B.chu(nhacB()[0])),
      js({ coNhac3, nhac: nhacB().map((e) => B.chu(e)) }));
    await B.bam(nutB(1));
    const nhacSauBo = nhacB().length;
    await B.bam(nutB(1));
    k('C5h bỏ tích một nhãn → dòng nhắc tắt (tích lại được, không nhắc)', nhacSauBo === 0 && nhacB().length === 0, js({ nhacSauBo, sau: nhacB().length }));
    k('C5j nút nhãn đang ẩn ghi "(đang ẩn)", nhãn đang hiện thì không', /\(đang ẩn\)/.test(B.chu(nutB(4))) && !/đang ẩn/.test(B.chu(nutB(2))), js([B.chu(nutB(4)), B.chu(nutB(2))]));
    await B.bam(B.tim((e) => e.type === 'button' && B.chu(e) === 'Lưu thông tin món')[0]);
    const gB = B.goi().find((x) => x[0] === 'updateThongTin');
    k('C5g toi_da 3 → Lưu gửi đúng 3 nhãn [2, 3, 1]', !!gB && bang([...gB[1].nhan].sort(), [1, 2, 3]), js(gB && gB[1].nhan));
    const X = await F({ mon: { sx_product_type: 'tea', sx_product_id: 1, name: 'Trà', nhu_cau: [], the_chat: [], nhan: [2] }, chiXem: true }, traMan);
    const nutX = X.tim((e) => e.type === 'button' && e.props['data-nhan'] !== undefined);
    k('C5i người chỉ xem (không sua_mon_gia) → mọi nút nhãn bị khoá', nutX.length === 4 && nutX.every((e) => e.props.disabled === true), js(nutX.map((e) => e.props.disabled)));
  });

  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); console.log(`\nTỔNG: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
