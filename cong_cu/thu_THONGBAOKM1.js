#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THONG-BAO-KM-1 bước 1 — máy chủ gửi tin ưu đãi / tin quán cho khách (hai công tắc, hộp tin, đếm mở, hẹn giờ, giờ yên lặng, trần,
 *  gửi thử, sổ đồng ý, ô Người nhận, cửa chung cho khách chưa đăng nhập, quyền, sao lưu)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (23ee633: chưa có server/thong_bao/, chưa có cột uu_dai, chưa có cửa /thong-bao). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_THONGBAOKM1.js     (--may-chu <thư mục server> / --src <thư mục client/src>: chạy trên bản sao —
 *                        viec/THONG-BAO-KM-1/dot_bien.py)
 *
 *  Khuôn thu_THONGBAO1.js: database.js thật + libsql thật trên file kho TẠM; APNs GIẢ (h2c) + Web Push GIẢ trên 127.0.0.1 — không gọi Apple / Google.
 *  Mọi ca TẤT ĐỊNH: giờ truyền vào (gio = () => '2030-01-10T…'), cửa quầy dùng giờ thật nhưng giờ yên lặng đặt QUANH giờ thật.
 *  Ca nào ném lỗi (bảng / hàm chưa có trên gốc) → ✗ ca đó, bài vẫn chạy tiếp và in dòng tổng.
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
const iSrc = process.argv.indexOf('--src');   // bước 2: màn quầy đọc từ đây (bản sao đột biến) — mặc định client/src
const SRC = path.resolve(iSrc > 0 ? process.argv[iSrc + 1] : path.join(GOC, 'client', 'src'));
const { pathToFileURL } = require('url');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_thongbaokm1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_tbkm1_nv_' + Date.now();
const KHOA_KH = 'thu_tbkm1_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_tbkm1';
process.env.GUI_MA_KHACH = 'gia';

const P8 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const KHOA_P8 = P8.privateKey.export({ type: 'pkcs8', format: 'pem' });
const APNS = { APNS_KHOA_P8: KHOA_P8, APNS_KEY_ID: 'KEYTHU1234', APNS_TEAM_ID: 'TEAMTHU123', APNS_BUNDLE_ID: 'vn.tqd.thu', APNS_MOI_TRUONG: 'sandbox' };
const ecVapid = crypto.createECDH('prime256v1'); ecVapid.generateKeys();
const VAPID = { VAPID_KHOA_CONG_KHAI: ecVapid.getPublicKey().toString('base64url'), VAPID_KHOA_BI_MAT: ecVapid.getPrivateKey().toString('base64url'),
  VAPID_LIEN_HE: 'mailto:thu@quan-thu.vn' };
for (const [k2, v] of Object.entries({ ...APNS, ...VAPID })) process.env[k2] = v;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const nhatKy = [];
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const chuoi = (x) => (typeof x === 'string' ? x : x instanceof Error ? x.stack || x.message : (() => { try { return JSON.stringify(x); } catch { return String(x); } })());
const gom = (...a) => { nhatKy.push(a.map(chuoi).join(' ')); };
const imLang = () => { console.log = gom; console.error = gom; console.warn = gom; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const ca = async (ten, fn) => { try { await fn(); } catch (e) { k(ten + ' (ném lỗi)', false, String(e && e.message).slice(0, 160)); } };
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cho = async (dk, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await dk()) return true; await ngu(20); } return !!(await dk()); };
const docTep = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

// ── APNs giả (h2c) + Web Push giả ──────────────────────────────────────────
const apnsNhan = [];
const apnsKieu = new Map();
const apns = http2.createServer();
apns.on('stream', (st, h) => {
  let than = '';
  st.setEncoding('utf8');
  st.on('data', (d) => { than += d; });
  st.on('end', () => {
    const token = String(h[':path'] || '').split('/').pop();
    apnsNhan.push({ token, than });
    if (apnsKieu.get(token) === 410) { st.respond({ ':status': 410 }); return st.end(JSON.stringify({ reason: 'Unregistered' })); }
    st.respond({ ':status': 200, 'apns-id': 'x' }); st.end();
  });
  st.on('error', () => {});
});
apns.on('sessionError', () => {});
const webNhan = [];
const webKieu = new Map();
const webSv = http.createServer((req, res) => {
  const ph = [];
  req.on('data', (d) => ph.push(d));
  req.on('end', () => { webNhan.push({ duong: req.url, than: Buffer.concat(ph) }); res.statusCode = webKieu.get(req.url) || 201; res.end(); });
});
const nghe = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)));

