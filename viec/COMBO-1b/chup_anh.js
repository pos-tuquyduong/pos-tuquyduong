#!/usr/bin/env node
/**
 * COMBO-1b — chụp màn THẬT để chủ quán chốt ảnh: 390 (điện thoại) + 1024 (máy tính bảng), mỗi cỡ 8 ảnh.
 * Bản sao toàn hệ (cong_cu/ban_sao: máy chủ thật, kho tạm, ngân hàng giả, client/dist đã build) — cùng thao tác với kịch bản 19_combo.
 * Tem ly: dựng bằng đúng thành phần in (components/InPhieu.jsx VungTrang + utils/inPhieu.js dungTem) từ đơn vừa bán.
 *   node viec/COMBO-1b/chup_anh.js      (ở GỐC kho; ảnh ra viec/COMBO-1b/anh/)
 */
require('../../cong_cu/ban_sao/khoa.js');   // khoá mạng TRƯỚC mọi thứ khác: chỉ nghe / nối 127.0.0.1
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.join(__dirname, 'anh');
fs.mkdirSync(RA, { recursive: true });
const { dungBanSao, moBo } = require(path.join(GOC, 'cong_cu', 'ban_sao', 'dung.js'));
const KB = require(path.join(GOC, 'cong_cu', 'ban_sao', 'kich_ban', '19_combo.js'));
const TEN = KB.TEN;
const viet = (c) => process.stdout.write(c + '\n');   // console bị bản sao tắt

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><rect width="480" height="480" fill="#fde8c8"/>
<path d="M120 150h130l-16 220q-2 20-22 20h-54q-20 0-22-20z" fill="#c2571a"/><path d="M112 130h146v24H112z" fill="#7c2d12"/><path d="M196 60l12-4-14 78h-12z" fill="#15803d"/>
<ellipse cx="335" cy="330" rx="92" ry="58" fill="#d97706"/><ellipse cx="335" cy="314" rx="92" ry="54" fill="#f59e0b"/><path d="M285 296q14 20 4 36M325 288q14 24 4 46M365 292q14 22 4 40" stroke="#b45309" stroke-width="8" fill="none"/></svg>`;

/** Trang tem in thật (HTML) của một đơn. */
function trangTem(don) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `import { VungTrang } from ${JSON.stringify(path.join(GOC, 'client/src/components/InPhieu.jsx'))}; import { dungTem } from ${JSON.stringify(path.join(GOC, 'client/src/utils/inPhieu.js'))};
      import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (don) => renderToStaticMarkup(createElement(VungTrang, { viec: { loai: 'tem', trang: dungTem(don, {}, {}) } }));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent',
    loader: { '.css': 'empty', '.png': 'dataurl' } });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', 'localStorage', kq.outputFiles[0].text)(mo, mo.exports, require, { getItem: () => null, setItem() {}, removeItem() {} });
  return mo.exports.ve(don);
}

