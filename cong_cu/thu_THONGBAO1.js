#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THONG-BAO-1 — tin "Đơn đã sẵn sàng" về điện thoại khách (App iPhone: APNs · App web: Web Push)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (da56a39: chưa có cửa /thiet-bi, chưa có bảng tb_*, nút "Xong" không gửi gì). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_THONGBAO1.js            (--may-chu <thư mục server>: chạy trên bản sao — viec/THONG-BAO-1/dot_bien.py)
 *
 *  Khuôn thu_MATKHAU1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). KHÔNG gọi Apple / Google thật:
 *  - APNs GIẢ = máy chủ http2 (h2c) trên 127.0.0.1, trỏ bằng APNS_MAY_CHU (khuôn PAYOS_BASE_URL). Khoá .p8 thử sinh lúc chạy (EC P-256).
 *  - Web Push GIẢ = máy chủ http trên 127.0.0.1; endpoint http:// đó ghi THẲNG vào tb_thiet_bi (cửa đăng ký chặn http — ca T8 riêng).
 *    "Trình duyệt giả" giữ khoá riêng ECDH + auth → GIẢI MÃ thân aes128gcm (RFC 8291) bằng http_ece để so nội dung.
 *  - Đơn App dựng thẳng trong CSDL (đơn + phiên đã thu + pos_don_app 'dang_lam'); nút "Xong" gọi THẬT cửa quầy POST /api/pos/kh/don-app/:id/xong.
 *  Mọi dòng máy chủ in ra (console.*) được GOM để ca T20 soát: không token / endpoint / khoá / tên món.
 *  Ca nào ném lỗi (vd bảng chưa có trên code gốc) → ✗ ca đó, bài vẫn chạy tiếp và in dòng tổng.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const http2 = require('http2');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_thongbao1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_thongbao1_nv_' + Date.now();
const KHOA_KH = 'thu_thongbao1_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_thongbao1';
process.env.GUI_MA_KHACH = 'gia';

// Khoá thử sinh lúc chạy — không phải khoá thật nào.
const P8 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const KHOA_P8 = P8.privateKey.export({ type: 'pkcs8', format: 'pem' });
const APNS = { APNS_KHOA_P8: KHOA_P8, APNS_KEY_ID: 'KEYTHU1234', APNS_TEAM_ID: 'TEAMTHU123', APNS_BUNDLE_ID: 'vn.tqd.thu', APNS_MOI_TRUONG: 'sandbox' };
const ecVapid = crypto.createECDH('prime256v1'); ecVapid.generateKeys();
const VAPID = { VAPID_KHOA_CONG_KHAI: ecVapid.getPublicKey().toString('base64url'), VAPID_KHOA_BI_MAT: ecVapid.getPrivateKey().toString('base64url'),
  VAPID_LIEN_HE: 'mailto:thu@quan-thu.vn' };
const datEnv = (o, co) => { for (const [k2, v] of Object.entries(o)) { if (co) process.env[k2] = v; else delete process.env[k2]; } };
datEnv(APNS, true); datEnv(VAPID, true);

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const nhatKy = [];
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const chuoi = (x) => (typeof x === 'string' ? x : x instanceof Error ? x.stack || x.message : (() => { try { return JSON.stringify(x); } catch { return String(x); } })());
const gom = (...a) => { nhatKy.push(a.map(chuoi).join(' ')); };
// Log máy chủ bị GOM suốt lượt chạy (cả việc gửi nền sau khi đã trả lời quầy) — dòng của bài in bằng logGoc.
const imLang = () => { console.log = gom; console.error = gom; console.warn = gom; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
// Ca bọc: lỗi ném ra (bảng chưa có, hàm chưa có…) → ✗ đúng ca đó, không sập bài.
const ca = async (ten, fn) => { try { await fn(); } catch (e) { k(ten + ' (ném lỗi)', false, String(e && e.message).slice(0, 160)); } };
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cho = async (dk, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await dk()) return true; await ngu(20); } return !!(await dk()); };

// ── APNs giả (h2c) ─────────────────────────────────────────────────────────
const apnsNhan = [];   // { token, path, headers, than, t }
const apnsKieu = new Map();   // token → 'treo' | 410 | 'bad' | 500
const apns = http2.createServer();
apns.on('stream', (st, h) => {
  let than = '';
  st.setEncoding('utf8');
  st.on('data', (d) => { than += d; });
  st.on('end', () => {
    const token = String(h[':path'] || '').split('/').pop();
    apnsNhan.push({ token, path: h[':path'], headers: h, than, t: Date.now() });
    const kieu = apnsKieu.get(token);
    if (kieu === 'treo') return;
    if (kieu === 410) { st.respond({ ':status': 410 }); return st.end(JSON.stringify({ reason: 'Unregistered' })); }
    if (kieu === 'bad') { st.respond({ ':status': 400 }); return st.end(JSON.stringify({ reason: 'BadDeviceToken' })); }
    if (kieu === 500) { st.respond({ ':status': 500 }); return st.end(JSON.stringify({ reason: 'InternalServerError' })); }
    st.respond({ ':status': 200, 'apns-id': 'x' }); st.end();
  });
  st.on('error', () => {});
});
apns.on('sessionError', () => {});
// ── Web Push giả ──────────────────────────────────────────────────────────
const webNhan = [];   // { duong, headers, than (Buffer), t }
const webKieu = new Map();   // đường → 'treo' | 404 | 410 | 500
const webSv = http.createServer((req, res) => {
  const ph = [];
  req.on('data', (d) => ph.push(d));
  req.on('end', () => {
    webNhan.push({ duong: req.url, headers: req.headers, than: Buffer.concat(ph), t: Date.now() });
    const kieu = webKieu.get(req.url);
    if (kieu === 'treo') return;
    if (kieu === 'chuyen') { res.writeHead(302, { Location: '/bi-chuyen' + req.url }); return res.end(); }   // dịch vụ đẩy "chuyển hướng" về chỗ khác
    res.statusCode = typeof kieu === 'number' ? kieu : 201; res.end();
  });
});
const nghe = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)));

