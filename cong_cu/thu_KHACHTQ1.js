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
  for (const d of [1, 5, 9, 59]) await themDon(R1, ngayTruoc(L, d));
  for (const d of [1, 5, 9]) await themDon(R2, ngayTruoc(L, d));
  await themDon(R2, '2031-06-17T20:00:00');
  for (const d of [1, 5, 9, 60]) await themDon(R3, ngayTruoc(L, d));
  const S0 = await themKhach('Sinh Nay', { ngay_sinh: '1990-06-18' }), S7 = await themKhach('Sinh Bảy', { ngay_sinh: '1988-06-25' }), S3 = await themKhach('Sinh Ba', { ngay_sinh: '2001-06-21' });
  await themKhach('Sinh Tám', { ngay_sinh: '1988-06-26' }); await themKhach('Sinh Qua', { ngay_sinh: '1990-06-17' });
  await themKhach('Sinh Xoá', { sdt: 'XOA-1', ngay_sinh: '1990-06-18' });
  const hangId = Number((await db.queryOne('SELECT id FROM pos_membership_tiers ORDER BY sort_order LIMIT 1')).id);
  const the = (kh, han) => db.run("INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, purchased_at, expires_at, loai) VALUES (?, ?, 'Vàng', '2031-01-01T00:00:00', ?, 'ban')", [kh.sdt, hangId, han]);
  const H5 = await themKhach('Thẻ Năm Ngày'), H8 = await themKhach('Thẻ Tám Ngày'), H0 = await themKhach('Thẻ Hết');
  await the(H5, ngayTruoc(L, -5)); await the(H8, ngayTruoc(L, -8)); await the(H0, ngayTruoc(L, 1));
  const V1 = await themKhach('Ví Có'), V2 = await themKhach('Ví Quà Hết'), V0 = await themKhach('Ví Không');
  await vi(V1.sdt, 50000); await vi(V2.sdt, 30000, { qua: 30000, quaHan: '2031-01-01T00:00:00' }); await vi(V0.sdt, 0);
  const Am = await themKhach('Ví Âm'); await vi(Am.sdt, -20000, { nap: 1 });   // ví âm (dữ liệu cũ) không kéo tổng xuống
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
  await caNhom('O1 Khách ruột: 4 ngày ghé trong 60 ngày tính cả hôm nay (lần xa nhất đúng ngày thứ 60); 3 ngày + 2 đơn một ngày, hoặc lần xa nhất là ngày thứ 61 → không', 'khach_ruot', [R1.ten]);
  await caNhom('O2 Sinh nhật: hôm nay + 7 ngày tới; ngày thứ 8, hôm qua, khách đã xoá → không', 'sinh_nhat_7', [S0.ten, S3.ten, S7.ten]);
  await ca('O2b ô Sinh nhật ghi riêng số hôm nay; danh sách xếp theo ngày gần nhất và nói còn mấy ngày', async () => {
    const o = (await tq(L)).o.find((x) => x.ma === 'sinh_nhat_7'), r = await het('sinh_nhat_7'); return [o.hom_nay === 1 && r.ds.map((x) => x.con_ngay).join() === '0,3,7' && r.ds[1].name === S3.ten, { o, ds: r.ds.map((x) => [x.name, x.con_ngay]) }];
  });
  await caNhom('O3 Thẻ sắp hết: còn 5 ngày; còn 8 ngày, đã hết → không', 'the_sap_het', [H5.ten]);
  await ca('O3b dòng khách ghi hạng thẻ; thẻ đã hết hạn ghi rõ "(hết hạn)"', async () => {
    const x = async (kh) => (await KD.dsKhach(db, { q: kh.sdt, tu: 0 }, L, true)).khach[0].hang, a = await x(H5), b = await x(H0), c = await x(V0); return [/ \(hết hạn\)$/.test(b) && b === a + ' (hết hạn)' && c === null, [a, b, c]];
  });
  await caNhom('O4 Có tiền ví: ví 50.000đ; ví chỉ còn quà đã hết hạn, ví 0, ví âm → không', 'co_tien_vi', [V1.ten]);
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
  await ca('M3b gõ +84… hoặc 84… ra đúng số bắt đầu bằng 0', async () => { const a = await tim(`+84 ${Ha.sdt.slice(1)}`), b = await tim(`84${Ha.sdt.slice(1)}`); return [a === Ha.ten && b === Ha.ten, { a, b }]; });
  await ca('M4 ký tự % và _ là chữ thường, không phải ký tự đại diện', async () => { const a = await tim('100%_'); return [a === Pc.ten, a]; });
  await ca('M5 đăng ký chưa thành khách vẫn tìm thấy', async () => { const a = await tim('dang ky cho'); return [a === 'Đăng Ký Chờ', a]; });

  await ca('M6 tìm ra nhiều hơn một trang, gồm cả đăng ký chưa thành khách: khách đứng trước, đi hết trang không trùng, không sót', async () => {
    const c = await themKhach('Trang Chờ Khách'); for (let i = 0; i < 25; i++) await db.run("INSERT INTO pos_registrations (phone, name, status, created_at) VALUES (?, ?, 'pending', ?)", ['09770002' + String(i).padStart(2, '0'), 'Trang Chờ ' + i, getNow()]);
    const ra = []; let p, tu = 0; do { p = await KD.dsKhach(db, { q: 'trang cho', tu }, L, false); ra.push(...p.khach.map((x) => x.phone)); tu += p.khach.length; } while (p.con && p.khach.length && tu < 100);
    return [ra.length === 26 && new Set(ra).size === 26 && ra[0] === c.sdt && p.tong === 26 && p.con === false, { n: ra.length, khac: new Set(ra).size, tong: p.tong }];
  });

  // ═══ [D] Không lộ tiền ══════════════════════════════════════════════════════════════════════════════════════════════
  muc('[D] nhân viên không nhận số tiền ví ở mọi cửa trả nhiều khách; mở một khách thì có');
  const Me = await themKhach('Mẹ Giàu Tiền'), Con = await themKhach('Con Giàu Tiền', { me: Me.sdt });
  await vi(Me.sdt, 7654321, { nap: 8765432, tieu: 1111111 }); await vi(Con.sdt, 6543219, { nap: 9876543, tieu: 3333324 });
  // kho lâu năm còn cột số dư cũ ngay trong bảng khách (kho mới thì không) — hai cửa cũ trả nguyên dòng nên phải thử với cột đó
  try { await db.run('ALTER TABLE pos_customers ADD COLUMN balance REAL DEFAULT 0'); } catch { /* đã có cột */ }
  await db.run('UPDATE pos_customers SET balance = 7654321 WHERE id IN (?, ?)', [Me.id, Con.id]);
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
  await ca('D7c người duyệt hoàn tiền mà không được xem báo cáo: GET /pos/refunds/pending vẫn thấy yêu cầu, không thấy số dư ví; chủ quán vẫn thấy số dư', async () => {
    await themDon(Con, '2030-01-01T09:00:00'); const don = await db.queryOne('SELECT id FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [Con.sdt]);
    await db.run("INSERT INTO pos_refund_requests (order_id, customer_phone, order_total, refund_amount, status, requested_by, requested_at) VALUES (?, ?, 45000, 45000, 'pending', 'thu', ?)", [don.id, Con.sdt, getNow()]);
    await datQuyen('staff', 'approve_refund', 1); const a = await goi('GET', '/pos/refunds/pending', undefined, tkNv), b = await goi('GET', '/pos/refunds/pending', undefined, tkChu);
    await datQuyen('staff', 'approve_refund', 0); await db.run('DELETE FROM pos_refund_requests'); await db.run('DELETE FROM pos_orders WHERE id = ?', [don.id]);
    return [a.status === 200 && a.j[0]?.refund_amount === 45000 && !SO_LO.test(a.chu) && !/current_balance/.test(a.chu) && b.j[0]?.current_balance === 6543219, `${moTa(a)} | ${moTa(b)}`];
  });
  await ca('D8 nhân viên GET /pos/wallets (mọi ví của quán) → 403, chủ quán → 200', async () => {
    const a = await goi('GET', '/pos/wallets', undefined, tkNv), b = await goi('GET', '/pos/wallets', undefined, tkChu), c = await goi('GET', '/pos/wallets/?has_balance=true', undefined, tkNv);
    return [a.status === 403 && c.status === 403 && b.status === 200 && Array.isArray(b.j) && b.j.some((x) => Number(x.balance) === 7654321), `${a.status} ${c.status} ${b.status}`];
  });
  await ca('D8b nhân viên viết đường khác đi (thêm dấu / ở cuối, chữ hoa) vẫn không lấy được mọi ví, không thấy số dư ở yêu cầu hoàn; chủ quán thì được', async () => {
    const duong = ['/pos/wallets//', '/pos/wallets//?has_balance=true', '/POS/WALLETS//', '/pos//wallets', '/pos/refunds/pending/', '/pos/refunds/pending//', '/POS/refunds/PENDING']; const lo = []; await themDon(Con, '2030-01-01T09:00:00'); const don = await db.queryOne('SELECT id FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [Con.sdt]);
    await db.run("INSERT INTO pos_refund_requests (order_id, customer_phone, order_total, refund_amount, status, requested_by, requested_at) VALUES (?, ?, 45000, 45000, 'pending', 'thu', ?)", [don.id, Con.sdt, getNow()]); await datQuyen('staff', 'approve_refund', 1);
    for (const u of duong) { const r = await goi('GET', u, undefined, tkNv); if (SO_LO.test(r.chu) || KHOA_LO.test(r.chu) || /current_balance/.test(r.chu)) lo.push(`${u} → ${moTa(r)}`); }
    await datQuyen('staff', 'approve_refund', 0); await db.run('DELETE FROM pos_refund_requests'); await db.run('DELETE FROM pos_orders WHERE id = ?', [don.id]); const c = await goi('GET', '/pos/wallets/', undefined, tkChu);
    return [!lo.length && c.status === 200, lo];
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
  // THU-NGAY-1: khách của ca trước sinh đúng hôm nay (28/12, 04/01, 28/02 — sinh 29/02 thì năm thường mừng 28/02…) không lẫn vào số đếm
  await db.run("UPDATE pos_customers SET ngay_sinh = NULL WHERE substr(ngay_sinh, 6) = ? OR (? = '02-28' AND substr(ngay_sinh, 6) = '02-29')", [homNay, homNay]);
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
    return [a.j.trung === true && /hôm nay đã gửi rồi/.test(a.j.canh_bao[0]?.chu) && truoc === 1 && b.status === 200 && !b.j.trung && chuDay(NGUOI[0].may)[1] === 'Chị Nguyễn Thị Hà ơi, mời mình ghé quán.', { truoc, d: chuDay(NGUOI[0].may) }];
  });
  await ca('N7 một khách: gui_cho khach_<id> → chỉ người đó nhận, đúng tên', async () => {
    const x = NGUOI[2]; const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach_' + x.kh.id, noi_dung: 'Tên từng khách ơi, dạo này khoẻ không?' }), tkChu); await xong(r.j.tin?.id);
    const n = apnsNhan.filter((y) => y.than.aps?.alert?.body?.includes('khoẻ không')); return [n.length === 1 && n[0].may === x.may && n[0].than.aps.alert.body === 'Minh ơi, dạo này khoẻ không?', n];
  });
  await ca('N8 mã khách sai / không có / khách đã xoá → 400 hoặc 0 khách, không gửi cho ai', async () => {
    const xoa = await db.queryOne("SELECT id FROM pos_customers WHERE phone = 'XOA-1'"); const r = [];
    for (const g of ['khach_', 'khach_abc', 'khach_1 OR 1=1', 'khach_-1', 'khach', 'khach:1', 'khach_1:2']) r.push((await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: g }), tkChu)).status);
    const d = await goi('GET', `/pos/thong-bao/tin-ten?gui_cho=khach_${xoa.id}`, undefined, tkChu);
    return [r.every((s) => s === 400) && d.status === 200 && d.j.so_khach === 0, `${r.join()} | ${moTa(d)}`];
  });
  await ca('N9 trần ngày: khách đã đủ tin hôm nay → ngăn soạn nói rõ, tin chỉ vào hộp tin, không đẩy thêm', async () => {
    await caiDat('tbkm_toi_da_ngay', '1'); const x = NGUOI[3], truoc = chuDay(x.may).length;
    const d = (await goi('GET', '/pos/thong-bao/tin-ten?gui_cho=khach_' + x.kh.id, undefined, tkChu)).j;
    const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach_' + x.kh.id, noi_dung: 'Tên từng khách ơi, tin quá trần.' }), tkChu); await xong(r.j.tin?.id);
    const hop = (await goi('GET', '/kh/thong-bao', undefined, x.kh.tk)).j.data || []; await caiDat('tbkm_toi_da_ngay', '5');
    return [d.so_nhan === 0 && d.du_tran === 1 && chuDay(x.may).length === truoc && hop.some((t) => t.noi_dung === 'Bạn ơi, tin quá trần.'), { d, sau: chuDay(x.may).length, truoc }];
  });
  await ca('N10 giờ yên lặng: gửi ngay → 409 kèm giờ gợi ý, chưa ghi tin; hẹn theo giờ gợi ý → tin chờ, chưa ai nhận', async () => {
    const h = Number(getNow().slice(11, 13)), hm = (x) => String((x + 24) % 24).padStart(2, '0') + ':00';
    await caiDat('tbkm_bo_gio_yen', '0'); await caiDat('tbkm_gio_yen_tu', hm(h - 1)); await caiDat('tbkm_gio_yen_den', hm(h + 2));
    const b = than({ gui_cho: 'khach_' + NGUOI[0].kh.id, noi_dung: 'Tên từng khách ơi, tin giờ yên.' }); const r = await goi('POST', '/pos/thong-bao/tin', b, tkChu);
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
    const u = '/pos/thong-bao'; const t = await goi('POST', u + '/tin', than({ gui_cho: 'khach_ruot', hen_luc: ngayTruoc(getNow(), -1), noi_dung: 'Tên từng khách ơi, hẹn mai.' }), tkQl);
    const s = [await goi('GET', u + '/dem?gui_cho=co_tien_vi', undefined, tkQl), await goi('GET', u + '/tin-ten?gui_cho=co_tien_vi', undefined, tkQl), await goi('POST', u + '/tin', than({ gui_cho: 'co_tien_vi' }), tkQl),
      await goi('PUT', `${u}/tin/${t.j.tin?.id}`, than({ gui_cho: 'co_tien_vi', hen_luc: ngayTruoc(getNow(), -1) }), tkQl)].map((r) => r.status);
    const ok = await goi('GET', u + '/tin-ten?gui_cho=khach_ruot', undefined, tkQl), chu = await goi('GET', u + '/tin-ten?gui_cho=co_tien_vi', undefined, tkChu);
    await goi('POST', `${u}/tin/${t.j.tin?.id}/huy`, {}, tkChu); await datQuyen('manager', 'gui_thong_bao_khach', 0); await datQuyen('manager', 'view_reports', 1);
    return [t.status === 200 && s.every((x) => x === 403) && ok.status === 200 && chu.status === 200, `${t.status} ${s.join()} ${ok.status} ${chu.status}`];
  });
  await ca('N14 nhóm chỉ để xem (sinh nhật cả 7 ngày tới) không gửi được: chỉ mời gửi cho sinh nhật hôm nay', async () => { const r = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'sinh_nhat_7' }), tkChu); return [r.status === 400, moTa(r)]; });
  await ca('N15 lời quá dài (hơn 89 ký tự) → 400; đúng 89 ký tự → gửi được và tin dài nhất vẫn trong 120', async () => {
    const a = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach_' + NGUOI[0].kh.id, noi_dung: 'Tên từng khách ơi, ' + 'a'.repeat(90) }), tkChu), b = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'khach_' + NGUOI[0].kh.id, noi_dung: 'Tên từng khách ơi, ' + 'a'.repeat(89) }), tkChu);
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
  await ca('N19 màn Thông báo mở lại tin cho một khách / nhóm có tiền ví: tên đọc được, mã gửi lại đúng người đó — không rơi về "Tất cả khách"', async () => {
    const x = await goi('POST', '/pos/thong-bao/tin', than({ gui_cho: 'co_tien_vi', noi_dung: 'Tên từng khách ơi, ghé quán nhé.' }), tkChu); await xong(x.j.tin?.id);
    const { pathToFileURL } = require('url'), K = await import(pathToFileURL(path.join(SRC, 'pages', 'ThongBaoKhach', 'tinh.js')).href);
    const nh = (await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu)).j.nhom_khach || [], ds = (await goi('GET', '/pos/thong-bao/tin', undefined, tkChu)).j.da_gui || [];
    // đúng đường của màn: tuTin → tachNhom → tìm trong nhom_khach → ghepNhom
    const lai = (g) => { const y = ds.find((z) => z.gui_cho === g), f = y && K.tuTin(y, false), n = f && K.tachNhom(f.gui_cho); return f && [K.tenNhom(g, nh), K.ghepNhom(nh.find((z) => z.ma === n.ma), n.so)]; };
    const a = lai('khach_' + NGUOI[2].kh.id), b = lai('co_tien_vi'), ma = nh.map((n) => n.ma);
    return [a?.[0] === 'Một khách: Minh' && a[1] === 'khach_' + NGUOI[2].kh.id && b?.[0] === 'Khách còn tiền ví' && b[1] === 'co_tien_vi' && ['sinh_nhat_nay', 'the_sap_het', 'khach_ruot'].every((m) => ma.includes(m)) && !ma.includes('sinh_nhat_7') && ma[0] === 'tat_ca', { a, b, ma }];
  });
  await ca('N20 được gửi thông báo nhưng không được xem tiền: ô "Gửi cho" không có nhóm "còn tiền ví", tin cũ của nhóm đó chỉ hiện tên', async () => {
    await datQuyen('manager', 'gui_thong_bao_khach', 1); await datQuyen('manager', 'view_reports', 0);
    const nh = ((await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkQl)).j.nhom_khach || []).map((n) => n.ma), g = ((await goi('GET', '/pos/thong-bao/tin', undefined, tkQl)).j.da_gui || []).map((y) => y.gui_cho);
    const u = `/pos/thong-bao/tin/${(await db.queryOne("SELECT id FROM tb_km_tin WHERE gui_cho = 'co_tien_vi' ORDER BY id DESC LIMIT 1")).id}/bao-cao`, bc = (await goi('GET', u, undefined, tkQl)).j.tin?.gui_cho, bcChu = (await goi('GET', u, undefined, tkChu)).j.tin?.gui_cho;
    await datQuyen('manager', 'gui_thong_bao_khach', 0); await datQuyen('manager', 'view_reports', 1);
    return [nh.includes('khach_ruot') && !nh.includes('co_tien_vi') && g.includes('Khách còn tiền ví') && !g.includes('co_tien_vi') && g.includes('khach_' + NGUOI[2].kh.id) && bc === 'Khách còn tiền ví' && bcChu === 'co_tien_vi', { bc, bcChu, nh, g: [...new Set(g)] }];
  });
  // Nhóm theo NGÀY: danh sách nhận tính lúc GỬI — hẹn sang ngày khác thì người nhận không còn là người đang thấy trên màn
  const taoLuc = (luc, b) => TB.taoTin(db, than(b), { nguoi: 'thu' }, luc), maLoi = (r) => JSON.stringify(r).match(/CHI_TRONG_NGAY|GIO_YEN_LANG/)?.[0] || 'được';
  await ca('N21 "Sinh nhật hôm nay" lúc 21:30 (giờ yên lặng): không mời hẹn sang hôm sau; tự hẹn 08:00 mai hay 22:00 tối nay cũng bị từ chối; hẹn 15:00 và 05:00 dời 08:00 cùng ngày thì được; một khách vẫn được mời hẹn hôm sau', async () => {
    await caiDat('tbkm_bo_gio_yen', '0'); await caiDat('tbkm_gio_yen_tu', '21:00'); await caiDat('tbkm_gio_yen_den', '08:00'); const D = '2031-06-18T', loi = (x) => ({ noi_dung: 'Tên từng khách ơi, khuya ' + x });
    const a = await taoLuc(D + '21:30:00', loi('một')), b = await taoLuc(D + '15:00:00', { ...loi('hai'), hen_luc: '2031-06-19T08:00:00' }), b2 = await taoLuc(D + '15:00:00', { ...loi('ba'), hen_luc: D + '22:00:00' }),
      c = await taoLuc(D + '09:00:00', { ...loi('bốn'), hen_luc: D + '15:00:00' }), d = await taoLuc(D + '05:00:00', loi('năm')), e = await taoLuc(D + '21:30:00', { ...loi('sáu'), gui_cho: 'khach_' + NGUOI[0].kh.id });
    await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE trang_thai = 'hen'");
    return [maLoi(a) === 'CHI_TRONG_NGAY' && !a.goi_y && maLoi(b) === 'CHI_TRONG_NGAY' && maLoi(b2) === 'CHI_TRONG_NGAY' && c.tin?.hen_luc === D + '15:00:00' && maLoi(d) === 'GIO_YEN_LANG' && d.goi_y === D + '08:00:00' && maLoi(e) === 'GIO_YEN_LANG' && e.goi_y === '2031-06-19T08:00:00', [a, b, b2, c, d, e]];
  });
  await ca('N22 tin "Sinh nhật hôm nay" hẹn 20:59 mà nhịp chạy trễ sang giờ yên lặng, hoặc máy chủ ngủ tới sáng hôm sau → "Lỡ giờ — đã qua ngày", không ai nhận; tin một khách thì dời sang 08:00 như cũ', async () => {
    const D = '2031-06-18T', cd = await TB.docCaiDatKm(db), dong = (id) => db.queryOne('SELECT trang_thai, ly_do, hen_luc, (SELECT COUNT(*) FROM tb_km_nhan n WHERE n.tin_id = t.id) AS nhan FROM tb_km_tin t WHERE id = ?', [id]), ra = [];
    for (const [luc, b] of [[D + '21:01:00', {}], ['2031-06-19T09:00:00', {}], [D + '21:01:00', { gui_cho: 'khach_' + NGUOI[0].kh.id }]]) {
      const r = await taoLuc(D + '20:00:00', { ...b, noi_dung: 'Tên từng khách ơi, trễ ' + ra.length + '.', hen_luc: D + '20:59:00' });
      await GUI.batDau(await db.queryOne('SELECT * FROM tb_km_tin WHERE id = ?', [r.tin.id]), cd, luc, () => luc); ra.push(await dong(r.tin.id));
    }
    await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE trang_thai = 'hen'"); await caiDat('tbkm_bo_gio_yen', '1');
    return [ra.slice(0, 2).every((x) => x.trang_thai === 'lo_gio' && x.ly_do === 'đã qua ngày' && Number(x.nhan) === 0) && ra[2].trang_thai === 'hen' && ra[2].hen_luc === '2031-06-19T08:00:00', ra];
  });
  await ca('N22b tin "Sinh nhật hôm nay" bắt đầu 20:59, mới gửi được một người thì tới giờ yên lặng; 08:00 hôm sau gửi nốt → những người còn lại không nhận; tin một nhóm khác vẫn gửi nốt', async () => {
    const D = '2031-06-18T', ra = []; await caiDat('tbkm_bo_gio_yen', '0');
    const A = await themKhach('Nốt Một', { ngay_sinh: '1990-06-18' }), B = await themKhach('Nốt Hai', { ngay_sinh: '1990-06-18' }); await themMay(A); await themMay(B); await db.run("UPDATE tb_thiet_bi SET luc_dung = '2031-06-01T00:00:00'");
    for (const g of ['sinh_nhat_nay', 'tat_ca']) {
      const r = await taoLuc(D + '20:58:00', { gui_cho: g, noi_dung: 'Tên từng khách ơi, gửi nốt.', hen_luc: D + '20:59:00' }), cd = await TB.docCaiDatKm(db), dem = async (tt) => Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_nhan WHERE tin_id = ? AND trang_thai = ?', [r.tin.id, tt])).n);
      let lan = 0; await GUI.batDau(await db.queryOne('SELECT * FROM tb_km_tin WHERE id = ?', [r.tin.id]), cd, D + '20:59:00', () => (lan++ ? D + '21:00:00' : D + '20:59:30')); const truoc = [await dem('da'), await dem('cho')];
      await GUI.guiTin(r.tin.id, () => '2031-06-19T08:00:30'); ra.push({ truoc, sau: [await dem('da'), await dem('cho'), await dem('lo_gio')], ly: (await db.queryOne('SELECT ly_do FROM tb_km_tin WHERE id = ?', [r.tin.id])).ly_do });
    }
    await db.run('UPDATE pos_customers SET ngay_sinh = NULL WHERE phone IN (?, ?)', [A.sdt, B.sdt]);   // THU-NGAY-1: chạy bài đúng 18/06 thì hai khách này không lẫn vào S1, S2
    await caiDat('tbkm_bo_gio_yen', '1'); const [a, b] = ra;
    return [a.truoc[0] === 1 && a.truoc[1] >= 1 && a.sau[0] === 1 && a.sau[1] === 0 && a.sau[2] === a.truoc[1] && a.ly === 'đã qua ngày' && b.truoc[1] >= 1 && b.sau[0] > 1 && b.sau[2] === 0, ra];
  });
  await ca('N23 hôm trước đã hẹn cho hôm nay, hôm nay bấm lại đúng lời đó → báo đã có, không thành hai tin; cùng lời cho ngày khác thì được', async () => {
    const n = { gui_cho: 'khach_' + NGUOI[1].kh.id, noi_dung: 'Tên từng khách ơi, hẹn hai lần.' };
    const a = await taoLuc('2031-06-17T15:00:00', { ...n, hen_luc: '2031-06-18T09:30:00' }), b = await taoLuc('2031-06-18T09:00:00', n), c = await taoLuc('2031-06-18T09:00:00', { ...n, hen_luc: '2031-06-19T09:00:00' });
    await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE trang_thai = 'hen'"); return [!a.trung && b.trung === true && b.tin.id === a.tin.id && /đã hẹn gửi lúc 09:30/.test(b.canh_bao[0]?.chu) && !c.trung && c.tin.id !== a.tin.id, [a, b, c]];
  });

  await ca('N24 (K5) đã huỷ, hoặc tin lỡ giờ (chưa ai nhận) → gửi lại đúng lời đó trong ngày được', async () => {
    const n = { gui_cho: 'khach_' + NGUOI[1].kh.id, noi_dung: 'Tên từng khách ơi, gửi lại sau huỷ.', hen_luc: '2031-06-18T15:00:00' }, ra = [];
    for (const tt of ['huy', 'lo_gio']) { const a = await taoLuc('2031-06-18T09:00:00', n); await db.run('UPDATE tb_km_tin SET trang_thai = ? WHERE id = ?', [tt, a.tin.id]); const b = await taoLuc('2031-06-18T09:05:00', n); await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE id = ?", [b.tin.id]); ra.push(!a.trung && !b.trung && b.tin.id !== a.tin.id); }
    return [ra.every(Boolean), ra];
  });

  // ═══ [G] Màn ═════════════════════════════════════════════════════════════════════════════════════════════════════════
  await manHinh({ goi, tkNv, tkChu, CONG, Me, Con, Ha, db, themKhach, vi, themDon, getNow, caiDat, NGUOI, KhongApp });

  logGoc(`\n${hong ? C.do : C.xanh}→ ${dat} đạt · ${hong} hỏng${C.het}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

/** Khung chạy màn THẬT: esbuild gói đúng file .jsx + utils/api.js thật gọi máy chủ thử, React thay bằng bộ hook tối giản (khuôn thu_VOUCHER2.js).
 *  Giả: AuthContext, thongBaoKho (ghi lại câu báo), react-router-dom (ghi lại nơi đi, đường dẫn đặt được), mã ghép màn khách, logo. */
function khungMan(cong) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const FRAG = Symbol.for('khtq.frag');
  const G = globalThis.__TQ = { bao: [], di: [], url: new URLSearchParams(), state: null, quyen: () => true, vai: 'owner', chan: null, hoi: 0, tra: true, mo: [], chep: null };
  let hien = null, hen = () => {};
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const slot = (dau) => { const i = hien.i++; if (!(i in hien.s)) hien.s[i] = dau(); return hien.s[i]; };
  const tao = (type, props, key) => ({ type, props: props || {}, key });
  const R = {
    Fragment: FRAG, jsx: tao, jsxs: tao,
    useState(dau) {
      const s = slot(() => ({ v: typeof dau === 'function' ? dau() : dau }));
      s.set = s.set || ((x) => { const v = typeof x === 'function' ? x(s.v) : x; if (!Object.is(v, s.v)) { s.v = v; hen(); } });
      return [s.v, s.set];
    },
    useRef: (dau) => slot(() => ({ current: dau })),
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; },
    useCallback: (fn, deps) => R.useMemo(() => fn, deps),
    useEffect(fn, deps) { const s = slot(() => ({})); if (!s.da || khac(s.deps, deps)) { s.da = true; s.deps = deps; s.fn = fn; hien.fx.push(s); } },
  };
  R.default = R; G.R = R; G.ve = () => hen();
  const VO = { AuthContext: 'module.exports = { useAuth: () => ({ hasPermission: (q) => globalThis.__TQ.quyen(q), user: { role: globalThis.__TQ.vai } }) };',
    MaGhep: 'module.exports = { __esModule: true, default: function MaGhepManKhach() { return null; }, useQuayManKhach: () => ({ baoPhien: () => {}, q: null, lamMoi: () => {} }) };',
    logoCache: 'module.exports = { getLogo: async () => null };',
    thongBaoKho: 'const b = (k) => (...a) => { globalThis.__TQ.bao.push([k, a.map((x) => (x && x.message) || String(x)).join(" · ")]); };'
      + ' module.exports = { baoXong: b("xong"), baoLoi: b("loi"), baoLoiTu: b("loi"), baoGoc: b("goc"), lyDoLoi: (e) => (e && e.message) || "", dangKy: () => () => {}, laySnapshot: () => [], bo: () => {} };',
    'react-router-dom': 'const T = globalThis.__TQ; const di = (d, o) => { T.di.push([d, o && o.state]); if (o && "state" in o && !o.state) T.state = null; T.ve(); };'
      + ' module.exports = { __esModule: true, useNavigate: () => di, useLocation: () => ({ pathname: "/", state: T.state }), Link: function Link() { return null; },'
      + ' useSearchParams: () => [T.url, (p) => { T.url = new URLSearchParams(p); T.ve(); }] };' };
  const tenNhap = (file, goi) => {
    const s = docTep(file), e = goi.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), ds = new Set();
    for (const m of s.matchAll(new RegExp(`import\\s+([^;]*?)\\s+from\\s+['"]${e}['"]`, 'g'))) {
      const nhom = m[1].match(/\{([^}]*)\}/);
      if (nhom) nhom[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean).forEach((x) => ds.add(x));
    }
    return [...ds];
  };
  const goiRong = (ten) => 'const vo = (k) => Object.defineProperty(function () { return null; }, "name", { value: "Goi_" + k });'
    + ` module.exports = { __esModule: true, default: vo("default"), ${ten.map((t) => `${JSON.stringify(t)}: vo(${JSON.stringify(t)})`).join(', ')} };`;
  const vo = { name: 'khtq', setup(b) {
    b.onResolve({ filter: /\.(css|png|jpe?g|svg|gif|webp)$/ }, () => ({ path: 'css', namespace: 'khtq' }));
    b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'khtq' }));
    b.onResolve({ filter: /(AuthContext|ManKhach\/MaGhep|logoCache|thongBaoKho(\.js)?|^react-router-dom)$/ }, (a) => ({ path: Object.keys(VO).find((x) => a.path.includes(x)), namespace: 'khtq' }));
    b.onResolve({ filter: /^[^./]/ }, (a) => ({ path: 'goi:' + tenNhap(a.importer, a.path).join(','), namespace: 'khtq' }));
    b.onLoad({ filter: /.*/, namespace: 'khtq' }, (a) => ({ loader: 'js', contents: a.path === 'css' ? '' : a.path === 'react' ? 'module.exports = globalThis.__TQ.R;'
      : a.path.startsWith('goi:') ? goiRong(a.path.slice(4).split(',').filter(Boolean)) : VO[a.path] }));
  } };
  const fetchGoc = globalThis.fetch;
  globalThis.fetch = async (u, o) => {   // G.chan(đường): trả { cho: ms } | { hong: true } | { tra: câu trả giả } để dựng mạng chậm / hỏng cho một cửa
    const q = typeof u === 'string' && u.startsWith('/') && G.chan ? G.chan(u, o) : null;
    if (q?.cho) await nghi(q.cho);
    if (q?.hong) throw new TypeError('mạng hỏng (thử)');
    if (q?.tra) return new Response(JSON.stringify(q.tra), { status: 200, headers: { 'Content-Type': 'application/json' } });
    return fetchGoc(typeof u === 'string' && u.startsWith('/') ? `http://127.0.0.1:${cong}${u}` : u, o);
  };
  globalThis.window = { innerWidth: 1400, scrollY: 0, scrollTo() {}, addEventListener() {}, removeEventListener() {}, location: { pathname: '/', href: '' }, URL,
    matchMedia: () => ({ matches: G.rong !== false, addEventListener() {}, removeEventListener() {} }), confirm: () => { G.hoi++; return G.tra; }, open: (d) => { G.mo.push(d); return {}; } };
  globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: true, clipboard: { writeText: async (c) => { if (G.hongChep) throw new Error('không cho chép'); G.chep = c; } } } });
  let token = '';
  globalThis.localStorage = { getItem: (key) => (key === 'pos_token' ? token : null), setItem() {}, removeItem() {} };

  const nap = async (rel) => {
    const kq = await esbuild.build({ entryPoints: [path.join(SRC, ...rel)], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', keepNames: true, logLevel: 'silent',
      define: { 'import.meta.env': '{}' }, plugins: [vo] }).catch((e) => { throw new Error('gói ' + rel.join('/') + ': ' + (e.errors || []).map((x) => x.text).join(' | ')); });
    const m = { exports: {} };
    token = '';   // utils/api.js giữ token đọc được lúc nạp; để trống thì mỗi lệnh đọc lại → một gói chạy được cả hai vai
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    return m.exports.default;
  };
  /** Dựng thành phần gốc; `mo` = tên các thành phần con được chạy thật (còn lại chỉ giữ tên + props). */
  const dung = (Goc, props, mo) => {
    const ds = new Map();
    let cay = null, dangVe = false, lai = false;
    const veNut = (el, duong, gap) => {
      if (el == null || typeof el === 'boolean') return [];
      if (Array.isArray(el)) return el.flatMap((c, i) => veNut(c, `${duong}.${c?.key ?? i}`, gap));
      if (typeof el !== 'object') return [String(el)];
      const { type, props: p } = el;
      if (type === FRAG) return veNut(p.children, duong + '~', gap);
      if (typeof type === 'function' && mo.includes(type.name)) {   // BH-GON-1: hàng nhóm món nằm trong NutChuongTrinh → mở cả nó
        const kh = `${duong}/${type.name}${el.key ?? ''}`;
        if (!ds.has(kh)) ds.set(kh, { s: [], fx: [] });
        const x = ds.get(kh); gap.add(kh);
        const truoc = hien; hien = x; x.i = 0;
        let ra; try { ra = type(p); } finally { hien = truoc; }
        return [{ type, props: p, con: veNut(ra, kh, gap) }];
      }
      if (typeof type === 'function') return [{ type, props: p, con: [] }];
      return [{ type, props: p, con: veNut(p.children, `${duong}>${type}`, gap) }];
    };
    const ve = () => {
      dangVe = true;
      try {
        for (let n = 0; n < 60; n++) {
          lai = false;
          const gap = new Set();
          cay = veNut(tao(Goc, props), '', gap)[0];
          for (const [kh, x] of ds) {
            const fx = x.fx; x.fx = [];
            if (!gap.has(kh)) { for (const s of x.s) if (s && s.don) s.don(); ds.delete(kh); continue; }
            for (const s of fx) { if (s.don) s.don(); const d = s.fn(); s.don = typeof d === 'function' ? d : null; }
          }
          if (!lai) break;
        }
      } finally { dangVe = false; }
    };
    hen = () => { lai = true; if (!dangVe) queueMicrotask(() => { if (lai && !dangVe) ve(); }); };
    ve();
    const tat = (n, kq = []) => { if (n && typeof n === 'object') { kq.push(n); n.con.forEach((c) => tat(c, kq)); } return kq; };
    const chu = (n = cay) => (typeof n === 'string' ? n : n ? n.con.map(chu).join('') : '');
    const m = {
      chu, tim: (dk) => tat(cay).filter(dk), tp: (ten) => tat(cay).filter((n) => typeof n.type === 'function' && n.type.name === ten),
      nut: (c) => tat(cay).filter((n) => n.type === 'button' && (c instanceof RegExp ? c.test(chu(n)) : chu(n).includes(c)))[0],
      go: (nhan, value) => tat(cay).filter((n) => ['input', 'textarea'].includes(n.type) && String(n.props['aria-label'] || n.props.placeholder || '').startsWith(nhan))[0].props.onChange({ target: { value } }),
      doi: async (dk, ms = 4000) => { const het = Date.now() + ms; while (Date.now() < het) { if (dk()) return true; await nghi(20); } return !!dk(); },
    };
    m.bam = (c) => { const n = m.nut(c); if (!n) throw new Error('không thấy nút ' + c); return n.props.onClick({ stopPropagation() {}, preventDefault() {} }); };
    return m;
  };
  return { G, nap, dung, vai: (tk, vai, quyen) => { token = tk; G.vai = vai; G.quyen = quyen; } };
}

