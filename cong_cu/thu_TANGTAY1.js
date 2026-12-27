#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  THỬ TANG-TAY-1 — tặng điểm / voucher tay cho khách có tài khoản (loại Cần duyệt `tang_tay`, chỉ chủ quán duyệt): chủ quán + PIN và quản lý có
 *  quyền "Tặng điểm / voucher tay" + mật khẩu đăng nhập làm thẳng; người khác gửi chủ quán duyệt; duyệt chạy CÙNG hàm ghi. Một giao dịch, chống
 *  bấm hai lần, trần Cài đặt, Đối soát "Quán tặng", khách thấy "Quán tặng", điểm không gắn đơn.
 * ═══════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có loại tang_tay, quyền, khối Đối soát, nút Tặng). Không Chromium: phần [T] đọc nguồn client.
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_TANGTAY1.js   (đột biến viec/TANG-TAY-1/dot_bien.py chạy bản này trong bản sao kho tạm)
 *  Khuôn thu_CANDUYET2.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8). [N1]…[N6] ánh xạ Nghiệm thu 1–6 của
 *  viec/TANG-TAY-1/phieu.md (bảng ca: ke_hoach.md mục 5). [K5] = luồng hợp lệ phải KHÔNG bị chặn. Số trong tên ca là số tính tay.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tangtay1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_tt1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_tt1_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const docSrc = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1'); } catch { return ''; } };

