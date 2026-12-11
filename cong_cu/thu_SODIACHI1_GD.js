#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ SO-DIA-CHI-1 — phần MÀN QUẦY: khung giao chọn địa chỉ từ sổ, thẻ khách gọn dùng chung, chữ "Từ dùng chung", không hiện mã vị trí, bill "Giao về"
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có utils/diaChi.js, components/TheKhach.jsx, chip sổ trong KhungGiao, dòng Giao về trên bill).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_SODIACHI1_GD.js
 *
 *  Dựng THẬT từng thành phần (esbuild) — khoá nhánh vẽ, không chỉ dò chuỗi (K3, BAO-1a):
 *   · KhungGiao / TheKhach: khung React GIẢ nhỏ trong bài (useState / useEffect / useRef chạy thật, hiệu ứng chạy, bấm / gõ qua props) với utils/api GIẢ
 *     (ghi lại lời gọi) — khuôn khungManHinh của thu_VOUCHER2.js; utils/diaChi.js THẬT.
 *   · Bill (HoaDonTo, InvoicePreview) + chi tiết đơn (KhungBuoc): React THẬT, renderToStaticMarkup (khuôn thu_DONGOP1.js); hoaDon.js nạp thẳng.
 *  GIỚI HẠN: không trình duyệt / điện thoại thật (không đo pixel); màn Giao hàng (tem túi, chi tiết) chỉ dò nguồn đã bỏ chú thích — hàm in tem không xuất ra.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const CL = (...p) => path.join(GOC, 'client', 'src', ...p);
const doc = (...p) => { try { return fs.readFileSync(CL(...p), 'utf8'); } catch { return ''; } };
const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const MAU_PLUS = /[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}/i;
const MA = '7PG7XRXQ+RC', MA2 = '7PH72MJ6+5V';
const VI_TRI = 'Đã xác định được vị trí giao hàng';
const boCT = (x) => x.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

// ─── Khung React GIẢ: cây phần tử, hook theo vị trí, hiệu ứng chạy sau mỗi lượt vẽ, vẽ lại tới khi yên ───
const FRAG = Symbol.for('sdc.frag');
let dangVe = null, canVe = false;
const tao = (type, props, key) => ({ type, props: props || {}, key });
const khacDeps = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
const R = {
  Fragment: FRAG, jsx: tao, jsxs: tao,
  createElement: (type, cfg, ...con) => tao(type, { ...(cfg || {}), ...(con.length ? { children: con.length === 1 ? con[0] : con } : {}) }, cfg?.key),
  useState(dau) {
    const h = dangVe; const i = h.i++;
    if (!(i in h.s)) h.s[i] = { v: typeof dau === 'function' ? dau() : dau };
    const o = h.s[i];
    o.set = o.set || ((x) => { const v = typeof x === 'function' ? x(o.v) : x; if (!Object.is(v, o.v)) { o.v = v; canVe = true; } });
    return [o.v, o.set];
  },
  useRef(dau) { const h = dangVe; const i = h.i++; if (!(i in h.s)) h.s[i] = { current: dau }; return h.s[i]; },
  useMemo(fn, deps) { const h = dangVe; const i = h.i++; const o = h.s[i] || (h.s[i] = {}); if (!('v' in o) || khacDeps(o.deps, deps)) { o.v = fn(); o.deps = deps; } return o.v; },
  useCallback(fn, deps) { return R.useMemo(() => fn, deps); },
  useEffect(fn, deps) { const h = dangVe; const i = h.i++; const o = h.s[i] || (h.s[i] = {}); if (!o.da || khacDeps(o.deps, deps)) { o.da = true; o.deps = deps; h.fx.push(o); fnCua.set(o, fn); } },
};
const fnCua = new WeakMap();
R.default = R;
globalThis.__SDC_REACT = R;

function dung(C0, props) {
  const kho = new Map();
  let cay = null;
  const ve1 = (n, duong) => {
    if (n == null || n === false || n === true) return null;
    if (Array.isArray(n)) return n.map((x, i) => ve1(x, `${duong}.${x?.key ?? i}`));
    if (typeof n !== 'object') return String(n);
    if (n.type === FRAG) return ve1(n.props.children, duong + 'F');
    if (typeof n.type === 'function') {
      const h = kho.get(duong) || { s: {}, fx: [] };
      kho.set(duong, h); h.i = 0;
      const truoc = dangVe; dangVe = h;
      try { return ve1(n.type(n.props), duong + '>' + (n.type.name || 'C')); } finally { dangVe = truoc; }
    }
    return { type: n.type, props: n.props, con: ve1(n.props.children, duong + '/' + n.type) };
  };
  const ve = () => { canVe = false; cay = ve1(tao(C0, props), 'g'); for (const h of kho.values()) { const ds = h.fx; h.fx = []; for (const o of ds) { if (o.don) o.don(); const r = fnCua.get(o)(); o.don = typeof r === 'function' ? r : null; } } };
  const yen = async () => { for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 0)); if (!canVe) break; ve(); } };
  const phang = (n, ra = []) => { if (n == null) return ra; if (Array.isArray(n)) { n.forEach((x) => phang(x, ra)); return ra; } if (typeof n === 'string') { ra.push(n); return ra; } ra.push(n); phang(n.con, ra); return ra; };
  const chu = (n) => phang(n).filter((x) => typeof x === 'string').join('');
  const m = {
    ve, yen, get cay() { return cay; },
    chu: (n = cay) => chu(n),
    tat: () => phang(cay).filter((x) => typeof x === 'object'),
    nut: (dk) => m.tat().filter((x) => x.type === 'button' && (typeof dk === 'string' ? chu(x).includes(dk) : dk(x))),
    o: (nhan) => m.tat().find((x) => x.type === 'input' && (x.props['aria-label'] === nhan || x.props.placeholder === nhan)),
    doi: async (p) => { props = { ...props, ...p }; ve(); await yen(); },   // đổi props (đổi khách, bật / tắt) — effect theo props chạy lại
    bam: async (n) => { if (!n) throw new Error('không có nút'); await n.props.onClick?.({ stopPropagation() {} }); ve(); await yen(); },
    go: async (o, v) => { if (!o) throw new Error('không có ô'); o.props.onChange({ target: { value: v } }); ve(); await yen(); },
    lop: (lop) => m.tat().filter((x) => String(x.props.className || '').split(' ').includes(lop)),
  };
  return m;
}

