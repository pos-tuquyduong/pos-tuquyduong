#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ ANH-MON-2 — ảnh món 1000 × 1000 (≤ 200 KB, không phóng ảnh nhỏ, tự hạ chất lượng) + `co_pin` ở GET /api/kh/toi (hợp đồng v25)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (CO_ANH 400, chưa có coDich / vòng hạ chất lượng, trần 120 KB, /toi chưa có co_pin). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_ANHMON2.js [--may-chu <thư mục server>]
 *  (--may-chu: bản sao đột biến của viec/ANH-MON-2/dot_bien.py; giao diện đọc <may-chu>/../client/src)
 *
 *  [A][B] dựng client/src/pages/Kho/anh.js THẬT bằng esbuild (chỉ thay utils/api bằng khối rỗng) rồi chạy thuNhoAnh với canvas + createImageBitmap GIẢ:
 *         toBlob trả kích thước định sẵn theo chất lượng → vòng hạ chất lượng và cỡ đích đo được bằng số, không dò chuỗi mã.
 *  [E]    khuôn thu_MATKHAU1.js: database.js thật + libsql thật trên file kho TẠM; khách đăng ký qua mã quầy, token thật.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_anhmon2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_anhmon2_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_anhmon2_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_anhmon2';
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
const KB = 1024;
const TRAN = 200 * KB;   // số cứng Ở ĐÂY là cố ý: bài khoá đúng con số chủ quán chốt (30.11), không đọc lại từ code

