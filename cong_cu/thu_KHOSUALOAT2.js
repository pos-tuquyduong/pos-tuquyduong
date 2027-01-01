#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-SUA-LOAT-2 — bảng sửa hàng loạt: "Đang có" sửa nhiều dòng một lượt (chỉnh tồn tay hàng loạt, CÙNG giao dịch với ô thông tin) ·
 *  ô "Chọn tất cả" (chỉ dòng đang hiện) · bấm "Tên" sắp A→Z / Z→A.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHOSUALOAT2.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOSUALOAT1.js: database.js thật + libsql trên kho TẠM, route thật (kho) qua app.listen(0), JWT theo vai trò, TZ=UTC, đồng hồ giả
 *  (`datGio` = giờ Việt Nam). Màn: SuaLoat.jsx + chung.js dựng THẬT bằng esbuild (utils/api thay khối rỗng), vẽ tĩnh renderToStaticMarkup.
 *  Số mong đợi TÍNH TAY (ghi cạnh từng ca). Chip "g" = lưu kg, hiện g, he_so_doi 0,001 (tinh.DON_VI_CHIP).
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
const KD = path.join(CLIENT, 'pages', 'Kho');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khosualoat2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const DateGoc = Date;
let gioGia = null;
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length) super(...a); else super(gioGia ?? DateGoc.now()); }
  static now() { return gioGia ?? DateGoc.now(); }
};
const datGio = (vn) => { gioGia = vn ? DateGoc.parse(vn + '+07:00') : null; };

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_khosualoat2_' + DateGoc.now();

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

/** Dựng SuaLoat.jsx + chung.js thật (utils/api → khối rỗng) → { ve(props) → HTML, chung }. Khuôn thu_KHODONVI1.js / thu_ANHMON2.js. */
async function dungMan() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    stdin: { contents: `import C from ${js(path.join(KD, 'SuaLoat.jsx'))}; import * as chung from ${js(path.join(KD, 'chung.js'))};
      import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (p) => renderToStaticMarkup(createElement(C, p)); export { chung };`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'khong-api', setup(b) {
      b.onResolve({ filter: /utils\/api$/ }, () => ({ path: 'api', namespace: 'rong' }));
      b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: 'export const api = {};', loader: 'js' }));
    } }],
  });
  if (!globalThis.window) globalThis.window = { crypto: require('crypto').webcrypto };   // trình duyệt luôn có window (maGuiMoi đọc window.crypto)
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

/** Màn THẬT (SuaLoat.jsx / NguyenLieu.jsx) chạy với bộ hook tối giản (kho không có jsdom — khuôn khungManHinh của thu_VOUCHER2.js): gõ ô, bấm nút, tick,
 *  gọi onLuu của hộp xem lại; api.put ghi lại thân gửi (globalThis.__SL2.put), trả theo globalThis.__SL2.tra; api.get trả globalThis.__SL2.get(url).
 *  hieuUng: chạy hàm useEffect MỘT lần (NguyenLieu tải dữ liệu); voThem: thay thêm file con (vd SuaLoat → vỏ rỗng để đọc props nó nhận).
 *  Trả (props) → { cay, the, go, bam, luu, cho }. */
