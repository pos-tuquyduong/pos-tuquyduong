#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ XOA-TK-1 — khách tự xoá tài khoản trên App (Apple 5.1.1): xem trước · xác thực lại · ẩn danh hoá MỌI bảng trong MỘT giao dịch · bỏ số dư /
 *  điểm / voucher / gói / thẻ bằng dòng sổ · Đối soát dòng riêng · nhật ký xoá + chạy lại ẩn danh sau khôi phục · CORS App iPhone.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (nhánh viec/XOA-TK-1 9da1a55: chưa có hai cửa, chưa có bảng nhật ký, /api/nd chưa nhận capacitor). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_XOATK1.js [--may-chu <thư mục server>]
 *
 *  Khuôn thu_MATKHAU1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC). IP đổi bằng
 *  X-Forwarded-For. Dữ liệu khách gieo bằng cửa thật (đăng ký, mật khẩu, PIN, hồ sơ) + câu SQL cho các bảng sổ (đơn, gói, điểm, voucher, giao…).
 *  "Ẩn danh hết" kiểm bằng QUÉT TOÀN CSDL (mọi bảng, mọi cột, kể cả bản _sao_luu_) — không liệt kê bảng bằng tay (K4).
 *  So HTTP status + `code`, không dò lời báo.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_xoatk1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_xoatk1_nv_' + Date.now();
