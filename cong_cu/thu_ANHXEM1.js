#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ANH-XEM-1 — mọi ảnh ở màn quản lý: bấm ảnh nhỏ = xem to (một khuôn XemAnh) + nút "Tải ảnh về"
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có components/XemAnh.jsx, utils/anh.js; bấm ảnh thẻ còn mở chọn tệp). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_ANHXEM1.js [--goc <thư mục gốc bản sao>]   (đột biến: viec/ANH-XEM-1/dot_bien.py)
 *
 *  CÁCH KIỂM (nói thẳng):
 *   Dựng THẬT bằng esbuild các tệp client/src (XemAnh, utils/anh, Kho/chung, AnhMon, AnhNguyenLieu, SanPham › AnhMonSua / AnhMonMoi,
 *   XemPhieu › AnhHoaDon, 3 màn CaiDat HangThe / GoiNap / GiftCard, NhuCau) với React GIẢ có hook THEO TỪNG component (bung cả component con,
 *   giữ state theo vị trí, chạy effect + dọn effect khi gỡ). Bấm đi qua onClick thật, NỔI BỌT từ nút lên cha tới khi stopPropagation.
 *   utils/api · AuthContext · thongBaoKho · vài khung trang (LoiO, ThanhLuu, HoiPin…) là bản giả ghi lại lời gọi. document / URL / phím giả.
 *   Settings.jsx (quà, ~2000 dòng), DanhSachMon.jsx (nhóm), InvoiceSettings.jsx (logo), TheNguyenLieu.jsx (đầu thẻ), BanHangMoi.jsx: quá lớn để
 *   dựng — khoá chỗ gọi bằng MẪU NGUỒN (ghi "(mẫu nguồn)" ở tên ca); hành vi của ô ảnh mà chúng gọi đã dựng thật ở các ca khác.
 *   react-dom giả: createPortal(x, đích) → nút '#cong' giữ NGUYÊN chỗ trong cây (bấm vẫn nổi bọt theo cây React như thật) + ghi đích.
 *   Mục D (vòng sửa 1–3): đo cỡ / vị trí THẬT bằng Chromium — cây đã dựng đổi ra HTML (nút '#cong' dời ra cuối body như portal); hoá đơn /
 *   ô thẻ / hàng gift dựng từ component thật, logo là DOM chép theo InvoiceSettings. CSS thật: index.css, kho.css; logo thêm NGUYÊN khối <style>
 *   của InvoiceSettings (đặt sau index.css như trang thật). Máy không có Chromium → in "CHƯA KIỂM", không tính là phép
 *   (khuôn thu_DTDINH1); chủ quán thử tay A7 (Safari / iOS chưa ai đo).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');
const NM = path.join(__dirname, '..', 'client', 'node_modules');
const SRC = path.join(GOC, 'client', 'src');
const js = JSON.stringify;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const cho = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const doc = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
const boChu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');

// ── React giả: hook theo từng component (khoá = đường đi trong cây + tên hàm) ──
const FRAG = Symbol('frag');
let CUR = null;
const R = {
  Fragment: FRAG,
  jsx: (type, props, key) => ({ type, props: props || {}, key: key ?? null }),
  createElement: (type, props, ...ch) => ({ type, props: { ...(props || {}), ...(ch.length ? { children: ch.length === 1 ? ch[0] : ch } : {}) }, key: props?.key ?? null }),
  useState(d) { const h = CUR, i = h.i++; if (!(i in h.s)) h.s[i] = { v: typeof d === 'function' ? d() : d }; const o = h.s[i]; return [o.v, (x) => { o.v = typeof x === 'function' ? x(o.v) : x; h.lai(); }]; },
  useEffect(fn, deps) {
    const h = CUR, i = h.i++; const o = h.s[i] || (h.s[i] = { don: null });
    if (!('deps' in o) || !deps || deps.length !== o.deps.length || deps.some((x, j) => !Object.is(x, o.deps[j]))) {
      o.deps = deps || []; h.fx.push(() => { if (typeof o.don === 'function') o.don(); o.don = fn(); });
    }
  },
  useRef(d) { const h = CUR, i = h.i++; return h.s[i] || (h.s[i] = { current: d }); },
  useMemo(fn) { return fn(); }, useCallback: (f) => f, useId: () => ':r1:',
  createContext: (d) => ({ _d: d, Provider: ({ children }) => children }), useContext: (c) => c._d,
  memo: (f) => f, forwardRef: (f) => (p) => f(p, null),
};
R.jsxs = R.jsx; R.useLayoutEffect = R.useEffect;
const ICON = new Map();
const LUCIDE = new Proxy({}, { get: (_, n) => { if (n === '__esModule') return false; if (!ICON.has(n)) { const f = () => R.jsx('svg', { 'data-ic': n }); Object.defineProperty(f, 'name', { value: `Ic${String(n)}` }); ICON.set(n, f); } return ICON.get(n); } });
const RONG = new Proxy({}, { get: (_, n) => (n === '__esModule' ? false : () => null) });

/** Vẽ `goc()` thành cây phần tử chủ ({type, props, kids, cha}); setState vẽ lại cả cây (vi tác vụ). */
function veCay(goc) {
  const kho = new Map(); const fx = []; let hen = false; const man = { cay: [] };
  const lai = () => { if (!hen) { hen = true; Promise.resolve().then(() => { hen = false; ve(); }); } };
  function bung(el, p, cha) {
    if (el == null || typeof el === 'boolean') return [];
    if (Array.isArray(el)) return el.flatMap((x, i) => bung(x, `${p}.${x && x.key != null ? 'k' + x.key : i}`, cha));
    if (typeof el !== 'object') return [String(el)];
    if (el.type === FRAG) return bung(el.props.children, p + '.f', cha);
    if (typeof el.type === 'function') {
      const id = `${p}/${el.type.name}`;
      let h = kho.get(id); if (!h) kho.set(id, (h = { s: [], fx, lai }));
      h.dung = true; h.i = 0; CUR = h;
      let ra; try { ra = el.type(el.props); } finally { CUR = null; }
      return bung(ra, id, cha);
    }
    const n = { type: el.type, props: el.props, cha, kids: [] };
    n.kids = bung(el.props.children, `${p}/${el.type}`, n);
    return [n];
  }
  function ve() {
    for (const h of kho.values()) h.dung = false;
    man.cay = bung(goc(), '', null);
    for (const [id, h] of kho) if (!h.dung) { for (const o of h.s) if (o && typeof o.don === 'function') o.don(); kho.delete(id); }
    for (const f of fx.splice(0)) f();
  }
  ve();
  man.ve = ve;
  man.tat = () => { const ra = []; const d = (ns) => { for (const n of ns) if (typeof n === 'object') { ra.push(n); d(n.kids); } }; d(man.cay); return ra; };
  man.tim = (f) => man.tat().filter(f);
  return man;
}
const chu = (n) => (typeof n === 'string' ? n : n.kids.map(chu).join(''));
const lop = (n) => String(n.props.className || '').split(/\s+/);
/** Bấm: gọi onClick từ phần tử lên các cha tới khi stopPropagation (nổi bọt như trình duyệt). */
async function bam(n) {
  let dung = false; const su = { stopPropagation() { dung = true; }, preventDefault() {}, target: n };
  for (let x = n; x && !dung; x = x.cha) if (typeof x.props.onClick === 'function') { su.currentTarget = x; await x.props.onClick(su); }
  await cho();
}
const nutXem = (man) => man.tim((n) => n.type === 'button' && lop(n).includes('xem-anh-nut'));
const hop = (man) => man.tim((n) => lop(n).includes('xem-anh-nen'));
const nutTai = (man) => man.tim((n) => n.type === 'button' && /^(Tải ảnh về|Đang tải…)$/.test(chu(n).trim()));
const anhHop = (man) => { const h = hop(man)[0]; if (!h) return null; const d = []; (function f(ns) { for (const x of ns) if (typeof x === 'object') { if (x.type === 'img') d.push(x); f(x.kids); } })(h.kids); return d[0] || null; };
const oFile = (man) => man.tim((n) => n.type === 'input' && n.props.type === 'file');

