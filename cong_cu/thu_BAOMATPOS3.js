#!/usr/bin/env node
/**
 * THỬ BAO-MAT-POS-3 — vai trò quản trị (manager, hoặc vai trò có manage_users / manage_permissions) chỉ chủ quán trao, đặt lại mật khẩu, tắt,
 * xoá, đổi tên, hạ; không ai đặt lại mật khẩu của chính mình qua đường quản trị; 8 chỗ lỗi 500 không lộ chữ lỗi nội bộ; màn Nhân viên ẩn nút.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_BAOMATPOS3.js
 *  Khuôn thu_BAOMATPOS1.js: router THẬT (auth, users, membership) + middleware thật, kho thử TẠM, gọi qua HTTP thật. Lỗi CSDL giả: bọc
 *  query / queryOne / run của database.js TRƯỚC khi nạp route — câu khớp HONG.mau thì ném lỗi mang chữ BI_MAT.
 *  Màn: dựng client/src/pages/Settings.jsx THẬT bằng esbuild (mọi import thay bằng khối rỗng) rồi gọi hàm anNutTaiKhoan.
 *  Bản đột biến: viec/BAO-MAT-POS-3/dot_bien.py chép server/ + client/src/ + cong_cu/ ra thư mục tạm rồi chạy bài trong đó.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_baomatpos3_'));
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
process.env.JWT_SECRET = 'thu_baomatpos3_' + Date.now();
delete process.env.JWT_EXPIRES_IN;

let dat = 0, hong = 0;
const ca = (ten, dung, them) => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them === undefined ? '' : '  — ' + JSON.stringify(them).slice(0, 300)}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const BI_MAT = 'BI_MAT_NOI_BO_baomatpos3';
const HONG = { mau: null };

/** Dựng Settings.jsx thật → exports (mọi import khác thay bằng khối rỗng — chỉ gọi hàm thuần). Lỗi dựng → { loi }. */
async function dungManCaiDat() {
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const tep = path.join(GOC, 'client', 'src', 'pages', 'Settings.jsx');
    const kq = await esbuild.build({
      entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', jsx: 'transform',
      plugins: [{ name: 'rong', setup(b) {
        b.onResolve({ filter: /.*/ }, (a) => (a.kind === 'entry-point' ? undefined : { path: a.path, namespace: 'rong' }));
        b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ loader: 'js',
          contents: 'const f = () => null; module.exports = new Proxy(f, { get: (t, k) => (k === "__esModule" ? undefined : f) });' }));
      } }],
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    return mo.exports;
  } catch (e) { return { loi: String(e && e.message || e).slice(0, 200) }; }
}

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const logGoc = console.log;
  const errGoc = console.error;
  console.log = () => {};
  await db.initDatabase();
  console.log = logGoc;

  for (const ten of ['query', 'queryOne', 'run']) {
    const g = db[ten];
    db[ten] = (sql, ...r) => { if (HONG.mau && HONG.mau.test(String(sql))) throw new Error(BI_MAT); return g(sql, ...r); };
  }
  // NHATKY-CAIDAT-1: lưu "Ai được làm gì" đi trong GIAO DỊCH cùng nhật ký Cài đặt → lỗi giả cả ở query / queryOne / run của giao dịch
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
  const tao = async (ten, vaiTro) => Number((await db.run(
    'INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)',
    [ten, bcrypt.hashSync(ten + '_mk', 4), 'Thử ' + ten, vaiTro, '2026-01-01T00:00:00'])).lastInsertRowid);
  const id = {};
  id.admin = Number((await mot("SELECT id FROM pos_users WHERE username = 'admin'")).id);
  for (const t of ['ql', 'ql2', 'ql3', 'ql4', 'ql5', 'qlmk']) id[t] = await tao(t, 'manager');
  for (const t of ['nv', 'nv2', 'nv3', 'nv4', 'nv5', 'nv6', 'nvmk']) id[t] = await tao(t, 'staff');
  id.chu2 = await tao('chu2', 'owner');   // T2.1 dùng chủ quán phụ: bản gốc đổi mật khẩu → admin vẫn dùng được ở T3.6
  const quyen = (vai, q, bat) => db.run('UPDATE pos_permissions SET allowed = ? WHERE role = ? AND permission = ?', [bat ? 1 : 0, vai, q]);
  await quyen('manager', 'manage_users', 1);

  const app = express();
  app.use(express.json());
  app.use('/api/pos/auth', require(path.join(MAY_CHU, 'routes', 'auth.js')));
  app.use('/api/pos/users', require(path.join(MAY_CHU, 'routes', 'users.js')));
  app.use('/api/pos/membership', require(path.join(MAY_CHU, 'routes', 'membership.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;

  const goi = (method, duong, ve, than) => new Promise((ok, loi) => {
    const body = than === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(than));
    const headers = { 'Content-Type': 'application/json', 'Content-Length': body.length };
    if (ve) headers.Authorization = 'Bearer ' + ve;
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers }, (res) => {
      const phan = [];
      res.on('data', (d) => phan.push(d));
      res.on('end', () => {
        const t = Buffer.concat(phan).toString('utf8');
        let j = {}; try { j = JSON.parse(t); } catch { /* không phải JSON */ }
        ok({ status: res.statusCode, j, t });
      });
    });
    yc.on('error', loi);
    yc.end(body);
  });
  // vé mang pv = phien_so hiện tại (đổi vai trò / tắt tăng phien_so → vé cũ 401)
  const ve = async (uid) => jwt.sign({ userId: uid, pv: Number((await mot('SELECT phien_so FROM pos_users WHERE id = ?', [uid])).phien_so) || 0 },
    process.env.JWT_SECRET, { expiresIn: '1h' });
  const nd = async (uid) => (await mot('SELECT * FROM pos_users WHERE id = ?', [uid])) || {};
  const coTen = async (ten) => !!(await mot('SELECT id FROM pos_users WHERE username = ?', [ten]));
  const tt = (r) => `${r.status} ${r.j.code || ''}`;
  const la = (r, s, c) => r.status === s && r.j.code === c;
  const KDQ = 'KHONG_DU_QUYEN';
  const taoNv = async (than, ai) => goi('POST', '/api/pos/users', await ve(ai), than);
  const sua = async (uid, than, ai) => goi('PUT', `/api/pos/users/${uid}`, await ve(ai), than);
  const datLai = async (uid, mk, ai) => goi('PUT', `/api/pos/users/${uid}/password`, await ve(ai), { new_password: mk });
  const xoa = async (uid, ai) => goi('DELETE', `/api/pos/users/${uid}`, await ve(ai));

  // ═══ A1 — tạo / nâng vai trò quản trị ═══
  muc('A1 — người không phải chủ quán không tạo / nâng ai lên vai trò quản trị');
  {
    const r = await taoNv({ username: 't11', password: 'abcdef', role: 'manager' }, id.ql);
    ca('T1.1 quản lý tạo tài khoản manager → 403 KHONG_DU_QUYEN, không có dòng mới', la(r, 403, KDQ) && !(await coTen('t11')), tt(r));
  }
  {
    const pv = (await nd(id.nv)).phien_so;
    const r = await sua(id.nv, { role: 'manager' }, id.ql);
    const u = await nd(id.nv);
    ca('T1.2 quản lý nâng staff → manager → 403 KHONG_DU_QUYEN, vẫn staff, phien_so không tăng', la(r, 403, KDQ) && u.role === 'staff' && u.phien_so === pv, tt(r));
  }
  {
    await quyen('staff', 'manage_permissions', 1);
    const r = await taoNv({ username: 't13', password: 'abcdef', role: 'staff' }, id.ql);
    await quyen('staff', 'manage_permissions', 0);
    ca('T1.3 staff đang có manage_permissions: quản lý tạo staff → 403 KHONG_DU_QUYEN, không có dòng mới', la(r, 403, KDQ) && !(await coTen('t13')), tt(r));
  }
  {
    await quyen('staff', 'manage_users', 1);
    const r = await taoNv({ username: 't13b', password: 'abcdef', role: 'staff' }, id.ql);
    await quyen('staff', 'manage_users', 0);
    ca('T1.3b staff đang có (chỉ) manage_users: quản lý tạo staff → 403 KHONG_DU_QUYEN, không có dòng mới', la(r, 403, KDQ) && !(await coTen('t13b')), tt(r));
  }
  {
    // manager KHÔNG có quyền nào (vai trò quản lý theo TÊN), nhân viên có manage_users là người gọi
    await quyen('manager', 'manage_users', 0);
    await quyen('staff', 'manage_users', 1);
    const r = await taoNv({ username: 't14', password: 'abcdef', role: 'manager' }, id.nv6);
    await quyen('staff', 'manage_users', 0);
    await quyen('manager', 'manage_users', 1);
    ca('T1.4 manager không mang quyền nào vẫn là vai trò quản trị: nhân viên có manage_users tạo manager → 403 KHONG_DU_QUYEN', la(r, 403, KDQ) && !(await coTen('t14')), tt(r));
  }
  {
    // vai trò MỚI (staff) đang mang quyền — chủ quán làm được ở T1.5 (g)
    await quyen('staff', 'manage_permissions', 1);
    const a = await sua(id.ql5, { role: 'staff' }, id.ql);
    await quyen('staff', 'manage_permissions', 0);
    ca('T1.6 staff đang có manage_permissions: quản lý đổi vai trò người khác sang staff → 403 KHONG_DU_QUYEN, vai trò không đổi',
      la(a, 403, KDQ) && (await nd(id.ql5)).role === 'manager', tt(a));
  }
  {
    const a = await taoNv({ username: 't15a', password: 'abcdef', role: 'manager' }, id.admin);
    const b = await sua(id.nv2, { role: 'manager' }, id.admin);
    const c = await sua(id.ql, { display_name: 'QL mới', role: 'manager' }, id.ql);
    const d = await taoNv({ username: 't15d', password: 'abcdef', role: 'staff' }, id.ql);
    const e = await taoNv({ username: 't15e', password: 'abcdef' }, id.ql);
    await quyen('staff', 'manage_permissions', 1);
    const f = await taoNv({ username: 't15f', password: 'abcdef', role: 'staff' }, id.admin);
    const g = await sua(id.ql4, { role: 'staff' }, id.admin);
    await quyen('staff', 'manage_permissions', 0);
    const kq = [a, b, c, d, e, f, g];
    ca('T1.5 K5 chủ quán tạo manager / nâng staff→manager / tạo + hạ sang staff đang có quyền; quản lý sửa tên mình (gửi lại role) / tạo staff (cả không gửi role) → 2xx',
      [201, 200, 200, 201, 201, 201, 200].every((s, i) => kq[i].status === s) && (await nd(id.nv2)).role === 'manager' && (await nd(id.ql)).display_name === 'QL mới'
        && (await nd(id.ql4)).role === 'staff', kq.map(tt));
  }

  // ═══ Câu 1 (chat duyệt 05.12) — chạm tài khoản quản trị KHÁC: chỉ chủ quán ═══
  muc('Q1 — quản lý không tắt / xoá / hạ / đổi tên một quản lý khác');
  {
    const u0 = await nd(id.ql2);
    const a = await sua(id.ql2, { is_active: false }, id.ql);
    const b = await sua(id.ql2, { display_name: 'bị sửa' }, id.ql);
    const c = await sua(id.ql2, { role: 'staff' }, id.ql);
    const u = await nd(id.ql2);
    ca('Q1.1 quản lý tắt quản lý khác → 403 KHONG_DU_QUYEN, vẫn bật', la(a, 403, KDQ) && u.is_active === 1, tt(a));
    ca('Q1.2 quản lý đổi tên quản lý khác → 403 KHONG_DU_QUYEN, tên không đổi', la(b, 403, KDQ) && u.display_name === u0.display_name, tt(b));
    ca('Q1.3 quản lý hạ quản lý khác xuống staff → 403 KHONG_DU_QUYEN, vẫn manager', la(c, 403, KDQ) && u.role === 'manager' && u.phien_so === u0.phien_so, tt(c));
    const d = await xoa(id.ql2, id.ql);
    ca('Q1.4 quản lý xoá quản lý khác → 403 KHONG_DU_QUYEN, còn nguyên', la(d, 403, KDQ) && !!(await nd(id.ql2)).id, tt(d));
  }
  {
    const a = await sua(id.nv3, { display_name: 'NV3' }, id.ql);
    const b = await sua(id.nv3, { is_active: false }, id.ql);
    const c = await sua(id.nv3, { is_active: true }, id.ql);
    const d = await xoa(id.nv4, id.ql);
    const e = await sua(id.ql3, { display_name: 'QL3', is_active: false }, id.admin);
    const f = await xoa(id.ql3, id.admin);
    const g = await xoa(id.ql, id.ql);
    ca('Q1.5 K5 quản lý sửa tên / tắt / bật / xoá nhân viên thường; chủ quán sửa / tắt / xoá quản lý → 200',
      [a, b, c, d, e, f].every((r) => r.status === 200) && !(await nd(id.ql3)).id && !(await nd(id.nv4)).id, [a, b, c, d, e, f].map(tt));
    ca('Q1.6 quản lý tự xoá mình → vẫn 400 như cũ (luật "không xoá tài khoản đang đăng nhập" đứng trước)', g.status === 400 && !!(await nd(id.ql)).id, tt(g));
  }

  // ═══ A2 — đặt lại mật khẩu ═══
  muc('A2 — PUT /users/:id/password: không phải của mình; quản trị khác chỉ chủ quán');
  {
    const bam = (await nd(id.chu2)).password;
    const r = await datLai(id.chu2, 'moi_cua_toi', id.chu2);
    ca('T2.1 chủ quán đặt lại mật khẩu của CHÍNH MÌNH qua đường quản trị → 403 DUNG_DOI_MAT_KHAU_CUA_MINH, băm không đổi',
      la(r, 403, 'DUNG_DOI_MAT_KHAU_CUA_MINH') && (await nd(id.chu2)).password === bam, tt(r));
    const bam2 = (await nd(id.nvmk)).password;
    await quyen('staff', 'manage_users', 1);
    const r2 = await datLai(id.nvmk, 'moi_cua_toi', id.nvmk);
    await quyen('staff', 'manage_users', 0);
    ca('T2.1b nhân viên có manage_users tự đặt lại mật khẩu mình → 403 (không phải 200)', r2.status === 403 && (await nd(id.nvmk)).password === bam2, tt(r2));
  }
  {
    const bam = (await nd(id.qlmk)).password;
    const r = await datLai(id.qlmk, 'hack1234', id.ql);
    ca('T2.2 quản lý đặt lại mật khẩu quản lý khác → 403 KHONG_DU_QUYEN, băm không đổi', la(r, 403, KDQ) && (await nd(id.qlmk)).password === bam, tt(r));
  }
  {
    const a = await datLai(id.nv3, 'nv3_moi1', id.ql);
    const b = await datLai(id.qlmk, 'qlmk_moi1', id.admin);
    const dn = await goi('POST', '/api/pos/auth/login', null, { username: 'qlmk', password: 'qlmk_moi1' });
    ca('T2.3 K5 quản lý đặt lại mật khẩu nhân viên; chủ quán đặt lại mật khẩu quản lý → 200, đăng nhập mật khẩu mới được',
      a.status === 200 && b.status === 200 && dn.status === 200, [tt(a), tt(b), tt(dn)]);
  }
  {
    const r = await goi('PUT', '/api/pos/auth/password', await ve(id.nv5), { current_password: 'nv5_mk', new_password: 'nv5_moi1' });
    const dn = await goi('POST', '/api/pos/auth/login', null, { username: 'nv5', password: 'nv5_moi1' });
    ca('T2.4 K5 nhân viên đổi mật khẩu của mình qua /auth/password (có mật khẩu cũ) → 200, đăng nhập mật khẩu mới được', r.status === 200 && dn.status === 200, [tt(r), tt(dn)]);
  }

  // ═══ A3 — lỗi 500 không lộ chữ lỗi nội bộ ═══
  muc('A3 — lỗi CSDL giả → 500 LOI_MAY_CHU, thân không chứa chữ lỗi gốc');
  {
    const VE_CHU = await ve(id.admin);
    const LOI = [
      ['T3.1 POST /auth/login', /FROM pos_users WHERE username/, () => goi('POST', '/api/pos/auth/login', null, { username: 'admin', password: 'x' })],
      ['T3.2 PUT /users/permissions/:role', /SELECT id FROM pos_permissions/, () => goi('PUT', '/api/pos/users/permissions/manager', VE_CHU, { permissions: { view_reports: true } })],
      ['T3.3 GET /membership/status/:phone', /pos_membership_purchases/, () => goi('GET', '/api/pos/membership/status/0901234567', VE_CHU)],
      ['T3.4 GET /membership/nhat-ky/:phone', /pos_membership_purchases/, () => goi('GET', '/api/pos/membership/nhat-ky/0901234567', VE_CHU)],
      ['T3.5 GET /membership/pin-chu-quan', /pos_pin_chu_quan/, () => goi('GET', '/api/pos/membership/pin-chu-quan', VE_CHU)],
      ['T3.6 POST /membership/pin-chu-quan', /pos_pin_chu_quan/, () => goi('POST', '/api/pos/membership/pin-chu-quan', VE_CHU, { mat_khau: 'admin123', pin: '135790', pin_lai: '135790' })],
      ['T3.7 POST /membership/cap', /pos_membership_tiers/, () => goi('POST', '/api/pos/membership/cap', VE_CHU, { phone: '0901234567', tier_id: 1, so_thang: 1, pin: '135790' })],
      ['T3.8 POST /membership/thu-hoi', /pos_membership_tiers/, () => goi('POST', '/api/pos/membership/thu-hoi', VE_CHU, { phone: '0901234567', tier_id: 1, pin: '135790' })],
      // NHATKY-CAIDAT-1: câu ghi nhật ký Cài đặt hỏng (cùng giao dịch với câu đổi quyền) → 500, không lộ
      ['T3.11 PUT /users/permissions/:role — lỗi ở câu ghi nhật ký Cài đặt', /INSERT INTO pos_nhat_ky_cai_dat/, async () => goi('PUT', '/api/pos/users/permissions/manager', VE_CHU,
        { permissions: { view_reports: !Number((await mot("SELECT allowed FROM pos_permissions WHERE role = 'manager' AND permission = 'view_reports'"))?.allowed) } })],   // đảo giá trị đang có → chắc chắn có đổi
      ['T3.10 đối chứng GET /users/permissions (đã dùng loiMayChu)', /ORDER BY role, permission/, () => goi('GET', '/api/pos/users/permissions', VE_CHU)],
    ];
    console.error = () => {};
    for (const [ten, mau, lam] of LOI) {
      HONG.mau = mau;
      const r = await lam();
      HONG.mau = null;
      ca(`${ten} → 500 LOI_MAY_CHU, thân không chứa chữ lỗi gốc`, la(r, 500, 'LOI_MAY_CHU') && !r.t.includes(BI_MAT), [r.status, r.t.slice(0, 120)]);
    }
    console.error = errGoc;
    const con = ['server/routes/users.js', 'server/routes/auth.js', 'server/routes/membership.js']
      .filter((f) => /json\(\{\s*error:\s*(err|e)\.message/.test(doc(f)));
    ca('T3.9 users.js / auth.js / membership.js: 0 chỗ trả err.message', con.length === 0, con);
  }

  // ═══ M — màn Nhân viên ẩn nút (máy chủ vẫn là khoá) ═══
  muc('M — Settings.jsx: ẩn đặt lại mật khẩu / tắt / xoá ở dòng của mình và dòng quản trị khi không phải chủ quán');
  {
    // owner KHÔNG mang dòng manage_users / manage_permissions trong bảng (kho thật thiếu dòng gieo) vẫn là vai trò quản trị
    await quyen('owner', 'manage_users', 0);
    await quyen('owner', 'manage_permissions', 0);
    // QUYEN-THEM-1 luật 9 (chủ quán 23.12): quản lý chỉ thấy MÌNH + cấp dưới — đọc cả bảng bằng chủ quán; quản lý đọc thì không có dòng quản lý khác / chủ quán
    const g = await goi('GET', '/api/pos/users', await ve(id.admin));
    const gQl = await goi('GET', '/api/pos/users', await ve(id.ql));
    await quyen('owner', 'manage_users', 1);
    await quyen('owner', 'manage_permissions', 1);
    const dong = (uid) => (g.j.length ? g.j : []).find((u) => Number(u.id) === Number(uid)) || {};
    ca('M1 GET /users trả quan_tri (máy chủ tính — một vị từ): manager / owner true (owner kể cả khi bảng quyền không có dòng của owner), staff false',
      g.status === 200 && dong(id.ql2).quan_tri === true && dong(id.admin).quan_tri === true && dong(id.nv3).quan_tri === false, [tt(g), dong(id.ql2), dong(id.nv3)]);
    const dongQl = (uid) => (gQl.j.length ? gQl.j : []).find((u) => Number(u.id) === Number(uid));
    ca('M1b quản lý GET /users (luật 9): dòng của mình quan_tri true, nhân viên quan_tri false; KHÔNG có quản lý khác / chủ quán',
      gQl.status === 200 && dongQl(id.ql)?.quan_tri === true && dongQl(id.nv3)?.quan_tri === false && !dongQl(id.ql2) && !dongQl(id.admin), [tt(gQl), (gQl.j.length ? gQl.j : []).map((u) => u.username)]);
    const m = await dungManCaiDat();
    const an = m.anNutTaiKhoan;
    const toi = { id: 7 };
    const kq = typeof an === 'function' ? [
      an({ id: 7, quan_tri: false }, toi, false), an({ id: 7, quan_tri: true }, toi, true),
      an({ id: 8, quan_tri: true }, toi, false), an({ id: 8, quan_tri: false }, toi, false), an({ id: 8, quan_tri: true }, toi, true),
      an({ id: '7', quan_tri: false }, toi, false),
    ] : [m.loi || 'không có anNutTaiKhoan'];
    ca('M2 anNutTaiKhoan: dòng của mình → ẩn (cả chủ quán, cả id dạng chuỗi); dòng quản trị khác → ẩn khi không phải chủ quán, hiện khi là chủ quán; nhân viên thường → hiện',
      JSON.stringify(kq) === JSON.stringify([true, true, true, false, false, true]), kq);
    const s = doc('client/src/pages/Settings.jsx');
    // mỗi khối `{!anNut && <button … </button>}` mang đúng MỘT title — thứ tự: Đổi mật khẩu, bật-tắt, Xóa vĩnh viễn
    const khoi = s.split('{!anNut && <button').slice(1).map((k) => (k.split('</button>}')[0].match(/title=("[^"]*"|\{u\.is_active \? 'Vô hiệu hóa')/) || [])[1]);
    ca('M3 ba nút (Đổi mật khẩu / bật-tắt / Xóa vĩnh viễn) chỉ vẽ khi !anNut',
      JSON.stringify(khoi) === JSON.stringify(['"Đổi mật khẩu"', "{u.is_active ? 'Vô hiệu hóa'", '"Xóa vĩnh viễn"']), khoi);
    ca('M4 anNut tính bằng anNutTaiKhoan(u, toi, isAdmin) trong mỗi dòng; toi = user của useAuth',
      /users\.map\(u => \{ const anNut = anNutTaiKhoan\(u, toi, isAdmin\);/.test(s) && /const \{[^}]*\buser: toi\b[^}]*\} = useAuth\(\);/.test(s));
    // vòng sửa 1 (soát K4): nút Sửa + hộp chọn vai trò cùng đối tượng với ba nút trên
    const sua = m.anNutSua;
    const kqSua = typeof sua === 'function' ? [
      sua({ id: 7, quan_tri: true }, toi, false), sua({ id: '7', quan_tri: true }, toi, false), sua({ id: 8, quan_tri: true }, toi, false),
      sua({ id: 8, quan_tri: true }, toi, true), sua({ id: 8, quan_tri: false }, toi, false),
    ] : [m.loi || 'không có anNutSua'];
    ca('M5 anNutSua: dòng của mình → HIỆN (tự đổi tên, cả id chuỗi); dòng quản trị khác → ẩn khi không phải chủ quán, hiện khi là chủ quán; nhân viên thường → hiện',
      JSON.stringify(kqSua) === JSON.stringify([false, false, true, false, false]), kqSua);
    const khoiSua = s.split('{!anSua && <button').slice(1).map((k) => (k.split('</button>}')[0].match(/title="([^"]*)"/) || [])[1]);
    ca('M6 nút Sửa chỉ vẽ khi !anSua, anSua = anNutSua(u, toi, isAdmin) trong mỗi dòng',
      JSON.stringify(khoiSua) === JSON.stringify(['Sửa']) && /const anSua = anNutSua\(u, toi, isAdmin\);/.test(s), khoiSua);
    // vòng sửa 2: gọi hàm thật (không dò biểu thức) — vai trò ĐANG LƯU của người đang sửa, không phải giá trị đang chọn
    const chon = m.vaiTroChonDuoc;
    const VT = ['staff', 'manager', 'owner'];
    const kqChon = typeof chon === 'function' ? [
      VT.filter((v) => chon(v, true, undefined)), VT.filter((v) => chon(v, false, undefined)),
      VT.filter((v) => chon(v, false, 'manager')), VT.filter((v) => chon(v, false, 'staff')), VT.filter((v) => chon(v, true, 'staff')),
    ] : [m.loi || 'không có vaiTroChonDuoc'];
    ca('M7 vaiTroChonDuoc: chủ quán → cả ba; người khác thêm mới / sửa nhân viên → chỉ staff; quản lý sửa chính mình (đang lưu manager) → staff + manager',
      JSON.stringify(kqChon) === JSON.stringify([VT, ['staff'], ['staff', 'manager'], ['staff'], VT]), kqChon);
    ca('M8 hộp chọn vai trò vẽ từ vaiTroChonDuoc(v, isAdmin, editingUser?.role); không còn <option> manager / owner viết tay',
      /\.filter\(\(\[v\]\) => vaiTroChonDuoc\(v, isAdmin, editingUser\?\.role\)\)/.test(s) && !/<option value="(manager|owner)"/.test(s));
  }

  // ═══ Vòng sửa 4 (chủ quán chọn A, 06.12) — ô "Đổi mật khẩu của tôi" đi đường /auth/password ═══
  muc('D — ô "Đổi mật khẩu của tôi": màn có chỗ gọi /auth/password, lưu vé mới');
  {
    const m = await dungManCaiDat();
    const doi = m.doiMatKhauCuaToi;
    const s = doc('client/src/pages/Settings.jsx');
    let goiLan = [], luu = [];
    const gia = (kq) => async (...a) => { goiLan.push(a); if (kq instanceof Error) throw kq; return kq; };
    const chay = async (o, goi) => { goiLan = []; luu = []; let loi; try { loi = await doi(o, goi, (v) => luu.push(v)); } catch (e) { loi = 'NÉM ' + e.message; } return [loi, goiLan.length, luu.length]; };
    const kq = typeof doi === 'function' ? [
      await chay({ cu: 'a', moi: 'b12345', lai: 'b12346' }, gia({ token: 'v' })),
      await chay({ cu: '', moi: 'b12345', lai: 'b12345' }, gia({ token: 'v' })),
      await chay({ cu: 'a', moi: '', lai: '' }, gia({ token: 'v' })),
      await chay({ cu: 'a', moi: 'b12345', lai: 'b12345' }, gia(new Error('MAT_KHAU_SAI'))),
    ] : [m.loi || 'không có doiMatKhauCuaToi'];
    const dung = kq.length === 4 && typeof kq[0][0] === 'string' && kq[0][1] === 0 && typeof kq[1][0] === 'string' && kq[1][1] === 0
      && typeof kq[2][0] === 'string' && kq[2][1] === 0 && kq[3][0] === 'NÉM MAT_KHAU_SAI' && kq[3][2] === 0;
    ca('D1 doiMatKhauCuaToi: gõ lại lệch / thiếu mật khẩu cũ / thiếu mật khẩu mới → trả lời ngay, KHÔNG gọi máy chủ; máy chủ báo lỗi → ném ra, KHÔNG lưu vé', dung, kq);

    // D2: đi THẬT qua /auth/password của máy chủ thử (người đăng nhập: chủ quán phụ chu3)
    id.chu3 = await tao('chu3', 'owner');
    const veCu = await ve(id.chu3);
    let veMoi = null, thamSo = null;
    const goiThat = async (cu, moi) => { thamSo = [cu, moi]; const r = await goi('PUT', '/api/pos/auth/password', veCu, { current_password: cu, new_password: moi }); if (r.status !== 200) throw new Error(r.j.code || String(r.status)); return r.j; };
    let loi2;
    try { loi2 = typeof doi === 'function' ? await doi({ cu: 'chu3_mk', moi: 'chu3_moi1', lai: 'chu3_moi1' }, goiThat, (v) => { veMoi = v; }) : 'không có hàm'; } catch (e) { loi2 = 'NÉM ' + e.message; }
    const meMoi = veMoi ? await goi('GET', '/api/pos/auth/me', veMoi) : { status: 0, j: {} };
    const meCu = await goi('GET', '/api/pos/auth/me', veCu);
    const dn = await goi('POST', '/api/pos/auth/login', null, { username: 'chu3', password: 'chu3_moi1' });
    ca('D2 K5 chủ quán đổi mật khẩu của mình qua ô mới → /auth/password 200, gửi (cũ, mới) đúng thứ tự, vé MỚI được lưu và dùng được, vé cũ 401, đăng nhập mật khẩu mới được',
      loi2 === null && JSON.stringify(thamSo) === JSON.stringify(['chu3_mk', 'chu3_moi1']) && meMoi.status === 200 && meCu.status === 401 && dn.status === 200,
      [loi2, thamSo, tt(meMoi), tt(meCu), tt(dn)]);

    // D3: màn thật sự gọi tới — mặc định của hàm là authApi.changePassword + api.setToken, ô nằm trong thẻ Nhân viên và nút gọi hàm
    ca('D3 Settings.jsx: doiMatKhauCuaToi mặc định gọi authApi.changePassword và api.setToken; nhập authApi; nút "Đổi mật khẩu của tôi" gọi doiMatKhauCuaToi(',
      /export async function doiMatKhauCuaToi\([^)]*goi = authApi\.changePassword, luuVe = \(ve\) => api\.setToken\(ve\)\)/.test(s)
        && /import \{[^}]*\bauthApi\b[^}]*\} from '\.\.\/utils\/api';/.test(s)
        && (s.match(/await doiMatKhauCuaToi\(/g) || []).length === 1 && />Đổi mật khẩu của tôi</.test(s));
    const thanTab = (s.split("tab === 'users' ? (")[1] || '').split(") : tab === ")[0];
    ca('D4 ô "Đổi mật khẩu của tôi" nằm TRONG thẻ Tài khoản nhân viên (người vào được thẻ này đều thấy)', thanTab.includes('Đổi mật khẩu của tôi') && thanTab.includes('doiMatKhauMinh'));
    ca('D5 lời báo 403 DUNG_DOI_MAT_KHAU_CUA_MINH và chú thích màn chỉ tới ô có thật ("Đổi mật khẩu của tôi")',
      /DUNG_DOI_MAT_KHAU_CUA_MINH', '[^']*"Đổi mật khẩu của tôi"/.test(doc('server/routes/users.js')) && !/ở mục "Đổi mật khẩu"/.test(s + doc('server/routes/users.js')));
  }

  muc('I — nối vào bộ kiểm');
  ca('I1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_BAOMATPOS3\.js'\)/.test(doc('kiem_tra_truoc_khi_giao.js')));

  sv.close();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log('✗ sập: ' + (e && e.stack || e)); process.exit(2); });
