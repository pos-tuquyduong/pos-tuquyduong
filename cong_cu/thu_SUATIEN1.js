#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 *  THỬ SUA-TIEN-1 — sửa các lệch tiền thật KHOP-TIEN-1 tìm ra (chủ quán duyệt 23.12)
 *   P1 két khi dọn dữ liệu thử = công thức két Đối soát · P2 báo cáo ngày Σ cột = doanh thu · P3 App don_gia = giá gốc
 *   P10 phiên QR xét hạng + hạn mã theo giờ TẠO · Q4 giảm hạng THEO TỪNG LY · C1 mọi % làm tròn SỐ GIẢM · C5 điểm dự kiến trừ quà
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_SUATIEN1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/SUA-TIEN-1/dot_bien.py); client/src đọc từ <may-chu>/../.
 *  --goc: thư mục kho (mặc định thư mục cha của file này) — chạy bài HIỆN TẠI trên cây gốc khác (bằng chứng đỏ, bang_chung_do.txt).
 *  Khuôn thu_GIOVANG1.js: database.js thật + libsql thật trên kho TẠM, SX giả, giờ giả. Số mong đợi TÍNH TAY, ghi trong tên ca.
 *  Kế hoạch: viec/SUA-TIEN-1/ke_hoach.md (mục BỔ SUNG 23.12 cho Q4 / C1 / C5).
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const iGoc = process.argv.indexOf('--goc');
const GOC = path.resolve(iGoc > 0 ? process.argv[iGoc + 1] : path.join(__dirname, '..'));
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHO_GOC = path.join(MAY_CHU, '..');
const FILE_BAO_CAO = path.join(KHO_GOC, 'client', 'src', 'pages', 'Reports.jsx');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_suatien1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_suatien1_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_suatien1_kh_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (f) => { try { return await f(); } catch (e) { return { loi: e.message }; } };
const J = (x) => String(JSON.stringify(x) ?? 'undefined').slice(0, 300);

const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  const lech = ms - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const NGAY = '2027-03-10', NGAY_SAU = '2027-03-11';
const luc = (gio, ngay = NGAY) => datGio(DateGoc.parse(`${ngay}T${gio.length === 5 ? gio + ':00' : gio}+07:00`));

// ── Màn Báo cáo THẬT (Reports.jsx → TheCachTra) dựng bằng esbuild, mọi import khác thay bằng hàm rỗng (khuôn thu_DONTHU2.js dungMan) ──
async function dungTheCachTra() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  R.jsxs = R.jsx;
  globalThis.__ST1 = new Proxy(R, { get: (t, kk) => (kk in t ? t[kk] : () => null) });
  const rong = 'const f = () => null; module.exports = new Proxy(f, { get: (t, k) => (k === "__esModule" ? false : f) });';
  const kq = await esbuild.build({ stdin: { resolveDir: GOC, loader: 'js', contents: `export { TheCachTra } from ${JSON.stringify(FILE_BAO_CAO)};` },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (a.path === FILE_BAO_CAO ? undefined
        : { path: a.path, namespace: /^react(\/jsx-runtime)?$/.test(a.path) ? 'react' : 'rong' }));
      b.onLoad({ filter: /.*/, namespace: 'react' }, () => ({ contents: 'module.exports = globalThis.__ST1;', loader: 'js' }));
      b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: rong, loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.TheCachTra;
}
const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : typeof x === 'string' || typeof x === 'number' ? String(x)
  : x && typeof x === 'object' && x.props ? chu(x.props.children) : '');

