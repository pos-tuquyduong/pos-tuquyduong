#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DT-LUI-1 — (A) điện thoại: màn nào KHÔNG nằm trên thanh dưới cũng có nút ← quay lại (dùng lại NutLui) ·
 *  (B) iPhone không tự phóng to khi chạm ô nhập: mọi ô nhập / chọn / chữ dài ở điện thoại cỡ chữ ≥ 16 px.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (Kho · Quản lý · Đơn App · Trạm in · Báo cáo chưa có NutLui; `.input, .select` điện thoại còn 0.85rem).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DTLUI1.js [--goc <thư mục gốc bản sao>]      (in "SỐ CA" và "n đạt · m hỏng")
 *  CÁCH KIỂM (nói thẳng): ← = ĐỌC CẤU TRÚC nguồn JSX (đã bỏ chú thích) + dựng THẬT `quyetDinhLui` / `dungMenu` bằng esbuild; CSS = bộ đọc
 *  chép từ thu_GIAODIEN5 (có thêm cờ !important). KHÔNG dựng màn bằng trình duyệt, KHÔNG đo cỡ chữ tính ra trên iPhone thật — bộ đọc chỉ hiểu selector
 *  NGUYÊN VĂN và media min/max-width; chủ quán thử tay A5.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const CL = (...p) => path.join(GOC, 'client', 'src', ...p);
const DOCCL = (...p) => { try { return fs.readFileSync(CL(...p), 'utf8'); } catch { return ''; } };
const DOCGOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);

// ── bộ đọc CSS (cùng khuôn thu_GIAODIEN5, thêm cờ !important ở phần tử thứ 3 của mỗi khai báo) ──
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
function khoiNgoac(s, a) { let sau = 1, j = a + 1; while (j < s.length && sau > 0) { if (s[j] === '{') sau++; else if (s[j] === '}') sau--; j++; } return j; }
function phanTich(css, dk = '') {
  const s = boChuThich(css), ra = [];
  let i = 0;
  while (i < s.length) {
    const a = s.indexOf('{', i), cham = s.indexOf(';', i);
    if (a < 0) break;
    if (cham >= 0 && cham < a && /^\s*@/.test(s.slice(i, cham))) { i = cham + 1; continue; }
    const dau = s.slice(i, a).trim(), j = khoiNgoac(s, a), than = s.slice(a + 1, j - 1);
    if (/^@media\b/i.test(dau)) ra.push(...phanTich(than, dau.replace(/\s+/g, ' ').replace(/\(\s*([\w-]+)\s*:\s*/g, '($1: ').replace(/\s*\)/g, ')').toLowerCase()));
    else if (!dau.startsWith('@')) {
      ra.push({ dk, chon: dau.split(',').map((x) => x.trim()),
        khai: than.split(';').map((d) => { const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d); return m ? [m[1].toLowerCase(), m[2].replace(/\s*!important\s*$/i, '').trim(), /!important\s*$/i.test(m[2])] : null; }).filter(Boolean) });
    }
    i = j;
  }
  return ra;
}
function apDung(dk, rong) {
  if (!dk) return true;
  const m = /^@media\s+(.*)$/.exec(dk);
  if (!m) return false;
  return m[1].split(/\s+and\s+/).every((c) => { const x = /^\(\s*(min|max)-width\s*:\s*(\d+(?:\.\d+)?)px\s*\)$/.exec(c.trim()); return !!x && (x[1] === 'min' ? rong >= Number(x[2]) : rong <= Number(x[2])); });
}
/** giá trị hiệu lực + cờ !important của `tt` cho selector NGUYÊN VĂN `chon` ở bề rộng `rong`: !important thắng không-!important; cùng loại thì câu sau thắng. */
function giaTriQT(luat, chon, tt, rong = 1280) {
  let kq;
  for (const r of luat) if (r.chon.includes(chon) && apDung(r.dk, rong)) for (const [p, v, qt] of r.khai) if (p === tt && !(kq && kq.qt && !qt)) kq = { v, qt };
  return kq;
}
const L = (v) => String(v ?? '').toLowerCase().replace(/\s+/g, ' ');
/** cỡ chữ đổi ra px: "16px" · "1rem" / "0.85rem" (×16) · "1em" (×16, gốc 16) ; khác → NaN */
const raPx = (v) => { const m = /^(-?\d+(?:\.\d+)?)(px|rem|em)$/.exec(L(v)); return m ? Number(m[1]) * (m[2] === 'px' ? 1 : 16) : NaN; };