// ── trình duyệt giả ──
const G = { neo: [], tao: [], thuHoi: [], canvas: 0, phim: new Map(), api: [], bao: [], user: { role: 'owner' }, tra: () => null, taiTra: null };
const nghe = { addEventListener: (t, f) => { if (!G.phim.has(t)) G.phim.set(t, new Set()); G.phim.get(t).add(f); }, removeEventListener: (t, f) => { G.phim.get(t)?.delete(f); } };
const soNghe = () => [...(G.phim.get('keydown') || [])].length;
const anPhim = async (key) => { for (const f of [...(G.phim.get('keydown') || [])]) f({ key, preventDefault() {} }); await cho(); };
globalThis.window = { ...nghe, location: { pathname: '/', href: '' }, innerWidth: 390, innerHeight: 844 };
globalThis.document = {
  ...nghe,
  body: { appendChild() {} },
  createElement: (loai) => {
    if (loai === 'canvas') { G.canvas++; return { getContext: () => ({ drawImage() {} }), toBlob: (cb) => cb(new Blob(['x'])) }; }
    const a = { click() { G.neo.push({ href: a.href, download: a.download }); }, remove() {} };
    return a;
  },
};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
URL.createObjectURL = (b) => { G.tao.push(b); return `blob:thu/${G.tao.length}`; };
URL.revokeObjectURL = (u) => { G.thuHoi.push(u); };
const datMoi = () => { G.neo = []; G.tao = []; G.thuHoi = []; G.canvas = 0; G.api = []; G.bao = []; G.taiTra = null; };

// bản giả của các mô-đun ngoài (gọi ghi vào G.api, trả theo G.tra)
const goi = (ten) => async (...a) => { G.api.push([ten, ...a]); return G.tra(ten, ...a); };
const taiTep = async (duong) => { G.api.push(['taiTep', duong]); if (G.taiTra instanceof Error) throw G.taiTra; return G.taiTra || { blob: new Blob(['BYTE-MAY-CHU'], { type: 'image/webp' }), kieu: 'image/webp' }; };
const API = {
  api: { get: goi('get'), put: goi('put'), post: goi('post'), delete: goi('delete'), request: goi('request'), taiTep },
  anhTheApi: { gui: goi('anhThe.gui'), tai: goi('anhThe.tai'), xoa: goi('anhThe.xoa'), oCoDinh: goi('anhThe.oCoDinh') },
  hangApi: { ds: goi('hang.ds'), luu: goi('hang.luu'), xoa: goi('hang.xoa') },
  goiNapApi: { tatCa: goi('goiNap.tatCa'), them: goi('goiNap.them'), sua: goi('goiNap.sua') },
  giftCardApi: { tatCa: goi('gift.tatCa'), caiDat: goi('gift.caiDat'), them: goi('gift.them'), sua: goi('gift.sua'), luuCaiDat: goi('gift.luuCaiDat') },
  nhuCauApi: new Proxy({}, { get: (_, n) => goi(`nhuCau.${String(n)}`) }),
};
const VO = {
  api: new Proxy(API, { get: (o, n) => (n in o ? o[n] : n === '__esModule' ? false : goi(String(n))) }),
  AuthContext: { useAuth: () => ({ user: G.user, hasPermission: () => true }) },
  thongBaoKho: { baoXong: (t) => G.bao.push(['xong', t]), baoLoiTu: (t, e) => G.bao.push(['loi', t, e && e.message]), baoLoi: (t) => G.bao.push(['loi', t]), lyDoLoi: (e) => (e && e.message) || 'lỗi' },
  // nhập mặc định từ mô-đun ngoài (esbuild cjs, chế độ node): default = CẢ đối tượng mô-đun → đưa thẳng hàm
  LoiO: () => null, ThanhLuu: () => null, HoiPin: () => null, useThayDoi: () => [false, () => {}], kiemCaiDat: { kiemHang: () => null, ghepSauTai: (a, b) => b },
  ThongTinMon: { quenNhuCau() {}, __esModule: true },
};
const VO_MAU = /(?:^|[\\/])(utils[\\/]api|AuthContext|thongBaoKho|LoiO|ThanhLuu|HoiPin|useThayDoi|kiemCaiDat|ThongTinMon)(\.jsx?)?$/;   // theo tên tệp — cả './thongBaoKho.js' nhập từ trong components/

async function dungGoi() {
  const esbuild = require(path.join(NM, 'esbuild'));
  const p = (...a) => js(path.join(SRC, ...a));
  const nguon = `export * as XA from ${p('components', 'XemAnh.jsx')};
export * as UA from ${p('utils', 'anh.js')};
export * as CH from ${p('pages', 'Kho', 'chung.js')};
export * as AM from ${p('pages', 'BanHang', 'AnhMon.jsx')};
export * as NL from ${p('pages', 'Kho', 'AnhNguyenLieu.jsx')};
export { AnhMonSua__thu as AnhMonSua, AnhMonMoi__thu as AnhMonMoi, AnhMonXem__thu as AnhMonXem } from ${p('pages', 'Kho', 'SanPham.jsx')};
export { AnhHoaDon__thu as AnhHoaDon } from ${p('pages', 'Kho', 'XemPhieu.jsx')};
export { default as HangThe } from ${p('pages', 'CaiDat', 'HangThe.jsx')};
export { default as GoiNap } from ${p('pages', 'CaiDat', 'GoiNap.jsx')};
export { default as GiftCard } from ${p('pages', 'CaiDat', 'GiftCard.jsx')};
export { default as NhuCau } from ${p('pages', 'CaiDat', 'NhuCau.jsx')};`;
  const kq = await esbuild.build({
    stdin: { contents: nguon, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', packages: 'external', keepNames: true, logLevel: 'silent',
    loader: { '.css': 'empty' }, define: { 'import.meta.env': '{}' },
    plugins: [{ name: 'vo-anhxem', setup(b) {
      b.onResolve({ filter: VO_MAU }, (a) => ({ path: `vo:${a.path.match(VO_MAU)[1].split(/[\\/]/).pop()}`, external: true }));
      b.onLoad({ filter: /pages[\\/]Kho[\\/](SanPham|XemPhieu)\.jsx$/ }, (a) => ({ loader: 'jsx', contents: fs.readFileSync(a.path, 'utf8')
        + (a.path.endsWith('SanPham.jsx') ? `\nexport { AnhMonSua as AnhMonSua__thu, AnhMonMoi as AnhMonMoi__thu };\nexport const AnhMonXem__thu = ${/function AnhMonXem\b/.test(fs.readFileSync(a.path, 'utf8')) ? 'AnhMonXem' : 'undefined'};\n`
          : '\nexport { AnhHoaDon as AnhHoaDon__thu };\n') }));   // AnhMonXem: chưa có (bản trước vòng sửa 4) → undefined, ca M21 đỏ thay vì cả bài sập
    } }],
  });
  const mo = { exports: {} };
  const nap = (ten) => (ten === 'react' ? R : ten === 'react/jsx-runtime' || ten === 'react/jsx-dev-runtime' ? R : ten === 'lucide-react' ? LUCIDE
    : ten === 'react-dom' ? { createPortal: (x, dich) => R.jsx('#cong', { children: x, dich }) }
    : ten.startsWith('vo:') ? VO[ten.slice(3)] : RONG);
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, nap);
  return mo.exports;
}

const URL_HANG = '/api/pos/tiers/anh/7/0123456789ab';
const DATA = (kieu, chuoi) => `data:${kieu};base64,${Buffer.from(chuoi).toString('base64')}`;
const docBlob = async (b) => Buffer.from(await b.arrayBuffer()).toString();

