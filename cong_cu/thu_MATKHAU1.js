#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ MATKHAU-1 — App KH đăng nhập bằng MẬT KHẨU · giữ đăng nhập 90 ngày · đổi / xoá mật khẩu → mọi phiên cũ hết hạn ·
 *  đổi PIN cần PIN cũ hoặc vừa xác minh mã 10 phút · quầy "Xoá mật khẩu App" (chủ quán / quản lý)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (main d4f446a9: chưa có cửa mật khẩu, PUT /pin đổi không cần PIN cũ, token 30 ngày). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_MATKHAU1.js
 *
 *  Khuôn thu_KHAPI3.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC). App thử đặt
 *  `trust proxy 1`; IP đổi bằng X-Forwarded-For. Thời gian trôi = lùi cột tao_luc / ký token có `xm` lùi giờ (khoá khách của bài).
 *  Biên thời gian ±5 giây (không ±1): đồng hồ chạy tiếp giữa lúc ghi và lúc kiểm — ±1 đỏ / xanh thất thường (K3).
 *  "Đồng thời gian" kiểm TẤT ĐỊNH: đếm số lần bcrypt.compare được gọi ở mỗi nhánh (bọc hàm của đúng module bcryptjs máy chủ nạp).
 *  So HTTP status + `code`, không dò lời báo (E12) — trừ ca "bốn nhánh sai cùng lời" (so nguyên thân trả).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
