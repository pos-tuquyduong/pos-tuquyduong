#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHACH-TQ-1 — tab Khách: tìm nhanh, tổng quan, sáu ô nhóm, nhắn tin mang tên, không lộ tiền của khách.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (26175ca: danh sách trả số dư cho mọi nhân viên, chưa có /api/pos/khach, tin chưa mang tên).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_KHACHTQ1.js     (--may-chu <thư mục server> / --src <thư mục client/src>: chạy trên bản sao —
 *                        viec/KHACH-TQ-1/dot_bien.py)
 *
 *  Máy chủ THẬT (server/index.js — cả chỗ gắn đường) + libsql thật trên file kho TẠM; APNs GIẢ (h2c) trên 127.0.0.1 — không gọi Apple / Google,
 *  không gọi Zalo. Khách trong bài là số bịa. Màn: esbuild gói đúng file .jsx rồi chạy bằng bộ hook tối giản (khuôn thu_VOUCHER2.js).
 *  Ca nào ném lỗi (cửa / hàm chưa có trên gốc) → ✗ ca đó, bài vẫn chạy tiếp và in dòng tổng.
 *  Phần [T] [O] truyền giờ vào hàm (năm 2031, trước khi có dữ liệu khác); phần [D] [N] qua HTTP dùng giờ thật.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const http2 = require('http2');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const iSrc = process.argv.indexOf('--src');
const SRC = path.resolve(iSrc > 0 ? process.argv[iSrc + 1] : path.join(GOC, 'client', 'src'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khachtq1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_khtq1_nv_' + Date.now();
const KHOA_KH = 'thu_khtq1_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.GUI_MA_KHACH = 'gia';
const P8 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
Object.assign(process.env, { APNS_KHOA_P8: P8.privateKey.export({ type: 'pkcs8', format: 'pem' }), APNS_KEY_ID: 'KEYTHU1234', APNS_TEAM_ID: 'TEAMTHU123',
  APNS_BUNDLE_ID: 'vn.tqd.thu', APNS_MOI_TRUONG: 'sandbox' });

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const logGoc = console.log;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
console.log = () => {}; console.error = () => {}; console.warn = () => {};
/** Một ca: `ten` in ra cả khi hàm ném (bản gốc chưa có cửa / hàm) — số dòng ca KHÔNG đổi giữa gốc và bản vá. */
const ca = async (ten, fn) => {
  try { const r = await fn(); if (Array.isArray(r)) k(ten, !!r[0], typeof r[1] === 'string' ? r[1] : JSON.stringify(r[1])); else k(ten, !!r); }
  catch (e) { k(ten, false, 'ném lỗi: ' + String(e && e.message).slice(0, 160)); }
};
const docTep = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const nghi = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ── APNs giả (h2c) ──
const apnsNhan = [];
const apns = http2.createServer();
apns.on('stream', (st, h) => {
  let than = '';
  st.setEncoding('utf8');
  st.on('data', (d) => { than += d; });
  st.on('end', () => {
    apnsNhan.push({ may: String(h[':path'] || '').split('/').pop(), than: JSON.parse(than || '{}') });
    st.respond({ ':status': 200, 'apns-id': 'x' }); st.end();
  });
  st.on('error', () => {});
});
apns.on('sessionError', () => {});
const congTrong = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });

