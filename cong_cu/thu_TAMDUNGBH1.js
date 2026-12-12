#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TAM-DUNG-BH-1 + TAM-DUNG-BH-2 — nút tạm dừng in đơn App ở màn Bán hàng (bản mẫu: ban_mau_pos/thu/thu_td.js)
 *  TAM-DUNG-BH-2 (chủ quán 12.12 18:46): MỘT nút hai dòng chữ — dòng to "Đang in" / "Đang tạm dừng" (ĐANG ở đâu), dòng nhỏ "bấm để tạm dừng" /
 *  "bấm để in" (bấm để làm gì); tạm dừng nền vàng + chấm số đơn chờ; chữ giống nhau ở mọi cỡ màn.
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
const CAU = 'Đơn App mới sẽ KHÔNG tự in cho tới khi bấm lại nút này';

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
const BAM_IN = /^Đang inbấm để tạm dừng$/, BAM_DUNG = /^Đang tạm dừngbấm để in\d*$/;   // chữ nút (chu) lúc đang in / đang tạm dừng (+ chấm số)
const nutTd = (cay) => nut(cay).filter((e) => /\bbh-nut-td\b/.test(e.props.className || ''));   // MỘT nút duy nhất cho việc này
const lopCon = (e, l) => (e ? duyet(e.props.children, (y) => new RegExp(`\\b${l}\\b`).test(y.props.className || ''))[0] : undefined);
const dongTo = (e) => chu(lopCon(e, 'bh-td1')), dongNho = (e) => chu(lopCon(e, 'bh-td2'));
/** đúng MỘT nút, hai dòng chữ (to / nhỏ), không còn nút "In tiếp" hay dải riêng */
const dangIn = (cay) => { const n = nutTd(cay); return n.length === 1 && dongTo(n[0]) === 'Đang in' && dongNho(n[0]) === 'bấm để tạm dừng' && /\bbh-nut-td\b/.test(n[0].props.className) && !/bh-td-dung/.test(n[0].props.className) && !chu(cay).includes('In tiếp'); };
const dangDung = (cay) => { const n = nutTd(cay); return n.length === 1 && dongTo(n[0]) === 'Đang tạm dừng' && dongNho(n[0]) === 'bấm để in' && /bh-td-dung/.test(n[0].props.className) && !chu(cay).includes('In tiếp'); };
const caiNut = (cay) => nutTd(cay)[0];
const chamSo = (n) => (n ? duyet(n.props.children, (e) => /\bbh-so-td\b/.test(e.props.className || '')) : []);
const soCham = (cay) => chamSo(caiNut(cay)).map(chu).join();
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
  k('A2 trạm bật, đang in → MỘT nút: dòng to "Đang in", dòng nhỏ "bấm để tạm dừng"; chưa có chữ "Đang tạm dừng", chưa có chấm số', dangIn(c) && !chu(c).includes('Đang tạm dừng') && soCham(c) === '', chu(c));
  k('A2a nút có title + aria-label đủ câu: "Đang in đơn App. Bấm để tạm dừng."', caiNut(c)?.props.title === 'Đang in đơn App. Bấm để tạm dừng.' && caiNut(c)?.props['aria-label'] === 'Đang in đơn App. Bấm để tạm dừng.', JSON.stringify([caiNut(c)?.props.title, caiNut(c)?.props['aria-label']]));
  const nhipMs = m.nhip.map((n) => n.ms), t0 = T.soTomTat;
  await m.toi();
  k('A2b thanh trạm in + nút Bán hàng: đúng MỘT vòng hỏi (nhịp ≤ 15 s), mỗi nhịp gọi GET /in/tom-tat đúng MỘT lần — nút không hỏi riêng (Q1)',
    m.nhip.length === 1 && nhipMs[0] > 0 && nhipMs[0] <= 15000 && T.soTomTat - t0 === 1, `${JSON.stringify(nhipMs)} · ${T.soTomTat - t0} lần/nhịp`);
  T.mayChu.tram_song = false; await m.toi();   // K5: trạm đã cài mà máy trạm đang tắt — Trạm in vẫn cho tạm dừng (TramIn/index.jsx hiện nút theo bat)
  k('A2c trạm đã cài nhưng máy trạm đang tắt (tram_song: false) → nút VẪN hiện', dangIn(m.xem()), chu(m.xem()));
  T.mayChu.tram_song = true; await m.toi();
  const m2 = await D.lam({ tabMoi: false, coThanh: false });
  k('A2d sang màn Bán hàng khi thanh trạm in ĐÃ có tóm tắt → nút hiện NGAY, không chờ nhịp kế, không tự mở vòng hỏi',
    dangIn(m2.xem()) && m2.nhip.length === 0, `${chu(m2.xem())} · ${m2.nhip.length} vòng`);

  T.dongY = false;
  await m.bam(BAM_IN);
  c = m.xem();
  k('A3 bấm nút lúc đang in → hỏi lại ĐÚNG một câu "' + CAU + '"', T.hoi.length === 1 && T.hoi[0].includes(CAU), JSON.stringify(T.hoi));
  k('A3b chọn "Huỷ" ở câu hỏi → KHÔNG gọi máy chủ, nút giữ nguyên', T.goiDoi.length === 0 && dangIn(c) && T.mayChu.tam_dung_app === false, JSON.stringify(T.goiDoi));

  T.dongY = true; T.hoi = [];
  const truoc = T.soTomTat;
  await m.bam(BAM_IN);
  c = m.xem();
  k('A4 đồng ý → gọi inTramApi.tamDungApp(true) đúng một lần', JSON.stringify(T.goiDoi) === '[true]', JSON.stringify(T.goiDoi));
  k('A4b báo xong "Đã tạm dừng in đơn App" (cùng chữ Trạm in)', T.bao.some((b) => b[0] === 'xong' && b[1] === 'Đã tạm dừng in đơn App'), JSON.stringify(T.bao));
  k('A4c đọc lại tóm tắt từ máy chủ → VẪN MỘT nút, đổi chữ: dòng to "Đang tạm dừng", dòng nhỏ "bấm để in" (số chờ = so_app_cho của tóm tắt, KHÔNG phải so_cho — máy chủ đếm LỆNH in nguồn App); hết dải + nút "In tiếp" riêng',
    T.soTomTat > truoc && dangDung(c) && !dangIn(c), chu(c));
  k('A4h tạm dừng: title + aria-label đủ câu, nêu số đơn chờ: "Đang tạm dừng in đơn App · 5 đơn chờ. Bấm để in."', caiNut(c)?.props.title === 'Đang tạm dừng in đơn App · 5 đơn chờ. Bấm để in.' && caiNut(c)?.props['aria-label'] === 'Đang tạm dừng in đơn App · 5 đơn chờ. Bấm để in.', JSON.stringify([caiNut(c)?.props.title, caiNut(c)?.props['aria-label']]));
  k('A4f bấm ở Bán hàng → dải trạm in đầu trang đổi CÙNG lúc (một nguồn tóm tắt), không chờ nhịp kế',
    chu(m.xemThanh()).includes('5 đơn App chờ in (đang tạm dừng)'), chu(m.xemThanh()));
  const ch = chamSo(caiNut(c));
  k('A4d nút mang chấm số so_app_cho "5" (bh-so-td — hiện ở MỌI cỡ màn, chữ không còn nói số; máy chủ đếm lệnh in App chờ)', ch.length === 1 && chu(ch[0]) === '5', JSON.stringify(ch.map(chu)));
  T.mayChu.so_app_cho = 0; await m.toi();
  k('A4e đang tạm dừng · so_app_cho 0 → KHÔNG có chấm số, nút vẫn "Đang tạm dừng" / "bấm để in"', dangDung(m.xem()) && soCham(m.xem()) === '', chu(m.xem()));
  k('A4i title không nêu số khi 0 đơn chờ: "Đang tạm dừng in đơn App. Bấm để in."', caiNut(m.xem())?.props.title === 'Đang tạm dừng in đơn App. Bấm để in.', caiNut(m.xem())?.props.title);
  T.mayChu.so_app_cho = 1; await m.toi();
  k('A4g đang tạm dừng · 1 → CÓ chấm số "1" (ngưỡng ngay trên 0)', soCham(m.xem()) === '1', chu(m.xem()));
  T.mayChu.so_app_cho = 5; await m.toi();

  T.hoi = []; T.goiDoi = []; T.bao = [];
  await m.bam(BAM_DUNG);
  c = m.xem();
  k('A5 bấm nút lúc đang tạm dừng → KHÔNG hỏi lại, gọi inTramApi.tamDungApp(false)', T.hoi.length === 0 && JSON.stringify(T.goiDoi) === '[false]', `${JSON.stringify(T.hoi)} · ${JSON.stringify(T.goiDoi)}`);
  k('A5b báo "Đã in tiếp đơn App", về nút "Đang in" / "bấm để tạm dừng"', T.bao.some((b) => b[0] === 'xong' && b[1] === 'Đã in tiếp đơn App') && dangIn(c) && !chu(c).includes('Đang tạm dừng'), chu(c));

  muc('[A] lỗi mạng / máy chủ — trạng thái không đổi giả');
  T.bao = []; T.goiDoi = []; T.loiDoi = true;
  await m.bam(BAM_IN);
  c = m.xem();
  k('A6 tạm dừng hỏng → báo lỗi chuẩn baoLoi("Chưa làm được", lý do)', T.bao.some((b) => b[0] === 'loi' && b[1] === 'Chưa làm được' && /máy chủ hỏng/.test(b[2])) && !T.bao.some((b) => b[0] === 'xong'), JSON.stringify(T.bao));
  k('A6b … màn vẫn là nút "Đang in" (không tự đổi sang "Đang tạm dừng"), nút bấm lại được', dangIn(c) && !chu(c).includes('Đang tạm dừng') && !caiNut(c).props.disabled, chu(c));
  T.loiDoi = false; T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 2;
  await m.toi();
  T.bao = []; T.loiDoi = true;
  await m.bam(BAM_DUNG);
  c = m.xem();
  k('A6c in tiếp hỏng → báo lỗi, nút GIỮ nguyên "Đang tạm dừng" / "bấm để in" + chấm số 2', T.bao.some((b) => b[0] === 'loi' && b[1] === 'Chưa làm được') && dangDung(c) && soCham(c) === '2', chu(c));
  T.loiDoi = false; T.loiTomTat = true; T.bao = [];
  await m.toi();
  c = m.xem();
  k('A6d mất mạng lúc hỏi theo nhịp → giữ trạng thái đã biết (Đang tạm dừng · 2 đơn chờ), không báo lỗi mỗi nhịp', dangDung(c) && soCham(c) === '2' && T.bao.length === 0, `${chu(c)} · ${JSON.stringify(T.bao)}`);
  T.bao = []; T.goiDoi = [];
  await m.bam(BAM_DUNG);   // vẫn mất mạng lúc đọc lại — POST đã được
  k('A6e bấm được (POST xong) mà đọc lại tóm tắt hỏng → CHỈ báo "Đã in tiếp đơn App", KHÔNG báo thêm "Chưa làm được"',
    JSON.stringify(T.goiDoi) === '[false]' && T.bao.length === 1 && T.bao[0][0] === 'xong' && T.bao[0][1] === 'Đã in tiếp đơn App', JSON.stringify(T.bao));
  T.loiTomTat = false; await m.toi();
  k('A6f … nhịp kế của thanh trạm in đưa nút về đúng trạng thái máy chủ (đang in)', dangIn(m.xem()), chu(m.xem()));
  T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 2; await m.toi();

  muc('[A] đồng bộ với Trạm in + bấm khi đang gửi');
  T.mayChu.tam_dung_app = false; T.mayChu.so_app_cho = 0;   // Trạm in bấm "In tiếp đơn App"
  await m.toi();
  k('A7 Trạm in đổi cờ → nhịp kế tiếp Bán hàng đổi theo (về "Đang in")', dangIn(m.xem()) && !chu(m.xem()).includes('Đang tạm dừng'), chu(m.xem()));
  T.mayChu.tam_dung_app = true; T.mayChu.so_app_cho = 4;   // Trạm in bấm "Tạm dừng in đơn App"
  await m.toi();
  k('A7b … và ngược lại (Trạm in tạm dừng → nút "Đang tạm dừng" + chấm số 4)', dangDung(m.xem()) && soCham(m.xem()) === '4', chu(m.xem()));
  let mo; T.treo = new Promise((r) => { mo = r; }); T.goiDoi = [];
  const n1 = caiNut(m.xem());
  const p = n1.props.onClick();
  await new Promise((r) => setImmediate(r));
  const dangGui = caiNut(m.xem());
  k('A8 đang gửi (lúc đang tạm dừng) → nút bị khoá (disabled), không bấm được lần hai', !!dangGui && dangGui.props.disabled === true, JSON.stringify(dangGui?.props.disabled));
  mo(); await p; T.treo = null;
  await new Promise((r) => setImmediate(r));
  k('A8b gửi xong → mở khoá, một lần gọi', JSON.stringify(T.goiDoi) === '[false]' && caiNut(m.xem())?.props.disabled !== true && dangIn(m.xem()), JSON.stringify(T.goiDoi));
  T.treo = new Promise((r) => { mo = r; }); T.goiDoi = []; T.dongY = true;
  const p2 = caiNut(m.xem()).props.onClick();
  await new Promise((r) => setImmediate(r));
  k('A8c đang gửi Tạm dừng (lúc đang in) → nút cũng bị khoá (disabled)', caiNut(m.xem())?.props.disabled === true, JSON.stringify(caiNut(m.xem())?.props.disabled));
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
  const coTruoc = dangDung(m4.xem());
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
  const tram = boChuThichJs(doc(CLIENT, 'pages', 'TramIn', 'index.jsx')) + '\n' + boChuThichJs(doc(CLIENT, 'pages', 'TramIn', 'NutTamDungTram.jsx'));   // TAM-DUNG-BH-2: nút Trạm in nằm ở NutTamDungTram.jsx
  const api = doc(CLIENT, 'utils', 'api.js');
  k('B4 Trạm in dùng cùng inTramApi.tamDungApp; cửa là POST /in/tam-dung-app { tam_dung }', /inTramApi\.tamDungApp\(!dung\)/.test(tram)   // hai chiều true / false do ca D2b / D4 đo thật
    && /tamDungApp: \(tamDung\) => api\.post\('\/in\/tam-dung-app', \{ tam_dung: tamDung \}\)/.test(api));
  k('B6 K4: nút không còn chữ "In tiếp" cũ, không còn khung chữ ẩn ở điện thoại (bh-an-dt) và câu hỏi nói "bấm lại nút này"', !/In tiếp/.test(nt) && !/bh-an-dt/.test(nt) && nt.includes('cho tới khi bấm lại nút này'), '');
  k('B5 cùng chữ báo xong ở cả hai màn: "Đã tạm dừng in đơn App" / "Đã in tiếp đơn App" (bốn dòng chữ nút: ca D7)',
    ["'Đã tạm dừng in đơn App'", "'Đã in tiếp đơn App'"].every((t) => tram.includes(t) && nt.includes(t)));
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
    const hang = (giua, coVien) => `<div class="bh"><div class="bh-hang-quan"${coVien ? ' data-co-vien' : ''}><b class="bh-ten-quan">Tứ Quý Đường</b>${giua}${nutBd('Giao')}${nutBd('Màn khách')}${nutBd('Kiểu màn')}${coVien ? vien : ''}</div></div>`;   // đúng thứ tự BanHangMoi.jsx: tên quán, nút tạm dừng, Giao, Màn khách, Kiểu màn
    for (const rong of [360, 390]) {
      const tr = await br.newPage({ viewport: { width: rong, height: 800 } });
      for (const coVien of [false, true]) {
        for (const [ten, giua] of trangThai) {
          await tr.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0;padding:0 8px">${hang(giua, coVien)}</body></html>`);
          const d = await tr.evaluate(() => {
            const h = document.querySelector('.bh-hang-quan'), r = h.getBoundingClientRect();
            const cua = [...h.querySelectorAll('.bh-nut-td')].map((e) => ({ c: e.className || e.tagName, h: e.getBoundingClientRect().height, p: e.getBoundingClientRect().right, tran: e.querySelector('.bh-td-chu').getBoundingClientRect().right - e.getBoundingClientRect().right, cao: e.scrollHeight - e.clientHeight }));   // tran = chữ lòi ra khỏi nút (chấm số ở góc nằm ngoài khung nút là chủ ý, đo riêng ở C5)
            const so = h.querySelector('.bh-so-td'), rs = so && so.getBoundingClientRect();
            const dg = (l) => { const e = h.querySelector(l); if (!e) return null; const lh = parseFloat(getComputedStyle(e).lineHeight); return { chu: e.textContent, dong: Math.round(e.getBoundingClientRect().height / lh) }; };
            const cham = so ? { hien: getComputedStyle(so).display !== 'none', chu: so.textContent, phai: rs.right, tren: rs.top - r.top, duoi: r.bottom - rs.bottom } : null;
            const vt = h.querySelector('.vien-tb');
            return { cham, vien: vt ? Math.round(vt.getBoundingClientRect().width) : null, ten: Math.round(h.querySelector('.bh-ten-quan').getBoundingClientRect().width), giaoTrai: h.querySelector('.bh-nut-bd').getBoundingClientRect().left, to: dg('.bh-td1'), nho: dg('.bh-td2'), tran: document.documentElement.scrollWidth - window.innerWidth, hTran: h.scrollWidth - h.clientWidth, cao: r.height, phai: r.right, cua, nutBd: [...h.querySelectorAll('.bh-nut-bd')].map((e) => Math.round(e.getBoundingClientRect().width)) };
          });
          const ten2 = `${rong} px · ${ten}${coVien ? ' · có viên thông báo' : ''}`;
          kC(`C1 ${ten2}: không tràn ngang (trang + hàng), MỘT nút của việc này nằm trọn trong màn, chữ không lòi khỏi nút, ${coVien ? `viên thông báo còn ≥ ${rong === 360 ? 14 : 40} px` : 'tên quán còn ≥ 20 px'} (ngưỡng = số đo thật của bản này trên Chromium: viên 16 / 46 px lúc tạm dừng, tên 22 px ở 360 px; iPhone phông hẹp hơn nên rộng hơn)`, d.cua.length === 1 && d.tran <= 0 && d.hTran <= 0 && (coVien ? d.vien >= (rong === 360 ? 14 : 40) : d.ten >= 20) && d.cua.every((e) => e.p <= rong - 8 + 0.5 && e.tran <= 0 && e.cao <= 0), JSON.stringify(d));
          kC(`C2 ${ten2}: vẫn MỘT hàng cao 46 px, ba nút biểu tượng giữ 58 px`, Math.round(d.cao) === 46 && d.nutBd.every((w) => w === 58), JSON.stringify(d));
          kC(`C3 ${ten2}: ô bấm ≥ 40 px`, d.cua.length > 0 && d.cua.every((e) => e.h >= 40), JSON.stringify(d.cua));
          kC(`C1b ${ten2}: hai dòng chữ — dòng to đúng "${ten.includes('tạm dừng') ? 'Đang tạm dừng' : 'Đang in'}", dòng nhỏ đúng "${ten.includes('tạm dừng') ? 'bấm để in' : 'bấm để tạm dừng'}", MỖI dòng một dòng (không xuống dòng)`,
            !!d.to && !!d.nho && d.to.chu === (ten.includes('tạm dừng') ? 'Đang tạm dừng' : 'Đang in') && d.nho.chu === (ten.includes('tạm dừng') ? 'bấm để in' : 'bấm để tạm dừng') && d.to.dong === 1 && d.nho.dong === 1, JSON.stringify([d.to, d.nho]));
          if (ten.includes('tạm dừng')) kC(`C5 ${ten2}: chấm số "12" HIỆN ở góc nút (chữ không còn nói số — như chấm nút Màn khách), nằm trọn trong màn, không đè sang nút bên cạnh, không lên quá 8 px trên hàng`, !!d.cham && d.cham.hien && d.cham.chu === '12' && d.cham.phai <= d.giaoTrai + 0.5 && d.cham.phai <= rong && d.cham.tren >= -8 && d.cham.duoi >= 0, JSON.stringify([d.cham, d.giaoTrai]));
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
              chu: [...h.querySelectorAll('.bh-nut-td')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '),
              cham: so ? getComputedStyle(so).display !== 'none' : null }; });
          const ten2 = `${rong} px + menu trái · ${ten}${coVien ? ' · có viên thông báo' : ''}`;
          kC(`C6 ${ten2}: không tràn ngang, một hàng 46 px, tên quán không bị co mất (≥ 100 px)`, d.tran <= 0 && d.hTran <= 0 && d.cao === 46 && d.chu !== '' && d.ten >= 100, JSON.stringify(d));
          kC(`C6b ${ten2}: chữ ĐỦ hai dòng như điện thoại (không có dạng gọn riêng); tạm dừng thì chấm số luôn hiện`,
            ten.includes('tạm dừng') ? d.chu.startsWith('Đang tạm dừng bấm để in') && d.cham === true : d.chu === 'Đang in bấm để tạm dừng' && d.cham === null, JSON.stringify(d));
        }
      }
      await tr.close();
    }
    const may1280 = await br.newPage({ viewport: { width: 1280, height: 800 } });
    const nenNut = [];
    for (const [ten, giua, can] of [['đang in', trangThai[0][1], 'Đang in bấm để tạm dừng'], ['đang tạm dừng', trangThai[1][1], 'Đang tạm dừng bấm để in 12']]) {
      await may1280.setContent(`<!doctype html><html><head><style>${css}</style></head><body style="margin:0;padding:0 8px">${hang(giua, false)}</body></html>`);
      const t = await may1280.evaluate(() => [...document.querySelectorAll('.bh-nut-td')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
      const hienCham = await may1280.evaluate(() => [...document.querySelectorAll('.bh-so-td')].every((e) => getComputedStyle(e).display !== 'none'));
      nenNut.push(await may1280.evaluate(() => getComputedStyle(document.querySelector('.bh-nut-td')).backgroundColor));
      kC(`C4 máy tính 1280 px · ${ten}: đúng chữ như điện thoại "${can}"${ten.includes('tạm dừng') ? ', chấm số vẫn hiện' : ''}`, t === can && (!ten.includes('tạm dừng') || hienCham), `${t} · chấm hiện: ${hienCham}`);
    }
    kC('C7 nền nút lúc đang tạm dừng KHÁC HẲN lúc đang in (vàng cảnh báo)', nenNut.length === 2 && nenNut[0] !== nenNut[1] && nenNut[1] !== 'rgba(0, 0, 0, 0)', JSON.stringify(nenNut));
    await may1280.close();
  } finally { await br.close(); }
}

