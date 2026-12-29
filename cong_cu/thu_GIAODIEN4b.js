#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-DIEN-4b — Kho theo mẫu (thẻ giấy, chip đỏ), vai trò tiếng Việt, hàng chip nhóm MỘT dòng vuốt ngang trên điện thoại,
 *  bỏ emoji ở các màn hay dùng (Kho/*, Đơn, Báo cáo, Đối soát, Đơn App, Ví khách, Sổ sách, thanh bên).
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (kho.css còn #0f766e, Layout còn 'Owner', banHang.css chip wrap, 83 dòng emoji …).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_GIAODIEN4b.js [--goc <thư mục gốc bản sao>]      (in "SỐ CA" và "n đạt · m hỏng")
 *  Đọc file (CSS bằng bộ đọc chép từ thu_GIAODIEN4; JS bằng cách bỏ chú thích rồi dò) + dựng `tenVaiTro` thật bằng esbuild.
 *  GIỚI HẠN (nói thẳng): bộ đọc CSS chỉ so selector NGUYÊN VĂN, media chỉ hiểu min/max-width; "emoji" = các khối ký hiệu U+1F000–1FAFF,
 *  U+2300–23FF, U+2600–27BF, U+2B00–2BFF, U+FE0F (có cả ✓ ✕ ⚠ ⏳ ☐), kể cả viết dạng escape \uXXXX / \u{…}; mũi tên ← → ↑ ↓ KHÔNG tính.
 *  Chú thích code không tính. Ô ☐ của phiếu kho (XemPhieu.jsx) được phép: 2 ở màn xem (A · Tổng cần lấy, B), 1 ở bảng tờ in ToInPhieu (KHO-IN-2). Nhìn mắt / đo bề ngang: trang_thai.md (D4).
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

// ── bộ đọc CSS (cùng khuôn thu_GIAODIEN4) ───────────────────────────────────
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
/** giá trị hiệu lực của `tt` cho `chon` khi IN (`loai` = 'in': quy tắc thường + @media print) hoặc trên MÀN HÌNH ('man': quy tắc thường + @media screen). */
function giaTriLoai(luat, chon, tt, loai) {
  let kq;
  for (const r of luat) {
    if (!r.chon.includes(chon) || !(r.dk === '' || r.dk === (loai === 'in' ? '@media print' : '@media screen'))) continue;
    for (const [p, v] of r.khai) if (p === tt) kq = v;
  }
  return kq;
}
const L = (v) => String(v ?? '').toLowerCase().replace(/\s+/g, ' ');

// ── bộ bắt emoji trong MÃ (bỏ chú thích; giải escape \uXXXX) ──────────────────
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
const boChuThichJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{(])\/\/.*$/gm, '$1');
const giaiMa = (s) => s.replace(/\\u\{([0-9a-f]+)\}/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
const emojiTrongMa = (src) => giaiMa(boChuThichJs(src)).split('\n').filter((d) => EMOJI.test(d)).map((d) => d.trim().slice(0, 60));
const O_IN = '<span className="kho-o">☐</span>';   // ô ☐ của phiếu kho (màn xem + tờ in) — được giữ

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

const FILE_KHO = (() => { try { return fs.readdirSync(path.join(GOC, 'client', 'src', 'pages', 'Kho')).filter((f) => /\.(jsx|js)$/.test(f)).sort().map((f) => ['pages', 'Kho', f]); } catch { return []; } })();
const FILE_C = [['pages', 'Orders.jsx'], ['pages', 'Reports.jsx'], ['pages', 'Orders', 'ThanhDonApp.jsx'], ['components', 'DoiSoat.jsx'], ['components', 'ViKhach.jsx'], ['components', 'SoSach.jsx'], ['components', 'Layout.jsx']];

async function main() {
  const css = DOCCL('index.css'), luat = phanTich(css), G = (c, t, w) => giaTri(luat, c, t, w);
  const kho = DOCCL('pages', 'Kho', 'kho.css'), lk = phanTich(kho), GK = (c, t, w) => giaTri(lk, c, t, w);
  const bh = DOCCL('pages', 'BanHang', 'banHang.css'), lb = phanTich(bh), GB = (c, t, w) => giaTri(lb, c, t, w);

  muc('0 · bộ bắt emoji tự thử (K3: bài không tự xanh oan)');
  k('0a emoji màu (💰 🛒 🗑️) → BẮT', emojiTrongMa("a = '💰';\nb = '🛒 x';\nc = '🗑️';").length === 3);
  k('0b ký hiệu ✓ ✕ ⚠ ☐ ⏳ ⛔ → BẮT (kể cả ⏳ U+23F3 viết thẳng)', emojiTrongMa('<b>✓ x</b>\n<b>✕</b>\n⚠ y\n☐\n⏳ z\n⛔').length === 6);
  k("0c viết dạng escape '\\u23f3' và '\\u{1F4B0}' và cặp 'ud83d\\udcb0' → BẮT", emojiTrongMa("a = '\\u23f3';\nb = '\\u{1F4B0}';\nc = '\\ud83d\\udcb0';").length === 3);
  k('0d mũi tên ← → ↑ ↓ ≈ · — và chữ tiếng Việt → KHÔNG bắt', emojiTrongMa('← Quay lại → ↑ ↓ ≈ 3 · Đã xong — ổn').length === 0);
  k('0e emoji CHỈ trong chú thích (// , /* */ , {/* */}) → KHÔNG bắt; emoji sau một dòng chú thích → vẫn BẮT', emojiTrongMa("// 💰 x\n/* ✓ y\n ⚠ */\n{/* ⏳ */}\nb = 1; // ✓ z").length === 0 && emojiTrongMa("// ok\nx = '💰';").length === 1);
  k('0f đường dẫn https://… không bị coi là chú thích (emoji sau nó vẫn bị bắt)', emojiTrongMa("u = 'https://a.b'; t = '💰';").length === 1);

  // ═══ A · Kho ═══
  muc('A · màn Kho theo mẫu');
  const idx = DOCCL('pages', 'Kho', 'index.jsx');
  k('A1a Kho/index.jsx dùng <TieuDeMan icon={Package|Warehouse} ten="…">, KHÔNG còn <h1 className="page-title"> trần', /<TieuDeMan icon=\{(Package|Warehouse)\}/.test(idx) && !/<h1 className="page-title"/.test(idx) && /import TieuDeMan from/.test(idx));
  k('A1b icon dùng ở A1a có trong dòng import lucide-react', /import \{[^}]*\b(Package|Warehouse)\b[^}]*\} from 'lucide-react'/.test(idx));
  k('A2a .kho-tab: nền var(--giay), viền kem var(--vien)', L(GK('.kho-tab', 'background')) === 'var(--giay)' && /var\(--vien\)/.test(L(GK('.kho-tab', 'border'))), `${GK('.kho-tab', 'background')} | ${GK('.kho-tab', 'border')}`);
  k('A2b .kho-tab.on: nền VÀ viền đỏ chung var(--do), chữ trắng', L(GK('.kho-tab.on', 'background')) === 'var(--do)' && L(GK('.kho-tab.on', 'border-color')) === 'var(--do)' && /^(#fff|white|#ffffff)$/.test(L(GK('.kho-tab.on', 'color'))), `${GK('.kho-tab.on', 'background')} | ${GK('.kho-tab.on', 'border-color')}`);
  k('A2c kho.css KHÔNG còn mã xanh ngọc #0f766e / #f0fdfa', !/#0f766e|#f0fdfa/i.test(boChuThich(kho)));
  k('A2d điện thoại (390 px): hàng tab một dòng vuốt ngang — không flex-wrap: wrap, overflow-x auto', !/^wrap/.test(L(GK('.kho-tabs', 'flex-wrap', 390))) && L(GK('.kho-tabs', 'overflow-x', 390)) === 'auto', `${GK('.kho-tabs', 'flex-wrap', 390)} | ${GK('.kho-tabs', 'overflow-x', 390)}`);
  k('A2e máy tính (1280 px, ≥ 769): hàng tab xuống dòng (flex-wrap: wrap, overflow-x visible) — giữ GIAO-DIEN-3', L(GK('.kho-tabs', 'flex-wrap', 1280)) === 'wrap' && L(GK('.kho-tabs', 'overflow-x', 1280)) === 'visible');
  k('A2f ngay biên: 768 px còn một dòng, 769 px đã xuống dòng', !/^wrap/.test(L(GK('.kho-tabs', 'flex-wrap', 768))) && L(GK('.kho-tabs', 'flex-wrap', 769)) === 'wrap');
  const hexKho = (boChuThich(kho).match(/#[0-9a-fA-F]{3,8}\b/g) || []);
  k('A3a màu của Kho đặt bằng BIẾN chung — kho.css không còn mã hex nào (rải mã màu mới)', hexKho.length === 0, hexKho.slice(0, 8).join(' '));
  k('A3b thẻ Kho (.kho-the, .kho-da-chon, .kho-o-chon, .kho-chan): nền giấy var(--giay), viền var(--vien)',
    ['.kho-the', '.kho-da-chon', '.kho-o-chon', '.kho-chan'].every((c) => L(GK(c, 'background')) === 'var(--giay)' || L(GK(c, 'background-color')) === 'var(--giay)'),
    ['.kho-the', '.kho-da-chon', '.kho-o-chon', '.kho-chan'].map((c) => GK(c, 'background')).join(' | '));
  k('A3c .kho-the bo 16px, viền kem; .kho-chon (thẻ đang chọn) viền đỏ var(--do)', L(GK('.kho-the', 'border-radius')) === '16px' && /var\(--vien\)/.test(L(GK('.kho-the', 'border'))) && /var\(--do\)/.test(L(GK('.kho-chon', 'border-color'))), `${GK('.kho-the', 'border-radius')} | ${GK('.kho-chon', 'border-color')}`);
  k('A3d nhãn tồn: dưới ngưỡng = vàng nhạt var(--vang-nhat); hết = đỏ nhạt var(--do-nhat) chữ đỏ var(--do); đủ = lục var(--luc-nhat)',
    L(GK('.kho-nhan-ton.duoi_nguong', 'background')) === 'var(--vang-nhat)' && L(GK('.kho-nhan-ton.het', 'background')) === 'var(--do-nhat)' && L(GK('.kho-nhan-ton.het', 'color')) === 'var(--do)' && L(GK('.kho-nhan-ton.du', 'background')) === 'var(--luc-nhat)',
    ['duoi_nguong', 'het', 'du'].map((t) => GK('.kho-nhan-ton.' + t, 'background')).join(' | '));
  k('A3e vạch tồn: thẻ dưới tối thiểu (.kho-the.kho-vang) vạch đáy vàng var(--vang); thẻ âm (.kho-the.kho-am) vạch đáy đỏ var(--do)',
    /var\(--vang\)/.test(L(GK('.kho-the.kho-vang', 'box-shadow'))) && /var\(--do\)/.test(L(GK('.kho-the.kho-am', 'box-shadow'))), `${GK('.kho-the.kho-vang', 'box-shadow')} | ${GK('.kho-the.kho-am', 'box-shadow')}`);
  const GM = (c, t, l) => giaTriLoai(lk, c, t, l);
  k('A3f tiêu đề khối (.kho-muc) TRÊN MÀN HÌNH: Playfair var(--font-chu-dep) + đỏ đậm var(--do-dam)', L(GM('.kho-muc', 'font-family', 'man')) === 'var(--font-chu-dep)' && L(GM('.kho-muc', 'color', 'man')) === 'var(--do-dam)', `${GM('.kho-muc', 'font-family', 'man')} | ${GM('.kho-muc', 'color', 'man')}`);
  const bien = (n) => new RegExp(`--${n}:\\s*#[0-9a-f]{6}`, 'i').test(css);
  k('A3g các biến mới có đủ ở :root của index.css (--vang-nhat --vang-dam --do-nhat --luc --luc-nhat)', ['vang-nhat', 'vang-dam', 'do-nhat', 'luc', 'luc-nhat'].every(bien));
  const vienMon = ['border-top', 'border-top-style', 'border-top-color'].map((t) => GM('.kho-mon', t, 'in')).filter(Boolean).join(' ');
  k('A4c tờ IN phiếu kho không đổi vì CSS chung: .kho-muc (tiêu đề A · B · C trong .kho-in) khi in KHÔNG có phông / cỡ / màu riêng; .kho-mon khi in viền trên nét LIỀN và KHÔNG màu kem var(--vien) (đọc cả border-top, -style, -color) — đẹp hơn chỉ ở màn hình', ['font-family', 'font-size', 'color'].every((t) => GM('.kho-muc', t, 'in') === undefined) && /solid/.test(L(vienMon)) && !/dashed|dotted|var\(--vien\)/.test(L(vienMon)),
    ['font-family', 'font-size', 'color'].map((t) => GM('.kho-muc', t, 'in')).join(' | ') + ' | ' + vienMon);
  const emojiKho = [];
  let o = 0;
  for (const f of FILE_KHO) {
    let src = DOCCL(...f);
    if (f[2] === 'XemPhieu.jsx') { o = src.split(O_IN).length - 1; src = src.split(O_IN).join(''); }
    for (const d of emojiTrongMa(src)) emojiKho.push(`${f[2]}: ${d}`);
  }
  k('A4a không emoji / ký hiệu ✓ ✕ ⚠ ☐ trong mã của Kho/* (trừ ô ☐ khối in)', emojiKho.length === 0, `${emojiKho.length} dòng, vd: ${emojiKho.slice(0, 3).join(' ‖ ')}`);
  // KHO-IN-2 (chủ quán 23.12, LUAT §6.8): 2 ô của màn xem phiếu + 1 ô dùng chung của bảng in (O_TICK — DH / PX A)
  k('A4b ô ☐ của phiếu kho (XemPhieu.jsx) đúng 3 chỗ: 2 ở màn xem, 1 ở bảng in', o === 3, `${o} ô`);

  // ═══ B · khung chung ═══
  muc('B · vai trò tiếng Việt, chip nhóm một hàng');
  const lay = DOCCL('components', 'Layout.jsx');
  const goiVT = (lay.match(/\btenVaiTro\(user\??\.role\)/g) || []).length;
  k('B1a Layout.jsx: bảng TEN_VAI_TRO khai báo MỘT chỗ; tenVaiTro(user?.role) gọi đúng 1 chỗ (khối menu dùng chung cho thanh bên và menu kéo ra); không còn chuỗi Owner / Manager / Staff', (lay.match(/const TEN_VAI_TRO\b/g) || []).length === 1 && goiVT === 1 && !/['"`](Owner|Manager|Staff)['"`]/.test(boChuThichJs(lay)), `bảng ${(lay.match(/const TEN_VAI_TRO\b/g) || []).length} · gọi ${goiVT}`);
  let tv = null;
  let loiDung = '';
  try { tv = dung(`export { tenVaiTro } from ${JSON.stringify(CL('components', 'Layout.jsx'))};`).tenVaiTro; } catch (e) { loiDung = String(e.message).split('\n')[0]; }
  if (typeof tv !== 'function') { tv = () => undefined; loiDung = loiDung || 'Layout.jsx chưa xuất tenVaiTro'; }   // luôn đủ 4 ca dù chưa dựng được → SỐ CA không đổi giữa bản chưa vá và đã vá
  {
    k('B1b owner → Chủ quán · manager → Quản lý · staff → Nhân viên', tv('owner') === 'Chủ quán' && tv('manager') === 'Quản lý' && tv('staff') === 'Nhân viên', [tv('owner'), tv('manager'), tv('staff')].join(' | '));
    k('B1c vai trò lạ ("khach", "Owner" hoa) → hiện NGUYÊN mã, không rỗng, không "Nhân viên"', tv('khach') === 'khach' && tv('Owner') === 'Owner', [tv('khach'), tv('Owner')].join(' | '));
    k('B1d tên trùng thuộc tính của đối tượng ("constructor", "toString", "__proto__") → hiện nguyên mã, không phải hàm', ['constructor', 'toString', '__proto__'].every((m) => tv(m) === m), ['constructor', 'toString', '__proto__'].map((m) => typeof tv(m)).join(' | '));
    k('B1e chưa có vai trò (undefined / null / "") → chuỗi rỗng, không sập', tv(undefined) === '' && tv(null) === '' && tv('') === '');
  }
  const HT = '.bh-hang-tren', TAB = '.bh-hang-tren .bh-tab';
  k('B2a điện thoại (390 px): hàng nhóm món (.bh-hang-tren) MỘT hàng vuốt ngang — flex-wrap nowrap, overflow-x auto, ẩn thanh cuộn', L(GB(HT, 'flex-wrap', 390)) === 'nowrap' && L(GB(HT, 'overflow-x', 390)) === 'auto' && L(GB(HT, 'scrollbar-width', 390)) === 'none',
    [GB(HT, 'flex-wrap', 390), GB(HT, 'overflow-x', 390), GB(HT, 'scrollbar-width', 390)].join(' | '));
  k('B2b chip nhóm không co / không xuống dòng chữ ở điện thoại: flex none + white-space nowrap', L(GB(TAB, 'flex', 390)) === 'none' && L(GB(TAB, 'white-space', 390)) === 'nowrap', `${GB(TAB, 'flex', 390)} | ${GB(TAB, 'white-space', 390)}`);
  k('B2c máy tính (1280 px) GIỮ NHƯ NAY: hàng nhóm vẫn flex-wrap: wrap, không overflow-x auto, chip không bị ép flex none', L(GB(HT, 'flex-wrap', 1280)) === 'wrap' && L(GB(HT, 'overflow-x', 1280)) !== 'auto' && L(GB(TAB, 'flex', 1280)) !== 'none' && L(GB('.bh-tab', 'flex', 1280)) !== 'none');
  k('B2d ngay biên: 768 px một hàng, 769 px xuống dòng', L(GB(HT, 'flex-wrap', 768)) === 'nowrap' && L(GB(HT, 'flex-wrap', 769)) === 'wrap');
  k('B2e .bh-chip-hang (chip ghi chú ly / voucher / màn kết thúc trong cửa sổ nhỏ) KHÔNG đổi: vẫn xuống dòng ở 390 px — nowrap sẽ giấu chip ngoài mép màn', L(GB('.bh-chip-hang', 'flex-wrap', 390)) === 'wrap' && L(GB('.bh-chip-hang', 'overflow-x', 390)) !== 'auto', `${GB('.bh-chip-hang', 'flex-wrap', 390)}`);
  k('B2f hàng nhóm món đúng là .bh-hang-tren chứa các nút .bh-tab (lớp mà B2a canh còn được dùng) — BH-GON-1: hàng do NutChuongTrinh.jsx vẽ, nút nhóm là children', /className="bh-hang-tren"[\s\S]*?\{children\}/.test(DOCCL('pages', 'BanHang', 'NutChuongTrinh.jsx')) && /className=\{`bh-tab /.test(DOCCL('pages', 'BanHang', 'BanHangMoi.jsx')));

  // ═══ C · bỏ emoji màn hay dùng ═══
  muc('C · các màn hay dùng hết emoji, chữ trên nút giữ nguyên');
  const emojiC = [];
  for (const f of FILE_C) for (const d of emojiTrongMa(DOCCL(...f))) emojiC.push(`${f[1]}: ${d}`);
  k('C1a không emoji / ký hiệu trong mã của Orders · Reports · Orders/ThanhDonApp (DON-GOP-1, thay DonApp) · DoiSoat · ViKhach · SoSach · Layout', emojiC.length === 0, `${emojiC.length} dòng, vd: ${emojiC.slice(0, 3).join(' ‖ ')}`);
  const thieuImport = [];
  for (const f of FILE_C.concat(FILE_KHO.filter((x) => /\.jsx$/.test(x[2])))) {
    const src = DOCCL(...f), imp = (src.match(/import \{([^}]*)\} from 'lucide-react'/) || [, ''])[1].split(',').map((x) => x.trim());
    for (const m of src.matchAll(/<([A-Z][A-Za-z0-9]*) [^>]*className="ic"/g)) if (!imp.includes(m[1])) thieuImport.push(`${f[f.length - 1]}: ${m[1]}`);
  }
  k('C1b MỌI icon vẽ bằng <Xxx className="ic" …> đã import từ lucide-react (quên import = build vẫn qua nhưng TRẮNG màn lúc chạy)', thieuImport.length === 0, thieuImport.join(' ‖ '));
  const CHU_NUT = [['pages/Orders.jsx', ['Xóa hẳn', 'Đã TT', 'Chưa TT', 'Huỷ đơn']],   // DON-GOP-1: bỏ 'Xóa lọc' / 'Tất cả SP' (danh sách gộp không còn lọc theo sản phẩm); 'Huỷ đơn' của DonApp.jsx nay ở chi tiết đơn
     ['pages/Kho/NhanHang.jsx', ['Nhận đủ tất cả', 'Mua lẻ (không có đơn)', 'Chụp hoá đơn']], ['pages/Kho/XemPhieu.jsx', ['Đúng chuẩn']],
    ['pages/Reports.jsx', ['Gói SP', 'Đối soát', 'Sổ sách', 'Lâu chưa lấy']], ['components/ViKhach.jsx', ['Nạp tay (thử)', 'Điều chỉnh số dư', 'Lịch sử ví']]];
  const thieu = [];
  for (const [f, ds] of CHU_NUT) for (const c of ds) if (!DOCCL(...f.split('/')).includes(c)) thieu.push(`${f}: ${c}`);
  k('C1c chữ trên nút / nhãn giữ nguyên (chỉ bỏ emoji đứng trước)', thieu.length === 0, thieu.join(' ‖ '));
  const ord = DOCCL('pages', 'Orders.jsx'), dsd = DOCCL('pages', 'Orders', 'DanhSachDon.jsx');
  k('C1d bộ lọc đơn (DON-GOP-1) đủ 4 nút nguồn tatca / quay / app / giao — thay năm nhóm theo trạng thái thanh toán', ['tatca', 'quay', 'app', 'giao'].every((x) => dsd.includes(`['${x}', `)) && !/key: 'partial'/.test(ord));
  k('C1e Orders: chi tiết đơn vẫn vẽ dòng Tiền mặt / Chuyển khoản bằng icon lucide (không chuỗi emoji); danh sách gộp bỏ cột icon cách trả', /<Banknote className="ic"/.test(ord) && /<Landmark className="ic"/.test(ord) && !/getPaymentIcon/.test(ord));
  const ds = DOCCL('components', 'DoiSoat.jsx');
  k('C1f DoiSoat: tín hiệu màu không mất khi bỏ chấm 🔴🟡🟢 — bảng KET mang cả chữ lẫn màu (`[chữ, màu]`) và chỗ vẽ dùng màu đó', /const KET = \{[^}]*\[/.test(ds) && /KET\[[^\]]+\](?: \|\| \[\])?\)?\[1\]/.test(ds));

  // ═══ E · bổ sung 29.11: dải mờ trên iPhone (safe-area) + menu kéo ra sơn mài ═══
  muc('E · iPhone mở từ màn hình chính: nội dung dưới thanh giờ / pin; menu kéo ra cùng sơn mài với thanh bên');
  const html = DOC('client', 'index.html'), vp = (/<meta[^>]*name="viewport"[^>]*content="([^"]*)"/.exec(html) || [])[1] || '';
  const vpMap = Object.fromEntries(vp.split(',').map((x) => x.split('=').map((y) => y.trim())));
  k('E1a viewport có viewport-fit=cover, vẫn có width=device-width và KHÔNG user-scalable=no (T3 của thu_GIAODIEN3)', vpMap['viewport-fit'] === 'cover' && vpMap.width === 'device-width' && !['no', '0'].includes(vpMap['user-scalable']), vp);
  k('E1b theme-color = màu kem #FEF7ED (vùng thanh giờ cùng màu nền)', /<meta name="theme-color" content="#FEF7ED"\s*\/?>/i.test(html));
  const SA = (c, t, w) => /env\(safe-area-inset-(top|left|right)/.test(L(G(c, t, w)));
  k('E1c body chừa chỗ dưới thanh giờ ở MỌI bề rộng (390 điện thoại · 820 iPad · 1280): padding-top có env(safe-area-inset-top)', [390, 820, 1280].every((w) => /env\(safe-area-inset-top/.test(L(G('body', 'padding-top', w)))), [390, 820, 1280].map((w) => G('body', 'padding-top', w)).join(' | '));
  k('E1c2 iPhone xoay ngang (844 px, tai thỏ trái / phải): body padding-left có env(safe-area-inset-left), padding-right có env(safe-area-inset-right)', /env\(safe-area-inset-left/.test(L(G('body', 'padding-left', 844))) && /env\(safe-area-inset-right/.test(L(G('body', 'padding-right', 844))), `${G('body', 'padding-left', 844)} | ${G('body', 'padding-right', 844)}`);
  k('E1c3 thanh bên máy tính / iPad (fixed) lùi theo: .sidebar top + left có env(), chiều cao trừ env(safe-area-inset-top)', SA('.sidebar', 'top', 1280) && SA('.sidebar', 'left', 1280) && /env\(safe-area-inset-top/.test(L(G('.sidebar', 'height', 1280))), `${G('.sidebar', 'top', 1280)} | ${G('.sidebar', 'left', 1280)} | ${G('.sidebar', 'height', 1280)}`);
  // HIEN-THI-1 + BH-GON-1: phần chừa thanh giờ nằm ở khung co giãn .o-ban-hang .main-content ở MỌI cỡ máy (.bh lấy phần còn lại)
  k('E1d màn Bán hàng trừ phần chừa đó khỏi chiều cao ở cả điện thoại lẫn máy tính: khung .o-ban-hang .main-content height có env(safe-area-inset-top)', /env\(safe-area-inset-top/.test(L(GB('.o-ban-hang .main-content', 'height', 1280))) && /env\(safe-area-inset-top/.test(L(GB('.o-ban-hang .main-content', 'height', 390))), `${GB('.o-ban-hang .main-content', 'height', 1280)} | ${GB('.o-ban-hang .main-content', 'height', 390)}`);
  k('E1d2 không cuộn thừa đúng bằng phần chừa: .app-layout và .login-container min-height trừ env(safe-area-inset-top); thông báo nổi .thong-bao-khung top cộng env(safe-area-inset-top)', /env\(safe-area-inset-top/.test(L(G('.app-layout', 'min-height', 390))) && /env\(safe-area-inset-top/.test(L(G('.login-container', 'min-height', 390))) && SA('.thong-bao-khung', 'top', 390), `${G('.app-layout', 'min-height', 390)} | ${G('.login-container', 'min-height', 390)} | ${G('.thong-bao-khung', 'top', 390)}`);
  const coDuPhong = (luatCss, chon, tt) => { const rs = luatCss.filter((x) => x.chon.includes(chon) && x.khai.some(([q, v]) => q === tt && /env\(/.test(v))); return rs.length > 0 && rs.every((x) => { const ds = x.khai.filter(([q]) => q === tt); return ds.length >= 2 && !/env\(/.test(ds[0][1]); }); };
  const thieuDuPhong = [['.sidebar', 'top'], ['.sidebar', 'left'], ['.sidebar', 'height'], ['.app-layout', 'min-height'], ['.login-container', 'min-height'], ['.thong-bao-khung', 'top'], ['.main-content', 'padding-bottom'], ['.sales-layout > div.cart-panel', 'bottom']]
    .filter(([c, t]) => !coDuPhong(luat, c, t)).map(([c, t]) => `${c} ${t}`).concat(coDuPhong(lb, '.o-ban-hang .main-content', 'height') ? [] : ['.o-ban-hang .main-content height']);
  k('E1f mọi khai báo dùng env() có dòng DỰ PHÒNG bằng giá trị cũ đứng TRƯỚC (trình duyệt không hiểu env() bỏ cả khai báo → thanh bên / màn Bán hàng mất chiều cao)', thieuDuPhong.length === 0, thieuDuPhong.join(' ‖ '));
  k('E1g đáy iPhone (thanh Home, viewport-fit=cover làm env(safe-area-inset-bottom) > 0): điện thoại — .main-content padding-bottom và thanh giỏ .cart-panel bottom cộng env(safe-area-inset-bottom); .bh nằm TRONG khung đó (flex 1, không height — HIEN-THI-1) nên không tự trừ lần hai', /env\(safe-area-inset-bottom/.test(L(G('.main-content', 'padding-bottom', 390))) && /env\(safe-area-inset-bottom/.test(L(G('.sales-layout > div.cart-panel', 'bottom', 390))) && !L(GB('.bh', 'height', 390)) && L(GB('.bh', 'flex', 390)) === '1' && !!GB('.o-ban-hang .main-content', 'height', 390),
    [G('.main-content', 'padding-bottom', 390), G('.sales-layout > div.cart-panel', 'bottom', 390), GB('.bh', 'height', 390), GB('.o-ban-hang .main-content', 'height', 390)].join(' | '));
  k('E1e không có user-scalable=no ở bất kỳ thẻ nào của index.html (cho phóng to bằng hai ngón)', !/user-scalable\s*=\s*(no|0)/i.test(html));
  const bg = (c, t = 'background') => L(G(c, t, 390));
  k('E2a .mobile-menu hết nền trắng: dùng CHUNG var(--sidebar-bg) với thanh bên (một khối CSS, không chép lần hai)', /sidebar-bg/.test(L(G('.mobile-menu', 'background', 390))) && !/^(white|#fff)/.test(bg('.mobile-menu')), bg('.mobile-menu'));
  k('E2b mây vàng chìm của menu kéo ra là cùng quy tắc với thanh bên (.mobile-menu::before nhận ĐÚNG nền + độ mờ của .sidebar::before)', !!G('.mobile-menu::before', 'background', 390) && G('.mobile-menu::before', 'background', 390) === G('.sidebar::before', 'background', 1280) && G('.mobile-menu::before', 'opacity', 390) === G('.sidebar::before', 'opacity', 1280));
  k('E2c .mobile-menu chừa chỗ dưới thanh giờ: padding-top có env(safe-area-inset-top)', /env\(safe-area-inset-top\)/.test(L(G('.mobile-menu', 'padding-top', 390))), `${G('.mobile-menu', 'padding-top', 390)}`);
  k('E2d nút Đăng xuất của menu kéo ra: viền vàng nhạt như thanh bên (.mobile-menu .sidebar-thoat cùng border / chữ với .sidebar .sidebar-thoat)', !!G('.mobile-menu .sidebar-thoat', 'border', 390) && G('.mobile-menu .sidebar-thoat', 'border', 390) === G('.sidebar .sidebar-thoat', 'border', 1280) && G('.mobile-menu .sidebar-thoat', 'color', 390) === G('.sidebar .sidebar-thoat', 'color', 1280));
  k('E2e mục đang chọn trong menu kéo ra là lớp .nav-item.active của thanh bên (vạch vàng): Layout.jsx dùng `nav-item` cho CẢ HAI chỗ, không còn lớp mobile-menu-item', (lay.match(/`nav-item \$\{isActive/g) || []).length === 1 && !/mobile-menu-item|mobile-menu-header|mobile-menu-user|mobile-menu-logout/.test(lay));
  k('E2f một khối JSX cho cả hai menu: <NoiDungMenu dùng đúng 2 chỗ (thanh bên + menu kéo ra); khẩu hiệu KHAU_HIEU vẫn vẽ đúng 1 chỗ', (lay.match(/<NoiDungMenu\b/g) || []).length === 2 && (lay.match(/\{KHAU_HIEU\}/g) || []).length === 1 && (lay.match(/<img src=\{logo\}/g) || []).length === 1);
  k('E2g CSS cũ của menu trắng đã gỡ (không để mã chết): index.css không còn .mobile-menu-header / -user / -item / -logout / -nav', !/\.mobile-menu-(header|user|item|logout|nav)\b/.test(boChuThich(css)));
  k('E2h nút đóng menu có (lớp mobile-menu-dong, aria-label "Đóng menu") và đặt tuyệt đối góc phải, chừa safe-area', /className="mobile-menu-dong"/.test(lay) && /aria-label="Đóng menu"/.test(lay) && L(G('.mobile-menu > .mobile-menu-dong', 'position', 390)) === 'absolute' && /safe-area-inset-top/.test(L(G('.mobile-menu > .mobile-menu-dong', 'top', 390))));

  // ═══ D · nối vào bộ kiểm ═══
  muc('D · nối vào bộ kiểm');
  const kt = DOC('kiem_tra_truoc_khi_giao.js');
  k("D1a kiem_tra_truoc_khi_giao.js có chayBaiThat('cong_cu/thu_GIAODIEN4b.js') (không bị comment)", /^\s*chayBaiThat\('cong_cu\/thu_GIAODIEN4b\.js'\)/m.test(kt));
  k('D1b thu_GIAODIEN3 + thu_GIAODIEN4 vẫn còn trong bộ kiểm', /^\s*chayBaiThat\('cong_cu\/thu_GIAODIEN3\.js'\)/m.test(kt) && /^\s*chayBaiThat\('cong_cu\/thu_GIAODIEN4\.js'\)/m.test(kt));

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log(`  ✗ bài thử sập — ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
