#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-DIEN-5 — (A) nút ← chung ở màn con ngoài Kho · (D) bố trí điện thoại mới: thanh dưới có nút tròn "Bán hàng" ở giữa,
 *  hàng trên của màn Bán hàng, ô tìm khách, menu "Thêm" chỉ chứa mục KHÔNG có ở thanh dưới, bỏ dải trống cứng phía dưới màn Bán hàng
 *  · (E) màn mở từ Quản lý theo kiểu giao diện mới (biến màu chung, không emoji trên nút, lớp dùng chung).
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (không có NutLui.jsx, thanh dưới còn thứ tự cũ, .bh còn `160px`, các màn E còn mã màu cứng / emoji).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_GIAODIEN5.js [--goc <thư mục gốc bản sao>]      (in "SỐ CA" và "n đạt · m hỏng")
 *  Đọc file (CSS bằng bộ đọc chép từ thu_GIAODIEN4b; JS bằng cách bỏ chú thích rồi dò) + dựng thật `dungMenu` / `quyetDinhLui` bằng esbuild.
 *  GIỚI HẠN (nói thẳng): bộ đọc CSS chỉ so selector NGUYÊN VĂN, media chỉ hiểu min/max-width; đo pixel thật (đáy vùng món vs mép trên thanh dưới,
 *  tràn ngang) KHÔNG nằm ở đây — chạy bằng Chrome ở viec/GIAO-DIEN-5/chup_man_hinh.js (kết quả ở ra_soat.md / trang_thai.md).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const CL = (...p) => path.join(GOC, 'client', 'src', ...p);
const DOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };
const DOCCL = (...p) => { try { return fs.readFileSync(CL(...p), 'utf8'); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);

// ── bộ đọc CSS (cùng khuôn thu_GIAODIEN4b) ──────────────────────────────────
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
        khai: than.split(';').map((d) => { const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d); return m ? [m[1].toLowerCase(), m[2].replace(/\s*!important\s*$/i, '').trim()] : null; }).filter(Boolean) });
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
/** giá trị hiệu lực của `tt` cho selector NGUYÊN VĂN `chon` ở bề rộng `rong` (câu sau thắng; @media print coi như không áp). */
function giaTri(luat, chon, tt, rong = 1280) {
  let kq;
  for (const r of luat) if (r.chon.includes(chon) && apDung(r.dk, rong)) for (const [p, v] of r.khai) if (p === tt) kq = v;
  return kq;
}
const L = (v) => String(v ?? '').toLowerCase().replace(/\s+/g, ' ');
const px = (v) => { const m = /^(-?\d+(?:\.\d+)?)px$/.exec(L(v)); return m ? Number(m[1]) : NaN; };

