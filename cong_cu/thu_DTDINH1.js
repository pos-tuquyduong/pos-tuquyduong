#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DT-DINH-1 — iPhone: vùng giờ / pin (tai thỏ) là MỘT dải cố định nền đặc, nội dung cuộn không chạy vào dưới thanh giờ rồi bị iOS làm mờ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (index.css chưa có luật fixed cao env(safe-area-inset-top)).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DTDINH1.js [--goc <thư mục gốc bản sao>]      (in "SỐ CA" và "n đạt · m hỏng")
 *  CÁCH KIỂM (nói thẳng): (1) đọc CSS ĐÃ BUILD (file css mà client/dist/index.html trỏ tới) bằng bộ đọc tự viết — hiểu @media / @supports / @layer, khai trùng,
 *  !important, luật lồng, nhưng KHÔNG mô phỏng cascade đầy đủ (selector so NGUYÊN VĂN); (2) phần C dựng CSS đó trong Chromium headless (Playwright) và đọc
 *  getComputedStyle. SỐ CA = 32 ca A + D + B (tất định, cổng A16); 7 ca C in ✓ / ✗ RIÊNG ngoài dòng tổng, ca C đỏ vẫn làm bài thoát 1 (khuôn thu_KHODONVI1 ĐO390).
 *  KHÔNG có playwright / Chromium (hay trình duyệt hỏng giữa chừng) thì phần C in "CHƯA KIỂM", không đỏ. KHÔNG đo trên iPhone thật — chủ quán thử tay A4.
 *  Dải KHÔNG đòi cao > 0 ở máy tính / Android (env() = 0). Chủ ý khoá chặt: dải có ĐÚNG 9 khai báo, đúng HAI luật nhắm ::before của body; việc sau cần thêm
 *  `body::before` khác phải sửa bài này cùng lúc.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const DOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
