#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TAM-DUNG-BH-1 — nút "⏸ Tạm dừng in đơn App" ngay ở màn Bán hàng (bản mẫu: ban_mau_pos/thu/thu_td.js)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_TAMDUNGBH1.js   (bài tự lấy cây chứa nó — chạy được trong bản sao đột biến)
 *  [A] dựng THẬT client/src/pages/BanHang/NutTamDungApp.jsx + components/ThanhTramIn.jsx (thanh trạm in ở MỌI màn — Layout) trong MỘT gói esbuild,
 *      cùng utils/tramIn.js thật (tóm tắt trạm dùng chung — chủ quán đồng ý 10.12, Q1), React giả tối thiểu (khuôn thu_BANTHU1.js). `utils/api` giả
 *      có một "máy chủ" giữ cờ tam_dung_app như POST /in/tam-dung-app thật (server/routes/in.js) — Trạm in đổi cờ = đổi thẳng ở máy chủ giả.
 *  [B] đọc nguồn (đã bỏ chú thích): BanHangMoi gắn nút trong hàng trên `bh-hang-quan`; cùng cửa inTramApi với Trạm in; cùng chữ.
 *  [C] Chromium thật, CSS thật (index.css + banHang.css): hàng trên 360 / 390 px không tràn, vẫn MỘT hàng cao 46 px (chuông nổi điện thoại
 *      canh theo chiều cao này — index.css .o-ban-hang --chuong-top), ô bấm ≥ 40 px, có / không có viên thông báo. Ba nút Giao · Màn khách ·
 *      Kiểu màn + tên quán là bản dựng tay đúng lớp (KHÔNG dựng cả BanHangMoi). Không có playwright / Chromium → in "CHƯA KIỂM", không tính phép.
 *      Phép [C] đếm RIÊNG, ngoài dòng tổng (số ca dòng tổng như nhau dù có Chromium hay không); [C] hỏng → bài vẫn thoát 1.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const CLIENT = path.join(GOC, 'client', 'src');
const TEP = path.join(CLIENT, 'pages', 'BanHang', 'NutTamDungApp.jsx');
const CAU = 'Đơn App mới sẽ KHÔNG tự in cho tới khi bấm In tiếp';

