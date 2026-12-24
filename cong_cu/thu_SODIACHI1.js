#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ SO-DIA-CHI-1 — sổ địa chỉ giao hàng của khách (≤ 5 địa chỉ có tên, ghi chú cho shipper, MỘT mặc định) — phần MÁY CHỦ
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có bảng pos_khach_dia_chi, cửa /toi/dia-chi, /:phone/dia-chi, cột giao_ve). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_SODIACHI1.js   [--may-chu <thư mục server>]
 *
 *  Khuôn thu_HOSO2.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC).
 *  Ahamove GIẢ trong require.cache (utils/ahamove.js — khuôn thu_GIAOMADAU1): không gọi mạng ngoài; bài ĐẾM mọi lời gọi https / fetch ra ngoài (S22).
 *  Mỗi khách gửi IP riêng (cf-connecting-ip — cùng cách server/index.js đặt req.ip) để trần lượt theo IP không trộn khách.
 *  So HTTP status + `code`, không dò lời báo (E12). Mã ca S<n> = ke_hoach.md mục 6 / 10.
 *  GIỚI HẠN: "Giao về" thử qua ghiChuyenDon THẬT trên đơn ghi thẳng CSDL (không qua POST /orders — đường đó gọi đúng một hàm này, orders.js);
 *  remarks gửi Ahamove lúc gọi xe (S54) không thử ở đây — đường gọi xe không đổi (CHƯA KIỂM trong trang_thai.md).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const SV = iMC > 0 ? path.resolve(process.argv[iMC + 1]) : path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_sodiachi1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(SV, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_sodiachi1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_sodiachi1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_sodiachi1';
process.env.GUI_MA_KHACH = 'gia';

// ─── Ahamove GIẢ (module) — chữ địa chỉ gửi đi được ghi lại; cachMot = bật gợi ý Ahamove (cách 1) ───
const guiAha = [];
let cachMot = false;
const duongAha = require.resolve(path.join(SV, 'utils', 'ahamove.js'));
require.cache[duongAha] = {
  id: duongAha, filename: duongAha, loaded: true,
  exports: {
    ban: () => false, gocAhamove: () => 'http://aha.gia', daCai: () => true, coGoiY: () => cachMot,
    baoPhi: async ({ giao }) => { guiAha.push(giao.dia_chi); return { km: 3, phi: 21000, lat: 21.01, lng: 105.81, dia_chi: 'Ahamove', phi_tho: {} }; },
    taoChuyen: async () => { throw new Error('không dùng'); }, docChuyen: async () => null, traTheoMa: async () => null, huyChuyen: async () => null,
    goiYDiaChi: async () => [], chiTietDiaChi: async () => null,
  },
};
// S22: đếm mọi lời gọi mạng RA NGOÀI (https.request / fetch tới máy khác 127.0.0.1)
const goiNgoai = [];
const reqGoc = https.request;
https.request = (...a) => { goiNgoai.push(String(a[0]?.host || a[0]?.hostname || a[0])); return reqGoc(...a); };
const fetchGoc = globalThis.fetch;
globalThis.fetch = (u, ...a) => { if (!String(u).startsWith('http://127.0.0.1:')) goiNgoai.push(String(u)); return fetchGoc(u, ...a); };

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const thuNap = (p) => { try { return require(p); } catch (e) { if (e.code === 'MODULE_NOT_FOUND') return null; throw e; } };

const MA = '7PG7XRXQ+RC', MA2 = '7PH72MJ6+5V';
const MAU_PLUS = /[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}/i;

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(SV, 'database.js'));
  const { getNow } = require(path.join(SV, 'utils', 'helpers.js'));
  const { ipKhach } = require(path.join(SV, 'utils', 'ipKhach.js'));
  await db.initDatabase();
  const R = (f) => path.join(SV, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use((req, res, next) => { Object.defineProperty(req, 'ip', { value: ipKhach(req), configurable: true, enumerable: true, writable: true }); next(); });
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/v2/customers', require(R('customers-v2.js')));
  app.use('/api/pos/registrations', require(R('registrations.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  app.use('/api/pos/backup', require(R('backup.js')));   // S47: vòng sao lưu → khôi phục thật (soát lần 1 lỗi 6)
  const sv =await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const gh = require(path.join(SV, 'utils', 'giaoHang.js'));
  const xtk = require(path.join(SV, 'utils', 'xoaTaiKhoan.js'));
  const { taoKhach } = require(path.join(SV, 'utils', 'khachMoi.js'));
  await db.run("INSERT INTO pos_settings (key, value) VALUES ('giao_diem_lay', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [JSON.stringify({ dia_chi: 'Quán, Hà Nội', lat: 21.0, lng: 105.8 })]);
  noiLai();

  const nhanVien = async (ten, vai) => {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, vai]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkNv = await nhanVien('nv_sdc', 'staff');
  const tkQl = await nhanVien('ql_sdc', 'manager');
  const choQuyen = (vai, duoc) => db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, 'sua_khach', ?, ?)
    ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`, [vai, duoc, getNow()]);
  await choQuyen('staff', 0);
  await choQuyen('manager', 1);

  let soSdt = 0;
  const sdtMoi = () => '09' + String(51000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, tk, ip = '10.9.0.1') => {
    const headers = { 'cf-connecting-ip': ip };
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
  // OTP-QUAY-2: nhân viên có trần 30 mã / ngày (bài đăng ký > 30 khách) → mã thử lấy qua bước ghi của chủ quán (không trần); trần được khoá ở ca S23
  const capMa = async (sdt) => String((await require(path.join(GOC, 'server', 'utils', 'maKhach.js')).capMaQuay(sdt, 'chu_thu', '127.0.0.1')).ma);
  let soIp = 0;
  /** Khách App mới (IP riêng). dia_chi: gửi kèm lúc đăng ký. */
  const dangKy = async (dia_chi) => {
    const sdt = sdtMoi(), ip = `10.8.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}`;
    const r = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma: await capMa(sdt), ten: 'Khách Sổ', xung_ho: 'chi', ...(dia_chi ? { dia_chi } : {}) }, null, ip);
    const kh = await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]);
    return { sdt, tk: r.j.token, ip, id: kh?.id ?? null, r };
  };
  const so = (khachId) => db.query('SELECT * FROM pos_khach_dia_chi WHERE khach_id = ? ORDER BY id', [khachId]).catch(() => null);
  const address = async (khachId) => (await db.queryOne('SELECT address FROM pos_customers WHERE id = ?', [khachId]))?.address ?? null;
  const them = (kh, b) => goi('POST', '/kh/toi/dia-chi', b, kh.tk, kh.ip);
  const sua = (kh, id, b) => goi('PUT', `/kh/toi/dia-chi/${id}`, b, kh.tk, kh.ip);
  const xoa = (kh, id) => goi('DELETE', `/kh/toi/dia-chi/${id}`, undefined, kh.tk, kh.ip);
  const toi = (kh) => goi('GET', '/kh/toi', undefined, kh.tk, kh.ip);
  const quayDoc = (sdt, tk = tkNv) => goi('GET', `/pos/v2/customers/${sdt}/dia-chi`, undefined, tk);
  const quayThem = (sdt, b, tk = tkQl) => goi('POST', `/pos/v2/customers/${sdt}/dia-chi`, b, tk);
  const quaySua = (sdt, id, b, tk = tkQl) => goi('PUT', `/pos/v2/customers/${sdt}/dia-chi/${id}`, b, tk);
  const idMoi = (r) => Math.max(0, ...(r.j.dia_chi_ds || r.j.data || []).map((d) => d.id));
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, String(e.message).slice(0, 200)); } };
  const chu = (n, dau = 'Số 1 ngõ 74 Trường Chinh ') => dau.padEnd(n, 'x').slice(0, n);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[CSDL] Bước 079 — bảng sổ, CHECK, một mặc định, hai cột giao');
  await chay('CSDL', async () => {
    const cot = (await db.query('PRAGMA table_info(pos_khach_dia_chi)')).map((c) => c.name);
    k('bảng pos_khach_dia_chi đúng cột (so BẰNG)', bang(cot, ['id', 'khach_id', 'ten', 'ma_vi_tri', 'chu', 'phuong', 'ghi_chu', 'mac_dinh', 'tao_luc', 'sua_luc', 'sua_boi']), cot.join(','));
    const cotBp = (await db.query('PRAGMA table_info(pos_giao_bao_phi)')).map((c) => c.name);
    const cotGc = (await db.query('PRAGMA table_info(pos_giao_chuyen)')).map((c) => c.name);
    k('pos_giao_bao_phi có dia_chi_id · pos_giao_chuyen có giao_ve', cotBp.includes('dia_chi_id') && cotGc.includes('giao_ve'));
    const kh = await dangKy();
    const now = getNow();
    let loi = null;
    try { await db.run("INSERT INTO pos_khach_dia_chi (khach_id, ten, mac_dinh, tao_luc, sua_luc) VALUES (?, 'Nhà', 0, ?, ?)", [kh.id, now, now]); } catch (e) { loi = e; }
    k('S12 ghi thẳng dòng KHÔNG mã KHÔNG chữ → CSDL từ chối (CHECK)', !!loi && (await so(kh.id)).length === 0, loi ? '' : 'CSDL nhận');
    loi = null;
    try { await db.run("INSERT INTO pos_khach_dia_chi (khach_id, ten, chu, mac_dinh, tao_luc, sua_luc) VALUES (?, 'Nhà', 'Số 1', 0, ?, ?)", [kh.id, now, now]); } catch (e) { loi = e; }
    k('S12b chữ 4 ký tự, không mã → CSDL từ chối (ngưỡng CHECK 5)', !!loi);
    await db.run("INSERT INTO pos_khach_dia_chi (khach_id, ten, chu, mac_dinh, tao_luc, sua_luc) VALUES (?, 'Nhà', 'Số 12', 1, ?, ?)", [kh.id, now, now]);
    loi = null;
    try { await db.run("INSERT INTO pos_khach_dia_chi (khach_id, ten, chu, mac_dinh, tao_luc, sua_luc) VALUES (?, 'Khác', 'Số 13 ngõ', 1, ?, ?)", [kh.id, now, now]); } catch (e) { loi = e; }
    k('S20 dòng mặc định thứ HAI của cùng khách → chỉ mục UNIQUE từ chối; chữ 5 ký tự thì qua CHECK', !!loi && (await so(kh.id)).length === 1, J(await so(kh.id)));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S3–S4] Trần 5 địa chỉ (kể cả hai lượt cùng lúc)');
  let A = null, B = null;
  await chay('S3', async () => {
    A = await dangKy();
    for (let i = 1; i <= 4; i++) await them(A, { ten: `Chỗ ${i}`, chu: `Số ${i} Phố Mẫu, Hà Nội` });
    k('S3a sổ có 4 địa chỉ', (await so(A.id)).length === 4);
    const [x, y] = await Promise.all([them(A, { ten: 'Đua 1', chu: 'Số 51 Phố Đua' }), them(A, { ten: 'Đua 2', chu: 'Số 52 Phố Đua' })]);
    const ds = await so(A.id);
    k('S4 hai lượt thêm CÙNG LÚC khi có 4 → đúng MỘT 200 + một 409 QUA_SO_DIA_CHI, tổng 5', ds.length === 5
      && [x, y].filter((r) => la(r, 200)).length === 1 && [x, y].filter((r) => la(r, 409, 'QUA_SO_DIA_CHI')).length === 1, `${moTa(x)} / ${moTa(y)} · ${ds.length}`);
    const r6 = await them(A, { ten: 'Thứ 6', chu: 'Số 6 Phố Mẫu, Hà Nội' });
    k('S3b địa chỉ thứ 6 → 409 QUA_SO_DIA_CHI, sổ vẫn 5', la(r6, 409, 'QUA_SO_DIA_CHI') && (await so(A.id)).length === 5, moTa(r6));
    const r6q = await quayThem(A.sdt, { ten: 'Thứ 6', chu: 'Số 6 Phố Mẫu, Hà Nội' });
    k('S3c quầy thêm thứ 6 → cùng 409 QUA_SO_DIA_CHI', la(r6q, 409, 'QUA_SO_DIA_CHI'), moTa(r6q));
    const ds5 = await so(A.id);
    const s49a = await sua(A, ds5[1].id, { ghi_chu: 'Gọi trước' }), s49b = await sua(A, ds5[2].id, { mac_dinh: true });
    const s49c = await xoa(A, ds5[3].id);
    k('S49 sổ đủ 5 vẫn SỬA / đặt mặc định / XOÁ được (K5)', la(s49a, 200) && la(s49b, 200) && la(s49c, 200) && (await so(A.id)).length === 4, `${moTa(s49a)} ${moTa(s49b)} ${moTa(s49c)}`);
    const r5 = await them(A, { ten: 'Lại thứ 5', chu: 'Số 55 Phố Mẫu' });
    k('S3d xoá bớt rồi thêm lại thứ 5 → 200', la(r5, 200) && (await so(A.id)).length === 5, moTa(r5));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S5–S15] Tên · chữ bắt buộc khi không vị trí · ghi chú · vị trí khoá ở quầy');
  await chay('S5', async () => {
    const kh = await dangKy();
    const t30 = await them(kh, { ten: 'T'.repeat(30), chu: 'Số 1 Phố Mẫu' });
    const t31 = await them(kh, { ten: 'T'.repeat(31), chu: 'Số 1 Phố Mẫu' });
    const t0 = await them(kh, { ten: '   ', chu: 'Số 1 Phố Mẫu' });
    k('S5 tên 30 ký tự → 200; 31 → 400 TEN_DIA_CHI_SAI; rỗng → TEN_DIA_CHI_SAI', la(t30, 200) && la(t31, 400, 'TEN_DIA_CHI_SAI') && la(t0, 400, 'TEN_DIA_CHI_SAI'),
      `${moTa(t30)} ${moTa(t31)} ${moTa(t0)}`);
    const k2 = await dangKy();
    const s6 = await them(k2, { ten: 'Cơ quan', ma_vi_tri: MA.toLowerCase() });
    const d6 = (await so(k2.id))[0];
    k('S6 App: có mã vị trí, KHÔNG chữ → 200, lưu mã in hoa', la(s6, 200) && d6?.ma_vi_tri === MA, `${moTa(s6)} ${J(d6)}`);
    k('S21 thêm địa chỉ chỉ có mã → chu NULL (máy không tự sinh chữ từ vị trí)', d6 && d6.chu === null && d6.phuong === null, J(d6));
    const s7 = await quaySua(k2.sdt, d6.id, { chu: 'Toà B tầng 5' });
    k('S7 quầy thêm chữ vào địa chỉ đã có vị trí → 200, mã giữ nguyên', la(s7, 200) && (await so(k2.id))[0].ma_vi_tri === MA, moTa(s7));
    const k3 = await dangKy();
    await them(k3, { ten: 'Nhà mẹ', ma_vi_tri: MA2 });
    const d7 = (await so(k3.id))[0];
    const s7b = await quaySua(k3.sdt, d7.id, { ghi_chu: 'Cổng xanh' });
    k('S7b quầy chỉ sửa ghi chú trên địa chỉ có vị trí, không chữ → 200', la(s7b, 200) && (await so(k3.id))[0].ghi_chu === 'Cổng xanh', moTa(s7b));
    const s7c = await quayThem(k3.sdt, { ten: 'Cơ quan', chu: 'Số 9 Phố Huế, Hà Nội' });
    k('S7c quầy thêm địa chỉ có chữ → 201, co_vi_tri false', la(s7c, 201) && s7c.j.data?.find((d) => d.ten === 'Cơ quan')?.co_vi_tri === false, moTa(s7c));
    const s8 = await them(kh, { ten: 'Khác' });
    const s9 = await quayThem(kh.sdt, { ten: 'Khác' });
    k('S8/S9 không mã không chữ → App và quầy CÙNG 400 DIA_CHI_CAN_CHU', la(s8, 400, 'DIA_CHI_CAN_CHU') && la(s9, 400, 'DIA_CHI_CAN_CHU'), `${moTa(s8)} ${moTa(s9)}`);
    const s10a = await them(kh, { ten: 'Khác', chu: 'Số 1' }), s10b = await them(kh, { ten: 'Khác', chu: 'Số 12' });
    k('S10 chữ 4 ký tự không mã → DIA_CHI_CAN_CHU; 5 ký tự → 200 (ngưỡng)', la(s10a, 400, 'DIA_CHI_CAN_CHU') && la(s10b, 200), `${moTa(s10a)} ${moTa(s10b)}`);
    const k4 = await dangKy();
    await them(k4, { ten: 'Cơ quan', ma_vi_tri: MA });
    const d11 = (await so(k4.id))[0];
    const s11 = await sua(k4, d11.id, { ma_vi_tri: null });
    k('S11 App bỏ vị trí của địa chỉ KHÔNG chữ → 400 DIA_CHI_CAN_CHU, dòng giữ mã', la(s11, 400, 'DIA_CHI_CAN_CHU') && (await so(k4.id))[0].ma_vi_tri === MA, moTa(s11));
    const g200 = await them(kh, { ten: 'G200', chu: 'Số 3 Phố Mẫu', ghi_chu: 'g'.repeat(200) });
    const g201 = await them(kh, { ten: 'G201', chu: 'Số 3 Phố Mẫu', ghi_chu: 'g'.repeat(201) });
    k('S13 ghi chú cho shipper 200 ký tự → 200; 201 → 400 GHI_CHU_QUA_DAI', la(g200, 200) && la(g201, 400, 'GHI_CHU_QUA_DAI'), `${moTa(g200)} ${moTa(g201)}`);
    const truoc = J(await so(k2.id));
    const s14a = await quayThem(k2.sdt, { ten: 'Lén', chu: 'Số 1 Phố Mẫu', ma_vi_tri: MA });
    const s14b = await quaySua(k2.sdt, d6.id, { ma_vi_tri: MA2 });
    const s14c = await quaySua(k2.sdt, d6.id, { mac_dinh: true });
    k('S14 quầy gửi ma_vi_tri (thêm / sửa) hoặc mac_dinh → 400, sổ KHÔNG đổi', la(s14a, 400) && la(s14b, 400) && la(s14c, 400) && J(await so(k2.id)) === truoc,
      `${moTa(s14a)} ${moTa(s14b)} ${moTa(s14c)}`);
    const s15 = await them(kh, { ten: 'Sai mã', ma_vi_tri: 'PG7XRXQ+RC' });
    const s15b = await them(kh, { ten: 'Sai mã', ma_vi_tri: 'XRXQ+RC' });
    k('S15 mã vị trí sai mẫu / mã rút gọn → 400 MA_VI_TRI_SAI', la(s15, 400, 'MA_VI_TRI_SAI') && la(s15b, 400, 'MA_VI_TRI_SAI'), `${moTa(s15)} ${moTa(s15b)}`);
    // soát lần 1 lỗi 5: đếm KÝ TỰ như CHECK của CSDL (length của SQLite), không đơn vị UTF-16 — "Nhà😀" = 4 ký tự (JS .length = 5)
    const e4 = await them(kh, { ten: 'Khác', chu: 'Nhà😀' }), e4q = await quayThem(kh.sdt, { ten: 'Khác', chu: 'Nhà😀' });
    const e5 = await them(kh, { ten: 'Khác', chu: 'Nhà😀😀' });
    k('S10b chữ có biểu tượng: "Nhà😀" (4 ký tự) → App và quầy 400 DIA_CHI_CAN_CHU (không 500); "Nhà😀😀" (5) → 200', la(e4, 400, 'DIA_CHI_CAN_CHU')
      && la(e4q, 400, 'DIA_CHI_CAN_CHU') && la(e5, 200), `${moTa(e4)} ${moTa(e4q)} ${moTa(e5)}`);
    // soát lần 1 nghi ngờ: App gửi chữ có mã → mã bị bỏ khỏi chữ (vị trí chỉ đi qua ma_vi_tri)
    const k6 = await dangKy();
    const s6b = await them(k6, { ten: 'Khác', ma_vi_tri: MA, chu: `Toà C tầng 2, ${MA2}` });
    const d6b = (await so(k6.id))[0];
    k('S6b App gửi chữ CÓ mã → lưu chữ đã bỏ mã, ma_vi_tri giữ đúng mã gửi riêng', la(s6b, 200) && d6b?.chu === 'Toà C tầng 2' && d6b?.ma_vi_tri === MA, J(d6b));
    // soát lần 2 lỗi 2: ký tự NUL — length() của SQLite dừng ở NUL đầu tiên → JS phải đếm như vậy (không 500), sổ không lưu ký tự điều khiển
    const k7 = await dangKy();
    const n1 = await them(k7, { ten: 'Khác', chu: 'a\u0000bcdef' }), n1q = await quayThem(k7.sdt, { ten: 'Khác', chu: 'a\u0001bcdef' });
    const n1c = await them(k7, { ten: 'Khác', chu: 'a\u0085bcdef' });   // soát lần 3 nghi ngờ: dải C1 (\u0085 không thuộc \s)
    const dn = await so(k7.id);
    k('S10c chữ có ký tự điều khiển (NUL, \\u0001, \\u0085) → App và quầy 200, chữ lưu KHÔNG còn ký tự điều khiển ("a bcdef")', la(n1, 200) && la(n1q, 201) && la(n1c, 200)
      && dn.length === 3 && dn.every((d) => d.chu === 'a bcdef'), `${moTa(n1)} ${moTa(n1q)} ${moTa(n1c)} ${J(dn.map((d) => d.chu))}`);
    // soát lần 3 lỗi 4: MỘT luật làm sạch cho mọi đường ghi sổ — đường cũ (PUT /toi) ra CÙNG kết quả với đường mới
    const k8 = await dangKy();
    const n2 = await goi('PUT', '/kh/toi', { dia_chi: 'a\u0000bcdef' }, k8.tk, k8.ip);
    const d8 = await so(k8.id);
    k('S10d đường cũ PUT /toi "a␀bcdef" → 200 như App mới: "Nhà" mặc định chữ "a bcdef", address "a bcdef" (không 500, không 400)', la(n2, 200)
      && d8.length === 1 && d8[0].chu === 'a bcdef' && (await address(k8.id)) === 'a bcdef', `${moTa(n2)} ${J(d8.map((d) => d.chu))}`);
    const k8b = await dangKy();
    const n2b = await goi('PUT', `/pos/v2/customers/${k8b.sdt}/address`, { address: 'Số 1\u0001 Phố Cũ' }, tkQl);
    const d8b = await so(k8b.id);
    k('S10e quầy đường cũ PUT /:phone/address "Số 1\\u0001 Phố Cũ" → chữ lưu "Số 1 Phố Cũ"', la(n2b, 200) && d8b.length === 1 && d8b[0].chu === 'Số 1 Phố Cũ',
      `${moTa(n2b)} ${J(d8b.map((d) => d.chu))}`);
    // soát lần 2 lỗi 10: ngưỡng chữ 200 / phường 60 — ca ngay dưới + ngay trên
    const k9 = await dangKy();
    const c200 = await them(k9, { ten: 'C200', chu: 'c'.repeat(200) }), c201 = await them(k9, { ten: 'C201', chu: 'c'.repeat(201) });
    const p60 = await them(k9, { ten: 'P60', chu: 'Số 1 Phố Mẫu', phuong: 'p'.repeat(60) }), p61 = await them(k9, { ten: 'P61', chu: 'Số 1 Phố Mẫu', phuong: 'p'.repeat(61) });
    const c201q = await quayThem(k9.sdt, { ten: 'C201', chu: 'c'.repeat(201) });
    k('S13b chữ 200 ký tự → 200; 201 → 400 DIA_CHI_QUA_DAI (App và quầy)', la(c200, 200) && la(c201, 400, 'DIA_CHI_QUA_DAI') && la(c201q, 400, 'DIA_CHI_QUA_DAI'),
      `${moTa(c200)} ${moTa(c201)} ${moTa(c201q)}`);
    k('S13c phường 60 ký tự → 200; 61 → 400 DIA_CHI_QUA_DAI', la(p60, 200) && la(p61, 400, 'DIA_CHI_QUA_DAI'), `${moTa(p60)} ${moTa(p61)}`);
    // soát lần 2 lỗi 9: form App gửi nguyên công tắc đang tắt (POST mac_dinh: false) → thêm bình thường, không 400
    const k10 = await dangKy();
    const m1 = await them(k10, { ten: 'Nhà', chu: 'Số 1 Phố Mẫu', mac_dinh: false }), m2 = await them(k10, { ten: 'Khác', chu: 'Số 2 Phố Mẫu', mac_dinh: false });
    const dm = await so(k10.id);
    const m3 = await sua(k10, dm[1].id, { ten: 'Khác 2', mac_dinh: false });   // kèm trường khác: thân không rỗng — chỉ mac_dinh: false làm 400
    k('S16f POST mac_dinh: false → 200 (địa chỉ đầu vẫn tự mặc định, địa chỉ sau không); PUT mac_dinh: false vẫn 400 như hợp đồng', la(m1, 200) && la(m2, 200)
      && dm.length === 2 && Number(dm[0].mac_dinh) === 1 && dm[0].ten === 'Nhà' && Number(dm[1].mac_dinh) === 0 && la(m3, 400, 'YEU_CAU_KHONG_HOP_LE') && (await so(k10.id))[1].ten === 'Khác',
      `${moTa(m1)} ${moTa(m2)} ${moTa(m3)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S16–S19] Một mặc định · address của khách theo mặc định');
  await chay('S16', async () => {
    const kh = await dangKy();
    await them(kh, { ten: 'Nhà', chu: 'Số 12 ngõ 74 Trường Chinh', phuong: 'Phường Kim Liên' });
    await them(kh, { ten: 'Cơ quan', ma_vi_tri: MA, chu: 'Toà B' });
    await them(kh, { ten: 'Khác', chu: 'Số 3 Phố Huế' });
    let ds = await so(kh.id);
    k('S16 địa chỉ đầu tự mặc định, sau không', ds.map((d) => Number(d.mac_dinh)).join('') === '100', J(ds.map((d) => d.mac_dinh)));
    k('S16b address = chuỗi ghép của mặc định', (await address(kh.id)) === 'Số 12 ngõ 74 Trường Chinh, Phường Kim Liên', await address(kh.id));
    const r17 = await sua(kh, ds[1].id, { mac_dinh: true });
    ds = await so(kh.id);
    k('S17 đặt mặc định địa chỉ khác → đúng 1 dòng mặc định; address = mã ĐẦU rồi chữ', la(r17, 200) && ds.filter((d) => Number(d.mac_dinh) === 1).length === 1
      && Number(ds[1].mac_dinh) === 1 && (await address(kh.id)) === `${MA}, Toà B`, `${moTa(r17)} ${await address(kh.id)}`);
    k('S17b câu trả: dia_chi_ds mặc định đứng ĐẦU + dia_chi = chuỗi ghép mặc định', r17.j.dia_chi_ds?.[0]?.id === ds[1].id && r17.j.dia_chi === `${MA}, Toà B`, J(r17.j).slice(0, 200));
    const [x, y] = await Promise.all([sua(kh, ds[0].id, { mac_dinh: true }), sua(kh, ds[2].id, { mac_dinh: true })]);
    ds = await so(kh.id);
    k('S18 hai lượt đặt mặc định CÙNG LÚC → vẫn đúng 1 mặc định, address khớp nó', ds.filter((d) => Number(d.mac_dinh) === 1).length === 1
      && la(x, 200) && la(y, 200) && (await address(kh.id)) === [ds.find((d) => Number(d.mac_dinh) === 1)].map((d) => [d.ma_vi_tri, d.chu, d.phuong].filter(Boolean).join(', '))[0]);
    const md = ds.find((d) => Number(d.mac_dinh) === 1);
    const conLai = ds.filter((d) => d.id !== md.id).map((d) => d.id);
    const r19 = await xoa(kh, md.id);
    ds = await so(kh.id);
    k('S19 xoá mặc định → địa chỉ id NHỎ NHẤT còn lại thành mặc định', la(r19, 200) && ds.length === 2 && Number(ds.find((d) => d.id === Math.min(...conLai)).mac_dinh) === 1
      && ds.filter((d) => Number(d.mac_dinh) === 1).length === 1, J(ds.map((d) => [d.id, d.mac_dinh])));
    for (const d of ds) await xoa(kh, d.id);
    k('S19b xoá hết → address NULL, dia_chi null', (await so(kh.id)).length === 0 && (await address(kh.id)) === null && (await toi(kh)).j.khach?.dia_chi === null);
    const sai = await sua(kh, 1, { mac_dinh: false });
    k('mac_dinh: false (bỏ mặc định) → 400 YEU_CAU_KHONG_HOP_LE', la(sai, 400, 'YEU_CAU_KHONG_HOP_LE'), moTa(sai));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S27–S29] Giữ khach.dia_chi · App cũ PUT /toi · đăng ký kèm địa chỉ');
  await chay('S27', async () => {
    const kh = await dangKy('Số 8 ngõ 74 Trường Chinh, Hà Nội');
    let ds = await so(kh.id);
    k('S29 đăng ký App kèm địa chỉ → sổ có "Nhà" mặc định', ds.length === 1 && ds[0].ten === 'Nhà' && Number(ds[0].mac_dinh) === 1 && ds[0].chu === 'Số 8 ngõ 74 Trường Chinh, Hà Nội', J(ds));
    await them(kh, { ten: 'Cơ quan', ma_vi_tri: MA });
    const t = await toi(kh);
    const md = t.j.khach?.dia_chi_ds?.find((d) => d.mac_dinh);
    k('S27 GET /toi: khach.dia_chi = dia_chi của địa chỉ mặc định; mặc định đứng đầu', !!md && t.j.khach.dia_chi === md.dia_chi && t.j.khach.dia_chi_ds[0] === md, J(t.j.khach).slice(0, 300));
    k('S48 dia_chi_ds[] mỗi dòng ĐÚNG 8 khoá (danh sách trắng, so BẰNG)', (t.j.khach?.dia_chi_ds || []).every((d) => bang(Object.keys(d),
      ['id', 'ten', 'dia_chi', 'chu', 'phuong', 'ma_vi_tri', 'ghi_chu', 'mac_dinh'])) && t.j.khach.dia_chi_ds.length === 2, J(t.j.khach?.dia_chi_ds?.[0]));
    const p1 = await goi('PUT', '/kh/toi', { dia_chi: `Số 5 Phố Mới, Hà Nội, ${MA2}` }, kh.tk, kh.ip);
    ds = await so(kh.id);
    k('S28 App cũ PUT /toi { dia_chi } → 200; địa chỉ MẶC ĐỊNH đổi theo (mã tách ra), sổ vẫn 2', la(p1, 200) && ds.length === 2 && ds[0].ma_vi_tri === MA2
      && ds[0].chu === 'Số 5 Phố Mới, Hà Nội' && p1.j.khach?.dia_chi === `${MA2}, Số 5 Phố Mới, Hà Nội`, `${moTa(p1)} ${J(ds[0])}`);
    const p2 = await goi('PUT', '/kh/toi', { ten: 'Khách Sổ', dia_chi: `${MA2}, Số 5 Phố Mới, Hà Nội` }, kh.tk, kh.ip);
    k('S28b App cũ gửi lại NGUYÊN địa chỉ đang có (kèm sửa tên) → sổ không đổi', la(p2, 200) && J(await so(kh.id)) === J(ds), moTa(p2));
    const p3 = await goi('PUT', '/kh/toi', { dia_chi: null }, kh.tk, kh.ip);
    ds = await so(kh.id);
    k('S28c PUT /toi { dia_chi: null } → xoá địa chỉ mặc định; địa chỉ còn lại thành mặc định', la(p3, 200) && ds.length === 1 && ds[0].ten === 'Cơ quan'
      && Number(ds[0].mac_dinh) === 1 && (await address(kh.id)) === MA, `${moTa(p3)} ${J(ds)}`);
    const k2 = await dangKy();
    const p4 = await goi('PUT', '/kh/toi', { dia_chi: 'Số 7 Phố Lạ, Hà Nội' }, k2.tk, k2.ip);
    ds = await so(k2.id);
    k('S28d sổ trống + PUT /toi { dia_chi } → tạo "Nhà" mặc định', la(p4, 200) && ds.length === 1 && ds[0].ten === 'Nhà' && Number(ds[0].mac_dinh) === 1, moTa(p4));
    const p5 = await goi('PUT', '/kh/toi', { ten: 'Tên Mới Hợp Lệ', dia_chi: 'Số' }, k2.tk, k2.ip);
    k('S28e PUT /toi địa chỉ 3 ký tự không mã → 400 DIA_CHI_CAN_CHU, KHÔNG ghi gì (tên giữ nguyên)', la(p5, 400, 'DIA_CHI_CAN_CHU')
      && (await db.queryOne('SELECT name FROM pos_customers WHERE id = ?', [k2.id])).name === 'Khách Sổ', moTa(p5));
    // soát lần 1 lỗi 3 (K5): địa chỉ cũ NGẮN (bước 079 / lúc tạo khách bỏ qua — không có dòng sổ); App cũ / quầy gửi lại NGUYÊN địa chỉ đang có → không chặn
    const k3 = await dangKy('Số');
    const p6 = await goi('PUT', '/kh/toi', { ten: 'Tên Đổi Được', dia_chi: 'Số' }, k3.tk, k3.ip);
    k('S28f địa chỉ cũ ngắn, không dòng sổ + App cũ gửi lại nguyên kèm sửa tên → 200, tên đổi, address giữ, sổ trống', la(p6, 200)
      && (await db.queryOne('SELECT name FROM pos_customers WHERE id = ?', [k3.id])).name === 'Tên Đổi Được' && (await address(k3.id)) === 'Số'
      && (await so(k3.id)).length === 0 && p6.j.khach?.dia_chi === 'Số', moTa(p6));
    const q6 = await goi('PUT', `/pos/v2/customers/${k3.sdt}/address`, { address: 'Số' }, tkQl);
    k('S28g quầy đường cũ PUT /:phone/address gửi lại nguyên địa chỉ ngắn → 200, không đổi gì', la(q6, 200) && (await address(k3.id)) === 'Số'
      && (await so(k3.id)).length === 0, moTa(q6));
    const q7 = await goi('PUT', `/pos/v2/customers/${k3.sdt}/address`, { address: `Số 7 Phố Mới, ${MA}` }, tkQl);
    const ds7 = await so(k3.id);
    k('S28h quầy đường cũ PUT /:phone/address có mã → "Nhà" mặc định, mã tách; address = mã ĐẦU', la(q7, 200) && ds7.length === 1 && ds7[0].ma_vi_tri === MA
      && ds7[0].chu === 'Số 7 Phố Mới' && (await address(k3.id)) === `${MA}, Số 7 Phố Mới` && q7.j.address === `${MA}, Số 7 Phố Mới`, `${moTa(q7)} ${J(ds7)}`);
    // soát lần 2 lỗi 1: so "gửi lại nguyên" sau CÙNG phép chuẩn hoá — address cũ ghi THÔ (quầy cũ không trim): khoảng trắng thừa, dạng NFD
    const k4 = await dangKy();
    await db.run('UPDATE pos_customers SET address = ? WHERE id = ?', ['Số ', k4.id]);
    const p8 = await goi('PUT', '/kh/toi', { ten: 'Tên Thô Một', dia_chi: 'Số ' }, k4.tk, k4.ip);
    const q8 = await goi('PUT', `/pos/v2/customers/${k4.sdt}/address`, { address: 'Số' }, tkQl);
    k('S28i address cũ thô "Số " → App gửi lại nguyên kèm sửa tên → 200; quầy gửi "Số" → 200; address giữ nguyên văn, sổ trống', la(p8, 200) && la(q8, 200)
      && (await db.queryOne('SELECT name FROM pos_customers WHERE id = ?', [k4.id])).name === 'Tên Thô Một' && (await address(k4.id)) === 'Số '
      && (await so(k4.id)).length === 0, `${moTa(p8)} ${moTa(q8)}`);
    const nfd = 'Huế'.normalize('NFD');
    const k5 = await dangKy();
    await db.run('UPDATE pos_customers SET address = ? WHERE id = ?', [nfd, k5.id]);
    const p9 = await goi('PUT', '/kh/toi', { ten: 'Tên Thô Hai', dia_chi: nfd }, k5.tk, k5.ip);
    k('S28j address cũ dạng NFD "Huế" (3 ký tự) → App gửi lại nguyên → 200, address giữ nguyên văn', la(p9, 200) && (await address(k5.id)) === nfd
      && (await so(k5.id)).length === 0, moTa(p9));
    const sdt = sdtMoi();
    imLang();
    const t29 = await taoKhach({ phone: sdt, name: 'Khách Tạo Thẳng', address: `Số 2 Phố Tạo, ${MA}`, created_by: 'thu' });
    noiLai();
    const id29 = (await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]))?.id;
    const ds29 = await so(id29);
    k('S29b taoKhach (mọi đường tạo khách) kèm address → "Nhà" mặc định, mã tách, address = mã ĐẦU', !t29?.loi && ds29.length === 1 && ds29[0].ma_vi_tri === MA
      && ds29[0].chu === 'Số 2 Phố Tạo' && (await address(id29)) === `${MA}, Số 2 Phố Tạo`, J(ds29));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S30–S35] Theo token: khách A không đọc / sửa / xoá / báo phí địa chỉ của B · giới hạn lượt');
  await chay('S30', async () => {
    A = await dangKy(); B = await dangKy();
    await them(B, { ten: 'Nhà B', chu: 'Số 99 Phố Riêng B', ghi_chu: 'Bí mật của B' });
    const idB = (await so(B.id))[0].id;
    const truoc = J(await so(B.id));
    const p = await sua(A, idB, { chu: 'Số 1 Phố Cướp' }), d = await xoa(A, idB), m = await sua(A, idB, { mac_dinh: true });
    k('S30 A sửa / xoá / đặt mặc định địa chỉ của B → 404 DIA_CHI_KHONG_CO; dòng B không đổi', la(p, 404, 'DIA_CHI_KHONG_CO') && la(d, 404, 'DIA_CHI_KHONG_CO')
      && la(m, 404, 'DIA_CHI_KHONG_CO') && J(await so(B.id)) === truoc, `${moTa(p)} ${moTa(d)} ${moTa(m)}`);
    k('S30b A không có dòng nào sau các lượt trên', (await so(A.id)).length === 0);
    const t = await toi(A);
    k('S31 GET /toi của A không chứa địa chỉ / ghi chú của B', la(t, 200) && !t.buf.toString().includes('Phố Riêng B') && !t.buf.toString().includes('Bí mật của B')
      && Array.isArray(t.j.khach?.dia_chi_ds) && t.j.khach.dia_chi_ds.length === 0);
    const truocBp = (await db.queryOne('SELECT COUNT(*) AS n FROM pos_giao_bao_phi')).n;
    guiAha.length = 0;
    const bp = await goi('POST', '/kh/giao/bao-phi', { dia_chi_id: idB }, A.tk, A.ip);
    k('S32 A báo phí với dia_chi_id của B → 404 DIA_CHI_KHONG_CO, không dòng báo phí, không hỏi Ahamove', la(bp, 404, 'DIA_CHI_KHONG_CO')
      && (await db.queryOne('SELECT COUNT(*) AS n FROM pos_giao_bao_phi')).n === truocBp && guiAha.length === 0, moTa(bp));
    const bpB = await goi('POST', '/kh/giao/bao-phi', { dia_chi_id: idB }, B.tk, B.ip);
    k('S32b đối chứng: B báo phí địa chỉ của chính mình → 200', la(bpB, 200) && bpB.j.dia_chi === 'Số 99 Phố Riêng B', moTa(bpB));
    const kt1 = await goi('POST', '/kh/toi/dia-chi', { ten: 'X', chu: 'Số 1 Phố Mẫu' }), kt2 = await goi('PUT', `/kh/toi/dia-chi/${idB}`, { ghi_chu: 'x' });
    const kt3 = await goi('DELETE', `/kh/toi/dia-chi/${idB}`);
    k('S33 không token → 401 KH_TOKEN_SAI (ba cửa)', [kt1, kt2, kt3].every((r) => la(r, 401, 'KH_TOKEN_SAI')), `${moTa(kt1)} ${moTa(kt2)} ${moTa(kt3)}`);
    const q = await quayThem('0999888777', { ten: 'Nhà', chu: 'Số 1 Phố Mẫu' });
    k('S42 quầy thêm địa chỉ cho SĐT chưa là khách → 404 KHACH_KHONG_TON_TAI, KHÔNG tạo khách', la(q, 404, 'KHACH_KHONG_TON_TAI')
      && !(await db.queryOne("SELECT 1 FROM pos_customers WHERE phone = '0999888777'")), moTa(q));
    const nvDoc = await quayDoc(B.sdt), nvGhi = await quayThem(B.sdt, { ten: 'NV', chu: 'Số 1 Phố Mẫu' }, tkNv), nvSua = await quaySua(B.sdt, idB, { ghi_chu: 'x' }, tkNv);
    k('S43 nhân viên KHÔNG có quyền sua_khach: đọc sổ được (200), thêm / sửa → 403', la(nvDoc, 200) && nvGhi.status === 403 && nvSua.status === 403,
      `${moTa(nvDoc)} ${moTa(nvGhi)} ${moTa(nvSua)}`);
    // S35: App gửi ghi chú đang giữ tạm lên địa chỉ mặc định → lưu, GET /toi trả lại
    const r35 = await sua(B, idB, { ghi_chu: 'Gọi trước 5 phút' });
    k('S35 PUT ghi_chu lên địa chỉ mặc định → lưu, GET /toi trả lại', la(r35, 200) && (await toi(B)).j.khach?.dia_chi_ds?.[0]?.ghi_chu === 'Gọi trước 5 phút', moTa(r35));
    // S34: trần lượt ghi theo khách — 30 lượt / giờ (đã dùng: 1 thêm + 3 lượt S30 ở A? — A dùng khách MỚI để đếm sạch)
    const L = await dangKy();
    let r = null, dau = 0;
    for (let i = 1; i <= 30; i++) { r = await sua(L, 999999, { ghi_chu: 'x' }); if (la(r, 404, 'DIA_CHI_KHONG_CO')) dau++; }
    const r31 = await sua(L, 999999, { ghi_chu: 'x' });
    k('S34 khách: lượt ghi thứ 30 trong giờ → vẫn qua cổng lượt; thứ 31 → 429 QUA_NHIEU_LAN', dau === 30 && la(r31, 429, 'QUA_NHIEU_LAN'), `${dau} · ${moTa(r31)}`);
    const L2 = await dangKy();
    const r31b = await sua({ ...L2, ip: L.ip }, 999999, { ghi_chu: 'x' });
    k('S34b khách KHÁC (cùng IP, chưa tới trần IP 120) → không bị chặn oan', la(r31b, 404, 'DIA_CHI_KHONG_CO'), moTa(r31b));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S1] Cửa quầy — không có mã vị trí trong câu trả');
  await chay('S1', async () => {
    const kh = await dangKy();
    await them(kh, { ten: 'Cơ quan', ma_vi_tri: MA, chu: 'Toà B tầng 5', ghi_chu: 'Để ở lễ tân' });
    await db.run('UPDATE pos_khach_dia_chi SET chu = ? WHERE khach_id = ?', [`Toà B ${MA2} tầng 5`, kh.id]);   // dữ liệu cũ: chữ còn mã
    const r = await quayDoc(kh.sdt);
    const d = r.j.data?.[0];
    k('S1 GET /:phone/dia-chi: không khoá ma_vi_tri; không chuỗi Plus Code nào ngoài ban_do', la(r, 200) && d && !('ma_vi_tri' in d)
      && !MAU_PLUS.test(J({ ...d, ban_do: '' })) && d.co_vi_tri === true, J(d));
    k('S1b ban_do = đường dẫn mở bản đồ theo mã (máy chủ không gọi dịch vụ bản đồ)', d?.ban_do === `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MA)}`, d?.ban_do);
    k('S1c danh sách trắng cửa quầy (so BẰNG)', d && bang(Object.keys(d), ['id', 'ten', 'chu', 'phuong', 'ghi_chu', 'mac_dinh', 'co_vi_tri', 'ban_do']), J(d && Object.keys(d)));
    const kl = await quayDoc('0999777666');
    k('S1d SĐT chưa là khách → 404 KHACH_KHONG_TON_TAI', la(kl, 404, 'KHACH_KHONG_TON_TAI'), moTa(kl));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S2 · S36–S41 · S52–S53] Báo phí từ sổ · "Giao về" chụp lúc tạo đơn');
  const donThang = async (sdt) => {
    const ma = 'SDC' + Date.now() + Math.random().toString(36).slice(2, 6);
    const r = await db.run("INSERT INTO pos_orders (code, payment_method, customer_phone, created_at) VALUES (?, 'cash', ?, ?)", [ma, sdt, getNow()]);
    return Number(r.lastInsertRowid);
  };
  const ghiChuyen = async (orderId, maBaoPhi, ghi_chu) => {
    const bp = await db.queryOne('SELECT * FROM pos_giao_bao_phi WHERE ma = ?', [maBaoPhi]);
    const tx = await db.beginTransaction();
    try {
      const kq = await gh.ghiChuyenDon(tx, { orderId, giao: { ten: 'Người Nhận', sdt: '0912345678', ghi_chu }, bp, now: getNow() });
      await tx.commit();
      return kq;
    } catch (e) { await tx.rollback(); throw e; }
  };
  const chuyen = (orderId) => db.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [orderId]);
  await chay('S36', async () => {
    const kh = await dangKy();
    await them(kh, { ten: 'Nhà', chu: 'Số 12 ngõ 74 Trường Chinh' });
    await them(kh, { ten: 'Cơ quan', ma_vi_tri: MA, chu: 'Toà B tầng 5', ghi_chu: 'Để ở lễ tân' });
    const ds = await so(kh.id), cq = ds[1];
    guiAha.length = 0;
    imLang();
    const b2 = await gh.taoBaoPhi({ dia_chi_id: cq.id }, 'ql_sdc');
    noiLai();
    const l2 = b2.ma_bao_phi && await db.queryOne('SELECT * FROM pos_giao_bao_phi WHERE ma = ?', [b2.ma_bao_phi]);
    k('S2 quầy báo phí bằng dia_chi_id (có vị trí) → gửi Ahamove = lưu = mã ĐẦU rồi chữ; dia_chi_id lưu', l2 && guiAha[0] === `${MA}, Toà B tầng 5`
      && l2.dia_chi === guiAha[0] && l2.dia_chi_id === cq.id, J({ b2, gui: guiAha }));
    const o36 = await donThang(kh.sdt);
    await ghiChuyen(o36, b2.ma_bao_phi, 'Để ở lễ tân — sửa riêng đơn này');
    const c36 = await chuyen(o36);
    k('S36 đơn của ĐÚNG khách sở hữu địa chỉ → pos_giao_chuyen.giao_ve = "Cơ quan"', c36?.giao_ve === 'Cơ quan', J(c36 && { giao_ve: c36.giao_ve }));
    const hd = await gh.giaoTrenHoaDon(o36);
    k('S36b giaoTrenHoaDon (bill): giao.giao_ve = "Cơ quan" + ghi_chu của đơn', hd?.giao_ve === 'Cơ quan' && hd.ghi_chu === 'Để ở lễ tân — sửa riêng đơn này', J(hd));
    k('S40 ghi chú sửa cho riêng đơn → lưu ở chuyến; sổ KHÔNG đổi', (await so(kh.id))[1].ghi_chu === 'Để ở lễ tân');
    await sua(kh, cq.id, { ten: 'Văn phòng' });
    k('S39 đổi tên địa chỉ SAU khi đặt → bill cũ vẫn "Cơ quan"', (await gh.giaoTrenHoaDon(o36))?.giao_ve === 'Cơ quan');
    imLang();
    const b38 = await gh.taoBaoPhi({ dia_chi_id: ds[0].id }, 'ql_sdc');
    noiLai();
    const khac = await dangKy();
    const o38 = await donThang(khac.sdt);
    await ghiChuyen(o38, b38.ma_bao_phi, '');
    k('S38 nhân viên đổi khách sau khi tính phí (đơn của khách KHÁC) → giao_ve NULL', (await chuyen(o38))?.giao_ve === null, J((await chuyen(o38))?.giao_ve));
    imLang();
    const b41 = await gh.taoBaoPhi({ dia_chi: 'Số 3 Phố Gõ Tay, Hà Nội' }, 'ql_sdc');
    noiLai();
    const o41 = await donThang(kh.sdt);
    await ghiChuyen(o41, b41.ma_bao_phi, 'g'.repeat(300));
    const c41 = await chuyen(o41);
    k('S41 đơn gõ tay (không sổ) → giao_ve NULL, ghi chú lưu như cũ (300 ký tự)', c41?.giao_ve === null && c41.ghi_chu?.length === 300
      && (await db.queryOne('SELECT dia_chi_id FROM pos_giao_bao_phi WHERE ma = ?', [b41.ma_bao_phi])).dia_chi_id === null, J({ gv: c41?.giao_ve, n: c41?.ghi_chu?.length }));
    // soát lần 1 lỗi 1: "Giao về" phải tới MỌI màn đọc chuyến — dựng qua hàm máy chủ THẬT (không bịa dữ liệu ở bài màn quầy)
    imLang();
    const dsG = await gh.danhSach().finally(noiLai);
    const t36 = dsG.find((c) => c.order_id === o36), t41 = dsG.find((c) => c.order_id === o41);
    k('S36d màn Giao hàng (danhSach → tem túi, chi tiết): thẻ đơn sổ giao_ve = "Cơ quan", đơn gõ tay giao_ve = null', t36?.giao_ve === 'Cơ quan' && t41 && t41.giao_ve === null,
      J({ t36: t36 && t36.giao_ve, t41: t41 && t41.giao_ve }));
    const dq = require(path.join(SV, 'utils', 'donQuay.js'));
    const [q36, q41] = await dq.ganThongTinDon([{ id: o36 }, { id: o41 }]);
    k('S36e 📦 Đơn (ganThongTinDon → 🛵 Theo dõi giao): giao.giao_ve = "Cơ quan"; đơn gõ tay null', q36?.giao?.giao_ve === 'Cơ quan' && q41?.giao && q41.giao.giao_ve === null,
      J({ q36: q36?.giao?.giao_ve, q41: q41?.giao?.giao_ve }));
    const ap = await goi('POST', '/kh/giao/bao-phi', { dia_chi_id: ds[0].id }, kh.tk, kh.ip);
    const oAp = await donThang(kh.sdt);
    await ghiChuyen(oAp, ap.j.ma_bao_phi, '');
    k('S37 App báo phí bằng dia_chi_id → đơn → giao_ve = "Nhà"', la(ap, 200) && (await chuyen(oAp))?.giao_ve === 'Nhà', `${moTa(ap)} ${J((await chuyen(oAp))?.giao_ve)}`);
    const ap2 = await goi('POST', '/kh/giao/bao-phi', { dia_chi: 'Số 3 Phố Cũ, Hà Nội' }, kh.tk, kh.ip);
    const oAp2 = await donThang(kh.sdt);
    await ghiChuyen(oAp2, ap2.j.ma_bao_phi, '');
    k('S52 App cũ báo phí bằng chữ (không dia_chi_id) → 200, giao_ve NULL', la(ap2, 200) && (await chuyen(oAp2))?.giao_ve === null, moTa(ap2));
    cachMot = true;
    guiAha.length = 0;
    const c1 = await goi('POST', '/kh/giao/bao-phi', { dia_chi_id: cq.id }, kh.tk, kh.ip);
    const c1b = await goi('POST', '/kh/giao/bao-phi', { dia_chi: 'Số 3 Phố Cũ, Hà Nội' }, kh.tk, kh.ip);
    cachMot = false;
    k('S53 cách 1 (gợi ý) đang bật + dia_chi_id → báo phí được, không đòi ma_goi_y', la(c1, 200) && guiAha[0] === `${MA}, Toà B tầng 5`, `${moTa(c1)} ${J(guiAha)}`);
    k('S53b (DIA-CHI-HN-1 lật ca) cách gợi ý đã bỏ: dù máy giả báo "gợi ý bật", chữ trần → 200 như cách chữ (không còn 400 DIA_CHI_PHAI_CHON_GOI_Y)', la(c1b, 200), moTa(c1b));
    const sai = await goi('POST', '/kh/giao/bao-phi', { dia_chi_id: 'abc' }, kh.tk, kh.ip);
    k('S32c dia_chi_id không phải số → 404 DIA_CHI_KHONG_CO', la(sai, 404, 'DIA_CHI_KHONG_CO'), moTa(sai));
    await db.run("INSERT INTO pos_order_items (order_id, product_name, quantity) VALUES (?, 'Trà gừng', 2)", [o36]).catch(() => null);
    const oQuay = await donThang(kh.sdt);   // đơn tại quầy (không chuyến)
    const full = await goi('GET', `/pos/v2/customers/${kh.sdt}/full`, undefined, tkNv);
    const f41 = (full.j.orders || []).find((o) => o.id === o41), fQ = (full.j.orders || []).find((o) => o.id === oQuay);
    k('S36f soát lần 2 lỗi 3: /full có co_giao — đơn giao gõ tay (giao_ve null) co_giao = 1; đơn tại quầy co_giao = 0', f41 && f41.giao_ve === null
      && Number(f41.co_giao) === 1 && fQ && Number(fQ.co_giao) === 0, J({ f41: f41 && f41.co_giao, fQ: fQ && fQ.co_giao }));
    const d36 = (full.j.orders || []).find((o) => o.id === o36);
    k('S36c GET /:phone/full (▾ Lịch sử đơn): đơn có giao_ve + mon_tom_tat', la(full, 200) && d36?.giao_ve === 'Cơ quan' && d36?.mon_tom_tat === 'Trà gừng ×2', J(d36 && { gv: d36.giao_ve, m: d36.mon_tom_tat }));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S23–S26 · S50 · S57] Nâng cấp chuỗi cũ → "Nhà" mặc định (chạy 2 lần)');
  await chay('S23', async () => {
    const buoc = thuNap(path.join(SV, 'nang_cap', '079_so_dia_chi.js'));
    if (!buoc) { k('S23 có bước nâng cấp 079_so_dia_chi.js', false); return; }
    const chen = async (phone, addr) => (await db.run("INSERT INTO pos_customers (phone, name, address, created_at) VALUES (?, 'Khách Cũ', ?, ?)", [phone, addr, getNow()])).lastInsertRowid;
    const i1 = Number(await chen(sdtMoi(), `${MA.toLowerCase()}, 12 ngõ 74 Trường Chinh`));
    const i2 = Number(await chen(sdtMoi(), `Số 4 ngõ 5 Láng Hạ, ${MA}`));
    const i3 = Number(await chen('XOA-' + Date.now(), 'Số 1 Phố Đã Xoá'));
    const i4 = Number(await chen(sdtMoi(), '   '));
    const i5 = Number(await chen(sdtMoi(), 'Số'));
    const dai = 'Số 1 Phố Dài '.padEnd(260, 'y');
    const i6 = Number(await chen(sdtMoi(), dai));
    const i7 = Number(await chen(sdtMoi(), `${MA} Số 8, ${MA2}`));
    const i8 = Number(await chen(sdtMoi(), 'Nhà😀'));   // soát lần 1 lỗi 5: 4 ký tự (JS .length = 5) — CHECK sẽ từ chối, bước phải BỎ QUA chứ không sập
    const i9 = Number(await chen(sdtMoi(), 'ab\u0000cdefgh'));   // soát lần 2 lỗi 2: CSDL đếm 2 ký tự (dừng ở NUL) — bước phải BỎ QUA chứ không sập
    const a9 = await address(i9);   // libsql đọc ra đã cắt ở NUL ("ab") — so với chính giá trị đọc trước bước
    const i10 = Number(await chen(sdtMoi(), 'Số 1\u0001 Phố  Cũ'));   // soát lần 3 lỗi 4: bước 079 làm sạch CÙNG luật với đường ghi sổ
    const khachTruoc = J(await db.query('SELECT * FROM pos_customers ORDER BY id'));
    const chayBuoc = async () => {
      const tx = await db.beginTransaction();
      try { imLang(); await buoc.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); throw e; } finally { noiLai(); }
    };
    await chayBuoc();
    await chayBuoc();
    const d1 = await so(i1), d2 = await so(i2);
    k('S23 "mã, 12 ngõ 74 Trường Chinh" → 1 dòng Nhà mặc định, mã IN HOA tách đúng', d1.length === 1 && d1[0].ten === 'Nhà' && Number(d1[0].mac_dinh) === 1
      && d1[0].ma_vi_tri === MA && d1[0].chu === '12 ngõ 74 Trường Chinh' && d1[0].sua_boi === 'nang_cap_079', J(d1));
    k('S23b mã ở CUỐI chuỗi cũ → tách ra, chữ không còn mã', d2.length === 1 && d2[0].ma_vi_tri === MA && d2[0].chu === 'Số 4 ngõ 5 Láng Hạ', J(d2));
    k('S24 chạy bước HAI lần → mỗi khách vẫn 1 dòng', d1.length === 1 && d2.length === 1);
    k('S25 khách XOA- / address toàn khoảng trắng → không dòng', (await so(i3)).length === 0 && (await so(i4)).length === 0);
    k('S26 chuỗi cũ 3 ký tự không mã → bỏ qua, address giữ nguyên', (await so(i5)).length === 0 && (await address(i5)) === 'Số');
    k('S26b chuỗi cũ "Nhà😀" (4 ký tự, JS đếm 5) → bỏ qua, bước KHÔNG sập, address giữ nguyên', (await so(i8)).length === 0 && (await address(i8)) === 'Nhà😀');
    k('S26c chuỗi cũ "ab␀cdefgh" (CSDL đếm 2) → bỏ qua, bước KHÔNG sập, address giữ nguyên', (await so(i9)).length === 0 && (await address(i9)) === a9, J(a9));
    const d10 = await so(i10);
    k('S26d chuỗi cũ "Số 1\\u0001 Phố  Cũ" → chữ sổ "Số 1 Phố Cũ" (ký tự điều khiển → khoảng trắng, gộp khoảng trắng), address giữ nguyên', d10.length === 1
      && d10[0].chu === 'Số 1 Phố Cũ' && (await address(i10)) === 'Số 1\u0001 Phố  Cũ', J(d10.map((d) => d.chu)));
    const d6 = await so(i6);
    k('S50 address cũ 260 ký tự → chép nguyên vào chữ', d6.length === 1 && d6[0].chu === dai, J(d6.map((d) => d.chu?.length)));
    const d7 = await so(i7);
    k('S23c hai mã khác nhau → không tách (ma NULL), chữ chép nguyên', d7.length === 1 && d7[0].ma_vi_tri === null && d7[0].chu === `${MA} Số 8, ${MA2}`, J(d7));
    k('S57 bước KHÔNG đổi pos_customers (so từng dòng trước / sau)', J(await db.query('SELECT * FROM pos_customers ORDER BY id')) === khachTruoc);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S47] Sao lưu → khôi phục mang sổ địa chỉ (chạy TRƯỚC khi có khách xoá TK — khi đó tệp chỉ trang sổ bị chặn đúng theo S56)');
  await chay('S47', async () => {
    const tkChu = await nhanVien('chu_sdc', 'owner');
    const docSo = () => db.query('SELECT * FROM pos_khach_dia_chi ORDER BY id');
    const truoc = await docSo();
    const x = await goi('GET', '/pos/backup/export/pos_khach_dia_chi', undefined, tkChu);
    await db.run('DELETE FROM pos_khach_dia_chi');
    const fd = new FormData();
    fd.append('file', new Blob([x.buf]), 'so_dia_chi.xlsx');
    imLang();
    const r = await fetch(goc + '/pos/backup/restore', { method: 'POST', headers: { Authorization: 'Bearer ' + tkChu, 'cf-connecting-ip': '10.9.0.1' }, body: fd })
      .finally(noiLai);
    const sau = await docSo();
    k('S47 xuất trang sổ địa chỉ → xoá sổ → khôi phục tệp đó → sổ về ĐÚNG từng dòng (mã, chữ NULL, mặc định, ghi chú)', x.status === 200 && r.status === 200
      && truoc.length > 5 && J(sau) === J(truoc), `xuất ${x.status} · khôi phục ${r.status} · ${truoc.length} → ${sau.length} dòng`);
  });

  muc('[S44–S45 · S55–S56] Xoá tài khoản / xoá khách trắng / khôi phục mang sổ');
  await chay('S44', async () => {
    const kh = await dangKy();
    await them(kh, { ten: 'Nhà', chu: 'Số 12 ngõ 74 Trường Chinh', ghi_chu: 'Cổng xanh' });
    const idDc = (await so(kh.id))[0].id;
    imLang();
    const bp = await gh.taoBaoPhi({ dia_chi_id: idDc }, 'ql_sdc');
    noiLai();
    const o = await donThang(kh.sdt);
    await ghiChuyen(o, bp.ma_bao_phi, 'Gọi trước');
    await db.run("UPDATE pos_giao_chuyen SET trang_thai = 'xong' WHERE order_id = ?", [o]);   // chuyến đã giao xong — xoá TK không bị chặn CON_DON_DANG_LAM
    await db.run('CREATE TABLE IF NOT EXISTS _sao_luu_990_pos_khach_dia_chi AS SELECT * FROM pos_khach_dia_chi WHERE 0');
    await db.run('INSERT INTO _sao_luu_990_pos_khach_dia_chi SELECT * FROM pos_khach_dia_chi WHERE khach_id = ?', [kh.id]);
    imLang();
    const kq = await xtk.xoaTaiKhoan(await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [kh.id]));
    noiLai();
    k('S44 xoá tài khoản → 0 dòng sổ ở bảng thật + bản _sao_luu_', kq.daXoa === true && (await so(kh.id)).length === 0
      && (await db.queryOne('SELECT COUNT(*) AS n FROM _sao_luu_990_pos_khach_dia_chi WHERE khach_id = ?', [kh.id])).n === 0, J(kq));
    k('S44b chuyến cũ: giao_ve xoá trắng', (await chuyen(o))?.giao_ve === null, J((await chuyen(o))?.giao_ve));
    // S45: file sao lưu cũ mang sổ của khách đã xoá → khôi phục (giả: chèn lại dòng) → chayLaiAnDanh xoá lại, kể cả khi dòng khách đã là XOA-
    const now = getNow();
    await db.run("INSERT INTO pos_khach_dia_chi (khach_id, ten, chu, mac_dinh, tao_luc, sua_luc) VALUES (?, 'Nhà', 'Số 12 ngõ 74 Trường Chinh', 1, ?, ?)", [kh.id, now, now]);
    const tx = await db.beginTransaction();
    try { await xtk.chayLaiAnDanh(tx, ['pos_khach_dia_chi']); await tx.commit(); } catch (e) { await tx.rollback(); throw e; }
    k('S45 khôi phục file mang sổ của khách đã xoá TK (dòng khách đã XOA-) → chayLaiAnDanh xoá lại', (await so(kh.id)).length === 0);
    const chan = await xtk.thieuTrangKhach(['pos_khach_dia_chi'], new Set());
    k('S56 file mang trang sổ mà THIẾU trang Khách hàng (đã có khách xoá TK) → bị chặn', !!chan && chan.bang.includes('pos_khach_dia_chi'), J(chan));
    const ids = new Set((await db.query('SELECT id FROM pos_customers')).map((r) => Number(r.id)));
    const qua = await xtk.thieuTrangKhach(['pos_customers', 'pos_khach_dia_chi'], ids);
    k('S56b có trang Khách hàng đủ → không chặn', qua === null, J(qua));
    // S55: quầy xoá đăng ký nhầm kèm khách "trắng" có sổ → xoá được, không dòng sổ mồ côi
    const sdt = sdtMoi();
    const dk = await goi('POST', '/pos/registrations', { phone: sdt, name: 'Khách Nhập Nhầm' }, tkQl);
    const idK = (await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]))?.id;
    const q = await quayThem(sdt, { ten: 'Nhà', chu: 'Số 1 Phố Nhầm, Hà Nội' });
    const idDk = (await db.queryOne('SELECT id FROM pos_registrations WHERE phone = ?', [sdt]))?.id;
    const x = await goi('DELETE', `/pos/registrations/${idDk}`, {}, tkQl);
    k('S55 xoá đăng ký nhầm: khách trắng có sổ → xoá được khách, không còn dòng sổ', la(dk, 200) && la(q, 201) && la(x, 200) && x.j.xoa_khach === true
      && (await so(idK)).length === 0, `${moTa(dk)} ${moTa(q)} ${moTa(x)} ${J(x.j.xoa_khach)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  // SDC-MA-1 (chủ quán 11.12): quầy dán mã vị trí vào chữ khi THÊM / SỬA sổ → máy chủ TÁCH mã làm vị trí (thư thử Ahamove 11.12 ca 4, 5 — mã bị cắt, phí lệch 5,9 km)
  muc('[M1–M8] SDC-MA-1 — quầy dán mã vị trí vào sổ: tách làm VỊ TRÍ, không xoá im lặng');
  const LOI_MA_QUAY = 'Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)';
  const mot = async (khachId, id) => (await so(khachId)).find((d) => d.id === id);
  const sach = (r) => (la(r, 201) || la(r, 200)) && !MAU_PLUS.test(J((r.j.data || []).map((d) => ({ ...d, ban_do: '' }))));
  await chay('M1', async () => {
    const kh = await dangKy();
    const r = await quayThem(kh.sdt, { ten: 'Nhà', chu: `Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội, ${MA}` });
    const d = (await so(kh.id))[0];
    k('M1 quầy THÊM chữ có mã ở CUỐI → 201; ma_vi_tri = mã, chữ còn lại không mã', la(r, 201) && d?.ma_vi_tri === MA && d.chu === 'Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội', `${moTa(r)} ${J(d)}`);
    k('M1b câu trả quầy: co_vi_tri = true, KHÔNG chuỗi Plus Code nào ngoài ban_do', sach(r) && r.j.data?.[0]?.co_vi_tri === true, J(r.j.data));
    k('M7c địa chỉ đầu (tự mặc định) có mã → address = mã ĐẦU rồi chữ', (await address(kh.id)) === `${MA}, Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội`, await address(kh.id));
    guiAha.length = 0;
    imLang();
    const bp = await gh.taoBaoPhi({ dia_chi_id: d.id }, 'ql_sdc');
    noiLai();
    k('M7 báo phí dia_chi_id của địa chỉ quầy vừa lưu → gửi Ahamove (giả) "<mã>, <chữ>" — mã ĐẦU', !!bp.ma_bao_phi && guiAha[0] === `${MA}, Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội`, J({ bp, gui: guiAha }));
    const r2 = await quayThem(kh.sdt, { ten: 'Cơ quan', chu: `${MA2}, 5 Ngách 2 Ngõ 165 Cầu Giấy` });
    const d2 = (await so(kh.id))[1];
    k('M2 quầy THÊM chữ có mã ở ĐẦU → mã tách, chữ "5 Ngách 2 Ngõ 165 Cầu Giấy"', la(r2, 201) && d2?.ma_vi_tri === MA2 && d2.chu === '5 Ngách 2 Ngõ 165 Cầu Giấy', `${moTa(r2)} ${J(d2)}`);
    k('M7b thêm địa chỉ thứ 2 có mã → mặc định KHÔNG đổi, address giữ địa chỉ đầu', d2 && Number(d2.mac_dinh) === 0
      && (await address(kh.id)) === `${MA}, Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội`, await address(kh.id));
    const r3 = await quayThem(kh.sdt, { ten: 'Khác', chu: `Số 3 ngõ 5, ${MA.toLowerCase()}, Láng Hạ` });
    const d3 = (await so(kh.id))[2];
    k('M3 mã ở GIỮA, chữ thường → mã IN HOA, chữ "Số 3 ngõ 5, Láng Hạ"', la(r3, 201) && d3?.ma_vi_tri === MA && d3.chu === 'Số 3 ngõ 5, Láng Hạ', `${moTa(r3)} ${J(d3)}`);
    const r3b = await quayThem(kh.sdt, { ten: 'Chỉ mã', chu: ` ${MA2} ` });
    const d3b = (await so(kh.id))[3];
    k('M3b chỉ dán mã, không chữ → 201 (có vị trí, chữ không bắt buộc)', la(r3b, 201) && d3b?.ma_vi_tri === MA2 && d3b.chu === null, `${moTa(r3b)} ${J(d3b)}`);
  });
  await chay('M4', async () => {
    const kh = await dangKy();
    const r = await quayThem(kh.sdt, { ten: 'Nhà', chu: 'Số 9 Phố Huế, Hà Nội' });
    const d = (await so(kh.id))[0];
    const r2 = await quayThem(kh.sdt, { ten: 'Khác', chu: 'Phố' });
    k('M4 không mã → luật cũ: lưu chữ, ma_vi_tri NULL; chữ < 5 ký tự → 400 DIA_CHI_CAN_CHU', la(r, 201) && d?.ma_vi_tri === null && d.chu === 'Số 9 Phố Huế, Hà Nội'
      && la(r2, 400, 'DIA_CHI_CAN_CHU'), `${moTa(r)} ${moTa(r2)} ${J(d)}`);
  });
  await chay('M5', async () => {
    const kh = await dangKy();
    await quayThem(kh.sdt, { ten: 'Nhà', chu: 'Số 9 Phố Huế, Hà Nội' });
    const truoc = J(await so(kh.id));
    const sai = ['Số 8 ngõ 74, XRXQ+RC', 'Số 8 ngõ 74, PG7XRXQ+RC', 'Số 8 ngõ 74, 7PG7XRXQ+', `${MA} Số 8, ${MA2}`, 'Số 8 ngõ 74, PG7XRXQ+', 'Số 8 ngõ 74, XRXQ+R', 'số 8 ngõ 74, pg7xrxq+'];
    const kq = [];
    for (const chu of sai) kq.push(await quayThem(kh.sdt, { ten: 'Sai', chu }));
    const id = (await so(kh.id))[0].id;
    for (const chu of sai) kq.push(await quaySua(kh.sdt, id, { chu }));
    k('M5 mã nửa vời (rút gọn, 7 ký tự, cụt, 7 ký tự cụt, rút gọn cụt, chữ thường) / hai mã khác nhau — THÊM lẫn SỬA → 400 MA_VI_TRI_SAI + lời "dán đủ mã"', kq.every((r) => la(r, 400, 'MA_VI_TRI_SAI') && r.j.error === LOI_MA_QUAY),
      kq.map((r) => moTa(r) + ' ' + (r.j.error || '')).join(' | '));
    k(`M5b sổ KHÔNG đổi sau ${kq.length} lần gửi mã sai`, J(await so(kh.id)) === truoc);
  });
  await chay('M6', async () => {
    const kh = await dangKy();
    await them(kh, { ten: 'Cơ quan', ma_vi_tri: MA, chu: 'Toà B' });
    const d = (await so(kh.id))[0];
    const r = await quaySua(kh.sdt, d.id, { chu: 'Toà B tầng 5, ngõ 74 Trường Chinh' });
    const d1 = await mot(kh.id, d.id);
    k('M6 quầy SỬA địa chỉ App có vị trí, chữ mới KHÔNG mã → vị trí GIỮ nguyên, chữ đổi', la(r, 200) && d1?.ma_vi_tri === MA && d1.chu === 'Toà B tầng 5, ngõ 74 Trường Chinh', `${moTa(r)} ${J(d1)}`);
    const r2 = await quaySua(kh.sdt, d.id, { chu: `Toà C, ${MA2}` });
    const d2 = await mot(kh.id, d.id);
    k('M6b quầy SỬA chữ CÓ mã mới → vị trí THAY bằng mã mới, chữ không mã; address = mã mới ĐẦU', la(r2, 200) && d2?.ma_vi_tri === MA2 && d2.chu === 'Toà C'
      && (await address(kh.id)) === `${MA2}, Toà C` && sach(r2), `${moTa(r2)} ${J(d2)}`);
  });
  await chay('M9', async () => {
    const [kA, kB] = [await dangKy(), await dangKy()];
    const hopLe = ['Km 9+500 QL1A, Hà Nội', 'Toà CFGH+ Hà Nội', 'Căn 2229+ 2230 chợ Mơ', 'Ki ốt 2223+2224 chợ Mơ', 'Ngõ 22+24 Láng Hạ', 'Nhà 12345+67 Láng Hạ'];
    const kq = [];
    for (const [i, chu] of hopLe.entries()) kq.push(await quayThem((i < 5 ? kA : kB).sdt, { ten: 'Khác', chu }));
    const ds = [...await so(kA.id), ...await so(kB.id)];
    k('M9 K5 chữ hợp lệ có dấu "+" (không phải mã) → 201, lưu nguyên chữ, không vị trí', kq.every((r) => la(r, 201)) && ds.length === hopLe.length
      && ds.every((d, i) => d.chu === hopLe[i] && d.ma_vi_tri === null), kq.map(moTa).join(' | '));
    const kC = await dangKy();
    const p1 = await quayThem(kC.sdt, { ten: 'Nhà', chu: ', Số 9 Phố Huế, ' }), p2 = await quayThem(kC.sdt, { ten: 'Khác', chu: ',,,,,' });
    const dC = (await so(kC.id))[0];
    k('M10 quầy chữ KHÔNG mã → luật cũ bỏ phẩy / khoảng trắng hai đầu: lưu "Số 9 Phố Huế"; ",,,,," → 400 DIA_CHI_CAN_CHU', la(p1, 201) && dC?.chu === 'Số 9 Phố Huế'
      && la(p2, 400, 'DIA_CHI_CAN_CHU'), `${moTa(p1)} ${moTa(p2)} ${J(dC)}`);
    const d1 = await quayThem(kC.sdt, { ten: 'Dài', chu: `${'a'.repeat(290)} ${MA}` }), d2 = await quayThem(kC.sdt, { ten: 'Dài', chu: `${'a'.repeat(200)} XRXQ+R` });
    k('M11 chữ quầy quá dài (302 ký tự có mã đầy đủ · 207 ký tự có mảnh mã) → 400 DIA_CHI_QUA_DAI (độ dài báo TRƯỚC phép soi mã)', la(d1, 400, 'DIA_CHI_QUA_DAI')
      && la(d2, 400, 'DIA_CHI_QUA_DAI'), `${moTa(d1)} ${moTa(d2)}`);
  });
  await chay('M8', async () => {
    guiAha.length = 0;
    imLang();
    const bp = await gh.taoBaoPhi({ dia_chi: 'Số 2 ngõ 3 Láng Hạ, 7PG7XVW3+3Q' }, 'ql_sdc');
    noiLai();
    k('M8 K5 "+ Địa chỉ khác" (gõ một lần) vẫn giữ mã → gửi Ahamove mã ĐẦU', !!bp.ma_bao_phi && guiAha[0] === '7PG7XVW3+3Q, Số 2 ngõ 3 Láng Hạ', J(guiAha));
    const kh = await dangKy();
    const r = await them(kh, { ten: 'Nhà', chu: `Số 4 ngõ 5 Láng Hạ, ${MA}` });
    const d = (await so(kh.id))[0];
    k('M8b K5 App gửi chữ có mã mà KHÔNG ma_vi_tri → như cũ (bỏ mã khỏi chữ, không vị trí) — App không đổi', la(r, 200) && d?.ma_vi_tri === null && d.chu === 'Số 4 ngõ 5 Láng Hạ', `${moTa(r)} ${J(d)}`);
    const r8c = await them(kh, { ten: 'Khác', chu: 'Số 6 ngõ 5 Láng Hạ, PG7XRXQ+' });
    k('M8c K5 App gửi chữ có mảnh mã cụt (không ma_vi_tri) → 200 như cũ — phép mã nửa vời CHỈ ở quầy', la(r8c, 200), moTa(r8c));
  });

  muc('[S23] OTP-QUAY-2: nhân viên cấp mã cho số MỚI — trần 30 mã / người / ngày (vì vậy bài lấy mã qua bước ghi của chủ quán)');
  await chay('S23', async () => {
    const lan = [];
    for (let i = 0; i < 31; i++) lan.push(await goi('POST', '/pos/kh/cap-ma', { sdt: sdtMoi() }, tkNv));
    k('S23 nhân viên: mã thứ 1–30 trong ngày → 200, mã thứ 31 → 429 QUA_GIOI_HAN_CAP_MA', lan.slice(0, 30).every((r) => la(r, 200)) && la(lan[30], 429, 'QUA_GIOI_HAN_CAP_MA'),
      `${lan.filter((r) => la(r, 200)).length}×200 · lần 31 ${moTa(lan[30])}`);
  });

  muc('[S22] Không gọi dịch vụ bản đồ / mạng ngoài');
  k('S22 cả bài: 0 lời gọi https / fetch ra ngoài máy (Ahamove là module giả)', goiNgoai.length === 0, J(goiNgoai.slice(0, 5)));

  sv.close();
  console.log(`\n${hong ? C.do : C.xanh}${C.dam}SO-DIA-CHI-1 (máy chủ): ${dat} đạt · ${hong} hỏng${C.het}`);
  return hong;
}

main().then((h) => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } process.exit(h ? 1 : 0); },
  (e) => { noiLai(); console.log('SẬP: ' + (e.stack || e)); process.exit(2); });
