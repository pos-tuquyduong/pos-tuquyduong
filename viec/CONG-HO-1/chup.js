#!/usr/bin/env node
/**
 * CONG-HO-1 — chụp dòng "Cổng QR" đầu màn Cài đặt ở 390 px (điện thoại) và 1024 px (máy tính bảng), hai trạng thái: Sami chưa cài · cả hai đã cài.
 * Chạy ở GỐC kho:   node viec/CONG-HO-1/chup.js
 * Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso); khoá Tingee GIẢ sinh
 * ngẫu nhiên; JWT ký khoá ngẫu nhiên của lần chạy này, người dùng = chủ quán mặc định. Khuôn viec/CO-LY-1/chup_360.js.
 * GIỚI HẠN (nói thẳng): Chromium máy mây, không phải điện thoại quầy; dữ liệu là kho thử. Ảnh ra viec/CONG-HO-1/anh/.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.resolve(path.join(__dirname, '..', '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_congho1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'chup_congho1_' + ngauNhien();
const CONG = 42000 + Math.floor(Math.random() * 900);
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_congho1_kh_' + ngauNhien();
process.env.PORT = String(CONG);
process.env.CONG_QR = 'tingee';
const DUOI = { id: 'CLIENT_ID', khoa: 'SECRET_TOKEN', soTk: 'SO_TK', bin: 'BIN' };
const datHo = (ho, o) => { for (const [k, d] of Object.entries(DUOI)) { const ten = ho === 1 ? `TINGEE_${d}` : `TINGEE_HO${ho}_${d}`; if (o?.[k] === undefined) delete process.env[ten]; else process.env[ten] = o[k]; } };
datHo(1, { id: 'g1_' + ngauNhien(), khoa: 'g1k_' + ngauNhien(), soTk: 'VQRCHUPMOT1', bin: '970422' });
datHo(2, undefined);   // Sami chưa cài
const ANH = path.join(__dirname, 'anh');
fs.mkdirSync(ANH, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };

const choMayChu = async () => {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`http://127.0.0.1:${CONG}/api/pos/health`)).status < 500) return true; } catch { /* chưa lên */ }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  return false;
};

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  if (!(await choMayChu())) { console.error('Máy chủ không lên'); process.exit(2); }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES ('store_ten_ho_kd', 'Tứ Quý Đường', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [getNow()]);
  await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Sami 15', 1, ?)", [getNow()]);
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const the = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' });
  const goc = `http://127.0.0.1:${CONG}`;
  let dung = 0, sai = 0;
  const k = (ten, ok, them = '') => { logGoc(`  ${ok ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); ok ? dung++ : sai++; };

  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const loi = [];
  const chup = async (rong, ten, mong) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: 640 }, deviceScaleFactor: 2 });
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    trang.on('pageerror', (e) => loi.push(e.message));
    await trang.goto(goc + '/quan-ly', { waitUntil: 'networkidle' });   // màn "Cài đặt" (QuanLy.jsx vẽ <CongQr />) await trang.waitForTimeout(800);
    const dong = trang.getByText('Cổng QR:', { exact: false }).first();
    const chu = (await dong.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
    const sw = await trang.evaluate(() => document.documentElement.scrollWidth);
    k(`${ten} ${rong} px: dòng "${chu}" có "${mong}", không tràn ngang (scrollWidth ${sw})`, chu.includes(mong) && sw <= rong);
    await trang.screenshot({ path: path.join(ANH, `${ten}_${rong}.png`) });
    await ctx.close();
  };
  for (const r of [390, 1024]) await chup(r, 'sami_chua_cai', 'Sami 15: chưa cài');
  datHo(2, { id: 'g2_' + ngauNhien(), khoa: 'g2k_' + ngauNhien(), soTk: 'VQRCHUPHAI2', bin: '970436' });
  for (const r of [390, 1024]) await chup(r, 'hai_ho_da_cai', 'Tứ Quý Đường · Sami 15');
  k('không có lỗi JS trên trang', loi.length === 0, loi.slice(0, 2).join(' | '));

  await trinhDuyet.close();
  logGoc(`\n→ ${dung} đạt · ${sai} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(sai ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
