#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ CHUONG-KEO-1 — nút 🔔 nổi (điện thoại) kéo đi được, thả ra hít mép trái / phải, nhớ vị trí trên máy đó; chạm nhẹ vẫn mở sổ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:   node cong_cu/thu_CHUONGKEO1.js [--goc <thư mục gốc bản sao>]   (in "SỐ CA" và "n đạt · m hỏng")
 *  P · phép tính thuần (chuongKeo.js) · L · đọc / ghi vị trí (localStorage giả, lỗi → mặc định) · K · một lượt chạm qua taoKeo với sự kiện giả (kéo xong KHÔNG
 *  mở sổ, chạm nhẹ mở sổ) · V · thành phần vẽ thật (renderToStaticMarkup — khoá nhánh vẽ) · S · nối Layout / CSS nguồn + bản build (tĩnh).
 *  D · Chromium headless (Playwright): kéo thật bằng chuột + cảm ứng ở 390 px, đọc vị trí thật. In ✓ / ✗ RIÊNG, KHÔNG vào dòng tổng (cổng GitHub không có
 *  Chromium — SỐ CA phải bằng nhau ở hai nơi); ca D đỏ vẫn làm bài thoát 1. Không có Chromium → in CHƯA KIỂM. KHÔNG đo trên iPhone thật — chủ quán thử tay A6.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const REPO = path.resolve(path.join(__dirname, '..'));
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : REPO);
const SRC = path.join(GOC, 'client', 'src');
const DOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };
const sach = (s) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

let dat = 0, hong = 0, hongD = 0, soCaD = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 220) : ''}`); }
};
const kD = (ten, dung, them = '') => {   // ca Chromium: ngoài dòng tổng
  soCaD++;
  if (dung) console.log(`  ✓ ${ten}`); else { hongD++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 220) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const thu = (ten, f) => { try { const kq = f(); k(ten, kq === true, kq === true ? '' : String(kq)); } catch (e) { k(ten, false, 'ném: ' + (e && e.message)); } };

const kho = new Map();
let khoNem = false;
const lsGia = {
  getItem: (x) => { if (khoNem) throw new Error('SecurityError'); return kho.has(x) ? kho.get(x) : null; },
  setItem: (x, v) => { if (khoNem) throw new Error('QuotaExceededError'); kho.set(x, String(v)); },
  removeItem: (x) => { kho.delete(x); },
};

function dung(nenTang) {   // đóng gói chuongKeo.js + ThongBao.jsx (tệp chưa có trên gốc → module rỗng, ca dùng nó đỏ có lý do)
  const esbuild = require(path.join(REPO, 'client', 'node_modules', 'esbuild'));
  const co = (...p) => fs.existsSync(path.join(SRC, ...p));
  const nap = (ten, ...p) => (co(...p) ? `import * as ${ten} from ${JSON.stringify(path.join(SRC, ...p))};\n` : `const ${ten} = {};\n`);
  const noi = nenTang === 'node'
    ? nap('C', 'components', 'chuongKeo.js') + nap('TB', 'components', 'ThongBao.jsx')
      + `import { renderToStaticMarkup } from 'react-dom/server'; import { createElement as h } from 'react'; import { MemoryRouter } from 'react-router-dom';
export { C, TB, renderToStaticMarkup, h, MemoryRouter };`
      : nap('TB', 'components', 'ThongBao.jsx')
      + `import { createRoot } from 'react-dom/client'; import { createElement as h } from 'react'; import { MemoryRouter } from 'react-router-dom';
