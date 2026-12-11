#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DON-THU-2 — nút "Đánh dấu đơn thử" (chỉ chủ quán + PIN chủ quán): PUT /api/pos/orders/:id/don-thu { pin }.
 *  Đơn thử đi CHÍNH đường huỷ (huyDonTrongGiaoDich, thu: true): ví / điểm / voucher / gói / thẻ / kho trả như huỷ; tiền mặt / CK coi như
 *  CHƯA TỪNG BÁN (không vào ví, không ra két — chủ quán Câu 1, 10.12); không tính doanh thu / báo cáo / Đối soát; phí Ahamove đã chạy giữ,
 *  dòng riêng "Phí giao đơn thử"; tiền qua cổng thanh toán → chặn (dùng Huỷ); App thấy "Đã huỷ" (Câu 2).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_DONTHU2.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/DON-THU-2/dot_bien.py).
 *  Khuôn thu_HUY1.js: database.js thật + libsql thật trên kho TẠM, SX giả. Thẻ giao dựng THẲNG bằng INSERT pos_giao_chuyen (không gọi Ahamove).
 *  Số mong đợi viết TAY theo giá cài sẵn (25.000 / 20.000 / 50.000) — không chép công thức của code (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_donthu2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');   // phần màn: bản sao đột biến mang client/src cạnh server/

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_donthu2_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const PIN = '5173';

// ── Màn THẬT (DonThu.jsx + DanhSachDon.jsx) dựng bằng esbuild, chạy với bộ hook tối giản (khuôn thu_HUYLIEN2.js dungHop) ──
async function dungMan() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0 };
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }),
    useState(d) { const i = H.i++; if (!(i in H.s)) H.s[i] = { v: d }; const o = H.s[i]; o.set = o.set || ((x) => { o.v = typeof x === 'function' ? x(o.v) : x; }); return [o.v, o.set]; } };
  R.jsxs = R.jsx;
  const T = globalThis.__DT2 = { R, goi: [] };
  const vo = { react: 'module.exports = globalThis.__DT2.R;', 'react/jsx-runtime': 'module.exports = globalThis.__DT2.R;',
    'utils/api': "export const ordersApi = { danhDauThu: async (id, pin) => { globalThis.__DT2.goi.push([id, pin]); return { message: 'Đã đánh dấu đơn thử', hoan: { tai_khoan: 0 } }; } };",
    HoiPin: 'export default function HoiPin() { return null; }', 'utils/ngayVN': 'export const hienNgayGio = (s) => "NG:" + s;',
    'lucide-react': 'export const Eye = () => null; export const Trash2 = () => null;', 'utils/diaChi': 'export const diaChiHien = () => "";' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || p.endsWith('/' + kk) || p.endsWith('/' + kk + '.js') || p.endsWith('/' + kk + '.jsx'));
  const js = (f) => JSON.stringify(f);
  const kq = await esbuild.build({ stdin: { resolveDir: GOC, loader: 'js', contents: `export { NutDonThu, NhanDonThu, DongPhiGiaoThu, DongDonThuKet } from ${js(path.join(CLIENT, 'components', 'DonThu.jsx'))};
      export { default as DanhSachDon } from ${js(path.join(CLIENT, 'pages', 'Orders', 'DanhSachDon.jsx'))};` },
  bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
  plugins: [{ name: 'vo', setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
    b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
  } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const chu = (x) => (Array.isArray(x) ? x.map(chu).join('') : typeof x === 'string' || typeof x === 'number' ? String(x) : x && typeof x === 'object' && x.props ? chu(x.props.children) : '');
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  const ve = (C, props) => { const khe = []; const lai = () => { H.s = khe; H.i = 0; return C(props); }; lai(); return lai; };
  return { T, m: mo.exports, chu, duyet, ve };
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
  for (const r of ['orders', 'wallets', 'reports']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const gh = require(path.join(MAY_CHU, 'utils', 'giaoHang.js'));
  const donApp = require(path.join(MAY_CHU, 'utils', 'donApp.js'));
  const { layDiemKhach } = require(path.join(MAY_CHU, 'utils', 'diemKhach.js'));   // chính hàm GET /api/kh/diem trả `history` cho App
  const batBien = require(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'));
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const tk = {};
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  tk.owner = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  for (const v of ['manager', 'staff']) {
    const id = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['dt2_' + v, 'dt2_' + v, v])).lastInsertRowid);
    tk[v] = jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  }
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
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0']]) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
  const GIA = [25000, 20000, 50000];
  for (const [i, g] of GIA.entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp[i].id]);
  const mon = (i, sl = 1) => ({ product_id: sp[i].id, sx_product_type: sp[i].sx_product_type, sx_product_id: sp[i].sx_product_id, quantity: sl });
  let soSdt = 0;
  const sdtMoi = () => '0936' + String(700000 + (++soSdt));
  const ban = async (body) => {
    const r = await goi('POST', '/orders', { customer_name: 'Khách DT2', ...body });
    if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
    return r.order;
  };
  const khach = (sdt) => (sdt ? { customer_phone: sdt } : {});
  const tienMat = (sdt, i = 0) => ban({ ...khach(sdt), items: [mon(i)], payment_method: 'cash', cash_amount: GIA[i] });
  const chuyenKhoan = (sdt, i = 1) => ban({ ...khach(sdt), items: [mon(i)], payment_method: 'transfer', transfer_amount: GIA[i] });
  const traVi = (sdt, i = 0) => ban({ customer_phone: sdt, items: [mon(i)], payment_method: 'balance', balance_amount: GIA[i] });
  const nap = async (sdt, tien) => {
    const r = await goi('POST', '/wallets/topup', { phone: sdt, amount: tien, customer_name: 'Khách DT2', payment_method: 'cash' });
    if (r.status !== 200) throw new Error('không nạp được ví: ' + moTa(r));
  };
  const vi = (sdt) => so('SELECT COALESCE((SELECT balance FROM pos_wallets WHERE phone = ?), 0)', [sdt]);
  const dongHoan = (id) => db.query("SELECT customer_phone, amount, payment_method FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund' ORDER BY id", [id]);
  const hoanTM = (id) => db.query('SELECT * FROM pos_hoan_tien_mat WHERE order_id = ?', [id]);
  const don = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const thu = (id, pin = PIN, the = tk.owner) => goi('PUT', `/orders/${id}/don-thu`, { pin }, the);
  const huy = (id, body = { ly_do_ma: 'pha_nham' }, the = tk.manager) => goi('PUT', `/orders/${id}/cancel`, body, the);
  const laThu = async (id) => { const o = await don(id); return o.status === 'cancelled' && o.huy_ly_do_ma === 'don_thu'; };
  const conNguyen = async (id) => (await don(id)).status === 'completed';
  const homNay = getNow().slice(0, 10);
  const datPin = async () => db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)`,
    [await bcrypt.hash(PIN, 4), getNow()]);
  const sai = () => so('SELECT sai FROM pos_pin_chu_quan WHERE id = 1');

  // ═══ D · không tính doanh thu / báo cáo / Đối soát (chạy ĐẦU: kho còn sạch cho bất biến D6) ═══
  muc('[D] Đơn thử ra khỏi két, sổ CK, "huỷ — hoàn vào tài khoản", báo cáo (ngày / tuần / tháng) — số sau đánh dấu = số trước khi tạo đơn');
  await datPin();
  const kyTuan = doiSoat.tinhKy('tuan', homNay), kyThang = doiSoat.tinhKy('thang', homNay);
  const soLieu = async () => {
    const th = await doiSoat.tongHop(homNay, homNay);
    const tuan = await doiSoat.tongHop(kyTuan.tu, kyTuan.den), thang = await doiSoat.tongHop(kyThang.tu, kyThang.den);
    const ss = await doiSoat.soSach(homNay, homNay);
    const q = `from=${homNay}&to=${homNay}`;
    const [daily, sales, staff, disc] = [await goi('GET', `/reports/daily?date=${homNay}`), await goi('GET', `/reports/sales?${q}`),
      await goi('GET', `/reports/staff?${q}`), await goi('GET', `/reports/discounts?${q}`)];
    const cong = (ds, f) => (ds || []).reduce((s, x) => s + Number(x[f] || 0), 0);
    const dongNv = Object.values(staff).filter((x) => x && typeof x === 'object');   // /reports/staff trả MẢNG (goi trải thành khoá 0, 1, … + status)
    return {
      tm_ban: th.tien_mat.ban, tm_thu_no: th.tien_mat.thu_no, tm_tra_ra: th.tien_mat.tra_ra, ck_ban: th.chuyen_khoan.ban, ck_tra_ra: th.chuyen_khoan.tra_ra,
      hoan_tk: th.huy_don.hoan_tai_khoan, tuan_tm: tuan.tien_mat.rong, tuan_ck: tuan.chuyen_khoan.rong, thang_tm: thang.tien_mat.rong, thang_ck: thang.chuyen_khoan.rong,
      tuan_hoan_tk: tuan.huy_don.hoan_tai_khoan, thang_hoan_tk: thang.huy_don.hoan_tai_khoan,
      ss_tm: ss.tien_vao.tien_mat, ss_ck: ss.tien_vao.chuyen_khoan,
      bc_tong_don: Number(daily.order_stats?.total_orders || 0), bc_don_huy: Number(daily.order_stats?.cancelled_orders || 0),
      ky_so_don: cong(sales.sales, 'order_count'), ky_tong_don: Number(sales.totals?.total_orders || 0),
      nv_so_don: cong(dongNv, 'order_count'), nv_don_huy: cong(dongNv, 'cancelled_count'),
      ma_so_don: cong(disc.by_date, 'order_count'), ma_co_giam: Number(disc.summary?.total_orders_with_discount || 0),
      thu_so: th.huy_don.don_thu?.so_don, thu_tm: th.huy_don.don_thu?.tien_mat, thu_ck: th.huy_don.don_thu?.chuyen_khoan,
    };
  };
  // D6 bất biến của bộ giả lập — chạy sau nhóm D và lại sau nhóm B (ví mẹ / gói / thẻ)
  const batBienCa = async (ma, sau) => {
    for (const ten of Object.keys(batBien.BAT_BIEN)) {
      imLang();
      const lech = await batBien.BAT_BIEN[ten]((sql, a = []) => db.query(sql, a), { thuc: true }).catch((e) => ['SẬP ' + e.message]);
      noiLai();
      k(`${ma} bất biến ${ten} không lệch sau khi đánh dấu ${sau}`, lech.length === 0, lech.slice(0, 2).join(' | '));
    }
  };
  {
    const sX = sdtMoi(), sY = sdtMoi(), sZ = sdtMoi(), sN = sdtMoi();
    await nap(sZ, 100000);
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, is_active, usage_limit, used_count) VALUES ('DT2D', 'fixed', 5000, 1, 0, 0)");
    const t0 = await soLieu();
    const X = await ban({ items: [mon(2)], payment_method: 'cash', cash_amount: 45000, discount_code: 'DT2D' });   // khách lẻ tiền mặt 50.000 − mã 5.000
    const Xb = await tienMat(sX, 0);                        // có TK tiền mặt 25.000
    const Y = await chuyenKhoan(sY, 1);                     // CK tay 20.000
    const Z = await traVi(sZ, 0);                           // ví 25.000
    const N = await ban({ customer_phone: sN, items: [mon(0)], payment_method: 'combined', cash_amount: 10000, debt_amount: 15000 });
    const traNo = await goi('POST', `/orders/${N.id}/pay-debt`, { amount: 5000, payment_method: 'cash' });
    const t1 = await soLieu();
    k('D0 (đối chứng) tạo đơn làm số đổi: tiền mặt bán +80.000, thu nợ +5.000, CK bán +20.000, báo cáo ngày +5 đơn, đơn có giảm +1',
      t1.tm_ban - t0.tm_ban === 80000 && t1.tm_thu_no - t0.tm_thu_no === 5000 && t1.ck_ban - t0.ck_ban === 20000 && t1.bc_tong_don - t0.bc_tong_don === 5
      && t1.ma_co_giam - t0.ma_co_giam === 1 && traNo.status === 200, J({ t0, t1, no: moTa(traNo) }));
    const kq = [];
    for (const o of [X, Xb, Y, Z, N]) kq.push(await thu(o.id));
    k('D-a đánh dấu năm đơn (tiền mặt khách lẻ / có TK, CK tay, ví, nợ đã thu một phần) → 200 cả năm', kq.every((r) => r.status === 200), kq.map(moTa).join(' / '));
    const t2 = await soLieu();
    const bang = (ten, khoa) => k(ten, t2[khoa] === t0[khoa], `${khoa}: trước ${t0[khoa]} · có đơn ${t1[khoa]} · sau đánh dấu ${t2[khoa]}`);
    bang('D2 két ngày: "bán" tiền mặt không gồm đơn thử (khách lẻ 45.000 + có TK 25.000 + phần trả ngay 10.000 của đơn nợ)', 'tm_ban');
    bang('D2b két ngày: "trả ra" tiền mặt không đổi (đơn thử không ghi khoản hoàn tiền mặt khách lẻ)', 'tm_tra_ra');
    bang('D3 sổ CK ngày: đơn thử CK tay 20.000 không vào "bán"', 'ck_ban');
    bang('D3b sổ CK ngày: "trả ra" CK không đổi', 'ck_tra_ra');
    bang('D8 thu nợ tiền mặt 5.000 của đơn thử ra khỏi két', 'tm_thu_no');
    bang('D4 "Huỷ đơn — hoàn vào tài khoản" không gồm phần ví 25.000 của đơn thử', 'hoan_tk');
    bang('D5 két tuần (tiền mặt ròng) như trước khi có đơn thử', 'tuan_tm');
    bang('D5b sổ CK tuần như trước', 'tuan_ck');
    bang('D5c két tháng như trước', 'thang_tm');
    bang('D5d sổ CK tháng như trước', 'thang_ck');
    bang('D5e "hoàn vào tài khoản" tuần như trước', 'tuan_hoan_tk');
    bang('D5f "hoàn vào tài khoản" tháng như trước', 'thang_hoan_tk');
    bang('D9 Báo cáo sổ sách: tiền vào tiền mặt không gồm đơn thử', 'ss_tm');
    bang('D9b Báo cáo sổ sách: tiền vào CK không gồm đơn thử', 'ss_ck');
    bang('D1 báo cáo ngày: tổng số đơn không gồm đơn thử', 'bc_tong_don');
    bang('D1b báo cáo ngày: số đơn huỷ không gồm đơn thử', 'bc_don_huy');
    bang('D7 bán theo kỳ: số đơn từng kỳ (sales[].order_count) không gồm đơn thử', 'ky_so_don');
    bang('D7b bán theo kỳ: tổng số đơn (totals.total_orders) không gồm đơn thử', 'ky_tong_don');
    bang('D7c theo nhân viên: số đơn không gồm đơn thử', 'nv_so_don');
    bang('D7d theo nhân viên: số đơn huỷ không gồm đơn thử', 'nv_don_huy');
    bang('D7e mã giảm theo ngày: số đơn không gồm đơn thử', 'ma_so_don');
    bang('D7f mã giảm tổng quan: số đơn có giảm không gồm đơn thử', 'ma_co_giam');
    // E · tiền mặt / CK không vào ví, không ra két
    k('E1 khách có TK trả tiền mặt 25.000 → ví KHÔNG đổi (0), không dòng hoàn', (await vi(sX)) === 0 && (await dongHoan(Xb.id)).length === 0,
      `ví ${await vi(sX)} ${J(await dongHoan(Xb.id))}`);
    k('E1b khách có TK trả CK 20.000 → ví không đổi (0)', (await vi(sY)) === 0, `ví ${await vi(sY)}`);
    k('E2 khách lẻ tiền mặt 45.000 → KHÔNG có dòng pos_hoan_tien_mat; trả về hoan.tien_mat = 0, tai_khoan = 0', (await hoanTM(X.id)).length === 0
      && kq[0].hoan?.tien_mat === 0 && kq[0].hoan?.tai_khoan === 0, `${J(await hoanTM(X.id))} ${J(kq[0].hoan)}`);
    k('B1 đơn trả ví 25.000 → ví về 100.000, đúng một dòng hoàn 25.000; trả về hoan.tai_khoan = 25.000', (await vi(sZ)) === 100000
      && (await dongHoan(Z.id)).length === 1 && Number((await dongHoan(Z.id))[0]?.amount) === 25000 && kq[3].hoan?.tai_khoan === 25000,
    `ví ${await vi(sZ)} ${J(await dongHoan(Z.id))} ${J(kq[3].hoan)}`);
    k('E3 đơn nợ đã thu một phần (10.000 + 5.000 tiền mặt) → ví không đổi', (await vi(sN)) === 0, `ví ${await vi(sN)}`);
    // D10 quy tắc đối soát (LUAT §5): dòng riêng "đơn thử tạo trong kỳ" — số tính tay: tiền mặt 45.000 + 25.000 + (10.000 + 5.000 thu nợ) = 85.000; CK 20.000
    k('D10 Đối soát huy_don.don_thu: trước khi đánh dấu không đổi; sau đánh dấu +5 đơn, tiền mặt +85.000, CK +20.000', t1.thu_so === t0.thu_so
      && t1.thu_tm === t0.thu_tm && t1.thu_ck === t0.thu_ck && t2.thu_so - t1.thu_so === 5 && t2.thu_tm - t1.thu_tm === 85000 && t2.thu_ck - t1.thu_ck === 20000,
    J({ t0: [t0.thu_so, t0.thu_tm, t0.thu_ck], t1: [t1.thu_so, t1.thu_tm, t1.thu_ck], t2: [t2.thu_so, t2.thu_tm, t2.thu_ck] }));
    const traZ = await db.query("SELECT amount FROM pos_balance_transactions WHERE order_id = ? AND type = 'purchase'", [Z.id]);
    k('F2b sổ ví chỉ THÊM dòng: dòng trả đơn (purchase −25.000) của đơn ví còn nguyên', traZ.length === 1 && Number(traZ[0].amount) === -25000, J(traZ));
    await batBienCa('D6', 'đơn thử');
    // K5 · đơn thường vẫn tính
    const t3 = await soLieu();
    await tienMat(sdtMoi(), 0);
    const t4 = await soLieu();
    k('K5 đơn thường (không đánh dấu) vẫn tính: tiền mặt bán +25.000, báo cáo ngày +1 đơn', t4.tm_ban - t3.tm_ban === 25000 && t4.bc_tong_don - t3.bc_tong_don === 1,
      J({ t3: [t3.tm_ban, t3.bc_tong_don], t4: [t4.tm_ban, t4.bc_tong_don] }));
  }

  // ═══ A · chỉ chủ quán + PIN chung ═══
  muc('[A] Chỉ chủ quán + PIN chủ quán (hàm chung kiemPinChuQuan, mã lỗi chung)');
  {
    await db.run('DELETE FROM pos_pin_chu_quan');
    const s = sdtMoi();
    await nap(s, 50000);
    const d = await traVi(s, 0);
    const a3 = await thu(d.id);
    k('A3 chưa đặt PIN → 400 CHUA_CO_PIN_CHU_QUAN, đơn còn completed', a3.status === 400 && a3.code === 'CHUA_CO_PIN_CHU_QUAN' && await conNguyen(d.id), moTa(a3));
    await datPin();
    const s0 = await sai();
    const a1 = await thu(d.id, PIN, tk.manager);
    const a1b = await thu(d.id, PIN, tk.staff);
    k('A1 quản lý (PIN đúng) → 403 CHI_CHU_QUAN; nhân viên → 403; đơn còn completed, ví không đổi, không tốn lượt PIN', a1.status === 403 && a1.code === 'CHI_CHU_QUAN'
      && a1b.status === 403 && await conNguyen(d.id) && (await vi(s)) === 25000 && (await sai()) === s0, `${moTa(a1)} / ${moTa(a1b)} sai ${s0}→${await sai()}`);
    const a2 = await thu(d.id, '0000');
    k('A2 chủ quán PIN sai → 400 PIN_CHU_QUAN_SAI, đếm sai +1; đơn còn completed, ví không đổi', a2.status === 400 && a2.code === 'PIN_CHU_QUAN_SAI'
      && (await sai()) === s0 + 1 && await conNguyen(d.id) && (await vi(s)) === 25000, `${moTa(a2)} sai ${await sai()}`);
    const a2b = await thu(d.id, '');
    k('A2b chủ quán không gửi PIN → 400 PIN_CHU_QUAN_SAI, đơn còn completed', a2b.status === 400 && a2b.code === 'PIN_CHU_QUAN_SAI' && await conNguyen(d.id), moTa(a2b));
    await db.run("UPDATE pos_pin_chu_quan SET sai = 5, khoa_den = '2999-01-01T00:00:00' WHERE id = 1");
    const a6 = await thu(d.id);
    k('A6 PIN đang khoá → 423 PIN_CHU_QUAN_KHOA (PIN đúng cũng không qua), đơn còn completed', a6.status === 423 && a6.code === 'PIN_CHU_QUAN_KHOA' && await conNguyen(d.id), moTa(a6));
    await datPin();
    const a4 = await thu(d.id);
    const o4 = await don(d.id);
    k('A4 chủ quán PIN đúng → 200, message "Đã đánh dấu đơn thử"; đơn cancelled, huy_ly_do_ma = don_thu, lý do "Đơn thử"', a4.status === 200 && /đơn thử/i.test(a4.message || '')
      && o4.status === 'cancelled' && o4.huy_ly_do_ma === 'don_thu' && o4.cancelled_reason === 'Đơn thử', `${moTa(a4)} ${o4.status} ${o4.huy_ly_do_ma} "${o4.cancelled_reason}"`);
    k('A4b ví về 50.000 (phần ví trả lại)', (await vi(s)) === 50000, `ví ${await vi(s)}`);
    const d5 = await tienMat(sdtMoi());
    const a5 = await huy(d5.id, { ly_do_ma: 'don_thu' }, tk.owner);
    const a5b = await goi('GET', '/orders/ly-do-huy', null, tk.manager);
    k('A5 nút Huỷ thường gửi ly_do_ma = don_thu → 400 LY_DO_BAT_BUOC (không lách qua Huỷ); danh sách lý do huỷ không có don_thu', a5.status === 400
      && a5.code === 'LY_DO_BAT_BUOC' && await conNguyen(d5.id) && !(a5b.data || []).some((x) => x.ma === 'don_thu') && (a5b.data || []).length === 5, `${moTa(a5)} ${J(a5b.data)}`);
    const a7 = await goi('PUT', '/orders/999999/don-thu', { pin: PIN });
    k('A7 đơn không có → 404', a7.status === 404, moTa(a7));
  }

  // ═══ B · trả như huỷ (cùng hàm) ═══
  muc('[B] Ví mẹ, điểm, voucher, gói, thẻ — trả như huỷ; [C] hàng về kho');
  {
    const me = sdtMoi(), con = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name, parent_phone) VALUES (?, ?, ?) ON CONFLICT(phone) DO UPDATE SET parent_phone = excluded.parent_phone', [con, 'Con', me]);
    await nap(me, 50000);
    const om = await ban({ customer_phone: con, parent_phone: me, items: [mon(0)], payment_method: 'combined', parent_balance_amount: 10000, cash_amount: 15000 });
    const b2 = await thu(om.id);
    k('B2 ví mẹ 10.000 + tiền mặt 15.000 → mẹ về 50.000; con KHÔNG nhận 15.000 tiền mặt (ví con 0)', b2.status === 200 && (await vi(me)) === 50000 && (await vi(con)) === 0,
      `${moTa(b2)} mẹ ${await vi(me)} con ${await vi(con)}`);

    const s = sdtMoi();
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, is_active, usage_limit, used_count) VALUES ('DT2GIAM', 'fixed', 5000, 1, 0, 0)");
    // voucher dựng tay như phatVoucher nguồn 'khach_moi' (dùng tối đa 1, không dòng điểm) — để bất biến I12 của D6b soát được
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, is_active, usage_limit, used_count) VALUES ('DT2VC', 'fixed', 3000, 1, 1, 1)");
    const d = await ban({ customer_phone: s, items: [mon(0)], payment_method: 'cash', cash_amount: 20000, discount_code: 'DT2GIAM' });
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, used_order_id, used_at, nguon) VALUES ('DT2VC', ?, 'used', ?, ?, ?, 'khach_moi')", [s, getNow(), d.id, getNow()]);
    const diem = await so("SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [d.id]);
    const dung = await so("SELECT used_count FROM pos_discount_codes WHERE code = 'DT2GIAM'");
    const diemTruoc = await so('SELECT COUNT(*) FROM pos_point_transactions WHERE order_id = ?', [d.id]);
    const idsTruoc = (await db.query('SELECT id FROM pos_point_transactions WHERE order_id = ? ORDER BY id', [d.id])).map((x) => x.id);
    const monTruoc = await so('SELECT COUNT(*) FROM pos_order_items WHERE order_id = ?', [d.id]);
    const b = await thu(d.id);
    k('B3 điểm earn của đơn bị trừ lại (tổng điểm đơn = 0), đúng một dòng trừ', b.status === 200 && diem > 0
      && (await so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE order_id = ?', [d.id])) === 0
      && (await so("SELECT COUNT(*) FROM pos_point_transactions WHERE order_id = ? AND type = 'adjust' AND points < 0", [d.id])) === 1, `${moTa(b)} earn ${diem}`);
    // J1b (Câu 2 — App không đổi): App đọc NGUYÊN lý do điểm (diemKhach.layDiemKhach → GET /api/kh/diem) → dòng trừ ghi như huỷ thường, không lộ "thử"
    const lsDiem = (await layDiemKhach(s)).history.filter((x) => Number(x.order_id) === Number(d.id) && Number(x.points) < 0);
    k('J1b App (/api/kh/diem): dòng trừ điểm của đơn thử ghi "Huỷ đơn …" như huỷ thường, không có chữ "thử"', lsDiem.length === 1
      && /^Huỷ đơn /.test(lsDiem[0].reason) && !/thử/i.test(lsDiem[0].reason), J(lsDiem.map((x) => x.reason)));
    k('B4 mã giảm trả một lượt (1 → 0); voucher về available, used_order_id = NULL; lượt mã voucher 1 → 0', dung === 1
      && (await so("SELECT used_count FROM pos_discount_codes WHERE code = 'DT2GIAM'")) === 0 && (await so("SELECT used_count FROM pos_discount_codes WHERE code = 'DT2VC'")) === 0
      && (await mot("SELECT status, used_order_id FROM pos_voucher_grants WHERE code = 'DT2VC'"))?.status === 'available',
    J(await mot("SELECT status, used_order_id FROM pos_voucher_grants WHERE code = 'DT2VC'")));
    const pb = await db.query("SELECT trang_thai FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang'", [d.id]);
    k('C1 hàng về kho: phiếu bán của đơn → huy (cùng huyPhieuBan của huỷ)', pb.length === 1 && pb[0].trang_thai === 'huy', J(pb));
    const idsSau = (await db.query('SELECT id FROM pos_point_transactions WHERE order_id = ? ORDER BY id', [d.id])).map((x) => x.id);
    k('F2 sổ điểm của đơn chỉ THÊM dòng (mọi dòng cũ còn nguyên, thêm đúng 1); dòng món của đơn còn nguyên', idsTruoc.every((x) => idsSau.includes(x))
      && idsSau.length === diemTruoc + 1 && (await so('SELECT COUNT(*) FROM pos_order_items WHERE order_id = ?', [d.id])) === monTruoc && !!(await don(d.id)),
    `${J(idsTruoc)} → ${J(idsSau)}`);
    k('E1c ví khách tiền mặt (có mã giảm) không đổi (0)', (await vi(s)) === 0, `ví ${await vi(s)}`);

    // gói: mua gói tiền mặt (đơn cũ) → lấy 2 ly từ gói → đánh dấu đơn lấy (trả lượt) → đánh dấu đơn mua (gói xoá, ví không nhận tiền mặt)
    const goiId = Number((await db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, package_items, is_active) VALUES ('GOI_DT2', 'Gói DT2', 100000, 'ly', 10, ?, 1)`,
      [J([{ sx_product_type: sp[0].sx_product_type, sx_product_id: sp[0].sx_product_id, code: sp[0].code, name: sp[0].name, qty: 10 }])])).lastInsertRowid);
    const sg = sdtMoi();
    const mg = await goi('POST', '/orders', { customer_phone: sg, customer_name: 'Khách DT2', items: [], package_buy: { package_id: goiId, total_qty: 10, pkg_qty: 1 },
      payment_method: 'cash', cash_amount: 100000 });
    const cp = await so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [mg.order?.id]);
    const lay = await goi('POST', '/orders', { customer_phone: sg, customer_name: 'Khách DT2', customer_package_id: cp,
      items: [{ ...mon(0, 2), from_package: true }], payment_method: 'cash', cash_amount: 0 });
    const giao0 = await so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [cp]);
    const b5 = await thu(lay.order?.id);
    k('B5 đánh dấu đơn LẤY từ gói (2 ly) → delivered_qty 2 → 0', mg.status === 200 && lay.status === 200 && giao0 === 2 && b5.status === 200
      && (await so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [cp])) === 0, `${moTa(mg)} ${moTa(lay)} ${giao0} ${moTa(b5)}`);
    const b6 = await thu(mg.order?.id);
    k('B6 đánh dấu đơn MUA gói (chưa lấy ly nào) → gói khách xoá như huỷ; ví KHÔNG nhận 100.000 tiền mặt', b6.status === 200
      && (await so('SELECT COUNT(*) FROM pos_customer_packages WHERE id = ?', [cp])) === 0 && (await vi(sg)) === 0, `${moTa(b6)} ví ${await vi(sg)}`);
    // thẻ hội viên
    const st = sdtMoi();
    const dt = await tienMat(st, 2);
    await db.run("INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at, created_by) VALUES (?, 1, 'Vàng', 50000, ?, ?, '2999-01-01T00:00:00', 'thu')",
      [st, dt.id, getNow()]);
    const b7 = await thu(dt.id);
    k('B7 đơn mua thẻ → dòng mua thẻ xoá như huỷ', b7.status === 200 && (await so('SELECT COUNT(*) FROM pos_membership_purchases WHERE order_id = ?', [dt.id])) === 0, moTa(b7));
    await batBienCa('D6b', 'đơn ví mẹ / mã / voucher / gói / thẻ');
  }

  // ═══ F · không xoá đơn, nhãn + ai / lúc nào ═══
  muc('[F] Không xoá đơn — còn trong danh sách với mã don_thu + ai đánh dấu, lúc nào; đánh dấu lần hai không ghi đè');
  {
    const s = sdtMoi();
    await nap(s, 30000);
    const d = await traVi(s, 0);
    await thu(d.id);
    const ds = await goi('GET', `/orders?date=${homNay}&limit=500`);
    const dong = (ds.orders || []).find((x) => Number(x.id) === Number(d.id));
    k('F1 GET /orders còn đơn: huy_ly_do_ma = don_thu, cancelled_by = chủ quán, cancelled_at = giờ VN hôm nay', !!dong && dong.huy_ly_do_ma === 'don_thu'
      && dong.cancelled_by === chu.username && String(dong.cancelled_at).slice(0, 10) === homNay && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(String(dong.cancelled_at)),
    J(dong && { m: dong.huy_ly_do_ma, b: dong.cancelled_by, a: dong.cancelled_at }));
    const ct = await goi('GET', `/orders/${d.id}`);
    k('F1b GET /orders/:id cùng ba trường', ct.huy_ly_do_ma === 'don_thu' && ct.cancelled_by === chu.username && !!ct.cancelled_at, J({ m: ct.huy_ly_do_ma, b: ct.cancelled_by }));
    const truoc = await don(d.id);
    await new Promise((r) => setTimeout(r, 1100));
    const f3 = await thu(d.id);
    const sau = await don(d.id);
    k('F3 đánh dấu lần hai → 400 DON_KHONG_HUY_DUOC; cancelled_by / cancelled_at không đổi; ví không đổi', f3.status === 400 && f3.code === 'DON_KHONG_HUY_DUOC'
      && sau.cancelled_at === truoc.cancelled_at && sau.cancelled_by === truoc.cancelled_by && (await vi(s)) === 30000, `${moTa(f3)} ${truoc.cancelled_at}→${sau.cancelled_at}`);
    // F4: yêu cầu "xin chủ quán duyệt huỷ" đang chờ của mục Việc → đánh dấu thử đóng nó (cùng dongYeuCauHuy của đường huỷ) — không còn duyệt huỷ được
    const d4 = await tienMat(null, 0);
    const yc = Number((await db.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, ma_cuoi, ly_do_ma, nguoi_xin, xin_luc, het_han) VALUES ('huy_hoan_ngoai_may', ?, 'DT2F4', 'pha_nham', 'dt2_manager', ?, ?)`,
      [d4.id, getNow(), addDaysToDateString(homNay, 1) + 'T23:00:00'])).lastInsertRowid);
    const f4 = await thu(d4.id);
    const y4 = await mot('SELECT trang_thai, nguoi_xu_ly FROM pos_yeu_cau WHERE id = ?', [yc]);
    k('F4 yêu cầu duyệt huỷ đang chờ → đánh dấu 200, yêu cầu het_hieu_luc (người xử lý = chủ quán)', f4.status === 200 && y4?.trang_thai === 'het_hieu_luc'
      && y4.nguoi_xu_ly === chu.username, `${moTa(f4)} ${J(y4)}`);
  }

  // ═══ G · giao Ahamove ═══
  muc('[G] Đơn giao — phí Ahamove đã chạy GIỮ, dòng riêng "Phí giao đơn thử"; chuyến còn ở Ahamove chặn; chuyến chưa gọi xe đóng');
  let soThe = 0;
  const theGiao = (orderId, trangThai, them = {}) => db.run(`INSERT INTO pos_giao_chuyen (order_id, ma_bao_phi, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, phi_khach, tao_luc,
    ma_ahamove, lay_hang_luc, xong_luc, phi_that, phi_huy) VALUES (?, ?, 'Người nhận', '0912000111', 'Số 1 Ngõ Gần', 'BIKE', ?, 0, ?, ?, ?, ?, ?, ?)`,
  [orderId, 'BPDT2' + (++soThe), trangThai, getNow(), them.ma ?? (['moi', 'dang_pha'].includes(trangThai) ? null : 'AHADT2' + soThe), them.lay ?? null, them.xong ?? null,
    them.phi ?? null, them.phiHuy ?? 0]);
  {
    const g0 = await doiSoat.tongHop(homNay, homNay);
    const o1 = await tienMat(sdtMoi(), 0);
    await theGiao(o1.id, 'xong', { lay: getNow(), xong: getNow(), phi: 30000 });
    const o4 = await tienMat(sdtMoi(), 0);
    await theGiao(o4.id, 'huy', { phiHuy: 10000 });
    const o3 = await tienMat(sdtMoi(), 0);
    await theGiao(o3.id, 'moi');
    const o2 = await tienMat(sdtMoi(), 0);
    await theGiao(o2.id, 'tim_xe');
    const oHuy = await tienMat(sdtMoi(), 0);
    await theGiao(oHuy.id, 'moi');
    const ok = await huy(oHuy.id, { ly_do_ma: 'pha_nham' });
    const r1 = await thu(o1.id), r4 = await thu(o4.id), r3 = await thu(o3.id), r2 = await thu(o2.id);
    const g1 = await doiSoat.tongHop(homNay, homNay);
    k('G1 chuyến đã giao xong (phí 30.000) → đánh dấu được; chuyến giữ "xong"; phí Ahamove thật vẫn +30.000 trong sổ phí giao', r1.status === 200
      && (await mot('SELECT trang_thai FROM pos_giao_chuyen WHERE order_id = ?', [o1.id]))?.trang_thai === 'xong' && g1.giao.phi_that - g0.giao.phi_that === 30000,
    `${moTa(r1)} phi_that +${g1.giao.phi_that - g0.giao.phi_that}`);
    k('G1b dòng riêng giao.don_thu: so_don +3 (ba đơn giao đã đánh dấu), phi +40.000 (30.000 chuyến đã chạy + 10.000 phí huỷ; chuyến chưa gọi xe 0)', g1.giao.don_thu?.phi - (g0.giao.don_thu?.phi ?? NaN) === 40000
      && g1.giao.don_thu?.so_don - (g0.giao.don_thu?.so_don ?? NaN) === 3, J({ g0: g0.giao.don_thu, g1: g1.giao.don_thu }));
    k('G4 chuyến đã huỷ có phí huỷ 10.000 → đánh dấu được, phí huỷ vẫn trong giao.phi_huy (+10.000)', r4.status === 200 && g1.giao.phi_huy - g0.giao.phi_huy === 10000,
      `${moTa(r4)} phi_huy +${g1.giao.phi_huy - g0.giao.phi_huy}`);
    const c3 = await mot('SELECT trang_thai, ly_do_huy, huy_luc FROM pos_giao_chuyen WHERE order_id = ?', [o3.id]);
    k('G3 chuyến chưa gọi xe → đóng (huy), lý do "Đơn thử", có giờ đóng', r3.status === 200 && c3?.trang_thai === 'huy' && c3.ly_do_huy === 'Đơn thử' && !!c3.huy_luc, `${moTa(r3)} ${J(c3)}`);
    k('G2 chuyến đang ở Ahamove (tìm xe) → 409 HUY_CHUYEN_TRUOC, đơn còn completed', r2.status === 409 && r2.code === 'HUY_CHUYEN_TRUOC' && await conNguyen(o2.id), moTa(r2));
    const maHuy = (g1.giao.don_huy || []).map((x) => x.code);
    k('G5 đơn thử KHÔNG nằm trong giao.don_huy; đơn giao huỷ thường VẪN nằm', ok.status === 200 && ![o1, o3, o4].some((o) => maHuy.includes(o.code)) && maHuy.includes(oHuy.code),
      `${moTa(ok)} ${J(maHuy)}`);
    // K7: đơn giao khách lẻ đã trả tiền mặt → Huỷ bị chặn (hoàn ngoài máy), đánh dấu thử được, không ghi khoản hoàn
    const o7 = await tienMat(null, 0);
    await theGiao(o7.id, 'moi');
    const h7 = await huy(o7.id, { ly_do_ma: 'pha_nham' });
    const r7 = await thu(o7.id);
    k('K7 đơn giao khách lẻ đã trả tiền mặt: Huỷ (quản lý) → 409 GIAO_KHONG_TAI_KHOAN; đánh dấu thử → 200, không dòng hoàn tiền mặt', h7.status === 409
      && h7.code === 'GIAO_KHONG_TAI_KHOAN' && r7.status === 200 && (await hoanTM(o7.id)).length === 0, `${moTa(h7)} / ${moTa(r7)}`);
  }

  // ═══ H · chặn tiền qua cổng thanh toán ═══
  muc('[H] Tiền khách vào tài khoản ngân hàng qua cổng (payOS / SePay / Tingee) → chặn, dùng Huỷ');
  {
    const phien = (orderId, cach, nguon) => db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, con_lai, cach, trang_thai, het_han, order_id, nguon, nguoi_tao, tao_luc, luc_chot)
      VALUES ('{}', 20000, NULL, 0, 20000, ?, 'da_thu', ?, ?, ?, 'thu', ?, ?)`, [cach, getNow(), orderId, nguon, getNow(), getNow()]);
    for (const nguon of ['payos', 'sepay', 'tingee']) {
      const s = sdtMoi();
      const o = await chuyenKhoan(s, 1);
      await phien(o.id, 'ck_tay', nguon);
      const r = await thu(o.id);
      k(`H1 phiên chốt qua cổng ${nguon} → 409 DON_THU_TIEN_CONG; đơn còn completed, ví không đổi`, r.status === 409 && r.code === 'DON_THU_TIEN_CONG'
        && await conNguyen(o.id) && (await vi(s)) === 0, moTa(r));
    }
    const o3 = await chuyenKhoan(sdtMoi(), 1);
    await phien(o3.id, 'payos', 'tay');
    const r3 = await thu(o3.id);
    k('H3 phiên QR cổng (cach payos) chốt bằng xác nhận tay → 409 DON_THU_TIEN_CONG', r3.status === 409 && r3.code === 'DON_THU_TIEN_CONG' && await conNguyen(o3.id), moTa(r3));
    const o2 = await chuyenKhoan(sdtMoi(), 1);
    await phien(o2.id, 'ck_tay', 'tay');
    const r2 = await thu(o2.id);
    k('H2 phiên CK tay (QR tĩnh) xác nhận tay → cho đánh dấu (200)', r2.status === 200 && await laThu(o2.id), moTa(r2));
    const o5 = await tienMat(sdtMoi(), 0);
    await phien(o5.id, 'tien_mat', 'tien_mat');
    const r5 = await thu(o5.id);
    k('H4 phiên tiền mặt → cho đánh dấu (200)', r5.status === 200, moTa(r5));
    const hh = await huy(o3.id, { ly_do_ma: 'pha_nham' }, tk.owner);
    k('H5 đơn QR cổng bị chặn đánh dấu vẫn Huỷ được (200)', hh.status === 200, moTa(hh));
    // H6 (soát vòng 1): đơn đã ĐỀN tiền (báo sự cố "Hoàn tiền") → chặn. Số tính tay nếu không chặn: ví 25.000 + tiền mặt 25.000, đền 10.000 → hoàn
    // trừ đền trên tổng 50.000 = 40.000, phần ví 25.000 trả đủ, phần tiền mặt bỏ → khách lời 10.000 trên đơn "chưa bán".
    const den = (orderId, action, tien) => db.run(`INSERT INTO pos_damage_logs (order_id, order_code, product_code, product_name, quantity, reason, action, refund_amount,
      processed_by_name, created_at) VALUES (?, 'DT2', 'X', 'X', 1, 'damaged', ?, ?, 'thu', ?)`, [orderId, action, tien, getNow()]);
    const s6 = sdtMoi();
    await nap(s6, 25000);
    const o6 = await ban({ customer_phone: s6, items: [mon(2)], payment_method: 'combined', balance_amount: 25000, cash_amount: 25000 });
    await den(o6.id, 'refund', 10000);
    const r6 = await thu(o6.id);
    k('H6 đơn đã đền 10.000 → 409 DON_THU_DA_DEN; đơn còn completed, ví không đổi (0)', r6.status === 409 && r6.code === 'DON_THU_DA_DEN' && await conNguyen(o6.id)
      && (await vi(s6)) === 0, `${moTa(r6)} ví ${await vi(s6)}`);
    const h6 = await huy(o6.id, { ly_do_ma: 'pha_nham' }, tk.owner);
    k('H6b đơn đã đền vẫn Huỷ được: ví +40.000 (50.000 − 10.000 đền)', h6.status === 200 && (await vi(s6)) === 40000, `${moTa(h6)} ví ${await vi(s6)}`);
    // H6c (soát lần 3): vế CHUYỂN KHOẢN của "có tiền ngoài ví" — ví 25.000 + CK 25.000, đền 10.000 → chặn
    const s6c = sdtMoi();
    await nap(s6c, 25000);
    const o6c = await ban({ customer_phone: s6c, items: [mon(2)], payment_method: 'combined', balance_amount: 25000, transfer_amount: 25000 });
    await den(o6c.id, 'refund', 10000);
    const r6c = await thu(o6c.id);
    k('H6c đơn ví 25.000 + CK 25.000 đã đền 10.000 → 409 DON_THU_DA_DEN; đơn còn completed, ví 0', r6c.status === 409 && r6c.code === 'DON_THU_DA_DEN'
      && await conNguyen(o6c.id) && (await vi(s6c)) === 0, `${moTa(r6c)} ví ${await vi(s6c)}`);
    const o9 = await tienMat(sdtMoi(), 0);
    await den(o9.id, 'remake', 0);
    const r9 = await thu(o9.id);
    k('K9 sự cố "làm lại" (không đền tiền) → vẫn đánh dấu được (200)', r9.status === 200 && await laThu(o9.id), moTa(r9));
    // K10 (soát vòng 2): đơn CHỈ trả ví đã đền → phần đền trừ vào ví (như Huỷ) — không có lỗ → KHÔNG chặn. Tính tay: ví 25.000 − đền 10.000 = 15.000
    const s10 = sdtMoi();
    await nap(s10, 25000);
    const o10 = await traVi(s10, 0);
    await den(o10.id, 'refund', 10000);
    const r10 = await thu(o10.id);
    k('K10 đơn chỉ trả ví 25.000 đã đền 10.000 → đánh dấu 200, ví +15.000', r10.status === 200 && await laThu(o10.id) && (await vi(s10)) === 15000, `${moTa(r10)} ví ${await vi(s10)}`);
    // K12 (soát lần 3): ví MẸ không phải tiền ngoài ví — đơn trả toàn ví mẹ 25.000 đã đền 10.000 → không chặn. Tính tay: mẹ +15.000 (25.000 − 10.000)
    const me12 = sdtMoi(), con12 = sdtMoi();
    await db.run('INSERT INTO pos_customers (phone, name, parent_phone) VALUES (?, ?, ?) ON CONFLICT(phone) DO UPDATE SET parent_phone = excluded.parent_phone', [con12, 'Con', me12]);
    await nap(me12, 25000);
    const o12 = await ban({ customer_phone: con12, parent_phone: me12, items: [mon(0)], payment_method: 'combined', parent_balance_amount: 25000 });
    await den(o12.id, 'refund', 10000);
    const r12 = await thu(o12.id);
    k('K12 đơn trả toàn ví mẹ 25.000 đã đền 10.000 → đánh dấu 200, ví mẹ +15.000', r12.status === 200 && await laThu(o12.id) && (await vi(me12)) === 15000,
      `${moTa(r12)} mẹ ${await vi(me12)}`);
    // H7 (soát vòng 2): đơn MUA GÓI đã lấy lượt + trả trộn ví / tiền mặt → chặn. Tính tay nếu không chặn: gói 100.000 = ví 40.000 + tiền mặt 60.000, lấy 5/10
    // → hoàn = 100.000 − 50.000 đã dùng = 50.000, phần ví 40.000 trả đủ, tiền mặt bỏ → khách được 5 ly không mất đồng nào.
    const goi7 = Number((await db.run(`INSERT INTO pos_packages (code, name, price, unit, total_qty, package_items, is_active) VALUES ('GOI_DT2H7', 'Gói DT2 H7', 100000, 'ly', 10, ?, 1)`,
      [J([{ sx_product_type: sp[0].sx_product_type, sx_product_id: sp[0].sx_product_id, code: sp[0].code, name: sp[0].name, qty: 10 }])])).lastInsertRowid);
    const muaGoi = async (sdt, tra) => {
      const r = await goi('POST', '/orders', { customer_phone: sdt, customer_name: 'Khách DT2', items: [], package_buy: { package_id: goi7, total_qty: 10, pkg_qty: 1 }, ...tra });
      const cp = await so('SELECT id FROM pos_customer_packages WHERE order_id = ?', [r.order?.id]);
      const lay = await goi('POST', '/orders', { customer_phone: sdt, customer_name: 'Khách DT2', customer_package_id: cp,
        items: [{ ...mon(0, 5), from_package: true }], payment_method: 'cash', cash_amount: 0 });
      return { r, cp, lay, daLay: await so('SELECT delivered_qty FROM pos_customer_packages WHERE id = ?', [cp]) };
    };
    const s7 = sdtMoi();
    await nap(s7, 40000);
    const g7 = await muaGoi(s7, { payment_method: 'combined', balance_amount: 40000, cash_amount: 60000 });
    const r7 = await thu(g7.r.order?.id);
    k('H7 đơn mua gói ví 40.000 + tiền mặt 60.000, đã lấy 5/10 → 409 DON_THU_GOI_DA_LAY; đơn còn completed, ví không đổi (0), gói còn', g7.r.status === 200
      && g7.lay.status === 200 && g7.daLay === 5 && r7.status === 409 && r7.code === 'DON_THU_GOI_DA_LAY' && await conNguyen(g7.r.order.id) && (await vi(s7)) === 0
      && (await so('SELECT COUNT(*) FROM pos_customer_packages WHERE id = ?', [g7.cp])) === 1, `${moTa(g7.r)} ${moTa(g7.lay)} lấy ${g7.daLay} ${moTa(r7)} ví ${await vi(s7)}`);
    // K11: gói trả TOÀN ví đã lấy 5/10 → phần đã dùng trừ vào ví (như Huỷ) → KHÔNG chặn. Tính tay: 100.000 − 50.000 = 50.000 về ví
    const s11 = sdtMoi();
    await nap(s11, 100000);
    const g11 = await muaGoi(s11, { payment_method: 'balance', balance_amount: 100000 });
    const r11 = await thu(g11.r.order?.id);
    k('K11 đơn mua gói trả toàn ví 100.000, đã lấy 5/10 → đánh dấu 200, ví +50.000', g11.r.status === 200 && g11.daLay === 5 && r11.status === 200
      && await laThu(g11.r.order.id) && (await vi(s11)) === 50000, `${moTa(g11.r)} lấy ${g11.daLay} ${moTa(r11)} ví ${await vi(s11)}`);
  }

  // ═══ J · App KH ═══
  muc('[J] App KH — đơn thử hiện "Đã huỷ", không lý do (hợp đồng không đổi)');
  {
    const s = sdtMoi();
    await nap(s, 20000);
    const o = await traVi(s, 1);
    const now = getNow();
    const p = await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, con_lai, cach, trang_thai, het_han, order_id, nguon, nguoi_tao, tao_luc, luc_chot)
      VALUES ('{}', 20000, ?, 20000, 0, 'tai_khoan', 'da_thu', ?, ?, 'tai_khoan', 'app', ?, ?)`, [s, now, o.id, now, now]);
    await db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tien_trinh_quay, tao_luc) VALUES ('ADT2A', ?, 'kdt2', 'b', ?, ?, 1, 'xong', ?)`,
      [s, J({ dong: [{ ten: 'Món thử', so_luong: 1 }] }), Number(p.lastInsertRowid), now]);
    const r = await thu(o.id);
    const ct = await donApp.chiTietDon(s, 'ADT2A');
    k('J1 đơn App trả ví → đánh dấu 200; App: tien_trinh da_huy, ly_do_huy null, hoan_vao_tai_khoan 20.000', r.status === 200 && ct?.tien_trinh === 'da_huy'
      && ct.ly_do_huy === null && ct.hoan_vao_tai_khoan === 20000, `${moTa(r)} ${J({ t: ct?.tien_trinh, l: ct?.ly_do_huy, h: ct?.hoan_vao_tai_khoan })}`);
  }

  // ═══ I · chống bấm hai lần ═══
  muc('[I] Hai lệnh cùng lúc — đúng một thắng, ví / kho một lần');
  {
    const s = sdtMoi();
    await nap(s, 25000);
    const d = await traVi(s, 0);
    const [a, b] = await Promise.all([thu(d.id), thu(d.id)]);
    const pb = await db.query("SELECT trang_thai FROM kho_phieu WHERE don_hang_id = ? AND su_co = 'ban_hang'", [d.id]);
    k('I1 hai lệnh đánh dấu cùng lúc → đúng một 200, một 400 DON_KHONG_HUY_DUOC; ví +25.000 một lần; một dòng hoàn', [a, b].filter((r) => r.status === 200).length === 1
      && [a, b].some((r) => r.status === 400 && r.code === 'DON_KHONG_HUY_DUOC') && (await vi(s)) === 25000 && (await dongHoan(d.id)).length === 1
      && pb.length === 1 && pb[0].trang_thai === 'huy', `${moTa(a)} / ${moTa(b)} ví ${await vi(s)}`);
    const s2 = sdtMoi();
    await nap(s2, 25000);
    const d2 = await traVi(s2, 0);
    const [c, e] = await Promise.all([thu(d2.id), huy(d2.id, { ly_do_ma: 'bam_nham' }, tk.owner)]);
    k('I2 đánh dấu + Huỷ cùng lúc → đúng một 200; ví +25.000 một lần', [c, e].filter((r) => r.status === 200).length === 1 && (await vi(s2)) === 25000
      && (await dongHoan(d2.id)).length === 1, `${moTa(c)} / ${moTa(e)} ví ${await vi(s2)}`);
  }

  // ═══ K5 · không chặn oan / không đổi đường huỷ ═══
  muc('[K5] Huỷ thường y cũ; đơn đã huỷ / đơn nạp không vào nhánh này');
  {
    const s = sdtMoi();
    const d = await tienMat(s, 0);
    const k1 = await huy(d.id);
    k('K1 Huỷ thường khách có TK tiền mặt 25.000 → ví +25.000 (hoàn toàn bộ như HUY-1), trả về hoan.tai_khoan = 25.000, mã lý do giữ', k1.status === 200
      && (await vi(s)) === 25000 && k1.hoan?.tai_khoan === 25000 && (await don(d.id)).huy_ly_do_ma === 'pha_nham', `${moTa(k1)} ví ${await vi(s)} ${J(k1.hoan)}`);
    const le = await tienMat(null, 0);
    const k2 = await huy(le.id);
    k('K2 Huỷ thường khách lẻ tiền mặt → một dòng pos_hoan_tien_mat 25.000 (như HUY-1)', k2.status === 200 && (await hoanTM(le.id)).length === 1
      && Number((await hoanTM(le.id))[0].so_tien) === 25000, moTa(k2));
    const k3 = await thu(d.id);
    k('K3 đơn đã huỷ → đánh dấu 400 DON_KHONG_HUY_DUOC, ví không đổi, mã lý do không đổi', k3.status === 400 && k3.code === 'DON_KHONG_HUY_DUOC'
      && (await vi(s)) === 25000 && (await don(d.id)).huy_ly_do_ma === 'pha_nham', moTa(k3));
    const { ID_NAP_TU } = require(path.join(MAY_CHU, 'utils', 'viKhach.js'));
    const sn = sdtMoi();
    const dn = await tienMat(sn, 0);
    await db.run('UPDATE pos_order_items SET product_id = ? WHERE order_id = ?', [Number(ID_NAP_TU) - 1, dn.id]);
    const k4 = await thu(dn.id);
    k('K4 đơn nạp → 400 NAP_KHONG_HOAN, đơn còn completed', k4.status === 400 && k4.code === 'NAP_KHONG_HOAN' && await conNguyen(dn.id), moTa(k4));
    const sx = sdtMoi();
    await nap(sx, 10000);
    const dx = await ban({ customer_phone: sx, items: [mon(0)], payment_method: 'combined', balance_amount: 10000, cash_amount: 15000 });
    const k6 = await goi('DELETE', `/orders/${dx.id}`);
    k('K6 xoá đơn (chủ quán) y cũ: ví 10.000 + tiền mặt 15.000 → ví về 10.000', k6.status === 200 && (await vi(sx)) === 10000, `${moTa(k6)} ví ${await vi(sx)}`);
    const sd = sdtMoi();
    const dd = await tienMat(sd, 0);
    await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [addDaysToDateString(homNay, -3) + 'T10:00:00', dd.id]);
    const k8 = await thu(dd.id);
    k('K8 đơn của ngày trước → chủ quán đánh dấu được (200)', k8.status === 200 && await laThu(dd.id), moTa(k8));
  }

  // ═══ U · màn quầy (nút chỉ chủ quán, ô PIN, nhãn) ═══
  muc('[U] Màn: nút "Đánh dấu đơn thử" chỉ chủ quán + đơn completed + không nạp; bấm → ô PIN → gửi đúng (id, pin); nhãn "Đơn thử" + ai / lúc nào');
  {
    let U = null;
    try { U = await dungMan(); } catch (e) { k('U0 dựng được DonThu.jsx + DanhSachDon.jsx', false, String(e.message).split('\n')[0]); }
    if (U) {
      const { m, chu: chuCua, duyet, ve, T } = U;
      const DON = { id: 77, code: 'ORD-77', status: 'completed', huy_ly_do_ma: null };
      const nut = (props) => { const c = ve(m.NutDonThu, { xong: () => {}, loiKhac: () => {}, ...props })(); return duyet(c, (e) => e.type === 'button' && /Đánh dấu đơn thử/.test(chuCua(e.props.children))); };
      k('U1 chủ quán + đơn completed + không nạp → có nút "Đánh dấu đơn thử"', nut({ don: DON, vaiTro: 'owner', laNap: false }).length === 1);
      k('U1b quản lý → không nút', nut({ don: DON, vaiTro: 'manager', laNap: false }).length === 0);
      k('U1c nhân viên → không nút', nut({ don: DON, vaiTro: 'staff', laNap: false }).length === 0);
      k('U1d đơn đã huỷ → không nút', nut({ don: { ...DON, status: 'cancelled' }, vaiTro: 'owner', laNap: false }).length === 0);
      k('U1e đơn nạp → không nút', nut({ don: DON, vaiTro: 'owner', laNap: true }).length === 0);
      const xong = [];
      const lai = ve(m.NutDonThu, { don: DON, vaiTro: 'owner', laNap: false, xong: (kq) => xong.push(kq), loiKhac: () => {} });
      const laPin = (e) => typeof e.type === 'function' && /^HoiPin/.test(e.type.name);
      const truoc = duyet(lai(), laPin)[0];
      duyet(lai(), (e) => e.type === 'button')[0]?.props.onClick();
      const p = duyet(lai(), laPin)[0];
      k('U2 ô PIN đóng trước khi bấm; bấm nút → ô PIN chủ quán mở, lời báo trước có "không tính doanh thu" + "chưa bán"', truoc?.props.mo === false && p?.props.mo === true
        && /không tính doanh thu/.test(chuCua(p.props.tieuDe)) && /chưa\s+bán/.test(chuCua(p.props.tieuDe)), J({ t: truoc?.props.mo, s: p?.props.mo }));
      if (p) await p.props.chay('2468');
      k('U3 gõ PIN → gửi danhDauThu(77, "2468") đúng một lần; xong() nhận câu trả của máy chủ', J(T.goi) === '[[77,"2468"]]' && xong.length === 1
        && xong[0]?.message === 'Đã đánh dấu đơn thử', J({ goi: T.goi, xong }));
      const nhan = (don) => chuCua(ve(m.NhanDonThu, { don })());
      const n1 = nhan({ ...DON, status: 'cancelled', huy_ly_do_ma: 'don_thu', cancelled_by: 'chu_quan', cancelled_at: '2026-12-11T10:05:00' });
      k('U4 đơn thử → nhãn "Đơn thử" + "Đánh dấu bởi chu_quan lúc <giờ>"', /Đơn thử/.test(n1) && /chu_quan/.test(n1) && /NG:2026-12-11T10:05:00/.test(n1), n1);
      k('U4b đơn huỷ thường / đơn đang bán → không nhãn đơn thử', nhan({ ...DON, status: 'cancelled', huy_ly_do_ma: 'pha_nham' }) === '' && nhan(DON) === '');
      const ds = (orders) => chuCua(ve(m.DanhSachDon, { orders, loading: false, loc: 'tatca', chiCho: false, tim: '', tt: null, doiLoc() {}, doiChiCho() {}, doiTim() {},
        nhan() {}, xong() {}, moBanHang() {}, mo() {}, xoa: null })());
      const dong = { id: 5, code: 'ORD-20261211-HD0005', status: 'cancelled', created_at: '2026-12-11T09:00:00', total: 25000 };
      k('U5 danh sách đơn: đơn thử có chữ "Đơn thử"; đơn huỷ thường không', /Đơn thử/.test(ds([{ ...dong, huy_ly_do_ma: 'don_thu' }]))
        && !/Đơn thử/.test(ds([{ ...dong, huy_ly_do_ma: 'pha_nham' }])), ds([{ ...dong, huy_ly_do_ma: 'don_thu' }]).slice(0, 160));
      const phi = (giao) => chuCua(ve(m.DongPhiGiaoThu, { giao })());
      const p1 = phi({ so_don: 3, don_thu: { so_don: 3, phi: 40000 } });
      k('U6 Đối soát: dòng "Phí giao đơn thử · 3 đơn: 40.000đ"; không đơn thử → không dòng', /Phí giao đơn thử · 3 đơn: 40\.000đ/.test(p1)
        && phi({ so_don: 3, don_thu: { so_don: 0, phi: 0 } }) === '' && phi({ so_don: 3 }) === '', p1);
      const dsj = fs.readFileSync(path.join(CLIENT, 'components', 'DoiSoat.jsx'), 'utf8');
      const the = dsj.slice(dsj.indexOf('{t?.giao?.so_don > 0 && ('), dsj.indexOf('{t?.gift_card'));
      k('U6b DoiSoat.jsx vẽ <DongPhiGiaoThu giao={t.giao} /> TRONG thẻ Giao hàng Ahamove (chỉ dò chuỗi — nhánh vẽ khoá ở U6)', /<DongPhiGiaoThu giao=\{t\.giao\} \/>/.test(the));
      const ket = (huy) => chuCua(ve(m.DongDonThuKet, { huy })());
      const k1 = ket({ hoan_tai_khoan: 0, don_thu: { so_don: 5, tien_mat: 85000, chuyen_khoan: 20000 } });
      k('U7 Đối soát: dòng "Đơn thử (tạo trong kỳ) · 5 đơn: tiền mặt 85.000đ · chuyển khoản 20.000đ" + "thu nợ bỏ theo ngày thu"; không đơn thử → không dòng',
        /Đơn thử \(tạo trong kỳ\) · 5 đơn/.test(k1) && /tiền mặt 85\.000đ/.test(k1) && /chuyển khoản 20\.000đ/.test(k1) && /thu nợ bỏ theo ngày thu/.test(k1) && ket({ don_thu: { so_don: 0 } }) === '' && ket({}) === '' && ket(undefined) === '', k1);
      k('U7b DoiSoat.jsx vẽ <DongDonThuKet huy={t?.huy_don} /> (chỉ dò chuỗi — nhánh vẽ khoá ở U7)', /<DongDonThuKet huy=\{t\?\.huy_don\} \/>/.test(dsj));
    }
  }

  sv.close();
  console.log(`\nTHỬ DON-THU-2: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✗ BÀI SẬP:', e.stack || e.message); console.log(`\nTHỬ DON-THU-2: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
