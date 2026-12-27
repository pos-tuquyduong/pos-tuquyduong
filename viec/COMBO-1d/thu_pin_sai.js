#!/usr/bin/env node
/** COMBO-1d — bấm THẬT: mục "Bán trên sàn": sửa hai món, gõ giá sai, gõ SAI PIN, rồi gõ đúng → ghi đủ cả hai trong một lần lưu. node viec/COMBO-1d/thu_pin_sai.js (ở GỐC kho). */
require('../../cong_cu/ban_sao/khoa.js');
const path = require('path'), os = require('os');
const { dungBanSao, moBo } = require(path.join(__dirname, '..', '..', 'cong_cu', 'ban_sao', 'dung.js'));
const viet = (c) => process.stdout.write(c + '\n');
(async () => {
  const ban = await dungBanSao(), db = ban.m.db;
  await db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to IN ('GF', 'SF')");
  const { chromium } = require('playwright');
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  const nc = await trinh.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: true });
  const trang = await nc.newPage(); trang.setDefaultTimeout(12000);
  const loi = []; trang.on('pageerror', (e) => loi.push(e.message)); trang.on('dialog', (d) => d.accept());
  const t = moBo({ ban, trang, kq: { kb: 'pin', khung: '390', buoc: [] }, ra: os.tmpdir(), loiTrang: loi });
  let hong = 0; const k = (ten, dung, them) => { viet(`  ${dung ? '✓' : '✗'} ${ten}${dung ? '' : ' — ' + them}`); if (!dung) hong++; };
  const go = async (pin) => { await trang.getByPlaceholder('PIN chủ quán').fill(pin); await trang.getByRole('button', { name: 'Xác nhận' }).click(); };
  const luu = () => trang.locator('.thanh-luu').getByRole('button', { name: 'Lưu' }).click();
  const dem = async (sql) => Number((await db.queryOne(sql)).n);
  await t.dangNhap('owner');
  const [M1, M2] = await db.query('SELECT id, name FROM pos_products WHERE is_active = 1 AND price > 0 AND COALESCE(la_topping, 0) = 0 AND sx_product_id IS NOT NULL ORDER BY id LIMIT 2');
  await trang.goto(t.goc + '/settings?the=kenh');
  const dong = (m) => trang.locator('.ban-san-mon', { hasText: m.name }), mo = async (m) => { await dong(m).locator('button').first().click(); await dong(m).locator('.ban-san-khoi').waitFor(); };
  await dong(M1).waitFor(); k('chưa sửa gì → không có thanh Lưu', !(await trang.locator('.thanh-luu').count()), 'có thanh Lưu');
  await mo(M1); await dong(M1).getByLabel('GrabFood', { exact: true }).uncheck(); await mo(M2); await dong(M2).getByLabel(`Giá ${M2.name} trên ShopeeFood`).fill('41,5');
  await luu(); await trang.getByText(/Giá riêng là số đồng nguyên/).first().waitFor();
  k('ô giá gõ sai → báo lỗi, chưa hỏi PIN', !(await trang.getByPlaceholder('PIN chủ quán').count()), 'đã hỏi PIN');
  await dong(M2).getByLabel(`Giá ${M2.name} trên ShopeeFood`).fill('41.000');
  await luu(); await go('0000'); await trang.waitForTimeout(1200);
  k('sai PIN → ô PIN vẫn mở, chưa ghi gì', await trang.getByPlaceholder('PIN chủ quán').isVisible() && await dem('SELECT COUNT(*) AS n FROM pos_mon_ngung_kenh') === 0, 'ô PIN đã đóng hoặc đã ghi');
  await go(t.PIN_CHU); await trang.getByPlaceholder('PIN chủ quán').waitFor({ state: 'detached' }); await trang.locator('.thanh-luu').waitFor({ state: 'detached' });
  k('đúng PIN → ghi đủ cả hai món trong một lần', await dem(`SELECT COUNT(*) AS n FROM pos_mon_ngung_kenh WHERE product_id = ${M1.id}`) === 1 && await dem(`SELECT COALESCE(SUM(gia), 0) AS n FROM pos_gia_kenh WHERE product_id = ${M2.id}`) === 41000, 'thiếu');
  k('danh sách hiện số mới ngay', /GrabFood không bán/.test(await dong(M1).innerText()) && /ShopeeFood 41\.000/.test(await dong(M2).innerText()), await dong(M2).innerText());
  await trang.getByLabel('Tìm món, combo').fill('khong co mon nay'); k('tìm không thấy → câu báo', await trang.getByText('Không thấy món nào tên như vậy').isVisible(), '');
  k('không lỗi JS trên trang', !loi.length, loi.join(' · '));
  viet(`${hong ? 'HỎNG' : 'ĐẠT'} (${hong} hỏng)`); await trinh.close(); process.exit(hong ? 1 : 0);
})().catch((e) => { viet('SẬP: ' + e.stack); process.exit(2); });
