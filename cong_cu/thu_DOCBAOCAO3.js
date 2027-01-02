#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOC-BAO-CAO-3 — cửa đọc Chi Mai bản 3: /tien · /san-ve · /giu-khach · /mon-bo.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DOCBAOCAO3.js [--may-chu <thư mục server (bản sao đột biến)>] [--v2 <thư mục server bản cũ>] [--hat <số>]
 *  --v2: so TỪNG DÒNG chín cửa bản 2 của code cũ với code đang thử trên CÙNG kho (K5).
 *  --hat: chạy lại đúng bộ đơn ngẫu nhiên của một lần trước (hạt in ở đầu mục N).
 *  Khuôn thu_DOCBAOCAO2.js: database.js thật trên kho TẠM, giờ giả; hộ đổi theo lịch giờ: sáng hộ 1, chiều hộ 2. Đơn / huỷ / hoàn / gift / phiếu kho đi qua
 *  đường thật; dữ liệu cũ (đơn chưa có hộ, huỷ không mã, thu nợ chuyển khoản) gieo thẳng. Khoá, trần lượt, trang, 366 ngày, nhật ký, cỡ một lần kéo của
 *  đủ mười ba cửa: cong_cu/thu_DOCBAOCAO1.js. Số mong đợi viết TAY (cách tính ghi cạnh ca) — không chép công thức máy chủ.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const giaTri = (ten) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : null; };
