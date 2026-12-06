#!/usr/bin/env node
/**
 * MAN-KHACH-MENU-1 A6 — chụp trang Thực đơn của màn khách ở 1.280×720 (ngang) và 720×1.280 (dọc), kiểm KHÔNG TRÀN và đủ 8 ô.
 * Phục vụ client/dist đã build bằng một máy chủ nhỏ; API màn khách giả bằng page.route (dữ liệu giả, không đụng máy chủ thật).
 * Có một ảnh trả 404 → ô đó phải rơi về chữ cái đầu (A4, nhánh onError — bài tự động không bấm được sự kiện này).
 * Chạy ở GỐC kho:  node viec/MAN-KHACH-MENU-1/chup.js     (cần: cd client && npm run build trước)
 */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');

const GOC = path.join(__dirname, '..', '..');
const DIST = path.join(GOC, 'client', 'dist');
const KIEU = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const TEN = ['Hồng Tân Sinh', 'Lục Tân Khí', 'Cam Tân Dưỡng', 'Thanh Tân Dưỡng', 'Tĩnh Nguyên Thủy', 'Ôn Dương Lộ', 'Tâm Vệ Lộ', 'Nước ép dứa gừng mật ong thượng hạng', 'Món thứ chín', 'Món thứ mười'];
const MAU = ['#e8c07d', '#9bbf8a', '#f0a07a'];
const menu = TEN.map((ten, i) => ({ ten, gia: 25000 + i * 1000, nhom: 'Nước ép', anh: i < 3 ? `/api/pos/products/anh/${i + 1}/abc` : i === 3 ? '/api/pos/products/anh/404/hong' : null }));
const noiDung = { success: true, trang: [{ loai: 'menu', giay: 120, tieu_de: '', noi_dung: '' }], menu, dia_chi_app: '', flash: { dang_chay: false } };

const may = http.createServer((req, res) => {
  const duong = decodeURIComponent(req.url.split('?')[0]);
  const tep = path.join(DIST, duong === '/' || !path.extname(duong) ? 'index.html' : duong);
  if (!tep.startsWith(DIST) || !fs.existsSync(tep)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': KIEU[path.extname(tep)] || 'application/octet-stream' });
  res.end(fs.readFileSync(tep));
});

(async () => {
  await new Promise((ok) => may.listen(0, '127.0.0.1', ok));
  const goc = `http://127.0.0.1:${may.address().port}`;
  const trinh = await chromium.launch();
  let hong = 0;
  const kiem = (ten, dung, them = '') => { console.log(`${dung ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); if (!dung) hong++; };
  for (const [ten, rong, cao] of [['ngang', 1280, 720], ['doc', 720, 1280]]) {
    const ngu = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2 });
    const trang = await ngu.newPage();
    await trang.addInitScript(() => window.localStorage.setItem('tqd_man_khach_khoa', 'khoa-gia'));
    await trang.route('**/api/pos/man-khach/trang-thai', (r) => r.fulfill({ json: { success: true, che_do: 'ranh', gio_vn: '2026-12-03T10:00:00' } }));
    await trang.route('**/api/pos/man-khach/noi-dung', (r) => r.fulfill({ json: noiDung }));
    await trang.route('**/api/pos/products/anh/404/**', (r) => r.fulfill({ status: 404, body: 'khong co' }));
    await trang.route('**/api/pos/products/anh/*/abc', (r) => r.fulfill({ contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${MAU[Number(r.request().url().split('/anh/')[1].split('/')[0]) % 3]}"/></svg>` }));
    await trang.goto(goc + '/man-khach');
    await trang.waitForSelector('.mk-luoi .mk-mon', { timeout: 15000 });
    await trang.waitForTimeout(1500);   // đủ để ảnh 404 báo lỗi và ô đổi sang chữ cái
    const o = await trang.evaluate(() => {
      const doc = document.documentElement;
      const hop = [...document.querySelectorAll('.mk-luoi .mk-mon')].map((e) => e.getBoundingClientRect());
      return { n: hop.length, tran: doc.scrollWidth > innerWidth + 1 || doc.scrollHeight > innerHeight + 1, ngoai: hop.some((b) => b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1),
        cot: new Set(hop.map((b) => Math.round(b.left))).size, hang: new Set(hop.map((b) => Math.round(b.top))).size,
        tieuDe: document.querySelector('.mk-trang-menu .mk-to')?.textContent, anh: document.querySelectorAll('.mk-mon-anh img').length,
        chu: [...document.querySelectorAll('.mk-mon-chu')].length, hongChu: document.querySelectorAll('.mk-mon')[3]?.querySelector('.mk-mon-chu')?.textContent };
    });
    kiem(`${ten} ${rong}×${cao}: đúng 8 ô`, o.n === 8, String(o.n));
    kiem(`${ten}: không tràn trang, không ô nào lòi ra ngoài màn`, !o.tran && !o.ngoai, JSON.stringify({ tran: o.tran, ngoai: o.ngoai }));
    kiem(`${ten}: lưới ${ten === 'ngang' ? '4 cột × 2 hàng' : '2 cột × 4 hàng'}`, ten === 'ngang' ? o.cot === 4 && o.hang === 2 : o.cot === 2 && o.hang === 4, `${o.cot} cột × ${o.hang} hàng`);
    kiem(`${ten}: tiêu đề = tên nhóm`, o.tieuDe === 'Nước ép', String(o.tieuDe));
    kiem(`${ten}: 3 ô ảnh thật, ô ảnh 404 rơi về chữ cái đầu ("T"), 5 ô chưa ảnh có chữ`, o.anh === 3 && o.hongChu === 'T' && o.chu === 5, JSON.stringify({ anh: o.anh, chu: o.chu, hongChu: o.hongChu }));
    await trang.screenshot({ path: path.join(__dirname, `chup_${ten}_${rong}x${cao}.png`) });
    await ngu.close();
  }
  await trinh.close();
  may.close();
  console.log(hong ? `\n${hong} hỏng` : '\nđạt hết');
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error('sập:', e.message); process.exit(2); });
