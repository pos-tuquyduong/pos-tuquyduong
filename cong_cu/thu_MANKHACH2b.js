#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ MANKHACH-2b — màn khách khi thu tiền: hoá đơn mọi cách trả, tiền mặt theo số máy chủ làm tròn, "Cảm ơn" có khách đưa / trả lại / tiền thừa
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có buocThuManKhach, /quay/thu, màn tiền mặt, ManCamOn). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_MANKHACH2b.js
 *  [A] tinh.js thuần · [B] ThuTien.jsx THẬT (React tối giản, bấm nút trên cây vẽ) · [C] máy chủ THẬT trên kho tạm (khuôn thu_MANKHACH1.js:
 *  database.js + libsql, chỉ thay ketNoiKho, payOS giả 127.0.0.1) · [D] ManThu.jsx THẬT vẽ bằng react-dom/server (khuôn thu_QUET2b.js) ·
 *  [E] chỗ nối BanHangMoi / MaGhep / api (DÒ CHUỖI — giới hạn: không chạy màn Bán hàng thật).
 *  Mọi số tiền ghi TAY (không sinh từ code). Luật chủ quán: phiếu "Chat duyệt kế hoạch" (Q1 chạm nút thu · Q5 b: trước PIN không số trừ / còn lại).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_mankhach2b_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_mk2b_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_mk2b_kh_' + ngauNhien();
const KHOA = { id: 'id_' + ngauNhien(), api: 'api_' + ngauNhien(), ck: 'ck_' + ngauNhien() };
process.env.PAYOS_CLIENT_ID = KHOA.id; process.env.PAYOS_API_KEY = KHOA.api; process.env.PAYOS_CHECKSUM_KEY = KHOA.ck;
process.env.PAYOS_RETURN_URL = 'https://thu.mankhach2b.local/tra-ve';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const chuoiKy = (d) => Object.keys(d).sort().map((x) => `${x}=${d[x] == null ? '' : d[x]}`).join('&');
const hmac = (s) => crypto.createHmac('sha256', KHOA.ck).update(s).digest('hex');
const H_KHOA = 'X-Man-Khach-Khoa';
const vn = (n) => n.toLocaleString('vi-VN');
/** Chuỗi KHÔNG chứa số nào trong danh sách (dạng thô 31337 lẫn dạng tiền 31.337). */
const khongSo = (tho, ...ds) => ds.every((n) => !tho.includes(String(n)) && !tho.includes(vn(n)));
const KHOA_LO = /balance|so_du|diem|points|phone|"ma"|signup|code/i;