const doiSo = (ten) => (giaTri(ten) ? path.resolve(giaTri(ten)) : null);
const MAY_CHU = doiSo('--may-chu') || path.join(GOC, 'server');
const V2 = doiSo('--v2');
const HAT = Number(giaTri('--hat')) || crypto.randomInt(1, 2 ** 31);
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_docbaocao3_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const khoGia = { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO };
for (const m of [MAY_CHU, V2].filter(Boolean)) {
  const f = require.resolve(path.join(m, 'ketNoiKho.js'));
  require.cache[f] = { id: f, filename: f, loaded: true, exports: khoGia };
}
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = 'thu_dbc3_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_dbc3_kh_' + ngauNhien();
const PIN = '2468';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 600) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x));
const bang = (a, b) => J(a) === J(b);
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
  const datCaiDat = (khoa, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [khoa, v]);

  // ── dữ liệu nền: A 30.000 · B 25.000 · L 10.300 (đơn lẻ tiền) ──
  const [A, B, L] = await q('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
  for (const [p, g] of [[A, 30000], [B, 25000], [L, 10300]]) {
    await db.run("UPDATE pos_products SET price = ?, is_special_group = 0, category = 'tra', la_topping = 0, topping_cho_mon = NULL, ton_gan_nhat = NULL WHERE id = ?", [g, p.id]);
  }
  await require('./gia_lap/monThu').dungMonThu(db);
  await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Hộ hai thử', 1, '2026-11-30T08:00:00')");
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['ho_lich', J([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }])], ['ho_mac_dinh', '1']]) await datCaiDat(a, b);
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-11-30T08:00:00')", [bcrypt.hashSync(PIN, 4)]);

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'packages', 'gift-card']) app.use('/api/pos/' + r, R('routes', r + '.js'));
  app.use('/api/pos/hoan', R('hoan', 'duong.js'));
  app.use('/api/pos/kenh', R('kenh', 'duong.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const doiSoat = R('utils', 'doiSoat.js'), kho = R('kho', 'duLieu.js'), phatSinh = R('kho', 'phatSinh.js'), kiemKe = R('kho', 'kiemKe.js'), lamLai = R('kho', 'lamLai.js');
  const { DOC } = R('chimai', 'duLieu.js'), T = R('chimai', 'tinh.js');
  noiLai();
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const the = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '90d' });
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const goi = async (method, url, body) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + the } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  /** Lệnh gieo phải thành công — không thì dừng mục (số sau đó vô nghĩa). */
  const phai = async (ten, p) => { const r = await p; if (r?.status !== 200) throw new Error(`${ten}: ${moTa(r)}`); return r; };
  const cu = async (ten, than) => {   // đơn trừ ví / gói / CK / nợ — quầy hôm nay chặn đường thẳng, dựng bằng thân tạo đơn thật (gia_lap/donCu)
    imLang();
    try {
      const r = await donCu(MAY_CHU, { customer_name: 'Khách Bí Mật', items: [], payment_method: 'cash', ...than }, { username: 'admin', display_name: 'Chủ', role: 'owner', id: chu.id });
      if (r.status !== 200) throw new Error(`${ten}: ${moTa({ ...r.body, status: r.status })}`);
      return r.body.order;
    } finally { noiLai(); }
  };
  const mon = (p, sl = 1, them = {}) => ({ product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: sl, ...them });
  const ban = async (ten, than) => {   // đơn tiền mặt thường: tính thử rồi trả đúng tổng máy chủ báo
    const hoi = { ...than };
    delete hoi.cash_received; delete hoi.giu_tien_thoi;
    const t = await phai(ten + ' tính thử', goi('POST', '/orders/tinh-thu', { items: [], ...hoi }));
    return (await phai(ten, goi('POST', '/orders', { customer_name: 'Khách Bí Mật', items: [], payment_method: 'cash', ...than, cash_amount: t.total }))).order;
  };
  let soSdt = 0;
  const SDT = [];
  const khach = async () => {
    const s = '0937' + String(820000 + (++soSdt));
    SDT.push(s);
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [s, 'Khách Bí Mật ' + s, getNow()]);
    return s;
  };
  const huy = (o) => goi('PUT', `/orders/${o.id}/cancel`, { ly_do_ma: 'khach_doi_y', pin: PIN });   // DONVI-1b (chat ghép 27.12): huỷ đơn hộ 1 lúc đang bán hộ 2 cần PIN chủ quán
  const maGui = () => 'dbc3-' + ngauNhien().slice(0, 16);
  const hoan = (o, soTien, cach, them = {}) => phai('hoàn ' + cach, goi('POST', '/hoan', { order_id: o.id, so_tien: soTien, cach, ly_do: 'Khách trả lại', ma_gui: maGui(), pin: PIN, ...them }));
  const doan = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten} — chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } };
  /** Một việc kho trong giao dịch — trả { loi } / { huy } thì dừng mục. */
  const trongKho = async (ten, fn) => {
    const tx = await db.beginTransaction();
    try {
      const r = await fn(tx);
      if (r?.loi || r?.huy) throw new Error(`${ten}: ${J(r)}`);
      await tx.commit();
      return r;
    } catch (e) { await tx.rollback(); throw e; }
  };
  // đơn gieo thẳng (dữ liệu cũ / hình quầy hôm nay không tạo): dòng [[product_id, sl, giá]]; cot = cột ghi đè
  let soDon = 0;
  const donTho = async (luc, ho, dong, cot = {}) => {
    const tong = dong.reduce((s, d) => s + d[1] * d[2], 0);
    const g = { discount: 0, total: tong, cash_amount: tong, transfer_amount: 0, status: 'completed', payment_status: 'paid', customer_phone: null, ...cot };
    const ten = Object.keys(g);
    const id = await ghi(`INSERT INTO pos_orders (code, customer_name, subtotal, shipping_fee, payment_method, created_at, ho_id, ${ten.join(', ')})
      VALUES (?, 'Khách Bí Mật', ?, 0, 'cash', ?, ?, ${ten.map(() => '?').join(', ')})`, [`DBC3-${++soDon}`, tong, luc, ho, ...ten.map((t) => g[t])]);
    for (const [p, sl, gia] of dong) {
      await db.run('INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)', [id, p, 'Món thử', sl, gia, sl * gia]);
    }
    return id;
  };
  const viTho = (sdt, loai, tien, luc, o = {}) => db.run(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, thuong, qua, order_id, payment_method, ho_id, created_at)
    VALUES (?, 'Khách Bí Mật', ?, ?, ?, ?, ?, ?, ?, ?)`, [sdt, loai, tien, o.thuong ?? 0, o.qua ?? 0, o.don ?? null, o.cach ?? null, o.ho ?? null, luc]);
  const thuNoTho = (don, cach, tien, luc) => db.run("INSERT INTO pos_order_log (order_id, loai, noi_dung, chi_tiet, nguoi, luc) VALUES (?, 'thu', 'Thu nợ', ?, 'admin', ?)", [don, J({ cach, so_tien: tien }), luc]);
  let soHoan = 0;
  const hoanTho = (don, cach, tien, luc) => db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, ?, ?, ?, '0937999999', ?, ?, 'admin', ?)`,
    [don, 9000 + (++soHoan), `DBC3-H${soHoan}`, luc.slice(0, 10), tien, cach, luc]);
  const hoanMatTho = (don, cach, tien, luc) => db.run("INSERT INTO pos_hoan_tien_mat (order_id, so_tien, ly_do_ma, ly_do, nguoi, luc, cach) VALUES (?, ?, 'khac', 'thử', 'admin', ?, ?)", [don, tien, luc, cach]);

  // ═══════════════════════════════ GIEO ═══════════════════════════════
  const id = {};
  await doan('gieo tiền', async () => {
    const G1 = await ghi(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
      VALUES ('Nạp 100k', 100000, 110000, 1, 0, '2026-11-30T08:00:00', '2026-11-30T08:00:00', 'thu')`);
    const P7 = await ghi("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('DBC3G7', 'Gói bảy', 100000, 'ly', 7, 1)");
    id.P7 = P7;
    const [k1, k2, k3, k4, k5] = [await khach(), await khach(), await khach(), await khach(), await khach()];
    // ── ngày 1, sáng: hộ 1 bán các đơn mà ngày 2 mới hoàn / huỷ / thu nợ ──
    datGio(D(1), '09:00:00');
    await phai('nạp tay 100.000', goi('POST', '/wallets/topup', { phone: k1, amount: 100000, payment_method: 'cash', ma_gui: maGui() }));
    const x1 = await ban('đơn sẽ hoàn tiền mặt', { customer_phone: k2, items: [mon(A)] });
    const x2 = await cu('đơn sẽ hoàn CK', { customer_phone: k2, items: [mon(A)], payment_method: 'transfer', transfer_amount: 30000 });
    const x3 = await ban('đơn sẽ hoàn vào ví', { customer_phone: k3, items: [mon(B)] });
    const xLe = await ban('khách lẻ sẽ huỷ', { items: [mon(A)] });
    const xSdt = await ban('khách có tài khoản sẽ huỷ', { customer_phone: k3, items: [mon(A)] });
    const xNo = await cu('đơn nợ', { customer_phone: k4, items: [mon(B)], payment_method: 'debt', debt_amount: 25000, due_date: '2026-12-31' });
    await donTho(`${D(1)}T10:00:00`, 1, [[A.id, 1, 40000]], { status: 'cancelled', cancelled_at: `${D(2)}T14:30:00` });   // huỷ KHÔNG mã (trước HUY-1): tiền trả tận tay ngày 2
    const xCk = await donTho(`${D(1)}T15:00:00`, 2, [[A.id, 1, 15000]], { cash_amount: 0, transfer_amount: 15000 });   // hộ 2: đơn nợ, khách trả nợ bằng CK ngày 2 (đường cũ)
    await thuNoTho(xCk, 'transfer', 15000, `${D(2)}T15:10:00`);
    await donTho(`${D(1)}T16:00:00`, 2, [[-P7, 1, 70000]], { status: 'cancelled', cancelled_at: `${D(2)}T15:20:00` });   // hộ 2: đơn mua gói huỷ không mã → tiền vào ví, két không ra
    // ── ngày 2, sáng: hộ 1 ──
    datGio(D(2), '09:00:00');
    await ban('lẻ tiền có tài khoản', { customer_phone: k5, items: [mon(L)] });   // 10.300 → thu 11.000, 700 vào ví
    await ban('khách để lại tiền thừa', { items: [mon(A)], cash_received: 37000, giu_tien_thoi: true });   // 30.000 + để lại 7.000
    await cu('bán CK', { customer_phone: k2, items: [mon(B)], payment_method: 'transfer', transfer_amount: 25000 });
    await cu('trả một phần ví', { customer_phone: k1, items: [mon(A)], payment_method: 'mixed', balance_amount: 20000, cash_amount: 10000 });
    await phai('nạp tay 50.000', goi('POST', '/wallets/topup', { phone: k1, amount: 50000, payment_method: 'cash', ma_gui: maGui() }));
    await phai('gói nạp', goi('POST', '/orders', { customer_name: 'K', items: [], payment_method: 'cash', customer_phone: k5, goi_nap_id: G1, cash_amount: 100000 }));
    await phai('trần thẻ KM', goi('PUT', '/gift-card/cai-dat', { pin: PIN, han_thang: 12, km_toi_da_thang: 10 }));
    const mg = (await phai('mệnh giá', goi('POST', '/gift-card/menh-gia', { pin: PIN, thu_tu: 0, ten: 'KM', khach_tra: 95000, vao_tk: 100000 }))).data.id;
    id.k2 = k2;
    id.banGift = async () => (await phai('bán gift', goi('POST', '/orders', { customer_name: 'K', items: [], payment_method: 'cash', customer_phone: k2,
      gift_card: { menh_gia_id: mg, so_luong: 1 }, cash_amount: 95000 }))).order;
    await id.banGift();   // thẻ CÒN hạn, chưa nhập — đứng tới cuối bài
    id.goi7 = await cu('mua gói', { customer_phone: k4, package_buy: { package_id: P7 }, cash_amount: 100000, items: [] });
    id.k4 = k4;
    const oThu = await ban('đơn thử', { items: [mon(A)] });
    await phai('đánh dấu thử', goi('PUT', `/orders/${oThu.id}/don-thu`, { pin: PIN }));
    id.kenh = await q('SELECT id, tien_to FROM pos_kenh ORDER BY id LIMIT 2');
    await db.run('UPDATE pos_kenh SET bat = 1');
    const san = (maSan) => phai('đơn sàn', goi('POST', '/kenh/don', { kenh_id: id.kenh[0].id, ma_san: maSan, items: [mon(A)], giam_quan: 0, ma_gui: maGui() }));
    await san('DBC3S1');
    // ── ngày 2, chiều: hộ 2 bán; đơn của hộ 1 bị hoàn / huỷ / thu nợ lúc này ──
    datGio(D(2), '15:00:00');
    await ban('hộ 2 bán', { items: [mon(A, 2)] });
    await donTho(`${D(2)}T15:30:00`, 2, [[-3000001, 1, 50000]], { cash_amount: 20000, transfer_amount: 30000 });   // hộ 2 bán gift nửa tiền mặt nửa CK
    await viTho(k1, 'topup', 60000, `${D(2)}T15:40:00`, { cach: 'transfer', ho: 2 });   // hộ 2 nạp tay bằng CK (đường cũ)
    await phai('thu nợ', goi('POST', `/orders/${xNo.id}/pay-debt`, { payment_method: 'cash' }));
    id.khongPin = await goi('PUT', `/orders/${xLe.id}/cancel`, { ly_do_ma: 'khach_doi_y' });   // DONVI-1b: ca T14
    await phai('huỷ khách lẻ', huy(xLe));
    await phai('huỷ có tài khoản', huy(xSdt));
    await hoan(x1, 12000, 'tien_mat');
    await hoan(x2, 9000, 'chuyen_khoan', { tai_khoan: { so_tk: '0123456789', ngan_hang: 'NH Bí Mật', ten: 'KHACH BI MAT' } });
    await hoan(x3, 5000, 'vao_vi');
    // ── ngày 3: chỉ có đơn không ra tiền mặt / CK (ví, sàn) → không dòng nào ──
    datGio(D(3), '09:00:00');
    await cu('trả hết bằng ví', { customer_phone: k1, items: [mon(A)], payment_method: 'balance', balance_amount: 30000 });
    await san('DBC3S2');
    // ── ngày 4: dữ liệu cũ chưa có hộ → hộ 1 mọi vế ──
    const cuNo = await donTho(`${D(4)}T10:00:00`, null, [[A.id, 1, 33000]]);
    await thuNoTho(cuNo, 'cash', 3000, `${D(4)}T11:00:00`);
    await viTho(k1, 'topup', 5000, `${D(4)}T16:00:00`);   // nạp tay cũ: không cách trả (= tiền mặt), không hộ
    await donTho(`${D(4)}T10:10:00`, null, [[-2000001, 1, 40000]]);
    await hoanTho(cuNo, 'tien_mat', 1000, `${D(4)}T17:00:00`);
    await hoanMatTho(cuNo, 'tien_mat', 2000, `${D(4)}T17:10:00`);
    await donTho(`${D(1)}T08:00:00`, null, [[A.id, 1, 6000]], { status: 'cancelled', cancelled_at: `${D(4)}T18:00:00` });
    // ── ngày 5: hộ 2 CHỈ có tiền ra (hoàn đơn ngày 4 của hộ 2) ──
    const h2 = await donTho(`${D(4)}T15:00:00`, 2, [[A.id, 1, 8000]], { cash_amount: 0, transfer_amount: 8000 });
    await hoanMatTho(h2, 'chuyen_khoan', 8000, `${D(5)}T09:00:00`);
    // ── ngày 9: đơn đã XOÁ hẳn (sổ thu nợ / sổ hoàn còn, không tra được hộ) → hộ 1, không rơi mất ──
    await thuNoTho(999999, 'cash', 4000, `${D(9)}T09:00:00`);
    await hoanTho(999999, 'tien_mat', 1500, `${D(9)}T10:00:00`);
    await hoanMatTho(999999, 'tien_mat', 500, `${D(9)}T10:05:00`);
    await donTho(`${D(16)}T10:00:00`, 2, [[-2000001, 1, 21000]], { status: 'cancelled', cancelled_at: `${D(17)}T10:00:00` });   // đơn NẠP huỷ kiểu cũ: trả tận tay ngày 17
  });

  await doan('gieo sàn chuyển', async () => {
    const [g1, g2] = id.kenh;
    const c = (kenhId, tuan, tien, luc) => db.run("INSERT INTO pos_kenh_chuyen (kenh_id, tuan_tu, so_tien, ghi_chu, nguoi, luc) VALUES (?, ?, ?, 'gọi 0937888888 Bí Mật', 'admin', ?)", [kenhId, tuan, tien, luc]);
    await c(g1.id, D(7), 500000, `${D(15)}T09:00:00`);
    await c(g1.id, D(7), 480000, `${D(16)}T20:30:00`);   // sửa lại: chỉ số này được dùng
    await c(g2.id, D(7), 120000, `${D(15)}T09:05:00`);
    await c(g1.id, D(14), 0, `${D(22)}T09:00:00`);   // sàn không chuyển đồng nào — vẫn là một số đã ghi
    await c(g1.id, '2026-11-30', 70000, `${D(8)}T09:00:00`);   // tuần bắt đầu 30.11: ngoài khoảng 1…28
  });

  await doan('gieo khách gửi', async () => {
    // thẻ đã nhập · thẻ huỷ mã · thẻ hết hạn: không còn là tiền khách gửi trong thẻ
    datGio(D(6), '09:00:00');
    const [t1, t2, t3] = [await id.banGift(), await id.banGift(), await id.banGift()];
    const maThe = async (o) => mot('SELECT id, ma FROM pos_gift_card WHERE order_id = ?', [o.id]);
    datGio(D(6), '15:00:00');
    await phai('nhập thẻ', goi('POST', '/gift-card/nhap', { ma: (await maThe(t1)).ma, phone: id.k2 }));
    await db.run('UPDATE pos_gift_card SET huy_luc = ? WHERE id = ?', [`${D(6)}T16:00:00`, (await maThe(t2)).id]);
    await db.run('UPDATE pos_gift_card SET het_han_nhap = ? WHERE id = ?', [`${D(20)}T23:59:59`, (await maThe(t3)).id]);
    // gói bảy lượt 100.000 của k4: lấy 2 lượt chiều ngày 6 (hộ 2)
    const cp = Number((await mot('SELECT id FROM pos_customer_packages WHERE order_id = ?', [id.goi7.id])).id);
    await cu('lấy gói', { customer_phone: id.k4, customer_package_id: cp, items: [mon(A, 2, { from_package: true })], cash_amount: 0 });
    // đơn CŨ mua hai gói hai lượt, giảm 19.997 → 100.003 = 50.001 + 50.002: gói một lấy đủ, gói hai lấy một
    const P2 = await ghi("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('DBC3G2', 'Gói hai', 60000, 'ly', 2, 1)");
    const g6 = await khach(), l7 = `${D(7)}T09:00:00`;
    const o6 = await donTho(l7, 1, [[-P2, 2, 60000]], { customer_phone: g6, discount: 19997, total: 100003, cash_amount: 100003 });
    const cpTho = (don, tong, da, tt) => ghi(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [g6, P2, don, tong, da, tt, l7, l7]);
    const c6a = await cpTho(o6, 2, 2, 'completed'), c6b = await cpTho(o6, 2, 1, 'active');
    for (const c of [c6a, c6a, c6b]) await donTho(`${D(8)}T09:00:00`, 1, [[A.id, 1, 0]], { customer_phone: g6, customer_package_id: c });
    // gói KHÔNG còn là tiền khách gửi: đã kết thúc · đơn mua đã huỷ mà sổ gói còn mở (dữ liệu hỏng) · lấy đủ mà trạng thái chưa đóng
    await cpTho(await donTho(l7, 1, [[-P2, 1, 60000]], { customer_phone: g6 }), 2, 0, 'cancelled');
    await cpTho(await donTho(l7, 1, [[-P2, 1, 60000]], { customer_phone: g6, status: 'cancelled', cancelled_at: l7, huy_ly_do_ma: 'khac' }), 2, 0, 'active');
    const cDu = await cpTho(await donTho(l7, 1, [[-P2, 1, 60000]], { customer_phone: g6 }), 2, 2, 'active');
    await donTho(`${D(8)}T10:00:00`, 1, [[A.id, 2, 0]], { customer_phone: g6, customer_package_id: cDu });
    await viTho(g6, 'qua_chao_mung', 20000, l7, { qua: 20000 });   // quà chào mừng 20.000 còn nguyên
  });

  await doan('gieo kho', async () => {
    const luc0 = `${D(10)}T07:00:00`;
    const nl = (ten) => ghi("INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc) VALUES (?, ?, 'g', 'g', 1, 2, '2026-11-30T08:00:00')", [ten, ten.toLowerCase()]);
    id.N1 = await nl('Cam DBC3'); id.N2 = await nl('Đá DBC3');
    const mo = (ten, gia) => ghi("INSERT INTO pos_products (code, name, category, price, is_active) VALUES (?, ?, 'tra', ?, 1)", [ten, ten, gia]);
    id.S = await mo('Nước cam sẵn', 30000); id.S3 = await mo('Cam mật ong sẵn', 35000); id.PT = await mo('Cam đá xay', 40000); id.S5 = await mo('Nước sẵn có cỡ', 30000);
    const pn = await ghi("INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc) VALUES ('PN', 'DBC3-PN', 'da_duyet', 'admin', ?, 'admin', ?)", [luc0, luc0]);
    for (const n of [id.N1, id.N2]) {
      const lo = await ghi('INSERT INTO kho_lo (nguyen_lieu_id, so_luong, han_dung, gia_von, phieu_id, tao_luc) VALUES (?, 100000, NULL, 2, ?, ?)', [n, pn, luc0]);
      await db.run("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, lo_id, so_luong, don_gia, loai, nguoi, luc) VALUES (?, ?, ?, 100000, 2, 'nhap', 'admin', ?)", [pn, n, lo, luc0]);
    }
    datGio(D(10), '08:00:00');
    await trongKho('công thức', async (tx) => {
      await kho.luuSanPham(tx, id.S, 'lam_san', null, [{ nguyen_lieu_id: id.N1, luong: 10 }], luc0, 30);
      await kho.luuSanPham(tx, id.S3, 'lam_san', null, [{ thanh_phan_id: id.S, luong: 1 }, { nguyen_lieu_id: id.N2, luong: 3 }], luc0, 30);   // món sẵn dùng món sẵn khác
      await kho.luuSanPham(tx, id.PT, 'pha_tai_cho', null, [{ thanh_phan_id: id.S, luong: 2 }, { nguyen_lieu_id: id.N2, luong: 50 }], luc0);   // câu hỏi của Chi Mai: món pha có thành phần làm sẵn
      await kho.luuSanPham(tx, id.S5, 'lam_san', null, [{ nguyen_lieu_id: id.N1, luong: 10 }], luc0, 30);
    });
    await db.run("INSERT INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, 'lon', 40000, 1.5)", [id.S5]);
    const pha = (m, so) => trongKho('pha', (tx) => kho.taoPhieuXuat(tx, { mon: [{ san_pham_id: m, so_phan: so }], nguoi: 'admin', tuDuyet: true, luc: getNow(), lucLam: getNow() }));
    const boDi = (suCo, m, so) => trongKho(suCo, (tx) => phatSinh.taoPhatSinh(tx, { suCo, muc: [{ san_pham_id: m, luong: so }], ghiChu: 'thử', nguoi: 'admin', quanLy: true, vaiTro: 'owner', luc: getNow() }));
    const banKho = async (p, sl, them = {}) => {
      const items = [{ product_id: p, quantity: sl, ...them }];
      const r = await phai('bán món kho, tính thử', goi('POST', '/orders/tinh-thu', { items }));
      return (await phai('bán món kho', goi('POST', '/orders', { customer_name: 'K', payment_method: 'cash', items, cash_amount: r.total }))).order;
    };
    // món S: pha 100 · S3 dùng 8 · bán 5 · bán 2 rồi huỷ (hàng về) · bán 3 rồi huỷ, đồ đã pha bỏ · làm lại 1 · hỏng 4 · đổ vỡ 2 · hết hạn 6 · nội bộ 1 · khác 3 · kiểm kê thiếu 7 (ngày 11), dư 2 (ngày 12)
    await pha(id.S, 100);
    await pha(id.S3, 8);
    datGio(D(10), '09:00:00');
    const o5 = await banKho(id.S, 5);
    await phai('huỷ, hàng về', huy(await banKho(id.S, 2)));
    const oBo = await banKho(id.S, 3);
    await phai('huỷ, đồ bỏ', huy(oBo));
    // quầy chỉ hỏi "đồ đã pha" ở đơn giao / đơn sàn: đưa phiếu bán về lúc chưa huỷ rồi gọi đúng hàm huỷ với lựa chọn "bỏ đi"
    await db.run("UPDATE kho_phieu SET trang_thai = 'da_duyet', huy_luc = NULL, nguoi_huy = NULL, ly_do = NULL WHERE don_hang_id = ?", [oBo.id]);
    await trongKho('đồ bỏ', async (tx) => { await R('kho', 'banHang.js').huyPhieuBan(tx, oBo.id, { doDaPha: 'bo_di', nguoi: 'admin', luc: getNow(), lyDo: 'thử' }); });
    const dongO5 = Number((await mot('SELECT id FROM pos_order_items WHERE order_id = ?', [o5.id])).id);
    await trongKho('làm lại', (tx) => lamLai.tao(tx, { orderId: o5.id, dong: [{ dong_id: dongO5, so_ly: 1, ly_do: 'lam_do', ghi_chu: null }], user: { username: 'admin', role: 'owner', id: chu.id }, luc: getNow() }));
    for (const [s, n] of [['hong', 4], ['do_vo', 2], ['het_han', 6], ['noi_bo', 1], ['khac', 3]]) await boDi(s, id.S, n);
    // món có cỡ: pha 20, bán 2 ly cỡ lớn (hệ số 1,5 → trừ 3 phần), rồi bán 1 ly lúc bật "Bán không kiểm kho" (không trừ)
    await pha(id.S5, 20);
    await banKho(id.S5, 2, { co: 'lon' });
    await datCaiDat('ban_khong_kiem_kho', '1');
    await banKho(id.S5, 1);
    await datCaiDat('ban_khong_kiem_kho', '0');
    const kiem = (thuc) => trongKho('kiểm kê', async (tx) => kiemKe.chinhTay(tx, { than: { san_pham_id: id.S, thuc, moc: await kiemKe.docMoc(tx), moc_luc: getNow() }, nguoi: 'admin', luc: getNow(), maGui: maGui(), lyDo: 'đếm lại' }));
    datGio(D(11), '21:00:00');
    await kiem(60);   // máy: 100 − 8 − 5 − 3 − 1 − 4 − 2 − 6 − 1 − 3 = 67
    datGio(D(12), '21:00:00');
    await kiem(62);
    // câu hỏi của Chi Mai: bán 3 ly món pha có thành phần làm sẵn — chiều ngày 13, hộ 2
    datGio(D(13), '15:00:00');
    await banKho(id.PT, 3);
    // gieo thẳng: xin 23:50 ngày 14 duyệt 00:10 ngày 15 · chờ duyệt · đã huỷ · dòng nguyên liệu của cùng phiếu hỏng — chỉ dòng món của phiếu đầu được vào, ngày 15
    const phieu = (tt, tao, duyet) => ghi("INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc, su_co) VALUES ('PS', ?, ?, 'admin', ?, 'admin', ?, 'hong')", [`DBC3-${ngauNhien()}`, tt, tao, duyet]);
    const dong = (p, cot, m, sl) => db.run(`INSERT INTO kho_phieu_dong (phieu_id, ${cot}, so_luong, loai, nguoi, luc) VALUES (?, ?, ?, 'phat_sinh', 'admin', '2026-12-15T00:10:00')`, [p, m, sl]);
    const dem = await phieu('da_duyet', `${D(14)}T23:50:00`, `${D(15)}T00:10:00`);
    await dong(dem, 'san_pham_id', id.S3, -2); await dong(dem, 'san_pham_id', id.S3, -1); await dong(dem, 'nguyen_lieu_id', id.N1, -500);
    for (const tt of ['cho_duyet', 'huy']) await dong(await phieu(tt, `${D(15)}T09:00:00`, `${D(15)}T09:00:00`), 'san_pham_id', id.S3, -99);
  });

  // ═══════════════════════════════ ĐỌC ═══════════════════════════════
  datGio(D(28), '12:00:00');
  const keo = async (cua, tu = TU, den = DEN) => {   // đúng đường cửa thật: câu đọc → danh sách trắng (duong.js)
    const c = T.CUA.find((x) => x.cua === cua);
    if (!DOC[cua] || !c) return [];
    return T.theoTruong(cua, await DOC[cua](db, c.ngay ? { tu, den } : {}));
  };
  const tim = (ds, ma) => ds.find((d) => d.ma === ma) || null;
  const cot = (d, ...t) => (d ? t.map((x) => d[x]) : null);
  const xepMa = (ds) => [...ds].sort((a, b) => (a.ma < b.ma ? -1 : 1));
  const COT_TIEN = ['ban', 'thu_no', 'nap', 'tra_ra', 'rong'];
  /** So Σ mọi hộ của `tien` với Đối soát từng ngày × cách → [số lần so, tổng đồng lệch, ca lệch đầu]. */
  const soDoiSoat = async (tien, ngay) => {
    let lan = 0, lech = 0, dau = null;
    for (const n of ngay) {
      for (const [cach, goc2] of [['tien_mat', 'cash'], ['chuyen_khoan', 'transfer']]) {
        const s = await doiSoat.tienTheoSo(n, n, goc2), m = tien.filter((d) => d.ngay === n && d.cach === cach), tg = (c) => m.reduce((t, d) => t + d[c], 0);
        const l = Math.abs(tg('ban') + tg('nap') - s.ban - s.nap_vi) + Math.abs(tg('thu_no') - s.thu_no) + Math.abs(tg('tra_ra') - s.tra_ra) + Math.abs(tg('rong') - s.rong);
        if (l && !dau) dau = [n, cach, m, s];
        lan++; lech += l;
      }
    }
    return [lan, lech, dau];
  };

  muc('[T] /tien — tiền vào / ra theo ngày × hộ × cách');
  await doan('T', async () => {
    const tien = await keo('/tien');
    const t = (ngay, ho, cach) => cot(tim(tien, `tien:${D(ngay)}:${ho}:${cach}`), ...COT_TIEN);
    const c = T.CUA.find((x) => x.cua === '/tien');
    k('T0 cửa có trong danh sách, theo ngày, trường BẰNG danh sách tay', c?.ngay === true && bang(c.truong, ['ma', 'ngay', 'ho', 'cach', ...COT_TIEN]), J(c));
    // bán: 11.000 (10.300 tròn lên, 700 vào ví) + 37.000 (30.000 + khách để lại 7.000) + 10.000 (phần tiền mặt của đơn trả một phần ví) + 100.000 (mua gói) = 158.000; đơn thử, đơn sàn 0
    // nạp: 50.000 nạp tay + 100.000 gói nạp + 95.000 gift = 245.000 · trả ra: 30.000 khách lẻ huỷ + 40.000 huỷ không mã + 12.000 hoàn = 82.000; huỷ có tài khoản và hoàn vào ví không ra két
    k('T1 ngày 2 · hộ 1 · tiền mặt: bán 158.000, thu nợ 25.000, nạp 245.000, trả ra 82.000 → ròng 346.000 (đơn hộ 1 hoàn / huỷ / thu nợ lúc hộ 2 đang bán vẫn tính cho hộ 1)',
      bang(t(2, 1, 'tien_mat'), [158000, 25000, 245000, 82000, 346000]), J(t(2, 1, 'tien_mat')));
    k('T2 ngày 2 · hộ 1 · chuyển khoản: bán 25.000, hoàn chuyển khoản 9.000 → ròng 16.000', bang(t(2, 1, 'chuyen_khoan'), [25000, 0, 0, 9000, 16000]), J(t(2, 1, 'chuyen_khoan')));
    k('T3 ngày 2 · hộ 2 · tiền mặt: bán 60.000, nạp 20.000 (nửa tiền mặt của gift) → ròng 80.000; không nhận khoản trả ra nào của hộ 1; đơn mua gói huỷ không mã của hộ 2 không ra két',
      bang(t(2, 2, 'tien_mat'), [60000, 0, 20000, 0, 80000]), J(t(2, 2, 'tien_mat')));
    k('T4 ngày 2 · hộ 2 · chuyển khoản: thu nợ 15.000, nạp 30.000 (gift) + 60.000 (nạp tay ghi hộ 2) = 90.000 → ròng 105.000', bang(t(2, 2, 'chuyen_khoan'), [0, 15000, 90000, 0, 105000]), J(t(2, 2, 'chuyen_khoan')));
    // ngày 1 hộ 1 tiền mặt: 30.000 + 25.000 + 30.000 (khách lẻ) + 30.000 (có tài khoản) + 40.000 (huỷ không mã) + 6.000 (không hộ) = 161.000; đơn nợ 25.000 thu ngày 2 nên ngày 1 = 0
    k('T5 ngày 1 · hộ 1 · tiền mặt: bán 161.000 (đơn ngày 2 mới huỷ vẫn ở ngày bán; đơn nợ thu ngày 2 = 0 ở ngày bán), nạp tay 100.000', bang(t(1, 1, 'tien_mat'), [161000, 0, 100000, 0, 261000]), J(t(1, 1, 'tien_mat')));
    k('T6 ngày 1 · còn lại: hộ 1 CK 30.000; hộ 2 tiền mặt 70.000 (đơn mua gói); hộ 2 CK không có dòng (đơn nợ trả bằng CK ngày 2)', bang(t(1, 1, 'chuyen_khoan'), [30000, 0, 0, 0, 30000])
      && bang(t(1, 2, 'tien_mat'), [70000, 0, 0, 0, 70000]) && t(1, 2, 'chuyen_khoan') === null, J([t(1, 1, 'chuyen_khoan'), t(1, 2, 'tien_mat'), t(1, 2, 'chuyen_khoan')]));
    k('T7 ngày 3 chỉ có đơn trả ví, đơn sàn → KHÔNG dòng nào', tien.length > 0 && !tien.some((d) => d.ngay === D(3)), J(tien.filter((d) => d.ngay === D(3))));
    // ngày 4: bán 33.000 − 3.000 (thu nợ sau) = 30.000 · thu nợ 3.000 · nạp 5.000 + 40.000 · ra 1.000 + 2.000 + 6.000
    k('T8 ngày 4 — dữ liệu cũ KHÔNG ghi hộ: mọi vế (bán, thu nợ, nạp tay, đơn nạp, ba loại trả ra) về hộ 1: 30.000 · 3.000 · 45.000 · 9.000 → 69.000', bang(t(4, 1, 'tien_mat'), [30000, 3000, 45000, 9000, 69000]), J(t(4, 1, 'tien_mat')));
    k('T9 ngày 5 hộ 2 chỉ có tiền trả ra bằng chuyển khoản 8.000 → vẫn có dòng, ròng −8.000', bang(t(5, 2, 'chuyen_khoan'), [0, 0, 0, 8000, -8000]) && tien.filter((d) => d.ngay === D(5)).length === 1, J(tien.filter((d) => d.ngay === D(5))));
    k('T9b ngày 9: đơn đã XOÁ hẳn, sổ thu nợ 4.000 và sổ hoàn 1.500 + 500 còn → vào hộ 1, không rơi mất', bang(t(9, 1, 'tien_mat'), [0, 4000, 0, 2000, 2000]), J(t(9, 1, 'tien_mat')));
    const [lan, lech, dau] = await soDoiSoat(tien, Array.from({ length: 28 }, (_, i) => D(i + 1)));
    k('T10 mỗi ngày × cách (28 × 2): Σ hai hộ = Đối soát POS từng cột — bán + nạp = bán + nạp ví, thu nợ, trả ra, ròng', tien.length > 8 && lan === 56 && lech === 0, J(dau));
    k('T11 mỗi dòng: ròng = bán + thu nợ + nạp − trả ra; cách chỉ tien_mat / chuyen_khoan; mã không trùng; ngày trong khoảng', tien.length > 0 && tien.every((d) => d.rong === d.ban + d.thu_no + d.nap - d.tra_ra
      && ['tien_mat', 'chuyen_khoan'].includes(d.cach) && d.ma === `tien:${d.ngay}:${d.ho}:${d.cach}` && d.ngay >= TU && d.ngay <= DEN) && new Set(tien.map((d) => d.ma)).size === tien.length);
    k('T14 huỷ đơn hộ 1 lúc hộ 2 đang bán mà không gõ PIN → 409 DON_HO_KHAC, chưa ghi gì (số T1 vẫn đủ một lần huỷ)', id.khongPin?.status === 409 && id.khongPin?.code === 'DON_HO_KHAC', J(id.khongPin));
    k('T13 đơn nạp 21.000 huỷ kiểu cũ: ngày bán nằm ở nạp, ngày trả nằm ở trả ra (không trừ lẫn vào nạp)', bang([t(16, 2, 'tien_mat'), t(17, 2, 'tien_mat')], [[0, 0, 21000, 0, 21000], [0, 0, 0, 21000, -21000]]),
      J([t(16, 2, 'tien_mat'), t(17, 2, 'tien_mat')]));
    const n2 = await keo('/tien', D(2), D(2));
    k('T12 kéo riêng ngày 2 = đúng các dòng ngày 2 của lần kéo rộng (4 dòng)', n2.length === 4 && bang(xepMa(n2), xepMa(tien.filter((d) => d.ngay === D(2)))), J(n2.map((d) => d.ma)));
  });

  muc('[S] /san-ve — tiền sàn đã chuyển, số mới nhất mỗi kênh × tuần');
  await doan('S', async () => {
    const ds = await keo('/san-ve');
    const c = T.CUA.find((x) => x.cua === '/san-ve');
    const [g1, g2] = (id.kenh || [{}, {}]).map((x) => x.tien_to);
    k('S0 cửa có trong danh sách, theo ngày, trường BẰNG danh sách tay', c?.ngay === true && bang(c.truong, ['ma', 'kenh', 'tuan_tu', 'tuan_den', 'so_tien', 'ngay_ghi']), J(c));
    k('S1 kênh 1 tuần 7.12: ghi 500.000 rồi sửa 480.000 → MỘT dòng 480.000, ngày ghi 16.12, tuần tới 13.12', bang(tim(ds, `sv:${g1}:${D(7)}`), { ma: `sv:${g1}:${D(7)}`, kenh: g1, tuan_tu: D(7), tuan_den: D(13), so_tien: 480000, ngay_ghi: D(16) }), J(ds));
    k('S2 kênh 2 cùng tuần: dòng riêng 120.000', tim(ds, `sv:${g2}:${D(7)}`)?.so_tien === 120000 && g1 !== g2, J(ds));
    k('S3 đúng 3 dòng: tuần ghi 0 đồng vẫn có dòng; tuần bắt đầu 30.11 ngoài khoảng 1…28 không vào', ds.length === 3 && tim(ds, `sv:${g1}:${D(14)}`)?.so_tien === 0, J(ds));
    k('S4 lọc theo NGÀY ĐẦU TUẦN: kéo 8…14 → chỉ tuần 14.12', bang((await keo('/san-ve', D(8), D(14))).map((d) => d.tuan_tu), [D(14)]));
  });

  muc('[G] /giu-khach — quán đang giữ của khách');
  await doan('G', async () => {
    const gk = await keo('/giu-khach');
    const c = T.CUA.find((x) => x.cua === '/giu-khach');
    k('G0 cửa có trong danh sách, KHÔNG cần ngày, trường BẰNG danh sách tay', c?.ngay === false && bang(c.truong, ['ma', 'ngay', 'tien_nap', 'thuong_nap', 'qua', 'gift_chua_nhap', 'goi_chua_lay']), J(c));
    k('G1 đúng MỘT dòng, mã và ngày = hôm nay (giờ quán)', gk.length === 1 && gk[0].ma === `gk:${D(28)}` && gk[0].ngay === D(28), J(gk));
    // tiền nạp: k1 +100.000 − 20.000 + 50.000 + 60.000 − 30.000 + 5.000 = 165.000 · k5 700 lẻ + 100.000 gói nạp · k3 30.000 huỷ + 5.000 hoàn · k2 thẻ đã nhập 95.000 → 395.700
    k('G2 tiền nạp 395.700 · thưởng 10.000 (gói nạp) + 5.000 (thẻ khuyến mãi) = 15.000 · quà 20.000', bang(cot(gk[0], 'tien_nap', 'thuong_nap', 'qua'), [395700, 15000, 20000]), J(gk));
    const gh = (await doiSoat.soSach(D(28), D(28))).giu_ho;
    k('G3 ba số đầu BẰNG Báo cáo › Sổ sách › "Quán đang giữ hộ khách"', bang(cot(gk[0], 'tien_nap', 'thuong_nap', 'qua'), [gh.tien_nap, gh.thuong_nap, gh.qua_chao_mung]), J([gk, gh]));
    k('G4 gift chưa nhập = 95.000: một thẻ còn hạn (tiền khách TRẢ, không phải 100.000 vào ví); thẻ đã nhập, đã huỷ mã, hết hạn không tính', gk[0]?.gift_chua_nhap === 95000, J(gk));
    // gói bảy lượt đã lấy 2: 100.000 − 28.572 = 71.428 · gói hai (50.002, đứng SAU gói một đã xong) đã lấy 1: 50.002 − 25.001 = 25.001
    k('G5 gói chưa lấy = 71.428 + 25.001 = 96.429; gói đã kết thúc, gói của đơn mua đã huỷ, gói lấy đủ không tính', gk[0]?.goi_chua_lay === 96429, J(gk));
    const gg = await keo('/goi'), dt = await keo('/doanh-thu');
    const tong = gg.reduce((s, x) => s + x.gia_tri, 0), tienGoi = dt.reduce((s, x) => s + x.tien_goi, 0);
    k('G6 đủ từng đồng: Σ /goi (giao + trả lại + hết quyền) + gói chưa lấy = Σ tiền gói = 100.000 + 100.003 + 60.000 + 60.000 = 320.003', tong + (gk[0]?.goi_chua_lay ?? 0) === tienGoi && tienGoi === 320003, `${tong} ${gk[0]?.goi_chua_lay} ${tienGoi}`);
    const con = (da) => (T.goiChuaLay ? T.goiChuaLay({ tien: 100001, tong: 2, da_giao: da }) : null);
    k('G7 phép còn lại: chưa lấy lượt nào = đủ tiền; lấy đủ = 0; sổ ghi quá số lượt (dữ liệu cũ sai) = 0, không âm', bang([0, 1, 2, 3].map(con), [100001, 50000, 0, 0]), J([0, 1, 2, 3].map(con)));
  });

  muc('[M] /mon-bo — món làm sẵn bỏ đi');
  await doan('M', async () => {
    const mb = await keo('/mon-bo');
    const c = T.CUA.find((x) => x.cua === '/mon-bo');
    const so = (ngay, m, loai) => tim(mb, `mb:${D(ngay)}:${m}:${loai}`)?.so_phan ?? null;
    k('M0 cửa có trong danh sách, theo ngày, trường BẰNG danh sách tay', c?.ngay === true && bang(c.truong, ['ma', 'ngay', 'mon_id', 'mon', 'loai', 'so_phan']), J(c));
    k('M1 hỏng 4 + đổ vỡ 2 = 6 phần loại hong', so(10, id.S, 'hong') === 6, J(mb));
    k('M2 hết hạn 6 · nội bộ 1 · khác 3 (8 phần làm thành phần của món sẵn khác KHÔNG lẫn vào khac)', bang(['het_han', 'noi_bo', 'khac'].map((l) => so(10, id.S, l)), [6, 1, 3]), J(mb));
    k('M3 làm lại 1 ly + đồ đã pha bỏ của đơn huỷ 3 = 4 phần loại lam_lai; bán thường và đơn huỷ hàng về KHÔNG vào', so(10, id.S, 'lam_lai') === 4, J(mb));
    k('M4 kiểm kê: ngày 11 thiếu 7 → 7 (dương); ngày 12 dư 2 → −2', so(11, id.S, 'kiem_ke') === 7 && so(12, id.S, 'kiem_ke') === -2, J(mb));
    k('M5 theo ngày DUYỆT (xin 23:50 ngày 14, duyệt 00:10 ngày 15), nhiều dòng một phiếu cộng lại = 3; phiếu chờ duyệt / đã huỷ, dòng nguyên liệu không vào', so(15, id.S3, 'hong') === 3 && so(14, id.S3, 'hong') === null, J(mb));
    k('M6 đúng 8 dòng, mỗi dòng có tên món; loại chỉ trong sáu loại', mb.length === 8 && mb.every((d) => d.mon && ['hong', 'het_han', 'noi_bo', 'khac', 'lam_lai', 'kiem_ke'].includes(d.loai))
      && tim(mb, `mb:${D(10)}:${id.S}:hong`)?.mon === 'Nước cam sẵn', J(mb));
    k('M7 kéo riêng ngày 11 → đúng một dòng', bang((await keo('/mon-bo', D(11), D(11))).map((d) => d.ma), [`mb:${D(11)}:${id.S}:kiem_ke`]));
    // khớp tồn: Σ số phần ra (một lần mỗi phiếu) − Σ bán − Σ bỏ − Σ dùng làm thành phần = tồn POS
    const pc = await keo('/pha-che'), bn = await keo('/ban'), ton = (await kho.docTon(db, getNow())).thanh_pham;
    const khop = (m) => {
      const ra = [...new Map(pc.filter((d) => d.mon_id === m).map((d) => [d.so_phieu, d.so_ra])).values()].reduce((s, n) => s + n, 0);
      const bo = mb.filter((d) => d.mon_id === m).reduce((s, d) => s + d.so_phan, 0), dung = pc.filter((d) => d.tp_mon_id === m).reduce((s, d) => s + d.luong, 0);
      return [ra, bn.filter((d) => d.mon_id === m).reduce((s, d) => s + d.so_ly, 0), bo, dung, ton.find((x) => x.san_pham_id === m)?.ton];
    };
    const s = khop(id.S), s5 = khop(id.S5);
    k('M8 khớp tồn món S: ra 100 − bán 5 − bỏ 25 − dùng làm thành phần 8 = tồn 62', bang(s, [100, 5, 25, 8, 62]), J(s));   // bỏ: 6 + 6 + 1 + 3 + 4 + 7 − 2 = 25
    const phan5 = bn.filter((d) => d.mon_id === id.S5).reduce((s, d) => s + d.so_ly * d.he_so_co, 0);
    k('M8b CHIMAI-4: nhân hệ số cỡ thì hết lệch vì cỡ — 2 ly × 1,5 + 1 ly = 4 phần, trừ 1 ly "Bán không kiểm kho" = 3 phần kho đã trừ (20 → 17)', phan5 === 4, J(bn.filter((d) => d.mon_id === id.S5)));
    k('M9 hai lệch ĐÃ BIẾT, hợp đồng ghi rõ, không nắn số: 2 ly cỡ lớn (hệ số 1,5) trừ 3 phần, 1 ly bán lúc "Bán không kiểm kho" không trừ → 20 − 3 ly mà tồn 17 vì 3 phần + 0', bang(s5, [20, 3, 0, 0, 17]), J(s5));
  });

  muc('[Q] Câu hỏi của Chi Mai: món pha tại chỗ có thành phần là món làm sẵn');
  await doan('Q', async () => {
    const th = await keo('/tieu-hao', D(13), D(13)), ct = await keo('/cong-thuc');
    // 1 ly = 2 phần Nước cam sẵn (mỗi phần 10 g Cam) + 50 g Đá → 20 g Cam + 50 g Đá; bán 3 ly → 60 g + 150 g
    k('Q1 bán 3 ly → /tieu-hao loại ban có ĐỦ nguyên liệu thô của cả thành phần: Cam 60 g, Đá 150 g', bang([id.N1, id.N2].map((n) => tim(th, `th:${D(13)}:2:${n}:ban`)?.luong), [60, 150]), J(th));
    k('Q2 /cong-thuc của món đó cũng đã mở thành phần: 20 g Cam + 50 g Đá một ly', bang([id.N1, id.N2].map((n) => ct.find((d) => d.mon_id === id.PT && d.ma_nl === n)?.luong), [20, 50]), J(ct.filter((d) => d.mon_id === id.PT)));
    k('Q3 lô của món làm sẵn KHÔNG bị trừ khi bán món pha đó (tồn Nước cam sẵn vẫn 62)', (await kho.docTon(db, getNow())).thanh_pham.find((x) => x.san_pham_id === id.S)?.ton === 62);
  });

  // ═══ N · bộ đơn ngẫu nhiên: tháng 10, gieo thẳng; sổ tay của bộ gieo giữ số mong đợi theo ngày × hộ × cách ═══
  muc(`[N] Ngẫu nhiên — hạt ${HAT} (chạy lại: --hat ${HAT})`);
  await doan('N', async () => {
    let x = HAT;
    const rnd = () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const nguyen = (a, b) => a + Math.floor(rnd() * (b - a + 1)), chon = (ds) => ds[nguyen(0, ds.length - 1)];
    const N = (n) => `2026-10-${String(n).padStart(2, '0')}`, SO_NGAY = 20, SO_DON = 400;
    const HINH = ['thuong', 'nap', 'gift', 'goi', 'thu', 'no', 'huy_cu', 'huy_goi_cu', 'huy_ma', 'hoan', 'nap_tay'];
    const so = new Map();
    const cong = (ngay, ho, cach, c, n) => {
      if (!n) return;
      const ma = `tien:${ngay}:${ho ?? 1}:${cach}`;
      const g = so.get(ma) || { ban: 0, thu_no: 0, nap: 0, tra_ra: 0 };
      g[c] += n; so.set(ma, g);
    };
    let donDem = 0;
    for (let i = 0; i < SO_DON; i++) {
      const n1 = nguyen(1, SO_NGAY), n2 = Math.min(SO_NGAY, n1 + nguyen(0, 4)), ho = chon([1, 1, 2, 2, null]), luc = `${N(n1)}T${String(nguyen(6, 18)).padStart(2, '0')}:00:00`, luc2 = `${N(n2)}T20:00:00`;
      const loai = HINH[i % HINH.length];
      if (loai === 'nap_tay') {
        const cach = chon(['cash', 'transfer', null]), n = nguyen(1, 500) * 1000;
        await viTho('0937777777', 'topup', n, luc, { cach, ho });
        cong(N(n1), ho, cach === 'transfer' ? 'chuyen_khoan' : 'tien_mat', 'nap', n);
        continue;
      }
      donDem++;
      const laNap = ['nap', 'gift'].includes(loai);
      const tm = chon([0, 1, 1]) * nguyen(1000, 200000), ck = chon([0, 0, 1]) * nguyen(1000, 200000);
      const tron = laNap || !tm ? 0 : chon([0, 0, 700, -300]), thoi = laNap || !tm || tron ? 0 : chon([0, 0, 5000]);
      const sp = loai === 'nap' ? -2000001 : loai === 'gift' ? -3000001 : ['goi', 'huy_goi_cu'].includes(loai) ? -id.P7 : A.id;
      const huyLoai = ['huy_cu', 'huy_goi_cu', 'huy_ma', 'thu'].includes(loai);
      const don = await donTho(luc, ho, [[sp, 1, tm + ck]], { cash_amount: tm, transfer_amount: ck, lam_tron: tron, tien_thoi: thoi, status: huyLoai ? 'cancelled' : 'completed',
        cancelled_at: huyLoai ? luc2 : null, huy_ly_do_ma: loai === 'huy_ma' ? 'khac' : loai === 'thu' ? 'don_thu' : null });
      const coNo = ['no', 'thu'].includes(loai), noTm = coNo ? Math.floor(tm / 3) : 0, noCk = coNo ? Math.floor(ck / 2) : 0;
      if (noTm) await thuNoTho(don, 'cash', noTm, luc2);
      if (noCk) await thuNoTho(don, 'transfer', noCk, luc2);
      if (loai === 'thu') continue;   // đơn thử: không vế nào
      const c = laNap ? 'nap' : 'ban';
      cong(N(n1), ho, 'tien_mat', c, tm + tron + thoi - noTm); cong(N(n1), ho, 'chuyen_khoan', c, ck - noCk);
      cong(N(n2), ho, 'tien_mat', 'thu_no', noTm); cong(N(n2), ho, 'chuyen_khoan', 'thu_no', noCk);
      if (loai === 'huy_cu') { cong(N(n2), ho, 'tien_mat', 'tra_ra', tm + tron + thoi); cong(N(n2), ho, 'chuyen_khoan', 'tra_ra', ck); }
      if (loai === 'huy_ma' || loai === 'hoan') {
        const cach = chon(loai === 'hoan' ? ['tien_mat', 'chuyen_khoan', 'vao_vi'] : ['tien_mat', 'chuyen_khoan']), n = nguyen(1000, 90000);
        await (loai === 'hoan' ? hoanTho : hoanMatTho)(don, cach, n, luc2);
        if (cach !== 'vao_vi') cong(N(n2), ho, cach, 'tra_ra', n);
      }
    }
    const tien = await keo('/tien', N(1), N(SO_NGAY));
    const mong = [...so.entries()], theo = new Map(tien.map((d) => [d.ma, d]));
    const sai = mong.filter(([ma, g]) => { const d = theo.get(ma); return !d || ['ban', 'thu_no', 'nap', 'tra_ra'].some((c) => d[c] !== g[c]) || d.rong !== g.ban + g.thu_no + g.nap - g.tra_ra; });
    k(`N1 ${donDem} đơn + nạp tay, ${mong.length} dòng ngày × hộ × cách: từng cột BẰNG sổ tay của bộ gieo, không thừa dòng nào`, donDem >= 300 && mong.length > 40 && !sai.length && tien.length === mong.length,
      J([tien.length, sai.slice(0, 2).map(([ma, g]) => [ma, g, theo.get(ma)])]));
    const [lan, lech, dau] = await soDoiSoat(tien, Array.from({ length: SO_NGAY }, (_, i) => N(i + 1)));
    k(`N2 mỗi ngày × cách (${lan} lần so): Σ mọi hộ lệch Đối soát POS 0 đồng`, tien.length > 0 && lan === 40 && lech === 0, J([lech, dau]));
  });

  muc('[C] Không dữ liệu cá nhân · chỉ đọc · hợp đồng');
  await doan('C', async () => {
    const het = [];
    for (const c of T.CUA) het.push(...await keo(c.cua, '2026-10-01', DEN));
    const chuoi = J(het);
    k('C1 đủ mười sáu cửa (bản 5); không SĐT / tên khách / ghi chú sàn / tài khoản ngân hàng nào', T.CUA.length === 16 && !/Bí Mật|BI MAT|0937\d{6}|0123456789/.test(chuoi) && !SDT.some((s) => chuoi.includes(s)), T.CUA.length);
    const md = doc(path.join(MAY_CHU, '..', 'HOP_DONG_CHI_MAI.md')) || doc(path.join(GOC, 'HOP_DONG_CHI_MAI.md'));
    const phan = md.split('## Tiền mặt và tiền tài khoản')[1]?.split('\n## ')[0] || '';
    k('C2 hợp đồng (nay bản 5) có mục "Tiền mặt và tiền tài khoản": không phải số dư ngân hàng, không có tiền quán chi ngoài POS, tiền sàn chỉ biết theo tuần', /^PHIEN_BAN: 5$/m.test(md)
      && /KHÔNG phải số dư ngân hàng/.test(phan) && /chi ngoài POS/.test(phan) && /theo TUẦN/.test(phan));
    k('C3 hợp đồng trả lời câu hỏi món pha có thành phần làm sẵn (kèm cảnh báo đếm hai lần nguyên liệu), và ghi lý do tồn lệch (hệ số cỡ, bán không kiểm kho)', /món pha tại chỗ có thành phần là món làm sẵn/i.test(md)
      && /đếm hai lần/.test(md) && /hệ số cỡ/.test(md) && /Bán không kiểm kho/.test(md));
    const ma = ['duLieu.js', 'tinh.js'].map((f) => doc(path.join(MAY_CHU, 'chimai', f))).join('\n').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    k('C4 hai file đọc không có câu ghi nào; tiền mặt / CK chỉ lấy qua cauDongTienSo, không tự đọc sổ thu nợ / sổ hoàn tiền mặt / ngày huỷ', /cauDongTienSo\(/.test(ma)
      && !/\b(INSERT|UPDATE|DELETE|REPLACE)\s/.test(ma) && !/pos_order_log|pos_hoan_tien_mat|cancelled_at/.test(ma));
  });

  if (V2) {
    muc('[K5] chín cửa bản 2: code cũ và code đang thử trên CÙNG kho');
    await doan('K5', async () => {
      const cuDoc = require(path.join(V2, 'chimai', 'duLieu.js')).DOC, cuT = require(path.join(V2, 'chimai', 'tinh.js'));
      const hinh = (ds) => ds.map((c) => [c.cua, c.ngay, c.truong]);
      k('K5 bản cũ có đúng chín cửa; bản mới giữ đủ chín cửa đó, đúng tên + trường', cuT.CUA.length === 9 && bang(hinh(cuT.CUA), hinh(T.CUA.filter((c) => cuT.CUA.some((x) => x.cua === c.cua)))));
      for (const c of cuT.CUA) {
        const a = xepMa(cuT.theoTruong(c.cua, await cuDoc[c.cua](db, { tu: '2026-10-01', den: DEN }))), b = xepMa(await keo(c.cua, '2026-10-01', DEN));
        k(`K5 ${c.cua}: ${a.length} dòng y hệt`, a.length > 0 && bang(a, b), J([a.length, b.length]));
      }
    });
  }

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.log('  ✗ bài sập: ' + (e.stack || e)); process.exit(1); });
