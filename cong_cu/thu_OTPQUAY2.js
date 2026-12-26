#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ OTP-QUAY-2 — siết cấp mã đăng nhập App ở quầy (POST /api/pos/kh/cap-ma)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (mọi nhân viên cấp mọi số, không trần, không báo khách). Xanh ngay từ đầu = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_OTPQUAY2.js
 *
 *  Khuôn thu_KHAPI3.js: database.js thật + libsql thật trên kho TẠM; chỉ thay ketNoiKho (P8). Mount thật: routes/kh/quay.js, /api/kh, server/viec,
 *  routes/settings.js. APNs giả (h2c, khuôn thu_THONGBAO1.js) nhận tin đẩy. "Hôm qua" = lùi cột giờ một ngày (strftime trên chính cột).
 *  So HTTP status + `code`; RIÊNG câu báo khách so ĐÚNG chữ (câu chủ quán chốt là yêu cầu). Giờ tính tay từ cột dung_luc.
 *  Luật của bài: ke_hoach.md mục 1–6 (vị từ số đã có tài khoản, thứ tự kiểm, trần ngày, duyệt vượt, ghi chép, báo khách).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http2 = require('http2');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_otpquay2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_otpquay2_nv_' + Date.now();
const KHOA_KH = 'thu_otpquay2_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_otpquay2';
process.env.GUI_MA_KHACH = 'gia';
// Khoá APNs thử sinh lúc chạy — không phải khoá thật nào.
const P8 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
Object.assign(process.env, { APNS_KHOA_P8: P8.privateKey.export({ type: 'pkcs8', format: 'pem' }), APNS_KEY_ID: 'KEYTHU1234', APNS_TEAM_ID: 'TEAMTHU123',
  APNS_BUNDLE_ID: 'vn.tqd.thu', APNS_MOI_TRUONG: 'sandbox' });

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cho = async (dk, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await dk()) return true; await ngu(20); } return !!(await dk()); };

// ── APNs giả (h2c) ─────────────────────────────────────────────────────────
const apnsNhan = [];   // { token, than }
const apns = http2.createServer();
apns.on('stream', (st, h) => {
  let than = '';
  st.setEncoding('utf8');
  st.on('data', (d) => { than += d; });
  st.on('end', () => { apnsNhan.push({ token: String(h[':path'] || '').split('/').pop(), than }); st.respond({ ':status': 200, 'apns-id': 'x' }); st.end(); });
  st.on('error', () => {});
});
apns.on('sessionError', () => {});

const PIN_CHU = '1357';
const PIN_QL = '246810';
const CAU_BAO = (luc) => `Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc ${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}.`;

