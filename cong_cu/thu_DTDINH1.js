#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DT-DINH-1 — iPhone: vùng giờ / pin (tai thỏ) là MỘT dải cố định nền đặc, nội dung cuộn không chạy vào dưới thanh giờ rồi bị iOS làm mờ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (index.css chưa có luật fixed cao env(safe-area-inset-top)).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DTDINH1.js [--goc <thư mục gốc bản sao>]      (in "SỐ CA" và "n đạt · m hỏng")
 *  CÁCH KIỂM (nói thẳng): đọc CSS ĐÃ BUILD (file css mà client/dist/index.html trỏ tới), bộ đọc chỉ hiểu selector NGUYÊN VĂN và @media; KHÔNG dựng trang bằng
 *  trình duyệt, KHÔNG đo trên iPhone thật — chủ quán thử tay A4. Dải KHÔNG đòi cao > 0: máy tính / Android env() = 0.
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
    if (/^@media\b/i.test(dau)) ra.push(...phanTich(than, dau.replace(/\s+/g, ' ').toLowerCase()));
    else if (!dau.startsWith('@')) {
      const khai = new Map();
      for (const d of than.split(/;(?![^(]*\))/)) { const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d); if (m) khai.set(m[1].toLowerCase(), m[2].replace(/\s*!important\s*$/i, '').toLowerCase()); }
      ra.push({ dk, chon: dau.split(',').map((x) => x.trim().replace(/\s*>\s*/g, '>')), khai });
    }
    i = j;
  }
  return ra;
};
const chuan = (v) => String(v ?? '').toLowerCase().replace(/\s+/g, '');
const THANH_GIO = 'env(safe-area-inset-top)';

