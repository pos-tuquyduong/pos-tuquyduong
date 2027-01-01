#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONVI-1a — nhiều hộ kinh doanh: danh sách hộ (hộ 1 = Thông tin quán), lịch khung giờ tự đổi hộ, đổi tay có PIN chủ quán,
 *  MỌI tiền vào gắn đúng một hộ (đơn quầy, phiên QR / tiền mặt / xác nhận tay, App, đơn sàn, nạp theo gói, nạp tay, tiền về muộn vào ví),
 *  khoá QR cho hộ chưa có cổng.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có server/ho/, chưa có cột ho_id). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DONVI1a.js
 *
 *  Khuôn thu_CKNOIDUNG1.js: database.js + libsql thật trên kho TẠM (ketNoiKho giả, P8); express riêng mount đúng đường như index.js.
 *  Giờ giả: thay Date toàn cục (getNow / new Date() của máy chủ đọc lúc gọi) — mốc giờ VN của HÔM NAY, trả lại ngay sau mỗi mục.
 *  Lịch thử (Q1 chủ quán: "Từ" tính, "Đến" không tính): 06:00 tới 12:00 hộ 1 · 12:00 tới 19:00 hộ 2 · ngoài khung = hộ mặc định (1).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_donvi1a_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_dv1a_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_dv1a_kh_' + ngauNhien();
const SP = { bin: '970000', soTk: '9990001234', khoa: 'sp_' + ngauNhien() };
process.env.SEPAY_BIN = SP.bin; process.env.SEPAY_SO_TK = SP.soTk; process.env.SEPAY_KHOA_WEBHOOK = SP.khoa;
process.env.CONG_QR = 'sepay';
// DONVI-1b: lịch chỉ nhận hộ đã có cổng chuyển khoản riêng → RIÊNG lúc lưu lịch, hộ 2 + 3 coi như đã cài Tingee; QR trong bài vẫn qua SePay của hộ 1.
let hoCoCong = true, dangLuuLich = 0;
for (const ho of [2, 3]) for (const [d, v] of [['CLIENT_ID', 'c' + ngauNhien()], ['SECRET_TOKEN', 's' + ngauNhien()], ['SO_TK', `99900012${ho}0`], ['BIN', `97000${ho}`]]) process.env[`TINGEE_HO${ho}_${d}`] = v;
const coCong = async (viec) => {
  if (!hoCoCong) return viec();
  dangLuuLich++; process.env.CONG_QR = 'tingee';
  try { return await viec(); } finally { if (!--dangLuuLich) process.env.CONG_QR = 'sepay'; }
};
const PIN = '2468';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);

const kySepay = (than, ts) => 'sha256=' + crypto.createHmac('sha256', SP.khoa).update(`${ts}.${than}`).digest('hex');

