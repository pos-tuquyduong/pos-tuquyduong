#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ PHA-CHE-GON-1 — Kho › Pha chế: thẻ món xếp theo việc cần làm · công thức & cách pha nhân theo số phần · Sổ cách pha.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_PHACHEGON1.js [--may-chu <thư mục server>]
 *  Máy chủ KHÔNG đổi (phiếu Cấm) nên không dựng route: phần tính (pages/Kho/phaCheGon.js) gọi THẬT bằng esbuild; PhaChe.jsx mount thật với bộ hook tối giản
 *  (khuôn thu_HUONGDANPHA1.js `chayMan`) + api giả; HopCachPha vẽ thật bằng react-dom/server. Số mong đợi TÍNH TAY, ghi cạnh từng ca.
 *  Kho giả: Trà 1000 g · Đào 300 g · Nước cốt 5000 ml · Sữa lưu 0,5 kg (hiện g, he_so_doi 0,001 → 500 g).
 * ════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);
const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : x && typeof x === 'object' ? chuCua(x.props?.children) : x == null || typeof x === 'boolean' ? '' : String(x));

// ── Dữ liệu giả (đúng dạng GET /kho/pha-che) ───────────────────────────────────────────────────────────────────────────────────────────────────
const KHO = [
  { khoa: 'nl:1', ten: 'Trà', ton: 1000, don_vi: 'g', he_so_doi: 1 },
  { khoa: 'nl:2', ten: 'Đào', ton: 300, don_vi: 'g', he_so_doi: 1 },
  { khoa: 'nl:3', ten: 'Nước cốt', ton: 5000, don_vi: 'ml', he_so_doi: 1 },
  { khoa: 'nl:4', ten: 'Sữa', ton: 0.5, don_vi: 'g', he_so_doi: 0.001 },
];
const mon = (id, ten, o) => ({ san_pham_id: id, ten, nhom_id: 1, dang_co: 0, dinh_muc: 0, can_lam: 0, co_cong_thuc: true, me_ra: null, me_ghi: null, mot_phan: [], toi_da: 0, ...o });
const A = mon(1, 'Trà đào', { dinh_muc: 10, dang_co: 4, can_lam: 6, mot_phan: [{ khoa: 'nl:1', luong: 20 }, { khoa: 'nl:2', luong: 30 }], toi_da: 10 });   // Đào 300/30 = 10 phần
const B = mon(2, 'Trà vải', { dinh_muc: 5, dang_co: 4, can_lam: 1, mot_phan: [{ khoa: 'nl:1', luong: 20 }, { khoa: 'nl:4', luong: 0.02 }], toi_da: 25 });   // Sữa 0,5 / 0,02 = 25
const C = mon(3, 'Chanh đủ', { dinh_muc: 4, dang_co: 4, can_lam: 0, mot_phan: [{ khoa: 'nl:1', luong: 10 }], toi_da: 100 });
const D = mon(4, 'Nồi chè', { nhom_id: 2, dinh_muc: 20, dang_co: 5, can_lam: 15, me_ra: 10, me_ghi: 'đun 30 phút', mot_phan: [{ khoa: 'nl:3', luong: 100 }], toi_da: 50 });   // 15 phần → 2 nồi
const E = mon(5, 'Chưa công thức', { nhom_id: 2, dinh_muc: 8, can_lam: 8, co_cong_thuc: false });
const F = mon(6, 'Chưa mức', { dinh_muc: 0, can_lam: 0, mot_phan: [{ khoa: 'nl:1', luong: 5 }], toi_da: 200 });
const G = mon(7, 'Nhiều cần', { dinh_muc: 20, dang_co: 0, can_lam: 20, mot_phan: [{ khoa: 'nl:1', luong: 10 }], toi_da: 100 });
const H = mon(8, 'Trống cả hai', { nhom_id: 2, dinh_muc: 0, can_lam: 0, co_cong_thuc: false });   // vừa chưa công thức vừa chưa mức → nêu "Chưa có công thức" trước
const MON = [A, B, C, D, E, F, G, H];
const PHA_CHE = { thu: 5, ngay: '2026-12-04', nhom: [{ id: 1, ten: 'Trà' }, { id: 2, ten: 'Chè' }], kho: KHO, mon: MON };
const CACH_PHA = { mon: [
  { id: 1, ten: 'Trà đào', buoc: ['Pha trà', 'Thêm đào'], dong: [{ ten: 'Trà', luong: 20, don_vi: 'g' }] },
  { id: 20, ten: 'Cà phê đen', buoc: ['Phin cà phê'], dong: [{ ten: 'Cà phê', luong: 15, don_vi: 'g' }] },
  { id: 21, ten: 'Cà phê sữa', buoc: ['Phin cà phê', 'Thêm sữa'], dong: [] },
] };
const kho = new Map(KHO.map((x) => [x.khoa, x]));

// ── Dựng thật ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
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

