#!/usr/bin/env node
/**
 * LICH-HO-2 — bấm thật trên màn Hộ kinh doanh và chụp ảnh ở 390 px (điện thoại) và 1024 px (máy tính bảng).
 * Chạy ở GỐC kho:   node viec/LICH-HO-2/chup.js
 * Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (không đụng data/, Turso), người dùng = chủ quán mặc định, PIN đặt sẵn trong kho tạm.
 * Mỗi bước bấm đều đối chiếu với dữ liệu máy chủ (pos_settings.ho_lich). GIỚI HẠN: Chromium máy mây, không phải điện thoại quầy. Ảnh ra viec/LICH-HO-2/anh/.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.resolve(path.join(__dirname, '..', '..'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_lichho2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'chup_lichho2_' + crypto.randomBytes(12).toString('hex');
const CONG = 43000 + Math.floor(Math.random() * 900);
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = String(CONG);
const PIN = '2468';
const ANH = path.join(__dirname, 'anh');
fs.mkdirSync(ANH, { recursive: true });
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
const js = (x) => JSON.stringify(x);
const cong = (ngay, n) => new Date(Date.parse(ngay + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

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
  const dat = (key, value) => db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value, getNow()]);
  const lichMay = async () => JSON.parse((await db.queryOne("SELECT value FROM pos_settings WHERE key = 'ho_lich'"))?.value || '[]');
  await dat('store_ten_ho_kd', 'Hộ Kinh Doanh Tứ Quý Đường');
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chup', ?)",
    [require(path.join(GOC, 'node_modules', 'bcryptjs')).hashSync(PIN, 4), getNow()]);
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const the = require(path.join(GOC, 'node_modules', 'jsonwebtoken')).sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' });
  const goc = `http://127.0.0.1:${CONG}`, homNay = getNow().slice(0, 10);
  let dung = 0, sai = 0;
  const k = (ten, ok, them = '') => { logGoc(`  ${ok ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); ok ? dung++ : sai++; };

  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const loiJs = [];
  const motCo = async (rong) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: 1500 }, deviceScaleFactor: 2, timezoneId: 'America/New_York' });   // máy đặt sai múi giờ: màn vẫn theo giờ VN
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    trang.setDefaultTimeout(15000);
    trang.on('pageerror', (e) => loiJs.push(e.message));
    const nut = (ten, exact = false) => trang.getByRole('button', { name: ten, exact });
    const goPin = async () => { await trang.getByPlaceholder('PIN chủ quán').fill(PIN); await nut('Xác nhận', true).click(); await trang.locator('.hoi-pin').waitFor({ state: 'detached' }); };
    const mo = async () => { await trang.goto(goc + '/settings?the=pin'); await nut('Vào Cài đặt riêng').click(); await goPin(); await trang.getByText(/Đang bán( bằng|:)/).first().waitFor(); };
    const the1 = trang.locator('.card').filter({ has: trang.getByText('Hộ kinh doanh', { exact: true }) }).last();
    const chup = async (ten) => {
      const sw = await trang.evaluate(() => document.documentElement.scrollWidth);
      const loi = await the1.evaluate((t) => {   // ô / nút lòi khỏi mép trong của khối chứa nó (thẻ cắt mất nên scrollWidth không thấy)
        const xau = [];
        for (const o of t.querySelectorAll('input, select, button, p, span, b')) {
          for (let c = o.parentElement; c && t.contains(c); c = c.parentElement) if (o.getBoundingClientRect().right > c.getBoundingClientRect().right + 0.5) { xau.push(o.getAttribute('aria-label') || o.textContent.slice(0, 30)); break; }
        }
        return xau;
      });
      k(`${ten} ${rong} px không tràn ngang (${sw}), không ô / nút nào lòi khỏi khối`, sw <= rong && loi.length === 0, loi.join(' | '));
      await the1.screenshot({ path: path.join(ANH, `${ten}_${rong}.png`) });
    };

    await db.run('DELETE FROM pos_ho_kd');
    await dat('ho_lich', '[]'); await dat('ho_mac_dinh', '1'); await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");
    await mo();
    k(`${rong}: quán một hộ → màn như cũ, không có màn gọn`, await trang.getByText('Thêm hộ thứ hai ở trên thì đặt được').isVisible() && !(await trang.getByText('Những ngày').count()));
    await chup('1_quan_mot_ho');

    await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Hộ Kinh Doanh Sami 15', 1, ?)", [getNow()]);
    await dat('ho_lich', js([{ tu: '12:00', den: '19:00', ho: 2 }]));   // lịch cũ của quán
    await mo();
    k(`${rong}: lịch cũ mở ở màn gọn, đủ bảy thứ`, (await trang.locator('button[aria-pressed="true"]').count()) === 7 && await trang.getByText('Mọi ngày').isVisible());
    await nut('T7', true).click(); await nut('CN', true).click();
    k(`${rong}: bỏ T7, CN → "T2 đến T6", báo chưa lưu, máy chủ chưa đổi`, await trang.getByText('T2 đến T6').isVisible() && await trang.getByText('Có thay đổi chưa lưu.').isVisible() && !(await lichMay())[0].thu);
    await chup('2_lich_tuan');

    await nut('Thêm ngày cụ thể').click();
    const oNgay = trang.getByLabel('Ngày cụ thể', { exact: true });
    k(`${rong}: ô thêm ngày điền sẵn giờ lịch tuần, nút Lưu lịch khoá tới khi thêm / huỷ`, (await trang.getByLabel('Từ (ngày cụ thể)').inputValue()) === '12:00' && (await trang.getByLabel('Đến (ngày cụ thể)').inputValue()) === '19:00'
      && await nut('Lưu lịch').isDisabled() && (await oNgay.getAttribute('min')) === homNay);
    await nut('Thêm ngày này').click();
    await trang.getByText('Chọn ngày.').waitFor();
    await oNgay.fill(cong(homNay, 4));
    await trang.getByLabel('Từ (ngày cụ thể)').fill('08:00'); await trang.getByLabel('Đến (ngày cụ thể)').fill('22:00');
    await chup('3_them_ngay_cu_the');
    await nut('Thêm ngày này').click();
    await nut('Thêm ngày cụ thể').click(); await oNgay.fill(cong(homNay, 2)); await nut(/^Cả ngày bán bằng/).click(); await nut('Thêm ngày này').click();
    const mong = [{ tu: '12:00', den: '19:00', ho: 2, thu: [1, 2, 3, 4, 5] }, { ngay: cong(homNay, 2), nghi: true }, { ngay: cong(homNay, 4), tu: '08:00', den: '22:00', ho: 2 }];
    await nut('Lưu lịch').click(); await goPin();
    await trang.getByText('Đã lưu lịch chuyển hộ').first().waitFor();
    k(`${rong}: Lưu lịch + PIN → máy chủ nhận đúng lịch tuần + hai ngày xếp theo ngày`, js(await lichMay()) === js(mong), js(await lichMay()));
    await mo();
    k(`${rong}: tải lại màn thấy đúng hai câu ngày, không còn "chưa lưu"`, (await nut(/^Bỏ ngày/).count()) === 2 && !(await trang.getByText('Có thay đổi chưa lưu.').count()));
    await chup('4_danh_sach_ngay');

    await nut('T6', true).click();   // sửa dở rồi Đổi ngay: phần đang sửa không được mất
    const sang = await nut(/^Đổi ngay sang/).innerText();
    await nut(/^Đổi ngay sang/).click(); await goPin();
    await trang.getByText(/Bạn vừa đổi tay/).waitFor();
    k(`${rong}: "${sang.trim()}" + PIN → đổi hộ, nút đổi chiều, phần lịch đang sửa dở vẫn còn`, (await nut(/^Đổi ngay sang/).innerText()) !== sang && await trang.getByText('T2 đến T5').isVisible() && js(await lichMay()) === js(mong));
    await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");

    await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (3, 'Hộ Kinh Doanh Thử Ba', 1, ?)", [getNow()]);
    await mo();
    k(`${rong}: có hộ thứ ba → màn nhiều khung, hiện thứ + hai ngày đã cài`, await trang.getByText('Lịch chuyển hộ theo giờ').isVisible() && await trang.getByText('T2 đến T6').isVisible() && (await nut(/^Bỏ ngày/).count()) === 2);
    await chup('5_quan_ba_ho');
    await nut('Lưu lịch').click(); await goPin();
    await trang.getByText('Đã lưu lịch chuyển hộ').first().waitFor();
    k(`${rong}: lưu lại ở màn nhiều khung KHÔNG làm mất thứ / ngày`, js(await lichMay()) === js(mong), js(await lichMay()));
    await ctx.close();
  };
  for (const r of [390, 1024]) await motCo(r);   // lần lượt: hai khổ dùng chung một kho tạm
  k('không có lỗi JS trên trang', loiJs.length === 0, loiJs.slice(0, 2).join(' | '));
  await trinhDuyet.close();
  logGoc(`\n→ ${dung} đạt · ${sai} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(sai ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
