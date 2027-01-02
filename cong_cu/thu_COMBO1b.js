#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ COMBO-1b — quầy bán combo: form Cài đặt, giỏ, tự gỡ mã / voucher %, bill, tem, màn khách, Lịch sử đơn, làm lại, đền, báo cáo;
 *  máy chủ: D1 (phiên chụp giá lẻ từng ô) + D2 (báo giá mềm khi mã % đụng Giờ vàng / hai voucher %).
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_COMBO1b.js
 *  Đột biến (viec/COMBO-1b/dot_bien.py) chép cả server/ + client/src + cong_cu/ ra thư mục tạm rồi chạy bài TRONG bản sao.
 *
 *  Khuôn thu_COMBO1a.js: database.js thật + libsql thật trên kho TẠM, SX giả, máy chủ express thật; phép thuần của client nạp bằng import();
 *  thành phần .jsx dựng bằng esbuild + react-dom/server (khuôn thu_MANKHACH2b.js). Thao tác bấm thật trên trình duyệt: cong_cu/ban_sao/kich_ban/19_combo.js.
 *  Số tay ghi thẳng trong ca — KHÔNG chép công thức. Món: A Trà 30.000 (cỡ L 35.000) · B Bánh 25.000 · C 40.000 · T topping 5.000 (của A) · M mua kèm 20.000.
 *  CB1 50.000: ô Trà (A · đổi A L +5.000) + ô Bánh (B · đổi C +3.000), hạng Vàng 5 % (hạng thường 10 %) → chia A 27.273 + B 22.727.
 * ════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_combo1b_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_combo1b_' + crypto.randomBytes(12).toString('hex');
process.env.KH_JWT_SECRET = 'thu_combo1b_kh_' + crypto.randomBytes(12).toString('hex');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), crypto.randomBytes(64)]);

/** Module ES của client; thiếu file (code gốc) → {} — ca dùng nó đỏ, bài không sập. */
const nap = async (...p) => { try { return await import(pathToFileURL(path.join(SRC, ...p)).href); } catch (e) { return { loiNap: e.message }; } };
/** Dựng thành phần .jsx thật → hàm vẽ ra HTML. */
function dung(ten, ...p) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `import * as M from ${J(path.join(SRC, ...p))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (p) => renderToStaticMarkup(createElement(M[${J(ten)}], p)); export const M_ = M;`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl', '.jpg': 'dataurl', '.svg': 'dataurl', '.webp': 'dataurl' },
  });
  const mo = { exports: {} };
  const kho = { getItem: () => null, setItem() {}, removeItem() {} };   // vài file client đọc localStorage lúc nạp
  new Function('module', 'exports', 'require', 'localStorage', kq.outputFiles[0].text)(mo, mo.exports, require, kho);
  return mo.exports;
}
const chuHtml = (h) => String(h).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '|').replace(/\|+/g, '|');