async function manHinh({ goi, tkNv, tkChu, CONG, Me, Con, Ha, db, themKhach, vi, themDon, getNow, caiDat, NGUOI, KhongApp }) {
  muc('[G] màn thật: bán hàng bằng ví qua tài khoản nhân viên (chọn khách → mới đọc ví)');
  const M = khungMan(CONG), { G } = M;
  const nv = () => M.vai(tkNv, 'staff', (q) => ['view_customer_balance', 'create_order'].includes(q)), chu = () => M.vai(tkChu, 'owner', () => true);
  const lam = async () => { G.chan = null; G.bao.length = 0; G.di.length = 0; G.mo.length = 0; G.state = null; G.url = new URLSearchParams(); G.hoi = 0; G.tra = true; G.hongChep = false; G.chep = null; G.rong = true; };
  const napCo = async (rel) => { try { return await M.nap(rel); } catch (e) { const loi = e; return () => { throw loi; }; } };
  const BH = await napCo(['pages', 'BanHang', 'BanHangMoi.jsx']);
  const theo = (m) => m.tp('TheKhach')[0]?.props.khach;
  const goKhach = async (m, q) => { m.go('Tìm khách', q); await m.doi(() => m.tim((n) => n.props.className === 'bh-goi-y').length > 0); };
  const banHang = async (q) => { const m = M.dung(BH, {}, ['BanHangMoi', 'ThanhKhach', 'NutTab', 'NutChuongTrinh']); if (q) await goKhach(m, q); return m; };
  const chamVi = (sdt, cho) => { G.chan = (u) => (u.endsWith('/v2/customers/' + sdt) ? { cho } : null); };
  const coVi = (m, so) => m.doi(() => theo(m)?.balance === so);
  await ca('G1 nhân viên tìm rồi chọn khách ở Bán hàng: gợi ý không có tiền, một chạm là khách vào đơn, ví và ví người thân tự về (bán bằng ví như cũ, không thêm thao tác)', async () => {
    await lam(); nv(); const m = await banHang(Con.sdt); const goiY = m.chu(m.tim((n) => n.props.className === 'bh-goi-y')[0]); m.bam(Con.ten); await nghi(5); const ngay = theo(m)?.phone; await coVi(m, 6543219);
    return [ngay === Con.sdt && theo(m)?.balance === 6543219 && theo(m).parent_balance === 7654321 && !/TK|6\.543\.219/.test(goiY) && goiY.includes(Con.sdt), { goiY, ngay, vi: theo(m)?.balance }];
  });
  await ca('G2 bấm khách A (máy chủ chậm), đổi sang khách B: câu trả muộn của A không đè ví của B', async () => {
    await lam(); nv(); const m = await banHang('giàu tiền'); chamVi(Me.sdt, 400); m.bam(Me.ten); await nghi(5); m.tp('TheKhach')[0].props.onDoi(); await nghi(5);
    await goKhach(m, 'giàu tiền'); m.bam(Con.ten); await coVi(m, 6543219); await nghi(450); return [theo(m)?.phone === Con.sdt && theo(m).balance === 6543219, { ten: theo(m)?.name, vi: theo(m)?.balance }];
  });
  await ca('G2b bấm khách (máy chủ chậm) rồi đổi kênh = đơn mới: đơn mới không có khách, câu trả muộn không gắn lại', async () => {
    await lam(); nv(); const m = await banHang(Con.sdt); chamVi(Con.sdt, 300); m.bam(Con.ten); await nghi(5); m.tp('HangKenh')[0].props.onDoi(null); await nghi(450); return [!theo(m) && m.tp('HangKenh').length === 1, { ten: theo(m)?.name }];
  });
  await ca('G2c từ tab Khách sang (máy chủ chậm) rồi đổi kênh, hoặc chọn khách khác: khách gửi sang không chen vào', async () => {
    await lam(); nv(); chamVi(Me.sdt, 500); G.state = { khach: Me.sdt }; const m = await banHang(); await nghi(5); m.tp('HangKenh')[0].props.onDoi(null); await nghi(650); const a = theo(m)?.name;
    await lam(); nv(); chamVi(Me.sdt, 1200); G.state = { khach: Me.sdt }; const m2 = await banHang(Con.sdt); m2.bam(Con.ten); await coVi(m2, 6543219); await nghi(1100); return [!a && theo(m2)?.phone === Con.sdt, { a, b: theo(m2)?.name }];
  });
  await ca('G3 đọc ví hỏng: bỏ khách khỏi đơn, báo chọn lại (không bán với số dư đoán); chọn lại thì được', async () => {
    await lam(); nv(); const m = await banHang(Con.sdt); G.chan = (u) => (/\/v2\/customers\/\d+$/.test(u) ? { hong: true } : null);
    m.bam(Con.ten); await m.doi(() => m.chu().includes('Chưa đọc được'), 20000); const bao = m.chu(), truoc = theo(m); G.chan = null; await goKhach(m, Con.sdt); m.bam(Con.ten); await coVi(m, 6543219);
    return [!truoc && bao.includes('Chưa đọc được tài khoản của ' + Con.ten) && theo(m)?.balance === 6543219, bao.slice(0, 200)];
  });
  await ca('G3a đọc ví của A chậm rồi HỎNG khi đã đổi sang B: B vẫn ở trong đơn, không báo lỗi của A; khách gửi từ tab Khách mở hỏng cũng vậy', async () => {
    await lam(); nv(); const m = await banHang('giàu tiền'); G.chan = (u) => (u.endsWith('/v2/customers/' + Me.sdt) ? { cho: 500, hong: true } : null); m.bam(Me.ten); await nghi(5); m.tp('TheKhach')[0].props.onDoi(); await nghi(5);
    await goKhach(m, 'giàu tiền'); m.bam(Con.ten); await coVi(m, 6543219); await nghi(4000); const a = [theo(m)?.phone, m.chu().includes('Chưa đọc được')];
    await lam(); nv(); G.chan = (u) => (u.endsWith('/v2/customers/' + Me.sdt) ? { cho: 900, hong: true } : null); G.state = { khach: Me.sdt }; const m2 = await banHang(Con.sdt); m2.bam(Con.ten); await coVi(m2, 6543219); await nghi(5000);
    return [a[0] === Con.sdt && !a[1] && theo(m2)?.phone === Con.sdt && !m2.chu().includes('Chưa mở được khách'), { a, b: theo(m2)?.name, chu: m2.chu().includes('Chưa mở được khách') }];
  });
  await ca('G3b (K5) khách cũ lưu số có dấu cách (cửa đọc một khách trả 404): vẫn gắn được vào đơn, ví 0', async () => {
    await lam(); nv(); await themKhach('Số Viết Cách', { sdt: '0966 123 456' }); const m = await banHang('Số Viết Cách'); m.bam('Số Viết Cách'); await coVi(m, 0); return [theo(m)?.phone === '0966 123 456' && theo(m).balance === 0, { kh: theo(m)?.phone, vi: theo(m)?.balance }];
  });
  await ca('G4 (K5) khách đang bị khoá: vẫn không gắn vào đơn, vẫn báo bán như khách lẻ', async () => {
    await lam(); nv(); const m = await banHang(Ha.sdt); m.bam(Ha.ten); await m.doi(() => m.chu().includes('đang khoá — bán')); return [!theo(m) && m.chu().includes('bán như khách lẻ'), m.chu().slice(0, 200)];
  });
  const hopQuet = (m) => m.tp('QrScanModal')[0]?.props;
  await ca('G4b quét thẻ: gắn đúng khách, có ví; đóng hộp quét khi máy chủ còn chậm rồi chọn người khác → thẻ về muộn không đè', async () => {
    await db.run("UPDATE pos_customers SET qr_code = 'TQD-THU01' WHERE id = ?", [Me.id]); await lam(); nv(); const m = await banHang(); m.bam('Quét thẻ'); await nghi(5); await hopQuet(m).onResult('TQD-THU01'); await coVi(m, 7654321); const a = theo(m)?.phone;
    const m2 = await banHang(); G.chan = (u) => (u.includes('/customers/qr/') ? { cho: 700 } : null); m2.bam('Quét thẻ'); await nghi(5); const cho = hopQuet(m2).onResult('TQD-THU01'); hopQuet(m2).onClose(); await nghi(5);
    await goKhach(m2, Con.sdt); m2.bam(Con.ten); await coVi(m2, 6543219); await cho; await nghi(100); return [a === Me.sdt && theo(m2)?.phone === Con.sdt, { a, b: theo(m2)?.name }];
  });
  await ca('G4d đóng hộp quét khi máy chủ còn chậm rồi KHÔNG chọn ai: thẻ về muộn không tự gắn khách', async () => {
    await lam(); nv(); const m = await banHang(); G.chan = (u) => (u.includes('/customers/qr/') ? { cho: 200 } : null); m.bam('Quét thẻ'); await nghi(5); const cho = hopQuet(m).onResult('TQD-THU01'); hopQuet(m).onClose(); await cho; await nghi(300); return [!theo(m), { ten: theo(m)?.name }];
  });
  await ca('G4c (K5) quét thẻ của khách đang bị khoá: không gắn vào đơn, báo bán như khách lẻ', async () => {
    await db.run("UPDATE pos_customers SET qr_code = 'TQD-THU02' WHERE id = ?", [Ha.id]); await lam(); nv(); const m = await banHang(); m.bam('Quét thẻ'); await nghi(5); const r = await hopQuet(m).onResult('TQD-THU02'); await nghi(20); return [r === undefined && !theo(m) && m.chu().includes('đang khoá — bán như khách lẻ'), { r, chu: m.chu().slice(0, 200) }];
  });
  await ca('G5 từ tab Khách bấm "Nạp tiền" (nhân viên): màn Bán hàng mở với đúng khách, có ví, đang ở nhóm Nạp tiền; dùng một lần', async () => {
    await lam(); nv(); await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, created_at, updated_at) VALUES ('Nạp thử', 100000, 110000, ?, ?)", [getNow(), getNow()]);
    G.state = { khach: Con.sdt, nhom: 'nap' }; const m = M.dung(BH, {}, ['BanHangMoi', 'ThanhKhach', 'NutTab', 'NutChuongTrinh']);
    await m.doi(() => theo(m)); await m.doi(() => m.tim((n) => String(n.props.className || '').includes('bh-tab') && n.props.className.includes('bh-chon') && m.chu(n).includes('Nạp tiền')).length > 0, 2000);
    const tab = m.tim((n) => String(n.props.className || '').includes('bh-tab') && n.props.className.includes('bh-chon')).map((n) => m.chu(n)).join();
    return [theo(m)?.phone === Con.sdt && theo(m).balance === 6543219 && tab.includes('Nạp tiền') && G.state === null, { ten: theo(m)?.name, tab, state: G.state }];
  });
  await ca('G5b BH-GON-1: nút "Nạp tiền" nằm CÙNG hàng với nhóm món (một hàng bh-hang-tren), hàng biết nhóm đang chọn để tự kéo tới nút đó', async () => {
    await lam(); nv(); G.state = { khach: Con.sdt, nhom: 'nap' }; const m = M.dung(BH, {}, ['BanHangMoi', 'ThanhKhach', 'NutTab', 'NutChuongTrinh']); await m.doi(() => m.nut('Nạp tiền')); await m.doi(() => m.tp('NutChuongTrinh')[0]?.props.nhom, 2000);
    const h = m.tim((n) => n.props.className === 'bh-hang-tren'), hang = m.tp('NutChuongTrinh')[0]; return [h.length === 1 && /Tất cả[\s\S]*Nạp tiền/.test(m.chu(h[0])) && m.chu(hang).includes('Nạp tiền') && hang.props.nhom !== undefined, { h: h.map((x) => m.chu(x)), nhom: hang?.props.nhom }];
  });
  await ca('G6 từ tab Khách bấm "Bán hàng" với khách có thẻ: ưu đãi hạng hiện ngay (không phải -0%)', async () => {
    await lam(); nv(); const the = await themKhach('Khách Có Thẻ'), h = await db.queryOne('SELECT id, name, discount_percent FROM pos_membership_tiers ORDER BY sort_order LIMIT 1');
    await db.run("INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, purchased_at, expires_at, loai) VALUES (?, ?, ?, ?, '2099-01-01T00:00:00', 'ban')", [the.sdt, h.id, h.name, getNow()]);
    await db.run('UPDATE pos_membership_tiers SET discount_percent = 12 WHERE id = ?', [h.id]);
    G.state = { khach: the.sdt }; const m = M.dung(BH, {}, ['BanHangMoi', 'ThanhKhach']); await m.doi(() => m.tp('TheKhach')[0]?.props.hang);
    await db.run('UPDATE pos_membership_tiers SET discount_percent = ? WHERE id = ?', [h.discount_percent, h.id]);
    return [m.tp('TheKhach')[0]?.props.hang === `${h.name} · -12%`, m.tp('TheKhach')[0]?.props.hang];
  });
  await ca('G7 từ tab Khách với khách bị khoá: không gắn, báo bán như khách lẻ', async () => {
    await lam(); nv(); G.state = { khach: Ha.sdt }; const m = M.dung(BH, {}, ['BanHangMoi', 'ThanhKhach']); await m.doi(() => m.chu().includes('đang khoá')); return [!theo(m) && m.chu().includes('bán như khách lẻ'), m.chu().slice(0, 200)];
  });
  await ca('G8 số dư đổi lúc đang thu (lamMoiSoDu): đọc lại đúng một khách, không qua cửa tìm; chỉ gắn khi đơn vẫn của khách đó', async () => {
    const f = docTep(path.join(SRC, 'pages', 'BanHang', 'BanHangMoi.jsx')), i = f.indexOf('const lamMoiSoDu'), than = f.slice(i, f.indexOf('\n  };', i)), gan = f.match(/const ganVi = .*/)?.[0] || '';
    return [i > 0 && /ganVi\(await customersV2Api\.get\(khach\.phone\)\)/.test(than) && !/search\(/.test(than) && /k && k\.phone === moi\.phone \?/.test(gan), than.slice(0, 200) + gan];
  });
  await ca('G9 đang đọc ví thì chưa thu được (kể cả khi giá đã về), đọc xong thu được ngay; nút "Trừ tài khoản" nói đang đọc, không nói "chưa có số dư"', async () => {
    await lam(); nv(); const { pathToFileURL } = require('url'), TH = await import(pathToFileURL(path.join(SRC, 'pages', 'BanHang', 'tinh.js')).href);
    const m = await banHang(Con.sdt); await m.doi(() => m.nut('Nạp tiền')); chamVi(Con.sdt, 1200); m.bam(Con.ten); await nghi(5); m.bam('Nạp tiền'); await nghi(20); m.bam('Nạp thử'); await m.doi(() => m.tp('ThuTien').length); await nghi(700);
    const dang = [m.tp('ThuTien')[0]?.props.coSo, theo(m)?.balance ?? null]; await coVi(m, 6543219); await m.doi(() => m.tp('ThuTien')[0]?.props.coSo); const sau = m.tp('ThuTien')[0]?.props.coSo;
    return [dang[0] === false && dang[1] === null && sau === true && /Đang đọc/.test(TH.lyDoKhongTru({ khach: { phone: '1' } })) && TH.lyDoKhongTru({ khach: { balance: 0 } }) === 'Khách chưa có số dư', { dang, sau }];
  });

  muc('[H] màn thật: tab Khách');
  const KH = await napCo(['pages', 'Customers.jsx']); const DU = ['Customers', 'DanhSach', 'TongQuan', 'SoanTin'];
  const mo = async (vai) => { vai(); const m = M.dung(KH, {}, DU); await m.doi(() => m.tim((n) => n.props.className === 'kq-o6').length && m.tim((n) => /^kh-dong/.test(n.props.className || '')).length); return m; };
  const oNut = (m) => (m.tim((n) => n.props.className === 'kq-o6')[0]?.con || []).map((n) => m.chu(n));
  const dongKh = (m) => m.tim((n) => /^kh-dong/.test(n.props.className || ''));
  await ca('H1 nhân viên: sáu ô, ô cuối là "Tất cả"; danh sách không có một số tiền nào, không nút Nhắn tin', async () => {
    await lam(); const m = await mo(nv); m.go('Tìm khách', 'giàu tiền'); await m.doi(() => m.chu().includes('Tìm thấy')); const c = m.chu();
    m.go('Tìm khách', ''); await m.doi(() => m.chu().includes('Vừa ghé quán')); const o = oNut(m); m.bam(/Tất cả/); await nghi(30); await m.doi(() => dongKh(m).length > 0);
    return [o.length === 6 && o[5].includes('Tất cả') && !o.join().includes('tiền ví') && dongKh(m).length > 0 && !/\d\.\d{3}đ/.test(c + m.chu()) && !m.nut('Nhắn tin'), { o, c: c.slice(0, 160) }];
  });
  await ca('H2 nhân viên mở khách: thấy ví, điểm; bấm A (chậm) rồi B → màn là của B với ví của B', async () => {
    await lam(); const m = await mo(nv); m.go('Tìm khách', 'giàu tiền'); await m.doi(() => dongKh(m).length === 2); G.chan = (u) => (u.endsWith('/v2/customers/' + Me.sdt) ? { cho: 400 } : null);
    dongKh(m).find((n) => m.chu(n).includes(Me.ten)).props.onClick(); dongKh(m).find((n) => m.chu(n).includes(Con.ten)).props.onClick();
    await m.doi(() => m.chu().includes('6.543.219đ')); await nghi(500); const c = m.chu(); return [c.includes('6.543.219đ') && !c.includes('7.654.321đ') && !m.nut('Nhắn tin'), c.slice(0, 200)];
  });
  await ca('H1b nhân viên không có quyền gửi: mở ô Sinh nhật có khách hôm nay vẫn không có nút "Nhắn tin cho…"', async () => {
    await lam(); const m = await mo(nv); m.bam(/Sinh nhật/); await m.doi(() => /Hôm nay: \d+ khách/.test(m.chu())); return [/Hôm nay: [1-9]\d* khách/.test(m.chu()) && !m.nut('Nhắn tin'), m.chu().slice(0, 300)];
  });
  await ca('H2b bấm ô Khách ruột (chậm) rồi ô Tất cả: danh sách về muộn của ô trước không đè lên', async () => {
    await lam(); const m = await mo(nv); G.chan = (u) => (u.includes('nhom=khach_ruot') ? { cho: 400 } : null); m.bam(/Khách ruột/); await nghi(20); m.bam(/Tất cả/); const dau = () => m.tim((n) => n.props.className === 'kq-dau').map((n) => m.chu(n)).join('|'); await m.doi(() => / khách$/.test(dau())); const a = dau(); await nghi(500);
    return [/^\d+ khách$/.test(a) && dau() === a, [a, dau()]];
  });
  await ca('H2c hạng và voucher của khách A về muộn không hiện ở màn khách B', async () => {
    await lam(); const m = await mo(nv); m.go('Tìm khách', 'giàu tiền'); await m.doi(() => dongKh(m).length === 2); let hoi = 0;
    G.chan = (u) => { if (!u.includes(Me.sdt) || u.includes('/v2/')) return null; if (u.includes('/loyalty/vouchers/')) { hoi++; return { cho: 400, tra: { success: true, data: [{ code: 'A1' }, { code: 'A2' }, { code: 'A3' }] } }; } if (/tier|membership/.test(u)) { hoi++; return { cho: 400, tra: { success: true, data: { tier_id: 1, tier_name: 'HẠNG CỦA A', status: 'active' } } }; } return null; };
    dongKh(m).find((n) => m.chu(n).includes(Me.ten)).props.onClick(); await nghi(5); dongKh(m).find((n) => m.chu(n).includes(Con.ten)).props.onClick(); await m.doi(() => m.chu().includes('6.543.219đ')); await nghi(600); const c = m.chu();
    return [hoi === 2 && !c.includes('HẠNG CỦA A') && !/Voucher3/.test(c), { hoi, c: c.slice(-500) }];
  });
  await ca('H3 mở thẳng từ link ?phone=: đúng khách, có số lần ghé, xoá tham số; số lạ → báo, không treo "Đang mở"', async () => {
    await lam(); await themDon({ sdt: Con.sdt, ten: Con.ten }, getNow()); G.url = new URLSearchParams({ phone: Con.sdt }); const m = await mo(nv); await m.doi(() => m.chu().includes('6.543.219đ') && m.chu().includes('ghé 1 lần'));
    const c = m.chu(), het = !G.url.get('phone'); G.url = new URLSearchParams({ phone: '0999888777' }); const m2 = await mo(nv); await m2.doi(() => G.bao.length);
    return [c.includes('6.543.219đ') && c.includes('ghé 1 lần') && het && G.bao.some(([l, x]) => l === 'loi' && x.includes('0999888777')) && !m2.chu().includes('Đang mở'), { c: c.slice(0, 120), bao: G.bao }];
  });
  await ca('H4 điện thoại: mở khách thì danh sách ẩn mà không mất (bộ lọc còn), có "← Khách hàng"', async () => {
    await lam(); G.rong = false; const m = await mo(nv); m.bam(/Tất cả/); await nghi(30); await m.doi(() => dongKh(m).length > 0); dongKh(m)[0].props.onClick(); await m.doi(() => m.nut('← Khách hàng'));
    const an = m.tim((n) => n.props.hidden === true).length === 1, con = m.tim((n) => n.props['aria-pressed'] === true).length === 1; return [an && con && !!G.url.get('khach'), { an, con, url: String(G.url) }];
  });
  await ca('H5 sửa ghi chú ngay trên màn: lưu đúng chữ, ví vẫn còn sau khi lưu', async () => {
    await lam(); G.url = new URLSearchParams({ phone: Con.sdt }); const m = await mo(chu); await m.doi(() => m.chu().includes('6.543.219đ')); m.bam('Thêm ghi chú'); await m.doi(() => m.nut('Lưu ghi chú')); m.go('Ghi chú khách', 'Không đường'); await nghi(20);
    m.bam('Lưu ghi chú'); await m.doi(() => G.bao.length && m.chu().includes('Không đường')); const d = (await db.queryOne('SELECT discount_note AS g FROM pos_customers WHERE phone = ?', [Con.sdt])).g;
    return [d === 'Không đường' && m.chu().includes('6.543.219đ') && !!m.nut('Không đường'), { d }];
  });
  await ca('H5b mạng chậm: chưa đọc xong khách thì nút ghi chú khoá (không mở ô trống đè mất ghi chú cũ); đọc xong mở ra đúng ghi chú đang có', async () => {
    await lam(); G.chan = (u) => (u.endsWith('/v2/customers/' + Con.sdt) ? { cho: 400 } : null); G.url = new URLSearchParams({ phone: Con.sdt }); const m = await mo(chu); const n = m.tim((x) => x.props.className === 'kq-gchu')[0], khoa = n?.props.disabled === true && m.chu().includes('Đang mở');
    const nutGc = () => m.tim((x) => x.props.className === 'kq-gchu')[0]; await m.doi(() => nutGc() && !nutGc().props.disabled); nutGc().props.onClick(); await nghi(20); const o = m.tim((x) => x.type === 'input' && x.props['aria-label'] === 'Ghi chú khách')[0]?.props.value; return [khoa && o === 'Không đường', { khoa, o }];
  });
  await ca('H5c đầu màn một khách gọi kèm xưng hô như thẻ khách', async () => {
    await lam(); G.url = new URLSearchParams({ phone: NGUOI[0].kh.sdt }); const m = await mo(nv); await m.doi(() => m.nut('Địa chỉ giao hàng')); const h = m.tim((x) => x.type === 'h2').map((x) => m.chu(x)); return [h.some((x) => x.startsWith('Chị Nguyễn Thị Hà')), h];
  });
  await ca('H6 bốn nút: Bán hàng, Nạp tiền sang màn Bán hàng mang đúng khách; Tặng, Đổi quà mở tại chỗ', async () => {
    await lam(); G.url = new URLSearchParams({ phone: Con.sdt }); const m = await mo(chu); await m.doi(() => m.chu().includes('6.543.219đ')); G.di.length = 0; m.bam('Bán hàng'); m.bam('Nạp tiền');
    m.bam('Tặng'); await nghi(20); const tang = m.tp('TangKhach').length; m.bam('Đổi quà'); await nghi(20); const qua = m.tp('DoiQua')[0]?.props.moNgoai;
    return [JSON.stringify(G.di) === JSON.stringify([['/', { khach: Con.sdt }], ['/', { khach: Con.sdt, nhom: 'nap' }]]) && tang === 1 && qua === true && m.tp('TangKhach').length === 0, { di: G.di, tang, qua }];
  });
  const MUC = [['Địa chỉ giao hàng', ['TheKhach']], ['Thông tin khách', ['HoSoKhach']], ['Lịch sử ví', ['ViKhach']], ['Gift card', ['GiftCardKhach']], ['Đăng nhập App', ['MaDangNhapApp', 'XoaMatKhauApp', 'FaceIdKhach']], ['Hạng thành viên', ['CapHang']], ['Khoá tài khoản', ['KhoaKhach']]];
  await ca('H7 "Việc khác" còn đủ mọi chức năng cũ; mục Khoá tài khoản chỉ chủ quán', async () => {
    await lam(); G.url = new URLSearchParams({ phone: Con.sdt }); const m = await mo(chu); await m.doi(() => m.nut('Địa chỉ giao hàng')); const thieu = [];
    for (const [ten, tp] of MUC) { m.bam(ten); await nghi(20); for (const x of tp) if (!m.tp(x).length) thieu.push(`${ten}: ${x}`); if (ten === 'Thông tin khách' && !m.chu().includes('Ngày sinh')) thieu.push('ngày sinh'); }
    const dc = m.tim((n) => n.props.chiDiaChi !== undefined).length; await lam(); G.url = new URLSearchParams({ phone: Con.sdt }); const m2 = await mo(nv); await m2.doi(() => m2.nut('Địa chỉ giao hàng'));
    return [!thieu.length && dc === 0 && !m2.nut('Khoá tài khoản') && !!m2.nut('Hạng thành viên'), thieu];
  });
  await ca('H8 tìm một số chưa có: mời thêm khách (điền sẵn số) và cấp mã App; tên không có → chỉ báo', async () => {
    await lam(); const m = await mo(nv); m.go('Tìm khách', '0912 000 999'); await m.doi(() => m.nut('Thêm khách này')); const c = m.chu(); m.bam('Cấp mã đăng nhập App'); await nghi(20); const ma = m.tp('MaAppSoMoi')[0]?.props.so; m.bam('Thêm khách này'); await nghi(20);
    const o = m.tim((n) => n.type === 'input' && n.props.placeholder === '0901234567')[0]?.props.value; m.go('Tìm khách', 'zzz khong co'); await m.doi(() => m.chu().includes('Không có khách tên'));
    return [c.includes('Số 0912000999 chưa có trong danh sách') && ma === '0912000999' && o === '0912000999' && !m.nut('Thêm khách này'), { ma, o }];
  });
  await ca('H9 chủ quán: số trên từng ô = số ở tiêu đề danh sách mở ra; ô có tiền ví hiện tiền từng người', async () => {
    await lam(); const m = await mo(chu); const lech = [], xem = [];
    for (const n of oNut(m)) {
      const so = Number(n.match(/^\d+/)[0]), ten = n.replace(/^\d+/, '').replace(/\d+ hôm nay$/, ''); m.bam(new RegExp(`^${so}${ten}`)); await nghi(30); await m.doi(() => dongKh(m).length === Math.min(so, 20) && !m.chu().includes('Đang tải'), 2000);
      const dau = m.tim((x) => /^kq-dau/.test(x.props.className || '')).map((x) => Number((m.chu(x).match(/: (\d+) khách$/) || m.chu(x).match(/^(\d+)/))?.[1])); const tong = dau.reduce((a, b) => a + b, 0); xem.push([ten, so, tong]); if (tong !== so || dongKh(m).length !== Math.min(so, 20)) lech.push([ten, so, tong, dongKh(m).length]);
      if (ten === 'Có tiền ví' && !m.chu(dongKh(m)[0]).includes('đ')) lech.push('không có tiền');
    }
    return [xem.length === 6 && !lech.length && xem[0][1] > 0 && xem[5][1] > 0, lech.length ? lech : xem];
  });
  await ca('H10 "Xem thêm" nối trang, không trùng', async () => {
    await lam(); const m = await mo(chu); const n1 = dongKh(m).length;
    // giữa hai trang, một khách chưa hiện vừa mua → cả danh sách dịch một dòng, người cuối trang 1 lại đứng đầu trang 2
    const sau = (await goi('GET', '/pos/khach/ds?tu=21', undefined, tkChu)).j.khach[0]; await themDon({ sdt: sau.phone, ten: sau.name }, getNow());
    m.bam('Xem thêm'); await m.doi(() => dongKh(m).length > n1); const s = dongKh(m).map((n) => m.chu(n)); return [n1 === 20 && s.length === 39 && new Set(s).size === s.length, [n1, s.length, new Set(s).size]];
  });

  muc('[S] ngăn soạn: nhóm, một khách, Zalo');
  const moNhom = async (o) => { const m = await mo(chu); m.bam(new RegExp(o)); await m.doi(() => m.nut('Nhắn tin cho')); const nut = m.chu(m.nut('Nhắn tin cho')); m.bam('Nhắn tin cho'); await m.doi(() => m.chu().includes('sẽ thấy')); return { m, nut }; };
  const dongTin = async (loi) => Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_tin WHERE noi_dung LIKE ?', [`%${loi}%`])).n);
  await db.run("UPDATE tb_km_nhan SET luc = '2030-01-01T09:00:00'");   // các ca [N] đã đẩy đủ trần hôm nay → coi như tin của ngày khác
  await ca('S1 nhóm sinh nhật: chỉ mời gửi cho hôm nay; ngăn ghi bao nhiêu người nhận, bao nhiêu chưa có App; bấm "Xem khách khác" ra tên người khác', async () => {
    await lam(); const { m, nut } = await moNhom('Sinh nhật'); const c = m.chu(), dau = c.match(/([^.]+) sẽ thấy/)?.[1]; m.bam('Xem khách khác'); await nghi(20); const sau = m.chu().match(/([^.]+) sẽ thấy/)?.[1];
    return [nut === 'Nhắn tin cho 10 khách này' && c.includes('Nhắn 10 khách sinh nhật hôm nay') && c.includes('8 khách có App sẽ nhận') && c.includes('1 khách chưa có App') && c.includes('Tên từng khách ơi,') && dau && sau && dau !== sau, { nut, dau, sau, c: c.slice(-400) }];
  });
  await ca('S2 gửi nhóm: hỏi lại một lần; không đồng ý thì không gửi; bấm hai lần liền → một lệnh, một tin', async () => {
    await lam(); const { m } = await moNhom('Sinh nhật'); m.go('Lời nhắn', 'màn thử gửi nhóm nhé.'); await nghi(20); G.tra = false; await m.bam(/^Gửi \d+ tin/); const khong = await dongTin('màn thử gửi nhóm'), hoi1 = G.hoi; G.tra = true; let lenh = 0; G.chan = (u, o) => { if (o?.method === 'POST' && u.endsWith('/thong-bao/tin')) lenh++; return null; };
    const n = m.nut(/^Gửi \d+ tin/).props.onClick; await Promise.all([n(), n()]); const co = await dongTin('màn thử gửi nhóm');
    return [khong === 0 && hoi1 === 1 && G.hoi === 2 && lenh === 1 && co === 1 && G.bao.some(([l, x]) => l === 'xong' && x.includes('8 tin')) && !m.chu().includes('sẽ thấy'), { khong, hoi: G.hoi, lenh, co, bao: G.bao }];
  });
  const moMot = async (sdt) => { await lam(); G.url = new URLSearchParams({ phone: sdt }); const m = await mo(chu); await m.doi(() => m.nut('Nhắn tin')); await nghi(50); m.bam(/^ ?Nhắn tin$/); await m.doi(() => m.chu().includes('sẽ thấy')); return m; };
  const HaApp = NGUOI[0].kh, LOI_ZALO = 'Tin đi từ Zalo đang đăng nhập trên máy này.';
  await ca('S3 một khách có App: có cả "Gửi trong App" và "Nhắn Zalo"; gửi không hỏi lại, đúng một người', async () => {
    const m = await moMot(HaApp.sdt); m.go('Lời nhắn', 'màn thử một người.'); await nghi(20); const c = m.chu(), hai = !!m.nut('Gửi trong App') && !!m.nut('Nhắn Zalo'); await m.bam('Gửi trong App');
    const t = await db.queryOne("SELECT gui_cho, noi_dung FROM tb_km_tin WHERE noi_dung LIKE '%màn thử một người%'"); return [hai && c.includes('Chị Nguyễn Thị Hà ơi, màn thử một người.') && c.includes('Tin trong App là một chiều') && G.hoi === 0 && t?.gui_cho === `khach_${HaApp.id}` && t.noi_dung === 'Tên từng khách ơi, màn thử một người.', { t, bao: G.bao }];
  });
  await ca('S4 khách chưa có App: chỉ "Nhắn Zalo"; dưới nút ghi tin đi từ Zalo của máy này; bấm → chép lời có tên RỒI mở zalo.me đúng số; báo "Đã chép", không báo đã gửi', async () => {
    const m = await moMot(KhongApp.sdt); const c = m.chu(), nutApp = !!m.nut('Gửi trong App'); await m.bam('Nhắn Zalo'); const loi = G.bao.map((b) => b[1]).join();
    return [!nutApp && c.indexOf('Nhắn Zalo') < c.indexOf(LOI_ZALO) && c.includes('chưa có App nên nhắn qua Zalo') && /^Không Có App ơi, .{20,}/.test(G.chep || '') && G.mo.join() === `https://zalo.me/${KhongApp.sdt}` && loi === 'Đã chép lời nhắn, dán vào Zalo' && !/đã gửi/i.test(loi + c), { c: c.slice(-200), chep: G.chep, mo: G.mo, loi }];
  });
  await ca('S5 máy không cho chép: không mở Zalo, hiện nguyên lời có tên để tự chép, kèm đường mở Zalo', async () => {
    const m = await moMot(KhongApp.sdt); G.hongChep = true; await m.bam('Nhắn Zalo'); await nghi(20); const o = m.tim((n) => n.type === 'textarea' && n.props.readOnly)[0]?.props.value, a = m.tim((n) => n.type === 'a')[0]?.props.href;
    return [G.mo.length === 0 && /^Không Có App ơi, /.test(o || '') && a === `https://zalo.me/${KhongApp.sdt}` && !G.bao.length, { o, a, mo: G.mo, bao: G.bao }];
  });
  await ca('S6 người tắt nhận Ưu đãi: không có nút gửi trong App, nói rõ vì sao', async () => {
    const x = await db.queryOne("SELECT phone FROM pos_customers WHERE name = 'Tắt Ưu Đãi'"); const m = await moMot(x.phone); return [!m.nut('Gửi trong App') && !!m.nut('Nhắn Zalo') && m.chu().includes('không nhận Ưu đãi'), m.chu().slice(-200)];
  });
  await ca('S7 giờ yên lặng: mời hẹn giờ, đồng ý → tin hẹn đúng giờ gợi ý', async () => {
    const h = Number(getNow().slice(11, 13)), hm = (x) => String((x + 24) % 24).padStart(2, '0') + ':00'; const m = await moMot(HaApp.sdt); m.go('Lời nhắn', 'màn thử giờ yên.'); await nghi(20);
    await caiDat('tbkm_bo_gio_yen', '0'); await caiDat('tbkm_gio_yen_tu', hm(h - 1)); await caiDat('tbkm_gio_yen_den', hm(h + 2)); await m.bam('Gửi trong App'); await caiDat('tbkm_bo_gio_yen', '1');
    const t = await db.queryOne("SELECT trang_thai, hen_luc FROM tb_km_tin WHERE noi_dung LIKE '%màn thử giờ yên%'"); return [G.hoi === 1 && t?.trang_thai === 'hen' && t.hen_luc > getNow() && G.bao.some(([l, x]) => l === 'xong' && x.startsWith('Đã hẹn gửi')), { t, bao: G.bao }];
  });

  await ca('S8 bấm Enter trong ô lời nhắn: thành dấu cách (tin một dòng), gửi được', async () => {
    const m = await moMot(HaApp.sdt); m.go('Lời nhắn', 'màn thử hai\ndòng.'); await nghi(20); await m.bam('Gửi trong App'); const x = await db.queryOne("SELECT noi_dung FROM tb_km_tin WHERE noi_dung LIKE '%màn thử hai%'"); return [x?.noi_dung === 'Tên từng khách ơi, màn thử hai dòng.', { x, bao: G.bao }];
  });
  await ca('S9 bấm gửi lại đúng lời đã gửi hôm nay: màn nói đã gửi rồi, không báo "Đang gửi"', async () => {
    const m = await moMot(HaApp.sdt); m.go('Lời nhắn', 'màn thử hai dòng.'); await nghi(20); await m.bam('Gửi trong App'); return [G.bao.length === 1 && /đã (hẹn gửi|gửi rồi)/.test(G.bao[0][1]) && !/Đang gửi/.test(G.bao[0][1]), G.bao];
  });

  muc('[C] chữ trên màn (Khach/tinh.js)');
  const { pathToFileURL } = require('url'); let T = {}; try { T = await import(pathToFileURL(path.join(SRC, 'pages', 'Khach', 'tinh.js')).href); } catch { /* gốc chưa có → các ca đỏ */ }
  await ca('C1 dòng tổng quan: tăng, giảm, bằng, chưa đủ số — chữ đúng chiều', () => {
    const c = ['len', 'xuong', 'bang', 'chua_du'].map((chieu, i) => T.cauTuan({ nay: 9, truoc: 0, chenh: [3, -4, 0, 0][i], chieu }).join('|'));
    return [/đang lên\|.*9 khách, thêm 3 /.test(c[0]) && /vắng hơn\|.*9 khách, bớt 4 /.test(c[1]) && /đều như/.test(c[2]) && !/thêm|bớt/.test(c[2] + c[3]) && /Chưa đủ số/.test(c[3]), c];
  });
  await ca('C2 tỉ lệ chưa đủ mẫu → "chưa đủ số", không hiện 0%; 0% thật vẫn hiện 0%', () => { const a = [T.chuPhanTram({ mau: 3, phan_tram: null }), T.chuPhanTram({ mau: 20, phan_tram: 0 })]; return [a[0] === 'chưa đủ số' && a[1] === '0%', a]; });
  await ca('C3 dòng khách: hôm nay, hôm qua, n ngày; sinh nhật hôm nay, ngày mai, còn n ngày (vắt năm)', () => {
    const h = '2026-12-28', d = (x) => T.dongPhu(x, h); const a = [d({ so_ghe: 3, ghe_cuoi: h }), d({ so_ghe: 1, ghe_cuoi: '2026-12-27' }), d({ so_ghe: 2, ghe_cuoi: '2026-11-28' }), d({ con_ngay: 0 }), d({ con_ngay: 1 }), d({ con_ngay: 7 }), d({ so_ghe: 0 }), d({ so_ghe: 0, cho_duyet: true })];
    return [a.join('|') === 'Ghé 3 lần · hôm nay|Ghé 1 lần · hôm qua|Ghé 2 lần · 30 ngày trước|Sinh nhật hôm nay|Sinh nhật 29/12, ngày mai|Sinh nhật 4/1, còn 7 ngày|Chưa ghé lần nào|Đăng ký App, chưa có trong sổ khách', a];
  });
  await ca('C4 đủ 9 tới 11 chữ số mới coi là số điện thoại; 8 và 12 thì không', () => { const a = ['12345678', '123456789', '09120009991', '091200099912', 'Hà 912'].map(T.soDangGo); return [a.join() === ',123456789,09120009991,,', a]; });
  await ca('C5 mọi câu mẫu nằm trong giới hạn lời của máy chủ; mọi ô gửi được đều có câu mẫu', () => {
    const H = require(path.join(MAY_CHU, 'thong_bao', 'hangSo.js')).LOI_GOI; const dai = Object.values(T.MAU_TIN).flat().filter((x) => x[1].length > H.loi_toi_da); const thieu = Object.entries(T.O_KHACH).filter(([m, o]) => o.gui && !T.MAU_TIN[m]?.length); return [!dai.length && !thieu.length && T.MAU_TIN.mot.length > 0, { dai, thieu }];
  });
}

main().catch((e) => { logGoc(`${C.do}SẬP: ${e && e.stack}${C.het}`); process.exit(2); });