/** Dựng PhaChe.jsx với bộ hook tối giản (khuôn chayMan của thu_HUONGDANPHA1.js). api giả: get → globalThis.__PC.tra(url), post → ghi vào globalThis.__PC.posts. */
async function chayMan(tep) {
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
  const vo = { 'utils/api': 'export const api = { get: async (u) => globalThis.__PC.tra(u), post: async (u, b) => { globalThis.__PC.posts.push([u, b]); return { phieu: { id: 99 } }; } };',
    'components/ThanhLuu': 'export const useChuaLuu = (id, c) => { (globalThis.__SO_CL ??= []).push([id, !!c]); };',   // KHO-GON-3: sổ chưa lưu — thử ở thu_KHOGON3
    'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = () => {};',
    '/guiPhieu': 'import { api } from "utils/api"; export const useGuiPhieu = () => ({ guiPhieu: (d, t) => api.post(d, t), hopChon: null }); export const duyetDuocPhieu = () => true;',   // QUYEN-THEM-2: màn gửi phiếu qua useGuiPhieu — vỏ gửi thẳng api.post như cũ (móc thật: thu_QUYENTHEM2 UI1–UI7)
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    react: 'module.exports = globalThis.__HD.R;', 'react/jsx-runtime': 'module.exports = globalThis.__HD.R;' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { default } from ${js(tep)};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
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
    H.s = []; H.fx = [];
    globalThis.__PC = { tra, posts: [] };
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await new Promise((ok) => setTimeout(ok, 20));
    const tim = (f, goc) => duyet(goc || ve(), f);
    const nut = (chu, goc) => tim((e) => e.type === 'button' && chuCua(e.props.children).trim().startsWith(chu), goc)[0];
    const the = (id) => tim((e) => e.props['data-mon'] === id)[0];
    const nhom = (ten) => tim((e) => e.props['data-nhom'] === ten)[0];
    const idTrong = (ten) => { const n = nhom(ten); return n ? duyet(n, (e) => e.props['data-mon'] != null).map((e) => e.props['data-mon']) : []; };   // nhóm trống không vẽ (Đã đủ / Chưa làm được) = rỗng
    const oSo = (id) => tim((e) => e.type === 'input' && e.props.type === 'number', the(id))[0];
    return { tim, nut, the, nhom, idTrong, oSo, posts: () => globalThis.__PC.posts };
  };
}
const tra = (u) => (/\/kho\/cach-pha/.test(u) ? CACH_PHA : u.startsWith('/kho/pha-che') ? PHA_CHE : {});
/** Một nhóm ca: ném lỗi (phần tử không có trên bản chưa vá) = ✗ của nhóm, các nhóm sau VẪN chạy — bài đỏ chứ không sập (K3). */
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} — nhóm ca sập giữa chừng`, false, String(e.message).split('\n')[0]); } };

async function main() {
  const tepLogic = path.join(CLIENT, 'pages', 'Kho', 'phaCheGon.js');
  const tepMan = path.join(CLIENT, 'pages', 'Kho', 'PhaChe.jsx');

  muc('B1 · phân nhóm (phaCheGon.chiaNhom) — mỗi điều kiện vào / ra một nhóm một ca');
  let L = null;
  try { L = await dungThat(`export * from ${js(tepLogic)};`); } catch (e) { k('B0 dựng pages/Kho/phaCheGon.js', false, String(e.message).split('\n')[0]); }
  if (L) {
    const ids = (ds) => ds.map((x) => (x.m ? x.m.san_pham_id : x.san_pham_id));
    const chia = (chon) => L.chiaNhom(MON, chon);
    const g0 = chia({});
    k('B1a cần làm > 0 + công thức + định mức > 0 → nhóm 1, xếp cần làm GIẢM DẦN (20 · 15 · 6 · 1 → Nhiều cần, Nồi chè, Trà đào, Trà vải)', js(ids(g0.canLam)) === js([7, 4, 1, 2]), js(ids(g0.canLam)));
    k('B1b cần làm 0 + số 0 → nhóm 2 "Đã đủ" (chỉ Chanh đủ)', js(ids(g0.daDu)) === js([3]), js(ids(g0.daDu)));
    k('B1c cần làm 0 mà đang nhập số > 0 → nhóm 1 (ca "Vẫn làm thêm": đặt 1)', js(ids(chia({ 3: '1' }).canLam)) === js([7, 4, 1, 2, 3]) && !ids(chia({ 3: '1' }).daDu).includes(3), js(ids(chia({ 3: '1' }).canLam)));
    k('B1d cần làm 0, số nhập "0" (chữ số 0, hoặc không có khoá) → vẫn Đã đủ', js(ids(chia({ 3: '0' }).daDu)) === js([3]) && js(ids(chia({}).daDu)) === js([3]));
    k('B1d2 ô nhập đang RỖNG (người dùng xoá để gõ lại số khác) → thẻ ở nguyên nhóm 1, không nhảy sang Đã đủ giữa lúc gõ (soát vòng 1, lỗi 1)', js(ids(chia({ 3: '' }).canLam)) === js([7, 4, 1, 2, 3]) && !ids(chia({ 3: '' }).daDu).includes(3), js(ids(chia({ 3: '' }).canLam)));
    k('B1e cần làm > 0 mà người dùng đặt số 0 → VẪN nhóm 1 (không rơi khỏi danh sách khi bấm −)', ids(chia({ 1: '0' }).canLam).includes(1));
    const ch = chia({}).chuaLam;
    k('B1f định mức 0 (có công thức) → nhóm 3 lý do "muc"; không công thức → lý do "cong_thuc" (kể cả định mức > 0)',
      js(ch.map((x) => [x.m.san_pham_id, x.lyDo]).sort()) === js([[5, 'cong_thuc'], [6, 'muc'], [8, 'cong_thuc']]), js(ch.map((x) => [x.m.san_pham_id, x.lyDo])));   // món 8 thiếu cả hai → lý do ĐẦU là công thức
    k('B1g món nhóm 3 không bao giờ nằm nhóm 1 / 2, dù đang nhập số', !ids(chia({ 5: '3', 6: '3' }).canLam).some((i) => i === 5 || i === 6) && !ids(chia({ 5: '3', 6: '3' }).daDu).some((i) => i === 5 || i === 6));
    k('B1h mỗi món đúng MỘT nhóm (8 món = 4 + 1 + 3)', g0.canLam.length + g0.daDu.length + g0.chuaLam.length === MON.length);

    muc('B2 · thiếu nguyên liệu nào (phaCheGon.tenThieu) — ngay trên / ngay dưới tồn');
    k('B2a Trà đào 10 phần: Đào 300 = tồn 300 → ĐỦ (ngay trên)', js(L.tenThieu(A, 10, kho)) === '[]', js(L.tenThieu(A, 10, kho)));
    k('B2b Trà đào 11 phần: Đào 330 > 300 → thiếu ["Đào"] (Trà 220 ≤ 1000 không nêu)', js(L.tenThieu(A, 11, kho)) === js(['Đào']), js(L.tenThieu(A, 11, kho)));
    k('B2c Trà đào 51 phần: cả Trà (1020 > 1000) lẫn Đào thiếu → nêu cả hai theo thứ tự công thức', js(L.tenThieu(A, 51, kho)) === js(['Trà', 'Đào']), js(L.tenThieu(A, 51, kho)));
    k('B2d số 0 → không thiếu gì', js(L.tenThieu(A, 0, kho)) === '[]');
    k('B2e món nồi: 5 nồi × 10 = 50 phần × 100 = 5000 ml = tồn → đủ; 6 nồi = 6000 → thiếu "Nước cốt"', js(L.tenThieu(D, 5, kho)) === '[]' && js(L.tenThieu(D, 6, kho)) === js(['Nước cốt']), js([L.tenThieu(D, 5, kho), L.tenThieu(D, 6, kho)]));
    const muoi = { mot_phan: [{ khoa: 'nl:5', luong: 0.1 }], me_ra: null };
    const khoMuoi = new Map([['nl:5', { ten: 'Muối', ton: 0.3 }]]);
    k('B2g sai số số thực: 3 phần × 0,1 = 0,30000000000000004 so với tồn 0,3 → ĐỦ (không báo thiếu oan); 4 phần = 0,4 → thiếu "Muối"', js(L.tenThieu(muoi, 3, khoMuoi)) === '[]' && js(L.tenThieu(muoi, 4, khoMuoi)) === js(['Muối']), js([L.tenThieu(muoi, 3, khoMuoi), L.tenThieu(muoi, 4, khoMuoi)]));
    k('B2f lưu kg / hiện g: Trà vải 25 phần × 0,02 = 0,5 = tồn → đủ; 26 phần → thiếu "Sữa"', js(L.tenThieu(B, 25, kho)) === '[]' && js(L.tenThieu(B, 26, kho)) === js(['Sữa']), js([L.tenThieu(B, 25, kho), L.tenThieu(B, 26, kho)]));

    muc('B4 · bảng nguyên liệu NHÂN theo số đang nhập (phaCheGon.bangNhan)');
    const hang = (b) => (b.dong || []).map((d) => [d.ten, d.can, d.co, !!d.thieu]);
    const muoi2 = () => ({ ...muoi, ten: 'Muối', me_ghi: null });
    const b3 = L.bangNhan(A, 3, kho);
    k('B4a nhập 3 phần: Trà 60 (kho 1000) · Đào 90 (kho 300), không dòng thiếu — 3 × 20, 3 × 30', js(hang(b3)) === js([['Trà', 60, 1000, false], ['Đào', 90, 300, false]]), js(hang(b3)));
    k('B4b nhập 0 → hiện cho 1 phần (Trà 20 · Đào 30)', js(hang(L.bangNhan(A, 0, kho)).map((h) => h.slice(0, 2))) === js([['Trà', 20], ['Đào', 30]]) && L.bangNhan(A, 0, kho).so_phan === 1, js(L.bangNhan(A, 0, kho)));
    k('B4c nhập 11: dòng Đào thiếu (330 > 300), Trà không', js(hang(L.bangNhan(A, 11, kho)).map((h) => h[3])) === js([false, true]), js(hang(L.bangNhan(A, 11, kho))));
    k('B4d nhập đúng 10: Đào 300 = kho → KHÔNG đánh dấu thiếu (ngay trên)', hang(L.bangNhan(A, 10, kho)).every((h) => !h[3]));
    k('B4d2 sai số số thực trong bảng: 3 × 0,1 so với kho 0,3 → KHÔNG đánh dấu thiếu', hang(L.bangNhan(muoi2(), 3, khoMuoi)).every((h) => !h[3]) && hang(L.bangNhan(muoi2(), 4, khoMuoi))[0][3] === true, js(hang(L.bangNhan(muoi2(), 3, khoMuoi))));
    const bn = L.bangNhan(D, 2, kho);
    k('B4e món nồi: 2 nồi × me_ra 10 = 20 phần → Nước cốt 2000 ml (kho 5000); so_phan 20', bn.so_phan === 20 && js(hang(bn)) === js([['Nước cốt', 2000, 5000, false]]), js(bn));
    k('B4f món nồi nhập 0 → 1 phần (100 ml), KHÔNG phải 1 nồi', L.bangNhan(D, 0, kho).so_phan === 1 && hang(L.bangNhan(D, 0, kho))[0][1] === 100, js(L.bangNhan(D, 0, kho)));
    k('B4e2 món nồi: tiêu đề "2 nồi = 20 phần" + "1 nồi ra 10 phần" + ghi chú mẻ của chủ quán (đun 30 phút) — không mất so với màn cũ', /2 nồi = 20 phần/.test(bn.tieuDe) && /1 nồi ra 10 phần/.test(bn.tieuDe) && /đun 30 phút/.test(bn.tieuDe) && !/nồi/.test(L.bangNhan(A, 3, kho).tieuDe), bn.tieuDe);
    const bs = L.bangNhan(B, 0, kho);
    k('B4g đơn vị HIỆN: lưu 0,02 kg / he_so_doi 0,001 → hiện 20 g, kho 0,5 → 500 g (không để số đơn vị lưu)', js(hang(bs)[1]) === js(['Sữa', 20, 500, false]) && bs.dong[1].don_vi === 'g', js(bs));

    muc('B3/B6 · tự điền khi mở, chỉ gửi món số > 0 (phaCheGon.tuDien · monGui)');
    const tu = L.tuDien(MON);
    k('B3a tự điền = số cần làm: món thường theo phần, món nồi làm tròn LÊN số nồi (15 phần / 10 → 2 nồi); không điền món không công thức / cần làm 0',
      js(tu) === js({ 1: '6', 2: '1', 4: '2', 7: '20' }), js(tu));
    k('B3b món nồi 16 phần / 10 = 1,6 → 2 nồi (làm tròn lên, không xuống)', L.tuDien([{ ...D, can_lam: 11 }])['4'] === '2' && L.tuDien([{ ...D, can_lam: 10 }])['4'] === '1', js([L.tuDien([{ ...D, can_lam: 11 }]), L.tuDien([{ ...D, can_lam: 10 }])]));
    const g = L.monGui(MON, { 1: '6', 2: '0', 3: '', 4: '2', 7: '20' });
    k('B6a gửi chỉ món số > 0: số 0 và ô rỗng KHÔNG gửi; món nồi gửi nồi × me_ra (2 × 10 = 20)', js(g.map((x) => [x.m.san_pham_id, x.so_phan])) === js([[1, 6], [4, 20], [7, 20]]), js(g.map((x) => [x.m.san_pham_id, x.so_phan])));
    k('B6b số 1 phần lẻ ("0,5"?) vẫn gửi đúng số; số âm / chữ KHÔNG gửi', js(L.monGui(MON, { 1: '0.5', 2: '-3', 7: 'abc' }).map((x) => x.so_phan)) === js([0.5]), js(L.monGui(MON, { 1: '0.5', 2: '-3', 7: 'abc' }).map((x) => x.so_phan)));

    muc('B5 · Sổ cách pha: lọc theo tên (phaCheGon.locSo)');
    const ds = CACH_PHA.mon;
    const ten = (l) => l.map((x) => x.ten);
    k('B5a ô tìm rỗng / chỉ khoảng trắng → đủ 3 món', L.locSo(ds, '').length === 3 && L.locSo(ds, '   ').length === 3);
    k('B5b "ca phe" (không dấu) → 2 cà phê', js(ten(L.locSo(ds, 'ca phe'))) === js(['Cà phê đen', 'Cà phê sữa']), js(ten(L.locSo(ds, 'ca phe'))));
    k('B5c hoa thường + có dấu: "CÀ PHÊ ĐEN" → 1 món', js(ten(L.locSo(ds, 'CÀ PHÊ ĐEN'))) === js(['Cà phê đen']), js(ten(L.locSo(ds, 'CÀ PHÊ ĐEN'))));
    k('B5d chuỗi nằm GIỮA tên: "phe sua" → Cà phê sữa; không khớp → rỗng', js(ten(L.locSo(ds, 'phe sua'))) === js(['Cà phê sữa']) && L.locSo(ds, 'xyz').length === 0, js(ten(L.locSo(ds, 'phe sua'))));
  }

  { const tm = fs.readFileSync(tepMan, 'utf8');
    k('B0b (QUYEN-THEM-2) Pha chế gửi phiếu qua useGuiPhieu (./guiPhieu — hỏi người duyệt khi phiếu chờ duyệt), vẽ {hopChon}',
      /import \{ useGuiPhieu \} from '\.\/guiPhieu'/.test(tm) && /\{hopChon\}/.test(tm));
  }
  muc('B1–B6 · màn Pha chế mount thật (hook tối giản + api giả)');
  let man = null;
  try { man = await chayMan(tepMan); } catch (e) { k('B0 dựng PhaChe.jsx', false, String(e.message).split('\n')[0]); }
  if (man) {
    const tabs = [];
    const chay = (quanLy) => man({ moPhieu() {}, moTab: (t) => tabs.push(t), quanLy }, tra);
    const m = await chay(true);
    await thu('B1i–B3c', async () => {
    k('B1i ba nhóm có mặt: Cần làm · Đã đủ · Chưa làm được', !!m.nhom('can_lam') && !!m.nhom('da_du') && !!m.nhom('chua_lam'), js(['can_lam', 'da_du', 'chua_lam'].map((n) => !!m.nhom(n))));
    k('B1j "Cần làm" xếp cần làm giảm dần theo màn: 7 · 4 · 1 · 2', js(m.idTrong('can_lam')) === js([7, 4, 1, 2]), js(m.idTrong('can_lam')));
    k('B1k "Đã đủ" GẬP sẵn, "Chưa làm được" MỞ sẵn', m.nhom('da_du') && !m.nhom('da_du').props.open && m.nhom('chua_lam') && m.nhom('chua_lam').props.open === true, js([m.nhom('da_du')?.props.open, m.nhom('chua_lam')?.props.open]));
    k('B3c mở màn tự điền ô số: 6 · 1 · 2 (nồi) · 20; KHÔNG còn ô tick (checkbox)', js(['1', '2', '4', '7'].map((i) => m.oSo(Number(i))?.props.value)) === js(['6', '1', '2', '20']) && m.tim((e) => e.type === 'input' && e.props.type === 'checkbox').length === 0,
      js(['1', '2', '4', '7'].map((i) => m.oSo(Number(i))?.props.value)));
    });
    await thu('B2a–d', async () => {
    const theA = chuCua(m.the(1)), theD = chuCua(m.the(4));
    k('B2a thẻ Trà đào: "Cần làm 6 phần" + thanh "Đang có 4 / Mức cần giữ 10" + "Kho đủ làm tối đa 10 phần"', /Cần làm 6 phần/.test(theA) && /Đang có 4/.test(theA) && /Mức cần giữ 10/.test(theA) && /Kho đủ làm tối đa 10 phần/.test(theA), theA);
    k('B2b thẻ món nồi: ghi "nồi" và "= 20 phần"', /nồi/.test(theD) && /= 20 phần/.test(theD) && /Cần làm 15 phần/.test(theD), theD);
    k('B2c thẻ có nút "Công thức & cách pha" (mỗi thẻ cần làm một nút)', [1, 2, 4, 7].every((i) => m.nut('Công thức & cách pha', m.the(i))), '');
    k('B2d thanh "đang có / mức" là một phần tử có tỉ lệ (đang có 4 / mức 10 = 40%)', m.tim((e) => /40%/.test(js(e.props.style || '')), m.the(1)).length === 1, js(m.tim((e) => e.props.style, m.the(1)).map((e) => e.props.style)));
    });
    await thu('B2e–B6f', async () => {
    const nhapSo = (id, v) => m.oSo(id).props.onChange({ target: { value: v } });
    nhapSo(1, '11');
    k('B2e nhập 11 phần Trà đào: dòng kho ĐỎ "Thiếu Đào — kho chỉ đủ làm 10 phần"; Trà không bị nêu', /Thiếu Đào — kho chỉ đủ làm 10 phần/.test(chuCua(m.the(1))) && !/Thiếu Trà/.test(chuCua(m.the(1))), chuCua(m.the(1)));
    const nutIn = () => m.tim((e) => e.type === 'button' && String(e.props.className || '').includes('kho-nut-lon'))[0];   // sau khi gửi chữ đổi "Đang gửi…"
    k('B6c thiếu / vượt → nút "Xem phiếu & in" khoá; chân "Thiếu:" nêu Đào', nutIn()?.props.disabled === true && /Thiếu: Đào/.test(chuCua(m.tim((e) => String(e.props.className || '').includes('kho-chan'))[0])), chuCua(m.tim((e) => String(e.props.className || '').includes('kho-chan'))[0]));
    nhapSo(1, '10');
    k('B6d nhập đúng 10 (= tối đa) → nút mở lại', nutIn()?.props.disabled === false, String(nutIn()?.props.disabled));
    nhapSo(2, '0');
    await nutIn().props.onClick();
    const post = m.posts()[0]?.[1];
    k('B6e gửi: Trà vải số 0 KHÔNG gửi; gửi 1→10 · 4→20 (2 nồi × 10) · 7→20, kèm ma_gui', post && js(post.mon.map((x) => [x.san_pham_id, x.so_phan])) === js([[1, 10], [4, 20], [7, 20]]) && !!post.ma_gui, js(post));
    k('B6f sau khi gửi nút KHOÁ (đang gửi) — không thể bấm lần hai để ghi thêm phiếu', m.posts().length === 1 && nutIn().props.disabled === true, js([m.posts().length, nutIn().props.disabled]));

    });
    await thu('B6g–B1o', async () => {
    const mSai = await chay(true);
    mSai.oSo(1).props.onChange({ target: { value: '-2' } });
    const khoaSai = mSai.tim((e) => e.type === 'button' && String(e.props.className || '').includes('kho-nut-lon'))[0]?.props.disabled;
    mSai.oSo(1).props.onChange({ target: { value: '2' } });
    const moLai = mSai.tim((e) => e.type === 'button' && String(e.props.className || '').includes('kho-nut-lon'))[0]?.props.disabled;
    k('B6h ô nhập số ÂM → nút khoá (không âm thầm bỏ món); sửa lại thành 2 → mở', khoaSai === true && moLai === false, js([khoaSai, moLai]));
    const m2 = await chay(true);
    for (const id of [1, 2, 4, 7]) m2.oSo(id).props.onChange({ target: { value: '0' } });
    k('B6g mọi số 0 → không món nào → nút khoá', m2.nut('Xem phiếu & in')?.props.disabled === true, String(m2.nut('Xem phiếu & in')?.props.disabled));
    k('B1l đặt số 0 trên thẻ Cần làm: thẻ KHÔNG biến mất (vẫn nhóm 1) — người dùng còn cộng lại được', js(m2.idTrong('can_lam')) === js([7, 4, 1, 2]), js(m2.idTrong('can_lam')));
    k('B1m món có công thức mà chưa nhập (nhóm 2) KHÔNG có ô số, chỉ có "Vẫn làm thêm" + "Cách pha"', m2.oSo(3) === undefined && !!m2.nut('Vẫn làm thêm', m2.the(3)) && !!m2.nut('Cách pha', m2.the(3)), '');
    m2.nut('Vẫn làm thêm', m2.the(3)).props.onClick();
    k('B1n bấm "Vẫn làm thêm" ở Chanh đủ → đặt số 1, món LÊN nhóm Cần làm và rời nhóm Đã đủ', m2.idTrong('can_lam').includes(3) && !m2.idTrong('da_du').includes(3) && m2.oSo(3)?.props.value === '1', js([m2.idTrong('can_lam'), m2.idTrong('da_du')]));
    m2.oSo(3).props.onChange({ target: { value: '' } });
    k('B1u mount: "Vẫn làm thêm" rồi xoá ô số (backspace → rỗng): thẻ VẪN ở Cần làm và ô số còn đó để gõ tiếp; gõ lại 4 → vẫn đó', m2.idTrong('can_lam').includes(3) && !!m2.oSo(3), js([m2.idTrong('can_lam'), !!m2.oSo(3)]));
    const mDu = await chay(true);
    k('B1o "Đã đủ" mỗi dòng nêu "có x/định mức" (Chanh đủ: có 4/4)', /có 4\/4/.test(chuCua(mDu.the(3))), chuCua(mDu.the(3)));

    });
    await thu('B2h', async () => {
      const hetKho = { ...PHA_CHE, kho: KHO.map((x) => (x.khoa === 'nl:2' ? { ...x, ton: 0 } : x)), mon: MON.map((x) => (x.san_pham_id === 1 ? { ...x, toi_da: 0 } : x)) };
      const mh = await man({ moPhieu() {}, moTab() {}, quanLy: true }, (u) => (u.startsWith('/kho/pha-che') ? hetKho : tra(u)));
      mh.oSo(1).props.onChange({ target: { value: '0' } });
      const t = chuCua(mh.the(1));
      k('B2h kho hết Đào (tối đa 0) mà ô số về 0: dòng kho ĐỎ "Kho chưa đủ làm phần nào", KHÔNG hiện "Kho đủ làm tối đa 0 phần" xanh (soát vòng 1, lỗi 2)', /Kho chưa đủ làm phần nào/.test(t) && !/Kho đủ làm/.test(t), t);
    });
    await thu('B1p–B1r', async () => {
    const m = await chay(true);   // mỗi lần dựng ghi đè bộ hook dùng chung → mỗi nhóm ca dựng màn riêng của mình
    k('B1p "Chưa làm được": nêu lý do từng món ("Chưa có công thức" · "Chưa đặt mức cần giữ")', /Chưa có công thức/.test(chuCua(m.the(5))) && /Chưa đặt mức cần giữ/.test(chuCua(m.the(6))), js([chuCua(m.the(5)), chuCua(m.the(6))]));
    const nCt = m.nut('Thêm công thức', m.the(5)), nMuc = m.nut('Đặt mức', m.the(6));
    k('B1q quản lý / chủ: có nút tới Món & công thức và Định mức; bấm mở đúng tab (sp · dm)', (nCt?.props.onClick(), nMuc?.props.onClick(), js(tabs) === js(['sp', 'dm'])), js(tabs));
    const nv = await chay(false);
    k('B1r nhân viên (quanLy=false): chỉ thấy LÝ DO, KHÔNG có nút Thêm công thức / Đặt mức', /Chưa có công thức/.test(chuCua(nv.the(5))) && /Chưa đặt mức cần giữ/.test(chuCua(nv.the(6))) && !nv.nut('Thêm công thức', nv.the(5)) && !nv.nut('Đặt mức', nv.the(6)), '');

    });
    await thu('B4h–j', async () => {
    const m = await chay(true);
    m.oSo(1).props.onChange({ target: { value: '10' } });
    const moHop = (id) => { const h = m.nut('Công thức & cách pha', m.the(id)); h.props.onClick({ stopPropagation() {} }); return m.tim((e) => e.type && e.type.name === 'HopCachPha')[0]; };
    const hop = moHop(1);
    k('B4h bấm "Công thức & cách pha" mở hộp với bảng NHÂN theo số đang nhập (Trà đào 10 phần: Trà 200 · Đào 300) và bước của món', !!hop && js(hop.props.bang?.dong?.map((d) => [d.ten, d.can])) === js([['Trà', 200], ['Đào', 300]]) && hop.props.mon?.buoc?.length === 2, js(hop?.props.bang));
    const hop2 = moHop(2);
    k('B4i món chưa có cách pha (Trà vải): vẫn mở hộp, có bảng nguyên liệu, buoc rỗng', !!hop2 && hop2.props.mon?.buoc?.length === 0 && hop2.props.bang?.dong?.length === 2, js(hop2?.props));
    k('B4j đóng hộp: dong() gỡ hộp', (hop2.props.dong(), m.tim((e) => e.type && e.type.name === 'HopCachPha').length === 0));

    });
    muc('B1 · lọc nhóm giữ như hôm nay');
    await thu('B1s', async () => {
    const loc = await chay(true);
    loc.nut('Chè').props.onClick();
    k('B1s bấm tab nhóm "Chè" → chỉ thẻ của nhóm Chè (món 4 ở Cần làm; món 5 và 8 ở Chưa làm được)', js(loc.idTrong('can_lam')) === js([4]) && js(loc.idTrong('chua_lam')) === js([5, 8]) && js(loc.idTrong('da_du')) === js([]), js([loc.idTrong('can_lam'), loc.idTrong('da_du'), loc.idTrong('chua_lam')]));

    });
    muc('B5 · Sổ cách pha');
    await thu('B5e–j', async () => {
    const so = await chay(true);
    const chan = (x) => x.tim((e) => String(e.props.className || '').includes('kho-chan')).length;
    k('B5e nút thứ ba "Sổ cách pha" cạnh "Cho hôm nay / Cho ngày mai"', !!so.nut('Cho hôm nay') && !!so.nut('Cho ngày mai') && !!so.nut('Sổ cách pha'), '');
    const truoc = chan(so);
    so.oSo(1).props.onChange({ target: { value: '3' } });   // số người dùng tự gõ — phải còn nguyên sau khi đi Sổ rồi quay lại
    so.nut('Sổ cách pha').props.onClick();
    const soThe = () => so.tim((e) => e.props['data-so'] != null).map((e) => e.props['data-so']);
    k('B5f vào Sổ: lưới mọi món có cách pha (3 món, kể cả Cà phê đen pha tại chỗ — không phải món làm sẵn)', js(soThe()) === js([1, 20, 21]), js(soThe()));
    k('B5g Sổ KHÔNG có chân dính đáy; ngoài Sổ thì có', truoc === 1 && chan(so) === 0, js([truoc, chan(so)]));
    so.tim((e) => e.type === 'input' && e.props.type !== 'number')[0].props.onChange({ target: { value: 'ca phe' } });
    k('B5h gõ "ca phe" → còn 2 món cà phê', js(soThe()) === js([20, 21]), js(soThe()));
    so.tim((e) => e.props['data-so'] === 20)[0].props.onClick();
    const hopSo = so.tim((e) => e.type && e.type.name === 'HopCachPha')[0];
    k('B5i bấm món trong Sổ → mở hộp cách pha của ĐÚNG món đó (1 phần, nguyên liệu từ công thức)', hopSo?.props.mon?.id === 20 && hopSo.props.mon.buoc.length === 1, js(hopSo?.props.mon));
    so.nut('Cho hôm nay').props.onClick();
    k('B5j quay lại "Cho hôm nay": thẻ Cần làm trở lại và SỐ ĐÃ NHẬP KHÔNG mất (không tải lại)', js(so.idTrong('can_lam')) === js([7, 4, 1, 2]) && chan(so) === 1 && so.oSo(1)?.props.value === '3' && so.oSo(7)?.props.value === '20', js([so.idTrong('can_lam'), so.oSo(1)?.props.value, so.oSo(7)?.props.value]));
    });
  }

  muc('B4 · hộp "Công thức & cách pha" (HopCachPha vẽ thật)');
  let CP = null;
  try { CP = await dungThat(`import { HopCachPha } from ${js(path.join(CLIENT, 'components', 'CachPha.jsx'))}; export { HopCachPha }; ${veTinh}`); } catch (e) { k('B4k dựng components/CachPha.jsx', false, String(e.message).split('\n')[0]); }
  if (CP) {
    const ve = (p) => { try { return CP.ve(CP.HopCachPha, { dong() {}, ...p }); } catch (e) { return 'LỖI: ' + e.message; } };
    const bang = { tieuDe: 'Nguyên liệu cho 3 phần', dong: [{ ten: 'Trà', can: 60, co: 1000, don_vi: 'g', thieu: false }, { ten: 'Đào', can: 330, co: 300, don_vi: 'g', thieu: true }] };
    const h = ve({ mon: { ten: 'Trà đào', buoc: ['Pha trà', 'Thêm đào'], dong: [{ ten: 'Trà', luong: 20, don_vi: 'g' }] }, bang });
    k('B4l hộp có bảng: tiêu đề "Nguyên liệu cho 3 phần", từng nguyên liệu + "kho có", các bước đánh số; KHÔNG kèm danh sách "cho 1 phần" của lời gọi cũ', /Nguyên liệu cho 3 phần/.test(h) && /Trà/.test(h) && /1\.000/.test(h) && /<ol/.test(h) && /Pha trà/.test(h) && !/Nguyên liệu cho 1 phần/.test(h), h.slice(0, 500));
    const dongDo = (h.match(/class="[^"]*kho-am[^"]*"[^>]*>[\s\S]*?<\/(tr|li)>/g) || []);
    k('B4m chỉ dòng THIẾU tô đỏ (kho-am): đúng 1 dòng, là Đào', dongDo.length === 1 && /Đào/.test(dongDo[0]) && !/Trà/.test(dongDo[0]), js(dongDo));
    const hr = ve({ mon: { ten: 'Trà vải', buoc: [] }, bang });
    k('B4n món chưa có cách pha: dòng "Chưa có cách pha — thêm ở Kho › Món & công thức", KHÔNG danh sách <ol>, vẫn có bảng', /Chưa có cách pha — thêm ở Kho › Món &amp; công thức/.test(hr) && !/<ol/.test(hr) && /Nguyên liệu cho 3 phần/.test(hr), hr.slice(0, 500));
    const cu = ve({ mon: { ten: 'Trà đào HDP', buoc: ['A', 'B'], dong: [{ ten: 'Trà', luong: 20, don_vi: 'g' }] } });
    k('B4o lời gọi CŨ (không có bang — Đơn App / khung chọn món): y như cũ, "Nguyên liệu cho 1 phần", không dòng "Chưa có cách pha"', /Nguyên liệu cho 1 phần/.test(cu) && /<ol/.test(cu) && !/Chưa có cách pha/.test(cu) && !/kho có/.test(cu), cu.slice(0, 400));
    const sa = ve({ mon: { ten: 'Cà phê đen', buoc: ['Phin'], dong: [{ ten: 'Cà phê', luong: 15, don_vi: 'g' }] }, bang: null });
    k('B4p bang = null (Sổ cách pha) → danh sách 1 phần như cũ', /Nguyên liệu cho 1 phần/.test(sa) && /Cà phê: 15 g/.test(sa), sa.slice(0, 300));
  }

  muc('Giao diện · CSS, nối index, bộ kiểm');
  const css = doc(path.join(CLIENT, 'pages', 'Kho', 'kho.css'));
  k('B2f lưới thẻ tự xuống dòng (grid auto-fill, điện thoại 1 cột nhờ min(100%, …))', /\.kho-pc-luoi\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:[^;}]*auto-fill[^;}]*min\(100%/.test(css), '');
  k('B2g nút − / + trong thẻ ≥ 44 px (2,75 rem): min-width và min-height', /\.kho-pc-the\s+\.kho-nut-so\s*\{[^}]*min-width:\s*2\.75rem[^}]*min-height:\s*2\.75rem/.test(css) || /\.kho-pc-the\s+\.kho-nut-so\s*\{[^}]*min-height:\s*2\.75rem[^}]*min-width:\s*2\.75rem/.test(css), '');
  const idx = doc(path.join(CLIENT, 'pages', 'Kho', 'index.jsx'));
  k('B1t index.jsx truyền moTab + quanLy vào PhaChe (nút "Đặt mức →" chỉ tới được tab khi quản lý)', /<PhaChe\b[^>]*\bmoTab=\{[^}]+\}[^>]*\bquanLy=\{quanLy\}/.test(idx), '');
  const pc = doc(tepMan);
  k('F2 PhaChe.jsx không có fetch trần (đi qua utils/api)', !/\bfetch\s*\(/.test(pc) && /utils\/api/.test(pc));
  const pcCL = (globalThis.__SO_CL || []).filter((x) => x[0] === 'kho-pha-che').map((x) => x[1]);
  k('CL (KHO-GON-3) Pha chế vẽ thật: lúc vừa mở, số máy điền sẵn → không báo chưa lưu; sửa số → báo', pcCL.length > 0 && pcCL[0] === false && pcCL.includes(true), JSON.stringify(pcCL.slice(0, 5)));
  k('F1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_PHACHEGON1\.js'\)/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));

  console.log(`\n  ${dat + hong} ca · ${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  process.exit(2);
});