function main() {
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
  const kem = (luat.find((r) => r.chon.includes(':root')) || { khai: new Map() }).khai.get('--kem') || '';
  const meta = ((/name="theme-color"\s+content="([^"]+)"/i.exec(DOC('client', 'index.html')) || [])[1] || '').toLowerCase();
  k('A1d nền = màu nền của quán: var(--kem), --kem = theme-color của index.html', !!d && chuan(nen) === 'var(--kem)' && kem === meta && /^#[0-9a-f]{6}$/.test(kem), `nền: ${nen} · --kem: ${kem} · theme-color: ${meta}`);
  const dacHai = ['transparent', 'rgba(', 'hsla(', '/'];
  k('A1e nền ĐẶC: không transparent / rgba / hsla / alpha; không opacity < 1, filter, backdrop-filter', !!d && !dacHai.some((x) => nen.includes(x)) && !d.khai.has('backdrop-filter') && !d.khai.has('-webkit-backdrop-filter') && !d.khai.has('filter') && !(d.khai.has('opacity') && Number(d.khai.get('opacity')) < 1), d && [...d.khai.keys()].join(','));
  k('A1f pointer-events: none (bấm xuyên dải)', !!d && d.khai.get('pointer-events') === 'none');
  const la = !!d && d.chon.some((c) => /:{1,2}(before|after)$/.test(c));
  k('A1g dải là phần tử giả (::before / ::after) → phải có content, không thêm thành phần React', !!d && la && d.khai.has('content'), d && `chọn: ${d.chon.join(',')} · content: ${d.khai.get('content')}`);

  const KHAI_DAI = ['content', 'position', 'top', 'left', 'right', 'height', 'background', 'pointer-events', 'z-index'];
  k('A1h luật dải chỉ có ĐÚNG 9 khai báo (so bằng): không display / visibility / transform / margin / width / clip-path / mix-blend-mode làm dải tàng hình', !!d && [...d.khai.keys()].sort().join() === [...KHAI_DAI].sort().join(), d && [...d.khai.keys()].join(','));
  const giaBody = luat.filter((r) => r.chon.some((c) => /\bbody\b[^,]*:{1,2}(before|after)$/.test(c)));
  const luatMk = giaBody.filter((r) => r !== d);
  k('A1i cascade: đúng HAI luật nhắm phần tử giả của body — dải + `body:has(.mk):before { display: none }` (không luật nào đè sau lưng, không luật ẩn rộng hơn .mk)', giaBody.length === 2 && luatMk.length === 1 && luatMk[0].chon.join() === 'body:has(.mk):before' && [...luatMk[0].khai].join() === 'display,none', giaBody.map((r) => `${r.chon.join('+')}{${[...r.khai.keys()].join(',')}}`).join(' | '));

  muc('A2 · thứ tự lớp: trên nội dung + giỏ hàng, dưới hộp thoại / lớp phủ');
  const zNum = (r) => Number(r.khai.get('z-index'));
  const z = d ? zNum(d) : NaN;
  const coZ = luat.filter((r) => r !== d && r.khai.has('z-index') && Number.isFinite(zNum(r)));
  const toanMan = (r) => r.khai.get('position') === 'fixed' && /^0(px)?$/.test(chuan(r.khai.get('inset')));   // lớp phủ hộp thoại: fixed + inset 0
  const trongTrang = coZ.filter((r) => r.khai.get('position') !== 'fixed').map(zNum);   // nội dung trong luồng trang (0 · 1 · 2 · 5 · 10 · 20 · 30…)
  const lopPhu = coZ.filter(toanMan).map((r) => ({ c: r.chon[0], z: zNum(r) }));
  const duoi = Math.max(...trongTrang), tran = Math.min(...lopPhu.map((x) => x.z));
  k('A2a z-index là số nguyên, lớn hơn MỌI z-index của nội dung trong trang (không fixed)', Number.isInteger(z) && z > duoi, `z=${z} · lớn nhất bên dưới: ${duoi}`);
  k('A2b z-index nhỏ hơn MỌI lớp phủ toàn màn (fixed + inset 0: hộp thoại 1000, .gh-nen / .kho-anh-to 50 …) — lớp phủ tối vẫn phủ cả vùng trên', Number.isInteger(z) && lopPhu.length >= 6 && z < tran, `z=${z} · thấp nhất: ${tran} (${lopPhu.filter((x) => x.z === tran).map((x) => x.c).join(',')}) · ${lopPhu.length} lớp`);
  const bottom = luat.filter((r) => r.chon.includes('.bottom-nav') && r.khai.has('z-index')).map(zNum);
  k('A2c z-index nhỏ hơn thanh dưới .bottom-nav', Number.isInteger(z) && bottom.length > 0 && bottom.every((x) => z < x), `z=${z} · .bottom-nav: ${bottom.join(',')}`);
  const mk = luat.find((r) => r.chon.includes('.mk') && r.khai.get('position') === 'fixed');
  const anMk = luat.filter((r) => r.chon.some((c) => /^body:has\(\.mk\):{1,2}before$/.test(c))).at(-1);
  k('A2d màn khách (.mk fixed toàn màn, nền tối, không z-index) → body:has(.mk)::before { display: none } — dải kem không đè lên nền tối', !!mk && !mk.khai.has('z-index') && !!anMk && anMk.dk === '' && anMk.khai.get('display') === 'none', `.mk: ${mk ? 'có' : 'không thấy'} · ẩn: ${anMk ? anMk.khai.get('display') : 'không có luật'}`);

  muc('A3 · luật cũ còn (K5): nội dung đầu trang vẫn có chỗ');
  const bodyPad = luat.filter((r) => r.chon.includes('body') && r.khai.has('padding-top')).at(-1);
  k('A3a body { padding-top: env(safe-area-inset-top) } còn', !!bodyPad && chuan(bodyPad.khai.get('padding-top')) === THANH_GIO, bodyPad && bodyPad.khai.get('padding-top'));
  const sb = luat.filter((r) => r.chon.includes('.sidebar') && r.khai.has('top')).at(-1);
  k('A3b .sidebar (thanh trái) vẫn chừa env(safe-area-inset-top) — không chồng lên dải', !!sb && chuan(sb.khai.get('top')) === THANH_GIO, sb && sb.khai.get('top'));

  muc('B · nối vào bộ kiểm + nguồn khớp bản build');
  const kt = DOC('kiem_tra_truoc_khi_giao.js');
  k("B1 kiem_tra_truoc_khi_giao.js có chayBaiThat('cong_cu/thu_DTDINH1.js') (không bị comment)", /^\s*chayBaiThat\('cong_cu\/thu_DTDINH1\.js'\)/m.test(kt));
  const src = phanTich(DOC('client', 'src', 'index.css')).filter(cuaDai);
  k('B2 client/src/index.css cũng có luật dải (build không tụt hậu so với nguồn)', src.length > 0);

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
try { main(); } catch (e) { console.log(`  ✗ bài thử sập — ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); }
