#!/usr/bin/env node
/**
 * THỬ NHAT-KY-1 — màn Nhật ký hoạt động ("ai làm gì"): chỉ chủ quán · gom sổ có sẵn · ghi sửa khách / đăng nhập · chỉ đọc · có trang.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_NHATKY1.js
 *  Khuôn thu_QUYENTHEM1.js: router THẬT + middleware thật, kho thử TẠM (mọi bước nâng cấp), gọi qua HTTP thật. Ca ánh xạ `## Nghiệm thu` của phiếu
 *  (ke_hoach.md mục 6): Q = NT2 (403), S = NT3 (mỗi nguồn một ca), D = 9 cửa sửa khách + đăng nhập, K = NT4 (K5), T = NT5 (trang / LIMIT / lọc), M = màn.
 *  Nguồn đi đường THẬT khi dựng được; S4 S6 S7 S7b S8 S10 S11 + vài dòng S9 chèn đúng dạng câu ghi của sổ đó (trang_thai.md mục CHƯA KIỂM).
 *  Bản đột biến: viec/NHAT-KY-1/dot_bien.py chép server/ + client/src/ + cong_cu/ ra thư mục tạm rồi chạy bài trong đó.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_nhatky1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_nhatky1_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_nhatky1_khach_' + Date.now();   // cửa cấp mã App cần khoá token khách riêng
delete process.env.JWT_EXPIRES_IN;

let dat = 0, hong = 0;
const ca = (ten, dung, them) => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them === undefined ? '' : '  — ' + JSON.stringify(them).slice(0, 400)}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const thu = async (f) => { try { return await f(); } catch (e) { return { loi: String(e && e.message || e).slice(0, 200) }; } };
const MA = ['qt_thong_bao', 'qt_may_in', 'qt_giao_viec', 'qt_khoi_phuc', 'qt_tai_khoan', 'qt_hoa_don', 'qt_lam_lai', 'qt_hoan_tien', 'qt_giam_gia',
  'qt_qua', 'qt_goi_nap', 'qt_ban_khong_kiem', 'qt_ho_kenh', 'qt_xoa_tk_khach'];
const PIN_CHU = '2468';
const CUA = '/api/pos/nhat-ky-hoat-dong';

// ── dựng màn THẬT bằng esbuild (khuôn thu_QUYENTHEM1.js): react = bộ hook tối giản, mô-đun ngoài = vỏ; `bung` mở thành phần con nội bộ ──
const MAN = globalThis.__NK = { s: [], i: 0, fx: [], api: async () => ({}) };
const khe = (dau) => { const i = MAN.i++; if (!(i in MAN.s)) MAN.s[i] = dau(); return MAN.s[i]; };
MAN.R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }),
  useEffect(fn, deps) { const s = khe(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; MAN.fx.push(fn); } },
  useState(d) { const s = khe(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
  useRef(d) { return khe(() => ({ current: d })); }, useCallback: (fn) => fn, useMemo: (fn) => fn() };
MAN.R.jsxs = MAN.R.jsx;
async function dungMan(tep, vo) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tat = { react: 'module.exports = globalThis.__NK.R;', 'react/jsx-runtime': 'module.exports = globalThis.__NK.R;', ...vo };
  const khop = (q) => Object.keys(tat).find((k) => k === q || (/[/.]/.test(k) && q.endsWith(k)));
  const kq = await esbuild.build({ entryPoints: [path.join(GOC, tep)], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: tat[a.path], loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const doiNhip = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };
const bung = (x) => (Array.isArray(x) ? x.map(bung) : x && typeof x === 'object' && x.props
  ? (typeof x.type === 'function' ? bung(x.type(x.props)) : { ...x, props: { ...x.props, children: bung(x.props.children) } }) : x);
const tim = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => tim(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); tim(x.props.children, f, ra); } return ra; };
const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chuCua(x.props.children) : '');

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const logGoc = console.log, errGoc = console.error, warnGoc = console.warn;
  console.log = () => {}; console.warn = () => {};
  await db.initDatabase();
  console.log = logGoc; console.warn = warnGoc;
  console.error = () => {};

  // NT5: bộ đếm câu đọc — gài TRƯỚC khi nạp route (mọi câu đi qua db.query; đếm khi bật)
  const dem = { bat: false, cau: [] };
  const queryGoc = db.query;
  db.query = async (sql, p) => { const r = await queryGoc(sql, p); if (dem.bat) dem.cau.push({ sql: String(sql), n: r.length }); return r; };

  const mot = (sql, p = []) => db.queryOne(sql, p);
  const NOW = getNow();
  const HOM_NAY = NOW.slice(0, 10);
  const tao = async (ten, vaiTro, them = {}) => Number((await db.run(
    'INSERT INTO pos_users (username, password, display_name, role, is_active, created_at, quyen_them) VALUES (?, ?, ?, ?, 1, ?, ?)',
    [ten, bcrypt.hashSync(ten + '_mk', 4), 'Thử ' + ten, vaiTro, '2026-01-01T00:00:00', them.quyen_them || ''])).lastInsertRowid);
  const id = {};
  id.chu = await tao('chu', 'owner');
  id.ql = await tao('ql', 'manager');
  id.qlfull = await tao('qlfull', 'manager', { quyen_them: MA.join(',') });
  id.nv = await tao('nv', 'staff', { quyen_them: MA.join(',') });   // nhân viên ghi tay đủ mã vào cột — không có tác dụng
  const quyen = (vai, q, bat) => db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, '2026-01-01T00:00:00')
    ON CONFLICT DO NOTHING`, [vai, q, bat ? 1 : 0]).then(() => db.run('UPDATE pos_permissions SET allowed = ? WHERE role = ? AND permission = ?', [bat ? 1 : 0, vai, q]));
  for (const q of ['xem_nhat_ky_cai_dat', 'manage_users', 'manage_settings', 'export_data', 'sua_khach']) await quyen('manager', q, 1);
  await quyen('manager', 'chi_chu_quan', 1);   // ô giả ghi tay vào bảng quyền — cổng KHÔNG đọc bảng quyền
  await quyen('staff', 'chi_chu_quan', 1);

  const app = express();
  app.use(express.json());
  const R = (f) => require(path.join(MAY_CHU, f));
  const gan = (duong, f) => { try { app.use(duong, R(f)); } catch (e) { errGoc('không nạp được ' + f + ': ' + e.message); } };
  gan('/api/pos/auth', 'routes/auth.js');
  gan('/api/pos/users', 'routes/users.js');
  gan('/api/pos/settings', 'routes/settings.js');
  gan('/api/pos/membership', 'routes/membership.js');
  gan('/api/pos/kh', 'routes/kh/quay.js');
  gan('/api/pos/registrations', 'routes/registrations.js');
  gan('/api/pos/customers', 'routes/customers.js');
  gan('/api/pos/v2/customers', 'routes/customers-v2.js');
  gan('/api/pos/wallets', 'routes/wallets.js');
  gan('/api/pos/nhat-ky-cai-dat', 'routes/nhat-ky-cai-dat.js');
  gan('/api/pos/backup', 'routes/backup.js');
  gan('/api/pos/khoa-khach', 'khoa_khach/duong.js');   // KHOA-KH-1 — cửa thật cho S16 (gắn như server/index.js)
  if (fs.existsSync(path.join(MAY_CHU, 'nhat_ky', 'duong.js'))) gan(CUA, 'nhat_ky/duong.js');   // bản gốc chưa có → mọi ca đọc màn 404 (đỏ)
  else errGoc('  (bản này chưa có server/nhat_ky/duong.js — cửa màn 404)');
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const cong = sv.address().port;

  const goi = (method, duong, ve, than) => new Promise((ok, loi) => {
    const body = than === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(than));
    const headers = { 'Content-Type': 'application/json', 'Content-Length': body.length };
    if (ve) headers.Authorization = 'Bearer ' + ve;
    const yc = http.request({ host: '127.0.0.1', port: cong, path: duong, method, headers }, (res) => {
      const phan = [];
      res.on('data', (d) => phan.push(d));
      res.on('end', () => { const t = Buffer.concat(phan).toString('utf8'); let j = {}; try { j = JSON.parse(t); } catch { /* không phải JSON */ } ok({ status: res.statusCode, j, t }); });
    });
    yc.on('error', loi);
    yc.end(body);
  });
  const ve = async (uid) => jwt.sign({ userId: uid, pv: Number((await mot('SELECT phien_so FROM pos_users WHERE id = ?', [uid])).phien_so) || 0 },
    process.env.JWT_SECRET, { expiresIn: '1h' });
  const tt = (r) => `${r.status} ${r.j.code || ''}`;
  const qs = (q) => { const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v != null && v !== '')).toString(); return s ? `?${s}` : ''; };
  const xem = async (q = {}, ai = id.chu) => goi('GET', CUA + qs(q), await ve(ai));
  let tinh = {};
  try { tinh = R('nhat_ky/tinh.js'); } catch { /* gốc chưa có mục nhat_ky → ca dùng tinh đỏ, bài không sập */ }
  /** Mọi dòng của các trang (theo con trỏ) — tối đa 10 trang. */
  const tatCa = async (q = {}) => { const ra = []; let sau = null; for (let i = 0; i < 10; i++) { const r = await xem({ ...q, sau }); if (r.status !== 200) return { loi: tt(r), ra }; ra.push(...(r.j.data || [])); if (!r.j.con_nua) break; sau = r.j.sau; } return { ra }; };
  const dongNk = async () => Number((await thu(() => mot('SELECT COUNT(*) AS n FROM pos_nhat_ky_hoat_dong')))?.n ?? -1);
  const coBang = async () => !!(await mot("SELECT 1 AS c FROM sqlite_master WHERE type = 'table' AND name = 'pos_nhat_ky_hoat_dong'"));

  await goi('POST', '/api/pos/membership/pin-chu-quan', await ve(id.chu), { mat_khau: 'chu_mk', pin: PIN_CHU, pin_lai: PIN_CHU });
  const khach = async (phone, ten, them = {}) => { await db.run(`INSERT INTO pos_customers (phone, name, qr_code, created_by, created_at) VALUES (?, ?, ?, ?, ?)`,
    [phone, ten, 'QR' + phone, them.created_by || 'chu', them.created_at || '2026-01-01T00:00:00']); return Number((await mot('SELECT id FROM pos_customers WHERE phone = ?', [phone])).id); };

  // ═══ Q — NT2: chỉ chủ quán; quản lý / nhân viên gọi thẳng → 403; chỉ đọc ═══
  muc('Q — cửa màn chỉ chủ quán, không trao được, chỉ đọc');
  {
    const r1 = await xem({}, id.chu);
    ca('Q1 chủ quán → 200, có data (mảng), con_nua (bool), danh sách nhóm + người', r1.status === 200 && Array.isArray(r1.j.data) && typeof r1.j.con_nua === 'boolean'
      && Array.isArray(r1.j.nhom) && r1.j.nhom.length === 11 && Array.isArray(r1.j.nguoi) && r1.j.nguoi.some((n) => n.username === 'chu'), tt(r1));
    const r2 = await xem({}, id.ql);
    ca('Q2 quản lý (có ô xem_nhat_ky_cai_dat, manage_users, ô giả chi_chu_quan) → 403 CHI_CHU_QUAN', r2.status === 403 && r2.j.code === 'CHI_CHU_QUAN', tt(r2));
    const r3 = await xem({}, id.qlfull);
    ca('Q3 quản lý được trao ĐỦ 14 quyền thêm + ô xem nhật ký → 403 CHI_CHU_QUAN (mục 7: không trao được)', r3.status === 403 && r3.j.code === 'CHI_CHU_QUAN', tt(r3));
    const r4 = await xem({}, id.nv);
    ca('Q4 nhân viên (ghi tay đủ mã + ô giả chi_chu_quan) → 403 CHI_CHU_QUAN', r4.status === 403 && r4.j.code === 'CHI_CHU_QUAN', tt(r4));
    const r5 = await goi('GET', CUA);
    ca('Q5 không vé → 401', r5.status === 401, tt(r5));
    const truoc = await dongNk();
    const ghi = [];
    for (const m of ['POST', 'PUT', 'DELETE', 'PATCH']) ghi.push(await goi(m, CUA, await ve(id.chu), { ai: 'x', loai: 'sua_khach' }), await goi(m, CUA + '/1', await ve(id.chu), {}));
    ca('Q6 POST / PUT / DELETE / PATCH vào cửa màn (kể cả /1) → 404, bảng nhật ký không đổi (chỉ đọc)', (await coBang()) && ghi.every((r) => r.status === 404) && (await dongNk()) === truoc,
      ghi.map((r) => r.status).join(','));
  }

  // ═══ S — NT3: mỗi sổ nguồn một ca dòng hiện đúng (người · việc · đối tượng · chi tiết) ═══
  muc('S — gom sổ có sẵn: mỗi nguồn một dòng đúng; bảng mới KHÔNG thêm dòng (luật 2)');
  const nkTruocGom = await dongNk();
  const vChu = await ve(id.chu);
  const SDT_A = '0901111001', SDT_S5 = '0901111005', SDT_V = '0901111009', SDT_NS = '0901111012';
  await khach(SDT_A, 'Khách An');
  await khach(SDT_NS, 'Khách Sinh Nhật');
  // S1a — đổi cài đặt Giờ vàng (đường thật)
  const rS1a = await goi('PUT', '/api/pos/settings', vChu, { settings: { flash_percent: '17' } });
  // S1b — tài khoản nhân viên (đường thật)
  const rTao = await goi('POST', '/api/pos/users', vChu, { username: 'moi1', password: 'matkhau_moi_1', display_name: 'Nhân Viên Mới', role: 'staff' });
  const idMoi = Number(rTao.j?.user?.id || rTao.j?.id || (await mot("SELECT id FROM pos_users WHERE username = 'moi1'"))?.id);
  const rKhoa = await goi('PUT', `/api/pos/users/${idMoi}`, vChu, { is_active: false });
  const rMo = await goi('PUT', `/api/pos/users/${idMoi}`, vChu, { is_active: true });
  const rMk = await goi('PUT', `/api/pos/users/${idMoi}/password`, vChu, { new_password: 'matkhau_moi_2' });
  const rVai = await goi('PUT', `/api/pos/users/${idMoi}`, vChu, { role: 'manager' });
  const rXoa = await goi('DELETE', `/api/pos/users/${idMoi}`, vChu);
  const rMkMinh = await goi('PUT', '/api/pos/auth/password', await ve(id.ql), { current_password: 'ql_mk', new_password: 'ql_mk_moi_1' });
  // S1c — "Ai được làm gì"
  const rQuyen = await goi('PUT', '/api/pos/users/permissions/staff', vChu, { permissions: { topup_balance: true } });
  // S2 — ★ quyền thêm + PIN duyệt
  const rTrao = await goi('PUT', `/api/pos/users/${id.ql}/quyen-them`, vChu, { ma: 'qt_qua', bat: true });
  const rThu = await goi('PUT', `/api/pos/users/${id.ql}/quyen-them`, vChu, { ma: 'qt_qua', bat: false });
  const rPinD = await goi('POST', '/api/pos/users/toi/pin-duyet', await ve(id.ql), { mat_khau: 'ql_mk_moi_1', pin: '135790', pin_lai: '135790' });
  const rPinDL = await goi('DELETE', `/api/pos/users/${id.ql}/pin-duyet`, vChu);
  // S3 — cấp mã App ở quầy
  const rMa = await goi('POST', '/api/pos/kh/cap-ma', vChu, { sdt: SDT_A });
  await db.run("INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, tao_luc, het_han) VALUES (?, ?, 'app', ?, ?)", [SDT_A, bcrypt.hashSync('654321', 4), NOW, NOW]);   // mã App tự gửi — KHÔNG phải việc nhân viên
  // S4 — khách tự xoá tài khoản (dạng câu ghi xoaTaiKhoan.js)
  await db.run('INSERT INTO pos_xoa_tai_khoan (khach_id, luc) VALUES (?, ?)', [777, NOW]);
  // S5 — xoá đăng ký nhập nhầm (đường thật: khách do chính đăng ký tạo, chưa giao dịch)
  await db.run("INSERT INTO pos_registrations (phone, name, status, created_by, created_at) VALUES (?, 'Nhập Nhầm', 'pending', 'chu', '2026-02-02T08:00:00')", [SDT_S5]);
  await khach(SDT_S5, 'Nhập Nhầm', { created_by: 'chu', created_at: '2026-02-02T08:00:00' });
  const idDk5 = Number((await mot('SELECT id FROM pos_registrations WHERE phone = ?', [SDT_S5])).id);
  const rS5 = await goi('DELETE', `/api/pos/registrations/${idDk5}`, vChu, { ly_do: 'gõ nhầm số' });
  // S6 — hoàn tiền có duyệt (dạng câu ghi hoan/duLieu.js) — có số tài khoản + ảnh: KHÔNG được ra màn
  await db.run(`INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_by, created_at) VALUES ('HD-S6', ?, 'Khách An', 60000, 'cash', 'completed', 'nv', '2026-02-03T09:00:00')`, [SDT_A]);
  const donS6 = Number((await mot("SELECT id FROM pos_orders WHERE code = 'HD-S6'")).id);
  await db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, nguoi_ban, khach_sdt, so_tien, cach, tai_khoan, nguoi, luc, anh)
    VALUES (?, 9001, 'HD-S6', '2026-02-03T09:00:00', 'nv', ?, 25000, 'chuyen_khoan', 'VCB 0071000123456', 'ql', ?, X'89504E47')`, [donS6, SDT_A, NOW]);
  // S7 — hoàn ví đường cũ: duyệt, từ chối tay, hai lần máy tự từ chối
  await db.run(`INSERT INTO pos_orders (code, customer_phone, total, payment_method, status, created_by, created_at) VALUES ('HD-S7', ?, 40000, 'balance', 'completed', 'nv', '2026-02-04T10:00:00')`, [SDT_A]);
  const donS7 = Number((await mot("SELECT id FROM pos_orders WHERE code = 'HD-S7'")).id);
  const yc7 = (st, ai, lyDo) => db.run(`INSERT INTO pos_refund_requests (order_id, customer_phone, refund_amount, status, requested_by, requested_at, processed_by, processed_at, rejection_reason)
    VALUES (?, ?, 40000, ?, 'nv', ?, ?, ?, ?)`, [donS7, SDT_A, st, NOW, ai, NOW, lyDo]);
  await yc7('approved', 'ql', null);
  await yc7('rejected', 'chu', 'Khách đổi ý');
  // S7b (soát vòng 1): máy tự từ chối nhận theo DẤU CẤU TRÚC (cùng người + cùng giờ với huỷ đơn — orders.js; với hoàn tiền có duyệt — hoan/duLieu.js),
  // KHÔNG theo chữ: người gõ tay đúng chữ máy vẫn phải hiện. Ngày riêng N7 để không đổi số dòng của các ca hôm nay.
  const N7 = '2026-03-04';
  await db.run(`INSERT INTO pos_orders (code, customer_phone, total, payment_method, status, created_by, created_at, cancelled_by, cancelled_at, cancelled_reason)
    VALUES ('HD-S7H', ?, 40000, 'balance', 'cancelled', 'nv', ?, 'ql', ?, 'khách đổi ý')`, [SDT_A, `${N7}T09:00:00`, `${N7}T11:00:00`]);
  await db.run(`INSERT INTO pos_orders (code, customer_phone, total, payment_method, status, created_by, created_at) VALUES ('HD-S7T', ?, 40000, 'balance', 'completed', 'nv', ?)`,
    [SDT_A, `${N7}T09:30:00`]);
  const idDon = async (ma) => Number((await mot('SELECT id FROM pos_orders WHERE code = ?', [ma])).id);
  await db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, nguoi_ban, khach_sdt, so_tien, cach, nguoi, luc)
    VALUES (?, 9007, 'HD-S7T', ?, 'nv', ?, 10000, 'tien_mat', 'ql', ?)`, [await idDon('HD-S7T'), N7, SDT_A, `${N7}T12:00:00`]);
  const yc7b = async (ma, ai, luc, lyDo) => db.run(`INSERT INTO pos_refund_requests (order_id, customer_phone, refund_amount, status, requested_by, requested_at, processed_by, processed_at, rejection_reason)
    VALUES (?, ?, 40000, 'rejected', 'nv', ?, ?, ?, ?)`, [await idDon(ma), SDT_A, `${N7}T08:00:00`, ai, `${N7}T${luc}`, lyDo]);
  await yc7b('HD-S7H', 'ql', '11:00:00', 'Đơn đã huỷ');   // máy (cùng giao dịch huỷ đơn) — ẩn
  await yc7b('HD-S7T', 'ql', '12:00:00', 'Đơn đã hoàn tiền có duyệt — trả phần còn lại bằng Huỷ đơn');   // máy (cùng giao dịch hoàn tiền) — ẩn
  await yc7b('HD-S7', 'chu', '13:00:00', 'Đơn đã huỷ');   // NGƯỜI gõ tay đúng chữ máy, đơn không huỷ — hiện
  await yc7b('HD-S7T', 'chu', '13:05:00', 'Đơn đã hoàn tiền có duyệt — tôi gõ');   // NGƯỜI gõ, khác người / giờ lần hoàn — hiện
  // S7c (soát vòng 2): mỗi dòng người gõ khác dòng máy ở ĐÚNG MỘT vế cấu trúc — khoá từng vế (cùng người khác giờ · cùng giờ khác người). Ngày riêng N8.
  const N8 = '2026-03-07';
  const donN8 = async (ma, ai, lucHuy) => db.run(`INSERT INTO pos_orders (code, customer_phone, total, payment_method, status, created_by, created_at, cancelled_by, cancelled_at)
    VALUES (?, ?, 40000, 'balance', ?, 'nv', ?, ?, ?)`, [ma, SDT_A, lucHuy ? 'cancelled' : 'completed', `${N8}T08:00:00`, ai, lucHuy ? `${N8}T${lucHuy}` : null]);
  const ycN8 = async (ma, ai, luc, lyDo) => db.run(`INSERT INTO pos_refund_requests (order_id, customer_phone, refund_amount, status, requested_by, requested_at, processed_by, processed_at, rejection_reason)
    VALUES (?, ?, 40000, 'rejected', 'nv', ?, ?, ?, ?)`, [await idDon(ma), SDT_A, `${N8}T08:30:00`, ai, `${N8}T${luc}`, lyDo]);
  await donN8('HD-S7G', 'ql', '10:30:00'); await ycN8('HD-S7G', 'ql', '10:00:00', 'Đơn đã huỷ');   // ql tự gõ lúc 10:00, rồi chính ql huỷ đơn lúc 10:30 — hiện
  await donN8('HD-S7P', 'ql', '11:00:00'); await ycN8('HD-S7P', 'chu', '11:00:00', 'Đơn đã huỷ');   // ql huỷ 11:00, chu gõ đúng 11:00 — hiện
  await donN8('HD-S7Q', null, null);
  const hoanN8 = async (yc, luc) => db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, nguoi_ban, khach_sdt, so_tien, cach, nguoi, luc)
    VALUES (?, ?, 'HD-S7Q', ?, 'nv', ?, 10000, 'tien_mat', 'ql', ?)`, [await idDon('HD-S7Q'), yc, N8, SDT_A, `${N8}T${luc}`]);
  await hoanN8(9008, '12:00:00'); await ycN8('HD-S7Q', 'ql', '13:00:00', 'Đơn đã hoàn tiền có duyệt — ql gõ');   // cùng người, khác giờ — hiện
  await hoanN8(9009, '14:00:00'); await ycN8('HD-S7Q', 'chu', '14:00:00', 'Đơn đã hoàn tiền có duyệt — chu gõ');   // cùng giờ, khác người — hiện
  // S15 (soát vòng 2): sổ CÓ cột người mà dòng cũ để trống → "không rõ", KHÔNG gán cho khách App (LUAT 6.6 — hiện đúng như dữ liệu)
  await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, nguoi, luc) VALUES (?, 'dat_quay', NULL, ?)", [SDT_A, `${N8}T15:00:00`]);
  await yc7('pending', null, null);
  // S8 — huỷ đơn + đánh dấu đơn thử (dạng câu ghi orders.js / danhDauThu.js)
  await db.run(`INSERT INTO pos_orders (code, customer_phone, total, payment_method, status, created_by, created_at, cancelled_by, cancelled_at, cancelled_reason)
    VALUES ('HD-S8', ?, 35000, 'cash', 'cancelled', 'nv', '2026-02-05T11:00:00', 'ql', ?, 'Khách đổi món')`, [SDT_A, NOW]);
  await db.run(`INSERT INTO pos_orders (code, total, payment_method, status, created_by, created_at, cancelled_by, cancelled_at, cancelled_reason, huy_ly_do_ma)
    VALUES ('HD-THU', 10000, 'cash', 'cancelled', 'chu', ?, 'chu', ?, 'Đơn thử', 'don_thu')`, [NOW, NOW]);
  // S9 — nạp tay + chỉnh ví (đường thật) + đền + dòng cổng tiền về (không hiện) + nạp tay của nhân viên đã xoá tài khoản (vẫn hiện) + nạp gắn đơn (không hiện)
  const rNap = await goi('POST', '/api/pos/wallets/topup', vChu, { phone: SDT_V, amount: 50000, customer_name: 'Khách Ví', payment_method: 'cash' });
  const rChinh = await goi('POST', '/api/pos/wallets/adjust', vChu, { phone: SDT_V, amount: 7000, reason: 'chỉnh thử ví', pin: PIN_CHU, customer_name: 'Khách Ví' });
  const bt = (type, ai, soTien, donId = null, ghiChu = null) => db.run(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, order_id, notes, created_by, created_at)
    VALUES (?, 'Khách Ví', ?, ?, ?, ?, ?, ?)`, [SDT_V, type, soTien, donId, ghiChu, ai, NOW]);
  await bt('compensation', 'ql', 12000, donS7, 'đền ly đổ');
  await bt('topup', 'tingee', 99000, null, 'tiền về Tingee');
  await bt('topup', 'nvdaxoa', 21000, null, 'nạp tay cũ');
  await bt('topup', 'nv', 33000, donS6, 'nạp kèm đơn');
  // S10 — yêu cầu duyệt (dạng câu ghi viec/duLieu.js)
  const yc = (loai, tt2, xin, xl, them = {}) => db.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ly_do_ma, nguoi_xin, xin_luc, het_han, trang_thai, nguoi_xu_ly, xu_ly_luc, ly_do_tu_choi)
    VALUES (?, ?, ?, 'khac', ?, ?, '2099-01-01T00:00:00', ?, ?, ?, ?)`, [loai, them.dt || 1, them.sdt || null, xin, NOW, tt2, xl, xl ? NOW : null, them.lyDo || null]);
  await yc('tang_tay', 'duyet', 'ql', 'chu', { sdt: SDT_A, dt: 11 });
  await yc('kim_cuong', 'tu_choi', 'ql', 'chu', { sdt: SDT_A, dt: 12, lyDo: 'chưa đủ điều kiện' });
  await yc('chinh_vi', 'duyet', 'nv', 'chu', { sdt: SDT_V, dt: 13 });
  await yc('chinh_vi', 'tu_choi', 'nv', 'chu', { sdt: SDT_V, dt: 14, lyDo: 'sai số' });
  await yc('huy_gift', 'het_han', 'nv', null, { dt: 15 });
  await yc('in_gift', 'het_hieu_luc', 'nv', 'ql', { dt: 16 });
  await yc('giao_viec', 'duyet', 'chu', 'nv', { dt: 17 });
  await yc('hoan_tien', 'duyet', 'nv', 'ql', { dt: 18 });
  await yc('lam_lai', 'duyet', 'nv', 'ql', { dt: 19 });
  // S11 — xoá PIN khách (dạng câu ghi pinKhach.js) · S12 — nhập ngày sinh (đường thật)
  await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, ly_do, nguoi, luc) VALUES (?, 'xoa', 'khách quên PIN', 'nv', ?)", [SDT_A, NOW]);
  await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, nguoi, luc) VALUES (?, 'dat_app', 'app_kh', ?)", [SDT_A, NOW]);
  // S11b — FACEID-1 (chat ghép 26.12): sổ PIN có thêm ba việc Face ID — đi hàm THẬT server/passkey/duLieu.js (hàm thiếu / ném → dòng không có → ca đỏ, bài không sập)
  await thu(async () => {
    const PK = R('passkey/duLieu.js'), kA = await mot('SELECT id, COALESCE(phien_so, 0) AS pv FROM pos_customers WHERE phone = ?', [SDT_A]);
    const may = (ma, tenMay) => PK.themMay(kA.id, { pv: kA.pv, maKhoa: ma, khoaCongKhai: 'gia', dem: 0, truyen: null, tenMay });
    const m1 = await may('nk1-khoa-gia-1', 'iPhone thử'), m2 = await may('nk1-khoa-gia-2', 'Android thử');
    await PK.xoaMay(kA.id, m1.id, { viec: 'passkey_tat', nguoi: 'app_kh' });
    await PK.xoaMay(kA.id, m2.id, { viec: 'passkey_go', nguoi: 'chu' });
  });
  const rNs = await goi('PUT', `/api/pos/v2/customers/${SDT_NS}/ngay-sinh`, await ve(id.nv), { ngay_sinh: '1990-05-06' });

  const buocS = { rS1a, rTao, rKhoa, rMo, rMk, rVai, rXoa, rMkMinh, rQuyen, rTrao, rThu, rPinD, rPinDL, rMa, rS5, rNap, rChinh, rNs };
  const hongBuoc = Object.entries(buocS).filter(([, r]) => !(r.status >= 200 && r.status < 300)).map(([k, r]) => `${k}:${tt(r)}`);
  ca('S0 mọi thao tác thật của mục S chạy được (2xx) — để các ca dưới đo đúng', hongBuoc.length === 0, hongBuoc);

  const { ra: D, loi: loiD } = await tatCa();
  const J = JSON.stringify(D);
  const co = (f) => D.filter(f);
  const mot1 = (ten, f, kiem, them) => { const ds = co(f); ca(ten, !loiD && ds.length >= 1 && ds.every(kiem), them ?? (loiD || ds)); };
  mot1('S1a đổi Giờ vàng: nhóm cai_dat · người chu · việc "Giờ vàng" · chi tiết "… → 17"', (d) => d.nguon === 'cai_dat' && d.viec === 'Giờ vàng',
    (d) => d.nhom === 'cai_dat' && d.ai === 'chu' && /→ 17$/.test(d.chi_tiet) && /Thử chu/.test(d.ai_ten));
  mot1('S1b tạo tài khoản: nhóm tai_khoan_nv · "Tạo tài khoản nhân viên" · chi tiết có tên, KHÔNG băm mật khẩu', (d) => d.viec === 'Tạo tài khoản nhân viên',
    (d) => d.nhom === 'tai_khoan_nv' && /Nhân Viên Mới/.test(d.chi_tiet) && !/\$2[aby]?\$/.test(d.chi_tiet) && !/mật khẩu/.test(d.chi_tiet));
  ca('S1b khoá + mở khoá tài khoản: đúng hai dòng "Khoá …" / "Mở khoá tài khoản nhân viên"', co((d) => d.viec === 'Khoá tài khoản nhân viên').length === 1
    && co((d) => d.viec === 'Mở khoá tài khoản nhân viên').length === 1, co((d) => /khoá tài khoản/i.test(d.viec || '')));
  ca('S1b dòng khoá / mở khoá đọc được: đối tượng = tên tài khoản "moi1" (không " · đang bật"), không chi tiết thô "1 → 0" / "0 → 1"',
    co((d) => /khoá tài khoản nhân viên/i.test(d.viec || '')).length === 2
    && co((d) => /khoá tài khoản nhân viên/i.test(d.viec || '')).every((d) => d.doi?.chu === 'moi1' && d.chi_tiet == null),
    co((d) => /khoá tài khoản/i.test(d.viec || '')).map((d) => [d.doi?.chu, d.chi_tiet]));
  mot1('S1b đặt lại mật khẩu nhân viên: chi tiết "đã đổi" (không giá trị)', (d) => d.nguon === 'cai_dat' && /mật khẩu/.test(d.doi?.chu || '') && d.ai === 'chu',
    (d) => d.chi_tiet === 'đã đổi' && d.nhom === 'tai_khoan_nv');
  mot1('S1b đổi vai: "staff → manager"', (d) => d.nguon === 'cai_dat' && /vai trò/.test(d.doi?.chu || ''), (d) => d.chi_tiet === 'staff → manager');
  mot1('S1b xoá tài khoản: "Xoá tài khoản nhân viên"', (d) => d.viec === 'Xoá tài khoản nhân viên', (d) => d.nhom === 'tai_khoan_nv' && d.ai === 'chu');
  mot1('S1b đổi mật khẩu của mình (quản lý): nhóm tai_khoan_nv, người ql, "đã đổi"', (d) => d.nguon === 'cai_dat' && d.ai === 'ql' && d.nhom === 'tai_khoan_nv',
    (d) => d.chi_tiet === 'đã đổi');
  mot1('S1b đặt PIN chủ quán: nhóm tai_khoan_nv, không lộ PIN / băm', (d) => d.nguon === 'cai_dat' && /PIN/i.test(d.viec + (d.doi?.chu || '')) && d.ai === 'chu',
    (d) => d.nhom === 'tai_khoan_nv' && !String(d.chi_tiet).includes(PIN_CHU) && !/\$2[aby]?\$/.test(d.chi_tiet || ''));
  mot1('S1c "Ai được làm gì": nhóm quyen · "0 → 1"', (d) => d.nguon === 'cai_dat' && d.viec === 'Ai được làm gì', (d) => d.nhom === 'quyen' && d.chi_tiet === '0 → 1');
  ca('S2 trao + thu ★ quyền thêm: hai dòng, chi tiết tên quyền, đối tượng ql', co((d) => d.viec === 'Trao ★ quyền thêm' && d.doi?.chu === 'ql' && /Quà chào mừng/.test(d.chi_tiet)).length === 1
    && co((d) => d.viec === 'Thu ★ quyền thêm' && d.doi?.chu === 'ql').length === 1, co((d) => d.nguon === 'quyen_them'));
  ca('S2 tự đặt PIN duyệt (người ql) + chủ quán đặt lại (người chu)', co((d) => d.viec === 'Tự đặt PIN duyệt' && d.ai === 'ql').length === 1
    && co((d) => d.viec === 'Đặt lại PIN duyệt' && d.ai === 'chu').length === 1, co((d) => /PIN duyệt/.test(d.viec)));
  {
    const cm = co((d) => d.nguon === 'cap_ma');
    const bam = (await db.query('SELECT ma_bam FROM pos_kh_ma_dang_nhap WHERE sdt = ?', [SDT_A])).map((r) => String(r.ma_bam));
    ca('S3 cấp mã App ở quầy: đúng MỘT dòng (mã App tự gửi KHÔNG hiện) · nhóm ma_app · khách bấm mở · KHÔNG có mã vừa cấp, không chữ ma_bam, không giá trị băm nào trong cả trang',
      !loiD && cm.length === 1 && cm[0].nhom === 'ma_app' && cm[0].doi?.kieu === 'khach' && cm[0].doi.sdt === SDT_A && /Khách An/.test(cm[0].doi.chu)
        && !!rMa.j.ma && !J.includes(String(rMa.j.ma)) && !/ma_bam/.test(J) && bam.length === 2 && bam.every((b) => !J.includes(b)), [cm, bam.length]);
  }
  mot1('S4 khách tự xoá tài khoản: người "Khách (App)"', (d) => d.nguon === 'xoa_tk', (d) => d.ai_ten === 'Khách (App)' && d.nhom === 'tai_khoan_kh' && /777/.test(d.doi.chu));
  const qrS5 = 'QR' + SDT_S5;
  mot1('S5 xoá khách nhập nhầm: người chu · SĐT + tên · lý do — trang KHÔNG chứa qr_code / details', (d) => d.nguon === 'xoa_khach',
    (d) => d.ai === 'chu' && d.doi?.sdt === SDT_S5 && /Nhập Nhầm/.test(d.doi.chu) && d.chi_tiet === 'gõ nhầm số' && !J.includes(qrS5) && !/registration_id|"details"/.test(J));
  mot1('S6 hoàn tiền: đơn HD-S6 bấm mở (ngày bán) · 25.000đ · chuyển khoản — KHÔNG số tài khoản, không ảnh', (d) => d.nguon === 'hoan_tien',
    (d) => d.ai === 'ql' && d.doi?.ma === 'HD-S6' && d.doi.ngay === '2026-02-03' && /25\.000đ/.test(d.chi_tiet) && /chuyển khoản/.test(d.chi_tiet)
      && !J.includes('0071000123456') && !/"anh"|"tai_khoan"/.test(J));
  ca('S7 hoàn ví cũ: đúng 2 dòng (duyệt ql + từ chối tay chu) — yêu cầu chờ KHÔNG hiện', co((d) => d.nguon === 'hoan_vi').length === 2
    && co((d) => d.viec === 'Duyệt hoàn tiền vào ví' && d.ai === 'ql' && d.doi?.ma === 'HD-S7').length === 1
    && co((d) => d.viec === 'Từ chối hoàn tiền vào ví' && d.ai === 'chu' && /Khách đổi ý/.test(d.chi_tiet)).length === 1, co((d) => d.nguon === 'hoan_vi'));
  {
    const r7 = await xem({ tu: N7, den: N7, nhom: 'hoan_tien' });
    const hv = (r7.j.data || []).filter((d) => d.nguon === 'hoan_vi');
    ca('S7b máy tự từ chối (cùng người + cùng giờ với huỷ đơn / hoàn tiền có duyệt) KHÔNG hiện; người gõ tay đúng chữ máy VẪN hiện — đúng 2 dòng của chu',
      r7.status === 200 && hv.length === 2 && hv.every((d) => d.ai === 'chu' && d.viec === 'Từ chối hoàn tiền vào ví'), [tt(r7), hv.map((d) => [d.ai, d.luc, d.chi_tiet])]);
  }
  {
    const r8 = await xem({ tu: N8, den: N8 });
    const hv = (r8.j.data || []).filter((d) => d.nguon === 'hoan_vi');
    const ds = hv.map((d) => `${d.ai}@${d.luc.slice(11)}`).sort().join(',');
    ca('S7c dòng người gõ chữ máy khác dòng máy ở ĐÚNG MỘT vế (cùng người khác giờ / cùng giờ khác người, cả huỷ đơn lẫn hoàn có duyệt) VẪN hiện — đủ 4 dòng',
      r8.status === 200 && ds === 'chu@11:00:00,chu@14:00:00,ql@10:00:00,ql@13:00:00', [tt(r8), ds]);
    const pn = (r8.j.data || []).filter((d) => d.nguon === 'pin');
    ca('S15 dòng sổ có cột người nhưng để trống → người "(không rõ)", KHÔNG phải "Khách (App)"', pn.length === 1 && pn[0].ai === null && pn[0].ai_ten === tinh.KHONG_RO
      && tinh.KHONG_RO !== 'Khách (App)' && /không rõ/.test(String(tinh.KHONG_RO)), [pn, tinh.KHONG_RO]);
  }
  mot1('S8 huỷ đơn: người ql · đơn HD-S8 (ngày tạo) · lý do', (d) => d.viec === 'Huỷ đơn',
    (d) => d.ai === 'ql' && d.doi?.ma === 'HD-S8' && d.doi.ngay === '2026-02-05' && /Khách đổi món/.test(d.chi_tiet) && d.nhom === 'huy_don');
  mot1('S8 đánh dấu đơn thử: việc "Đánh dấu đơn thử"', (d) => d.viec === 'Đánh dấu đơn thử', (d) => d.doi?.ma === 'HD-THU' && d.nhom === 'huy_don');
  const vi = co((d) => d.nguon === 'vi');
  ca('S9 ví: nạp tay (chu, +50.000đ) + chỉnh ví (chu, +7.000đ) + đền (ql) + nạp tay của nhân viên đã xoá — đúng 4 dòng; cổng tiền về / nạp gắn đơn KHÔNG hiện',
    vi.length === 4 && vi.some((d) => d.viec === 'Nạp ví tay' && d.ai === 'chu' && /\+50\.000đ/.test(d.chi_tiet))
      && vi.some((d) => d.viec === 'Chỉnh ví tay' && d.ai === 'chu' && /\+7\.000đ/.test(d.chi_tiet) && /chỉnh thử ví/.test(d.chi_tiet))
      && vi.some((d) => d.viec === 'Đền vào ví' && d.ai === 'ql') && vi.some((d) => d.viec === 'Nạp ví tay' && d.ai === 'nvdaxoa' && d.ai_ten === 'nvdaxoa')
      && !vi.some((d) => d.ai === 'tingee' || d.ai === 'nv') && vi.every((d) => d.doi?.sdt === SDT_V && d.nhom === 'vi_diem'), vi);
  const ycs = co((d) => d.nguon === 'yeu_cau');
  ca('S10 tặng tay đã duyệt → nhóm vi_diem ("xin: ql"); từ chối Kim Cương + từ chối chỉnh ví + duyệt làm lại → nhóm duyet; duyệt chỉnh ví / hoàn tiền, hết hạn, hết hiệu lực, giao việc KHÔNG hiện — đúng 4 dòng',
    ycs.length === 4 && ycs.some((d) => d.nhom === 'vi_diem' && d.viec === 'Tặng điểm / voucher tay' && d.chi_tiet === 'xin: ql' && d.ai === 'chu')
      && ycs.some((d) => d.nhom === 'duyet' && /^Từ chối · Cấp \/ thu hồi/.test(d.viec) && /chưa đủ điều kiện/.test(d.chi_tiet))
      && ycs.some((d) => d.nhom === 'duyet' && d.viec === 'Từ chối · Chỉnh số dư ví bằng tay')
      && ycs.some((d) => d.nhom === 'duyet' && /^Duyệt · Làm lại ly/.test(d.viec) && d.doi?.kieu === 'viec'), ycs);
  ca('S11 PIN khách: "Xoá PIN khách" (nv, lý do) + khách tự đặt PIN trên App (người "Khách (App)")', co((d) => d.viec === 'Xoá PIN khách' && d.ai === 'nv' && d.chi_tiet === 'khách quên PIN').length === 1
    && co((d) => d.viec === 'Khách đặt PIN trên App' && d.ai_ten === 'Khách (App)').length === 1, co((d) => d.nguon === 'pin'));
  {
    const pk = (viec) => co((d) => d.nguon === 'pin' && d.viec === viec);
    const bat = pk('Khách bật Face ID / vân tay'), tat = pk('Khách tắt Face ID / vân tay'), go = pk('Quán gỡ máy Face ID / vân tay');
    ca('S11b Face ID (FACEID-1): khách bật hai máy, tắt một (người "Khách (App)") · quán gỡ một (người chu) — chữ dễ hiểu, kèm tên máy, đúng khách, trang không có mã khoá',
      bat.length === 2 && bat.every((d) => d.ai_ten === 'Khách (App)' && d.doi?.sdt === SDT_A && d.nhom === 'sua_khach')
        && tat.length === 1 && tat[0].ai_ten === 'Khách (App)' && tat[0].chi_tiet === 'iPhone thử'
        && go.length === 1 && go[0].ai === 'chu' && go[0].chi_tiet === 'Android thử' && !/passkey|nk1-khoa-gia/.test(J), co((d) => d.nguon === 'pin'));
  }
  mot1('S12 nhập ngày sinh: người nv · khách — trang KHÔNG chứa ngày sinh', (d) => d.nguon === 'ngay_sinh',
    (d) => d.ai === 'nv' && d.doi?.sdt === SDT_NS && d.nhom === 'sua_khach' && !J.includes('1990-05-06') && !J.includes('06/05/1990'));
  ca('S13 gom (luật 2): làm đủ các việc S1–S12 → bảng mới pos_nhat_ky_hoat_dong KHÔNG thêm dòng nào', (await coBang()) && (await dongNk()) === nkTruocGom, [nkTruocGom, await dongNk()]);
  // che lớp hai: dòng nhật ký cài đặt cũ / ghi tay chưa che
  await db.run(`INSERT INTO pos_nhat_ky_cai_dat (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu) VALUES
    (?, 'chu', 'owner', 'Tài khoản nhân viên', 'nhan_vien', 'nv:99', 'password', 'cu99 · mật khẩu', '$2a$10$abcdefghijklmnopqrstuv', '$2a$10$ZYXWVUTSRQPONMLKJIHGFE', NULL),
    (?, 'chu', 'owner', 'Thẻ & ví', 'the_vi', 'pin:1', 'pin_bam', 'PIN', '1234', '5678', NULL),
    (?, 'chu', 'owner', 'Cài đặt chung', 'cai_dat', 'k:1', 'zalo_access_token', 'mã truy cập Zalo', 'tok_cu_abc', 'tok_moi_xyz', NULL),
    (?, 'chu', 'owner', 'Tài khoản nhân viên', 'nhan_vien', 'nv:98', '_tao', 'cu98', NULL, 'tên hiển thị: Cũ 98 · mật khẩu: $2a$10$QQQQQQQQQQQQQQQQQQQQQQ', NULL)`, [NOW, NOW, NOW, NOW]);
  {
    const { ra } = await tatCa({ nhom: '' });
    const s = JSON.stringify(ra);
    const che = ra.filter((d) => ['cu99 · mật khẩu', 'PIN', 'mã truy cập Zalo'].includes(d.doi?.chu));
    ca('S14 che lớp hai: dòng cũ khoá password / pin_bam / token chưa che → "đã đổi"; dòng thêm có "mật khẩu: $2a…" → bỏ phần đó; trang không có giá trị bí mật',
      che.length === 3 && che.every((d) => d.chi_tiet === 'đã đổi') && ra.some((d) => d.doi?.chu === 'cu98' && d.chi_tiet === 'thêm: tên hiển thị: Cũ 98')
        && !/ZYXWVUTSRQ|abcdefghij|5678|tok_moi_xyz|tok_cu_abc|QQQQQQ/.test(s), che.concat(ra.filter((d) => d.doi?.chu === 'cu98')));
  }

  // ═══ S16 — nguồn khoá / đình chỉ / mở / xoá tài khoản khách của KHOA-KH-1 (pos_khoa_khach — đọc sổ có sẵn, đi cửa THẬT /api/pos/khoa-khach) ═══
  muc('S16 — khoá / đình chỉ / mở / xoá tài khoản khách (KHOA-KH-1): dòng hiện đúng; chủ quán xoá KHÔNG hiện thêm dòng "Khách tự xoá"; bảng thiếu khi nâng cấp hỏng → màn vẫn mở');
  {
    const PIN_CHU = '2468';
    await thu(() => db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
      ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(PIN_CHU, 4), NOW]));
    const SDT_KK = '0907777001', SDT_KX = '0907777002', SDT_KA = '0907777003';
    const idKK = await khach(SDT_KK, 'Khách Khoá'), idKX = await khach(SDT_KX, 'Khách Xoá'), idKA = await khach(SDT_KA, 'Khách Tự Xoá');
    const vC = await ve(id.chu);
    const cua = (idk, viec, than) => goi('POST', `/api/pos/khoa-khach/${idk}/${viec}`, vC, { pin: PIN_CHU, ...than });
    const hanNgay = '2099-03-04';
    const b1 = await cua(idKK, 'khoa', { ly_do: 'nợ xấu' });
    const b2 = await cua(idKK, 'khoa', { ly_do: 'đổi hạn', den_ngay: hanNgay });
    const b3 = await cua(idKK, 'mo', {});
    const b4 = await cua(idKX, 'xoa', { ly_do: 'khách nhờ xoá', xac_nhan: 'XOA' });
    const b5 = await thu(async () => { const xoaTK = R('utils/xoaTaiKhoan.js'); return xoaTK.xoaTaiKhoan(await mot('SELECT * FROM pos_customers WHERE id = ?', [idKA])); });   // App: khách tự xoá (lời gọi kiểu cũ)
    const r16 = await xem({ nhom: 'tai_khoan_kh' });
    const D16 = r16.j.data || [], J16 = JSON.stringify(D16);
    const kk = D16.filter((d) => d.nguon === 'khoa_kh');
    const tim1 = (v) => kk.find((d) => d.viec === v);
    ca('S16 thao tác thật qua cửa KHOA-KH-1 chạy được (khoá, đình chỉ, mở, chủ quán xoá: 200; App tự xoá: không lỗi)',
      [b1, b2, b3, b4].every((r) => r.status === 200) && b5 && !b5.loi, [[b1, b2, b3, b4].map(tt), b5]);
    const kh1 = tim1('Khoá tài khoản khách'), dc = tim1('Đình chỉ tài khoản khách'), mo1 = tim1('Mở khoá tài khoản khách'), xo = tim1('Chủ quán xoá tài khoản khách');
    ca('S16a đúng 4 dòng khoa_kh, người chu, nhóm tai_khoan_kh: Khoá (khách bấm mở · lý do) · Đình chỉ (tự mở 00:00 ngày sau hạn · lý do) · Mở khoá · Chủ quán xoá (Khách #id, không SĐT)',
      r16.status === 200 && kk.length === 4 && kk.every((d) => d.ai === 'chu' && d.nhom === 'tai_khoan_kh')
        && kh1?.doi?.kieu === 'khach' && kh1.doi.sdt === SDT_KK && /Khách Khoá/.test(kh1.doi.chu) && kh1.chi_tiet === 'tới khi mở · nợ xấu'
        && dc?.doi?.sdt === SDT_KK && dc.chi_tiet === 'tự mở 00:00 ngày 05/03/2099 · đổi hạn'
        && mo1?.doi?.sdt === SDT_KK && mo1.chi_tiet === 'chủ quán mở khoá'
        && xo?.doi?.kieu !== 'khach' && xo?.doi?.chu === `Khách #${idKX}` && xo.chi_tiet === 'khách nhờ xoá' && !J16.includes(SDT_KX), kk);
    const xt = D16.filter((d) => d.nguon === 'xoa_tk');
    ca('S16b chủ quán xoá → KHÔNG thêm dòng "Khách tự xoá tài khoản App" cho khách đó; khách tự xoá trên App vẫn hiện như cũ (người "Khách (App)")',
      !xt.some((d) => d.doi?.chu === `Khách #${idKX}`) && xt.filter((d) => d.doi?.chu === `Khách #${idKA}`).length === 1
        && xt.find((d) => d.doi?.chu === `Khách #${idKA}`)?.ai_ten === 'Khách (App)', xt.map((d) => [d.doi?.chu, d.ai_ten]));
    const r16c = await xem({ tim: SDT_KK }), r16d = await xem({ ai: 'chu', nhom: 'tai_khoan_kh' });
    ca('S16c lọc theo SĐT khách (ô tìm) và theo người (chu) ra đúng 3 dòng khoá / đình chỉ / mở của khách đó',
      (r16c.j.data || []).filter((d) => d.nguon === 'khoa_kh').length === 3 && (r16d.j.data || []).filter((d) => d.nguon === 'khoa_kh').length === 4,
      [(r16c.j.data || []).map((d) => d.nguon), (r16d.j.data || []).length]);
    const hongGoc16 = db.layNangCapHong;
    const doiTen16 = !(await thu(() => db.run('ALTER TABLE pos_khoa_khach RENAME TO _kk_tam_n')))?.loi;
    try {
      db.layNangCapHong = () => '104_thu: hỏng giả';
      const g1 = await xem({ nhom: 'tai_khoan_kh' }), g2 = await xem({});
      ca('S16d bước nâng cấp hỏng + bảng pos_khoa_khach chưa có → màn vẫn 200 (bỏ nguồn thiếu bảng, kể cả nguồn dùng bảng đó trong điều kiện), các sổ khác vẫn hiện',
        doiTen16 && g1.status === 200 && g2.status === 200 && (g2.j.data || []).length > 0 && !(g2.j.data || []).some((d) => d.nguon === 'khoa_kh'), [doiTen16, tt(g1), tt(g2)]);
    } finally {
      db.layNangCapHong = hongGoc16;
      if (doiTen16) await db.run('ALTER TABLE _kk_tam_n RENAME TO pos_khoa_khach');
    }
  }

  // ═══ D — 9 cửa sửa khách + đăng nhập: ghi bảng mới trong giao dịch; lỗi không ghi; không đổi gì không ghi ═══
  muc('D — sửa thông tin khách ở quầy (9 cửa) + đăng nhập → một dòng; lỗi / không đổi → không dòng');
  const SDT_K = '0902222001', SDT_CON = '0902222099', SDT_DK = '0902222005';
  const idK = await khach(SDT_K, 'Khách Sửa');
  await db.run("INSERT INTO pos_settings (key, value) VALUES ('hoa_don_hien', '1') ON CONFLICT(key) DO UPDATE SET value = '1'");
  const nkMoi = async () => thu(() => db.query('SELECT * FROM pos_nhat_ky_hoat_dong ORDER BY id DESC LIMIT 1'));
  const cuaSua = async (ten, lam, mongChu, mongStatus = [200, 201]) => {
    const truoc = await dongNk();
    const r = await lam();
    const sau = await dongNk();
    const d = (await nkMoi())?.[0] || {};
    ca(`${ten} → ${mongStatus.join('/')}, đúng MỘT dòng "sua_khach" · người chu · SĐT ${SDT_K} · chi tiết "${mongChu}"`, mongStatus.includes(r.status) && sau === truoc + 1
      && d.loai === 'sua_khach' && d.ai === 'chu' && d.vai_tro === 'owner' && d.khach_sdt === SDT_K && d.chi_tiet === mongChu && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(d.luc),
    [tt(r), truoc, sau, d]);
    return r;
  };
  const khongGhi = async (ten, lam, mongStatus) => {
    const truoc = await dongNk();
    const r = await lam();
    ca(`${ten} → ${mongStatus}, KHÔNG dòng nào`, r.status === mongStatus && (await coBang()) && (await dongNk()) === truoc, [tt(r), truoc, await dongNk()]);
  };
  const rD1 = await cuaSua('D1 PUT /customers/:id (tên + ghi chú)', async () => goi('PUT', `/api/pos/customers/${idK}`, vChu,
    { name: 'Khách Sửa Mới', notes: 'thích ít đường', parent_phone: null, relationship: null, requested_product: null, requested_cycles: null }), 'tên · ghi chú');
  ca('D1b thân trả lời như cũ: success + customer đã sửa', rD1.j.success === true && rD1.j.customer?.name === 'Khách Sửa Mới' && rD1.j.customer?.notes === 'thích ít đường', rD1.j);
  await cuaSua('D2 PUT /customers/:id/discount (ghi chú khách)', async () => goi('PUT', `/api/pos/customers/${idK}/discount`, vChu, { discount_note: 'khách quen' }), 'ghi chú khách');
  await khongGhi('D2b gửi lại đúng ghi chú cũ (không đổi gì)', async () => goi('PUT', `/api/pos/customers/${idK}/discount`, vChu, { discount_note: 'khách quen' }), 200);
  await khongGhi('D2c mức chiết khấu > 0 (400 CHIET_KHAU_RIENG_DA_BO)', async () => goi('PUT', `/api/pos/customers/${idK}/discount`, vChu, { discount_value: 5 }), 400);
  const rD3 = await cuaSua('D3 POST /customers/:id/children (thêm người nhận)', async () => goi('POST', `/api/pos/customers/${idK}/children`, vChu,
    { phone: SDT_CON, name: 'Con Khách', relationship: 'con' }), 'thêm người nhận', [201]);
  ca('D3b người nhận được tạo như cũ (201 + child.parent_phone)', rD3.j.child?.phone === SDT_CON && rD3.j.child?.parent_phone === SDT_K, rD3.j);
  await khongGhi('D3c người nhận trùng SĐT (400 SDT_DA_CO)', async () => goi('POST', `/api/pos/customers/${idK}/children`, vChu, { phone: SDT_CON, name: 'Trùng' }), 400);
  await cuaSua('D4 PUT /v2/customers/:phone/address (địa chỉ cũ một ô)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/address`, vChu,
    { address: '12 Lê Lợi, Phường Bến Nghé' }), 'địa chỉ');
  await khongGhi('D4b gửi lại nguyên địa chỉ đang có ({ giu })', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/address`, vChu, { address: '12 Lê Lợi, Phường Bến Nghé' }), 200);
  {   // cửa address tự trả sớm khi { giu } (customers-v2.js) → nhánh giu TRONG giao dịch chỉ gặp khi đua; gọi thẳng hàm để khoá nó
    let soLan = 0;
    const cuDc = (await mot('SELECT address FROM pos_customers WHERE id = ?', [idK])).address;
    const kq4c = await thu(() => R('utils/soDiaChi.js').datTuChuoiCu(idK, cuDc, 'chu', { sauKhi: async () => { soLan++; } }));
    ca('D4c datTuChuoiCu nhận lại đúng địa chỉ đang có (đua: đã qua bước kiểm giữ của cửa) → { address } như cũ, KHÔNG gọi sauKhi', !!cuDc && kq4c?.address === cuDc && soLan === 0, [kq4c, soLan]);
  }
  await cuaSua('D5 PUT /v2/customers/:phone/discount (ghi chú khách)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/discount`, vChu, { discount_note: 'khách quen 2' }), 'ghi chú khách');
  await khongGhi('D5b mức chiết khấu > 0 (400)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/discount`, vChu, { discount_value: 3, discount_note: 'x' }), 400);
  await cuaSua('D6 PUT /v2/customers/:phone/ho-so (email + giới tính + hoá đơn)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/ho-so`, vChu,
    { email: 'khach@vidu.vn', gioi_tinh: 'nu', hoa_don: { ten_don_vi: 'Công ty Thử', ma_so_thue: '0312345678', dia_chi: '1 Nguyễn Huệ' } }), 'email · giới tính · thông tin xuất hoá đơn');
  ca('D6b hoá đơn ghi vào sổ như cũ (sua_boi = chu)', (await mot('SELECT ten_don_vi, sua_boi FROM pos_khach_hoa_don WHERE phone = ?', [SDT_K]))?.sua_boi === 'chu');
  await cuaSua('D6c chỉ đổi hoá đơn (email giữ nguyên)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/ho-so`, vChu,
    { email: 'khach@vidu.vn', hoa_don: { ten_don_vi: 'Công ty Thử 2', ma_so_thue: '0312345678', dia_chi: '1 Nguyễn Huệ' } }), 'thông tin xuất hoá đơn');
  await khongGhi('D6d email sai (400 EMAIL_SAI)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/ho-so`, vChu, { email: 'khong-phai-email' }), 400);
  const rD7 = await cuaSua('D7 POST /v2/customers/:phone/dia-chi (thêm địa chỉ)', async () => goi('POST', `/api/pos/v2/customers/${SDT_K}/dia-chi`, vChu,
    { ten: 'Công ty', chu: '45 Hai Bà Trưng, Quận 1' }), 'thêm địa chỉ', [201]);
  await khongGhi('D7b thiếu tên địa chỉ (400)', async () => goi('POST', `/api/pos/v2/customers/${SDT_K}/dia-chi`, vChu, { chu: '9 Lý Tự Trọng' }), 400);
  const idDc = (rD7.j.data || []).find((x) => /Hai Bà Trưng/.test(JSON.stringify(x)))?.id;
  await cuaSua('D8 PUT /v2/customers/:phone/dia-chi/:id (sửa địa chỉ)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/dia-chi/${idDc}`, vChu,
    { chu: '46 Hai Bà Trưng, Quận 1' }), 'sửa địa chỉ');
  await khongGhi('D8b địa chỉ không phải của khách (404 DIA_CHI_KHONG_CO)', async () => goi('PUT', `/api/pos/v2/customers/${SDT_K}/dia-chi/999999`, vChu, { chu: '1 A B C' }), 404);
  await db.run("INSERT INTO pos_registrations (phone, name, status, created_by, created_at) VALUES (?, 'Đăng Ký Sửa', 'pending', 'chu', '2026-02-06T08:00:00')", [SDT_DK]);
  await khach(SDT_DK, 'Đăng Ký Sửa', { created_by: 'chu', created_at: '2026-02-06T08:00:00' });
  const idDk = Number((await mot('SELECT id FROM pos_registrations WHERE phone = ?', [SDT_DK])).id);
  {
    const truoc = await dongNk();
    const r = await goi('PUT', `/api/pos/registrations/${idDk}`, vChu, { name: 'Đăng Ký Sửa Tên', notes: 'ghi chú đk' });
    const d = (await nkMoi())?.[0] || {};
    ca('D9 PUT /registrations/:id (khách do chính đăng ký tạo): 200, đúng một dòng "tên · ghi chú", SĐT của đăng ký',
      r.status === 200 && (await dongNk()) === truoc + 1 && d.loai === 'sua_khach' && d.khach_sdt === SDT_DK && d.chi_tiet === 'tên · ghi chú' && d.ai === 'chu', [tt(r), d]);
    await db.run("UPDATE pos_registrations SET status = 'exported' WHERE id = ?", [idDk]);
  }
  await khongGhi('D9b sửa đăng ký đã export (400)', async () => goi('PUT', `/api/pos/registrations/${idDk}`, vChu, { name: 'X' }), 400);
  await khongGhi('D1c sửa khách không có (404)', async () => goi('PUT', `/api/pos/customers/999999`, vChu, { name: 'X', notes: null }), 404);
  // Đường App (K5): hàm dùng chung gọi KHÔNG móc → chạy như cũ, không dòng
  {
    const soDiaChi = R('utils/soDiaChi.js');
    const hoSoKhach = R('utils/hoSoKhach.js');
    const truoc = await dongNk();
    const a = await thu(() => soDiaChi.them(idK, { ten: 'Nhà mẹ', chu: '7 Pasteur, Quận 3' }, `app_kh:${idK}`, { choViTri: true }));
    const b = await thu(() => hoSoKhach.ghiHoaDon(SDT_K, { ten_don_vi: 'App Đơn Vị', ma_so_thue: '0312345678', dia_chi: '2 Lê Duẩn', email_nhan: null }, 'app_kh'));
    const c = await thu(() => soDiaChi.datTuChuoiCu(idK, '8 Pasteur, Quận 3', `app_kh:${idK}`));
    const hd = await mot('SELECT ten_don_vi, sua_boi FROM pos_khach_hoa_don WHERE phone = ?', [SDT_K]);
    ca('D10 đường App (soDiaChi.them / datTuChuoiCu / ghiHoaDon gọi kiểu cũ, không móc): ghi như cũ, bảng nhật ký KHÔNG thêm dòng (Q5)',
      Number(a?.id) > 0 && !b?.loi && typeof c?.address === 'string' && hd?.ten_don_vi === 'App Đơn Vị' && hd?.sua_boi === 'app_kh' && (await dongNk()) === truoc, [a, b, c, hd]);
  }
  // Đăng nhập (chủ quán Q1): đúng → một dòng; sai / tài khoản tắt → không
  {
    const truoc = await dongNk();
    const r = await goi('POST', '/api/pos/auth/login', null, { username: 'nv', password: 'nv_mk' });
    const d = (await nkMoi())?.[0] || {};
    ca('D11 đăng nhập ĐÚNG → 200 + token, đúng một dòng "dang_nhap" người nv, vai staff', r.status === 200 && !!r.j.token && (await dongNk()) === truoc + 1
      && d.loai === 'dang_nhap' && d.ai === 'nv' && d.vai_tro === 'staff' && d.khach_sdt === null, [tt(r), d]);
    const n2 = await dongNk();
    const r2 = await goi('POST', '/api/pos/auth/login', null, { username: 'nv', password: 'sai_mat_khau' });
    const r3 = await goi('POST', '/api/pos/auth/login', null, { username: 'khong_co_ai', password: 'x' });
    await db.run("UPDATE pos_users SET is_active = 0 WHERE username = 'qlfull'");
    const r4 = await goi('POST', '/api/pos/auth/login', null, { username: 'qlfull', password: 'qlfull_mk' });
    ca('D12 đăng nhập sai mật khẩu / tên không có / tài khoản tắt (đúng mật khẩu) → 401, KHÔNG dòng nào', [r2, r3, r4].every((x) => x.status === 401) && (await coBang()) && (await dongNk()) === n2,
      [tt(r2), tt(r3), tt(r4), n2, await dongNk()]);
    const { ra } = await tatCa({ nhom: 'dang_nhap' });
    ca('D13 màn hiện dòng đăng nhập: nhóm dang_nhap · "Đăng nhập" · người nv (tên hiển thị)', ra.length === 1 && ra[0].viec === 'Đăng nhập' && ra[0].ai === 'nv'
      && ra[0].ai_ten === 'Thử nv (nv)' && ra[0].doi === null, ra);
    const { ra: sk } = await tatCa({ nhom: 'sua_khach', tim: SDT_K });
    ca('D14 màn hiện dòng sửa khách: "Sửa thông tin khách" · khách (tên · SĐT) bấm mở · chi tiết tên ô', sk.length === 9 && sk.every((d) => d.viec === 'Sửa thông tin khách'
      && d.doi?.kieu === 'khach' && d.doi.sdt === SDT_K && d.doi.chu === `Khách Sửa Mới · ${SDT_K}`) && sk.some((d) => d.chi_tiet === 'tên · ghi chú'), sk.map((d) => d.chi_tiet));
  }

  // ═══ K — NT4: màn cũ chạy như cũ; màn mới không ghi gì ═══
  muc('K — K5: nhật ký Cài đặt cũ, sổ nguồn, sao lưu, ẩn danh');
  {
    const bangNguon = ['pos_nhat_ky_cai_dat', 'pos_quyen_them_nk', 'pos_kh_ma_dang_nhap', 'pos_xoa_tai_khoan', 'pos_sync_logs', 'pos_hoan_tien', 'pos_refund_requests',
      'pos_orders', 'pos_balance_transactions', 'pos_yeu_cau', 'pos_nhat_ky_pin', 'pos_ngay_sinh_sua', 'pos_nhat_ky_hoat_dong', 'pos_khoa_khach', 'pos_users'];
    const bam = async () => { const h = crypto.createHash('sha1'); for (const b of bangNguon) h.update(b + JSON.stringify(await thu(() => db.query(`SELECT * FROM ${b} ORDER BY rowid`)))); return h.digest('hex'); };
    const cu = async (ai) => { const r = await goi('GET', '/api/pos/nhat-ky-cai-dat', await ve(ai)); return [r.status, (r.j.data || []).length, (r.j.data || []).map((d) => d.khoi_phuc_duoc).join('')]; };
    const h1 = await bam(), c1 = await cu(id.chu), q1 = await cu(id.ql);
    const r = await xem({ tu: '2026-01-01', den: HOM_NAY });
    const h2 = await bam(), c2 = await cu(id.chu), q2 = await cu(id.ql);
    ca('K1 mở màn mới không đổi một dòng nào của 14 sổ nguồn + bảng mới (băm trước = sau)', r.status === 200 && h1 === h2, [tt(r)]);
    ca('K2 màn Nhật ký Cài đặt cũ: chủ quán + quản lý có ô cùng số dòng, cùng cờ khôi phục trước / sau', c1[0] === 200 && q1[0] === 200 && JSON.stringify(c1) === JSON.stringify(c2)
      && JSON.stringify(q1) === JSON.stringify(q2) && c1[1] > 0, [c1, c2, q1, q2]);
    const gv = await mot("SELECT id FROM pos_nhat_ky_cai_dat WHERE khoa = 'flash_percent' ORDER BY id DESC LIMIT 1");
    const kp = await goi('GET', `/api/pos/nhat-ky-cai-dat/${gv?.id}/khoi-phuc`, vChu);
    ca('K3 khôi phục dòng Giờ vàng vẫn dựng được yêu cầu (200, PUT /settings)', kp.status === 200 && kp.j.method === 'PUT', tt(kp));
    const info = async (ai) => JSON.stringify((await goi('GET', '/api/pos/backup/info', await ve(ai))).j);
    const iChu = await info(id.chu), iQl = await info(id.ql);
    ca('K4 sao lưu /backup/info: chủ quán thấy bảng "pos_nhat_ky_hoat_dong", quản lý có export_data KHÔNG thấy (Q6)', iChu.includes('pos_nhat_ky_hoat_dong') && !iQl.includes('pos_nhat_ky_hoat_dong')
      && iQl.length > 20, [iChu.length, iQl.slice(0, 120)]);
    const bk = R('routes/backup.js');
    const src = doc('server/routes/backup.js');
    ca('K5 bảng mới nằm trong danh sách sao lưu + danh sách KHÔNG khôi phục từ file (Q6)', /name: 'pos_nhat_ky_hoat_dong'/.test(src)
      && /BANG_KHONG_KHOI_PHUC = \[[\s\S]*?'pos_nhat_ky_hoat_dong'[\s\S]*?\];/.test(src) && !!bk);
    const dt = R('utils/donThu.js');
    ca('K6 dọn dữ liệu thử KHÔNG xoá nhật ký hoạt động (BANG_KHONG_DON)', Array.isArray(dt.BANG_KHONG_DON) && dt.BANG_KHONG_DON.includes('pos_nhat_ky_hoat_dong')
      && !dt.THU_TU_XOA.includes('pos_nhat_ky_hoat_dong'));
  }
  {
    // Ẩn danh khi khách tự xoá tài khoản: SĐT trong nhật ký hoạt động đổi theo luật chung (BANG_AN_DANH)
    const xtk = R('utils/xoaTaiKhoan.js');
    const SDT_X = '0904444001';
    const idX = await khach(SDT_X, 'Khách Xoá');
    await goi('PUT', `/api/pos/customers/${idX}/discount`, vChu, { discount_note: 'sẽ xoá' });
    const tong = await dongNk();
    const dem1 = async (sdt) => (await thu(() => mot('SELECT COUNT(*) AS n FROM pos_nhat_ky_hoat_dong WHERE khach_sdt = ?', [sdt])))?.n ?? -1;   // bản gốc chưa có bảng → -1 (ca đỏ, bài không sập)
    const nho = await dem1(SDT_X);
    const kq = await thu(() => xtk.xoaTaiKhoan({ id: idX, phone: SDT_X }));
    const con = await dem1(SDT_X);
    const anDanh = await dem1(`${xtk.TIEN_TO}${idX}`);
    ca('K7 khách tự xoá tài khoản → dòng nhật ký hoạt động của SĐT đó ẩn danh (tiền tố xoá + id), không xoá dòng', Number(nho) === 1 && Number(con) === 0
      && Number(anDanh) === 1 && (await dongNk()) === tong, [nho, con, anDanh, xtk.TIEN_TO, kq]);
  }

  // ═══ T — NT5: trang có giới hạn, con trỏ đúng, mặc định hôm nay, lọc ═══
  muc('T — mọi câu đọc có LIMIT; 130 dòng / 3 trang không trùng không sót (dòng cùng giây ở nhiều nguồn); mặc định hôm nay; lọc');
  {
    const NGAY_T = '2026-03-03', LUC_T = `${NGAY_T}T10:00:00`;
    for (let i = 0; i < 60; i++) await thu(() => db.run("INSERT INTO pos_nhat_ky_hoat_dong (luc, ai, vai_tro, loai, khach_sdt, chi_tiet) VALUES (?, 'ql', 'manager', 'sua_khach', '0903333001', 'tên')", [LUC_T]));
    for (let i = 0; i < 40; i++) await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, nguoi, luc) VALUES ('0903333002', 'dat_quay', 'nv', ?)", [LUC_T]);
    for (let i = 0; i < 25; i++) await db.run("INSERT INTO pos_ngay_sinh_sua (phone, cu, moi, boi, luc) VALUES ('0903333003', NULL, '2000-01-01', 'nv', ?)", [LUC_T]);
    for (let i = 0; i < 5; i++) await db.run("INSERT INTO pos_nhat_ky_pin (phone, viec, nguoi, luc) VALUES ('0903333002', 'xoa', 'nv', ?)", [`${NGAY_T}T09:59:5${i}`]);
    dem.bat = true; dem.cau = [];
    const t0 = Date.now();
    const p1 = await xem({ tu: NGAY_T });
    const ms = Date.now() - t0;
    dem.bat = false;
    const p2 = await xem({ tu: NGAY_T, sau: p1.j.sau });
    const p3 = await xem({ tu: NGAY_T, sau: p2.j.sau });
    const ma = [...(p1.j.data || []), ...(p2.j.data || []), ...(p3.j.data || [])].map((d) => d.ma);
    ca('T1 130 dòng (125 cùng MỘT giây ở 3 nguồn): trang 1 = 50 + con_nua, trang 2 = 50 + con_nua, trang 3 = 30 hết; 130 mã khác nhau (không trùng / sót)',
      p1.j.data?.length === 50 && p1.j.con_nua === true && p2.j.data?.length === 50 && p2.j.con_nua === true && p3.j.data?.length === 30 && p3.j.con_nua === false
        && p3.j.sau === null && new Set(ma).size === 130, [p1.j.data?.length, p2.j.data?.length, p3.j.data?.length, new Set(ma).size]);
    const ba = [...(p1.j.data || []), ...(p2.j.data || []), ...(p3.j.data || [])];
    ca('T2 thứ tự mới trước xuyên trang (giờ không tăng) trên đủ 130 dòng — 5 dòng xoá PIN 09:59:5x nằm cuối', ba.length === 130 && ba.every((d, i, a) => i === 0 || a[i - 1].luc >= d.luc)
      && ba.slice(-5).every((d) => d.viec === 'Xoá PIN khách'), ba.length);
    const cauMan = dem.cau.filter((c) => !/^SELECT \* FROM pos_users WHERE id = \?$/.test(c.sql.trim()));   // bỏ câu của middleware xác thực (không thuộc màn)
    const nguonDoc = cauMan.filter((c) => /AS _luc, /.test(c.sql));
    ca('T3 mỗi lần mở trang: MỌI câu đọc của màn có LIMIT, câu đọc sổ nguồn ≤ 51 dòng, đủ 14 sổ (14 câu — thêm pos_khoa_khach của KHOA-KH-1)', cauMan.length > 14 && cauMan.every((c) => /\bLIMIT \d+\b/.test(c.sql))
      && nguonDoc.length === 14 && nguonDoc.every((c) => c.n <= 51 && /LIMIT 51\b/.test(c.sql)), dem.cau.map((c) => `${c.n}:${c.sql.slice(0, 50)}`));
    console.log(`    (đo: một trang 14 sổ = ${ms} ms trên kho tạm)`);
    const hn = await xem({});
    ca('T4 không gửi ngày = HÔM NAY giờ máy chủ: không dòng nào của ngày khác, ngay.tu = ngay.den = hôm nay', hn.status === 200 && hn.j.ngay?.tu === HOM_NAY && hn.j.ngay?.den === HOM_NAY
      && (hn.j.data || []).length > 0 && hn.j.data.every((d) => d.luc.startsWith(HOM_NAY)), [hn.j.ngay, (hn.j.data || []).filter((d) => !d.luc.startsWith(HOM_NAY)).length]);
    const hq = await tatCa({ tu: NGAY_T, den: NGAY_T, nhom: 'sua_khach', ai: 'nv' });
    ca('T5 lọc ngày + nhóm + người: đúng 70 dòng (40 PIN + 5 xoá PIN + 25 ngày sinh của nv), không dòng của ql', hq.ra.length === 70 && hq.ra.every((d) => d.ai === 'nv' && d.nhom === 'sua_khach'),
      hq.ra.length);
    const huy = await tatCa({ nhom: 'huy_don' });
    ca('T6 lọc nhóm huy_don hôm nay: đúng 2 dòng (huỷ + đơn thử)', huy.ra.length === 2 && huy.ra.every((d) => d.nhom === 'huy_don'), huy.ra.map((d) => d.viec));
    const tDon = await tatCa({ tim: 'HD-S8' });
    ca('T7 ô tìm số đơn "HD-S8" → chỉ dòng huỷ đơn đó', tDon.ra.length === 1 && tDon.ra[0].doi?.ma === 'HD-S8', tDon.ra);
    const tSdt = await tatCa({ tim: SDT_A });
    ca('T8 ô tìm SĐT khách → mọi dòng của khách (cấp mã, hoàn, hoàn ví, huỷ, tặng tay, từ chối KC, PIN…) — không dòng của khách khác',
      tSdt.ra.length >= 9 && tSdt.ra.every((d) => JSON.stringify(d).includes(SDT_A) || /^HD-S[678]$/.test(d.doi?.ma || '')), tSdt.ra.map((d) => d.viec));
    const tTen = await tatCa({ tim: 'Khách An' });
    ca('T9 ô tìm TÊN khách "Khách An" → có dòng của SĐT khách đó dù sổ chỉ ghi SĐT (cấp mã, PIN)', tTen.ra.some((d) => d.nguon === 'cap_ma') && tTen.ra.some((d) => d.nguon === 'pin'),
      tTen.ra.map((d) => d.nguon));
    const tNguoi = await tatCa({ tim: 'nvdaxoa' });
    ca('T10 ô tìm tên người làm "nvdaxoa" → dòng nạp tay của người đó', tNguoi.ra.length === 1 && tNguoi.ra[0].ai === 'nvdaxoa', tNguoi.ra);
    const tKhong = await xem({ tim: 'khong_ai_co_chu_nay_%_' });
    ca('T11 ô tìm không khớp (có ký tự đại diện % _) → rỗng, không lỗi', tKhong.status === 200 && tKhong.j.data?.length === 0 && tKhong.j.con_nua === false, [tt(tKhong), tKhong.j.data?.length]);
    const tGach = await xem({ tim: '_'.repeat(13) }), tGachD = await xem({ tim: '' });
    ca('T11b ô tìm toàn "_" (ký tự đại diện của LIKE) → rỗng: chữ gõ được thoát, không thành "khớp mọi dòng" (đối chứng: không tìm → có dòng)',
      tGach.status === 200 && tGach.j.data?.length === 0 && (tGachD.j.data || []).length > 0, [tt(tGach), tGach.j.data?.length, tGachD.j.data?.length]);
    const tAi = await tatCa({ ai: 'chu', nhom: 'quyen' });
    ca('T12 lọc người chu + nhóm quyen → chỉ dòng chu (trao / thu / đặt lại PIN duyệt / Ai được làm gì)', tAi.ra.length >= 4 && tAi.ra.every((d) => d.ai === 'chu' && d.nhom === 'quyen'), tAi.ra.map((d) => d.viec));
    const sai1 = await xem({ nhom: 'khong_co' }), sai2 = await xem({ sau: "x' OR 1=1 --" });
    ca('T13 nhóm lạ → 400 NHOM_SAI; con trỏ lạ → 400 CON_TRO_SAI', sai1.status === 400 && sai1.j.code === 'NHOM_SAI' && sai2.status === 400 && sai2.j.code === 'CON_TRO_SAI', [tt(sai1), tt(sai2)]);
    const p2b = await xem({ tu: NGAY_T, sau: p1.j.sau, nhom: '' });
    ca('T14 trang sau KHÔNG kèm lại danh sách người / nhóm (chỉ trang đầu)', p2b.status === 200 && !('nguoi' in p2b.j) && 'nguoi' in p1.j, Object.keys(p2b.j));
    const r15 = await xem({ den: NGAY_T });
    ca('T15 chỉ chọn ngày "đến" → "từ" = cùng ngày đó (không lấy hôm nay): ngay.tu = ngay.den = ngày chọn, trang đủ 50 + con_nua', r15.status === 200
      && r15.j.ngay?.tu === NGAY_T && r15.j.ngay?.den === NGAY_T && r15.j.data?.length === 50 && r15.j.con_nua === true, [tt(r15), r15.j.ngay, r15.j.data?.length]);
    const r17 = await xem({ tim: 'Thử ql' }), r17b = await xem({ tim: 'ql' });
    ca('T17 ô tìm theo TÊN HIỂN THỊ nhân viên ("Thử ql") → ra dòng của tài khoản ql (như tìm "ql"), không dòng người khác',
      r17.status === 200 && (r17.j.data || []).length > 0 && r17.j.data.every((d) => d.ai === 'ql') && r17.j.data.length === (r17b.j.data || []).filter((d) => d.ai === 'ql').length,
      [tt(r17), (r17.j.data || []).map((d) => d.ai), (r17b.j.data || []).length]);
    const r16 = await xem({ tu: '2026-03-05', den: NGAY_T }), r16b = await xem({ tu: NGAY_T, den: NGAY_T });
    ca('T16 "từ" sau "đến" → 400 NGAY_SAI (không trả rỗng im lặng); từ = đến → 200', r16.status === 400 && r16.j.code === 'NGAY_SAI' && r16b.status === 200, [tt(r16), tt(r16b)]);
  }

  // ═══ N — nâng cấp hỏng / cùng giao dịch (soát vòng 1) ═══
  muc('N — bước nâng cấp hỏng (bảng chưa có) → quầy vẫn mở; bảng mất mà KHÔNG có bước hỏng → ghi lỗi → lần sửa rollback (cùng giao dịch)');
  {
    const hongGoc = db.layNangCapHong;
    const tenK = async () => (await mot('SELECT name FROM pos_customers WHERE id = ?', [idK])).name;
    const than = (ten) => ({ name: ten, notes: '', parent_phone: null, relationship: null, requested_product: null, requested_cycles: null });
    const daDoiTen = !(await thu(() => db.run('ALTER TABLE pos_nhat_ky_hoat_dong RENAME TO _nk_tam_n')))?.loi;   // gốc chưa có bảng → các ca N đỏ, bài không sập
    try {
      const t0 = await tenK();
      const rA = await goi('PUT', `/api/pos/customers/${idK}`, await ve(id.chu), than('Tên Không Được Lưu'));
      ca('N1 ghi nhật ký lỗi (bảng mất, KHÔNG có bước hỏng) → sửa khách 500, tên KHÔNG đổi — dòng ghi cùng giao dịch, lỗi là rollback cả lần sửa',
        rA.status === 500 && (await tenK()) === t0, [tt(rA), t0, await tenK()]);
      db.layNangCapHong = () => '107_thu: hỏng giả';
      const rL = await goi('POST', '/api/pos/auth/login', null, { username: 'nv', password: 'nv_mk' });
      const rS = await goi('PUT', `/api/pos/customers/${idK}`, await ve(id.chu), than('Tên Khi Nâng Cấp Hỏng'));
      const rM = await xem({});
      ca('N2 bước nâng cấp hỏng + bảng chưa có: đăng nhập 200, sửa khách 200 (tên đã đổi), màn 200 vẫn hiện các sổ khác — quầy vẫn mở (database.js)',
        rL.status === 200 && rS.status === 200 && (await tenK()) === 'Tên Khi Nâng Cấp Hỏng' && rM.status === 200 && (rM.j.data || []).length > 0,
        [tt(rL), tt(rS), tt(rM), await tenK()]);
    } finally {
      if (daDoiTen) await db.run('ALTER TABLE _nk_tam_n RENAME TO pos_nhat_ky_hoat_dong');
    }
    const n0 = await dongNk();
    const rL2 = await goi('POST', '/api/pos/auth/login', null, { username: 'nv', password: 'nv_mk' });
    ca('N3 bước nâng cấp hỏng nhưng bảng ĐÃ có (hỏng ở bước sau) → đăng nhập vẫn ghi đúng một dòng', rL2.status === 200 && (await dongNk()) === n0 + 1, [tt(rL2), n0, await dongNk()]);
    db.layNangCapHong = hongGoc;
  }

  // ═══ M — màn, menu, đường (tĩnh + dựng thật) ═══
  muc('M — màn chỉ chủ quán: nút ở Cài đặt › Nhân viên, đường bọc CanQuyen, không fetch trần, nhánh vẽ');
  {
    const menu = doc('client/src/pages/QuanLy/menu.js');
    const app = doc('client/src/App.jsx');
    const man = doc('client/src/pages/QuanLy/NhatKyHoatDong.jsx');
    ca('M1 menu.js: nút "Nhật ký hoạt động" → /nhat-ky-hoat-dong, quyen: \'chi_chu_quan\'', /\{ ten: 'Nhật ký hoạt động', icon: '\w+', to: '\/nhat-ky-hoat-dong', quyen: 'chi_chu_quan',/.test(menu));
    ca('M2 App.jsx: đường nhat-ky-hoat-dong bọc <CanQuyen quyen="chi_chu_quan">', /path="nhat-ky-hoat-dong" element=\{<CanQuyen quyen="chi_chu_quan"><NhatKyHoatDong \/><\/CanQuyen>\}/.test(app)
      && /import NhatKyHoatDong from '\.\/pages\/QuanLy\/NhatKyHoatDong'/.test(app));
    ca('M3 màn không có fetch trần, gọi qua api.get của utils/api.js, không có nút sửa / xoá (chỉ đọc)', man.length > 0 && !/\bfetch\s*\(/.test(man) && /api\.get\(`\/nhat-ky-hoat-dong/.test(man)
      && !/api\.(post|put|delete)\(/.test(man));
    let M = null;
    try {
      M = await dungMan('client/src/pages/QuanLy/NhatKyHoatDong.jsx', {
        'react-router-dom': "module.exports = { Link: 'Link' };", 'lucide-react': "module.exports = new Proxy({}, { get: () => 'Icon' });",
        'utils/api': 'module.exports = { api: { get: (u) => globalThis.__NK.api(u) } };', 'components/thongBaoKho.js': 'module.exports = { baoLoiTu: () => {} };',
        'components/NutLui': "module.exports = { __esModule: true, default: 'NutLui' };", 'components/TieuDeMan': "module.exports = { __esModule: true, default: 'TieuDeMan' };",
      });
    } catch (e) { M = { loi: e.message }; }
    const Man = M && M.default;
    const goiApi = [];
    const mau = (conNua) => ({ success: true, con_nua: conNua, sau: conNua ? 'x' : null, ngay: { tu: HOM_NAY, den: HOM_NAY }, nguoi: [{ username: 'chu', display_name: 'Chủ' }], nhom: [{ ma: 'huy_don', ten: 'Huỷ đơn' }],
      data: [{ ma: 'huy_don:1', luc: `${HOM_NAY}T08:05:00`, ai: 'ql', ai_ten: 'Quản Lý (ql)', nhom: 'huy_don', viec: 'Huỷ đơn', doi: { kieu: 'don', ma: 'HD 9', ngay: '2026-02-05', chu: 'Đơn HD 9' }, chi_tiet: '35.000đ' },
        { ma: 'hoat_dong:2', luc: `${HOM_NAY}T08:00:00`, ai: 'chu', ai_ten: 'Chủ (chu)', nhom: 'sua_khach', viec: 'Sửa thông tin khách', doi: { kieu: 'khach', sdt: '0901', chu: 'An · 0901' }, chi_tiet: 'tên' },
        { ma: 'yeu_cau:3', luc: `${HOM_NAY}T07:00:00`, ai: 'chu', ai_ten: 'Chủ (chu)', nhom: 'duyet', viec: 'Từ chối · Huỷ gift card', doi: { kieu: 'viec', chu: 'Cần duyệt' }, chi_tiet: null }] });
    const ve1 = async (conNua) => {
      MAN.api = async (u) => { goiApi.push(u); return mau(conNua); };
      MAN.s = []; MAN.i = 0; MAN.fx = [];
      const cay = () => { MAN.i = 0; MAN.fx = []; const c = Man(); for (const fn of MAN.fx.splice(0)) fn(); return c; };
      cay(); await doiNhip();
      return bung(cay());
    };
    if (typeof Man === 'function') {
      const c1 = await ve1(true);
      const lk = tim(c1, (e) => e.type === 'Link').map((e) => e.props.to);
      const xemThem = tim(c1, (e) => e.type === 'button' && /Xem thêm/.test(chuCua(e.props.children)));
      ca('M4 dựng màn thật: gọi /nhat-ky-hoat-dong KHÔNG kèm ngày (máy chủ quyết hôm nay); dòng đơn → /orders?code=&ngay=, khách → /customers?phone=, Cần duyệt → /viec; có "Xem thêm" khi con_nua',
        goiApi[0] === '/nhat-ky-hoat-dong' && lk.includes('/orders?code=HD%209&ngay=2026-02-05') && lk.includes('/customers?phone=0901') && lk.includes('/viec') && xemThem.length === 1
          && /Quản Lý \(ql\)/.test(chuCua(c1)) && /Hôm nay/.test(chuCua(c1)), [goiApi, lk, xemThem.length]);
      const c2 = await ve1(false);
      ca('M5 hết trang (con_nua false) → KHÔNG có nút "Xem thêm"', tim(c2, (e) => e.type === 'button' && /Xem thêm/.test(chuCua(e.props.children))).length === 0 && /Huỷ đơn/.test(chuCua(c2)));
      // M6 / M7 (soát vòng 2): đổi lọc → máy chủ báo lỗi (vd NGAY_SAI) thì KHÔNG để dữ liệu lọc cũ; lần gọi cũ về sau không đè lần gọi mới
      const cay2 = () => { MAN.i = 0; MAN.fx = []; const c = Man(); for (const fn of MAN.fx.splice(0)) fn(); return c; };
      const oNgay = (c) => tim(c, (e) => e.type === 'input' && e.props['aria-label'] === 'Từ ngày')[0];
      MAN.api = async () => mau(false); MAN.s = []; MAN.i = 0; MAN.fx = [];
      cay2(); await doiNhip();
      const c6a = bung(cay2());
      MAN.api = async () => { throw Object.assign(new Error('Ngày "từ" phải trước'), { code: 'NGAY_SAI' }); };
      oNgay(c6a).props.onChange({ target: { value: '2026-03-05' } });
      cay2(); await doiNhip();
      const c6 = bung(cay2());
      ca('M6 đổi lọc → máy chủ lỗi: danh sách cũ KHÔNG còn hiện dưới bộ lọc mới (hiện "Không có hoạt động nào")', /Huỷ đơn/.test(chuCua(c6a)) && !/Đơn HD 9/.test(chuCua(c6))
        && /Không có hoạt động nào/.test(chuCua(c6)) && /Mọi người/.test(chuCua(c6)), chuCua(c6).slice(0, 300));
      const cho = []; MAN.api = (u) => new Promise((r) => cho.push({ u, r }));
      MAN.s = []; MAN.i = 0; MAN.fx = [];
      cay2(); await doiNhip();
      const c7a = bung(cay2());
      oNgay(c7a).props.onChange({ target: { value: '2026-03-04' } });
      cay2(); await doiNhip();
      const dong = (chu) => ({ ...mau(false), data: [{ ...mau(false).data[1], ma: `hoat_dong:${chu}`, chi_tiet: chu }] });
      if (cho[1]) cho[1].r(dong('LỌC MỚI')); await doiNhip();
      if (cho[0]) cho[0].r(dong('LỌC CŨ')); await doiNhip();
      const c7 = bung(cay2());
      ca('M7 hai lần gọi chồng nhau: lần cũ về SAU không đè lần mới — màn hiện kết quả lọc mới', cho.length === 2 && /2026-03-04/.test(cho[1].u)
        && /LỌC MỚI/.test(chuCua(c7)) && !/LỌC CŨ/.test(chuCua(c7)), [cho.map((x) => x.u), chuCua(c7).slice(0, 300)]);
    } else {
      ca('M4 dựng màn thật', false, M && M.loi);
      ca('M5 hết trang → không "Xem thêm"', false);
      ca('M6 lỗi → không để dữ liệu cũ', false);
      ca('M7 lần cũ không đè lần mới', false);
    }
  }

  sv.close();
  console.log(`\nĐẾM: ${dat} đạt · ${hong} hỏng`);
  console.log(`SỐ CA thu_NHATKY1.js: ${dat + hong}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

const errDau = console.error;   // main() tắt console.error cho log mong đợi của route — lời báo sập phải in được
main().catch((e) => { errDau('BÀI SẬP:', e && e.stack || e); process.exit(2); });
