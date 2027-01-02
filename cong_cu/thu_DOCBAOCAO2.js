#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOC-BAO-CAO-2 — cửa đọc Chi Mai bản 2: /pha-che · /doanh-thu thêm phi_giao_that, phi_huy_giao, giam_san, tien_goi · /goi · /vi thêm vao_that, ra_that.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DOCBAOCAO2.js [--may-chu <thư mục server (bản sao đột biến)>] [--v1 <thư mục server bản cũ>]
 *  --v1: so TỪNG DÒNG bảy cửa v1 của bản cũ với bản đang thử trên CÙNG kho (K5) — chỉ khác đúng các trường mới.
 *  Khuôn thu_DONVI1a.js: database.js thật trên kho TẠM, giờ giả; hộ đổi theo lịch giờ: sáng hộ 1, chiều hộ 2. Đơn / huỷ / đền / hoàn / gift / kết thúc
 *  gói đi qua cửa thật; vài loại dữ liệu cũ gieo thẳng. Khoá, trần lượt, trang, 366 ngày, nhật ký của đủ chín cửa: cong_cu/thu_DOCBAOCAO1.js.
 *  Số mong đợi viết TAY (cách tính ghi cạnh ca) — không chép công thức máy chủ.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const doiSo = (ten) => { const i = process.argv.indexOf(ten); return i > 0 ? path.resolve(process.argv[i + 1]) : null; };
const MAY_CHU = doiSo('--may-chu') || path.join(GOC, 'server');
const V1 = doiSo('--v1');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_docbaocao2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const khoGia = { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO };
for (const m of [MAY_CHU, V1].filter(Boolean)) {
  const f = require.resolve(path.join(m, 'ketNoiKho.js'));
  require.cache[f] = { id: f, filename: f, loaded: true, exports: khoGia };
}
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_dbc2_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_dbc2_kh_' + ngauNhien();
const PIN = '2468';
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), crypto.randomBytes(64)]);

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 600) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x));
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };

const DateGoc = Date;
const datGio = (ngay, gio) => {
  const lech = DateGoc.parse(`${ngay}T${gio}+07:00`) - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const D = (n) => `2026-12-${String(n).padStart(2, '0')}`;   // ngày thử: 01…28 tháng 12
const TU = D(1), DEN = D(28);

async function main() {
  imLang();
  datGio('2026-11-30', '08:00:00');
  const nm = (m) => require(path.join(GOC, 'node_modules', m));
  const express = nm('express'), jwt = nm('jsonwebtoken'), bcrypt = nm('bcryptjs');
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const R = (...p) => require(path.join(MAY_CHU, ...p));
  const { getNow } = R('utils', 'helpers.js');
  const { donCu } = require('./gia_lap/donCu');
  const q = (sql, a = []) => db.query(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a);
  const ghi = async (sql, a = []) => Number((await db.run(sql, a)).lastInsertRowid);

  // ── dữ liệu nền ──
  const [A, B, L] = await q('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');   // A 30.000 · B 25.000 · L 10.300 (đơn lẻ tiền → phần lẻ vào ví)
  for (const [p, g] of [[A, 30000], [B, 25000], [L, 10300]]) {
    await db.run("UPDATE pos_products SET price = ?, is_special_group = 0, category = 'tra', la_topping = 0, topping_cho_mon = NULL, ton_gan_nhat = NULL WHERE id = ?", [g, p.id]);
  }
  await require('./gia_lap/monThu').dungMonThu(db);   // phiếu xuất pha chế THẬT ngày 30.11 (ca P7)
  await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Hộ hai thử', 1, '2026-11-30T08:00:00')");
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['ho_lich', J([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }])], ['ho_mac_dinh', '1']]) {
    await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [a, b]);
  }
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-11-30T08:00:00')", [bcrypt.hashSync(PIN, 4)]);

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'damages', 'packages', 'chuong-trinh', 'gift-card']) app.use('/api/pos/' + r, R('routes', r + '.js'));
  app.use('/api/pos/hoan', R('hoan', 'duong.js'));
  app.use('/api/pos/kenh', R('kenh', 'duong.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const doiSoat = R('utils', 'doiSoat.js'), giaoHang = R('utils', 'giaoHang.js'), xoaTK = R('utils', 'xoaTaiKhoan.js');
  const { DOC } = R('chimai', 'duLieu.js'), T = R('chimai', 'tinh.js');
  noiLai();
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const the = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '90d' });
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const goi = async (method, url, body, tho = null) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: tho || (body ? JSON.stringify(body) : undefined),
        headers: { 'Content-Type': tho ? 'image/png' : 'application/json', Authorization: 'Bearer ' + the } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  /** Lệnh gieo phải thành công — không thì dừng mục (số sau đó vô nghĩa). */
  const phai = async (ten, p) => { const r = await p; if (r?.status !== 200) throw new Error(`${ten}: ${moTa(r)}`); return r; };
  const cu = async (ten, than) => {   // đơn trừ ví / gói / CK — quầy hôm nay chặn đường thẳng, dựng bằng thân tạo đơn thật (gia_lap/donCu)
    imLang();
    try {
      const r = await donCu(MAY_CHU, { customer_name: 'Khách Bí Mật', items: [], payment_method: 'cash', ...than }, { username: 'admin', display_name: 'Chủ', role: 'owner', id: chu.id });
      if (r.status !== 200) throw new Error(`${ten}: ${moTa({ ...r.body, status: r.status })}`);
      return r.body.order;
    } finally { noiLai(); }
  };
  const mon = (p, sl = 1, them = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...them });
  const ban = async (ten, than) => {   // đơn tiền mặt thường: tính thử rồi trả đúng tổng máy chủ báo
    const t = await phai(ten + ' tính thử', goi('POST', '/orders/tinh-thu', { items: [], ...than }));
    return (await phai(ten, goi('POST', '/orders', { customer_name: 'Khách Bí Mật', items: [], payment_method: 'cash', ...than, cash_amount: t.total }))).order;
  };
  let soSdt = 0;
  const SDT = [];
  const khach = async () => {
    const s = '0937' + String(810000 + (++soSdt));
    SDT.push(s);
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [s, 'Khách Bí Mật ' + s, getNow()]);
    return s;
  };
  const huy = (o) => goi('PUT', `/orders/${o.id}/cancel`, { ly_do_ma: 'khach_doi_y', pin: PIN });   // DONVI-1b: đơn của hộ khác hộ đang bán cần PIN
  const maGui = () => 'dbc2-' + ngauNhien().slice(0, 16);
  const doan = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten} — chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } };
  // đơn gieo thẳng (dữ liệu cũ / hình quầy hôm nay không tạo): dòng [[product_id, sl, giá]]
  let soDon = 0;
  const donTho = async (luc, ho, dong, t = {}) => {
    const tong = dong.reduce((s, d) => s + d[1] * d[2], 0), giam = t.giam || 0, ship = t.ship || 0;
    const id = await ghi(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total, shipping_fee, payment_method, cash_amount, status, payment_status,
      created_at, ho_id, customer_package_id, huy_ly_do_ma) VALUES (?, ?, 'Khách Bí Mật', ?, ?, ?, ?, 'cash', ?, ?, 'paid', ?, ?, ?, ?)`,
    [`DBC2-${++soDon}`, t.sdt || null, tong, giam, tong - giam + ship, ship, tong - giam + ship, t.status || 'completed', luc, ho, t.goi || null, t.lyDo || null]);
    for (const [p, sl, gia] of dong) {
      await db.run('INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)', [id, p, 'Món thử', sl, gia, sl * gia]);
    }
    for (const [cot, gt] of Object.entries(t.cot || {})) await db.run(`UPDATE pos_orders SET ${cot} = ? WHERE id = ?`, [gt, id]);
    return id;
  };
  const viTho = (sdt, loai, tien, luc, o = {}) => db.run(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, thuong, qua, order_id, payment_method, ho_id, created_at)
    VALUES (?, 'Khách Bí Mật', ?, ?, ?, ?, ?, ?, ?, ?)`, [sdt, loai, tien, o.thuong ?? 0, o.qua ?? 0, o.don ?? null, o.cach ?? null, o.ho ?? null, luc]);

  // ═══════════════════════════════ GIEO ═══════════════════════════════
  const id = {};
  await doan('gieo ví', async () => {
    const G1 = await ghi(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
      VALUES ('Nạp 100k', 100000, 110000, 1, 0, '2026-11-30T08:00:00', '2026-11-30T08:00:00', 'thu')`);
    const [k1, k2, k3, k9, k10, k11] = [await khach(), await khach(), await khach(), await khach(), await khach(), await khach()];
    // H1 — nạp hộ 1 (trả 100.000, vào ví 110.000), tiêu hộ 2: 60.000 + 30.000, huỷ đơn 30.000 hôm sau
    datGio(D(1), '09:00:00');
    await phai('nạp', goi('POST', '/orders', { customer_name: 'K', items: [], payment_method: 'cash', customer_phone: k1, goi_nap_id: G1, cash_amount: 100000 }));
    datGio(D(1), '14:00:00');
    await cu('tiêu 60.000', { customer_phone: k1, items: [mon(A, 2)], payment_method: 'balance', balance_amount: 60000 });
    datGio(D(1), '15:00:00');
    const o2 = await cu('tiêu 30.000', { customer_phone: k1, items: [mon(A)], payment_method: 'balance', balance_amount: 30000 });
    datGio(D(2), '10:00:00');
    id.huyKhongPin = await goi('PUT', `/orders/${o2.id}/cancel`, { ly_do_ma: 'khach_doi_y' });   // đơn hộ 2, đang bán hộ 1
    if (id.huyKhongPin.status !== 200) await phai('huỷ đơn ví', huy(o2));
    // H2 — gift card bán hộ 1 (95.000 → 100.000), nhập, tiêu 25.000 ở hộ 2; thẻ thứ hai 100.000 bán hộ 1 CHƯA nhập
    datGio(D(3), '09:00:00');
    await phai('trần thẻ KM', goi('PUT', '/gift-card/cai-dat', { pin: PIN, han_thang: 12, km_toi_da_thang: 10 }));
    const m1 = (await phai('mệnh giá', goi('POST', '/gift-card/menh-gia', { pin: PIN, thu_tu: 0, ten: 'KM', khach_tra: 95000, vao_tk: 100000 }))).data.id;
    const m2 = (await phai('mệnh giá', goi('POST', '/gift-card/menh-gia', { pin: PIN, thu_tu: 1, ten: 'Thường', khach_tra: 100000, vao_tk: 100000 }))).data.id;
    const banGift = async (mg, tien) => (await phai('bán gift', goi('POST', '/orders', { customer_name: 'K', items: [], payment_method: 'cash', customer_phone: k2,
      gift_card: { menh_gia_id: mg, so_luong: 1 }, cash_amount: tien }))).order;
    const g1 = await banGift(m1, 95000);
    await banGift(m2, 100000);
    datGio(D(3), '15:00:00');
    const ma = (await mot('SELECT ma FROM pos_gift_card WHERE order_id = ?', [g1.id])).ma;
    await phai('nhập gift', goi('POST', '/gift-card/nhap', { ma, phone: k2 }));
    datGio(D(4), '15:00:00');
    await cu('tiêu gift', { customer_phone: k2, items: [mon(B)], payment_method: 'balance', balance_amount: 25000 });
    // H3 — đền 20.000 ở hộ 2 rồi tiêu 20.000 (+ 5.000 tiền mặt) ở hộ 2
    datGio(D(5), '15:00:00');
    const o3 = await ban('đơn được đền', { customer_phone: k3, items: [mon(A, 2)] });
    datGio(D(5), '16:00:00');
    const ma3 = (await mot('SELECT product_code FROM pos_order_items WHERE order_id = ?', [o3.id])).product_code;
    await phai('đền', goi('POST', '/damages', { order_id: o3.id, product_code: ma3, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000 }));
    datGio(D(5), '17:00:00');
    await cu('tiêu tiền đền', { customer_phone: k3, items: [mon(B)], payment_method: 'mixed', balance_amount: 20000, cash_amount: 5000 });
    // phần lẻ 700 vào ví (hộ 1), hôm sau đánh dấu đơn thử → thu hồi −700
    datGio(D(16), '09:00:00');
    const o9 = await ban('đơn lẻ tiền', { customer_phone: k9, items: [mon(L)] });
    datGio(D(17), '10:00:00');
    await phai('đơn thử', goi('PUT', `/orders/${o9.id}/don-thu`, { pin: PIN }));
    // hoàn có duyệt vào tài khoản 10.000 (tiền mặt → ví) · huỷ đơn trả tiền mặt · huỷ đơn chuyển khoản, đều của hộ 2, ghi lúc hộ 1 đang mở
    datGio(D(18), '15:00:00');
    const oa = await ban('đơn hoàn vào ví', { customer_phone: k10, items: [mon(A)] });
    const ob = await ban('đơn huỷ tiền mặt', { customer_phone: k10, items: [mon(B)] });
    const oc = await cu('đơn huỷ CK', { customer_phone: k11, items: [mon(A)], payment_method: 'transfer', transfer_amount: 30000 });
    datGio(D(19), '09:00:00');
    await phai('hoàn vào ví', goi('POST', '/hoan', { order_id: oa.id, so_tien: 10000, cach: 'vao_vi', ly_do: 'Khách trả lại', ma_gui: maGui(), pin: PIN }));
    await phai('huỷ TM', huy(ob));
    await phai('huỷ CK', huy(oc));
    // gieo thẳng ngày 20: ví người thân (thưởng + quà), tiền thừa nhận qua mã, các loại KHÔNG tính; ngày 21: hộ NULL
    const oT = await donTho(`${D(20)}T15:00:00`, 2, [[A.id, 2, 30000]], { sdt: k1 });
    await viTho('0937899999', 'purchase', -40000, `${D(20)}T15:00:00`, { don: oT, thuong: -4000, qua: -6000 });   // ví NGƯỜI THÂN: tiền thật 30.000
    await viTho(k9, 'tien_thua', 800, `${D(20)}T16:00:00`, { don: oT });
    await viTho(k9, 'adjust', 7000, `${D(20)}T09:00:00`);
    await viTho(k9, 'adjust', -2200, `${D(20)}T09:05:00`, { thuong: -200 });   // giảm tay trên ví có thưởng: tiền thật −2.000
    await viTho(k9, 'purchase', -3300, `${D(20)}T09:10:00`, { thuong: -300 });   // tiền thật −3.000
    await viTho(k9, 'qua_chao_mung', 20000, `${D(20)}T09:20:00`, { qua: 20000 });
    await viTho(k9, 'qua_het_han', -20000, `${D(20)}T09:30:00`, { qua: -20000 });
    await viTho(k9, 'debt_payment', 9000, `${D(20)}T09:40:00`);
    await donTho(`${D(23)}T10:00:00`, 1, [[-3000001, 1, 50000]], { status: 'cancelled' });   // đơn bán gift card đã HUỶ: tiền đã trả lại
    await donTho(`${D(22)}T09:00:00`, 1, [[-3000001, 1, 50000]], { cot: { payment_method: 'mixed', cash_amount: 20000, transfer_amount: 30000 } });   // gift trả nửa tiền mặt nửa chuyển khoản, chưa nhập
    const oN = await donTho(`${D(21)}T10:00:00`, null, [[A.id, 1, 30000]], { sdt: k1 });
    await viTho(k1, 'topup', 5000, `${D(21)}T10:00:00`, { don: oN });
    await donTho(`${D(26)}T09:00:00`, null, [[-3000001, 1, 40000]]);   // gift của đơn cũ chưa có hộ
    await donTho(`${D(27)}T15:00:00`, 2, [[-3000001, 1, 35000]]);   // gift bán ở hộ 2
    // ví có thưởng (trả 100.000 được 110.000) rồi khách xoá tài khoản: bỏ số dư 110.000, trong đó tiền thật 100.000
    datGio(D(27), '09:00:00');
    const k12 = await khach();
    await phai('nạp', goi('POST', '/orders', { customer_name: 'K', items: [], payment_method: 'cash', customer_phone: k12, goi_nap_id: G1, cash_amount: 100000 }));
    datGio(D(27), '09:30:00');
    imLang();
    await xoaTK.xoaTaiKhoan(await mot('SELECT * FROM pos_customers WHERE phone = ?', [k12]));
    noiLai();
  });

  await doan('gieo gói', async () => {
    const goiMoi = (code, gia, sl) => ghi("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES (?, ?, ?, 'ly', ?, 1)", [code, 'Gói ' + code, gia, sl]);
    const P7 = await goiMoi('DBC2G7', 100000, 7), P2 = await goiMoi('DBC2G2', 60000, 2);
    const mua = (sdt, layNgay = 0) => cu('mua gói', { customer_phone: sdt, package_buy: { package_id: P7 }, cash_amount: 100000, items: layNgay ? [mon(A, layNgay, { from_package: true })] : [] });
    const goiCua = async (o) => (await mot('SELECT id FROM pos_customer_packages WHERE order_id = ?', [o.id])).id;
    const lay = (sdt, cp, sl) => cu('lấy gói', { customer_phone: sdt, customer_package_id: cp, items: [mon(A, sl, { from_package: true })], cash_amount: 0 });
    const ketThuc = (cp, hoan) => phai('kết thúc gói', goi('PUT', `/packages/customer-packages/${cp}/cancel`, { reason: 'thử DOC-BAO-CAO-2', hoan, pin: PIN }));
    const [g1, g2, g3, g4, g5, g6] = [await khach(), await khach(), await khach(), await khach(), await khach(), await khach()];
    // H4 — mua hộ 1 lấy ngay 1; lấy 2 (hộ 2), hôm sau 1 (hộ 2); kết thúc CÓ hoàn 3 lượt còn
    datGio(D(6), '09:00:00');
    const c1 = await goiCua(await mua(g1, 1));
    const c2 = await goiCua(await mua(g2));   // lấy 1 (hộ 2) rồi khách xoá tài khoản
    const c3 = await goiCua(await mua(g3));   // kết thúc không hoàn
    const m4 = await mua(g4), c4 = await goiCua(m4);   // lấy 1 rồi HUỶ ĐƠN MUA
    datGio(D(6), '15:00:00');
    await lay(g1, c1, 2);
    await lay(g2, c2, 1);
    await lay(g4, c4, 1);
    datGio(D(7), '09:00:00');
    await phai('huỷ đơn mua gói', huy(m4));
    datGio(D(7), '15:00:00');
    await lay(g1, c1, 1);
    await phai('huỷ đơn lấy', huy(await lay(g1, c1, 1)));   // lấy rồi huỷ khi gói còn dùng: lượt về lại gói
    datGio(D(8), '09:00:00');
    id.hoanGoi = (await ketThuc(c1, true)).hoan;
    await ketThuc(c3, false);
    await phai('nạp tay', goi('POST', '/wallets/topup', { phone: g2, amount: 50000, payment_method: 'cash', ma_gui: maGui() }));
    datGio(D(8), '10:00:00');
    imLang();
    const xoa = await xoaTK.xoaTaiKhoan(await mot('SELECT * FROM pos_customers WHERE phone = ?', [g2]));
    noiLai();
    if ((await mot('SELECT status FROM pos_customer_packages WHERE id = ?', [c2])).status !== 'cancelled') throw new Error('xoá tài khoản: ' + J(xoa));
    // gói kết thúc rồi đơn lấy mới bị huỷ: gói không nhận lại lượt
    datGio(D(9), '09:00:00');
    const c5 = await goiCua(await mua(g5));
    datGio(D(9), '15:00:00');
    await lay(g5, c5, 2);
    const l5 = await lay(g5, c5, 1);
    datGio(D(10), '09:00:00');
    await ketThuc(c5, false);
    await phai('huỷ đơn lấy sau kết thúc', huy(l5));
    // đơn CŨ mua HAI gói hai lượt (120.000, giảm 19.999 chia về dòng gói) → tiền gói 100.001 = 50.000 + 50.001; mua hộ 2, lấy 2 (gói một) + 1 (gói hai) hộ 1
    const o6 = await donTho(`${D(11)}T15:00:00`, 2, [[-P2, 2, 60000]], { sdt: g6, giam: 19999 });
    const cp = (da) => ghi(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at)
      VALUES (?, ?, ?, 2, ?, ?, ?, ?)`, [g6, P2, o6, da, da === 2 ? 'completed' : 'active', `${D(11)}T15:00:00`, `${D(12)}T10:00:00`]);
    const c6a = await cp(2), c6b = await cp(1);
    await donTho(`${D(12)}T09:00:00`, 1, [[A.id, 1, 0]], { sdt: g6, goi: c6a });
    await donTho(`${D(12)}T09:30:00`, 1, [[A.id, 1, 0]], { sdt: g6, goi: c6a });
    await donTho(`${D(12)}T10:00:00`, 1, [[A.id, 1, 0]], { sdt: g6, goi: c6b });
    id.c6b = c6b;
    // gói kết thúc CÓ hoàn (6 lượt = 85.714) rồi đơn lấy một lượt mới bị huỷ — trong một ngày 24, hộ 1
    const g7 = await khach();
    datGio(D(24), '09:00:00');
    const c7 = await goiCua(await mua(g7));
    const l7 = await lay(g7, c7, 1);
    datGio(D(24), '10:00:00');
    await ketThuc(c7, true);
    await phai('huỷ đơn lấy sau kết thúc có hoàn', huy(l7));
    // MỘT đơn mua hai gói (60.000 mỗi gói): gói một kết thúc CÓ hoàn, nửa tiếng sau gói hai kết thúc KHÔNG hoàn — chỉ giờ ghi phân được hai loại
    const g8 = await khach();
    const o8 = await donTho(`${D(25)}T07:00:00`, 1, [[-P2, 2, 60000]], { sdt: g8 });
    const cp8 = () => ghi(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at)
      VALUES (?, ?, ?, 2, 0, 'active', ?, ?)`, [g8, P2, o8, `${D(25)}T07:00:00`, `${D(25)}T07:00:00`]);
    const c8a = await cp8(), c8b = await cp8();
    datGio(D(25), '08:00:00');
    await ketThuc(c8a, true);
    datGio(D(25), '08:30:00');
    await ketThuc(c8b, false);
    // đơn CŨ chưa có hộ: mua một gói hai lượt 60.000, lấy một lượt bằng đơn cũng chưa có hộ
    const cpMoi = (sdt, don, da, luc) => ghi(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at)
      VALUES (?, ?, ?, 2, ?, 'active', ?, ?)`, [sdt, P2, don, da, luc, luc]);
    const g9 = await khach(), g10 = await khach(), l26 = `${D(26)}T09:00:00`, l27 = `${D(27)}T15:00:00`;
    const c9 = await cpMoi(g9, await donTho(l26, null, [[-P2, 1, 60000]], { sdt: g9 }), 1, l26);
    await donTho(`${D(26)}T10:00:00`, null, [[A.id, 1, 0]], { sdt: g9, goi: c9 });
    // hai gói bán ở HỘ 2, kết thúc hôm sau lúc hộ 1 đang mở: một có hoàn, một không
    const o10 = await donTho(l27, 2, [[-P2, 2, 60000]], { sdt: g10 });
    const c10a = await cpMoi(g10, o10, 0, l27), c10b = await cpMoi(g10, o10, 0, l27);
    datGio(D(28), '09:00:00');
    await ketThuc(c10a, true);
    datGio(D(28), '09:30:00');
    await ketThuc(c10b, false);
  });

  await doan('gieo doanh thu', async () => {
    // ngày 13 hộ 1: đơn có mã 10 %, combo, chương trình, thẻ hạng, đơn sàn có giảm, đơn sàn có giảm bị huỷ, đơn hoàn hết, đơn cũ gói + món có giảm, đơn giao có ship
    datGio(D(13), '09:00:00');
    const n = await khach();
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, discount_scope, is_active, created_at) VALUES ('DBC2MA', 'percent', 10, 'order', 1, '2026-11-30T08:00:00')");
    await ban('đơn có mã', { customer_phone: n, items: [mon(A, 2)], discount_code: 'DBC2MA' });   // 60.000 − 6.000
    const taoCt = async (than) => {
      const c = (await phai('chương trình', goi('POST', '/chuong-trinh', { ...than, dang_bat: false }))).chuong_trinh.id;
      await phai('ảnh', goi('PUT', `/chuong-trinh/${c}/anh`, null, PNG));
      await phai('bật', goi('PUT', `/chuong-trinh/${c}`, { dang_bat: true }));
      return c;
    };
    const cb = await taoCt({ ten: 'Combo DBC2', kieu: 'combo', kenh: 'quay', gia: 50000, mua_kem: [], cong_hang: false, hang_pt: {}, tich_diem: false, cho_voucher: false, khong_thoi_han: true,
      o: [{ ten: 'Trà', mac_dinh: { mon: A.id, co: null }, doi: [] }, { ten: 'Bánh', mac_dinh: { mon: B.id, co: null }, doi: [] }] });
    await ban('đơn combo', { customer_phone: n, items: [{ combo_id: cb, quantity: 1, chon: [{ o: 0, product_id: A.id }, { o: 1, product_id: B.id }] }] });   // 55.000 → 50.000
    const ct = await taoCt({ ten: 'Giảm nửa DBC2', loai: 'hoc_sinh_gioi', mien_so_mon: 1, mien_gia_toi_da: 35000, giam_pt: 50, ten_nguoi: 'Học sinh', giay_to: 'giấy khen', can_xem_giay_to: true,
      gioi_han_ky: 'nam', gioi_han_so: 1, mien_nhom: [], mien_mon: [], khong_thoi_han: true });
    await ban('đơn chương trình', { customer_phone: n, items: [mon(A, 2)], chuong_trinh_id: ct, da_xem_giay_to: true });   // một ly miễn, một ly nửa giá → 15.000
    const hang = await ghi(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, sort_order, is_active, goi)
      VALUES ('Vàng DBC2', 200000, 0, 97, 1, '[{"so_thang":3,"gia":200000,"bat":true}]')`);
    await ban('đơn thẻ', { customer_phone: await khach(), membership_buy: { tier_id: hang, so_thang: 3 } });   // 200.000
    const kenh = await mot('SELECT id FROM pos_kenh ORDER BY id LIMIT 1');
    await db.run('UPDATE pos_kenh SET bat = 1 WHERE id = ?', [kenh.id]);
    const san = (ma, giam) => phai('đơn sàn', goi('POST', '/kenh/don', { kenh_id: kenh.id, ma_san: ma, items: [mon(A)], giam_quan: giam, ma_gui: maGui() }));
    const s1 = (await san('DBC2S1', 4000)).order, s2 = (await san('DBC2S2', 7000)).order;
    id.giaSan = Number((await mot('SELECT tong_gia_kenh FROM pos_don_kenh WHERE order_id = ?', [s1.id])).tong_gia_kenh);
    await phai('huỷ đơn sàn', huy(s2));
    const h = await ban('đơn hoàn hết', { customer_phone: n, items: [mon(B)] });
    await phai('hoàn tiền mặt', goi('POST', '/hoan', { order_id: h.id, so_tien: 25000, cach: 'tien_mat', ly_do: 'Khách trả lại', ma_gui: maGui(), pin: PIN }));
    // đơn CŨ (chưa có cờ giảm món thường): gói 300.000 + món 30.000, giảm 33.000 chia đều → tiền gói = 300.000 × 297.000 / 330.000 = 270.000
    const goiDon = await ghi("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('DBC2G3', 'Gói ba', 300000, 'ly', 10, 1)");
    await donTho(`${D(13)}T10:00:00`, 1, [[-goiDon, 1, 300000], [A.id, 1, 30000]], { giam: 33000 });
    // hình đơn hôm nay (cờ giảm món thường): khoản giảm 3.000 chỉ trên món → gói đủ 300.000 · đơn cũ có ship 15.000 và tròn xuống 550 → gói = 300.000 × (297.000 − 550) / 330.000 = 269.500
    await donTho(`${D(25)}T07:30:00`, 1, [[-goiDon, 1, 300000], [A.id, 1, 30000]], { giam: 3000, ship: 15000, cot: { giam_mon_thuong: 1 } });
    await donTho(`${D(25)}T07:40:00`, 2, [[-goiDon, 1, 300000], [A.id, 1, 30000]], { giam: 33000, ship: 15000, cot: { lam_tron: -550 } });
    // giao hàng ngày 13 hộ 1: đơn ship 15.000; chuyến đã xong phí 22.000 · chuyến đã lấy hàng 18.000 + phí huỷ 5.000 · chuyến CHƯA chạy có sẵn số 9.000 (không tính) nhưng bị phạt huỷ 2.000 (tính)
    const chuyen = (don, t) => db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, lay_hang_luc, xong_luc, phi_khach, phi_that, phi_huy, tao_luc)
      VALUES (?, 'Khách Bí Mật', '0937888888', 'Địa chỉ Bí Mật', 'xe_may', ?, ?, ?, 15000, ?, ?, '2026-12-13T10:00:00')`, [don, t.tt, t.lay || null, t.xong || null, t.phi, t.huy || 0]);
    const gio = `${D(13)}T10:30:00`;
    await chuyen(await donTho(gio, 1, [[A.id, 1, 30000]], { ship: 15000 }), { tt: 'xong', lay: gio, xong: gio, phi: 22000 });
    await chuyen(await donTho(gio, 1, [[A.id, 1, 30000]], { ship: 15000 }), { tt: 'da_dong', lay: gio, phi: 18000, huy: 5000 });
    await chuyen(await donTho(gio, 1, [[A.id, 1, 30000]], { ship: 15000 }), { tt: 'tim_xe', phi: 9000, huy: 2000 });
    // ngày 14 hộ 2: CHỈ một đơn thử có chuyến đã chạy 12.000 + phí huỷ 3.000 (đơn thử không tính doanh thu, phí vẫn là tiền thật)
    await chuyen(await donTho(`${D(14)}T15:00:00`, 2, [[A.id, 1, 30000]], { status: 'cancelled', lyDo: 'don_thu' }), { tt: 'xong', xong: `${D(14)}T15:30:00`, phi: 12000, huy: 3000 });
    // ngày 26: đơn cũ chưa có hộ — chuyến giao 11.000, đơn sàn quán giảm 2.000 · ngày 27 hộ 2: đơn sàn quán giảm 3.000
    await chuyen(await donTho(`${D(26)}T09:00:00`, null, [[A.id, 1, 30000]]), { tt: 'xong', xong: `${D(26)}T09:30:00`, phi: 11000 });
    datGio(D(26), '09:00:00');
    const s3 = (await san('DBC2S3', 2000)).order;
    await db.run('UPDATE pos_orders SET ho_id = NULL WHERE id = ?', [s3.id]);
    datGio(D(27), '15:00:00');
    await san('DBC2S4', 3000);
    // ngày 15 hộ 1: ca LỆCH đã biết — đơn lấy từ gói (tổng 0 đồng) có món tính tiền được giảm hết 30.000: Báo cáo › Hàng ngày không đếm đơn này, Báo cáo › Sản phẩm vẫn đếm món
    if (id.c6b) await donTho(`${D(15)}T09:00:00`, 1, [[A.id, 1, 30000]], { giam: 30000, goi: id.c6b });
  });

  await doan('gieo kho', async () => {
    const nl = (ten) => ghi("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc) VALUES (?, ?, 'g', 'g', 1, 77777, '2026-11-30T08:00:00')", [ten, ten.toLowerCase()]);
    id.N1 = await nl('Cam DBC2'); id.N2 = await nl('Đường DBC2');
    const mo = (ten) => ghi("INSERT INTO pos_products (code, name, category, price, is_active) VALUES (?, ?, 'tra', 30000, 1)", [ten, ten]);
    id.S = await mo('Nước cam sẵn'); id.S2 = await mo('Cốt đường'); id.S3 = await mo('Nước đường sẵn');
    let so = 0;
    const phieu = (tt, tao, duyet, loai = 'PX') => ghi(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc) VALUES (?, ?, ?, 'admin', ?, 'admin', ?)`,
      [loai, `DBC2-${++so}`, tt, tao, duyet]);
    const dong = (p, cot, m, sl, loai, cho = null) => ghi(`INSERT INTO kho_phieu_dong (phieu_id, ${cot}, so_luong, don_gia, loai, cho_mon_id, nguoi, luc) VALUES (?, ?, ?, 77777, ?, ?, 'admin', ?)`,
      [p, m, sl, loai, cho, `${D(22)}T00:10:00`]);
    // phiếu làm 23:50 ngày 21, DUYỆT 00:10 ngày 22: món S ra 10, thực 9 (−1); Cam hai lô 30 + 20, Cốt đường (món làm sẵn khác) 4; món S3 ra 5: Cam 7, Đường 3
    id.PX = await phieu('da_duyet', `${D(21)}T23:50:00`, `${D(22)}T00:10:00`);
    await dong(id.PX, 'san_pham_id', id.S, 10, 'thanh_pham'); await dong(id.PX, 'san_pham_id', id.S, -1, 'ket_qua');
    await dong(id.PX, 'san_pham_id', id.S3, 5, 'thanh_pham');
    await dong(id.PX, 'nguyen_lieu_id', id.N1, -30, 'xuat', id.S); await dong(id.PX, 'nguyen_lieu_id', id.N1, -20, 'xuat', id.S);
    await dong(id.PX, 'san_pham_id', id.S2, -4, 'xuat', id.S);
    await dong(id.PX, 'nguyen_lieu_id', id.N1, -7, 'xuat', id.S3); await dong(id.PX, 'nguyen_lieu_id', id.N2, -3, 'xuat', id.S3);
    for (const tt of ['cho_duyet', 'huy']) {   // chờ duyệt / đã huỷ: không vào
      const p = await phieu(tt, `${D(22)}T09:00:00`, `${D(22)}T09:00:00`);
      await dong(p, 'san_pham_id', id.S, 10, 'thanh_pham'); await dong(p, 'nguyen_lieu_id', id.N1, -999, 'xuat', id.S);
    }
    id.PXcu = await phieu('da_duyet', `${D(26)}T09:00:00`, `${D(26)}T09:00:00`);   // phiếu rất cũ: dòng nguyên liệu không ghi làm cho món nào
    await dong(id.PXcu, 'nguyen_lieu_id', id.N2, -6, 'xuat');
    const ps = await phieu('da_duyet', `${D(22)}T10:00:00`, `${D(22)}T10:00:00`, 'PS');   // phát sinh: có dòng nguyên liệu nhưng không phải pha chế
    await dong(ps, 'nguyen_lieu_id', id.N1, -5, 'phat_sinh', id.S);
    const pn = await phieu('da_duyet', `${D(22)}T06:00:00`, `${D(22)}T06:00:00`, 'PN');   // có dòng nhận hàng cho phép so K5
    await dong(pn, 'nguyen_lieu_id', id.N1, 500, 'nhap');
    await db.run("INSERT INTO kho_san_pham (pos_product_id, kieu) VALUES (?, 'pha_tai_cho')", [id.S3]);   // món có công thức pha tại chỗ cho phép so K5
    await db.run('INSERT INTO kho_cong_thuc (san_pham_id, nguyen_lieu_id, luong) VALUES (?, ?, 20)', [id.S3, id.N1]);
  });

  // ═══════════════════════════════ ĐỌC ═══════════════════════════════
  datGio(D(28), '12:00:00');
  const keo = async (cua, tu = TU, den = DEN) => {   // đúng đường cửa thật: câu đọc → danh sách trắng (duong.js)
    if (!DOC[cua] || !T.CUA.some((c) => c.cua === cua)) return [];
    const ds = await DOC[cua](db, { tu, den });
    if (new Set(ds.map((d) => d.ma)).size !== ds.length) throw new Error(`${cua}: trùng ma`);
    return T.theoTruong(cua, ds);
  };
  const tim = (ds, ma) => ds.find((d) => d.ma === ma);
  const cot = (d, ...t) => (d ? t.map((x) => d[x]) : null);
  const bang = (a, b) => J(a) === J(b);

  let dt = [], bn = [], gg = [], vi = [], pc = [], th = [];
  await doan('đọc', async () => {
    dt = await keo('/doanh-thu'); bn = await keo('/ban'); gg = await keo('/goi'); vi = await keo('/vi'); pc = await keo('/pha-che'); th = await keo('/tieu-hao');
  });

  muc('[P] /pha-che — phiếu xuất pha chế đã duyệt, mỗi phiếu × món × thành phần một dòng');
  await doan('P', async () => {
    const c = T.CUA.find((x) => x.cua === '/pha-che');
    k('P1 cửa có trong danh sách, theo ngày, trường BẰNG danh sách tay', c?.ngay === true && bang(c.truong, ['ma', 'so_phieu', 'ngay', 'mon_id', 'mon', 'so_ra', 'ma_nl', 'tp_mon_id', 'luong']), J(c));
    const m = (mm, tp) => tim(pc, `pc:${id.PX}:${mm}:${tp}`);
    k('P2 Cam của món S: hai lô 30 + 20 → MỘT dòng 50; số ra 10 − 1 = 9; ngày DUYỆT 22 (không phải ngày làm 21); số phiếu, tên món',
      bang(cot(m(id.S, `nl${id.N1}`), 'so_phieu', 'ngay', 'mon_id', 'mon', 'so_ra', 'ma_nl', 'tp_mon_id', 'luong'), ['DBC2-1', D(22), id.S, 'Nước cam sẵn', 9, id.N1, null, 50]), J(pc));
    k('P3 thành phần là món làm sẵn khác → tp_mon_id có, ma_nl null, lượng 4', bang(cot(m(id.S, `m${id.S2}`), 'so_ra', 'ma_nl', 'tp_mon_id', 'luong'), [9, null, id.S2, 4]), J(m(id.S, `m${id.S2}`)));
    k('P4 món thứ hai của CÙNG phiếu: số ra 5 của riêng nó, Cam 7, Đường 3', bang(cot(m(id.S3, `nl${id.N1}`), 'so_ra', 'luong'), [5, 7]) && bang(cot(m(id.S3, `nl${id.N2}`), 'so_ra', 'luong'), [5, 3]), J(pc));
    k('P5 đúng 5 dòng trong tháng 12 (bốn của phiếu DBC2-1, một của phiếu rất cũ): phiếu chờ duyệt, đã huỷ, phát sinh, nhận hàng không vào; mỗi dòng đúng MỘT trong ma_nl / tp_mon_id', pc.length === 5 && pc.every((d) => (d.ma_nl == null) !== (d.tp_mon_id == null)), pc.length);
    const t = tim(th, `th:${D(22)}:-:${id.N1}:pha_che`);
    k('P6 khớp /tieu-hao: Cam ngày 22 = 50 + 7 = 57 ở cả hai cửa', t?.luong === 57 && pc.filter((d) => d.ma_nl === id.N1).reduce((s, d) => s + d.luong, 0) === 57, J(t));
    const that = await keo('/pha-che', '2026-11-30', '2026-11-30');   // phiếu dựng bằng ĐÚNG đường pha chế thật (taoPhieuXuat): mỗi món 100.000 phần × 0,001 kg
    const cuaA = that.filter((d) => d.mon_id === A.id);
    k('P7 phiếu của đường pha chế thật: món A một dòng, số ra 100.000, nguyên liệu 100 kg', cuaA.length === 1 && cuaA[0].so_ra === 100000 && Math.abs(cuaA[0].luong - 100) < 1e-6 && cuaA[0].ma_nl > 0, J(cuaA));
    k('P8 không trả giá: không trường / số 77777 (giá nhập, đơn giá gieo) nào', pc.length > 0 && !/77777|gia/.test(J(pc)));
  });

  muc('[G] /doanh-thu · phí giao thật + phí huỷ chuyến = Đối soát › Giao hàng');
  await doan('G', async () => {
    k('G1 ngày 13 hộ 1: chuyến xong 22.000 + chuyến đã lấy hàng 18.000 = 40.000; chuyến chưa chạy 9.000 KHÔNG tính; phí huỷ 5.000 + 2.000 của chuyến chưa chạy = 7.000',
      bang(cot(tim(dt, `dt:${D(13)}:1`), 'phi_giao_that', 'phi_huy_giao'), [40000, 7000]), J(tim(dt, `dt:${D(13)}:1`)));
    const d14 = tim(dt, `dt:${D(14)}:2`);
    k('G2 ngày 14 hộ 2 chỉ có đơn thử đã giao: VẪN có dòng, phí 12.000, huỷ 3.000, mọi số khác 0', bang(cot(d14, 'phi_giao_that', 'phi_huy_giao'), [12000, 3000])
      && Object.entries(d14).every(([t, v]) => ['ma', 'ngay', 'ho', 'phi_giao_that', 'phi_huy_giao'].includes(t) || v === 0), J(d14));
    const lech = [];
    for (let i = 1; i <= 28; i++) {
      const ds = await giaoHang.doiSoatGiao((s, a) => db.query(s, a), D(i), D(i)), cua = dt.filter((d) => d.ngay === D(i));
      const t = (c) => cua.reduce((s, d) => s + d[c], 0);
      if (t('phi_giao_that') !== ds.phi_that || t('phi_huy_giao') !== ds.phi_huy) lech.push(`${D(i)}: ${t('phi_giao_that')}/${ds.phi_that} ${t('phi_huy_giao')}/${ds.phi_huy}`);
    }
    k('G3 Σ mọi hộ từng ngày (28 ngày) BẰNG Đối soát › Giao hàng', lech.length === 0, lech.join(' | '));
    k('G4 ngày không giao hàng: hai số = 0 (không null)', bang(cot(tim(dt, `dt:${D(5)}:2`), 'phi_giao_that', 'phi_huy_giao'), [0, 0]));
  });

  muc('[D] /doanh-thu · Σ ban − giam − giam_san + phi_ship = doanh_thu · tien_goi');
  await doan('D', async () => {
    const d = tim(dt, `dt:${D(13)}:1`);
    k('D1 ngày 13 hộ 1: giam_san = 4.000 (đơn sàn đã huỷ có giảm 7.000 không tính); doanh thu có đủ đơn mã, combo, chương trình, thẻ, sàn, hoàn, gói, giao',
      d?.giam_san === 4000 && d.doanh_thu === 54000 + 50000 + 15000 + 200000 + (id.giaSan - 4000) + 25000 + 297000 + 3 * 45000, `${J(d)} giá sàn ${id.giaSan}`);
    const khoa = new Set([...dt, ...bn].map((x) => `${x.ngay}:${x.ho}`)), lech = [];
    for (const x of khoa) {
      const r = tim(dt, 'dt:' + x), b = bn.filter((y) => `${y.ngay}:${y.ho}` === x).reduce((s, y) => s + y.doanh_thu, 0);
      const l = b - (r?.giam ?? 0) - (r ? r.giam_san : 0) + (r?.phi_ship ?? 0) - (r?.doanh_thu ?? 0);
      if (l !== 0) lech.push([x, l]);
    }
    k('D2 phép kiểm đúng MỌI ngày × hộ (≥ 15 dòng), trừ đúng MỘT ca đã ghi ở hợp đồng: ngày 15 hộ 1 lệch 30.000 (đơn lấy từ gói, tổng 0 đồng, món tính tiền giảm hết)',
      khoa.size >= 15 && bang(lech, [[`${D(15)}:1`, 30000]]), `${khoa.size} ${J(lech)}`);
    k('D3 tien_goi: ngày 13 hộ 1 = 270.000 (gói 300.000 sau phần giảm chia về), KHÔNG gồm thẻ hạng 200.000', d?.tien_goi === 270000, d?.tien_goi);
    k('D4 tien_goi: ngày 6 hộ 1 = 3 gói × 100.000 (đơn mua thứ tư đã huỷ không tính); ngày 11 hộ 2 = 100.001 (hai gói 120.000 giảm 19.999)',
      tim(dt, `dt:${D(6)}:1`)?.tien_goi === 300000 && tim(dt, `dt:${D(11)}:2`)?.tien_goi === 100001, `${tim(dt, `dt:${D(6)}:1`)?.tien_goi} ${tim(dt, `dt:${D(11)}:2`)?.tien_goi}`);
    k('D4b tien_goi ngày 25: hộ 1 = 300.000 (cờ giảm món thường: gói không nhận khoản giảm của món) + 120.000 (hai gói 60.000) = 420.000; hộ 2 = 269.500 (bỏ ship 15.000, trừ tròn xuống 550)',
      tim(dt, `dt:${D(25)}:1`)?.tien_goi === 420000 && tim(dt, `dt:${D(25)}:2`)?.tien_goi === 269500, `${tim(dt, `dt:${D(25)}:1`)?.tien_goi} ${tim(dt, `dt:${D(25)}:2`)?.tien_goi}`);
    k('D5 ngày không bán gói: tien_goi, giam_san = 0 (không null)', bang(cot(tim(dt, `dt:${D(5)}:2`), 'tien_goi', 'giam_san'), [0, 0]));
  });

  muc('[L] /goi — giá trị gói theo ngày × hộ × hộ bán (gói 100.000 / 7 lượt: mốc luỹ kế 14.286 · 28.572 · 42.858 · 57.143)');
  await doan('L', async () => {
    const g = (ngay, ho, hb, loai) => cot(tim(gg, `goi:${D(ngay)}:${ho}:${hb}:${loai}`), 'so_luot', 'gia_tri');
    const c = T.CUA.find((x) => x.cua === '/goi');
    k('L0 cửa có trong danh sách, theo ngày, trường BẰNG danh sách tay', c?.ngay === true && bang(c.truong, ['ma', 'ngay', 'ho', 'ho_ban', 'loai', 'so_luot', 'gia_tri']), J(c));
    k('L1 (H4) lấy ngay trong đơn mua ở hộ 1: 1 lượt 14.286', bang(g(6, 1, 1, 'giao'), [1, 14286]), J(gg));
    k('L2 (H4) gói mua hộ 1 lấy hộ 2: ngày 6 = 2 lượt (42.858 − 14.286 = 28.572) + 1 lượt đầu của gói khác 14.286 → 3 lượt 42.858; ngày 7 = 1 lượt 57.143 − 42.858 = 14.285 (đơn lấy đã huỷ không tính)',
      bang(g(6, 2, 1, 'giao'), [3, 42858]) && bang(g(7, 2, 1, 'giao'), [1, 14285]), `${J(g(6, 2, 1, 'giao'))} ${J(g(7, 2, 1, 'giao'))}`);
    k('L3 kết thúc CÓ hoàn: 3 lượt còn = 42.857, bằng đúng số máy trả khách; hộ = hộ bán', bang(g(8, 1, 1, 'tra_lai'), [3, 42857]) && id.hoanGoi === 42857, `${J(g(8, 1, 1, 'tra_lai'))} hoàn ${id.hoanGoi}`);
    k('L4 hết quyền ngày 8: kết thúc không hoàn 7 lượt 100.000 + khách xoá tài khoản 6 lượt 85.714 = 13 lượt 185.714', bang(g(8, 1, 1, 'het_quyen'), [13, 185714]), J(g(8, 1, 1, 'het_quyen')));
    k('L5 đơn mua gói bị huỷ: lượt đã lấy của nó không còn ở số nào (ngày 6 hộ 2 chỉ 3 lượt, không phải 4; ngày 7 hộ 1 không dòng)', g(6, 2, 1, 'giao')?.[0] === 3 && !gg.some((x) => x.ngay === D(7) && x.ho === 1), J(gg));
    k('L6 đơn lấy bị huỷ SAU khi gói kết thúc: giao chỉ còn 2 lượt 28.572; lượt không trả lại gói vào hết quyền ngày kết thúc: 4 lượt 57.142 + 1 lượt 14.286 = 5 lượt 71.428',
      bang(g(9, 2, 1, 'giao'), [2, 28572]) && bang(g(10, 1, 1, 'het_quyen'), [5, 71428]), `${J(g(9, 2, 1, 'giao'))} ${J(g(10, 1, 1, 'het_quyen'))}`);
    k('L6b như trên nhưng kết thúc CÓ hoàn: trả lại đúng 6 lượt 85.714 khách nhận về; 1 lượt 14.286 không ai nhận → hết quyền, không lẫn vào trả lại; không còn dòng giao',
      bang(g(24, 1, 1, 'tra_lai'), [6, 85714]) && bang(g(24, 1, 1, 'het_quyen'), [1, 14286]) && g(24, 1, 1, 'giao') === null, J(gg.filter((x) => x.ngay === D(24))));
    k('L7 đơn mua HAI gói 100.001 (50.000 + 50.001), hai lượt mỗi gói: gói một 2 lượt 50.000 + gói hai 1 lượt 25.001 = 3 lượt 75.001; hộ lấy 1, hộ bán 2', bang(g(12, 1, 2, 'giao'), [3, 75001]), J(g(12, 1, 2, 'giao')));
    const tong = gg.reduce((s, x) => s + x.gia_tri, 0), tienGoi = dt.reduce((s, x) => s + x.tien_goi, 0);
    k('L8 đủ từng đồng: Σ giao + trả lại + hết quyền + còn lại (25.000 + 30.000 của hai gói đang dùng; 270.000 + 300.000 + 269.500 gói không có sổ gói) = Σ tien_goi = 1.739.501', tong + 55000 + 839500 === tienGoi && tienGoi === 1739501, `${tong} ${tienGoi}`);
    const n7 = await keo('/goi', D(7), D(7));
    k('L9 kéo riêng ngày 7 ra đúng dòng của ngày 7 (luỹ kế tính từ lần lấy đầu, không từ đầu khoảng)', n7.length === 1 && bang(n7, gg.filter((x) => x.ngay === D(7))), J(n7));
    k('L7b một đơn mua hai gói, gói một kết thúc CÓ hoàn, gói hai KHÔNG hoàn (ngày 25): trả lại 2 lượt 60.000, hết quyền 2 lượt 60.000 — không lẫn', bang(g(25, 1, 1, 'tra_lai'), [2, 60000]) && bang(g(25, 1, 1, 'het_quyen'), [2, 60000]),
      `${J(g(25, 1, 1, 'tra_lai'))} ${J(g(25, 1, 1, 'het_quyen'))}`);
    const chia = (t) => (T.chiaGoi ? T.chiaGoi({ ho_ban: 3, luot: [{ ngay: D(1), ho: 2, sl: t.sl }], ...t }).map((x) => [x.loai, x.so_luot, x.gia_tri, x.ho]) : null);
    k('L11 sổ ghi 3 lượt lấy của gói HAI lượt (dữ liệu cũ sai): không quá 2 lượt, không quá 100.001 đồng', bang(chia({ tien: 100001, tong: 2, da_giao: 3, sl: 3, het: null }), [['giao', 2, 100001, 2]]), J(chia({ tien: 100001, tong: 2, da_giao: 3, sl: 3, het: null })));
    const cuGiao = chia({ tien: 100000, tong: 7, da_giao: 3, sl: 1, het: { ngay: D(2), co_hoan: true } });
    k('L12 lượt giao kiểu cũ không có đơn (gói đã trừ 3, sổ đơn có 1) khi kết thúc có hoàn: giao 14.286 · hết quyền 2 lượt 28.572 · trả lại 4 lượt 57.142; giao ở hộ lấy (2), hai khoản kia ở hộ bán (3)', bang(cuGiao, [['giao', 1, 14286, 2], ['het_quyen', 2, 28572, 3], ['tra_lai', 4, 57142, 3]]), J(cuGiao));
    k('L10 đúng 15 dòng, loại chỉ trong giao / tra_lai / het_quyen', gg.length === 15 && gg.every((x) => ['giao', 'tra_lai', 'het_quyen'].includes(x.loai)), gg.length);
  });

  muc('[V] /vi — vao_that, ra_that (tiền thật, bỏ thưởng + quà)');
  await doan('V', async () => {
    const v = (ngay, ho) => cot(tim(vi, `vi:${D(ngay)}:${ho}`), 'vao_that', 'ra_that');
    const cotV = T.CUA.find((x) => x.cua === '/vi')?.truong;
    k('V0 trường /vi BẰNG danh sách tay', bang(cotV, ['ma', 'ngay', 'ho', 'nap', 'tieu', 'vao_that', 'ra_that']), J(cotV));
    k('V1 (H1) nạp ở hộ 1: khách trả 100.000, ví được 110.000 → vào 100.000, ra 0', bang(v(1, 1), [100000, 0]), J(vi));
    k('V2 (H1) tiêu ở hộ 2: 60.000 (thưởng 5.455) + 30.000 (thưởng 2.727) → ra 54.545 + 27.273 = 81.818', bang(v(1, 2), [0, 81818]), J(v(1, 2)));
    k('V3b DONVI-1b: huỷ đơn hộ 2 lúc hộ 1 đang bán mà không gõ PIN → 409 DON_HO_KHAC, chưa huỷ', id.huyKhongPin?.status === 409 && id.huyKhongPin.code === 'DON_HO_KHAC', J(id.huyKhongPin));
    k('V3 (H1) huỷ đơn 30.000 hôm sau: ra −27.273 ở hộ 2 của ĐƠN (dù huỷ lúc hộ 1 mở), vào 0', bang(v(2, 2), [0, -27273]) && v(2, 1) === null, `${J(v(2, 2))} ${J(v(2, 1))}`);
    k('V4 (H2) gift bán ở hộ 1: vào 95.000 + 100.000 (cả thẻ chưa nhập) ngày BÁN; nhập mã ở hộ 2 không tính thêm', bang(v(3, 1), [195000, 0]) && v(3, 2) === null, `${J(v(3, 1))} ${J(v(3, 2))}`);
    k('V4b gift trả 20.000 tiền mặt + 30.000 chuyển khoản → vào 50.000 (đủ cả hai cách trả)', bang(v(22, 1), [50000, 0]), J(v(22, 1)));
    k('V5 (H2) tiêu tiền gift 25.000 (thưởng 1.250) ở hộ 2 → ra 23.750', bang(v(4, 2), [0, 23750]), J(v(4, 2)));
    k('V6 (H3) đền 20.000 rồi tiêu 20.000 ở hộ 2: vào 20.000, ra 20.000 → không đòi hộ 1 đồng nào', bang(v(5, 2), [20000, 20000]) && v(5, 1) === null, `${J(v(5, 2))} ${J(v(5, 1))}`);
    k('V7 ngày 8 hộ 1: nạp tay 50.000 + hoàn kết thúc gói 42.857 (tiền mặt mua gói thành số dư) = 92.857; dòng bỏ số dư của tài khoản đã xoá không tính', bang(v(8, 1), [92857, 0]), J(v(8, 1)));
    k('V7b huỷ đơn mua gói 100.000 đã lấy một lượt 14.286: 85.714 tiền mặt của đơn thành số dư → vào ở hộ 1 ngày 7', bang(v(7, 1), [85714, 0]), J(v(7, 1)));
    k('V8 phần lẻ 700 vào ví ngày 16; đánh dấu đơn thử → −700 ngày 17', bang(v(16, 1), [700, 0]) && bang(v(17, 1), [-700, 0]), `${J(v(16, 1))} ${J(v(17, 1))}`);
    k('V9 ngày 19: hoàn vào ví 10.000 + huỷ đơn tiền mặt 25.000 + huỷ đơn chuyển khoản 30.000 → VÀO 65.000 ở hộ 2 của đơn, không trừ ở ra', bang(v(19, 2), [65000, 0]) && v(19, 1) === null, `${J(v(19, 2))} ${J(v(19, 1))}`);
    k('V10 ngày 20 hộ 2: ví người thân −40.000 (thưởng 4.000, quà 6.000) → ra 30.000; tiền thừa nhận qua mã → vào 800', bang(v(20, 2), [800, 30000]), J(v(20, 2)));
    k('V11 ngày 20 hộ 1 chỉ có điều chỉnh, trừ không gắn đơn, quà chào mừng, quà hết hạn, trả nợ → KHÔNG dòng nào', !!vi.length && 'vao_that' in vi[0] && v(20, 1) === null, J(v(20, 1)));
    k('V12 đơn cũ chưa có hộ → hộ 1: vào 5.000 ngày 21', bang(v(21, 1), [5000, 0]), J(v(21, 1)));
    k('V12b đơn bán gift card đã huỷ → không dòng nào ngày 23', !!vi.length && 'vao_that' in vi[0] && v(23, 1) === null, J(v(23, 1)));
    k('V13 hai số cũ không đổi: nap ngày 1 hộ 1 = 110.000, tieu ngày 1 hộ 2 = 60.000 (đơn 30.000 đã huỷ)', tim(vi, `vi:${D(1)}:1`)?.nap === 110000 && tim(vi, `vi:${D(1)}:2`)?.tieu === 60000);
    const LOAI = R('routes', 'wallets.js').LOAI_TINH_VAO_VI;
    k('V14 bảng xếp loại (tinh.XEP_LOAI_VI) kể ĐÚNG mọi loại của LOAI_TINH_VAO_VI — thêm loại dòng ví mới mà chưa xếp thì ca này đỏ', !!T.XEP_LOAI_VI && bang(Object.keys(T.XEP_LOAI_VI).sort(), [...LOAI].sort()),
      `${J(Object.keys(T.XEP_LOAI_VI || {}))} ≠ ${J(LOAI)}`);
    // V15 số tay: vào 100.000 + 195.000 + 20.000 + 85.714 + 92.857 + 700 − 700 + 65.000 + 800 + 5.000 + 85.714 (hoàn gói ngày 24) + 50.000 (gift ngày 22) + 60.000 (hoàn gói ngày 25) + 40.000 + 35.000 (gift ngày 26, 27) + 100.000 (nạp ngày 27) + 60.000 (hoàn gói ngày 28) = 995.085 · ra 81.818 − 27.273 + 23.750 + 20.000 + 30.000 = 128.295 → 866.790
    const vao = vi.reduce((s, x) => s + x.vao_that, 0), ra = vi.reduce((s, x) => s + x.ra_that, 0);
    k('V15 tổng mọi hộ từ đầu: vào 995.085, ra 128.295', vao === 995085 && ra === 128295, `${vao} ${ra}`);
    const giu = (await doiSoat.soSach(TU, DEN)).giu_ho.tien_nap;
    k('V16 khớp Sổ sách "quán đang giữ hộ · tiền nạp": 866.790 + điều chỉnh 7.000 − 2.000 − trừ không gắn đơn 3.000 − số dư tài khoản đã xoá 50.000 + 100.000 − gift đã bán chưa nhập 225.000 = 493.790 (mọi khoản chỉ phần tiền THẬT, bỏ thưởng 200 · 300 · 10.000)',
      giu === 493790 && vao - ra + 5000 - 3000 - 150000 - 225000 === giu, giu);
    const so = (n) => n.toLocaleString('vi-VN');
    const viDu = `${so(vao - ra)} + 5.000 − 3.000 − 150.000 − 225.000 = ${so(giu)}`;   // câu đối soát của hợp đồng kèm ví dụ số THẬT của bài này — viết ngược dấu thì đỏ
    k('V16b hợp đồng ghi đúng phép tính trên bằng số', (doc(path.join(MAY_CHU, '..', 'HOP_DONG_CHI_MAI.md')) || doc(path.join(GOC, 'HOP_DONG_CHI_MAI.md'))).includes(viDu), viDu);
    // hộ thiếu = Σ ra − Σ vào của hộ đó · hộ 2: ra 128.295, vào 20.000 + 65.000 + 800 = 85.800
    const ho = (h) => vi.filter((x) => x.ho === h && x.ngay <= D(25)).reduce((s, x) => s + x.ra_that - x.vao_that, 0);
    k('V17 bù trừ hai hộ tới hết ngày 25: hộ 2 thiếu 128.295 − 85.800 = 42.495; hộ 1 đang giữ dư 674.285', ho(2) === 42495 && ho(1) === -674285, `${ho(2)} ${ho(1)}`);
  });

  muc('[U] Kéo hẹp = đúng phần của kéo rộng · đơn cũ chưa có hộ = hộ 1 · hộ 2');
  await doan('U', async () => {
    const xep = (ds) => J([...ds].sort((a, b) => (a.ma < b.ma ? -1 : 1)));
    for (const [cua, rong] of [['/pha-che', pc], ['/doanh-thu', dt], ['/goi', gg], ['/vi', vi]]) {
      const lech = [];
      for (const [a, b] of [[6, 12], ...Array.from({ length: 28 }, (_, i) => [i + 1, i + 1])]) {
        if (xep(await keo(cua, D(a), D(b))) !== xep(rong.filter((x) => x.ngay >= D(a) && x.ngay <= D(b)))) lech.push(`${a}-${b}`);
      }
      k(`U1 ${cua}: kéo từng ngày (28 lần) và kéo ngày 6–12 ra ĐÚNG các dòng của ngày đó trong lần kéo cả tháng`, rong.length > 0 && !lech.length && 'vao_that' in vi[0], lech.join(' '));
    }
    k('U2 đơn cũ chưa có hộ → hộ 1: ngày 26 phí giao 11.000, quán giảm đơn sàn 2.000, tiền gói 60.000', bang(cot(tim(dt, `dt:${D(26)}:1`), 'phi_giao_that', 'giam_san', 'tien_goi'), [11000, 2000, 60000]), J(dt.filter((x) => x.ngay === D(26))));
    k('U3 gói mua và lấy bằng đơn chưa có hộ → hộ 1, hộ bán 1: 1 lượt 30.000', bang(cot(tim(gg, `goi:${D(26)}:1:1:giao`), 'ho', 'ho_ban', 'so_luot', 'gia_tri'), [1, 1, 1, 30000]), J(gg.filter((x) => x.ngay === D(26))));
    k('U4 gift bán bằng đơn chưa có hộ → hộ 1: vào 40.000', bang(cot(tim(vi, `vi:${D(26)}:1`), 'vao_that', 'ra_that'), [40000, 0]), J(vi.filter((x) => x.ngay === D(26))));
    k('U5 hộ 2 ngày 27: quán giảm đơn sàn 3.000, tiền gói 120.000', bang(cot(tim(dt, `dt:${D(27)}:2`), 'giam_san', 'tien_goi'), [3000, 120000]), J(dt.filter((x) => x.ngay === D(27))));
    k('U6 gift bán ở hộ 2 ngày 27: vào 35.000', bang(cot(tim(vi, `vi:${D(27)}:2`), 'vao_that', 'ra_that'), [35000, 0]), J(vi.filter((x) => x.ngay === D(27))));
    k('U7 gói hộ 2 bán, kết thúc lúc hộ 1 mở (ngày 28): trả lại 2 lượt 60.000 và hết quyền 2 lượt 60.000 đều ở hộ 2', bang(cot(tim(gg, `goi:${D(28)}:2:2:tra_lai`), 'so_luot', 'gia_tri'), [2, 60000])
      && bang(cot(tim(gg, `goi:${D(28)}:2:2:het_quyen`), 'so_luot', 'gia_tri'), [2, 60000]), J(gg.filter((x) => x.ngay === D(28))));
    k('U8 phiếu pha chế rất cũ không ghi làm món nào: mã có "-", món và số ra null (không đoán), lượng 6', bang(cot(tim(pc, `pc:${id.PXcu}:-:nl${id.N2}`), 'mon_id', 'mon', 'so_ra', 'luong'), [null, null, null, 6]), J(pc.filter((x) => x.ngay === D(26))));
  });

  muc('[C] Không dữ liệu cá nhân · chỉ đọc · hợp đồng');
  await doan('C', async () => {
    const het = [];
    for (const c of T.CUA) het.push(...await keo(c.cua, '2026-11-30', DEN));
    const chuoi = J(het);
    k('C1 đủ mười sáu cửa (bản 5), không SĐT / tên khách / địa chỉ nào', T.CUA.length === 16 && !/Bí Mật|0937\d{6}/.test(chuoi) && !SDT.some((s) => chuoi.includes(s)), T.CUA.length);
    const md = doc(path.join(MAY_CHU, '..', 'HOP_DONG_CHI_MAI.md')) || doc(path.join(GOC, 'HOP_DONG_CHI_MAI.md'));
    k('C2 hợp đồng (nay bản 5) có mục "Bù trừ hai hộ", nói tien_goi không gồm thẻ hạng, ghi ca lệch của phép kiểm và nghĩa huỷ đơn mua gói', /^PHIEN_BAN: 5$/m.test(md) && /## Bù trừ hai hộ/.test(md)
      && /không gồm thẻ hạng/i.test(md) && /giảm hết/.test(md) && /đơn mua gói bị huỷ/i.test(md));
    const ma = ['duLieu.js', 'tinh.js'].map((f) => doc(path.join(MAY_CHU, 'chimai', f))).join('\n').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    k('C3 hai file đọc không có câu ghi nào', ma.length > 0 && !/\b(INSERT|UPDATE|DELETE|REPLACE)\s/.test(ma));
  });

  if (V1) {
    muc('[K5] bảy cửa v1: bản cũ và bản đang thử trên CÙNG kho');
    await doan('K5', async () => {
      const cuDoc = require(path.join(V1, 'chimai', 'duLieu.js')).DOC, cuT = require(path.join(V1, 'chimai', 'tinh.js'));
      for (const c of cuT.CUA) {
        const a = cuT.theoTruong(c.cua, await cuDoc[c.cua](db, { tu: '2026-11-30', den: DEN })), b = await keo(c.cua, '2026-11-30', DEN);
        const theo = new Map(b.map((d) => [d.ma, d]));
        const khac = a.filter((d) => { const m = theo.get(d.ma); return !m || c.truong.some((t) => J(m[t]) !== J(d[t])); });
        const them = b.filter((d) => !a.some((x) => x.ma === d.ma));
        const themSai = them.filter((d) => c.truong.some((t) => !['ma', 'ngay', 'ho'].includes(t) && d[t] !== 0));
        k(`K5 ${c.cua}: ${a.length} dòng cũ còn đủ, đúng từng trường; dòng thêm (${them.length}) mọi số v1 = 0`, a.length > 0 && !khac.length && !themSai.length
          && (them.length === 0 || ['/doanh-thu', '/vi'].includes(c.cua)), J([khac.slice(0, 2), themSai.slice(0, 2)]));
      }
    });
  }

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.log('  ✗ bài sập: ' + (e.stack || e)); process.exit(1); });