async function main() {
  imLang();
  luc('10:00');
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require(path.join(GOC, 'cong_cu', 'gia_lap', 'monThu')).dungMonThu(db);
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'reports']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const donApp = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
  const donThu = require(path.join(MAY_CHU, 'utils', 'donThu.js'));
  const { tinhUuDai } = require(path.join(MAY_CHU, 'utils', 'uuDai.js'));
  const { giaHangMon, giaGioVang, tienDong } = require(path.join(MAY_CHU, 'utils', 'giaHang.js'));
  const { tienDaTraTheoDong } = require(path.join(MAY_CHU, 'utils', 'tienDaTra.js'));
  const { tienHangDiem, truDiemHoan } = require(path.join(MAY_CHU, 'utils', 'diemThat.js'));
  const { dungHoaDon } = require(path.join(MAY_CHU, 'routes', 'hoaDon.js'));
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const them = (bang, o) => db.run(`INSERT INTO ${bang} (${Object.keys(o).join(', ')}) VALUES (${Object.keys(o).map(() => '?').join(', ')})`, Object.values(o));
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0']]) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  const chuQuan = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const THE = jwt.sign({ userId: chuQuan.id }, process.env.JWT_SECRET, { expiresIn: '3650d' });
  const goi = async (method, url, body) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + THE } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };

  // ── Món: A 38.250 (topping T 7.000) · B 40.000 · D 50.000. Hạng "Bảy" 7 % ──
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 4');
  const [A, B, T, D] = sp;
  await db.run('UPDATE pos_products SET price = 38250, is_special_group = 0, topping_cho_mon = ? WHERE id = ?', [JSON.stringify([T.id]), A.id]);
  await db.run('UPDATE pos_products SET price = 40000, is_special_group = 0 WHERE id = ?', [B.id]);
  await db.run("UPDATE pos_products SET price = 7000, la_topping = 1, category = 'topping', is_special_group = 0 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET price = 50000, is_special_group = 0 WHERE id = ?', [D.id]);
  const dong = (p, sl = 1, x = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...x });
  const BAY = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Bảy thử', 100000, 7, 7, 96, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  let soSdt = 0;
  const khachMoi = async (hanHang) => {
    const s = '0937' + String(510000 + (++soSdt));
    await them('pos_customers', { phone: s, name: 'Khách ST ' + soSdt });
    if (hanHang) await them('pos_membership_purchases', { customer_phone: s, tier_id: BAY, tier_name: 'Bảy thử', price_paid: 100000, purchased_at: '2027-01-01T00:00:00', expires_at: hanHang });
    return s;
  };
  const tinh = (body) => goi('POST', '/orders/tinh-thu', body);
  const ban = async (body) => {
    const t = await tinh(body);
    const r = await goi('POST', '/orders', { ...body, payment_method: 'cash', cash_amount: t.total, cash_received: 200000 });   // khách đưa 200.000 (tổng lẻ → làm tròn tiền mặt, không đổi total)
    return r.order?.id ? mot('SELECT * FROM pos_orders WHERE id = ?', [r.order.id]) : { loi: `${r.status} ${r.code || ''} ${r.error || ''}` };
  };

  try {
    // ═════════ [A] Q4 + C1 — phép tính giá (hàm thuần) ═════════
    muc('[A] Q4 giảm hạng THEO TỪNG LY · C1 làm tròn SỐ GIẢM (nửa lên tới 1đ), rồi lấy giá trừ đi');
    const ud3 = tinhUuDai({ dong: [{ unit_price: 38250, quantity: 3, ti_le_hang: 7 }], ma: null, dungChung: false });
    k('A1 3 ly 38.250đ hạng 7 %: giảm/ly round(2.677,5) = 2.678 → giam_hang = 2.678 × 3 = 8.034, giá ly 35.572',
      ud3.giam_hang === 8034 && ud3.gia_hang[0] === 35572, `${ud3.giam_hang} ${ud3.gia_hang[0]}`);
    k('A2 giá menu (giaHangMon) 38.250đ hạng 7 % = 35.572 (đúng số khách trả một ly)', giaHangMon(38250, 7) === 35572, String(giaHangMon(38250, 7)));
    k('A3 ngưỡng .5 (K3): 38.240đ × 7 % = 2.676,8 → 2.677 → 35.563; 38.260đ × 7 % = 2.678,2 → 2.678 → 35.582',
      giaHangMon(38240, 7) === 35563 && giaHangMon(38260, 7) === 35582, `${giaHangMon(38240, 7)} ${giaHangMon(38260, 7)}`);
    const ud4 = tinhUuDai({ dong: [{ unit_price: 40000, quantity: 3, ti_le_hang: 10 }], ma: null, dungChung: false });
    k('A4 (K5) 3 ly 40.000đ hạng 10 % chia hết: giá ly 36.000, giảm 12.000 (y như trước)', ud4.giam_hang === 12000 && ud4.gia_hang[0] === 36000, `${ud4.giam_hang} ${ud4.gia_hang[0]}`);
    k('A5 C1 đợt 15 % trên 38.250đ: giảm round(5.737,5) = 5.738 → 32.512', giaHangMon(38250, 0, { pt: 15 }) === 32512, String(giaHangMon(38250, 0, { pt: 15 })));
    k('A6 C1 đợt 15 % + "+ Hạng" 7 % trên 38.250đ: đợt 32.512, hạng round(2.275,84) = 2.276 → 30.236',
      giaHangMon(38250, 7, { pt: 15, cong_hang: true }) === 30236, String(giaHangMon(38250, 7, { pt: 15, cong_hang: true })));
    k('A7 C1 Giờ vàng 15 % trên 38.250đ: giảm 5.738 → 32.512', giaGioVang(38250, { pt: 15 }) === 32512, String(giaGioVang(38250, { pt: 15 })));
    k('A8 (K5) Giờ vàng 20 % trên 30.000đ = 24.000; mức "giá còn lại" 5.000 trên 30.000đ = 25.000 (y như trước)',
      giaGioVang(30000, { pt: 20 }) === 24000 && giaGioVang(30000, { tru: 5000 }) === 25000, `${giaGioVang(30000, { pt: 20 })} ${giaGioVang(30000, { tru: 5000 })}`);
    const ud19 = tinhUuDai({ dong: [{ unit_price: 38250, quantity: 1, ti_le_hang: 15 }], ma: { loai: 'percent', gia_tri: 20, tran: 0, mot_mon: 0 }, dungChung: true });
    k('A9 P19 1 ly 38.250đ hạng 15 % + mã 20 % một món: hạng 5.738 → 32.512; mã round(6.502,4) = 6.502',
      ud19.giam_hang === 5738 && ud19.giam_ma === 6502, `${ud19.giam_hang} ${ud19.giam_ma}`);
    // C1 ở bản xem trước QUẦY (BanHang/tinh.js giaLuatB, utils/gioVang.js giaGioVangQuay) — cùng số máy chủ ở A2 / A5 / A6 / A7
    const qTinh = await thu(() => import(require('url').pathToFileURL(path.join(KHO_GOC, 'client', 'src', 'pages', 'BanHang', 'tinh.js')).href));
    const qGv = await thu(() => import(require('url').pathToFileURL(path.join(KHO_GOC, 'client', 'src', 'utils', 'gioVang.js')).href));
    const soQ = qTinh.giaLuatB && qGv.giaGioVangQuay ? [qTinh.giaLuatB(38250, 7, null), qTinh.giaLuatB(38250, 0, { pt: 15 }),
      qTinh.giaLuatB(38250, 7, { pt: 15, cong_hang: true }), qGv.giaGioVangQuay(38250, { pt: 15 })] : [J(qTinh), J(qGv)];
    k('A10 quầy xem trước 38.250đ: hạng 7 % → 35.572 · đợt 15 % → 32.512 · đợt 15 % + hạng 7 % → 30.236 · Giờ vàng 15 % → 32.512 (= máy chủ)',
      J(soQ) === J([35572, 32512, 30236, 32512]), J(soQ));

    // ═════════ [B] Q4 trên đơn thật: tổng, giá ly lưu, bill, hoàn theo dòng · P3 App don_gia ═════════
    muc('[B] Đơn 3 ly 38.250đ khách hạng 7 % — mọi nơi đọc cùng một số');
    const sB = await khachMoi('2099-12-31T23:59:59');
    const oB = await ban({ customer_phone: sB, customer_name: 'Khách ST B', items: [dong(A, 3)] });
    const dB = oB.id ? await db.query('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [oB.id]) : [];
    k('B1 tier_discount = 8.034, total = 114.750 − 8.034 = 106.716, tier_unit_price = 35.572',
      Number(oB.tier_discount) === 8034 && Number(oB.total) === 106716 && Number(dB[0]?.tier_unit_price) === 35572,
      `${oB.loi || ''} ${oB.tier_discount} ${oB.total} ${dB[0]?.tier_unit_price}`);
    const hdB = oB.id ? await thu(() => dungHoaDon(oB)) : {};
    k('B2 bill (dungHoaDon) dòng thanh_tien = 106.716 = tổng đơn; % hạng in 7', hdB.mon?.[0]?.thanh_tien === 106716 && hdB.khach?.phan_tram === 7,
      `${J(hdB.mon?.[0] ?? hdB)} ${hdB.khach?.phan_tram}`);
    const trB = oB.id ? await thu(() => tienDaTraTheoDong(db, oB)) : [];
    k('B3 tiền đã trả theo dòng (hoàn / đền / huỷ một dòng) = 106.716', Array.isArray(trB) && trB[0]?.da_tra === 106716, J(trB?.[0]?.da_tra ?? trB));
    // tienDong — MỘT hàm tiền dòng (điểm, hoàn / đền): giá Giờ vàng trước, rồi giá hạng, rồi giá gốc; × số lượng. Một dòng (B3) không lộ trọng số sai → gọi thẳng.
    const tdB = typeof tienDong !== 'function' ? 'giaHang.js chưa có tienDong'
      : [tienDong({ unit_price: 38250, tier_unit_price: 35572, quantity: 3 }), tienDong({ unit_price: 38250, flash_unit_price: 32512, tier_unit_price: 35572, quantity: 2 }),
        tienDong({ unit_price: 40000, quantity: 2 })];
    k('B3b tienDong: hạng 35.572 × 3 = 106.716 · Giờ vàng 32.512 × 2 = 65.024 (thắng giá hạng) · không giảm 40.000 × 2 = 80.000', J(tdB) === J([106716, 65024, 80000]), J(tdB));
    const ctB = oB.id ? await thu(() => donApp.chiTietDon(sB, oB.code)) : {};
    const mB = ctB?.mon?.[0];
    k('B4 P3 App chi tiết đơn đã trả: don_gia = giá GỐC 38.250, so_luong 3, thanh_tien 114.750 (don_gia × so_luong = thanh_tien)',
      mB?.don_gia === 38250 && mB?.so_luong === 3 && mB?.thanh_tien === 114750, J(mB ?? ctB));
    const sB2 = await khachMoi('2099-12-31T23:59:59');
    const oT = await ban({ customer_phone: sB2, customer_name: 'Khách ST T', items: [dong(A, 2, { topping: [{ product_id: T.id, so_phan: 1 }] })] });
    const ctT = oT.id ? await thu(() => donApp.chiTietDon(sB2, oT.code)) : {};
    const tT = ctT?.mon?.[0]?.topping?.[0];
    k('B5 P3 topping của đơn đã trả: don_gia = giá GỐC 7.000, so_phan 1 × 2 ly → thanh_tien 14.000',
      ctT?.mon?.[0]?.don_gia === 38250 && tT?.don_gia === 7000 && tT?.so_phan === 1 && tT?.thanh_tien === 14000, `${oT.loi || ''} ${J(ctT?.mon ?? ctT)}`);
    k('B6 P3 (bảo mật) khách khác đọc mã đơn của khách B → không thấy (null)', (await thu(() => donApp.chiTietDon(sB2, oB.code))) === null);
    const oK = await ban({ items: [dong(B, 2)] });
    const ctK = await thu(() => dungHoaDon(oK));
    k('B7 (K5) đơn không hạng 2 × 40.000đ: total 80.000, bill dòng 80.000', Number(oK.total) === 80000 && ctK.mon?.[0]?.thanh_tien === 80000, `${oK.total} ${J(ctK.mon)}`);

    // ═════════ [C] P2 báo cáo ngày + /sales ═════════
    muc('[C] P2 báo cáo ngày: Tiền mặt (gồm làm tròn) + CK + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu');
    let soMa = 0;
    const donTay = (o) => them('pos_orders', { code: 'ST1-' + (++soMa), payment_method: 'cash', status: 'completed', payment_status: 'paid', subtotal: o.total,
      cash_amount: 0, transfer_amount: 0, balance_amount: 0, parent_balance_amount: 0, debt_amount: 0, san_tra: 0, lam_tron: null, ...o });
    const N1 = '2027-03-01', N2 = '2027-03-02';
    await donTay({ created_at: N1 + 'T09:00:00', total: 42750, cash_amount: 42750, lam_tron: 250 });   // khách đưa 43.000, 250 vào ví
    await donTay({ created_at: N1 + 'T09:10:00', total: 30300, cash_amount: 30300, lam_tron: -300 });  // tròn xuống, khách đưa 30.000
    await donTay({ created_at: N1 + 'T09:20:00', total: 50000, transfer_amount: 50000, payment_method: 'transfer' });
    await donTay({ created_at: N1 + 'T09:30:00', total: 50000, balance_amount: 20000, parent_balance_amount: 30000, payment_method: 'balance' });
    await donTay({ created_at: N1 + 'T09:40:00', total: 40000, cash_amount: 25000, debt_amount: 15000, payment_status: 'partial' });   // đơn nợ cũ
    await donTay({ created_at: N1 + 'T09:50:00', total: 60000, san_tra: 60000, payment_method: 'san' });
    const r1 = await goi('GET', '/reports/daily?date=' + N1);
    const s1 = r1.order_stats || {};
    k('C1 /daily 01.03: cash_revenue = 43.000 + 30.000 + 25.000 = 98.000 (tiền mặt thực thu)', Number(s1.cash_revenue) === 98000, J(s1));
    k('C2 /daily: balance_revenue = ví khách 20.000 + ví mẹ 30.000 = 50.000; debt_revenue 15.000; lam_tron_revenue −50',
      Number(s1.balance_revenue) === 50000 && Number(s1.debt_revenue) === 15000 && Number(s1.lam_tron_revenue) === -50, J(s1));
    const cong1 = Number(s1.cash_revenue) + Number(s1.transfer_revenue) + Number(s1.balance_revenue) + Number(s1.san_revenue) + Number(s1.debt_revenue) - Number(s1.lam_tron_revenue);
    k('C3 /daily: 98.000 + 50.000 + 50.000 + 60.000 + 15.000 − (−50) = 273.050 = total_revenue', Number(s1.total_revenue) === 273050 && cong1 === 273050, `${cong1} ${s1.total_revenue}`);
    const r1s = await goi('GET', `/reports/sales?from=${N1}&to=${N1}`);
    const k1 = r1s.sales?.[0] || {}, t1 = r1s.totals || {};
    k('C4 /sales (K4) cùng ngày: kỳ cash 98.000 · balance 50.000 · debt 15.000 · lam_tron −50; tổng total_cash / total_balance / total_debt / total_lam_tron y vậy',
      [k1.cash, k1.balance, k1.debt, k1.lam_tron, t1.total_cash, t1.total_balance, t1.total_debt, t1.total_lam_tron].map(Number).join() === '98000,50000,15000,-50,98000,50000,15000,-50',
      `${J(k1)} ${J(t1)}`);
    await donTay({ created_at: N2 + 'T09:00:00', total: 42750, cash_amount: 42750, lam_tron: 250 });
    await donTay({ created_at: N2 + 'T09:10:00', total: 20000, transfer_amount: 20000, payment_method: 'transfer' });
    const r2 = await goi('GET', '/reports/daily?date=' + N2);
    k('C5 /daily 02.03 (chỉ tiền mặt + CK): cash_revenue + transfer_revenue = 43.000 + 20.000 = 63.000 = thuc_thu (khớp Đối soát)',
      Number(r2.order_stats?.cash_revenue) + Number(r2.order_stats?.transfer_revenue) === 63000 && Number(r2.thuc_thu) === 63000, `${J(r2.order_stats)} ${r2.thuc_thu}`);
    await donTay({ created_at: '2027-03-03T09:00:00', total: 30000, cash_amount: 30000 });
    const r3 = await goi('GET', '/reports/daily?date=2027-03-03');
    k('C6 (K5) ngày chỉ một đơn tiền mặt chẵn 30.000, không ví mẹ: cash 30.000, balance 0, debt 0, lam_tron 0',
      [r3.order_stats?.cash_revenue, r3.order_stats?.balance_revenue, r3.order_stats?.debt_revenue, r3.order_stats?.lam_tron_revenue].map(Number).join() === '30000,0,0,0', J(r3.order_stats));
    // Bảng tình huống: ngày có ĐƠN HOÀN — đơn hoàn tiền vẫn ở ngày bán (HOAN-TIEN-2), phần hoàn trừ ở doanh thu thuần; két = Đối soát
    const N4 = '2027-03-04';
    const idHoan = Number((await donTay({ created_at: N4 + 'T09:00:00', total: 42750, cash_amount: 42750, lam_tron: 250, status: 'refunded' })).lastInsertRowid);
    await them('pos_hoan_tien', { order_id: idHoan, yeu_cau_id: 990001, ma_don: 'ST1-hoan', ngay_ban: N4, so_tien: 42750, cach: 'tien_mat', nguoi: 'x', luc: N4 + 'T15:00:00' });
    await donTay({ created_at: N4 + 'T09:10:00', total: 20000, transfer_amount: 20000, payment_method: 'transfer' });
    const r4 = await goi('GET', '/reports/daily?date=' + N4);
    const s4 = r4.order_stats || {};
    const cong4 = ['cash', 'transfer', 'balance', 'san', 'debt'].reduce((t, x) => t + Number(s4[x + '_revenue']), 0) - Number(s4.lam_tron_revenue);
    k('C7 ngày có đơn hoàn 42.750 (khách đưa 43.000): Σ cột 43.000 + 20.000 − 250 = 62.750 = total_revenue; thuần 20.000; két 43.000 + 20.000 − 42.750 = 20.250 = thuc_thu',
      cong4 === 62750 && Number(s4.total_revenue) === 62750 && Number(r4.doanh_thu_thuan) === 20000 && Number(r4.thuc_thu) === 20250
      && Number(s4.cash_revenue) + Number(s4.transfer_revenue) - Number(r4.hoan_tra?.tong) === Number(r4.thuc_thu), `${cong4} ${J(s4)} ${r4.doanh_thu_thuan} ${r4.thuc_thu}`);

    const oHai = Number((await donTay({ created_at: '2027-03-05T09:00:00', total: 72512, cash_amount: 72512 })).lastInsertRowid);
    await them('pos_order_items', { order_id: oHai, product_id: A.id, product_name: 'A', quantity: 1, unit_price: 38250, flash_unit_price: 32512, total_price: 38250 });
    await them('pos_order_items', { order_id: oHai, product_id: B.id, product_name: 'B', quantity: 1, unit_price: 40000, total_price: 40000 });
    const trHai = await thu(async () => tienDaTraTheoDong(db, await mot('SELECT * FROM pos_orders WHERE id = ?', [oHai])));
    // (ca của nhóm [B] — đặt sau [C] vì dùng donTay)
    k('B3c tiền đã trả theo dòng, đơn HAI dòng (A Giờ vàng 32.512 + B 40.000 = 72.512): A 32.512 · B 40.000 (chia theo giá dòng tienDong, không theo giá gốc)',
      J(Array.isArray(trHai) ? trHai.map((x) => x.da_tra) : trHai) === J([32512, 40000]), J(trHai));

    // B3d / B3e (vòng sửa 4, chủ quán Q9): khoá hai chỗ GỌI tienDong trong diemThat.js — dòng hạng (bật điểm) + dòng 40.000 TẮT điểm; trọng số
    // phải là giá dòng (hạng 35.572), không phải giá gốc 38.250.
    const dongDiem = [{ product_id: A.id, unit_price: 38250, tier_unit_price: 35572, quantity: 1, tich_diem: 1 },
      { product_id: B.id, unit_price: 40000, quantity: 1, tich_diem: 0 }];
    const thd = await thu(async () => tienHangDiem(dongDiem, 75572));
    // tay: phần bật = 75.572 × 35.572 / (35.572 + 40.000) = 35.572 (giá gốc thì 75.572 × 38.250 / 78.250 = 36.940,6 → 36.940)
    k('B3d tiền tính điểm (tienHangDiem) đơn 75.572 = ly hạng 35.572 bật điểm + 40.000 tắt điểm → 35.572', thd === 35572, J(thd));
    const sDen = await khachMoi(null);
    const oDen = Number((await donTay({ created_at: '2027-03-06T09:00:00', total: 75572, cash_amount: 75572, customer_phone: sDen })).lastInsertRowid);
    await db.run('UPDATE pos_orders SET tien_hang_diem = 35572 WHERE id = ?', [oDen]);
    const lyDen = Number((await them('pos_order_items', { order_id: oDen, product_id: A.id, product_code: 'ST_DEN_A', product_name: 'A', quantity: 1, unit_price: 38250,
      tier_unit_price: 35572, total_price: 38250, tich_diem: 1 })).lastInsertRowid);
    await them('pos_order_items', { order_id: oDen, product_id: B.id, product_code: 'ST_DEN_B', product_name: 'B', quantity: 1, unit_price: 40000, total_price: 40000,
      tich_diem: 0, dong_cha_id: lyDen });
    const mocNap = (await mot("SELECT luc FROM pos_nang_cap WHERE ten = '014_nap'"))?.luc;
    await them('pos_point_transactions', { customer_phone: sDen, type: 'earn', points: 35, order_id: oDen, reason: 'ST đơn đền', created_by: 'thu_st', created_at: mocNap });
    await them('pos_balance_transactions', { customer_phone: sDen, type: 'compensation', amount: 37786, order_id: oDen, created_at: '2027-03-06T10:00:00' });
    await them('pos_damage_logs', { order_id: oDen, product_code: 'ST_DEN_A', quantity: 1, reason: 'ST', action: 'refund', refund_amount: 37786, created_at: '2027-03-06T10:00:00' });
    const truDen = await thu(async () => truDiemHoan(db, await mot('SELECT * FROM pos_orders WHERE id = ?', [oDen]), 'thu_st', '2027-03-06T10:00:00', 'ST đền'));
    // tay: theo mã ly = 35.572 + topping 40.000 = 75.572, phần tắt 40.000 → đền tắt = 37.786 × 40.000 / 75.572 = 20.000; đền bật 17.786;
    // trừ = ⌈35 × 17.786 / 35.572⌉ = ⌈17,5⌉ = 18 (giá gốc: tắt 19.315, bật 18.471 → ⌈18,17⌉ = 19)
    k('B3e đền 37.786đ cho ly hạng 35.572 + topping 40.000 tắt điểm (35 điểm) → trừ 18 điểm (phần đền chia theo giá dòng tienDong)', truDen === 18,
      `${mocNap} ${J(truDen)}`);

    // ═════════ [D] P2 màn Báo cáo (Reports.jsx TheCachTra) ═════════
    muc('[D] P2 màn Báo cáo — ô Trừ tài khoản, dòng làm tròn, ô Còn nợ, dòng chú thích');
    const The = await thu(dungTheCachTra);
    const ve = (s) => (typeof The === 'function' ? chu(The({ s, formatPrice: (n) => `[${n}]` })) : `KHÔNG DỰNG ĐƯỢC: ${J(The)}`);
    const v1 = ve({ cash_revenue: 98000, transfer_revenue: 50000, balance_revenue: 50000, san_revenue: 60000, debt_revenue: 15000, lam_tron_revenue: -50 });
    k('D1 có "Tiền mặt[98000]", "Chuyển khoản[50000]", "Trừ tài khoản[50000]", "Sàn (trả sau)[60000]", "Còn nợ[15000]"',
      ['Tiền mặt[98000]', 'Chuyển khoản[50000]', 'Trừ tài khoản[50000]', 'Sàn (trả sau)[60000]', 'Còn nợ[15000]'].every((x) => v1.includes(x)), v1);
    k('D2 dòng "gồm làm tròn −[50]" dưới Tiền mặt + dòng chú thích công thức ra Doanh thu',
      v1.includes('gồm làm tròn −[50]') && v1.includes('Tiền mặt + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu'), v1);
    const v2 = ve({ cash_revenue: 30000, transfer_revenue: 0, balance_revenue: 0, san_revenue: 0, debt_revenue: 0, lam_tron_revenue: 0 });
    k('D3 (K5) ngày không nợ / không làm tròn / không sàn: không có ô "Còn nợ", không dòng "làm tròn", không ô Sàn; vẫn có "Trừ tài khoản[0]"',
      // dò Ô (nhãn + số "[…]"), không dò chữ trơn — dòng chú thích công thức luôn có chữ "Sàn" và "Còn nợ"
      !v2.includes('Còn nợ[') && !v2.includes('gồm làm tròn') && !v2.includes('Sàn (trả sau)[') && v2.includes('Trừ tài khoản[0]') && v2.includes('Tiền mặt[30000]'), v2);
    const v3 = ve({ cash_revenue: 43000, transfer_revenue: 0, balance_revenue: 0, san_revenue: 0, debt_revenue: 0, lam_tron_revenue: 250 });
    k('D4 làm tròn lên +250 → "gồm làm tròn +[250]"', v3.includes('gồm làm tròn +[250]'), v3);

    // ═════════ [E] P1 két khi dọn dữ liệu thử ═════════
    muc('[E] P1 dọn dữ liệu thử — két "sẽ lệch" và giữ lại theo ĐÚNG công thức két của Đối soát');
    for (const ky of ['2027-01-15', '2027-01-25', '2027-02-01', '2027-02-10']) await them('pos_doi_soat_ghi', { loai: 'ket', ky, so_tien: 0, de_lai: 0, nguoi: 'x', luc: ky + 'T22:00:00' });
    const S1 = await khachMoi(null), S2 = await khachMoi(null), S3 = await khachMoi(null), S4 = await khachMoi(null);
    const idNap = Number((await donTay({ created_at: '2027-02-05T09:00:00', total: 200000, cash_amount: 200000, customer_phone: S1 })).lastInsertRowid);
    await them('pos_order_items', { order_id: idNap, product_id: -2000001, product_name: 'Nạp 200k', quantity: 1, unit_price: 200000, total_price: 200000 });
    await them('pos_balance_transactions', { customer_phone: S1, type: 'topup', amount: 220000, payment_method: 'cash', order_id: idNap, created_at: '2027-02-05T09:00:00' });
    const l1 = await thu(() => donThu.lietKe({ sdt: [S1] }));
    const g1 = l1.giu_lai || {};
    k('E1 gói nạp trả 200.000đ tiền mặt (vào TK 220.000): SĐT KHÔNG bị giữ vì "Nạp ví tiền mặt" (dòng nạp gắn đơn đã nằm ở tiền đơn)',
      !!g1.ly_do_sdt && !/Nạp ví tiền mặt/.test(g1.ly_do_sdt[S1] || ''), J(g1.ly_do_sdt ?? l1));
    k('E2 (K5) đơn gói nạp đó vẫn giữ vì "Tiền mặt của đơn rơi vào két ngày 2027-02-10"',
      (g1.don || []).some((d) => /Tiền mặt của đơn rơi vào két ngày 2027-02-10/.test(d.ly_do)), J(g1.don));
    await them('pos_balance_transactions', { customer_phone: S2, type: 'topup', amount: 50000, payment_method: 'cash', created_at: '2027-02-05T10:00:00' });
    const l2 = await thu(() => donThu.lietKe({ sdt: [S2] }));
    k('E3 (K5) nạp tay 50.000đ tiền mặt (không gắn đơn) → SĐT vẫn giữ "Nạp ví tiền mặt rơi vào két ngày 2027-02-10"',
      /Nạp ví tiền mặt rơi vào két ngày 2027-02-10/.test(l2.giu_lai?.ly_do_sdt?.[S2] || ''), J(l2.giu_lai ?? l2));
    await donTay({ created_at: '2027-01-20T09:00:00', total: 50000, cash_amount: 50000, customer_phone: S3, status: 'cancelled', huy_ly_do_ma: 'don_thu',
      cancelled_at: '2027-01-21T09:00:00' });
    const l3 = await thu(() => donThu.lietKe({ sdt: [S3] }));
    k('E4 đơn 50.000đ tiền mặt ĐÃ ĐÁNH DẤU ĐƠN THỬ: không bị giữ vì két (két Đối soát không tính đơn thử)',
      Array.isArray(l3.don) && l3.don.some((d) => d.customer_phone === S3) && !(l3.giu_lai?.don || []).some((d) => d.customer_phone === S3), J(l3.giu_lai ?? l3));
    const l4 = await thu(() => donThu.lietKe({ truoc_ngay: '2027-01-28' }));
    k('E5 dọn theo ngày trước 28.01 (chỉ có đơn thử): ket_se_lech = [] (két 25.01 không đổi)', Array.isArray(l4.ket_se_lech) && l4.ket_se_lech.length === 0, J(l4.ket_se_lech ?? l4));
    await donTay({ created_at: '2027-02-05T11:00:00', total: 30000, cash_amount: 30000, customer_phone: S4 });
    const l5 = await thu(() => donThu.lietKe({ sdt: [S4] }));
    k('E6 (K5) đơn 30.000đ tiền mặt thường → giữ "Tiền mặt của đơn rơi vào két ngày 2027-02-10"',
      (l5.giu_lai?.don || []).some((d) => d.customer_phone === S4 && /két ngày 2027-02-10/.test(d.ly_do)), J(l5.giu_lai ?? l5));
    const S5 = await khachMoi(null);
    await donTay({ created_at: '2027-02-05T12:00:00', total: 30000, cash_amount: 30000, customer_phone: S5, status: 'cancelled', cancelled_at: '2027-02-06T09:00:00' });
    const l8 = await thu(() => donThu.lietKe({ sdt: [S5] }));
    k('E8 (K5) đơn 30.000đ tiền mặt HUỶ kiểu cũ (trả tận tay) trong cùng kỳ két 10.02: +30.000 − 30.000 = 0 → KHÔNG giữ vì két (khoản trả ra mang dấu âm)',
      Array.isArray(l8.don) && l8.don.some((d) => d.customer_phone === S5) && !(l8.giu_lai?.don || []).some((d) => d.customer_phone === S5 && /két/.test(d.ly_do)),
      J(l8.giu_lai ?? l8));
    // Bảng tình huống "gói nạp tiền mặt rồi đánh dấu đơn thử": đánh dấu đơn thử = CHÍNH hàm huỷ (thu: true) → đơn nạp bị chặn TRƯỚC mọi câu ghi,
    // nên két chỉ còn đường dọn dữ liệu thử (E1). Khoá câu chặn đó (đã có từ NAP-1 — ca phải KHÔNG đổi).
    const huyNap = await thu(() => require(path.join(MAY_CHU, 'routes', 'orders.js')).huyDonTrongGiaoDich(db,
      { orderId: idNap, user: { role: 'owner', username: 'thu_st' }, body: {}, now: '2027-02-06T09:00:00', thu: true }));
    const ttNap = (await mot('SELECT status FROM pos_orders WHERE id = ?', [idNap]))?.status;
    k('E7 (K5) đánh dấu ĐƠN THỬ cho đơn gói nạp → 400 (tiền nạp không hoàn), đơn vẫn completed — két không đổi hai lần',
      huyNap?.loi?.status === 400 && ttNap === 'completed', `${J(huyNap?.loi ?? huyNap)} ${ttNap}`);

    // ═════════ [F] P10 phiên thu xét hạng + hạn mã theo giờ TẠO phiên ═════════
    muc('[F] P10 phiên thanh toán: hạng / hạn mã theo giờ TẠO phiên (như đợt, Giờ vàng, voucher)');
    const phien = async (tao, chot, don, ngayChot = NGAY) => {
      luc(tao);
      const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don }, 'thu_st'));
      luc(chot, ngayChot);
      imLang();
      const c = p.body?.phien ? await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat',
        { khachDua: 50000, nguoi: 'thu_st' })) : {};   // khách đưa tờ 50.000 (đủ cả khi làm tròn tiền mặt lên)
      noiLai();
      const o = c.body?.order?.id ? await mot('SELECT * FROM pos_orders WHERE id = ?', [c.body.order.id]) : null;
      return { p, c, o, tong: p.body?.phien?.tong };
    };
    const sH = await khachMoi(`${NGAY}T15:00:00`);
    const f1 = await phien('14:58', '15:02', { customer_phone: sH, customer_name: 'Khách ST H', items: [dong(B)] });
    k('F1 tạo phiên 14:58 lúc hạng 7 % còn (hết 15:00), chốt 15:02 → đơn 37.200 = tổng phiên, có giảm hạng 2.800',
      f1.tong === 37200 && Number(f1.o?.total) === 37200 && Number(f1.o?.tier_discount) === 2800, `${f1.tong} ${J(f1.o?.total ?? f1.c?.body ?? f1.c)}`);
    await them('pos_discount_codes', { code: 'ST10', discount_type: 'percent', discount_value: 10, min_order: 0, max_discount: 0, usage_limit: 0, used_count: 0,
      valid_to: NGAY, is_active: 1 });
    const f2 = await phien('23:58', '00:03', { items: [dong(B)], discount_code: 'ST10' }, NGAY_SAU);
    k('F2 mã hạn tới hết 10.03: tạo phiên 23:58 ngày 10, chốt 00:03 ngày 11 → đơn 36.000 = tổng phiên, mã ST10 ghi vào đơn',
      f2.tong === 36000 && Number(f2.o?.total) === 36000 && f2.o?.discount_code === 'ST10', `${f2.tong} ${J(f2.o ?? f2.c?.body ?? f2.c)}`);
    luc('09:00', NGAY_SAU);
    const f3 = await tinh({ items: [dong(B)], discount_code: 'ST10' });
    k('F3 (K5) đơn quầy KHÔNG phiên ngày 11 với mã hết hạn 10.03 → vẫn báo MA_KHONG_AP_DUNG, tổng 40.000', f3.ma_loi_code === 'MA_KHONG_AP_DUNG' && f3.total === 40000,
      `${f3.ma_loi_code} ${f3.total}`);
    luc('09:00');
    const f3b = await tinh({ items: [dong(B)], discount_code: 'ST10' });
    k('F3b (K5) đơn quầy KHÔNG phiên ngày 10 (mã còn hạn) → mã áp dụng, tổng 36.000', !f3b.ma_loi_code && f3b.total === 36000, `${f3b.ma_loi_code} ${f3b.total}`);
    const f4tao = await khachMoi(`${NGAY}T16:00:00`);
    const f4 = await phien('15:30', '15:33', { customer_phone: f4tao, customer_name: 'Khách ST K5', items: [dong(B)] });
    k('F4 (K5) phiên tạo và chốt khi hạng còn → đơn 37.200 như cũ', Number(f4.o?.total) === 37200, J(f4.o?.total ?? f4.c));
    const sE = await khachMoi(`${NGAY}T17:00:00`);
    luc('16:58');
    const pE = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: { customer_phone: sE, customer_name: 'Khách ST E', items: [dong(B)] } }, 'thu_st'));
    luc('17:02');
    const dongPE = pE.body?.phien ? await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [pE.body.phien.id]) : null;
    imLang();
    const haiLan = dongPE ? await Promise.all([1, 2].map(() => thu(() => giuCho.chotPhien({ ...dongPE }, 'tien_mat', { khachDua: 50000, nguoi: 'thu_st' })))) : [];
    noiLai();
    const soDonE = Number((await mot('SELECT COUNT(*) AS n FROM pos_orders WHERE customer_phone = ?', [sE]))?.n);
    const ttE = dongPE ? (await mot('SELECT trang_thai FROM pos_phien_thanh_toan WHERE id = ?', [dongPE.id]))?.trang_thai : null;
    k('F5 hai người cùng bấm chốt một phiên sau khi hạng hết → đúng MỘT đơn 37.200, phiên da_thu', soDonE === 1 && ttE === 'da_thu'
      && haiLan.filter((r) => r?.body?.order?.id).length === 1, `${soDonE} ${ttE} ${J(haiLan.map((r) => r?.status ?? r?.loi))}`);
    luc('10:00');

    // ═════════ [G] C5 điểm dự kiến trừ sẵn phần quà chào mừng ═════════
    muc('[G] C5 điểm dự kiến (tinh-thu — trường diem_du_kien; nơi hiện: App giỏ / báo giá, màn khách / quầy không hiện) = điểm cộng thật — trừ phần quà sẽ trả');
    const viQua = async (vi, qua, han) => { const s = await khachMoi(null); await them('pos_wallets', { phone: s, balance: vi, qua, qua_het_han: han }); return s; };
    const g1s = await viQua(20000, 20000, '2099-01-01T00:00:00');
    const gq1 = await tinh({ customer_phone: g1s, items: [dong(D)] });
    k('G1 giỏ 50.000đ, quà 20.000 còn hạn, ví 20.000 → điểm dự kiến (50.000 − 20.000) / 1.000 = 30', gq1.diem_du_kien === 30, `${gq1.diem_du_kien} ${gq1.total}`);
    const g2s = await viQua(5000, 20000, '2099-01-01T00:00:00');
    const gq2 = await tinh({ customer_phone: g2s, items: [dong(D)] });
    k('G2 quà 20.000 nhưng ví chỉ còn 5.000 khả dụng → quà trừ 5.000 → 45 điểm', gq2.diem_du_kien === 45, String(gq2.diem_du_kien));
    const g3s = await viQua(20000, 20000, '2027-03-01T00:00:00');
    const gq3 = await tinh({ customer_phone: g3s, items: [dong(D)] });
    k('G3 (K5) quà đã HẾT HẠN → không trừ, 50 điểm', gq3.diem_du_kien === 50, String(gq3.diem_du_kien));
    const g4s = await viQua(30000, 0, null);
    const gq4 = await tinh({ customer_phone: g4s, items: [dong(D)] });
    k('G4 (K5) ví 30.000 không quà → 50 điểm (y như trước)', gq4.diem_du_kien === 50, String(gq4.diem_du_kien));
    // C5 (K5): đơn KHÔNG trả bằng quà (mua thẻ hạng — donKhongDungQua) → điểm dự kiến KHÔNG trừ quà: bằng đúng khách cùng giỏ không có quà
    const theBay = { tier_id: BAY, so_thang: 3 };
    const g6s = await viQua(20000, 20000, '2099-01-01T00:00:00'), g6d = await viQua(20000, 0, null);
    const gq6 = await tinh({ customer_phone: g6s, membership_buy: theBay, items: [dong(D)] });
    const gq6d = await tinh({ customer_phone: g6d, membership_buy: theBay, items: [dong(D)] });
    k('G6 (K5) đơn mua thẻ hạng (không trả bằng quà) khách có quà 20.000 → điểm dự kiến = khách cùng giỏ không quà (> 0)',
      gq6.diem_du_kien > 0 && gq6.diem_du_kien === gq6d.diem_du_kien, `${gq6.diem_du_kien} ${gq6d.diem_du_kien} ${gq6.total} ${gq6.error || ''}`);
    // C5e: App báo giá cùng khách G1 — quà dùng được và điểm dự kiến từ CÙNG hàm quaSeTru (donApp.quaDungDuoc ↔ orders.js tinh-thu)
    const bgApp = await thu(() => donApp.baoGiaKhach({ id: 0, phone: g1s, name: 'Khách G1' },
      { cach_nhan: 'tai_quan', mon: [{ ma: `${D.sx_product_type}_${D.sx_product_id}`, so_luong: 1 }] }));
    k('G5 App báo giá cùng khách G1: qua_chao_mung_dung_duoc = 20.000, diem_du_kien = 30 (= quầy G1)',
      bgApp.status === 200 && bgApp.body?.qua_chao_mung_dung_duoc === 20000 && bgApp.body?.diem_du_kien === 30, J(bgApp.body ?? bgApp));

    // ═════════ [H] Đơn APP QR (datDon → phiên payOS → chotPhien như tiền về) — P3 trước / sau khi trả, P10 đường App ═════════
    muc('[H] Đơn App QR: Giờ vàng + topping xem trước và sau khi trả · hạng hết giữa lúc đặt và lúc tiền về');
    const payos = require(path.join(MAY_CHU, 'utils', 'payos.js'));   // cổng QR giả (khuôn thu_GIOVANG1.js): không gọi mạng
    payos.daCauHinh = () => true;
    payos.taoQr = async (a) => ({ qr: 'QR_GIA', checkout_url: 'https://gia/' + a.id });
    const maMon = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
    let soKhoa = 0;
    const datApp = async (sdt, mon, tao, chot) => {
      luc(tao);
      const kh = await mot('SELECT id, phone, name FROM pos_customers WHERE phone = ?', [sdt]);
      const than = { mon, cach_nhan: 'tai_quan' };
      imLang();
      const bg = await thu(() => donApp.baoGiaKhach(kh, than));
      const dv = await thu(() => donApp.datDon(kh, { ...than, khoa_gui: 'st1-app-khoa-' + String(++soKhoa).padStart(6, '0'), cach_tra: 'qr', tong_da_xem: bg.body?.tong }));
      noiLai();
      const ma = dv.body?.ma_don;
      const truoc = ma ? await thu(() => donApp.chiTietDon(sdt, ma)) : null;
      const dongP = await mot('SELECT p.* FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id WHERE a.phone = ? ORDER BY p.id DESC LIMIT 1', [sdt]);
      luc(chot);
      imLang();
      const c = dongP ? await thu(() => giuCho.chotPhien(dongP, 'payos', { nguoi: 'thu_st' })) : null;
      noiLai();
      const sau = ma ? await thu(() => donApp.chiTietDon(sdt, ma)) : null;
      const o = c?.body?.order?.id ? await mot('SELECT * FROM pos_orders WHERE id = ?', [c.body.order.id]) : null;
      return { bg, dv, truoc, sau, o, tong: dongP?.tong ?? dongP?.con_lai, c };
    };
    const bangNhau = (ds) => Array.isArray(ds) && ds.length > 0 && ds.every((m) => m.don_gia * m.so_luong === m.thanh_tien
      && (m.topping || []).every((t) => t.don_gia * t.so_phan * m.so_luong === t.thanh_tien));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', '08:00'], ['flash_end', '11:00'], ['flash_percent', '20'],
      ['flash_product_keys', JSON.stringify([maMon(A)])]]) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]);
    const sGv = await khachMoi(`${NGAY}T11:00:00`);
    const h1 = await datApp(sGv, [{ ma: maMon(A), so_luong: 2, topping: [{ ma: maMon(T), so_phan: 1 }] }], '10:58', '11:02');
    k('H1 (K5) đơn App QR Giờ vàng 20 % đặt 10:58, tiền về 11:02 (Giờ vàng hết 11:00): đơn = tổng phiên, có giảm Giờ vàng — không thành phiên lỗi',
      !!h1.o && Number(h1.o.total) === Number(h1.bg.body?.tong) && Number(h1.o.flash_discount) > 0, `${J(h1.bg.body?.tong)} ${J(h1.o?.total ?? h1.c?.body ?? h1.dv?.body ?? h1.dv)}`);
    k('H2 P3 đơn App CHƯA trả (Giờ vàng + topping): mọi dòng don_gia × so_luong = thanh_tien (topping × so_phan × số ly)', bangNhau(h1.truoc?.mon), J(h1.truoc?.mon ?? h1.truoc));
    const billH3 = (Array.isArray(h1.sau?.hoa_don) ? h1.sau.hoa_don : []).map((x) => `${x.trai}|${x.phai}`).join(' ; ');   // chữ đủ (J cắt 300 ký tự)
    k('H3 P3 cùng đơn ĐÃ trả: mọi dòng don_gia × so_luong = thanh_tien; don_gia ly = giá GỐC 38.250, topping 7.000 (Giờ vàng: giam tổng = flash_discount + dòng bill "Giảm Giờ vàng")',
      bangNhau(h1.sau?.mon) && h1.sau.mon[0].don_gia === 38250 && h1.sau.mon[0].topping?.[0]?.don_gia === 7000
      && Number(h1.sau.giam) === Number(h1.o?.flash_discount) && Number(h1.sau.giam) > 0 && billH3.includes(`Giảm Giờ vàng|−${Number(h1.o?.flash_discount).toLocaleString('vi-VN')}đ`),
      `${J(h1.sau?.mon ?? h1.sau)} giam=${h1.sau?.giam} bill=${billH3}`);
    for (const key of ['flash_enabled']) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, 'false']);
    const sHa = await khachMoi(`${NGAY}T15:00:00`);
    const h4 = await datApp(sHa, [{ ma: maMon(B), so_luong: 1 }], '14:58', '15:02');
    k('H4 P10 đường App: đặt QR 14:58 lúc hạng 7 % còn (hết 15:00), tiền về 15:02 → đơn 37.200 = báo giá, có giảm hạng 2.800 (không thành phiên lỗi)',
      Number(h4.bg.body?.tong) === 37200 && Number(h4.o?.total) === 37200 && Number(h4.o?.tier_discount) === 2800,
      `${J(h4.bg.body?.tong)} ${J(h4.o?.total ?? h4.c?.body ?? h4.dv?.body ?? h4.dv)}`);
    // LUAT §9.4 — phiên QR tạo TRƯỚC khi triển khai (tổng tính theo công thức cũ), chốt SAU. Dựng bằng cách ghi lại tổng cũ vào dòng phiên.
    // F7 (K5): lệch ≤ 1đ → cổng orders.js chấp nhận → đơn tổng MỚI (cột tiền mặt giữ số phiên cũ, lệch 1đ). F6: lệch 2đ → bị từ chối, phiên 'loi',
    // KHÔNG đơn. Tiền QR về sau đó (thanh-toan.js xuLyTienVe, không ca chạy ở đây): phiên QUẦY → "chưa khớp" ở Đối soát (KHÔNG vào ví, dù có SĐT);
    // phiên App có SĐT → vào ví. Ghi lại hành vi thật, cách xử lý chờ chủ quán (trang_thai ## Câu hỏi Q8).
    const phienCu = async (don, tongCu) => {
      luc('10:00');
      const p = await thu(() => giuCho.taoPhien({ cach: 'tien_mat', don }, 'thu_st'));
      const id = p.body?.phien?.id;
      if (!id) return { p };
      const moi = Number((await mot('SELECT tong FROM pos_phien_thanh_toan WHERE id = ?', [id]))?.tong);
      await db.run('UPDATE pos_phien_thanh_toan SET tong = ?, con_lai = con_lai + ? WHERE id = ?', [tongCu, tongCu - moi, id]);
      luc('10:02');
      imLang();
      const c = await thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [id]), 'tien_mat', { khachDua: 200000, nguoi: 'thu_st' }));
      noiLai();
      const tt = (await mot('SELECT trang_thai, order_id FROM pos_phien_thanh_toan WHERE id = ?', [id])) || {};
      const o = c.body?.order?.id ? await mot('SELECT * FROM pos_orders WHERE id = ?', [c.body.order.id]) : null;
      return { moi, c, tt, o };
    };
    const sCu = await khachMoi('2099-12-31T23:59:59');
    const f7 = await phienCu({ customer_phone: sCu, customer_name: 'Khách ST cũ', items: [dong(A, 3)] }, 106717);   // công thức cũ (giảm hạng theo dòng): 114.750 − 8.033
    k('F7 (K5) phiên tạo trước nâng cấp 3 ly hạng 7 %: tổng cũ 106.717, mới 106.716 (lệch 1đ) → chốt ĐƯỢC, đơn 106.716, phiên da_thu',
      f7.moi === 106716 && Number(f7.o?.total) === 106716 && f7.tt.trang_thai === 'da_thu', `${f7.moi} ${J(f7.o?.total ?? f7.c?.body ?? f7.p)} ${f7.tt.trang_thai}`);
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_percent', '15']]) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]);
    const f6 = await phienCu({ items: [dong(A, 2)] }, 65026);   // công thức cũ (làm tròn GIÁ Giờ vàng): 32.513 × 2
    const soDonF6 = f6.tt.order_id;
    k('F6 (hành vi thật, chờ chủ quán) phiên tạo trước nâng cấp 2 ly Giờ vàng 15 %: tổng cũ 65.026, mới 65.024 (lệch 2đ) → chốt bị TỪ CHỐI 400, phiên "loi", KHÔNG có đơn',
      f6.moi === 65024 && f6.c?.status === 400 && f6.tt.trang_thai === 'loi' && soDonF6 == null, `${f6.moi} ${f6.c?.status} ${f6.tt.trang_thai} ${soDonF6} ${J(f6.c?.body ?? f6.p)}`);
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('flash_enabled', 'false')");
    luc('10:00');
  } finally {
    datGio(null);
  }

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  console.log(`  Tổng ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { datGio(null); noiLai(); console.error('SẬP:', e); process.exit(2); });
