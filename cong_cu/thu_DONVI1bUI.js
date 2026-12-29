#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONVI-1b (màn) — dải tên hộ + tông màu, nhịp quầy, ô PIN đơn hộ khác, hộp Huỷ đơn gửi duyệt đích danh, két hai khay, thẻ Hộ kinh doanh, dòng hộ
 *  trên bill, độ tương phản từng tông.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có components/hoQuay.js, DaiHo.jsx, DonHoKhac.jsx, KetHo.jsx, TuyChinhHo.jsx, tong.css). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DONVI1bUI.js      (không máy chủ, không CSDL, không trình duyệt)
 *
 *  Thành phần THẬT dựng bằng esbuild; React = bộ hook tối giản nhớ theo đường dẫn phần tử (khuôn thu_LICHHO2.js moMan) → bấm / gõ thật vào onClick,
 *  onChange. Máy chủ, người đăng nhập, thông báo là đồ giả — cái được thử là dây nối của màn: gửi gì lên, hiện gì ra.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const DOC = (f) => { try { return fs.readFileSync(path.join(SRC, f), 'utf8'); } catch { return ''; } };

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const js = (x) => JSON.stringify(x);
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, String(e?.message || e).split('\n')[0].slice(0, 220)); } };
const nghi = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0)); };

// ── React tối giản + mô-đun giả ──
const G = globalThis.__DV1B = { user: { role: 'owner' }, quyen: () => true, api: {}, bao: [] };
let o = new Map(), duong = '', i = 0, hen = [];
const khe = (dau) => { const kh = `${duong}#${i++}`; if (!o.has(kh)) o.set(kh, dau()); return o.get(kh); };
G.R = {
  Fragment: '', jsx: (type, p, key) => ({ type, p: p || {}, key }),
  useState(d) { const s = khe(() => ({ v: typeof d === 'function' ? d() : d })); s.dat = s.dat || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.dat]; },
  useEffect(viec, deps) { const s = khe(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, j) => !Object.is(x, s.deps[j]))) { s.deps = deps; hen.push(() => { s.go?.(); s.go = viec(); }); } },
  useRef: (d) => khe(() => ({ current: d })), useMemo: (f) => f(), useCallback: (f) => f,
};
G.R.jsxs = G.R.jsx;
const API_GIA = `for (const t of ${js(['hoApi', 'ordersApi', 'viecApi', 'giaoHangApi', 'usersApi', 'giftCardsApi', 'hoaDonApi', 'api'])}) Object.defineProperty(exports, t, { enumerable: true, get: () => globalThis.__DV1B.api[t] });`;
const VO = {
  react: 'module.exports = globalThis.__DV1B.R;', 'react/jsx-runtime': 'module.exports = globalThis.__DV1B.R;',
  'lucide-react': 'module.exports = new Proxy({}, { get: () => () => null });',
  '/AuthContext': 'module.exports = { useAuth: () => ({ user: globalThis.__DV1B.user, hasPermission: (q) => globalThis.__DV1B.quyen(q) }) };',
  './api': API_GIA,
  '/utils/api': API_GIA,
  '/thongBaoKho.js': 'const b = (l) => (...a) => globalThis.__DV1B.bao.push([l, ...a.map((x) => x?.message || x)]); module.exports = { baoXong: b("xong"), baoLoi: b("loi"), baoLoiTu: b("loi"), lyDoLoi: (e) => e.message };',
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
  if (e.type == null) return [];   // biểu tượng (lucide giả)
  if (typeof e.type === 'function') { duong = `${d}/${e.type.name}:${e.key ?? ''}`; i = 0; const d2 = duong; return mo(e.type(e.p), d2); }
  return e.type === '' ? mo(e.p.children, `${d}/f`) : [{ the: e.type, p: e.p, con: mo(e.p.children, `${d}/${e.key ?? ''}`) }];
};
const phang = (ds) => ds.flatMap((n) => (n.the ? [n, ...phang(n.con)] : []));
const chuCua = (n) => (n.the ? n.con.map(chuCua).join('') : n);
/** Mở một thành phần mới (hook sạch). */
function moMan(TP, p = {}) {
  o = new Map(); hen = [];
  const ve = () => mo(G.R.jsx(TP, p), '');
  const on = async () => { for (let v = 0; v < 6; v++) { ve(); const h = hen; hen = []; h.forEach((f) => f()); await nghi(); } };
  const cac = (loc) => phang(ve()).filter(loc);
  const mot = (ten, loc) => { const n = cac(loc); if (n.length !== 1) throw new Error(`"${ten}": thấy ${n.length} phần tử`); return n[0]; };
  return {
    on, cac, chu: () => ve().map(chuCua).join(' ').replace(/\s+/g, ' '),
    co: (ten) => cac((n) => n.the === 'button' && chuCua(n).trim() === ten).length > 0,
    khoa: (ten) => !!mot(ten, (n) => n.the === 'button' && chuCua(n).trim() === ten).p.disabled,
    async bam(ten, thu = 0) { const n = cac((x) => x.the === 'button' && chuCua(x).trim() === ten)[thu]; if (!n) throw new Error(`không thấy nút "${ten}" — đang có: ${js(cac((x) => x.the === 'button').map((x) => chuCua(x).trim()))}`); if (n.p.disabled) throw new Error(`nút "${ten}" đang khoá`); n.p.onClick({ stopPropagation() {} }); await on(); },
    async go(nhan, v) { mot(nhan, (n) => ['input', 'select'].includes(n.the) && (n.p['aria-label'] === nhan || n.p.placeholder === nhan)).p.onChange({ target: { value: v } }); await on(); },
    async pin(v) { mot('ô gõ PIN', (n) => n.the === 'input' && n.p.type === 'password').p.onChange({ target: { value: v } }); ve();
      cac((n) => n.the === 'form')[0].p.onSubmit({ preventDefault() {} }); await on(); },
  };
}
const nem = (them) => { throw Object.assign(new Error(them.message || 'lỗi'), them); };
const HO_KHAC = (duoc_lam) => ({ code: 'DON_HO_KHAC', message: 'Đơn của hộ khác', ho_khac: { ho: 2, ten: 'Sami 15', duoc_lam, xac_nhan: G.user.role === 'owner' ? 'pin' : 'mat_khau' } });
const TEN2 = 'HỘ KINH DOANH SAMI 15';

