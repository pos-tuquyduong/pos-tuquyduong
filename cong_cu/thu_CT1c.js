#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ CT-1c — chương trình đặc biệt ở màn Bán hàng: nút, giỏ hai phần, thân gửi máy chủ, voucher, bill, chi tiết đơn; máy chủ: phiên chờ theo bản chụp.
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_CT1c.js
 *  Đột biến (viec/CT-1c/dot_bien.py) chép server/ + client/src + cong_cu/ ra thư mục tạm rồi chạy bài TRONG bản sao.
 *
 *  Khuôn thu_CT1b.js (kho tạm thật, máy chủ express thật) + thu_COMBO1b.js (nạp client/src bằng import, vẽ .jsx bằng esbuild).
 *  Số tay ghi thẳng trong ca. Món: A 30.000 · B 25.000 · C 40.000 · T topping 5.000 (của A, bán riêng 8.000) · F 12.345 · X 20.000 (không vào chương trình).
 *  HSG: miễn 1 món ≤ 35.000, giảm 50 %, xem giấy khen. HS2: miễn 2 món. SN: giảm 50 % cả đơn, không giấy tờ. MO: như HSG + cho voucher + bật điểm.
 *  Bấm thật trên trình duyệt: cong_cu/ban_sao/kich_ban/20_chuong_trinh.js. Khớp tiền nhiều nơi: cong_cu/khop (CT01…).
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_ct1c_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_ct1c_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_ct1c_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => JSON.stringify(x);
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
  const CT = await nap('pages', 'BanHang', 'chuongTrinh.js'), T0 = await nap('pages', 'BanHang', 'tinh.js'), HD = await nap('utils', 'hoaDon.js');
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

  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 6');
  const [A, B, C, T, F, X] = sp;
  for (const [p, g] of [[A, 30000], [B, 25000], [C, 40000], [T, 5000], [F, 12345], [X, 20000]]) {
    await db.run("UPDATE pos_products SET price = ?, is_special_group = 0, category = 'tra', la_topping = 0 WHERE id = ?", [g, p.id]);
  }
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET gia_ban_rieng = 8000 WHERE id = ?', [T.id]);
  await db.run('UPDATE pos_products SET khong_vao_ct = 1 WHERE id = ?', [X.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await require('./gia_lap/monThu').dungMonThu(db);

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'products', 'flash', 'chuong-trinh', 'thanh-toan', 'damages', 'signup-codes', 'wallets', 'man-khach', 'settings']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/hoa-don', require(path.join(MAY_CHU, 'routes', 'hoaDon.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const manKhach = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
  const dongHoaDon = require(path.join(MAY_CHU, 'utils', 'dongHoaDon.js'));
  noiLai();
  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const q = (sql, a) => db.query(sql, a);
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const THE_CHU = ky(chu.id);
  const goi = async (method, url, body, the = THE_CHU, tho = null) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: tho || (body ? JSON.stringify(body) : undefined),
        headers: { 'Content-Type': tho ? 'image/png' : 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const thu = async (f) => { imLang(); try { return await f(); } catch (e) { return { loi: e.message }; } finally { noiLai(); } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 10000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(key, v);

  let soSdt = 0;
  const sdtMoi = () => '0937' + String(700000 + (++soSdt));
  const VANG = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, goi)
    VALUES ('Vàng thử CT', 100000, 10, 10, 97, 1, json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))))`)).lastInsertRowid);
  const khachVang = async () => {
    const s = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [s, 'Khách CT-1c ' + s]);
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
      VALUES (?, ?, 'Vàng thử CT', 100000, NULL, '2026-01-01T00:00:00', '2099-12-31T23:59:59')`, [s, VANG]);
    return s;
  };
  const tinh = (body) => goi('POST', '/pos/orders/tinh-thu', body);
  const phienTra = (than) => goi('POST', '/pos/thanh-toan/phien', than);
  const chot = (p, dua) => goi('POST', `/pos/thanh-toan/phien/${p.phien?.id ?? 0}/chot`, { cash_received: dua });
  const taoCt = async (than) => {
    const r = await goi('POST', '/pos/chuong-trinh', { ...than, dang_bat: false });
    const id = r.chuong_trinh?.id;
    await goi('PUT', `/pos/chuong-trinh/${id}/anh`, null, THE_CHU, PNG);
    const b = await goi('PUT', `/pos/chuong-trinh/${id}`, { dang_bat: true });
    if (b.status !== 200) throw new Error('không dựng được chương trình: ' + moTa(r) + ' · ' + moTa(b));
    return id;
  };
  const HSG = { ten: 'Học sinh giỏi thử', loai: 'hoc_sinh_gioi', mien_so_mon: 1, mien_gia_toi_da: 35000, giam_pt: 50, ten_nguoi: 'Học sinh', giay_to: 'giấy khen',
    can_xem_giay_to: true, gioi_han_ky: 'nam', gioi_han_so: 9, mien_nhom: [], mien_mon: [], khong_thoi_han: true };
  const idHsg = await taoCt(HSG);
  const idHs2 = await taoCt({ ...HSG, ten: 'Miễn hai món thử', mien_so_mon: 2 });
  const idSn = await taoCt({ ...HSG, ten: 'Sinh nhật thử', loai: 'sinh_nhat', mien_so_mon: 0, mien_gia_toi_da: null, ten_nguoi: 'Người sinh nhật', giay_to: '', can_xem_giay_to: false });
  const idMo = await taoCt({ ...HSG, ten: 'Mở voucher thử', cho_voucher: true, tich_diem: true });
  const idChon = await taoCt({ ...HSG, ten: 'Món chọn thử', mien_gia_toi_da: 50000, mien_mon: [C.id] });
  const id0 = await taoCt({ ...HSG, ten: 'Chỉ miễn thử', giam_pt: 0 });
  const dc = await goi('GET', '/pos/chuong-trinh/dang-chay');
  const ctCua = (id, da_xem = true) => ({ ...dc.data.find((x) => x.id === id), da_xem });
  const monKhong = dc.mon_khong_vao_ct;
  for (const p of [A, B, C, T, F, X]) Object.assign(p, await mot('SELECT * FROM pos_products WHERE id = ?', [p.id]));   // giá + cờ vừa đặt

  // Dòng giỏ như màn Bán hàng dựng (tinh.dongGioMoi). tp = [[topping, số phần]…]
  let soKey = 0;
  const g = (p, quantity = 1, tp = []) => ({ key: 'k' + (++soKey), product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, product_name: p.name,
    unit_price: Number(p.price), quantity, note: '',
    topping: tp.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, name: t.name, unit_price: 5000, so_phan: n })) });
  const thuong = { phone: '0937000001', name: 'Khách giỏ' };
  /** Bán trọn đường quầy thật từ GIỎ: thân phiên màn dựng → tạo phiên → chốt. */
  const banGio = async (gio, ct, { khach = null, vouchers = [], cach = 'tien_mat' } = {}) => {
    const p = await phienTra(T0.thanPhien({ gio, khach, ma: '', cach, vouchers, ct }));
    return p.phien ? chot(p, 500000) : p;
  };
  const hoaDon = async (r) => (await goi('GET', `/pos/hoa-don/${r.order?.id ?? 0}`)).hoa_don;
  const caiDat = async () => Object.fromEntries((await q('SELECT key, value FROM pos_settings')).map((r) => [r.key, r.value]));
  const tienSo = (s) => Number(String(s).replace(/\D/g, ''));
  const tenGon = (s) => s.replace(A.name, 'A').replace(B.name, 'B').replace(T.name, 'T');

  console.log('\nTHỬ CT-1c — chương trình đặc biệt ở màn Bán hàng');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Nút chương trình');
  await chay('A', async () => {
    const ly = (gio, them = {}) => CT.lyDoMoCt({ coKenh: false, coGiao: false, gio, ...them });
    const sau = [ly([], { coKenh: true }), ly([], { coGiao: true }), ly([{ goi_nap_id: 1 }]), ly([{ gift_id: 1 }]), ly([{ the: { tier_id: 1 } }]), ly([{ combo_id: 1 }])];
    k('A1 lý do mờ: đơn sàn · đơn giao · gói nạp · gift card · thẻ · combo — mỗi loại một câu riêng', ['sàn', 'giao', 'nạp', 'gift', 'thẻ', 'combo'].every((x, i) => sau[i].includes(x)) && new Set(sau).size === 6, J(sau));
    k('A2 (K5) giỏ rỗng / giỏ món thường ở kênh Tại quầy → không lý do, bấm được', ly([]) === '' && ly([g(A), g(B, 2)]) === '');
    const V = dung('default', 'pages', 'BanHang', 'NutChuongTrinh.jsx').ve, bo = () => {};
    const ve = (p) => V({ ds: [ctCua(idHsg), ctCua(idSn)], dang: null, lyDo: '', onBat: bo, onBo: bo, ...p });
    k('A3 không có chương trình đang chạy → không vẽ gì (màn như hôm nay)', ve({ ds: [] }) === '');
    const h = ve({});
    k('A4 mỗi chương trình một nút ảnh + tên, bấm được', h.split('<button').length === 3 && h.split('<img').length === 3 && /Học sinh giỏi thử/.test(h) && /Sinh nhật thử/.test(h) && !/disabled/.test(h), h.slice(0, 200));
    const h2 = ve({ lyDo: 'Đơn giao …' });
    k('A5 có lý do → cả hai nút mờ + câu lý do', h2.split('disabled=""').length === 3 && /Đơn giao …/.test(h2));
    const h3 = ve({ ds: [ctCua(idSn)], dang: ctCua(idHsg) });
    k('A6 chương trình đang bật mà chủ quán vừa tắt → nút vẫn còn ("bấm để bỏ")', h3.split('<button').length === 3 && /bấm để bỏ/.test(h3) && /aria-pressed="true"/.test(h3), chuHtml(h3));
    // BH-GON-1 (chủ quán 29.12): cùng MỘT hàng với nhóm món, kéo ngang
    const chuTu = (x) => ['NHOM', 'Học sinh giỏi thử', 'Sinh nhật thử', 'SAU'].map((c) => x.indexOf(c)), tang = (a) => a.every((v, i) => v >= 0 && (!i || v > a[i - 1])), hang = (x) => x.split('class="bh-hang-tren"').length - 1;
    const h4 = ve({ children: 'NHOM', sau: 'SAU' });
    k('A7 một hàng duy nhất: nhóm món → chương trình → Nạp / Gift / Thẻ', hang(h4) === 1 && tang(chuTu(h4)), chuHtml(h4));
    const h5 = ve({ children: 'NHOM', sau: 'SAU', dang: ctCua(idSn) }), v5 = chuTu(h5);
    k('A8 chương trình đang bật đứng ĐẦU hàng (luôn thấy để bỏ), chương trình kia giữ chỗ sau nhóm món; không nút nào hiện hai lần', hang(h5) === 1 && v5[2] < v5[0] && v5[0] < v5[1] && v5[1] < v5[3] && h5.split('<button').length === 3, J(v5));
    const h6 = ve({ ds: [], children: 'NHOM', sau: 'SAU', lyDo: 'Đơn giao …' });
    k('A9 không chương trình nào → hàng nhóm món vẫn đủ, không câu lý do', hang(h6) === 1 && /NHOM/.test(h6) && /SAU/.test(h6) && !/<button/.test(h6) && !/Đơn giao/.test(h6), chuHtml(h6));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Giỏ hai phần — vị trí dòng khớp máy chủ THẬT');
  await chay('B', async () => {
    // Số giỏ hiện = giá dòng máy chủ ở vị trí `vt` (món + topping ngay sau) × số ly của khối
    const soGio = async (gio, ct) => {
      const r = await tinh(T0.thanTinhThu(gio, null, '', null, [], ct));
      const gia = (it) => it.flash_unit_price ?? it.tier_unit_price ?? it.gia_ct ?? it.unit_price;
      const khoi = CT.tachPhan(gio, ct);
      const so = khoi.map((x) => [x.mien ? 'mien' : 'giam', x.sl, x.sl * (gia(r.items[x.vt]) + x.m.topping.reduce((s, t, i) => s + gia(r.items[x.vt + i + 1]) * t.so_phan, 0))]);
      return { tong: r.total, so: J(so), khop: r.items?.length === CT.soDongCt(gio, ct) && khoi.every((x) => r.items[x.vt].product_id === x.m.product_id), r };
    };
    const ca = async (ten, gio, id, tong, so) => { const x = await soGio(gio, ctCua(id)); k(ten, x.tong === tong && x.khop && x.so === J(so), `${x.tong} ${x.so} ${x.r.error || ''}`); return x; };
    const b1 = await ca('B1 học sinh + người đi cùng: Trà 30.000 miễn → 0 · Bánh 25.000 → 12.500 · tổng 12.500', [g(A), g(B)], idHsg, 12500, [['mien', 1, 0], ['giam', 1, 12500]]);
    await ca('B2 miễn 2 món, một dòng Trà ×3 nằm vắt hai phần: 2 miễn · 1 → 15.000 · 12.345 → 6.172 · tổng 21.172', [g(A, 3), g(F)], idHs2, 21172, [['mien', 2, 0], ['giam', 1, 15000], ['giam', 1, 6172]]);
    await ca('B3 topping theo ly: ly miễn 30.000 + 5.000 ≤ 35.000 → 0 · ly hai 17.500 · Bánh 12.500 · tổng 30.000', [g(A, 2, [[T, 1]]), g(B)], idHsg, 30000, [['mien', 1, 0], ['giam', 1, 17500], ['giam', 1, 12500]]);
    await ca('B4 món "không cho vào chương trình" ở phần người đi cùng giữ 20.000: 0 + 20.000 + 25.000 = 45.000', [g(A), g(X), g(B, 2)], idHsg, 45000, [['mien', 1, 0], ['giam', 1, 20000], ['giam', 2, 25000]]);
    await ca('B5 Sinh nhật: một phần, 30.000 + 6.172 = 36.172', [g(A, 2), g(F)], idSn, 36172, [['giam', 2, 30000], ['giam', 1, 6172]]);
    await ca('B6 (K5) mới chọn 1 trong 2 món miễn → vẫn tính được, 0đ', [g(A)], idHs2, 0, [['mien', 1, 0]]);
    await ca('B6b hai ly miễn có topping, dòng sau vẫn đúng vị trí: 0 + 12.500', [g(A, 2, [[T, 1]]), g(B)], idHs2, 12500, [['mien', 2, 0], ['giam', 1, 12500]]);
    const thieu = (gio) => CT.thieuMien(gio, ctCua(idHs2));
    k('B6c còn thiếu món miễn: giỏ rỗng 2 · 1 món 1 · đúng 2 món 0 · 3 món 0', J([[], [g(A)], [g(A, 2)], [g(A, 3)]].map(thieu)) === '[2,1,0,0]');

    // Món được miễn: màn nói được ⇔ máy chủ nhận món đó đứng đầu giỏ
    const lech = [], ds6 = Object.entries({ A, B, C, T, F, X });
    for (const id of [idHsg, idChon]) for (const [ten, p] of ds6) {
      const r = await tinh(T0.thanTinhThu([g(p)], null, '', null, [], ctCua(id)));
      const man = CT.duocMien(p, ctCua(id), monKhong);
      if (man !== (r.status === 200) || (r.status !== 200 && r.code !== 'CT_MON_DAU_KHONG_HOP_LE')) lech.push(`${id}·${ten}: màn ${man}, máy chủ ${moTa(r)}`);
    }
    const duoc = (id) => ds6.filter(([, p]) => CT.duocMien(p, ctCua(id), monKhong)).map(([t]) => t).join('');
    k('B7 món được miễn ở màn = máy chủ (12 cặp): HSG → A B F (C quá giá, T topping, X tắt) · chọn riêng món C → chỉ C', lech.length === 0 && duoc(idHsg) === 'ABF' && duoc(idChon) === 'C', `${duoc(idHsg)} ${duoc(idChon)} ${lech.join(' | ')}`);
    k('B7b giá tối đa: đúng bằng thì được, hơn 1 đồng thì không; nhóm được chọn thì được', CT.duocMien({ id: -1, price: 35000 }, ctCua(idHsg), []) && !CT.duocMien({ id: -1, price: 35001 }, ctCua(idHsg), [])
      && CT.duocMien({ id: -1, price: 1000, category: 'n' }, { ...ctCua(idHsg), mien_nhom: ['n'] }, []) && !CT.duocMien({ id: -1, price: 1000, category: 'm' }, { ...ctCua(idHsg), mien_nhom: ['n'] }, []));

    const sai = [g(C), g(A), g(B)];
    const saiR = await tinh(T0.thanTinhThu(sai, null, '', null, [], ctCua(idHsg)));
    const dao = CT.duaLenDau(sai, sai[1].key);
    k('B8 món đầu sai → máy chủ 400 CT_MON_DAU_KHONG_HOP_LE; "↑ Món học sinh" đưa Trà lên đầu, giữ thứ tự còn lại → 0 + 20.000 + 12.500 = 32.500',
      saiR.code === 'CT_MON_DAU_KHONG_HOP_LE' && J(dao.map((m) => m.product_id)) === J([A.id, C.id, B.id]) && (await soGio(dao, ctCua(idHsg))).tong === 32500, moTa(saiR));
    k('B9 xoá món miễn → món kế lên thay: còn Bánh → 0đ', (await soGio([g(A), g(B)].slice(1), ctCua(idHsg))).tong === 0);

    const sl = (x) => J(x.map((m) => m.quantity)), hai = () => [g(A), g(B)], h = ctCua(idHsg);
    const g1 = CT.gopVaoGio(hai(), g(A), h), gop = [sl(g1), sl(CT.gopVaoGio(g1, g(A), h)), sl(CT.gopVaoGio(hai(), g(A), null)), sl(CT.gopVaoGio(hai(), g(B), h))];
    k('B10 thêm món khi bật: KHÔNG gộp vào dòng miễn (thêm dòng mới), lần sau gộp vào dòng ngoài phần miễn; không chương trình → gộp như cũ', J(gop) === J(['[1,1,1]', '[1,1,2]', '[2,1]', '[1,2]']), J(gop));
    const c = CT.chuPhan(h), cSn = CT.chuPhan(ctCua(idSn)), c0 = CT.chuPhan(ctCua(id0));
    k('B11 chữ hai phần: "Học sinh — miễn 1 món" · "Người đi cùng — giảm 50%" · "↑ Món học sinh" · Sinh nhật "Giảm 50% cả đơn" · giảm 0% chỉ "Người đi cùng"',
      c.mien === 'Học sinh — miễn 1 món' && c.giam === 'Người đi cùng — giảm 50%' && c.len === '↑ Món học sinh' && cSn.giam === 'Giảm 50% cả đơn' && c0.giam === 'Người đi cùng', J([c, cSn, c0]));
    const dt = CT.dongTienCt(hai(), h, b1.r.chuong_trinh);
    k('B12 hai dòng tiền lấy số máy chủ: Miễn 1 món −30.000 · Giảm 50% −12.500; dòng 0đ không hiện', J(dt) === J([['Miễn 1 món (Học sinh)', 30000], ['Giảm 50% các món còn lại', 12500]])
      && CT.dongTienCt([g(A)], h, { tien_mien: 30000, tien_giam: 0 }).length === 1, J(dt));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Thân gửi máy chủ, khoá hỏi giá, voucher');
  await chay('C', async () => {
    const gio = [g(A, 2, [[T, 1]]), g(B)], ct = ctCua(idHsg);
    const ba = (c) => [T0.thanTinhThu(gio, thuong, '', null, [], c), T0.thanBaoGio({ gio, khach: thuong, ma: '', ct: c }), T0.thanPhien({ gio, khach: thuong, ma: '', cach: 'tien_mat', ct: c }).don];
    k('C1 bật chương trình → tinh-thu, màn khách, phiên đều gửi chuong_trinh_id + da_xem_giay_to true; không gửi giá / %',
      ba(ct).every((t) => t.chuong_trinh_id === idHsg && t.da_xem_giay_to === true && !/mien|giam|gia_ct/.test(Object.keys(t).join())), J(ba(ct)[0]).slice(0, 200));
    const chua = ba(ctCua(idHsg, false)), rChua = await tinh(chua[0]);
    k('C2 chưa xác nhận giấy tờ → gửi false, máy chủ trả CT_CHUA_XEM_GIAY_TO', chua.every((t) => t.da_xem_giay_to === false) && rChua.code === 'CT_CHUA_XEM_GIAY_TO', moTa(rChua));
    const goc = { customer_phone: thuong.phone, customer_name: thuong.name, items: gio.map((m) => ({ product_id: m.product_id, sx_product_type: m.sx_product_type, sx_product_id: m.sx_product_id, quantity: m.quantity,
      from_package: false, note: null, ...(m.topping.length ? { topping: m.topping.map((t) => ({ product_id: t.product_id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: t.so_phan })) } : {}) })), discount_code: null };
    k('C3 (K5) không chương trình → thân gửi y từng byte như cũ, cả ba đường; khoá hỏi giá không có phần chương trình', ba(null).every((t) => J(t) === J(goc))
      && T0.khoaTinh(gio, thuong, '', null, [], null) === T0.khoaTinh(gio, thuong, '') && !/"ct"/.test(T0.khoaTinh(gio, thuong, '')), J(ba(null)[0]).slice(0, 200));
    const kh = (gg, c) => T0.khoaTinh(gg, null, '', null, [], c), ab = [g(A), g(B)], dao = [ab[1], ab[0]];
    k('C4 đảo món, đổi chương trình, đổi mức (chủ quán vừa sửa), bấm "Đã xem" → khoá đổi (hỏi lại giá); không chương trình: đảo món KHÔNG đổi khoá',
      [kh(dao, ct), kh(ab, ctCua(idHs2)), kh(ab, { ...ct, giam_pt: 30 }), kh(ab, { ...ct, da_xem: false })].every((x) => x !== kh(ab, ct)) && kh(ab, null) === kh(dao, null));
    const vi = [{ code: 'T', kieu: 'tien', ap_dung: null }, { code: 'TT', kieu: 'tien', ap_dung: 'tat_ca' }, { code: 'TM', kieu: 'tien', ap_dung: 'mon' }, { code: 'P', kieu: 'phan_tram', ap_dung: null }, { code: 'S', kieu: 'ship_tien' }];
    const ma = [null, ctCua(idHsg), ctCua(idMo)].map((c) => CT.voucherCuaCt(vi, c).map((v) => v.code).join());
    k('C5 voucher ở giỏ: không chương trình → đủ 5 · chương trình không cho → không cái nào · cho → chỉ voucher TIỀN cả đơn', J(ma) === J(['T,TT,TM,P,S', '', 'T,TT']), J(ma));
    // Màn Bán hàng: mọi chỗ dựng khoá / thân đều mang `ct` (thiếu một chỗ = màn khách hoặc phiên thu ra số khác giỏ)
    const man = fs.readFileSync(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8').split('\n').filter((d) => !d.startsWith('import'));
    // canHoiVc chỉ hỏi "có giỏ để báo không" (thân không gửi đi) → không cần ct
    const cho = man.filter((d) => /\b(khoaTinh|thanTinhThu|thanBaoGio|thanPhien)\(/.test(d) && !d.includes('const canHoiVc = '));
    const thieuCt = cho.filter((d) => !/, ct( \}|[,)])/.test(d.split('), [gio')[0] + ')'));   // bỏ danh sách phụ thuộc của useMemo: ct nằm ở đó không tính
    k('C6 (K4) 6 chỗ dựng khoá / thân ở BanHangMoi đều mang ct', cho.length === 6 && thieuCt.length === 0, J([cho.length, thieuCt.map((d) => d.trim().slice(0, 120))]));
    const than = (ten) => { const i = man.findIndex((d) => d.includes(`const ${ten} = `)); return man.slice(i, i + 40).join('\n').split('\n  };')[0]; };
    // Dò mã nguồn thôi — hành vi (bỏ khách, đổi kênh, đơn mới, phải GIỮ khi khách lẻ chọn khách) bấm thật ở ban_sao/kich_ban/20_chuong_trinh.js.
    k('C7 đơn mới / đổi kênh (batDauDonMoi), bỏ / đổi khách (boKhach), chốt xong → bỏ chương trình', ['batDauDonMoi', 'boKhach', 'hoanTat'].every((t) => /setCtBat\(null\)/.test(than(t))),
      J(['batDauDonMoi', 'boKhach', 'hoanTat'].filter((t) => !/setCtBat\(null\)/.test(than(t)))));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D · mục 8] Phiên đang chờ mà chủ quán bật "không cho vào chương trình"');
  await chay('D', async () => {
    const khong = (id, v) => db.run('UPDATE pos_products SET khong_vao_ct = ? WHERE id = ?', [v, id]);
    const tao = (gio) => phienTra(T0.thanPhien({ gio, khach: null, ma: '', cach: 'tien_mat', ct: ctCua(idHsg) }));
    const thuMoi = (gio) => tinh(T0.thanTinhThu(gio, null, '', null, [], ctCua(idHsg)));
    const p1 = await tao([g(A), g(B)]);
    await khong(A.id, 1);
    const r1 = await chot(p1, 20000), moi = await thuMoi([g(A), g(B)]);
    await khong(A.id, 0);
    k('D1 bật công tắc cho MÓN MIỄN lúc phiên chờ → chốt được 12.500 theo bản chụp (không kẹt); đơn mới sau đó → CT_MON_DAU_KHONG_HOP_LE',
      p1.phien?.tong === 12500 && r1.order?.total === 12500 && moi.code === 'CT_MON_DAU_KHONG_HOP_LE', `${moTa(p1)} · ${moTa(r1)} · ${moTa(moi)}`);
    const p2 = await tao([g(A, 1, [[T, 1]]), g(B)]);
    await khong(T.id, 1);
    const r2 = await chot(p2, 20000), moi2 = await thuMoi([g(A, 1, [[T, 1]]), g(B)]);
    await khong(T.id, 0);
    k('D2 bật công tắc cho TOPPING của ly miễn lúc phiên chờ → chốt 12.500; đơn mới → topping tính 5.000 (17.500)', p2.phien?.tong === 12500 && r2.order?.total === 12500 && moi2.total === 17500, `${moTa(r2)} · ${r2.order?.total} · mới ${moi2.total}`);
    const p3 = await tao([g(A), g(X)]);
    await khong(X.id, 0);
    const r3 = await chot(p3, 20000);
    await khong(X.id, 1);
    k('D3 chiều ngược: TẮT công tắc của món đang giữ giá 20.000 lúc phiên chờ → chốt vẫn 20.000', p3.phien?.tong === 20000 && r3.order?.total === 20000, `${moTa(r3)} · ${r3.order?.total}`);
    const p4 = await tao([g(A), g(X)]), idP = p4.phien?.id ?? -1;
    const chup = JSON.parse((await mot('SELECT ct_chup FROM pos_phien_thanh_toan WHERE id = ?', [idP]))?.ct_chup || '{}');
    k('D4 bản chụp ghi đúng món đang tắt của đơn', J(chup.mon_khong) === J([X.id]), J(chup.mon_khong));
    delete chup.mon_khong;
    await db.run('UPDATE pos_phien_thanh_toan SET ct_chup = ? WHERE id = ?', [J(chup), idP]);
    const r4 = await chot(p4, 20000);
    k('D5 (K5) phiên tạo TRƯỚC bản này (bản chụp chưa có danh sách) → chốt theo công tắc hiện tại như cũ: 20.000', r4.order?.total === 20000, moTa(r4));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Bill đơn chương trình');
  let o1 = {}, oT = {}, o4 = {}, dp = {};
  await chay('E', async () => {
    const cd = await caiDat();
    o1 = await banGio([g(A, 2, [[T, 1]]), g(B)], ctCua(idHsg));
    const h1 = await hoaDon(o1), to = HD.danhSachTo(h1, cd, { soTo: 2 });
    const mon = to[0].mon.map((m) => [m.tieu_de || '', tenGon(m.ten), m.tien_goc, m.tien]);
    k('E1 hai tiêu đề + giá gạch → giá trả, topping theo ly: A 30.000→0, T 5.000→0, A →15.000, T →2.500, B 25.000→12.500', J(mon) === J([['HỌC SINH — MIỄN 1 MÓN', 'A', '30.000đ', '0đ'], ['', '+ T', '5.000đ', '0đ'],
      ['NGƯỜI ĐI CÙNG — GIẢM 50%', 'A', '30.000đ', '15.000đ'], ['', '+ T', '5.000đ', '2.500đ'], ['', 'B', '25.000đ', '12.500đ']]), J(mon));
    k('E2 ô chương trình + dòng đã xem ở CẢ hai liên', to.length === 2 && to.every((t) => t.dau.ct_o === 'CHƯƠNG TRÌNH: Học sinh giỏi thử' && t.dau.ct_da_xem === `Đã xem giấy khen · NV ${chu.username}`), J(to[0].dau).slice(0, 300));
    const tien = to[0].tien.map((d) => [d.ten, d.tien]);
    k('E3 phần tiền: Giá gốc 95.000 → Miễn 1 món −35.000 → Giảm 50% −30.000 → TỔNG 30.000; Σ dòng món = tổng đơn máy chủ', J(tien) === J([['Giá gốc', '95.000đ'], ['Miễn 1 món (Học sinh)', '−35.000đ'],
      ['Giảm 50% các món còn lại', '−30.000đ'], ['TỔNG HÓA ĐƠN', '30.000đ']]) && to[0].mon.reduce((s, m) => s + tienSo(m.tien), 0) === 30000 && o1.order?.total === 30000, J(tien));
    k('E4 tắt điểm → dòng "KHÔNG TÍCH ĐIỂM", không khối điểm, không ô mã', J(to[0].diem.map((d) => d.ten)) === J(['ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM']) && to[0].ma_diem === null, J([to[0].diem, to[0].ma_diem]));
    await datCaiDat('signup_enabled', 'true');
    const o2 = await banGio([g(B), g(A)], ctCua(idHsg)), h2 = await hoaDon(o2), m2 = HD.dungHoaDon(h2, cd).ma_diem;
    k('E5 đơn vãng lai tắt điểm: có mã nhưng KHÔNG mời "ưu đãi khách mới", không ô mã', !!h2.ma_nhan_diem?.ma && h2.ma_nhan_diem.uu_dai === false && m2 === null, J([h2.ma_nhan_diem, m2]));
    const oL = await banGio([g(B), g(F)], ctCua(idHsg)), hL = await hoaDon(oL), mL = HD.dungHoaDon({ ...hL, ma_nhan_diem: { ...hL.ma_nhan_diem, tien_thua: 78 } }, cd).ma_diem;
    k('E5b còn tiền thừa chờ nhận → ô mã TIỀN THỪA vẫn in', /TIỀN THỪA \+78đ/.test(mL?.chu || ''), J([hL.ma_nhan_diem, hL.lam_tron, mL]));
    const hM = await hoaDon(await banGio([g(B), g(A)], ctCua(idMo)));
    k('E5c (K5) chương trình BẬT điểm, khách lẻ → vẫn mời ưu đãi khách mới như đơn thường', hM.ma_nhan_diem?.uu_dai === true, J(hM.ma_nhan_diem));
    oT = await banGio([g(B)], null);
    const hT = await hoaDon(oT);
    k('E6 (K5) đơn THƯỜNG vẫn mời ưu đãi khách mới; tờ không có gì của chương trình', hT.ma_nhan_diem?.uu_dai === true && !/ct_|tieu_de"/.test(J(HD.dungHoaDon(hT, cd))), J(hT.ma_nhan_diem));
    await datCaiDat('signup_enabled', 'false');
    const t3 = HD.dungHoaDon(await hoaDon(await banGio([g(A, 2), g(F)], ctCua(idSn))), cd);
    k('E7 Sinh nhật: một tiêu đề "GIẢM 50% CẢ ĐƠN", dòng tiền cùng chữ −36.173, không dòng "Đã xem" (không cần giấy); Σ dòng 36.172', J(t3.mon.map((m) => m.tieu_de || '')) === J(['GIẢM 50% CẢ ĐƠN', ''])
      && t3.tien.some((d) => d.ten === 'GIẢM 50% CẢ ĐƠN' && d.tien === '−36.173đ') && t3.dau.ct_da_xem === '' && t3.mon.reduce((s, m) => s + tienSo(m.tien), 0) === 36172, J([t3.mon.map((m) => [m.tieu_de, m.tien]), t3.tien.map((d) => [d.ten, d.tien])]));
    o4 = await banGio([g(A), g(B)], ctCua(idMo), { khach: { phone: await khachVang(), name: 'Khách' } });
    const t4 = HD.dungHoaDon(await hoaDon(o4), cd);
    k('E8 chương trình BẬT điểm, khách có SĐT → khối điểm như đơn thường, không dòng "KHÔNG TÍCH ĐIỂM"', t4.diem.some((d) => d.khoa === 'tieu_de_diem') && !t4.diem.some((d) => d.khoa === 'ct_khong_diem'), J(t4.diem));
    const t5 = HD.dungHoaDon(await hoaDon(await banGio([g(A), g(B)], ctCua(id0))), cd);
    k('E9 giảm 0% phần còn lại: tiêu đề "NGƯỜI ĐI CÙNG" (không "GIẢM 0%"), không dòng tiền 0đ, Bánh giá thường không gạch', t5.mon[1].tieu_de === 'NGƯỜI ĐI CÙNG' && !/ 0%/.test(J(t5)) && t5.mon[1].tien_goc === '' && t5.mon[1].tien === '25.000đ',
      J([t5.mon.map((m) => [m.tieu_de, m.tien_goc, m.tien]), t5.tien.map((d) => d.ten)]));
    const o6 = await banGio([g(A)], ctCua(idHs2), { cach: 'tai_khoan' }), t6 = HD.dungHoaDon(await hoaDon(o6), cd);   // đơn 0đ: màn thu bằng nút "Đơn 0đ" (cách tai_khoan)
    k('E10 miễn tối đa 2 mà đơn chỉ có 1 món → thu được đơn 0đ, bill ghi số món THẬT được miễn: "MIỄN 1 MÓN"', o6.order?.total === 0 && t6.mon[0].tieu_de === 'HỌC SINH — MIỄN 1 MÓN' && t6.tien.some((d) => d.ten === 'Miễn 1 món (Học sinh)' && d.tien === '−30.000đ'), J(t6.mon[0]));
    const t7 = HD.dungHoaDon(h1, { ...cd, invoice_chu_ct_o: 'ƯU ĐÃI: {ten_ct}', ...Object.fromEntries(['ct_da_xem', 'ct_khong_diem', 'ct_dong_mien', 'ct_o'].map((x) => ['invoice_an_' + x, 'true'])) });
    k('E11 sửa chữ ô chương trình có tác dụng; ẩn được "Đã xem" + "Không tích điểm"; dòng tiền và ô chương trình KHÔNG ẩn được', t7.dau.ct_o === 'ƯU ĐÃI: Học sinh giỏi thử' && t7.dau.ct_da_xem === '' && t7.diem.length === 0
      && t7.tien.some((d) => d.khoa === 'ct_dong_mien'), J([t7.dau.ct_o, t7.dau.ct_da_xem, t7.diem]));
    const p1 = await goi('PUT', '/pos/settings', { settings: { invoice_an_ct_dong_giam: 'true' } }), p2 = await goi('PUT', '/pos/settings', { settings: { invoice_an_ct_khong_diem: 'true' } });
    k('E12 máy chủ từ chối ẩn dòng tiền chương trình (400 KHOA_KHONG_AN_DUOC), cho ẩn dòng "Không tích điểm"', p1.status === 400 && p1.code === 'KHOA_KHONG_AN_DUOC' && p2.status === 200, `${moTa(p1)} · ${moTa(p2)}`);
    // Bill trong App: bố cục cũ, kể cả khi chủ quán ẩn / sửa chữ mới
    await datCaiDat('invoice_chu_ct_dong_mien', 'CHỮ MỚI');
    await datCaiDat('invoice_an_ct_khong_diem', 'true');
    const a1 = (await dongHoaDon.dongHoaDonKhach(await mot('SELECT * FROM pos_orders WHERE id = ?', [o1.order?.id ?? -1]))).filter((d) => ['mon', 'gia_goc', 'tong'].includes(d.loai) || d.loai.startsWith('ct_')).map((d) => [tenGon(d.trai), d.phai, d.gach]);
    await db.run("DELETE FROM pos_settings WHERE key LIKE 'invoice_%_ct_%'");
    k('E13 (K5) bill trong App giữ nguyên bố cục cũ: dòng món giá gốc, MỘT dòng "Chương trình … −65.000", "KHÔNG TÍCH ĐIỂM"', J(a1) === J([['1 x A', '30.000đ', ''], ['+ T', '5.000đ', ''], ['1 x A', '30.000đ', ''], ['+ T', '5.000đ', ''],
      ['1 x B', '25.000đ', ''], ['Giá gốc', '95.000đ', ''], ['Chương trình Học sinh giỏi thử', '−65.000đ', ''], ['TỔNG HÓA ĐƠN', '30.000đ', ''], ['ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM', '', '']]), J(a1));
    const chuVe = chuHtml(dung('HoaDonTo', 'components', 'InvoicePreview.jsx').ve({ to: HD.dungHoaDon(h1, cd, { inLai: true }), size: '58mm' }));
    const viTri = ['IN LẠI', 'CHƯƠNG TRÌNH: Học sinh giỏi thử', 'Đã xem giấy khen', 'HỌC SINH — MIỄN 1 MÓN', 'NGƯỜI ĐI CÙNG — GIẢM 50%', 'Giá gốc', 'Miễn 1 món', 'TỔNG HÓA ĐƠN', 'KHÔNG TÍCH ĐIỂM'].map((x) => chuVe.indexOf(x));
    k('E14 tờ vẽ ra (in lại) đủ chữ, đúng thứ tự', viTri.every((v, i) => v >= 0 && (i === 0 || v > viTri[i - 1])), J(viTri));
    dp = await goi('GET', `/pos/orders/${o1.order?.id}`);
    k('E15 bill dự phòng (không tải được hoá đơn): tiền hàng 30.000, không dòng chiết khấu', J(HD.tienDuPhong(dp)) === J({ tienHang: 30000, chietKhau: 0 }), J(HD.tienDuPhong(dp)));
    const veDp = chuHtml(dung('default', 'components', 'InvoicePrint.jsx').ve({ order: dp, settings: cd, epTrinhDuyet: true, onClose() {} })).replace(/\s/g, '');
    const giaDp = [...veDp.matchAll(/\|🎓Giáchươngtrình\|1\|([\d.]+\|[\d.]+\|[\d.]+)/g)].map((x) => x[1]);
    k('E16 bill dự phòng: cả 5 dòng in giá gốc → giá đã trả → thành tiền, nhãn "🎓 Giá chương trình" (món miễn 0; Bánh 25.000 → 12.500)', J(giaDp) === J(['30.000|0|0', '5.000|0|0', '30.000|15.000|15.000', '5.000|2.500|2.500', '25.000|12.500|12.500']), J(giaDp));
    const chanDp = veDp.slice(veDp.indexOf('Tiềnhàng:'));
    k('E17 bill dự phòng vẽ ra: "Tiền hàng: 30.000" → "TỔNG CỘNG: 30.000", không dòng Chiết khấu', chanDp.startsWith('Tiềnhàng:|30.000|TỔNGCỘNG:|30.000|') && !chanDp.includes('Chiếtkhấu'), chanDp.slice(0, 200));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] Màn Đơn, chi tiết đơn, thẻ khách');
  await chay('F', async () => {
    const ct1 = HD.dongChiTiet(dp).map((d) => [d.unit_price, d.total_price]);
    k('F1 chi tiết đơn: giá dòng = số đã trả (0 · 0 · 15.000 · 2.500 · 12.500)', J(ct1) === J([[0, 0], [0, 0], [15000, 15000], [2500, 2500], [12500, 12500]]), J(ct1));
    const idHang = await taoCt({ ...HSG, ten: 'Cộng hạng thử', cong_hang: true, hang_pt: { [VANG]: 10 } });
    const dH = HD.dongChiTiet(await goi('GET', `/pos/orders/${(await banGio([g(A), g(B)], { ...ctCua(idHsg), id: idHang }, { khach: { phone: await khachVang(), name: 'Khách' } })).order?.id}`)).map((d) => d.total_price);
    k('F1b chương trình cộng hạng Vàng 10%: chi tiết đơn 0 · 11.250 (12.500 − 1.250)', J(dH) === J([0, 11250]), J(dH));
    const dT = await goi('GET', `/pos/orders/${oT.order?.id}`);
    k('F2 (K5) đơn thường: dòng chi tiết là chính dòng đơn, không đổi', HD.dongChiTiet(dT).every((d, i) => d === dT.items[i]));
    const { COT_MON, COT_MON_THE } = require(path.join(MAY_CHU, 'utils', 'donQuay.js'));
    const cot = async (C2, id) => Object.values(await mot(`SELECT ${C2('o')} FROM pos_orders o WHERE o.id = ?`, [id ?? -1]) || {})[0];
    const m1 = await cot(COT_MON, o1.order?.id), mT = await cot(COT_MON, oT.order?.id);
    k('F3 danh sách đơn: "🎓 Học sinh giỏi thử · 1× Trà…"; đơn thường y cũ', String(m1).startsWith(`🎓 Học sinh giỏi thử · 1× ${A.name}`) && mT === `1× ${B.name}`, J([m1, mT]));
    const t4 = await cot(COT_MON_THE, o4.order?.id), tT = await cot(COT_MON_THE, oT.order?.id);
    k('F4 thẻ khách: cùng nhãn; đơn thường y cũ', String(t4).startsWith('🎓 Mở voucher thử · ') && tT === `${B.name} ×1`, J([t4, tT]));
    const rong = Number((await db.run("INSERT INTO pos_orders (code, total, status, payment_method, created_at) VALUES ('CT1C-RONG', 0, 'completed', 'cash', '2026-01-01T00:00:00')")).lastInsertRowid);
    k('F5 (K5) đơn không dòng món nào → cột vẫn NULL như cũ', await cot(COT_MON_THE, rong) === null && await cot(COT_MON, rong) === null);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] Màn khách: cùng số, voucher theo chương trình');
  await chay('G', async () => {
    const vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
    const s = sdtMoi(), khach = { phone: s, name: 'Khách màn' };
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?)', [s, 'Khách màn']);
    const phat = async (kieu, gia_tri, ap_dung = 'tat_ca', ids = null) => { const t = await db.beginTransaction();
      const r = await vc.phatVoucher(t, { ten: 'V ' + kieu, kieu, gia_tri, tran: 0, don_toi_thieu: 0, ap_dung, ap_dung_ids: ids, han_ngay: 30, chinh_chu: 0, id: null }, s, 'tay', {}); await t.commit(); return r.code; };
    const vTien = await phat('tien', 5000), vPt = await phat('phan_tram', 10), vMon = await phat('tien', 3000, 'mon', J([B.id]));
    const quay = (await goi('POST', '/pos/man-khach/quay/mo', {})).quay_id;
    const gio = [g(A), g(B)];
    const bao = (ct, vouchers = []) => goi('POST', '/pos/man-khach/quay/gio', { quay_id: quay, than: T0.thanBaoGio({ gio, khach, ma: '', vouchers, ct }) });
    const lat = (ma) => goi('POST', '/pos/man-khach/quay/voucher-lat', { quay_id: quay, ma });
    const hien = async () => J(await thu(() => manKhach.trangThai(quay)));
    await bao(null);
    const l0 = await lat(vTien);
    k('G1 (K5) không chương trình: khách chạm được voucher như cũ', l0.status === 200 && l0.chon?.length === 1, `${moTa(l0)} ${J(l0.chon)}`);
    const b1 = await bao(ctCua(idHsg)), l1 = await lat(vTien), t1 = await hien();
    k('G2 bật chương trình KHÔNG cho voucher → voucher đang chọn được gỡ, chạm voucher bị từ chối', J(b1.chon) === '[]' && l1.status === 403, `${J(b1)} ${moTa(l1)}`);
    k('G3 màn khách: tên chương trình −42.500, tổng 12.500 = giỏ', t1.includes('{"ten":"Học sinh giỏi thử","tien":42500}') && t1.includes('"tong":12500'), t1.slice(0, 500));
    const b2 = await bao(ctCua(idMo)), l2 = await lat(vPt), l3 = await lat(vMon), l4 = await lat(vTien), t2 = await hien();
    k('G4 chương trình CHO voucher → chỉ voucher tiền cả đơn chạm được (%, theo món → 403); tổng 7.500', J(b2.chon) === '[]' && l2.status === 403 && l3.status === 403 && l4.status === 200 && t2.includes('"tong":7500'), [l2, l3, l4].map(moTa).join(' · ') + t2.slice(0, 200));
    const goi0 = await goi('POST', '/pos/man-khach/quay/gio', { quay_id: quay, than: T0.thanBaoGio({ gio: [g(A)], khach, ma: '', vouchers: [vTien], ct: ctCua(idMo) }) }), l0d = await lat(vTien);
    k('G4b (K5) giỏ 0đ: voucher đang chọn được gỡ, chạm lại cũng không vào danh sách — khách không mất voucher cho đơn 0đ', J(goi0.chon) === '[]' && !l0d.chon?.length, `${J(goi0)} ${J(l0d)}`);
    await bao(null);
    const l5 = await lat(vPt);
    k('G5 (K5) bỏ chương trình → voucher % dùng lại được', l5.status === 200, moTa(l5));
    const o = await banGio(gio, ctCua(idMo), { khach, vouchers: [vTien] });
    k('G6 bán thật chương trình + voucher tiền: 12.500 − 5.000 = 7.500', o.order?.total === 7500, `${moTa(o)} ${o.order?.total}`);
    // hai hộ: hộ đang bán là hộ 2 → đơn chương trình vào hộ 2; về hộ 1 → hộ 1
    await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc, sua_luc, nguoi_sua) VALUES (2, 'Hộ hai thử', 1, '2026-01-01T08:00:00', '2026-01-01T08:00:00', 'thu')");
    const hoDon = async (r) => (await mot('SELECT ho_id FROM pos_orders WHERE id = ?', [r.order?.id ?? 0]))?.ho_id;
    await datCaiDat('ho_mac_dinh', 2);
    const h2 = await hoDon(await banGio(gio, ctCua(idHsg)));
    await datCaiDat('ho_mac_dinh', 1);
    const h1 = await hoDon(await banGio(gio, ctCua(idHsg)));
    k('G7 (K5) hai hộ: đơn chương trình vào đúng hộ đang bán (2 rồi 1)', h2 === 2 && h1 === 1, J([h2, h1]));
  });

  noiLai();
  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e.stack); process.exit(2); });
