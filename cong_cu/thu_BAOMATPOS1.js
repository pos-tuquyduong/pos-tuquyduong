#!/usr/bin/env node
/**
 * THỬ BAO-MAT-POS-1 — tài khoản nhân viên POS: giới hạn gõ sai khi đổi mật khẩu / đặt PIN chủ quán, chỉ chủ quán chạm tài khoản chủ quán,
 * đổi / đặt lại mật khẩu (hoặc đổi vai trò, tắt / bật) thì vé cũ hết, tệp sao lưu không chứa băm mật khẩu nhân viên.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_BAOMATPOS1.js
 *  Router THẬT (auth, users, membership, backup) + middleware thật gắn vào express, kho thử TẠM, gọi qua HTTP thật (khuôn thu_DANGNHAP2.js).
 *  Thời gian giả: lệch Date.now. bcrypt: đếm compare; compareSync / hashSync bị thay bằng hàm NÉM (A1.9 — route phải dùng bản async).
 *  Lỗi CSDL giả: bọc query / queryOne / run của database.js TRƯỚC khi nạp route — câu khớp HONG.mau thì ném lỗi mang chữ BI_MAT.
 *  Bản đột biến: viec/BAO-MAT-POS-1/dot_bien.py chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm rồi chạy bài trong đó.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_baomatpos1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',
    FILE_THU: FILE_KHO,
  },
};
process.env.JWT_SECRET = 'thu_baomatpos1_' + Date.now();
delete process.env.JWT_EXPIRES_IN;

let dat = 0, hong = 0;
const ca = (ten, dung, them) => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them === undefined ? '' : '  — ' + JSON.stringify(them).slice(0, 300)}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');

const DOI_GIO = { ms: 0 };
const dongHoThat = Date.now.bind(Date);
Date.now = () => dongHoThat() + DOI_GIO.ms;
const PHUT = 60 * 1000;
const BI_MAT = 'BI_MAT_NOI_BO_baomatpos1';
const HONG = { mau: null };
const MOC = { truocBam: null };

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const logGoc = console.log;
  console.log = () => {};
  await db.initDatabase();
  console.log = logGoc;

  for (const ten of ['query', 'queryOne', 'run']) {
    const g = db[ten];
    db[ten] = (sql, ...r) => { if (HONG.mau && HONG.mau.test(String(sql))) throw new Error(BI_MAT); return g(sql, ...r); };
  }
  // NHATKY-CAIDAT-1: câu ghi tài khoản / mật khẩu đi trong GIAO DỊCH cùng nhật ký Cài đặt → lỗi giả cả ở query / queryOne / run của giao dịch
  const moTx = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    const tx = await moTx(...a);
    for (const ten of ['query', 'queryOne', 'run']) {
      const g = tx[ten].bind(tx);
      tx[ten] = (sql, ...r) => { if (HONG.mau && HONG.mau.test(String(sql))) throw new Error(BI_MAT); return g(sql, ...r); };
    }
    return tx;
  };
  const mot = (sql, p = []) => db.queryOne(sql, p);

  const tao = async (ten, mk, vaiTro, bat = 1) => Number((await db.run(
    'INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [ten, bcrypt.hashSync(mk, 4), 'Thử ' + ten, vaiTro, bat, '2026-01-01T00:00:00'])).lastInsertRowid);
  const id = {};
  id.admin = Number((await mot("SELECT id FROM pos_users WHERE username = 'admin'")).id);
  for (const t of ['chu2', 'chu3', 'chu4']) id[t] = await tao(t, t + '_mk', 'owner');
  id.chuTat = await tao('chuTat', 'chuTat_mk', 'owner', 0);
  id.ql = await tao('ql', 'ql_mk', 'manager');
  id.nv = await tao('nv', 'nv_mk', 'staff');
  id.s1 = await tao('s1', 's1_mk', 'staff');
  for (let i = 1; i <= 9; i++) id['a' + i] = await tao('a' + i, `a${i}_mk`, 'staff');
  id.cuAdmin = await tao('cu_admin', 'cu_admin_mk', 'admin');   // dữ liệu cũ: vai trò ngoài danh sách (POST trước việc này nhận role tuỳ ý)
  for (let i = 1; i <= 7; i++) id['p' + i] = await tao('p' + i, `p${i}_mk`, 'staff');
  await db.run("UPDATE pos_permissions SET allowed = 1 WHERE role = 'manager' AND permission = 'manage_users'");

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/auth', require(path.join(MAY_CHU, 'routes', 'auth.js')));
  app.use('/api/pos/users', require(path.join(MAY_CHU, 'routes', 'users.js')));
  app.use('/api/pos/membership', require(path.join(MAY_CHU, 'routes', 'membership.js')));
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;

  // bcrypt: route chỉ được dùng bản async — bản sync NÉM (A1.9); compare được đếm; hash có móc gài việc xen giữa (A4.10)
  let soSo = 0;
  const soGoc = bcrypt.compare;
  const bamGoc = bcrypt.hash;
  bcrypt.compare = (...a) => { soSo++; return soGoc.apply(bcrypt, a); };
  bcrypt.hash = async (...a) => { if (MOC.truocBam) { const f = MOC.truocBam; MOC.truocBam = null; await f(); } return bamGoc.apply(bcrypt, a); };
  bcrypt.compareSync = () => { throw new Error('compareSync bị cấm trong route (A1.9)'); };
  bcrypt.hashSync = () => { throw new Error('hashSync bị cấm trong route (A1.9)'); };

  const goi = (method, duong, ve, than, loai) => new Promise((ok, loi) => {
    const body = Buffer.isBuffer(than) ? than : (than === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(than)));
    const headers = { 'Content-Type': loai || 'application/json', 'Content-Length': body.length, 'X-Forwarded-For': '10.9.0.1' };
    if (ve) headers.Authorization = 'Bearer ' + ve;
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers }, (res) => {
      const phan = [];
      res.on('data', (d) => phan.push(d));
      res.on('end', () => {
        const buf = Buffer.concat(phan);
        let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* không phải JSON */ }
        ok({ status: res.statusCode, j, t: buf.toString('utf8'), buf });
      });
    });
    yc.on('error', loi);
    yc.end(body);
  });
  const ve = (uid, them = {}) => jwt.sign({ userId: uid, ...them }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const doiMk = (uid, cu, moi, v) => goi('PUT', '/api/pos/auth/password', v || ve(uid), { current_password: cu, new_password: moi });
  const dangNhap = (ten, mk) => goi('POST', '/api/pos/auth/login', null, { username: ten, password: mk });
  const me = (v) => goi('GET', '/api/pos/auth/me', v);
  const datPin = (uid, matKhau, pin, pinCu) => goi('POST', '/api/pos/membership/pin-chu-quan', ve(uid), { mat_khau: matKhau, pin, pin_lai: pin, pin_cu: pinCu });
  const nd = async (uid) => (await mot('SELECT * FROM pos_users WHERE id = ?', [uid])) || {};   // không còn dòng → {} (bài không sập trên gốc)
  const tt = (r) => `${r.status} ${r.j.code || ''}`;
  const la = (r, s, c) => r.status === s && r.j.code === c;
  const VE = { admin: ve(id.admin), ql: ve(id.ql), nv: ve(id.nv) };

  // Tiến trình CON (A3.12): gửi object vào các trường chữ của users.js. Thiếu phép kiểm thì object rơi xuống tham số SQL và thư viện CSDL làm SẬP
  // cả tiến trình — chạy riêng để tiến trình cha (bài này) vẫn in được kết quả và dòng tổng.
  if (process.argv.includes('--con-object')) {
    const kq = [
      await goi('POST', '/api/pos/users', VE.admin, { username: { x: 1 }, password: 'abcdef' }),
      await goi('POST', '/api/pos/users', VE.admin, { username: 'obj_vt', password: 'abcdef', role: { x: 1 } }),
      await goi('POST', '/api/pos/users', VE.admin, { username: 'obj_ht', password: 'abcdef', display_name: { x: 1 } }),   // tên hiển thị object → bỏ, lấy username
      await goi('PUT', `/api/pos/users/${id.s1}`, VE.admin, { display_name: { x: 1 } }),
      await goi('PUT', `/api/pos/users/${id.s1}`, VE.admin, { role: { x: 1 } }),
    ].map((r) => `${r.status} ${r.j.code || ''}`);
    console.log('KQ_CON ' + JSON.stringify(kq));
    sv.close();
    try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
    process.exit(0);
  }

  // ═══ A1 — PUT /auth/password ═══
  muc('A1 — đổi mật khẩu: 5 lần sai / 15 phút theo TÀI KHOẢN, async, kiểm kiểu, lỗi có code');
  {
    const kq = [];
    for (let i = 0; i < 5; i++) kq.push(await doiMk(id.a1, 'sai_sai', 'moi_123456'));
    ca('A1.1 sai mật khẩu cũ lần 1–5 → 400 MAT_KHAU_SAI', kq.every((r) => la(r, 400, 'MAT_KHAU_SAI')), kq.map(tt));
    const s6 = await doiMk(id.a1, 'sai_sai', 'moi_123456');
    ca('A1.1b lần sai thứ 6 → 429 QUA_NHIEU_LAN', la(s6, 429, 'QUA_NHIEU_LAN'), tt(s6));
    const bamTruoc = (await nd(id.a1)).password;
    const d7 = await doiMk(id.a1, 'a1_mk', 'moi_123456');
    ca('A1.1c lần 7 gõ ĐÚNG vẫn 429, mật khẩu KHÔNG đổi', la(d7, 429, 'QUA_NHIEU_LAN') && (await nd(id.a1)).password === bamTruoc, tt(d7));
    const dn = await dangNhap('a1', 'a1_mk');
    ca('A1.1d đăng nhập bằng mật khẩu cũ vẫn được (bộ đếm đổi mật khẩu tách khỏi /login)', dn.status === 200 && !!dn.j.token, tt(dn));
  }
  {
    const kq = [];
    for (let i = 0; i < 4; i++) kq.push(await doiMk(id.a2, 'sai_sai', 'a2_moi_mk'));
    const d = await doiMk(id.a2, 'a2_mk', 'a2_moi_mk');
    ca('A1.2 ngay dưới ngưỡng: sai 4 lần rồi gõ đúng → 200', kq.every((r) => r.status === 400) && d.status === 200, [kq.map(tt), tt(d)]);
    const kq2 = [];
    for (let i = 0; i < 5; i++) kq2.push(await doiMk(id.a2, 'sai_sai', 'x_123456', d.j.token));   // vé cũ đã hết khi đổi mật khẩu → dùng vé mới
    const s6 = await doiMk(id.a2, 'sai_sai', 'x_123456', d.j.token);
    ca('A1.2b gõ đúng đặt lại bộ đếm: lại được sai đủ 5 lần (400), lần 6 mới 429', kq2.every((r) => la(r, 400, 'MAT_KHAU_SAI')) && la(s6, 429, 'QUA_NHIEU_LAN'), [kq2.map(tt), tt(s6)]);
  }
  {
    // Trần thứ hai của bộ đếm dùng lại (gioiHanDangNhap "IP" = nv#<id>): gõ đúng chỉ trả 1 lượt → tối đa 20 lần sai / 15 phút dù xen lần đúng
    let v = ve(id.a9), mk = 'a9_mk';
    const dung = [];
    for (let vong = 1; vong <= 4; vong++) {
      for (let i = 0; i < 4; i++) await doiMk(id.a9, 'sai_sai', 'x_123456', v);
      const moi = `a9_mk_${vong}`;
      const r = await doiMk(id.a9, mk, moi, v);
      dung.push(tt(r));
      if (r.j.token) { v = r.j.token; mk = moi; }
    }
    const sai5 = [];
    for (let i = 0; i < 4; i++) sai5.push(await doiMk(id.a9, 'sai_sai', 'x_123456', v));
    const cuoi = await doiMk(id.a9, mk, 'a9_mk_5', v);
    ca('A1.2c 4 vòng (4 sai + 1 đúng) → 200 cả 4; vòng 5: 4 sai vẫn 400, lần gõ ĐÚNG thứ 25 → 429 (trần 20 lần sai / 15 phút)',
      dung.every((x) => x === '200 ') && sai5.every((r) => la(r, 400, 'MAT_KHAU_SAI')) && la(cuoi, 429, 'QUA_NHIEU_LAN'), [dung, sai5.map(tt), tt(cuoi)]);
  }
  {
    for (let i = 0; i < 6; i++) await doiMk(id.a3, 'sai_sai', 'a3_moi_mk');
    DOI_GIO.ms = 14 * PHUT + 30 * 1000;
    const gan = await doiMk(id.a3, 'a3_mk', 'a3_moi_mk');
    DOI_GIO.ms = 15 * PHUT;
    const het = await doiMk(id.a3, 'a3_mk', 'a3_moi_mk');
    DOI_GIO.ms = 0;
    ca('A1.3 còn 30 giây (ngay dưới 15 phút) → vẫn 429', la(gan, 429, 'QUA_NHIEU_LAN'), tt(gan));
    ca('A1.3b đủ 15 phút → thử lại được: gõ đúng → 200', het.status === 200, tt(het));
  }
  {
    const truoc = soSo;
    const kq = await Promise.all(Array.from({ length: 8 }, () => doiMk(id.a4, 'sai_sai', 'a4_moi_mk')));
    const n400 = kq.filter((r) => la(r, 400, 'MAT_KHAU_SAI')).length;
    const n429 = kq.filter((r) => la(r, 429, 'QUA_NHIEU_LAN')).length;
    ca('A1.4 8 yêu cầu sai gửi CÙNG LÚC → đúng 5 cái 400, 3 cái 429', n400 === 5 && n429 === 3, kq.map(tt));
    ca('A1.4b chỉ đúng 5 lần bcrypt.compare thật sự chạy (giữ lượt TRƯỚC khi so)', soSo - truoc === 5, soSo - truoc);
  }
  {
    const r1 = await doiMk(id.a5, { $ne: 1 }, 'a5_moi_mk');
    const r2 = await doiMk(id.a5, 123456, 'a5_moi_mk');
    ca('A1.5 mật khẩu cũ là object / số → 400 YEU_CAU_KHONG_HOP_LE (không 500)', la(r1, 400, 'YEU_CAU_KHONG_HOP_LE') && la(r2, 400, 'YEU_CAU_KHONG_HOP_LE'), [tt(r1), tt(r2)]);
    const r3 = await doiMk(id.a5, 'a5_mk', '12345');
    ca('A1.5b mật khẩu mới 5 ký tự → 400 MAT_KHAU_YEU', la(r3, 400, 'MAT_KHAU_YEU'), tt(r3));
    const r4 = await doiMk(id.a5, 'a5_mk', { length: 9 });
    ca('A1.5c mật khẩu mới là object {length: 9} → 400 YEU_CAU_KHONG_HOP_LE', la(r4, 400, 'YEU_CAU_KHONG_HOP_LE'), tt(r4));
    const r5 = await doiMk(id.a5, 'a5_mk', 'a'.repeat(73));
    const r6 = await doiMk(id.a5, 'a5_mk', 'á'.repeat(37));
    ca('A1.5d mật khẩu mới 73 byte (73 chữ thường / 37 chữ có dấu = 74 byte) → 400 MAT_KHAU_YEU', la(r5, 400, 'MAT_KHAU_YEU') && la(r6, 400, 'MAT_KHAU_YEU'), [tt(r5), tt(r6)]);
    const r7 = await doiMk(id.a5, 'a5_mk', 'a'.repeat(72));
    ca('A1.5e 72 byte → 200 (sau 6 yêu cầu sai dạng: kiểm dạng KHÔNG tốn lượt)', r7.status === 200, tt(r7));
    const r8 = await doiMk(id.a5, 'a'.repeat(72), 'b23456', r7.j.token);
    ca('A1.5f mật khẩu mới đúng 6 ký tự → 200', r8.status === 200, tt(r8));
  }
  {
    HONG.mau = /UPDATE pos_users SET password/;
    const r = await doiMk(id.a6, 'a6_mk', 'a6_moi_mk');
    HONG.mau = null;
    ca('A1.6 lỗi CSDL → 500 LOI_MAY_CHU, thân KHÔNG chứa chữ lỗi nội bộ', la(r, 500, 'LOI_MAY_CHU') && !r.t.includes(BI_MAT), [r.status, r.t.slice(0, 120)]);
    // NHATKY-CAIDAT-1: câu ghi nhật ký Cài đặt CÙNG giao dịch với câu đổi mật khẩu — nó hỏng thì cả lượt huỷ (mật khẩu cũ giữ nguyên)
    const bamTruoc = (await mot('SELECT password FROM pos_users WHERE id = ?', [id.a6]))?.password;
    HONG.mau = /INSERT INTO pos_nhat_ky_cai_dat/;
    const rNk = await doiMk(id.a6, 'a6_mk', 'a6_moi_mk');
    HONG.mau = null;
    const bamSau = (await mot('SELECT password FROM pos_users WHERE id = ?', [id.a6]))?.password;
    ca('A1.6t lỗi ở câu ghi nhật ký Cài đặt → 500 LOI_MAY_CHU, không lộ; mật khẩu KHÔNG đổi (cùng giao dịch)',
      la(rNk, 500, 'LOI_MAY_CHU') && !rNk.t.includes(BI_MAT) && !!bamTruoc && bamSau === bamTruoc, [rNk.status, rNk.t.slice(0, 80), bamSau === bamTruoc]);
    HONG.mau = /FROM pos_users WHERE id/;
    const m = await me(ve(id.a6));
    HONG.mau = null;
    ca('A1.6b lỗi CSDL lúc xác thực vé (middleware) → 500 LOI_MAY_CHU, không lộ chữ lỗi nội bộ', la(m, 500, 'LOI_MAY_CHU') && !m.t.includes(BI_MAT), [m.status, m.t.slice(0, 120)]);
    HONG.mau = /SELECT permission, allowed FROM pos_permissions/;
    const m2 = await me(ve(id.a6));
    HONG.mau = /FROM pos_permissions WHERE role = \? AND permission = \?/;
    const q = await goi('GET', '/api/pos/users', VE.ql);
    HONG.mau = null;
    ca('A1.6c lỗi CSDL ở /auth/me và ở kiểm quyền (checkPermission) → 500 LOI_MAY_CHU, không lộ',
      la(m2, 500, 'LOI_MAY_CHU') && !m2.t.includes(BI_MAT) && la(q, 500, 'LOI_MAY_CHU') && !q.t.includes(BI_MAT), [m2.status, m2.t.slice(0, 80), q.status, q.t.slice(0, 80)]);
  }
  {
    for (let i = 0; i < 5; i++) await doiMk(id.a7, 'sai_sai', 'a7_moi_mk');
    const b = await doiMk(id.a8, 'a8_mk', 'a8_moi_mk');
    ca('A1.8 đếm theo TÀI KHOẢN: a7 sai 5 lần, a8 (cùng IP) đổi mật khẩu vẫn 200', b.status === 200, tt(b));
    const c = await doiMk(id.a7, 'a7_mk', 'a7_moi_mk');
    ca('A1.8b a7 lần 6 (đúng) vẫn 429 dù a8 vừa đúng', la(c, 429, 'QUA_NHIEU_LAN'), tt(c));
  }

  // ═══ A2 — PIN chủ quán dùng CHUNG bộ đếm ═══
  muc('A2 — đặt PIN chủ quán: mật khẩu sai đi qua cùng bộ đếm A1');
  const pinBam = async () => (await mot('SELECT pin_bam FROM pos_pin_chu_quan WHERE id = 1'))?.pin_bam || null;
  {
    const kq = [];
    for (let i = 0; i < 5; i++) kq.push(await datPin(id.chu3, 'sai_sai', '1234'));
    const s6 = await datPin(id.chu3, 'sai_sai', '1234');
    ca('A2.1 cửa PIN: sai mật khẩu 5 lần → 400 MAT_KHAU_SAI, lần 6 → 429 QUA_NHIEU_LAN', kq.every((r) => la(r, 400, 'MAT_KHAU_SAI')) && la(s6, 429, 'QUA_NHIEU_LAN'), [kq.map(tt), tt(s6)]);
    const d7 = await datPin(id.chu3, 'chu3_mk', '1234');
    ca('A2.1b lần 7 gõ ĐÚNG mật khẩu vẫn 429, PIN KHÔNG được đặt', la(d7, 429, 'QUA_NHIEU_LAN') && !(await pinBam()), tt(d7));
  }
  {
    for (let i = 0; i < 3; i++) await doiMk(id.chu4, 'sai_sai', 'chu4_moi_mk');
    for (let i = 0; i < 2; i++) await datPin(id.chu4, 'sai_sai', '1234');
    const p = await datPin(id.chu4, 'chu4_mk', '1234');
    const m = await doiMk(id.chu4, 'chu4_mk', 'chu4_moi_mk');
    ca('A2.2 CHUNG bộ đếm: 3 sai ở đổi mật khẩu + 2 sai ở PIN → lần kế ở CẢ HAI cửa → 429', la(p, 429, 'QUA_NHIEU_LAN') && la(m, 429, 'QUA_NHIEU_LAN'), [tt(p), tt(m)]);
  }
  {
    const d = await datPin(id.admin, 'admin123', '1234');
    ca('A2.3 K5 đặt PIN lần đầu (mật khẩu đúng) → 200', d.status === 200 && !!(await pinBam()), tt(d));
    const kq = [];
    for (let i = 0; i < 5; i++) kq.push(await datPin(id.admin, 'admin123', '5678', '9999'));
    const s6 = await datPin(id.admin, 'admin123', '5678', '9999');
    ca('A2.3b hành vi PIN giữ nguyên: PIN cũ sai 5 lần → 400 PIN_CHU_QUAN_SAI, lần 6 → 423 PIN_CHU_QUAN_KHOA (mật khẩu đúng không bị khoá oan)',
      kq.every((r) => la(r, 400, 'PIN_CHU_QUAN_SAI')) && la(s6, 423, 'PIN_CHU_QUAN_KHOA'), [kq.map(tt), tt(s6)]);
  }

  // ═══ A3 — users.js: tài khoản chủ quán chỉ chủ quán chạm ═══
  muc('A3 — quản lý có manage_users KHÔNG chạm được tài khoản chủ quán; vai trò đúng danh sách; không tự đổi vai trò');
  const p = (uid, than, v) => goi('PUT', `/api/pos/users/${uid}`, v, than);
  const datLai = (uid, mk, v) => goi('PUT', `/api/pos/users/${uid}/password`, v, { new_password: mk });
  const taoNv = (than, v) => goi('POST', '/api/pos/users', v, than);
  const xoa = (uid, v) => goi('DELETE', `/api/pos/users/${uid}`, v);
  const coTen = async (ten) => !!(await mot('SELECT id FROM pos_users WHERE username = ?', [ten]));
  {
    const r = await taoNv({ username: 'ql_tao_chu', password: 'abcdef', role: 'owner' }, VE.ql);
    ca('A3.1 quản lý tạo người role owner → 403 CHI_CHU_QUAN, không có dòng mới', la(r, 403, 'CHI_CHU_QUAN') && !(await coTen('ql_tao_chu')), tt(r));
  }
  {
    const a = await p(id.ql, { role: 'owner' }, VE.ql);
    const b = await p(id.s1, { role: 'owner' }, VE.ql);
    const c = await p(id.chu2, { role: 'staff' }, VE.ql);
    ca('A3.2 quản lý nâng chính mình lên owner → 403, vẫn manager', a.status === 403 && (await nd(id.ql)).role === 'manager', tt(a));
    ca('A3.2b quản lý nâng nhân viên lên owner → 403 CHI_CHU_QUAN, vẫn staff', la(b, 403, 'CHI_CHU_QUAN') && (await nd(id.s1)).role === 'staff', tt(b));
    ca('A3.2c quản lý hạ owner phụ → 403 CHI_CHU_QUAN, vẫn owner', la(c, 403, 'CHI_CHU_QUAN') && (await nd(id.chu2)).role === 'owner', tt(c));
  }
  {
    const bam = (await nd(id.admin)).password;
    const a = await datLai(id.admin, 'hack123', VE.ql);
    ca('A3.3 quản lý đặt lại mật khẩu chủ quán → 403 CHI_CHU_QUAN, băm không đổi', la(a, 403, 'CHI_CHU_QUAN') && (await nd(id.admin)).password === bam, tt(a));
    const b = await p(id.chu2, { display_name: 'bị sửa' }, VE.ql);
    const c = await p(id.chu2, { is_active: false }, VE.ql);
    const u = await nd(id.chu2);
    ca('A3.3b quản lý sửa tên / tắt owner → 403 CHI_CHU_QUAN, không đổi', la(b, 403, 'CHI_CHU_QUAN') && la(c, 403, 'CHI_CHU_QUAN') && u.display_name === 'Thử chu2' && u.is_active === 1, [tt(b), tt(c)]);
    const d = await xoa(id.chu2, VE.ql);
    const e = await xoa(id.admin, VE.ql);
    ca('A3.3c quản lý xoá owner (kể cả khi còn owner đã tắt) → 403 CHI_CHU_QUAN, còn nguyên', la(d, 403, 'CHI_CHU_QUAN') && la(e, 403, 'CHI_CHU_QUAN') && !!(await nd(id.chu2)).id && !!(await nd(id.admin)).id, [tt(d), tt(e)]);
  }
  {
    const kq = [];
    // Vai trò kiểu object KHÔNG đưa vào bài: thiếu phép kiểm thì object rơi xuống câu INSERT và thư viện CSDL sập CẢ tiến trình (đột biến
    // BV-VAI-TRO-LA-TAO lần 1) — bài sập không đếm là bắt. Ba chuỗi lạ dưới đây đủ để đột biến bỏ kiểm ĐỎ (dòng được tạo).
    for (const [i, vt] of [['admin'], ['OWNER'], ['']].map((v, i) => [i, v[0]])) kq.push(await taoNv({ username: 'vtla' + i, password: 'abcdef', role: vt }, VE.admin));
    let khongTao = true;
    for (let i = 0; i < 3; i++) if (await coTen('vtla' + i)) khongTao = false;
    ca('A3.4 tạo với vai trò lạ (admin / OWNER / rỗng) → 400 VAI_TRO_KHONG_HOP_LE, không có dòng', kq.every((r) => la(r, 400, 'VAI_TRO_KHONG_HOP_LE')) && khongTao, kq.map(tt));
    const s = await p(id.s1, { role: 'admin' }, VE.admin);
    ca('A3.4b sửa vai trò thành "admin" → 400 VAI_TRO_KHONG_HOP_LE, vẫn staff', la(s, 400, 'VAI_TRO_KHONG_HOP_LE') && (await nd(id.s1)).role === 'staff', tt(s));
    const c = await p(id.cuAdmin, { display_name: 'Tên mới', role: 'admin' }, VE.admin);
    ca('A3.4c K5 dữ liệu cũ: tài khoản vai trò ngoài danh sách sửa tên (màn gửi lại role cũ) → 200', c.status === 200 && (await nd(id.cuAdmin)).display_name === 'Tên mới', tt(c));
    const { spawnSync } = require('child_process');
    const con = spawnSync(process.execPath, [__filename, '--con-object'], { cwd: GOC, encoding: 'utf8', timeout: 120000 });
    const kqCon = JSON.parse((String(con.stdout).match(/KQ_CON (.*)/) || [])[1] || 'null');
    ca('A3.12 object ở username / role → 400, display_name object khi TẠO → 201 (dùng username), khi SỬA → 400; máy chủ KHÔNG sập (tiến trình con)',
      con.status === 0 && JSON.stringify(kqCon) === JSON.stringify(['400 YEU_CAU_KHONG_HOP_LE', '400 VAI_TRO_KHONG_HOP_LE', '201 ', '400 YEU_CAU_KHONG_HOP_LE', '400 VAI_TRO_KHONG_HOP_LE']),
      [con.status, con.signal, kqCon, String(con.stderr).slice(-200)]);
  }
  {
    const a = await p(id.admin, { role: 'staff' }, VE.admin);
    ca('A3.5 chủ quán tự hạ mình (còn owner khác) → 403 KHONG_TU_DOI_VAI_TRO, vẫn owner', la(a, 403, 'KHONG_TU_DOI_VAI_TRO') && (await nd(id.admin)).role === 'owner', tt(a));
    const b = await p(id.admin, { display_name: 'Chủ quán', role: 'owner' }, VE.admin);
    ca('A3.5b K5 chủ quán sửa tên mình, màn gửi kèm role = owner (không đổi) → 200', b.status === 200 && (await nd(id.admin)).display_name === 'Chủ quán', tt(b));
    const c = await p(id.ql, { role: 'staff' }, VE.ql);
    ca('A3.5c quản lý tự đổi manager → staff → 403 KHONG_TU_DOI_VAI_TRO', la(c, 403, 'KHONG_TU_DOI_VAI_TRO') && (await nd(id.ql)).role === 'manager', tt(c));
    const d = await p(id.ql, { display_name: 'QL', role: 'manager' }, VE.ql);
    ca('A3.5d K5 quản lý sửa tên mình (role không đổi) → 200', d.status === 200, tt(d));
  }
  {
    const a = await taoNv({ username: 'ql_nv1', password: 'abcdef', role: 'staff' }, VE.ql);
    const b = await taoNv({ username: 'ql_ql1', password: 'abcdef', role: 'manager' }, VE.ql);
    const c = await taoNv({ username: 'ql_nv2', password: 'abcdef', display_name: 'NV2' }, VE.ql);
    ca('A3.6 K5 quản lý tạo staff → 201; tạo manager → 403 KHONG_DU_QUYEN (BAO-MAT-POS-3: vai trò quản trị chỉ chủ quán trao), không có dòng',
      a.status === 201 && la(b, 403, 'KHONG_DU_QUYEN') && !(await coTen('ql_ql1')), [tt(a), tt(b)]);
    ca('A3.6b K5 tạo không gửi role → 201, role mặc định staff', c.status === 201 && c.j.user?.role === 'staff', [tt(c), c.j.user]);
    const u = a.j.user?.id;
    const kq = [await p(u, { display_name: 'A', role: 'staff' }, VE.ql), await p(u, { is_active: false }, VE.ql)];   // BAO-MAT-POS-3: bỏ staff↔manager (chỉ chủ quán)
    const tat = (await nd(u)).is_active;
    kq.push(await p(u, { is_active: true }, VE.ql), await datLai(u, 'moi123', VE.ql), await xoa(c.j.user?.id, VE.ql));
    ca('A3.6c K5 quản lý sửa tên, tắt / bật, đặt lại mật khẩu, xoá nhân viên thường → 200', kq.every((r) => r.status === 200) && tat === 0 && (await nd(u)).is_active === 1, kq.map(tt));
  }
  {
    const a = await taoNv({ username: 'chu5', password: 'abcdef', role: 'owner' }, VE.admin);
    const u = a.j.user?.id;
    const kq = [await p(u, { role: 'staff' }, VE.admin), await p(u, { role: 'owner' }, VE.admin), await datLai(u, 'moi123', VE.admin), await xoa(u, VE.admin)];
    ca('A3.7 K5 chủ quán: tạo owner, hạ / nâng owner phụ, đặt lại mật khẩu, xoá → 201/200', a.status === 201 && kq.every((r) => r.status === 200), [tt(a), ...kq.map(tt)]);
  }
  {
    HONG.mau = /INSERT INTO pos_users/;
    const r = await taoNv({ username: 'loi500', password: 'abcdef', role: 'staff' }, VE.admin);
    HONG.mau = null;
    ca('A3.9 lỗi CSDL ở users.js → 500 LOI_MAY_CHU, thân KHÔNG chứa chữ lỗi nội bộ', la(r, 500, 'LOI_MAY_CHU') && !r.t.includes(BI_MAT), [r.status, r.t.slice(0, 120)]);
  }
  {
    const a = await goi('GET', '/api/pos/users', VE.nv);
    const b = await taoNv({ username: 'nv_tao', password: 'abcdef' }, VE.nv);
    ca('A3.10 nhân viên không có manage_users → 403 PERMISSION_DENIED như cũ', la(a, 403, 'PERMISSION_DENIED') && la(b, 403, 'PERMISSION_DENIED'), [tt(a), tt(b)]);
  }
  {
    const a = await taoNv({ username: 'mk_obj', password: { length: 9 } }, VE.admin);
    const b = await taoNv({ username: 'mk_73', password: 'a'.repeat(73) }, VE.admin);
    const c = await taoNv({ username: 'mk_72', password: 'a'.repeat(72) }, VE.admin);
    ca('A3.11 tạo nhân viên: mật khẩu object / 73 byte → 400, 72 byte → 201', a.status === 400 && b.status === 400 && c.status === 201 && !(await coTen('mk_obj')), [tt(a), tt(b), tt(c)]);
    const d = await datLai(id.s1, { length: 9 }, VE.admin);
    const e = await datLai(id.s1, 'a'.repeat(73), VE.admin);
    const f = await datLai(id.s1, 'a'.repeat(72), VE.admin);
    ca('A3.11b đặt lại mật khẩu: object / 73 byte → 400, 72 byte → 200', d.status === 400 && e.status === 400 && f.status === 200, [tt(d), tt(e), tt(f)]);
  }

  // ═══ A4 — số phiên ═══
  muc('A4 — đổi / đặt lại mật khẩu, đổi vai trò, tắt / bật → vé cũ 401; vé cũ không pv vẫn chạy');
  {
    const t0 = ve(id.p1);
    const r = await doiMk(id.p1, 'p1_mk', 'p1_moi_mk', t0);
    const cu = await me(t0);
    const moi = r.j.token ? await me(r.j.token) : { status: 0, j: {} };
    ca('A4.1 tự đổi mật khẩu → vé cũ 401 INVALID_TOKEN', r.status === 200 && la(cu, 401, 'INVALID_TOKEN'), [tt(r), tt(cu)]);
    ca('A4.1b vé MỚI trả trong thân dùng được (máy đang dùng không bị đăng xuất)', moi.status === 200, tt(moi));
    const g = r.j.token ? jwt.decode(r.j.token) : {};
    const dn = await dangNhap('p1', 'p1_moi_mk');
    const gd = dn.j.token ? jwt.decode(dn.j.token) : {};
    const ps = Number((await nd(id.p1)).phien_so);
    ca('A4.9 vé mới + vé đăng nhập mang pv = phien_so hiện tại (1)', ps === 1 && g.pv === 1 && gd.pv === 1 && (await me(dn.j.token)).status === 200, [ps, g.pv, gd.pv]);
  }
  {
    const t0 = ve(id.p2);
    const r = await datLai(id.p2, 'p2_dat_lai', VE.admin);
    const cu = await me(t0);
    const dn = await dangNhap('p2', 'p2_dat_lai');
    ca('A4.2 chủ quán đặt lại mật khẩu → vé cũ của người đó 401; đăng nhập mật khẩu mới → vé dùng được',
      r.status === 200 && la(cu, 401, 'INVALID_TOKEN') && dn.status === 200 && (await me(dn.j.token)).status === 200, [tt(r), tt(cu), tt(dn)]);
  }
  {
    const t3 = ve(id.p3);
    const r = await p(id.p3, { role: 'manager' }, VE.admin);
    const c3 = await me(t3);
    ca('A4.3 đổi vai trò → vé cũ 401', r.status === 200 && la(c3, 401, 'INVALID_TOKEN'), [tt(r), tt(c3)]);
    const t4 = ve(id.p4);
    const a = await p(id.p4, { is_active: false }, VE.admin);
    const b = await p(id.p4, { is_active: true }, VE.admin);
    const c4 = await me(t4);
    ca('A4.3b tắt rồi bật lại (gửi đúng thân màn: { is_active }) → vé trước khi tắt 401 (không sống lại)', a.status === 200 && b.status === 200 && la(c4, 401, 'INVALID_TOKEN'), [tt(a), tt(b), tt(c4)]);
  }
  {
    const t5 = ve(id.p5);
    const a = await p(id.p5, { display_name: 'Tên mới', role: 'staff' }, VE.admin);
    const b = await p(id.p5, { is_active: true }, VE.admin);
    const c = await me(t5);
    ca('A4.4 K5 chỉ sửa tên (thân màn: display_name + role không đổi) / bật khi đang bật → vé VẪN 200', a.status === 200 && b.status === 200 && c.status === 200, [tt(a), tt(b), tt(c)]);
  }
  {
    const a = await me(ve(id.p6));
    const b = await me(ve(id.p6, { pv: 0 }));
    const c = await me(ve(id.p6, { pv: 3 }));
    ca('A4.5 vé kiểu cũ không pv / pv 0 → 200 (không đăng xuất cả quán khi gộp)', a.status === 200 && b.status === 200, [tt(a), tt(b)]);
    ca('A4.5b vé mang pv khác phien_so → 401 INVALID_TOKEN', la(c, 401, 'INVALID_TOKEN'), tt(c));
    const k = Object.keys(a.j.user || {}).sort().join(',');
    // QUYEN-THEM-1 (LUAT §6.7 — danh sách trắng thêm trường phiếu ghi): quyen_them = quyền thêm của CHÍNH người gọi ([] khi không có)
    ca('A4.7 /auth/me trả ĐÚNG 6 trường (không password / phien_so / pin_duyet_bam)', k === 'display_name,id,is_active,quyen_them,role,username', k);
  }
  {
    const t0 = ve(id.p7);
    MOC.truocBam = async () => { await datLai(id.p7, 'chu_dat_lai', VE.admin); };
    const r = await doiMk(id.p7, 'p7_mk', 'p7_tu_doi', t0);
    MOC.truocBam = null;
    const cu = await me(t0);
    const dn = await dangNhap('p7', 'chu_dat_lai');
    ca('A4.10 chủ quán đặt lại xen giữa lúc p7 so xong và lúc ghi → p7 nhận 409 THU_LAI, không có vé mới; vé cũ 401; mật khẩu của chủ quán thắng',
      la(r, 409, 'THU_LAI') && !r.j.token && la(cu, 401, 'INVALID_TOKEN') && dn.status === 200, [tt(r), tt(cu), tt(dn)]);
  }

  // ═══ A3.8 — luật owner cuối (sau A2 / A4: tắt hết owner phụ) ═══
  muc('A3.8 — không hạ / tắt owner cuối (kể cả is_active: 0 / "0")');
  {
    for (const t of ['chu2', 'chu3', 'chu4']) await p(id[t], { is_active: false }, VE.admin);
    const kq = [];
    for (const v of [0, '0', false, 'false', '']) kq.push(await p(id.admin, { is_active: v }, VE.admin));   // mỗi giá trị "tắt" của docBat một lần
    ca('A3.8 tắt owner đang bật cuối cùng bằng 0 / "0" / false / "false" / "" → 400 cả năm, vẫn bật', kq.every((r) => r.status === 400) && (await nd(id.admin)).is_active === 1, kq.map(tt));
    const h = await p(id.admin, { role: 'staff' }, VE.admin);
    // owner cuối không ai khác hạ được (người gọi là owner đang bật khác thì đã ≥ 2 owner) — chỉ còn tự hạ, bị luật "không tự đổi vai trò" chặn TRƯỚC
    ca('A3.8b owner đang bật cuối tự hạ mình → 403 KHONG_TU_DOI_VAI_TRO (chặn trước luật owner cuối), vẫn owner',
      la(h, 403, 'KHONG_TU_DOI_VAI_TRO') && (await nd(id.admin)).role === 'owner', tt(h));
  }

  // ═══ B — sao lưu (Q7) ═══
  muc('B — tệp sao lưu không chứa băm mật khẩu nhân viên; trang Tài khoản nhân viên không khôi phục bằng tệp');
  {
    const r = await goi('GET', '/api/pos/backup/export/pos_users', VE.admin);
    let cot = [];
    try { const wb = XLSX.read(r.buf, { type: 'buffer' }); const s = wb.SheetNames.find((n) => n !== '_Metadata'); cot = Object.keys(XLSX.utils.sheet_to_json(wb.Sheets[s])[0] || {}); } catch { /* không phải xlsx */ }
    ca('B1 xuất bảng nhân viên: có cột username, KHÔNG có cột password', r.status === 200 && cot.includes('username') && !cot.includes('password'), [r.status, cot]);
    HONG.mau = /FROM pos_users ORDER BY/;
    const h = await goi('GET', '/api/pos/backup/export/pos_users', VE.admin);
    HONG.mau = null;
    ca('B3 lỗi CSDL khi xuất sao lưu → 500 LOI_MAY_CHU, không lộ chữ lỗi nội bộ', la(h, 500, 'LOI_MAY_CHU') && !h.t.includes(BI_MAT), [h.status, h.t.slice(0, 120)]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ id: 999, username: 'tu_file', password: 'x', display_name: 'Từ tệp', role: 'owner', is_active: 1 }]), 'Tài khoản nhân viên');
    const tep = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const b = '----thubaomat' + dongHoThat();
    const than = Buffer.concat([Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="sao_luu.xlsx"\r\nContent-Type: application/octet-stream\r\n\r\n`), tep, Buffer.from(`\r\n--${b}--\r\n`)]);
    const soTruoc = Number((await mot('SELECT COUNT(*) AS n FROM pos_users')).n);
    const kp = await goi('POST', '/api/pos/backup/restore', VE.admin, than, `multipart/form-data; boundary=${b}`);
    const soSau = Number((await mot('SELECT COUNT(*) AS n FROM pos_users')).n);
    const trang = (kp.j.results || []).find((m) => m.table === 'pos_users') || {};
    ca('B2 khôi phục tệp có trang "Tài khoản nhân viên" → trang đó BỎ QUA (NHAN_VIEN_KHONG_KHOI_PHUC), bảng nhân viên không đổi, không có người từ tệp',
      kp.status === 200 && trang.status === 'skipped' && trang.code === 'NHAN_VIEN_KHONG_KHOI_PHUC' && soSau === soTruoc && !(await coTen('tu_file')),
      [tt(kp), trang, soTruoc, soSau]);
  }

  // ═══ A4.8 / A4.6 — bước nâng cấp 045; máy chưa chạy bước (cuối bài: xoá cột) ═══
  muc('A4.8 / A4.6 — bước 045 và máy chưa có cột');
  {
    const buoc = await mot("SELECT ten FROM pos_nang_cap WHERE so = 45");
    const sao = await mot("SELECT name FROM sqlite_master WHERE type = 'table' AND name = '_sao_luu_045_pos_users'");
    const lai = await require(path.join(MAY_CHU, 'nang_cap', 'chay.js')).chayNangCap({ beginTransaction: db.beginTransaction, query: db.query });
    ca('A4.8 bước 045_phien_nhan_vien đã chạy, chép bảng sao lưu trước khi thêm cột; chạy lại không hỏng', buoc?.ten === '045_phien_nhan_vien' && !!sao && lai.hong === null, [buoc, sao, lai]);
    let xoaDuoc = true;
    try { await db.run('ALTER TABLE pos_users DROP COLUMN phien_so'); } catch { xoaDuoc = false; }
    const a = await me(ve(id.admin));
    const b = await me(ve(id.admin, { pv: 0 }));
    const dn = await dangNhap('admin', 'admin123');
    ca('A4.6 K5 kho CHƯA có cột phien_so (bước 045 chưa chạy): vé cũ / pv 0 vẫn 200, đăng nhập vẫn được',
      xoaDuoc && a.status === 200 && b.status === 200 && dn.status === 200 && (await me(dn.j.token)).status === 200, [xoaDuoc, tt(a), tt(b), tt(dn)]);
  }

  // ═══ S — không còn bcrypt đồng bộ; nối vào bộ kiểm ═══
  muc('S / I — mã nguồn + nối vào bộ kiểm');
  {
    const sync = ['server/routes/auth.js', 'server/routes/users.js', 'server/utils/pinChuQuan.js']
      .filter((f) => /bcrypt\.(compareSync|hashSync)\(/.test(doc(f).split('\n').filter((l) => !/BAM_GIA = bcrypt\.hashSync/.test(l)).join('\n')));
    ca('A1.9 không route nào so / băm mật khẩu bằng bcrypt đồng bộ (trừ băm giả lúc nạp module)', sync.length === 0, sync);
    ca('I1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_BAOMATPOS1\.js'\)/.test(doc('kiem_tra_truoc_khi_giao.js')));
  }

  bcrypt.compare = soGoc;
  bcrypt.hash = bamGoc;
  Date.now = dongHoThat;
  sv.close();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log('✗ sập: ' + (e && e.stack || e)); process.exit(2); });