async function main() {
  // ═════════════════════════════════════════════════════════════════════════
  muc('[T] tông màu — chữ đọc được, màu thương hiệu không viết cứng');
  await chay('T', async () => {
    const goc = DOC('index.css'), tong = DOC('tong.css');
    const khoi = (css, dau) => { const a = css.indexOf(dau); return a < 0 ? '' : css.slice(a, css.indexOf('\n}', a)).replace(/\/\*[\s\S]*?\*\//g, ''); };
    const bien = (s) => Object.fromEntries([...s.matchAll(/(--[a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
    const macDinh = bien(khoi(goc, ':root {'));
    const TONG = { do_son: macDinh, ...Object.fromEntries(['hong_pastel', 'xanh_ngoc', 'xanh_thien_thanh'].map((m) => [m, { ...macDinh, ...bien(khoi(tong, `[data-tong="${m}"] {`)) }])) };
    const giai = (t, v) => { let x = t[v]; for (let j = 0; j < 5 && /^var\(/.test(x || ''); j++) x = t[x.slice(4, -1).split(',')[0].trim()]; return x; };
    const sang = (hex) => { const h = hex.replace('#', ''); const d = h.length === 3 ? [...h].map((c) => c + c).join('') : h; const [r, g, b] = [0, 2, 4].map((j) => parseInt(d.slice(j, j + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const tp = (a, b) => { try { const [x, y] = [sang(a), sang(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); } catch { return 0; } };
    k('T0 phép đo đúng: trắng / đen = 21, trắng / #767676 = 4,54', Math.abs(tp('#ffffff', '#000000') - 21) < 0.01 && Math.abs(tp('#fff', '#767676') - 4.54) < 0.01);
    for (const [ma, t] of Object.entries(TONG)) {
      const g = (v) => giai(t, v);
      const do1 = [['--nut-tren', '#ffffff'], ['--nut-duoi', '#ffffff'], ['--gio-tren', '#ffffff'], ['--gio-duoi', '#ffffff'], ['--giua-tren', '#ffffff'], ['--primary', '#ffffff'], ['--giay', g('--primary')], ['--giay', g('--chu')], ['--kem', g('--chu')],
        ['--giay', g('--phu')], ['--kem', g('--phu')], ['--giay', g('--ton-chu')], ['--primary-nhat', g('--primary-dark')]];
      const kem = do1.map(([nen, chu]) => [nen, chu, +tp(g(nen), chu).toFixed(2)]).filter((x) => !(x[2] >= 4.5));
      const rieng = ma === 'do_son' || !!khoi(tong, `[data-tong="${ma}"] {`);
      k(`T1 ${ma}: chữ trắng trên nút / thanh giỏ / nút giữa / dải tên, chữ và giá trên nền thẻ đều ≥ 4,5:1`, rieng && kem.length === 0, rieng ? js(kem) : 'chưa có khối tông');
      k(`T2 ${ma}: màu cảnh báo --do giữ đỏ`, giai(t, '--do') === '#b91c1c' && rieng && !/--do:|--do-nhat:|--danger:/.test(khoi(tong, `[data-tong="${ma}"] {`)), giai(t, '--do'));
    }
    k('T3 chữ dải nhắc chờ đổi (#7a4b00 / #fff7e0) và nhãn "Mới" (#a33a62 / #fde3ea) ≥ 4,5:1, có trong tong.css', tp('#7a4b00', '#fff7e0') >= 4.5 && tp('#a33a62', '#fde3ea') >= 4.5 && /\.dai-cho-doi \{[^}]*#fff7e0[^}]*#7a4b00/.test(tong) && /data-ma="moi"\] \{[^}]*#fde3ea[^}]*#a33a62/.test(tong));
    k('T3b tông đỏ son (hộ 1) giữ nhãn như hôm nay — màu chủ quán đặt ở Cài đặt', /\[data-tong\]:not\(\[data-tong="do_son"\]\) \.bh-chip-nhan\[data-ma="moi"\]/.test(tong) && !/^\[data-tong="do_son"\] /m.test(tong));
    const sauRoot = goc.slice(goc.indexOf('\n}', goc.indexOf(':root {')));
    const luat = (chon) => [...sauRoot.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].split(',').some((x) => chon.test(x.trim()))).map((m) => m[2]).join(' ');
    const cung = [/^\.btn-primary\b/, /^\.sidebar\b/, /^\.nav-item\b/, /^\.bottom-nav/, /^\.product-/].filter((c) => /#(b91c1c|c42020|a51b1b|931c1b|7f1d1d|991b1b|dc2626)|rgba\(\s*(127, ?29, ?29|185, ?28, ?28)/i.test(luat(c))).map(String);
    k('T4 nút chính, thanh bên, thanh đáy, thẻ món không còn mã đỏ viết cứng', /var\(--nut-tren\)/.test(luat(/^\.btn-primary\b/)) && cung.length === 0, js(cung));
    const bh = DOC('pages/BanHang/banHang.css');
    k('T5 màn Bán hàng: màu thương hiệu (--bh-tong) lấy từ --primary', /--bh-tong:\s*var\(--primary\)/.test(bh), (bh.match(/--bh-tong:[^;]*/) || ['không có'])[0]);
    // Chat ghép 27.12: tab Khách (KHACH-TQ-1) viết sau tông màu — chỗ thương hiệu của nó cũng đổi theo hộ; --do chỉ dành cho nhãn "đang khoá"
    const kq = DOC('pages/Khach/khach.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const cungKq = [...kq.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => /#(8d1f1f|c42020|a51b1b|b91c1c|fff0ea|f3e9dc)/i.test(m[2]) || (/var\(--do\)/.test(m[2]) && !/kq-khoa/.test(m[1]))).map((m) => m[1].trim());
    k('T6 tab Khách: dải tổng quan, nút chính, ô đang chọn, cột biểu đồ theo tông của hộ', /\.kq-v4 \.chinh \{[^}]*var\(--nut-tren\)/.test(kq) && cungKq.length === 0, js(cungKq));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N] nhịp quầy và dải tên hộ');
  await chay('N', async () => {
    const M = await dung("export * from './components/hoQuay.js'; export { default as DaiHo } from './components/DaiHo.jsx';");
    const setIntervalGoc = global.setInterval, clearGoc = global.clearInterval;
    let nhipDinhKy = null, goLan = 0;
    global.setInterval = (f, ms) => { nhipDinhKy = [f, ms]; return 7; };
    global.clearInterval = () => { goLan++; };
    global.document = { documentElement: { dataset: {} } };
    const html = global.document.documentElement.dataset;
    const gui = []; let tra = { nhieu_ho: false }, cho = [];
    G.api = { api: { post: (cua, d) => { if (cua !== '/ho/nhip') throw new Error(cua); gui.push(d); return tra instanceof Error ? Promise.reject(tra) : new Promise((r) => { cho.push(() => r(tra)); if (!G.giu) cho.shift()(); }); } } };
    let m = moMan(M.DaiHo); await m.on();
    k('N1 quán MỘT hộ: không dải, không đặt tông', m.chu().trim() === '' && !('tong' in html) && gui.length === 1, `${m.chu()} ${js(html)} ${gui.length}`);
    k('N1b nhịp định kỳ 30 giây, mang mã máy + giỏ trống', nhipDinhKy?.[1] === 30000 && gui[0].co_gio === false && /^q[a-z0-9]{12,40}$/.test(gui[0].may), js([nhipDinhKy?.[1], gui[0]]));
    tra = { nhieu_ho: true, dang_ban: { ho: 2, ten: 'Sami 15', tong: 'xanh_thien_thanh', tu_luc: '' } };
    await nhipDinhKy[0](); await m.on();
    k('N2 hai hộ → dải đúng chữ "HỘ KINH DOANH SAMI 15" (không "Đang bán:"), tông đặt lên trang', m.chu().trim() === TEN2 && html.tong === 'xanh_thien_thanh', `${m.chu()} ${js(html)}`);
    tra = { nhieu_ho: true, dang_ban: { ho: 1, ten: 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG', tong: 'do_son', tu_luc: '' }, cho_doi: { ho: 2, ten: 'Sami 15', tu_luc: '2026-12-26T12:00:00', qua_tran: false } };
    await nhipDinhKy[0](); await m.on();
    k('N3 đang chờ giỏ CHƯA quá lâu → không nhắc; tên đã đủ chữ thì không lặp "Hộ kinh doanh"', m.chu().trim() === 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG' && html.tong === 'do_son', `${m.chu()} ${js(html)}`);
    tra = { ...tra, cho_doi: { ...tra.cho_doi, qua_tran: true } };
    await nhipDinhKy[0](); await m.on();
    k('N4 quá lâu → dải vàng ghi hộ sắp đổi + giờ', m.cac((n) => n.p.className === 'dai-cho-doi').length === 1 && m.chu().includes(`Đã tới giờ đổi sang ${TEN2} từ 12:00`), m.chu());
    tra = new Error('mất mạng');
    await nhipDinhKy[0](); await m.on();
    k('N5 nhịp lỗi → giữ nguyên hộ và màu đang hiện', m.chu().includes('TỨ QUÝ ĐƯỜNG') && html.tong === 'do_son');
    tra = { nhieu_ho: false };
    await nhipDinhKy[0](); await m.on();
    k('N6 còn một hộ (tắt hộ 2) → dải mất, tông gỡ', m.chu().trim() === '' && !('tong' in html), `${m.chu()} ${js(html)}`);
    // giỏ đổi trống ↔ có món → gửi NGAY, đúng một lần, đúng thứ tự
    gui.length = 0; G.giu = true;
    M.datCoGio(true); M.datCoGio(true); M.datCoGio(false); M.datCoGio(true); await nghi();
    const dau = gui.length;
    while (cho.length) { cho.shift()(); await nghi(); }
    G.giu = false;
    k('N7 bỏ món đầu vào giỏ → báo máy chủ ngay; không đổi thì không gửi; nối đuôi — nhịp sau chỉ đi khi nhịp trước xong, nhịp cuối nói đúng giỏ hiện tại', dau === 1 && gui.length === 3 && gui[2].co_gio === true, js([dau, gui.map((x) => x.co_gio)]));
    M.datCoGio(false); await nghi();
    global.setInterval = setIntervalGoc; global.clearInterval = clearGoc;
    // BH-GON-1: nút 🔔 truyền vào nằm TRONG dải tên hộ; quán một hộ không có dải thì không vẽ (nút nổi cũ vẫn dùng)
    { const cu = tra; tra = { nhieu_ho: true, dang_ban: { ho: 2, ten: 'Sami 15', tong: 'xanh_thien_thanh', tu_luc: '' } };
      const mc = moMan(M.DaiHo, { chuong: 'CHUONG' }); await mc.on(); const co = mc.cac((n) => n.p.className === 'dai-ho' && js(n.p.children).includes('CHUONG')).length;
      tra = { nhieu_ho: false }; await nhipDinhKy[0](); await mc.on(); k('N10 nút 🔔 nằm trong dải tên hộ; quán một hộ → không dải, không nút', co === 1 && mc.chu().trim() === '', `${co} "${mc.chu()}"`); tra = cu; }
    const bhm = DOC('pages/BanHang/BanHangMoi.jsx');
    k('N8 màn Bán hàng báo giỏ theo số món và báo trống khi rời màn', /datCoGio\(gio\.length > 0\)/.test(bhm) && /=> \(\) => datCoGio\(false\)/.test(bhm));
    k('N9 Layout đặt dải trong khu đo chiều cao (--cao-dai)', /className="khu-dai">\s*<DaiMang \/>\s*<DaiHo chuong=\{laManBanHang\(location\.pathname\) && <NutChuong lop="chuong-dai" \/>\} \/>/.test(DOC('components/Layout.jsx')));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[P] đơn của hộ khác — ô PIN, gửi duyệt đích danh');
  await chay('P', async () => {
    const M = await dung("export * from './components/DonHoKhac.jsx'; export { default as Hop } from './components/HopHuyDon.jsx';");
    const kq = [];
    const Thu = ({ viec }) => { const { chay: c, oPin } = M.useDonHoKhac('xoá đơn'); return G.R.jsxs('div', { children: [G.R.jsx('button', { onClick: () => c(viec).then((r) => kq.push(['xong', r]), (e) => kq.push(['lỗi', e.message])), children: 'làm' }), oPin] }); };
    const thu = async (vai, duocLam, buoc) => {
      kq.length = 0; G.user = { role: vai };
      const gui = [];
      const m = moMan(Thu, { viec: async (them) => { gui.push(them); if (!them.pin && !them.pin_duyet) nem(HO_KHAC(duocLam)); if ((them.pin || them.pin_duyet) === '9999') nem({ code: vai === 'owner' ? 'PIN_CHU_QUAN_SAI' : 'PIN_DUYET_SAI', message: 'PIN sai' }); return { ok: 1 }; } });
      await m.on(); await m.bam('làm'); await buoc?.(m); return { gui, m };
    };
    let r = await thu('owner', true, async (m) => { k('P1 chủ quán: ô PIN ghi rõ đơn của hộ nào', m.chu().includes(`Đơn của ${TEN2} — gõ PIN chủ quán để xoá đơn`), m.chu()); await m.pin('2468'); });
    k('P2 gõ PIN → gửi lại CHÍNH việc đó kèm pin; kết quả mang tên hộ', js(r.gui) === js([{}, { pin: '2468' }]) && kq[0]?.[0] === 'xong' && kq[0][1].ten_ho_khac === 'Sami 15', js([r.gui, kq]));
    r = await thu('manager', true, async (m) => { k('P3 quản lý được trao: ô hỏi PIN duyệt', m.chu().includes('gõ PIN duyệt của bạn'), m.chu()); await m.pin('135790'); });
    k('P4 quản lý → gửi pin_duyet, không gửi pin', js(r.gui[1]) === js({ pin_duyet: '135790' }), js(r.gui));
    r = await thu('manager', false);
    k('P5 không có quyền → không hỏi PIN, trả lỗi về nơi gọi', r.gui.length === 1 && kq[0]?.[0] === 'lỗi' && !r.m.chu().includes('PIN'), js([r.gui, kq]));
    r = await thu('owner', true, async (m) => { await m.pin('9999'); k('P6 PIN sai → ô còn mở, chưa xong', m.chu().includes('PIN sai') && kq.length === 0, m.chu()); await m.bam('Huỷ'); });
    k('P7 đóng ô PIN → nơi gọi nhận lỗi "chưa làm gì" (nút không kẹt "Đang…")', kq.length === 1 && kq[0][0] === 'lỗi' && /Chưa làm gì/.test(kq[0][1]), js(kq));
    r = await thu('owner', true, async (m) => { await m.pin('2468'); });
    k('P7b gõ đúng rồi ô tự đóng → vẫn là XONG, không bị lời đóng ô đè', kq.length === 1 && kq[0][0] === 'xong', js(kq));

    // hộp Huỷ đơn
    const hop = async (vai, don, duocLam, buoc) => {
      G.user = { role: vai }; G.bao = [];
      const huy = [], xin = [], hoiAi = [];
      G.api = { ordersApi: { lyDoHuy: async () => ({ data: [{ ma: 'bam_nham', nhan: 'Bấm nhầm' }, { ma: 'khac', nhan: 'Khác' }] }),
        cancel: async (_id, b) => { huy.push(b); if (!b.pin && !b.pin_duyet) nem(HO_KHAC(duocLam)); return { hoan: { tien_mat: 75000 } }; } },
      viecApi: { nguoiDuyet: async (l) => { hoiAi.push(l); return { data: [{ username: 'chu', ten: 'Chủ', role: 'owner' }, { username: 'ha', ten: 'Hà', role: 'manager' }] }; }, xinHuy: async (b) => { xin.push(b); return { yeu_cau: { con_phut: 30 } }; } }, giaoHangApi: {} };
      const m = moMan(M.Hop, { don: { id: 5, code: 'HD0005', ...don }, dong() {}, xong() {} });
      await m.on(); await buoc(m, { huy, xin }); return { m, huy, xin, hoiAi };
    };
    let h = await hop('owner', {}, true, async (m) => { await m.bam('Bấm nhầm'); await m.bam('Huỷ đơn'); await m.pin('2468'); });
    k('P8 chủ quán huỷ đơn hộ khác: hỏi PIN một lần rồi huỷ, báo lấy tiền từ khay hộ ĐƠN', h.huy.length === 2 && h.huy[1].pin === '2468' && h.huy[1].ly_do_ma === 'bam_nham' && G.bao.some((b) => b[0] === 'xong' && b[1].includes(`lấy tiền từ khay ${TEN2}`)), js([h.huy, G.bao]));
    h = await hop('manager', {}, false, async (m) => {
      await m.bam('Bấm nhầm'); await m.bam('Huỷ đơn');
      k('P9 quản lý không có quyền → hộp đổi sang "Gửi duyệt", hết nút Huỷ, giữ lý do đã chọn', m.co('Gửi duyệt') && !m.co('Huỷ đơn') && m.chu().includes(`Đơn của ${TEN2}`), m.chu());
      await m.go('Người duyệt', 'ha'); await m.bam('Gửi duyệt');
    });
    k('P10 gửi xin loại huy_ho_khac đúng người đã chọn, đúng đơn, đúng lý do', h.xin.length === 1 && h.xin[0].loai === 'huy_ho_khac' && h.xin[0].nguoi_duyet === 'ha' && h.xin[0].order_id === 5 && h.xin[0].ly_do_ma === 'bam_nham' && h.hoiAi.includes('huy_ho_khac') && h.m.chu().includes('chờ duyệt (còn 30 phút)'), js(h.xin));
    h = await hop('manager', { giao: { cach_huy: { cach: 'chon_do_da_pha', duoc: true, chon_do: true } } }, false, async (m) => {
      await m.bam('Bấm nhầm'); await m.bam('Bỏ đi');   // bấm lần đầu = huỷ → máy chủ báo hộ khác
      k('P11 đơn đã pha: phải chọn lại đồ đã pha mới gửi duyệt được', m.khoa('Gửi duyệt'), m.chu());
      await m.bam('Bỏ đi'); await m.bam('Gửi duyệt');
    });
    k('P12 yêu cầu mang theo "bỏ đi"', h.xin[0]?.do_da_pha === 'bo_di', js(h.xin));
    h = await hop('manager', { kenh: { ten: 'GrabFood' } }, false, async (m) => { await m.bam('Sàn huỷ'); await m.bam('Đã pha — bỏ đi (ghi hao hụt)'); await m.bam('Huỷ đơn'); await m.bam('Gửi duyệt'); });
    k('P13 đơn sàn: yêu cầu mang "Sàn huỷ" + "bỏ đi"', h.xin[0]?.ly_do_ma === 'san_huy' && h.xin[0].do_da_pha === 'bo_di', js(h.xin));
    h = await hop('manager', { giao: { cach_huy: { cach: 'hoan_ngoai_may', duoc: true, chon_do: false, xac_nhan: 'mat_khau' } } }, false, async (m) => {
      G.api.ordersApi.cancel = async () => nem(HO_KHAC(false));
      await m.bam('Bấm nhầm'); await m.bam('Tiền mặt (từ két)'); await m.bam('Huỷ — đã hoàn tiền ngoài máy'); await m.pin('135790'); await m.bam('Gửi duyệt');
    });
    k('P14 đơn đã hoàn tiền ngoài máy: yêu cầu mang cách đã hoàn', h.xin[0]?.hoan_ngoai_may === 'tien_mat', js(h.xin));
    h = await hop('owner', {}, true, async (m, { huy }) => { G.api.ordersApi.cancel = async (_i, b) => { huy.push(b); return { hoan: { tien_mat: 5000 } }; }; await m.bam('Bấm nhầm'); await m.bam('Huỷ đơn'); });
    k('P15 đơn CÙNG hộ: huỷ một lần bấm, không hỏi PIN, câu báo như cũ (K5)', h.huy.length === 1 && !('pin' in h.huy[0]) && G.bao[0]?.[1].endsWith('tiền mặt từ két'), js([h.huy, G.bao]));

    const noi = { 'pages/Orders.jsx': [/chayHoKhac\(\(pin\) => ordersApi\.delete\(deleteOrder\.id, pin\)\)/, /chayHoKhac\(\(pin\) => api\.ghiTien\('\/damages'/, /\{oPinHoKhac\}/], 'pages/Refunds.jsx': [/chayHoKhac\(\(pin\) => refundsApi\.approve\(id, pin\)\)/, /\{oPinHoKhac\}/],
      'pages/Reports.jsx': [/chayHoKhac\(\(pin\) => api\.put\(`\/packages\/customer-packages\/\$\{kt\.cp\}\/cancel`[^\n]*\.\.\.pin \}/, /\{oPinHoKhac\}/] };
    const thieu = Object.entries(noi).flatMap(([f, ds]) => ds.filter((re) => !re.test(DOC(f))).map((re) => `${f} ${re}`));
    k('P16 xoá hẳn · đền · duyệt hoàn ví · kết thúc gói đều đi qua ô PIN hộ khác', thieu.length === 0, js(thieu));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K] két hai khay ở Đối soát');
  await chay('K', async () => {
    const M = await dung("export { default as KetHo } from './components/KetHo.jsx';");
    const dong = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ', soNguyen = (v) => (/^\s*\d+\s*$/.test(String(v)) ? Number(String(v).trim()) : null);
    const ghi = [];
    const khay = (them) => ({ trang_thai: 'chua_dem', cac_ca: [], lich_su: [], so_theo_so: null, sau_dem: null, moc: null, tien_mat: 0, dang_ban: false, ...them });
    const kq = { tu: '2026-12-26', hom_nay: '2026-12-26', ket_ho: [khay({ ho: 1, ten_ho: 'Tứ Quý Đường', tien_mat: 225000, so_theo_so: 425000, moc: { ky: '2026-12-26', de_lai: 200000, mo_ket: true } }), khay({ ho: 2, ten_ho: 'Sami 15', dang_ban: true, tien_mat: 75000, so_theo_so: 225000, moc: { ky: '2026-12-26', de_lai: 150000, mo_ket: true } })],
      khay_rut: [{ ho: 1, ten_ho: 'Tứ Quý Đường', tu_luc: '2026-12-26T12:00:05', ket_may: 425000, so_hien_tai: 413000, cho_dem: true }] };
    const P = { kq, KET: { chua_dem: ['chưa đếm két'], lech: ['LỆCH', 'red'], khop: ['khớp'] }, dong, soNguyen, duocGhi: true, dangGhi: false, ghi: (than, xong, duong) => ghi.push([than, duong]) };
    G.bao = [];
    let m = moMan(M.KetHo, P); await m.on();
    k('K1 khay đã rút: chờ đếm + số máy tính lúc rút + số bây giờ', /TỨ QUÝ ĐƯỜNG · 2026-12-26: chờ đếm/.test(m.chu()) && m.chu().includes('Máy tính lúc rút khay 12:00: 425.000đ') && m.chu().includes('Trong khay bây giờ phải có 413.000đ'), m.chu());
    await m.go('Tiền đếm được — Tứ Quý Đường', '412000'); await m.go('Để lại trong khay — Tứ Quý Đường', '200000'); await m.bam('Lưu số két', 0);
    k('K2 đếm khay đã rút → gửi đúng khay HỘ 1', ghi.length === 1 && js(ghi[0][0]) === js({ loai: 'ket', ky: '2026-12-26', khay: 1, so_tien: 412000, de_lai: 200000 }), js(ghi));
    ghi.length = 0;
    await m.go('Tiền đếm được — Sami 15', '225000'); await m.go('Để lại trong khay — Sami 15', '0'); await m.bam('Lưu số két', 1);
    k('K3 đếm khay đang bán → cửa đếm két như cũ, đúng ngày đang xem', js(ghi[0]?.[0]) === js({ loai: 'ket', ky: '2026-12-26', khay: 2, so_tien: 225000, de_lai: 0 }) && ghi[0][1] === undefined, js(ghi));
    ghi.length = 0; await m.go('Tiền đếm được — Sami 15', '225.000'); await m.bam('Lưu số két', 1);
    k('K4 số có dấu chấm → báo, không gửi', ghi.length === 0 && G.bao.length === 1, js([ghi, G.bao]));
    m = moMan(M.KetHo, { ...P, kq: { ...kq, tu: '2026-12-25' } }); await m.on();
    k('K5 xem ngày cũ: khay đang rút của hôm nay không lẫn vào', !m.chu().includes('chờ đếm') && !m.chu().includes('Máy tính lúc rút'), m.chu());
    m = moMan(M.KetHo, { ...P, duocGhi: false }); await m.on();
    k('K6 không có quyền ghi → không ô nhập', m.cac((n) => n.the === 'input').length === 0);
    const ca = (luc, dem, so) => ({ luc, so_dem: dem, so_theo_so: so, chenh: dem - so, de_lai: 0, nguoi: 'lan', trang_thai: dem === so ? 'khop' : 'lech' });
    m = moMan(M.KetHo, { ...P, kq: { ...kq, khay_rut: [], ket_ho: [khay({ ho: 1, ten_ho: 'A', trang_thai: 'lech', cac_ca: [ca('2026-12-26T12:05:00', 412000, 413000), ca('2026-12-26T20:00:00', 50000, 50000)] })] } }); await m.on();
    k('K7 đếm nhiều ca: mỗi ca một dòng, chênh từng ca', m.chu().includes('12:05 đếm 412.000đ · sổ 413.000đ · chênh -1.000đ') && m.chu().includes('20:00 đếm 50.000đ · sổ 50.000đ · chênh 0đ'), m.chu());
    const dem = ca('2026-12-26T12:05:00', 412000, 412000);
    m = moMan(M.KetHo, { ...P, kq: { ...kq, khay_rut: [], ket_ho: [khay({ ho: 2, ten_ho: 'Sami 15', dang_ban: true, trang_thai: 'khop', cac_ca: [dem], sau_dem: 53000 })] } }); await m.on();
    k('K9 khay đang bán đếm xong mà còn bán tiếp → nói trong khay phải có bao nhiêu', m.chu().includes('trong khay phải có 53.000đ'), m.chu());
    m = moMan(M.KetHo, { ...P, kq: { ...kq, ket_ho: [khay({ ho: 1, ten_ho: 'A', trang_thai: 'khop', cac_ca: [dem], sau_dem: 130000 })], khay_rut: [{ ho: 1, ten_ho: 'A', tu_luc: '2026-12-26T12:00:05', ket_may: null, so_hien_tai: 130000, cho_dem: true }] } }); await m.on();
    k('K10 khay đã rút, đếm rồi còn thu thêm → chờ đếm lại, số phải có hiện ĐÚNG một lần, không nhắc số lúc rút đã cũ', /· 2026-12-26: chờ đếm/.test(m.chu()) && m.chu().split('130.000đ').length === 2 && m.chu().includes('sau lần đếm') && !m.chu().includes('Máy tính lúc rút'), m.chu());
    m = moMan(M.KetHo, { ...P, kq: { ...kq, khay_rut: [{ ho: 1, ten_ho: 'A', tu_luc: '2026-12-25T12:00:05', ket_may: null, so_hien_tai: 77000, cho_dem: false }], ket_ho: [khay({ ho: 1, ten_ho: 'A', so_theo_so: 77000, moc: { ky: '2026-12-25', de_lai: 77000 } })] } }); await m.on();
    k('K11 khay đã đếm hôm trước, không có tiền mới → "đã đếm lần trước" + số trong khay, không báo "chưa đếm"', m.chu().includes('đã đếm lần trước') && m.chu().includes('77.000đ') && !m.chu().includes('chưa đếm'), m.chu());
    const hq = { ...kq, tu: '2026-12-25' };
    m = moMan(M.KetHo, { ...P, kq: hq }); await m.on(); ghi.length = 0;
    k('K14 xem ngày cũ: mỗi khay một cặp ô nhập', m.cac((n) => n.the === 'input').length === 4, String(m.cac((n) => n.the === 'input').length));
    await m.go('Tiền đếm được — Tứ Quý Đường', '1000'); await m.go('Để lại trong khay — Tứ Quý Đường', '0'); await m.bam('Lưu số két', 0);
    k('K12 xem ngày cũ: khay nào cũng đếm bù được, ghi vào ngày đang xem', js(ghi[0]?.[0]) === js({ loai: 'ket', ky: '2026-12-25', khay: 1, so_tien: 1000, de_lai: 0 }), js(ghi));
    k('K13 lưu xong ô nhập trống lại (bấm lần nữa không ghi lặp)', m.cac((n) => n.the === 'input').every((n) => n.p.value === ''), js(m.cac((n) => n.the === 'input').map((n) => n.p?.value)));
    const ds = DOC('components/DoiSoat.jsx');
    k('K8 Đối soát: chỉ hai khay mới dùng thẻ mới, một khay giữ thẻ cũ', /kq\.ket_ho && <KetHo /.test(ds) && /kq\.ket && !kq\.ket_ho && \(/.test(ds));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] thẻ Hộ kinh doanh');
  await chay('S', async () => {
    const M = await dung("export { default as The } from './pages/CaiDat/HoKinhDoanh.jsx';");
    G.user = { role: 'owner' }; G.bao = [];
    const put = [], doi = [], hoi = []; let dongY = true;
    const H1 = { id: 1, ten_ho_kd: 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG', dang_dung: true, ma_so_thue: '01', dia_chi: 'LK4', tong: 'do_son', tien_dau_ket: 0, co_cong: true };
    const H2 = { id: 2, ten_ho_kd: TEN2, dang_dung: true, ma_so_thue: '', dia_chi: 'LK5', tong: 'xanh_thien_thanh', tien_dau_ket: 0, co_cong: false };
    const sv = { ho: [H1, H2], cac_tong: [{ ma: 'do_son', ten: 'Đỏ son' }, { ma: 'hong_pastel', ten: 'Hồng pastel' }, { ma: 'xanh_thien_thanh', ten: 'Xanh thiên thanh' }], dong_bill: false, co_gio_do: false, lich: [], mac_dinh: 1, doi_tay: null, dang_ban: { ho: 1, theo: 'mac_dinh' } };
    G.api = { hoApi: { tai: async () => ({ ...sv }), tuyChinh: async (b) => { put.push(b); }, nhatKy: async () => ({ data: [{ id: 1, tu_ho: 1, sang_ho: 2, luc: '2026-12-26T12:00:05', theo: 'lich', nguoi: 'Lịch tự đổi', ket_may: 425000 }] }),
      doiTay: async (b) => { doi.push(b); return { canh_bao: 'Khách App không chuyển khoản được' }; } } };
    global.window = { confirm: (c) => { hoi.push(c); return dongY; } };
    let m = moMan(M.The); await m.on();
    k('S1 hộ chưa có cổng chuyển khoản → cảnh báo ngay tại hộ đó (chỉ hộ 2)', m.cac((n) => n.p.role === 'alert' && /chưa có cổng nhận chuyển khoản/.test(chuCua(n))).length === 1, m.chu().slice(0, 300));
    await m.bam('Hồng pastel', 1); await m.pin('2468');
    k('S2 chọn tông cho hộ 2 → gửi đúng hộ, đúng mã, kèm PIN', js(put[0]) === js({ ho: 2, tong: 'hong_pastel', pin: '2468' }), js(put));
    await m.go('Tiền đầu két SAMI 15', '150000'); await m.bam('Lưu'); await m.pin('2468');
    k('S3 tiền đầu két → số nguyên, đúng hộ', js(put[1]) === js({ ho: 2, tien_dau_ket: 150000, pin: '2468' }), js(put));
    m.cac((n) => n.the === 'input' && n.p.type === 'checkbox' && 'checked' in n.p).filter((n) => n.p.checked === false).at(-1).p.onChange(); await m.on(); await m.pin('2468');
    k('S4 bật công tắc dòng hộ trên bill', js(put[2]) === js({ dong_bill: true, pin: '2468' }), js(put));
    sv.dong_bill = true; m = moMan(M.The); await m.on();
    k('S5 bật mà hộ 2 thiếu MST → nói đúng hộ, đúng ô thiếu', /Hộ 2 · SAMI 15 còn thiếu: mã số thuế —/.test(m.chu()) && !/Hộ 1 · [^·]* còn thiếu/.test(m.chu()), m.chu().slice(-400));
    await m.bam('Xem');
    k('S6 nhật ký đổi hộ: giờ · từ → sang · ai · két máy tính', /12:00 26\/12 · TỨ QUÝ ĐƯỜNG → SAMI 15 · Lịch tự đổi · két máy tính 425\.000đ/.test(m.chu()), m.chu().slice(-300));
    await m.bam('Đổi ngay sang SAMI 15'); await m.pin('2468');
    k('S7 "Đổi ngay" khi không quầy nào có giỏ: không hỏi thêm; báo cảnh báo chuyển khoản của máy chủ', hoi.length === 0 && doi.length === 1 && doi[0].ho === 2 && G.bao.some((b) => b[0] === 'loi' && js(b).includes('không chuyển khoản được')), js([hoi, doi, G.bao]));
    sv.co_gio_do = true; dongY = false; doi.length = 0;
    await m.bam('Đổi ngay sang SAMI 15');
    k('S8 quầy đang có giỏ dở → nói đơn đó sẽ tính cho hộ mới; không đồng ý thì dừng trước ô PIN', hoi.length === 1 && hoi[0].includes('giỏ dở') && hoi[0].includes(TEN2) && doi.length === 0 && m.cac((n) => n.the === 'form' && n.p.className === 'hoi-pin').length === 0, js(hoi));
    sv.ho = [H1, { ...H2, dang_dung: false }]; m = moMan(M.The); await m.on();
    k('S9 quán một hộ: không tông, không tiền đầu két, không nhật ký (K5)', !/Tông màu|Tiền đầu két|Nhật ký đổi hộ/.test(m.chu()), m.chu().slice(-300));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] dòng hộ trên bill');
  await chay('B', async () => {
    const M = await dung("export { dungHoaDon, HOA_DON_MAU_QUEN } from './utils/hoaDon.js'; export { HoaDonTo } from './components/InvoicePreview.jsx';");
    const DAI = 'HỘ KINH DOANH SAMI 15 · MST 0987654321 · LK4 - 131 Trương Định, phường Tương Mai, thành phố Hà Nội';
    const hd = (dong_ho) => ({ ...M.HOA_DON_MAU_QUEN, quan: { ...M.HOA_DON_MAU_QUEN.quan, ...(dong_ho ? { dong_ho } : {}) } });
    const ve = (h, lien) => { const m = moMan(M.HoaDonTo, { to: M.dungHoaDon(h, {}, { lien }) }); return { chu: m.chu(), o: m.cac((n) => n.the === 'div' && n.con.length === 1 && n.con[0] === DAI)[0] }; };
    const co = ve(hd(DAI), 'khach'), luu = ve(hd(DAI), 'luu'), khong = ve(hd(''), 'khach');
    k('B1 máy chủ gửi dòng hộ → tờ khách và tờ lưu in NGUYÊN câu', !!co.o && !!luu.o, co.chu.slice(0, 200));
    k('B2 dòng dài xuống dòng, không cắt "…"', !!co.o && co.o.p.style.overflowWrap === 'anywhere' && !('textOverflow' in co.o.p.style) && !('whiteSpace' in co.o.p.style), js(co.o?.p.style));
    k('B3 tên quán vẫn đứng trước dòng hộ', co.chu.indexOf('TỨ QUÝ ĐƯỜNG') >= 0 && co.chu.indexOf('TỨ QUÝ ĐƯỜNG') < co.chu.indexOf(DAI));
    k('B4 công tắc tắt (máy chủ không gửi) → bill y như cũ (K5)', !khong.o && js(M.dungHoaDon(hd(''), {}).dau) === js(M.dungHoaDon(M.HOA_DON_MAU_QUEN, {}).dau) && !('dong_ho' in M.dungHoaDon(hd(''), {}).dau));
  });
}

main().then(() => { console.log(`\n${C.dam}DONVI-1b màn: ${dat} đạt · ${hong} hỏng${C.het}`); process.exit(hong ? 1 : 0); })
  .catch((e) => { console.error('Bài thử sập:', e); console.log(`DONVI-1b màn: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
