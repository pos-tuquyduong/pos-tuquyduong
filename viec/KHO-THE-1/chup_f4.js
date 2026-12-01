#!/usr/bin/env node
/**
 * KHO-THE-1 F4 — chụp màn bằng Chromium (Playwright có sẵn ở máy): máy chủ THẬT (server/index.js) trên kho TẠM (khuôn bài thử: ketNoiKho trỏ file tạm,
 * khoá ký phiên giả), dữ liệu dựng qua API thật, rồi chụp thẻ Đào giao (thêm mới + đang có, khối nhập mở), Tồn kho, màn món Đào giao ở 390 / 820 /
 * 1.280 px; đo tràn ngang (scrollWidth − clientWidth). Không đụng data/, Turso. Chạy ở GỐC kho:
 *     node viec/KHO-THE-1/chup_f4.js <thư mục ra ảnh>
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'chup_khothe1'));
const THU = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_khothe1_'));
const FILE_KHO = path.join(THU, 'kho.db');
const CONG = 3999;
fs.mkdirSync(RA, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'chup_khothe1_' + Date.now();
process.env.PORT = String(CONG);
process.env.NODE_ENV = 'production';

async function main() {
  const log = console.log;
  console.log = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const MC = `http://localhost:${CONG}`;
  let dn = null;
  for (let i = 0; i < 60 && !dn?.token; i++) {
    await new Promise((ok) => setTimeout(ok, 500));
    dn = await fetch(`${MC}/api/pos/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }) }).then((r) => r.json()).catch(() => null);
  }
  console.log = log;
  const ma = dn.token;
  const goi = async (m, u, b) => { const r = await fetch(`${MC}/api/pos${u}`, { method: m, headers: { Authorization: 'Bearer ' + ma, 'Content-Type': 'application/json' },
    body: b ? JSON.stringify(b) : undefined }); return { ...(await r.json().catch(() => ({}))), status: r.status }; };
  const nhom = await goi('POST', '/kho/nhom', { ten: 'Topping' });
  const ncc = await goi('POST', '/kho/nha-cung-cap', { ten: 'Chợ Long Biên' });
  await goi('POST', '/kho/nha-cung-cap', { ten: 'Cô Lan' });
  const dao = await goi('POST', '/kho/nguyen-lieu', { ten: 'Đào giao', don_vi: 'g', nhom_id: nhom.id, nha_cung_cap_id: ncc.id,
    nhap: { so: 500, don_vi: 'g', gia: 120000, don_vi_gia: 'kg', han_ngay: 7, ma_gui: 'chup-dao' } });
  await goi('POST', '/kho/quy-cach', { nguyen_lieu_id: dao.id, don_vi: 'gói', so: 500, so_don_vi: 'g' });
  await goi('POST', '/kho/phieu-nhan', { ma_gui: 'chup-2', nha_cung_cap_id: ncc.id, dong: [{ nguyen_lieu_id: dao.id, so: 2, don_vi: 'gói', gia: 60000, don_vi_gia: 'gói', han_ngay: 7 }] });
  for (const ten of ['Trân châu đen loại hạt to nấu sẵn', 'Cà phê']) {
    await goi('POST', '/kho/nguyen-lieu', { ten, don_vi: 'g', nhap: { so: 1000, don_vi: 'g', gia: 80000, don_vi_gia: 'kg', han_ngay: 1, ma_gui: 'c-' + ten } });
  }
  const mon = await goi('POST', '/kho/mon', { name: 'Đào giao', category: 'topping', unit: 'phần', price: 10000, kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: dao.id, luong: 0.03 }] });
  log(`dữ liệu: nguyên liệu ${dao.status} · món ${mon.status} ${mon.error || ''}`);

  const { chromium } = require('playwright');
  const tr = await chromium.launch();
  const kq = [];
  for (const rong of [390, 820, 1280]) {
    const pg = await tr.newPage({ viewport: { width: rong, height: 900 }, deviceScaleFactor: 1 });
    await pg.addInitScript((t) => localStorage.setItem('pos_token', t), ma);
    const chup = async (ten) => {
      await pg.waitForTimeout(800);
      const t = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await pg.screenshot({ path: path.join(RA, `${ten}_${rong}.png`), fullPage: true });
      kq.push(`${ten} ${rong} px: tràn ngang ${t} px`);
    };
    const thietLap = async (tab) => {
      await pg.goto(`${MC}/kho`);
      await pg.getByRole('button', { name: 'Thiết lập', exact: true }).click();
      await pg.getByRole('button', { name: tab, exact: true }).click();
    };
    await pg.goto(`${MC}/kho`);
    await pg.getByRole('button', { name: 'Tồn kho', exact: true }).click();
    await chup('ton_kho');
    await pg.getByText('Đào giao', { exact: true }).first().click();
    await pg.getByRole('button', { name: '+ Nhập', exact: true }).click();
    await chup('the_dang_co');
    await thietLap('Nguyên liệu');
    await pg.getByRole('button', { name: '+ Thêm', exact: true }).click();
    await chup('the_moi');
    await thietLap('Món & công thức');
    await pg.getByText('Đào giao', { exact: true }).first().click();
    await chup('mon');
    await pg.close();
  }
  await tr.close();
  log(kq.join('\n'));
  log(`ảnh: ${RA}`);
  fs.rmSync(THU, { recursive: true, force: true });
  process.exit(kq.some((x) => !/tràn ngang 0 px$/.test(x)) ? 1 : 0);
}
main().catch((e) => { console.error('LỖI', e.message); fs.rmSync(THU, { recursive: true, force: true }); process.exit(2); });
