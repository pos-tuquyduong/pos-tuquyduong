#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DIEM-HESO-3 — hệ số điểm bậc 0,5 (×1 … ×10), đợt nhân điểm (dùng lại Đợt giảm giá), bill in nhãn ×k, dòng tính sẵn ở Kho
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DIEMHESO3.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/DIEM-HESO-3/dot_bien.py). client/ + cong_cu/gia_lap nạp từ <may-chu>/../
 *
 *  Khuôn thu_DIEMHESO2.js: database.js thật + libsql thật trên kho TẠM, SX giả. Mã ca = viec/DIEM-HESO-3/ke_hoach.md mục 4, 5, 14
 *  (O · L · S · D · A · P · B · K · C · T); ca thêm ở vòng soát 1: D1e · P1 · P4b · P4c · P6 · T21b · L4b · L6g · L6b · B1c · B4 · B5 · K0b · K0c · K2b · D15b · O3b.
 *  Số tay ghi thẳng trong tên ca — KHÔNG chép công thức máy chủ (KHUON_LOI bổ sung 11.11).
 *  Cài đặt: 1 điểm / 10.000đ, hệ số mã bill 2. Món A 30.000 ×1 · B 25.000 ×1,5 · C 40.000 TẮT điểm · T topping 5.000 ×2,5 · E 20.000 ×4
 *  · F 12.345 ×1,5 · G 7.777 ×2,5. Luật chủ quán 20.12: hệ số dòng lúc bán = min(10, max(hệ số món, k đợt)) — không nhân dồn.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHO_GOC = path.join(MAY_CHU, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_diemheso3_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_dhs3_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_dhs3_kh_' + ngauNhien();

// Giả giờ (cùng cách thu_GIAMDOT1 B18): phiên tạo trước nửa đêm, chốt sau
const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  const lech = ms - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const mocVN = (ngay, gio) => DateGoc.parse(`${ngay}T${gio}+07:00`);

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => JSON.stringify(x);
const nap = async (...p) => { try { return await import(pathToFileURL(path.join(KHO_GOC, ...p)).href); } catch { return {}; } };
const doc = (...p) => { try { return fs.readFileSync(path.join(KHO_GOC, ...p), 'utf8'); } catch { return ''; } };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia,
    callSxApi: async (url, ...a) => { if (/products-with-stock/.test(url)) throw new Error('SX giả: menu lấy từ POS'); return sxGia(url, ...a); } };

  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [bcrypt.hashSync(PIN, 4)]);

  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 7');
  const [A, B, C, T, E, F, G] = sp;
  for (const [p, g] of [[A, 30000], [B, 25000], [C, 40000], [T, 5000], [E, 20000], [F, 12345], [G, 7777]]) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, p.id]);
  await db.run("UPDATE pos_products SET category = 'topping', la_topping = 1 WHERE id = ?", [T.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T.id]), A.id]);
  await require('./gia_lap/monThu').dungMonThu(db);

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'signup-codes', 'refunds', 'damages', 'packages', 'loyalty', 'products', 'flash', 'backup']) {
    app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  }
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/hoan', require(path.join(MAY_CHU, 'hoan', 'duong.js')));
  app.use('/api/pos/hoa-don', require(path.join(MAY_CHU, 'routes', 'hoaDon.js')));
  app.use('/api/pos/thanh-toan', require(path.join(MAY_CHU, 'routes', 'thanh-toan.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const { BAT_BIEN } = require(path.join(KHO_GOC, 'cong_cu', 'gia_lap', 'bat_bien.js'));
  const diemThat = require(path.join(MAY_CHU, 'utils', 'diemThat.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const giuCho = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
  const vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
  const soIn = require(path.join(MAY_CHU, 'utils', 'soHoaDonIn.js'));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  noiLai();
  const HOM_NAY = getNow().slice(0, 10);

  const mot = async (sql, a = []) => db.queryOne(sql, a);
  const q = (sql, a) => db.query(sql, a);
  const so = async (sql, a = []) => { try { return Number(Object.values((await mot(sql, a)) || { x: NaN })[0]); } catch { return NaN; } };
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
  const THE_CHU = ky(chu.id), THE_QL = ky(await nguoi('ql_dhs3', 'manager')), THE_NV = ky(await nguoi('nv_dhs3', 'staff'));
  const goi = async (method, url, body, the = THE_CHU) => {
    if (method === 'POST' && url === '/pos/orders' && laDonCu(body)) return donCu(MAY_CHU, body).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return Array.isArray(j) ? { data: j, status: r.status } : { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { datGio(null); noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const thu = async (f) => { imLang(); try { return await f(); } catch (e) { return { loi: e.message }; } finally { noiLai(); } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 10000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['nhandiem_enabled', 1], ['nhandiem_he_so', 2], ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(key, v);

  const mon = (p, sl = 1, tp) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl,
    ...(tp ? { topping: tp.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: n })) } : {}) });
  const maCua = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
  let soSdt = 0;
  const sdtMoi = () => '0937' + String(500000 + (++soSdt));
  const khach = async () => {
    const sdt = sdtMoi();
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const giaCua = { [A.id]: 30000, [B.id]: 25000, [C.id]: 40000, [E.id]: 20000, [F.id]: 12345, [G.id]: 7777 };
  const ban = (ps, body = {}) => goi('POST', '/pos/orders', { customer_name: 'Khách DIEM-HESO-3', items: ps.map((p) => mon(p)), payment_method: 'cash',
    cash_amount: ps.reduce((t, p) => t + giaCua[p.id], 0), ...body });
  const diemDon = (id) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [id ?? -1]);
  const diemCua = async (r) => (r?.order ? diemDon(r.order.id) : NaN);
  const hsDong = async (r) => (r?.order ? (await q('SELECT tich_diem FROM pos_order_items WHERE order_id = ? ORDER BY id', [r.order.id])).map((x) => Number(x.tich_diem)) : []);
  const hsMon = (p) => so('SELECT he_so_diem FROM pos_products WHERE id = ?', [p.id]);
  const datHs = (p, n, the = THE_CHU) => goi('PUT', `/pos/kho/mon/${p.id}`, { he_so_diem: n }, the);
  const maBill = async (o) => (await mot('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [o?.id]))?.code;
  const den = (o, p, tien) => goi('POST', '/pos/damages', { order_id: o.id, product_code: p.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: tien });
  const hoanVaoVi = (o, tien) => goi('POST', '/pos/hoan', { order_id: o.id, so_tien: tien, cach: 'vao_vi', ly_do: 'Khách trả lại', ma_gui: 'dhs3-' + ngauNhien().slice(0, 16), pin: PIN });
  const lechI8 = async () => { try { return await BAT_BIEN.I8(q, {}); } catch (e) { return [`I8 sập: ${e.message}`]; } };
  const trongFlash = async (p, f) => {
    const gio = Number(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gio).padStart(2, '0')}:00`],
      ['flash_end', `${String((gio + 2) % 24).padStart(2, '0')}:00`], ['flash_percent', 20], ['flash_product_keys', J([maCua(p)])]]) await datCaiDat(key, v);
    try { return await f(); } finally { await datCaiDat('flash_enabled', 'false'); }
  };
  // Đợt nhân điểm: thân có he_so_diem (k), món không cần %. Đợt giảm: thân cũ (không he_so_diem).
  const thanDiem = (ps, kk, o = {}) => ({ ten: o.ten || `Nhân ×${kk}`, tu_ngay: o.tu || HOM_NAY, den_ngay: o.den || HOM_NAY, kenh: o.kenh || 'ca_hai',
    bat: o.bat ?? true, he_so_diem: kk, mon: ps.map((p) => ({ product_id: p.id })) });
  const thanGiam = (ps, pt, o = {}) => ({ ten: o.ten || `Giảm ${pt}%`, tu_ngay: o.tu || HOM_NAY, den_ngay: o.den || HOM_NAY, kenh: o.kenh || 'ca_hai',
    bat: o.bat ?? true, mon: ps.map((p) => ({ product_id: p.id, pt })) });
  const taoDot = (than, the = THE_CHU) => goi('POST', '/pos/flash/dot', than, the);
  const suaDot = (id, than, the = THE_CHU) => goi('PUT', `/pos/flash/dot/${id}`, than, the);
  const soDot = () => so('SELECT COUNT(*) FROM pos_dot_giam');
  const hoaDon = async (o) => (o?.id ? (await goi('GET', `/pos/hoa-don/${o.id}`)).hoa_don : null);
  const taoPhien = (than) => thu(() => giuCho.taoPhien({ cach: 'tien_mat', don: than }, chu.username));
  const chotPhien = async (p, khachDua) => (p?.body?.phien ? thu(async () => giuCho.chotPhien(await mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?',
    [p.body.phien.id]), 'tien_mat', { khachDua, nguoi: chu.username })) : { loi: 'không tạo được phiên: ' + J(p).slice(0, 160) });
  const tongDS = async () => { const t = await thu(() => doiSoat.tongHop(HOM_NAY, HOM_NAY)); return t?.diem_he_so ?? { loi: t?.loi || 'không có diem_he_so' }; };

  console.log('\nTHỬ DIEM-HESO-3 — hệ số bậc 0,5 tới ×10, đợt nhân điểm, bill ×k');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O · L5 · L7] Bước 101 + dữ liệu cũ + phép tính thuần (tienHangDiem)');
  await chay('O', async () => {
    const c = (await q('PRAGMA table_info(pos_dot_giam)')).find((x) => x.name === 'he_so_diem');
    k('O1 bước server/nang_cap/101_he_so_le.js thêm cột pos_dot_giam.he_so_diem (REAL, cho NULL = đợt giảm giá)', fs.existsSync(path.join(MAY_CHU, 'nang_cap', '101_he_so_le.js'))
      && !!c && /REAL/i.test(c.type) && Number(c.notnull) === 0, J(c));
    const d = (gia, co) => ({ unit_price: gia, quantity: 1, tich_diem: co });
    const th = diemThat.tienHangDiem;
    const l5 = [th([d(30000, null), d(25000, 1)], 55000), th([d(30000, 1), d(25000, 3)], 55000), th([d(30000, 1.5), d(25000, null)], 55000),
      th([d(30000, 2.3), d(25000, 11)], 55000), th([d(30000, 0), d(25000, 2.5)], 55000)];
    k('L5 dòng cũ NULL / 1 → 55.000 · ×3 → 105.000 (y cũ) · ×1,5 → 45.000 + 25.000 = 70.000 · lạ 2,3 / 11 → ×1 = 55.000 · tắt + ×2,5 → 62.500',
      J(l5) === J([55000, 105000, 70000, 55000, 62500]), J(l5));
    const l7 = th([d(90015839, 9.5)], 90003494);
    k('L7 đơn lớn ×9,5: 90.015.839đ, tiền hàng 90.003.494 → 9,5 × 90.003.494 = 855.033.193 đúng từng đồng (số thực ra 855.033.192)', l7 === 855033193, String(l7));
    k('L7b trần máy chủ HE_SO_DIEM_TOI_DA = 10 · vị từ nhận 1,5 / 10, từ chối 10,5 / 2,3 / 0,5 / "1.5"', diemThat.HE_SO_DIEM_TOI_DA === 10
      && [1.5, 10].every(diemThat.heSoDiemHopLe) && ![10.5, 2.3, 0.5, '1.5'].some(diemThat.heSoDiemHopLe), String(diemThat.HE_SO_DIEM_TOI_DA));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[L] Ô hệ số ở CẢ BA cửa sửa món: bậc 0,5, ×1 … ×10');
  await chay('L', async () => {
    const l1a = await datHs(B, 1.5), l1b = await goi('PUT', `/pos/products/${E.id}`, { he_so_diem: 2.5 });
    const l1c = await goi('POST', '/pos/kho/mon', { name: 'Món L1 kho', category: 'juice', price: 10000, he_so_diem: 2.5 });
    const hs1c = await so('SELECT he_so_diem FROM pos_products WHERE id = ?', [l1c.id ?? -1]);
    k('L1 PUT /kho/mon/:id 1,5 → B đọc 1.5 · PUT /products/:id 2,5 → E đọc 2.5 · POST /kho/mon 2,5 → món mới đọc 2.5',
      l1a.status === 200 && await hsMon(B) === 1.5 && l1b.status === 200 && await hsMon(E) === 2.5 && l1c.status === 200 && hs1c === 2.5,
      J([moTa(l1a), await hsMon(B), moTa(l1b), await hsMon(E), moTa(l1c), hs1c]));
    const sai = [];
    const soMon = await so('SELECT COUNT(*) FROM pos_products');
    for (const v of [0, -1, 2.3, 1.25, 0.5, '1.5', null, true, 10.5, 11]) {
      const r1 = await datHs(B, v), r2 = await goi('PUT', `/pos/products/${B.id}`, { he_so_diem: v });
      const r3 = await goi('POST', '/pos/kho/mon', { name: 'Món L2 sai', category: 'juice', price: 10000, he_so_diem: v });
      sai.push([v, r1.status, r1.code, r2.status, r2.code, r3.status, r3.code]);
    }
    k('L2 · L8 0 / −1 / 2,3 / 1,25 / 0,5 / "1.5" / null / true / 10,5 / 11 → 400 HE_SO_DIEM_SAI ở CẢ BA cửa; B vẫn 1.5, không thêm món',
      sai.every(([, a, b, c, d, e, f]) => a === 400 && b === 'HE_SO_DIEM_SAI' && c === 400 && d === 'HE_SO_DIEM_SAI' && e === 400 && f === 'HE_SO_DIEM_SAI')
      && await hsMon(B) === 1.5 && await so('SELECT COUNT(*) FROM pos_products') === soMon, J(sai.filter((x) => x[1] !== 400 || x[3] !== 400 || x[5] !== 400)));
    const b10 = await datHs(E, 10), e10 = await hsMon(E), p10 = await goi('PUT', `/pos/products/${F.id}`, { he_so_diem: 10 }), f10 = await hsMon(F);
    k('L8b ngay trần: 10 → 200 ở PUT /kho/mon/:id (đọc 10) và PUT /products/:id (đọc 10)', b10.status === 200 && e10 === 10 && p10.status === 200 && f10 === 10,
      J([moTa(b10), e10, moTa(p10), f10]));
    const nv = await datHs(B, 3, THE_NV);
    k('L9 nhân viên không quyền sửa món → 403, B vẫn 1.5', nv.status === 403 && await hsMon(B) === 1.5, moTa(nv));
    const ds = await goi('GET', '/pos/kho/san-pham');
    k('K0 GET /kho/san-pham: he_so_diem B 1.5 · tien_moi_diem = "bao nhiêu tiền = 1 điểm" đang cài 10.000', (ds.san_pham || []).find((x) => x.id === B.id)?.he_so_diem === 1.5
      && ds.tien_moi_diem === 10000, J([moTa(ds), ds.tien_moi_diem]));
  });
  for (const [p, n] of [[B, 1.5], [E, 4], [F, 1.5], [G, 2.5], [T, 2.5], [A, 1]]) await datHs(p, n);
  await goi('PUT', '/pos/loyalty/tich-diem', { loai: 'mon', ids: [C.id], bat: false });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D quyền · kiểm] Đợt nhân điểm: chỉ chủ quán; k bậc 0,5 từ 1,5 tới 10; kiểu cố định');
  let dotS = null;
  await chay('D-kiem', async () => {
    const truoc = await soDot();
    const q1 = await taoDot(thanDiem([A], 3, { bat: false }), THE_QL), n1 = await taoDot(thanDiem([A], 3, { bat: false }), THE_NV);
    k('D1 quản lý / nhân viên tạo đợt nhân điểm → 403, không ghi', q1.status === 403 && n1.status === 403 && await soDot() === truoc, J([moTa(q1), moTa(n1)]));
    const g1 = await taoDot(thanGiam([A], 10, { bat: false, ten: 'Giảm QL' }), THE_QL);
    k('D1b quản lý tạo đợt GIẢM giá → 200 như cũ (K5), he_so_diem null', g1.status === 200 && g1.dot?.he_so_diem === null, moTa(g1));
    const g1s = g1.dot ? await suaDot(g1.dot.id, thanGiam([A], 15, { ten: 'Giảm QL sửa' }), THE_QL) : { status: 0 };
    const g1t = g1.dot ? await suaDot(g1.dot.id, thanGiam([A], 15, { ten: 'Giảm QL sửa', bat: false }), THE_QL) : { status: 0 };
    const g1d = g1.dot ? await mot('SELECT d.ten, d.bat, m.pt FROM pos_dot_giam d JOIN pos_dot_giam_mon m ON m.dot_id = d.id WHERE d.id = ?', [g1.dot.id]) : null;
    k('D1e quản lý SỬA (tên, 15 %, bật) rồi TẮT đợt GIẢM giá → 200 cả hai (K5): tên mới, 15 %, đang tắt', g1s.status === 200 && g1t.status === 200
      && g1d?.ten === 'Giảm QL sửa' && Number(g1d?.pt) === 15 && Number(g1d?.bat) === 0, J([moTa(g1s), moTa(g1t), g1d]));
    const c1 = await taoDot(thanDiem([A], 3, { bat: false, ten: 'Nhân thử' }));
    k('D1d chủ quán tạo đợt nhân điểm ×3 (món không %) → 200, dot.he_so_diem 3, món A ghi pt 0', c1.status === 200 && c1.dot?.he_so_diem === 3
      && c1.dot?.mon?.[0]?.product_id === A.id && c1.dot?.mon?.[0]?.pt === 0, moTa(c1) + ' ' + J(c1.dot));
    const qc = c1.dot ? await suaDot(c1.dot.id, thanGiam([A], 10, { bat: false }), THE_QL) : { status: 0 };
    const qc2 = c1.dot ? await suaDot(c1.dot.id, thanDiem([A], 5, { bat: false }), THE_QL) : { status: 0 };
    const sau = c1.dot ? await mot('SELECT he_so_diem, ten FROM pos_dot_giam WHERE id = ?', [c1.dot.id]) : null;
    k('D1c quản lý PUT vào id đợt nhân điểm (thân kiểu giảm, hoặc ×5) → 403, đợt giữ ×3', qc.status === 403 && qc2.status === 403 && Number(sau?.he_so_diem) === 3,
      J([moTa(qc), moTa(qc2), sau]));
    const sai = [];
    for (const v of [1, 0.5, 2.3, 11, 10.5, 0, -2, '3', true]) { const r = await taoDot(thanDiem([A], v, { bat: false })); sai.push([v, r.status, r.code]); }
    k('D10 k = 1 / 0,5 / 2,3 / 11 / 10,5 / 0 / −2 / "3" / true → 400 DOT_HE_SO_SAI, không ghi', sai.every(([, s, cd]) => s === 400 && cd === 'DOT_HE_SO_SAI')
      && await soDot() === truoc + 2, J(sai));
    const b15 = await taoDot(thanDiem([A], 1.5, { bat: false })), b10 = await taoDot(thanDiem([A], 10, { bat: false }));
    k('D10b ngay biên k 1,5 và 10 → 200', b15.status === 200 && b15.dot?.he_so_diem === 1.5 && b10.status === 200 && b10.dot?.he_so_diem === 10, J([moTa(b15), moTa(b10)]));
    const d11a = c1.dot ? await suaDot(c1.dot.id, thanGiam([A], 10, { bat: false })) : { status: 0 };
    const d11b = g1.dot ? await suaDot(g1.dot.id, thanDiem([A], 2, { bat: false })) : { status: 0 };
    const kieu = await q('SELECT id, he_so_diem FROM pos_dot_giam WHERE id IN (?, ?) ORDER BY id', [g1.dot?.id ?? -1, c1.dot?.id ?? -1]);
    k('D11 chủ quán đổi kiểu đợt (nhân điểm → giảm, giảm → nhân điểm) → 400 DOT_DOI_KIEU, cả hai giữ kiểu', d11a.status === 400 && d11a.code === 'DOT_DOI_KIEU'
      && d11b.status === 400 && d11b.code === 'DOT_DOI_KIEU' && J(kieu.map((x) => x.he_so_diem)) === J([null, 3]), J([moTa(d11a), moTa(d11b), kieu]));
    const ds = await goi('GET', '/pos/flash/dot');
    k('D11b danh sách đợt mang he_so_diem (đợt giảm null · đợt điểm số)', (ds.data || []).find((x) => x.id === c1.dot?.id)?.he_so_diem === 3
      && (ds.data || []).find((x) => x.id === g1.dot?.id)?.he_so_diem === null, moTa(ds));
    // T20: hai người (chủ quán) cùng lưu MỘT đợt → giá trị cuối là một trong hai danh sách, món không lặp
    if (c1.dot) await Promise.all([suaDot(c1.dot.id, thanDiem([A, B], 3, { bat: false })), suaDot(c1.dot.id, thanDiem([E], 3, { bat: false }))]);
    const mc = (await q('SELECT product_id FROM pos_dot_giam_mon WHERE dot_id = ? ORDER BY product_id', [c1.dot?.id ?? -1])).map((x) => Number(x.product_id));
    const ab = [A.id, B.id].sort((x, y) => x - y);
    k('T20 hai lệnh lưu cùng một đợt cùng lúc → đợt mang ĐÚNG một trong hai danh sách (A + B hoặc E), không lặp món', J(mc) === J(ab) || J(mc) === J([E.id]), J(mc));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S · D] Đợt S ×3 trên A (cả hai kênh, hôm nay): lấy số LỚN hơn, không nhân dồn, không đổi giá; Đối soát dòng gộp');
  let s1 = null, leS = null, leD2 = null, d2 = null;
  await chay('S', async () => {
    const r = await taoDot(thanDiem([A], 3, { ten: 'Đợt S' }));
    dotS = r.dot;
    k('S0 tạo đợt S ×3 trên A (bật, hôm nay) → 200', r.status === 200 && !!dotS, moTa(r));
    const ds0 = await tongDS();
    k('S0b Đối soát trước khi bán: diem_he_so { so_don 0, tien_them 0, diem_uoc 0 }', ds0.so_don === 0 && ds0.tien_them === 0 && ds0.diem_uoc === 0, J(ds0));
    s1 = await ban([A, B], { customer_phone: sdtMoi() });
    k('S1a đơn A (đợt ×3) + B ×1,5 → 90.000 + 37.500 = 127.500 → 12 điểm; dòng ghi hệ số [3, 1.5]', s1.status === 200 && await diemCua(s1) === 12
      && J(await hsDong(s1)) === '[3,1.5]', `${moTa(s1)} · ${await diemCua(s1)} · ${J(await hsDong(s1))}`);
    leS = await ban([A, B]);
    const huy = await ban([A, B], { customer_phone: sdtMoi() });
    const h = huy.order ? await goi('PUT', `/pos/orders/${huy.order.id}/cancel`, { ly_do_ma: 'pha_nham' }) : huy;
    const ds1 = await tongDS();
    k('S1 Đối soát: chỉ đơn còn hoàn tất có cộng điểm → 1 đơn, tiền thêm 25.000 × 0,5 + 30.000 × 2 = 72.500, ~7 điểm (đơn không SĐT, đơn huỷ không tính)',
      leS.status === 200 && h.status === 200 && ds1.so_don === 1 && ds1.tien_them === 72500 && ds1.diem_uoc === 7, J([moTa(leS), moTa(h), ds1]));
    const ui = await nap('client', 'src', 'components', 'doiSoatDot.js');
    const f = ui.dongDiemHeSo || (() => 'thiếu');
    k('S3 dòng màn Đối soát: có số → "Điểm nhờ hệ số / đợt (ước): ~7 điểm · 1 đơn"; 0 đơn / thiếu → "" (không vẽ)',
      f({ so_don: 1, tien_them: 72500, diem_uoc: 7 }) === 'Điểm nhờ hệ số / đợt (ước): ~7 điểm · 1 đơn' && f({ so_don: 0, tien_them: 0, diem_uoc: 0 }) === '' && f(undefined) === '',
      J([f({ so_don: 1, tien_them: 72500, diem_uoc: 7 }), f(undefined)]));
    k('S3b màn DoiSoat.jsx vẽ dòng đó từ t.diem_he_so', /dongDiemHeSo\(t\?\.diem_he_so\)/.test(doc('client', 'src', 'components', 'DoiSoat.jsx')));

    d2 = await ban([A], { customer_phone: sdtMoi() });
    const it = d2.order ? await mot('SELECT unit_price, dot_unit_price, tich_diem FROM pos_order_items WHERE order_id = ?', [d2.order.id]) : null;
    const og = d2.order ? await mot('SELECT total, giam_dot FROM pos_orders WHERE id = ?', [d2.order.id]) : null;
    k('D2 đợt nhân điểm KHÔNG đổi giá: A 30.000 (dot_unit_price trống, giam_dot 0) → 9 điểm, dòng ×3', d2.status === 200 && og?.total === 30000 && Number(og?.giam_dot || 0) === 0
      && it?.dot_unit_price == null && Number(it?.tich_diem) === 3 && await diemCua(d2) === 9, J([moTa(d2), og, it, await diemCua(d2)]));
    const mq = await goi('GET', '/pos/products'), kh = await khach(), ma = await goi('GET', '/kh/menu', null, kh.tk);
    const aq = (mq.data || []).find((x) => x.id === A.id), aa = (ma.data || []).find((x) => x.ma === maCua(A));
    k('D2b menu quầy + /kh/menu: A không có đợt giá (dot null, gia_dot null), giá 30.000', aq?.dot == null && aq?.gia_dot == null && aa?.dot === null && aa?.gia_dot === null
      && aa?.gia === 30000, J([aq?.dot, aq?.gia_dot, aa?.dot, aa?.gia_dot]));
    leD2 = await ban([A]);

    const sE = await suaDot(dotS.id, thanDiem([A, E], 3, { ten: 'Đợt S' }));
    const d3 = await ban([E], { customer_phone: sdtMoi() });
    k('D3 · 4A món E ×4 trong đợt ×3 → lấy ×4 (không ×12): 20.000 × 4 = 80.000 → 8 điểm', sE.status === 200 && await diemCua(d3) === 8 && J(await hsDong(d3)) === '[4]',
      `${moTa(sE)} · ${moTa(d3)} · ${await diemCua(d3)} · ${J(await hsDong(d3))}`);
    const s2 = await taoDot(thanDiem([A], 2, { ten: 'Đợt S2' }));
    const d4 = await ban([A], { customer_phone: sdtMoi() });
    k('D4 đợt S2 ×2 chồng đợt S ×3 trên A → ×3 (lớn nhất) = 9 điểm; lưu S2 có cảnh báo trùng đợt S', s2.status === 200 && await diemCua(d4) === 9
      && (s2.canh_bao || []).some((c) => c.product_id === A.id && c.dot_id === dotS.id), `${moTa(s2)} ${J(s2.canh_bao)} · ${await diemCua(d4)}`);
    const s25 = await suaDot(s2.dot?.id ?? -1, thanDiem([A], 5, { ten: 'Đợt S2' }));
    const d4b = await ban([A], { customer_phone: sdtMoi() });
    k('D4b sửa S2 thành ×5 → A ×5 = 150.000 → 15 điểm (không 3 × 5)', s25.status === 200 && await diemCua(d4b) === 15, `${moTa(s25)} · ${await diemCua(d4b)}`);
    await suaDot(s2.dot?.id ?? -1, thanDiem([A], 5, { ten: 'Đợt S2', bat: false }));
    const g = await taoDot(thanGiam([A], 20, { ten: 'Giảm A' }), THE_QL);
    const d5 = await ban([A], { customer_phone: sdtMoi(), cash_amount: 24000 });
    const og5 = d5.order ? await mot('SELECT total, giam_dot FROM pos_orders WHERE id = ?', [d5.order.id]) : null;
    k('D5 đợt giảm 20 % + đợt S ×3 cùng A → giá 24.000 (giam_dot 6.000), điểm ×3 trên giá đã giảm = 72.000 → 7; lưu đợt giảm KHÔNG cảnh báo trùng đợt nhân điểm',
      g.status === 200 && (g.canh_bao || []).length === 0 && og5?.total === 24000 && Number(og5?.giam_dot) === 6000 && await diemCua(d5) === 7,
      J([moTa(g), g.canh_bao, og5, await diemCua(d5)]));
    await suaDot(g.dot?.id ?? -1, thanGiam([A], 20, { ten: 'Giảm A', bat: false }), THE_QL);
    const d6 = await trongFlash(A, () => ban([A], { customer_phone: sdtMoi(), cash_amount: 24000 }));
    k('D6 Giờ vàng 20 % trên A trong đợt S ×3 → đơn 24.000, 0 điểm (luật Giờ vàng giữ)', d6.status === 200 && d6.order?.total === 24000 && await diemCua(d6) === 0,
      `${moTa(d6)} · ${d6.order?.total} · ${await diemCua(d6)}`);
    await suaDot(dotS.id, thanDiem([A, E, C], 3, { ten: 'Đợt S' }));
    const d12 = await ban([A, C], { customer_phone: sdtMoi() });
    k('D12 món C TẮT tích điểm nằm trong đợt S → vẫn 0: A 90.000 → 9 điểm; dòng [3, 0]', await diemCua(d12) === 9 && J(await hsDong(d12)) === '[3,0]',
      `${moTa(d12)} · ${await diemCua(d12)} · ${J(await hsDong(d12))}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D7 · A] Kênh: đợt Quầy ×2 (B, F) · đợt App ×3 (B); /api/kh he_so_diem + nhan_diem_dot');
  let dotQ = null, dotP = null;
  await chay('D7', async () => {
    dotQ = (await taoDot(thanDiem([B, F], 2, { ten: 'Đợt quầy', kenh: 'quay' }))).dot;
    dotP = (await taoDot(thanDiem([B], 3, { ten: 'Đợt App', kenh: 'app' }))).dot;
    const kh = await khach();
    const d7 = await ban([B], { customer_phone: kh.sdt });
    const tt = await goi('POST', '/pos/orders/tinh-thu', { items: [mon(B)], customer_phone: kh.sdt });
    const bg = await goi('POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(B), so_luong: 1 }], cach_nhan: 'tai_quan' }, kh.tk);
    k('D7 B ×1,5: đơn quầy (đợt quầy ×2) 50.000 → 5 · tính thử quầy 5 · báo giá App (đợt App ×3) 75.000 → 7', !!dotQ && !!dotP && await diemCua(d7) === 5
      && tt.diem_du_kien === 5 && bg.diem_du_kien === 7, J([await diemCua(d7), tt.diem_du_kien, moTa(bg), bg.diem_du_kien]));
    const kA = await khach();
    await goi('POST', '/pos/wallets/topup', { phone: kA.sdt, amount: 100000, customer_name: 'Khách App DHS3', payment_method: 'cash' });
    await goi('POST', '/pos/thanh-toan/pin', { phone: kA.sdt, pin: '1357', pin_lai: '1357' });
    const gioA = { mon: [{ ma: maCua(B), so_luong: 1 }], cach_nhan: 'tai_quan' };
    const bgA = await goi('POST', '/kh/gio/bao-gia', gioA, kA.tk);
    const mA = await goi('POST', '/kh/don', { ...gioA, khoa_gui: 'khoa-dhs3-0000000001', cach_tra: 'vi', pin: '1357', tong_da_xem: bgA.tong }, kA.tk);
    const donA = await mot('SELECT id FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [kA.sdt]);
    const hsA = donA ? (await q('SELECT tich_diem FROM pos_order_items WHERE order_id = ? ORDER BY id', [donA.id])).map((x) => Number(x.tich_diem)) : [];
    k('P1 · D7b đơn App THẬT (trả bằng tài khoản) B ×1,5 trong đợt App ×3 → dòng ×3, 75.000 → 7 điểm = diem_du_kien của báo giá', mA.status === 200 && !!donA
      && J(hsA) === '[3]' && await diemDon(donA?.id) === 7 && bgA.diem_du_kien === 7,
      J([moTa(bgA), bgA.diem_du_kien, moTa(mA), hsA, donA ? await diemDon(donA.id) : 'không đơn']));
    // A3 (soát 2): cửa App GET /kh/don/:ma → hoa_don[] (utils/dongHoaDon.js gọi cùng dungHoaDon) — hợp đồng v65 hứa nhãn ×k trong `trai`
    const cA = mA.ma_don ? await goi('GET', `/kh/don/${mA.ma_don}`, null, kA.tk) : mA;
    const tA = (cA.don?.hoa_don || []).filter((d) => d.loai === 'mon').map((d) => d.trai);
    k('A3 App GET /kh/don/:ma → hoa_don[]: đúng một dòng món, kết thúc " ×3" (B trong đợt App ×3)', cA.status === 200 && tA.length === 1 && / ×3$/.test(tA[0]),
      J([moTa(cA), tA]));
    const ma = await goi('GET', '/kh/menu', null, kh.tk);
    const tim = (p) => (ma.data || []).find((x) => x.ma === maCua(p));
    const nd = (p) => tim(p)?.nhan_diem_dot;
    k('A1 /kh/menu he_so_diem: B 1.5 · A 1 · E 4 · C (tắt) 1 · F 1.5 (số lẻ, chỉ đổi dải, giữ tên)',
      J([B, A, E, C, F].map((p) => tim(p)?.he_so_diem)) === '[1.5,1,4,1,1.5]', J([B, A, E, C, F].map((p) => tim(p)?.he_so_diem)));
    k('A1b nhan_diem_dot: B (đợt App ×3 > 1,5) → { he_so 3, den hôm nay } · A (đợt S ×3) → { 3 } · E ×4 trong đợt ×3 → null · C tắt → null · F chỉ đợt Quầy → null',
      J(nd(B)) === J({ he_so: 3, den: HOM_NAY }) && J(nd(A)) === J({ he_so: 3, den: HOM_NAY }) && nd(E) === null && nd(C) === null && nd(F) === null,
      J([B, A, E, C, F].map(nd)));
    const kc = new Set((ma.data || []).map((x) => Object.keys(x).join()));
    k('A1c mọi món của /kh/menu đều có khoá nhan_diem_dot (chỉ THÊM)', (ma.data || []).length > 0 && (ma.data || []).every((x) => 'nhan_diem_dot' in x), [...kc][0]);
    const hd = doc('HOP_DONG_API_KH.md');
    k('A2 HOP_DONG_API_KH.md: PHIEN_BAN 75 (LOI-NHO-1 v66, SUA-TIEN-1 v67 + KHOA-KH-1 v68 + CT-1b v69 + KH-THEM-TT-1 v70 + FACEID-1 v71 + TIEN-THUA-2 v72 + OTP-QUAY-2 v73 + COMBO-1c v74 + KH-THEM-TT-2 v75 tăng sau v65), có nhan_diem_dot, nhật ký ghi DIEM-HESO-3', /^PHIEN_BAN: 75$/m.test(hd) && /nhan_diem_dot/.test(hd) && /DIEM-HESO-3/.test(hd),
      (hd.match(/^PHIEN_BAN: \d+$/m) || [''])[0]);
    // P8: màn / App gửi hệ số, điểm tự tính → máy chủ bỏ qua
    const p8 = await goi('POST', '/pos/orders', { customer_name: 'P8', customer_phone: sdtMoi(), payment_method: 'cash', cash_amount: 20000,
      items: [{ ...mon(E), he_so_diem: 10, tich_diem: 10, diem: 999, points: 999 }], tich_diem: 10, he_so_diem: 10 });
    const p8b = await goi('POST', '/kh/gio/bao-gia', { mon: [{ ma: maCua(A), so_luong: 1, he_so_diem: 10, tich_diem: 10 }], cach_nhan: 'tai_quan', he_so_diem: 10 }, kh.tk);
    k('P8 thân đơn / báo giá gửi he_so_diem / tich_diem / diem = 10 / 999 → máy chủ tự tính: E ×4 (đợt S ×3) 20.000 → 8 · báo giá A ×3 → 9', await diemCua(p8) === 8
      && p8b.diem_du_kien === 9, J([moTa(p8), await diemCua(p8), moTa(p8b), p8b.diem_du_kien]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D8 · D9 · T1 · T21] Phiên thanh toán chờ: đợt theo NGÀY TẠO phiên, đọc bảng đợt lúc chốt; hệ số món lúc chốt');
  await chay('D8', async () => {
    const d9k = await khach();
    const p9 = await taoPhien({ customer_phone: d9k.sdt, customer_name: 'D9', items: [mon(A)] });
    const tat = await suaDot(dotS.id, thanDiem([A, E, C], 3, { ten: 'Đợt S', bat: false }));
    const c9 = await chotPhien(p9, 30000);
    const o9 = c9.body?.order;
    const c9b = await chotPhien(p9, 30000);
    k('D9 phiên A tạo khi đợt S bật, TẮT đợt rồi chốt → ×1 = 3 điểm (thiếu, không thừa)', tat.status === 200 && c9.status === 200 && await diemDon(o9?.id) === 3,
      J([moTa(tat), c9.status ?? c9.loi, await diemDon(o9?.id)]));
    k('T21 chốt phiên lần 2 → 409, điểm đơn vẫn 3 (một lần cộng)', c9b.status === 409 && await diemDon(o9?.id) === 3, J([c9b.status, c9b.body?.code ?? c9b.loi]));
    await suaDot(dotQ.id, thanDiem([B, F], 2, { ten: 'Đợt quầy', kenh: 'quay', bat: false }));
    await suaDot(dotP.id, thanDiem([B], 3, { ten: 'Đợt App', kenh: 'app', bat: false }));
    const t1k = await khach();
    const p1 = await taoPhien({ customer_phone: t1k.sdt, customer_name: 'T1', items: [mon(B)] });
    await datHs(B, 2);
    const c1 = await chotPhien(p1, 25000);
    await datHs(B, 1.5);
    k('T1 phiên B ×1,5; chủ quán đổi B → ×2 trước khi chốt → dòng ghi ×2 (hệ số món đọc lúc chốt), 50.000 → 5 điểm', c1.status === 200
      && J(await hsDong(c1.body)) === '[2]' && await diemDon(c1.body?.order?.id) === 5, J([c1.status ?? c1.loi, await hsDong(c1.body), await diemDon(c1.body?.order?.id)]));
    const dn = await taoDot(thanDiem([A], 3, { ten: 'Đợt N', tu: '2027-04-01', den: '2027-04-02' }));
    const p8k = await khach();
    datGio(mocVN('2027-04-02', '23:59:50'));
    const p8a = await taoPhien({ customer_phone: p8k.sdt, customer_name: 'D8a', items: [mon(A)] });
    datGio(mocVN('2027-04-03', '00:00:10'));
    const c8a = await chotPhien(p8a, 30000);
    datGio(mocVN('2027-03-31', '23:59:50'));
    const p8b = await taoPhien({ customer_phone: p8k.sdt, customer_name: 'D8b', items: [mon(A)] });
    datGio(mocVN('2027-04-01', '00:00:10'));
    const c8b = await chotPhien(p8b, 30000);
    datGio(null);
    k('D8a phiên tạo 23:59:50 ngày CUỐI đợt N ×3, chốt 00:00:10 hôm sau → vẫn ×3 = 9 điểm', dn.status === 200 && c8a.status === 200 && await diemDon(c8a.body?.order?.id) === 9,
      J([moTa(dn), c8a.status ?? c8a.loi, await diemDon(c8a.body?.order?.id)]));
    k('D8b phiên tạo 23:59:50 hôm TRƯỚC ngày đầu, chốt 00:00:10 ngày đầu → ×1 = 3 điểm', c8b.status === 200 && await diemDon(c8b.body?.order?.id) === 3,
      J([c8b.status ?? c8b.loi, await diemDon(c8b.body?.order?.id)]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[P] Mọi đường điểm sau khi đợt hết / hệ số đổi: mã bill · đền · hoàn · thu nợ · huỷ · hai người một mã (mọi đợt đã TẮT)');
  await chay('P', async () => {
    const n2 = leS?.order ? await goi('POST', '/kh/nhap-ma-bill', { ma: await maBill(leS.order) }, (await khach()).tk) : leS;
    k('P2 · D13 mã bill ×2 của đơn bán LÚC đợt S (không SĐT, 12 điểm) nhập SAU khi đợt tắt → 12 × 2 = 24', n2.status === 200 && n2.diem === 24 && await diemCua(leS) === 24,
      `${moTa(n2)} ${n2.diem} · ${await diemCua(leS)}`);
    const n2b = leD2?.order ? await goi('POST', '/pos/signup-codes/nhan-diem', { code: await maBill(leD2.order), phone: sdtMoi() }) : leD2;
    k('P2b cửa cũ /nhan-diem: đơn A bán lúc đợt ×3 (9 điểm) → 9 × 2 = 18', n2b.status === 200 && n2b.diem_cong === 18, `${moTa(n2b)} ${n2b.diem_cong}`);
    const coTk = async (ps = [A, B]) => ban(ps, { customer_phone: (await khach()).sdt });
    const p3 = await coTk();
    await datHs(B, 3);
    const r3 = p3.order ? await den(p3.order, B, 25000) : p3;
    await datHs(B, 1.5);
    k('P3 A + B ×1,5 (67.500 → 6 điểm); đổi B → ×3 rồi đền đủ B 25.000 → trừ theo hệ số LÚC BÁN: ceil(6 × 37.500 / 67.500) = 4 → còn 2',
      r3.status === 200 && await diemCua(p3) === 2, `${moTa(r3)} · ${await diemCua(p3)}`);
    const p4 = await coTk(); const r4 = p4.order ? await hoanVaoVi(p4.order, 27500) : p4;
    k('P4 hoàn có duyệt 27.500 vào tài khoản → trừ ceil(6 × 27.500 / 55.000) = 3 → còn 3', r4.status === 200 && await diemCua(p4) === 3, `${moTa(r4)} · ${await diemCua(p4)}`);
    const p5 = await ban([A, B], { customer_phone: sdtMoi(), payment_method: 'debt', debt_amount: 55000, cash_amount: 0 });
    const d5a = await diemCua(p5);
    const t5 = p5.order ? await goi('POST', `/pos/orders/${p5.order.id}/pay-debt`, { payment_method: 'cash' }) : p5;
    k('P5 đơn nợ A + B ×1,5: lúc tạo 0; thu đủ → 6 điểm', p5.status === 200 && d5a === 0 && t5.status === 200 && await diemCua(p5) === 6, `${moTa(t5)} · ${d5a} · ${await diemCua(p5)}`);
    const p9 = await coTk();
    const h9 = p9.order ? await goi('PUT', `/pos/orders/${p9.order.id}/cancel`, { ly_do_ma: 'pha_nham' }) : p9;
    k('P9 huỷ đơn A + B ×1,5 (6 điểm) → 0', h9.status === 200 && await diemCua(p9) === 0, `${moTa(h9)} · ${await diemCua(p9)}`);
    // P4d · T10 (soát 2; chữ sửa ở soát 3): hoàn một phần / huỷ đơn bán TRONG đợt SAU khi đợt đã tắt → trừ theo điểm ĐÃ CỘNG (sổ earn) + tỉ lệ tiền hoàn.
    // Hoàn không gắn dòng: hệ số triệt tiêu trong phép trừ (ceil(điểm × hoàn / tiền trả)) — ca KHÔNG phân biệt "hệ số lúc bán" với "hệ số hiện tại";
    // phần hệ số lúc bán (đền gắn dòng) do P3 khoá.
    const dP4 = (await taoDot(thanDiem([B], 4, { ten: 'Đợt P4d' }))).dot;
    const p4d = await ban([B], { customer_phone: (await khach()).sdt }), p9d = await ban([B], { customer_phone: (await khach()).sdt });
    const hs4d = p4d.order ? (await q('SELECT tich_diem FROM pos_order_items WHERE order_id = ?', [p4d.order.id])).map((x) => Number(x.tich_diem)) : [];
    const d4d0 = await diemCua(p4d), d9d0 = await diemCua(p9d);
    const tat4 = dP4 ? await suaDot(dP4.id, thanDiem([B], 4, { ten: 'Đợt P4d', bat: false })) : { status: 0 };
    const r4d = p4d.order ? await hoanVaoVi(p4d.order, 10000) : p4d;
    const h9d = p9d.order ? await goi('PUT', `/pos/orders/${p9d.order.id}/cancel`, { ly_do_ma: 'pha_nham' }) : p9d;
    k('P4d · T10 B trong đợt ×4 (25.000 → 10 điểm, dòng [4]); TẮT đợt rồi hoàn có duyệt 10.000 → trừ theo điểm đã cộng ceil(10 × 10.000 / 25.000) = 4 → còn 6; đơn thứ hai huỷ → 0',
      !!dP4 && J(hs4d) === '[4]' && d4d0 === 10 && d9d0 === 10 && tat4.status === 200 && r4d.status === 200 && await diemCua(p4d) === 6
      && h9d.status === 200 && await diemCua(p9d) === 0, J([hs4d, d4d0, d9d0, moTa(tat4), moTa(r4d), await diemCua(p4d), moTa(h9d), await diemCua(p9d)]));
    const t13 = await ban([A, B]);
    const ma13 = await maBill(t13.order);
    const dua = await Promise.all([await khach(), await khach()].map((kh) => goi('POST', '/kh/nhap-ma-bill', { ma: ma13 }, kh.tk)));
    const thanh = dua.filter((r) => r.status === 200 && r.diem > 0);
    k('T13 hai người cùng nhập MỘT mã bill (đơn có B ×1,5, 6 điểm) → đúng một người được 12', thanh.length === 1 && thanh[0].diem === 12 && await diemCua(t13) === 12,
      J(dua.map((r) => [r.status, r.code, r.diem])));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[L3 · L4 · L6 · P7] Giá lẻ × hệ số lẻ, mã giảm cả đơn, topping ×2,5 — làm tròn MỘT lần cuối đơn; trọng tài I8');
  let l3 = null, l6b = null;
  await chay('L3', async () => {
    l3 = await ban([F, G, A], { customer_phone: sdtMoi() });
    const thd = await so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [l3.order?.id ?? -1]);
    k('L3 F 12.345 ×1,5 + G 7.777 ×2,5 + A 30.000 = 18.517,5 + 19.442,5 + 30.000 = 67.960 → 6 điểm (làm tròn từng dòng ra 1 + 1 + 3 = 5); dòng [1.5, 2.5, 1]',
      l3.status === 200 && l3.order?.total === 50122 && thd === 67960 && await diemCua(l3) === 6 && J(await hsDong(l3)) === '[1.5,2.5,1]',
      `${moTa(l3)} · ${l3.order?.total} · ${thd} · ${await diemCua(l3)} · ${J(await hsDong(l3))}`);
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('DHS3GIAM5K', 'fixed', 5000, 0, 0, 1)");
    const l4 = await ban([F, G, A], { customer_phone: sdtMoi(), discount_code: 'DHS3GIAM5K', cash_amount: 45122 });
    const thd4 = await so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [l4.order?.id ?? -1]);
    k('L4 cùng giỏ + mã giảm 5.000 cả đơn → 45.122; 67.960 × 45.122 / 50.122 = 61.180 → 6 điểm (chia từng dòng rồi làm tròn ra 4)',
      l4.status === 200 && l4.order?.total === 45122 && thd4 === 61180 && await diemCua(l4) === 6, `${moTa(l4)} · ${l4.order?.total} · ${thd4} · ${await diemCua(l4)}`);
    const l6 = await goi('POST', '/pos/orders', { customer_name: 'L6', customer_phone: sdtMoi(), items: [mon(A, 1, [[T, 1]])], payment_method: 'cash', cash_amount: 35000 });
    k('L6 topping T ×2,5 của ly A ×1: 30.000 + 5.000 × 2,5 = 42.500 → 4 điểm; dòng [1, 2.5]', l6.status === 200 && l6.order?.total === 35000 && await diemCua(l6) === 4
      && J(await hsDong(l6)) === '[1,2.5]', `${moTa(l6)} · ${await diemCua(l6)} · ${J(await hsDong(l6))}`);
    const kv = await khach();
    let maV = null;
    const txv = await db.beginTransaction();
    try {
      maV = (await vc.phatVoucher(txv, { ten: 'V DHS3 5k', kieu: 'tien', gia_tri: 5000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', ap_dung_ids: null,
        han_ngay: 30, chinh_chu: 0, id: null }, kv.sdt, 'tay', {})).code;
      await txv.commit();
    } catch (e) { await txv.rollback(); }
    const pv = await taoPhien({ customer_phone: kv.sdt, customer_name: 'L4b', items: [mon(F), mon(G), mon(A)], vouchers: [maV] });
    const cv = await chotPhien(pv, 46000);
    const ov = cv.body?.order ? await mot('SELECT total, lam_tron, tien_hang_diem FROM pos_orders WHERE id = ?', [cv.body.order.id]) : null;
    k('L4b cùng giỏ + voucher tiền 5.000 + làm tròn tiền mặt (phiên quầy, khách có SĐT) → 45.122, có làm tròn, tiền hàng tính điểm 61.180 → 6 điểm',
      !!maV && cv.status === 200 && ov?.total === 45122 && Number(ov?.lam_tron) !== 0 && ov?.tien_hang_diem === 61180 && await diemDon(cv.body?.order?.id) === 6,
      J([maV, cv.status ?? cv.loi, ov, await diemDon(cv.body?.order?.id)]));
    const goiP = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('DHS3P', 'Gói P DIEM-HESO-3', 100000, 'ly', 10, 1)")).lastInsertRowid);
    await db.run("INSERT INTO pos_product_groups (id, code, name, created_at) VALUES (773, 'DHS3NHOM', 'Nhóm thử DIEM-HESO-3', ?)", [getNow()]);
    await db.run('INSERT INTO pos_product_group_members (group_id, sx_product_type, sx_product_id, created_at) VALUES (773, ?, ?, ?)', [B.sx_product_type, B.sx_product_id, getNow()]);
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active, discount_scope, applicable_group_id)
      VALUES ('DHS3MON5K', 'fixed', 5000, 0, 0, 1, 'item', 773)`);
    const thdCua = (r) => so('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [r?.order?.id ?? -1]);
    const g6 = await ban([B], { customer_phone: sdtMoi(), package_buy: { package_id: goiP }, discount_code: 'DHS3MON5K', cash_amount: 120000 });
    k('L6g nhánh gói: gói 100.000 (đủ giá, ×1) + B ×1,5 25.000 giảm món 5.000 → 100.000 + 20.000 × 1,5 = 130.000 → 13 điểm', g6.status === 200
      && g6.order?.total === 120000 && await thdCua(g6) === 130000 && await diemCua(g6) === 13, `${moTa(g6)} · ${g6.order?.total} · ${await thdCua(g6)} · ${await diemCua(g6)}`);
    const g6b = await ban([F], { customer_phone: sdtMoi(), package_buy: { package_id: goiP }, cash_amount: 112345 });
    k('L6g2 gói + F ×1,5 12.345 → 100.000 + 18.517,5 = 118.517 (làm tròn xuống MỘT lần) → 11 điểm', g6b.status === 200 && g6b.order?.total === 112345
      && await thdCua(g6b) === 118517 && await diemCua(g6b) === 11, `${moTa(g6b)} · ${g6b.order?.total} · ${await thdCua(g6b)} · ${await diemCua(g6b)}`);
    const dl6 = (await taoDot(thanDiem([A], 3, { ten: 'Đợt L6b' }))).dot;
    l6b = await goi('POST', '/pos/orders', { customer_name: 'L6b', customer_phone: sdtMoi(), payment_method: 'cash', cash_amount: 100000,
      package_buy: { package_id: goiP }, items: [{ ...mon(A), from_package: true }] });
    await suaDot(dl6?.id ?? -1, thanDiem([A], 3, { ten: 'Đợt L6b', bat: false }));
    k('L6b món A trong đợt ×3 lấy NGAY từ gói vừa mua (dòng 0đ, vẫn ghi ×3) → đơn 100.000 hợp lệ, không thêm điểm: tiền hàng 100.000 → 10 điểm', !!dl6
      && l6b.status === 200 && l6b.order?.total === 100000 && (await hsDong(l6b)).includes(3) && await thdCua(l6b) === 100000 && await diemCua(l6b) === 10,
      `${moTa(l6b)} · ${l6b.order?.total} · ${J(await hsDong(l6b))} · ${await thdCua(l6b)} · ${await diemCua(l6b)}`);
    const l = await lechI8();
    k('P7 I8 (trọng tài, cũng là phép Đối soát) trên toàn kho sau mọi ca: 0 lệch', l.length === 0, J(l.slice(0, 4)));
    const dongF = await mot('SELECT id FROM pos_order_items WHERE order_id = ? AND product_id = ?', [l3.order?.id ?? -1, F.id]);
    const thuGhi = async (v) => { await db.run('UPDATE pos_order_items SET tich_diem = ? WHERE id = ?', [v, dongF?.id]); return lechI8(); };
    const la = [];
    for (const v of [2.3, 0.5, 10.5, 11]) la.push([v, await thuGhi(v)]);
    const hop = [await thuGhi(10), await thuGhi(1.5)];
    k('P7b ghi tay dòng F thành 2,3 / 0,5 / 10,5 / 11 → I8 báo đúng đơn L3 "hệ số điểm ngoài"; 10 / 1,5 → không báo', !!dongF
      && la.every(([, x]) => x.length === 1 && x[0].includes(l3.order?.code) && /hệ số điểm ngoài/.test(x[0])) && hop.every((x) => x.length === 0), J([la, hop]));
    const tranI8 = Number((doc('cong_cu', 'gia_lap', 'bat_bien.js').match(/const HE_SO_DIEM_TRAN = (\d+);/) || [])[1]);
    k('P7c trần hệ số của trọng tài I8 (chép riêng) = trần máy chủ = 10', tranI8 === diemThat.HE_SO_DIEM_TOI_DA && tranI8 === 10, J([tranI8, diemThat.HE_SO_DIEM_TOI_DA]));
    const kb = doc('cong_cu', 'gia_lap', 'kich_ban.js');
    k('P7d giả lập có kịch bản DIEM-HESO-3 (món bậc nửa + đợt nhân điểm) để I8 chạy qua', /DIEM-HESO-3/.test(kb) && /he_so_diem:\s*1\.5/.test(kb), '');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Bill in nhãn ×k cạnh tên món (5B): máy chủ gắn he_so_diem vào dòng; tờ nối chữ "×1,5" sửa / ẩn được');
  await chay('B', async () => {
    const b1 = await ban([A, B, C], { customer_phone: sdtMoi() });
    const hd = await hoaDon(b1.order);
    const hs = (hd?.mon || []).map((m) => ('he_so_diem' in m ? m.he_so_diem : '-'));
    const hd2 = await hoaDon(d2?.order);
    k('B1 hoá đơn: A ×1 → không khoá · B ×1,5 → he_so_diem 1.5 · C tắt điểm → không khoá · đơn A trong đợt ×3 → 3', J(hs) === '["-",1.5,"-"]'
      && hd2?.mon?.[0]?.he_so_diem === 3, J([hs, hd2?.mon?.[0]?.he_so_diem]));
    const bf = await trongFlash(B, () => ban([B], { customer_phone: sdtMoi(), cash_amount: 20000 }));
    const hdf = await hoaDon(bf.order);
    await datCaiDat('loyalty_enabled', 'false');
    const hdt = await hoaDon(b1.order);
    await datCaiDat('loyalty_enabled', 'true');
    k('B1b đơn Giờ vàng (B ×1,5) → không khoá · tích điểm đang tắt → không khoá', bf.status === 200 && !!hdf && !('he_so_diem' in (hdf.mon?.[0] || { he_so_diem: 1 }))
      && !!hdt && !('he_so_diem' in (hdt.mon?.[1] || { he_so_diem: 1 })), J([moTa(bf), hdf?.mon?.[0], hdt?.mon?.[1]]));
    await datCaiDat('loyalty_enabled', '1');
    const hd1 = await hoaDon(b1.order);
    await datCaiDat('loyalty_enabled', 'true');
    k('B1c công tắc lưu "1" (lúc bán docCauHinhDiem KHÔNG cộng điểm) → bill cũng không khoá — cùng luật đọc với lúc bán', !!hd1
      && !('he_so_diem' in (hd1.mon?.[1] || { he_so_diem: 1 })), J(hd1?.mon?.[1]));
    await datCaiDat('loyalty_earn_per_amount', '0');
    const hd0 = await hoaDon(b1.order);
    const kb0 = await khach();   // B1e (soát 3): cùng cài 0 — chỗ gọi tienMoiDiem LÚC BÁN (orders.js docCauHinhDiem)
    const tt0 = await goi('POST', '/pos/orders/tinh-thu', { items: [mon(B)], customer_phone: kb0.sdt });
    const b0 = await ban([B], { customer_phone: kb0.sdt });
    await datCaiDat('loyalty_earn_per_amount', '10000');
    k('B1d "bao nhiêu tiền = 1 điểm" cài 0 (lúc bán docCauHinhDiem KHÔNG cộng điểm) → bill không khoá — cùng hàm tienMoiDiem', !!hd0
      && !('he_so_diem' in (hd0.mon?.[1] || { he_so_diem: 1 })), J(hd0?.mon?.[1]));
    k('B1e cùng cài 0, lúc bán (docCauHinhDiem gọi tienMoiDiem): tính thử quầy B ×1,5 có SĐT → diem_du_kien 0 · bán thật → đơn tạo được, 0 điểm',
      tt0.status === 200 && tt0.diem_du_kien === 0 && b0.status === 200 && await diemCua(b0) === 0, J([moTa(tt0), tt0.diem_du_kien, moTa(b0), await diemCua(b0)]));
    const b4 = await ban([B]);
    const hd4 = await hoaDon(b4.order);
    k('B4 đơn KHÔNG SĐT (điểm nhận sau qua mã bill) vẫn in he_so_diem 1.5 cho B', b4.status === 200 && hd4?.mon?.[0]?.he_so_diem === 1.5, J([moTa(b4), hd4?.mon?.[0]]));
    const hd5 = await hoaDon(l6b?.order);
    const dongA5 = (hd5?.mon || []).find((m) => m.gia_goc === 0);
    k('B5 dòng A lấy từ gói (0đ, ghi ×3 vì đợt) → không khoá he_so_diem (dòng không sinh điểm)', !!dongA5 && !('he_so_diem' in dongA5), J(hd5?.mon));
    const P = await nap('client', 'src', 'utils', 'hoaDon.js');
    const to = (cd, lien) => (P.dungHoaDon && hd ? P.dungHoaDon(hd, cd, { lien }) : { mon: [] });
    const ten = (cd, lien = 'khach') => to(cd, lien).mon.map((m) => m.ten);
    const tenB = hd?.mon?.[1]?.ten, tenA = hd?.mon?.[0]?.ten;
    k('B2 tờ in: dòng B "<tên> ×1,5" ở CẢ hai liên; dòng A, C giữ tên', ten({})[1] === `${tenB} ×1,5` && ten({}, 'luu')[1] === `${tenB} ×1,5` && ten({})[0] === tenA
      && ten({})[2] === hd?.mon?.[2]?.ten, J([ten({}), ten({}, 'luu')]));
    k('B2b ẩn dòng "Nhãn nhân điểm" → không nhãn · sửa chữ "nhân {he_so} điểm" → "<tên> nhân 1,5 điểm"', ten({ invoice_an_nhan_he_so: 'true' })[1] === tenB
      && ten({ invoice_chu_nhan_he_so: 'nhân {he_so} điểm' })[1] === `${tenB} nhân 1,5 điểm`, J([ten({ invoice_an_nhan_he_so: 'true' })[1], ten({ invoice_chu_nhan_he_so: 'nhân {he_so} điểm' })[1]]));
    const nhom = (P.NHOM_CHU || []).find(([t]) => t === 'Điểm thưởng')?.[1] || [];
    k('B3 nhóm "Điểm thưởng" có dòng sửa được ["nhan_he_so", "Nhãn nhân điểm cạnh tên món"], mặc định "×{he_so}"', nhom.some(([kh, n]) => kh === 'nhan_he_so'
      && n === 'Nhãn nhân điểm cạnh tên món') && P.CHU_MAC_DINH?.nhan_he_so === '×{he_so}', J(nhom.map((x) => x[0])));
    const quen = (P.MAU_XEM_TRUOC || []).find((x) => x.khoa === 'quen');
    const tq = quen && P.dungHoaDon ? P.dungHoaDon(quen.hd, {}, { lien: 'khach' }).mon.map((m) => m.ten) : [];
    if (b1.order) await soIn.ghiLogHoaDon({ order_id: b1.order.id, order_code: b1.order.code, invoice_number: '99001/2026', printed_by_name: 'thu' });
    const hdl = await hoaDon(b1.order);
    const tl = P.dungHoaDon && hdl ? P.dungHoaDon(hdl, {}, { lien: 'khach', inLai: true }) : { mon: [] };
    k('P6 in lại (đã in 1 lần): tờ có "IN LẠI · LẦN 2" và dòng B vẫn "<tên> ×1,5" (máy chủ trả lại he_so_diem từ dòng đơn)', hdl?.so_lan_in === 1
      && tl.in_lai === 'IN LẠI · LẦN 2' && tl.mon[1]?.ten === `${tenB} ×1,5`, J([hdl?.so_lan_in, tl.in_lai, tl.mon.map((m) => m.ten)]));
    k('B3b mẫu xem trước "Khách quen" có một dòng ×1,5 · InvoicePreview vẽ tên dòng từ m.ten', tq.some((t) => / ×1,5$/.test(t))
      && /\{m\.ten\}/.test(doc('client', 'src', 'components', 'InvoicePreview.jsx')), J(tq));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K · D14 · D15 · C] Màn: Kho dòng tính sẵn + ô ×1 … ×10 bước 0,5 · Đợt: + Tất cả món, hai nút · bỏ dòng trị liệu ×2');
  await chay('man', async () => {
    const ch = await nap('client', 'src', 'pages', 'Kho', 'chung.js');
    const t = ch.dongTinhDiem || (() => 'thiếu');
    k('K1 dòng tính sẵn: 45.000 × 2 ÷ 10.000 → "1 ly 45.000đ × 2 ÷ 10.000đ = 9 điểm" · × 1,5 → "= 6 điểm" (6,75 làm tròn xuống) · thiếu giá / thiếu cài đặt → ""',
      t(45000, 2, 10000, 'ly') === '1 ly 45.000đ × 2 ÷ 10.000đ = 9 điểm' && t(45000, 1.5, 10000, 'ly') === '1 ly 45.000đ × 1,5 ÷ 10.000đ = 6 điểm'
      && t('', 2, 10000, 'ly') === '' && t(45000, 2, null, 'ly') === '' && t(45000, 2, 0, 'ly') === '', J([t(45000, 2, 10000, 'ly'), t(45000, 1.5, 10000, 'ly'), t('', 2, 10000)]));
    const tron = t(19999, 1, 10000, 'ly');
    k('K1b ngay dưới / ngay trên: 19.999 × 1 → 1 điểm · 20.000 × 1 → 2 điểm', tron === '1 ly 19.999đ × 1 ÷ 10.000đ = 1 điểm'
      && t(20000, 1, 10000, 'ly') === '1 ly 20.000đ × 1 ÷ 10.000đ = 2 điểm', J([tron, t(20000, 1, 10000, 'ly')]));
    const buoc = Array.from({ length: 19 }, (_, i) => 1 + i / 2);
    const spx = doc('client', 'src', 'pages', 'Kho', 'SanPham.jsx');
    k('K2 ô chọn Kho: ×1, ×1,5 … ×10 (19 mức, cùng trần máy chủ) · màn vẽ dòng tính sẵn từ tien_moi_diem', J(ch.HE_SO_DIEM) === J(buoc)
      && /dongTinhDiem\(/.test(spx) && /tien_moi_diem/.test(spx), J(ch.HE_SO_DIEM));
    const ds1 = await goi('GET', '/pos/kho/san-pham');
    await datCaiDat('loyalty_enabled', 'false');
    const ds2 = await goi('GET', '/pos/kho/san-pham');
    await datCaiDat('loyalty_enabled', 'true');
    k('K0b quán TẮT tích điểm → tien_moi_diem null (màn không hiện dòng tính sẵn); bật → 10.000', ds1.tien_moi_diem === 10000 && ds2.status === 200
      && ds2.tien_moi_diem === null, J([ds1.tien_moi_diem, moTa(ds2), ds2.tien_moi_diem]));
    const spCua = (p) => (ds1.san_pham || []).find((x) => x.id === p.id);
    k('K0c /kho/san-pham mang tich_diem của món: C (tắt điểm) 0 · B có khoá, khác 0', !!spCua(C) && 'tich_diem' in spCua(C) && Number(spCua(C).tich_diem) === 0
      && !!spCua(B) && 'tich_diem' in spCua(B) && Number(spCua(B).tich_diem) !== 0, J([spCua(C)?.tich_diem, spCua(B)?.tich_diem]));
    k('K2b màn SanPham.jsx chỉ vẽ dòng tính sẵn khi món bật điểm (sp.tich_diem NULL hoặc khác 0 — như batDiem)',
      /\(sp\?\.tich_diem == null \|\| Number\(sp\.tich_diem\) !== 0\) && dongTinhDiem\(/.test(spx), '');
    const dg = await nap('client', 'src', 'pages', 'CaiDat', 'dotGiamTinh.js');
    const tc = dg.tatCaMon ? dg.tatCaMon({ mon: [{ product_id: 2, pt: 0 }] }, [{ product_id: 1, ten: 'a' }, { product_id: 2, ten: 'b' }, { product_id: 3, ten: 'c' }]) : null;
    k('D14 "+ Tất cả món": thêm mọi món đang bán CHƯA có, giữ món đã có, không lặp → [2, 1, 3]', J((tc || []).map((m) => m.product_id)) === '[2,1,3]', J(tc));
    const th = dg.thanDot ? [dg.thanDot({ ten: 'x', tu_ngay: '2026-12-20', den_ngay: '2026-12-21', kenh: 'ca_hai', bat: true, he_so_diem: 3,
      mon: [{ product_id: 1, pt: 0, cong_hang: true }] }), dg.thanDot({ ten: 'y', tu_ngay: '2026-12-20', den_ngay: '2026-12-21', kenh: 'ca_hai', bat: true, he_so_diem: null,
      mon: [{ product_id: 1, pt: '20', cong_hang: true }] })] : [];
    k('D14b thân gửi: đợt nhân điểm → he_so_diem 3 + món chỉ product_id · đợt giảm → như cũ (không khoá he_so_diem)',
      J(th[0]) === J({ ten: 'x', tu_ngay: '2026-12-20', den_ngay: '2026-12-21', kenh: 'ca_hai', bat: true, he_so_diem: 3, mon: [{ product_id: 1 }] })
      && J(th[1]) === J({ ten: 'y', tu_ngay: '2026-12-20', den_ngay: '2026-12-21', kenh: 'ca_hai', bat: true, mon: [{ product_id: 1, pt: 20, cong_hang: true }] }), J(th));
    const dmd = dg.dotMoi ? dg.dotMoi('2026-12-20', 2) : {};
    const jsx = doc('client', 'src', 'pages', 'CaiDat', 'DotGiam.jsx');
    k('D15 màn Đợt: hai nút "+ Đợt giảm giá" / "+ Đợt nhân điểm" (nút sau chỉ chủ quán), nhãn "Giảm giá" / "Nhân điểm", nút "+ Tất cả món"; dotMoi(ngày, 2) → he_so_diem 2',
      /\+ Đợt giảm giá/.test(jsx) && /laChu && <button[^>]*>[^<]*(<[^>]+>[^<]*)*\+ Đợt nhân điểm/.test(jsx) && /'Nhân điểm'/.test(jsx) && /'Giảm giá'/.test(jsx)
      && /\+ Tất cả món/.test(jsx) && /tatCaMon\(/.test(jsx) && dmd.he_so_diem === 2 && dg.dotMoi('2026-12-20').he_so_diem === null, J(dmd));
    k('D15b tiêu đề cảnh báo trùng: trùng đợt nhân điểm → "hệ số ×k lớn hơn", trùng đợt giảm → "% cao hơn"',
      /canhBao\.some\(\(c\) => c\.he_so != null\) \? 'hệ số ×k lớn hơn' : '% cao hơn'/.test(jsx), '');
    const st = doc('client', 'src', 'pages', 'Settings.jsx'), dbs = doc('server', 'database.js');
    k('C1 Cài đặt › Điểm & quà không còn dòng mờ "Món trị liệu nhân đôi"; database.js không còn chữ therapy_multiplier', st.length > 0 && !/Món trị liệu nhân đôi/.test(st)
      && dbs.length > 0 && !/therapy_multiplier/.test(dbs), '');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[O3] Sao lưu toàn bộ mang hệ số dòng 1,5 và k của đợt');
  await chay('O3', async () => {
    const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
    imLang();
    const sl = await fetch(goc + '/pos/backup/export-all', { headers: { Authorization: 'Bearer ' + THE_CHU } }).finally(noiLai);
    const wb = sl.status === 200 ? XLSX.read(Buffer.from(await sl.arrayBuffer()), { type: 'buffer' }) : null;
    const trang = (ten) => (wb?.Sheets[ten] ? XLSX.utils.sheet_to_json(wb.Sheets[ten]) : []);
    const idF = (await mot('SELECT id FROM pos_order_items WHERE order_id = ? AND product_id = ?', [l3?.order?.id ?? -1, F.id]))?.id;
    k('O3 "Sao lưu toàn bộ": trang Chi tiết đơn có dòng F hệ số 1.5 · trang Đợt giảm giá có đợt S he_so_diem 3', trang('Chi tiết đơn').some((d) => Number(d.id) === Number(idF)
      && Number(d.tich_diem) === 1.5) && trang('Đợt giảm giá').some((d) => Number(d.id) === dotS?.id && Number(d.he_so_diem) === 3), `HTTP ${sl.status}`);
    // O3b: chiều KHÔI PHỤC — trang đợt khôi phục được vào máy đang bán (trang Chi tiết đơn là sổ tiền: chỉ máy trống + PIN — CHƯA KIỂM ở bài này)
    const wb2 = XLSX.utils.book_new();
    for (const t of ['Đợt giảm giá', 'Món của đợt giảm giá', '_Metadata']) if (wb?.Sheets[t]) XLSX.utils.book_append_sheet(wb2, wb.Sheets[t], t);
    const idGiam = (await mot('SELECT id FROM pos_dot_giam WHERE he_so_diem IS NULL ORDER BY id LIMIT 1'))?.id;
    const soTruoc = await soDot();
    await db.run('UPDATE pos_dot_giam SET he_so_diem = 7 WHERE id = ?', [dotS?.id ?? -1]);   // đổi SAU khi sao lưu — khôi phục phải đưa về ×3
    const fd = new FormData();
    fd.append('file', new Blob([XLSX.write(wb2, { type: 'buffer', bookType: 'xlsx' })]), 'dot.xlsx');
    imLang();
    const kp = await fetch(goc + '/pos/backup/restore', { method: 'POST', headers: { Authorization: 'Bearer ' + THE_CHU }, body: fd })
      .then(async (r) => ({ status: r.status, ...(await r.json().catch(() => ({}))) })).finally(noiLai);
    const sS = await mot('SELECT he_so_diem FROM pos_dot_giam WHERE id = ?', [dotS?.id ?? -1]), sG = await mot('SELECT he_so_diem FROM pos_dot_giam WHERE id = ?', [idGiam ?? -1]);
    k('O3b khôi phục trang "Đợt giảm giá" + "Món của đợt" từ tệp sao lưu → đợt S về ×3 (sau sao lưu đã đổi thành ×7), đợt giảm vẫn null, đủ số đợt',
      kp.status === 200 && Number(sS?.he_so_diem) === 3 && !!idGiam && sG?.he_so_diem === null && await soDot() === soTruoc, J([moTa(kp), sS, sG, soTruoc]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T11 · T21b] Khách đã tiêu điểm rồi hoàn / đền · lỗi giữa ghi đơn và cộng điểm — chạy SAU P7 (dữ liệu giả ở đây làm trọng tài I8 báo lệch đúng)');
  await chay('T11', async () => {
    const tieu = (sdt, n) => db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
      VALUES (?, 'redeem', ?, NULL, NULL, 'Đổi quà thử DIEM-HESO-3', 'thu', ?)`, [sdt, -n, getNow()]);
    const soDu = (sdt) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
    const k4b = await khach(), p4b = await ban([A, B], { customer_phone: k4b.sdt });
    await tieu(k4b.sdt, 5);
    const r4b = p4b.order ? await hoanVaoVi(p4b.order, 55000) : p4b;
    k('P4b · T11 khách tiêu 5 / 6 điểm rồi hoàn có duyệt ĐỦ 55.000 → chỉ trừ 1 (số đang có): số dư về 0, không âm; đơn còn 5', r4b.status === 200
      && await soDu(k4b.sdt) === 0 && await diemCua(p4b) === 5, `${moTa(r4b)} · ${await soDu(k4b.sdt)} · ${await diemCua(p4b)}`);
    const k4c = await khach(), p4c = await ban([A, B], { customer_phone: k4c.sdt });
    await tieu(k4c.sdt, 5);
    const r4c = p4c.order ? await den(p4c.order, B, 25000) : p4c;
    k('P4c · T11 khách tiêu 5 / 6 điểm rồi đền đủ B ×1,5 25.000 → trừ đủ ceil(6 × 37.500 / 67.500) = 4: số dư 1 − 4 = −3 (luật cũ, được âm); đơn còn 2',
      r4c.status === 200 && await soDu(k4c.sdt) === -3 && await diemCua(p4c) === 2, `${moTa(r4c)} · ${await soDu(k4c.sdt)} · ${await diemCua(p4c)}`);
    await db.run("CREATE TRIGGER dhs3_loi_diem BEFORE INSERT ON pos_point_transactions BEGIN SELECT RAISE(ABORT, 'loi ghi diem gia'); END");
    const t21 = await ban([B], { customer_phone: sdtMoi() });
    await db.run('DROP TRIGGER IF EXISTS dhs3_loi_diem');
    const st21 = t21.order ? await mot('SELECT status FROM pos_orders WHERE id = ?', [t21.order.id]) : null;
    k('T21b lỗi giả khi ghi điểm (trigger chặn pos_point_transactions) → đơn B ×1,5 vẫn hoàn tất, dòng [1.5], 0 điểm — lỗi điểm không kéo đơn (luật cũ)',
      t21.status === 200 && st21?.status === 'completed' && J(await hsDong(t21)) === '[1.5]' && await diemCua(t21) === 0, J([moTa(t21), st21, await hsDong(t21)]));
  });

  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  sv.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { datGio(null); noiLai(); console.log('SẬP:', e.stack || e.message); process.exit(2); });
