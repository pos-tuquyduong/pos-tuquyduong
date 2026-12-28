#!/usr/bin/env node
/** BAOCAO-KHOANG-1 — chụp màn Báo cáo trên trình duyệt thật (390 và 1024). Bản sao toàn hệ, client/dist đã build. node viec/BAOCAO-KHOANG-1/chup_anh.js (ảnh ra viec/BAOCAO-KHOANG-1/anh/) */
require('../../cong_cu/ban_sao/khoa.js');
const fs = require('fs'), path = require('path');
const GOC = path.join(__dirname, '..', '..'), RA = path.join(__dirname, 'anh');
fs.mkdirSync(RA, { recursive: true });
const { dungBanSao, moBo } = require(path.join(GOC, 'cong_cu', 'ban_sao', 'dung.js'));
const { getToday, addDaysToDateString } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
const viet = (c) => process.stdout.write(c + '\n');
(async () => {
  const ban = await dungBanSao(), db = ban.m.db, hom = getToday();
  await db.run("UPDATE pos_products SET name = 'Trà Dưỡng Nhan' WHERE id = ?", [ban.K.mon.A.id]);
  for (let n = 0, so = 0; n < 7; n++) for (let i = 0; i < 3 + n; i++) {
    const tien = 35000 * (1 + (i % 3)), ck = i % 2, luc = `${addDaysToDateString(hom, -n)}T0${1 + (i % 8)}:00:00`;
    const id = Number((await db.run(`INSERT INTO pos_orders (code, subtotal, discount, total, shipping_fee, payment_method, cash_amount, transfer_amount, status, payment_status, created_at) VALUES (?, ?, 0, ?, 0, ?, ?, ?, 'completed', 'paid', ?)`,
      [`ANH-${++so}`, tien, tien, ck ? 'transfer' : 'cash', ck ? 0 : tien, ck ? tien : 0, luc])).lastInsertRowid);
    await db.run("INSERT INTO pos_order_items (order_id, product_id, product_name, unit, quantity, unit_price, total_price) VALUES (?, ?, 'Trà Dưỡng Nhan', 'ly', ?, 35000, ?)", [id, ban.K.mon.A.id, tien / 35000, tien]);
  }
  const { chromium } = require('playwright');
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  for (const [rong, cao] of [[390, 844], [1024, 768]]) {
    const nc = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: rong < 600 });
    const trang = await nc.newPage(); trang.setDefaultTimeout(12000);
    const loi = []; trang.on('pageerror', (e) => loi.push(e.message));
    const t = moBo({ ban, trang, kq: { kb: 'chup', khung: String(rong), buoc: [] }, ra: RA, loiTrang: loi });
    const chup = async (ten) => { await trang.waitForTimeout(600); await trang.screenshot({ path: path.join(RA, `${ten}_${rong}.png`) });
      const tran = await trang.evaluate(() => document.documentElement.scrollWidth - innerWidth); viet(`  ✓ ${ten}_${rong}.png${tran > 0 ? ` · TRÀN NGANG ${tran}px` : ''}`); };
    await t.dangNhap('owner'); await trang.goto(t.goc + '/reports');
    await trang.getByText('Thực thu').first().waitFor(); await chup('1_hom_nay');
    await trang.getByRole('button', { name: '7 ngày' }).click(); await trang.getByText('(7 ngày)').waitFor(); await trang.getByText('Thực thu').first().waitFor(); await chup('2_bay_ngay');
    const cho = (await db.queryOne("SELECT SUM(total) AS n FROM pos_orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?", [addDaysToDateString(hom, -6), hom])).n;
    const man = await trang.locator('.stat-card', { hasText: /^Doanh thu/ }).first().innerText(); viet(`  · 7 ngày: kho ${cho} · màn ${man.replace(/\s+/g, ' ')}`);
    await trang.getByRole('button', { name: 'Chọn ngày' }).click(); await trang.locator('.chon-ky-o input').first().fill(addDaysToDateString(hom, -2)); await trang.locator('.chon-ky-o input').nth(1).fill(addDaysToDateString(hom, -1));
    await trang.getByText('(2 ngày)').waitFor(); await trang.getByText('Thực thu').first().waitFor(); await chup('3_chon_ngay');
    if (loi.length) throw new Error('lỗi JS: ' + loi.join(' · '));
    await nc.close();
  }
  await trinh.close(); process.exit(0);
})().catch((e) => { viet('✗ ' + e.stack); process.exit(1); });
