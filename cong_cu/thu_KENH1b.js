#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KENH-1b — báo cáo từng sàn (ngày / tuần / tháng), sổ "sàn đã chuyển" theo tuần (chỉ thêm, chống bấm hai lần, lệch > 1.000đ đỏ),
 *  Đối soát tuần có tiền sàn chuyển về; và năm lỗ còn lại của KENH-1a: I6 cộng san_tra + I22 trên dữ liệu thật, ô giá nhận dấu ngàn,
 *  tem / phiếu pha chế đơn sàn có số nội bộ, đơn sàn luôn 2 tờ, nhãn "Sàn" ở mẫu in cũ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KENH1b.js [--may-chu <thư mục server>] [--quay <thư mục client>]
 *  --may-chu / --quay: chạy trên bản sao server/ · client/ (đột biến, viec/KENH-1b/dot_bien.py).
 *  Khuôn thu_KENH1a.js: database.js thật + libsql thật trên kho TẠM; màn quầy VẼ THẬT bằng esbuild + react-dom/server. Số mong đợi viết TAY.
 *  Giá: Trà 25.000 · Cà phê 32.000. GrabFood / ShopeeFood +25% → Trà 31.000 · Cà phê 40.000; beFood +20% → Trà 30.000.
 *  GrabFood phí 25% thuế 4,5% · ShopeeFood phí 23% thuế 4,5% · beFood phí 18% thuế 4,5% (số gieo của bước 089).
 *  Tuần T1 = 07–13.12.2026 · T2 = 14–20.12.2026.
 *   GF·T1: G1 08.12 2 Trà + 1 Cà phê = 102.000, giảm 10.000 → 92.000 · phí 25.500 · thuế 4.590 · về 61.910
 *          G2 07.12 00:00:00 1 Trà 31.000 → phí 7.750 · thuế 1.395 · về 21.855
 *          G3 09.12 1 Cà phê "Sàn huỷ" (chỉ đếm huỷ) · G4 10.12 1 Trà đơn thử (không đếm đâu)
 *          Σ: 2 đơn · 1 huỷ · giá kênh 133.000 · giảm 10.000 · khách trả 123.000 · phí 33.250 · thuế 5.985 · về 83.765
 *   SF·T1: S1 13.12 23:59:59 1 Cà phê sửa giá 40.000 → 30.000 (chênh 10.000) → phí 6.900 · thuế 1.350 · về 21.750
 *   GF·T2: G5 14.12 00:00:00 + G6 20.12 23:59:59, mỗi đơn 1 Trà → 2 đơn · 62.000 · phí 15.500 · thuế 2.790 · về 43.710 (không ghi số chuyển)
 *   GF tuần 30.11: GW 02.12 1 Trà về 21.855 (tuần BẮT ĐẦU tháng 11) · GF tuần 28.12: GJ 02.01.2027 1 Trà về 21.855 (tuần bắt đầu tháng 12)
 *   BE tháng 11: B1 03.11 + B2 10.11, mỗi đơn 1 Trà 30.000 → phí 5.400 · thuế 1.350 · về 23.250; chuyển 25.250 (+2.000) và 21.250 (−2.000)
 *   XS (tắt, không đơn) T1: chuyển 5.000 → lệch +5.000
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const doiSo = (co, mac) => { const i = process.argv.indexOf(co); return path.resolve(i > 0 ? process.argv[i + 1] : mac); };
const MAY_CHU = doiSo('--may-chu', path.join(GOC, 'server'));
const QUAY = doiSo('--quay', path.join(GOC, 'client'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_kenh1b_'));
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
process.env.JWT_SECRET = 'thu_kenh1b_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const MAU_GIO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
const js = JSON.stringify;
const chon = (o, khoa) => (o ? Object.fromEntries(khoa.map((x) => [x, o[x]])) : null);

// Phần quầy (ES module, nạp bằng import của Node — khuôn thu_KENH1a).
const napQuay = async (...p) => { try { return await import(require('url').pathToFileURL(path.join(QUAY, 'src', ...p)).href); } catch (e) { return { loiNap: e.message }; } };
// VẼ THẬT một thành phần của quầy (đường tính từ client/src): esbuild + React thật + react-dom/server (khuôn veMan của thu_KENH1a).
// Chỉ thay utils/api (hàm treo — lượt vẽ máy chủ không chạy useEffect), contexts/AuthContext (chủ quán) và react-router-dom (?tab= của bài).
// Lượt vẽ: `kq` → lời gọi useState(null) ĐẦU TIÊN nhận kq (dữ liệu màn); `tat` → lời gọi useState(true) ĐẦU TIÊN nhận false (cờ "đang tải").
const veTep = async (tep, xuat = 'default') => {
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const REACT = require.resolve('react', { paths: [path.join(GOC, 'client')] });
    const SRC = path.join(QUAY, 'src');
    const tenApi = [...fs.readFileSync(path.join(SRC, 'utils', 'api.js'), 'utf8').matchAll(/^export (?:const|function|async function) (\w+)/gm)].map((m) => m[1]);
    const kq = await esbuild.build({
      stdin: { contents: `import * as M from ${js(path.join(SRC, tep))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
        export const ve = (props, { kq, tat, q } = {}) => { globalThis.__kqMan = kq; globalThis.__kqCon = kq === undefined ? 0 : 1; globalThis.__tatCon = tat ? 1 : 0; globalThis.__q = q || '';
          try { return renderToStaticMarkup(createElement(M[${js(xuat)}], props || {})); } finally { globalThis.__kqCon = 0; globalThis.__tatCon = 0; } };`,
      resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      plugins: [{ name: 'gia', setup(b) {
        b.onResolve({ filter: /^react$/ }, (a) => (a.importer.startsWith(SRC) ? { path: 'react', namespace: 'gia' } : undefined));
        b.onResolve({ filter: /^react-router-dom$/ }, () => ({ path: 'react-router-dom', namespace: 'gia' }));
        b.onResolve({ filter: /utils\/api(\.js)?$|contexts\/AuthContext(\.jsx?)?$/ }, (a) => ({ path: a.path, namespace: 'gia' }));
        b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ loader: 'js', resolveDir: path.join(GOC, 'client'), contents: a.path === 'react'
          ? `const R = require(${js(REACT)}); module.exports = { ...R, useState: (v) => (v === null && globalThis.__kqCon > 0 ? (globalThis.__kqCon--, R.useState(globalThis.__kqMan))
              : v === true && globalThis.__tatCon > 0 ? (globalThis.__tatCon--, R.useState(false)) : R.useState(v)) };`
          : a.path === 'react-router-dom'
            ? `const R = require(${js(REACT)}); module.exports = { useSearchParams: () => [new URLSearchParams(globalThis.__q || ''), () => {}], useLocation: () => ({ pathname: '/bao-cao' }),
                useNavigate: () => () => {}, Link: (p) => R.createElement('a', null, p.children), NavLink: (p) => R.createElement('a', null, p.children) };`
            : /AuthContext/.test(a.path) ? `module.exports = { useAuth: () => ({ hasPermission: () => true, user: { role: 'owner', username: 'thu' } }) };`
              : `const treo = () => new Promise(() => {}); const doi = new Proxy(function () {}, { get: () => treo, apply: treo }); module.exports = { ${tenApi.map((n) => `${n}: doi`).join(', ')} };` }));
      } }],
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    return { ve: (p, o) => { try { return mo.exports.ve(p, o); } catch (e) { return 'LỖI VẼ: ' + e.message; } } };
  } catch (e) { return { loi: 'không dựng được ' + tep + ': ' + String(e.message).slice(0, 300), ve: () => '' }; }
};

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const { getNow, getToday, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));

  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 2');
  const [TRA, CF] = sp;
  await db.run('UPDATE pos_products SET price = 25000, name = ? WHERE id = ?', ['Trà KENH', TRA.id]);
  await db.run('UPDATE pos_products SET price = 32000, name = ? WHERE id = ?', ['Cà phê KENH', CF.id]);
  await require('./gia_lap/monThu').dungMonThu(db);
  await db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to IN ('GF', 'SF', 'BE')");   // XS để TẮT (ghi số chuyển cho kênh đã tắt — B19)

  const app = express();
  app.use(express.json());
  const moCua = (duong, tep) => { try { app.use('/api/pos/' + duong, require(path.join(MAY_CHU, ...tep))); return true; } catch (e) { return e.message; } };
  moCua('kenh', ['kenh', 'duong.js']);
  moCua('orders', ['routes', 'don-mo-rong.js']);
  for (const r of ['orders', 'reports', 'backup']) moCua(r, ['routes', r + '.js']);
  moCua('hoa-don', ['routes', 'hoaDon.js']);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  noiLai();

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a).catch(() => null)) || { x: NaN })[0]);
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_kenh1b', ?)",
    [bcrypt.hashSync(PIN, 4), getNow()]);
  const tk = {};
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  tk.owner = ky((await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  for (const v of ['manager', 'staff']) {
    tk[v] = ky(Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['k1b_' + v, 'k1b_' + v, v])).lastInsertRowid));
  }
  const goi = async (method, url, body, the = tk.owner) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? js(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const mon = (p, sl = 1, them = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...them });
  let soGui = 0;
  const maGui = () => `kenh1b-${Date.now()}-${++soGui}`;
  const kenh = {};
  for (const tt of ['GF', 'SF', 'BE', 'XS']) kenh[tt] = await mot('SELECT * FROM pos_kenh WHERE tien_to = ?', [tt]);
  // Đơn sàn qua ĐƯỜNG THẬT (POST /kenh/don), rồi lùi ngày tạo về ngày của ca (dữ liệu dựng, không phải đường đang thử).
  const donSan = async (tt, ma, items, giam, luc) => {
    const r = await goi('POST', '/kenh/don', { ma_gui: maGui(), kenh_id: kenh[tt].id, ma_san: ma, giam_quan: giam, items }, tk.staff);
    if (r.status !== 200) throw new Error(`dựng đơn ${tt} ${ma}: ${moTa(r)}`);
    return r.order.id;
  };
  const lui = async (id, luc) => {
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [luc, id]);
    await db.run('UPDATE pos_don_kenh SET luc = ? WHERE order_id = ?', [luc, id]);
  };

  // ═══ dựng dữ liệu ═══
  const G1 = await donSan('GF', 'GF-4821', [mon(TRA, 2), mon(CF)], 10000);
  const G2 = await donSan('GF', 'GF-0002', [mon(TRA)], 0);
  const G3 = await donSan('GF', 'GF-0003', [mon(CF)], 0);
  const G4 = await donSan('GF', 'GF-0004', [mon(TRA)], 0);
  const S1 = await donSan('SF', 'SF-0001', [mon(CF, 1, { gia_sua: 30000 })], 0);
  const G5 = await donSan('GF', 'GF-0005', [mon(TRA)], 0);
  const G6 = await donSan('GF', 'GF-0006', [mon(TRA)], 0);
  const GW = await donSan('GF', 'GF-0007', [mon(TRA)], 0);
  const GJ = await donSan('GF', 'GF-0008', [mon(TRA)], 0);
  const B1 = await donSan('BE', 'BE-0001', [mon(TRA)], 0);
  const B2 = await donSan('BE', 'BE-0002', [mon(TRA)], 0);
  const huy3 = await goi('PUT', `/orders/${G3}/cancel`, { ly_do_ma: 'san_huy' }, tk.manager);
  const thu4 = await goi('PUT', `/orders/${G4}/don-thu`, { pin: PIN }, tk.owner);
  if (huy3.status !== 200 || thu4.status !== 200) throw new Error(`dựng huỷ / thử: ${moTa(huy3)} · ${moTa(thu4)}`);
  for (const [id, luc] of [[G1, '2026-12-08T10:00:00'], [G2, '2026-12-07T00:00:00'], [G3, '2026-12-09T09:00:00'], [G4, '2026-12-10T11:00:00'],
    [S1, '2026-12-13T23:59:59'], [G5, '2026-12-14T00:00:00'], [G6, '2026-12-20T23:59:59'], [GW, '2026-12-02T10:00:00'], [GJ, '2027-01-02T10:00:00'],
    [B1, '2026-11-03T10:00:00'], [B2, '2026-11-10T10:00:00']]) await lui(id, luc);
  const q1 = await goi('POST', '/orders', { customer_name: 'Khách KENH', items: [mon(TRA)], payment_method: 'cash', cash_amount: 25000 }, tk.staff);
  const Q1 = q1.order?.id ?? q1.id ?? q1.data?.id;
  const ma = async (id) => (await mot('SELECT code FROM pos_orders WHERE id = ?', [id]))?.code;
  const maG1 = await ma(G1);

  // ═══ S · SỬA TRƯỚC: bất biến I6 / I22 trên dữ liệu thật ═══
  muc('[S] I6 cộng san_tra · I22 đơn sàn — chạy trên đơn sàn THẬT (đường POST /kenh/don, huỷ "Sàn huỷ", đơn thử)');
  const BB = doiSoat.BAT_BIEN;
  const chayBB = async (ten) => { try { return typeof BB[ten] === 'function' ? await BB[ten]((sql, a = []) => db.query(sql, a), {}) : [`không có ${ten}`]; } catch (e) { return ['SẬP: ' + e.message]; } };
  {
    const i6 = await chayBB('I6'), i22 = await chayBB('I22');
    k('S1 đơn sàn thật (hoàn tất · "Sàn huỷ" · đơn thử · sửa giá) + đơn quầy tiền mặt → I6 không dòng, I22 không dòng', i6.length === 0 && i22.length === 0, `I6 ${js(i6.slice(0, 3))} · I22 ${js(i22.slice(0, 3))}`);
    await db.run('UPDATE pos_orders SET cash_amount = 1 WHERE id = ?', [G1]);   // K26c của 1a: sửa tay tiền quầy của một đơn sàn
    const r = await goi('GET', '/reports/doi-soat?kieu=thang&ngay=2026-12-01', null, tk.owner);
    const dong = (r.do || []).find((l) => l.bat_bien === 'I22');
    k('S2 sửa tay cash_amount = 1 trên đơn sàn → Đối soát tháng 12 ĐỎ: dòng I22 "đơn <mã>: đơn sàn ghi tiền quầy (tiền mặt 1đ …)", có ngày, phạm vi kỳ',
      r.status === 200 && r.ket_qua === 'DO' && !!dong && dong.mo_ta.startsWith(`đơn ${maG1}: đơn sàn ghi tiền quầy (tiền mặt 1đ`) && !!dong.ngay && dong.pham_vi === 'ky',
      `${moTa(r)} ${js(dong)} · đỏ: ${(r.do || []).slice(0, 3).map((l) => l.bat_bien + ' ' + l.mo_ta).join(' | ')}`);
    await db.run('UPDATE pos_orders SET cash_amount = 0 WHERE id = ?', [G1]);
    const r2 = await goi('GET', '/reports/doi-soat?kieu=thang&ngay=2026-12-01', null, tk.owner);
    k('S3 hoàn lại → Đối soát tháng 12 không còn dòng I6 / I22 nào', r2.status === 200 && ![...(r2.do || []), ...(r2.cu || []), ...(r2.can_xem || [])].some((l) => ['I6', 'I22'].includes(l.bat_bien)),
      `${moTa(r2)} ${(r2.do || []).map((l) => l.bat_bien + ' ' + l.mo_ta).join(' | ').slice(0, 300)}`);
    const c089 = fs.readFileSync(path.join(MAY_CHU, 'nang_cap', '089_ban_kenh.js'), 'utf8');
    k('S4 chú thích bước 089 không còn "I6 … CHƯA cộng cột này" (chú thích là khẳng định — K1)', !/CHƯA cộng/.test(c089) && /I22/.test(c089));
  }

  // ═══ Q · ô giá / giảm quán nhận dấu ngàn ═══
  muc('[Q] soDong (client/src/pages/BanHang/kenh.js): "28.000" / "28,000" → 28000; "1,5" / "28.00" → báo lỗi, không đoán');
  {
    const KQ = await napQuay('pages', 'BanHang', 'kenh.js');
    const sd = (v) => (KQ.soDong ? KQ.soDong(v) : 'không có soDong');
    for (const [ten, v, mong] of [['Q1', '28.000', 28000], ['Q2', '28,000', 28000], ['Q3', '28', 28], ['Q4', '1.500.000', 1500000], ['Q5', '', 0],
      ['Q5b', '  21.000 ', 21000], ['Q5c', '0', 0],
      ['Q6', '1,5', null], ['Q7', '28.00', null], ['Q8', '028.000', null], ['Q9', '-5', null], ['Q10', 'abc', null], ['Q13', '1.500,000', null], ['Q13b', '28.0000', null],
      ['Q13c', '99999999999999999999', null]]) {
      k(`${ten} soDong(${js(v)}) → ${js(mong)}`, sd(v) === mong, KQ.loiNap || js(sd(v)));
    }
    const kenhQ = { id: 1, phi_pn: 250, thue_pn: 45 };
    const bang = { mon: { 1: 31000 }, co: {}, tp: {} };
    const gio = [{ product_id: 1, sx_product_type: null, sx_product_id: null, quantity: 1 }];
    const than = KQ.thanDonKenh ? KQ.thanDonKenh({ kenh: kenhQ, gio, maSan: 'GF1', tenKhach: '', giamGo: '10.000' }) : null;
    k('Q11 thân đơn sàn: ô giảm quán gõ "10.000" → giam_quan 10000 (không phải 10)', than?.giam_quan === 10000, KQ.loiNap || js(than));
    const duoc = (g) => (KQ.ghiDuocKenh ? KQ.ghiDuocKenh(bang, gio, 'GF1', g) : 'không có');
    k('Q12 ô giảm quán "1,5" → nút In không sáng (ghiDuocKenh false); "1.000" → sáng (K5)', duoc('1,5') === false && duoc('1.000') === true, `${duoc('1,5')} ${duoc('1.000')}`);
    k('Q12b lỗi ô giảm "1,5" = "Giảm quán chịu là số đồng nguyên từ 0"; "10.000" trên tổng 31.000 → không lỗi', KQ.loiGiam?.('1,5', 31000) === 'Giảm quán chịu là số đồng nguyên từ 0'
      && KQ.loiGiam?.('10.000', 31000) === '', `${KQ.loiGiam?.('1,5', 31000)} | ${KQ.loiGiam?.('10.000', 31000)}`);
    // soát vòng 1: ô "Giá riêng" ở Cài đặt › Kênh bán (CaiDatKenh.jsx) — ô tiền thứ hai của kênh, cùng lỗi "28.000" → 28đ (K4)
    const LOI_GR = { loi: 'Giá riêng là số đồng nguyên lớn hơn 0 (để trống = theo %)' };
    const gr = (v) => (KQ.docGiaRieng ? KQ.docGiaRieng(v) : 'không có docGiaRieng');
    for (const [ten, v, mong] of [['Q14', '28.000', { gia: 28000 }], ['Q14b', '1,500,000', { gia: 1500000 }], ['Q14c', '28000', { gia: 28000 }],
      ['Q14d', '', { gia: null }], ['Q14e', '   ', { gia: null }], ['Q14f', '0', LOI_GR], ['Q14g', '1,5', LOI_GR], ['Q14h', 'abc', LOI_GR], ['Q14i', '28.00', LOI_GR]]) {
      k(`${ten} docGiaRieng(${js(v)}) → ${js(mong)}`, js(gr(v)) === js(mong), KQ.loiNap || js(gr(v)));
    }
    // COMBO-1d (chủ quán 27.12): ô giá riêng dời sang mục "Bán trên sàn" (Kenh/BanTrenSan.jsx, hàm thanLuu) — cùng luật khoá như Q15 cũ.
    const bts = fs.existsSync(path.join(QUAY, 'src', 'pages', 'Kenh', 'BanTrenSan.jsx')) ? fs.readFileSync(path.join(QUAY, 'src', 'pages', 'Kenh', 'BanTrenSan.jsx'), 'utf8') : '';
    const thanBs = (bts.match(/export function thanLuu\(ds, sua\) \{([\s\S]*?)\n\}/) || [])[1] || '';
    // Q15 khoá GIÁ TRỊ GỬI ĐI (soát vòng 2 KENH-1b): `gia` gửi máy chủ đúng là `gia` của docGiaRieng trên chữ đang gõ — không ép số nào khác trên ô.
    k('Q15 thanLuu: { gia, loi } = docGiaRieng(go) (gán một lần), ô sai → trả loi (màn không hỏi PIN, không lưu), gửi nguyên { kenh_id, ban, gia }; không Number( / parseInt / parseFloat',
      /const \{ gia, loi \} = docGiaRieng\(go\);/.test(thanBs) && /if \(loi\) return \{ loi:/.test(thanBs) && /san\.push\(\{ kenh_id: x\.kenh_id, ban, gia \}\)/.test(thanBs)
      && !/\bgia\s*=[^=]|\bgia\s*:/.test(thanBs) && !/Number\(|parseInt|parseFloat/.test(thanBs) && /if \(!than\.loi\) setHoiPin\(\{[^\n]*, than \}\)/.test(bts), thanBs.slice(0, 400));
    const dongImport = (bts.match(/^import \{([^}]*)\} from '\.\.\/BanHang\/kenh';$/m) || [])[1] || '';
    k('Q15b BanTrenSan: docGiaRieng lấy từ import \'../BanHang/kenh\' (không hàm cùng tên trong file — đúng 3 lần: import + dangGo + thanLuu); kenhApi.luuBanSan( đúng 1 lần; trang chứa nó không có lối sửa giá thứ hai',
      /(^|,)\s*docGiaRieng\s*(,|$)/.test(dongImport) && (bts.match(/\bdocGiaRieng\b/g) || []).length === 3 && (bts.match(/kenhApi\.luuBanSan\(/g) || []).length === 1
      && !/giaRieng\(|luuBanSan/.test(fs.readFileSync(path.join(QUAY, 'src', 'pages', 'Kenh', 'CaiDatKenh.jsx'), 'utf8')),
      `import {${dongImport}} · docGiaRieng ×${(bts.match(/\bdocGiaRieng\b/g) || []).length}`);
  }

  // ═══ P · tem / phiếu pha chế đơn sàn có số nội bộ ═══
  muc('[P] Tem + phiếu pha chế đơn sàn: ô số sàn + số nội bộ nhỏ (GF0001); đơn quầy y nguyên');
  {
    const ds = await goi('GET', '/orders?limit=200', null, tk.manager);
    const dSan = (ds.orders || []).find((x) => x.id === G1);
    const dQuay = (ds.orders || []).find((x) => x.id === Q1);
    const IQ = await napQuay('utils', 'inPhieu.js');
    const ly = [{ product_id: 1, product_name: 'Trà', quantity: 1 }];
    const noiBo = String(dSan?.code || '').split('-').pop();
    const tem = IQ.dungTem ? IQ.dungTem({ ...dSan, items: ly }, {}, { khong_pha: [] })[0] : null;
    const pc = IQ.dungPhieuPhaChe ? IQ.dungPhieuPhaChe({ ...dSan, items: ly }, {}, { khong_pha: [] }) : null;
    k('P1 tem đơn sàn: ô số "GF GF-4821" + soNoiBo = số nội bộ của đơn (GF<4 số>)', /^GF\d{4}$/.test(noiBo) && tem?.ma === 'GF GF-4821' && tem?.soNoiBo === noiBo,
      IQ.loiNap || `${noiBo} ${js(chon(tem, ['ma', 'soNoiBo']))}`);
    k('P2 phiếu pha chế đơn sàn: ô số "GF GF-4821" + soNoiBo cùng số', pc?.ma === 'GF GF-4821' && pc?.soNoiBo === noiBo, js(chon(pc, ['ma', 'soNoiBo'])));
    const temQ = IQ.dungTem ? IQ.dungTem({ ...dQuay, items: ly }, {}, { khong_pha: [] })[0] : null;
    const pcQ = IQ.dungPhieuPhaChe ? IQ.dungPhieuPhaChe({ ...dQuay, items: ly }, {}, { khong_pha: [] }) : null;
    k('P3 đơn QUẦY: tem đúng các khoá (TEM-LY-2 thêm nhan · ngay · ly), phiếu đúng các khoá cũ (không soNoiBo), ô số = đuôi mã / mã đơn (K5)', !!dQuay
      && js(Object.keys(temQ || {})) === js(['kieu', 'rong', 'cao', 'ten', 'ghiChu', 'khach', 'nhan', 'ma', 'ngay', 'gio', 'stt', 'inLai', 'ly', 'chuInLai', 'dau', 'chan'])
      && js(Object.keys(pcQ || {})) === js(['kieu', 'ma', 'gio', 'dong', 'inLai']) && temQ.ma === String(dQuay.code).split('-').pop() && pcQ.ma === dQuay.code,
      `${js(Object.keys(temQ || {}))} ${js(Object.keys(pcQ || {}))}`);
    const VP = await veTep('components/InPhieu.jsx', 'VungTrang');
    const hTem = VP.ve({ viec: { loai: 'tem', trang: tem ? [tem] : [] } });
    const hPc = VP.ve({ viec: { loai: 'pha_che', kho: '80mm', trang: pc ? [pc] : [] } });
    const hQ = VP.ve({ viec: { loai: 'tem', trang: temQ ? [temQ] : [] } }) + VP.ve({ viec: { loai: 'pha_che', kho: '80mm', trang: pcQ ? [pcQ] : [] } });
    const coSo = (h) => new RegExp(`class="so-noi-bo"[^>]*>${noiBo}<`).test(h);
    k('P4 VẼ THẬT tem + phiếu pha chế đơn sàn (components/InPhieu.jsx): có ô "#GF GF-4821" và dòng số nội bộ nhỏ; đơn quầy không có dòng đó',
      hTem.includes('GF GF-4821') && coSo(hTem) && hPc.includes('GF GF-4821') && coSo(hPc) && !hQ.includes('so-noi-bo') && hQ.length > 100,
      VP.loi || `${hTem.slice(0, 300)} || ${hPc.slice(0, 300)}`);
  }

  // ═══ T · đơn sàn luôn 2 tờ ═══
  muc('[T] danhSachTo: đơn sàn luôn 2 tờ (bill túi + bill nội bộ) dù cài đặt 1 tờ; đơn quầy theo cài đặt');
  {
    const HQ = await napQuay('utils', 'hoaDon.js');
    const hSan = (await goi('GET', `/hoa-don/${G1}`, null, tk.staff)).hoa_don;
    const hQuay = (await goi('GET', `/hoa-don/${Q1}`, null, tk.staff)).hoa_don;
    k('T0 TEM-LY-2: hoá đơn quầy mang hoa_don.tem — đơn sàn ghi tên sàn, đơn quầy "quay"', hSan?.tem?.nhan === 'san' && hSan.tem.san === hSan.kenh.ten && hQuay?.tem?.nhan === 'quay', js([hSan?.tem, hQuay?.tem]));
    const lien = (ds) => js((ds || []).map((t) => t.lien));
    const dt = (...a) => (HQ.danhSachTo ? HQ.danhSachTo(...a) : null);
    k('T1 đơn sàn, cài đặt 1 tờ, lời gọi như in trình duyệt (settings, { inLai }) → [khach, luu]', !!hSan?.kenh && lien(dt(hSan, { invoice_so_to: '1' }, { inLai: false })) === js(['khach', 'luu']),
      HQ.loiNap || lien(dt(hSan, { invoice_so_to: '1' }, { inLai: false })));
    k('T2 đơn sàn, soTo 1 truyền thẳng (trạm in so_lien 1) → vẫn [khach, luu]', lien(dt(hSan, { invoice_so_to: '2' }, { soTo: 1 })) === js(['khach', 'luu']), lien(dt(hSan, {}, { soTo: 1 })));
    k('T3 đơn QUẦY cài đặt 1 tờ → [khach]; soTo 2 → [khach, luu] (K5)', !!hQuay && lien(dt(hQuay, { invoice_so_to: '1' }, {})) === js(['khach'])
      && lien(dt(hQuay, { invoice_so_to: '1' }, { soTo: 2 })) === js(['khach', 'luu']), lien(dt(hQuay, { invoice_so_to: '1' }, {})));
    const MK = await veTep('pages/BanHang/ManKetThuc.jsx');
    const orderSan = { id: G1, code: maG1, invoice_number: 'GF0001', total: 92000, customer_name: 'Khách GrabFood', items: [], kenh: { ten: 'GrabFood', tien_to: 'GF', ma_san: 'GF-4821' } };
    const orderQuay = { id: Q1, code: 'ORD-1', invoice_number: '001', total: 25000, customer_name: 'Khách lẻ', items: [] };
    const veMK = (order) => MK.ve({ don: { order, successInfo: { paymentMethod: order.kenh ? 'san' : 'cash', change: 0 } }, caiDatHoaDon: { invoice_so_to: '1' }, nhomTheoMa: {}, daIn: false });
    const hS = veMK(orderSan), hQ = veMK(orderQuay);
    k('T4 VẼ THẬT màn kết thúc đơn sàn (cài đặt 1 tờ): có tab "Tờ lưu", KHÔNG chip "1 tờ" / "2 tờ", nút "In hoá đơn (2 tờ)"', />Tờ lưu</.test(hS) && !/>1 tờ</.test(hS)
      && !/>2 tờ</.test(hS) && hS.includes('In hoá đơn (2 tờ)'), MK.loi || hS.slice(0, 600));
    k('T5 VẼ THẬT màn kết thúc đơn QUẦY (cài đặt 1 tờ): có chip "1 tờ", KHÔNG tab "Tờ lưu", nút "In hoá đơn (1 tờ)" (K5)', />1 tờ</.test(hQ) && !/>Tờ lưu</.test(hQ)
      && hQ.includes('In hoá đơn (1 tờ)'), MK.loi || hQ.slice(0, 600));
    // soát vòng 2 (MỘT vị từ): đọc đơn lỗi (BanHangMoi lấy dòng giỏ — không `kenh`) nhưng hoá đơn máy chủ có `kenh` → màn vẫn 2 tờ, khớp danhSachTo.
    const hL = MK.ve({ don: { order: { ...orderSan, kenh: undefined }, successInfo: { paymentMethod: 'san', change: 0 } }, caiDatHoaDon: { invoice_so_to: '1' }, nhomTheoMa: {}, daIn: false },
      { kq: hSan });
    k('T6 VẼ THẬT màn kết thúc: đơn thiếu `kenh` (đọc đơn lỗi) mà hoá đơn là đơn sàn → KHÔNG chip "1 tờ", nút "In hoá đơn (2 tờ)", có tab "Tờ lưu"', !!hSan?.kenh
      && !/>1 tờ</.test(hL) && hL.includes('In hoá đơn (2 tờ)') && />Tờ lưu</.test(hL), MK.loi || hL.slice(0, 600));
    // soát vòng 3 lỗi 3: tiêu đề cùng vị từ (đường song song sót ở vòng sửa 2) — tên kênh từ hoá đơn khi dòng giỏ không có `kenh`.
    // so ĐÚNG thẻ <h2> (bản hoá đơn sàn có dòng thật "Đã thanh toán qua GrabFood" — không dò cả màn)
    const h2 = (h) => (h.match(/<h2>([^<]*)<\/h2>/) || [])[1];
    k('T6b VẼ THẬT tiêu đề màn kết thúc đơn thiếu `kenh` mà hoá đơn là đơn sàn: <h2> "Đã ghi đơn GrabFood · #GF0001"; đơn sàn đủ `kenh` cùng tiêu đề; đơn quầy giữ "Đã thanh toán · đơn #001" (K5)',
      h2(hL) === 'Đã ghi đơn GrabFood · #GF0001' && h2(hS) === 'Đã ghi đơn GrabFood · #GF0001' && h2(hQ) === 'Đã thanh toán · đơn #001',
      `${h2(hL)} | ${h2(hS)} | ${h2(hQ)}`);
  }

  // ═══ N · nhãn "Sàn" ở mẫu in cũ (bản in dự phòng) ═══
  muc('[N] Mẫu in cũ (InvoicePreview — bản dự phòng khi GET /hoa-don lỗi): đơn sàn in "🛍 Sàn GrabFood", không chữ thô "san"');
  {
    const IP = await veTep('components/InvoicePrint.jsx');
    const orderSan = { id: G1, code: maG1, created_at: '2026-12-08T10:00:00', payment_method: 'san', total: 92000, subtotal: 102000, items: [], kenh: { ten: 'GrabFood', tien_to: 'GF', ma_san: 'GF-4821' } };
    const hIP = IP.ve({ order: orderSan, settings: {}, onClose: () => {} });
    k('N1 VẼ THẬT InvoicePrint đơn sàn (chưa có dữ liệu hoá đơn → bố cục cũ): dòng thanh toán "🛍 Sàn GrabFood", không ">san<"', hIP.includes('🛍 Sàn GrabFood') && !/>san</.test(hIP),
      IP.loi || (hIP.match(/Thanh toán:[^]{0,120}/) || [hIP.slice(0, 300)])[0]);
    const PV = await veTep('components/InvoicePreview.jsx');
    const cfg = { show: {}, align: {}, text: {} };
    const hPV = PV.ve({ config: cfg, orderData: { payment_method: 'san', kenh: { ten: 'ShopeeFood' }, items: [], customer: {} } });
    const hPV2 = PV.ve({ config: cfg, orderData: { payment_method: 'cash', items: [], customer: {} } });
    k('N1b VẼ THẬT InvoicePreview payment_method "san" + kenh ShopeeFood → "🛍 Sàn ShopeeFood"', hPV.includes('🛍 Sàn ShopeeFood') && !/>san</.test(hPV), PV.loi || hPV.slice(0, 300));
    k('N2 tiền mặt vẫn "💵 Tiền mặt" (nhãn cũ y nguyên)', hPV2.includes('💵 Tiền mặt'), hPV2.slice(0, 300));
  }

  // ═══ B · sổ sàn đã chuyển + báo cáo kênh ═══
  muc('[B] Sổ "sàn đã chuyển" theo tuần (chỉ thêm, chống bấm hai lần) + báo cáo kênh ngày / tuần / tháng');
  const demChuyen = () => so('SELECT COUNT(*) FROM pos_kenh_chuyen');
  const ghi = (tt, tuan, soTien, them = {}, the = tk.owner) => goi('POST', '/kenh/doi-soat', { kenh_id: kenh[tt]?.id, tuan_tu: tuan, so_tien: soTien, ma_gui: maGui(), ...them }, the);
  const bc = (qs, the = tk.owner) => goi('GET', '/kenh/bao-cao?' + qs, null, the);
  const dongBC = (r, tt, tu) => (r.dong || []).find((d) => d.kenh_id === kenh[tt]?.id && (!tu || d.ky_tu === tu));
  const COT = ['so_don', 'so_huy', 'tong_gia_kenh', 'giam_quan', 'tong', 'phi', 'thue', 'du_kien_ve', 'sua_gia'];
  {
    const tbl = await mot("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'pos_kenh_chuyen'").catch(() => null);
    let lan2 = 'chưa có bước';
    try {
      const buoc = require(path.join(MAY_CHU, 'nang_cap', '092_kenh_chuyen.js'));
      const truoc = await demChuyen();
      const tx = await db.beginTransaction();
      try { await buoc.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); throw e; }
      lan2 = (await demChuyen()) === truoc ? 'ok' : 'đổi dữ liệu';
    } catch (e) { lan2 = e.message; }
    k('B1 bước 092 có bảng pos_kenh_chuyen sau khi khởi động; chạy lại lần 2 không lỗi, không đổi dữ liệu', !!tbl?.sql && lan2 === 'ok', `${tbl?.sql} · ${lan2}`);
    const src = fs.existsSync(path.join(MAY_CHU, 'nang_cap', '092_kenh_chuyen.js')) ? fs.readFileSync(path.join(MAY_CHU, 'nang_cap', '092_kenh_chuyen.js'), 'utf8') : '';
    k('B1b bước 092 chỉ THÊM (không DROP / DELETE / UPDATE / UNIQUE)', !!src && !/\b(DROP|DELETE|UPDATE|UNIQUE)\b/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), src.slice(0, 200));
    // B26: sổ chỉ thêm — không câu nào trong server/ sửa / xoá dòng sổ chuyển (sửa số = thêm dòng mới)
    const sai = [], ghiThem = [];
    const quet = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') quet(p); } else if (/\.js$/.test(e.name)) {
      const s = fs.readFileSync(p, 'utf8'); if (/\b(UPDATE\s+pos_kenh_chuyen|DELETE\s+FROM\s+pos_kenh_chuyen|REPLACE\s+INTO\s+pos_kenh_chuyen)\b/i.test(s)) sai.push(path.relative(MAY_CHU, p));
      if (/INSERT\s+INTO\s+pos_kenh_chuyen/i.test(s)) ghiThem.push(path.relative(MAY_CHU, p)); } } };
    quet(MAY_CHU);
    k('B26 server/: có câu INSERT INTO pos_kenh_chuyen; không câu UPDATE / DELETE / REPLACE nào trên sổ chuyển', ghiThem.length > 0 && sai.length === 0, `thêm ${js(ghiThem)} · sai ${js(sai)}`);
    // B26 dò câu SQL viết thẳng — KHÔNG theo SQL dựng động (tên bảng trong danh sách: xoaTaiKhoan CHU_TU_DO, donThu BANG_THEO_DON…). Vì vậy khoá luôn
    // NƠI tên bảng xuất hiện: chỉ bước 092, kenh/duLieu.js, sao lưu, và xoá tài khoản ĐÚNG cột ghi_chu (ẩn danh chữ — không đụng tiền, soát vòng 2).
    // GIỚI HẠN (soát vòng 3): phép này dò TÊN bảng — không thấy đường lấy danh sách bảng từ sqlite_master (utils/chuanHoaGio: đổi giá trị TEXT đuôi Z sang
    // giờ VN, không đụng so_tien INTEGER) và không thấy tên ghép chuỗi.
    const coTen = [];
    const quet2 = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') quet2(p); } else if (/\.js$/.test(e.name)
      && fs.readFileSync(p, 'utf8').includes('pos_kenh_chuyen')) coTen.push(path.relative(MAY_CHU, p).split(path.sep).join('/')); } };
    quet2(MAY_CHU);
    const xtk26 = fs.existsSync(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js')) ? fs.readFileSync(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'), 'utf8') : '';
    k('B26b tên pos_kenh_chuyen chỉ ở bước 092 · kenh/duLieu.js · routes/backup.js · utils/xoaTaiKhoan.js (đúng một lần, đúng cột ghi_chu) · nút Bán thật (ban_that/, chủ quán bấm một lần) — không danh sách SQL động THEO TÊN nào khác (chuanHoaGio theo sqlite_master: ngoài phép dò)',
      js(coTen.sort()) === js(['ban_that/bang.js', 'ban_that/xoaThu.js', 'kenh/duLieu.js', 'nang_cap/092_kenh_chuyen.js', 'routes/backup.js', 'utils/xoaTaiKhoan.js'])
      && (xtk26.match(/pos_kenh_chuyen/g) || []).length === 1 && /\bpos_kenh_chuyen: \['ghi_chu'\],/.test(xtk26), js(coTen));
  }
  {
    const n0 = await demChuyen();
    const a = await ghi('GF', '2026-12-07', 80000);
    const b = await ghi('GF', '2026-12-07', 83765);
    const r = await bc('nhom=tuan&tu=2026-12-09&den=2026-12-09');
    const gf = dongBC(r, 'GF');
    k('B2 ghi GF tuần 07.12 80.000 rồi 83.765 → 2 dòng sổ; báo cáo dùng dòng MỚI NHẤT 83.765, lệch 0, không đỏ', a.status === 200 && b.status === 200 && (await demChuyen()) === n0 + 2
      && gf?.da_chuyen === 83765 && gf?.lech === 0 && gf?.do === false && gf?.chua_ghi === false, `${moTa(a)} ${moTa(b)} ${js(gf)}`);
    // soát vòng 3 lỗi 1: POST trả du_kien_ve theo vị từ tinh.vaoTien — tuần GF 07.12 có 1 đơn "Sàn huỷ" + 1 đơn thử, nên vị từ khác (gom huỷ / mọi đơn) ra số khác.
    // Số tay: G1 + G2 (hoàn tất) về 83.765 (= cột du_kien_ve của B4); 80.000 − 83.765 = −3.765 → đỏ; 83.765 → lệch 0, không đỏ.
    k('B2b lần ghi GF tuần 07.12 (tuần có đơn "Sàn huỷ"): POST trả du_kien_ve 83.765 · 80.000 → lệch −3.765 đỏ; 83.765 → lệch 0 không đỏ',
      a.du_kien_ve === 83765 && a.lech === -3765 && a.do === true && b.du_kien_ve === 83765 && b.lech === 0 && b.do === false,
      `a ${a.du_kien_ve}/${a.lech}/${a.do} · b ${b.du_kien_ve}/${b.lech}/${b.do}`);
    k('B25 dòng sổ: luc giờ VN dạng YYYY-MM-DDTHH:mm:ss, người ghi, số nguyên', MAU_GIO.test(b.chuyen?.luc || '') && b.chuyen?.so_tien === 83765 && !!b.chuyen?.nguoi
      && b.chuyen?.tuan_tu === '2026-12-07', js(b.chuyen));
    // B4: tuần T1 — số tay từng ô
    const gfMong = { so_don: 2, so_huy: 1, tong_gia_kenh: 133000, giam_quan: 10000, tong: 123000, phi: 33250, thue: 5985, du_kien_ve: 83765, sua_gia: { so_dong: 0, chenh: 0 } };
    k('B4 tuần T1 GrabFood: 2 đơn · 1 huỷ · giá kênh 133.000 · giảm 10.000 · khách trả 123.000 · phí 33.250 · thuế 5.985 · về 83.765 · kỳ 07→13.12',
      r.status === 200 && r.nhom === 'tuan' && r.tu === '2026-12-07' && r.den === '2026-12-13' && js(chon(gf, COT)) === js(gfMong) && gf?.ky_tu === '2026-12-07' && gf?.ky_den === '2026-12-13',
      `${moTa(r)} ${r.tu}→${r.den} ${js(chon(gf, COT))}`);
    k('B5 đơn "Sàn huỷ" chỉ đếm cột huỷ (không vào tiền); đơn thử không đếm ở đâu (so_don 2, so_huy 1)', gf?.so_don === 2 && gf?.so_huy === 1 && gf?.tong === 123000, js(chon(gf, COT)));
    const n1 = await demChuyen();
    const c1 = await ghi('SF', '2026-12-07', 20750);
    const c2 = await ghi('SF', '2026-12-07', 22750);
    const c3 = await ghi('SF', '2026-12-07', 22751);
    const c4 = await ghi('SF', '2026-12-07', 20749);
    k('B12 ngưỡng lệch 1.000đ: −1.000 / +1.000 → không đỏ; +1.001 / −1.001 → đỏ (trả ngay ở lần ghi)', [c1, c2, c3, c4].every((x) => x.status === 200)
      && js([c1, c2, c3, c4].map((x) => [x.du_kien_ve, x.lech, x.do])) === js([[21750, -1000, false], [21750, 1000, false], [21750, 1001, true], [21750, -1001, true]])
      && (await demChuyen()) === n1 + 4, js([c1, c2, c3, c4].map((x) => [x.status, x.code, x.du_kien_ve, x.lech, x.do])));
    const r2 = await bc('nhom=tuan&tu=2026-12-07&den=2026-12-13');
    const sf = dongBC(r2, 'SF');
    const sfMong = { so_don: 1, so_huy: 0, tong_gia_kenh: 30000, giam_quan: 0, tong: 30000, phi: 6900, thue: 1350, du_kien_ve: 21750, sua_gia: { so_dong: 1, chenh: 10000 } };
    k('B4b tuần T1 ShopeeFood: 1 đơn (13.12 23:59:59) · giá đã sửa 30.000 · phí 6.900 · thuế 1.350 · về 21.750 · sửa giá 1 dòng chênh 10.000; chuyển 20.749 lệch −1.001 ĐỎ',
      js(chon(sf, COT)) === js(sfMong) && sf?.da_chuyen === 20749 && sf?.lech === -1001 && sf?.do === true, js(sf));
    const xs = await ghi('XS', '2026-12-07', 5000);
    const r3 = await bc('nhom=tuan&tu=2026-12-07&den=2026-12-07');
    const xsD = dongBC(r3, 'XS');
    k('B19 kênh ĐÃ TẮT (Xanh SM Ngon) vẫn ghi được số chuyển (tiền tuần cũ vẫn về) (K5)', xs.status === 200 && Number(kenh.XS.bat) === 0, moTa(xs));
    k('B24b tuần KHÔNG đơn sàn mà có số chuyển 5.000 → vẫn có dòng kênh: 0 đơn, về 0, đã chuyển 5.000, lệch +5.000, đỏ', xsD?.so_don === 0 && xsD?.du_kien_ve === 0
      && xsD?.da_chuyen === 5000 && xsD?.lech === 5000 && xsD?.do === true, js(xsD));
    k('B20 dòng tuần có da_chuyen + lech; thứ tự dòng theo kênh (GrabFood → ShopeeFood → Xanh SM Ngon)', js((r3.dong || []).map((d) => d.ten)) === js(['GrabFood', 'ShopeeFood', 'Xanh SM Ngon'])
      && (r3.dong || []).every((d) => 'da_chuyen' in d && 'lech' in d), js((r3.dong || []).map((d) => d.ten)));
  }
  {
    const r = await bc('nhom=ngay&tu=2026-12-07&den=2026-12-07');
    const gf = dongBC(r, 'GF');
    k('B6 ngày 07.12: chỉ đơn của 07.12 (GrabFood 1 đơn 31.000 · về 21.855), không ShopeeFood', r.status === 200 && (r.dong || []).length === 1 && gf?.so_don === 1 && gf?.tong === 31000
      && gf?.du_kien_ve === 21855, js(r.dong));
    k('B21 kiểu ngày KHÔNG có da_chuyen / lech / do / chua_ghi', !!gf && !['da_chuyen', 'lech', 'do', 'chua_ghi'].some((x) => x in gf), js(Object.keys(gf || {})));
    const r7 = await bc(`nhom=tuan&tu=2026-12-07&den=2026-12-13&kenh_id=${kenh.SF.id}`);
    k('B7 lọc kenh_id ShopeeFood → chỉ dòng ShopeeFood', r7.status === 200 && (r7.dong || []).length === 1 && r7.dong[0].kenh_id === kenh.SF.id, js((r7.dong || []).map((d) => d.ten)));
    const t2 = await bc('nhom=tuan&tu=2026-12-14&den=2026-12-20');
    const g2 = dongBC(t2, 'GF');
    k('B8 biên tuần: T2 có đơn 14.12 00:00:00 + 20.12 23:59:59 (2 đơn · về 43.710); đơn 13.12 23:59:59 của ShopeeFood thuộc T1, không thuộc T2',
      g2?.so_don === 2 && g2?.du_kien_ve === 43710 && !dongBC(t2, 'SF'), js(t2.dong));
    k('B24 tuần T2 chưa ghi số chuyển → chua_ghi, không lệch, không đỏ', g2?.chua_ghi === true && g2?.lech == null && g2?.da_chuyen == null && g2?.do === false, js(g2));
    const ok366 = await bc('nhom=ngay&tu=2026-01-01&den=2027-01-01');
    const qua367 = await bc('nhom=ngay&tu=2026-01-01&den=2027-01-02');
    k('B8b khoảng 366 ngày → 200; 367 ngày → 400 BAO_CAO_SAI', ok366.status === 200 && qua367.status === 400 && qua367.code === 'BAO_CAO_SAI', `${moTa(ok366)} · ${moTa(qua367)}`);
    const nguoc = await bc('nhom=ngay&tu=2026-12-08&den=2026-12-07');
    k('B8c tu > den → 400 BAO_CAO_SAI', nguoc.status === 400 && nguoc.code === 'BAO_CAO_SAI', moTa(nguoc));
    const sai = await Promise.all(['nhom=ngay&tu=2026-13-01&den=2026-12-31', 'nhom=nam&tu=2026-12-01&den=2026-12-31', 'nhom=tuan&tu=2026-12-01&den=2026-12-31&kenh_id=abc',
      'nhom=ngay&tu=07/12/2026&den=2026-12-31'].map((q) => bc(q)));
    k('B8d ngày sai dạng / nhom lạ / kenh_id không phải số → 400 BAO_CAO_SAI (mỗi ca một lỗi)', sai.every((x) => x.status === 400 && x.code === 'BAO_CAO_SAI'), sai.map(moTa).join(' · '));
  }
  {
    // tháng: tuần thuộc tháng theo ngày BẮT ĐẦU (thứ Hai). Số tuần 28.12 (tương lai so với lúc viết bài) ghi thẳng vào sổ — dữ liệu dựng.
    const nw = await ghi('GF', '2026-11-30', 21855);
    await db.run("INSERT INTO pos_kenh_chuyen (kenh_id, tuan_tu, so_tien, ghi_chu, nguoi, luc) VALUES (?, '2026-12-28', 21855, NULL, 'thu', '2026-12-17T10:00:00')", [kenh.GF.id]).catch(() => {});
    const be1 = await ghi('BE', '2026-11-02', 25250);
    const be2 = await ghi('BE', '2026-11-09', 21250);
    const t12 = await bc('nhom=thang&tu=2026-12-01&den=2026-12-31');
    const g = dongBC(t12, 'GF');
    k('B22 tháng 12 GrabFood: 5 đơn · 1 huỷ · về 149.330 (theo ngày tạo); đã chuyển = tuần 07.12 (83.765) + tuần 28.12 (21.855) = 105.620 — KHÔNG tuần 30.11; lệch 0 (đơn 02.01 tính vào tuần 28.12)',
      nw.status === 200 && t12.status === 200 && t12.tu === '2026-12-01' && t12.den === '2026-12-31' && g?.so_don === 5 && g?.so_huy === 1 && g?.du_kien_ve === 149330
      && g?.da_chuyen === 105620 && g?.lech === 0 && g?.do === false, `${moTa(nw)} ${js(g)}`);
    const t11 = await bc('nhom=thang&tu=2026-11-15&den=2026-11-15');
    const g11 = dongBC(t11, 'GF'), b11 = dongBC(t11, 'BE');
    k('B22b tháng 11 GrabFood: 0 đơn trong tháng nhưng tuần 30.11 bắt đầu tháng 11 → đã chuyển 21.855, lệch 0 (dự kiến về của tuần gồm đơn 02.12)',
      t11.tu === '2026-11-01' && t11.den === '2026-11-30' && g11?.so_don === 0 && g11?.da_chuyen === 21855 && g11?.lech === 0 && g11?.do === false, js(g11));
    k('B23 tháng 11 beFood: một tuần +2.000, một tuần −2.000 → đã chuyển 46.500, về 46.500, lệch 0 nhưng ĐỎ (có tuần đỏ — không triệt tiêu)', be1.status === 200 && be2.status === 200
      && b11?.so_don === 2 && b11?.du_kien_ve === 46500 && b11?.da_chuyen === 46500 && b11?.lech === 0 && b11?.do === true, js(b11));
    const sf12 = dongBC(t12, 'SF'), xs12 = dongBC(t12, 'XS');
    k('B22c tháng 12: ShopeeFood lệch −1.001 đỏ; Xanh SM Ngon (không đơn) đã chuyển 5.000 lệch +5.000 đỏ', sf12?.lech === -1001 && sf12?.do === true && xs12?.da_chuyen === 5000
      && xs12?.lech === 5000 && xs12?.do === true && xs12?.so_don === 0, `${js(sf12)} ${js(xs12)}`);
  }
  {
    // chống bấm hai lần · hai người cùng bấm
    const n0 = await demChuyen();
    const m = maGui();
    const than = { kenh_id: kenh.BE.id, tuan_tu: '2026-11-16', so_tien: 100, ma_gui: m };
    const x1 = await goi('POST', '/kenh/doi-soat', than);
    const x2 = await goi('POST', '/kenh/doi-soat', than);
    k('B9 cùng ma_gui gửi nối tiếp → 1 dòng; lần 2 trả kết quả lần đầu, trung: true', x1.status === 200 && x2.status === 200 && x2.trung === true && (await demChuyen()) === n0 + 1
      && x2.chuyen?.id === x1.chuyen?.id, `${moTa(x1)} ${moTa(x2)} trung ${x2.trung}`);
    const m2 = maGui();
    const than2 = { kenh_id: kenh.BE.id, tuan_tu: '2026-11-16', so_tien: 200, ma_gui: m2 };
    const ss = await Promise.all([goi('POST', '/kenh/doi-soat', than2), goi('POST', '/kenh/doi-soat', than2)]);
    k('B10 cùng ma_gui gửi SONG SONG → đúng 1 dòng thêm', ss.every((x) => x.status === 200) && (await demChuyen()) === n0 + 2, ss.map(moTa).join(' · '));
    const hai = await Promise.all([goi('POST', '/kenh/doi-soat', { kenh_id: kenh.BE.id, tuan_tu: '2026-11-23', so_tien: 300, ma_gui: maGui() }, tk.owner),
      goi('POST', '/kenh/doi-soat', { kenh_id: kenh.BE.id, tuan_tu: '2026-11-23', so_tien: 400, ma_gui: maGui() }, tk.manager)]);
    const cuoi = await mot("SELECT so_tien FROM pos_kenh_chuyen WHERE kenh_id = ? AND tuan_tu = '2026-11-23' ORDER BY id DESC LIMIT 1", [kenh.BE.id]).catch(() => null);
    const rb = await bc('nhom=tuan&tu=2026-11-23&den=2026-11-29');
    k('B11 hai người cùng bấm (khác ma_gui, song song) → 2 dòng; báo cáo dùng dòng id lớn nhất', hai.every((x) => x.status === 200) && (await demChuyen()) === n0 + 4
      && !!cuoi && dongBC(rb, 'BE')?.da_chuyen === cuoi.so_tien, `${hai.map(moTa).join(' · ')} cuối ${js(cuoi)} bc ${js(dongBC(rb, 'BE'))}`);
  }
  {
    // kiểm thân POST — mỗi ca một lỗi, không dòng nào thêm
    const n0 = await demChuyen();
    const thieuMa = await goi('POST', '/kenh/doi-soat', { kenh_id: kenh.GF.id, tuan_tu: '2026-12-07', so_tien: 1 });
    k('B13 thiếu ma_gui → 400 KHOA_GUI_SAI, không dòng', thieuMa.status === 400 && thieuMa.code === 'KHOA_GUI_SAI' && (await demChuyen()) === n0, moTa(thieuMa));
    const thuBa = await ghi('GF', '2026-12-08', 1);
    const saiNgay = await ghi('GF', '2026-02-30', 1);
    k('B14 tuan_tu không phải thứ Hai (08.12 thứ Ba) / ngày không có (30.02) → 400 TUAN_SAI', thuBa.status === 400 && thuBa.code === 'TUAN_SAI' && saiNgay.status === 400
      && saiNgay.code === 'TUAN_SAI', `${moTa(thuBa)} · ${moTa(saiNgay)}`);
    const homNay = getToday();
    const tuanToi = addDaysToDateString(doiSoat.tinhKy('tuan', homNay).tu, 7);
    const tuanNay = doiSoat.tinhKy('tuan', homNay).tu;
    const tl = await ghi('GF', tuanToi, 1);
    k(`B15 tuần tương lai (${tuanToi}) → 400 TUAN_SAI`, tl.status === 400 && tl.code === 'TUAN_SAI', moTa(tl));
    for (const [ten, v] of [['-1', -1], ['1,5 (1.5)', 1.5], ['"abc"', 'abc'], ['"100" (chuỗi)', '100'], ['TRAN_KET + 1', doiSoat.TRAN_KET + 1], ['null', null]]) {
      const x = await ghi('XS', '2026-10-05', v);
      k(`B16 so_tien ${ten} → 400 DOI_SOAT_SO_TIEN_SAI (cùng mã sổ két — LUAT §2)`, x.status === 400 && x.code === 'DOI_SOAT_SO_TIEN_SAI', moTa(x));
    }
    k('B16z các ca sai không thêm dòng nào', (await demChuyen()) === n0, String(await demChuyen()));
    const k0 = await ghi('XS', '2026-10-05', 0);
    const kMax = await ghi('XS', '2026-10-05', doiSoat.TRAN_KET);
    const kNay = await ghi('XS', tuanNay, 0);
    k('B16a so_tien 0 và đúng TRAN_KET → 200; tuần hiện tại (thứ Hai ≤ hôm nay) → 200 (K5)', k0.status === 200 && kMax.status === 200 && kNay.status === 200, `${moTa(k0)} ${moTa(kMax)} ${moTa(kNay)}`);
    const g200 = await ghi('XS', '2026-10-05', 1, { ghi_chu: 'x'.repeat(200) });
    const g201 = await ghi('XS', '2026-10-05', 1, { ghi_chu: 'x'.repeat(201) });
    const gSo = await ghi('XS', '2026-10-05', 1, { ghi_chu: 5 });
    k('B16b ghi_chu 200 ký tự → 200; 201 ký tự / không phải chữ → 400 GHI_CHU_SAI', g200.status === 200 && g200.chuyen?.ghi_chu?.length === 200 && g201.status === 400
      && g201.code === 'GHI_CHU_SAI' && gSo.status === 400 && gSo.code === 'GHI_CHU_SAI', `${moTa(g200)} · ${moTa(g201)} · ${moTa(gSo)}`);
    const n1 = await demChuyen();
    const la = await ghi('GF', '2026-12-07', 1, { nguoi: 'gia' });
    const la2 = await ghi('GF', '2026-12-07', 1, { lech: 0 });
    k('B17 khoá lạ trong thân (nguoi / lech) → 400 CHUYEN_KHONG_NHAN, không dòng', la.status === 400 && la.code === 'CHUYEN_KHONG_NHAN' && la2.status === 400
      && la2.code === 'CHUYEN_KHONG_NHAN' && (await demChuyen()) === n1, `${moTa(la)} · ${moTa(la2)}`);
    const kk = await goi('POST', '/kenh/doi-soat', { kenh_id: 999999, tuan_tu: '2026-12-07', so_tien: 1, ma_gui: maGui() });
    const ks = await goi('POST', '/kenh/doi-soat', { kenh_id: String(kenh.GF.id), tuan_tu: '2026-12-07', so_tien: 1, ma_gui: maGui() });
    k('B18 kênh không có / kenh_id dạng chuỗi → 400 KENH_SAI, không dòng', kk.status === 400 && kk.code === 'KENH_SAI' && ks.status === 400 && ks.code === 'KENH_SAI'
      && (await demChuyen()) === n1, `${moTa(kk)} · ${moTa(ks)}`);
  }
  {
    // quyền: xem báo cáo + ghi sổ chuyển = view_reports (owner, manager; staff không)
    const n0 = await demChuyen();
    const s1 = await bc('nhom=tuan&tu=2026-12-07&den=2026-12-13', tk.staff);
    const s2 = await ghi('GF', '2026-12-07', 1, {}, tk.staff);
    k('QU1 nhân viên GET /kenh/bao-cao → 403', s1.status === 403, moTa(s1));
    k('QU2 nhân viên POST /kenh/doi-soat → 403, không dòng', s2.status === 403 && (await demChuyen()) === n0, moTa(s2));
    const m1 = await bc('nhom=tuan&tu=2026-12-07&den=2026-12-13', tk.manager);
    const m2 = await ghi('GF', '2026-12-07', 83765, {}, tk.manager);
    k('QU3 quản lý xem + ghi được (K5)', m1.status === 200 && m2.status === 200, `${moTa(m1)} · ${moTa(m2)}`);
    const v1 = await goi('GET', '/kenh/bao-cao?nhom=tuan', null, null);
    const v2 = await goi('POST', '/kenh/doi-soat', { kenh_id: kenh.GF.id, tuan_tu: '2026-12-07', so_tien: 1, ma_gui: maGui() }, null);
    k('QU4 không đăng nhập → 401 cả hai cửa', v1.status === 401 && v2.status === 401, `${moTa(v1)} · ${moTa(v2)}`);
  }
  {
    imLang();
    const r = await fetch(goc + '/backup/export-all', { headers: { Authorization: 'Bearer ' + tk.owner } });
    noiLai();
    let trang = [];
    if (r.ok) trang = XLSX.read(Buffer.from(await r.arrayBuffer()), { type: 'buffer' }).SheetNames;
    k('B3 sao lưu Excel có trang "Sàn đã chuyển"', trang.includes('Sàn đã chuyển'), `${r.status} ${js(trang.slice(-6))}`);
    const bk = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    const khong = (bk.match(/const BANG_KHONG_KHOI_PHUC = \[([\s\S]*?)\];/) || [])[1] || '';
    k('B3b pos_kenh_chuyen nằm trong danh sách KHÔNG khôi phục bằng file (sổ tiền)', khong.includes("'pos_kenh_chuyen'"));
    const xtk = fs.readFileSync(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'), 'utf8');
    const chuTuDo = (xtk.match(/const CHU_TU_DO = \{([\s\S]*?)\n\};/) || [])[1] || '';
    k('B3c xoá tài khoản khách: ghi chú sổ sàn chuyển (chữ tự do) nằm trong CHU_TU_DO như pos_doi_soat_ghi (soát vòng 1)', /\bpos_kenh_chuyen: \['ghi_chu'\]/.test(chuTuDo), chuTuDo.slice(-200));
  }

  // ═══ D · Đối soát tuần ═══
  muc('[D] Đối soát tuần: tiền sàn chuyển về mỗi kênh (dự kiến về · đã chuyển · lệch), lệch > 1.000đ → dòng ĐỎ');
  {
    const r = await goi('GET', '/reports/doi-soat?kieu=tuan&ngay=2026-12-09', null, tk.owner);
    const st = (tt) => (r.san_tuan || []).find((x) => x.kenh_id === kenh[tt].id);
    const KH = ['du_kien_ve', 'da_chuyen', 'lech', 'do', 'chua_ghi'];
    k('D1 tuần T1 GrabFood: dự kiến về 83.765 · đã chuyển 83.765 · lệch 0 · không đỏ', r.status === 200 && js(chon(st('GF'), KH)) === js({ du_kien_ve: 83765, da_chuyen: 83765, lech: 0, do: false, chua_ghi: false }),
      `${moTa(r)} ${js(r.san_tuan)}`);
    const san = (r.do || []).filter((l) => l.bat_bien === 'SAN');
    k('D2 ShopeeFood lệch −1.001 → dòng ĐỎ "Sàn ShopeeFood tuần 2026-12-07: chuyển 20.749đ, dự kiến về 21.750đ, lệch -1.001đ"; GrabFood (lệch 0) không có dòng',
      san.some((l) => l.mo_ta === 'Sàn ShopeeFood tuần 2026-12-07: chuyển 20.749đ, dự kiến về 21.750đ, lệch -1.001đ' && l.ngay === '2026-12-07') && !san.some((l) => /GrabFood/.test(l.mo_ta))
      && r.ket_qua === 'DO', js(san));
    k('D5 Xanh SM Ngon (không đơn sàn, có số chuyển 5.000) vẫn có trong san_tuan: về 0, lệch +5.000, đỏ; dòng đỏ "… lệch +5.000đ"', js(chon(st('XS'), KH)) === js({ du_kien_ve: 0, da_chuyen: 5000, lech: 5000, do: true, chua_ghi: false })
      && san.some((l) => l.mo_ta === 'Sàn Xanh SM Ngon tuần 2026-12-07: chuyển 5.000đ, dự kiến về 0đ, lệch +5.000đ'), js(st('XS')));
    const r2 = await goi('GET', '/reports/doi-soat?kieu=tuan&ngay=2026-12-16', null, tk.owner);
    const g2 = (r2.san_tuan || []).find((x) => x.kenh_id === kenh.GF.id);
    k('D1b tuần T2 GrabFood chưa ghi → chua_ghi, không dòng đỏ SAN', r2.status === 200 && g2?.chua_ghi === true && g2?.du_kien_ve === 43710 && g2?.lech == null
      && !(r2.do || []).some((l) => l.bat_bien === 'SAN'), js(g2));
    const r3 = await goi('GET', '/reports/doi-soat?kieu=ngay&ngay=2026-12-08', null, tk.owner);
    k('D3 kiểu ngày: không san_tuan, không dòng SAN (dòng "Đơn sàn" của 1a vẫn còn)', r3.status === 200 && !('san_tuan' in r3) && !(r3.do || []).some((l) => l.bat_bien === 'SAN')
      && (r3.tien?.don_san || []).some((x) => x.ten === 'GrabFood'), js(Object.keys(r3)));
    const DS = await veTep('components/DoiSoat.jsx');
    const h1 = DS.ve({}, { kq: r }), h2 = DS.ve({}, { kq: r2 }), h3 = DS.ve({}, { kq: r3 });
    k('D4 VẼ THẬT màn Đối soát tuần: "GrabFood · dự kiến về 83.765đ · sàn đã chuyển 83.765đ · lệch 0đ" và "ShopeeFood · … lệch -1.001đ"; tuần T2 "chưa ghi số sàn chuyển"; kiểu ngày không thẻ',
      h1.includes('GrabFood · dự kiến về 83.765đ · sàn đã chuyển 83.765đ · lệch 0đ') && h1.includes('ShopeeFood · dự kiến về 21.750đ · sàn đã chuyển 20.749đ · lệch -1.001đ')
      && h2.includes('GrabFood · dự kiến về 43.710đ · chưa ghi số sàn chuyển') && !h3.includes('sàn đã chuyển') && !h3.includes('chưa ghi số sàn chuyển'),
      DS.loi || (h1.match(/Sàn chuyển về[^]{0,300}/) || [h1.slice(0, 300)])[0]);
  }

  // ═══ U · màn Báo cáo › Kênh bán ═══
  muc('[U] Màn Báo cáo: tab "Kênh bán" + thẻ "Sàn (trả sau)" ở báo cáo ngày (vẽ thật)');
  {
    const RP = await veTep('pages/Reports.jsx');
    const hTab = RP.ve({}, { q: 'tab=kenh' }), hDaily = RP.ve({}, { q: '' });
    k('U1 Báo cáo có nút "Kênh bán"; mở ?tab=kenh → vẽ màn báo cáo kênh (tiêu đề "Báo cáo kênh bán"); tab mặc định không vẽ', />Kênh bán</.test(hDaily)
      && hTab.includes('Báo cáo kênh bán') && !hDaily.includes('Báo cáo kênh bán'), RP.loi || hTab.slice(0, 300));
    const d8 = await goi('GET', '/reports/daily?date=2026-12-08', null, tk.owner);
    const d1 = await goi('GET', '/reports/daily?date=2026-12-01', null, tk.owner);
    const h8 = RP.ve({}, { kq: d8, tat: true }), h1 = RP.ve({}, { kq: d1, tat: true });
    const tien92 = '92.000đ'; // LOI-NHO-1 C: tiền luôn dạng vi-VN (dinhDangTien), không theo locale máy
    k(`U2 báo cáo ngày 08.12 có thẻ "Sàn (trả sau)" = san_revenue ${tien92}`, Number(d8.order_stats?.san_revenue) === 92000
      && new RegExp(`Sàn \\(trả sau\\)</div><div[^>]*>${tien92.replace(/[.,]/g, '\\$&')}<`).test(h8), `${d8.order_stats?.san_revenue} ${(h8.match(/Sàn \(trả sau\)[^]{0,120}/) || [''])[0]}`);
    k('U3 ngày không đơn sàn (01.12) → không thẻ "Sàn (trả sau)" (thẻ ngày khác vẫn vẽ)', d1.status === 200 && !h1.includes('Sàn (trả sau)') && h1.includes('Tiền mặt'), h1.slice(0, 200));
    const BK = await veTep('pages/Kenh/BaoCaoKenh.jsx');
    const tuan = await bc('nhom=tuan&tu=2026-12-07&den=2026-12-13');
    const thang = await bc('nhom=thang&tu=2026-12-01&den=2026-12-31');
    const hT = BK.ve({}, { kq: tuan }), hM = BK.ve({}, { kq: thang });
    const oNhap = (h) => (h.match(/placeholder="Sàn đã chuyển"/g) || []).length;
    k('U4 VẼ THẬT báo cáo kênh TUẦN: mỗi dòng (3 kênh) một ô "Sàn đã chuyển" + nút Lưu; dòng ShopeeFood lệch đỏ (lớp kenh-lech-do) "-1.001đ"; dòng GrabFood không đỏ',
      oNhap(hT) === 3 && (hT.match(/>Lưu</g) || []).length === 3 && /class="kenh-lech-do"[^>]*>-1\.001đ</.test(hT) && !/class="kenh-lech-do"[^>]*>0đ</.test(hT)
      && hT.includes('83.765đ') && hT.includes('Đã sửa giá: 1 dòng · chênh 10.000đ'), BK.loi || hT.slice(0, 600));
    k('U4b báo cáo kênh THÁNG: không ô nhập (chỉ xem), vẫn có cột đã chuyển / lệch', oNhap(hM) === 0 && !/>Lưu</.test(hM) && hM.includes('105.620đ'), hM.slice(0, 400));
    // soát vòng 3 lỗi 5: ngưỡng trong lời giải thích đọc kq.lech_to_do của máy chủ (không số cứng) — vẽ với ngưỡng khác 1.000 phải hiện đúng số đó.
    const hN = BK.ve({}, { kq: { ...tuan, lech_to_do: 2500 } });
    k('U4c lời dưới bảng: máy chủ trả lech_to_do 1000 → "đỏ khi lệch quá 1.000đ"; vẽ với lech_to_do 2500 → "đỏ khi lệch quá 2.500đ" (không 1.000đ)',
      tuan.lech_to_do === 1000 && hT.includes('đỏ khi lệch quá 1.000đ') && hN.includes('đỏ khi lệch quá 2.500đ') && !hN.includes('đỏ khi lệch quá 1.000đ'),
      `${tuan.lech_to_do} · ${(hN.match(/đỏ khi lệch quá [^.]*\./) || [''])[0]}`);
  }

  sv.close();
  console.log(`\nTHỬ KENH-1b: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✗ BÀI SẬP:', e.stack || e.message); console.log(`\nTHỬ KENH-1b: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
