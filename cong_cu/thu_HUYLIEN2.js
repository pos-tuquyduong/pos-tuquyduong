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
async function dungHop() {
  const tep = path.join(CLIENT, 'components', 'HopHuyDon.jsx');
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx,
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
      export const giaoHangApi = { huyChuyen: async (id, lyDo) => { T.goi.push(['chuyen', id, lyDo]); const e = T.loiChuyen.shift(); if (e) throw e; return { ok: true }; } };`,
    'thongBaoKho.js': `const T = globalThis.__HL; export const baoXong = (m) => T.bao.push(['xong', m]); export const baoLoi = (a, b) => T.bao.push(['loi', a + ' ' + (b || '')]);
      export const baoLoiTu = (a, e) => T.bao.push(['loi', a + ' ' + (e && e.message)]); export const lyDoLoi = (e) => (e && e.message) || '';`,
    'ngayVN': 'export const ngayVN = () => "2026-12-08";',
    'HoiPin': 'export default function HoiPin() { return null; }',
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
  const lam = async (props) => {
    const khe = [];
    const ve = () => { H.s = khe; H.i = 0; H.fx = []; const c = mo.exports.default(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve(); await doi(); await doi();
    const xem = () => { const c = ve(); return { cay: c, chu: chu(c), nut: duyet(c, (e) => e.type === 'button'), o: duyet(c, (e) => e.type === 'input'),
      pin: duyet(c, (e) => typeof e.type === 'function' && /^HoiPin/.test(e.type.name))[0] || null }; };
    const bam = async (re) => { const n = xem().nut.find((e) => re.test(chu(e.props.children))); if (!n || n.props.disabled) return false; await n.props.onClick(); await doi(); await doi(); return true; };
    const go = async (v) => { const o = xem().o[0]; if (!o) return false; o.props.onChange({ target: { value: v } }); await doi(); return true; };
    return { xem, bam, go };
  };
  return { T, mo: mo.exports, lam };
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
    const txGia = { queryOne: (sql, a) => db.queryOne(sql, a) };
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
    await db.run('DELETE FROM pos_nang_cap WHERE so = 75').catch(() => {});
    const kq = await require(path.join(MAY_CHU, 'nang_cap', 'chay.js')).chayNangCap({ beginTransaction: db.beginTransaction, query: db.query }).catch((e) => ({ hong: e.message }));
    noiLai();
    const o = await ban(null);
    await db.run("INSERT INTO pos_hoan_tien_mat (order_id, so_tien, ly_do_ma, ly_do, nguoi, luc) VALUES (?, 1000, 'khac', 'cũ', 'thu', ?)", [o.id, getNow()]).catch(() => {});
    const cach = (await so_(o.id))[0]?.cach;
    k('C10 bước 075 chạy lại không lỗi; dòng cũ (không ghi cách) = tien_mat', !kq?.hong && cach === 'tien_mat', `${kq?.hong || ''} cach=${cach}`);
  }

  // ═══ B · hộp Huỷ đơn (màn) ═══
  muc('[B] Hộp Huỷ đơn THẬT — mở đúng nhánh, lý do gõ một lần, chuỗi huỷ chuyến + huỷ đơn, hoàn ngoài máy (B2)');
  let hop = null;
  try { hop = await dungHop(); } catch (e) { k('B0 dựng HopHuyDon.jsx', false, e.message.slice(0, 200)); }
  if (hop) {
    const { T, mo, lam } = hop;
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
      k('B6 nhân viên / quản lý: "Đơn giao khách chưa có tài khoản — báo chủ quán", không nút huỷ / hoàn', /báo chủ quán/.test(x.chu)
        && !x.nut.some((n) => /Huỷ đơn|hoàn tiền ngoài máy/.test(J(n.props.children))), x.chu.slice(0, 200));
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
      chay = new Function('setDamageForm', 'setShowDamageModal', 'giaDaTra', 'setHuyDon', 'ordersApi', 'baoLoiTu',
        `${hOpen}\n${hSuCo}\nreturn { openDamageModal, moSuCoTuHuy };`)((f) => { vet.form = f; }, () => { vet.mo++; }, (it) => it?.unit_price || 0,
        (x) => vet.huy.push(x), { get: async (id) => { vet.get.push(id); return { id, code: 'ORD-9', items: [{ id: 1, product_code: 'SP1', quantity: 2, unit_price: 30000, dong_cha_id: null }] }; } },
        () => {});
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

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  sv.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('✗ BÀI SẬP: ' + (e.stack || e.message)); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