async function main() {
  const cb0 = await nap('pages', 'BanHang', 'combo.js'), T0 = await nap('pages', 'BanHang', 'tinh.js');
  const HD = await nap('utils', 'hoaDon.js'), IP = await nap('utils', 'inPhieu.js'), F = await nap('pages', 'CaiDat', 'comboForm.js');

  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia,
    callSxApi: async (url, ...a) => { if (/products-with-stock/.test(url)) throw new Error('SX giả: menu lấy từ POS'); return sxGia(url, ...a); } };

  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const [A, B, C, T, M] = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 5');
  for (const [p, g, ten] of [[A, 30000, 'Trà A'], [B, 25000, 'Bánh B'], [C, 40000, 'Bánh C'], [T, 5000, 'Trân châu T'], [M, 20000, 'Nước M']]) {
    await db.run("UPDATE pos_products SET price = ?, name = ?, is_special_group = 0, category = 'tra', la_topping = 0, topping_cho_mon = NULL WHERE id = ?", [g, ten, p.id]);
    p.name = ten;
  }
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await db.run("INSERT OR REPLACE INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 35000, 1.4)", [A.id]);
  await require('./gia_lap/monThu').dungMonThu(db);

  const app = express();
  app.use(express.json());
  for (const [url, r] of [['orders', 'orders'], ['products', 'products'], ['chuong-trinh', 'chuong-trinh'], ['thanh-toan', 'thanh-toan'], ['hoa-don', 'hoaDon'], ['reports', 'reports']]) {
    app.use('/api/pos/' + url, require(path.join(MAY_CHU, 'routes', r + '.js')));
  }
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/hoan', require(path.join(MAY_CHU, 'hoan', 'duong.js')));   // L4: nút Hoàn tiền hiện hay không do cửa này trả trần
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
  const mk = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
  const hangDoi = require(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'));
  const lamLai = require(path.join(MAY_CHU, 'kho', 'lamLai.js'));
  const { dongHoaDonKhach } = require(path.join(MAY_CHU, 'utils', 'dongHoaDon.js'));
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const THE_CHU = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body, tho = null) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: tho || (body ? J(body) : undefined), headers: { 'Content-Type': tho ? 'image/png' : 'application/json', Authorization: 'Bearer ' + THE_CHU } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const im = async (f) => { imLang(); try { return await f(); } catch (e) { return { loi: e.message }; } finally { noiLai(); } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 10000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'], ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(key, v);

  let soSdt = 0;
  const khach = async () => { const s = '0938' + String(700000 + (++soSdt)); await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [s, 'Khách CB ' + s]); return s; };
  const VANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Vàng', 100000, 10, 10, 97, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  const khachVang = async () => {
    const s = await khach();
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng', 100000, NULL, '2026-01-01T00:00:00', '2099-12-31T23:59:59')`, [s, VANG]);
    return s;
  };
  const phat = async (s, kieu, gt) => {
    const tx = await db.beginTransaction();
    try { const v = await vc.phatVoucher(tx, { ten: 'X ' + kieu, kieu, gia_tri: gt, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null, han_ngay: 30, chinh_chu: 0, id: null }, s, 'tay', {});
      await tx.commit(); return v.code; } catch (e) { await tx.rollback(); return 'lỗi ' + e.message; }
  };
  const tinh = (body) => goi('POST', '/pos/orders/tinh-thu', body);
  const ban = async (items, body = {}) => {
    const than = { customer_name: 'Khách COMBO-1b', items, payment_method: 'cash', ...body };
    const t = await tinh(than);
    return goi('POST', '/pos/orders', { ...than, cash_amount: t.total ?? 0 });
  };
  const c = (o, p, co, tp) => ({ o, product_id: p.id, co: co || null, topping: (tp || []).map(([t, n]) => ({ product_id: t.id, so_phan: n })) });
  const cb = (id, chon, sl = 1, note = null) => ({ combo_id: id, quantity: sl, note, chon });
  const MD = () => [c(0, A), c(1, B)];
  const mon = (p, sl = 1, tp) => ({ product_id: p.id, quantity: sl, ...(tp ? { topping: tp.map(([t, n]) => ({ product_id: t.id, so_phan: n })) } : {}) });
  const taoCt = async (than) => {
    const r = await goi('POST', '/pos/chuong-trinh', { ...than, dang_bat: false });
    const id = r.chuong_trinh?.id;
    if (!id) return { id: null, r };
    await goi('PUT', `/pos/chuong-trinh/${id}/anh`, null, PNG);
    const b = await goi('PUT', `/pos/chuong-trinh/${id}`, { dang_bat: true });
    return { id, r, b };
  };
  const O1 = [{ ten: 'Trà', mac_dinh: { mon: A.id, co: null }, doi: [{ mon: A.id, co: 'lon', chenh: 5000 }] }, { ten: 'Bánh', mac_dinh: { mon: B.id, co: null }, doi: [{ mon: C.id, co: null, chenh: 3000 }] }];
  const COMBO = (them = {}) => ({ ten: 'Combo Trà Bánh', kieu: 'combo', kenh: 'quay', gia: 50000, o: O1, mua_kem: [M.id], cong_hang: true, hang_pt: { [VANG]: 5 },
    tich_diem: true, cho_voucher: true, khong_thoi_han: true, ...them });
  const CB1 = (await taoCt(COMBO())).id;
  const CBOFF = (await taoCt(COMBO({ ten: 'Combo Tắt', tich_diem: false, cho_voucher: false }))).id;
  const chayCb = (await goi('GET', '/pos/chuong-trinh/dang-chay')).combo || [];
  const cbMau = chayCb.find((x) => x.id === CB1);
  const spT = { product_id: T.id, name: T.name, unit_price: 5000 };

  /** Dòng giỏ combo dựng ĐÚNG cách khung chọn dựng: mặc định rồi đổi ô. */
  const dongGio = (doi = {}, them = {}) => {
    const chon = cb0.chonMacDinh(cbMau).map((x) => (doi[x.o] ? { ...cb0.chonMonO(x.o, cb0.luaChonO(cbMau.o[x.o])[doi[x.o].vt ?? 0]), topping: doi[x.o].tp || [] } : x));
    return { key: 1, combo_id: CB1, combo: cbMau, product_name: cbMau.ten, unit_price: cbMau.gia, quantity: 1, note: '', topping: [], chon, ...them };
  };
  const dongMon = (p, gia, them = {}) => ({ key: 9, product_id: p.id, product_name: p.name, unit_price: gia, quantity: 1, note: '', topping: [], ...them });

  // ════════════════════════════════════════════════════════════════════════
  muc('G — giỏ quầy (BanHang/combo.js + tinh.js thật)');
  await chay('G1', async () => {
    const d = dongGio({ 0: { vt: 1, tp: [{ ...spT, so_phan: 2 }] }, 1: { vt: 1 } }, { quantity: 2, note: ' ít đường ' });
    const than = T0.thanTinhThu([d], null, '');
    k('G1 giỏ gửi ĐÚNG { combo_id, quantity, note, chon: [{ o, product_id, co, topping: [{ product_id, so_phan }] }] } — so BẰNG, không khoá nào thừa (không tiền)',
      J(than.items) === J([{ combo_id: CB1, quantity: 2, note: 'ít đường', chon: [{ o: 0, product_id: A.id, co: 'lon', topping: [{ product_id: T.id, so_phan: 2 }] },
        { o: 1, product_id: C.id, co: null, topping: [] }] }]), J(than.items));
    const r = await tinh(than);
    k('G1b máy chủ nhận đúng thân đó: 2 × (50.000 + 8.000 + 2 topping 5.000) = 136.000', r.total === 136000, `${moTa(r)} ${r.total}`);
  });
  await chay('G2', async () => {
    const g1 = cb0.datCombo([dongGio()], dongGio({}, { key: 2, quantity: 2 }));
    k('G2a cùng combo, cùng lựa chọn → MỘT dòng, cộng số lượng 1 + 2 = 3', g1.length === 1 && g1[0].quantity === 3 && g1[0].key === 1, J(g1.map((m) => [m.key, m.quantity])));
    const khac = [dongGio({ 1: { vt: 1 } }), dongGio({ 0: { vt: 1 } }), dongGio({ 0: { tp: [{ ...spT, so_phan: 1 }] } }), dongGio({ 0: { tp: [{ ...spT, so_phan: 2 }] } }), dongGio({}, { note: 'mang về' })]
      .map((m, i) => ({ ...m, key: 10 + i }));
    k('G2b khác món / cỡ / topping / số phần / ghi chú → mỗi thứ một dòng riêng (6 dòng)', khac.reduce((g, m) => cb0.datCombo(g, m), [dongGio()]).length === 6);
    const g3 = cb0.datCombo([dongGio(), dongGio({ 1: { vt: 1 } }, { key: 5 })], dongGio({ 1: { vt: 1 } }, { key: 99, quantity: 4 }), 5);
    k('G2c sửa dòng 5 → thay tại chỗ, giữ khoá dòng, số lượng mới 4 (không cộng vào chính nó)', g3.length === 2 && g3[1].key === 5 && g3[1].quantity === 4, J(g3.map((m) => [m.key, m.quantity])));
    const g4 = cb0.datCombo([dongGio({}, { quantity: 2 }), dongGio({ 1: { vt: 1 } }, { key: 5 })], dongGio({}, { key: 99, quantity: 1 }), 5);
    k('G2d sửa dòng 5 thành trùng dòng 1 → nhập vào dòng 1 (2 + 1 = 3), dòng 5 mất', g4.length === 1 && g4[0].key === 1 && g4[0].quantity === 3, J(g4.map((m) => [m.key, m.quantity])));
  });
  await chay('G4', async () => {
    const gio = [dongMon(A, 30000, { topping: [{ ...spT, so_phan: 1 }] }), dongGio({ 0: { tp: [{ ...spT, so_phan: 1 }] }, 1: { vt: 1 } }, { key: 2, quantity: 2 }), dongMon(M, 20000, { key: 3 })];
    const r = await tinh(T0.thanTinhThu(gio, null, ''));
    const vt = T0.viTriMayChu(gio);
    k('G4a vị trí dòng máy chủ của từng dòng giỏ: món có topping 0 · combo 2 · món M 5; số dòng 6 = số dòng máy chủ trả', J(vt) === '[0,2,5]' && T0.soDongMayChu(gio) === 6 && r.items?.length === 6,
      `${J(vt)} · ${T0.soDongMayChu(gio)} · ${r.items?.length}`);
    k('G4b dòng máy chủ ở vị trí 5 đúng là M', r.items?.[vt[2]]?.product_id === M.id);
    const t = cb0.tienDong(r.items.slice(vt[1], vt[1] + cb0.soDongCua(gio[1])));
    k('G4c tiền dòng combo = cộng các dòng máy chủ: 2 × (50.000 + 3.000 + 5.000) = 116.000', t.tien === 116000 && t.goc === 116000, J(t));
    k('G4d đếm món: 1 ly + 2 combo × 2 món + 1 = 6', gio.reduce((s, m) => s + cb0.soMonCua(m), 0) === 6);
    k('G4e tồn: topping T đang cần trong giỏ = 1 (ly lẻ) + 2 (2 combo × 1 phần) = 3; món C = 2; bỏ dòng đang sửa thì còn 1',
      T0.tpCanTrongGio(gio, T.id) === 3 && T0.tpCanTrongGio(gio, C.id) === 2 && T0.tpCanTrongGio(gio, T.id, 2) === 1, `${T0.tpCanTrongGio(gio, T.id)} · ${T0.tpCanTrongGio(gio, C.id)}`);
  });
  await chay('G5', async () => {
    const kh = (d) => T0.khoaTinh([d], null, '');
    const goc0 = kh(dongGio());
    k('G5a đổi món / cỡ / topping / số lượng trong combo → khoá hỏi giá ĐỔI (không giữ số cũ)', new Set([goc0, kh(dongGio({ 1: { vt: 1 } })), kh(dongGio({ 0: { vt: 1 } })),
      kh(dongGio({ 0: { tp: [{ ...spT, so_phan: 1 }] } })), kh(dongGio({}, { quantity: 2 }))]).size === 5);
    k('G5b chỉ đổi ghi chú → khoá giữ nguyên (không hỏi lại máy chủ)', kh(dongGio({}, { note: 'x' })) === goc0);
    k('G5c (K5) giỏ KHÔNG combo: khoá y như trước, từng ký tự', T0.khoaTinh([dongMon(A, 30000, { quantity: 2 })], null, 'abc') === `{"sdt":null,"mon":[[${A.id},2]],"ma":"ABC"}`,
      T0.khoaTinh([dongMon(A, 30000, { quantity: 2 })], null, 'abc'));
    k('G5d (K5) dòng món thường: khoá gộp y như trước', T0.khoaGop(dongMon(A, 30000, { note: 'n', co: 'lon', topping: [{ ...spT, so_phan: 2 }] })) === `${A.id}|${T.id}x2|n|lon`);
  });
  await chay('G6', async () => {
    const sV = await khachVang();
    const doi = dongGio({ 0: { vt: 1 }, 1: { vt: 1 } });
    const r1 = await tinh(T0.thanTinhThu([doi], { phone: sV, name: 'V' }, ''));
    k('G6a dòng nền xanh từ số tinh-thu: khách Vàng, đổi 2 ô → "Combo 50.000đ + chênh 8.000đ − hạng Vàng 5% → 55.100đ"',
      cb0.cauTinhCombo(r1, 5) === 'Combo 50.000đ + chênh 8.000đ − hạng Vàng 5% → 55.100đ', cb0.cauTinhCombo(r1, 5));
    const r2 = await tinh(T0.thanTinhThu([dongGio({ 0: { tp: [{ ...spT, so_phan: 1 }] } }, { quantity: 2 })], null, ''));
    k('G6b khách lẻ, 2 combo có topping → "2 × (Combo 50.000đ + topping 5.000đ) → 110.000đ" (không chênh, không hạng)',
      cb0.cauTinhCombo(r2, 0) === '2 × (Combo 50.000đ + topping 5.000đ) → 110.000đ', cb0.cauTinhCombo(r2, 0));
    k('G6c chưa có số máy chủ → không câu nào (màn không tự tính)', cb0.cauTinhCombo(null, 5) === '' && cb0.cauTinhCombo({ total: 1 }, 5) === '');
    k('G6d nhãn từng lựa chọn: mặc định · +5.000đ; chênh 0 → "đổi miễn phí"', J(cb0.luaChonO(cbMau.o[0]).map(cb0.nhanLuaChon)) === J(['mặc định', '+5.000đ']) && cb0.nhanLuaChon({ chenh: 0 }) === 'đổi miễn phí');
    const spDs = (await goi('GET', '/pos/products')).data;
    const veKhung = (doi) => dung('default', 'pages', 'BanHang', 'KhungCombo.jsx').ve({ combo: { ...cbMau, mua_kem: [M.id] }, sp: spDs.map((p) => (doi[p.id] ? { ...p, ...doi[p.id] } : p)), gio: [], khach: null, hang: null, giaMon: (p) => p.price, giaTopping: (p) => p.price });
    const nut = (html, chu) => (html.match(/<button[^>]*>.*?<\/button>/g) || []).find((b) => b.includes(chu)) || '';
    const CT = { chua_cong_thuc: true, stock_quantity: null, khong_quan_kho: false };
    const h0 = veKhung({}), h1 = veKhung({ [C.id]: CT, [M.id]: CT });
    k('G7a món đổi / món mua kèm CHƯA CÓ CÔNG THỨC → nút khoá, ghi "Chưa bán được" (không để tới lúc thu mới báo)', [['Bánh C', h1], ['Nước M', h1]].every(([c, h]) => /disabled/.test(nut(h, c)) && nut(h, c).includes('Chưa bán được')), `${nut(h1, 'Bánh C')} ${nut(h1, 'Nước M')}`);
    k('G7b (K5) món đủ công thức → nút bấm được, giá như thường', [['Bánh C', '+3.000đ'], ['Nước M', '20.000đ']].every(([c, g]) => nut(h0, c) && !/disabled/.test(nut(h0, c)) && nut(h0, c).includes(g)), `${nut(h0, 'Bánh C')} ${nut(h0, 'Nước M')}`);
    const theoId = new Map(spDs.map((p) => [p.id, p]));
    const thieu = (doi, n) => cb0.thieuMon(dongGio().chon, n, new Map([...theoId].map(([i, p]) => [i, doi[i] ? { ...p, ...doi[i] } : p])), (p) => (p.khong_quan_kho ? Infinity : Number(p.stock_quantity ?? Infinity)));
    k('G7c món ĐANG CHỌN chưa có công thức → không cho vào giỏ; tồn 2: 2 combo được, 3 combo báo thiếu', thieu({ [A.id]: CT }, 1) === `${theoId.get(A.id).name} chưa có công thức — chưa bán được`
      && thieu({ [A.id]: { stock_quantity: 2, khong_quan_kho: false } }, 2) === '' && /chỉ còn 2/.test(thieu({ [A.id]: { stock_quantity: 2, khong_quan_kho: false } }, 3)), thieu({ [A.id]: CT }, 1));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('V — tự gỡ mã / voucher không đi cùng combo (4c) · D2 báo giá mềm');
  const CAU_PT = 'Đơn có combo chỉ dùng được voucher giảm tiền cho cả đơn. Muốn dùng voucher % hoặc giảm theo món thì tách món ngoài combo sang đơn khác';
  await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('CBPT10', 'percent', 10, 0, 0, 1)");
  await chay('V', async () => {
        const s = await khach();
    const vTien = await phat(s, 'tien', 5000), vPt = await phat(s, 'phan_tram', 10);
    const gio = [dongGio(), dongMon(M, 20000, { key: 3 })];
    const r1 = await tinh(T0.thanTinhThu(gio, null, 'cbpt10'));
    const g1 = cb0.goVoucherTuTinhThu(r1, 'cbpt10', []);
    k('V1 mã % gõ tay + combo → gỡ ô mã; tổng 70.000 không trừ', g1.goMa === true && r1.total === 70000, `${J(g1)} · ${r1.total}`);
    k('V2 câu báo nêu ĐÚNG mã, lý do nguyên câu máy chủ, "chưa bị tính là đã dùng"', cb0.baoGoVoucher(g1.go) === `Đã gỡ CBPT10: ${CAU_PT}. Mã chưa bị tính là đã dùng.`, cb0.baoGoVoucher(g1.go));
    const r2 = await tinh(T0.thanTinhThu(gio, { phone: s, name: 'K' }, '', null, [vTien, vPt]));
    const g2 = cb0.goVoucherTuTinhThu(r2, '', [vTien, vPt]);
    k('V3 voucher % trong ví bị gỡ, voucher TIỀN giữ: 70.000 − 5.000 = 65.000', J(g2.go) === J([[vPt, CAU_PT]]) && !g2.goMa && r2.total === 65000, `${J(g2)} · ${r2.total}`);
    k('V4 đường màn khách đã ghép: máy chủ bỏ voucher kèm lý do → báo; khách tự bỏ chọn (không lý do) → không báo',
      J(cb0.goVoucherTuManKhach([vTien, vPt], { chon: [vTien], loi: { [vPt]: CAU_PT } }, [vPt])) === J([[vPt, CAU_PT]]) && J(cb0.goVoucherTuManKhach([vTien, vPt], { chon: [vTien], loi: {} }, [vPt])) === '[]');
    k('V4b voucher bị bỏ ở màn khách vì lý do KHÁC combo → không vào câu "gỡ … chưa bị tính là đã dùng"',
      J(cb0.goVoucherTuManKhach([vPt], { chon: [], loi: { [vPt]: 'Voucher đã được dùng' } }, [])) === '[]' && J(cb0.goVoucherTuManKhach([vPt], { chon: [], loi: { [vPt]: 'Voucher đã được dùng' } })) === '[]');
    await db.run("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES ('q-cb1b', '', '', ?), ('q-cb1b2', '', '', ?)", [getNow(), getNow()]);
    const gK = await im(() => mk.baoGio('q-cb1b', { ...T0.thanTinhThu(gio, { phone: s, name: 'K' }, '', null, [vTien, vPt]) }, chu.username));
    const gT = await im(() => mk.baoGio('q-cb1b2', { ...T0.thanTinhThu([dongMon(M, 20000, { key: 3 })], { phone: s, name: 'K' }, '', null, [vTien]) }, chu.username));
    k('V4c máy chủ màn khách nói rõ mã nào bị bỏ VÌ COMBO (vi_combo); giỏ không combo không có khoá', J(gK?.vi_combo) === J([vPt]) && J(gK?.chon) === J([vTien]) && J(gT?.chon) === J([vTien]) && !('vi_combo' in gT), `${J(gK)} · ${J(gT)}`);
    const srcBH = fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
    const noi = new Function('nhanTraLoi', 'goVoucherTuManKhach', 'baoGoVoucher', 'laCombo', 'gio', 'vcChon', 'kq', `let bao = ''; const setLoi = (x) => { bao = x; }, setVcChon = () => {}, setVcLoi = () => {};
      const luotVc = { current: 1 }, lanVc = { current: 0 }, moiNhat = { current: { gio, vcChon } };\n${srcBH.slice(srcBH.indexOf('const baoGo = '), srcBH.indexOf('const latVoucher'))}\nnhanVc(1, kq); return bao;`);
    const chayNoi = (g, kq) => noi(T0.nhanTraLoi, cb0.goVoucherTuManKhach, cb0.baoGoVoucher, cb0.laCombo, g, [vTien, vPt], kq);
    k('V4d chỗ nối trên màn (nhanVc): trả lời THẬT của máy chủ màn khách → màn báo "Đã gỡ <mã>…"; giỏ không combo → im', chayNoi(gio, gK) === `Đã gỡ ${vPt}: ${CAU_PT}. Mã chưa bị tính là đã dùng.` && chayNoi([dongMon(M, 20000, { key: 3 })], gK) === '', chayNoi(gio, gK));
    k('V5 lý do khác (hết hạn…) → không vào câu "tự gỡ vì combo" (giữ cách báo cũ)', J(cb0.goVoucherTuTinhThu({ ma_loi_code: 'MA_HET_HAN', ma_loi: 'x', voucher_loi: [{ ma: 'V', code: 'VOUCHER_HET_HAN', error: 'y' }] }, 'abc', ['V']))
      === J({ goMa: false, go: [] }) && cb0.baoGoVoucher([]) === '');
    k('V6 voucher bị gỡ KHÔNG bị tính là đã dùng', (await mot('SELECT status FROM pos_voucher_grants WHERE code = ?', [vPt]))?.status === 'available');
  });
  // Thân gửi viết THẲNG (không qua client/src) — trên code gốc nhóm này đỏ vì máy chủ, không vì thiếu file màn hình.
  await chay('D2', async () => {
    const s = await khach(), kh = { customer_phone: s, customer_name: 'K' };
    const vPt = await phat(s, 'phan_tram', 10), vPt2 = await phat(s, 'phan_tram', 15);
    const MV = { ...mon(M), sx_product_type: M.sx_product_type, sx_product_id: M.sx_product_id };
    const gv = Number(getNow().slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gv).padStart(2, '0')}:00`], ['flash_end', `${String((gv + 2) % 24).padStart(2, '0')}:00`], ['flash_percent', 20],
      ['flash_product_keys', J([`${M.sx_product_type}_${M.sx_product_id}`])]]) await datCaiDat(key, v);
    const d1 = await tinh({ items: [cb(CB1, MD()), MV], discount_code: 'CBPT10' });
    const d1c = await tinh({ items: [MV], discount_code: 'CBPT10' });
    const d1d = await goi('POST', '/pos/orders', { customer_name: 'x', payment_method: 'cash', cash_amount: 66000, discount_code: 'CBPT10', items: [cb(CB1, MD()), MV] });
    k('D2a Giờ vàng + mã % + giỏ có combo → 200, gỡ mã bằng lời combo; tổng 50.000 + 16.000 = 66.000', d1.status === 200 && d1.total === 66000 && d1.ma_loi_code === 'COMBO_CHI_VOUCHER_TIEN' && d1.ma_loi === CAU_PT,
      `${moTa(d1)} · ${d1.total} · ${d1.ma_loi_code}`);
    k('D2b (K5) giỏ KHÔNG combo + Giờ vàng + mã % → vẫn 400 như cũ', d1c.status === 400 && d1c.code !== 'COMBO_CHI_VOUCHER_TIEN', moTa(d1c));
    k('D2c POST thật với mã % vẫn bị từ chối (400), không đơn nào ghi', d1d.status === 400, moTa(d1d));
    const d3 = await tinh({ ...kh, items: [cb(CB1, MD()), MV], vouchers: [vPt] });
    k('D2d Giờ vàng + voucher % + combo → 200, voucher gỡ bằng lời combo (không phải lời Giờ vàng)', d3.status === 200 && d3.voucher_loi?.length === 1 && d3.voucher_loi[0].code === 'COMBO_CHI_VOUCHER_TIEN'
      && d3.voucher_loi[0].error === CAU_PT && d3.voucher_loi[0].ma === vPt, `${moTa(d3)} · ${J(d3.voucher_loi)}`);
    await datCaiDat('flash_enabled', 'false');
    const d4 = await tinh({ ...kh, items: [cb(CB1, MD()), MV], vouchers: [vPt, vPt2] });
    k('D2e hai voucher % + combo → 200, gỡ CẢ HAI bằng lời combo, tổng 70.000', d4.status === 200 && d4.total === 70000 && J((d4.voucher_loi || []).map((x) => [x.ma, x.code]).sort())
      === J([[vPt, 'COMBO_CHI_VOUCHER_TIEN'], [vPt2, 'COMBO_CHI_VOUCHER_TIEN']].sort()), `${moTa(d4)} · ${d4.total} · ${J(d4.voucher_loi)}`);
    const g7 = await goi('POST', '/pos/orders/tinh-thu', { items: [cb(CB1, MD())], chuong_trinh_id: 1 });
    k('B7 đơn chương trình theo người + combo → COMBO_KHONG_GOP kèm câu tiếng Việt (màn hiện nguyên câu)', g7.status === 400 && g7.code === 'COMBO_KHONG_GOP' && /combo/.test(g7.error || ''), moTa(g7));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('D1 — phiên chụp giá lẻ từng ô, chốt chia theo bản chụp');
  const chot = async (p, khachDua = 50000) => (p?.body?.phien ? im(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p.body.phien.id]), 'tien_mat', { khachDua, nguoi: chu.username })) : { loi: 'không phiên' });
  const giaDon = async (ch) => J((await db.query('SELECT unit_price FROM pos_order_items WHERE order_id = ? ORDER BY id', [ch?.body?.order?.id ?? -1])).map((x) => x.unit_price));
  const phien = () => im(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB1, MD())] } }, chu.username));
  await chay('D1', async () => {
    const p = await phien();
    const chup = await mot('SELECT combo_chup FROM pos_phien_thanh_toan WHERE id = ?', [p?.body?.phien?.id ?? -1]);
    k('D1a phiên chụp giá lẻ từng ô: le = [30000, 25000]', J(JSON.parse(chup?.combo_chup || '[{}]')[0].le) === '[30000,25000]', chup?.combo_chup?.slice(0, 200));
    await db.run('UPDATE pos_products SET price = 90000 WHERE id = ?', [A.id]);
    const ch = await chot(p);
    k('D1b chủ quán đổi giá Trà 30.000 → 90.000 lúc khách đang quét: chốt vẫn chia 27.273 + 22.727 (theo lúc tạo phiên), tổng 50.000', ch?.body?.order?.total === 50000 && await giaDon(ch) === '[27273,22727]',
      `${ch?.body?.order?.total} · ${await giaDon(ch)} · ${J(ch).slice(0, 160)}`);
    await db.run('UPDATE pos_products SET price = 30000 WHERE id = ?', [A.id]);
    const p2 = await phien();
    await db.run("UPDATE pos_phien_thanh_toan SET combo_chup = json_remove(combo_chup, '$[0].le') WHERE id = ?", [p2?.body?.phien?.id ?? -1]);
    await db.run('UPDATE pos_products SET price = 75000 WHERE id = ?', [A.id]);
    const ch2 = await chot(p2);
    await db.run('UPDATE pos_products SET price = 30000 WHERE id = ?', [A.id]);
    k('D1c (K5) phiên CŨ chưa có `le` → chạy như hôm nay: chia theo giá lúc chốt 75.000 : 25.000 → 37.500 + 12.500', ch2?.body?.order?.total === 50000 && await giaDon(ch2) === '[37500,12500]', `${await giaDon(ch2)} · ${J(ch2).slice(0, 160)}`);
    const p3 = await im(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB1, [c(0, A), c(1, C)])] } }, chu.username));   // khách đổi Bánh B → C
    await db.run('UPDATE pos_products SET price = 0 WHERE id = ?', [B.id]);
    const ch3 = await chot(p3, 53000);
    await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [B.id]);
    k('D1d món MẶC ĐỊNH (khách đã đổi sang món khác) bị xoá giá lúc QR đang chờ → đơn khách đã trả VẪN chốt được, chia theo bản chụp 27.273 + (22.727 + 3.000)', ch3?.body?.order?.total === 53000
      && await giaDon(ch3) === '[27273,25727]', `${await giaDon(ch3)} · ${J(ch3).slice(0, 200)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C — bill, tem, màn khách, Lịch sử đơn, làm lại, đền, báo cáo (đơn thật)');
  // Đơn 1: 2 combo đổi bánh C + 1 topping / ly, ghi chú; 1 ly A lẻ có topping. Đơn 2: combo tắt điểm. Đơn 3: đơn thường.
  const r1 = await ban([cb(CB1, [c(0, A, null, [[T, 1]]), c(1, C)], 2, 'ít đá'), mon(A, 1, [[T, 1]])], { customer_phone: await khachVang() });
  const r2 = await ban([cb(CBOFF, MD()), mon(M)]);
  const r3 = await ban([mon(A, 2, [[T, 1]]), mon(B)]);
  await goi('PUT', `/pos/chuong-trinh/${CB1}`, { ten: 'Tên đổi sau khi bán', gia: 60000 });   // đổi tên + giá SAU khi bán
  const layHd = async (r) => (await goi('GET', `/pos/hoa-don/${r.order?.id}`)).hoa_don;
  await chay('B', async () => {
    const hd = await layHd(r1);
    const to = HD.danhSachTo(hd, {}, {})[0];
    // Vàng 5 %: A 27.273 → 25.909, C 22.727 + 3.000 = 25.727 → 24.441 ⇒ mỗi combo 50.350; gốc 53.000. Topping Vàng 10 %: 4.500.
    k('B1a bill: combo MỘT dòng — tên LÚC BÁN, SL 2, tiền 100.700đ (gốc 106.000đ), ghi chú', J([to.mon[0].combo, to.mon[0].sl, to.mon[0].ten, to.mon[0].tien, to.mon[0].tien_goc, to.mon[0].ghi_chu])
      === J([true, 2, 'Combo Trà Bánh', '100.700đ', '106.000đ', 'ít đá']), J(to.mon[0]));
    k('B1b món bên trong thụt vào, không ghi tiền; món đổi ghi "(+3.000đ)"; topping con ghi tiền', J(to.mon.slice(1, 4).map((m) => [!!m.con, m.ten, m.tien])) === J([[true, 'Trà A (M)', ''], [true, '+ Trân châu T', '9.000đ'], [true, 'Bánh C (+3.000đ)', '']]), J(to.mon.slice(1, 4)));
    k('B1c món lẻ cạnh combo vẫn dòng thường có tiền (27.000đ + topping 4.500đ)', to.mon.length === 6 && !to.mon[4].con && to.mon[4].tien === '27.000đ' && to.mon[5].tien === '4.500đ', J(to.mon.slice(4)));
    const tien = to.mon.reduce((s, m) => s + Number(String(m.tien).replace(/\D/g, '') || 0), 0);
    k('B1d cộng mọi dòng có tiền = tổng đơn (100.700 + 9.000 + 27.000 + 4.500 = 141.200)', tien === 141200 && r1.order?.total === 141200, `${tien} · ${r1.order?.total}`);
    const lai = HD.danhSachTo(hd, {}, { soLanInLai: 3 });
    const VeTo = dung('HoaDonTo', 'components', 'InvoicePreview.jsx').ve;
    const html = chuHtml(VeTo({ to }));
    k('B1e tờ vẽ thật: "2 x Combo Trà Bánh", "· Trà A", không có "undefined"', html.includes('2 x Combo Trà Bánh') && html.includes('· Trà A') && html.includes('· Bánh C (+3.000đ)') && !/undefined|NaN/.test(html), html.slice(0, 600));
    k('B2 in lại: tờ vẫn mang "IN LẠI", vẫn chữ lúc bán (tên combo đã đổi, giá đã đổi)', /IN LẠI/.test(HD.dungHoaDon(hd, {}, { inLai: true, gom: true }).in_lai || '') && lai.every((t) => t.mon[0].ten === 'Combo Trà Bánh' && t.mon[0].tien === '100.700đ'), J(lai.map((t) => t.mon[0])));
    const h2 = await layHd(r2), t2 = HD.danhSachTo(h2, {}, {})[0];
    k('B3a combo TẮT điểm → dòng "KHÔNG TÍCH ĐIỂM" NGAY DƯỚI dòng combo; combo bật điểm không có', t2.mon[0].combo && t2.mon[1].khong_diem === true && /KHÔNG TÍCH ĐIỂM/.test(t2.mon[1].ten) && !to.mon.some((m) => m.khong_diem), J(t2.mon.slice(0, 2)));
    k('B3b dòng đó vẽ ra tờ, không kèm "undefined x"', /KHÔNG TÍCH ĐIỂM/.test(chuHtml(VeTo({ to: t2 }))) && !/undefined/.test(chuHtml(VeTo({ to: t2 }))));
    const h3 = await layHd(r3);
    k('B4a (K5) đơn KHÔNG combo: danhSachTo giống hệt dungHoaDon từng khoá', J(HD.danhSachTo(h3, {}, {})[0]) === J(HD.dungHoaDon(h3, {}, { lien: 'khach' })) && h3.combo === undefined);
    const thang = HD.dungHoaDon(hd, {}, { lien: 'khach' });
    k('B4b (K5, /api/kh) dungHoaDon không cờ → vẫn từng dòng hàng (dòng i ↔ mon[i]), không dòng combo', thang.mon.length === hd.mon.length && !thang.mon.some((m) => m.combo || m.con), J(thang.mon.map((m) => m.ten)));
    const dk = await im(async () => dongHoaDonKhach(await mot('SELECT * FROM pos_orders WHERE id = ?', [r1.order.id])));
    k('B4c (đổi ở COMBO-1c) dòng hoá đơn App KH của đơn combo: cùng cách gom với bill quầy — combo một dòng có tiền, món bên trong ngay dưới không tiền', Array.isArray(dk) && J(dk.filter((d) => d.loai === 'mon').map((d) => [d.trai, d.phai]))
      === J([['2 x Combo Trà Bánh', '100.700đ'], ['· Trà A (M)', ''], ['+ Trân châu T', '9.000đ'], ['· Bánh C (+3.000đ)', ''], ['1 x Trà A (M)', '27.000đ'], ['+ Trân châu T', '4.500đ']]),
    J(Array.isArray(dk) ? dk.filter((d) => d.loai === 'mon').map((d) => [d.trai, d.phai]) : dk));
    // bill dự phòng (cửa hoá đơn lỗi)
    const don = await goi('GET', `/pos/orders/${r1.order.id}`);
    const DP = dung('default', 'components', 'InvoicePrint.jsx').M_.dongDuPhong;
    const dp = DP ? DP(don) : [];
    k('B5 bill dự phòng: combo một dòng 53.000 → 50.350 × 2, 3 dòng bên trong, món lẻ giữ nguyên', dp.length === 6 && J([dp[0].product_name, dp[0].quantity, dp[0].unit_price, dp[0].tier_unit_price]) === J(['Combo Trà Bánh', 2, 53000, 50350])
      && dp[1].con === true && dp[3].con === true && dp[4].con === undefined, J(dp.slice(0, 2)));
  });
  await chay('T', async () => {
    const don = await goi('GET', `/pos/orders/${r1.order?.id}`);
    k('T0 GET /orders/:id trả khoá combo (tên lúc bán) — đơn thường KHÔNG có khoá', don.combo?.[0]?.ten === 'Combo Trà Bánh' && !('combo' in (await goi('GET', `/pos/orders/${r3.order?.id}`))), J(don.combo));
    const nhom = { [A.code]: 'tra', [C.code]: 'banh', [B.code]: 'banh', [M.code]: 'tra' };
    const cfg = { khong_pha: ['banh'] };
    const tem = IP.dungTem(don, nhom, cfg);
    k('T1 tem (số ly đếm cả đơn, TEM-LY-2): 2 ly Trà trong combo + 1 ly lẻ = 3 tem; bánh (nhóm không pha) không in; ly trong combo ghi "Trong Combo Trà Bánh"', J(tem.map((t) => [t.ten, t.combo ?? null, t.stt]))
      === J([['Trà A · THƯỜNG', 'Trong Combo Trà Bánh', '1/3'], ['Trà A · THƯỜNG', 'Trong Combo Trà Bánh', '2/3'], ['Trà A · THƯỜNG', null, '3/3']]), J(tem.map((t) => [t.ten, t.combo, t.stt])));
    k('T2 mọi ly của combo mang ghi chú của combo + topping của mình', tem[0].ghiChu === 'ít đá' && J(tem[0].topping) === J(['+ Trân châu T']) && tem[2].ghiChu === '', J(tem[0]));
    const don4 = await goi('GET', `/pos/orders/${(await ban([cb(CB1, [c(0, A), c(1, B)], 1, 'mang về')])).order?.id}`);
    k('T2b món đầu của combo là món không in tem (Trà tắt) → ghi chú vẫn tới tem của món sau', IP.dungTem(don4, nhom, { khong_pha: ['tra'] })[0]?.ghiChu === 'mang về', J(IP.dungTem(don4, nhom, { khong_pha: ['tra'] })));
    const Ve = dung('VungTrang', 'components', 'InPhieu.jsx').ve;
    k('T3 tem vẽ thật có chữ tên combo; phiếu pha chế ghi "(Trong Combo Trà Bánh)"', chuHtml(Ve({ viec: { loai: 'tem', trang: [tem[0]] } })).includes('Trong Combo Trà Bánh')
      && chuHtml(Ve({ viec: { loai: 'pha_che', kho: '80mm', trang: [].concat(IP.dungPhieuPhaChe(don, nhom, cfg)) } })).includes('(Trong Combo Trà Bánh)'), J(IP.dungPhieuPhaChe(don, nhom, cfg)));
    const d3 = await goi('GET', `/pos/orders/${r3.order?.id}`);
    k('T4 (K5) tem đơn thường: không khoá combo nào', IP.dungTem(d3, nhom, cfg).length === 2 && !J(IP.dungTem(d3, nhom, cfg)).includes('combo'));
  });
  await chay('M', async () => {
    await goi('PUT', `/pos/chuong-trinh/${CB1}`, { ten: 'Combo Trà Bánh', gia: 50000 });
    const p = await im(() => giuCho.taoPhien({ cach: 'tien_mat', don: { items: [cb(CB1, [c(0, A, null, [[T, 1]]), c(1, C)]), mon(M)] } }, chu.username));
    const hien = await im(async () => mk.dungHien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [p?.body?.phien?.id ?? -1]), chu.username));
    if (p?.body?.phien) await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [p.body.phien.id]);
    k('M1 màn khách: combo một dòng 58.000 (50.000 + 3.000 + topping 5.000), 3 dòng con không tiền, món lẻ M 20.000', J(hien?.mon?.map((m) => [m.ten, m.so_luong, !!m.con, m.thanh_tien ?? null]))
      === J([['Combo Trà Bánh', 1, false, 58000], ['Trà A (M)', 1, true, null], ['+ Trân châu T', 1, true, null], ['Bánh C', 1, true, null], ['Nước M', 1, false, 20000]]), J(hien?.mon));
    const html = chuHtml(dung('default', 'pages', 'ManKhach', 'ManThu.jsx').ve({ thu: { cach: 'tien_mat', phai_tra: 78000, ...hien } }));
    const htmlV = chuHtml(dung('default', 'pages', 'ManKhach', 'ManChonVoucher.jsx').ve({ cv: { ...hien, the: [], voucher: [] }, onCham: () => {} }));
    k('M2b màn khách lúc CHƯA thu (giỏ / chọn voucher): cùng cách vẽ — combo một dòng, dòng con không tiền', htmlV.includes('Combo Trà Bánh') && htmlV.includes('Bánh C') && !/\|0đ\|/.test(htmlV), htmlV.slice(0, 300));
    k('M2 màn khách vẽ thật: dòng con không in "0đ"', html.includes('Combo Trà Bánh') && html.includes('Bánh C') && !/\|0đ\|/.test(html), html.slice(0, 300));
    const ds = await goi('GET', '/pos/orders?limit=50');
    const cua = (r) => (ds.orders || ds.data || []).find((o) => o.id === r.order?.id);
    k('M3 Lịch sử đơn: "2× Combo Trà Bánh (Trà A + Bánh C) (ít đá), 1× Trà A"; số món 2 (combo tính một)', cua(r1)?.mon_tom === '2× Combo Trà Bánh (Trà A (M) + Bánh C) (ít đá), 1× Trà A (M)' && cua(r1)?.item_count === 2, `${cua(r1)?.mon_tom} · ${cua(r1)?.item_count}`);
    k('M4 (K5) đơn thường: "2× Trà A, 1× Bánh B", số món 2', cua(r3)?.mon_tom === '2× Trà A (M), 1× Bánh B' && cua(r3)?.item_count === 2, `${cua(r3)?.mon_tom} · ${cua(r3)?.item_count}`);
  });
  await chay('L', async () => {
    const l1 = await im(() => lamLai.docDon(db, r1.order.id, { nguoi: chu.username, luc: getNow() })), l3 = await im(() => lamLai.docDon(db, r3.order.id, { nguoi: chu.username, luc: getNow() }));
    const cac = (l) => (l?.dong || []).map((d) => [d.ten, d.trong_combo ?? null]);
    k('L1 Làm lại hiện từng món, món trong combo có trong_combo; ly lẻ cùng đơn không có', J(cac(l1)) === J([['Trà A (M)', true], ['Bánh C', true], ['Trà A (M)', null]]), `${J(cac(l1))} ${J(l1).slice(0, 200)}`);
    const ll = async (l, orderId) => { const g = await goi('POST', '/pos/kho/lam-lai', { order_id: orderId, dong: [{ dong_id: l.dong[0].dong_id, so_ly: 1, ly_do: 'pha_nham' }], ma_gui: crypto.randomUUID() });
      return { g, du: await im(() => hangDoi.duLieuLamLai(g.lam_lai?.id)) }; };
    const x1 = await ll(l1, r1.order.id), x3 = await ll(l3, r3.order.id);
    const temL = IP.dungTem(x1.du?.order, {}, {});
    k('L1b làm lại MỘT ly trong combo → tờ in (dữ liệu của trạm in) còn 1 tem, ghi tên combo + ghi chú; đơn thường không khoá combo', J(temL.map((t) => [t.ten, t.combo ?? null, t.ghiChu])) === J([['Trà A · THƯỜNG', 'Trong Combo Trà Bánh', 'ít đá']])
      && x3.du?.order && !('combo' in x3.du.order), `${moTa(x1.g)} ${J(temL.map((t) => [t.ten, t.combo, t.ghiChu]))}`);
    const x1b = await ll({ dong: [l1.dong[1]] }, r1.order.id);
    k('L1c làm lại món THỨ HAI của combo (ghi chú máy chủ ghi ở món đầu) → tem vẫn mang ghi chú "ít đá"', J(IP.dungTem(x1b.du?.order, {}, {}).map((t) => [t.ten, t.combo ?? null, t.ghiChu])) === J([['Bánh C', 'Trong Combo Trà Bánh', 'ít đá']]),
      `${moTa(x1b.g)} ${J(IP.dungTem(x1b.du?.order, {}, {}).map((t) => [t.ten, t.combo, t.ghiChu]))}`);
    await chay('L6', async () => {   // mục riêng: trên gốc hàm chưa có, không kéo sập các ca L sau
    const ct1 = HD.dongChiTiet(await goi('GET', `/pos/orders/${r1.order.id}`)), ct3 = HD.dongChiTiet(await goi('GET', `/pos/orders/${r3.order.id}`));
    const goc1 = (await db.query('SELECT combo_so, unit_price, total_price, quantity FROM pos_order_items WHERE order_id = ?', [r1.order.id])).filter((x) => x.combo_so != null);
    k('L6 bảng chi tiết đơn: combo MỘT dòng SL 2, tiền = tổng các dòng máy chủ ghi; món bên trong là dòng con, món đổi ghi chênh', ct1[0].la_combo === true && ct1[0].product_name === 'Combo Trà Bánh' && ct1[0].quantity === 2
      && ct1[0].total_price === goc1.reduce((s, x) => s + (x.total_price || x.unit_price * x.quantity), 0) && ct1.filter((x) => x.con).length === 3 && ct1.some((x) => x.con && x.chu_chenh === ' (+3.000đ)') && !ct1[ct1.length - 1].con, J(ct1).slice(0, 400));
    k('L6b (K5) đơn thường: bảng chi tiết giữ nguyên từng dòng', ct3.length > 1 && ct3.every((x) => !x.la_combo && !x.con));
    });
    k('L2 (K5) đơn thường: không khoá trong_combo', cac(l3).length === 2 && !J(l3).includes('trong_combo'), J(l3).slice(0, 200));
    const src = fs.readFileSync(path.join(SRC, 'pages', 'Orders.jsx'), 'utf8');
    const than = src.slice(src.indexOf('const openDamageModal'), src.indexOf('const moSuCoTuHuy'));
    const f = new Function('order', 'dat', 'baoLoi', `const setDamageForm = dat, setDaGhiDen = () => {}, setShowDamageModal = () => {};
      const giaDaTra = (it) => it?.gia_ly ?? (it?.flash_unit_price || it?.tier_unit_price || (it?.gia_ct ?? it?.unit_price) || 0);\n${than}\nopenDamageModal(order);`);
    const mo = async (r) => { let v = null, b = null; f(await goi('GET', `/pos/orders/${r.order.id}`), (x) => { v = x; }, (x) => { b = x; }); return { v, b }; };
    const e1 = await mo(r1), e3 = await mo(r3), r5 = await ban([cb(CB1, MD())]), e5 = await mo(r5);
    k('L3 hộp đền KHÔNG mời món trong combo: đơn combo + ly lẻ → chỉ ly lẻ (31.500 gồm topping)', e1.v?.items?.length === 1 && e1.v.items[0].combo_so == null && e1.v.refund_amount === 31500, J(e1.v?.items?.map((i) => i.product_name)));
    const hoan = async (r) => Number((await goi('GET', `/pos/hoan/don/${r.order.id}`)).tran);
    const tran5 = await hoan(r5);
    await db.run('UPDATE pos_orders SET balance_amount = total, cash_amount = 0 WHERE id = ?', [r5.order.id]);
    k('L4 đơn chỉ có combo bán ở quầy → không mở hộp đền; câu báo chỉ ĐÚNG nút đang dùng được: tiền mặt → Hoàn tiền (trần > 0), trả bằng tài khoản (trần 0) → Huỷ đơn', e5.v === null && tran5 > 0 && (await hoan(r5)) === 0
      && /bấm Làm lại/.test(e5.b || '') && /bấm Hoàn tiền trong đơn; khách trả bằng tài khoản thì bấm Huỷ đơn/.test(e5.b || ''), `${tran5} · ${e5.b}`);
    // quét ĐỦ trạng thái thẻ giao: nút Hoàn tiền hiện hay không hỏi máy chủ thật (trần của /hoan/don/:id), cách huỷ lấy từ chi tiết đơn thật
    const r6 = await ban([cb(CB1, MD())]), sai = [], thay = [];
    await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, tao_luc) VALUES (?, 'Khách giao', '0900000001', 'Số 1', 'bike', 'moi', ?)`, [r6.order.id, getNow()]);
    for (const tt of ['moi', 'dang_pha', 'dang_goi', 'tim_xe', 'doi_tai_xe', 'dang_giao', 'chuyen_huy', 'xong', 'giao_loi', 'da_dong']) {
      await db.run('UPDATE pos_giao_chuyen SET trang_thai = ? WHERE order_id = ?', [tt, r6.order.id]);
      const { v, b } = await mo(r6), tran = await hoan(r6), cachHuy = (await goi('GET', `/pos/orders/${r6.order.id}`)).giao?.cach_huy?.cach;
      const coHoan = /bấm Hoàn tiền/.test(b || ''), coHuy = /bấm Huỷ đơn/.test(b || ''), doi = /đợi chuyến xe kết thúc/.test(b || '');
      thay.push(`${tt}:${tran > 0 ? 'hoàn' : 'khoá'}/${cachHuy}`);
      if (v !== null || coHoan !== (tran > 0) || coHuy !== (cachHuy !== 'xu_ly_su_co') || doi !== (tran === 0 && cachHuy === 'xu_ly_su_co')) sai.push(`${tt}: ${b}`);
    }
    k('L4b đơn giao chỉ có combo, ĐỦ 10 trạng thái thẻ giao: câu báo nhắc Hoàn tiền ⇔ máy chủ cho hoàn (trần > 0); nhắc Huỷ đơn ⇔ hộp Huỷ đơn không dẫn ngược về đây; cả hai khoá → bảo đợi', sai.length === 0
      && new Set(thay.map((x) => x.split(':')[1])).size >= 4, `${sai.join(' | ')} · ${thay.join(' ')}`);
    // lối vào từ hộp Huỷ đơn: màn còn giữ đơn lúc đợi tài xế, máy chủ đã sang đang giao
    const suCo = new Function('dat', 'baoLoi', 'ordersApi', `const setDamageForm = dat, setDaGhiDen = () => {}, setShowDamageModal = () => {}, setHuyDon = () => {}, baoLoiTu = (v, e) => baoLoi(String(e));
      const giaDaTra = () => 0;\n${src.slice(src.indexOf('const openDamageModal'), src.indexOf('const coQuyenSuCo'))}\nreturn moSuCoTuHuy;`);
    const datBuoc = (tt) => db.run('UPDATE pos_giao_chuyen SET trang_thai = ? WHERE order_id = ?', [tt, r6.order.id]);
    await datBuoc('doi_tai_xe'); const cu = await goi('GET', `/pos/orders/${r6.order.id}`); await datBuoc('dang_giao');
    let b7 = ''; await suCo(() => {}, (x) => { b7 = x; }, { get: (id) => goi('GET', `/pos/orders/${id}`) })(cu, '');
    k('L4c chi tiết đơn mở từ lúc ĐỢI TÀI XẾ, tài xế vừa lấy hàng, từ hộp Huỷ đơn bấm Xử lý sự cố → câu theo bước MỚI (đợi), không bảo bấm lại Huỷ đơn', cu.giao?.cach_huy?.cach === 'huy_chuyen_truoc' && cu.items?.length > 0
      && /đợi chuyến xe kết thúc/.test(b7) && !/bấm Huỷ đơn/.test(b7), b7);
    k('L5 (K5) đơn thường: hộp đền như cũ — đủ 2 món', e3.v?.items?.length === 2 && e3.b === null);
    const bc = await goi('GET', '/pos/reports/products?limit=100'), ngay = await goi('GET', '/pos/reports/daily');
    const cuaSp = (ds, p) => (ds || []).find((x) => x.product_id === p.id && (x.co_ma || 'thuong') === 'thuong') || {};
    const trong = Number((await mot(`SELECT SUM(i.quantity) AS n FROM pos_order_items i JOIN pos_orders o ON o.id = i.order_id WHERE o.status = 'completed' AND i.product_id = ? AND i.combo_so IS NOT NULL AND i.dong_cha_id IS NULL`, [C.id])).n);
    k('R1 báo cáo Sản phẩm: Bánh C bán 3 phần đều trong combo (đơn 1: 2, đơn D1d: 1) → so_ly_combo 3 = tổng số bán; topping T không tính', trong === 3 && Number(cuaSp(bc.data, C).so_ly_combo) === 3
      && Number(cuaSp(bc.data, C).total_quantity) === 3 && Number(cuaSp(bc.data, A).so_ly_combo) < Number(cuaSp(bc.data, A).total_quantity) && Number(cuaSp(bc.data, T).so_ly_combo) === 0, `${J(cuaSp(bc.data, C))} ${J(cuaSp(bc.data, T))}`);
    k('R2 báo cáo ngày cùng số', J((ngay.top_products || []).filter((x) => x.product_code === C.code).map((x) => Number(x.so_ly_combo))) === '[3]', J(ngay.top_products));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('F — form Combo ở Cài đặt › Chương trình');
  await chay('F', async () => {
    const dsMon = (await goi('GET', '/pos/products')).data.filter((p) => !p.la_topping);
    const chon = F.luaChonMon(dsMon), theo = new Map(chon.map((m) => [m.khoa, m]));
    k('F1 danh sách chọn: Trà A tách hai cỡ (30.000 / 35.000), cỡ thường lưu null', J(chon.filter((m) => m.mon === A.id).map((m) => [m.co, m.gia])) === J([[null, 30000], ['lon', 35000]]), J(chon.filter((m) => m.mon === A.id)));
    const f = { ...F.COMBO_TRONG, o: O1.map((x) => ({ ...x })) };
    const g0 = F.giaGocBo(f.o, theo);
    k('F2 bộ mặc định gốc 55.000; giảm 10 % → 49.500; giảm 5.000đ → 50.000; giá cố định 59.000 → 59.000', g0 === 55000 && F.giaCombo({ ...f, cach: 'pt', so_giam: '10' }, g0) === 49500
      && F.giaCombo({ ...f, cach: 'tien', so_giam: '5000' }, g0) === 50000 && F.giaCombo({ ...f, gia: '59000' }, g0) === 59000, String(g0));
    k('F2b giảm số âm / giảm hết / quá giá gốc → không ra giá, form báo nhập lại; giảm 0 = giá gốc; còn 1đ vẫn ra giá', ['pt', 'tien'].every((cach) => F.giaCombo({ ...f, cach, so_giam: '-10' }, g0) === null && F.giaCombo({ ...f, cach, so_giam: '0' }, g0) === g0) && !!F.thieuGi({ ...f, cach: 'pt', so_giam: '-10' }, null)
      && F.giaCombo({ ...f, cach: 'pt', so_giam: '100' }, g0) === null && F.giaCombo({ ...f, cach: 'tien', so_giam: '60000' }, g0) === null && F.giaCombo({ ...f, cach: 'tien', so_giam: '54999' }, g0) === 1);
    k('F3 chưa đủ món mặc định → không ra gốc, không ra giá giảm %; giá cố định vẫn nhập được', F.giaGocBo([...f.o, F.oMoi(3)], theo) === null && F.giaCombo({ ...f, cach: 'pt', so_giam: '10' }, null) === null && F.giaCombo({ ...f, gia: '59000' }, null) === 59000);
    const than = F.thanLuuCombo({ ...f, kenh: 'quay', mua_kem: [M.id], o: [{ ten: ' Trà ', mac_dinh: { mon: A.id, co: null }, doi: [{ mon: C.id, co: null, chenh: '' }] }] }, 25000);
    k('F4 lưu gửi ĐÚNG kieu, kenh, gia, o, mua_kem (không % / số tiền giảm); chênh trống = 0', J(than) === J({ kieu: 'combo', kenh: 'quay', gia: 25000, o: [{ ten: 'Trà', mac_dinh: { mon: A.id, co: null }, doi: [{ mon: C.id, co: null, chenh: 0 }] }], mua_kem: [M.id] }), J(than));
    const tao = await goi('POST', '/pos/chuong-trinh', { ten: 'Từ form', ...than, dang_bat: false });
    k('F5 máy chủ nhận đúng thân form', tao.chuong_trinh?.gia === 25000 && tao.chuong_trinh?.kieu === 'combo', moTa(tao));
    k('F6 còn chỗ trống → chỉ đúng ô: thiếu tên, thiếu món, thiếu giá; đủ → null', F.thieuGi({ o: [{ ten: ' ', mac_dinh: null }] }, 1)?.o === 0 && F.thieuGi({ o: [O1[0], F.oMoi(2)] }, 1)?.o === 1 && F.thieuGi({ o: O1 }, null)?.o === null
      && F.thieuGi({ o: O1 }, 0)?.o === null && F.thieuGi({ o: O1 }, 1) === null);
    const xau = await goi('POST', '/pos/chuong-trinh', { ten: 'Xấu', ...F.thanLuuCombo({ ...f, o: [O1[0], { ten: 'Bánh', mac_dinh: { mon: T.id, co: null }, doi: [] }], mua_kem: [] }, 50000), dang_bat: false });
    k('F7 lời máy chủ về một ô → hiện ở đúng ô đó (ô 2); lời chung → cuối form', xau.status === 400 && F.oCuaLoi([O1[0], O1[1]], xau.error) === 1 && F.oCuaLoi(O1, 'Sai') === -1, moTa(xau));
    const FC = dung('default', 'pages', 'CaiDat', 'FormCombo.jsx').ve;
    const html = chuHtml(FC({ form: { ...f, o: [O1[0], { ...O1[1], doi: [] }], cach: 'gia', gia: '50000' }, sua() {}, mon: chon, dsMon, theoKhoa: theo, goc: 55000, gia: 50000, loiO: { o: 1, loi: 'LỜI Ô' } }));
    k('F8 form vẽ: ô không món đổi ghi "cố định"; dòng "gốc 55.000đ → combo 50.000đ"; câu đổi giá món; "tính giá thường như món lẻ"', html.includes('Không thêm món nào = ô này cố định, khách không đổi được') && /gốc \|?55\.000đ\|? → combo \|50\.000đ/.test(html)
      && html.includes('không tự đổi giá combo') && html.includes('tính giá thường như món lẻ') && html.includes('LỜI Ô'), html.slice(-500));
    k('F9 "＋ Thêm món được đổi…" chỉ mời món CHƯA có trong ô (ô Trà: không còn Trà A cỡ thường / lớn)', (() => {
      const h = FC({ form: { ...f, o: [O1[0]], gia: '' }, sua() {}, mon: chon, dsMon, theoKhoa: theo, goc: 30000, gia: null });
      const chonThem = h.split('Thêm món được đổi vào ô')[1]?.split('</select>')[0] || '';
      return chonThem.includes(`value="${B.id}|"`) && !chonThem.includes(`value="${A.id}|"`) && !chonThem.includes(`value="${A.id}|lon"`);
    })());
    const nguoi = await taoCt({ ten: 'Học sinh', loai: 'khac', mien_so_mon: 1, giam_pt: 10, kieu: 'nguoi', kenh: 'quay', gioi_han_ky: 'nam', gioi_han_so: 1, khong_thoi_han: true, mien_mon: [A.id] });
    const luu = await goi('PUT', `/pos/chuong-trinh/${nguoi.id}`, { ten: 'Học sinh', kieu: 'nguoi', kenh: 'quay' });
    k('F10 (K5) lưu lại chương trình theo người với hai khoá mới kieu / kenh → giữ nguyên ưu đãi', luu.chuong_trinh?.mien_so_mon === 1 && luu.chuong_trinh?.giam_pt === 10 && J(luu.chuong_trinh?.mien_mon) === J([A.id]), moTa(luu));
  });

  noiLai();
  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e.stack); process.exit(2); });
