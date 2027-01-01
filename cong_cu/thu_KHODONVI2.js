#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-DON-VI-2 — đơn vị nguyên liệu thống nhất (khối lượng HIỆN g, thể tích HIỆN ml) + ô số thông minh ("1,5kg" / "1.500" / "2l").
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHODONVI2.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOSUALOAT2.js: database.js thật + libsql trên kho TẠM, route thật (kho, sao lưu) qua app.listen(0), JWT theo vai trò.
 *  Màn THẬT dựng bằng esbuild, chạy với bộ hook tối giản (không jsdom): component con được vẽ luôn (mo), trừ phần thay bằng vỏ.
 *  Số mong đợi TÍNH TAY (ghi cạnh ca). Nguyên liệu khối lượng: lưu kg, hiện g, he_so_doi 0,001.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khodonvi2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_khodonvi2_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);
const gon = (x) => Number(Number(x).toFixed(6));
const sap = (ten, e) => k(`${ten} — phần này SẬP`, false, String(e && e.message || e).slice(0, 160));

// ─────────────────────────── bộ dựng màn ───────────────────────────
const H = { s: [], i: 0, fx: [] };
const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })),
  useEffect(fn) { const s = slot(() => ({})); if (!s.da) { s.da = true; H.fx.push(fn); } },
  useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
  useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; },
  useCallback: (f) => f });
globalThis.__DV2 = { R, put: [], post: [], get: () => ({}) };
const VO = {
  'utils/api': `export const api = { put: async (u, b) => { globalThis.__DV2.put.push({ u, b }); return {}; }, post: async (u, b) => { globalThis.__DV2.post.push({ u, b }); return { id: 1 }; },
    get: async (u) => globalThis.__DV2.get(u), request: async () => ({}) };`,
  'components/ThanhLuu': 'export const useChuaLuu = (id, c) => { (globalThis.__SO_CL ??= []).push([id, !!c]); };',   // KHO-GON-3: sổ chưa lưu — thử ở thu_KHOGON3
  'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = () => {};', 'thayDoiKho.js': 'export const datChuaLuu = () => {};',
  'lucide-react': 'export const X = () => null;',
  '/guiPhieu': 'import { api } from "utils/api"; export const useGuiPhieu = () => ({ guiPhieu: (d, t) => api.post(d, t), hopChon: null }); export const duyetDuocPhieu = () => true;',   // QUYEN-THEM-2: màn gửi phiếu qua useGuiPhieu — vỏ gửi thẳng api.post như cũ (móc thật: thu_QUYENTHEM2 UI1–UI7)
  react: 'module.exports = globalThis.__DV2.R;', 'react/jsx-runtime': 'module.exports = globalThis.__DV2.R;',
};
/** Dựng file (đường so với client/src) thành module; vo = thay thêm file con bằng vỏ (chỉ đọc props). */
async function dung(tep, vo = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tatCa = { ...VO, ...vo };
  const khop = (p) => Object.keys(tatCa).find((x) => x === p || (/[/.]/.test(x) && p.endsWith(x)));
  const kq = await esbuild.build({
    stdin: { contents: `import * as M from ${js(path.join(CLIENT, tep))}; export * from ${js(path.join(CLIENT, tep))}; export default M.default;`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: tatCa[a.path], loader: 'js' }));
    } }],
  });
  if (!globalThis.window) globalThis.window = { crypto: require('crypto').webcrypto, print: () => {} };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const voCon = (ten) => ({ [ten]: `export default function V() { return null; }` });
/** Vẽ đầy đủ: component con (hàm) được gọi luôn, kết quả treo ở .con. */
const moRong = (x) => (Array.isArray(x) ? x.map(moRong) : x && typeof x === 'object' && x.props
  ? (typeof x.type === 'function' ? { ...x, con: moRong(x.type(x.props)) } : { ...x, props: { ...x.props, children: moRong(x.props.children) } }) : x);
const duyet = (x, f, kq = []) => {
  if (Array.isArray(x)) x.forEach((y) => duyet(y, f, kq));
  else if (x && typeof x === 'object' && x.props) { if (f(x)) kq.push(x); if ('con' in x) duyet(x.con, f, kq); else duyet(x.props.children, f, kq); }
  return kq;
};
const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : x && typeof x === 'object'
  ? ('con' in x ? chuCua(x.con) : chuCua(x.props?.children)) : x == null || typeof x === 'boolean' ? '' : String(x));
/** Màn: C(props) với hook giả → { ve, the, go, roi, bam, nut, chu, tim, cho }. */
function man(C, props) {
  H.s = []; H.fx = []; globalThis.__DV2.put = []; globalThis.__DV2.post = [];
  const ve = () => { H.i = 0; const c = moRong(C(props)); for (const fn of H.fx.splice(0)) fn(); return c; };
  const tim = (f) => duyet(ve(), f)[0]?.props;
  const the = (nhan) => tim((e) => e.type === 'input' && (e.props['aria-label'] === nhan || e.props.placeholder === nhan));
  const nut = (ten) => tim((e) => e.type === 'button' && chuCua(e.props.children).trim() === ten);
  return {
    ve, tim, the, nut,
    go: (nhan, v) => the(nhan)?.onChange?.({ target: { value: v } }),
    roi: (nhan) => the(nhan)?.onBlur?.({ target: {} }),
    bam: async (ten) => { await nut(ten)?.onClick?.(); },
    chu: () => chuCua(ve()),
    cho: () => new Promise((ok) => setTimeout(ok, 5)),
  };
}

const G = { don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001 };
const ML = { don_vi_luu: 'lít', don_vi_hien: 'ml', he_so_doi: 0.001 };
const CAI = { don_vi_luu: 'cái', don_vi_hien: 'cái', he_so_doi: 1 };
const CHON_G = [{ don_vi: 'g', so_luu: 0.001 }, { don_vi: 'kg', so_luu: 1 }, { don_vi: 'gói', so_luu: 0.5, goi: true }];
// Dòng nhắc — chủ quán duyệt tab ⑥ câu 2 (06.12 13:32): màn CÓ ô / chip đơn vị → GHI_CHU_O; màn KHÔNG có → GHI_CHU (gam)
const GHI_CHU = 'Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = gam (ml với chất lỏng).';
const GHI_CHU_O = 'Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = theo ô đơn vị bên cạnh.';

