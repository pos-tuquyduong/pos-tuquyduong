#!/usr/bin/env node
/**
 * DONVI-1b — chụp màn THẬT (máy chủ thật server/index.js + client/dist đã build, kho tạm, dữ liệu giả) ở 390 px và 1024 px cho chủ quán chốt:
 *   1  Bán hàng · hộ Tứ Quý Đường (đỏ son)         2  Bán hàng · hộ Sami 15 (tông Sami đang chọn)      2b–2c  hai tông còn lại
 *   3  dải vàng "Đã tới giờ đổi sang…" khi còn giỏ dở   4  Cài đặt riêng › Hộ kinh doanh   5  Đối soát ngày: khay chờ đếm
 *   6  bill bật dòng hộ (tờ khách)                  7  huỷ đơn hộ khác: ô PIN ghi rõ hộ
 * Vừa chụp vừa ĐO: bề rộng trang không tràn ngang; màn Bán hàng 390 không cuộn dọc.
 * Chạy ở GỐC kho:  node viec/DONVI-1b/chup.js     (cần dựng client/dist trước). Ảnh lưu viec/DONVI-1b/anh/. Khuôn: viec/KHOA-KH-1/chup.js.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const MAY_CHU = path.join(GOC, 'server');
const ANH = path.join(__dirname, 'anh');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_donvi1b_'));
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
  await doiSang(2);
  const donHo2 = await ban(1);
  await doiSang(1);

  const maNgan = (d) => String(d.invoice_number || d.code).match(/HD\d+/)?.[0] || String(d.invoice_number || d.code);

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
    const chup = async (ten, ca = false) => {
      const f = path.join(ANH, `${ten}_${rong}.png`);
      await trang.waitForTimeout(500);
      const d = await trang.evaluate(() => ({ ngang: document.scrollingElement.scrollWidth - innerWidth, doc: document.scrollingElement.scrollHeight - innerHeight }));
      await trang.screenshot({ path: f, fullPage: ca });
      ds.push(`${path.relative(GOC, f)}  · tràn ngang ${d.ngang}px · dài hơn màn ${d.doc}px`);
    };
    const banHang = async (soMon = 2) => {
      await trang.goto(goc + '/');
      await trang.locator('.dai-ho').waitFor();
      for (let i = 0; i < soMon; i++) {
        await trang.locator('button.bh-mon:enabled').nth(i).click();
        const nut = trang.locator('.bh-khung').getByRole('button', { name: /^Thêm vào giỏ/ });
        await trang.waitForTimeout(200);
        if (await nut.count()) await nut.click();
      }
    };
    await doiSang(1);
    await banHang(); await chup('1_ban_hang_tu_quy_duong');
    await doiSang(2);
    await banHang(); await chup('2_ban_hang_sami_thien_thanh');
    for (const [ma, ten] of [['hong_pastel', '2b_ban_hang_sami_hong'], ['xanh_ngoc', '2c_ban_hang_sami_xanh_ngoc']]) {
      await goi('PUT', '/ho/tuy-chinh', { ho: 2, tong: ma, pin: PIN });
      await banHang(); await chup(ten);
    }
    await goi('PUT', '/ho/tuy-chinh', { ho: 2, tong: 'xanh_thien_thanh', pin: PIN });

    // chờ đổi: hộ đang bán là 1, lịch (đổi tay cũ) muốn hộ 2, giỏ đang có món, đã chờ 16 phút
    await doiSang(1);
    await banHang(2);
    const luc = getNow();
    const tay = (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'ho_doi_tay'")).value;
    await datCaiDat('ho_doi_tay', JSON.stringify({ ...JSON.parse(tay), ho: 2 }));
    nhip.dangCho(2, luc, Date.now() - 16 * 60000);
    await trang.evaluate(() => {});   // nhịp kế (giỏ đang có món) mang dải về
    await trang.locator('.dai-cho-doi').waitFor({ timeout: 40000 });
    await chup('3_dai_cho_doi');
    await datCaiDat('ho_doi_tay', tay);
    nhip.thoiCho();

    await trang.goto(goc + '/settings?the=pin');
    await trang.getByRole('button', { name: 'Vào Cài đặt riêng' }).click();
    for (const so of PIN) await trang.keyboard.type(so);
    const nut = trang.getByRole('button', { name: /^(Xong|Đồng ý|Xác nhận|OK)/ });
    if (await nut.count()) await nut.first().click();
    await trang.getByText('Tông màu').first().waitFor();
    await trang.getByRole('button', { name: 'Xem', exact: true }).last().click();
    await trang.waitForTimeout(500);
    await trang.addStyleTag({ content: '.bottom-nav { display: none !important; }' });
    const the = trang.locator('.card', { hasText: 'Tông màu' }).last();
    await the.screenshot({ path: path.join(ANH, `4_ho_kinh_doanh_${rong}.png`) });
    ds.push(`viec/DONVI-1b/anh/4_ho_kinh_doanh_${rong}.png`);

    await trang.goto(goc + '/reports?tab=doisoat');
    await trang.getByRole('button', { name: /Đối soát|Chạy|Xem/ }).last().click().catch(() => {});
    await trang.locator('[data-khay]').first().waitFor();
    await trang.addStyleTag({ content: '.bottom-nav { display: none !important; }' });   // ảnh dài cả trang: thanh đáy cố định đè lên nội dung
    await chup('5_doi_soat_ket', true);

    // huỷ đơn hộ 2 khi đang bán hộ 1 → ô PIN ghi rõ hộ
    await trang.goto(goc + '/orders');
    await trang.getByText(maNgan(donHo2)).filter({ visible: true }).first().click();
    await trang.getByRole('button', { name: 'Huỷ đơn' }).click();
    await trang.getByRole('button', { name: 'Bấm nhầm' }).or(trang.getByRole('button', { name: 'Khách đổi ý' })).first().click();
    await trang.getByRole('button', { name: 'Huỷ đơn', exact: true }).last().click();
    await trang.getByText(/gõ PIN chủ quán để huỷ đơn/).waitFor();
    await chup('7_huy_don_ho_khac');
    await ngu.close();
  }
  // 6: tờ khách THẬT (dungHoaDon + HoaDonTo của client) với câu trả lời thật của GET /hoa-don/:id — in lại bill hộ 2 trong lúc quầy đang bán hộ 1
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const bo = await esbuild.build({ stdin: { contents: "import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; import { HoaDonTo } from './components/InvoicePreview.jsx'; import { dungHoaDon } from './utils/hoaDon.js'; export const ve = (hd) => renderToStaticMarkup(createElement(HoaDonTo, { to: dungHoaDon(hd, {}, { lien: 'khach' }), size: '80mm' }));",
    resolveDir: path.join(GOC, 'client', 'src'), loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', define: { 'import.meta.env': '{}' }, loader: { '.png': 'dataurl', '.css': 'empty' } });
  const m = { exports: {} };
  new Function('module', 'exports', 'require', bo.outputFiles[0].text)(m, m.exports, require);
  const to = await trinh.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await to.setContent(`<body style="margin:0;padding:12px;background:#ddd"><div id="to" style="width:302px;background:#fff;padding:8px">${m.exports.ve((await goi('GET', '/hoa-don/' + donHo2.id)).hoa_don)}</div></body>`);
  await to.locator('#to').screenshot({ path: path.join(ANH, '6_bill_dong_ho_sami.png') });
  ds.push('viec/DONVI-1b/anh/6_bill_dong_ho_sami.png');
  await trinh.close();
  console.log = logGoc;
  console.log(`đơn hộ 1: ${donHo1.id} · đơn hộ 2: ${donHo2.id}\n` + ds.join('\n'));
  may.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(0);
})().catch((e) => { process.stderr.write('sập: ' + e.message + '\n'); try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* */ } process.exit(2); });
