#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONVI-1c (màn) — số ghi rõ của hộ nào / cả quán, đổi hộ thì màn tự tải lại, ô "Đơn của hộ", đơn chờ của hộ kia có nhãn, tab Thuế, hai nút đếm két.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:   node cong_cu/thu_DONVI1cUI.js      (không máy chủ, không CSDL, không trình duyệt)
 *  Thành phần THẬT dựng bằng esbuild; React = bộ hook tối giản (khuôn thu_DONVI1bUI.js) → bấm / gõ thật. Máy chủ là đồ giả: thử màn gửi gì, hiện gì.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 700) : ''}`); } };
const muc = (t) => console.log(`\n${t}`);
const js = (x) => JSON.stringify(x);
process.on('unhandledRejection', (e) => k('B6r không lỗi nào rơi ra ngoài màn', false, e?.message));
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, String(e?.stack || e).split('\n').slice(0, 2).join(' ')); } };
const cho = () => { let xong, hong_; const p = new Promise((ok, loi) => { xong = ok; hong_ = loi; }); p.catch(() => {}); return { p, xong, hong: () => hong_(new Error('LƯỢT CŨ HỎNG')) }; };   // câu trả lời về lúc mình muốn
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
const HO2 = { id: 2, ten: 'Sami 15' }, HO1 = { id: 1, ten: 'Tứ Quý Đường' };
const TEN2 = 'HỘ KINH DOANH SAMI 15', TEN1 = 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG';

async function main() {
  global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  global.document = { documentElement: { dataset: {} }, addEventListener() {}, removeEventListener() {} };
  global.window = { confirm: () => true, addEventListener() {}, removeEventListener() {}, location: {}, innerWidth: 390, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
  global.setInterval = () => 1; global.clearInterval = () => {};
  const nhip = (r) => ({ post: async () => r });
  const HAI = (h) => ({ nhieu_ho: true, dang_ban: { ho: h.id, ten: h.ten, tong: 'do_son' } });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] đổi hộ → màn số liệu tự tải lại');
  await chay('H', async () => {
    const M = await dung("export * from './components/hoQuay.js';");
    const Dem = () => G.R.jsx('p', { children: String(M.useDoiHo()) });
    G.api = { api: nhip(HAI(HO1)) };
    const m = moMan(Dem); await m.on();
    M.chayNhip(() => {}); await m.on();
    const nh = async (r) => { G.api = { api: nhip(r) }; await M.guiNhip(); await m.on(); return m.chu(); };
    k('H1 lần đầu biết hộ, và mỗi nhịp cùng hộ → KHÔNG tải lại', m.chu() === '0' && await nh(HAI(HO1)) === '0');
    k('H2 máy chủ báo đã sang hộ khác → báo màn đúng một lần', await nh(HAI(HO2)) === '1' && await nh(HAI(HO2)) === '1');
    k('H3 quán một hộ (tắt hộ 2) → không tự tải lại liên tục', await nh({ nhieu_ho: false }) === '1' && await nh({ nhieu_ho: false }) === '1');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q] két: hai nút khi khay đã có một lần đếm');
  await chay('Q', async () => {
    const M = await dung("export { default as KetHo } from './components/KetHo.jsx';");
    const dong = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ', soNguyen = (v) => (/^\s*\d+\s*$/.test(String(v)) ? Number(String(v).trim()) : null);
    const ghi = [];
    const ca = { luc: '2026-12-26T12:05:00', so_dem: 412000, so_theo_so: 412000, chenh: 0, de_lai: 0, nguoi: 'lan', trang_thai: 'khop' };
    const khay = (them) => ({ ho: 2, ten_ho: 'Sami 15', dang_ban: true, trang_thai: 'khop', cac_ca: [ca], lich_su: [{ id: 77, luc: ca.luc, nguoi: 'lan', so_tien: 412000, de_lai: 0 }], so_theo_so: null, sau_dem: null, moc: null, tien_mat: 0, mot_khay: false, ...them });
    const man = async (them) => { ghi.length = 0; G.bao = []; const m = moMan(M.KetHo, { kq: { tu: '2026-12-26', hom_nay: '2026-12-26', ket_ho: [khay(them)] }, KET: { khop: ['khớp'], chua_dem: ['chưa đếm'] }, dong, soNguyen, duocGhi: true, dangGhi: false, ghi: async (t) => { ghi.push(t); return true; } });
      await m.on(); await m.go('Tiền đếm được — Sami 15', '400000'); await m.go('Để lại trong khay — Sami 15', '100000'); return m; };
    let m = await man();
    k('Q1 đã đếm lần trước → đúng hai nút "Sửa số vừa đếm" và "Đếm lần mới", không nút "Lưu số két"', js(m.nut()) === js(['Sửa số vừa đếm', 'Đếm lần mới']), js(m.nut()));
    k('Q2 có câu nói rõ mỗi nút dùng khi nào, kèm giờ lần đếm trước', m.chu().includes('12:05') && /gõ nhầm/.test(m.chu()) && /đếm lại tiền trong khay/.test(m.chu()), m.chu());
    await m.bam('Sửa số vừa đếm');
    k('Q3 "Sửa số vừa đếm" → gửi lan_dem = sua kèm id lần đang sửa', js(ghi) === js([{ loai: 'ket', ky: '2026-12-26', khay: 2, so_tien: 400000, de_lai: 100000, lan_dem: 'sua', sua_lan: 77 }]), js(ghi));
    m = await man(); await m.bam('Đếm lần mới');
    k('Q4 "Đếm lần mới" → gửi lan_dem = moi', js(ghi) === js([{ loai: 'ket', ky: '2026-12-26', khay: 2, so_tien: 400000, de_lai: 100000, lan_dem: 'moi' }]), js(ghi));
    k('Q5 lưu xong ô nhập trống lại', m.cac((n) => n.the === 'input').every((n) => n.p.value === ''));
    m = await man({ cac_ca: [], lich_su: [], trang_thai: 'chua_dem' }); const mot = m.nut(); await m.bam('Lưu số két');
    k('Q6 khay chưa đếm lần nào trong ngày → MỘT nút "Lưu số két" như cũ, gửi "đếm lần mới"', js(mot) === js(['Lưu số két']) && ghi[0]?.lan_dem === 'moi', js([mot, ghi]));
    m = await man({ mot_khay: true }); const cu = m.nut(); if (cu.includes('Lưu số két')) await m.bam('Lưu số két');
    k('Q7 xem ngày của thời một khay → vẫn một nút, không gửi lựa chọn (K5)', js(cu) === js(['Lưu số két']) && !('lan_dem' in ghi[0]), js([cu, ghi]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] Đối soát · Sổ sách · Kênh — ghi rõ số của hộ nào, số nào của cả quán');
  await chay('D', async () => {
    const M = await dung("export { default as DoiSoat } from './components/DoiSoat.jsx'; export { BangSoSach } from './components/SoSach.jsx'; export { default as Kenh } from './pages/Kenh/BaoCaoKenh.jsx'; export { default as BaoCaoSan } from './pages/Kenh/BaoCaoSan.jsx'; export * from './components/hoQuay.js';");
    const tm = { rong: 1, ban: 1, thu_no: 0, nap_vi: 0, tra_ra: 0 };
    const the = { so_the: 1, vao_tk: 5, khach_tra: 5 };
    const kq = (ho) => ({ ket_qua: 'DO', kieu: 'thang', tu: '2026-12-01', den: '2026-12-31', hom_nay: '2026-12-26', bat_bien: [], cach_xu_ly: {}, so_luong: { do: 2, can_xem: 0, cu: 0, da_xu_ly: 0 }, can_xem: [], cu: [], da_xu_ly: [],
      do: [{ bat_bien: 'I1', mo_ta: 'đơn ORD-1: lệch', ngay: '2026-12-02', ...(ho ? { ho: HO2 } : {}) }, { bat_bien: 'I2', mo_ta: 'khách: lệch', ngay: '2026-12-02' }],
      tien: { tien_mat: tm, chuyen_khoan: tm, vi: { nap: 0, chi: 0 }, diem: { cong: 7, tru: 1 }, voucher: { da_giam: 1, giam_phi_giao: 0 }, gioi_thieu: { da_phat: 3, da_dung: 1, tien_giam: 0 }, xoa_tk: { so_khach: 1, so_du_bo: 5 },
        quan_tang: { so_lan: 1, diem: 5, so_voucher: 0, ds: [] }, gift_card: { dau_ky: the, ban: the, da_nhap: the, chua_nhap: the, het_han: the, da_huy: the, doi_chieu: { khop_tien: true, khop_vi: true, khop_phuong_trinh: true } } }, ...(ho ? { ho } : {}) });
    const goi = []; let tra = kq(HO1), hoNay = HO1;
    G.api = { api: { get: async (u) => { goi.push(u); return tra; }, post: async () => HAI(hoNay) } };
    let m = moMan(M.DoiSoat); await m.on(); await m.bam('Tháng');
    const c = m.chu();
    k('D1 hai hộ: ghi "Số của" + tên hộ đang bán', c.includes(`Số của ${TEN1}`), c.slice(0, 300));
    const canCaQuan = ['Điểm (cả quán)', 'Gift card (cả quán)', 'Quán tặng (cả quán)', 'Số dư khách bỏ khi xoá tài khoản (cả quán)', 'đã phát (cả quán)', 'Hao hụt trong kỳ (cả quán)'];
    k('D2 số không chia được theo hộ đều có chữ "cả quán" ngay cạnh', canCaQuan.every((x) => c.includes(x)), canCaQuan.filter((x) => !c.includes(x)).join(' · '));
    const dongLech = m.cac((n) => n.the === 'tr').map((n) => gon(chuCua(n)));
    k('D3 dòng lệch của đơn → ghi hộ; dòng không thuộc đơn nào → "cả quán"', dongLech[0]?.includes(TEN2) && dongLech[1]?.includes('cả quán'), js(dongLech));
    // đổi hộ trong lúc đang mở màn
    M.chayNhip(() => {}); await m.on();
    const truoc = goi.length; hoNay = HO2; tra = kq(HO2);
    await M.guiNhip(); await m.on();
    k('D4 hộ đổi khi đang mở Đối soát → tự chạy lại đúng một lần, đúng kỳ đang xem, số ghi hộ mới', goi.length === truoc + 1 && goi.at(-1).includes('kieu=thang') && m.chu().includes(`Số của ${TEN2}`), js([truoc, goi.slice(-2)]));
    // quầy đổi hộ lúc đang gõ ghi chú sao kê → chữ đang gõ còn nguyên
    tra = { ...kq(HO1), kieu: 'tuan', sao_ke: null }; hoNay = HO1; await M.guiNhip(); m = moMan(M.DoiSoat); await m.on(); await m.bam('Tuần');
    await m.go('Ghi chú', 'đang so dở'); hoNay = HO2; tra = { ...kq(HO2), kieu: 'tuan', sao_ke: null }; await M.guiNhip(); await m.on();
    k('D8 quầy đổi hộ khi đang gõ ghi chú sao kê → đọc lại số, chữ đang gõ còn nguyên', m.chu().includes(`Số của ${TEN2}`) && m.o('Ghi chú').p.value === 'đang so dở', m.o('Ghi chú').p.value);
    await m.bam('Tháng'); tra = { ...tra, sao_ke: { da_so: 1, ghi_chu: 'đã so xong' } }; await m.bam('Tuần');
    k('D8b … tự bấm sang kỳ khác thì ô nhập vẫn theo số đã lưu của kỳ đó (K5)', m.o('Ghi chú').p.value === 'đã so xong', m.o('Ghi chú').p.value);
    // ô ngày đã sang tuần khác mà chưa bấm "Đối soát", rồi quầy đổi hộ → màn đọc tuần mới: ô nhập phải theo tuần MỚI, không mang dấu của tuần cũ sang
    const tuan = (ho, tu, saoKe) => ({ ...kq(ho), kieu: 'tuan', tu, sao_ke: saoKe });
    const oNgay = () => m.cac((n) => n.the === 'input' && n.p.type === 'date')[0], oTich = () => m.cac((n) => n.the === 'input' && n.p.type === 'checkbox')[0].p.checked;
    hoNay = HO1; await M.guiNhip(); tra = tuan(HO1, '2026-12-14', { da_so: 1, ghi_chu: 'tuần 14 đã so' }); m = moMan(M.DoiSoat); await m.on(); await m.bam('Tuần'); const t14 = [oTich(), m.o('Ghi chú').p.value];
    oNgay().p.onChange({ target: { value: '2026-12-22' } }); await m.on(); tra = tuan(HO2, '2026-12-21', null); hoNay = HO2; await M.guiNhip(); await m.on();
    k('D11 đổi hộ khi ô ngày đã sang tuần khác → ô sao kê theo tuần mới (chưa so), không mang dấu "đã so" của tuần cũ', js([t14, oTich(), m.o('Ghi chú').p.value]) === js([[true, 'tuần 14 đã so'], false, '']) && goi.at(-1).includes('ngay=2026-12-22'), js([t14, oTich(), m.o('Ghi chú').p.value]));
    // hộ đổi hai lần liền, lượt trước chưa về → chữ đang gõ (cùng kỳ) vẫn còn
    await m.go('Ghi chú', 'đang so dở'); const h1 = cho(); G.api.api.get = async () => h1.p; hoNay = HO1; await M.guiNhip(); await m.on();
    G.api.api.get = async () => tuan(HO2, '2026-12-21', null); hoNay = HO2; await M.guiNhip(); await m.on(); h1.xong(tuan(HO1, '2026-12-21', null)); await m.on();
    k('D12 hộ đổi hai lần liền khi lượt trước chưa về → chữ đang gõ vẫn còn', m.o('Ghi chú').p.value === 'đang so dở', m.o('Ghi chú').p.value);
    // lượt cũ HỎNG trước, lượt mới còn chạy → không hiện lỗi của lượt cũ, nút chưa mở lại
    const c1 = cho(), c2 = cho(); G.api.api.get = async () => c1.p; hoNay = HO1; await M.guiNhip(); await m.on(); G.api.api.get = async () => c2.p; hoNay = HO2; await M.guiNhip(); await m.on();
    c1.hong(); await m.on(); const giua = [m.chu().includes('LƯỢT CŨ HỎNG'), m.nut().includes('Đang đối soát…')]; c2.hong(); await m.on();
    k('D13 lượt cũ hỏng trước khi lượt mới xong → không báo lỗi cũ, nút còn "Đang đối soát…"; lỗi của lượt mới thì báo, nút mở lại', js(giua) === js([false, true]) && m.chu().includes('LƯỢT CŨ HỎNG') && m.nut().includes('Đối soát'), js(giua));
    G.api.api.get = async (u) => { goi.push(u); return tra; };
    // lượt hộ cũ còn đang chạy thì quầy đổi hộ; câu trả lời cũ về SAU → không được đè số hộ mới
    const cham = () => { let xong; const p = new Promise((ok) => { xong = ok; }); return [p, xong]; };
    const [p1, xong1] = cham(); hoNay = HO1; await M.guiNhip(); tra = kq(HO1); m = moMan(M.DoiSoat); await m.on();
    G.api.api.get = async () => p1; await m.bam('Tháng');
    hoNay = HO2; G.api.api.get = async () => ({ ...kq(HO2), sao_ke: null }); await M.guiNhip(); await m.on(); xong1(kq(HO1)); await m.on();
    k('D9 Đối soát: câu trả lời của hộ cũ về muộn không đè lên hộ đang bán', m.chu().includes(`Số của ${TEN2}`) && !m.chu().includes(`Số của ${TEN1}`) && m.nut().includes('Đối soát'), js(m.nut()));
    G.api.api.get = async () => tra;
    tra = kq(null); m = moMan(M.DoiSoat); await m.on(); await m.bam('Tháng');
    k('D5 quán một hộ: không "Số của", không chữ "cả quán" nào (K5)', !/Số của|cả quán/.test(m.chu()) && m.chu().includes('Gift card'), m.chu().slice(0, 300));

    const ss = (ho) => ({ den: '2026-12-26', tien_vao: {}, ban_hang: {}, giu_ho: { tong: 9 }, ...(ho ? { ho } : {}) });
    const s2 = moMan(M.BangSoSach, { kq: ss(HO2) }).chu(), s1 = moMan(M.BangSoSach, { kq: ss(null) }).chu();
    k('D6 Sổ sách: "đang giữ hộ khách" là cả quán, hai ô kia của hộ; một hộ như cũ', s2.includes(`Số của ${TEN2}`) && /giữ hộ khách[^·]*cả quán/.test(s2) && !/Số của|cả quán/.test(s1), s2);
    const kb = (ho) => ({ nhom: 'tuan', lech_to_do: 1000, dong: [{ ky_tu: '2026-12-21', ky_den: '2026-12-27', kenh_id: 1, ten: 'GrabFood', so_don: 1, du_kien_ve: 40000, da_chuyen: 100000, lech: 0, do: false, chua_ghi: false, ...(ho ? { ve_ca_quan: 100000 } : {}) }], ...(ho ? { ho } : {}) });
    const kenh = async (ho) => { G.api = { kenhApi: { baoCao: async () => kb(ho), dsBat: async () => ({ data: [] }) }, api: { post: async () => HAI(HO2) } }; const x = moMan(M.Kenh); await x.on(); return x.chu(); };
    const k2 = await kenh(HO2), k1 = await kenh(null);
    k('D7 Kênh bán: dự kiến về của hộ; "sàn đã chuyển" và lệch ghi cả quán + dự kiến về cả quán để hiểu phép trừ', k2.includes(`Số của ${TEN2}`) && /Sàn đã chuyển \(cả quán\)/.test(k2) && /Lệch \(cả quán\)/.test(k2) && k2.includes('cả quán: 100.000đ') && !/Số của|cả quán/.test(k1), k2);
    // Kênh: trả lời của hộ cũ về muộn
    let xongK; const pk = new Promise((ok) => { xongK = ok; }); let hoK = HO1, lanK = 0;
    G.api = { kenhApi: { baoCao: async () => (++lanK === 1 ? pk : kb(HO2)), dsBat: async () => ({ data: [] }) }, api: { post: async () => HAI(hoK) } };
    await M.guiNhip(); const mk = moMan(M.Kenh); await mk.on(); hoK = HO2; await M.guiNhip(); await mk.on(); xongK(kb(HO1)); await mk.on();
    k('D10 Kênh bán: câu trả lời của hộ cũ về muộn không đè lên hộ đang bán', lanK === 2 && mk.chu().includes(`Số của ${TEN2}`), `${lanK} ${mk.chu().slice(0, 120)}`);
    const kA = cho(), kB = cho(); G.bao.length = 0; G.api.kenhApi.baoCao = async () => kA.p; hoK = HO1; await M.guiNhip(); await mk.on(); G.api.kenhApi.baoCao = async () => kB.p; hoK = HO2; await M.guiNhip(); await mk.on();
    kA.hong(); await mk.on(); const kGiua = [mk.chu().includes('LƯỢT CŨ HỎNG'), G.bao.length]; kB.hong(); await mk.on();
    k('D14 Kênh bán: lượt cũ hỏng → không báo; lượt mới hỏng → báo', js(kGiua) === js([false, 0]) && mk.chu().includes('LƯỢT CŨ HỎNG') && G.bao.length === 1, js([kGiua, G.bao]));
    // ghép COMBO-1d: phần Báo cáo trong "Bán trên sàn" đọc CÙNG cửa với Kênh bán → cùng luật ghi hộ
    let hoS = HO1, goiS = 0; const san = async (ho) => { goiS = 0; G.api = { kenhApi: { baoCao: async () => { goiS++; return kb(ho && hoS); } }, api: { post: async () => HAI(hoS) } }; await M.guiNhip(); const x = moMan(M.BaoCaoSan, { kenh: { id: 1, ten: 'GrabFood' } }); await x.on(); return x; };
    const xs = await san(true), sTruoc = [xs.chu().includes(`Số của ${TEN1}`), goiS]; hoS = HO2; await M.guiNhip(); await xs.on(); const s3 = xs.chu(), goiSau = goiS;
    k('D15 Bán trên sàn › Báo cáo: ghi hộ, đổi hộ thì tải lại đúng một lần; dự kiến của hộ và của cả quán, "sàn đã chuyển" là của cả quán', js([sTruoc, goiSau]) === js([[true, 1], 2]) && s3.includes(`Số của ${TEN2}`) && /Dự kiến sàn trả về ?40\.000đ/.test(s3) && /Dự kiến sàn trả về, cả quán ?100\.000đ/.test(s3) && /27\/12\/2026 ?\(cả quán\)/.test(s3), js([sTruoc, goiSau, s3]));
    k('D16 Bán trên sàn › Báo cáo, quán một hộ: như cũ (K5)', !/Số của|cả quán/.test((await san(null)).chu()));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T] tab Thuế');
  await chay('T', async () => {
    const M = await dung("export { default as Reports } from './pages/Reports.jsx';");
    const T = (thang, x = {}) => ({ thang, tien_mat: 0, chuyen_khoan: 0, tru_tai_khoan: 0, san: 0, con_no: 0, tong_ban: 0, hoan_tra: 0, doanh_thu: 0, trong_do_goi: 0, nhan_truoc: { nap: 0, gift: 0 }, ...x });
    const t12 = { tien_mat: 1000, chuyen_khoan: 2000, tru_tai_khoan: 300, san: 400, con_no: 50, tong_ban: 3750, hoan_tra: 750, doanh_thu: 3000, trong_do_goi: 900, nhan_truoc: { nap: 55000, gift: 66000 } };
    const nay = new Date(Date.now() + 7 * 3600e3).toISOString(), nam = Number(nay.slice(0, 4)), thangNay = Number(nay.slice(5, 7));
    const tra = (them = {}) => ({ nam, ho: { ...HO2, ma_so_thue: '0202' }, nguong: 1000000000, nhac_tu: 80, can_cu: 'NĐ 141/2026', muc: 'binh_thuong', phan_tram: 45.3, giu_ho_ca_quan: 777000,
      thang: Array.from({ length: 12 }, (_, j) => T(`${nam}-${String(j + 1).padStart(2, '0')}`, j + 1 === thangNay ? t12 : {})), tong: T('', { ...t12, doanh_thu: 453000000 }), ...them });
    const goi = [], tai = [];
    const man = async (d, tham = 'tab=thue') => { G.tham = tham; goi.length = 0; G.api = { reportsApi: { thue: async (n) => { goi.push(n); return d; }, xuatThue: async (...a) => { tai.push(a); }, daily: async () => ({}) }, api: { get: async () => ({}), post: async () => HAI(HO2) } }; const m = moMan(M.Reports); await m.on(); return m; };
    let m = await man(tra());
    const c = m.chu();
    k('T1 tab "Thuế" có trong Báo cáo, mở được bằng đường dẫn; ghi tên hộ + mã số thuế', m.nut().includes('Thuế') && c.includes(TEN2) && c.includes('0202'), c.slice(0, 300));
    k('T2 luỹ kế năm so ngưỡng: số, phần trăm, thanh đo đúng độ dài', c.includes('453.000.000đ') && c.includes('1.000.000.000đ') && /45,3 ?%/.test(c) && m.cac((n) => n.p.role === 'progressbar').length === 1 && m.cac((n) => n.p.role === 'progressbar')[0].p['aria-valuenow'] === 45.3 && m.cac((n) => n.p.role === 'progressbar')[0].con[0].p.style.width === '45.3%', c.slice(0, 600));
    k('T3 ghi "chủ quán xác nhận với kế toán", căn cứ, "Hoá đơn điện tử: chưa dùng", hai hộ không bù trừ', /xác nhận với kế toán/.test(c) && c.includes('NĐ 141/2026') && c.includes('Hoá đơn điện tử: chưa dùng') && /không bù trừ/.test(c));
    k('T4 bảng chỉ tới tháng này, tháng mới nhất trên cùng, đủ các cách trả + hoàn + doanh thu tính thuế', m.cac((n) => n.the === 'tr').length === thangNay + 2 && ['1.000đ', '2.000đ', '300đ', '400đ', '50đ', '−750đ', '3.000đ'].every((x) => gon(chuCua(m.cac((n) => n.the === 'tr')[1])).includes(x)), js(m.cac((n) => n.the === 'tr').map((n) => gon(chuCua(n))).slice(0, 3)));
    k('T5 tiền nhận trước (nạp ví, gift card) ghi riêng "chưa phải doanh thu"; đang giữ trong ví khách ghi cả quán', c.includes('55.000đ') && c.includes('66.000đ') && /chưa phải doanh thu/.test(c) && /777\.000đ \(cả quán\)|\(cả quán\)[^.]*777\.000đ/.test(c), c.slice(-500));
    await m.bam('Xuất sổ doanh thu (Excel)');
    k('T6 nút Excel tải đúng tháng đang chọn (mặc định tháng này)', tai.length === 1 && tai[0][0] === `${nam}-${String(thangNay).padStart(2, '0')}`, js(tai));
    await m.go('Tháng xuất sổ', `${nam}-01`); await m.bam('Xuất sổ doanh thu (Excel)');
    k('T7 chọn tháng khác → tải tháng đó', tai.at(-1)[0] === `${nam}-01`, js(tai));
    const nhac = async (mu, pt) => { const x = await man(tra({ muc: mu, phan_tram: pt })); return x.cac((n) => n.p.role === 'alert').map((n) => gon(chuCua(n))).join('|'); };
    const [a, b, d] = [await nhac('binh_thuong', 79.9), await nhac('sap_toi', 80), await nhac('vuot', 100)];
    k('T8 dưới 80 % không nhắc · từ 80 % nhắc sắp tới · quá ngưỡng báo đã vượt (mức do máy chủ quyết)', a === '' && /80 ?%/.test(b) && /đã vượt/i.test(d), js([a, b, d]));
    m = await man(tra(), '');
    k('T9 mở Báo cáo bình thường → vẫn vào tab Hàng ngày, không gọi cửa thuế (K5)', goi.length === 0 && m.nut().includes('Thuế'));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O] màn Đơn');
  await chay('O', async () => {
    const M = await dung("export { default as Orders } from './pages/Orders.jsx'; export * from './components/hoQuay.js';");
    const don = (id, them = {}) => ({ id, code: `ORD-20261226-HD000${id}`, total: 10000, status: 'completed', payment_status: 'paid', payment_method: 'cash', created_at: '2026-12-26T10:00:00', nguon: 'quay', customer_name: 'Khách', ...them });
    const goi = [];
    let tra;
    const man = async (t, tham = '') => { tra = t; goi.length = 0; G.tham = tham;
      G.api = { ordersApi: { list: async (p) => { goi.push(p); return tra; } }, inTramApi: { tomTat: async () => ({}) }, api: { get: async () => ({}), post: async () => HAI(HO1) }, hoaDonApi: {}, hoanApi: {}, fetchCoHan: async () => ({ json: async () => ({}) }) };
      const m = moMan(M.Orders); await m.on(); return m; };
    const HAI_HO = { ho: HO1, cac_ho: [HO1, HO2], orders: [don(1), don(2, { ten_ho_khac: 'Sami 15', payment_status: 'pending', payment_method: 'cho_thu' })] };
    let m = await man(HAI_HO);
    const dong = () => m.cac((n) => /(^| )dg-dong/.test(n.p.className || '')).map((n) => gon(chuCua(n)));
    const khu = () => m.cac((n) => /(^| )dg-ho-kia( |$)/.test(n.p.className || '')).map((n) => gon(chuCua(n)));
    k('O1 đơn chờ của hộ kia đứng ở khu RIÊNG phía trên, có tên hộ + nói tiền tính cho hộ nào; đơn hộ đang bán không lẫn vào', dong().length === 2 && khu().length === 1 && khu()[0].includes(TEN2) && khu()[0].includes(dong()[0]) && !khu()[0].includes(dong()[1])
      && /còn 1 đơn chưa xong/.test(khu()[0]) && khu()[0].includes(`không vào số của ${TEN1}`), js([khu(), dong()]));
    const tong = () => gon(chuCua(m.cac((n) => n.p.id === 'tong-don')[0]));
    k('O2 tổng + số trên nút chỉ của hộ đang bán', /^1 đơn · 10\.000đ \(không tính đơn huỷ\)$/.test(tong()) && m.nut().includes('Tất cả (1)'), `${tong()} ${js(m.nut().slice(0, 8))}`);
    const chon = () => m.o('Đơn của hộ').con.map((n) => [n.p.value, gon(chuCua(n))]);
    k('O3 người có quyền thấy ô "Đơn của hộ": hộ đang bán (mặc định) và hộ kia', chon().length === 2 && chon()[0][0] === '' && chon()[0][1].includes(TEN1) && js(chon()[1]) === js([2, TEN2]), js(chon()));
    tra = { ho: HO2, cac_ho: [HO1, HO2], orders: [don(2, { ten_ho_khac: 'Sami 15' }), don(3, { ten_ho_khac: 'Sami 15' })] };
    await m.go('Đơn của hộ', '2');
    k('O4 chọn hộ kia → hỏi máy chủ đúng hộ, tổng tính cho hộ đó', String(goi.at(-1).ho) === '2' && !('ho' in goi[0]) && /^2 đơn · 20\.000đ/.test(tong()) && khu().length === 0, `${js(goi)} ${tong()}`);
    G.api.api.post = async () => HAI(HO1); M.chayNhip(() => {}); await m.on();
    const n0 = goi.length; G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await m.on();
    k('O5 quầy đổi hộ → danh sách tải lại, ô chọn về "hộ đang bán"', goi.length > n0 && !('ho' in goi.at(-1)) && m.o('Đơn của hộ').p.value === '', js(goi.slice(n0)));
    m = await man({ ho: HO1, orders: [don(1)] });
    k('O6 người không có quyền: không có ô chọn hộ', m.cac((n) => n.the === 'select' && n.p['aria-label'] === 'Đơn của hộ').length === 0);
    // đổi hộ khi lượt cũ còn chạy: trả lời cũ về muộn / hỏng không đụng danh sách hộ đang bán
    G.api.api.post = async () => HAI(HO1); await M.guiNhip(); m = await man(HAI_HO); G.api.api.post = async () => HAI(HO1); await M.guiNhip(); await m.on();
    const l1 = cho(), l2 = cho(); G.bao.length = 0; G.api.ordersApi.list = async () => l1.p; G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await m.on();
    G.api.ordersApi.list = async () => l2.p; G.api.api.post = async () => HAI(HO1); await M.guiNhip(); await m.on(); const dangTai = () => /Đang tải/.test(m.chu());
    l1.hong(); await m.on(); const oGiua = [G.bao.length, dangTai()]; l2.xong({ ho: HO1, cac_ho: [HO1, HO2], orders: [don(1)] }); await m.on(); const oSau = [G.bao.length, dangTai(), dong().length];
    k('O9 lượt cũ hỏng trước khi lượt mới xong → không báo lỗi cũ, vẫn "Đang tải"; lượt mới về thì hiện', js([oGiua, oSau]) === js([[0, true], [0, false, 1]]), js([oGiua, oSau]));
    const l3 = cho(); G.api.ordersApi.list = async () => l3.p; G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await m.on();
    G.api.ordersApi.list = async () => ({ ho: HO1, cac_ho: [HO1, HO2], orders: [don(1)] }); G.api.api.post = async () => HAI(HO1); await M.guiNhip(); await m.on(); l3.xong({ ho: HO2, cac_ho: [HO1, HO2], orders: [don(5), don(6)] }); await m.on();
    k('O9b câu trả lời của hộ cũ về muộn không đè danh sách hộ đang bán', dong().length === 1, js(dong()));
    // máy chủ TREO: nhịp tải ngầm 15 giây ngắn hơn hạn chờ 20 giây → mỗi lượt hết hạn đều đã có lượt sau chồng lên — vẫn phải báo mất kết nối
    const datNhip = global.setInterval; let cacNhip = []; global.setInterval = (f, ms) => { if (ms === 15000) cacNhip.push(f); return 1; }; const nhip15 = () => cacNhip.forEach((f) => f());   // màn có hai nhịp 15 giây (danh sách, thanh đơn App)
    const dai = () => /Không tải được — đang xem dữ liệu lúc/.test(m.chu());
    m = await man({ orders: [don(1)] }); const coDau = dong().length; const t1 = cho(), t2 = cho();
    G.api.ordersApi.list = async () => t1.p; nhip15(); G.api.ordersApi.list = async () => t2.p; nhip15(); t1.hong(); await m.on(); const matMang = [dai(), dong().length]; t2.xong({ orders: [don(1), don(2)] }); await m.on();
    k('O12 đang mở mà máy chủ treo → dải vàng "Không tải được", danh sách cũ còn; có trả lời lại → hết dải vàng', js([coDau, matMang, dai(), dong().length]) === js([1, [true, 1], false, 2]), js([coDau, matMang, dai(), dong().length]));
    const t3 = cho(), t4 = cho(); G.bao.length = 0; G.tham = ''; G.api.ordersApi.list = async () => t3.p; cacNhip = []; m = moMan(M.Orders); await m.on(); G.api.ordersApi.list = async () => t4.p; nhip15(); t3.hong(); await m.on();
    k('O12b mở màn lúc máy chủ treo → hết "Đang tải", có dải vàng, báo lỗi đúng một lần', js([dangTai(), dai(), G.bao.length]) === js([false, true, 1]), js([dangTai(), dai(), G.bao]));
    const t5 = cho(), t6 = cho(); G.api.ordersApi.list = async () => t5.p; cacNhip = []; m = moMan(M.Orders); await m.on(); G.api.ordersApi.list = async () => t6.p; nhip15(); t5.xong({ orders: [don(1)] }); await m.on();
    k('O12c máy chủ trả lời chậm hơn 15 giây → danh sách vẫn hiện', !dangTai() && dong().length === 1, js([dangTai(), dong().length]));
    // khoá "đang xem" có đủ ngày + hộ đang chọn: đổi một thứ khi lượt cũ còn chạy → trả lời cũ về muộn không đè
    const muonVe = async (dau, doi, moi) => { const c = cho(); m = await man(dau); G.api.ordersApi.list = async () => c.p; await m.bam('Tháng này'); G.api.ordersApi.list = async () => moi; await doi(); c.xong({ ...dau, orders: [don(5), don(6), don(7)] }); await m.on(); return [dangTai(), dong().length]; };
    const veNgay = await muonVe({ orders: [don(1)] }, () => m.bam('Hôm qua'), { orders: [don(8)] });
    k('O13 đổi ngày khi lượt cũ còn chạy → trả lời của ngày cũ về muộn không đè (cả quán một hộ)', js(veNgay) === js([false, 1]), js(veNgay));
    const veHo = await muonVe({ ho: HO1, cac_ho: [HO1, HO2], orders: [don(1)] }, () => m.go('Đơn của hộ', '2'), { ho: HO2, cac_ho: [HO1, HO2], orders: [don(8), don(9)] });
    k('O13b chọn xem hộ kia khi lượt cũ còn chạy → trả lời của hộ đang bán về muộn không đè', js(veHo) === js([false, 2]), js(veHo));
    // lệnh huỷ về SAU khi đã đổi ngày / quầy đổi hộ → tải lại đúng danh sách ĐANG xem, không kẹt "Đang tải"
    const huyMuon = async (dau, doi) => { const gio = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19), c = cho(), d1 = don(1, { items: [], created_at: gio });
      m = await man({ ...dau, orders: [d1] }); Object.assign(G.api.ordersApi, { get: async () => d1, lyDoHuy: async () => ({ data: [{ ma: 'khach_doi', nhan: 'Khách đổi ý' }] }), cancel: async () => c.p }); G.api.hoaDonApi = { layHoaDon: async () => ({}), get: async () => ({}) }; G.api.hoanApi = { docDon: async () => ({}) };
      const nutHuy = () => m.cac((n) => n.the === 'button' && /^Hu[ỷy] đơn|^Hủy đơn/.test(gon(chuCua(n))));
      m.cac((n) => n.the === 'button' && n.p.title === 'Xem chi tiết')[0].p.onClick({ stopPropagation() {} }); await m.on(); nutHuy()[0].p.onClick({ stopPropagation() {} }); await m.on(); await m.bam('Khách đổi ý'); nutHuy().at(-1).p.onClick({}); await m.on();
      m.cac((n) => n.p.style?.zIndex === 1100)[0].p.onClick({}); await m.on();   // chạm nền tối đóng hộp khi lệnh còn chạy
      tra = { ...dau, orders: [don(7), don(8)] }; await doi(); const [n, p] = [goi.length, goi.at(-1)]; c.xong({ hoan: {} }); await m.on(); return [dangTai(), dong().length, goi.length - n, js(goi.at(-1)) === js(p)]; };
    const hNgay = await huyMuon({}, () => m.bam('Hôm qua'));
    k('O14 huỷ xong SAU khi đã sang "Hôm qua" → tải lại đúng ngày đang xem một lần, không kẹt "Đang tải"', js(hNgay) === js([false, 2, 1, true]), js(hNgay));
    G.api.api.post = async () => HAI(HO1); await M.guiNhip();
    const hHo = await huyMuon({ ho: HO1, cac_ho: [HO1, HO2] }, async () => { G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await m.on(); });
    k('O14b huỷ xong SAU khi quầy đổi hộ → như trên', js(hHo) === js([false, 2, 1, true]), js(hHo));
    global.setInterval = datNhip;
    m = await man({ ho: HO1, orders: [] }, 'code=ORD-20261226-HD0009&ngay=2026-12-26');
    k('O7 mở một đơn từ màn khác mà không thấy → nói đơn có thể của hộ khác', /hộ (kinh doanh )?khác/.test(m.chu()), m.chu().slice(-300));
    m = await man({ ho: HO1, orders: [don(2, { ten_ho_khac: 'Sami 15', payment_status: 'pending', payment_method: 'cho_thu' })] }, 'code=ORD-20261226-HD0002&ngay=2026-12-26');
    k('O7b chỉ còn đơn của hộ kia: khu riêng vẫn hiện, tổng 0 đồng; không nói "có thể của hộ khác" khi đơn đang nằm ngay trên', khu().length === 1 && /^0 đơn · 0đ/.test(tong()) && !/có thể của hộ/.test(m.chu()), m.chu().slice(-400));
    m = await man({ orders: [don(1)] });
    k('O8 quán một hộ: không ô chọn, không nhãn, tổng như cũ (K5)', khu().length === 0 && !/hộ khác|HỘ KINH DOANH|Đơn của hộ/i.test(m.chu()) && /^1 đơn · 10\.000đ \(không tính đơn huỷ\)$/.test(tong()) && !('ho' in goi[0]), `${tong()} ${m.chu().slice(0, 200)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Báo cáo ngày / chiết khấu / gói');
  await chay('B', async () => {
    const M = await dung("export { default as Reports } from './pages/Reports.jsx'; export * from './components/hoQuay.js';");
    const goi = [];
    const man = async (ho, tham = '') => { const kem = ho ? { ho } : {}; goi.length = 0; G.tham = tham; G.api = { reportsApi: { daily: async () => { goi.push('ngay'); return { order_stats: {}, orders: [], ...kem }; }, discounts: async () => { goi.push('ck'); return { summary: {}, by_code: [], by_voucher: [], by_date: [], ...kem }; } },
      api: { get: async (u) => { goi.push(u); return { success: true, data: [], ...kem }; }, post: async () => HAI(HO1) } }; const m = moMan(M.Reports); await m.on(); return m; };
    let m = await man(HO1); const a = m.chu();
    M.chayNhip(() => {}); await m.on(); const n0 = goi.length;
    G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await m.on();
    k('B1 Hàng ngày ghi "Số của" hộ; đổi hộ → tải lại đúng một lần', a.includes(`Số của ${TEN1}`) && n0 === 1 && goi.length === 2, `${n0} ${js(goi)}`);
    G.api.api.post = async () => HAI(HO1); await M.guiNhip();
    m = await man(HO2); await m.bam('Chiết khấu'); const ck = m.chu(); await m.bam('Gói SP');
    k('B2 Chiết khấu, Gói SP cũng ghi hộ', ck.includes(`Số của ${TEN2}`) && m.chu().includes(`Số của ${TEN2}`), ck.slice(0, 200));
    // hai tab: câu trả lời của hộ cũ về muộn không đè
    const muon = async (tab, dat1, dat2) => { G.api.api.post = async () => HAI(HO1); await M.guiNhip(); const x = await man(HO2); let xong; const p = new Promise((ok) => { xong = ok; }); dat1(p); await x.bam(tab);
      dat2(); G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await x.on(); xong({ success: true, data: [], order_stats: {}, orders: [], summary: {}, by_code: [], by_voucher: [], by_date: [], ho: HO1 }); await x.on(); return x.chu(); };
    const tr = { order_stats: {}, orders: [], summary: {}, by_code: [], by_voucher: [], by_date: [], ho: HO2 };
    const muonCk = await muon('Chiết khấu', (p) => { G.api.reportsApi.discounts = async () => p; }, () => { G.api.reportsApi.discounts = async () => tr; });
    const muonGoi = await muon('Gói SP', (p) => { G.api.api.get = async () => p; }, () => { G.api.api.get = async () => ({ success: true, data: [], ho: HO2 }); });
    G.api.api.post = async () => HAI(HO1); await M.guiNhip(); await man(HO1); let xongN; const pn = new Promise((ok) => { xongN = ok; }); let lanN = 0;
    G.api.reportsApi.daily = async () => (++lanN === 1 ? pn : tr); const mn = moMan(M.Reports); await mn.on(); G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await mn.on(); xongN({ ...tr, ho: HO1 }); await mn.on();
    k('B4b Hàng ngày: câu trả lời của hộ cũ về muộn không đè lên hộ đang bán', lanN === 2 && mn.chu().includes(`Số của ${TEN2}`), `${lanN} ${mn.chu().slice(0, 160)}`);
    k('B4 Chiết khấu, Gói SP: câu trả lời của hộ cũ về muộn không đè lên hộ đang bán', [muonCk, muonGoi].every((x) => x.includes(`Số của ${TEN2}`) && !x.includes(`Số của ${TEN1}`)), js([muonCk, muonGoi].map((x) => x.slice(0, 160))));
    const n1 = cho(), n2 = cho(); G.bao.length = 0; G.api.reportsApi.daily = async () => n1.p; G.api.api.post = async () => HAI(HO1); await M.guiNhip(); await mn.on(); G.api.reportsApi.daily = async () => n2.p; G.api.api.post = async () => HAI(HO2); await M.guiNhip(); await mn.on();
    n1.hong(); await mn.on(); const nGiua = [G.bao.length, /Đang tải/.test(mn.chu())]; n2.hong(); await mn.on();
    k('B5 lượt cũ hỏng trước khi lượt mới xong → không báo lỗi cũ, vẫn "Đang tải"; lượt mới hỏng → báo, hết "Đang tải"', js([nGiua, G.bao.length, /Đang tải/.test(mn.chu())]) === js([[0, true], 1, false]), js([nGiua, G.bao]));
    m = await man(HO2, 'tab=packages'); const gTruoc = m.chu(); G.bao.length = 0; G.api.api.get = async () => { throw new Error('MẤT MẠNG'); }; await m.bam('Đã xong / đã kết thúc');
    k('B6 Gói SP: tải hỏng → báo lỗi, màn không sập, dòng "Số của" còn đúng hộ của danh sách đang hiện', gTruoc.includes(`Số của ${TEN2}`) && m.chu().includes(`Số của ${TEN2}`) && G.bao.length === 1, js(G.bao));
    m = await man(null); const b = m.chu(); await m.bam('Chiết khấu'); const c = m.chu(); await m.bam('Gói SP');
    k('B3 quán một hộ: không dòng "Số của" ở tab nào (K5)', ![b, c, m.chu()].some((x) => /Số của/.test(x)));
  });
}

main().then(() => { console.log(`\nDONVI-1c màn: ${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); })
  .catch((e) => { console.error('Bài thử sập:', e); console.log(`DONVI-1c màn: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