async function phanMan() {
  // ════════ B1 · docSoLuong (thuần) ════════
  muc('B1 · docSoLuong — bảng ca (số mong đợi tính tay, đơn vị HIỆN)');
  let SL;
  try { SL = await dung('utils/soLuong.js'); } catch (e) {   // chưa có file → từng ca vẫn chạy (đỏ riêng), các phần màn sau vẫn chạy
    sap('B1 dựng utils/soLuong.js', e);
    const hong2 = () => { throw new Error('không có utils/soLuong.js'); };
    SL = { docSoLuong: hong2, soViet: hong2, hienLai: hong2 };
  }
  const { docSoLuong, soViet, hienLai } = SL;
  const BANG = [
    ['B1-01', '10kg', G, 10000], ['B1-02', '1,5 kg', G, 1500], ['B1-03', '250', G, 250], ['B1-04', '250g', G, 250], ['B1-05', '2l', ML, 2000],
    ['B1-06', '2 lít', ML, 2000], ['B1-07', '500ml', ML, 500], ['B1-08', '1.500', G, 1500], ['B1-09', '1.500,5', G, 1500.5], ['B1-10', '1.5', G, 1.5],
    ['B1-11', '0.25', G, 0.25], ['B1-12', '1.50', G, 1.5], ['B1-13', '1.5000', G, 1.5], ['B1-14', '1,5,0', G, 'loi'], ['B1-15', '1.500.000', G, 1500000],
    ['B1-16', '10KG', G, 10000], ['B1-17', '  3  g ', G, 3], ['B1-18', '2l', G, 'loi'], ['B1-19', '2kg', CAI, 'loi'], ['B1-20', '-5', G, 'loi'],
    ['B1-21', 'abc', G, 'loi'], ['B1-23', '0.250', G, 0.25], ['B1-24', '1.5.0', G, 'loi'], ['B1-25', '1.234,5678', G, 1234.5678], ['B1-26', '3 cái', CAI, 3],
    ['B1-27', '12.5kg', G, 12500], ['B1-28', '1.5kg', G, 1500], ['B1-29', '2 L', ML, 2000], ['B1-30', '0,5', G, 0.5], ['B1-31', '1.500 g', G, 1500],
    ['B1-32', '1.000,25 ml', ML, 1000.25], ['B1-33', '10 gam', G, 10], ['B1-34', '5 kgg', G, 'loi'], ['B1-35', '1.2345', G, 1.2345], ['B1-36', '12.500', G, 12500],
    ['B1-37', '1234.567', G, 1234.567], ['B1-38', ',5', G, 'loi'], ['B1-39', '1,', G, 'loi'], ['B1-40', '0', G, 0],
  ];
  for (const [ma, chuoi, nl, mong] of BANG) {
    let r; try { r = docSoLuong(chuoi, nl); } catch (e) { r = { nem: e.message }; }
    k(`${ma} "${chuoi}" → ${mong === 'loi' ? 'LỖI' : mong + ' ' + nl.don_vi_hien}`, mong === 'loi' ? !!(r && r.loi) && typeof r.loi === 'string'
      : r && !r.loi && gon(r.so_hien) === gon(mong) && gon(r.so_luu) === gon(mong * nl.he_so_doi), js(r));
  }
  const rong = (() => { try { return [docSoLuong('', G), docSoLuong('  ', G)]; } catch (e) { return [e.message]; } })();
  const am = (() => { try { return docSoLuong('-5', G); } catch (e) { return { nem: e.message }; } })();
  k('B1-20b số âm → lỗi nói rõ "âm"', /âm/.test(am?.loi || ''), js(am));
  k('B1-22 rỗng / toàn khoảng trắng → không lỗi, số null (ô bắt buộc: màn tự khoá nút — B3g-3, B3f-1)', rong.every((x) => x && !x.loi && x.so_luu == null && x.so == null), js(rong));
  const chip = (() => { try { return [docSoLuong('2', { don_vi_chon: CHON_G }, 'gói'), docSoLuong('1kg', { don_vi_chon: CHON_G }, 'g'), docSoLuong('3 hộp', { don_vi_chon: CHON_G }, 'g')]; } catch (e) { return [e.message]; } })();
  k('B1-41 có chip: "2" khi chip gói → 2 gói = 1 kg = 1.000 g (không ghi đơn vị = chip)', chip[0] && chip[0].so === 2 && chip[0].don_vi === 'gói' && gon(chip[0].so_luu) === 1
    && gon(chip[0].so_hien) === 1000, js(chip[0]));
  k('B1-42 có chip: "1kg" khi chip g → đơn vị gõ THẮNG (don_vi kg, so 1)', chip[1] && chip[1].so === 1 && chip[1].don_vi === 'kg' && gon(chip[1].so_luu) === 1, js(chip[1]));
  k('B1-43 có chip: đơn vị không có trong danh sách ("3 hộp") → lỗi', !!chip[2]?.loi, js(chip[2]));
  k('B1-44 không truyền đơn vị mặc định, không chip → đơn vị HIỆN (thành phẩm "ly", he 1)', (() => { try { const r = docSoLuong('2', { don_vi: 'ly', he_so_doi: 1 }); return r.so_luu === 2 && r.so_hien === 2; } catch { return false; } })());

  muc('B4 · số dạng Việt · D1 hiện lại khi rời ô');
  const viet = (() => { try { return [1500, 0.5, 1234.5678, 0.0004, 1500000, 10].map(soViet); } catch (e) { return [e.message]; } })();
  k('B4b soViet: 1.500 · 0,5 · 1.234,5678 · 0,0004 · 1.500.000 · 10', js(viet) === js(['1.500', '0,5', '1.234,5678', '0,0004', '1.500.000', '10']), js(viet));
  const lai = (() => { try { return [hienLai('10kg', G), hienLai('1,5', G), hienLai('abc', G), hienLai('', G), hienLai('2', { don_vi_chon: CHON_G }, 'gói'), hienLai('2l', ML)]; } catch (e) { return [e.message]; } })();
  k('D1a hienLai: "10kg" → "10.000 g" · "1,5" → "1,5 g" · lỗi / rỗng giữ nguyên · ô có chip chỉ hiện số ("2") · "2l" → "2.000 ml"',
    js(lai) === js(['10.000 g', '1,5 g', 'abc', '', '2', '2.000 ml']), js(lai));
  const vong = ['10kg', '0,0005 kg', '1.234,5678', '1.5', '1500', '0.25'].every((x) => { try { const a = docSoLuong(x, G), b = docSoLuong(hienLai(x, G), G); return gon(a.so_luu * 1e6) === gon(b.so_luu * 1e6); } catch { return false; } });
  k('D1b hiện lại rồi đọc lại ra ĐÚNG số cũ (gõ lại không lệch — B4)', vong);
  const gc = (() => { try { return [SL.ghiChuSo(true), SL.ghiChuSo(false), SL.ghiChuSo()]; } catch (e) { return [e.message]; } })();
  k('B2-ghi-chu ghiChuSo: có ô đơn vị → "… = theo ô đơn vị bên cạnh."; không ô (cả khi không truyền) → "… = gam (ml với chất lỏng)." (đúng chữ mẫu chủ quán duyệt 06.12)',
    js(gc) === js([GHI_CHU_O, GHI_CHU, GHI_CHU]), js(gc));

  // ════════ chung.js — một chỗ đọc lượng cho mọi màn ════════
  muc('B3d · chung.js luuCua / dongSo / daDoiTon đọc chữ qua docSoLuong');
  try {
    const CH = await dung('pages/Kho/chung.js');
    const nC = { ...G, don_vi_chon: CHON_G };
    k('B3d-1 luuCua(không chip, "1,5kg") → 1,5 kg', gon(CH.luuCua(G, '1,5kg', '')) === 1.5, String(CH.luuCua(G, '1,5kg', '')));
    k('B3d-2 luuCua(chip g, "250") → 0,25 kg', gon(CH.luuCua(nC, '250', 'g')) === 0.25, String(CH.luuCua(nC, '250', 'g')));
    k('B3d-3 luuCua chữ lạ → NaN (màn khoá nút)', Number.isNaN(CH.luuCua(nC, '1,5,0', 'g')));
    k('B3d-4 dongSo không chip "1.500" → { thuc: 1,5 } kg', js(CH.dongSo(G, '1.500', '', 'thuc')) === js({ thuc: 1.5 }), js(CH.dongSo(G, '1.500', '', 'thuc')));
    k('B3d-5 dongSo có chip "1kg" khi chip g → { so: 1, don_vi: "kg" }', js(CH.dongSo(nC, '1kg', 'g', 'thuc')) === js({ so: 1, don_vi: 'kg' }), js(CH.dongSo(nC, '1kg', 'g', 'thuc')));
    k('B3d-6 dongSo nhận SỐ (lời gọi cũ) như cũ: 2 → { so: 2, don_vi: "g" }', js(CH.dongSo(nC, 2, 'g', 'thuc')) === js({ so: 2, don_vi: 'g' }), js(CH.dongSo(nC, 2, 'g', 'thuc')));
    k('K5a daDoiTon: "800.0" = 800 (lời gọi cũ) · "1.500 g" = 1500 · "1,5kg" = 1500 → KHÔNG đổi', !CH.daDoiTon('800.0', 800) && !CH.daDoiTon('1.500 g', 1500, G) && !CH.daDoiTon('1,5kg', 1500, G));
    k('B3d-7 daDoiTon "1,6kg" so với 1500 g → đổi', CH.daDoiTon('1,6kg', 1500, G) === true);
    const oc = CH.oCua({ cong_thuc: [{ nguyen_lieu_id: 3, luong_hien: 1.234, ...G }] }, { nhom_mon: [], san_pham: [] });   // dòng ĐÚNG dạng máy chủ (duLieu: don_vi_luu / hien / he_so_doi)
    k('B4c lượng công thức hiện dạng Việt kèm đơn vị "1,234 g" (KHÔNG "1.234" sẽ bị đọc là 1234) = đúng chữ ô hiện lại khi rời ô (không "thay đổi" oan)',
      oc.dong[0].so === '1,234 g' && CH.oCua({ cong_thuc: [{ nguyen_lieu_id: 3, luong_hien: 1.234, ...G }] }, { nhom_mon: [], san_pham: [] }).dong[0].so === SL.hienLai('1,234 g', G), js(oc.dong[0]));
    const hl = [CH.hienLuong(1500, 'g'), CH.hienLuong(2000, 'ml'), CH.hienLuong(999, 'g'), CH.hienLuong(3, 'cái')];
    k('A1c hienLuong (dòng "Tính nguyên liệu" màn công thức): 1500 g → "1.500 g", 2000 ml → "2.000 ml" — KHÔNG đổi lên kg / lít (soát vòng 1)',
      js(hl) === js(['1.500 g', '2.000 ml', '999 g', '3 cái']), js(hl));
  } catch (e) { sap('B3d chung.js', e); }

  // ════════ OSoLuong ════════
  muc('B2 · D1 · ô số dùng chung (components/OSoLuong.jsx)');
  try {
    const O = (await dung('components/OSoLuong.jsx')).default;
    let goi = [];
    const vo = (value, them = {}) => man(O, { value, nl: G, onChange: (v) => goi.push(v), 'aria-label': 'ô', ...them });
    const a = vo('10kg');
    k('B2a gõ "10kg" → dòng "→ máy ghi 10.000 g"', /→ máy ghi 10\.000 g/.test(a.chu()), a.chu());
    k('B2-text ô là ô CHỮ (gõ được "1,5kg" — type="number" không nhận)', a.the('ô')?.type === 'text', String(a.the('ô')?.type));
    a.roi('ô');
    k('D1c rời ô → ô hiện "10.000 g"', goi[goi.length - 1] === '10.000 g', js(goi));
    goi = []; a.go('ô', '10.000 g5');
    k('D1d bấm vào sửa như thường: gõ tiếp được, chữ gõ đi thẳng ra ngoài', goi[0] === '10.000 g5', js(goi));
    const b = vo('abc');
    const loi = b.tim((e) => e.props.role === 'alert');
    k('B2b chữ lạ → dòng lỗi đỏ (role=alert), không có "→ máy ghi"', !!loi && !/máy ghi/.test(b.chu()), b.chu());
    goi = []; b.roi('ô');
    k('D1e rời ô khi đang lỗi → KHÔNG đổi chữ (để người gõ thấy và sửa)', goi.length === 0, js(goi));
    const c = vo('2', { nl: { don_vi_chon: CHON_G }, macDinh: 'gói' });
    goi = []; c.roi('ô');
    k('D1f ô có chip: rời ô chỉ hiện số (đơn vị nằm ở chip)', goi.length === 0 || goi[0] === '2', js(goi));
  } catch (e) { sap('B2 OSoLuong', e); }

  // ════════ Sửa hàng loạt ════════
  muc('B3a · B3b · D2 · D3 · sửa hàng loạt (SuaLoat.jsx)');
  try {
    const n1 = { id: 1, ten: 'Cà rốt', ...G, ton_toi_thieu: 1.5, gia_nhap: 20000, han_ngay: 5, dang_dung: 1, nhom_id: null, nha_cung_cap_id: null };
    const ton = new Map([[1, { id: 1, ton_hien: 800, ton: 0.8, he_so_doi: 0.001, don_vi_hien: 'g', don_vi_luu: 'kg', don_vi_chon: CHON_G }]]);
    const props = { dl: { nguyen_lieu: [n1], nhom: [], nha_cung_cap: [] }, ds: [n1], ton, kiem: { duoc_chinh_tay: true, ton_kiem: [], moc: 'm', moc_luc: '2026-12-05T08:00:00' },
      thoat: () => {}, taiLai: () => {}, bamTen: () => {} };
    const SLs = (await dung('pages/Kho/SuaLoat.jsx', voCon('/HopLyDo'))).default;
    const NG = 'Báo sắp hết dưới Cà rốt', DC = 'Đang có Cà rốt';
    let m = man(SLs, props);
    k('B4a ô đầu: Báo sắp hết "1.500 g", Đang có "800 g" (dạng Việt, kèm đơn vị hiện)', m.the(NG)?.value === '1.500 g' && m.the(DC)?.value === '800 g',
      js([m.the(NG)?.value, m.the(DC)?.value]));
    k('B2d ghi chú cố định ở đầu bảng (bảng không có ô đơn vị → "= gam")', m.chu().includes(GHI_CHU) && !m.chu().includes(GHI_CHU_O));
    m.go(NG, '10kg');
    m.roi(NG);
    k('D1g rời ô "Báo sắp hết" → ô hiện "10.000 g"', m.the(NG)?.value === '10.000 g', js(m.the(NG)?.value));
    await m.bam('Xem lại & lưu');
    const hop = () => m.tim((e) => typeof e.props.onLuu === 'function');
    const dongNg = hop()?.dong?.find((d) => d.nhan === 'Báo sắp hết dưới');
    k('D2a Xem lại & lưu: "Báo sắp hết dưới: 1.500 g → 10.000 g" (đơn vị hiện)', dongNg?.cu === '1.500 g' && dongNg?.moi === '10.000 g', js(hop()?.dong));
    await hop()?.onLuu('Sửa nhập nhầm');
    const tg = globalThis.__DV2.put[0]?.b?.thay_doi?.[0]?.ton_toi_thieu;
    k('B3a gửi máy chủ theo đơn vị LƯU: { cu: 1,5, moi: 10 } (kg)', tg && tg.cu === 1.5 && gon(tg.moi) === 10, js(globalThis.__DV2.put));

    m = man(SLs, props);
    m.go(DC, '1,2kg');
    await m.bam('Xem lại & lưu');
    const dongDc = hop()?.dong?.find((d) => d.nhan === 'Đang có');
    k('D2b Xem lại: "Đang có: 800 g → 1.200 g"', dongDc?.cu === '800 g' && dongDc?.moi === '1.200 g', js(hop()?.dong));
    await hop()?.onLuu('Kiểm lại');
    const ct = globalThis.__DV2.put[0]?.b?.chinh_ton?.[0];
    k('B3b Đang có "1,2kg" → chinh_ton { so: 1,2, don_vi: "kg" } (máy chủ tự đổi)', ct && gon(ct.so) === 1.2 && ct.don_vi === 'kg', js(ct));

    m = man(SLs, props);
    m.go(NG, 'abc');
    k('B2c ô lỗi → nút "Xem lại & lưu" KHOÁ + dòng lỗi', m.nut('Xem lại & lưu')?.disabled === true && !!m.tim((e) => e.props.role === 'alert'), js(m.nut('Xem lại & lưu')?.disabled));
    m.go(NG, '2kg'); m.go(DC, '1,5,0');
    k('B2c-2 ô "Đang có" lỗi (ô kia đúng) → vẫn KHOÁ', m.nut('Xem lại & lưu')?.disabled === true);
    m.go(DC, '1kg'); m.go(NG, '1,5,0');
    k('B2c-3 ô "Báo sắp hết" lỗi, ô "Đang có" ĐÚNG (đã có thay đổi hợp lệ) → vẫn KHOÁ', m.nut('Xem lại & lưu')?.disabled === true, js(m.nut('Xem lại & lưu')?.disabled));

    m = man(SLs, props);
    m.go(DC, '800');
    k('K5a gõ "800" (đúng số đang có) → không tính là đổi, nút mờ', m.nut('Xem lại & lưu')?.disabled === true);
    m.go(NG, '');
    await m.bam('Xem lại & lưu');
    const dTrong = hop()?.dong?.find((d) => d.nhan === 'Báo sắp hết dưới');
    k('K5b xoá trắng "Báo sắp hết" → "1.500 g → (trống)", lưu được', dTrong?.moi === '(trống)' && m.nut('Xem lại & lưu')?.disabled === false, js(hop()?.dong));

    const SLthat = (await dung('pages/Kho/SuaLoat.jsx')).default;
    m = man(SLthat, props);
    m.go(NG, '10kg');
    await m.bam('Xem lại & lưu');
    k('D3a hộp xem lại (HopLyDo thật) có dòng "1.500 g → 10.000 g"', /1\.500 g→10\.000 g|1\.500 g → 10\.000 g/.test(m.chu().replace(/\s+/g, ' ')), m.chu().slice(0, 300));
    await m.bam('Quay lại');
    k('D3b bấm "Quay lại" → chưa gửi gì, hộp đóng, ô vẫn giữ "10kg" để sửa', globalThis.__DV2.put.length === 0 && !m.nut('Quay lại') && m.the(NG)?.value === '10kg',
      js([globalThis.__DV2.put.length, !!m.nut('Quay lại'), m.the(NG)?.value]));
  } catch (e) { sap('B3a SuaLoat', e); }

  // ════════ Nhập lô / Đang có sẵn ════════
  muc('B3e · B3i · nhập lô (KhoiNhapLo.jsx — "+ Nhập" và "Đang có sẵn" của thẻ)');
  try {
    const KN = await dung('pages/Kho/KhoiNhapLo.jsx', { ...voCon('/ChonDonVi'), ...voCon('/ChonCo') });
    let doi = [];
    const f = { so: '', dv: 'g', gia: '120', han: '', ncc: null };
    const m = man(KN.default, { f, doi: (x) => doi.push(x), ds: CHON_G, donViLuu: 'kg', nccDs: [] });
    k('B2e ghi chú cố định ở khối nhập (có ô đơn vị → "theo ô đơn vị bên cạnh")', m.chu().includes(GHI_CHU_O) && !m.chu().includes(GHI_CHU));
    m.go('Số nhập', '1kg');
    k('B3e gõ "1kg" khi chip g → chip đổi sang kg (đơn vị gõ thắng), giá đổi theo (120 đ/g → 120.000 đ/kg)', doi[0]?.so === '1kg' && doi[0]?.dv === 'kg' && doi[0]?.gia === '120000', js(doi));
    k('B3i nhapHopLe "1,5" chip g → hợp lệ; "abc" → không', KN.nhapHopLe({ so: '1,5', dv: 'g', gia: '', han: '' }, CHON_G) === true && KN.nhapHopLe({ so: 'abc', dv: 'g', gia: '', han: '' }, CHON_G) === false);
    const d1 = KN.dongNhap({ so: '1,5', dv: 'g', gia: '', han: '' }, CHON_G), d2 = KN.dongNhap({ so: '1kg', dv: 'g', gia: '', han: '' }, CHON_G);
    k('B3i-2 dongNhap gửi SỐ: "1,5" → { so: 1,5, don_vi: "g" } · "1kg" → { so: 1, don_vi: "kg" }', d1.so === 1.5 && d1.don_vi === 'g' && d2.so === 1 && d2.don_vi === 'kg', js([d1, d2]));
  } catch (e) { sap('B3e KhoiNhapLo', e); }

  // ════════ Chỉnh tồn tay ════════
  // ════════ Nhận hàng (soát vòng 1 — đường song song: ô điền sẵn số đặt) ════════
  muc('N · nhận hàng (NhanHang.jsx — "Nhận đủ tất cả" điền sẵn số đặt)');
  try {
    const NH = (await dung('pages/Kho/NhanHang.jsx', { ...voCon('/ChonDonVi'), 'lucide-react': 'const X = () => null; export { X, X as Camera, X as Check, X as FileText, X as ShoppingCart };',
      '/anh': 'export const thuNhoAnh = async () => null; export const guiAnhPhieu = async () => {}; export const ANH_HOA_DON = 1; export const SO_ANH_HOA_DON = 3; export const kb = () => ""; export const mb = () => "";' })).default;
    globalThis.__DV2.get = () => ({ nguyen_lieu: [{ id: 1, ten: 'Trứng gà', ...CAI }, { id: 2, ten: 'Đường cát', ...G, don_vi_chon: CHON_G }], hay_mua: [],
      don_mo: [{ id: 9, so_phieu: 'DH1', tao_luc: '2026-12-05T08:00:00', nha_cung_cap_id: null,
        con_lai: [{ nguyen_lieu_id: 1, con_lai: 1.125 }, { nguyen_lieu_id: 2, con_lai: 0.001125 }] }] });   // Đường: ĐÚNG DẠNG máy chủ gửi (kg / hiện g / chip)
    const m = man(NH, { moPhieu: () => {}, quanLy: false });
    m.ve(); await m.cho();
    m.tim((e) => e.props.className === 'kho-the')?.onClick();
    k('N0 mở đơn: dòng điền sẵn số còn lại 1,125 dạng Việt "1,125" (dongMoi)', m.the('Nhận Trứng gà')?.value === '1,125', js(m.the('Nhận Trứng gà')?.value));
    const xemDuong = m.chu().match(/→ máy ghi [\d.,]+ \S{0,3}/g) || [];   // chữ các phần tử dính liền (không khoảng trắng giữa thẻ)
    k('N4a dòng nguyên liệu g có chip (dữ liệu thật): xem trước "→ máy ghi 1,125 g" — KHÔNG "0,001125 kg" (soát vòng 2)',
      m.chu().includes('→ máy ghi 1,125 g') && !/→ máy ghi [\d.,]+ kg/.test(m.chu()), js(xemDuong));
    k('N4b màn Nhận hàng có ghi chú cố định — có dòng có ô đơn vị → "theo ô đơn vị bên cạnh"', m.chu().includes(GHI_CHU_O) && !m.chu().includes(GHI_CHU));
    m.go('Nhận Trứng gà', '');
    await m.bam('Nhận đủ tất cả');
    k('N1 "Nhận đủ tất cả": số đặt 1,125 điền sẵn dạng Việt "1,125" (String(1.125) = "1.125" sẽ bị đọc là 1125)', m.the('Nhận Trứng gà')?.value === '1,125',
      js(m.the('Nhận Trứng gà')?.value));
    const khoaNhan = m.nut('Nhận hàng (2 dòng) — cộng kho ngay')?.disabled;   // khung bấm gọi onClick cả khi nút khoá → soi riêng
    await m.bam('Nhận hàng (2 dòng) — cộng kho ngay').catch(() => {});   // máy chủ giả trả { id } (không phieu) → moPhieu sau khi gửi ném; chỉ soi thân đã gửi
    const dg = globalThis.__DV2.post[0]?.b?.dong?.[0];
    k('N2 bấm Nhận → gửi luong 1,125 (KHÔNG 1125) · nút không bị khoá vì "1,125"', khoaNhan === false && dg && gon(dg.luong) === 1.125, js([khoaNhan, dg]));
    const dg2 = globalThis.__DV2.post[0]?.b?.dong?.[1];
    k('N5 dòng Đường (chip g) gửi { so: 1,125, don_vi: "g" }', dg2 && gon(dg2.so) === 1.125 && dg2.don_vi === 'g', js(dg2));
  } catch (e) { sap('N NhanHang', e); }

  // ════════ Phát sinh (soát vòng 2 — dòng xác nhận đọc CÙNG phép với số gửi) ════════
  muc('P · phát sinh (PhatSinh.jsx — bước 4 xem phiếu)');
  try {
    const PS = (await dung('pages/Kho/PhatSinh.jsx', { ...voCon('/ChonDonVi'), ...voCon('/ChonNguyenLieu') })).default;
    const muc1 = { nguyen_lieu_id: 3, ten: 'Đường phèn', don_vi: 'g', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, con: 2, don_vi_chon: CHON_G };
    globalThis.__DV2.get = () => ({ muc: [muc1], nhom: [] });
    const m = man(PS, { moPhieu: () => {}, quanLy: false });
    await m.bam('Hỏng');
    m.tim((e) => typeof e.type === 'function' && 'daChon' in e.props)?.chon({ ...muc1, id: 'nl3' });
    await m.bam('Tiếp');
    k('P0 bước "Bao nhiêu?" có ghi chú cố định (món có ô đơn vị → "theo ô đơn vị bên cạnh")', m.chu().includes(GHI_CHU_O) && !m.chu().includes(GHI_CHU));
    m.go('Bao nhiêu Đường phèn', '1.500');
    await m.bam('Xem phiếu');
    const c = m.chu();
    k('P1 gõ "1.500" (chip g) → xem phiếu hiện "1.500 g" (= số gửi 1.500 g) — KHÔNG "1,5 g" (soát vòng 1–2)', /Đường phèn1\.500 g/.test(c) && !/1,5 g/.test(c), c.slice(0, 160));
  } catch (e) { sap('P PhatSinh', e); }
  const ps = fs.readFileSync(path.join(CLIENT, 'pages', 'Kho', 'PhatSinh.jsx'), 'utf8'), nh = fs.readFileSync(path.join(CLIENT, 'pages', 'Kho', 'NhanHang.jsx'), 'utf8');
  k('P0 (QUYEN-THEM-2) Phát sinh gửi phiếu qua useGuiPhieu (./guiPhieu — hỏi người duyệt khi phiếu chờ duyệt), vẽ {hopChon}',
    /import \{ useGuiPhieu \} from '\.\/guiPhieu'/.test(ps) && /\{hopChon\}/.test(ps));
  k('N3 Phát sinh / Nhận hàng: ô lượng KHÔNG còn type="number" (ô số trình duyệt giữ "1.500" = 1,5 trong khi dongSo đọc 1.500) · không còn Number(chon[k]) / Number(d.nhan)',
    !/type="number"[^>]*value=\{(chon\[k\]|d\.nhan)\}/.test(ps + nh) && !/Number\((chon\[k\]|d\.nhan)\)/.test(ps + nh));

  muc('B3g · chỉnh tồn tay (ChinhTonTay.jsx — "Chỉnh tồn" của thẻ)');
  try {
    const CT = (await dung('pages/Kho/ChinhTonTay.jsx', voCon('/ChonDonVi'))).default;
    const m = man(CT, { ton: {}, thu: { id: 1, ten: 'Cà rốt', ...G, ton_hien: 800, don_vi_chon: CHON_G }, xong: () => {}, thoi: () => {} });
    m.go('Số đang có thật', '1,5kg'); m.go('Lý do (bắt buộc)', 'đếm lại');
    k('B2e ghi chú cố định ở khối chỉnh tồn (có ô đơn vị → "theo ô đơn vị bên cạnh")', m.chu().includes(GHI_CHU_O) && !m.chu().includes(GHI_CHU));
    k('B3g gõ "1,5kg" → nút Lưu MỞ, xem trước "1.500 g"', m.nut('Lưu')?.disabled === false && /1\.500 g/.test(m.chu()), js(m.nut('Lưu')?.disabled));
    await m.bam('Lưu');
    const b = globalThis.__DV2.post[0]?.b;
    k('B3g-2 gửi { so: 1,5, don_vi: "kg" }', b && gon(b.so) === 1.5 && b.don_vi === 'kg', js(b));
    k('B3g-4 chip đổi theo đơn vị gõ (kg)', m.tim((e) => typeof e.type === 'function' && 'ds' in e.props)?.value === 'kg', js(m.tim((e) => typeof e.type === 'function' && 'ds' in e.props)?.value));
    m.go('Số đang có thật', '1,5,0');
    k('B3g-3 chữ lạ → nút Lưu KHOÁ', m.nut('Lưu')?.disabled === true);
  } catch (e) { sap('B3g ChinhTonTay', e); }

  // ════════ Kiểm kê ════════
  muc('B3f · kiểm kê (KiemKe.jsx)');
  try {
    const KK = (await dung('pages/Kho/KiemKe.jsx', voCon('/ChonDonVi'))).default;
    globalThis.__DV2.get = () => ({ dong: [{ nguyen_lieu_id: 1, ten: 'Cà rốt', don_vi: 'g', he_so_doi: 0.001, don_vi_chon: CHON_G, chot: 0.8, may: 0.8 }], moc: 'm', moc_luc: 'l' });
    const m = man(KK, { cheDo: 'kiemke', xong: () => {} });
    m.ve(); await m.cho();
    k('B2e ghi chú cố định ở màn kiểm kê (dòng có ô đơn vị → "theo ô đơn vị bên cạnh")', m.chu().includes(GHI_CHU_O) && !m.chu().includes(GHI_CHU));
    m.go('Thực tế Cà rốt', 'abc');
    k('B3f-1 chữ lạ → nút "Chốt & in" KHOÁ', m.nut('Chốt & in')?.disabled === true);
    m.go('Thực tế Cà rốt', '1,5kg');
    await m.bam('Chốt & in');
    const d = globalThis.__DV2.post[0]?.b?.dong?.[0];
    k('B3f-2 "1,5kg" → dòng { so: 1,5, don_vi: "kg" }', d && gon(d.so) === 1.5 && d.don_vi === 'kg', js(d));
  } catch (e) { sap('B3f KiemKe', e); }

  // ════════ Định mức ════════
  muc('B3h · định mức (DinhMuc.jsx)');
  try {
    const DM = (await dung('pages/Kho/DinhMuc.jsx')).default;
    globalThis.__DV2.get = () => ({ mon: [{ san_pham_id: 5, ten: 'Trà', dinh_muc: [{ thu: null, so_luong: 1.125 }] }], nhom: [], han_muc_dat_hang: 0, han_muc_noi_bo: 0 });
    const m = man(DM, { vaiTro: 'manager' });
    m.ve(); await m.cho();
    k('B4d ô định mức hiện "1,125" (không "1.125" sẽ bị đọc là 1125)', m.the('Mọi ngày Trà')?.value === '1,125', js(m.the('Mọi ngày Trà')?.value));
    m.go('Mọi ngày Trà', '2,5');
    await m.bam('Lưu');
    const b = globalThis.__DV2.put[0]?.b;
    k('B3h "2,5" → so_luong 2,5', b && b.dinh_muc?.[0]?.so_luong === 2.5, js(b));
    m.go('Mọi ngày Trà', '2,5,1');
    k('B3h-2 chữ lạ → nút Lưu của món KHOÁ', m.nut('Lưu')?.disabled === true);
  } catch (e) { sap('B3h DinhMuc', e); }

  // ════════ Công thức ════════
  muc('B3c · công thức (KhoiCongThuc.jsx)');
  try {
    const KC = await dung('pages/Kho/KhoiCongThuc.jsx');
    const nlTheo = new Map([[3, { id: 3, ten: 'Cam thảo', ...G }]]);
    const g = KC.dongGui([{ loai: 'nl', id: 3, so: '0,5' }, { loai: 'sp', id: 9, so: '1,5' }], nlTheo);
    k('B3c "0,5" cam thảo → 0,0005 kg; món làm sẵn "1,5" → 1,5', g.length === 2 && gon(g[0].luong) === 0.0005 && g[1].luong === 1.5, js(g));
    k('B3c-2 dòng gõ lỗi bị BÁO (coLoiCongThuc) — không âm thầm bỏ dòng khi Lưu', KC.coLoiCongThuc?.([{ loai: 'nl', id: 3, so: '0,5x' }], nlTheo) === true
      && KC.coLoiCongThuc?.([{ loai: 'nl', id: 3, so: '0,5' }], nlTheo) === false);
    const m = man(KC.default, { f: { kieu: 'pha_tai_cho', dong: [{ loai: 'nl', id: 3, so: '0,5' }] }, doi: () => {}, chuQuan: true, nl: [{ id: 3, ten: 'Cam thảo', ...G, dang_dung: 1 }],
      dsMon: [], spId: 1, banTheo: 'ly', taiNL: async () => {} });
    k('B3c-3 ô công thức xem trước "→ máy ghi 0,5 g" + ghi chú (không ô đơn vị → "= gam")', /→ máy ghi 0,5 g/.test(m.chu()) && m.chu().includes(GHI_CHU) && !m.chu().includes(GHI_CHU_O), m.chu().slice(0, 300));
  } catch (e) { sap('B3c KhoiCongThuc', e); }
}

