#!/usr/bin/env node
/**
 * ═════════════════════════════════════════════════════════════════
 *  THỬ HIEN-THI-1 — điện thoại: thanh "Xem giỏ" và mọi nút cuối màn Bán hàng nằm TRỌN trên thanh điều hướng đáy + nút giỏ tròn,
 *  dù phía trên có 0 / 1 / 2 dải (trạm in, việc cần duyệt — cả hai NGOÀI .bh)
 * ═════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ (.bh cao = 100dvh − phần chừa đáy, KHÔNG trừ dải phía trên → đáy .bh tụt xuống dưới thanh đáy).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_HIENTHI1.js [--goc <thư mục gốc bản sao>] [--anh <thư mục ghi ảnh>]   (in "SỐ CA" và "n đạt · m hỏng")
 *  CÁCH KIỂM (nói thẳng):
 *   A  CSS đã build (client/dist) + nguồn: bố cục co giãn — điện thoại ở màn Bán hàng, .main-content là cột flex cao đúng màn, .bh lấy phần còn
 *      lại (flex 1, min-height 0), KHÔNG còn phép trừ chiều cao cố định; một chỗ chừa thanh đáy (--chua-duoi); máy tính / bảng giữ luật cũ.
 *      Bộ đọc CSS tự viết (selector so NGUYÊN VĂN), KHÔNG mô phỏng cascade — phần D đo thật.
 *   D  Chromium thật trên kho tạm của gia_lap (tiến trình con), client/dist ĐÃ BUILD: 3 cỡ 375×667 (không safe-area) · 390×844 · 430×932
 *      (giả lập safe-area: env() trên 47 / dưới 34 thay thẳng trong CSS) × 0 / 1 / 2 dải × giỏ 1 món và 12 món — getBoundingClientRect: đáy
 *      .bh-thanh-gio ≤ đỉnh thanh đáy và đỉnh nút tròn; trang giỏ: đáy khung giỏ cuộn ≤ đỉnh đó, nút cuối (cuộn tới đáy) không bị che
 *      (elementFromPoint); khung chọn món: nút cuối nằm trên vạch Home (đáy − safe-area dưới). Ca D in ✓ / ✗ RIÊNG ngoài dòng tổng (số ca tất
 *      định dù máy có Chromium hay không — cổng A16); ca D đỏ vẫn làm bài thoát 1. Không có Chromium thì in "CHƯA KIỂM", không đỏ.
 *      Phần D KHÔNG chạy khi có --goc (bản sao đột biến không dựng được máy chủ) — phần A bắt đột biến.
 *  KHÔNG đo trên iPhone Safari thật (thanh địa chỉ co / giãn, dvh thật) — chủ quán thử tay.
 *  Dải 1 = thanh trạm in (khu-dai của khung chung, NGOÀI .bh) — giả lập bằng route /in/tom-tat; dải 2 = thêm dải việc (DaiViec của Layout, NGOÀI .bh
 *  và ngoài khu-dai) — route /viec/tom-tat trả thêm một kết quả huỷ. Mức 2 bật thêm "Đang bán không kiểm kho" (công tắc thật — dải này nằm TRONG .bh).
 *  D8 / A11: màn kết thúc sau khi thu tiền mặt thật (nút In hoá đơn / Đơn mới) với 2 dải — lỗi CÓ SẴN trên gốc (nút Đơn mới dưới thanh đáy).
 *  D7: màn Bán hàng có nội dung dài hơn khung (vd màn báo lỗi của ErrorBoundary) → khung cuộn được, nút cuối đưa lên trên thanh đáy được.
 *  A10: thanh "Có thay đổi chưa lưu" (Cài đặt, cố định đáy màn) chừa vạch Home — đường song song của chỗ chừa đáy (soát độc lập vòng 1).
 *  Hạn phần D (110 s) nhỏ hơn hạn 120 s của chayBaiThat: quá hạn thì bài tự in CHƯA KIỂM.
 * ═════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const iA = process.argv.indexOf('--anh');
const THU_MUC_ANH = iA > 0 ? path.resolve(process.argv[iA + 1]) : '';
const LA_CON = process.argv.includes('--do-that');
const DOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 220) : ''}`); }
};
const muc = (t) => console.log('\n' + t);

// ── bộ đọc CSS (khuôn thu_DTDINH1): [{ dk, chon: [selector…], khai: Map(thuộc tính → [giá trị theo thứ tự khai]) }] ──
const phanTich = (css, dk = '') => {
  const s = css.replace(/\/\*[\s\S]*?\*\//g, ''), ra = [];
  for (let i = 0; i < s.length;) {
    const a = s.indexOf('{', i), cham = s.indexOf(';', i);
    if (a < 0) break;
    if (cham >= 0 && cham < a && /^\s*@/.test(s.slice(i, cham))) { i = cham + 1; continue; }
    let sau = 1, j = a + 1;
    while (j < s.length && sau > 0) { if (s[j] === '{') sau++; else if (s[j] === '}') sau--; j++; }
    const dau = s.slice(i, a).trim(), than = s.slice(a + 1, j - 1);
    if (/^@(media|supports|layer|container)\b/i.test(dau)) ra.push(...phanTich(than, dau.replace(/\s+/g, '').toLowerCase()));
    else if (!dau.startsWith('@')) {
      const khai = new Map(), tho = new Map();
      for (const d of than.split(/;(?![^(]*\))/)) {
        const m = /^\s*([\w-]+)\s*:\s*([\s\S]*?)\s*$/.exec(d);
        if (!m) continue;
        const ten = m[1].toLowerCase();
        khai.set(ten, [...(khai.get(ten) || []), m[2].replace(/\s+/g, '').toLowerCase()]);
        tho.set(ten, [...(tho.get(ten) || []), m[2].replace(/\s+/g, ' ').trim().toLowerCase()]);
      }
      ra.push({ dk, chon: dau.split(',').map((x) => x.trim().replace(/\s+/g, ' ')), khai, tho });
    }
    i = j;
  }
  return ra;
};
const DT = '@media(max-width:768px)';   // điều kiện @media đã bỏ mọi khoảng trắng (bộ đọc ở trên)
const cuoi = (luat, chon, tt, dk) => {   // giá trị CUỐI của thuộc tính tt trong các luật có đúng selector chon (dk: '' = ngoài @media, DT = điện thoại)
  const v = luat.filter((r) => r.dk === dk && r.chon.includes(chon) && r.khai.has(tt)).flatMap((r) => r.khai.get(tt));
  return v.length ? v[v.length - 1] : undefined;
};
const moi = (luat, chon, tt, dk) => luat.filter((r) => r.dk === dk && r.chon.includes(chon) && r.khai.has(tt)).flatMap((r) => r.khai.get(tt));

function kiemCss(css, nhan) {
  const L = phanTich(css);
  const KHUNG = '.o-ban-hang .main-content';
  // BH-GON-1 (chủ quán 29.12): khung co giãn áp cho MỌI cỡ máy → luật nằm ngoài @media
  k(`A1${nhan} mọi cỡ máy, màn Bán hàng: ${KHUNG} { display: flex; flex-direction: column } — khung chính là cột co giãn`,
    cuoi(L, KHUNG, 'display', '') === 'flex' && cuoi(L, KHUNG, 'flex-direction', '') === 'column' && !L.some((r) => r.dk !== '' && r.chon.includes(KHUNG)), `${cuoi(L, KHUNG, 'display', '')} · ${cuoi(L, KHUNG, 'flex-direction', '')}`);
  const cao = moi(L, KHUNG, 'height', '');
  k(`A2${nhan} ${KHUNG} cao ĐÚNG màn: khai cuối = calc(100dvh - env(safe-area-inset-top)) (thanh giờ đã nằm ở đệm trên của body), có dòng dự phòng 100vh trước`,
    cao.at(-1) === 'calc(100dvh-env(safe-area-inset-top))' && cao.slice(0, -1).includes('calc(100vh-env(safe-area-inset-top))'), cao.join(' | '));
  const bhFlex = cuoi(L, '.bh', 'flex', '');
  k('A3' + nhan + ' mọi cỡ máy: .bh { flex: 1 } — lấy phần còn lại sau MỌI dải phía trên', bhFlex === '1' || /^1(1(0|0%|0px|auto)?)?$/.test(String(bhFlex)), bhFlex);
  k('A4' + nhan + ' điện thoại: .bh { min-height: 0 } — được co dưới nội dung (thắng min-height 480px của máy tính)', cuoi(L, '.bh', 'min-height', DT) === '0' || cuoi(L, '.bh', 'min-height', DT) === '0px', cuoi(L, '.bh', 'min-height', DT));
  const bhCao = moi(L, '.bh', 'height', DT);
  k('A5' + nhan + ' điện thoại: .bh KHÔNG còn chiều cao trừ cố định (100dvh / 100vh − …); chỉ được height: auto', bhCao.every((v) => v === 'auto') && !bhCao.some((v) => /\d+d?vh/.test(v)), bhCao.join(' | ') || '(không khai)');
  const pd = moi(L, '.main-content', 'padding-bottom', DT);
  k('A6' + nhan + ' MỘT chỗ chừa thanh đáy: .main-content (điện thoại) padding-bottom cuối = calc(var(--chua-duoi) + env(safe-area-inset-bottom)); không luật nào khác đọc --chua-duoi để tính chiều cao .bh / khung',
    pd.at(-1) === 'calc(var(--chua-duoi)+env(safe-area-inset-bottom))'
      && !L.some((r) => r.chon.some((c) => /(^|\s)\.bh$|main-content/.test(c)) && [...r.khai.entries()].some(([t, v]) => /height/.test(t) && v.some((x) => x.includes('--chua-duoi')))),
    pd.join(' | '));
  const bhMay = L.filter((r) => r.chon.includes('.bh') && r.khai.has('height'));
  k('A7' + nhan + ' BH-GON-1: KHÔNG cỡ máy nào .bh có chiều cao trừ cứng (trước: máy tính calc(100vh - 90px) — có dải trạm in là đáy giỏ tụt khỏi màn); ngoài điện thoại min-height 480px (màn thấp thì cuộn trong khung)',
    bhMay.length === 0 && cuoi(L, '.bh', 'min-height', '') === '480px', bhMay.map((r) => `${r.dk} ${r.khai.get('height')}`).join(' | '));
  const vh = L.flatMap((r) => ['height', 'min-height'].filter((t) => /100vh/.test((r.khai.get(t) || []).at(-1) || '')).map((t) => `${r.chon.join(',')} ${t}`));
  k('A13' + nhan + ' KHOÁ (BH-GON-1): không luật nào chốt height / min-height bằng 100vh — dòng cuối phải là 100dvh (iPhone / iPad mở từ biểu tượng: 100vh cao hơn phần web thật → cả trang trôi, dải trên bị cắt)', vh.length === 0
    && ['body', '.app-layout', '.sidebar', '.login-container'].every((c) => L.some((r) => r.dk === '' && r.chon.includes(c) && ['height', 'min-height'].some((t) => /100dvh/.test((r.khai.get(t) || []).at(-1) || '')))), vh.join(' · '));
  const kh = moi(L, '.bh-khung:not(.bh-noi)', 'padding-bottom', '');
  k('A8' + nhan + ' khung chọn món (tấm trượt từ đáy) chừa vạch Home: .bh-khung:not(.bh-noi) padding-bottom cuối = calc(1rem + env(safe-area-inset-bottom)) (máy tính: env() = 0 → 1rem như cũ); không luật .bh-khung nào trong @media đặt lại padding-bottom',
    kh.at(-1) === 'calc(1rem+env(safe-area-inset-bottom))' && !L.some((r) => r.dk !== '' && r.chon.some((c) => c.startsWith('.bh-khung')) && (r.khai.has('padding-bottom') || r.khai.has('padding'))), kh.join(' | ') || '(không khai)');
  k(`A9${nhan} ${KHUNG} overflow-y: auto — khung cao cố định: nội dung dài hơn (màn báo lỗi…) vẫn cuộn được, không bị cắt`,
    cuoi(L, KHUNG, 'overflow-y', '') === 'auto' && !moi(L, KHUNG, 'overflow', '').length, cuoi(L, KHUNG, 'overflow-y', ''));
  const tl = L.filter((r) => r.chon.includes('.thanh-luu'));
  const tlPd = tl.flatMap((r) => r.khai.get('padding') || []);
  k('A10' + nhan + ' thanh "Có thay đổi chưa lưu" (.thanh-luu, cố định đáy màn): padding cuối có env(safe-area-inset-bottom) ở cạnh dưới; không luật nào đặt riêng padding-bottom; chỗ đệm cuối form .thanh-luu-cho cộng cùng phần đó',
    /^10px16pxcalc\(10px\+env\(safe-area-inset-bottom\)\)$/.test(tlPd.at(-1) || '') && !tl.some((r) => r.khai.has('padding-bottom'))
      && cuoi(L, '.thanh-luu-cho', 'height', '') === 'calc(72px+env(safe-area-inset-bottom))', tlPd.join(' | ') + ' · chỗ đệm ' + cuoi(L, '.thanh-luu-cho', 'height', ''));
  const X = (chon, tt) => L.filter((r) => r.dk === DT && r.chon.some((c) => c.replace(/\s*>\s*/g, '>') === chon) && r.khai.has(tt)).flatMap((r) => r.khai.get(tt)).at(-1);
  const XONG = '.bh-hai-trang .bh-xong';
  k(`A11${nhan} điện thoại: màn kết thúc một cột (${XONG}) cuộn trong khung như trang giỏ: height 100%, overflow-y auto, các con flex-shrink 0 (khung xem trước hoá đơn không co), lề tự động thay justify-content center; ≥ 769 px không có luật ${XONG} nào (phiếu: giữ nguyên)`,
    X(XONG, 'height') === '100%' && X(XONG, 'overflow-y') === 'auto' && X(XONG, 'justify-content') === 'flex-start' && X(XONG + '>*', 'flex-shrink') === '0'
      && X(XONG + '>:first-child', 'margin-top') === 'auto' && X(XONG + '>:last-child', 'margin-bottom') === 'auto'
      && !L.some((r) => r.dk !== DT && r.chon.some((c) => c.startsWith(XONG))),
    [X(XONG, 'height'), X(XONG, 'overflow-y'), X(XONG, 'justify-content'), X(XONG + '>*', 'flex-shrink'), X(XONG + '>:first-child', 'margin-top'), X(XONG + '>:last-child', 'margin-bottom')].join(' · '));
}

