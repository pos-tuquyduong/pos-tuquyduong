#!/usr/bin/env node
/**
 * THỬ NHU-CAU-BANG-1 — bảng "Gắn nhu cầu cho món" (Cài đặt › App khách hàng): khung cuộn riêng, tiêu đề / cột tên dính, ô sát tên, tô hàng–cột,
 *  số món mỗi cột, lọc nhóm, 4 kiểu xếp, "chỉ món chưa gắn", thay đổi chưa lưu không mất khi lọc / xếp.
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho:  node cong_cu/thu_NHUCAUBANG1.js [--goc <thư mục có client/src>]  (viec/NHU-CAU-BANG-1/dot_bien.py dùng --goc)
 *  A  (SỐ CA) phép tính thuần client/src/pages/CaiDat/nhuCauBang.js — thứ tự mong đợi TÍNH TAY (ghi cạnh ca).
 *  B  (SỐ CA) NhuCau.jsx DỰNG THẬT (khuôn chayMan của thu_NHUCAU1.js: bộ hook tối giản + api giả ghi lại từng lần gọi).
 *  C  (ngoài SỐ CA) Chromium thật: cây B đổi ra HTML + client/src/index.css THẬT → thuộc tính TÍNH ĐƯỢC (getComputedStyle) và vị trí sau khi cuộn,
 *     1200 px và 390 px; tô hàng–cột đo màu nền / độ đậm / màu đầu cột (A3). Không có playwright / Chromium → "CHƯA KIỂM", không đỏ. Đỏ thì bài thoát 1. Số ca giống nhau có / không Chromium (cổng A16).
 *  KHÔNG đo trên điện thoại thật — chủ quán thử tay A9.
 */
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const CLIENT = path.join(GOC, 'client', 'src');
const TEP_MAN = path.join(CLIENT, 'pages', 'CaiDat', 'NhuCau.jsx');
const TEP_TINH = path.join(CLIENT, 'pages', 'CaiDat', 'nhuCauBang.js');
const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));

let dat = 0, hong = 0, hongC = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const kC = (ten, dung, them = '') => { if (!dung) hongC++; console.log(`  ${dung ? '✓' : '✗'} ${ten}${!dung && them ? '  — ' + them : ''}`); };
const js = (x) => JSON.stringify(x);
const bang = (a, b) => js(a) === js(b);
const cho = (ms = 20) => new Promise((ok) => setTimeout(ok, ms));
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, String(e.message).slice(0, 200)); } };

// ── Dữ liệu (thứ tự máy chủ = sort_order, name). Nhóm thật như GET /products/nhom; 'khac_la' KHÔNG có trong danh sách nhóm; 'banh' không có món. ──
const NHOM = [{ ma: 'tra', ten: 'Trà', thu_tu: 1 }, { ma: 'nuoc_ep', ten: 'Nước ép', thu_tu: 2 }, { ma: 'banh', ten: 'Bánh', thu_tu: 3 }];
const DS = [{ ma: 'ngu_ngon', ten: 'Ngủ ngon', icon: 'moon', anh: null, thu_tu: 1, hien: 1 }, { ma: 'dep_da', ten: 'Đẹp da', icon: 'blossom', anh: null, thu_tu: 2, hien: 1 },
  { ma: 'am_bung', ten: 'Ấm bụng', icon: 'flame', anh: null, thu_tu: 3, hien: 1 }];
const MON = [
  { id: 1, name: 'Trà sen', category: 'tra', is_active: 1, nhu_cau: ['ngu_ngon', 'dep_da'] },
  { id: 2, name: 'Nước ép táo', category: 'nuoc_ep', is_active: 1, nhu_cau: [] },
  { id: 3, name: 'Trà cũ', category: 'tra', is_active: 0, nhu_cau: [] },
  { id: 4, name: 'Ấm trà gừng', category: 'tra', is_active: 1, nhu_cau: ['ngu_ngon'] },
  { id: 5, name: 'Bánh lạ', category: 'khac_la', is_active: 1, nhu_cau: ['am_bung'] },
  { id: 6, name: 'Ổi ép', category: 'nuoc_ep', is_active: 1, nhu_cau: ['dep_da'] },
  { id: 7, name: 'Nước ép cam', category: 'nuoc_ep', is_active: 0, nhu_cau: ['ngu_ngon'] },
];
const banSao = (ds) => ds.map((m) => ({ ...m, nhu_cau: [...m.nhu_cau] }));

