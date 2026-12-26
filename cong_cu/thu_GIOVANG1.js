#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 *  THỬ GIOVANG-1 — Giờ vàng mức TỪNG MÓN (% hoặc giá còn lại), MỘT hàm giá cho quầy · App · đơn App, App hiện giá TRƯỚC giờ (uu_dai_gv_sap)
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_GIOVANG1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/GIOVANG-1/dot_bien.py); client/src và HOP_DONG đọc từ <may-chu>/../.
 *  Khuôn thu_GIAMDOT1.js: database.js thật + libsql thật trên kho TẠM, SX giả, giờ giả. Số tính TAY ghi trong tên ca (KHUON_LOI 11.11).
 *  Món: A 30.000 (topping T) · B 30.000 (cỡ Lớn 35.000) · C 27.000 · D 20.000 (không Giờ vàng) · topping T 7.000 (bán riêng 5.000).
 *  Hạng Vàng 10 %. Ngày thử 2027-04-05. Kế hoạch đã duyệt: viec/GIOVANG-1/ke_hoach.md + phieu.md "Chat duyệt kế hoạch" (Q1–Q4).
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHO_GOC = path.join(MAY_CHU, '..');
const CLIENT = path.join(KHO_GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giovang1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_giovang1_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_giovang1_kh_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (f) => { try { return await f(); } catch (e) { return { loi: e.message }; } };
const J = (x) => JSON.stringify(x);

const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  const lech = ms - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const NGAY = '2027-04-05', NGAY_SAU = '2027-04-06';
const mocVN = (ngay, gio) => DateGoc.parse(`${ngay}T${gio}+07:00`);
const luc = (gio, ngay = NGAY) => datGio(mocVN(ngay, gio.length === 5 ? gio + ':00' : gio));

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  // Soát v1 lỗi 1: móc SAU lần kiểm PIN của taoPhien (đặt TRƯỚC khi giuCho.js nạp — nó lấy kiemPin lúc nạp) — đổi đồng hồ đúng giữa "tính giá phiên"
  // và "ghi tao_luc", tất định, không đua giờ thật (C30d).
  const pinKhach = require(path.join(MAY_CHU, 'utils', 'pinKhach.js'));
  const kiemPinGoc = pinKhach.kiemPin;
  let sauPin = null;
  pinKhach.kiemPin = async (...a) => { const kq = await kiemPinGoc(...a); if (sauPin) { luc(sauPin); sauPin = null; } return kq; };
  // Soát v2 lỗi 4: móc docDotNgay (DIEM-HESO-3: tên mới của câu đọc đợt — orders.js lấy lúc nạp — đặt TRƯỚC) — nó chạy TRONG taoDon, giữa lúc taoPhien đọc `now` và lúc readFlashState đọc
  // giờ → đổi đồng hồ ở đây thì chỉ `taoLuc: now` giữ được giá theo mốc phiên (C30f), tất định.
  const dotGiam = require(path.join(MAY_CHU, 'utils', 'dotGiam.js'));
  const docDotGoc = dotGiam.docDotNgay;
  let trongDot = null, mocDaChay = 0;   // DIEM-HESO-3: đếm lần móc đổi giờ — C30f đòi > 0 (đổi tên hàm đọc đợt mà quên móc → đỏ, không xanh suông)
  dotGiam.docDotNgay = async (...a) => { if (trongDot) { luc(trongDot); trongDot = null; mocDaChay += 1; } return docDotGoc(...a); };
  // Soát v2 lỗi 1: cổng QR giả (payOS là cổng mặc định — congQr đọc CONG.payos lúc gọi): ghi lại hetGiay gửi cổng, không gọi mạng (C30g).
  const payos = require(path.join(MAY_CHU, 'utils', 'payos.js'));
  const qrGui = [];
  payos.daCauHinh = () => true;
  payos.taoQr = async (a) => { qrGui.push(a); return { qr: 'QR_GIA', checkout_url: 'https://gia/' + a.id }; };
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'settings', 'flash', 'products']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'index.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const donApp = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
  const manKhach = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
  const luatGV = require(path.join(MAY_CHU, 'thong_bao', 'luat', 'gioVang.js'));
  const { tienDaTraTheoDong } = require(path.join(MAY_CHU, 'utils', 'tienDaTra.js'));
  noiLai();

  const mot = async (sql, a = []) => { try { return await db.queryOne(sql, a); } catch (e) { return { loi: e.message }; } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  const docCaiDat = async (key) => (await mot('SELECT value FROM pos_settings WHERE key = ?', [key]))?.value ?? null;
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0'], ['quang_cao_gio_vang', '1']]) await datCaiDat(key, v);

  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' });
  const the = { chu: ky(chu.id) };
  const goi = async (method, url, body, ai = 'chu') => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(ai ? { Authorization: 'Bearer ' + the[ai] } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;

  // ── Món, cỡ, topping, hạng ──
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 5');
  const [A, B, C, T, D] = sp;
  await db.run('UPDATE pos_products SET price = 30000, is_special_group = 0, topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await db.run('UPDATE pos_products SET price = 30000, is_special_group = 0 WHERE id = ?', [B.id]);
  await db.run('UPDATE pos_products SET price = 27000, is_special_group = 0 WHERE id = ?', [C.id]);
  await db.run("UPDATE pos_products SET price = 7000, gia_ban_rieng = 5000, la_topping = 1, category = 'topping', is_special_group = 0 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET price = 20000, is_special_group = 0 WHERE id = ?', [D.id]);
  await db.run("INSERT OR IGNORE INTO pos_co_ly (ma, ten, ten_ngan, he_so_mac_dinh, thu_tu, hien, tao_luc) VALUES ('lon', 'Lớn', 'L', 1.4, 2, 1, ?)", [getNow()]);
  await db.run("UPDATE pos_co_ly SET hien = 1 WHERE ma = 'lon'");
  await db.run("INSERT OR REPLACE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 35000, 1.4)", [B.id]);
  const uid = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
  const dong = (p, sl = 1, them = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...them });
  const VANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Vàng thử', 100000, 10, 10, 97, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  let soSdt = 0;
  const khachMoi = async (vang) => {
    const s = '0938' + String(620000 + (++soSdt));
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [s, 'Khách GV ' + soSdt]);
    if (vang) {
      await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
        VALUES (?, ?, 'Vàng thử', 100000, NULL, '2027-01-01T00:00:00', '2099-12-31T23:59:59')`, [s, VANG]);
    }
    return s;
  };

  // Cấu hình Giờ vàng ghi thẳng DB (đường lưu thật thử ở mục A). mg = null → KHÔNG có khoá flash_mon_gia (dữ liệu cũ).
  const cauGV = async ({ bat = true, tu = '19:00', den = '21:00', pt = 0, ds = [], mg = null } = {}) => {
    for (const [key, v] of [['flash_enabled', bat ? 'true' : 'false'], ['flash_start', tu], ['flash_end', den], ['flash_percent', pt],
      ['flash_product_keys', J(ds.map(uid))]]) await datCaiDat(key, v);
    if (mg == null) await db.run("DELETE FROM pos_settings WHERE key = 'flash_mon_gia'");
    else await datCaiDat('flash_mon_gia', J(Object.fromEntries(mg.map(([p, m]) => [uid(p), m]))));
  };
  const tinh = (body) => goi('POST', '/api/pos/orders/tinh-thu', body);
  const ban = async (body) => {
    const t = await tinh(body);
    return goi('POST', '/api/pos/orders', { ...body, payment_method: 'cash', cash_amount: t.total, cash_received: t.total });
  };
  const menu = async () => {
    const m = await goi('GET', '/api/kh/menu', null, null);
    return (p) => (m.data || []).find((x) => x.ma === uid(p) && x.nhom !== 'topping') || null;
  };
  const tatDot = () => thu(() => db.run('UPDATE pos_dot_giam SET bat = 0'));
  const taoDot = (ds) => goi('POST', '/api/pos/flash/dot', { ten: 'Thử GV', tu_ngay: NGAY, den_ngay: NGAY, kenh: 'ca_hai', bat: true,
    mon: ds.map(([p, pt]) => ({ product_id: p.id, pt, cong_hang: true })) });
  const CHUAN = [[A, { pt: 20 }], [B, { gia: 25000 }], [T, { pt: 20 }]];   // cấu hình chuẩn mục B
  // VẼ THẬT một thành phần giao diện (esbuild + renderToStaticMarkup — khuôn thu_KHODONVI1.js T13j) → chữ, thẻ thay bằng '|'. Màn nạp utils/api.js
  // (đọc localStorage / window lúc nạp) → giả tạm trong lúc vẽ, gỡ ngay sau.
  const veJsx = (tep, ten, p) => {
    const cu = { localStorage: global.localStorage, window: global.window };
    global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    global.window = { crypto: require('crypto').webcrypto, localStorage: global.localStorage, location: { href: '' }, addEventListener: () => {} };
    try {
      const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
      const kq = esbuild.buildSync({
        stdin: { contents: `import * as M from ${J(path.join(CLIENT, ...tep))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(M[${J(ten)}], p));`,
          resolveDir: path.join(GOC, 'client'), loader: 'js' },
        bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
        define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent' });
      const mo = { exports: {} };
      new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
      return mo.exports.ve(p).replace(/<[^>]+>/g, '|');
    } catch (e) { return 'LỖI ' + e.message.slice(0, 120); } finally { Object.assign(global, cu); }
  };

  try {
    muc('[A] NT1 — Cài đặt: lưu mức từng món, kiểm lúc lưu, dữ liệu cũ, nút "Áp cùng một %"');
    {
      luc('19:30');
      await cauGV({ ds: [A, B], pt: 20 });
      const luu = (mg) => goi('PUT', '/api/pos/settings', { settings: { flash_mon_gia: mg } });
      const c1 = await luu(J({ [uid(A)]: { pt: 20 }, [uid(B)]: { gia: 25000 } }));
      const f1 = (await goi('GET', '/api/pos/flash')).data || {};
      k('C1 lưu A 20 % · B giá còn lại 25.000 → 200; GET /flash mon_gia A pt 20, B gia 25.000 tru 5.000 (30.000 − 25.000), co_giam true',
        c1.status === 200 && f1.mon_gia?.[uid(A)]?.pt === 20 && f1.mon_gia?.[uid(B)]?.gia === 25000 && f1.mon_gia?.[uid(B)]?.tru === 5000 && f1.co_giam === true,
        `${moTa(c1)} · ${J(f1.mon_gia)} · ${f1.co_giam}`);
      // Soát v1 lỗi 4: giá gốc CHỈ đọc khi Giờ vàng bật — tắt → B goc / tru null, co_giam false; bật lại → goc 30.000 (đối chứng cùng ca).
      await datCaiDat('flash_enabled', 'false');
      const f1t = (await goi('GET', '/api/pos/flash')).data || {};
      await datCaiDat('flash_enabled', 'true');
      const f1b = (await goi('GET', '/api/pos/flash')).data || {};
      k('C1b Giờ vàng TẮT → B { gia 25.000, goc null, tru null }, co_giam false; BẬT lại → B goc 30.000',
        f1t.mon_gia?.[uid(B)]?.gia === 25000 && f1t.mon_gia?.[uid(B)]?.goc === null && f1t.mon_gia?.[uid(B)]?.tru === null && f1t.co_giam === false
        && f1b.mon_gia?.[uid(B)]?.goc === 30000 && f1b.co_giam === true, `${J(f1t.mon_gia)} ${f1t.co_giam} · ${J(f1b.mon_gia)} ${f1b.co_giam}`);
      // Soát v1 nghi ngờ: bản ĐÃ TẮT cùng khoá với B (id lớn hơn, giá 50.000) không được đè giá gốc của bản đang bán.
      await db.run("INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id) VALUES ('GV1-TAT-B', 'B cũ đã tắt', ?, 50000, 0, ?, ?)",
        [B.category, B.sx_product_type, B.sx_product_id]);
      const f1c = (await goi('GET', '/api/pos/flash')).data || {};
      await db.run("DELETE FROM pos_products WHERE code = 'GV1-TAT-B'");
      k('C1c món cùng khoá: bản đang bán 30.000 + bản đã tắt 50.000 (id sau) → B goc 30.000, tru 5.000', f1c.mon_gia?.[uid(B)]?.goc === 30000
        && f1c.mon_gia?.[uid(B)]?.tru === 5000, J(f1c.mon_gia?.[uid(B)]));
      const truoc = await docCaiDat('flash_mon_gia');
      const sai = [['pt 0', { pt: 0 }], ['pt 91', { pt: 91 }], ['pt 1,5', { pt: 1.5 }], ['pt "20" chuỗi', { pt: '20' }], ['gia 0', { gia: 0 }],
        ['gia −1', { gia: -1 }], ['gia 1,5', { gia: 1.5 }], ['cả pt lẫn gia', { pt: 20, gia: 25000 }], ['mục rỗng', {}], ['mục là số', 20]];
      for (const [ten, m] of sai) {
        const r = await luu(J({ [uid(A)]: m }));
        k(`C2 ${ten} → 400 CAI_DAT_KHONG_HOP_LE, khoá cũ còn nguyên`, r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE'
          && (await docCaiDat('flash_mon_gia')) === truoc, moTa(r));
      }
      for (const [ten, v] of [['mảng', '[]'], ['không phải JSON', '{abc'], ['khoá không dạng a_b', J({ abc: { pt: 20 } })], ['số', '20']]) {
        const r = await luu(v);
        k(`C2b ${ten} → 400 CAI_DAT_KHONG_HOP_LE`, r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE' && (await docCaiDat('flash_mon_gia')) === truoc, moTa(r));
      }
      // Soát v3 lỗi 2: vế `typeof … !== 'string'` của cổng lưu — MẢNG THẬT một phần tử (String() của nó là JSON đúng) vẫn phải bị chặn.
      const rMang = await luu([J({ [uid(A)]: { pt: 20 } })]);
      k('C2d gửi MẢNG thật [chuỗi JSON đúng] → 400 CAI_DAT_KHONG_HOP_LE, khoá cũ còn nguyên', rMang.status === 400 && rMang.code === 'CAI_DAT_KHONG_HOP_LE'
        && (await docCaiDat('flash_mon_gia')) === truoc, moTa(rMang));
      // Soát v1 lỗi 3: trần MUC_TOI_DA — ngay dưới (500 mục) qua, ngay trên (501) chặn.
      const nhieu = (n) => J(Object.fromEntries(Array.from({ length: n }, (_, i) => [`x_${i}`, { pt: 10 }])));
      const r500 = await luu(nhieu(500)), r501 = await luu(nhieu(501));
      k('C2c trần mục: 500 mục → 200; 501 mục → 400 CAI_DAT_KHONG_HOP_LE', r500.status === 200 && r501.status === 400 && r501.code === 'CAI_DAT_KHONG_HOP_LE',
        `${moTa(r500)} · ${moTa(r501)}`);
      const r1 = await luu(J({ [uid(A)]: { pt: 1 } })), r90 = await luu(J({ [uid(A)]: { pt: 90 } })), rg1 = await luu(J({ [uid(A)]: { gia: 1 } }));
      k('C3 ngay trên / dưới ngưỡng: pt 1 · pt 90 · gia 1 → 200', [r1, r90, rg1].every((r) => r.status === 200), [r1, r90, rg1].map(moTa).join(' · '));
      const k5 = await goi('PUT', '/api/pos/settings', { settings: { flash_enabled: 'true', flash_start: '19:00', flash_end: '21:00', flash_percent: '20',
        flash_product_keys: J([uid(A)]), store_slogan: 'thử GV' } });
      k('C3b K5: lưu kiểu cũ (5 khoá, không flash_mon_gia) kèm khoá Cài đặt khác → 200', k5.status === 200, moTa(k5));

      await cauGV({ ds: [A, C], pt: 20 });
      const f4 = (await goi('GET', '/api/pos/flash')).data || {};
      const c4 = await tinh({ items: [dong(A), dong(C)] });
      k('C4 dữ liệu cũ (không flash_mon_gia, 20 %): A, C mang pt 20; đơn A+C = 24.000 + 21.600 = 45.600, giảm 11.400 (y công thức cũ)',
        f4.mon_gia?.[uid(A)]?.pt === 20 && f4.mon_gia?.[uid(C)]?.pt === 20 && c4.total === 45600 && c4.flash_discount === 11400,
        `${J(f4.mon_gia)} · ${c4.total} ${c4.flash_discount}`);
      const m4 = await menu();
      const g4 = await goi('GET', '/api/kh/gio-vang', null, null);
      k('C4b dữ liệu cũ ở App: /menu A uu_dai 24.000; /gio-vang phan_tram 20, gia_mon A {20, 24.000} · C {20, 21.600}', m4(A)?.uu_dai?.gia === 24000
        && g4.phan_tram === 20 && J(g4.gia_mon) === J([{ ma: uid(A), pt: 20, gia: 24000 }, { ma: uid(C), pt: 20, gia: 21600 }]),
        `${J(m4(A)?.uu_dai)} · ${g4.phan_tram} · ${J(g4.gia_mon)}`);

      const gt = await thu(() => import(pathToFileURL(path.join(CLIENT, 'pages', 'CaiDat', 'gioVangTinh.js')).href));
      const st = gt.docCauHinh ? gt.docCauHinh({ enabled: true, start: '19:00', end: '21:00', percent: 20, product_keys: [uid(A), uid(T)],
        mon_gia: { [uid(T)]: { gia: 3000, tru: 4000 } } }) : null;
      const ap = st && gt.apPtChung ? gt.apPtChung(st, '15') : null;
      const tich = ap && gt.tichMon ? gt.tichMon(ap, uid(C)) : null;
      const than = tich && gt.thanLuu ? gt.thanLuu(tich) : null;
      k('C5 màn Cài đặt (gioVangTinh.js): đọc cũ → A % chung 20, topping T giá còn lại 3.000; "Áp cho các món đã chọn" 15 → A, T pt 15; tích C mang % chung 15; '
        + 'thân lưu đúng 6 khoá', st?.chon?.[uid(A)]?.kieu === 'pt' && st?.chon?.[uid(A)]?.so === '20' && st?.chon?.[uid(T)]?.kieu === 'gia'
        && st?.chon?.[uid(T)]?.so === '3000' && ap?.chon?.[uid(A)]?.so === '15' && ap?.chon?.[uid(T)]?.kieu === 'pt' && ap?.chon?.[uid(T)]?.so === '15'
        && tich?.chon?.[uid(C)]?.so === '15' && J(Object.keys(than?.settings || {}).sort()) === J(['flash_enabled', 'flash_end', 'flash_mon_gia', 'flash_percent',
          'flash_product_keys', 'flash_start'])
        && J(JSON.parse(than?.settings?.flash_mon_gia || '{}')) === J({ [uid(A)]: { pt: 15 }, [uid(T)]: { pt: 15 }, [uid(C)]: { pt: 15 } }),
      `${J(st)} · ${J(than)}`.slice(0, 300));
      const sai5 = st && gt.thanLuu ? gt.thanLuu({ ...st, chon: { ...st.chon, [uid(A)]: { kieu: 'pt', so: '91' } } }) : null;
      k('C5b thân lưu có % 91 → báo lỗi, không có settings', !!sai5?.loi && !sai5?.settings, J(sai5));
      // Soát v3 lỗi 1: VẼ THẬT phần vẽ của thẻ Cài đặt › Giờ vàng (BangGioVang trong GioVang.jsx): A "giá còn lại" 30.000 = giá bán → chữ đỏ
      // "không thấp hơn giá bán"; B 20 % → 24.000; sau "Áp cho các món đã chọn" 50 → A 15.000, hết chữ đỏ; có nút Áp (SSR không bấm được — bấm là phép tính apPtChung, ca C5).
      const monGV = [{ unique_id: uid(A), name: 'Món A', price: 30000 }, { unique_id: uid(B), name: 'Món B', price: 30000 }];
      const stGV = { enabled: true, start: '19:00', end: '21:00', ptChung: '20', chon: { [uid(A)]: { kieu: 'gia', so: '30000' }, [uid(B)]: { kieu: 'pt', so: '20' } } };
      const pGV = (s) => ({ st: s, setSt: () => {}, mon: monGV, trangThai: { dang: false, gio: '' }, loi: '', dangLuu: false, luu: () => {} });
      const v1 = veJsx(['pages', 'CaiDat', 'GioVang.jsx'], 'BangGioVang', pGV(stGV));
      const v2 = gt.apPtChung ? veJsx(['pages', 'CaiDat', 'GioVang.jsx'], 'BangGioVang', pGV(gt.apPtChung(stGV, '50'))) : '';
      k('C5c thẻ Giờ vàng vẽ thật: A giá còn lại = giá bán → "không thấp hơn giá bán 30.000đ"; B → 24.000đ; Áp 50 % → A, B 15.000đ, hết chữ đỏ; có nút Áp',
        v1.includes('|không thấp hơn giá bán 30.000đ|') && v1.includes('|24.000đ|') && v1.includes('|Áp cho các món đã chọn|')
        && !v2.includes('không thấp hơn giá bán') && (v2.match(/\|15\.000đ\|/g) || []).length === 2 && v1.includes('· 2 món'),
        `${v1.slice(-300)} · ${v2.slice(-200)}`);
    }

    muc('[B] NT2 — giá Giờ vàng từng món / cỡ: quầy, App, đơn App; không cộng hạng; trùng đợt lấy giá thấp hơn; không tin số gửi');
    {
      luc('19:30');
      await cauGV({ ds: [A, B, T], mg: CHUAN });
      const c6 = await tinh({ items: [dong(A)] });
      const b6 = await ban({ items: [dong(A)] });
      const d6 = b6.order?.id ? await mot('SELECT total, flash_discount FROM pos_orders WHERE id = ?', [b6.order.id]) : null;
      const i6 = b6.order?.id ? await mot('SELECT flash_unit_price FROM pos_order_items WHERE order_id = ?', [b6.order.id]) : null;
      k('C6 quầy A 30.000 − 20 % = 24.000: tinh-thu + POST /orders (giảm 6.000, flash_unit_price 24.000)', c6.total === 24000 && c6.flash_discount === 6000
        && c6.items?.[0]?.flash_unit_price === 24000 && d6?.total === 24000 && Number(d6?.flash_discount) === 6000 && Number(i6?.flash_unit_price) === 24000,
      `${c6.total} ${c6.flash_discount} · ${J(d6)} · ${J(i6)} · ${moTa(b6)}`);
      const c7 = await tinh({ items: [dong(B)] }), c7l = await tinh({ items: [dong(B, 1, { co: 'lon' })] });
      k('C7 B giá còn lại 25.000: Thường 25.000; cỡ Lớn 35.000 → 30.000 (giữ chênh 5.000)', c7.total === 25000 && c7l.total === 30000, `${c7.total} ${c7l.total}`);
      const vg = await khachMoi(true);
      const c8 = await tinh({ customer_phone: vg, items: [dong(A)] });
      k('C8 khách hạng Vàng mua A trong Giờ vàng → 24.000, không trừ thêm hạng', c8.total === 24000 && c8.tier_discount === 0, `${c8.total} ${c8.tier_discount}`);
      await tatDot();
      await cauGV({ ds: [A, B, T], mg: [[A, { pt: 20 }], [B, { gia: 28000 }]] });
      const dt = await taoDot([[A, 15], [B, 15]]);
      const c9 = await tinh({ items: [dong(A)] }), c9b = await tinh({ items: [dong(B)] });
      k('C9 trùng đợt 15 %: A GV 24.000 < đợt 25.500 → 24.000; B GV 28.000 > đợt 25.500 → 25.500, không dính Giờ vàng', dt.status === 200
        && c9.total === 24000 && c9.flash_discount === 6000 && c9b.total === 25500 && c9b.flash_discount === 0 && c9b.giam_dot === 4500,
      `${moTa(dt)} · ${c9.total} ${c9.flash_discount} · ${c9b.total} ${c9b.flash_discount} ${c9b.giam_dot}`);
      await tatDot();
      await cauGV({ ds: [A, B, T], mg: CHUAN });
      const c10 = await tinh({ items: [dong(A, 1, { topping: [{ product_id: T.id, so_phan: 1 }] }), dong(B)] });
      k('C10 đơn trộn A (20 %) + topping T trong ly (20 % → 5.600) + B (giá còn lại): giảm = 6.000 + 1.400 + 5.000 = 12.400, tổng 54.600',
        c10.flash_discount === 12400 && c10.total === 54600, `${c10.flash_discount} ${c10.total}`);
      await cauGV({ ds: [C], mg: [[C, { pt: 13 }]] });
      await db.run('UPDATE pos_products SET price = 27010 WHERE id = ?', [C.id]);
      const c10b = await tinh({ items: [dong(C, 3)] });
      await db.run('UPDATE pos_products SET price = 27000 WHERE id = ?', [C.id]);
      k('C10b Q2 giá lẻ: C 27.010 × 3, 13 % → mỗi ly 23.499 (giảm 3.511) → giảm THEO DÒNG 10.533 (công thức gộp cũ ra 10.534), tổng 70.497',
        c10b.flash_discount === 10533 && c10b.total === 70497, `${c10b.flash_discount} ${c10b.total}`);

      await cauGV({ ds: [A, B, T], mg: CHUAN });
      const m11 = await menu();
      const khApp = await khachMoi(false);
      const kA = { id: (await mot('SELECT id FROM pos_customers WHERE phone = ?', [khApp]))?.id, phone: khApp };
      const bLon = (m11(B)?.co || []).find((c) => c.ma === 'lon');
      const bg = await thu(() => donApp.baoGiaKhach(kA, { cach_nhan: 'tai_quan', mon: [{ ma: uid(A), so_luong: 1 }] }));
      k('C11 App: /menu A uu_dai 24.000 (20 %); B uu_dai 25.000; B cỡ Lớn co.uu_dai 30.000; báo giá App A = 24.000', m11(A)?.uu_dai?.gia === 24000
        && m11(A)?.uu_dai?.pt === 20 && m11(B)?.uu_dai?.gia === 25000 && bLon?.uu_dai?.gia === 30000 && bg.body?.tong === 24000,
      `${J(m11(A)?.uu_dai)} · ${J(m11(B)?.uu_dai)} · ${J(bLon?.uu_dai)} · ${J(bg.body?.tong ?? bg)}`);
      const pA = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [dong(A)] } }, 'app_kh', { kenh: 'APP' }));
      let o11 = null;
      if (pA.body?.phien?.id) {
        await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tao_luc) VALUES (?, ?, 'k', 'b', '{}', ?, ?)`,
          ['GV1APP' + DateGoc.now(), '0938000001', pA.body.phien.id, getNow()]);
        const cA = await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [pA.body.phien.id]), 'tien_mat',
          { khachDua: 24000, nguoi: 'app_kh' }));
        o11 = cA.body?.order?.id ? await mot('SELECT total, flash_discount FROM pos_orders WHERE id = ?', [cA.body.order.id]) : { cA };
      }
      k('C11b đơn App THẬT (phiên kênh App → chốt): A → đơn 24.000, giảm Giờ vàng 6.000', pA.body?.phien?.tong === 24000 && o11?.total === 24000
        && Number(o11?.flash_discount) === 6000, `${J(pA.body?.phien?.tong ?? pA)} · ${J(o11)}`.slice(0, 300));
      const c12 = await tinh({ items: [dong(A, 1, { unit_price: 1, flash_unit_price: 1 })] });
      const bg12 = await thu(() => donApp.baoGiaKhach(kA, { cach_nhan: 'tai_quan', mon: [{ ma: uid(A), so_luong: 1, don_gia: 1 }] }));
      k('C12 quầy gửi unit_price 1 / App gửi don_gia 1 → máy chủ tự tính 24.000', c12.total === 24000 && bg12.body?.tong === 24000,
        `${c12.total} · ${J(bg12.body?.tong ?? bg12.body ?? bg12)}`.slice(0, 200));
      await cauGV({ ds: [A, B], mg: [[A, { pt: 20 }], [B, { gia: 30000 }]] });
      const c13 = await tinh({ customer_phone: vg, items: [dong(B)] });
      k('C13 B giá còn lại 30.000 = giá bán → không giảm, đơn không dính Giờ vàng: khách Vàng được hạng 10 % → 27.000', c13.flash_discount === 0
        && c13.tier_discount === 3000 && c13.total === 27000, `${c13.flash_discount} ${c13.tier_discount} ${c13.total}`);
      // Luật an toàn cho CẢ "đang chạy" (co_giam): chỉ còn mức không giảm thật → App / màn khách coi như Giờ vàng không chạy (một vị từ dungDuoc).
      await cauGV({ ds: [B], mg: [[B, { gia: 30000 }]] });
      const g13b = await goi('GET', '/api/kh/gio-vang', null, null), nd13b = await thu(() => manKhach.noiDung());
      k('C13b chỉ còn B giá còn lại = giá bán → /gio-vang dang_chay false, phan_tram 0, gia_mon []; màn khách dang_chay false',
        g13b.dang_chay === false && g13b.phan_tram === 0 && J(g13b.gia_mon) === '[]' && nd13b.flash?.dang_chay === false, `${J(g13b)} · ${J(nd13b.flash)}`.slice(0, 200));
      // Giá rất nhỏ: D 40 đ giảm 1 % → làm tròn vẫn 40 đ (KHÔNG thấp hơn) → không giảm, không liệt kê (ngay trên ngưỡng: A 20 % vẫn có).
      await db.run('UPDATE pos_products SET price = 40 WHERE id = ?', [D.id]);
      await cauGV({ ds: [A, D], mg: [[A, { pt: 20 }], [D, { pt: 1 }]] });
      const g13c = await goi('GET', '/api/kh/gio-vang', null, null), m13c = (await menu())(D), c13c = await tinh({ items: [dong(D)] });
      await db.run('UPDATE pos_products SET price = 20000 WHERE id = ?', [D.id]);
      k('C13c D 40 đ giảm 1 % (làm tròn vẫn 40 đ) → không giảm: gia_mon chỉ có A; /menu D uu_dai null; quầy D 40, giảm 0',
        J((g13c.gia_mon || []).map((x) => x.ma)) === J([uid(A)]) && m13c?.uu_dai === null && c13c.total === 40 && c13c.flash_discount === 0,
        `${J(g13c.gia_mon)} · ${J(m13c?.uu_dai)} · ${c13c.total} ${c13c.flash_discount}`.slice(0, 200));
      await cauGV({ ds: [A, T], mg: [[A, { pt: 20 }], [T, { gia: 1000 }]] });
      const c14 = await tinh({ items: [dong(T)] }), c14b = await tinh({ items: [dong(A, 1, { topping: [{ product_id: T.id, so_phan: 1 }] })] });
      k('C14 topping T giá còn lại 1.000 (bớt 6.000): bán riêng 5.000 − 6.000 ≤ 0 → không giảm (5.000); trong ly 7.000 → 1.000 (A 24.000 + 1.000 = 25.000)',
        c14.flash_discount === 0 && c14.total === 5000 && c14b.total === 25000 && c14b.flash_discount === 12000, `${c14.flash_discount} ${c14.total} · ${c14b.total} ${c14b.flash_discount}`);

      await cauGV({ ds: [A, B, T], mg: CHUAN });
      const fQ = (await goi('GET', '/api/pos/flash')).data;
      const tq = await thu(() => import(pathToFileURL(path.join(CLIENT, 'pages', 'BanHang', 'tinh.js')).href));
      const xem = (gio) => (tq.tinhGio ? tq.tinhGio(gio, { flash: fQ, hang: null }).tong : null);
      const qA = xem([{ ...dong(A), unit_price: 30000 }]);
      const qL = xem([{ ...dong(B), unit_price: 35000, co: 'lon' }]);
      const qM = xem([{ ...dong(A), unit_price: 30000, topping: [{ product_id: T.id, sx_product_type: T.sx_product_type, sx_product_id: T.sx_product_id,
        unit_price: 7000, so_phan: 1 }] }, { ...dong(B), unit_price: 30000 }]);
      k('C15 quầy xem trước (tinh.js, mức từ GET /flash) khớp máy chủ: A 24.000 · B Lớn 30.000 · A+T+B 54.600', qA === 24000 && qL === 30000 && qM === 54600,
        `${qA} ${qL} ${qM}`);
      // Dạng /flash cũ (không mon_gia) — bài cũ thu_BH1.js D11 / D12 khoá tinhGio với dạng này; giữ nhánh (soát v2 lỗi 5 KHÔNG áp, xem trang_thai).
      const tqCu = tq.tinhGio ? tq.tinhGio([{ ...dong(A), unit_price: 30000 }], { flash: { is_flash_now: true, percent: 20, product_keys: [uid(A)] } }).tong : null;
      k('C15b quầy xem trước, dạng /flash cũ (không mon_gia) → % chung như cũ: 24.000', tqCu === 24000, J(tqCu));

      await cauGV({ ds: [A, B, C], pt: 20, mg: [[B, { gia: 25000 }]] });
      const [s1, s2] = await Promise.all([
        goi('PUT', '/api/pos/settings', { settings: { flash_product_keys: J([uid(A), uid(B), uid(C)]) } }),
        goi('PUT', '/api/pos/settings', { settings: { flash_mon_gia: J({ [uid(A)]: { pt: 30 } }) } })]);
      const [x1, x2] = await Promise.all([tinh({ items: [dong(A)] }), tinh({ items: [dong(A)] })]);
      const c16 = await tinh({ items: [dong(A), dong(B), dong(C)] });
      k('C16 hai người cùng bấm (một đổi danh sách, một đổi mức) → A 21.000 (30 % riêng) · B 24.000 (mất mức riêng → % chung 20) · C 21.600 = 66.600; '
        + 'hai đơn A song song cùng 21.000', s1.status === 200 && s2.status === 200 && c16.total === 66600 && x1.total === 21000 && x2.total === 21000,
      `${moTa(s1)} ${moTa(s2)} · ${c16.total} · ${x1.total} ${x2.total}`);
    }

    muc('[C] NT3 — App thấy trước: uu_dai_gv_sap (món + cỡ), /gio-vang gia_mon, hết hàng');
    {
      await cauGV({ ds: [A, B], mg: [[A, { pt: 20 }], [B, { gia: 25000 }]] });
      luc('18:59');
      const m17 = await menu();
      const t17 = await tinh({ items: [dong(A)] });
      const bL17 = (m17(B)?.co || []).find((c) => c.ma === 'lon');
      k('C17 1 phút trước giờ: A uu_dai_gv_sap {24.000, 20, 19:00}, uu_dai null; quầy chưa giảm (30.000)', J(m17(A)?.uu_dai_gv_sap)
        === J({ gia: 24000, pt: 20, bat_dau: `${NGAY}T19:00:00` }) && m17(A)?.uu_dai === null && t17.total === 30000,
      `${J(m17(A)?.uu_dai_gv_sap)} · ${J(m17(A)?.uu_dai)} · ${t17.total}`);
      k('C21 cỡ: B Thường sap 25.000 (17 %); B Lớn sap 30.000 (14 % so với 35.000)', m17(B)?.uu_dai_gv_sap?.gia === 25000 && m17(B)?.uu_dai_gv_sap?.pt === 17
        && J(bL17?.uu_dai_gv_sap) === J({ gia: 30000, pt: 14, bat_dau: `${NGAY}T19:00:00` }), `${J(m17(B)?.uu_dai_gv_sap)} · ${J(bL17?.uu_dai_gv_sap)}`);
      k('C20a món không trong Giờ vàng (D) → uu_dai_gv_sap null (có trường)', m17(D) && m17(D).uu_dai_gv_sap === null, J(m17(D) && m17(D).uu_dai_gv_sap));
      luc('19:00');
      const m18 = await menu();
      const t18 = await tinh({ items: [dong(A)] });
      k('C18 đúng 19:00: uu_dai_gv_sap null, uu_dai 24.000; quầy giảm 24.000', m18(A) && m18(A).uu_dai_gv_sap === null && m18(A).uu_dai?.gia === 24000
        && t18.total === 24000, `${J(m18(A)?.uu_dai_gv_sap)} · ${J(m18(A)?.uu_dai)} · ${t18.total}`);
      luc('19:30');
      const g22 = await goi('GET', '/api/kh/gio-vang', null, null);
      k('C22 /gio-vang: gia_mon [A {20, 24.000}, B {17, 25.000}], phan_tram = cao nhất 20, dang_chay', g22.dang_chay === true && g22.phan_tram === 20
        && J(g22.gia_mon) === J([{ ma: uid(A), pt: 20, gia: 24000 }, { ma: uid(B), pt: 17, gia: 25000 }]), `${g22.phan_tram} ${J(g22.gia_mon)}`);
      luc('21:00');
      const m19 = await menu();
      const t19 = await tinh({ items: [dong(A)] });
      k('C19 đúng 21:00 (hết giờ): uu_dai_gv_sap null, uu_dai null; quầy 30.000', m19(A) && m19(A).uu_dai_gv_sap === null && m19(A).uu_dai === null
        && t19.total === 30000, `${J(m19(A)?.uu_dai_gv_sap)} ${J(m19(A)?.uu_dai)} ${t19.total}`);
      luc('21:30');
      k('C20b đã qua giờ hôm nay (21:30) → null', (await menu())(A)?.uu_dai_gv_sap === null, '');
      luc('18:59');
      await cauGV({ bat: false, ds: [A, B], mg: [[A, { pt: 20 }], [B, { gia: 25000 }]] });
      k('C20c Giờ vàng tắt → null', (await menu())(A)?.uu_dai_gv_sap === null, '');
      await cauGV({ ds: [A, B], mg: [[A, { pt: 20 }], [B, { gia: 25000 }]] });
      await tatDot();
      await taoDot([[A, 25]]);
      const m20d = await menu();
      await tatDot();
      k('C20d đợt 25 % (22.500) thấp hơn Giờ vàng (24.000) → A sap null; B (không đợt) vẫn có', m20d(A)?.uu_dai_gv_sap === null
        && m20d(B)?.uu_dai_gv_sap?.gia === 25000, `${J(m20d(A)?.uu_dai_gv_sap)} ${J(m20d(B)?.uu_dai_gv_sap)}`);
      await cauGV({ tu: '22:00', den: '02:00', ds: [A], mg: [[A, { pt: 20 }]] });
      luc('21:59');
      const n1 = (await menu())(A);
      luc('23:00');
      const n2 = (await menu())(A);
      luc('01:00', NGAY_SAU);
      const n3 = (await menu())(A);
      luc('02:30', NGAY_SAU);
      const n4 = (await menu())(A);
      k('C20e khung qua nửa đêm 22:00–02:00: 21:59 sap (22:00 hôm nay) · 23:00 đang chạy (sap null, uu_dai 24.000) · 01:00 hôm sau đang chạy · 02:30 sap 22:00 hôm sau',
        n1?.uu_dai_gv_sap?.bat_dau === `${NGAY}T22:00:00` && n2?.uu_dai_gv_sap === null && n2?.uu_dai?.gia === 24000 && n3?.uu_dai_gv_sap === null
        && n4?.uu_dai_gv_sap?.bat_dau === `${NGAY_SAU}T22:00:00`, [n1, n2, n3, n4].map((x) => J(x?.uu_dai_gv_sap)).join(' · '));
      luc('19:30');
      await cauGV({ ds: [A], mg: [[A, { pt: 20 }]] });
      // lô thành phẩm của món (kho_lo.san_pham_id = id món); tồn tính từ sổ phiếu chỉ với lô CÒN HẠN (kho/banHang.js docKhaNang) → cho lô hết hạn = hết hàng
      const loA = await db.query('SELECT id, han_dung FROM kho_lo WHERE san_pham_id = ?', [A.id]);
      await db.run("UPDATE kho_lo SET han_dung = '2000-01-01T00:00:00' WHERE san_pham_id = ?", [A.id]);
      const m23 = (await menu())(A);
      luc('18:30');
      const s23 = (await menu())(A);
      luc('19:30');
      k('C23 món A hết hàng: tới giờ con_hang false, uu_dai vẫn 24.000; trước giờ con_hang false, uu_dai_gv_sap vẫn 24.000 → App hiện "Đã bán hết"',
        m23?.con_hang === false && m23?.uu_dai?.gia === 24000 && s23?.con_hang === false && s23?.uu_dai_gv_sap?.gia === 24000,
        `${m23?.con_hang} ${J(m23?.uu_dai)} · ${s23?.con_hang} ${J(s23?.uu_dai_gv_sap)}`);
      for (const l of loA) await db.run('UPDATE kho_lo SET han_dung = ? WHERE id = ?', [l.han_dung, l.id]);
      const hd = (() => { try { return fs.readFileSync(path.join(KHO_GOC, 'HOP_DONG_API_KH.md'), 'utf8'); } catch { return ''; } })();
      k('C24 HOP_DONG_API_KH.md: PHIEN_BAN 75 (v62 của GIOVANG-1 + v63 TANG-TAY-1 + v64 DIEM-HESO-2 + v65 DIEM-HESO-3 + v66 LOI-NHO-1 + v67 SUA-TIEN-1 + v68 KHOA-KH-1 + v69 CT-1b + v70 KH-THEM-TT-1 + v71 FACEID-1 + v72 TIEN-THUA-2 + v73 OTP-QUAY-2 + v74 COMBO-1c + v75 KH-THEM-TT-2 ghép sau); khối JSON có data[].uu_dai_gv_sap và gia_mon', /^PHIEN_BAN: 75$/m.test(hd)
        && hd.includes('"data[].uu_dai_gv_sap"') && hd.includes('"gia_mon"'), (hd.match(/^PHIEN_BAN: \d+$/m) || [''])[0]);
    }

    muc('[D] NT4 — điểm, đã trả theo dòng: không đổi luật');
    {
      luc('19:30');
      await cauGV({ ds: [A, B], mg: [[A, { pt: 20 }], [B, { gia: 30000 }]] });
      const kh = await khachMoi(false);
      const o1 = await ban({ customer_phone: kh, items: [dong(A)] });
      const o2 = await ban({ customer_phone: kh, items: [dong(B)] });
      const diem = async (o) => Number((await mot("SELECT COALESCE(SUM(points), 0) AS d FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [o.order?.id ?? -1]))?.d);
      const d1 = await diem(o1), d2 = await diem(o2);
      const tra = o1.order?.id ? await thu(async () => tienDaTraTheoDong(db, await mot('SELECT * FROM pos_orders WHERE id = ?', [o1.order.id]))) : null;
      const da = Array.isArray(tra) ? tra : tra?.dong;
      k('C25 đơn Giờ vàng (A 24.000) → 0 điểm như cũ; đơn B giá còn lại = giá bán (không giảm) → có điểm (30); đã trả dòng A = 24.000', d1 === 0 && d2 === 30
        && Number(da?.[0]?.da_tra) === 24000, `${d1} ${d2} ${J(da?.[0]?.da_tra ?? tra)}`.slice(0, 200));
    }

    muc('[E] NT5 + Q1 — thư App KH; chữ "% Giờ vàng" ở màn khách, dải quảng cáo App, tin tự báo');
    {
      const thuApp = (() => { try { return fs.readFileSync(path.join(KHO_GOC, 'viec', 'GIOVANG-1', 'TRA_LOI_POS_GIOVANG1.md'), 'utf8'); } catch { return ''; } })();
      k('C26 thư App KH có uu_dai_gv_sap, gia_mon, ví dụ JSON, "Đã bán hết"', ['uu_dai_gv_sap', 'gia_mon', '```json', 'Đã bán hết', 'bat_dau'].every((s) => thuApp.includes(s)),
        `${thuApp.length} ký tự`);
      luc('19:30');
      // C tích mà "giá còn lại" 99.999 ≥ giá bán → không giảm thật → KHÔNG có trong danh sách món của màn khách (soát v1).
      await cauGV({ ds: [A, B, C], pt: 0, mg: [[A, { pt: 50 }], [B, { gia: 25000 }], [C, { gia: 99999 }]] });
      const nd = await thu(() => manKhach.noiDung());
      k('C27 màn khách: chỉ mức riêng (% chung 0) → dang_chay, phan_tram 50 (cao nhất), cung_muc false; mon = A, B (C không giảm thật → không có)',
        nd.flash?.dang_chay === true && nd.flash?.phan_tram === 50 && nd.flash?.cung_muc === false && J(nd.flash?.mon) === J([A.name, B.name]), J(nd.flash));
      // Soát v2 lỗi 3: VẼ THẬT TrangRanh.jsx (esbuild + renderToStaticMarkup — khuôn thu_KHODONVI1.js T13j), không dò chuỗi mã nguồn.
      const veTrang = (flash) => veJsx(['pages', 'ManKhach', 'TrangRanh.jsx'], 'default', { nd: { trang: [{ loai: 'flash', giay: 10 }], flash } });
      const vKhac = veTrang(nd.flash), vCung = veTrang({ ...nd.flash, phan_tram: 20, cung_muc: true });
      k('C27b TrangRanh vẽ thật: khác mức → "Giờ vàng — giảm đến 50%"; cùng mức → "Giờ vàng — giảm 20%"',
        vKhac.includes('|Giờ vàng — giảm đến 50%|') && vCung.includes('|Giờ vàng — giảm 20%|'), `${vKhac.slice(0, 120)} · ${vCung.slice(0, 120)}`);
      const qc = await goi('GET', '/api/kh/quang-cao', null, null);
      const dQc = (qc.data || []).find((x) => x.id === 'gio_vang');
      const tin = await thu(() => luatGV.tinCanGui(db, `${NGAY}T19:30:00`));
      await cauGV({ ds: [A, B], pt: 0, mg: [[A, { pt: 20 }], [B, { pt: 20 }]] });
      const qc2 = await goi('GET', '/api/kh/quang-cao', null, null);
      const dQc2 = (qc2.data || []).find((x) => x.id === 'gio_vang');
      k('C28 dải quảng cáo App: khác mức → "⏰ Giờ vàng: tới −50% đến 21:00" (≤ 32 ký tự); cùng mức → "⏰ Giờ vàng: giảm 20% đến 21:00"',
        dQc?.chu_dai === '⏰ Giờ vàng: tới −50% đến 21:00' && [...(dQc?.chu_dai || 'x'.repeat(40))].length <= 32 && dQc2?.chu_dai === '⏰ Giờ vàng: giảm 20% đến 21:00',
        `${J(dQc?.chu_dai)} · ${J(dQc2?.chu_dai)}`);
      k('C29 tin tự báo: chỉ mức riêng → có tin, {phan_tram} = "50" (cao nhất)', tin?.the?.phan_tram === '50', J(tin));
    }

    muc('[F] Q4 — phiên thanh toán xét Giờ vàng theo giờ TẠO phiên (như đợt)');
    {
      await cauGV({ ds: [A], mg: [[A, { pt: 20 }]] });
      const phien = async (tao, chot) => {
        luc(tao);
        const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [dong(A)] } }, 'thu_gv'));
        luc(chot);
        const c = p.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat',
          { khachDua: p.body.phien.tong, nguoi: 'thu_gv' })) : {};
        const o = c.body?.order?.id ? await mot('SELECT total, flash_discount FROM pos_orders WHERE id = ?', [c.body.order.id]) : null;
        return { tong: p.body?.phien?.tong, c, o };
      };
      const q1 = await phien('18:59:30', '19:01'), q2 = await phien('20:55', '21:01');
      k('C30 phiên tạo 18:59 (chưa Giờ vàng) chốt 19:01 → 30.000, không giảm; phiên tạo 20:55 chốt 21:01 (sau giờ) → 24.000 như lúc tạo',
        q1.tong === 30000 && q1.o?.total === 30000 && Number(q1.o?.flash_discount) === 0 && q2.tong === 24000 && q2.o?.total === 24000
        && Number(q2.o?.flash_discount) === 6000, `${q1.tong} ${J(q1.o ?? q1.c.body ?? q1.c)} · ${q2.tong} ${J(q2.o ?? q2.c.body ?? q2.c)}`.slice(0, 300));
      const truoc = Number((await mot('SELECT COUNT(*) AS n FROM pos_orders'))?.n);
      const q3 = await phien('20:59', '21:10');
      const sau = Number((await mot('SELECT COUNT(*) AS n FROM pos_orders'))?.n);
      const t3 = await tinh({ items: [dong(A)] });
      k('C30b phiên tạo 20:59 (24.000), hết hạn 21:09, chốt 21:10 không được → không có đơn mới; tính lại lúc 21:10 → 30.000', q3.tong === 24000
        && q3.c.status !== 200 && sau === truoc && t3.total === 30000, `${q3.tong} ${q3.c.status} ${truoc}→${sau} ${t3.total}`);
      luc('20:59:30');
      const q4 = await tinh({ items: [dong(A)] });
      luc('21:00:10');
      const q5 = await tinh({ items: [dong(A)] });
      k('C30c đơn quầy không qua phiên: theo giờ tạo đơn như cũ — 20:59:30 → 24.000, 21:00:10 → 30.000', q4.total === 24000 && q5.total === 30000, `${q4.total} ${q5.total}`);
      const chot = async (p, nguon, them) => {
        const c = p.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), nguon, them)) : {};
        const o = c.body?.order?.id ? await mot('SELECT total, flash_discount FROM pos_orders WHERE id = ?', [c.body.order.id]) : null;
        return { c, o };
      };
      // Soát v1 lỗi 1: mốc TÍNH giá phiên phải là CHÍNH tao_luc. Phiên có kiểm PIN (bcrypt, giữa tính giá và ghi phiên): đồng hồ qua 21:00 đúng lúc kiểm PIN.
      const kPin = await khachMoi(false);
      await db.run('UPDATE pos_customers SET pin_code = ? WHERE phone = ?', [require(path.join(GOC, 'node_modules', 'bcryptjs')).hashSync('1357', 4), kPin]);
      luc('20:59:59'); sauPin = '21:00:01';
      const p6 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', tru_tai_khoan: true, pin: '1357', don: { customer_phone: kPin, items: [dong(A)] } }, 'thu_gv'));
      sauPin = null; luc('21:02');
      const q6 = await chot(p6, 'tien_mat', { khachDua: p6.body?.phien?.tong, nguoi: 'thu_gv' });
      k('C30d phiên có kiểm PIN tạo 20:59:59, đồng hồ qua 21:00 lúc kiểm PIN → phiên 24.000, chốt ra ĐÚNG đơn 24.000 (mốc tính giá = tao_luc)',
        p6.body?.phien?.tong === 24000 && q6.o?.total === 24000 && Number(q6.o?.flash_discount) === 6000, `${p6.body?.phien?.tong} ${J(q6.o ?? q6.c.body ?? q6.c ?? p6)}`.slice(0, 300));
      // Soát v1 lỗi 2: quầy xác nhận tay MUỘN (tiền chuyển khoản về sau khi phiên hết hạn — thanh-toan.js muon) phiên tạo trong Giờ vàng → đơn mang
      // ĐÚNG giá đã báo (24.000) dù tạo sau giờ — tiền đã về đúng số đó. Thư App ghi đúng điều này.
      luc('20:58');
      const p7 = await thu(() => giuCho.taoPhien({ cach: 'ck_tay', don: { items: [dong(A)] } }, 'thu_gv'));
      luc('23:00');
      const q7 = await chot(p7, 'tay', { nguoi: 'thu_gv', lyDo: 'tiền về muộn — thử', muon: true });
      k('C30e phiên chuyển khoản tạo 20:58 (24.000), quầy xác nhận tay muộn 23:00 → đơn 24.000, giảm Giờ vàng 6.000',
        p7.body?.phien?.tong === 24000 && q7.o?.total === 24000 && Number(q7.o?.flash_discount) === 6000, `${p7.body?.phien?.tong} ${J(q7.o ?? q7.c.body ?? q7.c ?? p7)}`.slice(0, 300));
      // Soát v2 lỗi 4: không PIN — đồng hồ qua 21:00 NGAY TRONG taoDon (lúc đọc đợt), sau khi taoPhien đọc `now` → giá phiên vẫn theo `now` (taoLuc).
      luc('20:59:59'); trongDot = '21:00:01';
      const p8 = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [dong(A)] } }, 'thu_gv'));
      trongDot = null; luc('21:02');
      const q8 = await chot(p8, 'tien_mat', { khachDua: p8.body?.phien?.tong, nguoi: 'thu_gv' });
      k('C30f phiên tạo 20:59:59, đồng hồ qua 21:00 giữa lúc tính giá (trong taoDon — móc đã chạy) → phiên 24.000, chốt ra ĐÚNG đơn 24.000',
        mocDaChay === 1 && p8.body?.phien?.tong === 24000 && q8.o?.total === 24000, `móc ${mocDaChay} · ${p8.body?.phien?.tong} ${J(q8.o ?? q8.c.body ?? q8.c ?? p8)}`.slice(0, 300));
      // Soát v2 lỗi 1: hạn QR gửi cổng (giây Unix) = het_han của phiên ĐÚNG BẰNG (không ±), kể cả khi đồng hồ chạy giữa lúc tính giá.
      luc('20:59:59'); trongDot = '21:00:01'; qrGui.length = 0;
      const p9 = await thu(() => giuCho.taoPhien({ cach: 'payos', don: { items: [dong(A)] } }, 'thu_gv'));
      trongDot = null;
      const hh9 = p9.body?.phien?.id ? (await mot('SELECT het_han FROM pos_phien_thanh_toan WHERE id = ?', [p9.body.phien.id]))?.het_han : null;
      const hanPhien = hh9 ? mocVN(hh9.slice(0, 10), hh9.slice(11, 19)) / 1000 : null;
      k('C30g phiên QR tạo 20:59:59 (đồng hồ chạy 2 giây trong lúc tính giá): hạn QR gửi cổng = het_han phiên (21:09:59) ĐÚNG BẰNG; phiên 24.000',
        qrGui.length === 1 && hh9 === `${NGAY}T21:09:59` && qrGui[0].hetGiay === hanPhien && p9.body?.phien?.tong === 24000,
        `${hh9} ${hanPhien} ${J(qrGui.map((q) => q.hetGiay))} ${p9.body?.phien?.tong ?? J(p9.body ?? p9)}`.slice(0, 300));
    }
  } finally {
    datGio(null);
  }

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  console.log(`  Tổng ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { datGio(null); noiLai(); console.error('SẬP:', e); process.exit(2); });
