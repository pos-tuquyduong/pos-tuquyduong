#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THONG-BAO-POS-1 — tin báo về điện thoại CHỦ QUÁN / QUẢN LÝ / NHÂN VIÊN (Web Push), kể cả khi đã đóng POS
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (65f5790: chưa có server/thong_bao_nv, bảng nv_tb_*, sw.js chưa có push). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:  node cong_cu/thu_THONGBAOPOS1.js  [--may-chu <bản sao server/>] [--src <bản sao client/>]  (đột biến viec/THONG-BAO-POS-1/dot_bien.py)
 *
 *  Khuôn thu_THONGBAO1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). KHÔNG gọi dịch vụ đẩy thật:
 *  - Web Push GIẢ = máy chủ http 127.0.0.1. Máy đăng ký QUA CỬA bằng endpoint fcm hợp lệ, rồi đổi dia_chi trong CSDL sang máy giả (cửa chặn http).
 *    "Trình duyệt giả" giữ khoá ECDH + auth → GIẢI MÃ thân aes128gcm (http_ece) để soi nội dung tin.
 *  - Sự kiện dựng thẳng trong CSDL (yêu cầu chờ · phiếu kho chờ · đơn App đã trả), rồi gọi quet() / quetThat() của server/thong_bao_nv/duong.js.
 *  - Middleware quetSau thử trên app của bài, trước route Việc THẬT (N20: POST /api/pos/viec/yeu-cau thật → tin); THỨ TỰ gắn trong server/index.js soi tĩnh
 *    (N18 — K3: bài tự gắn thì không đo được thứ tự). Khoảng giãn giữa hai lượt quét (tinh.NV.QUET_NHIP_MS) đặt 0 cho các ca thường; N20 thử riêng.
 *  - Phần màn (không Chromium — cổng GitHub không có): sw.js CHẠY trong vm với self / clients giả (N19); phép thuần baoDienThoaiTinh.js nạp ESM (N21);
 *    soi tĩnh Layout / BaoDienThoai (N20) và dist đã build (N22).
 *  Ca nào ném lỗi (gốc chưa có bảng / module) → ✗ ca đó, bài vẫn chạy tiếp và in dòng tổng.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const http = require('http');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return path.resolve(i > 0 ? process.argv[i + 1] : macDinh); };