let dat = 0, hong = 0;
// [C] cần Chromium — KHÔNG nằm trong dòng tổng (máy cổng PR chỉ có `npm ci`: số ca phải như nhau ở mọi máy — khuôn thu_KHODONVI1, vụ PR #174);
// hỏng thì bài vẫn thoát 1.
let datC = 0, hongC = 0;
const kC = (ten, dung, them = '') => {
  if (dung) { datC++; console.log(`  ✓ ${ten}`); } else { hongC++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + them : ''}`); }
};
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (...p) => { try { return fs.readFileSync(path.join(...p), 'utf8'); } catch { return ''; } };
const boChuThichJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{(])\/\/.*$/gm, '$1').replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '');

// ── [A] dựng thành phần thật ──
async function dung() {
  if (!fs.existsSync(TEP)) return null;
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx,
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; H.fx.push(() => { s.don = fn(); }); } },
    useCallback(fn, deps) { const s = slot(() => ({})); if (!s.f || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.f = fn; s.deps = deps; } return s.f; },
    useRef(d) { return slot(() => ({ current: d })); },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; } });
  const T = globalThis.__TD = { R, mayChu: null, goiDoi: [], soTomTat: 0, loiTomTat: false, loiDoi: false, treo: null, bao: [], hoi: [], dongY: true };
  const vo = { react: 'module.exports = globalThis.__TD.R;', 'react/jsx-runtime': 'module.exports = globalThis.__TD.R;',
    'utils/api': `const T = globalThis.__TD; export const inTramApi = {
      tomTat: async () => { T.soTomTat++; if (T.treoHoi) await T.treoHoi; if (T.loiTomTat || !T.mayChu) { const e = new Error('Mất kết nối (thử)'); e.code = 'MAT_KET_NOI'; throw e; } return { ...T.mayChu }; },
      tamDungApp: async (v) => { T.goiDoi.push(v); if (T.treo) await T.treo; if (T.loiDoi) { const e = new Error('máy chủ hỏng (thử)'); e.code = 'LOI_THU'; throw e; }
        T.mayChu.tam_dung_app = v; T.mayChu.so_app_cho = v ? 5 : 0; return { success: true, tam_dung_app: v }; } };`,
    'thongBaoKho.js': `export const baoXong = (m) => globalThis.__TD.bao.push(['xong', m]); export const baoLoi = (t, l) => globalThis.__TD.bao.push(['loi', t, l]);
      export const lyDoLoi = (e) => 'lý do: ' + (e && e.message); export const datMang = () => {};`,
    // phụ thuộc của thanh trạm in — không thuộc việc này: vẽ / điều hướng / tiếng kêu tắt hết
    'lucide-react': 'export const Printer = () => null;', 'react-router-dom': 'export const useNavigate = () => () => {};',
    'utils/chuaLuu': 'export const hoiTruoc = (n) => n;', '/DonAppNoi': 'export const keuViec = () => {}; export const mayOQuan = () => false;',
    '/ThongBao': 'export const DaiTren = (p) => p.children;' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const vao = "export { default } from './pages/BanHang/NutTamDungApp.jsx';\nexport { default as ThanhTramIn } from './components/ThanhTramIn.jsx';\n"
    + "export * as TI from './utils/tramIn.js';";   // MỘT gói: thanh và nút dùng CÙNG bản utils/tramIn (như trong client thật)
  const kq = await esbuild.build({ stdin: { contents: vao, resolveDir: CLIENT, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }] });
  globalThis.window = { confirm: (m) => { T.hoi.push(m); return T.dongY; } };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const Comp = mo.exports.default, Thanh = mo.exports.ThanhTramIn, TI = mo.exports.TI;
  const doi = () => new Promise((r) => setImmediate(r));
  /** Dựng một lần như Layout + Bán hàng: thanh trạm in rồi nút, mỗi cái khe hook riêng; setInterval GIẢ (nhip), vẽ → effect → chờ → vẽ lại.
   *  { tabMoi: false, coThanh: false } = chỉ dựng lại nút trong tab đang mở (quầy chuyển từ màn khác sang Bán hàng — thanh vẫn chạy ở Layout). */
  const lam = async ({ tabMoi = true, coThanh = true } = {}) => {
    if (tabMoi && TI.ganTomTat) TI.ganTomTat(null);   // tóm tắt chung sống theo tab — tab mới bắt đầu từ chưa biết
    const khe = [], kheThanh = [], nhip = [];
    let cayThanh = null;
    const ve = () => { H.fx = []; H.s = kheThanh; H.i = 0; if (coThanh) cayThanh = Thanh({}); H.s = khe; H.i = 0; const c = Comp({}); const goc = globalThis.setInterval;
      globalThis.setInterval = (fn, ms) => { nhip.push({ fn, ms }); return nhip.length; };
      try { for (const fn of H.fx.splice(0)) fn(); } finally { globalThis.setInterval = goc; } return c; };
    ve(); await doi(); await doi();
    const xem = () => ve();
    const toi = async () => { for (const n of nhip) await n.fn(); await doi(); await doi(); };
    const bam = async (re) => { const n = nut(xem()).find((e) => re.test(chu(e))); if (!n) return false; const p = n.props.onClick(); await doi(); await p; await doi(); return true; };
    const xemThanh = () => { ve(); return cayThanh; };
    const go = () => khe.forEach((o) => o && typeof o.don === 'function' && o.don());   // rời màn Bán hàng: React chạy dọn dẹp của effect
    const goThanh = () => kheThanh.forEach((o) => o && typeof o.don === 'function' && o.don());   // gỡ Layout (đăng xuất)
    return { xem, xemThanh, go, goThanh, nhip, toi, bam };
  };
  return { T, TI, lam };
}
const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chu(x.props.children) : '');
const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
const nut = (cay) => duyet(cay, (e) => e.type === 'button');
const nutChu = (cay, t) => nut(cay).find((e) => chu(e) === t);
const nutIT = (cay) => nut(cay).find((e) => /^In tiếp\d*$/.test(chu(e)));   // "In tiếp" + chấm số so_app_cho (dạng gọn)
const chamSo = (n) => (n ? duyet(n.props.children, (e) => /\bbh-so-td\b/.test(e.props.className || '')) : []);
/** Cây giả → HTML (cho [C]): thẻ chuỗi, className → class, bỏ hàm. */
const html = (x) => {
  if (Array.isArray(x)) return x.map(html).join('');
  if (x === null || x === undefined || x === false || x === true) return '';
  if (typeof x !== 'object') return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  if (typeof x.type !== 'string' || x.type === 'frag') return html(x.props.children);
  const tt = Object.entries(x.props).filter(([a, v]) => a !== 'children' && typeof v !== 'function' && v !== false && v !== undefined && v !== null)
    .map(([a, v]) => (a === 'className' ? `class="${v}"` : v === true ? a : `${a}="${String(v).replace(/"/g, '&quot;')}"`)).join(' ');
  return `<${x.type}${tt ? ' ' + tt : ''}>${html(x.props.children)}</${x.type}>`;
};

