#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHOA-KH-1 — chủ quán khoá / đình chỉ / mở / xoá tài khoản khách: chỉ chủ quán + PIN · nhật ký chỉ-thêm · App bị chặn ở MỘT chỗ ·
 *  quầy bán như khách lẻ (máy chủ chặn) · đình chỉ tự hết hạn · xoá dùng ĐÚNG hàm XOA-TK-1 · nhân viên không thấy lý do · sao lưu.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (viec/KHOA-KH-1 1b681e8: chưa có bảng pos_khoa_khach, chưa có cửa /api/pos/khoa-khach). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_KHOAKH1.js [--may-chu <thư mục server>]
 *
 *  Khuôn thu_XOATK1.js + thu_BOMANCU1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC).
 *  Cổng QR giả (payOS) để thử tiền về sau khi khoá. Mọi cửa App có token lấy từ PHẦN MÁY ĐỌC của HOP_DONG_API_KH.md — không liệt kê tay (K4).
 *  So HTTP status + `code`, không dò lời báo. Mã ca (N1, N7…) khớp bảng ca của viec/KHOA-KH-1/ke_hoach.md mục 7.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHO_GOC = path.join(MAY_CHU, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoakh1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_khoakh1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_khoakh1_kh_' + ngauNhien();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_khoakh1';
process.env.GUI_MA_KHACH = 'gia';
const KHOA_QR = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA_QR.id; process.env.PAYOS_API_KEY = KHOA_QR.api; process.env.PAYOS_CHECKSUM_KEY = KHOA_QR.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.khoakh1.local/tra-ve';
delete process.env.CONG_QR;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
const doc = (f) => { try { return fs.readFileSync(path.join(KHO_GOC, f), 'utf8'); } catch { return ''; } };
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA_QR.ck).update(s).digest('hex');
const PIN_CHU = '2468';

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  // cổng QR giả — tạo phiên payOS
  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;

  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  const gan = (duong, tep) => { try { app.use(duong, require(tep)); } catch (e) { noiLai(); console.log(`  (không nạp được ${path.relative(MAY_CHU, tep)}: ${e.message.split('\n')[0]})`); imLang(); } };
  gan('/api/pos/khoa-khach', path.join(MAY_CHU, 'khoa_khach', 'duong.js'));
  for (const [d, f] of [['kh', 'kh/quay.js'], ['customers', 'customers.js'], ['v2/customers', 'customers-v2.js'], ['wallets', 'wallets.js'], ['orders', 'orders.js'],
    ['gift-card', 'gift-card.js'], ['signup-codes', 'signup-codes.js'], ['loyalty', 'loyalty.js'], ['membership', 'membership.js'], ['users', 'users.js']]) gan('/api/pos/' + d, R(f));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/payos/webhook', tt.webhook);
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const guiMa = require(path.join(MAY_CHU, 'utils', 'guiMaKhach.js'));
  const { capMaQuay } = require(path.join(MAY_CHU, 'utils', 'maKhach.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Nhân viên: chủ quán (mật khẩu + PIN chủ quán), quản lý có ĐỦ mọi ★ quyền thêm, nhân viên ──
  const taoNv = async (ten, vai) => Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
    [ten, bcrypt.hashSync(ten + '_mk', 4), ten, vai])).lastInsertRowid);
  const ve = async (uid) => jwt.sign({ userId: uid, pv: Number((await db.queryOne('SELECT phien_so FROM pos_users WHERE id = ?', [uid]))?.phien_so) || 0 }, KHOA_NV, { expiresIn: '1h' });
  const idChu = await taoNv('chu', 'owner'), idQl = await taoNv('ql', 'manager'), idNv = await taoNv('nv', 'staff'), idQl2 = await taoNv('ql2', 'manager');
  let maQt = [];
  try { maQt = require(path.join(MAY_CHU, 'utils', 'quyenThem.js')).QUYEN_THEM.map((q) => q.ma); } catch { /* bản không có ★ quyền */ }
  await db.run('UPDATE pos_users SET quyen_them = ? WHERE id = ?', [maQt.join(','), idQl]);
  await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(PIN_CHU, 10), getNow()]);
  const chu = await ve(idChu), ql = await ve(idQl), nv = await ve(idNv);
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['flash_enabled', 'false'], ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(a, b);
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sp[0].id]);
  const mon = () => ({ product_id: sp[0].id, sx_product_type: sp[0].sx_product_type, sx_product_id: sp[0].sx_product_id, quantity: 1 });

  let soIp = 0;
  const goi = async (method, url, body, o = {}) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    headers['X-Forwarded-For'] = o.ip || `10.9.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}`;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number(Object.values((await db.queryOne(sql, p)) || { n: 0 })[0] ?? 0);
  const soDu = (sdt) => so('SELECT COALESCE((SELECT balance FROM pos_wallets WHERE phone = ?), 0) AS n', [sdt]);
  const soDong = (id, viec) => so(`SELECT COUNT(*) AS n FROM pos_khoa_khach WHERE khach_id = ?${viec ? ' AND viec = ?' : ''}`, viec ? [id, viec] : [id]).catch(() => -1);
  const vet = async (sdt) => JSON.stringify(await Promise.all([
    'SELECT COUNT(*) AS n FROM pos_orders', 'SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', 'SELECT COALESCE(SUM(balance), 0) AS n FROM pos_wallets WHERE phone = ?',
    'SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ?', 'SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?',
    'SELECT COUNT(*) AS n FROM pos_membership_purchases WHERE customer_phone = ?', 'SELECT COUNT(*) AS n FROM pos_phien_thanh_toan',
  ].map((q) => so(q, q.includes('?') ? [sdt] : []))));
  const khoa = (id, than, tk = chu) => goi('POST', `/pos/khoa-khach/${id}/khoa`, { pin: PIN_CHU, ly_do: 'thử khoá', ...than }, { tk });
  const mo = (id, than, tk = chu) => goi('POST', `/pos/khoa-khach/${id}/mo`, { pin: PIN_CHU, ...than }, { tk });
  const xoa = (id, than, tk = chu) => goi('POST', `/pos/khoa-khach/${id}/xoa`, { pin: PIN_CHU, ly_do: 'khách nhờ xoá', xac_nhan: 'XOA', ...than }, { tk });
  const xem = (id, tk = chu) => goi('GET', `/pos/khoa-khach/${id}`, undefined, { tk });
  const donTien = (sdt, them = {}) => goi('POST', '/pos/orders', { customer_phone: sdt, items: [mon()], payment_method: 'cash', cash_amount: 25000,
    cash_received: 25000, change_amount: 0, ...them }, { tk: chu });

  // ── Khách ──
  let soSdt = 0;
  const sdtMoi = () => '09' + String(63000000 + (++soSdt)).padStart(8, '0');
  const khachQuay = async (napVi = 0, me = null) => {
    const sdt = sdtMoi();
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, parent_phone, created_at) VALUES (?, ?, ?, ?)', [sdt, 'Khách ' + sdt, me, getNow()])).lastInsertRowid);
    if (napVi) await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: napVi }, { tk: chu });
    return { sdt, id };
  };
  const khachApp = async (mk) => {
    const sdt = sdtMoi();
    const ma = String((await goi('POST', '/pos/kh/cap-ma', { sdt }, { tk: nv })).j.ma);
    let tk = (await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma, ten: 'Khách App ' + soSdt, xung_ho: 'chi' })).j.token;
    if (mk) tk = (await goi('PUT', '/kh/mat-khau', { mat_khau_moi: mk }, { tk })).j.token;
    return { sdt, id: Number((await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]))?.id), tk, mk };
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T] phép tính thuần — server/khoa_khach/tinh.js');
  await chay('T', async () => {
    let T = null;
    try { T = require(path.join(MAY_CHU, 'khoa_khach', 'tinh.js')); } catch { /* chưa có */ }
    k('T0 có server/khoa_khach/tinh.js xuất chuanHan, chuanLyDo', !!T && typeof T.chuanHan === 'function' && typeof T.chuanLyDo === 'function');
    if (!T) return;
    const H = (x, h = '2026-12-24') => JSON.stringify(T.chuanHan(x, h));
    k('T1 ô ngày trống / null / dấu cách → { den: null } (khoá tới khi mở)', [undefined, null, '', '   '].every((x) => H(x) === '{"den":null}'), H(''));
    k('T2 hôm nay 2026-12-24 → den 2026-12-25T00:00:00 (khoá HẾT ngày chọn)', H('2026-12-24') === '{"den":"2026-12-25T00:00:00"}', H('2026-12-24'));
    k('T3 qua tháng / năm: 2026-12-31 → 2027-01-01T00:00:00; 2027-02-28 → 2027-03-01T00:00:00', H('2026-12-31') === '{"den":"2027-01-01T00:00:00"}'
      && H('2027-02-28') === '{"den":"2027-03-01T00:00:00"}', H('2026-12-31') + ' ' + H('2027-02-28'));
    k('T4 hôm qua / ngày không có thật / sai dạng / không phải chuỗi → HAN_KHONG_HOP_LE', ['2026-12-23', '2027-02-30', '24/12/2026', '2026-12-24T10:00:00', 20261225]
      .every((x) => H(x) === '{"loi":"HAN_KHONG_HOP_LE"}'), ['2026-12-23', '2027-02-30', '24/12/2026'].map((x) => H(x)).join(' '));
    const L = (x) => JSON.stringify(T.chuanLyDo(x));
    k('T5 lý do: trống / dấu cách / không phải chuỗi / 201 ký tự → LY_DO_KHONG_HOP_LE', [undefined, '', '    ', 12, 'a'.repeat(201)].every((x) => L(x) === '{"loi":"LY_DO_KHONG_HOP_LE"}'));
    k('T6 lý do: cắt dấu cách hai đầu; đúng 200 ký tự nhận', L('  gian lận  ') === '{"lyDo":"gian lận"}' && L('a'.repeat(200)) === JSON.stringify({ lyDo: 'a'.repeat(200) }), L('  gian lận  '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] gieo khách + phiên TRƯỚC khi khoá');
  const A = await khachApp('matkhau-cua-A1');
  await goi('POST', '/pos/wallets/topup', { phone: A.sdt, amount: 50000 }, { tk: chu });
  await goi('POST', '/pos/thanh-toan/pin', { phone: A.sdt, pin: '1357', pin_lai: '1357' }, { tk: chu });
  const donCuA = (await donTien(A.sdt)).j.order;
  const N = await khachApp('matkhau-cua-N1');
  const M = await khachQuay(40000), Cc = await khachQuay(0, M.sdt);
  await goi('POST', '/pos/thanh-toan/pin', { phone: M.sdt, pin: '1357', pin_lai: '1357' }, { tk: chu });
  const P = await khachQuay(50000);
  await goi('POST', '/pos/thanh-toan/pin', { phone: P.sdt, pin: '1357', pin_lai: '1357' }, { tk: chu });
  const Q = await khachQuay();
  const D = await khachApp();
  await goi('POST', '/pos/wallets/topup', { phone: D.sdt, amount: 30000 }, { tk: chu });
  const M2 = await khachQuay(10000), C2 = await khachQuay(0, M2.sdt);
  const E = await khachQuay(), E2 = await khachQuay(), U = await khachQuay();
  const S = await khachApp('matkhau-cua-S1');
  await goi('POST', '/pos/wallets/topup', { phone: S.sdt, amount: 20000 }, { tk: chu });
  const phienP = (await goi('POST', '/pos/thanh-toan/phien', { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357', don: { customer_phone: P.sdt, items: [mon()] } }, { tk: chu })).j.phien;
  const phienQ = (await goi('POST', '/pos/thanh-toan/phien', { cach: 'payos', don: { customer_phone: Q.sdt, items: [mon()] } }, { tk: chu })).j.phien;
  if (phienQ?.id) {
    await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tien_trinh_quay, tao_luc) VALUES ('APPKK1', ?, 'kk1', 'bk1', '{"dong":[]}', ?, 0, '', ?)`,
      [Q.sdt, phienQ.id, getNow()]);
  }
  k('G1 gieo đủ: khách App A, N, D, S có token; donCuA; phiên ví của P và phiên QR (App) của Q đã tạo', !!(A.tk && N.tk && D.tk && S.tk && donCuA?.id && phienP?.id && phienQ?.id),
    JSON.stringify({ A: !!A.tk, donCuA: donCuA?.id, phienP: phienP?.id, phienQ: phienQ?.id }));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5-6] dữ liệu cũ: chưa có dòng khoá nào → mọi khách không khoá');
  await chay('K5-6', async () => {
    k('K5-6a có bảng pos_khoa_khach (bước nâng cấp) và đang rỗng', (await so('SELECT COUNT(*) AS n FROM pos_khoa_khach').catch(() => -1)) === 0);
    const ds = (await goi('GET', '/pos/v2/customers', undefined, { tk: nv })).j.customers || [];
    k('K5-6b GET /v2/customers: mọi dòng có khoa === false', ds.length > 5 && ds.every((c) => c.khoa === false), `${ds.length} dòng · ${ds.filter((c) => c.khoa !== false).length} sai`);
    const r = await donTien(N.sdt);
    k('K5-6c đơn quầy khách thường → 200', la(r, 200), moTa(r));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N1–N2] chỉ chủ quán + PIN chủ quán');
  await chay('N1', async () => {
    for (const [ai, tk] of [['nhân viên', nv], ['quản lý có ĐỦ ★ quyền thêm', ql]]) {
      const rs = [await xem(A.id, tk), await khoa(A.id, {}, tk), await mo(A.id, {}, tk), await xoa(A.id, {}, tk)];
      k(`N1 ${ai}: GET / khoá / mở / xoá → cả bốn 403 CHI_CHU_QUAN, không dòng nhật ký`, rs.every((r) => la(r, 403, 'CHI_CHU_QUAN')) && (await soDong(A.id)) === 0,
        rs.map(moTa).join(' | ') + ` · dòng ${await soDong(A.id)}`);
    }
    k('N1c quản lý thật sự có qt_xoa_tk_khach (ca trên không đỏ vì thiếu quyền)', maQt.includes('qt_xoa_tk_khach'));
    const r = await xem(999999);
    k('N1d chủ quán GET khách không có → 404 KHONG_TIM_THAY_KHACH', la(r, 404, 'KHONG_TIM_THAY_KHACH'), moTa(r));
  });
  await chay('N2', async () => {
    const r = await khoa(A.id, { pin: '9999' });
    k('N2 chủ quán sai PIN → 400 PIN_CHU_QUAN_SAI, không khoá, không dòng', la(r, 400, 'PIN_CHU_QUAN_SAI') && (await soDong(A.id)) === 0, moTa(r));
    await db.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL WHERE id = 1');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N17] lý do bắt buộc + ô hạn');
  await chay('N17', async () => {
    const chan = [];
    for (const ly of [undefined, '', '     ', 'x'.repeat(201)]) chan.push(await khoa(A.id, { ly_do: ly }));
    k('N17a lý do thiếu / rỗng / dấu cách / 201 ký tự → 400 LY_DO_KHONG_HOP_LE, không dòng', chan.every((r) => la(r, 400, 'LY_DO_KHONG_HOP_LE')) && (await soDong(A.id)) === 0,
      chan.map(moTa).join(' | '));
    const homQua = (await db.queryOne("SELECT date(?, '-1 day') AS d", [getToday()])).d;
    const r = await khoa(A.id, { den_ngay: homQua });
    k('N17b hạn = hôm qua → 400 HAN_KHONG_HOP_LE, không dòng', la(r, 400, 'HAN_KHONG_HOP_LE') && (await soDong(A.id)) === 0, moTa(r));
    const homNay = await khoa(A.id, { den_ngay: getToday(), ly_do: 'y'.repeat(200) });
    const mai = (await db.queryOne("SELECT date(?, '+1 day') AS d", [getToday()])).d + 'T00:00:00';
    const d1 = await db.queryOne('SELECT * FROM pos_khoa_khach WHERE khach_id = ? ORDER BY id DESC LIMIT 1', [A.id]).catch(() => null);
    k('N17c hạn = hôm nay, lý do đúng 200 ký tự → 200, dòng khoa den = mai 00:00, nguoi = chu', la(homNay, 200) && d1?.viec === 'khoa' && d1?.den === mai && d1?.nguoi === 'chu'
      && d1?.ly_do === 'y'.repeat(200), `${moTa(homNay)} · ${JSON.stringify(d1 && { viec: d1.viec, den: d1.den, nguoi: d1.nguoi })} · mai ${mai}`);
    const lai = await khoa(A.id, { ly_do: '  khách gian lận thử  ' });
    const d2 = await db.queryOne('SELECT * FROM pos_khoa_khach WHERE khach_id = ? ORDER BY id DESC LIMIT 1', [A.id]).catch(() => null);
    k('N17d khoá lại khi đang khoá, bỏ trống hạn = dòng MỚI den null, lý do đã cắt (đổi hạn / lý do)', la(lai, 200) && d2?.den === null && d2?.ly_do === 'khách gian lận thử'
      && (await soDong(A.id, 'khoa')) === 2, `${moTa(lai)} · ${JSON.stringify(d2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N4–N6] App bị chặn — mọi cửa có token, đăng nhập, xin mã, cấp mã');
  await chay('N5', async () => {
    const md = doc('HOP_DONG_API_KH.md');
    let HD = null;
    try {
      const j = md.slice(md.indexOf('<!-- HOP_DONG_MAY_DOC -->'), md.indexOf('<!-- HET HOP_DONG_MAY_DOC -->'));
      HD = JSON.parse(j.slice(j.indexOf('```json') + 7, j.lastIndexOf('```')));
    } catch { /* không đọc được */ }
    const cua = (HD?.cua || []).filter((c) => c.token === true || c.token === 'tuy_chon');
    const sai = [];
    for (const c of cua) {
      const r = await goi(c.pt, '/kh' + c.duong.replace(':id', '999999').replace(':ma', 'KHONGCO'), c.pt === 'GET' ? undefined : {}, { tk: A.tk });
      if (!la(r, 403, 'TK_BI_KHOA') || !('khoa_den' in r.j)) sai.push(`${c.pt} ${c.duong} ${moTa(r)}`);
    }
    k(`N5 token cấp TRƯỚC khi khoá → MỌI cửa App có token (${cua.length} cửa từ phần máy đọc) 403 TK_BI_KHOA + khoa_den`, cua.length >= 38 && sai.length === 0,
      sai.slice(0, 5).join(' | ') + (sai.length > 5 ? ` … (${sai.length})` : ''));
    const menu = await goi('GET', '/kh/menu');
    k('N5b K5: /menu KHÔNG token → vẫn 200', la(menu, 200), moTa(menu));
  });
  await chay('N6', async () => {
    const dung = await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: A.sdt, mat_khau: A.mk });
    k('N6a mật khẩu ĐÚNG của khách khoá → 403 TK_BI_KHOA, không token', la(dung, 403, 'TK_BI_KHOA') && !dung.j.token, moTa(dung));
    const sai = await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: A.sdt, mat_khau: 'sai-mat-khau-99' });
    k('N6b mật khẩu SAI → vẫn MAT_KHAU_SAI (không lộ "bị khoá")', sai.j.code === 'MAT_KHAU_SAI', moTa(sai));
    imLang();
    const { ma } = await capMaQuay(A.sdt, 'thu', '10.0.0.9');   // mã cấp TRƯỚC lúc khoá (đường quầy nay bị chặn — N6e)
    noiLai();
    const xmSai = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt: A.sdt, ma: String(ma) === '000000' ? '111111' : '000000' });
    k('N6d mã SAI (mã đúng còn hạn) → vẫn MA_SAI', xmSai.j.code === 'MA_SAI', moTa(xmSai));
    const xm = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt: A.sdt, ma: String(ma) });
    k('N6c mã ĐÚNG của khách khoá → 403 TK_BI_KHOA, không token', la(xm, 403, 'TK_BI_KHOA') && !xm.j.token, moTa(xm));
    const cap = await goi('POST', '/pos/kh/cap-ma', { sdt: A.sdt }, { tk: nv });
    k('N6e quầy cấp mã đăng nhập cho khách khoá → 403 TK_BI_KHOA, không có mã', la(cap, 403, 'TK_BI_KHOA') && !cap.j.ma, moTa(cap));
  });
  await chay('N6x', async () => {
    const thuong = sdtMoi();
    const maTruoc = JSON.stringify(guiMa.layMaGiaCuoi());
    const rK = await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: A.sdt }, { ip: '10.77.0.1' });
    const maSau = JSON.stringify(guiMa.layMaGiaCuoi());
    const rT = await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: thuong }, { ip: '10.77.0.2' });
    k('N6x1 xin mã SĐT khoá → câu trả lời BẰNG câu của SĐT thường (status + thân)', rK.status === rT.status && rK.tho === rT.tho && rK.status === 200, `${rK.tho} vs ${rT.tho}`);
    k('N6x2 xin mã SĐT khoá → KHÔNG gửi mã', maSau === maTruoc && !maSau.includes(A.sdt), maSau);
    const rK2 = await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: A.sdt }, { ip: '10.77.0.1' });
    const rT2 = await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: thuong }, { ip: '10.77.0.2' });
    k('N6x3 xin lại ngay → SĐT khoá bị trần giống hệt SĐT thường (không lộ qua trần 429)', rK2.status === rT2.status && rK2.j.code === rT2.j.code && rK2.status === 429,
      `${moTa(rK2)} vs ${moTa(rT2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N7, N11, N12] quầy: khách khoá = khách lẻ (máy chủ chặn) · đường quầy khác');
  await chay('N7', async () => {
    const t = await vet(A.sdt);
    const r = await donTien(A.sdt);
    k('N7a đơn quầy gắn khách khoá → 403 TK_BI_KHOA, không đơn / điểm / ví', la(r, 403, 'TK_BI_KHOA') && (await vet(A.sdt)) === t, moTa(r));
    const r2 = await donTien('+84' + A.sdt.slice(1));
    const r3 = await donTien(A.sdt.slice(0, 4) + ' ' + A.sdt.slice(4));
    k('N7b SĐT viết +84… / có dấu cách → vẫn 403 (so SĐT ĐÃ chuẩn hoá)', la(r2, 403, 'TK_BI_KHOA') && la(r3, 403, 'TK_BI_KHOA') && (await vet(A.sdt)) === t, `${moTa(r2)} | ${moTa(r3)}`);
    const tinh = await goi('POST', '/pos/orders/tinh-thu', { customer_phone: A.sdt, items: [mon()] }, { tk: chu });
    k('N7c tính thử (tinh-thu) gắn khách khoá → 403', la(tinh, 403, 'TK_BI_KHOA'), moTa(tinh));
    const ph = await goi('POST', '/pos/thanh-toan/phien', { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357', don: { customer_phone: A.sdt, items: [mon()] } }, { tk: chu });
    k('N7d tạo phiên trừ ví khách khoá → 403, không phiên, ví không giữ', la(ph, 403, 'TK_BI_KHOA') && (await vet(A.sdt)) === t, moTa(ph));
    const le = await donTien(null);
    k('N7e K5: bỏ khách (khách lẻ) → 200', la(le, 200), moTa(le));
  });
  await chay('N11', async () => {
    const t = await vet(A.sdt);
    const hang = await db.queryOne('SELECT id FROM pos_membership_tiers ORDER BY id LIMIT 1');
    const r = await donTien(A.sdt, { items: [], membership_buy: { tier_id: hang?.id } });
    const r2 = await donTien(A.sdt, { items: [], goi_nap_id: 1 });
    k('N11 mua thẻ hạng / gói nạp cho khách khoá → 403, không ghi', la(r, 403, 'TK_BI_KHOA') && la(r2, 403, 'TK_BI_KHOA') && (await vet(A.sdt)) === t, `${moTa(r)} | ${moTa(r2)}`);
  });
  await chay('N12', async () => {
    const no = Number((await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, cash_amount, debt_amount, status,
      payment_status, created_by, created_at) VALUES ('KKH-NO1', ?, 'A', 25000, 25000, 'debt', 0, 25000, 'completed', 'debt', 'thu', ?)`, [A.sdt, getNow()])).lastInsertRowid);
    const t = await vet(A.sdt);
    const duong = [
      ['TOPUP', 'POST', '/pos/wallets/topup', { phone: A.sdt, amount: 10000 }],
      ['GIFT', 'POST', '/pos/gift-card/nhap', { phone: A.sdt, ma: 'KHONGCO123' }],
      ['NHANDIEM', 'POST', '/pos/signup-codes/nhan-diem', { phone: A.sdt, code: '12345678' }],
      ['CLAIM', 'POST', '/pos/signup-codes/claim', { phone: A.sdt, code: 'KHACHMOI1' }],
      ['REDEEM', 'POST', '/pos/loyalty/redeem', { phone: A.sdt, reward_id: 1, pin: '1357' }],
      ['DOIQUA', 'POST', '/pos/loyalty/doi-qua', { phone: A.sdt, reward_id: 1, pin: '1357' }],
      ['PIN-KHACH', 'POST', '/pos/thanh-toan/pin', { phone: A.sdt, pin: '2580', pin_lai: '2580' }],
      ['PAYDEBT', 'POST', `/pos/orders/${no}/pay-debt`, { payment_method: 'cash', amount: 25000 }],
    ];
    for (const [ten, pt, url, than] of duong) {
      const r = await goi(pt, url, than, { tk: chu });
      k(`N12-${ten} ${url} cho khách khoá → 403 TK_BI_KHOA, không ghi`, la(r, 403, 'TK_BI_KHOA') && (await vet(A.sdt)) === t, moTa(r));
    }
    const huy = await goi('PUT', `/pos/orders/${donCuA?.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, { tk: chu });
    k('N12-K5 huỷ đơn CŨ của khách khoá (trả lại cho khách) → 200, KHÔNG bị chặn', la(huy, 200), moTa(huy));
    // chốt 3: voucher CHIA SẺ ĐƯỢC (chinh_chu 0) của tài khoản khoá — khách lẻ / khách khác không tiêu được; voucher của khách thường vẫn dùng (K5)
    const voucher = async (ma, chu) => {
      await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active) VALUES (?, 'fixed', 5000, 1, 0, 1)", [ma]);
      await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at) VALUES (?, ?, 'available', ?, '2099-12-31')", [ma, chu, getNow()]);
    };
    await voucher('KKHVC1', A.sdt);
    const tvA = await vet(A.sdt);
    const vl = await goi('POST', '/pos/orders/tinh-thu', { items: [mon()], vouchers: ['KKHVC1'] }, { tk: chu });
    const vb = await donTien(null, { vouchers: ['KKHVC1'], cash_amount: 20000, cash_received: 20000 });
    const gA = await db.queryOne("SELECT status FROM pos_voucher_grants WHERE code = 'KKHVC1'");
    k('N12-VOUCHER voucher chia sẻ của tài khoản khoá: khách lẻ tính thử / bán → không nhận (mã riêng VOUCHER_TK_KHOA, không TK_BI_KHOA), voucher còn nguyên, tài khoản không đổi',
      JSON.stringify(vl.j).includes('VOUCHER_TK_KHOA') && !JSON.stringify(vl.j).includes('TK_BI_KHOA"') && vb.status >= 400 && JSON.stringify(vb.j).includes('VOUCHER_TK_KHOA') && gA?.status === 'available' && (await vet(A.sdt)) === tvA,
      `${moTa(vl)} ${JSON.stringify(vl.j).slice(0, 120)} | ${moTa(vb)} · ${gA?.status}`);
    const kT = await khachQuay();
    await voucher('KKHVC2', kT.sdt);
    const vt = await goi('POST', '/pos/orders/tinh-thu', { items: [mon()], vouchers: ['KKHVC2'] }, { tk: chu });
    k('N12-VOUCHER-K5 voucher chia sẻ của khách KHÔNG khoá: khách lẻ tính thử → nhận, giảm 5.000 (tổng 20.000)', la(vt, 200) && Number(vt.j.total) === 20000,
      `${moTa(vt)} · ${vt.j.total} · ${JSON.stringify(vt.j).slice(0, 160)}`);
    // chốt 3 (soát vòng 2): phiếu quà HIỆN VẬT đã đổi bằng điểm là giá trị của tài khoản — chủ phiếu đang khoá thì quầy không giao; khách thường vẫn giao (K5)
    const phieuQua = async (chu, ma) => Number((await db.run(`INSERT INTO pos_doi_qua (customer_phone, reward_id, ten_qua, loai, diem, point_tx_id, ma, trang_thai, het_han, tao_luc)
      VALUES (?, 1, 'Ly sứ', 'hien_vat', 50, 0, ?, 'chua_nhan', '2099-12-31', ?)`, [chu, ma, getNow()])).lastInsertRowid);
    const qA = await phieuQua(A.sdt, 'KKHQA1'), qT = await phieuQua(kT.sdt, 'KKHQT1');
    const gqA = await goi('POST', `/pos/loyalty/qua-da-doi/${qA}/giao`, {}, { tk: chu });
    const ttA = (await db.queryOne('SELECT trang_thai FROM pos_doi_qua WHERE id = ?', [qA]))?.trang_thai;
    k('N12-QUA giao quà hiện vật của tài khoản khoá → 403 TK_BI_KHOA, phiếu vẫn chua_nhan', la(gqA, 403, 'TK_BI_KHOA') && ttA === 'chua_nhan', `${moTa(gqA)} · ${ttA}`);
    const gqT = await goi('POST', `/pos/loyalty/qua-da-doi/${qT}/giao`, {}, { tk: chu });
    const ttT = (await db.queryOne('SELECT trang_thai FROM pos_doi_qua WHERE id = ?', [qT]))?.trang_thai;
    k('N12-QUA-K5 giao quà hiện vật của khách KHÔNG khoá → 200, phiếu da_nhan', la(gqT, 200) && ttT === 'da_nhan', `${moTa(gqT)} · ${ttT}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N10] phiên tạo TRƯỚC khi khoá, chốt SAU');
  await chay('N10', async () => {
    const t0 = await so('SELECT COUNT(*) AS n FROM pos_orders'), vi0 = await soDu(P.sdt);
    await khoa(P.id);
    const r = await goi('POST', `/pos/thanh-toan/phien/${phienP?.id}/chot`, {}, { tk: chu });
    const ph = await db.queryOne('SELECT trang_thai, order_id FROM pos_phien_thanh_toan WHERE id = ?', [phienP?.id]);
    k('N10 phiên trừ ví quầy: khoá rồi chốt → 403 TK_BI_KHOA, phiên loi, không đơn, ví không trừ', la(r, 403, 'TK_BI_KHOA') && ph?.trang_thai === 'loi' && !ph?.order_id
      && (await so('SELECT COUNT(*) AS n FROM pos_orders')) === t0 && (await soDu(P.sdt)) === vi0, `${moTa(r)} · ${JSON.stringify(ph)} · ví ${await soDu(P.sdt)}/${vi0}`);
  });
  await chay('N10b', async () => {
    const t0 = await so('SELECT COUNT(*) AS n FROM pos_orders'), vi0 = await soDu(Q.sdt);
    await khoa(Q.id);
    const data = { orderCode: phienQ?.id, amount: phienQ?.con_lai, description: phienQ?.noi_dung || 'x', accountNumber: '12345678', reference: 'REF_KKH_1',
      transactionDateTime: getNow().replace('T', ' '), currency: 'VND', paymentLinkId: 'pl_' + phienQ?.id, code: '00', desc: 'success', counterAccountBankId: '', counterAccountName: null };
    const w = await goi('POST', '/payos/webhook', { code: '00', desc: 'success', success: true, data, signature: hmac(chuoiKy(data)) });
    const ph = await db.queryOne('SELECT trang_thai, order_id, ly_do FROM pos_phien_thanh_toan WHERE id = ?', [phienQ?.id]);
    k('N10b phiên QR App: khoá rồi tiền về → không đơn, phiên loi (TK_BI_KHOA), số tiền vào ví khách (tiền giữ nguyên)', la(w, 200) && ph?.trang_thai === 'loi'
      && String(ph?.ly_do).startsWith('TK_BI_KHOA') && !ph?.order_id && (await so('SELECT COUNT(*) AS n FROM pos_orders')) === t0 && (await soDu(Q.sdt)) === vi0 + Number(phienQ?.con_lai),
    `${moTa(w)} · ${JSON.stringify(ph)} · ví ${await soDu(Q.sdt)}/${vi0}+${phienQ?.con_lai}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N8] ví mẹ / con (Q8)');
  await chay('N8', async () => {
    await khoa(M.id);
    const tMe = await vet(M.sdt);
    const r = await goi('POST', '/pos/thanh-toan/phien', { cach: 'tai_khoan', tru_tai_khoan_me: true, pin_me: '1357', don: { customer_phone: Cc.sdt, parent_phone: M.sdt, items: [mon()] } }, { tk: chu });
    k('N8a con dùng ví mẹ đang khoá → 403 TK_BI_KHOA, ví mẹ không đổi', la(r, 403, 'TK_BI_KHOA') && (await vet(M.sdt)) === tMe, moTa(r));
    const le = await donTien(Cc.sdt);
    k('N8b K5: mẹ khoá — con mua bằng tài khoản con (không ví mẹ) → 200', la(le, 200), moTa(le));
    // KHACH-TQ-1: quầy chọn khách rồi mới đọc ví (GET một khách); dòng tìm kiếm của nhân viên không còn số tiền nhưng vẫn có nhãn khoá
    const dong = (await goi('GET', `/pos/v2/customers/${Cc.sdt}`, undefined, { tk: nv })).j;
    const tim = (await goi('GET', `/pos/v2/customers/search/${Cc.sdt}`, undefined, { tk: nv })).j.results?.find((c) => c.phone === Cc.sdt);
    k('N8c quầy mở khách con: parent_balance 0 (ví mẹ 40.000 không mời trừ), parent_khoa true, khoa false; dòng tìm kiếm có nhãn khoá, không có số tiền', dong?.parent_balance === 0 && dong?.parent_khoa === true
      && dong?.khoa === false && tim?.parent_khoa === true && !('parent_balance' in tim), JSON.stringify(dong && { parent_balance: dong.parent_balance, parent_khoa: dong.parent_khoa, khoa: dong.khoa, tim }));
    await khoa(Cc.id);
    const con = await donTien(Cc.sdt);
    k('N8d khoá con → đơn gắn con 403', la(con, 403, 'TK_BI_KHOA'), moTa(con));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N18] nhân viên thấy nhãn khoá, KHÔNG thấy lý do / hạn / người khoá');
  await chay('N18', async () => {
    const tim = async (sdt) => (await goi('GET', `/pos/v2/customers/search/${sdt}`, undefined, { tk: nv })).j.results?.find((c) => c.phone === sdt);
    const a = await tim(A.sdt), n = await tim(N.sdt);
    const hoSo = (await goi('GET', `/pos/v2/customers/${A.sdt}`, undefined, { tk: nv })).j;
    const caiA = Object.keys(a || {}).sort().join(','), caiN = Object.keys(n || {}).sort().join(',');
    k('N18a tìm khách khoá → khoa true; khách thường → khoa false', a?.khoa === true && n?.khoa === false, `${a?.khoa} / ${n?.khoa}`);
    k('N18b danh sách trường dòng khách khoá BẰNG dòng khách thường (không thêm lý do / hạn / người khoá)', caiA === caiN && caiA.length > 0, `${caiA} ≠ ${caiN}`);
    const tho = JSON.stringify(hoSo);
    k('N18c hồ sơ GET /v2/customers/:phone không có chữ lý do khoá', tho.length > 2 && !tho.includes('gian lận') && !tho.includes('ly_do'), tho.slice(0, 200));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N3] đình chỉ tự hết hạn — không cần bấm (ca ngay trên + ngay dưới ngưỡng)');
  await chay('N3', async () => {
    const ghi = (id, den) => db.run("INSERT INTO pos_khoa_khach (khach_id, viec, den, ly_do, nguoi, luc) VALUES (?, 'khoa', ?, 'đình chỉ thử', 'chu', ?)", [id, den, getNow()]);
    const giay = async (s) => (await db.queryOne("SELECT strftime('%Y-%m-%dT%H:%M:%S', ?, ?) AS t", [getNow(), `${s} seconds`])).t;
    await ghi(E.id, getToday() + 'T00:00:00');
    const r = await donTien(E.sdt);
    k('N3a đình chỉ tới HẾT hôm qua (den = hôm nay 00:00) → đã tự mở: đơn 200', la(r, 200), moTa(r));
    await ghi(E.id, (await db.queryOne("SELECT date(?, '+1 day') AS d", [getToday()])).d + 'T00:00:00');
    const r2 = await donTien(E.sdt);
    k('N3b đình chỉ tới hết hôm nay (den = mai 00:00) → còn khoá: 403', la(r2, 403, 'TK_BI_KHOA'), moTa(r2));
    await ghi(E2.id, await giay(-1));
    const r3 = await donTien(E2.sdt);
    await ghi(E2.id, await giay(5));
    const r4 = await donTien(E2.sdt);
    k('N3c ngưỡng: den = 1 giây trước → mở (200); den = 5 giây sau → khoá (403)', la(r3, 200) && la(r4, 403, 'TK_BI_KHOA'), `${moTa(r3)} | ${moTa(r4)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N15, N4, K5-5] mở khoá · nhật ký · token cũ · dùng lại như cũ');
  await chay('N15', async () => {
    const vi0 = await soDu(A.sdt);
    const r = await mo(A.id, {});
    k('N15a chủ quán mở khoá (PIN) → 200, dòng mo', la(r, 200) && (await soDong(A.id, 'mo')) === 1, moTa(r));
    const lai = await mo(A.id, {});
    k('N15b mở lần hai → 409 KHONG_DANG_KHOA, không thêm dòng', la(lai, 409, 'KHONG_DANG_KHOA') && (await soDong(A.id, 'mo')) === 1, moTa(lai));
    const sai = await mo(P.id, { pin: '0000' });
    k('N15c mở khoá cũng cần PIN chủ quán (Q7): sai PIN → 400, vẫn khoá', la(sai, 400, 'PIN_CHU_QUAN_SAI') && (await soDong(P.id, 'mo')) === 0, moTa(sai));
    await db.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL WHERE id = 1');
    const cu = await goi('GET', '/kh/toi', undefined, { tk: A.tk });
    k('N4 sau mở khoá, token cấp TRƯỚC khi khoá → 401 KH_TOKEN_SAI (khoá đã giết mọi phiên cũ)', la(cu, 401, 'KH_TOKEN_SAI'), moTa(cu));
    const dn = await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: A.sdt, mat_khau: A.mk });
    const vi = await goi('GET', '/kh/vi', undefined, { tk: dn.j.token });
    k('K5-5 đăng nhập lại → 200; số dư như trước khoá', la(dn, 200) && la(vi, 200) && (await soDu(A.sdt)) === vi0, `${moTa(dn)} · ${moTa(vi)} · ${await soDu(A.sdt)}/${vi0}`);
    const don = await donTien(A.sdt);
    k('K5-5b quầy bán lại cho khách đã mở khoá → 200', la(don, 200), moTa(don));
    const dong = await db.query('SELECT viec, den, ly_do, nguoi, luc FROM pos_khoa_khach WHERE khach_id = ? ORDER BY id', [A.id]);
    k('N15d nhật ký A: khoa, khoa, mo — mỗi dòng đủ người (chu) + lúc; không dòng nào bị xoá / sửa', dong.map((d) => d.viec).join(',') === 'khoa,khoa,mo'
      && dong.every((d) => d.nguoi === 'chu' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(d.luc) && d.ly_do), JSON.stringify(dong.map((d) => [d.viec, d.nguoi, d.luc])));
    const x = await xem(A.id);
    k('N15e GET /khoa-khach/:id (chủ quán) → khoa false, lich_su 3 dòng mới nhất trước', la(x, 200) && x.j.khoa === false && x.j.lich_su?.length === 3 && x.j.lich_su[0].viec === 'mo',
      moTa(x));
  });
  await chay('N15f', async () => {
    await khoa(U.id);
    const [r1, r2] = await Promise.all([mo(U.id, {}), mo(U.id, {})]);
    k('N15f hai lần bấm Mở cùng lúc → đúng MỘT 200 + một 409, đúng một dòng mo', [r1.status, r2.status].sort().join(',') === '200,409' && (await soDong(U.id, 'mo')) === 1,
      `${moTa(r1)} | ${moTa(r2)} · dòng mo ${await soDong(U.id, 'mo')}`);
    // Hai lần bấm trong một tiến trình hiếm khi chen nhau thật (N15f có thể xanh dù câu ghi mất điều kiện) → ca TẤT ĐỊNH: lần bấm thứ hai đã qua
    // kiểm sớm (khoaTaiKhoan) rồi mới tới câu ghi — gọi thẳng câu ghi khi đã mở: phải không ghi.
    const truocMo = await soDong(U.id, 'mo');
    const ghiLai = await require(path.join(MAY_CHU, 'khoa_khach', 'duLieu.js')).ghiMo({ id: U.id, lyDo: 'bấm lần hai', nguoi: 'chu' }).catch((e) => e.message);
    k('N15g câu ghi Mở tự giữ điều kiện "đang khoá": gọi khi đã mở → false, không thêm dòng mo', ghiLai === false && (await soDong(U.id, 'mo')) === truocMo,
      `${ghiLai} · dòng mo ${truocMo} → ${await soDong(U.id, 'mo')}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N13, N14, N8b] chủ quán xoá — dùng ĐÚNG hàm XOA-TK-1');
  await chay('N14', async () => {
    const app = await goi('GET', '/kh/toi/truoc-khi-xoa', undefined, { tk: D.tk });
    const x = await xem(D.id);
    const { success, ...soApp } = app.j;
    k('N14 số xem trước của chủ quán = số /toi/truoc-khi-xoa của App cùng khách', la(x, 200) && JSON.stringify(x.j.truoc_khi_xoa) === JSON.stringify(soApp) && soApp.so_du_vi === 30000,
      `${JSON.stringify(x.j.truoc_khi_xoa)} vs ${JSON.stringify(soApp)}`);
  });
  await chay('N13', async () => {
    const thieu = await xoa(D.id, { xac_nhan: 'xoa' });
    k('N13a thiếu xác nhận XOA → 400 XAC_NHAN_SAI, không xoá', la(thieu, 400, 'XAC_NHAN_SAI') && (await so('SELECT COUNT(*) AS n FROM pos_xoa_tai_khoan WHERE khach_id = ?', [D.id])) === 0, moTa(thieu));
    const saiPin = await xoa(D.id, { pin: '0000' });
    k('N13a2 xoá sai PIN chủ quán → 400 PIN_CHU_QUAN_SAI, không xoá', la(saiPin, 400, 'PIN_CHU_QUAN_SAI') && (await so('SELECT COUNT(*) AS n FROM pos_xoa_tai_khoan WHERE khach_id = ?', [D.id])) === 0, moTa(saiPin));
    const r = await xoa(D.id, { ly_do: 'khách nhờ quán xoá' });
    const kh = await db.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [D.id]);
    const nk = await db.queryOne('SELECT * FROM pos_xoa_tai_khoan WHERE khach_id = ?', [D.id]);
    const so0 = await db.queryOne("SELECT * FROM pos_balance_transactions WHERE type = 'xoa_tai_khoan' AND amount = -30000 ORDER BY id DESC LIMIT 1");
    k('N13b chủ quán xoá → 200; SĐT ẩn danh; nhật ký xoá 1 dòng so_du_bo 30000; sổ ví dòng xoa_tai_khoan −30.000', la(r, 200) && String(kh?.phone).startsWith('XOA-')
      && Number(nk?.so_du_bo) === 30000 && !!so0, `${moTa(r)} · ${kh?.phone} · ${JSON.stringify(nk)}`);
    k('N13c dòng sổ ví ghi người = chu, lý do "chủ quán xoá tài khoản: khách nhờ quán xoá"', so0?.created_by === 'chu' && so0?.notes === 'chủ quán xoá tài khoản: khách nhờ quán xoá',
      `${so0?.created_by} · ${so0?.notes}`);
    const dongXoa = await db.queryOne("SELECT * FROM pos_khoa_khach WHERE khach_id = ? AND viec = 'xoa'", [D.id]).catch(() => null);
    k('N13d nhật ký khoá có dòng xoa (người chu, lý do)', dongXoa?.nguoi === 'chu' && dongXoa?.ly_do === 'khách nhờ quán xoá', JSON.stringify(dongXoa));
    const lai = await xoa(D.id);
    k('N13e xoá lần hai → 409 DA_XOA', la(lai, 409, 'DA_XOA'), moTa(lai));
    const cu = await goi('GET', '/kh/toi', undefined, { tk: D.tk });
    k('N13f token App của khách đã bị chủ quán xoá → 401', cu.status === 401, moTa(cu));
  });
  await chay('N8b', async () => {
    const t = await vet(M2.sdt);
    const r = await xoa(M2.id);
    k('N8b xoá mẹ đang có con → 409 TK_GIA_DINH, không ghi gì', la(r, 409, 'TK_GIA_DINH') && (await vet(M2.sdt)) === t
      && !String((await db.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [M2.id]))?.phone).startsWith('XOA-'), moTa(r));
  });
  await chay('N13g', async () => {
    // lý do khoá / xoá chủ quán gõ có SĐT khách → xoá xong, nhật ký khoá KHÔNG còn SĐT (dòng cũ: ẩn danh CHU_TU_DO; dòng xoa ghi sau: thay ***)
    await khoa(U.id, { ly_do: `khách ${U.sdt} gian lận` });
    await mo(U.id, { ly_do: `mở cho ${U.sdt}` });
    const r = await xoa(U.id, { ly_do: `khách ${U.sdt} nhờ xoá` });
    const ds = await db.query('SELECT viec, ly_do FROM pos_khoa_khach WHERE khach_id = ? ORDER BY id', [U.id]);
    k('N13g lý do có SĐT khách → sau khi xoá, MỌI dòng nhật ký khoá của khách không còn SĐT', la(r, 200) && ds.length >= 3 && ds.at(-1).viec === 'xoa'
      && ds.every((d) => !String(d.ly_do).includes(U.sdt)), `${moTa(r)} · ${JSON.stringify(ds.slice(-3))}`);
  });
  await chay('K5-3', async () => {
    const r = await goi('POST', '/kh/toi/xoa-tai-khoan', { xac_nhan: 'XOA', mat_khau: S.mk }, { tk: S.tk });
    const so0 = await db.queryOne("SELECT * FROM pos_balance_transactions WHERE type = 'xoa_tai_khoan' AND amount = -20000 ORDER BY id DESC LIMIT 1");
    k('K5-3 khách tự xoá trên App như cũ: 200, sổ ví người app_kh, lý do "khách tự xoá tài khoản"', la(r, 200) && so0?.created_by === 'app_kh' && so0?.notes === 'khách tự xoá tài khoản',
      `${moTa(r)} · ${so0?.created_by} · ${so0?.notes}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N16] nhân viên — chủ quán xoá mọi tài khoản, không tự xoá mình');
  await chay('N16', async () => {
    const r = await goi('DELETE', `/pos/users/${idQl2}`, undefined, { tk: chu });
    const minh = await goi('DELETE', `/pos/users/${idChu}`, undefined, { tk: chu });
    k('N16 chủ quán xoá quản lý → 200; xoá chính mình → 400 KHONG_XOA_CHINH_MINH', la(r, 200) && la(minh, 400, 'KHONG_XOA_CHINH_MINH'), `${moTa(r)} | ${moTa(minh)}`);
  });
  await chay('N16b', async () => {
    // chốt 6: chủ quán KHOÁ được mọi tài khoản nhân viên kể cả quản lý (đường cũ PUT /users/:id is_active — không đổi code) → vé quản lý hết dùng
    const r = await goi('PUT', `/pos/users/${idQl}`, { is_active: false }, { tk: chu });
    const sau = await goi('GET', `/pos/khoa-khach/${A.id}`, undefined, { tk: ql });
    k('N16b chủ quán khoá quản lý → 200; vé của quản lý đó bị từ chối (401)', la(r, 200) && sau.status === 401, `${moTa(r)} | ${moTa(sau)}`);
  });
  await chay('N19', async () => {
    // Nghiệm thu "Đối soát không lệch": chủ quán xoá ghi CÙNG sổ với khách tự xoá → Đối soát (doiSoat.tongHop) cộng cả hai. Số tính tay: D 30.000 (N13) +
    // S 20.000 (K5-3) + U 0 (N13g) = 50.000 · 3 khách.
    const th = await require(path.join(MAY_CHU, 'utils', 'doiSoat.js')).tongHop(getToday(), getToday());
    k('N19 Đối soát hôm nay: số dư bỏ khi xoá = 50.000 (chủ quán xoá + khách tự xoá), 3 khách', th?.xoa_tk?.so_du_bo === 50000 && th.xoa_tk.so_khach === 3,
      JSON.stringify(th?.xoa_tk));
  });
  await chay('N20', async () => {
    // K5 / §5.3: bảng pos_khoa_khach chưa có (chuỗi nâng cấp dừng trước bước này — nang_cap/chay.js để quầy vẫn mở) → App, danh sách khách, bán vẫn chạy
    await db.run('ALTER TABLE pos_khoa_khach RENAME TO pos_khoa_khach_tam_thu');
    try {
      const app = await goi('GET', '/kh/toi', undefined, { tk: N.tk });
      const ds = await goi('GET', '/pos/v2/customers', undefined, { tk: nv });
      const ban = await donTien(N.sdt);
      k('N20 bảng nhật ký khoá chưa có → App /toi 200, danh sách khách 200, bán cho khách 200 (không 500)', la(app, 200) && la(ds, 200) && la(ban, 200),
        `${moTa(app)} | ${moTa(ds)} | ${moTa(ban)}`);
    } finally {
      await db.run('ALTER TABLE pos_khoa_khach_tam_thu RENAME TO pos_khoa_khach');
    }
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5] khách không khoá dùng như cũ');
  await chay('K5', async () => {
    const rs = await Promise.all(['/kh/toi', '/kh/don', '/kh/vi', '/kh/diem'].map((u) => goi('GET', u, undefined, { tk: N.tk })));
    k('K5-1 khách thường: /toi /don /vi /diem → 200', rs.every((r) => la(r, 200)), rs.map(moTa).join(' | '));
    const d0 = await so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [N.sdt]);
    const r = await donTien(N.sdt);
    const d1 = await so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [N.sdt]);
    k('K5-2 quầy bán khách thường → 200, điểm cộng', la(r, 200) && d1 > d0, `${moTa(r)} · điểm ${d0} → ${d1}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S, L] sao lưu · gắn cửa · danh sách quyền · hợp đồng · màn quầy');
  await chay('S', async () => {
    const bk = doc('server/routes/backup.js');
    const bangSL = bk.slice(bk.indexOf('const BACKUP_TABLES = ['), bk.indexOf('];', bk.indexOf('const BACKUP_TABLES = [')));
    const bangKKP = bk.slice(bk.indexOf('const BANG_KHONG_KHOI_PHUC = ['), bk.indexOf('];', bk.indexOf('const BANG_KHONG_KHOI_PHUC = [')));
    k('S1 pos_khoa_khach có trong BACKUP_TABLES (xuất được)', /name: 'pos_khoa_khach'/.test(bangSL));
    k('S2 pos_khoa_khach có trong BANG_KHONG_KHOI_PHUC (file cũ không mở khoá ngầm máy đang bán)', bangKKP.includes("'pos_khoa_khach'"));
    k('S3 ẩn danh chữ tự do: CHU_TU_DO có pos_khoa_khach: [\'ly_do\']', /pos_khoa_khach: \['ly_do'\]/.test(doc('server/utils/xoaTaiKhoan.js')));
  });
  await chay('L', async () => {
    k('L1 server/index.js gắn /api/pos/khoa-khach', /app\.use\('\/api\/pos\/khoa-khach', require\('\.\/khoa_khach\/duong'\)\)/.test(doc('server/index.js')));
    let ds = null; try { ds = require(path.join(MAY_CHU, 'utils', 'danhSachQuyen.js')).CHI_CHU_QUAN; } catch { /* */ }
    k('L2 danh sách "chỉ chủ quán" có dòng khoá / đình chỉ / xoá tài khoản khách', JSON.stringify(ds || []).includes('Khoá / đình chỉ / xoá tài khoản khách'));
    const qt = (() => { try { return require(path.join(MAY_CHU, 'utils', 'quyenThem.js')).QUYEN_THEM.find((q) => q.ma === 'qt_xoa_tk_khach'); } catch { return null; } })();
    k('L3 (Q6) ★ quyền qt_xoa_tk_khach đổi chữ hiển thị, giữ mã', qt?.ten === 'Xem khách đã tự xoá + công tắc cho khách tự xoá trên App', qt?.ten);
    let tl = null; try { tl = require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).thanLoi('TK_BI_KHOA'); } catch { /* chưa có mã */ }
    k('L4 kh/loi.js có TK_BI_KHOA 403', tl?.status === 403 && tl?.body?.code === 'TK_BI_KHOA', JSON.stringify(tl));
    const md = doc('HOP_DONG_API_KH.md');
    k('L5 hợp đồng /api/kh: PHIEN_BAN ≥ 67, TK_BI_KHOA trong ma_loi + mục chữ', Number((md.match(/^PHIEN_BAN: (\d+)$/m) || [])[1]) >= 67 && md.includes('"TK_BI_KHOA"')
      && md.includes('`TK_BI_KHOA`'));
    const theKhach = doc('client/src/components/TheKhach.jsx'), thanh = doc('client/src/pages/BanHang/ThanhKhach.jsx');
    const kk = doc('client/src/components/KhoaKhach.jsx'), kh = doc('client/src/pages/Customers.jsx');
    k('L6 thẻ khách quầy hiện nhãn "Tài khoản đang khoá" khi khach.khoa', /khach\??\.khoa\b/.test(theKhach) && theKhach.includes('Tài khoản đang khoá'));
    k('L7 ô tìm khách Bán hàng: khách khoá không gắn được (nhánh chọn dừng TRƯỚC onChon) + dòng "bán như khách lẻ"',
      /if \(c\.khoa\) \{.*return; \}\s*setKhoa\(''\); onChon\(c\);/.test(thanh) && thanh.includes('bán như khách lẻ'));
    k('L8 thẻ KhoaKhach.jsx: chỉ chủ quán, gọi /khoa-khach qua api (không fetch trần), gửi hạn ĐÚNG tên den_ngay, Customers.jsx gắn vào', kk.includes("role === 'owner'") && kk.includes('/khoa-khach/')
      && /\bden_ngay:/.test(kk)
      && !/\bfetch\(/.test(kk) && /import KhoaKhach from/.test(kh) && kh.includes('<KhoaKhach'));
  });

  console.log(`\n${hong ? C.do : C.xanh}${C.dam}KHOA-KH-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca${C.het}`);
  sv.close(); svGia.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