const KHOA_KH = 'thu_xoatk1_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_xoatk1';
process.env.GUI_MA_KHACH = 'gia';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const XA = '2100-01-01T00:00:00';   // "rất lâu sau" — mọi hạn điểm đã qua

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/customers', require(R('customers.js')));
  app.use('/api/pos/v2/customers', require(R('customers-v2.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/reports', require(R('reports.js')));
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const guiMa = require(path.join(MAY_CHU, 'utils', 'guiMaKhach.js'));
  const { ghiVi, trongGiaoDich } = require(R('wallets.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Nhân viên ba vai ──
  const tkVai = async (role) => {
    if (role !== 'owner') await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['xtk_' + role, role, role]);
    const u = await db.queryOne(role === 'owner' ? "SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1" : 'SELECT id, username FROM pos_users WHERE username = ?', ['xtk_' + role]);
    return { tk: jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' }), ten: u.username };
  };
  const chu = await tkVai('owner'), ql = await tkVai('manager'), nv = await tkVai('staff');

  let soSdt = 0, soIp = 0;
  const sdtMoi = () => '09' + String(52000000 + (++soSdt)).padStart(8, '0');
  const ipMoi = () => `10.7.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}`;
  const goi = async (method, url, body, o = {}) => {
    const headers = {};
    if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    headers['X-Forwarded-For'] = o.ip || '10.0.0.1';
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const capMa = async (sdt) => String((await goi('POST', '/pos/kh/cap-ma', { sdt }, { tk: nv.tk })).j.ma);
  const khachId = async (id) => db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [id]);
  const now = () => getNow();
  const luc = async (giay) => (await db.queryOne("SELECT strftime('%Y-%m-%dT%H:%M:%S', ?, ?) AS t", [getNow(), `${giay} seconds`])).t;
  // Khách MỚI qua mã quầy → { sdt, id, tk, ten }
  const dangKy = async (ten = 'Khách Thử Xoá', sdt = sdtMoi()) => {
    const r = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma: await capMa(sdt), ten, xung_ho: 'chi' });
    return { sdt, id: (await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]))?.id, tk: r.j.token, ten };
  };
  const khachMK = async (ten, mk = 'matkhau-xoa-' + soSdt) => {
    const d = await dangKy(ten);
    const r = await goi('PUT', '/kh/mat-khau', { mat_khau_moi: mk }, { tk: d.tk });
    return { ...d, tk: r.j.token, mk };
  };
  const xoa = (kh, than, ip) => goi('POST', '/kh/toi/xoa-tai-khoan', than, { tk: kh.tk, ip });
  const truoc = (kh) => goi('GET', '/kh/toi/truoc-khi-xoa', undefined, { tk: kh.tk });
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  // Băm TOÀN CSDL (mọi bảng, mọi dòng) — "không đổi gì".
  const bamCSDL = async () => {
    const h = crypto.createHash('sha256');
    for (const { name } of await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name <> 'sqlite_sequence' ORDER BY name")) {
      h.update(name + JSON.stringify(await db.query(`SELECT * FROM "${name}" ORDER BY rowid`)));
    }
    return h.digest('hex');
  };
  // QUÉT TOÀN CSDL: mọi bảng / cột có chứa một trong các chuỗi → ['bảng.cột: chuỗi']
  const quet = async (chuoi, boQua = []) => {
    const ra = [];
    for (const { name } of await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name <> 'sqlite_sequence' ORDER BY name")) {
      if (boQua.includes(name)) continue;
      for (const { name: c } of await db.query(`PRAGMA table_info("${name}")`)) {
        for (const s of chuoi) {
          const n = await db.queryOne(`SELECT COUNT(*) AS n FROM "${name}" WHERE CAST("${c}" AS TEXT) LIKE ?`, [`%${s}%`]);
          if (Number(n.n)) ra.push(`${name}.${c}: ${s} (${n.n})`);
        }
      }
    }
    return ra;
  };
  const tongSo = async () => db.queryOne(`SELECT
      (SELECT COALESCE(SUM(amount), 0) FROM pos_balance_transactions WHERE type <> 'xoa_tai_khoan') AS vi,
      (SELECT COUNT(*) FROM pos_balance_transactions WHERE type <> 'xoa_tai_khoan') AS so_dong_vi,
      (SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE type <> 'expire') AS diem,
      (SELECT COALESCE(SUM(total), 0) || '|' || COUNT(*) || '|' || COALESCE(GROUP_CONCAT(code || '@' || created_at || '@' || COALESCE(cash_amount, 0), ','), '') FROM pos_orders) AS don,
      (SELECT COALESCE(SUM(phi_khach), 0) || '|' || COALESCE(SUM(km), 0) || '|' || COALESCE(GROUP_CONCAT(trang_thai), '') FROM pos_giao_chuyen) AS giao,
      (SELECT COALESCE(SUM(price_paid), 0) || '|' || COUNT(*) FROM pos_membership_purchases WHERE loai <> 'thu_hoi') AS the`);

  // ═════════════════════════════════════════════════════════════════════════
  // Gieo khách A (đầy đủ dấu vết) — mọi bảng có cột SĐT / tên / địa chỉ
  // ═════════════════════════════════════════════════════════════════════════
  const TEN_A = 'Nguyễn Thị Xoáthử';
  const DIA_CHI_A = '12 Ngõ Xoáthử Phường Một';
  const NGAY_SINH_A = '1987-03-21';
  const EMAIL_A = 'xoathu@vidu.vn';
  const GHI_CHU_GIAO = 'Gọi trước Xoáthử';
  let A, hang, pkg, donGoi, donA, qrA;
  const gieoA = async () => {
    A = await khachMK(TEN_A, 'matkhau-cua-A1');
    await goi('PUT', '/kh/toi', { dia_chi: DIA_CHI_A, ngay_sinh: NGAY_SINH_A }, { tk: A.tk });
    await goi('PUT', '/kh/pin', { pin: '2468', pin_lai: '2468' }, { tk: A.tk });
    qrA = (await goi('GET', '/kh/toi', undefined, { tk: A.tk })).j.khach?.qr;
    await db.run('UPDATE pos_customers SET email = ?, notes = ? WHERE id = ?', [EMAIL_A, 'khách quen ' + A.sdt, A.id]);
    const t = now();
    // ví: 60.000 trong đó 10.000 thưởng nạp (đường ghi ví thật)
    await trongGiaoDich((tx) => ghiVi(tx, { phone: A.sdt, ten: TEN_A, loai: 'topup', soTien: 60000, thuong: 10000, cachTra: 'cash', ghiChu: 'nạp ' + A.sdt,
      nguoi: 'thu', cot: 'total_topup', soCot: 60000 }));
    // gói trả trước: 10 lượt, đã lấy 3 — đơn mua gói 100.000 tiền mặt
    hang = await db.queryOne('SELECT * FROM pos_membership_tiers ORDER BY id LIMIT 1');
    pkg = Number((await db.run("INSERT INTO pos_packages (code, name, price, total_qty, is_active, tich_diem) VALUES ('GXT', 'Gói Xoá Thử', 100000, 10, 1, 0)")).lastInsertRowid);
    donGoi = Number((await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status,
      created_by, created_at, notes) VALUES ('XTK-G1', ?, ?, 100000, 100000, 'cash', 100000, 'completed', 'paid', 'thu', ?, ?)`, [A.sdt, TEN_A, t, 'gói của ' + A.sdt])).lastInsertRowid);
    await db.run(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price)
      VALUES (?, ?, 'GXT', 'Gói Xoá Thử', 1, 100000, 100000)`, [donGoi, -pkg]);
    await db.run(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, notes, created_at)
      VALUES (?, ?, ?, 10, 3, 'active', ?, ?)`, [A.sdt, pkg, donGoi, 'mua cho ' + A.sdt, t]);
    // gói đã lấy HẾT mà còn 'active' (dữ liệu cũ) — không phải "gói còn dùng": không hiện ở xem trước, không bị kết thúc
    await db.run(`INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at)
      VALUES (?, ?, ?, 5, 5, 'active', ?)`, [A.sdt, pkg, donGoi, t]);
    // đơn của người KHÁC mà A chỉ là ví mẹ: tên trên đơn là của người đó — phải GIỮ (chỉ SĐT ví mẹ đổi)
    await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status, created_by,
      created_at, parent_phone) VALUES ('XTK-ME1', '0900111222', 'Bé Hai Riêng', 10000, 10000, 'cash', 10000, 'completed', 'paid', 'thu', ?, ?)`, [t, A.sdt]);
    // đơn giao đã xong + đơn App đã xong + phiên đã thu
    donA = Number((await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, cash_amount, status, payment_status,
      created_by, created_at, shipping_fee) VALUES ('XTK-D1', ?, ?, 45000, 45000, 'cash', 45000, 'completed', 'paid', 'thu', ?, 15000)`, [A.sdt, TEN_A, t])).lastInsertRowid);
    await db.run(`INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, notes)
      VALUES (?, 1, 'M1', 'Trà', 1, 30000, 30000, ?)`, [donA, 'ly cho ' + A.sdt]);
    await db.run(`INSERT INTO pos_order_log (order_id, loai, noi_dung, chi_tiet, nguoi, luc) VALUES (?, 'ghi', ?, ?, 'thu', ?)`,
      [donA, 'gọi ' + A.sdt, JSON.stringify({ sdt: A.sdt }), t]);
    const phien = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, phone_me, giu_vi_me, con_lai, cach, trang_thai, het_han,
      order_id, nguoi_tao, tao_luc, noi_dung) VALUES (?, 45000, ?, 0, NULL, 0, 45000, 'qr', 'da_thu', ?, ?, 'app_kh', ?, ?)`,
    [JSON.stringify({ customer_phone: A.sdt, customer_name: TEN_A, giao: { ma_bao_phi: 'BP1', ten: TEN_A, sdt: A.sdt, ghi_chu: GHI_CHU_GIAO } }),
      A.sdt, await luc(600), donA, t, 'TQD ' + A.sdt])).lastInsertRowid);
    await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tien_trinh_quay, tao_luc) VALUES ('APPX1', ?, 'k1', 'b1', ?, ?, 1, 'xong', ?)`,
      [A.sdt, JSON.stringify({ dong: [], tong: 45000, giao: { dia_chi: DIA_CHI_A, phi: 15000 } }), phien, t]);
    await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, lat, lng, km, ghi_chu, loai_xe, trang_thai, phi_khach, tao_luc)
      VALUES (?, ?, ?, ?, 21.03, 105.85, 3.2, ?, 'bike', 'xong', 15000, ?)`, [donA, TEN_A, A.sdt, DIA_CHI_A, GHI_CHU_GIAO, t]);
    await db.run(`INSERT INTO pos_giao_bao_phi (ma, dia_chi, lat, lng, km, loai_xe, phi, het_han, tao_luc, order_id, khach_id)
      VALUES ('BP1', ?, 21.03, 105.85, 3.2, 'bike', 15000, ?, ?, ?, ?)`, [DIA_CHI_A, t, t, donA, A.id]);
    await db.run("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, phien_id, hien, tao_luc) VALUES ('mq1', '', '', ?, ?, ?)",
      [phien, JSON.stringify({ ten_khach_goc: TEN_A }), t]);
    await db.run("INSERT INTO pos_payos_su_kien (khoa, so_tien, ket_qua, du_lieu, luc) VALUES ('ev1', 45000, 'ok', ?, ?)", [JSON.stringify({ description: 'TQD ' + A.sdt }), t]);
    // điểm: +30 còn hạn 30 ngày, +20 đã hết hạn, −5 đổi quà (không hạn) → còn 25
    await db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, expires_at, reason, created_by, created_at) VALUES
      (?, 'earn', 30, ?, ?, 'thu', ?), (?, 'earn', 20, ?, 'cũ', 'thu', ?), (?, 'redeem', -5, NULL, 'đổi', 'thu', ?)`,
    [A.sdt, await luc(30 * 86400), 'điểm ' + A.sdt, t, A.sdt, await luc(-86400), t, A.sdt, t]);
    // voucher chưa dùng + đã dùng
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active, notes, created_at, chinh_chu)
      VALUES ('XTKV1', 'fixed', 10000, 1, 0, 1, ?, ?, 1), ('XTKV2', 'fixed', 5000, 1, 1, 1, NULL, ?, 1)`, ['phát cho ' + A.sdt, t, t]);
    await db.run(`INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at, nguon) VALUES ('XTKV1', ?, 'available', ?, ?, 'tay'),
      ('XTKV2', ?, 'used', ?, ?, 'tay')`, [A.sdt, t, await luc(30 * 86400), A.sdt, t, await luc(30 * 86400)]);
    // thẻ hạng cấp không thời hạn
    await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, purchased_at, expires_at, created_by, loai, so_thang)
      VALUES (?, ?, ?, 0, ?, '9999-12-31T23:59:59', 'thu', 'cap', NULL)`, [A.sdt, hang.id, hang.name, t]);
    // sổ khác mang SĐT / tên
    await db.run(`INSERT INTO pos_registrations (phone, name, notes, relationship, requested_product, status, created_by, created_at)
      VALUES (?, ?, ?, 'ban', 'Trà', 'exported', 'thu', ?)`, [A.sdt, TEN_A, 'ở ' + DIA_CHI_A, t]);
    await db.run("INSERT INTO pos_signup_codes (code, order_id, order_customer_phone, claimed_phone, diem_nhan_phone) VALUES ('SGX1', ?, ?, ?, ?)", [donA, A.sdt, A.sdt, A.sdt]);
    await db.run(`INSERT INTO pos_damage_logs (order_id, order_code, customer_phone, customer_name, product_code, quantity, reason, reason_note, action, created_at)
      VALUES (?, 'XTK-D1', ?, ?, 'M1', 1, 'vo', ?, 'none', ?)`, [donA, A.sdt, TEN_A, 'khách ' + A.sdt, t]);
    await db.run(`INSERT INTO pos_refund_requests (order_id, customer_phone, order_total, refund_amount, status, requested_at, reason)
      VALUES (?, ?, 45000, 0, 'rejected', ?, ?)`, [donA, A.sdt, t, 'gọi ' + A.sdt]);
    const km = Number((await db.run("INSERT INTO pos_promotions (code, name, type, applicable_customers, is_active) VALUES ('KMX', 'KM thử', 'percent', ?, 1)",
      [JSON.stringify([A.sdt])])).lastInsertRowid);
    await db.run('INSERT INTO pos_promotion_usage (promotion_id, order_id, customer_phone, discount_amount, created_at) VALUES (?, ?, ?, 0, ?)', [km, donA, A.sdt, t]);
    await db.run("INSERT INTO pos_sync_logs (type, details, status, created_by, created_at) VALUES ('thu', ?, 'success', 'thu', ?)", [JSON.stringify({ phone: A.sdt }), t]);
    await db.run("INSERT INTO pos_ngay_sinh_sua (phone, cu, moi, ly_do, boi, luc) VALUES (?, NULL, ?, 'nhập', 'thu', ?)", [A.sdt, NGAY_SINH_A, t]);
    await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, ly_do, nguoi, luc) VALUES (?, 'dat', ?, 'thu', ?)", [A.sdt, 'khách ' + A.sdt, t]);
    // bản chép của bước nâng cấp (themCot chép bảng có dòng sang _sao_luu_<NNN>_<bảng> — production có 004 khách, 030 giao chuyến, 039 báo phí…):
    // chép MỌI bảng đang có (không chọn tay — soát vòng 1 lỗi 1), y khuôn themCot
    for (const { name } of await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_%' ESCAPE '\\' AND name NOT LIKE 'sqlite%'")) {
      await db.run(`CREATE TABLE IF NOT EXISTS "_sao_luu_098_${name}" AS SELECT * FROM "${name}"`);
    }
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N] bước nâng cấp: bảng nhật ký xoá + công tắc mặc định BẬT');
  await chay('N', async () => {
    const cot = (await db.query('PRAGMA table_info(pos_xoa_tai_khoan)')).map((c) => c.name);
    const buoc = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^\d{3}_xoa_tai_khoan\.js$/.test(f));
    k('N1 có bảng pos_xoa_tai_khoan (bước *_xoa_tai_khoan.js đã ghi pos_nang_cap), KHÔNG cột SĐT / tên', buoc.length === 1 && cot.includes('khach_id')
      && !cot.some((c) => /phone|sdt|ten|name/.test(c)) && !!(await db.queryOne('SELECT 1 FROM pos_nang_cap WHERE so = ?', [Number((buoc[0] || '0').slice(0, 3))])),
    `${buoc.join(',')} · ${cot.join(',')}`);
    const ct = await db.queryOne("SELECT value FROM pos_settings WHERE key = 'kh_cho_xoa_tai_khoan'");
    k("N2 công tắc kh_cho_xoa_tai_khoan = '1' sau nâng cấp", ct?.value === '1', JSON.stringify(ct));
  });

  await chay('gieo', gieoA);
  let anhTruoc = [], dkTruoc = [];   // ảnh pos_customers / pos_registrations NGAY TRƯỚC khi xoá A — "file sao lưu cũ" của B5

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] GET /toi/truoc-khi-xoa — số lấy bằng đúng hàm của /toi, /diem, /voucher');
  await chay('A1', async () => {
    const [x, toi, diem, vc] = await Promise.all([truoc(A), goi('GET', '/kh/toi', undefined, { tk: A.tk }), goi('GET', '/kh/diem', undefined, { tk: A.tk }),
      goi('GET', '/kh/voucher', undefined, { tk: A.tk })]);
    const j = x.j;
    k('X1a 200, đủ 9 trường hợp đồng (so_du_vi, qua_chao_mung, diem, voucher_chua_dung, the, goi_tra_truoc_con, don_dang_lam, chan, qua_hien_vat_cho_nhan — XOA-TB-1)', la(x, 200)
      && JSON.stringify(Object.keys(j).filter((f) => f !== 'success').sort()) === JSON.stringify(['chan', 'diem', 'don_dang_lam', 'goi_tra_truoc_con', 'qua_chao_mung',
        'qua_hien_vat_cho_nhan', 'so_du_vi', 'the', 'voucher_chua_dung']), moTa(x) + ' ' + JSON.stringify(j).slice(0, 200));
    k('X1b so_du_vi = /toi.so_du_vi = 60.000 (gồm thưởng nạp)', j.so_du_vi === toi.j.khach?.so_du_vi && j.so_du_vi === 60000, `${j.so_du_vi} / ${toi.j.khach?.so_du_vi}`);
    k('X1c diem = /diem.points = 25 (điểm hết hạn không tính)', j.diem === diem.j.points && j.diem === 25, `${j.diem} / ${diem.j.points}`);
    k('X1d voucher_chua_dung = số voucher /voucher (≥ 1)', j.voucher_chua_dung === (vc.j.data || []).length && j.voucher_chua_dung >= 1, `${j.voucher_chua_dung} / ${(vc.j.data || []).length}`);
    k('X1e the = { hang_ten, het_han } khớp /toi.hang (không thời hạn → null)', j.the && j.the.hang_ten === toi.j.khach?.hang?.ten && j.the.het_han === null
      && JSON.stringify(Object.keys(j.the).sort()) === '["hang_ten","het_han"]', JSON.stringify(j.the));
    k('X1f goi_tra_truoc_con = [{ ten: "Gói Xoá Thử", con_lai: 7 }]', JSON.stringify(j.goi_tra_truoc_con) === JSON.stringify([{ ten: 'Gói Xoá Thử', con_lai: 7 }]),
      JSON.stringify(j.goi_tra_truoc_con));
    k('X1g qua_chao_mung null · don_dang_lam 0 · chan null (không còn việc, không gia đình)', j.qua_chao_mung === null && j.don_dang_lam === 0 && j.chan === null,
      JSON.stringify({ q: j.qua_chao_mung, d: j.don_dang_lam, c: j.chan }));
    const kt = await bamCSDL();
    await truoc(A);
    k('X1h xem trước KHÔNG ghi gì (băm toàn CSDL trước = sau)', kt === await bamCSDL());
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A2] POST /toi/xoa-tai-khoan — XOA, xác thực lại, giới hạn lượt');
  await chay('A2', async () => {
    const kt = await bamCSDL();
    for (const [nhan, than] of [['thiếu xac_nhan', { mat_khau: A.mk }], ['xac_nhan "xoa" (chữ thường)', { xac_nhan: 'xoa', mat_khau: A.mk }],
      ['xac_nhan true', { xac_nhan: true, mat_khau: A.mk }], ['thân rỗng', undefined]]) {
      const r = await xoa(A, than);
      k(`X2 ${nhan} → 400 XAC_NHAN_SAI`, la(r, 400, 'XAC_NHAN_SAI'), moTa(r));
    }
    k('X2b các lần sai XOA không ghi gì, không tốn lượt mật khẩu', kt === await bamCSDL());
    // có mật khẩu: sai → MAT_KHAU_SAI + đếm (bảng lượt thử của đăng nhập), lần 6 → 429
    const B = await khachMK('Khách Đếm Lượt', 'matkhau-cua-B1');
    const dem = async (sdt) => Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE loai = 'mat_khau_sai' AND sdt = ?", [sdt])).n);
    const ip = ipMoi();
    const r1 = await xoa(B, { xac_nhan: 'XOA', mat_khau: 'matkhau-sai-1' }, ip);
    k('X3a có mật khẩu, gửi sai → 400 MAT_KHAU_SAI, đếm 1 lượt sai (SĐT)', la(r1, 400, 'MAT_KHAU_SAI') && await dem(B.sdt) === 1, `${moTa(r1)} · đếm ${await dem(B.sdt)}`);
    const r0 = await xoa(B, { xac_nhan: 'XOA', ma: '123456' }, ip);
    k('X3b có mật khẩu mà chỉ gửi mã → 400 MAT_KHAU_SAI (bắt buộc mật khẩu), đếm 2', la(r0, 400, 'MAT_KHAU_SAI') && await dem(B.sdt) === 2, `${moTa(r0)} · đếm ${await dem(B.sdt)}`);
    for (let i = 0; i < 3; i++) await xoa(B, { xac_nhan: 'XOA', mat_khau: 'matkhau-sai-x' + i }, ipMoi());
    const r6 = await xoa(B, { xac_nhan: 'XOA', mat_khau: B.mk }, ipMoi());
    k('X3c sau 5 lần sai, lần 6 (dù đúng) → 429 QUA_NHIEU_LAN, khách còn nguyên', la(r6, 429, 'QUA_NHIEU_LAN') && (await khachId(B.id)).phone === B.sdt, moTa(r6));
    // trần theo IP (như đăng nhập): 20 lần sai từ một IP (nhiều SĐT) → lần sau từ IP đó 429 dù SĐT khác
    const C2 = await khachMK('Khách IP', 'matkhau-cua-C2');
    const ipChung = ipMoi();
    for (let i = 0; i < 20; i++) await db.run("INSERT INTO pos_kh_lan_thu (loai, sdt, ip, tao_luc) VALUES ('mat_khau_sai', ?, ?, ?)", ['0900000' + String(i).padStart(3, '0'), ipChung, now()]);
    const ri = await xoa(C2, { xac_nhan: 'XOA', mat_khau: C2.mk }, ipChung);
    k('X3d 20 lần sai cùng IP → xoá từ IP đó 429 QUA_NHIEU_LAN (trần IP của đăng nhập)', la(ri, 429, 'QUA_NHIEU_LAN') && (await khachId(C2.id)).phone === C2.sdt, moTa(ri));
    // không mật khẩu: mã
    const D = await dangKy('Khách Chỉ Mã');
    const m0 = await xoa(D, { xac_nhan: 'XOA', ma: '000000' });
    k('X4a không mật khẩu, chưa xin mã → 400 MA_HET_HAN', la(m0, 400, 'MA_HET_HAN'), moTa(m0));
    await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: D.sdt });
    const ma = guiMa.layMaGiaCuoi()?.ma;
    const sai = ma === '111111' ? '222222' : '111111';
    const m1 = await xoa(D, { xac_nhan: 'XOA', ma: sai });
    const lan = Number((await db.queryOne("SELECT so_lan_thu FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon = 'gui' ORDER BY id DESC LIMIT 1", [D.sdt])).so_lan_thu);
    k('X4b mã sai → 400 MA_SAI, mã đã tốn 1 lượt thử', la(m1, 400, 'MA_SAI') && lan === 1, `${moTa(m1)} · lượt ${lan}`);
    k('X4c sai mã không đổi gì của khách', (await khachId(D.id)).phone === D.sdt);
    // quá lượt sai theo SĐT (mã App): 10 lần sai trong giờ → 429 (bảng mã đăng nhập dựng sẵn 9 lượt sai cách 2 phút, không vướng 60 giây xin lại)
    const E = await dangKy('Khách Quá Lượt Mã');
    await db.run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, ip, tao_luc, het_han, so_lan_thu) VALUES (?, 'x', 'gui', '1.1.1.1', ?, ?, 5), (?, 'y', 'gui', '1.1.1.1', ?, ?, 5)`,
      [E.sdt, await luc(-200), await luc(-100), E.sdt, await luc(-150), await luc(-90)]);
    await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: E.sdt });
    const mq = await xoa(E, { xac_nhan: 'XOA', ma: guiMa.layMaGiaCuoi()?.ma });
    k('X4d 10 lượt sai mã App trong giờ → 429 QUA_NHIEU_LAN (cùng hàm xác minh của đăng nhập), khách còn', la(mq, 429, 'QUA_NHIEU_LAN') && (await khachId(E.id)).phone === E.sdt, moTa(mq));
    // mã đúng → xoá được (khách không mật khẩu)
    const m2 = await xoa(D, { xac_nhan: 'XOA', ma });
    k('X5a khách không mật khẩu + mã đúng → 200 { da_xoa: true }', la(m2, 200) && m2.j.da_xoa === true, moTa(m2));
    k('X5b khách đó thành XOA-<id>', (await khachId(D.id)).phone === 'XOA-' + D.id, (await khachId(D.id)).phone);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A3] công tắc — chỉ chủ quán; tắt → hai cửa 404');
  await chay('A3', async () => {
    const F = await khachMK('Khách Công Tắc', 'matkhau-cua-F1');
    // quản lý ĐƯỢC tick quyền sửa cài đặt (cửa chung cho qua) — 403 phải đến từ khoá riêng của công tắc, không từ thiếu quyền
    await db.run("DELETE FROM pos_permissions WHERE role = 'manager' AND permission = 'manage_settings'");
    await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
    const p0 = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '3' } }, { tk: ql.tk });
    k('X7a0 (K5) quản lý có quyền cài đặt vẫn sửa được khoá thường (200)', p0.status === 200, moTa(p0));
    const p1 =await goi('PUT', '/pos/settings', { settings: { kh_cho_xoa_tai_khoan: '0' } }, { tk: ql.tk });
    const p2 = await goi('PUT', '/pos/settings', { settings: { kh_cho_xoa_tai_khoan: '0' } }, { tk: nv.tk });
    k('X7a quản lý / nhân viên đổi công tắc (PUT /api/pos/settings) → 403', p1.status === 403 && p2.status === 403, `${moTa(p1)} · ${moTa(p2)}`);
    const p3 = await goi('PUT', '/pos/settings', { settings: { kh_cho_xoa_tai_khoan: '2' } }, { tk: chu.tk });
    k("X7b chủ quán gửi giá trị lạ '2' → 400, không ghi", p3.status === 400 && (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'kh_cho_xoa_tai_khoan'")).value === '1', moTa(p3));
    const p4 = await goi('PUT', '/pos/settings', { settings: { kh_cho_xoa_tai_khoan: '0' } }, { tk: chu.tk });
    k('X7c chủ quán tắt → 200', p4.status === 200, moTa(p4));
    const kt = await bamCSDL();
    const [g, p] = [await truoc(F), await xoa(F, { xac_nhan: 'XOA', mat_khau: F.mk })];
    k('X6a tắt → GET truoc-khi-xoa 404 KHONG_TIM_THAY', la(g, 404, 'KHONG_TIM_THAY'), moTa(g));
    k('X6b tắt → POST xoa-tai-khoan 404 KHONG_TIM_THAY, không ghi gì', la(p, 404, 'KHONG_TIM_THAY') && kt === await bamCSDL(), moTa(p));
    await goi('PUT', '/pos/settings', { settings: { kh_cho_xoa_tai_khoan: '1' } }, { tk: chu.tk });
    const g2 = await truoc(F);
    k('X6c bật lại → 200', la(g2, 200), moTa(g2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1] chặn: còn việc đang làm / ví gia đình → 409, không đổi gì');
  await chay('B1', async () => {
    const G = await khachMK('Khách Còn Đơn', 'matkhau-cua-G1');
    const t = now();
    const thu409 = async (nhan, ma, kh = G) => {
      const kt = await bamCSDL();
      const r = await xoa(kh, { xac_nhan: 'XOA', mat_khau: kh.mk });
      const x = await truoc(kh);
      k(`${nhan} → 409 ${ma}, xem trước chan = ${ma}, băm toàn CSDL không đổi`, la(r, 409, ma) && x.j.chan === ma && kt === await bamCSDL(), `${moTa(r)} · chan ${x.j.chan}`);
    };
    // phiên thanh toán đang chờ (quầy / App)
    const ph = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, giu_vi_me, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc)
      VALUES ('{}', 10000, ?, 0, 0, 10000, 'qr', 'cho', ?, 'thu', ?)`, [G.sdt, await luc(600), t])).lastInsertRowid);
    await thu409('X8a phiên thanh toán đang chờ', 'CON_DON_DANG_LAM');
    const x8 = await truoc(G);
    k('X8a2 xem trước don_dang_lam = 1', x8.j.don_dang_lam === 1, String(x8.j.don_dang_lam));
    await db.run("UPDATE pos_phien_thanh_toan SET het_han = ? WHERE id = ?", [await luc(-60), ph]);   // hết hạn = tự nhả → không chặn
    // đơn App đã trả, quầy chưa xong
    const o = Number((await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, transfer_amount, status, payment_status, created_by, created_at)
      VALUES ('XTK-G2', ?, 'G', 20000, 20000, 'transfer', 20000, 'completed', 'paid', 'app_kh', ?)`, [G.sdt, t])).lastInsertRowid);
    const ph2 = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, giu_vi_me, con_lai, cach, trang_thai, het_han, order_id, nguoi_tao, tao_luc)
      VALUES ('{}', 20000, ?, 0, 0, 0, 'qr', 'da_thu', ?, ?, 'app_kh', ?)`, [G.sdt, await luc(-60), o, t])).lastInsertRowid);
    await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tien_trinh_quay, tao_luc) VALUES ('APPG1', ?, 'kg', 'bg', '{"dong":[]}', ?, 1, 'dang_lam', ?)`,
      [G.sdt, ph2, t]);
    await thu409('X8b đơn App đã trả, quầy đang làm', 'CON_DON_DANG_LAM');
    await db.run("UPDATE pos_don_app SET tien_trinh_quay = 'xong' WHERE ma = 'APPG1'");
    // chuyến giao chưa kết thúc
    await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, phi_khach, tao_luc) VALUES (?, 'G', ?, 'dc', 'bike', 'dang_giao', 15000, ?)`,
      [o, G.sdt, t]);
    await thu409('X8c chuyến giao đang giao', 'CON_DON_DANG_LAM');
    await db.run("UPDATE pos_giao_chuyen SET trang_thai = 'xong' WHERE order_id = ?", [o]);
    // yêu cầu hoàn đang chờ (chủ quán Q7)
    await db.run("INSERT INTO pos_refund_requests (order_id, customer_phone, order_total, refund_amount, status, requested_at) VALUES (?, ?, 20000, 20000, 'pending', ?)", [o, G.sdt, t]);
    await thu409('X27 yêu cầu hoàn đang chờ duyệt', 'CON_DON_DANG_LAM');
    await db.run("UPDATE pos_refund_requests SET status = 'approved' WHERE customer_phone = ?", [G.sdt]);
    // chặn nằm TRONG câu ghi (không chỉ ở bước đọc trước): gọi thẳng hàm xoá khi phiên chờ vừa mở
    const xoaTK = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
    await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, giu_vi_me, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc)
      VALUES ('{}', 5000, ?, 0, 0, 5000, 'tien_mat', 'cho', ?, 'thu', ?)`, [G.sdt, await luc(600), t]);
    const kt = await bamCSDL();
    const kq = await xoaTK.xoaTaiKhoan(await khachId(G.id));
    k('X8d hàm xoá (bỏ qua bước đọc trước) gặp phiên vừa mở → { loi: CON_DON_DANG_LAM }, không ghi gì', kq?.loi === 'CON_DON_DANG_LAM' && kt === await bamCSDL(), JSON.stringify(kq));
    await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE phone = ? AND trang_thai = 'cho'", [G.sdt]);
    // K5: phiên App đã thu mà KHÔNG có đơn thật (quầy không thấy, không bấm Xong được — donApp.js dsQuay JOIN đơn) → không chặn mãi
    const ph3 = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, giu_vi_me, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc)
      VALUES ('{}', 1000, ?, 0, 0, 0, 'qr', 'da_thu', ?, 'app_kh', ?)`, [G.sdt, await luc(-60), t])).lastInsertRowid);
    await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tien_trinh_quay, tao_luc) VALUES ('APPG2', ?, 'kg2', 'bg2', '{"dong":[]}', ?, 0, '', ?)`,
      [G.sdt, ph3, t]);
    const x8b2 = await truoc(G);
    k('X8b2 (K5) phiên App đã thu nhưng KHÔNG có đơn thật (quầy không thấy) → không chặn (chan null, don_dang_lam 0)', x8b2.j.chan === null && x8b2.j.don_dang_lam === 0,
      JSON.stringify({ c: x8b2.j.chan, d: x8b2.j.don_dang_lam }));
    // K5: đơn App đã xong + chuyến đã xong + hoàn đã duyệt + phiên đã huỷ / hết hạn → xoá ĐƯỢC
    const ok = await xoa(G, { xac_nhan: 'XOA', mat_khau: G.mk });
    k('X8e (K5) mọi việc đã xong → xoá được 200', la(ok, 200) && ok.j.da_xoa === true, moTa(ok));
    // ví gia đình hai chiều
    const ME = await khachMK('Mẹ Gia Đình', 'matkhau-cua-ME1');
    const CON = await khachMK('Con Gia Đình', 'matkhau-cua-CON1');
    await db.run("UPDATE pos_customers SET parent_phone = ?, relationship = 'con' WHERE id = ?", [ME.sdt, CON.id]);
    await thu409('X9 chủ ví gia đình (có khách khác trỏ parent_phone về mình)', 'TK_GIA_DINH', ME);
    await thu409('X10 đang dùng ví người khác (parent_phone khác rỗng)', 'TK_GIA_DINH', CON);
    const kq2 = await xoaTK.xoaTaiKhoan(await khachId(ME.id));
    k('X10b hàm xoá thẳng trên chủ ví gia đình → { loi: TK_GIA_DINH }', kq2?.loi === 'TK_GIA_DINH', JSON.stringify(kq2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2/B3] xoá khách A — ẩn danh MỌI bảng (quét toàn CSDL), bỏ ví / điểm / voucher / gói / thẻ bằng dòng sổ');
  const KHAC = await khachMK('Khách Khác Không Đụng', 'matkhau-cua-KH1');   // D2: khách khác
  await trongGiaoDich((tx) => ghiVi(tx, { phone: KHAC.sdt, ten: 'Khách Khác Không Đụng', loai: 'topup', soTien: 20000, cachTra: 'cash', nguoi: 'thu', cot: 'total_topup', soCot: 20000 }));
  let soTruoc, dsTruoc, tkCuA, ssTruoc, dsThangTruoc, hdTruoc;
  await chay('B2', async () => {
    const homNay = getToday();
    soTruoc = await tongSo();
    dsTruoc = (await goi('GET', `/pos/reports/doi-soat?kieu=ngay&ngay=${homNay}`, undefined, { tk: chu.tk })).j;
    dsThangTruoc = (await goi('GET', `/pos/reports/doi-soat?kieu=thang&ngay=${homNay}`, undefined, { tk: chu.tk })).j;
    ssTruoc = (await goi('GET', `/pos/reports/so-sach?tu=${homNay}`, undefined, { tk: chu.tk })).j;
    hdTruoc = (await goi('GET', `/pos/orders/${donA}`, undefined, { tk: chu.tk })).j;
    const khacTruoc = JSON.stringify([await khachId(KHAC.id), await db.queryOne('SELECT * FROM pos_wallets WHERE phone = ?', [KHAC.sdt])]);
    tkCuA = A.tk;
    anhTruoc = await db.query('SELECT * FROM pos_customers');
    dkTruoc = await db.query('SELECT * FROM pos_registrations');
    // X20: thân gửi SĐT / id của khách khác — bị bỏ qua, chỉ xoá đúng khách của token
    const r = await xoa(A, { xac_nhan: 'XOA', mat_khau: A.mk, sdt: KHAC.sdt, phone: KHAC.sdt, id: KHAC.id, khach_id: KHAC.id });
    k('X5c khách A có mật khẩu + mật khẩu đúng → 200 { da_xoa: true }', la(r, 200) && r.j.da_xoa === true, moTa(r));
    const kA = await khachId(A.id);
    k('X20 thân mang SĐT / id khách khác: chỉ A bị xoá, khách khác nguyên vẹn (hàng khách + ví)', kA.phone === 'XOA-' + A.id
      && khacTruoc === JSON.stringify([await khachId(KHAC.id), await db.queryOne('SELECT * FROM pos_wallets WHERE phone = ?', [KHAC.sdt])]));
    k('X11a pos_customers: phone XOA-<id>, tên "Khách đã xoá #<id>", địa chỉ / ngày sinh / email / ghi chú / mật khẩu / PIN / QR trống', kA.name === `Khách đã xoá #${A.id}`
      && ['address', 'ngay_sinh', 'email', 'notes', 'mat_khau_bam', 'pin_code', 'qr_code', 'xung_ho', 'password'].every((c) => kA[c] == null), JSON.stringify(kA).slice(0, 300));
    // quét TOÀN CSDL: SĐT, tên, địa chỉ, ngày sinh, email, ghi chú giao, mã QR cũ
    const con = await quet([A.sdt, TEN_A, 'Xoáthử', NGAY_SINH_A, EMAIL_A, qrA].filter(Boolean));
    k('X11b quét MỌI bảng / cột (cả _sao_luu_*): không còn SĐT, tên, địa chỉ, ngày sinh, email, ghi chú giao, mã QR cũ của A', con.length === 0, con.slice(0, 8).join(' | '));
    const qr = await goi('GET', `/pos/customers/qr/${encodeURIComponent(qrA || 'x')}`, undefined, { tk: nv.tk });
    k('X11c quét mã thành viên cũ ở quầy → không ra khách (404)', qr.status === 404, moTa(qr));
    const ch = await db.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [donA]);
    k('X11d chuyến giao: người nhận / SĐT / địa chỉ / toạ độ / ghi chú trống; phí, km, trạng thái GIỮ', ch.ten_nhan === '' && ch.sdt_nhan === '' && ch.dia_chi === ''
      && ch.lat == null && ch.ghi_chu == null && ch.phi_khach === 15000 && Number(ch.km) === 3.2 && ch.trang_thai === 'xong', JSON.stringify(ch).slice(0, 200));
    const me = await db.queryOne("SELECT customer_phone, customer_name, parent_phone FROM pos_orders WHERE code = 'XTK-ME1'");
    k('X11f đơn người khác mà A là ví mẹ: tên + SĐT người mua GIỮ, chỉ ví mẹ đổi sang K', me.customer_name === 'Bé Hai Riêng' && me.customer_phone === '0900111222'
      && me.parent_phone === 'XOA-' + A.id, JSON.stringify(me));
    const het = await db.queryOne('SELECT status, notes FROM pos_customer_packages WHERE total_qty = 5');
    k("X13g gói đã lấy hết (5/5, còn 'active' — dữ liệu cũ) KHÔNG bị kết thúc", het.status === 'active' && !het.notes, JSON.stringify(het));
    const ma = await db.queryOne('SELECT COUNT(*) AS n FROM pos_kh_ma_dang_nhap WHERE sdt = ?', [A.sdt]);
    k('X11e mã đăng nhập + lượt thử của SĐT cũ đã xoá', Number(ma.n) === 0);
    // B2 / K5 — tổng tiền / điểm / ngày giờ / mã đơn trước = sau (không tính dòng mới)
    const soSau = await tongSo();
    k('X12 sổ ví (Σ, số dòng), điểm (Σ), đơn (Σ total, số đơn, mã@giờ@tiền mặt), giao (phí, km, trạng thái), thẻ (giá) trước = sau', JSON.stringify(soTruoc) === JSON.stringify(soSau),
      `${JSON.stringify(soTruoc).slice(0, 150)} ≠ ${JSON.stringify(soSau).slice(0, 150)}`);
    // B3 — tiền
    const K = 'XOA-' + A.id;
    const dongXoa = await db.query("SELECT * FROM pos_balance_transactions WHERE type = 'xoa_tai_khoan'");
    const w = await db.queryOne('SELECT * FROM pos_wallets WHERE phone = ?', [K]);
    k('X13a đúng MỘT dòng sổ ví xoa_tai_khoan = −60.000 (thưởng −10.000), của K, ghi chú "khách tự xoá tài khoản"', dongXoa.length === 1 && dongXoa[0].amount === -60000
      && dongXoa[0].thuong === -10000 && dongXoa[0].customer_phone === K && dongXoa[0].notes === 'khách tự xoá tài khoản' && dongXoa[0].balance_after === 0, JSON.stringify(dongXoa).slice(0, 250));
    k('X13b ví K: số dư 0, thưởng 0', w && w.balance === 0 && w.thuong === 0, JSON.stringify(w));
    const diem = async (luc2) => Number((await db.queryOne('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ? AND (expires_at IS NULL OR expires_at > ?)', [K, luc2])).n);
    k('X13c điểm còn hạn của K = 0 hôm nay VÀ = 0 khi mọi hạn đã qua (không âm)', await diem(now()) === 0 && await diem(XA) === 0, `${await diem(now())} / ${await diem(XA)}`);
    const vc = await db.query('SELECT code, status FROM pos_voucher_grants WHERE customer_phone = ? ORDER BY code', [K]);
    k("X13d voucher chưa dùng → 'huy'; voucher đã dùng giữ 'used'", JSON.stringify(vc) === JSON.stringify([{ code: 'XTKV1', status: 'huy' }, { code: 'XTKV2', status: 'used' }]), JSON.stringify(vc));
    const cp = await db.queryOne('SELECT * FROM pos_customer_packages WHERE order_id = ?', [donGoi]);
    const hoanGoi = await db.queryOne("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund'", [donGoi]);
    k("X13e gói còn 7 lượt → 'cancelled', ghi chú có lý do, KHÔNG dòng hoàn nào", cp.status === 'cancelled' && /khách tự xoá tài khoản/.test(cp.notes) && Number(hoanGoi.n) === 0,
      `${cp.status} · ${cp.notes?.slice(-80)}`);
    const { getMembershipStatus } = require(path.join(MAY_CHU, 'utils', 'membershipStatus.js'));
    const m = await getMembershipStatus(db.query, db.queryOne, getNow, K);
    k('X13f thẻ hạng không thời hạn → thu hồi (không còn hạng)', m.status === 'none', JSON.stringify(m));
    // B5 — nhật ký
    const nk = await db.query('SELECT * FROM pos_xoa_tai_khoan WHERE khach_id = ?', [A.id]);
    k('X15 nhật ký xoá đúng 1 dòng: số dư 60.000, điểm 25, 1 voucher, 1 gói (giá trị còn lại 70.000), 1 thẻ', nk.length === 1 && nk[0].so_du_bo === 60000 && nk[0].diem_bo === 25
      && nk[0].so_voucher === 1 && nk[0].so_goi === 1 && nk[0].gia_tri_goi === 70000 && nk[0].so_the === 1, JSON.stringify(nk));
    // D1 — token cũ
    const t1 = await goi('GET', '/kh/toi', undefined, { tk: tkCuA });
    k('X19 token cũ của A → 401 KH_TOKEN_SAI', la(t1, 401, 'KH_TOKEN_SAI'), moTa(t1));
    const dn = await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: A.sdt, mat_khau: A.mk }, { ip: ipMoi() });
    k('X19b đăng nhập lại bằng mật khẩu cũ → 400 MAT_KHAU_SAI (không còn tài khoản)', la(dn, 400, 'MAT_KHAU_SAI'), moTa(dn));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B4] Đối soát — dòng "Số dư khách bỏ", Thực thu không đổi, không thêm dòng đỏ / CẦN XEM');
  await chay('B4', async () => {
    const homNay = getToday();
    const ds = (await goi('GET', `/pos/reports/doi-soat?kieu=ngay&ngay=${homNay}`, undefined, { tk: chu.tk })).j;
    const dsT = (await goi('GET', `/pos/reports/doi-soat?kieu=thang&ngay=${homNay}`, undefined, { tk: chu.tk })).j;
    const ss = (await goi('GET', `/pos/reports/so-sach?tu=${homNay}`, undefined, { tk: chu.tk })).j;
    const x = ds.tien?.xoa_tk;
    k('X14a ngày: tien.xoa_tk.so_du_bo = 60.000 = Σ dòng xoa_tai_khoan của ngày (A 60.000; D, G số dư 0 → không dòng)', x?.so_du_bo === 60000, JSON.stringify(x));
    k('X14b ngày: so_khach 3 (D, G, A), diem_bo 25, so_goi 1, gia_tri_goi 70.000', x?.so_khach === 3 && x.diem_bo === 25 && x.so_goi === 1 && x.gia_tri_goi === 70000, JSON.stringify(x));
    k('X14c tháng: cùng dòng (60.000, 3 khách)', dsT.tien?.xoa_tk?.so_du_bo === 60000 && dsT.tien.xoa_tk.so_khach === 3, JSON.stringify(dsT.tien?.xoa_tk));
    k('X14d tiền mặt / chuyển khoản / ví nạp / điểm cộng-trừ của Đối soát trước = sau', JSON.stringify([ds.tien?.tien_mat, ds.tien?.chuyen_khoan, ds.tien?.vi, ds.tien?.diem])
      === JSON.stringify([dsTruoc.tien?.tien_mat, dsTruoc.tien?.chuyen_khoan, dsTruoc.tien?.vi, dsTruoc.tien?.diem]),
    JSON.stringify([ds.tien?.diem, dsTruoc.tien?.diem]));
    k('X14e Thực thu (so-sach tien_vao) + bán hàng trước = sau; giữ hộ giảm đúng 60.000', JSON.stringify([ss.tien_vao, ss.ban_hang]) === JSON.stringify([ssTruoc.tien_vao, ssTruoc.ban_hang])
      && ss.giu_ho?.tong === ssTruoc.giu_ho?.tong - 60000, JSON.stringify([ss.tien_vao, ss.giu_ho, ssTruoc.giu_ho]));
    const dem = (j) => `${j.so_luong?.do}/${j.so_luong?.can_xem}/${j.ket_qua}`;
    k('X14f số dòng ĐỎ / CẦN XEM của Đối soát ngày + tháng trước = sau (I4 sổ = số dư, I5 loại ví, I8 loại điểm không báo lạ)', dem(ds) === dem(dsTruoc) && dem(dsT) === dem(dsThangTruoc),
      `${dem(dsTruoc)} → ${dem(ds)} · ${dem(dsThangTruoc)} → ${dem(dsT)} · ${[...(ds.do || []), ...(ds.can_xem || [])].map((d) => d.mo_ta).filter((m) => /XOA-|lạ/.test(m)).slice(0, 3).join(' | ')}`);
    // Đối soát ngày CŨ không đổi số (K5): hôm qua
    const homQua = (await db.queryOne("SELECT date(?, '-1 day') AS d", [homNay])).d;
    const cu = (await goi('GET', `/pos/reports/doi-soat?kieu=ngay&ngay=${homQua}`, undefined, { tk: chu.tk })).j;
    k('X14g Đối soát ngày cũ (hôm qua): xoa_tk toàn 0', cu.tien?.xoa_tk?.so_du_bo === 0 && cu.tien.xoa_tk.so_khach === 0, JSON.stringify(cu.tien?.xoa_tk));
    // D2 — đơn cũ vẫn mở được ở quầy, tên ẩn danh
    const hd = (await goi('GET', `/pos/orders/${donA}`, undefined, { tk: chu.tk }));
    const o = hd.j.data || hd.j.order || hd.j;
    k('X24 đơn cũ của A mở được ở quầy (200), tên "Khách đã xoá #id", tổng không đổi', hd.status === 200 && o.customer_name === `Khách đã xoá #${A.id}` && o.total === 45000,
      `${hd.status} ${JSON.stringify(o).slice(0, 160)}`);
    const xl = await goi('GET', '/pos/backup/export-all', undefined, { tk: chu.tk });
    k('X24b xuất Excel toàn bộ vẫn chạy (200)', xl.status === 200, moTa(xl));
    const kh2 = await db.queryOne('SELECT * FROM pos_wallets WHERE phone = ?', [KHAC.sdt]);
    k('X24c khách khác: ví 20.000 nguyên', kh2?.balance === 20000, JSON.stringify(kh2));
    const vi0 = await goi('POST', '/pos/wallets/topup', { phone: 'XOA-' + A.id, amount: 5000 }, { tk: chu.tk });
    k('X26 nạp tay vào "XOA-<id>" ở quầy không chạm ví ẩn danh (ví K vẫn 0)', (await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', ['XOA-' + A.id])).balance === 0, moTa(vi0));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3b] điểm nhóm không hạn ÂM: sau xoá và sau mọi hạn → tổng 0');
  await chay('B3b', async () => {
    const P = await khachMK('Khách Điểm Âm', 'matkhau-cua-P1');
    const t = now();
    await db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, expires_at, reason, created_by, created_at) VALUES
      (?, 'earn', 80, ?, 'mua', 'thu', ?), (?, 'redeem', -50, NULL, 'đổi', 'thu', ?)`, [P.sdt, await luc(5 * 86400), t, P.sdt, t]);
    const r = await xoa(P, { xac_nhan: 'XOA', mat_khau: P.mk });
    const K = 'XOA-' + P.id;
    const tong = async (l) => Number((await db.queryOne('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ? AND (expires_at IS NULL OR expires_at > ?)', [K, l])).n);
    k('X28 điểm (+80 hạn 5 ngày, −50 không hạn): xoá 200; tổng còn hạn = 0 hôm nay và = 0 sau khi hạn qua', la(r, 200) && await tong(now()) === 0 && await tong(XA) === 0,
      `${moTa(r)} · ${await tong(now())} / ${await tong(XA)}`);
    const nk = await db.queryOne('SELECT diem_bo FROM pos_xoa_tai_khoan WHERE khach_id = ?', [P.id]);
    k('X28b nhật ký ghi điểm bỏ 30', nk?.diem_bo === 30, JSON.stringify(nk));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D1] hai lần bấm cùng lúc → MỘT lần xoá, MỘT dòng sổ');
  await chay('X21', async () => {
    const Q = await khachMK('Khách Bấm Đôi', 'matkhau-cua-Q1');
    await trongGiaoDich((tx) => ghiVi(tx, { phone: Q.sdt, ten: 'Q', loai: 'topup', soTien: 9000, cachTra: 'cash', nguoi: 'thu', cot: 'total_topup', soCot: 9000 }));
    const [r1, r2] = await Promise.all([xoa(Q, { xac_nhan: 'XOA', mat_khau: Q.mk }, ipMoi()), xoa(Q, { xac_nhan: 'XOA', mat_khau: Q.mk }, ipMoi())]);
    const kq = [r1, r2].map((r) => r.status).sort().join(',');
    const dong = await db.queryOne("SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS s FROM pos_balance_transactions WHERE type = 'xoa_tai_khoan' AND customer_phone = ?", ['XOA-' + Q.id]);
    const nk = await db.queryOne('SELECT COUNT(*) AS n FROM pos_xoa_tai_khoan WHERE khach_id = ?', [Q.id]);
    k('X21 hai POST song song: một 200, một 401; đúng 1 dòng sổ −9.000, 1 dòng nhật ký', kq === '200,401' && Number(dong.n) === 1 && Number(dong.s) === -9000 && Number(nk.n) === 1,
      `${kq} · ${JSON.stringify(dong)} · nk ${nk.n}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B5] khách đã xoá ở quầy (chỉ chủ quán) + khôi phục sao lưu cũ → ẩn danh lại');
  await chay('B5', async () => {
    const [a, b, c] = [await goi('GET', '/pos/v2/customers/da-xoa', undefined, { tk: chu.tk }), await goi('GET', '/pos/v2/customers/da-xoa', undefined, { tk: ql.tk }),
      await goi('GET', '/pos/v2/customers/da-xoa', undefined, { tk: nv.tk })];
    const ds = a.j.data || [];
    k('X25a chủ quán xem "Khách đã xoá" → 200, có A, không SĐT / tên', a.status === 200 && ds.some((x) => x.khach_id === A.id) && !JSON.stringify(ds).includes(A.sdt)
      && !JSON.stringify(ds).includes(TEN_A), moTa(a));
    k('X25b quản lý / nhân viên → 403', b.status === 403 && c.status === 403, `${moTa(b)} · ${moTa(c)}`);
    // file sao lưu CŨ (trước khi xoá): trang Khách hàng + Đăng ký mới
    const tep = (trang) => {
      const wb = XLSX.utils.book_new();
      for (const [ten, dong] of trang) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dong), ten);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ backup_date: getNow(), system: 'POS', version: '1.0', tables: '' }]), '_Metadata');
      return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    };
    const gui = (buf) => { const f = new FormData(); f.append('file', new Blob([buf]), 'cu.xlsx'); return goi('POST', '/pos/backup/restore', f, { tk: chu.tk }); };
    // sao lưu không xuất băm mật khẩu; file CŨ HƠN token đang giữ: dòng A mang số phiên 0 (trước khi đặt mật khẩu) — token cũ có pv 1
    const khachCu = anhTruoc.map(({ mat_khau_bam, ...x }) => (x.id === A.id ? { ...x, phien_so: 0 } : x));   // eslint-disable-line no-unused-vars
    k('X16 tiền đề: token cũ của A mang pv ≥ 1 (file cũ mang 0)', Number(jwt.decode(tkCuA)?.pv) >= 1, JSON.stringify(jwt.decode(tkCuA)));
    // X17b — trang nhật ký xoá không khôi phục bằng file (mất nhật ký = SĐT cũ không bao giờ được ẩn danh lại)
    const nkTruoc = JSON.stringify(await db.query('SELECT * FROM pos_xoa_tai_khoan ORDER BY id'));
    const r17b = await gui(tep([['Khách tự xoá tài khoản', [{ id: 999, khach_id: 999, luc: getNow(), so_du_bo: 0 }]]]));
    k('X17b file mang trang "Khách tự xoá tài khoản" → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, nhật ký nguyên', la(r17b, 400, 'KHOI_PHUC_TRANG_TIEN_BI_CHAN')
      && nkTruoc === JSON.stringify(await db.query('SELECT * FROM pos_xoa_tai_khoan ORDER BY id')), moTa(r17b));
    // X17 — file thiếu trang Khách hàng mà có trang mang dữ liệu khách → 400, không ghi gì
    const kt = await bamCSDL();
    const r17 = await gui(tep([['Đăng ký mới', dkTruoc]]));
    k('X17 file có "Đăng ký mới" mà thiếu "Khách hàng" → 400 KHOI_PHUC_THIEU_KHACH, không ghi gì', la(r17, 400, 'KHOI_PHUC_THIEU_KHACH') && kt === await bamCSDL(), moTa(r17));
    // lượt đăng nhập SAI bằng SĐT cũ SAU khi xoá (X19b) là dấu vết mới của người gõ, không phải dữ liệu tài khoản — đếm riêng, phải không đổi
    const lanThu = async () => Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE sdt = ?', [A.sdt])).n);
    const lt = await lanThu();
    const lonNhat = Math.max(...khachCu.map((x) => Number(x.id)));
    const sau = await db.query('SELECT x.khach_id FROM pos_xoa_tai_khoan x JOIN pos_customers c ON c.id = x.khach_id WHERE x.khach_id > ?', [lonNhat]);
    k('X16e tiền đề (K5): có khách tạo SAU ngày chụp file rồi tự xoá (id > id lớn nhất của file), dòng XOA-<id> CÒN trong bảng — X16a phải KHÔNG bị chặn vì họ',
      sau.length >= 1, JSON.stringify(sau));
    const r16 = await gui(tep([['Khách hàng', khachCu], ['Đăng ký mới', dkTruoc]]));
    const con = await quet([A.sdt, TEN_A, 'Xoáthử', NGAY_SINH_A, EMAIL_A, qrA].filter(Boolean), ['pos_kh_lan_thu']);
    k('X16a khôi phục file cũ (Khách hàng + Đăng ký) → 200, quét toàn CSDL KHÔNG còn SĐT / tên / địa chỉ cũ của A', r16.status === 200 && con.length === 0 && await lanThu() === lt,
      `${moTa(r16)} · ${con.slice(0, 6).join(' | ')}`);
    const kA = await khachId(A.id);
    k('X16b dòng A khôi phục thành XOA-<id>, tên ẩn danh', kA?.phone === 'XOA-' + A.id && kA.name === `Khách đã xoá #${A.id}`, JSON.stringify(kA).slice(0, 120));
    const t2 = await goi('GET', '/kh/toi', undefined, { tk: tkCuA });
    k('X16c token cũ của A vẫn 401 sau khôi phục (số phiên không lùi)', la(t2, 401, 'KH_TOKEN_SAI'), moTa(t2));
    const kh = await khachId(KHAC.id);
    k('X16d khách khác khôi phục nguyên (SĐT, tên)', kh?.phone === KHAC.sdt && kh.name === 'Khách Khác Không Đụng');
    // X17c — trang Khách hàng CÓ nhưng thiếu dòng khách đã xoá, mà file mang "Đăng ký mới" có SĐT cũ → không biết SĐT để ẩn danh lại → 400, không ghi gì
    const khongA = khachCu.filter((x) => x.id !== A.id);
    const kt2 = await bamCSDL();
    const r17c = await gui(tep([['Khách hàng', khongA], ['Đăng ký mới', dkTruoc]]));
    k('X17c trang Khách hàng THIẾU dòng khách đã xoá + trang "Đăng ký mới" → 400 KHOI_PHUC_THIEU_KHACH nêu tên trang, không ghi gì', la(r17c, 400, 'KHOI_PHUC_THIEU_KHACH')
      && /Đăng ký mới/.test(r17c.j.error || '') && kt2 === await bamCSDL(), moTa(r17c));
    // X17e — dòng A trong file có SĐT RỖNG (file chỉnh tay): chỉ dòng A đổi theo id; dòng khác có ví mẹ '' không bị gắn vào khoá ẩn danh
    const r17e = await gui(tep([['Khách hàng', khachCu.map((x) => (x.id === A.id ? { ...x, phone: '' } : x.id === KHAC.id ? { ...x, parent_phone: '' } : x))]]));
    const kh17e = await khachId(KHAC.id), a17e = await khachId(A.id);
    k("X17e dòng khôi phục SĐT rỗng: A thành XOA-<id>; khách khác có parent_phone '' GIỮ '' (không khớp nhầm mọi dòng trống)", r17e.status === 200
      && a17e?.phone === 'XOA-' + A.id && kh17e?.parent_phone === '', `${moTa(r17e)} · ${a17e?.phone} · ${JSON.stringify(kh17e?.parent_phone)}`);
    // X17f — SĐT chỉ là dấu cách (không phải SĐT hợp lệ): cùng luật như rỗng
    const r17f = await gui(tep([['Khách hàng', khachCu.map((x) => (x.id === A.id ? { ...x, phone: ' ' } : x.id === KHAC.id ? { ...x, parent_phone: ' ' } : x))]]));
    const kh17f = await khachId(KHAC.id);
    k("X17f dòng khôi phục SĐT ' ' (dấu cách): A thành XOA-<id>; khách khác có parent_phone ' ' GIỮ ' '", r17f.status === 200
      && (await khachId(A.id))?.phone === 'XOA-' + A.id && kh17f?.parent_phone === ' ', `${moTa(r17f)} · ${JSON.stringify(kh17f?.parent_phone)}`);
    // X17h — một dòng Khách hàng có ô id HỎNG (chỉnh tay, chữ) không được làm tắt phép chặn (NaN); ô trống đọc ra null → 0 → cũng là id hỏng → chặn — file vẫn thiếu A + có Đăng ký → 400
    const kt3 = await bamCSDL();
    const { id: _boId, ...dongKhongId } = khachCu.find((x) => x.id === KHAC.id);   // eslint-disable-line no-unused-vars
    const r17h = await gui(tep([['Khách hàng', [...khongA.filter((x) => x.id !== KHAC.id), { ...dongKhongId, id: 'x' }]], ['Đăng ký mới', dkTruoc]]));
    k('X17h trang Khách hàng có dòng id HỎNG (chữ — Number ra NaN) + thiếu A + Đăng ký → vẫn 400 KHOI_PHUC_THIEU_KHACH, không ghi gì', la(r17h, 400, 'KHOI_PHUC_THIEU_KHACH') && kt3 === await bamCSDL(),
      moTa(r17h));
    // X17i — trang Khách hàng BỎ HẲN cột id (chỉnh tay): không chặn thì khôi phục THÀNH CÔNG (id tự tăng mới) và SĐT thật quay lại → phải 400, không ghi gì
    const kt4 = await bamCSDL();
    const r17i = await gui(tep([['Khách hàng', khachCu.map(({ id: _b, ...x }) => x)], ['Đăng ký mới', dkTruoc]]));   // eslint-disable-line no-unused-vars
    k('X17i trang Khách hàng KHÔNG có cột id + Đăng ký mới → 400 KHOI_PHUC_THIEU_KHACH, không ghi gì', la(r17i, 400, 'KHOI_PHUC_THIEU_KHACH') && kt4 === await bamCSDL(),
      moTa(r17i));
    // X17j — file CHỈ có trang Khách hàng, bỏ cột id: không chặn thì dòng SĐT thật của A sống lại dưới id MỚI (chayLaiAnDanh tra id cũ không thấy) → phải 400
    const kt5 = await bamCSDL();
    const r17j = await gui(tep([['Khách hàng', khachCu.map(({ id: _b, ...x }) => x)]]));   // eslint-disable-line no-unused-vars
    k('X17j CHỈ trang Khách hàng, KHÔNG có cột id → 400 KHOI_PHUC_THIEU_KHACH (lời báo nói cột id), không ghi gì', la(r17j, 400, 'KHOI_PHUC_THIEU_KHACH')
      && /mã khách/.test(r17j.j.error || '') && kt5 === await bamCSDL(), `${moTa(r17j)} · ${(r17j.j.error || '').slice(0, 60)}`);
    // X17g (K5) — dòng XOA-<id> của một khách đã xoá bị quầy xoá HẲN khỏi bảng → file sau này thiếu dòng đó là đúng → KHÔNG chặn mãi
    const dau = (await db.queryOne('SELECT khach_id FROM pos_xoa_tai_khoan WHERE khach_id <> ? ORDER BY id LIMIT 1', [A.id])).khach_id;
    await db.run('DELETE FROM pos_customers WHERE id = ?', [dau]);
    const r17g = await gui(tep([['Khách hàng', khachCu.filter((x) => x.id !== dau)], ['Đăng ký mới', dkTruoc]]));
    k('X17g (K5) dòng khách đã xoá không còn trong bảng → file thiếu dòng đó + Đăng ký → 200 (không chặn mãi)', r17g.status === 200, moTa(r17g));
    // X17d (K5) — trang Khách hàng thiếu dòng khách đã xoá nhưng KHÔNG có trang khách nào khác → khôi phục được
    const r17d = await gui(tep([['Khách hàng', khongA]]));
    k('X17d (K5) chỉ trang Khách hàng (thiếu khách đã xoá, không trang khách khác) → 200', r17d.status === 200, moTa(r17d));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B6] đăng ký lại SĐT cũ → khách MỚI');
  await chay('B6', async () => {
    const r = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt: A.sdt, ma: await capMa(A.sdt), ten: 'Người Mới Cùng Số', xung_ho: 'anh' });
    const tk = r.j.token;
    const moi = await db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [A.sdt]);
    const [toi, don, vi, diem, vc] = await Promise.all(['/kh/toi', '/kh/don', '/kh/vi', '/kh/diem', '/kh/voucher'].map((u) => goi('GET', u, undefined, { tk })));
    k('X18a đăng ký lại SĐT cũ → 200, khách MỚI (id khác A, tên mới)', la(r, 200) && moi && moi.id !== A.id && moi.name === 'Người Mới Cùng Số', moTa(r));
    k('X18b khách mới: so_du_vi 0, không đơn, không lịch sử ví, điểm 0, không voucher, không hạng', toi.j.khach?.so_du_vi === 0 && (don.j.data || []).length === 0
      && (vi.j.data || []).length === 0 && diem.j.points === 0 && (vc.j.data || []).length === 0 && toi.j.khach?.hang === null,
    JSON.stringify([toi.j.khach?.so_du_vi, (don.j.data || []).length, (vi.j.data || []).length, diem.j.points, (vc.j.data || []).length, toi.j.khach?.hang]));
    // K5: khách MỚI nạp tiền, rồi khôi phục file cũ lần nữa → ví của khách mới KHÔNG bị đụng
    await trongGiaoDich((tx) => ghiVi(tx, { phone: A.sdt, ten: 'Người Mới Cùng Số', loai: 'topup', soTien: 7000, cachTra: 'cash', nguoi: 'thu', cot: 'total_topup', soCot: 7000 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(anhTruoc.map(({ mat_khau_bam, ...x }) => x)), 'Khách hàng');   // eslint-disable-line no-unused-vars
    const f = new FormData(); f.append('file', new Blob([XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })]), 'cu.xlsx');
    const rr = await goi('POST', '/pos/backup/restore', f, { tk: chu.tk });
    const w = await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [A.sdt]);
    const so = await db.queryOne("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup'", [A.sdt]);
    k('X18c (K5) khôi phục file cũ lần nữa: ví + sổ của khách mới cùng SĐT không bị đổi sang XOA- (7.000, 1 dòng)', rr.status === 200 && w?.balance === 7000 && Number(so.n) === 1,
      `${moTa(rr)} · ${JSON.stringify(w)} · ${so.n}`);
  });

  // ═════════════════════════════════════════════════════════════════
  // Ghép main ed47b492 (chat bàn 47 mục 2 — K4): tiền / dữ liệu MỚI của main khi khách tự xoá — quà chào mừng (VI-QUA-1, ngăn `qua` của ví), phiếu quà hiện
  // vật (DOI-DIEM-1, hoàn điểm khi đọc), giới thiệu (GIOI-THIEU-1), gift card (QUA-TANG-1), hồ sơ + thông tin xuất hoá đơn (HO-SO-2).
  muc('[B7] khoản / bảng mới của main: quà chào mừng, phiếu quà hiện vật, giới thiệu, gift card, hồ sơ hoá đơn');
  await chay('B7', async () => {
    const t = now(), mai = await luc(86400), homQua = await luc(-86400), homNayD = getToday();
    // Q: nạp 50.000 (thưởng 10.000) + quà chào mừng 30.000 CÒN hạn
    const Q = await khachMK('Trần Văn Quàthử', 'matkhau-cua-Q1');
    await trongGiaoDich(async (tx) => {
      await ghiVi(tx, { phone: Q.sdt, ten: Q.ten, loai: 'topup', soTien: 50000, thuong: 10000, cachTra: 'cash', nguoi: 'thu', cot: 'total_topup', soCot: 50000 });
      await ghiVi(tx, { phone: Q.sdt, ten: Q.ten, loai: 'qua_chao_mung', soTien: 30000, qua: 30000, thuong: 0, quaHetHan: mai, cachTra: 'qua', nguoi: 'he_thong' });
    });
    // hồ sơ HO-SO-2 + mã giới thiệu + quan hệ giới thiệu hai chiều (GIOI-THIEU-1)
    await db.run("UPDATE pos_customers SET gioi_tinh = 'nam', ma_gioi_thieu = 'QXOA77' WHERE id = ?", [Q.id]);
    await db.run(`INSERT INTO pos_khach_hoa_don (phone, ten_don_vi, ma_so_thue, dia_chi, email_nhan, sua_luc)
      VALUES (?, 'Cty Quàthử', '0312345678', 'Số 9 Phố Hoáđơn', 'hoadon.quathu@example.com', ?)`, [Q.sdt, t]);
    await db.run('INSERT INTO pos_gioi_thieu (nguoi_moi, duoc_moi, tao_luc) VALUES (?, ?, ?), (?, ?, ?)', ['0911222333', Q.sdt, t, Q.sdt, '0911222444', t]);
    // phiếu quà hiện vật chưa nhận: Q một phiếu còn hạn; QH một phiếu ĐÃ quá hạn mà chưa hoàn (DOI-DIEM-1 hoàn điểm KHI ĐỌC điểm — xem trước của Q đọc
    // điểm nên phiếu quá hạn đặt ở QH: không ai đọc điểm của QH trước khi xoá)
    const qua = Number((await db.run(`INSERT INTO pos_reward_catalog (name, points_cost, discount_value, loai, con, created_at)
      VALUES ('Ly sứ thử', 10, 0, 'hien_vat', 3, ?)`, [t])).lastInsertRowid);
    const phieu = async (sdt, ma, hh, tt = 'chua_nhan', hoan = null) => db.run(`INSERT INTO pos_doi_qua (customer_phone, reward_id, ten_qua, loai, diem,
      point_tx_id, ma, trang_thai, het_han, tao_luc, hoan_luc) VALUES (?, ?, 'Ly sứ thử', 'hien_vat', 10, 0, ?, ?, ?, ?, ?)`, [sdt, qua, ma, tt, hh, t, hoan]);
    await phieu(Q.sdt, 'QA-XTK1', mai.slice(0, 10));
    // K5: phiếu ĐÃ nhận quà, phiếu quá hạn ĐÃ hoàn điểm (quà đã về kho lúc hoàn) — xoá phải GIỮ nguyên, không đếm, không trả kho lần hai
    await phieu(Q.sdt, 'QA-XTK3', mai.slice(0, 10), 'da_nhan');
    await phieu(Q.sdt, 'QA-XTK4', '2000-01-01', 'chua_nhan', t);
    // gift card: Q mua một thẻ chưa nhập; Q đã nhập một thẻ người khác mua
    await db.run(`INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, order_id, mua_sdt, mua_luc, het_han_nhap, nhap_sdt, nhap_luc)
      VALUES ('GCXTK0000001', 1, 'Thẻ thử', 100000, 100000, 0, ?, ?, ?, NULL, NULL), ('GCXTK0000002', 1, 'Thẻ thử', 50000, 50000, 0, '0911222555', ?, ?, ?, ?)`,
    [Q.sdt, t, mai, t, mai, Q.sdt, t]);
    // thẻ người khác mua, đã huỷ — lý do (chữ tự do) có SĐT của Q
    await db.run(`INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, order_id, mua_sdt, mua_luc, het_han_nhap, huy_luc, huy_boi, huy_ly_do)
      VALUES ('GCXTK0000003', 1, 'Thẻ thử', 50000, 50000, 0, '0911222666', ?, ?, ?, 'chu', ?)`, [t, mai, t, `Khách ${Q.sdt} báo mất thẻ`]);
    // QH: nạp 10.000 + quà 20.000 ĐÃ hết hạn hôm qua mà sổ CHƯA có dòng qua_het_han (không đọc ví trước khi xoá — đường đọc tự chốt)
    const QH = await khachMK('Khách Quà Hết Hạn', 'matkhau-cua-QH1');
    await trongGiaoDich(async (tx) => {
      await ghiVi(tx, { phone: QH.sdt, ten: QH.ten, loai: 'topup', soTien: 10000, cachTra: 'cash', nguoi: 'thu', cot: 'total_topup', soCot: 10000 });
      await ghiVi(tx, { phone: QH.sdt, ten: QH.ten, loai: 'qua_chao_mung', soTien: 20000, qua: 20000, thuong: 0, quaHetHan: homQua, cachTra: 'qua', nguoi: 'he_thong' });
    });
    await phieu(QH.sdt, 'QA-XTK2', '2000-01-01');
    const x = await truoc(Q), toi = await goi('GET', '/kh/toi', undefined, { tk: Q.tk });
    k('X29a xem trước: qua_chao_mung = /toi.khach.qua_chao_mung = { so_tien 30.000, het_han } · so_du_vi = /toi = 80.000 (gồm thưởng + quà)',
      x.j.qua_chao_mung?.so_tien === 30000 && x.j.qua_chao_mung.het_han === mai && JSON.stringify(x.j.qua_chao_mung) === JSON.stringify(toi.j.khach?.qua_chao_mung)
      && x.j.so_du_vi === 80000 && toi.j.khach?.so_du_vi === 80000, JSON.stringify([x.j.qua_chao_mung, x.j.so_du_vi, toi.j.khach?.qua_chao_mung, toi.j.khach?.so_du_vi]));
    const ssT = (await goi('GET', `/pos/reports/so-sach?tu=${homNayD}`, undefined, { tk: chu.tk })).j;
    const dsT = (await goi('GET', `/pos/reports/doi-soat?kieu=ngay&ngay=${homNayD}`, undefined, { tk: chu.tk })).j;
    const r = await xoa(Q, { xac_nhan: 'XOA', mat_khau: Q.mk }), rh = await xoa(QH, { xac_nhan: 'XOA', mat_khau: QH.mk });
    k('X29b xoá Q và QH → 200', la(r, 200) && la(rh, 200), `${moTa(r)} · ${moTa(rh)}`);
    const K = 'XOA-' + Q.id, KH2 = 'XOA-' + QH.id;
    const dong = await db.queryOne("SELECT amount, thuong, qua, balance_after FROM pos_balance_transactions WHERE type = 'xoa_tai_khoan' AND customer_phone = ?", [K]);
    const w = await db.queryOne('SELECT balance, thuong, qua FROM pos_wallets WHERE phone = ?', [K]);
    k('X29c dòng xoa_tai_khoan của Q = −80.000 (thưởng −10.000, quà −30.000), số dư sau 0; ví K: số dư 0, thưởng 0, quà 0', dong?.amount === -80000
      && dong.thuong === -10000 && dong.qua === -30000 && dong.balance_after === 0 && w?.balance === 0 && w.thuong === 0 && w.qua === 0, JSON.stringify([dong, w]));
    const sh = await db.query('SELECT type, amount, qua FROM pos_balance_transactions WHERE customer_phone = ? ORDER BY id', [KH2]);
    const wh = await db.queryOne('SELECT balance, thuong, qua FROM pos_wallets WHERE phone = ?', [KH2]);
    k('X29d QH (quà hết hạn, sổ chưa ghi): dòng qua_het_han −20.000 TRƯỚC, rồi xoa_tai_khoan −10.000 (chỉ phần còn); ví 0 / 0 / 0, không âm',
      JSON.stringify(sh.slice(-2).map((d) => [d.type, d.amount, d.qua])) === JSON.stringify([['qua_het_han', -20000, -20000], ['xoa_tai_khoan', -10000, 0]])
      && wh?.balance === 0 && wh.qua === 0 && wh.thuong === 0, JSON.stringify([sh, wh]));
    const nk = await db.queryOne('SELECT so_du_bo, so_voucher FROM pos_xoa_tai_khoan WHERE khach_id = ?', [Q.id]);
    const nkh = await db.queryOne('SELECT so_du_bo, so_voucher FROM pos_xoa_tai_khoan WHERE khach_id = ?', [QH.id]);
    k('X29e nhật ký: Q so_du_bo 80.000 (gồm quà), so_voucher 1 (phiếu quà hiện vật chưa nhận); QH so_du_bo 10.000, so_voucher 1 (phiếu quá hạn chưa hoàn)',
      nk?.so_du_bo === 80000 && nk.so_voucher === 1 && nkh?.so_du_bo === 10000 && nkh.so_voucher === 1, JSON.stringify([nk, nkh]));
    const ss = (await goi('GET', `/pos/reports/so-sach?tu=${homNayD}`, undefined, { tk: chu.tk })).j;
    const ds = (await goi('GET', `/pos/reports/doi-soat?kieu=ngay&ngay=${homNayD}`, undefined, { tk: chu.tk })).j;
    const g0 = ssT.giu_ho || {}, g1 = ss.giu_ho || {};
    // Q: 80.000 = nạp 40.000 + thưởng 10.000 + quà 30.000 · QH: quà đã hết hạn (giữ hộ đã trừ trước khi xoá) → chỉ nạp 10.000
    k('X29f sổ sách giữ hộ giảm đúng từng ngăn: tổng 90.000, tiền nạp 50.000, thưởng 10.000, quà 30.000', g0.tong - g1.tong === 90000 && g0.tien_nap - g1.tien_nap === 50000
      && g0.thuong_nap - g1.thuong_nap === 10000 && g0.qua_chao_mung - g1.qua_chao_mung === 30000, JSON.stringify([g0, g1]));
    const xoaK = (j) => [...(j.do || []), ...(j.can_xem || [])].filter((d) => String(d.mo_ta).includes(K) || String(d.mo_ta).includes(KH2)).map((d) => d.mo_ta);
    k('X29g Đối soát ngày: "Số dư khách bỏ" tăng đúng 90.000 (gồm quà chào mừng còn của Q); số dòng ĐỎ không tăng, không dòng nào của K / KH2',
      ds.tien?.xoa_tk?.so_du_bo - dsT.tien?.xoa_tk?.so_du_bo === 90000 && ds.so_luong?.do <= dsT.so_luong?.do && !xoaK(ds).length,
    `${JSON.stringify([dsT.tien?.xoa_tk, ds.tien?.xoa_tk, dsT.so_luong, ds.so_luong])} · ${xoaK(ds).slice(0, 3).join(' | ')}`);
    // phiếu quà hiện vật: MẤT như voucher (không hoàn điểm), quà về kho như khi hoàn (DOI-DIEM-1 Q3)
    const ph = await db.query("SELECT ma, trang_thai, customer_phone FROM pos_doi_qua WHERE ma LIKE 'QA-XTK%' ORDER BY ma");
    const con = await db.queryOne('SELECT con FROM pos_reward_catalog WHERE id = ?', [qua]);
    const { hoanQuaHetHan } = require(path.join(MAY_CHU, 'utils', 'doiQua.js'));
    const n = await hoanQuaHetHan(K) + await hoanQuaHetHan(KH2);
    const hoan = await db.queryOne("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone IN (?, ?) AND type = 'hoan_qua'", [K, KH2]);
    k("X29h phiếu quà hiện vật chưa nhận (Q còn hạn, QH quá hạn chưa hoàn) → 'huy', của K / KH2; phiếu đã nhận + phiếu đã hoàn điểm GIỮ trạng thái;"
      + ' quà về kho đúng 2 (còn 3 → 5, phiếu đã hoàn không trả lần hai); hoàn điểm quá hạn gọi sau đó: 0 lượt, không dòng hoan_qua',
      JSON.stringify(ph) === JSON.stringify([{ ma: 'QA-XTK1', trang_thai: 'huy', customer_phone: K }, { ma: 'QA-XTK2', trang_thai: 'huy', customer_phone: KH2 },
        { ma: 'QA-XTK3', trang_thai: 'da_nhan', customer_phone: K }, { ma: 'QA-XTK4', trang_thai: 'chua_nhan', customer_phone: K }])
      && con?.con === 5 && n === 0 && Number(hoan.n) === 0, JSON.stringify([ph, con, n, hoan]));
    // ẩn danh bảng / cột mới; người khác giữ nguyên (K5)
    const kq = await khachId(Q.id);
    const gt = await db.query('SELECT nguoi_moi, duoc_moi FROM pos_gioi_thieu WHERE nguoi_moi = ? OR duoc_moi = ? ORDER BY id', [K, K]);
    const gc = await db.query("SELECT ma, mua_sdt, nhap_sdt FROM pos_gift_card WHERE ma LIKE 'GCXTK%' ORDER BY ma");
    const hd = await db.queryOne('SELECT COUNT(*) AS n FROM pos_khach_hoa_don WHERE phone IN (?, ?)', [Q.sdt, K]);
    k('X29i giới tính + mã giới thiệu xoá trắng; giới thiệu (người mời / được mời) + gift card (người mua / người nhập) đổi sang K, SĐT người khác GIỮ; hoá đơn xoá',
      kq.gioi_tinh == null && kq.ma_gioi_thieu == null
      && JSON.stringify(gt) === JSON.stringify([{ nguoi_moi: '0911222333', duoc_moi: K }, { nguoi_moi: K, duoc_moi: '0911222444' }])
      && JSON.stringify(gc) === JSON.stringify([{ ma: 'GCXTK0000001', mua_sdt: K, nhap_sdt: null }, { ma: 'GCXTK0000002', mua_sdt: '0911222555', nhap_sdt: K },
        { ma: 'GCXTK0000003', mua_sdt: '0911222666', nhap_sdt: null }])
      && Number(hd.n) === 0, JSON.stringify([kq.gioi_tinh, kq.ma_gioi_thieu, gt, gc, hd]));
    const conLai = await quet([Q.sdt, 'Quàthử', '0312345678', 'Hoáđơn', 'hoadon.quathu', 'QXOA77']);
    k('X29j quét MỌI bảng / cột: không còn SĐT (kể cả lý do huỷ gift card), tên, mã số thuế, địa chỉ / email xuất hoá đơn, mã giới thiệu của Q', conLai.length === 0, conLai.slice(0, 8).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C1] CORS — server/index.js THẬT: /api/nd nhận App iPhone (capacitor://localhost), nguồn lạ không; /api/kh vẫn *');
  await chay('C1', async () => {
    const { spawn } = require('child_process');
    const preload = path.join(THU_MUC, 'nap_truoc.js');
    fs.writeFileSync(preload, `const p = require.resolve(${JSON.stringify(path.join(MAY_CHU, 'ketNoiKho.js'))});
require.cache[p] = { id: p, filename: p, loaded: true, exports: { laMayThu: () => true,
  cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + ${JSON.stringify(path.join(THU_MUC, 'kho_con.db'))} } }), diaChiSX: () => '', FILE_THU: '' } };
`);
    const cong = await new Promise((ok) => { const t = require('net').createServer().listen(0, '127.0.0.1', () => { const x = t.address().port; t.close(() => ok(x)); }); });
    const con = spawn(process.execPath, ['-r', preload, path.join(MAY_CHU, 'index.js')], {
      cwd: GOC, env: { ...process.env, PORT: String(cong), REPL_ID: '', REPLIT: '' }, stdio: ['ignore', 'ignore', 'ignore'] });
    const hoi = (duong, method, nguon) => new Promise((ok) => {
      const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers: { Origin: nguon, 'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization' } }, (res) => { res.resume(); res.on('end', () => ok({ status: res.statusCode, h: res.headers })); });
      yc.on('error', () => ok({ status: 0, h: {} }));
      yc.end();
    });
    try {
      let h = { status: 0 };
      for (let i = 0; i < 150 && h.status === 0; i++) { h = await hoi('/api/pos/health', 'GET', 'http://x'); if (!h.status) await ngu(200); }
      const a = await hoi('/api/nd/ban-dang-chay', 'OPTIONS', 'capacitor://localhost');
      k('X22a preflight /api/nd từ capacitor://localhost → Access-Control-Allow-Origin = capacitor://localhost', a.h['access-control-allow-origin'] === 'capacitor://localhost',
        `${a.status} ${a.h['access-control-allow-origin']}`);
      const b = await hoi('/api/nd/ban-dang-chay', 'OPTIONS', 'https://nguon-la.example');
      k('X22b preflight /api/nd từ nguồn lạ → KHÔNG có Access-Control-Allow-Origin', !b.h['access-control-allow-origin'], `${b.status} ${b.h['access-control-allow-origin']}`);
      const c = await hoi('/api/nd/ban-dang-chay', 'OPTIONS', 'https://tuquyduong.com');
      k('X22c (K5) tên miền App cũ vẫn được', c.h['access-control-allow-origin'] === 'https://tuquyduong.com', String(c.h['access-control-allow-origin']));
      const d = await hoi('/api/kh/toi', 'OPTIONS', 'capacitor://localhost');
      k('X23 preflight /api/kh/toi từ capacitor://localhost → * (cors chung, không đổi)', d.h['access-control-allow-origin'] === '*', `${d.status} ${d.h['access-control-allow-origin']}`);
    } finally { con.kill(); }
  });

  console.log(`\n${hong ? C.do : C.xanh}${C.dam}XOA-TK-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca${C.het}`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