// --may-chu <thư mục server>: chạy trên bản sao server/ (+ client/src cạnh nó) — đột biến viec/MATKHAU-1/dot_bien.py.
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT_SRC = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_matkhau1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU,'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_matkhau1_nv_' + Date.now();
const KHOA_KH = 'thu_matkhau1_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_matkhau1';
process.env.GUI_MA_KHACH = 'gia';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
// Mọi dòng máy chủ in ra (console.*) trong lúc gọi được GOM lại để ca M1g soát: không dòng nào chứa mật khẩu / băm.
const nhatKy = [];
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const gom = (...a) => { nhatKy.push(a.map((x) => (typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })())).join(' ')); };
const imLang = () => { console.log = gom; console.error = gom; console.warn = gom; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const NGAY = 86400;
const DANG_GIO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/;

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  // Đếm lần so băm — cùng đối tượng module mà server/ nạp (require('bcryptjs') từ server/ ra đúng node_modules này).
  let soLanSo = 0;
  const soGoc = bcrypt.compare;
  bcrypt.compare = (...a) => { soLanSo++; return soGoc.apply(bcrypt, a); };
  const db = require(path.join(MAY_CHU,'database.js'));
  const { getNow } = require(path.join(MAY_CHU,'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU,'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/customers', require(R('customers.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const guiMa = require(path.join(MAY_CHU,'utils', 'guiMaKhach.js'));
  const pinKhach = require(path.join(MAY_CHU,'utils', 'pinKhach.js'));
  const donThu = require(path.join(MAY_CHU,'utils', 'donThu.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Nhân viên ba vai ──────────────────────────────────────────────────────
  const tkVai = async (role) => {
    if (role !== 'owner') await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['mk1_' + role, role, role]);
    const u = await db.queryOne(role === 'owner' ? "SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1" : 'SELECT id, username FROM pos_users WHERE username = ?', ['mk1_' + role]);
    return { tk: jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' }), ten: u.username };
  };
  const chu = await tkVai('owner'), ql = await tkVai('manager'), nv = await tkVai('staff');

  let soSdt = 0, soIp = 0;
  const sdtMoi = () => '09' + String(41000000 + (++soSdt)).padStart(8, '0');
  const ipMoi = () => `10.9.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}`;
  const daDung = new Set();   // mọi mật khẩu bài gửi — M1g soát log
  // goi(method, url, body, { tk, ip }) → { status, j, tho }
  const goi = async (method, url, body, o = {}) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    headers['X-Forwarded-For'] = o.ip || '10.0.0.1';
    for (const v of [body?.mat_khau, body?.mat_khau_moi, body?.mat_khau_cu]) if (typeof v === 'string' && v.length >= 6) daDung.add(v);   // chuỗi ngắn hơn (vd '123') trùng ngẫu nhiên số trong log
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(tho.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  // OTP-QUAY-2: nhân viên không cấp mã cho số đã có tài khoản (+ trần 30 / ngày) → mã thử lấy qua bước ghi của chủ quán (không kiểm); luật mới khoá ở ca M0
  const capMa = async (sdt) => String((await require(path.join(GOC, 'server', 'utils', 'maKhach.js')).capMaQuay(sdt, 'chu_thu', '127.0.0.1')).ma);
  const xacMinh = (than) => goi('POST', '/kh/dang-nhap/xac-minh', than);
  const khach = (sdt) => db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
  const luc = async (giay) => (await db.queryOne("SELECT strftime('%Y-%m-%dT%H:%M:%S', ?, ?) AS t", [getNow(), `${giay} seconds`])).t;
  // Khách MỚI đăng ký qua mã quầy → { sdt, id, tk (token xác minh: có xm) }
  const dangKy = async (sdt = sdtMoi()) => {
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ten: 'Khách Mật Khẩu', xung_ho: 'chi' });
    return { sdt, id: (await khach(sdt))?.id, tk: r.j.token, r };
  };
  const nhanMaLai = async (sdt) => (await xacMinh({ sdt, ma: await capMa(sdt) })).j.token;   // đăng nhập lại bằng mã → token có xm
  const giaHan = async (tk) => (await goi('POST', '/kh/gia-han', undefined, { tk })).j.token;   // token KHÔNG có xm
  const datMK = (tk, moi, cu, them = {}) => goi('PUT', '/kh/mat-khau', { mat_khau_moi: moi, ...(cu !== undefined ? { mat_khau_cu: cu } : {}), ...them }, { tk });
  const dn = (sdt, mk, ip = ipMoi()) => goi('POST', '/kh/dang-nhap/mat-khau', { sdt, mat_khau: mk }, { ip });
  const datPinApp = (tk, pin, them = {}) => goi('PUT', '/kh/pin', { pin, pin_lai: pin, ...them }, { tk });
  const pv = async (id) => Number((await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [id]))?.phien_so ?? 0);
  const kyXm = async (id, giay) => jwt.sign({ loai: 'kh', id, pv: await pv(id), xm: await luc(giay) }, KHOA_KH, { expiresIn: '1h' });
  const kyCu = (id) => jwt.sign({ loai: 'kh', id }, KHOA_KH, { expiresIn: '30d' });   // token kiểu cũ (trước MATKHAU-1), không pv
  const hanGiay = (tk) => { const t = tk && jwt.decode(tk); return t ? t.exp - t.iat : null; };
  const demSai = async (sdt) => Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE loai = 'mat_khau_sai' AND sdt = ?", [sdt])).n);
  const luiSai = (sdt, giay) => db.run(`UPDATE pos_kh_lan_thu SET tao_luc = strftime('%Y-%m-%dT%H:%M:%S', tao_luc, ?) WHERE loai = 'mat_khau_sai' AND sdt = ?`,
    [`-${giay} seconds`, sdt]);
  // Khách có sẵn mật khẩu → { sdt, id, tk (token sau khi đặt), mk }
  const khachCoMK = async (mk = 'matkhau-' + soSdt + 'x') => {
    const d = await dangKy();
    const r = await datMK(d.tk, mk);
    return { ...d, tk: r.j.token, mk, rDat: r };
  };
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[N] bước nâng cấp chỉ THÊM cột');
  await chay('N', async () => {
    const cot = (await db.query('PRAGMA table_info(pos_customers)')).map((c) => c.name);
    const buoc = fs.readdirSync(path.join(MAY_CHU,'nang_cap')).filter((f) => /^\d{3}_mat_khau_khach\.js$/.test(f));
    k('N1 pos_customers có mat_khau_bam + phien_so (qua bước nâng cấp *_mat_khau_khach.js, đã ghi pos_nang_cap)', cot.includes('mat_khau_bam') && cot.includes('phien_so')
      && buoc.length === 1 && !!(await db.queryOne('SELECT 1 AS co FROM pos_nang_cap WHERE so = ?', [Number((buoc[0] || '0').slice(0, 3))])), `${buoc.join(',')} · ${cot.slice(-4).join(',')}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] luật mật khẩu + lưu băm');
  await chay('A1', async () => {
    const a = await dangKy();
    for (const [nhan, mk] of [['5 ký tự', 'abc12'], ['rỗng', ''], ['không phải chuỗi', 123456], ['null', null], ['111111', '111111'], ['aaaaaa', 'aaaaaa'],
      ['73 byte', 'ab'.repeat(36) + 'c']]) {
      const r = await datMK(a.tk, mk);
      k(`M1a/b/d ${nhan} → 400 MAT_KHAU_YEU`, la(r, 400, 'MAT_KHAU_YEU'), moTa(r));
    }
    const so = a.sdt.slice(1);
    for (const [nhan, mk] of [['= SĐT', a.sdt], ['bỏ số 0 đầu', so], ['84…', '84' + so], ['+84…', '+84' + so]]) {
      const r = await datMK(a.tk, mk);
      k(`M1c ${nhan} → 400 MAT_KHAU_TRUNG_SDT`, la(r, 400, 'MAT_KHAU_TRUNG_SDT'), moTa(r));
    }
    k('M1 các lần bị từ chối không ghi gì (mat_khau_bam vẫn NULL)', !(await khach(a.sdt)).mat_khau_bam);
    // Ngay trên ngưỡng: mỗi ca một khách mới (đặt được = lần đầu)
    for (const [nhan, mk] of [['6 ký tự', 'abc123'], ['111112', '111112'], ['đúng 72 byte', 'ab'.repeat(36)], ['SĐT đổi 1 số', a.sdt.slice(0, -1) + ((Number(a.sdt.slice(-1)) + 1) % 10)]]) {
      const b = await dangKy();
      const r = await datMK(b.tk, nhan === 'SĐT đổi 1 số' ? b.sdt.slice(0, -1) + ((Number(b.sdt.slice(-1)) + 1) % 10) : mk);
      k(`M1a–d ${nhan} → 200`, la(r, 200) && !!r.j.token, moTa(r));
    }
    const c = await khachCoMK('Mật khẩu ổn');
    const hang = await khach(c.sdt);
    k('M1e cột lưu BĂM bcrypt ($2…), không phải chữ thô', String(hang.mat_khau_bam || '').startsWith('$2') && hang.mat_khau_bam !== c.mk && !hang.mat_khau_bam.includes(c.mk));
    const nfd = 'Mật khẩu ổn'.normalize('NFD');
    const r = await dn(c.sdt, nfd);
    k('M1i gõ cùng mật khẩu ở dạng Unicode NFD (bàn phím khác) → vẫn đăng nhập được', la(r, 200), moTa(r));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A2] POST /dang-nhap/mat-khau');
  await chay('A2', async () => {
    const p = await khachCoMK();
    const xm = await dangKy();
    const r = await dn(p.sdt, p.mk);
    const tt = r.j.token && jwt.decode(r.j.token);
    k('M2a đúng → 200, token khách (loai kh, đúng id, KHÔNG xm), khach cùng danh sách trường với xac-minh', la(r, 200) && tt?.loai === 'kh' && tt.id === p.id && !('xm' in tt)
      && JSON.stringify(Object.keys(r.j.khach || {}).sort()) === JSON.stringify(Object.keys(xm.r.j.khach || {}).sort()), moTa(r) + ' ' + JSON.stringify(Object.keys(r.j.khach || {})));
    const t2 = await goi('GET', '/kh/toi', undefined, { tk: r.j.token });
    k('M2a token đăng nhập mật khẩu dùng được (/toi 200)', la(t2, 200), moTa(t2));

    const chuaMK = await dangKy();
    const nhanh = [['SĐT chưa là khách', sdtMoi(), 'matkhau-gi-do'], ['khách chưa có mật khẩu', chuaMK.sdt, 'matkhau-gi-do'],
      ['sai mật khẩu', p.sdt, 'matkhau-sai-roi'], ['mật khẩu rỗng', p.sdt, '']];
    const kq = [];
    for (const [nhan, sdt, mk] of nhanh) {
      const truoc = soLanSo;
      const x = await dn(sdt, mk);
      kq.push({ nhan, x, so: soLanSo - truoc });
    }
    const mau = kq[0].x;
    k('M2b bốn nhánh sai → CÙNG 400 MAT_KHAU_SAI, cùng nguyên thân trả', kq.every(({ x }) => la(x, 400, 'MAT_KHAU_SAI') && x.tho.equals(mau.tho)),
      kq.map(({ nhan, x }) => `${nhan}: ${moTa(x)}`).join(' | '));
    k('M2c mỗi nhánh sai so băm ĐÚNG 1 lần (SĐT không có tài khoản cũng so băm giả — thời gian như nhau)', kq.every(({ so }) => so === 1),
      kq.map(({ nhan, so }) => `${nhan}: ${so}`).join(' | '));
    const sdtSai = await dn('12', 'matkhau-gi-do');
    k('M2 SĐT sai dạng → 400 SDT_KHONG_HOP_LE (chỉ dạng, không đọc khách)', la(sdtSai, 400, 'SDT_KHONG_HOP_LE'), moTa(sdtSai));

    // M2d / M2e / M2f — đếm sai theo SĐT
    const q = await khachCoMK();
    const ipQ = ipMoi();
    for (let i = 0; i < 4; i++) await dn(q.sdt, 'sai-' + i, ipQ);
    const qDung = await dn(q.sdt, q.mk, ipQ);
    k('M2d 4 lần sai rồi đúng → 200', la(qDung, 200), moTa(qDung));
    k('M2g đúng → xoá đếm sai của SĐT (0 dòng)', (await demSai(q.sdt)) === 0, String(await demSai(q.sdt)));
    for (let i = 0; i < 4; i++) await dn(q.sdt, 'sai-lai-' + i, ipQ);
    const qDung2 = await dn(q.sdt, q.mk, ipQ);
    k('M2g sau khi đúng: thêm 4 lần sai nữa vẫn đăng nhập được (đếm đã về 0)', la(qDung2, 200), moTa(qDung2));

    const s = await khachCoMK();
    const ipS = ipMoi();
    const sai5 = [];
    for (let i = 0; i < 5; i++) sai5.push(await dn(s.sdt, 'sai-' + i, ipS));
    const truoc6 = soLanSo;
    const lan6 = await dn(s.sdt, s.mk, ipS);
    k('M2e 5 lần sai đều 400 MAT_KHAU_SAI; lần 6 (dù ĐÚNG) → 429 QUA_NHIEU_LAN, không so băm', sai5.every((x) => la(x, 400, 'MAT_KHAU_SAI')) && la(lan6, 429, 'QUA_NHIEU_LAN')
      && soLanSo === truoc6, sai5.map(moTa).join(',') + ' → ' + moTa(lan6));
    const ipKhac = await dn(s.sdt, s.mk, ipMoi());
    k('M2e khoá theo SĐT: đổi IP vẫn 429', la(ipKhac, 429, 'QUA_NHIEU_LAN'), moTa(ipKhac));
    await luiSai(s.sdt, 895);
    const van = await dn(s.sdt, s.mk, ipS);
    k('M2f 15 phút − 5 giây → vẫn 429', la(van, 429, 'QUA_NHIEU_LAN'), moTa(van));
    await luiSai(s.sdt, 10);
    const mo = await dn(s.sdt, s.mk, ipS);
    k('M2f 15 phút + 5 giây → mở lại, đúng → 200', la(mo, 200), moTa(mo));
    const nhanBill = await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE loai <> 'mat_khau_sai'");
    k('M2 đếm sai mật khẩu ghi loai mat_khau_sai (không lẫn lượt nhận mã bill)', Number(nhanBill.n) === 0, String(nhanBill.n));

    // M2h — 20 lượt đoán cùng lúc
    const t = await khachCoMK();
    const ipT = ipMoi();
    const truocH = soLanSo;
    const ds = await Promise.all(Array.from({ length: 20 }, (_, i) => dn(t.sdt, 'doan-' + i, ipT)));
    const soH = soLanSo - truocH;
    k('M2h 20 lượt sai CÙNG LÚC → chỉ 5 lượt được so (5 × 400, 15 × 429)', soH === 5 && ds.filter((x) => la(x, 400, 'MAT_KHAU_SAI')).length === 5
      && ds.filter((x) => la(x, 429, 'QUA_NHIEU_LAN')).length === 15, `so ${soH} · ${ds.map((x) => x.status).join(',')}`);

    // M2i — trần theo IP: 20 SĐT khác nhau mỗi số sai 1 lần, cùng một IP
    const ipZ = ipMoi();
    const hai = [];
    for (let i = 0; i < 20; i++) hai.push(await dn(sdtMoi(), 'doan-ip', ipZ));
    const sdt21 = sdtMoi();
    const l21 = await dn(sdt21, 'doan-ip', ipZ);
    const l21b = await dn(sdt21, 'doan-ip', ipMoi());
    k('M2i 20 SĐT sai trên một IP → 20 × 400; SĐT thứ 21 cùng IP → 429; IP khác → 400', hai.every((x) => la(x, 400, 'MAT_KHAU_SAI')) && la(l21, 429, 'QUA_NHIEU_LAN')
      && la(l21b, 400, 'MAT_KHAU_SAI'), moTa(l21) + ' / ' + moTa(l21b));
    const ip19 = ipMoi();
    for (let i = 0; i < 19; i++) await dn(sdtMoi(), 'doan-ip', ip19);
    const l20 = await dn(sdtMoi(), 'doan-ip', ip19);
    k('M2i ngay dưới trần: SĐT thứ 20 trên một IP vẫn được so → 400', la(l20, 400, 'MAT_KHAU_SAI'), moTa(l20));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A3] PUT /mat-khau — đặt lần đầu · đổi · quên · phiên cũ hết hạn');
  await chay('A3', async () => {
    const u = await dangKy();
    const tkThuong = await giaHan(u.tk);
    k('A3 token gia hạn KHÔNG mang xm', !!tkThuong && !('xm' in jwt.decode(tkThuong)));
    const d1 = await datMK(tkThuong, 'matkhau-u1');
    k('M3a đặt LẦN ĐẦU, token không xm, không mật khẩu cũ → 200 + token mới', la(d1, 200) && !!d1.j.token, moTa(d1));
    const tkU1 = d1.j.token;
    const cu1 = await goi('GET', '/kh/toi', undefined, { tk: tkThuong });
    k('M3a đặt lần đầu cũng làm phiên cũ hết hạn (token trước → 401)', la(cu1, 401, 'KH_TOKEN_SAI'), moTa(cu1));
    const b = await datMK(tkU1, 'matkhau-u2');
    k('M3b ĐỔI không gửi mật khẩu cũ (token không xm) → 400 CAN_MAT_KHAU_CU', la(b, 400, 'CAN_MAT_KHAU_CU'), moTa(b));
    const c = await datMK(tkU1, 'matkhau-u2', 'sai-roi-nhe');
    k('M3c mật khẩu cũ sai → 400 MAT_KHAU_SAI, tốn 1 lượt đếm sai', la(c, 400, 'MAT_KHAU_SAI') && (await demSai(u.sdt)) === 1, moTa(c) + ' · đếm ' + (await demSai(u.sdt)));
    const yeu = await datMK(tkU1, '123', 'matkhau-u1');
    k('M3 mật khẩu MỚI yếu → MAT_KHAU_YEU, không tốn lượt so mật khẩu cũ', la(yeu, 400, 'MAT_KHAU_YEU') && (await demSai(u.sdt)) === 1, moTa(yeu));
    const d = await datMK(tkU1, 'matkhau-u2', 'matkhau-u1');
    k('M3d mật khẩu cũ đúng → 200 + token mới', la(d, 200) && !!d.j.token, moTa(d));
    const tkU2 = d.j.token;
    const cuToi = await goi('GET', '/kh/toi', undefined, { tk: tkU1 });
    const cuGh = await goi('POST', '/kh/gia-han', undefined, { tk: tkU1 });
    const cuPin = await datPinApp(tkU1, '1234');
    const moi = await goi('GET', '/kh/toi', undefined, { tk: tkU2 });
    k('M3g sau đổi: token cũ → 401 ở /toi, /gia-han, /pin; token mới → 200', la(cuToi, 401, 'KH_TOKEN_SAI') && la(cuGh, 401) && la(cuPin, 401) && la(moi, 200),
      [cuToi, cuGh, cuPin, moi].map(moTa).join(' | '));
    const dnMoi = await dn(u.sdt, 'matkhau-u2'), dnCu = await dn(u.sdt, 'matkhau-u1');
    k('M3h đăng nhập mật khẩu MỚI → 200; mật khẩu CŨ → 400 MAT_KHAU_SAI', la(dnMoi, 200) && la(dnCu, 400, 'MAT_KHAU_SAI'), moTa(dnMoi) + ' / ' + moTa(dnCu));

    const tkMa = await nhanMaLai(u.sdt);
    k('M3e token xác minh mã mang xm dạng giờ VN', DANG_GIO.test(String(jwt.decode(tkMa)?.xm)), String(jwt.decode(tkMa)?.xm));
    const e = await datMK(tkMa, 'matkhau-u3');
    k('M3e QUÊN mật khẩu: vừa đăng nhập bằng mã → đổi KHÔNG cần mật khẩu cũ → 200', la(e, 200), moTa(e));
    const xa = await datMK(await kyXm(u.id, -605), 'matkhau-u4');
    k('M3f xác minh cách đây 10 phút + 5 giây → 400 CAN_MAT_KHAU_CU', la(xa, 400, 'CAN_MAT_KHAU_CU'), moTa(xa));
    const gan = await datMK(await kyXm(u.id, -595), 'matkhau-u4');
    k('M3f xác minh cách đây 10 phút − 5 giây → 200', la(gan, 200), moTa(gan));

    const a = await khachCoMK(), bb = await khachCoMK();
    const bamB = (await khach(bb.sdt)).mat_khau_bam;
    const i = await datMK(a.tk, 'matkhau-a-moi', a.mk, { sdt: bb.sdt, phone: bb.sdt, customer_phone: bb.sdt });
    k('M3i khách A gửi kèm SĐT của B → chỉ A đổi; băm của B nguyên', la(i, 200) && (await khach(bb.sdt)).mat_khau_bam === bamB
      && la(await dn(a.sdt, 'matkhau-a-moi'), 200) && la(await dn(bb.sdt, bb.mk), 200), moTa(i));

    const v = await dangKy();
    const tkV = await giaHan(v.tk);
    const hai = await Promise.all([datMK(tkV, 'matkhau-v-mot'), datMK(tkV, 'matkhau-v-hai')]);
    const bamV = (await khach(v.sdt)).mat_khau_bam;
    const dungMot = hai.filter((x) => la(x, 200)).length;
    k('M3j hai máy cùng ĐẶT LẦN ĐẦU cùng lúc → đúng một 200, máy kia không ghi đè (CAN_MAT_KHAU_CU / 401)', dungMot === 1
      && hai.every((x) => la(x, 200) || la(x, 400, 'CAN_MAT_KHAU_CU') || la(x, 401))
      && bcrypt.compareSync(la(hai[0], 200) ? 'matkhau-v-mot' : 'matkhau-v-hai', bamV || ''), hai.map(moTa).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A4] token 90 ngày; token cũ vẫn chạy');
  await chay('A4', async () => {
    const p = await dangKy();
    const tkGh = await giaHan(p.tk);
    const d = await datMK(tkGh, 'matkhau-90-ngay');
    const l = await dn(p.sdt, 'matkhau-90-ngay');
    const gh2 = await giaHan(l.j.token);
    const ds = [['xac-minh', p.tk], ['gia-han', tkGh], ['PUT /mat-khau', d.j.token], ['dang-nhap/mat-khau', l.j.token], ['gia-han sau đăng nhập', gh2]];
    k('M4a mọi token App cấp ra hạn ĐÚNG 90 ngày', ds.every(([, t]) => hanGiay(t) === 90 * NGAY), ds.map(([n, t]) => `${n}: ${hanGiay(t)}`).join(' | '));
    const q = await dangKy();
    const cu = await goi('GET', '/kh/toi', undefined, { tk: kyCu(q.id) });
    k('M4b (K5) token kiểu CŨ 30 ngày, không pv, khách chưa từng đổi mật khẩu → /toi 200', la(cu, 200), moTa(cu));
    const cuGh = await goi('POST', '/kh/gia-han', undefined, { tk: kyCu(q.id) });
    k('M4b token cũ gia hạn được → token mới 90 ngày', la(cuGh, 200) && hanGiay(cuGh.j.token) === 90 * NGAY, moTa(cuGh));
    const cuSau = await goi('GET', '/kh/toi', undefined, { tk: kyCu(p.id) });
    k('M4b token kiểu cũ của khách ĐÃ đặt mật khẩu → 401 (phiên cũ hết hạn)', la(cuSau, 401, 'KH_TOKEN_SAI'), moTa(cuSau));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A5] GET /toi co_mat_khau');
  await chay('A5', async () => {
    const p = await dangKy();
    const truoc = await goi('GET', '/kh/toi', undefined, { tk: p.tk });
    const d = await datMK(p.tk, 'matkhau-co-chua');
    const sau = await goi('GET', '/kh/toi', undefined, { tk: d.j.token });
    k('M5a co_mat_khau false trước khi đặt, true sau khi đặt', la(truoc, 200) && truoc.j.khach?.co_mat_khau === false && la(sau, 200) && sau.j.khach?.co_mat_khau === true,
      `${truoc.j.khach?.co_mat_khau} → ${sau.j.khach?.co_mat_khau}`);
    const sua = await goi('PUT', '/kh/toi', { ten: 'Tên Mới' }, { tk: d.j.token });
    k('M5b xac-minh và PUT /toi KHÔNG có co_mat_khau (danh sách trắng hồ sơ giữ nguyên)', la(sua, 200) && !('co_mat_khau' in (sua.j.khach || {}))
      && !('co_mat_khau' in (p.r.j.khach || {})), JSON.stringify(Object.keys(sua.j.khach || {})));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1] PUT /pin — đổi PIN cần PIN cũ');
  await chay('B1', async () => {
    const w = await dangKy();
    const tk = await giaHan(w.tk);
    const a = await datPinApp(tk, '1357');
    k('P1a (K5) chưa có PIN, không pin_cu, token không xm → đặt lần đầu 200', la(a, 200) && bcrypt.compareSync('1357', (await khach(w.sdt)).pin_code || ''), moTa(a));
    const b = await datPinApp(tk, '2468');
    k('P1b có PIN, không pin_cu, token không xm → 400 CAN_PIN_CU, PIN nguyên', la(b, 400, 'CAN_PIN_CU') && bcrypt.compareSync('1357', (await khach(w.sdt)).pin_code || ''), moTa(b));
    const f = await datPinApp(tk, '12', { pin_cu: '0000' });
    k('P1f PIN mới sai dạng + pin_cu sai → 400 PIN_KHONG_HOP_LE, KHÔNG tốn lượt PIN', la(f, 400, 'PIN_KHONG_HOP_LE') && Number((await khach(w.sdt)).pin_sai) === 0, moTa(f));
    const c = await datPinApp(tk, '2468', { pin_cu: '0000' });
    k('P1c pin_cu sai → 400 PIN_SAI, pin_sai = 1 (đếm chung của pinKhach)', la(c, 400, 'PIN_SAI') && Number((await khach(w.sdt)).pin_sai) === 1, moTa(c));
    for (let i = 0; i < 4; i++) await datPinApp(tk, '2468', { pin_cu: '0000' });
    const khoa = await datPinApp(tk, '2468', { pin_cu: '1357' });
    k('P1c sai 5 lần → lần sau (dù đúng) 423 PIN_DANG_KHOA', la(khoa, 423, 'PIN_DANG_KHOA'), moTa(khoa));
    await db.run('UPDATE pos_customers SET pin_sai = 0, pin_khoa_den = NULL WHERE phone = ?', [w.sdt]);
    const d = await datPinApp(tk, '2468', { pin_cu: '1357' });
    k('P1d pin_cu đúng → 200, PIN mới', la(d, 200) && bcrypt.compareSync('2468', (await khach(w.sdt)).pin_code || ''), moTa(d));
    // P1g (K5, soát độc lập 29.11): màn App luôn có ô "PIN cũ" → khách CHƯA có PIN gửi kèm pin_cu (bất kỳ) vẫn ĐẶT LẦN ĐẦU được
    const g = await dangKy();
    const lanDauCoCu = await datPinApp(await giaHan(g.tk), '4680', { pin_cu: '0000' });
    k('P1g (K5) chưa có PIN, App gửi kèm pin_cu → vẫn đặt lần đầu 200', la(lanDauCoCu, 200) && bcrypt.compareSync('4680', (await khach(g.sdt)).pin_code || ''), moTa(lanDauCoCu));
    const x = await dangKy(), y = await dangKy();
    await datPinApp(x.tk, '1111'); await datPinApp(y.tk, '2222');
    const bamY = (await khach(y.sdt)).pin_code;
    const e = await datPinApp(x.tk, '3333', { pin_cu: '1111', sdt: y.sdt, phone: y.sdt, customer_phone: y.sdt });
    k('P1e khách A gửi kèm SĐT của B → chỉ PIN A đổi, PIN B nguyên', la(e, 200) && (await khach(y.sdt)).pin_code === bamY
      && bcrypt.compareSync('3333', (await khach(x.sdt)).pin_code || ''), moTa(e));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2] quên PIN — vừa xác minh mã trong 10 phút');
  await chay('B2', async () => {
    const w = await dangKy();
    await datPinApp(w.tk, '1357');
    const tkMa = await nhanMaLai(w.sdt);
    const a = await datPinApp(tkMa, '9753');
    k('P2a xin mã → xác minh → đổi PIN KHÔNG cần PIN cũ → 200', la(a, 200) && bcrypt.compareSync('9753', (await khach(w.sdt)).pin_code || ''), moTa(a));
    k('K5f PIN mới dùng được ở đường trừ tài khoản (pinKhach.kiemPin)', !(await pinKhach.kiemPin(w.sdt, '9753')).loi);
    const xa = await datPinApp(await kyXm(w.id, -605), '8642');
    k('P2b xác minh cách đây 10 phút + 5 giây → 400 CAN_PIN_CU', la(xa, 400, 'CAN_PIN_CU'), moTa(xa));
    const gan = await datPinApp(await kyXm(w.id, -595), '8642');
    k('P2b xác minh cách đây 10 phút − 5 giây → 200', la(gan, 200), moTa(gan));
    const tkGh = await giaHan(tkMa);
    const c = await datPinApp(tkGh, '7531');
    k('P2c token gia hạn từ token xác minh KHÔNG giữ quyền đổi PIN không cần PIN cũ → CAN_PIN_CU', !('xm' in (jwt.decode(tkGh) || { xm: 1 })) && la(c, 400, 'CAN_PIN_CU'), moTa(c));
    const tkMk = (await datMK(tkMa, 'matkhau-quen-pin')).j.token;
    const d = await datPinApp(tkMk, '7531');
    k('P2d token cấp lại sau khi đặt mật khẩu KHÔNG mang xm → CAN_PIN_CU', !('xm' in (jwt.decode(tkMk) || { xm: 1 })) && la(d, 400, 'CAN_PIN_CU'), moTa(d));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] quầy — Xoá mật khẩu App');
  await chay('C', async () => {
    const x = await khachCoMK();
    const xoa = (sdt, tk) => goi('POST', `/pos/customers/phone/${sdt}/xoa-mat-khau`, {}, { tk });
    const a = await xoa(x.sdt, nv.tk);
    k('Q1a nhân viên (staff) → 403, mật khẩu nguyên', la(a, 403) && !!(await khach(x.sdt)).mat_khau_bam, moTa(a));
    const khongTk = await xoa(x.sdt, null);
    k('Q1a không đăng nhập → 401', khongTk.status === 401, moTa(khongTk));
    const pvTruoc = await pv(x.id);
    const b = await xoa(x.sdt, ql.tk);
    const nk = await db.queryOne("SELECT * FROM pos_nhat_ky_pin WHERE phone = ? AND viec = 'xoa_mat_khau_app' ORDER BY id DESC LIMIT 1", [x.sdt]);
    k('Q1b quản lý → 200 da_xoa true, cột NULL, phiên tăng, nhật ký ai bấm + lúc (giờ VN)', la(b, 200) && b.j.da_xoa === true && !(await khach(x.sdt)).mat_khau_bam
      && (await pv(x.id)) === pvTruoc + 1 && nk?.nguoi === ql.ten && DANG_GIO.test(String(nk?.luc)), moTa(b) + ' ' + JSON.stringify(nk));
    const c2 = await goi('GET', '/kh/toi', undefined, { tk: x.tk });
    k('Q2a (C2) token App của khách trước khi xoá → 401', la(c2, 401, 'KH_TOKEN_SAI'), moTa(c2));
    const y = await khachCoMK();
    const gm = await goi('POST', `/pos/customers/phone/${y.sdt}/xoa-mat-khau`, { go_may: true }, { tk: ql.tk });
    k('Q1h FACEID-1: xoá mật khẩu KÈM gỡ máy Face ID mà không có PIN chủ quán → từ chối, mật khẩu còn nguyên', gm.status >= 400 && gm.status < 500 && !!(await khach(y.sdt)).mat_khau_bam, moTa(gm));
    const c = await xoa(y.sdt, chu.tk);
    k('Q1c chủ quán → 200 da_xoa true', la(c, 200) && c.j.da_xoa === true && !(await khach(y.sdt)).mat_khau_bam, moTa(c));
    const z = await dangKy();
    const pvZ = await pv(z.id);
    const dd = await xoa(z.sdt, ql.tk);
    k('Q1d khách chưa có mật khẩu → 200 da_xoa false, phiên KHÔNG đổi (không đăng xuất oan)', la(dd, 200) && dd.j.da_xoa === false && (await pv(z.id)) === pvZ, moTa(dd));
    const kc = await xoa('0999999990', ql.tk);
    k('Q1g SĐT không là khách → 404', kc.status === 404, moTa(kc));
    const sauXoa = await dn(x.sdt, x.mk);
    const tkMa = await nhanMaLai(x.sdt);
    const datLai = await datMK(await giaHan(tkMa), 'matkhau-dat-lai');
    k('Q1e sau xoá: mật khẩu cũ → MAT_KHAU_SAI; đăng nhập bằng mã rồi ĐẶT LẠI như lần đầu → 200', la(sauXoa, 400, 'MAT_KHAU_SAI') && la(datLai, 200), moTa(sauXoa) + ' / ' + moTa(datLai));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M1f–h] không đường nào trả / ghi băm mật khẩu');
  await chay('M1f', async () => {
    const z = await khachCoMK();
    await datPinApp(z.tk, '4321');
    const bam = (await khach(z.sdt)).mat_khau_bam;
    const duong = [['GET /kh/toi', await goi('GET', '/kh/toi', undefined, { tk: z.tk })], ['PUT /kh/toi', await goi('PUT', '/kh/toi', { ten: 'Z' }, { tk: z.tk })],
      ['POST /kh/dang-nhap/mat-khau', await dn(z.sdt, z.mk)], ['POST /kh/gia-han', await goi('POST', '/kh/gia-han', undefined, { tk: z.tk })],
      ['xac-minh', await xacMinh({ sdt: z.sdt, ma: await capMa(z.sdt) })],
      ['GET /pos/customers', await goi('GET', '/pos/customers', undefined, { tk: nv.tk })], ['GET /pos/customers/phone', await goi('GET', `/pos/customers/phone/${z.sdt}`, undefined, { tk: nv.tk })],
      ['GET /pos/customers/:id', await goi('GET', `/pos/customers/${z.id}`, undefined, { tk: ql.tk })],
      ['GET /pos/customers/search', await goi('GET', `/pos/customers/search?q=${z.sdt}`, undefined, { tk: nv.tk })]];
    const lo = duong.filter(([, r]) => r.tho.includes('mat_khau_bam') || (bam && r.tho.includes(bam)));
    k(`M1f ${duong.length} đường (App + quầy) không trả mat_khau_bam / băm`, !!bam && lo.length === 0, lo.map(([t]) => t).join(', ') || duong.map(([t, r]) => `${t} ${r.status}`).join(', '));
    const p = duong[6][1];
    k('Q1f hồ sơ quầy có co_mat_khau = true (quầy biết khách có mật khẩu, không thấy băm)', la(p, 200) && p.j.co_mat_khau === true, JSON.stringify(p.j).slice(0, 120));

    // M1h — nhật ký dọn dữ liệu thử (pos_sync_logs, mọi nhân viên đọc được) che băm mật khẩu
    const d = await khachCoMK();
    const bamD = (await khach(d.sdt)).mat_khau_bam;
    const lk = await donThu.lietKe({ sdt: [d.sdt] });
    const kq = await donThu.donDuLieuThu({ sdt: [d.sdt], go_xac_nhan: donThu.CHU_XAC_NHAN, ma_xac_nhan: lk.ma_xac_nhan }, 'thu_mk1');
    const chup = (await db.query("SELECT details FROM pos_sync_logs WHERE type = 'don_thu_chup'")).map((r) => r.details).join('');
    k('M1h nhật ký dọn dữ liệu thử có hàng khách (đã chụp) mà KHÔNG chứa băm mật khẩu', !kq.loi && chup.includes(d.sdt) && !!bamD && !chup.includes(bamD),
      JSON.stringify(kq).slice(0, 100));

    // Q4 — tệp sao lưu (chủ quán) không có cột băm mật khẩu
    const sl = await goi('GET', '/pos/backup/export/pos_customers', undefined, { tk: chu.tk });
    let hang = [];
    try { const wb = XLSX.read(sl.tho, { type: 'buffer' }); hang = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); } catch { /* không phải xlsx */ }
    const coZ = hang.find((h) => String(h.phone) === z.sdt);
    k('M1j tệp sao lưu bảng khách: có khách (cùng phien_so), KHÔNG có cột mat_khau_bam / băm', sl.status === 200 && !!coZ && !('mat_khau_bam' in coZ)
      && !hang.some((h) => Object.values(h).some((v) => String(v) === bam)), `HTTP ${sl.status} · ${hang.length} dòng · ${coZ ? Object.keys(coZ).length + ' cột' : 'không thấy khách'}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5] luồng hợp lệ KHÔNG bị chặn');
  await chay('K5', async () => {
    const s = sdtMoi();
    await goi('POST', '/kh/dang-nhap/xin-ma', { sdt: s });
    const ma = guiMa.layMaGiaCuoi()?.ma;
    const r = await xacMinh({ sdt: s, ma, ten: 'Khách App', xung_ho: 'anh' });
    k('K5a đăng nhập bằng mã App gửi (xin-ma → xac-minh) như cũ → 200 + token', la(r, 200) && !!r.j.token, moTa(r));
    const toi = await goi('GET', '/kh/toi', undefined, { tk: r.j.token }), diem = await goi('GET', '/kh/diem', undefined, { tk: r.j.token });
    k('K5b khách CHƯA có mật khẩu dùng các cửa token như cũ', la(toi, 200) && la(diem, 200), moTa(toi) + ' / ' + moTa(diem));
    const q = await dangKy();
    const datQ = await goi('POST', '/pos/thanh-toan/pin', { phone: q.sdt, pin: '2580', pin_lai: '2580' }, { tk: nv.tk });
    k('K5e quầy đặt PIN lần đầu cho khách (thanh-toan/pin) → 200', la(datQ, 200), moTa(datQ));
    const xoaQ = await goi('POST', '/pos/thanh-toan/pin/xoa', { phone: q.sdt, ly_do: 'Khách quên PIN' }, { tk: ql.tk });
    k('K5e quầy xoá PIN (quản lý) → 200, rồi App đặt lần đầu không cần PIN cũ', la(xoaQ, 200) && la(await datPinApp(await giaHan(q.tk), '0852'), 200), moTa(xoaQ));
    // K5g: 10 lần sai mật khẩu trong giờ (2 đợt × 5, đợt đầu lùi 16 phút) KHÔNG ăn trần nhận mã bill (NHAN_SDT_GIO 10 / giờ, cùng bảng pos_kh_lan_thu)
    const g = await khachCoMK();
    const ipG = ipMoi();
    for (let i = 0; i < 5; i++) await dn(g.sdt, 'sai-g-' + i, ipG);
    await luiSai(g.sdt, 960);
    for (let i = 0; i < 5; i++) await dn(g.sdt, 'sai-g2-' + i, ipG);
    const nb = await goi('POST', '/kh/nhan-ma-bill', { ma: 'KHONGCO1' }, { tk: g.tk, ip: ipG });
    k('K5g 10 lần sai mật khẩu trong giờ → nhận mã bill KHÔNG bị 429 (đếm riêng loai mat_khau_sai)', (await demSai(g.sdt)) === 10 && nb.status !== 429 && !!nb.j.code,
      `đếm ${await demSai(g.sdt)} · ${moTa(nb)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] mã lỗi + hợp đồng');
  await chay('D', async () => {
    const { thanLoi } = require(path.join(MAY_CHU,'routes', 'kh', 'loi.js'));
    const MOI = ['MAT_KHAU_SAI', 'MAT_KHAU_YEU', 'MAT_KHAU_TRUNG_SDT', 'CAN_MAT_KHAU_CU', 'CAN_PIN_CU'];
    const st = MOI.map((m) => { try { return thanLoi(m).status; } catch { return null; } });
    k('M-D1 năm mã mới có trong loi.js, đều 400', st.every((x) => x === 400), MOI.map((m, i) => `${m}:${st[i]}`).join(' '));
    const hd = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
    const pb = Number((hd.match(/^PHIEN_BAN: (\d+)$/m) || [])[1]);
    const may = hd.slice(hd.indexOf('<!-- HOP_DONG_MAY_DOC -->'), hd.indexOf('<!-- HET HOP_DONG_MAY_DOC -->'));
    const nhatKyHd = hd.slice(hd.lastIndexOf('\n## '));
    k('M-D0 hợp đồng: PHIEN_BAN > 21, phần cuối (nhật ký) có MATKHAU-1, khối máy đọc có 2 cửa mới + 5 mã mới', pb > 21 && nhatKyHd.includes('MATKHAU-1')
      && MOI.every((m) => may.includes(`"${m}"`)) && may.includes('"/dang-nhap/mat-khau"') && may.includes('"/mat-khau"'), `PHIEN_BAN ${pb}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  // [G] nút quầy: gói ĐÚNG file client/src/components/XoaMatKhauApp.jsx bằng esbuild (sẵn có cho vite), React thay bằng bộ hook tối giản (một lượt
  // vẽ), api / thongBaoKho / window.confirm thay bằng vỏ ghi lại lời gọi. Khoá: có nút; huỷ xác nhận → không gọi máy chủ; đồng ý → đúng MỘT lời gọi
  // POST tới cửa quầy, báo xong theo da_xoa. Customers.jsx chỉ vẽ nút khi hasPermission('xoa_pin_khach') — phép tĩnh (máy chủ mới là khoá thật: Q1a).
  muc('[G] nút "Xoá mật khẩu App" ở quầy');
  await chay('G', async () => {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const VO = {
      react: 'const tao = (type, props) => ({ type, props: props || {} }); module.exports = { jsx: tao, jsxs: tao, Fragment: "frag",'
        + ' useState: (d) => [d, () => {}], useRef: (d) => ({ current: d }) };',
      api: 'module.exports = { api: { post: async (duong, than) => { globalThis.__MK_GOI.push(["post", duong, than]); return globalThis.__MK_TRA; } } };',
      bao: 'module.exports = { baoXong: (c) => globalThis.__MK_BAO.push(["xong", c]), baoLoiTu: (v, e) => globalThis.__MK_BAO.push(["loi", v]) };',
    };
    const vo = { name: 'mk1', setup(b) {
      b.onResolve({ filter: /^react(\/jsx-runtime)?$/ }, () => ({ path: 'react', namespace: 'mk1' }));
      b.onResolve({ filter: /utils\/api$/ }, () => ({ path: 'api', namespace: 'mk1' }));
      b.onResolve({ filter: /thongBaoKho(\.js)?$/ }, () => ({ path: 'bao', namespace: 'mk1' }));
      b.onLoad({ filter: /.*/, namespace: 'mk1' }, (a) => ({ loader: 'js', contents: VO[a.path] }));
    } };
    const goi = await esbuild.build({ entryPoints: [path.join(CLIENT_SRC, 'components', 'XoaMatKhauApp.jsx')], bundle: true, write: false, format: 'cjs',
      platform: 'node', jsx: 'automatic', plugins: [vo], logLevel: 'silent' });
    const m = { exports: {} };
    new Function('module', 'exports', goi.outputFiles[0].text)(m, m.exports);
    const khoi = m.exports.default({ sdt: '0912345678' }), nut = khoi?.type === 'button' ? khoi : [].concat(khoi?.props?.children || []).find((x) => x?.type === 'button');
    let xacNhan = false;
    globalThis.window = { confirm: () => { xacNhan = xacNhan === false ? 'hoi' : xacNhan; return globalThis.__MK_DONG_Y; } };
    const bam = async (dongY, tra) => {
      globalThis.__MK_GOI = []; globalThis.__MK_BAO = []; globalThis.__MK_DONG_Y = dongY; globalThis.__MK_TRA = tra; xacNhan = false;
      await nut.props.onClick();
      return { goi: globalThis.__MK_GOI, bao: globalThis.__MK_BAO, hoi: xacNhan === 'hoi' };
    };
    const huy = await bam(false, { success: true, da_xoa: true });
    k('G1 nút vẽ ra <button> có onClick', nut?.type === 'button' && typeof nut.props.onClick === 'function', String(nut?.type));
    k('G2 bấm → HỎI xác nhận; bấm Huỷ → KHÔNG gọi máy chủ', huy.hoi && huy.goi.length === 0, JSON.stringify(huy));
    const ok = await bam(true, { success: true, da_xoa: true });
    k('G3 đồng ý → đúng MỘT POST /customers/phone/<SĐT>/xoa-mat-khau, báo "Đã xoá"', ok.hoi && ok.goi.length === 1 && ok.goi[0][1] === '/customers/phone/0912345678/xoa-mat-khau'
      && ok.bao.length === 1 && ok.bao[0][0] === 'xong' && /Đã xoá/.test(ok.bao[0][1]), JSON.stringify(ok));
    const chua = await bam(true, { success: true, da_xoa: false });
    k('G4 khách chưa có mật khẩu (da_xoa false) → báo "chưa đặt", không báo "Đã xoá"', chua.bao.length === 1 && !/Đã xoá/.test(chua.bao[0][1]), JSON.stringify(chua.bao));
    const kj = fs.readFileSync(path.join(CLIENT_SRC, 'pages', 'Customers.jsx'), 'utf8');
    const dong = kj.split('\n').filter((l) => l.includes('<XoaMatKhauApp'));
    k("G5 Customers.jsx vẽ nút đúng MỘT chỗ, chỉ khi hasPermission('xoa_pin_khach')", dong.length === 1 && dong[0].includes("hasPermission('xoa_pin_khach') &&"), dong.join(' | ') || 'không thấy');
    delete globalThis.window;
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M0] OTP-QUAY-2: khách đã đặt mật khẩu App → nhân viên KHÔNG cấp mã đăng nhập lại (mã quầy mở được đổi mật khẩu không cần mật khẩu cũ)');
  await chay('M0', async () => {
    const z = await dangKy();
    const dat = await datMK(z.tk, 'MatKhau#2468');
    const truoc = Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon = 'quay'", [z.sdt])).n);
    const r = await goi('POST', '/pos/kh/cap-ma', { sdt: z.sdt }, { tk: nv.tk });
    const sau = Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon = 'quay'", [z.sdt])).n);
    k('M0 nhân viên cấp mã cho khách đã có mật khẩu App → 403 SO_DA_CO_TAI_KHOAN, không có mã, không thêm mã quầy dùng được',
      la(dat, 200) && la(r, 403, 'SO_DA_CO_TAI_KHOAN') && r.j.ma === undefined && sau === truoc, `${moTa(dat)} · ${moTa(r)} · mã quầy ${truoc}→${sau}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M1g] log máy chủ không chứa mật khẩu / băm');
  {
    const bams = (await db.query('SELECT mat_khau_bam FROM pos_customers WHERE mat_khau_bam IS NOT NULL').catch(() => [])).map((r) => r.mat_khau_bam);
    const vet = nhatKy.join('\n');
    const loRa = [...daDung].filter((m) => vet.includes(m)).concat(bams.filter((b) => vet.includes(b)));
    k(`M1g ${nhatKy.length} dòng log máy chủ trong bài: không dòng nào chứa mật khẩu đã gửi (${daDung.size}) hay băm (${bams.length})`, daDung.size > 20 && bams.length > 5
      && loRa.length === 0, loRa.slice(0, 3).join(' | '));
  }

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