(async () => {
  const ban = await dungBanSao();
  await ban.m.db.run("UPDATE pos_products SET name = 'Trân châu trắng' WHERE id = ?", [ban.K.mon.T1.id]);
  await ban.m.db.run("UPDATE pos_products SET name = 'Hạt sen' WHERE id = ?", [ban.K.mon.T2.id]);
  ban.K.mon.T1.name = 'Trân châu trắng';
  const { chromium } = require('playwright');
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  const ve = await trinh.newPage();
  await ve.setViewportSize({ width: 480, height: 480 });
  await ve.setContent(`<body style="margin:0">${SVG}`);
  const anhCombo = await ve.screenshot({ type: 'png' });

  for (const [rong, cao] of [[1024, 768], [390, 844]]) {
    const nc = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: rong < 600 });
    const trang = await nc.newPage();
    trang.setDefaultTimeout(10000);
    const loi = [];
    trang.on('pageerror', (e) => loi.push(e.message));
    trang.on('dialog', (d) => d.accept());
    const t = moBo({ ban, trang, kq: { kb: 'chup', khung: String(rong), buoc: [] }, ra: RA, loiTrang: loi });
    t.anhCombo = anhCombo;
    const chup = async (so, ten, tuy = {}) => { await trang.waitForTimeout(500); if (tuy.ca) await trang.setViewportSize({ width: rong, height: tuy.cao || await trang.evaluate(() => document.documentElement.scrollHeight) + 80 });   // màn dài: nới khung (thanh đáy dính không che form)
      await trang.waitForTimeout(tuy.ca ? 400 : 0);
      await trang.screenshot({ path: path.join(RA, `${so}_${ten}_${rong}.png`) });
      if (tuy.ca) await trang.setViewportSize({ width: rong, height: cao }); viet(`  ✓ ${so}_${ten}_${rong}.png`); };
    const dongBao = async () => { for (const n of await trang.locator('.thong-bao-xong button').all()) await n.click().catch(() => {}); };

    await t.dangNhap('owner');
    await trang.goto(t.goc + '/settings?the=chuongTrinh');
    if (rong === 1024) {
      await KB.dienForm(t);
      await chup(2, 'form_combo', { ca: true });
      await KB.luuVaBat(t);
      await ban.m.db.run("UPDATE pos_chuong_trinh SET mo_ta = 'Trà và bánh buổi sáng' WHERE ten = ?", [TEN]);
    } else {
      await trang.getByText(TEN).first().waitFor();
      await trang.getByText(TEN).first().locator('xpath=ancestor::*[.//button[contains(., "Sửa")]][1]').getByRole('button', { name: 'Sửa' }).click();
      await trang.getByLabel('Giá combo (đồng)').waitFor();
      await chup(2, 'form_combo', { ca: true });
      await trang.getByRole('button', { name: 'Bỏ', exact: true }).last().click();
    }
    await dongBao();
    await trang.goto(t.goc + '/settings?the=chuongTrinh');
    await trang.getByText(TEN).first().waitFor();
    await chup(1, 'danh_sach', { ca: true });

    const ma = await ban.K.ma({ loai: 'percent', gia_tri: 10 });
    const kh = await ban.K.khach({ hang: 'vang' });
    await trang.goto(t.goc + '/');
    await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    await t.chonKhach(kh.sdt);
    await t.themDong({ mon: 'C', sl: 1 });
    await t.moGio();
    await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').fill(ma);
    await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').press('Enter');
    await t.dongTien(`Ưu đãi ${ma}`).waitFor();
    if (rong < 600) await trang.getByRole('button', { name: /Thêm món|Món|Quay lại/ }).first().click();
    await trang.locator('button.bh-tab', { hasText: 'Combo' }).click();
    await chup(3, 'nhom_combo');
    const khung = await KB.moKhung(t);
    await khung.locator('.bh-o-combo').first().getByRole('button', { name: t.ten('T1'), exact: true }).click();
    await khung.locator('.bh-o-combo').nth(1).locator('button', { hasText: t.ten('B') }).click();
    await khung.getByRole('status').filter({ hasText: '→' }).waitFor();
    await chup(4, 'khung_chon', { ca: true, cao: 1250 });
    await khung.getByRole('button', { name: /^Thêm vào giỏ/ }).click();
    await trang.locator('.bh-loi', { hasText: 'Đã gỡ' }).waitFor();
    await chup(6, 'bao_go_voucher');
    await trang.locator('.bh-loi button').click();
    await t.moGio();
    await t.dongTien(/^Phải trả/).waitFor();
    await chup(5, 'gio');
    const neo = await t.idCuoi();
    await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
    await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
    await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
    await t.thay(/Đã thanh toán · đơn #/);
    const d = await t.donSau(neo);
    await t.thay(`1 x ${TEN}`);
    // tờ bill nằm trong khung cuộn 260 px → chép NGUYÊN tờ đang hiện sang trang trắng để ảnh thấy cả tờ
    const toBill = await trang.locator('.hoa-don-to:visible').first().evaluate((el) => el.outerHTML);
    const p = await nc.newPage();
    await p.setViewportSize({ width: 390, height: 300 });
    await p.setContent(`<body style="margin:0;padding:16px;background:#e5e7eb">${toBill}`);
    await p.screenshot({ path: path.join(RA, `7_bill_${rong}.png`), fullPage: true });
    viet(`  ✓ 7_bill_${rong}.png`);

    const don = await t.ctx.goi('chu', 'GET', `/orders/${d.id}`);
    await p.setContent(`<body style="margin:0;padding:16px;background:#e5e7eb"><style>.t>*>*{background:#fff;width:fit-content;margin-bottom:12px;border:1px solid #9ca3af}</style><div class="t">${trangTem(don)}</div>`);
    await p.screenshot({ path: path.join(RA, `8_tem_${rong}.png`), fullPage: true });
    viet(`  ✓ 8_tem_${rong}.png`);
    if (loi.length) throw new Error('lỗi JS trên trang: ' + loi.join(' · '));
    await nc.close();
  }
  await trinh.close();
  process.exit(0);
})().catch((e) => { viet('CHỤP HỎNG: ' + e.stack.split('\n').slice(0, 6).join('\n')); process.exit(1); });
