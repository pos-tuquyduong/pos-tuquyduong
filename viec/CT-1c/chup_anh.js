#!/usr/bin/env node
/**
 * CT-1c — chụp màn THẬT để chủ quán chốt ảnh: 390 (điện thoại) + 1024 (máy tính bảng), mỗi cỡ 7 ảnh.
 * Bản sao toàn hệ (cong_cu/ban_sao: máy chủ thật, kho tạm, client/dist đã build). Khách / ảnh chương trình là dữ liệu giả.
 *   node viec/CT-1c/chup_anh.js      (ở GỐC kho; ảnh ra viec/CT-1c/anh/)
 */
require('../../cong_cu/ban_sao/khoa.js');   // khoá mạng TRƯỚC mọi thứ khác: chỉ nghe / nối 127.0.0.1
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.join(__dirname, 'anh');
fs.mkdirSync(RA, { recursive: true });
const { dungBanSao, moBo } = require(path.join(GOC, 'cong_cu', 'ban_sao', 'dung.js'));
const viet = (c) => process.stdout.write(c + '\n');   // console bị bản sao tắt

const HINH = {
  HSG: '<rect width="96" height="96" fill="#fde8c8"/><path d="M48 22 88 40 48 58 8 40z" fill="#7c2d12"/><path d="M26 50v16q22 14 44 0V50L48 60z" fill="#b45309"/><path d="M84 42v22" stroke="#7c2d12" stroke-width="4"/>',
  SN: '<rect width="96" height="96" fill="#fee2e2"/><rect x="18" y="48" width="60" height="30" rx="6" fill="#c2571a"/><path d="M18 58q10 10 20 0t20 0 20 0" fill="none" stroke="#fff" stroke-width="5"/><path d="M34 48V30M48 48V26M62 48V30" stroke="#15803d" stroke-width="5"/>',
};