const NGAY = '2030-01-10';
const L = (hm, ngay = NGAY) => `${ngay}T${hm.length === 5 ? hm + ':00' : hm}`;
const gioCo = (hm, ngay) => () => L(hm, ngay);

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
  const TBK = (f) => path.join(MAY_CHU, 'thong_bao', f);
  const nap = (f) => { try { return require(f); } catch (e) { gom('nạp lỗi', f, e.message); return null; } };
  const app = express();
  app.use(express.json());
  const duongTB = nap(TBK('duong.js'));
  app.use('/api/pos/thong-bao', duongTB || ((req, res) => res.status(404).json({ code: 'CHUA_CO' })));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const gui = nap(TBK('gui.js')) || {};
  const tinh = nap(TBK('tinh.js')) || {};
  const duLieu = nap(TBK('duLieu.js')) || {};

  const tkVai = async (role, ten) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, role]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const uChu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: uChu.id }, KHOA_NV, { expiresIn: '1h' });
  const tkQl = await tkVai('manager', 'tbkm_ql'), tkNv = await tkVai('staff', 'tbkm_nv');
  const goi = async (method, url, body, tk, them = {}) => {
    const headers = { ...them };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    const tho = Buffer.from(await r.arrayBuffer());
    let j = {}; try { j = JSON.parse(tho.toString('utf8')); } catch { /* không phải JSON */ }
    return { status: r.status, j, tho };
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const caiDat = (key, v) => (v === null ? db.run('DELETE FROM pos_settings WHERE key = ?', [key])
    : db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(v)]));
  let soSdt = 0;
  const khachMoi = async (ten, sdt) => {
    sdt = sdt || '09' + String(61000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at, updated_at) VALUES (?, ?, ?, ?)', [sdt, ten, getNow(), getNow()])).lastInsertRowid);
    return { sdt, id, tk: jwt.sign({ loai: 'kh', id, pv: 0 }, KHOA_KH, { expiresIn: '1h' }) };
  };
  const hex = (n) => crypto.randomBytes(Math.ceil(n / 2)).toString('hex').slice(0, n);
  let soDuong = 0;
  /** Máy ghi THẲNG vào CSDL (endpoint web giả là http:// — cửa đăng ký chặn). Trên gốc: cột uu_dai chưa có → ném. */
  const themMay = async (khachId, { loai = 'apns', uu_dai = 1, cho_phep = 1, nen_tang = null, luc = getNow() } = {}) => {
    if (loai === 'apns') {
      const token = hex(64);
      await db.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'apns', ?, ?, ?, ?, ?, ?)`,
        [khachId, token, cho_phep, uu_dai, nen_tang, luc, luc]);
      return { loai, token };
    }
    const duong = `/day/${++soDuong}-${hex(10)}`;
    const e = crypto.createECDH('prime256v1'); e.generateKeys(); const auth = crypto.randomBytes(16);
    await db.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, p256dh, auth, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'webpush', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [khachId, `http://127.0.0.1:${portWeb}${duong}`, e.getPublicKey().toString('base64url'), auth.toString('base64url'), cho_phep, uu_dai, nen_tang, luc, luc]);
    return { loai, duong, e, auth };
  };
  const nhanCua = (m) => (m.loai === 'apns' ? apnsNhan.filter((x) => x.token === m.token).map((x) => JSON.parse(x.than))
    : webNhan.filter((x) => x.duong === m.duong).map((x) => JSON.parse(ece.decrypt(x.than, { version: 'aes128gcm', privateKey: m.e, authSecret: m.auth.toString('base64url') }).toString('utf8'))));
  const soNhan = (m) => nhanCua(m).filter((t) => t.loai === 'khuyen_mai').length;
  const AI = { nguoi: 'chu', vai_tro: 'owner' };
  /** Tạo tin thẳng qua duLieu (giờ truyền vào). */
  const tao = (b, luc = L('09:00')) => duLieu.taoTin(db, { loai: 'mon_moi', tieu_de: 'Món mới', noi_dung: 'Mời bạn thử', mo: 'menu', gui_cho: 'tat_ca', ...b }, AI, luc);
  const tin = (id) => db.queryOne('SELECT * FROM tb_km_tin WHERE id = ?', [id]);
  const nhanTin = (id) => db.query('SELECT * FROM tb_km_nhan WHERE tin_id = ? ORDER BY khach_id', [id]);
  const xoaTin = async () => { for (const b of ['tb_km_gui', 'tb_km_mo', 'tb_km_nhan', 'tb_km_tin']) await db.run(`DELETE FROM ${b}`); };

  // ── Dữ liệu chung ────────────────────────────────────────────────────────
  await caiDat('tb_bat', '1');
  await caiDat('store_phone', '0912 345 678');
  const A = await khachMoi('Khách A'), B = await khachMoi('Khách B'), Cc = await khachMoi('Khách C tắt ưu đãi'), D = await khachMoi('Khách D không máy');
  const X = await khachMoi('Khách đã xoá', 'XOA-77');
  const QUAN = await khachMoi('Máy quán', '0912345678');
  const vang = await db.queryOne("SELECT id FROM pos_membership_tiers WHERE name = 'Vàng'");
  const H = await khachMoi('Khách hạng Vàng');
  await db.run(`INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at)
    VALUES (?, ?, 'Vàng', 1000, NULL, ?, '2099-12-31T00:00:00')`, [H.sdt, vang.id, getNow()]);
  const O = await khachMoi('Khách lâu chưa ghé'), N = await khachMoi('Khách mới ghé');
  const donCu = async (kh, ngay) => db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_at) VALUES (?, ?, 'K', 30000, 'cash', 'completed', ?)",
    ['HD-KM-' + hex(6), kh.sdt, ngay]);
  await donCu(O, L('10:00', '2029-11-20'));   // 51 ngày trước NGAY
  await donCu(N, L('10:00', '2030-01-05'));
  await db.run("INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id) VALUES ('KM_MON', 'Trà thử KM', 'tea', 25000, 1, 'tea', 9301)");
  // món thử chưa công thức kho → bật công tắc có sẵn "Bán không kiểm kho" (BAN-THU-1) để App THẤY món có giá — tin mon:<mã> kiểm đúng vị từ App (G3f)
  await caiDat('ban_khong_kiem_kho', '1');
  await db.run(`INSERT INTO pos_chuong_trinh (ma, ten, mo_ta, loai, mien_so_mon, mien_gia_toi_da, giam_ca_don_pt, giam_con_lai_pt, chi_tai_quan, can_xem_giay_to,
    gioi_han_ky, gioi_han_so, bat_dau, ket_thuc, dang_bat, tao_luc) VALUES ('ct_km1', 'CT thử', 'mô tả', 'khac', 1, 30000, 25, 40, 1, 1, 'ngay', 1, NULL, '2099-01-31', 1, ?)`, [getNow()]);

  let mA, mB, mC, mH, mX, mO, mN, mQ;
  await ca('chuẩn bị máy', async () => {
    mA = await themMay(A.id, { nen_tang: 'ios' }); mB = await themMay(B.id, { loai: 'webpush', nen_tang: 'android' });
    mC = await themMay(Cc.id, { uu_dai: 0 }); mH = await themMay(H.id); mX = await themMay(X.id);
    mO = await themMay(O.id, { loai: 'webpush' }); mN = await themMay(N.id); mQ = await themMay(QUAN.id);
  });

  // ═══ B1 · luật cấu trúc (tĩnh) ═════════════════════════════════════════════
  muc('[B1] mục nghiệp vụ server/thong_bao/ + một đường gửi');
  const tepTB = ['hangSo.js', 'tinh.js', 'mo.js', 'nhomKhach.js', 'soDongY.js', 'duLieu.js', 'gui.js', 'duong.js', 'cuaKhach.js'];
  k('T1 đủ tệp server/thong_bao/' + tepTB.join(','), tepTB.every((f) => fs.existsSync(TBK(f))), tepTB.filter((f) => !fs.existsSync(TBK(f))).join(','));
  const idx = docTep(path.join(MAY_CHU, 'index.js'));
  k("T1 index.js mount '/api/pos/thong-bao' → thong_bao/duong", /app\.use\(\s*'\/api\/pos\/thong-bao'\s*,\s*require\('\.\/thong_bao\/duong'\)/.test(idx));
  const iInit = idx.indexOf('await initDatabase('), iNhip = idx.indexOf('batNhip(');
  k('T5 index.js gọi batNhip() SAU await initDatabase(…)', iInit > 0 && iNhip > iInit, `init ${iInit} · nhịp ${iNhip}`);
  const tbJs = docTep(path.join(MAY_CHU, 'utils', 'thongBao.js'));
  const thanGuiDon = (tbJs.match(/async function guiDon[\s\S]*?\n}\n/) || [''])[0];
  k('T2 utils/thongBao.js xuất guiMay; guiDon gửi qua guiMay (không gọi guiApns / guiWeb trực tiếp)',
    /module\.exports = \{[^}]*\bguiMay\b/.test(tbJs) && /guiMay\(/.test(thanGuiDon) && !/guiApns\(|guiWeb\(/.test(thanGuiDon));
  const tepThu = tepTB.filter((f) => f !== 'hangSo.js').map((f) => [f, docTep(TBK(f))]);
  const soCung = tepThu.filter(([, s]) => /\b(40|120)\b|'(21|08):00'|\b60000\b/.test(s.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')));
  k('T4 số luật (40, 120, 21:00, 08:00, 60000) chỉ có trong hangSo.js', fs.existsSync(TBK('hangSo.js')) && soCung.length === 0, soCung.map(([f]) => f).join(','));
  const ghiCaiDat = tepThu.filter(([, s]) => /(INSERT|UPDATE|REPLACE)[^;`']*pos_settings/i.test(s));
  k('T11 không tệp nào trong thong_bao/ ghi pos_settings', tepThu.length > 0 && ghiCaiDat.length === 0, ghiCaiDat.map(([f]) => f).join(','));
  const tatCaJs = [];
  const quet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory() && f.name !== 'node_modules') quet(p); else if (f.name.endsWith('.js')) tatCaJs.push(p); } };
  quet(MAY_CHU);
  const suaSo = tatCaJs.filter((f) => /(UPDATE|DELETE\s+FROM)\s+tb_km_dong_y/i.test(docTep(f)));
  const coSo = tatCaJs.some((f) => /INSERT INTO tb_km_dong_y/.test(docTep(f)));
  k('T13 sổ đồng ý chỉ-thêm: có INSERT tb_km_dong_y, không UPDATE / DELETE nào trong server/', coSo && suaSo.length === 0, suaSo.map((f) => path.basename(f)).join(','));
  const quyen = nap(path.join(MAY_CHU, 'utils', 'danhSachQuyen.js'));
  const q = quyen && quyen.QUYEN.find((x) => x.key === 'gui_thong_bao_khach');
  k('T6 quyền gui_thong_bao_khach nhóm "App khách hàng", mặc định quản lý 0 / nhân viên 0',
    !!q && q.nhom === 'App khách hàng' && q.mac_dinh.manager === 0 && q.mac_dinh.staff === 0, JSON.stringify(q));
  const hd = docTep(path.join(GOC, 'HOP_DONG_API_KH.md'));
  k('T3 hợp đồng ghi GET /thong-bao, GET /thong-bao/chung, POST /thong-bao/:id/cham, cho_phep.uu_dai, nen_tang, câu "mo lạ → Trang chủ"',
    /GET \/thong-bao\b/.test(hd) && /GET \/thong-bao\/chung/.test(hd) && /POST \/thong-bao\/:id\/cham/.test(hd) && /uu_dai/.test(hd) && /nen_tang/.test(hd) && /`mo` lạ[^\n]*Trang chủ/.test(hd));

  // ═══ B2 · hai công tắc + sổ đồng ý ═══════════════════════════════════════
  muc('[B2/B9] POST /thiet-bi hai công tắc + sổ đồng ý tb_km_dong_y');
  const E = await khachMoi('Khách E đăng ký');
  const so = (id) => db.query('SELECT * FROM tb_km_dong_y WHERE khach_id = ? ORDER BY id', [id]);
  const may1 = hex(64), may2 = hex(64);
  await ca('G2', async () => {
    let r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may1, cho_phep: { don_hang: true, uu_dai: true }, nen_tang: 'ios' }, E.tk);
    let m = await db.queryOne('SELECT * FROM tb_thiet_bi WHERE dia_chi = ?', [may1]);
    k('G2a { don_hang, uu_dai } cả hai bật → cho_phep 1, uu_dai 1, nen_tang ios', r.status === 200 && m && m.cho_phep === 1 && m.uu_dai === 1 && m.nen_tang === 'ios', moTa(r));
    let s = await so(E.id);
    k('G14a đăng ký máy mới → một dòng sổ dang_ky_may (1, 1)', s.length === 1 && s[0].nguon === 'dang_ky_may' && s[0].don_hang === 1 && s[0].uu_dai === 1, JSON.stringify(s));
    k('G14b bộ cột sổ BẰNG danh sách (không token / SĐT / tên)',
      JSON.stringify((await db.query('PRAGMA table_info(tb_km_dong_y)')).map((c) => c.name)) === JSON.stringify(['id', 'khach_id', 'loai', 'nen_tang', 'don_hang', 'uu_dai', 'luc', 'nguon']));
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may1, cho_phep: { don_hang: true, uu_dai: true }, nen_tang: 'ios' }, E.tk);
    k('G14c gửi lại cùng cờ → KHÔNG thêm dòng sổ', r.status === 200 && (await so(E.id)).length === 1);
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may1, cho_phep: { don_hang: true, uu_dai: false } }, E.tk);
    m = await db.queryOne('SELECT * FROM tb_thiet_bi WHERE dia_chi = ?', [may1]);
    s = await so(E.id);
    k('G2b uu_dai false → cho_phep 1, uu_dai 0; sổ thêm doi_cong_tac (1, 0)', r.status === 200 && m.cho_phep === 1 && m.uu_dai === 0 && s.length === 2 && s[1].nguon === 'doi_cong_tac' && s[1].uu_dai === 0);
    k('G2b′ App gửi lại không có nen_tang → nen_tang cũ giữ nguyên', m.nen_tang === 'ios', m.nen_tang);
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may2, cho_phep: { don_san_sang: true } }, E.tk);
    m = await db.queryOne('SELECT * FROM tb_thiet_bi WHERE dia_chi = ?', [may2]);
    k('G2c dạng cũ { don_san_sang: true } → 200, cho_phep 1, uu_dai 0', r.status === 200 && m && m.cho_phep === 1 && m.uu_dai === 0, moTa(r));
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may2 }, E.tk);
    m = await db.queryOne('SELECT * FROM tb_thiet_bi WHERE dia_chi = ?', [may2]);
    k('G2d không gửi cho_phep → 200, cho_phep 1, uu_dai 0', r.status === 200 && m.cho_phep === 1 && m.uu_dai === 0);
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may2, cho_phep: { don_hang: false, don_san_sang: true, uu_dai: true } }, E.tk);
    m = await db.queryOne('SELECT * FROM tb_thiet_bi WHERE dia_chi = ?', [may2]);
    k('G2g don_hang thắng don_san_sang', r.status === 200 && m.cho_phep === 0 && m.uu_dai === 1);
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may2, cho_phep: { don_hang: true } }, E.tk);
    m = await db.queryOne('SELECT * FROM tb_thiet_bi WHERE dia_chi = ?', [may2]);
    k('G2e App gửi lại không có uu_dai → uu_dai về 0', r.status === 200 && m.uu_dai === 0);
    const sai = [{ cho_phep: { don_hang: 'co' } }, { cho_phep: { uu_dai: 1 } }, { cho_phep: {} }, { nen_tang: 'windows' }, { nen_tang: 5 }];
    const kq = [];
    for (const t of sai) kq.push((await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may2, ...t }, E.tk)).status);
    k('G2f giá trị lạ (chuỗi, số, cho_phep rỗng, nen_tang lạ) → 400', kq.every((x) => x === 400), kq.join(','));
    const idMay2 = (await db.queryOne('SELECT id FROM tb_thiet_bi WHERE dia_chi = ?', [may2])).id;
    const truoc = (await so(E.id)).length;
    r = await goi('DELETE', '/kh/thiet-bi/' + idMay2, undefined, E.tk);
    s = await so(E.id);
    k('G14d DELETE /thiet-bi → sổ go_may (0, 0)', r.status === 200 && s.length === truoc + 1 && s.at(-1).nguon === 'go_may' && s.at(-1).uu_dai === 0 && s.at(-1).don_hang === 0);
    const F = await khachMoi('Khách F nhận máy');
    const truocE = (await so(E.id)).length;
    r = await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: may1, cho_phep: { don_hang: true, uu_dai: true } }, F.tk);
    k('G14e máy chuyển sang khách khác → sổ go_may cho chủ cũ + dang_ky_may cho chủ mới',
      r.status === 200 && (await so(E.id)).length === truocE + 1 && (await so(E.id)).at(-1).nguon === 'go_may' && (await so(F.id)).at(-1)?.nguon === 'dang_ky_may');
    const G = await khachMoi('Khách G 11 máy');
    for (let i = 0; i < 11; i++) await goi('POST', '/kh/thiet-bi', { loai: 'apns', token: hex(64), cho_phep: { don_hang: true, uu_dai: true } }, G.tk);
    const sG = await so(G.id);
    k('G14f máy thứ 11 → máy cũ nhất bị gỡ, sổ có go_may', sG.filter((x) => x.nguon === 'dang_ky_may').length === 11 && sG.filter((x) => x.nguon === 'go_may').length === 1, sG.map((x) => x.nguon).join(','));
    await db.run('DELETE FROM tb_thiet_bi WHERE khach_id IN (?, ?, ?)', [E.id, F.id, G.id]);
  });

  // ═══ B3 · kiểm tin ═════════════════════════════════════════════════════════
  muc('[B3] tin: giới hạn chữ, mo, loại, het_han, cảnh báo');
  await ca('G3', async () => {
    const tl = async (b) => (await tao(b)).loi?.[0] || 200;
    k('G3a tiêu đề 40 ký tự → được; 41 → 400', (await tl({ tieu_de: 'a'.repeat(40) })) === 200 && (await tl({ tieu_de: 'a'.repeat(41) })) === 400);
    k('G3b nội dung 120 → được; 121 → 400; chữ Việt tổ hợp đếm đúng', (await tl({ noi_dung: 'ệ'.repeat(120) })) === 200 && (await tl({ noi_dung: 'b'.repeat(121) })) === 400);
    k('G3c xuống dòng / ký tự điều khiển / rỗng → 400', (await tl({ tieu_de: 'a\nb' })) === 400 && (await tl({ noi_dung: 'a\u0007' })) === 400 && (await tl({ tieu_de: '  ' })) === 400);
    const moSai = ['facebook', 'mon:khong_co', 'ct:ct_khong_co', 'don:APP123', 'mon:', 'mon:tea_9301;x', 'ma:GIAM10'];
    const kqMo = []; for (const m of moSai) kqMo.push(await tl({ mo: m }));
    k('G3d mo lạ / món không có / chương trình không chạy / don: / ma: (chưa bật) → 400', kqMo.every((x) => x === 400), kqMo.join(','));
    const moDung = ['trang_chu', 'menu', 'vi', 'uu_dai', 'gio_vang', 'mon:tea_9301', 'ct:ct_km1'];
    const kqDung = []; for (const m of moDung) kqDung.push(await tl({ mo: m }));
    k('G3d′ mo hợp lệ (7 dạng) → được', kqDung.every((x) => x === 200), kqDung.join(','));
    await db.run(`INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id, la_topping, gia_ban_rieng) VALUES
      ('KM_TOP', 'Topping thử', 'tea', 5000, 1, 'tea', 9302, 1, NULL), ('KM_TOP2', 'Topping bán riêng', 'tea', 5000, 1, 'tea', 9303, 1, 8000),
      ('KM_KGIA', 'Món chưa giá', 'tea', 0, 1, 'tea', 9304, 0, NULL)`);
    const kqApp = []; for (const m of ['mon:tea_9302', 'mon:tea_9304', 'mon:tea_9303']) kqApp.push(await tl({ mo: m }));
    k('G3f món App KHÔNG thấy (topping không bán riêng, món chưa giá) → 400; topping CÓ giá bán riêng (App thấy như một món) → được — cùng vị từ với /api/kh/menu',
      kqApp.join(',') === '400,400,200', kqApp.join(','));
    // THONG-BAO-KM-2 (bước 4, phiếu duyệt): bước 085 BẬT loại ma_san_sale → loại tắt thử bằng một loại khác (su_kien tắt tạm)
    await db.run("UPDATE tb_km_loai SET bat = 0 WHERE ma = 'su_kien'");
    const kq3e = [await tl({ loai: 'khong_co' }), await tl({ loai: 'su_kien' }), await tl({ loai: 'ma_san_sale' })];
    await db.run("UPDATE tb_km_loai SET bat = 1 WHERE ma = 'su_kien'");
    k('G3e loại không có / loại đang tắt (su_kien) → 400; loại Mã săn sale đã bật (bước 085) → được', kq3e.join(',') === '400,400,200', kq3e.join(','));
    await db.run("INSERT INTO tb_km_loai (ma, ten, bieu_tuong, tieu_de_mau, noi_dung_mau, mo_mac_dinh, gui_cho_mac_dinh, nhom, thu_tu, bat) VALUES ('khai_truong', 'Khai trương', '🎉', 'Khai trương', 'Mời bạn ghé', 'trang_chu', 'tat_ca', 'tin_quan', 99, 1)");
    const kt = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu);
    const r3f = await tao({ loai: 'khai_truong' });
    k('G3f thêm một loại tin bằng CSDL → /khoi-tao có, tạo tin được, nhom lấy từ loại (tin_quan)',
      kt.j.loai?.some((x) => x.ma === 'khai_truong') && r3f.tin && (await tin(r3f.tin.id)).nhom === 'tin_quan', moTa(kt));
    const r3j = await tao({ mo: 'ct:ct_km1' });
    const r3j2 = await tao({ mo: 'menu' });
    k('G3j het_han mặc định: ct: → ngày kết thúc chương trình 23:59:59; nơi khác → null',
      (await tin(r3j.tin.id)).het_han === '2099-01-31T23:59:59' && (await tin(r3j2.tin.id)).het_han === null);
    k('G3j′ het_han tự đặt trong quá khứ → 400; sai dạng → 400', (await tl({ het_han: L('08:00') })) === 400 && (await tl({ het_han: 'mai' })) === 400);
    const cb = (s) => tinh.canhBaoChu(s).length > 0;
    k('G3i cảnh báo: SĐT / "số dư" / "mật khẩu" / "OTP" → có; chữ thường → không',
      cb('Gọi 0912345678') && cb('Số dư 500.000đ') && cb('Nhập mật khẩu') && cb('Mã OTP của bạn') && !cb('Trà sen mới, giảm 20%'));
    const r3i = await tao({ noi_dung: 'Gọi 0912345678 nhé' });
    k('G3i′ chữ có cảnh báo vẫn tạo được (chỉ cảnh báo) và trả canh_bao', !!r3i.tin && r3i.canh_bao?.length > 0);
    const kb = await tao({ gui_cho: 'hang:999999' }), kb2 = await tao({ gui_cho: 'lau_chua_ghe:0' }), kb3 = await tao({ gui_cho: 'ai_do' });
    k('G4g nhóm sai (hạng không có, số ngày 0, tên lạ) → 400', kb.loi?.[0] === 400 && kb2.loi?.[0] === 400 && kb3.loi?.[0] === 400);
    await xoaTin();
  });

  // ═══ B4–B6 · gửi, nhóm, trần, giờ yên lặng, hẹn giờ ═════════════════════════
  muc('[B4–B6] nhịp gửi: nhóm, trần, giờ yên lặng, đua, lỡ giờ');
  await ca('G4', async () => {
    const t = await tao({ hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:00:30'));
    const ds = await nhanTin(t.tin.id);
    const cua = (kh) => ds.find((x) => x.khach_id === kh.id)?.trang_thai;
    k('G4a tat_ca: A, B đẩy (da); C (tắt ưu đãi), D (không máy) chỉ vào hộp; khách XOA- không có dòng',
      cua(A) === 'da' && cua(B) === 'da' && cua(Cc) === 'hop' && cua(D) === 'hop' && cua(X) === undefined, ds.map((x) => `${x.khach_id}:${x.trang_thai}`).join(' '));
    k('G1a máy A (APNs) và B (Web Push) mỗi máy đúng 1 tin; máy C, máy XOA- 0 tin', soNhan(mA) === 1 && soNhan(mB) === 1 && soNhan(mC) === 0 && soNhan(mX) === 0,
      `${soNhan(mA)} ${soNhan(mB)} ${soNhan(mC)} ${soNhan(mX)}`);
    const tA = nhanCua(mA).at(-1), tB = nhanCua(mB).at(-1);
    k('G3g APNs: aps BẰNG { alert{title,body}, sound } (không badge / content-available); loai, id, nhom, mo NGOÀI aps',
      JSON.stringify(Object.keys(tA.aps).sort()) === '["alert","sound"]' && tA.loai === 'khuyen_mai' && tA.id === String(t.tin.id) && tA.nhom === 'uu_dai' && tA.mo === 'menu', JSON.stringify(tA));
    k('G3g Web Push: thân BẰNG { tieu_de, noi_dung, loai, id, nhom, mo }', JSON.stringify(Object.keys(tB).sort()) === JSON.stringify(['id', 'loai', 'mo', 'nhom', 'noi_dung', 'tieu_de']), JSON.stringify(tB));
    k('G3h hai khách nhận chữ GIỐNG HỆT nhau', tA.aps.alert.title === tB.tieu_de && tA.aps.alert.body === tB.noi_dung);
    const gt = await tin(t.tin.id);
    k('G6 tin xong: trang_thai xong, có bat_dau_luc / xong_luc', gt.trang_thai === 'xong' && gt.bat_dau_luc === L('10:00:30') && !!gt.xong_luc, JSON.stringify(gt));
    const g = await db.query('SELECT g.nen_tang, g.ket_qua, n.khach_id FROM tb_km_gui g JOIN tb_km_nhan n ON n.id = g.nhan_id WHERE g.tin_id = ? ORDER BY g.id', [t.tin.id]);
    const ntCua = (kh) => g.filter((x) => Number(x.khach_id) === kh.id).map((x) => x.nen_tang).join(',');
    // A báo ios · B báo android · H (APNs, App chưa báo) → ios · O (Web Push, chưa báo) → web
    k('G8j tb_km_gui: một dòng / máy được đẩy, nen_tang tách ios / android / iPhone cũ chưa báo = ios / trình duyệt chưa báo = web',
      g.length >= 4 && g.every((x) => x.ket_qua === 'ok') && ntCua(A) === 'ios' && ntCua(B) === 'android' && ntCua(H) === 'ios' && ntCua(O) === 'web',
      `A ${ntCua(A)} · B ${ntCua(B)} · H ${ntCua(H)} · O ${ntCua(O)}`);
    await xoaTin();
    const h0 = soNhan(mH);
    const th = await tao({ gui_cho: `hang:${vang.id}`, hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:01'));
    const dh = await nhanTin(th.tin.id);
    k('G4b nhóm hạng Vàng: chỉ khách H', dh.length === 1 && dh[0].khach_id === H.id && soNhan(mH) === h0 + 1, JSON.stringify(dh));
    const tl = await tao({ gui_cho: 'lau_chua_ghe:30', hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:02'));
    const dl = await nhanTin(tl.tin.id);
    k('G4c lâu chưa ghé 30 ngày: O (đơn 51 ngày trước) có; N (5 ngày) và khách chưa từng mua không có', dl.length === 1 && dl[0].khach_id === O.id, JSON.stringify(dl));
    const tl2 = await tao({ gui_cho: 'lau_chua_ghe:52', hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:03'));
    k('G4c′ ngưỡng 52 ngày: O (51 ngày) KHÔNG có', (await nhanTin(tl2.tin.id)).length === 0);
    const dem = await goi('GET', '/pos/thong-bao/dem?gui_cho=tat_ca', undefined, tkChu);
    const tc = await tao({ hen_luc: L('11:00') });
    await gui.chayNhip(gioCo('11:00'));
    const dtc = await nhanTin(tc.tin.id);
    k('G4h số khách /dem = số dòng thật được lập; so_day = số dòng được đẩy (cùng hàm)', dem.status === 200 && dem.j.so_khach === dtc.length
      && dem.j.so_day === dtc.filter((x) => x.trang_thai !== 'hop').length, `${moTa(dem)} ${dem.j.so_khach}/${dtc.length} · ${dem.j.so_day}`);
    await xoaTin();
  });

  await ca('G5', async () => {
    const truoc = soNhan(mA);
    const a = await tao({ hen_luc: L('10:00') }), b = await tao({ hen_luc: L('11:00') }), c = await tao({ hen_luc: L('12:00') });
    await gui.chayNhip(gioCo('10:00')); await gui.chayNhip(gioCo('11:00')); await gui.chayNhip(gioCo('12:00'));
    const tt = async (x) => (await nhanTin(x.tin.id)).find((r) => r.khach_id === A.id)?.trang_thai;
    k('G5a trần mặc định 2: tin 1, 2 đẩy; tin 3 chỉ vào hộp', (await tt(a)) === 'da' && (await tt(b)) === 'da' && (await tt(c)) === 'hop' && soNhan(mA) === truoc + 2,
      `${await tt(a)} ${await tt(b)} ${await tt(c)}`);
    // trần xếp NGAY lúc lập danh sách (cùng hàm với /dem): tin dừng vì giờ yên lặng ngay sau khi lập → khách đã đủ trần là 'hop' (vào hộp tin qua đêm), không 'cho'
    const d5 = await tao({ hen_luc: L('20:59') });
    let lan5 = 0;
    await gui.chayNhip(() => (lan5++ < 1 ? L('20:59:30') : L('21:00:10')));
    const n5 = await nhanTin(d5.tin.id);
    const gui5 = Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_gui WHERE tin_id = ?', [d5.tin.id])).n);
    k('G5k trần xếp ngay lúc lập danh sách: tin dừng vì giờ yên lặng TRƯỚC lượt đẩy đầu (chưa máy nào được đẩy) → A (có máy, đã nhận 2 tin hôm nay) đã là hop',
      !!d5.tin && (await tt(d5)) === 'hop' && gui5 === 0 && !n5.some((x) => x.trang_thai === 'dang' || x.trang_thai === 'da'),
      `gửi ${gui5} · ${n5.map((x) => `${x.khach_id}:${x.trang_thai}`).join(',')}`);
    await db.run('DELETE FROM tb_km_nhan WHERE tin_id = ?', [d5.tin.id]);
    await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE id = ?", [d5.tin.id]);
    const d = await tao({ hen_luc: L('09:00', '2030-01-11') }, L('09:00'));
    await gui.chayNhip(gioCo('09:00', '2030-01-11'));
    k('G5b sang ngày VN mới → đẩy lại được', (await tt(d)) === 'da');
    await caiDat('tbkm_toi_da_ngay', '3');
    const e3 = await tao({ hen_luc: L('13:00') }), e4 = await tao({ hen_luc: L('14:00') });
    await gui.chayNhip(gioCo('13:00')); await gui.chayNhip(gioCo('14:00'));
    k('G5g cài tbkm_toi_da_ngay = 3: tin thứ 3 trong ngày được đẩy, thứ 4 vào hộp', (await tt(e3)) === 'da' && (await tt(e4)) === 'hop', `${await tt(e3)} ${await tt(e4)}`);
    await caiDat('tbkm_toi_da_ngay', null);
    await xoaTin();
    const q1 = await tao({ loai: 'tin_quan', hen_luc: L('10:00') }), q2 = await tao({ loai: 'tin_quan', hen_luc: L('11:00') }), q3 = await tao({ hen_luc: L('12:00') });
    await gui.chayNhip(gioCo('10:00')); await gui.chayNhip(gioCo('11:00')); await gui.chayNhip(gioCo('12:00'));
    k('G5h (Q6) hai tin quán chiếm trần 2 → tin ưu đãi thứ 3 chỉ vào hộp', (await tin(q1.tin.id)).nhom === 'tin_quan' && (await tt(q2)) === 'da' && (await tt(q3)) === 'hop', `${await tt(q2)} ${await tt(q3)}`);
    const dm = await duLieu.demNhom(db, 'tat_ca', L('12:30'));
    const soCoMay = (await nhanTin(q3.tin.id)).filter((x) => x.trang_thai === 'hop').length;
    k('G5i /dem báo trước so_du_tran (khách có máy ưu đãi nhưng hôm nay đã đủ trần) > 0', dm.so_du_tran > 0 && dm.so_day + dm.so_du_tran <= dm.so_khach && soCoMay >= dm.so_du_tran, JSON.stringify(dm));
    await xoaTin();
    for (const v of ['9', '0', 'abc']) {
      await caiDat('tbkm_toi_da_ngay', v);
      k(`G5j tbkm_toi_da_ngay lạ trong kho ('${v}') → dùng mặc định 2`, (await duLieu.docCaiDatKm(db)).toi_da_ngay === 2);
    }
    await caiDat('tbkm_toi_da_ngay', null);
    await caiDat('tbkm_gio_yen_tu', '25:00');
    k("G5j′ tbkm_gio_yen_tu lạ ('25:00') → dùng mặc định 21:00", (await duLieu.docCaiDatKm(db)).gio_yen_tu === '21:00');
    await caiDat('tbkm_gio_yen_tu', null);
    const cd = { gio_yen_tu: '21:00', gio_yen_den: '08:00', bo_gio_yen: false };
    const yen = (hm) => tinh.trongGioYen(L(hm), cd);
    k('Tg giờ yên lặng 21:00–08:00: 20:59 không · 21:00 có · 07:59 có · 08:00 không', !yen('20:59') && yen('21:00') && yen('07:59') && !yen('08:00'));
    k('Tg′ hết giờ yên lặng: 21:30 → 08:00 hôm sau; 06:00 → 08:00 cùng ngày', tinh.hetGioYen(L('21:30'), cd) === L('08:00', '2030-01-11') && tinh.hetGioYen(L('06:00'), cd) === L('08:00'));
    const cd2 = { gio_yen_tu: '22:00', gio_yen_den: '07:00', bo_gio_yen: false };
    k('G5g′ giờ yên lặng 22:00–07:00: 21:30 gửi được, 06:59 thì không', !tinh.trongGioYen(L('21:30'), cd2) && tinh.trongGioYen(L('06:59'), cd2));
    k('G5g″ bo_gio_yen → không giờ nào yên lặng', !tinh.trongGioYen(L('23:00'), { ...cd, bo_gio_yen: true }));
    const h = await tao({ hen_luc: L('22:00') });
    k('G5d hẹn 22:00 → lưu 08:00 hôm sau', h.tin && (await tin(h.tin.id)).hen_luc === L('08:00', '2030-01-11'), JSON.stringify(h.tin));
    const nay = await tao({}, L('21:30'));
    k('G5c gửi ngay lúc 21:30 → 409 GIO_YEN_LANG, gợi ý 08:00 hôm sau', nay.loi?.[0] === 409 && nay.loi?.[1] === 'GIO_YEN_LANG' && nay.goi_y === L('08:00', '2030-01-11'), JSON.stringify(nay));
    await caiDat('tbkm_bo_gio_yen', '1');
    const nay2 = await tao({}, L('22:30'));
    k('G5g bo_gio_yen = 1 → gửi ngay 22:30 được', !!nay2.tin, JSON.stringify(nay2.loi));
    await caiDat('tbkm_bo_gio_yen', null);
    await xoaTin();
    // tin hẹn tới giờ lúc máy chủ thức dậy trong giờ yên lặng → dời
    const w = await tao({ hen_luc: L('20:55') });
    await gui.chayNhip(gioCo('21:10'));
    const w1 = await tin(w.tin.id);
    k('G5f nhịp thức dậy 21:10, tin hẹn 20:55 → chưa gửi, hen_luc dời 08:00 hôm sau', w1.trang_thai === 'hen' && w1.hen_luc === L('08:00', '2030-01-11') && (await nhanTin(w.tin.id)).length === 0, JSON.stringify(w1));
    await xoaTin();
  });

  await ca('G6', async () => {
    const t = await tao({ hen_luc: L('10:00') });
    const a0 = soNhan(mA), b0 = soNhan(mB);
    await Promise.all([gui.chayNhip(gioCo('10:00')), gui.chayNhip(gioCo('10:00')), gui.chayNhip(gioCo('10:00'))]);
    k('G6a ba nhịp chạy đua cùng một tin → mỗi máy đúng 1 tin', soNhan(mA) === a0 + 1 && soNhan(mB) === b0 + 1, `${soNhan(mA) - a0} ${soNhan(mB) - b0}`);
    await xoaTin();
    const tre = await tao({ hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:00', '2030-01-13'));
    k('G6b (Q3) máy chủ ngủ 3 ngày → vẫn gửi bù', (await tin(tre.tin.id)).trang_thai === 'xong' && (await nhanTin(tre.tin.id)).some((x) => x.trang_thai === 'da'));
    await xoaTin();
    const hh = await tao({ hen_luc: L('10:00'), het_han: L('12:00') });
    await gui.chayNhip(gioCo('12:30'));
    const hh1 = await tin(hh.tin.id);
    k('G6b′ tin có het_han đã qua lúc thức dậy → lo_gio / uu_dai_het, không ai nhận, không vào hộp',
      hh1.trang_thai === 'lo_gio' && hh1.ly_do === 'uu_dai_het' && (await nhanTin(hh.tin.id)).length === 0, JSON.stringify(hh1));
    await xoaTin();
    // dừng giữa chừng khi tới giờ yên lặng: đồng hồ giả nhảy qua 21:00 sau khách đầu tiên
    const yq = await tao({ hen_luc: L('20:59') });
    let lan = 0;
    await gui.chayNhip(() => (lan++ < 2 ? L('20:59:30') : L('21:00:10')));
    const dy = await nhanTin(yq.tin.id);
    k('G6c đang gửi thì tới 21:00 → DỪNG, dòng còn lại vẫn cho (chờ hết giờ yên lặng); tin còn dang_gui', dy.some((x) => x.trang_thai === 'cho') && dy.some((x) => x.trang_thai === 'da')
      && (await tin(yq.tin.id)).trang_thai === 'dang_gui', dy.map((x) => x.trang_thai).join(','));
    await gui.chayNhip(gioCo('23:00'));
    k('G6c′ nhịp 23:00 (vẫn yên lặng, nhịp cũ) → không gửi thêm', (await nhanTin(yq.tin.id)).filter((x) => x.trang_thai === 'cho').length === dy.filter((x) => x.trang_thai === 'cho').length);
    await gui.chayNhip(gioCo('08:05', '2030-01-11'));
    const dy2 = await nhanTin(yq.tin.id);
    k('G6c″ 08:05 hôm sau → gửi nốt, tin xong', !dy2.some((x) => x.trang_thai === 'cho') && (await tin(yq.tin.id)).trang_thai === 'xong', dy2.map((x) => x.trang_thai).join(','));
    await xoaTin();
    const yh = await tao({ hen_luc: L('20:59'), het_han: L('23:00') });
    lan = 0;
    await gui.chayNhip(() => (lan++ < 2 ? L('20:59:30') : L('21:00:10')));
    await gui.chayNhip(gioCo('08:05', '2030-01-11'));
    const dh = await nhanTin(yh.tin.id);
    k('G6c‴ dừng vì giờ yên lặng mà sáng ra ưu đãi đã hết → dòng còn lại lo_gio, tin xong', dh.some((x) => x.trang_thai === 'lo_gio') && !dh.some((x) => x.trang_thai === 'cho')
      && (await tin(yh.tin.id)).trang_thai === 'xong', dh.map((x) => x.trang_thai).join(','));
    await xoaTin();
    // hai vòng gửi CÙNG một tin chạy song song (vòng cũ còn sống lúc nhịp giành lại — gửi chậm quá NHIP_CU_GIAY): mỗi dòng 'cho' chỉ một vòng giành được
    const sx = await tao({ hen_luc: L('20:59') });
    lan = 0;
    await gui.chayNhip(() => (lan++ < 2 ? L('20:59:30') : L('21:00:10')));
    const conCho = (await nhanTin(sx.tin.id)).filter((x) => x.trang_thai === 'cho').length;
    await Promise.all([gui.guiTin(sx.tin.id, gioCo('08:05', '2030-01-11')), gui.guiTin(sx.tin.id, gioCo('08:05', '2030-01-11'))]);
    const lap = await db.query('SELECT nhan_id, COUNT(*) AS n FROM tb_km_gui WHERE tin_id = ? GROUP BY nhan_id HAVING COUNT(*) > 1', [sx.tin.id]);
    k('G6l hai vòng gửi cùng một tin song song → không khách nào bị đẩy hai lần; dòng cho còn lại đều gửi xong', conCho >= 2 && lap.length === 0
      && !(await nhanTin(sx.tin.id)).some((x) => x.trang_thai === 'cho'), `còn cho ${conCho} · lặp ${JSON.stringify(lap)}`);
    await xoaTin();
    // MỘT tin gửi nốt ném lỗi (kho lỗi giữa chừng) → các tin gửi nốt SAU nó trong cùng nhịp vẫn gửi (mỗi tin một try, như bước bắt đầu)
    const e1 = await tao({ hen_luc: L('10:00') }), e2 = await tao({ hen_luc: L('10:00'), tieu_de: 'Tin hai' });
    for (const [e, kh] of [[e1, A], [e2, B]]) {
      await db.run("UPDATE tb_km_tin SET trang_thai = 'dang_gui', nhip_luc = ?, bat_dau_luc = ? WHERE id = ?", [L('10:00:00'), L('10:00:00'), e.tin.id]);
      await db.run("INSERT INTO tb_km_nhan (tin_id, khach_id, luc, trang_thai) VALUES (?, ?, ?, 'cho')", [e.tin.id, kh.id, L('10:00')]);
    }
    const nkM = require(path.join(MAY_CHU, 'thong_bao', 'nhomKhach.js')), gocDaDay = nkM.daDay;
    nkM.daDay = async (c, kid, ...r) => { if (Number(kid) === Number(A.id)) throw new Error('kho lỗi giả'); return gocDaDay(c, kid, ...r); };
    try { await gui.chayNhip(gioCo('10:05')); } finally { nkM.daDay = gocDaDay; }
    const m2 = await nhanTin(e2.tin.id);
    k('G6m MỘT tin gửi nốt ném lỗi → tin gửi nốt sau nó trong cùng nhịp vẫn gửi xong (mỗi tin một try)', m2.length === 1 && m2[0].trang_thai === 'da'
      && (await tin(e2.tin.id)).trang_thai === 'xong', `${m2.map((x) => x.trang_thai).join(',')} · ${(await tin(e2.tin.id)).trang_thai}`);
    await xoaTin();
    // làn đang chạy (nhịp mới) không bị giành; nhịp cũ 3 phút → giành và gửi nốt
    const r1 = await tao({ hen_luc: L('10:00') });
    await db.run("UPDATE tb_km_tin SET trang_thai = 'dang_gui', nhip_luc = ?, bat_dau_luc = ? WHERE id = ?", [L('10:00:00'), L('10:00:00'), r1.tin.id]);
    await db.run("INSERT INTO tb_km_nhan (tin_id, khach_id, luc, trang_thai) VALUES (?, ?, ?, 'cho'), (?, ?, ?, 'dang')", [r1.tin.id, A.id, L('10:00'), r1.tin.id, B.id, L('10:00')]);
    const a1 = soNhan(mA), b1 = soNhan(mB);
    await gui.chayNhip(gioCo('10:01'));
    k('G6d nhịp_luc mới (1 phút) → không giành, không gửi', soNhan(mA) === a1 && (await tin(r1.tin.id)).trang_thai === 'dang_gui');
    await gui.chayNhip(gioCo('10:03:30'));
    k('G6d′ nhịp_luc cũ 3 phút → giành, gửi nốt dòng cho; dòng dang (kẹt) KHÔNG gửi lại', soNhan(mA) === a1 + 1 && soNhan(mB) === b1);
    k('G6e dòng kẹt dang + hết cho → tin xong', (await tin(r1.tin.id)).trang_thai === 'xong');
    await xoaTin();
    const hu = await tao({ hen_luc: L('10:00') });
    const kqHuy = await duLieu.huyTin(db, hu.tin.id, AI, L('09:30'));
    await gui.chayNhip(gioCo('10:00'));
    k('G6f huỷ trước giờ → huy, không ai nhận', !kqHuy.loi && (await tin(hu.tin.id)).trang_thai === 'huy' && (await nhanTin(hu.tin.id)).length === 0);
    const hu2 = await tao({ hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:00'));
    const kqHuy2 = await duLieu.huyTin(db, hu2.tin.id, AI, L('10:05'));
    k('G6f′ huỷ tin đã bắt đầu gửi → 409', kqHuy2.loi?.[0] === 409, JSON.stringify(kqHuy2));
    k('G6g hẹn vào quá khứ (> 1 phút) → 400', (await tao({ hen_luc: L('08:00') })).loi?.[0] === 400);
    await caiDat('tb_bat', '0');
    const tt = await tao({ hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:00'));
    const tt1 = await tin(tt.tin.id);
    k('G6i (Q5) công tắc quán tắt lúc tới giờ → lo_gio / cong_tac_tat, không ai nhận', tt1.trang_thai === 'lo_gio' && tt1.ly_do === 'cong_tac_tat' && (await nhanTin(tt.tin.id)).length === 0);
    await caiDat('tb_bat', '1');
    await db.run("UPDATE pos_products SET is_active = 0 WHERE code = 'KM_MON'");
    const mm = await tao({ hen_luc: L('10:00'), mo: 'menu' });
    await db.run("UPDATE tb_km_tin SET mo = 'mon:tea_9301' WHERE id = ?", [mm.tin.id]);
    await gui.chayNhip(gioCo('10:00'));
    const mm1 = await tin(mm.tin.id);
    k('G3k món ngừng bán sau khi hẹn → lúc tới giờ lo_gio / cho_mo_khong_con, không ai nhận', mm1.trang_thai === 'lo_gio' && mm1.ly_do === 'cho_mo_khong_con' && (await nhanTin(mm.tin.id)).length === 0, JSON.stringify(mm1));
    await db.run("UPDATE pos_products SET is_active = 1 WHERE code = 'KM_MON'");
    await xoaTin();
  });

  await ca('G1', async () => {
    // Tin đơn đi cùng guiMay, giữ nguyên thân; APNs 410 → gỡ máy + sổ go_may
    const thongBao = require(path.join(MAY_CHU, 'utils', 'thongBao.js'));
    const oid = Number((await db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_at) VALUES ('HD-KM1-0042', ?, 'A', 30000, 'transfer', 'completed', ?)", [A.sdt, getNow()])).lastInsertRowid);
    const pid = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, con_lai, cach, trang_thai, het_han, order_id, luc_chot, nguoi_tao, tao_luc)
      VALUES ('{}', 30000, ?, 30000, 'payos', 'da_thu', ?, ?, ?, 'app_kh', ?)`, [A.sdt, getNow(), oid, getNow(), getNow()])).lastInsertRowid);
    const did = Number((await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tien_trinh_quay, tao_luc) VALUES ('APPKM0001', ?, 'k1', 'b', '{}', ?, 'xong', ?)`,
      [A.sdt, pid, getNow()])).lastInsertRowid);
    // tin đơn dùng giờ thật: giờ yên lặng ưu đãi đặt QUANH giờ thật, trần 1, máy A tắt ưu đãi — tin đơn không được chịu luật nào của tin ưu đãi
    const gioNay = Number(getNow().slice(11, 13));
    const hh = (d) => `${String((gioNay + d + 24) % 24).padStart(2, '0')}:00`;
    await caiDat('tbkm_gio_yen_tu', hh(-1)); await caiDat('tbkm_gio_yen_den', hh(2)); await caiDat('tbkm_toi_da_ngay', '1');
    await db.run('UPDATE tb_thiet_bi SET uu_dai = 0 WHERE khach_id = ?', [A.id]);
    const nhan0 = Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_nhan')).n);
    const dangYen = tinh.trongGioYen(getNow(), await duLieu.docCaiDatKm(db));
    const a0 = nhanCua(mA).length;
    await thongBao.donXong(did);
    await cho(async () => nhanCua(mA).length > a0);
    const t = nhanCua(mA).at(-1);
    const nhan1 = Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_nhan')).n);
    await db.run('UPDATE tb_thiet_bi SET uu_dai = 1 WHERE khach_id = ?', [A.id]);
    for (const kk of ['tbkm_gio_yen_tu', 'tbkm_gio_yen_den', 'tbkm_toi_da_ngay']) await caiDat(kk, null);
    k('G1 tin đơn: thân cũ (loai don_san_sang, ma_don; aps alert + sound), đúng 1 tin', nhanCua(mA).length === a0 + 1 && t.loai === 'don_san_sang' && t.ma_don === 'APPKM0001'
      && JSON.stringify(Object.keys(t).sort()) === '["aps","loai","ma_don"]', JSON.stringify(t));
    k('G1′ tin đơn tới máy TẮT ưu đãi, đang giờ yên lặng ưu đãi, trần 1 → vẫn tới; không thêm dòng tb_km_nhan (không tính trần)',
      dangYen && nhanCua(mA).length === a0 + 1 && nhan1 === nhan0, `yên lặng ${dangYen} · tới ${nhanCua(mA).length - a0} · tb_km_nhan ${nhan0} → ${nhan1}`);
    // hộp tin có tin đơn của A
    const hop = await goi('GET', '/kh/thong-bao', undefined, A.tk);
    const td = (hop.j.data || []).find((x) => x.nhom === 'don_hang');
    k('G8e hộp tin có tin đơn: id dạng d…, chữ có số hoá đơn 0042, mo = don:APPKM0001', hop.status === 200 && td && /^d\d+$/.test(td.id) && td.noi_dung.includes('0042') && td.mo === 'don:APPKM0001', JSON.stringify(td));
    const hopB = await goi('GET', '/kh/thong-bao', undefined, B.tk);
    k('G8a khách B KHÔNG thấy tin đơn của A', hopB.status === 200 && !(hopB.j.data || []).some((x) => x.nhom === 'don_hang'));
    // APNs 410 khi gửi tin ưu đãi → gỡ máy + sổ go_may
    const Z = await khachMoi('Khách Z máy hỏng');
    const mZ = await themMay(Z.id);
    apnsKieu.set(mZ.token, 410);
    const t2 = await tao({ hen_luc: L('15:00') });
    await gui.chayNhip(gioCo('15:00'));
    const sZ = await db.query('SELECT * FROM tb_km_dong_y WHERE khach_id = ?', [Z.id]);
    const g = await db.queryOne('SELECT ket_qua FROM tb_km_gui WHERE tin_id = ? AND nhan_id IN (SELECT id FROM tb_km_nhan WHERE khach_id = ?)', [t2.tin.id, Z.id]);
    k('G14g APNs 410 → máy bị gỡ, tb_km_gui ket_qua go, sổ go_may', !(await db.queryOne('SELECT 1 AS c FROM tb_thiet_bi WHERE khach_id = ?', [Z.id])) && g?.ket_qua === 'go'
      && sZ.some((x) => x.nguon === 'go_may'), `${g?.ket_qua} · ${sZ.map((x) => x.nguon)}`);
    const W = await khachMoi('Khách W web hỏng');
    const mW = await themMay(W.id, { loai: 'webpush' });
    webKieu.set(mW.duong, 410);
    await tao({ hen_luc: L('16:00') });
    await gui.chayNhip(gioCo('16:00'));
    k('G14h Web Push 410 → máy bị gỡ, sổ go_may', !(await db.queryOne('SELECT 1 AS c FROM tb_thiet_bi WHERE khach_id = ?', [W.id]))
      && (await db.query('SELECT nguon FROM tb_km_dong_y WHERE khach_id = ?', [W.id])).some((x) => x.nguon === 'go_may'));
    await db.run('DELETE FROM pos_customers WHERE id IN (?, ?)', [Z.id, W.id]);
    await xoaTin();
  });

  // ═══ Hộp tin + chạm + cửa chung ═══════════════════════════════════════════
  muc('[hộp tin] GET /thong-bao · GET /thong-bao/chung · POST /thong-bao/:id/cham');
  await ca('G8', async () => {
    const tc = await tao({ hen_luc: L('10:00'), tieu_de: 'Tin tất cả' });
    const th = await tao({ hen_luc: L('10:00'), tieu_de: 'Tin hạng', gui_cho: `hang:${vang.id}` });
    const thu = await tao({ hen_luc: L('10:00', '2030-02-01'), tieu_de: 'Tin chưa tới giờ' });
    const thh = await tao({ hen_luc: L('10:00'), tieu_de: 'Tin hết hạn', het_han: L('10:30') });
    const thy = await tao({ hen_luc: L('10:00', '2030-02-01'), tieu_de: 'Tin huỷ' });
    await duLieu.huyTin(db, thy.tin.id, AI, L('09:00'));
    await gui.chayNhip(gioCo('10:00'));
    await db.run("UPDATE tb_km_tin SET het_han = '2020-01-01T00:00:00' WHERE id = ?", [thh.tin.id]);   // đã gửi, sau đó hết hạn
    const hA = await goi('GET', '/kh/thong-bao', undefined, A.tk), hH = await goi('GET', '/kh/thong-bao', undefined, H.tk);
    const tdA = (hA.j.data || []).map((x) => x.tieu_de), tdH = (hH.j.data || []).map((x) => x.tieu_de);
    k('G8a A thấy "Tin tất cả", KHÔNG thấy "Tin hạng"; H thấy cả hai', tdA.includes('Tin tất cả') && !tdA.includes('Tin hạng') && tdH.includes('Tin hạng') && tdH.includes('Tin tất cả'), tdA.join('|'));
    k('G8c tin huỷ / tin chưa tới giờ không có trong hộp', !tdA.includes('Tin huỷ') && !tdA.includes('Tin chưa tới giờ'));
    const p = (hA.j.data || []).find((x) => x.tieu_de === 'Tin tất cả');
    k('G8b phần tử hộp tin BẰNG { id, nhom, tieu_de, noi_dung, luc, het_han, mo }', p && JSON.stringify(Object.keys(p).sort()) === JSON.stringify(['het_han', 'id', 'luc', 'mo', 'nhom', 'noi_dung', 'tieu_de']), JSON.stringify(p));
    k('G8b′ C (tắt ưu đãi) và D (không máy) VẪN thấy tin trong hộp', ((await goi('GET', '/kh/thong-bao', undefined, Cc.tk)).j.data || []).some((x) => x.tieu_de === 'Tin tất cả')
      && ((await goi('GET', '/kh/thong-bao', undefined, D.tk)).j.data || []).some((x) => x.tieu_de === 'Tin tất cả'));
    k('G8f GET /thong-bao không token → 401', (await goi('GET', '/kh/thong-bao')).status === 401);
    const ch = await goi('GET', '/kh/thong-bao/chung');
    const tdc = (ch.j.data || []).map((x) => x.tieu_de);
    k('G12a cửa chung KHÔNG token → 200, có "Tin tất cả"', ch.status === 200 && tdc.includes('Tin tất cả'), moTa(ch));
    k('G12b cửa chung KHÔNG có tin nhóm hạng', !tdc.includes('Tin hạng'));
    k('G12c cửa chung không có tin hết hạn / huỷ / chưa tới giờ', !tdc.includes('Tin hết hạn') && !tdc.includes('Tin huỷ') && !tdc.includes('Tin chưa tới giờ'), tdc.join('|'));
    const pc = (ch.j.data || [])[0];
    k('G12d phần tử cửa chung cùng dạng hộp tin', pc && JSON.stringify(Object.keys(pc).sort()) === JSON.stringify(['het_han', 'id', 'luc', 'mo', 'nhom', 'noi_dung', 'tieu_de']));
    const id = String(tc.tin.id);
    const c1 = await goi('POST', `/kh/thong-bao/${id}/cham`, { nen_tang: 'ios', tu: 'day' });
    const c2 = await goi('POST', `/kh/thong-bao/${id}/cham`, { nen_tang: 'web', tu: 'hop' });
    const mo = await db.query('SELECT * FROM tb_km_mo WHERE tin_id = ?', [tc.tin.id]);
    k('G8g chạm không token → 200, ghi tb_km_mo (2 dòng)', c1.status === 200 && c2.status === 200 && mo.length === 2, `${moTa(c1)} ${mo.length}`);
    k('G8g′ bộ cột tb_km_mo BẰNG { id, tin_id, nen_tang, tu, luc } — không khách, không máy',
      JSON.stringify((await db.query('PRAGMA table_info(tb_km_mo)')).map((c) => c.name)) === JSON.stringify(['id', 'tin_id', 'nen_tang', 'tu', 'luc']));
    const kq = [await goi('POST', '/kh/thong-bao/999999/cham', { nen_tang: 'ios' }), await goi('POST', `/kh/thong-bao/${thu.tin.id}/cham`, { nen_tang: 'ios' }),
      await goi('POST', '/kh/thong-bao/d1/cham', { nen_tang: 'ios' }), await goi('POST', `/kh/thong-bao/${thy.tin.id}/cham`, { nen_tang: 'ios' })];
    k('G8h chạm tin không có / chưa gửi / d… / đã huỷ → 404', kq.every((r) => r.status === 404), kq.map((r) => r.status).join(','));
    const kq2 = [await goi('POST', `/kh/thong-bao/${id}/cham`, { nen_tang: 'windows' }), await goi('POST', `/kh/thong-bao/${id}/cham`, { nen_tang: 'ios', tu: 'x' })];
    k('G8h′ nen_tang / tu lạ → 400', kq2.every((r) => r.status === 400), kq2.map((r) => r.status).join(','));
    const ds = await goi('GET', '/pos/thong-bao/tin', undefined, tkChu);
    const dg = (ds.j.da_gui || []).find((x) => x.id === tc.tin.id);
    k('G6k GET /tin: tin vừa gửi ở da_gui kèm so_may / so_ok / so_mo đếm từ tb_km_gui, tb_km_mo; tin hẹn tháng 2 ở sap_gui',
      ds.status === 200 && dg && dg.so_mo === 2 && dg.so_may >= 2 && dg.so_ok === dg.so_may && (ds.j.sap_gui || []).some((x) => x.id === thu.tin.id), moTa(ds) + JSON.stringify(dg));
    await db.run("UPDATE tb_km_tin SET bat_dau_luc = '2020-01-01T00:00:00' WHERE id = ?", [tc.tin.id]);
    k('G8m chạm tin cũ quá 30 ngày → 404', (await goi('POST', `/kh/thong-bao/${id}/cham`, { nen_tang: 'ios' })).status === 404);
    await caiDat('tb_bat', '0');
    const tat = [await goi('GET', '/kh/thong-bao', undefined, A.tk), await goi('GET', '/kh/thong-bao/chung'), await goi('POST', `/kh/thong-bao/${th.tin.id}/cham`, { nen_tang: 'ios' })];
    k('G8l/G12e công tắc quán tắt → hộp tin, cửa chung, chạm đều 404', tat.every((r) => r.status === 404), tat.map((r) => r.status).join(','));
    await caiDat('tb_bat', '1');
    // 30 ngày / tối đa 50 / mới trước
    await xoaTin();
    for (let i = 0; i < 55; i++) {
      const id2 = Number((await db.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, bat_dau_luc, tao_boi, tao_luc)
        VALUES ('mon_moi', 'uu_dai', ?, 'x', 'menu', 'tat_ca', ?, 'xong', ?, 'chu', ?)`, ['T' + i, getNow(), getNow(), getNow()])).lastInsertRowid);
      await db.run("INSERT INTO tb_km_nhan (tin_id, khach_id, luc, trang_thai) VALUES (?, ?, ?, 'da')", [id2, A.id, getNow()]);
    }
    await db.run("INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, bat_dau_luc, tao_boi, tao_luc) VALUES ('mon_moi', 'uu_dai', 'Tin 31 ngày', 'x', 'menu', 'tat_ca', '2000-01-01T00:00:00', 'xong', '2000-01-01T00:00:00', 'chu', '2000-01-01T00:00:00')");
    await db.run("INSERT INTO tb_km_nhan (tin_id, khach_id, luc, trang_thai) VALUES (last_insert_rowid(), ?, '2000-01-01T00:00:00', 'da')", [A.id]);
    const c50 = await goi('GET', '/kh/thong-bao/chung');
    k('G12g cửa chung tối đa 50, mới trước', (c50.j.data || []).length === 50 && c50.j.data[0]?.tieu_de === 'T54', `${(c50.j.data || []).length} ${c50.j.data?.[0]?.tieu_de}`);
    const h50 = await goi('GET', '/kh/thong-bao', undefined, A.tk);
    const d50 = (h50.j.data || []).filter((x) => x.nhom !== 'don_hang');
    k('G8b tối đa 50, mới trước, không tin quá 30 ngày', (h50.j.data || []).length === 50 && !d50.some((x) => x.tieu_de === 'Tin 31 ngày') && d50[0]?.tieu_de === 'T54', `${(h50.j.data || []).length} ${d50[0]?.tieu_de}`);
    await gui.chayNhip(() => getNow());
    k('G8k nhịp xoá dòng tb_km_nhan cũ hơn 30 ngày, giữ dòng mới', !(await db.queryOne("SELECT 1 AS c FROM tb_km_nhan WHERE luc = '2000-01-01T00:00:00'")) && (await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_nhan')).n >= 55);
    await xoaTin();
  });

  await ca('G8i', async () => {
    let r = { status: 0 };
    for (let i = 0; i < 400 && r.status !== 429; i++) r = await goi('GET', '/kh/thong-bao/chung', undefined, undefined, { 'cf-connecting-ip': '10.9.9.9' });
    k('G8i/G12f cửa chung chung trần lượt / IP với /menu → 429 QUA_NHIEU_LAN', r.status === 429 && r.j.code === 'QUA_NHIEU_LAN', moTa(r));
    // app thử không đặt trust proxy → req.ip luôn 127.0.0.1 (header IP bị bỏ qua): vòng trên đã tiêu hết lượt của IP thử
    const c429 = await goi('POST', '/kh/thong-bao/1/cham', { nen_tang: 'ios', tu: 'hop' });
    k('G8i′ cửa chạm (KHÔNG token, có ghi) chung trần lượt / IP với /menu: IP đã hết lượt → 429 QUA_NHIEU_LAN', c429.status === 429 && c429.j.code === 'QUA_NHIEU_LAN', moTa(c429));
  });

  // ═══ Gửi thử (Q1) ═════════════════════════════════════════════════════════
  muc('[Q1] gửi thử — chỉ chủ quán');
  await ca('G9', async () => {
    await caiDat('tbkm_bo_gio_yen', '1');   // cửa gửi thử dùng giờ thật → bỏ giờ yên lặng để ca tất định (ca giờ yên lặng riêng: G9e)
    const q0 = soNhan(mQ), a0 = soNhan(mA);
    const g1 = await goi('POST', '/pos/thong-bao/gui-thu', { loai: 'mon_moi', tieu_de: 'Thử', noi_dung: 'Tin thử', mo: 'menu' }, tkChu);
    await cho(async () => soNhan(mQ) > q0, 3000);
    k('G9a chủ quán gửi thử, thiếu sdt → máy của SĐT quán (lưu "0912 345 678") nhận; không ghi tb_km_nhan', g1.status === 200 && soNhan(mQ) === q0 + 1
      && !(await db.queryOne('SELECT 1 AS c FROM tb_km_nhan')), moTa(g1));
    const g2 = await goi('POST', '/pos/thong-bao/gui-thu', { loai: 'mon_moi', tieu_de: 'Thử', noi_dung: 'Tin thử', mo: 'menu', sdt: A.sdt.replace(/^0/, '+84') }, tkChu);
    await cho(async () => soNhan(mA) > a0, 3000);
    k('G9a′ chủ quán sửa sdt sang số khác (+84…) → máy số đó nhận', g2.status === 200 && soNhan(mA) === a0 + 1, moTa(g2));
    const g3 = await goi('POST', '/pos/thong-bao/gui-thu', { loai: 'mon_moi', tieu_de: 'Thử', noi_dung: 'Tin thử', mo: 'menu', sdt: D.sdt }, tkChu);
    k('G9b số không có máy ưu đãi → 409 CHUA_CO_MAY_THU', g3.status === 409 && g3.j.code === 'CHUA_CO_MAY_THU', moTa(g3));
    const gioNay = Number(getNow().slice(11, 13));
    const hh = (d) => `${String((gioNay + d + 24) % 24).padStart(2, '0')}:00`;
    await caiDat('tbkm_bo_gio_yen', '0'); await caiDat('tbkm_gio_yen_tu', hh(-1)); await caiDat('tbkm_gio_yen_den', hh(2));
    const q1 = soNhan(mQ);
    const g5 = await goi('POST', '/pos/thong-bao/gui-thu', { loai: 'mon_moi', tieu_de: 'Thử', noi_dung: 'Tin thử', mo: 'menu' }, tkChu);
    k('G9e gửi thử đang giờ yên lặng (đặt quanh giờ thật) → 409 GIO_YEN_LANG, không máy nào nhận', g5.status === 409 && g5.j.code === 'GIO_YEN_LANG' && soNhan(mQ) === q1, moTa(g5));
    await caiDat('tbkm_bo_gio_yen', '1'); await caiDat('tb_bat', '0');
    const g6 = await goi('POST', '/pos/thong-bao/gui-thu', { loai: 'mon_moi', tieu_de: 'Thử', noi_dung: 'Tin thử', mo: 'menu' }, tkChu);
    await new Promise((ok) => setTimeout(ok, 300));
    k('G9f công tắc quán TẮT → gửi thử 409 CONG_TAC_TAT, không máy nào nhận (khách lúc đó không gỡ được máy)', g6.status === 409 && g6.j.code === 'CONG_TAC_TAT' && soNhan(mQ) === q1, moTa(g6));
    await caiDat('tb_bat', '1');
    for (const kk of ['tbkm_bo_gio_yen', 'tbkm_gio_yen_tu', 'tbkm_gio_yen_den']) await caiDat(kk, null);
    await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'gui_thong_bao_khach', 1)");
    const g4 = await goi('POST', '/pos/thong-bao/gui-thu', { loai: 'mon_moi', tieu_de: 'Thử', noi_dung: 'Tin thử', mo: 'menu' }, tkQl);
    k('G9c quản lý CÓ quyền bảng mà gửi thử → 403 CHI_CHU_QUAN', g4.status === 403 && g4.j.code === 'CHI_CHU_QUAN', moTa(g4));
    const kt = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu);
    k('G9d /khoi-tao: sdt_quan chuẩn hoá 0912345678, la_chu_quan true; gioi_han { tieu_de 40, noi_dung 120 }; cài đặt mặc định 2 / 21:00 / 08:00',
      kt.j.sdt_quan === '0912345678' && kt.j.la_chu_quan === true && kt.j.gioi_han?.tieu_de === 40 && kt.j.gioi_han?.noi_dung === 120
      && kt.j.cai_dat?.toi_da_ngay === 2 && kt.j.cai_dat?.gio_yen_tu === '21:00' && kt.j.cai_dat?.gio_yen_den === '08:00' && kt.j.cai_dat?.bo_gio_yen === false, moTa(kt) + JSON.stringify(kt.j.cai_dat));
  });

  // ═══ Quyền (B8) ═══════════════════════════════════════════════════════════
  muc('[B8] quyền gui_thong_bao_khach');
  await ca('G10', async () => {
    const cua = [['GET', '/pos/thong-bao/khoi-tao'], ['GET', '/pos/thong-bao/nguoi-nhan'], ['GET', '/pos/thong-bao/dem?gui_cho=tat_ca'], ['GET', '/pos/thong-bao/tin'],
      ['POST', '/pos/thong-bao/tin', {}], ['POST', '/pos/thong-bao/tin/1/huy', {}], ['POST', '/pos/thong-bao/gui-thu', {}]];
    const nv = []; for (const [m, u, b] of cua) nv.push((await goi(m, u, b, tkNv)).status);
    k('G10a nhân viên → 403 trên MỌI cửa của bảng', nv.every((x) => x === 403), nv.join(','));
    await db.run("DELETE FROM pos_permissions WHERE role = 'manager' AND permission = 'gui_thong_bao_khach'");
    const ql = await goi('GET', '/pos/thong-bao/tin', undefined, tkQl);
    k('G10b quản lý mặc định (không dòng quyền) → 403', ql.status === 403, moTa(ql));
    await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'gui_thong_bao_khach', 1)");
    const ql2 = await goi('GET', '/pos/thong-bao/tin', undefined, tkQl);
    k('G10b′ bật ô cho quản lý → 200', ql2.status === 200, moTa(ql2));
    k('G10c chủ quán luôn 200', (await goi('GET', '/pos/thong-bao/nguoi-nhan', undefined, tkChu)).status === 200);
    k('G10d kho mới: không dòng quyền gui_thong_bao_khach nào được bật sẵn', !(await db.queryOne("SELECT 1 AS c FROM pos_permissions WHERE permission = 'gui_thong_bao_khach' AND role <> 'manager'")));
    const r = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Q', noi_dung: 'Từ quầy', mo: 'menu', gui_cho: 'tat_ca', hen_luc: '2099-01-01T10:00' }, tkQl);
    const t = r.j.tin && await tin(r.j.tin.id);
    k('G10e quản lý có quyền tạo tin hẹn qua cửa quầy → 200, tao_boi = tên đăng nhập', r.status === 200 && t?.tao_boi === 'tbkm_ql' && t?.hen_luc === '2099-01-01T10:00:00', moTa(r));
    const h = await goi('POST', `/pos/thong-bao/tin/${r.j.tin?.id}/huy`, {}, tkQl);
    k('G10f huỷ qua cửa quầy → 200, ghi huy_boi', h.status === 200 && (await tin(r.j.tin?.id))?.huy_boi === 'tbkm_ql', moTa(h));
    await xoaTin();
  });

  // ═══ Ô Người nhận (B8 bổ sung) ═══════════════════════════════════════════
  muc('[B8 bổ sung] ô Người nhận');
  await ca('G13', async () => {
    await themMay(A.id, { loai: 'webpush', nen_tang: 'web' });   // A có 2 máy
    const tat0 = (await goi('GET', '/pos/thong-bao/nguoi-nhan', undefined, tkChu)).j.tat_uu_dai_30;
    await db.run("INSERT INTO tb_km_dong_y (khach_id, loai, nen_tang, don_hang, uu_dai, luc, nguon) VALUES (?, 'apns', 'ios', 1, 0, ?, 'doi_cong_tac')", [Cc.id, getNow()]);
    await db.run("INSERT INTO tb_km_dong_y (khach_id, loai, nen_tang, don_hang, uu_dai, luc, nguon) VALUES (?, 'apns', 'ios', 1, 0, '2000-01-01T00:00:00', 'doi_cong_tac')", [D.id]);
    const r = await goi('GET', '/pos/thong-bao/nguoi-nhan', undefined, tkChu);
    const dem = await goi('GET', '/pos/thong-bao/dem?gui_cho=tat_ca', undefined, tkChu);
    const soKhachMay = Number((await db.queryOne("SELECT COUNT(DISTINCT m.khach_id) AS n FROM tb_thiet_bi m JOIN pos_customers c ON c.id = m.khach_id WHERE c.phone NOT LIKE 'XOA-%' AND m.uu_dai = 1")).n);
    k('G13a "bật Ưu đãi" đếm KHÁCH (A hai máy = 1), bỏ XOA-, BẰNG so_day của /dem?gui_cho=tat_ca', r.status === 200 && r.j.uu_dai === soKhachMay && r.j.uu_dai === dem.j.so_day,
      `${moTa(r)} ${r.j.uu_dai} / ${soKhachMay} / ${dem.j.so_day}`);
    const soDon = Number((await db.queryOne("SELECT COUNT(DISTINCT m.khach_id) AS n FROM tb_thiet_bi m JOIN pos_customers c ON c.id = m.khach_id WHERE c.phone NOT LIKE 'XOA-%' AND m.cho_phep = 1")).n);
    k('G13b "bật Đơn hàng" đếm khách', r.j.don_hang === soDon, `${r.j.don_hang} / ${soDon}`);
    // số đếm độc lập (viết tay, không đọc luật của máy chủ): APNs chưa báo = iPhone, Web Push chưa báo = trình duyệt
    const demNen = async (dk) => Number((await db.queryOne(`SELECT COUNT(DISTINCT m.khach_id) AS n FROM tb_thiet_bi m JOIN pos_customers c ON c.id = m.khach_id
      WHERE c.phone NOT LIKE 'XOA-%' AND (${dk})`)).n);
    const ky = { ios: await demNen("m.nen_tang = 'ios' OR (m.nen_tang IS NULL AND m.loai = 'apns')"), android: await demNen("m.nen_tang = 'android'"),
      web: await demNen("m.nen_tang = 'web' OR (m.nen_tang IS NULL AND m.loai = 'webpush')") };
    k('G13c tách nền tảng BẰNG số đếm tay: android 1 (B), web gồm O chưa báo + A máy 2, ios gồm H / N chưa báo',
      r.j.android === 1 && r.j.web === ky.web && r.j.ios === ky.ios && ky.ios >= 3 && ky.web >= 2, `${JSON.stringify(r.j)} · tay ${JSON.stringify(ky)}`);
    k('G13d tắt ưu đãi trong 30 ngày: thêm C (còn tắt) → +1; D (dòng cũ 2000) không tính', r.j.tat_uu_dai_30 === tat0 + 1, `${tat0} → ${r.j.tat_uu_dai_30}`);
    const mC2 = await themMay(Cc.id, { uu_dai: 1, luc: '2000-01-01T00:00:00' });   // C có thêm máy bật ưu đãi nhưng báo TRƯỚC mốc bật lại → không được đẩy
    await caiDat('tbkm_bat_lai_luc', getNow());
    const r2 = await goi('GET', '/pos/thong-bao/nguoi-nhan', undefined, tkChu);
    await caiDat('tbkm_bat_lai_luc', null);
    await db.run('DELETE FROM tb_thiet_bi WHERE dia_chi = ?', [mC2.token]);
    k('G13e (Q9) C có máy ưu đãi báo trước mốc bật lại → vẫn tính "tắt ưu đãi" (cùng vị từ máy với câu chọn người nhận)', r2.j.tat_uu_dai_30 === tat0 + 1, `${tat0} → ${r2.j.tat_uu_dai_30}`);
  });

  // ═══ Q9 rút đồng ý khi công tắc quán bật lại ════════════════════════════
  muc('[Q9] bật lại công tắc → chỉ đẩy máy đã báo lại');
  await ca('G11', async () => {
    await caiDat('tb_bat', '0');
    let r = await goi('PUT', '/pos/settings', { settings: { tb_bat: '1' } }, tkChu);
    const moc = (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'tbkm_bat_lai_luc'"))?.value;
    k('G11a lưu tb_bat 0 → 1 qua PUT /settings → có tbkm_bat_lai_luc (giờ VN)', r.status === 200 && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(moc || ''), `${moTa(r)} ${moc}`);
    await db.run("UPDATE pos_settings SET value = '2030-01-10T09:30:00' WHERE key = 'tbkm_bat_lai_luc'");
    r = await goi('PUT', '/pos/settings', { settings: { tb_bat: '1', tb_tieu_de: 'Đơn xong' } }, tkChu);
    k('G11b lưu lại khi tb_bat đã 1 → mốc KHÔNG đổi', r.status === 200 && (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'tbkm_bat_lai_luc'"))?.value === '2030-01-10T09:30:00');
    r = await goi('PUT', '/pos/settings', { settings: { tbkm_bat_lai_luc: '2000-01-01T00:00:00' } }, tkChu);
    k('G11c thân yêu cầu gửi tbkm_bat_lai_luc → 403 KHOA_RIENG', r.status === 403 && r.j.code === 'KHOA_RIENG', moTa(r));
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
    const qlCai = await goi('PUT', '/pos/settings', { settings: { tbkm_toi_da_ngay: '3' } }, tkQl);
    k('G16a quản lý (có manage_settings) đổi tbkm_* → 403 CHI_CHU_QUAN', qlCai.status === 403 && qlCai.j.code === 'CHI_CHU_QUAN', moTa(qlCai));
    const qlKhac = await goi('PUT', '/pos/settings', { settings: { tb_tieu_de: 'Đơn của bạn xong rồi' } }, tkQl);
    k('G16a′ (K5) quản lý có manage_settings lưu khoá KHÁC (tb_tieu_de) → 200, cổng tbkm_ không chặn oan', qlKhac.status === 200
      && (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'tb_tieu_de'"))?.value === 'Đơn của bạn xong rồi', moTa(qlKhac));
    const sai = [{ tbkm_toi_da_ngay: '6' }, { tbkm_toi_da_ngay: '0' }, { tbkm_gio_yen_tu: '25:00' }, { tbkm_gio_yen_den: '8h' }, { tbkm_bo_gio_yen: 'co' }];
    const kqs = []; for (const t of sai) kqs.push((await goi('PUT', '/pos/settings', { settings: t }, tkChu)).status);
    k('G16b chủ quán lưu giá trị ngoài khoảng (6, 0, 25:00, 8h, co) → 400', kqs.every((x) => x === 400), kqs.join(','));
    const dung = await goi('PUT', '/pos/settings', { settings: { tbkm_toi_da_ngay: '5', tbkm_gio_yen_tu: '22:30', tbkm_gio_yen_den: '07:00', tbkm_bo_gio_yen: '1' } }, tkChu);
    const cdd = await duLieu.docCaiDatKm(db);
    k('G16c chủ quán lưu 5 / 22:30 / 07:00 / bỏ giới hạn → 200, máy chủ đọc đúng', dung.status === 200 && cdd.toi_da_ngay === 5 && cdd.gio_yen_tu === '22:30' && cdd.gio_yen_den === '07:00' && cdd.bo_gio_yen === true, moTa(dung));
    for (const kk of ['tbkm_toi_da_ngay', 'tbkm_gio_yen_tu', 'tbkm_gio_yen_den', 'tbkm_bo_gio_yen']) await caiDat(kk, null);
    await db.run('UPDATE tb_thiet_bi SET luc_dung = ? WHERE khach_id = ?', [L('09:00'), A.id]);
    await db.run('UPDATE tb_thiet_bi SET luc_dung = ? WHERE khach_id = ?', [L('09:45'), B.id]);
    const a0 = soNhan(mA), b0 = soNhan(mB);
    const t = await tao({ hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:00'));
    const ds = await nhanTin(t.tin.id);
    k('G11d máy A báo trước mốc → không đẩy (vẫn vào hộp); máy B báo sau mốc → đẩy', soNhan(mA) === a0 && soNhan(mB) === b0 + 1
      && ds.find((x) => x.khach_id === A.id)?.trang_thai === 'hop', ds.map((x) => `${x.khach_id}:${x.trang_thai}`).join(' '));
    await caiDat('tbkm_bat_lai_luc', null);
    await xoaTin();
  });

  // ═══ Vòng sửa 1 (soát độc lập): mọi đường đẩy kiểm công tắc / chỗ mở / trần theo ngày ĐẨY; hạn Giờ vàng theo giờ gửi ═══
  muc('[soát 1] gửi nốt sau giờ yên lặng: công tắc, chỗ mở, trần ngày mới · hạn tin Giờ vàng');
  await ca('G18', async () => {
    await xoaTin();
    const N6 = '2030-05-01', N7 = '2030-05-02';
    const dungLuc = (tin1) => { let lan = 0; return () => (lan++ < 2 ? L('20:59:30', tin1) : L('21:00:10', tin1)); };   // khuôn G6c: dừng sau khách đầu
    const t1 = await tao({ hen_luc: L('20:59', N6) }, L('20:00', N6));
    await gui.chayNhip(dungLuc(N6));
    const con1 = (await nhanTin(t1.tin.id)).filter((x) => x.trang_thai === 'cho').length;
    await caiDat('tb_bat', '0');
    const day0 = apnsNhan.length + webNhan.length;
    await gui.chayNhip(gioCo('08:05', N7));
    await caiDat('tb_bat', '1');
    const s1 = await nhanTin(t1.tin.id), tt1 = await tin(t1.tin.id);
    k('G18a (Q5) công tắc quán TẮT lúc tin chờ hết giờ yên lặng → sáng ra KHÔNG đẩy thêm, dòng còn lại lo_gio, tin xong · ly_do cong_tac_tat',
      con1 > 0 && apnsNhan.length + webNhan.length === day0 && !s1.some((x) => x.trang_thai === 'cho') && s1.filter((x) => x.trang_thai === 'lo_gio').length === con1
      && tt1.trang_thai === 'xong' && tt1.ly_do === 'cong_tac_tat', `còn ${con1} · đẩy thêm ${apnsNhan.length + webNhan.length - day0} · ${tt1.trang_thai}/${tt1.ly_do}`);
    await xoaTin();
    const t2 = await tao({ hen_luc: L('20:59', N6), mo: 'mon:tea_9301' }, L('20:00', N6));
    await gui.chayNhip(dungLuc(N6));
    await db.run("UPDATE pos_products SET is_active = 0 WHERE code = 'KM_MON'");
    const day1 = apnsNhan.length + webNhan.length;
    await gui.chayNhip(gioCo('08:05', N7));
    await db.run("UPDATE pos_products SET is_active = 1 WHERE code = 'KM_MON'");
    const tt2 = await tin(t2.tin.id);
    k('G18b món ngừng bán lúc tin chờ hết giờ yên lặng → sáng ra KHÔNG đẩy thêm, tin xong · ly_do cho_mo_khong_con', !!t2.tin && apnsNhan.length + webNhan.length === day1
      && tt2.trang_thai === 'xong' && tt2.ly_do === 'cho_mo_khong_con' && !(await nhanTin(t2.tin.id)).some((x) => x.trang_thai === 'cho'), `${JSON.stringify(t2.loi || '')} ${tt2?.trang_thai}/${tt2?.ly_do}`);
    await xoaTin();
    // trần 1 tin / ngày: tin T3 dừng 21:00 hôm trước; sáng hôm sau tin mới T4 đẩy trước → T3 gửi nốt KHÔNG được đẩy thêm cho cùng khách trong ngày mới
    await caiDat('tbkm_toi_da_ngay', '1');
    const t3 = await tao({ hen_luc: L('20:59', N6) }, L('20:00', N6));
    await gui.chayNhip(dungLuc(N6));
    const cho3 = (await nhanTin(t3.tin.id)).filter((x) => x.trang_thai === 'cho').map((x) => x.id);
    const t4 = await tao({ hen_luc: L('08:05', N7), tieu_de: 'Sáng nay' }, L('08:00', N7));
    await gui.chayNhip(gioCo('08:06', N7));
    await caiDat('tbkm_toi_da_ngay', null);
    // đếm theo lượt ĐẨY thật (tb_km_gui.luc = giờ đẩy), không theo cột của bản vá
    const quaTran = await db.query(`SELECT n.khach_id, COUNT(DISTINCT g.tin_id) AS n FROM tb_km_gui g JOIN tb_km_nhan n ON n.id = g.nhan_id
      WHERE g.luc >= ? AND g.luc < ? GROUP BY n.khach_id HAVING COUNT(DISTINCT g.tin_id) > 1`, [L('00:00', N7), L('00:00', '2030-05-03')]);
    const s3 = await nhanTin(t3.tin.id);
    k('G18c trần 1 tin / ngày tính theo ngày ĐẨY: gửi nốt sang ngày mới không đẩy thêm cho khách đã nhận tin sáng nay (dòng chờ → hop, vào hộp tin)',
      !!t4.tin && cho3.length > 0 && quaTran.length === 0 && cho3.every((id) => s3.find((x) => x.id === id)?.trang_thai === 'hop'),
      `chờ ${cho3.length} · quá trần: ${JSON.stringify(quaTran)} · T3 ${s3.map((x) => x.trang_thai).join(',')}`);
    await xoaTin();
    // chiều ngược: T5 dừng 21:00 hôm trước, sáng ra T5 gửi nốt TRƯỚC; T6 soạn sau → khách vừa nhận T5 sáng nay KHÔNG bị đẩy T6 (dòng T5 mang giờ đẩy)
    await caiDat('tbkm_toi_da_ngay', '1');
    const t5 = await tao({ hen_luc: L('20:59', N6) }, L('20:00', N6));
    await gui.chayNhip(dungLuc(N6));
    const cho5 = (await nhanTin(t5.tin.id)).filter((x) => x.trang_thai === 'cho').map((x) => x.id);
    await gui.chayNhip(gioCo('08:01', N7));
    const t6 = await tao({ hen_luc: L('08:35', N7), tieu_de: 'Sáng nay' }, L('08:30', N7));
    await gui.chayNhip(gioCo('08:36', N7));
    await caiDat('tbkm_toi_da_ngay', null);
    const quaTran5 = await db.query(`SELECT n.khach_id, COUNT(DISTINCT g.tin_id) AS n FROM tb_km_gui g JOIN tb_km_nhan n ON n.id = g.nhan_id
      WHERE g.luc >= ? AND g.luc < ? GROUP BY n.khach_id HAVING COUNT(DISTINCT g.tin_id) > 1`, [L('00:00', N7), L('00:00', '2030-05-03')]);
    const s5 = await nhanTin(t5.tin.id), s6 = t6.tin ? await nhanTin(t6.tin.id) : [];
    k('G18e trần 1 tin / ngày, chiều ngược: tin hôm trước gửi nốt sáng nay TRƯỚC, tin mới soạn SAU → khách vừa nhận tin cũ không bị đẩy tin mới (vào hộp tin)',
      !!t6.tin && cho5.length > 0 && cho5.every((id) => s5.find((x) => x.id === id)?.trang_thai === 'da') && quaTran5.length === 0 && s6.some((x) => x.trang_thai === 'hop'),
      `chờ ${cho5.length} · quá trần: ${JSON.stringify(quaTran5)} · T5 ${s5.map((x) => x.trang_thai).join(',')} · T6 ${s6.map((x) => x.trang_thai).join(',')}`);
    await xoaTin();
    // hạn mặc định của tin Giờ vàng tính theo giờ GỬI (soạn hôm nay, hẹn ngày mai; giờ vàng qua nửa đêm)
    await caiDat('tbkm_bo_gio_yen', '1');   // hẹn 22:30 không bị dời tới 08:00 (giờ yên lặng có ca riêng)
    await caiDat('flash_enabled', 'true'); await caiDat('flash_start', '14:00'); await caiDat('flash_end', '16:00');
    const gv1 = await tao({ mo: 'gio_vang', hen_luc: L('14:30', N7) }, L('17:00', N6));
    const gv4 = await tao({ mo: 'gio_vang', hen_luc: L('10:00', N7) }, L('15:00', N6));
    await caiDat('flash_start', '22:00'); await caiDat('flash_end', '02:00');
    const gv2 = await tao({ mo: 'gio_vang', hen_luc: L('22:30', N6) }, L('22:00', N6));
    const gv3 = await tao({ mo: 'gio_vang' }, L('15:00', N6));
    for (const kk of ['flash_enabled', 'flash_start', 'flash_end', 'tbkm_bo_gio_yen']) await caiDat(kk, null);
    const h1 = gv1.tin && (await tin(gv1.tin.id)).het_han, h2 = gv2.tin && (await tin(gv2.tin.id)).het_han, h3 = gv3.tin && (await tin(gv3.tin.id)).het_han;
    const h4 = gv4.tin && (await tin(gv4.tin.id)).het_han;
    k('G18d tin Giờ vàng: hẹn ngày mai lúc soạn đã qua giờ vàng hôm nay → 200, hạn = 16:00 NGÀY MAI; soạn 15:00 (giờ vàng hôm nay chưa hết) hẹn 10:00 mai → hạn 16:00 NGÀY MAI; giờ vàng 22:00–02:00 hẹn 22:30 → hạn 02:00 hôm sau; gửi ngay 15:00 (giờ vàng 22–02) → hạn 02:00 hôm sau',
      h1 === L('16:00', N7) && h4 === L('16:00', N7) && h2 === L('02:00', N7) && h3 === L('02:00', N7),
      `${JSON.stringify(gv1.loi || h1)} · ${JSON.stringify(gv4.loi || h4)} · ${JSON.stringify(gv2.loi || h2)} · ${JSON.stringify(gv3.loi || h3)}`);
    await xoaTin();
  });

  // ═══ Sửa tin hẹn (bước 2 — chủ quán câu 12) ═══════════════════════════════
  muc('[Q12] PUT /tin/:id — sửa tin hẹn: quản lý trở lên, trước lúc bắt đầu gửi; nhịp không gửi bản cũ');
  await ca('G17', async () => {
    await xoaTin();
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'gui_thong_bao_khach', 1)");
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'gui_thong_bao_khach', 1)");
    const tenChu = (await db.queryOne('SELECT username FROM pos_users WHERE id = ?', [uChu.id])).username;
    const moi = (b = {}) => ({ loai: 'mon_moi', tieu_de: 'Tin đã sửa', noi_dung: 'Chữ mới', mo: 'menu', gui_cho: `hang:${vang.id}`, hen_luc: '2099-02-02T09:30', ...b });
    const t0 = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Gốc', noi_dung: 'Chữ gốc', mo: 'menu', gui_cho: 'tat_ca', hen_luc: '2099-01-01T10:00' }, tkNv);
    k('G17a′ nhân viên CÓ quyền bảng vẫn TẠO tin được (luật Sửa không chặn Tạo) → 200', t0.status === 200, moTa(t0));
    const id = t0.j.tin && t0.j.tin.id;
    const anhTin = async () => JSON.stringify(await tin(id));
    const goc = await anhTin();
    const nv = await goi('PUT', `/pos/thong-bao/tin/${id}`, moi(), tkNv);
    k('G17b nhân viên CÓ quyền bảng mà sửa → 403 PERMISSION_DENIED, tin không đổi', nv.status === 403 && nv.j.code === 'PERMISSION_DENIED' && (await anhTin()) === goc, moTa(nv));
    const dai = await goi('PUT', `/pos/thong-bao/tin/${id}`, moi({ tieu_de: 'x'.repeat(41) }), tkQl);
    const moSai = await goi('PUT', `/pos/thong-bao/tin/${id}`, moi({ mo: 'mon:KHONG_CO' }), tkQl);
    const nhomSai = await goi('PUT', `/pos/thong-bao/tin/${id}`, moi({ gui_cho: 'hang:999999' }), tkQl);
    k('G17c sửa tiêu đề 41 ký tự / mo không có / nhóm không có → 400 TIN_KHONG_HOP_LE (cùng phép kiểm lúc tạo), tin không đổi',
      [dai, moSai, nhomSai].every((r) => r.status === 400 && r.j.code === 'TIN_KHONG_HOP_LE') && (await anhTin()) === goc, [dai, moSai, nhomSai].map(moTa).join(' | '));
    const ql = await goi('PUT', `/pos/thong-bao/tin/${id}`, moi(), tkQl);
    const s1 = await tin(id);
    k('G17a quản lý (có quyền bảng) sửa tin hẹn → 200: chữ, nhóm, giờ mới; sua_boi = tên đăng nhập, sua_luc giờ VN; vẫn hẹn, người tạo giữ nguyên',
      ql.status === 200 && s1.tieu_de === 'Tin đã sửa' && s1.noi_dung === 'Chữ mới' && s1.gui_cho === `hang:${vang.id}` && s1.hen_luc === '2099-02-02T09:30:00'
      && s1.trang_thai === 'hen' && s1.sua_boi === 'tbkm_ql' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(s1.sua_luc || '') && s1.tao_boi === 'tbkm_nv', moTa(ql) + ' ' + JSON.stringify(s1));
    const chu = await goi('PUT', `/pos/thong-bao/tin/${id}`, moi({ tieu_de: 'Chủ quán sửa', hen_luc: '2099-03-03T09:00' }), tkChu);
    const s2 = await tin(id);
    k('G17a″ chủ quán sửa → 200, sua_boi = người sửa cuối', chu.status === 200 && s2.tieu_de === 'Chủ quán sửa' && s2.sua_boi === tenChu && s2.hen_luc === '2099-03-03T09:00:00', moTa(chu));
    await xoaTin();
    const t1 = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Gốc', noi_dung: 'Chữ gốc', mo: 'menu', gui_cho: 'tat_ca', hen_luc: '2099-01-01T10:00' }, tkQl);
    const id1 = t1.j.tin && t1.j.tin.id;
    const kq409 = [];
    for (const tt of ['dang_gui', 'xong', 'huy', 'lo_gio']) {
      await db.run('UPDATE tb_km_tin SET trang_thai = ? WHERE id = ?', [tt, id1]);
      const truoc = JSON.stringify(await tin(id1));
      const r = await goi('PUT', `/pos/thong-bao/tin/${id1}`, moi(), tkChu);
      kq409.push([tt, r.status, r.j.code, JSON.stringify(await tin(id1)) === truoc]);
    }
    k('G17d tin đã bắt đầu gửi / xong / huỷ / lỡ giờ → 409 DA_BAT_DAU_GUI, không đổi một chữ', kq409.every(([, st, c, y]) => st === 409 && c === 'DA_BAT_DAU_GUI' && y), JSON.stringify(kq409));
    const idThu = Number((await db.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, tao_boi, tao_luc)
      VALUES ('mon_moi', 'uu_dai', 'T', 'N', 'menu', 'thu', ?, 'thu', 'chu', ?)`, [getNow(), getNow()])).lastInsertRowid);
    const k404 = [];
    for (const u of ['999999', 'abc', String(idThu)]) { const r = await goi('PUT', `/pos/thong-bao/tin/${u}`, moi(), tkChu); k404.push([u, r.status, r.j.code]); }
    k('G17e không có tin / id rác / tin gửi thử → 404 KHONG_TIM_THAY', k404.every(([, st, c]) => st === 404 && c === 'KHONG_TIM_THAY'), JSON.stringify(k404));
    const ktQl = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkQl), ktNv = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkNv);
    const ktChu = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu);
    k('G17i /khoi-tao: duoc_sua — chủ quán true, quản lý true, nhân viên có quyền bảng false; tran_ngay { min 1, max 5 } (màn Cài đặt không viết cứng)',
      ktChu.j.duoc_sua === true && ktQl.j.duoc_sua === true && ktNv.j.duoc_sua === false && ktChu.j.tran_ngay?.min === 1 && ktChu.j.tran_ngay?.max === 5,
      `${ktChu.j.duoc_sua}/${ktQl.j.duoc_sua}/${ktNv.j.duoc_sua} · ${JSON.stringify(ktChu.j.tran_ngay)}`);
    await caiDat('tb_bat', '0');
    const ktTat = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu);
    await caiDat('tb_bat', '1');
    k('G17j /khoi-tao cai_dat.bat theo công tắc quán (màn báo "đang TẮT — tin tới giờ sẽ không gửi"): bật true, tắt false',
      ktChu.j.cai_dat?.bat === true && ktTat.j.cai_dat?.bat === false, `${ktChu.j.cai_dat?.bat}/${ktTat.j.cai_dat?.bat}`);
    await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'gui_thong_bao_khach'");
    await xoaTin();

    // G17f–h: nhịp đọc danh sách tin tới giờ MỘT lần rồi gửi lần lượt (có thể vài phút) — tin bị sửa giữa lúc đọc và lúc ghi thì nhịp KHÔNG được
    // ghi theo bản đã đọc (giành / lỡ giờ / dời giờ). Gọi thẳng gui.batDau với bản đã đọc TRƯỚC khi sửa: tất định.
    const N4 = '2030-04-01';
    const cdT = { ...(await duLieu.docCaiDatKm(db)), bat: true, bo_gio_yen: false, gio_yen_tu: '21:00', gio_yen_den: '08:00', toi_da_ngay: 5 };
    const banDoc = async (b, luc) => tin((await tao(b, luc)).tin.id);
    const sua = (idS, b, luc) => duLieu.suaTin(db, idS, { loai: 'mon_moi', tieu_de: 'Món mới', noi_dung: 'Mời bạn thử', mo: 'menu', gui_cho: 'tat_ca', ...b }, { nguoi: 'ql' }, luc);
    const f0 = await banDoc({ hen_luc: L('11:00', N4) }, L('10:00', N4));
    const fs1 = await sua(f0.id, { gui_cho: `hang:${vang.id}`, hen_luc: L('11:00', N4) }, L('10:59', N4));
    await gui.batDau(f0, cdT, L('11:00', N4), gioCo('11:00', N4));
    const fa = await tin(f0.id), fn = await nhanTin(f0.id);
    k('G17f tin đổi nhóm sau lúc nhịp đọc → nhịp KHÔNG giành theo bản cũ (vẫn hẹn, chưa ai trong danh sách nhận)', !fs1.loi && fa.trang_thai === 'hen' && fn.length === 0,
      `${JSON.stringify(fs1.loi || '')} · ${fa.trang_thai} · nhận ${fn.length}`);
    await gui.chayNhip(gioCo('11:01', N4));
    const fn2 = await nhanTin(f0.id);
    k('G17f′ nhịp sau gửi theo nhóm MỚI: chỉ khách hạng Vàng trong danh sách nhận', fn2.length === 1 && fn2[0].khach_id === H.id, fn2.map((x) => x.khach_id).join(','));
    const g0 = await banDoc({ hen_luc: L('12:00', N4), het_han: L('12:30', N4) }, L('11:30', N4));
    const gs1 = await sua(g0.id, { hen_luc: L('12:44', N4), het_han: L('14:00', N4) }, L('12:44', N4));
    await gui.batDau(g0, cdT, L('12:45', N4), gioCo('12:45', N4));
    const ga = await tin(g0.id);
    k('G17g tin gia hạn sau lúc nhịp đọc → KHÔNG bị đánh "lỡ giờ — ưu đãi đã hết" theo hạn cũ', !gs1.loi && ga.trang_thai === 'hen' && ga.het_han === L('14:00', N4),
      `${JSON.stringify(gs1.loi || '')} · ${ga.trang_thai} ${ga.ly_do || ''} · hạn ${ga.het_han}`);
    const h0 = await banDoc({ hen_luc: L('20:50', N4) }, L('20:00', N4));
    const hs1 = await sua(h0.id, { hen_luc: '2030-04-05T10:00' }, L('20:55', N4));
    await gui.batDau(h0, cdT, L('21:10', N4), gioCo('21:10', N4));
    const ha = await tin(h0.id);
    k('G17h tin dời giờ sau lúc nhịp đọc → nhịp (giờ yên lặng) KHÔNG kéo giờ hẹn mới về 08:00 sáng mai', !hs1.loi && ha.trang_thai === 'hen' && ha.hen_luc === '2030-04-05T10:00:00',
      `${JSON.stringify(hs1.loi || '')} · ${ha.trang_thai} · ${ha.hen_luc}`);
    await xoaTin();

    // G17k–l: Sửa bằng ĐÚNG thân màn gửi (tuTin → thanTin của client) qua cửa thật — hạn MẶC ĐỊNH (máy chủ suy từ mo) không bị gửi lại như hạn tự đặt
    const TT = await import(pathToFileURL(path.join(SRC, 'pages', 'ThongBaoKhach', 'tinh.js')).href).catch((e) => ({ loiNap: e.message }));
    const tuTinM = typeof TT.tuTin === 'function' ? TT.tuTin : () => ({}), thanTinM = typeof TT.thanTin === 'function' ? TT.thanTin : () => ({});
    await caiDat('tbkm_bo_gio_yen', '1'); await caiDat('flash_enabled', 'true'); await caiDat('flash_start', '14:00'); await caiDat('flash_end', '16:00');
    const N5 = '2099-05-02', N5b = '2099-05-03';
    const sapGui = async (idS) => ((await goi('GET', '/pos/thong-bao/tin', undefined, tkChu)).j.sap_gui || []).find((x) => x.id === idS) || {};
    const gv = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Giờ vàng', noi_dung: 'Ghé nhé', mo: 'gio_vang', gui_cho: 'tat_ca', hen_luc: `${N5}T14:30` }, tkChu);
    const idGv = gv.j.tin && gv.j.tin.id;
    const fGv = tuTinM(await sapGui(idGv), true);
    const suaGv = await goi('PUT', `/pos/thong-bao/tin/${idGv}`, thanTinM(fGv, `${N5b}T14:30`), tkChu);
    const sGv = idGv ? await tin(idGv) : {};
    k('G17k (Q12) Sửa tin Giờ vàng dời sang ngày khác bằng đúng thân màn gửi → 200, hạn = giờ vàng kết thúc NGÀY MỚI (hạn mặc định không gửi lại như hạn tự đặt)',
      gv.status === 200 && suaGv.status === 200 && sGv.hen_luc === `${N5b}T14:30:00` && sGv.het_han === `${N5b}T16:00:00`,
      `${moTa(gv)} · ${moTa(suaGv)} · hẹn ${sGv.hen_luc} · hạn ${sGv.het_han}${TT.loiNap ? ' · ' + TT.loiNap : ''}`);
    const td = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Hạn tự đặt', noi_dung: 'Ghé nhé', mo: 'menu', gui_cho: 'tat_ca', hen_luc: `${N5}T10:00`, het_han: `${N5}T20:00` }, tkChu);
    const idTd = td.j.tin && td.j.tin.id;
    const fTd = tuTinM(await sapGui(idTd), true);
    const suaTd = await goi('PUT', `/pos/thong-bao/tin/${idTd}`, thanTinM({ ...fTd, tieu_de: 'Đổi chữ' }, `${N5}T11:00`), tkChu);
    const sTd = idTd ? await tin(idTd) : {};
    k('G17l hạn TỰ ĐẶT: ô hạn của tấm Sửa điền sẵn, Sửa đổi chữ → 200, hạn giữ nguyên; hạn MẶC ĐỊNH thì ô hạn trống',
      td.status === 200 && fTd.het_han === `${N5}T20:00` && fGv.het_han === '' && suaTd.status === 200 && sTd.het_han === `${N5}T20:00:00` && sTd.tieu_de === 'Đổi chữ',
      `${moTa(suaTd)} · ô ${JSON.stringify(fTd.het_han)} / ${JSON.stringify(fGv.het_han)} · hạn ${sTd.het_han}`);
    // G17m: đổi LOẠI hạn qua Sửa rồi Sửa lần hai bằng đúng thân màn gửi — Sửa ghi han_tu_dat (không chỉ lúc tạo)
    const m0 = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Không hạn', noi_dung: 'Ghé nhé', mo: 'menu', gui_cho: 'tat_ca', hen_luc: `${N5}T10:00` }, tkChu);
    const idM = m0.j.tin && m0.j.tin.id;
    const m1 = await goi('PUT', `/pos/thong-bao/tin/${idM}`, thanTinM({ ...tuTinM(await sapGui(idM), true), het_han: `${N5}T20:00` }, `${N5}T10:00`), tkChu);
    const fM = tuTinM(await sapGui(idM), true);
    const m2 = await goi('PUT', `/pos/thong-bao/tin/${idM}`, thanTinM({ ...fM, tieu_de: 'Sửa lần hai' }, `${N5}T11:00`), tkChu);
    const sM = idM ? await tin(idM) : {};
    const x0 = await goi('POST', '/pos/thong-bao/tin', { loai: 'mon_moi', tieu_de: 'Hạn tay', noi_dung: 'Ghé nhé', mo: 'menu', gui_cho: 'tat_ca', hen_luc: `${N5}T10:00`, het_han: `${N5}T20:00` }, tkChu);
    const idX = x0.j.tin && x0.j.tin.id;
    const x1 = await goi('PUT', `/pos/thong-bao/tin/${idX}`, thanTinM({ ...tuTinM(await sapGui(idX), true), het_han: '' }, `${N5}T10:00`), tkChu);
    const sX = idX ? await tin(idX) : {};
    k('G17m Sửa đổi LOẠI hạn: không hạn → Sửa đặt hạn tay → ô hạn của lần Sửa sau điền sẵn, Sửa lần hai giữ hạn; hạn tay → Sửa xoá hạn → han_tu_dat 0, không hạn',
      [m0, m1, m2, x0, x1].every((r) => r.status === 200) && fM.het_han === `${N5}T20:00` && sM.het_han === `${N5}T20:00:00` && Number(sM.han_tu_dat) === 1
      && sX.het_han === null && Number(sX.han_tu_dat) === 0,
      `${[m0, m1, m2, x0, x1].map((r) => r.status).join(',')} · ô ${JSON.stringify(fM.het_han)} · ${sM.het_han}/${sM.han_tu_dat} · ${sX.het_han}/${sX.han_tu_dat}`);
    for (const kk of ['flash_enabled', 'flash_start', 'flash_end', 'tbkm_bo_gio_yen']) await caiDat(kk, null);
    await xoaTin();
  });

  // ═══ Bước 084 (soát lần 2, lỗi 2; đánh lại từ 077 lúc gộp 11.12) — kho đã chạy bản 083 cũ ═══════════════
  muc('[Q12] bước 084: kho đã chạy 083 bản cũ (không so_sua / han_tu_dat) → khởi động thêm cột; chạy lại không đổi gì');
  await ca('G19', async () => {
    await xoaTin();
    const chay = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    const cot = async () => (await db.query('PRAGMA table_info(tb_km_tin)')).map((c) => c.name);
    for (const c of ['so_sua', 'han_tu_dat']) if ((await cot()).includes(c)) await db.run(`ALTER TABLE tb_km_tin DROP COLUMN ${c}`);
    await db.run('DELETE FROM pos_nang_cap WHERE so = 84');
    const nc = { beginTransaction: db.beginTransaction, query: db.query };
    const r1 = await chay.chayNangCap(nc, path.join(MAY_CHU, 'nang_cap'));
    const c1 = await cot();
    const r2 = await chay.chayNangCap(nc, path.join(MAY_CHU, 'nang_cap'));
    const ghi = await db.queryOne('SELECT ten FROM pos_nang_cap WHERE so = 84');
    k('G19 kho 083 cũ: khởi động → bước 084 thêm so_sua + han_tu_dat; chạy lại không hỏng', !r1.hong && !r2.hong && c1.includes('so_sua') && c1.includes('han_tu_dat')
      && !!ghi && /^084_/.test(ghi.ten), `${r1.hong || ''} ${r2.hong || ''} · ${c1.filter((c) => /so_sua|han_tu_dat/.test(c)).join(',')} · ${ghi && ghi.ten}`);
    const t = await tao({ hen_luc: L('10:00') });
    await gui.chayNhip(gioCo('10:01'));
    k('G19′ sau nâng cấp nhịp gửi được tin (câu CAS đọc so_sua)', !!t.tin && (await tin(t.tin.id)).trang_thai === 'xong', t.tin ? (await tin(t.tin.id)).trang_thai : JSON.stringify(t.loi));
    await xoaTin();
  });

  // ═══ Bước 2 · màn quầy (TĨNH + hàm thuần — cổng GitHub không có Chromium) ═════════
  muc('[B7 bước 2] màn Thông báo cho khách · Sửa · ô cài đặt "Thông báo ưu đãi"');
  await ca('U', async () => {
    const tep = (...p) => docTep(path.join(SRC, ...p));
    const boCm = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
    const napEs = async (...p) => { try { return await import(pathToFileURL(path.join(SRC, ...p)).href); } catch (e) { return { loiNap: e.message }; } };
    const M = await napEs('pages', 'QuanLy', 'menu.js');
    const luoi = (q) => (M.luoiQuanLy ? M.luoiQuanLy(q) : []);
    const nut = (q) => luoi(q).flatMap((g) => g.nut.map((n) => ({ ...n, nhom: g.ten })));
    const n1 = nut(() => true).find((n) => n.ten === 'Thông báo cho khách');
    k('U1 Quản lý › Khuyến mãi có nút "Thông báo cho khách" → /thong-bao, quyền gui_thong_bao_khach; không quyền thì ẩn, chỉ quyền đó thì hiện',
      !!n1 && n1.nhom === 'Khuyến mãi' && n1.to === '/thong-bao' && n1.quyen === 'gui_thong_bao_khach' && !nut((q) => q === 'manage_settings').some((n) => n.to === '/thong-bao')
      && nut((q) => q === 'gui_thong_bao_khach').some((n) => n.to === '/thong-bao'), JSON.stringify(n1) + (M.loiNap || ''));
    const app = boCm(tep('App.jsx'));
    k('U2 App.jsx: đường "thong-bao" bọc CanQuyen gui_thong_bao_khach (gõ thẳng địa chỉ cũng gác quyền)',
      /<Route path="thong-bao" element=\{<CanQuyen quyen="gui_thong_bao_khach"><ThongBaoKhach \/><\/CanQuyen>\} \/>/.test(app) && /import ThongBaoKhach from '\.\/pages\/ThongBaoKhach'/.test(app));
    const T = await napEs('pages', 'ThongBaoKhach', 'tinh.js');
    const f = (ten) => (typeof T[ten] === 'function' ? T[ten] : () => { throw new Error('thiếu ' + ten + (T.loiNap ? ' — ' + T.loiNap : '')); });
    const nhomHang = { ma: 'hang', ten: 'Theo hạng thẻ', tham_so: { kieu: 'hang', lua_chon: [{ id: 7, ten: 'Vàng' }, { id: 9, ten: 'Kim Cương' }] } };
    const nhomNgay = { ma: 'lau_chua_ghe', ten: 'Lâu chưa ghé', tham_so: { kieu: 'so_ngay', min: 1, max: 365, mac_dinh: 30 } };
    const dsN = [{ ma: 'tat_ca', ten: 'Tất cả khách', tham_so: null }, nhomHang, nhomNgay];
    const tho = (fn) => { try { return fn(); } catch (e) { return 'LỖI ' + e.message; } };
    const dung = (fn) => tho(fn) === true;   // chỉ true thật mới đạt — chuỗi "LỖI …" (hàm thiếu) là SAI
    k('U3a nhóm: ghepNhom tat_ca / hang:9 / lau_chua_ghe:45; thiếu hoặc sai số → "" (chưa chọn xong); soMacDinh hạng đầu / mac_dinh máy chủ; tenNhom đọc được',
      dung(() => f('ghepNhom')(dsN[0], '') === 'tat_ca' && f('ghepNhom')(nhomHang, '9') === 'hang:9' && f('ghepNhom')(nhomNgay, ' 45 ') === 'lau_chua_ghe:45'
        && f('ghepNhom')(nhomNgay, '') === '' && f('ghepNhom')(nhomNgay, '4a') === '' && f('ghepNhom')(null, '1') === ''
        && f('soMacDinh')(nhomHang) === '7' && f('soMacDinh')(nhomNgay) === '30' && f('soMacDinh')(dsN[0]) === ''
        && f('tenNhom')('hang:9', dsN) === 'Hạng Kim Cương' && f('tenNhom')('lau_chua_ghe:45', dsN) === 'Lâu chưa ghé ≥ 45 ngày' && f('tenNhom')('tat_ca', dsN) === 'Tất cả khách'),
      String(tho(() => [f('ghepNhom')(nhomNgay, ''), f('tenNhom')('hang:9', dsN)].join('|'))));
    const viet = 'Trà sen vàng';   // chữ Việt tổ hợp (NFD) vẫn đếm như chữ dựng sẵn
    k('U3b conLai đếm ký tự NHÌN THẤY (chữ Việt tổ hợp = 1, bỏ khoảng trắng hai đầu); âm khi quá',
      dung(() => f('conLai')(viet.normalize('NFD'), 40) === 40 - viet.length && f('conLai')(`  ${viet}  `, 40) === 40 - viet.length && f('conLai')('x'.repeat(41), 40) === -1),
      String(tho(() => f('conLai')(viet.normalize('NFD'), 40))));
    k('U3c theConTrong: còn {ten_mon} / {ma} → kể ra (mỗi thẻ một lần); hết thẻ → []',
      dung(() => JSON.stringify(f('theConTrong')('Món mới: {ten_mon}', 'Quán có {ten_mon}, mã {ma}')) === '["{ten_mon}","{ma}"]' && f('theConTrong')('Trà sen', 'Ghé nhé').length === 0));
    const tinHen = { loai: 'mon_moi', tieu_de: 'A', noi_dung: 'B', mo: 'menu', gui_cho: 'tat_ca', hen_luc: '2030-01-10T10:00:00', het_han: '2030-01-10T12:00:00', han_tu_dat: 1 };
    k('U3d tuTin: Sửa giữ giờ hẹn + hạn TỰ ĐẶT (dạng ô 16 ký tự), hạn MẶC ĐỊNH (han_tu_dat 0) → ô trống để máy chủ tính lại; "Gửi lại tin này" bỏ giờ hẹn + hạn cũ',
      dung(() => { const s = f('tuTin')(tinHen, true), g = f('tuTin')(tinHen, false), m = f('tuTin')({ ...tinHen, han_tu_dat: 0 }, true);
        return s.hen === '2030-01-10T10:00' && s.het_han === '2030-01-10T12:00' && m.het_han === '' && m.hen === '2030-01-10T10:00' && g.hen === '' && g.het_han === '' && g.tieu_de === 'A'; }));
    k('U3e thanTin: gửi ngay KHÔNG có hen_luc (máy chủ lấy bây giờ); hẹn → hen_luc đủ giây; hạn trống → không gửi het_han',
      dung(() => { const ngay = f('thanTin')({ ...tinHen, het_han: '' }, ''), hen = f('thanTin')({ ...tinHen, het_han: '2030-01-10T12:00' }, '2030-01-10T10:30');
        return !('hen_luc' in ngay) && !('het_han' in ngay) && hen.hen_luc === '2030-01-10T10:30:00' && hen.het_han === '2030-01-10T12:00:00'
          && JSON.stringify(Object.keys(ngay).sort()) === '["gui_cho","loai","mo","noi_dung","tieu_de"]'; }));
    const man = boCm(tep('pages', 'ThongBaoKhach', 'index.jsx')), soan = boCm(tep('pages', 'ThongBaoKhach', 'SoanTin.jsx'));
    const nutSua = man.match(/[^\n]*data-viec="sua"[^\n]*/g) || [];
    k('U4 nút Sửa CHỈ vẽ khi kt.duoc_sua (máy chủ tính theo vai trò) và mở tấm soạn với suaId; tấm soạn có suaId thì gọi PUT /thong-bao/tin/:id',
      nutSua.length === 1 && /\{kt\?\.duoc_sua && <button[^\n]*data-viec="sua"[^\n]*suaId: t\.id/.test(nutSua[0])
      && /suaId \? api\.put\(`\/thong-bao\/tin\/\$\{suaId\}`/.test(soan) && /api\.post\('\/thong-bao\/tin'/.test(soan), nutSua.join(' | ').slice(0, 200));
    k('U5 Gửi thử: nút + ô SĐT mờ khi KHÔNG phải chủ quán, kèm dòng "Chỉ chủ quán gửi thử được"; ô SĐT điền sẵn sdt_quan; thân có sdt',
      /data-viec="gui-thu" disabled=\{!kt\.la_chu_quan \|\|/.test(soan) && /value=\{sdtThu\}[^\n]*disabled=\{!kt\.la_chu_quan\}/.test(soan)
      && /\{!kt\.la_chu_quan && <span[^>]*>Chỉ chủ quán gửi thử được<\/span>\}/.test(soan) && /useState\(kt\.sdt_quan \|\| ''\)/.test(soan)
      && /api\.post\('\/thong-bao\/gui-thu', \{[^}]*sdt: sdtThu\.trim\(\)/.test(soan));
    const api = boCm(tep('utils', 'api.js'));
    k('U6 giờ yên lặng: api.js mang goi_y của lỗi; tấm soạn gặp 409 GIO_YEN_LANG có goi_y → hỏi rồi gửi lại với giờ gợi ý (không tự gửi khi chưa hỏi)',
      /err\.goi_y = data && data\.goi_y;/.test(api) && /e\.code === 'GIO_YEN_LANG' && e\.goi_y && window\.confirm\([^\n]*\)\) return gui\(e\.goi_y\);/.test(soan));
    const soCungUi = ['index.jsx', 'SoanTin.jsx', 'tinh.js'].filter((x) => /\b(40|120)\b|'(21|08):00'/.test(boCm(tep('pages', 'ThongBaoKhach', x))));
    k('U7 màn không viết cứng số luật (40, 120, 21:00, 08:00): giới hạn chữ từ kt.gioi_han, giờ yên lặng từ kt.cai_dat', soCungUi.length === 0
      && /conLai\(f\.tieu_de, kt\.gioi_han\.tieu_de\)/.test(soan) && /kt\.cai_dat\.gio_yen_tu/.test(soan), soCungUi.join(','));
    const cdTb = boCm(tep('pages', 'CaiDat', 'ThongBaoKhach.jsx'));
    k('U8 Cài đặt › App khách hàng › "Thông báo ưu đãi": số tin trong khoảng máy chủ trả (tran_ngay), hai ô giờ mờ khi tích "Bỏ giới hạn giờ gửi", lưu đủ 4 khoá tbkm_*',
      /api\.get\('\/thong-bao\/khoi-tao'\)/.test(cdTb) && /min=\{tran\.min\} max=\{tran\.max\}/.test(cdTb) && (cdTb.match(/disabled=\{cd\.bo_gio_yen\}/g) || []).length === 2
      && /Bỏ giới hạn giờ gửi/.test(cdTb) && /tbkm_toi_da_ngay: cd\.toi_da_ngay\.trim\(\), tbkm_gio_yen_tu: cd\.gio_yen_tu, tbkm_gio_yen_den: cd\.gio_yen_den, tbkm_bo_gio_yen: cd\.bo_gio_yen \? '1' : '0'/.test(cdTb)
      && /<UuDai \/>/.test(cdTb));
    const rongCung = [['pages', 'ThongBaoKhach', 'index.jsx'], ['pages', 'ThongBaoKhach', 'SoanTin.jsx'], ['pages', 'CaiDat', 'ThongBaoKhach.jsx']]
      .flatMap((f) => (!tep(...f).trim() ? [`${f[f.length - 1]}: KHÔNG CÓ TỆP (phép rỗng không được xanh)`] : [...boCm(tep(...f)).matchAll(/\b(?:min[wW]idth|width):\s*['"]?(\d+)(?:px)?['"]?/g)].filter((m) => Number(m[1]) > 390).map((m) => `${f[f.length - 1]}: ${m[0]}`)));
    k('U10 (kế hoạch T10) màn Thông báo + tấm soạn + ô cài đặt không đặt bề rộng cố định > 390 px (điện thoại 390 px không tràn ngang)', rongCung.length === 0, rongCung.join(' | '));
    const dist = path.join(GOC, 'client', 'dist', 'assets');
    const coDist = (() => { try { return fs.readdirSync(dist).filter((x) => x.endsWith('.js')).some((x) => docTep(path.join(dist, x)).includes('/thong-bao/khoi-tao')); } catch { return false; } })();
    k('U9 client/dist đã build màn mới (quầy chạy dist — P1)', coDist);
  });

  // ═══ Sao lưu (Q10) ═══════════════════════════════════════════════════════
  muc('[Q10] sao lưu: bảng mới xuất được, KHÔNG khôi phục');
  await ca('G15', async () => {
    const t15 = await tao({ hen_luc: L('10:00', '2030-03-01') });   // ngày mới (chưa chạm trần): có dòng ở cả 6 bảng
    await gui.chayNhip(gioCo('10:00', '2030-03-01'));
    // lượt mở ghi thẳng: ca trần lượt / IP phía trên đã dùng hết lượt của IP thử (cửa chạm có ca riêng ở G8)
    await db.run("INSERT INTO tb_km_mo (tin_id, nen_tang, tu, luc) VALUES (?, 'ios', NULL, ?)", [t15.tin && t15.tin.id, L('10:05', '2030-03-01')]);
    const r = await goi('GET', '/pos/backup/export-all', undefined, tkChu);
    let wb = null;
    try { wb = XLSX.read(r.tho, { type: 'buffer' }); } catch { /* không phải xlsx */ }
    const bk = docTep(path.join(MAY_CHU, 'routes', 'backup.js'));
    const bang = ['tb_km_loai', 'tb_km_tin', 'tb_km_nhan', 'tb_km_gui', 'tb_km_mo', 'tb_km_dong_y'];
    const nhan = Object.fromEntries([...bk.matchAll(/name: '(tb_km_\w+)', label: '([^']+)'/g)].map((m) => [m[1], m[2]]));   // bảng → tên trang
    const coDong = (b) => !!wb && !!wb.Sheets[nhan[b]] && XLSX.utils.sheet_to_json(wb.Sheets[nhan[b]]).length > 0;
    k('G15a sao lưu toàn bộ có trang CÓ DÒNG cho cả 6 bảng mới', r.status === 200 && bang.every(coDong), `${moTa(r)} · thiếu: ${bang.filter((b) => !coDong(b)).join(',')}`);
    // G15b (chủ quán câu 10 "khôi phục không ghi đè"): tệp mang 6 trang đó → xem trước + khôi phục KHÔNG bị chặn cả tệp (200), cả 6 trang BỎ QUA
    // với mã TIN_KM_KHONG_KHOI_PHUC, bảng không đổi một dòng (tb_km_loai luôn có dòng mẫu — chặn thì mọi tệp toàn bộ hết khôi phục được).
    const wb2 = XLSX.utils.book_new();
    for (const s of wb ? wb.SheetNames : []) if (s === '_Metadata' || Object.values(nhan).includes(s)) XLSX.utils.book_append_sheet(wb2, wb.Sheets[s], s);
    const tep = XLSX.write(wb2, { type: 'buffer', bookType: 'xlsx' });
    const guiTep = async (duong) => {
      const f = new FormData(); f.append('file', new Blob([tep]), 'sl.xlsx');
      const x = await fetch(goc + '/pos/backup/' + duong, { method: 'POST', headers: { Authorization: 'Bearer ' + tkChu }, body: f });
      let j = {}; try { j = await x.json(); } catch { /* không phải JSON */ }
      return { status: x.status, j };
    };
    const anh = async () => JSON.stringify(await Promise.all(bang.map((b) => db.query(`SELECT * FROM ${b} ORDER BY 1`))));
    const truoc = await anh();
    const xt = await guiTep('preview-restore');
    const boQua = (ds) => bang.every((b) => (ds || []).some((m) => m.table === b && m.status === 'skipped' && m.code === 'TIN_KM_KHONG_KHOI_PHUC'));
    k('G15b xem trước 200, cả 6 trang bỏ qua (TIN_KM_KHONG_KHOI_PHUC)', xt.status === 200 && boQua(xt.j.preview), `HTTP ${xt.status} ${xt.j.code || ''} ${JSON.stringify((xt.j.preview || []).map((m) => m.table + ':' + (m.code || m.status)))}`);
    const kp = await guiTep('restore');
    k('G15c khôi phục 200, 6 bảng tin ưu đãi không đổi một dòng', kp.status === 200 && (await anh()) === truoc, `HTTP ${kp.status} ${kp.j.code || ''} ${kp.j.error || ''}`);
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

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