const d = document.createElement('div'); document.body.appendChild(d);
createRoot(d).render(h(MemoryRouter, { initialEntries: ['/orders'] }, h(TB.NutChuong, { lop: 'chuong-noi', keoDuoc: true })));`;
  const kq = esbuild.buildSync({ stdin: { contents: noi, resolveDir: path.join(REPO, 'client'), loader: 'js' }, bundle: true, write: false,
    format: nenTang === 'node' ? 'cjs' : 'iife', platform: nenTang === 'node' ? 'node' : 'browser', jsx: 'automatic',
    nodePaths: [path.join(REPO, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' });
  if (nenTang !== 'node') return kq.outputFiles[0].text;
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

async function main() {
  globalThis.localStorage = lsGia;
  globalThis.innerWidth = 390; globalThis.innerHeight = 800;
  let B;
  try { B = dung('node'); } catch (e) { console.log('  SẬP: không dựng được bản đóng gói — ' + e.message); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); }
  const { C, TB, renderToStaticMarkup, h, MemoryRouter } = B;
  const ve = (p) => renderToStaticMarkup(h(MemoryRouter, { initialEntries: ['/orders'] }, h(TB.NutChuong, p)));
  const moc = (s) => (s.match(/<span class="chuong [^"]*"[^>]*>/) || [''])[0];   // thẻ mở của khung nút
  const datVT = (v) => { khoNem = false; kho.clear(); if (v !== undefined) kho.set(C.KHOA_VI_TRI || 'pos_chuong_vi_tri', typeof v === 'string' ? v : JSON.stringify(v)); };
  const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b) || `${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`;

  muc('P · phép tính thuần (client/src/components/chuongKeo.js)');
  thu('P1 hằng có tên: NGUONG_KEO = 8, CO_NUT = 44 (so BẰNG — hằng tất định)', () => bang([C.NGUONG_KEO, C.CO_NUT], [8, 44]));
  thu('P1b laKeo: dời 7 px = chạm, 8 px = kéo (ngay dưới / ngay trên ngưỡng); dọc như ngang; chéo (5,5)≈7,07 chạm, (6,6)≈8,49 kéo', () =>
    bang([C.laKeo(7, 0), C.laKeo(8, 0), C.laKeo(0, -7), C.laKeo(0, -8), C.laKeo(5, 5), C.laKeo(6, 6), C.laKeo(0, 0)], [false, true, false, true, false, true, false]));
  thu('P2 thaNut hít mép theo TÂM nút (màn 390): trái 172 (tâm 194) → trai · 173 (tâm 195 = giữa) → phai · 0 → trai · 346 → phai', () =>
    bang([172, 173, 0, 346].map((x) => C.thaNut(x, 300, 390, 800).phia), ['trai', 'phai', 'trai', 'phai']));
  thu('P3 thaNut giữ độ cao đã thả, kẹp trong màn 800: −1 → 0 · 0 → 0 · 300 → 300 · 300,4 → 300 · 756 → 756 · 757 → 756 · 5000 → 756', () =>
    bang([-1, 0, 300, 300.4, 756, 757, 5000].map((y) => C.thaNut(10, y, 390, 800).y), [0, 0, 300, 300, 756, 756, 756]));
  thu('P3b màn thấp hơn nút (cao 30) → y = 0, không âm', () => bang(C.thaNut(10, 100, 390, 30), { phia: 'trai', y: 0 }));

  thu('P4 kieuNut: chưa kéo → {} · đã kéo → data-phia + --chuong-y · đang kéo → chỉ style top/left theo tay, right auto (không thuộc tính thừa)', () =>
    bang([C.kieuNut(null, null), C.kieuNut({ phia: 'trai', y: 300 }, null), C.kieuNut({ phia: 'trai', y: 300 }, { trai: 38, tren: 290 })],
      [{}, { 'data-phia': 'trai', style: { '--chuong-y': '300px' } }, { style: { top: 290, left: 38, right: 'auto' } }]));

  muc('L · đọc / ghi vị trí trên máy (localStorage giả)');
  thu('L1 chưa kéo lần nào → null (dùng chỗ mặc định như hôm nay)', () => { datVT(); return bang(C.docViTri(), null); });
  thu('L2 ghiViTri rồi docViTri → đúng vị trí; khoá lưu là pos_chuong_vi_tri', () => {
    datVT(); C.ghiViTri({ phia: 'trai', y: 312 }); return bang([C.docViTri(), C.KHOA_VI_TRI, [...kho.keys()]], [{ phia: 'trai', y: 312 }, 'pos_chuong_vi_tri', ['pos_chuong_vi_tri']]);
  });
  thu('L3 dữ liệu lạ → null: JSON hỏng · phía "giua" · y âm · y chuỗi · y NaN · null · mảng', () =>
    bang(['{hỏng', { phia: 'giua', y: 10 }, { phia: 'trai', y: -1 }, { phia: 'trai', y: '10' }, '{"phia":"trai","y":NaN}', 'null', '[]'].map((v) => { datVT(v); return C.docViTri(); }),
      [null, null, null, null, null, null, null]));
  thu('L4 localStorage ném (Safari riêng tư / đầy): docViTri → null, ghiViTri không ném; không có localStorage → null', () => {
    datVT({ phia: 'trai', y: 10 }); khoNem = true;
    const a = C.docViTri(); C.ghiViTri({ phia: 'phai', y: 20 }); khoNem = false;
    const g = globalThis.localStorage; delete globalThis.localStorage; let b; try { b = C.docViTri(); C.ghiViTri({ phia: 'phai', y: 1 }); } finally { globalThis.localStorage = g; }
    return bang([a, b], [null, null]);
  });

  thu('L5 biên y = 0: ghi {trai, 0} đọc lại đúng {trai, 0}; thả vượt mép trên (y −50 → thaNut kẹp 0) → ghi → tải lại vẫn đúng chỗ', () => {
    datVT(); C.ghiViTri({ phia: 'trai', y: 0 }); const a = C.docViTri();
    datVT(); C.ghiViTri(C.thaNut(10, -50, 390, 800)); return bang([a, C.docViTri()], [{ phia: 'trai', y: 0 }, { phia: 'trai', y: 0 }]);
  });

  muc('K · một lượt chạm (taoKeo, sự kiện giả): kéo xong KHÔNG mở sổ, chạm nhẹ mở sổ');
  const RECT = { left: 338, top: 100, right: 382, bottom: 144, width: 44, height: 44 };
  const ev = (x, y, nut = 0) => ({ button: nut, clientX: x, clientY: y, pointerId: 1, currentTarget: { getBoundingClientRect: () => RECT, setPointerCapture() {} } });
  const BAM = { detail: 1 }, LAP_TRINH = { detail: 0 };   // click từ con trỏ thật / từ .click() hoặc phím Enter
  const lam = () => { const ghi = { dang: [], vt: [] }; const t = C.taoKeo((v) => ghi.dang.push(v), (v) => ghi.vt.push(v)); return { t, ghi }; };
  thu('K1 chạm nhẹ (rung 7 px) rồi thả → boBam() = false (mở sổ), không dời, không ghi', () => {
    datVT(); const { t, ghi } = lam(); t.xuong(ev(360, 120)); t.di(ev(367, 120)); t.tha(); return bang([t.boBam(BAM), ghi.vt, kho.size, ghi.dang.filter(Boolean).length], [false, [], 0, 0]);
  });
  thu('K2 kéo đúng 8 px rồi thả → boBam() = true (KHÔNG mở sổ), hít mép, ghi máy', () => {
    datVT(); const { t, ghi } = lam(); t.xuong(ev(360, 120)); t.di(ev(360, 128)); t.tha();
    return bang([t.boBam(BAM), ghi.vt, C.docViTri()], [true, [{ phia: 'phai', y: 108 }], { phia: 'phai', y: 108 }]);
  });
  thu('K3 kéo sang trái 300 px, xuống 200: lúc kéo nút đi theo tay (trai/tren = rect + dời); thả → null rồi hít mép TRÁI, y = 300', () => {
    datVT(); const { t, ghi } = lam(); t.xuong(ev(360, 120)); t.di(ev(60, 320)); t.tha();
    return bang([ghi.dang, ghi.vt, t.boBam(BAM)], [[{ trai: 38, tren: 300 }, null], [{ phia: 'trai', y: 300 }], true]);
  });
  thu('K3b kéo ra xa rồi quay về đúng chỗ cũ → vẫn là KÉO (dính tới khi thả), không mở sổ', () => {
    datVT(); const { t } = lam(); t.xuong(ev(360, 120)); t.di(ev(390, 120)); t.di(ev(360, 120)); t.tha(); return bang(t.boBam(BAM), true);
  });
  thu('K4 sau một lần kéo mà iOS KHÔNG phát click: lượt chạm sau vẫn mở sổ (lượt mới xoá dấu kéo cũ)', () => {
    datVT(); const { t } = lam(); t.xuong(ev(360, 120)); t.di(ev(60, 320)); t.tha(); t.xuong(ev(60, 320)); t.tha(); return bang(t.boBam(BAM), false);
  });
  thu('K5 boBam xoá dấu: gọi lần hai → false', () => {
    datVT(); const { t } = lam(); t.xuong(ev(360, 120)); t.di(ev(60, 320)); t.tha(); return bang([t.boBam(BAM), t.boBam(BAM)], [true, false]);
  });
  thu('K6 không có lượt chạm (bàn phím / bamChuongDangHien gọi .click()) → boBam() = false', () => bang(lam().t.boBam(LAP_TRINH), false));
  thu('K10 kéo bằng NGÓN TAY (trình duyệt KHÔNG phát click) rồi nút "+n" gọi .click() / phím Enter (detail 0) → vẫn mở sổ; cú click thật kế đó không bị nuốt', () => {
    datVT(); const { t } = lam(); t.xuong(ev(360, 120)); t.di(ev(60, 320)); t.tha(); return bang([t.boBam(LAP_TRINH), t.boBam(BAM)], [false, false]);
  });
  thu('K10b kéo bằng CHUỘT rồi click thật (detail 1) → bỏ cú bấm; click lập trình ngay sau đó → mở', () => {
    datVT(); const { t } = lam(); t.xuong(ev(360, 120)); t.di(ev(60, 320)); t.tha(); return bang([t.boBam(BAM), t.boBam(LAP_TRINH)], [true, false]);
  });
  thu('K11 bắt đầu lượt thì giữ con trỏ (setPointerCapture đúng pointerId) — tay lướt nhanh ra ngoài nút vẫn kéo tiếp; chuột phải không giữ', () => {
    const giu = []; const e = (nut, id) => ({ ...ev(360, 120, nut), pointerId: id, currentTarget: { getBoundingClientRect: () => RECT, setPointerCapture: (x) => giu.push(x) } });
    const { t } = lam(); t.xuong(e(0, 7)); t.tha(); t.xuong(e(2, 9)); return bang(giu, [7]);
  });
  thu('K12 thả thấp (đỉnh nút 600) trên màn 390 × 800 → y 600: kẹp theo CHIỀU CAO màn (innerHeight), không theo chiều rộng', () => {
    datVT(); const { t, ghi } = lam(); t.xuong(ev(360, 120)); t.di(ev(360, 620)); t.tha(); return bang(ghi.vt, [{ phia: 'phai', y: 600 }]);
  });
  thu('K7 chuột di khi chưa bấm / sau khi thả: không dời nút; chuột phải (button 2) không bắt đầu lượt', () => {
    datVT(); const { t, ghi } = lam(); t.di(ev(10, 10)); t.xuong(ev(360, 120)); t.tha(); t.di(ev(10, 10));
    t.xuong(ev(360, 120, 2)); t.di(ev(10, 10)); t.tha(); return bang([ghi.dang, ghi.vt, t.boBam(BAM)], [[], [], false]);
  });
  thu('K8 thả hai lần (pointerup rồi pointercancel) → ghi MỘT lần', () => {
    datVT(); const { t, ghi } = lam(); t.xuong(ev(360, 120)); t.di(ev(60, 320)); t.tha(); t.tha(); return bang(ghi.vt.length, 1);
  });
  thu('K9 pointercancel giữa chừng khi CHƯA quá ngưỡng → không dời, không ghi', () => {
    datVT(); const { t, ghi } = lam(); t.xuong(ev(360, 120)); t.di(ev(363, 121)); t.tha(); return bang([ghi.vt, kho.size], [[], 0]);
  });

  muc('V · thành phần vẽ thật (NutChuong)');
  thu('V1 nút nổi đã kéo sang trái (máy nhớ y 300) → khung nút data-phia="trai" + --chuong-y:300px; vẫn MỘT nút (không thêm nút mới)', () => {
    datVT({ phia: 'trai', y: 300 }); const v = ve({ lop: 'chuong-noi', keoDuoc: true }), m = moc(v);
    return (m.includes('data-phia="trai"') && m.includes('--chuong-y:300px') && (v.match(/<button/g) || []).length === 1) || v;
  });
  thu('V2 chưa kéo lần nào → khung nút y như hôm nay (không thuộc tính lạ)', () => { datVT(); return bang(moc(ve({ lop: 'chuong-noi', keoDuoc: true })), '<span class="chuong chuong-noi">'); });
  thu('V3 thanh trái máy tính (không keoDuoc) dù máy có vị trí đã lưu → không đổi', () => {
    datVT({ phia: 'trai', y: 300 }); return bang(moc(ve({ lop: 'chuong-trai' })), '<span class="chuong chuong-trai">');
  });
  thu('V4 localStorage ném → vẽ được, về chỗ mặc định', () => { datVT(); khoNem = true; try { return bang(moc(ve({ lop: 'chuong-noi', keoDuoc: true })), '<span class="chuong chuong-noi">'); } finally { khoNem = false; } });
  thu('V5 nút đã kéo sang PHẢI (y 500) → data-phia="phai"; sổ mở ra mang data-phia="phai"', () => {
    datVT({ phia: 'phai', y: 500 }); const s = ve({ lop: 'chuong-noi', keoDuoc: true, moBanDau: true });
    return (moc(s).includes('data-phia="phai"') && /<div class="chuong-ds"[^>]*data-phia="phai"/.test(s)) || s.slice(0, 300);
  });
  thu('V6 nút ở TRÁI, sổ mở → sổ mang data-phia="trai" (CSS đặt sổ sát mép trái); chưa kéo → sổ không có data-phia', () => {
    datVT({ phia: 'trai', y: 300 }); const a = ve({ lop: 'chuong-noi', keoDuoc: true, moBanDau: true }); datVT(); const b = ve({ lop: 'chuong-noi', keoDuoc: true, moBanDau: true });
    return (/<div class="chuong-ds"[^>]*data-phia="trai"/.test(a) && /<div class="chuong-ds" role="dialog" aria-label="Thông báo hôm nay">/.test(b)) || a.slice(0, 200) + ' | ' + b.slice(0, 200);
  });

  muc('S · nối Layout + CSS (nguồn bỏ chú thích; bản build)');
  const lay = sach(DOC('client', 'src', 'components', 'Layout.jsx'));
  k('S1 Layout: <NutChuong lop="chuong-noi" keoDuoc /> đúng 1 · <NutChuong lop="chuong-trai" /> (máy tính, KHÔNG keoDuoc) đúng 1 · lop="chuong-dai" (BH-GON-1: trong dải tên hộ, KHÔNG keoDuoc) đúng 1 · tổng 3',
    (lay.match(/<NutChuong lop="chuong-noi" keoDuoc \/>/g) || []).length === 1 && (lay.match(/<NutChuong lop="chuong-trai" \/>/g) || []).length === 1 && (lay.match(/<NutChuong lop="chuong-dai" \/>/g) || []).length === 1 && (lay.match(/<NutChuong\b/g) || []).length === 3,
    (lay.match(/<NutChuong[^>]*>/g) || []).join(' '));
  const tb = sach(DOC('client', 'src', 'components', 'ThongBao.jsx'));
  const nut = (tb.match(/<button type="button" className="chuong-nut".*$/m) || [''])[0];   // cả dòng: onClick có "=>" nên không cắt ở ">"
  k('S1b nút chuông nối đủ 4 sự kiện pointer (cảm ứng lẫn chuột) + onClick hỏi boBam() trước khi mở sổ',
    ['onPointerDown={tay?.xuong}', 'onPointerMove={tay?.di}', 'onPointerUp={tay?.tha}', 'onPointerCancel={tay?.tha}'].every((x) => nut.includes(x)) && /onClick=\{\(e\) => \{ if \(tay\?\.boBam\(e\)\) return;/.test(nut), nut);
  k('S1c NutChuong nối đúng dây: khung nút rải kieuNut(vt, dangKeo) (cả nhánh ĐANG KÉO); taoKeo(setDangKeo, setVt) đúng thứ tự; vt đọc từ docViTri() khi keoDuoc',
    /<span className=\{`chuong \$\{lop\}`\} \{\.\.\.kieuNut\(vt, dangKeo\)\}>/.test(tb) && /const \[dangKeo, setDangKeo\] = useState\(null\);/.test(tb)
    && /const \[tay\] = useState\(\(\) => \(keoDuoc \? taoKeo\(setDangKeo, setVt\) : null\)\);/.test(tb) && /const \[vt, setVt\] = useState\(\(\) => \(keoDuoc \? docViTri\(\) : null\)\);/.test(tb),
    (tb.match(/^.*(kieuNut|taoKeo\(|docViTri\().*$/gm) || []).join(' | ').slice(0, 300));
  const css = sach(DOC('client', 'src', 'index.css'));
  const iMed = css.lastIndexOf('@media (max-width: 768px)', css.indexOf('.chuong-noi { display: block'));
  const med = iMed >= 0 ? css.slice(iMed, css.indexOf('\n}', iMed)) : '';
  const luat = (sel) => (med.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\{([^}]*)\\}')) || ['', ''])[1];
  k('S2 luật mới CHỈ nằm trong @media (max-width: 768px) của chuông nổi — máy tính không đổi',
    !!med && !/\[data-phia/.test(css.slice(0, iMed)) && !/\[data-phia/.test(css.slice(iMed + med.length)) && /\.chuong-noi\[data-phia\]/.test(med), `media ở ${iMed}`);
  const kep = luat('.chuong-noi[data-phia]');
  k('S3 nút nổi: touch-action none (kéo không cuộn trang); top = var(--chuong-y) rồi clamp(tai thỏ + 8, --chuong-y, 100vh − thanh dưới − safe-area dưới − 108) rồi bản 100dvh',
    /touch-action: none/.test(luat('.chuong-noi .chuong-nut'))
    && kep.includes('top: var(--chuong-y); top: clamp(calc(env(safe-area-inset-top) + 8px), var(--chuong-y), calc(100vh - var(--chua-duoi) - env(safe-area-inset-bottom) - 108px)); top: clamp(calc(env(safe-area-inset-top) + 8px), var(--chuong-y), calc(100dvh - var(--chua-duoi) - env(safe-area-inset-bottom) - 108px));')
    && /right: auto; left: 8px;/.test(luat('.chuong-noi[data-phia="trai"]')), kep);
  k('S4 sổ khi nút đã kéo: [data-phia="trai"] sát mép trái 8 px; [data-phia] đứng ngay dưới tai thỏ, cao tối đa min(70vh, màn − 16 − hai vùng an toàn) (vh rồi dvh)',
    /right: auto; left: 8px;/.test(luat('.chuong-ds[data-phia="trai"]'))
    && luat('.chuong-ds[data-phia]').includes('top: calc(env(safe-area-inset-top) + 8px); max-height: min(70vh, calc(100vh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom))); max-height: min(70vh, calc(100dvh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));'), luat('.chuong-ds[data-phia]'));
  const ck = sach(DOC('client', 'src', 'components', 'chuongKeo.js'));
  k('S5 không gửi gì lên máy chủ: chuongKeo.js không fetch / không gọi utils/api; ThongBao.jsx không import api', !!ck && !/fetch\s*\(|utils\/api|XMLHttpRequest|sendBeacon/.test(ck) && !/utils\/api/.test(tb), ck ? '' : 'chưa có chuongKeo.js');
  const html = DOC('client', 'dist', 'index.html');
  const tenCss = (/href="\/?assets\/([^"]+\.css)"/i.exec(html) || [])[1];
  const cssDist = tenCss ? DOC('client', 'dist', 'assets', tenCss) : '';
  k('S6 bản build (client/dist) có luật chuông kéo — quên build thì quầy chạy mã cũ (P1)', /\.chuong-noi\[data-phia\]\{[^}]*clamp\(/.test(cssDist) && /touch-action:none/.test(cssDist), tenCss);
  k("S7 kiem_tra_truoc_khi_giao.js có chayBaiThat('cong_cu/thu_CHUONGKEO1.js') (không bị comment)", /^\s*chayBaiThat\('cong_cu\/thu_CHUONGKEO1\.js'\)/m.test(DOC('kiem_tra_truoc_khi_giao.js')));

  muc('D · Chromium headless 390 × 844: kéo thật (CSS đã build + thành phần thật) — NGOÀI dòng tổng');
  let pw = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  if (!pw || !cssDist) console.log('  ⚠ CHƯA KIỂM: không có playwright (hoặc chưa có css build) — phần D bị bỏ, KHÔNG tính là phép; chủ quán thử tay A6');
  else {
    let br = null;
    try { br = await pw.chromium.launch(); } catch { /* có gói mà thiếu Chromium (cổng PR) */ }
    if (!br) console.log('  ⚠ CHƯA KIỂM: có playwright nhưng không khởi động được Chromium — phần D bị bỏ, KHÔNG tính là phép; chủ quán thử tay A6');
    else try {
      const js = dung('browser');
      const trangHtml = `<!doctype html><html><head><meta charset="utf-8"><style>${cssDist}</style></head><body><div style="height:3000px">nội dung</div><script>${js.replace(/<\/script/g, '<\\/script')}</script></body></html>`;
      const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
      await ctx.route('http://thu.chuong/**', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: trangHtml }));
      const tr = await ctx.newPage();
      const mo = async () => { await tr.goto('http://thu.chuong/'); await tr.waitForSelector('.chuong-noi .chuong-nut'); };
      const hop = (sel) => tr.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, phia: e.closest('.chuong')?.dataset.phia ?? e.dataset.phia ?? null }; }, sel);
      const coSo = () => tr.evaluate(() => !!document.querySelector('.chuong-ds'));
      const keoChuot = async (x0, y0, x1, y1) => { await tr.mouse.move(x0, y0); await tr.mouse.down(); await tr.mouse.move(x1, y1, { steps: 6 }); await tr.mouse.up(); };
      await mo();
      const a = await hop('.chuong-noi .chuong-nut');
      kD('D1 chưa kéo: nút ở chỗ như hôm nay (phải 8 px, trên 8 px), không data-phia', a && a.r === 382 && a.t === 8 && a.phia === null, JSON.stringify(a));
      await keoChuot(360, 30, 365, 31); const moNhe = await coSo();
      if (moNhe) await tr.mouse.click(200, 700);   // bấm nền đóng sổ
      kD('D2 chạm nhẹ bằng chuột (dời 5 px) → sổ mở; nút không dời', moNhe && (await hop('.chuong-noi .chuong-nut')).r === 382, `sổ mở: ${moNhe}`);
      await tr.mouse.move(360, 30); await tr.mouse.down(); await tr.mouse.move(200, 300, { steps: 6 }); const giua = await hop('.chuong-noi .chuong-nut');
      kD('D3a ĐANG kéo (chưa thả): nút đi theo tay — tâm nút ở chỗ con trỏ (200, 300)', Math.abs((giua.l + giua.r) / 2 - 200) <= 1 && Math.abs((giua.t + giua.b) / 2 - 300) <= 1, JSON.stringify(giua));
      await tr.mouse.move(60, 400, { steps: 6 }); await tr.mouse.up();
      const b = await hop('.chuong-noi .chuong-nut'); const luu = await tr.evaluate(() => localStorage.getItem('pos_chuong_vi_tri'));
      kD('D3 kéo bằng chuột sang trái-giữa → thả: KHÔNG mở sổ, hít mép trái (left 8), giữ độ cao thả (378), máy nhớ', !(await coSo()) && b.phia === 'trai' && b.l === 8 && b.t === 378 && /"trai"/.test(luu || ''), JSON.stringify(b) + ' ' + luu);
      await mo(); const c = await hop('.chuong-noi .chuong-nut');
      kD('D4 tải lại trang → nút vẫn ở mép trái, cùng độ cao', c.phia === 'trai' && c.l === 8 && c.t === 378, JSON.stringify(c));
      await tr.mouse.click(30, 400); const s = await hop('.chuong-ds');
      kD('D5 bấm nút ở mép trái → sổ mở, nằm TRỌN trong màn 390 × 844, sát mép trái', !!s && s.l === 8 && s.r <= 390 && s.t >= 0 && s.b <= 844, JSON.stringify(s));
      await tr.mouse.click(200, 700);
      await keoChuot(30, 400, 300, 840); const d = await hop('.chuong-noi .chuong-nut');
      kD('D6 kéo xuống tận đáy → hít mép phải, đáy nút không đè thanh dưới + thanh Xem giỏ (≤ 844 − 90 − 64)', d.phia === 'phai' && d.r === 382 && d.b <= 844 - 90 - 64 && d.b > 600, JSON.stringify(d));
      await tr.setViewportSize({ width: 700, height: 360 }); const e = await hop('.chuong-noi .chuong-nut');   // ≤ 768 px mới có nút nổi (iPhone ngang 844 là bố cục máy tính)
      kD('D7 đổi cỡ màn còn 700 × 360 (thấp) → nút kẹp lại trong màn, vẫn mép phải', e.b <= 360 && e.t >= 8 && e.r === 692, JSON.stringify(e));
      await tr.setViewportSize({ width: 390, height: 844 });
      const cdp = await ctx.newCDPSession(tr);
      const cham = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await tr.evaluate(() => window.scrollTo(0, 0)); const g = await hop('.chuong-noi .chuong-nut'); const gx = (g.l + g.r) / 2, gy = (g.t + g.b) / 2;
      await cham('touchStart', gx, gy); for (let i = 1; i <= 6; i++) await cham('touchMove', gx - i * 50, gy - i * 40);
      await tr.waitForTimeout(200); await cham('touchMove', gx - 300, gy - 240); await tr.waitForTimeout(200); await cham('touchEnd');   // dừng tay rồi mới nhấc: nhấc khi còn đà thì Chromium coi là vuốt và NUỐT cú chạm kế tiếp (đo 07.12) — hành vi trình duyệt, ghi CHƯA KIỂM
      const f = await hop('.chuong-noi .chuong-nut'); const cuon = await tr.evaluate(() => window.scrollY);
      kD('D8 kéo bằng NGÓN TAY lên trên-trái → hít mép trái, trang KHÔNG cuộn theo (touch-action none), không mở sổ', f.phia === 'trai' && f.l === 8 && cuon === 0 && !(await coSo()), JSON.stringify(f) + ` cuộn ${cuon}`);
      await tr.evaluate(() => document.querySelector('.chuong-noi .chuong-nut').click()); const moLapTrinh = await coSo();
      kD('D8b ngay sau khi kéo bằng ngón tay (không có click), nút "+n" gọi .click() → sổ VẪN mở', moLapTrinh);
      if (moLapTrinh) await tr.mouse.click(200, 700);
      await tr.touchscreen.tap(30, (f.t + f.b) / 2); await tr.waitForTimeout(100);
      kD('D9 chạm nhẹ bằng ngón tay → sổ mở', await coSo());
    } catch (e) { console.log(`  ⚠ CHƯA KIỂM: trình duyệt hỏng giữa chừng (${String(e.message).split('\n')[0].slice(0, 140)}) — phần D bỏ dở, KHÔNG tính là phép`); } finally { await br.close().catch(() => {}); }
  }

  if (soCaD) console.log(`\n  phần D (Chromium) — ${soCaD - hongD}/${soCaD} đạt, dòng riêng NGOÀI dòng tổng bên dưới${hongD ? ` · ✗ ${hongD} ca D hỏng → bài thoát 1` : ''}`);
  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong || hongD ? 1 : 0);
}
main().catch((e) => { console.log(`  SẬP: ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