(async () => {
  const ban = await dungBanSao();
  const { db } = ban.m;
  await ban.K.dungCt();
  await db.run("UPDATE pos_products SET name = 'Trân châu trắng' WHERE id = ?", [ban.K.mon.T1.id]);
  ban.K.mon.T1.name = 'Trân châu trắng';
  const { chromium } = require('playwright');
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  const ve = await trinh.newPage();
  await ve.setViewportSize({ width: 96, height: 96 });
  for (const [k, ten] of [['HSG', 'Học sinh giỏi'], ['SN', 'Sinh nhật']]) {
    await ve.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" style="display:block">${HINH[k]}</svg>`);
    const anh = await ve.screenshot({ type: 'png' });
    const r = await fetch(`${ban.m.goc}/chuong-trinh/${ban.K.ct[k]}/anh`, { method: 'PUT', body: anh, headers: { 'Content-Type': 'image/png', Authorization: 'Bearer ' + ban.m.ctx.token.chu } });
    if (r.status !== 200) throw new Error(`đặt ảnh ${ten}: HTTP ${r.status}`);
    await db.run('UPDATE pos_chuong_trinh SET ten = ? WHERE id = ?', [ten, ban.K.ct[k]]);
  }
  await db.run('UPDATE pos_chuong_trinh SET dang_bat = 0 WHERE id IN (?, ?)', [ban.K.ct.HS2, ban.K.ct.MO]);

  for (const [rong, cao] of [[1024, 768], [390, 844]]) {
    const nc = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: rong < 600 });
    const trang = await nc.newPage();
    trang.setDefaultTimeout(10000);
    const loi = [];
    trang.on('pageerror', (e) => loi.push(e.message));
    trang.on('dialog', (d) => d.accept());
    const t = moBo({ ban, trang, kq: { kb: 'chup', khung: String(rong), buoc: [] }, ra: RA, loiTrang: loi });
    const dt = rong < 600;
    const chup = async (ten, o = trang) => { await trang.waitForTimeout(500); await o.screenshot({ path: path.join(RA, `${ten}_${rong}.png`) }); viet(`  ✓ ${ten}_${rong}.png`); };
    const nut = (ten) => trang.locator('.bh-ct button.bh-tab', { hasText: ten });
    const veMon = async () => { if (dt) await trang.getByRole('button', { name: /Thêm món/ }).first().click(); };
    /** Tờ bill nằm trong khung cuộn → chép NGUYÊN tờ sang trang trắng để ảnh thấy cả tờ. */
    const chupBill = async (ten) => {
      const html = await trang.locator('.hoa-don-to:visible').first().evaluate((el) => el.outerHTML);
      const p = await nc.newPage();
      await p.setViewportSize({ width: 390, height: 300 });
      await p.setContent(`<body style="margin:0;padding:16px;background:#e5e7eb">${html}`);
      await p.screenshot({ path: path.join(RA, `${ten}_${rong}.png`), fullPage: true });
      await p.close();
      viet(`  ✓ ${ten}_${rong}.png`);
    };
    const thuTienMat = async () => {
      await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
      await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
      await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
      await t.thay(/Đã thanh toán · đơn #/);
      await trang.locator('.hoa-don-to:visible').first().waitFor();
    };

    await t.dangNhap('owner');
    await trang.goto(t.goc + '/');
    await nut('Học sinh giỏi').waitFor();
    await nut('Học sinh giỏi').click();
    await trang.locator('.bh-ct-hoi').waitFor();
    await chup('1_nut_hoi_giay_to');
    await trang.locator('.bh-ct-hoi').getByRole('button', { name: 'Đã xem', exact: true }).click();
    await t.themDong({ mon: 'A', sl: 1, topping: [{ mon: 'T1', phan: 1 }] });
    await t.themDong({ mon: 'B', sl: 1 });
    await t.themDong({ mon: 'C', sl: 1 });
    await t.moGio();
    await t.choSo(t.dongTien(/^Phải trả/), 40500, 'phải trả');   // 3.250 + 22.500 + 14.750
    await chup('2_gio_hai_phan');
    // nhãn đỏ: xoá món học sinh → món 45.000đ thành món đầu
    await trang.locator('.bh-dong', { hasText: t.ten('A') }).click();
    await trang.getByRole('button', { name: 'Xoá khỏi giỏ' }).click();
    await trang.locator('.bh-ct-sai').waitFor();
    await trang.locator('.bh-ghi-chu-ngu', { hasText: 'Thử lại' }).waitFor();
    await chup('3_nhan_do');
    await trang.getByRole('button', { name: /^↑ Món/ }).first().click();
    await t.choSo(t.dongTien(/^Phải trả/), 22500, 'phải trả sau khi đảo');
    await thuTienMat();
    await chupBill('4_bill_hoc_sinh_gioi');

    await trang.goto(t.goc + '/');
    await nut('Sinh nhật').click();
    await t.themDong({ mon: 'A', sl: 2 });
    await t.themDong({ mon: 'C', sl: 1 });
    await t.moGio();
    await t.choSo(t.dongTien(/^Phải trả/), 53000, 'phải trả Sinh nhật');   // 2 × 19.125 + 14.750
    await thuTienMat();
    await chupBill('5_bill_sinh_nhat');

    await trang.goto(t.goc + '/invoice-settings');
    const o = trang.getByText('Chương trình đặc biệt', { exact: true }).first();
    await o.waitFor({ state: 'attached' });
    if (!(await o.isVisible())) await trang.getByRole('button', { name: /Hoá đơn|Hóa đơn/ }).first().click();
    await o.click();   // mở nhóm chữ: 8 dòng của bill chương trình
    await trang.waitForTimeout(300);
    await o.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await chup('6_cai_dat_hoa_don');
    await trang.getByRole('button', { name: 'Chương trình Học sinh giỏi', exact: true }).click();
    await trang.locator('.hoa-don-to:visible').first().scrollIntoViewIfNeeded();
    await chup('7_cai_dat_xem_truoc');
    if (loi.length) throw new Error('lỗi JS trên trang: ' + loi.join(' · '));
    await nc.close();
  }
  await trinh.close();
  process.exit(0);
})().catch((e) => { viet('CHỤP HỎNG: ' + e.stack.split('\n').slice(0, 6).join('\n')); process.exit(1); });