async function chayMan(tep = 'SuaLoat.jsx', { hieuUng = false, voThem = {} } = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })),
    useEffect(fn) { const s = slot(() => ({})); if (hieuUng && !s.da) { s.da = true; H.fx.push(fn); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__SL2 = { R, put: [], tra: () => Promise.resolve({}), get: () => ({}) };
  const vo = { 'utils/api': 'export const api = { put: (u, b) => { globalThis.__SL2.put.push(b); return globalThis.__SL2.tra(b); }, get: async (u) => globalThis.__SL2.get(u) };',
    'components/ThanhLuu': 'export const useChuaLuu = () => {};',   // KHO-GON-3: sổ chưa lưu — thử ở thu_KHOGON3
    'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = () => {};', 'thayDoiKho.js': 'export const datChuaLuu = () => {};',
    '/HopLyDo': 'export default function HopLyDo() { return null; }', '/HopHoi': 'export default function HopHoi() { return null; }',
    react: 'module.exports = globalThis.__SL2.R;', 'react/jsx-runtime': 'module.exports = globalThis.__SL2.R;', ...voThem };
  const khop = (p) => Object.keys(vo).find((k) => k === p || (/[/.]/.test(k) && p.endsWith(k)));
  const kq = await esbuild.build({
    stdin: { contents: `export { default } from ${js(path.join(KD, tep))};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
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
  const duyet = (x, f, kq2 = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, kq2)); else if (x && typeof x === 'object' && x.props) { if (f(x)) kq2.push(x); duyet(x.props.children, f, kq2); } return kq2; };
  const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : x && typeof x === 'object' ? chu(x.props?.children) : x == null || typeof x === 'boolean' ? '' : String(x));
  return (props) => {
    H.s = []; H.fx = []; globalThis.__SL2.put = [];   // mỗi lần dựng = một màn mới
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    const tim = (f) => duyet(ve(), f)[0]?.props;
    const the = (nhan) => tim((e) => e.type === 'input' && e.props['aria-label'] === nhan);
    return {
      cay: ve, the, tim,
      // KHO-DON-VI-2: ô số là thành phần OSoLuong (không dựng ra <input> ở khung này) — onChange(chữ gõ) nhận thẳng chữ
      go: (nhan, v) => { const e = duyet(ve(), (x) => x.props['aria-label'] === nhan && (x.type === 'input' || typeof x.type === 'function'))[0];
        return e?.type === 'input' ? e.props.onChange?.({ target: { value: v } }) : e?.props.onChange?.(v); },
      bam: (ten) => tim((e) => e.type === 'button' && chu(e.props.children).trim() === ten)?.onClick?.(),
      luu: async (lyDo) => { await tim((e) => typeof e.props.onLuu === 'function')?.onLuu(lyDo); ve(); },
      cho: () => new Promise((ok) => setTimeout(ok, 0)),
    };
  };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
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
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_sl2', 'manager'], ['nv', 'nv_sl2', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = { Authorization: 'Bearer ' + the[ai] };
      if (body) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}${r.id != null ? ' · id ' + r.id : ''}`;
  const quyen = (vai, ma, duoc) => ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', [vai, ma, duoc ? 1 : 0]);
  const dem = async (bang, dk = '1 = 1', a = []) => Number((await mot(`SELECT COUNT(*) AS n FROM ${bang} WHERE ${dk}`, a))?.n ?? -1);
  const demKK = () => dem('kho_phieu', "loai = 'KK'");
  const demDB = (loai) => dem('kho_dien_bien', 'loai = ?', [loai]);
  const demChot = () => dem('kho_chot', "che_do = 'chinhtay'");
  const giaNL = async (id) => Number((await mot('SELECT gia_nhap FROM kho_nguyen_lieu WHERE id = ?', [id]))?.gia_nhap);
  const docTon = () => goi('chu', 'GET', '/kho/ton');
  const tonNL = async (id) => gon((await docTon()).nguyen_lieu?.find((x) => x.id === id)?.ton);
  /** Dòng của phiếu KK mới nhất: Map nguyen_lieu_id → Σ so_luong (đơn vị lưu). */
  const kkMoi = async () => {
    const p = await mot("SELECT * FROM kho_phieu WHERE loai = 'KK' ORDER BY id DESC LIMIT 1");
    const d = p ? await q('SELECT nguyen_lieu_id, SUM(so_luong) AS n FROM kho_phieu_dong WHERE phieu_id = ? GROUP BY nguyen_lieu_id', [p.id]) : [];
    return { p, dong: new Map(d.map((x) => [Number(x.nguyen_lieu_id), gon(x.n)])) };
  };
  const luu = (ai, than) => goi(ai, 'PUT', '/kho/nguyen-lieu', than);
  let soMa = 0;
  const nhan = (id, luong) => goi('chu', 'POST', '/kho/phieu-nhan', { ma_gui: 'pn' + ++soMa, dong: [{ nguyen_lieu_id: id, luong, don_gia: 100000 }] });
  const LY = 'Kiểm kê đầu kỳ';
  /** Thân một lượt: thay_doi (ô thông tin) + chinh_ton + mốc đọc từ /kho/ton lúc gọi `moc` (truyền sẵn). */
  const than = (m, chinhTon, them = {}) => ({ ly_do: LY, chinh_ton: chinhTon, moc: m.moc, moc_luc: m.moc_luc, ...them });

  console.log('\nTHỬ KHO-SUA-LOAT-2 — "Đang có" sửa hàng loạt (một giao dịch) · chọn tất cả · sắp theo tên');
  datGio('2026-12-04T08:00:00');
  const taoNL = async (ten, chip) => Number((await goi('chu', 'POST', '/kho/nguyen-lieu', { ten, don_vi: chip })).id);
  const A = await taoNL('Táo đỏ', 'g');
  const B = await taoNL('Kỷ tử', 'g');
  const C = await taoNL('Đường phèn', 'g');
  const D = await taoNL('Ống hút', 'cái');
  const pA = await nhan(A, 3), pB = await nhan(B, 0.5), pC = await nhan(C, 1), pD = await nhan(D, 100);
  // giá đặt SAU phiếu nhận (nhận hàng có giá tự kéo giá nhập theo lô mới — KHO-THE-1 1A)
  for (const [id, gia] of [[A, 180000], [B, 240000], [C, 40000], [D, 300]]) await ghiDb('UPDATE kho_nguyen_lieu SET gia_nhap = ? WHERE id = ?', [gia, id]);
  k('S0 dựng: 4 nguyên liệu (3 chip g = lưu kg / hiện g · 1 chip cái) + phiếu nhận Táo 3 kg · Kỷ tử 0,5 kg · Đường 1 kg · Ống hút 100',
    [A, B, C, D].every((x) => x > 0) && [pA, pB, pC, pD].every((r) => r.status === 200) && (await tonNL(A)) === 3, js([pA.status, pB.status, await tonNL(A)]));
  const nl0 = await mot('SELECT don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE id = ?', [A]);
  k('S0b Táo đỏ lưu kg · hiện g · he_so_doi 0,001 (ca kg ↔ g)', nl0?.don_vi_luu === 'kg' && nl0?.don_vi_hien === 'g' && Number(nl0?.he_so_doi) === 0.001, js(nl0));

  // ════════ A2 / A3 — một lượt: ô giá + "Đang có" hai dòng (kg ↔ g, giảm + tăng) ════════
  muc('A2 / A3 · một lượt gộp ô thông tin + "Đang có"');
  let m = await docTon();
  const [kk0, sua0, ct0, chot0] = [await demKK(), await demDB('sua_nguyen_lieu'), await demDB('chinh_tay'), await demChot()];
  const t1 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 2000, don_vi: 'g' }, { nguyen_lieu_id: B, so: 800, don_vi: 'g' }],
    { thay_doi: [{ id: A, gia_nhap: { cu: 180000, moi: 189000 } }], ma_gui: 't1' }));
  const kk1 = await kkMoi();
  k('T1 chủ quán một lượt: giá Táo 180.000 → 189.000 + "Đang có" Táo · Kỷ tử → 200, giá đổi, ĐÚNG một phiếu KK mới',
    t1.status === 200 && (await giaNL(A)) === 189000 && (await demKK()) - kk0 === 1, moTa(t1));
  // tính tay: Táo máy 3 kg, gõ 2000 g = 2 kg → −1 kg; Kỷ tử 0,5 kg, gõ 800 g = 0,8 kg → +0,3 kg
  k('T4 kg ↔ g: Táo 3 kg, gõ 2.000 g → dòng KK −1 (kg) · tồn còn 2', kk1.dong.get(A) === -1 && (await tonNL(A)) === 2, js([...kk1.dong]));
  const lo1 = await mot('SELECT so_luong FROM kho_lo WHERE phieu_id = ? AND nguyen_lieu_id = ?', [kk1.p?.id, B]);
  k('T5 tăng: Kỷ tử 0,5 → gõ 800 g → lô MỚI +0,3 kg của phiếu KK · tồn 0,8', gon(lo1?.so_luong) === 0.3 && kk1.dong.get(B) === 0.3 && (await tonNL(B)) === 0.8, js(lo1));
  k('T10 phiếu KK ghi chú "Chỉnh tồn tay", lý do "Kiểm kê đầu kỳ", đã duyệt', kk1.p?.ghi_chu === 'Chỉnh tồn tay' && kk1.p?.ly_do === LY && kk1.p?.trang_thai === 'da_duyet',
    js(kk1.p));
  const dbCt = await mot("SELECT * FROM kho_dien_bien WHERE loai = 'chinh_tay' ORDER BY id DESC LIMIT 1");
  k('T6 Diễn biến ĐÚNG một dòng chinh_tay, chú ý: "2 nguyên liệu: Táo đỏ 3 → 2; Kỷ tử 0.5 → 0.8 (Kiểm kê đầu kỳ)" + MỘT dòng sua_nguyen_lieu (ô giá)',
    (await demDB('chinh_tay')) - ct0 === 1 && (await demDB('sua_nguyen_lieu')) - sua0 === 1 && dbCt?.chi_tiet === '2 nguyên liệu: Táo đỏ 3 → 2; Kỷ tử 0.5 → 0.8 (Kiểm kê đầu kỳ)'
    && Number(dbCt?.chu_y) === 1 && Number(dbCt?.phieu_id) === Number(kk1.p?.id), js(dbCt));
  const chot1 = await mot("SELECT * FROM kho_chot WHERE che_do = 'chinhtay' ORDER BY id DESC LIMIT 1");
  let anh1 = []; try { anh1 = JSON.parse(chot1?.anh) || []; } catch { /* hỏng */ }
  k('T7 kho_chot MỘT dòng "chinhtay" cho cả lượt: ảnh 2 thứ (Táo chốt 2, Kỷ tử chốt 0,8), mã gửi t1, phiếu KK', (await demChot()) - chot0 === 1 && anh1.length === 2
    && anh1.find((a) => a.nguyen_lieu_id === A)?.chot === 2 && anh1.find((a) => a.nguyen_lieu_id === B)?.chot === 0.8 && chot1?.ma_gui === 't1'
    && Number(chot1?.phieu_id) === Number(kk1.p?.id), js(chot1));

  // ════════ A3 — dòng không đổi; lượt chỉ có "Đang có" ════════
  muc('A3 · dòng không đổi · lượt chỉ "Đang có"');
  m = await docTon();
  const [kk2, chot2, ct2] = [await demKK(), await demChot(), await demDB('chinh_tay')];
  const t8 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 2000, don_vi: 'g' }, { nguyen_lieu_id: D, so: 90, don_vi: 'cái' }], { thay_doi: [], ma_gui: 't8' }));   // ĐÚNG thân màn gửi (thanLuu luôn có thay_doi)
  const kk8 = await kkMoi();
  k('T23 lượt CHỈ có "Đang có" — thân màn thật thay_doi: [] → 200 (T9: không có thay_doi → 200)', t8.status === 200, moTa(t8));
  k('T8 dòng gửi bằng số máy (Táo 2.000 g = 2 kg) KHÔNG vào phiếu: phiếu KK mới chỉ dòng Ống hút −10', (await demKK()) - kk2 === 1 && kk8.dong.size === 1
    && kk8.dong.get(D) === -10 && (await tonNL(D)) === 90, js([...kk8.dong]));
  const chot8 = await mot("SELECT anh FROM kho_chot WHERE che_do = 'chinhtay' ORDER BY id DESC LIMIT 1");
  k('T8b dòng không chênh VẪN có trong ảnh kho_chot của lượt (Q14): 2 thứ', (await demChot()) - chot2 === 1 && (JSON.parse(chot8?.anh || '[]')).length === 2, chot8?.anh);
  k('T8c Diễn biến chỉ kể dòng chênh: "1 nguyên liệu: Ống hút 100 → 90 (Kiểm kê đầu kỳ)"', (await demDB('chinh_tay')) - ct2 === 1
    && (await mot("SELECT chi_tiet FROM kho_dien_bien WHERE loai = 'chinh_tay' ORDER BY id DESC LIMIT 1"))?.chi_tiet === '1 nguyên liệu: Ống hút 100 → 90 (Kiểm kê đầu kỳ)');
  m = await docTon();
  const [kk9, ct9, chot9] = [await demKK(), await demDB('chinh_tay'), await demChot()];
  const t9 = await luu('chu', than(m, [{ nguyen_lieu_id: A, thuc: 2 }, { nguyen_lieu_id: D, thuc: 90 }], { ma_gui: 't9' }));
  k('T9 mọi dòng đúng số máy → 200, phieu_id null, KHÔNG phiếu KK, KHÔNG Diễn biến chinh_tay, vẫn MỘT kho_chot', t9.status === 200 && t9.phieu_id === null
    && (await demKK()) === kk9 && (await demDB('chinh_tay')) === ct9 && (await demChot()) - chot9 === 1, moTa(t9) + js(t9));

  // ════════ A2 — một dòng sai → cả lượt không ghi ════════
  muc('A2 / A5 · một dòng sai → không dòng nào ghi');
  m = await docTon();
  const truoc = async () => [await demKK(), await demDB('chinh_tay'), await demDB('sua_nguyen_lieu'), await demChot(), await giaNL(B), await tonNL(A)];
  let t0 = await truoc();
  const t2 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 1500, don_vi: 'g' }, { nguyen_lieu_id: B, so: -1, don_vi: 'g' }],
    { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  k('T2 Kỷ tử gõ −1 (kèm ô giá + dòng Táo hợp lệ) → 400 KHO_SO_AM id = Kỷ tử; giá, tồn, phiếu, Diễn biến, kho_chot KHÔNG đổi',
    t2.status === 400 && t2.code === 'KHO_SO_AM' && t2.id === B && js(await truoc()) === js(t0), moTa(t2) + js(await truoc()));
  const t19 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 'abc', don_vi: 'g' }], { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  k('T19 gõ chữ "abc" → 400 KHO_SO_AM id = Táo, không ghi gì', t19.status === 400 && t19.code === 'KHO_SO_AM' && t19.id === A && js(await truoc()) === js(t0), moTa(t19));
  const t3 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 1500, don_vi: 'g' }], { thay_doi: [{ id: B, gia_nhap: { cu: 1, moi: 250000 } }] }));
  k('T3 ô giá 409 DA_CO_NGUOI_SUA (cu sai) kèm "Đang có" hợp lệ → tồn Táo KHÔNG ghi, không phiếu KK', t3.status === 409 && t3.code === 'DA_CO_NGUOI_SUA'
    && js(await truoc()) === js(t0), moTa(t3) + js(await truoc()));
  const t21a = await luu('chu', than(m, [{ san_pham_id: 1, thuc: 2 }], { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  const t21b = await luu('chu', than(m, [{ nguyen_lieu_id: A, thuc: 1 }, { nguyen_lieu_id: A, thuc: 2 }], { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  k('T21 dòng thành phẩm / gửi trùng nguyên liệu → 400 DONG_SAI (trùng: id = Táo), không ghi gì', t21a.status === 400 && t21a.code === 'DONG_SAI'
    && t21b.status === 400 && t21b.code === 'DONG_SAI' && t21b.id === A && js(await truoc()) === js(t0), moTa(t21a) + ' | ' + moTa(t21b));
  const t21c = await luu('chu', than(m, [{ nguyen_lieu_id: 99999, thuc: 1 }], { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  k('T21c nguyên liệu không có → 404 KHONG_THAY id 99999 (cùng mã chinhTay), không ghi gì', t21c.status === 404 && t21c.code === 'KHONG_THAY' && t21c.id === 99999
    && js(await truoc()) === js(t0), moTa(t21c));

  // ════════ A3 — tồn đổi giữa chừng / người khác vừa chỉnh ════════
  muc('A3 · 409 tồn đổi · vừa có người chỉnh');
  datGio('2026-12-04T08:10:00');   // BA mốc giờ khác nhau: mở màn 08:10 < huỷ 08:20 < lưu 08:30 (gocCua so huy_luc với moc_luc, KHÔNG với giờ lưu)
  m = await docTon();
  datGio('2026-12-04T08:20:00');
  const huy = await goi('chu', 'POST', `/kho/phieu/${pC.phieu?.id}/huy`, { ly_do: 'nhập nhầm' });   // huỷ phiếu nhận CŨ của Đường phèn SAU lúc mở màn
  t0 = await truoc();
  datGio('2026-12-04T08:30:00');
  const t11 = await luu('chu', than(m, [{ nguyen_lieu_id: B, so: 700, don_vi: 'g' }, { nguyen_lieu_id: C, so: 500, don_vi: 'g' }],
    { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  k('T11 huỷ phiếu nhận Đường phèn sau lúc mở → 409 KHO_TON_DOI id = Đường phèn; Kỷ tử (dòng hợp lệ trước nó) + giá KHÔNG ghi', huy.status === 200
    && t11.status === 409 && t11.code === 'KHO_TON_DOI' && t11.id === C && js(await truoc()) === js(t0), moTa(huy) + ' | ' + moTa(t11));
  datGio('2026-12-04T09:00:00');   // đồng hồ đi tiếp: phiếu huỷ lúc 08:20 nằm TRƯỚC mốc mới (gocCua so huy_luc >= moc_luc — cùng giây thì 409)
  m = await docTon();
  const ctD = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: D, thuc: 80, ly_do: 'đếm lại', moc: m.moc, moc_luc: m.moc_luc, ma_gui: 'ctD' });
  t0 = await truoc();
  const t12 = await luu('chu', than(m, [{ nguyen_lieu_id: B, so: 700, don_vi: 'g' }], { thay_doi: [{ id: B, gia_nhap: { cu: 240000, moi: 250000 } }] }));
  k('T12 vừa có phiếu KK sau mốc (chỉnh tay một thứ) → 409 KHO_DA_KIEM, không ghi gì', ctD.status === 200 && t12.status === 409 && t12.code === 'KHO_DA_KIEM'
    && js(await truoc()) === js(t0), moTa(ctD) + ' | ' + moTa(t12));
  const dbD = await mot("SELECT chi_tiet FROM kho_dien_bien WHERE loai = 'chinh_tay' ORDER BY id DESC LIMIT 1");
  k('K5b chỉnh tay MỘT thứ (thẻ / Tồn kho) vẫn như cũ: 200, Diễn biến "Ống hút 90 → 80 (đếm lại)"', ctD.status === 200 && dbD?.chi_tiet === 'Ống hút 90 → 80 (đếm lại)', js(dbD));

  // ════════ Hai người cùng bấm ════════
  muc('Hai người cùng bấm');
  await quyen('manager', 'kho_sua_nguyen_lieu', 1);
  await quyen('manager', 'kho_chinh_tay', 1);
  m = await docTon();
  const kk22 = await demKK();
  const [h1, h2] = await Promise.all([luu('chu', than(m, [{ nguyen_lieu_id: B, so: 700, don_vi: 'g' }], { ma_gui: 'h1' })),
    luu('ql', than(m, [{ nguyen_lieu_id: B, so: 600, don_vi: 'g' }], { ma_gui: 'h2' }))]);
  const tB = await tonNL(B);
  k('T22 chủ quán + quản lý cùng mốc cùng bấm → đúng MỘT 200, cái kia 409 KHO_DA_KIEM; MỘT phiếu KK, tồn Kỷ tử = số của người thắng',
    [h1.status, h2.status].sort().join() === '200,409' && [h1, h2].some((r) => r.code === 'KHO_DA_KIEM') && (await demKK()) - kk22 === 1
    && tB === (h1.status === 200 ? 0.7 : 0.6), moTa(h1) + ' | ' + moTa(h2) + ' · ' + tB);

  // ════════ maGui ════════
  muc('A3 · bấm đôi (ma_gui)');
  m = await docTon();
  const [kk13, chot13, sua13] = [await demKK(), await demChot(), await demDB('sua_nguyen_lieu')];
  const giaB = await giaNL(B);
  const bMG = than(m, [{ nguyen_lieu_id: B, so: 900, don_vi: 'g' }], { thay_doi: [{ id: B, gia_nhap: { cu: giaB, moi: giaB + 10000 } }], ma_gui: 'mg13' });
  const t13a = await luu('chu', bMG);
  const t13b = await luu('chu', bMG);
  k('T13 gửi HAI lần cùng ma_gui → lần 2 200 da_co; MỘT phiếu KK, MỘT kho_chot, giá ghi MỘT lần', t13a.status === 200 && t13b.status === 200 && t13b.da_co === true
    && (await demKK()) - kk13 === 1 && (await demChot()) - chot13 === 1 && (await demDB('sua_nguyen_lieu')) - sua13 === 1 && (await giaNL(B)) === giaB + 10000,
  moTa(t13a) + ' | ' + moTa(t13b) + js(t13b));
  const t14 = await luu('ql', bMG);
  k('T14 cùng ma_gui, NGƯỜI KHÁC → 409 MA_GUI_TRUNG', t14.status === 409 && t14.code === 'MA_GUI_TRUNG', moTa(t14));
  m = await docTon();
  t0 = await truoc();
  const t24 = await luu('chu', than(m, [{ nguyen_lieu_id: B, so: 950, don_vi: 'g' }], { ma_gui: 'pn1' }));   // 'pn1' = mã của phiếu nhận Táo đỏ (kho_phieu)
  k('T24 ma_gui đã dùng cho một phiếu nhận → 409 MA_GUI_TRUNG (không phải TEN_TRUNG), không ghi gì', t24.status === 409 && t24.code === 'MA_GUI_TRUNG'
    && js(await truoc()) === js(t0), moTa(t24));

  // ════════ A4 — quyền ════════
  muc('A4 · quyền');
  await quyen('manager', 'kho_chinh_tay', 0);
  m = await docTon();
  t0 = await truoc();
  const giaB2 = await giaNL(B);
  const t15 = await luu('ql', than(m, [{ nguyen_lieu_id: A, so: 1000, don_vi: 'g' }], { thay_doi: [{ id: B, gia_nhap: { cu: giaB2, moi: giaB2 + 1000 } }] }));
  k('T15 quản lý KHÔNG được chỉnh tay (có quyền sửa) gửi "Đang có" + ô giá → 403 KHONG_CO_QUYEN, không ghi gì', t15.status === 403 && t15.code === 'KHONG_CO_QUYEN'
    && js(await truoc()) === js(t0), moTa(t15));
  const k5c = await luu('ql', { thay_doi: [{ id: B, gia_nhap: { cu: giaB2, moi: giaB2 + 1000 } }], ly_do: 'Nhà cung cấp đổi giá' });
  k('K5c quản lý chỉ sửa ô thông tin (không "Đang có") vẫn lưu được như KHO-SUA-LOAT-1', k5c.status === 200 && (await giaNL(B)) === giaB2 + 1000, moTa(k5c));
  await quyen('manager', 'kho_chinh_tay', 1);
  m = await docTon();
  const t16 = await luu('ql', than(m, [{ nguyen_lieu_id: A, so: 1000, don_vi: 'g' }], { ma_gui: 't16' }));
  k('T16 quản lý ĐƯỢC chủ quán tick chỉnh tay → 200, Táo còn 1 kg', t16.status === 200 && (await tonNL(A)) === 1, moTa(t16));
  m = await docTon();
  const t17 = await luu('nv', than(m, [{ nguyen_lieu_id: A, so: 500, don_vi: 'g' }]));
  k('T17 nhân viên → 403 (ca canh K5 — QUAN_LY có sẵn)', t17.status === 403 && (await tonNL(A)) === 1, moTa(t17));
  t0 = await truoc();
  const t18 = await luu('chu', { ...than(m, [{ nguyen_lieu_id: A, so: 500, don_vi: 'g' }]), ly_do: '  ' });
  const t18b = await luu('chu', { ...than(m, [{ nguyen_lieu_id: A, so: 500, don_vi: 'g' }]), ly_do: 'x'.repeat(201) });
  const t18c = await luu('chu', { ...than(m, [{ nguyen_lieu_id: A, so: 500, don_vi: 'g' }]), ly_do: 'x'.repeat(200), ma_gui: 't18c' });
  k('T18 chỉ "Đang có", lý do trống → 400 THIEU_LY_DO, không ghi gì', t18.status === 400 && t18.code === 'THIEU_LY_DO', moTa(t18));
  k('T18b lý do 201 ký tự → 400 LY_DO_DAI · 200 ký tự (ngay trên ngưỡng) → 200', t18b.status === 400 && t18b.code === 'LY_DO_DAI' && t18c.status === 200
    && (await tonNL(A)) === 0.5, moTa(t18b) + ' | ' + moTa(t18c));

  // ════════ A5 — phiếu chờ duyệt (Q4 / Q11) ════════
  muc('A5 · phiếu chờ duyệt');
  const pC2 = await nhan(C, 1);
  const ps = await goi('nv', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ nguyen_lieu_id: C, luong: 0.2 }], ma_gui: 'psC' });
  m = await docTon();
  const kiemC = (m.ton_kiem || []).find((x) => x.nguyen_lieu_id === C);
  k('T20a dựng: Đường phèn nhận 1 kg + phát sinh CHỜ duyệt 0,2 kg → số máy chủ dùng (ton_kiem) 0,8', pC2.status === 200 && ps.status === 200 && kiemC?.ton === 0.8,
    moTa(ps) + js(kiemC));
  const t20 = await luu('chu', than(m, [{ nguyen_lieu_id: C, so: 700, don_vi: 'g' }], { ma_gui: 't20' }));
  const kk20 = await kkMoi();
  k('T20 gõ 700 g → chênh −0,1 kg (gốc 0,8 gồm phiếu chờ — Q4), KHÔNG −0,3 (bỏ phiếu chờ)', t20.status === 200 && kk20.dong.get(C) === -0.1, moTa(t20) + js([...kk20.dong]));

  // ════════ Vòng sửa 1 (soát vòng 1): tồn ra sau mốc · mã gửi của kiểm kê · lý do không phải chữ · nguyên liệu ngừng dùng ════════
  muc('Vòng sửa 1 · hien + chênh < 0 · ma_gui kiểm kê · ly_do số · ngừng dùng');
  m = await docTon();
  const psB = await goi('chu', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ nguyen_lieu_id: B, luong: 0.8 }], ma_gui: 'psB' });   // ra 0,8 SAU lúc mở màn
  const tonB25 = await tonNL(B);
  t0 = await truoc();
  const t25 = await luu('chu', than(m, [{ nguyen_lieu_id: B, so: 50, don_vi: 'g' }], { thay_doi: [], ma_gui: 't25' }));
  // tính tay: lúc mở 0,9 kg; gõ 50 g → chênh 0,05 − 0,9 = −0,85; máy giờ còn 0,1 → 0,1 − 0,85 = −0,75 < 0 → 409 (không ghi tồn âm)
  k('T25 phát sinh ra 0,8 kg Kỷ tử SAU lúc mở, gõ 50 g → 409 KHO_TON_DOI id = Kỷ tử; tồn 0,1 · phiếu KK · kho_chot KHÔNG đổi', psB.status === 200 && tonB25 === 0.1
    && t25.status === 409 && t25.code === 'KHO_TON_DOI' && t25.id === B && js(await truoc()) === js(t0) && (await tonNL(B)) === 0.1, moTa(psB) + ' | ' + moTa(t25) + ' · ' + tonB25);
  await ghiDb('UPDATE kho_nguyen_lieu SET dang_dung = 0 WHERE id = ?', [D]);
  m = await docTon();
  const k5e = await luu('chu', than(m, [{ nguyen_lieu_id: D, so: 70, don_vi: 'cái' }], { thay_doi: [], ma_gui: 'k5e' }));
  k('K5e nguyên liệu NGỪNG dùng vẫn chỉnh "Đang có" được: 200, Ống hút 80 → 70', k5e.status === 200 && (await tonNL(D)) === 70, moTa(k5e));
  const tk = (await docTon()).ton_kiem || [];
  const dsKiem = await goi('chu', 'GET', '/kho/kiem-ke?che_do=kiemke');
  const dongKiem = (dsKiem.dong || []).map((d) => (d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id, thuc: tk.find((x) => x.nguyen_lieu_id === d.nguyen_lieu_id)?.ton ?? 0 }
    : { san_pham_id: d.san_pham_id, thuc: tk.find((x) => x.san_pham_id === d.san_pham_id)?.ton ?? 0 }));
  const k5d = await goi('chu', 'POST', '/kho/kiem-ke', { che_do: 'kiemke', moc: dsKiem.moc, moc_luc: dsKiem.moc_luc, dong: dongKiem, ma_gui: 'kk-toi' });
  k('K5d kiểm kê tối chạy NGAY SAU một lượt chỉnh loạt (cùng giờ): 200', k5d.status === 200, moTa(k5d));
  m = await docTon();
  t0 = await truoc();
  const t26 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 400, don_vi: 'g' }], { thay_doi: [], ma_gui: 'kk-toi' }));
  k('T26 ma_gui đã dùng cho KIỂM KÊ TỐI (cùng người) → 409 MA_GUI_TRUNG, không trả "đã có", không ghi gì', t26.status === 409 && t26.code === 'MA_GUI_TRUNG' && !t26.da_co
    && js(await truoc()) === js(t0), moTa(t26));
  const t27 = await luu('chu', { ...than(m, [{ nguyen_lieu_id: A, so: 400, don_vi: 'g' }], { thay_doi: [], ma_gui: 't27' }), ly_do: 123 });
  k('T27 ly_do là SỐ (123), chỉ "Đang có" → 400 THIEU_LY_DO như ô thông tin (một hàm kiểm lý do), không ghi gì', t27.status === 400 && t27.code === 'THIEU_LY_DO'
    && js(await truoc()) === js(t0), moTa(t27));
  const t28 = await luu('chu', than(m, [{ nguyen_lieu_id: A, so: 400, don_vi: 'g' }], { thay_doi: { id: B }, ma_gui: 't28' }));
  k('T28 "Đang có" kèm thay_doi SAI DẠNG (object, không phải mảng) → 400 THAY_DOI_SAI như đường cũ, tồn KHÔNG ghi', t28.status === 400 && t28.code === 'THAY_DOI_SAI'
    && js(await truoc()) === js(t0), moTa(t28));

  // ════════ K5a — thân KHÔNG có chinh_ton: y như KHO-SUA-LOAT-1 ════════
  muc('K5 · đường cũ');
  const giaD = await giaNL(D);
  const k5a = await luu('chu', { thay_doi: [{ id: D, gia_nhap: { cu: giaD, moi: 400 } }], ly_do: 'Nhà cung cấp đổi giá' });
  const k5aSai = await luu('chu', { thay_doi: [], ly_do: 'x' });
  k('K5a PUT không chinh_ton: 200 sửa giá; thay_doi rỗng vẫn 400 THAY_DOI_SAI như cũ', k5a.status === 200 && (await giaNL(D)) === 400 && k5aSai.status === 400
    && k5aSai.code === 'THAY_DOI_SAI', moTa(k5a) + ' | ' + moTa(k5aSai));

  // ════════ Màn: SuaLoat.jsx + chung.js thật ════════
  muc('Màn · SuaLoat.jsx + chung.js');
  let M = {};
  try { M = await dungMan(); } catch (e) { k('dựng SuaLoat.jsx', false, e.message); }
  const ch = M.chung || {};
  const ham = (ten) => (typeof ch[ten] === 'function' ? ch[ten] : () => undefined);
  const nlMan = [{ id: 1, ten: 'Táo đỏ', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, dang_dung: 1 },
    { id: 2, ten: 'Đường phèn', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, dang_dung: 1 }];
  const tonMan = new Map([[1, { id: 1, ton: 3, ton_hien: 3000 }], [2, { id: 2, ton: 1, ton_hien: 1000 }]]);
  const kiem = (duoc) => ({ duoc_chinh_tay: duoc, ton_kiem: duoc ? [{ nguyen_lieu_id: 2, ton: 0.8, cho: -0.2 }] : undefined, moc: 5, moc_luc: '2026-12-04T08:00:00' });
  const ve = (p) => { try { return M.ve({ dl: { nguyen_lieu: nlMan, nhom: [], nha_cung_cap: [] }, ds: nlMan, ton: tonMan, thoat() {}, taiLai() {}, kiem: kiem(true), ...p }); }
  catch (e) { return 'LỖI ' + e.message; } };
  const hCo = ve({}), hKhong = ve({ kiem: kiem(false) });
  k('V1a có quyền chỉnh tay → cột "Đang có" là Ô GÕ (aria-label "Đang có Táo đỏ")', /<input[^>]*aria-label="Đang có Táo đỏ"/.test(hCo), hCo.slice(0, 200));
  k('V1b không quyền → KHÔNG ô gõ "Đang có", vẫn hiện chữ "3.000 g"', !/aria-label="Đang có /.test(hKhong) && /3\.000 g/.test(hKhong) && !hKhong.startsWith('LỖI'),
    hKhong.slice(0, 200));
  const oC = (hCo.match(/<input[^>]*aria-label="Đang có Đường phèn"[^>]*>/) || [''])[0];
  k('V2 phiếu chờ: ô Đường phèn hiện SỐ MÁY CHỦ DÙNG "800 g" (KHO-DON-VI-2: số kèm đơn vị hiện) + chữ "gồm phiếu chờ −200"', /value="800 g"/.test(oC) && /gồm phiếu chờ −200/.test(hCo), oC);
  const mg = ham('mayGhi');
  const mg2 = mg(kiem(true), { id: 2, he_so_doi: 0.001, ton_hien: 1000 }) || {}, mg1 = mg(kiem(false), { id: 1, he_so_doi: 0.001, ton_hien: 3000 }) || {};
  k('V2b mayGhi (một hàm cho ChinhTonTay + bảng): có ton_kiem → {so 800, cho −200}; không → ton_hien', gon(mg2.so) === 800 && gon(mg2.cho) === -200
    && mg1.so === 3000 && mg1.cho === 0
    && /mayGhi/.test(doc(path.join(KD, 'ChinhTonTay.jsx'))) && !/const mayGhi/.test(doc(path.join(KD, 'ChinhTonTay.jsx'))));
  const dt = ham('daDoiTon');
  k('V3 "đã đổi?" ô Đang có: trống / gõ đúng số máy (kể cả "800.0") → không; khác → có', dt('', 800) === false && dt('800.0', 800) === false && dt('800', 800) === false
    && dt('801', 800) === true && dt('0', 800) === true);
  const tl = ham('thanLuu');
  const tl1 = tl([{ id: 1 }], [{ nguyen_lieu_id: 1, so: '2', don_vi: 'g' }], 'LD', kiem(true), 'mg');
  const tl0 = tl([{ id: 1 }], [], 'LD', kiem(true), 'mg');
  k('V5 thân lưu MỘT yêu cầu: có "Đang có" → { thay_doi, ly_do, chinh_ton, moc, moc_luc, ma_gui }; không → { thay_doi, ly_do } (y như KHO-SUA-LOAT-1)',
    js(tl1) === js({ thay_doi: [{ id: 1 }], ly_do: 'LD', chinh_ton: [{ nguyen_lieu_id: 1, so: '2', don_vi: 'g' }], moc: 5, moc_luc: '2026-12-04T08:00:00', ma_gui: 'mg' })
    && js(tl0) === js({ thay_doi: [{ id: 1 }], ly_do: 'LD' }), js(tl1));
  const sl = doc(path.join(KD, 'SuaLoat.jsx'));
  k('V6 lỗi tồn (KHO_TON_DOI / KHO_DA_KIEM / KHO_MOC_SAI) bật nút "Tải lại" như DA_CO_NGUOI_SUA; vẫn MỘT api.put', ['KHO_TON_DOI', 'KHO_DA_KIEM', 'KHO_MOC_SAI']
    .every((c) => sl.includes(`'${c}'`)) && (sl.match(/api\.put\(/g) || []).length === 1);

  // B1 — chọn tất cả
  const tt = ham('trangThaiChon'), cta = ham('chonTatCa');
  const hien = [{ id: 1 }, { id: 2 }];
  k('B1a trangThaiChon: không tick → khong · tick 1/2 → mot_phan · tick cả 2 dòng hiện (thêm id ẩn) → het · danh sách rỗng → khong',
    tt(hien, new Set()) === 'khong' && tt(hien, new Set([1])) === 'mot_phan' && tt(hien, new Set([1, 2, 9])) === 'het' && tt([], new Set([9])) === 'khong');
  const s1 = cta(hien, new Set([9, 1]));
  const s2 = cta(hien, new Set([9, 1, 2]));
  k('B1b bấm khi một phần → tick HẾT dòng hiện, id ẩn (9) giữ nguyên', s1 instanceof Set && js([...s1].sort()) === js([1, 2, 9]), js(s1 && [...s1]));
  k('B1c bấm khi đã hết → bỏ CHỈ dòng hiện, id ẩn (9) vẫn tick', s2 instanceof Set && js([...s2]) === js([9]), js(s2 && [...s2]));
  const th = (hCo.match(/<thead>[\s\S]*?<\/thead>/) || [''])[0];
  k('V7 ô tick "Chọn tất cả" nằm ở tiêu đề bảng, aria-checked="false" khi chưa tick', /<input[^>]*type="checkbox"[^>]*aria-label="Chọn tất cả dòng đang hiện"[^>]*>/.test(th)
    && /aria-checked="false"/.test(th), th.slice(0, 300));
  k('V7b ô tick nhận trạng thái một phần: aria-checked "mixed" + indeterminate qua ref', /'mixed'/.test(sl) && /indeterminate/.test(sl));

  // V8 — mã lần bấm (ma_gui) đổi theo MỌI thay đổi ô (cả "Áp %"), giữ nguyên khi bấm lại y hệt sau lỗi mạng
  let put = [];
  try {
    const man = (await chayMan())({ dl: { nguyen_lieu: [{ ...nlMan[0], gia_nhap: 180000 }, nlMan[1]], nhom: [], nha_cung_cap: [] },
      ds: [{ ...nlMan[0], gia_nhap: 180000 }, nlMan[1]], ton: tonMan, thoat() {}, taiLai() {}, kiem: kiem(true) });
    globalThis.__SL2.tra = () => Promise.reject(new Error('mất mạng'));
    man.go('Đang có Táo đỏ', '2000');
    man.bam('Xem lại & lưu'); await man.luu('LD');   // lần 1: máy chủ có thể đã ghi, màn báo lỗi
    man.bam('Xem lại & lưu'); await man.luu('LD');   // bấm lại y hệt
    man.go('Chọn Táo đỏ'); man.go('Phần trăm', '10'); man.bam('Áp');
    man.bam('Xem lại & lưu'); await man.luu('LD');   // sau "Áp 10 %"
    put = globalThis.__SL2.put;
  } catch (e) { put = [{ loi: e.message }]; }
  const mg0 = put[0]?.ma_gui;
  k('V8a bấm lại y hệt sau lỗi mạng → CÙNG ma_gui (máy chủ trả lần đã ghi, không ghi hai lần)', put.length === 3 && !!mg0 && put[1]?.ma_gui === mg0, js(put));
  k('V8b sau "Áp 10 %" → ma_gui MỚI, thân có giá 198.000 (không bị máy chủ coi là bấm lại rồi bỏ qua giá)', !!mg0 && !!put[2]?.ma_gui && put[2].ma_gui !== mg0
    && put[2]?.thay_doi?.[0]?.gia_nhap?.moi === 198000, js(put[2]));

  // V9 / V10 — ô "Chọn tất cả" nối vào dòng ĐANG HIỆN (ds, không phải dl), dấu "–" vẽ thật; đơn vị "Đang có" gửi theo don_vi_chon máy chủ trả
  const v9 = {};
  try {
    const nl3 = [{ ...nlMan[0], gia_nhap: 180000 }, { ...nlMan[1], gia_nhap: 40000 },
      { id: 3, ten: 'Kỷ tử', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, dang_dung: 1, gia_nhap: 240000 }];
    const dvc = [{ don_vi: 'g', so_luu: 0.001 }, { don_vi: 'kg', so_luu: 1 }];   // như /kho/ton trả (KHO-DON-VI-1: đơn vị hiện đứng đầu)
    const ton3 = new Map([[1, { id: 1, ton: 3, ton_hien: 3000, don_vi_chon: dvc }], [2, { id: 2, ton: 1, ton_hien: 1000, don_vi_chon: dvc }],
      [3, { id: 3, ton: 0.5, ton_hien: 500, don_vi_chon: dvc }]]);
    const man = (await chayMan())({ dl: { nguyen_lieu: nl3, nhom: [], nha_cung_cap: [] }, ds: nl3.slice(0, 2), ton: ton3, thoat() {}, taiLai() {}, kiem: kiem(true) });
    globalThis.__SL2.tra = () => Promise.resolve({});
    man.go('Đang có Táo đỏ', '2000'); man.bam('Xem lại & lưu'); await man.luu('LD');
    const TC = 'Chọn tất cả dòng đang hiện';
    man.go(TC); v9.het = [man.the(TC)?.checked, man.the(TC)?.['aria-checked']];
    man.go('Phần trăm', '10'); man.bam('Áp'); man.bam('Xem lại & lưu'); await man.luu('LD');
    man.go(TC); man.go('Chọn Táo đỏ');
    const o = man.the(TC) || {}; const el = {}; o.ref?.(el);
    v9.motPhan = [o.checked, o['aria-checked'], el.indeterminate];
    v9.put = globalThis.__SL2.put;
  } catch (e) { v9.loi = e.message; }
  const p9 = v9.put || [];
  k('V9a bấm "Chọn tất cả" (Kỷ tử đang ẩn) → ô tick + aria-checked true; Áp 10 % chỉ đổi giá 2 dòng HIỆN (Táo 198.000 · Đường 44.000), Kỷ tử không',
    js(v9.het) === js([true, true]) && js((p9[1]?.thay_doi || []).map((x) => [x.id, x.gia_nhap?.moi])) === js([[1, 198000], [2, 44000]]), js(v9.het) + js(p9[1]) + (v9.loi || ''));
  k('V9b tick hết rồi bỏ một dòng → ô "Chọn tất cả" vẽ "một phần": checked false · aria-checked "mixed" · indeterminate (qua ref) true',
    js(v9.motPhan) === js([false, 'mixed', true]), js(v9.motPhan));
  k('V10 gõ "Đang có" Táo 2000 (đơn vị hiện g) → màn gửi { so 2000 (số đã đọc — KHO-DON-VI-2), don_vi "g" } theo don_vi_chon (không gửi kg — lệch 1.000 lần)',
    js(p9[0]?.chinh_ton) === js([{ nguyen_lieu_id: 1, so: 2000, don_vi: 'g' }]), js(p9[0]?.chinh_ton));


  // C1 — sắp theo tên
  const sx = ham('sapTheoTen');
  const ten = ['Đường phèn', 'Ăng ten', 'Ba kích', 'Ân', 'Dừa'].map((t, i) => ({ id: i, ten: t }));
  const az = (sx(ten, 'az') || []).map((x) => x.ten), za = (sx(ten, 'za') || []).map((x) => x.ten);
  const azTay = [...ten].map((x) => x.ten).sort((a, b) => a.localeCompare(b, 'vi'));
  k('C1a sapTheoTen "az" = localeCompare tiếng Việt (Ăng ten, Ân, Ba kích, Dừa, Đường phèn) · "za" đúng chiều ngược · không đổi mảng vào',
    js(az) === js(azTay) && js(azTay) === js(['Ăng ten', 'Ân', 'Ba kích', 'Dừa', 'Đường phèn']) && js(za) === js([...azTay].reverse()) && ten[0].ten === 'Đường phèn', js({ az, za }));
  const hZa = ve({ tenChieu: 'za' }), hAz = ve({ tenChieu: 'az' }), hNul = ve({ tenChieu: null });
  const thTen = (h) => ((h.match(/<th class="kho-cot-ten"[^>]*>[\s\S]*?<\/th>/) || [''])[0]);
  k('C1b tiêu đề "Tên" là NÚT: za → ▼ · az → ▲ · null → không mũi tên', /<button[^>]*>Tên ▼<\/button>/.test(thTen(hZa)) && /<button[^>]*>Tên ▲<\/button>/.test(thTen(hAz))
    && /<button[^>]*>Tên<\/button>/.test(thTen(hNul)), thTen(hZa) + ' | ' + thTen(hNul));
  // C1c / V8c — NguyenLieu.jsx THẬT (SuaLoat thay vỏ rỗng để đọc props nó nhận): bấm "Tên" đổi chiều + đổi thứ tự, ô sắp xếp bỏ chiều, thoát bảng bỏ chiều
  const nlC = {};
  try {
    globalThis.localStorage = { getItem: () => null, setItem() {} };
    const dung = await chayMan('NguyenLieu.jsx', { hieuUng: true, voThem: { 'lucide-react': 'export const Pencil = () => null; export const ChevronRight = () => null;',
      '/AnhNguyenLieu': 'export const AnhNho = () => null;',
      '/SuaLoat': 'export default function SuaLoat() { return null; }' } });
    const ds3 = ['Dừa', 'Ân', 'Ba kích'].map((t, i) => ({ id: i + 1, ten: t, dang_dung: 1, nhom_id: null }));
    globalThis.__SL2.get = (u) => (u === '/kho/nguyen-lieu' ? { nguyen_lieu: ds3, nhom: [], nha_cung_cap: [], duoc_sua: true }
      : { nguyen_lieu: ds3.map((n) => ({ id: n.id, ten: n.ten, dang_dung: 1, ton: 1, ton_hien: 1 })), nhom_nguyen_lieu: [], duoc_chinh_tay: true, ton_kiem: [{ nguyen_lieu_id: 2, ton: 0.8, cho: -0.2 }], moc: 7,
        moc_luc: '2026-12-04T08:00:00', khac: 'không truyền' });
    const P = { quanLy: true, man: null, moThe() {}, moMan: (m) => { P.man = m; }, lui: () => { P.man = null; } };   // KHO-GON-3: lớp màn (man) do index.jsx giữ trên đường dẫn
    const man = dung(P);
    man.cay(); await man.cho(); await man.cho();
    man.bam('Sửa cả loạt');
    const sl = () => man.tim((e) => e.type?.name === 'SuaLoat');
    const tt = () => [sl()?.tenChieu ?? null, (sl()?.ds || []).map((x) => x.ten).join(',')];
    nlC.dau = tt();
    nlC.kiem = sl()?.kiem;
    sl().bamTen(); nlC.lan1 = tt();
    sl().bamTen(); nlC.lan2 = tt();
    man.tim((e) => e.type === 'select' && e.props['aria-label'] === 'Sắp xếp').onChange({ target: { value: 'ton' } });
    nlC.sx = tt()[0];
    sl().bamTen(); nlC.lan3 = tt()[0];   // đang "Tồn ít trước": bấm Tên → A→Z
    sl().thoat(); man.bam('Sửa cả loạt'); nlC.vaoLai = tt()[0];
  } catch (e) { nlC.loi = e.message; }
  k('C1c NguyenLieu thật: bấm "Tên" → Z→A (Dừa, Ba kích, Ân) · bấm lại → A→Z · chọn ô sắp xếp → bỏ chiều (null) · đang sắp khác bấm "Tên" → A→Z',
    js(nlC.dau) === js([null, 'Ân,Ba kích,Dừa']) && js(nlC.lan1) === js(['za', 'Dừa,Ba kích,Ân']) && js(nlC.lan2) === js(['az', 'Ân,Ba kích,Dừa'])
    && nlC.sx === null && nlC.lan3 === 'az', js(nlC));
  k('V11 NguyenLieu thật: kiem bảng sửa nhận = đúng 4 trường của /kho/ton (duoc_chinh_tay · ton_kiem gồm phiếu chờ · moc · moc_luc)',
    js(nlC.kiem) === js({ duoc_chinh_tay: true, ton_kiem: [{ nguyen_lieu_id: 2, ton: 0.8, cho: -0.2 }], moc: 7, moc_luc: '2026-12-04T08:00:00' }), js(nlC.kiem));
  k('V8c thoát bảng sửa rồi vào lại → không còn chiều sắp theo tên cũ (null)', nlC.lan3 === 'az' && nlC.vaoLai === null, js(nlC));
  k('F1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_KHOSUALOAT2\.js'\)/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));

  sv.close();
  datGio(null);
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