// ── [D] TAM-DUNG-BH-2 (chủ quán duyệt 19:56): trang Trạm in cũng MỘT nút hai dòng như Bán hàng — thành phần pages/TramIn/NutTamDungTram.jsx ──
async function dungTram() {
  const tep = path.join(CLIENT, 'pages', 'TramIn', 'NutTamDungTram.jsx');
  if (!fs.existsSync(tep)) return null;
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  R.jsxs = R.jsx;
  const T = globalThis.__TT = { R, goi: [], hoi: 0 };
  const vo = { react: 'module.exports = globalThis.__TT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__TT.R;',
    'utils/api': 'export const inTramApi = { tamDungApp: async (v) => { globalThis.__TT.goi.push(v); return { success: true }; } };' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({ stdin: { contents: "export { default } from './pages/TramIn/NutTamDungTram.jsx';", resolveDir: CLIENT, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }] });
  globalThis.window = { confirm: () => { T.hoi++; return true; } };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return { Comp: mo.exports.default, T };
}

async function phanD(D) {
  muc('[D] Trạm in — nút tạm dừng MỘT nút hai dòng, cùng chữ với Bán hàng (TAM-DUNG-BH-2, chủ quán duyệt 19:56)');
  if (!D) { k('D0 có client/src/pages/TramIn/NutTamDungTram.jsx', false, 'chưa có tệp'); return; }
  const { Comp, T } = D;
  const ghi = [];
  const lam = (viec, xong) => { ghi.push({ viec, xong }); return Promise.resolve(); };
  const ve = (o = {}) => Comp({ dung: false, soCho: 0, ban: false, lam, ...o });
  const nutTram = (cay) => nut(cay);
  const to1 = (e) => chu(lopCon(e, 'tt-to')), nho1 = (e) => chu(lopCon(e, 'tt-nho'));

  let c = ve();
  const b = nutTram(c);
  k('D1 đang in → MỘT nút: dòng to "Đang in", dòng nhỏ "bấm để tạm dừng"; chưa có dòng "đơn App chờ in", không còn chữ "In tiếp"',
    b.length === 1 && to1(b[0]) === 'Đang in' && nho1(b[0]) === 'bấm để tạm dừng' && !chu(c).includes('đơn App chờ in') && !chu(c).includes('In tiếp'), chu(c));
  k('D1b title + aria-label đủ câu: "Đang in đơn App. Bấm để tạm dừng."', b[0]?.props.title === 'Đang in đơn App. Bấm để tạm dừng.' && b[0]?.props['aria-label'] === 'Đang in đơn App. Bấm để tạm dừng.', JSON.stringify([b[0]?.props.title, b[0]?.props['aria-label']]));
  ghi.length = 0; T.goi.length = 0; T.hoi = 0;
  await b[0].props.onClick();
  k('D2 bấm lúc đang in → gọi lam đúng một lần, báo xong "Đã tạm dừng in đơn App" như cũ, KHÔNG hỏi lại (Trạm in vốn không hỏi)', ghi.length === 1 && ghi[0].xong === 'Đã tạm dừng in đơn App' && T.hoi === 0, JSON.stringify(ghi.map((g) => g.xong)));
  if (ghi[0]) await ghi[0].viec();
  k('D2b … và việc gửi đi đúng cửa: inTramApi.tamDungApp(true) đúng một lần', JSON.stringify(T.goi) === '[true]', JSON.stringify(T.goi));

  c = ve({ dung: true, soCho: 5 });
  const b2 = nutTram(c);
  k('D3 đang tạm dừng → MỘT nút: dòng to "Đang tạm dừng", dòng nhỏ "bấm để in"; hết nút "In tiếp đơn App" riêng', b2.length === 1 && to1(b2[0]) === 'Đang tạm dừng' && nho1(b2[0]) === 'bấm để in' && !chu(c).includes('In tiếp'), chu(c));
  k('D3b title + aria-label đủ câu: "Đang tạm dừng in đơn App. Bấm để in."', b2[0]?.props.title === 'Đang tạm dừng in đơn App. Bấm để in.' && b2[0]?.props['aria-label'] === 'Đang tạm dừng in đơn App. Bấm để in.', JSON.stringify([b2[0]?.props.title, b2[0]?.props['aria-label']]));
  k('D3c giữ dòng "5 đơn App chờ in" khi đang tạm dừng (nằm NGOÀI nút)', duyet(c, (e) => e.type === 'b' && chu(e) === '5 đơn App chờ in').length === 1 && !chu(b2[0]).includes('đơn App chờ in'), chu(c));
  k('D3d đang tạm dừng · 0 đơn → vẫn "0 đơn App chờ in" như trước (hành vi cũ giữ nguyên)', chu(ve({ dung: true, soCho: 0 })).includes('0 đơn App chờ in'));
  ghi.length = 0; T.goi.length = 0; T.hoi = 0;
  await b2[0].props.onClick();
  if (ghi[0]) await ghi[0].viec();
  k('D4 bấm lúc đang tạm dừng → in tiếp ngay: báo "Đã in tiếp đơn App", inTramApi.tamDungApp(false), không hỏi', ghi.length === 1 && ghi[0].xong === 'Đã in tiếp đơn App' && JSON.stringify(T.goi) === '[false]' && T.hoi === 0, JSON.stringify([ghi.map((g) => g.xong), T.goi]));
  k('D5 đang gửi (ban) → nút khoá; không gửi → không khoá', nutTram(ve({ ban: true }))[0]?.props.disabled === true && nutTram(ve({ dung: true, ban: true }))[0]?.props.disabled === true);
  k('D5b … và lúc rảnh KHÔNG khoá', nutTram(ve({ ban: false }))[0]?.props.disabled !== true && nutTram(ve({ dung: true, ban: false }))[0]?.props.disabled !== true);
  const nenIn = nutTram(ve())[0]?.props.style?.background, nenDung = nutTram(ve({ dung: true }))[0]?.props.style?.background;
  k('D6 nền: đang tạm dừng vàng "#fde68a" KHÁC HẲN lúc đang in (như nút Bán hàng)', nenDung === '#fde68a' && !!nenIn && nenIn !== nenDung, JSON.stringify([nenIn, nenDung]));

  const tram = doc(CLIENT, 'pages', 'TramIn', 'NutTamDungTram.jsx'), bh = doc(CLIENT, 'pages', 'BanHang', 'NutTamDungApp.jsx');
  const chuBH = ['Đang in', 'bấm để tạm dừng', 'Đang tạm dừng', 'bấm để in'];
  k('D7 cùng chữ với nút Bán hàng: bốn dòng chữ có ở CẢ NutTamDungApp.jsx lẫn NutTamDungTram.jsx', chuBH.every((t) => bh.includes(`'${t}'`) && tram.includes(`'${t}'`)));
  const ix = boChuThichJs(doc(CLIENT, 'pages', 'TramIn', 'index.jsx'));
  const ixBlock = ix.slice(ix.indexOf('{tt?.bat && ('), ix.indexOf('<b>In thử</b>'));
  k('D8 index.jsx nhập NutTamDungTram và vẽ ĐÚNG một chỗ, trong khối trạm bật, truyền đủ dung / soCho / ban / lam',
    /import NutTamDungTram from '\.\/NutTamDungTram'/.test(ix) && (ix.match(/<NutTamDungTram\b/g) || []).length === 1 && ixBlock.includes('<NutTamDungTram')
    && /dung=\{!!tt\.tam_dung_app\}/.test(ixBlock) && /soCho=\{tt\.so_app_cho\}/.test(ixBlock) && /ban=\{ban\}/.test(ixBlock) && /lam=\{lam\}/.test(ixBlock), ixBlock.slice(0, 200));
  k('D8b index.jsx không còn hai nút cũ ("In tiếp đơn App" / "Tạm dừng in đơn App") và không tự gọi tamDungApp', !/In tiếp đơn App/.test(ix) && !/Tạm dừng in đơn App/.test(ix) && !/tamDungApp\(/.test(ix));
  k('D8c thành phần gọi inTramApi.tamDungApp từ utils/api (cùng cửa POST /in/tam-dung-app), không fetch riêng', /import \{[^}]*\binTramApi\b[^}]*\} from '\.\.\/\.\.\/utils\/api'/.test(boChuThichJs(tram)) && /inTramApi\.tamDungApp\(/.test(boChuThichJs(tram)) && !/\bfetch\(/.test(boChuThichJs(tram)));
}

(async () => {
  let D = null, may =(o) => ({ bat: true, tam_dung_app: false, so_app_cho: 3, ...o });
  try { D = await dung(); } catch (e) { k('A0 dựng được NutTamDungApp.jsx bằng esbuild', false, String(e.message).slice(0, 160)); }
  try { const r = await phanA(D); if (r) may = r.may; } catch (e) { k('[A] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  try { phanB(doc(TEP)); } catch (e) { k('[B] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  try { await phanD(await dungTram()); } catch (e) { k('[D] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  try { await phanC(D, may); } catch (e) { k('[C] bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  if (datC + hongC) console.log(`  [C] Chromium (ngoài dòng tổng): ${datC}/${datC + hongC} phép qua${hongC ? ' — CÓ HỎNG → bài thoát 1' : ''}`);
  process.exit(hong || hongC ? 1 : 0);
})();