// Giờ giả: thay Date toàn cục, trả lại bằng datGio(null).
const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  const lech = ms - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const HOM_NAY = new DateGoc().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 10);
const luc = (gio) => datGio(DateGoc.parse(`${HOM_NAY}T${gio}+07:00`));   // gio 'HH:MM:SS' giờ VN của hôm nay
const LICH = [{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }];

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);

  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use('/api/sepay/webhook', express.raw({ type: '*/*', limit: '100kb' }));
  app.use(express.json());
  app.use('/api/pos/orders', require(R('don-mo-rong.js')));
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/sepay/webhook', tt.webhookSepay);
  app.use('/api/pos/kenh', require(path.join(GOC, 'server', 'kenh', 'duong.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  // Cửa mới của việc: trên code chưa vá chưa có tệp → không mount, mọi ca gọi /pos/ho nhận 404 (đỏ đúng chỗ, bài không sập).
  let tinh = null;
  try { app.use('/api/pos/ho', require(path.join(GOC, 'server', 'ho', 'duong.js'))); tinh = require(path.join(GOC, 'server', 'ho', 'tinh.js')); } catch (e) { /* code chưa vá */ }
  try { require(path.join(GOC, 'server', 'ho', 'nhip.js')).khoiDong(0); } catch (e) { /* trước DONVI-1b */ }   // máy chủ đã chạy lâu, không quầy nào có giỏ dở → hộ đang bán theo đúng lịch (giờ trong bài nhảy lùi)
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '30d' });
  const nv = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES ('nv_dv1a', 'x', 'NV', 'staff', 1, ?)", [getNow()])).lastInsertRowid);
  const tkNv = jwt.sign({ userId: nv }, KHOA_NV, { expiresIn: '30d' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['store_ten_ho_kd', 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG'], ['store_ma_so_thue', '0123456789'], ['store_address', 'LK4 - 129 Trương Định'],
    ['store_nguoi_dai_dien', 'Nguyễn Văn A']]) await datCaiDat(a, b);
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_dv1a', ?)", [bcrypt.hashSync(PIN, 4), getNow()]);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);
  const mon = (sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });

  const goi = async (method, url, body, tk = tkChu, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them.headers };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: them.tho ?? (body !== undefined ? JSON.stringify(body) : undefined) });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const mot = (sql, p = []) => db.queryOne(sql, p).catch((e) => ({ loi: e.message }));
  const dem = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const hoDon = async (id) => (await mot('SELECT ho_id FROM pos_orders WHERE id = ?', [id]))?.ho_id;
  const donMoi = async () => mot('SELECT id, ho_id FROM pos_orders ORDER BY id DESC LIMIT 1');
  const dongPhien = (id) => mot('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [id]);
  const donCuaPhien = async (id) => { const p = await dongPhien(id); return p?.order_id ? mot('SELECT id, ho_id FROM pos_orders WHERE id = ?', [p.order_id]) : null; };
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } finally { datGio(null); } };

  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(62000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' });
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const donTienMat = () => goi('POST', '/pos/orders', { items: [mon(1)], payment_method: 'cash', cash_amount: 25000, cash_received: 25000, change_amount: 0 });
  const taoPhien = (cach, them = {}) => goi('POST', '/pos/thanh-toan/phien', { don: { items: [mon(1)] }, cach, ...them });
  let soGd = 820000;
  const guiSepay = (p) => {
    const b = { id: ++soGd, gateway: 'Vietcombank', transactionDate: getNow().replace('T', ' '), accountNumber: SP.soTk, subAccount: '', code: null,
      content: `${p.noi_dung || ''} chuyen tien`, transferType: 'in', description: 'chuyen tien', transferAmount: p.con_lai, accumulated: 0, referenceCode: 'FT' + soGd };
    const tho = JSON.stringify(b), ts = String(Math.floor(Date.now() / 1000));   // Date giả đang chạy → cùng đồng hồ với máy chủ (lệch ≤ 300 s)
    return goi('POST', '/sepay/webhook', undefined, null, { headers: { 'Content-Type': 'application/json', 'X-SePay-Timestamp': ts, 'X-SePay-Signature': kySepay(tho, ts) }, tho });
  };
  const gio = { mon: [{ ma: `${sp.sx_product_type}_${sp.sx_product_id}`, so_luong: 1 }], cach_nhan: 'tai_quan' };
  let soKhoa = 0;
  const datApp = async (kh) => {
    const tong = (await goi('POST', '/kh/gio/bao-gia', gio, kh.tk)).j.tong;
    return goi('POST', '/kh/don', { ...gio, khoa_gui: `khoa-dv1a-${++soKhoa}-${ngauNhien().slice(0, 8)}`, tong_da_xem: tong, cach_tra: 'qr' }, kh.tk);
  };
  const donAppMoi = () => mot('SELECT ma, phien_id FROM pos_don_app ORDER BY id DESC LIMIT 1');
  const lich = (l, them = {}) => coCong(() => goi('PUT', '/pos/ho/lich', { lich: l, mac_dinh: 1, pin: PIN, ...them }));
  const doiTay = (ho, them = {}, tk = tkChu) => goi('POST', '/pos/ho/doi-tay', { ho, pin: PIN, ...them }, tk);
  const dsHo = () => goi('GET', '/pos/ho');
  const soNhatKy = (khoa) => dem('SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE khoa = ?', [khoa]);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] danh sách hộ — hộ 1 = Thông tin quán hiện có; thêm hộ chỉ chủ quán + PIN');
  await chay('A', async () => {
    const r = await dsHo();
    const h1 = (r.j.ho || [])[0] || {};
    k('A1 GET /pos/ho trên kho một hộ: đúng một hộ id 1 = các ô Thông tin quán đang có (tên hộ, MST, địa chỉ, người đại diện) — không phải điền lại',
      la(r, 200) && (r.j.ho || []).length === 1 && h1.id === 1 && h1.ten_ho_kd === 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG' && h1.ma_so_thue === '0123456789'
      && h1.dia_chi === 'LK4 - 129 Trương Định' && h1.nguoi_dai_dien === 'Nguyễn Văn A' && h1.dang_dung === true, moTa(r) + ' ' + js(r.j.ho));
    k('A1b hộ đang bán khi chỉ có một hộ = hộ 1 (mặc định)', r.j.dang_ban?.ho === 1, js(r.j.dang_ban));

    const b9 = await lich([{ tu: '06:00', den: '12:00', ho: 1 }]);
    const b9r = await lich([]);
    k('B9 quán một hộ: lưu lịch có khung → 400 LICH_HO_MOT_HO; lưu lịch rỗng vẫn được (200 — K5)', la(b9, 400, 'LICH_HO_MOT_HO') && la(b9r, 200), `${moTa(b9)} | ${moTa(b9r)}`);

    const hoMoi = { ten_ho_kd: 'HỘ KINH DOANH BỐN MÙA', nguoi_dai_dien: 'Trần Thị B', ma_so_thue: '012345678912', dia_chi: '12 Phố Huế', so_dkhkd: '01A8000123',
      ngay_cap_dkhkd: '01/12/2026', noi_cap_dkhkd: 'UBND phường Tương Mai' };
    const a2a = await goi('POST', '/pos/ho', { ...hoMoi, pin: PIN }, tkNv);
    const a2b = await goi('POST', '/pos/ho', { ...hoMoi });
    const a2c = await goi('POST', '/pos/ho', { ...hoMoi, ma_so_thue: '12345', pin: PIN });
    const a2d = await goi('POST', '/pos/ho', { ...hoMoi, ten_ho_kd: '  ', pin: PIN });
    const a2e = await goi('POST', '/pos/ho', { ...hoMoi, noi_cap_dkhkd: 'x'.repeat(151), pin: PIN });
    const a2f = await goi('POST', '/pos/ho', { ...hoMoi, pin: '0000' });
    const soHo = await dem('SELECT COUNT(*) AS n FROM pos_ho_kd');
    k('A2a nhân viên thêm hộ → 403 CHI_CHU_QUAN', la(a2a, 403, 'CHI_CHU_QUAN'), moTa(a2a));
    k('A2b chủ quán thêm hộ KHÔNG gõ PIN → 403 CAN_PIN_CHU_QUAN (không ăn lượt thử PIN)', la(a2b, 403, 'CAN_PIN_CHU_QUAN'), moTa(a2b));
    k('A2c MST sai mẫu → 400 MST_SAI · A2d tên hộ trống → 400 TEN_HO_TRONG · A2e nơi cấp quá 150 ký tự → 400 QUA_DAI',
      la(a2c, 400, 'MST_SAI') && la(a2d, 400, 'TEN_HO_TRONG') && la(a2e, 400, 'QUA_DAI'), `${moTa(a2c)} | ${moTa(a2d)} | ${moTa(a2e)}`);
    k('A2f sai PIN → 400 PIN_CHU_QUAN_SAI; chưa hộ nào được ghi', la(a2f, 400, 'PIN_CHU_QUAN_SAI') && soHo === 0, `${moTa(a2f)} · ${soHo} hộ`);
    const a2 = await goi('POST', '/pos/ho', { ...hoMoi, pin: PIN });
    const r2 = await dsHo();
    const h2 = (r2.j.ho || []).find((h) => h.id === 2) || {};
    k('A2 chủ quán + PIN thêm hộ → 200, hộ mới id 2, đọc lại đủ 7 ô, đang dùng; nhật ký Cài đặt có dòng "thêm hộ 2" (cửa ho_kd)',
      la(a2, 200) && a2.j.ho?.id === 2 && (r2.j.ho || []).length === 2 && h2.ten_ho_kd === hoMoi.ten_ho_kd && h2.ma_so_thue === hoMoi.ma_so_thue
      && h2.so_dkhkd === hoMoi.so_dkhkd && h2.ngay_cap_dkhkd === hoMoi.ngay_cap_dkhkd && h2.dang_dung === true
      && (await dem("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE cua = 'ho_kd' AND doi_tuong = 'ho:2' AND khoa = '_tao'")) === 1,
    `${moTa(a2)} ${js(r2.j.ho)}`);
    const cot = await db.query("SELECT name FROM pragma_table_info('pos_ho_kd')").catch(() => []);
    k('A3 bảng pos_ho_kd KHÔNG có cột khoá / bí mật (khoá cổng chỉ ở biến môi trường)',
      cot.length >= 8 && !cot.some((c) => /khoa|secret|token|api|checksum|pin|mat_khau|key/i.test(c.name)), js(cot.map((c) => c.name)));
    const a4 = await goi('PUT', '/pos/settings', { settings: { ho_lich: js([{ tu: '00:00', den: '23:59', ho: 2 }]) } });
    const a4b = await goi('PUT', '/pos/settings', { settings: { ho_doi_tay: js({ ho: 2, het_luc: '2999-01-01T00:00:00' }) } });
    k('A4 cửa Cài đặt chung KHÔNG ghi được lịch / đổi tay (lách PIN) → 403 KHOA_RIENG, khoá không được ghi',
      la(a4, 403, 'KHOA_RIENG') && la(a4b, 403, 'KHOA_RIENG') && !(await mot("SELECT value FROM pos_settings WHERE key = 'ho_doi_tay'"))?.value,
      `${moTa(a4)} | ${moTa(a4b)}`);
    const md4 = (await mot("SELECT value FROM pos_settings WHERE key = 'ho_mac_dinh'"))?.value;
    const a4c = await goi('PUT', '/pos/settings', { settings: { ho_mac_dinh: '2' } });
    const md4s = (await mot("SELECT value FROM pos_settings WHERE key = 'ho_mac_dinh'"))?.value;
    k('A4c cửa Cài đặt chung KHÔNG đổi được hộ mặc định (ho_mac_dinh — lách PIN) → 403 KHOA_RIENG, giá trị không đổi',
      la(a4c, 403, 'KHOA_RIENG') && md4s === md4 && md4s !== '2', `${moTa(a4c)} · ${md4} → ${md4s}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] lịch khung giờ — "Từ" tính, "Đến" không tính; liền nhau, không hở, không chồng, không vắt qua nửa đêm');
  await chay('B', async () => {
    const ch = (gio, cau = { lich: LICH, macDinh: 1 }) => (tinh ? tinh.hoTheoGio(cau, `${HOM_NAY}T${gio}`).ho : undefined);
    k('B1 11:59:59 → hộ 1', ch('11:59:59') === 1, String(ch('11:59:59')));
    k('B2 12:00:00 → hộ 2 (đúng 12:00 là của khung sau)', ch('12:00:00') === 2, String(ch('12:00:00')));
    k('B3 19:00:00 và 19:00:01 → hộ mặc định (giờ "Đến" của khung cuối không tính)', ch('19:00:00') === 1 && ch('19:00:01') === 1
      && ch('18:59:59') === 2, `${ch('18:59:59')} ${ch('19:00:00')} ${ch('19:00:01')}`);
    k('B4 05:59:59 → hộ mặc định; 06:00:00 → hộ 1; mặc định đổi thành 2 thì 05:59:59 → 2', ch('05:59:59') === 1 && ch('06:00:00') === 1
      && ch('05:59:59', { lich: LICH, macDinh: 2 }) === 2, `${ch('05:59:59')} ${ch('06:00:00')}`);

    hoCoCong = false;
    const b14 = await lich(LICH);
    hoCoCong = true;
    k('B14 DONVI-1b: lịch có hộ 2 chưa cài cổng chuyển khoản → 400 HO_CHUA_CO_CONG, lịch không đổi', la(b14, 400, 'HO_CHUA_CO_CONG') && js((await dsHo()).j.lich) === '[]', moTa(b14));
    const b0 = await lich(LICH, { pin: undefined });
    const b0nv = await goi('PUT', '/pos/ho/lich', { lich: LICH, mac_dinh: 1, pin: PIN }, tkNv);
    k('B11 lưu lịch không PIN → 403 CAN_PIN_CHU_QUAN; nhân viên → 403 CHI_CHU_QUAN', la(b0, 403, 'CAN_PIN_CHU_QUAN') && la(b0nv, 403, 'CHI_CHU_QUAN'),
      `${moTa(b0)} | ${moTa(b0nv)}`);
    const b5 = await lich([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:01', den: '19:00', ho: 2 }]);
    k('B5 khung hở 1 phút (12:00 → 12:01) → 400 LICH_HO_HO, câu nêu đúng giờ hở', la(b5, 400, 'LICH_HO_HO') && /12:01/.test(b5.j.error) && /12:00/.test(b5.j.error), moTa(b5));
    const b6 = await lich([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '11:59', den: '19:00', ho: 2 }]);
    k('B6 khung chồng 1 phút (11:59 < 12:00) → 400 LICH_HO_CHONG', la(b6, 400, 'LICH_HO_CHONG') && /11:59/.test(b6.j.error), moTa(b6));
    const b7 = await lich([{ tu: '18:00', den: '02:00', ho: 2 }]);
    const b7b = await lich([{ tu: '12:00', den: '12:00', ho: 2 }]);
    k('B7 khung vắt qua nửa đêm (18:00–02:00) và khung rỗng (12:00–12:00) → 400 LICH_HO_QUA_DEM', la(b7, 400, 'LICH_HO_QUA_DEM') && la(b7b, 400, 'LICH_HO_QUA_DEM'),
      `${moTa(b7)} | ${moTa(b7b)}`);
    const b7c = await lich([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 9 }]);
    const b7d = await lich([{ tu: '6:00', den: '12:00', ho: 1 }]);
    k('B7b hộ không có → 400 HO_KHONG_DUNG; giờ sai dạng (6:00) → 400 LICH_HO_SAI', la(b7c, 400, 'HO_KHONG_DUNG') && la(b7d, 400, 'LICH_HO_SAI'), `${moTa(b7c)} | ${moTa(b7d)}`);
    const b10 = await lich([{ tu: '06:00', den: '11:59', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }]);
    k('B10 nhập nguyên văn ví dụ phiếu "06:00–11:59 / 12:00–19:00" → 400 LICH_HO_HO với câu chỉ cách ghi (Q1: "Đến" của khung trước = "Từ" của khung sau)',
      la(b10, 400, 'LICH_HO_HO') && /"Đến"/.test(b10.j.error) && /"Từ"/.test(b10.j.error), moTa(b10));
    const b13a = await lich([{ tu: '06:00', den: '12:0', ho: 1 }]);
    const b13b = await lich([{ tu: '12:00', den: '24:00', ho: 2 }]);
    const phut = (i) => `00:${String(i).padStart(2, '0')}`;
    const khung = (n) => Array.from({ length: n }, (_, i) => ({ tu: phut(i), den: phut(i + 1), ho: i % 2 ? 2 : 1 }));
    const b13c = await lich(khung(25));
    const b13d = await lich(khung(24));
    k('B13 giờ "Đến" sai dạng (12:0) → 400 LICH_HO_SAI · "Đến" 24:00 → 400 LICH_HO_SAI · 25 khung → 400 LICH_HO_SAI · 24 khung liền nhau → 200 (ngay dưới trần)',
      la(b13a, 400, 'LICH_HO_SAI') && la(b13b, 400, 'LICH_HO_SAI') && la(b13c, 400, 'LICH_HO_SAI') && la(b13d, 200),
      `${moTa(b13a)} | ${moTa(b13b)} | ${moTa(b13c)} | ${moTa(b13d)}`);
    const truoc = await soNhatKy('ho_lich');
    const b8 = await lich(LICH);
    const r = await dsHo();
    k('B8 lịch đúng → 200; đọc lại đúng 2 khung; nhật ký Cài đặt có dòng ho_lich mới', la(b8, 200) && js(r.j.lich) === js(LICH) && r.j.mac_dinh === 1
      && (await soNhatKy('ho_lich')) === truoc + 1, `${moTa(b8)} ${js(r.j.lich)} · nhật ký ${truoc} → ${await soNhatKy('ho_lich')}`);
    const b12 = await lich([LICH[1], LICH[0]]);
    const r12 = await dsHo();
    k('B12 lịch gửi NGƯỢC thứ tự (12:00–19:00 trước 06:00–12:00) → 200, đọc lại xếp theo giờ "Từ" (K5 — không chặn oan)',
      la(b12, 200) && js(r12.j.lich) === js(LICH), `${moTa(b12)} ${js(r12.j.lich)}`);
    const a5 = await goi('PUT', '/pos/ho/2', { dang_dung: false, pin: PIN });
    k('A5 tắt hộ đang có trong lịch → 400 HO_DANG_DUNG (hộ vẫn bật)', la(a5, 400, 'HO_DANG_DUNG') && (await dsHo()).j.ho?.find((h) => h.id === 2)?.dang_dung === true, moTa(a5));
    const a5b = await goi('PUT', '/pos/ho/1', { ten_ho_kd: 'X', pin: PIN });
    k('A5b hộ 1 không sửa ở cửa này (sửa ở hộp Thông tin quán) → 400 HO_1_SUA_O_THONG_TIN_QUAN', la(a5b, 400, 'HO_1_SUA_O_THONG_TIN_QUAN'), moTa(a5b));
    const nkDc = () => dem("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE cua = 'ho_kd' AND doi_tuong = 'ho:2' AND khoa = 'dia_chi'");
    const nkA5c = await nkDc();
    const a5c = await goi('PUT', '/pos/ho/2', { dia_chi: '14 Phố Huế', pin: PIN });
    k('A5c sửa địa chỉ hộ 2 (chủ quán + PIN) → 200, đọc lại thấy địa chỉ mới; nhật ký Cài đặt có ĐÚNG một dòng mới (ho:2 · dia_chi)',
      la(a5c, 200) && (await dsHo()).j.ho?.find((h) => h.id === 2)?.dia_chi === '14 Phố Huế' && (await nkDc()) === nkA5c + 1,
      `${moTa(a5c)} · nhật ký ${nkA5c} → ${await nkDc()}`);
    const tenCu = (await mot('SELECT ten_ho_kd FROM pos_ho_kd WHERE id = 2'))?.ten_ho_kd;
    const a5d = await goi('PUT', '/pos/ho/2', { ten_ho_kd: '   ', pin: PIN });
    const tenSau = (await mot('SELECT ten_ho_kd FROM pos_ho_kd WHERE id = 2'))?.ten_ho_kd;
    k('A5d sửa hộ 2 thành tên toàn dấu cách → 400 TEN_HO_TRONG, tên giữ nguyên', la(a5d, 400, 'TEN_HO_TRONG') && !!tenCu && tenSau === tenCu, `${moTa(a5d)} · ${tenCu} → ${tenSau}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] đổi hộ bằng tay — PIN chủ quán, có hạn (tới hết khung đang chạy / đầu khung kế), ghi nhật ký');
  await chay('C', async () => {
    luc('09:00:00');
    const c0 = await doiTay(2, {}, tkNv);
    const c1 = await doiTay(2, { pin: undefined });
    const c2 = await doiTay(2, { pin: '0000' });
    k('C0 nhân viên không quyền Cài đặt → 403 · C1 không PIN → 403 CAN_PIN_CHU_QUAN · C2 sai PIN → 400 PIN_CHU_QUAN_SAI',
      c0.status === 403 && la(c1, 403, 'CAN_PIN_CHU_QUAN') && la(c2, 400, 'PIN_CHU_QUAN_SAI'), `${moTa(c0)} | ${moTa(c1)} | ${moTa(c2)}`);
    const nk0 = await soNhatKy('ho_doi_tay');
    const c3 = await doiTay(2);
    const d1 = await donTienMat();
    k('C3 09:00 đúng PIN đổi sang hộ 2 → 200, hạn = 12:00:00 hôm nay (hết khung hộ 1); đơn tạo sau đó mang hộ 2; nhật ký có dòng ho_doi_tay',
      la(c3, 200) && c3.j.doi_tay?.het_luc === `${HOM_NAY}T12:00:00` && la(d1, 200) && (await hoDon(d1.j.order?.id)) === 2 && (await soNhatKy('ho_doi_tay')) === nk0 + 1,
      `${moTa(c3)} ${js(c3.j.doi_tay)} · đơn hộ ${await hoDon(d1.j.order?.id)}`);
    luc('11:59:59');
    const d2 = await donTienMat();
    k('C3b 11:59:59 (đổi tay còn hạn) → đơn hộ 2', (await hoDon(d2.j.order?.id)) === 2, String(await hoDon(d2.j.order?.id)));
    luc('05:00:00');
    const c4 = await doiTay(2);
    luc('05:59:59');
    const d3 = await donTienMat();
    luc('06:00:00');
    const d4 = await donTienMat();
    k('C4 05:00 (ngoài khung) đổi sang hộ 2 → hạn tới đầu khung kế (06:00:00); 05:59:59 → hộ 2; 06:00:00 → về lịch (hộ 1)',
      c4.j.doi_tay?.het_luc === `${HOM_NAY}T06:00:00` && (await hoDon(d3.j.order?.id)) === 2 && (await hoDon(d4.j.order?.id)) === 1,
      `${js(c4.j.doi_tay)} · ${await hoDon(d3.j.order?.id)} ${await hoDon(d4.j.order?.id)}`);
    luc('20:00:00');
    const c4b = await doiTay(2);
    k('C4b 20:00 (không còn khung nào trong ngày) → hạn = hết ngày (00:00:00 ngày mai)', /T00:00:00$/.test(c4b.j.doi_tay?.het_luc || '') && c4b.j.doi_tay.het_luc > `${HOM_NAY}T23`,
      js(c4b.j.doi_tay));
    luc('13:00:00');
    const nk1 = await soNhatKy('ho_doi_tay');
    const [x, y] = await Promise.all([doiTay(1), doiTay(2)]);
    const cuoi = JSON.parse((await mot("SELECT value FROM pos_settings WHERE key = 'ho_doi_tay'"))?.value || 'null');
    k('C5 hai người cùng đổi tay (hộ 1 và hộ 2) cùng lúc → cả hai 200, nhật ký đủ 2 dòng, hộ đang bán = lần ghi sau (một trong hai, đúng hạn 19:00:00)',
      la(x, 200) && la(y, 200) && (await soNhatKy('ho_doi_tay')) === nk1 + 2 && [1, 2].includes(cuoi?.ho) && cuoi?.het_luc === `${HOM_NAY}T19:00:00`
      && (await dsHo()).j.dang_ban?.ho === cuoi?.ho, `${moTa(x)} | ${moTa(y)} · ${js(cuoi)}`);
    await doiTay(2);   // trả về hộ theo lịch của 13:00 (hộ 2) trước khi sang mục D — đổi tay hết hạn 19:00 hôm nay
    await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'").catch(() => {});
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] mọi tiền vào gắn đúng một hộ — giờ máy chủ lúc ghi đơn; phiên mang hộ của lúc TẠO phiên');
  await chay('D', async () => {
    luc('11:59:59');
    const a = await donTienMat();
    luc('12:00:00');
    const b = await donTienMat();
    k('D1 đơn tiền mặt 11:59:59 → hộ 1; 12:00:00 → hộ 2', la(a, 200) && la(b, 200) && (await hoDon(a.j.order?.id)) === 1 && (await hoDon(b.j.order?.id)) === 2,
      `${await hoDon(a.j.order?.id)} ${await hoDon(b.j.order?.id)}`);

    // D2: phiên tạo 11:59:59, thu 12:00:01 — QR (webhook SePay), tiền mặt phiên, xác nhận tay
    luc('11:59:59');
    const pq = (await taoPhien('payos')).j.phien || {};
    const pt = (await taoPhien('tien_mat')).j.phien || {};
    const pk = (await taoPhien('ck_tay')).j.phien || {};
    const hoPhien = [(await dongPhien(pq.id))?.ho_id, (await dongPhien(pt.id))?.ho_id, (await dongPhien(pk.id))?.ho_id];
    luc('12:00:01');
    const w = await guiSepay(pq);
    const c = await goi('POST', `/pos/thanh-toan/phien/${pt.id}/chot`, { cash_received: 25000 });
    const x = await goi('POST', `/pos/thanh-toan/phien/${pk.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản QR tĩnh' });
    const hoD2 = [(await donCuaPhien(pq.id))?.ho_id, (await donCuaPhien(pt.id))?.ho_id, (await donCuaPhien(pk.id))?.ho_id];
    k('D2 phiên tạo 11:59:59 mang hộ 1 (QR · tiền mặt · CK tay)', js(hoPhien) === js([1, 1, 1]), js(hoPhien));
    k('D2b thu lúc 12:00:01 (giờ đã là hộ 2) — webhook QR · chốt tiền mặt · xác nhận tay → cả ba đơn hộ 1 (theo phiên, không theo giờ chốt)',
      w.status === 200 && la(c, 200) && la(x, 200) && js(hoD2) === js([1, 1, 1]), `${moTa(w)} ${moTa(c)} ${moTa(x)} · ${js(hoD2)}`);

    // D10: phiên tạo 18:55 (hộ 2) chốt 19:00:01 (giờ đó là hộ mặc định 1) — hộ của phiên ≠ giá trị dự phòng 1, nên "luôn 1" và "theo giờ chốt" đều đỏ
    luc('18:55:00');
    const pt10 = (await taoPhien('tien_mat')).j.phien || {};
    const pk10 = (await taoPhien('ck_tay')).j.phien || {};
    const hoP10 = [(await dongPhien(pt10.id))?.ho_id, (await dongPhien(pk10.id))?.ho_id];
    luc('19:00:01');
    const c10 = await goi('POST', `/pos/thanh-toan/phien/${pt10.id}/chot`, { cash_received: 25000 });
    const x10 = await goi('POST', `/pos/thanh-toan/phien/${pk10.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản QR tĩnh hộ 2' });
    const hoD10 = [(await donCuaPhien(pt10.id))?.ho_id, (await donCuaPhien(pk10.id))?.ho_id];
    k('D10 phiên tạo 18:55 (hộ 2), chốt 19:00:01 (giờ đó là hộ mặc định 1) — tiền mặt · CK tay → phiên hộ 2, đơn hộ 2 (theo phiên)',
      js(hoP10) === js([2, 2]) && la(c10, 200) && la(x10, 200) && js(hoD10) === js([2, 2]), `${js(hoP10)} ${moTa(c10)} ${moTa(x10)} · ${js(hoD10)}`);

    // D3: App — đơn QR tạo 11:59:59, tiền về 12:00:01 → hộ 1
    const kh = await khach();
    luc('11:59:59');
    const ra = await datApp(kh);
    const da = await donAppMoi();
    const pa = await dongPhien(da?.phien_id);
    luc('12:00:01');
    const wa = await guiSepay(pa || {});
    k('D3 đơn App QR tạo 11:59:59, tiền về 12:00:01 → phiên hộ 1, đơn hộ 1', ra.status === 200 && pa?.ho_id === 1 && wa.status === 200
      && (await donCuaPhien(pa?.id))?.ho_id === 1, `${moTa(ra)} phiên ${pa?.ho_id} đơn ${(await donCuaPhien(pa?.id))?.ho_id}`);

    // D4: nạp theo gói (đơn qua taoDon), nạp tay (không đơn) — theo giờ; tiền App về muộn vào ví → hộ của PHIÊN
    const idGoi = Number((await db.run(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)
      VALUES ('Nạp thử', 100000, 110000, 1, 0, ?, ?, 'thu')`, [getNow(), getNow()])).lastInsertRowid);
    luc('12:30:00');
    const n1 = await goi('POST', '/pos/orders', { customer_phone: kh.sdt, customer_name: 'K', items: [], goi_nap_id: idGoi, payment_method: 'cash', cash_amount: 100000,
      cash_received: 100000, change_amount: 0 });
    const n2 = await goi('POST', '/pos/wallets/topup', { phone: kh.sdt, amount: 50000, payment_method: 'cash' });
    const dongNapTay = await mot("SELECT ho_id FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup' AND order_id IS NULL ORDER BY id DESC LIMIT 1", [kh.sdt]);
    k('D4 12:30 bán gói nạp (đơn) → hộ 2; nạp tay (dòng ví không đơn) → hộ 2', la(n1, 200) && (await hoDon(n1.j.order?.id)) === 2 && la(n2, 200) && dongNapTay?.ho_id === 2,
      `${moTa(n1)} ${await hoDon(n1.j.order?.id)} · ${moTa(n2)} ${js(dongNapTay)}`);
    luc('11:58:00');
    await datApp(kh);
    const dm = await donAppMoi();
    const pm = await dongPhien(dm?.phien_id);
    luc('12:05:00');
    const huy = await goi('POST', `/kh/don/${dm?.ma}/huy`, {}, kh.tk);
    const wm = await guiSepay(pm || {});
    const dongMuon = await mot("SELECT ho_id, amount FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup' ORDER BY id DESC LIMIT 1", [kh.sdt]);
    k('D4b đơn App QR tạo 11:58 rồi huỷ, tiền về 12:05 → cộng vào ví, dòng ví mang hộ của PHIÊN (hộ 1)', pm?.ho_id === 1 && huy.status === 200 && wm.status === 200
      && dongMuon?.amount === pm?.con_lai && dongMuon?.ho_id === 1, `${moTa(huy)} ${moTa(wm)} ${js(dongMuon)}`);

    // D5: phiên tạo TRƯỚC nâng cấp (ho_id NULL) chốt trong giờ hộ 2 → hộ 1
    luc('12:10:00');
    const p5 = (await taoPhien('tien_mat')).j.phien || {};
    await db.run('UPDATE pos_phien_thanh_toan SET ho_id = NULL WHERE id = ?', [p5.id]).catch(() => {});
    const c5 = await goi('POST', `/pos/thanh-toan/phien/${p5.id}/chot`, { cash_received: 25000 });
    k('D5 phiên cũ (ho_id NULL — tạo trước nâng cấp) chốt lúc 12:10 (giờ hộ 2) → đơn hộ 1 (dữ liệu cũ một hộ), không lỗi',
      la(c5, 200) && (await donCuaPhien(p5.id))?.ho_id === 1, `${moTa(c5)} ${js(await donCuaPhien(p5.id))}`);

    // D6: hai người cùng bấm — phiên hộ 1 chốt cùng lúc với đơn tiền mặt hộ 2; hai báo tiền cùng lúc cho MỘT phiên → MỘT đơn hộ phiên
    luc('11:59:58');
    const p6 = (await taoPhien('tien_mat')).j.phien || {};
    const p6q = (await taoPhien('payos')).j.phien || {};
    luc('12:00:02');
    const truoc = await dem('SELECT COUNT(*) AS n FROM pos_orders');
    const [r6a, r6b, w6a, w6b] = await Promise.all([goi('POST', `/pos/thanh-toan/phien/${p6.id}/chot`, { cash_received: 25000 }), donTienMat(), guiSepay(p6q), guiSepay(p6q)]);
    const sau = await dem('SELECT COUNT(*) AS n FROM pos_orders');
    const soDonPhien = await dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan WHERE id = ? AND order_id IS NOT NULL', [p6q.id]);
    k('D6 cùng lúc 12:00:02: chốt phiên (tạo 11:59:58) → hộ 1, đơn tiền mặt mới → hộ 2, hai báo tiền của một phiên QR → MỘT đơn hộ 1 (3 đơn mới)',
      la(r6a, 200) && la(r6b, 200) && (await donCuaPhien(p6.id))?.ho_id === 1 && (await hoDon(r6b.j.order?.id)) === 2 && w6a.status === 200 && w6b.status === 200
      && soDonPhien === 1 && (await donCuaPhien(p6q.id))?.ho_id === 1 && sau === truoc + 3, `${sau - truoc} đơn mới · ${(await donCuaPhien(p6.id))?.ho_id} ${await hoDon(r6b.j.order?.id)} ${(await donCuaPhien(p6q.id))?.ho_id}`);

    // D7: đơn sàn (Q6 — theo giờ như quầy)
    await db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to = 'GF'");
    const gf = await mot("SELECT id FROM pos_kenh WHERE tien_to = 'GF'");
    const donSan = (ma) => goi('POST', '/pos/kenh/don', { kenh_id: gf.id, ma_san: ma, items: [mon(1)], ma_gui: `dv1a-san-${ma}-${ngauNhien().slice(0, 6)}` });
    luc('11:59:59');
    const s1 = await donSan('GF0001');
    luc('12:00:00');
    const s2 = await donSan('GF0002');
    const hoSan = async (r) => hoDon(r.j.order?.id ?? r.j.data?.order?.id);
    k('D7 đơn sàn 11:59:59 → hộ 1; 12:00:00 → hộ 2', la(s1, 200) && la(s2, 200) && (await hoSan(s1)) === 1 && (await hoSan(s2)) === 2,
      `${moTa(s1)} ${moTa(s2)} · ${await hoSan(s1)} ${await hoSan(s2)} ${js(s1.j).slice(0, 120)}`);
    const moi = await donMoi();
    k('D8 không đơn nào thiếu hộ (mọi đơn tạo sau nâng cấp có ho_id 1 hoặc 2)', moi && !moi.loi
      && (await dem('SELECT COUNT(*) AS n FROM pos_orders WHERE ho_id IS NULL OR ho_id NOT IN (1, 2)')) === 0, js(moi));

    // D9: xác nhận tay phiên CK của khách mà hàng thật mất trước lúc xác nhận (thanh-toan.js hoanTayHetHang) → tiền vào ví mang hộ của PHIÊN
    const sp2 = await mot('SELECT * FROM pos_products WHERE is_active = 1 AND id <> ? ORDER BY id LIMIT 1', [sp.id]);
    await db.run('UPDATE pos_products SET price = 30000, ton_gan_nhat = NULL WHERE id = ?', [sp2.id]);
    const kh9 = await khach();
    luc('11:59:00');
    const p9 = (await goi('POST', '/pos/thanh-toan/phien', { don: { items: [{ product_id: sp2.id, sx_product_type: sp2.sx_product_type, sx_product_id: sp2.sx_product_id,
      quantity: 1 }], customer_phone: kh9.sdt, customer_name: 'K9' }, cach: 'ck_tay' })).j.phien || {};
    const lo = await mot('SELECT id FROM kho_lo WHERE san_pham_id = ? ORDER BY id DESC LIMIT 1', [sp2.id]);
    const con = Number((await mot(`SELECT COALESCE(SUM(d.so_luong), 0) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
      WHERE d.lo_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [lo?.id]))?.n || 0);
    const idPs = Number((await db.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc, su_co)
      VALUES ('PS', 'DV1A-PS-1', 'da_duyet', 'thu', ?, 'thu', ?, 'hong')`, [getNow(), getNow()])).lastInsertRowid);
    await db.run("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, 'phat_sinh')", [idPs, sp2.id, lo?.id, -con]);
    luc('12:00:30');
    const x9 = await goi('POST', `/pos/thanh-toan/phien/${p9.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản QR tĩnh' });
    const vi9 = await mot("SELECT ho_id, amount FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup' ORDER BY id DESC LIMIT 1", [kh9.sdt]);
    k('D9 phiên CK tay tạo 11:59 (hộ 1), hàng mất, xác nhận tay 12:00:30 → HET_HANG, hoàn vào ví ĐÚNG số tiền, dòng ví mang hộ của PHIÊN (hộ 1)',
      x9.status === 400 && x9.j.hoan?.vao_vi === p9.con_lai && vi9?.amount === p9.con_lai && vi9?.ho_id === 1, `${moTa(x9)} ${js(x9.j.hoan)} ${js(vi9)}`);

    // D9b: cùng đường hoàn tay, phiên tạo lúc HỘ 2 bán — hộ 1 cũng là giá trị dự phòng nên D9 một mình không phân biệt "hộ của phiên" với "luôn 1"
    const phieuPs = async (so, sl) => {
      const id = Number((await db.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc, su_co)
        VALUES ('PS', ?, 'da_duyet', 'thu', ?, 'thu', ?, 'hong')`, [so, getNow(), getNow()])).lastInsertRowid);
      await db.run("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, 'phat_sinh')", [id, sp2.id, lo?.id, sl]);
    };
    await phieuPs('DV1A-PS-2', con);   // trả lại hàng D9 đã xoá
    const kh9b = await khach();
    luc('13:00:00');
    const p9b = (await goi('POST', '/pos/thanh-toan/phien', { don: { items: [{ product_id: sp2.id, sx_product_type: sp2.sx_product_type, sx_product_id: sp2.sx_product_id,
      quantity: 1 }], customer_phone: kh9b.sdt, customer_name: 'K9b' }, cach: 'ck_tay' })).j.phien || {};
    const con9b = Number((await mot(`SELECT COALESCE(SUM(d.so_luong), 0) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
      WHERE d.lo_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [lo?.id]))?.n || 0);
    await phieuPs('DV1A-PS-3', -con9b);
    luc('13:05:00');
    const x9b = await goi('POST', `/pos/thanh-toan/phien/${p9b.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản QR tĩnh hộ 2' });
    const vi9b = await mot("SELECT ho_id, amount FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup' ORDER BY id DESC LIMIT 1", [kh9b.sdt]);
    k('D9b phiên CK tay tạo 13:00 (hộ 2), hàng mất, xác nhận tay → HET_HANG, hoàn vào ví ĐÚNG số tiền, dòng ví mang hộ 2 (hộ của PHIÊN, không phải 1)',
      con > 0 && p9b.con_lai > 0 && (await dongPhien(p9b.id))?.ho_id === 2 && x9b.status === 400 && x9b.j.hoan?.vao_vi === p9b.con_lai
      && vi9b?.amount === p9b.con_lai && vi9b?.ho_id === 2, `${con} ${con9b} ${js(p9b).slice(0, 80)} ${moTa(x9b)} ${js(x9b.j.hoan)} ${js(vi9b)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] khoá QR — hộ chưa có cổng (tới 1c) không bao giờ ra QR (QR hiện có trỏ vào tài khoản hộ 1)');
  await chay('E', async () => {
    luc('13:00:00');
    const truoc = await dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    const e1 = await taoPhien('payos');
    const sau = await dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    k('E1 13:00 (hộ 2 đang bán) tạo phiên QR → 503 PAYOS_CHUA_CAU_HINH (cùng mã "cổng chưa cài"), lời nêu hộ; không ghi phiên',
      la(e1, 503, 'PAYOS_CHUA_CAU_HINH') && /[Hh]ộ kinh doanh/.test(e1.j.error || '') && sau === truoc, `${moTa(e1)} · phiên ${truoc}→${sau}`);
    const e1b = await taoPhien('tien_mat');
    k('E1b 13:00 phiên tiền mặt (hộ 2) vẫn tạo được — chỉ QR bị khoá (K5)', la(e1b, 200), moTa(e1b));
    luc('09:00:00');
    const e2 = await taoPhien('payos');
    k('E2 09:00 (hộ 1) tạo phiên QR → 200, có QR như cũ (K5)', la(e2, 200) && !!e2.j.phien?.qr, moTa(e2));
    // E3: đơn App QR lúc hộ 2 bán → mã CÓ SẴN trong hợp đồng (cổng QR chưa cài), không 500 LOI_MAY_CHU, không ghi phiên
    const kh3 = await khach();
    luc('13:00:00');
    const p3 = await dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    const e3 = await datApp(kh3);
    const p3b = await dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    k('E3 13:00 đơn App QR (hộ 2) → 503 PAYOS_CHUA_CAU_HINH (mã hợp đồng sẵn có, không 500 LOI_MAY_CHU), không ghi phiên', la(e3, 503, 'PAYOS_CHUA_CAU_HINH') && p3b === p3,
      `${moTa(e3)} · phiên ${p3}→${p3b}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] sao lưu — khôi phục tệp cũ KHÔNG đổi hộ đang bán (lịch / hộ mặc định / đổi tay giữ nguyên), bảng hộ không ghi đè vào máy đang bán');
  await chay('F', async () => {
    const khoaHo = async () => js(await db.query("SELECT key, value FROM pos_settings WHERE key IN ('ho_lich', 'ho_mac_dinh', 'ho_doi_tay') ORDER BY key"));
    const truoc = await khoaHo();
    const tep = (trang) => {
      const wb = XLSX.utils.book_new();
      for (const [ten, dong] of trang) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dong), ten);
      const f = new FormData();
      f.append('file', new Blob([XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })]), 'sl.xlsx');
      return f;
    };
    const luc0 = getNow();
    const f1 = tep([['Cài đặt', [{ key: 'ho_lich', value: '[]', updated_at: luc0 }, { key: 'ho_mac_dinh', value: '2', updated_at: luc0 },
      { key: 'ho_doi_tay', value: js({ ho: 2, het_luc: '2999-01-01T00:00:00' }), updated_at: luc0 }, { key: 'store_slogan', value: 'thử DV1A', updated_at: luc0 }]]]);
    const r1 = await goi('POST', '/pos/backup/restore', undefined, tkChu, { tho: f1 });
    const slogan = (await mot("SELECT value FROM pos_settings WHERE key = 'store_slogan'"))?.value;
    k('F1 khôi phục tệp có trang Cài đặt (máy đang bán) → 200, khoá khác về theo tệp, còn lịch / hộ mặc định / đổi tay GIỮ NGUYÊN giá trị đang dùng',
      r1.status === 200 && slogan === 'thử DV1A' && (await khoaHo()) === truoc && truoc.includes('ho_lich'), `${moTa(r1)} · ${slogan} · ${truoc} → ${await khoaHo()}`);
    imLang();
    const x = await fetch(goc + '/pos/backup/export-all', { headers: { Authorization: 'Bearer ' + tkChu } }).finally(noiLai);
    const wb = x.status === 200 ? XLSX.read(Buffer.from(await x.arrayBuffer()), { type: 'buffer' }) : null;
    const dongHo = wb?.Sheets['Hộ kinh doanh'] ? XLSX.utils.sheet_to_json(wb.Sheets['Hộ kinh doanh']) : [];
    const f2 = tep([['Hộ kinh doanh', [{ id: 2, ten_ho_kd: 'HỘ GHI ĐÈ', dang_dung: 1, tao_luc: luc0 }]]]);
    const r2 = await goi('POST', '/pos/backup/restore', undefined, tkChu, { tho: f2 });
    k('F2 "Sao lưu toàn bộ" có trang Hộ kinh doanh (hộ 2); khôi phục trang đó vào máy đang bán → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, tên hộ không đổi',
      dongHo.some((h) => Number(h.id) === 2) && la(r2, 400, 'KHOI_PHUC_TRANG_TIEN_BI_CHAN')
      && (await mot('SELECT ten_ho_kd FROM pos_ho_kd WHERE id = 2'))?.ten_ho_kd === 'HỘ KINH DOANH BỐN MÙA', `HTTP ${x.status} ${dongHo.length} dòng · ${moTa(r2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] cổng sửa / tắt hộ · đổi tay sang hộ lạ · lịch giữ hộ mặc định · chỗ gắn thật ở index.js · khôi phục sổ tiền lên máy TRỐNG mang theo lịch');
  await chay('G', async () => {
    luc('09:00:00');   // G4 đổi tay phụ thuộc khung đang chạy — đồng hồ giả, không đồng hồ thật
    const g0 = await goi('GET', '/pos/ho', undefined, tkNv);
    k('G0 nhân viên không quyền Cài đặt xem danh sách hộ / lịch → 403 (GET cần manage_settings)', g0.status === 403 && !g0.j.ho, moTa(g0));
    const ql = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES ('ql_dv1a', 'x', 'QL', 'manager', 1, ?)", [getNow()])).lastInsertRowid);
    await db.run("DELETE FROM pos_permissions WHERE role = 'manager' AND permission = 'manage_settings'");
    await db.run("INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'manage_settings', 1, ?)", [getNow()]);
    const tkQl = jwt.sign({ userId: ql }, KHOA_NV, { expiresIn: '30d' });
    const g0x = await goi('GET', '/pos/ho', undefined, tkQl);
    const g0d = await doiTay(2, {}, tkQl);
    await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");
    k('G0b quản lý có quyền Cài đặt mà không được trao quyền hộ → xem hộ 403 (CAI-DAT-GON-1: mục kín, chủ quán 01.01.2027); Đổi hộ ngay + PIN chủ quán → 200 như cũ (Q4, K5)',
      la(g0x, 403) && !g0x.j.ho && la(g0d, 200) && g0d.j.doi_tay?.ho === 2, `${moTa(g0x)} | ${moTa(g0d)}`);
    const g1a = await goi('PUT', '/pos/ho/2', { dia_chi: 'NV SỬA', pin: PIN }, tkNv);
    const g1b = await goi('PUT', '/pos/ho/2', { dia_chi: 'KHÔNG PIN' });
    const dc = (await mot('SELECT dia_chi FROM pos_ho_kd WHERE id = 2'))?.dia_chi;
    k('G1 sửa hộ 2: nhân viên → 403 CHI_CHU_QUAN; chủ quán không PIN → 403 CAN_PIN_CHU_QUAN; địa chỉ không đổi (Q5)',
      la(g1a, 403, 'CHI_CHU_QUAN') && la(g1b, 403, 'CAN_PIN_CHU_QUAN') && dc === '14 Phố Huế', `${moTa(g1a)} | ${moTa(g1b)} · ${dc}`);

    const dangDung = async (id) => (await dsHo()).j.ho?.find((h) => h.id === id)?.dang_dung;
    const g2 = await goi('POST', '/pos/ho', { ten_ho_kd: 'HỘ KINH DOANH BA', pin: PIN });
    const id3 = g2.j.ho?.id;
    const g3m = await lich(LICH, { mac_dinh: id3 });
    const g3 = await goi('PUT', `/pos/ho/${id3}`, { dang_dung: false, pin: PIN });
    k('G3 hộ 3 là hộ mặc định (không có trong lịch) → tắt → 400 HO_DANG_DUNG, hộ vẫn bật', la(g2, 200) && id3 === 3 && la(g3m, 200)
      && la(g3, 400, 'HO_DANG_DUNG') && /mặc định/.test(g3.j.error || '') && (await dangDung(3)) === true, `${moTa(g2)} | ${moTa(g3m)} | ${moTa(g3)}`);
    await lich(LICH, { mac_dinh: 1 });
    const g4d = await doiTay(3);
    const g4 = await goi('PUT', '/pos/ho/3', { dang_dung: false, pin: PIN });
    k('G4 hộ 3 đang được đổi tay để bán → tắt → 400 HO_DANG_DUNG, hộ vẫn bật', la(g4d, 200) && la(g4, 400, 'HO_DANG_DUNG')
      && /đổi tay/.test(g4.j.error || '') && (await dangDung(3)) === true, `${moTa(g4d)} | ${moTa(g4)}`);
    await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");
    await goi('POST', '/pos/ho/nhip', { may: 'quay-thu', co_gio: false });   // DONVI-1b: hết đổi tay → nhịp quầy đưa máy về hộ của lịch
    const g5 = await goi('PUT', '/pos/ho/3', { dang_dung: false, pin: PIN });
    k('G5 hộ 3 hết dùng (không lịch, không mặc định, không đổi tay) → tắt được 200, đọc lại đang tắt (K5)', la(g5, 200) && (await dangDung(3)) === false, moTa(g5));
    const g6a = await doiTay(99);
    const g6b = await doiTay(3);
    k('G6 đổi tay sang hộ không có (99) / hộ đang tắt (3) → 400 HO_KHONG_DUNG, không ghi đổi tay (không đơn nào mang hộ lạ)',
      la(g6a, 400, 'HO_KHONG_DUNG') && la(g6b, 400, 'HO_KHONG_DUNG') && !(await mot("SELECT value FROM pos_settings WHERE key = 'ho_doi_tay'"))?.value,
      `${moTa(g6a)} | ${moTa(g6b)}`);
    const sai0 = (await mot('SELECT sai FROM pos_pin_chu_quan WHERE id = 1'))?.sai;
    const g6c = await doiTay(99, { pin: '000000' });
    const sai1 = (await mot('SELECT sai FROM pos_pin_chu_quan WHERE id = 1'))?.sai;
    k('G6b đổi tay sang hộ 99 + PIN SAI → 400 HO_KHONG_DUNG (kiểm hộ trước PIN), bộ đếm PIN sai KHÔNG tăng',
      la(g6c, 400, 'HO_KHONG_DUNG') && sai0 === sai1 && sai0 !== undefined, `${moTa(g6c)} · sai ${sai0} → ${sai1}`);
    const g7 = await lich(LICH, { mac_dinh: 3 });
    k('G7 lưu lịch với hộ mặc định đang tắt → 400 HO_KHONG_DUNG, hộ mặc định giữ 1', la(g7, 400, 'HO_KHONG_DUNG') && (await dsHo()).j.mac_dinh === 1, moTa(g7));
    const g7b = await goi('PUT', '/pos/ho/3', { dang_dung: true, pin: PIN });
    k('G7b bật lại hộ 3 đang tắt (chủ quán + PIN) → 200, đọc lại đang dùng (K5 — nút "Bật" không bị chặn)', la(g7b, 200) && (await dangDung(3)) === true, moTa(g7b));
    const g7d = await doiTay(3);
    const soPhien = () => dem('SELECT COUNT(*) AS n FROM pos_phien_thanh_toan');
    const ph0 = await soPhien();
    const g7c = await taoPhien('payos');
    const ph1 = await soPhien();
    await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");
    k('G7c hộ 3 đang bán (đổi tay) tạo phiên QR → 503 PAYOS_CHUA_CAU_HINH, không ghi phiên (khoá QR là MỌI hộ ≠ 1, không chỉ hộ 2)',
      la(g7d, 200) && la(g7c, 503, 'PAYOS_CHUA_CAU_HINH') && ph1 === ph0, `${moTa(g7d)} | ${moTa(g7c)} · phiên ${ph0}→${ph1}`);
    const nkMd = await soNhatKy('ho_mac_dinh');
    const g8m = await lich(LICH, { mac_dinh: 2 });
    const nkMd2 = await soNhatKy('ho_mac_dinh');
    k('G8a đổi hộ mặc định 1 → 2 qua PUT /lich → 200, nhật ký Cài đặt có ĐÚNG một dòng ho_mac_dinh mới', la(g8m, 200) && nkMd2 === nkMd + 1, `${moTa(g8m)} · nhật ký ${nkMd} → ${nkMd2}`);
    const g8 = await coCong(() => goi('PUT', '/pos/ho/lich', { lich: LICH, pin: PIN }));
    const md = (await dsHo()).j.mac_dinh;
    k('G8 lưu lịch KHÔNG gửi mac_dinh → giữ hộ mặc định đang dùng (2), không tự về 1', la(g8, 200) && md === 2, `${moTa(g8)} · mặc định ${md}`);

    const idx = fs.readFileSync(path.join(GOC, 'server', 'index.js'), 'utf8').split('\n');
    const gan = idx.map((d, i) => [d, i]).filter(([d]) => /app\.use\(\s*['"`]\/api\/pos\/ho\b/.test(d));
    const iSpa = idx.findIndex((d) => d.startsWith("app.get('/{*splat}'"));
    k('G9 server/index.js gắn ĐÚNG MỘT lần app.use(\'/api/pos/ho\', require(\'./ho/duong\')) TRƯỚC đường SPA (bài tự gắn đường nên phải đọc chỗ gắn thật)',
      gan.length === 1 && gan[0][0].startsWith("app.use('/api/pos/ho', require('./ho/duong'));") && iSpa > gan[0][1], js(gan.map(([d, i]) => `${i}: ${d.slice(0, 60)}`)) + ` · SPA ${iSpa}`);

    // G10 — máy TRỐNG nhận "Sao lưu toàn bộ" (chế độ sổ tiền, KHOIPHUC-1): lịch / hộ mặc định của quán phải về theo tệp cùng bảng hộ
    // KHOIPHUC-1b (chủ quán Q2 a): khôi phục chặn mọi dòng ĐỎ của Đối soát. Dữ liệu thử phần D để lại một báo tiền về CK "chưa khớp đơn" (ĐỎ) →
    // tệp có dòng đó phải bị chặn (G10a); G10 khôi phục tệp xuất SAU khi gỡ báo đó (gỡ cả trong máy — bảng báo tiền không thuộc phần xoá dưới).
    imLang();
    const xDo = await fetch(goc + '/pos/backup/export-all', { headers: { Authorization: 'Bearer ' + tkChu } }).finally(noiLai);
    const thoDo = xDo.status === 200 ? Buffer.from(await xDo.arrayBuffer()) : null;
    const goBao = await db.run("DELETE FROM pos_payos_su_kien WHERE ket_qua = 'chua_khop'");
    imLang();
    const x = await fetch(goc + '/pos/backup/export-all', { headers: { Authorization: 'Bearer ' + tkChu } }).finally(noiLai);
    const tho = x.status === 200 ? Buffer.from(await x.arrayBuffer()) : null;
    const loiXoa = [];
    await db.run('PRAGMA foreign_keys = OFF').catch(() => {});   // máy trống giả: xoá sổ tiền bỏ qua khoá ngoại dòng đơn
    for (const b of ['pos_orders', 'pos_balance_transactions', 'pos_point_transactions', 'pos_voucher_grants', 'pos_customer_packages',
      'pos_membership_purchases', 'pos_gift_card', 'pos_ho_kd']) await db.run(`DELETE FROM ${b}`).catch((e) => loiXoa.push(`${b}: ${e.message}`));
    await db.run('UPDATE pos_wallets SET balance = 0');
    await db.run('PRAGMA foreign_keys = ON').catch(() => {});
    const hoTruoc = await dem('SELECT COUNT(*) AS n FROM pos_ho_kd');   // đo TRƯỚC khôi phục: máy trống thật không có hộ 2
    await datCaiDat('ho_lich', '[]');
    await datCaiDat('ho_mac_dinh', '1');
    const fDo = new FormData();
    fDo.append('file', new Blob([thoDo || Buffer.alloc(0)]), 'POS-backup-toan-bo.xlsx');
    fDo.append('pin', PIN);
    const g10a = await goi('POST', '/pos/backup/restore', undefined, tkChu, { tho: fDo });
    const hoSauChan = await dem('SELECT COUNT(*) AS n FROM pos_ho_kd');
    k('G10a tệp có báo tiền về CK chưa khớp đơn (ĐỎ ở Đối soát) → khôi phục 400 KHOI_PHUC_SO_LECH, lệch CK, máy vẫn trống (KHOIPHUC-1b Q2 a)',
      xDo.status === 200 && goBao.changes >= 1 && la(g10a, 400) && g10a.j?.code === 'KHOI_PHUC_SO_LECH' && (g10a.j?.lech || []).some((l) => l.bat_bien === 'CK') && hoSauChan === 0,
      `HTTP ${xDo.status} · gỡ ${goBao.changes} báo · ${moTa(g10a)} · hộ ${hoSauChan}`);
    const f = new FormData();
    f.append('file', new Blob([tho || Buffer.alloc(0)]), 'POS-backup-toan-bo.xlsx');
    f.append('pin', PIN);
    const g10 = await goi('POST', '/pos/backup/restore', undefined, tkChu, { tho: f });
    const sau = await dsHo();
    k('G10 khôi phục sổ tiền lên máy trống (tệp toàn bộ + PIN, bảng hộ đã trống) → 200; lịch 2 khung + hộ mặc định 2 về theo tệp, hộ 2 có lại',
      x.status === 200 && hoTruoc === 0 && la(g10, 200) && js(sau.j.lich) === js(LICH) && sau.j.mac_dinh === 2 && sau.j.ho?.some((h) => h.id === 2),
      `HTTP ${x.status} · hộ trước ${hoTruoc} · ${moTa(g10)} · ${js(sau.j.lich)} · mặc định ${sau.j.mac_dinh} · ${loiXoa.join(' | ')}`);
  });

  datGio(null);
  sv.close();
  console.log(`\n${C.dam}DONVI-1a: ${dat} đạt · ${hong} hỏng${C.het}`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); datGio(null); console.error('Bài thử sập:', e); console.log(`DONVI-1a: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
