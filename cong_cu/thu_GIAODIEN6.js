#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-DIEN-6 — (A) tab "Quản lý" → "Cài đặt" (đường /quan-ly + TÊN VAI TRÒ "Quản lý" giữ nguyên) ·
 *  (B) nút "Giờ mở cửa" → "Thông tin & giờ mở" + mọi nút của trang Cài đặt trùng tiêu đề trang nó mở ·
 *  (C) bảng "Gắn nhu cầu cho món": kéo CẢ TRANG thì hàng tiêu đề + cột tên món vẫn đứng yên (Chromium thật, 390 · 820 · 1440 px).
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho:  node cong_cu/thu_GIAODIEN6.js [--goc <thư mục gốc bản sao>]   (viec/GIAO-DIEN-6/dot_bien.py dùng --goc)
 *  CÁCH KIỂM (nói thẳng): A, B = menu.js nạp THẬT (import) + đọc cấu trúc nguồn JSX đã bỏ chú thích; C1 = Chromium + client/src/index.css THẬT dựng trong
 *  khung `.app-layout > .main-content > .page-content > .card` (các lớp cha thật của màn Cài đặt) với bảng GIẢ cùng tên lớp `.nc-*` — KHÔNG dựng NhuCau.jsx,
 *  KHÔNG đo điện thoại thật (chủ quán thử tay). C (Chromium) nằm NGOÀI "SỐ CA": không có playwright / Chromium → "CHƯA KIỂM", không đỏ.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const SRC = path.join(GOC, 'client', 'src');
const DOC = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
// bỏ chú thích khối, dòng, và chú thích cuối dòng (không đụng "https://")
const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/(^|[ \t;,{}()])\/\/.*$/gm, '$1');
const SX = (...p) => sach(DOC(...p));

let dat = 0, hong = 0, hongC = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const kC = (ten, dung, them = '') => { if (!dung) hongC++; console.log(`  ${dung ? '✓' : '✗'} ${ten}${!dung && them ? '  — ' + them : ''}`); };
const muc = (t) => console.log('\n' + t);
const js = (x) => JSON.stringify(x);
const bang = (a, b) => js(a) === js(b);

const tatCa = () => true;   // chủ quán: đủ quyền
function dsFile(dir, ra = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) dsFile(p, ra); else if (/\.(jsx|js)$/.test(e.name)) ra.push(p);
  }
  return ra;
}
const TEN_TAI_SAN = (p) => path.relative(SRC, p).split(path.sep).join('/');

