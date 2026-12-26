#!/usr/bin/env node
/**
 * DOC-BAO-CAO-1 — chụp màn thật "Cài đặt riêng › Kết nối Chi Mai" ở 390 px và 1.024 px (máy chủ THẬT trên kho TẠM, khuôn viec/KHO-SUA-LOAT-2/chup.js).
 * Kịch bản: chủ quán đặt PIN (API) → Cài đặt › PIN chủ quán → "Vào Cài đặt riêng" → gõ PIN → Tạo khoá (PIN) → Chi Mai đọc 2 lần bằng khoá → vào lại
 * để thấy nhật ký. Ảnh: 1) ô Cài đặt riêng · 2) hỏi PIN · 3) khoá mới hiện một lần · 4) nhật ký + loại dữ liệu. Kiểm thêm: đóng màn → vào lại phải gõ PIN.
 * Sai một kiểm → thoát 1. Không đụng data/, Turso. Chạy ở GỐC kho:   node viec/DOC-BAO-CAO-1/chup.js viec/DOC-BAO-CAO-1/anh
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'chup_docbaocao1'));
const THU = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_docbaocao1_'));
const FILE_KHO = path.join(THU, 'kho.db');
const CONG = 3996;
const PIN = '4821';
fs.mkdirSync(RA, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'chup_docbaocao1_' + Date.now();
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
  const dp = await goi('POST', '/membership/pin-chu-quan', { mat_khau: 'admin123', pin: PIN, pin_lai: PIN });
  if (dp.status !== 200) throw new Error('đặt PIN: ' + JSON.stringify(dp));

  const { chromium } = require('playwright');
  const tr = await chromium.launch();
  const hv = [];
  const kq = [];
  for (const rong of [390, 1024]) {
    const pg = await tr.newPage({ viewport: { width: rong, height: 900 }, deviceScaleFactor: 2 });
    await pg.addInitScript((t) => localStorage.setItem('pos_token', t), ma);
    const chup = async (ten) => {
      await pg.waitForTimeout(500);
      const t = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await pg.screenshot({ path: path.join(RA, `${ten}_${rong}.png`), fullPage: true });
      kq.push(`${ten} ${rong} px: tràn ngang ${t} px`);
    };
    const goPin = async () => {
      const o = pg.getByPlaceholder(/PIN/).last();
      await o.fill(PIN);
      await o.press('Enter');
    };
    await pg.goto(`${MC}/settings?the=pin`);
    await pg.getByRole('button', { name: 'Vào Cài đặt riêng' }).waitFor();
    await chup('1_o_cai_dat_rieng');
    await pg.getByRole('button', { name: 'Vào Cài đặt riêng' }).click();
    await pg.waitForTimeout(300);
    await chup('2_hoi_pin');
    await goPin();
    await pg.getByText('Kết nối Chi Mai').waitFor();
    {
      await pg.getByRole('button', { name: 'Tạo khoá' }).click();
      const thay = pg.getByRole('button', { name: 'Vẫn tạo khoá mới' });   // đã có khoá (lần 1024) → hỏi xác nhận thay khoá trước
      if (await thay.count()) await thay.click();
      await goPin();
      await pg.getByText('Khoá mới — chép ngay').waitFor();
      const khoa = (await pg.locator('div', { hasText: /^cmk_/ }).last().innerText()).trim();
      hv.push([`${rong} px: khoá mới hiện một lần dạng cmk_… (${khoa.length} ký tự)`, /^cmk_[A-Za-z0-9_-]{43}$/.test(khoa)]);
      // ảnh không mang chuỗi khoá (kể cả khoá của kho thử): che phần sau tiền tố trước khi chụp; chờ thông báo nổi tự tắt (khỏi che nút Chép / Đóng)
      await pg.locator('div', { hasText: /^cmk_/ }).last().evaluate((e) => { e.textContent = 'cmk_' + '•'.repeat(43); });
      await pg.getByText('Đã tạo khoá Chi Mai').waitFor({ state: 'detached', timeout: 15000 }).catch(() => null);
      await chup('3_khoa_moi');
      if (rong === 390) for (const cua of ['/nguyen-lieu', '/tieu-hao?tu=2026-12-19&den=2026-12-25']) {
        const r = await fetch(`${MC}/api/chimai${cua}`, { headers: { Authorization: 'Bearer ' + khoa } });
        hv.push([`Chi Mai đọc ${cua} bằng khoá vừa tạo → ${r.status}`, r.status === 200]);
      }
      await pg.getByText('Khoá mới — chép ngay').locator('..').getByRole('button', { name: 'Đóng', exact: true }).click();   // đóng hộp khoá
    }
    await pg.getByRole('button', { name: 'Đóng', exact: true }).first().click();   // đóng màn Cài đặt riêng (nút đầu màn)
    const conThe = await pg.getByText('Kết nối Chi Mai').count();
    hv.push([`${rong} px: đóng màn → thẻ biến mất (vào lại phải gõ PIN) — còn ${conThe}`, conThe === 0]);
    await pg.getByRole('button', { name: 'Vào Cài đặt riêng' }).click();
    await goPin();
    await pg.getByText('Nhật ký đọc gần nhất').waitFor();
    const coNk = await pg.locator('table tbody tr').count();
    hv.push([`${rong} px: nhật ký đọc có ${coNk} dòng (≥ 2)`, coNk >= 2]);
    await chup('4_nhat_ky_loai_du_lieu');
    await pg.close();
  }
  await tr.close();
  for (const d of kq) log('  · ' + d);
  for (const [c, d] of hv) log(`  ${d ? '✓' : '✗'} ${c}`);
  const tran = kq.filter((d) => !/tràn ngang 0 px$/.test(d));
  if (tran.length) log('  ✗ tràn ngang: ' + tran.join(' | '));
  process.exit(hv.every(([, d]) => d) && !tran.length ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