const MAY_CHU = thamSo('--may-chu', path.join(GOC, 'server'));
const CLIENT = thamSo('--src', path.join(GOC, 'client'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_thongbaopos1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_tbpos1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_tbpos1_kh_' + ngauNhien();
// Khoá VAPID thử sinh lúc chạy — không phải khoá thật nào.
const ecVapid = crypto.createECDH('prime256v1'); ecVapid.generateKeys();
process.env.VAPID_KHOA_CONG_KHAI = ecVapid.getPublicKey().toString('base64url');
process.env.VAPID_KHOA_BI_MAT = ecVapid.getPrivateKey().toString('base64url');
process.env.VAPID_LIEN_HE = 'mailto:thu@quan-thu.vn';

let dat = 0, hong = 0;
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ✓ ${ten}`); } else { hong++; logGoc(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => logGoc('\n' + t);
const nhatKy = [];
const chuoi = (x) => (typeof x === 'string' ? x : x instanceof Error ? x.message : (() => { try { return JSON.stringify(x); } catch { return String(x); } })());
const gom = (...a) => { nhatKy.push(a.map(chuoi).join(' ')); };
console.log = gom; console.error = gom; console.warn = gom;
const ca = async (ten, fn) => { try { await fn(); } catch (e) { k(ten + ' (ném lỗi)', false, String(e && e.message).slice(0, 160)); } };
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cho = async (dk, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await dk()) return true; await ngu(20); } return !!(await dk()); };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const thuNap = (ten) => { try { return require(path.join(MAY_CHU, ...ten)); } catch { return null; } };
const napEsm = async (p) => { try { return await import(pathToFileURL(p).href); } catch { return {}; } };

// ── Web Push giả ──────────────────────────────────────────────────────────
const webNhan = [];   // { duong, than }
const webKieu = new Map();   // đường → mã HTTP trả
const webSv = http.createServer((req, res) => {
  const ph = [];
  req.on('data', (d) => ph.push(d));
  req.on('end', () => { webNhan.push({ duong: req.url, than: Buffer.concat(ph) }); res.statusCode = webKieu.get(req.url) || 201; res.end(); });
});

async function main() {
  const portWeb = await new Promise((ok) => webSv.listen(0, '127.0.0.1', () => ok(webSv.address().port)));
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const ece = require(path.join(GOC, 'node_modules', 'http_ece'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const nv = thuNap(['thong_bao_nv', 'duong.js']);
  const tinh = thuNap(['thong_bao_nv', 'tinh.js']);
  const app = express();
  app.use(express.json());
  if (nv) app.use('/api', nv.quetSau);
  if (nv) app.use('/api/pos/thong-bao-nv', nv.router);
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));   // route Việc THẬT sau móc (như index.js) — N20 tạo yêu cầu qua cửa thật
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));   // sao lưu THẬT — N23 xuất / khôi phục hai bảng mới
  app.post('/api/thu/ghi', (req, res) => res.json({ ok: 1 }));
  app.post('/api/thu/loi', (req, res) => res.status(400).json({ error: 'x', code: 'X' }));
  app.get('/api/thu/doc', (req, res) => res.json({ ok: 1 }));
  app.get('/api/pos/viec/tom-tat', (req, res) => res.json({ ok: 1 }));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const goi = async (method, url, body, tk) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    const tho = await r.text();
    let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
    return { status: r.status, j, tho };
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;

  // Người: chủ quán có sẵn · 2 quản lý · 1 nhân viên
  const nguoi = {};
  const tk = async (ten, role) => {
    if (role !== 'owner') await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, role]);
    const u = await db.queryOne(role === 'owner' ? "SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1" : 'SELECT id, username FROM pos_users WHERE username = ?', [ten]);
    nguoi[ten] = { id: Number(u.id), ten: u.username, tk: jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' }) };
  };
  await tk('chu', 'owner'); await tk('ql1', 'manager'); await tk('ql2', 'manager'); await tk('nv1', 'staff');
  const { chu, ql1, ql2, nv1 } = nguoi;

  // Trình duyệt giả: endpoint fcm hợp lệ (qua cửa) + khoá ECDH / auth để giải mã
  let soMay = 0;
  const trinhDuyet = (endpoint = `https://fcm.googleapis.com/fcm/send/${ngauNhien()}`) => {
    const e = crypto.createECDH('prime256v1'); e.generateKeys(); const auth = crypto.randomBytes(16);
    return { e, auth, sub: { endpoint, keys: { p256dh: e.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } } };
  };
  const dk = (n, td, loaiTin, them = {}) => goi('POST', '/pos/thong-bao-nv/may', { subscription: td.sub, ten_may: 'Điện thoại', loai_tin: loaiTin, ...them }, n.tk);
  /** Đăng ký qua cửa rồi trỏ máy về Web Push giả → { td, duong, id } */
  const mayGia = async (n, loaiTin) => {
    const td = trinhDuyet();
    const r = await dk(n, td, loaiTin);
    if (r.status !== 200) throw new Error('đăng ký ' + moTa(r));
    const duong = `/day/${++soMay}-${ngauNhien().slice(0, 8)}`;
    await db.run('UPDATE nv_tb_may SET dia_chi = ? WHERE id = ?', [`http://127.0.0.1:${portWeb}${duong}`, r.j.id]);
    return { td, duong, id: r.j.id };
  };
  const toi = (m) => webNhan.filter((x) => x.duong === m.duong);
  const giaiMa = (m, x) => JSON.parse(ece.decrypt(x.than, { version: 'aes128gcm', privateKey: m.td.e, authSecret: m.td.auth.toString('base64url') }).toString('utf8'));
  const truPhut = (phut) => new Date(Date.parse(getNow() + 'Z') - phut * 60000).toISOString().slice(0, 19);
  const congPhut = (phut) => new Date(Date.parse(getNow() + 'Z') + phut * 60000).toISOString().slice(0, 19);
  let soDT = 0;
  const yeuCau = async (nguoiXin, { phutTruoc = 0 } = {}) => Number((await db.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, ma_cuoi, ly_do_ma, nguoi_xin, xin_luc, het_han)
    VALUES ('in_gift', ?, 'AB12', 'mat_phieu', ?, ?, ?)`, [9000 + (++soDT), nguoiXin, truPhut(phutTruoc), congPhut(30)])).lastInsertRowid);
  const phieuKho = async (nguoiTao, { phutTruoc = 0 } = {}) => Number((await db.run(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc) VALUES ('PN', ?, 'cho_duyet', ?, ?)`,
    [`PN-THU-${++soDT}`, nguoiTao, truPhut(phutTruoc)])).lastInsertRowid);
  const SDT_KHACH = '0952777333', TEN_KHACH = 'Nguyễn Văn Khách Thử';
  const donApp = async ({ tienTrinh = '', tt = 'da_thu', phutTruoc = 0, trangThaiDon = 'completed' } = {}) => {
    const n = ++soDT, code = `HD-TBP-${String(500 + n).padStart(4, '0')}`;
    const oid = Number((await db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_at) VALUES (?, ?, ?, 30000, 'transfer', ?, ?)",
      [code, SDT_KHACH, TEN_KHACH, trangThaiDon, getNow()])).lastInsertRowid);
    const pid = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, con_lai, cach, trang_thai, het_han, order_id, luc_chot, nguoi_tao, tao_luc)
      VALUES ('{}', 30000, ?, 30000, 'payos', ?, ?, ?, ?, 'app_kh', ?)`, [SDT_KHACH, tt, congPhut(10), oid, tt === 'da_thu' ? truPhut(phutTruoc) : null, getNow()])).lastInsertRowid);
    const ma = `APP${ngauNhien().slice(0, 8).toUpperCase()}`;
    await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tien_trinh_quay, tao_luc) VALUES (?, ?, ?, 'b', ?, ?, ?, ?)`,
      [ma, SDT_KHACH, 'khoa-tbp-' + n, JSON.stringify({ dong: [{ ten: 'Trà sen thử', so_luong: 1 }] }), pid, tienTrinh, getNow()]);
    return { ma, code, so: code.split('-').pop() };
  };
  const quet = async () => { await nv.quet(); await ngu(150); };
  k('N20 khoảng giãn mặc định giữa hai lượt quét (mọi nguồn gọi) = 15 000 ms', tinh?.NV?.QUET_NHIP_MS === 15000, String(tinh?.NV?.QUET_NHIP_MS));
  if (tinh) tinh.NV.QUET_NHIP_MS = 0;   // các ca thường: quét ngay; N20 thử khoảng giãn riêng

  // ═══ P1 — bảng + cửa ═══════════════════════════════════════════════════
  muc('[P1] bảng (bước nâng cấp chỉ THÊM) + cửa /api/pos/thong-bao-nv');
  await ca('N1', async () => {
    const bang = new Set((await db.query("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name));
    k('N1 có bảng nv_tb_may + nv_tb_da_gui (tách hẳn tb_thiet_bi của khách)', bang.has('nv_tb_may') && bang.has('nv_tb_da_gui'));
    const buoc = await db.queryOne("SELECT so, ten FROM pos_nang_cap WHERE ten LIKE '%_thong_bao_nv'");
    k('N1 bước 07x_thong_bao_nv đã ghi pos_nang_cap', !!buoc && /^07\d$/.test(String(buoc.so).padStart(3, '0')), JSON.stringify(buoc));
    const cot = (await db.query('PRAGMA table_info(nv_tb_may)')).map((c) => c.name);
    k('N1 nv_tb_may đủ cột user_id, dia_chi, p256dh, auth, ten_may, loai_tin, luc_tao, luc_dung',
      ['user_id', 'dia_chi', 'p256dh', 'auth', 'ten_may', 'loai_tin', 'luc_tao', 'luc_dung'].every((c) => cot.includes(c)), cot.join(','));
    let trung = false;
    await db.run("INSERT INTO nv_tb_da_gui (su_kien, luc) VALUES ('thu:1', ?)", [getNow()]);
    try { await db.run("INSERT INTO nv_tb_da_gui (su_kien, luc) VALUES ('thu:1', ?)", [getNow()]); } catch { trung = true; }
    k('N1 nv_tb_da_gui khoá su_kien (một sự kiện một dòng)', trung);
    // Soi ĐÚNG câu hàm chạy (hằng xuất ra từ duLieu.js / donApp.js) — không chép tay câu SQL (K3: trọng tài chép công thức)
    // EXPLAIN chạy trên kết nối RIÊNG rồi đóng: qua kết nối chung, khi thư viện xlsx đã nạp (route sao lưu — N23), kho tệp bị khoá cho mọi lần ghi
    // sau (SQLITE_BUSY — đo 09.12 bằng bản nháp: xlsx + EXPLAIN → khoá; một trong hai → không). Máy chủ không chạy EXPLAIN (grep server/: 0 câu).
    const keHoach = async (sql) => {
      if (typeof sql !== 'string') return 'không có câu SQL xuất ra';
      const knRieng = require(path.join(GOC, 'node_modules', '@libsql', 'client')).createClient({ url: 'file:' + FILE_KHO });
      try { return (await knRieng.execute({ sql: 'EXPLAIN QUERY PLAN ' + sql, args: ['2026-01-01T00:00:00'] })).rows.map((r) => r.detail).join(' | '); }
      finally { knRieng.close(); }
    };
    const kpk = await keHoach(thuNap(['thong_bao_nv', 'duLieu.js'])?.SQL_PHIEU_CHO);
    k('N1 lượt quét đọc phiếu kho chờ qua chỉ mục (trang_thai, tao_luc) — không quét cả bảng kho_phieu (mỗi đơn bán một phiếu PS)',
      /USING (COVERING )?INDEX \w+ \(trang_thai=\? AND tao_luc>\?\)/.test(kpk), kpk);
    const kapp = await keHoach(thuNap(['utils', 'donApp.js'])?.SQL_DON_MOI);
    k('N1 lượt quét đọc phiên đã thu qua chỉ mục (trang_thai, luc_chot) — không đọc mọi phiên da_thu', /USING (COVERING )?INDEX \w+ \(trang_thai=\? AND luc_chot>\?\)/.test(kapp), kapp);
    const chay = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    const lai = await chay.chayNangCap({ beginTransaction: db.beginTransaction, query: db.query });
    k('N1 chạy bộ nâng cấp lần hai → không hỏng', lai.hong === null, String(lai.hong));
  });
  await ca('N2', async () => {
    const kw = await goi('GET', '/pos/thong-bao-nv/khoa-web', undefined, chu.tk);
    k('N2 khoa-web → khoá công khai VAPID', kw.status === 200 && kw.j.khoa_cong_khai === process.env.VAPID_KHOA_CONG_KHAI, moTa(kw));
    const loai = (r, ma) => (r.j.loai || []).find((l) => l.ma === ma) || {};
    const kn = await goi('GET', '/pos/thong-bao-nv/khoa-web', undefined, nv1.tk);
    k('N2 loại tin: chủ quán bật được can_duyet + don_app; nhân viên KHÔNG bật được can_duyet; viec_giao sắp có (không bật)',
      loai(kw, 'can_duyet').duoc === true && loai(kw, 'don_app').duoc === true && loai(kn, 'can_duyet').duoc === false && loai(kn, 'don_app').duoc === true
      && loai(kw, 'viec_giao').sap_co === true && loai(kw, 'viec_giao').duoc === false, JSON.stringify(kn.j.loai));
    const td = trinhDuyet();
    const r = await dk(chu, td, ['can_duyet']);
    k('N2 đăng ký → 200 { id }', r.status === 200 && Number.isInteger(r.j.id), moTa(r));
    k('N2 câu trả lời KHÔNG chứa endpoint / khoá', !r.tho.includes(td.sub.endpoint) && !r.tho.includes(td.sub.keys.p256dh));
    const ds = await goi('GET', '/pos/thong-bao-nv/may', undefined, chu.tk);
    k('N2 GET /may → máy của mình, có loai_tin, KHÔNG endpoint / khoá', ds.status === 200 && ds.j.data?.length === 1 && ds.j.data[0].id === r.j.id
      && JSON.stringify(ds.j.data[0].loai_tin) === '["can_duyet"]' && !/dia_chi|p256dh|"auth"|fcm\.googleapis/.test(ds.tho), ds.tho.slice(0, 160));
    const lai = await dk(chu, td, ['can_duyet', 'don_app']);
    const dong = await db.query('SELECT * FROM nv_tb_may WHERE dia_chi = ?', [td.sub.endpoint]);
    k('N3 đăng ký lại cùng endpoint → cùng id, một dòng, loại tin cập nhật', lai.status === 200 && lai.j.id === r.j.id && dong.length === 1
      && JSON.parse(dong[0].loai_tin).sort().join() === 'can_duyet,don_app', `${moTa(lai)} · ${dong.length}`);
    const doi = await dk(ql1, td, ['don_app']);
    const sau = await db.query('SELECT user_id FROM nv_tb_may WHERE dia_chi = ?', [td.sub.endpoint]);
    k('N3 người khác đăng nhập cùng máy đăng ký → máy chuyển sang người đó (cùng id)', doi.status === 200 && doi.j.id === r.j.id && sau.length === 1 && Number(sau[0].user_id) === ql1.id,
      `${moTa(doi)} · ${JSON.stringify(sau)}`);
    const dsChu = await goi('GET', '/pos/thong-bao-nv/may', undefined, chu.tk);
    k('N5 GET /may chỉ máy của mình (máy đã chuyển không còn trong danh sách chủ quán)', dsChu.status === 200 && dsChu.j.data?.length === 0, dsChu.tho.slice(0, 120));
    const xoaB = await goi('DELETE', `/pos/thong-bao-nv/may/${r.j.id}`, undefined, ql2.tk);
    const con = await db.queryOne('SELECT id FROM nv_tb_may WHERE id = ?', [r.j.id]);
    k('N4 người khác xoá máy không phải của mình → 404 KHONG_TIM_THAY, máy còn', xoaB.status === 404 && xoaB.j.code === 'KHONG_TIM_THAY' && !!con, moTa(xoaB));
    k('N4 lời lỗi nói đúng chuyện máy (không mượn lời App KH "Không có chức năng này")', /không tìm thấy máy/i.test(String(xoaB.j.error)), String(xoaB.j.error));
    const sai = await goi('DELETE', '/pos/thong-bao-nv/may/abc', undefined, ql1.tk);
    k('N4 id không phải số → 404', sai.status === 404, moTa(sai));
    const xoa = await goi('DELETE', `/pos/thong-bao-nv/may/${r.j.id}`, undefined, ql1.tk);
    const het = await db.queryOne('SELECT id FROM nv_tb_may WHERE id = ?', [r.j.id]);
    k('N4 chủ máy xoá → 200 da_xoa, máy hết', xoa.status === 200 && xoa.j.da_xoa === true && !het, moTa(xoa));
  });
  await ca('N6', async () => {
    const sai = ['http://fcm.googleapis.com/fcm/send/x', 'https://127.0.0.1/day', 'https://evil.vn/fcm.googleapis.com', 'https://evilfcm.googleapis.com/x',
      'https://fcm.googleapis.com:8443/x', 'khong-phai-url'];
    const kq = [];
    for (const ep of sai) kq.push((await dk(chu, trinhDuyet(ep), ['don_app'])).status);
    k('N6 endpoint lạ (http, IP, host ngoài danh sách dịch vụ đẩy, cổng, không phải URL) → 400', kq.every((s) => s === 400), kq.join(','));
    const td = trinhDuyet(); td.sub.keys.p256dh = td.sub.keys.p256dh.slice(0, 86);
    const td2 = trinhDuyet(); td2.sub.keys.auth = crypto.randomBytes(15).toString('base64url');
    const r1 = await dk(chu, td, ['don_app']), r2 = await dk(chu, td2, ['don_app']);
    const r3 = await goi('POST', '/pos/thong-bao-nv/may', { loai_tin: ['don_app'] }, chu.tk);
    k('N6 khoá p256dh / auth sai độ dài, thiếu subscription → 400', [r1, r2, r3].every((r) => r.status === 400), [r1, r2, r3].map(moTa).join(','));
    const tot = ['https://fcm.googleapis.com/fcm/send/a1', 'https://updates.push.services.mozilla.com/wpush/v2/a1', 'https://web.push.apple.com/QAa1',
      'https://db5p.notify.windows.com/w/?token=a1'];
    const kt = [];
    for (const ep of tot) kt.push((await dk(chu, trinhDuyet(ep), ['don_app'])).status);
    k('N6 bốn dịch vụ đẩy hợp lệ (Chrome / Firefox / Safari / Edge) → 200', kt.every((s) => s === 200), kt.join(','));
    await db.run('DELETE FROM nv_tb_may');
  });
  await ca('N7', async () => {
    const s = [];
    for (const lt of [['sms'], ['viec_giao'], 'don_app', null, ['don_app', 5]]) s.push((await dk(chu, trinhDuyet(), lt)).status);
    const dai = await dk(chu, trinhDuyet(), ['don_app'], { ten_may: 'x'.repeat(41) });
    k('N7 loại tin lạ / "viec_giao" (sắp có) / không phải mảng / ten_may 41 ký tự → 400', s.every((x) => x === 400) && dai.status === 400, s.join(',') + ' · ' + dai.status);
    const r = await dk(nv1, trinhDuyet(), ['can_duyet', 'don_app']);
    const m = r.j.id && await db.queryOne('SELECT loai_tin FROM nv_tb_may WHERE id = ?', [r.j.id]);
    k('N7 nhân viên bật can_duyet → bị bỏ, chỉ giữ don_app', r.status === 200 && m && m.loai_tin === '["don_app"]', `${moTa(r)} · ${m && m.loai_tin}`);
    const kd = await goi('POST', '/pos/thong-bao-nv/may', { subscription: trinhDuyet().sub, loai_tin: ['don_app'] });
    const kg = await goi('GET', '/pos/thong-bao-nv/may');
    k('N8 không đăng nhập → 401', kd.status === 401 && kg.status === 401, `${kd.status},${kg.status}`);
    for (let i = 0; i < 11; i++) {
      const rr = await dk(ql2, trinhDuyet(), ['don_app']);
      await db.run('UPDATE nv_tb_may SET luc_dung = ? WHERE id = ?', [`2026-01-01T00:00:${String(10 + i).padStart(2, '0')}`, rr.j.id]);
    }
    const cua = await db.query('SELECT id FROM nv_tb_may WHERE user_id = ? ORDER BY id', [ql2.id]);
    const moi = await dk(ql2, trinhDuyet(), ['don_app']);
    const sau = (await db.query('SELECT id FROM nv_tb_may WHERE user_id = ? ORDER BY id', [ql2.id])).map((x) => Number(x.id));
    k('N7b tối đa 10 máy / người: máy mới đăng ký giữ lại, máy dùng cũ nhất bị gỡ', sau.length === 10 && sau.includes(moi.j.id) && !sau.includes(Number(cua[0]?.id)),
      `${sau.length} máy`);
    await db.run('DELETE FROM nv_tb_may');
  });
  await ca('N9', async () => {
    const tb = doc(path.join(MAY_CHU, 'utils', 'thongBao.js')), tbi = doc(path.join(MAY_CHU, 'routes', 'kh', 'thietBi.js'));
    const thuMuc = path.join(MAY_CHU, 'thong_bao_nv');
    const nvTxt = fs.existsSync(thuMuc) ? fs.readdirSync(thuMuc).filter((f) => f.endsWith('.js')).map((f) => doc(path.join(thuMuc, f))).join('\n') : '';
    const than = (s, ten) => { const i = s.indexOf(`async function ${ten}(`); return i < 0 ? '' : s.slice(i, s.indexOf('\n}\n', i)); };
    k('N9 thongBao.js có MỘT hàm gửi một máy guiMay; guiDon (tin khách) gọi nó', /async function guiMay\(/.test(tb) && /await guiMay\(/.test(than(tb, 'guiDon')));
    // ghép THONG-BAO-KM-1 (11.12): guiMay(may, than) của khách gỡ máy KHÁCH (tb_thiet_bi) — tin nhân viên PHẢI gọi guiMayTho (cùng nhịp, cùng hàm gửi, không gỡ
    // máy khách) và KHÔNG gọi guiMay. Đỏ trên main cũ (nv gọi guiMay(c, …)).
    k('N9 thong_bao_nv gọi guiMayTho (không guiMay của khách) + xep của thongBao.js, KHÔNG tự gửi (fetch / web-push / generateRequestDetails)',
      !!nvTxt && /guiMayTho\(/.test(nvTxt) && !/\bguiMay\(/.test(nvTxt) && /xep\(/.test(nvTxt) && !/fetch\(|web-push|generateRequestDetails/.test(nvTxt));
    k('N9 kiểm subscription MỘT hàm docWebPush (thietBi.js) — máy khách (docMay) và máy nhân viên cùng gọi',
      /function docWebPush\(/.test(tbi) && /docWebPush\(b\.subscription\)/.test(tbi) && /docWebPush\(/.test(nvTxt) && !/DICH_VU_DAY|endpointHopLe/.test(nvTxt));
  });

  // ═══ P3 — tin ═══════════════════════════════════════════════════════════
  muc('[P3] tin Cần duyệt / Đơn App mới — đúng người, một lần, không lộ thông tin khách');
  let O, Q1, Q2, NV;
  await ca('N10', async () => {
    O = await mayGia(chu, ['can_duyet', 'don_app']); Q1 = await mayGia(ql1, ['can_duyet', 'don_app']);
    Q2 = await mayGia(ql2, ['can_duyet']); NV = await mayGia(nv1, ['can_duyet', 'don_app']);
    await yeuCau('ql1');
    await quet();
    const co = await cho(() => toi(O).length >= 1 && toi(Q2).length >= 1);
    await ngu(200);
    k('N10 yêu cầu Cần duyệt mới (ql1 xin, loại "Quản lý hoặc chủ quán") → máy chủ quán 1 tin, máy quản lý khác 1 tin', co && toi(O).length === 1 && toi(Q2).length === 1,
      `${toi(O).length}/${toi(Q2).length}`);
    k('N10 KHÔNG tới máy chính người xin', toi(Q1).length === 0, String(toi(Q1).length));
    k('N10 nhân viên KHÔNG nhận tin Cần duyệt', toi(NV).length === 0, String(toi(NV).length));
    await quet();
    await ngu(200);
    k('N10 quét lại → không gửi trùng', toi(O).length === 1 && toi(Q2).length === 1, `${toi(O).length}/${toi(Q2).length}`);
  });
  await ca('N15a', async () => {
    const t = giaiMa(O, toi(O)[0]);
    k('N15 tin Cần duyệt: "Có 1 yêu cầu cần duyệt: In lại gift card", chạm mở Việc › Cần duyệt', t.tieu_de === 'Cần duyệt'
      && t.noi_dung === 'Có 1 yêu cầu cần duyệt: In lại gift card' && t.url === '/viec?tab=can-duyet' && /^yc:\d+$/.test(t.tag), JSON.stringify(t));
  });
  await ca('N11', async () => {
    const truoc = [O, Q1, Q2, NV].map((m) => toi(m).length);
    await db.run(`INSERT INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio, sua_boi, sua_luc) VALUES ('in_gift', 'chu', 1, 30, 0, 'thu', ?)`, [getNow()]);
    await yeuCau('nv1');
    await quet();
    const co = await cho(() => toi(O).length > truoc[0]);
    await ngu(200);
    const sau = [O, Q1, Q2, NV].map((m) => toi(m).length - truoc[[O, Q1, Q2, NV].indexOf(m)]);
    k('N11 loại "Chỉ chủ quán" → chỉ chủ quán nhận; hai quản lý + nhân viên không', co && sau.join() === '1,0,0,0', sau.join());
    await db.run("DELETE FROM pos_viec_cai_dat WHERE loai = 'in_gift'");
  });
  await ca('N12', async () => {
    const truoc = [O, Q1, Q2, NV].map((m) => toi(m).length);
    await phieuKho('ql2');
    await quet();
    const co = await cho(() => toi(O).length > truoc[0] && toi(Q1).length > truoc[1]);
    await ngu(200);
    const sau = [O, Q1, Q2, NV].map((m, i) => toi(m).length - truoc[i]);
    k('N12 phiếu kho chờ duyệt (ql2 tạo) → chủ quán + ql1 nhận; người tạo + nhân viên không', co && sau.join() === '1,1,0,0', sau.join());
    const t = giaiMa(O, toi(O).at(-1));
    k('N12 tin phiếu kho: "Có 1 yêu cầu cần duyệt: Phiếu kho chờ duyệt"', t.noi_dung === 'Có 1 yêu cầu cần duyệt: Phiếu kho chờ duyệt' && /^pk:\d+$/.test(t.tag), JSON.stringify(t));
  });
  await ca('N13', async () => {
    const truoc = [O, Q1, Q2, NV].map((m) => toi(m).length);
    await donApp({ tienTrinh: 'dang_lam' });
    await donApp({ tt: 'cho' });
    await quet();
    await ngu(300);
    const im = [O, Q1, Q2, NV].map((m, i) => toi(m).length - truoc[i]);
    k('N13 đơn đã bấm Đang làm / đơn chưa trả → không báo', im.join() === '0,0,0,0', im.join());
    await donApp({ trangThaiDon: 'cancelled' });
    await donApp({ trangThaiDon: 'refunded' });
    await quet();
    await ngu(300);
    const huy = [O, Q1, Q2, NV].map((m, i) => toi(m).length - truoc[i]);
    k('N13 đơn App đã huỷ / đã hoàn → không báo', huy.join() === '0,0,0,0', huy.join());
    const d = await donApp();
    await quet();
    const co = await cho(() => toi(O).length > truoc[0] && toi(Q1).length > truoc[1] && toi(NV).length > truoc[3]);
    await ngu(200);
    const sau = [O, Q1, Q2, NV].map((m, i) => toi(m).length - truoc[i]);
    k('N13 đơn App mới đã trả → máy bật "Đơn App mới" (chủ quán, ql1, nhân viên) nhận; máy không bật (ql2) không', co && sau.join() === '1,1,0,1', sau.join());
    const t = giaiMa(NV, toi(NV).at(-1));
    k('N15 tin đơn App: "Đơn App mới #<số HĐ>", chạm mở Đơn › App', t.tieu_de === 'Đơn App mới' && t.noi_dung === `Đơn App mới #${d.so}` && t.url === '/orders?loc=app',
      JSON.stringify(t));
    const moi = [O, Q1, Q2, NV].flatMap((m) => toi(m).map((x) => JSON.stringify(giaiMa(m, x))));
    k('N15 mọi tin KHÔNG có SĐT / tên khách / số tiền', moi.length >= 6 && moi.every((s) => !s.includes(SDT_KHACH) && !s.includes('Khách') && !/30\.?000/.test(s)), String(moi.length));
    const t2 = [O, Q1].map((m) => toi(m).length);
    await db.run('UPDATE pos_users SET is_active = 0 WHERE id = ?', [ql1.id]);
    await donApp();
    await quet();
    const co2 = await cho(() => toi(O).length > t2[0]);
    await ngu(200);
    await db.run('UPDATE pos_users SET is_active = 1 WHERE id = ?', [ql1.id]);
    k('N13 tài khoản đã khoá (is_active 0) → máy của người đó KHÔNG nhận; chủ quán vẫn nhận', co2 && toi(Q1).length === t2[1], `${toi(O).length - t2[0]}/${toi(Q1).length - t2[1]}`);
  });
  await ca('N14b', async () => {
    const vd = thuNap(['viec', 'duLieu.js']);
    const tomTatGoc = vd.tomTat;
    let nem = 1;
    vd.tomTat = async (...a) => { if (nem > 0) { nem--; throw new Error('socket hang up (giả)'); } return tomTatGoc(...a); };
    const truoc = toi(O).length;
    await yeuCau('ql2');
    await quet();
    await ngu(300);
    const lan1 = toi(O).length - truoc;
    await quet();
    const co = await cho(() => toi(O).length > truoc);
    await ngu(300);
    vd.tomTat = tomTatGoc;
    k('N14 đọc người duyệt hỏng một lần (mạng kho) → lượt đó chưa giành gì; lượt sau gửi đúng 1 tin', nem === 0 && lan1 === 0 && co && toi(O).length - truoc === 1,
      `${lan1} rồi ${toi(O).length - truoc}`);
  });
  await ca('N14c', async () => {
    // Lô HAI sự kiện (yc trước, app sau); lệnh giành THỨ HAI hỏng một lần (trigger giả lỗi mạng) → sự kiện đầu đã giành vẫn phải gửi; lượt sau gửi nốt
    const truoc = toi(O).length;
    await yeuCau('ql2');
    const d = await donApp();
    const appId = Number((await db.queryOne('SELECT id FROM pos_don_app WHERE ma = ?', [d.ma])).id);
    await db.run(`CREATE TRIGGER thu_gianh_hong BEFORE INSERT ON nv_tb_da_gui WHEN NEW.su_kien = 'app:${appId}' BEGIN SELECT RAISE(ABORT, 'giả lỗi mạng khi giành'); END`);
    await quet();
    await ngu(400);
    const lan1 = toi(O).length - truoc;
    await db.run('DROP TRIGGER thu_gianh_hong');
    await quet();
    const du = await cho(() => toi(O).length - truoc >= 2);
    await ngu(300);
    k('N14 lô hai sự kiện, lệnh giành THỨ HAI hỏng (mạng kho) → sự kiện đã giành vẫn gửi; lượt sau gửi nốt → máy chủ quán đủ 2 tin',
      lan1 === 1 && du && toi(O).length - truoc === 2, `${lan1} rồi ${toi(O).length - truoc}`);
  });
  await ca('N14', async () => {
    const truoc = toi(O).length;
    await yeuCau('ql2');
    await Promise.all([nv.quetThat(), nv.quetThat(), nv.quetThat()]);
    await cho(() => toi(O).length > truoc);
    await ngu(400);
    k('N14 ba lượt quét chạy SONG SONG trên một sự kiện → máy chủ quán đúng 1 tin', toi(O).length - truoc === 1, String(toi(O).length - truoc));
  });
  await ca('N17', async () => {
    const truoc = toi(O).length;
    await yeuCau('ql1', { phutTruoc: 15.5 });
    await quet();
    await ngu(300);
    k('N17 yêu cầu xin từ 15 phút 30 giây trước (ngay ngoài cửa sổ 15 phút) → không báo dồn', toi(O).length === truoc, String(toi(O).length - truoc));
    const ngay = await yeuCau('ql1', { phutTruoc: 14.5 });
    await quet();
    const co = await cho(() => toi(O).length > truoc);
    k('N17 xin 14 phút 30 giây trước (ngay trong cửa sổ 15 phút) → báo', co, String(ngay));
  });
  await ca('N17b', async () => {
    const truoc = toi(O).length;
    await phieuKho('ql2', { phutTruoc: 15.5 });
    await donApp({ phutTruoc: 15.5 });
    await quet();
    await ngu(300);
    k('N17 phiếu kho tạo / đơn App chốt 15 phút 30 giây trước (ngay ngoài cửa sổ) → không báo dồn', toi(O).length === truoc, String(toi(O).length - truoc));
    await phieuKho('ql2', { phutTruoc: 14.5 });
    await quet();
    const pk = await cho(() => toi(O).length > truoc);
    k('N17 phiếu kho tạo 14 phút 30 giây trước (ngay trong cửa sổ) → báo', pk && /^pk:/.test(giaiMa(O, toi(O).at(-1)).tag), String(toi(O).length - truoc));
    await donApp({ phutTruoc: 14.5 });
    await quet();
    const app = await cho(() => toi(O).length > truoc + 1);
    k('N17 đơn App chốt 14 phút 30 giây trước (ngay trong cửa sổ) → báo', app && /^app:/.test(giaiMa(O, toi(O).at(-1)).tag), String(toi(O).length - truoc));
  });
  await ca('N20', async () => {
    let truoc = toi(O).length;
    await yeuCau('ql1');
    await goi('GET', '/thu/doc', undefined, chu.tk);
    await goi('POST', '/thu/loi', {}, chu.tk);
    await ngu(400);
    k('N20 GET thường / lần ghi trả 400 → KHÔNG quét', toi(O).length === truoc, String(toi(O).length - truoc));
    await goi('POST', '/thu/ghi', {}, chu.tk);
    k('N20 lần ghi trả < 400 dưới /api → quét sau khi trả lời (tin tới)', await cho(() => toi(O).length > truoc), '');
    truoc = toi(O).length;
    await yeuCau('ql1');
    await goi('GET', '/pos/viec/tom-tat', undefined, chu.tk);
    k('N20 nhịp GET /api/pos/viec/tom-tat → quét (lưới)', await cho(() => toi(O).length > truoc), '');
    // Luồng hợp lệ qua móc: tạo yêu cầu bằng route Việc THẬT → vẫn 200 + tin tới (K5)
    const oid = Number((await db.run("INSERT INTO pos_orders (code, total, payment_method, status, created_at) VALUES ('HD-TBP-GIFT', 200000, 'cash', 'completed', ?)", [getNow()])).lastInsertRowid);
    const gid = Number((await db.run(`INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, order_id, mua_luc, het_han_nhap, lan_in)
      VALUES (?, 1, 'Thẻ thử', 200000, 200000, ?, ?, ?, 1)`, ['GTBP' + ngauNhien().slice(0, 10).toUpperCase(), oid, getNow(), congPhut(60 * 24 * 30)])).lastInsertRowid);
    truoc = toi(O).length;
    const xin = await goi('POST', '/pos/viec/yeu-cau', { gift_id: gid, ly_do_ma: 'mat_phieu' }, nv1.tk);
    k('N20 POST /api/pos/viec/yeu-cau THẬT (route Việc sau móc) → 200 + tin Cần duyệt tới máy chủ quán', xin.status === 200 && (await cho(() => toi(O).length > truoc)),
      `${moTa(xin)} · ${toi(O).length - truoc}`);
    // Đang quét mà có lần ghi → nhớ MỘT lượt nữa (quetLai): lượt A đọc sự kiện rồi chậm 400 ms; sự kiện + lần ghi tới GIỮA lượt A
    const dl = thuNap(['thong_bao_nv', 'duLieu.js']);
    const suKienGoc = dl.suKien;
    let soDoc = 0;
    dl.suKien = async (...a) => { const r = await suKienGoc(...a); soDoc++; await ngu(400); return r; };
    truoc = toi(O).length;
    await goi('POST', '/thu/ghi', {}, chu.tk);
    await cho(() => soDoc === 1, 2000);
    await yeuCau('ql1');
    await goi('POST', '/thu/ghi', {}, chu.tk);
    const laiCo = await cho(() => toi(O).length > truoc, 4000);
    await ngu(600);
    dl.suKien = suKienGoc;
    k('N20 lần ghi tới lúc ĐANG quét → đúng MỘT lượt nữa sau khi xong (sự kiện tới giữa lượt không lỡ)', laiCo && soDoc === 2, `${soDoc} lượt · ${toi(O).length - truoc} tin`);
    // Khoảng giãn CHUNG mọi nguồn gọi (trạm in POST /in/may/nhan mỗi 5 giây — luôn 200): đếm lượt quét qua duLieu.mayNhan (đọc đầu mỗi lượt)
    const mayNhanGoc = dl.mayNhan;
    let luot = 0;
    dl.mayNhan = (...a) => { luot++; return mayNhanGoc(...a); };
    tinh.NV.QUET_NHIP_MS = 2500;   // rộng để máy chậm (CI, chạy song song) không đỏ oan
    await ngu(2600);
    await goi('POST', '/thu/ghi', {}, chu.tk);
    await cho(() => luot === 1, 2000);
    truoc = toi(O).length;
    await yeuCau('ql1');
    for (let i = 0; i < 5; i++) await goi('POST', '/thu/ghi', {}, chu.tk);
    await goi('GET', '/pos/viec/tom-tat', undefined, chu.tk);
    await ngu(400);
    k('N20 lần ghi / nhịp tom-tat dày trong khoảng giãn → KHÔNG quét ngay (một lượt đầu rồi chờ)', luot === 1 && toi(O).length === truoc, `${luot} lượt · ${toi(O).length - truoc} tin`);
    const bu = await cho(() => toi(O).length > truoc, 4000);
    await ngu(300);
    k('N20 hết khoảng giãn → đúng MỘT lượt quét bù, sự kiện ghi giữa khoảng không lỡ', bu && luot === 2, `${luot} lượt · ${toi(O).length - truoc} tin`);
    truoc = toi(O).length;
    await yeuCau('ql1');
    await goi('POST', '/thu/ghi', {}, chu.tk);   // ngay sau lượt bù → còn trong khoảng giãn → hẹn lượt bù THỨ HAI
    const bu2 = await cho(() => toi(O).length > truoc, 6000);
    await ngu(300);
    k('N20 lượt bù THỨ HAI vẫn hẹn được (bộ hẹn trả lại sau mỗi lượt bù)', bu2 && luot === 3, `${luot} lượt · ${toi(O).length - truoc} tin`);
    dl.mayNhan = mayNhanGoc;
    tinh.NV.QUET_NHIP_MS = 0;
  });
  await ca('N16', async () => {
    const m410 = await mayGia(chu, ['don_app']), m404 = await mayGia(chu, ['don_app']), m500 = await mayGia(chu, ['don_app']);
    webKieu.set(m410.duong, 410); webKieu.set(m404.duong, 404); webKieu.set(m500.duong, 500);
    await donApp();
    await quet();
    await cho(() => toi(m410).length && toi(m404).length && toi(m500).length);
    const gone = async (m) => !(await db.queryOne('SELECT id FROM nv_tb_may WHERE id = ?', [m.id]));
    await cho(async () => (await gone(m410)) && (await gone(m404)));
    k('N16 dịch vụ đẩy 410 / 404 → gỡ máy', (await gone(m410)) && (await gone(m404)));
    let kq = null;   // ghiKetQua chạy SAU khi xử lý xong MỌI máy của sự kiện — chờ dấu HOÀN TẤT rồi mới kiểm "GIỮ" (kiểm sớm = xanh oan, K3)
    await cho(async () => { kq = await db.queryOne("SELECT so_may, so_thanh_cong FROM nv_tb_da_gui WHERE su_kien LIKE 'app:%' ORDER BY rowid DESC LIMIT 1"); return kq && kq.so_may !== null; });
    k('N16 dịch vụ đẩy 500 → GIỮ máy', !(await gone(m500)));
    k('N16 nhật ký sự kiện ghi số máy / số thành công', kq && Number(kq.so_may) >= 5 && Number(kq.so_thanh_cong) === Number(kq.so_may) - 3, JSON.stringify(kq));
    const lo = nhatKy.filter((l) => /127\.0\.0\.1:\d+\/day|p256dh|fcm\.googleapis/.test(l) || [O, Q1].some((m) => l.includes(m.td.sub.keys.p256dh)));
    k('N16 log máy chủ không có endpoint / khoá máy', nhatKy.some((l) => /Thông báo NV/.test(l)) && lo.length === 0, lo[0] || 'không có dòng log Thông báo NV');
  });

  // ═══ Thứ tự móc trong server/index.js (tĩnh) ═════════════════════════
  muc('[P3] móc quét trong server/index.js — đứng TRƯỚC mọi route /api');
  await ca('N18', async () => {
    const dong = doc(path.join(MAY_CHU, 'index.js')).split('\n');
    const iMoc = dong.findIndex((l) => /^app\.use\('\/api',\s*require\('\.\/thong_bao_nv\/duong'\)\.quetSau\);/.test(l));
    const iRoute = dong.findIndex((l) => /^app\.use\('\/api\/[^']*',\s*(require\(|[A-Za-z]+Routes|mocLoiKho|sxDaNgat)/.test(l));
    k("N18 app.use('/api', …quetSau) đứng trước route /api đầu tiên", iMoc >= 0 && iRoute > iMoc, `móc dòng ${iMoc + 1} · route đầu dòng ${iRoute + 1}`);
    k("N18 index.js gắn cửa '/api/pos/thong-bao-nv'", dong.some((l) => /^app\.use\('\/api\/pos\/thong-bao-nv',/.test(l)));
  });

  // ═══ P4 — Service Worker chạy trong vm ═════════════════════════════════
  muc('[P4] client/public/sw.js — push + notificationclick (chạy trong vm, self / clients giả)');
  await ca('N19', async () => {
    const ma = doc(path.join(CLIENT, 'public', 'sw.js'));
    const nghe = {};
    const hien = [], mo = [], dieuHuong = [];
    let cuaSo = [];
    const self = {
      location: { origin: 'https://pos.thu' },
      addEventListener: (t, f) => { nghe[t] = f; },
      registration: { showNotification: async (td, o) => { hien.push({ td, ...o }); } },
      clients: { matchAll: async () => cuaSo, openWindow: async (u) => { mo.push(u); }, claim: async () => {} },
      skipWaiting: () => {},
    };
    vm.runInNewContext(ma, { self, caches: {}, fetch: () => {}, console: { log() {}, error() {} }, URL, Response: class {}, Promise, clients: self.clients });
    k('N19 sw.js giữ phần cache (install / activate / fetch, CACHE_NAME)', !!nghe.install && !!nghe.activate && !!nghe.fetch && /CACHE_NAME/.test(ma));
    k('N19 có push + notificationclick', !!nghe.push && !!nghe.notificationclick);
    if (!nghe.push || !nghe.notificationclick) return;
    const doi = [];
    const sk = (o) => ({ ...o, waitUntil: (p) => doi.push(p) });
    nghe.push(sk({ data: { json: () => ({ tieu_de: 'Cần duyệt', noi_dung: 'Có 1 yêu cầu cần duyệt: In lại gift card', url: '/viec?tab=can-duyet', tag: 'yc:7' }) } }));
    await Promise.all(doi);
    const h = hien[0] || {};
    k('N19 push → showNotification(tiêu đề, nội dung, tag, url)', h.td === 'Cần duyệt' && h.body === 'Có 1 yêu cầu cần duyệt: In lại gift card' && h.tag === 'yc:7'
      && h.data?.url === '/viec?tab=can-duyet', JSON.stringify(h));
    nghe.push(sk({ data: { json: () => { throw new Error('hỏng'); } } }));
    await Promise.all(doi);
    k('N19 push thân hỏng → vẫn hiện tin mặc định, không ném', hien.length === 2 && !!hien[1].td, String(hien.length));
    let dong = 0;
    const bam = async (url) => { doi.length = 0; nghe.notificationclick(sk({ notification: { data: { url }, close: () => { dong++; } } })); await Promise.all(doi); };
    await bam('/viec?tab=can-duyet');
    k('N19 chạm tin (chưa mở POS) → đóng tin, mở đúng màn cùng gốc', dong === 1 && mo.at(-1) === 'https://pos.thu/viec?tab=can-duyet', String(mo.at(-1)));
    for (const la of ['//evil.vn/x', 'https://evil.vn/x', 'javascript:alert(1)']) await bam(la);
    k('N19 url khác gốc / "//" / javascript: → chỉ mở trang chủ POS', mo.slice(-3).every((u) => u === 'https://pos.thu/'), mo.slice(-3).join(' '));
    cuaSo = [{ url: 'https://pos.thu/', focus: async () => { dieuHuong.push('focus'); }, navigate: async (u) => { dieuHuong.push(u); } }];
    const moTruoc = mo.length;
    await bam('/orders?loc=app');
    k('N19 POS đang mở → đưa cửa sổ đó lên + chuyển màn, không mở cửa sổ mới', mo.length === moTruoc && dieuHuong.join() === 'focus,https://pos.thu/orders?loc=app', dieuHuong.join());
    cuaSo = [{ url: 'https://pos.thu/', focus: async () => {}, navigate: async () => { throw new TypeError('cửa sổ không do service worker điều khiển'); } }];
    const mo2 = mo.length;
    await bam('/viec?tab=can-duyet');
    k('N19 cửa sổ POS không do sw điều khiển (navigate bị từ chối) → mở cửa sổ mới đúng màn, không ném', mo.length === mo2 + 1 && mo.at(-1) === 'https://pos.thu/viec?tab=can-duyet',
      String(mo.at(-1)));
  });

  // ═══ P2 — màn (tĩnh + phép thuần, không Chromium) ═════════════════════
  muc('[P2] màn "Báo về điện thoại này" — phép thuần + soi tĩnh + dist');
  await ca('N21', async () => {
    const m = await napEsm(path.join(CLIENT, 'src', 'components', 'baoDienThoaiTinh.js'));
    const f = m.canThemManHinh || (() => null);
    const IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 Version/17.2 Mobile/15E148 Safari/604.1';
    const AN = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36';
    const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.2 Safari/605.1.15';
    k('N21 iPhone mở trong Safari (chưa thêm Màn hình chính) → hiện hướng dẫn', f({ ua: IP, standalone: false, cham: 5 }) === true);
    k('N21 iPhone đã mở từ Màn hình chính → không hướng dẫn', f({ ua: IP, standalone: true, cham: 5 }) === false);
    k('N21 iPad (Safari báo Macintosh, có chạm) chưa thêm → hướng dẫn; Mac thật / Android → không',
      f({ ua: MAC, standalone: false, cham: 5 }) === true && f({ ua: MAC, standalone: false, cham: 0 }) === false && f({ ua: AN, standalone: false, cham: 5 }) === false);
    k('N21 hướng dẫn iPhone đúng 3 bước, có "Màn hình chính"', Array.isArray(m.HUONG_DAN_IPHONE) && m.HUONG_DAN_IPHONE.length === 3
      && m.HUONG_DAN_IPHONE.some((b) => /màn hình chính/i.test(b)));
    const ds = [{ ma: 'can_duyet', duoc: false, sap_co: false }, { ma: 'don_app', duoc: true, sap_co: false }, { ma: 'viec_giao', duoc: false, sap_co: true }];
    k('N21 loaiHien: loại không bật được (Cần duyệt của nhân viên) ẩn; loại sắp có vẫn hiện', JSON.stringify((m.loaiHien || (() => []))(ds).map((l) => l.ma)) === '["don_app","viec_giao"]');
    const mang = (m.khoaSangMang || (() => null))(process.env.VAPID_KHOA_CONG_KHAI);
    k('N21 khoaSangMang: khoá VAPID base64url → 65 byte đúng', mang instanceof Uint8Array && Buffer.from(mang).equals(ecVapid.getPublicKey()));
  });
  await ca('N20b', async () => {
    const lay = doc(path.join(CLIENT, 'src', 'components', 'Layout.jsx')), hop = doc(path.join(CLIENT, 'src', 'components', 'BaoDienThoai.jsx'));
    k('N20 menu tài khoản (Layout) có nút "Báo về điện thoại này" mở hộp BaoDienThoai', /import BaoDienThoai from '\.\/BaoDienThoai'/.test(lay)
      && /Báo về điện thoại này/.test(lay) && /<BaoDienThoai\b/.test(lay));
    k('N20 Bật: xin quyền trình duyệt + pushManager.subscribe với khoá công khai + gửi máy chủ', /Notification\.requestPermission\(\)/.test(hop)
      && /pushManager\.subscribe\(\{\s*userVisibleOnly: true, applicationServerKey: khoaSangMang\(/.test(hop) && /api\.post\('\/thong-bao-nv\/may', \{ subscription: sub,/.test(hop));
    k('N20 Tắt: xoá máy ở máy chủ + unsubscribe', /api\.delete\(`\/thong-bao-nv\/may\/\$\{may\.id\}`\)/.test(hop) && /\.unsubscribe\(\)/.test(hop));
    k('N20 iPhone chưa thêm → hướng dẫn (canThemManHinh); hộp chỉ hiện loại loaiHien', /canThemManHinh\(/.test(hop) && /HUONG_DAN_IPHONE/.test(hop) && /loaiHien\(/.test(hop));
    k('N20 gọi máy chủ qua api chung (khoa-web, may) — không fetch trần; phép thuần ở tệp tên KHÁC hẳn (không trùng khác hoa / thường)',
      /api\.get\('\/thong-bao-nv\/khoa-web'\)/.test(hop) && /api\.get\('\/thong-bao-nv\/may'\)/.test(hop) && !/fetch\(/.test(hop)
      && /from '\.\/baoDienThoaiTinh'/.test(hop) && !fs.existsSync(path.join(CLIENT, 'src', 'components', 'baoDienThoai.js')));
  });
  await ca('N23', async () => {
    // Sao lưu Excel (backup.js): hai bảng mới XUẤT được, máy KHÔNG mang endpoint / khoá; khôi phục bằng tệp bị CHẶN (tệp không mang khoá máy →
    // khôi phục = máy vô dụng; tin đã báo là khoá chống trùng). Đi qua cửa THẬT, nhãn trang lấy từ chính tệp máy xuất (nhãn > 31 ký tự bị Excel cắt
    // → khôi phục không nhận ra trang → không chặn).
    const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
    const xuat = async (bang) => {
      const r = await fetch(`${goc}/pos/backup/export/${bang}`, { headers: { Authorization: 'Bearer ' + chu.tk } });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.status !== 200) return { status: r.status, tho: buf.toString('utf8').slice(0, 120) };
      const wb = XLSX.read(buf, { type: 'buffer' });
      const trang = wb.SheetNames.find((s) => s !== '_Metadata');
      const o = XLSX.utils.sheet_to_json(wb.Sheets[trang], { header: 1, defval: '' }).flat().map(String);   // MỌI ô, kể cả hàng tiêu đề
      return { status: 200, o, trang, dong: XLSX.utils.sheet_to_json(wb.Sheets[trang]) };
    };
    const khoiPhuc = async (trang, dong) => {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dong), trang);
      const fd = new FormData();
      fd.append('file', new Blob([XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })]), 'sao_luu.xlsx');
      const r = await fetch(`${goc}/pos/backup/restore`, { method: 'POST', headers: { Authorization: 'Bearer ' + chu.tk }, body: fd });
      let j = {}; try { j = await r.json(); } catch { /* không JSON */ }
      return { status: r.status, j };
    };
    const soMayDb = Number((await db.queryOne('SELECT COUNT(*) AS n FROM nv_tb_may')).n);
    const may = await xuat('nv_tb_may');
    const cot = may.dong ? Object.keys(may.dong[0] || {}) : [];
    k('N23 sao lưu Excel xuất được bảng máy nhân viên (đủ dòng)', may.status === 200 && soMayDb > 0 && may.dong.length === soMayDb,
      may.status === 200 ? `${may.dong.length}/${soMayDb} dòng` : `HTTP ${may.status} ${may.tho}`);
    const biMat = (await db.query('SELECT dia_chi, p256dh, auth FROM nv_tb_may')).flatMap((m) => [m.dia_chi, m.p256dh, m.auth]).map(String);
    k('N23 tệp sao lưu KHÔNG mang endpoint / khoá máy (dia_chi, p256dh, auth) — không cột, không ô nào chứa giá trị thật',
      may.status === 200 && cot.includes('ten_may') && !cot.some((c) => ['dia_chi', 'p256dh', 'auth'].includes(c))
      && biMat.length > 0 && !may.o.some((x) => biMat.some((b) => x.includes(b))), cot.join(','));
    const tin = await xuat('nv_tb_da_gui');
    k('N23 sao lưu Excel xuất được bảng tin đã báo', tin.status === 200 && tin.dong.length > 0 && 'su_kien' in tin.dong[0],
      tin.status === 200 ? `${tin.dong.length} dòng` : `HTTP ${tin.status}`);
    for (const [ten, x] of [['máy nhân viên', may], ['tin đã báo', tin]]) {
      const soTruoc = Number((await db.queryOne('SELECT COUNT(*) AS n FROM nv_tb_may')).n);
      const r = x.status === 200 ? await khoiPhuc(x.trang, x.dong) : { status: 0, j: {} };
      const soSau = Number((await db.queryOne('SELECT COUNT(*) AS n FROM nv_tb_may')).n);
      k(`N23 khôi phục bằng tệp trang ${ten} (đúng tên trang máy xuất) → BỊ CHẶN 400, không đổi gì`,
        r.status === 400 && r.j.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && soSau === soTruoc, `${moTa(r)} · trang "${x.trang}"`);
    }
  });
  await ca('N22', async () => {
    const dist = path.join(CLIENT, 'dist');
    const js = fs.existsSync(path.join(dist, 'assets')) ? fs.readdirSync(path.join(dist, 'assets')).filter((f) => f.endsWith('.js')).map((f) => doc(path.join(dist, 'assets', f))).join('\n') : '';
    k('N22 dist đã build có màn mới (/thong-bao-nv/khoa-web, "Báo về điện thoại này")', js.includes('/thong-bao-nv/khoa-web') && js.includes('Báo về điện thoại này'));
    k('N22 dist/sw.js = public/sw.js (bản có push)', doc(path.join(dist, 'sw.js')) === doc(path.join(CLIENT, 'public', 'sw.js')) && /'push'/.test(doc(path.join(dist, 'sw.js'))));
  });

  sv.close(); webSv.close();
  console.log = logGoc; console.error = loiGoc; console.warn = canhGoc;
  logGoc(`\n${dat} đạt · ${hong} hỏng`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.log = logGoc; logGoc('SẬP:', e && e.stack); logGoc(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
