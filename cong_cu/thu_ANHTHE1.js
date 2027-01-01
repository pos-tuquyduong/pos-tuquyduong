#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ANH-THE-1 — ảnh cho gói Nạp tiền · mệnh giá Gift card · Hạng thẻ · Nhóm món (một bảng pos_anh_the, bước 071)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có bảng, chưa có cửa ảnh). Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_ANHTHE1.js [--may-chu <thư mục server>]
 *  (--may-chu: bản sao đột biến của viec/ANH-THE-1/dot_bien.py; giao diện đọc <may-chu>/../client/src)
 *
 *  Khuôn thu_ANHMON1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). Bốn loại chạy CÙNG một vòng ca (K4 — đường song song).
 *  Số mong đợi (trần 200 KB, 4 bảng không xuất Excel, đường dẫn) viết TAY ở đây — không đọc lại từ code đang thử.
 *  Mọi ca phủ đủ đường: ghi / thay / xoá / đọc công khai / danh sách; đúng chủ quán, sai quyền, ảnh giả, quá trần, phiên bản lệch, mã lạ, chéo loại.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_anhthe1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_anhthe1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_anhthe1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_anhthe1';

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
const doc = (f) => fs.readFileSync(f, 'utf8');
const js = (x) => JSON.stringify(x);

const KB = 1024;
const GIOI_HAN = 200 * KB;   // chủ quán chốt cách 1 (07.12): ảnh lớn như ảnh món — số cứng ở ĐÂY là cố ý
const ID = 5001;             // CÙNG id cho cả 4 loại → ca "chéo loại" mới có nghĩa (câu đọc quên `loai` sẽ lộ ra)
const nho = (hat) => crypto.createHash('sha256').update(String(hat)).digest();
const dem = (n, hat) => { const b = Buffer.alloc(n); for (let i = 0; i < n; i += 32) nho(hat + ':' + i).copy(b, i); return b; };
const jpeg = (n, hat = 'j') => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]), Buffer.from('JFIF\0'), dem(n - 13, hat), Buffer.from([0xff, 0xd9])]);
const png = (n, hat = 'p') => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), dem(n - 8, hat)]);
const wav = (n) => Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WAVE'), dem(n - 12, 'wav')]);
const pdf = (n) => Buffer.concat([Buffer.from('%PDF-1.4\n'), dem(n - 9, 'pdf')]);
const phienBan = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);

// Bốn loại — viết TAY: tiền tố đường dẫn, bảng gốc, cách đọc danh sách.
const LOAI = [
  { loai: 'nap', tien: '/api/pos/goi-nap', ma: String(ID), lay: (j) => (Array.isArray(j) ? j : []).find((x) => x.id === ID), ds: ['', '/tat-ca'] },
  { loai: 'gift', tien: '/api/pos/gift-card/menh-gia', ma: String(ID), lay: (j) => (j.data || []).find((x) => x.id === ID), ds: ['', '/tat-ca'] },
  { loai: 'hang', tien: '/api/pos/tiers', ma: String(ID), lay: (j) => ((j.data || {}).tiers || []).find((x) => x.id === ID), ds: [''] },
  { loai: 'nhom', tien: '/api/pos/products/nhom', ma: 'nm_thu_anh', lay: (j) => (j.data || []).find((x) => x.ma === 'nm_thu_anh'), ds: [''] },
];
const duongGhi = (L, ma = L.ma) => `${L.tien}/${ma}/anh`;
const duongDoc = (L, id, pb) => `${L.tien}/anh/${id}/${pb}`;

