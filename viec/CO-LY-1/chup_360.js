#!/usr/bin/env node
/**
 * CO-LY-1 G — đo màn thật ở 360 px (điện thoại nhỏ) bằng Chromium có sẵn: Bán hàng (thẻ món nhiều cỡ có nút "M 35k · L 45k", chạm L → giỏ "Trà (L)"),
 * Cài đặt › Cỡ ly, Kho › sửa món (khối Cỡ ly). Đo tràn ngang (scrollWidth ≤ 360) + lỗi JS trang. Có --ban-mau <file html>: chụp cả bản mẫu.
 * Chạy ở GỐC kho:   node viec/CO-LY-1/chup_360.js [--ban-mau <đường dẫn ban_mau_pos.html>]
 * Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso); JWT ký khoá ngẫu nhiên
 * của lần chạy này, người dùng = chủ quán mặc định. Khuôn viec/GIAO-DIEN-5/chup_man_hinh.js.
 * GIỚI HẠN (nói thẳng): Chromium máy mây, không phải điện thoại quầy; dữ liệu là kho thử. Ảnh ra viec/CO-LY-1/anh/.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const arg = (ten, mac) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : mac; };
const GOC = path.resolve(path.join(__dirname, '..', '..'));
const BAN_MAU = arg('--ban-mau', '');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_cl1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'chup_cl1_' + crypto.randomBytes(12).toString('hex');
const CONG = 41000 + Math.floor(Math.random() * 900);
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_cl1_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = String(CONG);
const ANH = path.join(__dirname, 'anh');
fs.mkdirSync(ANH, { recursive: true });
const RONG = 360, CAO = 740;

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
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const the = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' });
  const goc = `http://127.0.0.1:${CONG}`;
  const goi = async (method, url, body) => {
    const r = await fetch(goc + url, { method, headers: { Authorization: 'Bearer ' + the, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };
  let dung = 0, sai = 0;
  const k = (ten, ok, them = '') => { logGoc(`  ${ok ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); ok ? dung++ : sai++; };

  // ── dữ liệu: Trà Sen (Thường 35.000 · Lớn 45.000, có topping Nếp) + Nước Cam một cỡ ──
  const nl = Number((await db.run("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc) VALUES ('Trà chụp', 'trà chụp', 'kg', 'kg', 1, 1000, ?)", [getNow()])).lastInsertRowid);
  const pn = Number((await db.run("INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc) VALUES ('PN', 'CHUP-1', 'da_duyet', 'nen', ?, 'nen', ?)", [getNow(), getNow()])).lastInsertRowid);
  const lo = Number((await db.run('INSERT INTO kho_lo (nguyen_lieu_id, so_luong, phieu_id, tao_luc) VALUES (?, 100, ?, ?)', [nl, pn, getNow()])).lastInsertRowid);
  await db.run("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, lo_id, so_luong, loai) VALUES (?, ?, ?, 100, 'nhap')", [pn, nl, lo]);
  const tao = async (name, price, category = 'tea') => (await goi('POST', '/api/pos/products', { name, price, category, unit: 'ly' })).j.product;
  const tra = await tao('Trà Sen', 35000), cam = await tao('Nước Cam', 20000, 'juice');
  for (const p of [tra, cam]) await goi('PUT', `/api/pos/kho/san-pham/${p.id}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nl, luong: 0.01 }] });
  const luuCo = await goi('PUT', `/api/pos/kho/mon/${tra.id}`, { co: [{ ma: 'lon', gia: 45000 }] });
  k('dữ liệu: bật cỡ Lớn 45.000 cho Trà Sen', luuCo.status === 200, `HTTP ${luuCo.status} ${luuCo.j?.error || ''}`);

  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const ctx = await trinhDuyet.newContext({ viewport: { width: RONG, height: CAO }, deviceScaleFactor: 2 });
  await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
  const trang = await ctx.newPage();
  const loi = [];
  trang.on('pageerror', (e) => loi.push(e.message));
  const rongTrang = () => trang.evaluate(() => document.documentElement.scrollWidth);
  const cho = (ms = 500) => trang.waitForTimeout(ms);

  // ── 1. Bán hàng ──
  await trang.goto(goc + '/', { waitUntil: 'networkidle' }); await cho(800);
  const theTra = trang.locator('.bh-mon-bao', { hasText: 'Trà Sen' });
  const nutCo = await theTra.locator('.bh-nut-co').allInnerTexts();
  k('Bán hàng: thẻ Trà Sen có hàng nút "M 35k" · "L 45k"', JSON.stringify(nutCo.map((s) => s.replace(/\s+/g, ' ').trim())) === JSON.stringify(['M 35k', 'L 45k']), JSON.stringify(nutCo));
  k('Bán hàng: thẻ Nước Cam (một cỡ) không có nút cỡ', (await trang.locator('.bh-mon-bao', { hasText: 'Nước Cam' }).locator('.bh-nut-co').count()) === 0);
  const sw1 = await rongTrang();
  k(`Bán hàng 360 px không tràn ngang (scrollWidth ${sw1})`, sw1 <= RONG);
  await trang.screenshot({ path: path.join(ANH, 'ban_hang_360.png') });
  await theTra.locator('.bh-nut-co', { hasText: 'L' }).click(); await cho();
  const khung = trang.locator('.bh-khung');
  if (await khung.count()) { await khung.locator('button.bh-nut').first().click(); await cho(); }   // món có tuỳ chọn → khung (cỡ chọn sẵn)
  const xemGio = trang.locator('.bh-thanh-gio button');
  if (await xemGio.count()) { await xemGio.click(); await cho(); }
  const gio = await trang.locator('.bh-gio-ds').innerText().catch(() => '');
  k('chạm "L" → giỏ có dòng "Trà Sen (L)" 45.000đ', /Trà Sen \(L\)/.test(gio) && /45\.000đ/.test(gio), gio.replace(/\s+/g, ' ').slice(0, 120));
  const sw2 = await rongTrang();
  k(`Giỏ 360 px không tràn ngang (scrollWidth ${sw2})`, sw2 <= RONG);
  await trang.screenshot({ path: path.join(ANH, 'gio_360.png') });

  // ── 2. Cài đặt › Cỡ ly ──
  await trang.goto(goc + '/settings?the=coLy', { waitUntil: 'networkidle' }); await cho(800);
  const tenCo = await trang.locator('input[aria-label="Tên cỡ"]').evaluateAll((ds) => ds.map((d) => d.value));
  k('Cài đặt › Cỡ ly: thấy Thường / Lớn', JSON.stringify(tenCo) === JSON.stringify(['Thường', 'Lớn']), JSON.stringify(tenCo));
  const sw3 = await rongTrang();
  k(`Cài đặt › Cỡ ly 360 px không tràn ngang (scrollWidth ${sw3})`, sw3 <= RONG);
  await trang.screenshot({ path: path.join(ANH, 'cai_dat_co_ly_360.png'), fullPage: true });

  // ── 3. Kho › sửa món ──
  await trang.goto(goc + '/kho?muc=sp', { waitUntil: 'networkidle' }); await cho(800);
  await trang.getByText('Trà Sen', { exact: true }).first().click().catch(() => {}); await cho(800);
  const khoiCo = trang.locator('.card', { hasText: 'Món này bán nhiều cỡ' });
  const giaL = await khoiCo.locator('input[aria-label="Giá cỡ Lớn"]').inputValue().catch(() => '');
  k('Kho › sửa món: khối Cỡ ly bật, giá Lớn 45000', giaL === '45000', `giá L "${giaL}"`);
  const sw4 = await rongTrang();
  k(`Kho › sửa món 360 px không tràn ngang (scrollWidth ${sw4})`, sw4 <= RONG);
  await khoiCo.scrollIntoViewIfNeeded().catch(() => {});
  await trang.screenshot({ path: path.join(ANH, 'kho_sua_mon_360.png') });
  k('không có lỗi JS trên các trang', loi.length === 0, loi.slice(0, 2).join(' | '));

  // ── 4. Bản mẫu (tuỳ chọn) ──
  if (BAN_MAU) {
    const tm = await ctx.newPage();
    await tm.goto('file://' + path.resolve(BAN_MAU)); await tm.waitForTimeout(500);
    const sw5 = await tm.evaluate(() => document.documentElement.scrollWidth);
    k(`Bản mẫu 360 px không tràn ngang (scrollWidth ${sw5})`, sw5 <= RONG);
    await tm.screenshot({ path: path.join(ANH, 'ban_mau_360.png') });
  }

  await trinhDuyet.close();
  logGoc(`\n→ ${dung} đạt · ${sai} hỏng`);
  process.exit(sai ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
