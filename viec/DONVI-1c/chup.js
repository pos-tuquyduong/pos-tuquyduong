#!/usr/bin/env node
/**
 * DONVI-1c — chụp màn THẬT (máy chủ thật server/index.js + client/dist đã build, kho tạm, dữ liệu giả) ở 390 px và 1024 px cho chủ quán chốt:
 *   1  Hôm nay (Đối soát ngày) · hai nút đếm két      2  Báo cáo Hàng ngày · hộ đang bán      3  mục Đơn: ô chọn hộ + bill chưa thu của hộ kia có nhãn
 *   3b mục Đơn khi chọn xem hộ kia                    4  tab Thuế (dưới 80 %)                  4b tab Thuế từ 80 % (thanh vàng + lời nhắc)
 * Vừa chụp vừa ĐO bề rộng trang không tràn ngang. Chạy ở GỐC kho:  node viec/DONVI-1c/chup.js  (cần dựng client/dist trước). Ảnh lưu viec/DONVI-1c/anh/.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const MAY_CHU = path.join(GOC, 'server');
const ANH = path.join(__dirname, 'anh');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_donvi1c_'));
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
  const { chromium } = require('playwright');
  fs.mkdirSync(ANH, { recursive: true });
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  const ds = [];
  for (const rong of [390, 1024]) {
    const ngu = await trinh.newContext({ viewport: { width: rong, height: rong === 390 ? 844 : 768 }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    await ngu.addInitScript((t) => window.localStorage.setItem('pos_token', t), tk);
    const trang = await ngu.newPage();
    trang.setDefaultTimeout(15000);
    trang.on('pageerror', (e) => ds.push(`  ✗ lỗi trang (${rong}): ${e.message}`));
    const chup = async (ten, ca = true) => {
      const f = path.join(ANH, `${ten}_${rong}.png`);
      await trang.addStyleTag({ content: '.bottom-nav { display: none !important; }' });   // ảnh dài cả trang: thanh đáy cố định đè lên nội dung
      await trang.waitForTimeout(500);
      const ngang = await trang.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
      await trang.screenshot({ path: f, fullPage: ca });
      ds.push(`${path.relative(GOC, f)}  · tràn ngang ${ngang}px`);
    };
    await trang.goto(goc + '/reports?tab=doisoat');
    await trang.getByRole('button', { name: 'Đếm lần mới' }).waitFor();
    await chup('1_hom_nay_hai_nut_dem_ket');
    await trang.goto(goc + '/reports');
    await trang.getByText('Số của').first().waitFor();
    await chup('2_bao_cao_hang_ngay');
    await trang.goto(goc + '/orders');
    await trang.getByLabel('Đơn của hộ').waitFor();
    await chup('3_don_cua_ho');
    // chủ quán hỏi T9: bấm vào đơn hộ kia có nhảy sang màn hộ kia không → đo thật
    const dau = () => trang.locator('body').innerText().then((t) => t.split('\n').find((x) => /HỘ KINH DOANH/.test(x)));
    const khung = trang.locator('.dg-ho-kia');
    const d0 = await dau(); await khung.getByTitle('Xem chi tiết').click(); await trang.waitForTimeout(700); const d1 = await dau(); await chup('3c_bam_xem_don_ho_kia', false);
    ds.push(`  bấm xem đơn hộ kia (${rong}): địa chỉ ${new URL(trang.url()).pathname}, dải đầu "${d0}" → "${d1}"`);
    await trang.goto(goc + '/orders'); await khung.waitFor();
    if (rong === 1024) { await khung.getByRole('button', { name: '→ Xong' }).click(); await trang.waitForTimeout(1500); ds.push(`  bấm Xong: còn ${await khung.count()} khung, dải đầu "${await dau()}", hộ đang bán ${(await db.queryOne("SELECT value FROM pos_settings WHERE key = 'ho_dang_ban'"))?.value}, đơn vẫn của hộ ${(await db.queryOne('SELECT ho_id FROM pos_orders WHERE id = ?', [dApp.id])).ho_id}`); }
    await trang.getByLabel('Đơn của hộ').selectOption('1');
    await trang.waitForTimeout(800);
    await chup('3b_don_xem_ho_kia');
    await trang.goto(goc + '/reports?tab=thue');
    await trang.getByRole('progressbar').waitFor();
    await chup('4_thue');
    await gieo(`LON-${rong}`, 2, `${nam}-${String(thangNay).padStart(2, '0')}-01T09:00:00`, 380000000);
    await trang.reload();
    await trang.getByRole('alert').first().waitFor();
    await chup('4b_thue_tu_80_phan_tram');
    await db.run('DELETE FROM pos_orders WHERE code = ?', [`LON-${rong}`]);
    await ngu.close();
  }
  await trinh.close();
  console.log = logGoc;
  console.log(`đơn hộ 1: ${donHo1.id}\n` + ds.join('\n'));
  may.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(0);
})().catch((e) => { process.stderr.write('sập: ' + e.message + '\n'); try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* */ } process.exit(2); });
