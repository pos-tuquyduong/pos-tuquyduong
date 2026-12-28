#!/usr/bin/env node
/**
 * THUE-MAU-1 — chụp ba màn Thuế THẬT (máy chủ thật + client/dist đã build, kho tạm, dữ liệu giả) ở 390 và 1024 px; đo tràn ngang, số trang giấy in, tên tệp tải về.
 * Chạy ở GỐC kho:  node viec/THUE-MAU-1/chup.js  (cần dựng client/dist trước). Ảnh lưu viec/THUE-MAU-1/anh/.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const MAY_CHU = path.join(GOC, 'server');
const ANH = path.join(__dirname, 'anh');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_thue_'));
const tim = (ten) => require.resolve(ten, { paths: [MAY_CHU] });
const datCache = (p, exports) => { require.cache[p] = { id: p, filename: p, loaded: true, exports }; };
const PIN = '2468';

(async () => {
  const FILE_KHO = path.join(THU_MUC, 'kho.db');
  datCache(path.join(MAY_CHU, 'ketNoiKho.js'), { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO });
  datCache(tim('dotenv'), { config: () => ({ parsed: {} }) });
  const bien = process.env;
  bien.JWT_SECRET = 'chup_' + crypto.randomBytes(16).toString('hex');
  bien.POS_SERVICE_API_KEY = 'khoa_dich_vu_chup';
  bien.PORT = '0';
  bien.TZ = 'UTC';
  const listenGoc = http.Server.prototype.listen;
  let may = null;
  http.Server.prototype.listen = function (...a) { may = may || this; return listenGoc.apply(this, a); };
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(MAY_CHU, 'index.js'));
  for (let i = 0; !may?.listening; i++) {
    if (i > 150) throw new Error('máy chủ không lên sau 15 s');
    await new Promise((ok) => setTimeout(ok, 100));
  }
  http.Server.prototype.listen = listenGoc;
  const goc = `http://127.0.0.1:${may.address().port}`;
  const db = require(path.join(MAY_CHU, 'database.js'));
  const nhip = require(path.join(MAY_CHU, 'ho', 'nhip.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const bcrypt = require(tim('bcryptjs'));
  const jwt = require(tim('jsonwebtoken'));
  await require(path.join(GOC, 'cong_cu', 'gia_lap', 'monThu')).dungMonThu(db);

  // ── dữ liệu giả ──
  const uid = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('chu', ?, 'Chủ quán', 'owner', 1)", [bcrypt.hashSync('chu_mk', 4)])).lastInsertRowid);
  await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(PIN, 4), getNow()]);
  const datCaiDat = (key, value) => db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(value), getNow()]);
  for (const [a, b] of [['store_ten_ho_kd', 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG'], ['store_ma_so_thue', '0123456789'], ['store_address', 'LK4 - 129 Trương Định'], ['flash_enabled', 'false'],
    ['signup_enabled', '0'], ['loyalty_enabled', 'false']]) await datCaiDat(a, b);
  const tk = jwt.sign({ userId: uid, pv: 0 }, bien.JWT_SECRET, { expiresIn: '2h' });
  const goi = (method, url, than) => fetch(`${goc}/api/pos${url}`, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
    body: than ? JSON.stringify(than) : undefined }).then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(`${url} → ${r.status} ${JSON.stringify(j)}`); return j; });
  await goi('POST', '/ho', { ten_ho_kd: 'HỘ KINH DOANH SAMI 15', ma_so_thue: '0987654321', dia_chi: 'LK4 - 131 Trương Định, phường Tương Mai, thành phố Hà Nội', pin: PIN });
  await goi('PUT', '/ho/tuy-chinh', { ho: 1, tien_dau_ket: 200000, pin: PIN });
  await goi('PUT', '/ho/tuy-chinh', { ho: 2, tien_dau_ket: 150000, pin: PIN });
  await goi('PUT', '/ho/tuy-chinh', { dong_bill: true, pin: PIN });
  const doiSang = (ho) => goi('POST', '/ho/doi-tay', { ho, pin: PIN });
  await goi('POST', '/ho/nhip', { may: 'dung', co_gio: false });
  await db.run('UPDATE pos_products SET price = 25000 WHERE COALESCE(price, 0) = 0');
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
  const ban = async (soLy) => {
    const mon = sp.map((p) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: soLy }));
    const tong = sp.reduce((t, p) => t + p.price * soLy, 0);
    return (await goi('POST', '/orders', { items: mon, payment_method: 'cash', cash_amount: tong, cash_received: tong, change_amount: 0 })).order;
  };
  await ban(1);
  const donHo1 = await ban(2);
  // đơn App hộ 1 đã trả tiền, quán đang làm dở lúc đổi hộ (quầy KHÔNG còn bill chưa thu — quyết định 29.10) + đơn các tháng trước của hộ 2
  const gieo = (ma, ho, luc, tien, cot = {}) => { const c = { code: ma, customer_name: 'Khách lẻ', subtotal: tien, total: tien, payment_method: 'cash', cash_amount: tien, status: 'completed', payment_status: 'paid', created_by: 'chu', created_at: luc, ho_id: ho, ...cot };
    return db.run(`INSERT INTO pos_orders (${Object.keys(c).join(', ')}) VALUES (${Object.keys(c).map(() => '?').join(', ')})`, Object.values(c)); };
  const dApp = await ban(1), luc0 = getNow();
  await db.run("UPDATE pos_orders SET code = REPLACE(code, 'HD', 'APP'), customer_name = 'Chị Hoa (mẫu)' WHERE id = ?", [dApp.id]);
  const phien = Number((await db.run("INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, order_id, nguoi_tao, tao_luc) VALUES ('{}', 1000, 1000, 'payos', 'da_thu', ?, ?, 'app', ?)", [luc0, dApp.id, luc0])).lastInsertRowid);
  await db.run("INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tien_trinh_quay, nguoi_lam, luc_lam, tao_luc) VALUES ('MAU1', '0900000000', 'mau1', 'x', '{}', ?, 'dang_lam', 'chu', ?, ?)", [phien, luc0, luc0]);
  const thangNay = Number(getNow().slice(5, 7)), nam = getNow().slice(0, 4);
  for (let t = 1; t < thangNay; t++) for (const [ngay, tien, cot] of [['05', 21400000, {}], ['15', 18750000, { cash_amount: 0, transfer_amount: 18750000, payment_method: 'transfer' }]]) {
    await gieo(`CU-${t}-${ngay}`, 2, `${nam}-${String(t).padStart(2, '0')}-${ngay}T10:00:00`, tien + t * 130000, cot.transfer_amount ? { ...cot, transfer_amount: tien + t * 130000 } : { cash_amount: tien + t * 130000 });
  }
  await doiSang(2);
  await ban(1);
  await goi('POST', '/reports/doi-soat/ghi', { loai: 'ket', ky: getNow().slice(0, 10), khay: 2, so_tien: 225000, de_lai: 225000, lan_dem: 'moi' });

  // ── chụp ──
  for (const [k_, v] of [['store_address', 'Nhà liền kề 4, ngõ 129D Trương Định, Tương Mai, Hà Nội']]) await datCaiDat(k_, v);
  for (let ng = 1; ng <= 31; ng++) await gieo(`D31-${ng}`, 2, `${nam}-10-${String(ng).padStart(2, '0')}T11:00:00`, 1250000 + ng * 7000);   // tháng đủ 31 ngày bán → đo tờ in một trang
  const huy = await db.queryOne('SELECT id FROM pos_orders WHERE code = ?', [`CU-${thangNay - 1}-05`]);
  await goi('GET', '/thue');   // chốt bù các tháng trước
  await db.run("UPDATE pos_orders SET status = 'cancelled' WHERE id = ?", [huy.id]);   // đơn cũ huỷ sau khi chốt → dòng điều chỉnh
  const { chromium } = require('playwright');
  fs.mkdirSync(ANH, { recursive: true });
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  const ds = [];
  for (const rong of [390, 1024]) {
    const ngu = await trinh.newContext({ viewport: { width: rong, height: rong === 390 ? 844 : 768 }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', acceptDownloads: true });
    await ngu.addInitScript((t) => { window.localStorage.setItem('pos_token', t); window.print = () => { window.__in = (window.__in || 0) + 1; }; }, tk);
    const trang = await ngu.newPage();
    trang.setDefaultTimeout(15000);
    trang.on('pageerror', (e) => ds.push(`  ✗ lỗi trang (${rong}): ${e.message}`));
    const chup = async (ten, ca = true) => {
      const f = path.join(ANH, `${ten}_${rong}.png`);
      await trang.addStyleTag({ content: '.bottom-nav { display: none !important; }' });
      await trang.waitForTimeout(400);
      const ngang = await trang.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
      await trang.screenshot({ path: f, fullPage: ca });
      ds.push(`${path.relative(GOC, f)}  · tràn ngang ${ngang}px`);
    };
    const nut = (ten) => trang.getByRole('button', { name: ten, exact: true });
    await trang.goto(goc + '/reports?tab=thue');
    await trang.getByRole('progressbar').waitFor();
    await trang.getByRole('checkbox').first().check();
    await trang.getByLabel('Tổng trên eTax').fill('123456');
    await chup('1_go_vao_etax');
    await trang.getByRole('tab', { name: 'Sổ doanh thu' }).click(); await chup('2_so_doanh_thu');
    await trang.getByLabel('Tìm ngày hoặc tháng').fill(`5/${thangNay - 1}`); await nut('Tìm').click(); await trang.locator('.thue-ngay').first().waitFor(); await chup('3_mot_thang');
    await nut('Tháng sau').click(); await trang.getByText('Điều chỉnh').waitFor(); await nut('Xem tờ A4').click(); await trang.locator('.to-a4').waitFor(); await chup('4_to_a4');
    if (rong === 1024) {
      const [tep] = await Promise.all([trang.waitForEvent('download'), nut('Lưu PDF').click()]); await tep.saveAs(path.join(THU_MUC, 'so.pdf')); ds.push(`  Lưu PDF: ${tep.suggestedFilename()} ${fs.statSync(path.join(THU_MUC, 'so.pdf')).size} byte`);
      const [x] = await Promise.all([trang.waitForEvent('download'), nut('Excel').click()]); ds.push(`  Excel: ${x.suggestedFilename()}`);
      await nut('Tháng trước').click(); await trang.waitForTimeout(500); await nut('Tháng trước').click(); await trang.getByText('Tháng 10/').first().waitFor(); await trang.waitForTimeout(500);
      await nut('In A4').click(); await trang.waitForTimeout(400); await trang.emulateMedia({ media: 'print' });
      const pdf = await trang.pdf({ preferCSSPageSize: true, printBackground: true }); fs.writeFileSync(path.join(ANH, 'in_a4.pdf'), pdf);
      ds.push(`  In A4 (tháng 10, 31 ngày bán): ${(pdf.toString('latin1').match(/\/Type \/Page\b/g) || []).length} trang, gọi hộp in ${await trang.evaluate(() => window.__in)} lần`);
      await trang.emulateMedia({ media: 'screen' }); await trang.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    }
    await trang.getByRole('tab', { name: 'Loại hình' }).click(); await trang.locator('summary').first().waitFor(); await trang.locator('summary').first().click(); await chup('5_loai_hinh');
    await nut('Luật đổi thì thêm mức mới').click(); await nut('Thêm loại hình').click(); await chup('6_them_luat');
    if (rong === 1024) { await nut('Thôi').click(); await trang.getByLabel('Loại hình chính của quán').selectOption('n1'); await trang.getByPlaceholder('PIN chủ quán').fill(PIN); await nut('Xác nhận').click(); await trang.waitForTimeout(1200);
      await trang.getByRole('tab', { name: 'Gõ vào eTax' }).click(); await trang.waitForTimeout(500); ds.push('  đổi cả quán sang hàng bán lại: ' + (await trang.locator('.thue-so dd').allInnerTexts()).join(' | ')); }
    await ngu.close();
  }
  await trinh.close();
  console.log = logGoc;
  console.log(ds.join('\n'));
  may.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(0);
})().catch((e) => { process.stderr.write('sập: ' + e.message + '\n'); try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* */ } process.exit(2); });
