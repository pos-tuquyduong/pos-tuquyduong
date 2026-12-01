#!/usr/bin/env node
/**
 * GON-MENU-1 C3 — chụp màn hình 390 / 1.280 px: Quản lý · Kho › Thiết lập › Nhóm & giá bán · Kho › Thiết lập › Cài đặt kho.
 * Chạy ở GỐC kho:  node viec/GON-MENU-1/chup_man_hinh.js   (ảnh ra viec/GON-MENU-1/anh/)
 * Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso); đăng nhập bằng JWT ký khoá ngẫu nhiên
 * của lần chạy này, người dùng = chủ quán mặc định. Ghi luôn KẾT QUẢ chuyển lối cũ (/settings?the=products, ?the=inPhieu) bằng trình duyệt thật.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_gonmenu1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'chup_gm1_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_gm1_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = '39871';
const GOC_ANH = path.join(__dirname, 'anh');
fs.mkdirSync(GOC_ANH, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };

const choMayChu = async () => {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch('http://127.0.0.1:39871/api/pos/health')).status < 500) return true; } catch { /* chưa lên */ }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  return false;
};

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};   // máy chủ rất nhiều dòng log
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
  const goc = 'http://127.0.0.1:39871';
  const LOI = [];
  for (const [ten, rong, cao] of [['390', 390, 844], ['1280', 1280, 800]]) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 1 });
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    trang.on('pageerror', (e) => LOI.push(`${ten}: ${e.message}`));
    const vao = async (duong, tep, truoc) => {
      await trang.goto(goc + duong, { waitUntil: 'networkidle' });
      if (truoc) await truoc();
      await trang.waitForTimeout(600);
      await trang.screenshot({ path: path.join(GOC_ANH, `${tep}_${ten}.png`), fullPage: true });
      console.log(`${ten}px ${duong} → ${trang.url().replace(goc, '')} → ${tep}_${ten}.png`);
    };
    await vao('/quan-ly', 'quan_ly');
    await vao('/kho?muc=nhomgia', 'kho_nhom_gia_ban');
    await vao('/kho?muc=caidat', 'kho_cai_dat_kho');
    if (ten === '1280') {
      await trang.goto(goc + '/settings?the=products', { waitUntil: 'networkidle' });
      console.log(`chuyển lối cũ /settings?the=products → ${trang.url().replace(goc, '')}`);
      await trang.goto(goc + '/settings?the=inPhieu', { waitUntil: 'networkidle' });
      console.log(`chuyển lối cũ /settings?the=inPhieu → ${trang.url().replace(goc, '')}`);
      await trang.goto(goc + '/settings?the=tiers', { waitUntil: 'networkidle' });
      console.log(`thẻ khác /settings?the=tiers → ${trang.url().replace(goc, '')} (vẫn ở Cài đặt)`);
      await trang.goto(goc + '/quan-ly', { waitUntil: 'networkidle' });
      await trang.fill('input[type=search]', 'giá bán');
      await trang.waitForTimeout(300);
      console.log('tìm "giá bán" → ' + (await trang.locator('.ql-nut').allTextContents()).join(' | '));
      await trang.fill('input[type=search]', 'pin');
      await trang.waitForTimeout(300);
      console.log('tìm "pin" → ' + (await trang.locator('.ql-nut').allTextContents()).join(' | '));
    }
    await ctx.close();
  }
  if (LOI.length) console.log('LỖI TRANG: ' + LOI.join(' · '));
  await trinhDuyet.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(LOI.length ? 1 : 0);
})().catch((e) => { console.error(e.stack || e); process.exit(2); });