async function main() {
  muc('A · CSS đã build (client/dist) — bản quầy đang chạy');
  const html = DOC('client', 'dist', 'index.html');
  const tenCss = (/href="\/?assets\/([^"]+\.css)"/i.exec(html) || [])[1];
  const css = tenCss ? DOC('client', 'dist', 'assets', tenCss) : '';
  k('A0 dist/index.html trỏ tới một file css có nội dung', css.length > 1000, `file: ${tenCss}`);
  kiemCss(css, 'a');
  muc('A · CSS nguồn (index.css + BanHang/banHang.css) — build không tụt hậu so với nguồn');
  kiemCss(DOC('client', 'src', 'index.css') + '\n' + DOC('client', 'src', 'pages', 'BanHang', 'banHang.css'), 'b');

  muc('A12 · KHOÁ (bài học vòng 1): mọi thanh cố định sát đáy màn chừa vạch Home');
  const CAC_CSS = ['index.css', 'components/theKhach.css', 'pages/GiaoHang/giaoHang.css', 'pages/Kho/inPhieuKho.css', 'pages/Kho/kho.css', 'pages/ManKhach/manKhach.css', 'pages/BanHang/banHang.css'];
  const canhDuoi = (v) => {   // cạnh DƯỚI của padding viết tắt: 1–2 giá trị → giá trị đầu; 3–4 giá trị → giá trị thứ ba (tách theo khoảng trắng ngoài ngoặc)
    const p = []; let sau = 0, cur = '';
    for (const ch of v) { if (ch === '(') sau++; if (ch === ')') sau--; if (ch === ' ' && !sau) { if (cur) p.push(cur); cur = ''; } else cur += ch; }
    if (cur) p.push(cur);
    return p[p.length >= 3 ? 2 : 0] || '';
  };
  const cuoiTho = (r, t) => (r.tho.get(t) || []).at(-1) || '';
  const thieuHome = (css) => phanTich(css).filter((r) => (r.khai.get('position') || []).at(-1) === 'fixed' && /^0(px)?$/.test((r.khai.get('bottom') || []).at(-1) || '')
    && ![cuoiTho(r, 'padding-bottom'), cuoiTho(r, 'bottom'), cuoiTho(r, 'height'), canhDuoi(cuoiTho(r, 'padding'))].some((v) => v.includes('safe-area-inset-bottom'))).map((r) => r.chon.join(','));
  for (const [nhan, css] of [['a', DOC('client', 'dist', 'assets', tenCss || '-')], ['b', CAC_CSS.map((f) => DOC('client', 'src', ...f.split('/'))).join('\n')]]) {
    const ds = thieuHome(css);
    k(`A12${nhan} ${nhan === 'a' ? 'CSS đã build' : 'mọi file CSS nguồn (client/src, ' + CAC_CSS.length + ' file)'}: không luật nào "position: fixed; bottom: 0" mà thiếu env(safe-area-inset-bottom) ở CẠNH DƯỚI (padding-bottom, cạnh dưới của padding, bottom, height — cùng một luật — luật tách đôi, style nội dòng JSX: không soi)`,
      css.length > 1000 && ds.length === 0, ds.join(' · ') || `css ${css.length} ký tự`);
  }

  muc('B · nối khung');
  const lay = DOC('client', 'src', 'components', 'Layout.jsx');
  k("B1 Layout.jsx: app-layout mang lớp 'o-ban-hang' ở màn Bán hàng, .main-content chứa khu-dai + màn (Outlet) — luật A1 có chỗ bám",
    /laManBanHang\(location\.pathname\) \? 'app-layout o-ban-hang'/.test(lay) && /<main className="main-content">[\s\S]*?className="khu-dai"[\s\S]*?<Outlet \/>[\s\S]*?<\/main>/.test(lay));
  const bh = DOC('client', 'src', 'pages', 'BanHang', 'BanHangMoi.jsx');
  k('B2 BanHangMoi.jsx: thanh "Xem giỏ" (.bh-thanh-gio) là con trực tiếp của .bh, SAU .bh-than — nằm ở đáy cột, không trong vùng cuộn',
    /<div className=\{`bh-than [\s\S]*?<\/div>\s*\{haiTrang && trang === 'mon'[^\n]*\n\s*<div className="bh-thanh-gio">/.test(bh));
  k("B3 kiem_tra_truoc_khi_giao.js (npm test) gọi chayBaiThat('cong_cu/thu_HIENTHI1.js', MT_SACH)", /^chayBaiThat\('cong_cu\/thu_HIENTHI1\.js', MT_SACH\);/m.test(DOC('kiem_tra_truoc_khi_giao.js')));

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`\n${hong ? '✗' : '✓'} ${dat} đạt · ${hong} hỏng`);
  let hongD = 0;
  if (iG < 0) hongD = phanD();
  process.exit(hong || hongD ? 1 : 0);
}

// ── D · Chromium thật (tiến trình con, kho tạm, môi trường sạch) — khuôn thu_DONHOP1 ──
function phanD() {
  console.log('\nD · Chromium thật trên kho tạm (dòng riêng, ngoài SỐ CA)');
  const env = Object.fromEntries(Object.entries(process.env).filter(([x]) => /^(PATH|HOME|TMPDIR|LANG|LC_ALL|SYSTEMROOT|PLAYWRIGHT_BROWSERS_PATH)$/.test(x)));
  if (!env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync('/opt/pw-browsers')) env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';   // npm test lọc sạch môi trường (DON-HOP-1)
  const r = spawnSync(process.execPath, [__filename, '--do-that', ...(THU_MUC_ANH ? ['--anh', THU_MUC_ANH] : [])], { env, encoding: 'utf8', timeout: 110000 });
  const ra = (r.stdout || '') + (r.stderr ? '\n' + r.stderr.split('\n').slice(0, 3).join('\n') : '');
  const dong = ra.split('\n').filter((x) => /^\s*(✓|✗|CHƯA KIỂM)/.test(x));
  dong.forEach((x) => console.log(x));
  const loi = dong.filter((x) => /^\s*✗/.test(x)).length;
  if (r.status === 3 || r.status === 4 || !dong.length || (r.error && !loi)) { console.log(`  CHƯA KIỂM phần D (${r.error ? 'quá hạn / không chạy được: ' + r.error.code + ' · ' : ''}thoát ${r.status}): ${ra.split('\n').filter(Boolean).slice(-2).join(' · ').slice(0, 220)}`); return 0; }
  if (r.status !== 0 && !loi) { console.log(`  ✗ D sập (thoát ${r.status}): ${ra.slice(-300)}`); return 1; }
  console.log(`  phần D — ${dong.length - loi}/${dong.length} đạt`);
  return loi ? 1 : 0;
}

const CO = [
  { ten: '375×667', w: 375, h: 667, tren: 0, duoi: 0 },
  { ten: '390×844', w: 390, h: 844, tren: 47, duoi: 34 },
  { ten: '430×932', w: 430, h: 932, tren: 47, duoi: 34 },
  { ten: '430×873 mở từ biểu tượng', w: 430, h: 873, vh: 932, tren: 0, duoi: 34 },   // BH-GON-1: iOS, biểu tượng kiểu "default": 100vh = cả màn hình (932) > phần web thật (873) → trang trôi được 59 px (ảnh chủ quán 29.12)
];
// BH-GON-1: máy rộng hơn 768 px (có thanh bên) — D9
const CO_RONG = [{ ten: 'iPad đứng 820×1156', w: 820, h: 1156, vh: 1180 }, { ten: 'iPad ngang 1180×796', w: 1180, h: 796, vh: 820 }, { ten: 'máy tính 1280×720', w: 1280, h: 720, vh: 720 }];
const vhThat = (css, vh) => (vh ? css.replace(/\b100vh\b/g, vh + 'px') : css);

async function doThat() {
  let daIn = 0, sap = 0;
  const ghi = (ok, ten, them = '') => { daIn++; process.stdout.write(`  ${ok ? '✓' : '✗'} ${ten}${!ok && them ? '  — ' + them : ''}\n`); };
  process.on('exit', (m) => { if (!daIn) process.stdout.write(`  CHƯA KIỂM — phần D thoát sớm (mã ${m}), chưa đo được ca nào\n`); });
  try {
    const { main: dungMay } = require('./gia_lap/chay.js');   // phép A1 của gia_lap chạy NGAY ở dòng này (thấy biến máy thật → thoát 3)
    const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'hien_thi_'));
    process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
    const may = await dungMay({ thuMuc });
    const goc = may.goc.replace(/\/api\/pos$/, '');
    const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] }));
    const MK = 'hien_thi_1357';
    await may.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MK, 4)]);
    await may.db.run("UPDATE pos_chuong_trinh SET dang_bat = 1 WHERE ma IN ('hoc_sinh_gioi', 'sinh_nhat')");   // BH-GON-1: đủ nút như quầy thật → hàng dài hơn màn (D10)
    await may.db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, created_at, updated_at) VALUES ('Nạp thử', 100000, 110000, '2026-12-29T08:00:00', '2026-12-29T08:00:00')");
    const nv = (await may.db.queryOne("SELECT username FROM pos_users WHERE role = 'staff' ORDER BY id LIMIT 1")).username;
    const dangBan = async (bat) => { const r = await may.ctx.goi('chu', 'PUT', '/settings', { settings: { ban_khong_kiem_kho: bat ? '1' : '0' } }); if (r.status !== 200) throw new Error('bật / tắt bán không kiểm kho: HTTP ' + r.status); };

    const { chromium } = require('playwright');
    const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
    for (const co of CO) {
      const nc = await trinh.newContext({ viewport: { width: co.w, height: co.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: true });
      const trang = { dai: 0 };
      await nc.route('**/*', async (q) => {
        const u = q.request().url();
        if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(u)) return q.abort();
        if (/\/api\/pos\/viec\/tom-tat/.test(u) && trang.dai >= 2) {   // dải 2: DaiViec (Layout) hiện một dòng kết quả huỷ — dòng thật của phần mềm, dữ liệu giả
          const r = await q.fetch();
          const t = await r.json();
          t.ket_qua = [{ id: 990001, trang_thai: 'tu_choi', ma_cuoi: '0001', nguoi_xu_ly: 'Chủ quán', ly_do_tu_choi: 'thử bố cục' }];
          return q.fulfill({ response: r, body: JSON.stringify(t) });
        }
        if (/\/api\/pos\/in\/tom-tat/.test(u)) return q.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(trang.dai >= 1 ? { success: true, bat: true, tram_song: false, so_cho: 0, so_loi: 0 } : { success: true, bat: false, so_cho: 0, so_loi: 0 }) });
        if (/\/assets\/[^/]+\.css$/.test(u)) {   // giả lập safe-area của iPhone (Chromium luôn cho env() = 0)
          const r = await q.fetch();
          const body = (await r.text()).replace(/env\(\s*safe-area-inset-top\s*\)/g, co.tren + 'px').replace(/env\(\s*safe-area-inset-bottom\s*\)/g, co.duoi + 'px').replace(/env\(\s*safe-area-inset-(left|right)\s*\)/g, '0px');
          return q.fulfill({ response: r, body: vhThat(body, co.vh) });
        }
        return q.continue();
      });
      const tr = await nc.newPage();
      tr.setDefaultTimeout(10000);
      tr.on('dialog', (d) => d.accept());
      // vạch an toàn = đỉnh cao nhất của thanh đáy / nút tròn nhô lên
      const vach = () => tr.evaluate(() => Math.min(document.querySelector('.bottom-nav').getBoundingClientRect().top, document.querySelector('.bottom-nav-giua .tron').getBoundingClientRect().top));
      try {
        await tr.goto(goc + '/login');
        await tr.getByPlaceholder('Nhập tên đăng nhập').fill(nv);
        await tr.getByPlaceholder('Nhập mật khẩu').fill(MK);
        await tr.locator('button.login-btn').click();
        await tr.waitForURL((u) => !u.pathname.startsWith('/login'));
        for (const soDai of [0, 1, 2]) {
          trang.dai = soDai;
          await dangBan(soDai >= 2);
          await tr.goto(goc + '/');
          await tr.locator('button.bh-mon').first().waitFor();
          if (soDai >= 1) await tr.getByText('Trạm in đang tắt').first().waitFor();
          if (soDai >= 2) { await tr.locator('.dai-viec').waitFor(); await tr.locator('.dai-ban-khong-kiem').waitFor(); }
          else if (await tr.locator('.dai-viec, .dai-ban-khong-kiem').count()) throw new Error('dải việc / bán không kiểm kho còn hiện ở mức ' + soDai);
          const nhan = `[${co.ten} · ${soDai} dải]`;
          const mon = tr.locator('button.bh-mon:enabled');   // thẻ món hết / khoá không bấm được — quay vòng thẻ bấm được (trùng thì tăng số ly)
          const soThe = await mon.count();
          let them = 0;
          const themMot = async () => {
            await mon.nth(them % soThe).click();
            them++;
            await tr.waitForTimeout(120);
            const nut = tr.locator('.bh-khung').getByRole('button', { name: /^Thêm vào giỏ/ });
            if (await nut.count()) await nut.click();
          };
          for (const soMon of [1, 12]) {
            while (them < soMon) await themMot();
            await tr.locator('.bh-thanh-gio').waitFor();
            const cuon = await tr.evaluate(() => {   // Playwright tự cuộn khi bấm — đo ở tư thế người vừa mở màn; đo CẢ trang lẫn khung chính (.main-content cuộn được sau vá)
              window.scrollTo(0, 0); const mc = document.querySelector('.main-content'); mc.scrollTop = 0;
              return Math.max(document.scrollingElement.scrollHeight - innerHeight, mc.scrollHeight - mc.clientHeight);
            });
            ghi(cuon <= 0, `D5 ${nhan} giỏ ${soMon} món: cả trang lẫn khung chính KHÔNG cuộn dọc (thừa ${cuon} px) — mọi phần nằm trong một màn`, `dài hơn màn / khung ${cuon} px`);
            const v = await vach();
            const g = await tr.locator('.bh-thanh-gio').evaluate((e) => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom }; });
            ghi(g.bottom <= v + 0.5 && g.top >= co.tren, `D1 ${nhan} giỏ ${soMon} món: thanh "Xem giỏ" nằm trọn trên thanh đáy + nút tròn (đáy ${Math.round(g.bottom)} ≤ ${Math.round(v)})`, `đáy thanh ${g.bottom.toFixed(1)} · đỉnh thanh ${g.top.toFixed(1)} · vạch ${v.toFixed(1)}`);
            if (THU_MUC_ANH && soMon === 1) await tr.screenshot({ path: path.join(THU_MUC_ANH, `ban_hang_mon_${co.w}_${soDai}dai.png`) });
          }
          // D6 · nội dung NGẮN (nhóm ít món nhất): .bh vẫn kéo tới sát thanh đáy — thanh "Xem giỏ" không lơ lửng giữa màn (chỉ flex-shrink thì .bh co theo nội dung)
          const tab = tr.locator('.bh-hang-tren .bh-tab:not(.bh-tab-ct)');
          // D10 · BH-GON-1: chọn nhóm nằm ngoài mép phải → hàng tự kéo cho thấy ĐỦ nút
          const nut = await tab.last().evaluate(async (e) => { const h = e.parentElement; h.scrollLeft = 0; const ngoai = e.getBoundingClientRect().right > innerWidth; e.click(); await new Promise((r) => setTimeout(r, 300)); const b = e.getBoundingClientRect(); return { ngoai, trai: Math.round(b.left), phai: Math.round(b.right) }; });
          ghi(nut.trai >= 0 && nut.phai <= co.w, `D10 ${nhan} chọn nhóm cuối hàng${nut.ngoai ? ' (đang ngoài mép)' : ''}: thấy đủ nút (${nut.trai}–${nut.phai} trong ${co.w})`, JSON.stringify(nut));
          await tab.last().click();
          await tr.waitForTimeout(200);
          await tr.evaluate(() => window.scrollTo(0, 0));
          const vN = await vach();
          const gN = await tr.locator('.bh-thanh-gio').evaluate((e) => e.getBoundingClientRect().bottom);
          const soTheN = await tr.locator('button.bh-mon').count();
          ghi(gN <= vN + 0.5 && vN - gN <= 12, `D6 ${nhan} nhóm ít món (${soTheN} thẻ): thanh "Xem giỏ" nằm sát trên thanh đáy (cách ${Math.round(vN - gN)} px ≤ 12), không lơ lửng`, `đáy thanh ${gN.toFixed(1)} · vạch ${vN.toFixed(1)}`);
          await tab.first().click();
          await tr.locator('.bh-thanh-gio button').click();
          await tr.locator('.bh-cot-gio').waitFor();
          await tr.waitForTimeout(300);
          await tr.evaluate(() => window.scrollTo(0, 0));
          const v = await vach();
          const gio = await tr.locator('.bh-cot-gio').evaluate((e) => {
            e.scrollTop = e.scrollHeight;
            const b = e.getBoundingClientRect();
            const nut = [...e.querySelectorAll('button')].filter((x) => x.offsetParent);
            const n = nut.at(-1); const nb = n.getBoundingClientRect();
            const tren = document.elementFromPoint(nb.left + nb.width / 2, nb.top + nb.height / 2);
            return { bottom: b.bottom, nut: n.innerText.replace(/\s+/g, ' ').slice(0, 30), nutDay: nb.bottom, khongChe: !!tren && (tren === n || n.contains(tren)) };
          });
          ghi(gio.bottom <= v + 0.5, `D2 ${nhan} trang giỏ 12 món: khung giỏ cuộn kết thúc trên thanh đáy + nút tròn (đáy ${Math.round(gio.bottom)} ≤ ${Math.round(v)})`, `đáy khung ${gio.bottom.toFixed(1)} · vạch ${v.toFixed(1)}`);
          ghi(gio.khongChe && gio.nutDay <= v + 0.5, `D3 ${nhan} trang giỏ, cuộn tới đáy: nút cuối "${gio.nut}" không bị che, đáy ${Math.round(gio.nutDay)} ≤ ${Math.round(v)}`, `không che: ${gio.khongChe} · đáy nút ${gio.nutDay.toFixed(1)}`);
          if (THU_MUC_ANH) await tr.screenshot({ path: path.join(THU_MUC_ANH, `ban_hang_gio_${co.w}_${soDai}dai.png`) });
          if (soDai === 2) {   // khung chọn món (tấm trượt từ đáy, phủ thanh đáy — lớp 1100): chạm dòng giỏ đầu mở lại khung; nút cuối nằm trên vạch Home
            await tr.locator('.bh-cot-gio button.bh-dong').first().click();
            const khung = tr.locator('.bh-khung');
            await khung.waitFor();
            const kq = await khung.evaluate((e) => {
              e.scrollTop = e.scrollHeight;
              const nut = [...e.querySelectorAll('button')].filter((x) => x.offsetParent);
              const n = nut.at(-1); const nb = n.getBoundingClientRect();
              return { nutDay: nb.bottom, nut: n.innerText.replace(/\s+/g, ' ').slice(0, 30), cao: innerHeight };
            });
            ghi(kq.nutDay <= kq.cao - co.duoi + 0.5, `D4 [${co.ten}] khung chọn món: nút cuối "${kq.nut}" nằm trên vạch Home (đáy ${Math.round(kq.nutDay)} ≤ ${kq.cao - co.duoi})`, `đáy nút ${kq.nutDay.toFixed(1)} · màn ${kq.cao} · safe-area dưới ${co.duoi}`);
            if (THU_MUC_ANH) await tr.screenshot({ path: path.join(THU_MUC_ANH, `khung_chon_mon_${co.w}.png`) });
          }
        }
        // D7 · màn Bán hàng có nội dung DÀI hơn khung (giả lập màn báo lỗi của ErrorBoundary: ẩn .bh, thêm khối có nút cuối, tràn 40 px vào
        // phần chừa đáy) — cuộn mọi khung cuộn được tới đáy: nút cuối phải lên được trên thanh đáy. Tràn ÍT (còn trong hộp khung) mới là ca
        // khó: khung cao cố định không cuộn thì trang cũng không cuộn (đo: khối 1500 px tràn ra ngoài hộp → trang tự cuộn, che không xảy ra)
        await tr.keyboard.press('Escape');
        await tr.goto(goc + '/');
        await tr.locator('button.bh-mon').first().waitFor();
        const v7 = await vach();
        const d7 = await tr.evaluate(() => {
          const mc = document.querySelector('.main-content');
          document.querySelector('.bh').style.display = 'none';
          const k = document.createElement('div');
          k.style.cssText = 'display:flex;align-items:flex-end;flex:none';
          k.innerHTML = '<button type="button" id="nut-cuoi-d7" style="height:44px">Thử lại</button>';
          mc.appendChild(k);
          const day = mc.getBoundingClientRect().bottom - parseFloat(getComputedStyle(mc).paddingBottom);   // đáy vùng nội dung của khung
          k.style.height = Math.max(day - k.getBoundingClientRect().top + 40, 44) + 'px';
          window.scrollTo(0, 1e7);
          for (let e = k; e; e = e.parentElement) e.scrollTop = e.scrollHeight;
          const n = document.getElementById('nut-cuoi-d7'); const b = n.getBoundingClientRect();
          const tren = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          return { day: b.bottom, khongChe: tren === n };
        });
        ghi(d7.khongChe && d7.day <= v7 + 0.5, `D7 [${co.ten}] màn Bán hàng nội dung dài (màn báo lỗi): cuộn tới đáy, nút cuối lên trên thanh đáy (đáy ${Math.round(d7.day)} ≤ ${Math.round(v7)})`, `không che: ${d7.khongChe} · đáy nút ${d7.day.toFixed(1)} · vạch ${v7.toFixed(1)}`);
        // D8 · màn kết thúc sau khi thu (nút "In hoá đơn" / "Đơn mới" — ManKetThuc, vẽ TRONG .bh) với 2 dải: thu tiền mặt thật trên kho tạm
        await tr.goto(goc + '/');
        await tr.locator('button.bh-mon:enabled').first().click();
        await tr.waitForTimeout(120);
        const nutThem = tr.locator('.bh-khung').getByRole('button', { name: /^Thêm vào giỏ/ });
        if (await nutThem.count()) await nutThem.click();
        await tr.locator('.bh-thanh-gio button').click();
        const nhanTien = tr.getByRole('button', { name: /Đã nhận tiền/ });
        await nhanTien.waitFor();
        await tr.locator('.bh-cot-gio').getByRole('button', { name: /^Đúng tiền/ }).click();   // chọn số khách đưa thì nút thu mới bật
        await tr.waitForFunction(() => [...document.querySelectorAll('.bh-cot-gio button')].some((b) => /Đã nhận tiền/.test(b.innerText) && !b.disabled), null, { timeout: 15000 });
        await nhanTien.click();
        await tr.locator('.bh-xong').waitFor({ timeout: 15000 });
        await tr.waitForTimeout(300);
        await tr.evaluate(() => window.scrollTo(0, 0));
        const v8 = await vach();
        const d8 = await tr.evaluate(() => {
          const xem = document.querySelector('.bh-xong > div[style*="max-height"]');   // khung xem trước hoá đơn (max-height 260, tự cuộn)
          const caoXem = xem ? xem.getBoundingClientRect().height : -1;
          const nut = [...document.querySelectorAll('.bh button')].filter((x) => x.offsetParent);
          const n = nut.at(-1);
          for (let e = n; e; e = e.parentElement) e.scrollTop = e.scrollHeight;
          const b = n.getBoundingClientRect();
          const tren = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          return { day: b.bottom, nut: n.innerText.replace(/\s+/g, ' ').slice(0, 30), khongChe: !!tren && (tren === n || n.contains(tren)), cuon: document.scrollingElement.scrollTop + document.querySelector('.main-content').scrollTop, caoXem };
        });
        ghi(d8.khongChe && d8.day <= v8 + 0.5 && d8.cuon === 0 && d8.caoXem >= 100, `D8 [${co.ten} · 2 dải] màn kết thúc sau khi thu: nút cuối "${d8.nut}" không bị che, đáy ${Math.round(d8.day)} ≤ ${Math.round(v8)}, trang và khung chính không cuộn (màn tự cuộn bên trong), khung xem trước hoá đơn không bị co (cao ${Math.round(d8.caoXem)} ≥ 100)`, `không che: ${d8.khongChe} · đáy nút ${d8.day.toFixed(1)} · vạch ${v8.toFixed(1)} · trang cuộn ${d8.cuon} · cao khung xem trước ${d8.caoXem}`);
        if (THU_MUC_ANH) await tr.screenshot({ path: path.join(THU_MUC_ANH, `man_ket_thuc_${co.w}.png`) });
      } catch (e) {
        ghi(false, `D0 [${co.ten}] bước dừng giữa chừng`, String(e.message).split('\n').filter(Boolean).slice(0, 3).join(' · ').slice(0, 400)); sap = 1;
        if (THU_MUC_ANH) await tr.screenshot({ path: path.join(THU_MUC_ANH, `loi_${co.w}.png`) }).catch(() => {});
      }
      await nc.close();
    }
    // D9 · BH-GON-1: máy tính bảng / máy tính, dải trạm in bật: trang không trôi, đáy khung bán nằm trong màn, cột món đủ rộng (iPad đứng trước đây còn ~190 px)
    for (const co of CO_RONG) {
      const nc = await trinh.newContext({ viewport: { width: co.w, height: co.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
      await nc.route('**/*', async (q) => {
        const u = q.request().url();
        if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(u)) return q.abort();
        if (/\/api\/pos\/in\/tom-tat/.test(u)) return q.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, bat: true, tram_song: false, so_cho: 3, so_loi: 0 }) });
        if (/\/assets\/[^/]+\.css$/.test(u)) { const r = await q.fetch(); return q.fulfill({ response: r, body: vhThat(await r.text(), co.vh) }); }
        return q.continue();
      });
      const tr = await nc.newPage(); tr.setDefaultTimeout(10000);
      try {
        await tr.goto(goc + '/login'); await tr.getByPlaceholder('Nhập tên đăng nhập').fill(nv); await tr.getByPlaceholder('Nhập mật khẩu').fill(MK); await tr.locator('button.login-btn').click();
        await tr.locator('button.bh-mon').first().waitFor(); await tr.getByText('Trạm in đang tắt').first().waitFor();
        const d = await tr.evaluate(() => { const S = document.scrollingElement, mc = document.querySelector('.main-content'), b = (c) => document.querySelector(c).getBoundingClientRect(); S.scrollTop = 1e6; const troi = S.scrollTop; S.scrollTop = 0;
          return { troi, khung: mc.scrollHeight - mc.clientHeight, day: Math.round(b('.bh').bottom), ben: Math.round(b('.sidebar').bottom), mon: Math.round(b('.bh-cot-mon').width), cao: innerHeight }; });
        ghi(d.troi === 0 && d.khung <= 0 && d.day <= d.cao && d.ben <= d.cao && d.mon >= 300, `D9 [${co.ten}] trang không trôi, đáy khung bán ${d.day} và thanh bên ${d.ben} ≤ ${d.cao}, cột món rộng ${d.mon} ≥ 300 px`, JSON.stringify(d));
      } catch (e) { ghi(false, `D9 [${co.ten}] bước dừng giữa chừng`, String(e.message).split('\n')[0].slice(0, 200)); sap = 1; }
      await nc.close();
    }
    await trinh.close();
  } catch (e) {
    if (/Executable doesn't exist|playwright/i.test(String(e.message))) { process.stdout.write('  CHƯA KIỂM — không có Chromium / playwright: ' + String(e.message).split('\n')[0] + '\n'); process.exit(4); }
    ghi(false, 'D sập', String(e.stack || e).split('\n').slice(0, 2).join(' · ')); sap = 1;
  }
  process.exit(sap ? 1 : 0);
}

if (LA_CON) doThat(); else main().catch((e) => { console.error('BÀI THỬ SẬP:', e); process.exit(2); });
