// AO-MANKHACH-1 — chụp màn khách THẬT (client/dist) với áo do server/ao chọn. Ảnh của App lấy từ bản chép kho App trên máy (AKH=…/public).   node viec/AO-MANKHACH-1/chup.js [thư mục ảnh ra]
const fs = require('fs'), path = require('path'), http = require('http'), GOC = path.join(__dirname, '..', '..'), AKH = process.env.AKH || '/tmp/akh/k/public', RA = process.argv[2] || path.join(__dirname, 'anh');
const { aoTheo } = require(path.join(GOC, 'server/ao/aoHomNay.js')), { chromium } = require('playwright');
const KIEU = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png' };
const MON = ['Trà gừng táo đỏ', 'Trà nhãn kỷ tử', 'Trà hoa hồng', 'Trà hoa cúc', 'Trà sâm quy', 'Trà la hán', 'Trà atiso', 'Trà táo đỏ long nhãn'].map((ten, i) => ({ ten, gia: 35000 + i * 1000, nhom: 'Trà thảo mộc', anh: null }));
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(GOC, 'client/dist', q.url.split('?')[0]); const t = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(GOC, 'client/dist/index.html'); r.setHeader('Content-Type', KIEU[path.extname(t)] || 'application/octet-stream'); r.end(fs.readFileSync(t)); }).listen(0);
  const cong = sv.address().port, b = await chromium.launch({ args: ['--no-sandbox'] });
  const bang = (kieu, chuc) => ({ 'dip.duongLich.dat': [{ tu: '', den: '', lap: '', truoc: '', uu: '', mau: '', nen: '', cd: '', bangRon: kieu, hinh: '' }], 'dip.duongLich.chuc': chuc });
  const ca = [['duong_lich', '2026-12-30', {}], ['ong_tao', '2027-01-29', {}], ['tet', '2027-02-05', {}], ['tet_nen_nga', '2027-02-05', { 'dip.tet.mauA': true }], ['doan_ngo', '2027-06-08', {}], ['noel', '2026-12-24', {}], ['khong_ao', '2026-12-28', {}],
    ['bang_do', '2026-12-30', bang('do', 'MỪNG KHAI TRƯƠNG')], ['bang_do_dai', '2026-12-30', bang('do', 'Chúc Mừng Năm Mới An Khang')], ['bang_vang', '2026-12-30', bang('vang', 'Mừng khai trương')]];
  for (const [ten, ngay, gt] of ca) for (const [co, w, h] of [['ngang', 1280, 800], ['doc', 800, 1280]]) {
    const ao = await aoTheo(gt, ngay), c = await b.newContext({ viewport: { width: w, height: h } }), t = await c.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(() => { localStorage.setItem('tqd_man_khach_khoa', 'thu'); });
    await t.route('https://tuquyduong.com/**', (r) => { const f = path.join(AKH, new URL(r.request().url()).pathname); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: KIEU[path.extname(f)] }) : r.fulfill({ status: 404 }); });
    await t.route('**/api/**', (r) => { const u = r.request().url(); return r.fulfill({ json: /noi-dung/.test(u) ? { success: true, ao, trang: [{ loai: 'menu', giay: 60 }], menu: MON, ten_quan: 'Tứ Quý Đường', flash: {} } : { success: true, che_do: 'ranh' } }); });
    await t.goto(`http://127.0.0.1:${cong}/man-khach`); await t.waitForSelector(ao ? '.mk-chao-khung' : '.mk-luoi'); await t.waitForTimeout(3600);
    await t.screenshot({ path: path.join(RA, `${ten}_${co}.jpg`), type: 'jpeg', quality: 60 });
    if (ao && ten === 'duong_lich') { await t.waitForSelector('.mk-luoi', { timeout: 12000 }); await t.waitForTimeout(900); await t.screenshot({ path: path.join(RA, `${ten}_thuc_don_${co}.jpg`), type: 'jpeg', quality: 60 }); }
    console.log(ten, co, loi.join(' | ') || 'ổn'); await c.close();
  }
  await b.close(); sv.close();
})();