// ─── utils/api GIẢ — ghi lời gọi; dữ liệu đặt trước mỗi ca ───
const goi = [];
const D = { so: [], soCho: null, soLoi: null, khachLoi: null, full: { customer: {}, orders: [] }, hoSo: {}, khach: null, baoPhi: null };
globalThis.__SDC_API = {
  soDiaChiApi: {
    ds: async (p) => { goi.push(['ds', p]); if (D.soCho) await D.soCho; if (D.soLoi) throw D.soLoi; return { data: D.so }; },
    them: async (p, b) => { goi.push(['them', p, b]); return { data: [...D.so, { id: 99, ...b, mac_dinh: false, co_vi_tri: false }] }; },
    sua: async (p, id, b) => { goi.push(['sua', p, id, b]); return { data: D.so }; },
  },
  giaoHangApi: {
    caiDat: async () => ({ ahamove: { da_cai: true, goi_y: false } }),
    diaChi: async () => ({ goi_y: [] }),
    baoPhi: async (b) => { goi.push(['baoPhi', b]); return D.baoPhi; },
  },
  customersV2Api: {
    get: async (p) => { goi.push(['get', p]); if (D.khachLoi) throw D.khachLoi; return D.khach; },
    getFull: async (p) => { goi.push(['getFull', p]); return D.full; },
  },
  api: { get: async (u) => { goi.push(['api.get', u]); return D.hoSo; } },
};
let quyen = false;
globalThis.__SDC_AUTH = () => ({ hasPermission: (q) => quyen && q === 'sua_khach' });

async function napGia(rel, chung) {   // chung = nhiều thành phần trong MỘT gói (chung một bản utils/diaChi.js như trên quầy thật)
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const vo = { name: 'sdc', setup(b) {
    b.onResolve({ filter: /\.css$/ }, () => ({ path: 'css', namespace: 'sdc' }));
    b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'sdc' }));
    b.onResolve({ filter: /utils\/api(\.js)?$/ }, () => ({ path: 'api', namespace: 'sdc' }));
    b.onResolve({ filter: /AuthContext(\.jsx)?$/ }, () => ({ path: 'auth', namespace: 'sdc' }));
    b.onResolve({ filter: /thongBaoKho(\.js)?$/ }, () => ({ path: 'bao', namespace: 'sdc' }));
    b.onLoad({ filter: /.*/, namespace: 'sdc' }, (a) => ({ loader: 'js', contents: {
      css: '', react: 'module.exports = globalThis.__SDC_REACT;', api: 'module.exports = globalThis.__SDC_API;',
      auth: 'module.exports = { useAuth: () => globalThis.__SDC_AUTH() };',
      bao: 'module.exports = { baoXong: () => {}, baoLoi: () => {}, baoLoiTu: () => {}, lyDoLoi: (e) => (e && e.message) || "" };' }[a.path] }));
  } };
  const vao = chung ? { stdin: { contents: chung, resolveDir: CL(), loader: 'js' } } : { entryPoints: [CL(...rel)] };
  const kq = await esbuild.build({ ...vao, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    keepNames: true, logLevel: 'silent', define: { 'import.meta.env': '{}' }, plugins: [vo] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return chung ? mo.exports : mo.exports.default;
}
async function napThat(contents) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({ stdin: { resolveDir: path.join(GOC, 'client'), loader: 'js', contents }, bundle: true, write: false, format: 'cjs', platform: 'node',
    jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
    loader: { '.css': 'empty' } });
  const mo = { exports: {} };
  globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, String(e.message).split('\n')[0]); } };