async function main() {
  const portApns = await nghe(apns), portWeb = await nghe(webSv);
  process.env.APNS_MAY_CHU = `http://127.0.0.1:${portApns}`;
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const ece = require(path.join(GOC, 'node_modules', 'http_ece'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  let thongBao = null;
  try { thongBao = require(path.join(MAY_CHU, 'utils', 'thongBao.js')); } catch { thongBao = null; }
 

  const tkVai = async (role) => {
    if (role !== 'owner') await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['tb1_' + role, role, role]);
    const u = await db.queryOne(role === 'owner' ? "SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1" : 'SELECT id FROM pos_users WHERE username = ?', ['tb1_' + role]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkChu = await tkVai('owner'), tkNv = await tkVai('staff');
  const goi = async (method, url, body, tk) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const t0 = Date.now();
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(tho.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho, ms: Date.now() - t0 };
    } finally { /* log vẫn gom */ }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const caiDat = (key, v) => (v === null ? db.run('DELETE FROM pos_settings WHERE key = ?', [key])
    : db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(v)]));
  let soSdt = 0;
  const khachMoi = async (ten) => {
    const sdt = '09' + String(52000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at, updated_at) VALUES (?, ?, ?, ?)', [sdt, ten, getNow(), getNow()])).lastInsertRowid);
    return { sdt, id, tk: jwt.sign({ loai: 'kh', id, pv: 0 }, KHOA_KH, { expiresIn: '1h' }) };
  };
  const hex = (n) => crypto.randomBytes(Math.ceil(n / 2)).toString('hex').slice(0, n);
  // Trình duyệt giả: khoá ECDH + auth; endpoint tuỳ chọn (http:// giả chỉ ghi thẳng CSDL)
  const trinhDuyet = (endpoint) => { const e = crypto.createECDH('prime256v1'); e.generateKeys(); const auth = crypto.randomBytes(16);
    return { e, auth, sub: { endpoint, keys: { p256dh: e.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } } }; };
  const dkApns = (tk, token, them = {}) => goi('POST', '/kh/thiet-bi', { loai: 'apns', token, ...them }, tk);
  const dkWeb = (tk, sub, them = {}) => goi('POST', '/kh/thiet-bi', { loai: 'webpush', subscription: sub, ...them }, tk);
  const mayCua = (khachId) => db.query('SELECT * FROM tb_thiet_bi WHERE khach_id = ? ORDER BY id', [khachId]);
  // Máy APNs / web ghi THẲNG (bỏ qua cửa — endpoint http giả không qua được cửa)
  let soDuong = 0;
  const themApnsThang = async (khachId, token = hex(64)) => {
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, ?, ?)", [khachId, token, getNow(), getNow()]);
    return token;
  };
  const themWebThang = async (khachId) => {
    const duong = `/day/${++soDuong}-${hex(10)}`;
    const td = trinhDuyet(`http://127.0.0.1:${portWeb}${duong}`);
    await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, p256dh, auth, cho_phep, luc_tao, luc_dung) VALUES (?, 'webpush', ?, ?, ?, 1, ?, ?)",
      [khachId, td.sub.endpoint, td.sub.keys.p256dh, td.sub.keys.auth, getNow(), getNow()]);
    return { ...td, duong };
  };
  // Đơn App đã thu, đang làm — nhận tại quán hoặc có thẻ giao
  let soDon = 0;
  const donApp = async (kh, { giao = false } = {}) => {
    const n = ++soDon, code = `HD-TB1-${String(100 + n).padStart(4, '0')}`;
    const oid = Number((await db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_at) VALUES (?, ?, 'Khách TB', 30000, 'transfer', 'completed', ?)",
      [code, kh.sdt, getNow()])).lastInsertRowid);
    const pid = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, con_lai, cach, trang_thai, het_han, order_id, luc_chot, nguoi_tao, tao_luc)
      VALUES ('{}', 30000, ?, 30000, 'payos', 'da_thu', ?, ?, ?, 'app_kh', ?)`, [kh.sdt, getNow(), oid, getNow(), getNow()])).lastInsertRowid);
    const ma = `APP${hex(8).toUpperCase()}`;
    const id = Number((await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tien_trinh_quay, tao_luc) VALUES (?, ?, ?, 'b', ?, ?, 'dang_lam', ?)`,
      [ma, kh.sdt, 'khoa-' + n, JSON.stringify({ dong: [{ ten: 'Trà sen thử', so_luong: 1 }] }), pid, getNow()])).lastInsertRowid);
    if (giao) {
      await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, tao_luc) VALUES (?, 'Người nhận', ?, 'Số 2 Phố Thử', 'BIKE', 'dang_pha', ?)`,
        [oid, kh.sdt, getNow()]);
    }
    return { id, ma, code, so: code.split('-').pop() };
  };
  const xong = (d) => goi('POST', `/pos/kh/don-app/${d.id}/xong`, {}, tkNv);
  const apnsToi = (token) => apnsNhan.filter((x) => x.token === token);
  const webToi = (duong) => webNhan.filter((x) => x.duong === duong);
  const daGui = (ma) => db.queryOne('SELECT * FROM tb_da_gui WHERE ma_don = ?', [ma]);
  const xongGui = (ma) => cho(async () => { try { const r = await daGui(ma); return r && r.so_may !== null && r.so_may !== undefined; } catch { return false; } });
  const giaiMa = (td, than) => JSON.parse(ece.decrypt(than, { version: 'aes128gcm', privateKey: td.e, authSecret: td.auth.toString('base64url') }).toString('utf8'));

  const A = await khachMoi('Khách A'), B = await khachMoi('Khách B');
  await caiDat('tb_bat', '1');

  // ═══ A2 — bảng ═════════════════════════════════════════════════════════
  muc('[A2] bảng máy nhận thông báo + nhật ký gửi (bước nâng cấp chỉ THÊM)');
  await ca('T12 bảng', async () => {
    const bang = new Set((await db.query("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name));
    k('T12 có bảng tb_thiet_bi + tb_da_gui', bang.has('tb_thiet_bi') && bang.has('tb_da_gui'));
    const buoc = await db.queryOne("SELECT ten FROM pos_nang_cap WHERE ten LIKE '%_thong_bao'");
    k('T12 bước nâng cấp *_thong_bao đã ghi pos_nang_cap', !!buoc, JSON.stringify(buoc));
    const cot = (await db.query('PRAGMA table_info(tb_thiet_bi)')).map((c) => c.name);
    k('T12 tb_thiet_bi đủ cột khach_id, loai, dia_chi, p256dh, auth, ten_may, cho_phep, luc_tao, luc_dung',
      ['khach_id', 'loai', 'dia_chi', 'p256dh', 'auth', 'ten_may', 'cho_phep', 'luc_tao', 'luc_dung'].every((c) => cot.includes(c)), cot.join(','));
    const t = hex(64);
    await themApnsThang(A.id, t);
    let trung = false; try { await themApnsThang(B.id, t); } catch { trung = true; }
    k('T12 UNIQUE (loai, dia_chi): chèn trùng token → lỗi', trung);
    let loaiLa = false; try { await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, luc_tao, luc_dung) VALUES (?, 'sms', 'x', ?, ?)", [A.id, getNow(), getNow()]); } catch { loaiLa = true; }
    k('T12 CHECK loai ∈ {apns, webpush}', loaiLa);
    await db.run('DELETE FROM tb_thiet_bi');
    let trungTin = false;
    await db.run("INSERT INTO tb_da_gui (ma_don, loai_tin, luc) VALUES ('X1', 'don_san_sang', ?)", [getNow()]);
    try { await db.run("INSERT INTO tb_da_gui (ma_don, loai_tin, luc) VALUES ('X1', 'don_san_sang', ?)", [getNow()]); } catch { trungTin = true; }
    k('T12 tb_da_gui UNIQUE (ma_don, loai_tin)', trungTin);
    const cotTin = (await db.query('PRAGMA table_info(tb_da_gui)')).map((c) => c.name);
    k('T12 tb_da_gui không có cột token / nội dung', !cotTin.some((c) => /token|dia_chi|noi_dung|p256dh|auth/.test(c)), cotTin.join(','));
    const chay = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    imLang(); const lai = await chay.chayNangCap({ beginTransaction: db.beginTransaction, query: db.query });
    k('T12 chạy bộ nâng cấp lần hai → không hỏng', lai.hong === null, String(lai.hong));
  });

  // ═══ A1 — cửa ══════════════════════════════════════════════════════════
  muc('[A1] cửa GET /thiet-bi/khoa-web · POST /thiet-bi · DELETE /thiet-bi/:id');
  let idA1 = null;
  const tokA = hex(64);
  await ca('T1', async () => {
    const r = await dkApns(A.tk, tokA.toUpperCase(), { ten_may: 'iPhone của A', cho_phep: { don_san_sang: true } });
    idA1 = r.j.id;
    k('T1 đăng ký APNs → 200 { id }', r.status === 200 && Number.isInteger(r.j.id), moTa(r));
    const m = await mayCua(A.id);
    k('T1 một dòng của khách A, token lưu chữ thường, tên máy đúng', m.length === 1 && m[0].dia_chi === tokA && m[0].ten_may === 'iPhone của A' && m[0].loai === 'apns', JSON.stringify(m.map((x) => x.ten_may)));
    k('T1 câu trả lời KHÔNG chứa token', !r.tho.toString().toLowerCase().includes(tokA));
  });
  await ca('T2', async () => {
    const r = await dkApns(A.tk, tokA, { ten_may: 'iPhone mới' });
    const m = await mayCua(A.id);
    k('T2 đăng ký lại cùng token → cùng id, vẫn 1 dòng, tên máy cập nhật', r.status === 200 && r.j.id === idA1 && m.length === 1 && m[0].ten_may === 'iPhone mới', `${moTa(r)} · id ${r.j.id}/${idA1} · ${m.length}`);
  });
  await ca('T3', async () => {
    const r = await dkApns(B.tk, tokA);
    const a = await mayCua(A.id), b = await mayCua(B.id);
    k('T3 khách B đăng ký token của máy A (đổi tài khoản) → cùng id, máy chuyển sang B, A còn 0', r.status === 200 && r.j.id === idA1 && a.length === 0 && b.length === 1 && b[0].id === idA1,
      `${moTa(r)} · A ${a.length} · B ${b.length}`);
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T4', async () => {
    const C1 = await khachMoi('Khách 11 máy');
    const D1 = await khachMoi('Khách chuyển máy');
    const tokCu = hex(64);
    const rD = await dkApns(D1.tk, tokCu);   // đăng ký TRƯỚC → id nhỏ nhất
    const ids = [];
    for (let i = 0; i < 10; i++) {
      const r = await dkApns(C1.tk, hex(64));
      ids.push(r.j.id);
      await db.run("UPDATE tb_thiet_bi SET luc_dung = strftime('%Y-%m-%dT%H:%M:%S', ?, ?) WHERE id = ?", [getNow(), `-${100 - i} minutes`, r.j.id]);   // máy 0 cũ nhất
    }
    const r11 = await dkApns(C1.tk, hex(64));
    const con = (await mayCua(C1.id)).map((m) => m.id);
    k('T4 máy thứ 11 → 200, còn ĐÚNG 10 máy', r11.status === 200 && con.length === 10, `${moTa(r11)} · ${con.length}`);
    k('T4 máy dùng cũ nhất bị gỡ, máy MỚI còn', !con.includes(ids[0]) && con.includes(r11.j.id) && ids.slice(1).every((x) => con.includes(x)));
    // Máy chuyển từ khách khác sang (id NHỎ nhất, luc_dung mới) — phần tử mới không được là cái bị loại
    await db.run("UPDATE tb_thiet_bi SET luc_dung = '2020-01-01T00:00:00' WHERE id = ?", [rD.j.id]);
    // 10 máy kia ghi luc_dung SAU giờ máy chủ (đồng hồ lệch / cùng giây) → máy vừa đăng ký vẫn không được là cái bị gỡ
    await db.run("UPDATE tb_thiet_bi SET luc_dung = strftime('%Y-%m-%dT%H:%M:%S', ?, '+1 minutes') WHERE khach_id = ?", [getNow(), C1.id]);
    const rChuyen = await dkApns(C1.tk, tokCu);
    const con2 = (await mayCua(C1.id)).map((m) => m.id);
    k('T4 máy vừa đăng ký (chuyển sang, id nhỏ nhất) KHÔNG bị gỡ; vẫn 10 máy', rChuyen.status === 200 && con2.length === 10 && con2.includes(rD.j.id), `${moTa(rChuyen)} · ${con2.length} · ${con2.includes(rD.j.id)}`);
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T5-T6', async () => {
    const rb = await dkApns(B.tk, hex(64)), ra = await dkApns(A.tk, hex(64));
    const x = await goi('DELETE', `/kh/thiet-bi/${rb.j.id}`, undefined, A.tk);
    k('T5 khách A gỡ máy của khách B → 404 KHONG_TIM_THAY, máy B còn', x.status === 404 && x.j.code === 'KHONG_TIM_THAY' && (await mayCua(B.id)).length === 1, moTa(x));
    const y = await goi('DELETE', `/kh/thiet-bi/${ra.j.id}`, undefined, A.tk);
    k('T6 khách A gỡ máy của mình → 200 { da_xoa: true }, máy hết', y.status === 200 && y.j.da_xoa === true && (await mayCua(A.id)).length === 0, moTa(y));
    const z = await goi('DELETE', `/kh/thiet-bi/${ra.j.id}`, undefined, A.tk);
    k('T6 gỡ lại → 404 KHONG_TIM_THAY', z.status === 404 && z.j.code === 'KHONG_TIM_THAY', moTa(z));
    const w = await goi('DELETE', '/kh/thiet-bi/abc', undefined, A.tk);
    k('T6 id không phải số → 404', w.status === 404, moTa(w));
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T7', async () => {
    const sai = [['loai lạ', { loai: 'sms', token: hex(64) }], ['loai "web"', { loai: 'web', token: hex(64) }], ['thiếu token', { loai: 'apns' }],
      ['token 63', { loai: 'apns', token: hex(63) }], ['token 201', { loai: 'apns', token: hex(201) }], ['token không hex', { loai: 'apns', token: 'g'.repeat(64) }],
      ['token số', { loai: 'apns', token: 1234 }], ['thân rỗng', {}]];
    for (const [ten, than] of sai) {
      const r = await goi('POST', '/kh/thiet-bi', than, A.tk);
      k(`T7 ${ten} → 400 YEU_CAU_KHONG_HOP_LE`, r.status === 400 && r.j.code === 'YEU_CAU_KHONG_HOP_LE', moTa(r));
    }
    for (const n of [64, 200]) { const r = await dkApns(A.tk, hex(n)); k(`T7 token ${n} ký tự → 200`, r.status === 200, moTa(r)); }
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T8', async () => {
    const sai = ['http://fcm.googleapis.com/fcm/send/x', 'https://127.0.0.1/x', 'https://10.0.0.1/x', 'https://localhost/x', 'https://[::1]/x',
      'https://fcm.googleapis.com.evil.vn/x', 'https://evil.vn/fcm.googleapis.com', 'https://evilfcm.googleapis.com/x', 'https://xnotify.windows.com/x',
      'https://notify.windows.com/x', 'https://fcm.googleapis.com:8443/x', 'https://u:p@fcm.googleapis.com/x', 'https://fcm.googleapis.com./x', 'khong-phai-url', ''];
    for (const ep of sai) {
      const r = await dkWeb(A.tk, trinhDuyet(ep).sub);
      k(`T8 endpoint ${ep || '(rỗng)'} → 400`, r.status === 400 && r.j.code === 'YEU_CAU_KHONG_HOP_LE', moTa(r));
    }
    const r0 = await dkWeb(A.tk, null);
    k('T8 webpush thiếu subscription → 400', r0.status === 400, moTa(r0));
    for (const ep of ['https://fcm.googleapis.com/fcm/send/abc', 'https://updates.push.services.mozilla.com/wpush/v2/abc', 'https://web.push.apple.com/QAbc',
      'https://wns2-par02p.notify.windows.com/w/?token=abc']) {
      const r = await dkWeb(A.tk, trinhDuyet(ep).sub);
      k(`T8 endpoint ${new URL(ep).hostname} → 200`, r.status === 200 && Number.isInteger(r.j.id), moTa(r));
    }
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T9', async () => {
    const ep = 'https://fcm.googleapis.com/fcm/send/t9';
    const td = trinhDuyet(ep);
    const sua = (keys) => ({ endpoint: ep, keys: { ...td.sub.keys, ...keys } });
    const p64 = td.e.getPublicKey().subarray(0, 64).toString('base64url');
    const p65x = Buffer.concat([Buffer.from([5]), td.e.getPublicKey().subarray(1)]).toString('base64url');
    for (const [ten, than] of [['p256dh 64 byte', sua({ p256dh: p64 })], ['p256dh 65 byte không mở đầu 0x04', sua({ p256dh: p65x })],
      ['auth 15 byte', sua({ auth: crypto.randomBytes(15).toString('base64url') })], ['auth 17 byte', sua({ auth: crypto.randomBytes(17).toString('base64url') })],
      ['p256dh ký tự lạ', sua({ p256dh: td.sub.keys.p256dh.slice(0, -2) + '+/' })], ['thiếu keys', { endpoint: ep }]]) {
      const r = await dkWeb(A.tk, than);
      k(`T9 ${ten} → 400`, r.status === 400 && r.j.code === 'YEU_CAU_KHONG_HOP_LE', moTa(r));
    }
    const ok = await dkWeb(A.tk, td.sub);
    k('T9 khoá đúng → 200', ok.status === 200, moTa(ok));
    for (const [ten, them, st] of [['ten_may 41 ký tự', { ten_may: 'đ'.repeat(41) }, 400], ['ten_may 40 ký tự', { ten_may: 'đ'.repeat(40) }, 200], ['ten_may số', { ten_may: 5 }, 400],
      ['cho_phep.don_san_sang chuỗi', { cho_phep: { don_san_sang: 'co' } }, 400], ['cho_phep null', { cho_phep: null }, 400],
      ['cho_phep.don_san_sang false', { cho_phep: { don_san_sang: false } }, 200]]) {
      const r = await dkApns(A.tk, hex(64), them);
      k(`T9 ${ten} → ${st}`, r.status === st, moTa(r));
    }
    const tat = (await mayCua(A.id)).filter((m) => m.loai === 'apns');
    k('T9 cho_phep.don_san_sang false → cho_phep = 0', tat.length === 2 && tat.some((m) => Number(m.cho_phep) === 0) && tat.some((m) => Number(m.cho_phep) === 1), JSON.stringify(tat.map((m) => m.cho_phep)));
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T10', async () => {
    for (const [pt, url, than] of [['GET', '/kh/thiet-bi/khoa-web'], ['POST', '/kh/thiet-bi', { loai: 'apns', token: hex(64) }], ['DELETE', '/kh/thiet-bi/1']]) {
      const r = await goi(pt, url, than);
      k(`T10 ${pt} ${url} không token → 401 KH_TOKEN_SAI`, r.status === 401 && r.j.code === 'KH_TOKEN_SAI', moTa(r));
    }
    const r = await dkApns(A.tk, hex(64), { khach_id: B.id, sdt: B.sdt, phone: B.sdt });
    k('T10 thân mang khach_id / sdt của B → máy vẫn thuộc A (khách lấy từ token)', r.status === 200 && (await mayCua(A.id)).length === 1 && (await mayCua(B.id)).length === 0, moTa(r));
    await db.run('DELETE FROM tb_thiet_bi');
  });
  await ca('T11', async () => {
    const r = await goi('GET', '/kh/thiet-bi/khoa-web', undefined, A.tk);
    k('T11 khoa-web → 200 { khoa_cong_khai = khoá VAPID công khai }', r.status === 200 && r.j.khoa_cong_khai === VAPID.VAPID_KHOA_CONG_KHAI, moTa(r));
    k('T11 khoa-web KHÔNG lộ khoá bí mật', !r.tho.toString().includes(VAPID.VAPID_KHOA_BI_MAT));
  });

  // ═══ A6 — công tắc ═════════════════════════════════════════════════════
  muc('[A6] công tắc "Gửi thông báo cho khách" — mặc định TẮT');
  await ca('T27', async () => {
    const tA = await themApnsThang(A.id);
    for (const gt of [null, '0']) {
      await caiDat('tb_bat', gt);
      for (const [pt, url, than] of [['GET', '/kh/thiet-bi/khoa-web'], ['POST', '/kh/thiet-bi', { loai: 'apns', token: hex(64) }], ['DELETE', '/kh/thiet-bi/1']]) {
        const r = await goi(pt, url, than, A.tk);
        k(`T27 tb_bat ${gt === null ? 'chưa có' : gt}: ${pt} ${url} → 404 KHONG_TIM_THAY`, r.status === 404 && r.j.code === 'KHONG_TIM_THAY', moTa(r));
      }
      const d = await donApp(A);
      const x = await xong(d);
      await ngu(400);
      k(`T27 tb_bat ${gt === null ? 'chưa có' : gt}: "Xong" → 200, KHÔNG gửi tin, không ghi tb_da_gui`, x.status === 200 && apnsToi(tA).length === 0 && !(await daGui(d.ma)), `${moTa(x)} · ${apnsToi(tA).length}`);
    }
    await caiDat('tb_bat', '1');
    await db.run('DELETE FROM tb_thiet_bi');
  });

  // ═══ A3 + A4 + A5 — gửi ════════════════════════════════════════════════
  muc('[A3] gửi một tin khi quầy bấm "Xong" đơn App nhận tại quán');
  const tokA3 = hex(64);
  let webA = null;
  await ca('T14', async () => {
    await themApnsThang(A.id, tokA3);
    webA = await themWebThang(A.id);
    const tokB = await themApnsThang(B.id), webB = await themWebThang(B.id);
    const d = await donApp(A);
    const x = await xong(d);
    k('T14 "Xong" → 200', x.status === 200, moTa(x));
    await xongGui(d.ma);
    k('T14 đúng 1 tin APNs tới máy iPhone của A', apnsToi(tokA3).length === 1, String(apnsToi(tokA3).length));
    k('T14 đúng 1 tin Web Push tới trình duyệt của A', webToi(webA.duong).length === 1, String(webToi(webA.duong).length));
    k('T14 máy của khách B KHÔNG nhận', apnsToi(tokB).length === 0 && webToi(webB.duong).length === 0);
    const g = await daGui(d.ma);
    k('T14 tb_da_gui ghi so_may 2, so_thanh_cong 2, không lỗi', g && Number(g.so_may) === 2 && Number(g.so_thanh_cong) === 2 && !g.loi, JSON.stringify(g));
    // A4: nội dung
    const a = apnsToi(tokA3)[0];
    let tA = {}; try { tA = JSON.parse(a.than); } catch { /* ✗ dưới */ }
    k('T21 APNs thân: aps.alert { title, body } + sound default + loai don_san_sang + ma_don', tA.aps?.alert?.title === 'Đơn đã sẵn sàng'
      && tA.aps?.alert?.body === `Đơn ${d.so} đã xong, mời bạn đến quầy nhận` && tA.aps?.sound === 'default' && tA.loai === 'don_san_sang' && tA.ma_don === d.ma, a.than);
    k('T21 APNs đường /3/device/<token>, apns-topic = bundle, apns-push-type alert', a.path === '/3/device/' + tokA3 && a.headers['apns-topic'] === APNS.APNS_BUNDLE_ID
      && a.headers['apns-push-type'] === 'alert', `${a.path} · ${a.headers['apns-topic']}`);
    const w = webToi(webA.duong)[0];
    let tW = null; try { tW = giaiMa(webA, w.than); } catch (e) { tW = { loi: e.message }; }
    k('T22 Web Push: mã hoá aes128gcm, trình duyệt giả GIẢI MÃ được → { tieu_de, noi_dung, loai, ma_don }', w.headers['content-encoding'] === 'aes128gcm'
      && JSON.stringify(tW) === JSON.stringify({ tieu_de: 'Đơn đã sẵn sàng', noi_dung: `Đơn ${d.so} đã xong, mời bạn đến quầy nhận`, loai: 'don_san_sang', ma_don: d.ma }), JSON.stringify(tW));
    k('T22 Web Push có TTL', Number(w.headers.ttl) > 0, String(w.headers.ttl));
    // A5: JWT APNs + VAPID
    const jw = String(a.headers.authorization || '').replace(/^bearer /, '');
    const dau = jwt.decode(jw, { complete: true });
    let dungKy = false; try { jwt.verify(jw, P8.publicKey.export({ type: 'spki', format: 'pem' }), { algorithms: ['ES256'] }); dungKy = true; } catch { /* ✗ */ }
    k('T24 JWT APNs: alg ES256, kid = KEY_ID, iss = TEAM_ID, iat, đúng chữ ký', dau?.header?.alg === 'ES256' && dau?.header?.kid === APNS.APNS_KEY_ID
      && dau?.payload?.iss === APNS.APNS_TEAM_ID && Number.isInteger(dau?.payload?.iat) && dungKy, JSON.stringify(dau?.header));
    const vp = /^vapid t=([^,]+), k=(.+)$/.exec(w.headers.authorization || '');
    let vapidDung = false;
    if (vp) {
      try {
        const pem = crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: ecVapid.getPublicKey().subarray(1, 33).toString('base64url'),
          y: ecVapid.getPublicKey().subarray(33).toString('base64url') }, format: 'jwk' });
        const t = jwt.verify(vp[1], pem, { algorithms: ['ES256'] });
        vapidDung = t.aud === `http://127.0.0.1:${portWeb}` && t.sub === VAPID.VAPID_LIEN_HE && vp[2] === VAPID.VAPID_KHOA_CONG_KHAI;
      } catch { vapidDung = false; }
    }
    k('T24 Web Push: Authorization "vapid t=…, k=<khoá công khai>", JWT ký đúng khoá VAPID, aud = gốc endpoint, sub = liên hệ', vapidDung, String(w.headers.authorization).slice(0, 30));
  });
  await ca('T15', async () => {
    const d = await donApp(A);
    const [x1, x2] = await Promise.all([xong(d), xong(d)]);
    const x3 = await xong(d);
    await xongGui(d.ma); await ngu(300);
    const n = apnsNhan.filter((m) => { try { return JSON.parse(m.than).ma_don === d.ma; } catch { return false; } }).length;
    k('T15 hai máy cùng bấm "Xong" + bấm lại → một 200, còn lại 409; vẫn MỘT tin APNs', [x1, x2, x3].filter((r) => r.status === 200).length === 1 && n === 1, `${x1.status}/${x2.status}/${x3.status} · ${n} tin`);
    const d2 = await donApp(A);
    await db.run("UPDATE pos_don_app SET tien_trinh_quay = 'xong' WHERE id = ?", [d2.id]);
    imLang(); await Promise.all([thongBao.donXong(d2.id), thongBao.donXong(d2.id), thongBao.donXong(d2.id)]);
    await xongGui(d2.ma); await ngu(300);
    const n2 = apnsNhan.filter((m) => { try { return JSON.parse(m.than).ma_don === d2.ma; } catch { return false; } }).length;
    k('T15 gọi donXong ba lần song song cho cùng đơn → vẫn MỘT tin (khoá chống trùng)', n2 === 1, `${n2} tin`);
  });
  await ca('T16', async () => {
    const truoc = apnsNhan.length + webNhan.length;
    const d = await donApp(A, { giao: true });
    const x = await xong(d);
    await ngu(600);
    k('T16 đơn có thẻ giao: "Xong" → 200, KHÔNG gửi tin, không ghi tb_da_gui', x.status === 200 && apnsNhan.length + webNhan.length === truoc && !(await daGui(d.ma)), `${moTa(x)} · ${apnsNhan.length + webNhan.length - truoc}`);
  });
  await ca('T17', async () => {
    const truoc = apnsNhan.length + webNhan.length;
    const x = await goi('POST', '/pos/kh/don-app/999999/xong', {}, tkNv);
    await ngu(400);
    k('T17 đơn không phải đơn App (id lạ) → 409, không gửi', x.status === 409 && apnsNhan.length + webNhan.length === truoc, moTa(x));
  });
  await ca('T29', async () => {
    const tTat = await themApnsThang(A.id);
    await db.run('UPDATE tb_thiet_bi SET cho_phep = 0 WHERE dia_chi = ?', [tTat]);
    const d = await donApp(A);
    await xong(d); await xongGui(d.ma);
    k('T29 máy cho_phep = 0 KHÔNG nhận; máy bật vẫn nhận', apnsToi(tTat).length === 0 && apnsNhan.some((m) => m.token === tokA3 && m.than.includes(d.ma)));
    await db.run('DELETE FROM tb_thiet_bi WHERE dia_chi = ?', [tTat]);
  });
  await ca('T18', async () => {
    const K = await khachMoi('Khách máy hỏng');
    const t410 = await themApnsThang(K.id), tBad = await themApnsThang(K.id), t500 = await themApnsThang(K.id), tOk = await themApnsThang(K.id);
    apnsKieu.set(t410, 410); apnsKieu.set(tBad, 'bad'); apnsKieu.set(t500, 500);
    const w404 = await themWebThang(K.id), w410 = await themWebThang(K.id), w500 = await themWebThang(K.id);
    webKieu.set(w404.duong, 404); webKieu.set(w410.duong, 410); webKieu.set(w500.duong, 500);
    const d = await donApp(K);
    await xong(d); await xongGui(d.ma);
    const con = new Set((await mayCua(K.id)).map((m) => m.dia_chi));
    k('T18 APNs 410 → máy bị gỡ', !con.has(t410));
    k('T18 APNs 400 BadDeviceToken → máy bị gỡ', !con.has(tBad));
    k('T18 APNs 500 → máy CÒN', con.has(t500));
    k('T18 Web Push 404 → máy bị gỡ · 410 → máy bị gỡ', !con.has(w404.sub.endpoint) && !con.has(w410.sub.endpoint));
    k('T18 Web Push 500 → máy CÒN · máy tốt CÒN', con.has(w500.sub.endpoint) && con.has(tOk));
    const g = await daGui(d.ma);
    k('T18 tb_da_gui: 7 máy, 1 thành công, có lỗi', g && Number(g.so_may) === 7 && Number(g.so_thanh_cong) === 1 && !!g.loi, JSON.stringify(g));
  });
  await ca('T19', async () => {
    const K = await khachMoi('Khách máy treo');
    const tTreo = await themApnsThang(K.id); apnsKieu.set(tTreo, 'treo');
    const wTreo = await themWebThang(K.id); webKieu.set(wTreo.duong, 'treo');
    const d = await donApp(K);
    const x = await xong(d);
    k('T19 dịch vụ đẩy TREO → "Xong" vẫn trả 200 trong < 1 s', x.status === 200 && x.ms < 1000, `${moTa(x)} · ${x.ms} ms`);
    const t0 = Date.now();
    const het = await cho(async () => { try { const g = await daGui(d.ma); return g && g.so_may !== null && g.so_may !== undefined; } catch { return false; } }, 15000);
    const g = await daGui(d.ma);
    k('T19 hết giờ gửi: tb_da_gui ghi lỗi het_gio cho cả hai máy trong ≤ 2 × HET_GIO_GUI_MS + 1 s', het && /het_gio/.test(g?.loi || '') && (g.loi.match(/het_gio/g) || []).length === 2
      && Date.now() - t0 <= 2 * 5000 + 1000, `${JSON.stringify(g)} · ${Date.now() - t0} ms`);
    k('T19 máy treo KHÔNG bị gỡ', (await mayCua(K.id)).length === 2);
  });

  muc('[A4] câu chữ do chủ quán sửa');
  await ca('T23', async () => {
    await caiDat('tb_tieu_de', 'Ly của bạn xong rồi');
    await caiDat('tb_noi_dung', 'Mời lấy đơn {ma} ({ma}) ở quầy');
    const d = await donApp(A);
    await xong(d); await xongGui(d.ma);
    const a = apnsNhan.filter((m) => m.token === tokA3 && m.than.includes(d.ma)).pop();
    const t = a ? JSON.parse(a.than) : {};
    k('T23 câu sửa ở Cài đặt → tin dùng câu mới, {ma} thay bằng số hoá đơn (mọi chỗ)', t.aps?.alert?.title === 'Ly của bạn xong rồi' && t.aps?.alert?.body === `Mời lấy đơn ${d.so} (${d.so}) ở quầy`, a?.than);
    await caiDat('tb_tieu_de', 'T'.repeat(130)); await caiDat('tb_noi_dung', '   ');
    const d2 = await donApp(A);
    await xong(d2); await xongGui(d2.ma);
    const a2 = apnsNhan.filter((m) => m.token === tokA3 && m.than.includes(d2.ma)).pop();
    const t2 = a2 ? JSON.parse(a2.than) : {};
    k('T23 tiêu đề dài cắt 120 ký tự; nội dung trống → câu mặc định', t2.aps?.alert?.title === 'T'.repeat(120) && t2.aps?.alert?.body === `Đơn ${d2.so} đã xong, mời bạn đến quầy nhận`, a2?.than);
    await caiDat('tb_tieu_de', null); await caiDat('tb_noi_dung', null);
  });

  muc('[A5] khoá chỉ ở biến môi trường; thiếu khoá → bỏ qua loại đó');
  await ca('T26', async () => {
    const r = await goi('GET', '/pos/kh/thong-bao', undefined, tkChu);
    k('T26 GET /api/pos/kh/thong-bao (chủ quán) → { apns: true, web: true } + câu mặc định', r.status === 200 && r.j.apns === true && r.j.web === true
      && r.j.mac_dinh?.tieu_de === 'Đơn đã sẵn sàng', moTa(r));
    const s = r.tho.toString();
    k('T26 câu trả lời KHÔNG chứa giá trị khoá nào', ![KHOA_P8.split('\n')[1], APNS.APNS_KEY_ID, APNS.APNS_TEAM_ID, VAPID.VAPID_KHOA_BI_MAT, VAPID.VAPID_KHOA_CONG_KHAI].some((v) => s.includes(v)));
    const nv = await goi('GET', '/pos/kh/thong-bao', undefined, tkNv);
    k('T26 nhân viên thường → 403', nv.status === 403, moTa(nv));
    const kt = await goi('GET', '/pos/kh/thong-bao');
    k('T26 không đăng nhập → 401', kt.status === 401, moTa(kt));
  });
  await ca('T25', async () => {
    datEnv(APNS, false);
    const canhTruoc = nhatKy.length;
    const d = await donApp(A), d2 = await donApp(A);
    await xong(d); await xongGui(d.ma); await xong(d2); await xongGui(d2.ma);
    k('T25 thiếu khoá APNs → tin Web vẫn đi, APNs không gửi', webNhan.some((m) => m.duong === webA.duong && (() => { try { return giaiMa(webA, m.than).ma_don === d2.ma; } catch { return false; } })())
      && !apnsNhan.some((m) => m.than.includes(d.ma) || m.than.includes(d2.ma)));
    const canh = nhatKy.slice(canhTruoc).filter((l) => l.includes('APNS_KHOA_P8'));   // tên biến thiếu — không dò lời (E12)
    k('T25 cảnh báo "chưa cài APNs" đúng MỘT lần cho hai đơn, không in giá trị khoá', canh.length === 1, String(canh.length));
    const r = await goi('GET', '/pos/kh/thong-bao', undefined, tkChu);
    k('T25 trạng thái → apns false, web true', r.j.apns === false && r.j.web === true, JSON.stringify(r.j));
    datEnv(APNS, true);
    datEnv(VAPID, false);
    const kw = await goi('GET', '/kh/thiet-bi/khoa-web', undefined, A.tk);
    k('T25 thiếu VAPID → khoa-web 200 { khoa_cong_khai: null }', kw.status === 200 && kw.j.khoa_cong_khai === null && 'khoa_cong_khai' in kw.j, moTa(kw));
    const truocWeb = webNhan.length;
    const d3 = await donApp(A);
    await xong(d3); await xongGui(d3.ma);
    k('T25 thiếu VAPID → APNs vẫn đi, Web không gửi', webNhan.length === truocWeb && apnsNhan.some((m) => m.token === tokA3 && m.than.includes(d3.ma)));
    datEnv(VAPID, true);
  });
  await ca('T32', async () => {
    const K = await khachMoi('Khách dịch vụ chuyển hướng');
    const w = await themWebThang(K.id); webKieu.set(w.duong, 'chuyen');
    const d = await donApp(K);
    await xong(d); await xongGui(d.ma); await ngu(300);
    const g = await daGui(d.ma);
    k('T32 dịch vụ đẩy trả 302 → KHÔNG đi theo chuyển hướng (chặn SSRF lúc gửi), máy còn, ghi lỗi 302', webToi('/bi-chuyen' + w.duong).length === 0
      && webToi(w.duong).length === 1 && (await mayCua(K.id)).length === 1 && /webpush:302/.test(g?.loi || ''), `${webToi('/bi-chuyen' + w.duong).length} · ${JSON.stringify(g)}`);
  });
  await ca('T33', async () => {
    const trangThai = async () => (await goi('GET', '/pos/kh/thong-bao', undefined, tkChu)).j;
    for (const [ten, bien, gt, loai, canhMoi = true] of [   // canhMoi false: cùng biến sai dạng đã cảnh báo ở ca trước (cảnh báo MỘT lần)
     ['APNS_KHOA_P8 không phải khoá', 'APNS_KHOA_P8', 'khong-phai-khoa-p8', 'apns'],
      ['VAPID_LIEN_HE thiếu mailto:', 'VAPID_LIEN_HE', 'thu@quan-thu.vn', 'web'], ['VAPID_KHOA_BI_MAT sai độ dài', 'VAPID_KHOA_BI_MAT', VAPID.VAPID_KHOA_CONG_KHAI, 'web'],
      ['VAPID_KHOA_CONG_KHAI sai độ dài', 'VAPID_KHOA_CONG_KHAI', VAPID.VAPID_KHOA_BI_MAT, 'web'],
      ['APNS_MOI_TRUONG thiếu', 'APNS_MOI_TRUONG', undefined, 'apns'], ['APNS_MOI_TRUONG "prod"', 'APNS_MOI_TRUONG', 'prod', 'apns', false],
      ['APNS_MOI_TRUONG "Production"', 'APNS_MOI_TRUONG', 'Production', 'apns', false], ['APNS_MOI_TRUONG "toString"', 'APNS_MOI_TRUONG', 'toString', 'apns', false],
      ['APNS_KHOA_P8 khoá EC P-384', 'APNS_KHOA_P8', crypto.generateKeyPairSync('ec', { namedCurve: 'secp384r1' }).privateKey.export({ type: 'pkcs8', format: 'pem' }), 'apns', false]]) {
      const cu = process.env[bien];
      if (gt === undefined) delete process.env[bien]; else process.env[bien] = gt;
      const truocCanh = nhatKy.length;
      const t = await trangThai();
      const kw = await goi('GET', '/kh/thiet-bi/khoa-web', undefined, A.tk);
      const truoc = loai === 'apns' ? apnsNhan.length : webNhan.length;
      const d = await donApp(A);
      await xong(d); await xongGui(d.ma);
      const sau = loai === 'apns' ? apnsNhan.length : webNhan.length;
      k(`T33 ${ten} → màn Cài đặt "chưa cài", không gửi loại đó, cảnh báo nêu TÊN biến`, t[loai] === false && sau === truoc
        && (loai === 'apns' || kw.j.khoa_cong_khai === null) && (!canhMoi || nhatKy.slice(truocCanh).some((l) => l.includes(bien))), `${JSON.stringify(t)} · ${sau - truoc}`);
      process.env[bien] = cu;
    }
    const t = await trangThai();
    k('T33 khoá đúng dạng → "đã cài" cả hai', t.apns === true && t.web === true, JSON.stringify(t));
  });
  await ca('T34', async () => {   // nhánh chọn máy chủ Apple THẬT (bài đặt APNS_MAY_CHU ở mọi ca khác) — chỉ đọc cấu hình, không gửi
    const kt = require(path.join(MAY_CHU, 'utils', 'khoaThongBao.js'));
    const giu = process.env.APNS_MAY_CHU, mt = process.env.APNS_MOI_TRUONG;
    delete process.env.APNS_MAY_CHU;
    process.env.APNS_MOI_TRUONG = 'production'; const p = kt.khoaApns()?.mayChu;
    process.env.APNS_MOI_TRUONG = 'sandbox'; const sb = kt.khoaApns()?.mayChu;
    process.env.APNS_MAY_CHU = giu; process.env.APNS_MOI_TRUONG = mt;
    k('T34 APNS_MOI_TRUONG production → api.push.apple.com · sandbox → api.sandbox.push.apple.com', p === 'https://api.push.apple.com' && sb === 'https://api.sandbox.push.apple.com', `${p} · ${sb}`);
  });
  await ca('T31', async () => {
    const tep = [];
    const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.name === 'node_modules') continue; const p = path.join(d, f.name); if (f.isDirectory()) duyet(p); else if (f.name.endsWith('.js')) tep.push(p); } };
    duyet(MAY_CHU);
    const co = tep.filter((p) => /\b(APNS|VAPID)_[A-Z]/.test(fs.readFileSync(p, 'utf8'))).map((p) => path.relative(MAY_CHU, p));
    k('T31 tên biến môi trường APNS_* / VAPID_* chỉ có ở MỘT module utils/khoaThongBao.js', co.length === 1 && co[0] === path.join('utils', 'khoaThongBao.js'), co.join(', '));
  });

  muc('[A3] hàng đợi + giới hạn tốc độ');
  await ca('T28', async () => {
    const K = await khachMoi('Khách nhiều máy');
    const ds = [];
    for (let i = 0; i < 10; i++) ds.push(await themWebThang(K.id));
    const K2 = await khachMoi('Khách nhiều máy 2');
    for (let i = 0; i < 10; i++) ds.push(await themWebThang(K2.id));
    const K3 = await khachMoi('Khách nhiều máy 3');
    for (let i = 0; i < 10; i++) ds.push(await themWebThang(K3.id));
    const d1 = await donApp(K), d2 = await donApp(K2), d3 = await donApp(K3);
    await xong(d1); await xong(d2); await xong(d3);
    await xongGui(d1.ma); await xongGui(d2.ma); await xongGui(d3.ma);
    const t = ds.map((x) => webToi(x.duong)[0]?.t).filter(Boolean).sort((a, b) => a - b);
    let hep = Infinity;
    for (let i = 0; i + 20 < t.length; i++) hep = Math.min(hep, t[i + 20] - t[i]);
    k('T28 30 tin: mọi 21 tin liên tiếp trải ≥ 950 ms (≤ GUI_TOI_DA_MOI_GIAY = 20 tin / giây)', t.length === 30 && hep >= 950, `${t.length} tin · hẹp nhất ${hep} ms`);
    // Hàng đợi đầy: máy treo giữ hàng, xếp thêm TOI_DA_HANG_DOI + 1 đơn → đúng MỘT đơn bị bỏ (ghi lỗi, không ném)
    const KT = await khachMoi('Khách treo hàng đợi');
    const tTreo = await themApnsThang(KT.id); apnsKieu.set(tTreo, 'treo');
    const them = [];
    for (let i = 0; i < 201; i++) them.push(await donApp(KT));   // dựng TRƯỚC: lúc máy treo giữ hàng (≤ 5 s) chỉ còn việc xếp
    const dau = await donApp(KT);
    await xong(dau);
    await cho(async () => apnsToi(tTreo).length === 1, 3000);
    const canhTruoc = nhatKy.length;
    imLang();
    let nem = false, cham = false;
    const tXep = Date.now();   // xếp phải NHANH (không chờ gửi) — chậm quá 4 s thì dừng, khỏi chờ 201 × hết giờ
    try { for (const d of them) { await thongBao.donXong(d.id); if (Date.now() - tXep > 4000) { cham = true; break; } } } catch { nem = true; }
   
    const bo = await db.query("SELECT ma_don FROM tb_da_gui WHERE loi = 'hang_doi_day'");
    k('T28 hàng đợi đầy (200 đơn chờ) → đúng MỘT đơn bị bỏ, ghi lỗi hang_doi_day, không ném, xếp không chờ gửi', !nem && !cham && bo.length === 1 && bo[0].ma_don === them[200].ma,
      `${bo.length} · ném ${nem} · chậm ${cham}`);
    k('T28 log ĐÚNG một dòng nhắc mã đơn bị bỏ', nhatKy.slice(canhTruoc).filter((l) => l.includes(them[200].ma)).length === 1);
    const x = await xong(await donApp(A));
    k('T28 hàng đợi đầy → "Xong" vẫn 200 < 1 s', x.status === 200 && x.ms < 1000, `${moTa(x)} · ${x.ms} ms`);
    await db.run('DELETE FROM tb_thiet_bi WHERE khach_id = ?', [KT.id]);   // phần còn lại của hàng chạy nhanh (không còn máy)
    await cho(async () => Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_da_gui WHERE so_may IS NULL AND loi IS NULL')).n) === 0, 20000);
  });

  muc('[A2] sao lưu không mang token / khoá');
  await ca('T13', async () => {
    const td = await themWebThang(A.id);
    const bi = [tokA3, td.sub.endpoint, td.sub.keys.p256dh, td.sub.keys.auth];
    const ra = await goi('GET', '/pos/backup/export-all', undefined, tkChu);
    const wb = XLSX.read(ra.tho, { type: 'buffer' });
    const trang = wb.SheetNames.find((s) => /thông báo|Thiết bị|thiet_bi/i.test(s) && !/tin/i.test(s));
    const dong = trang ? XLSX.utils.sheet_to_json(wb.Sheets[trang]) : [];
    k('T13 export-all có trang máy nhận thông báo (có dòng)', ra.status === 200 && !!trang && dong.length > 0, `${ra.status} · ${trang}`);
    k('T13 export-all: trang đó KHÔNG có cột dia_chi / p256dh / auth', dong.length > 0 && !dong.some((d) => 'dia_chi' in d || 'p256dh' in d || 'auth' in d), JSON.stringify(dong[0] || {}));
    const toanBo = wb.SheetNames.map((s) => JSON.stringify(XLSX.utils.sheet_to_json(wb.Sheets[s]))).join('');
    k('T13 export-all: không ô nào chứa token / endpoint / khoá máy', !bi.some((v) => toanBo.includes(v)));
    const mot = await goi('GET', '/pos/backup/export/tb_thiet_bi', undefined, tkChu);
    const s1 = mot.status === 200 ? XLSX.read(mot.tho, { type: 'buffer' }) : null;
    const chu1 = s1 ? s1.SheetNames.map((s) => JSON.stringify(XLSX.utils.sheet_to_json(s1.Sheets[s]))).join('') : '';
    k('T13 GET /export/tb_thiet_bi → 200, không chứa token / endpoint / khoá', mot.status === 200 && chu1.length > 2 && !bi.some((v) => chu1.includes(v)), moTa(mot));
    // T30: khôi phục file có trang máy nhận thông báo → chặn
    const wbKp = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wbKp, XLSX.utils.json_to_sheet([{ id: 9999, khach_id: A.id, loai: 'apns', dia_chi: hex(64), cho_phep: 1, luc_tao: getNow(), luc_dung: getNow() }]), trang || 'tb_thiet_bi');
    const fd = new FormData();
    fd.append('file', new Blob([XLSX.write(wbKp, { type: 'buffer', bookType: 'xlsx' })]), 'kp.xlsx');
    const truoc = (await db.query('SELECT id FROM tb_thiet_bi')).length;
    imLang();
    const kp = await fetch(goc + '/pos/backup/restore', { method: 'POST', headers: { Authorization: 'Bearer ' + tkChu }, body: fd });
    const kpj = await kp.json().catch(() => ({}));
   
    k('T30 khôi phục file có trang máy nhận thông báo → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN, bảng không đổi', kp.status === 400 && kpj.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN'
      && (await db.query('SELECT id FROM tb_thiet_bi')).length === truoc, `${kp.status} · ${kpj.code}`);
  });

  muc('[A3] nhật ký không lộ bí mật');
  await ca('T20', async () => {
    const cam = [...apnsNhan.map((m) => m.token), ...webNhan.map((m) => `127.0.0.1:${portWeb}${m.duong}`), webA?.sub.keys.p256dh, webA?.sub.keys.auth,
      KHOA_P8.split('\n')[1], VAPID.VAPID_KHOA_BI_MAT, 'Trà sen thử'].filter(Boolean);
    const lo = nhatKy.filter((l) => cam.some((v) => l.includes(v)));
    k(`T20 ${nhatKy.length} dòng log máy chủ: không dòng nào chứa token / endpoint / khoá / tên món`, nhatKy.length > 0 && lo.length === 0, lo[0]?.slice(0, 120));
    k('T20 có dòng log kết quả gửi theo ma_don (để tra soát)', nhatKy.some((l) => /APP[0-9A-F]{8}/.test(l)));
  });

  sv.close(); apns.close(); webSv.close();
  return ket();
}

function ket() {
  noiLai();
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {   // sập: KHÔNG in dòng tổng (bài sập ≠ đỏ — dot_bien.py xếp LẠC)
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
