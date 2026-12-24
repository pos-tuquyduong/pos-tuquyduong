#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ MANKHACH-3 — màn khách theo demo bản 4: giỏ từ món đầu (mọi khách), chào tên + hạng, "được N điểm" (số CHÍNH XÁC — C3),
 *  gợi ý ăn kèm + thông điệp, cảm ơn: điểm đã cộng / QR nhận điểm khách lẻ (C2 a), Cài đặt › Màn khách một cột 5 mục.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (khách lẻ / khách không voucher → màn rảnh; chưa có diem, goi_y, nhan_diem). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_MANKHACH3.js
 *  [A] tinh.js thuần · [B] manKhach.chonGoiY + manKhachDanhSach thuần · [C] máy chủ THẬT trên kho tạm (khuôn thu_MANKHACH2b.js: database.js + libsql,
 *  chỉ thay ketNoiKho) · [D] ManChonVoucher / ManCamOn / CaiDat ManKhach THẬT vẽ bằng react-dom/server · [E] chỗ nối BanHangMoi (DÒ CHUỖI — giới hạn:
 *  không chạy màn Bán hàng thật).
 *  Mọi số tiền / điểm ghi TAY (không sinh từ code). Điểm: 10.000đ / 1 điểm (loyalty_earn_per_amount).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_mankhach3_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_mk3_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_mk3_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const H_KHOA = 'X-Man-Khach-Khoa';
const vn = (n) => n.toLocaleString('vi-VN');
const khongSo = (tho, ...ds) => ds.every((n) => !tho.includes(String(n)) && !tho.includes(vn(n)));