// ── Màn dựng với bộ hook tối giản (khuôn chayMan thu_NHUCAU1.js) ─────────────────────────────────────────────────────────────────────────────
async function chayMan(tep) {
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__NB = globalThis.__NB || {};
  Object.assign(globalThis.__NB, { R });
  const apiGia = `const g = (ten) => (...a) => { globalThis.__NB.goi.push([ten, ...a]); return globalThis.__NB.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request') };
    export const nhuCauApi = new Proxy({}, { get: (_, ten) => g('nhuCau.' + String(ten)) });`;
  const vo = { 'utils/api': apiGia,
    'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__NB.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__NB.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__NB.bao.push(["loi", t]); export const lyDoLoi = (e) => (e && e.message) || "lỗi";',
    '/Kho/anh': 'export const thuNhoAnh = async () => ({}); export const ANH_NGUYEN_LIEU = {};',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    '/components/ThongTinMon': 'export const quenNhuCau = () => {};',
    '/components/BieuTuongNhuCau': 'export default function BieuTuongNhuCau() { return null; } export const BIEU_TUONG = ["moon"];',
    react: 'module.exports = globalThis.__NB.R;', 'react/jsx-runtime': 'module.exports = globalThis.__NB.R;' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { default } from ${js(tep)};`, resolveDir: GOC, loader: 'js' },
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
  return async (tra) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__NB, { goi: [], bao: [], tra });
    const ve = () => { H.i = 0; const c = C({}); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await cho();
    const cay = () => ve();
    const tim = (f) => duyet(ve(), f);
    const viec = (v, them = () => true) => tim((e) => e.props['data-viec'] === v && them(e));
    const bam = async (e, ev = { target: {}, preventDefault() {}, stopPropagation() {} }) => { await (e.props.onClick || e.props.onChange)(ev); await cho(); };
    const chu = (e) => { const ra = []; const d = (x) => { if (typeof x === 'string' || typeof x === 'number') ra.push(String(x)); else if (Array.isArray(x)) x.forEach(d); else if (x && x.props) d(x.props.children); }; d(e); return ra.join(''); };
    const trong = (e, f) => duyet(e.props.children, f);
    return { cay, tim, viec, bam, chu, trong, goi: () => globalThis.__NB.goi, bao: () => globalThis.__NB.bao };
  };
}
const traGia = (mon, nhomHong = false, ds = DS) => async (ten, ...a) => {
  if (ten === 'nhuCau.doc') return { nhu_cau: ds.map((x) => ({ ...x })), mon: banSao(mon) };
  if (ten === 'nhuCau.luuBang') return { success: true, so_mon: a[0].length };
  if (ten === 'get' && a[0] === '/products/nhom') { if (nhomHong) { const e = new Error('Mất mạng'); e.status = 0; throw e; } return { success: true, data: NHOM.map((g) => ({ ...g })) }; }
  return { success: true };
};

async function phanA() {
  console.log('\nA · phép tính thuần nhuCauBang.js (thứ tự tính tay)');
  if (!fs.existsSync(TEP_TINH)) { k('A0 client/src/pages/CaiDat/nhuCauBang.js có mặt', false); return; }
  const kq = await esbuild.build({ entryPoints: [TEP_TINH], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent' });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const { dsNhom, locXep, KIEU_XEP } = mo.exports;
  const nhomDs = dsNhom(MON, NHOM);
  k('A1 dsNhom: nhóm CÓ món theo thứ tự nhóm thật, nhóm lạ (không trong /products/nhom) cuối, tên = mã; nhóm không món (Bánh) không có',
    bang(nhomDs.map((g) => [g.ma, g.ten]), [['tra', 'Trà'], ['nuoc_ep', 'Nước ép'], ['khac_la', 'khac_la']]), js(nhomDs));
  k('A1b tải nhóm hỏng (danh sách rỗng): mọi nhóm theo mã, xếp theo mã', bang(dsNhom(MON, []).map((g) => g.ma), ['khac_la', 'nuoc_ep', 'tra']), js(dsNhom(MON, [])));
  k('A1c 4 kiểu xếp, "Theo nhóm" đứng đầu (mặc định)', bang(KIEU_XEP, [['nhom', 'Theo nhóm'], ['ten', 'Tên A–Z'], ['it', 'Ít nhu cầu trước'], ['ban', 'Đang bán trước']]), js(KIEU_XEP));
  const nc = (doi = {}) => (m) => doi[m.id] ?? m.nhu_cau;
  const ma = (dong) => dong.map((d) => (d.mon ? d.mon.id : `[${d.nhom.ma} ${d.nhom.ten} · ${d.nhom.so}]`));
  const lx = (tc = {}, doi) => ma(locXep(MON, nhomDs, nc(doi), tc));
  // Theo nhóm: Trà (1 đang bán, 4 đang bán, 3 ẩn) · Nước ép (2, 6 đang bán, 7 ẩn) · khac_la (5). Trong nhóm: đang bán trước, rồi thứ tự máy chủ.
  k('A2 mặc định = Theo nhóm: dòng tiêu đề "nhóm · số món", trong nhóm đang bán trước, món ẩn cuối nhóm', bang(lx(), ['[tra Trà · 3]', 1, 4, 3, '[nuoc_ep Nước ép · 3]', 2, 6, 7, '[khac_la khac_la · 1]', 5]), js(lx()));
  // Tên A–Z tiếng Việt: Ấm (Â sau A, trước B) · Bánh · Nước ép cam · Nước ép táo · Ổi · Trà cũ · Trà sen. So mã ký tự thô thì Ấ / Ổ ra cuối.
  k('A3 Tên A–Z so tiếng Việt, không dòng nhóm', bang(lx({ xep: 'ten' }), [4, 5, 7, 2, 6, 3, 1]), js(lx({ xep: 'ten' })));
  // Ít nhu cầu: 0 → Nước ép táo(2), Trà cũ(3) · 1 → Ấm(4), Bánh(5), Nước ép cam(7), Ổi(6) (hoà → theo tên, KHÔNG theo thứ tự máy chủ 4,5,6,7) · 2 → 1.
  k('A4 Ít nhu cầu trước, hoà → theo tên', bang(lx({ xep: 'it' }), [2, 3, 4, 5, 7, 6, 1]), js(lx({ xep: 'it' })));
  // Xếp theo nhu cầu ĐÃ LƯU: tick dở món 2 (0 → 3 nhu cầu) KHÔNG làm hàng nhảy chỗ dưới ngón tay. Tính theo chưa lưu thì 2 xuống cuối [3,4,5,7,6,1,2].
  k('A4b Ít nhu cầu xếp theo ĐÃ LƯU — thay đổi chưa lưu không làm hàng nhảy chỗ', bang(lx({ xep: 'it' }, { 2: ['ngu_ngon', 'dep_da', 'am_bung'] }), [2, 3, 4, 5, 7, 6, 1]), js(lx({ xep: 'it' }, { 2: ['ngu_ngon', 'dep_da', 'am_bung'] })));
  // Đang bán trước: 1,2,4,5,6 (thứ tự máy chủ) rồi món ẩn 3,7.
  k('A5 Đang bán trước: món ẩn cuối, còn lại giữ thứ tự máy chủ', bang(lx({ xep: 'ban' }), [1, 2, 4, 5, 6, 3, 7]), js(lx({ xep: 'ban' })));
  k('A6 lọc nhóm Nước ép → chỉ nhóm đó, dòng nhóm đúng số', bang(lx({ locNhom: 'nuoc_ep' }), ['[nuoc_ep Nước ép · 3]', 2, 6, 7]), js(lx({ locNhom: 'nuoc_ep' })));
  k('A6b lọc nhóm lạ khac_la', bang(lx({ locNhom: 'khac_la', xep: 'ten' }), [5]), js(lx({ locNhom: 'khac_la', xep: 'ten' })));
  k('A7 chỉ món chưa gắn (đã lưu): 3 và 2, dòng nhóm đếm sau lọc', bang(lx({ chiChuaGan: true }), ['[tra Trà · 1]', 3, '[nuoc_ep Nước ép · 1]', 2]), js(lx({ chiChuaGan: true })));
  // Thay đổi chưa lưu: món 1 bỏ hết → hiện; món 2 gắn đẹp da → biến mất.
  k('A7b chỉ món chưa gắn tính thay đổi chưa lưu (1 hết nhu cầu → hiện, 2 có → ẩn)', bang(lx({ chiChuaGan: true }, { 1: [], 2: ['dep_da'] }), ['[tra Trà · 2]', 1, 3]), js(lx({ chiChuaGan: true }, { 1: [], 2: ['dep_da'] })));
  k('A8 tìm "tra" (không dấu) + chỉ chưa gắn + Tên A–Z', bang(lx({ tim: ' tra ', chiChuaGan: true, xep: 'ten' }), [3]), js(lx({ tim: ' tra ', chiChuaGan: true, xep: 'ten' })));
}

async function phanB(dung) {
  console.log('\nB · màn NhuCau.jsx dựng thật');
  const M = await dung(traGia(MON));
  const hang = () => M.tim((e) => e.props['data-mon'] !== undefined);
  const id = () => hang().map((e) => e.props['data-mon']);
  const nhomDong = () => M.tim((e) => e.props['data-nhom'] !== undefined).map((e) => M.chu(e));
  const hien = () => M.chu(M.viec('dem-hien')[0] || { props: {} });
  k('B1 mặc định Theo nhóm: món đúng thứ tự + dòng "Tên nhóm · n món"', bang(id(), [1, 4, 3, 2, 6, 7, 5]) && bang(nhomDong(), ['Trà · 3 món', 'Nước ép · 3 món', 'khac_la · 1 món']), js([id(), nhomDong()]));
  k('B1b "Đang hiện 7 / 7 món"', hien() === 'Đang hiện 7 / 7 món', hien());
  const chon = (v) => M.viec(v)[0];
  const opt = (v) => (chon(v) ? M.trong(chon(v), (e) => e.type === 'option').map((e) => [e.props.value, M.chu(e)]) : []);
  k('B1c ô Nhóm: Tất cả nhóm + nhóm có món theo thứ tự thật', bang(opt('loc-nhom'), [['', 'Tất cả nhóm'], ['tra', 'Trà'], ['nuoc_ep', 'Nước ép'], ['khac_la', 'khac_la']]), js(opt('loc-nhom')));
  k('B1d ô Xếp: 4 kiểu, đang chọn Theo nhóm', bang(opt('xep').map((o) => o[0]), ['nhom', 'ten', 'it', 'ban']) && chon('xep')?.props.value === 'nhom', js(opt('xep')));
  const nhoNhom = (mid) => { const h = hang().find((e) => e.props['data-mon'] === mid); return h ? M.trong(h, (e) => e.props.className === 'nc-nhom-nho').map((e) => M.chu(e)) : null; };
  k('B1e Theo nhóm: KHÔNG có tên nhóm nhỏ cạnh tên món', hang().every((e) => !M.trong(e, (x) => x.props.className === 'nc-nhom-nho').length));
  const h3 = hang().find((e) => e.props['data-mon'] === 3), h1 = hang().find((e) => e.props['data-mon'] === 1);
  k('B1f món đã ẩn: mờ (lớp mo) + chữ "đã ẩn"; món đang bán không', !!h3 && /\bmo\b/.test(h3.props.className) && /đã ẩn/.test(M.chu(h3)) && !/đã ẩn/.test(M.chu(h1)) && !/\bmo\b/.test(h1.props.className));
  await M.bam(chon('xep'), { target: { value: 'ten' } });
  k('B2 Xếp Tên A–Z: đúng thứ tự, không dòng nhóm, tên nhóm nhỏ cạnh tên món', bang(id(), [4, 5, 7, 2, 6, 3, 1]) && !nhomDong().length && bang(nhoNhom(2), ['Nước ép']) && bang(nhoNhom(5), ['khac_la']), js([id(), nhomDong(), nhoNhom(2)]));
  await M.bam(chon('xep'), { target: { value: 'it' } });
  k('B2b Xếp Ít nhu cầu trước', bang(id(), [2, 3, 4, 5, 7, 6, 1]), js(id()));
  await M.bam(chon('xep'), { target: { value: 'ban' } });
  k('B2c Xếp Đang bán trước', bang(id(), [1, 2, 4, 5, 6, 3, 7]), js(id()));
  await M.bam(chon('xep'), { target: { value: 'nhom' } });
  await M.bam(chon('loc-nhom'), { target: { value: 'nuoc_ep' } });
  k('B2d lọc nhóm Nước ép: 3 món + "Đang hiện 3 / 7 món"', bang(id(), [2, 6, 7]) && bang(nhomDong(), ['Nước ép · 3 món']) && hien() === 'Đang hiện 3 / 7 món', js([id(), hien()]));
  await M.bam(chon('loc-nhom'), { target: { value: '' } });
  await M.bam(chon('chi-chua-gan'), { target: { checked: true } });
  k('B2e tích "Chỉ món chưa gắn nhu cầu" → 3, 2', bang(id(), [3, 2]) && hien() === 'Đang hiện 2 / 7 món', js([id(), hien()]));
  await M.bam(chon('chi-chua-gan'), { target: { checked: false } });

  // A4: số món mỗi cột (tính tay): ngủ ngon 1,4,7 = 3 · đẹp da 1,6 = 2 · ấm bụng 5 = 1
  const soCot = () => M.tim((e) => e.props['data-cot'] !== undefined).map((e) => [e.props['data-cot'], (M.chu(e).match(/(\d+) món/) || [])[1]]);
  k('B3 đầu cột: "n món" đã gắn', bang(soCot(), [['ngu_ngon', '3'], ['dep_da', '2'], ['am_bung', '1']]), js(soCot()));
  const o = (mid, mnc) => M.viec('o-tick', (e) => e.props['data-mon-id'] === mid && e.props['data-ma'] === mnc)[0];
  await M.bam(o(4, 'ngu_ngon'));   // 4 bỏ ngủ ngon → hết nhu cầu (chưa lưu)
  k('B3b số món cột tính cả thay đổi chưa lưu (ngủ ngon bỏ ở 4: 3 → 2; đẹp da 2)', bang(soCot(), [['ngu_ngon', '2'], ['dep_da', '2'], ['am_bung', '1']]) && M.tim((e) => e.props['data-cham-vang'] !== undefined).length === 1, js(soCot()));
  await M.bam(o(2, 'ngu_ngon'));   // 2 gắn ngủ ngon (chưa lưu) → 3
  await M.bam(o(6, 'ngu_ngon'));   // 6 gắn thêm ngủ ngon → 4
  k('B3c gắn thêm → cột tăng ngay (ngủ ngon 4)', soCot()[0][1] === '4', js(soCot()));
  await M.bam(o(6, 'ngu_ngon'));   // trả lại như cũ

  // A6: lọc / xếp không làm mất thay đổi chưa lưu
  await M.bam(chon('chi-chua-gan'), { target: { checked: true } });
  k('B4 chỉ chưa gắn: 4 (vừa bỏ hết) hiện, 2 (vừa gắn) biến mất', bang(id(), [4, 3]), js(id()));
  await M.bam(chon('loc-nhom'), { target: { value: 'nuoc_ep' } });
  const luu = () => M.viec('luu-bang')[0];
  k('B4b lọc hết khỏi danh sách: không còn món nào hiện, "Lưu (2 món)" vẫn đếm đủ', !id().length && !!luu() && M.chu(luu()) === 'Lưu (2 món)' && hien() === 'Đang hiện 0 / 7 món', js([id(), luu() && M.chu(luu())]));
  await M.bam(chon('xep'), { target: { value: 'it' } });
  await M.bam(chon('loc-nhom'), { target: { value: '' } });
  await M.bam(chon('chi-chua-gan'), { target: { checked: false } });
  k('B4c đổi xếp / bỏ lọc: chấm vàng còn ở 2 và 4', bang(M.tim((e) => e.props['data-cham-vang'] !== undefined).map((e) => e.props['data-cham-vang']).sort(), [2, 4]));
  await M.bam(chon('loc-nhom'), { target: { value: 'khac_la' } });
  await M.bam(luu());
  const lb = M.goi().filter((g) => g[0] === 'nhuCau.luuBang');
  k('B4d Lưu khi đang lọc nhóm khác → MỘT yêu cầu gửi đủ cả 2 món bị lọc', lb.length === 1 && bang(lb[0][1].map((x) => [x.id, x.nhu_cau]).sort((a, b) => a[0] - b[0]), [[2, ['ngu_ngon']], [4, []]]), js(lb.map((g) => g[1])));
  await M.bam(chon('loc-nhom'), { target: { value: '' } });

  // A3: tô hàng – cột
  const T = await dung(traGia(MON));
  const coTro = (e) => /\bnc-tro\b/.test(e.props.className || '');
  const tro = () => ({ hang: T.tim((e) => e.props['data-mon'] !== undefined && coTro(e)).map((e) => e.props['data-mon']),
    cot: T.tim((e) => e.props['data-cot'] !== undefined && coTro(e)).map((e) => e.props['data-cot']),
    o: T.tim((e) => e.type === 'td' && coTro(e)).map((e) => T.trong(e, (x) => x.props['data-viec'] === 'o-tick').map((x) => `${x.props['data-mon-id']}:${x.props['data-ma']}`).join()) });
  k('B5 chưa trỏ: không hàng / cột nào tô', bang(tro(), { hang: [], cot: [], o: [] }), js(tro()));
  const ot = (mid, mnc) => T.viec('o-tick', (e) => e.props['data-mon-id'] === mid && e.props['data-ma'] === mnc)[0];
  ot(1, 'dep_da').props.onPointerEnter({});
  const t1 = tro();
  k('B5b trỏ ô (Trà sen, Đẹp da) → hàng 1 + cột dep_da tô, mọi ô cột dep_da tô, ô khác không', bang(t1.hang, [1]) && bang(t1.cot, ['dep_da'])
    && bang(t1.o, ['1:dep_da', '4:dep_da', '3:dep_da', '2:dep_da', '6:dep_da', '7:dep_da', '5:dep_da']), js(t1));
  k('B5c không đổi dữ liệu (không chấm vàng)', !T.tim((e) => e.props['data-cham-vang'] !== undefined).length);
  (ot(5, 'am_bung').props.onFocus || (() => {}))({});   // không có onFocus → ca đỏ, không sập
  k('B5d chuyển (bàn phím / chạm) sang ô khác → tô theo ô mới', bang(tro().hang, [5]) && bang(tro().cot, ['am_bung']), js(tro()));
  const roi = (pointerType) => { const kh = T.tim((e) => /\bnc-bang\b/.test(e.props.className || ''))[0]; kh && kh.props.onPointerLeave && kh.props.onPointerLeave({ pointerType }); };
  roi('touch');   // màn cảm ứng: nhấc ngón tay cũng phát pointerleave cho khung
  k('B5f chạm (pointerType touch) rồi nhấc tay → vệt tô CÒN (hàng 5, cột ấm bụng)', bang(tro().hang, [5]) && bang(tro().cot, ['am_bung']), js(tro()));
  roi('mouse');
  k('B5e chuột rời khung bảng → hết tô', bang(tro(), { hang: [], cot: [], o: [] }), js(tro()));

  // Tải tên nhóm hỏng: bảng vẫn đủ món, nhóm theo mã, báo ngay trong dòng công cụ (không báo nổi — bài cũ A3d7 đếm báo nổi "loi")
  const L = await dung(traGia(MON, true));
  const idL = L.tim((e) => e.props['data-mon'] !== undefined).map((e) => e.props['data-mon']);
  k('B6 tải nhóm hỏng: đủ 7 món, nhóm theo mã (khac_la, nuoc_ep, tra), có dòng báo "Chưa tải được tên nhóm", không báo nổi',
    bang(idL, [5, 2, 6, 7, 1, 4, 3]) && L.viec('loi-nhom').length === 1 && /Chưa tải được tên nhóm/.test(L.chu(L.viec('loi-nhom')[0])) && !L.bao().length, js([idL, L.bao()]));
  return M;
}

// ── C · Chromium: cây dựng thật → HTML + index.css thật → thuộc tính tính được ─────────────────────────────────────────────────────────────────────
const THUOC_KHONG_DON_VI = new Set(['opacity', 'zIndex', 'flex', 'flexGrow', 'flexShrink', 'fontWeight', 'lineHeight', 'order']);
const ten2 = { className: 'class', colSpan: 'colspan', htmlFor: 'for' };
const thoat = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function html(x) {
  if (x === null || x === undefined || x === false || x === true) return '';
  if (typeof x === 'string' || typeof x === 'number') return thoat(x);
  if (Array.isArray(x)) return x.map(html).join('');
  if (typeof x.type === 'function') return '<span style="display:inline-block;width:18px;height:18px"></span>';   // biểu tượng
  if (x.type === 'frag') return html(x.props.children);
  const tt = Object.entries(x.props).filter(([a, v]) => a !== 'children' && typeof v !== 'function' && v !== undefined && v !== null && v !== false).map(([a, v]) => {
    if (a === 'style') return ` style="${thoat(Object.entries(v).map(([p, g]) => `${p.startsWith('--') ? p : p.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${typeof g === 'number' && !THUOC_KHONG_DON_VI.has(p) && !p.startsWith('--') ? g + 'px' : g}`).join(';'))}"`;
    return ` ${ten2[a] || a}="${thoat(v === true ? '' : v)}"`;
  }).join('');
  return `<${x.type}${tt}>${['input', 'img', 'br'].includes(x.type) ? '' : html(x.props.children) + `</${x.type}>`}`;
}

async function phanC(dung) {
  console.log('\nC · Chromium thật: CSS dính / khung cuộn / 390 px / tô hàng–cột (ngoài SỐ CA)');
  let pw = null, trinh = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  try { trinh = pw && await pw.chromium.launch(); } catch { /* có gói mà thiếu Chromium (cổng PR chỉ có npm ci) */ }
  if (!trinh) { console.log('  CHƯA KIỂM phần C — không có playwright / Chromium; chủ quán thử tay A9'); return; }
  try {
    const nhieu = Array.from({ length: 40 }, (_, i) => ({ id: 100 + i, name: i === 0 ? 'Trà thảo mộc hoa cúc kỷ tử táo đỏ long nhãn mật ong rừng nguyên chất ủ lạnh' : `Món thử ${i}`,
      category: i % 2 ? 'tra' : 'nuoc_ep', is_active: 1, nhu_cau: i % 3 ? ['nc1'] : [] }));
    const BAY = ['Ngủ ngon', 'Đẹp da', 'Ấm bụng', 'Tỉnh táo', 'Bổ khí', 'Giải nhiệt', 'Thanh lọc'].map((ten, i) => ({ ma: `nc${i}`, ten, icon: 'moon', anh: null, thu_tu: i + 1, hien: 1 }));   // 7 cột như quán thật
    const M = await dung(traGia(nhieu, false, BAY));
    const oTro = M.viec('o-tick', (e) => e.props['data-mon-id'] === 105 && e.props['data-ma'] === 'nc3')[0];
    if (oTro && oTro.props.onPointerEnter) oTro.props.onPointerEnter({});   // A3: dựng trang ở trạng thái đang trỏ ô (món 105, cột nc3) bằng JSX thật
    const trang = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fs.readFileSync(path.join(CLIENT, 'index.css'), 'utf8')}</style></head><body><div style="padding:16px">${html(M.cay())}</div></body></html>`;
    for (const [rong, cao] of [[1200, 800], [390, 780]]) {
      const tr = await trinh.newPage({ viewport: { width: rong, height: cao } });
      await tr.route('**/*', (q) => q.abort());
      await tr.setContent(trang);
      const d = await tr.evaluate(() => {
        const cs = (e) => (e ? getComputedStyle(e) : {});
        const khung = document.querySelector('.nc-bang');
        const goc = khung && khung.querySelector('thead th:not([data-cot])'), dau = khung && khung.querySelector('thead th[data-cot]');
        const ten = khung && [...khung.querySelectorAll('td.nc-ten-mon')].find((x) => x.textContent.includes('Trà thảo mộc')), o = ten && ten.nextElementSibling.querySelector('.nc-o'), bang = khung && khung.querySelector('table');
        const r = (e) => (e ? e.getBoundingClientRect() : {});
        const ra = { pGoc: [cs(goc).position, cs(goc).top, cs(goc).left], pDau: [cs(dau).position, cs(dau).top], pTen: [cs(ten).position, cs(ten).left],
          tran: khung ? [cs(khung).overflowX, cs(khung).overflowY] : [], caoKhung: khung ? khung.clientHeight : 0, cuonDoc: khung ? khung.scrollHeight - khung.clientHeight : 0,
          cuonNgang: khung ? khung.scrollWidth - khung.clientWidth : 0, rongTen: r(ten).width, bangRong: r(bang).width, khungRong: khung ? khung.clientWidth : 0,
          oCao: [...document.querySelectorAll('.nc-o')].map((x) => x.getBoundingClientRect().height), soDongTenDai: ten ? new Set([...ten.getClientRects()].length ? (() => {
            const rg = document.createRange(); rg.selectNodeContents(ten); return [...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)); })() : []).size : 0,
          congCu: (() => { const c = document.querySelector('.nc-cong-cu'); return c ? [cs(c).flexWrap, new Set([...c.children].map((x) => Math.round(x.getBoundingClientRect().top))).size] : []; })(),
          oSatTen: o && ten ? Math.round(r(o).left - r(ten).right) : 999 };
        const hang = (id) => khung && khung.querySelector(`tr[data-mon="${id}"]`), oCot = (id, ma) => { const b = khung && khung.querySelector(`[data-mon-id="${id}"][data-ma="${ma}"]`); return b && b.closest('td'); };
        const dauCot = (ma) => khung && khung.querySelector(`thead th[data-cot="${ma}"]`);
        ra.to = { tenDam: cs(hang(105) && hang(105).querySelector('.nc-ten-mon')).fontWeight, tenThuong: cs(hang(106) && hang(106).querySelector('.nc-ten-mon')).fontWeight,
          nenHang: cs(oCot(105, 'nc0')).backgroundColor, nenCot: cs(oCot(110, 'nc3')).backgroundColor, nenThuong: cs(oCot(110, 'nc0')).backgroundColor,
          mauDau: cs(dauCot('nc3')).color, mauDauThuong: cs(dauCot('nc0')).color };
        const mauBien = (bien) => { const e = document.createElement('i'); e.style.background = `var(${bien})`; document.body.appendChild(e); const g = getComputedStyle(e).backgroundColor; e.remove(); return g; };
        ra.bien = { nhat: mauBien('--lam-nhat'), trang: mauBien('--trang') };   // màu tô / nền lấy từ bảng màu chung (GIAO-DIEN-4), không viết cứng
        if (khung) { khung.scrollTop = khung.scrollHeight; khung.scrollLeft = khung.scrollWidth; }
        const t = r(khung), cuoi = [...(khung ? khung.querySelectorAll('td.nc-ten-mon') : [])].pop();
        ra.sauCuon = { dauTren: Math.round(r(dau).top - t.top - (khung ? khung.clientTop : 0)), gocTrai: Math.round(r(goc).left - t.left - (khung ? khung.clientLeft : 0)),
          tenTrai: Math.round(r(cuoi).left - t.left - (khung ? khung.clientLeft : 0)), cuoiThay: cuoi ? r(cuoi).bottom <= t.bottom + 1 : false };
        return ra;
      });
      const nhan = `[${rong}px]`;
      kC(`C1 ${nhan} ô góc dính trên + trái, đầu cột dính trên, ô tên món dính trái (getComputedStyle)`, bang(d.pGoc, ['sticky', '0px', '0px']) && bang(d.pDau, ['sticky', '0px']) && bang(d.pTen, ['sticky', '0px']), js([d.pGoc, d.pDau, d.pTen]));
      kC(`C1b ${nhan} khung cuộn riêng: cao ≤ 70% màn, có cuộn dọc trong khung`, d.tran.every((x) => x === 'auto' || x === 'scroll') && d.caoKhung > 0 && d.caoKhung <= cao * 0.7 && d.cuonDoc > 0, js(d.tran.concat([d.caoKhung, d.cuonDoc])));
      kC(`C1c ${nhan} cuộn khung xuống cuối + sang phải: đầu cột vẫn ở đỉnh khung, ô góc + tên món vẫn ở mép trái, hàng cuối thấy được`, d.sauCuon.dauTren === 0 && d.sauCuon.gocTrai === 0 && d.sauCuon.tenTrai === 0 && d.sauCuon.cuoiThay, js(d.sauCuon));
      const to = d.to, { nhat, trang: trangBien } = d.bien;
      kC(`C4 ${nhan} A3 trỏ ô (món 105, cột 4): ô cùng hàng + ô cùng cột nền tô nhạt, ô khác nền trắng; tên món hàng đó đậm, hàng khác không; đầu cột đó đổi màu`,
        to.nenHang === nhat && to.nenCot === nhat && to.nenThuong === trangBien && nhat !== trangBien && Number(to.tenDam) >= 700 && Number(to.tenThuong) < 700
        && !!to.mauDau && !!to.mauDauThuong && to.mauDau !== to.mauDauThuong, js(to));
      kC(`C3 ${nhan} ô tick cao ≥ 40 px`, d.oCao.length > 0 && d.oCao.every((h) => h >= 40), js([...new Set(d.oCao)]));
      if (rong === 1200) {
        kC(`C2 ${nhan} ô sát tên: cột tên ≤ 330 px, tên dài xuống dòng, bảng hẹp hơn khung (không giãn đẩy ô ra mép phải), ô đầu ngay sau tên`,
          d.rongTen > 0 && d.rongTen <= 330 && d.soDongTenDai > 1 && d.bangRong < d.khungRong - 100 && d.oSatTen >= 0 && d.oSatTen <= 12, js([d.rongTen, d.soDongTenDai, d.bangRong, d.khungRong, d.oSatTen]));
      } else {
        kC(`C3b ${nhan} bảng cuộn ngang trong khung, dòng công cụ xuống dòng`, d.cuonNgang > 0 && d.congCu[0] === 'wrap' && d.congCu[1] > 1, js([d.cuonNgang, d.congCu]));
      }
      await tr.close();
    }
  } catch (e) {
    kC('C sập', false, String(e.stack || e).split('\n').slice(0, 2).join(' · '));
  } finally { await trinh.close(); }
}

