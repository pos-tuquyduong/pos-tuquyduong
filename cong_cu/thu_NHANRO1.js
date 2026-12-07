#!/usr/bin/env node
/**
 * THỬ NHAN-RO-1 — chữ trên màn nói rõ MỤC ĐÍCH (chủ quán 07.12): "Thông tin cho khách (App)" → "Mô tả hiển thị trên web"; mỗi ô của khối
 * có gợi ý hiện ở đâu; các tiêu đề rà soát ở Kho / Cài đặt mang chữ mới (bảng A3 trong viec/NHAN-RO-1/trang_thai.md). Chỉ đổi CHỮ, không đổi hành vi.
 * BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Không dùng trình duyệt → số ca cố định (có / không Chromium như nhau).
 *
 * Chạy ở GỐC kho POS:   node cong_cu/thu_NHANRO1.js [--may-chu <thư mục server của bản sao đột biến>]   (đọc <máy chủ>/../client/src)
 * Màn dựng bằng khuôn chayMan của thu_THONGTINMON1.js (bộ hook tối giản + api giả). Chữ mong đợi viết TAY theo phiếu, không đọc từ code đang thử.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const CLIENT = path.join(path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server')), '..', 'client', 'src');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(CLIENT, f), 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);
const cho = (ms = 30) => new Promise((ok) => setTimeout(ok, ms));
// chú thích chỉ khi `/*` · `//` đứng sau đầu dòng / khoảng trắng / { ( ; , — `accept="image/*"` hay `https://` không phải chú thích (soát lần 1)
const boChuThich = (s) => s.replace(/(^|[\s{(;,])\/\*[\s\S]*?\*\//g, '$1').replace(/(^|\s)\/\/.*$/gm, '$1');
// soát lần 2: chữ nằm trong một khối { … } mở đầu bằng điều kiện luôn sai (`{false && …}`, `{0 && …}`) thì không bao giờ lên màn — đi ngược
// từ chỗ chữ ra MỌI ngoặc { đang mở bao nó (đếm ngoặc), ngoặc nào mở đầu như vậy là nhánh chết.
const nhanhChet = (s, i) => {
  for (let j = i - 1, sau = 0; j >= 0; j--) {
    if (s[j] === '}') sau++;
    else if (s[j] === '{') { if (sau) sau--; else if (/^\{\s*(false|0|null|undefined)\s*&&/.test(s.slice(j, j + 30))) return true; }
  }
  return false;
};
const soLanVe = (s, chu) => { let n = 0; for (let i = s.indexOf(chu); i >= 0; i = s.indexOf(chu, i + 1)) if (!nhanhChet(s, i)) n++; return n; };

// ── chữ mong đợi (phiếu A1 + bảng A3) ──
const TIEU_DE = 'Mô tả hiển thị trên web';
const DONG_NHO = 'Khách xem ở trang món trên web / App Tứ Quý Đường (tuquyduong.com).';
const WEB_QUAY = 'Hiện trên web + thẻ ⓘ ở quầy';
const GOI_Y = { mo_ta: WEB_QUAY, thanh_phan: WEB_QUAY, cong_dung: WEB_QUAY, nhu_cau: 'Khách lọc món theo nhu cầu trên web + thẻ ⓘ ở quầy', the_chat: WEB_QUAY,
  gioi_thieu: 'Chỉ trên web — đoạn giới thiệu, giữ xuống dòng', youtube: 'Chỉ trên web — nút xem video' };
// [file, chữ mới phải có (số lần), chữ cũ phải hết]
const BANG = [
  ['pages/Kho/ThongTinKhach.jsx', 'Lưu món trước — rồi mở lại món để nhập mô tả hiển thị trên web.', 1, 'video cho App.'],
  ['pages/Kho/ThongTinKhach.jsx', "baoLoiTu('tải mô tả hiển thị trên web', e)", 1, "baoLoiTu('tải thông tin cho khách', e)"],
  ['pages/CaiDat/NhomGiaBan.jsx', 'Mô tả hiển thị trên web sửa ở Kho › Thiết lập › Món & công thức › &lt;món&gt;.', 1, 'Thông tin cho khách sửa ở'],
  ['pages/Kho/ToppingMon.jsx', '>Ghi chú nhanh — nút chọn khi gọi món (quầy và App)</h3>', 1, '>Ghi chú nhanh</h3>'],
  ['pages/Kho/SanPham.jsx', '<span className="kho-nho">Ảnh hiện ở quầy và trên App</span>', 2, null],
  ['pages/CaiDat/NhuCau.jsx', '>Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy</div>', 1, '>Gắn nhu cầu cho món</div>'],
  ['pages/CaiDat/ChuongTrinh.jsx', '/> Chương trình đặc biệt — hiển thị trên App</div>', 1, '/> Chương trình</div>'],
  ['pages/Settings.jsx', 'Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. Chỉnh xong bấm Lưu là áp dụng ngay.', 1, 'không nằm trong code'],
];
// N8 dò theo FILE: các file này (và màn chứa chúng: DanhSachMon, AppKhachHang) vốn gọi "App" → chữ mới gọi "App", không có "web".
// Trang sửa món (SanPham) CỐ Ý có cả hai cách gọi: khối ThongTinKhach chủ quán đặt tên "trên web", dòng nhỏ của khối nối "web / App Tứ Quý Đường" (soát lần 3).
const MOT_CACH_GOI = ['pages/Kho/ToppingMon.jsx', 'pages/Kho/SanPham.jsx', 'pages/CaiDat/ToppingToiDa.jsx', 'pages/CaiDat/NhuCau.jsx', 'pages/CaiDat/ChuongTrinh.jsx'];
// soát lần 3: N7a dùng danh sách TRẮNG — trong client/src CHỈ các file của việc này được khác gốc (mọi màn bản mẫu đã chốt + thành phần dùng chung
// của chúng nằm ngoài danh sách nên tự được canh; danh sách đen liệt kê tay đã sót 3 lần). N7b: đoạn thẻ ⓘ NutThongTin trong file dùng chung ThongTinMon.jsx.
const CHO_DOI = ['components/ThongTinMon.jsx', 'pages/CaiDat/ChuongTrinh.jsx', 'pages/CaiDat/NhomGiaBan.jsx', 'pages/CaiDat/NhuCau.jsx', 'pages/CaiDat/ToppingToiDa.jsx',
  'pages/Kho/KhoiCachPha.jsx', 'pages/Kho/SanPham.jsx', 'pages/Kho/ThongTinKhach.jsx', 'pages/Kho/ToppingMon.jsx', 'pages/Settings.jsx'].map((f) => 'client/src/' + f);

// ── khuôn chayMan (thu_THONGTINMON1.js) ──
async function chayMan(tep, tenXuat = 'default', voThem = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__TT = { R };
  const g = 'const g = (ten) => (...a) => { globalThis.__TT.goi.push([ten, ...a]); return globalThis.__TT.tra(ten, ...a); };';
  const vo = { 'utils/api': `${g} export const api = {}; export const nhuCauApi = new Proxy({}, { get: (_, t) => g('nhuCau.' + String(t)) });
      export const productsApi = new Proxy({}, { get: (_, t) => g(String(t)) });`,
    'thongBaoKho.js': 'export const baoXong = () => {}; export const baoLoiTu = (t) => globalThis.__TT.bao.push(t); export const baoLoi = () => {};',
    'react-dom': 'export const createPortal = (x) => x;', react: 'module.exports = globalThis.__TT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__TT.R;', ...voThem };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { ${tenXuat} as default } from ${js(tep)};`, resolveDir: GOC, loader: 'js' },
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
  const chu = (e) => { const ra = []; const d = (x) => { if (typeof x === 'string' || typeof x === 'number') ra.push(String(x)); else if (Array.isArray(x)) x.forEach(d); else if (x && x.props) d(x.props.children); }; d(e); return ra.join(''); };
  return async (props, tra) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__TT, { goi: [], bao: [], tra });
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); await cho();
    return { tim: (f) => duyet(ve(), f), chu, bam: async (e) => { await e.props.onClick({ target: {} }); await cho(); } };
  };
}

(async () => {
  console.log('\nA1 · khối trang món Kho (Kho/ThongTinKhach.jsx)');
  const K = await chayMan(path.join(CLIENT, 'pages', 'Kho', 'ThongTinKhach.jsx'), 'default', { '/components/ThongTinMon': 'export function FormThongTinMon() { return null; }' });
  const dongNho = (M) => M.tim((e) => typeof e.type === 'string' && e.props.children === DONG_NHO);
  const moi = await K({ sp: null, duocSua: true }, async () => ({}));
  const h = moi.tim((e) => /^h\d$/.test(e.type));
  k('N1a món chưa lưu: tiêu đề khối đúng bằng "' + TIEU_DE + '"', h.length === 1 && moi.chu(h[0]) === TIEU_DE, js(h.map(moi.chu)));
  k('N1b món chưa lưu: có dòng nhỏ "' + DONG_NHO + '"', dongNho(moi).length === 1, '');
  const M = await K({ sp: { id: 7, name: 'Trà gừng' }, duocSua: true }, async () => ({ nhu_cau: [], the_chat: [] }));
  const nut = M.tim((e) => e.type === 'button');
  k('N2a món đã lưu: nút gập ghi "' + TIEU_DE + ' ▸"', nut.length === 1 && M.chu(nut[0]) === TIEU_DE + ' ▸', js(nut.map(M.chu)));
  k('N2b khối đang GẬP vẫn có dòng nhỏ nói khách xem ở đâu', dongNho(M).length === 1, '');
  if (nut.length === 1) await M.bam(nut[0]);
  k('N2c mở khối: nút đổi sang "' + TIEU_DE + ' ▾", dòng nhỏ còn', M.tim((e) => e.type === 'button' && M.chu(e) === TIEU_DE + ' ▾').length === 1 && dongNho(M).length === 1, '');

  console.log('\nA1 · gợi ý từng ô (components/ThongTinMon.jsx › FormThongTinMon)');
  const F = await chayMan(path.join(CLIENT, 'components', 'ThongTinMon.jsx'), 'FormThongTinMon');
  const mon = { sx_product_type: 'pos', sx_product_id: 7, name: 'Trà gừng', code: 'POS7', nhu_cau: [], the_chat: [] };
  const nc = [{ ma: 'ngu_ngon', ten: 'Ngủ ngon', hien: 1 }, { ma: 'nc_an', ten: 'Đêm', hien: 0 }];
  const Fm = await F({ mon }, async (ten) => (ten === 'nhuCau.doc' ? { nhu_cau: nc } : {}));
  for (const [cot, goiY] of Object.entries(GOI_Y)) {
    const o = Fm.tim((e) => e.props['data-o'] === cot);
    const dong = o.length === 1 ? trong(o[0], (e) => typeof e.type === 'string' && e.props.children === goiY) : [];
    k(`N3 ô ${cot}: có MỘT dòng gợi ý đúng bằng "${goiY}" nằm trong ô`, dong.length === 1, js(o.map(Fm.chu)));
  }
  const an = Fm.tim((e) => e.type === 'button' && e.props['data-ma'] === 'nc_an');
  k('N4 nhu cầu đang ẩn ghi "Đêm (đang ẩn trên web)"', an.length === 1 && Fm.chu(an[0]) === 'Đêm (đang ẩn trên web)', js(an.map(Fm.chu)));

  console.log('\nA2 · dựng thật hai thành phần nhỏ (soát lần 3: dò chuỗi không bắt được nhánh không vẽ)');
  const T = await chayMan(path.join(CLIENT, 'pages', 'CaiDat', 'ToppingToiDa.jsx'), 'default', {
    'utils/api': 'export const api = { get: async () => ({ data: {} }), put: async () => ({}) };',
    '/contexts/AuthContext': 'export const useAuth = () => ({ hasPermission: () => true });' });
  const Tm = await T({}, async () => ({}));
  const tt = Tm.tim((e) => e.props.className === 'card-title');
  k('N9a Topping (bút chì nhóm Topping): MỘT tiêu đề vẽ ra đúng bằng "Topping — số phần tối đa mỗi loại / ly"', tt.length === 1 && Tm.chu(tt[0]) === 'Topping — số phần tối đa mỗi loại / ly', js(tt.map(Tm.chu)));
  const P = await chayMan(path.join(CLIENT, 'pages', 'Kho', 'KhoiCachPha.jsx'), 'default', { './chung': 'export const buocCuaO = (s) => String(s || "").split("\\n").filter(Boolean);' });
  const Pm = await P({ f: { cach_pha: '' }, doi: () => {}, gioiHan: {} }, async () => ({}));
  const cp = Pm.tim((e) => /^h\d$/.test(e.type));
  k('N9b Cách pha (trang món): MỘT tiêu đề vẽ ra đúng bằng "Cách pha — chỉ nhân viên thấy"', cp.length === 1 && Pm.chu(cp[0]) === 'Cách pha — chỉ nhân viên thấy', js(cp.map(Pm.chu)));

  console.log('\nA4 · chữ cũ hết khỏi client/src (trừ chú thích)');
  const tep = [];
  const quet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) quet(p); else if (/\.(jsx?|css)$/.test(f.name)) tep.push(p); } };
  quet(CLIENT);
  const con = (re) => tep.filter((p) => re.test(boChuThich(fs.readFileSync(p, 'utf8')))).map((p) => path.relative(CLIENT, p));
  k('N5a "Thông tin cho khách (App)" không còn ở client/src (ngoài chú thích)', tep.length > 50 && con(/Thông tin cho khách \(App\)/).length === 0, js(con(/Thông tin cho khách \(App\)/)));
  k('N5b "(ẩn ở App)" không còn ở client/src (ngoài chú thích)', tep.length > 50 && con(/\(ẩn ở App\)/).length === 0, js(con(/\(ẩn ở App\)/)));

  console.log('\nA3 · mỗi chữ mới của bảng nằm ở đúng file, chữ cũ đã hết');
  for (const [f, moiChu, n, cu] of BANG) {
    const s = boChuThich(doc(f));   // soát lần 1: chữ nằm trong chú thích không tính; soát lần 2: chữ trong nhánh chết không tính
    const so = soLanVe(s, moiChu);
    k(`N6 ${f}: "${moiChu.slice(0, 60)}" ×${n}${cu ? ', hết "' + cu.slice(0, 40) + '"' : ''}`, so === n && (!cu || !s.includes(cu)), `có ${so} lần${cu && s.includes(cu) ? ', chữ cũ còn' : ''}`);
  }

  for (const f of MOT_CACH_GOI) {
    const con = (boChuThich(doc(f)).match(/[^\n]*\bweb\b[^\n]*/gi) || []).map((x) => x.trim().slice(0, 70));
    k(`N8 ${f}: màn gọi "App" thì không có chữ "web" (một màn một cách gọi)`, doc(f).length > 0 && con.length === 0, js(con));
  }

  console.log('\nA4 · không đụng màn bản mẫu đã chốt (danh sách TRẮNG: chỉ file của việc được khác gốc)');
  const git = (...a) => spawnSync('git', a, { cwd: GOC, encoding: 'utf8' });
  // Phép chỉ có nghĩa trong lúc làm việc này, trên máy việc: nhánh viec/NHAN-RO-1 (npm test / cong.js chay tại chỗ). Cổng PR trên GitHub
  // KHÔNG chạy N7: checkout HEAD tách rời và tu_chay/cong.js:23 bỏ mọi biến GITHUB_* (soát lần 4). Trên nhánh việc mà thiếu lịch sử → ĐỎ;
  // ngoài nhánh (đã gộp, việc khác, cây không .git) → bỏ qua, nói rõ. Cờ argv --nhanh-viec: CHỈ dot_bien.py dùng, để thử chế độ "trên nhánh".
  const nhanhViec = process.argv.includes('--nhanh-viec') || (git('branch', '--show-current').stdout || '').trim() === 'viec/NHAN-RO-1';
  // tìm commit theo DÒNG TIÊU ĐỀ, mã việc có ranh giới sau — "NHAN-RO-1b" không phải việc này (soát lần 2)
  const tieuDe = (git('log', '--format=%H %s', 'HEAD').stdout || '').split('\n').map((l) => [l.slice(0, 40), l.slice(41)]);
  const phieu = tieuDe.filter(([, t]) => /^PHIEU: NHAN-RO-1([^A-Za-z0-9._-]|$)/.test(t)).map(([h]) => h).pop() || '';   // log mới → cũ: pop = đầu tiên
  const A = phieu ? phieu + '^' : '';
  let doi = [], loi = '';
  if (!nhanhViec) console.log('  · bỏ qua N7a, N7b: không ở nhánh viec/NHAN-RO-1 (đã gộp / việc khác / cây không .git) — phép chỉ canh lúc làm việc này');
  else if (!A) loi = 'trên nhánh việc mà không thấy commit "PHIEU: NHAN-RO-1" — kho nông? git fetch --unshallow origin viec/NHAN-RO-1';
  else {
    const goc = new Map((git('ls-tree', '-r', A, '--', 'client/src').stdout || '').split('\n').filter(Boolean).map((l) => { const [dau, ten] = l.split('\t'); return [ten, dau.split(' ')[2]]; }));
    const nay = [];
    const gom = (p) => { if (fs.statSync(p).isDirectory()) fs.readdirSync(p).forEach((x) => gom(path.join(p, x))); else nay.push(p); };
    gom(CLIENT);
    const bam = (git('hash-object', ...nay).stdout || '').split('\n');
    const ten = nay.map((p) => 'client/src/' + path.relative(CLIENT, p).split(path.sep).join('/'));
    doi = [...ten.filter((t, i) => goc.get(t) !== bam[i]), ...[...goc.keys()].filter((t) => !ten.includes(t))].filter((t) => !CHO_DOI.includes(t));
    doi.push(...(git('diff', '--name-only', A, '--', 'ban_mau_pos/').stdout || '').split('\n').filter(Boolean));
    if (goc.size < 100) loi = `gốc chỉ có ${goc.size} file client/src — đọc sai cây`;
  }
  const bo = nhanhViec ? '' : ' — BỎ QUA';
  k(`N7a trong client/src + ban_mau_pos chỉ ${CHO_DOI.length} file của việc khác gốc (mọi màn đã chốt + thành phần của chúng giữ nguyên)${bo}`, !nhanhViec || (!loi && doi.length === 0), loi || js(doi));
  // soát lần 4: cắt từ dòng import ĐẦU TIÊN (gồm import + hàm phụ `dung` mà thẻ ⓘ dùng) tới `const nutChon` — không cắt theo mốc tên gần nhất
  const doan = (s) => { const i = s.indexOf('\nimport '); const j = s.indexOf('const nutChon'); return i > 0 && j > i ? s.slice(i, j) : null; };
  const nutGoc = A ? doan(git('show', `${A}:client/src/components/ThongTinMon.jsx`).stdout || '') : null;
  k(`N7b thẻ ⓘ NutThongTin (màn Bán hàng, file dùng chung ThongTinMon.jsx) y hệt gốc${bo}`, !nhanhViec || (!!nutGoc && nutGoc === doan(doc('components/ThongTinMon.jsx'))), nutGoc ? 'đoạn NutThongTin đã khác gốc' : 'không đọc được bản gốc');

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.log(`  ✗ BÀI SẬP: ${e.stack || e.message}`); console.log(`\nTỔNG: ${dat} đạt · ${hong + 1} hỏng`); process.exit(2); });

function trong(cha, f, ra = []) {   // mọi phần tử con cháu của `cha` (cùng một lần vẽ) thoả f
  const d = (x) => { if (Array.isArray(x)) x.forEach(d); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); d(x.props.children); } };
  d(cha.props.children);
  return ra;
}