async function main() {
  const M = await dungGoi();
  const { XA, UA, CH, AM } = M;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, String(e.stack).split('\n').slice(0, 2).join(' ')); } };
  const dung = (Comp, props) => veCay(() => R.jsx(Comp, props));

  // ═══ A1 — hộp xem ảnh + tải về ═══
  muc('[A1] Khuôn chung XemAnh: hộp xem to, đóng ✕ / ngoài / Esc, Tải ảnh về đúng byte');
  await chay('A1', async () => {
    datMoi();
    const dong = [];
    const m = dung(XA.default, { anh: URL_HANG, ten: 'Ảnh hạng Kim Cương', tenTep: 'hạng Kim Cương', layTep: taiTep, onDong: () => dong.push(1) });
    const img = anhHop(m);
    k('X1a hộp xem có ảnh đúng đường dẫn + tên ảnh hiện trong hộp', !!img && img.props.src === URL_HANG && chu(hop(m)[0]).includes('Ảnh hạng Kim Cương'), img ? img.props.src : 'không có hộp');
    const x = m.tim((n) => n.type === 'button' && (n.props['aria-label'] === 'Đóng' || chu(n).trim() === '✕'))[0];
    if (x) await bam(x);
    k('X1b bấm ✕ → đóng (onDong đúng MỘT lần)', dong.length === 1, js(dong));
    const cong = hop(m)[0] && hop(m)[0].cha;
    k('X6 hộp vẽ thẳng vào document.body (createPortal) — khối cha (luật img, opacity, z-index) không chạm tới hộp',
      !!cong && cong.type === '#cong' && cong.props.dich === globalThis.document.body, cong ? `${cong.type} · đích ${cong.props.dich === globalThis.document.body ? 'body' : js(cong.props.dich)}` : hop(m)[0] ? 'hộp vẽ tại chỗ (không qua createPortal)' : 'không có hộp');
    dong.length = 0;
    await bam(img);
    k('X1c bấm vào ẢNH trong hộp → KHÔNG đóng', dong.length === 0, js(dong));
    dong.length = 0;
    await bam(hop(m)[0]);
    k('X1d bấm nền tối (ngoài ảnh) → đóng', dong.length === 1, js(dong));
    dong.length = 0;
    await anPhim('Enter');
    k('X1e phím khác Esc → KHÔNG đóng', dong.length === 0, js(dong));
    await anPhim('Escape');
    k('X1f phím Esc → đóng', dong.length === 1, `${js(dong)} · ${soNghe()} lắng nghe`);
    await bam(nutTai(m)[0]);
    k('X3a hộp có nút "Tải ảnh về": gọi layTep(đường dẫn ảnh) đúng MỘT lần', js(G.api) === js([['taiTep', URL_HANG]]), js(G.api));
    k('X3b lưu ĐÚNG khối byte máy chủ trả, tên tệp không dấu theo tên (hang-kim-cuong.webp), không vẽ lại canvas',
      G.neo.length === 1 && G.neo[0].download === 'hang-kim-cuong.webp' && G.tao.length === 1 && (await docBlob(G.tao[0])) === 'BYTE-MAY-CHU' && G.canvas === 0, js(G.neo));
  });

  await chay('A1b', async () => {
    // BamXemAnh: mở / đóng / gỡ lắng nghe phím
    datMoi();
    const m = dung(XA.BamXemAnh, { anh: URL_HANG, ten: 'Ảnh thử', layTep: taiTep, children: R.jsx('img', { src: URL_HANG, className: 'nho' }) });
    const truoc = soNghe();
    k('X4a BamXemAnh: chưa bấm → chưa có hộp, ảnh nhỏ nằm TRONG nút xem', hop(m).length === 0 && nutXem(m).length === 1 && nutXem(m)[0].kids.some((n) => n.type === 'img'), '');
    await bam(nutXem(m)[0]);
    k('X4b bấm ảnh nhỏ → hộp mở, ảnh to đúng đường dẫn', anhHop(m)?.props.src === URL_HANG, js(anhHop(m)?.props.src));
    await anPhim('Escape');
    k('X4c Esc → hộp đóng, lắng nghe phím được gỡ (không rò)', hop(m).length === 0 && soNghe() === truoc, `hộp ${hop(m).length} · nghe ${truoc}→${soNghe()}`);
    await bam(nutXem(m)[0]);
    const x = m.tim((n) => n.type === 'button' && n.props['aria-label'] === 'Đóng')[0];
    if (x) await bam(x);
    k('X4d ✕ → hộp đóng', hop(m).length === 0, '');
    for (const anh of [null, '', undefined]) {
      const t = dung(XA.BamXemAnh, { anh, ten: 'Ảnh thử', children: R.jsx('span', { className: 'ly' }) });
      k(`X4e chưa có ảnh (${js(anh)}) → KHÔNG nút xem, hình mặc định vẫn vẽ`, nutXem(t).length === 0 && t.tim((n) => lop(n).includes('ly')).length === 1, '');
    }
    // bấm nút xem nằm trong thẻ có onClick riêng → KHÔNG nổi bọt lên thẻ cha
    const cha = [];
    const m2 = veCay(() => R.jsx('div', { onClick: () => cha.push(1), children: R.jsx(XA.BamXemAnh, { anh: URL_HANG, ten: 'Ảnh', children: 'x' }) }));
    await bam(nutXem(m2)[0]);
    k('X4f bấm ảnh nhỏ KHÔNG nổi bọt lên phần tử cha (hộp mở, onClick cha không chạy)', cha.length === 0 && hop(m2).length === 1, js(cha));
    const dongHop = cha.length;
    await bam(hop(m2)[0]);
    k('X4g bấm nền hộp → đóng, cũng KHÔNG nổi bọt lên thẻ cha', hop(m2).length === 0 && cha.length === dongHop, js(cha));
  });

  await chay('A1c', async () => {
    // NutTaiAnh: data URL / blob / lỗi / khoá bấm đôi
    datMoi();
    const du = DATA('image/png', 'PNG-GOC-NGUYEN-LIEU');
    const m = dung(XA.NutTaiAnh, { anh: du, tenTep: 'Đường phèn' });
    await bam(nutTai(m)[0]);
    k('X3c ảnh data URL → KHÔNG gọi máy chủ, lưu đúng byte giải mã + đúng loại (duong-phen.png)',
      G.api.length === 0 && G.neo.length === 1 && G.neo[0].download === 'duong-phen.png' && (await docBlob(G.tao[0])) === 'PNG-GOC-NGUYEN-LIEU' && G.tao[0].type === 'image/png', js([G.api, G.neo]));
    const b = dung(XA.NutTaiAnh, { anh: 'blob:http://x/123', tenTep: 'Món mới', layTep: taiTep });
    k('X3d ảnh blob: (đang giữ ở máy, chưa lưu) → KHÔNG có nút Tải ảnh về', nutTai(b).length === 0, '');
    const kl = dung(XA.NutTaiAnh, { anh: URL_HANG, tenTep: 'X' });
    k('X3e ảnh máy chủ mà màn không đưa layTep → KHÔNG có nút (không tự fetch trần)', nutTai(kl).length === 0, '');
    k('X3f chưa có ảnh → KHÔNG có nút', nutTai(dung(XA.NutTaiAnh, { anh: null, tenTep: 'X', layTep: taiTep })).length === 0, '');
    datMoi(); G.taiTra = new Error('mất mạng');
    const l = dung(XA.NutTaiAnh, { anh: URL_HANG, tenTep: 'X', layTep: taiTep });
    await bam(nutTai(l)[0]);
    k('X3g tải lỗi → báo lỗi rõ, KHÔNG lưu tệp', G.neo.length === 0 && G.bao.some((x) => x[0] === 'loi' && x[2] === 'mất mạng'), js(G.bao));
    datMoi();
    let mo; G.taiTra = null;
    const cham = { blob: new Blob(['B']), kieu: 'image/jpeg' };
    const treo = dung(XA.NutTaiAnh, { anh: URL_HANG, tenTep: 'X', layTep: (d) => { G.api.push(['taiTep', d]); return new Promise((r) => { mo = r; }); } });
    const n0 = nutTai(treo)[0];
    n0.props.onClick({ stopPropagation() {} }); await cho();
    const n1 = nutTai(treo)[0];
    k('X3h đang tải → nút khoá + chữ "Đang tải…"', !!n1 && n1.props.disabled === true && chu(n1).trim() === 'Đang tải…', n1 ? chu(n1) : '');
    if (n1) n1.props.onClick({ stopPropagation() {} });   // bấm lần hai vào nút ĐÃ vẽ lại (đang tải)
    await cho(); mo(cham); await cho();
    k('X3i bấm đôi khi đang tải → vẫn MỘT lời gọi, MỘT tệp', G.api.length === 1 && G.neo.length === 1, js([G.api, G.neo]));
  });

  await chay('A1d', async () => {
    k('X5a Kho/chung.js vẫn xuất tenTepAnh / luuAnhVe / TRE_THU_HOI_MS — CÙNG hàm của utils/anh.js (một chỗ)',
      typeof UA.luuAnhVe === 'function' && CH.luuAnhVe === UA.luuAnhVe && CH.tenTepAnh === UA.tenTepAnh && CH.TRE_THU_HOI_MS === UA.TRE_THU_HOI_MS);
    const ch = boChu(doc('pages', 'Kho', 'chung.js'));
    k('X5b chung.js KHÔNG còn thân hàm luuAnhVe / tenTepAnh riêng', !/function luuAnhVe|const tenTepAnh\s*=/.test(ch));
    k('X5c utils/anh.js + components/XemAnh.jsx KHÔNG nhập utils/api, không fetch trần (AnhMon dựng riêng trong bài thử — A3z ANHTHE1)',
      ['utils/anh.js', 'components/XemAnh.jsx'].every((f) => { const s = boChu(doc(...f.split('/'))); return !/utils\/api|from '\.\/api'|\bfetch\s*\(/.test(s); }));
    const css = boChu(doc('index.css'));
    const luat = (chon) => { const m = css.match(new RegExp(`(^|[},\\s])${chon.replace('.', '\\.')}\\s*\\{([^}]*)\\}`)); return m ? m[2] : ''; };
    const nen = luat('.xem-anh-nen'), anh = luat('.xem-anh-hop img');
    const z = Number((nen.match(/z-index:\s*(-?\d+)\s*;/) || [])[1]);
    k('X2a nền hộp: position fixed + inset 0 (phủ cả màn, cả thanh dưới)', /position:\s*fixed/.test(nen) && /inset:\s*0/.test(nen), nen.slice(0, 120));
    const zChuong = Math.max(...[...css.matchAll(/\.chuong-noi\s*\{[^}]*?z-index:\s*(\d+)/g)].map((x) => Number(x[1])));   // nút chuông nổi (điện thoại, trong @media) — mọi luật .chuong-noi có z-index
    k('X2b z-index số nguyên: trên hộp thoại (> 2000), thanh lưu (9000), hỏi PIN (9500) và nút chuông nổi (đọc từ index.css); dưới thông báo (< 10000)',
      Number.isInteger(z) && Number.isInteger(zChuong) && z > Math.max(9500, zChuong) && z < 10000, `${z} · chuông ${zChuong}`);
    k('X2c (mẫu nguồn — cỡ thật đo ở D1) luật ảnh trong hộp: max-width 96vw, max-height 85vh rồi min(85vh, 100dvh − 120px) cho màn thấp, object-fit: contain',
      /max-width:\s*96vw/.test(anh) && /max-height:\s*85vh;\s*max-height:\s*min\(85vh,\s*calc\(100dvh - 120px\)\)/.test(anh) && /object-fit:\s*contain/.test(anh), anh.slice(0, 160));
  });

  // ═══ A3 — ô ảnh thẻ ═══
  muc('[A2/A3/A4] Ô ảnh "thẻ" (OAnhThe): bấm ảnh = xem to; Đổi / Chọn ảnh là nút riêng; Tải ảnh về');
  for (const loai of ['hang', 'nap', 'gift', 'qua', 'nhom', 'o']) {
    await chay(`A3-${loai}`, async () => {
      datMoi();
      const doi = [];
      G.tra = (ten) => (ten === 'anhThe.tai' ? { anh: '/a/moi' } : {});
      const chuQuan = dung(AM.OAnhThe, { api: API.anhTheApi, loai, ma: 7, anh: URL_HANG, ten: 'Kim Cương', laChu: true, layTep: taiTep, onDoi: (a) => doi.push(a) });
      const nx = nutXem(chuQuan);
      k(`O1 ${loai}: có ảnh → ảnh nằm trong nút xem; ô chọn tệp KHÔNG nằm trong nút xem`, nx.length === 1 && nx[0].kids.length > 0
        && !(function trong(n) { return n.kids.some((x) => typeof x === 'object' && ((x.type === 'input' && x.props.type === 'file') || trong(x))); })(nx[0]), '');
      if (nx[0]) await bam(nx[0]);
      k(`O2 ${loai}: bấm ảnh → hộp xem mở đúng ảnh, KHÔNG gọi tải lên`, anhHop(chuQuan)?.props.src === URL_HANG && !G.api.some((x) => x[0] === 'anhThe.tai'), js(G.api));
      const nutDoi = chuQuan.tim((n) => n.type === 'label' && /^(Đổi ảnh|Chọn ảnh|Đang lưu…)$/.test(chu(n).trim()));
      k(`O3 ${loai}: chủ quán thấy nút "Đổi ảnh" (label chứa ô chọn tệp)`, nutDoi.length === 1 && chu(nutDoi[0]).trim() === 'Đổi ảnh'
        && nutDoi[0].kids.some((x) => typeof x === 'object' && x.type === 'input' && x.props.type === 'file'), nutDoi.map(chu).join('|'));
      await anPhim('Escape');
      const f = oFile(chuQuan)[0];
      if (f) await f.props.onChange({ target: { files: [{ name: 'a.png' }], value: 'x' } });
      await cho();
      k(`O4 ${loai}: chọn tệp qua nút Đổi ảnh → api.tai("${loai}", 7, tệp) MỘT lần → onDoi(ảnh mới)`, js(G.api.filter((x) => x[0] === 'anhThe.tai')) === js([['anhThe.tai', loai, 7, { name: 'a.png' }]]) && js(doi) === js(['/a/moi']), js([G.api, doi]));
      k(`O5 ${loai}: chủ quán có "Xoá ảnh" + "Tải ảnh về"`, chuQuan.tim((n) => n.type === 'button' && chu(n).trim() === 'Xoá ảnh').length === 1 && nutTai(chuQuan).length === 1, '');
      datMoi();
      await bam(nutTai(chuQuan)[0]);
      k(`O6 ${loai}: "Tải ảnh về" cạnh ảnh → layTep(đường ảnh) + lưu đúng byte`, js(G.api) === js([['taiTep', URL_HANG]]) && G.neo.length === 1 && (await docBlob(G.tao[0])) === 'BYTE-MAY-CHU', js([G.api, G.neo]));
      const khac = dung(AM.OAnhThe, { api: API.anhTheApi, loai, ma: 7, anh: URL_HANG, ten: 'Kim Cương', laChu: false, layTep: taiTep, onDoi() {} });
      k(`O7 ${loai}: không phải chủ quán → KHÔNG Đổi / Xoá / ô chọn tệp; VẪN bấm xem + Tải ảnh về`,
        oFile(khac).length === 0 && !khac.tim((n) => /^(Đổi ảnh|Xoá ảnh|Chọn ảnh)$/.test(chu(n).trim())).length && nutXem(khac).length === 1 && nutTai(khac).length === 1, '');
      const trong = dung(AM.OAnhThe, { api: API.anhTheApi, loai, ma: 7, anh: null, ten: 'Kim Cương', laChu: true, layTep: taiTep, onDoi() {} });
      k(`O8 ${loai}: chưa có ảnh → biểu tượng mặc định, KHÔNG nút xem / Xoá / Tải; nút là "Chọn ảnh"`,
        nutXem(trong).length === 0 && trong.tim((n) => n.type === 'svg').length >= 1 && nutTai(trong).length === 0
        && !trong.tim((n) => chu(n).trim() === 'Xoá ảnh').length && trong.tim((n) => n.type === 'label' && chu(n).trim() === 'Chọn ảnh').length === 1, '');
    });
  }
  await chay('A3-codinh', async () => {
    datMoi();
    G.tra = (ten) => (ten === 'anhThe.oCoDinh' ? { nap: URL_HANG } : {});
    const m = dung(AM.OAnhCoDinh, { api: API.anhTheApi, ma: 'nap', ten: 'Nạp tiền', laChu: false, layTep: taiTep });
    await cho(); m.ve();
    if (nutXem(m)[0]) await bam(nutXem(m)[0]);
    k('O9 OAnhCoDinh chuyển layTep xuống ô ảnh: bấm ảnh → hộp xem, có Tải ảnh về', anhHop(m)?.props.src === URL_HANG && nutTai(m).length >= 1, js(G.api));
  });

  // ═══ A2 — từng màn dựng thật ═══
  muc('[A2/A4] Từng màn: bấm ảnh nhỏ → hộp xem đúng ảnh; Tải ảnh về đi đúng đường');
  const MAN = [
    { ten: 'HangThe', tra: (t) => (t === 'hang.ds' ? { data: { tiers: [{ id: 7, name: 'Kim Cương', sort_order: 2, discount_percent: 5, special_discount_percent: 0, cach_co: 'cap', goi: [], quyen_loi: '', anh: URL_HANG }], round_to: 500, round_mode: 'nearest' } } : t === 'anhThe.oCoDinh' ? {} : {}) },
    { ten: 'GoiNap', tra: (t) => (t === 'goiNap.tatCa' ? [{ id: 7, ten: 'Nạp 1', khach_tra: 100000, vao_tk: 110000, is_active: 1, thu_tu: 0, anh: URL_HANG }] : {}) },
    { ten: 'GiftCard', tra: (t) => (t === 'gift.tatCa' ? { data: [{ id: 7, ten: 'G1', khach_tra: 100000, vao_tk: 100000, is_active: 1, thu_tu: 0, anh: URL_HANG }] } : t === 'gift.caiDat' ? { km_toi_da_thang: 1, han_thang: 12 } : {}) },
  ];
  for (const t of MAN) {
    await chay(`man-${t.ten}`, async () => {
      for (const role of ['owner', 'manager']) {
        datMoi(); G.user = { role }; G.tra = t.tra;
        const m = dung(M[t.ten], {});
        await cho(30); m.ve(); await cho();
        const nx = nutXem(m).filter((n) => n.kids.some((x) => typeof x === 'object' && (x.type === 'img' || x.kids.some((y) => typeof y === 'object' && y.type === 'img'))));
        if (nx[0]) await bam(nx[0]);
        k(`M1 ${t.ten} (${role}): bấm ảnh của dòng → hộp xem đúng ảnh`, anhHop(m)?.props.src === URL_HANG, `${nx.length} nút xem có ảnh`);
        await anPhim('Escape');
        const nt = nutTai(m)[0];
        if (nt) await bam(nt);
        k(`M2 ${t.ten} (${role}): "Tải ảnh về" cạnh ảnh → api.taiTep(đường ảnh) — màn truyền layTep`, G.api.some((x) => x[0] === 'taiTep' && x[1] === URL_HANG) && G.neo.length === 1, js(G.api.filter((x) => x[0] === 'taiTep')));
      }
      G.user = { role: 'owner' };
    });
  }

  await chay('man-SanPham', async () => {
    datMoi();
    const sp = { id: 5, name: 'Trà Hoa Cúc', anh: '/api/pos/products/anh/5/abc123def456' };
    const m = dung(M.AnhMonSua, { sp, onDoi() {} });
    if (nutXem(m)[0]) await bam(nutXem(m)[0]);
    k('M3 Kho › sửa món: bấm ảnh món → hộp xem đúng ảnh', anhHop(m)?.props.src === sp.anh, '');
    const trongHop = hop(m)[0] ? (function d(ns, ra = []) { for (const x of ns) if (typeof x === 'object') { if (x.type === 'button' && chu(x).trim() === 'Tải ảnh về') ra.push(x); d(x.kids, ra); } return ra; })(hop(m)[0].kids) : [];
    if (trongHop[0]) await bam(trongHop[0]);
    k('M4 trong hộp xem ảnh món: Tải ảnh về → api.taiTep(ảnh món), tên tra-hoa-cuc.webp', G.api.some((x) => x[0] === 'taiTep' && x[1] === sp.anh) && G.neo.some((x) => x.download === 'tra-hoa-cuc.webp'), js([G.api, G.neo]));
    await anPhim('Escape');
    k('M5 đóng hộp → còn ĐÚNG một nút "Tải ảnh về" cạnh ảnh món (ANH-TAI-1)', hop(m).length === 0 && nutTai(m).length === 1, String(nutTai(m).length));
    const khong = dung(M.AnhMonSua, { sp: { ...sp, anh: null }, onDoi() {} });
    k('M6 món chưa có ảnh → "Chưa có", KHÔNG nút xem', nutXem(khong).length === 0 && chu(khong.cay[0]).includes('Chưa có'), '');
    const moi = dung(M.AnhMonMoi, { onGiu() {} });
    k('M7 thêm món chưa chọn ảnh → KHÔNG nút xem', nutXem(moi).length === 0, '');
    // vòng sửa 4 (soát vòng 4): người KHÔNG có quyền "Sửa món, giá" mở món vẫn xem to + tải ảnh món (SanPham.jsx AnhMonXem) — không đổi / xoá
    datMoi();
    k('M21 món có ảnh, người chỉ xem: có component AnhMonXem (SanPham.jsx)', typeof M.AnhMonXem === 'function', String(typeof M.AnhMonXem));
    if (typeof M.AnhMonXem === 'function') {
      const xem = dung(M.AnhMonXem, { sp });
      if (nutXem(xem)[0]) await bam(nutXem(xem)[0]);
      k('M22 người chỉ xem: bấm ảnh món → hộp xem đúng ảnh; KHÔNG ô chọn tệp, KHÔNG nút Đổi / Xoá ảnh', anhHop(xem)?.props.src === sp.anh && oFile(xem).length === 0
        && xem.tim((n) => n.type === 'button' && /Đổi ảnh|Xoá ảnh/.test(chu(n))).length === 0, '');
      await anPhim('Escape');
      const nt = nutTai(xem);
      if (nt[0]) await bam(nt[0]);
      k('M23 người chỉ xem: ĐÚNG một nút "Tải ảnh về" cạnh ảnh → api.taiTep(ảnh món), tên tra-hoa-cuc.webp', nt.length === 1 && G.api.some((x) => x[0] === 'taiTep' && x[1] === sp.anh)
        && G.neo.length === 1 && G.neo[0].download === 'tra-hoa-cuc.webp', js([nt.length, G.api, G.neo]));
    }
    const suaMon = boChu(doc('pages', 'Kho', 'SanPham.jsx'));
    k('N7 (mẫu nguồn — SuaMon quá lớn để dựng) có quyền sửa → AnhMonSua / AnhMonMoi (dòng gác cũ giữ nguyên — QUYENRA1 T3j); KHÔNG quyền → AnhMonXem khi món có ảnh',
      /\{duocSua && \(sp \? <AnhMonSua sp=\{sp\} onDoi=\{tai\} \/> : <AnhMonMoi onGiu=\{setAnhMoi\} \/>\)\}\n\s*\{!duocSua && sp\?\.anh && <AnhMonXem sp=\{sp\} \/>\}/.test(suaMon), '');
  });

  await chay('man-NguyenLieu', async () => {
    datMoi();
    const du = DATA('image/jpeg', 'JPG-NGUYEN-LIEU');
    G.tra = (t, duong) => (t === 'get' && /\/kho\/nguyen-lieu\/9\/anh$/.test(duong) ? { kieu: 'image/jpeg', du_lieu: Buffer.from('JPG-NGUYEN-LIEU').toString('base64') } : {});
    const dau = dung(M.NL.AnhNho, { id: 9, anh: 'v1', co: 56, xem: 'Đường phèn' });
    await cho(); dau.ve(); await cho();
    if (nutXem(dau)[0]) await bam(nutXem(dau)[0]);
    k('M8 đầu thẻ nguyên liệu (AnhNho có xem): bấm ảnh → hộp xem đúng data URL', anhHop(dau)?.props.src === du, js(anhHop(dau)?.props.src)?.slice(0, 60));
    const tai = hop(dau)[0] ? nutTai(dau)[0] : null;
    if (tai) await bam(tai);
    k('M9 hộp xem nguyên liệu: Tải ảnh về lưu đúng byte (data URL, không gọi lại máy chủ), tên duong-phen.jpg',
      G.neo.length === 1 && G.neo[0].download === 'duong-phen.jpg' && (await docBlob(G.tao[0])) === 'JPG-NGUYEN-LIEU', js(G.neo));
    const ds = dung(M.NL.AnhNho, { id: 9, anh: 'v1' });
    await cho(); ds.ve();
    k('M10 (K5) danh sách nguyên liệu / tồn kho (AnhNho KHÔNG xem) → ảnh không thành nút (bấm thẻ vẫn mở thẻ)', nutXem(ds).length === 0 && ds.tim((n) => n.type === 'img').length === 1, '');
    datMoi();
    const khoi = dung(M.NL.KhoiAnh, { id: 9, anh: 'v1', ten: 'Đường phèn', suaDuoc: true, onDoi() {} });
    await cho(); khoi.ve(); await cho();
    if (nutXem(khoi)[0]) await bam(nutXem(khoi)[0]);
    k('M11 khối ảnh nguyên liệu (sửa): bấm ảnh → hộp xem', anhHop(khoi)?.props.src === du, '');
    await anPhim('Escape');
    const nt = nutTai(khoi)[0];
    if (nt) await bam(nt);
    k('M12 khối ảnh nguyên liệu: nút "Tải ảnh về" cạnh ảnh → lưu đúng byte', G.neo.length === 1 && (await docBlob(G.tao[0])) === 'JPG-NGUYEN-LIEU', js(G.neo));
    const rong = dung(M.NL.KhoiAnh, { id: 9, anh: null, ten: 'X', suaDuoc: true, onDoi() {} });
    k('M13 nguyên liệu chưa ảnh → "Chưa có ảnh", KHÔNG nút xem / Tải', nutXem(rong).length === 0 && nutTai(rong).length === 0 && chu(rong.cay[0]).includes('Chưa có ảnh'), '');
  });

  await chay('man-XemPhieu', async () => {
    datMoi();
    G.tra = (t, duong) => (t === 'get' && /\/kho\/phieu\/3\/anh\/(\d+)$/.test(duong) ? { kieu: 'image/webp', du_lieu: Buffer.from(`HD-${duong.split('/').pop()}`).toString('base64') } : {});
    const m = dung(M.AnhHoaDon, { p: { id: 3, so_phieu: 'PN-0007' }, anh: [{ id: 1 }, { id: 2 }], duocGan: false, daDoi() {} });
    await cho(); m.ve(); await cho();
    const nx = nutXem(m);
    if (nx[1]) await bam(nx[1]);
    k('M14 phiếu kho: 2 ảnh hoá đơn → 2 nút xem; bấm ảnh thứ 2 → hộp xem đúng ảnh thứ 2', nx.length === 2 && anhHop(m)?.props.src === DATA('image/webp', 'HD-2'), `${nx.length} nút`);
    const tt = hop(m)[0] ? (function d(ns, ra = []) { for (const x of ns) if (typeof x === 'object') { if (x.type === 'button' && chu(x).trim() === 'Tải ảnh về') ra.push(x); d(x.kids, ra); } return ra; })(hop(m)[0].kids) : [];
    if (tt[0]) await bam(tt[0]);
    k('M15 hộp xem ảnh hoá đơn: Tải ảnh về đúng byte ảnh 2', G.neo.length === 1 && (await docBlob(G.tao[0])) === 'HD-2' && /^hoa-don-pn-0007/.test(G.neo[0].download), js(G.neo));
    await anPhim('Escape');
    k('M16 mỗi ảnh hoá đơn có nút "Tải ảnh về" ngay dưới (2 nút khi hộp đóng)', hop(m).length === 0 && nutTai(m).length === 2, String(nutTai(m).length));
    k('M17 không còn lớp xem to riêng `.kho-anh-to` (XemPhieu.jsx + kho.css)', !/kho-anh-to/.test(doc('pages', 'Kho', 'XemPhieu.jsx')) && !/kho-anh-to/.test(doc('pages', 'Kho', 'kho.css')));
  });

  await chay('man-NhuCau', async () => {
    datMoi();
    const ANH_NC = '/api/pos/nhu-cau/anh/n1/0123456789ab';
    G.tra = (t) => (t === 'nhuCau.ds' || t === 'nhuCau.tatCa' || /nhuCau\./.test(t) ? { nhu_cau: [{ ma: 'n1', ten: 'Ngủ ngon', icon: 'moon', anh: ANH_NC, hien: 1 }], mon: [], data: [{ ma: 'n1', ten: 'Ngủ ngon', icon: 'moon', anh: ANH_NC, hien: 1 }] } : {});
    const m = dung(M.NhuCau, {});
    await cho(30); m.ve(); await cho();
    const doiAnh = m.tim((n) => n.type === 'button' && n.props['data-viec'] === 'doi-anh')[0];
    if (doiAnh) await bam(doiAnh);
    const trongNut = (cha) => { const ra = []; (function d(ns) { for (const x of ns) if (typeof x === 'object') { if (x.type === 'button' && lop(x).includes('xem-anh-nut')) ra.push(x); d(x.kids); } })(cha ? cha.kids : []); return ra; };
    k('M18 (K5) Nhu cầu: ô tròn của dòng vẫn mở bảng chọn ảnh, KHÔNG chứa nút xem (một cú bấm — một việc)',
      !!doiAnh && m.tim((n) => lop(n).includes('nc-hop-anh')).length === 1 && hop(m).length === 0 && trongNut(doiAnh).length === 0, doiAnh ? `${trongNut(doiAnh).length} nút xem trong ô` : 'không thấy dòng — kiểm bản giả nhuCauApi');
    const nx = trongNut(m.tim((n) => lop(n).includes('nc-hop-anh'))[0])[0];
    if (nx) await bam(nx);
    k('M19 Nhu cầu: trong bảng ảnh (dòng có ảnh riêng) bấm ảnh → hộp xem đúng ảnh', anhHop(m)?.props.src === ANH_NC, '');
    await anPhim('Escape');
    const nt = nutTai(m)[0];
    if (nt) await bam(nt);
    k('M20 Nhu cầu: "Tải ảnh về" cạnh ảnh riêng → api.taiTep(ảnh)', G.api.some((x) => x[0] === 'taiTep' && x[1] === ANH_NC) && G.neo.length === 1, js(G.api.filter((x) => x[0] === 'taiTep')));
  });

  // ═══ Đo cỡ THẬT trong Chromium — vòng sửa 1: ảnh hoá đơn mở hộp mà vẫn 84 px (luật `.kho-anh-hd img` của khối cha ăn vào ảnh trong hộp) ═══
  muc('[A1/A2] Cỡ ảnh trong hộp đo bằng Chromium: hoá đơn / ô thẻ / hàng gift dựng từ cây component thật; logo là DOM chép theo InvoiceSettings. CSS thật: index.css, kho.css; logo thêm NGUYÊN khối <style> của InvoiceSettings');
  await chay('do-that', async () => {
    const ANH_TO = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#c33"/></svg>').toString('base64')}`;
    const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    const PX = /^(width|height|gap|padding|margin|borderRadius|fontSize)/;
    let CONG = [];   // nội dung createPortal(…, document.body): dời ra cuối body như React thật
    const html = (n) => {
      if (typeof n === 'string') return n.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      if (n.type === '#cong') { CONG.push(n.kids.map(html).join('')); return ''; }
      const tt = [];
      if (n.props.className) tt.push(`class="${n.props.className}"`);
      if (n.props.style) tt.push(`style="${Object.entries(n.props.style).map(([a, v]) => `${kebab(a)}:${typeof v === 'number' && PX.test(a) ? v + 'px' : v}`).join(';')}"`);
      if (n.type === 'img') tt.push(`src="${ANH_TO}"`);
      for (const a of ['width', 'height']) if (n.type === 'img' && n.props[a] != null) tt.push(`${a}="${n.props[a]}"`);
      return n.type === 'img' ? `<img ${tt.join(' ')}>` : `<${n.type} ${tt.join(' ')}>${n.kids.map(html).join('')}</${n.type}>`;
    };
    const veThan = (m) => { CONG = []; const t = m.cay.map(html).join(''); return t + CONG.join(''); };
    const moHop = async (m) => { await bam(nutXem(m)[0]); return veThan(m); };
    datMoi();
    G.tra = (t, duong) => (t === 'get' ? { kieu: 'image/webp', du_lieu: Buffer.from(`HD-${duong.split('/').pop()}`).toString('base64') } : {});
    const hd = dung(M.AnhHoaDon, { p: { id: 3, so_phieu: 'PN-0007' }, anh: [{ id: 1 }], duocGan: false, daDoi() {} });
    await cho(); hd.ve(); await cho();
    const the = dung(AM.OAnhThe, { api: API.anhTheApi, loai: 'hang', ma: 7, anh: URL_HANG, ten: 'Kim Cương', laChu: true, layTep: taiTep, onDoi() {} });
    const logo = veCay(() => R.jsx('div', { className: 'logo-preview', children: R.jsx(XA.BamXemAnh, { anh: ANH_TO, ten: 'Logo quán', style: { width: '100%', height: '100%' }, children: R.jsx('img', { src: ANH_TO }) }) }));
    const CHO = { 'ảnh hoá đơn phiếu kho': await moHop(hd), 'ô ảnh thẻ (hạng)': await moHop(the), 'logo quán': await moHop(logo) };
    const inv = doc('pages', 'InvoiceSettings.jsx');
    const css = [doc('index.css'), doc('pages', 'Kho', 'kho.css')].join('\n');
    // vòng sửa 3 (soát vòng 3): NGUYÊN khối <style> của InvoiceSettings có `.logo-upload` (trong đó có `.btn { padding … }` đè `.nc-nho`), đặt SAU
    // index.css như trên trang thật — lọc theo tên lớp làm nút Tải nhỏ hơn thật nên D4 [1280px] xanh oan trên bản chưa vá
    const khoiInv = [...inv.matchAll(/<style>\{`([\s\S]*?)`\}<\/style>/g)].map((x) => x[1]).filter((x) => x.includes('.logo-upload'));
    if (khoiInv.length !== 1) throw new Error(`InvoiceSettings: cần đúng MỘT khối <style> có .logo-upload, thấy ${khoiInv.length}`);
    const cssLogo = `${css}\n${khoiInv[0]}`;
    let trinh = null;
    try { trinh = await require('playwright').chromium.launch(); } catch (e) { /* không có gói / không có Chromium (cổng PR chỉ `npm ci`) */ }
    if (!trinh) { console.log('  ⚠ CHƯA KIỂM: không khởi động được Chromium — mục D bị bỏ, KHÔNG tính là phép; chủ quán thử tay A7'); return; }
    try {
      for (const [w, h] of [[390, 844], [1280, 800], [844, 390]]) {   // 844 × 390: điện thoại xoay ngang (màn thấp)
        const tr = await trinh.newPage({ viewport: { width: w, height: h } });
        for (const [ten, than] of Object.entries(CHO)) {
          await tr.setContent(`<!doctype html><html><head><style>${ten === 'logo quán' ? cssLogo : css}</style></head><body>${than}</body></html>`);
          const r = await tr.evaluate(() => { const i = document.querySelector('.xem-anh-hop img'); const hop = document.querySelector('.xem-anh-hop'); if (!i) return null;
            const b = i.getBoundingClientRect(), c = hop.getBoundingClientRect();
            return { w: Math.round(b.width), h: Math.round(b.height), fit: getComputedStyle(i).objectFit, phai: Math.round(c.right), trai: Math.round(c.left), tren: Math.round(c.top), duoi: Math.round(c.bottom) }; });
          const muonW = Math.min(0.96 * w, Math.min(0.85 * h, h - 120) * 1.5);   // ảnh 1200 × 800, trần 96vw × min(85vh, 100dvh − 120 px), giữ tỉ lệ 3 : 2
          k(`D1 [${w}×${h}] ${ten}: ảnh trong hộp to vừa màn (rộng ≈ ${Math.round(muonW)} px, ≤ 96vw × 85vh), giữ tỉ lệ 3:2, hộp (tên + ✕ + ảnh + nút Tải) không tràn bốn cạnh`,
            !!r && Math.abs(r.w - muonW) <= 2 && Math.abs(r.w / r.h - 1.5) < 0.02 && r.h <= 0.85 * h + 1 && r.trai >= 0 && r.phai <= w && r.tren >= 0 && r.duoi <= h, js(r));
        }
        await tr.close();
      }
      // D2 (vòng sửa 1 — soát nêu): ô ảnh thẻ của chủ quán có 3 nút cạnh ảnh; hàng gói nạp / gift (display:flex, GoiNap.jsx · GiftCard.jsx) ở 390 px
      // không được ép cột chữ tên gói xuống dưới 150 px (vẽ đúng hàng đó: ô ảnh + khối chữ flex 1 + nút Sửa)
      datMoi();
      const o = dung(AM.OAnhThe, { api: API.anhTheApi, loai: 'nap', ma: 7, anh: URL_HANG, ten: 'Nạp 500.000', laChu: true, layTep: taiTep, onDoi() {} });
      const tr = await trinh.newPage({ viewport: { width: 390, height: 844 } });
      await tr.setContent(`<!doctype html><html><head><style>${css}</style></head><body style="margin:0;padding:8px"><div style="display:flex;align-items:center;gap:8px">${o.cay.map(html).join('')}`
        + '<div id="chu" style="flex:1"><b>Nạp 500.000</b><div>Khách trả 500.000 · vào tài khoản 550.000</div></div><button class="btn btn-outline">Sửa</button></div></body></html>');
      const r = await tr.evaluate(() => ({ chu: Math.round(document.getElementById('chu').getBoundingClientRect().width), rong: document.documentElement.scrollWidth }));
      k('D2 [390px] hàng gói nạp có ô ảnh chủ quán (ảnh + Đổi · Xoá · Tải ảnh về): cột chữ tên gói còn ≥ 150 px, trang không tràn ngang', r.chu >= 150 && r.rong <= 390, js(r));
      // D3 (vòng sửa 2 — soát nêu): hàng gói nạp / gift / quà ĐANG TẮT có `opacity: 0.5` (GoiNap.jsx · GiftCard.jsx · Settings.jsx) — hộp mở từ hàng
      // đó không được mờ, và phải nằm TRÊN thanh dưới (.bottom-nav) + nút chuông nổi (.chuong-noi) của trang thật
      datMoi();
      const t = dung(AM.OAnhThe, { api: API.anhTheApi, loai: 'gift', ma: 7, anh: URL_HANG, ten: 'Gift 200.000', laChu: true, layTep: taiTep, onDoi() {} });
      await bam(nutXem(t)[0]);
      CONG = [];
      const hang = `<div style="display:flex;align-items:center;gap:8px;opacity:0.5">${t.cay.map(html).join('')}<div style="flex:1"><b>Gift 200.000</b></div></div>`;
      await tr.setViewportSize({ width: 390, height: 844 });
      await tr.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${hang}<nav class="bottom-nav"><a>Bán hàng</a><a>Đơn</a></nav>`
        + `<div class="chuong-noi" style="--chuong-top:12px"><button class="chuong-nut">🔔</button></div>${CONG.join('')}</body></html>`);
      const r3 = await tr.evaluate(() => {
        const nen = document.querySelector('.xem-anh-nen'); if (!nen) return null;
        const trong = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && nen.contains(e); };
        let mo = 1; for (let e = nen; e; e = e.parentElement) mo *= Number(getComputedStyle(e).opacity);
        const nav = document.querySelector('.bottom-nav').getBoundingClientRect(), ch = document.querySelector('.chuong-noi').getBoundingClientRect();
        return { mo, nav: nav.height > 0 && trong(nav.left + nav.width / 2, nav.top + nav.height / 2), chuong: ch.height > 0 && trong(ch.left + ch.width / 2, ch.top + ch.height / 2) };
      });
      k('D3 [390px] hàng gift ĐANG TẮT (opacity 0.5): hộp xem không mờ (độ đục 1) và phủ TRÊN thanh dưới + nút chuông nổi', !!r3 && r3.mo === 1 && r3.nav && r3.chuong, js(r3));
      // D4 (vòng sửa 2 — soát nêu): khối logo In hoá đơn — nút Xoá logo (nhô ra 6 px) không đè lên nút "Tải ảnh về" cạnh nó.
      // DOM chép theo khối `.logo-upload` của InvoiceSettings.jsx (màn quá lớn để dựng); CSS thật = index.css + NGUYÊN khối <style> của màn
      const lg = veCay(() => R.jsx('div', { className: 'logo-upload', children: [
        R.jsx('div', { className: 'logo-preview', children: [R.jsx(XA.BamXemAnh, { anh: ANH_TO, ten: 'Logo quán', style: { width: '100%', height: '100%' }, children: R.jsx('img', { src: ANH_TO }) }), R.jsx('button', { className: 'btn-remove-logo', children: 'x' })] }, 'a'),
        R.jsx(XA.NutTaiAnh, { anh: ANH_TO, tenTep: 'logo', nho: true }, 'b')] }));
      for (const w of [390, 1280]) {
        await tr.setViewportSize({ width: w, height: 800 });
        await tr.setContent(`<!doctype html><html><head><style>${cssLogo}</style></head><body><div style="padding:24px">${veThan(lg)}</div></body></html>`);
        const r4 = await tr.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Tải ảnh về'); if (!b) return null; const c = b.getBoundingClientRect();
          return [[c.left + 4, c.top + 4], [c.right - 4, c.top + 4], [c.left + 4, c.bottom - 4], [c.right - 4, c.bottom - 4]]/* lùi 4 px: nút bo góc 8 px; nút Xoá nhô 6 px */.map(([x, y]) => document.elementFromPoint(x, y)?.closest('button') === b); });
        k(`D4 [${w}px] khối logo: bốn góc nút "Tải ảnh về" đều bấm trúng nút đó (nút Xoá logo không đè)`, !!r4 && r4.every(Boolean), js(r4));
      }
    } finally { await trinh.close(); }
  });

  // ═══ Màn quá lớn để dựng — mẫu nguồn ═══
  muc('[A2/A4/A5] Chỗ gọi trong màn lớn (mẫu nguồn) + K5 màn Bán hàng');
  await chay('nguon', async () => {
    const tep = ['pages/Settings.jsx', 'pages/Kho/DanhSachMon.jsx', 'pages/CaiDat/HangThe.jsx', 'pages/CaiDat/GoiNap.jsx', 'pages/CaiDat/GiftCard.jsx'];
    const thieu = [];
    for (const f of tep) {
      const s = boChu(doc(...f.split('/')));
      const goiO = s.match(/<OAnh(The|CoDinh)\b[\s\S]*?\/>/g) || [];   // tới "/>" đầu tiên — trong props có "=>" nên không dùng [^>]
      for (const g of goiO) if (!/layTep=\{api\.taiTep\}/.test(g)) thieu.push(`${f}: ${g.slice(0, 50)}`);
      if (!goiO.length) thieu.push(`${f}: không thấy <OAnhThe/OAnhCoDinh`);
      if (!/import \{[^}]*\bapi\b[^}]*\} from '\.\.?\/(\.\.\/)?utils\/api'/.test(s)) thieu.push(`${f}: không nhập api`);
    }
    k('N1 (mẫu nguồn) MỌI chỗ gọi <OAnhThe> / <OAnhCoDinh> (Settings quà, DanhSachMon nhóm + ô Tất cả, HangThe, GoiNap, GiftCard) truyền layTep={api.taiTep}', thieu.length === 0, thieu.join(' | '));
    const inv = boChu(doc('pages', 'InvoiceSettings.jsx'));
    const kLogo = inv.slice(inv.indexOf('className="logo-preview"'), inv.indexOf('className="logo-preview"') + 600);
    k('N2 (mẫu nguồn) InvoiceSettings: logo bọc <BamXemAnh anh={logo} …> + <NutTaiAnh anh={logo} …> (logo là data URL — tải được không cần máy chủ)',
      /<BamXemAnh\b[^>]*anh=\{logo\}/.test(kLogo) && /<NutTaiAnh\b[^>]*anh=\{logo\}/.test(inv), kLogo.slice(0, 80));
    const the = boChu(doc('pages', 'Kho', 'TheNguyenLieu.jsx'));
    k('N3 (mẫu nguồn) TheNguyenLieu: ảnh đầu thẻ <AnhNho … co={56} xem={n.ten} />; khối sửa ảnh <KhoiAnh id={n.id} … ten={n.ten}', /<AnhNho id=\{n\.id\} anh=\{n\.anh\} co=\{56\} xem=\{n\.ten\} \/>/.test(the) && /<KhoiAnh id=\{n\.id\}[^>]*ten=\{n\.ten\}/.test(the));
    k('N4b danh sách nguyên liệu chỉ còn MỘT tệp (KHO-GON-3: TonKho.jsx gộp vào NguyenLieu.jsx) — không có danh sách thứ hai cần khoá ảnh', !fs.existsSync(path.join(GOC, 'client', 'src', 'pages', 'Kho', 'TonKho.jsx')));
    const ds = ['pages/Kho/NguyenLieu.jsx'].map((f) => boChu(doc(...f.split('/'))));
    k('N4 (K5, mẫu nguồn) danh sách Nguyên liệu (KHO-GON-3: gộp Tồn kho): AnhNho KHÔNG có xem (bấm dòng = mở thẻ)', ds.every((s) => /<AnhNho id=\{n\.id\} anh=\{n\.anh\} \/>/.test(s) && !/<AnhNho[^>]*xem=/.test(s)));
    const bh = boChu(doc('pages', 'BanHang', 'BanHangMoi.jsx'));
    k('N5 (K5, mẫu nguồn) màn Bán hàng KHÔNG dùng XemAnh / BamXemAnh / NutTaiAnh (bấm thẻ món = thêm vào giỏ)', !/XemAnh|NutTaiAnh/.test(bh));
    const am = T_AM(AM);
    k('N6 (K5) thẻ món AnhMon + tab nhóm AnhTab: KHÔNG nút xem (dựng thật)', am.every((m) => nutXem(m).length === 0 && m.tim((n) => n.type === 'img').length === 1), '');
  });

  ket();
}
const T_AM = (AM) => [veCay(() => R.jsx(AM.default, { anh: URL_HANG, kich: 44 })), veCay(() => R.jsx(AM.AnhTab, { anh: URL_HANG, children: 'x' }))];

let xongBai = false;
process.on('exit', () => { if (!xongBai) { console.error(`\n${C.do}✖ Bài thử sập: dừng giữa chừng (một lời gọi treo, không tới dòng tổng)${C.het}\n`); process.exitCode = 2; } });
function ket() {
  xongBai = true;
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => {
  xongBai = true;
  console.error(`\n${C.do}✗ Bài thử sập: ${String(e.stack || e).split('\n').slice(0, 3).join(' ')}${C.het}\n`);
  console.log(`\n  ${C.dam}${dat} đạt · ${hong + 1} hỏng${C.het}\n`);
  process.exit(1);
});