/** Dựng một thành phần .jsx THẬT bằng esbuild + react-dom/server (khuôn thu_QUET2b.js). ten = tên export. */
function dung(tep, ten = 'default') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({
    stdin: { contents: `import * as M from ${JSON.stringify(tep)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (p) => renderToStaticMarkup(createElement(M[${JSON.stringify(ten)}], p));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent', loader: { '.css': 'empty', '.png': 'dataurl' },
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports.ve;
}

async function main() {
  // ═════════════ [A] Hàm thuần quầy — luật Q1 ═════════════
  muc('[A] tinh.js — buocThuManKhach (Q1: chỉ khi CHẠM nút thu) · phimTien');
  let T = {};
  try { T = await import(pathToFileURL(path.join(SRC, 'pages', 'BanHang', 'tinh.js')).href); } catch (e) { k('nạp tinh.js', false, e.message); }
  const bt = typeof T.buocThuManKhach === 'function' ? T.buocThuManKhach : () => 'khong_co_ham';
  k('A1 chưa có số máy chủ (coSo sai) → null dù đã chạm tờ', bt({ coSo: false, cach: 'tien_mat', dua: 50000 }) === null, J(bt({ coSo: false, cach: 'tien_mat', dua: 50000 })));
  k('A2 tiền mặt CHỈ đang được chọn (chưa chạm tờ, chưa mở bàn phím) → null (không hứa số tròn lúc giỏ)', bt({ coSo: true, cach: 'tien_mat', dua: 0, moPhim: false }) === null);
  k('A2b không truyền dua / moPhim (mặc định) → null', bt({ coSo: true, cach: 'tien_mat' }) === null, J(bt({ coSo: true, cach: 'tien_mat' })));
  k('A3 chạm tờ 50.000 → { cach: tien_mat, khach_dua: 50000 }', J(bt({ coSo: true, cach: 'tien_mat', dua: 50000 })) === J({ cach: 'tien_mat', khach_dua: 50000 }));
  k('A4 mở "Số tiền khác" (chưa gõ) → { tien_mat, khach_dua 0 }', J(bt({ coSo: true, cach: 'tien_mat', dua: 0, moPhim: true })) === J({ cach: 'tien_mat', khach_dua: 0 }));
  k('A5 đang trừ tài khoản → { cach: tai_khoan } KHÔNG kèm số (Q5 b) kể cả đã chạm tờ', J(bt({ coSo: true, trongTK: true, cach: 'tien_mat', dua: 50000 })) === J({ cach: 'tai_khoan' }));
  k('A6 chuyển khoản (chưa bấm Hiện mã QR) → null — QR lên màn khách qua phiên', bt({ coSo: true, cach: 'chuyen_khoan', dua: 50000 }) === null);
  const pt = typeof T.phimTien === 'function' ? T.phimTien : () => NaN;
  k('A7 phimTien: 5+"0" → 50 · 50+"000" → 50.000 · 123+"⌫" → 12 · 0+"7" → 7', pt(5, '0') === 50 && pt(50, '000') === 50000 && pt(123, '⌫') === 12 && pt(0, '7') === 7,
    J([pt(5, '0'), pt(50, '000'), pt(123, '⌫'), pt(0, '7')]));
  // Soát lần 1 lỗi 1: bước thu gắn MỘT lần dựng khối thu — khoá quay về y cũ (đơn sau cùng giỏ / thêm rồi xoá món) KHÔNG làm bước cũ sống lại
  const tk8 = typeof T.buocThuTheoKhoa === 'function' ? T.buocThuTheoKhoa : (s) => s;
  const TRONG = T.BUOC_THU_TRONG || { khoa: '', buoc: null };
  const B50 = { cach: 'tien_mat', khach_dua: 50000 };
  const chuoi = (...khoa) => khoa.reduce((s, x) => (x === 'CHAM' ? { ...s, buoc: B50 } : tk8(s, x)), TRONG);
  k('A8 cùng khoá → giữ nguyên bước vừa chạm', J(chuoi('42750-A', 'CHAM', '42750-A').buoc) === J(B50), J(chuoi('42750-A', 'CHAM', '42750-A')));
  k('A9 đơn 1 chạm tờ 50.000 → thu xong (giỏ rỗng) → đơn 2 CÙNG giỏ → bước = null (màn khách về giỏ, không "Khách đưa 50.000")',
    chuoi('42750-A', 'CHAM', '0-', '42750-A').buoc === null, J(chuoi('42750-A', 'CHAM', '0-', '42750-A')));
  k('A9b chạm tờ → thêm món → xoá món đó (khoá quay về) → bước = null', chuoi('42750-A', 'CHAM', '85500-AB', '42750-A').buoc === null, J(chuoi('42750-A', 'CHAM', '85500-AB', '42750-A')));
  k('A9c khoá mới từ trạng thái trống → { khoa, buoc: null }', J(tk8(TRONG, '42750-A')) === J({ khoa: '42750-A', buoc: null }), J(tk8(TRONG, '42750-A')));
  // Soát lần 2 lỗi 2: MỘT vị từ "quầy còn thật sự trừ tài khoản" — bỏ PIN, số dư về 0, chọn lại cùng khách (giỏ không đổi) → màn về giỏ
  const cd = typeof T.buocConDung === 'function' ? T.buocConDung : (b) => b;
  const TKB = { cach: 'tai_khoan' };
  k('A10 bước "tài khoản" mà quầy KHÔNG còn trừ (truTK sai) → null; còn trừ → giữ nguyên', cd(TKB, { truTK: false }) === null && J(cd(TKB, { truTK: true })) === J(TKB),
    J([cd(TKB, { truTK: false }), cd(TKB, { truTK: true })]));
  k('A10b bước tiền mặt: quầy không trừ → giữ; quầy ĐANG trừ (bước tiền mặt cũ trước khi bấm "Dùng" ví mẹ) → null; không bước → null',
    J(cd(B50, { truTK: false })) === J(B50) && cd(B50, { truTK: true }) === null && cd(null, { truTK: true }) === null, J([cd(B50, { truTK: false }), cd(B50, { truTK: true })]));

  // ═════════════ [B] ThuTien.jsx THẬT — chạm nút → onBuocThu ═════════════
  muc('[B] ThuTien.jsx thật — chạm nút thu báo đúng bước cho màn khách (nối dây, không chỉ hàm thuần)');
  {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const tao = (type, props) => ({ type, props: props || {} });
    let hang = [];   // giá trị useState đặt sẵn theo thứ tự gọi (dua, moPhim)
    globalThis.__MK2B_REACT = { useState: (d) => [hang.length ? hang.shift() : (typeof d === 'function' ? d() : d), () => {}], jsx: tao, jsxs: tao, Fragment: 'frag' };
    const vo = { name: 'mk2b', setup(b) { b.onResolve({ filter: /^react(\/jsx-runtime)?$/ }, () => ({ path: 'react', namespace: 'mk2b' }));
      b.onLoad({ filter: /.*/, namespace: 'mk2b' }, () => ({ loader: 'js', contents: 'module.exports = globalThis.__MK2B_REACT;' })); } };
    let Thu = null;
    try {
      const kq = await esbuild.build({ entryPoints: [path.join(SRC, 'pages', 'BanHang', 'ThuTien.jsx')], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
        logLevel: 'silent', plugins: [vo] });
      const m = { exports: {} };
      new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
      Thu = m.exports.default;
    } catch (e) { k('B0 dựng được ThuTien.jsx', false, e.message.slice(0, 160)); }
    const chu = (n) => (n == null || typeof n === 'boolean' ? '' : Array.isArray(n) ? n.map(chu).join('') : typeof n !== 'object' ? String(n) : chu(n.props?.children));
    const nut = (n, ra = []) => { if (Array.isArray(n)) n.forEach((x) => nut(x, ra)); else if (n && typeof n === 'object') { if (n.type === 'button') ra.push(n); nut(n.props?.children, ra); } return ra; };
    const bam = (props, chuNut, dat = []) => {
      hang = [...dat];
      const bao = [];
      const cay = Thu({ coSo: true, tong: 42750, phaiTra: 42750, khach: null, soDuDung: 0, soDuMeDung: 0, cachTra: 'tien_mat', onCachTra() {}, cachConLai: 'tien_mat', onCachConLai() {},
        laNap: false, laThe: false, laGift: false, dungMe: false, onDungMe() {}, dangGui: false, onThu() {}, onBuocThu: (b) => bao.push(b), ...props });
      const ds = nut(cay);
      const n = ds.find((x) => chu(x) === chuNut) || ds.find((x) => chu(x).includes(chuNut));   // khớp ĐÚNG trước (phím "0" ≠ tờ "50.000đ")
      if (!n) return 'không thấy nút ' + chuNut;
      n.props.onClick();
      return bao.length ? bao[bao.length - 1] : 'không báo';
    };
    if (Thu) {
      k('B1 chạm "Đúng tiền" (vãng lai 42.750 → tờ 43.000) → { tien_mat, khach_dua 43000 }', J(bam({}, 'Đúng tiền')) === J({ cach: 'tien_mat', khach_dua: 43000 }), J(bam({}, 'Đúng tiền')));
      k('B2 chạm tờ 50.000đ → khach_dua 50000', J(bam({}, '50.000đ')) === J({ cach: 'tien_mat', khach_dua: 50000 }), J(bam({}, '50.000đ')));
      k('B3 chạm "Số tiền khác…" → khach_dua 0', J(bam({}, 'Số tiền khác')) === J({ cach: 'tien_mat', khach_dua: 0 }), J(bam({}, 'Số tiền khác')));
      k('B4 bàn phím đang mở, đã gõ 5, chạm "0" → khach_dua 50', J(bam({}, '0', [5, true]).khach_dua) === '50', J(bam({}, '0', [5, true])));
      const kh = { phone: '0912000999', name: 'K', balance: 30000 };
      k('B5 chạm "Trừ tài khoản" (khách có số dư) → { tai_khoan } không số', J(bam({ khach: kh }, 'Trừ tài khoản')) === J({ cach: 'tai_khoan' }), J(bam({ khach: kh }, 'Trừ tài khoản')));
      k('B6 đang trừ tài khoản, chạm "Còn lại: Tiền mặt" → vẫn { tai_khoan }', J(bam({ khach: kh, cachTra: 'tai_khoan', soDuDung: 30000, phaiTra: 12750 }, 'Còn lại: Tiền mặt')) === J({ cach: 'tai_khoan' }));
      k('B7 chạm "Chuyển khoản" → null (màn khách về giỏ)', bam({}, 'Chuyển khoản') === null, J(bam({}, 'Chuyển khoản')));
      k('B8 chạm "Tiền mặt" (chỉ chọn cách) → null', bam({ cachTra: 'chuyen_khoan' }, 'Tiền mặt') === null, J(bam({ cachTra: 'chuyen_khoan' }, 'Tiền mặt')));
      hang = [];
      let sap = '';
      try { const ds = nut(Thu({ coSo: true, tong: 42750, phaiTra: 42750, khach: null, soDuDung: 0, soDuMeDung: 0, cachTra: 'tien_mat', onCachTra() {}, cachConLai: 'tien_mat', onCachConLai() {},
        laNap: false, laThe: false, dungMe: false, onDungMe() {}, dangGui: false, onThu() {} }));
        for (const t of ['Đúng tiền', 'Số tiền khác…', 'Chuyển khoản']) ds.find((x) => chu(x).includes(t)).props.onClick(); } catch (e) { sap = e.message; }
      k('B9 (K5) không truyền onBuocThu (màn cũ / bài cũ) → chạm tờ không sập', sap === '', sap);
      const con = { phone: '0912000998', name: 'Con', balance: 0, parent_phone: '0912000997', parent_balance: 20000 };
      const b10 = bam({ khach: con, cachTra: 'tai_khoan', soDuDung: 0, soDuMeDung: 0, phaiTra: 42750 }, '50.000đ');
      k('B10 khách con (ví riêng 0, ví mẹ CHƯA bấm Dùng): "Trừ tài khoản" mà số trừ 0 → chạm tờ 50.000 → { tien_mat, 50000 } (quầy thu tiền mặt thật)',
        J(b10) === J({ cach: 'tien_mat', khach_dua: 50000 }), J(b10));
    } else for (const t of ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10']) k(`${t} (không dựng được ThuTien.jsx)`, false);
  }

  // ═════════════ [C] Máy chủ thật ═════════════
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const { hetHanMa, gioHetChu } = require(path.join(GOC, 'server', 'utils', 'maBill.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const sx = require(path.join(GOC, 'server', 'utils', 'sxApi.js'));
  sx.checkStock = async () => ({ sufficient: true });
  const gia = express();
  gia.use(express.json());
  gia.post('/v2/payment-requests', (req, res) => {
    const data = { orderCode: req.body.orderCode, amount: req.body.amount, description: req.body.description, status: 'PENDING',
      paymentLinkId: 'pl_' + req.body.orderCode, qrCode: 'QR_GIA_' + req.body.orderCode, checkoutUrl: 'https://gia/' + req.body.orderCode };
    res.json({ code: '00', desc: 'success', data, signature: hmac(chuoiKy(data)) });
  });
  const svGia = await new Promise((ok) => { const s = gia.listen(0, '127.0.0.1', () => ok(s)); });
  process.env.PAYOS_BASE_URL = `http://127.0.0.1:${svGia.address().port}`;
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/man-khach', require(R('man-khach.js')));
  const mk = require(path.join(GOC, 'server', 'utils', 'manKhach.js'));
  const vc = require(path.join(GOC, 'server', 'utils', 'voucherCode.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const chuId = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const tkChu = jwt.sign({ userId: chuId }, KHOA_NV, { expiresIn: '1h' });
  const nvId = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_mk2b', 'x', 'NV', 'staff', 1)")).lastInsertRowid);
  const tkNv = jwt.sign({ userId: nvId }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['nhandiem_enabled', '0'], ['nhandiem_han_gio', '24'], ['man_khach_hien_ten', '0']]) await datCaiDat(a, b);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const datGia = (g) => db.run('UPDATE pos_products SET price = ?, ton_gan_nhat = NULL WHERE id = ?', [g, sp.id]);
  const mon = () => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1, from_package: false }];
  const goi = async (method, url, body, tk, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  let soQuay = 0;
  const capQuay = async () => {
    const q = (await goi('POST', '/man-khach/quay/mo', {}, tkNv)).j;
    const g = (await goi('POST', '/man-khach/ghep', { ma: q.ma, ten: 'Màn ' + (++soQuay) })).j;
    return { id: q.quay_id, khoa: g.khoa };
  };
  const tt = async (q) => { const r = await goi('GET', '/man-khach/trang-thai', undefined, null, { [H_KHOA]: q.khoa }); return { ...r.j, tho: r.tho }; };
  const baoThu = (q, than, thu, tk = tkNv) => goi('POST', '/man-khach/quay/thu', { quay_id: q.id, than, thu }, tk);
  const baoPhien = (q, id) => goi('POST', '/man-khach/quay/phien', { quay_id: q.id, phien_id: id }, tkNv);
  const vangLai = () => ({ customer_name: 'Khách lẻ', items: mon() });
  let soKhach = 0;
  const khach = async (napVi = 0) => {
    const sdt = '0938' + String(600000 + (++soKhach));
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Tên Bí Mật ' + soKhach, getNow()]);
    if (napVi) await goi('POST', '/wallets/topup', { phone: sdt, amount: napVi }, tkChu);
    await goi('POST', '/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' }, tkNv);
    return sdt;
  };
  const coTK = (sdt) => ({ customer_phone: sdt, customer_name: 'Tên Bí Mật', items: mon() });

  muc('[C1] Bước thu TIỀN MẶT trước khi có phiên — số máy chủ làm tròn (bảng viết tay)');
  const q1 = await capQuay();
  const BANG = [   // [giá, có TK?, lam_tron, phải trả, tiền thừa, vào TK?] — viết tay theo luật 16.12
    [42750, false, 250, 43000, 250, false], [42250, false, -250, 42000, 0, false], [42500, false, -500, 42000, 0, false], [42501, false, 499, 43000, 499, false],
    [42000, false, 0, 42000, 0, false], [42250, true, 750, 43000, 0, true],
  ];
  const sdtTM = await khach(31337);
  for (const [g, tk, lt, pt2, thua, vaoTk] of BANG) {
    await baoThu(q1, null, null);   // đổi giá giữa chừng không phải luồng quầy — xoá bước cũ để mỗi dòng bảng tính từ đầu
    await datGia(g);
    const r = await baoThu(q1, tk ? coTK(sdtTM) : vangLai(), { cach: 'tien_mat', khach_dua: 0 });
    const s = await tt(q1), t = s.thu || {};
    k(`C1 ${vn(g)}${tk ? ' (có TK)' : ''} → phải trả ${vn(pt2)} · làm tròn ${lt > 0 ? '+' : ''}${lt}${thua ? ' · tiền thừa ' + thua : ''}${vaoTk ? ' · vào TK' : ''}`,
      la(r, 200) && s.che_do === 'thu' && t.cach === 'tien_mat' && t.tong === g && t.phai_tra === pt2 && t.lam_tron === lt && (t.tien_thua || 0) === thua && !!t.vao_tk === vaoTk
        && !t.qr && Array.isArray(t.mon) && t.mon.length === 1, `${mt(r)} ${s.che_do} ${J(t).slice(0, 220)}`);
    if (tk) {
      k('C1b có TK: KHÔNG lộ SĐT / tên / số dư 31.337 / khoá nhạy cảm', !s.tho.includes(sdtTM) && !s.tho.includes('Tên Bí Mật') && khongSo(s.tho, 31337) && !KHOA_LO.test(s.tho), s.tho.slice(0, 300));
    }
  }
  await datGia(42750);
  await baoThu(q1, vangLai(), { cach: 'tien_mat', khach_dua: 50000 });
  const s50 = (await tt(q1)).thu || {};
  k('C2 khách đưa 50.000 → khach_dua 50.000 · trả lại 7.000 (máy chủ tính: 50.000 − 43.000)', s50.khach_dua === 50000 && s50.tra_lai === 7000, J(s50));
  await baoThu(q1, vangLai(), { cach: 'tien_mat', khach_dua: 40000 });
  const s40 = (await tt(q1)).thu || {};
  k('C2b khách đưa 40.000 (thiếu) → không có trả lại', s40.khach_dua === 40000 && (s40.tra_lai == null), J(s40));
  await baoThu(q1, vangLai(), null);
  k('C3 quầy báo null (đổi giỏ / bỏ chọn) → màn về rảnh', (await tt(q1)).che_do === 'ranh');

  muc('[C2] Gift card · trả bằng tài khoản (Q5 b) · tên khách theo cài đặt');
  const mgId = Number((await db.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('MG thử', 42750, 42750, 1, 0, ?, ?)",
    [getNow(), getNow()])).lastInsertRowid);
  await baoThu(q1, { customer_name: 'Khách lẻ', items: [], gift_card: { menh_gia_id: mgId, so_luong: 1 } }, { cach: 'tien_mat', khach_dua: 0 });
  const sg = (await tt(q1)).thu || {};
  k('C4 gift card 42.750 tiền mặt → hoá đơn, tên dòng là gift card (không "Món"), KHÔNG làm tròn (phải trả 42.750)',
    sg.cach === 'tien_mat' && sg.phai_tra === 42750 && !sg.lam_tron && /Gift card/.test(J(sg.mon)) && !/"ten":"Món"/.test(J(sg.mon)), J(sg).slice(0, 260));
  const sdtTK = await khach(31337);
  await baoThu(q1, coTK(sdtTK), { cach: 'tai_khoan' });
  const stk = await tt(q1), tk1 = stk.thu || {};
  k('C5 trừ tài khoản TRƯỚC PIN (Q5 b) → hoá đơn + chờ PIN, KHÔNG số trừ / còn lại / phải trả / làm tròn',
    stk.che_do === 'thu' && tk1.cach === 'tai_khoan' && tk1.cho_pin === true && tk1.tong === 42750 && !('tru_tai_khoan' in tk1) && !('con_lai' in tk1) && !('phai_tra' in tk1) && !('lam_tron' in tk1),
    J(tk1).slice(0, 260));
  k('C5b trước PIN: không lộ số dư 31.337, phần còn lại 11.413, tiền mặt 12.000, SĐT, tên', khongSo(stk.tho, 31337, 11413) && !stk.tho.includes(sdtTK) && !stk.tho.includes('Tên Bí Mật')
    && !KHOA_LO.test(stk.tho), stk.tho.slice(0, 300));
  await datCaiDat('man_khach_hien_ten', '1');
  const sTen = (await tt(q1)).thu || {};
  await datCaiDat('man_khach_hien_ten', '0');
  k('C6 chủ quán bật hiện tên → có ten_khach; tắt → không (cùng cài đặt với QR)', sTen.ten_khach === 'Tên Bí Mật' && !tk1.ten_khach, J([sTen.ten_khach, tk1.ten_khach]));

  muc('[C3] Lúc GIỎ (chọn voucher) tổng như hôm nay — không hứa số tròn · thứ tự với QR');
  const qv = await capQuay();
  const sdtV = await khach(0);
  { const tx = await db.beginTransaction();
    try { await vc.phatVoucher(tx, { ten: 'MK2b', kieu: 'tien', gia_tri: 1000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', han_ngay: 30, chinh_chu: 0 }, sdtV, 'tay', {}); await tx.commit(); }
    catch (e) { await tx.rollback(); throw e; } }
  await datGia(42250);
  await goi('POST', '/man-khach/quay/gio', { quay_id: qv.id, than: coTK(sdtV) }, tkNv);
  const sGio = await tt(qv);
  k('C7 lúc giỏ (chọn voucher): tong 42.250 — KHÔNG phải_trả / làm tròn', sGio.che_do === 'chon_voucher' && sGio.chon_voucher?.tong === 42250 && !/phai_tra|lam_tron/.test(sGio.tho),
    `${sGio.che_do} ${J(sGio.chon_voucher?.tong)}`);
  await baoThu(qv, coTK(sdtV), { cach: 'tien_mat', khach_dua: 0 });
  const sGioThu = await tt(qv);
  k('C7b chạm nút thu tiền mặt → hoá đơn 43.000 (+750 vào TK)', sGioThu.che_do === 'thu' && sGioThu.thu?.phai_tra === 43000, J(sGioThu.thu).slice(0, 200));
  await baoThu(qv, coTK(sdtV), null);
  const sGioLai = await tt(qv);
  k('C7c bỏ bước thu → về lại giỏ 42.250', sGioLai.che_do === 'chon_voucher' && sGioLai.chon_voucher?.tong === 42250, sGioLai.che_do);
  // Soát lần 2 lỗi 1: hoá đơn ở bước thu có ĐỦ dòng giảm / phí giao (nghiệm thu 1 "món, giảm, tổng") — cả tiền mặt lẫn tài khoản
  const maVc = (await db.queryOne('SELECT code FROM pos_voucher_grants WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [sdtV]))?.code;
  await baoThu(qv, { ...coTK(sdtV), vouchers: [maVc] }, { cach: 'tien_mat', khach_dua: 0 });
  const sVc = (await tt(qv)).thu || {};
  k('C7d tiền mặt + voucher 1.000 → hoá đơn có dòng giảm 1.000 · tạm tính 42.250 · tong 41.250 · phải trả 42.000 (+750 vào TK)',
    sVc.cach === 'tien_mat' && sVc.tam_tinh === 42250 && sVc.tong === 41250 && J((sVc.giam || []).map((g) => g.tien)) === '[1000]' && sVc.phai_tra === 42000 && sVc.vao_tk === true,
    J(sVc).slice(0, 320));
  await baoThu(qv, { ...coTK(sdtV), vouchers: [maVc] }, { cach: 'tai_khoan' });
  const sVcTk = (await tt(qv)).thu || {};
  k('C7e tài khoản (trước PIN) + voucher → hoá đơn vẫn đủ: 1 dòng món · dòng giảm 1.000 · tong 41.250', sVcTk.cho_pin === true && (sVcTk.mon || []).length === 1
    && J((sVcTk.giam || []).map((g) => g.tien)) === '[1000]' && sVcTk.tong === 41250, J(sVcTk).slice(0, 320));
  await baoThu(qv, coTK(sdtV), null);
  await db.run("INSERT INTO pos_giao_bao_phi (ma, dia_chi, km, loai_xe, phi, het_han, tao_luc) VALUES ('BP_MK2B', 'Địa chỉ thử', 2, 'bike', 25000, '2099-01-01T00:00:00', ?)", [getNow()]);
  await baoThu(qv, { ...vangLai(), giao: { ma_bao_phi: 'BP_MK2B', ten: 'Người nhận', sdt: '0900000001' } }, { cach: 'tien_mat', khach_dua: 0 });
  const sGiao = (await tt(qv)).thu || {};
  k('C7f đơn giao 42.250 + phí giao 25.000 tiền mặt vãng lai → phi_giao 25.000 · tong 67.250 · lẻ 250 tròn XUỐNG: phải trả 67.000 · làm tròn −250 · không tiền thừa',
    sGiao.cach === 'tien_mat' && sGiao.phi_giao === 25000 && sGiao.tong === 67250 && sGiao.phai_tra === 67000 && sGiao.lam_tron === -250 && !sGiao.tien_thua, J(sGiao).slice(0, 320));
  await baoThu(qv, vangLai(), null);
  await baoThu(q1, vangLai(), { cach: 'tien_mat', khach_dua: 0 });
  await datGia(42750);
  const pQr = (await goi('POST', '/thanh-toan/phien', { cach: 'payos', don: vangLai() }, tkNv)).j.phien;
  await baoPhien(q1, pQr?.id);
  const sQr = await tt(q1);
  k('C8 QR 42.750: màn hiện QR, cần thanh toán 42.750, KHÔNG dòng làm tròn — và thắng bước thu tiền mặt còn sống',
    sQr.che_do === 'thu' && sQr.thu?.qr === pQr?.qr && sQr.thu?.con_lai === 42750 && !sQr.thu?.lam_tron && sQr.thu?.cach !== 'tien_mat', J(sQr.thu).slice(0, 200));
  await goi('POST', `/thanh-toan/phien/${pQr?.id}/huy`, {}, tkNv);
  await baoThu(q1, vangLai(), null);

  muc('[C4] "Cảm ơn" sau chốt — khách đưa, trả lại, tiền thừa có giờ thật, không mã bill');
  const camOn = async (don, chot, them = {}) => {
    const q = await capQuay();
    const p = (await goi('POST', '/thanh-toan/phien', { ...them, don }, tkNv)).j.phien;
    await baoPhien(q, p?.id);
    const truoc = await tt(q);
    const c = await goi('POST', `/thanh-toan/phien/${p?.id}/chot`, chot, tkNv);
    return { p, truoc, c, s: await tt(q) };
  };
  await datGia(42750);
  const a = await camOn(vangLai(), { cash_received: 50000 }, { cach: 'tien_mat' });
  const ca = a.s.cam_on || {};
  const maDong = a.c.j.order?.id ? await db.queryOne('SELECT code, issued_at FROM pos_signup_codes WHERE order_id = ?', [a.c.j.order.id]) : null;
  k('C9 phiên tiền mặt báo màn khách, chưa chốt → KHÔNG ở "thu" từ phiên (không QR — giữ MANKHACH-1 B15)', a.truoc.che_do === 'ranh', a.truoc.che_do);
  k('C10 vãng lai 42.750 đưa 50.000 → Cảm ơn: đã nhận 43.000 · khách đưa 50.000 · trả lại 7.000 · tiền thừa 250',
    a.s.che_do === 'cam_on' && ca.so_tien === 43000 && ca.khach_dua === 50000 && ca.tra_lai === 7000 && ca.tien_thua === 250, `${mt(a.c)} ${a.s.che_do} ${J(ca)}`);
  k('C10b giờ hết hạn = giờ trên bill (issued_at + 24 giờ, gioHetChu)', !!maDong && ca.het_han_chu === gioHetChu(hetHanMa(maDong.issued_at, 24)), J([ca.het_han_chu, maDong]));
  k('C10c KHÔNG có mã bill trên màn khách', !!maDong && !a.s.tho.includes(maDong.code) && !/"ma"\s*:/.test(a.s.tho), a.s.tho.slice(0, 300));
  const sdtDu = await khach(50000);
  const b = await camOn(coTK(sdtDu), {}, { cach: 'tai_khoan', tru_tai_khoan: true, pin: '1357' });
  const cb = b.s.cam_on || {};
  k('C11 trả đủ bằng tài khoản → Cảm ơn: trừ tài khoản 42.750, đã nhận 0 (màn không ghi "Đã nhận 0đ" — [D])', b.s.che_do === 'cam_on' && cb.tru_tai_khoan === 42750 && cb.so_tien === 0
    && !cb.khach_dua, `${mt(b.c)} ${J(cb)}`);
  const sdtMot = await khach(31337);
  const c2 = await camOn(coTK(sdtMot), { cash_received: 20000 }, { cach: 'tien_mat', tru_tai_khoan: true, pin: '1357' });
  const cc = c2.s.cam_on || {};
  k('C12 ví 31.337 + tiền mặt phần còn lại 11.413 → tròn 12.000 (+587 vào TK) · trừ TK 31.337 SAU chốt · đưa 20.000 trả lại 8.000 · không tiền thừa',
    c2.s.che_do === 'cam_on' && cc.tru_tai_khoan === 31337 && cc.so_tien === 12000 && cc.khach_dua === 20000 && cc.tra_lai === 8000 && !cc.tien_thua, `${mt(c2.c)} ${J(cc)}`);
  k('C12b Cảm ơn không lộ SĐT / tên / khoá nhạy cảm', !c2.s.tho.includes(sdtMot) && !c2.s.tho.includes('Tên Bí Mật') && !KHOA_LO.test(c2.s.tho), c2.s.tho.slice(0, 300));

  muc('[C5] Ranh giới: quyền, quầy khác, đầu vào lạ, giá hỏng, hết sống');
  const qA = await capQuay(), qB = await capQuay();
  const r0 = await baoThu(qA, vangLai(), { cach: 'tien_mat', khach_dua: 0 }, null);
  const rKhoa = await goi('POST', '/man-khach/quay/thu', { quay_id: qA.id, than: vangLai(), thu: { cach: 'tien_mat' } }, null, { [H_KHOA]: qA.khoa });
  k('C13 không token nhân viên → 401; chỉ có khoá màn khách → 401', la(r0, 401) && la(rKhoa, 401), `${mt(r0)} / ${mt(rKhoa)}`);
  await baoThu(qA, vangLai(), { cach: 'tien_mat', khach_dua: 0 });
  k('C14 quầy A báo bước thu → màn quầy B vẫn rảnh', (await tt(qA)).che_do === 'thu' && (await tt(qB)).che_do === 'ranh');
  const sai = [];
  for (const kd of [-1, 1.5, '50000', 1000000001]) { const r = await baoThu(qB, vangLai(), { cach: 'tien_mat', khach_dua: kd }); if (!la(r, 400, 'KHACH_DUA_SAI')) sai.push(`${kd}:${mt(r)}`); }
  const rTran = await baoThu(qB, vangLai(), { cach: 'tien_mat', khach_dua: 1000000000 });
  k('C15 khách đưa âm / lẻ / chuỗi / > 1 tỷ → 400 KHACH_DUA_SAI; đúng 1 tỷ → 200', !sai.length && la(rTran, 200), sai.join(' ') + ' / ' + mt(rTran));
  const rCach = await baoThu(qB, vangLai(), { cach: 'payos' });
  const rLa = await goi('POST', '/man-khach/quay/thu', { quay_id: 'quay_khong_co', than: vangLai(), thu: { cach: 'tien_mat' } }, tkNv);
  k('C16 cách lạ → 400 CACH_KHONG_HOP_LE; quầy lạ → 404 KHONG_THAY_QUAY', la(rCach, 400, 'CACH_KHONG_HOP_LE') && la(rLa, 404, 'KHONG_THAY_QUAY'), `${mt(rCach)} / ${mt(rLa)}`);
  await baoThu(qB, vangLai(), null);
  await baoThu(qB, { customer_name: 'x', items: [{ product_id: 99999999, quantity: 1 }] }, { cach: 'tien_mat', khach_dua: 0 });
  k('C17 thân lỗi giá (món không có) → màn KHÔNG ở "thu" (không hiện số rác)', (await tt(qB)).che_do === 'ranh');
  const T1 = mk.boNhoThu && mk.boNhoThu.get(qA.id);
  if (T1) T1.luc -= 11000;
  k('C18 quầy không nhắc lại quá 10 giây (SONG_GIAY) → màn về rảnh', !!T1 && (await tt(qA)).che_do === 'ranh', T1 ? '' : 'không thấy boNhoThu');

  muc('[C6] Soát lần 1: hai lần báo cùng lúc · giỏ chỉ có thẻ hội viên');
  await datGia(42750);
  const qD = await capQuay();
  imLang();   // gốc chưa có mk.baoThu → ca C19 đỏ riêng, bài không sập
  try { if (typeof mk.baoThu === 'function') await Promise.all([mk.baoThu(qD.id, vangLai(), { cach: 'tien_mat', khach_dua: 50000 }, 'nv_mk2b'), mk.baoThu(qD.id, vangLai(), { cach: 'tien_mat', khach_dua: 100000 }, 'nv_mk2b')]); }
  finally { noiLai(); }
  const sD = (await tt(qD)).thu || {};
  k('C19 báo 50.000 rồi 100.000 cùng lúc (lần đầu còn đang tính) → màn hiện lần SAU: khách đưa 100.000 · trả lại 57.000', sD.khach_dua === 100000 && sD.tra_lai === 57000, J([sD.khach_dua, sD.tra_lai]));
  const vang = await db.queryOne("SELECT * FROM pos_membership_tiers WHERE name = 'Vàng'");
  await db.run(`UPDATE pos_membership_tiers SET goi = '[{"so_thang":3,"gia":200000,"bat":true}]', cach_co = 'ban', is_active = 1 WHERE id = ?`, [vang.id]);
  const sdtThe = await khach(0);
  const qT = await capQuay();
  const rThe = await baoThu(qT, { customer_phone: sdtThe, customer_name: 'Tên Bí Mật', items: [], membership_buy: { tier_id: vang.id, so_thang: 3 } }, { cach: 'tien_mat', khach_dua: 200000 });
  const sThe = await tt(qT), tThe = sThe.thu || {};
  k('C20 giỏ CHỈ có thẻ hội viên (items rỗng, membership_buy) → hoá đơn 200.000, dòng "Thẻ hội viên Vàng · 3 tháng" (không "Món"), không lộ SĐT',
    la(rThe, 200) && sThe.che_do === 'thu' && tThe.tong === 200000 && /Thẻ hội viên Vàng · 3 tháng/.test(J(tThe.mon)) && !/"ten":"Món"/.test(J(tThe.mon)) && !sThe.tho.includes(sdtThe),
    `${mt(rThe)} ${sThe.che_do} ${J(tThe).slice(0, 220)}`);
  // Soát lần 3 lỗi 3: hai nhánh "tính lại" của baoThu (lý do bỏ phép canh lần về muộn dựa vào chúng) — mỗi nhánh một ca
  const qR = await capQuay();
  await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [sp.id]);
  await baoThu(qR, vangLai(), { cach: 'tien_mat', khach_dua: 0 });
  const sHong = await tt(qR);
  await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [sp.id]);
  await baoThu(qR, vangLai(), { cach: 'tien_mat', khach_dua: 0 });
  const sLanh = await tt(qR);
  k('C21 lần tính trước HỎNG (món đang tắt → không có số) → màn rảnh; nhịp báo sau CÙNG thân (món bật lại, trong 10 giây) tính lại → hiện hoá đơn 42.750',
    sHong.che_do === 'ranh' && sLanh.che_do === 'thu' && sLanh.thu?.tong === 42750, `${sHong.che_do} → ${sLanh.che_do} ${J(sLanh.thu?.tong)}`);
  await datGia(42250);
  await baoThu(qR, vangLai(), { cach: 'tien_mat', khach_dua: 0 });
  const tCu = (await tt(qR)).thu?.tong;
  const BR = mk.boNhoThu && mk.boNhoThu.get(qR.id);
  if (BR) BR.tinhLuc -= 11000;
  await baoThu(qR, vangLai(), { cach: 'tien_mat', khach_dua: 0 });
  const tMoi = (await tt(qR)).thu?.tong;
  k('C22 số đã tính quá 10 giây (SONG_GIAY) mà giá đổi 42.750 → 42.250: nhịp báo trong hạn giữ số cũ 42.750; quá hạn → tính lại 42.250', tCu === 42750 && tMoi === 42250,
    J([tCu, tMoi]));
  await datGia(42750);

  sv.close(); svGia.close();

  // ═════════════ [D] ManThu.jsx THẬT ═════════════
  muc('[D] ManThu.jsx thật — vẽ đúng số máy chủ, chữ "Trả lại", Q5 b');
  let ve = null, veCo = null;
  try { ve = dung(path.join(SRC, 'pages', 'ManKhach', 'ManThu.jsx')); } catch (e) { k('D0 dựng ManThu.jsx', false, e.message.slice(0, 160)); }
  try { veCo = dung(path.join(SRC, 'pages', 'ManKhach', 'ManThu.jsx'), 'ManCamOn'); } catch (e) { k('D0b dựng ManCamOn', false, e.message.slice(0, 160)); }
  const tryVe = (f, p) => { try { return f ? f(p) : ''; } catch (e) { return 'SẬP: ' + e.message; } };
  const MON = [{ ten: 'Trà thử', so_luong: 1, thanh_tien: 42250 }];
  const h1 = tryVe(ve, { thu: { cach: 'tien_mat', tong: 42250, con_lai: 42250, lam_tron: 750, phai_tra: 43000, vao_tk: true, khach_dua: 50000, tra_lai: 7000, mon: MON, tam_tinh: 42250, giam: [] }, nhanLuc: 0 });
  k('D1 tiền mặt có TK: "Phải trả" 43.000 + "Làm tròn (tiền mặt)" +750 "cộng vào tài khoản" (số máy chủ — tự tròn vãng lai sẽ ra 42.000)',
    /Phải trả/.test(h1) && h1.includes('43.000đ') && /Làm tròn \(tiền mặt\)/.test(h1) && h1.includes('+750đ') && /cộng vào tài khoản/.test(h1) && !h1.includes('42.000đ'), h1.slice(0, 400));
  k('D2 "Khách đưa 50.000đ" + "Trả lại 7.000đ"; không chữ "thối"; không QR', /Khách đưa/.test(h1) && h1.includes('50.000đ') && /Trả lại/.test(h1) && h1.includes('7.000đ') && !/thối/i.test(h1)
    && !/Còn \d/.test(h1), h1.slice(0, 400));
  const h2 = tryVe(ve, { thu: { cach: 'tien_mat', tong: 42750, con_lai: 42750, lam_tron: 250, phai_tra: 43000, tien_thua: 250, mon: MON, tam_tinh: 42750, giam: [] }, nhanLuc: 0 });
  k('D3 vãng lai: "Tiền thừa 250đ — nhận bằng mã trên bill trong App"; chưa đưa tiền → không dòng Trả lại', /Tiền thừa 250đ — nhận bằng mã trên bill trong App/.test(h2) && !/Trả lại/.test(h2),
    h2.slice(0, 400));
  const h3 = tryVe(ve, { thu: { cach: 'tai_khoan', cho_pin: true, tong: 42750, mon: MON, tam_tinh: 42750, giam: [] }, nhanLuc: 0 });
  k('D4 tài khoản trước PIN: "Thanh toán bằng tài khoản" + "mời nhập PIN"; KHÔNG "Trừ tài khoản" / "Phải trả" / "Làm tròn"',
    /Thanh toán bằng tài khoản/.test(h3) && /mời nhập PIN/i.test(h3) && !/Trừ tài khoản|Phải trả|Làm tròn/.test(h3), h3.slice(0, 400));
  const h4 = tryVe(ve, { thu: { qr: 'QR_GIA', noi_dung: 'TQD1', con_lai: 42750, con_giay: 300, tru_tai_khoan: 0, mon: MON, tam_tinh: 42750, giam: [] }, nhanLuc: 0 });
  k('D5 QR (dạng cũ, không trường cach) → vẫn nhánh QR: "Cần thanh toán 42.750đ", đếm ngược, không "Làm tròn"', /Cần thanh toán/.test(h4) && h4.includes('42.750đ') && /Còn /.test(h4)
    && !/Làm tròn|Phải trả/.test(h4), h4.slice(0, 300));
  const c1 = tryVe(veCo, { c: { so_tien: 43000, khach_dua: 50000, tra_lai: 7000, tien_thua: 250, het_han_chu: '10:05 19/12' } });
  k('D6 Cảm ơn tiền mặt: đã nhận 43.000 · khách đưa 50.000 · trả lại 7.000 · "Tiền thừa 250đ — nhập mã trên bill trong App trước 10:05 19/12"; không "thối"',
    /Cảm ơn quý khách/.test(c1) && /Đã nhận 43\.000đ/.test(c1) && /Khách đưa 50\.000đ/.test(c1) && /Trả lại 7\.000đ/.test(c1)
      && /Tiền thừa 250đ — nhập mã trên bill trong App trước 10:05 19\/12/.test(c1) && !/thối/i.test(c1), c1.slice(0, 400));
  const c2h = tryVe(veCo, { c: { so_tien: 0, tru_tai_khoan: 42750 } });
  k('D7 Cảm ơn trả đủ tài khoản: "Trừ tài khoản −42.750đ" (chủ quán Q3), KHÔNG "Đã nhận 0đ"', /Trừ tài khoản −42\.750đ/.test(c2h) && !/Đã nhận 0đ/.test(c2h), c2h.slice(0, 300));
  const c3 = tryVe(veCo, { c: { so_tien: 74000 } });
  k('D8 Cảm ơn QR (dạng cũ chỉ so_tien) → "Đã nhận 74.000đ", không dòng khách đưa / tiền thừa', /Đã nhận 74\.000đ/.test(c3) && !/Khách đưa|Tiền thừa|Trừ tài khoản/.test(c3), c3.slice(0, 300));
  const GIAM = [{ ten: 'Voucher giảm 1.000đ', tien: 1000 }];
  const h5 = tryVe(ve, { thu: { cach: 'tai_khoan', cho_pin: true, tong: 41250, mon: MON, tam_tinh: 42250, giam: GIAM }, nhanLuc: 0 });
  k('D10 tài khoản trước PIN: vẫn vẽ HOÁ ĐƠN — dòng món "Trà thử", dòng giảm "−1.000đ", "Tổng 41.250đ"', h5.includes('Trà thử') && h5.includes('Voucher giảm 1.000đ') && h5.includes('−1.000đ')
    && /Tổng/.test(h5) && h5.includes('41.250đ'), h5.slice(0, 400));
  // số tính tay: 42.250 + phí giao 25.000 − voucher 1.000 = 66.250; vãng lai lẻ 250 (≤ 500) tròn XUỐNG → phải trả 66.000, làm tròn −250, không tiền thừa
  const h6 = tryVe(ve, { thu: { cach: 'tien_mat', tong: 66250, lam_tron: -250, phai_tra: 66000, phi_giao: 25000, mon: MON, tam_tinh: 42250, giam: GIAM }, nhanLuc: 0 });
  k('D11 tiền mặt đơn giao: "Thanh toán tiền mặt" · "Phải trả 66.000đ" · hoá đơn có "Trà thử", "Phí giao 25.000đ", dòng giảm "−1.000đ", làm tròn "−250đ"',
    /Thanh toán tiền mặt/.test(h6) && /Phải trả<\/span><span[^>]*>66\.000đ/.test(h6) && h6.includes('Trà thử') && /Phí giao<\/span><span>25\.000đ/.test(h6) && h6.includes('−1.000đ')
      && h6.includes('−250đ'), h6.slice(0, 500));
  const c4 = tryVe(veCo,{ c: { so_tien: 12000, tru_tai_khoan: 31337, khach_dua: 20000, tra_lai: 8000 } });
  const iTru = c4.indexOf('Trừ tài khoản −31.337đ'), iNhan = c4.indexOf('Đã nhận 12.000đ'), iDua = c4.indexOf('Khách đưa 20.000đ'), iTra = c4.indexOf('Trả lại 8.000đ');
  k('D9 Cảm ơn ví + tiền mặt: thứ tự "Trừ tài khoản −31.337đ" → "Đã nhận 12.000đ" → "Khách đưa 20.000đ" → "Trả lại 8.000đ"', iTru >= 0 && iTru < iNhan && iNhan < iDua && iDua < iTra,
    `${iTru} ${iNhan} ${iDua} ${iTra}`);

  // ═════════════ [E] Chỗ nối (dò chuỗi — giới hạn: màn Bán hàng không chạy thật) ═════════════
  muc('[E] Chỗ nối quầy (dò chuỗi)');
  const doc = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
  const bh = doc('pages', 'BanHang', 'BanHangMoi.jsx'), mg = doc('pages', 'ManKhach', 'MaGhep.jsx'), api = doc('utils', 'api.js'), mc = doc('pages', 'ManKhach', 'ManChay.jsx');
  k('E1 api.js: manKhachApi.baoThu → POST /man-khach/quay/thu { quay_id, than, thu }', /baoThu: \(quayId, than, thu\) => api\.post\('\/man-khach\/quay\/thu', \{ quay_id: quayId, than, thu \}\)/.test(api));
  k('E2 MaGhep.jsx: useQuayManKhach có baoThu qua goi() (lỗi mạng nuốt im)', /const baoThu = useCallback\(\(than, thu\) => goi\(\(id\) => manKhachApi\.baoThu\(id, than, thu\)\), \[goi\]\);/.test(mg));
  const chay = (bh.match(/const chayPhien = async[^]*?const thu = \(/) || [''])[0];
  const iBao = chay.indexOf('baoManKhach(phien.id)'), iSo = chay.indexOf('Giá hoặc số dư vừa thay đổi'), iChot = chay.indexOf('thanhToanApi.chotPhien');
  k('E3 chayPhien: báo phiên cho màn khách SAU phép so giá (nhánh lệch giá không báo) và TRƯỚC chotPhien', iBao > iSo && iSo > 0 && iBao < iChot, `bao=${iBao} so=${iSo} chot=${iChot}`);
  k('E3b chayPhien: CHỈ báo phiên tiền mặt / tài khoản khi quầy có ghép màn khách (không thêm việc cho máy chủ ở quầy không màn)', /if \(coManKhach\) baoManKhach\(phien\.id\);/.test(chay));
  k('E4 BanHangMoi: báo bước thu bằng thanTinhThu (cùng thân phiên) + nhắc lại theo nhịp; không bước → báo null',
    /manKhach\.baoThu\(thanTinhThu\(gio, khach, ma, giaoThan, donRieng \? \[\] : vcGui, ct\), buocGui\)/.test(bh) && /setInterval\(gui, NHIP_BAO_THU_MS\)/.test(bh) && /manKhach\.baoThu\(null, null\)/.test(bh), '');
  k('E5 BanHangMoi: bước thu gắn KHÓA của ThuTien (dựng lại theo giỏ → bước cũ bỏ) và truyền onBuocThu', /&& buocThu\.khoa === khoaThu \? /.test((bh.match(/const buocGui = [^\n]*/) || [''])[0]) && /onBuocThu=\{/.test(bh));
  k('E6 ManChay.jsx: "Cảm ơn" vẽ bằng <ManCamOn> (một chỗ với bài [D])', /<ManCamOn c=\{tt\.cam_on\} \/>/.test(mc));
  const iChinh = bh.search(/if \(buocThu\.khoa !== khoaThu\) setBuocThu\(buocThuTheoKhoa\(buocThu, khoaThu\)\);/), iGui = bh.indexOf('const buocGui =');
  k('E7 BanHangMoi: đổi khoá → bỏ bước NGAY lúc vẽ bằng buocThuTheoKhoa (bài A8–A9c), TRƯỚC khi chọn buocGui; state đầu = BUOC_THU_TRONG',
    iChinh > 0 && iChinh < iGui && /useState\(BUOC_THU_TRONG\)/.test(bh), `chinh=${iChinh} gui=${iGui}`);
  const dongGui = (bh.match(/const buocGui = [^\n]*/) || [''])[0];
  k('E8 buocGui lọc qua buocConDung với truTK = số trừ tài khoản thật (soDuDung + soDuMeDung > 0) — bỏ PIN / số dư về 0 / chọn lại khách → màn không kẹt "mời nhập PIN" (bài A10)',
    /buocThu\.khoa === khoaThu \? buocConDung\(buocThu\.buoc, \{ truTK: soDuDung \+ soDuMeDung > 0 \}\) : null;/.test(dongGui), dongGui.slice(0, 260));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('SẬP:', e.stack); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