// ── đọc JS: bỏ chú thích rồi dò ──
const boChuThichJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{(])\/\/.*$/gm, '$1');
const dem = (src, mau) => (boChuThichJs(src).match(mau) || []).length;

function dung(noiDung) {   // dựng module thật bằng esbuild (thư viện lấy ở kho thật; MÃ NGUỒN đọc ở GOC)
  const NM = fs.existsSync(path.join(GOC, 'client', 'node_modules')) ? path.join(GOC, 'client', 'node_modules') : path.join(__dirname, '..', 'client', 'node_modules');
  const esbuild = require(path.join(NM, 'esbuild'));
  const kq = esbuild.buildSync({ stdin: { contents: noiDung, resolveDir: path.join(GOC, 'client'), loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node',
    jsx: 'automatic', nodePaths: [NM], loader: { '.png': 'dataurl', '.svg': 'dataurl', '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent' });
  const mo = { exports: {} };
  const nho = { getItem: () => null, setItem() {}, removeItem() {} };
  if (typeof globalThis.localStorage === 'undefined') { globalThis.localStorage = nho; globalThis.sessionStorage = nho; }
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const thuDung = (noiDung, dongBo) => { try { return [dung(noiDung), '']; } catch (e) { return [dongBo, String(e.message).split('\n')[0]]; } };

/** Mọi thẻ <input|select|textarea …> trong mã (đã bỏ chú thích), kể cả thẻ trải nhiều dòng: [{ tag, dong, fontSize }] — chỉ những thẻ có fontSize nội dòng. */
function oNhapNoiDong(src) {
  const s = src.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[\s;,{(])\/\/.*$/gm, (_, a) => a), ra = [];   // bỏ chú thích NHƯNG giữ số dòng (báo đúng dòng thật)
  for (const m of s.matchAll(/<(input|select|textarea)\b/g)) {
    let i = m.index + m[0].length, sau = 0;
    for (; i < s.length; i++) { const c = s[i]; if (c === '{') sau++; else if (c === '}') sau--; else if (c === '>' && sau === 0 && s[i - 1] !== '=') break; }
    const fm = /fontSize:\s*([^,}]+)/.exec(s.slice(m.index, i));
    if (fm) ra.push({ tag: m[1], dong: s.slice(0, m.index).split('\n').length, fontSize: fm[1].trim().replace(/^['"`]|['"`]$/g, '') });
  }
  return ra;
}

// ── bảng A1: MỌI đường (route) của App.jsx xếp loại — đường mới chưa có trong bảng → bài ĐỎ, buộc người sau xếp loại ──
//   thanh-duoi = nằm trên thanh dưới điện thoại (đối chiếu dungMenu thật) · chuyen = <Navigate> (không có màn) · lui = màn có NutLui
const BANG_ROUTE = {
  '': 'thanh-duoi', customers: 'thanh-duoi', orders: 'thanh-duoi', 'hom-nay': 'thanh-duoi',
  balance: 'chuyen', registrations: 'chuyen', sync: 'chuyen',
  settings: 'lui', 'discount-codes': 'lui', refunds: 'lui', 'invoice-settings': 'lui', 'don-thu': 'lui', 'trang-thai-quan': 'lui', 'giao-hang': 'lui',   // 6 màn GIAO-DIEN-5
  'nhat-ky-hoat-dong': 'lui',                                                                                                // NHAT-KY-1: màn con của Quản lý, ← về /quan-ly cố định (khuôn Nhật ký Cài đặt)
  'nhat-ky-cai-dat': 'lui',                                                                                                  // NHATKY-CAIDAT-1: màn con của Quản lý, ← về /quan-ly cố định (khuôn Đơn thu)
  viec: 'lui',                                                                                                               // VIEC-DUYET-1: mục "Việc & duyệt" ở ngăn "Thêm" → màn con có ←
  kho: 'lui', 'quan-ly': 'lui', 'tram-in': 'lui', reports: 'lui',                                                         // DT-LUI-1
  'thong-bao': 'lui',                                                                                                         // THONG-BAO-KM-1: màn Thông báo cho khách (← Quản lý)
  'don-app': 'chuyen',                                                                                                       // DON-GOP-1: màn Đơn App gộp vào 📦 Đơn (thanh dưới) — /don-app chỉ còn <Navigate>, hết màn con cần ←
};
const TIEN_TO_THANH_DUOI = { '': '/', customers: '/customers', orders: '/orders', 'hom-nay': '/hom-nay' };
// màn 'lui' → [file, có chiDienThoai?, den]: `den` = nơi tới khi KHÔNG có màn trước (mở bằng đường dẫn / tải lại) — KHÔNG được là chính màn đó (nút chết).  Kho / Quản lý có lối trên thanh trái ở máy tính → ← chỉ ở điện thoại; Trạm in + Báo cáo (/reports) không có lối → ← mọi cỡ
const MAN_MOI = [
  ['Việc & duyệt', ['pages', 'Viec', 'index.jsx'], true, '/'],   // VIEC-DUYET-1
  ['Kho', ['pages', 'Kho', 'TrangKho.jsx'], true, '/'],
  ['Quản lý', ['pages', 'QuanLy', 'QuanLy.jsx'], true, '/'],
  ['Trạm in', ['pages', 'TramIn', 'index.jsx'], false, '/'],
  ['Báo cáo (/reports)', ['pages', 'Reports.jsx'], false, '/hom-nay'],
];

async function main() {
  const css = DOCCL('index.css'), luat = phanTich(css), G = (c, t, w) => giaTriQT(luat, c, t, w);
  const nl = DOCCL('components', 'NutLui.jsx'), nlJs = boChuThichJs(nl);

  muc('0 · bộ đọc tự thử (K3: bài không tự xanh oan)');
  const lt = phanTich('.a{font-size:1rem}@media (max-width: 768px){.a{font-size:0.85rem !important}.b{font-size:16px}}');
  k('0a bộ đọc CSS: ≤ 768 áp, 769 không; !important thắng câu sau không-!important', G.call(null, '.a', 'font-size', 390) === undefined && giaTriQT(lt, '.a', 'font-size', 390)?.v === '0.85rem' && giaTriQT(lt, '.a', 'font-size', 390)?.qt === true && giaTriQT(lt, '.a', 'font-size', 769)?.v === '1rem' && giaTriQT(lt, '.a', 'font-size', 769)?.qt === false
    && giaTriQT(phanTich('.a{font-size:20px !important}.a{font-size:10px}'), '.a', 'font-size')?.v === '20px');
  k('0b đổi cỡ chữ ra px: 16px · 1rem → 16; 0.99rem → 15,84; 15px → 15; chữ lạ → NaN (ngưỡng 16 phải phân biệt ngay trên / ngay dưới)', raPx('16px') === 16 && raPx('1rem') === 16 && raPx('0.99rem') < 16 && raPx('15px') < 16 && raPx('16.01px') > 16 && Number.isNaN(raPx('inherit')));
  k('0c bộ dò ô nhập nội dòng: bắt thẻ trải nhiều dòng + style trong {} ; bỏ qua thẻ trong chú thích', (() => {
    const ds = oNhapNoiDong('<input\n  type="text"\n  style={{ fontSize: \'0.8rem\', width: 1 }}\n/>\n// <input style={{ fontSize: 9 }} />\n<div style={{ fontSize: 10 }}/>\n<select style={{ fontSize: "0.95rem" }}>');
    return ds.length === 2 && ds[0].fontSize === '0.8rem' && ds[0].dong === 1 && ds[1].tag === 'select';
  })());

  // ═══ A · nút ← ═══
  muc('A · nút ← quay lại ở màn KHÔNG nằm trên thanh dưới (dùng lại components/NutLui.jsx)');
  const [mNL, loiNL] = thuDung(`export { quyetDinhLui } from ${JSON.stringify(CL('components', 'NutLui.jsx'))};`, {});
  const qd = typeof mNL.quyetDinhLui === 'function' ? mNL.quyetDinhLui : () => 'chua-dung-duoc';
  k('A0a quyetDinhLui GIỮ NGUYÊN khi KHÔNG truyền veTruoc (luồng hợp lệ cũ — 6 màn GIAO-DIEN-5): trước = đích → -1 · khác đích / không có → đích · tiền tố không tính',
    qd('/quan-ly', '/quan-ly') === -1 && qd('/settings', '/quan-ly') === '/quan-ly' && qd(null, '/quan-ly') === '/quan-ly' && qd('/quan-ly-abc', '/quan-ly') === '/quan-ly' && qd('/orders?a=1', '/orders') === -1, loiNL);
  k('A0b quyetDinhLui(…, veTruoc = true): CÓ màn trước (bất kỳ, kể cả khác đích) → -1 (về đúng chỗ vừa ở); KHÔNG có (mở bằng đường dẫn / tải lại: null · undefined · "") → đi tới đích',
    qd('/', '/', true) === -1 && qd('/orders?code=1', '/', true) === -1 && qd('/quan-ly', '/', true) === -1 && qd(null, '/', true) === '/' && qd(undefined, '/', true) === '/' && qd('', '/', true) === '/', loiNL);
  k('A0c veTruoc = false (nói rõ) cũng giữ luật cũ — chỉ cờ BẬT mới đổi', qd('/orders', '/', false) === '/' && qd('/', '/', false) === -1, loiNL);
  k('A0d NutLui nhận prop veTruoc + chiDienThoai; bấm ← gọi useLui → navigate(quyetDinhLui(duongTruoc, den, veTruoc), { replace: true }) (không navigate(-1) trần; đi thẳng tới đích thì thế chỗ — KHO-GON-3); aria-label vẫn "Quay lại <ten>"',
    /function NutLui\(\{[^}]*\bveTruoc\b[^}]*\}\)/.test(nlJs) && /function NutLui\(\{[^}]*\bchiDienThoai\b[^}]*\}\)/.test(nlJs) && /const ve = useLui\(den, veTruoc\);/.test(nlJs) && /navigate\(quyetDinhLui\(duongTruoc, den, veTruoc\), \{ replace: true \}\)/.test(nlJs) && !/navigate\(-1\)/.test(nlJs) && /aria-label=\{`Quay lại \$\{ten\}`\}/.test(nlJs));
  k('A0e chiDienThoai thêm lớp nut-lui-dt vào NÚT (cùng lớp nut-lui, không viết nút mới)', /className=\{`nut-lui\$\{chiDienThoai \? ' nut-lui-dt' : ''\}`\}/.test(nlJs) || /className=\{chiDienThoai \? 'nut-lui nut-lui-dt' : 'nut-lui'\}/.test(nlJs));
  const sel = '.nut-lui.nut-lui-dt', dtCss = (w) => L(G(sel, 'display', w)?.v);
  k('A0f CSS nut-lui-dt: điện thoại 390 và biên 768 → hiện (inline-flex) · máy tính bảng 769 / 820 / 1280 → ẩn (none)', dtCss(390) === 'inline-flex' && dtCss(768) === 'inline-flex' && dtCss(769) === 'none' && dtCss(820) === 'none' && dtCss(1280) === 'none', [390, 768, 769, 1280].map(dtCss).join(' | '));
  k('A0g nút ← thường (không chiDienThoai) giữ nguyên: .nut-lui hiện ở cả 390 và 1280 (6 màn cũ không đổi)', L(G('.nut-lui', 'display', 390)?.v) === 'inline-flex' && L(G('.nut-lui', 'display', 1280)?.v) === 'inline-flex');

  const app = boChuThichJs(DOCCL('App.jsx'));
  const route = [...app.matchAll(/<Route\b[^>]*\b(?:path="([^"]*)"|(index))/g)].map((m) => m[1] ?? '').filter((p) => p !== '/' && p !== '/login' && p !== '*' && !p.startsWith('/man-khach') && !p.startsWith('/tram-in/ve'));
  const lac = route.filter((p) => !(p in BANG_ROUTE));
  k('A1a bảng route: MỌI <Route> trong App.jsx (trừ đăng nhập / màn khách / trang vẽ trạm in / *) đã được xếp loại trong bài này — đường mới chưa xếp → đỏ', route.length >= 17 && lac.length === 0, `${route.length} đường; chưa xếp: ${lac.join(', ')}`);
  const [mMenu, loiMenu] = thuDung(`export { dungMenu } from ${JSON.stringify(CL('pages', 'QuanLy', 'menu.js'))};`, {});
  const tdt = typeof mMenu.dungMenu === 'function' ? mMenu.dungMenu(() => true).dienThoai.map((m) => m.to).filter(Boolean) : [];
  const thanhDuoi = Object.entries(BANG_ROUTE).filter(([, l]) => l === 'thanh-duoi').map(([p]) => TIEN_TO_THANH_DUOI[p]);
  k('A1b mọi màn xếp "thanh-duoi" THẬT SỰ nằm trên thanh dưới điện thoại (dungMenu dựng thật: Hôm nay · Đơn · Bán hàng · Khách)', thanhDuoi.length === 4 && thanhDuoi.every((t) => tdt.includes(t)), `thanh dưới: ${tdt.join(' ')} ${loiMenu}`);
  const themMenu = typeof mMenu.dungMenu === 'function' ? mMenu.dungMenu(() => true).them.map((m) => m.to).filter(Boolean) : [];
  k('A1c mọi mục ngăn "Thêm" có route CÓ màn con có ←: Việc · Kho · Giao hàng · Quản lý đều xếp "lui"; Đơn App đã gộp vào Đơn (DON-GOP-1) → ngăn "Thêm" KHÔNG còn /don-app (màn Khách là hành động, không có route)', ['/viec', '/kho', '/giao-hang', '/quan-ly'].every((t) => themMenu.includes(t) && BANG_ROUTE[t.slice(1)] === 'lui') && !themMenu.includes('/don-app') && BANG_ROUTE['don-app'] === 'chuyen' && themMenu.length === 4, themMenu.join(' '));
  const khongThanh = Object.entries(BANG_ROUTE).filter(([, l]) => l === 'lui').map(([p]) => p);
  const MAN_CU = [['Mã giảm giá', ['pages', 'DiscountCodes.jsx']], ['Hoàn tiền', ['pages', 'Refunds.jsx']], ['Mẫu hoá đơn', ['pages', 'InvoiceSettings.jsx']], ['Đơn thu', ['pages', 'DonThu.jsx']], ['Trạng thái quán', ['pages', 'BanThat', 'BanThat.jsx']], ['Cài đặt', ['pages', 'Settings.jsx']], ['Giao hàng', ['pages', 'GiaoHang', 'index.jsx']], ['Thông báo cho khách', ['pages', 'ThongBaoKhach', 'index.jsx']], ['Nhật ký Cài đặt', ['pages', 'NhatKyCaiDat', 'index.jsx']], ['Nhật ký hoạt động', ['pages', 'QuanLy', 'NhatKyHoatDong.jsx']]];   // + NHATKY-CAIDAT-1   // + THONG-BAO-KM-1: màn con của Quản lý, đích cố định như Mã giảm giá
  k('A1d 10 màn đích cố định (6 màn GIAO-DIEN-5 + Trạng thái quán BAN-THAT-1 + Thông báo cho khách THONG-BAO-KM-1 + Nhật ký Cài đặt NHATKY-CAIDAT-1 + Nhật ký hoạt động NHAT-KY-1) có NutLui và KHÔNG dùng veTruoc (luồng hợp lệ cũ giữ đúng đích cố định)', MAN_CU.every(([, f]) => /<NutLui\b/.test(boChuThichJs(DOCCL(...f))) && !/<NutLui\b[^>]*\bveTruoc\b/.test(boChuThichJs(DOCCL(...f)))), '');
  k('A1e số màn "lui" trong bảng = 10 màn đích cố định + 5 màn mới (DT-LUI-1 + Việc & duyệt — VIEC-DUYET-1; Đơn App gộp vào Đơn — DON-GOP-1)', khongThanh.length === MAN_CU.length + MAN_MOI.length, `${khongThanh.length}`);

  for (const [ten, f, chiDt, denDung] of MAN_MOI) {
    const src = boChuThichJs(DOCCL(...f));
    const nut = [...src.matchAll(/<NutLui\b[^>]*>/g)].map((m) => m[0]);
    const tat = nut.length > 0 && nut.every((n) => /\bveTruoc\b/.test(n) && /\bden="\/[a-z-]*"/.test(n) && /\bten="[^"]+"/.test(n));
    k(`A2 ${ten}: có <NutLui den=… ten=… veTruoc> và import NutLui`, tat && /import NutLui\b/.test(src), `${nut.length} nút`);
    k(`A2 ${ten}: MỌI nút có den="${denDung}" (nơi tới khi không có màn trước; đổi sang chính màn này = nút chết sau khi tải lại)`, nut.length > 0 && nut.every((n) => new RegExp(`\\bden="${denDung}"`).test(n)), nut.join(' '));
    k(`A2 ${ten}: ${chiDt ? 'có chiDienThoai (máy tính đã có lối ở thanh trái — giữ nguyên)' : 'KHÔNG chiDienThoai (không có lối ở thanh trái → ← mọi cỡ màn)'}`, nut.length > 0 && nut.every((n) => /\bchiDienThoai\b/.test(n) === chiDt));
  }
  const kho = boChuThichJs(DOCCL('pages', 'Kho', 'TrangKho.jsx'));
  k('A2a Kho: ← nằm TRONG khối tiêu đề, đứng TRÁI tên màn "Kho" (<div className="tieu-de-hang"><NutLui … /><TieuDeMan …)', /<div className="tieu-de-hang"><NutLui\b[^>]*\/><TieuDeMan icon=\{Warehouse\} ten="Kho" \/><\/div>/.test(kho));
  const ql = boChuThichJs(DOCCL('pages', 'QuanLy', 'QuanLy.jsx'));
  k('A2b Cài đặt (/quan-ly): ← trong khối tiêu đề, trái tiêu đề; ô tìm nhanh vẫn nằm trong header', /<div className="tieu-de-hang"><NutLui\b[^>]*\/><TieuDeMan icon=\{LayoutGrid\} ten="Cài đặt" \/><\/div>/.test(ql) && /<input type="search"/.test(ql));
  const tram = boChuThichJs(DOCCL('pages', 'TramIn', 'index.jsx'));
  k('A2d Trạm in: CẢ HAI nhánh vẽ (bình thường + "Quán chưa bật trạm in") đều có ← — cùng vẽ khối tiêu đề DAU (có NutLui) — 2 chỗ', /const DAU = <header[^\n]*<NutLui\b/.test(tram) && dem(tram, /\{DAU\}/g) === 2, `${dem(tram, /\{DAU\}/g)} chỗ`);
  const rep = boChuThichJs(DOCCL('pages', 'Reports.jsx'));
  k('A2e Báo cáo: ← chỉ khi mở ở /reports (pathname === \'/reports\'); /hom-nay là màn trên thanh dưới → KHÔNG ←', /pathname === '\/reports'/.test(rep) && /useLocation/.test(rep) && /\{[^{}]*pathname === '\/reports'[^{}]*&&\s*<NutLui\b|\{[^{}]*pathname === '\/reports'\s*\?\s*<NutLui\b|laBaoCao[\s\S]{0,80}<NutLui\b/.test(rep));
  const khongCo = [['Bán hàng', ['pages', 'BanHang', 'BanHangMoi.jsx']], ['Đơn hàng', ['pages', 'Orders.jsx']], ['Khách hàng', ['pages', 'Customers.jsx']]];
  const nham = khongCo.filter(([, f]) => /<NutLui\b/.test(boChuThichJs(DOCCL(...f)))).map(([t]) => t);
  k('A2f màn NẰM trên thanh dưới (Bán hàng · Đơn hàng · Khách hàng) KHÔNG có NutLui', nham.length === 0 && DOCCL('pages', 'Customers.jsx').length > 0 && DOCCL('pages', 'Orders.jsx').length > 0, nham.join(' | '));
  k('A2g màn con của Kho (KHO-GON-3): MỘT mũi tên ở đầu màn, do index.jsx vẽ (mọi cỡ máy, về lớp màn ngay dưới); không tệp con nào tự vẽ nút lùi', (boChuThichJs(DOCCL('pages', 'Kho', 'index.jsx')).match(/<NutLui den=\{cha\.duong\}[^>]* veTruoc lui=\{coBuoc\} \/>/g) || []).length === 1
    && !/chiDienThoai/.test(boChuThichJs(DOCCL('pages', 'Kho', 'index.jsx'))) && fs.readdirSync(CL('pages', 'Kho')).filter((f) => /\.jsx$/.test(f) && !['index.jsx', 'TrangKho.jsx'].includes(f)).every((f) => !/<NutLui\b|<ThanhLui\b|>\s*← /.test(boChuThichJs(DOCCL('pages', 'Kho', f)))));

  // ═══ B · chống tự phóng iPhone ═══
  muc('B · ô nhập ở điện thoại cỡ chữ ≥ 16 px (iOS Safari phóng to khi chạm ô < 16 px và không thu lại)');
  const BO_CHON = ['input', 'select', 'textarea', '.input', '.select', '.form-input'];
  for (const c of BO_CHON) {
    const g = G(c, 'font-size', 390);
    k(`B1 điện thoại 390 px: "${c}" font-size ≥ 16 px VÀ !important (style nội dòng chỉ thua !important)`, !!g && raPx(g.v) >= 16 && g.qt === true, g ? `${g.v}${g.qt ? ' !important' : ''}` : 'không có luật');
  }
  const bien = [320, 390, 480, 768].filter((w) => !BO_CHON.every((c) => { const g = G(c, 'font-size', w); return g && raPx(g.v) >= 16 && g.qt; }));
  k('B1b luật phủ MỌI bề rộng điện thoại: 320 · 390 · 480 · 768 px (biên trên 768)', bien.length === 0, `thiếu ở: ${bien.join(' ')}`);
  const nho = [];
  for (const r of luat) {
    if (!/^@media .*max-width/.test(r.dk)) continue;   // khối điện thoại
    for (const c of r.chon) {
      if (!/(^|[\s>+~])(input|select|textarea|\.input|\.select|\.form-input)(\[[^\]]*\])*(:[\w-]+)*$/.test(c)) continue;
      for (const [p, v] of r.khai) if (p === 'font-size' && !(raPx(v) >= 16)) nho.push(`${c} { ${p}: ${v} } @ ${r.dk}`);
    }
  }
  k('B2 KHÔNG còn luật font-size < 16 px áp cho ô nhập (input · select · textarea · .input · .select · .form-input) trong khối @media max-width của điện thoại', nho.length === 0, nho.slice(0, 3).join(' ‖ '));
  const may = BO_CHON.filter((c) => G(c, 'font-size', 1280)?.qt === true);
  k('B3 máy tính (1280 px) KHÔNG bị ép: không bộ chọn nào có font-size !important; .input giữ cỡ riêng (< 16 px như hôm nay, 0.875rem)', may.length === 0 && raPx(G('.input', 'font-size', 1280)?.v) < 16, `ép: ${may.join(',')} | .input: ${G('.input', 'font-size', 1280)?.v}`);
  k('B3b mặc định (KHÔNG truyền gì) ở 769 px: luật điện thoại KHÔNG rò sang máy tính bảng', BO_CHON.every((c) => G(c, 'font-size', 769)?.qt !== true));
  const html = DOCGOC('client', 'index.html');
  const vp = (/<meta\s+name="viewport"\s+content="([^"]*)"/i.exec(html) || [])[1] || '';
  const vpMap = Object.fromEntries(vp.split(',').map((x) => x.split('=').map((y) => y.trim().toLowerCase())).filter((x) => x[0]));
  k('B4 KHÔNG khoá phóng to tay (trợ năng): viewport không user-scalable=no / 0, maximum-scale (nếu có) ≥ 2', !['no', '0'].includes(vpMap['user-scalable']) && (vpMap['maximum-scale'] === undefined || Number(vpMap['maximum-scale']) >= 2) && vpMap.width === 'device-width', vp);
  const ds = [];
  const duyet = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) duyet(p); else if (/\.jsx$/.test(e.name)) ds.push(p); } };
  duyet(CL());
  const nhoNoiDong = [];
  for (const f of ds) for (const o of oNhapNoiDong(fs.readFileSync(f, 'utf8'))) if (!(raPx(/^\d+(\.\d+)?$/.test(o.fontSize) ? o.fontSize + 'px' : o.fontSize) >= 16)) nhoNoiDong.push(`${path.relative(CL(), f)}:${o.dong} <${o.tag}> ${o.fontSize}`);
  const baoPhu = BO_CHON.every((c) => { const g = G(c, 'font-size', 390); return g && g.qt && raPx(g.v) >= 16; });
  k(`B5 K4: ${nhoNoiDong.length} ô nhập có fontSize NỘI DÒNG < 16 px (${nhoNoiDong.join(' · ')}) chỉ thua được bằng !important → luật B1 phải còn; (ca này KHÔNG độc lập với B1 — nó ghi lại danh sách ô để người soát thấy, không thay B1)`, ds.length > 50 && baoPhu, `luật bao phủ: ${baoPhu}`);
  const trongPhamVi = nhoNoiDong.filter((x) => /^(pages\/Kho|pages\/QuanLy|pages\/DonApp|pages\/TramIn|pages\\Kho|pages\\QuanLy|pages\\DonApp|pages\\TramIn|pages[\\/]CaiDat)/.test(x));
  k('B5b trong các file thuộc Phạm vi (Kho · QuanLy · DonApp · TramIn · CaiDat) không còn ô nhập fontSize nội dòng < 16 px', trongPhamVi.length === 0, trongPhamVi.join(' | '));

  muc('D · nối vào bộ kiểm');
  const kt = DOCGOC('kiem_tra_truoc_khi_giao.js');
  k("Da kiem_tra_truoc_khi_giao.js có chayBaiThat('cong_cu/thu_DTLUI1.js') (không bị comment)", /^\s*chayBaiThat\('cong_cu\/thu_DTLUI1\.js'\)/m.test(kt));

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log(`  ✗ bài thử sập — ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
