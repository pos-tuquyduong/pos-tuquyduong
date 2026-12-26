#!/usr/bin/env node
/**
 * KHACH-TQ-1 — chụp tab Khách ở 390 px (điện thoại) và 1024 px (máy tính bảng), vai chủ quán và vai nhân viên.
 * Chạy ở GỐC kho:   node viec/KHACH-TQ-1/chup.js
 * Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso); JWT ký khoá ngẫu nhiên của
 * lần chạy này. Khách, số điện thoại, tiền là số bịa. Khuôn viec/CONG-HO-1/chup.js. Ảnh ra viec/KHACH-TQ-1/anh/.
 * GIỚI HẠN (nói thẳng): Chromium máy mây, không phải điện thoại quầy; mạng ngoài chặn hết.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.resolve(path.join(__dirname, '..', '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_khachtq1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'chup_khachtq1_' + ngauNhien();
const CONG = 43000 + Math.floor(Math.random() * 900);
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_khachtq1_kh_' + ngauNhien();
process.env.PORT = String(CONG);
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

const TEN = ['Nguyễn Thị Hà', 'Trần Minh', 'Lê Thu Hương', 'Phạm Lan', 'Đỗ Quang', 'Vũ Ngọc Anh', 'Hoàng Mai', 'Bùi Đức', 'Đặng Hạnh', 'Ngô Bảo', 'Dương Yến', 'Lý Phúc', 'Hồ Kim Chi', 'Trịnh Sơn', 'Phan Hoa',
  'Mai Khánh', 'Cao Vân', 'Tạ Hùng', 'Lương Thảo', 'Đinh Tùng', 'Võ Cẩm', 'Châu Giang', 'Tô Liên', 'Kiều Trang'];

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  if (!(await choMayChu())) { console.error('Máy chủ không lên'); process.exit(2); }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const nay = getNow();
  const truoc = (n, gio = '09:20:00') => new Date(Date.parse(nay.slice(0, 10) + 'T00:00:00Z') - n * 86400000).toISOString().slice(0, 11) + gio;
  const kh = [];
  let soDon = 0;
  const MON = [['Trà Tứ Quý', 2], ['Lục Tân Khí', 1], ['Cam Tân Dưỡng', 1], ['Trà Sen Vàng', 1]];
  const don = async (k, n, tien = 45000, x = 'completed') => {
    const id = Number((await db.run('INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [`DH${String(++soDon).padStart(4, '0')}`, k?.sdt || null, k?.ten || null, tien, tien, 'cash', x, truoc(n, `${String(8 + (soDon % 9)).padStart(2, '0')}:${String((soDon * 7) % 60).padStart(2, '0')}:00`)])).lastInsertRowid);
    const [mon, sl] = MON[soDon % MON.length];
    await db.run('INSERT INTO pos_order_items (order_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)', [id, mon, sl, tien / sl, tien]);
  };
  for (const [i, ten] of TEN.entries()) {
    const sdt = '09000000' + String(i + 1).padStart(2, '0');
    const sinh = i === 0 || i === 3 || i === 5 ? '1990' + truoc(0).slice(4, 10) : i === 7 ? '1988' + truoc(-2).slice(4, 10) : i === 9 ? '1995' + truoc(-5).slice(4, 10) : null;
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, xung_ho, ngay_sinh, discount_note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [sdt, ten, i % 3 === 0 ? 'chi' : null, sinh, i === 0 ? 'Ít đường, không đá' : i === 4 ? 'Hay mua cho công ty' : null, truoc(i < 6 ? 5 + i : 120 + i), nay])).lastInsertRowid);
    const k = { id, sdt, ten }; kh.push(k);
    if (i % 4 === 0) await db.run('INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, qua) VALUES (?, ?, ?, ?, 0)', [sdt, 120000 + i * 35000, 500000, 380000]);
    for (const n of i > 17 ? [40 + i, 70 + i] : i < 6 ? [i % 5] : [i % 6, 7 + (i % 7), 15 + i, 24 + i, 33 + i]) await don(k, n, 35000 + (i % 4) * 10000);
  }
  for (let i = 0; i < 14; i++) await don(null, i * 2);
  await don(kh[0], 9, 90000); await don(kh[0], 16, 55000); await don(kh[0], 25, 45000, 'cancelled');
  const hang = await db.queryOne('SELECT id, name FROM pos_membership_tiers ORDER BY sort_order LIMIT 1');
  for (const [i, n] of [[0, 60], [4, 5], [8, 3], [12, 200]]) await db.run("INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, purchased_at, expires_at, loai) VALUES (?, ?, ?, ?, ?, 'ban')", [kh[i].sdt, hang.id, hang.name, truoc(100), truoc(-n)]);
  for (const i of [0, 3, 8, 12, 14]) await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, 1, 'ios', ?, ?)", [kh[i].id, crypto.randomBytes(32).toString('hex'), nay, nay]);
  for (const [k, v] of [['tb_bat', '1'], ['tbkm_bo_gio_yen', '1']]) await db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, v]);
  await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('chup_nv', 'x', 'Nhân viên thử', 'staff', 1)");

  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const ky = async (sql) => jwt.sign({ userId: (await db.queryOne(sql)).id }, KHOA_NV, { expiresIn: '1d' });
  const the = { chu: await ky("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"), nv: await ky("SELECT id FROM pos_users WHERE username = 'chup_nv'") };
  const goc = `http://127.0.0.1:${CONG}`;
  let dung = 0, sai = 0;
  const kt = (ten, ok, them = '') => { logGoc(`  ${ok ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); ok ? dung++ : sai++; };

  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const loi = [];
  const mo = async (rong, vai) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: rong < 600 ? 844 : 768 }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.route('**/*', (r) => (r.request().url().startsWith(goc) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the[vai]);
    const trang = await ctx.newPage();
    trang.setDefaultTimeout(8000);
    trang.on('pageerror', (e) => loi.push(e.message));
    const chup = async (ten, catHet = false) => {
      await trang.waitForTimeout(350);
      const sw = await trang.evaluate(() => document.documentElement.scrollWidth);
      kt(`${ten} · ${vai} · ${rong} px: không tràn ngang (${sw})`, sw <= rong);
      await trang.screenshot({ path: path.join(ANH, `${ten}_${vai}_${rong}.png`), fullPage: catHet });
    };
    await trang.goto(goc + '/customers', { waitUntil: 'networkidle' });
    await trang.locator('.kq-o6 button').first().waitFor();
    return { ctx, trang, chup };
  };
  for (const rong of [390, 1024]) {
    for (const vai of ['chu', 'nv']) {
      const { ctx, trang, chup } = await mo(rong, vai);
      await chup('1_danh_sach');
      await trang.locator('.kq-tq').click(); await chup('2_tong_quan'); await trang.locator('.kq-tq').click();
      if (vai === 'chu') {
        await trang.locator('.kq-o6 button', { hasText: 'Có tiền ví' }).click(); await trang.locator('.kq-dau', { hasText: 'khách còn tiền' }).waitFor(); await chup('3_co_tien_vi');
        await trang.locator('.kq-o6 button', { hasText: 'Sinh nhật' }).click(); await trang.getByRole('button', { name: /^Nhắn tin cho/ }).waitFor(); await chup('4_sinh_nhat');
        await trang.getByRole('button', { name: /^Nhắn tin cho/ }).click(); await trang.getByRole('button', { name: /^Gửi \d+ tin/ }).waitFor(); await chup('5_nhan_nhom');
        await trang.locator('.kq-hd button').click();
      } else {
        await trang.locator('.kq-o6 button', { hasText: 'Sinh nhật' }).click(); await trang.locator('.kq-dau', { hasText: 'Hôm nay:' }).waitFor(); await chup('4_sinh_nhat');
      }
      await trang.getByLabel('Tìm khách').fill('ha'); await trang.locator('.kq-dau', { hasText: 'Tìm thấy' }).waitFor(); await chup('6_tim');
      await trang.locator('.kh-dong', { hasText: TEN[0] }).click(); await trang.locator('summary', { hasText: 'Việc khác' }).waitFor(); await chup('7_mot_khach');
      await trang.locator('summary', { hasText: 'Việc khác' }).click(); await trang.locator('.kq-viec', { hasText: 'Thông tin khách' }).click(); await chup('8_viec_khac', true);
      if (vai === 'chu') {
        await trang.locator('.kq-dauk').getByRole('button', { name: 'Nhắn tin' }).click(); await trang.getByRole('button', { name: 'Nhắn Zalo' }).waitFor(); await chup('9_nhan_mot_khach');
      }
      await ctx.close();
      const b = await mo(rong, vai);
      await b.trang.getByLabel('Tìm khách').fill('0900 000 999'); await b.trang.getByRole('button', { name: 'Thêm khách này' }).waitFor(); await b.chup('10_so_moi');
      await b.ctx.close();
    }
  }
  kt('không có lỗi JS trên trang', loi.length === 0, loi.slice(0, 2).join(' | '));

  await trinhDuyet.close();
  logGoc(`\n→ ${dung} đạt · ${sai} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(sai ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
