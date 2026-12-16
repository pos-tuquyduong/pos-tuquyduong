#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KENH-1a — bán theo kênh (GrabFood · ShopeeFood · beFood · Xanh SM Ngon): Cài đặt kênh (chủ quán + PIN, nhật ký), bảng giá kênh,
 *  nhập đơn sàn (giá kênh, sửa giá dòng, giảm quán chịu, mã sàn bắt buộc + không trùng, chống bấm hai lần), không tiền vào két, huỷ "Sàn huỷ",
 *  hoá đơn có khối kênh, Đối soát dòng "Đơn sàn", các đường tiền song song tự chặn đơn sàn, đơn quầy y nguyên.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KENH1a.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/KENH-1/dot_bien.py).
 *  Khuôn thu_HUY1.js: database.js thật + libsql thật trên kho TẠM. Số mong đợi viết TAY (giá cài sẵn bên dưới) — không chép công thức của code (K3).
 *  Giá: Trà 25.000 · Cà phê 32.000 (cỡ L 39.000) · Trân châu (topping) 5.000, bán riêng 8.000. GrabFood +25% · phí 25% · thuế 4,5%.
 *  Giá kênh tay: Trà 31.250 → 31.000 · Cà phê 40.000 · L 48.750 → 49.000 · topping trong ly 6.250 → 6.000 · Trân châu bán riêng 10.000.
 *  Đơn 2 Trà + 1 Cà phê = 102.000, giảm quán 10.000 → khách trả sàn 92.000, phí 25.500, thuế 4.590, dự kiến về 61.910.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_kenh1a_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',
    FILE_THU: FILE_KHO,
  },
};
process.env.JWT_SECRET = 'thu_kenh1a_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const MAU_GIO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
// Phần quầy (client/src — ES module, nạp thẳng bằng import của Node như thu_CKNOIDUNG1): tờ in dựng từ dữ liệu THẬT của máy chủ trong bài này.
const napQuay = async (...p) => { try { return await import(require('url').pathToFileURL(path.join(GOC, 'client', 'src', ...p)).href); } catch (e) { return { loiNap: e.message }; } };
// VẼ THẬT một màn của quầy (client/src/components/<tep>): esbuild + React thật + react-dom/server (khuôn thu_ANHMON1 H7). Chỉ thay utils/api (hàm treo — lượt vẽ
// máy chủ không chạy useEffect) và contexts/AuthContext (chủ quán). `useState(null)` ĐẦU TIÊN của lượt vẽ (= kq của màn) nhận dữ liệu bài đưa vào. → { ve(kq) } | { loi }.
const veMan = async (tep) => {
  try {
    const QUAY = path.join(GOC, 'client');
    const esbuild = require(path.join(QUAY, 'node_modules', 'esbuild'));
    const REACT = require.resolve('react', { paths: [QUAY] });
    const tenApi = [...fs.readFileSync(path.join(QUAY, 'src', 'utils', 'api.js'), 'utf8').matchAll(/^export (?:const|function|async function) (\w+)/gm)].map((m) => m[1]);
    const kq = await esbuild.build({
      stdin: { contents: `import C from ${JSON.stringify(path.join(QUAY, 'src', 'components', tep))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
        export const ve = (kq) => { globalThis.__kqMan = kq; globalThis.__kqCon = 1; try { return renderToStaticMarkup(createElement(C)); } finally { globalThis.__kqCon = 0; } };`,
      resolveDir: QUAY, loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(QUAY, 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      plugins: [{ name: 'gia', setup(b) {
        b.onResolve({ filter: /^react$/ }, (a) => (a.importer.startsWith(path.join(QUAY, 'src')) ? { path: 'react', namespace: 'gia' } : undefined));
        b.onResolve({ filter: /utils\/api(\.js)?$|contexts\/AuthContext(\.jsx?)?$/ }, (a) => ({ path: a.path, namespace: 'gia' }));
        b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ loader: 'js', resolveDir: QUAY, contents: a.path === 'react'
          ? `const R = require(${JSON.stringify(REACT)}); module.exports = { ...R, useState: (v) => (v === null && globalThis.__kqCon > 0 ? (globalThis.__kqCon--, R.useState(globalThis.__kqMan)) : R.useState(v)) };`
          : /AuthContext/.test(a.path) ? `module.exports = { useAuth: () => ({ hasPermission: () => true, user: { role: 'owner', username: 'thu' } }) };`
            : `const treo = () => new Promise(() => {}); const doi = new Proxy(function () {}, { get: () => treo, apply: treo }); module.exports = { ${tenApi.map((n) => `${n}: doi`).join(', ')} };` }));
      } }],
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    return { ve: mo.exports.ve };
  } catch (e) { return { loi: 'không dựng được màn ' + tep + ': ' + String(e.message).slice(0, 300) }; }
};

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));

  // ── món thử: 3 món đầu đang bán → Trà / Cà phê (cỡ L) / Trân châu (topping, bán riêng) — đặt TRƯỚC dungMonThu để món có kho ──
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 4');
  const [TRA, CF, TC, HET] = sp;
  await db.run('UPDATE pos_products SET price = 25000, name = ? WHERE id = ?', ['Trà KENH', TRA.id]);
  await db.run('UPDATE pos_products SET price = 32000, name = ? WHERE id = ?', ['Cà phê KENH', CF.id]);
  await db.run("UPDATE pos_products SET price = 5000, gia_ban_rieng = 8000, name = 'Trân châu KENH', category = 'topping', la_topping = 1 WHERE id = ?", [TC.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [JSON.stringify([TC.id]), TRA.id]);
  await db.run("INSERT OR REPLACE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 39000, 1.4)", [CF.id]);
  await require('./gia_lap/monThu').dungMonThu(db);
  await db.run('UPDATE pos_products SET price = 15000 WHERE id = ?', [HET.id]);
  await db.run('DELETE FROM kho_san_pham WHERE pos_product_id = ?', [HET.id]).catch(() => {});   // món KHÔNG có công thức → không bán được (K22)

  const app = express();
  app.use(express.json());
  const moCua = (duong, tep) => { try { app.use('/api/pos/' + duong, require(path.join(MAY_CHU, ...tep))); return true; } catch (e) { return e.message; } };
  const coKenh = moCua('kenh', ['kenh', 'duong.js']);
  moCua('orders', ['routes', 'don-mo-rong.js']);
  for (const r of ['orders', 'refunds', 'damages', 'reports', 'backup', 'don-thu']) moCua(r, ['routes', r + '.js']);
  moCua('hoa-don', ['routes', 'hoaDon.js']);
  moCua('in', ['routes', 'in.js']);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  noiLai();
  if (coKenh !== true) console.log(`  (chưa có server/kenh/duong.js: ${coKenh})`);

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a).catch(() => null)) || { x: NaN })[0]);
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_kenh1a', ?)",
    [bcrypt.hashSync(PIN, 4), getNow()]);
  const tk = {};
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  tk.owner = ky((await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  for (const v of ['manager', 'staff']) {
    tk[v] = ky(Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['k1_' + v, 'k1_' + v, v])).lastInsertRowid));
  }
  const goi = async (method, url, body, the = tk.owner) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + the } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const js = JSON.stringify;
  const mon = (p, sl = 1, them = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...them });
  let soGui = 0;
  const maGui = () => `kenh1a-${Date.now()}-${++soGui}`;
  const kenhTT = async (tt) => mot('SELECT * FROM pos_kenh WHERE tien_to = ?', [tt]).catch(() => null);
  const soDon = () => so('SELECT COUNT(*) FROM pos_orders');
  const donSan = (body, the = tk.staff) => goi('POST', '/kenh/don', { ma_gui: maGui(), ...body }, the);
  const dk = (id) => mot('SELECT * FROM pos_don_kenh WHERE order_id = ?', [id]).catch(() => null);
  const don = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const tienMat = async (items, them = {}) => goi('POST', '/orders', { customer_name: 'Khách KENH', items, payment_method: 'cash', cash_amount: 25000, ...them });

  // ═══ A · Cài đặt kênh ═══
  muc('[A] Kênh làm sẵn, mặc định TẮT · chỉ chủ quán + PIN sửa · nhật ký Cài đặt · bảng giá kênh');
  const ds0 = await db.query('SELECT ten, tien_to, bat, cong_pn, phi_pn, thue_pn FROM pos_kenh ORDER BY thu_tu').catch(() => []);
  k('K1 kho mới: 4 kênh GrabFood GF · ShopeeFood SF · beFood BE · Xanh SM Ngon XS, đều TẮT (bat = 0); % phần nghìn số nguyên',
    js(ds0.map((d) => [d.ten, d.tien_to, Number(d.bat)])) === js([['GrabFood', 'GF', 0], ['ShopeeFood', 'SF', 0], ['beFood', 'BE', 0], ['Xanh SM Ngon', 'XS', 0]])
    && ds0.every((d) => [d.cong_pn, d.phi_pn, d.thue_pn].every(Number.isInteger)), js(ds0));
  const g0 = await goi('GET', '/kenh', null, tk.staff);
  k('K1b GET /kenh khi chưa bật kênh nào → 200, danh sách rỗng', g0.status === 200 && Array.isArray(g0.data) && g0.data.length === 0, moTa(g0));
  const GF = await kenhTT('GF'), SF = await kenhTT('SF');
  const bat1 = await goi('PUT', `/kenh/${GF?.id}`, { bat: 1, pin: PIN });
  const g1 = await goi('GET', '/kenh', null, tk.staff);
  k('K2 chủ quán + PIN bật GrabFood → GET /kenh (nhân viên) chỉ có GrabFood', bat1.status === 200 && js((g1.data || []).map((x) => x.tien_to)) === js(['GF']), `${moTa(bat1)} ${js((g1.data || []).map((x) => x.tien_to))}`);
  {
    const n0 = await soDon();
    const r = await donSan({ kenh_id: SF?.id, ma_san: 'SF001', items: [mon(TRA)] });
    k('K2b nhập đơn vào kênh TẮT (ShopeeFood) → 400 KENH_TAT, không đơn', r.status === 400 && r.code === 'KENH_TAT' && (await soDon()) === n0, moTa(r));
    const r2 = await donSan({ kenh_id: 999999, ma_san: 'X1', items: [mon(TRA)] });
    k('K2c kênh không tồn tại → 400 KENH_TAT, không đơn', r2.status === 400 && r2.code === 'KENH_TAT' && (await soDon()) === n0, moTa(r2));
    const r3 = await donSan({ kenh_id: String(GF?.id), ma_san: 'X2', items: [mon(TRA)] });
    const r4 = await donSan({ ma_san: 'X3', items: [mon(TRA)] });
    k('K2d kenh_id dạng chuỗi / thiếu → 400 KENH_SAI (không phải "kênh tắt"), không đơn', r3.status === 400 && r3.code === 'KENH_SAI' && r4.status === 400 && r4.code === 'KENH_SAI'
      && (await soDon()) === n0, `${moTa(r3)} · ${moTa(r4)}`);
  }
  {
    const them = await goi('POST', '/kenh', { ten: 'Loship', tien_to: 'ls', mau: '#123456', cong_pn: 200, phi_pn: 200, thue_pn: 45, bat: 1, pin: PIN });
    const ls = await kenhTT('LS');
    const trung = await goi('POST', '/kenh', { ten: 'Grab 2', tien_to: 'GF', mau: '#123456', cong_pn: 0, phi_pn: 0, thue_pn: 0, pin: PIN });
    const hd = await goi('POST', '/kenh', { ten: 'Quầy giả', tien_to: 'HD', mau: '#123456', cong_pn: 0, phi_pn: 0, thue_pn: 0, pin: PIN });
    const ap = await goi('POST', '/kenh', { ten: 'App giả', tien_to: 'APP', mau: '#123456', cong_pn: 0, phi_pn: 0, thue_pn: 0, pin: PIN });
    k('K3 chủ quán + PIN thêm "Loship" (tiền tố gõ thường → LS) → có, bật; tiền tố trùng GF → 400 TIEN_TO_TRUNG; HD / APP → 400 KENH_SAI',
      them.status === 200 && ls?.ten === 'Loship' && Number(ls?.bat) === 1 && trung.status === 400 && trung.code === 'TIEN_TO_TRUNG'
      && hd.status === 400 && hd.code === 'KENH_SAI' && ap.status === 400 && ap.code === 'KENH_SAI', [them, trung, hd, ap].map(moTa).join(' · '));
    const ql = await goi('PUT', `/kenh/${GF?.id}`, { phi_pn: 100, pin: PIN }, tk.manager);
    const pinSai = await goi('PUT', `/kenh/${GF?.id}`, { phi_pn: 100, pin: '0000' });
    const sau = await kenhTT('GF');
    k('K4 quản lý sửa kênh → 403 CHI_CHU_QUAN; chủ quán PIN sai → 400; phí GrabFood vẫn 250', ql.status === 403 && ql.code === 'CHI_CHU_QUAN'
      && pinSai.status === 400 && Number(sau?.phi_pn) === 250, `${moTa(ql)} · ${moTa(pinSai)} · phi ${sau?.phi_pn}`);
    const ve = await goi('PUT', `/kenh/${GF?.id}`, { phi_pn: 200, pin: PIN });
    const nk = await mot("SELECT * FROM pos_nhat_ky_cai_dat WHERE cua = 'kenh' AND khoa = 'phi_pn' ORDER BY id DESC LIMIT 1").catch(() => null);
    await goi('PUT', `/kenh/${GF?.id}`, { phi_pn: 250, pin: PIN });
    k('K5 đổi phí GrabFood 250 → 200 (phần nghìn) → MỘT dòng nhật ký Cài đặt "Kênh bán", mục GrabFood, phí 250 → 200', ve.status === 200 && nk?.man === 'Kênh bán'
      && nk?.cu === '250' && nk?.moi === '200' && /GrabFood/.test(nk?.ten_muc || ''), `${moTa(ve)} ${js(nk)}`);
  }
  {
    const bang = (await goi('GET', '/kenh', null, tk.staff)).data?.find((x) => x.tien_to === 'GF')?.bang_gia || {};
    k('K6 bảng giá GrabFood (số tay): Trà 31.000 · Cà phê 40.000 · Cà phê L 49.000 · topping trong ly 6.000 · Trân châu bán riêng 10.000',
      bang.mon?.[TRA.id] === 31000 && bang.mon?.[CF.id] === 40000 && bang.co?.[`${CF.id}:lon`] === 49000 && bang.tp?.[TC.id] === 6000 && bang.mon?.[TC.id] === 10000, js(bang));
    const gr = await goi('PUT', `/kenh/${GF?.id}/gia-rieng`, { product_id: TRA.id, gia: 30000, pin: PIN });
    const b2 = (await goi('GET', '/kenh', null, tk.staff)).data?.find((x) => x.tien_to === 'GF')?.bang_gia || {};
    const ql = await goi('PUT', `/kenh/${GF?.id}/gia-rieng`, { product_id: TRA.id, gia: 1000, pin: PIN }, tk.manager);
    const pinSai = await goi('PUT', `/kenh/${GF?.id}/gia-rieng`, { product_id: TRA.id, gia: 1000, pin: '0000' });
    const b3 = (await goi('GET', '/kenh', null, tk.staff)).data?.find((x) => x.tien_to === 'GF')?.bang_gia || {};
    const nk = await mot("SELECT * FROM pos_nhat_ky_cai_dat WHERE cua = 'kenh' AND khoa = 'gia_rieng' ORDER BY id DESC LIMIT 1").catch(() => null);
    k('K6a giá riêng Trà 30.000 → bảng giá Trà 30.000 (cỡ khác / topping không đổi); nhật ký "giá riêng" → 30000', gr.status === 200 && b2.mon?.[TRA.id] === 30000
      && b2.tp?.[TC.id] === 6000 && nk?.moi === '30000', `${moTa(gr)} ${js(b2.mon)} ${js(nk)}`);
    k('K6b quản lý đặt giá riêng → 403; chủ quán PIN sai → 400; giá riêng vẫn 30.000', ql.status === 403 && pinSai.status === 400 && b3.mon?.[TRA.id] === 30000,
      `${moTa(ql)} · ${moTa(pinSai)}`);
    const bo = await goi('PUT', `/kenh/${GF?.id}/gia-rieng`, { product_id: TRA.id, gia: null, pin: PIN });
    const b4 = (await goi('GET', '/kenh', null, tk.staff)).data?.find((x) => x.tien_to === 'GF')?.bang_gia || {};
    k('K6c bỏ giá riêng (gia null) → Trà về 31.000', bo.status === 200 && b4.mon?.[TRA.id] === 31000, `${moTa(bo)} ${b4.mon?.[TRA.id]}`);
    // quầy: tờ "In bảng giá" (A4) dựng từ bảng giá THẬT — đúng món + giá kênh, tên thoát HTML
    const KQ6 = await napQuay('pages', 'BanHang', 'kenh.js');
    const gf6 = (await goi('GET', '/kenh', null, tk.staff)).data?.find((x) => x.tien_to === 'GF');
    const to6 = KQ6.bangGiaIn ? KQ6.bangGiaIn(gf6 || {}, [{ id: TRA.id, name: 'Trà <b>KENH</b>' }, { id: CF.id, name: 'Cà phê KENH' }, { id: -1, name: 'Món không có giá' }]) : '';
    k('K6d tờ In bảng giá: "Bảng giá GrabFood", Trà 31.000đ, Cà phê 40.000đ; món không có giá kênh không in; tên thoát HTML (&lt;b&gt;)',
      /Bảng giá GrabFood/.test(to6) && /Trà &lt;b&gt;KENH&lt;\/b&gt;<\/td><td[^>]*>31\.000đ/.test(to6) && /Cà phê KENH<\/td><td[^>]*>40\.000đ/.test(to6)
      && !/Món không có giá/.test(to6) && !/<b>KENH/.test(to6), KQ6.loiNap || to6.slice(0, 400));
  }

  // ═══ B · đơn sàn ═══
  muc('[B] Nhập đơn sàn — giá kênh, mã sàn, giảm quán chịu, không tiền vào két');
  const ketTM0 = (await doiSoat.tongHop(getNow().slice(0, 10), getNow().slice(0, 10))).tien_mat;
  const d1 = await donSan({ kenh_id: GF?.id, ma_san: 'gf-482 1', ten_khach: 'Chị Lan', giam_quan: 10000, items: [mon(TRA, 2), mon(CF)] });
  const o1 = d1.order?.id ? await don(d1.order.id) : null;
  const k1 = o1 ? await dk(o1.id) : null;
  k('K7 NHÂN VIÊN nhập đơn GrabFood 2 Trà + 1 Cà phê → 200; mã ORD-…-GF<4 số>; số bill GF<4 số>', d1.status === 200 && /^ORD-\d{8}-GF\d{4}$/.test(o1?.code || '')
    && /^GF\d{4}$/.test(d1.order?.so_bill || ''), `${moTa(d1)} ${o1?.code}`);
  k('K7b đơn: tổng giá kênh 102.000, khách trả sàn 92.000; tiền mặt / CK / ví / ví mẹ / nợ = 0; san_tra 92.000; payment_method san; đã thu; KHÔNG SĐT; discount 0',
    o1 && Number(o1.subtotal) === 102000 && Number(o1.total) === 92000 && [o1.cash_amount, o1.transfer_amount, o1.balance_amount, o1.parent_balance_amount, o1.debt_amount].every((x) => Number(x || 0) === 0)
    && Number(o1.san_tra) === 92000 && o1.payment_method === 'san' && o1.payment_status === 'paid' && o1.customer_phone == null && Number(o1.discount) === 0, js(o1));
  k('K7c dòng pos_don_kenh: mã sàn chuẩn GF-4821, phí 25.500, thuế 4.590, dự kiến về 61.910, % chụp 250 / 45, tên khách', k1?.ma_san_chuan === 'GF-4821'
    && Number(k1?.tong_gia_kenh) === 102000 && Number(k1?.giam_quan) === 10000 && Number(k1?.phi) === 25500 && Number(k1?.thue) === 4590 && Number(k1?.du_kien_ve) === 61910
    && Number(k1?.phi_pn) === 250 && Number(k1?.thue_pn) === 45 && k1?.ten_khach === 'Chị Lan', js(k1));
  k('K29 giờ VN (getNow): pos_don_kenh.luc, created_at dạng YYYY-MM-DDTHH:mm:ss không hậu tố', MAU_GIO.test(k1?.luc || '') && MAU_GIO.test(o1?.created_at || ''), `${k1?.luc} ${o1?.created_at}`);
  {
    const dong = o1 ? await db.query('SELECT unit_price, gia_kenh, quantity, sua_gia_boi, tich_diem FROM pos_order_items WHERE order_id = ? ORDER BY id', [o1.id]).catch(() => []) : [];
    k('K7d dòng hàng: Trà 31.000 × 2, Cà phê 40.000 × 1 (gia_kenh = unit_price, không người sửa, không tích điểm)', js(dong.map((d) => [Number(d.unit_price), Number(d.gia_kenh), Number(d.quantity), d.sua_gia_boi, Number(d.tich_diem)]))
      === js([[31000, 31000, 2, null, 0], [40000, 40000, 1, null, 0]]), js(dong));
    const ketTM1 = (await doiSoat.tongHop(getNow().slice(0, 10), getNow().slice(0, 10))).tien_mat;
    k('K26a két tiền mặt của ngày KHÔNG đổi sau đơn sàn', js(ketTM1) === js(ketTM0), `${js(ketTM0)} → ${js(ketTM1)}`);
    k('K20 / K37 đơn sàn: 0 dòng điểm, 0 mã bill (pos_signup_codes), 0 dòng ví, 0 chuyến giao (K23)', o1
      && (await so('SELECT COUNT(*) FROM pos_point_transactions WHERE order_id = ?', [o1.id])) === 0 && (await so('SELECT COUNT(*) FROM pos_signup_codes WHERE order_id = ?', [o1.id])) === 0
      && (await so('SELECT COUNT(*) FROM pos_balance_transactions WHERE order_id = ?', [o1.id])) === 0 && (await so('SELECT COUNT(*) FROM pos_giao_chuyen WHERE order_id = ?', [o1.id])) === 0);
    k('K21 trừ kho: MỘT phiếu bán (su_co ban_hang, đã duyệt) gắn đơn sàn', o1 && (await so("SELECT COUNT(*) FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang' AND trang_thai = 'da_duyet'", [o1.id])) === 1);
  }
  {   // K8 sửa giá dòng
    const r = await donSan({ kenh_id: GF?.id, ma_san: 'S8', items: [mon(TRA, 1, { gia_sua: 28000 }), mon(CF)] });
    const dong = r.order?.id ? await db.query('SELECT unit_price, gia_kenh, sua_gia_boi FROM pos_order_items WHERE order_id = ? ORDER BY id', [r.order.id]) : [];
    k('K8 gia_sua 28.000 trên Trà → unit_price 28.000, gia_kenh 31.000, người sửa = nhân viên đăng nhập; dòng không sửa giữ giá kênh', r.status === 200
      && js(dong.map((d) => [Number(d.unit_price), Number(d.gia_kenh), d.sua_gia_boi])) === js([[28000, 31000, 'k1_staff'], [40000, 40000, null]]), `${moTa(r)} ${js(dong)}`);
    const hd = r.order?.id ? await goi('GET', `/hoa-don/${r.order.id}`, null, tk.staff) : {};
    k('K8g hoá đơn: dòng sửa giá "Trà KENH 31.000 → 28.000 (k1_staff)"; tổng 68.000', js(hd.hoa_don?.kenh?.dong_sua) === js([{ ten: 'Trà KENH', gia_kenh: 31000, gia: 28000, nguoi: 'k1_staff' }])
      && hd.hoa_don?.tien?.tong === 68000, js(hd.hoa_don?.kenh));
    const r0 = await donSan({ kenh_id: GF?.id, ma_san: 'S8B', items: [mon(TRA, 1, { gia_sua: 0 })] });
    k('K8b gia_sua 0 (sàn tặng món) → 200, tổng 0', r0.status === 200 && Number((await don(r0.order?.id))?.total) === 0, moTa(r0));
    // hai dòng: dòng Trà mang gia_sua sai, dòng Cà phê đúng — chỉ vi phạm đúng phép gia_sua (K3), 1e21 = số nguyên nhưng không an toàn (cộng nhân sai)
    for (const [ten, v] of [['−1', -1], ['1,5', 1.5], ['"abc"', 'abc'], ['"28000" (chuỗi)', '28000'], ['1e21 (quá số nguyên an toàn)', 1e21]]) {
      const n0 = await soDon();
      const x = await donSan({ kenh_id: GF?.id, ma_san: 'S8C' + soGui, items: [mon(TRA, 1, { gia_sua: v }), mon(CF)] });
      k(`K8c gia_sua ${ten} → 400 GIA_SUA_SAI, không đơn`, x.status === 400 && x.code === 'GIA_SUA_SAI' && (await soDon()) === n0, moTa(x));
    }
    const bang = await donSan({ kenh_id: GF?.id, ma_san: 'S8D', giam_quan: 31000, items: [mon(TRA)] });
    k('K8d giảm quán chịu = tổng giá kênh (31.000) → 200, khách trả sàn 0', bang.status === 200 && Number((await don(bang.order?.id))?.total) === 0, moTa(bang));
    for (const [ten, v] of [['31.001 (tổng + 1)', 31001], ['−1', -1], ['1,5', 1.5]]) {
      const x = await donSan({ kenh_id: GF?.id, ma_san: 'S8E' + soGui, giam_quan: v, items: [mon(TRA)] });
      k(`K8e giảm quán chịu ${ten} → 400 GIAM_QUAN_SAI`, x.status === 400 && x.code === 'GIAM_QUAN_SAI', moTa(x));
    }
    const le = await donSan({ kenh_id: GF?.id, ma_san: 'S8F', items: [mon(TRA)] });
    const kle = await dk(le.order?.id);
    k('K8f số lẻ: 1 Trà 31.000 → phí 7.750, thuế 1.395 (31.000 × 4,5%), dự kiến về 21.855', le.status === 200 && Number(kle?.phi) === 7750 && Number(kle?.thue) === 1395
      && Number(kle?.du_kien_ve) === 21855, js(kle));
    const tp = await donSan({ kenh_id: GF?.id, ma_san: 'S8G', items: [mon(TRA, 2, { topping: [{ product_id: TC.id, so_phan: 1 }] }), mon(CF, 1, { co: 'lon' }), mon(TC)] });
    const dtp = tp.order?.id ? await db.query('SELECT unit_price, quantity, dong_cha_id IS NOT NULL AS con FROM pos_order_items WHERE order_id = ? ORDER BY id', [tp.order.id]) : [];
    k('K8h topping trong ly 6.000 (× 2 ly), cỡ L 49.000, Trân châu bán riêng 10.000 → tổng 62.000 + 12.000 + 49.000 + 10.000 = 133.000',
      tp.status === 200 && Number((await don(tp.order?.id))?.total) === 133000 && js(dtp.map((d) => [Number(d.unit_price), Number(d.quantity), Number(d.con)]))
        === js([[31000, 2, 0], [6000, 2, 1], [49000, 1, 0], [10000, 1, 0]]), `${moTa(tp)} ${js(dtp)}`);
  }
  {   // K9 đơn quầy không nhận giá màn gửi
    const q = await tienMat([{ ...mon(TRA), gia_sua: 1000, unit_price: 1000, kenh_id: GF?.id }], { kenh_id: GF?.id, gia_sua: 1000 });
    const dq = q.order?.id ? await mot('SELECT unit_price FROM pos_order_items WHERE order_id = ?', [q.order.id]) : null;
    k('K9 đơn QUẦY kèm gia_sua / unit_price / kenh_id → giá vẫn 25.000, KHÔNG dòng pos_don_kenh, payment_method cash', q.status === 200 && Number(dq?.unit_price) === 25000
      && Number(q.order?.total) === 25000 && !(await dk(q.order?.id)), `${moTa(q)} ${js(dq)}`);
  }

  // ═══ C · mã sàn + chống trùng ═══
  muc('[C] Mã sàn BẮT BUỘC, không trùng (chặn trong câu ghi), hai người cùng bấm, bấm hai lần');
  for (const [ten, v] of [['thiếu', undefined], ['toàn khoảng trắng', '   '], ['31 ký tự', 'A'.repeat(31)], ['ký tự lạ', 'GF/12']]) {
    const x = await donSan({ kenh_id: GF?.id, ...(v === undefined ? {} : { ma_san: v }), items: [mon(TRA)] });
    k(`K14 mã sàn ${ten} → 400 MA_SAN_SAI`, x.status === 400 && x.code === 'MA_SAN_SAI', moTa(x));
  }
  {
    const n0 = await soDon(), p0 = await so('SELECT COUNT(*) FROM kho_phieu'), s0 = await so('SELECT COUNT(*) FROM pos_so_hoa_don');
    const x = await donSan({ kenh_id: GF?.id, ma_san: ' Gf-4821 ', items: [mon(TRA)] });
    k('K15 trùng mã (khác hoa thường / khoảng trắng) → 409 MA_SAN_TRUNG nói đơn đã nhập; không đơn, không phiếu kho, số hoá đơn không bị chiếm',
      x.status === 409 && x.code === 'MA_SAN_TRUNG' && /GF-4821/.test(x.error || '') && /GF\d{4}/.test(x.error || '') && (await soDon()) === n0
      && (await so('SELECT COUNT(*) FROM kho_phieu')) === p0 && (await so('SELECT COUNT(*) FROM pos_so_hoa_don')) === s0, moTa(x));
    await goi('PUT', `/kenh/${SF?.id}`, { bat: 1, pin: PIN });
    const y = await donSan({ kenh_id: SF?.id, ma_san: 'GF-4821', items: [mon(TRA)] });
    k('K16 cùng mã ở kênh KHÁC (ShopeeFood vừa bật) → 200', y.status === 200, moTa(y));
  }
  {
    const n0 = await soDon();
    const [a, b] = await Promise.all([donSan({ kenh_id: GF?.id, ma_san: 'DUA17', items: [mon(TRA)] }), donSan({ kenh_id: GF?.id, ma_san: 'dua17', items: [mon(TRA)] })]);
    k('K17 hai quầy cùng gõ một mã, cùng lúc (mã gửi khác) → đúng một 200, một 409 MA_SAN_TRUNG; thêm đúng 1 đơn', [a, b].filter((r) => r.status === 200).length === 1
      && [a, b].filter((r) => r.status === 409 && r.code === 'MA_SAN_TRUNG').length === 1 && (await soDon()) === n0 + 1, [a, b].map(moTa).join(' / '));
    const ma = maGui();
    const than = { kenh_id: GF?.id, ma_san: 'HAI18', items: [mon(TRA)], ma_gui: ma };
    const c1 = await goi('POST', '/kenh/don', than, tk.staff);
    const c2 = await goi('POST', '/kenh/don', than, tk.staff);
    k('K18 cùng mã gửi bấm 2 lần nối tiếp → lần 2 trả kết quả lần đầu (trung: true, cùng đơn), thêm đúng 1 đơn', c1.status === 200 && c2.status === 200 && c2.trung === true
      && c2.order?.id === c1.order?.id && (await soDon()) === n0 + 2, `${moTa(c1)} / ${moTa(c2)} ${js(c2.order)}`);
    const ma2 = maGui();
    const than2 = { kenh_id: GF?.id, ma_san: 'SS18B', items: [mon(TRA)], ma_gui: ma2 };
    const [e1, e2] = await Promise.all([goi('POST', '/kenh/don', than2, tk.staff), goi('POST', '/kenh/don', than2, tk.staff)]);
    k('K18b cùng mã gửi gửi SONG SONG → cả hai 200 cùng một đơn; thêm đúng 1 đơn', e1.status === 200 && e2.status === 200 && e1.order?.id === e2.order?.id
      && (await soDon()) === n0 + 3, `${moTa(e1)} / ${moTa(e2)}`);
    const f = await goi('POST', '/kenh/don', { kenh_id: GF?.id, ma_san: 'KMG', items: [mon(TRA)] }, tk.staff);
    k('K18c thiếu ma_gui → 400 KHOA_GUI_SAI, không đơn', f.status === 400 && f.code === 'KHOA_GUI_SAI' && (await soDon()) === n0 + 3, moTa(f));
  }
  {   // K17b: chống trùng nằm ở KHOÁ của bảng (UNIQUE kenh_id + mã chuẩn), không chỉ ở phép kiểm-trước của mã — câu ghi thẳng cũng bị chặn
    const ghiThang = (orderId, kenhId, chuan) => db.run(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, tong_gia_kenh, giam_quan, phi_pn, thue_pn, phi, thue, du_kien_ve, luc)
      VALUES (?, ?, ?, ?, 0, 0, 0, 0, 0, 0, 0, ?)`, [orderId, kenhId, chuan, chuan, getNow()]).then(() => 'ghi được', (e) => String(e.message || e));
    imLang();   // database.js in lỗi câu ghi ra console — lỗi UNIQUE ở đây là điều bài chờ
    const doiChung = await ghiThang(990001, GF?.id, 'K17B-MOI');   // đối chứng: cùng câu, mã CHƯA có → ghi được (câu đúng cột — lỗi dưới chỉ do khoá)
    const trung = await ghiThang(990002, GF?.id, 'GF-4821');
    noiLai();
    await db.run('DELETE FROM pos_don_kenh WHERE order_id IN (990001, 990002)').catch(() => {});   // code gốc chưa có bảng — bài không được sập
    k('K17b câu ghi THẲNG vào pos_don_kenh một mã chuẩn đã có ở cùng kênh (GF-4821) → CSDL từ chối (UNIQUE); mã mới cùng câu → ghi được',
      doiChung === 'ghi được' && /UNIQUE/i.test(trung), `${doiChung} · ${trung}`);
  }

  // ═══ D · danh sách trắng ═══
  muc('[D] Đơn sàn không nhận khách / ví / điểm / mã / voucher / gói (danh sách trắng khoá)');
  for (const [ten, them] of [['customer_phone', { customer_phone: '0937111222' }], ['balance_amount', { balance_amount: 1000 }], ['vouchers', { vouchers: ['X'] }],
    ['discount_code', { discount_code: 'GIAM' }], ['payment_method', { payment_method: 'cash' }]]) {
    const n0 = await soDon();
    const x = await donSan({ kenh_id: GF?.id, ma_san: 'D19' + soGui, items: [mon(TRA)], ...them });
    k(`K19 thân kèm ${ten} → 400 KENH_KHONG_NHAN, không đơn`, x.status === 400 && x.code === 'KENH_KHONG_NHAN' && (await soDon()) === n0, moTa(x));
  }
  for (const [ten, them] of [['from_package', { from_package: true }], ['unit_price', { unit_price: 1000 }]]) {
    const x = await donSan({ kenh_id: GF?.id, ma_san: 'D19D' + soGui, items: [mon(TRA, 1, them)] });
    k(`K19b dòng món kèm ${ten} → 400 KENH_KHONG_NHAN`, x.status === 400 && x.code === 'KENH_KHONG_NHAN', moTa(x));
  }
  {   // K30 (K5): đơn QUẦY của khách hạng Vàng trả bằng ví, lúc đang có kênh bật → giá / giảm hạng / ví / điểm / hạng y như cũ (số tay)
    const sdt = '0937300030';
    const V = await mot("SELECT id FROM pos_membership_tiers WHERE name = 'Vàng'");
    await db.run('UPDATE pos_membership_tiers SET discount_percent = 20 WHERE id = ?', [V?.id]);   // Trà 25.000 − 20% = 20.000 (chẵn nghìn — làm tròn nào cũng không che)
    await db.run("INSERT INTO pos_customers (phone, name, sx_status, created_at, updated_at) VALUES (?, 'Khách K30', 'active', ?, ?)", [sdt, getNow(), getNow()]);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng', 0, NULL, '2026-01-01T00:00:00', '2099-01-01T00:00:00')`, [sdt, V?.id]);
    await db.run('INSERT INTO pos_wallets (phone, balance, thuong, total_topup, total_spent, created_at, updated_at) VALUES (?, 100000, 0, 100000, 0, ?, ?)', [sdt, getNow(), getNow()]);
    for (const [kh, gt] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '1000']]) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [kh, gt]);
    // trừ ví ở quầy đi qua phiên PIN → thân taoDonGoc (BO-MAN-CU-1); bài thử gọi ĐÚNG thân đó như thu_HUY1 (gia_lap/donCu.js — tự kiểm đường thẳng vẫn chặn)
    imLang();
    const q = await require('./gia_lap/donCu').donCu(MAY_CHU, { customer_name: 'Khách K30', customer_phone: sdt, items: [mon(TRA)], payment_method: 'balance', balance_amount: 20000 })
      .then((x) => ({ ...x.body, status: x.status }), (e) => ({ status: 0, error: e.message })).finally(noiLai);
    const o = q.order?.id ? await don(q.order.id) : null;
    const dq = o ? await mot('SELECT unit_price FROM pos_order_items WHERE order_id = ?', [o.id]) : null;
    const vi = await so('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]);
    const diem = o ? await so("SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [o.id]) : NaN;
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('loyalty_enabled', 'false')");
    k('K30 đơn quầy khách Vàng (20%) trả ví: giá dòng 25.000, giảm hạng 5.000, tổng 20.000; ví 100.000 → 80.000; +20 điểm (1 điểm / 1.000đ); vẫn 1 thẻ Vàng; không dòng sàn',
      q.status === 200 && Number(dq?.unit_price) === 25000 && Number(o?.tier_discount) === 5000 && Number(o?.total) === 20000 && vi === 80000 && diem === 20
      && o?.payment_method === 'balance' && (await so('SELECT COUNT(*) FROM pos_membership_purchases WHERE customer_phone = ?', [sdt])) === 1 && !(await dk(o?.id)),
      `${moTa(q)} giá ${dq?.unit_price} giảm hạng ${o?.tier_discount} tổng ${o?.total} ví ${vi} điểm ${diem} ${o?.payment_method}`);
  }

  // ═══ E · kho ═══
  muc('[E] Kho — trừ kho như đơn quầy; hết hàng không ghi đơn; "Bán không kiểm kho" vẫn nhập được');
  {
    const n0 = await soDon(), s0 = await so('SELECT COUNT(*) FROM pos_so_hoa_don');
    const x = await donSan({ kenh_id: GF?.id, ma_san: 'K22', items: [mon(HET)] });
    k('K22 món không có kho / công thức → 400 (như đơn quầy), không đơn, không chiếm số hoá đơn', x.status === 400 && (await soDon()) === n0
      && (await so('SELECT COUNT(*) FROM pos_so_hoa_don')) === s0, moTa(x));
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('ban_khong_kiem_kho', '1')");
    const y = await donSan({ kenh_id: GF?.id, ma_san: 'K21B', items: [mon(HET)] });
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('ban_khong_kiem_kho', '0')");
    k('K21b "Bán không kiểm kho" bật → đơn sàn tạo được, không phiếu bán', y.status === 200 && (await so('SELECT COUNT(*) FROM kho_phieu WHERE don_hang_id = ?', [y.order?.id])) === 0, moTa(y));
  }

  // ═══ F · hoá đơn + in ═══
  muc('[F] Hoá đơn có khối kênh, thanh toán "san" — không dồn vào tiền mặt; in không rollback đơn');
  {
    const hd = await goi('GET', `/hoa-don/${o1?.id}`, null, tk.staff);
    const h = hd.hoa_don || {};
    k('K24 GET /hoa-don đơn sàn: khối kenh (GrabFood, ô số "GF GF-4821", tên khách, tổng giá kênh 102.000, giảm 10.000, phí 25.500, thuế 4.590, về 61.910)',
      h.kenh?.ten === 'GrabFood' && h.kenh?.o_so === 'GF GF-4821' && h.kenh?.ten_khach === 'Chị Lan' && h.kenh?.tong_gia_kenh === 102000 && h.kenh?.giam_quan === 10000
      && h.kenh?.phi === 25500 && h.kenh?.thue === 4590 && h.kenh?.du_kien_ve === 61910 && js(h.kenh?.dong_sua) === '[]', js(h.kenh));
    k('K24a thanh toán: MỘT dòng "san" 92.000 (không dòng tiền mặt); không mã nhận điểm, không điểm', js(h.thanh_toan) === js([{ loai: 'san', so_tien: 92000, ten: 'GrabFood' }])
      && h.ma_nhan_diem == null && h.diem == null, js(h.thanh_toan));
    const q = await tienMat([mon(TRA)], { payment_method: 'san' });
    const hq = q.order?.id ? (await goi('GET', `/hoa-don/${q.order.id}`, null, tk.staff)).hoa_don : null;
    k('K24b đơn QUẦY gửi payment_method "san" → hoá đơn KHÔNG có khối kenh, không dòng "san"', q.status !== 200
      || (hq && hq.kenh === undefined && !(hq.thanh_toan || []).some((t) => t.loai === 'san')), `${moTa(q)} ${js(hq?.thanh_toan)}`);
    const qd = await tienMat([mon(TRA)]);
    const hqd = (await goi('GET', `/hoa-don/${qd.order?.id}`, null, tk.staff)).hoa_don || {};
    k('K24c đơn quầy tiền mặt: hoá đơn không có khoá kenh, thanh toán tiền mặt 25.000 (y bố cục cũ)', !('kenh' in hqd) && js(hqd.thanh_toan) === js([{ loai: 'tien_mat', so_tien: 25000 }]), js(hqd.thanh_toan));
    // quầy: hai tờ của đơn sàn dựng bằng client/src/utils/hoaDon.js từ hoá đơn THẬT ở trên (số tay như K24)
    const HQ = await napQuay('utils', 'hoaDon.js');
    const [tui, nb] = HQ.danhSachTo ? HQ.danhSachTo(h, { invoice_kh_url: 'https://app.vd/' }, { soTo: 2 }) : [];
    const cap = (ds) => js((ds || []).map((x) => [x.ten, x.tien]));
    k('K24d bill túi (quầy): tiền chỉ "Giảm (quán tặng)" −10.000đ + TỔNG 92.000đ; "Đã thanh toán qua GrabFood" 92.000đ; không ô mã; khách "Chị Lan"; ô số GF GF-4821; KHÔNG dòng nội bộ',
      js((tui?.tien || []).map((x) => [x.khoa, x.tien])) === js([['giam_quan', '−10.000đ'], ['tong', '92.000đ']]) && cap(tui?.thanh_toan) === js([['Đã thanh toán qua GrabFood', '92.000đ']])
      && tui?.ma_diem === null && tui?.dau?.khach === 'Chị Lan' && tui?.kenh?.o_so === 'GF GF-4821' && tui?.kenh?.noi_bo === null, HQ.loiNap || `${cap(tui?.tien)} ${cap(tui?.thanh_toan)} ${js(tui?.kenh)}`);
    k('K24e bill nội bộ (quầy): nhãn "BILL NỘI BỘ — KHÔNG ĐƯA KHÁCH"; dòng tổng giá 102.000đ · giảm −10.000đ · khách trả 92.000đ · phí 25% −25.500đ · thuế 4,5% −4.590đ · DỰ KIẾN VỀ 61.910đ',
      nb?.nhan === 'BILL NỘI BỘ — KHÔNG ĐƯA KHÁCH' && cap(nb?.kenh?.noi_bo) === js([['Tổng giá GrabFood', '102.000đ'], ['Giảm quán chịu', '−10.000đ'], ['Khách trả GrabFood', '92.000đ'],
        ['Phí sàn 25%', '−25.500đ'], ['Thuế sàn trừ 4,5%', '−4.590đ'], ['DỰ KIẾN VỀ', '61.910đ']]), HQ.loiNap || `${nb?.nhan} ${cap(nb?.kenh?.noi_bo)}`);
    const [qk, ql] = HQ.danhSachTo ? HQ.danhSachTo(hqd, {}, { soTo: 2 }) : [];
    k('K24f tờ đơn QUẦY (quầy) không đổi: không khoá kenh ở cả hai tờ, tờ lưu không mang nhãn nội bộ, có tiêu đề thanh toán + dòng tiền mặt 25.000đ',
      !!qk && !('kenh' in qk) && !('kenh' in ql) && ql.nhan !== 'BILL NỘI BỘ — KHÔNG ĐƯA KHÁCH' && qk.thanh_toan?.[0]?.khoa === 'tieu_de_tt'
      && (qk.thanh_toan || []).some((x) => x.tien === '25.000đ'), HQ.loiNap || `${ql?.nhan} ${cap(qk?.thanh_toan)}`);
    // quầy: phép tính HIỂN THỊ (client/src/pages/BanHang/kenh.js) trên bảng giá THẬT của GET /kenh ra đúng số máy chủ đã ghi
    const KQ = await napQuay('pages', 'BanHang', 'kenh.js');
    const gfQ = (await goi('GET', '/kenh', null, tk.staff)).data?.find((x) => x.tien_to === 'GF');
    const gioQ = [{ ...mon(TRA, 2), unit_price: 1, price: 1, customer_phone: '0900' }, mon(CF)];
    const tq = KQ.tienKenh ? KQ.tienKenh(gfQ?.bang_gia, gioQ, 10000, gfQ) : null;
    k('K7e quầy hiện đúng số máy chủ: tổng giá kênh 102.000 · khách trả 92.000 · phí 25.500 · thuế 4.590 · về 61.910',
      js(tq) === js({ tongKenh: 102000, giam: 10000, tong: 92000, phi: 25500, thue: 4590, ve: 61910 }), KQ.loiNap || js(tq));
    const than = KQ.thanDonKenh ? KQ.thanDonKenh({ kenh: gfQ || {}, gio: gioQ, maSan: ' gf-1 ', tenKhach: '', giamGo: '' }) : null;
    k('K19c quầy gửi thân danh sách trắng: chỉ kenh_id · ma_san · ten_khach · giam_quan · items; dòng không mang unit_price / price / SĐT',
      js(Object.keys(than || {})) === js(['kenh_id', 'ma_san', 'ten_khach', 'giam_quan', 'items']) && than.ma_san === 'gf-1' && than.ten_khach === null && than.giam_quan === 0
      && js(Object.keys(than.items[0])) === js(['product_id', 'sx_product_type', 'sx_product_id', 'quantity', 'note']), KQ.loiNap || js(than));
    // K40 (K4 — luật thiết kế 5 "lệnh in không bao giờ mất"): MỌI lối chạm của màn Bán hàng gọi batDauDonMoi() (bỏ màn kết thúc) phải qua chốt
    // "màn kết thúc chưa In → không làm gì" — theo ĐỐI TƯỢNG (mọi hàm `const x = (…) => {` nhiều dòng của BanHangMoi.jsx gọi batDauDonMoi), không chỉ doiKenh.
    // CHẠY THẬT thân từng hàm (không dò chữ): mọi tên ngoài tham số / biến toàn cục lấy từ môi trường giả — xong, daIn đặt theo ca; batDauDonMoi,
    // setKenhId là gián điệp đếm lời gọi; còn lại là khối giả gọi được (trả undefined). Ca daIn = true là đối chứng: hàm phải TỚI được lời gọi.
    // Nút "Đơn mới" của màn kết thúc (ManKetThuc onDonMoi={batDauDonMoi}) là lối thoát CHỦ Ý — không thuộc ca này.
    const bhm = fs.readFileSync(path.join(GOC, 'client', 'src', 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
    const hamBH = [...bhm.matchAll(/\n {2}const (\w+) = (async )?\(([^)]*)\) => \{(?![^\n]*\};)[^\n]*\n([\s\S]*?)\n {2}\};/g)]
      .map((m) => ({ ten: m[1], dau: m[2] || '', thamSo: m[3], than: m[4] }));
    const khoiGia = new Proxy(function () {}, { get: (t, p) => (p === Symbol.toPrimitive ? () => '' : typeof p === 'symbol' ? undefined : khoiGia), apply: () => undefined });
    const chayHam = (h, giaTri, doiSo) => {
      const dem = { batDauDonMoi: 0, setKenhId: [] };
      const env = new Proxy({}, {
        has: (t, p) => typeof p === 'string' && p !== '__doiSo' && !(p in globalThis),
        get: (t, p) => {
          if (typeof p === 'symbol') return undefined;
          if (p === 'batDauDonMoi') return () => { dem.batDauDonMoi++; };
          if (p === 'setKenhId') return (v) => { dem.setKenhId.push(v); };
          return p in giaTri ? giaTri[p] : khoiGia;
        },
      });
      try {
        // eslint-disable-next-line no-new-func
        new Function('env', '__doiSo', `with (env) { return (${h.dau}(${h.thamSo}) => {\n${h.than}\n})(...__doiSo); }`)(env, doiSo);
      } catch { /* sau lời gọi có thể ném trên khối giả — chỉ đếm lời gọi */ }
      return dem;
    };
    const lo = hamBH.filter((h) => h.ten !== 'batDauDonMoi' && h.than.includes('batDauDonMoi('));
    const doiSoGia = (h) => h.thamSo.split(',').filter((x) => x.trim()).map(() => khoiGia);
    const kqLo = lo.map((h) => ({ ten: h.ten, chua: chayHam(h, { xong: {}, daIn: false }, doiSoGia(h)).batDauDonMoi, daIn: chayHam(h, { xong: {}, daIn: true }, doiSoGia(h)).batDauDonMoi }));
    const dkH = lo.find((h) => h.ten === 'doiKenh');
    const dkMo = dkH ? chayHam(dkH, { xong: null, daIn: false, nhom: 'all' }, [7]) : null;
    const dkChua = dkH ? chayHam(dkH, { xong: {}, daIn: false, nhom: 'all' }, [7]) : null;
    const soGoi = (bhm.match(/batDauDonMoi\(/g) || []).length;
    k('K40 màn Bán hàng: mọi lối chạm gọi batDauDonMoi (gồm chip kênh doiKenh) — CHẠY thân thật: màn kết thúc chưa In → 0 lời gọi; đã In → có gọi;'
      + ' doiKenh ngoài màn kết thúc → đơn mới + đặt kênh (nút "Đơn mới" của màn kết thúc là lối thoát chủ ý, ngoài ca)',
      lo.length >= 5 && soGoi === lo.reduce((n, h) => n + h.than.split('batDauDonMoi(').length - 1, 0) && !!dkH && kqLo.every((x) => x.chua === 0 && x.daIn >= 1)
      && dkMo.batDauDonMoi === 1 && js(dkMo.setKenhId) === js([7]) && dkChua.setKenhId.length === 0,
      `${soGoi} lời gọi / ${lo.length} hàm ${js(kqLo)} doiKenh: ${js(dkMo)} ${js(dkChua)}`);
    const in0 = await goi('POST', '/in/lenh', { order_id: o1?.id, loai: ['pha_che', 'tem'] }, tk.staff);
    k('K25 trạm in chưa bật → lệnh in báo lỗi, đơn sàn VẪN còn (completed)', in0.status === 409 && (await don(o1?.id))?.status === 'completed', moTa(in0));
    await db.run("INSERT OR REPLACE INTO pos_tram_in (id, ma_bam, tao_luc, tao_boi) VALUES (1, 'x', ?, 'thu')", [getNow()]).catch(() => {});
    const in1 = await goi('POST', '/in/lenh', { order_id: o1?.id, loai: ['pha_che', 'tem', 'bill'] }, tk.staff);
    k('K23b trạm bật → đơn sàn tạo lệnh in phiếu pha chế + tem + bill như đơn quầy', in1.status === 200 && (in1.ids || []).length >= 3, `${moTa(in1)} ${js(in1.ids)}`);
    // K23d: TRẠM IN nhận lệnh (POST /in/may/nhan → tramNhan) — tem + phiếu pha chế dựng từ du_lieu.order THẬT (món thật của đơn) như màn Trạm in
    const HDI = require(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'));
    const IQ = await napQuay('utils', 'inPhieu.js');
    const sanSang = Object.fromEntries(Object.values(HDI.MAY_CUA || {}).map((m) => [m, 'san_sang']));
    const nhan = {};
    imLang();
    try { for (let i = 0; i < 4; i++) { const l = (await HDI.tramNhan(sanSang, null, [])).lenh; if (!l) break; if (l.du_lieu?.order?.id === o1?.id) nhan[l.loai] = l.du_lieu; } } finally { noiLai(); }
    const cfgKP = { khong_pha: [] };
    const maTram = [nhan.tem && IQ.dungTem ? IQ.dungTem(nhan.tem.order, {}, cfgKP)[0]?.ma : null, nhan.pha_che && IQ.dungPhieuPhaChe ? IQ.dungPhieuPhaChe(nhan.pha_che.order, {}, cfgKP).ma : null];
    k('K23d in qua TRẠM IN: tem + phiếu pha chế đơn sàn (du_lieu trạm nhận) mang ô số "GF GF-4821"', js(maTram) === js(['GF GF-4821', 'GF GF-4821']),
      IQ.loiNap || `${js(Object.keys(nhan))} ${js(maTram)}`);
  }

  // ═══ G · huỷ / xoá / đường tiền song song ═══
  muc('[G] Huỷ "Sàn huỷ" (không hoàn, trả kho nếu chưa pha) · đường tiền song song tự chặn đơn sàn');
  {
    const ld = await goi('GET', '/orders/ly-do-huy', null, tk.manager);
    k('K12b GET /orders/ly-do-huy (quầy + App) KHÔNG có "Sàn huỷ" — vẫn đúng 5 mã cũ', ld.status === 200
      && js((ld.data || []).map((x) => x.ma)) === js(['pha_nham', 'bam_nham', 'het_nguyen_lieu', 'khach_doi_y', 'khac']), js(ld.data));
    const q = await tienMat([mon(TRA)]);
    const x = await goi('PUT', `/orders/${q.order?.id}/cancel`, { ly_do_ma: 'san_huy' }, tk.manager);
    k('K12 lý do "san_huy" trên đơn QUẦY → 400 LY_DO_BAT_BUOC, đơn còn', x.status === 400 && x.code === 'LY_DO_BAT_BUOC' && (await don(q.order?.id))?.status === 'completed', moTa(x));
    const a = await donSan({ kenh_id: GF?.id, ma_san: 'H10', items: [mon(TRA)] });
    const ha = await goi('PUT', `/orders/${a.order?.id}/cancel`, { ly_do_ma: 'san_huy' }, tk.manager);
    const pa = await mot("SELECT trang_thai FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang'", [a.order?.id]);
    k('K10 huỷ đơn sàn "Sàn huỷ", chưa pha → 200; lý do "Sàn huỷ"; KHÔNG dòng ví / hoàn tiền mặt; phiếu bán → huy (hàng về kho)', ha.status === 200
      && (await don(a.order?.id))?.cancelled_reason === 'Sàn huỷ' && (await so('SELECT COUNT(*) FROM pos_balance_transactions WHERE order_id = ?', [a.order?.id])) === 0
      && (await so('SELECT COUNT(*) FROM pos_hoan_tien_mat WHERE order_id = ?', [a.order?.id])) === 0 && pa?.trang_thai === 'huy', `${moTa(ha)} ${js(pa)}`);
    const b = await donSan({ kenh_id: GF?.id, ma_san: 'H11', items: [mon(TRA)] });
    const hb = await goi('PUT', `/orders/${b.order?.id}/cancel`, { ly_do_ma: 'san_huy', do_da_pha: 'bo_di' }, tk.manager);
    const pb = await mot("SELECT trang_thai, ghi_chu FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang'", [b.order?.id]);
    k('K11 "Sàn huỷ" + đồ đã pha bỏ đi → phiếu bán GIỮ (kho không về), ghi hao hụt', hb.status === 200 && pb?.trang_thai === 'da_duyet' && /hao hụt/.test(pb?.ghi_chu || ''), `${moTa(hb)} ${js(pb)}`);
    const c = await donSan({ kenh_id: GF?.id, ma_san: 'H12C', items: [mon(TRA)] });
    const hc = await goi('PUT', `/orders/${c.order?.id}/cancel`, { ly_do_ma: 'pha_nham' }, tk.manager);
    k('K12c đơn sàn huỷ bằng lý do cũ ("Pha nhầm món") → 200 như đơn quầy', hc.status === 200 && (await don(c.order?.id))?.status === 'cancelled', moTa(hc));
    const d = await donSan({ kenh_id: GF?.id, ma_san: 'H12D', items: [mon(TRA)] });
    const hd = await goi('PUT', `/orders/${d.order?.id}/cancel`, { ly_do_ma: 'san_huy' }, tk.staff);
    k('K12d nhân viên (không quyền huỷ) huỷ đơn sàn → 403 như cũ', hd.status === 403 && (await don(d.order?.id))?.status === 'completed', moTa(hd));
  }
  {
    const e = await donSan({ kenh_id: GF?.id, ma_san: 'G32', items: [mon(TRA)] });
    const id = e.order?.id;
    const r32 = await goi('POST', '/refunds', { order_id: id, reason: 'thử KENH1a' }, tk.manager);
    k('K32 yêu cầu hoàn tiền đơn sàn → 400 (đơn không trả bằng số dư)', r32.status === 400, moTa(r32));
    const dm = (action, them = {}) => goi('POST', '/damages', { order_id: id, product_code: TRA.code, quantity: 1, reason: 'quality', action, ma_gui: maGui(), ...them }, tk.owner);
    const r33 = await dm('refund', { refund_amount: 1000 });
    const r33b = await dm('none');
    k('K33 đền tiền (sự cố "Hoàn tiền") đơn sàn → 400 DON_SAN_KHONG_HOAN; "Chỉ ghi nhận" → 200', r33.status === 400 && r33.code === 'DON_SAN_KHONG_HOAN' && r33b.status === 200,
      `${moTa(r33)} · ${moTa(r33b)}`);
    const r34 = await goi('POST', `/orders/${id}/doi-cach-tra`, { sang: 'cash', ly_do: 'thử' }, tk.manager);
    k('K34 đổi cách trả đơn sàn → 409 TRA_KET_HOP', r34.status === 409 && r34.code === 'TRA_KET_HOP', moTa(r34));
    const r35 = await goi('POST', `/orders/${id}/pay-debt`, { payment_method: 'cash', cash_amount: 1000 }, tk.manager);
    k('K35 thu nợ đơn sàn → 400 DA_THU_ROI (đơn sàn đã thu đủ — sàn thu hộ)', r35.status === 400 && r35.code === 'DA_THU_ROI', moTa(r35));
    const r36 = await goi('DELETE', `/orders/${id}`, null, tk.owner);
    k('K36 xoá đơn sàn (chủ quán) → 409 DON_SAN_DUNG_HUY, đơn còn', r36.status === 409 && r36.code === 'DON_SAN_DUNG_HUY' && !!(await don(id)), moTa(r36));
    const q = await tienMat([mon(TRA)]);
    const xq = await goi('DELETE', `/orders/${q.order?.id}`, null, tk.owner);
    k('K36b xoá đơn QUẦY (chủ quán) → 200 như cũ', xq.status === 200, moTa(xq));
  }

  // ═══ H · báo cáo + Đối soát ═══
  muc('[H] Báo cáo ngày cộng phần sàn · Đối soát ngày dòng "Đơn sàn" (không vào két) · sổ sách "trong đó sàn"');
  {
    const ngay = getNow().slice(0, 10);
    const LS = await kenhTT('LS');
    const tm0 = (await doiSoat.tongHop(ngay, ngay)).tien_mat;
    const ss0 = await doiSoat.soSach(ngay, ngay);
    const bc0 = await goi('GET', `/reports/daily?date=${ngay}`, null, tk.owner);
    const l = await donSan({ kenh_id: LS?.id, ma_san: 'LS-1', giam_quan: 5000, items: [mon(TRA, 2)] });   // Loship +20%: Trà 30.000 × 2 = 60.000 − 5.000 = 55.000
    const th = await doiSoat.tongHop(ngay, ngay);
    const dongLS = (th.don_san || []).find((x) => x.ten === 'Loship');
    k('K26 Đối soát ngày: dòng "Đơn sàn" Loship 1 đơn · 55.000 · dự kiến về 40.300 (trên 60.000: phí 20% 12.000, thuế 4,5% 2.700); két tiền mặt KHÔNG đổi', l.status === 200
      && dongLS?.so_don === 1 && dongLS?.tong === 55000 && dongLS?.du_kien_ve === 40300 && js(th.tien_mat) === js(tm0), `${moTa(l)} ${js(th.don_san)}`);
    // MÀN Đối soát / Sổ sách VẼ THẬT (khoá nhánh vẽ — K3, BAO-1a): dựng DoiSoat.jsx / SoSach.jsx bằng esbuild + react-dom/server, trạng thái kq = câu trả
    // THẬT của GET /reports/doi-soat và /reports/so-sach ngay lúc này (veMan: chỉ `utils/api` và `contexts/AuthContext` thay bằng khối giả;
    // React thật nhưng useState được bọc để lời gọi useState(null) ĐẦU TIÊN nhận kq — biểu tượng và mọi thành phần khác là mã thật).
    const rDS = await goi('GET', '/reports/doi-soat?kieu=ngay', null, tk.owner);
    const rSS = await goi('GET', `/reports/so-sach?tu=${ngay}&den=${ngay}`, null, tk.owner);
    const veDS = await veMan('DoiSoat.jsx'), veSS = await veMan('SoSach.jsx');
    const hDS = veDS.ve ? veDS.ve(rDS) : '', hDS0 = veDS.ve ? veDS.ve({ ...rDS, tien: { ...rDS.tien, don_san: [] } }) : '';
    k('K26d MÀN Đối soát (vẽ thật): thẻ "Đơn sàn (sàn trả sau — không vào két)" có dòng "Loship · 1 đơn · khách trả sàn 55.000đ · dự kiến về 40.300đ"; kỳ không đơn sàn → không thẻ',
      rDS.status === 200 && hDS.includes('Đơn sàn (sàn trả sau — không vào két)') && hDS.includes('Loship · 1 đơn · khách trả sàn 55.000đ · dự kiến về 40.300đ')
      && !!hDS0 && !hDS0.includes('Đơn sàn (sàn trả sau'), veDS.loi || `${moTa(rDS)} ${hDS.length} ký tự · ${js((rDS.tien?.don_san || []).map((x) => x.ten))}`);
    const soSan = (Number(rSS.ban_hang?.trong_do_san) || 0).toLocaleString('vi-VN') + 'đ';
    const hSS = veSS.ve ? veSS.ve(rSS) : '';
    k('K26e MÀN Sổ sách (vẽ thật): dòng "Trong đó sàn thu hộ (trả sau)" hiện đúng số máy chủ (≥ 55.000đ của đơn Loship)', rSS.status === 200
      && Number(rSS.ban_hang?.trong_do_san) >= 55000 && new RegExp(`Trong đó sàn thu hộ \\(trả sau\\)</span><span>${soSan.replace(/\./g, '\\.')}</span>`).test(hSS),
      veSS.loi || `${moTa(rSS)} ${soSan} · ${(hSS.match(/Trong đó sàn[^]{0,80}/) || [''])[0]}`);
    const ss1 = await doiSoat.soSach(ngay, ngay);
    k('K26b Sổ sách: tổng bán +55.000, "trong đó sàn" +55.000, tiền vào (tiền mặt / CK) không đổi', ss1.ban_hang.tong_ban - ss0.ban_hang.tong_ban === 55000
      && (ss1.ban_hang.trong_do_san ?? NaN) - (ss0.ban_hang.trong_do_san ?? 0) === 55000 && js(ss1.tien_vao) === js(ss0.tien_vao), `${js(ss0.ban_hang)} → ${js(ss1.ban_hang)}`);
    const bc1 = await goi('GET', `/reports/daily?date=${ngay}`, null, tk.owner);
    const t0 = bc0.order_stats, t1 = bc1.order_stats;
    const san = (t) => Number(t?.san_revenue);
    k('K13 Báo cáo ngày: san_revenue +55.000; tiền mặt không đổi; doanh thu = tiền mặt + CK + ví + sàn', san(t1) - (san(t0) || 0) === 55000
      && Number(t1?.cash_revenue) === Number(t0?.cash_revenue)
      && Number(t1?.total_revenue) === Number(t1?.cash_revenue) + Number(t1?.transfer_revenue) + Number(t1?.balance_revenue) + san(t1), js(t1));
    const hl = await goi('PUT', `/orders/${l.order?.id}/cancel`, { ly_do_ma: 'san_huy' }, tk.manager);
    const th2 = await doiSoat.tongHop(ngay, ngay);
    const bc2 = await goi('GET', `/reports/daily?date=${ngay}`, null, tk.owner);
    k('K13b huỷ đơn Loship → dòng "Đơn sàn" Loship biến mất; báo cáo ngày san_revenue về như trước', hl.status === 200 && !(th2.don_san || []).some((x) => x.ten === 'Loship')
      && san(bc2.order_stats) === (san(t0) || 0), js(th2.don_san));
  }

  // ═══ I · dữ liệu: nâng cấp, sao lưu, dọn đơn thử, danh sách đơn ═══
  muc('[I] Bước nâng cấp chỉ THÊM · sao lưu Excel (xuất được, không khôi phục) · dọn đơn thử · danh sách đơn nguồn "san"');
  {
    const tep = path.join(MAY_CHU, 'nang_cap', '089_ban_kenh.js');
    const src = fs.existsSync(tep) ? fs.readFileSync(tep, 'utf8') : '';
    let lan2 = 'chưa có bước';
    if (src) {
      const tx = await db.beginTransaction();
      try {
        await require(tep).chay(tx, { themCot: async (bang, dn) => { const c = dn.split(' ')[0]; if (!(await tx.query(`PRAGMA table_info(${bang})`)).some((x) => x.name === c)) throw new Error('thiếu ' + c); } });
        lan2 = 'ok';
      } catch (e) { lan2 = e.message; }
      await tx.rollback();
    }
    k('K27 bước 089 chạy lại lần 2 không lỗi (CREATE … IF NOT EXISTS, gieo INSERT OR IGNORE); vẫn 5 kênh', lan2 === 'ok' && (await so('SELECT COUNT(*) FROM pos_kenh')) === 5, lan2);
    k('K27b bước 089 chỉ THÊM: không DROP / DELETE / UPDATE; cột mới của pos_orders + pos_order_items qua themCot (tự sao lưu bảng cũ)', !!src
      && !/\b(DROP|DELETE|UPDATE)\b/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')) && /themCot\('pos_orders', 'san_tra/.test(src)
      && /themCot\('pos_order_items', 'gia_kenh/.test(src) && /themCot\('pos_order_items', 'sua_gia_boi/.test(src));
    imLang();
    const r = await fetch(goc + '/backup/export-all', { headers: { Authorization: 'Bearer ' + tk.owner } });
    noiLai();
    let trang = [];
    if (r.ok) trang = XLSX.read(Buffer.from(await r.arrayBuffer()), { type: 'buffer' }).SheetNames;
    k('K28 sao lưu Excel có 3 trang "Kênh bán", "Giá riêng theo kênh", "Đơn sàn"', ['Kênh bán', 'Giá riêng theo kênh', 'Đơn sàn'].every((t) => trang.includes(t)), `${r.status} ${js(trang.slice(-8))}`);
    const bk = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    const khong = (bk.match(/const BANG_KHONG_KHOI_PHUC = \[([\s\S]*?)\];/) || [])[1] || '';
    k('K28a ba bảng kênh nằm trong danh sách KHÔNG khôi phục bằng file', ['pos_kenh', 'pos_gia_kenh', 'pos_don_kenh'].every((b) => khong.includes(`'${b}'`)));
    const dt = require(path.join(MAY_CHU, 'utils', 'donThu.js'));
    k('K28b dọn đơn thử xoá cả dòng pos_don_kenh (bảng theo đơn)', (dt.THU_TU_XOA || []).includes('pos_don_kenh'));
    const ds = await goi('GET', '/orders?limit=200', null, tk.manager);
    const dong = (ds.orders || []).find((x) => x.id === o1?.id);
    k('K38 danh sách đơn: đơn sàn nguồn "san" kèm kênh (tên, tiền tố, màu, mã sàn); đơn quầy nguồn "quay", không khoá kenh', dong?.nguon === 'san'
      && dong?.kenh?.tien_to === 'GF' && dong?.kenh?.ma_san === 'gf-482 1' && (ds.orders || []).filter((x) => !x.kenh).every((x) => x.nguon !== 'san'), js(dong?.kenh));
    // quầy: tem + phiếu pha chế (client/src/utils/inPhieu.js) của đơn sàn trong danh sách THẬT mang ô số tiền tố kênh; đơn quầy giữ mã rút gọn cũ
    const IQ = await napQuay('utils', 'inPhieu.js');
    const quay = (ds.orders || []).find((x) => !x.kenh);
    const ly = [{ product_id: 1, product_name: 'Trà', quantity: 1 }];
    const ma = (d) => (IQ.dungTem ? [IQ.dungTem({ ...d, items: ly }, {}, { khong_pha: [] })[0]?.ma, IQ.dungPhieuPhaChe({ ...d, items: ly }, {}, { khong_pha: [] }).ma] : []);
    k('K23c tem + phiếu pha chế đơn sàn: ô số "GF GF-4821"; đơn quầy: tem = đuôi mã, phiếu = mã đơn (y cũ)', js(ma(dong)) === js(['GF GF-4821', 'GF GF-4821'])
      && js(ma(quay)) === js([String(quay?.code).split('-').pop(), String(quay?.code)]), IQ.loiNap || `${js(ma(dong))} ${js(ma(quay))}`);
  }

  {   // K28c (chạy cuối — lùi ngày một đơn sàn): bước LIỆT KÊ của dọn dữ liệu thử (POST /don-thu/liet-ke — không xoá gì) chạy thật trên kho có đơn sàn — bảng theo đơn phải gom được dòng pos_don_kenh
    const ngay = (n) => new Date(Date.parse(getToday() + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [ngay(2) + 'T10:00:00', o1?.id]);
    const lk = await goi('POST', '/don-thu/liet-ke', { truoc_ngay: ngay(1) }, tk.owner);
    const coO1 = (lk.don || []).some((x) => x.id === o1?.id);
    k('K28c dọn dữ liệu thử (liệt kê) trên kho có đơn sàn → 200; đơn sàn cũ nằm trong danh sách, kéo theo đúng 1 dòng pos_don_kenh', lk.status === 200 && coO1
      && lk.so_dong?.pos_don_kenh === 1, `${lk.status} ${lk.error || ''} có đơn ${coO1} · ${js(lk.so_dong?.pos_don_kenh)} · giữ ${js((lk.giu_lai?.don || []).map((x) => x.ly_do))}`);
  }

  sv.close();
  console.log(`\nTHỬ KENH-1a: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✗ BÀI SẬP:', e.stack || e.message); console.log(`\nTHỬ KENH-1a: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