async function main() {
  const congApns = await new Promise((ok) => apns.listen(0, '127.0.0.1', () => ok(apns.address().port)));
  process.env.APNS_MAY_CHU = `http://127.0.0.1:${congApns}`;
  const CONG = await congTrong();
  process.env.PORT = String(CONG);
  require(path.join(MAY_CHU, 'index.js'));
  const goc = `http://127.0.0.1:${CONG}/api`;
  for (let i = 0; i < 300; i++) { try { if ((await fetch(goc + '/pos/health')).ok) break; } catch { /* chưa lên */ } await nghi(100); }
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const nap = (...f) => { try { return require(path.join(MAY_CHU, ...f)); } catch { return {}; } };
  const KD = nap('khach', 'duLieu.js'), KT = nap('khach', 'tinh.js'), LG = nap('thong_bao', 'loiGoi.js'), NK = nap('thong_bao', 'nhomKhach.js');
  const TB = nap('thong_bao', 'duLieu.js'), GUI = nap('thong_bao', 'gui.js');

  const chuId = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const tkVai = async (role, ten) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, role]);
    return ky((await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id);
  };
  const tkChu = ky(chuId), tkNv = await tkVai('staff', 'khtq1_nv'), tkQl = await tkVai('manager', 'khtq1_ql');
  const datQuyen = (role, permission, allowed) => db.run('INSERT INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?) ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed',
    [role, permission, allowed]);
  const goi = async (method, url, body, tk) => {
    const r = await fetch(goc + url, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(tk ? { Authorization: 'Bearer ' + tk } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined });
    const chu = await r.text();
    let j = {}; try { j = JSON.parse(chu); } catch { /* không phải JSON */ }
    return { status: r.status, j, chu };
  };
  const moTa = (r) => `HTTP ${r.status}${r.j && r.j.code ? ' · ' + r.j.code : ''} ${r.chu.slice(0, 140)}`;
  const caiDat = (key, v) => db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(v)]);

  let soSdt = 0;
  const themKhach = async (ten, x = {}) => {
    const sdt = x.sdt || '09' + String(50000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, xung_ho, ngay_sinh, parent_phone, discount_note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [sdt, ten, x.xung_ho || null, x.ngay_sinh || null, x.me || null, x.ghi_chu || null, x.tao || '2030-01-01T08:00:00', x.tao || '2030-01-01T08:00:00'])).lastInsertRowid);
    return { id, sdt, ten, tk: jwt.sign({ loai: 'kh', id, pv: 0 }, KHOA_KH, { expiresIn: '1h' }) };
  };
  let soDon = 0;
  const themDon = (kh, luc, x = {}) => db.run('INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, status, huy_ly_do_ma, created_at) VALUES (?, ?, ?, 45000, 45000, ?, ?, ?, ?)',
    [`KHTQ${++soDon}`, kh ? kh.sdt : null, kh ? kh.ten : null, 'cash', x.status || 'completed', x.ma || null, luc]);
  const ngayTruoc = (luc, n) => new Date(Date.parse(luc + 'Z') - n * 86400000).toISOString().slice(0, 19);
  const vi = (sdt, soDu, them = {}) => db.run('INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, qua, qua_het_han) VALUES (?, ?, ?, ?, ?, ?)',
    [sdt, soDu, them.nap || soDu, them.tieu || 0, them.qua || 0, them.quaHan || null]);

  // ═══ [T] Tổng quan tuần — giờ truyền vào, số tính tay ═══════════════════════════════════════════════════════════════
  muc('[T] tổng quan: khách tuần này so cùng lúc tuần trước, khách mới quay lại, đơn có số điện thoại');
  const L = '2031-06-18T10:30:00';   // thứ Tư; tuần này từ thứ Hai 16.06, tuần trước từ 09.06
  const K1 = await themKhach('Tuần Một'), K2 = await themKhach('Tuần Hai'), K3 = await themKhach('Tuần Ba'), K4 = await themKhach('Tuần Bốn'), K5 = await themKhach('Tuần Năm');
  await themDon(K1, '2031-05-01T09:00:00'); await themDon(K1, '2031-06-10T09:00:00'); await themDon(K1, '2031-06-17T09:00:00');
  await themDon(K2, '2031-06-17T15:00:00');
  await themDon(K3, '2031-06-16T08:00:00'); await themDon(K3, '2031-06-16T19:00:00');
  await themDon(K4, '2031-06-12T09:00:00');                                            // tuần trước nhưng SAU cùng lúc (thứ Năm)
  await themDon(K5, '2031-06-17T09:00:00', { status: 'cancelled' });
  await themDon(K5, '2031-06-17T10:00:00', { status: 'cancelled', ma: 'don_thu' });
  const Q = [];
  for (let i = 0; i < 8; i++) { Q.push(await themKhach('Quay ' + i)); await themDon(Q[i], '2031-05-09T09:00:00'); }
  for (let i = 0; i < 3; i++) await themDon(Q[i], '2031-05-19T09:00:00');
  await themDon(Q[3], '2031-05-09T18:00:00');                                          // cùng ngày với lần đầu → chưa phải quay lại
  await themDon(Q[4], '2031-06-09T12:00:00');                                          // 31 ngày sau → quá 30 ngày
  for (let i = 0; i < 4; i++) await themDon(null, '2031-05-20T09:00:00');
  await themDon(null, '2031-05-20T09:00:00', { status: 'cancelled' });
  const tq = (luc, xem = true) => KD.tongQuan(db, luc, xem);
  await ca('T1 tuần này 3 khách (đơn huỷ, đơn thử không tính; hai đơn một ngày tính một), cùng lúc tuần trước 2 → thêm 1, chiều lên', async () => {
    const t = (await tq(L)).tuan; return [t.nay === 3 && t.truoc === 2 && t.chenh === 1 && t.chieu === 'len', t];
  });
  await ca('T2 sáu cột từ 12.05 tới 16.06; tuần 09.06: 3 khách, 1 mới; tuần 16.06: 3 khách, 2 mới; tuần 12.05: 0', async () => {
    const c = (await tq(L)).tuan.cot; const g = (d) => { const x = c.find((y) => y.dau === d); return x && `${x.khach}/${x.moi}`; };
    return [c.length === 6 && c[0].dau === '2031-05-12' && g('2031-05-12') === '0/0' && g('2031-05-19') === '3/0' && g('2031-06-09') === '3/1' && g('2031-06-16') === '3/2', c];
  });
  await ca('T3 tuần sau không ai ghé → bớt 3, chiều xuống', async () => {
    const t = (await tq('2031-06-25T10:30:00')).tuan; return [t.nay === 0 && t.truoc === 3 && t.chenh === -3 && t.chieu === 'xuong', t];
  });
  await ca('T4 hai tuần liền không khác nhau → bằng', async () => { const t = (await tq('2031-07-09T10:30:00')).tuan; return [t.chenh === 0 && t.chieu === 'bang', t]; });
  await ca('T5 quán mới mở (đơn đầu tiên sau đầu tuần trước) → chưa đủ số, không so', async () => { const t = (await tq('2031-05-07T10:30:00')).tuan; return [t.chieu === 'chua_du', t]; });
  await ca('T6 khách mới có quay lại: mới 9 khách trong mẫu → chưa đủ số (null), không phải 0%', async () => { const t = (await tq(L)).quay_lai; return [t.mau === 9 && t.phan_tram === null, t]; });
  await ca('T7 đủ 10 khách: 3 người quay lại trong 30 ngày, ngày khác lần đầu → 30%', async () => {
    const x = await themKhach('Quay mười'); await themDon(x, '2031-05-09T09:00:00');
    const t = (await tq(L)).quay_lai; return [t.mau === 10 && t.phan_tram === 30, t];
  });
  await ca('T8 đơn có số điện thoại trong 6 tuần: 10 trên 14 đơn không huỷ → 71%', async () => { const t = (await tq(L)).co_sdt; return [t.mau === 14 && t.phan_tram === 71, t]; });

  // ═══ [O] Sáu ô và danh sách ═════════════════════════════════════════════════════════════════════════════════════════
  muc('[O] sáu ô: số trên ô = số dòng mở ra, đi hết các trang');
  const R1 = await themKhach('Ruột Bốn Ngày'), R2 = await themKhach('Ruột Ba Ngày'), R3 = await themKhach('Ruột Quá Hạn');
  for (const d of [1, 5, 9, 60]) await themDon(R1, ngayTruoc(L, d));
  for (const d of [1, 5, 9]) await themDon(R2, ngayTruoc(L, d));
  await themDon(R2, '2031-06-17T20:00:00');
  for (const d of [1, 5, 9, 61]) await themDon(R3, ngayTruoc(L, d));
  const S0 = await themKhach('Sinh Nay', { ngay_sinh: '1990-06-18' }), S7 = await themKhach('Sinh Bảy', { ngay_sinh: '1988-06-25' }), S3 = await themKhach('Sinh Ba', { ngay_sinh: '2001-06-21' });
  await themKhach('Sinh Tám', { ngay_sinh: '1988-06-26' }); await themKhach('Sinh Qua', { ngay_sinh: '1990-06-17' });
  await themKhach('Sinh Xoá', { sdt: 'XOA-1', ngay_sinh: '1990-06-18' });
  const hangId = Number((await db.queryOne('SELECT id FROM pos_membership_tiers ORDER BY sort_order LIMIT 1')).id);
  const the = (kh, han) => db.run("INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, purchased_at, expires_at, loai) VALUES (?, ?, 'Vàng', '2031-01-01T00:00:00', ?, 'ban')", [kh.sdt, hangId, han]);
  const H5 = await themKhach('Thẻ Năm Ngày'), H8 = await themKhach('Thẻ Tám Ngày'), H0 = await themKhach('Thẻ Hết');
  await the(H5, ngayTruoc(L, -5)); await the(H8, ngayTruoc(L, -8)); await the(H0, ngayTruoc(L, 1));
  const V1 = await themKhach('Ví Có'), V2 = await themKhach('Ví Quà Hết'), V0 = await themKhach('Ví Không');
  await vi(V1.sdt, 50000); await vi(V2.sdt, 30000, { qua: 30000, quaHan: '2031-01-01T00:00:00' }); await vi(V0.sdt, 0);
  const N1 = await themKhach('Mới Tạo', { tao: '2031-06-01T08:00:00' });
  const Lau = await themKhach('Lâu Rồi'); await themDon(Lau, '2031-05-10T09:00:00');
  const het = async (nhom, luc = L, xem = true) => {
    const ra = []; let p; let tu = 0;
    do { p = await KD.dsKhach(db, { nhom, tu }, luc, xem); ra.push(...p.khach); tu += p.khach.length; } while (p.con && p.khach.length && tu < 500);
    return { ds: ra, tong: p.tong };
  };
  const ten = (r) => r.ds.map((x) => x.name).sort().join(',');
  const oSo = async (ma, luc = L) => (await tq(luc)).o.find((x) => x.ma === ma)?.so;
  const caNhom = (nhan, ma, mong) => ca(nhan, async () => { const r = await het(ma); const so = await oSo(ma); return [ten(r) === [...mong].sort().join(',') && r.tong === mong.length && so === mong.length, { ten: ten(r), tong: r.tong, o: so }]; });
  await caNhom('O1 Khách ruột: 4 ngày ghé trong 60 ngày (kể cả đúng 60); 3 ngày + 2 đơn một ngày, hoặc ngày thứ tư đã 61 ngày → không', 'khach_ruot', [R1.ten]);
  await caNhom('O2 Sinh nhật: hôm nay + 7 ngày tới; ngày thứ 8, hôm qua, khách đã xoá → không', 'sinh_nhat_7', [S0.ten, S3.ten, S7.ten]);
  await ca('O2b ô Sinh nhật ghi riêng số hôm nay; danh sách xếp theo ngày gần nhất và nói còn mấy ngày', async () => {
    const o = (await tq(L)).o.find((x) => x.ma === 'sinh_nhat_7'), r = await het('sinh_nhat_7'); return [o.hom_nay === 1 && r.ds.map((x) => x.con_ngay).join() === '0,3,7' && r.ds[1].name === S3.ten, { o, ds: r.ds.map((x) => [x.name, x.con_ngay]) }];
  });
  await caNhom('O3 Thẻ sắp hết: còn 5 ngày; còn 8 ngày, đã hết → không', 'the_sap_het', [H5.ten]);
  await caNhom('O4 Có tiền ví: ví 50.000đ; ví chỉ còn quà đã hết hạn, ví 0 → không', 'co_tien_vi', [V1.ten]);
  await caNhom('O5 Khách mới: tài khoản tạo trong 30 ngày', 'moi_30', [N1.ten]);
  await caNhom('O6 Lâu chưa ghé: đơn cuối từ 30 ngày trước trở lên', 'lau_chua_ghe:30', [Lau.ten, Q[5].ten, Q[6].ten, Q[7].ten, Q[3].ten, 'Quay mười', Q[0].ten, Q[1].ten, Q[2].ten]);
  await ca('O7 không xem được tiền: ô thứ sáu là "tất cả", không có ô ví, không có tổng tiền ví; người xem được thấy tổng 50.000đ', async () => {
    const a = await tq(L, false), b = await tq(L, true); const m = a.o.map((x) => x.ma);
    return [m.length === 6 && m[5] === 'tat_ca' && !m.includes('co_tien_vi') && a.tong_vi === undefined && b.tong_vi === 50000 && b.o[5].ma === 'co_tien_vi', { m, a: a.tong_vi, b: b.tong_vi }];
  });
  await ca('O8 sinh nhật vắt qua năm mới: 28.12 thấy 28.12 và 04.01, không thấy 05.01', async () => {
    const a = await themKhach('Cuối Năm', { ngay_sinh: '1991-12-28' }), b = await themKhach('Đầu Năm', { ngay_sinh: '1992-01-04' }); await themKhach('Đầu Năm Xa', { ngay_sinh: '1992-01-05' });
    const r = await het('sinh_nhat_7', '2031-12-28T09:00:00'); return [ten(r) === [a.ten, b.ten].sort().join(','), ten(r)];
  });
  await ca('O9 sinh 29.02: năm không nhuận tính 28.02; năm nhuận đúng 29.02 (28.02 chưa phải hôm nay)', async () => {
    const a = await themKhach('Sinh Nhuận', { ngay_sinh: '1992-02-29' }), b = await themKhach('Sinh Hai Tám', { ngay_sinh: '1993-02-28' });
    const nay = async (luc) => ten(await het('sinh_nhat_nay', luc));
    const hai = [a.ten, b.ten].sort().join(',');
    const x = [await nay('2031-02-28T09:00:00'), await nay('2032-02-28T09:00:00'), await nay('2032-02-29T09:00:00'), await nay('2031-03-01T09:00:00')];
    return [x[0] === hai && x[1] === b.ten && x[2] === a.ten && x[3] === '', x];
  });
  await ca('O10 mặc định "Vừa ghé quán": khách ghé gần nhất đứng đầu, khách chưa ghé ở cuối, không có khách đã xoá; đi hết trang không trùng, không sót', async () => {
    const r = await het('tat_ca'); const n = Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_customers WHERE phone NOT LIKE 'XOA-%'")).n);
    const luc = r.ds.map((x) => x.ghe_cuoi || ''); const xuong = luc.every((x, i) => !i || luc[i - 1] >= x);
    return [r.ds.length === n && r.tong === n && new Set(r.ds.map((x) => x.id)).size === n && xuong && n > 20 && !r.ds.some((x) => String(x.phone).startsWith('XOA')), { n, dai: r.ds.length, xuong }];
  });
  await ca('O11 mỗi dòng có số lần ghé (theo ngày) và ngày ghé gần nhất', async () => { const x = (await het('khach_ruot')).ds[0]; return [x.so_ghe === 4 && x.ghe_cuoi === '2031-06-17', x]; });
  await ca('O12 nhóm lạ → null (cửa trả 400), không rơi về tất cả', async () => (await KD.dsKhach(db, { nhom: 'gi_do', tu: 0 }, L, true)) === null);

  muc('[M] tìm khách: không dấu, có dấu, số điện thoại');
  const Ha = await themKhach('Chị Hà'), Hanh = await themKhach('Hạnh Đỗ'), Pc = await themKhach('Phần 100%_Trăm');
  await db.run("INSERT INTO pos_registrations (phone, name, status, created_at) VALUES ('0977000111', 'Đăng Ký Chờ', 'pending', ?)", [getNow()]);
  const tim = async (q) => (await KD.dsKhach(db, { q, tu: 0 }, L, true)).khach.map((x) => x.name).sort().join(',');
  await ca('M1 gõ "ha" ra cả "Hà" lẫn "Hạnh"; gõ "do" ra "Đỗ"', async () => { const a = await tim('ha'), b = await tim('do'); return [a.includes(Ha.ten) && a.includes(Hanh.ten) && b.includes(Hanh.ten), { a, b }]; });
  await ca('M2 gõ "hà" (có dấu) chỉ ra "Hà"', async () => { const a = await tim('hà'); return [a === Ha.ten, a]; });
  await ca('M3 gõ số có dấu cách vẫn tìm được', async () => { const a = await tim(`${Ha.sdt.slice(0, 4)} ${Ha.sdt.slice(4, 7)} ${Ha.sdt.slice(7)}`); return [a === Ha.ten, a]; });
  await ca('M4 ký tự % và _ là chữ thường, không phải ký tự đại diện', async () => { const a = await tim('100%_'); return [a === Pc.ten, a]; });
  await ca('M5 đăng ký chưa thành khách vẫn tìm thấy', async () => { const a = await tim('dang ky cho'); return [a === 'Đăng Ký Chờ', a]; });

  // ═══ [D] Không lộ tiền ══════════════════════════════════════════════════════════════════════════════════════════════
  muc('[D] nhân viên không nhận số tiền ví ở mọi cửa trả nhiều khách; mở một khách thì có');
  const Me = await themKhach('Mẹ Giàu Tiền'), Con = await themKhach('Con Giàu Tiền', { me: Me.sdt });
  await vi(Me.sdt, 7654321, { nap: 8765432, tieu: 1111111 }); await vi(Con.sdt, 6543219, { nap: 9876543, tieu: 3333324 });
  try { await db.run('UPDATE pos_customers SET balance = 7654321 WHERE id = ?', [Me.id]); } catch { /* kho không có cột cũ balance */ }
  const SO_LO = /7654321|8765432|6543219|9876543|3333324|1111111/, KHOA_LO = /"(balance|total_topup|total_spent|parent_balance|total_balance|total_debt|tong_vi)"/;
  const CUA = [['D1', '/pos/v2/customers'], ['D2', '/pos/v2/customers/search/' + encodeURIComponent('giàu tiền')], ['D3', '/pos/customers?search=' + encodeURIComponent('Giàu')],
    ['D4', '/pos/customers/search?q=' + encodeURIComponent('Con Gi')], ['D5', '/pos/customers/stats'], ['D6', `/pos/customers/${Me.id}/children`],
    ['D7', '/pos/khach/ds?q=' + encodeURIComponent('giau tien')], ['D7b', '/pos/khach/tong-quan']];
  for (const [ma, u] of CUA) {
    await ca(`${ma} nhân viên GET ${u.split('?')[0].replace(/\/\d+\//, '/:id/').replace(/search\/.*/, 'search/…')} → 200, không trường tiền, không con số ví nào`, async () => {
      const r = await goi('GET', u, undefined, tkNv); const lo = (r.chu.match(SO_LO) || r.chu.match(KHOA_LO) || [])[0];
      return [r.status === 200 && r.chu.length > 20 && !lo, `HTTP ${r.status} · lộ ${lo || 'không'}`];
    });
  }
  await ca('D8 nhân viên GET /pos/wallets (mọi ví của quán) → 403, chủ quán → 200', async () => {
    const a = await goi('GET', '/pos/wallets', undefined, tkNv), b = await goi('GET', '/pos/wallets', undefined, tkChu), c = await goi('GET', '/pos/wallets/?has_balance=true', undefined, tkNv);
    return [a.status === 403 && c.status === 403 && b.status === 200 && Array.isArray(b.j) && b.j.some((x) => Number(x.balance) === 7654321), `${a.status} ${c.status} ${b.status}`];
  });
  await ca('D9 (K5) nhân viên mở MỘT khách: vẫn thấy ví của khách, ví người thân, và ví theo số', async () => {
    const a = await goi('GET', `/pos/v2/customers/${Con.sdt}`, undefined, tkNv), b = await goi('GET', `/pos/v2/customers/${Con.sdt}/full`, undefined, tkNv), c = await goi('GET', `/pos/wallets/${Con.sdt}`, undefined, tkNv);
    return [a.j.balance === 6543219 && a.j.parent_balance === 7654321 && a.j.parent_name === Me.ten && b.j.customer?.balance === 6543219 && Number(c.j.balance) === 6543219, `${moTa(a)} | ${moTa(c)}`];
  });
  await ca('D10 (K5) chủ quán và quản lý (được xem báo cáo) vẫn thấy tiền ở danh sách, tìm kiếm và tab Khách', async () => {
    const so = async (tk, u, lay) => { const r = await goi('GET', u, undefined, tk); return (lay(r.j) || []).find((x) => x.phone === Con.sdt)?.balance; };
    const x = [await so(tkChu, '/pos/v2/customers', (j) => j.customers), await so(tkQl, '/pos/v2/customers/search/' + Con.sdt, (j) => j.results), await so(tkChu, '/pos/khach/ds?q=' + Con.sdt, (j) => j.khach)];
    return [x.every((v) => v === 6543219), x];
  });
  await ca('D11 nhân viên gọi nhóm "Có tiền ví" → 403 (biết ai có tiền cũng là lộ)', async () => { const r = await goi('GET', '/pos/khach/ds?nhom=co_tien_vi', undefined, tkNv); return [r.status === 403, moTa(r)]; });
  await ca('D12 không đăng nhập → 401 ở cửa mới', async () => { const a = await goi('GET', '/pos/khach/ds'), b = await goi('GET', '/pos/khach/tong-quan'); return [a.status === 401 && b.status === 401, `${a.status} ${b.status}`]; });
  await ca('D13 nhóm lạ → 400 có mã lỗi', async () => { const r = await goi('GET', '/pos/khach/ds?nhom=gi_do', undefined, tkNv); return [r.status === 400 && r.j.code === 'NHOM_KHONG_HOP_LE', moTa(r)]; });
  await ca('D14 (K5) tìm kiếm ở quầy: khách bị khoá vẫn có nhãn khoá, đăng ký chờ vẫn ra, ghi chú khách vẫn có', async () => {
    await db.run("UPDATE pos_customers SET discount_note = 'Ít ngọt' WHERE id = ?", [Ha.id]);
    await db.run("INSERT INTO pos_khoa_khach (khach_id, viec, ly_do, den, nguoi, luc) VALUES (?, 'khoa', 'thử', NULL, 'chu', ?)", [Ha.id, getNow()]);
    const a = (await goi('GET', '/pos/v2/customers/search/' + Ha.sdt, undefined, tkNv)).j.results || [], b = (await goi('GET', '/pos/v2/customers/search/0977000111', undefined, tkNv)).j.results || [];
    const c = (await goi('GET', '/pos/khach/ds?q=' + Ha.sdt, undefined, tkNv)).j.khach || [];
    return [a[0]?.khoa === true && a[0]?.discount_note === 'Ít ngọt' && b[0]?.is_pending === true && c[0]?.khoa === true && c[0]?.discount_note === 'Ít ngọt', { a: a[0], c: c[0] }];
  });

  // ═══ [N] Nhắn tin mang tên ══════════════════════════════════════════════════════════════════════════════════════════
  muc('[N] tin mang tên: đúng tên từng người, chỉ người nhận được, trần, giờ yên lặng, bấm đôi');
  await caiDat('tb_bat', '1'); await caiDat('tbkm_bo_gio_yen', '1'); await caiDat('tbkm_toi_da_ngay', '5'); await caiDat('store_name', 'QUÁN THỬ');
  const homNay = getNow().slice(5, 10);
  const themMay = async (kh, uuDai = 1) => {
    const may = crypto.randomBytes(32).toString('hex'), luc = getNow();
    await db.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, 'ios', ?, ?)`, [kh.id, may, uuDai, luc, luc]);
    return may;
  };
  const NGUOI = [['Nguyễn Thị Hà', 'chi', 'Chị Nguyễn Thị Hà ơi,'], ['D\'Arc "Lan" <b>', 'co', 'Cô D\'Arc "Lan" <b> ơi,'], ['Minh', null, 'Minh ơi,'], ['', 'anh', 'Bạn ơi,'], ['Khách hàng', null, 'Bạn ơi,'],
    ['Chị Hoà', 'chi', 'Chị Hoà ơi,'], ['Công Tằng Tôn Nữ Thị Phương Thảo', 'chi', 'Chị Thảo ơi,'], ['Giá $& $1 Đô', null, 'Giá $& $1 Đô ơi,']];
  for (const n of NGUOI) { n.kh = await themKhach(n[0], { xung_ho: n[1], ngay_sinh: '1990-' + homNay }); n.may = await themMay(n.kh); }
  const Tat = await themKhach('Tắt Ưu Đãi', { ngay_sinh: '1990-' + homNay }); const mayTat = await themMay(Tat, 0);
  const KhongApp = await themKhach('Không Có App', { ngay_sinh: '1990-' + homNay });
  const LOI = 'chúc mình tuổi mới thật nhiều sức khoẻ.';
  const than = (b = {}) => ({ loai: 'tin_quan', tieu_de: 'QUÁN THỬ', noi_dung: 'Tên từng khách ơi, ' + LOI, mo: 'trang_chu', gui_cho: 'sinh_nhat_nay', ...b });
  const xong = async (id) => { for (let i = 0; i < 100; i++) { const t = await db.queryOne('SELECT trang_thai FROM tb_km_tin WHERE id = ?', [id]); if (t && !['hen', 'dang_gui'].includes(t.trang_thai)) return t.trang_thai; await nghi(50); } return 'chưa xong'; };
  const chuDay = (may) => apnsNhan.filter((x) => x.may === may).map((x) => x.than.aps?.alert?.body);
  await ca('N1 ngăn soạn: 10 khách, 8 sẽ nhận, 1 chưa có App, 1 đã tắt Ưu đãi; tên quán làm tiêu đề; có lời gọi của từng người nhận', async () => {
    const r = await goi('GET', '/pos/thong-bao/tin-ten?gui_cho=sinh_nhat_nay', undefined, tkChu), j = r.j;
    return [r.status === 200 && j.so_khach === 10 && j.so_nhan === 8 && j.chua_app === 1 && j.tat_uu_dai === 1 && j.du_tran === 0 && j.tieu_de === 'QUÁN THỬ' && j.bat === true
      && [...(j.goi || [])].sort().join('|') === NGUOI.map((n) => n[2]).sort().join('|'), moTa(r) + JSON.stringify(j)];
  });
  let idTin = 0;
  await ca('N2 bấm đôi (hai lệnh cùng lúc) → MỘT tin; lệnh thứ hai báo đã gửi', async () => {
    const [a, b] = await Promise.all([goi('POST', '/pos/thong-bao/tin', than(), tkChu), goi('POST', '/pos/thong-bao/tin', than(), tkChu)]);
    idTin = a.j.tin?.id; await xong(idTin); await xong(b.j.tin?.id);
    const n = Number((await db.queryOne("SELECT COUNT(*) AS n FROM tb_km_tin WHERE gui_cho = 'sinh_nhat_nay'")).n);
    return [a.status === 200 && b.status === 200 && n === 1 && a.j.tin.id === b.j.tin.id && [a.j.trung, b.j.trung].filter(Boolean).length === 1, `${n} tin · ${moTa(a)} | ${moTa(b)}`];
  });
  for (const [i, n] of NGUOI.entries()) {
    await ca(`N3.${i + 1} máy của "${n[0] || '(không tên)'}" nhận đúng một tin: "${n[2]} …"`, async () => { const d = chuDay(n.may); return [d.length === 1 && d[0] === `${n[2]} ${LOI}`, d]; });
  }
  await ca('N4 người tắt Ưu đãi không nhận tin đẩy, không có trong hộp tin; người chưa có App cũng không bị ghi là đã gửi', async () => {
    const hopTat = (await goi('GET', '/kh/thong-bao', undefined, Tat.tk)).j.data || []; const dong = await db.query('SELECT khach_id FROM tb_km_nhan WHERE tin_id = ?', [idTin]);
    return [idTin > 0 && chuDay(mayTat).length === 0 && !hopTat.some((t) => t.noi_dung.includes(LOI)) && dong.length === 8 && !dong.some((d) => [Tat.id, KhongApp.id].includes(Number(d.khach_id))), { dong: dong.length, hop: hopTat.length }];
  });
  await ca('N5 hộp tin trong App của khách cũng mang đúng tên người đó', async () => {
    const h = await goi('GET', '/kh/thong-bao', undefined, NGUOI[0].kh.tk), h2 = await goi('GET', '/kh/thong-bao', undefined, NGUOI[1].kh.tk);
    return [h.j.data?.some((t) => t.noi_dung === `${NGUOI[0][2]} ${LOI}`) && h2.j.data?.some((t) => t.noi_dung === `${NGUOI[1][2]} ${LOI}`) && !h.chu.includes('Tên từng khách'), moTa(h)];
  });
  await ca('N5b xem trước = tin thật: lời gọi ngăn soạn trả ra trùng chữ máy khách đã nhận, từng người', async () => {
    const r = (await goi('GET', '/pos/thong-bao/tin-ten?gui_cho=sinh_nhat_nay', undefined, tkChu)).j.goi || []; const that = NGUOI.map((n) => (chuDay(n.may)[0] || '').replace(' ' + LOI, ''));
    return [r.length === 8 && [...r].sort().join('|') === that.sort().join('|'), { r, that }];
  });
  await ca('N6 gửi lại đúng lời cho đúng nhóm trong ngày → báo đã gửi, không ai nhận thêm; đổi lời thì gửi được', async () => {
    const a = await goi('POST', '/pos/thong-bao/tin', than(), tkChu); await nghi(200); const truoc = chuDay(NGUOI[0].may).length;
    const b = await goi('POST', '/pos/thong-bao/tin', than({ noi_dung: 'Tên từng khách ơi, mời mình ghé quán.' }), tkChu); await xong(b.j.tin?.id);
    return [a.j.trung === true && truoc === 1 && b.status === 200 && !b.j.trung && chuDay(NGUOI[0].may)[1] === 'Chị Nguyễn Thị Hà ơi, mời mình ghé quán.', { truoc, d: chuDay(NGUOI[0].may) }];
  });
  await ca('N7 một khách: gui_cho khach:<id> → chỉ người đó nhận, đúng tên', async () => {
    const x = NGUOI[2]; const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach:' + x.kh.id, noi_dung: 'Tên từng khách ơi, dạo này khoẻ không?' }), tkChu); await xong(r.j.tin?.id);
    const n = apnsNhan.filter((y) => y.than.aps?.alert?.body?.includes('khoẻ không')); return [n.length === 1 && n[0].may === x.may && n[0].than.aps.alert.body === 'Minh ơi, dạo này khoẻ không?', n];
  });
  await ca('N8 mã khách sai / không có / khách đã xoá → 400 hoặc 0 khách, không gửi cho ai', async () => {
    const xoa = await db.queryOne("SELECT id FROM pos_customers WHERE phone = 'XOA-1'"); const r = [];
    for (const g of ['khach:', 'khach:abc', 'khach:1 OR 1=1', 'khach:-1', 'khach', 'khach:1:2']) r.push((await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: g }), tkChu)).status);
    const d = await goi('GET', `/pos/thong-bao/tin-ten?gui_cho=khach:${xoa.id}`, undefined, tkChu);
    return [r.every((s) => s === 400) && d.status === 200 && d.j.so_khach === 0, `${r.join()} | ${moTa(d)}`];
  });
  await ca('N9 trần ngày: khách đã đủ tin hôm nay → ngăn soạn nói rõ, tin chỉ vào hộp tin, không đẩy thêm', async () => {
    await caiDat('tbkm_toi_da_ngay', '1'); const x = NGUOI[3], truoc = chuDay(x.may).length;
    const d = (await goi('GET', '/pos/thong-bao/tin-ten?gui_cho=khach:' + x.kh.id, undefined, tkChu)).j;
    const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach:' + x.kh.id, noi_dung: 'Tên từng khách ơi, tin quá trần.' }), tkChu); await xong(r.j.tin?.id);
    const hop = (await goi('GET', '/kh/thong-bao', undefined, x.kh.tk)).j.data || []; await caiDat('tbkm_toi_da_ngay', '5');
    return [d.so_nhan === 0 && d.du_tran === 1 && chuDay(x.may).length === truoc && hop.some((t) => t.noi_dung === 'Bạn ơi, tin quá trần.'), { d, sau: chuDay(x.may).length, truoc }];
  });
  await ca('N10 giờ yên lặng: gửi ngay → 409 kèm giờ gợi ý, chưa ghi tin; hẹn theo giờ gợi ý → tin chờ, chưa ai nhận', async () => {
    const h = Number(getNow().slice(11, 13)), hm = (x) => String((x + 24) % 24).padStart(2, '0') + ':00';
    await caiDat('tbkm_bo_gio_yen', '0'); await caiDat('tbkm_gio_yen_tu', hm(h - 1)); await caiDat('tbkm_gio_yen_den', hm(h + 2));
    const b = than({ noi_dung: 'Tên từng khách ơi, tin giờ yên.' }); const r = await goi('POST', '/pos/thong-bao/tin', b, tkChu);
    const n = Number((await db.queryOne("SELECT COUNT(*) AS n FROM tb_km_tin WHERE noi_dung LIKE '%tin giờ yên%'")).n);
    const s = await goi('POST', '/pos/thong-bao/tin', { ...b, hen_luc: r.j.goi_y }, tkChu); await nghi(200); await caiDat('tbkm_bo_gio_yen', '1');
    await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE noi_dung LIKE '%tin giờ yên%'");
    return [r.status === 409 && r.j.code === 'GIO_YEN_LANG' && !!r.j.goi_y && n === 0 && s.status === 200 && s.j.tin.hen_luc === r.j.goi_y && !apnsNhan.some((x) => x.than.aps?.alert?.body?.includes('tin giờ yên')), `${moTa(r)} | ${moTa(s)}`];
  });
  await ca('N11 công tắc thông báo của quán đang tắt → ngăn soạn báo tắt, lệnh gửi 409, không ghi tin', async () => {
    await caiDat('tb_bat', '0'); const d = (await goi('GET', '/pos/thong-bao/tin-ten?gui_cho=sinh_nhat_nay', undefined, tkChu)).j;
    const r = await goi('POST', '/pos/thong-bao/tin', than({ noi_dung: 'Tên từng khách ơi, công tắc tắt.' }), tkChu); await caiDat('tb_bat', '1');
    const n = Number((await db.queryOne("SELECT COUNT(*) AS n FROM tb_km_tin WHERE noi_dung LIKE '%công tắc tắt%'")).n);
    return [d.bat === false && r.status === 409 && r.j.code === 'CONG_TAC_TAT' && n === 0, moTa(r)];
  });
  await ca('N12 quyền: nhân viên → 403 ở cả ngăn soạn lẫn lệnh gửi', async () => {
    const a = await goi('GET', '/pos/thong-bao/tin-ten?gui_cho=sinh_nhat_nay', undefined, tkNv), b = await goi('POST', '/pos/thong-bao/tin', than(), tkNv); return [a.status === 403 && b.status === 403, `${moTa(a)} | ${moTa(b)}`];
  });
  await ca('N13 được gửi thông báo nhưng không được xem tiền: nhóm "Có tiền ví" → 403 ở đếm, ngăn soạn, gửi, sửa; nhóm khác vẫn được', async () => {
    await datQuyen('manager', 'gui_thong_bao_khach', 1); await datQuyen('manager', 'view_reports', 0);
    const u = '/pos/thong-bao'; const t = await goi('POST', u + '/tin', than({ hen_luc: ngayTruoc(getNow(), -1), noi_dung: 'Tên từng khách ơi, hẹn mai.' }), tkQl);
    const s = [await goi('GET', u + '/dem?gui_cho=co_tien_vi', undefined, tkQl), await goi('GET', u + '/tin-ten?gui_cho=co_tien_vi', undefined, tkQl), await goi('POST', u + '/tin', than({ gui_cho: 'co_tien_vi' }), tkQl),
      await goi('PUT', `${u}/tin/${t.j.tin?.id}`, than({ gui_cho: 'co_tien_vi', hen_luc: ngayTruoc(getNow(), -1) }), tkQl)].map((r) => r.status);
    const ok = await goi('GET', u + '/tin-ten?gui_cho=khach_ruot', undefined, tkQl), chu = await goi('GET', u + '/tin-ten?gui_cho=co_tien_vi', undefined, tkChu);
    await goi('POST', `${u}/tin/${t.j.tin?.id}/huy`, {}, tkChu); await datQuyen('manager', 'gui_thong_bao_khach', 0); await datQuyen('manager', 'view_reports', 1);
    return [t.status === 200 && s.every((x) => x === 403) && ok.status === 200 && chu.status === 200, `${t.status} ${s.join()} ${ok.status} ${chu.status}`];
  });
  await ca('N14 nhóm chỉ để xem (sinh nhật cả 7 ngày tới) không gửi được: chỉ mời gửi cho sinh nhật hôm nay', async () => { const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'sinh_nhat_7' }), tkChu); return [r.status === 400, moTa(r)]; });
  await ca('N15 lời quá dài (hơn 89 ký tự) → 400; đúng 89 ký tự → gửi được và tin dài nhất vẫn trong 120', async () => {
    const a = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach:' + NGUOI[0].kh.id, noi_dung: 'Tên từng khách ơi, ' + 'a'.repeat(90) }), tkChu), b = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach:' + NGUOI[0].kh.id, noi_dung: 'Tên từng khách ơi, ' + 'a'.repeat(89) }), tkChu);
    await xong(b.j.tin?.id); const d = chuDay(NGUOI[0].may).pop() || ''; return [a.status === 400 && b.status === 200 && d.endsWith('a'.repeat(89)) && d.length <= 120, `${moTa(a)} | ${moTa(b)} | ${d.length}`];
  });
  await ca('N16 lời trống sau lời gọi → 400', async () => { const r = await goi('POST', '/pos/thong-bao/tin', than({ noi_dung: 'Tên từng khách ơi,' }), tkChu); return [r.status === 400, moTa(r)]; });
  await ca('N17 (K5) tin thường cho Tất cả khách: chữ giữ nguyên, khách không có App vẫn thấy trong hộp tin, gửi lại cùng lời trong ngày vẫn được', async () => {
    const b = than({ gui_cho: 'tat_ca', noi_dung: 'Hôm nay quán có trà mới' }); const x = await goi('POST', '/pos/thong-bao/tin', b, tkChu); await xong(x.j.tin?.id);
    const y = await goi('POST', '/pos/thong-bao/tin', b, tkChu); await xong(y.j.tin?.id); const h = (await goi('GET', '/kh/thong-bao', undefined, KhongApp.tk)).j.data || [];
    return [x.status === 200 && y.status === 200 && x.j.tin.id !== y.j.tin.id && !y.j.trung && h.filter((t) => t.noi_dung === b.noi_dung).length === 2 && chuDay(NGUOI[1].may).includes(b.noi_dung), { h: h.length, y: moTa(y) }];
  });
  await ca('N18 tin mang tên gửi Tất cả khách: người chưa đăng nhập App đọc "Bạn ơi,", không thấy dấu chỗ, không thấy tên ai', async () => {
    const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'tat_ca', noi_dung: 'Tên từng khách ơi, quán nghỉ lễ một ngày.' }), tkChu); await xong(r.j.tin?.id);
    const h = await goi('GET', '/kh/thong-bao/chung'); return [h.j.data?.some((t) => t.noi_dung === 'Bạn ơi, quán nghỉ lễ một ngày.') && !h.chu.includes('Tên từng khách'), moTa(h)];
  });
  await ca('N19 màn Thông báo: tin cho một khách / nhóm có tiền ví hiện bằng tên đọc được; ô "Gửi cho" có ba nhóm mới, không có nhóm ẩn', async () => {
    const x = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'co_tien_vi', noi_dung: 'Tên từng khách ơi, ghé quán nhé.' }), tkChu); await xong(x.j.tin?.id);
    const ds = (await goi('GET', '/pos/thong-bao/tin', undefined, tkChu)).j.da_gui || [], g = ds.map((t) => t.gui_cho), nh = ((await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu)).j.nhom_khach || []).map((n) => n.ma);
    const bc = await goi('GET', `/pos/thong-bao/tin/${x.j.tin?.id}/bao-cao`, undefined, tkChu);
    return [g.includes('Một khách: Minh') && g.includes('Khách còn tiền ví') && !g.some((v) => /^khach:|^co_tien_vi/.test(v)) && bc.j.tin?.gui_cho === 'Khách còn tiền ví'
      && ['sinh_nhat_nay', 'the_sap_het', 'khach_ruot'].every((m) => nh.includes(m)) && !['khach', 'co_tien_vi', 'sinh_nhat_7'].some((m) => nh.includes(m)), { g: [...new Set(g)], nh }];
  });

  // ═══ [G] Màn ═════════════════════════════════════════════════════════════════════════════════════════════════════════
  await require('url') && await manHinh({ goi, tkNv, tkChu, CONG, Me, Con, Ha, db, GUI, KT, LG, NK, TB });

  logGoc(`\n${hong ? C.do : C.xanh}→ ${dat} đạt · ${hong} hỏng${C.het}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

async function manHinh() { /* phần màn: viết cùng giao diện */ }

main().catch((e) => { logGoc(`${C.do}SẬP: ${e && e.stack}${C.het}`); process.exit(2); });