// ── đọc JS: bỏ chú thích (// , /* */ , {/* */}) rồi dò ─────────────────────────
const boChuThichJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{(])\/\/.*$/gm, '$1');
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
const giaiMa = (s) => s.replace(/\\u\{([0-9a-f]+)\}/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
const emojiTrongMa = (src) => giaiMa(boChuThichJs(src)).split('\n').filter((d) => EMOJI.test(d)).map((d) => d.trim().slice(0, 60));

function dung(noiDung) {   // dựng module thật bằng esbuild (thư viện lấy ở kho thật; MÃ NGUỒN đọc ở GOC)
  const NM = fs.existsSync(path.join(GOC, 'client', 'node_modules')) ? path.join(GOC, 'client', 'node_modules') : path.join(__dirname, '..', 'client', 'node_modules');
  const esbuild = require(path.join(NM, 'esbuild'));
  const kq = esbuild.buildSync({ stdin: { contents: noiDung, resolveDir: path.join(GOC, 'client'), loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node',
    jsx: 'automatic', nodePaths: [NM], loader: { '.png': 'dataurl', '.svg': 'dataurl', '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent' });
  const mo = { exports: {} };
  const nho = { getItem: () => null, setItem() {}, removeItem() {} };   // Layout kéo theo mã chạm localStorage lúc nạp module
  if (typeof globalThis.localStorage === 'undefined') { globalThis.localStorage = nho; globalThis.sessionStorage = nho; }
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const thuDung = (noiDung, dongBo) => { try { return [dung(noiDung), '']; } catch (e) { return [dongBo, String(e.message).split('\n')[0]]; } };

/** số lần `mau` xuất hiện trong mã đã bỏ chú thích của file */
const dem = (src, mau) => (boChuThichJs(src).match(mau) || []).length;

async function main() {
  const css = DOCCL('index.css'), luat = phanTich(css), G = (c, t, w) => giaTri(luat, c, t, w);
  const bh = DOCCL('pages', 'BanHang', 'banHang.css'), lb = phanTich(bh), GB = (c, t, w) => giaTri(lb, c, t, w);
  const lay = DOCCL('components', 'Layout.jsx');
  const nl = DOCCL('components', 'NutLui.jsx');

  muc('0 · bộ đọc tự thử (K3: bài không tự xanh oan)');
  k('0a bộ đếm bỏ chú thích: "<NutLui" trong chú thích KHÔNG tính; ngoài chú thích tính', dem('// <NutLui a />\n/* <NutLui b /> */\n<NutLui c />\n{/* <NutLui d /> */}', /<NutLui\b/g) === 1);
  k('0b bộ đọc CSS: media max-width 768 chỉ áp ≤ 768; câu sau thắng', giaTri(phanTich('.a{color:red}@media (max-width: 768px){.a{color:blue}}'), '.a', 'color', 768) === 'blue' && giaTri(phanTich('.a{color:red}@media (max-width: 768px){.a{color:blue}}'), '.a', 'color', 769) === 'red');
  k('0c bộ bắt emoji: 🗑 ✅ 🚫 bị bắt; mũi tên ← không bị bắt', emojiTrongMa("a='🗑';\nb='✅ x';\nc='🚫'").length === 3 && emojiTrongMa('← Quản lý').length === 0);

  // ═══ A · nút ← chung ═══
  muc('A · nút ← chung ở màn con ngoài Kho (NutLui.jsx)');
  k('A1a components/NutLui.jsx tồn tại: export default NutLui, có aria-label (điện thoại chỉ còn mũi tên), dùng ArrowLeft của lucide, đi bằng useNavigate', /export default function NutLui\b/.test(nl) && /aria-label=/.test(boChuThichJs(nl)) && /ArrowLeft/.test(nl) && /useNavigate/.test(nl));
  const [mNL, loiNL] = thuDung(`export { quyetDinhLui } from ${JSON.stringify(CL('components', 'NutLui.jsx'))};`, {});
  const qd = typeof mNL.quyetDinhLui === 'function' ? mNL.quyetDinhLui : () => 'chua-dung-duoc';
  k('A1b quyetDinhLui: đường trước ĐÚNG là đích (có thể kèm "/" cuối) → -1 (về trang trước, giữ cuộn / bộ lọc)', qd('/quan-ly', '/quan-ly') === -1 && qd('/quan-ly/', '/quan-ly') === -1 && qd('/', '/') === -1, loiNL);
  k('A1c quyetDinhLui: đường trước KHÔNG phải đích (thẻ khác của Cài đặt, màn khác, mở thẳng bằng URL, tải lại trang) → đi thẳng tới đích cố định', qd('/settings', '/quan-ly') === '/quan-ly' && qd('/orders', '/quan-ly') === '/quan-ly' && qd(null, '/quan-ly') === '/quan-ly' && qd(undefined, '/') === '/' && qd('', '/orders') === '/orders', loiNL);
  k('A1d quyetDinhLui: tiền tố KHÔNG phải đích ("/quan-ly-abc", "/quan-ly/xxx" vs đích "/quan-ly"; "/" vs mọi đích) — K3 chuỗi nằm giữa', qd('/quan-ly-abc', '/quan-ly') === '/quan-ly' && qd('/quan-ly/xxx', '/quan-ly') === '/quan-ly' && qd('/', '/quan-ly') === '/quan-ly' && qd('/quan-ly', '/') === '/', loiNL);
  k('A1k đường trước CÓ ?query (Đơn hàng lọc theo mã › Hoàn tiền › ←) vẫn là đích → lùi (-1) giữ bộ lọc; "/orders-x?a=1" vẫn KHÔNG phải đích /orders (K3 chuỗi nằm giữa); đích /settings không bị khớp bởi "/settings?the=tiers" khi đích là /quan-ly', qd('/orders?code=1&ngay=2026-12-01', '/orders') === -1 && qd('/orders-x?a=1', '/orders') === '/orders' && qd('/settings?the=tiers', '/quan-ly') === '/quan-ly' && qd('/quan-ly?x=1', '/quan-ly') === -1, loiNL);
  k('A1e nút cao ≥ 44 px và rộng ≥ 44 px (.nut-lui)', px(G('.nut-lui', 'min-height')) >= 44 && px(G('.nut-lui', 'min-width')) >= 44, `${G('.nut-lui', 'min-height')} | ${G('.nut-lui', 'min-width')}`);
  k('A1f nút KHÔNG co và KHÔNG xuống dòng (flex none, white-space nowrap) — chữ "← Quản lý" không bị bóp ở điện thoại', L(G('.nut-lui', 'flex')) === 'none' && L(G('.nut-lui', 'white-space')) === 'nowrap', `${G('.nut-lui', 'flex')} | ${G('.nut-lui', 'white-space')}`);
  k('A1g điện thoại (≤ 768 px) CHỈ còn mũi tên: .nut-lui-chu display none; máy tính (≥ 769) vẫn hiện chữ', L(G('.nut-lui-chu', 'display', 390)) === 'none' && L(G('.nut-lui-chu', 'display', 769)) !== 'none' && L(G('.nut-lui-chu', 'display', 1280)) !== 'none', `${G('.nut-lui-chu', 'display', 390)} | ${G('.nut-lui-chu', 'display', 1280)}`);
  k('A1h Layout ghi "đường trước" đúng 1 lần (hook useGhiDuongTruoc) — NutLui đọc nó khi bấm', dem(lay, /\buseGhiDuongTruoc\(\)/g) === 1 && /export function useGhiDuongTruoc\b/.test(nl));
  const nlJs = boChuThichJs(nl);
  k('A1i hook ghi "đường trước" theo CẢ pathname + search (đổi thẻ ?the= bằng Link cùng đường dẫn vẫn là đổi màn): useLocation lấy search, deps [pathname, search], ghi pathname + search', /const \{ pathname, search \} = useLocation\(\)/.test(nlJs) && /\[pathname, search\]/.test(nlJs) && /hienTai\.current = pathname \+ search/.test(nlJs));
  k('A1j bấm ← đi đúng đường quyetDinhLui: navigate(quyetDinhLui(duongTruoc, den)) — không navigate(den) / navigate(-1) trần; hook đặt duongTruoc = màn đứng TRƯỚC (hienTai.current), không phải màn hiện tại', /navigate\(quyetDinhLui\(duongTruoc, den, veTruoc\)\)/.test(nlJs) && /duongTruoc = hienTai\.current;/.test(nlJs) && /aria-label=\{`Quay lại \$\{ten\}`\}/.test(nlJs));
  const MAN_A = [
    ['A2a Mã giảm giá', ['pages', 'DiscountCodes.jsx'], '/quan-ly'],
    ['A2b Hoàn tiền (mở từ Đơn hàng — GON-MENU-2 bỏ lối ở Quản lý)', ['pages', 'Refunds.jsx'], '/orders'],
    ['A2c Mẫu hoá đơn', ['pages', 'InvoiceSettings.jsx'], '/quan-ly'],
    ['A2d Đơn thu', ['pages', 'DonThu.jsx'], '/quan-ly'],
    ['A2e Cài đặt (các thẻ mở từ Quản lý)', ['pages', 'Settings.jsx'], '/quan-ly'],
    ['A2f Giao hàng (mở từ Bán hàng)', ['pages', 'GiaoHang', 'index.jsx'], '/'],
  ];
  for (const [ten, f, den] of MAN_A) {
    const src = DOCCL(...f);
    const nhan = { '/quan-ly': 'Quản lý', '/orders': 'Đơn hàng', '/': 'Bán hàng' }[den];
    k(`${ten}: có <NutLui den="${den}" ten="${nhan}"> (đích VÀ nhãn đúng nơi tới) và import NutLui`, new RegExp(`<NutLui\\b[^>]*\\bden="${den.replace('/', '\\/')}"[^>]*\\bten="${nhan}"`).test(boChuThichJs(src)) && /import NutLui\b/.test(src));
  }
  k('A2j nút ← nằm TRONG khối tiêu đề (<div className="tieu-de-hang"><NutLui …>) của cả 6 màn — không đặt ra ngoài header / ẩn', MAN_A.every(([, f]) => /<div className="tieu-de-hang"><NutLui\b/.test(boChuThichJs(DOCCL(...f)))));
  const settings = DOCCL('pages', 'Settings.jsx');
  k('A2g Settings không còn Link chữ nhỏ "← Quản lý" (đã thay bằng NutLui)', !/<Link\b[^>]*>\s*← Quản lý\s*<\/Link>/.test(boChuThichJs(settings)));
  const khongCo = [['Bán hàng', ['pages', 'BanHang', 'BanHangMoi.jsx']], ['Đơn hàng', ['pages', 'Orders.jsx']]];   // DT-LUI-1: Đơn App · Quản lý · Báo cáo (/reports) nay CÓ ← theo phiếu (chủ quán duyệt) — thu_DTLUI1.js canh
  const coNhamNut = khongCo.filter(([, f]) => /<NutLui\b/.test(boChuThichJs(DOCCL(...f)))).map(([t]) => t);
  k('A2h màn nằm trên thanh dưới (Bán hàng · Đơn hàng) KHÔNG có NutLui', coNhamNut.length === 0 && DOCCL('pages', 'Orders.jsx').length > 0, coNhamNut.join(' | '));
  k('A2i ← của các màn con KHÔNG tự ghi đè hành vi: không màn nào gọi navigate(-1) trần thay NutLui (màn A không còn "navigate(-1)")', MAN_A.every(([, f]) => !/navigate\(-1\)/.test(boChuThichJs(DOCCL(...f)))));

  // ═══ D · bố trí điện thoại ═══
  muc('D1 · thanh dưới: Hôm nay · Đơn · Bán hàng · Khách · Thêm, nút tròn ở giữa');
  const [mMenu, loiMenu] = thuDung(`export { dungMenu } from ${JSON.stringify(CL('pages', 'QuanLy', 'menu.js'))};`, {});
  const dm = typeof mMenu.dungMenu === 'function' ? mMenu.dungMenu : () => ({ mayTinh: [], dienThoai: [], them: [] });
  const tuongTu = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const du = dm(() => true), khongBc = dm((q) => q !== 'view_reports');
  const ten = (ds) => ds.map((m) => m.ten);
  k('D1a đủ quyền: thanh dưới = Hôm nay · Đơn · Bán hàng · Khách · Thêm (Bán hàng ở GIỮA)', tuongTu(ten(du.dienThoai), ['Hôm nay', 'Đơn', 'Bán hàng', 'Khách', 'Thêm']), ten(du.dienThoai).join(' · ') + ' ' + loiMenu);
  k('D1b nhân viên không có quyền Hôm nay: Đơn · Bán hàng · Khách · Thêm (vẫn có Bán hàng, 4 mục)', tuongTu(ten(khongBc.dienThoai), ['Đơn', 'Bán hàng', 'Khách', 'Thêm']), ten(khongBc.dienThoai).join(' · '));
  k('D1c đường dẫn của thanh dưới: / · /hom-nay · /orders · /customers · null (Thêm) — không đổi đường, chỉ đổi thứ tự', tuongTu(du.dienThoai.map((m) => m.to).slice().sort((a, b) => String(a).localeCompare(String(b))), ['/', '/customers', '/hom-nay', '/orders', null].sort((a, b) => String(a).localeCompare(String(b)))));
<<<<<<< HEAD
  k('D1d thanh bên máy tính: đủ 8 mục, đúng thứ tự (Bán hàng · Hôm nay · Đơn hàng · Đơn App · Việc · Khách hàng · Kho · Quản lý — VIEC-DUYET-1 thêm "Việc")', tuongTu(ten(du.mayTinh), ['Bán hàng', 'Hôm nay', 'Đơn hàng', 'Đơn App', 'Việc', 'Khách hàng', 'Kho', 'Quản lý']), ten(du.mayTinh).join(' · '));
=======
  k('D1d thanh bên máy tính: đủ 6 mục, đúng thứ tự (Bán hàng · Hôm nay · Đơn · Khách hàng · Kho · Quản lý) — DON-GOP-1 gộp Đơn hàng + Đơn App', tuongTu(ten(du.mayTinh), ['Bán hàng', 'Hôm nay', 'Đơn', 'Khách hàng', 'Kho', 'Quản lý']), ten(du.mayTinh).join(' · '));
>>>>>>> origin/main
  const gm = G('.bottom-nav-giua .tron', 'width', 390);
  k('D1e Layout gắn lớp bottom-nav-giua + .tron cho MỤC "Bán hàng" (to === \'/\') của thanh dưới — không gắn cho mục khác', /bottom-nav-giua/.test(boChuThichJs(lay)) && /className="tron"/.test(boChuThichJs(lay)) && /item\.to === '\/'/.test(boChuThichJs(lay)));
  const layJs = boChuThichJs(lay);
  k('D1j nút tròn CHỈ cho mục Bán hàng và có biểu tượng bên trong: `item.to === \'/\' ? <span className="tron"><item.icon size={26} />` (không đảo điều kiện, không rỗng)', /item\.to === '\/' \? <span className="tron"><item\.icon size=\{26\} \/><\/span> : <item\.icon size=\{20\} \/>/.test(layJs));
  k('D1k thanh dưới KHÔNG overflow hidden / clip (nút tròn nhô lên khỏi thanh sẽ bị cắt)', !/^(hidden|clip|auto|scroll)$/.test(L(G('.bottom-nav', 'overflow', 390))) && !/^(hidden|clip)$/.test(L(G('.bottom-nav', 'overflow-y', 390))), `${G('.bottom-nav', 'overflow', 390)}`);
  k('D1f nút tròn 58 px, đỏ, viền VÀNG (border …var(--vang)/--dat), bo tròn 50%', px(gm) === 58 && px(G('.bottom-nav-giua .tron', 'height', 390)) === 58 && /50%/.test(L(G('.bottom-nav-giua .tron', 'border-radius', 390))) && /var\(--(vang|dat)\)/.test(L(G('.bottom-nav-giua .tron', 'border', 390))), `${gm} | ${G('.bottom-nav-giua .tron', 'border', 390)}`);
  k('D1g nút nổi lên trên thanh: đặt tuyệt đối, top âm bằng đúng phần nhô (--nho-nut-giua), phần nhô ≈ 26 px', L(G('.bottom-nav-giua .tron', 'position', 390)) === 'absolute' && /^calc\(-1 \* var\(--nho-nut-giua\)\)$/.test(L(G('.bottom-nav-giua .tron', 'top', 390))) && px(G(':root', '--nho-nut-giua', 390)) === 26, `${G('.bottom-nav-giua .tron', 'top', 390)} | ${G(':root', '--nho-nut-giua', 390)}`);
  k('D1i thanh dưới cao ĐÚNG --cao-thanh-duoi (+ vùng an toàn) — chiều cao là nguồn duy nhất của chỗ chừa; 64 px', /^calc\(var\(--cao-thanh-duoi\) \+ env\(safe-area-inset-bottom\)\)$/.test(L(G('.bottom-nav', 'height', 390))) && px(G(':root', '--cao-thanh-duoi', 390)) === 64, `${G('.bottom-nav', 'height', 390)} | ${G(':root', '--cao-thanh-duoi', 390)}`);
  k('D1h nút tròn CHỈ trên điện thoại (thanh dưới ẩn ≥ 769 px — thanh bên máy tính không có nút tròn)', L(G('.bottom-nav', 'display', 1280)) === 'none' && L(G('.bottom-nav', 'display', 390)) === 'flex');

  muc('D2–D3 · hàng trên cùng của màn Bán hàng + ô tìm khách');
  const bhm = boChuThichJs(DOCCL('pages', 'BanHang', 'BanHangMoi.jsx'));
  k('D2a hàng trên: tên quán "Tứ Quý Đường" bên trái (lớp bh-ten-quan, chữ có chân — Playfair) + MỘT hàng 3 nút biểu tượng (bh-nut-bd) Giao · Màn khách · Kiểu màn', /className="bh-hang-quan"/.test(bhm) && /className="bh-ten-quan"/.test(bhm) && /Tứ Quý Đường/.test(bhm) && dem(bhm, /className="bh-nut-bd"/g) >= 2 && /var\(--font-chu-dep\)/.test(L(GB('.bh-ten-quan', 'font-family'))) && /var\(--do\)/.test(L(GB('.bh-ten-quan', 'color'))), GB('.bh-ten-quan', 'font-family'));
  k('D2b nút biểu tượng ≈ 58 × 46 px, KHÔNG co và KHÔNG xuống dòng (flex none, white-space nowrap), biểu tượng trên chữ 10 px dưới', px(GB('.bh-nut-bd', 'width')) === 58 && px(GB('.bh-nut-bd', 'height')) === 46 && L(GB('.bh-nut-bd', 'flex')) === 'none' && L(GB('.bh-nut-bd', 'flex-direction')) === 'column' && px(GB('.bh-nut-bd', 'font-size')) === 10 && L(GB('.bh-nut-bd', 'white-space')) === 'nowrap', [GB('.bh-nut-bd', 'width'), GB('.bh-nut-bd', 'height'), GB('.bh-nut-bd', 'flex'), GB('.bh-nut-bd', 'font-size')].join(' | '));
  k('D2c hàng trên không xuống dòng và không tràn: 360 px — tên quán + 3 nút (3 × 58 + 2 × khe) vừa ≤ 360 − 2 × lề; hàng flex nowrap, tên quán co được (min-width 0, ellipsis)', L(GB('.bh-hang-quan', 'flex-wrap')) !== 'wrap' && L(GB('.bh-hang-quan', 'display')) === 'flex' && px(GB('.bh-hang-quan', 'gap')) <= 8 && L(GB('.bh-ten-quan', 'min-width')) === '0' && /ellipsis/.test(L(GB('.bh-ten-quan', 'text-overflow'))) && 3 * 58 + 2 * px(GB('.bh-hang-quan', 'gap')) + 2 * 8 <= 360, `${GB('.bh-hang-quan', 'gap')} | ${GB('.bh-ten-quan', 'min-width')}`);
  k('D2d nút Giao mở /giao-hang như cũ; số đơn đang giao CHỈ hiện khi có sẵn số (không gọi thêm máy chủ): không có lời gọi giaoHangApi trong BanHangMoi', /diDen\('\/giao-hang'\)/.test(bhm) && !/giaoHangApi/.test(bhm) && !/soDangGiao\s*=\s*0/.test(bhm));
  k('D2e nút Kiểu màn mở đúng khung cài đặt kiểu màn như nút cũ (setMoCaiDat + aria-label "Cài đặt màn bán hàng" còn nguyên); MaGhepManKhach còn đúng 1 chỗ', /setMoCaiDat\(\(v\) => !v\)/.test(bhm) && /aria-label="Cài đặt màn bán hàng"/.test(bhm) && dem(bhm, /<MaGhepManKhach\b/g) === 1);
  const tk = boChuThichJs(DOCCL('pages', 'BanHang', 'ThanhKhach.jsx'));
  k('D3a ô tìm khách: chữ gợi ý đúng "Tìm khách: SĐT hoặc tên"', /placeholder="Tìm khách: SĐT hoặc tên"/.test(tk));
  k('D3b nút quét thẻ có aria-label "Quét thẻ" + chữ "Quét thẻ" bọc lớp ẩn ở điện thoại; nút ≥ 44 px ở điện thoại; máy tính còn chữ', /aria-label="Quét thẻ"/.test(tk) && /className="bh-an-dt"[^>]*>\s*Quét thẻ/.test(tk) && L(GB('.bh-an-dt', 'display', 390)) === 'none' && L(GB('.bh-an-dt', 'display', 1280)) !== 'none' && px(GB('.bh-khach-o .bh-nut-nho', 'min-width', 390)) >= 44, `${GB('.bh-an-dt', 'display', 390)} | ${GB('.bh-khach-o .bh-nut-nho', 'min-width', 390)}`);
  k('D3c hành vi giữ nguyên: khách trống = khách lẻ (không có lời gọi tạo khách trong ThanhKhach), quét thẻ vẫn mở QrScanModal', !/customersApi\.(create|add|register)|customersV2Api\.(create|add|register)/.test(tk) && /<QrScanModal\b/.test(tk) && /setMoQuet\(true\)/.test(tk));

  muc('D4 · menu "Thêm" (ngăn kéo từ mép phải)');
  const them = du.them || [], themKb = khongBc.them || [];
  const duongThem = (ds) => ds.map((m) => m.to ?? m.hanhDong);
<<<<<<< HEAD
  k('D4a mục của menu Thêm (đủ quyền) = Việc & duyệt · Đơn App · Kho · Giao hàng · Màn khách · Quản lý (đúng thứ tự; VIEC-DUYET-1 thêm mục đầu)', tuongTu(ten(them), ['Việc & duyệt', 'Đơn App', 'Kho', 'Giao hàng', 'Màn khách', 'Quản lý']), ten(them).join(' · '));
  k('D4b KHÔNG chứa Bán hàng · Hôm nay · Đơn · Khách (đã có ở thanh dưới) — kể cả khi người dùng thiếu quyền; danh sách KHÔNG rỗng (tránh xanh oan)', them.length > 0 && ![...them, ...themKb].some((m) => ['/', '/hom-nay', '/orders', '/customers'].includes(m.to) || ['Bán hàng', 'Hôm nay', 'Đơn', 'Đơn hàng', 'Khách', 'Khách hàng'].includes(m.ten)));
  k('D4c đường dẫn: Việc & duyệt → /viec · Đơn App → /don-app · Kho → /kho · Giao hàng → /giao-hang · Quản lý → /quan-ly; Màn khách là HÀNH ĐỘNG (không có đường dẫn riêng)', tuongTu(duongThem(them), ['/viec', '/don-app', '/kho', '/giao-hang', 'man-khach', '/quan-ly']), duongThem(them).join(' · '));
=======
  k('D4a mục của menu Thêm (đủ quyền) = Kho · Giao hàng · Màn khách · Quản lý (đúng thứ tự; DON-GOP-1: Đơn App đã gộp vào Đơn)', tuongTu(ten(them), ['Kho', 'Giao hàng', 'Màn khách', 'Quản lý']), ten(them).join(' · '));
  k('D4b KHÔNG chứa Bán hàng · Hôm nay · Đơn · Khách (đã có ở thanh dưới) — kể cả khi người dùng thiếu quyền; danh sách KHÔNG rỗng (tránh xanh oan)', them.length > 0 && ![...them, ...themKb].some((m) => ['/', '/hom-nay', '/orders', '/customers'].includes(m.to) || ['Bán hàng', 'Hôm nay', 'Đơn', 'Đơn hàng', 'Khách', 'Khách hàng'].includes(m.ten)));
  k('D4c đường dẫn: Kho → /kho · Giao hàng → /giao-hang · Quản lý → /quan-ly; Màn khách là HÀNH ĐỘNG (không có đường dẫn riêng)', tuongTu(duongThem(them), ['/kho', '/giao-hang', 'man-khach', '/quan-ly']), duongThem(them).join(' · '));
>>>>>>> origin/main
  k('D4d theo quyền: mỗi mục có `quyen` thì bị ẩn khi người dùng không có (mục không `quyen` hiện cho mọi người) — lọc cùng hàm với thanh dưới', them.every((m) => !m.quyen || !themKb.length || typeof m.quyen === 'string') && dm((q) => false).them?.length === them.filter((m) => !m.quyen).length);
  k('D4e Layout dựng ngăn kéo từ danh sách "Thêm" (không từ cả 7 mục máy tính); thanh bên máy tính vẫn dùng mayTinh', /them\b/.test(boChuThichJs(lay)) && dem(lay, /navItems=\{navItems\}/g) === 1 && dem(lay, /navItems=\{themItems\}/g) === 1);
  k('D4f ngăn kéo rộng ≈ 78 % màn (width 78vw/78% ≤ 360 px) và vẫn trượt từ mép PHẢI (overlay justify-content: flex-end)', /^78(vw|%)$/.test(L(G('.mobile-menu', 'width', 390))) && L(G('.mobile-menu-overlay', 'justify-content', 390)) === 'flex-end', `${G('.mobile-menu', 'width', 390)} | ${G('.mobile-menu-overlay', 'justify-content', 390)}`);
  k('D4g "Màn khách" trong menu: về Bán hàng và mở khung mã ghép — Layout navigate("/", { state: { moManKhach }}) và BanHangMoi truyền moKhi cho MaGhepManKhach', /moManKhach/.test(boChuThichJs(lay)) && /moManKhach/.test(bhm) && /moKhi/.test(boChuThichJs(DOCCL('pages', 'ManKhach', 'MaGhep.jsx'))));

  k('D4h số đỏ của Đơn App trong ngăn Thêm đổi sang nền VÀNG (var(--vang)); thanh bên máy tính giữ nền đỏ #dc2626', L(G('.mobile-menu .nav-badge', 'background', 390)) === 'var(--vang)' && L(G('.nav-badge', 'background', 1280)) === '#dc2626', `${G('.mobile-menu .nav-badge', 'background', 390)} | ${G('.nav-badge', 'background', 1280)}`);
  const hanhDongNut = /button key=\{item\.hanhDong\}[^>]*className="nav-item"/.test(boChuThichJs(lay));
  k('D4i mục hành động (Màn khách) vẽ bằng <button className="nav-item"> (không phải NavLink) và gọi onHanhDong; BanHangMoi dùng state MỘT LẦN (navigate replace + state null: tải lại trang không mở lại)', hanhDongNut && /onHanhDong\?\.\(item\.hanhDong\)/.test(boChuThichJs(lay)) && /diDen\('\/', \{ replace: true, state: null \}\)/.test(bhm));

  muc('D6 · không còn dải trống cứng giữa món cuối và thanh dưới (đo pixel thật: chup_man_hinh.js)');
  const chua = '--chua-duoi';
  k('D6a MỘT bộ biến chừa chỗ: --chua-duoi = --cao-thanh-duoi + --nho-nut-giua (khai báo ở :root MỘT chỗ)', /^calc\(var\(--cao-thanh-duoi\) \+ var\(--nho-nut-giua\)\)$/.test(L(G(':root', chua, 390))) && dem(css, /--chua-duoi:/g) === 1, G(':root', chua, 390));
  k('D6b .main-content (điện thoại) padding-bottom đọc --chua-duoi (+ vùng an toàn), KHÔNG còn số 80px', /var\(--chua-duoi\)/.test(L(G('.main-content', 'padding-bottom', 390))) && /env\(safe-area-inset-bottom/.test(L(G('.main-content', 'padding-bottom', 390))) && !/80px/.test(L(G('.main-content', 'padding-bottom', 390))), G('.main-content', 'padding-bottom', 390));
  k('D6c .bh (điện thoại) height = 100dvh − --chua-duoi − vùng an toàn trên / dưới, KHÔNG còn số 160px (trừ HAI lần thanh dưới là nguyên nhân dải trống)', /100dvh - var\(--chua-duoi\)/.test(L(GB('.bh', 'height', 390))) && /env\(safe-area-inset-top/.test(L(GB('.bh', 'height', 390))) && /env\(safe-area-inset-bottom/.test(L(GB('.bh', 'height', 390))) && !/160px/.test(L(GB('.bh', 'height', 390))) && !/160px/.test(boChuThich(bh)), GB('.bh', 'height', 390));
  k('D6d máy tính (≥ 769 px) KHÔNG đổi: .bh height vẫn calc(100vh − 90px − vùng an toàn trên), .main-content không có padding-bottom thanh dưới', /100vh - 90px/.test(L(GB('.bh', 'height', 1280))) && !/chua-duoi/.test(L(GB('.bh', 'height', 1280))) && !/chua-duoi/.test(L(G('.main-content', 'padding-bottom', 1280))));
  k('D6e phần cộng đúng: ở 390 px, chiều cao .bh + .main-content padding-bottom + vùng an toàn trên = đúng 100dvh (cùng đọc một biến) — hai công thức khớp từng số hạng', (() => {
    const h = L(GB('.bh', 'height', 390)), p = L(G('.main-content', 'padding-bottom', 390));
    return /^calc\(100dvh - var\(--chua-duoi\) - env\(safe-area-inset-top\) - env\(safe-area-inset-bottom\)\)$/.test(h) && /^calc\(var\(--chua-duoi\) \+ env\(safe-area-inset-bottom\)\)$/.test(p);
  })(), `${GB('.bh', 'height', 390)} | ${G('.main-content', 'padding-bottom', 390)}`);
  k('D6f dòng DỰ PHÒNG (trình duyệt không hiểu env()): đứng TRƯỚC dòng có env(), đọc cùng --chua-duoi', /^\s*\.bh \{ height: calc\(100dvh - var\(--chua-duoi\)\); height: calc\(100dvh - var\(--chua-duoi\) - env/m.test(boChuThich(bh)) && /padding-bottom: var\(--chua-duoi\); padding-bottom: calc\(var\(--chua-duoi\) \+ env/.test(boChuThich(css)));

  muc('B2 · lỗi hiển thị sửa bằng CSS chung (ra_soat.md)');
  const nho = (...c) => c.every((x) => px(G(x, 'min-height', 390)) >= 44);
  k('B2a vùng chạm ≥ 44 px ở điện thoại: .btn · .input · .select · .form-input min-height ≥ 44; máy tính (≥ 769) KHÔNG ép', nho('.btn', '.input', '.select', '.form-input') && [1280].every((w) => !(px(G('.btn', 'min-height', w)) >= 44)), `${G('.btn', 'min-height', 390)} | ${G('.btn', 'min-height', 1280)}`);
  const trần = '.main-content button:not([class])';
  k('B2b nút / ô nhập / ô chọn TRẦN (chỉ có style nội dòng, không lớp) trong .main-content cũng ≥ 44 px ở điện thoại; ô tick (checkbox / radio) KHÔNG bị ép', px(G(trần, 'min-height', 390)) >= 44 && /:not\(\[type=checkbox\]\):not\(\[type=radio\]\)/.test(css) && px(G(trần, 'min-height', 1280)) !== 44, `${G(trần, 'min-height', 390)}`);
  const stg = boChuThichJs(settings);
  k('B2c bảng rộng của Cài đặt (nhân viên · gói · quà · khôi phục) cuộn ngang TRONG khung .table-responsive, không kéo cả trang (Chrome đo: /settings?the=users 625 → 390)', L(G('.table-responsive', 'overflow-x')) === 'auto' && dem(stg, /<div className="table-responsive">\s*<table className="table"/g) >= 4);
  k('B2d Bán hàng điện thoại: .bh có lề hai bên (padding 0 10px) — tên quán và thẻ món không dính mép màn; máy tính không đổi', /^0 10px$/.test(L(GB('.bh', 'padding', 390))) && L(GB('.bh', 'padding', 1280)) === '');
  k('B2f Giao hàng điện thoại: .gh có lề (padding 0.5rem) — nút ← và hàng tab không dính mép màn; máy tính không đổi', (() => { const lg = phanTich(DOCCL('pages', 'GiaoHang', 'giaoHang.css')); return L(giaTri(lg, '.gh', 'padding', 390)) === '0.5rem' && giaTri(lg, '.gh', 'padding', 1280) === undefined; })(), String(giaTri(phanTich(DOCCL('pages', 'GiaoHang', 'giaoHang.css')), '.gh', 'padding', 390)));
  k('B2e Mẫu hoá đơn: nút nhỏ (preset / cỡ / căn lề) ≥ 44 px ở điện thoại', /\.preset-btn, \.size-btn, \.align-btn \{ min-height: 44px; min-width: 44px; \}/.test(DOCCL('pages', 'InvoiceSettings.jsx')));

  muc('E · màn mở từ Quản lý theo kiểu giao diện mới — màu bằng biến chung, không emoji');
  const lietKeCaiDat = (() => { try { return fs.readdirSync(CL('pages', 'CaiDat')).filter((f) => /\.jsx$/.test(f)).sort().map((f) => ['pages', 'CaiDat', f]); } catch { return []; } })();
  const FILE_E = [['pages', 'Settings.jsx'], ['pages', 'DiscountCodes.jsx'], ['pages', 'Refunds.jsx'], ['pages', 'DonThu.jsx'], ['pages', 'Reports.jsx'], ['pages', 'DonApp.jsx'], ['pages', 'Orders.jsx'],
    ['components', 'DoiSoat.jsx'], ['components', 'SoSach.jsx'], ['components', 'ViKhach.jsx'], ['components', 'DonAppNoi.jsx'], ['pages', 'QuanLy', 'QuanLy.jsx'], ...lietKeCaiDat];
  const hexE = [];
  for (const f of FILE_E) for (const m of boChuThichJs(DOCCL(...f)).matchAll(/#[0-9a-fA-F]{3,8}\b/g)) hexE.push(`${f[f.length - 1]}: ${m[0]}`);
  k('E1a các màn E1 (Cài đặt + mọi thẻ CaiDat/*, Mã giảm giá, Hoàn tiền, Đơn thu, Hôm nay / Báo cáo + Đối soát + Sổ sách + Ví khách, Đơn App, Đơn hàng, Quản lý) KHÔNG còn mã màu hex cứng trong mã — màu qua biến chung var(--…)', FILE_E.length >= 25 && hexE.length === 0, `${hexE.length} mã, vd: ${hexE.slice(0, 5).join(' ‖ ')}`);
  const emojiE = [];
  for (const f of [...FILE_E, ['pages', 'InvoiceSettings.jsx'], ['pages', 'GiaoHang', 'index.jsx'], ['components', 'QrScanModal.jsx']]) for (const d of emojiTrongMa(DOCCL(...f))) emojiE.push(`${f[f.length - 1]}: ${d}`);
  k('E1b không emoji / ký hiệu ✓ ✕ ⚠ trong mã của các màn E1 + Mẫu hoá đơn + Giao hàng (nút, tiêu đề, nhãn — đã đổi sang icon lucide)', emojiE.length === 0, `${emojiE.length} dòng, vd: ${emojiE.slice(0, 3).join(' ‖ ')}`);
  const bienDung = new Set(), bienCo = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  for (const f of FILE_E) for (const m of DOCCL(...f).matchAll(/var\((--[a-z0-9-]+)\)/g)) bienDung.add(m[1]);
  const thieuBien = [...bienDung].filter((b) => !bienCo.has(b));
  k('E1c MỌI biến var(--…) dùng trong các màn E1 có khai báo ở index.css (biến thiếu = màu / viền mất im lặng, build vẫn qua)', bienDung.size >= 8 && thieuBien.length === 0, thieuBien.join(' '));
  k('E1d bộ biến chung có đủ ở :root: --do --do-dam --do-nhat --vang --vang-dam --vang-nhat --luc --luc-nhat --lam --lam-nhat --phu --chu --vien --kem --giay --trang', ['--do', '--do-dam', '--do-nhat', '--vang', '--vang-dam', '--vang-nhat', '--luc', '--luc-nhat', '--lam', '--lam-nhat', '--phu', '--chu', '--vien', '--kem', '--giay', '--trang'].every((b) => new RegExp(`${b}:\\s*#[0-9a-f]{6}`, 'i').test(css)));
  const thieuImport = [];
  const LUCIDE = (() => { try { const NM = fs.existsSync(path.join(GOC, 'client', 'node_modules')) ? path.join(GOC, 'client', 'node_modules') : path.join(__dirname, '..', 'client', 'node_modules'); return new Set(Object.keys(require(path.join(NM, 'lucide-react')))); } catch { return new Set(); } })();
  for (const f of [...FILE_E, ['pages', 'InvoiceSettings.jsx'], ['pages', 'GiaoHang', 'index.jsx'], ['components', 'Layout.jsx'], ['components', 'TieuDeMan.jsx']]) {
    const src = DOCCL(...f), imp = [...src.matchAll(/import \{([^}]*)\} from ['"]lucide-react['"]/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()));
    for (const m of src.matchAll(/<([A-Z][A-Za-z0-9]*)\s[^>]*className="ic"/g)) if (!imp.includes(m[1])) thieuImport.push(`${f[f.length - 1]}: ${m[1]}`);
    for (const m of boChuThichJs(src).matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]|\bicon[=:]\s*\{?\s*([A-Z][A-Za-z0-9]*)\b/g)) if ((m[1] = m[1] || m[2]) && LUCIDE.has(m[1]) && !imp.includes(m[1]) && !new RegExp(`import[^;]*\\b${m[1]}\\b[^;]*from\\s+['"](?!lucide-react)|(?:const|let|function)\\s+${m[1]}\\b|\\(\\{[^)]*\\bicon:\\s*${m[1]}\\b`).test(src)) thieuImport.push(`${f[f.length - 1]}: ${m[1]}`);   // mọi thẻ JSX trùng tên icon lucide (ArrowUp, Lock…) cũng phải được import
  }
  k('E2a MỌI icon lucide vẽ trong JSX của các màn E (<Xxx className="ic" …> và cả <ArrowUp size=…>, <Lock …>) đã import từ lucide-react (quên import = ReferenceError / TRẮNG khối đó lúc chạy, build vẫn qua)', LUCIDE.size > 100 && thieuImport.length === 0, thieuImport.join(' ‖ '));
  k('E2b ngoại lệ có lý do (không đổi): Mẫu hoá đơn (InvoiceSettings.jsx — trình soạn, 62 mã màu của tờ in thật) và tem in Giao hàng (GiaoHang/index.jsx dòng IN LẠI — chữ đen trên giấy) giữ hex', dem(DOCCL('pages', 'InvoiceSettings.jsx'), /#[0-9a-fA-F]{3,8}\b/g) > 0 && /border:1px solid #000/.test(DOCCL('pages', 'GiaoHang', 'index.jsx')));
  k('E2c CHỮ không đổi: nhãn nút / tiêu đề đã bỏ emoji vẫn còn nguyên chữ (đối chiếu danh sách)', [['pages/Settings.jsx', ['Điểm thưởng', 'Kho quà', 'Quà khách mới', 'Template gói sản phẩm', 'Sao lưu & Khôi phục (Excel)', 'Tải tất cả (.xlsx)', 'Xác nhận ghi đè', 'Flash sale', 'Mã giảm & giá hạng', 'Làm mới']], ['pages/CaiDat/GioHoatDong.jsx', ['Giờ hoạt động']], ['pages/CaiDat/HangThe.jsx', ['Hạng thành viên']], ['pages/CaiDat/GoiNap.jsx', ['Gói nạp tiền']], ['pages/CaiDat/PinChuQuan.jsx', ['PIN chủ quán']], ['pages/CaiDat/ManKhach.jsx', ['Màn khách']], ['pages/CaiDat/GiaoHang.jsx', ['Giao hàng Ahamove']], ['pages/DonThu.jsx', ['Tải danh sách (CSV)', '3. Tải sao lưu toàn bộ']]].every(([f, ds]) => ds.every((c) => DOCCL(...f.split('/')).includes(c))));

  const mgJs = boChuThichJs(DOCCL('pages', 'ManKhach', 'MaGhep.jsx'));
  k('D4j luồng Màn khách (ngăn Thêm → Bán hàng → khung mã ghép) nối ĐỦ cả bốn mắt: Layout gửi state { moManKhach: Date.now() } + onHanhDong={lamHanhDong} + chon?.() (đóng ngăn); BanHangMoi truyền moKhi={moManKhachLuc} và xoá state bằng effect [moManKhachLuc, diDen]; MaGhep mở khi moKhi: effect [moKhi, lamMoi] có `if (moKhi)`', /moManKhach: Date\.now\(\)/.test(layJs) && /onHanhDong=\{lamHanhDong\}/.test(layJs) && /chon\?\.\(\); onHanhDong\?\.\(item\.hanhDong\)/.test(layJs)
    && /moKhi=\{moManKhachLuc\}/.test(bhm) && /\[moManKhachLuc, diDen\]/.test(bhm) && /if \(moKhi\) \{ setMo\(true\); lamMoi\(\); \}/.test(mgJs) && /\[moKhi, lamMoi\]/.test(mgJs));
  k('D4l ngăn Thêm lọc theo QUYỀN bằng cùng hàm lọc với thanh dưới: dungMenu trả them: loc(THEM_DIEN_THOAI)', /them: loc\(THEM_DIEN_THOAI\)/.test(boChuThichJs(DOCCL('pages', 'QuanLy', 'menu.js'))));
  k('D4k đang ở Bán hàng mà bấm Màn khách trong ngăn: thay mục lịch sử (replace: location.pathname === \'/\'), nút Back của trình duyệt không phải bấm hai lần', /navigate\('\/', \{ replace: location\.pathname === '\/', state: \{ moManKhach: Date\.now\(\) \} \}\)/.test(layJs));
  k('B2g .bh-nut-nho (Thêm món · Xoá hết · Thử lại · Đóng · Xác nhận tay · Không dùng…) cao ≥ 44 px ở điện thoại, máy tính giữ 40', px(GB('.bh-nut-nho', 'min-height', 390)) >= 44 && px(GB('.bh-nut-nho', 'min-height', 1280)) === 40, `${GB('.bh-nut-nho', 'min-height', 390)} | ${GB('.bh-nut-nho', 'min-height', 1280)}`);
  k('B2h ô tick / nút chọn / thanh trượt theo màu của quán (accent-color: var(--do)), không còn xanh dương mặc định của trình duyệt', /input\[type=checkbox\][^{]*input\[type=radio\][^{]*input\[type=range\][^{]*\{[^}]*accent-color:\s*var\(--do\)/.test(boChuThich(css)));
  const mauChu = [];
  for (const f of FILE_E) for (const m of boChuThichJs(DOCCL(...f)).matchAll(/(?<![A-Za-z])color:\s*[^,}]*var\(--vang\)/g)) mauChu.push(`${f[f.length - 1]}: ${m[0].slice(0, 60)}`);
  k('E1e MÀU CHỮ không dùng var(--vang) (vàng nhạt #f59e0b trên nền kem chỉ 2,1 : 1 — khó đọc): chữ dùng var(--vang-dam); --vang chỉ cho nền / viền / icon', mauChu.length === 0, `${mauChu.length}, vd: ${mauChu.slice(0, 3).join(' ‖ ')}`);
  const vangLech = [];
  for (const f of FILE_E) for (const d of boChuThichJs(DOCCL(...f)).split('\n')) if (/var\(--vang\)/.test(d) && !/(background|border\w*|boxShadow|stroke|fill)\s*:|<[A-Z]\w* [^>]*color="var\(--vang\)"/.test(d)) vangLech.push(`${f[f.length - 1]}: ${d.trim().slice(0, 70)}`);
  k('E1e2 --vang chỉ xuất hiện ở NỀN / viền / icon (background · border · boxShadow · color="" của icon) — màu chữ đi qua mảng / biến (NHAN · NHOM · KET) cũng không được là --vang', vangLech.length === 0, `${vangLech.length}: ${vangLech.slice(0, 3).join(' ‖ ')}`);
  const cssVang = boChuThich(css).split('\n').filter((d) => /(^|[;{\s])color:\s*var\(--vang\)/.test(d)).map((d) => d.trim().slice(0, 60));
  k('E1e3 index.css: không có luật MÀU CHỮ nào dùng var(--vang) (vd .nut-lui-chu, .text-warning) — phạm vi phép: FILE_E (JSX) + index.css; Login / Sales / các tệp ngoài danh sách KHÔNG được quét (giới hạn ghi thẳng)', cssVang.length === 0, cssVang.join(' ‖ '));
  const mui = [];
  for (const f of FILE_E) for (const d of boChuThichJs(DOCCL(...f)).split('\n')) if (/[▲▼]/.test(d)) mui.push(`${f[f.length - 1]}: ${d.trim().slice(0, 50)}`);
  k('E1f nút Lên / Xuống không còn ký tự ▲ ▼ (đổi sang icon ArrowUp / ArrowDown lucide, aria-label giữ nguyên)', mui.length === 0, mui.slice(0, 3).join(' ‖ '));

  muc('D · nối vào bộ kiểm');
  const kt = DOC('kiem_tra_truoc_khi_giao.js');
  k("Da kiem_tra_truoc_khi_giao.js có chayBaiThat('cong_cu/thu_GIAODIEN5.js') (không bị comment)", /^\s*chayBaiThat\('cong_cu\/thu_GIAODIEN5\.js'\)/m.test(kt));

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log(`  ✗ bài thử sập — ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