// Ca đo bằng Chromium (phần C): in ✓ / ✗ riêng, KHÔNG vào số ca ở dòng tổng — số ca phải tất định dù máy có Chromium hay không (cổng A16: máy cổng
// không có trình duyệt). Ca C đỏ vẫn làm bài thoát 1. Cùng khuôn cong_cu/thu_KHODONVI1.js (ĐO390: "dòng riêng, ngoài dòng tổng").
let hongC = 0, soCaC = 0;
const kC = (ten, dung, them = '') => {
  soCaC++;
  if (dung) console.log(`  ✓ ${ten}`); else { hongC++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);

// ── bộ đọc CSS: [{ dk, chon: [selector…], khai: Map(thuộc tính → giá trị) }] — câu sau thắng ──
const phanTich = (css, dk = '') => {
  const s = css.replace(/\/\*[\s\S]*?\*\//g, ''), ra = [];
  for (let i = 0; i < s.length;) {
    const a = s.indexOf('{', i), cham = s.indexOf(';', i);
    if (a < 0) break;
    if (cham >= 0 && cham < a && /^\s*@/.test(s.slice(i, cham))) { i = cham + 1; continue; }
    let sau = 1, j = a + 1;
    while (j < s.length && sau > 0) { if (s[j] === '{') sau++; else if (s[j] === '}') sau--; j++; }
    const dau = s.slice(i, a).trim(), than = s.slice(a + 1, j - 1);
    if (/^@(media|supports|layer|container)\b/i.test(dau)) ra.push(...phanTich(than, dau.replace(/\s+/g, ' ').toLowerCase()));   // luật trong @supports / @layer cũng được đếm (dk ≠ '')
    else if (!dau.startsWith('@')) {
      const khai = new Map(), trung = [], quan = [];   // trung = thuộc tính khai hai lần trong một luật · quan = có !important
      for (const d of than.split(/;(?![^(]*\))/)) {
        const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d);
        if (!m) continue;
        const ten = m[1].toLowerCase();
        if (khai.has(ten)) trung.push(ten);
        if (/!important\s*$/i.test(m[2])) quan.push(ten);
        khai.set(ten, m[2].replace(/\s*!important\s*$/i, '').toLowerCase());
      }
      // đồng nhất `::before` = `:before` (trình build đổi qua lại không làm đỏ oan — K2); `long` = luật có luật con (CSS lồng)
      ra.push({ dk, chon: dau.split(',').map((x) => x.trim().replace(/\s*>\s*/g, '>').replace(/::(before|after)$/, ':$1')), khai, trung, quan, long: than.includes('{') });
    }
    i = j;
  }
  return ra;
};
const chuan = (v) => String(v ?? '').toLowerCase().replace(/\s+/g, '');
const THANH_GIO = 'env(safe-area-inset-top)';

async function main() {
  muc('A · đọc client/dist (bản ĐÃ BUILD)');
  const html = DOC('client', 'dist', 'index.html');
  const tenCss = (/href="\/?assets\/([^"]+\.css)"/i.exec(html) || [])[1];
  const css = tenCss ? DOC('client', 'dist', 'assets', tenCss) : '';
  k('A0 dist/index.html trỏ tới một file css có nội dung', css.length > 1000, `file: ${tenCss}`);
  const luat = phanTich(css);
  const cuaDai = (r) => r.khai.get('position') === 'fixed' && chuan(r.khai.get('height')) === THANH_GIO;
  const dai = luat.filter(cuaDai);
  const d = dai.at(-1);

  muc('A1 · dải cố định, nền đặc, phủ đúng vùng tai thỏ');
  k('A1a có luật position: fixed + height env(safe-area-inset-top)', !!d, `thấy ${luat.filter((r) => r.khai.get('position') === 'fixed').length} luật fixed, không luật nào cao env(safe-area-inset-top)`);
  k('A1b top / left / right đều 0', !!d && ['top', 'left', 'right'].every((p) => /^0(px)?$/.test(chuan(d.khai.get(p)))), d && ['top', 'left', 'right'].map((p) => `${p}=${d.khai.get(p)}`).join(' '));
  k('A1c không đổi theo @media — mọi bề rộng cùng một luật (máy tính / Android env() = 0 → cao 0)', !!d && dai.every((r) => r.dk === ''), dai.map((r) => r.dk).join('|'));
  const nen = d ? (d.khai.get('background') ?? d.khai.get('background-color') ?? '') : '';
  const laTong = (r) => r.chon.every((c) => /^\[data-tong="?[a-z_]+"?\]$/.test(c));   // DONVI-1b: tông của từng hộ (tong.css) được đặt nền kem riêng — dải ăn theo qua var(--kem)
  const kemTong = luat.filter((r) => r.khai.has('--kem') && laTong(r));
  const khaiKem = luat.filter((r) => r.khai.has('--kem') && !laTong(r));   // --kem phải được định nghĩa ĐÚNG MỘT chỗ (:root) — không luật nào đổi lại ở body / *
  const kem = khaiKem.length === 1 && khaiKem[0].chon.join() === ':root' ? khaiKem[0].khai.get('--kem') : '';
  const meta = ((/name="theme-color"\s+content="([^"]+)"/i.exec(DOC('client', 'index.html')) || [])[1] || '').toLowerCase();
  k('A1d nền = màu nền của quán: var(--kem), --kem = theme-color của index.html', !!d && chuan(nen) === 'var(--kem)' && kem === meta && /^#[0-9a-f]{6}$/.test(kem), `nền: ${nen} · --kem: ${kem} · theme-color: ${meta}`);
  k('A1e DONVI-1b: mỗi tông ngoài đỏ son đặt --kem riêng, màu đặc → dải tai thỏ cùng màu nền của tông', kemTong.length === 3 && kemTong.every((r) => r.dk === '' && /^#[0-9a-f]{6}$/i.test(r.khai.get('--kem'))), kemTong.map((r) => `${r.chon}: ${r.khai.get('--kem')}`).join(' · '));
  const dacHai = ['transparent', 'rgba(', 'hsla(', '/'];
  k('A1e nền ĐẶC: không transparent / rgba / hsla / alpha; không opacity < 1, filter, backdrop-filter', !!d && !dacHai.some((x) => nen.includes(x)) && !d.khai.has('backdrop-filter') && !d.khai.has('-webkit-backdrop-filter') && !d.khai.has('filter') && !(d.khai.has('opacity') && Number(d.khai.get('opacity')) < 1), d && [...d.khai.keys()].join(','));
  k('A1f pointer-events: none (bấm xuyên dải)', !!d && d.khai.get('pointer-events') === 'none');
  const la = !!d && d.chon.some((c) => /:{1,2}(before|after)$/.test(c));
  k('A1g dải là phần tử giả (::before / ::after) → phải có content, không thêm thành phần React', !!d && la && /^(""|'')$/.test(chuan(d.khai.get('content'))), d && `chọn: ${d.chon.join(',')} · content: ${d.khai.get('content')}`);

  const KHAI_DAI = ['content', 'position', 'top', 'left', 'right', 'height', 'background', 'pointer-events', 'z-index'];
  k('A1h luật dải chỉ có ĐÚNG 9 khai báo (so bằng), không khai trùng, không !important: không display / visibility / transform / margin / width / clip-path / mix-blend-mode làm dải tàng hình', !!d && [...d.khai.keys()].sort().join() === [...KHAI_DAI].sort().join() && d.trung.length === 0 && d.quan.length === 0 && !d.long, d && `${[...d.khai.keys()].join(',')} · trùng: ${d.trung} · !important: ${d.quan}`);
  const pseudoDai = d ? d.chon[0].slice(d.chon[0].lastIndexOf(':') + 1) : '';
  const AN_DUOC = ['display', 'visibility', 'content', 'position', 'width', 'height', 'opacity', 'z-index', 'transform', 'clip-path', 'background', 'background-color'];   // `*:before{box-sizing}` (reset phổ biến) KHÔNG đếm — chỉ `*` có khai báo làm đổi hiển thị
  const giaBody = luat.filter((r) => r.chon.some((c) => new RegExp(`^(body([.#][\\w-]+|\\[[^\\]]*\\]|:[a-z-]+(\\([^)]*\\))?)*|\\*):${pseudoDai || '(before|after)'}$`).test(c) && (!c.startsWith('*') || AN_DUOC.some((p) => r.khai.has(p)))));   // CHÍNH body (+ class / giả lớp), cùng phần tử giả với dải; không bắt hậu duệ `body .x::before` (K5) và `body::after` khi dải ở ::before
  const luatMk = giaBody.filter((r) => r !== d);
  k('A1i cascade: đúng HAI luật nhắm phần tử giả của body (hay `*`) — dải + `body:has(.mk):<cùng phần tử giả> { display: none }` (không luật nào đè sau lưng, không ẩn rộng hơn .mk, không lệch before/after)', giaBody.length === 2 && luatMk.length === 1 && luatMk[0].chon.join() === `body:has(.mk):${pseudoDai}` && [...luatMk[0].khai].join() === 'display,none' && luatMk[0].dk === '' && luatMk[0].trung.length === 0, giaBody.map((r) => `${r.dk}${r.chon.join('+')}{${[...r.khai.keys()].join(',')}}`).join(' | '));
  const goc = luat.filter((r) => r.chon.some((c) => /^(html|body|:root|\*|html body)$/.test(c)));
  const lam = goc.filter((r) => r.long || ['transform', 'filter', 'perspective', 'contain', 'will-change', 'backdrop-filter'].some((p) => r.khai.has(p)));
  k('A1j gốc trang (html · body · :root · *) không có luật con (CSS lồng) và không transform / filter / contain / will-change — những thứ này làm `fixed` bám theo body thay vì khung nhìn', goc.length > 0 && lam.length === 0, lam.map((r) => r.chon.join()).join(' | '));
  const vp = (/name="viewport"\s+content="([^"]*)"/i.exec(html) || [])[1] || '';
  k('A1k dist/index.html còn viewport-fit=cover (thiếu thì env() = 0 trên iPhone, dải cao 0, không ai biết)', /viewport-fit\s*=\s*cover/i.test(vp), vp);
  // DT-DINH-2 (chủ quán 26.12 12:32): iOS 26+ phủ hiệu ứng mờ ~40–105 điểm lên đầu trang khi khai black-translucent — dải đặc của DT-DINH-1 không ngăn được. "default" = trang nằm DƯỚI thanh giờ.
  const ttTren = ['client/index.html', 'client/dist/index.html'].map((t) => (/<meta[^>]*name="apple-mobile-web-app-status-bar-style"[^>]*content="([^"]*)"/i.exec(DOC(...t.split('/'))) || [])[1]);
  k('A1l status-bar-style = default ở index.html nguồn và bản build (black-translucent làm iOS 26+ mờ đầu trang)', ttTren.every((x) => x === 'default'), ttTren.join(' | '));

  muc('A2 · thứ tự lớp: trên nội dung + giỏ hàng, dưới hộp thoại / lớp phủ');
  const zNum = (r) => (/^-?\d+$/.test(String(r.khai.get('z-index') ?? '').trim()) ? Number(r.khai.get('z-index')) : NaN);   // chỉ số nguyên thật: `40.0`, `4e1`, `calc()` → NaN
  const z = d ? zNum(d) : NaN;
  const coZ = luat.filter((r) => r !== d && Number.isFinite(zNum(r)));
  const khong0 = (v) => /^(0(px)?\s*)+$/.test(String(v ?? '').trim());
  const toanMan = (r) => r.khai.get('position') === 'fixed' && (khong0(r.khai.get('inset')) || ['top', 'left', 'right', 'bottom'].every((p) => khong0(r.khai.get(p))));   // lớp phủ: fixed + inset 0 (hay đủ bốn cạnh 0)
  const trongTrang = coZ.filter((r) => r.khai.get('position') !== 'fixed').map(zNum);   // nội dung trong luồng trang (0 · 1 · 2 · 5 · 10 · 20 · 30…)
  const lopPhu = coZ.filter(toanMan).map((r) => ({ c: r.chon[0], z: zNum(r) }));
  const duoi = Math.max(...trongTrang), tran = Math.min(...lopPhu.map((x) => x.z));
  const khongZ = luat.filter((r) => r !== d && toanMan(r) && !Number.isFinite(zNum(r)) && !r.chon.includes('.mk')).map((r) => r.chon[0]);   // lớp phủ toàn màn KHÔNG có z-index (trừ màn khách .mk, đã ẩn dải riêng)
  k('A2a z-index là số nguyên, lớn hơn MỌI z-index của nội dung trong trang (không fixed)', Number.isInteger(z) && z > duoi, `z=${z} · lớn nhất bên dưới: ${duoi}`);
  k('A2b z-index nhỏ hơn MỌI lớp phủ toàn màn (fixed + inset 0: hộp thoại 1000, .gh-nen / .kho-anh-to 50 …) — lớp phủ tối vẫn phủ cả vùng trên', Number.isInteger(z) && lopPhu.length >= 6 && z < tran && khongZ.length === 0, `z=${z} · thấp nhất: ${tran} (${lopPhu.filter((x) => x.z === tran).map((x) => x.c).join(',')}) · ${lopPhu.length} lớp · không z-index: ${khongZ.join(',')}`);
  const bottom = luat.filter((r) => r.chon.includes('.bottom-nav') && r.khai.has('z-index')).map(zNum);
  k('A2c z-index nhỏ hơn thanh dưới .bottom-nav', Number.isInteger(z) && bottom.length > 0 && bottom.every((x) => z < x), `z=${z} · .bottom-nav: ${bottom.join(',')}`);
  const khongSo = luat.filter((r) => r.khai.has('z-index') && !/^(-?\d+|auto)$/.test(String(r.khai.get('z-index')).trim())).map((r) => `${r.chon[0]}{z-index:${r.khai.get('z-index')}}`);
  k('A2e mọi z-index trong CSS là số nguyên (hay auto) — calc() / var() làm bài không so được thứ tự lớp', khongSo.length === 0, khongSo.join(' | '));
  // Dính TRONG khung cuộn riêng (overflow auto / scroll + max-height) bám đỉnh KHUNG, không bám đỉnh màn → không đè / bị dải che. Miễn ĐÚNG bộ chọn ghi
  // dưới, và chỉ khi khung của nó là khung cuộn ở MỌI bề rộng (A2g): có luật chung (ngoài @media) overflow auto / scroll + max-height, và KHÔNG luật nào
  // nhắm khung (kể cả trong @media, kể cả viết sau) đặt overflow / overflow-y khác auto / scroll hay max-height none. Giới hạn: selector so NGUYÊN VĂN —
  // luật nhắm khung bằng selector khác (`div.nc-bang`…) không thấy. NHU-CAU-BANG-1: đầu cột bảng Gắn nhu cầu (phiếu A1 đòi `position: sticky; top: 0`).
  const TRONG_KHUNG = { '.nc-bang thead th': '.nc-bang' };
  const cuon = (v) => /^(auto|scroll)$/.test(String(v ?? '').trim());
  const laKhungCuon = (chon) => {
    const ds = luat.filter((r) => r.chon.includes(chon));
    return ds.some((r) => r.dk === '' && r.khai.has('max-height') && cuon(r.khai.get('overflow-y') ?? r.khai.get('overflow')))
      && ds.every((r) => ['overflow', 'overflow-y'].every((p) => !r.khai.has(p) || cuon(r.khai.get(p))) && String(r.khai.get('max-height') ?? '').trim() !== 'none');
  };
  const mien = (r) => r.chon.every((c) => TRONG_KHUNG[c] && laKhungCuon(TRONG_KHUNG[c]));
  const chanDinh = luat.filter((r) => r !== d && ['fixed', 'sticky'].includes(r.khai.get('position')) && khong0(r.khai.get('top')) && !toanMan(r) && !mien(r) && r.chon.join() !== '#dinh-trang').map((r) => r.chon[0]);
  k('A2f không thanh nào khác dính ở top: 0 (fixed / sticky) — sẽ đè dải hay bị dải che; thanh ở đỉnh phải chừa env(safe-area-inset-top) như .sidebar', chanDinh.length === 0, chanDinh.join(', '));
  const saiMien = Object.entries(TRONG_KHUNG).filter(([c, khung]) => !luat.some((r) => r.chon.includes(c) && r.khai.get('position') === 'sticky' && khong0(r.khai.get('top'))) || !laKhungCuon(khung)).map(([c]) => c);
  k('A2g miễn A2f chỉ cho đầu cột dính TRONG khung cuộn riêng: bộ chọn miễn có sticky top 0; khung có luật chung overflow auto / scroll + max-height, không luật nào (cả @media, cả luật sau) bỏ cuộn', saiMien.length === 0, saiMien.join(', '));
  const mk = luat.find((r) => r.chon.includes('.mk') && r.khai.get('position') === 'fixed');
  const anMk = luat.filter((r) => r.chon.some((c) => /^body:has\(\.mk\):{1,2}before$/.test(c))).at(-1);
  k('A2d màn khách (.mk fixed toàn màn, nền tối, không z-index) → body:has(.mk)::before { display: none } — dải kem không đè lên nền tối', !!mk && !mk.khai.has('z-index') && !!anMk && anMk.dk === '' && anMk.khai.get('display') === 'none', `.mk: ${mk ? 'có' : 'không thấy'} · ẩn: ${anMk ? anMk.khai.get('display') : 'không có luật'}`);

  muc('A3 · luật cũ còn (K5): nội dung đầu trang vẫn có chỗ');
  const bodyPad = luat.filter((r) => r.chon.includes('body') && r.khai.has('padding-top')).at(-1);
  const datPad = luat.filter((r) => r.chon.some((c) => /^(html )?body$/.test(c)) && (r.khai.has('padding-top') || r.khai.has('padding')))   // luật body khác đặt lại padding (cả viết gọn `padding`)
    .filter((r) => chuan(r.khai.get('padding-top') ?? String(r.khai.get('padding')).trim().split(/\s+/)[0]) !== THANH_GIO).map((r) => r.chon.join());
  k('A3a body { padding-top: env(safe-area-inset-top) } còn, và không luật body / html body nào đặt lại padding-top khác', !!bodyPad && chuan(bodyPad.khai.get('padding-top')) === THANH_GIO && datPad.length === 0, `${bodyPad && bodyPad.khai.get('padding-top')} · đặt lại: ${datPad}`);
  const sb = luat.filter((r) => r.chon.includes('.sidebar') && r.khai.has('top')).at(-1);
  k('A3b .sidebar (thanh trái) vẫn chừa env(safe-area-inset-top) — không chồng lên dải', !!sb && chuan(sb.khai.get('top')) === THANH_GIO, sb && sb.khai.get('top'));

  // DT-DINH-3 (chủ quán 27.12: dải tên hộ vẫn mờ). Luật iOS 26+: giữa mép trên phải có phần tử THẬT, fixed, kín bề ngang, cao > 10px, background-color đặc thì mới thôi phủ mờ; phần tử giả không được tính.
  muc('D · DT-DINH-3: dải thật ở đầu trang để iOS 26+ thôi phủ mờ; biểu tượng cài kiểu cũ thì khu dải lùi khỏi vùng mờ');
  const dauThan = (h) => /<body>\s*(?:<!--[\s\S]*?-->\s*)*<div id="dinh-trang" aria-hidden="true"><\/div>/.test(h);
  k('D1 index.html nguồn + bản build: phần tử ĐẦU TIÊN trong body là <div id="dinh-trang" aria-hidden="true"> (đứng trước #root)', ['client/index.html', 'client/dist/index.html'].every((f) => dauThan(DOC(...f.split('/')))));
  const dt = luat.filter((r) => r.chon.join() === '#dinh-trang');
  const dtHien = dt.find((r) => r.khai.get('position') === 'fixed'), caoDt = dtHien ? /^(\d+)px$/.exec(dtHien.khai.get('height') || '') : null;
  k('D2 dải: fixed, top / left / right 0, background-color: var(--kem), cao HƠN 10px, bấm xuyên, z-index 40; không opacity / visibility / transform / width', !!dtHien && dtHien.khai.get('display') === 'block' && ['top', 'left', 'right'].every((p) => /^0(px)?$/.test(dtHien.khai.get(p) || ''))
    && chuan(dtHien.khai.get('background-color')) === 'var(--kem)' && !!caoDt && Number(caoDt[1]) > 10 && dtHien.khai.get('pointer-events') === 'none' && dtHien.khai.get('z-index') === '40'
    && !['opacity', 'visibility', 'transform', 'width', 'filter', 'backdrop-filter'].some((p) => dtHien.khai.has(p)), dtHien && [...dtHien.khai].map((x) => x.join(':')).join(';'));
  const coTrong = (r) => r && r.dk.startsWith('@supports') && chuan(r.dk).includes('-webkit-touch-callout:none');
  k('D3 K5: ngoài iPhone / iPad dải ẩn hẳn — luật gốc display: none, luật hiện nằm trong @supports (-webkit-touch-callout: none)', dt.length === 3 && dt[0].dk === '' && [...dt[0].khai].join() === 'display,none' && dt.slice(1).every(coTrong), dt.map((r) => r.dk || 'gốc').join(' | '));
  const khoi = [...css.matchAll(/@media ?([^{]+)\{@supports ?\(-webkit-touch-callout: ?none\) ?\{((?:[^{}]*\{[^{}]*\})*)\}\}/g)].map((m) => ({ dk: chuan(m[1]), than: chuan(m[2]) })).filter((x) => x.than.includes('#dinh-trang{'));
  k('D4 K5: cả hai khối chỉ chạy khi mở TỪ BIỂU TƯỢNG (display-mode: standalone) — Safari thường không đổi; khối thứ hai chỉ cho điện thoại ≤ 768 px', khoi.length === 2 && khoi.every((x) => x.dk.includes('(display-mode:standalone)')) && !khoi[0].dk.includes('768px') && /max-width:768px|width<=768px/.test(khoi[1].dk), khoi.map((x) => x.dk).join(' | '));
  k('D5 khu dải trên cùng lùi 28px khỏi vùng mờ khi biểu tượng cài kiểu cũ (env() > 0); điện thoại cài kiểu mới lùi đúng chiều cao dải', khoi.length === 2 && khoi[0].than.includes('.khu-dai{padding-top:min(env(safe-area-inset-top),28px)}') && khoi[1].than.includes(`.khu-dai{padding-top:max(${caoDt ? caoDt[0] : '?'},min(env(safe-area-inset-top),28px))}`), khoi.map((x) => x.than).join(' | '));
  k('D6 màn khách (nền tối) ẩn dải', luat.some((r) => r.chon.join() === 'body:has(.mk) #dinh-trang' && r.dk === '' && r.khai.get('display') === 'none'));
  k('D7 không luật nào khác nhắm #dinh-trang', luat.filter((r) => r.chon.some((c) => c.includes('dinh-trang'))).length === 4);

  muc('C · trình duyệt thật (Chromium headless): dựng CSS đã build, đọc getComputedStyle — không đoán từ chữ (env() thay bằng 20px)');
  let pw = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  if (!pw || !css) console.log('  ⚠ CHƯA KIỂM: không có playwright / Chromium (hoặc không có css) — phần C bị bỏ, KHÔNG tính là phép; chủ quán thử tay A4');
  else {
    let br = null;
    try { br = await pw.chromium.launch(); } catch { /* có gói playwright mà thiếu Chromium (cổng PR chỉ có `npm ci`) — cùng khuôn thu_KHODONVI1 */ }
    if (!br) console.log('  ⚠ CHƯA KIỂM: có playwright nhưng không khởi động được Chromium — phần C bị bỏ, KHÔNG tính là phép; chủ quán thử tay A4');
    else try {
      const trang = await br.newPage({ viewport: { width: 390, height: 800 } });
      const cssThu = css.split(THANH_GIO).join('20px');
      const doc = async (them) => {
        await trang.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${cssThu}</style></head><body>${them}<div style="height:3000px">nội dung</div></body></html>`, { waitUntil: 'domcontentloaded' });
        return trang.evaluate(() => {
          const c = getComputedStyle(document.body, '::before'), o = {};
          for (const p of ['display', 'content', 'position', 'top', 'left', 'width', 'height', 'backgroundColor', 'zIndex', 'pointerEvents', 'visibility', 'opacity', 'transform']) o[p] = c[p];
          o.paddingTop = getComputedStyle(document.body).paddingTop;
          return o;
        });
      };
      const mong = { display: 'block', content: '""', position: 'fixed', top: '0px', left: '0px', width: '390px', height: '20px', backgroundColor: 'rgb(254, 247, 237)', zIndex: '40', pointerEvents: 'none', visibility: 'visible', opacity: '1', transform: 'none', paddingTop: '20px' };
      const t = await doc('');
      const lech = Object.keys(mong).filter((p) => t[p] !== mong[p]).map((p) => `${p}: ${t[p]} (cần ${mong[p]})`);
      kC('C1 trang thường: ::before của body là hộp fixed 390 × 20 px, nền rgb(254,247,237), z 40, bấm xuyên, hiện; body còn padding-top 20 px', lech.length === 0, lech.join(' · '));
      await trang.evaluate(() => { const p = document.createElement('div'); p.id = 'dò'; p.style.cssText = 'position:fixed;top:0;height:1px'; document.body.appendChild(p); window.scrollTo(0, 1500); });
      const y = await trang.evaluate(() => document.getElementById('dò').getBoundingClientRect().top);
      kC('C2 cuộn xuống 1500 px: hộp fixed vẫn dính khung nhìn (không bị body / tổ tiên kéo đi theo)', y === 0, `top của hộp dò = ${y}`);
      const m = await doc('<div class="mk"></div>');
      kC('C3 màn khách (có .mk): ::before của body bị ẩn (display none)', m.display === 'none', `display = ${m.display}`);
      // DT-DINH-3: ép hai điều kiện (mở từ biểu tượng · iPhone) thành đúng, đo hộp thật
      const doIos = async (tren, rong, them = '') => {
        await trang.setViewportSize({ width: rong, height: 800 });
        const c = css.split(THANH_GIO).join(`${tren}px`).replace(/\(display-mode: ?standalone\)/g, '(min-width: 1px)').replace(/\(-webkit-touch-callout: ?none\)/g, '(display: block)');
        await trang.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${c}</style></head><body><div id="dinh-trang" aria-hidden="true"></div><div id="root"><div class="khu-dai"><div class="dai-ho"><span>HỘ</span></div></div>${them}<div style="height:3000px"></div></div></body></html>`, { waitUntil: 'domcontentloaded' });
        return trang.evaluate(() => {
          window.scrollTo(0, 0);   // cùng trang với C2 (đã cuộn 1500px)
          const e = document.getElementById('dinh-trang'), b = e.getBoundingClientRect(), c = getComputedStyle(e), h = document.querySelector('.dai-ho').getBoundingClientRect();
          return { hien: c.display, tren: b.top, rong: b.width, cao: b.height, nen: c.backgroundColor, cat: c.webkitBackgroundClip || c.backgroundClip, daiHo: h.top };
        });
      };
      const m1 = await doIos(0, 390), m2 = await doIos(62, 440), m3 = await doIos(0, 1180), m4 = await doIos(0, 390, '<div class="mk"></div>');
      kC('C4 biểu tượng kiểu mới (env = 0), 390 px: dải 390 × 12 px ở đỉnh, nền kem đặc; dải tên hộ nằm NGAY DƯỚI nó (không bị che)', m1.hien === 'block' && m1.tren === 0 && m1.rong === 390 && m1.cao === 12 && m1.nen === 'rgb(254, 247, 237)' && m1.cat === 'border-box' && m1.daiHo === 12, JSON.stringify(m1));
      kC('C5 biểu tượng kiểu cũ (env = 62), 440 px: dải tên hộ bắt đầu ở 62 + 28 = 90 px, dưới vùng mờ', m2.daiHo === 90, JSON.stringify(m2));
      kC('C6 iPad ngang 1180 px kiểu mới: dải không tô lên thanh bên, khu dải không lùi', m3.hien === 'block' && m3.cat === 'text' && m3.daiHo === 0, JSON.stringify(m3));
      kC('C7 màn khách: dải ẩn', m4.hien === 'none', JSON.stringify(m4));
    } catch (e) { console.log(`  ⚠ CHƯA KIỂM: trình duyệt hỏng giữa chừng (${String(e.message).split('\n')[0].slice(0, 100)}) — phần C bỏ dở, KHÔNG tính là phép`); } finally { await br.close().catch(() => {}); }
  }

  muc('B · nối vào bộ kiểm + nguồn khớp bản build');
  const kt = DOC('kiem_tra_truoc_khi_giao.js');
  k("B1 kiem_tra_truoc_khi_giao.js có chayBaiThat('cong_cu/thu_DTDINH1.js') (không bị comment)", /^\s*chayBaiThat\('cong_cu\/thu_DTDINH1\.js'\)/m.test(kt));
  const src = phanTich(DOC('client', 'src', 'index.css')).filter(cuaDai);
  k('B2 client/src/index.css cũng có luật dải (build không tụt hậu so với nguồn)', src.length > 0);

  if (soCaC) console.log(`\n  phần C (Chromium) — ${soCaC - hongC}/${soCaC} đạt, dòng riêng NGOÀI dòng tổng bên dưới${hongC ? ` · ✗ ${hongC} ca C hỏng → bài thoát 1` : ''}`);
  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong || hongC ? 1 : 0);
}
main().catch((e) => { console.log(`  ✗ bài thử sập — ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
