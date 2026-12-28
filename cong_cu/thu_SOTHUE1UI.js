#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THUE-MAU-1 (màn) — Gõ vào eTax · Sổ doanh thu · Loại hình: hiện đúng số máy chủ trả, dấu "đã gõ" theo số, so tổng, PIN, tìm ngày, in / lưu, luật theo năm.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:   node cong_cu/thu_SOTHUE1UI.js      (không máy chủ, không CSDL, không trình duyệt)
 *  Thành phần THẬT dựng bằng esbuild; React = bộ hook tối giản (khuôn thu_DONVI1cUI.js) → bấm / gõ thật. Máy chủ là đồ giả.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 700) : ''}`); } };
const muc = (t) => console.log(`\n${t}`);
const js = (x) => JSON.stringify(x);
const bang = (ten, a, b) => k(ten, js(a) === js(b), `${js(a)} ≠ ${js(b)}`);
process.on('unhandledRejection', (e) => k('Z không lỗi nào rơi ra ngoài màn', false, e?.message));
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, String(e?.stack || e).split('\n').slice(0, 2).join(' ')); } };
const nghi = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0)); };

const G = globalThis.__DV1C = { user: { role: 'owner', username: 'chu' }, quyen: () => true, api: {}, bao: [], tham: '' };
let o = new Map(), duong = '', i = 0, hen = [];
const khe = (dau) => { const kh = `${duong}#${i++}`; if (!o.has(kh)) o.set(kh, dau()); return o.get(kh); };
G.R = {
  Fragment: '', jsx: (type, p, key) => ({ type, p: p || {}, key }),
  useState(d) { const s = khe(() => ({ v: typeof d === 'function' ? d() : d })); s.dat = s.dat || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.dat]; },
  useEffect(viec, deps) { const s = khe(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, j) => !Object.is(x, s.deps[j]))) { s.deps = deps; hen.push(() => { s.go?.(); s.go = viec(); }); } },
  useRef: (d) => khe(() => ({ current: d })), useMemo: (f) => f(), useCallback: (f) => f, createContext: () => ({}), useContext: () => ({}),
};
G.R.jsxs = G.R.jsx;
const TEN_API = [...fs.readFileSync(path.join(SRC, 'utils', 'api.js'), 'utf8').matchAll(/export (?:const|function|async function|class) (\w+)/g)].map((m) => m[1]);
const API_GIA = `for (const t of ${js(TEN_API)}) Object.defineProperty(exports, t, { enumerable: true, get: () => globalThis.__DV1C.api[t] });`;
const VO = {
  react: 'module.exports = globalThis.__DV1C.R;', 'react/jsx-runtime': 'module.exports = globalThis.__DV1C.R;',
  'react-dom': 'module.exports = { createPortal: (x) => x };',
  'lucide-react': 'module.exports = new Proxy({}, { get: () => () => null });',
  'react-router-dom': `module.exports = { useNavigate: () => () => {}, useLocation: () => ({ pathname: '/reports' }), useSearchParams: () => [new URLSearchParams(globalThis.__DV1C.tham), () => {}], Link: (p) => ({ type: 'a', p }) };`,
  '/AuthContext': 'module.exports = { useAuth: () => ({ user: globalThis.__DV1C.user, hasPermission: (q) => globalThis.__DV1C.quyen(q) }) };',
  './api': API_GIA, '/utils/api': API_GIA,
  '/thongBaoKho.js': 'const b = (l) => (...a) => globalThis.__DV1C.bao.push([l, ...a.map((x) => x?.message || x)]); module.exports = { baoXong: b("xong"), baoLoi: b("loi"), baoLoiTu: b("loi"), lyDoLoi: (e) => e.message };',
};
function dung(noiDung) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const khop = (q) => Object.keys(VO).find((x) => x === q || (x.startsWith('/') && q.endsWith(x)));
  return esbuild.build({ stdin: { contents: noiDung, resolveDir: SRC, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', define: { 'import.meta.env': '{}' },
    loader: { '.png': 'text', '.css': 'empty' },
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: VO[a.path], loader: 'js' }));
    } }] }).then((kq) => { const m = { exports: {} }; new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require); return m.exports; });
}
const mo = (e, d) => {
  if (Array.isArray(e)) return e.flatMap((x, j) => mo(x, `${d}/${x?.key ?? j}`));
  if (e == null || typeof e === 'boolean') return [];
  if (typeof e !== 'object') return [String(e)];
  if (e.type == null) return [];
  if (typeof e.type === 'function') { duong = `${d}/${e.type.name}:${e.key ?? ''}`; i = 0; const d2 = duong; return mo(e.type(e.p), d2); }
  return e.type === '' ? mo(e.p.children, `${d}/f`) : [{ the: e.type, p: e.p, con: mo(e.p.children, `${d}/${e.key ?? ''}`) }];
};
const phang = (ds) => ds.flatMap((n) => (n.the ? [n, ...phang(n.con)] : []));
const chuCua = (n) => (n.the ? n.con.map(chuCua).join('') : n);
const gon = (s) => s.replace(/\s+/g, ' ').trim();
function moMan(TP, p = {}) {
  o = new Map(); hen = [];
  const ve = () => mo(G.R.jsx(TP, p), '');
  const on = async () => { for (let v = 0; v < 6; v++) { ve(); const h = hen; hen = []; h.forEach((f) => f()); await nghi(); } };
  const cac = (loc) => phang(ve()).filter(loc);
  const o1 = (nhan) => { const n = cac((x) => ['input', 'select'].includes(x.the) && (x.p['aria-label'] === nhan || x.p.placeholder === nhan)); if (n.length !== 1) throw new Error(`ô "${nhan}": thấy ${n.length}`); return n[0]; };
  return { on, cac, o: o1, chu: () => gon(ve().map(chuCua).join(' ')),
    nut: () => cac((n) => n.the === 'button').map((n) => gon(chuCua(n))),
    async bam(ten) { const n = cac((x) => x.the === 'button' && gon(chuCua(x)) === ten)[0]; if (!n) throw new Error(`không thấy nút "${ten}" — có: ${js(this.nut())}`); if (n.p.disabled) throw new Error(`nút "${ten}" đang khoá`); n.p.onClick({}); await on(); },
    async go(nhan, v) { o1(nhan).p.onChange({ target: { value: v } }); await on(); } };
}