// ── Dựng giao diện thật bằng esbuild (khuôn thu_NHUCAU1.js) — api / thông báo giả ghi lại lời gọi ─────────────────────────────────────────────────────
const esbuild = () => require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
const VO_CHUNG = {
  'utils/api': `const g = (ten) => (...a) => { globalThis.__AT.goi.push([ten, ...a]); return globalThis.__AT.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request') };
    export const goiNapApi = { tatCa: g('goiNap.tatCa'), them: g('goiNap.them'), sua: g('goiNap.sua') };
    export const giftCardApi = { tatCa: g('gift.tatCa'), caiDat: g('gift.caiDat'), them: g('gift.them'), sua: g('gift.sua'), luuCaiDat: g('gift.luuCaiDat') };
    export const hangApi = { ds: g('hang.ds'), luu: g('hang.luu'), xoa: g('hang.xoa') };
    export const anhTheApi = { gui: g('anhThe.gui'), tai: g('anhThe.tai'), xoa: g('anhThe.xoa') };`,
  '/Kho/anh': 'export const thuNhoAnh = async () => ({ type: "image/webp", size: 10 }); export const ANH_MON = { canh: 1000 };',
  'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__AT.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__AT.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__AT.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "lỗi";',
  '/contexts/AuthContext': 'export const useAuth = () => ({ user: globalThis.__AT.user, hasPermission: () => true });',
  'components/LoiO': 'export default () => null;', 'components/ThanhLuu': 'export const useChuaLuu = (id) => { (globalThis.__SO_CL ??= []).push(id); }; export default () => null;', 'components/HoiPin': 'export default () => null;',
  'components/useThayDoi': 'export default () => [false, () => {}];',
  'components/kiemCaiDat.js': 'export const kiemHang = () => null; export const ghepSauTai = (a, b) => b;',
  'react-router-dom': 'export const Link = () => null;',
};
async function dung(contents, vo, { that = false } = {}) {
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
/** Ô ảnh vẽ THẬT (react-dom/server) — trả hàm ve(tênXuất, props) → HTML. */
async function veThat() {
  const tep = path.join(CLIENT, 'pages', 'BanHang', 'AnhMon.jsx');
  const x = await dung(`import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import * as M from ${js(tep)};
    export const ve = (ten, p) => renderToStaticMarkup(createElement(ten === 'default' ? M.default : M[ten], p)); export const co = (ten) => !!(ten === 'default' ? M.default : M[ten]);`, VO_CHUNG);
  return x;
}
/** Màn Cài đặt dựng với bộ hook tối giản: không bung component con → tìm phần tử theo tên hàm (OAnhThe) rồi đọc props. */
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
    return { o: () => duyet(ve(), (e) => typeof e.type === 'function' && e.type.name === 'OAnhThe'), cay: ve, cho, goi: () => globalThis.__AT.goi };
  };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  // Dò câu SQL của MỌI câu đọc (đặt TRƯỚC khi nạp route — route lấy hàm lúc nạp) + công tắc giả lỗi kho cho câu đọc ảnh.
  const sqlDoc = [];
  const dieu = { gay: false, chung: false };
  for (const ten of ['query', 'queryOne']) {
    const g = db[ten];
    db[ten] = (sql, ...a) => {
      sqlDoc.push(String(sql));
      if (dieu.gay && /pos_anh_the/.test(String(sql))) return Promise.reject(Object.assign(new Error('mất mạng'), { code: 'KHO_MAT_KET_NOI', status: 503 }));
      return g(sql, ...a);
    };
  }
  // câu GHI ảnh cũng giả lỗi kho được (đường PUT / DELETE → loiGhi). NHATKY-CAIDAT-1: câu ghi ảnh đi trong GIAO DỊCH cùng nhật ký Cài đặt
  // (utils/nhatKyCaiDat.js ghi → wallets.trongGiaoDich → beginTransaction) — giả lỗi ở tx.run của giao dịch, đúng đường ghi thật.
  const moTx = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    const tx = await moTx(...a);
    const chayG = tx.run.bind(tx);
    tx.run = (sql, ...b) => (dieu.gay && /pos_anh_the/.test(String(sql)) ? Promise.reject(dieu.chung ? new Error('chi tiết nội bộ bí mật') : Object.assign(new Error('mất mạng'), { code: 'KHO_MAT_KET_NOI', status: 503 })) : chayG(sql, ...b));
    return tx;
  };
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/api/pos/goi-nap', require(R('goi-nap.js')));
  app.use('/api/pos/gift-card', require(R('gift-card.js')));
  app.use('/api/pos/tiers', require(R('tiers.js')));
  app.use('/api/pos/products', require(R('products.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  noiLai();

  // Người dùng: chủ quán · quản lý · nhân viên — hai người sau được CẤP đủ manage_* (xấu nhất) mà vẫn phải 403.
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const tk = { chu: tkChu };
  for (const [ten, vaiTro] of [['quan_ly', 'manager'], ['nhan_vien', 'staff']]) {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [`thu_anhthe1_${ten}`, 'x', ten, vaiTro]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [`thu_anhthe1_${ten}`]);
    tk[ten] = jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
    for (const q of ['manage_settings', 'manage_products', 'manage_promotions']) {   // KHÔNG cấp chi_chu_quan: quyền đó là thứ đang thử — không vai trò nào có
      await db.run('DELETE FROM pos_permissions WHERE role = ? AND permission = ?', [vaiTro, q]);
      await db.run('INSERT INTO pos_permissions (role, permission, allowed) VALUES (?, ?, 1)', [vaiTro, q]);
    }
  }
  const now = '2026-12-07T08:00:00';
  await db.run('INSERT INTO pos_goi_nap (id, ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES (?, ?, 100000, 110000, 1, 0, ?, ?, ?)', [ID, 'Nạp thử', now, now, 'thu']);
  await db.run('INSERT INTO pos_gift_card_menh_gia (id, ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES (?, ?, 100000, 100000, 1, 0, ?, ?, ?)', [ID, 'Gift thử', now, now, 'thu']);
  await db.run('INSERT INTO pos_membership_tiers (id, name, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi, quyen_loi, created_at, updated_at) VALUES (?, ?, 5, 0, 77, 1, ?, ?, ?, ?, ?)',
    [ID, 'Hạng thử', 'ban', '[]', '', now, now]);
  const themNhom = (id, ma) => db.run('INSERT INTO pos_nhom_mon (id, ma, ten, thu_tu, tao_luc) VALUES (?, ?, ?, 99, ?)', [id, ma, `Nhóm ${ma}`, now]);
  await themNhom(ID, 'nm_thu_anh');
  await db.run("INSERT INTO pos_products (id, code, name, category, price, is_active, sx_product_type, sx_product_id) VALUES (?, 'ANHTHE1_MON', 'Món thử', 'tea', 25000, 1, 'tea', 9001)", [ID]);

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
  const tai = (L, than, o = {}) => goi('PUT', duongGhi(L, o.ma), { tk: o.tk === undefined ? tkChu : o.tk, kieu: o.kieu || 'text/plain', than });
  const xoa = (L, o = {}) => goi('DELETE', duongGhi(L, o.ma), { tk: o.tk === undefined ? tkChu : o.tk });
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const soHang = async (loai, ma) => Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_anh_the WHERE loai = ? AND ma = ?', [loai, ma])).n);
  const dsLoai = async (L, url, tkDung = tkChu) => L.lay((await goi('GET', L.tien + url, { tk: tkDung })).j);

  // ═══ [A1] Bảng + bước 071 + sao lưu ═══
  muc('[A1] Bảng pos_anh_the (bước 071), danh sách sao lưu');
  await chay('A1', async () => {
    const cot = (await db.query('PRAGMA table_info(pos_anh_the)')).map((c) => c.name).sort();
    k('A1a pos_anh_the có đúng 7 cột: loai, ma, kieu, du_lieu, co, phien_ban, sua_luc', js(cot) === js(['co', 'du_lieu', 'kieu', 'loai', 'ma', 'phien_ban', 'sua_luc']), js(cot));
    const pk = (await db.query('PRAGMA table_info(pos_anh_the)')).filter((c) => Number(c.pk) > 0).sort((a, b) => a.pk - b.pk).map((c) => c.name);
    k('A1b khoá chính là (loai, ma) — một ảnh / mục', js(pk) === js(['loai', 'ma']), js(pk));
    let loiLoaiLa = null;
    try { await db.run("INSERT INTO pos_anh_the (loai, ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES ('khac', 1, 'image/png', 'x', 1, 'a', 'b')"); } catch (e) { loiLoaiLa = e.message; }
    k('A1c loại lạ bị CHECK từ chối (chỉ nap / gift / hang / nhom)', !!loiLoaiLa && !(await soHang('khac', 1)), String(loiLoaiLa));
    for (const L of LOAI) {
      await db.run("INSERT INTO pos_anh_the (loai, ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, 424242, 'image/png', 'x', 1, 'a', 'b')", [L.loai]);
      k(`A1d loại "${L.loai}" ghi được`, (await soHang(L.loai, 424242)) === 1);
      await db.run('DELETE FROM pos_anh_the WHERE ma = 424242');
    }
    const b = await db.queryOne("SELECT ten FROM pos_nang_cap WHERE so = 71");
    k('A1e bước 071 đã chạy, tên 071_anh_the', b && b.ten === '071_anh_the', js(b));
    const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
    k('A1f BANG_KHONG_XUAT_EXCEL = ĐÚNG 7 bảng (ảnh món, ảnh phiếu, âm thanh, ảnh thẻ, ảnh thẻ thêm — ANH-APP-1, ảnh việc — GIAO-VIEC-1, sổ nhật ký Cài đặt — NHATKY-CAIDAT-1, LUAT §6.7) — so BẰNG',
      /BANG_KHONG_XUAT_EXCEL = \['pos_anh_mon', 'kho_anh_phieu', 'pos_am_thanh', 'pos_anh_the', 'pos_anh_the_them', 'kho_anh_viec', 'pos_nhat_ky_cai_dat'\];/.test(bk));
    k('A1g pos_anh_the KHÔNG nằm trong BACKUP_TABLES (ảnh 200 KB vượt ô Excel 32.767 ký tự)', !/name:\s*'pos_anh_the'/.test(bk));
    k('A1h lý do ghi cạnh danh sách (dòng chú thích nhắc pos_anh_the + ô Excel)', /\/\/[^\n]*pos_anh_the[^\n]*Excel/.test(bk));
  });

  // ═══ [A2] Mỗi loại một vòng ca — CÙNG khuôn (K4) ═══
  for (const L of LOAI) {
    muc(`[A2 · ${L.loai}] ghi / thay / xoá / đọc công khai / quyền / ảnh giả / trần / chéo loại`);
    await chay(`A2-${L.loai}`, async () => {
      const t = L.loai;
      const A = png(3000, `a_${t}`), B = jpeg(4000, `b_${t}`);
      const pbA = phienBan(A), pbB = phienBan(B);
      // Dòng canh: mỗi loại KHÁC có sẵn một ảnh cùng id — câu đọc / xoá quên `loai` sẽ lộ ra (danh sách hiện nhầm ảnh, xoá lan sang loại khác).
      for (const M of LOAI.filter((x) => x.loai !== t)) await db.run("INSERT INTO pos_anh_the (loai, ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, ?, 'image/png', 'eA==', 1, 'cafe00000000', '2026-12-07T00:00:00')", [M.loai, ID]);
      const chua = await dsLoai(L, L.ds[0]);
      k(`A2a ${t}: chưa ảnh → danh sách trả \`anh\`: null (khoá có mặt)`, chua && 'anh' in chua && chua.anh === null, js(chua && chua.anh));
      // — ghi —
      const r1 = await tai(L, A);
      k(`A2b ${t}: PNG thật (khai text/plain) → 200 + đường dẫn ${L.tien}/anh/${ID}/<phiên bản>`, la(r1, 200) && r1.j.anh === duongDoc(L, ID, pbA) && r1.j.co === A.length, `${moTa(r1)} ${r1.j.anh}`);
      const g1 = await goi('GET', duongDoc(L, ID, pbA));   // KHÔNG token — công khai
      k(`A2c ${t}: GET công khai (không token) → 200, đúng byte, Content-Type image/png, nosniff, nhớ lâu`,
        la(g1, 200) && g1.buf.equals(A) && g1.h.get('content-type') === 'image/png' && g1.h.get('x-content-type-options') === 'nosniff'
        && /max-age=31536000/.test(g1.h.get('cache-control') || '') && /immutable/.test(g1.h.get('cache-control') || ''), `${moTa(g1)} ${g1.h.get('content-type')} ${g1.h.get('cache-control')}`);
      const sai = pbA.slice(0, -1) + (pbA.endsWith('0') ? '1' : '0');
      const gs = await goi('GET', duongDoc(L, ID, sai));
      const gDai = await goi('GET', duongDoc(L, ID, pbA + '0'));
      const gNgan = await goi('GET', duongDoc(L, ID, pbA.slice(0, 8)));
      k(`A2d ${t}: phiên bản lệch → 404 (kể cả dài hơn / ngắn hơn / là tiền tố — chuỗi nằm GIỮA)`, la(gs, 404, 'ANH_KHONG_CO') && la(gDai, 404) && la(gNgan, 404), `${gs.status}/${gDai.status}/${gNgan.status}`);
      const nDoc = sqlDoc.length;
      const gChu = await goi('GET', duongDoc(L, ID, 'khong-phai-hex'));
      k(`A2e ${t}: phiên bản không phải hex → 404 (không chạm kho)`, la(gChu, 404) && !sqlDoc.slice(nDoc).some((q) => /pos_anh_the/.test(q)), `${gChu.status} · ${sqlDoc.length - nDoc} câu đọc`);
      for (const M of LOAI.filter((x) => x.loai !== t)) {
        const gc = await goi('GET', duongDoc(M, ID, pbA));
        k(`A2f ${t}: đọc qua cửa của loại "${M.loai}" cùng id → 404 (không lộ chéo loại)`, la(gc, 404), moTa(gc));
      }
      const lg = await dsLoai(L, L.ds[0]);
      k(`A2g ${t}: danh sách ${L.ds.map((u) => L.tien + u).join(' · ')} có \`anh\` = đường dẫn đúng`, (await Promise.all(L.ds.map((u) => dsLoai(L, u)))).every((x) => x && x.anh === duongDoc(L, ID, pbA)), js(lg && lg.anh));
      // — thay —
      const r2 = await tai(L, B, { kieu: 'image/jpeg' });
      const gCu = await goi('GET', duongDoc(L, ID, pbA)), gMoi = await goi('GET', duongDoc(L, ID, pbB));
      k(`A2h ${t}: thay bằng JPEG → phiên bản mới; bản cũ 404, bản mới 200 image/jpeg; vẫn MỘT dòng`,
        la(r2, 200) && r2.j.anh === duongDoc(L, ID, pbB) && la(gCu, 404) && la(gMoi, 200) && gMoi.h.get('content-type') === 'image/jpeg' && (await soHang(t, ID)) === 1, `${moTa(r2)} ${gCu.status}/${gMoi.status}`);
      const r2b = await tai(L, B, { kieu: 'image/jpeg' });
      k(`A2i ${t}: tải lại CÙNG ảnh → 200, cùng phiên bản (băm nội dung)`, la(r2b, 200) && r2b.j.anh === r2.j.anh);
      // — quyền —
      for (const [ten, tkDung] of [['quản lý (đủ manage_*)', tk.quan_ly], ['nhân viên (đủ manage_*)', tk.nhan_vien], ['không token', null]]) {
        const rp = await tai(L, A, { tk: tkDung }), rx = await xoa(L, { tk: tkDung });
        const mong = tkDung ? 403 : 401;
        k(`A2j ${t}: ${ten} ghi / xoá → ${mong}, ảnh còn nguyên phiên bản B`, rp.status === mong && rx.status === mong && (await goi('GET', duongDoc(L, ID, pbB))).status === 200, `${rp.status}/${rx.status}`);
        const rQua = await tai(L, png(GIOI_HAN + 1, `qua_${t}`), { tk: tkDung });   // thân QUÁ trần: cổng quyền phải đứng TRƯỚC bộ đọc thân (không quyền → không đọc byte nào)
        k(`A2j2 ${t}: ${ten} gửi thân quá trần → ${mong} (cổng quyền đứng trước bộ đọc thân, KHÔNG 413)`, rQua.status === mong, `${rQua.status}`);
      }
      // — ảnh giả / trần / mã lạ —
      const gia = [['văn bản đuôi .jpg', Buffer.from('anh.jpg — đây là chữ, không phải ảnh'), 'image/jpeg'], ['PDF', pdf(2000), 'image/jpeg'], ['âm thanh WAV', wav(2000), 'image/png'], ['thân rỗng', Buffer.alloc(0), 'image/jpeg']];
      for (const [ten, than, kieu] of gia) {
        const rg = await tai(L, than, { kieu });
        k(`A2k ${t}: ${ten} → 400 ANH_KHONG_HOP_LE`, la(rg, 400, 'ANH_KHONG_HOP_LE'), moTa(rg));
      }
      const quaTran = await tai(L, jpeg(GIOI_HAN + 1, 'qua'), { kieu: 'image/jpeg' });
      const dungTran = await tai(L, png(GIOI_HAN, 'dung'), { kieu: 'image/png' });
      k(`A2l ${t}: 200 KB + 1 byte → 413 ANH_QUA_LON; đúng 200 KB → 200`, la(quaTran, 413, 'ANH_QUA_LON') && la(dungTran, 200), `${moTa(quaTran)} / ${moTa(dungTran)}`);
      const sauGia = await goi('GET', duongDoc(L, ID, phienBan(png(GIOI_HAN, 'dung'))));
      k(`A2m ${t}: ảnh 200 KB đọc lại đúng từng byte (không cắt cụt)`, la(sauGia, 200) && sauGia.buf.equals(png(GIOI_HAN, 'dung')), moTa(sauGia));
      const truoc = Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_anh_the WHERE loai = ?', [t])).n);
      const lamLa = t === 'nhom' ? 'khong_co_nhom' : '999999';
      const rl = await tai(L, A, { ma: lamLa }), rlx = await xoa(L, { ma: lamLa });
      const rChu = t === 'nhom' ? null : await tai(L, A, { ma: 'abc' });
      k(`A2n ${t}: mã không tồn tại → 404 KHONG_THAY (ghi lẫn xoá), không sinh dòng mồ côi`,
        la(rl, 404, 'KHONG_THAY') && la(rlx, 404, 'KHONG_THAY') && (!rChu || la(rChu, 404, 'KHONG_THAY')) && Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_anh_the WHERE loai = ?', [t])).n) === truoc,
        `${moTa(rl)} / ${moTa(rlx)}`);
      // — xoá —
      const rx = await xoa(L);
      const sauXoa = await goi('GET', duongDoc(L, ID, phienBan(png(GIOI_HAN, 'dung'))));
      const lx = await dsLoai(L, L.ds[0]);
      const rx2 = await xoa(L);
      k(`A2o ${t}: DELETE → 200; đọc lại 404; danh sách \`anh\` về null; xoá lặp vẫn 200`, la(rx, 200) && la(sauXoa, 404) && lx.anh === null && la(rx2, 200) && (await soHang(t, ID)) === 0, `${moTa(rx)} ${sauXoa.status} ${js(lx && lx.anh)}`);
      const conLai = await Promise.all(LOAI.filter((x) => x.loai !== t).map((M) => soHang(M.loai, ID)));
      k(`A2o2 ${t}: xoá ảnh của "${t}" KHÔNG đụng ảnh các loại khác cùng id (còn nguyên ${LOAI.length - 1} dòng)`, conLai.every((n) => n === 1), js(conLai));
      await db.run('DELETE FROM pos_anh_the WHERE ma = ?', [ID]);   // dọn dòng canh
    });
  }

  // ═══ [B] Danh sách không đọc byte ảnh · kho lỗi ═══
  muc('[B] Danh sách chỉ đọc cột nhỏ · kho lỗi không làm chết danh sách');
  await chay('B', async () => {
    for (const L of LOAI) await tai(L, png(GIOI_HAN, `lon_${L.loai}`), { kieu: 'image/png' });
    sqlDoc.length = 0;
    let tongByte = 0;
    for (const L of LOAI) for (const u of L.ds) { const r = await goi('GET', L.tien + u, { tk: tkChu }); tongByte += r.buf.length; }
    const cauAnh = sqlDoc.filter((s) => /pos_anh_the/.test(s));
    k('B1 mỗi danh sách có MỘT câu đọc pos_anh_the (cả 4 loại dùng), không câu nào đọc du_lieu', cauAnh.length >= 6 && !sqlDoc.some((s) => /du_lieu/i.test(s)), `${cauAnh.length} câu · ${sqlDoc.filter((s) => /du_lieu/i.test(s)).length} đọc du_lieu`);
    k('B2 4 ảnh 200 KB trong kho nhưng 6 lời đáp danh sách < 20 KB (không kéo byte ảnh)', tongByte < 20 * KB, `${tongByte} byte`);
    dieu.gay = true;
    const gl = await goi('GET', duongDoc(LOAI[0], ID, phienBan(png(GIOI_HAN, 'lon_nap'))));
    const dsLoi = await Promise.all(LOAI.map(async (L) => { const r = await goi('GET', L.tien + L.ds[0], { tk: tkChu }); return { s: r.status, x: L.lay(r.j) }; }));
    dieu.gay = false;
    k('B3 kho mất kết nối khi đọc ảnh → 503 KHO_MAT_KET_NOI (không lộ lời máy)', la(gl, 503, 'KHO_MAT_KET_NOI'), moTa(gl));
    k('B4 kho ảnh hỏng → danh sách VẪN 200, `anh` null (menu / màn Bán hàng không được chết vì ảnh)', dsLoi.every((d) => d.s === 200 && d.x && d.x.anh === null), js(dsLoi.map((d) => d.s)));
    dieu.gay = true;
    const ghiLoi = [], ghiChung = [];
    for (const L of LOAI) ghiLoi.push([await tai(L, png(3000, `loi_${L.loai}`)), await xoa(L)]);
    dieu.chung = true;
    for (const L of LOAI) ghiChung.push([await tai(L, png(3000, `chung_${L.loai}`)), await xoa(L)]);
    dieu.gay = false; dieu.chung = false;
    k('B5 kho mất kết nối lúc GHI ảnh (PUT và DELETE, 4 loại) → 503 KHO_MAT_KET_NOI (loiGhi — không tự chế 500)', ghiLoi.every(([p, d]) => la(p, 503, 'KHO_MAT_KET_NOI') && la(d, 503, 'KHO_MAT_KET_NOI')), js(ghiLoi.map(([p, d]) => [p.status, d.status])));
    k('B5b lỗi lạ lúc GHI ảnh → 500 LOI_MAY_CHU, KHÔNG lộ lời lỗi máy (không `err.message` ra ngoài)', ghiChung.every(([p, d]) => la(p, 500, 'LOI_MAY_CHU') && la(d, 500, 'LOI_MAY_CHU') && !/bí mật|chi tiết/.test(JSON.stringify(p.j) + JSON.stringify(d.j))), js(ghiChung.map(([p, d]) => [p.status, d.status, p.j.error])));
    for (const L of LOAI) await xoa(L);
  });

  // ═══ [A7] Nhóm món: xoá nhóm → ảnh đi theo; xoá bị chặn → ảnh còn ═══
  muc('[A7] Nhóm món — xoá nhóm có ảnh');
  await chay('A7', async () => {
    const N = LOAI[3];
    await themNhom(5002, 'nm_xoa_co_anh'); await themNhom(5003, 'nm_xoa_khong_anh'); await themNhom(5004, 'nm_con_mon');
    await db.run("INSERT INTO pos_products (id, code, name, category, price, is_active, sx_product_type, sx_product_id) VALUES (5004, 'ANHTHE1_CM', 'Món trong nhóm', 'nm_con_mon', 1000, 1, 'tea', 9004)");
    const A = png(2500, 'n');
    k('A7a ghi ảnh cho nhóm theo MÃ (URL) — dòng lưu theo id nhóm', la(await tai(N, A, { ma: 'nm_xoa_co_anh' }), 200) && (await soHang('nhom', 5002)) === 1 && (await soHang('nhom', 5001)) === 0);
    await tai(N, A, { ma: 'nm_con_mon' });
    const x1 = await goi('DELETE', '/api/pos/products/nhom/nm_xoa_co_anh', { tk: tkChu });
    k('A7b xoá nhóm có ảnh → 200 và ảnh đi theo (không dòng mồ côi)', la(x1, 200) && (await soHang('nhom', 5002)) === 0, `${moTa(x1)} · ${await soHang('nhom', 5002)} dòng`);
    const x2 = await goi('DELETE', '/api/pos/products/nhom/nm_con_mon', { tk: tkChu });
    k('A7c xoá nhóm còn món → 409 NHOM_CON_MON và ảnh CÒN NGUYÊN (huỷ cả giao dịch)', la(x2, 409, 'NHOM_CON_MON') && (await soHang('nhom', 5004)) === 1, `${moTa(x2)} · ${await soHang('nhom', 5004)} dòng`);
    const x3 = await goi('DELETE', '/api/pos/products/nhom/nm_xoa_khong_anh', { tk: tkChu });
    k('A7d K5: xoá nhóm KHÔNG có ảnh vẫn 200 (luồng cũ không bị chặn)', la(x3, 200), moTa(x3));
    const dsN = (await goi('GET', '/api/pos/products/nhom', { tk: tkChu })).j.data || [];
    const m = dsN.find((g) => g.ma === 'nm_con_mon');
    k('A7e GET /products/nhom: mỗi nhóm có `anh` (đường dẫn hoặc null) và KHÔNG lộ `id`', dsN.length > 0 && dsN.every((g) => 'anh' in g && !('id' in g)) && m && m.anh && m.anh.startsWith('/api/pos/products/nhom/anh/5004/'), js(m));
  });

  // ═══ [K5] Luồng cũ phải KHÔNG bị chặn · App KH không có ảnh ═══
  muc('[K5] Luồng cũ không bị chặn');
  await chay('K5', async () => {
    const png1 = png(2000, 'mon');
    const rm = await goi('PUT', `/api/pos/products/${ID}/anh`, { tk: tkChu, kieu: 'image/png', than: png1 });
    const gm = await goi('GET', `/api/pos/products/anh/${ID}/${phienBan(png1)}`);
    k('K5a ảnh MÓN (PUT /:id/anh + GET /anh/:id/:pb) vẫn chạy', la(rm, 200) && la(gm, 200) && gm.buf.equals(png1), `${moTa(rm)} / ${moTa(gm)}`);
    const rn = await goi('PUT', '/api/pos/products/nhom/nm_con_mon', { tk: tkChu, kieu: 'application/json', than: JSON.stringify({ ten: 'Nhóm đổi tên' }) });
    k('K5b PUT /products/nhom/:ma (đổi tên) vẫn 200', la(rn, 200), moTa(rn));
    const bc = await goi('GET', '/api/pos/products/nhom/ban-chay', { tk: tkChu }), xt = await goi('GET', '/api/pos/products/nhom/xem-truoc', { tk: tkChu });
    k('K5c GET /nhom/ban-chay và /nhom/xem-truoc vẫn 200', la(bc, 200) && la(xt, 200), `${bc.status}/${xt.status}`);
    const p1 = await goi('PUT', `/api/pos/goi-nap/${ID}`, { kieu: 'application/json', than: '{}' });
    const p2 = await goi('PUT', `/api/pos/gift-card/menh-gia/${ID}`, { kieu: 'application/json', than: '{}' });
    const p3 = await goi('DELETE', `/api/pos/tiers/${ID}`);
    k('K5d đường PUT /goi-nap/:id · PUT /menh-gia/:id · DELETE /tiers/:id vẫn tới được (401 chứ không 404 / bị cửa ảnh nuốt)', p1.status === 401 && p2.status === 401 && p3.status === 401, `${p1.status}/${p2.status}/${p3.status}`);
    await tai(LOAI[0], png(2000, 'kh'));
    const kh = await goi('GET', '/api/kh/goi-nap');
    const dsKh = kh.j.data || [];
    // ANH-APP-1 (hợp đồng v43, chủ quán 07.12 "thêm ở POS là App tự có"): App KH NAY thấy `anh` của gói — LUAT §6.8 bài sửa thường (đỏ trên gốc ANH-THE-1)
    const gKh = dsKh.find((g) => g.ma === ID);
    k('K5e App KH /api/kh/goi-nap: ĐÚNG 5 trường { ma, ten, tra, vao, anh } — anh = đường công khai có phiên bản (không lộ byte / cờ / người sửa)',
      la(kh, 200) && !!gKh && dsKh.every((g) => js(Object.keys(g).sort()) === js(['anh', 'ma', 'ten', 'tra', 'vao'])) && gKh.anh === duongDoc(LOAI[0], ID, phienBan(png(2000, 'kh'))), `${moTa(kh)} ${js(gKh || dsKh[0])}`);
    await xoa(LOAI[0]);
  });

  sv.close();

  // ═══ [A3/A4] Giao diện ═══
  muc('[A3/A4/A7] Giao diện — ô ảnh, thẻ bán hàng, tab nhóm, ba màn Cài đặt');
  await chay('UI', async () => {
    const tepAnh = path.join(CLIENT, 'pages', 'BanHang', 'AnhMon.jsx');
    const nguon = doc(tepAnh);
    const T = await veThat();
    for (const ten of ['OAnhThe', 'AnhTab', 'BieuTuongThe']) k(`UI0 AnhMon.jsx xuất ${ten}`, T.co(ten));
    const URL1 = '/api/pos/goi-nap/anh/5/0123456789ab';
    for (const loai of ['nap', 'gift', 'hang']) {
      const o = T.ve('OAnhThe', { loai, ma: 5, anh: URL1, ten: 'Gói', laChu: true, onDoi() {} });
      k(`A3a ô ảnh ${loai}: chủ quán có ảnh → <img> đúng đường dẫn + ô chọn tệp + nút Xoá ảnh`, new RegExp(`<img[^>]+src="${URL1}"`).test(o) && /type="file"/.test(o) && /Xoá ảnh/.test(o), o.slice(0, 160));
      const x = T.ve('OAnhThe', { loai, ma: 5, anh: URL1, ten: 'Gói', laChu: false, onDoi() {} });
      k(`A3b ô ảnh ${loai}: không phải chủ quán → thấy ảnh, KHÔNG ô chọn tệp, KHÔNG nút Xoá`, new RegExp(`<img[^>]+src="${URL1}"`).test(x) && !/type="file"/.test(x) && !/Xoá ảnh/.test(x), x.slice(0, 160));
      const t = T.ve('OAnhThe', { loai, ma: 5, anh: null, ten: 'Gói', laChu: true, onDoi() {} });
      k(`A3c ô ảnh ${loai}: chưa ảnh → biểu tượng mặc định (không ô trống), có ô chọn tệp, KHÔNG nút Xoá`, /<svg/.test(t) && !/<img/.test(t) && /type="file"/.test(t) && !/Xoá ảnh/.test(t), t.slice(0, 160));
    }
    const bt = ['nap', 'gift', 'hang'].map((loai) => T.ve('BieuTuongThe', { loai, co: 40 }));
    k('A4a biểu tượng mặc định: ví · quà · thẻ — ba hình KHÁC nhau', /wallet/i.test(bt[0]) && /gift/i.test(bt[1]) && /credit-card/i.test(bt[2]) && new Set(bt).size === 3, bt.map((h) => (h.match(/lucide-[a-z-]+/) || [''])[0]).join(' | '));
    const am1 = T.ve('default', { anh: URL1, nhom: undefined, kich: 96, bieuTuong: T.ve('BieuTuongThe', { loai: 'nap', co: 40 }) });
    const am2 = T.ve('default', { anh: null, kich: 96, bieuTuong: '[[BIEU-TUONG]]' });
    const am3 = T.ve('default', { anh: null, nhom: 'tea', kich: 96 });
    k('A4b thẻ có ảnh → <img> đúng đường dẫn (không biểu tượng)', new RegExp(`<img[^>]+src="${URL1}"`).test(am1) && !/lucide-wallet/.test(am1), am1.slice(0, 120));
    k('A4c thẻ chưa ảnh có biểu tượng truyền vào → vẽ biểu tượng, KHÔNG hình ly', /\[\[BIEU-TUONG\]\]/.test(am2) && !/<ellipse/.test(am2), am2.slice(0, 120));
    k('A4d món KHÔNG truyền biểu tượng → vẫn hình ly như cũ (mặc định không đổi)', /<ellipse/.test(am3) && !/<img/.test(am3), am3.slice(0, 120));
    const tab1 = T.ve('AnhTab', { anh: '/api/pos/products/nhom/anh/3/0123456789ab', children: '[[LY]]' }), tab2 = T.ve('AnhTab', { anh: null, children: '[[LY]]' });
    k('A7f tab nhóm: có ảnh → <img>; không ảnh → hình ly như hôm nay', /<img[^>]+src="\/api\/pos\/products\/nhom\/anh\/3\/0123456789ab"/.test(tab1) && !/\[\[LY\]\]/.test(tab1) && /\[\[LY\]\]/.test(tab2) && !/<img/.test(tab2), `${tab1.slice(0, 80)} || ${tab2.slice(0, 50)}`);
    const api = doc(path.join(CLIENT, 'utils', 'api.js'));
    const khongChu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    const thanTai = api.slice(api.indexOf('tai: async'), api.indexOf('tai: async') + 400);
    k('A3d anhTheApi.tai thu nhỏ bằng thuNhoAnh(…, ANH_MON) (1000 × 1000 như ảnh món, không tự chép cỡ) rồi gửi qua gui; ô ảnh gọi api.tai',
      api.includes('tai: async') && /thuNhoAnh\([^)]*ANH_MON\)/.test(thanTai) && /anhTheApi\.gui\(/.test(thanTai) && !/\b1000\b/.test(khongChu(thanTai)) && /api\.tai\(/.test(nguon) && !/\b1000\b/.test(khongChu(nguon)));
    k('A3z AnhMon.jsx KHÔNG nhập utils/api / Kho/anh (các bài thử cũ dựng riêng nó bằng esbuild — nhập vào là vỡ ÂM THẦM); api do màn cha đưa vào', !/from '[^']*(utils\/api|Kho\/anh)'/.test(nguon));
    k('A3e api.js có anhTheApi: PUT thân thô + DELETE cho 4 loại (/goi-nap, /gift-card/menh-gia, /tiers, /products/nhom)',
      /export const anhTheApi/.test(api) && ['/goi-nap/', '/gift-card/menh-gia/', '/tiers/', '/products/nhom/'].every((p) => api.slice(api.indexOf('export const anhTheApi') - 700, api.indexOf('export const anhTheApi') + 900).includes(p))
      && /gui: [^\n]*method: 'PUT'[^\n]*body: khoi/.test(api) && /xoa: [^\n]*api\.delete\(DUONG_ANH_THE\[loai\]\(ma\)\)/.test(api));

    // Ba màn Cài đặt — dựng thật: mỗi dòng một <OAnhThe> đúng loại / mã / ảnh; chỉ chủ quán sửa; đổi xong dòng cập nhật
    const MAN = [
      { tep: 'GoiNap.jsx', loai: 'nap', tra: (ten) => (ten === 'goiNap.tatCa' ? [{ id: 7, ten: 'Nạp 1', khach_tra: 100000, vao_tk: 110000, is_active: 1, thu_tu: 0, anh: '/a/1' }, { id: 8, ten: 'Nạp 2', khach_tra: 200000, vao_tk: 200000, is_active: 1, thu_tu: 0, anh: null }] : {}) },
      { tep: 'GiftCard.jsx', loai: 'gift', tra: (ten) => (ten === 'gift.tatCa' ? { data: [{ id: 7, ten: 'G1', khach_tra: 100000, vao_tk: 100000, is_active: 1, thu_tu: 0, anh: '/a/1' }, { id: 8, ten: 'G2', khach_tra: 50000, vao_tk: 50000, is_active: 1, thu_tu: 0, anh: null }] } : ten === 'gift.caiDat' ? { km_toi_da_thang: 1, han_thang: 12 } : {}) },
      { tep: 'HangThe.jsx', loai: 'hang', tra: (ten) => (ten === 'hang.ds' ? { data: { tiers: [{ id: 7, name: 'Vàng', sort_order: 2, discount_percent: 5, special_discount_percent: 0, cach_co: 'ban', goi: [], quyen_loi: '', anh: '/a/1' }, { id: 8, name: 'Bạc', sort_order: 1, discount_percent: 3, special_discount_percent: 0, cach_co: 'ban', goi: [], quyen_loi: '', anh: null }], round_to: 500, round_mode: 'nearest' } } : {}) },
    ];
    for (const m of MAN) {
      const man = await (await chayMan(path.join(CLIENT, 'pages', 'CaiDat', m.tep)))(m.tra, { role: 'owner' });
      let o = man.o();
      k(`A3f ${m.tep}: chủ quán — mỗi dòng MỘT ô ảnh loại "${m.loai}", đúng mã 7 / 8 và đúng ảnh`,
        o.length === 2 && o.every((e) => e.props.loai === m.loai && e.props.laChu === true) && o[0].props.ma === 7 && o[0].props.anh === '/a/1' && o[1].props.ma === 8 && o[1].props.anh === null,
        js(o.map((e) => [e.props.loai, e.props.ma, e.props.anh, e.props.laChu])));
      if (o[1]) { await o[1].props.onDoi('/a/moi'); await man.cho(); o = man.o(); }
      k(`A3g ${m.tep}: đổi ảnh xong dòng đó đổi theo (dòng khác giữ nguyên)`, o.length === 2 && o[1].props.anh === '/a/moi' && o[0].props.anh === '/a/1', js(o.map((e) => e.props.anh)));
      if (o[0]) { await o[0].props.onDoi(null); await man.cho(); o = man.o(); }
      k(`A3g2 ${m.tep}: xoá ảnh dòng 1 (onDoi(null)) → dòng 1 về không ảnh, dòng 2 giữ ảnh vừa đổi (ảnh cũ KHÔNG hiện lại)`, o.length === 2 && o[0].props.anh === null && o[1].props.anh === '/a/moi', js(o.map((e) => e.props.anh)));
      const khac = await (await chayMan(path.join(CLIENT, 'pages', 'CaiDat', m.tep)))(m.tra, { role: 'manager' });
      const ok = khac.o();
      k(`A3h ${m.tep}: quản lý / nhân viên — ô ảnh chỉ xem (laChu = false)`, ok.length === 2 && ok.every((e) => e.props.laChu === false), js(ok.map((e) => e.props.laChu)));
    }

    // Ô ảnh tự nó: chọn tệp → api.tai(loai, ma, tệp) → onDoi(đường dẫn mới); Xoá ảnh → api.xoa(loai, ma) → onDoi(null); lỗi → báo lỗi, KHÔNG đổi ảnh
    for (const loai of ['nap', 'gift', 'hang', 'nhom']) {
      const goiApi = []; const doi = []; let hong = false;
      const apiGia = { tai: async (...a) => { goiApi.push(['tai', ...a]); if (hong) throw new Error('mất mạng'); return { anh: '/a/moi' }; }, xoa: async (...a) => { goiApi.push(['xoa', ...a]); if (hong) throw new Error('mất mạng'); return {}; } };
      const man = await (await chayMan(tepAnh, 'OAnhThe'))(() => null, {}, { api: apiGia, loai, ma: 7, anh: '/a/cu', ten: 'Gói thử', laChu: true, onDoi: (a) => doi.push(a) });
      const tim = (f) => { const x = man.cay(); return (function duyet(n, ra) { if (Array.isArray(n)) n.forEach((y) => duyet(y, ra)); else if (n && typeof n === 'object' && n.props) { if (f(n)) ra.push(n); duyet(n.props.children, ra); } return ra; })(x, [])[0]; };
      const nut = () => tim((e) => e.type === 'button' && e.props.children === 'Xoá ảnh'), chon = () => tim((e) => e.type === 'input' && e.props.type === 'file');
      const tep = { name: 'a.png' };
      await chon().props.onChange({ target: { files: [tep], value: 'x' } }); await man.cho();
      k(`A3i ô ảnh ${loai}: chọn tệp → api.tai("${loai}", 7, tệp) đúng MỘT lần, rồi onDoi(đường dẫn máy chủ trả)`, js(goiApi) === js([['tai', loai, 7, tep]]) && js(doi) === js(['/a/moi']), js([goiApi, doi]));
      await nut().props.onClick(); await man.cho();
      k(`A3j ô ảnh ${loai}: bấm Xoá ảnh → api.xoa("${loai}", 7) đúng MỘT lần, rồi onDoi(null)`, js(goiApi.slice(1)) === js([['xoa', loai, 7]]) && js(doi) === js(['/a/moi', null]), js([goiApi, doi]));
      hong = true; goiApi.length = 0; doi.length = 0; globalThis.__AT.bao.length = 0;
      await chon().props.onChange({ target: { files: [tep], value: 'x' } }); await man.cho();
      await nut().props.onClick(); await man.cho();
      k(`A3k ô ảnh ${loai}: máy chủ lỗi → báo lỗi 2 lần, KHÔNG gọi onDoi (ảnh trên màn không đổi oan)`, doi.length === 0 && globalThis.__AT.bao.filter((b) => b[0] === 'loi').length === 2, js([doi, globalThis.__AT.bao]));
    }

    // Màn Bán hàng (tệp quá lớn để dựng — khoá nhánh vẽ bằng mẫu nguồn, mỗi nhóm một mẫu riêng)
    const bh = doc(path.join(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'));
    const khoi = (dau, cuoi) => { const a = bh.indexOf(dau); const b = bh.indexOf(cuoi, a + dau.length); return a >= 0 && b > a ? bh.slice(a, b) : ''; };
    const kNap = khoi('nhom === NHOM_NAP && dsGoiNap.map', 'nhom === NHOM_GIFT && dsGift.map'), kGift = khoi('nhom === NHOM_GIFT && dsGift.map', 'nhom === NHOM_THE && dsGoiThe'),
      kThe = khoi('nhom === NHOM_THE && dsGoiThe', 'nhom !== NHOM_NAP && nhom !== NHOM_GIFT'), kCap = kThe.slice(kThe.indexOf('hangChiCap'));
    k('A4e Bán hàng › Nạp tiền: thẻ vẽ <AnhMon> với ảnh của gói + biểu tượng ví', /<AnhMon\b[^>]*anh=\{g\.anh\}/.test(kNap) && /<BieuTuongThe loai="nap"/.test(kNap), kNap.slice(0, 80));
    k('A4f Bán hàng › Gift card: thẻ vẽ <AnhMon> với ảnh của mệnh giá + biểu tượng quà', /<AnhMon\b[^>]*anh=\{g\.anh\}/.test(kGift) && /<BieuTuongThe loai="gift"/.test(kGift), kGift.slice(0, 80));
    k('A4g Bán hàng › Thẻ thành viên: cả thẻ bán (tier.anh) lẫn thẻ chỉ cấp (t.anh) vẽ <AnhMon> + biểu tượng thẻ', /<AnhMon\b[^>]*anh=\{tier\.anh\}/.test(kThe) && /<AnhMon\b[^>]*anh=\{t\.anh\}/.test(kCap) && (kThe.match(/<BieuTuongThe loai="hang"/g) || []).length === 2, kThe.slice(0, 80));
    k('A4h luật bấm / giá không đổi: vẫn chamNap(g) · chamGiftQuay(g) · chamThe(tier, { so_thang, gia })', /onClick=\{\(\) => chamNap\(g\)\}/.test(kNap) && /onClick=\{\(\) => chamGiftQuay\(g\)\}/.test(kGift) && /onClick=\{\(\) => chamThe\(tier, \{ so_thang, gia \}\)\}/.test(kThe));
    k('A7g tab nhóm dùng <AnhTab> với ảnh nhóm (mẫu nguồn)', /<AnhTab\b[^>]*anh=\{anhNhom\[n\]\}[^>]*>\s*<HinhLy\b/.test(bh) && /api\.get\('\/products\/nhom'\)/.test(bh), '');   // <HinhLy còn trong nguồn: thu_GIAODIEN4 D3a
    // A7h: CHẠY biểu thức dựng bản đồ ảnh nhóm của BanHangMoi (đột biến đổi khoá / bộ lọc / cắt rỗng phải đỏ) — lấy đúng đối số của setAnhNhom(...)
    const iBd = bh.indexOf('setAnhNhom(Object.fromEntries');
    let bieuThuc = '';
    if (iBd >= 0) { let sau = 0; for (let i = iBd + 'setAnhNhom'.length; i < bh.length; i++) { if (bh[i] === '(') sau++; else if (bh[i] === ')' && --sau === 0) { bieuThuc = bh.slice(iBd + 'setAnhNhom('.length, i); break; } } }
    let banDo = null; try { banDo = bieuThuc && new Function('r', `return ${bieuThuc};`)({ data: [{ ma: 'tea', ten: 'Trà', anh: '/a/tea' }, { ma: 'coffee', ten: 'Cà phê', anh: null }, { ma: 'juice', ten: 'Nước ép', anh: '/a/juice' }] }); } catch (e) { banDo = String(e); }
    k('A7h bản đồ ảnh nhóm ở Bán hàng: khoá = MÃ nhóm, chỉ nhóm CÓ ảnh (nhóm không ảnh vắng mặt → tab giữ hình ly)', js(banDo) === js({ tea: '/a/tea', juice: '/a/juice' }), js(banDo));

    // A7i–A7n: ô ảnh nhóm trong hộp sửa nhóm của Kho › Món & công thức (DanhSachMon.jsx) — dựng thật bằng bộ hook giả; ảnh đọc từ GET /products/nhom
    const dlKho = { nhom_mon: [{ id: 1, ma: 'nm_tra', ten: 'Trà', thu_tu: 1, hien_quay: 1, hien_app: 1, co_dinh: false, goc: false },
      { id: 2, ma: 'nm_ep', ten: 'Nước ép', thu_tu: 2, hien_quay: 1, hien_app: 1, co_dinh: false, goc: false }], san_pham: [], da_xoa: [] };
    const traKho = (ten, u) => Promise.resolve(ten !== 'get' ? {} : u === '/products/nhom' ? { data: [{ ma: 'nm_tra', ten: 'Trà', anh: '/a/tra' }, { ma: 'nm_ep', ten: 'Nước ép', anh: null }] }
      : u === '/kho/mon-chua-san' ? { mon: [], so: 0 } : u === '/products/nhom/xem-truoc' ? { data: [] } : {});
    const moKho = async (role) => (await chayMan(path.join(CLIENT, 'pages', 'Kho', 'DanhSachMon.jsx')))(traKho, { role }, { dl: dlKho, quanLy: true, onMo: () => {}, onThem: () => {}, tai: () => {} });
    const timK = (cay, f) => (function duyet(n, ra) { if (Array.isArray(n)) n.forEach((y) => duyet(y, ra)); else if (n && typeof n === 'object' && n.props) { if (f(n)) ra.push(n); duyet(n.props.children, ra); } return ra; })(cay, []);
    const bamK = (man, nhan) => { const b = timK(man.cay(), (e) => e.type === 'button' && (e.props['aria-label'] === nhan || e.props.children === nhan))[0]; if (b) b.props.onClick(); return !!b; };
    const kho = await moKho('owner');
    k('A7n màn Kho đọc ảnh nhóm từ GET /products/nhom (nguồn có `anh`; /kho không có)', kho.goi().some((g) => g[0] === 'get' && g[1] === '/products/nhom'), js(kho.goi()));
    const dongK = !kho.o().length;
    bamK(kho, 'Sửa nhóm Trà');
    let oK = kho.o();
    k('A7i chủ quán mở ✎ nhóm có ảnh → đúng MỘT ô ảnh loại "nhom", mã = MÃ nhóm, đúng ảnh, sửa được (chưa mở hộp → không ô nào)',
      dongK && oK.length === 1 && oK[0].props.loai === 'nhom' && oK[0].props.ma === 'nm_tra' && oK[0].props.anh === '/a/tra' && oK[0].props.laChu === true && oK[0].props.api && typeof oK[0].props.api.tai === 'function',
      js(oK.map((e) => [e.props.loai, e.props.ma, e.props.anh, e.props.laChu])));
    bamK(kho, 'Huỷ'); bamK(kho, 'Sửa nhóm Nước ép'); oK = kho.o();
    k('A7j nhóm CHƯA có ảnh → ô ảnh null (hình ly mặc định), mã đúng nhóm đang sửa', oK.length === 1 && oK[0].props.ma === 'nm_ep' && oK[0].props.anh === null, js(oK.map((e) => [e.props.ma, e.props.anh])));
    if (oK[0]) { oK[0].props.onDoi('/a/ep-moi'); await kho.cho(); }
    oK = kho.o(); const sauDoi = oK[0] && oK[0].props.anh;
    bamK(kho, 'Huỷ'); bamK(kho, 'Sửa nhóm Trà'); oK = kho.o(); const traGiu = oK[0] && oK[0].props.anh;
    if (oK[0]) { oK[0].props.onDoi(null); await kho.cho(); }
    oK = kho.o(); const traXoa = oK[0] ? oK[0].props.anh : 'không ô';
    bamK(kho, 'Huỷ'); bamK(kho, 'Sửa nhóm Nước ép'); oK = kho.o(); const epGiu = oK[0] && oK[0].props.anh;
    k('A7k đổi ảnh xong ô đổi theo, nhóm khác giữ ảnh; xoá ảnh → null (ảnh cũ KHÔNG hiện lại)', sauDoi === '/a/ep-moi' && traGiu === '/a/tra' && traXoa === null && epGiu === '/a/ep-moi', js([sauDoi, traGiu, traXoa, epGiu]));
    const khoQl = await moKho('manager');
    bamK(khoQl, 'Sửa nhóm Trà'); oK = khoQl.o();
    k('A7l quản lý (có quyền sửa món) mở ✎ → ô ảnh nhóm CHỈ XEM (laChu = false), vẫn thấy ảnh', oK.length === 1 && oK[0].props.laChu === false && oK[0].props.anh === '/a/tra', js(oK.map((e) => [e.props.laChu, e.props.anh])));
    const khoMoi = await moKho('owner');
    const coNut = bamK(khoMoi, '+ Nhóm mới');
    k('A7m "+ Nhóm mới" (nhóm chưa có mã) → KHÔNG ô ảnh (chưa có gì để gắn ảnh)', coNut && khoMoi.o().length === 0 && timK(khoMoi.cay(), (e) => e.type === 'button' && e.props.children === 'Huỷ').length === 1, js(khoMoi.o().length));
  });

  ket();
}

function ket() {
  k('CL (KHO-GON-3) danh sách món vẽ thật có ghi sổ chưa lưu cho ô tên nhóm món', (globalThis.__SO_CL || []).includes('kho-nhom-mon'));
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