const SO = () => [
  { id: 2, ten: 'Cơ quan', chu: `Toà B tầng 5`, phuong: null, ghi_chu: 'Để ở lễ tân', mac_dinh: true, co_vi_tri: true, ban_do: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MA)}` },
  { id: 1, ten: 'Nhà', chu: 'Số 12 ngõ 74 Trường Chinh', phuong: 'Phường Kim Liên', ghi_chu: null, mac_dinh: false, co_vi_tri: false, ban_do: null },
];

async function main() {
  // ═══ U · hàm chữ địa chỉ ═══
  muc('[GD4] diaChiHien / boMaViTri ở màn ≡ bản máy chủ (cùng bộ chuỗi)');
  let U = null;
  try { U = await import(pathToFileURL(CL('utils', 'diaChi.js')).href); } catch (e) { k('GD4 nạp được client/src/utils/diaChi.js', false, e.message); }
  let SVm = null;
  try { SVm = require(path.join(GOC, 'server', 'utils', 'maViTri.js')); } catch { /* — */ }
  if (U) {
    const BO = [`Số 8, ${MA}`, `${MA}, Số 8`, `Số 8 ${MA} ngõ 74`, `${MA}`, `, ${MA},`, `${MA} ${MA.toLowerCase()}, Hà Nội`, `${MA} Số 8, ${MA2}`, 'Số 8 ngõ 12/34',
      'gọi +84 912 345 678', `A${MA}`, `${MA}A`, 'XRXQ+RC Hà Nội', `Hà Nội, xrxq+rc`, `Số 8 , ngõ 74, ${MA}`, '', '   ', 'Số 8 ngõ 234+56', `Huế${MA}`,
      `${MA}́ Số 1`, 'x'.repeat(301) + ` ${MA}`];
    const lech = typeof SVm?.boMaViTri === 'function' ? BO.filter((s) => U.boMaViTri(s) !== SVm.boMaViTri(s)) : ['máy chủ chưa có boMaViTri'];
    k('GD4 20 chuỗi (mã đầu / giữa / cuối / lặp / hai mã / không mã / chỉ mã / dính chữ / quá dài) → màn = máy chủ', BO.length === 20 && lech.length === 0, J(lech.slice(0, 3)));
    k('GD4b diaChiHien: chỉ có mã → "Đã xác định được vị trí giao hàng"; có chữ → bỏ mã; rỗng → ""', U.diaChiHien(MA) === VI_TRI && U.diaChiHien(`Số 8, ${MA}`) === 'Số 8'
      && U.diaChiHien('') === '' && U.diaChiHien(null) === '', J([U.diaChiHien(MA), U.diaChiHien(`Số 8, ${MA}`)]));
    k('GD15 hai mã khác nhau trong chữ (dữ liệu cũ) → bỏ CẢ HAI', U.diaChiHien(`${MA} Toà B, ${MA2}`) === 'Toà B', U.diaChiHien(`${MA} Toà B, ${MA2}`));
  }

  // ═══ K · KhungGiao ═══
  muc('[GD1 · GD3 · GD6 · GD8] Khung giao: chip sổ địa chỉ · thứ tự ô · chữ "Từ dùng chung"');
  await chay('KhungGiao', async () => {
    const KG = await napGia(['pages', 'BanHang', 'KhungGiao.jsx']);
    D.so = SO(); goi.length = 0;
    let giaoRa = null;
    const p = { bat: true, onBat: () => {}, giao: null, onGiao: (g) => { giaoRa = g; }, khach: { phone: '0912345678', name: 'Chị Lan' } };
    const m = dung(KG, p);
    m.ve(); await m.yen();
    const nhan = m.tat().filter((x) => x.type === 'input').map((x) => x.props['aria-label'] || x.props.placeholder);
    k('GD1b có sổ: chip "🏢 Cơ quan" · "🏠 Nhà" · "＋ Địa chỉ khác"; mặc định (Cơ quan) chọn sẵn', m.nut('🏢 Cơ quan')[0]?.props.className.includes('on') && m.nut('🏠 Nhà').length === 1
      && m.nut('＋ Địa chỉ khác').length === 1, J(m.lop('chip').map((x) => m.chu(x))));
    const toan = m.chu();
    const iVt = toan.indexOf(VI_TRI), iChu = nhan.indexOf('Số nhà, ngõ / ngách, tên đường'), iGc = nhan.indexOf('Ghi chú cho shipper');
    k('GD1b địa chỉ CÓ vị trí: dòng khoá "Đã xác định được vị trí giao hàng" + "Xem vị trí trên bản đồ ›"; ô Số nhà → Ghi chú cho shipper; KHÔNG ô Phường / Xã',
      iVt >= 0 && toan.includes('Xem vị trí trên bản đồ ›') && iChu >= 0 && iGc > iChu && !nhan.includes('Phường / Xã'), J(nhan));
    k('GD8 chọn địa chỉ → ô chữ = chữ của sổ, ô ghi chú = ghi chú cho shipper của địa chỉ', m.o('Số nhà, ngõ / ngách, tên đường')?.props.value === 'Toà B tầng 5'
      && m.o('Ghi chú cho shipper')?.props.value === 'Để ở lễ tân', J([m.o('Số nhà, ngõ / ngách, tên đường')?.props.value, m.o('Ghi chú cho shipper')?.props.value]));
    k('GD3 chữ mờ ô ghi chú có đúng "VD: Toà B tầng 5, gọi trước khi tới"', /VD: Toà B tầng 5, gọi trước khi tới/.test(m.o('Ghi chú cho shipper')?.props.placeholder || ''));
    k('GD6 khung giao KHÔNG còn dòng mẫu mã / gợi ý dán mã; không chuỗi Plus Code nào trong chữ vẽ', !toan.includes('máy tự xếp lên đầu') && !MAU_PLUS.test(toan), toan.slice(0, 200));
    await m.go(m.o('Ghi chú cho shipper'), 'Gọi chị Lan trước 5 phút');
    D.baoPhi = { ma_bao_phi: 'bp1', phi: 21000, km: 3, dia_chi: `${MA}, Toà B tầng 5`, can_xac_nhan: false };
    await m.bam(m.nut('Tính phí')[0]);
    const bp = goi.filter((g) => g[0] === 'baoPhi');
    k('GD8b Tính phí với địa chỉ của sổ → gửi ĐÚNG { dia_chi_id } (không gửi chữ)', bp.length === 1 && J(bp[0][1]) === J({ dia_chi_id: 2 }), J(bp));
    k('S40 ghi chú sửa cho riêng đơn → giao.ghi_chu = chữ đã sửa; KHÔNG gọi sửa sổ', giaoRa?.ghi_chu === 'Gọi chị Lan trước 5 phút' && !goi.some((g) => g[0] === 'sua' || g[0] === 'them'), J(giaoRa));
    // chọn "Nhà" (không vị trí): ô Phường / Xã hiện, đứng SAU ô chữ, không dòng vị trí
    await m.bam(m.nut('🏠 Nhà')[0]);
    const nhan2 = m.tat().filter((x) => x.type === 'input').map((x) => x.props['aria-label'] || x.props.placeholder);
    k('GD1c địa chỉ KHÔNG vị trí: không dòng vị trí; thứ tự Số nhà → Phường / Xã → Ghi chú cho shipper; phường điền sẵn', !m.chu().includes(VI_TRI)
      && nhan2.indexOf('Số nhà, ngõ / ngách, tên đường') < nhan2.indexOf('Phường / Xã') && nhan2.indexOf('Phường / Xã') < nhan2.indexOf('Ghi chú cho shipper')
      && m.o('Phường / Xã')?.props.value === 'Phường Kim Liên' && (m.o('Ghi chú cho shipper')?.props.value || '') === '', J(nhan2));
    // gõ tay (Địa chỉ khác): gửi chữ + phường; sau Tính phí ô chữ KHÔNG hiện chuỗi máy chủ (mã ĐẦU)
    await m.bam(m.nut('＋ Địa chỉ khác')[0]);
    await m.go(m.o('Số nhà, ngõ / ngách, tên đường'), 'Số 3 Phố Huế');
    await m.go(m.o('Phường / Xã'), 'Phường Bạch Đằng');
    goi.length = 0;
    D.baoPhi = { ma_bao_phi: 'bp2', phi: 21000, km: 3, dia_chi: `${MA}, Số 3 Phố Huế, Phường Bạch Đằng`, can_xac_nhan: true };
    await m.bam(m.nut('Tính phí')[0]);
    k('GD1d gõ tay → gửi { dia_chi: "chữ, phường" }; sau Tính phí ô chữ vẫn chữ đã gõ (không mã)', J(goi.find((g) => g[0] === 'baoPhi')?.[1]) === J({ dia_chi: 'Số 3 Phố Huế, Phường Bạch Đằng' })
      && m.o('Số nhà, ngõ / ngách, tên đường')?.props.value === 'Số 3 Phố Huế' && !MAU_PLUS.test(m.chu()), J(goi));
    // khách không có sổ → không chip, vẫn gõ tay được
    D.so = [];
    const m2 = dung(KG, { ...p, khach: { phone: '0900000000', name: 'Anh Minh' } });
    m2.ve(); await m2.yen();
    k('GD1e khách chưa có sổ → không hàng chip; có ô Số nhà + Phường / Xã + Ghi chú cho shipper', m2.lop('chip').length === 0 && !!m2.o('Phường / Xã') && !!m2.o('Ghi chú cho shipper'));
  });

  // ═══ T · TheKhach ═══
  muc('[GD10–GD13 · GD15] Thẻ khách gọn');
  await chay('TheKhach', async () => {
    const TK = await napGia(['components', 'TheKhach.jsx']);
    D.so = [{ ...SO()[1], mac_dinh: true }, { ...SO()[0], mac_dinh: false, chu: `${MA} Toà B, ${MA2}` }]; goi.length = 0; quyen = false;
    const khach = { phone: '0912345678', name: 'Lan', xung_ho: 'chi', balance: 120000, points: 45 };
    const m = dung(TK, { khach, hang: 'Vàng' });
    m.ve(); await m.yen();
    const t0 = m.chu();
    k('GD10 thẻ: "Chị Lan" + chip hạng "Vàng" + SĐT che "091•••5678" (không đủ số) + Ví 120.000đ + Điểm 45', t0.includes('Chị Lan') && m.lop('chip-hang').map((x) => m.chu(x)).join() === 'Vàng'
      && t0.includes('091•••5678') && !t0.includes('0912345678') && t0.includes('Ví120.000đ') && t0.includes('Điểm45'), t0.slice(0, 200));
    k('GD10b dòng mặc định ĐÚNG "🏠 Nhà: Số 12 ngõ 74 Trường Chinh, Phường Kim Liên"', m.chu(m.lop('the-md')[0]) === '🏠 Nhà: Số 12 ngõ 74 Trường Chinh, Phường Kim Liên', m.chu(m.lop('the-md')[0]));
    k('GD11 ba nút đóng sẵn "▸ Địa chỉ (2)" · "▸ Thông tin khách" · "▸ Lịch sử đơn"; nội dung chưa dựng', m.nut('▸ Địa chỉ (2)').length === 1 && m.nut('▸ Thông tin khách').length === 1
      && m.nut('▸ Lịch sử đơn').length === 1 && !t0.includes('Shipper:') && !t0.includes('Email:') && !goi.some((g) => g[0] === 'getFull'), J(m.nut(() => true).map((x) => m.chu(x))));
    k('GD13 khách không có quyền sửa khách → không nút Sửa / Thêm', (await (async () => { await m.bam(m.nut('▸ Địa chỉ (2)')[0]); return m.nut('Sửa').length === 0 && m.nut('Thêm địa chỉ').length === 0; })()));
    const t1 = m.chu();
    k('GD11b mở ▾ Địa chỉ: chip "mặc định" + "đã xác định vị trí" + "Shipper: Để ở lễ tân" + "Xem vị trí trên bản đồ ›"', t1.includes('▾ Địa chỉ (2)') && t1.includes('mặc định')
      && t1.includes('đã xác định vị trí') && t1.includes('Shipper: Để ở lễ tân') && t1.includes('Xem vị trí trên bản đồ ›'), t1.slice(0, 300));
    k('GD15 chữ còn hai mã (dữ liệu cũ) → thẻ không hiện chuỗi Plus Code', !MAU_PLUS.test(t1) && t1.includes('Toà B'), t1.slice(0, 300));
    D.full = { customer: { ngay_sinh: '1990-03-12' }, orders: [{ id: 5, code: 'ORD-5', created_at: '2026-12-09T10:00:00', mon_tom_tat: 'Trà gừng ×2', giao_ve: 'Cơ quan' },
      { id: 4, code: 'ORD-4', created_at: '2026-12-08T09:00:00', mon_tom_tat: 'Nước ép ×1', giao_ve: null }] };
    D.hoSo = { email: 'lan@vidu.vn', gioi_tinh: 'nu' };
    await m.bam(m.nut('▸ Lịch sử đơn')[0]);
    const t2 = m.chu();
    k('GD11c mở ▾ Lịch sử đơn → tải /full; dòng "09/12/2026 · ORD-5 · Trà gừng ×2 · 🛵 Cơ quan" + "… · tại quầy"', goi.some((g) => g[0] === 'getFull')
      && t2.includes('09/12/2026 · ORD-5 · Trà gừng ×2 · 🛵 Cơ quan') && t2.includes('ORD-4 · Nước ép ×1 · tại quầy'), t2.slice(-250));
    await m.bam(m.nut('▸ Thông tin khách')[0]);
    const t3 = m.chu();
    k('GD11d mở ▾ Thông tin khách → Ngày sinh 12/03/1990 · Email · Giới tính Nữ', t3.includes('Ngày sinh: 12/03/1990') && t3.includes('Email: lan@vidu.vn') && t3.includes('Giới tính: Nữ'), t3.slice(-250));
    // GD12: mặc định có vị trí, không chữ
    D.so = [{ id: 7, ten: 'Cơ quan', chu: null, phuong: null, ghi_chu: null, mac_dinh: true, co_vi_tri: true, ban_do: 'https://www.google.com/maps/search/?api=1&query=X' }];
    const m2 = dung(TK, { khach: { ...khach, phone: '0987000111' } });
    m2.ve(); await m2.yen();
    k('GD12 mặc định có vị trí, không chữ → "🏢 Cơ quan: Đã xác định được vị trí giao hàng"', m2.chu(m2.lop('the-md')[0]) === `🏢 Cơ quan: ${VI_TRI}`, m2.chu(m2.lop('the-md')[0]));
    // có quyền: Thêm địa chỉ → gửi đúng thân
    quyen = true; D.so = SO(); goi.length = 0;
    const m3 = dung(TK, { khach: { phone: '0911222333', name: 'Hạnh' } });
    D.khach = { phone: '0911222333', balance: 50000, points: 7, xung_ho: 'co' };
    m3.ve(); await m3.yen();
    k('GD10c màn chỉ có tên + SĐT (📦 Đơn) → tự tải ví / điểm / xưng hô', goi.some((g) => g[0] === 'get') && m3.chu().includes('Cô Hạnh') && m3.chu().includes('Ví50.000đ'), m3.chu().slice(0, 120));
    await m3.bam(m3.nut('▸ Địa chỉ (2)')[0]);
    await m3.bam(m3.nut('Thêm địa chỉ')[0]);
    await m3.go(m3.o('Số nhà, ngõ / ngách, tên đường'), 'Số 9 Phố Huế');
    await m3.go(m3.o('Ghi chú cho shipper'), 'Cổng xanh');
    await m3.bam(m3.nut('Lưu')[0]);
    const th = goi.find((g) => g[0] === 'them');
    k('GD13b có quyền: Thêm địa chỉ → POST đúng { ten, chu, phuong, ghi_chu } (không ma_vi_tri)', th && J(th[2]) === J({ ten: 'Khác', chu: 'Số 9 Phố Huế', phuong: null, ghi_chu: 'Cổng xanh' }), J(th));
    await m3.bam(m3.nut('Sửa')[0]);
    k('GD13c sửa địa chỉ CÓ vị trí → form không có ô Phường / Xã', !m3.o('Phường / Xã') && !!m3.o('Ghi chú cho shipper'));
    const fSua = m3.chu(m3.lop('dc-form')[0]);   // SDC-MA-1: ô sửa của địa chỉ có vị trí báo 'đã có' — không hiện mã
    k('GD13d sửa địa chỉ CÓ vị trí → form hiện "' + VI_TRI + '"', fSua.includes(VI_TRI), fSua.slice(0, 200));
    await m3.bam(m3.nut('Huỷ')[0]);
    await m3.bam(m3.nut('Sửa')[1]);
    const fKhong = m3.chu(m3.lop('dc-form')[0]);
    await m3.bam(m3.nut('Huỷ')[0]);
    await m3.bam(m3.nut('Thêm địa chỉ')[0]);
    const fThem = m3.chu(m3.lop('dc-form')[0]);
    k('GD13e chiều ngược: form sửa địa chỉ CHƯA có vị trí và form THÊM → KHÔNG dòng vị trí', fKhong.includes('Phường / Xã') && !fKhong.includes(VI_TRI)
      && fThem.includes('Tên địa chỉ') && !fThem.includes(VI_TRI), `${fKhong.slice(0, 120)} | ${fThem.slice(0, 120)}`);
    // soát lần 1 lỗi 4 (CLAUDE.md §5.8 không bịa số): chưa biết ví / điểm → "—", KHÔNG "0đ"; tải lỗi thì vẫn "—"
    quyen = false; D.so = []; D.khachLoi = Object.assign(new Error('mất mạng'), { status: 0 });
    const m4 = dung(TK, { khach: { phone: '0933444555', name: 'Tú' } });
    m4.ve(); await m4.yen();
    const t4 = m4.chu();
    k('GD10d màn chỉ có tên + SĐT, tải ví lỗi → Ví "—" · Điểm "—" (không bịa "0đ")', t4.includes('Ví—') && t4.includes('Điểm—') && !t4.includes('0đ'), t4.slice(0, 120));
    D.khachLoi = null;
    // soát lần 1 nghi ngờ: SĐT chưa là khách (khách lẻ chỉ có ví, đơn của khách đã xoá TK) → sổ 404 KHACH_KHONG_TON_TAI = "không có sổ", không báo lỗi đỏ
    D.soLoi = Object.assign(new Error('Không tìm thấy khách hàng'), { status: 404, code: 'KHACH_KHONG_TON_TAI' });
    const m5 = dung(TK, { khach: { phone: '0944555666', name: 'Lẻ', balance: 0, points: 0 } });
    m5.ve(); await m5.yen();
    const t5 = m5.chu();
    k('GD10e SĐT chưa là khách (sổ 404 KHACH_KHONG_TON_TAI) → "Chưa có địa chỉ giao", KHÔNG dòng "Chưa tải được sổ địa chỉ"', t5.includes('Chưa có địa chỉ giao')
      && !t5.includes('Chưa tải được'), t5.slice(0, 200));
    D.soLoi = Object.assign(new Error('mất mạng'), { status: 0 });
    const m6 = dung(TK, { khach: { phone: '0955666777', name: 'Mạng', balance: 0, points: 0 } });
    m6.ve(); await m6.yen();
    k('GD10f đối chứng: sổ lỗi mạng → VẪN báo "Chưa tải được sổ địa chỉ"', m6.chu().includes('Chưa tải được sổ địa chỉ'), m6.chu().slice(0, 200));
    D.soLoi = null;
  });

  // ═══ V2 · soát lần 2 (lỗi 3–7) ═══
  muc('[GD17–GD21] Soát lần 2: sổ về muộn không ghi đè · thẻ sửa → khung giao tải lại · hạng ở 📦 Đơn · "giao" trong lịch sử · lỗi không nuốt im');
  await chay('V2', async () => {
    const { KG, TK, baoSoDoi } = await napGia(null, "export { default as KG } from './pages/BanHang/KhungGiao.jsx'; export { default as TK } from './components/TheKhach.jsx'; export { baoSoDoi } from './utils/diaChi.js';");
    const pG = (phone) => ({ bat: true, onBat: () => {}, giao: null, onGiao: () => {}, khach: { phone, name: 'Chị Lan' } });
    // lỗi 6: sổ về MUỘN sau khi nhân viên đã gõ → KHÔNG ghi đè chữ đã gõ
    quyen = false; D.so = SO(); goi.length = 0;
    let mo; D.soCho = new Promise((r) => { mo = r; });
    const g1 = dung(KG, pG('0912000111'));
    g1.ve(); await g1.yen();
    await g1.go(g1.o('Số nhà, ngõ / ngách, tên đường'), 'Số 5 Phố Lạ');
    D.soCho = null; mo(); await new Promise((r) => setTimeout(r, 0)); g1.ve(); await g1.yen();
    k('GD17 sổ về MUỘN sau khi đã gõ → ô chữ GIỮ "Số 5 Phố Lạ", chip "＋ Địa chỉ khác" đang chọn (không tự chọn mặc định)', g1.o('Số nhà, ngõ / ngách, tên đường')?.props.value === 'Số 5 Phố Lạ'
      && g1.nut('＋ Địa chỉ khác')[0]?.props.className.includes('on') && !g1.nut('🏢 Cơ quan')[0]?.props.className.includes('on'), J(g1.o('Số nhà, ngõ / ngách, tên đường')?.props.value));
    const g1b = dung(KG, pG('0912000112'));
    g1b.ve(); await g1b.yen();
    k('GD17b đối chứng: chưa gõ gì → mặc định (Cơ quan) vẫn tự chọn', g1b.nut('🏢 Cơ quan')[0]?.props.className.includes('on') && g1b.o('Số nhà, ngõ / ngách, tên đường')?.props.value === 'Toà B tầng 5');
    // lỗi 5: thêm địa chỉ ở THẺ khách → khung giao CÙNG khách tải lại sổ (chip mới hiện); khách khác không tải lại
    quyen = true; D.so = SO(); goi.length = 0;
    const g2 = dung(KG, pG('0912000222')), gKhac = dung(KG, pG('0912000333'));
    g2.ve(); await g2.yen(); gKhac.ve(); await gKhac.yen();
    const t2 = dung(TK, { khach: { phone: '0912000222', name: 'Lan', balance: 0, points: 0 } });
    t2.ve(); await t2.yen();
    await t2.bam(t2.nut('▸ Địa chỉ (2)')[0]);
    await t2.bam(t2.nut('Thêm địa chỉ')[0]);
    await t2.go(t2.o('Số nhà, ngõ / ngách, tên đường'), 'Số 9 Phố Huế');
    const dem = (p) => goi.filter((g) => g[0] === 'ds' && g[1] === p).length;
    const truoc2 = dem('0912000222'), truocKhac = dem('0912000333');
    await t2.bam(t2.nut('Lưu')[0]);
    D.so = [...SO(), { id: 99, ten: 'Khác', chu: 'Số 9 Phố Huế', phuong: null, ghi_chu: null, mac_dinh: false, co_vi_tri: false, ban_do: null }];
    g2.ve(); await g2.yen(); gKhac.ve(); await gKhac.yen();
    k('GD18 thẻ khách thêm địa chỉ → khung giao cùng khách tải lại sổ, chip "📍 Khác" hiện; mặc định đang chọn giữ nguyên', dem('0912000222') === truoc2 + 1
      && g2.nut('📍 Khác').length === 1 && g2.nut('🏢 Cơ quan')[0]?.props.className.includes('on'), J({ ds: dem('0912000222') - truoc2, chip: g2.lop('chip').map((x) => g2.chu(x)) }));
    k('GD18b khung giao của khách KHÁC không tải lại', dem('0912000333') === truocKhac, J(dem('0912000333') - truocKhac));
    // lỗi 7: 📦 Đơn (không truyền hang) → chip hạng lấy từ membership của câu trả lời khách
    quyen = false; D.so = []; goi.length = 0;
    D.khach = { phone: '0912000444', balance: 1000, points: 1, membership: { tier_name: 'Kim Cương', status: 'active' } };
    const t3 = dung(TK, { khach: { phone: '0912000444', name: 'Hà' } });
    t3.ve(); await t3.yen();
    k('GD19 thẻ ở 📦 Đơn (chỉ tên + SĐT) → chip hạng "Kim Cương" từ membership', t3.lop('chip-hang').map((x) => t3.chu(x)).join() === 'Kim Cương', J(t3.lop('chip-hang').map((x) => t3.chu(x))));
    D.khach = { phone: '0912000445', balance: 1000, points: 1, membership: null };
    const t3b = dung(TK, { khach: { phone: '0912000445', name: 'Hà' } });
    t3b.ve(); await t3b.yen();
    const t3c = dung(TK, { khach: { phone: '0912000446', name: 'Hà', balance: 0, points: 0, membership: { tier_name: 'Vàng', status: 'active' } }, hang: null });
    t3c.ve(); await t3c.yen();
    k('GD19b đối chứng: không hạng → không chip; màn truyền hang = null (Bán hàng: hạng không dùng được) → không chip', t3b.lop('chip-hang').length === 0 && t3c.lop('chip-hang').length === 0);
    // lỗi 3: đơn có chuyến giao mà không tên địa chỉ (gõ tay / đơn cũ) → "🛵 giao", không "tại quầy"
    D.full = { customer: {}, orders: [{ id: 8, code: 'ORD-8', created_at: '2026-12-09T10:00:00', mon_tom_tat: 'Trà ×1', giao_ve: null, co_giao: 1 },
      { id: 7, code: 'ORD-7', created_at: '2026-12-08T10:00:00', mon_tom_tat: 'Bánh ×1', giao_ve: null, co_giao: 0 }] };
    await t3.bam(t3.nut('▸ Lịch sử đơn')[0]);
    const tl = t3.chu();
    k('GD20 lịch sử đơn: đơn giao gõ tay → "ORD-8 · Trà ×1 · 🛵 giao"; đơn không chuyến → "· tại quầy"', tl.includes('ORD-8 · Trà ×1 · 🛵 giao') && tl.includes('ORD-7 · Bánh ×1 · tại quầy'), tl.slice(-200));
    // lỗi 4: lỗi tải KHÔNG nuốt im lặng (thẻ: ví / điểm; khung giao: sổ); 404 khách chưa có = không báo
    D.khach = null; D.khachLoi = Object.assign(new Error('mất mạng'), { status: 0 });
    const t4 = dung(TK, { khach: { phone: '0912000555', name: 'Tú' } });
    t4.ve(); await t4.yen();
    D.khachLoi = Object.assign(new Error('Không tìm thấy'), { status: 404 });
    const t4b = dung(TK, { khach: { phone: '0912000556', name: 'Tú' } });
    t4b.ve(); await t4b.yen();
    D.khachLoi = null;
    k('GD21 thẻ: tải ví / điểm lỗi mạng → dòng "Chưa tải được ví / điểm"; 404 (SĐT chưa là khách) → không dòng đó', t4.chu().includes('Chưa tải được ví / điểm')
      && !t4b.chu().includes('Chưa tải được'), J([t4.chu().slice(0, 150), t4b.chu().slice(0, 150)]));
    D.soLoi = Object.assign(new Error('mất mạng'), { status: 0 });
    const g5 = dung(KG, pG('0912000666'));
    g5.ve(); await g5.yen();
    D.soLoi = Object.assign(new Error('Không tìm thấy khách hàng'), { status: 404, code: 'KHACH_KHONG_TON_TAI' });
    const g5b = dung(KG, pG('0912000667'));
    g5b.ve(); await g5b.yen();
    D.soLoi = null;
    k('GD21b khung giao: tải sổ lỗi mạng → báo "Chưa tải được sổ địa chỉ" (vẫn gõ tay được); 404 KHACH_KHONG_TON_TAI → không báo', g5.chu().includes('Chưa tải được sổ địa chỉ')
      && !!g5.o('Số nhà, ngõ / ngách, tên đường') && !g5b.chu().includes('Chưa tải được'), J([g5.chu().slice(0, 200), g5b.chu().slice(0, 120)]));

    // ── soát lần 3 (vòng sửa 4) ──
    // lỗi 1–2: sổ đổi CHÍNH địa chỉ đang chọn (thẻ khách sửa) — ghi chú đã sửa cho riêng đơn GIỮ; chỉ đổi ghi chú → phí GIỮ; đổi chữ → điền lại + bỏ phí
    quyen = false; D.so = SO(); goi.length = 0;
    const phiCu = { ma_bao_phi: 'bpX', phi: 21000, km: 3, dia_chi: 'x', ten: 'Chị Lan', sdt: '0912000777', ghi_chu: '' };
    const raG = [];
    const pPhi = (phone) => ({ ...pG(phone), giao: phiCu, onGiao: (g) => raG.push(g) });
    const g6 = dung(KG, pPhi('0912000777'));
    g6.ve(); await g6.yen();
    await g6.go(g6.o('Ghi chú cho shipper'), 'Riêng đơn: gọi trước');
    raG.length = 0;
    D.so = SO().map((d) => (d.id === 2 ? { ...d, ghi_chu: 'Lễ tân tầng 1' } : d));
    baoSoDoi('0912000777'); g6.ve(); await g6.yen();
    const bo = () => raG.filter((g) => g === null).length;
    k('GD22 sổ đổi ghi chú của địa chỉ ĐANG chọn mà nhân viên đã sửa ghi chú cho riêng đơn → ghi chú GIỮ, phí GIỮ, chip Cơ quan vẫn chọn', g6.o('Ghi chú cho shipper')?.props.value === 'Riêng đơn: gọi trước'
      && bo() === 0 && g6.nut('🏢 Cơ quan')[0]?.props.className.includes('on'), J({ gc: g6.o('Ghi chú cho shipper')?.props.value, bo: bo() }));
    D.so = SO().map((d) => (d.id === 2 ? { ...d, chu: 'Toà C tầng 2', ghi_chu: 'Lễ tân tầng 1' } : d));
    baoSoDoi('0912000777'); g6.ve(); await g6.yen();
    k('GD22b sổ đổi CHỮ của địa chỉ đang chọn → ô chữ điền lại "Toà C tầng 2", phí bỏ (gọi onGiao(null)), ghi chú riêng đơn vẫn giữ', g6.o('Số nhà, ngõ / ngách, tên đường')?.props.value === 'Toà C tầng 2'
      && bo() >= 1 && g6.o('Ghi chú cho shipper')?.props.value === 'Riêng đơn: gọi trước', J({ chu: g6.o('Số nhà, ngõ / ngách, tên đường')?.props.value, bo: bo() }));
    D.so = SO(); raG.length = 0;
    const g7 = dung(KG, pPhi('0912000888'));
    g7.ve(); await g7.yen();
    raG.length = 0;
    D.so = SO().map((d) => (d.id === 2 ? { ...d, ghi_chu: 'Lễ tân tầng 1' } : d));
    baoSoDoi('0912000888'); g7.ve(); await g7.yen();
    k('GD22c nhân viên CHƯA sửa ghi chú → sổ đổi ghi chú thì ô ghi chú theo sổ; phí giữ', g7.o('Ghi chú cho shipper')?.props.value === 'Lễ tân tầng 1' && bo() === 0,
      J({ gc: g7.o('Ghi chú cho shipper')?.props.value, bo: bo() }));
    // lỗi 3: đổi khách → cờ "đã gõ" đặt lại: khách mới tự chọn địa chỉ mặc định của mình
    D.so = SO();
    const g8 = dung(KG, pG('0912000991'));
    g8.ve(); await g8.yen();
    await g8.go(g8.o('Số nhà, ngõ / ngách, tên đường'), 'Số 5 Phố Lạ');
    await g8.doi({ khach: { phone: '0912000992', name: 'Anh Bình' } });
    k('GD23 đã gõ tay cho khách A rồi đổi sang khách B → B tự chọn mặc định (Cơ quan), ô chữ = chữ của sổ B', g8.nut('🏢 Cơ quan')[0]?.props.className.includes('on')
      && g8.o('Số nhà, ngõ / ngách, tên đường')?.props.value === 'Toà B tầng 5', J(g8.o('Số nhà, ngõ / ngách, tên đường')?.props.value));
    // lỗi 3 (cùng loại): hạng hết hạn
    D.so = []; D.khach = { phone: '0912000993', balance: 0, points: 0, membership: { tier_name: 'Vàng', status: 'expired' } };
    const t9 = dung(TK, { khach: { phone: '0912000993', name: 'Hà' } });
    t9.ve(); await t9.yen();
    k('GD19c hạng hết hạn → chip "Vàng · hết hạn"', t9.lop('chip-hang').map((x) => t9.chu(x)).join() === 'Vàng · hết hạn', J(t9.lop('chip-hang').map((x) => t9.chu(x))));
  });

  // ═══ B · bill + chi tiết đơn (React thật) ═══
  muc('[GD5 · GD7] Bill "Giao về" + ghi chú cho shipper; không mã ở bill / chi tiết đơn / mẫu bill cũ');
  await chay('bill', async () => {
    const H = await import(pathToFileURL(CL('utils', 'hoaDon.js')).href);
    const hd = { quan: {}, don: { so_bill: '012', gio: '2026-12-10T09:30:00', trang_thai: 'completed' }, khach: { ten: 'Chị Lan', la_khach_le: false },
      mon: [], tien: { gia_goc: 0, tong: 0 }, thanh_toan: [], giao: { dia_chi: `${MA}, Toà B tầng 5`, giao_ve: 'Cơ quan', ghi_chu: 'Gọi trước', giam_aha: 0 } };
    const to = H.dungHoaDon(hd, {}, { lien: 'khach' });
    k('GD7 dungHoaDon: "GIAO HÀNG: Toà B tầng 5" (không mã) · "Giao về: Cơ quan" · "Ghi chú cho shipper: Gọi trước"', to.dau.giao === 'GIAO HÀNG: Toà B tầng 5'
      && to.dau.giao_ve === 'Giao về: Cơ quan' && to.dau.giao_gc === 'Ghi chú cho shipper: Gọi trước', J([to.dau.giao, to.dau.giao_ve, to.dau.giao_gc]));
    const to2 = H.dungHoaDon({ ...hd, giao: { dia_chi: 'Số 3 Phố Huế', ghi_chu: '' } }, {}, { lien: 'khach' });
    k('GD7b đơn giao cũ (không giao_ve, không ghi chú) → không dòng Giao về / ghi chú (S51)', to2.dau.giao === 'GIAO HÀNG: Số 3 Phố Huế' && !to2.dau.giao_ve && !to2.dau.giao_gc);
    const V = await napThat(`import IP, { HoaDonTo } from ${J(CL('components', 'InvoicePreview.jsx'))}; import { KhungBuoc } from ${J(CL('pages', 'Orders', 'PhanBuoc.jsx'))};
      import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (C, p) => renderToStaticMarkup(createElement(C, p)); export { IP, HoaDonTo, KhungBuoc };`);
    const html = V.ve(V.HoaDonTo, { to });
    k('GD7c tờ in (HoaDonTo) vẽ đủ ba dòng, không mã', html.includes('GIAO HÀNG: Toà B tầng 5') && html.includes('Giao về: Cơ quan') && html.includes('Ghi chú cho shipper: Gọi trước') && !MAU_PLUS.test(html));
    const don = { id: 1, code: 'ORD-1', nguon: 'quay', status: 'completed', giao: { buoc: 'dang_giao', ten_nhan: 'An', dia_chi: `Số 8 ngõ 74, ${MA}`, giao_ve: 'Nhà', tai_xe: null, moc: {} } };
    const hb = V.ve(V.KhungBuoc, { d: don });
    k('GD5 chi tiết đơn (🛵 Theo dõi giao): "An · Nhà: Số 8 ngõ 74", không mã', hb.includes('An · Nhà: Số 8 ngõ 74') && !MAU_PLUS.test(hb), hb.slice(0, 300));
    const od = { invoice_number: '1', order_code: 'ORD-1', datetime: '10/12/2026 09:30', staff: 'A', customer: { name: 'Lan', phone: '0912345678', address: `${MA}, Số 12 ngõ 74`, balance: 0 },
      items: [], subtotal: 0, discount: 0, shipping: 0, total: 0, payment_method: 'cash', cash_received: 0, change_amount: 0, balance_amount: 0, debt_amount: 0 };
    const hi = V.ve(V.IP, { config: { show: { customer_address: true, customer_name: true } }, orderData: od });
    k('GD5b mẫu bill cũ (InvoicePreview) địa chỉ khách có mã → in "Số 12 ngõ 74", không mã', hi.includes('Số 12 ngõ 74') && !hi.includes(MA), hi.slice(0, 200));
  });

  // ═══ N · nguồn + dist ═══
  muc('[GD2 · GD9 · GD14] Chữ ở mọi màn · ba màn dùng MỘT thẻ · dist đã build');
  const tatCa = [];
  const quet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) quet(p); else if (/\.(jsx?|css)$/.test(f.name)) tatCa.push(p); } };
  quet(CL());
  const cu = tatCa.filter((p) => /Đã định vị|Ghi chú cho tài xế|Ghi chú tài xế/.test(fs.readFileSync(p, 'utf8'))).map((p) => path.relative(GOC, p));
  k('GD14 client/src không còn "Đã định vị" / "Ghi chú cho tài xế" / "Ghi chú tài xế"', cu.length === 0, J(cu));
  const gh = boCT(doc('pages', 'GiaoHang', 'index.jsx'));
  k('GD2 màn Giao hàng: tem túi + chi tiết dùng "Ghi chú cho shipper:" và diaChiHien (không in mã)', gh.includes("dong('Ghi chú cho shipper:', c.ghi_chu)") && gh.includes("dong('Địa chỉ:', diaChiHien(c.dia_chi))")
    && gh.includes('Địa chỉ: {diaChiHien(ct.dia_chi)}') && gh.includes('Ghi chú cho shipper: {ct.ghi_chu}'));
  const ba = [['pages', 'BanHang', 'ThanhKhach.jsx'], ['pages', 'Orders.jsx'], ['pages', 'Customers.jsx']].map((p) => boCT(doc(...p)));
  k('GD9 Bán hàng · 📦 Đơn · Khách hàng cùng import TheKhach từ components/TheKhach và vẽ <TheKhach', ba.every((s) => /import TheKhach from '(\.\.\/)+components\/TheKhach'/.test(s) && /<TheKhach\b/.test(s)));
  k('GD9b Khách hàng: bỏ ô địa chỉ một dòng + lời gọi PUT /address (địa chỉ sửa ở thẻ → sổ)', !ba[2].includes('/address') && !ba[2].includes('📍 Địa chỉ (hiển thị trên hóa đơn)'));
  const thuMucDist = path.join(GOC, 'client', 'dist', 'assets');
  const js = fs.readdirSync(thuMucDist).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(thuMucDist, f), 'utf8')).join('\n');
  k('GD16 dist đã build: có "Ghi chú cho shipper", "Đã xác định được vị trí giao hàng", "Giao về: ", không còn "máy tự xếp lên đầu"', js.includes('Ghi chú cho shipper')
    && js.includes(VI_TRI) && js.includes('Giao về: ') && !js.includes('máy tự xếp lên đầu'));

  console.log(`\n${hong ? C.do : C.xanh}${C.dam}SO-DIA-CHI-1 (màn quầy): ${dat} đạt · ${hong} hỏng${C.het}`);
  return hong;
}

main().then((h) => process.exit(h ? 1 : 0), (e) => { console.log('SẬP: ' + (e.stack || e)); process.exit(2); });