async function phanA(D) {
  muc('[A] NutTamDungApp.jsx thật — hai trạng thái, hỏi lại, lỗi, đồng bộ với Trạm in');
  if (!D) { k('A0 có client/src/pages/BanHang/NutTamDungApp.jsx', false, 'chưa có tệp'); return null; }
  const { T } = D;
  const moi = () => { T.goiDoi = []; T.bao = []; T.hoi = []; T.dongY = true; T.loiDoi = false; T.loiTomTat = false; T.treo = null; T.soTomTat = 0; };
  const may = (o) => ({ bat: true, tram_song: true, tam_dung_app: false, so_app_cho: 3, so_cho: 7, so_loi: 0, ...o });

  moi(); T.mayChu = may({ bat: false, so_cho: 2 });
  let m = await D.lam();
  k('A1 trạm in chưa bật (bat: false) → không vẽ gì ở Bán hàng', m.xem() === null, JSON.stringify(m.xem())?.slice(0, 120));
  moi(); T.mayChu = null;
  m = await D.lam();
  k('A1b chưa tải được tóm tắt trạm (mạng hỏng ngay từ đầu) → không vẽ gì', m.xem() === null && T.soTomTat >= 1, `${T.soTomTat} lần hỏi`);

  moi(); T.mayChu = may();
  m = await D.lam();
  let c = m.xem();
  k('A2 trạm bật, đang in → nút "⏸ Tạm dừng in đơn App", chưa có chữ "Đang tạm dừng"', !!nutChu(c, '⏸ Tạm dừng in đơn App') && !chu(c).includes('Đang tạm dừng'), chu(c));
  const nhipMs = m.nhip.map((n) => n.ms), t0 = T.soTomTat;
  await m.toi();
  k('A2b thanh trạm in + nút Bán hàng: đúng MỘT vòng hỏi (nhịp ≤ 15 s), mỗi nhịp gọi GET /in/tom-tat đúng MỘT lần — nút không hỏi riêng (Q1)',
    m.nhip.length === 1 && nhipMs[0] > 0 && nhipMs[0] <= 15000 && T.soTomTat - t0 === 1, `${JSON.stringify(nhipMs)} · ${T.soTomTat - t0} lần/nhịp`);
  T.mayChu.tram_song = false; await m.toi();   // K5: trạm đã cài mà máy trạm đang tắt — Trạm in vẫn cho tạm dừng (TramIn/index.jsx hiện nút theo bat)
  k('A2c trạm đã cài nhưng máy trạm đang tắt (tram_song: false) → nút VẪN hiện', !!nutChu(m.xem(), '⏸ Tạm dừng in đơn App'), chu(m.xem()));
  T.mayChu.tram_song = true; await m.toi();
  const m2 = await D.lam({ tabMoi: false, coThanh: false });
  k('A2d sang màn Bán hàng khi thanh trạm in ĐÃ có tóm tắt → nút hiện NGAY, không chờ nhịp kế, không tự mở vòng hỏi',
    !!nutChu(m2.xem(), '⏸ Tạm dừng in đơn App') && m2.nhip.length === 0, `${chu(m2.xem())} · ${m2.nhip.length} vòng`);

  T.dongY = false;
  await m.bam(/^⏸ Tạm dừng in đơn App$/);
  c = m.xem();
  k('A3 bấm Tạm dừng → hỏi lại ĐÚNG một câu "' + CAU + '"', T.hoi.length === 1 && T.hoi[0].includes(CAU), JSON.stringify(T.hoi));
  k('A3b chọn "Huỷ" ở câu hỏi → KHÔNG gọi máy chủ, nút giữ nguyên', T.goiDoi.length === 0 && !!nutChu(c, '⏸ Tạm dừng in đơn App') && T.mayChu.tam_dung_app === false, JSON.stringify(T.goiDoi));

  T.dongY = true; T.hoi = [];
  const truoc = T.soTomTat;
  await m.bam(/^⏸ Tạm dừng in đơn App$/);
  c = m.xem();
  k('A4 đồng ý → gọi inTramApi.tamDungApp(true) đúng một lần', JSON.stringify(T.goiDoi) === '[true]', JSON.stringify(T.goiDoi));
  k('A4b báo xong "Đã tạm dừng in đơn App" (cùng chữ Trạm in)', T.bao.some((b) => b[0] === 'xong' && b[1] === 'Đã tạm dừng in đơn App'), JSON.stringify(T.bao));
  k('A4c đọc lại tóm tắt từ máy chủ → dải "Đang tạm dừng in đơn App · 5 đơn chờ" (số = so_app_cho của tóm tắt, KHÔNG phải so_cho — máy chủ đếm LỆNH in nguồn App, xem Phát hiện) + nút "In tiếp"',
    T.soTomTat > truoc && chu(c).includes('Đang tạm dừng in đơn App · 5 đơn chờ') && !!nutIT(c) && !nutChu(c, '⏸ Tạm dừng in đơn App'), chu(c));
  k('A4f bấm ở Bán hàng → dải trạm in đầu trang đổi CÙNG lúc (một nguồn tóm tắt), không chờ nhịp kế',
    chu(m.xemThanh()).includes('5 đơn App chờ in (đang tạm dừng)'), chu(m.xemThanh()));
  const ch = chamSo(nutIT(c));
  k('A4d nút In tiếp mang chấm số so_app_cho "5" (bh-so-td — điện thoại thấy số khi chữ ẩn, Q2; máy chủ đếm lệnh in App chờ, xem Q3)', ch.length === 1 && chu(ch[0]) === '5', JSON.stringify(ch.map(chu)));
  T.mayChu.so_app_cho = 0; await m.toi();
  k('A4e đang tạm dừng · so_app_cho 0 → KHÔNG có chấm số, nút đọc "In tiếp"', !!nutIT(m.xem()) && chamSo(nutIT(m.xem())).length === 0 && chu(nutIT(m.xem())) === 'In tiếp', chu(m.xem()));
  T.mayChu.so_app_cho = 1; await m.toi();
  k('A4g đang tạm dừng · 1 → CÓ chấm số "1" (ngưỡng ngay trên 0)', chamSo(nutIT(m.xem())).map(chu).join() === '1', chu(m.xem()));
  T.mayChu.so_app_cho = 5; await m.toi();

  T.hoi = []; T.goiDoi = []; T.bao = [];
  await m.bam(/^In tiếp\d*$/);
  c = m.xem();
  k('A5 bấm In tiếp → KHÔNG hỏi lại, gọi inTramApi.tamDungApp(false)', T.hoi.length === 0 && JSON.stringify(T.goiDoi) === '[false]', `${JSON.stringify(T.hoi)} · ${JSON.stringify(T.goiDoi)}`);
  k('A5b báo "Đã in tiếp đơn App", về nút "⏸ Tạm dừng in đơn App"', T.bao.some((b) => b[0] === 'xong' && b[1] === 'Đã in tiếp đơn App') && !!nutChu(c, '⏸ Tạm dừng in đơn App') && !chu(c).includes('Đang tạm dừng'), chu(c));

  muc('[A] lỗi mạng / máy chủ — trạng thái không đổi giả');
  T.bao = []; T.goiDoi = []; T.loiDoi = true;
  await m.bam(/^⏸ Tạm dừng in đơn App$/);
  c = m.xem();
  k('A6 tạm dừng hỏng → báo lỗi chuẩn baoLoi("Chưa làm được", lý do)', T.bao.some((b) => b[0] === 'loi' && b[1] === 'Chưa làm được' && /máy chủ hỏng/.test(b[2])) && !T.bao.some((b) => b[0] === 'xong'), JSON.stringify(T.bao));
  k('A6b … màn vẫn là nút "⏸ Tạm dừng in đơn App" (không tự hiện dải tạm dừng), nút bấm lại được', !!nutChu(c, '⏸ Tạm dừng in đơn App') && !chu(c).includes('Đang tạm dừng') && !nutChu(c, '⏸ Tạm dừng in đơn App').props.disabled, chu(c));
  T.loiDoi = false; T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 2;
  await m.toi();
  T.bao = []; T.loiDoi = true;
  await m.bam(/^In tiếp\d*$/);
  c = m.xem();
  k('A6c in tiếp hỏng → báo lỗi, dải "Đang tạm dừng in đơn App · 2 đơn chờ" + In tiếp GIỮ nguyên', T.bao.some((b) => b[0] === 'loi' && b[1] === 'Chưa làm được') && chu(c).includes('Đang tạm dừng in đơn App · 2 đơn chờ') && !!nutIT(c), chu(c));
  T.loiDoi = false; T.loiTomTat = true; T.bao = [];
  await m.toi();
  c = m.xem();
  k('A6d mất mạng lúc hỏi theo nhịp → giữ trạng thái đã biết, không báo lỗi mỗi nhịp', chu(c).includes('Đang tạm dừng in đơn App · 2 đơn chờ') && T.bao.length === 0, `${chu(c)} · ${JSON.stringify(T.bao)}`);
  T.bao = []; T.goiDoi = [];
  await m.bam(/^In tiếp\d*$/);   // vẫn mất mạng lúc đọc lại — POST đã được
  k('A6e bấm được (POST xong) mà đọc lại tóm tắt hỏng → CHỈ báo "Đã in tiếp đơn App", KHÔNG báo thêm "Chưa làm được"',
    JSON.stringify(T.goiDoi) === '[false]' && T.bao.length === 1 && T.bao[0][0] === 'xong' && T.bao[0][1] === 'Đã in tiếp đơn App', JSON.stringify(T.bao));
  T.loiTomTat = false; await m.toi();
  k('A6f … nhịp kế của thanh trạm in đưa nút về đúng trạng thái máy chủ (đang in)', !!nutChu(m.xem(), '⏸ Tạm dừng in đơn App'), chu(m.xem()));
  T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 2; await m.toi();

  muc('[A] đồng bộ với Trạm in + bấm khi đang gửi');
  T.mayChu.tam_dung_app = false; T.mayChu.so_app_cho = 0;   // Trạm in bấm "In tiếp đơn App"
  await m.toi();
  k('A7 Trạm in đổi cờ → nhịp kế tiếp Bán hàng đổi theo (về nút Tạm dừng)', !!nutChu(m.xem(), '⏸ Tạm dừng in đơn App') && !chu(m.xem()).includes('Đang tạm dừng'), chu(m.xem()));
  T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 4;   // Trạm in bấm "Tạm dừng in đơn App"
  await m.toi();
  k('A7b … và ngược lại (Trạm in tạm dừng → dải "· 4 đơn chờ")', chu(m.xem()).includes('Đang tạm dừng in đơn App · 4 đơn chờ'), chu(m.xem()));
  let mo; T.treo = new Promise((r) => { mo = r; }); T.goiDoi = [];
  const n1 = nutIT(m.xem());
  const p = n1.props.onClick();
  await new Promise((r) => setImmediate(r));
  const dangGui = nutIT(m.xem());
  k('A8 đang gửi → nút In tiếp bị khoá (disabled), không bấm được lần hai', !!dangGui && dangGui.props.disabled === true, JSON.stringify(dangGui?.props.disabled));
  mo(); await p; T.treo = null;
  await new Promise((r) => setImmediate(r));
  k('A8b gửi xong → mở khoá, một lần gọi', JSON.stringify(T.goiDoi) === '[false]' && nutChu(m.xem(), '⏸ Tạm dừng in đơn App')?.props.disabled !== true, JSON.stringify(T.goiDoi));
  T.treo = new Promise((r) => { mo = r; }); T.goiDoi = []; T.dongY = true;
  const p2 = nutChu(m.xem(), '⏸ Tạm dừng in đơn App').props.onClick();
  await new Promise((r) => setImmediate(r));
  k('A8c đang gửi Tạm dừng → nút "⏸ Tạm dừng" cũng bị khoá (disabled)', nutChu(m.xem(), '⏸ Tạm dừng in đơn App')?.props.disabled === true, JSON.stringify(nutChu(m.xem(), '⏸ Tạm dừng in đơn App')?.props.disabled));
  mo(); await p2; T.treo = null;
  await new Promise((r) => setImmediate(r));

  muc('[A] rời màn Bán hàng — thôi nghe tóm tắt chung');
  const m3 = await D.lam({ tabMoi: false, coThanh: false });
  const truocGo = chu(m3.xem());
  m3.go();
  D.TI.ganTomTat({ ...may(), tam_dung_app: !T.mayChu.tam_dung_app, so_app_cho: 9 });
  k('A9 dỡ nút (rời màn) rồi thanh gán tóm tắt mới → nút đã dỡ KHÔNG nhận (đã thôi nghe)', truocGo !== '' && chu(m3.xem()) === truocGo, `${truocGo} → ${chu(m3.xem())}`);
  T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 3;
  const m4 = await D.lam();
  const coTruoc = !!nutIT(m4.xem());
  m4.goThanh();   // đăng xuất: Layout gỡ
  const m5 = await D.lam({ tabMoi: false, coThanh: false });   // trong lúc chờ lần hỏi đầu sau khi đăng nhập lại
  k('A10 gỡ thanh trạm in (đăng xuất) → xoá tóm tắt chung: lần sau KHÔNG hiện trạng thái cũ trước khi hỏi máy chủ', coTruoc && m5.xem() === null, `${coTruoc} · ${chu(m5.xem())}`);
  const m6 = await D.lam();
  const thanhTruoc = chu(m6.xemThanh());
  m6.goThanh();
  D.TI.ganTomTat({ ...may(), tam_dung_app: false, so_loi: 2, so_loi_chua: 2 });
  k('A11 gỡ thanh trạm in rồi có tóm tắt mới → thanh đã gỡ KHÔNG nhận (thanh cũng thôi nghe — chỗ gọi thứ hai của ngheTomTat)',
    thanhTruoc !== '' && chu(m6.xemThanh()) === thanhTruoc, `${thanhTruoc} → ${chu(m6.xemThanh())}`);
  const m7 = await D.lam();
  let nhaHoi; T.treoHoi = new Promise((r) => { nhaHoi = r; });
  const dangBay = m7.nhip[0].fn();   // lần hỏi theo nhịp ĐANG BAY
  m7.goThanh();                      // đăng xuất đúng lúc đó
  nhaHoi(); await dangBay; T.treoHoi = null;
  await new Promise((r) => setImmediate(r));
  const m8 = await D.lam({ tabMoi: false, coThanh: false });
  k('A12 gỡ thanh lúc một lần hỏi đang bay → lần hỏi về SAU dọn dẹp KHÔNG gán lại tóm tắt cũ', m8.xem() === null, chu(m8.xem()));
  return { may };
}

