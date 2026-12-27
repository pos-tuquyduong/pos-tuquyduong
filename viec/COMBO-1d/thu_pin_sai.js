#!/usr/bin/env node
/** COMBO-1d — bấm THẬT: tạo MÓN mới và COMBO mới kèm phần "Bán trên sàn", gõ SAI PIN một lần rồi gõ đúng → chỉ MỘT món / MỘT combo, phần sàn lưu đủ. node viec/COMBO-1d/thu_pin_sai.js (ở GỐC kho). */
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
  // món mới
  await trang.goto(t.goc + '/kho?muc=sp'); await trang.getByRole('button', { name: /Thêm món/ }).first().click();
  await trang.getByLabel('Tên món').fill('Món thử PIN'); await trang.locator('#kho-o-nhom').selectOption({ index: 1 }); await trang.locator('#kho-o-gia').fill('30000');
  await trang.locator('.ban-san').getByLabel('GrabFood', { exact: true }).uncheck(); await trang.getByLabel('Giá trên ShopeeFood').fill('41.000');
  await luu(); await go('0000'); await trang.waitForTimeout(1200);
  k('món: sai PIN → ô PIN vẫn mở', await trang.getByPlaceholder('PIN chủ quán').isVisible(), 'ô PIN đã đóng');
  await go(t.PIN_CHU); await trang.getByPlaceholder('PIN chủ quán').waitFor({ state: 'detached' }); await trang.waitForTimeout(1000);
  const n = await dem("SELECT COUNT(*) AS n FROM pos_products WHERE name = 'Món thử PIN'"), id = (await db.queryOne("SELECT id FROM pos_products WHERE name = 'Món thử PIN'"))?.id;
  k('món: đúng MỘT món được tạo', n === 1, `có ${n}`);
  k('món: Grab bỏ bán, Shopee 41.000', await dem(`SELECT COUNT(*) AS n FROM pos_mon_ngung_kenh WHERE product_id = ${id}`) === 1 && await dem(`SELECT COALESCE(SUM(gia), 0) AS n FROM pos_gia_kenh WHERE product_id = ${id}`) === 41000, JSON.stringify(await db.query('SELECT * FROM pos_gia_kenh')));
  k('món: màn đang mở đúng món vừa tạo, hết "chưa lưu"', await trang.getByLabel('Giá trên ShopeeFood').inputValue() === '41.000' && !(await trang.locator('.thanh-luu').count()), 'thanh Lưu còn');
  // combo mới
  await trang.goto(t.goc + '/settings?the=chuongTrinh'); await trang.getByRole('button', { name: /Thêm chương trình/ }).click(); await trang.getByRole('button', { name: 'Combo', exact: true }).click();
  await trang.getByLabel('Tên', { exact: true }).fill('Combo thử PIN');
  const oMon = trang.getByLabel(/^Món mặc định của ô/); for (let i = 0; i < await oMon.count(); i++) await oMon.nth(i).selectOption({ index: i + 2 });
  await trang.getByRole('button', { name: /[Gg]iá/ }).filter({ hasNotText: 'Giảm' }).first().click().catch(() => {});
  await trang.getByLabel('Giá combo (đồng)').fill('50000');
  const kt = trang.getByText('Không thời hạn').last(); await kt.click().catch(() => {});
  await trang.locator('.ban-san').getByLabel('GrabFood', { exact: true }).check();
  await luu(); await go('0000'); await trang.waitForTimeout(1200);
  k('combo: sai PIN → ô PIN vẫn mở', await trang.getByPlaceholder('PIN chủ quán').isVisible(), (await trang.locator('body').innerText()).slice(-300));
  await go(t.PIN_CHU); await trang.getByPlaceholder('PIN chủ quán').waitFor({ state: 'detached' }); await trang.waitForTimeout(1000);
  const nC = await dem("SELECT COUNT(*) AS n FROM pos_chuong_trinh WHERE ten = 'Combo thử PIN'");
  k('combo: đúng MỘT combo, bật bán trên Grab', nC === 1 && await dem('SELECT COUNT(*) AS n FROM pos_combo_kenh WHERE ban_san = 1') === 1, `có ${nC}`);
  k('không lỗi JS trên trang', !loi.length, loi.join(' · '));
  viet(`${hong ? 'HỎNG' : 'ĐẠT'} (${hong} hỏng)`); await trinh.close(); process.exit(hong ? 1 : 0);
})().catch((e) => { viet('SẬP: ' + e.stack); process.exit(2); });
