#!/usr/bin/env node
/**
 * GON-MENU-2 D3 — chụp màn hình 390 / 820 / 1.280 px + đo scrollWidth + chạy 3 thao tác thử tay của phiếu bằng trình duyệt thật:
 *   (1) Kho › Thiết lập → chỉ còn hàng Thiết lập, bấm "← Việc hằng ngày" quay ra; (2) Món & công thức › bút chì một nhóm → tắt "Hiện trên App" rồi bật lại;
 *   (3) Quản lý còn 4 khối, gõ "giá" không ra lối sang Kho; /settings trần → /quan-ly.
 * Chạy ở GỐC kho:  node viec/GON-MENU-2/chup_man_hinh.js   (ảnh ra viec/GON-MENU-2/anh/)
 * Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso); đăng nhập bằng JWT ký khoá ngẫu nhiên
 * của lần chạy này, người dùng = chủ quán mặc định. Khuôn viec/GON-MENU-1/chup_man_hinh.js.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_gonmenu2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'chup_gm2_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_gm2_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = '39872';
const GOC_ANH = path.join(__dirname, 'anh');
fs.mkdirSync(GOC_ANH, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };

const choMayChu = async () => {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch('http://127.0.0.1:39872/api/pos/health')).status < 500) return true; } catch { /* chưa lên */ }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  return false;
};

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const lenh = await choMayChu();
  console.log = logGoc;
  if (!lenh) { console.error('Máy chủ không lên'); process.exit(2); }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const the = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' });
  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const goc = 'http://127.0.0.1:39872';
  const LOI = [];
  const api = async (u) => (await fetch(goc + '/api/pos' + u, { headers: { Authorization: 'Bearer ' + the } })).json();
  const k = (ten, dung, them = '') => { console.log(`  ${dung ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); if (!dung) LOI.push(ten); };
  for (const [ten, rong, cao] of [['390', 390, 844], ['820', 820, 1000], ['1280', 1280, 800]]) {
    console.log(`\n== ${ten}px`);
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 1 });
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    trang.on('pageerror', (e) => LOI.push(`${ten}: ${e.message}`));
    const vao = async (duong, tep, truoc) => {
      await trang.goto(goc + duong, { waitUntil: 'networkidle' });
      if (truoc) await truoc();
      await trang.waitForTimeout(600);
      await trang.screenshot({ path: path.join(GOC_ANH, `${tep}_${ten}.png`), fullPage: true });
      const sw = await trang.evaluate(() => document.documentElement.scrollWidth);
      k(`${duong} → ${tep}_${ten}.png · scrollWidth ${sw} = ${rong}`, sw === rong);
    };
    const hangTab = async () => (await trang.locator('.kho-tabs').count());
    const chuTab = async () => (await trang.locator('.kho-tab').allTextContents()).map((s) => s.trim());

    await vao('/kho', 'kho_tab_chinh');
    k('Kho tab chính: MỘT hàng tab, có "Thiết lập" ở cuối, không "← Việc hằng ngày"', (await hangTab()) === 1 && (await chuTab()).at(-1) === 'Thiết lập' && !(await chuTab()).some((t) => t.includes('Việc hằng ngày')), (await chuTab()).join(' | '));
    await trang.getByRole('button', { name: 'Thiết lập' }).click();
    await trang.waitForTimeout(400);
    await trang.screenshot({ path: path.join(GOC_ANH, `kho_thiet_lap_${ten}.png`), fullPage: true });
    const tl = await chuTab();
    k('(1) bấm Thiết lập → MỘT hàng, đầu hàng "← Việc hằng ngày", rồi Món & công thức · Giá bán · Nguyên liệu · Định mức · Hao hụt · Cài đặt kho; hàng chính ẩn',
      (await hangTab()) === 1 && tl[0] === '← Việc hằng ngày' && tl.slice(1).join('|') === 'Món & công thức|Giá bán|Nguyên liệu|Định mức|Hao hụt|Cài đặt kho' && !tl.includes('Pha chế'), tl.join(' | '));
    await trang.getByRole('button', { name: '← Việc hằng ngày' }).click();
    await trang.waitForTimeout(400);
    const ve = await chuTab();
    k('(1) bấm "← Việc hằng ngày" → quay ra hàng chính (có Pha chế, có Thiết lập)', ve.includes('Pha chế') && ve.at(-1) === 'Thiết lập' && !ve.includes('← Việc hằng ngày'), ve.join(' | '));

    await vao('/kho?muc=sp', 'mon_cong_thuc');
    const dong = await trang.locator('p.kho-nho', { hasText: 'Khách thấy trên App:' }).allTextContents();
    k('Món & công thức: dòng "Khách thấy trên App: …" ở đầu danh sách', dong.length === 1, dong.join(' | '));
    const but = trang.locator('[aria-label^="Sửa nhóm"]');
    const soNhom = await but.count();
    const tenNhom = await but.evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
    k('bút chì có ở MỌI nhóm (kể cả Topping)', soNhom >= 3 && tenNhom.some((t) => /Topping/i.test(t)), tenNhom.join(' | '));
    const thuong = tenNhom.find((t) => !/Topping/i.test(t));
    await trang.locator(`[aria-label="${thuong}"]`).click();
    await trang.waitForTimeout(300);
    await trang.screenshot({ path: path.join(GOC_ANH, `mon_but_chi_nhom_thuong_${ten}.png`), fullPage: true });
    const maNhom = (await api('/products/nhom')).data.find((g) => thuong.endsWith(g.ten)).ma;
    const doc = async () => (await api('/products/nhom')).data.find((g) => g.ma === maNhom);
    const o = trang.getByLabel('Hiện trên App');
    k('(2) bút chì nhóm thường: có hai ô "Hiện ở quầy" / "Hiện trên App", đang tick', (await trang.getByLabel('Hiện ở quầy').isChecked()) && (await o.isChecked()));
    await o.click(); await trang.waitForTimeout(1000);   // ô chỉ đổi SAU khi máy chủ xác nhận (chọn có chủ đích: không tick lạc quan) → click rồi chờ, không dùng uncheck()
    k('(2) tắt "Hiện trên App" → máy chủ ghi hien_app = 0, bút chì VẪN mở, ô bỏ tick', Number((await doc()).hien_app) === 0 && (await trang.getByLabel('Hiện trên App').count()) === 1 && !(await trang.getByLabel('Hiện trên App').isChecked()));
    await trang.getByLabel('Hiện trên App').click(); await trang.waitForTimeout(1000);
    k('(2) bật lại → hien_app = 1, ô có tick; hien_quay không đổi (= 1)', Number((await doc()).hien_app) === 1 && Number((await doc()).hien_quay) === 1 && (await trang.getByLabel('Hiện trên App').isChecked()));
    await trang.getByRole('button', { name: 'Huỷ' }).click();
    await trang.locator('[aria-label="' + tenNhom.find((t) => /Topping/i.test(t)) + '"]').click();
    await trang.waitForTimeout(400);
    await trang.screenshot({ path: path.join(GOC_ANH, `mon_but_chi_topping_${ten}.png`), fullPage: true });
    k('bút chì Topping: chỉ có "Số phần tối đa mỗi topping / ly", không ô tên / công tắc / Xoá nhóm', (await trang.locator('#topping-toi-da').count()) === 1 && (await trang.getByLabel('Hiện ở quầy').count()) === 0 && (await trang.getByRole('button', { name: 'Xoá nhóm' }).count()) === 0 && (await trang.getByPlaceholder('Tên nhóm').count()) === 0);

    await vao('/kho?muc=nhomgia', 'gia_ban');
    const vb = await trang.locator('.card').first().innerText();
    k('Giá bán: câu đầu trang mới, không còn bảng Nhóm món / Xem trước', vb.includes('Giá từng món sửa ở Món & công thức; ở đây chỉnh giá hàng loạt, nhóm đặc biệt và món tặng khách mới.') && !vb.includes('Xem trước') && !vb.includes('Thêm nhóm'));
    k('Giá bán: tab đang chọn là "Giá bán"', (await trang.locator('.kho-tab.on').allTextContents()).join('') === 'Giá bán');

    await vao('/quan-ly', 'quan_ly');
    const khoi = await trang.locator('.ql-the-ten').allTextContents();
    k('(3) Quản lý còn 4 khối: Khách & thẻ · Khuyến mãi · Nhân viên · Cài đặt quán', khoi.map((s) => s.trim()).join('|') === 'Khách & thẻ|Khuyến mãi|Nhân viên|Cài đặt quán', khoi.join(' | '));
    await trang.fill('input[type=search]', 'giá');
    await trang.waitForTimeout(300);
    const kq = await trang.locator('.ql-nut').evaluateAll((es) => es.map((e) => e.getAttribute('href')));
    k('(3) gõ "giá" → không có lối sang Kho / khách / báo cáo', !kq.some((h) => /^\/(kho|customers|reports|refunds)/.test(h)), JSON.stringify(kq));
    await trang.fill('input[type=search]', 'pin');
    await trang.waitForTimeout(300);
    k('gõ "pin" vẫn ra PIN chủ quán (K5)', (await trang.locator('.ql-nut').allTextContents()).join('').includes('PIN chủ quán'));

    if (ten === '1280') {
      for (const [tu, den] of [['/settings', '/quan-ly'], ['/settings?the=la', '/quan-ly'], ['/settings?the=products', '/kho?muc=nhomgia'], ['/settings?the=inPhieu', '/kho?muc=caidat'], ['/settings?the=tiers', '/settings?the=tiers'], ['/reports', '/reports'], ['/refunds', '/refunds']]) {
        await trang.goto(goc + tu, { waitUntil: 'networkidle' });
        const di = trang.url().replace(goc, '');
        k(`đường ${tu} → ${den}`, di === den, di);
      }
      await trang.goto(goc + '/settings?the=tiers', { waitUntil: 'networkidle' });
      await trang.screenshot({ path: path.join(GOC_ANH, 'cai_dat_the_tiers_1280.png'), fullPage: true });
    }
    await ctx.close();
  }
  if (LOI.length) console.log('\nLỖI: ' + LOI.join(' · '));
  await trinhDuyet.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(LOI.length ? 1 : 0);
})().catch((e) => { console.error(e.stack || e); process.exit(2); });
