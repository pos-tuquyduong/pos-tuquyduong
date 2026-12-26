#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TIEN-THUA-2 — quầy không đủ tiền thối: khách đồng ý thì tiền thừa (≤ trần 50.000đ, Cài đặt) vào tài khoản khách ngay, hoặc khách lẻ nhận
 *  bằng mã in trên bill trong 7 ngày (Cài đặt). Đơn bấm nút KHÔNG làm tròn: tiền thừa = khách đưa − tổng chính xác (chủ quán Q2 24.12). Máy chủ tự tính.
 *  Két = tiền khách đưa. Đối soát khối "Tiền thối không đủ": vào ví · chờ nhận · đã nhận · hết hạn (thành của quán).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có utils/tienThoi.js, cờ giu_tien_thoi, cột tien_thoi*, khối Đối soát). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_TIENTHUA2.js [--may-chu <thư mục server>]
 *  Khuôn thu_LAMTRON1.js (phiên quầy) + thu_LAMTRON1b.js (đồng hồ giả, /api/kh, chen đua). Mọi số mong đợi viết TAY (100.000 − 60.000 = 40.000 …).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

// ── Đồng hồ giả (khuôn thu_LAMTRON1b): `new Date()` / `Date.now()` đứng yên ở `dongHo`; getNow đọc giờ VN theo đồng hồ này.
const DateGoc = Date;
let dongHo = DateGoc.UTC(2026, 11, 24, 3, 0, 0);   // = 2026-12-24T10:00:00 giờ VN
global.Date = class extends DateGoc { constructor(...a) { if (a.length) super(...a); else super(dongHo); } static now() { return dongHo; } };
const datGio = (vn) => { dongHo = DateGoc.parse(vn + 'Z') - 7 * 3600e3; };

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tienthua2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(8).toString('hex');
const KHOA_NV = 'thu_tt2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_tt2_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const khong = (...ten) => ten.forEach((t) => k(`${t} (không có hàm / đơn để soi)`, false));
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const PIN = '4826';
const nap = async (p) => { try { return await import(pathToFileURL(p).href); } catch (e) { return { loiNap: e.message }; } };
const napCjs = (p) => { try { return require(p); } catch (e) { return { loiNap: e.message }; } };
const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
/** Reports.jsx › TheCachTra dựng thật (esbuild, React giả trả cây { type, props }) — khuôn thu_SUATIEN1.js dungTheCachTra; file lấy cạnh máy chủ đang thử. */
async function dungTheCachTra() {
  const fileBc = path.join(CLIENT, 'pages', 'Reports.jsx');
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const Rg = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Rg.jsxs = Rg.jsx;
  globalThis.__TT2BC = new Proxy(Rg, { get: (t, kk) => (kk in t ? t[kk] : () => null) });
  const rong = 'const f = () => null; module.exports = new Proxy(f, { get: (t, k) => (k === "__esModule" ? false : f) });';
  const kq = await esbuild.build({ stdin: { resolveDir: GOC, loader: 'js', contents: `export { TheCachTra } from ${JSON.stringify(fileBc)};` },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (a.path === fileBc ? undefined : { path: a.path, namespace: /^react(\/jsx-runtime)?$/.test(a.path) ? 'react' : 'rong' }));
      b.onLoad({ filter: /.*/, namespace: 'react' }, () => ({ contents: 'module.exports = globalThis.__TT2BC;', loader: 'js' }));
      b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: rong, loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.TheCachTra;
}
const chuCay = (x) => (Array.isArray(x) ? x.map(chuCay).join('') : typeof x === 'string' || typeof x === 'number' ? String(x)
  : x && typeof x === 'object' && x.props ? chuCay(x.props.children) : '');

async function main() {
  // ── [A] Hàm thuần: luật trần / hạn (máy chủ) + nút quầy ──
  muc('[A] utils/tienThoi.js + BanHang/tinh.js tienThoiQuay — số viết tay, ca ngay trên / ngay dưới');
  const TT = napCjs(path.join(MAY_CHU, 'utils', 'tienThoi.js'));
  if (typeof TT.xetTienThoi === 'function' && typeof TT.chuanTran === 'function') {
    k('A1 tên khoá một chỗ + mặc định: tien_thoi_tran 50.000, tien_thoi_han_ngay 7', TT.KHOA_TRAN === 'tien_thoi_tran' && TT.KHOA_HAN === 'tien_thoi_han_ngay'
      && TT.MAC_DINH?.tran === 50000 && TT.MAC_DINH?.hanNgay === 7, J([TT.KHOA_TRAN, TT.KHOA_HAN, TT.MAC_DINH]));
    const tr = ['999', '1000', '200000', '200001', '50000', '5e4', '-1000', '', null, '1000.5'].map((v) => TT.chuanTran(v));
    k('A2 trần hợp lệ 1.000–200.000 số nguyên: 999 ✗, 1.000 ✓, 200.000 ✓, 200.001 ✗, "5e4" / âm / rỗng / null / lẻ ✗',
      J(tr) === J([null, 1000, 200000, null, 50000, null, null, null, null, null]), J(tr));
    const ha = ['0', '1', '30', '31', '7', 'x'].map((v) => TT.chuanHan(v));
    k('A3 hạn hợp lệ 1–30 ngày: 0 ✗, 1 ✓, 30 ✓, 31 ✗', J(ha) === J([null, 1, 30, null, 7, null]), J(ha));
    const x = (o) => { const r = TT.xetTienThoi({ tran: 50000, ...o }); return r.loi ? r.loi.code : r.soTien; };
    const ca = [x({ cashAmount: 60000, cashReceived: 100000 }), x({ cashAmount: 50000, cashReceived: 100000 }), x({ cashAmount: 49999, cashReceived: 100000 }),
      x({ cashAmount: 42501, cashReceived: 80000 }), x({ cashAmount: 60000, cashReceived: 60000 }), x({ cashAmount: 60000, cashReceived: 59000 }),
      x({ cashAmount: 0, cashReceived: 10000 }), x({ cashAmount: 60000, cashReceived: 100000, khongAp: true })];
    k('A4 xetTienThoi: 40.000 · 50.000 (đúng trần) · 50.001 VƯỢT · 37.499 (không tròn) · đưa đúng tiền / thiếu → KHONG_CO · không tiền mặt / nạp-gift → KHONG_AP',
      J(ca) === J([40000, 50000, 'TIEN_THOI_VUOT_TRAN', 37499, 'TIEN_THOI_KHONG_CO', 'TIEN_THOI_KHONG_CO', 'TIEN_THOI_KHONG_AP', 'TIEN_THOI_KHONG_AP']), J(ca));
    const chuLoi = ['TIEN_THOI_KHONG_AP', 'TIEN_THOI_KHONG_CO', 'TIEN_THOI_VUOT_TRAN'].map((c) => TT.xetTienThoi({ cashAmount: c === 'TIEN_THOI_KHONG_AP' ? 0 : 60000,
      cashReceived: c === 'TIEN_THOI_VUOT_TRAN' ? 200000 : 60000, tran: 50000 }).loi?.error || '');
    k('A4b (chủ quán 24.12) câu lỗi nói "tiền trả lại", không chữ "tiền thối"', chuLoi.every((e) => /tiền trả lại/i.test(e) && !/thối/i.test(e)), J(chuLoi));
    k('A5 hopLeCaiDat: chỉ hai khoá tien_thoi_*, đúng khoảng', TT.hopLeCaiDat('tien_thoi_tran', '1000') && !TT.hopLeCaiDat('tien_thoi_tran', '999')
      && TT.hopLeCaiDat('tien_thoi_han_ngay', '30') && !TT.hopLeCaiDat('tien_thoi_han_ngay', '31') && !TT.hopLeCaiDat('tien_thoi_la', '7'));
  } else khong('A1', 'A2', 'A3', 'A4', 'A4b', 'A5');
  const T = await nap(path.join(CLIENT, 'pages', 'BanHang', 'tinh.js'));
  if (typeof T.tienThoiQuay === 'function') {
    const q = [[100000, 50001], [100000, 50000], [100000, 49999], [60000, 60000], [42800, 42501], [100000, 60000, 0]].map(([dua, phaiTra, tran = 50000]) => {
      const r = T.tienThoiQuay({ dua, phaiTra, tran }); return [r.x, r.hien, r.duoc];
    });
    k('A6 (T3b nút) X 49.999 sáng · 50.000 sáng · 50.001 hiện mà mờ · đưa đúng tiền không hiện · 42.800 / 42.501 → 299 (theo tổng chính xác) · chưa biết trần → mờ',
      J(q) === J([[49999, true, true], [50000, true, true], [50001, true, false], [0, false, false], [299, true, true], [40000, true, false]]), J(q));
    const so = T.soDuSauDon ? T.soDuSauDon({ kh: { balance: 5000 }, soDuDung: 0, soDuMeDung: 0, dong: { tien_thoi_trang_thai: 'vao_vi', tien_thoi: 40000 } }) : null;
    k('A7 (K4) soDuSauDon cộng tiền thối đã vào ví: 5.000 + 40.000 = 45.000', so === 45000, J(so));
  } else khong('A6', 'A7');
  // A8: thẻ Cài đặt quầy (CaiDat/TienThoi.jsx — JSX, không nạp được trong node) CHÉP tên khoá / khoảng / mặc định của máy chủ → so chữ hai bên
  const docQ = (f) => { try { return fs.readFileSync(path.join(CLIENT, f), 'utf8'); } catch { return ''; } };
  const the = docQ('pages/CaiDat/TienThoi.jsx');
  if (the && TT.KHOANG && TT.MAC_DINH) {
    const can = [`tran: '${TT.KHOA_TRAN}'`, `hanNgay: '${TT.KHOA_HAN}'`, `tran: [${TT.KHOANG.tran.join(', ')}]`, `hanNgay: [${TT.KHOANG.hanNgay.join(', ')}]`,
      `tran: '${TT.MAC_DINH.tran}'`, `hanNgay: '${TT.MAC_DINH.hanNgay}'`];
    k('A8 thẻ Cài đặt quầy khớp máy chủ: tên khoá, khoảng 1.000–200.000 / 1–30, mặc định 50.000 / 7', can.every((c) => the.includes(c)), J(can.filter((c) => !the.includes(c))));
  } else khong('A8');
  // A10 (soát vòng 2 — K4): MỌI chỗ dựng lại hỏi PIN ở BanHangMoi giữ cờ "không đủ tiền trả lại" — truyền giuTienThoi hoặc chép nguyên trạng thái cũ
  // ({ ...h, … } / { ...hoiPin, … }). Mất cờ ở nhánh PIN sai / đặt PIN thì lần nhập lại chốt thành thu thường (khách mất X). JSX không nạp được → soi chữ.
  const bhm = docQ('pages/BanHang/BanHangMoi.jsx');
  const goiPin = bhm.split('\n').filter((l) => /hoiPinMoi\(/.test(l) && !/^\s*(import|\/\/)/.test(l));
  const mat = goiPin.filter((l) => !/giuTienThoi/.test(l) && !/hoiPinMoi\((h|hoiPin), \{ \.\.\.(h|hoiPin),/.test(l));
  k('A10 BanHangMoi: ≥ 5 chỗ dựng lại hỏi PIN, chỗ nào cũng giữ cờ giuTienThoi (thu · PIN sai · chưa có PIN · bước mẹ · đặt PIN xong)',
    goiPin.length >= 5 && mat.length === 0, J([goiPin.length, mat.map((l) => l.trim().slice(0, 90))]));
  // A10b (soát vòng 3 lỗi 1 — K3: A10 chỉ soi chỗ DỰNG hỏi PIN): cờ phải đi trọn chuỗi nút → thu → (PIN) → chayPhien → lệnh chốt. Mỗi mắt xích một phép
  // + một đột biến; cấm literal `giuTienThoi: false` (có chữ mà mất cờ). JSX không nạp được → soi chữ (giới hạn: không chạy thật — CHƯA KIỂM bấm tay).
  const thuTien = docQ('pages/BanHang/ThuTien.jsx');
  const goiChay = bhm.split('\n').filter((l) => /chayPhien\(\{/.test(l) && !/const chayPhien/.test(l) && !/^\s*\/\//.test(l));
  const xich = {
    nut: /onThu\(\{ cach: 'tien_mat', khachDua: dua, giuTienThoi: true \}\)/.test(thuTien),
    nhanThu: /const thu = \(\{ cach, khachDua = 0, giuTienThoi = false \}\)/.test(bhm),
    nhanChay: /const chayPhien = async \(\{[^}]*giuTienThoi = false[^}]*\}\)/.test(bhm),
    goiChay: goiChay.length >= 2 && goiChay.every((l) => /giuTienThoi(\s*[,}]|: hoiPin\.giuTienThoi === true)/.test(l)),
    sauPin: goiChay.some((l) => /cach: hoiPin\.cach, [^)]*giuTienThoi: hoiPin\.giuTienThoi === true/.test(l)),
    khongPin: goiChay.some((l) => /^\s*chayPhien\(\{ cach, khachDua, giuTienThoi \}\);/.test(l)),
    chot: /chotPhien\(phien\.id, cach === 'tien_mat' \? \{ cash_received: khachDua, \.\.\.\(giuTienThoi \? \{ giu_tien_thoi: true \} : \{\}\) \}/.test(bhm),
    khongFalse: !/giuTienThoi:\s*false/.test(bhm + thuTien),
  };
  k('A10b cờ đi trọn chuỗi: nút gửi giuTienThoi: true · thu / chayPhien nhận cờ · mọi lời gọi chayPhien truyền cờ (sau PIN đọc hoiPin.giuTienThoi, thu không PIN '
    + 'chuyển thẳng) · lệnh chốt gửi giu_tien_thoi · không literal "giuTienThoi: false"', Object.values(xich).every(Boolean),
    J([Object.entries(xich).filter(([, v]) => !v).map(([t]) => t), goiChay.map((l) => l.trim().slice(0, 100))]));
  // A9 (chủ quán 24.12 12:55): chữ người thấy ở quầy là "tiền trả lại" — nút, màn kết thúc, Đối soát, thẻ Cài đặt, bill không còn chữ "thối" (kể cả chú thích)
  const chuQ = ['pages/BanHang/ThuTien.jsx', 'pages/BanHang/ManKetThuc.jsx', 'components/DoiSoat.jsx', 'pages/CaiDat/TienThoi.jsx', 'utils/hoaDon.js'].map((f) => [f, docQ(f)]);
  k('A9 chữ "Không đủ tiền trả lại" có ở nút / Đối soát / thẻ Cài đặt; 5 file quầy không chữ "thối"', ['pages/BanHang/ThuTien.jsx', 'components/DoiSoat.jsx', 'pages/CaiDat/TienThoi.jsx']
    .every((f) => docQ(f).includes('Không đủ tiền trả lại')) && chuQ.every(([, s]) => s && !/thối/i.test(s)), J(chuQ.filter(([, s]) => !s || /thối/i.test(s)).map(([f]) => f)));

  // ── Dựng máy chủ thật trên kho tạm ──
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  let mocTruocTx = null;
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...thamSo) => {
    const moc = mocTruocTx; mocTruocTx = null;
    if (moc) await moc();
    return txGoc(...thamSo);
  };
  const chenGiua = async (chinh, chen) => {
    let rChen = null;
    mocTruocTx = async () => { rChen = await chen(); };
    try { return [await chinh(), rChen]; } finally { mocTruocTx = null; }
  };
  const R = (f) => path.join(MAY_CHU, f);
  // T4b: cắm hỏng sinh mã bill TRƯỚC khi nạp route (orders.js lấy ghiMaBill lúc require) — bật maBillHong thì ghiMaBill trả null như khi 5 lần trùng mã
  const maBillMod = require(R('utils/maBill.js'));
  const ghiMaBillGoc = maBillMod.ghiMaBill;
  let maBillHong = false;
  maBillMod.ghiMaBill = async (...thamSo) => (maBillHong ? null : ghiMaBillGoc(...thamSo));
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  for (const [u, f] of [['orders', 'routes/orders'], ['wallets', 'routes/wallets'], ['thanh-toan', 'routes/thanh-toan'], ['hoa-don', 'routes/hoaDon'],
    ['settings', 'routes/settings'], ['hoan', 'hoan/duong'], ['reports', 'routes/reports']]) app.use('/api/pos/' + u, require(R(f + '.js')));
  app.use('/api/kh', require(R('routes/kh')));
  app.use('/api/kh', require(R('routes/kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const manKhach = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number((await mot(sql, a))?.n ?? 0);
  const tk = {};
  const kyNv = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '60d' });
  tk.owner = kyNv((await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  // quản lý CÓ quyền sửa cài đặt — để ca T16 chạm đúng cổng "chỉ chủ quán" của khoá tien_thoi_*, không bị chặn sớm ở checkPermission
  await db.run("DELETE FROM pos_permissions WHERE role = 'manager' AND permission = 'manage_settings'");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
  for (const v of ['manager', 'staff']) {
    tk[v] = kyNv(Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['tt2_' + v, 'tt2_' + v, v])).lastInsertRowid));
  }
  await db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)`, [await bcrypt.hash(PIN, 4), getNow()]);
  let soIp = 0;
  const ipMoi = () => `10.7.${(++soIp >> 8) & 255}.${soIp & 255}`;
  const goi = async (method, url, body, the = tk.staff) => {
    imLang();
    try {
      const h = { 'Content-Type': 'application/json', 'X-Forwarded-For': ipMoi() };
      if (the) h.Authorization = 'Bearer ' + the;
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: h });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const datCai = async (o) => { for (const [key, v] of Object.entries(o)) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]); };
  await datCai({ loyalty_enabled: 'false', flash_enabled: 'false', thanh_toan_payos_bat_buoc: '0', signup_enabled: '0', nhandiem_enabled: '0', nhandiem_han_gio: '24',
    dong_y_bat_buoc: '0' });
  const sp = await mot('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const gia = (g) => db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp.id]);
  const mon = () => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }];
  let soSdt = 0;
  const khach = async () => {
    const sdt = '0936' + String(200000 + (++soSdt));
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    return { sdt, tk: kyTokenKhach(id) };
  };
  const soDu = async (sdt) => Number((await mot('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const don = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const dongVi = (id) => db.query("SELECT type, amount, customer_phone FROM pos_balance_transactions WHERE order_id = ? AND type IN ('tien_le', 'tien_thua') ORDER BY id", [id]);
  const maCua = async (id) => (await mot('SELECT code FROM pos_signup_codes WHERE order_id = ?', [id]))?.code || null;
  const nhap = (kh, ma) => goi('POST', '/kh/nhap-ma-bill', { ma }, kh.tk);
  /** Bán một ly giá g qua phiên quầy tiền mặt. o: { sdt, dua (undefined = không gửi), giu (cờ giu_tien_thoi lúc chốt), thanGiu (cờ lén trong thân phiên) }. */
  const taoPhien = async (g, o = {}) => {
    await gia(g);
    return goi('POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { customer_name: 'Khách TT2', ...(o.sdt ? { customer_phone: o.sdt } : {}), items: mon(),
      ...(o.thanGiu ? { giu_tien_thoi: true } : {}) } });
  };
  const chot = (phienId, o = {}) => goi('POST', `/pos/thanh-toan/phien/${phienId}/chot`, { ...(o.dua === undefined ? {} : { cash_received: o.dua }),
    ...(o.giu ? { giu_tien_thoi: true } : {}) });
  const ban = async (g, o = {}) => {
    const p = await taoPhien(g, o);
    if (p.status !== 200) return { phien: p, chot: p, order: null, ma: null };
    const c = await chot(p.phien.id, o);
    const id = c.order?.id;
    return { phien: p, chot: c, id, order: id ? await don(id) : null, ma: id ? await maCua(id) : null };
  };
  const NGAY = '2026-12-24';
  const ky = async () => doiSoat.tongHop(NGAY, NGAY).catch((e) => ({ loi: e.message }));

  // ── [B] Bán có cờ — máy chủ tự tính, không làm tròn, ví / mã cùng giao dịch ──
  muc('[B] Bán qua phiên quầy có cờ "không đủ tiền thối"');
  const a1 = await khach();
  const t1 = await ban(60000, { sdt: a1.sdt, dua: 100000, giu: true });
  k('T1 có TK, 60.000 đưa 100.000 → 200; đơn tien_thoi 40.000 vao_vi, trả lại 0, khách đưa 100.000', t1.chot.status === 200 && t1.order?.tien_thoi === 40000
    && t1.order?.tien_thoi_trang_thai === 'vao_vi' && t1.order?.change_amount === 0 && t1.order?.cash_received === 100000 && t1.order?.cash_amount === 60000,
    moTa(t1.chot) + ' ' + J(t1.order && [t1.order.tien_thoi, t1.order.tien_thoi_trang_thai, t1.order.change_amount, t1.order.cash_received]));
  const v1 = t1.id ? await dongVi(t1.id) : [];
  k('T1b ví +40.000 đúng MỘT dòng tien_thua của đơn, số dư 40.000', J(v1) === J([{ type: 'tien_thua', amount: 40000, customer_phone: a1.sdt }]) && (await soDu(a1.sdt)) === 40000,
    J([v1, await soDu(a1.sdt)]));
  const t2 = t1.phien.phien ? await chot(t1.phien.phien.id, { dua: 100000, giu: true }) : { status: 0 };
  k('T2 gửi lại lệnh chốt (bấm 2 lần / mạng) → cùng đơn, ví vẫn 40.000, vẫn MỘT dòng', t2.status === 200 && t2.order?.id === t1.id && (await soDu(a1.sdt)) === 40000
    && (t1.id ? (await dongVi(t1.id)).length : 0) === 1, moTa(t2) + ' ' + J([t2.order?.id, t1.id, await soDu(a1.sdt)]));

  const a3 = await khach();
  const t3a = await ban(50000, { sdt: a3.sdt, dua: 100000, giu: true });
  const p3 = await taoPhien(49000, { sdt: a3.sdt });
  const t3b = p3.phien ? await chot(p3.phien.id, { dua: 100000, giu: true }) : { status: 0 };
  k('T3 trần: X 50.000 (đúng trần) → 200 vào ví; X 51.000 → 400 TIEN_THOI_VUOT_TRAN, ví không đổi (50.000)', t3a.order?.tien_thoi === 50000 && t3b.status === 400
    && t3b.code === 'TIEN_THOI_VUOT_TRAN' && (await soDu(a3.sdt)) === 50000, moTa(t3b) + ' ' + J([t3a.order?.tien_thoi, await soDu(a3.sdt)]));
  const t3c = p3.phien ? await chot(p3.phien.id, { dua: 100000 }) : { status: 0 };
  const o3c = t3c.order?.id ? await don(t3c.order.id) : null;
  k('T3c phiên KHÔNG bị khoá sau lần từ chối: chốt lại không cờ → 200, trả lại 51.000 bằng tiền, không tiền thối', t3c.status === 200 && o3c?.change_amount === 51000
    && o3c?.tien_thoi == null, moTa(t3c) + ' ' + J(o3c && [o3c.change_amount, o3c.tien_thoi]));

  const t4 = await ban(60000, { dua: 100000, giu: true });
  k('T4 khách lẻ 60.000 đưa 100.000 → tien_thoi 40.000 cho, hạn "2026-12-31T10:00:00" (7 ngày đúng giây), có mã bill 8 số', t4.order?.tien_thoi === 40000
    && t4.order?.tien_thoi_trang_thai === 'cho' && t4.order?.tien_thoi_het_han === '2026-12-31T10:00:00' && /^\d{8}$/.test(t4.ma || ''),
    moTa(t4.chot) + ' ' + J(t4.order && [t4.order.tien_thoi, t4.order.tien_thoi_trang_thai, t4.order.tien_thoi_het_han, t4.ma]));
  const t12a = await ban(42501, { dua: 80000, giu: true });
  const a12 = await khach();
  const t12b = await ban(42501, { sdt: a12.sdt, dua: 90000, giu: true });
  k('T12 (Q2 một số) vãng lai 42.501 đưa 80.000 → KHÔNG làm tròn (lam_tron NULL, tien_le NULL), tiền thừa 37.499 chờ', t12a.order?.tien_thoi === 37499
    && t12a.order?.lam_tron == null && t12a.order?.tien_le_trang_thai == null && t12a.order?.tien_thoi_trang_thai === 'cho',
    moTa(t12a.chot) + ' ' + J(t12a.order && [t12a.order.lam_tron, t12a.order.tien_le_trang_thai, t12a.order.tien_thoi]));
  k('T12b có TK 42.501 đưa 90.000 → 47.499 vào ví, KHÔNG dòng tien_le (không làm tròn lên)', t12b.order?.tien_thoi === 47499 && t12b.order?.lam_tron == null
    && J(t12b.id ? await dongVi(t12b.id) : []) === J([{ type: 'tien_thua', amount: 47499, customer_phone: a12.sdt }]), J(t12b.id ? await dongVi(t12b.id) : moTa(t12b.chot)));

  // T8: máy chủ tự tính — POST /orders thẳng, quầy gửi số "trả lại" giả
  await gia(60000);
  const r8 = await goi('POST', '/pos/orders', { customer_name: 'Khách TT2', items: mon(), payment_method: 'cash', cash_amount: 60000, cash_received: 100000, change_amount: 99999,
    giu_tien_thoi: true });
  const o8 = r8.order?.id ? await don(r8.order.id) : null;
  k('T8 POST /orders đơn KHÔNG làm tròn, quầy gửi change_amount 99.999 giả → máy chủ tự tính: tien_thoi 40.000, trả lại 0', r8.status === 200 && o8?.tien_thoi === 40000
    && o8?.change_amount === 0, moTa(r8) + ' ' + J(o8 && [o8.tien_thoi, o8.change_amount]));
  k('T11b tờ dự phòng (POST /orders): ô "MÃ NHẬN TIỀN THỪA", câu "Nhập mã trong App trước 10:00 31/12 · Tiền trả lại +40000đ"', r8.order?.signup_nhan === 'MÃ NHẬN TIỀN THỪA'
    && r8.order?.signup_loi === 'Nhập mã trong App trước 10:00 31/12 · Tiền trả lại +40000đ' && r8.order?.ma_bill_het_han === '2026-12-31T10:00:00',
    J([r8.order?.signup_nhan, r8.order?.signup_loi, r8.order?.ma_bill_het_han]));
  // T9: cờ lén trong thân phiên — chốt không cờ thì KHÔNG giữ tiền thối
  // Cửa tạo phiên lọc thân đơn (không lưu trường lạ) → cờ phải được CẮM THẲNG vào cột than đã lưu thì mới đo được lớp ghi đè ở chotPhien (đột biến
  // BV-GHI-DE-CO sống với bản chỉ gửi cờ lúc tạo — đo 24.12).
  const p9 = await taoPhien(60000, { thanGiu: true });
  if (p9.phien) {
    const than9 = JSON.parse((await mot('SELECT than FROM pos_phien_thanh_toan WHERE id = ?', [p9.phien.id])).than);
    await db.run('UPDATE pos_phien_thanh_toan SET than = ? WHERE id = ?', [JSON.stringify({ ...than9, giu_tien_thoi: true }), p9.phien.id]);
  }
  const c9 = p9.phien ? await chot(p9.phien.id, { dua: 100000 }) : { status: 0 };
  const t9 = { chot: c9, order: c9.order?.id ? await don(c9.order.id) : null };
  k('T9 cờ giu_tien_thoi nằm trong thân phiên ĐÃ LƯU mà chốt không cờ → trả lại 40.000 bằng tiền, tien_thoi NULL', t9.chot.status === 200 && t9.order?.change_amount === 40000
    && t9.order?.tien_thoi == null, moTa(t9.chot) + ' ' + J(t9.order && [t9.order.change_amount, t9.order.tien_thoi]));
  // T10: các vế chặn
  const p10a = await taoPhien(60000);
  const r10a = p10a.phien ? await chot(p10a.phien.id, { dua: 60000, giu: true }) : { status: 0 };
  const p10b = await taoPhien(60000);
  const r10b = p10b.phien ? await chot(p10b.phien.id, { giu: true }) : { status: 0 };
  // vãng lai 42.501 làm tròn lên 43.000: cờ mà không gửi tiền khách đưa → KHÔNG lấy số đã tròn làm "khách đưa" (sẽ thành 499 tiền trả lại khống)
  const p10c = await taoPhien(42501);
  const r10c = p10c.phien ? await chot(p10c.phien.id, { giu: true }) : { status: 0 };
  // T10d: cờ với đơn gift card (không làm tròn, không áp tiền trả lại) qua phiên quầy → 400 TIEN_THOI_KHONG_AP, không đơn mới (vế khongAp ở chỗ nối orders.js)
  const mg10 = Number((await db.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Gift TT2', 60000, 60000, 1, 0, ?, ?)",
    [getNow(), getNow()])).lastInsertRowid);
  const soDon10 = async () => so('SELECT COUNT(*) AS n FROM pos_orders');
  const truoc10d = await soDon10();
  const p10d = await goi('POST', '/pos/thanh-toan/phien', { cach: 'tien_mat', don: { customer_name: 'Khách TT2', gift_card: { menh_gia_id: mg10, so_luong: 1 }, items: [] } });
  const r10d = p10d.phien ? await chot(p10d.phien.id, { dua: 100000, giu: true }) : { status: 0 };
  k('T10d cờ với đơn gift card 60.000 đưa 100.000 → 400 TIEN_THOI_KHONG_AP, số đơn không đổi', r10d.status === 400 && r10d.code === 'TIEN_THOI_KHONG_AP'
    && (await soDon10()) === truoc10d, J([moTa(p10d), moTa(r10d), truoc10d, await soDon10()]));
  if (p10d.phien) await goi('POST', `/pos/thanh-toan/phien/${p10d.phien.id}/huy`, {});   // nhả phần giữ
  // cờ với đơn không tiền mặt: POST /orders chuyển khoản bị CK_PHAI_QUA_QR chặn trước (không tới cổng) → vế KHONG_AP khoá ở A4 + đột biến BV-KHONG-AP
  k('T10 cờ + khách đưa đúng tiền → TIEN_THOI_KHONG_CO; cờ mà không gửi tiền khách đưa → TIEN_THOI_KHONG_CO (không lấy số mặc định, kể cả số đã tròn 43.000)',
    r10a.status === 400 && r10a.code === 'TIEN_THOI_KHONG_CO' && r10b.status === 400 && r10b.code === 'TIEN_THOI_KHONG_CO'
    && r10c.status === 400 && r10c.code === 'TIEN_THOI_KHONG_CO', J([moTa(r10a), moTa(r10b), moTa(r10c)]));

  // K5a: luồng thường không cờ
  const k5a = await ban(60000, { dua: 100000 });
  const k5b = await ban(42501, { dua: 50000 });
  k('K5a không bấm nút, 60.000 đưa 100.000 → trả lại 40.000, tien_thoi NULL (như hôm nay)', k5a.order?.change_amount === 40000 && k5a.order?.tien_thoi == null
    && k5a.order?.tien_thoi_trang_thai == null, J(k5a.order && [k5a.order.change_amount, k5a.order.tien_thoi]));
  k('K5a2 không bấm nút, vãng lai 42.501 đưa 50.000 → làm tròn +499 chờ, trả lại 7.000 (luật làm tròn không đổi)', k5b.order?.lam_tron === 499
    && k5b.order?.tien_le_trang_thai === 'cho' && k5b.order?.change_amount === 7000 && k5b.order?.tien_thoi == null, J(k5b.order && [k5b.order.lam_tron, k5b.order.change_amount]));

  // ── [C] Bill · màn khách ──
  muc('[C] Bill (máy chủ + tờ) · màn khách "Cảm ơn"');
  const H = await nap(path.join(CLIENT, 'utils', 'hoaDon.js'));
  const hd = async (id) => (await goi('GET', `/pos/hoa-don/${id}`)).hoa_don || {};
  const to = (h) => (typeof H.dungHoaDon === 'function' ? H.dungHoaDon(h, {}, { lien: 'khach' }) : null);
  const dongTT = (t, khoa) => [...(t?.tien || []), ...(t?.thanh_toan || [])].find((d) => d.khoa === khoa);
  if (t4.id && t1.id) {
    const h4 = await hd(t4.id), h1 = await hd(t1.id), b4 = to(h4), b1 = to(h1);
    k('T11 máy chủ: khối tien_thoi { 40.000, cho, het_han 31/12 } + ma_nhan_diem.tien_thoi 40.000; khách TK: { vao_vi, so_du_vi_sau 40.000 }',
      h4.tien_thoi?.so_tien === 40000 && h4.tien_thoi?.trang_thai === 'cho' && h4.tien_thoi?.het_han === '2026-12-31T10:00:00' && h4.ma_nhan_diem?.tien_thoi === 40000
      && h1.tien_thoi?.trang_thai === 'vao_vi' && h1.tien_thoi?.so_du_vi_sau === 40000, J([h4.tien_thoi, h4.ma_nhan_diem, h1.tien_thoi]));
    k('T11c tờ khách lẻ: dòng tien_thoi "Tiền trả lại +40.000đ — nhập mã bill trong App trước 10:00 31/12"; ô "MÃ NHẬN TIỀN THỪA +40.000đ" + hạn 31/12; khách đưa / trả lại 100.000đ / 0đ',
      dongTT(b4, 'tien_thoi')?.ten === 'Tiền trả lại +40.000đ — nhập mã bill trong App trước 10:00 31/12'
      && b4?.ma_diem?.chu === 'MÃ NHẬN TIỀN THỪA +40.000đ' && b4?.ma_diem?.han === 'Nhập mã trong App trước 10:00 31/12' && dongTT(b4, 'dua_tra')?.tien === '100.000đ / 0đ',
      J([dongTT(b4, 'tien_thoi'), b4?.ma_diem, dongTT(b4, 'dua_tra')]));
    k('T11d tờ khách TK: dòng "Tiền trả lại vào ví" +40.000đ + số dư ví sau đơn 40.000đ; không ô mã', dongTT(b1, 'tien_thoi_vi')?.tien === '+40.000đ'
      && dongTT(b1, 'tien_thoi_vi')?.ten === 'Tiền trả lại vào ví'
      && dongTT(b1, 'so_du_vi')?.tien === '40.000đ' && !b1?.ma_diem, J([dongTT(b1, 'tien_thoi_vi'), dongTT(b1, 'so_du_vi'), b1?.ma_diem]));
    const c4 = await manKhach.dungCamOn?.({ cach: 'tien_mat', order_id: t4.id, con_lai: 60000, giu_vi: 0, giu_vi_me: 0, than: '{}' }).catch((e) => ({ loi: e.message }));
    const c1 = await manKhach.dungCamOn?.({ cach: 'tien_mat', order_id: t1.id, con_lai: 60000, giu_vi: 0, giu_vi_me: 0, than: '{}', phone: a1.sdt }).catch((e) => ({ loi: e.message }));
    k('T17 màn khách: khách lẻ tien_thua 40.000 + hạn "10:00 31/12" (KHÔNG có mã); khách TK tien_thoi_vao_tk 40.000', c4?.tien_thua === 40000 && c4?.het_han_chu === '10:00 31/12'
      && !J(c4).includes(t4.ma) && c1?.tien_thoi_vao_tk === 40000 && !c1?.tien_thua, J([c4, c1]));
    // T17b: phiên THẬT của đơn 42.501 (phiên tính số tròn 43.000) — màn Cảm ơn ghi "đã nhận" = 42.501 (đơn bấm nút không làm tròn), không 43.000
    const p12 = t12a.id ? await mot('SELECT * FROM pos_phien_thanh_toan WHERE order_id = ?', [t12a.id]) : null;
    const c12 = p12 && manKhach.dungCamOn ? await manKhach.dungCamOn({ ...p12, order_id: t12a.id }).catch((e) => ({ loi: e.message })) : null;
    k('T17b màn Cảm ơn đơn bấm nút 42.501 (phiên tròn 43.000): số đã nhận 42.501, tiền thừa chờ 37.499', c12?.so_tien === 42501 && c12?.tien_thua === 37499, J(c12));
  } else khong('T11', 'T11c', 'T11d', 'T17', 'T17b');

  // ── [D] Két · Đối soát trong ngày (trước khi nhận mã / huỷ) ──
  muc('[D] Két = tiền khách đưa − trả lại; Đối soát khối tiền thối');
  const d1 = await ky();
  const ket = await so(`SELECT COALESCE(SUM(cash_received - change_amount), 0) AS n FROM pos_orders WHERE payment_method = 'cash' AND DATE(created_at) = ?`, [NGAY]);
  k('T7 két hôm nay (Đối soát tien_mat.ban) = Σ(khách đưa − trả lại) của mọi đơn tiền mặt', !d1.loi && d1.tien_mat?.ban === ket, J([d1.loi, d1.tien_mat?.ban, ket]));
  k('T7b khối tien_thoi: vào ví 40.000 + 50.000 + 47.499 = 137.499; chờ 40.000 + 37.499 + 40.000 = 117.499; đã nhận 0; hết hạn 0; đã đóng 0',
    J(d1.tien_thoi) === J({ vao_vi: 137499, cho: 117499, da_nhan: 0, het_han: 0, da_dong: 0 }), J(d1.tien_thoi));

  // ── [D2] Báo cáo › Hàng ngày: ô Tiền mặt = tiền THẬT trong két (chủ quán 25.12 "BC: A+B") ──
  muc('[D2] Báo cáo: ô Tiền mặt = két Đối soát; tiền khách để lại tách riêng, KHÔNG vào doanh thu');
  const bcNgay = async (ngay) => (await goi('GET', `/pos/reports/daily?date=${ngay}`, undefined, tk.owner)).order_stats || {};
  const N = (x) => Number(x);
  const congThuc = (s) => (N(s.cash_revenue) - N(s.tien_thoi_revenue)) + N(s.transfer_revenue) + N(s.balance_revenue) + N(s.san_revenue) + N(s.debt_revenue)
    - N(s.lam_tron_revenue);
  const b24 = await bcNgay(NGAY);
  k('BC1 ngày 24/12 (đơn bấm nút + đơn làm tròn k5b): ô Tiền mặt (cash_revenue) = két Đối soát cùng ngày (tien_mat.ban) — so BẰNG',
    d1.tien_mat?.ban > 0 && N(b24.cash_revenue) === d1.tien_mat.ban, J([b24.cash_revenue, d1.tien_mat?.ban]));
  // tay: để lại 40.000 (t1) + 50.000 (t3a) + 40.000 (t4) + 37.499 (t12a) + 47.499 (t12b) + 40.000 (T8) = 254.998;
  // doanh thu 60.000 + 50.000 + 49.000 + 60.000 + 42.501 + 42.501 + 60.000 + 60.000 + 60.000 + 42.501 = 526.503
  k('BC2 tien_thoi_revenue 254.998; doanh thu 526.503 (KHÔNG cộng tiền để lại); (Tiền mặt − để lại) + CK + TK + Sàn + Nợ − Làm tròn = Doanh thu',
    N(b24.tien_thoi_revenue) === 254998 && N(b24.total_revenue) === 526503 && congThuc(b24) === 526503, J(b24));
  const s24 = await goi('GET', `/pos/reports/sales?from=${NGAY}&to=${NGAY}`, undefined, tk.owner);
  const k24 = (s24.sales || []).find((r) => r.period === NGAY) || {};
  k('BC3 /sales cùng ngày: dòng kỳ + tổng cùng số với /daily (tiền mặt = két, để lại 254.998, doanh thu 526.503)', N(k24.cash) === d1.tien_mat?.ban
    && N(s24.totals?.total_cash) === d1.tien_mat?.ban && N(k24.tien_thoi) === 254998 && N(s24.totals?.total_tien_thoi) === 254998 && N(s24.totals?.total_revenue) === 526503,
    J([k24, s24.totals]));

  // ── [E] Nhập mã trong App — 7 ngày, một lần, đua ──
  muc('[E] Nhập mã: hạn 7 ngày đúng giây, một lần, chặn đua trong câu ghi');
  const n1 = await khach(), n2 = await khach(), n3 = await khach();
  datGio('2026-12-31T10:00:00');   // đúng giây hết hạn → còn nhận
  const e1 = t4.ma ? await nhap(n1, t4.ma) : { status: 0 };
  k('T5 ngày 7 đúng giây hết hạn: nhập mã → 200, tien_thua 40.000, ví khách 40.000, đơn da_nhan', e1.status === 200 && e1.tien_thua === 40000 && (await soDu(n1.sdt)) === 40000
    && (t4.id ? (await don(t4.id)).tien_thoi_trang_thai : null) === 'da_nhan', moTa(e1) + ' ' + J([e1.tien_thua, await soDu(n1.sdt)]));
  const e2 = t4.ma ? await nhap(n1, t4.ma) : { status: 0 };
  const e3 = t4.ma ? await nhap(n2, t4.ma) : { status: 0 };
  k('T6 nhập lại cùng SĐT → 200 da_nhan_truoc, không cộng; SĐT khác → 409 MA_DA_DUNG; ví n1 vẫn 40.000, n2 0', e2.status === 200 && e2.da_nhan_truoc === true
    && e3.status === 409 && e3.code === 'MA_DA_DUNG' && (await soDu(n1.sdt)) === 40000 && (await soDu(n2.sdt)) === 0, J([moTa(e2), e2.da_nhan_truoc, moTa(e3)]));
  const [d2a, d2b] = t12a.ma ? await chenGiua(() => nhap(n2, t12a.ma), () => nhap(n3, t12a.ma)) : [{ status: 0 }, null];
  const ok2 = [d2a, d2b].filter((r) => r?.status === 200).length;
  k('T6b hai SĐT nhập cùng mã chen giữa đọc và ghi → đúng MỘT 200, người kia 409; tổng ví hai người = 37.499', ok2 === 1 && [d2a, d2b].some((r) => r?.status === 409)
    && (await soDu(n2.sdt)) + (await soDu(n3.sdt)) === 37499, J([moTa(d2a), moTa(d2b), await soDu(n2.sdt), await soDu(n3.sdt)]));
  // T6c: duyệt hoàn MỘT PHẦN (hoan/duLieu → huyTienLe: 'cho' → 'huy', đơn vẫn completed) chen giữa đọc và ghi của lần nhập mã → khoá mã (nhap_luc) vẫn qua,
  // CHỈ cổng `tien_thoi_trang_thai = 'cho'` + changes chặn được tiền ra ví (T6b không đo được cổng này — khoá mã đã chặn người thứ hai).
  const t6c = await ban(60000, { dua: 90000, giu: true });
  const viT6c = await soDu(n2.sdt);
  const [d6c] = t6c.ma ? await chenGiua(() => nhap(n2, t6c.ma), () => db.run("UPDATE pos_orders SET tien_thoi_trang_thai = 'huy' WHERE id = ?", [t6c.id]))
    : [{ status: 0 }];
  k('T6c tiền trả lại bị đóng (hoàn một phần) chen giữa đọc và ghi → nhập mã KHÔNG nhận 30.000: ví không đổi, không dòng ví, trạng thái vẫn huy',
    t6c.order?.tien_thoi === 30000 && d6c.status !== 200 && (await soDu(n2.sdt)) === viT6c && (t6c.id ? (await dongVi(t6c.id)).length : -1) === 0
    && (t6c.id ? (await don(t6c.id)).tien_thoi_trang_thai : null) === 'huy' && d6c.status === 400 && d6c.code === 'TICH_DIEM_DANG_TAT',
    J([moTa(d6c), t6c.order?.tien_thoi, viT6c, await soDu(n2.sdt)]));
  // T5d ranh giới Đối soát: ĐÚNG giây hết hạn (10:00:00) đơn T8 vẫn "chờ", chưa "hết hạn" (cùng luật ≤ của nhập mã); 1 giây sau → T5c
  const d5d = await ky();
  k('T5d Đối soát đúng giây hết hạn: chờ 40.000 (đơn T8 còn nhận được), hết hạn 0', d5d.tien_thoi?.cho === 40000 && d5d.tien_thoi?.het_han === 0, J(d5d.tien_thoi || d5d.loi));
  datGio('2026-12-31T10:00:01');
  const e5 = r8.order?.signup_code ? await nhap(n3, r8.order.signup_code) : { status: 0 };
  k('T5b ngày 7 + 1 giây (đơn T8 bán 10:00:00) → 400 MA_HET_HAN, ví không đổi', e5.status === 400 && e5.code === 'MA_HET_HAN', moTa(e5));
  const d3 = await ky();
  k('T5c Đối soát sau hạn: hết hạn (thành của quán) = 40.000 (đơn T8); đã nhận 40.000 + 37.499 = 77.499; chờ 0',
    d3.tien_thoi?.het_han === 40000 && d3.tien_thoi?.da_nhan === 77499 && d3.tien_thoi?.cho === 0, J(d3.tien_thoi || d3.loi));
  // K5b: mã của đơn chỉ làm tròn (không tiền thối) — trả lời y LAM-TRON-1b (hạn 24 giờ)
  datGio('2026-12-25T09:00:00');
  const k5m = k5b.ma ? await nhap(n3, k5b.ma) : { status: 0 };
  k('K5b nhập mã đơn chỉ làm tròn (499) trong 24 giờ → 200 tien_thua 499, trường trả lời y cũ', k5m.status === 200 && k5m.tien_thua === 499
    && J(Object.keys(k5m).filter((x) => x !== 'status').sort()) === J(['da_nhan_truoc', 'diem', 'he_so', 'het_han_luc', 'ly_do_diem', 'ma_don', 'so_du_vi', 'success', 'tien_thua', 'tong_diem']),
    moTa(k5m) + ' ' + J(Object.keys(k5m)));

  // ── [F] Chủ quán 24.12 12:55: đơn bấm nút → mã nhận CẢ điểm và tiền trong 7 ngày; đơn thường điểm vẫn 24 giờ ──
  muc('[F] Mã khách lẻ đơn bấm nút: điểm + tiền 7 ngày; đơn thường: 24 giờ');
  datGio('2026-12-26T10:00:00');
  await datCai({ loyalty_enabled: 'true', loyalty_earn_per_amount: '1000', nhandiem_enabled: '1', nhandiem_he_so: '1', nhandiem_chi_lan_dau: '0' });
  const f1 = await ban(60000, { dua: 100000, giu: true });
  const f2 = await ban(60000, { dua: 100000, giu: true });
  const f3 = await ban(60000, { dua: 60000 });   // đơn thường, đưa đúng tiền — mã chỉ để nhận điểm
  const f4 = await ban(60000, { dua: 100000, giu: true }), f5 = await ban(60000, { dua: 100000, giu: true });   // T12e: cửa cũ /nhan-diem (sắp bỏ)
  const n4 = await khach(), n8 = await khach(), n9 = await khach();

  // ── [F2] Chỗ ghép dungCamOn (MANKHACH-3 × TIEN-THUA-2, chat gộp 24.12 — LUAT §9.6) + màn "Cảm ơn" THẬT vẽ từ đúng dữ liệu máy chủ ──
  muc('[F2] Chỗ ghép màn Cảm ơn: thành viên (tiền trả lại + điểm) · khách lẻ còn tiền chờ (không mã) · khách lẻ không tiền chờ (mã như MK3)');
  const ghK = await khach();
  const gh1 = await ban(60000, { sdt: ghK.sdt, dua: 100000, giu: true });
  const camOn = (id, them = {}) => (manKhach.dungCamOn && id ? manKhach.dungCamOn({ cach: 'tien_mat', order_id: id, con_lai: 60000, giu_vi: 0, giu_vi_me: 0, than: '{}', ...them })
    .catch((e) => ({ loi: e.message })) : Promise.resolve(null));
  const cg1 = await camOn(gh1.id, { phone: ghK.sdt }), cf2 = await camOn(f2.id), cf3 = await camOn(f3.id);
  k('G1 thành viên bấm nút (điểm bật): CẢ tien_thoi_vao_tk 40.000 LẪN diem_da_cong 60 (60.000 ÷ 1.000); đã nhận 60.000; không tien_thua / nhan_diem',
    cg1?.tien_thoi_vao_tk === 40000 && cg1?.diem_da_cong === 60 && cg1?.so_tien === 60000 && !cg1?.tien_thua && !cg1?.nhan_diem, J(cg1));
  k('G2 khách lẻ bấm nút còn tiền chờ (điểm bật, mã có điểm): tien_thua 40.000 + cờ tien_thua_tra_lai + hạn 02/01; KHÔNG nhan_diem, không lộ mã',
    cf2?.tien_thua === 40000 && cf2?.tien_thua_tra_lai === true && cf2?.het_han_chu === '10:00 02/01' && !cf2?.nhan_diem && !!f2.ma && !J(cf2).includes(f2.ma), J(cf2));
  k('G3 K5 khách lẻ đơn thường không tiền chờ: nhan_diem { mã của đơn, hạn 24 giờ 10:00 27/12 } như MANKHACH-3; không tien_thua / cờ',
    cf3?.nhan_diem?.ma === f3.ma && !!f3.ma && cf3?.nhan_diem?.het_han_chu === '10:00 27/12' && !cf3?.tien_thua && !cf3?.tien_thua_tra_lai, J(cf3));
  // Màn khách THẬT (ManThu.jsx › ManCamOn) — esbuild + react-dom/server (khuôn thu_MANKHACH3.js); vẽ ĐÚNG dữ liệu máy chủ vừa trả
  let veCo = null;
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = esbuild.buildSync({ stdin: { contents: `import * as M from ${JSON.stringify(path.join(CLIENT, 'pages', 'ManKhach', 'ManThu.jsx'))};
        import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
        export const ve = (p) => renderToStaticMarkup(createElement(M.ManCamOn, p));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl' } });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    veCo = mo.exports.ve;
  } catch (e) { k('U0 dựng ManCamOn (ManThu.jsx)', false, e.message.slice(0, 160)); }
  const ve = (c) => { try { return veCo && c ? veCo({ c }).replace(/<!-- -->/g, '') : ''; } catch (e) { return 'SẬP ' + e.message; } };
  const u1 = ve(cg1), u2 = ve(cf2), u3 = ve({ so_tien: 43000, tru_tai_khoan: 0, khach_dua: 50000, tra_lai: 7000, tien_thua: 499, het_han_chu: '10:00 27/12' });
  k('U1 (Q6) màn khách thành viên: "Tiền trả lại 40.000đ đã vào tài khoản" + "Đã cộng 60 điểm"; KHÔNG dòng "Trả lại 0đ", không chữ "thừa"',
    u1.includes('Tiền trả lại 40.000đ đã vào tài khoản') && /Đã cộng 60 điểm/.test(u1) && !/Trả lại 0đ/.test(u1) && !/thừa/i.test(u1), u1.slice(0, 400));
  k('U2 (12:55) màn khách lẻ bấm nút: "Tiền trả lại 40.000đ — nhập mã trên bill trong App trước 10:00 02/01"; KHÔNG "Tiền thừa", không "Trả lại 0đ", không mã / QR',
    u2.includes('Tiền trả lại 40.000đ — nhập mã trên bill trong App trước 10:00 02/01') && !/Tiền thừa/.test(u2) && !/Trả lại 0đ/.test(u2) && !/<svg/.test(u2)
    && !u2.includes(f2.ma || 'x'), u2.slice(0, 400));
  k('U3 K5 tiền thừa làm tròn (không cờ): vẫn "Tiền thừa 499đ — nhập mã…" + dòng "Trả lại 7.000đ" như cũ', /Tiền thừa 499đ — nhập mã trên bill/.test(u3)
    && /Trả lại 7\.000đ/.test(u3) && !/Tiền trả lại/.test(u3), u3.slice(0, 400));

  datGio('2026-12-27T10:00:01');   // 24 giờ + 1 giây
  const ef3 = f3.ma ? await nhap(n9, f3.ma) : { status: 0 };
  k('K5c đơn thường (không bấm nút) có điểm: 24 giờ + 1 giây → 400 MA_HET_HAN (luật 24 giờ không đổi)', ef3.status === 400 && ef3.code === 'MA_HET_HAN', moTa(ef3));
  datGio('2027-01-02T10:00:00');   // đúng giây ngày 7
  const ef = f1.ma ? await nhap(n4, f1.ma) : { status: 0 };
  k('T12c đơn bấm nút, đúng giây ngày 7: nhận CẢ điểm 60 (60.000 ÷ 1.000 × 1) và tiền 40.000; hạn trả về 02/01', ef.status === 200 && ef.tien_thua === 40000 && ef.diem === 60
    && ef.het_han_luc === '2027-01-02T10:00:00' && (await soDu(n4.sdt)) === 40000, moTa(ef) + ' ' + J([ef.tien_thua, ef.diem, ef.het_han_luc, ef.ly_do_diem]));
  const n10 = await khach(), n11 = await khach();
  const diemCua = (sdt) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const nd4 = f4.ma ? await goi('POST', '/kh/nhan-diem', { ma: f4.ma }, n10.tk) : { status: 0 };
  datGio('2027-01-02T10:00:01');   // ngày 7 + 1 giây
  const nd5 = f5.ma ? await goi('POST', '/kh/nhan-diem', { ma: f5.ma }, n11.tk) : { status: 0 };
  k('T12e cửa cũ POST /nhan-diem cùng hạn theo đơn: đúng giây ngày 7 → 200, điểm 60; ngày 7 + 1 giây → 400 MA_HET_HAN "…lúc 10:00 02/01.", điểm 0',
    nd4.status === 200 && (await diemCua(n10.sdt)) === 60 && nd5.status === 400 && nd5.code === 'MA_HET_HAN' && /10:00 02\/01/.test(nd5.error || '')
    && (await diemCua(n11.sdt)) === 0, J([moTa(nd4), await diemCua(n10.sdt), moTa(nd5), await diemCua(n11.sdt)]));
  const ef2 = f2.ma ? await nhap(n8, f2.ma) : { status: 0 };
  const diem8 = await so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [n8.sdt]);
  k('T12d đơn bấm nút, ngày 7 + 1 giây → 400 MA_HET_HAN, ví 0, điểm 0', ef2.status === 400 && ef2.code === 'MA_HET_HAN' && (await soDu(n8.sdt)) === 0 && diem8 === 0,
    moTa(ef2) + ' ' + J([await soDu(n8.sdt), diem8]));
  await datCai({ loyalty_enabled: 'false', nhandiem_enabled: '0' });

  // ── [G] Huỷ · đơn thử · hoàn có duyệt · xoá đơn ──
  muc('[G] Huỷ / đơn thử / hoàn có duyệt / xoá — tiền thối đi đúng như tiền lẻ (QĐ 16.12)');
  datGio('2026-12-28T10:00:00');
  const hoanTM = async (id) => so("SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien_mat WHERE order_id = ? AND cach = 'tien_mat'", [id]);
  const g1 = await ban(60000, { dua: 100000, giu: true });
  const h1 = g1.id ? await goi('PUT', `/pos/orders/${g1.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, tk.manager) : { status: 0 };
  k('T13 huỷ đơn khách lẻ còn chờ → trả lại tiền mặt 100.000 (60.000 + 40.000), trạng thái huy', h1.status === 200 && (await hoanTM(g1.id)) === 100000
    && (await don(g1.id))?.tien_thoi_trang_thai === 'huy', moTa(h1) + ' ' + J([g1.id && await hoanTM(g1.id), g1.id && (await don(g1.id))?.tien_thoi_trang_thai]));
  const n5 = await khach();
  const eh = g1.ma ? await nhap(n5, g1.ma) : { status: 0 };
  k('T13b nhập mã sau huỷ → 400 DON_DA_HUY, ví 0', eh.status === 400 && eh.code === 'DON_DA_HUY' && (await soDu(n5.sdt)) === 0, moTa(eh));
  const a6 = await khach();
  const g2 = await ban(60000, { sdt: a6.sdt, dua: 100000, giu: true });
  const h2 = g2.id ? await goi('PUT', `/pos/orders/${g2.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, tk.manager) : { status: 0 };
  k('T13c huỷ đơn khách TK → hoàn 60.000 vào ví, tiền thối 40.000 để nguyên: ví 100.000, trạng thái vẫn vao_vi', h2.status === 200 && (await soDu(a6.sdt)) === 100000
    && (await don(g2.id))?.tien_thoi_trang_thai === 'vao_vi', moTa(h2) + ' ' + J([await soDu(a6.sdt)]));
  const a7 = await khach();
  const g3 = await ban(60000, { sdt: a7.sdt, dua: 100000, giu: true });
  const h3 = g3.id ? await goi('PUT', `/pos/orders/${g3.id}/don-thu`, { pin: PIN }, tk.owner) : { status: 0 };
  k('T13d đơn thử khách TK → thu hồi tiền thối khỏi ví (ví 0), trạng thái huy', h3.status === 200 && (await soDu(a7.sdt)) === 0 && (await don(g3.id))?.tien_thoi_trang_thai === 'huy',
    moTa(h3) + ' ' + J([await soDu(a7.sdt), g3.id && (await don(g3.id))?.tien_thoi_trang_thai]));
  const g4 = await ban(60000, { dua: 100000, giu: true });
  const n6 = await khach();
  if (g4.ma) await nhap(n6, g4.ma);
  const daNhan4 = await soDu(n6.sdt);
  const h4 = g4.id ? await goi('PUT', `/pos/orders/${g4.id}/don-thu`, { pin: PIN }, tk.owner) : { status: 0 };
  k('T13e đơn thử khách lẻ đã nhận qua mã → thu hồi ở ví người nhận (40.000 → 0)', h4.status === 200 && daNhan4 === 40000 && (await soDu(n6.sdt)) === 0,
    moTa(h4) + ' ' + J([daNhan4, await soDu(n6.sdt)]));
  // T13g (ma trận huỷ: ô 'da_nhan' để nguyên): huỷ đơn khách lẻ ĐÃ có người nhận 40.000 qua mã → quán chỉ trả tiền mặt phần hàng 60.000 (KHÔNG trả X
  // lần nữa), ví người nhận giữ 40.000, trạng thái vẫn da_nhan
  const g13g = await ban(60000, { dua: 100000, giu: true });
  const n13 = await khach();
  const e13g = g13g.ma ? await nhap(n13, g13g.ma) : { status: 0 };
  const h13g = g13g.id ? await goi('PUT', `/pos/orders/${g13g.id}/cancel`, { ly_do_ma: 'khach_doi_y' }, tk.manager) : { status: 0 };
  k('T13g huỷ đơn khách lẻ đã nhận qua mã → 200; tiền mặt trả 60.000 (không gồm 40.000); ví người nhận vẫn 40.000; trạng thái da_nhan', e13g.status === 200
    && h13g.status === 200 && (await hoanTM(g13g.id)) === 60000 && (await soDu(n13.sdt)) === 40000 && (await don(g13g.id))?.tien_thoi_trang_thai === 'da_nhan',
    J([moTa(e13g), moTa(h13g), g13g.id && await hoanTM(g13g.id), await soDu(n13.sdt), g13g.id && (await don(g13g.id))?.tien_thoi_trang_thai]));
  // T13f: dòng "Đơn thử" của Đối soát = tiền mặt THẬT ở két của đơn thử (60.000 + 40.000 khách để lại) × 2 đơn (g3, g4 — bán 28/12)
  const ds28 = await doiSoat.tongHop('2026-12-28', '2026-12-28').catch((e) => ({ loi: e.message }));
  k('T13f Đối soát dòng đơn thử 28/12: 2 đơn, tiền mặt 200.000 (gồm 2 × 40.000 tiền trả lại khách để lại)', ds28.huy_don?.don_thu?.so_don === 2
    && ds28.huy_don?.don_thu?.tien_mat === 200000, J(ds28.huy_don?.don_thu || ds28.loi));
  // T18: lịch sử ví App (GET /api/kh/vi) nói "tiền trả lại" cho dòng của đơn bấm nút — người có TK (a7) lẫn người nhập mã (n6); có dòng thu hồi đơn thử
  const vi = async (kh) => ((await goi('GET', '/kh/vi', undefined, kh.tk)).data || []).map((d) => [d.so_tien, d.ghi_chu]);
  const vi7 = await vi(a7), vi6 = await vi(n6);
  const dungChu = (ds) => ds.length === 2 && ds.some(([s, c]) => s === 40000 && /^Tiền trả lại đơn #HD\d+$/.test(c)) && ds.some(([s, c]) => s === -40000 && c === 'Thu hồi tiền trả lại đơn thử');
  k('T18 GET /kh/vi: "Tiền trả lại đơn #<số bill>" +40.000 và "Thu hồi tiền trả lại đơn thử" −40.000 (khách TK và người nhập mã)', dungChu(vi7) && dungChu(vi6), J([vi7, vi6]));
  const g5 = await ban(60000, { dua: 100000, giu: true });
  const h5 = g5.id ? await goi('POST', '/pos/hoan', { order_id: g5.id, so_tien: 100000, cach: 'tien_mat', ly_do: 'Khách trả lại', ma_gui: 'tt2-' + ngauNhien(), pin: PIN }, tk.owner)
    : { status: 0 };
  const n7 = await khach();
  const eh5 = g5.ma ? await nhap(n7, g5.ma) : { status: 0 };
  k('T14 hoàn có duyệt cả 100.000 (trần gồm tiền thối còn chờ) → 200, tiền thối đóng huy, nhập mã sau đó không nhận', h5.status === 200
    && (await don(g5.id))?.tien_thoi_trang_thai === 'huy' && eh5.status !== 200 && (await soDu(n7.sdt)) === 0,
    moTa(h5) + ' ' + J([g5.id && (await don(g5.id))?.tien_thoi_trang_thai, moTa(eh5)]));
  // T15 xoá đơn khách lẻ còn chờ (chủ quán): đơn + mã bill cùng mất (như tiền lẻ — LAM-TRON-1b xoá mã chưa nhập) → nhập mã sau đó không nhận, không ví nào tăng
  const g15 = await ban(60000, { dua: 100000, giu: true });
  const h15 = g15.id ? await goi('DELETE', `/pos/orders/${g15.id}`, undefined, tk.owner) : { status: 0 };
  const n15 = await khach();
  const e15 = g15.ma ? await nhap(n15, g15.ma) : { status: 0 };
  k('T15 xoá đơn khách lẻ còn chờ 40.000 → 200; đơn + mã bill không còn; nhập mã sau đó không nhận, ví 0', g15.order?.tien_thoi === 40000 && h15.status === 200
    && !(await don(g15.id)) && (await so('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE order_id = ?', [g15.id])) === 0 && e15.status !== 200
    && (await soDu(n15.sdt)) === 0, J([moTa(h15), moTa(e15), await soDu(n15.sdt)]));
  // BC4 (trước [H] — [H] còn bán thêm ngày 28/12): đơn huỷ (g1, g2, g13g), đơn thử (g3, g4), đơn xoá (g15) không vào ô Tiền mặt; còn MỘT đơn tính doanh thu
  // là g5 (hoàn có duyệt — vẫn ở ngày bán, phần hoàn trừ ở ngày hoàn): tiền mặt 60.000 + 40.000 để lại = 100.000, để lại 40.000, doanh thu 60.000
  const b28 = await bcNgay('2026-12-28');
  k('BC4 ngày 28/12: đơn huỷ / đơn thử / đơn xoá không vào; chỉ đơn hoàn g5 → Tiền mặt 100.000, để lại 40.000, doanh thu 60.000, công thức khớp',
    N(b28.cash_revenue) === 100000 && N(b28.tien_thoi_revenue) === 40000 && N(b28.total_revenue) === 60000 && congThuc(b28) === 60000, J(b28));

  // ── [H] Cài đặt — chỉ chủ quán, đúng khoảng; đổi số chỉ áp đơn mới ──
  muc('[H] PUT /settings tien_thoi_* — chỉ chủ quán, 1.000–200.000đ, 1–30 ngày');
  const put = (s, the = tk.owner) => goi('PUT', '/pos/settings', { settings: s }, the);
  const s1 = await put({ tien_thoi_tran: '30000' }, tk.manager);
  const sx = await Promise.all([{ tien_thoi_tran: '999' }, { tien_thoi_tran: '200001' }, { tien_thoi_han_ngay: '0' }, { tien_thoi_han_ngay: '31' }, { tien_thoi_la: '1' }]
    .map((s) => put(s)));
  k('T16 quản lý → 403 CHI_CHU_QUAN; chủ quán 999đ / 200.001đ / 0 ngày / 31 ngày / khoá lạ → 400 CAI_DAT_KHONG_HOP_LE', s1.status === 403 && s1.code === 'CHI_CHU_QUAN'
    && sx.every((r) => r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE'), J([moTa(s1), ...sx.map(moTa)]));
  const sOk = await Promise.all([{ tien_thoi_tran: '1000' }, { tien_thoi_tran: '200000' }, { tien_thoi_han_ngay: '1' }, { tien_thoi_han_ngay: '30' }].map((s) => put(s)));
  k('T16b chủ quán 1.000 / 200.000 / 1 / 30 → 200', sOk.every((r) => r.status === 200), J(sOk.map(moTa)));
  await put({ tien_thoi_tran: '50000', tien_thoi_han_ngay: '7' });
  const g6 = await ban(60000, { dua: 100000, giu: true });
  await put({ tien_thoi_tran: '30000', tien_thoi_han_ngay: '3' });
  const g7 = await ban(60000, { dua: 100000, giu: true });
  const g8 = await ban(70000, { dua: 100000, giu: true });
  k('T16c đổi hạn 7 → 3, trần 50.000 → 30.000: đơn cũ giữ hạn 04/01; đơn mới hạn 31/12 (3 ngày); X 40.000 > trần mới → VUOT_TRAN; X 30.000 → 200',
    g6.order?.tien_thoi_het_han === '2027-01-04T10:00:00' && g7.chot?.code === 'TIEN_THOI_VUOT_TRAN' && g8.order?.tien_thoi_het_han === '2026-12-31T10:00:00'
    && (await don(g6.id))?.tien_thoi_het_han === '2027-01-04T10:00:00', J([g6.order?.tien_thoi_het_han, moTa(g7.chot), g8.order?.tien_thoi_het_han]));
  await put({ tien_thoi_tran: '50000', tien_thoi_han_ngay: '7' });

  // K5 (cuối bài — không lệch số Đối soát các ca trên): khách đưa ĐỦ tổng chính xác nhưng THIẾU số đã tròn lên (42.800 < 43.000) → bấm nút vẫn được
  // (cổng chốt thanh-toan.js không đo theo số đã tròn khi có cờ; taoDon xét theo tổng chính xác)
  const k5d = await ban(42501, { dua: 42800, giu: true });
  k('K5d bấm nút, vãng lai 42.501 đưa 42.800 (dưới số tròn 43.000) → 200, tien_thoi 299 chờ, không làm tròn', k5d.chot.status === 200 && k5d.order?.tien_thoi === 299
    && k5d.order?.tien_thoi_trang_thai === 'cho' && k5d.order?.lam_tron == null, moTa(k5d.chot) + ' ' + J(k5d.order && [k5d.order.tien_thoi, k5d.order.lam_tron]));

  // T4b: không sinh được mã bill cho tiền trả lại chờ nhận → KHÔNG ghi đơn (rollback cả đơn: tiền khách không bao giờ thiếu chìa khoá)
  const soDon = () => so('SELECT COUNT(*) AS n FROM pos_orders');
  const truoc4b = await soDon();
  maBillHong = true;
  const t4b = await ban(60000, { dua: 100000, giu: true }).finally(() => { maBillHong = false; });
  k('T4b ghiMaBill hỏng (null) với đơn khách lẻ bấm nút → chốt không thành 200, số đơn không đổi (rollback)', t4b.chot.status !== 200 && (await soDon()) === truoc4b,
    J([moTa(t4b.chot), truoc4b, await soDon()]));

  // T7c Đối soát KHÉP KÍN trên cả đợt thử (24/12 → 31/01): vào ví + đã nhận + chờ + hết hạn + đã đóng = Σ tien_thoi đơn tạo trong kỳ; đã đóng > 0 (T6c, T13, T13d…)
  const dsAll = await doiSoat.tongHop('2026-12-24', '2027-01-31').catch((e) => ({ loi: e.message }));
  const tongCot = await so("SELECT COALESCE(SUM(tien_thoi), 0) AS n FROM pos_orders WHERE DATE(created_at) BETWEEN '2026-12-24' AND '2027-01-31'")
    .catch(() => -1);   // bản gốc chưa có cột → ca ĐỎ, không sập (SỐ CA in đủ)
  const tt = dsAll.tien_thoi || {};
  k('T7c khối "Không đủ tiền trả lại" khép kín: Σ năm dòng = Σ tien_thoi của kỳ, dòng đã đóng > 0', tongCot > 0 && tt.da_dong > 0
    && tt.vao_vi + tt.da_nhan + tt.cho + tt.het_han + tt.da_dong === tongCot, J([tt, tongCot]));

  // BC5 (K5, cuối bài — ngày riêng 10/01 chỉ có đơn KHÔNG bấm nút): tiền mặt = 60.000 + 43.000 (42.501 làm tròn +499) = 103.000 = két, để lại 0
  datGio('2027-01-10T10:00:00');
  await ban(60000, { dua: 100000 });
  await ban(42501, { dua: 50000 });
  const b10 = await bcNgay('2027-01-10');
  const d10 = await doiSoat.tongHop('2027-01-10', '2027-01-10').catch((e) => ({ loi: e.message }));
  k('BC5 (K5) ngày chỉ đơn thường: Tiền mặt 103.000 (gồm làm tròn +499) = két Đối soát, để lại 0, doanh thu 102.501', N(b10.cash_revenue) === 103000
    && d10.tien_mat?.ban === 103000 && N(b10.tien_thoi_revenue) === 0 && N(b10.lam_tron_revenue) === 499 && N(b10.total_revenue) === 102501, J([b10, d10.tien_mat?.ban]));

  // Màn Báo cáo THẬT (Reports.jsx › TheCachTra) — esbuild, khuôn thu_SUATIEN1.js [D]; formatPrice giả "[n]" để soi số
  const The = await dungTheCachTra().catch((e) => e.message);
  const veBc = (s) => (typeof The === 'function' ? chuCay(The({ s, formatPrice: (n) => `[${n}]` })) : `KHÔNG DỰNG ĐƯỢC: ${J(The)}`);
  const CAU_CU = 'Tiền mặt + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu';
  const CAU_MOI = '(Tiền mặt − tiền thối khách để lại) + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu';
  const s0 = { cash_revenue: 0, transfer_revenue: 0, balance_revenue: 0, san_revenue: 0, debt_revenue: 0, lam_tron_revenue: 0 };
  const ub1 = veBc({ ...s0, cash_revenue: 782000, tien_thoi_revenue: 255000 });
  k('UI1 (số demo) Tiền mặt [782000] + "gồm [527000] bán hàng" + "+ [255000] khách để lại tiền thối" + câu công thức mới; không câu cũ',
    ub1.includes('Tiền mặt[782000]') && ub1.includes('gồm [527000] bán hàng') && ub1.includes('+ [255000] khách để lại tiền thối') && ub1.includes(CAU_MOI)
    && !ub1.includes(CAU_CU), ub1);
  const ub2 = veBc({ ...s0, cash_revenue: 30000, tien_thoi_revenue: 0 }), ub2b = veBc({ ...s0, cash_revenue: 30000 });
  // chuỗi BẢN GỐC vẽ ra (Reports.jsx ở main 446a6a5c6, cùng đầu vào — chạy trên gốc 25.12) — so BẰNG, không chỉ "không chứa X" (soát vòng này, K3)
  const VE_GOC_30K = 'Tiền mặt[30000]Chuyển khoản[0]Trừ tài khoản[0]' + CAU_CU;
  k('UI2 (K5) không có tiền để lại (0 hoặc trường vắng — máy chủ cũ): màn BẰNG đúng chuỗi bản gốc vẽ (câu cũ, không dòng "bán hàng" / "khách để lại")',
    ub2 === VE_GOC_30K && ub2b === VE_GOC_30K, J([ub2, ub2b]));
  const ub3 = veBc({ ...s0, cash_revenue: 143499, tien_thoi_revenue: 40000, lam_tron_revenue: 499 });
  k('UI3 ngày có cả làm tròn: "gồm [103499] bán hàng" + "+ [40000] khách để lại tiền thối" + dòng "gồm làm tròn +[499]" giữ nguyên', ub3.includes('gồm [103499] bán hàng')
    && ub3.includes('+ [40000] khách để lại tiền thối') && ub3.includes('gồm làm tròn +[499]') && ub3.includes(CAU_MOI), ub3);

  sv.close();
  console.log(`\nSỐ CA thu_TIENTHUA2: ${dat + hong}`);
  console.log(`TIEN-THUA-2: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('  ✗ bài thử sập: ' + (e && e.stack || e)); console.log(`TIEN-THUA-2: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