function phanB(src) {
  muc('[B] màn Bán hàng gắn nút; dùng chung cửa với Trạm in');
  const bhm = boChuThichJs(doc(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'));
  const i = bhm.indexOf('className="bh-hang-quan"'), j = bhm.indexOf('{loi &&', i), g = bhm.indexOf('<NutTamDungApp');
  k('B1 BanHangMoi nhập NutTamDungApp và vẽ ĐÚNG một chỗ', /import NutTamDungApp from '\.\/NutTamDungApp'/.test(bhm) && (bhm.match(/<NutTamDungApp\b/g) || []).length === 1);
  k('B2 … nằm TRONG hàng trên bh-hang-quan, là con TRỰC TIẾP ngay sau tên quán (không trong khung Kiểu màn / tab nhóm / cột món / cột giỏ)',
    i > 0 && j > i && g > i && g < j && /<b className="bh-ten-quan">Tứ Quý Đường<\/b>\s*<NutTamDungApp \/>/.test(bhm), `${i} · ${g} · ${j}`);
  const nt = boChuThichJs(src || '');
  k('B3 nút dùng inTramApi.tomTat + inTramApi.tamDungApp nhập từ utils/api (cùng hàm Trạm in), không fetch riêng',
    /import \{[^}]*\binTramApi\b[^}]*\} from '\.\.\/\.\.\/utils\/api'/.test(nt) && /inTramApi\.tamDungApp\(/.test(nt) && /inTramApi\.tomTat\(/.test(nt) && !/\bfetch\(/.test(nt));
  const tram = boChuThichJs(doc(CLIENT, 'pages', 'TramIn', 'index.jsx'));
  const api = doc(CLIENT, 'utils', 'api.js');
  k('B4 Trạm in dùng cùng inTramApi.tamDungApp; cửa là POST /in/tam-dung-app { tam_dung }', /inTramApi\.tamDungApp\(true\)/.test(tram) && /inTramApi\.tamDungApp\(false\)/.test(tram)
    && /tamDungApp: \(tamDung\) => api\.post\('\/in\/tam-dung-app', \{ tam_dung: tamDung \}\)/.test(api));
  k('B5 cùng chữ Trạm in: "Tạm dừng in đơn App" + báo "Đã tạm dừng in đơn App" / "Đã in tiếp đơn App" có ở cả hai màn',
    ['Tạm dừng in đơn App', "'Đã tạm dừng in đơn App'", "'Đã in tiếp đơn App'"].every((t) => tram.includes(t) && nt.includes(t)));
}

async function phanC(D, may) {
  muc('[C] điện thoại 360 / 390 px — hàng trên không tràn, một hàng 46 px, ô bấm ≥ 40 px (Chromium, CSS thật)');
  let pw = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  const css = doc(CLIENT, 'index.css') + '\n' + doc(CLIENT, 'pages', 'BanHang', 'banHang.css');
  if (!pw) { console.log('  ⚠ CHƯA KIỂM: không có playwright — phần C bị bỏ, KHÔNG tính là phép; chủ quán thử tay A5'); return; }
  let br = null;
  try { br = await pw.chromium.launch(); } catch { /* thiếu Chromium */ }
  if (!br) { console.log('  ⚠ CHƯA KIỂM: không khởi động được Chromium — phần C bị bỏ, KHÔNG tính là phép; chủ quán thử tay A5'); return; }
  try {
    const veNut = async (o) => { if (!D) return ''; D.T.mayChu = may(o); D.T.loiTomTat = false; const m = await D.lam(); return html(m.xem()); };
    const trangThai = [['đang in', await veNut({})], ['đang tạm dừng · 12 đơn chờ', await veNut({ tam_dung_app: true, so_app_cho: 12 })]];
    const nutBd = (t) => `<button class="bh-nut-bd"><svg width="18" height="18"></svg><span>${t}</span></button>`;
    const vien = '<span class="vien-tb vien-tb-app"><button class="vien-chu">📱 Đơn App #123 chờ nhận</button><button class="vien-dong">×</button></span>';
    const hang = (giua, coVien) => `<div class="bh"><div class="bh-hang-quan"${coVien ? ' data-co-vien' : ''}><b class="bh-ten-quan">Tứ Quý Đường</b>${nutBd('Giao')}${nutBd('Màn khách')}${nutBd('Kiểu màn')}${coVien ? vien : ''}${giua}</div></div>`;
    for (const rong of [360, 390]) {
      const tr = await br.newPage({ viewport: { width: rong, height: 800 } });
      for (const coVien of [false, true]) {
        for (const [ten, giua] of trangThai) {
          await tr.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0;padding:0 8px">${hang(giua, coVien)}</body></html>`);
          const d = await tr.evaluate(() => {
            const h = document.querySelector('.bh-hang-quan'), r = h.getBoundingClientRect();
            const cua = [...h.querySelectorAll('.bh-nut-td, .bh-tam-dung, .bh-tam-dung button')].map((e) => ({ c: e.className || e.tagName, h: e.getBoundingClientRect().height, p: e.getBoundingClientRect().right }));
            const so = h.querySelector('.bh-so-td'), rs = so && so.getBoundingClientRect();
            const cham = so ? { hien: getComputedStyle(so).display !== 'none', chu: so.textContent, phai: rs.right, tren: rs.top - r.top, duoi: r.bottom - rs.bottom } : null;
            return { cham, tran: document.documentElement.scrollWidth - window.innerWidth, hTran: h.scrollWidth - h.clientWidth, cao: r.height, phai: r.right, cua, nutBd: [...h.querySelectorAll('.bh-nut-bd')].map((e) => Math.round(e.getBoundingClientRect().width)) };
          });
          const ten2 = `${rong} px · ${ten}${coVien ? ' · có viên thông báo' : ''}`;
          kC(`C1 ${ten2}: không tràn ngang (trang + hàng), nút của việc này nằm trọn trong màn`, d.cua.length > 0 && d.tran <= 0 && d.hTran <= 0 && d.cua.every((e) => e.p <= rong - 8 + 0.5), JSON.stringify(d));
          kC(`C2 ${ten2}: vẫn MỘT hàng cao 46 px, ba nút biểu tượng giữ 58 px`, Math.round(d.cao) === 46 && d.nutBd.every((w) => w === 58), JSON.stringify(d));
          kC(`C3 ${ten2}: ô bấm ≥ 40 px`, d.cua.length > 0 && d.cua.every((e) => e.h >= 40), JSON.stringify(d.cua));
          if (ten.includes('tạm dừng')) kC(`C5 ${ten2}: chấm số "12" HIỆN trên nút In tiếp, nằm trọn trong màn và trong hàng 46 px (Q2)`, !!d.cham && d.cham.hien && d.cham.chu === '12' && d.cham.phai <= rong - 8 + 0.5 && d.cham.tren >= -0.5 && d.cham.duoi >= -0.5, JSON.stringify(d.cham));
        }
      }
      await tr.close();
    }
    // C6 (soát vòng 3): máy tính bảng — trên mốc điện thoại (≥ 769 px) có thanh menu trái (index.css .sidebar) VÀ viên thông báo: hàng không tràn
    const trongApp = (giua, coVien) => `<div class="app-layout o-ban-hang"><aside class="sidebar"></aside><main class="main-content">${hang(giua, coVien)}</main></div>`;
    for (const rong of [769, 820, 1024]) {
      const tr = await br.newPage({ viewport: { width: rong, height: 900 } });
      for (const coVien of [false, true]) {
        for (const [ten, giua] of trangThai) {
          await tr.setContent(`<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${trongApp(giua, coVien)}</body></html>`);
          const d = await tr.evaluate(() => { const h = document.querySelector('.bh-hang-quan'), so = h.querySelector('.bh-so-td');
            return { tran: document.documentElement.scrollWidth - window.innerWidth, hTran: h.scrollWidth - h.clientWidth, cao: Math.round(h.getBoundingClientRect().height),
              ten: Math.round(h.querySelector('.bh-ten-quan').getBoundingClientRect().width),
              chu: [...h.querySelectorAll('.bh-nut-td, .bh-tam-dung')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '),
              cham: so ? getComputedStyle(so).display !== 'none' : null }; });
          const ten2 = `${rong} px + menu trái · ${ten}${coVien ? ' · có viên thông báo' : ''}`;
          kC(`C6 ${ten2}: không tràn ngang, một hàng 46 px, tên quán không bị co mất (≥ 100 px)`, d.tran <= 0 && d.hTran <= 0 && d.cao === 46 && d.chu !== '' && d.ten >= 100, JSON.stringify(d));
          if (ten.includes('tạm dừng')) kC(`C6b ${ten2}: chữ đủ thì không chấm, chữ gọn thì có chấm số (luôn thấy số)`,
            d.chu.includes('12 đơn chờ') ? d.cham === false : d.cham === true, JSON.stringify(d));
        }
      }
      await tr.close();
    }
    const may1280 = await br.newPage({ viewport: { width: 1280, height: 800 } });
    for (const [ten, giua, can] of [['đang in', trangThai[0][1], 'Tạm dừng in đơn App'], ['đang tạm dừng', trangThai[1][1], 'Đang tạm dừng in đơn App · 12 đơn chờ']]) {
      await may1280.setContent(`<!doctype html><html><head><style>${css}</style></head><body style="margin:0;padding:0 8px">${hang(giua, false)}</body></html>`);
      const t = await may1280.evaluate(() => [...document.querySelectorAll('.bh-nut-td, .bh-tam-dung')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
      const anCham = await may1280.evaluate(() => [...document.querySelectorAll('.bh-so-td')].every((e) => getComputedStyle(e).display === 'none'));
      kC(`C4 máy tính 1280 px · ${ten}: hiện đủ chữ "${can}", chấm số ẩn (đã có trong chữ)`, t.includes(can) && anCham, `${t} · chấm ẩn: ${anCham}`);
    }
    await may1280.close();
  } finally { await br.close(); }
}

(async () => {
  let D = null, may = (o) => ({ bat: true, tam_dung_app: false, so_app_cho: 3, ...o });
  try { D = await dung(); } catch (e) { k('A0 dựng được NutTamDungApp.jsx bằng esbuild', false, String(e.message).slice(0, 160)); }
  try { const r = await phanA(D); if (r) may = r.may; } catch (e) { k('[A] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  try { phanB(doc(TEP)); } catch (e) { k('[B] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  try { await phanC(D, may); } catch (e) { k('[C] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  if (datC + hongC) console.log(`  [C] Chromium (ngoài dòng tổng): ${datC}/${datC + hongC} phép qua${hongC ? ' — CÓ HỎNG → bài thoát 1' : ''}`);
  process.exit(hong || hongC ? 1 : 0);
})();