async function phanMayChu() {
  muc('A · máy chủ: bước 065 · đường thêm · khôi phục sao lưu');
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ve = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  const goi = async (method, url, body, loai) => {
    imLang();
    try {
      const headers = { Authorization: 'Bearer ' + ve };
      if (body) headers['Content-Type'] = loai || 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body ? (loai ? body : JSON.stringify(body)) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;
  const nlTen = (ten) => mot('SELECT * FROM kho_nguyen_lieu WHERE ten = ?', [ten]);

  // ── A3d / A3e khôi phục sao lưu (kho trống) ──
  const khoiPhuc = async (dong, ngay) => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dong), 'Kho - Nguyên liệu');
    if (ngay) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ backup_date: ngay }]), '_Metadata');
    const tep = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const b = '----thudonvi2' + Date.now();
    const than = Buffer.concat([Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="sao_luu.xlsx"\r\nContent-Type: application/octet-stream\r\n\r\n`), tep, Buffer.from(`\r\n--${b}--\r\n`)]);
    return goi('POST', '/backup/restore', than, `multipart/form-data; boundary=${b}`);
  };
  const luc = '2026-11-01T08:00:00';
  const kp1 = await khoiPhuc([
    { id: 1, ten: 'Bột cũ', ten_chuan: 'bot cu', don_vi_luu: 'kg', don_vi_hien: null, he_so_doi: 1, dang_dung: 1, tao_luc: luc },
    { id: 2, ten: 'Ly giấy', ten_chuan: 'ly giay', don_vi_luu: 'cái', don_vi_hien: null, he_so_doi: 1, dang_dung: 1, tao_luc: luc },
    { id: 3, ten: 'Sữa cũ', ten_chuan: 'sua cu', don_vi_luu: 'lít', don_vi_hien: 'lít', he_so_doi: 1, dang_dung: 1, tao_luc: luc },
  ]);
  const [b1, b2, b3] = [await nlTen('Bột cũ'), await nlTen('Ly giấy'), await nlTen('Sữa cũ')];
  k('A3d khôi phục sao lưu cũ (kg hiện null, lít hiện lít) → hiện g / ml, 0,001; "cái" giữ nguyên', kp1.status === 200 && b1?.don_vi_hien === 'g' && gon(b1?.he_so_doi) === 0.001
    && b3?.don_vi_hien === 'ml' && gon(b3?.he_so_doi) === 0.001 && b2?.don_vi_hien == null && Number(b2?.he_so_doi) === 1 && b1?.don_vi_luu === 'kg', js([moTa(kp1), b1, b2, b3]));
  await db.run('DELETE FROM kho_nguyen_lieu');
  const kp2 = await khoiPhuc([{ id: 4, ten: 'Bột thiếu cột', ten_chuan: 'bot thieu cot', don_vi_luu: 'kg', dang_dung: 1, tao_luc: luc }]);
  const b4 = await nlTen('Bột thiếu cột');
  k('A3e tệp sao lưu THIẾU cột don_vi_hien / he_so_doi → vẫn hiện g', kp2.status === 200 && b4?.don_vi_hien === 'g' && gon(b4?.he_so_doi) === 0.001, js([moTa(kp2), b4]));
  await db.run('DELETE FROM kho_nguyen_lieu');
  await db.run('ALTER TABLE pos_nang_cap RENAME TO _tam_pos_nang_cap');   // đọc mốc 065 LỖI → không được âm thầm coi như bản cũ
  let kp4; try { kp4 = await khoiPhuc([{ id: 6, ten: 'Bột lỗi mốc', ten_chuan: 'bot loi moc', don_vi_luu: 'kg', don_vi_hien: null, he_so_doi: 1, dang_dung: 1, tao_luc: luc }], '2099-01-01T00:00:00'); }
  finally { await db.run('ALTER TABLE _tam_pos_nang_cap RENAME TO pos_nang_cap'); }
  const b6 = await nlTen('Bột lỗi mốc');
  k('A3h đọc mốc 065 lỗi → khôi phục BÁO LỖI, không đổi gì (không nuốt lỗi rồi đổi đơn vị hiện — soát vòng 2)', kp4.status !== 200 && !b6, js([moTa(kp4), b6]));
  await db.run('DELETE FROM kho_nguyen_lieu');
  const kp3 = await khoiPhuc([{ id: 5, ten: 'Bột bản mới', ten_chuan: 'bot ban moi', don_vi_luu: 'kg', don_vi_hien: null, he_so_doi: 1, dang_dung: 1, tao_luc: luc }], '2099-01-01T00:00:00');
  const b5 = await nlTen('Bột bản mới');
  k('A3f bản sao lưu ghi SAU bước 065 → khôi phục y nguyên từng ô (K5 — SAOLUU2 F1)', kp3.status === 200 && b5 && b5.don_vi_hien == null && Number(b5.he_so_doi) === 1, js([moTa(kp3), b5]));
  await db.run('DELETE FROM kho_nguyen_lieu');

  // ── A3 đường thêm ──
  const tCu = await goi('POST', '/kho/nguyen-lieu', { ten: 'Thân cũ', don_vi_luu: 'kg', gia_nhap: 50000, han_ngay: 10, ton_toi_thieu: 1 });
  const nCu = await nlTen('Thân cũ');
  k('A3a POST thân cũ (don_vi_luu kg, không don_vi_hien) → hiện g, 0,001; giá / hạn / ngưỡng giữ (K5)', tCu.status === 200 && nCu?.don_vi_hien === 'g' && gon(nCu?.he_so_doi) === 0.001
    && Number(nCu?.gia_nhap) === 50000 && Number(nCu?.han_ngay) === 10 && Number(nCu?.ton_toi_thieu) === 1, js([moTa(tCu), nCu]));
  const tL = await goi('POST', '/kho/nguyen-lieu', { ten: 'Thân cũ lít', don_vi_luu: 'lít' });
  k('A3a-2 thân cũ lít → hiện ml', tL.status === 200 && (await nlTen('Thân cũ lít'))?.don_vi_hien === 'ml', moTa(tL));
  const tKo = await goi('POST', '/kho/nguyen-lieu', { ten: 'Không đơn vị' });
  k('A3b thân không đơn vị → 400 DON_VI_SAI (không còn mặc định kg), không tạo', tKo.status === 400 && tKo.code === 'DON_VI_SAI' && !(await nlTen('Không đơn vị')), moTa(tKo));
  const tMoi = await goi('POST', '/kho/nguyen-lieu', { ten: 'Thân mới', don_vi: 'kg' });
  const nMoi = await nlTen('Thân mới');
  k('A3c thân mới chip kg → lưu kg, hiện g (K5 — đường thẻ không đổi)', tMoi.status === 200 && nMoi?.don_vi_luu === 'kg' && nMoi?.don_vi_hien === 'g', js(nMoi));
  const tCai = await goi('POST', '/kho/nguyen-lieu', { ten: 'Thân cũ cái', don_vi_luu: 'cái' });
  const tGam = await goi('POST', '/kho/nguyen-lieu', { ten: 'Thân cũ gam', don_vi_luu: 'g', ton_toi_thieu: 500, gia_nhap: 120 });
  const bGam = await nlTen('Thân cũ gam');
  k('A3g thân cũ lưu "g" kèm ngưỡng 500 / giá 120 → GIỮ lưu g (số gửi kèm tính theo nó — không thành 500 kg, soát vòng 1)', tGam.status === 200 && bGam?.don_vi_luu === 'g'
    && gon(bGam?.ton_toi_thieu) === 500 && gon(bGam?.gia_nhap) === 120, js([moTa(tGam), bGam]));
  k('A3c-2 thân cũ "cái" → cái / cái / 1 (K5)', tCai.status === 200 && (await nlTen('Thân cũ cái'))?.don_vi_hien === 'cái', moTa(tCai));

  // ── A2 bước 065 ──
  const tao = async (ten, dv, so) => goi('POST', '/kho/nguyen-lieu', { ten, don_vi: dv, nhap: { so, don_vi: dv, ma_gui: 'a2-' + ten } });
  for (const [ten, dv, so] of [['Bột A', 'g', 2000], ['Sữa A', 'ml', 500], ['Trứng A', 'cái', 10], ['Đường A', 'g', 300]]) await tao(ten, dv, so);
  await db.run("UPDATE kho_nguyen_lieu SET don_vi_hien = NULL, he_so_doi = 1 WHERE ten IN ('Bột A', 'Thân cũ')");
  await db.run("UPDATE kho_nguyen_lieu SET don_vi_hien = 'lít', he_so_doi = 1 WHERE ten = 'Sữa A'");
  await db.run("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, dang_dung, tao_luc) VALUES ('Muối A', 'muoi a', 'g', NULL, 1, 1, ?)", [luc]);
  await db.run("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, dang_dung, tao_luc) VALUES ('Bơ lạ', 'bo la', 'kg', NULL, 0.5, 1, ?)", [luc]);
  const tonTruoc = await goi('GET', '/kho/ton');
  const tongTon = (r) => gon((r.nguyen_lieu || []).reduce((s, x) => s + Number(x.ton || 0), 0));
  const dongTon = (r, ten) => (r.nguyen_lieu || []).find((x) => x.ten === ten);
  const truocDuong = await nlTen('Đường A');
  let buoc = null, ra = [];
  try { buoc = require(path.join(MAY_CHU, 'nang_cap', '065_don_vi_hien.js')); } catch (e) { k('A2 bước nâng cấp 065_don_vi_hien.js có', false, e.message.slice(0, 120)); }
  const tx = { run: (s, a) => db.run(s, a), query: (s, a) => db.query(s, a), queryOne: (s, a) => db.queryOne(s, a) };
  const chayBuoc = async () => {
    ra = [];
    const ghi = (...a) => ra.push(a.join(' '));
    console.log = ghi; console.warn = ghi; console.error = ghi;
    try { await buoc.chay(tx, { themCot: async () => {} }); } finally { noiLai(); }
  };
  if (buoc) {
    await chayBuoc();
    const [a, s, t, d, mu, c] = [await nlTen('Bột A'), await nlTen('Sữa A'), await nlTen('Trứng A'), await nlTen('Đường A'), await nlTen('Muối A'), await nlTen('Thân cũ')];
    k('A2a đổi đúng dòng: kg hiện null → g 0,001 · lít hiện lít → ml 0,001', a?.don_vi_hien === 'g' && gon(a?.he_so_doi) === 0.001 && s?.don_vi_hien === 'ml'
      && gon(s?.he_so_doi) === 0.001 && c?.don_vi_hien === 'g', js([a, s, c]));
    k('A2b KHÔNG đổi: cái · kg đã hiện g · lưu theo g (dữ liệu cũ — chỉ báo); don_vi_luu giữ', t?.don_vi_hien === 'cái' && js(d) === js(truocDuong) && mu?.don_vi_hien == null
      && mu?.don_vi_luu === 'g' && a?.don_vi_luu === 'kg' && s?.don_vi_luu === 'lít', js([t, mu]));
    const tonSau = await goi('GET', '/kho/ton');
    k('A2c tổng tồn (đơn vị lưu) trước = sau; Bột A vẫn 2 kg', tongTon(tonTruoc) === tongTon(tonSau) && gon(dongTon(tonSau, 'Bột A')?.ton) === 2,
      js([tongTon(tonTruoc), tongTon(tonSau)]));
    k('A1b /kho/ton: Bột A hiện 2.000 g (ton_hien), Sữa A 500 ml', gon(dongTon(tonSau, 'Bột A')?.ton_hien) === 2000 && gon(dongTon(tonSau, 'Sữa A')?.ton_hien) === 500,
      js([dongTon(tonSau, 'Bột A')?.ton_hien, dongTon(tonSau, 'Sữa A')?.ton_hien]));
    const sl = await mot("SELECT don_vi_hien FROM _sao_luu_065_kho_nguyen_lieu WHERE ten = 'Bột A'");
    k('A2d sao lưu bảng trước khi đổi (_sao_luu_065_kho_nguyen_lieu giữ giá trị cũ)', !!sl && sl.don_vi_hien == null, js(sl));
    k('A2f báo cáo: in số nguyên liệu đã đổi (3) + liệt kê dòng khối lượng lưu theo g (Muối A)', ra.some((l) => /đổi đơn vị hiện 3 nguyên liệu/.test(l)) && ra.some((l) => /Muối A/.test(l)), js(ra));
    const ds = await goi('GET', '/kho/nguyen-lieu');
    k('A1a GET /kho/nguyen-lieu: Bột A don_vi_hien g', (ds.nguyen_lieu || []).find((x) => x.ten === 'Bột A')?.don_vi_hien === 'g');
    await chayBuoc();
    const bo = await nlTen('Bơ lạ');
    k('A2i bước 065: dòng kg hệ số lạ (0,5) → KHÔNG đổi (bước đọc cả cột he_so_doi — cùng vị từ với khôi phục, soát vòng 1)', bo && bo.don_vi_hien == null && gon(bo.he_so_doi) === 0.5, js(bo));
    k('A2e chạy lại → không đổi gì (0 nguyên liệu)', ra.some((l) => /đổi đơn vị hiện 0 nguyên liệu/.test(l)) && (await nlTen('Bột A'))?.don_vi_hien === 'g', js(ra));
  }
  const T = require(path.join(MAY_CHU, 'kho', 'tinh.js'));
  k('A2g tinh.hienChuan: kg/null → g · kg/"KG" → g · "l"/null → ml · kg/g giữ (null) · cái → null', typeof T.hienChuan === 'function'
    && js(T.hienChuan({ don_vi_luu: 'kg', don_vi_hien: null })) === js({ don_vi_hien: 'g', he_so_doi: 0.001 }) && T.hienChuan({ don_vi_luu: 'kg', don_vi_hien: 'KG' })?.don_vi_hien === 'g'
    && T.hienChuan({ don_vi_luu: 'l', don_vi_hien: null })?.don_vi_hien === 'ml' && T.hienChuan({ don_vi_luu: 'kg', don_vi_hien: 'g' }) === null
    && T.hienChuan({ don_vi_luu: 'cái', don_vi_hien: null }) === null);
  k('A2h tinh.hienChuan: hệ số ≠ 1 (dữ liệu lạ / sai — vd 0) → KHÔNG đổi (không che lỗi CHECK khi khôi phục — SAOLUU2 B1)', typeof T.hienChuan === 'function'
    && T.hienChuan({ don_vi_luu: 'kg', don_vi_hien: null, he_so_doi: 0 }) === null && T.hienChuan({ don_vi_luu: 'kg', don_vi_hien: null, he_so_doi: 0.5 }) === null
    && T.hienChuan({ don_vi_luu: 'kg', don_vi_hien: null, he_so_doi: 1 })?.don_vi_hien === 'g');
  sv.close();
}

(async () => {
  try {
    await phanMan();
    await phanMayChu();
  } catch (e) { noiLai(); console.log('Bài thử sập: ' + (e && e.stack || e)); hong++; }
  noiLai();
  const soCL = new Set((globalThis.__SO_CL || []).map((x) => x[0]));
  k('CL (KHO-GON-3) bốn màn có ô lượng đều ghi sổ chưa lưu lúc vẽ thật: Nhận hàng · Phát sinh · Chỉnh tồn · Kiểm kê', ['kho-nhan-hang', 'kho-phat-sinh', 'kho-chinh-ton', 'kho-kiem-ke'].every((x) => soCL.has(x)), [...soCL].join(' '));
  console.log(`\nKHO-DON-VI-2: ${dat} đạt · ${hong} hỏng`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
})();
