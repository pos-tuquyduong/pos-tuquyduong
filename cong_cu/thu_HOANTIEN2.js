#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HOAN-TIEN-2 (+ DIEMHOAN-1, MA-GIAM-2) — hoàn tiền có duyệt: 3 cách (tiền mặt · chuyển khoản · vào tài khoản) một trần, người gửi CHỌN người
 *  duyệt (chủ quán thấy hết, làm thẳng bằng PIN), két / Đối soát, điểm theo tỉ lệ không âm, trả lượt ĐÚNG mã (theo id), chặn đua, đường song song
 *  (huỷ / đền / đơn thử sau khi đã hoàn), làm tròn tiền mặt (LAM-TRON), doanh thu theo NGÀY HOÀN (Q13 cách B), bất biến không đỏ oan.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_HOANTIEN2.js   (--may-chu <thư mục server> cho bản sao đột biến)
 *  Khuôn thu_HUY1.js + thu_LAMLAI1.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò. Đồng hồ: TZ=UTC, datGio = giờ VN.
 *  Số mong đợi viết TAY (K3): đơn 100.000đ tiền mặt có SĐT = 100 điểm (1 điểm / 1.000đ, không hạn).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const { donCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_hoantien2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_ht2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_ht2_kh_' + ngauNhien();

const DateGoc = Date;
let gioGia = null;
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length) super(...a); else super(gioGia ?? DateGoc.now()); }
  static now() { return gioGia ?? DateGoc.now(); }
};
const datGio = (vn) => { gioGia = vn ? DateGoc.parse(vn + '+07:00') : null; };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const NGAY_BAN = '2026-12-16', HOM_NAY = '2026-12-17';

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
  datGio(`${NGAY_BAN}T07:00:00`);
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [bcrypt.hashSync(PIN, 4)]);
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'refunds', 'damages', 'reports', 'discount-codes']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));
  let coDuongHoan = true;
  try { app.use('/api/pos/hoan', require(path.join(MAY_CHU, 'hoan', 'duong.js'))); } catch { coDuongHoan = false; }   // bản gốc chưa có → mọi ca hoàn đỏ
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const batBien = require(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const MK = { ql1: 'mk-ql1-' + ngauNhien().slice(0, 6), ql2: 'mk-ql2-' + ngauNhien().slice(0, 6) };
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const id = { chu: chu.id }, ten = { chu: chu.username };
  for (const [ai, vaiTro] of [['ql1', 'manager'], ['ql2', 'manager'], ['nv', 'staff'], ['nv2', 'staff']]) {
    ten[ai] = `${ai}_ht2`;
    id[ai] = Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
      [ten[ai], bcrypt.hashSync(MK[ai] || 'x', 4), `Tên ${ai}`, vaiTro])).lastInsertRowid);
  }
  // QUYEN-THEM-1 luật 8 (chủ quán duyệt 23.12): quản lý duyệt bằng PIN DUYỆT 6 số của mình (trường pin_duyet), mật khẩu đăng nhập không còn nhận
  const PD = { ql1: '135791', ql2: '246802' };
  for (const ai of Object.keys(PD)) {
    try { await db.run('UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ?', [bcrypt.hashSync(PD[ai], 4), id[ai]]); } catch { /* kho chưa có cột (bản trước QUYEN-THEM-1) */ }
  }
  const the = Object.fromEntries(Object.entries(id).map(([a, i]) => [a, jwt.sign({ userId: i }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body, kieu) => {
    imLang();
    try {
      const headers = { Authorization: 'Bearer ' + the[ai] };
      if (body !== undefined) headers['Content-Type'] = kieu || 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : kieu ? body : JSON.stringify(body) });
      let j = {}; try { j = JSON.parse(await r.text()); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r?.status === status && (code === undefined || r.j?.code === code);
  const chay = async (ten_, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten_}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0'], ['signup_enabled', '0']]) await datCaiDat(key, v);

  const sp = await mot('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const mon = (sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });
  let soSdt = 0;
  const sdtMoi = () => '0938' + String(600000 + (++soSdt));
  const ban = async (gia, { sdt = null, sl = 1, ...them } = {}) => {
    await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [gia, sp.id]);
    const than = { customer_name: 'Khách HT2', ...(sdt ? { customer_phone: sdt } : {}), items: [mon(sl)], payment_method: 'cash', cash_amount: gia * sl, ...them };
    const r = them.balance_amount || them.debt_amount ? await donCu(MAY_CHU, than).then((x) => ({ status: x.status, j: x.body })) : await goi('chu', 'POST', '/orders', than);
    if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
    return r.j.order;
  };
  const don = (i) => mot('SELECT * FROM pos_orders WHERE id = ?', [i]);
  const maGui = () => 'ht2-' + ngauNhien().slice(0, 16);
  const xin = (ai, b) => goi(ai, 'POST', '/hoan', { ly_do: 'Khách trả lại', ma_gui: maGui(), ...b });
  const lamThang = (b, pin = PIN) => xin('chu', { ...b, pin });
  const xac = (ai) => (ai === 'chu' ? { pin: PIN } : { pin_duyet: PD[ai] });
  const duyet = (yId, ai, x = xac(ai)) => goi(ai, 'POST', `/viec/yeu-cau/${yId}/duyet`, x);
  const xem = (orderId, ai = 'nv') => goi(ai, 'GET', `/hoan/don/${orderId}`);
  const soHoan = (orderId) => q('SELECT * FROM pos_hoan_tien WHERE order_id = ? ORDER BY id', [orderId]);
  const tongHoan = async (orderId) => (await soHoan(orderId)).reduce((t, h) => t + Number(h.so_tien), 0);
  const diemDon = (orderId) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [orderId]);
  const diemKhach = (sdt) => so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const vi = (sdt) => so('SELECT COALESCE((SELECT balance FROM pos_wallets WHERE phone = ?), 0)', [sdt]);
  const traRa = async (cach) => (await doiSoat.tienTheoSo(HOM_NAY, HOM_NAY, cach)).tra_ra;
  const yId = (r) => r?.j?.yeu_cau?.id;
  /** nv xin rồi người được chọn duyệt → { x, d } (hai câu trả). */
  const xinDuyet = async (orderId, b, nguoiDuyet = 'ql1') => {
    const x = await xin('nv', { order_id: orderId, nguoi_duyet: ten[nguoiDuyet], ...b });
    return { x, d: yId(x) ? await duyet(yId(x), nguoiDuyet) : null };
  };

  console.log('\nTHỬ HOAN-TIEN-2 — hoàn tiền có duyệt · 3 cách một trần · người duyệt được chọn · điểm không âm · mã theo id · doanh thu ngày hoàn');
  k('H0 đường /api/pos/hoan có (server/hoan/duong.js)', coDuongHoan);
  datGio(`${HOM_NAY}T08:00:00`);

  // ═══ H1 · H2 · H3 · H10 — hoàn một phần, hoàn hết, hoàn hai lần, trần ±1, điểm theo tỉ lệ ═══
  muc('[H1–H3 · H10] Tiền mặt: một phần → hết → lần nữa bị chặn · trần đúng bằng / vượt 1đ · điểm trừ theo tỉ lệ');
  await chay('H1', async () => {
    const sdt = sdtMoi();
    const d = await ban(50000, { sdt, sl: 2 });
    k('H1a đơn 100.000đ tiền mặt có SĐT được 100 điểm (tiền đề)', await diemDon(d.id) === 100, String(await diemDon(d.id)));
    const truoc = await traRa('cash');
    const g0 = await xem(d.id);
    k('H1b GET /hoan/don: còn hoàn được 100.000 · có cách vao_vi (khách có tài khoản) · danh sách người duyệt có ql1 + chủ quán, không có nv',
      la(g0, 200) && g0.j.tran === 100000 && (g0.j.cach || []).includes('vao_vi')
      && (g0.j.nguoi_duyet || []).some((n) => n.username === ten.ql1) && (g0.j.nguoi_duyet || []).some((n) => n.username === ten.chu)
      && !(g0.j.nguoi_duyet || []).some((n) => n.username === ten.nv), moTa(g0) + ' ' + JSON.stringify(g0.j).slice(0, 200));
    const { x, d: dy } = await xinDuyet(d.id, { so_tien: 30000, cach: 'tien_mat' });
    k('H1c nhân viên xin 30.000 tiền mặt chọn ql1 → 200, yêu cầu chờ', la(x, 200) && x.j.yeu_cau?.trang_thai === 'cho', moTa(x));
    k('H1d ql1 duyệt bằng PIN duyệt → 200', la(dy, 200), moTa(dy));
    const s1 = await soHoan(d.id);
    k('H1e sổ hoàn: MỘT dòng 30.000 tiền mặt, người duyệt ql1 · đơn vẫn completed', s1.length === 1 && Number(s1[0].so_tien) === 30000 && s1[0].cach === 'tien_mat'
      && s1[0].nguoi === ten.ql1 && (await don(d.id)).status === 'completed', JSON.stringify(s1));
    k('H1f két hôm nay "trả ra" tăng đúng 30.000', await traRa('cash') - truoc === 30000, String(await traRa('cash') - truoc));
    k('H10a điểm: trừ 30 (100 × 30.000 / 100.000) → đơn còn 70', await diemDon(d.id) === 70, String(await diemDon(d.id)));
    const g1 = await xem(d.id);
    k('H1g còn hoàn được 70.000', g1.j.tran === 70000, JSON.stringify(g1.j.tran));
    const { x: x2, d: d2 } = await xinDuyet(d.id, { so_tien: 70000, cach: 'tien_mat' });
    k('H2a hoàn nốt 70.000 → đơn "refunded", còn 0', la(x2, 200) && la(d2, 200) && (await don(d.id)).status === 'refunded' && await tongHoan(d.id) === 100000,
      `${moTa(x2)} · ${moTa(d2)} · ${(await don(d.id)).status}`);
    k('H10b điểm của đơn về 0 (trừ thêm 70)', await diemDon(d.id) === 0, String(await diemDon(d.id)));
    const x3 = await xin('nv', { order_id: d.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    k('H3a hoàn lần nữa đơn đã hoàn hết → 409 DON_KHONG_HOAN_DUOC, không dòng mới', la(x3, 409, 'DON_KHONG_HOAN_DUOC') && (await soHoan(d.id)).length === 2, moTa(x3));
    const e = await ban(50000, { sl: 2 });
    const v1 = await xin('nv', { order_id: e.id, so_tien: 100001, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    k('H3b khách lẻ xin 100.001 (vượt trần 1đ) → 400 VUOT_TRAN', la(v1, 400, 'VUOT_TRAN'), moTa(v1));
    const v2 = await xin('nv', { order_id: e.id, so_tien: 100000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    k('H3c xin đúng bằng trần 100.000 → 200', la(v2, 200), moTa(v2));
    const sai = [await xin('nv', { order_id: e.id, so_tien: 0, cach: 'tien_mat', nguoi_duyet: ten.ql1 }),
      await xin('nv', { order_id: e.id, so_tien: 1500.5, cach: 'tien_mat', nguoi_duyet: ten.ql1 })];
    k('H3d số tiền 0 / lẻ → 400 SO_TIEN_SAI', sai.every((r) => la(r, 400, 'SO_TIEN_SAI')), sai.map(moTa).join(' | '));

    // ═══ H4 · H5 — người được chọn · PIN chủ quán / PIN duyệt ═══
    muc('[H4 · H5] Chỉ người được chọn + chủ quán thấy / duyệt · sai PIN chủ quán / PIN duyệt không ghi gì');
    const y = yId(v2);
    const hop2 = await goi('ql2', 'GET', '/viec/hop');
    const tt2 = await goi('ql2', 'GET', '/viec/tom-tat');
    k('H4a ql2 (không được chọn) KHÔNG thấy thẻ, KHÔNG có id trong chuông', !!y && la(hop2, 200) && !(hop2.j.cho || []).some((t) => t.id === y)
      && la(tt2, 200) && !(tt2.j.cho_ids || []).includes(y), `${moTa(hop2)} ${JSON.stringify(tt2.j.cho_ids)}`);
    const tt1 = await goi('ql1', 'GET', '/viec/tom-tat');
    const hopChu = await goi('chu', 'GET', '/viec/hop');
    k('H4b ql1 có id trong chuông · chủ quán thấy thẻ (loại hoan_tien, có số tiền)', (tt1.j.cho_ids || []).includes(y)
      && (hopChu.j.cho || []).some((t) => t.id === y && t.loai === 'hoan_tien' && /100\.000/.test(t.mo_ta || '')), JSON.stringify((hopChu.j.cho || []).map((t) => [t.id, t.loai, t.mo_ta])));
    const q2 = await duyet(y, 'ql2');
    k('H4c ql2 duyệt → 403 NGUOI_DUYET_KHAC', la(q2, 403, 'NGUOI_DUYET_KHAC'), moTa(q2));
    const sai1 = await duyet(y, 'ql1', { pin_duyet: '000000' });
    const sai2 = await duyet(y, 'chu', { pin: '0000' });
    k('H5 ql1 sai PIN duyệt / chủ quán sai PIN → không 200, sổ hoàn trống', !!y && sai1.status >= 400 && sai2.status >= 400 && !la(sai1, 404) && !la(sai2, 404) && (await so('SELECT COUNT(*) FROM pos_hoan_tien WHERE order_id = ?', [e.id])) === 0, `${moTa(sai1)} | ${moTa(sai2)}`);
    const dc = await duyet(y, 'chu');
    k('H4d chủ quán duyệt yêu cầu đã chọn ql1 bằng PIN → 200, đơn refunded', la(dc, 200) && (await don(e.id)).status === 'refunded' && await tongHoan(e.id) === 100000, moTa(dc));
  });

  // ═══ H6 — tự duyệt / chọn sai / chủ quán làm thẳng ═══
  muc('[H6] Không tự duyệt · phải chọn người trong danh sách · chủ quán làm thẳng bằng PIN');
  await chay('H6', async () => {
    const d = await ban(50000, { sl: 2 });
    const a = await xin('ql1', { order_id: d.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const b = await xin('nv', { order_id: d.id, so_tien: 1000, cach: 'tien_mat' });
    const c = await xin('nv', { order_id: d.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.nv2 });
    k('H6a ql1 tự chọn mình / không chọn ai / chọn nhân viên → 400 NGUOI_DUYET_SAI', [a, b, c].every((r) => la(r, 400, 'NGUOI_DUYET_SAI')), [a, b, c].map(moTa).join(' | '));
    const x = await xin('ql1', { order_id: d.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql2 });
    const t = await duyet(yId(x), 'ql1');
    k('H6b ql1 xin chọn ql2 rồi tự duyệt → 403 TU_DUYET', la(x, 200) && la(t, 403, 'TU_DUYET'), `${moTa(x)} · ${moTa(t)}`);
    await goi('ql2', 'POST', `/viec/yeu-cau/${yId(x)}/tu-choi`, { ly_do: 'thử' });
    const khongPin = await xin('chu', { order_id: d.id, so_tien: 5000, cach: 'tien_mat' });
    const saiPin = await lamThang({ order_id: d.id, so_tien: 5000, cach: 'tien_mat' }, '1111');
    k('H6c chủ quán không PIN / sai PIN → không 200, sổ trống', khongPin.status >= 400 && saiPin.status >= 400 && !la(khongPin, 404) && !la(saiPin, 404)
      && (await so('SELECT COUNT(*) FROM pos_hoan_tien WHERE order_id = ?', [d.id])) === 0,
      `${moTa(khongPin)} | ${moTa(saiPin)}`);
    const ok = await lamThang({ order_id: d.id, so_tien: 5000, cach: 'tien_mat' });
    const s = await soHoan(d.id);
    k('H6d chủ quán + PIN → 200 làm thẳng: một dòng 5.000, người = chủ quán, yêu cầu đã duyệt', la(ok, 200) && s.length === 1 && Number(s[0].so_tien) === 5000
      && s[0].nguoi === ten.chu && (await so("SELECT COUNT(*) FROM pos_yeu_cau WHERE id = ? AND trang_thai = 'duyet'", [s[0].yeu_cau_id])) === 1, moTa(ok));
  });

  // ═══ H7 — chuyển khoản · vào tài khoản ═══
  muc('[H7] Chuyển khoản (số TK bắt buộc, két không đổi) · Vào tài khoản (ví ngay, két không đổi, chỉ khách có tài khoản)');
  let ckId = null, tmId = null;
  await chay('H7', async () => {
    const sdt = sdtMoi();
    const d = await ban(50000, { sdt, sl: 2 });
    const thieu = await xin('nv', { order_id: d.id, so_tien: 40000, cach: 'chuyen_khoan', nguoi_duyet: ten.ql1 });
    k('H7a CK thiếu số tài khoản → 400 THIEU_TAI_KHOAN', la(thieu, 400, 'THIEU_TAI_KHOAN'), moTa(thieu));
    const tmTruoc = await traRa('cash'), ckTruoc = await traRa('transfer');
    const thTruoc = (await doiSoat.tongHop(HOM_NAY, HOM_NAY)).hoan_tien;
    const ck = await lamThang({ order_id: d.id, so_tien: 40000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '0123456789', ngan_hang: 'VCB', ten: 'NGUYEN VAN A' } });
    const s = await soHoan(d.id);
    ckId = s[0]?.id;
    k('H7b CK 40.000 → sổ cách chuyen_khoan, có số TK', la(ck, 200) && s.length === 1 && s[0].cach === 'chuyen_khoan' && /0123456789/.test(s[0].tai_khoan || ''), moTa(ck));
    k('H7c két tiền mặt KHÔNG đổi · CK "trả ra" +40.000', await traRa('cash') === tmTruoc && await traRa('transfer') - ckTruoc === 40000,
      `${await traRa('cash') - tmTruoc} / ${await traRa('transfer') - ckTruoc}`);
    const th = (await doiSoat.tongHop(HOM_NAY, HOM_NAY)).hoan_tien;
    k('H20a Đối soát ngày: dòng hoàn chuyển khoản +40.000', th && th.chuyen_khoan - (thTruoc?.chuyen_khoan || 0) === 40000, JSON.stringify(th));
    const viTruoc = await vi(sdt);
    const vv = await lamThang({ order_id: d.id, so_tien: 10000, cach: 'vao_vi' });
    const dongVi = await mot("SELECT * FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund' ORDER BY id DESC LIMIT 1", [d.id]);
    k('H7d Vào tài khoản 10.000 → ví +10.000 ngay, dòng ví "Hoàn tiền đơn <mã>" do máy chủ ghi, két không đổi', la(vv, 200) && await vi(sdt) - viTruoc === 10000
      && String(dongVi?.notes || '').startsWith(`Hoàn tiền đơn ${d.code}`) && await traRa('cash') === tmTruoc, `${moTa(vv)} ${dongVi?.notes}`);
    const g = await xem(d.id);
    k('H7e còn hoàn được 100.000 − 40.000 − 10.000 = 50.000', g.j.tran === 50000, JSON.stringify(g.j.tran));
    // H31 (Q12): App KH thấy khoản hoàn NGOÀI tài khoản ở trường MỚI hoan_ngoai — đúng một khoản CK 40.000 (khoản vào tài khoản không vào đây);
    // không lộ số tài khoản; trường cũ không đổi (đơn chưa huỷ → hoan_vao_tai_khoan null). Đơn chưa hoàn → [] (mặc định).
    const donApp = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
    const ct = await donApp.chiTietDon(sdt, d.code);
    const dsApp = (await donApp.dsDon(sdt, 1, 20)).data.find((x) => x.ma === d.code);
    const sdt0 = sdtMoi(), chuaHoan = await ban(10000, { sdt: sdt0 });
    const ct0 = await donApp.chiTietDon(sdt0, chuaHoan.code);
    const motKhoan = (h) => Array.isArray(h) && h.length === 1 && h[0].so_tien === 40000 && h[0].cach === 'chuyen_khoan' && typeof h[0].luc === 'string';
    k('H31 App KH: /don/:ma và /don có hoan_ngoai = [CK 40.000] · không lộ số TK · hoan_vao_tai_khoan vẫn null · đơn chưa hoàn → []',
      motKhoan(ct?.hoan_ngoai) && motKhoan(dsApp?.hoan_ngoai) && !JSON.stringify(ct).includes('0123456789') && ct.hoan_vao_tai_khoan === null
      && Array.isArray(ct0?.hoan_ngoai) && ct0.hoan_ngoai.length === 0, JSON.stringify({ a: ct?.hoan_ngoai, b: dsApp?.hoan_ngoai, c: ct0?.hoan_ngoai, h: ct?.hoan_vao_tai_khoan }));
    const le = await ban(50000);
    const vl = await lamThang({ order_id: le.id, so_tien: 1000, cach: 'vao_vi' });
    const gl = await xem(le.id);
    k('H7f khách lẻ: không có cách vao_vi; xin vào tài khoản → 400 VAO_VI_KHONG_DUOC', la(vl, 400, 'VAO_VI_KHONG_DUOC') && !(gl.j.cach || []).includes('vao_vi'), moTa(vl));
    const cs = await lamThang({ order_id: le.id, so_tien: 1000, cach: 'the' });
    k('H7g cách lạ → 400 CACH_SAI', la(cs, 400, 'CACH_SAI'), moTa(cs));
    const tm = await lamThang({ order_id: le.id, so_tien: 2000, cach: 'tien_mat', ly_do: 'Pha sai' });
    tmId = (await soHoan(le.id))[0]?.id;
    k('H20b két tiền mặt "trả ra" +2.000 (dòng hoàn tiền mặt)', la(tm, 200) && await traRa('cash') - tmTruoc === 2000, moTa(tm));
  });

  // ═══ H8 · H9 · H29 — ảnh biên lai · phiếu chi · nhật ký ═══
  muc('[H8 · H9 · H29] Ảnh biên lai CK gắn một lần · phiếu chi tiền mặt "IN LẠI · LẦN n" · nhật ký đơn');
  await chay('H8', async () => {
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]), Buffer.alloc(64, 1), Buffer.from([0xff, 0xd9])]);
    const a3 = await goi('ql1', 'POST', `/hoan/${ckId}/anh`, Buffer.from('khong phai anh'), 'image/jpeg');   // TRƯỚC khi có ảnh — chỉ phép kiểm byte chặn được
    // Q10 (soát vòng 1): nhân viên KHÔNG phải người duyệt khoản → 403, khoản vẫn chưa có ảnh (không khoá chỗ ảnh thật)
    const a0 = await goi('nv', 'POST', `/hoan/${ckId}/anh`, jpg, 'image/jpeg');
    const coAnh0 = await so('SELECT COUNT(*) FROM pos_hoan_tien WHERE id = ? AND anh IS NOT NULL', [ckId]);
    const a1 = await goi('ql1', 'POST', `/hoan/${ckId}/anh`, jpg, 'image/jpeg');
    const a2 = await goi('chu', 'POST', `/hoan/${ckId}/anh`, jpg, 'image/jpeg');
    k('H8d nhân viên (không duyệt khoản này) gắn ảnh → 403 KHONG_QUYEN_ANH, khoản chưa có ảnh', la(a0, 403, 'KHONG_QUYEN_ANH') && coAnh0 === 0, moTa(a0));
    k('H8a quản lý gắn ảnh JPEG → 200; chủ quán gắn lần hai → 409 DA_CO_ANH', la(a1, 200) && la(a2, 409, 'DA_CO_ANH'), `${moTa(a1)} | ${moTa(a2)}`);
    k('H8b byte giả (khai image/jpeg, khoản chưa có ảnh) → 400 ANH_KHONG_HOP_LE', la(a3, 400, 'ANH_KHONG_HOP_LE'), moTa(a3));
    // K5: người duyệt khoản là nhân viên (chủ quán cài nhân viên được duyệt) → gắn được
    const dNv = await ban(20000);
    await lamThang({ order_id: dNv.id, so_tien: 5000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '0123456789', ngan_hang: 'VCB', ten: 'NGUYEN VAN A' } });
    const ckNv = (await soHoan(dNv.id))[0]?.id;
    await db.run('UPDATE pos_hoan_tien SET nguoi = ? WHERE id = ?', [ten.nv, ckNv]);
    const a5 = await goi('nv', 'POST', `/hoan/${ckNv}/anh`, jpg, 'image/jpeg');
    k('H8e nhân viên LÀ người duyệt khoản → gắn ảnh 200', !!ckNv && la(a5, 200), moTa(a5));
    // C5 (chat 17.12, vòng sửa 4): người XEM ảnh biên lai = người được GẮN ảnh (cùng vị từ: người duyệt khoản / quản lý / chủ quán); người khác → 403
    const [v0, v1, v2, v3] = [await goi('nv', 'GET', `/hoan/${ckId}/anh`), await goi('ql2', 'GET', `/hoan/${ckId}/anh`), await goi('chu', 'GET', `/hoan/${ckId}/anh`),
      await goi('nv', 'GET', `/hoan/${ckNv}/anh`)];
    k('H8f xem ảnh biên lai: nhân viên không duyệt khoản → 403 KHONG_QUYEN_ANH, không có ảnh trong trả lời; quản lý, chủ quán → 200; nhân viên LÀ người duyệt → 200',
      la(v0, 403, 'KHONG_QUYEN_ANH') && !v0.j.anh && la(v1, 200) && /^data:image\/jpeg;base64,/.test(v1.j.anh || '') && la(v2, 200) && la(v3, 200) && !!v3.j.anh,
      `${moTa(v0)} ${moTa(v1)} ${moTa(v2)} ${moTa(v3)}`);
    const a4 = await goi('ql1', 'POST', `/hoan/${tmId}/anh`, jpg, 'image/jpeg');
    k('H8c ảnh biên lai chỉ cho khoản chuyển khoản → 409 KHONG_PHAI_CK', la(a4, 409, 'KHONG_PHAI_CK'), moTa(a4));
    const p1 = await goi('nv', 'POST', `/hoan/${tmId}/in`);
    const p2 = await goi('nv', 'POST', `/hoan/${tmId}/in`);
    k('H9a in phiếu chi lần 1: lan_in 1, không "IN LẠI", có số tiền 2.000 + mã đơn', la(p1, 200) && p1.j.phieu?.lan_in === 1 && !p1.j.phieu?.in_lai
      && p1.j.phieu?.so_tien === 2000 && !!p1.j.phieu?.ma_don, moTa(p1) + JSON.stringify(p1.j).slice(0, 200));
    k('H9b in lần 2: "IN LẠI · LẦN 2"', la(p2, 200) && p2.j.phieu?.lan_in === 2 && p2.j.phieu?.in_lai === 'IN LẠI · LẦN 2', JSON.stringify(p2.j.phieu));
    const p3 = await goi('nv', 'POST', `/hoan/${ckId}/in`);
    k('H9c phiếu chi chỉ cho tiền mặt → 409 KHONG_PHIEU_CHI', la(p3, 409, 'KHONG_PHIEU_CHI'), moTa(p3));
    const orderId = (await mot('SELECT order_id FROM pos_hoan_tien WHERE id = ?', [tmId]))?.order_id;
    const nk = await q("SELECT noi_dung FROM pos_order_log WHERE order_id = ? AND loai = 'hoan_tien' ORDER BY id", [orderId]);
    k('H29 nhật ký đơn: dòng hoàn + mỗi lần in phiếu chi (≥ 3 dòng loại hoan_tien)', nk.length >= 3, JSON.stringify(nk));
  });

  // ═══ H11 · H11b · H12 — điểm không âm · lịch sử · bộ số lẻ ═══
  muc('[H11 · H12] Điểm: khách đã tiêu bớt → trừ về 0, không âm · lý do đúng cách · bộ số lẻ tính tay');
  await chay('H11', async () => {
    const sdt = sdtMoi();
    const d = await ban(50000, { sdt, sl: 2 });
    // khách đã TIÊU 96 điểm bằng đường đổi quà thật (utils/doiQua.js) — dòng 'redeem' có quà trỏ tới, bất biến I8 không coi là dòng lạ
    await datCaiDat('doi_qua_bat', '1');
    const quaId = Number((await db.run("INSERT INTO pos_reward_catalog (name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active, loai) VALUES ('Quà HT2', 96, 'fixed', 5000, 0, 30, 1, 'voucher')")).lastInsertRowid);
    imLang();
    const dq = await require(path.join(MAY_CHU, 'utils', 'doiQua.js')).doiQua({ phone: sdt, rewardId: quaId, canPin: false, nguoi: 'thu' }).finally(noiLai);
    k('H11a0 tiền đề: đổi quà 96 điểm thành công', dq?.status === 200, JSON.stringify(dq).slice(0, 200));
    k('H11a tiền đề: khách còn 4 điểm', await diemKhach(sdt) === 4, String(await diemKhach(sdt)));
    const r1 = await lamThang({ order_id: d.id, so_tien: 50000, cach: 'tien_mat' });
    const adj = await q("SELECT points, reason FROM pos_point_transactions WHERE order_id = ? AND type = 'adjust'", [d.id]);
    k('H11b hoàn 50% (cần trừ 50) → chỉ trừ 4, số dư 0, không âm', la(r1, 200) && await diemKhach(sdt) === 0 && adj.length === 1 && Number(adj[0].points) === -4,
      `${moTa(r1)} ${JSON.stringify(adj)}`);
    k('H11c lý do điểm ghi "hoàn tiền mặt", không chữ "tài khoản"', /hoàn tiền mặt/i.test(adj[0]?.reason || '') && !/tài khoản/.test(adj[0]?.reason || ''), adj[0]?.reason);
    const r2 = await lamThang({ order_id: d.id, so_tien: 50000, cach: 'tien_mat' });
    k('H11d hoàn tiếp 50% → trừ 0, số dư vẫn 0 (không âm), đơn refunded', la(r2, 200) && await diemKhach(sdt) === 0 && (await don(d.id)).status === 'refunded', moTa(r2));
    const sdt2 = sdtMoi();
    const e = await ban(13500, { sdt: sdt2 });
    k('H12a tiền đề: đơn 13.500 được 13 điểm', await diemDon(e.id) === 13, String(await diemDon(e.id)));
    await lamThang({ order_id: e.id, so_tien: 2076, cach: 'chuyen_khoan', tai_khoan: { so_tk: '99887766', ngan_hang: 'ACB' } });
    k('H12b hoàn 2.076 → trừ ⌈13 × 2.076 / 13.500⌉ = 2 (tính tay), đơn còn 11', await diemDon(e.id) === 11, String(await diemDon(e.id)));
    const hd = await require(path.join(MAY_CHU, 'routes', 'hoaDon.js')).dungHoaDon(await don(e.id));
    k('H12c in lại hoá đơn của đơn hoàn một phần (vẫn completed): điểm cộng RÒNG 11, không hứa 13', (await don(e.id)).status === 'completed' && hd?.diem?.cong === 11,
      JSON.stringify(hd?.diem));
    const c = await mot("SELECT reason FROM pos_point_transactions WHERE order_id = ? AND type = 'adjust'", [e.id]);
    k('H11e CK: lý do điểm ghi "hoàn chuyển khoản"', /hoàn chuyển khoản/i.test(c?.reason || ''), c?.reason);
    // H11f (K5 — giá trị MẶC ĐỊNH là hành vi): đền bù vào tài khoản (damages.js gọi truDiemHoan KHÔNG truyền khongAm) giữ luật cũ — trừ đủ dù âm
    const sdt3 = sdtMoi();
    const f = await ban(50000, { sdt: sdt3, sl: 2 });
    imLang();
    const dq3 = await require(path.join(MAY_CHU, 'utils', 'doiQua.js')).doiQua({ phone: sdt3, rewardId: quaId, canPin: false, nguoi: 'thu' }).finally(noiLai);
    const den = await goi('chu', 'POST', '/damages', { order_id: f.id, product_code: sp.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 50000 });
    k('H11f đền bù 50.000 (đường cũ, không truyền khongAm) → vẫn trừ đủ 50 điểm khi khách chỉ còn 4 → số dư −46 như trước', dq3?.status === 200 && la(den, 200)
      && await diemKhach(sdt3) === -46, `${dq3?.status} ${moTa(den)} ${await diemKhach(sdt3)}`);
    // H11g · H11h (soát vòng 2 lỗi 1): khoản "vào tài khoản" cũng trừ điểm KHÔNG ÂM (thucHien gọi truDiemHoan khongAm cho cả 3 cách) → I8 không đỏ oan;
    // đơn trộn tiền mặt + vào tài khoản cũng vậy. H11i: ca PHẢI lệch — dung sai không nuốt điểm thừa (đơn có thêm 5 điểm lạ → I8 báo đúng đơn đó).
    const i8Don = async (code) => (await batBien.BAT_BIEN.I8((sql, a = []) => db.query(sql, a))).filter((x) => x.startsWith(`đơn ${code}:`));
    const doiHet = async (sdtX) => { imLang(); return require(path.join(MAY_CHU, 'utils', 'doiQua.js')).doiQua({ phone: sdtX, rewardId: quaId, canPin: false, nguoi: 'thu' }).finally(noiLai); };
    const sdt4 = sdtMoi();
    const g = await don((await ban(50000, { sdt: sdt4, sl: 2 })).id);
    const dq4 = await doiHet(sdt4);
    const v4 = await lamThang({ order_id: g.id, so_tien: 50000, cach: 'vao_vi' });
    const l4 = await i8Don(g.code);
    k('H11g khách còn 4 điểm, hoàn 50.000 VÀO TÀI KHOẢN → trừ 4 (không âm), I8 KHÔNG báo đơn này', dq4?.status === 200 && la(v4, 200)
      && await diemKhach(sdt4) === 0 && await diemDon(g.id) === 96 && l4.length === 0, `${dq4?.status} ${moTa(v4)} ${await diemKhach(sdt4)} ${await diemDon(g.id)} ${l4.join(' | ')}`);
    const sdt5 = sdtMoi();
    const h5 = await don((await ban(50000, { sdt: sdt5, sl: 2 })).id);
    const dq5 = await doiHet(sdt5);
    const t5 = await lamThang({ order_id: h5.id, so_tien: 30000, cach: 'tien_mat' });
    const v5 = await lamThang({ order_id: h5.id, so_tien: 20000, cach: 'vao_vi' });
    const l5 = await i8Don(h5.code);
    k('H11h đơn trộn: 30.000 tiền mặt rồi 20.000 vào tài khoản, khách còn 4 điểm → trừ 4, I8 KHÔNG báo đơn này', dq5?.status === 200 && la(t5, 200) && la(v5, 200)
      && await diemDon(h5.id) === 96 && l5.length === 0, `${moTa(t5)} ${moTa(v5)} ${await diemDon(h5.id)} ${l5.join(' | ')}`);
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_by, created_at) VALUES (?, 'earn', 5, ?, 'HT2 điểm lạ', 'thu', ?)",
      [sdt4, g.id, `${HOM_NAY}T09:00:00`]);
    const l4b = await i8Don(g.code);
    await db.run("DELETE FROM pos_point_transactions WHERE reason = 'HT2 điểm lạ'");
    k('H11i ca PHẢI lệch: đơn H11g thêm 5 điểm lạ (101 > 100 điểm đơn được) → I8 báo đúng đơn đó', l4b.length === 1, l4b.join(' | ') || 'không báo');
  });

  // ═══ H13 · H14 · H14b · H15 — mã giảm theo id, một lần ═══
  muc('[H13–H15] Trả lượt ĐÚNG mã (theo id, kể cả mã đã đổi tên) — chỉ khi hoàn hết / huỷ, một lần');
  await chay('H13', async () => {
    const taoMa = async (ma, daDung = 0) => Number((await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active)
      VALUES (?, 'fixed', 10000, 0, ?, 1)`, [ma, daDung])).lastInsertRowid);
    const luot = (i) => so('SELECT used_count FROM pos_discount_codes WHERE id = ?', [i]);
    const m1 = await taoMa('HTA');
    const d = await ban(50000, { sl: 2, discount_code: 'HTA', cash_amount: 90000 });
    k('H13a tiền đề: đơn 90.000 dùng mã HTA (lượt 1)', Number(d.total) === 90000 && await luot(m1) === 1, `${d.total} ${await luot(m1)}`);
    k('H13b đơn lưu discount_code_id = id mã', Number((await don(d.id)).discount_code_id) === m1, String((await don(d.id)).discount_code_id));
    await db.run("UPDATE pos_discount_codes SET code = 'HTA2' WHERE id = ?", [m1]);
    const m2 = await taoMa('HTA', 5);
    const p = await lamThang({ order_id: d.id, so_tien: 40000, cach: 'tien_mat' });
    k('H14a hoàn MỘT PHẦN → lượt mã không đổi', la(p, 200) && await luot(m1) === 1, moTa(p));
    const h = await lamThang({ order_id: d.id, so_tien: 50000, cach: 'tien_mat' });
    k('H13c hoàn HẾT → mã cũ (đã đổi tên) về 0, mã mới trùng tên giữ 5', la(h, 200) && await luot(m1) === 0 && await luot(m2) === 5, `${moTa(h)} ${await luot(m1)}/${await luot(m2)}`);
    const huy = await goi('chu', 'PUT', `/orders/${d.id}/cancel`, { ly_do_ma: 'pha_nham' });
    k('H14b huỷ đơn đã hoàn hết → bị chặn, lượt mã không trả lần hai', huy.status >= 400 && await luot(m1) === 0, moTa(huy));
    const m3 = await taoMa('HTB');
    const e = await ban(50000, { sl: 2, discount_code: 'HTB', cash_amount: 90000 });
    await lamThang({ order_id: e.id, so_tien: 10000, cach: 'tien_mat' });
    await db.run("UPDATE pos_discount_codes SET code = 'HTB2' WHERE id = ?", [m3]);
    const m4 = await taoMa('HTB', 7);
    const huy2 = await goi('chu', 'PUT', `/orders/${e.id}/cancel`, { ly_do_ma: 'pha_nham' });
    k('H15 huỷ (sau hoàn một phần) đơn có mã đã đổi tên → trả đúng id: cũ 0, mới giữ 7', la(huy2, 200) && await luot(m3) === 0 && await luot(m4) === 7,
      `${moTa(huy2)} ${await luot(m3)}/${await luot(m4)}`);
    const sau = await lamThang({ order_id: e.id, so_tien: 1000, cach: 'tien_mat' });
    k('H14c huỷ RỒI xin hoàn → 409 DON_KHONG_HOAN_DUOC, lượt không đổi', la(sau, 409, 'DON_KHONG_HOAN_DUOC') && await luot(m3) === 0, moTa(sau));
    const m5 = await taoMa('HTC');
    const f = await ban(50000, { sl: 2, discount_code: 'HTC', cash_amount: 90000 });
    await db.run("UPDATE pos_orders SET discount_code_id = NULL WHERE id = ?", [f.id]);   // đơn CŨ (trước bản này): không có id → trả theo chữ như trước
    await goi('chu', 'PUT', `/orders/${f.id}/cancel`, { ly_do_ma: 'pha_nham' });
    k('K5c đơn cũ không có discount_code_id → huỷ trả lượt theo chữ mã như trước', await luot(m5) === 0, String(await luot(m5)));
  });

  // ═══ H16 · H17 · H18 · H28 — đua ═══
  muc('[H16–H18 · H28] Hai người cùng xin · hai người cùng duyệt · huỷ chen giữa · gửi trùng mã');
  await chay('H16', async () => {
    const d = await ban(50000, { sl: 2 });
    const [a, b] = await Promise.all([xin('nv', { order_id: d.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1 }),
      xin('nv2', { order_id: d.id, so_tien: 20000, cach: 'tien_mat', nguoi_duyet: ten.ql1 })]);
    const st = [a.status, b.status].sort().join(',');
    k('H16 hai người cùng xin một đơn → một 200, một 409 DANG_CHO_DUYET; một yêu cầu chờ', st === '200,409' && [a, b].some((r) => la(r, 409, 'DANG_CHO_DUYET'))
      && await so("SELECT COUNT(*) FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ? AND trang_thai = 'cho'", [d.id]) === 1, `${moTa(a)} | ${moTa(b)}`);
    const y = yId(a.status === 200 ? a : b);
    const lt = await lamThang({ order_id: d.id, so_tien: 1000, cach: 'tien_mat' });
    k('H16b đơn đang có yêu cầu chờ → chủ quán làm thẳng 409 DANG_CHO_DUYET, sổ hoàn trống', la(lt, 409, 'DANG_CHO_DUYET') && (await soHoan(d.id)).length === 0, moTa(lt));
    const [u, v] = await Promise.all([duyet(y, 'ql1'), duyet(y, 'chu')]);
    k('H17 ql1 + chủ quán cùng duyệt → một 200, một 409; MỘT dòng sổ', [u.status, v.status].sort().join(',') === '200,409' && (await soHoan(d.id)).length === 1,
      `${moTa(u)} | ${moTa(v)}`);
    const e = await ban(50000, { sl: 2 });
    const x = await xin('nv', { order_id: e.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const hy = await goi('chu', 'PUT', `/orders/${e.id}/cancel`, { ly_do_ma: 'pha_nham' });
    const ttY = (id) => mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [id]).then((r) => r?.trang_thai);
    k('H18b huỷ đơn → yêu cầu hoàn đang chờ của đơn đóng NGAY (het_hieu_luc), không đợi ai bấm duyệt', la(x, 200) && la(hy, 200) && await ttY(yId(x)) === 'het_hieu_luc',
      `${moTa(hy)} ${await ttY(yId(x))}`);
    const dy = await duyet(yId(x), 'ql1');
    k('H18 huỷ đơn chen giữa xin và duyệt → duyệt 409 HET_HIEU_LUC, sổ hoàn trống', la(dy, 409, 'HET_HIEU_LUC') && (await soHoan(e.id)).length === 0, moTa(dy));
    // đền chen giữa: xin 90.000 (trần lúc xin 100.000), đền 20.000 → lúc duyệt trần còn 80.000 → hết hiệu lực (trần kiểm lại LÚC DUYỆT)
    const e2 = await ban(50000, { sl: 2 });
    const x2 = await xin('nv', { order_id: e2.id, so_tien: 90000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const den = await goi('chu', 'POST', '/damages', { order_id: e2.id, product_code: sp.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000 });
    const dy2 = await duyet(yId(x2), 'ql1');
    k('H18c đền 20.000 chen giữa xin 90.000 và duyệt → duyệt 409 HET_HIEU_LUC, sổ hoàn trống', la(x2, 200) && la(den, 200) && la(dy2, 409, 'HET_HIEU_LUC')
      && (await soHoan(e2.id)).length === 0, `${moTa(x2)} ${moTa(den)} ${moTa(dy2)}`);
    // H18d chặn đơn kiểm lại LÚC DUYỆT: xe Ahamove được gọi SAU lúc xin (chuyến đang giao — không đường nào đóng yêu cầu) → duyệt hết hiệu lực
    const e3 = await ban(50000, { sl: 2 });
    const x3 = await xin('nv', { order_id: e3.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, tao_luc)
      VALUES (?, 'Khách giao HT2', '0900000001', 'Số 1', 'bike', 'dang_giao', ?)`, [e3.id, `${HOM_NAY}T09:00:00`]);
    const dy3 = await duyet(yId(x3), 'ql1');
    const nk3 = (await q("SELECT noi_dung FROM pos_order_log WHERE order_id = ? AND loai = 'hoan_tien'", [e3.id])).map((r) => r.noi_dung);
    k('H18d chuyến Ahamove đang giao (gọi sau lúc xin) → duyệt 409 HET_HIEU_LUC, sổ hoàn trống, nhật ký đơn có dòng "hết hiệu lực"', la(x3, 200) && la(dy3, 409, 'HET_HIEU_LUC')
      && (await soHoan(e3.id)).length === 0 && nk3.filter((t) => /^Yêu cầu hoàn 10\.000đ tiền mặt — hết hiệu lực: /.test(t)).length === 1,
    `${moTa(x3)} ${moTa(dy3)} ${JSON.stringify(nk3)}`);
    const f = await ban(50000, { sl: 2 });
    const ma = maGui();
    const g1 = await goi('nv', 'POST', '/hoan', { order_id: f.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1, ly_do: 'x', ma_gui: ma });
    const g2 = await goi('nv', 'POST', '/hoan', { order_id: f.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1, ly_do: 'x', ma_gui: ma });
    k('H28 gửi lại cùng ma_gui → trả kết quả lần đầu (cùng id), một yêu cầu', la(g1, 200) && la(g2, 200) && yId(g1) === yId(g2)
      && await so("SELECT COUNT(*) FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ?", [f.id]) === 1, `${moTa(g1)} | ${moTa(g2)}`);
    const thieu = await goi('nv', 'POST', '/hoan', { order_id: f.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1, ly_do: 'x' });
    k('H28b thiếu ma_gui → 400 MA_GUI_SAI', la(thieu, 400, 'MA_GUI_SAI'), moTa(thieu));
    const lyDo = await goi('nv', 'POST', '/hoan', { order_id: f.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1, ly_do: '  ', ma_gui: maGui() });
    k('H28c thiếu lý do → 400 THIEU_LY_DO', la(lyDo, 400, 'THIEU_LY_DO'), moTa(lyDo));
  });

  // ═══ H21 — LAM-TRON ═══
  muc('[H21] Làm tròn tiền mặt: phần lẻ đã vào ví không hoàn lại · tiền thừa chờ nhận nằm trong trần và đóng lại khi hoàn');
  await chay('H21', async () => {
    const sdt = sdtMoi();
    const d = await ban(47500, { sdt });
    const o = await don(d.id);
    k('H21a tiền đề: đơn 47.500 có tài khoản → lam_tron 500 vào ví', Number(o.lam_tron) === 500 && o.tien_le_trang_thai === 'vao_vi', `${o.lam_tron} ${o.tien_le_trang_thai}`);
    const g = await xem(d.id);
    k('H21b trần 47.500 (500 lẻ đã ở ví — khách nhận lại 47.500 + 500 = 48.000 đã đưa)', g.j.tran === 47500, JSON.stringify(g.j.tran));
    const e = await ban(47600);
    const oe = await don(e.id);
    const ge = await xem(e.id);
    k('H21c vãng lai 47.600 tròn lên 48.000 (tiền thừa chờ nhận) → trần 48.000', oe.tien_le_trang_thai === 'cho' && ge.j.tran === 48000, `${oe.tien_le_trang_thai} ${ge.j.tran}`);
    const h = await lamThang({ order_id: e.id, so_tien: 48000, cach: 'tien_mat' });
    k('H21d hoàn 48.000 → tiền thừa "cho" → "huy" (không nhận qua mã bill được nữa), đơn refunded', la(h, 200) && (await don(e.id)).tien_le_trang_thai === 'huy'
      && (await don(e.id)).status === 'refunded', `${moTa(h)} ${(await don(e.id)).tien_le_trang_thai}`);
  });

  // ═══ H22 · H23 · H24 · H24b · H25 · H27 — đường song song ═══
  muc('[H22–H27] Huỷ sau hoàn một phần chỉ hoàn phần còn lại · đền sau hoàn / hoàn sau đền · đơn thử · đơn không hoàn được');
  await chay('H22', async () => {
    const sdt = sdtMoi();
    await goi('chu', 'POST', '/wallets/topup', { phone: sdt, amount: 50000, customer_name: 'Khách HT2', payment_method: 'cash' });
    const d = await ban(50000, { sdt, sl: 2, cash_amount: 50000, balance_amount: 50000, payment_method: 'mixed' });
    const g = await xem(d.id);
    k('H22a đơn 50.000 tiền mặt + 50.000 ví → trần hộp 50.000 (phần ví chỉ hoàn về ví qua Huỷ)', g.j.tran === 50000, JSON.stringify(g.j.tran));
    const h50 = await lamThang({ order_id: d.id, so_tien: 50000, cach: 'tien_mat' });
    const g3 = await xem(d.id);
    const x3 = await xin('nv', { order_id: d.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    k('H22c đã hoàn hết phần tiền mặt (đơn vẫn completed, phần ví còn) → trần 0; xin thêm → 409 DON_DA_HOAN_HET', la(h50, 200) && (await don(d.id)).status === 'completed'
      && g3.j.tran === 0 && la(x3, 409, 'DON_DA_HOAN_HET'), `${moTa(h50)} ${g3.j.tran} ${moTa(x3)}`);
    const truoc = await vi(sdt);
    const h = await goi('chu', 'PUT', `/orders/${d.id}/cancel`, { ly_do_ma: 'pha_nham' });
    k('H22b huỷ sau khi đã hoàn 50.000 tiền mặt → ví nhận 50.000 (không 100.000)', la(h, 200) && await vi(sdt) - truoc === 50000, `${moTa(h)} ${await vi(sdt) - truoc}`);
    // H22d (soát vòng 2 lỗi 3): hoàn 20.000 VÀO TÀI KHOẢN rồi huỷ → Đối soát ngày: "Huỷ đơn — hoàn vào tài khoản" +80.000 (phần huỷ trả), "Hoàn tiền vào
    // tài khoản" +20.000 — khoản 20.000 không đếm hai lần
    const ngay = getNow().slice(0, 10);
    const sdtD = sdtMoi();
    const dd = await ban(50000, { sdt: sdtD, sl: 2 });
    const th0 = await doiSoat.tongHop(ngay, ngay);
    const vd = await lamThang({ order_id: dd.id, so_tien: 20000, cach: 'vao_vi' });
    const thGiua = await doiSoat.tongHop(ngay, ngay);   // đơn còn completed: dòng huỷ KHÔNG đổi (không trừ khoản của đơn chưa huỷ)
    const hd = await goi('chu', 'PUT', `/orders/${dd.id}/cancel`, { ly_do_ma: 'pha_nham' });
    const th1 = await doiSoat.tongHop(ngay, ngay);
    k('H22d hoàn 20.000 vào tài khoản (dòng huỷ chưa đổi) rồi huỷ → Đối soát: huỷ-hoàn-vào-tài-khoản +80.000, hoàn-có-duyệt-vào-tài-khoản +20.000 (không đếm hai lần)',
      la(vd, 200) && la(hd, 200) && await vi(sdtD) === 100000 && thGiua.huy_don.hoan_tai_khoan === th0.huy_don.hoan_tai_khoan
      && th1.huy_don.hoan_tai_khoan - th0.huy_don.hoan_tai_khoan === 80000 && th1.hoan_tien.vao_vi - th0.hoan_tien.vao_vi === 20000,
    `${moTa(vd)} ${moTa(hd)} ví ${await vi(sdtD)} giữa ${thGiua.huy_don.hoan_tai_khoan - th0.huy_don.hoan_tai_khoan} huỷ ${th1.huy_don.hoan_tai_khoan - th0.huy_don.hoan_tai_khoan} hoàn ${th1.hoan_tien.vao_vi - th0.hoan_tien.vao_vi}`);
    const e = await ban(50000, { sl: 2 });
    await lamThang({ order_id: e.id, so_tien: 30000, cach: 'tien_mat' });
    await goi('chu', 'PUT', `/orders/${e.id}/cancel`, { ly_do_ma: 'pha_nham' });
    const tm = await mot('SELECT so_tien FROM pos_hoan_tien_mat WHERE order_id = ?', [e.id]);
    k('H23 khách lẻ: hoàn 30.000 rồi huỷ → két trả thêm 70.000 (không 100.000)', Number(tm?.so_tien) === 70000, JSON.stringify(tm));
    const sdt3 = sdtMoi();
    const f = await ban(50000, { sdt: sdt3, sl: 2 });
    await lamThang({ order_id: f.id, so_tien: 90000, cach: 'tien_mat' });
    const den = await goi('chu', 'POST', '/damages', { order_id: f.id, product_code: sp.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000 });
    k('H24 đền 20.000 sau khi đã hoàn 90.000 (đơn 100.000) → 400 VUOT_GIA', la(den, 400, 'VUOT_GIA'), moTa(den));
    const h2 = await ban(50000, { sl: 2 });
    const den2 = await goi('chu', 'POST', '/damages', { order_id: h2.id, product_code: sp.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 20000 });
    const g2 = await xem(h2.id);
    const v = await lamThang({ order_id: h2.id, so_tien: 80001, cach: 'tien_mat' });
    k('H24b khách lẻ đã đền 20.000 → trần 80.000; xin 80.001 → 400 VUOT_TRAN', la(den2, 200) && g2.j.tran === 80000 && la(v, 400, 'VUOT_TRAN'), `${moTa(den2)} ${g2.j.tran} ${moTa(v)}`);
    const t = await ban(50000, { sl: 2 });
    await lamThang({ order_id: t.id, so_tien: 1000, cach: 'tien_mat' });
    const thu = await goi('chu', 'PUT', `/orders/${t.id}/don-thu`, { pin: PIN });
    k('H25 đơn đã hoàn tiền → đánh dấu đơn thử 409 DON_THU_DA_HOAN', la(thu, 409, 'DON_THU_DA_HOAN'), moTa(thu));
    const no = await ban(50000, { sdt: sdtMoi(), cash_amount: 0, debt_amount: 50000, payment_method: 'debt' });
    const cn = await lamThang({ order_id: no.id, so_tien: 1000, cach: 'tien_mat' });
    k('H27 đơn còn nợ → 400 DON_CHUA_THU', la(cn, 400, 'DON_CHUA_THU'), moTa(cn));
  });
  await chay('H27b', async () => {
    // soát vòng 1: MỖI vế chặn của chanDon một ca — đơn bình thường gắn đúng MỘT dấu hiệu → chặn đúng mã; gỡ dấu hiệu → cùng yêu cầu hoàn được (K5)
    const NAP = require(path.join(MAY_CHU, 'utils', 'viKhach.js'));
    const kenhId = await so('SELECT MIN(id) FROM pos_kenh');
    const veChan = async (ten_, code, dat, go, http = 400) => {
      const d = await don((await ban(30000, { sdt: sdtMoi() })).id);   // dòng CSDL (có customer_phone)
      await dat(d);
      const r1 = await lamThang({ order_id: d.id, so_tien: 1000, cach: 'tien_mat' });
      await go(d);
      const r2 = await lamThang({ order_id: d.id, so_tien: 1000, cach: 'tien_mat' });
      k(`${ten_} → ${http} ${code}; gỡ dấu hiệu → hoàn được`, la(r1, http, code) && la(r2, 200) && (await soHoan(d.id)).length === 1, `${moTa(r1)} · ${moTa(r2)}`);
    };
    await veChan('H27b đơn nạp (món dải nạp)', 'NAP_KHONG_HOAN',
      (d) => db.run('UPDATE pos_order_items SET product_id = ? WHERE order_id = ?', [NAP.ID_NAP_TU, d.id]),
      (d) => db.run('UPDATE pos_order_items SET product_id = ? WHERE order_id = ?', [sp.id, d.id]));
    await veChan('H27c đơn sàn (pos_don_kenh)', 'DON_SAN_KHONG_HOAN',
      (d) => db.run(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, tong_gia_kenh, phi_pn, thue_pn, phi, thue, du_kien_ve, luc)
        VALUES (?, ?, ?, ?, 30000, 0, 0, 0, 0, 30000, ?)`, [d.id, kenhId, 'HT2-' + d.id, 'HT2' + d.id, `${HOM_NAY}T09:00:00`]),
      (d) => db.run('DELETE FROM pos_don_kenh WHERE order_id = ?', [d.id]));
    await veChan('H27d đơn có thẻ hội viên (pos_membership_purchases)', 'DON_CO_GOI',
      (d) => db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
        VALUES (?, 1, 'Vàng', 0, ?, ?, '2027-12-17T00:00:00')`, [d.customer_phone, d.id, `${HOM_NAY}T09:00:00`]),
      (d) => db.run('DELETE FROM pos_membership_purchases WHERE order_id = ?', [d.id]));
    await veChan('H27e đơn có gói (pos_customer_packages)', 'DON_CO_GOI',
      async (d) => {
        const goiId = Number((await db.run("INSERT INTO pos_packages (code, name, price, total_qty) VALUES (?, 'Gói HT2', 100000, 5)", ['HT2G' + d.id])).lastInsertRowid);
        await db.run('INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty) VALUES (?, ?, ?, 5)', [d.customer_phone, goiId, d.id]);
      },
      (d) => db.run('DELETE FROM pos_customer_packages WHERE order_id = ?', [d.id]));
    await veChan('H27f đơn chưa thu đủ (payment_status partial, nợ 0)', 'DON_CHUA_THU',
      (d) => db.run("UPDATE pos_orders SET payment_status = 'partial' WHERE id = ?", [d.id]),
      (d) => db.run('UPDATE pos_orders SET payment_status = ? WHERE id = ?', [d.payment_status ?? null, d.id]));
    // soát vòng 2 lỗi 5: vế nợ riêng (đã thu đủ theo payment_status nhưng còn nợ 1đ — ngay trên ngưỡng 0) và vế chuyến giao LÚC XIN
    await veChan('H27g đơn còn nợ 1đ (payment_status paid)', 'DON_CHUA_THU',
      (d) => db.run('UPDATE pos_orders SET debt_amount = 1 WHERE id = ?', [d.id]),
      (d) => db.run('UPDATE pos_orders SET debt_amount = ? WHERE id = ?', [d.debt_amount ?? 0, d.id]));
    await veChan('H27h đơn có chuyến Ahamove đang giao (lúc xin)', 'DON_GIAO_DANG_CHAY',
      (d) => db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, tao_luc)
        VALUES (?, 'Khách giao HT2', '0900000002', 'Số 2', 'bike', 'dang_giao', ?)`, [d.id, `${HOM_NAY}T09:00:00`]),
      (d) => db.run('DELETE FROM pos_giao_chuyen WHERE order_id = ?', [d.id]), 409);
  });

  // ═══ H30 · Q13 — bất biến không đỏ oan · doanh thu theo NGÀY HOÀN ═══
  muc('[H30 · Q13] Bất biến I19 / I8 / I1 không lệch · doanh thu: ngày bán giữ nguyên, ngày hoàn có dòng "Hoàn trả" + "Doanh thu thuần"');
  await chay('H30', async () => {
    const ql = (sql, a = []) => db.query(sql, a);
    const B = batBien.BAT_BIEN;
    const lech = [...await B.I19(ql), ...await B.I8(ql), ...await B.I1(ql)];
    const soKhoan = await so('SELECT COUNT(*) FROM pos_hoan_tien');
    k('H30a I19 · I8 · I1 không có dòng lệch sau mọi khoản hoàn của bài (≥ 15 khoản)', soKhoan >= 15 && lech.length === 0, `${soKhoan} khoản · ${lech.slice(0, 3).join(' | ')}`);
    // H30c I19 CỘNG khoản hoàn tiền mặt / CK: dòng sổ hoàn dựng tay vượt số khách đã trả → I19 báo đúng đơn đó (gỡ dòng ngay sau khi đo)
    const vuot = await ban(20000);
    let l19 = [], idV = null, loiV = '';   // kho chưa có sổ (code gốc) → ca ĐỎ kèm lỗi, khối H30 chạy tiếp tới các ca Q13
    try {
      idV = Number((await db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, so_tien, cach, nguoi, luc)
        VALUES (?, -990001, ?, 25000, 'tien_mat', 'thu_ht2', ?)`, [vuot.id, vuot.code, `${HOM_NAY}T09:00:00`])).lastInsertRowid);
      l19 = await B.I19(ql);
    } catch (e) { loiV = e.message; }
    if (idV) await db.run('DELETE FROM pos_hoan_tien WHERE id = ?', [idV]);
    k('H30c I19 cộng sổ hoàn tiền mặt / CK: hoàn 25.000 > đơn 20.000 → I19 báo đơn đó', !loiV && l19.some((x) => x.startsWith(`đơn ${vuot.code}:`)),
      loiV || l19.join(' | ').slice(0, 200));
    // H30d (soát vòng 1, Q9): I1 với đơn hoàn hết qua sổ hoàn mới — mã bill dùng SAU lúc hoàn → PHẢI báo; dùng TRƯỚC → không báo (K5);
    // đơn 'refunded' không có lúc hoàn nào → PHẢI báo (không để NULL lặng lẽ cho qua). Gỡ dòng ngay sau khi đo.
    const maI1 = [];
    const ganMa = async (o, luc) => { const c = 'HT2I1' + o.id; maI1.push(c); await db.run('INSERT INTO pos_signup_codes (code, order_id, claimed_at) VALUES (?, ?, ?)', [c, o.id, luc]); return c; };
    const sau = await ban(20000), truoc = await ban(20000), khong = await ban(20000);
    const hs = await lamThang({ order_id: sau.id, so_tien: 20000, cach: 'tien_mat' });
    const ht1 = await lamThang({ order_id: truoc.id, so_tien: 20000, cach: 'tien_mat' });
    const lucH = async (o) => (await mot('SELECT MAX(luc) AS l FROM pos_hoan_tien WHERE order_id = ?', [o.id]))?.l || `${HOM_NAY}T08:00:00`;
    await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [khong.id]);   // đơn refunded không qua đường hoàn nào
    const mSau = await ganMa(sau, (await lucH(sau)).slice(0, 10) + 'T23:59:00');
    const mTruoc = await ganMa(truoc, (await lucH(truoc)).slice(0, 10) + 'T00:00:01');
    const mKhong = await ganMa(khong, `${HOM_NAY}T08:00:00`);
    const l1 = await B.I1(ql);
    for (const c of maI1) await db.run('DELETE FROM pos_signup_codes WHERE code = ?', [c]);
    await db.run("UPDATE pos_orders SET status = 'completed' WHERE id = ?", [khong.id]);
    const baoMa = (c) => l1.some((x) => x.startsWith(`mã ${c} `));
    k('H30d I1: hoàn hết qua sổ mới rồi mã dùng SAU → báo; dùng TRƯỚC → không báo; refunded không lúc hoàn → báo', la(hs, 200) && la(ht1, 200)
      && (await don(sau.id)).status === 'refunded' && baoMa(mSau) && !baoMa(mTruoc) && baoMa(mKhong), `${moTa(hs)} · ${l1.join(' | ').slice(0, 300)}`);
    datGio(`${NGAY_BAN}T10:00:00`);
    const d = await ban(50000, { sl: 2 });
    // Q13g: đơn mang chiết khấu (ghi thẳng cột — tổng đơn không đổi) để báo cáo chiết khấu có số của đơn này
    await db.run("UPDATE pos_orders SET discount = 5000, discount_code = 'HT2Q13G' WHERE id = ?", [d.id]);
    const truocBan = await goi('chu', 'GET', `/reports/daily?date=${NGAY_BAN}`);
    const kyBan = `from=${NGAY_BAN}&to=${NGAY_BAN}`;
    const spTruoc = await goi('chu', 'GET', `/reports/products?${kyBan}`), ckTruoc = await goi('chu', 'GET', `/reports/discounts?${kyBan}`);
    datGio(`${HOM_NAY}T20:00:00`);
    const truocHoan = await goi('chu', 'GET', `/reports/daily?date=${HOM_NAY}`);
    // số TRƯỚC của /sales · /staff · sổ sách — Q13c–e so BẰNG phần tăng (soát vòng 1: số tất định, không so "≥")
    const kyHn = (r) => (r.j.sales || []).find((x) => x.period === HOM_NAY) || {};
    const s0 = await goi('chu', 'GET', `/reports/sales?from=${NGAY_BAN}&to=${HOM_NAY}`);
    const nvChu = (r) => (Array.isArray(r.j) ? r.j : []).find((x) => x.staff === ten.chu) || {};
    const st0 = await goi('chu', 'GET', `/reports/staff?from=${HOM_NAY}&to=${HOM_NAY}`);
    const ss0 = await doiSoat.soSach(HOM_NAY, HOM_NAY);
    const hh = await lamThang({ order_id: d.id, so_tien: 100000, cach: 'tien_mat' });
    k('Q13 tiền đề: hoàn hết ngày sau → 200, đơn refunded', la(hh, 200) && (await don(d.id)).status === 'refunded', moTa(hh));
    const sauBan = await goi('chu', 'GET', `/reports/daily?date=${NGAY_BAN}`);
    const sauHoan = await goi('chu', 'GET', `/reports/daily?date=${HOM_NAY}`);
    const tb = (r) => Number(r.j.order_stats?.total_revenue || 0);
    k('Q13a ngày bán: tiền bán KHÔNG đổi khi hoàn hết ngày sau (đơn không rút khỏi ngày bán)', la(hh, 200) && tb(sauBan) === tb(truocBan) && tb(truocBan) >= 100000, `${tb(truocBan)} → ${tb(sauBan)}`);
    // Q13g (soát vòng 1): top món /daily, /products, /discounts của NGÀY BÁN không đổi khi đơn hoàn hết ngày sau (cùng vị từ doanh thu)
    const spSau = await goi('chu', 'GET', `/reports/products?${kyBan}`), ckSau = await goi('chu', 'GET', `/reports/discounts?${kyBan}`);
    const slTop = (r) => Number((r.j.top_products || []).find((x) => x.product_code === sp.code)?.total_quantity || 0);
    const slSp = (r) => Number((Array.isArray(r.j) ? r.j : []).find((x) => Number(x.product_id) === Number(sp.id))?.total_quantity || 0);
    const maCk = (r) => Number((r.j.by_code || []).find((x) => x.discount_code === 'HT2Q13G')?.usage_count || 0);
    const ckTong = (r) => Number(r.j.summary?.total_discount_amount || 0);
    k('Q13g ngày bán: top món, báo cáo sản phẩm, chiết khấu (tổng + theo mã) KHÔNG đổi khi đơn hoàn hết ngày sau', la(hh, 200) && slTop(truocBan) >= 2
      && slTop(sauBan) === slTop(truocBan) && slSp(spTruoc) >= 2 && slSp(spSau) === slSp(spTruoc) && maCk(ckTruoc) === 1 && maCk(ckSau) === 1
      && ckTong(ckTruoc) >= 5000 && ckTong(ckSau) === ckTong(ckTruoc),
    JSON.stringify({ top: [slTop(truocBan), slTop(sauBan)], sp: [slSp(spTruoc), slSp(spSau)], ma: [maCk(ckTruoc), maCk(ckSau)], ck: [ckTong(ckTruoc), ckTong(ckSau)] }));
    const ht = (r) => r.j.hoan_tra || {};
    k('Q13b ngày hoàn: "Hoàn trả" +100.000 (có đơn #, ngày bán), doanh thu thuần = tiền bán − hoàn trả', Number(ht(sauHoan).tong) - Number(ht(truocHoan).tong || 0) === 100000
      && (ht(sauHoan).dong || []).some((x) => x.ma_don === d.code && x.ngay_ban === NGAY_BAN)
      && Number(sauHoan.j.doanh_thu_thuan) === tb(sauHoan) - Number(ht(sauHoan).tong), JSON.stringify({ ht: ht(sauHoan).tong, dtt: sauHoan.j.doanh_thu_thuan, tb: tb(sauHoan) }));
    const s = await goi('chu', 'GET', `/reports/sales?from=${NGAY_BAN}&to=${HOM_NAY}`);
    const ky = (p) => (s.j.sales || []).find((x) => x.period === p) || {};
    k('Q13c /sales: hoan_tra ngày hoàn tăng ĐÚNG 100.000, revenue ngày hoàn không đổi, doanh_thu_thuan = revenue − hoan_tra; total_hoan_tra tăng đúng 100.000',
      Number(ky(HOM_NAY).hoan_tra) - Number(kyHn(s0).hoan_tra || 0) === 100000 && Number(ky(HOM_NAY).revenue || 0) === Number(kyHn(s0).revenue || 0)
      && Number(ky(HOM_NAY).doanh_thu_thuan) === Number(ky(HOM_NAY).revenue || 0) - Number(ky(HOM_NAY).hoan_tra)
      && Number(s.j.totals?.total_hoan_tra) - Number(s0.j.totals?.total_hoan_tra || 0) === 100000, `${JSON.stringify(kyHn(s0))} → ${JSON.stringify(ky(HOM_NAY))}`);
    const st = await goi('chu', 'GET', `/reports/staff?from=${HOM_NAY}&to=${HOM_NAY}`);
    k('Q13d /staff: hoan_tra của người bán (chủ quán) tăng ĐÚNG 100.000 theo ngày hoàn', Number(nvChu(st).hoan_tra) - Number(nvChu(st0).hoan_tra || 0) === 100000,
      `${JSON.stringify(nvChu(st0))} → ${JSON.stringify(nvChu(st))}`);
    const ss = await doiSoat.soSach(HOM_NAY, HOM_NAY);
    k('Q13e sổ sách: ban_hang.hoan_tra tăng ĐÚNG 100.000, tiền bán không đổi, doanh thu thật đã trừ', Number(ss.ban_hang?.hoan_tra) - Number(ss0.ban_hang?.hoan_tra || 0) === 100000
      && ss.ban_hang.tong_ban === ss0.ban_hang?.tong_ban
      && ss.ban_hang.doanh_thu_that === ss.ban_hang.tong_ban - ss.ban_hang.thuong_nap_da_dung - ss.ban_hang.qua_chao_mung_da_dung - ss.ban_hang.hoan_tra,
    `${JSON.stringify(ss0.ban_hang)} → ${JSON.stringify(ss.ban_hang)}`);
    // Q13f (K5): đơn hoàn qua yêu cầu hoàn VÍ cũ (refunds.js) giữ cách tính cũ — RÚT khỏi tiền bán ngày bán (Q13 cách B chỉ cho sổ pos_hoan_tien)
    datGio(`${NGAY_BAN}T11:00:00`);
    const sdtC = sdtMoi();
    await goi('chu', 'POST', '/wallets/topup', { phone: sdtC, amount: 70000, customer_name: 'Khách Q13f', payment_method: 'cash' });
    const c = await ban(35000, { sdt: sdtC, sl: 2, cash_amount: 0, balance_amount: 70000, payment_method: 'balance' });
    const truocCu = tb(await goi('chu', 'GET', `/reports/daily?date=${NGAY_BAN}`));
    datGio(`${HOM_NAY}T20:10:00`);
    const rq = await goi('nv', 'POST', '/refunds', { order_id: c.id, reason: 'Khách đổi ý' });
    const ap = await goi('chu', 'POST', `/refunds/${rq.j?.refund_id}/approve`, {});
    const sauCu = tb(await goi('chu', 'GET', `/reports/daily?date=${NGAY_BAN}`));
    k('Q13f (K5) đơn hoàn qua yêu cầu hoàn ví cũ → rút khỏi tiền bán ngày bán như trước (giảm đúng 70.000)', la(ap, 200)
      && (await don(c.id)).status === 'refunded' && truocCu - sauCu === 70000, `${moTa(rq)} ${moTa(ap)} ${truocCu} → ${sauCu}`);
  });

  // ═══ H32 · H33 — đường song song (K4): dọn dữ liệu thử · khách tự xoá tài khoản ═══
  muc('[H32 · H33] Dọn dữ liệu thử mang theo khoản hoàn (két đã đếm giữ đơn) · xoá tài khoản: chặn khi còn yêu cầu hoàn chờ (Q7), ẩn danh sổ hoàn');
  await chay('H32', async () => {
    const donThu = require(path.join(MAY_CHU, 'utils', 'donThu.js'));
    datGio('2026-12-14T10:00:00');
    const sdt = sdtMoi();
    const d = await ban(30000, { sdt });
    datGio(`${HOM_NAY}T20:30:00`);
    const h = await lamThang({ order_id: d.id, so_tien: 10000, cach: 'tien_mat' });
    const coDon = (lk) => (lk.don || []).some((o) => Number(o.id) === Number(d.id));
    const lk = await donThu.lietKe({ sdt: [sdt] });
    k('H32a dọn dữ liệu thử theo SĐT: dòng hoàn đi theo đơn (pos_hoan_tien 1 dòng), đơn trong danh sách dọn', la(h, 200) && lk.so_dong?.pos_hoan_tien === 1 && coDon(lk),
      JSON.stringify({ h: h.status, sd: lk.so_dong, don: coDon(lk) }));
    // két đếm 15.12 (sau ngày bán, trước ngày hoàn) + hôm nay: tiền BÁN 14.12 thuộc lần đếm đầu (chưa có mốc → không lệch); tiền mặt HOÀN hôm nay
    // thuộc két hôm nay (đã có mốc 15.12) → xoá đơn làm lệch két đã đếm → đơn phải GIỮ (donThu.js tienMatTheoNgay)
    for (const ky of ['2026-12-15', HOM_NAY]) await db.run("INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, de_lai, nguoi, luc) VALUES ('ket', ?, 0, 0, 'thu_ht2', ?)", [ky, ky + 'T22:00:00']);
    const lk2 = await donThu.lietKe({ sdt: [sdt] });
    await db.run("DELETE FROM pos_doi_soat_ghi WHERE nguoi = 'thu_ht2'");
    k('H32b két hôm nay đã đếm có khoản hoàn tiền mặt của đơn → đơn GIỮ lại, không dọn', !coDon(lk2) && (lk2.giu_lai?.don || []).some((o) => o.code === d.code),
      JSON.stringify(lk2.giu_lai?.don));
    // H32c (MA-GIAM-2): dọn đơn completed có mã đã ĐỔI CHỮ → trả lượt theo id và ảnh chụp nhật ký có dòng mã theo id (không phải mã mới trùng chữ)
    const luot = (i) => so('SELECT used_count FROM pos_discount_codes WHERE id = ?', [i]);
    const mCu = Number((await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('HTDT', 'fixed', 10000, 0, 0, 1)")).lastInsertRowid);
    const sdtM = sdtMoi();
    datGio('2026-12-14T11:00:00');
    const g = await ban(50000, { sdt: sdtM, sl: 2, discount_code: 'HTDT', cash_amount: 90000 });
    datGio(`${HOM_NAY}T20:40:00`);
    await db.run("UPDATE pos_discount_codes SET code = 'HTDT-CU' WHERE id = ?", [mCu]);
    const mMoi = Number((await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES ('HTDT', 'fixed', 10000, 0, 3, 1)")).lastInsertRowid);
    const lk3 = await donThu.lietKe({ sdt: [sdtM] });
    const kq = await donThu.donDuLieuThu({ sdt: [sdtM], go_xac_nhan: donThu.CHU_XAC_NHAN, ma_xac_nhan: lk3.ma_xac_nhan }, 'thu_ht2');
    const chup = (await q("SELECT details FROM pos_sync_logs WHERE type = 'don_thu_chup' AND file_name = ? ORDER BY record_count", [`don_thu#${kq?.nhat_ky_id}`]))
      .map((r) => r.details).join('');
    let sua = [];
    try { sua = JSON.parse(chup).sua_truoc.pos_discount_codes || []; } catch { sua = []; }
    k('H32c dọn đơn dùng mã đã đổi chữ → mã cũ trả lượt (1 → 0), mã mới trùng chữ giữ 3, ảnh chụp có dòng mã cũ (theo id)', Number(kq?.da_don) > 0
      && await luot(mCu) === 0 && await luot(mMoi) === 3 && sua.some((r) => Number(r.id) === mCu), JSON.stringify({ da: kq?.da_don, cu: await luot(mCu), moi: await luot(mMoi),
        chup: sua.map((r) => r.id), g: g.total }));
  });
  await chay('H33', async () => {
    const xoaTK = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
    datGio(`${HOM_NAY}T21:00:00`);
    const sdt = sdtMoi();
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách xoá HT2', ?)", [sdt, `${HOM_NAY}T21:00:00`]);
    const d = await ban(40000, { sdt });
    const ck = await lamThang({ order_id: d.id, so_tien: 10000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '9876543210', ngan_hang: 'ACB', ten: 'TRAN THI B' } });
    const cho = await xin('nv', { order_id: d.id, so_tien: 5000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const khach = () => mot('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
    const kq1 = await xoaTK.xoaTaiKhoan(await khach());
    k('H33a còn yêu cầu hoàn đang chờ → xoá tài khoản bị chặn CON_DON_DANG_LAM (Q7), sổ hoàn còn nguyên', la(ck, 200) && la(cho, 200) && kq1?.loi === 'CON_DON_DANG_LAM'
      && (await soHoan(d.id))[0]?.khach_sdt === sdt, `${moTa(ck)} · ${moTa(cho)} · ${JSON.stringify(kq1)}`);
    datGio('2026-12-18T03:00:00');   // yêu cầu hết hạn (4 giờ) → không còn chặn
    const kq2 = await xoaTK.xoaTaiKhoan(await khach());
    const s = await soHoan(d.id);
    k('H33b yêu cầu đã hết hạn → xoá được; sổ hoàn không còn SĐT, không còn số tài khoản', kq2?.daXoa === true && s.length === 1 && s[0].khach_sdt !== sdt
      && s[0].tai_khoan === null && Number(s[0].so_tien) === 10000, JSON.stringify({ kq2, s: s.map((x) => [x.khach_sdt, x.tai_khoan, x.so_tien]) }));
    // H33c (soát vòng 1): dò GIÁ TRỊ trong MỌI bảng (không chỉ sổ hoàn) — yêu cầu hoàn CK chép số tài khoản vào pos_yeu_cau.du_lieu
    const bang = (await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\'")).map((r) => r.name);
    const con = [];
    for (const b of bang) {
      const cot = (await db.query(`PRAGMA table_info("${b}")`)).map((c) => c.name);
      const dk = cot.map((c) => `CAST("${c}" AS TEXT) LIKE ? OR CAST("${c}" AS TEXT) LIKE ?`).join(' OR ');
      const n = (await db.queryOne(`SELECT COUNT(*) AS n FROM "${b}" WHERE ${dk}`, cot.flatMap(() => ['%9876543210%', `%${sdt}%`]))).n;
      if (Number(n) > 0) con.push(`${b}:${n}`);
    }
    k('H33c sau khi xoá: KHÔNG bảng nào còn số tài khoản 9876543210 hay SĐT khách (dò cả pos_yeu_cau)', bang.length > 20 && bang.includes('pos_yeu_cau')
      && con.length === 0, `${bang.length} bảng · còn: ${con.join(', ')}`);
    // H33d · H33e (soát vòng 2 lỗi 2): khách ĐÃ XOÁ tài khoản (SĐT trên đơn = khoá XOA-<id>) → không có "vào tài khoản" (tiền vào ví ẩn danh = mất)
    const dX = await don(d.id);
    const gX = await xem(d.id);
    const soYc = () => so("SELECT COUNT(*) FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ?", [d.id]);
    const ycTruoc = await soYc();
    const xX = await xin('nv', { order_id: d.id, so_tien: 1000, cach: 'vao_vi', nguoi_duyet: ten.ql1 });
    const ycMoi = await soYc() - ycTruoc;
    k('H33d đơn của khách đã xoá TK → hộp không có vao_vi (vẫn có tiền mặt); nhân viên xin vào tài khoản → 400 VAO_VI_KHONG_DUOC, không thêm yêu cầu',
      String(dX.customer_phone).startsWith('XOA-') && la(gX, 200) && !(gX.j.cach || []).includes('vao_vi') && (gX.j.cach || []).includes('tien_mat')
      && la(xX, 400, 'VAO_VI_KHONG_DUOC') && ycMoi === 0, `${dX.customer_phone} ${JSON.stringify(gX.j.cach)} ${moTa(xX)} thêm ${ycMoi}`);
    // lúc DUYỆT: xin "vào tài khoản" khi khách còn tài khoản, SĐT đơn thành khoá ẩn danh trước lúc duyệt (dựng thẳng — đường xoá thật bị chặn khi còn yêu cầu
    // chờ, H33a) → duyệt 409 HET_HIEU_LUC, không sổ hoàn, ví ẩn danh không có tiền
    const sdtE = sdtMoi();
    const e = await ban(40000, { sdt: sdtE });
    const xE = await xin('nv', { order_id: e.id, so_tien: 5000, cach: 'vao_vi', nguoi_duyet: ten.ql1 });
    const anDanh = 'XOA-HT2E' + e.id;
    await db.run('UPDATE pos_orders SET customer_phone = ? WHERE id = ?', [anDanh, e.id]);
    const dE = await duyet(yId(xE), 'ql1');
    const ttE = (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yId(xE)]))?.trang_thai;
    k('H33e SĐT đơn thành khoá XOA- sau lúc xin "vào tài khoản" → duyệt 409 HET_HIEU_LUC, yêu cầu het_hieu_luc, sổ hoàn trống, ví ẩn danh 0', la(xE, 200)
      && la(dE, 409, 'HET_HIEU_LUC') && ttE === 'het_hieu_luc' && (await soHoan(e.id)).length === 0 && await vi(anDanh) === 0, `${moTa(xE)} ${moTa(dE)} ${ttE} ví ${await vi(anDanh)}`);
  });

  await chay('H35', async () => {
    // duyệt hoàn ví CŨ (refunds.js) đưa đơn sang 'refunded' → yêu cầu hoàn tiền đang chờ của đơn hết hiệu lực NGAY (cùng hàm đóng của huỷ)
    const sdt = sdtMoi();
    await goi('chu', 'POST', '/wallets/topup', { phone: sdt, amount: 50000, customer_name: 'Khách HT2', payment_method: 'cash' });
    const d = await ban(50000, { sdt, sl: 2, cash_amount: 50000, balance_amount: 50000, payment_method: 'mixed' });
    const x = await xin('nv', { order_id: d.id, so_tien: 10000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const rq = await goi('nv', 'POST', '/refunds', { order_id: d.id, reason: 'Khách đổi ý' });
    const rid = rq.j?.refund_id;
    const ap = await goi('chu', 'POST', `/refunds/${rid}/approve`, {});
    const tt = (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yId(x)]))?.trang_thai;
    k('H35 duyệt hoàn ví cũ (đơn → refunded) → yêu cầu hoàn tiền đang chờ của đơn het_hieu_luc ngay', la(x, 200) && la(ap, 200) && (await don(d.id)).status === 'refunded'
      && tt === 'het_hieu_luc', `${moTa(x)} ${moTa(rq)} ${JSON.stringify(rq.j).slice(0, 120)} ${moTa(ap)} ${tt}`);
  });
  await chay('H34', async () => {
    // khuôn thu_SAOLUU2 D1: bảng tiền xuất được nhưng file cũ không ghi đè (xoá dòng hoàn = mở lại trần → hoàn lần hai); ảnh nhị phân không vào ô Excel
    const bk = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    const dau = bk.indexOf('const BANG_KHONG_KHOI_PHUC'), khongKP = dau < 0 ? '' : bk.slice(dau, bk.indexOf('];', dau));
    k('H34 sao lưu: pos_hoan_tien xuất được (bỏ cột ảnh) và nằm trong danh sách KHÔNG khôi phục bằng file',
      /\{ name: 'pos_hoan_tien', [^}]*boCot: \['anh'\] \}/.test(bk) && khongKP.includes("'pos_hoan_tien'"), `khongKP ${khongKP.includes("'pos_hoan_tien'")}`);
  });

  // ═══ H36 (soát vòng 1) — đơn đi cả đường hoàn mới lẫn đường hoàn ví cũ · đơn trả bằng ví ═══
  muc('[H36] Đơn đã có khoản hoàn có duyệt → đường hoàn ví cũ chặn (tạo + duyệt) · khoản hoàn mới từ chối yêu cầu ví cũ đang chờ · đơn trả bằng ví → lời đúng');
  await chay('H36', async () => {
    datGio('2026-12-18T03:10:00');
    const donVi = async () => {
      const sdt = sdtMoi();
      await goi('chu', 'POST', '/wallets/topup', { phone: sdt, amount: 50000, customer_name: 'Khách HT2', payment_method: 'cash' });
      return don((await ban(50000, { sdt, sl: 2, cash_amount: 50000, balance_amount: 50000, payment_method: 'mixed' })).id);
    };
    const a = await donVi();
    const h = await lamThang({ order_id: a.id, so_tien: 50000, cach: 'tien_mat' });
    const rq = await goi('nv', 'POST', '/refunds', { order_id: a.id, reason: 'Khách đổi ý' });
    k('H36a đơn đã hoàn 50.000 tiền mặt có duyệt → tạo yêu cầu hoàn ví cũ 409 DON_DA_HOAN_TIEN, đơn vẫn completed', la(h, 200) && la(rq, 409, 'DON_DA_HOAN_TIEN')
      && (await don(a.id)).status === 'completed', `${moTa(h)} · ${moTa(rq)}`);
    const b = await donVi();
    const rq2 = await goi('nv', 'POST', '/refunds', { order_id: b.id, reason: 'Khách đổi ý' });
    const h2 = await lamThang({ order_id: b.id, so_tien: 10000, cach: 'tien_mat' });
    const r2 = await mot('SELECT status, rejection_reason FROM pos_refund_requests WHERE id = ?', [rq2.j?.refund_id]);
    const ap2 = await goi('chu', 'POST', `/refunds/${rq2.j?.refund_id}/approve`, {});
    k('H36b yêu cầu hoàn ví cũ đang chờ + khoản hoàn mới → yêu cầu cũ rejected ngay (không treo), duyệt nó → 400, đơn vẫn completed', la(rq2, 200) && la(h2, 200)
      && r2?.status === 'rejected' && /hoàn tiền có duyệt/.test(r2?.rejection_reason || '') && la(ap2, 400) && (await don(b.id)).status === 'completed',
    `${moTa(rq2)} · ${moTa(h2)} · ${JSON.stringify(r2)} · ${moTa(ap2)}`);
    // dữ liệu cũ: yêu cầu ví cũ còn chờ cùng lúc với khoản hoàn mới (tạo trước bản vá) → duyệt bị chặn, ví không đổi
    const c = await donVi();
    await lamThang({ order_id: c.id, so_tien: 10000, cach: 'tien_mat' });
    const rid = Number((await db.run(`INSERT INTO pos_refund_requests (order_id, customer_phone, order_total, balance_paid, refund_amount, status, requested_by, requested_at, reason)
      VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, 'cũ')`, [c.id, c.customer_phone, c.total, c.balance_amount, c.balance_amount, ten.nv, '2026-12-18T03:10:00'])).lastInsertRowid);
    const viTruoc = await vi(c.customer_phone);
    const ap3 = await goi('chu', 'POST', `/refunds/${rid}/approve`, {});
    k('H36c yêu cầu ví cũ còn chờ (dữ liệu cũ) của đơn đã có khoản hoàn → duyệt 409 DON_DA_HOAN_TIEN, ví không đổi, đơn completed', la(ap3, 409, 'DON_DA_HOAN_TIEN')
      && await vi(c.customer_phone) === viTruoc && (await don(c.id)).status === 'completed', moTa(ap3));
    // K5: đơn chưa có khoản hoàn mới → đường hoàn ví cũ vẫn chạy (Q13f / H35 phủ duyệt; đây phủ tạo)
    const e = await donVi();
    const rq4 = await goi('nv', 'POST', '/refunds', { order_id: e.id, reason: 'Khách đổi ý' });
    k('H36d K5: đơn chưa hoàn tiền mới → tạo yêu cầu hoàn ví cũ 200', la(rq4, 200), moTa(rq4));
    // đơn trả 100% bằng ví: trần 0 nhưng CHƯA hoàn đồng nào → lời chỉ đường Huỷ đơn, không phải "đã hoàn hết"
    const sdt = sdtMoi();
    await goi('chu', 'POST', '/wallets/topup', { phone: sdt, amount: 50000, customer_name: 'Khách HT2', payment_method: 'cash' });
    const f = await ban(30000, { sdt, cash_amount: 0, balance_amount: 30000, payment_method: 'balance' });
    const x = await lamThang({ order_id: f.id, so_tien: 1000, cach: 'tien_mat' });
    k('H36e đơn trả 100% bằng ví → 409 DON_TRA_BANG_VI (không DON_DA_HOAN_HET)', la(x, 409, 'DON_TRA_BANG_VI'), moTa(x));
    // H19 (kế hoạch; soát vòng 1 — trước chỉ có bằng chứng đọc code): lỗi GIỮA giao dịch — ghi ví hỏng SAU khi đã ghi sổ hoàn + yêu cầu → rollback hết
    const g = await don((await ban(30000, { sdt: sdtMoi() })).id);
    await db.run(`CREATE TRIGGER ht2_loi_giua BEFORE INSERT ON pos_balance_transactions WHEN NEW.order_id = ${Number(g.id)} BEGIN SELECT RAISE(ABORT, 'HT2 loi giua'); END`);
    const viG = await vi(g.customer_phone);
    let lg;
    try { imLang(); lg = await lamThang({ order_id: g.id, so_tien: 10000, cach: 'vao_vi' }); } finally { noiLai(); await db.run('DROP TRIGGER IF EXISTS ht2_loi_giua'); }
    const lai = await lamThang({ order_id: g.id, so_tien: 10000, cach: 'vao_vi' });
    k('H19 lỗi giữa giao dịch → 5xx; không sổ hoàn, không yêu cầu, ví + đơn y nguyên; bấm lại (mã mới) → hoàn được', lg?.status >= 500 && lg?.status < 600
      && await so("SELECT COUNT(*) FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ?", [g.id]) === 1 && la(lai, 200)
      && (await soHoan(g.id)).length === 1 && await vi(g.customer_phone) - viG === 10000, `${moTa(lg)} · ${moTa(lai)}`);
    // H19b (soát vòng 2 lỗi 5): hoàn hết mà câu đổi đơn sang 'refunded' không đổi dòng nào (đơn vừa đổi — dựng bằng trigger RAISE(IGNORE)) → 409, rollback hết
    const hh = await don((await ban(20000, { sdt: sdtMoi() })).id);
    await db.run(`CREATE TRIGGER ht2_bo_qua BEFORE UPDATE OF status ON pos_orders WHEN NEW.id = ${Number(hh.id)} AND NEW.status = 'refunded' BEGIN SELECT RAISE(IGNORE); END`);
    let lh;
    try { lh = await lamThang({ order_id: hh.id, so_tien: 20000, cach: 'tien_mat' }); } finally { await db.run('DROP TRIGGER IF EXISTS ht2_bo_qua'); }
    k('H19b hoàn hết mà đơn không đổi được sang refunded → 409 DON_KHONG_HOAN_DUOC; không sổ hoàn, không yêu cầu, đơn vẫn completed', la(lh, 409, 'DON_KHONG_HOAN_DUOC')
      && (await soHoan(hh.id)).length === 0 && await so("SELECT COUNT(*) FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ?", [hh.id]) === 0
      && (await don(hh.id)).status === 'completed', `${moTa(lh)} sổ ${(await soHoan(hh.id)).length} đơn ${(await don(hh.id)).status}`);
  });

  // ═══ H29b (soát vòng 1) — nhật ký đơn đủ MỌI bước của yêu cầu hoàn: xin · từ chối · hết hạn · hết hiệu lực · duyệt · ảnh ═══
  muc('[H29b] Nhật ký đơn: xin · bị từ chối · hết hạn · hết hiệu lực (huỷ đơn) · duyệt · gắn ảnh — mỗi bước một dòng loại hoan_tien');
  await chay('H29b', async () => {
    datGio('2026-12-18T04:00:00');
    const d = await ban(50000, { sl: 2 });
    const nk = async () => (await db.query("SELECT noi_dung FROM pos_order_log WHERE order_id = ? AND loai = 'hoan_tien' ORDER BY id", [d.id])).map((r) => r.noi_dung);
    const x1 = await xin('nv', { order_id: d.id, so_tien: 3000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const tc = await goi('ql1', 'POST', `/viec/yeu-cau/${yId(x1)}/tu-choi`, { ly_do: 'Sai số tiền' });
    const x2 = await xin('nv', { order_id: d.id, so_tien: 4000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    datGio('2026-12-18T09:00:00');   // quá 4 giờ → hết hạn khi hộp Cần duyệt mở
    const hop = await goi('ql1', 'GET', '/viec/hop');
    const x3 = await xin('nv', { order_id: d.id, so_tien: 5000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '0123456789', ngan_hang: 'VCB', ten: 'NGUYEN VAN A' }, nguoi_duyet: ten.ql1 });
    const dy = await duyet(yId(x3), 'ql1');
    const hoanId = (await soHoan(d.id))[0]?.id;
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]), Buffer.alloc(64, 1), Buffer.from([0xff, 0xd9])]);
    const anh = await goi('ql1', 'POST', `/hoan/${hoanId}/anh`, jpg, 'image/jpeg');
    const x4 = await xin('nv', { order_id: d.id, so_tien: 6000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const huy = await goi('chu', 'PUT', `/orders/${d.id}/cancel`, { ly_do_ma: 'pha_nham' });
    const dong = await nk();
    const co = (re) => dong.filter((t) => re.test(t)).length;
    k('H29b đủ 6 bước, mỗi bước đúng một dòng: 4 lần xin · từ chối (kèm lý do) · hết hạn · duyệt · ảnh · hết hiệu lực (đơn huỷ)',
      [x1, tc, x2, hop, x3, dy, anh, x4, huy].every((r) => la(r, 200)) && co(/^Xin hoàn/) === 4 && co(/^Yêu cầu hoàn 3\.000đ tiền mặt — bị từ chối: Sai số tiền$/) === 1
      && co(/^Yêu cầu hoàn 4\.000đ tiền mặt — hết hạn/) === 1 && co(/^Yêu cầu hoàn 6\.000đ tiền mặt — hết hiệu lực: Đơn đã huỷ ở quầy$/) === 1
      && co(/^Gắn ảnh biên lai/) === 1 && co(/^Hoàn 5\.000đ chuyển khoản · duyệt: ql1_ht2$/) === 1 && dong.length === 9,`${[x1, tc, x2, hop, x3, dy, anh, x4, huy].map((r) => r?.status).join(',')} · ${JSON.stringify(dong)}`);
  });

  // ═══ H37 (C2 — chủ quán 17.12) — quyền "Duyệt hoàn tiền" (approve_refund): MỘT vị từ cho danh sách người duyệt + cổng duyệt; chủ quán luôn được ═══
  muc('[H37] C2: quản lý bị tắt quyền Duyệt hoàn tiền → không trong danh sách, không chọn được, không duyệt được; chủ quán luôn được; bật lại → được');
  await chay('H37', async () => {
    datGio('2026-12-18T10:00:00');
    const quyen = (v) => db.run("UPDATE pos_permissions SET allowed = ? WHERE role = 'manager' AND permission = 'approve_refund'", [v]);
    const truoc = await so("SELECT allowed FROM pos_permissions WHERE role = 'manager' AND permission = 'approve_refund'");
    const d = await ban(50000, { sl: 2 });
    const x0 = await xin('nv', { order_id: d.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });   // gửi lúc quản lý còn quyền
    await quyen(0);
    try {
      const d2 = await ban(50000, { sl: 2 });
      const g = await xem(d2.id);
      const ds = (g.j.nguoi_duyet || []).map((n) => n.username);
      k('H37a tắt quyền → danh sách người duyệt KHÔNG có quản lý, vẫn có chủ quán', truoc === 1 && la(g, 200) && !ds.includes(ten.ql1) && !ds.includes(ten.ql2)
        && ds.includes(ten.chu), `${truoc} ${JSON.stringify(ds)}`);
      const x1 = await xin('nv', { order_id: d2.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
      k('H37b chọn quản lý không có quyền → 400 NGUOI_DUYET_SAI, không yêu cầu', la(x1, 400, 'NGUOI_DUYET_SAI')
        && await so("SELECT COUNT(*) FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ?", [d2.id]) === 0, moTa(x1));
      const hp = await goi('ql1', 'GET', '/viec/hop');
      const tt = await goi('ql1', 'GET', '/viec/tom-tat');
      const the0 = (hp.j.cho || []).find((t) => t.id === yId(x0));
      const dq = await duyet(yId(x0), 'ql1');
      k('H37c yêu cầu đã gửi ql1 trước khi tắt quyền: thẻ duoc_duyet false, chuông không có id; duyệt → 403 PERMISSION_DENIED (approve_refund), sổ hoàn trống',
        la(x0, 200) && !!the0 && the0.duoc_duyet === false && !(tt.j.cho_ids || []).includes(yId(x0)) && la(dq, 403, 'PERMISSION_DENIED')
        && dq.j.required_permission === 'approve_refund' && /Duyệt hoàn tiền/.test(dq.j.error || '') && (await soHoan(d.id)).length === 0,
      `${moTa(x0)} thẻ ${JSON.stringify(the0?.duoc_duyet)} chuông ${JSON.stringify(tt.j.cho_ids)} ${moTa(dq)} ${dq.j.required_permission}`);
      const dc = await duyet(yId(x0), 'chu');
      k('H37d chủ quán luôn duyệt được (PIN) → 200, một khoản hoàn', la(dc, 200) && (await soHoan(d.id)).length === 1, moTa(dc));
    } finally { await quyen(truoc); }
    const d3 = await ban(50000, { sl: 2 });
    const x3 = await xin('nv', { order_id: d3.id, so_tien: 1000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    const dy3 = await duyet(yId(x3), 'ql1');
    k('H37e K5: bật lại quyền → chọn ql1 được, ql1 duyệt 200', la(x3, 200) && la(dy3, 200) && (await soHoan(d3.id)).length === 1, `${moTa(x3)} ${moTa(dy3)}`);
    // H37f (soát vòng 2, nghi ngờ "lộ thông tin"): yêu cầu hoàn đã duyệt mang số TK khách → "Đã xử lý hôm nay" chỉ người được chọn + chủ quán thấy
    const d4 = await ban(50000, { sl: 2 });
    const x4 = await xin('nv', { order_id: d4.id, so_tien: 2000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '5556667778', ngan_hang: 'TCB', ten: 'LE VAN C' },
      nguoi_duyet: ten.ql1 });
    const dy4 = await duyet(yId(x4), 'ql1');
    const [h1, h2, hc] = [await goi('ql1', 'GET', '/viec/hop'), await goi('ql2', 'GET', '/viec/hop'), await goi('chu', 'GET', '/viec/hop')];
    const coX = (h) => (h.j.da_xu_ly || []).some((t) => t.id === yId(x4));
    k('H37f hoàn CK (có số TK) đã duyệt: "Đã xử lý hôm nay" của ql2 (không được chọn) KHÔNG có, không lộ số TK; ql1 và chủ quán có', la(x4, 200) && la(dy4, 200)
      && la(h2, 200) && !coX(h2) && !JSON.stringify(h2.j).includes('5556667778') && coX(h1) && coX(hc), `${moTa(x4)} ${moTa(dy4)} ql2 ${coX(h2)} ql1 ${coX(h1)} chủ ${coX(hc)}`);
    // H37g (soát vòng 3 lỗi 1 — C4): chủ quán LÀM THẲNG hoàn CK → người duyệt = chính chủ quán (không để trống) → chỉ chủ quán thấy, mọi quản lý KHÔNG thấy số TK
    const d5 = await ban(50000, { sl: 2 });
    const x5 = await lamThang({ order_id: d5.id, so_tien: 3000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '4443332221', ngan_hang: 'ACB', ten: 'PHAM THI D' } });
    const [g1, g2, gc] = [await goi('ql1', 'GET', '/viec/hop'), await goi('ql2', 'GET', '/viec/hop'), await goi('chu', 'GET', '/viec/hop')];
    const coY = (h) => (h.j.da_xu_ly || []).some((t) => t.id === yId(x5));
    const chon5 = await db.queryOne("SELECT nguoi_duyet_chon AS c FROM pos_yeu_cau WHERE id = ?", [yId(x5)]);
    k('H37g chủ quán làm thẳng hoàn CK: người duyệt ghi = chủ quán; "Đã xử lý hôm nay" của ql1 và ql2 KHÔNG có, không lộ số TK; chủ quán có', la(x5, 200)
      && chon5?.c === ten.chu && la(g1, 200) && la(g2, 200) && !coY(g1) && !coY(g2) && !JSON.stringify(g1.j).includes('4443332221')
      && !JSON.stringify(g2.j).includes('4443332221') && coY(gc), `${moTa(x5)} chọn ${chon5?.c} ql1 ${coY(g1)} ql2 ${coY(g2)} chủ ${coY(gc)}`);
  });

  // ═══ H38 (soát vòng 2 lỗi 4) — nhật ký "hết hạn" / "hết hiệu lực" chỉ cho dòng đổi THẬT; nhật ký hỏng ngoài giao dịch không làm hỏng hộp / duyệt ═══
  muc('[H38] Nhật ký rời "chờ": hai lượt xen nhau ghi đúng một dòng · nhật ký hỏng → hộp vẫn mở, duyệt vẫn trả hết hiệu lực');
  await chay('H38', async () => {
    const VD = require(path.join(MAY_CHU, 'viec', 'duLieu.js'));
    const loiNk = (orderId) => db.run(`CREATE TRIGGER ht2_nk_hong BEFORE INSERT ON pos_order_log WHEN NEW.order_id = ${Number(orderId)} BEGIN SELECT RAISE(ABORT, 'HT2 nk hong'); END`);
    const boLoiNk = () => db.run('DROP TRIGGER IF EXISTS ht2_nk_hong');
    datGio('2026-12-18T11:00:00');
    const d = await ban(30000);
    const x = await xin('nv', { order_id: d.id, so_tien: 2000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    datGio('2026-12-18T16:00:00');   // quá 4 giờ
    const luc = getNow();
    let chen = true;   // lượt 2 chạy TRỌN ngay sau câu đọc đầu tiên của lượt 1 (móc tất định — không trông vào may rủi của Promise.all)
    const boc = { ...db, query: async (sql, a) => { const r = await db.query(sql, a); if (chen && /trang_thai = 'cho'/.test(sql)) { chen = false; await VD.ghiHetHan(db, luc, true); } return r; } };
    imLang();
    try { await VD.ghiHetHan(boc, luc, true); } finally { noiLai(); }
    const dong = (await q("SELECT noi_dung FROM pos_order_log WHERE order_id = ? AND loai = 'hoan_tien'", [d.id])).map((r) => r.noi_dung).filter((t) => /— hết hạn/.test(t));
    const tt = (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yId(x)]))?.trang_thai;
    k('H38a hai lượt ghi hết hạn xen nhau → đúng MỘT dòng nhật ký "hết hạn", yêu cầu het_han', la(x, 200) && !chen && dong.length === 1 && tt === 'het_han',
      `${moTa(x)} chen ${!chen} ${JSON.stringify(dong)} ${tt}`);
    const e = await ban(30000);
    const xe = await xin('nv', { order_id: e.id, so_tien: 2000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    datGio('2026-12-18T21:00:00');
    await loiNk(e.id);
    let hp;
    try { hp = await goi('ql1', 'GET', '/viec/hop'); } finally { await boLoiNk(); }
    const tte = (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yId(xe)]))?.trang_thai;
    k('H38b nhật ký đơn hỏng lúc hộp ghi hết hạn → hộp vẫn 200, yêu cầu vẫn het_han', la(xe, 200) && la(hp, 200) && tte === 'het_han', `${moTa(xe)} ${moTa(hp)} ${tte}`);
    const f = await ban(30000);
    const xf = await xin('nv', { order_id: f.id, so_tien: 2000, cach: 'tien_mat', nguoi_duyet: ten.ql1 });
    await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, tao_luc)
      VALUES (?, 'Khách giao HT2', '0900000003', 'Số 3', 'bike', 'dang_giao', ?)`, [f.id, '2026-12-18T21:00:00']);
    await loiNk(f.id);
    let df;
    try { df = await duyet(yId(xf), 'ql1'); } finally { await boLoiNk(); }
    const ttf = (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yId(xf)]))?.trang_thai;
    k('H38c nhật ký đơn hỏng lúc ghi hết hiệu lực (sau rollback duyệt) → duyệt vẫn 409 HET_HIEU_LUC, yêu cầu het_hieu_luc, sổ hoàn trống', la(xf, 200)
      && la(df, 409, 'HET_HIEU_LUC') && ttf === 'het_hieu_luc' && (await soHoan(f.id)).length === 0, `${moTa(xf)} ${moTa(df)} ${ttf}`);
  });

  // ═══ H39 — HOAN-TIEN-2b: hai chỗ máy chủ phiếu 2b cho phép (duyệt chung trả `hoan` · cờ duoc_anh) + ca số tay của phiếu 2b ═══
  muc('[H39] 2b: đơn 85.000 tiền mặt — làm thẳng 25.000 còn 60.000 · phiếu chi · 85.001 bị chặn · duyệt chung trả `hoan` · cờ duoc_anh đúng người');
  await chay('H39', async () => {
    datGio('2026-12-19T09:00:00');
    const d = await ban(85000);
    const r = await lamThang({ order_id: d.id, so_tien: 25000, cach: 'tien_mat' });
    const x = await xem(d.id);
    k('H39a chủ quán + PIN hoàn 25.000 tiền mặt → 200, hoan.cach tien_mat; GET /hoan/don còn hoàn 60.000 (85.000 − 25.000)', la(r, 200) && r.j.hoan?.cach === 'tien_mat'
      && Number(r.j.hoan?.so_tien) === 25000 && x.j.tran === 60000, `${moTa(r)} ${JSON.stringify(r.j.hoan)} tran ${x.j.tran}`);
    const p1 = await goi('nv', 'POST', `/hoan/${r.j.hoan?.id}/in`);
    const p2 = await goi('nv', 'POST', `/hoan/${r.j.hoan?.id}/in`);
    k('H39b in phiếu chi bằng hoan.id vừa trả: lần 1 không "IN LẠI", lần 2 "IN LẠI · LẦN 2"', la(p1, 200) && p1.j.phieu?.in_lai === null && la(p2, 200)
      && p2.j.phieu?.in_lai === 'IN LẠI · LẦN 2', `${moTa(p1)} ${JSON.stringify(p1.j.phieu?.in_lai)} ${moTa(p2)} ${p2.j.phieu?.in_lai}`);
    const e = await ban(85000);
    const v = await lamThang({ order_id: e.id, so_tien: 85001, cach: 'tien_mat' });
    k('H39c gõ 85.001 trên đơn 85.000 → 400 VUOT_TRAN "Chỉ hoàn được tối đa 85.000đ", sổ hoàn trống', la(v, 400, 'VUOT_TRAN') && v.j.error === 'Chỉ hoàn được tối đa 85.000đ'
      && (await soHoan(e.id)).length === 0, moTa(v));
    const f = await ban(85000);
    const { x: xf, d: df } = await xinDuyet(f.id, { so_tien: 10000, cach: 'tien_mat' });
    const hf = (await q('SELECT id FROM pos_hoan_tien WHERE yeu_cau_id = ?', [yId(xf)]))[0];
    k('H39d nhân viên xin 10.000 tiền mặt chọn ql1 → ql1 duyệt: thân trả hoan { id = dòng sổ của yêu cầu, so_tien 10.000, cach tien_mat, het false }',
      la(xf, 200) && la(df, 200) && !!hf && df.j.hoan?.id === Number(hf.id) && df.j.hoan.so_tien === 10000 && df.j.hoan.cach === 'tien_mat' && df.j.hoan.het === false,
      `${moTa(df)} ${JSON.stringify(df?.j?.hoan)} sổ ${hf?.id}`);
    const pf = df?.j?.hoan?.id ? await goi('ql1', 'POST', `/hoan/${df.j.hoan.id}/in`) : null;
    k('H39d2 in phiếu chi ngay bằng hoan.id của câu duyệt (không đọc lại) → 200 lần 1, 10.000đ', la(pf, 200) && pf.j.phieu?.lan_in === 1 && pf.j.phieu.so_tien === 10000, moTa(pf));
    const g = await ban(50000);
    await xinDuyet(g.id, { so_tien: 5000, cach: 'chuyen_khoan', tai_khoan: { so_tk: '1122334455', ngan_hang: 'MB', ten: 'DO VAN E' } });
    const coCo = async (ai) => (await xem(g.id, ai)).j.da_hoan?.[0]?.duoc_anh;
    const truoc = [await coCo('nv'), await coCo('ql1'), await coCo('ql2'), await coCo('chu')];
    k('H39e cờ duoc_anh (CHÍNH vị từ duocAnh): nhân viên không duyệt khoản → false; ql1 (người duyệt), ql2 (quản lý), chủ quán → true',
      JSON.stringify(truoc) === '[false,true,true,true]', JSON.stringify(truoc));
    await db.run('UPDATE pos_hoan_tien SET nguoi = ? WHERE order_id = ?', [ten.nv, g.id]);
    k('H39e2 nhân viên LÀ người duyệt khoản → duoc_anh true; nhân viên khác → false', await coCo('nv') === true && await coCo('nv2') === false);
    const ds = (await xem(g.id, 'chu')).j.da_hoan || [];
    k('H39f danh sách khoản (GET /hoan/don) KHÔNG mang số tài khoản, kể cả với chủ quán', ds.length === 1 && !JSON.stringify(ds).includes('1122334455')
      && !('tai_khoan' in ds[0]), JSON.stringify(ds));
  });

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  sv.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI THỬ SẬP:', e); process.exit(2); });
