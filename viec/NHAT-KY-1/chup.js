#!/usr/bin/env node
/**
 * NHAT-KY-1 — chụp MÀN THẬT "Nhật ký hoạt động" (client/dist đã build + server/index.js thật) trên kho TẠM với dữ liệu GIẢ, ở 390 và 1024 px.
 * Dữ liệu: vài thao tác qua cửa THẬT (đăng nhập, sửa khách, đổi Cài đặt, khoá tài khoản) + dòng chèn thẳng vào các sổ có sẵn với giờ rải trong hôm nay.
 * Ảnh ghi vào viec/NHAT-KY-1/anh/. Chạy ở GỐC kho:  node viec/NHAT-KY-1/chup.js     (cần: cd client && npm run build trước)
 * Không đụng kho thật: ketNoiKho bị thay bằng file tạm (P8), SX tắt.
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const SV = path.join(GOC, 'server');
const ANH = path.join(__dirname, 'anh');
const FILE_KHO = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'chup_nhatky1_')), 'kho.db');
const CONG = 3000 + 100 + Math.floor(Math.random() * 800);
const kn = require.resolve(path.join(SV, 'ketNoiKho.js'));
require.cache[kn] = { id: kn, filename: kn, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'chup_nhatky1_' + crypto.randomBytes(8).toString('hex');
process.env.KH_JWT_SECRET = 'chup_nhatky1_kh_' + crypto.randomBytes(8).toString('hex');
process.env.PORT = String(CONG);
process.env.NODE_ENV = 'production';

const cho = (ms) => new Promise((ok) => setTimeout(ok, ms));

(async () => {
  const logGoc = console.log;
  console.log = () => {};
  require(path.join(SV, 'index.js'));   // khởi động máy chủ thật trên kho tạm
  const db = require(path.join(SV, 'database.js'));
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  const { getNow } = require(path.join(SV, 'utils', 'helpers.js'));
  const goc = `http://127.0.0.1:${CONG}`;
  for (let i = 0; i < 100; i++) { try { await fetch(goc + '/api/pos/health'); break; } catch { await cho(200); } }
  console.log = logGoc;

  const HOM_NAY = getNow().slice(0, 10);
  const L = (gio) => `${HOM_NAY}T${gio}`;
  const tao = async (ten, ten_hien, vai) => Number((await db.run(
    'INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)',
    [ten, bcrypt.hashSync(ten + '_mk', 4), ten_hien, vai, '2026-01-01T00:00:00'])).lastInsertRowid);
  const id = { chu: await tao('chuquan', 'Chủ quán', 'owner'), ql: await tao('lan', 'Chị Lan', 'manager'), nv: await tao('minh', 'Minh', 'staff') };
  const ve = async (uid) => jwt.sign({ userId: uid, pv: Number((await db.queryOne('SELECT phien_so FROM pos_users WHERE id = ?', [uid])).phien_so) || 0 },
    process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (m, duong, token, than) => {
    const r = await fetch(goc + duong, { method: m, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: than ? JSON.stringify(than) : undefined });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };
  const khach = async (phone, name) => Number((await db.run('INSERT INTO pos_customers (phone, name, qr_code, created_by, created_at) VALUES (?, ?, ?, ?, ?)',
    [phone, name, 'QR' + phone, 'minh', '2026-01-05T09:00:00'])).lastInsertRowid);
  const idAn = await khach('0901234567', 'Nguyễn Thị An');
  await khach('0912345678', 'Trần Văn Bình');
  await khach('0987654321', 'Lê Thu Hà');

  // ── thao tác qua cửa THẬT (giờ = lúc chạy; dời về giờ đẹp ở dưới) ──
  const vChu = await ve(id.chu);
  const kq = [];
  kq.push(await goi('POST', '/api/pos/auth/login', null, { username: 'minh', password: 'minh_mk' }));
  kq.push(await goi('POST', '/api/pos/auth/login', null, { username: 'lan', password: 'lan_mk' }));
  kq.push(await goi('PUT', `/api/pos/customers/${idAn}`, await ve(id.nv), { name: 'Nguyễn Thị An', notes: 'Ít đường, giao sau 17h' }));
  kq.push(await goi('PUT', '/api/pos/settings', vChu, { settings: { flash_percent: '15' } }));
  kq.push(await goi('PUT', `/api/pos/users/${id.nv}`, vChu, { is_active: false }));
  kq.push(await goi('PUT', `/api/pos/users/${id.nv}`, vChu, { is_active: true }));
  const hong = kq.filter((r) => r.status >= 300);
  if (hong.length) throw new Error('thao tác thật hỏng: ' + JSON.stringify(hong.map((r) => [r.status, r.j.code || r.j.error])));
  const doiGio = async (bang, cot, gio) => {   // dữ liệu giả: rải giờ của các dòng vừa tạo cho ảnh dễ đọc
    const ds = await db.query(`SELECT id FROM ${bang} ORDER BY id`);
    for (let i = 0; i < ds.length && i < gio.length; i++) await db.run(`UPDATE ${bang} SET ${cot} = ? WHERE id = ?`, [L(gio[i]), ds[i].id]);
  };
  await doiGio('pos_nhat_ky_hoat_dong', 'luc', ['07:58:12', '08:03:40', '09:41:05']);
  await doiGio('pos_nhat_ky_cai_dat', 'luc', ['10:15:30', '13:02:11', '13:04:52']);

  // ── dòng giả chèn thẳng vào các sổ có sẵn ──
  await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_by, created_at, cancelled_by, cancelled_at, cancelled_reason)
    VALUES ('HD-0412', '0912345678', 'Trần Văn Bình', 45000, 'cash', 'cancelled', 'minh', ?, 'lan', ?, 'Khách đổi ý, chưa làm')`, [L('08:40:00'), L('08:47:19')]);
  const don = Number((await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_by, created_at)
    VALUES ('HD-0398', '0901234567', 'Nguyễn Thị An', 60000, 'transfer', 'completed', 'minh', '${HOM_NAY}T07:30:00')`)).lastInsertRowid);
  await db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, nguoi_ban, khach_sdt, so_tien, cach, nguoi, luc)
    VALUES (?, 9001, 'HD-0398', ?, 'minh', '0901234567', 25000, 'chuyen_khoan', 'chuquan', ?)`, [don, L('07:30:00'), L('11:20:44')]);
  await db.run(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, notes, created_by, created_at)
    VALUES ('0987654321', 'Lê Thu Hà', 'topup', 200000, 'Nạp tiền mặt', 'lan', ?)`, [L('10:02:33')]);
  await db.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ly_do_ma, nguoi_xin, xin_luc, het_han, trang_thai, nguoi_xu_ly, xu_ly_luc)
    VALUES ('tang_tay', 1, '0912345678', 'khach_quen', 'minh', ?, ?, 'duyet', 'chuquan', ?)`, [L('14:05:00'), L('23:59:59'), L('14:12:08')]);
  await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, ly_do, nguoi, luc) VALUES ('0901234567', 'xoa', 'Khách quên PIN', 'minh', ?)", [L('15:30:21')]);
  await db.run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, tao_luc, het_han) VALUES ('0987654321', ?, 'quay', 'minh', ?, ?)`,
    [bcrypt.hashSync('123456', 4), L('16:08:45'), L('16:18:45')]);
  await db.run("INSERT INTO pos_ngay_sinh_sua (phone, cu, moi, boi, luc) VALUES ('0912345678', NULL, '1990-05-06', 'minh', ?)", [L('16:40:02')]);

  // ── chụp ──
  const { chromium } = require('playwright');
  fs.mkdirSync(ANH, { recursive: true });
  const trinh = await chromium.launch();
  const token = await ve(id.chu);
  const ra = [];
  for (const [ten, rong, cao] of [['390', 390, 844], ['1024', 1024, 768]]) {
    const ngu = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2 });
    const trang = await ngu.newPage();
    await trang.addInitScript((t) => window.localStorage.setItem('pos_token', t), token);
    await trang.goto(goc + '/nhat-ky-hoat-dong');
    await trang.waitForSelector('b:has-text("Chủ quán")', { timeout: 20000 });   // dòng đầu đã vẽ (thẻ <option> cùng chữ bị ẩn — không chờ theo chữ việc)
    await trang.waitForTimeout(600);
    const f = path.join(ANH, `nhat_ky_hoat_dong_${ten}.png`);
    await trang.screenshot({ path: f, fullPage: true });
    ra.push(f);
    if (ten === '390') {   // nơi mở: Cài đặt › Nhân viên
      await trang.goto(goc + '/quan-ly');
      await trang.waitForSelector('a:has-text("Nhật ký hoạt động"), button:has-text("Nhật ký hoạt động")', { timeout: 20000 });
      await trang.locator('a:has-text("Nhật ký hoạt động"), button:has-text("Nhật ký hoạt động")').first().scrollIntoViewIfNeeded();
      await trang.waitForTimeout(400);
      const f2 = path.join(ANH, 'cai_dat_nut_nhat_ky_390.png');
      await trang.screenshot({ path: f2 });
      ra.push(f2);
    }
    await ngu.close();
  }
  await trinh.close();
  for (const f of ra) console.log('đã chụp', path.relative(GOC, f));
  process.exit(0);
})().catch((e) => { console.error('sập:', e && e.stack || e); process.exit(2); });