async function main() {
  // ═══════════════════════════════════════════════════════════════════ [T] tĩnh — nguồn client
  muc('[T] Nguồn client — nút "Tặng" ở hồ sơ khách, hộp Tặng theo cách làm máy chủ trả, khối "Quán tặng" ở Đối soát, ô trần chỉ chủ quán');
  const cu = docSrc('pages', 'Customers.jsx'), tk = docSrc('components', 'TangKhach.jsx'), ds = docSrc('components', 'DoiSoat.jsx'), st = docSrc('pages', 'Settings.jsx');
  k('T1 (N1a) Customers.jsx: nút "Tặng" chỉ khi khách có hồ sơ + SĐT, mở <TangKhach', /\{kh\.id && kh\.phone && nutPanel\('tang', 'Tặng'\)\}/.test(cu)
    && /panel === 'tang' && kh\.id && kh\.phone && <TangKhach /.test(cu));
  // QUYEN-THEM-1: làm thẳng của quản lý gửi PIN duyệt (pin_duyet), không còn mat_khau
  k('T2 (N1a) TangKhach.jsx: useCachLam(\'tang_tay\'); pin → PIN chủ quán, mat_khau → HoiPin matKhau, xin → guiXin; làm thẳng qua viecApi.lamThang; mẫu lọc bat; không fetch trần',
    /useCachLam\('tang_tay'\)/.test(tk) && /guiXin\('tang_tay'/.test(tk) && /viecApi\.lamThang\('tang_tay'/.test(tk) && /matKhau=\{cach === 'mat_khau'\}/.test(tk)
    && /cach === 'pin' \? \{ pin: xacNhan \} : \{ pin_duyet: xacNhan \}/.test(tk) && /Number\(m\.bat\) === 1/.test(tk) && !/\bfetch\(/.test(tk)
    && /Khách thấy: Quán tặng/.test(tk));
  k('T3 (N4d) DoiSoat.jsx: khối "Quán tặng" vẽ số lần · điểm · voucher + danh sách người làm / người duyệt / lý do', /t\?\.quan_tang\?\.so_lan > 0 && \(/.test(ds)
    && /Quán tặng/.test(ds) && /t\.quan_tang\.ds\.map\(/.test(ds) && /nguoi_duyet/.test(ds) && /ly_do/.test(ds));
  // QUYEN-THEM-1 (chủ quán duyệt 23.12): ô "Tặng tay tối đa" = chủ quán HOẶC quản lý được trao qt_qua ("… trần tặng điểm") — hasPermission đúng cho chủ quán với mọi mã
  k('T4 (N3d) Settings.jsx: ô "Tặng tay tối đa" chỉ chủ quán hoặc người được trao qt_qua, lưu khoá tang_tay_diem_toi_da', /\{hasPermission\('qt_qua'\) && \(\s*(?:\/\*[^*]*\*\/\s*)?<div[^{}]*\{[^}]*\}\}>\s*<div>\s*<div[^>]*>Tặng tay tối đa/.test(st) && /tang_tay_diem_toi_da/.test(st));
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [bcrypt.hashSync(PIN, 4)]);
  await require('./gia_lap/monThu').dungMonThu(db);
  const R = (f) => require(path.join(MAY_CHU, 'routes', f));
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'settings', 'users']) app.use('/api/pos/' + r, R(r + '.js'));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));
  app.use('/api/pos/hoan', require(path.join(MAY_CHU, 'hoan', 'duong.js')));
  app.use('/api/kh', R('kh'));
  app.use('/api/kh', R('kh/loi.js').loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const T = require(path.join(MAY_CHU, 'viec', 'tinh.js'));
  const XOA = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const batBien = require(path.join(GOC, 'cong_cu', 'gia_lap', 'bat_bien.js'));
  noiLai();

  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const MK = { ql1: 'mk-ql1-' + ngauNhien().slice(0, 6), ql2: 'mk-ql2-' + ngauNhien().slice(0, 6), nv: 'mk-nv-' + ngauNhien().slice(0, 6) };
  const PD = { ql1: '135791', ql2: '246802', nv: '112233' };
  const ten = { chu: chu.username }, the = { chu: jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' }) };
  for (const [ai, vai] of [['ql1', 'manager'], ['ql2', 'manager'], ['nv', 'staff']]) {
    ten[ai] = `${ai}_tt1`;
    const id = Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
      [ten[ai], bcrypt.hashSync(MK[ai], 4), `Tên ${ai}`, vai])).lastInsertRowid);
    the[ai] = jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
    // QUYEN-THEM-1 luật 8 (chủ quán duyệt 23.12): quản lý tự làm / duyệt bằng PIN DUYỆT 6 số (trường pin_duyet) — mật khẩu đăng nhập không còn nhận
    try { await db.run('UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ?', [bcrypt.hashSync(PD[ai], 4), id]); } catch { /* kho chưa có cột (bản trước QUYEN-THEM-1) */ }
  }
  const goi = async (method, url, body, tkn) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tkn) headers.Authorization = 'Bearer ' + tkn;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()) || {}; } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.j?.code ? ' · ' + r.j.code : ''}${r?.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r?.status === status && (code === undefined || r.j?.code === code);
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const chay = async (tenCa, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${tenCa}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const maGui = () => 'tt1-' + ngauNhien().slice(0, 16);
  const LY_DO = 'Khách quen, bù ly pha lỗi';
  /** Tặng: ai = người bấm; xac = 'pin' | 'mat_khau' | null (gửi duyệt). du = { phone, kieu, so_diem | mau_id, ly_do }. */
  const tang = (ai, du, xac) => goi('POST', '/pos/viec/yeu-cau', { loai: 'tang_tay', ly_do: LY_DO, ...du,
    ...(xac === 'pin' ? { pin: PIN, ma_gui: maGui() } : xac === 'mat_khau' ? { pin_duyet: PD[ai], ma_gui: maGui() } : {}) }, the[ai]);
  const duyet = (id, ai = 'chu', x = ai === 'chu' ? { pin: PIN } : { pin_duyet: PD[ai] }) => goi('POST', `/pos/viec/yeu-cau/${id}/duyet`, x, the[ai]);
  const tuChoi = (id) => goi('POST', `/pos/viec/yeu-cau/${id}/tu-choi`, { ly_do: 'không cần' }, the.chu);
  const quyen = (vai, ma, bat) => db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`, [vai, ma, bat ? 1 : 0, getNow()]);
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  const yc = async (id) => { const y = await db.queryOne('SELECT * FROM pos_yeu_cau WHERE id = ?', [id]).catch(() => null); return y && { ...y, d: JSON.parse(y.du_lieu || '{}') }; };
  const soDong = (sdt) => so('SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const soTang = () => so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE loai = 'tang_tay'");
  const soGrant = (sdt) => so('SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?', [sdt]);
  const diem = (sdt) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const tomTat = async (ai) => (await goi('GET', '/pos/viec/tom-tat', undefined, the[ai])).j.cach_lam?.tang_tay;
  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(73000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    return { sdt, id, tk: jwt.sign({ loai: 'kh', id, pv: 0 }, process.env.KH_JWT_SECRET, { expiresIn: '1h' }) };
  };
  const mau = async (tenMau, bat = 1, hanNgay = 30) => Number((await db.run(`INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, han_ngay, bat, tao_luc)
    VALUES (?, 'tien', 15000, ?, ?, ?)`, [tenMau, hanNgay, bat, getNow()])).lastInsertRowid);
  const HOM_NAY = getNow().slice(0, 10);
  const quanTang = async (tu = HOM_NAY, den = tu) => (await doiSoat.tongHop(tu, den)).quan_tang;
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0'], ['signup_enabled', '0']]) await datCaiDat(key, v);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const ban = async (sdt, gia = 10000) => {
    await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [gia, sp.id]);
    const r = await goi('POST', '/pos/orders', { customer_name: 'Khách TT1', customer_phone: sdt, payment_method: 'cash', cash_amount: gia,
      items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] }, the.chu);
    if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
    return r.j.order;
  };

  const A = await khach(), B = await khach();
  const mauBat = await mau('Giảm 15k'), mauTat = await mau('Mẫu đã tắt', 0);
  const yA = {};   // id yêu cầu của các lần tặng đầu

  // ═══════════════════════════════════════════════════════════════════ [N2 + N4a] ba lần tặng đầu tiên trên kho mới
  muc('[N2] Quyền mới · chủ quán PIN · quản lý có quyền mật khẩu — rồi [N4a] Đối soát ngay sau ba lần tặng đầu');
  await chay('N2a', async () => {
    const p = await goi('GET', '/pos/users/permissions', undefined, the.chu);
    const o = (p.j.all_permissions || []).find((x) => x.key === 'tang_tay');
    k('N2a "Ai được làm gì" có ô tang_tay "Tặng điểm / voucher tay" nhóm Khách & thẻ · kho mới: không dòng quyền nào (QL 0 · NV 0)',
      la(p, 200) && o?.label === 'Tặng điểm / voucher tay' && o?.nhom === 'Khách & thẻ'
      && await so("SELECT COUNT(*) AS n FROM pos_permissions WHERE permission = 'tang_tay' AND allowed = 1") === 0, moTa(p) + ' ' + JSON.stringify(o));
  });
  await chay('N2b', async () => {
    const r = await tang('chu', { phone: A.sdt, kieu: 'diem', so_diem: 50 }, 'pin');
    yA.diem = r.j.yeu_cau?.id;
    const y = await yc(yA.diem);
    const d = await db.queryOne('SELECT * FROM pos_point_transactions WHERE id = ?', [y?.d?.point_tx_id ?? -1]).catch(() => null);
    k('N2b chủ quán + PIN tặng A 50 điểm → 200, yêu cầu "duyet" (người làm = chủ quán, lý do) · sổ +50 loại quan_tang, không gắn đơn, "Quán tặng", người ghi = chủ quán',
      la(r, 200) && r.j.yeu_cau?.trang_thai === 'duyet' && y?.loai === 'tang_tay' && y.trang_thai === 'duyet' && y.nguoi_xin === ten.chu && y.nguoi_xu_ly === ten.chu
      && y.ly_do === LY_DO && y.khach_sdt === A.sdt && d?.customer_phone === A.sdt && Number(d.points) === 50 && d.type === 'quan_tang' && d.order_id == null
      && d.reason === 'Quán tặng' && d.created_by === ten.chu && await soDong(A.sdt) === 1, moTa(r) + ' ' + JSON.stringify(d));
    k('N3j giờ: dòng sổ created_at = xu_ly_luc của yêu cầu, dạng YYYY-MM-DDTHH:mm:ss (getNow, không hậu tố)', !!d && d.created_at === y.xu_ly_luc
      && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(d.created_at), `${d?.created_at} / ${y?.xu_ly_luc}`);
  });
  await chay('N2d', async () => {
    await quyen('manager', 'tang_tay', 1);
    const r = await tang('ql1', { phone: B.sdt, kieu: 'diem', so_diem: 30 }, 'mat_khau');
    yA.ql = r.j.yeu_cau?.id;
    const y = await yc(yA.ql);
    k('N2d quản lý CÓ quyền + mật khẩu đăng nhập tặng B 30 → 200 ghi thẳng ("duyet", người làm ql1), sổ B +30 người ghi ql1',
      la(r, 200) && y?.trang_thai === 'duyet' && y.nguoi_xin === ten.ql1 && await diem(B.sdt) === 30
      && (await db.queryOne('SELECT created_by FROM pos_point_transactions WHERE customer_phone = ?', [B.sdt]).catch(() => null))?.created_by === ten.ql1, moTa(r));
    // "để biết" (mặc định bật — tinh.js): quản lý làm thẳng thì chủ quán nhận ℹ ở tom-tat; quản lý không nhận ℹ của chính mình
    const tChu = (await goi('GET', '/pos/viec/tom-tat', undefined, the.chu)).j, tQl = (await goi('GET', '/pos/viec/tom-tat', undefined, the.ql1)).j;
    k('N2d2 quản lý làm thẳng → tom-tat chủ quán có dòng "để biết" tang_tay của yêu cầu đó (người xử lý ql1); tom-tat quản lý không có',
      (tChu.de_biet || []).some((d) => d.loai === 'tang_tay' && d.id === yA.ql && d.nguoi_xu_ly === ten.ql1) && !(tQl.de_biet || []).some((d) => d.loai === 'tang_tay'),
      JSON.stringify(tChu.de_biet || null).slice(0, 160));
  });
  await chay('N2b2', async () => {
    const r = await tang('chu', { phone: A.sdt, kieu: 'voucher', mau_id: mauBat }, 'pin');
    yA.vc = r.j.yeu_cau?.id;
    const y = await yc(yA.vc);
    const g = await db.queryOne('SELECT * FROM pos_voucher_grants WHERE id = ?', [y?.d?.grant_id ?? -1]).catch(() => null);
    k('N2b2 chủ quán tặng A 1 voucher mẫu đang bật → 200; MỘT grant nguồn quan_tang của A, mau_id + nguon_id = yêu cầu, còn dùng',
      la(r, 200) && g?.customer_phone === A.sdt && g.nguon === 'quan_tang' && Number(g.mau_id) === mauBat && Number(g.nguon_id) === yA.vc && g.status === 'available'
      && await soGrant(A.sdt) === 1 && y?.d?.ten_mau === 'Giảm 15k', moTa(r) + ' ' + JSON.stringify(g));
  });
  await chay('N4a', async () => {
    const q = await quanTang();
    k('N4a Đối soát hôm nay "Quán tặng" ngay sau 3 lần đầu = { so_lan 3, diem 80 (50 + 30), so_voucher 1 }, danh sách 3 dòng người làm chu · ql1 · chu, có lý do',
      q?.so_lan === 3 && q.diem === 80 && q.so_voucher === 1 && q.ds?.length === 3 && q.ds.map((x) => x.nguoi_lam).join() === [ten.chu, ten.ql1, ten.chu].join()
      && q.ds.every((x) => x.ly_do === LY_DO && x.khach && x.luc), JSON.stringify(q));
  });

  await chay('N2e', async () => {
    await quyen('manager', 'tang_tay', 0);
    const truoc = await soTang();
    const r1 = await tang('ql1', { phone: B.sdt, kieu: 'diem', so_diem: 5 }, 'mat_khau');
    const r2 = await goi('POST', '/pos/viec/yeu-cau', { loai: 'tang_tay', phone: B.sdt, kieu: 'diem', so_diem: 5, ly_do: LY_DO, pin_duyet: '000000', ma_gui: maGui() }, the.ql1);
    const r3 = await goi('POST', '/pos/viec/yeu-cau', { loai: 'tang_tay', phone: B.sdt, kieu: 'diem', so_diem: 5, ly_do: LY_DO, pin: PIN, ma_gui: maGui() }, the.ql2);
    k('N2e quản lý KHÔNG quyền gọi thẳng (mật khẩu đúng / sai) → 403 PERMISSION_DENIED TRƯỚC mật khẩu · gửi PIN chủ quán → 403 KHONG_CO_QUYEN · không ghi',
      la(r1, 403, 'PERMISSION_DENIED') && la(r2, 403, 'PERMISSION_DENIED') && la(r3, 403, 'KHONG_CO_QUYEN') && await soTang() === truoc && await diem(B.sdt) === 30,
      `${moTa(r1)} | ${moTa(r2)} | ${moTa(r3)}`);
  });
  await chay('N2f', async () => {
    await quyen('staff', 'tang_tay', 1);
    const C = await khach();
    const r = await tang('nv', { phone: C.sdt, kieu: 'diem', so_diem: 5 }, 'mat_khau');
    const x = await tang('nv', { phone: C.sdt, kieu: 'diem', so_diem: 5 });
    k('N2f nhân viên ĐƯỢC tick quyền gọi thẳng → 403 KHONG_CO_QUYEN (chỉ quản lý — Q2), không ghi · nhân viên xin → 200 "cho"',
      la(r, 403, 'KHONG_CO_QUYEN') && await soDong(C.sdt) === 0 && la(x, 200) && x.j.yeu_cau?.trang_thai === 'cho', `${moTa(r)} | ${moTa(x)}`);
    k('N2g tom-tat cach_lam.tang_tay: chủ quán "pin" · nhân viên (được tick) "xin" · quản lý (quyền tắt) "xin"', await tomTat('chu') === 'pin' && await tomTat('nv') === 'xin'
      && await tomTat('ql1') === 'xin', `${await tomTat('chu')} ${await tomTat('nv')} ${await tomTat('ql1')}`);
    await quyen('staff', 'tang_tay', 0);
    await tuChoi(x.j.yeu_cau?.id);
  });
  await chay('N2h-N2i-N4a2', async () => {
    const x = await tang('ql2', { phone: A.sdt, kieu: 'diem', so_diem: 7 });
    k('N2g quản lý KHÔNG quyền xin → 200 "cho", chưa ghi sổ', la(x, 200) && x.j.yeu_cau?.trang_thai === 'cho' && await diem(A.sdt) === 50, moTa(x));
    await quyen('manager', 'tang_tay', 1);
    k('N2g quản lý được bật quyền → cach_lam "mat_khau" (MỘT vị từ với cổng)', await tomTat('ql1') === 'mat_khau', String(await tomTat('ql1')));
    const q1 = await duyet(x.j.yeu_cau?.id, 'ql1');
    const cd = await goi('PUT', '/pos/viec/cai-dat', { pin: PIN, cai_dat: { tang_tay: { ai_duyet: 'ql' } } }, the.chu);
    k('N2h quản lý (kể cả có quyền tặng) bấm Duyệt → 403 CAN_CHU_QUAN · Cài đặt việc đặt tang_tay "ql" → 400 (khoá chỉ chủ quán)',
      la(q1, 403, 'CAN_CHU_QUAN') && la(cd, 400) && (await yc(x.j.yeu_cau?.id))?.trang_thai === 'cho', `${moTa(q1)} | ${moTa(cd)}`);
    await quyen('manager', 'tang_tay', 0);
    const d = await duyet(x.j.yeu_cau?.id);
    const y = await yc(x.j.yeu_cau?.id);
    k('N2i chủ quán duyệt → 200; yêu cầu "duyet" người xin ql2, người duyệt chủ quán; sổ A ĐÚNG một dòng +7 (A: 50 + 7 = 57), người ghi chủ quán',
      la(d, 200) && y?.trang_thai === 'duyet' && y.nguoi_xin === ten.ql2 && y.nguoi_xu_ly === ten.chu && await diem(A.sdt) === 57
      && await so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ? AND points = 7 AND type = 'quan_tang' AND created_by = ?", [A.sdt, ten.chu]) === 1, moTa(d));
    const q = await quanTang();
    const moi = q?.ds?.[q.ds.length - 1];
    k('N4a2 Đối soát sau lần duyệt: so_lan 4, diem 87 (80 + 7), so_voucher 1; dòng mới người làm ql2, người duyệt chủ quán',
      q?.so_lan === 4 && q.diem === 87 && q.so_voucher === 1 && moi?.nguoi_lam === ten.ql2 && moi?.nguoi_duyet === ten.chu, JSON.stringify(q));
    const lui = (n) => new Date(Date.parse(HOM_NAY + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
    const qw = await quanTang(lui(-6), HOM_NAY), qt = await quanTang(HOM_NAY.slice(0, 8) + '01', HOM_NAY), qs = await quanTang(lui(1));
    const bang4 = (x) => x?.so_lan === 4 && x.diem === 87 && x.so_voucher === 1 && x.ds?.length === 4;
    k('N4b kỳ tuần (7 ngày tới hôm nay) và tháng (đầu tháng → hôm nay) cùng số 4 lần / 87 điểm / 1 voucher · ngày hôm sau → 0 lần, danh sách rỗng',
      bang4(qw) && bang4(qt) && qs?.so_lan === 0 && qs.diem === 0 && qs.so_voucher === 0 && qs.ds?.length === 0,
      `${JSON.stringify(qw)} / ${JSON.stringify(qt)} / ${JSON.stringify(qs)}`);
  });
  await chay('N2c', async () => {
    const truoc = await soTang();
    const r1 = await goi('POST', '/pos/viec/yeu-cau', { loai: 'tang_tay', phone: A.sdt, kieu: 'diem', so_diem: 5, ly_do: LY_DO, pin: '0000', ma_gui: maGui() }, the.chu);
    const r2 = await tang('chu', { phone: A.sdt, kieu: 'diem', so_diem: 5 });
    await quyen('manager', 'tang_tay', 1);
    const r3 = await goi('POST', '/pos/viec/yeu-cau', { loai: 'tang_tay', phone: A.sdt, kieu: 'diem', so_diem: 5, ly_do: LY_DO, pin_duyet: '000000', ma_gui: maGui() }, the.ql1);
    await quyen('manager', 'tang_tay', 0);
    k('N2c chủ quán PIN sai → 4xx · chủ quán gửi duyệt (không PIN) → 409 TU_LAM_DUOC · quản lý có quyền mật khẩu sai → 4xx · KHÔNG ghi gì',
      r1.status >= 400 && r1.status < 500 && la(r2, 409, 'TU_LAM_DUOC') && r3.status >= 400 && r3.status < 500 && r3.j.code !== 'PERMISSION_DENIED'
      && await soTang() === truoc && await diem(A.sdt) === 57, `${moTa(r1)} | ${moTa(r2)} | ${moTa(r3)}`);
  });

  // ═══════════════════════════════════════════════════════════════════ [N1] khách có tài khoản · mẫu đang bật
  muc('[N1] Khách phải có tài khoản · voucher chỉ từ mẫu đang bật');
  await chay('N1', async () => {
    const truoc = await soTang();
    const X = '0911' + String(Date.now()).slice(-6);
    const r1 = await tang('chu', { phone: X, kieu: 'diem', so_diem: 5 }, 'pin');
    // khoá ẩn danh THẬT: xoá tài khoản giữ dòng pos_customers, đổi SĐT thành XOA-<id> (K3: đủ điều kiện — dòng khách CÓ, chỉ khác là đã xoá)
    const Z = await khach();
    await XOA.xoaTaiKhoan({ id: Z.id, phone: Z.sdt });
    const khoaXoa = (await db.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [Z.id]))?.phone || '';
    const r2 = await tang('chu', { phone: khoaXoa, kieu: 'diem', so_diem: 5 }, 'pin');
    const r3 = await tang('nv', { phone: X, kieu: 'diem', so_diem: 5 });
    k('N1b SĐT không có trong khách → 404 KHACH_KHONG_TON_TAI (làm thẳng lẫn xin), không ghi', la(r1, 404, 'KHACH_KHONG_TON_TAI') && la(r3, 404, 'KHACH_KHONG_TON_TAI')
      && await soDong(X) === 0, `${moTa(r1)} | ${moTa(r3)}`);
    k('N1c khoá ẩn danh XOA-<id> của khách đã xoá tài khoản (dòng khách VẪN CÓ) → 404, không ghi', /^XOA-/.test(khoaXoa)
      && la(r2, 404, 'KHACH_KHONG_TON_TAI') && await soDong(khoaXoa) === 0, `${khoaXoa} · ${moTa(r2)}`);
    const r4 = await tang('chu', { phone: A.sdt, kieu: 'voucher', mau_id: mauTat }, 'pin');
    const r5 = await tang('chu', { phone: A.sdt, kieu: 'voucher', mau_id: 999999 }, 'pin');
    k('N1d voucher từ mẫu TẮT / mẫu không có → 400 MAU_KHONG_DUNG_DUOC, không grant mới', la(r4, 400, 'MAU_KHONG_DUNG_DUOC') && la(r5, 400, 'MAU_KHONG_DUNG_DUOC')
      && await soGrant(A.sdt) === 1 && await soTang() === truoc, `${moTa(r4)} | ${moTa(r5)}`);
  });
  await chay('N2k', async () => {
    const D = await khach();
    const x = await tang('ql2', { phone: D.sdt, kieu: 'voucher', mau_id: mauBat });
    await db.run('UPDATE pos_mau_voucher SET bat = 0 WHERE id = ?', [mauBat]);
    const d = await duyet(x.j.yeu_cau?.id);
    await db.run('UPDATE pos_mau_voucher SET bat = 1 WHERE id = ?', [mauBat]);
    k('N2k mẫu bị tắt GIỮA lúc xin và lúc duyệt → duyệt 400 MAU_KHONG_DUNG_DUOC, rollback: yêu cầu vẫn "cho", không grant, không mã',
      la(x, 200) && la(d, 400, 'MAU_KHONG_DUNG_DUOC') && (await yc(x.j.yeu_cau?.id))?.trang_thai === 'cho' && await soGrant(D.sdt) === 0, `${moTa(x)} | ${moTa(d)}`);
    await tuChoi(x.j.yeu_cau?.id);
  });

  // ═══════════════════════════════════════════════════════════════════ [N3] một giao dịch · chống trùng · trần · lý do
  muc('[N3] Lý do bắt buộc · số điểm nguyên dương · trần Cài đặt (ngay trên / ngay dưới) · chống bấm hai lần · một yêu cầu chờ · duyệt song song · rollback');
  const E = await khach();
  await chay('N3a', async () => {
    const truoc = await soTang();
    const sai = [await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 5, ly_do: undefined }, 'pin'), await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 5, ly_do: '  ab ' }, 'pin'),
      await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 5, ly_do: 'x'.repeat(101) }, 'pin'), await tang('nv', { phone: E.sdt, kieu: 'diem', so_diem: 5, ly_do: 'ab' })];
    k('N3a thiếu lý do / 2 ký tự (sau khi bỏ khoảng trắng) / 101 ký tự / nhân viên xin không lý do đủ → 400 CAN_LY_DO, không ghi gì',
      sai.every((r) => la(r, 400, 'CAN_LY_DO')) && await soTang() === truoc && await soDong(E.sdt) === 0, sai.map(moTa).join(' | '));
    const dung = [await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 1, ly_do: 'abc' }, 'pin'), await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 1, ly_do: 'y'.repeat(100) }, 'pin')];
    k('N3a lý do đúng 3 / đúng 100 ký tự → 200 (ngay trong ngưỡng)', dung.every((r) => la(r, 200)) && await diem(E.sdt) === 2, dung.map(moTa).join(' | '));
    // thân sai báo TRƯỚC PIN / mật khẩu (duLieu.kiemThan) — gõ sai PIN / mật khẩu cùng lúc vẫn nhận lỗi lý do, không tốn lượt gõ
    const quyenCu = await so("SELECT allowed AS n FROM pos_permissions WHERE role = 'manager' AND permission = 'tang_tay'");
    await quyen('manager', 'tang_tay', 1);
    const truocSai = [await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 1, ly_do: 'ab', pin: '0000', ma_gui: maGui() }, null),
      await tang('ql1', { phone: E.sdt, kieu: 'diem', so_diem: 1, ly_do: 'ab', pin_duyet: '000000', ma_gui: maGui() }, null)];
    await quyen('manager', 'tang_tay', quyenCu === 1);
    k('N3a2 lý do sai + PIN sai (chủ quán) / mật khẩu sai (quản lý có quyền) → 400 CAN_LY_DO (thân báo trước PIN / mật khẩu), không ghi',
      truocSai.every((r) => la(r, 400, 'CAN_LY_DO')) && await diem(E.sdt) === 2, truocSai.map(moTa).join(' | '));
  });
  await chay('N3b', async () => {
    const truoc = await soTang();
    const sai = [];
    for (const n of [0, -5, 2.5, '10', null]) sai.push(await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: n }, 'pin'));
    sai.push(await tang('chu', { phone: E.sdt, kieu: 'qua', so_diem: 5 }, 'pin'));
    k('N3b điểm 0 / −5 / 2,5 / "10" (chuỗi) / thiếu → 400 SO_DIEM_SAI · kiểu lạ → 400 · không ghi', sai.slice(0, 5).every((r) => la(r, 400, 'SO_DIEM_SAI')) && la(sai[5], 400)
      && await soTang() === truoc, sai.map(moTa).join(' | '));
  });
  await chay('N3c', async () => {
    const r100 = await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 100 }, 'pin');
    const r101 = await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 101 }, 'pin');
    const caiSan = (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'tang_tay_diem_toi_da'").catch(() => null))?.value;
    await db.run("DELETE FROM pos_settings WHERE key = 'tang_tay_diem_toi_da'");
    const k100 = await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 100 }, 'pin');
    const k101 = await tang('ql2', { phone: E.sdt, kieu: 'diem', so_diem: 101 });
    k('N3c trần mặc định 100 (kho mới có sẵn "100" ở Cài đặt; xoá dòng → vẫn 100): 100 → 200, 101 → 400 VUOT_TRAN (cả đường xin)',
      caiSan === '100' && la(r100, 200) && la(r101, 400, 'VUOT_TRAN') && la(k100, 200) && la(k101, 400, 'VUOT_TRAN') && await diem(E.sdt) === 202,
      `cài sẵn ${caiSan} · ${moTa(r100)} | ${moTa(r101)} | ${moTa(k100)} | ${moTa(k101)}`);
  });
  await chay('N3d', async () => {
    await quyen('manager', 'manage_settings', 1);
    const luu = (ai, v) => goi('PUT', '/pos/settings', { settings: { tang_tay_diem_toi_da: v } }, the[ai]);
    const c20 = await luu('chu', '20');
    const r20 = await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 20 }, 'pin');
    const r21 = await tang('chu', { phone: E.sdt, kieu: 'diem', so_diem: 21 }, 'pin');
    k('N3d chủ quán cài trần 20 → 200; tặng 20 → 200, 21 → 400 VUOT_TRAN', la(c20, 200) && la(r20, 200) && la(r21, 400, 'VUOT_TRAN'), `${moTa(c20)} | ${moTa(r20)} | ${moTa(r21)}`);
    const ql = await luu('ql1', '50');
    const sai = [await luu('chu', '0'), await luu('chu', '100001'), await luu('chu', 'abc'), await luu('chu', '2.5'), await luu('chu', '')];
    const bien = await luu('chu', '100000');
    k('N3d quản lý (có "Cài đặt quán") ghi trần → 403 CHI_CHU_QUAN · chủ quán ghi 0 / 100001 / abc / 2.5 / rỗng → 400 · 100000 (trần trên) → 200',
      la(ql, 403, 'CHI_CHU_QUAN') && sai.every((r) => la(r, 400, 'CAI_DAT_KHONG_HOP_LE')) && la(bien, 200)
      && (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'tang_tay_diem_toi_da'"))?.value === '100000', `${moTa(ql)} | ${sai.map(moTa).join(' | ')} | ${moTa(bien)}`);
    await luu('chu', '100');
    await quyen('manager', 'manage_settings', 0);
  });
  await chay('N3e', async () => {
    const ma = maGui();
    const than = { loai: 'tang_tay', phone: E.sdt, kieu: 'diem', so_diem: 3, ly_do: LY_DO, pin: PIN, ma_gui: ma };
    const truoc = await soDong(E.sdt), truocYc = await soTang();
    const r1 = await goi('POST', '/pos/viec/yeu-cau', than, the.chu);
    const r2 = await goi('POST', '/pos/viec/yeu-cau', than, the.chu);
    const r3 = await goi('POST', '/pos/viec/yeu-cau', { ...than, so_diem: 4 }, the.chu);
    k('N3e bấm hai lần cùng mã lượt bấm → lần 2 200 trung (cùng yêu cầu), sổ ĐÚNG +1 dòng, nhật ký +1 · cùng mã khác thân → 409 KHOA_GUI_DA_DUNG',
      la(r1, 200) && la(r2, 200) && r2.j.trung === true && r2.j.yeu_cau?.id === r1.j.yeu_cau?.id && await soDong(E.sdt) === truoc + 1 && await soTang() === truocYc + 1
      && la(r3, 409, 'KHOA_GUI_DA_DUNG'), `${moTa(r1)} | ${moTa(r2)} ${r2.j.trung} | ${moTa(r3)}`);
    const r4 = await goi('POST', '/pos/viec/yeu-cau', { ...than, ma_gui: undefined }, the.chu);
    k('N3f đường làm thẳng thiếu mã lượt bấm → 400 KHOA_GUI_SAI, không ghi', la(r4, 400, 'KHOA_GUI_SAI') && await soDong(E.sdt) === truoc + 1, moTa(r4));
  });
  await chay('N3k', async () => {
    // CHONG-TRUNG-1: quản lý tặng xong, mất mạng; chủ quán tắt ô quyền; máy gửi lại CÙNG mã → kết quả lần đầu (trung), KHÔNG 403 — tra mã trước cổng quyền
    const quyenCu = await so("SELECT allowed AS n FROM pos_permissions WHERE role = 'manager' AND permission = 'tang_tay'");
    await quyen('manager', 'tang_tay', 1);
    const than = { loai: 'tang_tay', phone: E.sdt, kieu: 'diem', so_diem: 2, ly_do: LY_DO, pin_duyet: PD.ql1, ma_gui: maGui() };
    const truoc = await soDong(E.sdt);
    const r1 = await goi('POST', '/pos/viec/yeu-cau', than, the.ql1);
    await quyen('manager', 'tang_tay', 0);
    const r2 = await goi('POST', '/pos/viec/yeu-cau', than, the.ql1);
    const r3 = await goi('POST', '/pos/viec/yeu-cau', { ...than, ma_gui: maGui() }, the.ql1);
    await quyen('manager', 'tang_tay', quyenCu === 1);
    k('N3k quản lý gửi lại CÙNG mã sau khi bị tắt quyền → 200 trung (cùng yêu cầu), sổ ĐÚNG +1 · mã MỚI → 403 PERMISSION_DENIED',
      la(r1, 200) && la(r2, 200) && r2.j.trung === true && r2.j.yeu_cau?.id === r1.j.yeu_cau?.id && la(r3, 403, 'PERMISSION_DENIED')
      && await soDong(E.sdt) === truoc + 1, `${moTa(r1)} | ${moTa(r2)} ${r2.j.trung} | ${moTa(r3)}`);
  });
  await chay('N3g-N3h', async () => {
    const G = await khach();
    const x1 = await tang('nv', { phone: G.sdt, kieu: 'diem', so_diem: 9 });
    const x2 = await tang('ql2', { phone: G.sdt, kieu: 'diem', so_diem: 9 });
    k('N3g xin hai lần cho cùng khách → MỘT yêu cầu chờ (lần 2 moi false, cùng id)', la(x1, 200) && x1.j.moi === true && la(x2, 200) && x2.j.moi === false
      && x2.j.yeu_cau?.id === x1.j.yeu_cau?.id && await so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE loai = 'tang_tay' AND khach_sdt = ? AND trang_thai = 'cho'", [G.sdt]) === 1,
    `${moTa(x1)} ${x1.j.moi} | ${moTa(x2)} ${x2.j.moi}`);
    const c = await tang('chu', { phone: G.sdt, kieu: 'diem', so_diem: 9 }, 'pin');
    k('N3g đang có yêu cầu chờ cho khách → chủ quán làm thẳng 409 DANG_CHO_DUYET (không tặng hai lần), không ghi', la(c, 409, 'DANG_CHO_DUYET') && await soDong(G.sdt) === 0, moTa(c));
    const [d1, d2] = await Promise.all([duyet(x1.j.yeu_cau?.id), duyet(x1.j.yeu_cau?.id)]);
    k('N3h hai lần duyệt song song → một 200, một 409; sổ G ĐÚNG một dòng +9', [d1, d2].filter((r) => la(r, 200)).length === 1 && [d1, d2].filter((r) => r.status === 409).length === 1
      && await soDong(G.sdt) === 1 && await diem(G.sdt) === 9, `${moTa(d1)} | ${moTa(d2)}`);
  });
  await chay('N3i', async () => {
    const H = await khach();
    const mauHong = await mau('Mẫu hạn hỏng', 1, 1e12);   // hạn ngày quá lớn → phatVoucher ném lỗi khi tính ngày hết hạn (sau khi dòng yêu cầu "duyet" đã ghi)
    const truoc = [await soTang(), await so('SELECT COUNT(*) AS n FROM pos_voucher_grants'), await so('SELECT COUNT(*) AS n FROM pos_discount_codes')];
    const r = await tang('chu', { phone: H.sdt, kieu: 'voucher', mau_id: mauHong }, 'pin');
    const sau = [await soTang(), await so('SELECT COUNT(*) AS n FROM pos_voucher_grants'), await so('SELECT COUNT(*) AS n FROM pos_discount_codes')];
    await db.run('UPDATE pos_mau_voucher SET bat = 0 WHERE id = ?', [mauHong]);
    k('N3i hàm phát voucher ném lỗi giữa chừng → 500, ROLLBACK cả nhật ký tặng, grant, mã (MỘT giao dịch, chạy thật)', r.status === 500
      && JSON.stringify(sau) === JSON.stringify(truoc), `${moTa(r)} · trước ${truoc} sau ${sau}`);
  });

  // ═══════════════════════════════════════════════════════════════════ [N5] khách thấy "Quán tặng"
  muc('[N5] App khách: lịch sử điểm có dòng "Quán tặng" (không lý do nội bộ), voucher tặng trong ví, khách A không thấy dòng của B');
  await chay('N5', async () => {
    const dA = await goi('GET', '/kh/diem', undefined, A.tk), dB = await goi('GET', '/kh/diem', undefined, B.tk);
    const idA = (await yc(yA.diem))?.d?.point_tx_id, idB = (await yc(yA.ql))?.d?.point_tx_id;
    const dong = (dA.j.history || []).find((h) => Number(h.id) === Number(idA));
    k('N5a token A: dòng tặng type quan_tang, reason "Quán tặng", +50, order_id null; cả câu trả KHÔNG chứa lý do nội bộ', la(dA, 200) && dong?.type === 'quan_tang'
      && dong.reason === 'Quán tặng' && Number(dong.points) === 50 && dong.order_id == null && !JSON.stringify(dA.j).includes(LY_DO), moTa(dA) + ' ' + JSON.stringify(dong));
    const ids = (r) => (r.j.history || []).map((h) => Number(h.id));
    k('N5b A (200) thấy dòng tặng của A, KHÔNG thấy dòng của B · B (200) thấy dòng của B, KHÔNG thấy của A', la(dA, 200) && la(dB, 200) && !!idA && !!idB
      && ids(dA).includes(Number(idA)) && !ids(dA).includes(Number(idB)) && ids(dB).includes(Number(idB)) && !ids(dB).includes(Number(idA)), `${moTa(dA)} | ${moTa(dB)}`);
    const v = await goi('GET', '/kh/voucher', undefined, A.tk);
    const g = (v.j.data || []).find((x) => x.nguon === 'quan_tang');
    k('N5c /kh/voucher của A: voucher tặng nguồn quan_tang, còn dùng (available), có câu mô tả của mẫu', la(v, 200) && g?.status === 'available' && !!g.mo_ta, moTa(v) + ' ' + JSON.stringify(g));
    const hd = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
    k('N5d HOP_DONG_API_KH.md: PHIEN_BAN 75 (v63 của TANG-TAY-1 + v64 DIEM-HESO-2 + v65 DIEM-HESO-3 + v66 LOI-NHO-1 + v67 SUA-TIEN-1 + v68 KHOA-KH-1 + v69 CT-1b + v70 KH-THEM-TT-1 + v71 FACEID-1 + v72 TIEN-THUA-2 + v73 OTP-QUAY-2 + v74 COMBO-1c + v75 KH-THEM-TT-2 ghép sau), có giá trị mới quan_tang (lịch sử điểm + nguồn voucher)', /^PHIEN_BAN: 75$/m.test(hd) && (hd.match(/quan_tang/g) || []).length >= 2);
  });

  // ═══════════════════════════════════════════════════════════════════ [N6] hạn · không gắn đơn · bất biến · xoá tài khoản
  muc('[N6] Hạn điểm theo luật hiện có · huỷ / hoàn đơn không đụng điểm tặng · I8 · khách xoá tài khoản');
  await chay('N6a', async () => {
    const F = await khach();
    await datCaiDat('loyalty_expiry_mode', 'quarter');
    const r1 = await tang('chu', { phone: F.sdt, kieu: 'diem', so_diem: 4 }, 'pin');
    await datCaiDat('loyalty_expiry_mode', 'none');
    const r2 = await tang('chu', { phone: F.sdt, kieu: 'diem', so_diem: 6 }, 'pin');
    const n = getNow(), quy = ['01', '04', '07', '10'][Math.floor((Number(n.slice(5, 7)) - 1) / 3)];
    const ky = `${Number(n.slice(0, 4)) + 1}-${quy}-01T00:00:00`;
    const h = await db.query('SELECT points, expires_at FROM pos_point_transactions WHERE customer_phone = ? ORDER BY id', [F.sdt]);
    k(`N6a hạn "theo quý" → ${ky} (đầu quý này năm sau) · "không hết hạn" → NULL`, la(r1, 200) && la(r2, 200) && h.length === 2 && h[0].expires_at === ky && h[1].expires_at == null,
      JSON.stringify(h));
  });
  /** Khách mua 10.000đ (+10 điểm), [đổi hết 10 điểm], được tặng 50, rồi huỷ / hoàn đơn → số dư. */
  const canh = async ({ doiHet, cach }) => {
    const K = await khach();
    const o = await ban(K.sdt);
    const cong = await diem(K.sdt);
    if (doiHet) await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'redeem', -10, 'Đổi quà', 'thu', ?)", [K.sdt, getNow()]);
    const t = await tang('chu', { phone: K.sdt, kieu: 'diem', so_diem: 50 }, 'pin');
    const dongTang = await db.queryOne("SELECT * FROM pos_point_transactions WHERE customer_phone = ? AND type = 'quan_tang'", [K.sdt]).catch(() => null);
    const x = cach === 'huy' ? await goi('PUT', `/pos/orders/${o.id}/cancel`, { ly_do_ma: 'pha_nham' }, the.chu)
      : await goi('POST', '/pos/hoan', { order_id: o.id, so_tien: 10000, cach: 'vao_vi', ly_do: 'Khách trả lại', ma_gui: maGui(), pin: PIN }, the.chu);
    const sau = await db.queryOne('SELECT * FROM pos_point_transactions WHERE id = ?', [dongTang?.id ?? -1]).catch(() => null);
    return { cong, t, x, conNguyen: !!dongTang && JSON.stringify(sau) === JSON.stringify(dongTang) && dongTang.order_id == null, du: await diem(K.sdt) };
  };
  await chay('N6b-N6c-N6f', async () => {
    const b = await canh({ cach: 'huy' });
    k('N6b khách có đơn +10, được tặng 50, HUỶ đơn → số dư 50 (chỉ −10 của đơn), dòng tặng nguyên vẹn', b.cong === 10 && la(b.t, 200) && la(b.x, 200) && b.conNguyen && b.du === 50,
      `${b.cong} · ${moTa(b.t)} · ${moTa(b.x)} · ${b.conNguyen} · ${b.du}`);
    const c = await canh({ cach: 'hoan' });
    k('N6c HOÀN đơn vào tài khoản (chủ quán + PIN) sau khi tặng → số dư 50, dòng tặng nguyên vẹn', c.cong === 10 && la(c.t, 200) && la(c.x, 200) && c.conNguyen && c.du === 50,
      `${c.cong} · ${moTa(c.t)} · ${moTa(c.x)} · ${c.conNguyen} · ${c.du}`);
    const f = await canh({ doiHet: true, cach: 'hoan' }), f2 = await canh({ doiHet: true, cach: 'huy' });
    k('N6f (luật hoàn hiện có — Q5) đổi hết 10 điểm của đơn, được tặng 50, hoàn / huỷ đơn → số dư 40 (10 − 10 + 50 − 10); dòng tặng KHÔNG bị ghi ngược',
      la(f.x, 200) && f.conNguyen && f.du === 40 && la(f2.x, 200) && f2.conNguyen && f2.du === 40, `${moTa(f.x)} ${f.du} · ${moTa(f2.x)} ${f2.du}`);
  });
  await chay('N6d-N6e', async () => {
    const I8 = () => batBien.BAT_BIEN.I8((sql, a = []) => db.query(sql, a));
    const sach = await I8();
    k('N6d I8 trên kho sau mọi ca: không dòng lệch nào về loại dòng điểm (quan_tang / adjust)', !sach.some((x) => /quan_tang|adjust|loại dòng điểm lạ/.test(x)), JSON.stringify(sach));
    const o = await db.queryOne('SELECT id FROM pos_orders ORDER BY id LIMIT 1');
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_by, created_at) VALUES ('0900000001', 'adjust', -3, ?, 'Trừ điểm do huỷ đơn', 'thu', ?)",
      [o.id, getNow()]);
    k('N6e dữ liệu cũ: dòng adjust GẮN đơn đọc như cũ — I8 không coi là lạ', !(await I8()).some((x) => /loại dòng điểm lạ "adjust"/.test(x)));
    const xau = [];
    for (const [diemXau, don] of [[5, o.id], [-5, null], [0, null]]) {
      xau.push(Number((await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_by, created_at) VALUES ('0900000002', 'quan_tang', ?, ?, 'Quán tặng', 'thu', ?)",
        [diemXau, don, getNow()])).lastInsertRowid));
      const bao = await I8();
      k(`N6d I8 ĐỎ với dòng quan_tang ${diemXau > 0 ? 'GẮN đơn' : `điểm ${diemXau}`} (khoá không nới quá)`, bao.some((x) => /loại dòng điểm lạ "quan_tang": 1 dòng/.test(x)), JSON.stringify(bao));
      await db.run('DELETE FROM pos_point_transactions WHERE id = ?', [xau[xau.length - 1]]);
    }
  });
  await chay('N6g', async () => {
    const J = await khach();
    const x = await tang('ql2', { phone: J.sdt, kieu: 'diem', so_diem: 8 });
    const xoa = await XOA.xoaTaiKhoan({ id: J.id, phone: J.sdt }).catch((e) => ({ loi: e.message }));
    const y = await yc(x.j.yeu_cau?.id);
    const d = await duyet(x.j.yeu_cau?.id);
    k('N6g khách xoá tài khoản khi có yêu cầu tặng chờ → yêu cầu "tu_choi"; chủ quán duyệt sau đó → 409 DA_XU_LY, không ghi điểm cho ai',
      la(x, 200) && !xoa?.loi && y?.trang_thai === 'tu_choi' && la(d, 409, 'DA_XU_LY') && await so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE type = 'quan_tang' AND points = 8") === 0,
      `${moTa(x)} · ${JSON.stringify(xoa).slice(0, 80)} · ${y?.trang_thai} · ${moTa(d)}`);
  });

  // ═══════════════════════════════════════════════════════════════════ [K5] luồng hợp lệ phải KHÔNG bị chặn
  muc('[K5] Chỉnh ví / Kim Cương / huỷ gift như cũ · quyền mới bật qua "Ai được làm gì" · yêu cầu loại khác không chặn tặng');
  await chay('K5', async () => {
    const L = await khach();
    await goi('POST', '/pos/wallets/topup', { phone: L.sdt, amount: 20000, payment_method: 'cash' }, the.chu);
    await goi('PUT', '/pos/viec/cai-dat', { pin: PIN, cai_dat: { chinh_vi: { ai_duyet: 'ql' } } }, the.chu);
    const v = await goi('POST', '/pos/viec/yeu-cau', { loai: 'chinh_vi', phone: L.sdt, amount: 1000, reason: 'bù tiền thừa', customer_name: 'K', pin_duyet: PD.ql1, ma_gui: maGui() }, the.ql1);
    const p = await goi('POST', '/pos/viec/yeu-cau', { loai: 'chinh_vi', phone: L.sdt, amount: 1000, reason: 'bù tiền thừa', customer_name: 'K', pin: PIN, ma_gui: maGui() }, the.chu);
    k('K5a chinh_vi cài "ql": quản lý làm thẳng bằng mật khẩu vẫn 200 · chủ quán gửi pin cho chinh_vi ở cửa xin → 409 TU_LAM_DUOC như cũ (không mở đường song song)',
      la(v, 200) && la(p, 409, 'TU_LAM_DUOC'), `${moTa(v)} | ${moTa(p)}`);
    await goi('PUT', '/pos/viec/cai-dat', { pin: PIN, cai_dat: { chinh_vi: { ai_duyet: 'chu' } } }, the.chu);
    await quyen('manager', 'tang_tay', 1);
    const cl = (await goi('GET', '/pos/viec/tom-tat', undefined, the.ql1)).j.cach_lam || {};
    k('K5c quyền tặng BẬT cho quản lý không đổi cach_lam của loại cũ (chinh_vi / kim_cuong / huy_gift "Chỉ chủ quán" → xin)', cl.chinh_vi === 'xin' && cl.kim_cuong === 'xin'
      && cl.huy_gift === 'xin' && cl.tang_tay === 'mat_khau', JSON.stringify(cl));
    await quyen('manager', 'tang_tay', 0);
    const xv = await goi('POST', '/pos/viec/yeu-cau', { loai: 'chinh_vi', phone: L.sdt, amount: 500, reason: 'bù tiền thừa', customer_name: 'K' }, the.nv);
    const t = await tang('chu', { phone: L.sdt, kieu: 'diem', so_diem: 2 }, 'pin');
    k('K5d khách đang có yêu cầu CHỈNH VÍ chờ → tặng vẫn 200 (khoá một-yêu-cầu-chờ chỉ theo loại tang_tay)', la(xv, 200) && xv.j.yeu_cau?.trang_thai === 'cho' && la(t, 200),
      `${moTa(xv)} | ${moTa(t)}`);
    const pq = await goi('PUT', '/pos/users/permissions/manager', { permissions: { tang_tay: true } }, the.chu);
    k('K5e chủ quán bật ô tang_tay cho Quản lý ở "Ai được làm gì" → quản lý thành "mat_khau", làm thẳng 200', la(pq, 200) && await tomTat('ql1') === 'mat_khau'
      && la(await tang('ql1', { phone: L.sdt, kieu: 'diem', so_diem: 1 }, 'mat_khau'), 200), moTa(pq));
  });

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  sv.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e.stack); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
