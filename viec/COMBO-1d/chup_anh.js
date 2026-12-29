#!/usr/bin/env node
/**
 * COMBO-1d — bấm THẬT trên trình duyệt + chụp màn để chủ quán xem (390 và 1024): mục Bán trên sàn (chạm món, tick sàn, PIN một lần) → bán đơn GrabFood có combo → sửa giá → xem trước → In.
 * Bản sao toàn hệ (cong_cu/ban_sao): máy chủ thật, kho tạm, client/dist đã build.   node viec/COMBO-1d/chup_anh.js   (ở GỐC kho; ảnh ra viec/COMBO-1d/anh/)
 */
require('../../cong_cu/ban_sao/khoa.js');
const fs = require('fs'), path = require('path');
const GOC = path.join(__dirname, '..', '..'), RA = path.join(__dirname, 'anh');
fs.mkdirSync(RA, { recursive: true });
const { dungBanSao, moBo } = require(path.join(GOC, 'cong_cu', 'ban_sao', 'dung.js'));
const viet = (c) => process.stdout.write(c + '\n');
(async () => {
  const ban = await dungBanSao(), db = ban.m.db, M = ban.K.mon;
  const mon = async (id, ten) => { await db.run('UPDATE pos_products SET name = ? WHERE id = ?', [ten, id]); };
  await mon(M.A.id, 'Trà Dưỡng Nhan'); await mon(M.B.id, 'Bánh hạt sen'); await mon(M.C.id, 'Ngọc Thanh Lộ'); await mon(M.T1.id, 'Trân châu trắng');
  const gia = async (id) => Number((await db.queryOne('SELECT price FROM pos_products WHERE id = ?', [id])).price);
  viet(`giá: A ${await gia(M.A.id)} · B ${await gia(M.B.id)} · C ${await gia(M.C.id)}`);
  const o = [{ ten: 'Trà', mac_dinh: { mon: M.A.id, co: null }, doi: [{ mon: M.C.id, co: null, chenh: 10000 }] }, { ten: 'Bánh', mac_dinh: { mon: M.B.id, co: null }, doi: [] }];
  for (const [ma, ten, g] of [['cb_sang', 'Combo Sáng An Lành', 59000], ['cb_chieu', 'Combo Chiều', 65000]]) {
    await db.run(`INSERT INTO pos_chuong_trinh (ma, ten, loai, kieu, kenh, dang_bat, tich_diem, gia, o, mua_kem, tao_luc) VALUES (?, ?, 'khac', 'combo', 'ca_hai', 1, 1, ?, ?, '[]', '2026-12-27T08:00:00')`, [ma, ten, g, JSON.stringify(o)]);
  }
  await db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to IN ('GF', 'SF')");
  const { chromium } = require('playwright');
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  for (const [rong, cao] of [[390, 844], [1024, 768]]) {
    const nc = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: rong < 600 });
    const trang = await nc.newPage(); trang.setDefaultTimeout(12000);
    const loi = []; trang.on('pageerror', (e) => loi.push(e.message)); trang.on('dialog', (d) => d.accept());
    const t = moBo({ ban, trang, kq: { kb: 'chup', khung: String(rong), buoc: [] }, ra: RA, loiTrang: loi });
    const chup = async (ten, loc) => { await trang.waitForTimeout(500); const p = path.join(RA, `${ten}_${rong}.png`); await (loc ? loc.screenshot({ path: p }) : trang.screenshot({ path: p }));
      const tran = await trang.evaluate(() => document.documentElement.scrollWidth - innerWidth); viet(`  ✓ ${ten}_${rong}.png${tran > 0 ? ` · TRÀN NGANG ${tran}px` : ''}`); };
    await t.dangNhap('owner');
    // B1 — bảng điều khiển sàn: chọn món theo nhóm, mức giá, bật / tắt; sửa hai sàn, Lưu MỘT lần, PIN MỘT lần
    await trang.goto(t.goc + '/settings?the=kenh');
    const phan = (ten) => trang.getByRole('tab', { name: ten }).click(), sanNut = (ten) => trang.locator('.ban-san-ds button', { hasText: ten }).click(), nhomNut = (ten) => trang.locator('.ban-san-nhom-dau > button', { hasText: ten }).click();
    const dong = (ten) => trang.locator('.ban-san-mon', { hasText: ten }).locator('input'), gia = (ten, san) => trang.getByLabel(`Giá ${ten} trên ${san}`);
    await phan(/^1\. Món/); await nhomNut('Combo'); await dong('Combo Sáng An Lành').waitFor();
    if (rong === 390) {
      await dong('Combo Sáng An Lành').check(); await sanNut('ShopeeFood'); await dong('Combo Sáng An Lành').check(); await phan('2. Mức giá'); await gia('Combo Sáng An Lành', 'ShopeeFood').fill('69000'); await sanNut('GrabFood'); await phan(/^1\. Món/);
      await chup('1_mon'); await sanNut('ShopeeFood'); await phan('2. Mức giá'); await chup('2_muc_gia');
      await trang.locator('.thanh-luu').getByRole('button', { name: 'Lưu' }).click(); await trang.getByPlaceholder('PIN chủ quán').fill(t.PIN_CHU); await trang.waitForTimeout(300); await chup('3_mot_lan_pin');
      await trang.getByRole('button', { name: 'Xác nhận' }).click(); await trang.locator('.thanh-luu').waitFor({ state: 'detached' });
      viet('  ✓ lưu ' + JSON.stringify(await db.query('SELECT ban_san, gia_rieng FROM pos_combo_kenh ORDER BY kenh_id')));
      await trang.waitForTimeout(7000); await sanNut('beFood'); await chup('4_san_dang_tat');
    } else { await chup('1_mon'); await phan('2. Mức giá'); await chup('2_muc_gia'); }
    await trang.goto(t.goc + '/');
    await trang.getByRole('button', { name: 'GrabFood' }).click();
    await trang.locator('button.bh-tab', { hasText: 'Combo' }).click();
    await trang.getByText('Combo Sáng An Lành').first().waitFor();
    if (await trang.getByText('Combo Chiều').count()) throw new Error('combo chưa bật vẫn hiện');
    await chup('7_nhom_combo');
    await trang.locator('button.bh-mon', { hasText: 'Combo Sáng An Lành' }).click();
    const khung = trang.locator('.bh-khung-combo');
    await khung.locator('button', { hasText: 'Ngọc Thanh Lộ' }).click();
    await chup('8_khung_chon');
    await khung.getByRole('button', { name: /^Thêm vào giỏ/ }).click();
    if (rong < 600) await trang.getByRole('button', { name: /Xem giỏ/ }).click();
    await trang.getByPlaceholder('Gõ mã đơn trên app GrabFood').fill(`GF-${rong}`);
    await chup('9_gio');
    await trang.getByRole('button', { name: '✎ giá' }).click();
    const oGia = trang.getByPlaceholder(/mới cho 1 combo/); await oGia.fill('80.000'); await oGia.press('Enter');
    await trang.getByText(/đã sửa · giá GrabFood/).waitFor();
    await trang.getByRole('button', { name: /Xem trước & In/ }).click();
    await trang.getByText('Xem trước khi in').waitFor();
    const to = await trang.locator('.hoa-don-to:visible').evaluateAll((ds) => ds.map((e) => e.outerHTML));
    const p2 = await nc.newPage(); await p2.setViewportSize({ width: 620, height: 300 });
    await p2.setContent(`<body style="margin:0;padding:16px;background:#e5e7eb;display:flex;gap:14px;align-items:flex-start">${to.join('')}`);
    await p2.screenshot({ path: path.join(RA, `10_hai_bill_${rong}.png`), fullPage: true }); viet(`  ✓ 10_hai_bill_${rong}.png (${to.length} tờ)`);
    const truoc = await t.idCuoi();
    await trang.getByRole('button', { name: /In · ghi đơn GrabFood/ }).click();
    const d = await t.donSau(truoc); const k = await db.queryOne('SELECT tong_gia_kenh, phi, thue, du_kien_ve FROM pos_don_kenh WHERE order_id = ?', [d.id]);
    if (Number(k.tong_gia_kenh) !== 80000) throw new Error('đơn ghi sai tổng: ' + JSON.stringify(k));
    viet(`  ✓ đơn ghi ${JSON.stringify(k)}`);
    await trang.goto(t.goc + '/settings?the=kenh'); await trang.getByRole('tab', { name: '3. Báo cáo' }).click(); await trang.getByText('Dự kiến sàn trả về').waitFor(); await trang.locator('.ban-san-khung').scrollIntoViewIfNeeded();
    if (rong === 390) { await trang.locator('#so-san-chuyen').fill('56.000'); await trang.getByRole('button', { name: 'Ghi', exact: true }).click(); await trang.getByText(/Lệch thiếu 400đ/).waitFor(); await trang.waitForTimeout(6000); }
    await chup('5_bao_cao');
    const tv = await db.queryOne("SELECT COUNT(*) AS so, SUM(du_kien_ve) AS ve FROM pos_don_kenh"), man = (await trang.locator('.ban-san-khung').innerText()).replace(/\s+/g, ' ');
    if (!man.includes(`Dự kiến sàn trả về ${Number(tv.ve).toLocaleString('vi-VN')}đ`) || !man.includes(`Số đơn ${tv.so} `)) throw new Error('báo cáo lệch kho: ' + JSON.stringify(tv) + man);
    viet('  ✓ báo cáo sàn khớp kho ' + JSON.stringify(tv));
    if (loi.length) throw new Error('lỗi JS trên trang: ' + loi.join(' · '));
    await nc.close();
  }
  await trinh.close(); process.exit(0);
})().catch((e) => { viet('CHỤP HỎNG: ' + e.stack.split('\n').slice(0, 6).join('\n')); process.exit(1); });
