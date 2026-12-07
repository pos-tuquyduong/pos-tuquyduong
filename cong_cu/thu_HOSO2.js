#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HO-SO-2 — hồ sơ khách: email · giới tính · thông tin xuất hoá đơn làm sẵn nhưng ẨN (công tắc chủ quán, mặc định TẮT)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có email / gioi_tinh ở /api/kh, chưa có cửa ho-so ở quầy, chưa có bước 062). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_HOSO2.js   [--may-chu <thư mục server>]
 *
 *  Khuôn thu_KHAPI3.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC).
 *  So HTTP status + `code`, không dò lời báo (E12). Mỗi ca chặn chỉ vi phạm ĐÚNG một phép (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
// --may-chu <thư mục server> (bộ đột biến viec/HO-SO-2/dot_bien.py chạy trên bản sao); mặc định server/ của kho.
const iMC = process.argv.indexOf('--may-chu');
const SV = iMC > 0 ? path.resolve(process.argv[iMC + 1]) : path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_hoso2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(SV, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_hoso2_nv_' + Date.now();
const KHOA_KH = 'thu_hoso2_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_hoso2';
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

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(SV, 'database.js'));
  const { getNow } = require(path.join(SV, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(SV, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/v2/customers', require(R('customers-v2.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const nhanVien = async (ten, vai) => {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, vai]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkNv = await nhanVien('nv_hoso2', 'staff');
  const tkQl = await nhanVien('ql_hoso2', 'manager');
  const tkChu = await nhanVien('chu_hoso2', 'owner');
  const choQuyen = (vai, quyen, duoc) => db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`, [vai, quyen, duoc, getNow()]);

  let soSdt = 0;
  const sdtMoi = () => '09' + String(40000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, tk) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const buf = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, buf };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const capMa = async (sdt) => String((await goi('POST', '/pos/kh/cap-ma', { sdt }, tkNv)).j.ma);
  const dangKy = async () => {
    const sdt = sdtMoi();
    const r = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma: await capMa(sdt), ten: 'Khách Hồ Sơ', xung_ho: 'chi' });
    return { sdt, tk: r.j.token, r };
  };
  const khach = (sdt) => db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
  const dongHd = (sdt) => db.query('SELECT * FROM pos_khach_hoa_don WHERE phone = ?', [sdt]).catch(() => null);
  const toi = (tk) => goi('GET', '/kh/toi', undefined, tk);
  const suaToi = (tk, than) => goi('PUT', '/kh/toi', than, tk);
  const hoSoQuay = (sdt, tk) => goi('GET', `/pos/v2/customers/${sdt}/ho-so`, undefined, tk);
  const suaQuay = (sdt, than, tk) => goi('PUT', `/pos/v2/customers/${sdt}/ho-so`, than, tk);
  const datCongTac = (gt, tk = tkChu) => goi('PUT', '/pos/settings', { settings: { hoa_don_hien: gt } }, tk);
  const congTac = async () => (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'hoa_don_hien'"))?.value;
  const HD = { ten_don_vi: 'Công ty TNHH Thử', ma_so_thue: '0123456789', dia_chi: '1 Phố Thử, Hà Nội', email_nhan: 'ketoan@thu.vn' };
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T21] Bước 062 — cột gioi_tinh, bảng pos_khach_hoa_don, công tắc mặc định TẮT');
  await chay('T21', async () => {
    const cot = (await db.query('PRAGMA table_info(pos_customers)')).map((c) => c.name);
    k('T21 pos_customers có cột gioi_tinh (email có sẵn từ bảng gốc)', cot.includes('gioi_tinh') && cot.includes('email'), cot.slice(-5).join(','));
    const cotHd = (await db.query('PRAGMA table_info(pos_khach_hoa_don)')).map((c) => c.name);
    k('T21 pos_khach_hoa_don đúng cột (so BẰNG)', bang(cotHd, ['id', 'phone', 'ten_don_vi', 'ma_so_thue', 'dia_chi', 'email_nhan', 'sua_luc', 'sua_boi']), cotHd.join(','));
    k("T21 hoa_don_hien mặc định '0'", (await congTac()) === '0', String(await congTac()));
    const daChay = await db.queryOne("SELECT ten FROM pos_nang_cap WHERE so = 62");
    k('T21 pos_nang_cap ghi bước 062_ho_so', daChay?.ten === '062_ho_so', JSON.stringify(daChay));
    // chạy lại bước (máy thứ hai / khởi động lại khi dòng pos_nang_cap mất) KHÔNG đè cài đặt chủ quán đã bật
    await db.run("UPDATE pos_settings SET value = '1' WHERE key = 'hoa_don_hien'");
    let loi = '';
    try {
      const buoc = require(path.join(SV, 'nang_cap', '062_ho_so.js'));
      const tx = await db.beginTransaction();
      try { await buoc.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); throw e; }
    } catch (e) { loi = e.message; }
    k("T21 chạy lại bước 062 không lỗi, không đè '1' chủ quán đã bật", !loi && (await congTac()) === '1', loi || String(await congTac()));
    await db.run("UPDATE pos_settings SET value = '0' WHERE key = 'hoa_don_hien'");
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1] App: email + giới tính qua PUT /toi');
  const A = await dangKy();
  const B = await dangKy();
  await chay('B1', async () => {
    k('B1 hai khách thử đăng nhập được', !!A.tk && !!B.tk, moTa(A.r));
    const g0 = await toi(A.tk);
    const khoa = Object.keys(g0.j.khach || {}).sort();
    k('T0 GET /toi: khach có email + gioi_tinh = null khi chưa nhập; KHÔNG có khoá hoa_don khi công tắc tắt', la(g0, 200) && g0.j.khach.email === null
      && g0.j.khach.gioi_tinh === null && !('hoa_don' in g0.j.khach), khoa.join(','));
    const xm = Object.keys(A.r.j.khach || {}).sort();
    k('T0 xác minh trả khach có email, gioi_tinh (cùng hoSo)', bang(xm, ['dia_chi', 'email', 'gioi_tinh', 'ngay_sinh', 'ngay_tao', 'sdt', 'ten', 'xung_ho']), xm.join(','));

    let r = await suaToi(A.tk, { email: '  Chi.Ba@Gmail.COM  ' });
    k('T1 email chữ hoa + khoảng trắng → 200, lưu chữ thường đã cắt', la(r, 200) && r.j.khach.email === 'chi.ba@gmail.com' && (await khach(A.sdt)).email === 'chi.ba@gmail.com', moTa(r));
    k('T1 GET /toi thấy email vừa lưu', (await toi(A.tk)).j.khach.email === 'chi.ba@gmail.com');
    for (const [nhan, v] of [['a@', 'a@'], ['a b@c.d', 'a b@c.d'], ['@c.d', '@c.d'], ['a@b', 'a@b'], ['a@@b.c', 'a@@b.c'], ['121 ký tự', 'a'.repeat(115) + '@b.cde'], ['số 5', 5]]) {
      r = await suaToi(A.tk, { ten: 'Tên Không Được Đổi', email: v });
      k(`T2 email sai (${nhan}) → 400 EMAIL_SAI, tên gửi kèm KHÔNG đổi`, la(r, 400, 'EMAIL_SAI') && (await khach(A.sdt)).name === 'Khách Hồ Sơ', moTa(r));
    }
    const e120 = 'a'.repeat(114) + '@b.cde';
    r = await suaToi(A.tk, { email: e120 });
    k('T3 email đúng 120 ký tự → 200 (biên)', e120.length === 120 && la(r, 200) && (await khach(A.sdt)).email === e120, moTa(r));
    r = await suaToi(A.tk, { email: '' });
    k("T4 email '' → xoá (NULL)", la(r, 200) && (await khach(A.sdt)).email === null && r.j.khach.email === null, moTa(r));
    await suaToi(A.tk, { email: 'x@y.vn' });
    r = await suaToi(A.tk, { email: null });
    k('T4 email null → xoá (NULL)', la(r, 200) && (await khach(A.sdt)).email === null, moTa(r));

    const ok = [];
    for (const g of ['nu', 'nam', 'khac', 'khong_noi']) { const x = await suaToi(A.tk, { gioi_tinh: g }); ok.push(x.status === 200 && (await khach(A.sdt)).gioi_tinh === g && x.j.khach.gioi_tinh === g); }
    k('T5 bốn giới tính nu · nam · khac · khong_noi → 200, lưu đúng', ok.every(Boolean), JSON.stringify(ok));
    for (const v of ['x', 'NU', 'Nữ', 1]) {
      r = await suaToi(A.tk, { ten: 'Tên Không Được Đổi', gioi_tinh: v });
      k(`T5 gioi_tinh ${JSON.stringify(v)} → 400 GIOI_TINH_SAI, tên KHÔNG đổi`, la(r, 400, 'GIOI_TINH_SAI') && (await khach(A.sdt)).name === 'Khách Hồ Sơ', moTa(r));
    }
    r = await suaToi(A.tk, { gioi_tinh: null });
    k('T5 gioi_tinh null → bỏ (NULL)', la(r, 200) && (await khach(A.sdt)).gioi_tinh === null, moTa(r));

    // T6: ngày sinh đã có → 409, email gửi kèm KHÔNG được ghi (thứ tự ghi cũ của PUT /toi)
    await suaToi(A.tk, { ngay_sinh: '1990-05-06' });
    r = await suaToi(A.tk, { ngay_sinh: '1991-01-01', email: 'moi@thu.vn', gioi_tinh: 'nu' });
    const kh = await khach(A.sdt);
    k('T6 ngày sinh đã có + email / giới tính mới → 409 NGAY_SINH_DA_CO, email + giới tính KHÔNG đổi', la(r, 409, 'NGAY_SINH_DA_CO') && kh.email === null && kh.gioi_tinh === null,
      `${moTa(r)} · ${kh.email} · ${kh.gioi_tinh}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  // QUYEN-RA-1 (chủ quán duyệt 06.12): quyền sửa khách tách khỏi manage_users thành sua_khach ("Sửa thông tin khách & mẫu gói")
  muc('[B1q] Quầy: xem + sửa email / giới tính theo quyền sửa khách (sua_khach)');
  await chay('B1q', async () => {
    await choQuyen('manager', 'sua_khach', 0);
    let r = await suaQuay(A.sdt, { email: 'quay@thu.vn' }, tkNv);
    k('T7 nhân viên (không sua_khach) PUT ho-so → 403, không ghi', la(r, 403) && (await khach(A.sdt)).email === null, moTa(r));
    r = await suaQuay(A.sdt, { email: 'quay@thu.vn' }, tkQl);
    k('T7 quản lý CHƯA được cấp sua_khach (mặc định) → 403', la(r, 403), moTa(r));
    r = await suaQuay(A.sdt, { email: 'Quay@Thu.vn', gioi_tinh: 'nam' }, tkChu);
    k('T7 chủ quán → 200, lưu email chữ thường + giới tính', la(r, 200) && (await khach(A.sdt)).email === 'quay@thu.vn' && (await khach(A.sdt)).gioi_tinh === 'nam', moTa(r));
    await choQuyen('manager', 'sua_khach', 1);
    r = await suaQuay(A.sdt, { gioi_tinh: 'khac' }, tkQl);
    k('T7 quản lý ĐÃ được cấp sua_khach → 200', la(r, 200) && (await khach(A.sdt)).gioi_tinh === 'khac', moTa(r));
    r = await suaQuay(A.sdt, { email: 'a b@c.d' }, tkChu);
    k('T8 quầy email sai → 400 EMAIL_SAI (cùng hàm với App), không ghi', la(r, 400, 'EMAIL_SAI') && (await khach(A.sdt)).email === 'quay@thu.vn', moTa(r));
    r = await suaQuay(A.sdt, { gioi_tinh: 'x' }, tkChu);
    k('T8 quầy giới tính sai → 400 GIOI_TINH_SAI', la(r, 400, 'GIOI_TINH_SAI'), moTa(r));
    const moi = sdtMoi();
    r = await suaQuay(moi, { email: 'ai@thu.vn' }, tkChu);
    k('T9 SĐT chưa là khách → 404, KHÔNG tạo khách', r.status === 404 && !(await khach(moi)), moTa(r));
    r = await hoSoQuay(A.sdt, tkNv);
    k('T10 nhân viên GET ho-so → 200 có email, gioi_tinh; hoa_don_hien false; KHÔNG có khoá hoa_don (tắt)', la(r, 200) && r.j.email === 'quay@thu.vn' && r.j.gioi_tinh === 'khac'
      && r.j.hoa_don_hien === false && !('hoa_don' in r.j), JSON.stringify(r.j));
    k('T10 App thấy email quầy vừa sửa (một nguồn)', (await toi(A.tk)).j.khach.email === 'quay@thu.vn');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2] Thông tin xuất hoá đơn — làm sẵn nhưng ẨN (công tắc chủ quán, mặc định tắt)');
  await chay('B2', async () => {
    let r = await suaToi(B.tk, { ten: 'Tên B Không Đổi', hoa_don: HD });
    const hd0 = await dongHd(B.sdt);
    k('T11 tắt: PUT /toi có hoa_don → 400 HOA_DON_DANG_TAT, không ghi gì (tên gửi kèm không đổi)', la(r, 400, 'HOA_DON_DANG_TAT') && Array.isArray(hd0) && hd0.length === 0
      && (await khach(B.sdt)).name === 'Khách Hồ Sơ', moTa(r));
    r = await toi(B.tk);
    k('T11 tắt: GET /toi KHÔNG có khoá hoa_don', la(r, 200) && !('hoa_don' in r.j.khach) && !('hoa_don' in r.j), Object.keys(r.j.khach || {}).join(','));
    r = await suaQuay(B.sdt, { hoa_don: HD }, tkChu);
    k('T12 tắt: quầy PUT hoa_don → 400 HOA_DON_DANG_TAT', la(r, 400, 'HOA_DON_DANG_TAT'), moTa(r));

    await choQuyen('manager', 'manage_settings', 1);   // K3: quản lý qua được cổng manage_settings — chỉ còn phép "chỉ chủ quán" chặn
    r = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '3' } }, tkQl);
    k('T13 đối chứng: quản lý (manage_settings) đổi cài đặt khác → 200', la(r, 200), moTa(r));
    r = await datCongTac('1', tkQl);
    k('T13 quản lý đổi hoa_don_hien → 403 CHI_CHU_QUAN, không đổi', la(r, 403, 'CHI_CHU_QUAN') && (await congTac()) === '0', moTa(r));
    r = await datCongTac('2');
    k("T13 chủ quán đặt '2' → 400 CAI_DAT_KHONG_HOP_LE", la(r, 400, 'CAI_DAT_KHONG_HOP_LE') && (await congTac()) === '0', moTa(r));
    r = await datCongTac('1');
    k("T13 chủ quán bật '1' → 200", la(r, 200) && (await congTac()) === '1', moTa(r));
    r = await datCongTac('0', tkQl);
    k("T13 quản lý TẮT hoa_don_hien → 403 CHI_CHU_QUAN, vẫn '1'", la(r, 403, 'CHI_CHU_QUAN') && (await congTac()) === '1', moTa(r));

    r = await toi(B.tk);
    k('T14 bật, chưa nhập: GET /toi có hoa_don = null', la(r, 200) && 'hoa_don' in r.j.khach && r.j.khach.hoa_don === null, JSON.stringify(r.j.khach && r.j.khach.hoa_don));
    r = await suaToi(B.tk, { hoa_don: HD });
    const g = await toi(B.tk);
    k('T14 bật: PUT /toi hoa_don hợp lệ → 200, GET /toi trả đủ 4 trường', la(r, 200) && bang(g.j.khach.hoa_don, HD), JSON.stringify(g.j.khach.hoa_don));
    r = await suaToi(B.tk, { hoa_don: { ...HD, ma_so_thue: '0123456789-001' } });
    k('T14 MST 13 số dạng 0123456789-001 → 200', la(r, 200) && (await toi(B.tk)).j.khach.hoa_don.ma_so_thue === '0123456789-001', moTa(r));
    for (const [nhan, hd] of [['MST 12345', { ...HD, ma_so_thue: '12345' }], ['MST 11 số', { ...HD, ma_so_thue: '01234567890' }], ['thiếu tên đơn vị', { ...HD, ten_don_vi: ' ' }],
      ['thiếu địa chỉ', { ...HD, dia_chi: '' }], ['email nhận sai', { ...HD, email_nhan: 'x@' }], ['tên 201 ký tự', { ...HD, ten_don_vi: 'a'.repeat(201) }],
      ['địa chỉ 301 ký tự', { ...HD, dia_chi: 'b'.repeat(301) }], ['không phải đối tượng', 'abc']]) {
      r = await suaToi(B.tk, { ten: 'Tên B Không Đổi', hoa_don: hd });
      k(`T14 ${nhan} → 400 HOA_DON_SAI, không ghi gì`, la(r, 400, 'HOA_DON_SAI') && (await khach(B.sdt)).name === 'Khách Hồ Sơ'
        && (await toi(B.tk)).j.khach.hoa_don.ma_so_thue === '0123456789-001', moTa(r));
    }
    r = await suaToi(B.tk, { hoa_don: { ...HD, ten_don_vi: 'a'.repeat(200), dia_chi: 'b'.repeat(300), ma_so_thue: '0123456789-001' } });
    const hdDai = (await toi(B.tk)).j.khach.hoa_don;
    k('T14 đúng trần: tên 200 + địa chỉ 300 ký tự → 200, lưu đủ', la(r, 200) && hdDai.ten_don_vi.length === 200 && hdDai.dia_chi.length === 300, moTa(r));
    r = await suaToi(B.tk, { hoa_don: { ...HD, email_nhan: '' } });
    k('T14 email nhận để trống → 200, lưu null (tuỳ chọn)', la(r, 200) && (await toi(B.tk)).j.khach.hoa_don.email_nhan === null, moTa(r));
    r = await suaToi(B.tk, { hoa_don: null });
    k('T14 hoa_don null → xoá dòng', la(r, 200) && (await dongHd(B.sdt)).length === 0 && (await toi(B.tk)).j.khach.hoa_don === null, moTa(r));

    await choQuyen('manager', 'sua_khach', 1);
    r = await suaQuay(B.sdt, { hoa_don: HD }, tkQl);
    const q = await hoSoQuay(B.sdt, tkNv);
    k('T15 bật: quản lý (sua_khach) PUT hoa_don → 200; nhân viên GET ho-so thấy hoa_don + hoa_don_hien true', la(r, 200) && q.j.hoa_don_hien === true && bang(q.j.hoa_don, HD), JSON.stringify(q.j));
    r = await suaQuay(B.sdt, { hoa_don: HD }, tkNv);
    k('T15 bật: nhân viên PUT hoa_don → 403', la(r, 403), moTa(r));
    r = await suaToi(B.tk, { ten: 'Khách Hồ Sơ' });
    k('T15 bật: câu trả PUT /toi có khach.hoa_don đủ 4 trường', la(r, 200) && bang(r.j.khach.hoa_don, HD), JSON.stringify(r.j.khach && r.j.khach.hoa_don));

    // T22 hai lượt cùng lúc — UPSERT, không lỗi khoá trùng
    const C2 = await dangKy();
    const [x, y] = await Promise.all([suaToi(C2.tk, { hoa_don: HD }), suaToi(C2.tk, { hoa_don: { ...HD, ten_don_vi: 'Đơn vị Hai' } })]);
    k('T22 hai PUT /toi hoa_don cùng lúc → cả hai 200, còn đúng 1 dòng', la(x, 200) && la(y, 200) && (await dongHd(C2.sdt)).length === 1, `${moTa(x)} · ${moTa(y)}`);

    r = await datCongTac('0');
    const tt = await toi(B.tk), tq = await hoSoQuay(B.sdt, tkChu);
    k('T16 bật rồi tắt: dòng còn trong bảng nhưng GET /toi + quầy ho-so KHÔNG trả', la(r, 200) && (await dongHd(B.sdt)).length === 1 && !('hoa_don' in tt.j.khach)
      && !('hoa_don' in tq.j) && tq.j.hoa_don_hien === false, `${Object.keys(tt.j.khach || {})} · ${JSON.stringify(tq.j)}`);
    r = await suaToi(B.tk, { ten: 'Khách Hồ Sơ' });
    k('T16 bật rồi tắt: câu trả PUT /toi KHÔNG có khoá hoa_don', la(r, 200) && !('hoa_don' in r.j.khach) && !('hoa_don' in r.j), Object.keys(r.j.khach || {}).join(','));
    r = await suaQuay(B.sdt, { gioi_tinh: 'nu' }, tkChu);
    k('T16 bật rồi tắt: câu trả PUT ho-so (quầy) KHÔNG có khoá hoa_don', la(r, 200) && !('hoa_don' in r.j) && r.j.hoa_don_hien === false, JSON.stringify(r.j));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3] Không lộ dữ liệu khách khác · sao lưu · dọn dữ liệu thử');
  await chay('B3', async () => {
    await datCongTac('1');
    const ra = await toi(A.tk);
    const chu = JSON.stringify(ra.j);
    k('T17 khách A GET /toi không chứa email / hoá đơn / SĐT của B', la(ra, 200) && !chu.includes(B.sdt) && !chu.includes(HD.ma_so_thue) && ra.j.khach.hoa_don === null, chu.slice(0, 200));
    const emailA = (await khach(A.sdt)).email;
    const r = await suaToi(A.tk, { sdt: B.sdt, phone: B.sdt, email: 'lech@thu.vn' });
    k('T17 A gửi sdt / phone của B trong thân → chỉ A đổi, B giữ nguyên', la(r, 200) && (await khach(A.sdt)).email === 'lech@thu.vn' && (await khach(B.sdt)).email !== 'lech@thu.vn'
      && emailA !== 'lech@thu.vn', moTa(r));
    await datCongTac('0');

    const xuat = await goi('GET', '/pos/backup/export-all', undefined, tkChu);
    let trang = [], cotKhach = [];
    try {
      const wb = XLSX.read(xuat.buf, { type: 'buffer' });
      trang = wb.SheetNames;
      cotKhach = Object.keys((XLSX.utils.sheet_to_json(wb.Sheets['Khách hàng']) || [])[0] || {});
    } catch { /* không phải tệp xlsx */ }
    const coBang = trang.some((t) => /hoá đơn|hoa don/i.test(t) && /khách|khach/i.test(t));
    k('T18 /export-all (chủ quán): có trang thông tin hoá đơn khách + trang Khách hàng có cột gioi_tinh', xuat.status === 200 && coBang && cotKhach.includes('gioi_tinh'),
      `${xuat.status} · ${trang.join('|')} · gioi_tinh ${cotKhach.includes('gioi_tinh')}`);
    const xq = await goi('GET', '/pos/backup/export-all', undefined, tkQl);
    k('T18 quản lý /export-all → 403 (luật đang có)', xq.status === 403, String(xq.status));

    // T19 dọn dữ liệu thử theo SĐT: thông tin hoá đơn của số đó đi theo
    const donThu = require(path.join(SV, 'utils', 'donThu.js'));
    const s = sdtMoi();
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách Thử Dọn', ?)", [s, getNow()]);
    await db.run('INSERT INTO pos_khach_hoa_don (phone, ten_don_vi, ma_so_thue, dia_chi, sua_luc, sua_boi) VALUES (?, ?, ?, ?, ?, ?)',
      [s, 'Thử', '0123456789', 'Phố', getNow(), 'thu']);
    imLang();
    const lk = await donThu.lietKe({ sdt: [s] });
    const kq = await donThu.donDuLieuThu({ sdt: [s], go_xac_nhan: donThu.CHU_XAC_NHAN, ma_xac_nhan: lk.ma_xac_nhan }, 'thu_hoso2');
    noiLai();
    k('T19 dọn dữ liệu thử SĐT thử → dòng pos_khach_hoa_don của số đó bị xoá cùng khách', !kq.loi && !(await khach(s)) && (await dongHd(s)).length === 0
      && Number((kq.so_dong || {}).pos_khach_hoa_don) === 1, JSON.stringify(kq.loi || kq.so_dong));
    k('T19 dọn không đụng hoá đơn của khách thật (B còn)', (await dongHd(B.sdt)).length === 1);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D1 K5] Luồng cũ PUT /toi chạy như cũ');
  await chay('K5', async () => {
    const D = await dangKy();
    let r = await suaToi(D.tk, { ten: 'Tên Mới', xung_ho: 'anh', dia_chi: '9 Ngõ Cũ' });
    const kh = await khach(D.sdt);
    k('T20 PUT /toi chỉ ten / xung_ho / dia_chi → 200, lưu đúng, email / giới tính không bị đụng', la(r, 200) && kh.name === 'Tên Mới' && kh.xung_ho === 'anh' && kh.address === '9 Ngõ Cũ'
      && kh.email === null && kh.gioi_tinh === null, moTa(r));
    r = await suaToi(D.tk, { ngay_sinh: '2000-02-03' });
    k('T20 PUT /toi chỉ ngay_sinh (đang trống) → 200', la(r, 200) && (await khach(D.sdt)).ngay_sinh === '2000-02-03', moTa(r));
    r = await suaToi(D.tk, {});
    k('T20 PUT /toi {} → 400 YEU_CAU_KHONG_HOP_LE như cũ', la(r, 400, 'YEU_CAU_KHONG_HOP_LE'), moTa(r));
    r = await suaToi(D.tk, { la: 1 });
    k('T20 PUT /toi chỉ khoá lạ → 400 YEU_CAU_KHONG_HOP_LE như cũ', la(r, 400, 'YEU_CAU_KHONG_HOP_LE'), moTa(r));
    r = await goi('PUT', '/kh/toi', { email: 'a@b.cd' });
    k('T20 không token → 401 KH_TOKEN_SAI', la(r, 401, 'KH_TOKEN_SAI'), moTa(r));
  });

  sv.close();
  console.log(`\n${C.dam}TỔNG: ${dat} đạt · ${hong} hỏng${C.het}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('SẬP:', e && e.stack); process.exit(2); });