async function main() {
  await chay('A', phanA);
  let dung = null;
  await chay('B', async () => { if (!fs.existsSync(TEP_MAN)) { k('B0 NhuCau.jsx có mặt', false); return; } dung = await chayMan(TEP_MAN); await phanB(dung); });
  if (dung) await phanC(dung).catch((e) => kC('C sập', false, e.message));
  const kt = (() => { try { return fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8'); } catch { return ''; } })();
  k('K1 npm test (kiem_tra_truoc_khi_giao.js) chạy bài này', /^chayBaiThat\('cong_cu\/thu_NHUCAUBANG1\.js'\);/m.test(kt));
  // GIAO-DIEN-4: bảng màu MỘT chỗ (:root) — luật CSS của việc này chỉ dùng biến. `.nc-o.bat` là dòng cũ NHU-CAU-1 (Phát hiện), không xét.
  const css = (() => { try { return fs.readFileSync(path.join(CLIENT, 'index.css'), 'utf8'); } catch { return ''; } })();
  const khoi = (css.split('/* NHU-CAU-BANG-1:')[1] || '').split('/* DT-LUI-1')[0].replace(/\/\*[\s\S]*?\*\//g, '');
  const maMau = khoi.split('\n').filter((d) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(d) && !d.startsWith('.nc-o.bat '));
  k('M1 khối CSS NHU-CAU-BANG-1 có mặt và không rải mã màu (dùng biến bảng màu)', /\.nc-bang \{/.test(khoi) && maMau.length === 0, js(maMau));
  console.log(`\nTHỬ NHU-CAU-BANG-1: ${dat} đạt · ${hong} hỏng${hongC ? ` · phần C ${hongC} hỏng` : ''}`);
  process.exit(hong || hongC ? 1 : 0);
}
main().catch((e) => { console.error('BÀI THỬ SẬP:', e); process.exit(2); });
