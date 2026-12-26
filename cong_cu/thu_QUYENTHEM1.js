#!/usr/bin/env node
/**
 * THỬ QUYEN-THEM-1 — chủ quán trao "quyền thêm" đích danh cho từng quản lý (chỉ chủ quán thấy) + PIN duyệt 6 số riêng của mọi quản lý.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUYENTHEM1.js
 *  Khuôn thu_BAOMATPOS3.js: router THẬT + middleware thật, kho thử TẠM (mọi bước nâng cấp), gọi qua HTTP thật.
 *  Mỗi cửa "chỉ chủ quán" của bảng 2.1 (ke_hoach.md) thử 4 vai: chủ quán (qua) · quản lý CÓ đúng mã (qua) · quản lý có MỌI mã TRỪ mã này (403 — "đúng một
 *  phép") · nhân viên có đủ mã ghi tay trong cột (403). Mục 7: quản lý có đủ 15 mã → 403. Màn: đọc tĩnh JSX / menu (thao tác tay ghi ở trang_thai.md).
 *  Bản đột biến: viec/QUYEN-THEM-1/dot_bien.py chép server/ + client/src/ + cong_cu/ ra thư mục tạm rồi chạy bài trong đó.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quyenthem1_'));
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
process.env.JWT_SECRET = 'thu_quyenthem1_' + Date.now();
delete process.env.JWT_EXPIRES_IN;

let dat = 0, hong = 0;
const ca = (ten, dung, them) => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them === undefined ? '' : '  — ' + JSON.stringify(them).slice(0, 300)}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const thu = async (f) => { try { return await f(); } catch (e) { return { loi: String(e && e.message || e).slice(0, 160) }; } };

const MA = ['qt_thong_bao', 'qt_may_in', 'qt_giao_viec', 'qt_khoi_phuc', 'qt_tai_khoan', 'qt_hoa_don', 'qt_lam_lai', 'qt_hoan_tien', 'qt_giam_gia',
  'qt_qua', 'qt_goi_nap', 'qt_ban_khong_kiem', 'qt_ho_kenh', 'qt_don_ho_khac', 'qt_xoa_tk_khach', 'qt_cap_ma_app'];   // OTP-QUAY-2 (chủ quán 25.12): + Cấp mã App · DONVI-1b (chủ quán 26.12): + Huỷ / hoàn / đền đơn của hộ khác
const CONG = ['CHI_CHU_QUAN', 'KHONG_CO_QUYEN', 'PERMISSION_DENIED', 'ROLE_NOT_ALLOWED'];   // 403 của cổng vai / quyền
const LOI_PIN = ['PIN_CHU_QUAN_SAI', 'CHUA_CO_PIN_CHU_QUAN', 'PIN_DUYET_SAI', 'CAN_DAT_PIN_DUYET', 'CAN_PIN_CHU_QUAN', 'PIN_CHU_QUAN_KHOA', 'QUA_NHIEU_LAN', 'MAT_KHAU_SAI'];
const biCong = (r) => r.status === 403 && CONG.includes(r.j.code);
// qua cổng: không 401 / 403, không 404 TRẦN (cửa không có — 404 có mã là lỗi dữ liệu sau cổng), không lỗi PIN, không 5xx
const qua = (r) => r.status !== 401 && r.status !== 403 && !(r.status === 404 && !r.j.code) && !LOI_PIN.includes(r.j.code) && !(r.status >= 500);
const PIN_CHU = '2468';

// ── Vòng sửa 2 (soát vòng 2 lỗi 5): dựng thành phần giao diện THẬT bằng esbuild (khuôn thu_BANTHU1.js) — react thay bằng bộ hook tối giản, mô-đun
//    ngoài bằng vỏ; thành phần con không bung (đọc props). Thay các ca chỉ dò chuỗi của HoiPin / hộp chọn người duyệt / Đánh giá Google.
const MAN = globalThis.__QT = { s: [], i: 0, fx: [], T: {} };
const khe = (dau) => { const i = MAN.i++; if (!(i in MAN.s)) MAN.s[i] = dau(); return MAN.s[i]; };
MAN.R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }),
  useEffect(fn, deps) { const s = khe(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; MAN.fx.push(fn); } },
  useState(d) { const s = khe(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
  useRef(d) { return khe(() => ({ current: d })); }, useCallback: (fn) => fn, useMemo: (fn) => fn() };
MAN.R.jsxs = MAN.R.jsx;
async function dungMan(tep, vo) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tat = { react: 'module.exports = globalThis.__QT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__QT.R;', ...vo };
  const khop = (q) => Object.keys(tat).find((k) => k === q || (/[/.]/.test(k) && q.endsWith(k)));
  const kq = await esbuild.build({ entryPoints: [path.join(GOC, tep)], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: tat[a.path], loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.default;
}
const doiNhip = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setImmediate(r)); };
const tim = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => tim(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); tim(x.props.children, f, ra); } return ra; };
const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chuCua(x.props.children) : '');
/** Chạy một thành phần với khe hook riêng → { cay() vẽ lại + chạy effect, go(nhãn, giá trị), gui() nộp form, bam(re) bấm nút theo chữ } */
async function chayMan(Comp, props) {
  const rieng = [];
  const cay = () => { MAN.s = rieng; MAN.i = 0; MAN.fx = []; const c = Comp(props); for (const fn of MAN.fx.splice(0)) fn(); return c; };
  cay(); await doiNhip();
  const theoNhan = (n) => tim(cay(), (e) => e.props['aria-label'] === n)[0];
  return { cay, theoNhan,
    go: async (n, v) => { const e = theoNhan(n); if (e) e.props.onChange({ target: { value: v } }); await doiNhip(); },   // không có ô → bỏ (ca tự đỏ, bài không sập)
    gui: async () => { const f = tim(cay(), (e) => e.type === 'form')[0]; if (f) await f.props.onSubmit({ preventDefault() {} }); await doiNhip(); },
    bam: async (re) => { const b = tim(cay(), (e) => e.type === 'button' && re.test(chuCua(e.props.children)))[0]; if (!b) return false; await b.props.onClick(); await doiNhip(); return true; } };
}

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const logGoc = console.log, errGoc = console.error, warnGoc = console.warn;
  console.log = () => {}; console.warn = () => {};
  await db.initDatabase();
  console.log = logGoc; console.warn = warnGoc;
  console.error = () => {};   // route ghi log lỗi mong đợi (bảng thiếu ở bản gốc…) — ca tự báo

  const mot = (sql, p = []) => db.queryOne(sql, p);
  const tao = async (ten, vaiTro) => Number((await db.run(
    'INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)',
    [ten, bcrypt.hashSync(ten + '_mk', 4), 'Thử ' + ten, vaiTro, '2026-01-01T00:00:00'])).lastInsertRowid);
  const id = {};
  for (const t of ['chu']) id[t] = await tao(t, 'owner');
  for (const t of ['qa', 'qb', 'qc', 'qpin', 'qmoi', 'qthu', 'qtk', 'qban', 'qdem']) id[t] = await tao(t, 'manager');
  for (const t of ['nv', 'nv2', 'nvxin']) id[t] = await tao(t, 'staff');
  const quyen = (vai, q, bat) => db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, '2026-01-01T00:00:00')
    ON CONFLICT DO NOTHING`, [vai, q, bat ? 1 : 0]).then(() => db.run('UPDATE pos_permissions SET allowed = ? WHERE role = ? AND permission = ?', [bat ? 1 : 0, vai, q]));
  await quyen('manager', 'manage_settings', 1);
  for (const q of ['manage_users', 'gui_thong_bao_khach', 'xem_nhat_ky_cai_dat']) await quyen('manager', q, 0);
  const datQ = async (uid, ds) => thu(() => db.run('UPDATE pos_users SET quyen_them = ? WHERE id = ?', [ds.join(','), uid]));

  // A7: rào giữ câu đọc quyen_them của cửa trao tới khi đủ `can` lượt đọc → hai lần trao CHEN NHAU thật (cả hai đọc cùng giá trị cũ, tất định),
  // không tuỳ may rủi thời gian. Gắn TRƯỚC khi nạp route (users.js lấy queryOne lúc nạp). Lượt đọc lại sau xung đột không bị giữ (can về 0).
  const rao = { can: 0, toi: 0, mo: null };
  const queryOneGoc = db.queryOne;
  db.queryOne = async (sql, p) => {
    const r = await queryOneGoc(sql, p);
    if (rao.can > 0 && /^SELECT id, username, role, quyen_them(, is_active)? FROM pos_users WHERE id = \?/.test(sql)) {
      rao.toi += 1;
      if (rao.toi >= rao.can) { rao.can = 0; if (rao.mo) rao.mo(); } else await new Promise((ok) => { rao.mo = ok; setTimeout(ok, 3000); });   // trần 3 s: lượt kia không tới thì không treo bài (daChen = false → ca đỏ)
    }
    return r;
  };

  const app = express();
  app.use(express.json());
  const R = (f) => require(path.join(MAY_CHU, f));
  const gan = (duong, f) => { try { app.use(duong, R(f)); } catch (e) { errGoc('không nạp được ' + f + ': ' + e.message); } };
  gan('/api/pos/auth', 'routes/auth.js');
  gan('/api/pos/users', 'routes/users.js');
  gan('/api/pos/settings', 'routes/settings.js');
  gan('/api/pos/membership', 'routes/membership.js');
  gan('/api/pos/in', 'routes/in.js');
  gan('/api/pos/goi-nap', 'routes/goi-nap.js');
  gan('/api/pos/gift-card', 'routes/gift-card.js');
  gan('/api/pos/viec', 'viec/duong.js');
  gan('/api/pos/hoan', 'hoan/duong.js');
  gan('/api/pos/ho', 'ho/duong.js');
  gan('/api/pos/kenh', 'kenh/duong.js');
  gan('/api/pos/thong-bao', 'thong_bao/duong.js');
  gan('/api/pos/nhat-ky-cai-dat', 'routes/nhat-ky-cai-dat.js');
  gan('/api/pos/v2/customers', 'routes/customers-v2.js');
  gan('/api/pos/flash', 'routes/flash.js');
  gan('/api/pos/tiers', 'routes/tiers.js');
  gan('/api/pos/don-thu', 'routes/don-thu.js');
  gan('/api/pos/backup', 'routes/backup.js');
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
  const ve = async (uid) => jwt.sign({ userId: uid, pv: Number((await mot('SELECT phien_so FROM pos_users WHERE id = ?', [uid])).phien_so) || 0 },
    process.env.JWT_SECRET, { expiresIn: '1h' });
  const tt = (r) => `${r.status} ${r.j.code || ''}`;
  const nd = async (uid) => (await mot('SELECT * FROM pos_users WHERE id = ?', [uid])) || {};

  // PIN chủ quán của "chu" (đường thật) — ca owner gửi PIN này
  await goi('POST', '/api/pos/membership/pin-chu-quan', await ve(id.chu), { mat_khau: 'chu_mk', pin: PIN_CHU, pin_lai: PIN_CHU });

  // ═══ A — cửa trao quyền: chỉ chủ quán ═══
  muc('A — cửa trao quyền thêm chỉ chủ quán; chỉ trao cho quản lý; nhật ký');
  const trao = async (ai, uid, ma, bat) => goi('PUT', `/api/pos/users/${uid}/quyen-them`, await ve(ai), { ma, bat });
  {
    const r = await trao(id.chu, id.qa, 'qt_hoan_tien', true);
    const u = await nd(id.qa);
    const nk = await thu(() => db.query('SELECT user_id, username, quyen, bat, ai, luc FROM pos_quyen_them_nk WHERE user_id = ?', [id.qa]));
    ca('A1 chủ quán bật qt_hoan_tien cho quản lý qa → 200, cột quyen_them = "qt_hoan_tien"', r.status === 200 && u.quyen_them === 'qt_hoan_tien', [tt(r), u.quyen_them]);
    const d = Array.isArray(nk) && nk[0];
    ca('A2 nhật ký trao: đúng một dòng, user_id / username / quyen / bat = 1 / ai = chu / luc dạng giờ VN',
      Array.isArray(nk) && nk.length === 1 && Number(d.user_id) === id.qa && d.username === 'qa' && d.quyen === 'qt_hoan_tien' && Number(d.bat) === 1
        && d.ai === 'chu' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(d.luc), nk);
  }
  {
    await datQ(id.qb, MA);   // quản lý có MỌI quyền thêm (kể cả qt_tai_khoan) + ô manage_users
    await quyen('manager', 'manage_users', 1);
    const r1 = await trao(id.qb, id.qb, 'qt_qua', true);
    const r2 = await trao(id.qb, id.qc, 'qt_qua', true);
    const r3 = await goi('GET', '/api/pos/users/quyen-them', await ve(id.qb));
    await quyen('manager', 'manage_users', 0);
    ca('A3 quản lý có đủ quyền thêm + ô manage_users: trao cho mình / người khác / đọc danh sách trao được → 403 CHI_CHU_QUAN cả ba',
      [r1, r2, r3].every((r) => r.status === 403 && r.j.code === 'CHI_CHU_QUAN') && !(await nd(id.qc)).quyen_them, [tt(r1), tt(r2), tt(r3)]);
  }
  {
    const r = await trao(id.chu, id.nv, 'qt_qua', true);
    const r2 = await trao(id.chu, id.chu, 'qt_qua', true);
    ca('A4 trao cho nhân viên / chủ quán → 400 CHI_TRAO_QUAN_LY, cột không đổi', r.status === 400 && r.j.code === 'CHI_TRAO_QUAN_LY' && r2.j.code === 'CHI_TRAO_QUAN_LY'
      && !(await nd(id.nv)).quyen_them, [tt(r), tt(r2)]);
    const r3 = await trao(id.chu, id.qc, 'qt_kho', true);
    const r4 = await trao(id.chu, id.qc, 'manage_permissions', true);
    ca('A5 mã không có trong danh sách (qt_kho — Q6 đã bỏ; manage_permissions) → 400 QUYEN_THEM_SAI', [r3, r4].every((r) => r.status === 400 && r.j.code === 'QUYEN_THEM_SAI'),
      [tt(r3), tt(r4)]);
    // vòng sửa 1 (soát lỗi 9): đích phải ĐANG BẬT khi trao (ke_hoach 1.3); THU quyền của tài khoản đang tắt vẫn được (K5)
    const qtat = await tao('qtat', 'manager');
    await thu(() => db.run("UPDATE pos_users SET is_active = 0, quyen_them = 'qt_qua' WHERE id = ?", [qtat]));   // thu: bản gốc chưa có cột — ca đỏ, bài không sập
    const t1 = await trao(id.chu, qtat, 'qt_hoan_tien', true);
    const t2 = await trao(id.chu, qtat, 'qt_qua', false);
    ca('A4b trao cho quản lý đang TẮT → 400 TK_DANG_TAT (mã riêng — vòng sửa 2), cột không đổi · THU quyền của người đó → 200, cột rỗng',
      t1.status === 400 && t1.j.code === 'TK_DANG_TAT' && t2.status === 200 && (await nd(qtat)).quyen_them === '', [tt(t1), tt(t2), (await nd(qtat)).quyen_them]);
    const r5 = await goi('GET', '/api/pos/users/quyen-them', await ve(id.chu));
    ca('A6 chủ quán đọc danh sách trao được → đúng 16 mã theo thứ tự bảng, mỗi mã có tên', r5.status === 200 && Array.isArray(r5.j.data)
      && JSON.stringify(r5.j.data.map((x) => x.ma)) === JSON.stringify(MA) && r5.j.data.every((x) => typeof x.ten === 'string' && x.ten), tt(r5));
  }
  {
    Object.assign(rao, { can: 2, toi: 0, mo: null });
    const [x, y] = await Promise.all([trao(id.chu, id.qthu, 'qt_qua', true), trao(id.chu, id.qthu, 'qt_hoa_don', true)]);
    const daChen = rao.toi >= 2;
    Object.assign(rao, { can: 0, toi: 0, mo: null });
    const u = await nd(id.qthu);
    const nk = await thu(() => db.query('SELECT quyen FROM pos_quyen_them_nk WHERE user_id = ?', [id.qthu]));
    ca('A7 hai lần bật cùng lúc (hai mã, CHEN NHAU thật — cả hai đọc cột cũ trước khi ghi) → cả hai 200, cột có ĐỦ hai mã, nhật ký 2 dòng', daChen && x.status === 200 && y.status === 200
      && String(u.quyen_them).split(',').sort().join() === 'qt_hoa_don,qt_qua' && Array.isArray(nk) && nk.length === 2, [tt(x), tt(y), u.quyen_them]);
    const z = await trao(id.chu, id.qthu, 'qt_qua', false);
    ca('A8 tắt một mã → cột còn đúng mã kia', z.status === 200 && (await nd(id.qthu)).quyen_them === 'qt_hoa_don', [tt(z), (await nd(id.qthu)).quyen_them]);
  }

  // ═══ B — chủ quán thấy, người khác không; /auth/me chỉ của chính mình ═══
  muc('B — chỉ chủ quán thấy quyền thêm của người khác; người được trao thấy của chính mình');
  {
    await datQ(id.qa, ['qt_hoan_tien', 'qt_qua']);
    const r = await goi('GET', '/api/pos/users', await ve(id.chu));
    const a = Array.isArray(r.j) && r.j.find((u) => u.username === 'qa');
    ca('B1 chủ quán GET /users: dòng qa có quyen_them = [qt_hoan_tien, qt_qua] (nhãn ★ +2)', r.status === 200 && a && JSON.stringify(a.quyen_them) === '["qt_hoan_tien","qt_qua"]', a);
    const nv = Array.isArray(r.j) && r.j.find((u) => u.username === 'nv');
    ca('B2 dòng nhân viên không mang quyen_them; không dòng nào có pin_duyet_bam / password', nv && nv.quyen_them === undefined
      && !/pin_duyet_bam|"password"/.test(r.t), nv);
    await datQ(id.qtk, ['qt_tai_khoan']);
    const r2 = await goi('GET', '/api/pos/users', await ve(id.qtk));
    ca('B3 quản lý có qt_tai_khoan GET /users: không trường quyen_them / co_pin_duyet nào (kể cả của chính mình)', r2.status === 200 && !/quyen_them|co_pin_duyet|pin_duyet/.test(r2.t), tt(r2));
    const me = await goi('GET', '/api/pos/auth/me', await ve(id.qa));
    ca('B4 /auth/me của qa: user.quyen_them = đúng 2 mã của mình kèm tên; permissions có qt_hoan_tien / qt_qua = true, không có mã khác',
      me.status === 200 && JSON.stringify((me.j.user?.quyen_them || []).map((x) => x.ma)) === '["qt_hoan_tien","qt_qua"]'
        && me.j.user.quyen_them.every((x) => x.ten) && me.j.permissions?.qt_hoan_tien === true && me.j.permissions?.qt_qua === true
        && Object.keys(me.j.permissions || {}).filter((k) => k.startsWith('qt_')).length === 2, me.j.user);
    // vòng sửa 1 (soát lỗi 1): quyền thêm mở ô (MO_O, Q4) phải tới QUẦY — permissions có ô đó, menu dựng từ đúng permissions máy chủ trả hiện nút
    const meTk = await goi('GET', '/api/pos/auth/me', await ve(id.qtk));
    const MENU = await import(require('url').pathToFileURL(path.join(GOC, 'client', 'src', 'pages', 'QuanLy', 'menu.js')).href);
    const tenTk = MENU.luoiQuanLy((m) => meTk.j.permissions?.[m] === true).flatMap((g) => g.nut.map((n) => n.ten));
    ca('B4b quản lý có qt_tai_khoan: permissions.manage_users = true (ô MO_O theo mã), KHÔNG mở gui_thong_bao_khach / xem_nhat_ky_cai_dat; menu từ permissions có "Tài khoản nhân viên"',
      meTk.status === 200 && meTk.j.permissions?.manage_users === true && meTk.j.permissions?.gui_thong_bao_khach !== true && meTk.j.permissions?.xem_nhat_ky_cai_dat !== true
        && tenTk.includes('Tài khoản nhân viên') && !tenTk.includes('Nhật ký Cài đặt'), [meTk.j.permissions?.manage_users, tenTk.length]);
    await datQ(id.qtk, ['qt_tai_khoan', 'qt_thong_bao', 'qt_khoi_phuc']);
    const lg = await goi('GET', '/api/pos/auth/me', await ve(id.qtk));
    ca('B4c trao đủ 3 quyền mở ô → permissions có đủ manage_users · gui_thong_bao_khach · xem_nhat_ky_cai_dat', ['manage_users', 'gui_thong_bao_khach', 'xem_nhat_ky_cai_dat'].every((o) => lg.j.permissions?.[o] === true), lg.j.permissions);
    await datQ(id.qtk, ['qt_tai_khoan']);
    const me2 = await goi('GET', '/api/pos/auth/me', await ve(id.qc));
    ca('B5 /auth/me của quản lý không được trao: quyen_them rỗng, không mã qt_*, không chữ "pin_duyet_bam"', me2.status === 200
      && (me2.j.user?.quyen_them || []).length === 0 && !Object.keys(me2.j.permissions || {}).some((k) => k.startsWith('qt_')) && !/pin_duyet_bam/.test(me2.t), me2.j.user);
    await datQ(id.nv2, MA);
    const me3 = await goi('GET', '/api/pos/auth/me', await ve(id.nv2));
    ca('B6 nhân viên có mã ghi tay trong cột: /auth/me không có quyền thêm nào', me3.status === 200 && (me3.j.user?.quyen_them || []).length === 0
      && !Object.keys(me3.j.permissions || {}).some((k) => k.startsWith('qt_')), me3.j.user);
    const dn = await goi('POST', '/api/pos/auth/login', null, { username: 'qa', password: 'qa_mk' });
    ca('B7 đăng nhập qa: permissions có qt_hoan_tien = true, user.quyen_them có 2 mã', dn.status === 200 && dn.j.permissions?.qt_hoan_tien === true
      && (dn.j.user?.quyen_them || []).length === 2, tt(dn));
  }

  // ═══ C — PIN duyệt ═══
  muc('C — PIN duyệt 6 số của quản lý (đặt lần đầu, duyệt, khoá tạm, chủ quán đặt lại)');
  const { xacNhanNguoiDuyet } = R('utils/xacNhanDuyet.js');
  const xn = async (uid, body) => thu(async () => xacNhanNguoiDuyet({ id: uid, role: (await nd(uid)).role, username: (await nd(uid)).username }, body));
  const datPin = async (uid, than) => goi('POST', '/api/pos/users/toi/pin-duyet', await ve(uid), than);
  {
    const a = await xn(id.qpin, { pin_duyet: '135790' });
    const b = await xn(id.qpin, { mat_khau: 'qpin_mk' });
    ca('C1 chưa đặt PIN: duyệt bằng PIN → 403 CAN_DAT_PIN_DUYET; gửi mật khẩu đăng nhập ĐÚNG cũng 403 CAN_DAT_PIN_DUYET',
      Array.isArray(a) && a[0] === 403 && a[1] === 'CAN_DAT_PIN_DUYET' && Array.isArray(b) && b[1] === 'CAN_DAT_PIN_DUYET', [a, b]);
    const s1 = await datPin(id.qpin, { mat_khau: 'sai', pin: '135790', pin_lai: '135790' });
    const s2 = await datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '13579', pin_lai: '13579' });
    const s3 = await datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '1357900', pin_lai: '1357900' });
    const s4 = await datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '13579a', pin_lai: '13579a' });
    const s5 = await datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '135790', pin_lai: '135791' });
    ca('C2 đặt PIN: sai mật khẩu 400 MAT_KHAU_SAI · 5 số / 7 số / có chữ 400 PIN_DUYET_KHONG_HOP_LE · hai lần khác nhau 400 PIN_KHONG_KHOP; chưa ghi gì',
      s1.j.code === 'MAT_KHAU_SAI' && [s2, s3, s4].every((r) => r.status === 400 && r.j.code === 'PIN_DUYET_KHONG_HOP_LE') && s5.j.code === 'PIN_KHONG_KHOP'
        && !(await nd(id.qpin)).pin_duyet_bam, [tt(s1), tt(s2), tt(s3), tt(s4), tt(s5)]);
    const [d1, d2] = await Promise.all([datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '135790', pin_lai: '135790' }),
      datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '246801', pin_lai: '246801' })]);
    ca('C3 hai lần đặt PIN cùng lúc → đúng một 200, một 409 PIN_DUYET_DA_CO; băm bcrypt, không lưu PIN thô',
      [d1, d2].filter((r) => r.status === 200).length === 1 && [d1, d2].filter((r) => r.j.code === 'PIN_DUYET_DA_CO').length === 1
        && String((await nd(id.qpin)).pin_duyet_bam).startsWith('$2'), [tt(d1), tt(d2)]);
    const pinDung = d1.status === 200 ? '135790' : '246801';
    const mk = await xn(id.qpin, { mat_khau: 'qpin_mk' });
    const ok = await xn(id.qpin, { pin_duyet: pinDung });   // đúng → xoá đếm sai của cặp (lần gửi mật khẩu ở trên là một lần sai)
    ca('C4 mật khẩu đăng nhập không còn nhận → 400 PIN_DUYET_SAI; duyệt bằng PIN duyệt đúng → null (qua)', ok === null && Array.isArray(mk) && mk[1] === 'PIN_DUYET_SAI', [ok, mk]);
    const sai = [];
    for (let i = 0; i < 5; i++) sai.push(await xn(id.qpin, { pin_duyet: '000000' }));
    const lan6 = await xn(id.qpin, { pin_duyet: pinDung });
    ca('C5 sai 5 lần liền: cả 5 → 400 PIN_DUYET_SAI; lần 6 (PIN ĐÚNG) → 429 QUA_NHIEU_LAN', sai.every((x) => Array.isArray(x) && x[1] === 'PIN_DUYET_SAI')
      && Array.isArray(lan6) && lan6[0] === 429 && lan6[1] === 'QUA_NHIEU_LAN', [sai.map((x) => x && x[1]), lan6]);
    const chu = await xn(id.chu, { pin: PIN_CHU });
    ca('C6 PIN chủ quán không bị ảnh hưởng: chủ quán duyệt bằng PIN chủ quán → qua', chu === null, chu);
    const dl = await goi('DELETE', `/api/pos/users/${id.qpin}/pin-duyet`, await ve(id.qb));
    ca('C7 quản lý (có đủ quyền thêm) gọi "Đặt lại PIN duyệt" → 403 CHI_CHU_QUAN, PIN còn', dl.status === 403 && dl.j.code === 'CHI_CHU_QUAN'
      && !!(await nd(id.qpin)).pin_duyet_bam, tt(dl));
    const dl2 = await goi('DELETE', `/api/pos/users/${id.qpin}/pin-duyet`, await ve(id.chu));
    const sau = await xn(id.qpin, { pin_duyet: pinDung });
    ca('C8 chủ quán "Đặt lại PIN duyệt" → 200, cột rỗng, lần duyệt sau → 403 CAN_DAT_PIN_DUYET', dl2.status === 200 && !(await nd(id.qpin)).pin_duyet_bam
      && Array.isArray(sau) && sau[1] === 'CAN_DAT_PIN_DUYET', [tt(dl2), sau]);
    const o1 = await datPin(id.chu, { mat_khau: 'chu_mk', pin: '135790', pin_lai: '135790' });
    const o2 = await datPin(id.nv, { mat_khau: 'nv_mk', pin: '135790', pin_lai: '135790' });
    ca('C9 chủ quán / nhân viên gọi đặt PIN duyệt → 403 CHI_QUAN_LY', [o1, o2].every((r) => r.status === 403 && r.j.code === 'CHI_QUAN_LY'), [tt(o1), tt(o2)]);
    // nhật ký RIÊNG (chỉ chủ quán) ghi cả đặt / đặt lại PIN duyệt — chỉ lần ĐẶT thành công + lần đặt lại của chủ quán, không ghi lần bị từ chối
    const nkPin = await thu(() => db.query("SELECT bat, ai FROM pos_quyen_them_nk WHERE user_id = ? AND quyen = 'pin_duyet' ORDER BY id", [id.qpin]));
    ca('C10 nhật ký riêng: đúng 2 dòng pin_duyet của qpin — tự đặt (bat 1, ai qpin) rồi chủ quán đặt lại (bat 0, ai chu)',
      Array.isArray(nkPin) && JSON.stringify(nkPin.map((x) => [Number(x.bat), x.ai])) === '[[1,"qpin"],[0,"chu"]]', nkPin);
    // vòng sửa 1 (soát — nghi ngờ): qpin vừa bị khoá 15 phút (C5) rồi chủ quán đặt lại PIN → đặt PIN mới và duyệt NGAY được (đặt lại xoá bộ đếm sai)
    const dm = await datPin(id.qpin, { mat_khau: 'qpin_mk', pin: '864200', pin_lai: '864200' });
    const sauDatLai = await xn(id.qpin, { pin_duyet: '864200' });
    ca('C8b sau khi bị khoá, chủ quán đặt lại → quản lý đặt PIN mới → duyệt bằng PIN mới qua ngay (không 429)', dm.status === 200 && sauDatLai === null, [tt(dm), sauDatLai]);
    // vòng sửa 2 (nghi ngờ soát vòng 2): đặt lại chỉ xoá đếm CẶP pin_duyet — không "trả lại" lượt IP chung (nv#id) mà lần đặt lại chưa từng giữ
    const GH = R('utils/gioiHanDangNhap.js');
    GH.giuLuot(`nv#${id.qdem}`, 'mat_khau_khac');
    const m0 = GH.soMuc();
    const rdem = await goi('DELETE', `/api/pos/users/${id.qdem}/pin-duyet`, await ve(id.chu));
    const m1 = GH.soMuc();
    ca('C8c đặt lại PIN duyệt KHÔNG đụng lượt IP chung của người đó (số mục bộ đếm giữ nguyên)', rdem.status === 200 && m1 === m0, [tt(rdem), m0, m1]);
  }
  const PIN_QA = '102938';
  await datPin(id.qa, { mat_khau: 'qa_mk', pin: PIN_QA, pin_lai: PIN_QA });
  const PIN_QB = '564738';
  await datPin(id.qb, { mat_khau: 'qb_mk', pin: PIN_QB, pin_lai: PIN_QB });

  // ═══ D — từng cửa "chỉ chủ quán" của bảng 2.1 ═══
  muc('D — mỗi cửa: chủ quán qua · quản lý CÓ mã qua (PIN duyệt của mình) · quản lý có mọi mã TRỪ mã này 403 · nhân viên có đủ mã 403');
  const K = {
    hoaDon: R('utils/hoSoKhach.js').KHOA_HOA_DON_HIEN, soNgay: R('utils/nhuCau.js').KHOA_SO_NGAY, doiQua: R('utils/doiQua.js').KHOA_DOI_QUA,
    theVi: R('utils/theVi.js').KHOA_BAT, xoaTk: R('utils/xoaTaiKhoan.js').KHOA_CONG_TAC, tran: R('viec/tinh.js').KHOA_TRAN_TANG,
  };
  const S = (o) => ({ settings: o });
  let soTen = 0;
  const CUA = [
    ['qt_thong_bao', 'gửi thử thông báo', 'POST', '/api/pos/thong-bao/gui-thu', () => ({})],
    ['qt_thong_bao', 'Cài đặt tbkm_*', 'PUT', '/api/pos/settings', () => S({ tbkm_toi_da_ngay: '3' })],
    ['qt_may_in', 'xem trạm in', 'GET', '/api/pos/in/tram'],
    ['qt_may_in', 'tạo khoá trạm (PIN)', 'POST', '/api/pos/in/tram/khoa', (p) => ({ pin: p })],
    ['qt_may_in', 'thu hồi khoá trạm (PIN)', 'POST', '/api/pos/in/tram/khoa/thu-hoi', (p) => ({ pin: p })],
    ['qt_giao_viec', 'lưu Cài đặt việc (PIN)', 'PUT', '/api/pos/viec/cai-dat', (p) => ({ cai_dat: { giao_viec: { het_han_phut: 15 } }, pin: p })],
    ['qt_khoi_phuc', 'dựng yêu cầu khôi phục', 'GET', '/api/pos/nhat-ky-cai-dat/999999/khoi-phuc'],
    ['qt_khoi_phuc', 'khôi phục ở cửa Cài đặt (PIN)', 'PUT', '/api/pos/settings', (p) => ({ settings: {}, khoi_phuc_tu: 999999, pin: p })],
    ['qt_tai_khoan', 'tạo tài khoản nhân viên', 'POST', '/api/pos/users', () => ({ username: 'tk' + (++soTen), password: 'abcdef', role: 'staff' })],
    ['qt_hoa_don', 'công tắc thông tin xuất hoá đơn', 'PUT', '/api/pos/settings', () => S({ [K.hoaDon]: '0' })],
    ['qt_hoa_don', 'Cài đặt đánh giá Google', 'PUT', '/api/pos/settings', () => S({ danh_gia_bat: '0' })],
    ['qt_hoa_don', 'số ngày nhãn "Mới"', 'PUT', '/api/pos/settings', () => S({ [K.soNgay]: '7' })],
    ['qt_giam_gia', 'đợt nhân điểm', 'POST', '/api/pos/flash/dot', () => ({ he_so_diem: 2 })],
    ['qt_qua', 'trần tặng điểm tay', 'PUT', '/api/pos/settings', () => S({ [K.tran]: '50' })],
    ['qt_qua', 'quà chào mừng', 'PUT', '/api/pos/settings', () => S({ qua_chao_mung_bat: '0' })],
    ['qt_qua', 'giới thiệu bạn bè', 'PUT', '/api/pos/settings', () => S({ gioi_thieu_bat: '0' })],
    ['qt_goi_nap', 'thêm gói nạp (PIN)', 'POST', '/api/pos/goi-nap', (p) => ({ ten: 'Gói ' + (++soTen), khach_tra: 100000, vao_tk: 110000, thu_tu: soTen, pin: p })],
    ['qt_goi_nap', 'Cài đặt gift card (PIN)', 'PUT', '/api/pos/gift-card/cai-dat', (p) => ({ pin: p })],
    ['qt_goi_nap', 'thêm mệnh giá gift card (PIN)', 'POST', '/api/pos/gift-card/menh-gia', (p) => ({ pin: p })],
    ['qt_goi_nap', 'in lại phiếu gift card (PIN)', 'POST', '/api/pos/gift-card/in', (p) => ({ ids: [999999], order_id: 999999, pin: p })],
    ['qt_ban_khong_kiem', 'bán không kiểm kho', 'PUT', '/api/pos/settings', () => S({ ban_khong_kiem_kho: '0' })],
    ['qt_ban_khong_kiem', 'đổi điểm lấy quà', 'PUT', '/api/pos/settings', () => S({ [K.doiQua]: '1' })],
    ['qt_ban_khong_kiem', 'thẻ Ví Apple', 'PUT', '/api/pos/settings', () => S({ [K.theVi]: '0' })],
    ['qt_ho_kenh', 'thêm hộ kinh doanh (PIN)', 'POST', '/api/pos/ho', (p) => ({ pin: p })],
    ['qt_ho_kenh', 'lịch tự đổi hộ (PIN)', 'PUT', '/api/pos/ho/lich', (p) => ({ pin: p })],
    ['qt_ho_kenh', 'thêm kênh bán (PIN)', 'POST', '/api/pos/kenh', (p) => ({ pin: p })],
    ['qt_ho_kenh', 'giá riêng kênh (PIN)', 'PUT', '/api/pos/kenh/999999/gia-rieng', (p) => ({ pin: p })],
    ['qt_xoa_tk_khach', 'công tắc khách tự xoá tài khoản', 'PUT', '/api/pos/settings', () => S({ [K.xoaTk]: '0' })],
    ['qt_xoa_tk_khach', 'danh sách khách đã xoá', 'GET', '/api/pos/v2/customers/da-xoa'],
  ];
  for (const [ma, ten, method, duong, than] of CUA) {
    const g = async (uid, pin) => goi(method, duong, await ve(uid), than ? than(pin) : undefined);
    await datQ(id.qa, [ma]);
    await datQ(id.qb, MA.filter((m) => m !== ma));
    await datQ(id.nv2, MA);
    const rChu = await g(id.chu, PIN_CHU);
    const rA = await g(id.qa, PIN_QA);
    const rB = await g(id.qb, PIN_QB);
    const rNv = await g(id.nv2, '000000');
    ca(`D ${ma} · ${ten}: chủ quán qua · quản lý có mã qua · quản lý mọi mã trừ mã này 403 · nhân viên 403`,
      qua(rChu) && qua(rA) && biCong(rB) && rNv.status === 403, [tt(rChu), tt(rA), tt(rB), tt(rNv)]);
  }
  {
    // PIN của việc được trao (Q3): quản lý gửi PIN CHỦ QUÁN thay vì PIN duyệt của mình → không qua; không gửi → không qua
    await datQ(id.qa, ['qt_goi_nap']);
    const r1 = await goi('POST', '/api/pos/goi-nap', await ve(id.qa), { ten: 'Gói Q3a', khach_tra: 100000, vao_tk: 110000, thu_tu: 90, pin: PIN_CHU });
    const r2 = await goi('POST', '/api/pos/goi-nap', await ve(id.qa), { ten: 'Gói Q3b', khach_tra: 100000, vao_tk: 110000, thu_tu: 91 });
    const r3 = await goi('POST', '/api/pos/goi-nap', await ve(id.qa), { ten: 'Gói Q3c', khach_tra: 100000, vao_tk: 110000, thu_tu: 92, pin: PIN_QA });
    const co = async (ten) => !!(await mot('SELECT id FROM pos_goi_nap WHERE ten = ?', [ten]));
    ca('D-PIN quản lý được trao gói nạp: PIN chủ quán → 400 PIN_DUYET_SAI · thiếu PIN → 400 PIN_DUYET_SAI · PIN duyệt của mình → 200 và gói có thật',
      r1.j.code === 'PIN_DUYET_SAI' && r2.j.code === 'PIN_DUYET_SAI' && r3.status === 200 && !(await co('Gói Q3a')) && !(await co('Gói Q3b')) && (await co('Gói Q3c')),
      [tt(r1), tt(r2), tt(r3)]);
  }
  {
    // cùng phép cho hộ kinh doanh + kênh bán (qt_ho_kenh) — thân HỢP LỆ để tới bước PIN (thân sai bị trả 400 trước PIN, ca D không thử được PIN)
    await datQ(id.qa, ['qt_ho_kenh']);
    const v = await ve(id.qa);
    const h1 = await goi('POST', '/api/pos/ho', v, { ten_ho_kd: 'Hộ Q3a', pin: PIN_CHU });
    const h2 = await goi('POST', '/api/pos/ho', v, { ten_ho_kd: 'Hộ Q3c', pin: PIN_QA });
    const k1 = await goi('POST', '/api/pos/kenh', v, { ten: 'Kênh Q3a', tien_to: 'QA', mau: '#123456', cong_pn: 0, phi_pn: 0, thue_pn: 0, pin: PIN_CHU });
    const k2 = await goi('POST', '/api/pos/kenh', v, { ten: 'Kênh Q3c', tien_to: 'QC', mau: '#123456', cong_pn: 0, phi_pn: 0, thue_pn: 0, pin: PIN_QA });
    const coHo = async (ten) => !!(await mot('SELECT id FROM pos_ho_kd WHERE ten_ho_kd = ?', [ten]));
    const coKenh = async (ten) => !!(await mot('SELECT id FROM pos_kenh WHERE ten = ?', [ten]));
    ca('D-PIN quản lý được trao hộ / kênh: PIN chủ quán → 400 PIN_DUYET_SAI, không ghi · PIN duyệt của mình → 200, hộ / kênh có thật',
      h1.j.code === 'PIN_DUYET_SAI' && k1.j.code === 'PIN_DUYET_SAI' && h2.status === 200 && k2.status === 200
      && !(await coHo('Hộ Q3a')) && (await coHo('Hộ Q3c')) && !(await coKenh('Kênh Q3a')) && (await coKenh('Kênh Q3c')), [tt(h1), tt(h2), tt(k1), tt(k2)]);
  }
  {
    // qt_hoan_tien — đường tiền: có mã → làm thẳng (PIN duyệt); thu lại giữa ca → cùng vé, lần sau là yêu cầu chờ duyệt (không hỏi PIN)
    const than = (pin) => ({ ma_gui: 'thuhoan' + Math.random().toString(36).slice(2, 10), order_id: 999999, so_tien: 1000, cach: 'tien_mat', ly_do: 'thử', pin_duyet: pin });
    await datQ(id.qa, []);
    await trao(id.chu, id.qa, 'qt_hoan_tien', true);
    const v = await ve(id.qa);
    const r1 = await goi('POST', '/api/pos/hoan', v, than('000000'));
    const r2 = await goi('POST', '/api/pos/hoan', v, than(PIN_QA));
    await trao(id.chu, id.qa, 'qt_hoan_tien', false);
    const r3 = await goi('POST', '/api/pos/hoan', v, than('000000'));
    const rB = await goi('POST', '/api/pos/hoan', await ve(id.qc), than('000000'));
    ca('D qt_hoan_tien: có mã → làm thẳng hỏi PIN duyệt (sai 400 PIN_DUYET_SAI, đúng qua tới đơn 404) · thu lại → CÙNG vé không còn làm thẳng (không hỏi PIN) · quản lý không mã không làm thẳng',
      r1.j.code === 'PIN_DUYET_SAI' && !LOI_PIN.includes(r2.j.code) && r2.status !== 403 && !LOI_PIN.includes(r3.j.code) && r3.status !== 200 && !LOI_PIN.includes(rB.j.code),
      [tt(r1), tt(r2), tt(r3), tt(rB)]);
    const r4 = await goi('POST', '/api/pos/hoan', await ve(id.chu), { ...than(PIN_CHU), pin: PIN_CHU });
    ca('D qt_hoan_tien K5: chủ quán làm thẳng bằng PIN chủ quán như cũ (qua PIN, tới đơn 404)', !LOI_PIN.includes(r4.j.code) && r4.status !== 403, tt(r4));
  }
  {
    // qt_lam_lai — cổng nằm trong thân hàm (kho/lamLai.js); dò ĐÚNG biểu thức vượt hạn mức
    const s = doc('server/kho/lamLai.js');
    ca('D qt_lam_lai: vượt hạn mức tính bằng !duocLam(user, \'qt_lam_lai\'), không còn so vai owner', /const vuot = !duocLam\(user, 'qt_lam_lai'\) && !tinh\.trongHanMuc\(/.test(s)
      && !/const vuot = user\.role !== 'owner'/.test(s));
  }
  {
    // Q4: ba quyền mở ô theo vai tương ứng — quản lý có mã nhưng KHÔNG có ô vẫn vào được; K5: quản lý có ô, không mã như cũ
    await datQ(id.qa, ['qt_thong_bao', 'qt_khoi_phuc', 'qt_tai_khoan']);
    const v = await ve(id.qa);
    const a1 = await goi('GET', '/api/pos/thong-bao/khoi-tao', v);
    const a2 = await goi('GET', '/api/pos/nhat-ky-cai-dat', v);
    const a3 = await goi('GET', '/api/pos/users', v);
    ca('D-Q4 quản lý có qt_thong_bao / qt_khoi_phuc / qt_tai_khoan, không ô theo vai: khoi-tao 200 (la_chu_quan true) · nhật ký Cài đặt 200 · GET /users 200',
      a1.status === 200 && a1.j.la_chu_quan === true && a2.status === 200 && a3.status === 200, [tt(a1), tt(a2), tt(a3)]);
    await quyen('manager', 'gui_thong_bao_khach', 1);
    const c1 = await goi('GET', '/api/pos/thong-bao/khoi-tao', await ve(id.qc));
    const c2 = await goi('POST', '/api/pos/thong-bao/gui-thu', await ve(id.qc), {});
    await quyen('manager', 'gui_thong_bao_khach', 0);
    const c3 = await goi('GET', '/api/pos/thong-bao/khoi-tao', await ve(id.qc));
    ca('D-Q4 K5 quản lý KHÔNG mã: có ô → khoi-tao 200, la_chu_quan false, gửi thử 403 CHI_CHU_QUAN · không ô → 403 PERMISSION_DENIED',
      c1.status === 200 && c1.j.la_chu_quan === false && c2.j.code === 'CHI_CHU_QUAN' && c3.j.code === 'PERMISSION_DENIED', [tt(c1), tt(c2), tt(c3)]);
    // K5: khoi-tao vẫn trả ĐỦ trường cũ (lần vá đầu để chú thích cuối dòng nuốt mất duoc_sua + sdt_quan)
    const c4 = await goi('GET', '/api/pos/thong-bao/khoi-tao', await ve(id.chu));
    ca('D-Q4 K5 khoi-tao vẫn trả duoc_sua (boolean) + sdt_quan cho chủ quán và quản lý được trao',
      c4.status === 200 && typeof c4.j.duoc_sua === 'boolean' && 'sdt_quan' in c4.j && typeof a1.j.duoc_sua === 'boolean' && 'sdt_quan' in a1.j,
      [Object.keys(c4.j || {}).join(','), Object.keys(a1.j || {}).join(',')]);
    const n = await goi('GET', '/api/pos/nhat-ky-cai-dat', v);
    ca('D-Q4 nhật ký Cài đặt: cờ khoi_phuc_duoc tính bằng CÙNG duocLam (quản lý có qt_khoi_phuc — trường có, kiểu boolean)', n.status === 200
      && Array.isArray(n.j.data) && n.j.data.every((d) => typeof d.khoi_phuc_duoc === 'boolean')
      && /khoi_phuc_duoc: nk\.khoiPhucDuoc\(d\) && await duoc\(d\)/.test(doc('server/routes/nhat-ky-cai-dat.js')), tt(n));
    // vòng sửa 1 (soát lỗi 2): cửa Hạng thành viên tự đòi PIN CHỦ QUÁN — quản lý có qt_khoi_phuc bị chặn TRƯỚC PIN (không tốn lượt PIN chủ quán cả quán), nút ẩn
    const nkId = Number((await db.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu)
      VALUES ('2026-12-23T10:00:00', 'chu', 'owner', 'Hạng thành viên', 'tiers', '1', 'name', 'Tên hạng', 'Vàng', 'Vàng 2', NULL)`)).lastInsertRowid);
    const saiTruoc = Number((await db.queryOne('SELECT sai FROM pos_pin_chu_quan WHERE id = 1'))?.sai ?? 0);
    const kp = await goi('PUT', '/api/pos/tiers', v, { tiers: [], khoi_phuc_tu: nkId, pin: PIN_QA });
    const kp2 = await goi('GET', `/api/pos/nhat-ky-cai-dat/${nkId}/khoi-phuc`, v);
    const saiSau = Number((await db.queryOne('SELECT sai FROM pos_pin_chu_quan WHERE id = 1'))?.sai ?? 0);
    const coDong = async (uid) => ((await goi('GET', '/api/pos/nhat-ky-cai-dat', await ve(uid))).j.data || []).find((d) => Number(d.id) === nkId);
    const dQa = await coDong(id.qa), dChu = await coDong(id.chu);
    ca('D-KP quản lý có qt_khoi_phuc khôi phục dòng Hạng thành viên → 403 CHI_CHU_QUAN (cả dựng yêu cầu), bộ đếm sai PIN chủ quán KHÔNG tăng; cờ khoi_phuc_duoc: quản lý false · chủ quán true',
      kp.j.code === 'CHI_CHU_QUAN' && kp2.j.code === 'CHI_CHU_QUAN' && saiSau === saiTruoc && dQa?.khoi_phuc_duoc === false && dChu?.khoi_phuc_duoc === true,
      [tt(kp), tt(kp2), saiTruoc, saiSau, dQa?.khoi_phuc_duoc, dChu?.khoi_phuc_duoc]);
    // vòng sửa 2 (soát vòng 2 lỗi 4, luật 5 "không có quyền thì không hiện"): cờ + dựng yêu cầu xét CỔNG CỬA ĐÍCH (CONG_CUA) + khoá có quyền thêm riêng (QT_KHOA)
    await quyen('manager', 'manage_settings', 1);
    const themNk = async (cua, khoa, man) => Number((await db.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu)
      VALUES ('2026-12-23T10:05:00', 'chu', 'owner', ?, ?, '1', ?, 'Mục thử', '1', '0', NULL)`, [man, cua, khoa])).lastInsertRowid);
    const nkGoi = await themNk('goi_nap', 'ten', 'Gói nạp tiền'), nkDq = await themNk('cai_dat', 'doi_qua_bat', 'App khách hàng'), nkFl = await themNk('cai_dat', 'flash_bat', 'Giờ vàng');
    const coCo = async (uid, nid) => ((await goi('GET', '/api/pos/nhat-ky-cai-dat', await ve(uid))).j.data || []).find((d) => Number(d.id) === nid)?.khoi_phuc_duoc;
    const kg1 = await goi('GET', `/api/pos/nhat-ky-cai-dat/${nkGoi}/khoi-phuc`, v);
    const kc1 = [await coCo(id.qa, nkGoi), await coCo(id.qa, nkDq), await coCo(id.qa, nkFl), await coCo(id.chu, nkGoi), await coCo(id.chu, nkDq)];
    await datQ(id.qa, ['qt_thong_bao', 'qt_khoi_phuc', 'qt_tai_khoan', 'qt_goi_nap', 'qt_ban_khong_kiem']);
    const kg2 = await goi('GET', `/api/pos/nhat-ky-cai-dat/${nkGoi}/khoi-phuc`, await ve(id.qa));
    const kc2 = [await coCo(id.qa, nkGoi), await coCo(id.qa, nkDq)];
    await datQ(id.qa, ['qt_thong_bao', 'qt_khoi_phuc', 'qt_tai_khoan']);
    ca('D-KP2 quản lý có qt_khoi_phuc, THIẾU quyền cửa đích: dòng Gói nạp + dòng "đổi quà" (qt_ban_khong_kiem) cờ false, dựng yêu cầu Gói nạp 403 PERMISSION_DENIED · dòng Giờ vàng (ô manage_settings) cờ true · chủ quán cờ true',
      kc1[0] === false && kc1[1] === false && kc1[2] === true && kc1[3] === true && kc1[4] === true && kg1.status === 403 && kg1.j.code === 'PERMISSION_DENIED', [kc1, tt(kg1)]);
    ca('D-KP2 K5 trao thêm qt_goi_nap + qt_ban_khong_kiem → hai dòng đó cờ true, dựng yêu cầu Gói nạp không còn 403', kc2[0] === true && kc2[1] === true && kg2.status !== 403,
      [kc2, tt(kg2)]);
    // KHOÁ (bài học soát vòng 2): bảng cổng khớp ĐÚNG middleware đứng trước nk.choKhoiPhuc(cửa) ở MỌI file máy chủ; file tự gọi kiemPinChuQuan → cửa chỉ chủ quán
    const NK = R('utils/nhatKyCaiDat.js');
    const moiTep = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' ? [] : moiTep(path.join(d, e.name)))
      : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
    const cuaRoute = {}, cuaPinChu = [];
    for (const f of moiTep(MAY_CHU)) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/(\w+)(?:\('([\w]+)'\))?, nk\.choKhoiPhuc\('(\w+)'\)/g)) {
        const dn = src.match(new RegExp(`const ${m[1]} = (?:checkPermission|chiChuHoac)\\((?:'(\\w+)'|(CHI_CHU))`));
        cuaRoute[m[3]] = m[1] === 'checkPermission' ? m[2] : dn ? (dn[1] || 'chi_chu_quan') : m[1] === 'chiChu' ? 'chi_chu_quan' : '?' + m[1];
        if (/kiemPinChuQuan\(/.test(src)) cuaPinChu.push(m[3]);
      }
    }
    const dqSet = (doc('server/routes/settings.js').match(/KHOA_DOI_QUA in settings && !duocLam\(req\.user, '(\w+)'\)/) || [])[1];
    ca('D-KP4 KHOÁ bảng cổng cửa đích CONG_CUA = ĐÚNG middleware trước nk.choKhoiPhuc ở mọi file (so bằng, đủ 8 cửa) · file tự gọi kiemPinChuQuan → cửa trong CUA_CHI_CHU_KHOI_PHUC · khoá "đổi quà" theo quyền thêm của thân settings.js',
      !!NK.CONG_CUA && Object.keys(cuaRoute).length === 8 && JSON.stringify(Object.entries(cuaRoute).sort()) === JSON.stringify(Object.entries(NK.CONG_CUA).sort())
        && cuaPinChu.length > 0 && cuaPinChu.every((c) => NK.CUA_CHI_CHU_KHOI_PHUC?.has(c)) && !!dqSet && NK.QT_KHOA?.cai_dat?.doi_qua_bat === dqSet,
      [cuaRoute, NK.CONG_CUA, cuaPinChu, dqSet]);
  }
  {
    // N2: trao có hiệu lực ngay, cùng vé
    await datQ(id.qa, []);
    const v = await ve(id.qa);
    const r1 = await goi('GET', '/api/pos/in/tram', v);
    await trao(id.chu, id.qa, 'qt_may_in', true);
    const r2 = await goi('GET', '/api/pos/in/tram', v);
    ca('D-N2 trao giữa phiên: cùng vé, trước 403 → sau khi trao 200 (không đăng nhập lại)', biCong(r1) && r2.status === 200, [tt(r1), tt(r2)]);
  }

  // ═══ E — mục 7 luôn chỉ chủ quán ═══
  muc('E — mục 7: quản lý có ĐỦ 14 quyền thêm (+ mọi ô) vẫn 403');
  {
    await datQ(id.qa, MA);
    for (const q of ['manage_users', 'manage_permissions', 'export_data', 'cap_hang', 'topup_balance', 'adjust_balance']) await quyen('manager', q, 1);
    const v = await ve(id.qa);
    const E = [
      ['lưu "Ai được làm gì"', 'PUT', '/api/pos/users/permissions/staff', { permissions: { view_reports: true } }],
      ['xem "Ai được làm gì"', 'GET', '/api/pos/users/permissions'],
      ['đặt PIN chủ quán', 'POST', '/api/pos/membership/pin-chu-quan', { mat_khau: 'qa_mk', pin: '1111', pin_lai: '1111' }],
      ['trao quyền thêm', 'PUT', `/api/pos/users/${id.qc}/quyen-them`, { ma: 'qt_qua', bat: true }],
      ['đặt lại PIN duyệt người khác', 'DELETE', `/api/pos/users/${id.qb}/pin-duyet`],
      ['Cài đặt kho (Q6 — không trao được)', 'PUT', '/api/pos/settings', S({ kho_xuat_can_duyet: '1' })],
      ['bắt buộc đồng ý chính sách', 'PUT', '/api/pos/settings', S({ [R('utils/dongY.js').KHOA_BAT_BUOC]: '1' })],
      ['tải sao lưu', 'GET', '/api/pos/backup/export-all'],
      ['tải một bảng sao lưu', 'GET', '/api/pos/backup/export/pos_users'],
      // vòng sửa 1 (soát lỗi 3): huỷ thẳng gift card khách đã trả tiền KHÔNG thuộc qt_goi_nap ("cài + in lại phiếu") — chỉ chủ quán như gốc
      ['huỷ thẳng gift card (PIN duyệt)', 'POST', '/api/pos/gift-card/999999/huy', { ly_do: 'thử huỷ', pin: PIN_QA }],
    ];
    for (const [ten, method, duong, than] of E) {
      const r = await goi(method, duong, v, than);
      ca(`E ${ten} → 403`, r.status === 403, tt(r));
    }
    for (const q of ['manage_permissions', 'export_data', 'cap_hang', 'topup_balance', 'adjust_balance']) await quyen('manager', q, 0);
    const p = await mot("SELECT allowed FROM pos_permissions WHERE role = 'manager' AND permission = 'manage_permissions'");
    ca('E chủ quán vẫn mở "Ai được làm gì" (GET 200)', (await goi('GET', '/api/pos/users/permissions', await ve(id.chu))).status === 200, p);
    const ds = (await goi('GET', '/api/pos/users/permissions', await ve(id.chu))).j.all_permissions || [];
    ca('E ô manage_permissions không còn là ô tick trên màn (chỉ còn dòng chữ chỉ chủ quán)', !ds.some((x) => x.key === 'manage_permissions' && !x.chi_chu), ds.length);
  }

  // ═══ F — luật 9: quản lý chỉ thấy mình + cấp dưới ═══
  muc('F — luật 9: quản lý được trao qt_tai_khoan chỉ thấy MÌNH + cấp dưới; ghi chỉ cấp dưới');
  {
    await datQ(id.qa, ['qt_tai_khoan']);
    await quyen('manager', 'manage_users', 0);
    const v = await ve(id.qa);
    const r = await goi('GET', '/api/pos/users', v);
    const ten = Array.isArray(r.j) ? r.j.map((u) => u.username).sort() : [];
    const nvDs = (await db.query("SELECT username FROM pos_users WHERE role = 'staff'")).map((u) => u.username);
    ca('F1 GET /users của qa = ĐÚNG qa + mọi nhân viên (không quản lý khác, không chủ quán)', r.status === 200
      && JSON.stringify(ten) === JSON.stringify(['qa', ...nvDs].sort()), ten);
    const p1 = await goi('PUT', `/api/pos/users/${id.qb}`, v, { display_name: 'đổi' });
    const p2 = await goi('PUT', `/api/pos/users/${id.chu}`, v, { display_name: 'đổi' });
    const p3 = await goi('PUT', `/api/pos/users/${id.qb}/password`, v, { new_password: 'abcdef' });
    const p4 = await goi('DELETE', `/api/pos/users/${id.qb}`, v);
    const p5 = await goi('POST', '/api/pos/users', v, { username: 'f5', password: 'abcdef', role: 'manager' });
    const p6 = await goi('POST', '/api/pos/users', v, { username: 'f6', password: 'abcdef', role: 'owner' });
    ca('F2 sửa / đặt lại mật khẩu / xoá quản lý khác hoặc chủ quán, tạo manager / owner → 403', [p1, p2, p3, p4, p5, p6].every((x) => x.status === 403),
      [p1, p2, p3, p4, p5, p6].map(tt));
    const k1 = await goi('POST', '/api/pos/users', v, { username: 'f7', password: 'abcdef', role: 'staff' });
    const fid = k1.j.user?.id;
    const k2 = fid ? await goi('PUT', `/api/pos/users/${fid}`, v, { is_active: 0 }) : { status: 0, j: {} };
    const k3 = fid ? await goi('PUT', `/api/pos/users/${fid}`, v, { is_active: 1 }) : { status: 0, j: {} };
    const k4 = fid ? await goi('PUT', `/api/pos/users/${fid}/password`, v, { new_password: 'ghijkl' }) : { status: 0, j: {} };
    const k5 = await goi('PUT', `/api/pos/users/${id.qa}`, v, { display_name: 'Tên mới qa' });
    ca('F3 K5 tạo nhân viên 201 · khoá / mở khoá 200 · đặt lại mật khẩu nhân viên 200 · sửa tên mình 200', k1.status === 201 && k2.status === 200 && k3.status === 200
      && k4.status === 200 && k5.status === 200, [tt(k1), tt(k2), tt(k3), tt(k4), tt(k5)]);
    const k6 = await goi('PUT', `/api/pos/users/${id.qa}`, v, { role: 'staff' });
    ca('F4 không tự đổi vai của mình → 403', k6.status === 403, tt(k6));
    const o = await goi('GET', '/api/pos/users', await ve(id.chu));
    ca('F5 K5 chủ quán GET /users thấy TẤT CẢ tài khoản (gồm qb, chu)', Array.isArray(o.j) && o.j.length === Number((await mot('SELECT COUNT(*) AS n FROM pos_users')).n), tt(o));
    await quyen('manager', 'manage_users', 1);
    const m = await goi('GET', '/api/pos/users', await ve(id.qc));
    await quyen('manager', 'manage_users', 0);
    ca('F6 quản lý có ô manage_users (không mã) cũng theo cùng vị từ: không thấy qb / chủ quán', Array.isArray(m.j) && !m.j.some((u) => ['qb', 'chu', 'admin'].includes(u.username))
      && m.j.some((u) => u.username === 'qc'), tt(m));
  }
  {
    // đổi vai manager → staff: quyền thêm bị xoá; khoá tài khoản: phien_so tăng như cũ
    await datQ(id.qmoi, ['qt_qua']);
    const pv = Number((await nd(id.qmoi)).phien_so);
    const r = await goi('PUT', `/api/pos/users/${id.qmoi}`, await ve(id.chu), { role: 'staff' });
    const u = await nd(id.qmoi);
    ca('F7 đổi vai quản lý → nhân viên: phien_so tăng, quyen_them rỗng (lên lại quản lý không tự sống lại)', r.status === 200 && Number(u.phien_so) === pv + 1
      && !u.quyen_them, [tt(r), u.quyen_them]);
    // vòng sửa 1 (soát lỗi 6): thu NGẦM (đổi vai, xoá tài khoản) cũng là "tắt" — nhật ký riêng mỗi mã một dòng bat 0, ai = người làm
    const nkQ = async (uid) => { const r = await thu(() => db.query('SELECT quyen, bat, ai FROM pos_quyen_them_nk WHERE user_id = ? ORDER BY id', [uid]));
      return Array.isArray(r) ? r : []; };   // bản gốc chưa có bảng: thu trả { loi } → coi như rỗng (ca đỏ, bài không sập)
    const nkMoi = await nkQ(id.qmoi);
    ca('F7b đổi vai làm mất quyền thêm → nhật ký riêng có dòng qt_qua · bat 0 · ai chu', JSON.stringify(nkMoi.map((x) => [x.quyen, Number(x.bat), x.ai])) === '[["qt_qua",0,"chu"]]', nkMoi);
    const qxoa = await tao('qxoa', 'manager');
    await datQ(qxoa, ['qt_hoan_tien', 'qt_qua']);
    const rx = await goi('DELETE', `/api/pos/users/${qxoa}`, await ve(id.chu));
    const nkXoa = await nkQ(qxoa);
    ca('F7c xoá tài khoản quản lý có 2 quyền thêm → 200, nhật ký riêng 2 dòng bat 0 (qt_hoan_tien, qt_qua) · ai chu', rx.status === 200
      && JSON.stringify(nkXoa.map((x) => [x.quyen, Number(x.bat), x.ai])) === '[["qt_hoan_tien",0,"chu"],["qt_qua",0,"chu"]]', [tt(rx), nkXoa]);
    const r2 = await goi('PUT', `/api/pos/users/${id.qmoi}`, await ve(id.chu), { display_name: 'Đổi tên thôi' });
    ca('F7d K5 sửa tên (không đổi vai) → 200, không thêm dòng nhật ký riêng', r2.status === 200 && (await nkQ(id.qmoi)).length === 1, tt(r2));
  }

  // ═══ G — luật 12: In lại gift card xin ĐÍCH DANH ═══
  muc('G — luật 12: xin "In lại gift card" chọn đúng một người duyệt (mặc định chủ quán)');
  {
    const V = R('viec/duLieu.js');
    const luc = R('utils/helpers.js').getNow();
    await quyen('manager', 'manage_users', 0);
    const taoThe = async (ma) => Number((await db.run(`INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, order_id, mua_luc, het_han_nhap, lan_in, in_boi, in_luc)
      VALUES (?, 1, 'Thẻ', 100000, 100000, 1, ?, '2099-01-01T00:00:00', 1, 'nvxin', ?)`, [ma, luc, luc])).lastInsertRowid);
    const t1 = await taoThe('THU1234567890');
    const ds = await goi('GET', '/api/pos/viec/nguoi-duyet?loai=in_gift', await ve(id.nvxin));
    ca('G1 GET /viec/nguoi-duyet?loai=in_gift: chủ quán đứng đầu, có quản lý duyệt được; không có người xin; không lộ trường khác (username, ten, role)',
      ds.status === 200 && Array.isArray(ds.j.data) && ds.j.data[0]?.role === 'owner' && ds.j.data.some((n) => n.username === 'qa')
        && !ds.j.data.some((n) => n.username === 'nvxin') && ds.j.data.every((n) => JSON.stringify(Object.keys(n).sort()) === '["role","ten","username"]'), tt(ds));
    const x = await goi('POST', '/api/pos/viec/yeu-cau', await ve(id.nvxin), { gift_id: t1, ly_do_ma: 'mat_phieu', nguoi_duyet: 'qa' });
    const yid = x.j.yeu_cau?.id;
    const y = yid ? await mot('SELECT nguoi_duyet_chon FROM pos_yeu_cau WHERE id = ?', [yid]) : null;
    ca('G2 nhân viên xin in chọn qa → 200, yêu cầu ghi nguoi_duyet_chon = qa', x.status === 200 && y?.nguoi_duyet_chon === 'qa', [tt(x), y]);
    const hb = await goi('GET', '/api/pos/viec/hop', await ve(id.qb));
    const ha = await goi('GET', '/api/pos/viec/hop', await ve(id.qa));
    const hc = await goi('GET', '/api/pos/viec/hop', await ve(id.chu));
    const co = (h) => JSON.stringify(h.j.cho || []).includes(`"id":${yid}`);
    ca('G3 hộp Cần duyệt: qb KHÔNG thấy thẻ · qa thấy · chủ quán thấy', !co(hb) && co(ha) && co(hc), [tt(hb), co(hb), co(ha), co(hc)]);
    const db1 = await goi('POST', `/api/pos/viec/yeu-cau/${yid}/duyet`, await ve(id.qb), { pin_duyet: PIN_QB });
    ca('G4 qb gọi thẳng duyệt thẻ gửi qa → 403 NGUOI_DUYET_KHAC', db1.status === 403 && db1.j.code === 'NGUOI_DUYET_KHAC', tt(db1));
    const t2 = await taoThe('THU2234567890');
    const sai = await goi('POST', '/api/pos/viec/yeu-cau', await ve(id.nvxin), { gift_id: t2, ly_do_ma: 'mat_phieu', nguoi_duyet: 'nv' });
    ca('G5 chọn người không duyệt được (nhân viên) → 400 NGUOI_DUYET_SAI, không ghi', sai.status === 400 && sai.j.code === 'NGUOI_DUYET_SAI'
      && !(await mot("SELECT id FROM pos_yeu_cau WHERE loai = 'in_gift' AND doi_tuong_id = ?", [t2])), tt(sai));
    const md = await goi('POST', '/api/pos/viec/yeu-cau', await ve(id.nvxin), { gift_id: t2, ly_do_ma: 'mat_phieu' });
    const y2 = md.j.yeu_cau?.id ? await mot('SELECT nguoi_duyet_chon FROM pos_yeu_cau WHERE id = ?', [md.j.yeu_cau.id]) : null;
    const chuDau = (await V.nguoiDuyetChon(db, 'in_gift', 'nvxin'))[0]?.username;
    ca('G6 không chọn (tab quầy cũ) → mặc định chủ quán đứng đầu danh sách (không gửi tất cả)', md.status === 200 && y2?.nguoi_duyet_chon && y2.nguoi_duyet_chon === chuDau,
      [tt(md), y2, chuDau]);
    const da = await goi('POST', `/api/pos/viec/yeu-cau/${yid}/duyet`, await ve(id.qa), { pin_duyet: PIN_QA });
    const xl = await mot('SELECT trang_thai, nguoi_xu_ly FROM pos_yeu_cau WHERE id = ?', [yid]);
    ca('G7 qa duyệt bằng PIN duyệt của mình → 200, nhật ký ghi nguoi_xu_ly = qa', da.status === 200 && xl?.trang_thai === 'duyet' && xl.nguoi_xu_ly === 'qa', [tt(da), xl]);
    // vòng sửa 2 (soát vòng 2 lỗi 1, Q11): luật 12 cho Chỉnh ví tay + Huỷ gift card — màn ViKhach / GiftCardKhach (components, không thuộc bản mẫu)
    const T = R('viec/tinh.js');
    // QUYEN-THEM-2 + OTP-QUAY-2 (chủ quán duyệt 24.12 — LUAT §6.7: thêm đúng loại phiếu ghi, vẫn so BẰNG): + phieu_kho, huy_hoan_ngoai_may, vuot_cap_ma
    ca('G8 loại người gửi chọn người duyệt = ĐÚNG in_gift, chinh_vi, huy_gift, phieu_kho, huy_hoan_ngoai_may, vuot_cap_ma, huy_ho_khac (DONVI-1b) (K5: kim_cuong / tang_tay không đổi)',
      JSON.stringify(T.LOAI_CHON) === '["in_gift","chinh_vi","huy_gift","phieu_kho","huy_hoan_ngoai_may","vuot_cap_ma","huy_ho_khac"]', T.LOAI_CHON);
    for (const loai of ['chinh_vi', 'huy_gift']) {
      await db.run(`INSERT INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio, sua_boi, sua_luc) VALUES (?, 'ql', 1, 240, 0, 'thu', ?)
        ON CONFLICT(loai) DO UPDATE SET ai_duyet = 'ql'`, [loai, luc]);
    }
    const dsV = await goi('GET', '/api/pos/viec/nguoi-duyet?loai=chinh_vi', await ve(id.nvxin));
    ca('G9 GET /viec/nguoi-duyet?loai=chinh_vi (Cài đặt việc "Quản lý hoặc chủ quán"): chủ quán đứng đầu, có qa, không có người xin',
      dsV.status === 200 && dsV.j.data?.[0]?.role === 'owner' && dsV.j.data.some((n) => n.username === 'qa') && !dsV.j.data.some((n) => n.username === 'nvxin'), tt(dsV));
    const vi = async (sdt, them) => goi('POST', '/api/pos/viec/yeu-cau', await ve(id.nvxin),
      { loai: 'chinh_vi', phone: sdt, amount: 50000, customer_name: 'Khách thử', reason: 'thử chọn người duyệt', ...them });
    const chonCua = async (r) => (r.j.yeu_cau?.id ? (await mot('SELECT nguoi_duyet_chon FROM pos_yeu_cau WHERE id = ?', [r.j.yeu_cau.id]))?.nguoi_duyet_chon : undefined);
    const v1 = await vi('0912000101', { nguoi_duyet: 'qa' });
    const dv = v1.j.yeu_cau?.id ? await goi('POST', `/api/pos/viec/yeu-cau/${v1.j.yeu_cau.id}/duyet`, await ve(id.qb), { pin_duyet: PIN_QB }) : { status: 0, j: {} };
    const n1 = await chonCua(v1);
    ca('G10 nhân viên xin Chỉnh ví chọn qa → 200, nguoi_duyet_chon = qa; qb duyệt → 403 NGUOI_DUYET_KHAC', v1.status === 200 && n1 === 'qa'
      && dv.status === 403 && dv.j.code === 'NGUOI_DUYET_KHAC', [tt(v1), n1, tt(dv)]);
    const v2 = await vi('0912000102', {});
    const n2 = await chonCua(v2);
    ca('G11 Chỉnh ví không chọn (tab quầy cũ) → mặc định chủ quán đứng đầu danh sách', v2.status === 200 && !!n2 && n2 === chuDau, [tt(v2), n2, chuDau]);
    const v3 = await vi('0912000103', { nguoi_duyet: 'nv' });
    ca('G12 Chỉnh ví chọn nhân viên → 400 NGUOI_DUYET_SAI, không ghi', v3.status === 400 && v3.j.code === 'NGUOI_DUYET_SAI'
      && !(await mot("SELECT id FROM pos_yeu_cau WHERE loai = 'chinh_vi' AND khach_sdt = '0912000103'")), tt(v3));
    const t3 = await taoThe('THU3234567890');
    const h1 = await goi('POST', '/api/pos/viec/yeu-cau', await ve(id.nvxin), { loai: 'huy_gift', gift_id: t3, ly_do: 'khách đổi ý', nguoi_duyet: 'qa' });
    const n3 = await chonCua(h1);
    const h2 = await goi('POST', '/api/pos/viec/yeu-cau', await ve(id.nvxin), { loai: 'huy_gift', gift_id: await taoThe('THU4234567890'), ly_do: 'khách đổi ý', nguoi_duyet: 'nv' });
    ca('G13 nhân viên xin Huỷ gift card chọn qa → 200, nguoi_duyet_chon = qa · chọn nhân viên → 400 NGUOI_DUYET_SAI', h1.status === 200 && n3 === 'qa'
      && h2.status === 400 && h2.j.code === 'NGUOI_DUYET_SAI', [tt(h1), n3, tt(h2)]);
    // K5 (đột biến VS-CHON-XIN-LAM-THANG): quản lý LÀM THẲNG bằng PIN duyệt không phải xin — không ghi người duyệt, `nguoi_duyet` lạ không chặn oan
    const lt = await goi('POST', '/api/pos/viec/yeu-cau', await ve(id.qa), { loai: 'chinh_vi', phone: '0912000104', amount: 30000, customer_name: 'Khách thử',
      reason: 'thử làm thẳng', nguoi_duyet: 'nv', pin_duyet: PIN_QA, ma_gui: 'qtlamthang01' });
    const nlt = lt.j.yeu_cau?.id ? await mot('SELECT trang_thai, nguoi_duyet_chon FROM pos_yeu_cau WHERE id = ?', [lt.j.yeu_cau.id]) : null;
    ca('G14 K5 quản lý làm thẳng Chỉnh ví bằng PIN duyệt (kèm nguoi_duyet lạ) → 200, đã duyệt ngay, nguoi_duyet_chon NULL',
      lt.status === 200 && nlt?.trang_thai === 'duyet' && nlt.nguoi_duyet_chon == null, [tt(lt), nlt]);
    // vòng sửa 4 (soát vòng 3 nghi ngờ, phiếu luật 12 "người được chọn bị gỡ quyền trong lúc chờ → thẻ về chủ quán"): qa được chọn, chủ quán đổi Cài đặt về "Chỉ chủ quán"
    const g15 = await vi('0912000105', { nguoi_duyet: 'qa' });
    await db.run("UPDATE pos_viec_cai_dat SET ai_duyet = 'chu' WHERE loai = 'chinh_vi'");
    const g15a = g15.j.yeu_cau?.id ? await goi('POST', `/api/pos/viec/yeu-cau/${g15.j.yeu_cau.id}/duyet`, await ve(id.qa), { pin_duyet: PIN_QA }) : { status: 0, j: {} };
    const g15b = g15.j.yeu_cau?.id ? await goi('POST', `/api/pos/viec/yeu-cau/${g15.j.yeu_cau.id}/duyet`, await ve(id.chu), { pin: PIN_CHU }) : { status: 0, j: {} };
    await db.run("UPDATE pos_viec_cai_dat SET ai_duyet = 'ql' WHERE loai = 'chinh_vi'");
    ca('G15 người được chọn (qa) mất quyền duyệt khi đang chờ (Cài đặt về "Chỉ chủ quán") → qa 403 CAN_CHU_QUAN, chủ quán duyệt được 200',
      g15.status === 200 && g15a.status === 403 && g15a.j.code === 'CAN_CHU_QUAN' && g15b.status === 200, [tt(g15), tt(g15a), tt(g15b)]);
    // vòng sửa 5 (soát bảo mật lần 1, lỗ giữ 8/10): "Cài đặt giao việc" KHÔNG mở loại việc có tiền — quản lý đặt chinh_vi "Quản lý hoặc chủ quán" rồi tự
    // chỉnh ví bằng PIN duyệt của mình (phiếu mục 7: chỉnh số dư ví tay chỉ chủ quán; mục 6: hoàn tiền, gift card là quyền tiền riêng)
    const LOAI_TIEN = ['in_gift', 'chinh_vi', 'kim_cuong', 'huy_gift', 'huy_hoan_ngoai_may', 'huy_ho_khac', 'hoan_tien', 'tang_tay'];
    ca('S1 loại việc có tiền = ĐÚNG 8 loại (in lại gift card, chỉnh ví, Kim Cương, huỷ gift card, huỷ đơn hoàn ngoài máy, huỷ đơn hộ khác (DONVI-1b), hoàn tiền, tặng tay)',
      JSON.stringify(Object.keys(T.LOAI).filter((m) => T.LOAI[m].tien)) === JSON.stringify(LOAI_TIEN), Object.keys(T.LOAI).filter((m) => T.LOAI[m].tien));
    await datQ(id.qa, ['qt_giao_viec']);
    const cdv = async (uid, cai, pin) => goi('PUT', '/api/pos/viec/cai-dat', await ve(uid), { cai_dat: cai, pin });
    await db.run("UPDATE pos_viec_cai_dat SET ai_duyet = 'chu' WHERE loai = 'chinh_vi'");
    const s2 = await cdv(id.qa, { chinh_vi: { ai_duyet: 'ql' } }, PIN_QA);
    const s2d = (await mot("SELECT ai_duyet FROM pos_viec_cai_dat WHERE loai = 'chinh_vi'"))?.ai_duyet;
    ca('S2 quản lý có "Cài đặt giao việc" đặt Chỉnh ví "Quản lý hoặc chủ quán" (đúng PIN duyệt) → 403 CHI_CHU_QUAN, cài đặt vẫn "Chỉ chủ quán"',
      s2.status === 403 && s2.j.code === 'CHI_CHU_QUAN' && s2d === 'chu', [tt(s2), s2d]);
    const s3 = [];
    for (const loai of LOAI_TIEN.filter((m) => m !== 'chinh_vi')) s3.push([loai, (await cdv(id.qa, { [loai]: { im_ngoai_gio: 1 } }, PIN_QA)).status]);
    const s3b = await cdv(id.qa, { giao_viec: { het_han_phut: 20 }, huy_gift: { de_biet: 0 } }, PIN_QA);
    const s3d = (await mot("SELECT het_han_phut FROM pos_viec_cai_dat WHERE loai = 'giao_viec'"))?.het_han_phut;
    ca('S3 quản lý gửi BẤT KỲ ô nào của loại có tiền (kể cả kèm loại không tiền) → 403, không ghi gì', s3.every(([, st]) => st === 403) && s3b.status === 403
      && Number(s3d) !== 20, [s3, tt(s3b), s3d]);
    const s4 = [await cdv(id.qa, { giao_viec: { het_han_phut: 20 } }, PIN_QA), await cdv(id.qa, { lam_lai: { ai_duyet: 'chu' } }, PIN_QA),
      await cdv(id.qa, { phieu_kho: { im_ngoai_gio: 1 } }, PIN_QA)];
    ca('S4 K5 quản lý có "Cài đặt giao việc" vẫn sửa loại KHÔNG tiền (việc được giao, làm lại ly, phiếu kho) → 200', s4.every((r) => r.status === 200), s4.map(tt));
    const s5 = await cdv(id.chu, { chinh_vi: { ai_duyet: 'ql' }, lam_lai: { ai_duyet: 'ql' } }, PIN_CHU);
    ca('S5 K5 chủ quán vẫn sửa loại có tiền (Chỉnh ví "Quản lý hoặc chủ quán") → 200', s5.status === 200
      && (await mot("SELECT ai_duyet FROM pos_viec_cai_dat WHERE loai = 'chinh_vi'"))?.ai_duyet === 'ql', tt(s5));
    const cdvSrc = doc('client/src/pages/Viec/CaiDatViec.jsx');
    ca('S6 màn Cài đặt việc (tĩnh): quản lý (PIN duyệt) thấy ô của loại có tiền bị khoá — 4 ô của dòng đọc laChu của DÒNG', /const khoaTien = pinDuyet && !!l\.tien;/.test(cdvSrc)
      && /const laChu = laChuTong && !khoaTien;/.test(cdvSrc) && (cdvSrc.match(/disabled=\{!laChu[ }]/g) || []).length === 4);
    void luc;
  }

  // ═══ H — bước nâng cấp, sao lưu ═══
  muc('H — bước nâng cấp 103 · sao lưu không xuất băm PIN duyệt');
  {
    const tep = path.join(MAY_CHU, 'nang_cap', '103_quyen_them.js');
    const cot = (await db.query('PRAGMA table_info(pos_users)')).map((c) => c.name);
    ca('H1 kho mới: pos_users có cột quyen_them, pin_duyet_bam; có bảng pos_quyen_them_nk', cot.includes('quyen_them') && cot.includes('pin_duyet_bam')
      && !!(await mot("SELECT 1 AS c FROM sqlite_master WHERE type = 'table' AND name = 'pos_quyen_them_nk'")), cot.slice(-4));
    await db.run("UPDATE pos_permissions SET allowed = 1 WHERE permission = 'manage_permissions' AND role IN ('manager', 'staff')");
    let loi = null;
    try { await require(tep).chay(db, { themCot: async () => {} }); await require(tep).chay(db, { themCot: async () => {} }); } catch (e) { loi = e.message; }
    const p = await db.query("SELECT role, allowed FROM pos_permissions WHERE permission = 'manage_permissions' ORDER BY role");
    ca('H2 bước 103 chạy trên kho đã bật tay manage_permissions cho manager / staff → cả hai 0, owner giữ nguyên; chạy lần hai không lỗi',
      loi === null && p.filter((x) => x.role !== 'owner').every((x) => Number(x.allowed) === 0) && p.filter((x) => x.role !== 'owner').length >= 2, [loi, p]);
    // kho thử dựng riêng không có pos_users / pos_permissions (thu_KHAPI3 C4b, thu_KHO2a E6b) → bước 103 bỏ qua phần của bảng đó, không lỗi
    const daGoi = [];
    let loi4 = null;
    try {
      await require(tep).chay({ queryOne: async () => null, run: async (sql) => { daGoi.push(String(sql).trim().split(/\s+/).slice(0, 4).join(' ')); return { changes: 0 }; } },
        { themCot: async (bang, c) => { daGoi.push('themCot ' + bang + ' ' + c.split(' ')[0]); } });
    } catch (e) { loi4 = e.message; }
    ca('H4 bước 103 trên kho KHÔNG có pos_users / pos_permissions: không thêm cột, không UPDATE quyền, vẫn tạo bảng nhật ký, không lỗi',
      loi4 === null && !daGoi.some((x) => /themCot pos_users|UPDATE pos_permissions/.test(x)) && daGoi.some((x) => /CREATE TABLE IF NOT/.test(x)), [loi4, daGoi]);
    const bk = doc('server/routes/backup.js');
    ca('H3 sao lưu: pos_users boCot có password + pin_duyet_bam; pos_quyen_them_nk có trong BACKUP_TABLES',
      /name: 'pos_users'[^\n]*boCot: \['password', 'pin_duyet_bam'\]/.test(bk) && /name: 'pos_quyen_them_nk'/.test(bk));
    // vòng sửa 1 (soát lỗi 7): sổ chỉ-thêm không bị khôi phục bằng tệp (DELETE rồi chép lại) · /backup/info không lộ cho người khác owner
    const iK = bk.indexOf('const BANG_KHONG_KHOI_PHUC'), dsK = iK < 0 ? '' : bk.slice(iK, bk.indexOf('];', iK));
    ca('H5 pos_quyen_them_nk nằm trong BANG_KHONG_KHOI_PHUC (tệp cũ không xoá / giả được nhật ký trao quyền)', /'pos_quyen_them_nk'/.test(dsK), iK);
    await quyen('manager', 'export_data', 1);
    const iQ = await goi('GET', '/api/pos/backup/info', await ve(id.qc));
    const iC = await goi('GET', '/api/pos/backup/info', await ve(id.chu));
    await quyen('manager', 'export_data', 0);
    const coNk = (r) => JSON.stringify(r.j).includes('pos_quyen_them_nk');
    ca('H6 /backup/info: quản lý có export_data → 200, KHÔNG có pos_quyen_them_nk · chủ quán → có', iQ.status === 200 && !coNk(iQ) && iC.status === 200 && coNk(iC),
      [tt(iQ), coNk(iQ), tt(iC), coNk(iC)]);
  }

  // ═══ I — màn hình (đọc tĩnh) ═══
  muc('I — màn hình: khối ★ chỉ chủ quán, dòng nhỏ của chính mình, menu, hộp PIN duyệt, xin đích danh');
  {
    const st = doc('client/src/pages/Settings.jsx');
    const ql = doc('client/src/pages/QuanLy/QuanLy.jsx');
    const menu = doc('client/src/pages/QuanLy/menu.js');
    const hp = doc('client/src/components/HoiPin.jsx') + doc('client/src/components/loiPin.js');
    const xd = doc('client/src/components/xinDuyet.js');
    const xin = doc('client/src/components/HopXinIn.jsx');
    const api = doc('client/src/utils/api.js');
    ca('I1 Settings.jsx: khối "★ Quyền thêm" chỉ vẽ khi chủ quán sửa một quản lý; nhãn "★ +N quyền" chỉ từ trường quyen_them máy chủ trả cho chủ quán',
      /laChuQuan && sua\?\.role === 'manager' && \(/.test(st) && /<Star size=\{14\} style=\{\{ verticalAlign: '-2px' \}\} \/> Quyền thêm/.test(st) && /<Star size=\{14\} style=\{\{ verticalAlign: '-2px' \}\} \/> \+\{u\.quyen_them\.length\} quyền/.test(st)
        && /Array\.isArray\(u\.quyen_them\) && u\.quyen_them\.length > 0/.test(st));
    ca('I2 Settings.jsx: nút "Đặt lại PIN duyệt" trong khối chủ quán; gọi usersApi.datLaiPinDuyet', /Đặt lại PIN duyệt/.test(st) && /usersApi\.datLaiPinDuyet\(/.test(st)
      && /datLaiPinDuyet: \(id\) => api\.delete\(`\/users\/\$\{id\}\/pin-duyet`\)/.test(api));
    ca('I3 dòng nhỏ đúng chữ luật 10 "★ Bạn được trao thêm quyền: " (★ = icon Star lucide — GIAODIEN5 E1b cấm ký hiệu trong mã) đọc user.quyen_them của chính mình (QuanLy.jsx)',
      /<Star size=\{14\} style=\{\{ verticalAlign: '-2px' \}\} \/> Bạn được trao thêm quyền: \{user\.quyen_them\.map\(\(q\) => q\.ten\)\.join\(', '\)\}/.test(ql) && /user\?\.quyen_them\?\.length > 0 &&/.test(ql));
    ca('I4 menu.js: "Ai được làm gì" chỉ chủ quán; "Đánh giá Google" mở bằng qt_hoa_don', /'Ai được làm gì'[^\n]*quyen: 'chi_chu_quan'/.test(menu)
      && /'Đánh giá Google'[^\n]*quyen: 'qt_hoa_don'/.test(menu));
    ca('I5 hộp PIN: CAN_DAT_PIN_DUYET mở chế độ đặt PIN duyệt; PIN_DUYET_SAI hiện dưới ô', /CAN_DAT_PIN_DUYET/.test(hp) && /PIN_DUYET_SAI/.test(hp)
      && /datPinDuyet: \(than\) => api\.post\('\/users\/toi\/pin-duyet', than\)/.test(api));
    // nhãn cách làm 'mat_khau' (máy chủ viec/tinh.js) GIỮ — chỉ THÂN GỬI đổi: không còn khoá `mat_khau:` ở 4 chỗ quản lý tự xác nhận
    const guiDuyet = ['client/src/components/xinDuyet.js', 'client/src/components/TangKhach.jsx', 'client/src/components/HopHuyDon.jsx', 'client/src/pages/Viec/HopDuyet.jsx'].map(doc);
    ca('I6 xin duyệt / làm thẳng của quản lý gửi pin_duyet, không còn gửi mat_khau (xinDuyet, Tặng, Huỷ đơn, hộp Cần duyệt)',
      /pin_duyet: pinDuyet/.test(xd) && guiDuyet.every((t) => /pin_duyet/.test(t) && !/mat_khau:/.test(t)), guiDuyet.map((t) => /mat_khau:/.test(t)));
    ca('I7 hộp xin in gift card: chọn người duyệt (phần chung useNguoiDuyet — vòng sửa 4), gửi nguoi_duyet', /useNguoiDuyet\('in_gift'\)/.test(xin) && /nguoi_duyet/.test(api)
      && /xinIn: \(giftId, lyDoMa, lyDo, nguoiDuyet\) =>/.test(api));
    // làm thẳng đi qua ghiTien → thân gửi lưu sessionStorage làm khoá chống trùng (vanTay): PIN duyệt KHÔNG được nằm trong đó (như pin / mat_khau)
    const vanTay = (api.match(/^const vanTay = [^\n]*/m) || [''])[0];
    const dl = doc('server/viec/duLieu.js');
    ca('I9 lời 409 TU_LAM_DUOC cho quản lý nói gõ PIN duyệt, không còn "gõ mật khẩu đăng nhập"',
      /'Bạn làm thẳng được — gõ PIN duyệt của bạn, không cần xin'/.test(dl) && !/gõ mật khẩu đăng nhập/.test(dl));
    ca('I8 khoá chống trùng (vanTay, lưu sessionStorage) bỏ pin_duyet cùng pin / mat_khau', /k === 'pin_duyet'/.test(vanTay) && /k === 'pin'/.test(vanTay) && /k === 'mat_khau'/.test(vanTay), vanTay.slice(0, 160));
    // vòng sửa 1 (soát lỗi 5): ô PIN nằm trên màn (không qua HoiPin) cũng có đường "chưa có PIN duyệt → đặt ngay" (luật 8)
    const hh = doc('client/src/pages/Orders/HopHoan.jsx'), tr = doc('client/src/pages/TramIn/index.jsx');
    const moDat = (src) => /<HoiPin mo=\{canDat\} matKhau datNgay /.test(src);
    // vòng sửa 2: HoiPin + hộp chọn người duyệt + Đánh giá Google dựng THẬT (dungMan); phần NỐI ở HopHoan / TramIn / ViKhach / GiftCardKhach / Settings đọc tĩnh
    const T = MAN.T;
    const voChung = { 'thongBaoKho.js': 'export const baoLoi = () => {}; export const baoXong = (m) => globalThis.__QT.T.bao.push(m); export const baoLoiTu = baoLoi; export const lyDoLoi = (e) => (e && e.message) || String(e);' };
    const HoiPin = await thu(() => dungMan('client/src/components/HoiPin.jsx', { ...voChung,
      'utils/api': 'export const usersApi = { datPinDuyet: async (t) => { globalThis.__QT.T.dat.push(t); if (globalThis.__QT.T.loiDat) throw globalThis.__QT.T.loiDat; return { success: true }; } };' }));
    const moHp = async (them) => { Object.assign(T, { dat: [], chay: [], dong: 0, khac: [], bao: [], loiDat: null });
      return chayMan(HoiPin, { mo: true, tieuDe: 'Duyệt thử', matKhau: true, chay: async (p) => { T.chay.push(p); }, dong: () => { T.dong++; }, loiKhac: (e) => T.khac.push(e), ...them }); };
    let hp1 = null, hp2 = null, hp3 = null, hp4 = null;
    if (typeof HoiPin === 'function') {
      const m1 = await moHp({ datNgay: true });
      hp1 = { mk: !!m1.theoNhan('Mật khẩu đăng nhập'), lai: !!m1.theoNhan('Gõ lại PIN duyệt'), td: /Đặt PIN duyệt của bạn/.test(chuCua(m1.cay())) };
      const m2 = await moHp({});
      hp2 = { mk: !!m2.theoNhan('Mật khẩu đăng nhập'), td: /Duyệt thử/.test(chuCua(m2.cay())) };
      const m3 = await moHp({ datNgay: true });
      await m3.go('Mật khẩu đăng nhập', 'mk_thu'); await m3.go('PIN duyệt mới (6 số)', '135790'); await m3.go('Gõ lại PIN duyệt', '135790'); await m3.gui();
      hp3 = { dat: T.dat, chay: T.chay, dong: T.dong };
      const m4 = await moHp({ datNgay: true });
      T.loiDat = Object.assign(new Error('PIN duyệt đã đặt ở máy khác — gõ PIN đó'), { code: 'PIN_DUYET_DA_CO', status: 409 });
      await m4.go('Mật khẩu đăng nhập', 'mk_thu'); await m4.go('PIN duyệt mới (6 số)', '135790'); await m4.go('Gõ lại PIN duyệt', '135790'); await m4.gui();
      hp4 = { mk: !!m4.theoNhan('Mật khẩu đăng nhập'), o: !!m4.theoNhan('PIN duyệt (6 số)'), chay: T.chay.length, dong: T.dong, khac: T.khac.length,
        loi: tim(m4.cay(), (e) => typeof e.type === 'function' && 'loi' in e.props)[0]?.props.loi || '' };
    }
    ca('I10 HoiPin THẬT `datNgay`: mở thẳng bước đặt PIN (ô mật khẩu đăng nhập + gõ lại PIN, tiêu đề "Đặt PIN duyệt") · K5 không datNgay: hỏi PIN như cũ (không ô mật khẩu)',
      hp1?.mk === true && hp1.lai === true && hp1.td === true && hp2?.mk === false && hp2.td === true, [typeof HoiPin === 'function' ? '' : HoiPin, hp1, hp2]);
    ca('I10b HoiPin THẬT: đặt PIN (mật khẩu + PIN + gõ lại gửi đúng) rồi TỰ làm tiếp bằng PIN vừa đặt, đóng hộp',
      JSON.stringify(hp3?.dat) === '[{"mat_khau":"mk_thu","pin":"135790","pin_lai":"135790"}]' && JSON.stringify(hp3.chay) === '["135790"]' && hp3.dong === 1, hp3);
    ca('I10c HoiPin THẬT: máy chủ báo 409 PIN_DUYET_DA_CO (PIN vừa đặt ở tab khác) → về bước hỏi PIN (hết ô mật khẩu), báo dưới ô, KHÔNG làm, KHÔNG đóng',
      hp4?.mk === false && hp4.o === true && hp4.chay === 0 && hp4.dong === 0 && hp4.khac === 0 && !!hp4.loi, hp4);
    ca('I11 hộp Hoàn tiền: lỗi CAN_DAT_PIN_DUYET mở HoiPin đặt PIN (MỘT khoá lyDoLoi đưa cho bamGui); HoiPin NGOÀI nền hộp; PIN vừa đặt điền vào ô PIN của hộp',
      /if \(e\?\.code === 'CAN_DAT_PIN_DUYET'\) setCanDat\(true\)/.test(hh) && (hh.match(/lyDoLoi[,:]/g) || []).length === 1 && /lyDoLoi: lyDo[,\s]/.test(hh) && moDat(hh)
        && /<\/NenHoan>\s*\{\/\*[^*]*\*\/\}\s*<HoiPin/.test(hh) && /chay=\{async \(p\) => \{ doi\('pin', p\);/.test(hh));
    ca('I12 Cài trạm in: lỗi CAN_DAT_PIN_DUYET mở HoiPin đặt PIN (không báo lỗi chung); PIN vừa đặt điền vào ô', /if \(e\?\.code === 'CAN_DAT_PIN_DUYET'\) setCanDat\(true\); else baoLoi/.test(tr)
      && moDat(tr) && /chay=\{async \(p\) => \{ setPin\(p\)/.test(tr));
    // K4 (quét, không danh sách cứng): MỌI file .jsx có ô PIN (type="password" + inputMode="numeric") mà nói "PIN duyệt" → là HoiPin, hoặc có đường đặt PIN lần đầu
    const moiJsx = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? moiJsx(path.join(d, e.name)) : e.name.endsWith('.jsx') ? [path.join(d, e.name)] : []));
    const oPinDuyet = moiJsx(path.join(GOC, 'client', 'src')).filter((f) => !f.endsWith('HoiPin.jsx')).map((f) => [path.relative(GOC, f), fs.readFileSync(f, 'utf8')])
      .filter(([, t]) => /type="password"[^>]*inputMode="numeric"|inputMode="numeric"[^>]*type="password"/.test(t) && /PIN duyệt/.test(t));
    ca('I13 quét client/src: mọi màn có ô PIN gõ "PIN duyệt" (ngoài HoiPin) đều mở HoiPin datNgay khi CAN_DAT_PIN_DUYET (hôm nay ≥ 2 màn)',
      oPinDuyet.length >= 2 && oPinDuyet.every(([, t]) => /import HoiPin from/.test(t) && /CAN_DAT_PIN_DUYET/.test(t) && /<HoiPin [^>]*datNgay/.test(t)), oPinDuyet.map(([f]) => f));
    // Đánh giá Google THẬT: chủ quán (K5 — như gốc) gửi đủ hai ô kể cả trống; quản lý: không đọc nhật ký lời mời, ô trống thì không gửi
    const voDg = { ...voChung, 'lucide-react': 'export const Save = "Save", Star = "Star";',
      'utils/api': `export const api = { get: async (u) => { globalThis.__QT.T.get.push(u); return u === '/settings' ? { data: {} } : { cai_dat: {}, data: [] }; },
        put: async (u, b) => { globalThis.__QT.T.put.push(b); return { success: true }; } };`,
      'contexts/AuthContext': 'export const useAuth = () => ({ hasPermission: (m) => m === "chi_chu_quan" && !!globalThis.__QT.T.chu });' };
    const Dg = await thu(() => dungMan('client/src/pages/CaiDat/DanhGiaGoogle.jsx', voDg));
    const luuDg = async (chu) => { Object.assign(T, { get: [], put: [], bao: [], chu }); const m = await chayMan(Dg, {}); await m.bam(/^\s*Lưu/); return { get: T.get, put: T.put[0]?.settings || null }; };
    const dgChu = typeof Dg === 'function' ? await luuDg(true) : null, dgQl = typeof Dg === 'function' ? await luuDg(false) : null;
    ca('I14a K5 Đánh giá Google THẬT — chủ quán: đọc nhật ký lời mời, Lưu gửi ĐỦ danh_gia_sau_gio + danh_gia_cach_ngay kể cả trống (như gốc)',
      !!dgChu?.put && 'danh_gia_sau_gio' in dgChu.put && 'danh_gia_cach_ngay' in dgChu.put && dgChu.get.some((u) => /nhat-ky/.test(u)), [typeof Dg === 'function' ? '' : Dg, dgChu]);
    ca('I14b Đánh giá Google THẬT — quản lý (qt_hoa_don): KHÔNG đọc nhật ký lời mời (SĐT khách), ô trống thì KHÔNG gửi hai khoá đó',
      !!dgQl?.put && !('danh_gia_sau_gio' in dgQl.put) && !('danh_gia_cach_ngay' in dgQl.put) && !dgQl.get.some((u) => /nhat-ky/.test(u)), dgQl);
    // hộp chọn người duyệt (luật 12) THẬT: danh sách từ máy chủ, mặc định người đầu (chủ quán), gửi đúng người chọn; danh sách rỗng → không gửi
    const HopGui = await thu(() => dungMan('client/src/components/HopGuiDuyet.jsx', { ...voChung,
      'utils/api': 'export const viecApi = { nguoiDuyet: async (l) => { globalThis.__QT.T.hoi.push(l); return { data: globalThis.__QT.T.ds }; } };' }));
    const moGd = async (ds) => { Object.assign(T, { hoi: [], gui: [], dong: 0, bao: [], ds });
      return chayMan(HopGui, { loai: 'chinh_vi', tieuDe: 'Chỉnh ví thử', gui: async (n) => { T.gui.push(n); }, dong: () => { T.dong++; } }); };
    let gd1 = null, gd2 = null;
    if (typeof HopGui === 'function') {
      const DS = [{ username: 'chu', ten: 'Chủ', role: 'owner' }, { username: 'qa', ten: 'Quản lý A', role: 'manager' }];
      const m1 = await moGd(DS);
      const chon = m1.theoNhan('Người duyệt');
      gd1 = { hoi: T.hoi.slice(), mac: chon?.props.value, so: tim(m1.cay(), (e) => e.type === 'option').length };
      await m1.go('Người duyệt', 'qa'); await m1.gui();
      Object.assign(gd1, { gui: T.gui.slice(), dong: T.dong });
      const m2 = await moGd([]);
      await m2.gui();
      gd2 = { gui: T.gui.length, dong: T.dong, loi: tim(m2.cay(), (e) => typeof e.type === 'function' && 'loi' in e.props)[0]?.props.loi || '' };
    }
    ca('I15 HopGuiDuyet THẬT: hỏi danh sách đúng loại, mặc định người đầu (chủ quán), đổi sang qa → gửi "qa" rồi đóng', gd1?.hoi?.[0] === 'chinh_vi' && gd1.mac === 'chu'
      && gd1.so === 2 && JSON.stringify(gd1.gui) === '["qa"]' && gd1.dong === 1, [typeof HopGui === 'function' ? '' : HopGui, gd1]);
    ca('I15b HopGuiDuyet THẬT: chưa có ai duyệt được → không gửi, báo dưới ô, hộp vẫn mở', gd2?.gui === 0 && gd2.dong === 0 && !!gd2.loi, gd2);
    // vòng sửa 4 (soát vòng 3 lỗi 1, phiếu luật 12 "Chỉ một người còn quyền thì chọn sẵn, không hỏi"): một người → gửi thẳng, không vẽ ô chọn
    let gd3 = null;
    if (typeof HopGui === 'function') {
      const m3 = await moGd([{ username: 'chu', ten: 'Chủ', role: 'owner' }]);
      m3.cay(); await doiNhip();
      gd3 = { gui: T.gui.slice(), dong: T.dong, chon: !!m3.theoNhan('Người duyệt') };
    }
    ca('I15c HopGuiDuyet THẬT: chỉ MỘT người duyệt được → gửi thẳng người đó, đóng hộp, không hỏi (không ô chọn)', JSON.stringify(gd3?.gui) === '["chu"]' && gd3.dong === 1
      && !gd3.chon, gd3);
    // vòng sửa 4 (soát vòng 3 lỗi 2): NỐI dựng THẬT — nhân viên (cách 'xin') bấm Điều chỉnh / Huỷ mã → hộp chọn người hiện → người chọn đi vào thân xin
    const voXin = { './xinDuyet':'export const useCachLam = () => "xin"; export const lamBangMatKhau = async () => ({}); export const guiXin = async (l, du) => { globalThis.__QT.T.xin.push([l, du]); return {}; };',
      'contexts/AuthContext': 'export const useAuth = () => ({ user: { role: "staff", username: "nvxin" }, hasPermission: (m) => m === "view_customer_balance" });',
      'lucide-react': 'const k = () => null; export const X = k, Wallet = k, Scale = k, ScrollText = k, Gift = k, Printer = k, Ban = k;',
      './HoiPin': 'export default function HoiPin() { return null; }', './HopXinIn': 'export default function HopXinIn() { return null; }',
      './HopGuiDuyet': 'export default function HopGuiDuyet() { return null; }', './LoiO': 'export default function LoiO() { return null; }' };
    const hopGui = (cay) => tim(cay, (e) => typeof e.type === 'function' && typeof e.props.gui === 'function' && 'loai' in e.props)[0];
    const ViK = await thu(() => dungMan('client/src/components/ViKhach.jsx', { ...voChung, ...voXin,
      'utils/api': 'export const walletsApi = {}; export const cauDaGhi = async () => "";', 'utils/ngayVN': 'export const hienNgayGio = () => "";',
      'utils/hoaDon': 'export const dinhDangTien = (n) => String(n);' }));
    let vx = null;
    if (typeof ViK === 'function') {
      Object.assign(T, { xin: [], bao: [] });
      const m = await chayMan(ViK, { khach: { phone: '0912000101', name: 'Khách thử', balance: 0 } });
      const moOk = await m.bam(/^Điều chỉnh$/);
      const o = (ph) => tim(m.cay(), (e) => e.type === 'input' && e.props.placeholder === ph)[0];
      o('VD: 50000 hoặc -30000')?.props.onChange({ target: { value: '50000' } });
      o('VD: Sửa lỗi nhập sai, bù trừ...')?.props.onChange({ target: { value: 'thử chọn người' } });
      await m.gui();
      const h = hopGui(m.cay());
      if (h) { await h.props.gui('qa'); await doiNhip(); }
      vx = { moOk, hop: h ? h.props.loai : null, xin: T.xin.slice() };
    }
    const dv = vx?.xin?.[0];
    ca('I16a ViKhach THẬT: nhân viên phải xin bấm Điều chỉnh → gửi → hộp chọn người duyệt (loai chinh_vi) → chọn qa → guiXin("chinh_vi", { …ví, nguoi_duyet: "qa" })',
      vx?.moOk === true && vx.hop === 'chinh_vi' && vx.xin.length === 1 && dv[0] === 'chinh_vi' && dv[1].nguoi_duyet === 'qa' && dv[1].amount === 50000
        && dv[1].phone === '0912000101', [typeof ViK === 'function' ? '' : ViK, vx]);
    const GiftK = await thu(() => dungMan('client/src/components/GiftCardKhach.jsx', { ...voChung, ...voXin,
      'utils/api': 'export const giftCardApi = { cuaKhach: async () => ({ data: [{ id: 7, ma_the: "THU1234567890", trang_thai: "chua_nhap", in_lan_dau: 0, lan_in: 1, menh_gia: 100000 }] }) };',
      './inGiftCard': 'export const inGiftCard = async () => 0; export const ngayVn = () => "";' }));
    let gx = null;
    if (typeof GiftK === 'function') {
      Object.assign(T, { xin: [], bao: [] });
      const cuWin = globalThis.window;
      globalThis.window = { prompt: () => 'khách đổi ý' };
      try {
        const m = await chayMan(GiftK, { phone: '0912000101' });
        m.cay(); await doiNhip();
        const bamOk = await m.bam(/Huỷ mã/);
        const h = hopGui(m.cay());
        if (h) { await h.props.gui('qa'); await doiNhip(); }
        gx = { bamOk, hop: h ? h.props.loai : null, xin: T.xin.slice() };
      } finally { globalThis.window = cuWin; }
    }
    const dg = gx?.xin?.[0];
    ca('I16b GiftCardKhach THẬT: nhân viên phải xin bấm Huỷ mã (lý do) → hộp chọn người duyệt (loai huy_gift) → chọn qa → guiXin("huy_gift", { gift_id, ly_do, nguoi_duyet: "qa" })',
      gx?.bamOk === true && gx.hop === 'huy_gift' && gx.xin.length === 1 && dg[0] === 'huy_gift' && dg[1].gift_id === 7 && dg[1].ly_do === 'khách đổi ý'
        && dg[1].nguoi_duyet === 'qa', [typeof GiftK === 'function' ? '' : GiftK, gx]);
    // vòng sửa 4 (soát vòng 3 lỗi 4): hộp xin in dùng CHUNG phần chọn người — một người thì không hỏi (chữ "Gửi … duyệt"), hai người thì có ô chọn
    const XinIn = await thu(() => dungMan('client/src/components/HopXinIn.jsx', { ...voChung,
      'utils/api': 'export const viecApi = { nguoiDuyet: async () => ({ data: globalThis.__QT.T.ds }), xinIn: async (...a) => { globalThis.__QT.T.xinIn.push(a); return {}; } };' }));
    let xi = null;
    if (typeof XinIn === 'function') {
      const moXi = async (ds) => { Object.assign(T, { ds, xinIn: [], bao: [], dong: 0 });
        const m = await chayMan(XinIn, { the: { id: 9, ma_the: 'THU9999999999', lan_in: 1 }, xong: () => {}, dong: () => { T.dong++; } }); m.cay(); await doiNhip(); return m; };
      const m1 = await moXi([{ username: 'chu', ten: 'Chủ', role: 'owner' }]);
      const mot = { chon: !!m1.theoNhan('Người duyệt'), chu: /Gửi Chủ \(chủ quán\) duyệt/.test(chuCua(m1.cay())) };
      await m1.gui();
      mot.gui = T.xinIn.slice();
      const m2 = await moXi([{ username: 'chu', ten: 'Chủ', role: 'owner' }, { username: 'qa', ten: 'Quản lý A', role: 'manager' }]);
      xi = { mot, hai: !!m2.theoNhan('Người duyệt') };
    }
    ca('I18 HopXinIn THẬT (phần chọn người chung): một người → không ô chọn, ghi "Gửi Chủ (chủ quán) duyệt", gửi đúng người đó · hai người → có ô chọn',
      xi?.mot?.chon === false && xi.mot.chu && JSON.stringify(xi.mot.gui?.[0]?.slice(-1)) === '["chu"]' && xi.hai === true, [typeof XinIn === 'function' ? '' : XinIn, xi]);
    ca('I17 màn ★ (tĩnh): tài khoản quản lý đang TẮT — công tắc chưa bật bị khoá (máy chủ trả TK_DANG_TAT), công tắc đang bật vẫn THU được',
      /disabled=\{dang \|\| \(!Number\(sua\.is_active\) && !co\.includes\(q\.ma\)\)\}/.test(st));
  }

  muc('J — nối vào bộ kiểm');
  ca('J1 bộ kiểm chạy bài này', /^chayBaiThat\('cong_cu\/thu_QUYENTHEM1\.js'(, MT_SACH)?\);/m.test(doc('kiem_tra_truoc_khi_giao.js')));

  sv.close();
  console.error = errGoc;
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.log('✗ sập: ' + (e && e.stack || e)); process.exit(2); });