/** Dựng một thành phần .jsx THẬT bằng esbuild + react-dom/server (khuôn thu_MANKHACH2b.js). ten = tên export. */
function dung(tep, ten = 'default', bocAuth = false) {   // bocAuth: màn dùng useAuth → bọc AuthProvider thật (vẽ tĩnh: hiệu ứng không chạy, không gọi mạng)
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const auth = JSON.stringify(path.join(SRC, 'contexts', 'AuthContext.jsx'));
  const kq = esbuild.buildSync({
    stdin: { contents: `import * as M from ${JSON.stringify(tep)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      ${bocAuth ? `import { AuthProvider } from ${auth};` : ''}
      export const ve = (p) => renderToStaticMarkup(${bocAuth ? 'createElement(AuthProvider, null, ' : ''}createElement(M[${JSON.stringify(ten)}], p)${bocAuth ? ')' : ''});`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl' },
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.ve;
}
const tryVe = (f, p) => { try { return f ? f(p) : ''; } catch (e) { return 'SẬP: ' + e.message; } };

async function main() {
  // ═════════════ [A] Quầy — MỘT vị từ "có giỏ để báo" (thanBaoGio) ═════════════
  muc('[A] tinh.js — thanBaoGio: giỏ từ món đầu cho MỌI khách; giỏ không có món thường → null');
  let T = {};
  try { T = await import(pathToFileURL(path.join(SRC, 'pages', 'BanHang', 'tinh.js')).href); } catch (e) { k('nạp tinh.js', false, e.message); }
  const f = (ten) => (typeof T[ten] === 'function' ? T[ten] : () => 'thiếu hàm ' + ten);
  const gio = [{ product_id: 7, sx_product_type: 'tra', sx_product_id: 3, quantity: 2 }];
  const the = { the: { tier_id: 2, so_thang: 3 }, product_id: -1000002, quantity: 1 };
  const a1 = f('thanBaoGio')({ gio, khach: null, ma: '' });
  k('A1 khách lẻ + món → ĐÚNG thân tinh-thu (cùng thanTinhThu, customer_phone null) — trước đây null', J(a1) === J(f('thanTinhThu')(gio, null, '', null, [])) && a1?.customer_phone === null, J(a1));
  const a2 = f('thanBaoGio')({ gio, khach: { name: 'Lẻ' }, ma: '' });
  k('A2 khách không SĐT + món → thân tinh-thu (customer_phone null)', a2 !== null && a2?.customer_phone === null && a2?.items?.length === 1, J(a2));
  const a3 = [f('thanBaoGio')({ gio: [the], khach: { phone: '0912000111', name: 'A' }, ma: '' }), f('thanBaoGio')({ gio: [the], khach: null, ma: '' })];
  k('A3 giỏ CHỈ có thẻ hạng (không món thường) → null — có khách lẫn khách lẻ (máy chủ coi là "không món": không báo lặp vô tận)', a3.every((x) => x === null), J(a3));
  const a4 = f('thanBaoGio')({ gio: [...gio, the], khach: { phone: '0912000111', name: 'A' }, ma: '' });
  k('A4 K5: món + thẻ hạng → vẫn báo (membership_buy + 1 món)', a4?.items?.length === 1 && !!a4?.membership_buy, J(a4));
  const a5 = [f('thanBaoGio')({ gio: [], khach: null, ma: '' }), f('thanBaoGio')({ gio: [{ product_id: -2000001, quantity: 1, goi_nap_id: 1 }], khach: null, ma: '' }),
    f('thanBaoGio')({ gio, khach: null, ma: '', qr: { id: 1 } })];
  k('A5 K5 giữ nguyên: giỏ rỗng / giỏ nạp / đang mở QR → null', a5.every((x) => x === null), J(a5));

  // ═════════════ [B] Phép thuần: gợi ý ăn kèm ═════════════
  muc('[B] chonGoiY (máy chủ) · manKhachDanhSach (Cài đặt) — phép thuần');
  let chonGoiY = () => 'thiếu hàm';
  try { chonGoiY = require(path.join(GOC, 'server', 'utils', 'manKhach.js')).chonGoiY || chonGoiY; } catch (e) { k('nạp manKhach.js', false, e.message); }
  const MENU = [{ key: 'tra_1', ten: 'Trà A', gia: 30000, anh: '/a.jpg', het: false }, { key: 'tra_2', ten: 'Trà B', gia: 35000, anh: null, het: true },
    { key: 'tra_3', ten: 'Trà C', gia: 40000, het: false }, { key: 'tra_4', ten: 'Trà D', gia: 45000, anh: '/d.jpg', het: false }];
  const b1 = tryVe(() => chonGoiY(['tra_2', 'tra_1', 'la_9', 'tra_3'], MENU));
  k('B1 món HẾT (Trà B) + mã lạ / món tắt (không trong menu) tự ẩn; giữ thứ tự Cài đặt; chỉ ten · gia · anh (anh thiếu → null)',
    J(b1) === J([{ ten: 'Trà A', gia: 30000, anh: '/a.jpg' }]), J(b1));
  const b2 = tryVe(() => chonGoiY(['tra_1', 'tra_3', 'tra_4', 'tra_1'], MENU));
  k('B2 tối đa 3 — phần thứ 4 trở đi bỏ (dữ liệu cũ quá 3 dòng)', Array.isArray(b2) && b2.length === 3 && b2[2].ten === 'Trà D', J(b2));
  const b2b = tryVe(() => chonGoiY(['tra_2', 'tra_1', 'tra_3', 'tra_4'], MENU));   // món thứ 4 (Trà D) CÒN hàng; món đầu (Trà B) hết
  k('B2b ca MỚI chính là cái bị loại: món thứ 4 (Trà D, còn hàng) không bao giờ hiện, kể cả khi 1 trong 3 món đầu hết → chỉ Trà A, Trà C',
    J(b2b) === J([{ ten: 'Trà A', gia: 30000, anh: '/a.jpg' }, { ten: 'Trà C', gia: 40000, anh: null }]), J(b2b));
  const b3 = [tryVe(() => chonGoiY(undefined, MENU)), tryVe(() => chonGoiY('khong_phai_ds', MENU)), tryVe(() => chonGoiY(null, MENU))];
  k('B3 dữ liệu cũ chưa có khoá / hỏng → [] (không sập)', b3.every((x) => J(x) === '[]'), J(b3));
  let D = {};
  try { D = await import(pathToFileURL(path.join(SRC, 'pages', 'CaiDat', 'manKhachDanhSach.js')).href); } catch (e) { k('nạp manKhachDanhSach.js', false, e.message); }
  const g = (ten) => (typeof D[ten] === 'function' ? D[ten] : () => 'thiếu hàm ' + ten);
  k('B4 themGoiY: thêm cuối; trùng → giữ nguyên; đã đủ 3 → giữ nguyên', J(g('themGoiY')(['a'], 'b')) === J(['a', 'b']) && J(g('themGoiY')(['a', 'b'], 'a')) === J(['a', 'b'])
    && J(g('themGoiY')(['a', 'b', 'c'], 'd')) === J(['a', 'b', 'c']), J([g('themGoiY')(['a'], 'b'), g('themGoiY')(['a', 'b', 'c'], 'd')]));
  k('B5 doiChoGoiY: lên / xuống đổi chỗ; ở mép → giữ nguyên; boGoiY bỏ đúng món', J(g('doiChoGoiY')(['a', 'b', 'c'], 1, -1)) === J(['b', 'a', 'c'])
    && J(g('doiChoGoiY')(['a', 'b', 'c'], 1, 1)) === J(['a', 'c', 'b']) && J(g('doiChoGoiY')(['a', 'b'], 0, -1)) === J(['a', 'b']) && J(g('doiChoGoiY')(['a', 'b'], 1, 1)) === J(['a', 'b'])
    && J(g('boGoiY')(['a', 'b', 'c'], 'b')) === J(['a', 'c']), J([g('doiChoGoiY')(['a', 'b', 'c'], 1, -1), g('boGoiY')(['a', 'b', 'c'], 'b')]));
  const MON_BAN = [{ unique_id: 'tra_1', name: 'Trà Dưỡng Nhan', price: 45000, sellable: true }, { unique_id: 'tra_2', name: 'Cà Phê Đen', price: 19000, sellable: true },
    // mỗi món dưới khớp ô tìm "dưỡng" — chỉ bị bỏ vì đúng MỘT lý do: tắt bán · topping không bán riêng · nhóm ẩn ở quầy (máy chủ menuQuay không đưa ra màn khách)
    { unique_id: 'tra_3', name: 'Trà Dưỡng Tắt', price: 30000, sellable: false },
    { unique_id: 'top_1', name: 'Hạt dưỡng thêm', price: 5000, sellable: true, la_topping: true, gia_ban_rieng: 0 },
    { unique_id: 'tra_4', name: 'Trà Dưỡng Ẩn', price: 30000, sellable: true, nhom_hien_quay: 0 },
    { unique_id: 'top_2', name: 'Thạch dưỡng nhan', price: 6000, sellable: true, la_topping: true, gia_ban_rieng: 8000, nhom_hien_quay: 1 }];
  const b6 = g('locMonChon')(MON_BAN, 'dưỡng', ['tra_2']);
  k('B6 locMonChon: chỉ món ĐANG BÁN ở QUẦY (bỏ món tắt, topping không bán riêng, nhóm ẩn ở quầy), tìm không dấu-hoa thường "dưỡng" → Trà Dưỡng Nhan + Thạch dưỡng nhan (giá bán riêng 8.000); món đã chọn bỏ ra',
    J(b6) === J([{ key: 'tra_1', ten: 'Trà Dưỡng Nhan', gia: 45000 }, { key: 'top_2', ten: 'Thạch dưỡng nhan', gia: 8000 }]), J(b6));
  const b7 = g('locMonChon')(MON_BAN, 'DUONG', []);
  k('B7 locMonChon: gõ KHÔNG dấu "DUONG" vẫn ra 2 món', Array.isArray(b7) && b7.length === 2, J(b7));
  const kh = g('goiYKhongHien');
  const b8 = [kh(MON_BAN[0], false), kh(undefined, false), kh(MON_BAN[0], true), kh(MON_BAN[5], true), kh(MON_BAN[2], true), kh(MON_BAN[4], true), kh(MON_BAN[3], true), kh(undefined, true)];
  k('B8 goiYKhongHien (dòng cảnh báo ở Cài đặt): menu chưa tải → không báo; món hiện được → không; tắt bán · nhóm ẩn · topping không bán riêng · mất khỏi thực đơn → báo',
    J(b8) === J([false, false, false, false, true, true, true, true]), J(b8));
  const tg = g('tenGoiY');
  const b9 = [tg(MON_BAN[0], 'tra_1', false), tg(MON_BAN[0], 'tra_1', true), tg(undefined, 'tra_9', false), tg(undefined, 'tra_9', true)];
  k('B9 tenGoiY (tên dòng gợi ý đã lưu) — CÙNG điều kiện "menu đã tải" với B8: có món → tên; chưa tải / tải lỗi → mã món (KHÔNG "không còn" oan); đã tải mà mất → "Món không còn trong thực đơn"',
    J(b9) === J(['Trà Dưỡng Nhan', 'Trà Dưỡng Nhan', 'tra_9', 'Món không còn trong thực đơn']), J(b9));

  // ═════════════ [C] Máy chủ thật ═════════════
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const { hetHanMa, gioHetChu } = require(path.join(GOC, 'server', 'utils', 'maBill.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const sx = require(path.join(GOC, 'server', 'utils', 'sxApi.js'));
  sx.checkStock = async () => ({ sufficient: true });
  const R = (tep) => path.join(GOC, 'server', 'routes', tep);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/man-khach', require(R('man-khach.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const chuId = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const tkChu = jwt.sign({ userId: chuId }, KHOA_NV, { expiresIn: '1h' });
  const nvId = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_mk3', 'x', 'NV', 'staff', 1)")).lastInsertRowid);
  const tkNv = jwt.sign({ userId: nvId }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  const xoaCaiDat = (key) => db.run('DELETE FROM pos_settings WHERE key = ?', [key]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['loyalty_expiry_mode', 'never'], ['flash_enabled', 'false'], ['signup_enabled', '0'],
    ['thanh_toan_payos_bat_buoc', '0'], ['nhandiem_enabled', '0'], ['nhandiem_han_gio', '24'], ['man_khach_hien_ten', '0']]) await datCaiDat(a, b);
  for (const key of ['man_khach_hien_diem', 'man_khach_qr_cam_on', 'man_khach_dia_chi_app', 'man_khach_goi_y', 'man_khach_goi_y_tieu_de', 'man_khach_thong_diep']) await xoaCaiDat(key);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const datGia = (gia) => db.run('UPDATE pos_products SET price = ?, ton_gan_nhat = NULL WHERE id = ?', [gia, sp.id]);
  const mon = () => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1, from_package: false }];
  const goi = async (method, url, body, tk, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  let soQuay = 0;
  const capQuay = async () => {
    const q = (await goi('POST', '/man-khach/quay/mo', {}, tkNv)).j;
    const gh = (await goi('POST', '/man-khach/ghep', { ma: q.ma, ten: 'Màn ' + (++soQuay) })).j;
    return { id: q.quay_id, khoa: gh.khoa };
  };
  const tt = async (q) => { const r = await goi('GET', '/man-khach/trang-thai', undefined, null, { [H_KHOA]: q.khoa }); return { ...r.j, tho: r.tho }; };
  const nd = async (q) => (await goi('GET', '/man-khach/noi-dung', undefined, null, { [H_KHOA]: q.khoa })).j;
  const baoGio = (q, than) => goi('POST', '/man-khach/quay/gio', { quay_id: q.id, than }, tkNv);
  const baoThu = (q, than, thu) => goi('POST', '/man-khach/quay/thu', { quay_id: q.id, than, thu }, tkNv);
  const baoPhien = (q, id) => goi('POST', '/man-khach/quay/phien', { quay_id: q.id, phien_id: id }, tkNv);
  const vangLai = () => ({ customer_phone: null, customer_name: 'Khách lẻ', items: mon() });
  let soKhach = 0;
  const khach = async (napVi = 0) => {
    const sdt = '0938' + String(700000 + (++soKhach));
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Tên Bí Mật ' + soKhach, getNow()]);
    if (napVi) await goi('POST', '/wallets/topup', { phone: sdt, amount: napVi }, tkChu);
    await goi('POST', '/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' }, tkNv);
    return sdt;
  };
  const coTK = (sdt) => ({ customer_phone: sdt, customer_name: 'Tên Bí Mật', items: mon() });
  const diemDon = async (orderId) => Number((await db.queryOne("SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [orderId || -1])).n);
  const camOn = async (don, chot, them = {}) => {
    const q = await capQuay();
    const p = (await goi('POST', '/thanh-toan/phien', { ...them, don }, tkNv)).j.phien;
    await baoPhien(q, p?.id);
    const c = await goi('POST', `/thanh-toan/phien/${p?.id}/chot`, chot, tkNv);
    return { p, c, q, s: await tt(q) };
  };

  muc('[C1] Giỏ từ món đầu — khách lẻ và khách không voucher (trước: màn rảnh)');
  await datGia(42750);
  const q1 = await capQuay();
  const r1 = await baoGio(q1, vangLai());
  const s1 = await tt(q1), c1 = s1.chon_voucher || {};
  k('C1 khách lẻ báo giỏ 1 món 42.750 → màn "chon_voucher" KHÔNG thẻ voucher: 1 dòng món · tổng 42.750 · không điểm · không tên / hạng',
    r1.status === 200 && s1.che_do === 'chon_voucher' && J(c1.the) === '[]' && (c1.mon || []).length === 1 && c1.tong === 42750 && c1.diem == null && c1.ten_khach == null && c1.hang_khach == null,
    `${mt(r1)} ${s1.che_do} ${J(c1).slice(0, 260)}`);
  const sdtA = await khach(31337);
  await baoGio(q1, coTK(sdtA));
  const s2 = await tt(q1), c2 = s2.chon_voucher || {};
  k('C2 khách có tài khoản (31.337), KHÔNG voucher → giỏ hiện ngay: the [] · tổng 42.750 · "được 4 điểm" (42.750 / 10.000 → 4, viết tay)',
    s2.che_do === 'chon_voucher' && J(c2.the) === '[]' && c2.tong === 42750 && c2.diem === 4, `${s2.che_do} ${J(c2).slice(0, 260)}`);
  k('C2b "Chào tên + hạng" TẮT (mặc định) → không tên; màn KHÔNG có SĐT / tên / số dư 31.337', c2.ten_khach == null && c2.hang_khach == null && !s2.tho.includes(sdtA)
    && !s2.tho.includes('Tên Bí Mật') && khongSo(s2.tho, 31337) && !/balance|so_du|phone/i.test(s2.tho), s2.tho.slice(0, 300));
  const hang = await db.queryOne('SELECT id, name FROM pos_membership_tiers ORDER BY id LIMIT 1');
  const sdtH = await khach();
  if (hang) await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
    VALUES (?, ?, ?, 0, NULL, ?, '2099-12-31T00:00:00')`, [sdtH, hang.id, hang.name, getNow()]);
  await datCaiDat('man_khach_hien_ten', '1');
  await baoGio(q1, coTK(sdtH));
  const s3 = await tt(q1), c3 = s3.chon_voucher || {};
  k(`C3 bật "Chào tên + hạng" → ten_khach "Tên Bí Mật" + hang_khach "${hang?.name}" (hạng đang dùng của khách); vẫn không SĐT`, !!hang && c3.ten_khach === 'Tên Bí Mật'
    && c3.hang_khach === hang.name && !s3.tho.includes(sdtH), `${s3.che_do} ${J([c3.ten_khach, c3.hang_khach])}`);
  await baoGio(q1, coTK(sdtA));
  const s3b = await tt(q1);
  await baoGio(q1, vangLai());
  const s3c = await tt(q1);
  k('C3b khách KHÔNG hạng → hang_khach null (tên vẫn có) · khách lẻ (customer_name "Khách lẻ") → KHÔNG chào dù đang bật', s3b.chon_voucher?.ten_khach === 'Tên Bí Mật'
    && s3b.chon_voucher?.hang_khach == null && s3c.chon_voucher?.ten_khach == null, J([s3b.chon_voucher?.ten_khach, s3b.chon_voucher?.hang_khach, s3c.chon_voucher?.ten_khach]));
  const sdtHangHet = await khach();   // hạng ĐÃ HẾT HẠN — tinhHang vẫn trả tier_name, chỉ isTierUsable chặn (người soát vòng 1)
  if (hang) await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
    VALUES (?, ?, ?, 0, NULL, '2020-01-01T00:00:00', '2020-02-01T00:00:00')`, [sdtHangHet, hang.id, hang.name]);
  await baoGio(q1, coTK(sdtHangHet));
  const s3d = await tt(q1);
  k('C3c khách có hạng ĐÃ HẾT HẠN → hang_khach null (không chào "hạng Vàng" cho thẻ hết hạn); tên vẫn có', !!hang && s3d.chon_voucher?.ten_khach === 'Tên Bí Mật'
    && s3d.chon_voucher?.hang_khach == null, J([s3d.chon_voucher?.ten_khach, s3d.chon_voucher?.hang_khach]));
  await datCaiDat('man_khach_hien_ten', '0');
  await baoGio(q1, coTK(sdtH));
  const s3e = await tt(q1);
  k(`C2c "Chào tên + hạng" TẮT với khách CÓ hạng còn hạn ("${hang?.name}") → máy chủ KHÔNG gửi tên lẫn hạng (công tắc chặn cả hai)`, !!hang
    && s3e.che_do === 'chon_voucher' && s3e.chon_voucher?.ten_khach == null && s3e.chon_voucher?.hang_khach == null && !/"(hang|ten)_khach"\s*:\s*"/.test(s3e.tho),
    J([s3e.che_do, s3e.chon_voucher?.ten_khach, s3e.chon_voucher?.hang_khach, s3e.chon_voucher?.giam]));   // tên hạng vẫn có trong dòng GIẢM theo hạng (như trước việc này) — chỉ dò trường chào
  await baoGio(q1, { ...vangLai(), items: [] });
  const s4 = await tt(q1);
  await baoGio(q1, { ...vangLai(), items: [], goi_nap_id: 1 });
  const s4b = await tt(q1);
  k('C4 K5: giỏ rỗng / giỏ nạp → màn rảnh (như cũ)', s4.che_do === 'ranh' && s4b.che_do === 'ranh', `${s4.che_do} / ${s4b.che_do}`);
  await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [sp.id]);
  await baoGio(q1, vangLai());
  const s5 = await tt(q1);
  await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [sp.id]);
  k('C5 món vừa tắt (máy chủ không tính được giá) → màn rảnh, không hoá đơn rỗng', s5.che_do === 'ranh', `${s5.che_do} ${J(s5.chon_voucher).slice(0, 120)}`);

  muc('[C2] "Đơn này bạn được N điểm" — N = điểm GHI THẬT cho cùng giỏ (C3: số chính xác)');
  const q2 = await capQuay();
  const sdtD = await khach();
  await baoGio(q2, coTK(sdtD));
  const nGio = (await tt(q2)).chon_voucher?.diem;
  const o1 = await camOn(coTK(sdtD), { cash_received: 50000 }, { cach: 'tien_mat' });   // đường thu thật của quầy: phiên → chốt
  const nThat = await diemDon(o1.c.j.order?.id);
  k('C6 giỏ 42.750 tiền mặt: màn "4 điểm" = điểm đơn thật ghi 4 (pos_point_transactions earn) = Cảm ơn "đã cộng 4"', nGio === 4 && nThat === 4
    && o1.s.cam_on?.diem_da_cong === 4, `màn=${nGio} thật=${nThat} ${mt(o1.c)} ${J(o1.s.cam_on)}`);
  const hom = getNow().slice(0, 10);
  const dot = Number((await db.run(`INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, he_so_diem, tao_luc, nguoi_sua) VALUES ('Nhân thử', ?, ?, 'ca_hai', 1, 2, ?, 'thu')`,
    [hom, hom, getNow()])).lastInsertRowid);
  await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, 0, 0)', [dot, sp.id]);
  await baoGio(q2, { ...coTK(sdtD), customer_name: 'x' });   // đổi thân → tính lại
  const nNhan = (await tt(q2)).chon_voucher?.diem;
  const o2 = await camOn(coTK(sdtD), { cash_received: 50000 }, { cach: 'tien_mat' });
  const nNhanThat = await diemDon(o2.c.j.order?.id);
  k('C7 đợt nhân điểm ×2 đang chạy: màn "8 điểm" (42.750 × 2 = 85.500 → 8, viết tay) = điểm thật ghi 8', nNhan === 8 && nNhanThat === 8, `màn=${nNhan} thật=${nNhanThat} ${mt(o2.c)}`);
  await db.run('UPDATE pos_dot_giam SET bat = 0 WHERE id = ?', [dot]);
  await datGia(9999);
  await baoGio(q2, coTK(sdtD));
  const s8 = await tt(q2);
  k('C8 giỏ 9.999 → 0 điểm → KHÔNG dòng điểm (không "được 0 điểm")', s8.che_do === 'chon_voucher' && s8.chon_voucher?.diem == null, J(s8.chon_voucher?.diem));
  await datGia(42750);
  await datCaiDat('man_khach_hien_diem', '0');
  await baoGio(q2, { ...coTK(sdtD), customer_name: 'y' });
  const s9 = await tt(q2);
  await datCaiDat('man_khach_hien_diem', '1');
  await baoGio(q2, { ...coTK(sdtD), customer_name: 'z' });
  const s9b = await tt(q2);
  k('C9 công tắc "Hiện điểm" TẮT → không điểm; BẬT lại → 4', s9.chon_voucher?.diem == null && s9b.chon_voucher?.diem === 4, J([s9.chon_voucher?.diem, s9b.chon_voucher?.diem]));

  muc('[C3] Quà chào mừng — số có thể sai thì KHÔNG hiện; cảm ơn hiện điểm THẬT đã cộng');
  const sdtQ = await khach(50000);
  await db.run("UPDATE pos_wallets SET qua = 20000, qua_het_han = '2099-01-01T00:00:00' WHERE phone = ?", [sdtQ]);
  const q3 = await capQuay();
  await baoGio(q3, coTK(sdtQ));
  const s10 = await tt(q3);
  k('C10 khách còn quà 20.000 (trong số dư 50.000), lúc giỏ chưa biết cách trả → KHÔNG hiện điểm (4 có thể sai)', s10.che_do === 'chon_voucher' && s10.chon_voucher?.diem == null,
    `${s10.che_do} ${J(s10.chon_voucher?.diem)}`);
  // Vế ngoại lệ của diemHien: đơn KHÔNG được trả bằng quà (donKhongDungQua — ở đây có mua thẻ hạng) → số đã chắc → VẪN hiện, dù khách còn quà
  if (hang) await db.run('UPDATE pos_membership_tiers SET goi = ? WHERE id = ?', [J([{ so_thang: 1, gia: 100000, bat: true }]), hang.id]);
  const muaThe = (sdt) => ({ ...coTK(sdt), membership_buy: { tier_id: hang?.id, so_thang: 1 } });
  const sdtKhongQua = await khach(50000);
  await baoGio(q3, muaThe(sdtKhongQua));
  const s10m0 = await tt(q3);
  await baoGio(q3, muaThe(sdtQ));
  const s10m = await tt(q3);
  k('C10b K5: khách còn quà mà đơn CÓ mua thẻ hạng (cả đơn không trả được bằng quà) → VẪN hiện điểm, = đúng số của khách không quà cùng giỏ', !!hang
    && s10m.che_do === 'chon_voucher' && s10m0.chon_voucher?.diem > 0 && s10m.chon_voucher?.diem === s10m0.chon_voucher?.diem,
    `${s10m.che_do} ${J([s10m0.chon_voucher?.diem, s10m.chon_voucher?.diem])}`);
  await baoGio(q3, coTK(sdtQ));
  await baoThu(q3, coTK(sdtQ), { cach: 'tien_mat', khach_dua: 0 });
  const s11 = await tt(q3);
  await baoThu(q3, coTK(sdtQ), { cach: 'tai_khoan' });
  const s11b = await tt(q3);
  await baoThu(q3, null, null);
  k('C11 bản mẫu: lúc THU (tiền mặt / tài khoản) KHÔNG có điểm — điểm chỉ ở giỏ + cảm ơn (MANKHACH-1 B7: màn thu không chữ "diem")', s11.thu?.cach === 'tien_mat'
    && s11b.thu?.cach === 'tai_khoan' && !/diem/i.test(J(s11.thu) + J(s11b.thu)), J([s11.thu, s11b.thu]).slice(0, 300));
  const cq = await camOn(coTK(sdtQ), {}, { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357' });
  const nQuaThat = await diemDon(cq.c.j.order?.id);
  k('C12 trả 42.750 bằng tài khoản (quà 20.000 trừ trước) → Cảm ơn "đã cộng 2 điểm" = điểm thật 2 ((42.750 − 20.000) / 10.000, viết tay)',
    cq.s.che_do === 'cam_on' && cq.s.cam_on?.diem_da_cong === 2 && nQuaThat === 2, `${mt(cq.c)} ${cq.s.che_do} ${J(cq.s.cam_on)} thật=${nQuaThat}`);
  k('C12b Cảm ơn khách có tài khoản: không mã / QR, không SĐT / tên', !cq.s.cam_on?.nhan_diem && !cq.s.tho.includes(sdtQ) && !cq.s.tho.includes('Tên Bí Mật'), cq.s.tho.slice(0, 300));
  const sdtHet = await khach(50000);
  await db.run("UPDATE pos_wallets SET qua = 20000, qua_het_han = '2000-01-01T00:00:00' WHERE phone = ?", [sdtHet]);
  await baoGio(q3, coTK(sdtHet));
  const s13 = await tt(q3);
  k('C13 K5: quà ĐÃ HẾT HẠN → hiện 4 điểm (quà không dùng được nữa)', s13.chon_voucher?.diem === 4, J(s13.chon_voucher?.diem));
  const sdtCon = await khach();
  await db.run('UPDATE pos_customers SET parent_phone = ? WHERE phone = ?', [sdtQ, sdtCon]);
  await db.run("UPDATE pos_wallets SET qua = 20000, qua_het_han = '2099-01-01T00:00:00' WHERE phone = ?", [sdtQ]);
  await baoGio(q3, coTK(sdtCon));
  const s14 = await tt(q3);
  k('C14 K4: khách CON không quà, tài khoản MẸ còn quà (có thể trừ ví mẹ) → KHÔNG hiện điểm', s14.che_do === 'chon_voucher' && s14.chon_voucher?.diem == null, J(s14.chon_voucher?.diem));
  await datCaiDat('man_khach_hien_diem', '0');
  const cTat = await camOn(coTK(sdtD), { cash_received: 50000 }, { cach: 'tien_mat' });
  await datCaiDat('man_khach_hien_diem', '1');
  k('C15 "Hiện điểm" TẮT → Cảm ơn không dòng điểm (đơn vẫn được cộng thật 4)', cTat.s.che_do === 'cam_on' && cTat.s.cam_on?.diem_da_cong == null
    && await diemDon(cTat.c.j.order?.id) === 4, J(cTat.s.cam_on));

  muc('[C4] Cảm ơn khách lẻ (C2 a): không tiền thừa → QR <địa chỉ App>/?ma=<mã>; còn tiền thừa → KHÔNG mã');
  await datCaiDat('nhandiem_enabled', '1');
  await datCaiDat('man_khach_dia_chi_app', 'https://app.thu.vn/');
  await datGia(42250);
  const w1 = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  const ma1 = (await db.queryOne('SELECT code, issued_at FROM pos_signup_codes WHERE order_id = ?', [w1.c.j.order?.id ?? -1])) || {};
  const n1 = w1.s.cam_on?.nhan_diem || {};
  k('C16 khách lẻ 42.250 (tròn XUỐNG 42.000, không tiền thừa) → nhan_diem { ma = mã bill, url "https://app.thu.vn/?ma=<mã>", giờ hết hạn = giờ bill }',
    w1.s.che_do === 'cam_on' && !!ma1.code && n1.ma === ma1.code && n1.url === `https://app.thu.vn/?ma=${ma1.code}` && n1.het_han_chu === gioHetChu(hetHanMa(ma1.issued_at, 24))
    && !w1.s.cam_on?.tien_thua, `${mt(w1.c)} ${J(w1.s.cam_on)} ${J(ma1)}`);
  await db.run("UPDATE pos_signup_codes SET issued_at = '2020-01-01T00:00:00' WHERE code = ?", [ma1.code ?? '']);   // mã của đơn C16 hết hạn, vẫn trong lúc cảm ơn
  const w1b = await tt(w1.q);
  k('C16b mã bill HẾT HẠN (không cộng điểm / ưu đãi được nữa) → KHÔNG nhan_diem, không url (QR chỉ khi mã còn hạn)', !!ma1.code && w1b.che_do === 'cam_on'
    && !w1b.cam_on?.nhan_diem, J(w1b.cam_on));
  await datCaiDat('man_khach_dia_chi_app', 'https://app.thu.vn/nhan?ref=quay');
  const w1c = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  await datCaiDat('man_khach_dia_chi_app', 'https://app.thu.vn');
  const n1c = w1c.s.cam_on?.nhan_diem || {};
  k('C16c "Địa chỉ App" đã có ?… → url nối &ma=<mã> (không "…?ref=quay/?ma=" hỏng)', !!n1c.ma && n1c.url === `https://app.thu.vn/nhan?ref=quay&ma=${n1c.ma}`, J(n1c));
  await datCaiDat('man_khach_qr_cam_on', '0');
  const w2 = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  await datCaiDat('man_khach_qr_cam_on', '1');
  const n2 = w2.s.cam_on?.nhan_diem || {};
  k('C17 tắt "QR cảm ơn" → còn mã số + giờ hết hạn, KHÔNG url', !!n2.ma && !!n2.het_han_chu && !('url' in n2), J(w2.s.cam_on));
  await datCaiDat('man_khach_dia_chi_app', '');
  const w3 = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  await datCaiDat('man_khach_dia_chi_app', 'https://app.thu.vn');
  k('C18 chưa cài "Địa chỉ App" → còn mã số, KHÔNG url (không QR hỏng)', !!w3.s.cam_on?.nhan_diem?.ma && !('url' in (w3.s.cam_on?.nhan_diem || {})), J(w3.s.cam_on));
  await datGia(42750);
  const w4 = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  const ma4 = (await db.queryOne('SELECT code FROM pos_signup_codes WHERE order_id = ?', [w4.c.j.order?.id ?? -1]))?.code;
  k('C19 khách lẻ 42.750 CÒN tiền thừa 250 → chỉ "tiền thừa" + giờ hết hạn; KHÔNG mã, KHÔNG url (mã trên màn = ai đứng sau cũng nhận được tiền)',
    w4.s.cam_on?.tien_thua === 250 && !!w4.s.cam_on?.het_han_chu && !w4.s.cam_on?.nhan_diem && !!ma4 && !w4.s.tho.includes(ma4), `${J(w4.s.cam_on)} ${ma4}`);
  await datCaiDat('nhandiem_enabled', '0');
  await datGia(42250);
  const w5b = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  await datCaiDat('loyalty_enabled', 'false');
  const w5 = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  await datCaiDat('loyalty_enabled', 'true');
  k('C20 "nhân điểm" tắt → mã vẫn cộng điểm ×1 (signup-codes.js heSoNhapMa) → VẪN có mã; tích điểm TẮT + ưu đãi khách mới tắt (mã không hứa gì — bill không in ô mã) → không nhan_diem',
    !!w5b.s.cam_on?.nhan_diem?.ma && w5.s.che_do === 'cam_on' && !w5.s.cam_on?.nhan_diem, J([w5b.s.cam_on?.nhan_diem, w5.s.cam_on]));
  await datGia(42750);

  muc('[C5] Cài đặt mới — kiểm ở PUT /settings (sai một khoá → không ghi khoá nào)');
  const put = (settings) => goi('PUT', '/settings', { settings }, tkChu);
  const docCD = async (key) => (await db.queryOne('SELECT value FROM pos_settings WHERE key = ?', [key]))?.value;
  const p1 = await put({ man_khach_goi_y: JSON.stringify(['a', 'b', 'c', 'd']), man_khach_thong_diep: 'Lẽ ra không ghi' });
  k('C21 gợi ý 4 món → 400; thông điệp gửi cùng KHÔNG được ghi', p1.status === 400 && (await docCD('man_khach_thong_diep')) == null, `${mt(p1)} ${await docCD('man_khach_thong_diep')}`);
  const loiPut = [];
  for (const [ten, s] of [['trùng', { man_khach_goi_y: JSON.stringify(['a', 'a']) }], ['không phải danh sách', { man_khach_goi_y: '{"a":1}' }], ['mã rỗng', { man_khach_goi_y: '[""]' }],
    ['mã số', { man_khach_goi_y: '[1]' }], ['hiện điểm = 2', { man_khach_hien_diem: '2' }], ['QR = có', { man_khach_qr_cam_on: 'có' }],
    ['thông điệp 201 ký tự', { man_khach_thong_diep: 'x'.repeat(201) }], ['tiêu đề 81 ký tự', { man_khach_goi_y_tieu_de: 'x'.repeat(81) }]]) {
    const r = await put(s);
    if (r.status !== 400) loiPut.push(`${ten}: ${mt(r)}`);
  }
  k('C22 từ chối: trùng · không phải danh sách · mã rỗng · mã số · hiện điểm 2 · QR "có" · thông điệp 201 · tiêu đề 81 → 400', !loiPut.length, loiPut.join(' | '));
  const kSp = `${sp.sx_product_type}_${sp.sx_product_id}`;
  const p2 = await put({ man_khach_goi_y: JSON.stringify([kSp, 'khong_co_mon']), man_khach_goi_y_tieu_de: 'x'.repeat(80), man_khach_thong_diep: 'y'.repeat(200),
    man_khach_hien_diem: '1', man_khach_qr_cam_on: '0' });
  k('C23 K5 ngay ngưỡng: 2 mã · tiêu đề 80 · thông điệp 200 · công tắc 1 / 0 → 200 và ghi đủ', p2.status === 200 && (await docCD('man_khach_thong_diep')) === 'y'.repeat(200)
    && (await docCD('man_khach_qr_cam_on')) === '0', mt(p2));
  await datCaiDat('store_name', 'Quán Thử Màn Khách');
  const n6 = await nd(q1);
  await datCaiDat('store_name', '');
  const n6t = await nd(q1);
  await datCaiDat('store_name', 'Quán Thử Màn Khách');
  k('C24b /noi-dung: ten_quan = "Tên quán" ở Cài đặt (store_name), không viết cứng; tên quán trống → ten_quan rỗng (không chữ dự phòng)', n6.ten_quan === 'Quán Thử Màn Khách'
    && n6t.ten_quan === '', J([n6.ten_quan, n6t.ten_quan]));
  k('C24 /noi-dung: goi_y = món thật (tên · giá 42.750 · anh), mã lạ bỏ; tiêu đề · thông điệp như Cài đặt', J((n6.goi_y || []).map((x) => [x.gia, 'anh' in x])) === J([[42750, true]])
    && n6.tieu_de_goi_y === 'x'.repeat(80) && n6.thong_diep === 'y'.repeat(200), J([n6.goi_y, n6.tieu_de_goi_y?.length, n6.thong_diep?.length]));
  await db.run('UPDATE pos_products SET price = 0 WHERE id = ?', [sp.id]);
  const n7 = await nd(q1);
  await datGia(42750);
  k('C25 món TẮT bán (giá 0 → không bán được) → tự ẩn khỏi gợi ý', J(n7.goi_y) === '[]', J(n7.goi_y));
  for (const key of ['man_khach_goi_y', 'man_khach_goi_y_tieu_de', 'man_khach_thong_diep']) await xoaCaiDat(key);
  const n8 = await nd(q1);
  k('C26 dữ liệu cũ chưa có khoá mới → goi_y [] · tiêu đề mặc định "Ăn kèm cho ngon?" · thông điệp ""', J(n8.goi_y) === '[]' && n8.tieu_de_goi_y === 'Ăn kèm cho ngon?'
    && n8.thong_diep === '', J([n8.goi_y, n8.tieu_de_goi_y, n8.thong_diep]));
  sv.close();

  // ═════════════ [D] Giao diện THẬT ═════════════
  muc('[D] ManChonVoucher / ManCamOn / Cài đặt › Màn khách — vẽ thật');
  let veCv = null, veCo = null, veCd = null;
  try { veCv = dung(path.join(SRC, 'pages', 'ManKhach', 'ManChonVoucher.jsx')); } catch (e) { k('D0 dựng ManChonVoucher', false, e.message.slice(0, 160)); }
  try { veCo = dung(path.join(SRC, 'pages', 'ManKhach', 'ManThu.jsx'), 'ManCamOn'); } catch (e) { k('D0b dựng ManCamOn', false, e.message.slice(0, 160)); }
  globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem: () => {}, removeItem: () => {} };   // api.js đọc lúc nạp (không gọi mạng khi vẽ tĩnh)
  try { veCd = dung(path.join(SRC, 'pages', 'CaiDat', 'ManKhach.jsx'), 'default', true); } catch (e) { k('D0c dựng Cài đặt ManKhach', false, e.message.slice(0, 160)); }
  const MON = [{ ten: 'Trà thử', so_luong: 1, thanh_tien: 42750 }];
  const CV = { mon: MON, tam_tinh: 42750, tong: 42750, giam: [], phi_giao: 0, the: [], so_chon: 0, toi_da: 2, cho_cham: true };
  const ND = { goi_y: [{ ten: 'Bánh hạt sen', gia: 25000, anh: '/anh/sen.jpg' }, { ten: 'Chè dưỡng nhan', gia: 30000, anh: null }], tieu_de_goi_y: 'Ăn kèm cho ngon?', thong_diep: 'Chúc bạn an lành' };
  const h1 = tryVe(veCv, { cv: { ...CV, ten_khach: 'Chị Lan', hang_khach: 'Vàng', diem: 4 }, nd: ND, onCham: () => {} });
  k('D1 giỏ không voucher: "Chào Chị Lan" + "hạng Vàng" + "Đơn này bạn được 4 điểm" (không "khoảng") + dòng món + tổng 42.750đ', /Chào Chị Lan/.test(h1) && /Vàng/.test(h1)
    && /Đơn này bạn được 4 điểm/.test(h1) && !/khoảng/i.test(h1) && h1.includes('Trà thử') && h1.includes('42.750đ'), h1.slice(0, 500));
  const h1g = tryVe(veCv, { cv: { ...CV, giam: [{ ten: 'Giảm hạng', tien: 4275 }], tong: 38475 }, nd: null, onCham: () => {} });
  k('D1b có giảm (tạm tính 42.750 ≠ tổng 38.475): dòng tổng ghi "Tổng cộng 38.475đ"; chỉ MỘT dòng "Tạm tính" (42.750đ) — không hai "Tạm tính" khác số',
    /Tổng cộng<\/span><span class="mk-tien">38\.475đ/.test(h1g) && (h1g.match(/Tạm tính/g) || []).length === 1 && /Tạm tính<\/span><span>42\.750đ/.test(h1g), h1g.slice(0, 500));
  const h1q = tryVe(veCv, { cv: CV, nd: { ...ND, ten_quan: 'Quán Thử Màn Khách' }, onCham: () => {} });
  const h1k = tryVe(veCv, { cv: CV, nd: { goi_y: [] }, onCham: () => {} });
  k('D1c đầu màn giỏ: tên quán lấy từ nội dung máy chủ (nd.ten_quan) — KHÔNG chữ "Tứ Quý Đường" viết cứng; chưa cài tên + chưa chào → không đầu màn rỗng',
    /class="mk-dau-ten">Quán Thử Màn Khách</.test(h1q) && !/Tứ Quý Đường/.test(h1q) && !/Tứ Quý Đường/.test(h1k) && !/mk-dau/.test(h1k)
    && !/Tứ Quý Đường|mk-dau-ten/.test(h1), h1q.slice(0, 300));   // h1: CÓ chào khách, KHÔNG ten_quan → không tên quán dự phòng (nhánh vẽ thứ ba)
  const kem = (h1.match(/class="mk-kem"[^]*?<\/section>/) || [''])[0];
  k('D2 khối gợi ý: tiêu đề + 2 món (ảnh có → <img>, không ảnh → chữ cái đầu) + giá; KHÔNG nút', /Ăn kèm cho ngon\?/.test(kem) && /Bánh hạt sen/.test(kem) && kem.includes('25.000đ')
    && /<img[^>]*src="\/anh\/sen\.jpg"/.test(kem) && /class="mk-kem-anh">C</.test(kem) && /Chè dưỡng nhan/.test(kem) && !/<button/.test(kem), kem.slice(0, 400) || h1.slice(0, 300));
  k('D3 thông điệp hiện; KHÔNG "Voucher của bạn" khi không có thẻ voucher', /Chúc bạn an lành/.test(h1) && !/Voucher của bạn/.test(h1), h1.slice(0, 300));
  const h2 = tryVe(veCv, { cv: CV, nd: { goi_y: [], tieu_de_goi_y: 'Ăn kèm cho ngon?', thong_diep: '' }, onCham: () => {} });
  k('D4 khách lẻ: không chào, không điểm; gợi ý rỗng → không khối gợi ý; thông điệp rỗng → không dòng thông điệp', !/Chào/.test(h2) && !/điểm/.test(h2) && !/mk-kem|mk-thong-diep/.test(h2)
    && h2.includes('42.750đ'), h2.slice(0, 300));
  const h2b = tryVe(veCv, { cv: CV, nd: null, onCham: () => {} });
  k('D4b nội dung chưa tải (nd null) → vẫn vẽ giỏ, không sập', h2b.includes('42.750đ') && !/SẬP/.test(h2b), h2b.slice(0, 200));
  const h3 = tryVe(veCv, { cv: { ...CV, the: [{ id: 1, mo_ta: 'Giảm 10.000đ', chon: false }], diem: 4 }, nd: ND, onCham: () => {} });
  k('D5 K5 có thẻ voucher → vẫn "Voucher của bạn" + nút thẻ (QUET-2) + dòng điểm', /Voucher của bạn/.test(h3) && /<button[^>]*class="mk-vc-the/.test(h3) && /được 4 điểm/.test(h3), h3.slice(0, 400));
  const h3b = tryVe(veCv, { cv: { ...CV, the: [{ id: 1, mo_ta: 'Giảm 10.000đ', chon: false }], ten_khach: 'Chị Lan', hang_khach: 'Vàng' }, nd: ND, onCham: () => {} });
  k('D5b có thẻ voucher: vẫn chào hạng ("hạng Vàng"), khối gợi ý (không nút) + thông điệp như bố cục không thẻ', /hạng Vàng/.test(h3b) && /Bánh hạt sen/.test(h3b)
    && /Chúc bạn an lành/.test(h3b) && !/<button[^>]*>[^<]*Bánh/.test(h3b), h3b.slice(0, 400));
  const c1v = tryVe(veCo, { c: { so_tien: 42000, tru_tai_khoan: 0, khach_dua: 50000, tra_lai: 8000, nhan_diem: { ma: '48217730', het_han_chu: '10:05 18/12', url: 'https://app.thu.vn/?ma=48217730' } } });
  k('D6 Cảm ơn khách lẻ: QR vẽ (svg) + "48217730" + "trước 10:05 18/12"; không chữ "thanh toán"', /<svg/.test(c1v) && c1v.includes('48217730') && /10:05 18\/12/.test(c1v)
    && !/thanh toán/i.test(c1v), c1v.slice(0, 300));
  const c2v = tryVe(veCo, { c: { so_tien: 42000, tru_tai_khoan: 0, nhan_diem: { ma: '48217730', het_han_chu: '10:05 18/12' } } });
  k('D7 không url (tắt QR / chưa có địa chỉ App) → mã số, KHÔNG svg', !/<svg/.test(c2v) && c2v.includes('48217730'), c2v.slice(0, 300));
  const c3v = tryVe(veCo, { c: { so_tien: 0, tru_tai_khoan: 42750, diem_da_cong: 2 } });
  k('D8 Cảm ơn khách có tài khoản: "Đã cộng 2 điểm"', /Đã cộng 2 điểm/.test(c3v), c3v.slice(0, 300));
  const c4v = tryVe(veCo, { c: { so_tien: 43000, tru_tai_khoan: 0, tien_thua: 250, het_han_chu: '10:05 18/12' } });
  k('D9 K5 tiền thừa (không nhan_diem) → câu tiền thừa như cũ, không svg', /Tiền thừa 250đ/.test(c4v) && !/<svg/.test(c4v), c4v.slice(0, 300));
  const cd = tryVe(veCd, {});
  const tieuDe = [...cd.matchAll(/<h3[^>]*>([^<]*)<\/h3>/g)].map((x) => x[1]);
  k('D10 Cài đặt › Màn khách: 5 mục ĐÚNG thứ tự ① Lúc chọn món ② Lúc thu xong ③ Lúc rảnh ④ Chung ⑤ Máy đã ghép', J(tieuDe.map((t) => t.slice(0, 1))) === J(['①', '②', '③', '④', '⑤'])
    && /Lúc chọn món/.test(tieuDe[0]) && /Lúc thu xong/.test(tieuDe[1]) && /Lúc rảnh/.test(tieuDe[2]) && /Chung/.test(tieuDe[3]) && /Máy đã ghép/.test(tieuDe[4]), J(tieuDe));
  const nhay = (cd.match(/class="mk-cd-nhay"[^]*?<\/nav>/) || [''])[0];
  k('D11 thanh nhảy 5 nút (href #mkcd-1 … #mkcd-5) · một cột tối đa 720px', (nhay.match(/href="#mkcd-\d"/g) || []).length === 5 && /max-width:\s*720px/.test(cd), nhay.slice(0, 300));
  k('D12 nhãn "Chào tên + hạng"; có công tắc "Hiện điểm", "QR nhận điểm"; ô "Địa chỉ App" nằm trong mục ② (sau ② trước ③)', /Chào tên \+ hạng/.test(cd) && /Hiện điểm/.test(cd)
    && /QR nhận điểm/.test(cd) && cd.indexOf('Địa chỉ App') > cd.search(/<h3[^>]*>② Lúc thu xong/) && cd.indexOf('Địa chỉ App') < cd.search(/<h3[^>]*>③ Lúc rảnh/)
    && cd.search(/<h3[^>]*>② Lúc thu xong/) > 0, cd.slice(0, 200));   // dò theo TIÊU ĐỀ mục (thanh nhảy phía trên cũng có chữ "Lúc rảnh")
  const nutCd = cd.match(/<(button|a)\b[^>]*>/g) || [];
  const nutNho = nutCd.filter((x) => !/min-height:\s*44px/.test(x));
  k('D13 MỌI nút / nút nhảy ≥ 44px (min-height:44px) · nút Lưu dính dưới (position:sticky; bottom)', nutCd.length >= 10 && !nutNho.length && /position:\s*sticky/.test(cd)
    && /bottom:\s*0/.test(cd), `${nutCd.length} nút · thiếu: ${nutNho.slice(0, 2).join(' ')}`);
  // Vẽ tĩnh không chạy hiệu ứng → luôn coDoi = false; trạng thái "có thay đổi" chỉ kiểm được trên MÃ NGUỒN (giới hạn: phép tĩnh, đột biến VS-LUU-HAI-LOP bắt)
  const cdSrc = (() => { try { return fs.readFileSync(path.join(SRC, 'pages', 'CaiDat', 'ManKhach.jsx'), 'utf8'); } catch { return ''; } })();
  const khoiDinh = cdSrc.match(/\{([^{}]*)&& \(\s*(?:\/\*[^]*?\*\/\s*)?<div style=\{\{ position: 'sticky'/);
  k('D13b một nút Lưu ở đáy: khối Lưu dính CHỈ vẽ khi KHÔNG có thay đổi (điều kiện đúng "!coDoi"); có thay đổi → ThanhLuu (dính đáy) thay chỗ',
    !!khoiDinh && khoiDinh[1].trim() === '!coDoi' && /<ThanhLuu id="man-khach" coDoi=\{coDoi\}/.test(cdSrc), khoiDinh ? khoiDinh[0].slice(0, 120) : 'không thấy khối Lưu dính có điều kiện');
  k('D13c dòng gợi ý đã lưu: cảnh báo "đang không hiện trên màn khách" (B8) và TÊN dòng (tenGoiY — B9) theo CÙNG điều kiện menu đã tải (phép tĩnh — vẽ tĩnh không tải menu)',
    /\{goiYKhongHien\(theoMa\.get\(ma\), mon\.length > 0\) && <span[^>]*> — đang không hiện trên màn khách/.test(cdSrc)
    && /\{tenGoiY\(theoMa\.get\(ma\), ma, mon\.length > 0\)\}/.test(cdSrc) && !/Món không còn trong thực đơn/.test(cdSrc),(cdSrc.match(/\{[^{}]*&& <span[^>]*> — đang không hiện[^<]*/) || ['không thấy dòng cảnh báo'])[0].slice(0, 160));
  const css = (() => { try { return fs.readFileSync(path.join(SRC, 'pages', 'ManKhach', 'manKhach.css'), 'utf8'); } catch { return ''; } })();
  k('D14 nền kiểu App KH (mận / hồng / kem, Georgia, vân giấy + mây vàng) và tôn trọng prefers-reduced-motion (tắt animation)', /#7A2647/i.test(css) && /#FFF6F3/i.test(css)
    && /Georgia/.test(css) && /prefers-reduced-motion:\s*reduce[^}]*\{[^}]*animation:\s*none/.test(css), '');

  // ═════════════ [E] Chỗ nối quầy (dò chuỗi) ═════════════
  muc('[E] Chỗ nối quầy (dò chuỗi — giới hạn: không chạy màn Bán hàng thật)');
  const bh = (() => { try { return fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8'); } catch { return ''; } })();
  const dongHoi = (bh.match(/const canHoiVc = [^\n]*/) || [''])[0];
  k('E1 canHoiVc dùng CÙNG vị từ thanBaoGio (không riêng "có khách + có voucher") và bỏ đơn sàn (!kenhId) — không báo lại vô tận',
    /const canHoiVc = coManKhach && !kenhId && !!thanBaoGio\(\{ gio, khach, ma, qr \}\) && !qr && !layDonRieng\(gio\);/.test(dongHoi), dongHoi);
  const mc = (() => { try { return fs.readFileSync(path.join(SRC, 'pages', 'ManKhach', 'ManChay.jsx'), 'utf8'); } catch { return ''; } })();
  k('E2 ManChay truyền nội dung (nd) cho ManChonVoucher (gợi ý / thông điệp)', /<ManChonVoucher cv=\{tt\.chon_voucher\} nd=\{nd\}/.test(mc), '');

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('SẬP:', e.stack); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
