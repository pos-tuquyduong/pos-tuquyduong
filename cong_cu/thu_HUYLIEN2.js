#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HUY-LIEN-2 (đợt B) — hộp Huỷ đơn biết trước CÁCH huỷ đơn giao (một hàm cachHuyDon cho màn + cổng huỷ) và chủ quán
 *  "Huỷ — đã hoàn tiền ngoài máy" (tiền mặt từ két / chuyển khoản từ tài khoản quán, PIN chủ quán) vào sổ pos_hoan_tien_mat + Đối soát.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có cachHuyDon / cach_huy / hoan_ngoai_may / cột cach). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_HUYLIEN2.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao (viec/HUY-LIEN-2/dot_bien.py) — phần màn đọc <may-chu>/../client/src.
 *  Khuôn thu_HUY1.js (database.js + libsql thật trên kho TẠM, SX giả) + thu_BANTHU1.js (HopHuyDon.jsx THẬT dựng bằng esbuild, hook tối giản).
 *  Thẻ giao dựng THẲNG bằng câu INSERT pos_giao_chuyen (không gọi Ahamove — cổng huỷ chỉ đọc trang_thai). Số mong đợi viết TAY theo giá cài sẵn
 *  (25.000 / 20.000 / 50.000) — không chép công thức của code (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_huylien2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_huylien2_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const doc = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const PIN = '4826';

// ── Hộp Huỷ đơn THẬT, dựng bằng esbuild, chạy với bộ hook tối giản (khuôn thu_BANTHU1.js) ──
async function dungHop(tep = path.join(CLIENT, 'components', 'HopHuyDon.jsx'), them = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useCallback: (fn) => fn,
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; H.fx.push(fn); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; } });
  const T = globalThis.__HL = { R, goi: [], bao: [], loiHuy: [], loiChuyen: [], chiTiet: null, kqHuy: { success: true, hoan: { tai_khoan: 0, tien_mat: 0 } } };
  const vo = { react: 'module.exports = globalThis.__HL.R;', 'react/jsx-runtime': 'module.exports = globalThis.__HL.R;',
    'utils/api': `const T = globalThis.__HL;
      export const ordersApi = {
        lyDoHuy: async () => ({ data: [{ ma: 'pha_nham', nhan: 'Pha nhầm món' }, { ma: 'khach_doi_y', nhan: 'Khách đổi ý' }, { ma: 'khac', nhan: 'Khác' }] }),
        cancel: async (id, than) => { T.goi.push(['huy', id, than]); const e = T.loiHuy.shift(); if (e) throw e; return T.kqHuy; },
        get: async (id) => { T.goi.push(['chi_tiet', id]); return T.chiTiet; },
      };
      export const giaoHangApi = { huyChuyen: async (id, lyDo) => { T.goi.push(['chuyen', id, lyDo]); const e = T.loiChuyen.shift(); if (e) throw e; return { ok: true }; } };
      export const viecApi = { xinHuy: async (than) => { T.goi.push(['xin', than]); const e = (T.loiXin || []).shift(); if (e) throw e; return T.kqXin || { yeu_cau: { id: 41, con_phut: 30 }, moi: true }; },
        // QUYEN-THEM-2: hộp tải danh sách người duyệt (chủ quán đầu) — đếm riêng, không lẫn vào T.goi
        nguoiDuyet: async (loai) => { (T.ndGoi = T.ndGoi || []).push(loai); return T.dsDuyet || { data: [{ username: 'chu', ten: 'Chủ', role: 'owner' }, { username: 'ql1', ten: 'Quản lý 1', role: 'manager' }] }; } };`,
    'thongBaoKho.js': `const T = globalThis.__HL; export const baoXong = (m) => T.bao.push(['xong', m]); export const baoLoi = (a, b) => T.bao.push(['loi', a + ' ' + (b || '')]);
      export const baoLoiTu = (a, e) => T.bao.push(['loi', a + ' ' + (e && e.message)]); export const lyDoLoi = (e) => (e && e.message) || '';`,
    'ngayVN': 'export const ngayVN = () => "2026-12-08";',
    'HoiPin': 'export default function HoiPin() { return null; }',
    ...them,
  };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || p.endsWith('/' + kk) || p.endsWith('/' + kk + '.js') || p.endsWith('/' + kk + '.jsx'));
  const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chu(x.props.children) : '');
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  const doi = () => new Promise((r) => setImmediate(r));
  const lam = async (props, comp = null) => {
    const khe = [];
    const ve = () => { H.s = khe; H.i = 0; H.fx = []; const c = (comp || mo.exports.default)(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); await doi(); await doi();
    const xem = () => { const c = ve(); return { cay: c, chu: chu(c), nut: duyet(c, (e) => e.type === 'button'), o: duyet(c, (e) => e.type === 'input'),
      pin: duyet(c, (e) => typeof e.type === 'function' && /^HoiPin/.test(e.type.name) && !e.props.matKhau)[0] || null,
      // QUYEN-THEM-1: ô PIN duyệt của quản lý = HoiPin chế độ matKhau ĐANG MỞ (bản trước: hộp HoiMatKhau riêng)
      mk: duyet(c, (e) => typeof e.type === 'function' && (/^HoiMatKhau/.test(e.type.name) || (/^HoiPin/.test(e.type.name) && e.props.matKhau && e.props.mo)))[0] || null }; };
    const bam = async (re) => { const n = xem().nut.find((e) => re.test(chu(e.props.children))); if (!n || n.props.disabled) return false; await n.props.onClick(); await doi(); await doi(); return true; };
    const go = async (v) => { const o = xem().o[0]; if (!o) return false; o.props.onChange({ target: { value: v } }); await doi(); return true; };
    return { xem, bam, go };
  };
  return { T, mo: mo.exports, lam, duyet };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'damages']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));   // B6: mục Việc (xin / duyệt huỷ)
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const gh = require(path.join(MAY_CHU, 'utils', 'giaoHang.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const donThu = require(path.join(MAY_CHU, 'utils', 'donThu.js'));
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const tk = {}, nguoi = {};
  nguoi.owner = (await mot("SELECT id, username, role FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1"));
  tk.owner = jwt.sign({ userId: nguoi.owner.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  for (const v of ['manager', 'staff']) {
    const id = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['hl2_' + v, 'hl2_' + v, v])).lastInsertRowid);
    tk[v] = jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    nguoi[v] = { id, username: 'hl2_' + v, role: v };
  }
  await db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)`, [await bcrypt.hash(PIN, 4), getNow()]);
  const goi = async (method, url, body, the = tk.owner) => {
    if (method === 'POST' && url === '/orders' && laDonCu(body)) return donCu(MAY_CHU, body).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + the } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  for (const [key, v] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['thanh_toan_payos_bat_buoc', '0']]) {
    await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]);
  }
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
  const GIA = [25000, 20000, 50000];
  for (const [i, g] of GIA.entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp[i].id]);
  const mon = (i, sl = 1) => ({ product_id: sp[i].id, sx_product_type: sp[i].sx_product_type, sx_product_id: sp[i].sx_product_id, quantity: sl });
  let soSdt = 0;
  const sdtMoi = () => '0938' + String(600000 + (++soSdt));
  /** Đơn 75.000 (50.000 + 25.000). tra: 'tien_mat' | 'tron' (50.000 tiền mặt + 25.000 CK — quầy nay chặn trả kết hợp (TRA_KET_HOP) nên đơn
   *  'tron' là DỮ LIỆU CŨ: tạo tiền mặt rồi đổi hai cột tiền). */
  const ban = async (sdt, tra = 'tien_mat') => {
    const body = { customer_name: 'Khách HL2', ...(sdt ? { customer_phone: sdt } : {}), items: [mon(2), mon(0)], payment_method: 'cash', cash_amount: 75000 };
    const r = await goi('POST', '/orders', body);
    if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
    if (tra === 'tron') await db.run('UPDATE pos_orders SET cash_amount = 50000, transfer_amount = 25000 WHERE id = ?', [r.order.id]);
    return r.order;
  };
  let soThe = 0;
  /** Thẻ giao của đơn ở đúng trạng thái (cổng huỷ chỉ đọc trang_thai; chuyến còn ở Ahamove có mã chuyến). */
  const theGiao = (orderId, trangThai) => db.run(`INSERT INTO pos_giao_chuyen (order_id, ma_bao_phi, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, phi_khach, tao_luc, ma_ahamove)
    VALUES (?, ?, 'Người nhận', '0912000111', 'Số 1 Ngõ Gần', 'BIKE', ?, 0, ?, ?)`, [orderId, 'BPHL2' + (++soThe), trangThai, getNow(),
    ['tim_xe', 'doi_tai_xe', 'dang_giao', 'xong', 'giao_loi', 'da_dong'].includes(trangThai) ? 'AHAHL2' + soThe : null]);
  const donGiao = async (trangThai, sdt = null, tra = 'tien_mat') => { const o = await ban(sdt, tra); await theGiao(o.id, trangThai); return o; };
  const huy = (id, body, the = tk.manager) => goi('PUT', `/orders/${id}/cancel`, body, the);
  const don = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const so_ = (id) => db.query('SELECT * FROM pos_hoan_tien_mat WHERE order_id = ?', [id]).catch(() => []);
  const khoHuy = (id) => so("SELECT COUNT(*) FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang' AND trang_thai = 'huy'", [id]);
  const sai = () => so('SELECT sai FROM pos_pin_chu_quan WHERE id = 1');
  const homNay = getNow().slice(0, 10);
  const LY = { ly_do_ma: 'khach_doi_y' };

  // ═══ A · một hàm cachHuyDon ═══
  muc('[A] cachHuyDon — mỗi trạng thái chuyến × có / không tài khoản × vai trò → đúng cách huỷ (B1)');
  const cachHuyDon = typeof gh.cachHuyDon === 'function' ? gh.cachHuyDon : null;
  k('A0 giaoHang.js xuất hàm cachHuyDon(order, chuyen, user)', !!cachHuyDon, typeof gh.cachHuyDon);
  {
    const coTK = { id: 1, customer_phone: '0938000001', cash_amount: 75000, transfer_amount: 0 };
    const khongTK = { id: 2, customer_phone: null, cash_amount: 50000, transfer_amount: 25000 };
    const khongTK0 = { id: 3, customer_phone: null, cash_amount: 0, transfer_amount: 0 };
    const QL = { role: 'manager' }, CQ = { role: 'owner' }, NV = { role: 'staff' };
    // [trạng thái, đơn, người, cách, chọn đồ, được] — viết TAY theo phiếu B1
    const BANG = [
      ['moi', coTK, QL, 'huy', false, true], ['dang_pha', coTK, QL, 'chon_do_da_pha', true, true], ['chuyen_huy', coTK, QL, 'chon_do_da_pha', true, true],
      ['dang_goi', coTK, QL, 'huy_chuyen_truoc', true, true], ['tim_xe', coTK, QL, 'huy_chuyen_truoc', true, true], ['doi_tai_xe', coTK, QL, 'huy_chuyen_truoc', true, true],
      ['dang_giao', coTK, QL, 'xu_ly_su_co', false, true], ['xong', coTK, QL, 'xu_ly_su_co', false, true], ['giao_loi', coTK, QL, 'xu_ly_su_co', false, true],
      ['da_dong', coTK, QL, 'xu_ly_su_co', false, true],
      ['dang_pha', khongTK, QL, 'hoan_ngoai_may', true, false], ['dang_pha', khongTK, CQ, 'hoan_ngoai_may', true, true], ['moi', khongTK, CQ, 'hoan_ngoai_may', false, true],
      ['moi', khongTK, NV, 'hoan_ngoai_may', false, false], ['tim_xe', khongTK, CQ, 'huy_chuyen_truoc', true, true], ['xong', khongTK, CQ, 'xu_ly_su_co', false, true],
      ['dang_pha', khongTK0, QL, 'chon_do_da_pha', true, true], ['moi', khongTK0, QL, 'huy', false, true], ['moi', coTK, NV, 'huy', false, false],
    ];
    for (const [tt, o, u, cach, chonDo, duoc] of BANG) {
      const r = cachHuyDon ? cachHuyDon(o, { trang_thai: tt }, u) : null;
      k(`A1 ${tt} · ${o === coTK ? 'có TK' : o === khongTK ? 'không TK đã trả' : 'không TK 0đ'} · ${u.role} → ${cach}, chọn đồ ${chonDo}, được ${duoc}`,
        r?.cach === cach && r?.chon_do === chonDo && r?.duoc === duoc, J(r));
    }
    k('A1z đơn KHÔNG giao (không thẻ) → null', cachHuyDon ? cachHuyDon(coTK, null, QL) === null : false);
  }
  // A12 · danh sách + chi tiết mang giao.cach_huy
  {
    const o = await donGiao('dang_giao', sdtMoi());
    const thuong = await ban(sdtMoi());
    const ds = await goi('GET', `/orders?date=${homNay}&limit=200`, null, tk.manager);
    const dong = (ds.data || ds.orders || []).find((x) => x.id === o.id);
    const dongThuong = (ds.data || ds.orders || []).find((x) => x.id === thuong.id);
    const ct = await goi('GET', `/orders/${o.id}`, null, tk.manager);
    k('A12 GET /orders (danh sách): đơn giao có giao.cach_huy = xu_ly_su_co; đơn không giao giao = null (K5)', dong?.giao?.cach_huy?.cach === 'xu_ly_su_co'
      && dongThuong && dongThuong.giao === null, `${moTa(ds)} ${J(dong?.giao?.cach_huy)} thường ${J(dongThuong?.giao)}`);
    k('A12b GET /orders/:id (chi tiết): có giao.cach_huy MỚI theo vai trò người xem', ct.status === 200 && ct.giao?.cach_huy?.cach === 'xu_ly_su_co'
      && ct.giao?.cach_huy?.duoc === true && Array.isArray(ct.items), `${moTa(ct)} ${J(ct.giao)}`);
    const kl = await donGiao('dang_pha');
    const ctQL = await goi('GET', `/orders/${kl.id}`, null, tk.manager);
    const ctCQ = await goi('GET', `/orders/${kl.id}`, null, tk.owner);
    k('A12c chi tiết đơn giao không tài khoản: quản lý được = false, chủ quán được = true (cùng đơn, theo vai trò)', ctQL.giao?.cach_huy?.cach === 'hoan_ngoai_may'
      && ctQL.giao.cach_huy.duoc === false && ctCQ.giao?.cach_huy?.duoc === true, `${J(ctQL.giao?.cach_huy)} ${J(ctCQ.giao?.cach_huy)}`);
  }
  // A13 · huỷ thật ở mỗi trạng thái → mã chặn khớp cách của danh sách (không lệch) + thân lỗi có cach_huy
  {
    const CA = [['dang_goi', 409, 'HUY_CHUYEN_TRUOC', 'huy_chuyen_truoc'], ['tim_xe', 409, 'HUY_CHUYEN_TRUOC', 'huy_chuyen_truoc'],
      ['doi_tai_xe', 409, 'HUY_CHUYEN_TRUOC', 'huy_chuyen_truoc'], ['dang_giao', 409, 'DANG_GIAO_KHONG_HUY', 'xu_ly_su_co'], ['xong', 409, 'DANG_GIAO_KHONG_HUY', 'xu_ly_su_co'],
      ['giao_loi', 409, 'DANG_GIAO_KHONG_HUY', 'xu_ly_su_co'], ['da_dong', 409, 'DANG_GIAO_KHONG_HUY', 'xu_ly_su_co'], ['dang_pha', 400, 'CHON_DO_DA_PHA', 'chon_do_da_pha']];
    for (const [tt, st, code, cach] of CA) {
      const o = await donGiao(tt, sdtMoi());
      const ct = await goi('GET', `/orders/${o.id}`, null, tk.manager);
      const r = await huy(o.id, LY);
      k(`A13 ${tt}: huỷ → ${st} ${code}, thân lỗi cach_huy = ${cach} = cách của chi tiết đơn; đơn còn completed`, r.status === st && r.code === code
        && r.cach_huy?.cach === cach && ct.giao?.cach_huy?.cach === cach && (await don(o.id)).status === 'completed', `${moTa(r)} ${J(r.cach_huy)} ct ${J(ct.giao?.cach_huy)}`);
    }
    const kl = await donGiao('dang_pha');
    const r = await huy(kl.id, { ...LY, do_da_pha: 'dung_lai' }, tk.owner);
    k('A13 không tài khoản đã trả, chủ quán KHÔNG gửi hoan_ngoai_may → 409 GIAO_KHONG_TAI_KHOAN + cach_huy hoan_ngoai_may (C8 — không tự hoàn)', r.status === 409
      && r.code === 'GIAO_KHONG_TAI_KHOAN' && r.cach_huy?.cach === 'hoan_ngoai_may' && (await so_(kl.id)).length === 0, `${moTa(r)} ${J(r.cach_huy)}`);
  }
  // A14 · kiemHuyDonGiao gọi CHÍNH cachHuyDon, không chép điều kiện
  {
    const nguon = doc(path.join(MAY_CHU, 'utils', 'giaoHang.js'));
    const than = (nguon.split('async function kiemHuyDonGiao')[1] || '').split('\n}\n')[0];
    const chep = ["'tim_xe'", "'dang_giao'", "'dang_pha'", "'doi_tai_xe'", 'customer_phone', 'cash_amount'].filter((s) => than.includes(s));
    k('A14 thân kiemHuyDonGiao gọi cachHuyDon( và KHÔNG chứa trạng thái / điều kiện tiền chép tay', !!than && than.includes('cachHuyDon(') && chep.length === 0,
      `gọi: ${than.includes('cachHuyDon(')} · còn chép: ${chep.join(', ')}`);
  }
  // A15 · huỷ chuyến của thẻ đã đóng: dùng chung danh sách "tài xế đã lấy hàng" + chữ "Xử lý sự cố"
  {
    const o = await donGiao('da_dong', sdtMoi());
    imLang();
    const r = await gh.huyChuyenGiao(o.id, 'Khách đổi ý', nguoi.owner).catch((e) => ({ nem: e.message }));
    noiLai();
    k('A15 huỷ chuyến thẻ da_dong → 409 DANG_GIAO_KHONG_HUY, lời nói "Xử lý sự cố"', r?.loi?.status === 409 && r.loi.body?.code === 'DANG_GIAO_KHONG_HUY'
      && String(r.loi.body?.error).includes('Xử lý sự cố'), J(r));
  }
  // A16 · cổng TRONG giao dịch (kiemHuyDonGiao) tự chặn lệnh "đã hoàn ngoài máy" — đơn có thể đổi giữa bước kiểm trước giao dịch và giao dịch
  {
    const txGia = { queryOne: (sql, a) => db.queryOne(sql, a), query: (sql, a) => db.query(sql, a) };   // B6: cổng đọc Cài đặt việc bằng query
    const coTK = await donGiao('moi', sdtMoi()), khongTK = await donGiao('moi');
    const goiK = (o, u, hoan) => gh.kiemHuyDonGiao(txGia, o, u, { reason: 'Khách đổi ý', hoan_ngoai_may: hoan });
    const r1 = await goiK(await don(coTK.id), nguoi.owner, 'tien_mat');
    k('A16 đơn CÓ tài khoản + hoan_ngoai_may (chủ quán) → 409 KHONG_HOAN_NGOAI_MAY ngay trong giao dịch', r1?.loi?.status === 409 && r1.loi.body?.code === 'KHONG_HOAN_NGOAI_MAY', J(r1?.loi));
    const r2 = await goiK(await don(khongTK.id), nguoi.owner, 'vi');
    const r3 = await goiK(await don(khongTK.id), nguoi.manager, 'tien_mat');
    k('A16b đơn không tài khoản: chủ quán cách lạ / quản lý cách đúng → 409 GIAO_KHONG_TAI_KHOAN trong giao dịch', r2?.loi?.body?.code === 'GIAO_KHONG_TAI_KHOAN'
      && r3?.loi?.body?.code === 'GIAO_KHONG_TAI_KHOAN', `${J(r2?.loi?.body?.code)} ${J(r3?.loi?.body?.code)}`);
    const r4 = await goiK(await don(khongTK.id), nguoi.owner, 'chuyen_khoan');
    k('A16c (K5) chủ quán + chuyển khoản, đơn không tài khoản → qua, hoanNgoaiMay = chuyen_khoan', !r4?.loi && r4?.hoanNgoaiMay === 'chuyen_khoan', J(r4));
  }

  // ═══ C · chủ quán "Huỷ — đã hoàn tiền ngoài máy" ═══
  muc('[C] Hoàn ngoài máy — chỉ chủ quán + PIN, số máy chủ tính, sổ đúng cách, két / đối soát đúng số tính tay (B2, B4)');
  const ky = (kieu) => doiSoat.tinhKy(kieu, homNay);
  const anh = async () => {
    const ra = {};
    for (const kieu of ['ngay', 'tuan', 'thang']) {
      const { tu, den } = ky(kieu);
      const t = await doiSoat.tongHop(tu, den).catch((e) => ({ loi: e.message }));
      ra[kieu] = { tm: t.huy_don?.hoan_tien_mat, ck: t.huy_don?.hoan_chuyen_khoan, raTM: t.tien_mat?.tra_ra, raCK: t.chuyen_khoan?.tra_ra };
    }
    return ra;
  };
  const truoc = await anh();
  {
    // C1 tiền mặt — đơn giao không tài khoản 75.000 tiền mặt, đang pha, "dùng lại"; thân gửi kèm số tiền giả (C4 — bị bỏ qua)
    const o = await donGiao('dang_pha');
    const r = await huy(o.id, { ...LY, do_da_pha: 'dung_lai', hoan_ngoai_may: 'tien_mat', pin: PIN, so_tien: 1, amount: 1 }, tk.owner);
    const s = await so_(o.id);
    k('C1 chủ quán + PIN đúng + tiền mặt → 200, đơn cancelled, hoan.tien_mat = 75.000, sổ 1 dòng 75.000 cách tien_mat, người = chủ quán', r.status === 200
      && (await don(o.id)).status === 'cancelled' && r.hoan?.tien_mat === 75000 && s.length === 1 && Number(s[0].so_tien) === 75000 && s[0].cach === 'tien_mat'
      && s[0].nguoi === nguoi.owner.username, `${moTa(r)} ${J(r.hoan)} ${J(s)}`);
    k('C1b trả hàng về kho (phiếu bán → huy, một lần)', (await khoHuy(o.id)) === 1, String(await khoHuy(o.id)));
    k('C4 thân gửi so_tien / amount = 1 → bị bỏ qua, sổ = 75.000 máy chủ tính', Number(s[0]?.so_tien) === 75000, J(s));
    // thêm MỘT khoản hoàn tiền mặt nữa: tổng tiền mặt (150.000) ≠ tổng CK (75.000) — trừ nhầm sổ thì Đối soát lệch thấy được (K3: số không che lỗi)
    const o1b = await donGiao('moi');
    const r1b = await huy(o1b.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner);
    k('C1c khoản hoàn tiền mặt thứ hai → 200, hoan.tien_mat = 75.000', r1b.status === 200 && r1b.hoan?.tien_mat === 75000, `${moTa(r1b)} ${J(r1b.hoan)}`);
    // C2 chuyển khoản — đơn trả 50.000 tiền mặt + 25.000 CK, thẻ 'moi' (không chọn đồ)
    const o2 = await donGiao('moi', null, 'tron');
    const r2 = await huy(o2.id, { ...LY, hoan_ngoai_may: 'chuyen_khoan', pin: PIN }, tk.owner);
    const s2 = await so_(o2.id);
    k('C2 chủ quán + chuyển khoản → 200, hoan.chuyen_khoan = 75.000 (toàn bộ khách trả), hoan.tien_mat = 0, sổ 75.000 cách chuyen_khoan', r2.status === 200
      && r2.hoan?.chuyen_khoan === 75000 && r2.hoan?.tien_mat === 0 && s2.length === 1 && Number(s2[0].so_tien) === 75000 && s2[0].cach === 'chuyen_khoan',
    `${moTa(r2)} ${J(r2.hoan)} ${J(s2)}`);
  }
  {
    const sau = await anh();
    for (const kieu of ['ngay', 'tuan', 'thang']) {
      const d = (f) => (sau[kieu][f] ?? NaN) - (truoc[kieu][f] ?? NaN);
      k(`C2b Đối soát ${kieu}: hoàn tiền mặt +150.000, hoàn chuyển khoản +75.000, két tiền mặt "trả ra" +150.000, chuyển khoản "trả ra" +75.000`,
        d('tm') === 150000 && d('ck') === 75000 && d('raTM') === 150000 && d('raCK') === 75000, `${J(truoc[kieu])} → ${J(sau[kieu])}`);
    }
  }
  {
    // C2c dọn dữ liệu thử (donThu): khoản CK không phải tiền ra két — đơn tiền mặt hoàn CK đổi két đã đếm (giữ đơn); hoàn tiền mặt thì két cân (dọn được, K5)
    const homKia = addDaysToDateString(homNay, -2), homQua = addDaysToDateString(homNay, -1), truocNua = addDaysToDateString(homNay, -3);
    const ck = await donGiao('moi'), tm = await donGiao('moi');
    const rck = await huy(ck.id, { ...LY, hoan_ngoai_may: 'chuyen_khoan', pin: PIN }, tk.owner);
    const rtm = await huy(tm.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner);
    for (const o of [ck, tm]) {
      await db.run('UPDATE pos_orders SET created_at = ?, cancelled_at = ? WHERE id = ?', [homKia + 'T09:00:00', homKia + 'T10:00:00', o.id]);
      await db.run('UPDATE pos_hoan_tien_mat SET luc = ? WHERE order_id = ?', [homKia + 'T10:00:00', o.id]);
    }
    for (const kyKet of [truocNua, homQua]) {
      await db.run("INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, de_lai, nguoi, luc) VALUES ('ket', ?, 0, 0, 'thu', ?)", [kyKet, kyKet + 'T22:00:00']);
    }
    imLang();
    const lk = await donThu.lietKe({ truoc_ngay: homQua }).catch((e) => ({ nem: e.message }));
    noiLai();
    const giu = (lk.giu_lai?.don || []).map((x) => x.code);
    k('C2c dọn thử: đơn tiền mặt hoàn CHUYỂN KHOẢN bị giữ (tiền mặt vào két đã đếm, không ra két); đơn hoàn TIỀN MẶT dọn được (két cân — K5)',
      rck.status === 200 && rtm.status === 200 && giu.includes(ck.code) && !giu.includes(tm.code) && (lk.don || []).some((x) => x.id === tm.id),
      `${moTa(rck)} ${moTa(rtm)} giữ ${J(giu)} ${lk.nem || ''}`);
    await db.run("DELETE FROM pos_doi_soat_ghi WHERE loai = 'ket' AND nguoi = 'thu'");
  }
  {
    // C3 quyền + PIN
    const o = await donGiao('moi');
    const sai0 = await sai();
    const ql = await huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: '0000' }, tk.manager);   // PIN SAI: kiểm PIN trước quyền thì ra 400 + tốn lượt
    const sai1 = await sai();
    const pinSai = await huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: '0000' }, tk.owner);
    const sai2 = await sai();
    const cachSai = await huy(o.id, { ...LY, hoan_ngoai_may: 'vi', pin: PIN }, tk.owner);
    k('C3 quản lý gửi hoan_ngoai_may (kèm PIN sai) → 403 PERMISSION_DENIED, KHÔNG tốn lượt PIN', ql.status === 403 && ql.code === 'PERMISSION_DENIED' && sai1 === sai0, `${moTa(ql)} sai ${sai0}→${sai1}`);
    k('C3b chủ quán PIN sai → 400 PIN_CHU_QUAN_SAI (mã chung — chủ quán chốt câu 2), đếm sai +1', pinSai.status === 400 && pinSai.code === 'PIN_CHU_QUAN_SAI' && sai2 === sai1 + 1,
      `${moTa(pinSai)} sai ${sai1}→${sai2}`);
    k('C3c cách hoàn lạ ("vi") → 400 HOAN_NGOAI_MAY_SAI', cachSai.status === 400 && cachSai.code === 'HOAN_NGOAI_MAY_SAI', moTa(cachSai));
    k('C3d ba lần bị chặn: đơn vẫn completed, sổ 0 dòng, kho chưa trả', (await don(o.id)).status === 'completed' && (await so_(o.id)).length === 0 && (await khoHuy(o.id)) === 0);
    // C5 hai lệnh cùng lúc (hai máy cùng bấm) → một khoản
    const r = await Promise.all([1, 2].map(() => huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner)));
    const thang = r.filter((x) => x.status === 200), thua = r.filter((x) => x.status !== 200);
    k('C5 hai lệnh hoàn ngoài máy cùng lúc → đúng một 200, lệnh kia bị từ chối (400 DON_KHONG_HUY_DUOC hoặc 409 KHO_BAN); sổ 1 dòng, kho trả 1 lần',
      thang.length === 1 && thua.length === 1 && ['DON_KHONG_HUY_DUOC', 'KHO_BAN'].includes(thua[0].code) && (await so_(o.id)).length === 1 && (await khoHuy(o.id)) === 1,
      `${J(r.map(moTa))} sổ ${(await so_(o.id)).length}`);
  }
  {
    // C6 chủ quán gửi hoan_ngoai_may cho đơn KHÔNG thuộc nhánh → 409, không ghi gì, không tốn lượt PIN (gửi PIN sai: kiểm PIN thì đã ra 400)
    const coTK = await donGiao('moi', sdtMoi());
    const quay = await ban(null);
    const khong0 = await donGiao('moi');
    await db.run('UPDATE pos_orders SET cash_amount = 0, transfer_amount = 0 WHERE id = ?', [khong0.id]);
    const sai0 = await sai();
    for (const [ten, o] of [['đơn giao CÓ tài khoản', coTK], ['đơn quầy khách lẻ (không giao)', quay], ['đơn giao không tài khoản 0đ', khong0]]) {
      const r = await huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: '9999' }, tk.owner);
      k(`C6 ${ten} + hoan_ngoai_may → 409 KHONG_HOAN_NGOAI_MAY; đơn completed, sổ 0 dòng`, r.status === 409 && r.code === 'KHONG_HOAN_NGOAI_MAY'
        && (await don(o.id)).status === 'completed' && (await so_(o.id)).length === 0, moTa(r));
    }
    k('C6b ba lần C6 không tốn lượt PIN (đơn không thuộc nhánh bị chặn TRƯỚC khi kiểm PIN)', (await sai()) === sai0, `${sai0} → ${await sai()}`);
    // C7 (K5) huỷ thường như cũ
    const r1 = await huy(coTK.id, LY);
    const sdtTK = (await don(coTK.id)).customer_phone;   // kết quả tạo đơn không trả sđt — đọc từ kho
    const vi = await so('SELECT balance FROM pos_wallets WHERE phone = ?', [sdtTK]);
    k('C7 đơn giao CÓ tài khoản, quản lý huỷ thường → 200, 75.000 vào ví khách, không dòng sổ ngoài máy', r1.status === 200 && vi === 75000 && (await so_(coTK.id)).length === 0,
      `${moTa(r1)} ví ${vi} sđt ${sdtTK} hoàn ${J(r1.hoan)}`);
    const r2 = await huy(quay.id, LY);
    const s2 = await so_(quay.id);
    k('C7b đơn quầy khách lẻ huỷ thường → 200, trả tiền mặt từ két như HUY-1: sổ 75.000 cách tien_mat', r2.status === 200 && r2.hoan?.tien_mat === 75000
      && s2.length === 1 && Number(s2[0].so_tien) === 75000 && s2[0].cach === 'tien_mat', `${moTa(r2)} ${J(s2)}`);
    const r3 = await huy(khong0.id, LY);
    k('C7c đơn giao không tài khoản 0đ, quản lý huỷ thường → 200 (không có tiền để hoàn — không vào nhánh chủ quán)', r3.status === 200 && (await so_(khong0.id)).length === 0, moTa(r3));
  }
  {
    // C9 nhánh hoàn ngoài máy khi thẻ đang pha cần chọn đồ đã pha
    const o = await donGiao('chuyen_huy');
    const a = await huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner);
    const b = await huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN, do_da_pha: 'bo_di' }, tk.owner);
    const hongDon = await so('SELECT COUNT(*) FROM pos_damage_logs WHERE order_id = ?', [o.id]);
    k('C9 thẻ chuyen_huy: thiếu đồ đã pha → 400 CHON_DO_DA_PHA (đơn còn); "Bỏ đi" → 200, ghi hàng hỏng, chuyến huy', a.status === 400 && a.code === 'CHON_DO_DA_PHA'
      && b.status === 200 && hongDon === 2 && (await mot('SELECT trang_thai, do_da_pha FROM pos_giao_chuyen WHERE order_id = ?', [o.id]))?.do_da_pha === 'bo_di',
    `${moTa(a)} ${moTa(b)} hỏng ${hongDon}`);
  }
  {
    // C10 bước nâng cấp: chạy lại không lỗi; dòng ghi không nói cách = tiền mặt
    imLang();
    await db.run('DELETE FROM pos_nang_cap WHERE so = 80').catch(() => {});
    const kq = await require(path.join(MAY_CHU, 'nang_cap', 'chay.js')).chayNangCap({ beginTransaction: db.beginTransaction, query: db.query }).catch((e) => ({ hong: e.message }));
    noiLai();
    const o = await ban(null);
    await db.run("INSERT INTO pos_hoan_tien_mat (order_id, so_tien, ly_do_ma, ly_do, nguoi, luc) VALUES (?, 1000, 'khac', 'cũ', 'thu', ?)", [o.id, getNow()]).catch(() => {});
    const cach = (await so_(o.id))[0]?.cach;
    k('C10 bước 080 chạy lại không lỗi; dòng cũ (không ghi cách) = tien_mat', !kq?.hong && cach === 'tien_mat', `${kq?.hong || ''} cach=${cach}`);
  }

  // ═══ B · hộp Huỷ đơn (màn) ═══
  muc('[B] Hộp Huỷ đơn THẬT — mở đúng nhánh, lý do gõ một lần, chuỗi huỷ chuyến + huỷ đơn, hoàn ngoài máy (B2)');
  let hop = null;
  try { hop = await dungHop(); } catch (e) { k('B0 dựng HopHuyDon.jsx', false, e.message.slice(0, 200)); }
  if (hop) {
    const { T, mo, lam, duyet } = hop;   // QUYEN-THEM-2: duyet — tìm ô chọn người duyệt (E10g / E10h)
    const cach = (c, duoc = true, chonDo = false) => ({ cach: c, duoc, chon_do: chonDo });
    const don = (c) => ({ id: 7, code: 'ORD-HL2', ten_khach: 'Anh A', co_tai_khoan: false, giao: c ? { cach_huy: c } : null });
    const moi = () => { T.goi = []; T.bao = []; T.loiHuy = []; T.loiChuyen = []; T.chiTiet = null; T.kqHuy = { success: true, hoan: { tai_khoan: 0, tien_mat: 0 } }; };
    const loi = (code, cachHuy, msg = 'bị chặn') => Object.assign(new Error(msg), { code, ...(cachHuy ? { cach_huy: cachHuy } : {}) });
    const huyGoi = () => T.goi.filter((g) => g[0] === 'huy'), chuyenGoi = () => T.goi.filter((g) => g[0] === 'chuyen');
    // B1–B3 hàm chuỗi thuần
    const chuoi = typeof mo.huyTheoChuoi === 'function' ? mo.huyTheoChuoi : null;
    k('B0 HopHuyDon.jsx xuất huyTheoChuoi và chuLyDo', !!chuoi && typeof mo.chuLyDo === 'function');
    if (chuoi) {
      const vet = [];
      const ok = await chuoi({ daHuyChuyen: false, huyChuyen: async () => vet.push('chuyen'), huyDon: async () => { vet.push('don'); return 'xong'; } });
      k('B1 chuỗi: huỷ chuyến rồi huỷ đơn, mỗi bước đúng 1 lần, đúng thứ tự', J(vet) === '["chuyen","don"]' && ok.daHuyChuyen === true && !ok.loi, J({ vet, ok }));
      const vet2 = [];
      const l2 = await chuoi({ daHuyChuyen: false, huyChuyen: async () => vet2.push('chuyen'), huyDon: async () => { vet2.push('don'); throw new Error('rớt mạng'); } });
      const l3 = await chuoi({ daHuyChuyen: l2.daHuyChuyen, huyChuyen: async () => vet2.push('chuyen'), huyDon: async () => { vet2.push('don'); return 'xong'; } });
      k('B2 bước 2 lỗi → daHuyChuyen = true + lỗi; bấm lại CHỈ gọi huỷ đơn (huỷ chuyến không gọi lần 2)', l2.daHuyChuyen === true && !!l2.loi && !l3.loi
        && J(vet2) === '["chuyen","don","don"]', J({ vet2, l2: l2.daHuyChuyen }));
      const vet3 = [];
      const l4 = await chuoi({ daHuyChuyen: false, huyChuyen: async () => { vet3.push('chuyen'); throw new Error('Ahamove từ chối'); }, huyDon: async () => vet3.push('don') });
      k('B3 bước 1 lỗi → KHÔNG gọi huỷ đơn, daHuyChuyen = false', l4.daHuyChuyen === false && !!l4.loi && J(vet3) === '["chuyen"]', J(vet3));
      const ds = [{ ma: 'khach_doi_y', nhan: 'Khách đổi ý' }, { ma: 'khac', nhan: 'Khác' }];
      k('B1b chữ lý do gửi huỷ chuyến = nhãn · ghi thêm (không ghi thêm → nhãn; "Khác" → chỉ ghi thêm)', mo.chuLyDo(ds, 'khach_doi_y', '') === 'Khách đổi ý'
        && mo.chuLyDo(ds, 'khach_doi_y', '  gọi lại ') === 'Khách đổi ý · gọi lại' && mo.chuLyDo(ds, 'khac', ' khách hẹn mai ') === 'khách hẹn mai',
      `${mo.chuLyDo(ds, 'khach_doi_y', '')} | ${mo.chuLyDo(ds, 'khach_doi_y', '  gọi lại ')} | ${mo.chuLyDo(ds, 'khac', ' khách hẹn mai ')}`);
    }
    // B4 chon_do_da_pha
    moi();
    {
      const h = await lam({ don: don(cach('chon_do_da_pha', true, true)), dong: () => {}, xong: () => {} });
      await h.bam(/^Pha nhầm món$/);
      const coHai = h.xem().nut.some((n) => /Dùng đồ đã pha cho đơn khác/.test(J(n.props.children))) && h.xem().nut.some((n) => /^"?Bỏ đi"?$/.test(J(n.props.children)));
      await h.bam(/^Bỏ đi$/);
      k('B4 chọn đồ đã pha: hai nút "Dùng đồ đã pha cho đơn khác" / "Bỏ đi" trong hộp; bấm "Bỏ đi" gửi huỷ { ly_do_ma, do_da_pha: bo_di }', coHai
        && huyGoi().length === 1 && huyGoi()[0][2]?.do_da_pha === 'bo_di' && huyGoi()[0][2]?.ly_do_ma === 'pha_nham' && !/màn Giao hàng/.test(J(T.bao)), J(T.goi));
    }
    // B5 xu_ly_su_co
    moi();
    {
      const suCo = [];
      const h = await lam({ don: don(cach('xu_ly_su_co')), dong: () => {}, xong: () => {}, moSuCo: (g) => suCo.push(g) });
      await h.bam(/^Khách đổi ý$/);
      await h.go('ly bị đổ');
      const x = h.xem();
      const coHuy = x.nut.some((n) => /Huỷ đơn|Huỷ chuyến|hoàn tiền ngoài máy/.test(J(n.props.children)));
      await h.bam(/Xử lý sự cố/);
      k('B5 tài xế đã lấy hàng: lời "Tài xế đã lấy hàng", KHÔNG có nút huỷ; "Xử lý sự cố →" mang lý do đã gõ sang, không gửi huỷ', /Tài xế đã lấy hàng/.test(x.chu)
        && !coHuy && J(suCo) === '["Khách đổi ý · ly bị đổ"]' && huyGoi().length === 0, `${x.chu.slice(0, 160)} · ${J(suCo)} · huỷ ${huyGoi().length}`);
    }
    // B8 + B2-hộp: huy_chuyen_truoc
    moi();
    {
      const h = await lam({ don: don(cach('huy_chuyen_truoc', true, true)), dong: () => {}, xong: () => {} });
      await h.bam(/^Khách đổi ý$/);
      const chuaChon = await h.bam(/Huỷ chuyến Ahamove \+ huỷ đơn/);
      const x = h.xem();
      await h.bam(/Dùng đồ đã pha cho đơn khác/);
      T.loiHuy.push(loi('MAT_KET_NOI', null, 'Mất kết nối'));
      await h.bam(/Huỷ chuyến Ahamove \+ huỷ đơn/);
      const sau1 = h.xem().chu;
      k('B8 nhánh huỷ chuyến trước: nút "Huỷ chuyến Ahamove + huỷ đơn", lời phí huỷ quán chịu; chưa chọn đồ đã pha thì nút chưa bấm được', /phí huỷ/i.test(x.chu)
        && x.nut.some((n) => /Huỷ chuyến Ahamove \+ huỷ đơn/.test(J(n.props.children))) && chuaChon === false, x.chu.slice(0, 200));
      k('B8b bấm → huỷ chuyến nhận lý do "Khách đổi ý", huỷ đơn nhận { ly_do_ma: khach_doi_y, do_da_pha: dung_lai }', J(chuyenGoi()[0]) === '["chuyen",7,"Khách đổi ý"]'
        && huyGoi()[0]?.[2]?.ly_do_ma === 'khach_doi_y' && huyGoi()[0]?.[2]?.do_da_pha === 'dung_lai', J(T.goi));
      await h.bam(/Huỷ đơn/);
      k('B2h bước 2 rớt mạng → hộp ở lại, "Chuyến đã huỷ — bấm Huỷ đơn"; bấm lại chỉ gửi huỷ đơn (huỷ chuyến 1 lần, huỷ đơn 2 lần)', /Chuyến đã huỷ — bấm Huỷ đơn/.test(sau1)
        && chuyenGoi().length === 1 && huyGoi().length === 2, `${sau1.slice(0, 200)} · ${J(T.goi.map((g) => g[0]))}`);
    }
    // B3b bước 1 lỗi → tải lại cách huỷ, giữ chữ
    moi();
    {
      const h = await lam({ don: don(cach('huy_chuyen_truoc', true, true)), dong: () => {}, xong: () => {} });
      await h.bam(/^Khách đổi ý$/);
      await h.go('gọi lại sau');
      await h.bam(/Dùng đồ đã pha cho đơn khác/);
      T.loiChuyen.push(loi('KHONG_CO_CHUYEN', null, 'Đơn không có chuyến Ahamove đang chạy'));
      T.chiTiet = { id: 7, giao: { cach_huy: cach('chon_do_da_pha', true, true) } };
      await h.bam(/Huỷ chuyến Ahamove \+ huỷ đơn/);
      const x = h.xem();
      k('B3b huỷ chuyến lỗi → không gửi huỷ đơn, tải lại chi tiết, chuyển sang nhánh mới (chọn đồ đã pha), ô ghi thêm GIỮ "gọi lại sau", hiện lời máy chủ',
        huyGoi().length === 0 && T.goi.some((g) => g[0] === 'chi_tiet') && x.nut.some((n) => /^"Bỏ đi"$/.test(J(n.props.children)))
        && x.o[0]?.props.value === 'gọi lại sau' && /không có chuyến/.test(x.chu), `${J(T.goi)} · ${x.o[0]?.props.value} · ${x.chu.slice(0, 160)}`);
    }
    // B7 máy chủ trả mã chặn kèm cach_huy → chuyển nhánh, giữ chữ
    moi();
    {
      const h = await lam({ don: don(cach('huy')), dong: () => {}, xong: () => {}, moSuCo: () => {} });
      await h.bam(/^Pha nhầm món$/);
      await h.go('bàn 5');
      T.loiHuy.push(loi('DANG_GIAO_KHONG_HUY', cach('xu_ly_su_co'), 'Tài xế đã lấy hàng'));
      await h.bam(/^Huỷ đơn$/);
      const x = h.xem();
      k('B7 đơn vừa đổi bước: lỗi kèm cach_huy = xu_ly_su_co → hộp sang nhánh Xử lý sự cố, ô ghi thêm vẫn "bàn 5"', /Tài xế đã lấy hàng/.test(x.chu)
        && x.nut.some((n) => /Xử lý sự cố/.test(J(n.props.children))) && x.o[0]?.props.value === 'bàn 5', `${x.chu.slice(0, 160)} · ${x.o[0]?.props.value}`);
    }
    // B6 + B9 + B10 hoan_ngoai_may
    moi();
    {
      const h = await lam({ don: don(cach('hoan_ngoai_may', false, false)), dong: () => {}, xong: () => {} });
      const x = h.xem();
      // B6 (chủ quán duyệt 10.12): người không tự huỷ được → gửi duyệt (mục Việc), KHÔNG có nút huỷ / hoàn trực tiếp
      // QUYEN-THEM-2 (chủ quán duyệt 24.12 câu 2 — LUAT §6.8): chữ "chủ quán" → người được chọn: "cần người duyệt huỷ" + ô "Gửi ai duyệt" + nút "Gửi duyệt"
      k('B6 người không tự huỷ được: lời "cần người duyệt huỷ" + ô "Gửi ai duyệt" + nút "Gửi duyệt"; không nút "Huỷ đơn" / "Huỷ — đã hoàn tiền ngoài máy"', /cần người duyệt huỷ/.test(x.chu)
        && /Gửi ai duyệt/.test(x.chu) && x.nut.some((n) => /^"?Gửi duyệt"?$/.test(J(n.props.children))) && !x.nut.some((n) => /Huỷ đơn|hoàn tiền ngoài máy/.test(J(n.props.children)))
        && !/chủ quán duyệt huỷ|Gửi chủ quán duyệt/.test(x.chu), x.chu.slice(0, 200));
    }
    moi();
    {
      let xong = 0;
      const h = await lam({ don: don(cach('hoan_ngoai_may', true, false)), dong: () => {}, xong: () => { xong++; } });
      await h.bam(/^Khách đổi ý$/);
      const x = h.xem();
      const coBa = x.nut.some((n) => /Tiền mặt/.test(J(n.props.children))) && x.nut.some((n) => /Chuyển khoản/.test(J(n.props.children)))
        && x.nut.some((n) => /Huỷ — đã hoàn tiền ngoài máy/.test(J(n.props.children)));
      await h.bam(/Chuyển khoản/);
      await h.bam(/Huỷ — đã hoàn tiền ngoài máy/);
      const p = h.xem().pin;
      T.kqHuy = { success: true, hoan: { tai_khoan: 0, tien_mat: 0, chuyen_khoan: 75000 } };
      if (p?.props?.mo && p.props.chay) { await p.props.chay('1234'); await new Promise((r) => setImmediate(r)); }
      const than = huyGoi()[0]?.[2] || {};
      k('B6b chủ quán: hai lựa chọn Tiền mặt / Chuyển khoản + nút "Huỷ — đã hoàn tiền ngoài máy"', coBa, x.chu.slice(0, 200));
      k('B9 chọn Chuyển khoản → bấm → ô PIN mở → PIN → gửi { ly_do_ma, hoan_ngoai_may: chuyen_khoan, pin } (không gửi số tiền)', !!p?.props?.mo
        && than.ly_do_ma === 'khach_doi_y' && than.hoan_ngoai_may === 'chuyen_khoan' && than.pin === '1234' && !('so_tien' in than), J(than));
      k('B10 báo xong đọc hoan.chuyen_khoan: "75.000" + "chuyển khoản"; xong() chạy', xong === 1 && T.bao.some(([l, m]) => l === 'xong' && /75\.000/.test(m) && /chuyển khoản/i.test(m)),
        J(T.bao));
    }
    // ═══ E10 · B6 hộp Huỷ đơn: Gửi chủ quán duyệt · Đã gửi, chờ duyệt · quản lý xác nhận bằng PIN duyệt (QUYEN-THEM-1 luật 8) ═══
    const xinGoi = () => T.goi.filter((g) => g[0] === 'xin');
    const nutGui = (x) => x.nut.find((n) => /^"?Gửi duyệt"?$/.test(J(n.props.children)));
    moi(); T.loiXin = []; T.kqXin = { yeu_cau: { id: 41, con_phut: 29 }, moi: true };
    {
      const h = await lam({ don: don(cach('hoan_ngoai_may', false, true)), dong: () => {}, xong: () => {} });
      await h.bam(/^Khách đổi ý$/);
      await h.go(' hẹn mai ');
      await h.bam(/^Tiền mặt \(từ két\)$/);
      const chuaChonDo = await h.bam(/^Gửi duyệt$/);
      await h.bam(/^Dùng đồ đã pha cho đơn khác$/);
      await h.bam(/^Gửi duyệt$/);
      const x = h.xem();
      k('E10 chưa chọn đồ đã pha → "Gửi duyệt" chưa bấm được; đủ → gửi ĐÚNG MỘT lần { order_id, ly_do_ma, ghi_them, hoan_ngoai_may, do_da_pha, nguoi_duyet: chủ quán mặc định } (không số tiền, không PIN)',
        chuaChonDo === false && xinGoi().length === 1 && J(xinGoi()[0][1]) === J({ order_id: 7, ly_do_ma: 'khach_doi_y', ghi_them: 'hẹn mai', hoan_ngoai_may: 'tien_mat', do_da_pha: 'dung_lai',
          nguoi_duyet: 'chu' })
        && huyGoi().length === 0, J(T.goi));
      k('E10b gửi xong: "Đã gửi, chờ duyệt (còn 29 phút)", nút gửi + ô chọn biến mất; báo "Đã gửi Chủ (chủ quán) duyệt huỷ đơn"', /Đã gửi, chờ duyệt \(còn 29 phút\)/.test(x.chu) && !nutGui(x)
        && !/Gửi ai duyệt/.test(x.chu) && T.bao.some(([l, m]) => l === 'xong' && /^Đã gửi Chủ \(chủ quán\) duyệt huỷ đơn /.test(m)), `${x.chu.slice(-120)} · ${J(T.bao)}`);
    }
    // E10g (QUYEN-THEM-2): danh sách người duyệt tải ĐÚNG loại huy_hoan_ngoai_may; chọn quản lý ql1 trong ô → gửi kèm nguoi_duyet ql1, báo đúng tên
    moi(); T.loiXin = []; T.kqXin = { yeu_cau: { id: 43, con_phut: 30 }, moi: true }; T.ndGoi = []; T.dsDuyet = null;
    {
      const h = await lam({ don: don(cach('hoan_ngoai_may', false, false)), dong: () => {}, xong: () => {} });
      await h.bam(/^Khách đổi ý$/);
      await h.bam(/^Tiền mặt \(từ két\)$/);
      const o = duyet(h.xem().cay, (e) => e.type === 'select' && e.props['aria-label'] === 'Người duyệt')[0];
      if (o) { o.props.onChange({ target: { value: 'ql1' } }); await new Promise((r) => setImmediate(r)); }
      await h.bam(/^Gửi duyệt$/);
      const g = xinGoi();
      k('E10g ô "Người duyệt" (tải loai huy_hoan_ngoai_may, mặc định chủ quán) → chọn ql1 → gửi kèm nguoi_duyet "ql1"; báo "Đã gửi Quản lý 1 duyệt huỷ đơn"',
        J(T.ndGoi.slice(0, 1)) === '["huy_hoan_ngoai_may"]' && !!o && g.length === 1 && g[0][1].nguoi_duyet === 'ql1'
        && T.bao.some(([l, m]) => l === 'xong' && /^Đã gửi Quản lý 1 duyệt huỷ đơn /.test(m)), `${J(T.ndGoi)} · ${J(g)} · ${J(T.bao)}`);
    }
    moi(); T.loiXin = []; T.kqXin = { yeu_cau: { id: 44, con_phut: 30 }, moi: true }; T.ndGoi = []; T.dsDuyet = { data: [{ username: 'chu', ten: 'Chủ', role: 'owner' }] };
    {
      const h = await lam({ don: don(cach('hoan_ngoai_may', false, false)), dong: () => {}, xong: () => {} });
      const x = h.xem();
      k('E10h chỉ MỘT người duyệt được → dòng "Gửi Chủ (chủ quán) duyệt", KHÔNG ô chọn', /Gửi Chủ \(chủ quán\) duyệt/.test(x.chu)
        && !duyet(x.cay, (e) => e.type === 'select').length, x.chu.slice(-200));
      T.dsDuyet = null;
    }
    moi(); T.loiXin = [loi('KHONG_HOAN_NGOAI_MAY', cach('xu_ly_su_co'), 'Máy chủ HL2: đơn vừa đổi bước')]; T.kqXin = null;
    {
      const h = await lam({ don: don(cach('hoan_ngoai_may', false, false)), dong: () => {}, xong: () => {}, moSuCo: () => {} });
      const truocChon = !!nutGui(h.xem()) && nutGui(h.xem()).props.disabled === true;
      await h.bam(/^Khách đổi ý$/);
      await h.bam(/^Chuyển khoản/);
      await h.bam(/^Gửi duyệt$/);
      const x = h.xem();
      k('E10c chưa chọn lý do + cách hoàn → nút gửi tắt; máy chủ từ chối kèm cach_huy → hộp sang nhánh mới, lời máy chủ trong hộp, không "Đã gửi"', truocChon
        && xinGoi().length === 1 && /Máy chủ HL2: đơn vừa đổi bước/.test(x.chu) && x.nut.some((n) => /Xử lý sự cố/.test(J(n.props.children))) && !/Đã gửi, chờ duyệt/.test(x.chu), x.chu.slice(0, 200));
    }
    moi(); T.ndGoi = [];
    {
      const h = await lam({ don: { ...don(null), giao: { cach_huy: { ...cach('hoan_ngoai_may', false, false), yeu_cau: { id: 9, con_phut: 12 } } } }, dong: () => {}, xong: () => {} });
      const x = h.xem();
      k('E10d mở lại hộp của đơn ĐÃ có yêu cầu chờ (máy chủ gắn cach_huy.yeu_cau) → "Đã gửi, chờ duyệt (còn 12 phút)", không nút gửi, không ô chọn, không tải danh sách người duyệt',
        /Đã gửi, chờ duyệt \(còn 12 phút\)/.test(x.chu) && !nutGui(x) && !/Gửi ai duyệt/.test(x.chu) && !(T.ndGoi || []).length, x.chu.slice(-160));
    }
    moi(); T.loiXin = [Object.assign(loi('CHON_DO_DA_PHA', cach('hoan_ngoai_may', false, true), 'Chọn đồ đã pha'), { status: 400 })]; T.kqXin = { yeu_cau: { id: 42, con_phut: 30 }, moi: true };
    {
      const h = await lam({ don: don(cach('hoan_ngoai_may', false, false)), dong: () => {}, xong: () => {} });
      await h.bam(/^Khách đổi ý$/);
      await h.go(' bàn 5 ');
      await h.bam(/^Tiền mặt \(từ két\)$/);
      await h.bam(/^Gửi duyệt$/);
      const coNut = h.xem().nut.some((n) => /^"?Dùng đồ đã pha cho đơn khác"?$/.test(J(n.props.children)));
      await h.bam(/^Dùng đồ đã pha cho đơn khác$/);
      await h.bam(/^Gửi duyệt$/);
      const g = xinGoi();
      k('E10f gửi duyệt lúc thẻ vừa sang đang pha: máy chủ 400 CHON_DO_DA_PHA kèm cach_huy → hộp hiện hai nút đồ đã pha, chữ đã gõ giữ; chọn rồi gửi lại → đủ { do_da_pha, ghi_them }',
        coNut && g.length === 2 && g[1][1].do_da_pha === 'dung_lai' && g[1][1].ghi_them === 'bàn 5' && /Đã gửi, chờ duyệt/.test(h.xem().chu), J(g));
    }
    moi();
    {
      let xong = 0;
      const h = await lam({ don: don({ ...cach('hoan_ngoai_may', true, false), xac_nhan: 'mat_khau' }), dong: () => {}, xong: () => { xong++; } });
      await h.bam(/^Khách đổi ý$/);
      await h.bam(/^Tiền mặt \(từ két\)$/);
      await h.bam(/Huỷ — đã hoàn tiền ngoài máy/);
      const x = h.xem();
      const hoiMk = x.mk;
      T.kqHuy = { success: true, hoan: { tai_khoan: 0, tien_mat: 75000 } };
      if (hoiMk) { await hoiMk.props.chay('135791'); await new Promise((r) => setImmediate(r)); }
      const than = huyGoi()[0]?.[2] || {};
      k('E10e quản lý tự huỷ được (xac_nhan = mat_khau): bấm → ô PIN DUYỆT của quản lý (không ô PIN chủ quán) → gửi { hoan_ngoai_may, pin_duyet } không pin, không mat_khau; xong() chạy', !!hoiMk && !x.pin?.props?.mo
        && than.pin_duyet === '135791' && !('mat_khau' in than) && !('pin' in than) && than.hoan_ngoai_may === 'tien_mat' && xong === 1 && xinGoi().length === 0, J({ than, mk: !!hoiMk }));
    }
    moi();
    {
      const h = await lam({ don: don(cach('huy', false, false)), dong: () => {}, xong: () => {} });
      const x = h.xem();
      k('B6c nhánh huỷ thường mà người xem không được (nhân viên) → "Huỷ đơn giao cần quản lý hoặc chủ quán.", không nút Huỷ đơn / Gửi duyệt',
        /Huỷ đơn giao cần quản lý hoặc chủ quán/.test(x.chu) && !x.nut.some((n) => /Huỷ đơn|Gửi chủ quán duyệt/.test(J(n.props.children))), x.chu.slice(0, 200));
    }
  }
  // E9f hộp Cần duyệt (HopDuyet.jsx THẬT): thẻ huỷ đơn + Duyệt bằng PIN → lời "Đã huỷ đơn … ghi hoàn <số máy chủ trả>"; dòng "Hết hiệu lực"
  {
    let hd = null;
    try {
      hd = await dungHop(path.join(CLIENT, 'pages', 'Viec', 'HopDuyet.jsx'), {
        'react-router-dom': 'export const useNavigate = () => () => {};',
        'lucide-react': 'export const Check = () => null; export const X = () => null; export const FileText = () => null; export const Plus = () => null; export const Camera = () => null; export const Image = () => null; export const RotateCcw = () => null;',   // GiaoViec (GIAO-VIEC-1, ghép main 11.12)
        LoiO: 'export default function LoiO() { return null; }',
        'utils/api': `const T = globalThis.__HL; export const api = { post: async () => ({}) };
          export const viecApi = { hop: async () => T.hop, duyet: async (id, xn) => { T.goi.push(['duyet', id, xn]); return T.kqDuyet; }, tuChoi: async () => ({}) };
          export const hoanApi = {}; export const productsApi = {};`,   // HOAN-TIEN-2b: HopDuyet → KhoanHoan (nút phiếu chi / ảnh) → InPhieu
      });
    } catch (e) { k('E9f dựng HopDuyet.jsx', false, e.message.slice(0, 200)); }
    if (hd) {
      const { T: T2, lam: lam2, duyet: tim } = hd;
      T2.hop = { cho: [{ id: 5, loai: 'huy_hoan_ngoai_may', ma_cuoi: 'ORD-77', ten_khach: 'Chị B', so_tien: 75000, cach_hoan: 'chuyen_khoan', do_da_pha: 'bo_di',
        nguoi_xin: 'nv1', xin_luc: '2026-12-10T10:00:00', cho_phut: 3, con_phut: 27, ly_do: 'Khách đổi ý', duoc_duyet: true }], phieu_kho: [],
      da_xu_ly: [{ id: 4, loai: 'huy_hoan_ngoai_may', ma_cuoi: 'ORD-70', trang_thai: 'het_hieu_luc', nguoi_xin: 'nv1', nguoi_xu_ly: 'chu', xu_ly_luc: '2026-12-10T09:00:00',
        ly_do_tu_choi: 'Tài xế đã lấy hàng' }] };
      T2.kqDuyet = { success: true, hoan: { tai_khoan: 0, tien_mat: 0, chuyen_khoan: 75000 } };
      const h = await lam2({ vaiTro: 'owner' });
      const x = h.xem();
      k('E9f thẻ huỷ đơn: "Huỷ đơn ORD-77", khách, "75.000đ chuyển khoản (từ tài khoản quán)", đồ đã pha bỏ đi, còn 27 phút; đã xử lý "Hết hiệu lực · huỷ đơn ORD-70 … Tài xế đã lấy hàng"',
        /Huỷ đơn ORD-77/.test(x.chu) && /Chị B/.test(x.chu) && /75\.000đ chuyển khoản \(từ tài khoản quán\)/.test(x.chu) && /đồ đã pha: bỏ đi/.test(x.chu) && /còn 27 phút/.test(x.chu)
        && /Hết hiệu lựchuỷ đơn ORD-70 · nv1 xin · chu 09:00 10\/12 · Tài xế đã lấy hàng/.test(x.chu) && !/gift card/.test(x.chu), x.chu.slice(0, 400));
      await h.bam(/^\s*Duyệt$/);
      const hoi = tim(h.xem().cay, (e) => typeof e.type === 'function' && e.type.name === 'HoiXacNhan')[0];
      let nem = '';
      if (hoi) {
        try {   // bản cũ ném ở đây (tiêu đề đọc ten_loai) — ghi thành ca đỏ, không để bài sập trước mục E máy chủ (K3)
          const o = await lam2(hoi.props, hoi.type);
          // QUYEN-THEM-1: HoiXacNhan dùng CHUNG hộp HoiPin (chủ quán: matKhau = false → ô PIN chủ quán) — gõ = gọi chay của HoiPin
          const hp = tim(o.xem().cay, (e) => typeof e.type === 'function' && /^HoiPin/.test(e.type.name))[0] || (/^HoiPin/.test(o.xem().cay?.type?.name || '') ? o.xem().cay : null);
          if (hp && !hp.props.matKhau) await hp.props.chay('4826');
          else if (!hp) {
            await o.go('4826');
            const form = tim(o.xem().cay, (e) => e.type === 'form')[0];
            await form?.props.onSubmit({ preventDefault() {} });
          }
          await new Promise((r) => setImmediate(r));
        } catch (e) { nem = e.message; }
      }
      k('E9g bấm Duyệt (chủ quán) → ô PIN → gửi duyet(5, { pin }) → báo "Đã huỷ đơn ORD-77 — ghi hoàn 75.000đ chuyển khoản"', !!hoi && J(T2.goi.find((g) => g[0] === 'duyet')) === '["duyet",5,{"pin":"4826"}]'
        && T2.bao.some(([l, m]) => l === 'xong' && /^Đã huỷ đơn ORD-77 — ghi hoàn 75\.000đ chuyển khoản/.test(m)), `${J(T2.goi)} ${J(T2.bao)} ${nem}`);
      // E9g2 (QUYEN-THEM-1 luật 8): quản lý bấm Duyệt → CÙNG hộp HoiPin chế độ PIN duyệt → gửi duyet(5, { pin_duyet }) — không mat_khau, không pin
      if (hoi) {
        const truoc = T2.goi.length;
        const oQl = await lam2({ ...hoi.props, laChu: false }, hoi.type);
        const hpQl = tim(oQl.xem().cay, (e) => typeof e.type === 'function' && /^HoiPin/.test(e.type.name))[0] || null;
        if (hpQl?.props.matKhau) { await hpQl.props.chay('135791'); await new Promise((r) => setImmediate(r)); }
        k('E9g2 quản lý bấm Duyệt → hộp HoiPin chế độ PIN duyệt → gửi duyet(5, { pin_duyet })', !!hpQl?.props.matKhau && J(T2.goi.slice(truoc).find((g) => g[0] === 'duyet')) === '["duyet",5,{"pin_duyet":"135791"}]',
          J(T2.goi.slice(truoc)));
      } else k('E9g2 quản lý bấm Duyệt → hộp HoiPin chế độ PIN duyệt → gửi duyet(5, { pin_duyet })', false, 'không thấy HoiXacNhan');
      // E9f2 (HOAN-TIEN-2b, K4 cùng hộp): thẻ chờ loại hoan_tien — số TK khách máy chủ gửi hiện ở thẻ, lý do MỘT lần (thẻ huỷ ở trên không đổi — E9f)
      T2.hop = { cho: [{ id: 9, loai: 'hoan_tien', ma_cuoi: 'ORD-9', mo_ta: 'Hoàn 25.000đ chuyển khoản · đơn ORD-9', nguoi_xin: 'nv1', xin_luc: '2026-12-18T09:00:00',
        cho_phut: 2, ly_do: 'Khách trả ly', duoc_duyet: true, du_lieu: { so_tien: 25000, cach: 'chuyen_khoan', tai_khoan: '0123456789 · VCB', ma_don: 'ORD-9' } }],
      phieu_kho: [], da_xu_ly: [] };
      const x2 = (await lam2({ vaiTro: 'manager' })).xem();
      const the = tim(x2.cay, (e) => typeof e.type === 'function' && e.type.name === 'TheHoan')[0];   // bộ vẽ nông: bung thẻ con như HoiXacNhan ở E9g
      const chu2 = x2.chu + ' | ' + (the ? (await lam2(the.props, the.type)).xem().chu : '');
      k('E9f2 thẻ chờ hoàn tiền: "Hoàn 25.000đ chuyển khoản · đơn ORD-9" + "Số TK khách: 0123456789 · VCB" + lý do đúng MỘT lần',
        !!the && /Hoàn 25\.000đ chuyển khoản · đơn ORD-9/.test(chu2) && /Số TK khách: 0123456789 · VCB/.test(chu2) && (chu2.match(/Lý do: Khách trả ly/g) || []).length === 1,
        chu2.slice(0, 300));
    }
  }
  // E9h ViecNoi.jsx THẬT: yêu cầu mới loại huỷ → kêu tiếng của LOẠI đó (cho_loai); kết quả của người xin vào dải báo, bấm ✕ ẩn (nhớ theo máy)
  {
    let vn = null;
    const kho = new Map();
    globalThis.localStorage = { getItem: (k) => (kho.has(k) ? kho.get(k) : null), setItem: (k, v) => kho.set(k, String(v)) };
    try {
      vn = await dungHop(path.join(CLIENT, 'components', 'ViecNoi.jsx'), {
        'react-router-dom': 'export const useNavigate = () => () => {};',
        'lucide-react': 'export const ClipboardCheck = () => null; export const Info = () => null; export const X = () => null; export const AlarmClock = () => null;',   // GIAO-VIEC-1 (ghép main 11.12)
        DonAppNoi: 'export const keuViec = async (am) => { globalThis.__HL.goi.push(["keu", am]); };',
        'utils/api': 'export const viecApi = { tomTat: async () => globalThis.__HL.tom };',
      });
    } catch (e) { k('E9h dựng ViecNoi.jsx', false, e.message.slice(0, 200)); }
    if (vn) {
      const { T: T3, lam: lam3, mo: mo3 } = vn;
      kho.set('viec_da_thay:nv1', '[1]');
      kho.set('viec_phieu_da_thay:nv1', '[]');
      T3.tom = { so: 2, cho_ids: [1, 2], cho_loai: { 1: 'in_gift', 2: 'huy_hoan_ngoai_may' }, phieu_ids: [], de_biet: [], im: {}, am: { in_gift: 'duyet_gift', huy_hoan_ngoai_may: 'duyet_huy' },
        ket_qua: [{ id: 3, ma_cuoi: 'ORD-9', trang_thai: 'tu_choi', nguoi_xu_ly: 'chu', ly_do_tu_choi: 'chưa nhận tiền' }] };
      const h = await lam3({ nguoi: 'nv1' }, (p) => ({ type: 'x', props: { v: mo3.useViec(p.nguoi) } }));
      const v = h.xem().cay.props.v;
      k('E9h yêu cầu mới loại huỷ đơn → kêu tiếng duyet_huy (theo cho_loai, không tiếng gift card); ket_qua của người xin vào dải', J(T3.goi) === '[["keu","duyet_huy"]]'
        && v.ketQua?.length === 1 && v.ketQua[0].id === 3, `${J(T3.goi)} ${J(v.ketQua)}`);
      const dai = await lam3({ viec: { moi: 0, deBiet: [], ketQua: v.ketQua, anKetQua: v.anKetQua, xemMoi: () => {}, anDeBiet: () => {} } }, mo3.DaiViec);
      const x = dai.xem();
      const nutAn = x.nut.find((n) => n.props['aria-label'] === 'Ẩn');
      if (nutAn) await nutAn.props.onClick();
      const v2 = h.xem().cay.props.v;
      k('E9i dải báo hiện "Đơn ORD-9: chu từ chối huỷ — chưa nhận tiền" (cả khi không có yêu cầu mới); bấm ✕ → ẩn, nhớ theo máy', /Đơn ORD-9: chu từ chối huỷ — chưa nhận tiền/.test(x.chu)
        && v2.ketQua?.length === 0 && /\b3\b/.test(kho.get('viec_ket_qua_da_xem:nv1') || ''), `${x.chu.slice(0, 200)} · ${J(v2.ketQua)} · ${kho.get('viec_ket_qua_da_xem:nv1')}`);
      const dai2 = await lam3({ viec: { moi: 0, deBiet: [{ id: 8, loai: 'huy_hoan_ngoai_may', ma_cuoi: 'ORD-5', nguoi_xu_ly: 'ql1', cach_hoan: 'chuyen_khoan', so_tien: 75000,
        xu_ly_luc: '2026-12-10T11:05:00' }], ketQua: [], anKetQua: () => {}, xemMoi: () => {}, anDeBiet: () => {} } }, mo3.DaiViec);
      const x2 = dai2.xem().chu;
      k('E9j dải "để biết" của chủ quán với loại huỷ: "ql1 đã duyệt huỷ đơn ORD-5 — hoàn chuyển khoản 75.000đ lúc 11:05" (không chữ gift card)',
        /ql1 đã duyệt huỷ đơn ORD-5 — hoàn chuyển khoản 75\.000đ lúc 11:05/.test(x2) && !/gift card/.test(x2), x2.slice(0, 200));
    }
  }
  // E9k Cài đặt việc (CaiDatViec.jsx THẬT): loại huỷ đơn có ô "để biết" như in_gift
  {
    let cd = null;
    try {
      cd = await dungHop(path.join(CLIENT, 'pages', 'Viec', 'CaiDatViec.jsx'), {
        'lucide-react': 'export const Play = () => null; export const Save = () => null;',
        DonAppNoi: 'export const keuChuong = () => {};',
        LoiO: 'export default function LoiO() { return null; }',
        'utils/api': 'const T = globalThis.__HL; export const api = { get: async () => ({ data: { viec: [] } }), put: async () => ({}) }; export const viecApi = { caiDat: async () => T.cd };',
      });
    } catch (e) { k('E9k dựng CaiDatViec.jsx', false, e.message.slice(0, 200)); }
    if (cd) {
      const tinhMC = require(path.join(MAY_CHU, 'viec', 'tinh.js'));
      cd.T.cd = { cai_dat: tinhMC.gopCaiDat([]), loai: tinhMC.LOAI, gioi_han: tinhMC.HET_HAN_PHUT };
      let chuCd = '';
      try { chuCd = (await cd.lam({ laChu: true })).xem().chu; } catch (e) { chuCd = 'NÉM ' + e.message; }
      const khoi = chuCd.split('Huỷ đơn giao khách chưa tài khoản')[1] || '';
      k('E9k Cài đặt việc: khối "Huỷ đơn giao khách chưa tài khoản" có ô "chủ quán vẫn nhận thông báo để biết"', /chủ quán vẫn nhận thông báo để biết/.test(khoi), chuCd.slice(0, 300));
    }
  }
  // B7b lỗi máy chủ đi qua buildApiError THẬT phải mang cach_huy (không thì B7 chỉ xanh trên API giả)
  {
    const nguon = doc(path.join(CLIENT, 'utils', 'api.js'));
    const ham = (/function buildApiError\(response, data\) \{[\s\S]*?\n\}\n/.exec(nguon) || [''])[0];
    let err = null;
    try {
      err = new Function('MA_TRANG_PROXY', 'loiMatKetNoi', `${ham}\nreturn buildApiError;`)([], () => new Error('mat'))(
        { status: 409 }, { error: 'Tài xế đã lấy hàng', code: 'DANG_GIAO_KHONG_HUY', cach_huy: { cach: 'xu_ly_su_co', duoc: true, chon_do: false } });
    } catch (e) { err = { nem: e.message }; }
    k('B7b buildApiError (api.js) chép cach_huy của thân lỗi lên lỗi', err?.cach_huy?.cach === 'xu_ly_su_co' && err.code === 'DANG_GIAO_KHONG_HUY', J(err && { code: err.code, cach_huy: err.cach_huy, nem: err.nem }));
  }
  // B11 Orders.jsx: Xử lý sự cố mở đúng đơn, ghi chú điền sẵn; dòng danh sách chưa có món → tải chi tiết
  {
    const cam = doc(path.join(CLIENT, 'pages', 'Orders.jsx'));
    const moHam = (ten) => (new RegExp(`const ${ten} = (async )?\\([^)]*\\) => \\{[\\s\\S]*?\\n  \\};`).exec(cam) || [''])[0];
    const hOpen = moHam('openDamageModal'), hSuCo = moHam('moSuCoTuHuy');
    const vet = { form: null, mo: 0, get: [], huy: [] };
    let chay = null;
    try {
      chay = new Function('setDamageForm', 'setShowDamageModal', 'giaDaTra', 'setHuyDon', 'ordersApi', 'baoLoiTu', 'setDaGhiDen',   // setDaGhiDen: CHONG-TRUNG-1 (ghép main 11.12)
        `${hOpen}\n${hSuCo}\nreturn { openDamageModal, moSuCoTuHuy };`)((f) => { vet.form = f; }, () => { vet.mo++; }, (it) => it?.unit_price || 0,
        (x) => vet.huy.push(x), { get: async (id) => { vet.get.push(id); return { id, code: 'ORD-9', items: [{ id: 1, product_code: 'SP1', quantity: 2, unit_price: 30000, dong_cha_id: null }] }; } },
        () => {}, () => {});
    } catch (e) { chay = { nem: e.message }; }
    let a = null, b = null, c = null;
    if (chay?.openDamageModal) {
      chay.openDamageModal({ id: 1, code: 'X', items: [] }); a = vet.form?.reason_note;
      chay.openDamageModal({ id: 1, code: 'X', items: [] }, 'Khách đổi ý'); b = vet.form?.reason_note;
      if (chay.moSuCoTuHuy) { await chay.moSuCoTuHuy({ id: 9, code: 'ORD-9' }, 'Pha nhầm món · ly đổ'); c = vet.form; }
    }
    k('B11 openDamageModal(order, ghiChu): ghi chú điền sẵn; gọi cũ không đối số vẫn rỗng (K5)', a === '' && b === 'Khách đổi ý', `${J(a)} ${J(b)} ${chay?.nem || ''}`);
    k('B11b moSuCoTuHuy: dòng danh sách chưa có món → tải chi tiết (ordersApi.get), đóng hộp Huỷ, mở Xử lý sự cố CỦA đơn đó với ghi chú', J(vet.get) === '[9]'
      && vet.huy.includes(null) && c?.order_id === 9 && c?.reason_note === 'Pha nhầm món · ly đổ' && vet.mo >= 3, J({ get: vet.get, c, mo: vet.mo }));
    const the = (/<HopHuyDon[\s\S]*?\/>/.exec(cam) || [''])[0];
    k('B11c Orders.jsx truyền giao (cach_huy) + moSuCo (chỉ khi có quyền Xử lý sự cố) vào HopHuyDon', /giao: huyDon\.giao/.test(the) && /moSuCo=\{coQuyenSuCo && [^}]*\? \(ghiChu\) => moSuCoTuHuy\(huyDon, ghiChu\) : null\}/.test(the)
      && /manage_orders/.test(the + (/const coQuyenSuCo = [^;]*;/.exec(cam) || [''])[0]), the.slice(0, 300));
  }

  // ═══ D · chữ + Đối soát (màn) ═══
  muc('[D] Chữ "Xử lý sự cố" (B3) + dòng hoàn chuyển khoản ở màn Đối soát');
  {
    const ds = [];
    const quet = (thu) => { for (const f of fs.readdirSync(thu, { withFileTypes: true })) { const p = path.join(thu, f.name);
      if (f.isDirectory() && f.name !== 'node_modules') quet(p); else if (/\.(js|jsx)$/.test(f.name) && doc(p).includes('Báo sự cố')) ds.push(path.relative(path.join(MAY_CHU, '..'), p)); } };
    quet(MAY_CHU); quet(CLIENT);
    const n = (doc(path.join(MAY_CHU, 'utils', 'giaoHang.js')).match(/dùng "Xử lý sự cố"/g) || []).length;
    k('D1 không còn "Báo sự cố" trong server/ + client/src/; hai câu chặn của giaoHang.js nói "Xử lý sự cố"', ds.length === 0 && n >= 2, `còn: ${J(ds)} · Xử lý sự cố ${n}`);
    const ds2 = doc(path.join(CLIENT, 'components', 'DoiSoat.jsx'));
    const khung = (/\{\(t\?\.huy_don\?\.hoan_tai_khoan[^\n]*\n[\s\S]*?\n          \)\}/.exec(ds2) || [''])[0];
    k('D2 DoiSoat.jsx: khung Huỷ đơn hiện cả khi CHỈ có hoàn chuyển khoản, có dòng hoàn chuyển khoản', /hoan_chuyen_khoan > 0/.test(khung.split('\n')[0])
      && /t\.huy_don\.hoan_chuyen_khoan/.test(khung), khung.slice(0, 200));
  }

  // ═══ E · B6 — "Gửi chủ quán duyệt" huỷ đơn giao khách chưa tài khoản (mục Việc, chủ quán duyệt 10.12) ═══
  muc('[E] B6 — xin duyệt huỷ; duyệt = hàm huỷ của quầy (một lần); đơn đổi → hết hiệu lực; Cài đặt việc trao quyền cho quản lý (mật khẩu)');
  {
    const HUY = 'huy_hoan_ngoai_may';
    const xin = (o, them = {}, the = tk.staff) => goi('POST', '/viec/yeu-cau', { loai: HUY, order_id: o.id, ...LY, hoan_ngoai_may: 'tien_mat', ...them }, the);
    const duyetYC = (id, xn, the = tk.owner) => goi('POST', `/viec/yeu-cau/${id}/duyet`, xn, the);
    const yc = (orderId) => db.query('SELECT * FROM pos_yeu_cau WHERE loai = ? AND doi_tuong_id = ? ORDER BY id', [HUY, orderId]).catch(() => []);
    const datAi = (aiDuyet) => db.run(`INSERT INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio, sua_boi, sua_luc) VALUES (?, ?, 1, 30, 0, 'thu', ?)
      ON CONFLICT(loai) DO UPDATE SET ai_duyet = excluded.ai_duyet`, [HUY, aiDuyet, getNow()]);
    const quyenNV = (bat) => db.run("UPDATE pos_permissions SET allowed = ? WHERE role = 'staff' AND permission = 'cancel_order'", [bat ? 1 : 0]);
    const MK = 'mk-ql-dung-1';
    await db.run('UPDATE pos_users SET password = ? WHERE id = ?', [await bcrypt.hash(MK, 4), nguoi.manager.id]);
    // QUYEN-THEM-1 luật 8 (chủ quán duyệt 23.12): quản lý xác nhận bằng PIN DUYỆT 6 số (trường pin_duyet) — mật khẩu đăng nhập không còn nhận
    const PDQ = '135791';
    try { await db.run('UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ?', [await bcrypt.hash(PDQ, 4), nguoi.manager.id]); } catch { /* kho chưa có cột (bản trước QUYEN-THEM-1) */ }

    // E7a quyền: người có quyền Huỷ đơn mới gửi (chủ quán chốt câu 1); đường xin in gift card cũ KHÔNG bị cổng này chặn (K5)
    await quyenNV(false);
    const o0 = await donGiao('moi');
    const r0 = await xin(o0);
    const g0 = await goi('POST', '/viec/yeu-cau', { gift_id: 999999, ly_do_ma: 'mat_phieu' }, tk.staff);
    k('E7a nhân viên KHÔNG có quyền Huỷ đơn → 403 PERMISSION_DENIED, không dòng yêu cầu; xin in gift card (không loai) vẫn đi đường cũ → 404 GIFT_KHONG_CO', r0.status === 403
      && r0.code === 'PERMISSION_DENIED' && (await yc(o0.id)).length === 0 && g0.status === 404 && g0.code === 'GIFT_KHONG_CO', `${moTa(r0)} | ${moTa(g0)}`);
    await quyenNV(true);

    // E1 gửi → chủ quán duyệt bằng PIN
    const o1 = await donGiao('moi');
    const x1 = await xin(o1, { ghi_them: ' khách hẹn mai ', so_tien: 1, amount: 1 });
    const y1 = (await yc(o1.id))[0];
    k('E1 nhân viên (có quyền Huỷ đơn) gửi → 200, MỘT dòng chờ: người xin, cách hoàn, mã đơn, còn 30 phút; đơn vẫn completed, sổ hoàn 0 dòng', x1.status === 200
      && x1.yeu_cau?.trang_thai === 'cho' && x1.yeu_cau?.con_phut === 30 && y1?.nguoi_xin === 'hl2_staff' && y1?.cach_hoan === 'tien_mat' && y1?.ma_cuoi === o1.code
      && (await don(o1.id)).status === 'completed' && (await so_(o1.id)).length === 0, `${moTa(x1)} ${J(y1)}`);
    const ct1 = await goi('GET', `/orders/${o1.id}`, null, tk.staff);
    k('E1c chi tiết đơn (nhân viên): cach_huy.duoc = false + yeu_cau = { id, con_phut } của yêu cầu chờ (mở lại hộp thấy "Đã gửi")', ct1.giao?.cach_huy?.duoc === false
      && ct1.giao.cach_huy.yeu_cau?.id === Number(y1?.id) && ct1.giao.cach_huy.yeu_cau.con_phut > 0, J(ct1.giao?.cach_huy));
    const hopC = await goi('GET', '/viec/hop', null, tk.owner);
    const the1 = (hopC.cho || []).find((y) => y.id === Number(y1?.id));
    k('E9a hộp Cần duyệt (chủ quán): thẻ huỷ đơn — mã đơn, tên khách, số hoàn 75.000 MÁY CHỦ tính (không theo thân gửi), cách, lý do ghép, duoc_duyet', the1?.loai === HUY
      && the1.ma_cuoi === o1.code && the1.ten_khach === 'Khách HL2' && the1.so_tien === 75000 && the1.cach_hoan === 'tien_mat' && the1.ly_do === 'Khách đổi ý · khách hẹn mai'
      && the1.duoc_duyet === true, J(the1));
    const ttC = await goi('GET', '/viec/tom-tat', null, tk.owner);
    const ttQ = await goi('GET', '/viec/tom-tat', null, tk.manager);
    k('E9b tóm tắt: chủ quán có id + cho_loai = huy_hoan_ngoai_may + tiếng duyet_huy; quản lý (Chỉ chủ quán) KHÔNG có id', (ttC.cho_ids || []).includes(Number(y1?.id))
      && ttC.cho_loai?.[y1?.id] === HUY && ttC.am?.[HUY] === 'duyet_huy' && !(ttQ.cho_ids || []).includes(Number(y1?.id)), J({ c: ttC.cho_loai, am: ttC.am?.[HUY], q: ttQ.cho_ids }));
    // QUYEN-THEM-2 (chủ quán duyệt 24.12 — LUAT §6.8): yêu cầu không chọn ai → gửi chủ quán → quản lý 403 NGUOI_DUYET_KHAC (E5a0);
    // phép Cài đặt "Chỉ chủ quán" (CAN_CHU_QUAN) nay chỉ còn gặp ở yêu cầu CŨ chưa gắn người → E5a dựng đúng dữ liệu cũ đó
    const q5a0 = await duyetYC(y1?.id, { pin_duyet: PDQ }, tk.manager);
    k('E5a0 (QUYEN-THEM-2) yêu cầu không chọn người → gửi chủ quán; quản lý duyệt → 403 NGUOI_DUYET_KHAC; đơn completed, yêu cầu còn chờ',
      y1?.nguoi_duyet_chon === nguoi.owner.username && q5a0.status === 403 && q5a0.code === 'NGUOI_DUYET_KHAC'
      && (await don(o1.id)).status === 'completed' && (await yc(o1.id))[0]?.trang_thai === 'cho', `${y1?.nguoi_duyet_chon} · ${moTa(q5a0)}`);
    await db.run('UPDATE pos_yeu_cau SET nguoi_duyet_chon = NULL WHERE id = ?', [y1?.id]);
    const q5 = await duyetYC(y1?.id, { pin_duyet: PDQ }, tk.manager);
    k('E5a yêu cầu CŨ (chưa gắn người duyệt): quản lý duyệt khi Cài đặt "Chỉ chủ quán" → 403 CAN_CHU_QUAN; đơn completed, yêu cầu còn chờ', q5.status === 403 && q5.code === 'CAN_CHU_QUAN'
      && (await don(o1.id)).status === 'completed' && (await yc(o1.id))[0]?.trang_thai === 'cho', moTa(q5));
    const pinSai = await duyetYC(y1?.id, { pin: '0000' });
    k('E1d chủ quán duyệt với PIN SAI → 400 PIN_CHU_QUAN_SAI; đơn completed, yêu cầu còn chờ', pinSai.status === 400 && /^PIN_CHU_QUAN_SAI/.test(pinSai.code || '')
      && (await don(o1.id)).status === 'completed' && (await yc(o1.id))[0]?.trang_thai === 'cho', moTa(pinSai));
    const d1 = await duyetYC(y1?.id, { pin: PIN, so_tien: 1 });
    const o1s = await don(o1.id), s1 = await so_(o1.id), y1s = (await yc(o1.id))[0];
    k('E1b chủ quán duyệt (PIN) → đơn cancelled, người huỷ = chủ quán, lý do "· xin: hl2_staff"; sổ hoàn 1 dòng 75.000 tiền mặt người = chủ quán; trả kho 1 lần; yêu cầu duyet',
      d1.status === 200 && d1.hoan?.tien_mat === 75000 && o1s.status === 'cancelled' && o1s.cancelled_by === nguoi.owner.username && /· xin: hl2_staff$/.test(o1s.cancelled_reason || '')
      && s1.length === 1 && Number(s1[0].so_tien) === 75000 && s1[0].cach === 'tien_mat' && s1[0].nguoi === nguoi.owner.username && (await khoHuy(o1.id)) === 1
      && y1s?.trang_thai === 'duyet' && y1s?.nguoi_xu_ly === nguoi.owner.username, `${moTa(d1)} ${J(d1.hoan)} ${o1s.status} ${o1s.cancelled_by} ${o1s.cancelled_reason} ${J(s1)}`);

    // E2 gửi trùng · E3 duyệt trùng
    const o2 = await donGiao('moi');
    const [a2, b2] = await Promise.all([xin(o2), xin(o2)]);
    const c2 = await xin(o2, { hoan_ngoai_may: 'chuyen_khoan' });
    const ds2 = await yc(o2.id);
    k('E2 gửi hai lần cùng lúc + lần ba → MỘT dòng chờ (một đơn một yêu cầu), cả ba trả CÙNG yêu cầu, đúng một "moi"', ds2.length === 1
      && [a2, b2, c2].every((r) => r.status === 200 && r.yeu_cau?.id === Number(ds2[0].id)) && [a2, b2, c2].filter((r) => r.moi === true).length === 1
      && ds2[0].cach_hoan === 'tien_mat', `${[a2, b2, c2].map(moTa).join(' | ')} ${J(ds2.map((y) => y.id))}`);
    const [p3, q3] = await Promise.all([duyetYC(ds2[0]?.id, { pin: PIN }), duyetYC(ds2[0]?.id, { pin: PIN })]);
    const r3 = await duyetYC(ds2[0]?.id, { pin: PIN });
    const s3 = await so_(o2.id);
    k('E3 chủ quán bấm Duyệt hai lần cùng lúc + lần ba sau đó → MỘT 200, còn lại 409 DA_XU_LY; sổ hoàn 1 dòng, trả kho 1 lần', [p3, q3].filter((r) => r.status === 200).length === 1
      && [p3, q3, r3].filter((r) => r.status === 409 && r.code === 'DA_XU_LY').length === 2 && s3.length === 1 && (await khoHuy(o2.id)) === 1,
    `${moTa(p3)} | ${moTa(q3)} | ${moTa(r3)} ${J(s3)}`);

    // E4 đơn đổi giữa lúc xin và lúc duyệt → hết hiệu lực, đơn giữ nguyên (chủ quán chốt câu 2)
    let yHet = null;
    for (const [ten, doi] of [
      ['tài xế đã lấy hàng (dang_giao)', (o) => db.run("UPDATE pos_giao_chuyen SET trang_thai = 'dang_giao', ma_ahamove = 'AHAHL2X' WHERE order_id = ?", [o.id])],
      ['đơn vừa sang đang pha (yêu cầu chưa chọn đồ đã pha)', (o) => db.run("UPDATE pos_giao_chuyen SET trang_thai = 'dang_pha' WHERE order_id = ?", [o.id])],
      ['đơn đã huỷ ở quầy', (o) => huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner)],
      ['chuyến đã gọi xe (tim_xe — phải huỷ chuyến trước)', (o) => db.run("UPDATE pos_giao_chuyen SET trang_thai = 'tim_xe', ma_ahamove = 'AHAHL2Y' WHERE order_id = ?", [o.id])],
      ['đơn đã gắn tài khoản khách (hoàn vào tài khoản, không ngoài máy)', (o) => db.run('UPDATE pos_orders SET customer_phone = ? WHERE id = ?', [sdtMoi(), o.id])],
      ['đơn đã bị xoá', (o) => goi('DELETE', `/orders/${o.id}`, null, tk.owner)],
      ['đơn đổi trạng thái ngoài đường huỷ (refunded)', (o) => db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [o.id])],
      ['đơn mất khỏi CSDL (không qua đường xoá đơn)', async (o) => { await db.run('PRAGMA foreign_keys = OFF'); await db.run('DELETE FROM pos_orders WHERE id = ?', [o.id]); await db.run('PRAGMA foreign_keys = ON'); }],
    ]) {
      const o = await donGiao('moi');
      await xin(o);
      const y = (await yc(o.id))[0];
      await doi(o);
      const trangTruoc = (await don(o.id))?.status, soTruoc = (await so_(o.id)).length, khoTruoc = await khoHuy(o.id);
      const r = await duyetYC(y?.id, { pin: PIN });
      const ys = (await yc(o.id))[0];
      yHet = ys;
      k(`E4 ${ten} → duyệt 409 HET_HIEU_LUC; đơn giữ nguyên (${trangTruoc}), sổ / kho không đổi; yêu cầu het_hieu_luc + lý do`, r.status === 409 && r.code === 'HET_HIEU_LUC'
        && (await don(o.id))?.status === trangTruoc && (await so_(o.id)).length === soTruoc && (await khoHuy(o.id)) === khoTruoc && ys?.trang_thai === 'het_hieu_luc'
        && !!ys?.ly_do_tu_choi && ys?.nguoi_xu_ly === nguoi.owner.username, `${moTa(r)} ${J(ys && { tt: ys.trang_thai, ld: ys.ly_do_tu_choi })}`);
    }
    const lai = await duyetYC(yHet?.id, { pin: PIN });
    k('E4d duyệt lại yêu cầu đã hết hiệu lực → 409 HET_HIEU_LUC (không huỷ)', lai.status === 409 && lai.code === 'HET_HIEU_LUC', moTa(lai));
    // E4e huỷ / xoá đơn ở quầy ĐÓNG ngay yêu cầu huỷ đang chờ của đơn (cùng giao dịch — như yêu cầu hoàn A4): hết chuông, hết thẻ ở Cần duyệt
    for (const [ten, lam_] of [
      ['chủ quán huỷ thẳng ở quầy', (o) => huy(o.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner)],
      ['chủ quán xoá đơn', (o) => goi('DELETE', `/orders/${o.id}`, null, tk.owner)],
    ]) {
      const o = await donGiao('moi');
      const oKhac = await donGiao('moi');   // đơn KHÁC có yêu cầu chờ — phải giữ nguyên (câu ghi khoá theo đơn)
      await xin(o);
      await xin(oKhac);
      const y = (await yc(o.id))[0];
      // yêu cầu in gift card CÙNG số đối tượng với đơn — phải giữ nguyên (câu ghi khoá theo loại)
      await db.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, ma_cuoi, ly_do_ma, nguoi_xin, xin_luc, het_han) VALUES ('in_gift', ?, 'HL2G', 'mat_phieu', 'hl2_staff', ?, ?)`,
        [o.id, getNow(), addDaysToDateString(homNay, 1) + 'T00:00:00']);
      const r = await lam_(o);
      const ys = (await yc(o.id))[0];
      const ysKhac = (await yc(oKhac.id))[0];
      const gift = await mot("SELECT trang_thai FROM pos_yeu_cau WHERE loai = 'in_gift' AND doi_tuong_id = ? AND ma_cuoi = 'HL2G'", [o.id]);
      await db.run("DELETE FROM pos_yeu_cau WHERE loai = 'in_gift' AND ma_cuoi = 'HL2G'");
      const tt = await goi('GET', '/viec/tom-tat', null, tk.owner);
      k(`E4e ${ten} → yêu cầu chờ của đơn thành het_hieu_luc ngay (người = chủ quán, có lý do); tóm tắt chủ quán hết id; yêu cầu của đơn KHÁC và yêu cầu in gift cùng số vẫn chờ`,
        r.status === 200 && ys?.trang_thai === 'het_hieu_luc' && ys?.nguoi_xu_ly === nguoi.owner.username && !!ys?.ly_do_tu_choi && !(tt.cho_ids || []).includes(Number(y?.id))
        && ysKhac?.trang_thai === 'cho' && gift?.trang_thai === 'cho',
      `${moTa(r)} ${J(ys && { tt: ys.trang_thai, ai: ys.nguoi_xu_ly, ld: ys.ly_do_tu_choi })} khác=${ysKhac?.trang_thai} gift=${gift?.trang_thai}`);
      await db.run("UPDATE pos_yeu_cau SET trang_thai = 'tu_choi', ly_do_tu_choi = 'dọn thử', nguoi_xu_ly = 'thu', xu_ly_luc = ? WHERE id = ?", [getNow(), ysKhac?.id]);   // dọn: đơn khác khỏi treo ở hộp các ca sau
    }
    // E4f ghi "hết hiệu lực" chỉ đè dòng còn chờ — dòng đã duyệt (E1b) giữ nguyên
    const fHHL = require(path.join(MAY_CHU, 'viec', 'duLieu.js')).ghiHetHieuLuc;   // gốc chưa có hàm → ca đỏ, bài chạy tiếp
    const ghiHHL = typeof fHHL === 'function' ? await fHHL(db, { id: Number(y1?.id), nguoi: 'hl2_thu', luc: getNow() }, 'thử đè').catch(() => null) : null;
    const y1sau = (await yc(o1.id))[0];
    k('E4f ghiHetHieuLuc trên yêu cầu ĐÃ duyệt → 0 dòng đổi, vẫn duyet, người xử lý giữ', Number(ghiHHL?.changes) === 0 && y1sau?.trang_thai === 'duyet'
      && y1sau?.nguoi_xu_ly === nguoi.owner.username, `${J(ghiHHL?.changes)} ${J(y1sau && { tt: y1sau.trang_thai, ai: y1sau.nguoi_xu_ly })}`);
    // E7f lý do dài: lưu lúc xin đã cắt (người duyệt đọc đúng chữ sẽ ghi vào đơn); duyệt → lý do đơn vẫn giữ dấu "xin: <người>"
    const o7f = await donGiao('moi');
    await xin(o7f, { ghi_them: 'd'.repeat(300) });
    const y7f = (await yc(o7f.id))[0];
    const d7f = await duyetYC(y7f?.id, { pin: PIN });
    const ld7f = (await don(o7f.id)).cancelled_reason || '';
    k('E7f lý do 300 ký tự → yêu cầu lưu 240; duyệt → lý do đơn chứa đủ 240 ký tự đó + "· xin: hl2_staff"', String(y7f?.ly_do || '').length === 240 && d7f.status === 200
      && ld7f.includes('d'.repeat(240) + ' · xin: hl2_staff'), `${String(y7f?.ly_do || '').length} ${moTa(d7f)} …${ld7f.slice(-40)}`);

    // E7 kiểm khi xin — không dòng yêu cầu nào được ghi
    {
      const oCQ = await donGiao('moi');
      const oTK = await donGiao('moi', sdtMoi());
      const oThuong = await ban(null);
      const oDG = await donGiao('dang_giao');
      const oPha = await donGiao('dang_pha');
      const oHuy = await donGiao('moi');
      await huy(oHuy.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.owner);
      const ca = [
        ['chủ quán xin (tự huỷ được)', await xin(oCQ, {}, tk.owner), 409, 'TU_HUY_DUOC', oCQ],
        ['đơn có tài khoản', await xin(oTK), 409, 'KHONG_HOAN_NGOAI_MAY', oTK],
        ['đơn không giao', await xin(oThuong), 409, 'KHONG_HOAN_NGOAI_MAY', oThuong],
        ['đơn tài xế đã lấy hàng', await xin(oDG), 409, 'KHONG_HOAN_NGOAI_MAY', oDG],
        ['đơn đã huỷ', await xin(oHuy), 409, 'KHONG_HOAN_NGOAI_MAY', oHuy],
        ['thiếu lý do', await xin(oCQ, { ly_do_ma: null }), 400, 'LY_DO_BAT_BUOC', oCQ],
        ['"Khác" không ghi thêm', await xin(oCQ, { ly_do_ma: 'khac', ghi_them: '  ' }), 400, 'LY_DO_BAT_BUOC', oCQ],
        ['cách hoàn lạ', await xin(oCQ, { hoan_ngoai_may: 'vi' }), 400, 'HOAN_NGOAI_MAY_SAI', oCQ],
        ['đang pha, chưa chọn đồ đã pha', await xin(oPha), 400, 'CHON_DO_DA_PHA', oPha],
        ['mã đơn không phải số (mã lỗi riêng của nhánh huỷ, không phải mã xin in gift)', await goi('POST', '/viec/yeu-cau', { loai: HUY, order_id: 'abc', ...LY, hoan_ngoai_may: 'tien_mat' }, tk.staff), 400, 'DON_KHONG_HOP_LE', null],
        ['đơn không có', await goi('POST', '/viec/yeu-cau', { loai: HUY, order_id: 98765432, ...LY, hoan_ngoai_may: 'tien_mat' }, tk.staff), 404, 'KHONG_THAY', null],
      ];
      for (const [ten, r, st, code, o] of ca) {
        k(`E7 xin: ${ten} → ${st} ${code}, không dòng yêu cầu`, r.status === st && r.code === code && (!o || (await yc(o.id)).length === 0), moTa(r));
      }
      k('E7d lỗi xin mang cach_huy HIỆN TẠI (cùng thân lỗi route huỷ — hộp tự sang nhánh): tài xế đã lấy hàng → xu_ly_su_co; chủ quán xin → hoan_ngoai_may duoc = true',
        ca[3][1].cach_huy?.cach === 'xu_ly_su_co' && ca[0][1].cach_huy?.cach === 'hoan_ngoai_may' && ca[0][1].cach_huy?.duoc === true, J([ca[3][1].cach_huy, ca[0][1].cach_huy]));
      k('E7e xin lúc đơn đang pha mà chưa chọn đồ đã pha → 400 CHON_DO_DA_PHA KÈM cach_huy (hoan_ngoai_may, chọn đồ, không tự huỷ) — hộp hiện hai nút đồ đã pha',
        ca[8][1].cach_huy?.cach === 'hoan_ngoai_may' && ca[8][1].cach_huy?.chon_do === true && ca[8][1].cach_huy?.duoc === false, J(ca[8][1].cach_huy));
      const o6e = await donGiao('moi');
      const r6e = await huy(o6e.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin_duyet: PDQ }, tk.manager);
      k('E6e quản lý bấm "Huỷ — đã hoàn ngoài máy" khi Cài đặt "Chỉ chủ quán" → 403 PERMISSION_DENIED KÈM cach_huy (duoc = false → hộp sang "Gửi chủ quán duyệt"); đơn completed',
        r6e.status === 403 && r6e.code === 'PERMISSION_DENIED' && r6e.cach_huy?.cach === 'hoan_ngoai_may' && r6e.cach_huy?.duoc === false
        && (await don(o6e.id)).status === 'completed', `${moTa(r6e)} ${J(r6e.cach_huy)}`);
      const xPha = await xin(oPha, { do_da_pha: 'bo_di' });
      const dPha = await duyetYC((await yc(oPha.id))[0]?.id, { pin: PIN });
      const cPha = await mot('SELECT trang_thai, do_da_pha FROM pos_giao_chuyen WHERE order_id = ?', [oPha.id]);
      k('E7b đang pha + "Bỏ đi" → gửi được; duyệt → đơn cancelled, chuyến huy với do_da_pha = bo_di (cách đã xin đi trọn vào hàm huỷ)', xPha.status === 200 && dPha.status === 200
        && (await don(oPha.id)).status === 'cancelled' && cPha?.trang_thai === 'huy' && cPha?.do_da_pha === 'bo_di', `${moTa(xPha)} ${moTa(dPha)} ${J(cPha)}`);
      const o6 = await donGiao('moi');
      const r6 = await huy(o6.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin: PIN }, tk.staff);
      k('E6b nhân viên (có quyền Huỷ đơn) gửi THẲNG hoan_ngoai_may + PIN đúng tới route huỷ → 403; đơn completed, sổ 0', r6.status === 403 && (await don(o6.id)).status === 'completed'
        && (await so_(o6.id)).length === 0, moTa(r6));
    }

    // E8 từ chối · hết hạn
    const o8 = await donGiao('moi');
    await xin(o8);
    const y8 = (await yc(o8.id))[0];
    const t8 = await goi('POST', `/viec/yeu-cau/${y8?.id}/tu-choi`, { ly_do: 'khách chưa nhận tiền' }, tk.owner);
    k('E8 chủ quán từ chối → 200, yêu cầu tu_choi + lý do; đơn completed, sổ 0 dòng', t8.status === 200 && (await yc(o8.id))[0]?.trang_thai === 'tu_choi'
      && (await don(o8.id)).status === 'completed' && (await so_(o8.id)).length === 0, moTa(t8));
    const o8b = await donGiao('moi');
    await xin(o8b);
    const y8b = (await yc(o8b.id))[0];
    await db.run('UPDATE pos_yeu_cau SET het_han = ? WHERE id = ?', [getNow(), y8b?.id]);
    const d8b = await duyetYC(y8b?.id, { pin: PIN });
    k('E8b quá hạn → duyệt 409 YEU_CAU_HET_HAN; đơn completed, sổ 0 dòng', d8b.status === 409 && d8b.code === 'YEU_CAU_HET_HAN' && (await don(o8b.id)).status === 'completed'
      && (await so_(o8b.id)).length === 0, moTa(d8b));
    const ttNV = await goi('GET', '/viec/tom-tat', null, tk.staff);
    const kq = (id) => (ttNV.ket_qua || []).find((d) => d.id === Number(id));
    const x8c = await xin(o8b);
    k('E8c sau khi hết hạn gửi lại được (yêu cầu mới)', x8c.status === 200 && x8c.moi === true && (await yc(o8b.id)).length === 2, moTa(x8c));

    // E5 Cài đặt "Quản lý hoặc chủ quán": quản lý tự huỷ ở quầy bằng mật khẩu, duyệt được yêu cầu của nhân viên, không tự duyệt của mình
    await datAi('ql');
    const o5 = await donGiao('moi');
    const tq = await xin(o5, {}, tk.manager);
    k('E7c quản lý gửi khi Cài đặt ql → 409 TU_HUY_DUOC (tự huỷ ở quầy), không dòng', tq.status === 409 && tq.code === 'TU_HUY_DUOC' && (await yc(o5.id)).length === 0, moTa(tq));
    const ctQ = await goi('GET', `/orders/${o5.id}`, null, tk.manager);
    k('E6a chi tiết đơn (quản lý, Cài đặt ql): cach_huy duoc = true, xac_nhan = mat_khau', ctQ.giao?.cach_huy?.duoc === true && ctQ.giao.cach_huy.xac_nhan === 'mat_khau',
      J(ctQ.giao?.cach_huy));
    const mkSai = await huy(o5.id, { ...LY, hoan_ngoai_may: 'tien_mat', pin_duyet: '000000' }, tk.manager);
    k('E6c quản lý (Cài đặt ql) + PIN duyệt SAI → 400 PIN_DUYET_SAI; đơn completed, sổ 0', mkSai.status === 400 && mkSai.code === 'PIN_DUYET_SAI'
      && (await don(o5.id)).status === 'completed' && (await so_(o5.id)).length === 0, moTa(mkSai));
    const mkDung = await huy(o5.id, { ...LY, hoan_ngoai_may: 'chuyen_khoan', pin_duyet: PDQ, pin: '0000' }, tk.manager);
    const s5 = await so_(o5.id);
    k('E6d quản lý (Cài đặt ql) + PIN duyệt ĐÚNG → 200, sổ 1 dòng 75.000 chuyển khoản, người = quản lý', mkDung.status === 200 && s5.length === 1 && s5[0].cach === 'chuyen_khoan'
      && Number(s5[0].so_tien) === 75000 && s5[0].nguoi === 'hl2_manager', `${moTa(mkDung)} ${J(s5)}`);
    const o5b = await donGiao('moi');
    await xin(o5b, { nguoi_duyet: 'hl2_manager', hoan_ngoai_may: 'chuyen_khoan' });   // QUYEN-THEM-2: gửi đích danh quản lý
    const y5b = (await yc(o5b.id))[0];
    const ttQ2 = await goi('GET', '/viec/tom-tat', null, tk.manager);
    const mk5 = await duyetYC(y5b?.id, { pin_duyet: '000000' }, tk.manager);
    const sauSai = (await don(o5b.id)).status;
    const d5b = await duyetYC(y5b?.id, { pin_duyet: PDQ }, tk.manager);
    k('E5b Cài đặt ql: quản lý thấy id trong tóm tắt; PIN duyệt sai → 400 PIN_DUYET_SAI (đơn giữ); đúng → 200, đơn cancelled bởi quản lý, sổ 1 dòng',
      (ttQ2.cho_ids || []).includes(Number(y5b?.id)) && mk5.status === 400 && mk5.code === 'PIN_DUYET_SAI' && sauSai === 'completed' && d5b.status === 200
      && (await don(o5b.id)).status === 'cancelled' && (await don(o5b.id)).cancelled_by === 'hl2_manager' && (await so_(o5b.id)).length === 1
      && (await so_(o5b.id))[0]?.cach === 'chuyen_khoan' && d5b.hoan?.chuyen_khoan === 75000, `${moTa(mk5)} ${moTa(d5b)} ${J(await so_(o5b.id))}`);
    const ttChu = await goi('GET', '/viec/tom-tat', null, tk.owner);
    const biet = (ttChu.de_biet || []).find((d) => d.id === Number(y5b?.id));
    await db.run('UPDATE pos_viec_cai_dat SET de_biet = 0 WHERE loai = ?', [HUY]);
    const ttChu0 = await goi('GET', '/viec/tom-tat', null, tk.owner);
    await db.run('UPDATE pos_viec_cai_dat SET de_biet = 1 WHERE loai = ?', [HUY]);
    k('E9l quản lý duyệt huỷ → tóm tắt chủ quán có dòng "để biết" (loại huỷ, mã đơn, 75.000 chuyển khoản, người duyệt); tắt ô "để biết" của loại này → không có', biet?.loai === HUY
      && biet.ma_cuoi === o5b.code && biet.so_tien === 75000 && biet.cach_hoan === 'chuyen_khoan' && biet.nguoi_xu_ly === 'hl2_manager'
      && !(ttChu0.de_biet || []).some((d) => d.id === Number(y5b?.id)), J({ biet, tat: ttChu0.de_biet }));
    // E5e người duyệt bị chủ quán tắt quyền "Huỷ đơn" → không huỷ được qua nút Duyệt (cổng quyền đi theo hàm huỷ chung)
    const o5e = await donGiao('moi');
    await xin(o5e, { nguoi_duyet: 'hl2_manager' });   // QUYEN-THEM-2: gửi đích danh quản lý (rồi bị tắt quyền Huỷ đơn)
    const y5e = (await yc(o5e.id))[0];
    await db.run("UPDATE pos_permissions SET allowed = 0 WHERE role = 'manager' AND permission = 'cancel_order'");
    const tt5e = await goi('GET', '/viec/tom-tat', null, tk.manager);
    const hop5e = ((await goi('GET', '/viec/hop', null, tk.manager)).cho || []).find((y) => y.id === Number(y5e?.id));
    const q5e = await duyetYC(y5e?.id, { pin_duyet: '000000' }, tk.manager);
    const q5eDung = await duyetYC(y5e?.id, { pin_duyet: PDQ }, tk.manager);
    // E5f cổng quyền đi THEO hàm huỷ chung (lớp đáy — nơi gọi mới không qua middleware / kiemDuyet vẫn bị chặn)
    const tx5f = await db.beginTransaction();
    const fHuy = require(path.join(MAY_CHU, 'routes', 'orders.js')).huyDonTrongGiaoDich || (async () => ({ nem: 'chưa có huyDonTrongGiaoDich' }));   // gốc: ca đỏ, bài chạy tiếp
    const kq5f = await fHuy(tx5f, { orderId: o5e.id, user: { ...nguoi.manager, role: 'manager' },
      body: { ...LY, hoan_ngoai_may: 'tien_mat' }, now: getNow() }).catch((e) => ({ nem: e.message }));
    await tx5f.rollback();
    k('E5f gọi thẳng huyDonTrongGiaoDich với quản lý KHÔNG có quyền Huỷ đơn → 403 PERMISSION_DENIED (required_permission cancel_order); đơn completed',
      kq5f.loi?.status === 403 && kq5f.loi?.body?.code === 'PERMISSION_DENIED' && kq5f.loi?.body?.required_permission === 'cancel_order'
      && (await don(o5e.id)).status === 'completed', J(kq5f.loi || kq5f));
    await db.run("UPDATE pos_permissions SET allowed = 1 WHERE role = 'manager' AND permission = 'cancel_order'");
    k('E5e quản lý (Cài đặt ql) KHÔNG có quyền Huỷ đơn: tóm tắt KHÔNG có id (không kêu), thẻ duoc_duyet = false; Duyệt (PIN duyệt sai hay đúng) → 403 PERMISSION_DENIED TRƯỚC PIN; đơn completed, sổ 0, yêu cầu còn chờ',
      !(tt5e.cho_ids || []).includes(Number(y5e?.id)) && hop5e?.duoc_duyet === false && q5e.status === 403 && q5e.code === 'PERMISSION_DENIED'
      && q5eDung.status === 403 && q5eDung.code === 'PERMISSION_DENIED'
      && (await don(o5e.id)).status === 'completed' && (await so_(o5e.id)).length === 0 && (await yc(o5e.id))[0]?.trang_thai === 'cho',
    `${J(tt5e.cho_ids)} ${J(hop5e?.duoc_duyet)} ${moTa(q5e)} ${moTa(q5eDung)}`);
    // E5d lỗi lúc duyệt KHÔNG phải do đơn đổi (quản lý duyệt đơn ngày trước — chỉ chủ quán huỷ được) → lỗi đó, yêu cầu VẪN CHỜ (chủ quán duyệt được)
    const o5d = await donGiao('moi');
    await xin(o5d, { nguoi_duyet: 'hl2_manager' });   // QUYEN-THEM-2: gửi đích danh quản lý
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [addDaysToDateString(homNay, -1) + 'T10:00:00', o5d.id]);
    const y5d = (await yc(o5d.id))[0];
    const q5d = await duyetYC(y5d?.id, { pin_duyet: PDQ }, tk.manager);
    const c5d = await duyetYC(y5d?.id, { pin: PIN });
    k('E5d quản lý duyệt đơn NGÀY TRƯỚC → 403 HUY_DON_NGAY_TRUOC, yêu cầu vẫn chờ (không "hết hiệu lực"); chủ quán duyệt sau → 200', q5d.status === 403 && q5d.code === 'HUY_DON_NGAY_TRUOC'
      && c5d.status === 200 && (await don(o5d.id)).status === 'cancelled', `${moTa(q5d)} ${moTa(c5d)}`);
    await datAi('chu');
    const o5c = await donGiao('moi');
    const x5c = await xin(o5c, {}, tk.manager);
    await datAi('ql');
    const d5c = await duyetYC((await yc(o5c.id))[0]?.id, { pin_duyet: PDQ }, tk.manager);
    k('E5c quản lý gửi (Chỉ chủ quán) rồi Cài đặt đổi ql: quản lý duyệt yêu cầu CỦA MÌNH → 403 TU_DUYET; đơn completed', x5c.status === 200 && d5c.status === 403
      && d5c.code === 'TU_DUYET' && (await don(o5c.id)).status === 'completed', `${moTa(x5c)} ${moTa(d5c)}`);
    await datAi('chu');

    // E9c kết quả cho người xin: chỉ yêu cầu CỦA MÌNH, số hoàn đọc ở sổ
    const ttQ3 = await goi('GET', '/viec/tom-tat', null, tk.manager);
    k('E9c tóm tắt nhân viên: ket_qua có yêu cầu của mình — đã duyệt (75.000, tiền mặt, người duyệt), từ chối (lý do), hết hạn, hết hiệu lực', kq(y1?.id)?.trang_thai === 'duyet'
      && kq(y1?.id)?.so_tien === 75000 && kq(y1?.id)?.cach_hoan === 'tien_mat' && kq(y1?.id)?.nguoi_xu_ly === nguoi.owner.username && kq(y8?.id)?.trang_thai === 'tu_choi'
      && kq(y8?.id)?.ly_do_tu_choi === 'khách chưa nhận tiền' && kq(y8b?.id)?.trang_thai === 'het_han' && kq(yHet?.id)?.trang_thai === 'het_hieu_luc', J(ttNV.ket_qua));
    k('E9d tóm tắt quản lý: ket_qua KHÔNG có yêu cầu của nhân viên (chỉ của mình — yêu cầu E5c)', !(ttQ3.ket_qua || []).some((d) => [y1?.id, y8?.id, y8b?.id].map(Number).includes(d.id))
      && Array.isArray(ttQ3.ket_qua), J(ttQ3.ket_qua));
    await quyenNV(false);
  }

  // E9e lời kết quả ở dải báo (ViecNoi.jsx loiKetQua — hàm thuần, chép ra chạy)
  {
    const nguon = doc(path.join(CLIENT, 'components', 'ViecNoi.jsx'));
    const ham = (/export const loiKetQua = \(d\) => \{[\s\S]*?\n\};/.exec(nguon) || [''])[0].replace('export ', '');
    const cachHoan = (/const CACH_HOAN = \{[^\n]*\};/.exec(nguon) || [''])[0];
    let f = null;
    try { f = new Function(`${cachHoan}\n${ham}\nreturn loiKetQua;`)(); } catch (e) { f = null; }
    const a = f?.({ trang_thai: 'duyet', ma_cuoi: 'ORD-1', nguoi_xu_ly: 'chu', cach_hoan: 'chuyen_khoan', so_tien: 75000 }) || '';
    const b = f?.({ trang_thai: 'het_hieu_luc', ma_cuoi: 'ORD-2', ly_do_tu_choi: 'Tài xế đã lấy hàng' }) || '';
    const c = f?.({ trang_thai: 'het_han', ma_cuoi: 'ORD-3' }) || '';
    k('E9e dải báo người xin: duyệt → "chu đã duyệt huỷ — hoàn chuyển khoản 75.000đ"; hết hiệu lực → lý do; hết hạn → "đơn giữ nguyên"', /chu đã duyệt huỷ — hoàn chuyển khoản 75\.000đ/.test(a)
      && /hết hiệu lực — Tài xế đã lấy hàng/.test(b) && /hết hạn.*đơn giữ nguyên/.test(c), `${a} | ${b} | ${c}`);
  }

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  sv.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('✗ BÀI SẬP: ' + (e.stack || e.message)); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