const DateGoc = Date;
const datGio = (luc) => { const lech = DateGoc.parse(`${luc}+07:00`) - DateGoc.now(); global.Date = class extends DateGoc { constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); } static now() { return DateGoc.now() + lech; } }; };

async function main() {
  const kho = new Map();
  global.localStorage = { getItem: (x) => (kho.has(x) ? kho.get(x) : null), setItem: (x, v) => kho.set(x, String(v)), removeItem: (x) => kho.delete(x) };
  global.document = { documentElement: { dataset: {} }, addEventListener() {}, removeEventListener() {}, body: {}, head: { appendChild() {} }, createElement: () => ({ remove() {} }) };
  let daIn = 0;
  global.window = { print: () => { daIn++; }, addEventListener() {}, removeEventListener() {}, location: {}, innerWidth: 390, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
  const bangGiay = []; Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: async (x) => { bangGiay.push(x); } } } });
  global.setInterval = () => 1; global.clearInterval = () => {};
  datGio('2027-01-05T09:00:00');

  const ET = [{ san: 0, nghe: 'n4', tien: 76000000, ten: '(4) Sản xuất', goi: 'Đồ uống, món làm tại quán' }, { san: 0, nghe: 'n1', tien: 4000000, ten: '(1) Phân phối', goi: 'Hàng mua về bán lại' }, { san: 1, nghe: 'n4', tien: 20000000, ten: '(4) Sản xuất', goi: 'Đồ uống, món làm tại quán' }];
  const so = (thang, tong, them = {}) => ({ thang, trang_thai: 'chot', tong, ma: 'AB12-CD34', chot_luc: '2027-01-01T00:05:01', ...them });
  const NAM = (them = {}) => ({ nam: 2026, ho: { id: 2, ten: 'Sami 15', ma_so_thue: '', da_tat: false }, ho_da_tat: [], thang: [so('2026-11', 60000000), so('2026-12', 40000000)], tong: 100000000, tong_so: 100000000, etax: ET, moc: 1000000000, phan_tram: 10, vuot: false, nop_duoc: true, han_nop: '2027-02-01', den: '2026-12-31', con_no: null, nop: null, ...them });
  const NAY = NAM({ nam: 2027, thang: [so('2027-01', 5000000, { trang_thai: 'mo', ma: null, chot_luc: null })], tong: 5000000, tong_so: 5000000, etax: [{ ...ET[0], tien: 5000000 }], phan_tram: 0.5, nop_duoc: false, han_nop: '2028-01-31', den: '2027-01-05', con_no: { nam: 2026, han_nop: '2027-02-01' } });
  const SO12 = { ...so('2026-12', 40000000), ho: { ten: 'HỘ KINH DOANH SAMI 15', dia_chi: '', ma_so_thue: '' }, dong: [{ ngay: '15/12/2026', dien_giai: 'Bán hàng trong ngày, 30 đơn', tien: 40050000 }, { ngay: '', dien_giai: 'Điều chỉnh tháng 11/2026 (đơn đổi sau khi chốt sổ)', tien: -50000 }], chan: 'Sổ chốt 01/01/2027 · Mã đối chiếu AB12-CD34 · Trang 1/1', ten_tep: 'SoDoanhThu_Sami15_2026-12', mau: { so: 'Mẫu số S1a-HKD', kem_theo: '(Kèm theo…)', ten: 'SỔ DOANH THU' } };
  const L26 = { tu_nam: 2026, moc: 1000000000, tu_dat: false, nghe: [{ ma: 'n4', ten: '(4)', goi: 'Đồ uống, món làm tại quán', gtgt: 300, tncn: 150 }, { ma: 'n1', ten: '(1)', goi: 'Hàng mua về bán lại', gtgt: 100, tncn: 50 }] };
  const LH = (dat_ = { quan: null, nhom: {}, mon: {} }, luat = [L26]) => ({ ho: { id: 2, ten: 'Sami 15' }, dat: dat_, quan: 'n4', luat, nhom: [{ ma: 'tra', ten: 'Trà' }, { ma: 'mv', ten: 'Mang về' }], mon: [{ id: 7, ten: 'Trà cúc', nhom: 'tra', nghe: 'n4' }, { id: 8, ten: 'Bình nước', nhom: 'mv', nghe: dat_.mon[8] || 'n4' }] });
  const M = await dung("export { default as Thue } from './pages/Thue/Thue.jsx'; export * as C from './pages/Thue/chung.js';").catch(() => ({}));
  const gui = []; let tra, luatNay = [L26];
  const dungMan = async (d = NAM(), them = {}) => {
    gui.length = 0; G.bao = []; tra = d;
    G.api = { api: { get: async () => ({}), post: async () => ({ nhieu_ho: true, dang_ban: { ho: 2, ten: 'Sami 15', tong: 'do_son' } }) },
      thueApi: { nam: async (n, h) => { gui.push(['nam', n, h]); return typeof tra === 'function' ? tra(n, h) : tra; }, so: async (t, h) => { gui.push(['so', t, h]); return { ...SO12, thang: t }; }, taiSo: async (...a) => { gui.push(['tai', ...a]); }, loaiHinh: async (...a) => { gui.push(['lh', ...a]); return LH(undefined, luatNay); },
        datLoaiHinh: async (x) => { gui.push(['dat', x]); return LH({ quan: null, nhom: {}, mon: { 8: 'n1' } }); }, datLuat: async (x) => { gui.push(['luat', x]); luatNay = [L26, { ...L26, tu_nam: 2027, tu_dat: true }]; }, boLuat: async (...a) => { gui.push(['bo_luat', ...a]); luatNay = [L26]; },
        nop: async (x) => { gui.push(['nop', x]); return NAM({ nop: { ngay_nop: '2027-01-05' }, nop_duoc: false }); }, boNop: async (...a) => { gui.push(['bo_nop', ...a]); return NAM(); }, ...them } };
    const m = moMan(M.Thue); await m.on();
    m.tich = async (n) => { const x = m.cac((y) => y.the === 'input' && y.p.type === 'checkbox')[n]; x.p.onChange({ target: { checked: !x.p.checked } }); await m.on(); };
    m.nutO = (nhan) => m.cac((x) => x.the === 'button' && (x.p['aria-label'] === nhan || gon(chuCua(x)) === nhan))[0];
    m.pin = async (v) => { await m.go('PIN chủ quán', v); m.cac((x) => x.the === 'form' && x.p.className === 'hoi-pin')[0].p.onSubmit({ preventDefault() {} }); await m.on(); await m.on(); };
    return m;
  };

  muc('[H] hàm đọc chữ gõ');
  await chay('H', async () => {
    const C = M.C;
    bang('H1 ô tìm: 15/10 · 15-10 · tháng 9 · 9 · trống · 13 · chữ lạ', ['15/10', '15-10', 'Tháng 9', '9', ' ', '13', 'abc'].map(C.docTim), [{ ngay: 15, thang: 10 }, { ngay: 15, thang: 10 }, { ngay: null, thang: 9 }, { ngay: null, thang: 9 }, null, { loi: 'Tháng từ 1 tới 12.' }, { loi: 'Gõ như 15/10 hoặc tháng 9.' }]);
    bang('H2 tỷ lệ: 1,5 · 1.5 · 3 · 0,25 · 100 · 100,01 · -1 · 1,555 · trống', ['1,5', '1.5', '3', '0,25', '100', '100,01', '-1', '1,555', ''].map(C.docPt), [150, 150, 300, 25, 10000, null, null, null, null]);
    bang('H3 tỷ lệ hiện ra rồi đọc lại y nguyên', [0, 5, 50, 150, 300, 10000].map((v) => C.docPt(C.chuPt(v))), [0, 5, 50, 150, 300, 10000]);
    bang('H4 câu mốc: 79,9 → dưới · 80 → sắp tới · vượt', [{ phan_tram: 79.9 }, { phan_tram: 80 }, { phan_tram: 100.1, vuot: true }].map((d) => C.cauMoc(d).split(':')[0]), ['Dưới mốc', 'Sắp tới mốc', 'Đã vượt mốc']);
  });

  muc('[E] gõ vào eTax');
  await chay('E', async () => {
    let m = await dungMan(NAY);
    k('E1 mở ra xem năm nay; tên hộ, tổng, phần trăm mốc', gui[0][1] === 2027 && m.chu().includes('HỘ KINH DOANH SAMI 15') && m.chu().includes('5.000.000đ') && m.chu().includes('0,5% của mốc 1.000.000.000đ'), m.chu().slice(0, 300));
    k('E2 năm chưa hết: nói rõ tạm tính tới ngày nào, nút nộp khoá', m.chu().includes('Chưa nộp được, năm 2027 chưa hết') && m.chu().includes('tạm tính tới 05/01/2027') && m.nutO('Đánh dấu đã nộp').p.disabled === true);
    tra = (n) => (n === 2026 ? NAM() : NAY); await m.bam('Mở năm 2026');
    k('E3 năm trước chưa nộp: nhắc kèm hạn, bấm là mở đúng năm đó', gui.at(-1)[1] === 2026 && m.chu().includes('Nộp tờ khai năm 2026: hạn 01/02/2027'), js(gui));
    k('E4 mỗi số một dòng: tiền, nơi bán, loại hình, nhóm nghề', ['76.000.000', '4.000.000', '20.000.000', 'Grab, Shopee', 'tại quán, App, web', 'Trên nền tảng thương mại điện tử', '(1) Phân phối'].every((x) => m.chu().includes(x)));
    await m.nutO('Chép 76.000.000').p.onClick(); bang('E5 chép ra số trần, không dấu chấm', bangGiay.at(-1), '76000000');
    const vs = () => m.nutO('Đánh dấu đã nộp').p.disabled;
    await m.go('Tổng trên eTax', '100.000.000'); const a = vs(); await m.tich(0); await m.tich(1); const b = vs(); await m.tich(2);
    k('E6 nút nộp chỉ mở khi đánh dấu ĐỦ các số và tổng khớp', a && b && !vs() && m.chu().includes('Khớp. Bấm Nộp tờ khai'), js([a, b, vs()]));
    await m.go('Tổng trên eTax', '99.999.999'); k('E7 lệch 1 đồng: báo lệch 1đ, khoá nút', vs() && m.chu().includes('Lệch 1đ')); await m.go('Tổng trên eTax', '100000000');
    m = await dungMan(NAM()); k('E8 rời màn quay lại: dấu còn trên máy này', m.cac((x) => x.p.type === 'checkbox').every((x) => x.p.checked));
    m = await dungMan(NAM({ etax: [{ ...ET[0], tien: 75000000 }, ET[1], { ...ET[2], tien: 21000000 }] })); bang('E9 số đổi thì dấu của đúng số đó tự mất', m.cac((x) => x.p.type === 'checkbox').map((x) => x.p.checked), [false, true, false]);
    await m.go('Tổng trên eTax', '100000000'); k('E9b số đã đổi mà chưa đánh dấu lại → chưa cho đánh dấu nộp dù tổng khớp', vs());
    m = await dungMan(NAM({ ho: { id: 1, ten: 'Tứ Quý Đường', da_tat: false } })); k('E10 dấu của hộ này không dính sang hộ kia', m.cac((x) => x.p.type === 'checkbox').every((x) => !x.p.checked));
    m = await dungMan(NAM()); await m.go('Tổng trên eTax', '100000000'); await m.bam('Đánh dấu đã nộp'); const chuaGui = !gui.some((x) => x[0] === 'nop'); await m.pin('2468');
    k('E11 đánh dấu nộp: hỏi PIN trước, gửi đúng năm, tổng, ngày; xong hiện "Đã nộp ngày"', chuaGui && js(gui.find((x) => x[0] === 'nop')) === js(['nop', { ho: 2, nam: 2026, tong: 100000000, ngay_nop: '2027-01-05', pin: '2468' }]) && m.chu().includes('Đã nộp ngày 05/01/2027'), js(gui));
    await m.bam('Bấm nhầm, bỏ đánh dấu'); await m.pin('2468'); bang('E12 bỏ đánh dấu cũng qua PIN', gui.at(-1), ['bo_nop', 2026, '2468', 2]);
    G.user = { role: 'manager', username: 'ql' }; m = await dungMan(NAM()); const ql = m.nutO('Đánh dấu đã nộp'); G.user = { role: 'owner', username: 'chu' };
    k('E13 quản lý xem được số nhưng không có nút nộp', !ql && m.chu().includes('76.000.000'));
    m = await dungMan(NAM({ vuot: true, phan_tram: 110 })); k('E14 vượt mốc: không chỉ đường nộp tờ khai dưới mốc', m.chu().includes('Đã vượt mốc') && !m.chu().includes('01/TKN-CNKD'));
    m = await dungMan(NAM({ etax: [ET[0], { ...ET[2], tien: -5000 }] })); k('E16 có số âm: dặn hỏi kế toán, không để người gõ số âm', m.chu().includes('Có số âm'));
    tra = null; m = await dungMan((n, h) => (h === 3 ? NAM({ ho: { id: 3, ten: 'Hộ Cũ', da_tat: true } }) : NAM({ ho_da_tat: [{ id: 3, ten: 'Hộ Cũ' }] }))); await m.bam('Xem hộ đã tắt: Hộ Cũ'); const cu1 = m.chu().includes('HỘ KINH DOANH HỘ CŨ') && gui.at(-1)[2] === 3; await m.bam('Về hộ đang bán');
    k('E17 hộ đã tắt: bấm xem được, có lối về hộ đang bán', cu1 && m.chu().includes('HỘ KINH DOANH SAMI 15') && !gui.at(-1)[2], js(gui));
    m = await dungMan(NAM(), { nam: async () => { throw new Error('mất mạng'); } }); k('E15 tải hỏng: nói lý do, có nút Tải lại', m.chu().includes('mất mạng') && m.nut().includes('Tải lại'));
  });

  muc('[S] sổ doanh thu');
  await chay('S', async () => {
    const m = await dungMan(NAM()); await m.bam('Sổ doanh thu');
    const ds = m.cac((x) => x.the === 'button' && x.p.className === 'thue-dong').map((x) => gon(chuCua(x)));
    bang('S1 tháng mới nhất trên cùng, có ngày chốt', ds, ['Tháng 12/2026Đã chốt 01/01/202740.000.000đ', 'Tháng 11/2026Đã chốt 01/01/202760.000.000đ']);
    const tim = async (v) => { await m.go('Tìm ngày hoặc tháng', v); m.cac((x) => x.the === 'form')[0].p.onSubmit({ preventDefault() {} }); await m.on(); };
    await tim('3/3'); const l1 = m.chu(); await tim('15/12');
    k('S2 tìm 3/3 → chưa có sổ tháng 3; tìm 15/12 → mở tháng 12, tô đúng ngày 15', l1.includes('Chưa có sổ tháng 3/2026') && gui.at(-1)[1] === '2026-12' && m.cac((x) => x.p.className === 'thue-ngay tim').length === 1 && gon(chuCua(m.cac((x) => x.p.className === 'thue-ngay tim')[0])).startsWith('15/12'), m.chu().slice(0, 400));
    k('S3 từng ngày + dòng điều chỉnh, số âm có dấu trừ, mã đối chiếu', m.chu().includes('−50.000') && m.chu().includes('Điều chỉnh tháng 11/2026') && m.chu().includes('mã AB12-CD34'));
    await m.bam('Lưu PDF'); await m.bam('Excel'); bang('S4 lưu PDF / Excel: đúng tháng, đúng tên tệp', gui.slice(-2), [['tai', '2026-12', 'pdf', 'SoDoanhThu_Sami15_2026-12', 2], ['tai', '2026-12', 'excel', 'SoDoanhThu_Sami15_2026-12', 2]]);
    await m.bam('Xem tờ A4'); const to = m.cac((x) => x.p.className === 'to-a4');
    k('S5 xem tờ A4: đủ mẫu số, tên hộ, các dòng, tổng, chỗ ký, chân tờ; ô trống để chấm', to.length === 1 && ['Mẫu số S1a-HKD', 'HỘ KINH DOANH SAMI 15', 'Tháng 12/2026', '40.050.000', '−50.000', 'Tổng cộng', '40.000.000', 'NGƯỜI ĐẠI DIỆN', 'AB12-CD34', '....'].every((x) => chuCua(to[0]).includes(x)), to[0] && chuCua(to[0]));
    await m.bam('In A4'); k('S6 In A4: dựng một tờ riêng để in rồi mở hộp in đúng một lần', daIn === 1 && m.cac((x) => x.p.className === 'to-a4-in').length === 1, daIn);
    await m.nutO('Tháng trước').p.onClick(); await m.on(); bang('S7 nút lùi tháng tải đúng tháng 11; tháng đầu thì khoá nút lùi', [gui.at(-1), m.nutO('Tháng trước').p.disabled], [['so', '2026-11', 2], true]);
    await m.bam('Tất cả các tháng'); k('S8 về lại danh sách tháng, tổng cả năm', m.chu().includes('Cả năm 2026') && m.chu().includes('100.000.000đ'));
  });

  muc('[L] loại hình');
  await chay('L', async () => {
    let m = await dungMan(NAM()); await m.bam('Loại hình');
    k('L1 mặc định: cả quán là đồ uống, món làm tại quán; mọi nhóm theo quán', m.o('Loại hình chính của quán').p.value === 'n4' && m.chu().includes('Chưa có, tất cả theo quán.') && (m.chu().match(/· theo quán/g) || []).length === 2, m.chu().slice(0, 500));
    await m.go('Loại hình Bình nước', 'n1'); const chua = !gui.some((x) => x[0] === 'dat'); await m.pin('2468');
    k('L2 đổi một món: hỏi PIN rồi mới gửi; xong hiện 1 món khác quán và tải lại số eTax', chua && js(gui.find((x) => x[0] === 'dat')) === js(['dat', { loai: 'mon', khoa: '8', nghe: 'n1', ho: 2, nam: 2026, pin: '2468' }]) && m.chu().includes('Đang có 1 món tính khác quán') && gui.at(-1)[0] === 'nam', js(gui));
    await m.go('Loại hình Bình nước', ''); await m.pin('2468'); bang('L3 chọn lại "Theo nhóm" → gửi bỏ đặt riêng', gui.filter((x) => x[0] === 'dat').at(-1)[1].nghe, null);
    await m.bam('Luật đổi thì thêm mức mới'); await m.go('Áp dụng từ năm', '2025'); await m.bam('Lưu'); const l1 = m.chu().includes('Năm phải từ 2026'); await m.go('Áp dụng từ năm', '2027'); await m.go('Mốc mới', '1200000000');
    await m.bam('Thêm loại hình'); await m.bam('Lưu'); const l2 = m.chu().includes('Còn ô trống'); await m.go('Tên loại hình 3', 'Cho thuê chỗ'); await m.go('GTGT 3', '5'); await m.go('TNCN 3', '0,5'); await m.bam('Lưu'); await m.pin('2468');
    bang('L4 luật mới: năm sai / ô trống báo ngay; đủ thì gửi đúng mốc, tỷ lệ phần vạn, loại hình mới không tự đặt mã', [l1, l2, gui.find((x) => x[0] === 'luat')?.[1]], [true, true, { tu_nam: 2027, moc: 1200000000, nghe: [{ ma: 'n4', ten: '(4)', goi: 'Đồ uống, món làm tại quán', gtgt: 300, tncn: 150 }, { ma: 'n1', ten: '(1)', goi: 'Hàng mua về bán lại', gtgt: 100, tncn: 50 }, { goi: 'Cho thuê chỗ', gtgt: 500, tncn: 50 }], pin: '2468' }]);
    const boDuoc = [!!m.nutO('Bỏ luật từ 2026'), !!m.nutO('Bỏ luật từ 2027')]; await m.nutO('Bỏ luật từ 2027').p.onClick(); await m.on(); await m.pin('2468'); bang('L5 chỉ bỏ được luật tự đặt, qua PIN', [boDuoc, gui.filter((x) => x[0] === 'bo_luat')], [[false, true], [['bo_luat', 2027, '2468']]]);
    m = await dungMan(NAM({ nop: { ngay_nop: '2027-01-05' }, nop_duoc: false })); await m.bam('Loại hình'); k('L6 năm đã nộp: nói rõ đã khoá, đổi chỉ tính năm chưa nộp', m.chu().includes('Năm 2026 đã nộp nên khoá'));
    G.user = { role: 'manager', username: 'ql' }; m = await dungMan(NAM()); await m.bam('Loại hình'); const oKhoa = m.cac((x) => x.the === 'select' && /^Loại hình/.test(x.p['aria-label'])), coNut = m.nut().includes('Luật đổi thì thêm mức mới'); G.user = { role: 'owner', username: 'chu' };
    k('L7 quản lý chỉ xem: mọi ô chọn khoá, không có nút thêm luật', oKhoa.length === 5 && oKhoa.every((x) => x.p.disabled) && !coNut, oKhoa.length);
  });

  console.log(`\nTHUE-MAU-1 (màn): ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