async function main() {
  let M = {};
  try { M = await import(pathToFileURL(path.join(SRC, 'pages', 'QuanLy', 'menu.js')).href); } catch (e) { M = { loiNap: e.message }; }
  k('A0 nạp được QuanLy/menu.js', !M.loiNap && typeof M.dungMenu === 'function' && typeof M.luoiQuanLy === 'function', M.loiNap || '');
  const menu = M.dungMenu ? M.dungMenu(tatCa) : { mayTinh: [], dienThoai: [], them: [] };
  const luoi = M.luoiQuanLy ? M.luoiQuanLy(tatCa) : [];
  const cuoi = (ds) => ds[ds.length - 1] || {};
  const tenMt = menu.mayTinh.map((m) => m.ten), tenThem = menu.them.map((m) => m.ten);

  // ═══ A · tab Quản lý → Cài đặt ═══════════════════════════════════════════
  muc('A · tab "Quản lý" → "Cài đặt"');
  k('A1 menu máy tính: mục cuối = "Cài đặt" → /quan-ly; không còn mục "Quản lý"', cuoi(menu.mayTinh).ten === 'Cài đặt' && cuoi(menu.mayTinh).to === '/quan-ly' && !tenMt.includes('Quản lý'), js(menu.mayTinh.map((m) => [m.ten, m.to])));
  k('A2 ngăn "Thêm" điện thoại: mục cuối = "Cài đặt" → /quan-ly; không còn mục "Quản lý"', cuoi(menu.them).ten === 'Cài đặt' && cuoi(menu.them).to === '/quan-ly' && !tenThem.includes('Quản lý'), js(menu.them.map((m) => [m.ten, m.to])));
  const ql = SX('pages', 'QuanLy', 'QuanLy.jsx');
  k('A3 QuanLy.jsx: tiêu đề trang = "Cài đặt" (TieuDeMan), không còn tiêu đề "Quản lý"', /<TieuDeMan\b[^>]*\bten="Cài đặt"/.test(ql) && !/<TieuDeMan\b[^>]*\bten="Quản lý"/.test(ql));
  const tep = dsFile(SRC);
  const coNut = tep.filter((p) => /<NutLui\b[^>]*den="\/quan-ly"/.test(sach(fs.readFileSync(p, 'utf8'))));
  const nutSai = coNut.filter((p) => !(sach(fs.readFileSync(p, 'utf8')).match(/<NutLui\b[^>]*den="\/quan-ly"[^>]*>/g) || []).every((t) => /\bten="Cài đặt"/.test(t))).map(TEN_TAI_SAN);
  k('A4 MỌI <NutLui den="/quan-ly"> trong client/src ghi ten="Cài đặt" (≥ 6 màn con tìm thấy)', coNut.length >= 6 && nutSai.length === 0, `${coNut.length} file · sai: ${js(nutSai)}`);
  // A5: câu chỉ đường "Quản lý ›" nói về TAB. AppKhachHang.jsx dòng 99 cố ý chưa sửa — phiếu Cấm đụng file đó (việc DOI-QUA-TAT-1); ghi ở Phát hiện. Ngoại lệ KHÔNG được rộng thêm.
  const NGOAI_LE_CAM = ['pages/CaiDat/AppKhachHang.jsx'];
  const conChi = tep.filter((p) => /Quản lý ›/.test(sach(fs.readFileSync(p, 'utf8')))).map(TEN_TAI_SAN).filter((r) => !NGOAI_LE_CAM.includes(r));
  k('A5 không còn câu chỉ đường "Quản lý › …" nói về tab (trừ file bị Cấm)', conChi.length === 0, js(conChi));
  k('A6 K5 TÊN VAI TRÒ "Quản lý" GIỮ: Layout.jsx TEN_VAI_TRO · Settings.jsx TEN_VAI · Kho/ViecHomNay.jsx',
    /TEN_VAI_TRO = \{[^}]*manager: 'Quản lý'/.test(SX('components', 'Layout.jsx')) && /TEN_VAI = \{[^}]*manager: 'Quản lý'/.test(SX('pages', 'Settings.jsx'))
    && /ql: 'Quản lý'/.test(SX('pages', 'Kho', 'ViecHomNay.jsx')));
  k('A7 K5 đường dẫn /quan-ly GIỮ: có trong menu máy tính + ngăn Thêm + route App.jsx', menu.mayTinh.some((m) => m.to === '/quan-ly') && menu.them.some((m) => m.to === '/quan-ly') && /<Route path="quan-ly" element=\{<QuanLy \/>\}/.test(SX('App.jsx')));
  const tieuDeLap = coNut.filter((p) => /<TieuDeMan\b[^>]*\bten="Cài đặt\b/.test(sach(fs.readFileSync(p, 'utf8')))).map(TEN_TAI_SAN);
  const du = /TEN_THE\[tab\] \|\| '([^']*)'/.exec(SX('pages', 'Settings.jsx'));
  k('A8 không lặp "← Cài đặt | Cài đặt …": tiêu đề màn con + tiêu đề dự phòng của Settings không bắt đầu bằng "Cài đặt"', tieuDeLap.length === 0 && !!du && !/^Cài đặt/.test(du[1]), js([tieuDeLap, du && du[1]]));

  // ═══ B · "Thông tin & giờ mở" + nút ↔ tiêu đề ═════════════════
  muc('B · nút "Thông tin & giờ mở" · nút khớp tiêu đề trang');
  const NHAN = 'Thông tin & giờ mở';
  const nutGio = luoi.flatMap((g) => g.nut).find((n) => n.to === '/settings?the=gioHoatDong') || {};
  k('B1 nút mở ?the=gioHoatDong ghi đúng "' + NHAN + '"', nutGio.ten === NHAN, js(nutGio.ten));
  const khoiThe = (/const TEN_THE = \{([\s\S]*?)\};/.exec(SX('pages', 'Settings.jsx')) || [, ''])[1];
  const tenThe = (ma) => (new RegExp(`\\b${ma}: '([^']+)'`).exec(khoiThe) || [])[1];
  k('B2 Settings.jsx TEN_THE.gioHoatDong (tiêu đề trang) cùng chữ với nút', tenThe('gioHoatDong') === NHAN, js(tenThe('gioHoatDong')));
  const tim = (q) => (M.timMuc ? M.timMuc(q, tatCa) : []).flatMap((g) => g.nut).map((n) => n.ten);
  k('B3a tìm "ten quan" · "thong tin quan" ra nút; "ho kinh doanh" · "doi ho" · "linh mai" KHÔNG ra gì (mục kín — chủ quán 01.01.2027)', ['ten quan', 'thong tin quan'].every((q) => tim(q).includes(NHAN)) && ['ho kinh doanh', 'hộ kinh doanh', 'doi ho', 'chuyen ho', 'linh mai'].every((q) => tim(q).length === 0), js(['ho kinh doanh', 'ten quan', 'thong tin quan'].map(tim)));
  k('B3b K5 tìm "gio mo cua" · "gio hoat dong" · "dong cua" vẫn ra nút (từ khoá cũ không mất)', ['gio mo cua', 'gio hoat dong', 'dong cua'].every((q) => tim(q).includes(NHAN)), js(['gio mo cua', 'gio hoat dong', 'dong cua'].map(tim)));
  // B4: mọi nút của lưới ↔ tiêu đề trang nó mở. Đường không phải /settings?the= → tiêu đề đọc ở file màn (TieuDeMan ten="…"); đường lạ = đỏ (thêm nút mới phải thêm dòng ở đây).
  const FILE_MAN = { '/invoice-settings': ['pages', 'InvoiceSettings.jsx'], '/discount-codes': ['pages', 'DiscountCodes.jsx'], '/thong-bao': ['pages', 'ThongBaoKhach', 'index.jsx'], '/nhat-ky-cai-dat': ['pages', 'NhatKyCaiDat', 'index.jsx'], '/nhat-ky-hoat-dong': ['pages', 'QuanLy', 'NhatKyHoatDong.jsx'],
    '/tram-in': ['pages', 'TramIn', 'index.jsx'], '/trang-thai-quan': ['pages', 'BanThat', 'BanThat.jsx'], '/don-thu': ['pages', 'DonThu.jsx'] };   // NHAT-KY-1: + màn Nhật ký hoạt động
  for (const n of luoi.flatMap((g) => g.nut)) {
    const the = /^\/settings\?the=(\w+)$/.exec(n.to);
    const tieuDe = the ? tenThe(the[1]) : (FILE_MAN[n.to] ? (/<TieuDeMan\b[^>]*\bten="([^"]+)"/.exec(SX(...FILE_MAN[n.to])) || [])[1] : undefined);
    k(`B4 nút "${n.ten}" (${n.to}) = tiêu đề trang nó mở`, tieuDe === n.ten, `tiêu đề trang: ${js(tieuDe)}`);
  }
  k('B4n NHAT-KY-1: lưới có nút "Nhật ký hoạt động" → /nhat-ky-hoat-dong (B4 ở trên so tiêu đề màn của nó)', luoi.flatMap((g) => g.nut).filter((n) => n.to === '/nhat-ky-hoat-dong' && n.ten === 'Nhật ký hoạt động').length === 1);

  // ═══ C · bảng nhu cầu — tĩnh ═══════════════════════════════════════════
  muc('C · bảng "Gắn nhu cầu cho món" đứng yên tiêu đề khi kéo cả trang');
  const css = (() => { try { return fs.readFileSync(path.join(SRC, 'index.css'), 'utf8'); } catch { return ''; } })();
  const css0 = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const khung = (/\.nc-bang \{([^}]*)\}/.exec(css0) || [, ''])[1];
  const goc = (/\.nc-goc \{([^}]*)\}/.exec(css0) || [, ''])[1];
  const bien = /--nc-dinh:\s*(\d+)vh/.exec(goc);
  const mh = /max-height:\s*(\d+)vh/.exec(khung) || (/max-height:\s*var\(--nc-dinh\)/.test(khung) ? bien : null);
  k('C1 .nc-bang: khung tự DÍNH đỉnh màn hình khi kéo cả trang (position: sticky; top: 0)', /position:\s*sticky/.test(khung) && /(^|[;\s])top:\s*0(px)?\s*(;|$)/.test(khung), khung.trim());
  k('C2 K5 .nc-bang vẫn là khung cuộn riêng ≤ 70vh (overflow auto + max-height ≤ 70vh — NHUCAUBANG1 C1b)', /overflow:\s*auto/.test(khung) && !!mh && Number(mh[1]) <= 70, khung.trim());
  k('C2b chỗ trượt cho khung dính: khối cha `.nc-goc` (phần tử con ::after cao = cỡ khung + lề ngoài dưới ÂM cùng cỡ); NhuCau.jsx gắn lớp nc-goc cho khối cha của bảng',
    /margin-bottom:\s*calc\(-1 \* var\(--nc-dinh\)\)/.test(goc) && /\.nc-goc::after \{[^}]*display:\s*block;[^}]*height:\s*var\(--nc-dinh\)/.test(css0)
    && /<div className="nc-goc"/.test(SX('pages', 'CaiDat', 'NhuCau.jsx')), js([goc.trim(), khung.trim()]));
  k('C2c khung dính chồng lên khối sau nên có NỀN ĐẶC bằng biến màu chung (background: var(--trang)) — không thì chữ khối sau lộ xuyên qua phần khung bên phải bảng', /(^|[;\s])background:\s*var\(--trang\)/.test(khung), khung.trim());
  k('C3 K5 đầu cột + cột tên món vẫn dính TRONG khung (thead th sticky top; .nc-ten-mon sticky left)', /\.nc-bang thead th \{[^}]*position:\s*sticky;[^}]*top:\s*0/.test(css) && /\.nc-ten-mon \{[^}]*position:\s*sticky;[^}]*left:\s*0/.test(css));
  const kt = (() => { try { return fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8'); } catch { return ''; } })();
  k('Z1 npm test (kiem_tra_truoc_khi_giao.js) chạy bài này', /^chayBaiThat\('cong_cu\/thu_GIAODIEN6\.js'\);/m.test(kt));

  await phanC(css);
  console.log(`\nTHỬ GIAO-DIEN-6: ${dat} đạt · ${hong} hỏng${hongC ? ` · phần C Chromium ${hongC} hỏng` : ''}`);
  process.exit(hong || hongC ? 1 : 0);
}

// Chromium: bảng giả cùng tên lớp, 40 hàng × 7 cột, CSS THẬT, khung cha thật. Kéo CẢ CỬA SỔ xuống khi khối còn trên màn → đầu cột phải còn thấy.
async function phanC(css) {
  console.log('\nC4 · Chromium thật (ngoài SỐ CA): kéo cả cửa sổ, 390 · 820 · 1440 px');
  let pw = null, trinh = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  try { trinh = pw && await pw.chromium.launch(); } catch { /* thiếu Chromium */ }
  if (!trinh) { console.log('  CHƯA KIỂM phần C4 — không có playwright / Chromium; chủ quán thử tay'); return; }
  const cot = ['Ngủ ngon', 'Đẹp da', 'Ấm bụng', 'Tỉnh táo', 'Bổ khí', 'Giải nhiệt', 'Thanh lọc'];
  const hang = Array.from({ length: 40 }, (_, i) => `<tr class="nc-hang" data-mon="${i}"><td class="nc-ten-mon"><div>Món thử số ${i} có tên khá dài để bảng rộng ra</div></td>${cot.map(() => '<td><button class="nc-o"></button></td>').join('')}</tr>`).join('');
  const trang = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="app-layout"><main class="main-content"><div class="page-content"><div class="card">
    <div style="height:500px">phần trên của thẻ App khách hàng</div>
    <div class="nc-goc" style="margin-top:1.5rem"><div class="nc-cong-cu"><span>công cụ</span></div>
      <div class="nc-bang"><table><thead><tr><th>Món</th>${cot.map((c, i) => `<th data-cot="c${i}"><span>${c}</span></th>`).join('')}</tr></thead><tbody>${hang}</tbody></table></div>
    </div>
    <div id="duoi" style="height:1500px"><b>Thông báo cho khách</b> — chữ của khối nằm SAU bảng (ThongBaoKhach thật): không được lộ xuyên qua khung dính<input style="width:100%"></div></div></div></main></div></body></html>`;
  try {
    for (const [rong, cao] of [[390, 780], [820, 1100], [1440, 900]]) {
      const tr = await trinh.newPage({ viewport: { width: rong, height: cao } });
      await tr.route('**/*', (q) => q.abort());
      await tr.setContent(trang);
      const d = await tr.evaluate(() => {
        const r = (e) => e.getBoundingClientRect();
        const khung = document.querySelector('.nc-bang'), dau = khung.querySelector('thead th[data-cot]'), goc = khung.querySelector('thead th:not([data-cot])');
        const nenKhung = getComputedStyle(khung).backgroundColor;   // trong suốt = rgba(0, 0, 0, 0)
        const hoTrong =Math.round(r(document.getElementById('duoi')).top - r(khung).bottom);   // khoảng trống giữa bảng và khối sau
        const truoc = { dau: Math.round(r(dau).top), khungTop: Math.round(r(khung).top) };
        window.scrollTo(0, 900);   // khối nhu cầu bắt đầu ~ 500 px, kéo qua đầu khung → tiêu đề không dính khung thì trôi mất
        const sau = { dau: Math.round(r(dau).top), khungTop: Math.round(r(khung).top), caoKhung: Math.round(r(khung).height), goc: Math.round(r(goc).top) };
        khung.scrollLeft = khung.scrollWidth;   // kéo ngang trong khung khi trang đang kéo xuống
        const ngang = { goc: Math.round(r(goc).left - r(khung).left - khung.clientLeft), ten: Math.round(r(khung.querySelector('td.nc-ten-mon')).left - r(khung).left - khung.clientLeft) };
        khung.scrollTop = 300;   // kéo trong khung vẫn như cũ
        const trong = { dau: Math.round(r(dau).top - r(khung).top - khung.clientTop) };
        // điểm ở phần khung bên phải bảng khi đang dính, chồng lên khối sau: phải trúng KHUNG có nền đặc (không lộ ô nhập / chữ phía sau)
        window.scrollTo(0, 900);
        const bg = r(khung), tb = r(khung.querySelector('table'));
        const diem = document.elementFromPoint(Math.min(bg.right - 6, Math.max(tb.right + 6, bg.left + 10)), Math.round(bg.top + 60));
        return { nenKhung, diemTrongKhung: !!diem && khung.contains(diem), hoTrong, truoc, sau, ngang, trong, cuonDoc: khung.scrollHeight > khung.clientHeight, cuonNgang: khung.scrollWidth > khung.clientWidth };
      });
      const nhan = `[${rong}px]`;
      kC(`C4a ${nhan} kéo cả trang tới 900 px: đầu cột VẪN trong màn hình (0 ≤ top < 40), khung vẫn ở đỉnh`, d.sau.dau >= 0 && d.sau.dau < 40 && d.sau.khungTop >= 0 && d.sau.khungTop < 12 && d.truoc.dau > 300, js(d));
      kC(`C4b ${nhan} vẫn có cuộn dọc TRONG khung (ngang nữa khi màn hẹp); khung ≤ 70% màn`, d.cuonDoc && (rong >= 1000 || d.cuonNgang) && d.sau.caoKhung <= cao * 0.7, js([d.cuonDoc, d.cuonNgang, d.sau.caoKhung]));
      kC(`C4c ${nhan} cuộn ngang trong khung: ô góc + cột tên món đứng ở mép trái khung`, d.ngang.goc === 0 && d.ngang.ten === 0, js(d.ngang));
      kC(`C4e ${nhan} không để trống: khối sau nằm sát đáy khung khi chưa kéo (≤ 2 px)`, d.hoTrong >= 0 && d.hoTrong <= 2, js(d.hoTrong));
      kC(`C4f ${nhan} khung dính có nền ĐẶC (không trong suốt) và chạm vào vùng khung bên phải bảng trúng khung, không trúng khối sau`, !/rgba\(0, 0, 0, 0\)|transparent/.test(d.nenKhung) && d.diemTrongKhung, js([d.nenKhung, d.diemTrongKhung]));
      kC(`C4d ${nhan} kéo trong khung: đầu cột vẫn ở đỉnh khung`, d.trong.dau === 0, js(d.trong));
      await tr.close();
    }
  } catch (e) {
    kC('C4 sập', false, String(e.stack || e).split('\n').slice(0, 2).join(' · '));
  } finally { await trinh.close(); }
}

main().catch((e) => { console.log('✗ bài sập: ' + (e.stack || e)); process.exit(1); });