async function main() {
  const cong = await new Promise((ok) => apns.listen(0, '127.0.0.1', () => ok(apns.address().port)));
  process.env.APNS_MAY_CHU = `http://127.0.0.1:${cong}`;
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(GOC, 'server', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('routes/kh/quay.js')));
  app.use('/api/pos/viec', require(R('viec/duong.js')));
  app.use('/api/pos/settings', require(R('routes/settings.js')));
  try { app.use('/api/pos/nhat-ky-hoat-dong', require(R('nhat_ky/duong.js'))); } catch { /* bản chưa có NHAT-KY-1 */ }
  app.use('/api/kh', require(R('routes/kh')));
  app.use('/api/kh', require(R('routes/kh/loi.js')).loiTangKh);
  const guiMa = require(R('utils/guiMaKhach.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const now = getNow();
  const tao = async (ten, vai, pinDuyet) => Number((await db.run(
    'INSERT INTO pos_users (username, password, display_name, role, is_active, pin_duyet_bam) VALUES (?, ?, ?, ?, 1, ?)',
    [ten, bcrypt.hashSync(ten + '_mk', 4), 'Thử ' + ten, vai, pinDuyet ? bcrypt.hashSync(pinDuyet, 4) : null])).lastInsertRowid);
  const tk = {};
  const nguoi = async (ten, vai, pin) => { tk[ten] = jwt.sign({ userId: await tao(ten, vai, pin) }, KHOA_NV, { expiresIn: '1h' }); return tk[ten]; };
  await nguoi('chu', 'owner');
  for (const t of ['ql', 'ql2', 'ql3', 'ql4', 'qlA', 'qlB', 'qlK']) await nguoi(t, 'manager', PIN_QL);
  for (const t of ['nv', 'nvB', 'nvC', 'nvD', 'nvE', 'nvF', 'nvG', 'nvH', 'nvI', 'nvJ', 'nvK', 'nvL', 'nvM', 'nvN', 'nvP', 'nvQ1', 'nvQ2', 'nvQ3', 'nvQ4', 'nvQ5']) {
    await nguoi(t, 'staff');
  }
  // chủ quán 25.12: quyền đích danh "Cấp mã App" (★ Quyền thêm) — quản lý cấp số cũ / duyệt cấp thêm khi được trao. Người "CHƯA được trao" (qlK, và qlA / qlB lúc bị thu)
  // giữ MỌI quyền thêm KHÁC (khuôn thu_QUYENTHEM1 "đúng một phép"): cổng nhận "có quyền thêm bất kỳ" thay "đúng mã này" thì Q1 / Q10b đỏ (soát 25.12 vòng 3)
  const QT = 'qt_cap_ma_app';
  let quyenKhac = '';
  try { quyenKhac = require(R('utils/quyenThem.js')).QUYEN_THEM.map((q) => q.ma).filter((m) => m !== QT).join(','); } catch { /* bản cũ không có danh sách — rỗng */ }
  const traoQ = (ten, co) => db.run('UPDATE pos_users SET quyen_them = ? WHERE username = ?', [co ? QT : quyenKhac, ten]);
  for (const t of ['ql', 'ql2', 'ql3', 'ql4', 'qlA', 'qlB']) await traoQ(t, true);
  await traoQ('qlK', false);
  await db.run('INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, ?, ?)', [bcrypt.hashSync(PIN_CHU, 4), 'chu', now]);
  await db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'manage_settings', 1, ?) ON CONFLICT DO NOTHING`, [now]);
  await db.run("UPDATE pos_permissions SET allowed = 1 WHERE role = 'manager' AND permission = 'manage_settings'");
  const datCaiDat = (key, value) => db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value, now]);
  await datCaiDat('tb_bat', '1');

  let soSdt = 0;
  const sdtMoi = () => '09' + String(41000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, token) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const tt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const cap = (ai, sdt, them = {}) => goi('POST', '/pos/kh/cap-ma', { sdt, ...them }, tk[ai]);
  const xacMinh = (than) => goi('POST', '/kh/dang-nhap/xac-minh', than);
  const maSong = async (sdt) => Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon = 'quay'", [sdt])).n);
  const dongCuoi = (sdt) => db.queryOne('SELECT * FROM pos_kh_ma_dang_nhap WHERE sdt = ? ORDER BY id DESC LIMIT 1', [sdt]);
  const homQua = (bang, cot, id) => db.run(`UPDATE ${bang} SET ${cot} = strftime('%Y-%m-%dT%H:%M:%S', ${cot}, '-1 day') WHERE id = ?`, [id]);
  const khachTrang = (sdt, them = {}) => db.run(`INSERT INTO pos_customers (phone, name, created_at, created_by, mat_khau_bam, pin_code, parent_phone)
    VALUES (?, 'Khách thử', ?, ?, ?, ?, ?)`, [sdt, now, them.created_by || 'thu', them.mat_khau_bam || null, them.pin_code || null, them.parent_phone || null]);
  const coVi = (sdt, so = 50000, nap = 0) => db.run('INSERT INTO pos_wallets (phone, balance, total_topup, total_spent) VALUES (?, ?, ?, 0)', [sdt, so, nap]);
  const dangKyMoi = async (sdt) => {   // khách mới đăng ký bằng mã quầy của chủ quán (số mới — không PIN) → token
    const m = await cap('chu', sdt);
    return xacMinh({ sdt, ma: String(m.j.ma), ten: 'Khách Thử', xung_ho: 'chi' });
  };
  const xin = (ai, sdt) => goi('POST', '/pos/viec/yeu-cau', { loai: 'vuot_cap_ma', sdt }, tk[ai]);
  const duyet = (id) => goi('POST', `/pos/viec/yeu-cau/${id}/duyet`, { pin: PIN_CHU }, tk.chu);
  const choVuot = async (ai, sdt) => { const x = await xin(ai, sdt); const id = x.j.yeu_cau?.id; const d = id ? await duyet(id) : { status: 0, j: {} }; return { x, d, id }; };
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B0] Giới hạn mặc định (chưa đặt Cài đặt)');
  await chay('B0', async () => {
    const g = await goi('GET', '/pos/kh/gioi-han-ma', undefined, tk.chu);
    k('B0a GET /pos/kh/gioi-han-ma (chủ quán) khi chưa đặt → mặc định 30 / 5', la(g, 200) && g.j.nguoi_ngay === 30 && g.j.sdt_ngay === 5, `${tt(g)} ${JSON.stringify(g.j)}`);
    const gNv = await goi('GET', '/pos/kh/gioi-han-ma', undefined, tk.nv);
    k('B0b nhân viên đọc giới hạn → 403', gNv.status === 403, tt(gNv));
    const s = sdtMoi();
    const kq = [];
    for (let i = 0; i < 6; i++) kq.push(await cap('nvB', s));
    k('B0c trần SĐT mặc định 5: lần 1–5 200, lần 6 429 QUA_GIOI_HAN_CAP_MA gioi_han sdt', kq.slice(0, 5).every((r) => la(r, 200)) && la(kq[5], 429, 'QUA_GIOI_HAN_CAP_MA')
      && kq[5].j.gioi_han === 'sdt', kq.map(tt).join(' / '));
  });
  await datCaiDat('ma_quay_nguoi_ngay', '999');
  await datCaiDat('ma_quay_sdt_ngay', '999');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Số mới / số đã có tài khoản · vai · PIN');
  await chay('A1', async () => {
    const s = sdtMoi();
    const r = await cap('nv', s);
    const d = await dongCuoi(s);
    k('A1 (K5-1) nhân viên cấp số MỚI → 200, mã 6 số, không hỏi PIN', la(r, 200) && /^\d{6}$/.test(String(r.j.ma)), tt(r));
    k('A1b (N10) dòng ghi: nguon quay · cap_boi nv · ip · so_cu 0 · vuot_yc_id NULL', d && d.nguon === 'quay' && d.cap_boi === 'nv' && !!d.ip && Number(d.so_cu) === 0
      && d.vuot_yc_id === null, JSON.stringify(d));
    const r2 = await cap('nv', s);
    k('A1c (N1k) số chỉ có mã quầy CHƯA dùng → vẫn là số mới (200)', la(r2, 200), tt(r2));
  });
  await chay('A2', async () => {
    const s = sdtMoi();
    await khachTrang(s);
    const r = await cap('nv', s);
    k('A2 (K5-2) hồ sơ vừa "Thêm khách", chưa giao dịch → nhân viên cấp 200', la(r, 200), tt(r));
  });
  await chay('A3', async () => {
    const s = sdtMoi();
    await khachTrang(s); await coVi(s);
    const r = await cap('nv', s, { pin: PIN_CHU, pin_duyet: PIN_QL });
    const chan = await db.query("SELECT * FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon = 'quay_chan'", [s]);
    const c = chan[0] || {};
    k('A3 (N1) nhân viên + số có ví 50.000đ (kể cả gửi kèm PIN) → 403 SO_DA_CO_TAI_KHOAN, không mã', la(r, 403, 'SO_DA_CO_TAI_KHOAN') && !r.j.ma, tt(r));
    k('A3b không có dòng mã quầy nào của số đó', (await maSong(s)) === 0);
    k('A3c đúng 1 dòng "bị chặn": dung_luc = het_han = tao_luc · ma_bam "chan" · so_cu 1 · cap_boi nv · có ip', chan.length === 1 && c.dung_luc && c.dung_luc === c.tao_luc
      && c.het_han === c.tao_luc && c.ma_bam === 'chan' && Number(c.so_cu) === 1 && c.cap_boi === 'nv' && !!c.ip, JSON.stringify(chan));
  });
  // N1b..: mỗi vế của vị từ RIÊNG — số chỉ có đúng dấu đó
  const VE = [
    ['điểm', (s) => db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, created_at) VALUES (?, 'earn', 10, ?)", [s, now])],
    ['đơn', (s) => db.run('INSERT INTO pos_orders (code, payment_method, customer_phone, created_at) VALUES (?, ?, ?, ?)', ['T' + s, 'cash', s, now])],
    ['gói', async (s) => { const g = Number((await db.run("INSERT INTO pos_packages (code, name) VALUES (?, 'Gói thử')", ['G' + s])).lastInsertRowid);
      await db.run('INSERT INTO pos_customer_packages (customer_phone, package_id, total_qty) VALUES (?, ?, 5)', [s, g]); }],
    ['thẻ hạng', (s) => db.run("INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, purchased_at, expires_at) VALUES (?, 1, 'Vàng', ?, ?)", [s, now, now])],
    ['voucher', (s) => db.run('INSERT INTO pos_voucher_grants (code, customer_phone) VALUES (?, ?)', ['V' + s, s])],
    ['ví chỉ có tổng nạp', (s) => coVi(s, 0, 100000)],
    ['mã quầy ĐÃ dùng', (s) => db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, tao_luc, het_han, dung_luc) VALUES (?, 'x', 'quay', ?, ?, ?)", [s, now, now, now])],
    ['mã App ĐÃ dùng', (s) => db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, tao_luc, het_han, dung_luc) VALUES (?, 'x', 'gui', ?, ?, ?)", [s, now, now, now])],
    ['hồ sơ tạo từ App', (s) => khachTrang(s, { created_by: 'app_kh' })],
    ['mật khẩu App', (s) => khachTrang(s, { mat_khau_bam: '$2a$04$abcdefghijklmnopqrstuv' })],
    ['máy nhận thông báo', async (s) => { await khachTrang(s); const kh = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [s]);
      await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, ?)", [kh.id, 'tok' + s, now, now]); }],
    ['chủ ví gia đình', (s) => khachTrang('08' + s.slice(2), { parent_phone: s })],
  ];
  for (const [ten, gieo] of VE) {
    await chay('A4 ' + ten, async () => {
      const s = sdtMoi();
      await gieo(s);
      const r = await cap('nv', s);
      k(`A4 (N1) vế "${ten}" một mình → nhân viên 403 SO_DA_CO_TAI_KHOAN`, la(r, 403, 'SO_DA_CO_TAI_KHOAN'), tt(r));
    });
  }
  await chay('A5', async () => {
    const s1 = sdtMoi(); await khachTrang(s1, { pin_code: '1234' });
    const s2 = sdtMoi(); await khachTrang(s2); await coVi(s2, 0, 0);
    const s3 = sdtMoi();
    await db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, tao_luc, het_han, dung_luc, so_cu) VALUES (?, 'chan', 'quay_chan', 'nv', ?, ?, ?, 1)", [s3, now, now, now]);
    const r = [await cap('nv', s1), await cap('nv', s2), await cap('nv', s3)];
    k('A5 (N1k) vế loại trừ: chỉ PIN thanh toán · ví toàn 0 · chỉ có dòng "bị chặn" → số mới (200 ×3)', r.every((x) => la(x, 200)), r.map(tt).join(' / '));
  });
  await chay('A6', async () => {
    const r = await cap('ql', sdtMoi());
    k('A6 (K5-3) quản lý cấp số MỚI không PIN → 200', la(r, 200), tt(r));
  });
  await chay('A7', async () => {
    const s = sdtMoi(); await khachTrang(s); await coVi(s);
    const a = await cap('ql', s, { pin_duyet: PIN_QL });
    const da = await dongCuoi(s);
    const b = await cap('chu', s, { pin: PIN_CHU });
    const db2 = await dongCuoi(s);
    k('A7 (K5-4) quản lý + PIN duyệt đúng cấp số cũ → 200, so_cu 1, cap_boi ql', la(a, 200) && Number(da.so_cu) === 1 && da.cap_boi === 'ql', tt(a));
    k('A7b (K5-4) chủ quán + PIN chủ quán cấp số cũ → 200, so_cu 1', la(b, 200) && Number(db2.so_cu) === 1 && db2.cap_boi === 'chu', tt(b));
  });
  await chay('A8', async () => {
    const s = sdtMoi(); await coVi(s);
    const kq = [];
    for (let i = 0; i < 6; i++) kq.push(await cap('ql2', s));
    const dung = await cap('ql2', s, { pin_duyet: PIN_QL });
    k('A8 (N2) quản lý + số cũ không PIN ×6 → 400 CAN_PIN (pin: duyet), không mã', kq.every((r) => la(r, 400, 'CAN_PIN') && r.j.pin === 'duyet' && !r.j.ma), kq.map(tt).join(' / '));
    k('A8b ngay sau đó PIN đúng → 200 (lần thiếu PIN không tốn lượt)', la(dung, 200), tt(dung));
    const saiTruoc = Number((await db.queryOne('SELECT sai FROM pos_pin_chu_quan WHERE id = 1')).sai);
    const c = await cap('chu', s);
    const saiSau = Number((await db.queryOne('SELECT sai FROM pos_pin_chu_quan WHERE id = 1')).sai);
    k('A8c chủ quán + số cũ không PIN → 400 CAN_PIN (pin: chu_quan), bộ đếm PIN chủ quán không tăng', la(c, 400, 'CAN_PIN') && c.j.pin === 'chu_quan' && saiSau === saiTruoc,
      `${tt(c)} sai ${saiTruoc}→${saiSau}`);
  });
  await chay('A9', async () => {
    const s = sdtMoi(); await coVi(s);
    const kq = [];
    for (let i = 0; i < 5; i++) kq.push(await cap('ql3', s, { pin_duyet: '000000' }));
    const sau = await cap('ql3', s, { pin_duyet: PIN_QL });
    k('A9 (N2b) quản lý sai PIN 5 lần → 400 PIN_DUYET_SAI ×5; lần 6 (PIN đúng) → 429 QUA_NHIEU_LAN, không mã',
      kq.every((r) => la(r, 400, 'PIN_DUYET_SAI')) && la(sau, 429, 'QUA_NHIEU_LAN') && (await maSong(s)) === 0, [...kq, sau].map(tt).join(' / '));
  });
  await chay('A10', async () => {
    const s = sdtMoi(); await coVi(s);
    for (let i = 0; i < 5; i++) await cap('chu', s, { pin: '9999' });
    const r = await cap('chu', s, { pin: PIN_CHU });
    k('A10 (N2c) chủ quán sai PIN 5 lần → lần 6 423 PIN_CHU_QUAN_KHOA, không mã', la(r, 423, 'PIN_CHU_QUAN_KHOA') && (await maSong(s)) === 0, tt(r));
    await db.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL WHERE id = 1');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Trần ngày');
  await chay('B1', async () => {
    await datCaiDat('ma_quay_nguoi_ngay', '2');
    const r = [await cap('nvC', sdtMoi()), await cap('nvC', sdtMoi()), await cap('nvC', sdtMoi())];
    k('B1 (N3) trần người cấp 2: 200, 200 (ngay dưới), 429 gioi_han nguoi_cap (ngay trên)', la(r[0], 200) && la(r[1], 200) && la(r[2], 429, 'QUA_GIOI_HAN_CAP_MA')
      && r[2].j.gioi_han === 'nguoi_cap', r.map(tt).join(' / '));
    await datCaiDat('ma_quay_nguoi_ngay', '999');
  });
  await chay('B2', async () => {
    await datCaiDat('ma_quay_sdt_ngay', '2');
    const s = sdtMoi();
    const r = [await cap('nvD', s), await cap('nvE', s), await cap('nvD', s)];
    k('B2 (N3b) trần SĐT 2 (hai người cấp cùng số): 200, 200, 429 gioi_han sdt', la(r[0], 200) && la(r[1], 200) && la(r[2], 429, 'QUA_GIOI_HAN_CAP_MA') && r[2].j.gioi_han === 'sdt',
      r.map(tt).join(' / '));
    await datCaiDat('ma_quay_sdt_ngay', '999');
  });
  await chay('B3', async () => {
    await datCaiDat('ma_quay_nguoi_ngay', '2');
    const s = sdtMoi();
    const ids = [];
    for (let i = 0; i < 3; i++) {
      ids.push(Number((await db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, tao_luc, het_han) VALUES (?, 'x', 'quay', 'nvF', ?, ?)", [sdtMoi(), now, now])).lastInsertRowid));
    }
    for (const id of ids) await homQua('pos_kh_ma_dang_nhap', 'tao_luc', id);
    await db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, tao_luc, het_han, dung_luc, so_cu) VALUES (?, 'chan', 'quay_chan', 'nvF', ?, ?, ?, 1)", [s, now, now, now]);
    await db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, ip, tao_luc, het_han) VALUES (?, 'x', 'gui', '1.1.1.1', ?, ?)", [s, now, now]);
    const r = [await cap('nvF', sdtMoi()), await cap('nvF', sdtMoi()), await cap('nvF', sdtMoi())];
    k('B3 (N3c) mã quầy hôm qua ×3, dòng "bị chặn", mã App hôm nay không tính: 200, 200, 429', la(r[0], 200) && la(r[1], 200) && la(r[2], 429, 'QUA_GIOI_HAN_CAP_MA'),
      r.map(tt).join(' / '));
    await datCaiDat('ma_quay_nguoi_ngay', '999');
  });
  await chay('B4', async () => {
    await datCaiDat('ma_quay_nguoi_ngay', '1');
    await datCaiDat('ma_quay_sdt_ngay', '1');
    const s = sdtMoi(); await coVi(s);
    const r = [await cap('chu', sdtMoi()), await cap('chu', sdtMoi()), await cap('chu', sdtMoi()), await cap('chu', s, { pin: PIN_CHU }), await cap('chu', s, { pin: PIN_CHU })];
    k('B4 (N4) chủ quán cấp vượt mọi trần (3 số mới không PIN, 2 lần số cũ có PIN) → 200 ×5', r.every((x) => la(x, 200)), r.map(tt).join(' / '));
    await datCaiDat('ma_quay_sdt_ngay', '999');
  });
  await chay('B5', async () => {
    // trần người cấp đang 1
    const s = sdtMoi(); await coVi(s);
    const dau = await cap('ql4', sdtMoi());
    const sai = await cap('ql4', s, { pin_duyet: '000000' });
    await datCaiDat('ma_quay_nguoi_ngay', '999');
    const dung = await cap('ql4', s, { pin_duyet: PIN_QL });
    k('B5 (N2d) quản lý + số cũ + đã đủ trần + PIN SAI → 429 QUA_GIOI_HAN_CAP_MA (trần kiểm trước PIN)', la(dau, 200) && la(sai, 429, 'QUA_GIOI_HAN_CAP_MA'), `${tt(dau)} / ${tt(sai)}`);
    k('B5b nới trần rồi PIN đúng → 200', la(dung, 200), tt(dung));
  });
  await chay('B6', async () => {
    await datCaiDat('ma_quay_sdt_ngay', '2');
    const r = [await cap('nvP', '0912345678'), await cap('nvP', '+84912345678'), await cap('nvP', '0912 345 678')];
    k('B6 (N6) 0912345678 / +84912345678 / "0912 345 678" là MỘT số: 200, 200, 429 sdt', la(r[0], 200) && la(r[1], 200) && la(r[2], 429, 'QUA_GIOI_HAN_CAP_MA')
      && r[2].j.gioi_han === 'sdt', r.map(tt).join(' / '));
    await datCaiDat('ma_quay_sdt_ngay', '999');
    await coVi('0987654321');
    const c = await cap('nvP', '+84 987 654 321');
    k('B6b ví ở 0987654321, nhân viên gửi "+84 987 654 321" → 403 SO_DA_CO_TAI_KHOAN', la(c, 403, 'SO_DA_CO_TAI_KHOAN'), tt(c));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Xin chủ quán duyệt vượt');
  await datCaiDat('ma_quay_nguoi_ngay', '1');
  await chay('C1', async () => {
    const s = sdtMoi();
    const dau = await cap('nvG', sdtMoi());
    const chan = await cap('nvG', s);
    const x1 = await xin('nvG', s), x2 = await xin('nvG', s);
    const xc = await xin('chu', s);
    const dQl = x1.j.yeu_cau?.id ? await goi('POST', `/pos/viec/yeu-cau/${x1.j.yeu_cau.id}/duyet`, { pin_duyet: PIN_QL }, tk.ql) : { status: 0, j: {} };
    k('C1 (N4e) đủ trần → 429; nhân viên xin vuot_cap_ma → 200 moi; xin lại → cùng yêu cầu, moi false', la(dau, 200) && la(chan, 429, 'QUA_GIOI_HAN_CAP_MA') && la(x1, 200)
      && x1.j.moi === true && la(x2, 200) && x2.j.moi === false && x2.j.yeu_cau?.id === x1.j.yeu_cau?.id, [dau, chan, x1, x2].map(tt).join(' / '));
    k('C1b chủ quán xin → 409 TU_LAM_DUOC; quản lý (có quyền) duyệt yêu cầu gửi chủ quán → 403 NGUOI_DUYET_KHAC', la(xc, 409, 'TU_LAM_DUOC')
      && la(dQl, 403, 'NGUOI_DUYET_KHAC'), `${tt(xc)} / ${tt(dQl)}`);
    const xq = await xin('ql', sdtMoi());
    const tu = xq.j.yeu_cau?.id ? await goi('POST', `/pos/viec/yeu-cau/${xq.j.yeu_cau.id}/duyet`, { pin_duyet: PIN_QL }, tk.ql) : { status: 0, j: {} };
    k('C1c người xin tự duyệt → 403 TU_DUYET', la(tu, 403, 'TU_DUYET'), `${tt(xq)} / ${tt(tu)}`);
    const d = await duyet(x1.j.yeu_cau?.id);
    const a = await cap('nvG', s);
    const dong = await dongCuoi(s);
    const b = await cap('nvG', s);
    k('C2 (N4b) chủ quán duyệt (PIN) → nhân viên cấp được 1 mã, vuot_yc_id = id yêu cầu', la(d, 200) && la(a, 200) && Number(dong?.vuot_yc_id) === Number(x1.j.yeu_cau?.id),
      `${tt(d)} / ${tt(a)} / ${JSON.stringify(dong)}`);
    k('C2b dùng lại lượt vượt lần 2 → 429 (một duyệt = một mã)', la(b, 429, 'QUA_GIOI_HAN_CAP_MA'), tt(b));
  });
  await chay('C3', async () => {
    const X = sdtMoi(), Y = sdtMoi(), Z = sdtMoi();
    await cap('nvH', sdtMoi()); await cap('nvI', sdtMoi());
    const v = await choVuot('nvH', X);
    const b = await cap('nvI', X);
    const c = await cap('nvH', Y);
    const v2 = await choVuot('nvH', Z);
    await homQua('pos_yeu_cau', 'xu_ly_luc', v2.id);
    const d = await cap('nvH', Z);
    k('C3 (N4c) lượt vượt của A: B dùng → 429 · A dùng cho số khác → 429 · duyệt hôm qua → 429', la(v.d, 200) && la(v2.d, 200) && la(b, 429, 'QUA_GIOI_HAN_CAP_MA')
      && la(c, 429, 'QUA_GIOI_HAN_CAP_MA') && la(d, 429, 'QUA_GIOI_HAN_CAP_MA'), [v.d, b, c, v2.d, d].map(tt).join(' / '));
    const e = await cap('nvH', X);
    k('C3b đúng người + đúng số + duyệt hôm nay → 200', la(e, 200), tt(e));
    const W = sdtMoi();
    const xH = await xin('nvH', W), xI = await xin('nvI', W), xH2 = await xin('nvH', W);
    k('C3c hai người xin cho CÙNG số → mỗi người một yêu cầu riêng (moi true ×2, id khác); người đầu xin lại → yêu cầu của chính mình',
      la(xH, 200) && la(xI, 200) && xH.j.moi === true && xI.j.moi === true && xH.j.yeu_cau?.id !== xI.j.yeu_cau?.id && xH2.j.moi === false
      && xH2.j.yeu_cau?.id === xH.j.yeu_cau?.id, [xH, xI, xH2].map((r) => `${tt(r)} #${r.j.yeu_cau?.id} ${r.j.moi}`).join(' / '));
  });
  await chay('C4', async () => {
    const s = sdtMoi();
    await cap('nvJ', sdtMoi());
    const v1 = await choVuot('nvJ', s), v2 = await choVuot('nvJ', s);
    const r = [await cap('nvJ', s), await cap('nvJ', s), await cap('nvJ', s)];
    k('C4 (N4d) hai lần duyệt cho cùng người + số → đúng hai mã, lần ba 429', la(v1.d, 200) && la(v2.d, 200) && v1.id !== v2.id && la(r[0], 200) && la(r[1], 200)
      && la(r[2], 429, 'QUA_GIOI_HAN_CAP_MA'), [v1.d, v2.d, ...r].map(tt).join(' / '));
  });
  await chay('C5', async () => {
    const s = sdtMoi(); await coVi(s);
    await cap('nvK', sdtMoi());
    const v = await choVuot('nvK', s);
    const r = await cap('nvK', s);
    k('C5 (N1l) lượt vượt đã duyệt KHÔNG mở chặn vai: nhân viên + số có ví → 403 SO_DA_CO_TAI_KHOAN', la(v.d, 200) && la(r, 403, 'SO_DA_CO_TAI_KHOAN'), `${tt(v.d)} / ${tt(r)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q] Quyền đích danh "Cấp mã App" (chủ quán 25.12 — ke_hoach mục 14)');
  const xinChon = (ai, sdt, nguoiDuyet) => goi('POST', '/pos/viec/yeu-cau', { loai: 'vuot_cap_ma', sdt, ...(nguoiDuyet ? { nguoi_duyet: nguoiDuyet } : {}) }, tk[ai]);
  const duyetBoi = (ai, id) => goi('POST', `/pos/viec/yeu-cau/${id}/duyet`, ai === 'chu' ? { pin: PIN_CHU } : { pin_duyet: PIN_QL }, tk[ai]);
  const chonCua = async (id) => (id ? (await db.queryOne('SELECT nguoi_duyet_chon, trang_thai FROM pos_yeu_cau WHERE id = ?', [id])) : null);
  const theHop = async (ai, id) => (((await goi('GET', '/pos/viec/hop', undefined, tk[ai])).j.cho || []).find((t) => Number(t.id) === Number(id)) || null);
  const trongChuong = async (ai, id) => ((await goi('GET', '/pos/viec/tom-tat', undefined, tk[ai])).j.cho_ids || []).includes(Number(id));
  await chay('Q0', async () => {
    const { QUYEN_THEM, QT_CAP_MA_APP } = require(R('utils/quyenThem.js'));
    const maLoai = require(R('viec/tinh.js')).LOAI.vuot_cap_ma?.quyenThem;
    k('Q0 (Đ1) danh sách ★ Quyền thêm có qt_cap_ma_app (không phải quyền tiền); hằng QT_CAP_MA_APP = mã đó = quyenThem của loại vuot_cap_ma (một mã cho cửa cấp mã + người duyệt)',
      QUYEN_THEM.some((q) => q.ma === QT && !q.tien) && QT_CAP_MA_APP === QT && maLoai === QT, `${JSON.stringify(QUYEN_THEM.map((q) => q.ma))} · hằng ${QT_CAP_MA_APP} · loại ${maLoai}`);
  });
  // Q1–Q3 đo CỔNG QUYỀN — trần người cấp về mức thường, để ca đỏ trên bản cũ vì thiếu cổng chứ không vì 429 (soát 25.12 lỗi 6); Q4 trở đi cần trần 1 (đủ trần → xin)
  await datCaiDat('ma_quay_nguoi_ngay', '999');
  await chay('Q1', async () => {
    const s = sdtMoi(); await coVi(s);
    const r = await cap('qlK', s, { pin_duyet: PIN_QL });
    const d = await dongCuoi(s);
    k('Q1 (Đ2) quản lý CHƯA được trao (có mọi quyền thêm KHÁC) + số có ví + PIN duyệt đúng → 403 SO_DA_CO_TAI_KHOAN, không mã, dòng chặn cap_boi qlK',
      la(r, 403, 'SO_DA_CO_TAI_KHOAN') && !r.j.ma && d?.nguon === 'quay_chan' && d?.cap_boi === 'qlK', `${tt(r)} · ${d?.nguon} ${d?.cap_boi}`);
  });
  await chay('Q2', async () => {
    const s = sdtMoi(); await coVi(s);
    const a = await cap('qlA', s);
    const b = await cap('qlA', s, { pin_duyet: PIN_QL });
    k('Q2 (Đ2, K5) quản lý ĐƯỢC trao + số cũ: không PIN → 400 CAN_PIN (pin duyet); PIN duyệt đúng → 200 có mã',
      la(a, 400, 'CAN_PIN') && a.j.pin === 'duyet' && la(b, 200) && /^\d{6}$/.test(String(b.j.ma)), `${tt(a)} / ${tt(b)}`);
    await traoQ('qlA', false);
    const c = await cap('qlA', s, { pin_duyet: PIN_QL });
    await traoQ('qlA', true);
    k('Q3 (Đ2) thu quyền → cùng người cấp lại số cũ → 403 SO_DA_CO_TAI_KHOAN (có hiệu lực ngay)', la(c, 403, 'SO_DA_CO_TAI_KHOAN'), tt(c));
  });
  await datCaiDat('ma_quay_nguoi_ngay', '1');
  await chay('Q4', async () => {
    const r = await goi('GET', '/pos/viec/nguoi-duyet?loai=vuot_cap_ma', undefined, tk.nvQ1);
    const ds = (r.j.data || []).map((n) => n.username);
    const chuDs = (await db.query("SELECT username FROM pos_users WHERE role = 'owner' AND is_active = 1")).map((u) => u.username);   // kho thử có sẵn chủ quán admin
    const ql = ['ql', 'ql2', 'ql3', 'ql4', 'qlA', 'qlB'];
    k('Q4 (Đ3) người duyệt vuot_cap_ma: các chủ quán đứng đầu + đúng 6 quản lý có quyền, không qlK',
      la(r, 200) && chuDs.includes('chu') && ds.length === chuDs.length + ql.length && ds.slice(0, chuDs.length).every((u) => chuDs.includes(u))
      && ql.every((u) => ds.slice(chuDs.length).includes(u)) && !ds.includes('qlK'), JSON.stringify(ds));
  });
  await chay('Q5', async () => {
    const s = sdtMoi();
    const x = await xinChon('nvQ1', s, 'qlK');
    const xb = await xinChon('qlB', s, 'qlB');
    k('Q5 (Đ3) xin chọn quản lý CHƯA có quyền → 400 NGUOI_DUYET_SAI; quản lý được trao chọn chính mình → 400 NGUOI_DUYET_SAI',
      la(x, 400, 'NGUOI_DUYET_SAI') && la(xb, 400, 'NGUOI_DUYET_SAI'), `${tt(x)} / ${tt(xb)}`);
  });
  await chay('Q6', async () => {
    const s = sdtMoi();
    await cap('nvQ2', sdtMoi());
    const x = await xinChon('nvQ2', s, 'qlA');
    const id = x.j.yeu_cau?.id;
    const y = await chonCua(id);
    const theA = await theHop('qlA', id), chuongA = await trongChuong('qlA', id);
    k('Q10 (Đ4) hộp + chuông của người được chọn (qlA): có yêu cầu, duoc_duyet true', theA?.duoc_duyet === true && chuongA, `${JSON.stringify(theA && theA.duoc_duyet)} · chuông ${chuongA}`);
    const dB = await duyetBoi('qlB', id);
    const dA = await duyetBoi('qlA', id);
    const m = await cap('nvQ2', s);
    k('Q6 (Đ3, Đ4) nhân viên xin chọn qlA → nguoi_duyet_chon qlA; qlA duyệt bằng PIN duyệt → 200; nhân viên lấy được 1 mã',
      la(x, 200) && y?.nguoi_duyet_chon === 'qlA' && la(dA, 200) && la(m, 200), `${tt(x)} · chọn ${y?.nguoi_duyet_chon} · ${tt(dA)} · ${tt(m)}`);
    k('Q7 (Đ4) quản lý có quyền nhưng KHÔNG được chọn (qlB) duyệt → 403 NGUOI_DUYET_KHAC', la(dB, 403, 'NGUOI_DUYET_KHAC'), tt(dB));
  });
  await chay('Q7b', async () => {
    const s = sdtMoi();
    await cap('nvQ3', sdtMoi());
    const x = await xinChon('nvQ3', s, 'qlB');
    const d = await duyetBoi('chu', x.j.yeu_cau?.id);
    k('Q7b (Đ4) chủ quán duyệt được yêu cầu gửi qlB → 200', la(x, 200) && la(d, 200), `${tt(x)} / ${tt(d)}`);
  });
  await chay('Q8', async () => {
    const s = sdtMoi();
    await cap('nvQ4', sdtMoi());
    const x = await xinChon('nvQ4', s, 'qlB');
    const id = x.j.yeu_cau?.id;
    await traoQ('qlB', false);
    const theB = await theHop('qlB', id), chuongB = await trongChuong('qlB', id);
    const d = await duyetBoi('qlB', id);
    const con = await chonCua(id);
    await traoQ('qlB', true);
    k('Q8 (Đ4) người được chọn bị thu quyền → duyệt 403 KHONG_CO_QUYEN, yêu cầu vẫn chờ; hộp duoc_duyet false, chuông không đếm',
      la(x, 200) && la(d, 403, 'KHONG_CO_QUYEN') && con?.trang_thai === 'cho' && theB?.duoc_duyet === false && !chuongB,
      `${tt(x)} · ${tt(d)} · ${con?.trang_thai} · thẻ ${JSON.stringify(theB && theB.duoc_duyet)} · chuông ${chuongB}`);
  });
  await chay('Q9', async () => {
    const s = sdtMoi();
    const x = await xinChon('nvQ5', s);
    const y = await chonCua(x.j.yeu_cau?.id);
    const vai = y?.nguoi_duyet_chon ? (await db.queryOne('SELECT role FROM pos_users WHERE username = ?', [y.nguoi_duyet_chon]))?.role : null;
    k('Q9 (K5) xin KHÔNG chọn người (màn / App cũ) → 200, người duyệt = một chủ quán', la(x, 200) && vai === 'owner', `${tt(x)} · ${y?.nguoi_duyet_chon} ${vai}`);
  });
  await chay('Q10b', async () => {
    // yêu cầu chờ chưa chọn người (nguoi_duyet_chon NULL — Phát hiện 25.12-e): quản lý CHƯA trao không duyệt được, chuông không đếm; người có quyền thấy và duyệt được
    const s = sdtMoi();
    const x = await xinChon('nvQ5', s);
    const id = x.j.yeu_cau?.id;
    if (id) await db.run('UPDATE pos_yeu_cau SET nguoi_duyet_chon = NULL WHERE id = ?', [id]);
    const theK = await theHop('qlK', id), chuongK = await trongChuong('qlK', id);
    const theA = await theHop('qlA', id), chuongA = await trongChuong('qlA', id);
    const dK = await duyetBoi('qlK', id);
    const con = await chonCua(id);
    const dA = await duyetBoi('qlA', id);
    k('Q10b (Đ4) yêu cầu chưa chọn người: quản lý CHƯA trao → thẻ không duyệt được, chuông không đếm, duyệt 403 KHONG_CO_QUYEN (vẫn chờ); qlA được trao → thẻ duyệt được, chuông có, duyệt 200',
      la(x, 200) && (!theK || theK.duoc_duyet === false) && !chuongK && la(dK, 403, 'KHONG_CO_QUYEN') && con?.trang_thai === 'cho'
      && theA?.duoc_duyet === true && chuongA && la(dA, 200),
      `${tt(x)} · K thẻ ${JSON.stringify(theK && theK.duoc_duyet)} chuông ${chuongK} ${tt(dK)} ${con?.trang_thai} · A thẻ ${JSON.stringify(theA && theA.duoc_duyet)} chuông ${chuongA} ${tt(dA)}`);
  });
  await chay('Q12', async () => {
    // hộp hỏi PIN / chọn người duyệt của MaDangNhapApp có <form> riêng — nằm trong <form> của ô số mới thì bấm Xác nhận / Gửi làm trình duyệt gửi form ngoài
    // (tải lại /customers?, yêu cầu không đi — chup.js bắt được 25.12). Khoá: không <MaDangNhapApp nào nằm giữa <form …> và </form> của MaAppSoMoi.
    const qs = fs.readFileSync(path.join(GOC, 'client', 'src', 'components', 'MaAppSoMoi.jsx'), 'utf8');
    const trongForm = [...qs.matchAll(/<form\b[\s\S]*?<\/form>/g)].some((m) => /<MaDangNhapApp\b/.test(m[0]));
    k('Q12 ô số mới: MaDangNhapApp (có hộp PIN / chọn người duyệt mang <form>) KHÔNG nằm trong <form> của ô — có gắn, có form', /<MaDangNhapApp\b/.test(qs)
      && /<form\b/.test(qs) && !trongForm, trongForm ? 'MaDangNhapApp nằm trong <form>' : 'thiếu gắn / thiếu form');
  });
  await chay('Q11', async () => {
    const s = sdtMoi();
    const x = await xinChon('qlA', s, 'chu');
    k('Q11 (Đ5) quản lý được trao xin cấp thêm (chọn chủ quán) → 200 moi, không 409 TU_LAM_DUOC', la(x, 200) && x.j.moi === true, tt(x));
  });
  await chay('Q11b', async () => {
    // đường làm thẳng (PIN duyệt ở CÙNG cửa xin): người được trao KHÔNG tự duyệt cho mình → 403, không có dòng 'duyet' nào cho số đó
    const s = sdtMoi();
    const x = await goi('POST', '/pos/viec/yeu-cau', { loai: 'vuot_cap_ma', sdt: s, pin_duyet: PIN_QL, ma_gui: `q11b${Date.now()}` }, tk.qlA);
    const n = Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE loai = 'vuot_cap_ma' AND trang_thai = 'duyet' AND khach_sdt LIKE ?", [`%${String(s).slice(-9)}`])).n);
    k('Q11b (Đ5) quản lý được trao gửi vuot_cap_ma kèm PIN duyệt (làm thẳng) → 403 KHONG_CO_QUYEN, 0 dòng đã duyệt cho số đó', la(x, 403, 'KHONG_CO_QUYEN') && n === 0, `${tt(x)} · ${n} dòng`);
  });
  await chay('Q11c', async () => {
    // lớp CỬA của cổng làm thẳng (duong.js — quyền trước PIN): PIN SAI vẫn 403 KHONG_CO_QUYEN, không 400 PIN_DUYET_SAI (không tốn lượt gõ) — soát 25.12 vòng 2
    const x = await goi('POST', '/pos/viec/yeu-cau', { loai: 'vuot_cap_ma', sdt: sdtMoi(), pin_duyet: '000000', ma_gui: `q11c${Date.now()}` }, tk.qlA);
    k('Q11c (Đ5) quản lý được trao làm thẳng vuot_cap_ma với PIN duyệt SAI → 403 KHONG_CO_QUYEN (quyền trước PIN), không 400 PIN_DUYET_SAI', la(x, 403, 'KHONG_CO_QUYEN'), tt(x));
  });
  await chay('Q13', async () => {
    // chỗ nối màn ↔ máy chủ: nút "Xin cấp thêm" mở hộp chọn người (HopGuiDuyet loại vuot_cap_ma) và GỬI người đã chọn — bỏ nguoi_duyet thì mọi yêu cầu lặng lẽ về
    // chủ quán (Q9 vẫn xanh), chỉ chup.js thấy (soát 25.12 lỗi 7)
    // khoá CẢ đường nút → hộp → gửi (soát 25.12 vòng 2: nút gọi thẳng xinThem() đi vòng qua hộp vẫn xanh): nút "Xin cấp thêm" chỉ MỞ hộp; hộp là nơi duy nhất gọi
    // xinThem; xinThem là nơi duy nhất gọi guiXin và gửi đúng người hộp đưa
    const md = fs.readFileSync(path.join(GOC, 'client', 'src', 'components', 'MaDangNhapApp.jsx'), 'utf8');
    // (đổi thân xinThem — vd gán đè tham số — phép đọc nguồn không thấy; lớp khoá thứ hai là chup.js: Hùng chỉ thấy thẻ khi được chọn)
    const nut = /onClick=\{\(\)\s*=>\s*setChonNguoi\(true\)\}\s*>\s*Xin cấp thêm\s*</.test(md);
    const hop = /\{chonNguoi && <HopGuiDuyet\b[^>]*\bloai="vuot_cap_ma"[^>]*\bgui=\{xinThem\}/.test(md);
    const motXin = (md.match(/\bxinThem\b/g) || []).length === 2 && (md.match(/\bguiXin\(/g) || []).length === 1;
    const gui = /const xinThem = async \((\w+)\) =>[\s\S]{0,200}?guiXin\('vuot_cap_ma',\s*\{\s*sdt,\s*nguoi_duyet:\s*\1\s*\}\)/.test(md);
    k('Q13 (Đ3) MaDangNhapApp: nút "Xin cấp thêm" chỉ mở hộp; {chonNguoi && <HopGuiDuyet loai="vuot_cap_ma" gui={xinThem}}; xinThem (gọi một chỗ) gửi guiXin(\'vuot_cap_ma\', { sdt, nguoi_duyet: <người chọn> })',
      nut && hop && motXin && gui, `nút ${nut} · hộp ${hop} · một chỗ gọi ${motXin} · gửi ${gui}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] Gửi dồn cùng lúc');
  await chay('D1', async () => {
    const ds = Array.from({ length: 20 }, () => sdtMoi());
    const kq = await Promise.all(ds.map((s) => cap('nvL', s)));
    const n = Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_ma_dang_nhap WHERE cap_boi = 'nvL' AND nguon = 'quay'")).n);
    k('D1 (N5) 20 yêu cầu cùng lúc khi còn 1 lượt → đúng 1 × 200, 19 × 429, đúng 1 dòng mã', kq.filter((r) => la(r, 200)).length === 1
      && kq.filter((r) => la(r, 429, 'QUA_GIOI_HAN_CAP_MA')).length === 19 && n === 1, `${kq.filter((r) => r.status === 200).length} × 200 · ${n} dòng`);
  });
  await chay('D2', async () => {
    const s = sdtMoi();
    await cap('nvM', sdtMoi());
    const v = await choVuot('nvM', s);
    const kq = await Promise.all(Array.from({ length: 20 }, () => cap('nvM', s)));
    k('D2 (N5b) 20 yêu cầu cùng lúc dùng 1 lượt vượt → đúng 1 mã', la(v.d, 200) && kq.filter((r) => la(r, 200)).length === 1 && (await maSong(s)) === 1,
      `${kq.filter((r) => r.status === 200).length} × 200`);
  });
  await datCaiDat('ma_quay_nguoi_ngay', '999');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Cài đặt giới hạn — chỉ chủ quán');
  await chay('E', async () => {
    const put = (ai, settings) => goi('PUT', '/pos/settings', { settings }, tk[ai]);
    const q = await put('ql', { ma_quay_nguoi_ngay: '3' });
    const sai = [await put('chu', { ma_quay_nguoi_ngay: '0' }), await put('chu', { ma_quay_sdt_ngay: '1000' }), await put('chu', { ma_quay_nguoi_ngay: 'abc' }),
      await put('chu', { ma_quay_khac: '3' })];
    const dung = await put('chu', { ma_quay_nguoi_ngay: '3', ma_quay_sdt_ngay: '4' });
    const g = await goi('GET', '/pos/kh/gioi-han-ma', undefined, tk.chu);
    k('E1 (N7) quản lý ghi ma_quay_* → 403 CHI_CHU_QUAN', la(q, 403, 'CHI_CHU_QUAN'), tt(q));
    k('E2 chủ quán ghi 0 / 1000 / "abc" / khoá ma_quay_ lạ → 400 CAI_DAT_KHONG_HOP_LE', sai.every((r) => la(r, 400, 'CAI_DAT_KHONG_HOP_LE')), sai.map(tt).join(' / '));
    k('E3 chủ quán ghi 3 / 4 → 200, giới hạn đọc lại 3 / 4', la(dung, 200) && g.j.nguoi_ngay === 3 && g.j.sdt_ngay === 4, `${tt(dung)} ${JSON.stringify(g.j)}`);
    const bien = await put('chu', { ma_quay_nguoi_ngay: '1', ma_quay_sdt_ngay: '999' });
    const g2 = await goi('GET', '/pos/kh/gioi-han-ma', undefined, tk.chu);
    k('E3b biên hợp lệ 1 / 999 → 200, đọc lại 1 / 999', la(bien, 200) && g2.j.nguoi_ngay === 1 && g2.j.sdt_ngay === 999, `${tt(bien)} ${JSON.stringify(g2.j)}`);
    await datCaiDat('ma_quay_nguoi_ngay', '999');
    await datCaiDat('ma_quay_sdt_ngay', '999');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] Báo khách trên App · đăng nhập như cũ');
  await chay('F1', async () => {
    const s = sdtMoi();
    const dk = await dangKyMoi(s);
    k('F1 (K5-5) khách MỚI đăng ký bằng mã quầy như cũ → token', la(dk, 200) && !!dk.j.token, tt(dk));
    const hop0 = await goi('GET', '/kh/thong-bao', undefined, dk.j.token);
    k('F1b (N8b) lần đăng ký đầu KHÔNG có tin "đăng nhập bằng mã tại quầy"', la(hop0, 200) && !(hop0.j.data || []).some((t) => t.nhom === 'tai_khoan'), tt(hop0));
    const kh = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [s]);
    // máy TẮT chèn TRƯỚC (id nhỏ hơn → gửi trước, tuần tự trong một việc hàng đợi): khi máy bật đã nhận thì tin cho máy tắt — nếu có — đã tới (F2d tất định)
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 0, ?, ?)", [kh.id, 'tokf1tat' + s, now, now]);
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, ?)", [kh.id, 'tokf1' + s, now, now]);
    const m = await cap('chu', s, { pin: PIN_CHU });
    const lai = await xacMinh({ sdt: s, ma: String(m.j.ma) });
    const dong = await db.queryOne("SELECT * FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon = 'quay' AND dung_luc IS NOT NULL ORDER BY id DESC LIMIT 1", [s]);
    k('F2 (K5-5) khách CŨ đăng nhập lại bằng mã quầy → token', la(lai, 200) && !!lai.j.token, tt(lai));
    const hop = await goi('GET', '/kh/thong-bao', undefined, lai.j.token);
    const tin = (hop.j.data || []).find((t) => t.nhom === 'tai_khoan');
    k('F2b (N8) hộp tin có tin nhom tai_khoan: id q<id>, câu ĐÚNG lời chủ quán với giờ dung_luc, mo trang_chu, het_han null',
      !!tin && !!dong && tin.id === 'q' + dong.id && tin.noi_dung === CAU_BAO(dong.dung_luc) && tin.luc === dong.dung_luc && tin.mo === 'trang_chu' && tin.het_han === null,
      JSON.stringify(tin));
    const toi = await cho(() => apnsNhan.some((a) => a.token === 'tokf1' + s));
    const a = apnsNhan.find((x) => x.token === 'tokf1' + s);
    let than = {}; try { than = JSON.parse(a?.than || '{}'); } catch { /* sai dạng */ }
    k('F2c (N8) tin đẩy tới máy cho phép: loai dang_nhap_quay, body = đúng câu báo', toi && than.loai === 'dang_nhap_quay' && than.aps?.alert?.body === CAU_BAO(dong.dung_luc),
      a?.than || 'không có tin');
    k('F2d máy tắt cho phép không nhận tin', !apnsNhan.some((x) => x.token === 'tokf1tat' + s));
    // mã App (gui) đăng nhập khách cũ → không thêm tin
    await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: s });
    const maApp = guiMa.layMaGiaCuoi()?.ma;
    const quaApp = await xacMinh({ sdt: s, ma: String(maApp) });
    const hop2 = await goi('GET', '/kh/thong-bao', undefined, quaApp.j.token);
    k('F3 (N8b) đăng nhập bằng mã App (gui) → không thêm tin tai_khoan', la(quaApp, 200) && (hop2.j.data || []).filter((t) => t.nhom === 'tai_khoan').length === 1, tt(quaApp));
    // công tắc tắt → không đẩy
    await datCaiDat('tb_bat', '0');
    const toiS = () => apnsNhan.filter((a) => a.token === 'tokf1' + s).length;
    const truoc = toiS();
    const m3 = await cap('chu', s, { pin: PIN_CHU });
    const l3 = await xacMinh({ sdt: s, ma: String(m3.j.ma) });
    // dò tất định (không ngủ đoán giờ): bật lại công tắc, một khách KHÁC đăng nhập bằng mã quầy → chờ tin dò tới máy KHÁC; hàng đợi gửi FIFO nên tin lúc tắt
    // cho máy của s — nếu có — đã tới trước tin dò. Đếm riêng máy của s (tin dò không lẫn vào).
    await datCaiDat('tb_bat', '1');
    const s4 = sdtMoi();
    await dangKyMoi(s4);
    const kh4 = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [s4]);
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, ?)", [kh4.id, 'tokf4do' + s4, now, now]);
    const m4 = await cap('chu', s4, { pin: PIN_CHU });
    await xacMinh({ sdt: s4, ma: String(m4.j.ma) });
    const toiDo = await cho(() => apnsNhan.some((a) => a.token === 'tokf4do' + s4));
    k('F4 (N8c) công tắc thông báo quán tắt → đăng nhập vẫn được, KHÔNG có tin đẩy tới máy khách (tin dò lúc bật lại tới máy khác)', la(l3, 200) && toiDo && toiS() === truoc,
      `${tt(l3)} · ${toiS() - truoc} tin tới máy khách (đúng 0) · dò ${toiDo}`);
  });
  await chay('F5', async () => {
    const s = sdtMoi();
    await dangKyMoi(s);
    const m = await cap('chu', s, { pin: PIN_CHU });
    const chan = await cap('nv', s);
    const sai = await xacMinh({ sdt: s, ma: '' });
    const dung = await xacMinh({ sdt: s, ma: String(m.j.ma) });
    k('F5 (N9) nhân viên bị chặn SAU một mã thật còn hạn → 403; mã rỗng → MA_SAI; khách vẫn đăng nhập bằng mã thật', la(chan, 403, 'SO_DA_CO_TAI_KHOAN') && la(sai, 400, 'MA_SAI')
      && la(dung, 200), [chan, sai, dung].map(tt).join(' / '));
  });

  await chay('F6', async () => {
    // hồ sơ "Thêm khách" ở quầy, chưa giao dịch = số MỚI (so_cu 0) → lần đầu vào App bằng mã quầy KHÔNG phải "tài khoản của bạn vừa đăng nhập"
    const s = sdtMoi();
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Quầy Thêm', ?)", [s, now]);
    const m = await cap('nv', s);
    const l = await xacMinh({ sdt: s, ma: String(m.j.ma) });
    const hop = await goi('GET', '/kh/thong-bao', undefined, l.j.token);
    const d = await dongCuoi(s);
    k('F6 (K5) hồ sơ "Thêm khách" chưa giao dịch: nhân viên cấp được (so_cu 0), khách vào App → KHÔNG có tin tai_khoan, bao_khach không đặt',
      la(m, 200) && la(l, 200) && la(hop, 200) && !(hop.j.data || []).some((t) => t.nhom === 'tai_khoan') && Number(d?.so_cu) === 0 && d?.bao_khach == null,
      `${tt(m)} ${tt(l)} · so_cu ${d?.so_cu} · bao_khach ${d?.bao_khach} · ${JSON.stringify((hop.j.data || []).map((t) => t.nhom))}`);
  });
  await chay('F7', async () => {
    // xác nhận XOÁ tài khoản bằng mã quầy (khách không mật khẩu) → không báo "vừa đăng nhập" (không đặt bao_khach, không tin đẩy)
    const s = sdtMoi();
    const dk = await dangKyMoi(s);
    const kh = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [s]);
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, ?)", [kh.id, 'tokf7' + s, now, now]);
    const m = await cap('chu', s, { pin: PIN_CHU });
    const xoa = await goi('POST', '/kh/toi/xoa-tai-khoan', { xac_nhan: 'XOA', ma: String(m.j.ma) }, dk.j.token);
    // (xoá tài khoản dọn luôn dòng mã của SĐT đó → không đọc được bao_khach sau xoá; đo bằng tin đẩy — thứ khách thật nhận)
    // dò tất định: một tin dò cho khách khác, chờ nó tới — tin xếp trước (nếu có) đã tới
    const s2 = sdtMoi(), dk2 = await dangKyMoi(s2);
    const kh2 = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [s2]);
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, ?)", [kh2.id, 'tokf7do' + s2, now, now]);
    const m2 = await cap('chu', s2, { pin: PIN_CHU });
    await xacMinh({ sdt: s2, ma: String(m2.j.ma) });
    const toiDo = await cho(() => apnsNhan.some((a) => a.token === 'tokf7do' + s2));
    k('F7 (K4) xoá tài khoản xác nhận bằng mã quầy → 200 đã xoá, KHÔNG tin đẩy "vừa đăng nhập" tới máy của khách vừa xoá',
      la(dk, 200) && la(xoa, 200) && xoa.j.da_xoa === true && toiDo && !apnsNhan.some((a) => a.token === 'tokf7' + s),
      `${tt(xoa)} · tin tới máy khách xoá ${apnsNhan.filter((a) => a.token === 'tokf7' + s).length} · dò ${toiDo}`);
  });

  await chay('Z1', async () => {
    // soát vòng 2: mã quầy cấp lúc số còn MỚI (không PIN) không được thành cửa sau vào tài khoản đã có — khách đăng ký bằng mã mới hơn thì mã cũ hơn chết
    const s = sdtMoi();
    const a = await cap('nv', s);
    const dk = await dangKyMoi(s);
    const dungA = await xacMinh({ sdt: s, ma: String(a.j.ma) });
    const dA = await db.queryOne('SELECT dung_luc, het_han FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND cap_boi = ? ORDER BY id LIMIT 1', [s, 'nv']);
    k('Z1 (K4) mã quầy A (số mới, nhân viên) còn hạn; khách đăng ký bằng mã B → dùng A sau đó: 400 MA_HET_HAN, không token, A chưa dùng',
      la(a, 200) && la(dk, 200) && la(dungA, 400, 'MA_HET_HAN') && !dungA.j.token && dA?.dung_luc == null,
      `${tt(a)} · ${tt(dk)} · ${tt(dungA)} · A dung_luc ${dA?.dung_luc}`);
    const m3 = await cap('chu', s, { pin: PIN_CHU });
    const l3 = await xacMinh({ sdt: s, ma: String(m3.j.ma) });
    k('Z1b (K5) sau đó mã mới cấp đúng luật (chủ quán + PIN) vẫn đăng nhập được', la(m3, 200) && la(l3, 200) && !!l3.j.token, `${tt(m3)} · ${tt(l3)}`);
  });
  await chay('Z3', async () => {
    // K5 (soát vòng 3): "mã khác hết hạn" chỉ trong CÙNG SĐT — quầy đông, hai khách cùng cầm mã: một người vào App không làm chết mã của người kia
    const s1 = sdtMoi(), s2 = sdtMoi();
    const m1 = await cap('nv', s1);
    const m2 = await cap('nv', s2);
    const l1 = await xacMinh({ sdt: s1, ma: String(m1.j.ma), ten: 'Khách Một', xung_ho: 'anh' });
    const l2 = await xacMinh({ sdt: s2, ma: String(m2.j.ma), ten: 'Khách Hai', xung_ho: 'chi' });
    k('Z3 (K5) mã của SĐT KHÁC không bị đụng: s1 đăng nhập xong, s2 dùng mã của mình → 200', la(m1, 200) && la(m2, 200) && la(l1, 200) && la(l2, 200) && !!l2.j.token,
      `${tt(l1)} · ${tt(l2)}`);
  });
  await chay('Z2', async () => {
    // báo khách theo tình trạng LÚC DÙNG mã: cấp khi số còn mới (so_cu 0), trong lúc mã còn sống số có giá trị (ví) → dùng mã = vào tài khoản có giá trị → báo
    const s = sdtMoi();
    const m = await cap('nv', s);
    await coVi(s);
    const l = await xacMinh({ sdt: s, ma: String(m.j.ma), ten: 'Khách Ví', xung_ho: 'anh' });
    const hop = await goi('GET', '/kh/thong-bao', undefined, l.j.token);
    const d = await dongCuoi(s);
    k('Z2 (N8) mã cấp lúc số mới (so_cu 0), số có ví trước khi dùng → đăng nhập 200, có tin tai_khoan, bao_khach 1',
      la(m, 200) && Number(d?.so_cu) === 0 && la(l, 200) && la(hop, 200) && (hop.j.data || []).some((t) => t.nhom === 'tai_khoan') && Number(d?.bao_khach) === 1,
      `${tt(m)} ${tt(l)} · so_cu ${d?.so_cu} · bao_khach ${d?.bao_khach} · ${JSON.stringify((hop.j.data || []).map((t) => t.nhom))}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] Giữ nguyên: mã App tự xin · dòng mã cũ');
  await chay('G1', async () => {
    const s = sdtMoi();
    const a = await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: s });
    const b = await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: s });
    k('G1 (K5-6) App tự xin mã: lần 1 200, xin lại ngay → 429 QUA_NHIEU_LAN (trần 60 giây như cũ)', la(a, 200) && la(b, 429, 'QUA_NHIEU_LAN'), `${tt(a)} / ${tt(b)}`);
  });
  await chay('G2', async () => {
    const s = sdtMoi();
    const ma = '123456';
    const bam = crypto.createHmac('sha256', KHOA_KH).update(`${s}:${ma}`).digest('hex');
    await db.run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, ip, tao_luc, het_han) VALUES (?, ?, 'quay', 'nvN', '', ?, strftime('%Y-%m-%dT%H:%M:%S', ?, '+5 minutes'))`,
      [s, bam, now, now]);
    const r = await xacMinh({ sdt: s, ma, ten: 'Khách Cũ', xung_ho: 'anh' });
    k('G2 (K5-8) dòng mã kiểu cũ (so_cu NULL) vẫn đăng nhập được', la(r, 200) && !!r.j.token, tt(r));
    await datCaiDat('ma_quay_nguoi_ngay', '1');
    const c = await cap('nvN', sdtMoi());
    k('G2b dòng mã kiểu cũ hôm nay vẫn đếm vào trần người cấp (trần 1 → 429)', la(c, 429, 'QUA_GIOI_HAN_CAP_MA'), tt(c));
    await datCaiDat('ma_quay_nguoi_ngay', '999');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[GM] Chỗ ghép với KHOA-KH-1 + NHAT-KY-1 (chat ghép 26.12)');
  await chay('GM', async () => {
    const K = require(R('khoa_khach/duLieu.js'));
    const nhatKy = async (sdt) => ((await goi('GET', '/pos/nhat-ky-hoat-dong?nhom=ma_app', undefined, tk.chu)).j.data || []).filter((d) => d.nguon === 'cap_ma' && d.doi?.sdt === sdt);
    const cu = sdtMoi(); await khachTrang(cu); await coVi(cu);
    const c1 = await cap('nv', cu);
    const n1 = await nhatKy(cu);
    k('GM1 nhân viên bị chặn (số đã có tài khoản) → nhật ký hoạt động có đúng MỘT dòng "Bị chặn: …", ghi tên người bấm', la(c1, 403, 'SO_DA_CO_TAI_KHOAN') && n1.length === 1
      && /^Bị chặn: xin mã App/.test(n1[0].viec) && n1[0].ai === 'nv', `${tt(c1)} ${JSON.stringify(n1)}`);
    const c2 = await cap('chu', cu, { pin: PIN_CHU });
    const n2 = await nhatKy(cu);
    k('GM2 chủ quán + PIN cấp được → thêm một dòng "Cấp mã đăng nhập App ở quầy" (không phải "Bị chặn"), không lộ mã', la(c2, 200) && n2.length === 2
      && n2.filter((d) => d.viec === 'Cấp mã đăng nhập App ở quầy' && d.ai === 'chu' && d.chi_tiet === null).length === 1 && !JSON.stringify(n2).includes(String(c2.j.ma)), `${tt(c2)} ${JSON.stringify(n2)}`);
    await datCaiDat('ma_quay_sdt_ngay', '1');
    const v = sdtMoi(); await cap('nvC', v); await choVuot('nvC', v);
    const c3 = await cap('nvC', v);
    const n3 = await nhatKy(v);
    await datCaiDat('ma_quay_sdt_ngay', '999');
    k('GM3 mã cấp nhờ lượt vượt đã duyệt → dòng nhật ký ghi "Quá giới hạn ngày, đã được duyệt cấp thêm"; mã trong giới hạn không ghi', la(c3, 200) && n3.length === 2
      && n3.filter((d) => /Quá giới hạn ngày/.test(d.chi_tiet || '')).length === 1, `${tt(c3)} ${JSON.stringify(n3)}`);
    const kh = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [cu]);
    await K.ghiKhoa({ id: kh.id, den: null, lyDo: 'thử', nguoi: 'chu' });
    const truoc = await maSong(cu);
    const c4 = await cap('chu', cu, { pin: PIN_CHU });
    k('GM4 khách đang bị KHOÁ: chủ quán gõ đúng PIN vẫn 403 TK_BI_KHOA, không mã nào được tạo (luật KHOA-KH-1 còn sau khi ghép)', la(c4, 403, 'TK_BI_KHOA') && await maSong(cu) === truoc, tt(c4));
  });

  sv.close();
  apns.close();
  ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