/** Dựng anh.js thật → module { CO_ANH, ANH_MON, ANH_HOA_DON, coDich, thuNhoAnh, … }. */
async function dungAnh() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tep = path.join(CLIENT, 'pages', 'Kho', 'anh.js');
  const kq = await esbuild.build({
    entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'khong-api', setup(b) {
      b.onResolve({ filter: /utils\/api$/ }, () => ({ path: 'api', namespace: 'rong' }));
      b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: 'export const api = {};', loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

/** Canvas + createImageBitmap giả: ảnh gốc rong × cao; toBlob trả { type, size: kichTheoMuc(chất lượng) }; webpDuoc=false → máy trả PNG khi xin WebP. */
function dungCanh(rong, cao, kichTheoMuc, webpDuoc = true) {
  const cv = { width: 0, height: 0, goi: [], ve: null,
    getContext: () => ({ drawImage: (...a) => { cv.ve = a.slice(1); } }),
    toBlob: (cb, kieu, q) => { cv.goi.push([kieu, q]); cb({ type: kieu === 'image/webp' && !webpDuoc ? 'image/png' : kieu, size: kichTheoMuc(q) }); } };
  globalThis.createImageBitmap = async () => ({ width: rong, height: cao, close() {} });
  globalThis.document = { createElement: () => cv };
  return cv;
}
const lonHon = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function main() {
  const A = await dungAnh();
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  const tep = {};

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Quầy thu nhỏ — 1000 × 1000, không phóng ảnh nhỏ');
  await chay('A', async () => {
    k('A1 CO_ANH = 1000 (ảnh món)', A.CO_ANH === 1000 && A.ANH_MON && A.ANH_MON.canh === 1000 && A.ANH_MON.vuong === true && A.ANH_MON.webp === true, String(A.CO_ANH));
    k('A2 coDich: 3000×2000 → 1000 · 2000×3000 → 1000 · 1001×1500 → 1000', typeof A.coDich === 'function' && A.coDich(3000, 2000, 1000) === 1000 && A.coDich(2000, 3000, 1000) === 1000 && A.coDich(1001, 1500, 1000) === 1000,
      typeof A.coDich === 'function' ? [A.coDich(3000, 2000, 1000), A.coDich(2000, 3000, 1000), A.coDich(1001, 1500, 1000)].join(',') : 'chưa có hàm coDich');
    k('A3 coDich KHÔNG phóng: 640×480 → 480 · 999×2000 → 999 (ngay dưới 1000) · 1000×1000 → 1000 (đúng ngưỡng)',
      typeof A.coDich === 'function' && A.coDich(640, 480, 1000) === 480 && A.coDich(999, 2000, 1000) === 999 && A.coDich(1000, 1000, 1000) === 1000,
      typeof A.coDich === 'function' ? [A.coDich(640, 480, 1000), A.coDich(999, 2000, 1000), A.coDich(1000, 1000, 1000)].join(',') : 'chưa có hàm coDich');
    // thuNhoAnh thật: ảnh 3000 × 2000 → canvas 1000 × 1000, cắt giữa cạnh ngắn (2000) bắt đầu từ x = 500
    let cv = dungCanh(3000, 2000, () => 50 * KB);
    await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('A4 ảnh 3000×2000 → canvas 1000×1000, cắt vuông giữa (nguồn x500 y0 2000×2000 → đích 1000×1000)', cv.width === 1000 && cv.height === 1000 && lonHon(cv.ve, [500, 0, 2000, 2000, 0, 0, 1000, 1000]),
      `${cv.width}×${cv.height} · ${JSON.stringify(cv.ve)}`);
    cv = dungCanh(640, 480, () => 50 * KB);
    await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('A5 ảnh 640×480 → canvas 480×480 (KHÔNG phóng lên 1000), cắt giữa (nguồn x80 y0 480×480 → đích 480×480)', cv.width === 480 && cv.height === 480 && lonHon(cv.ve, [80, 0, 480, 480, 0, 0, 480, 480]),
      `${cv.width}×${cv.height} · ${JSON.stringify(cv.ve)}`);
    cv = dungCanh(3000, 2000, () => 5 * 1024 * KB);   // K5 — luồng hợp lệ: ảnh hoá đơn KHÔNG đổi (1280, JPEG 0,6, không vòng hạ chất lượng dù nặng)
    const hd = await A.thuNhoAnh(tep, A.ANH_HOA_DON).catch(() => null);   // ném lỗi → hd null → ca A6 tự báo đỏ (không để cả mục sập)
    k('A6 ảnh HOÁ ĐƠN không đổi: 3000×2000 → 1280×853, MỘT lần JPEG 0,6, nặng bao nhiêu cũng không bị vòng hạ chất lượng chặn', cv.width === 1280 && cv.height === 853
      && lonHon(cv.goi, [['image/jpeg', 0.6]]) && !!hd && hd.size === 5 * 1024 * KB && A.CANH_HOA_DON === 1280 && A.CHAT_LUONG_HOA_DON === 0.6, `${cv.width}×${cv.height} · ${JSON.stringify(cv.goi)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Trần dung lượng — hạ chất lượng 0,7 → 0,6 → 0,5 → 0,4, dừng ở bản ĐẦU TIÊN ≤ trần');
  await chay('B', async () => {
    const MUC = [0.7, 0.6, 0.5, 0.4];
    const kichTheo = (bang) => (q) => bang[q];
    k('B1 hằng số: chất lượng đầu 0,7; mức hạ đúng [0,6 · 0,5 · 0,4]; trần máy khách = 200 KB = trần máy chủ GIOI_HAN_ANH',
      A.CHAT_LUONG_ANH === 0.7 && A.ANH_MON.chatLuong === 0.7 && lonHon(A.ANH_MON.ha, [0.6, 0.5, 0.4]) && A.ANH_MON.tran === TRAN
      && require(path.join(MAY_CHU, 'utils', 'anhMon.js')).GIOI_HAN_ANH === TRAN, JSON.stringify({ q: A.ANH_MON.chatLuong, ha: A.ANH_MON.ha, tran: A.ANH_MON.tran }));
    let cv = dungCanh(3000, 2000, kichTheo({ 0.7: 150 * KB, 0.6: 100 * KB, 0.5: 80 * KB, 0.4: 60 * KB }));
    let b = await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('B2 bản 0,7 đã ≤ trần → lấy ngay, chỉ MỘT lần toBlob (WebP 0,7)', !!b && b.size === 150 * KB && lonHon(cv.goi, [['image/webp', 0.7]]), JSON.stringify(cv.goi));
    cv = dungCanh(3000, 2000, kichTheo({ 0.7: 250 * KB, 0.6: 210 * KB, 0.5: 190 * KB, 0.4: 100 * KB }));
    b = await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('B3 0,7 → 250 KB · 0,6 → 210 KB · 0,5 → 190 KB: dừng ở 0,5, KHÔNG gọi mức 0,4', !!b && b.size === 190 * KB && lonHon(cv.goi.map((g) => g[1]), [0.7, 0.6, 0.5]), JSON.stringify(cv.goi));
    cv = dungCanh(3000, 2000, kichTheo({ 0.7: TRAN, 0.6: 1, 0.5: 1, 0.4: 1 }));
    b = await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('B4 ranh giới: đúng 200 KB ở 0,7 → nhận (≤, không phải <), không hạ thêm', !!b && b.size === TRAN && cv.goi.length === 1, JSON.stringify(cv.goi));
    cv = dungCanh(3000, 2000, kichTheo({ 0.7: TRAN + 1, 0.6: TRAN, 0.5: 1, 0.4: 1 }));
    b = await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('B5 ranh giới: 200 KB + 1 ở 0,7 → hạ; đúng 200 KB ở 0,6 → nhận, dừng', !!b && b.size === TRAN && lonHon(cv.goi.map((g) => g[1]), [0.7, 0.6]), JSON.stringify(cv.goi));
    cv = dungCanh(3000, 2000, kichTheo({ 0.7: 300 * KB, 0.6: 280 * KB, 0.5: 260 * KB, 0.4: 201 * KB }));
    const loi = await A.thuNhoAnh(tep, A.ANH_MON).then(() => null, (e) => e);
    k('B6 cả 4 mức đều > trần → báo lỗi (nêu "200 KB"), thử đủ 4 mức, không trả ảnh quá cỡ', !!loi && /200 KB/.test(loi.message) && cv.goi.length === 4, `${loi && loi.message} · ${cv.goi.length} lần`);
    cv = dungCanh(3000, 2000, kichTheo({ 0.7: 250 * KB, 0.6: 190 * KB, 0.5: 1, 0.4: 1 }), false);
    b = await A.thuNhoAnh(tep, A.ANH_MON).catch(() => null);
    k('B7 máy không ra WebP (trả PNG) → JPEG, vẫn hạ chất lượng được: 0,7 → 250 KB · 0,6 → 190 KB → JPEG 190 KB', !!b && b.type === 'image/jpeg' && b.size === 190 * KB && cv.goi.every((g, i) => i === 0 || g[0] === 'image/jpeg' || g[1] === 0.7),
      `${b && b.type} ${b && b.size} · ${JSON.stringify(cv.goi)}`);
    const sp = (() => { try { return fs.readFileSync(path.join(CLIENT, 'pages', 'Kho', 'SanPham.jsx'), 'utf8'); } catch { return ''; } })();
    k('B8 màn Sản phẩm vẫn thu nhỏ qua thuNhoAnh(tep, ANH_MON) và KHÔNG còn số cứng 400 / 120 KB', /thuNhoAnh\(tep, ANH_MON\)/.test(sp) && !/\b400\b/.test(sp) && !/120 KB/.test(sp), sp.length ? '' : 'không đọc được SanPham.jsx');
    k('B9 cả bốn mức nằm trong danh sách một chỗ (MUC thử = [0,7 · 0,6 · 0,5 · 0,4])', lonHon([A.ANH_MON.chatLuong, ...A.ANH_MON.ha], MUC));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] Máy chủ — trần 200 KB (ranh giới thử ở thu_ANHMON1.js [C])');
  await chay('S', async () => {
    const an = require(path.join(MAY_CHU, 'utils', 'anhMon.js'));
    k('S1 GIOI_HAN_ANH = 200 × 1024; trần ảnh hoá đơn phiếu GIOI_HAN_ANH_PHIEU vẫn 400 × 1024 (không đụng)', an.GIOI_HAN_ANH === TRAN && an.GIOI_HAN_ANH_PHIEU === 400 * KB, `${an.GIOI_HAN_ANH} · ${an.GIOI_HAN_ANH_PHIEU}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const vai = async (role) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['am2_' + role, role, role]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', ['am2_' + role]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkNv = await vai('staff'), tkQl = await vai('manager');
  let soSdt = 0;
  const sdtMoi = () => '09' + String(52000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, tk) => {
    const headers = { 'X-Forwarded-For': '10.7.7.7' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = Buffer.from(await r.arrayBuffer()).toString('utf8');
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const dangKy = async () => {
    const sdt = sdtMoi();
    const ma = String((await goi('POST', '/pos/kh/cap-ma', { sdt }, tkNv)).j.ma);
    const r = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma, ten: 'Khách Pin Thử', xung_ho: 'chi' });
    return { sdt, tk: r.j.token, khach: r.j.khach || {} };
  };
  const toi = (tk, q = '') => goi('GET', '/kh/toi' + q, undefined, tk);
  const datPin = (tk, pin) => goi('PUT', '/kh/pin', { pin, pin_lai: pin }, tk);
  const xoaPinQuay = (sdt) => goi('POST', '/pos/thanh-toan/pin/xoa', { phone: sdt, ly_do: 'Khách quên PIN' }, tkQl);

  muc('[E] GET /api/kh/toi có khach.co_pin — theo PIN của CHÍNH khách token');
  await chay('E', async () => {
    const b = await dangKy();   // B đăng ký TRƯỚC (id nhỏ hơn) rồi A — để đột biến "đọc theo khách khác" lộ ra ở cả hai chiều
    const a = await dangKy();
    const r0 = await toi(a.tk);
    k('E1 khách chưa đặt PIN → 200, khach.co_pin === false (đúng kiểu boolean, không undefined)', r0.status === 200 && r0.j.khach && r0.j.khach.co_pin === false, `HTTP ${r0.status} · ${JSON.stringify(r0.j.khach && r0.j.khach.co_pin)}`);
    const dp = await datPin(a.tk, '4826');
    const r1 = await toi(a.tk);
    k('E2 đặt PIN qua PUT /pin → /toi co_pin === true', dp.status === 200 && r1.j.khach && r1.j.khach.co_pin === true, `PUT ${dp.status} · ${JSON.stringify(r1.j.khach && r1.j.khach.co_pin)}`);
    const rb = await toi(b.tk);
    k('E3 B (chưa PIN) trong lúc A đã có PIN → co_pin false: đọc theo khách của token, không lẫn khách khác', rb.status === 200 && rb.j.khach.co_pin === false, JSON.stringify(rb.j.khach && rb.j.khach.co_pin));
    const lech = await toi(b.tk, `?sdt=${a.sdt}&phone=${a.sdt}&id=1`);
    k('E4 B gửi sdt / phone / id của A trong tham số → vẫn là PIN của B (false), không theo tham số', lech.status === 200 && lech.j.khach.sdt === b.sdt && lech.j.khach.co_pin === false, JSON.stringify(lech.j.khach));
    await datPin(b.tk, '7391');
    const xoa = await xoaPinQuay(a.sdt);
    const r2 = await toi(a.tk), rb2 = await toi(b.tk);
    k('E5 quầy xoá PIN của A → A co_pin false; B (vừa đặt PIN) co_pin true', xoa.status === 200 && r2.j.khach.co_pin === false && rb2.j.khach.co_pin === true,
      `xoá ${xoa.status} · A ${r2.j.khach.co_pin} · B ${rb2.j.khach.co_pin}`);
    const sach = JSON.stringify(rb2.j) + rb2.tho;
<<<<<<< HEAD
    k('E6 câu trả KHÔNG chứa pin_code / pin_sai / pin_khoa_den / chuỗi băm ($2…) / chính PIN; khoá khach chỉ thêm đúng co_pin so với trước',
      !/pin_code|pin_sai|pin_khoa_den|\$2[aby]?\$|7391/.test(sach) && Object.keys(rb2.j.khach).sort().join(',') === 'co_mat_khau,co_pin,dia_chi,dong_y_phien_ban,hang,ngay_sinh,ngay_tao,qr,sdt,so_du_vi,ten,xung_ho', Object.keys(rb2.j.khach).join(','));   // DONG-Y-1 (LUAT §6.7): thêm dong_y_phien_ban
=======
    k('E6 câu trả KHÔNG chứa pin_code / pin_sai / pin_khoa_den / chuỗi băm ($2…) / chính PIN; khoá khach chỉ thêm đúng co_pin so với trước (VI-QUA-1 thêm qua_chao_mung, HO-SO-2 thêm email, gioi_tinh, GIOI-THIEU-1 thêm gioi_thieu)',
      !/pin_code|pin_sai|pin_khoa_den|\$2[aby]?\$|7391/.test(sach) && Object.keys(rb2.j.khach).sort().join(',') === 'co_mat_khau,co_pin,dia_chi,email,gioi_thieu,gioi_tinh,hang,ngay_sinh,ngay_tao,qr,qua_chao_mung,sdt,so_du_vi,ten,xung_ho', Object.keys(rb2.j.khach).join(','));
>>>>>>> origin/main
    // K5 — dữ liệu CŨ: pin_code lưu thô (không băm $2…) = CHƯA đặt (pinKhach.js laBam) → co_pin phải false, không được "true" chỉ vì cột có chữ
    await db.run("UPDATE pos_customers SET pin_code = '1234' WHERE phone = ?", [a.sdt]);
    const cu = await toi(a.tk);
    k('E7 K5 dữ liệu cũ: pin_code thô "1234" (không băm) → co_pin false (cùng vị từ laBam với hồ sơ quầy)', cu.status === 200 && cu.j.khach.co_pin === false, JSON.stringify(cu.j.khach && cu.j.khach.co_pin));
    await db.run("UPDATE pos_customers SET pin_code = '' WHERE phone = ?", [a.sdt]);
    const rong = await toi(a.tk);
    k('E8 K5: pin_code rỗng → co_pin false; các trường cũ (sdt, qr, co_mat_khau) vẫn đủ', rong.status === 200 && rong.j.khach.co_pin === false && rong.j.khach.sdt === a.sdt && typeof rong.j.khach.qr === 'string' && rong.j.khach.co_mat_khau === false, JSON.stringify(rong.j.khach));
    const kt = await toi(null);
    k('E9 không token → 401 KH_TOKEN_SAI (cửa vẫn cần token)', kt.status === 401 && kt.j.code === 'KH_TOKEN_SAI', `HTTP ${kt.status} ${kt.j.code}`);
    const sua = await goi('PUT', '/kh/toi', { ten: 'Khách Sửa Tên' }, b.tk);
    k('E10 K5 danh sách trắng hồ sơ giữ nguyên: câu trả của xác minh và PUT /toi KHÔNG có co_pin (chỉ GET /toi có)', sua.status === 200 && !('co_pin' in (sua.j.khach || {})) && !('co_pin' in b.khach) && !('co_pin' in a.khach),
      JSON.stringify(Object.keys(sua.j.khach || {})));
  });

  sv.close();
  ket();
}

function ket() {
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
