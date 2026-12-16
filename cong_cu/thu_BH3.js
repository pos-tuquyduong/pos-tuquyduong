#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ BH-3 — màn món hiện giá từng hạng thẻ (chỉ HIỂN THỊ — không đổi cách tính tiền, không đổi /api/kh)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có route /products/:id/gia-hang, chưa có GiaTheoHang.jsx). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:  node cong_cu/thu_BH3.js  [--may-chu <thư mục server>]   (--may-chu: bản sao đột biến, viec/BH-3/dot_bien.py)
 *
 *  [S] route thật (database.js + libsql kho TẠM, app.listen(0)) — số tính TAY: 35.000 Vàng 5 % = 33.250 · 45.000 Kim Cương 10 % = 40.500 ·
 *      33.333 (phân số lẻ) Vàng 5 % = 31.666, Kim Cương 10 % = 30.000 · nhóm đặc biệt 40.000 (3 % / 7 %) = 38.800 / 37.200.
 *  [U] Kho/GiaTheoHang.jsx dựng thật bằng esbuild + hook tối giản (khuôn thu_XOAMON1.js), api giả trả số KHÔNG khớp công thức nào →
 *      chữ hiện đúng số máy chủ trả = client không tự tính.
 *  [B] màn Bán hàng: bản xem trước client (tinh.js giaLuatB + phanTramHang) ra ĐÚNG số hàm máy chủ (giaHangMon + tiLeHangMon) trên lưới.
 *  Giá trong Kho là giá NIÊM YẾT theo hạng (không đợt, không Giờ vàng) — đợt giảm chỉ ở màn Bán hàng (B2–B3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const GOC_BAN = path.dirname(MAY_CHU);
const CLIENT_SRC = path.join(GOC_BAN, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_bh3_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'thu_bh3_nv_' + crypto.randomBytes(8).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_bh3_kh_' + crypto.randomBytes(8).toString('hex');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);
const chuCua = (x) => (Array.isArray(x) ? x.map(chuCua).join('') : x && typeof x === 'object' ? chuCua(x.props?.children) : x == null || typeof x === 'boolean' ? '' : String(x));
const thu = async (ten, f) => { try { await f(); } catch (e) { noiLai(); k(`${ten} — nhóm ca sập giữa chừng`, false, String(e.message).split('\n')[0]); } };
const doc = (...p) => { try { return fs.readFileSync(path.join(CLIENT_SRC, ...p), 'utf8'); } catch { return ''; } };

// ── Dựng màn thật (khuôn chayMan của thu_XOAMON1.js) ──
async function chayMan(tep, ten = 'default') {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__HD = { R };
  const vo = { 'utils/api': 'export const api = { get: async (u) => { globalThis.__BH3.goi.push(u); return globalThis.__BH3.tra(u); } };',
    react: 'module.exports = globalThis.__HD.R;', 'react/jsx-runtime': 'module.exports = globalThis.__HD.R;' };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { ${ten} as C } from ${js(tep)};`, resolveDir: path.join(GOC_BAN, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const C = mo.exports.C;
  return async (props, tra) => {
    H.s = []; H.fx = [];
    globalThis.__BH3 = { tra, goi: [] };
    const ve = (p) => { H.i = 0; const c = C(p || props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await new Promise((ok) => setTimeout(ok, 10));
    return { chu: () => chuCua(ve()), ve, goi: () => globalThis.__BH3.goi, doiProps: async (p) => { ve(p); await new Promise((ok) => setTimeout(ok, 10)); return chuCua(ve(p)); } };
  };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
  const db = require(path.join(MAY_CHU, 'database.js'));
  const GH = require(path.join(MAY_CHU, 'utils', 'giaHang.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(R('products.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const idNv = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_bh3', 'x', 'nv_bh3', 'staff', 1)")).lastInsertRowid);
  await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'sua_mon_gia', 0)");   // nhân viên KHÔNG sửa được món — vẫn phải thấy giá hạng
  const the = { chu: jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' }), nv: jwt.sign({ userId: idNv }, KHOA_NV, { expiresIn: '1d' }) };
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? js(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}`;
  const dsHangDb = () => db.query('SELECT * FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');

  // Hạng: Kim Cương chèn TRƯỚC Vàng (id nhỏ hơn) nhưng thứ bậc cao hơn → thứ tự trả ra theo thứ bậc, không theo id. Hạng Ẩn tắt từ đầu.
  await db.run('UPDATE pos_membership_tiers SET is_active = 0');
  const themHang = async (ten, pt, ptDb, bac, bat, cach) => Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent,
    special_discount_percent, sort_order, is_active, cach_co) VALUES (?, 1000, ?, ?, ?, ?, ?)`, [ten, pt, ptDb, bac, bat, cach])).lastInsertRowid);
  const KC = await themHang('Kim Cương', 10, 7, 20, 1, 'chi_cap');
  const VANG = await themHang('Vàng', 5, 3, 10, 1, 'ban');
  const AN = await themHang('Ẩn', 30, 30, 30, 0, 'ban');
  const SAP_XOA = await themHang('Sắp xoá', 15, 15, 15, 0, 'ban');   // bật ở S8, rồi xoá mềm

  const ds = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 5');
  const [TRA, CAM, DB_, LE, TRONG] = ds;
  for (const [p, gia, dacBiet] of [[TRA, 35000, 0], [CAM, 45000, 0], [DB_, 40000, 1], [LE, 33333, 0], [TRONG, null, 0]]) {
    await db.run('UPDATE pos_products SET price = ?, is_special_group = ? WHERE id = ?', [gia, dacBiet, p.id]);
  }
  const hangCua = (r) => (r.j.hang || []).map((h) => `${h.ten}:${h.gia}`).join('|');
  const gia = (id) => goi('chu', 'GET', `/pos/products/${id}/gia-hang`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] GET /api/pos/products/:id/gia-hang — giá từng hạng, tính bằng giaCacHang của máy chủ');
  await thu('S', async () => {
    const s1 = await gia(TRA.id), s1b = await gia(CAM.id);
    k('S1 Trà 35.000: Vàng 5 % = 33.250 · Kim Cương 10 % = 31.500 (tính tay; Vàng đứng trước Kim Cương dù id lớn hơn)', s1.status === 200 && s1.j.success === true && hangCua(s1) === 'Vàng:33250|Kim Cương:31500', `${moTa(s1)} · ${hangCua(s1)}`);
    k('S1b Món 45.000: Vàng 42.750 · Kim Cương 40.500 (tính tay)', s1b.status === 200 && hangCua(s1b) === 'Vàng:42750|Kim Cương:40500', `${moTa(s1b)} · ${hangCua(s1b)}`);
    const sl = await gia(LE.id);
    k('S2 33.333 (qua phân số lẻ): Vàng 5 % = 31.666 · Kim Cương 10 % = 30.000 (tính tay: 31.666,35 · 29.999,7)', hangCua(sl) === 'Vàng:31666|Kim Cương:30000', hangCua(sl));
    const sd = await gia(DB_.id);
    k('S3 nhóm đặc biệt 40.000 dùng % riêng: Vàng 3 % = 38.800 · Kim Cương 7 % = 37.200', hangCua(sd) === 'Vàng:38800|Kim Cương:37200', hangCua(sd));
    const hang = await dsHangDb();
    const may = GH.giaCacHang(35000, false, hang);
    k('S4 số trả ra = giaCacHang gọi trực tiếp (cùng hạng, cùng thứ tự, cùng id hạng)', js(s1.j.hang?.map((h) => ({ hang_id: h.hang_id, gia: h.gia }))) === js(may), js(s1.j.hang));
    const sTrong = await gia(TRONG.id);
    k('S5 món chưa có giá → 200, hang rỗng, co null (không bịa số)', sTrong.status === 200 && Array.isArray(sTrong.j.hang) && sTrong.j.hang.length === 0 && sTrong.j.co === null && sTrong.j.gia === null, js(sTrong.j));

    // cỡ ly: bật cỡ Lớn 45.000 cho Trà qua đường lưu thật
    const luuCo = await goi('chu', 'PUT', `/pos/kho/mon/${TRA.id}`, { co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }] });
    const sc = await gia(TRA.id);
    const co = sc.j.co || [];
    k('S6 món 2 cỡ: co[] có 2 phần tử, cỡ gốc đứng đầu 35.000 → Vàng 33.250 · Kim Cương 31.500; cỡ Lớn 45.000 → 42.750 · 40.500',
      luuCo.status === 200 && co.length === 2 && co[0].gia === 35000 && co[1].gia === 45000
      && co[0].hang.map((h) => `${h.ten}:${h.gia}`).join('|') === 'Vàng:33250|Kim Cương:31500' && co[1].hang.map((h) => `${h.ten}:${h.gia}`).join('|') === 'Vàng:42750|Kim Cương:40500',
      `${moTa(luuCo)} · ${js(sc.j.co)}`);
    k('S6b món 1 cỡ (Món 45.000): co = null; giá món Trà giữ 35.000', s1b.j.co === null && sc.j.gia === 35000, js({ co: s1b.j.co, gia: sc.j.gia }));
    const dacBietCo = await goi('chu', 'PUT', `/pos/kho/mon/${DB_.id}`, { co: [{ ma: 'lon', gia: 50000, he_so: 1.4 }] });
    const sdc = await gia(DB_.id);
    k('S6c cỡ của món nhóm đặc biệt cũng dùng % riêng (50.000: Vàng 3 % = 48.500 · Kim Cương 7 % = 46.500)', dacBietCo.status === 200
      && sdc.j.co?.[1]?.hang.map((h) => `${h.ten}:${h.gia}`).join('|') === 'Vàng:48500|Kim Cương:46500', js(sdc.j.co));
    await goi('chu', 'PUT', `/pos/kho/mon/${TRA.id}`, { co: [] });
    await goi('chu', 'PUT', `/pos/kho/mon/${DB_.id}`, { co: [] });

    // đổi giá thật rồi hỏi lại — số mới (route đọc món ĐÃ LƯU)
    const luuGia = await goi('chu', 'PUT', `/pos/kho/mon/${CAM.id}`, { price: 50000 });
    const sg = await gia(CAM.id);
    k('S7 đổi giá 45.000 → 50.000 (PUT thật) rồi hỏi lại: Vàng 47.500 · Kim Cương 45.000', luuGia.status === 200 && hangCua(sg) === 'Vàng:47500|Kim Cương:45000', `${moTa(luuGia)} · ${hangCua(sg)}`);

    // hạng ẩn / đã xoá
    await db.run('UPDATE pos_membership_tiers SET is_active = 1 WHERE id = ?', [SAP_XOA]);
    const truoc = await gia(TRA.id);
    k('S8 trước khi xoá: hạng "Sắp xoá" 15 % CÓ mặt (29.750), hạng "Ẩn" (tắt từ đầu) KHÔNG có', hangCua(truoc).includes('Sắp xoá:29750') && !hangCua(truoc).includes('Ẩn'), hangCua(truoc));
    await db.run('UPDATE pos_membership_tiers SET is_active = 0 WHERE id = ?', [SAP_XOA]);   // xoá mềm — đúng thứ DELETE /tiers/:id ghi (tiers.js)
    const sau = await gia(TRA.id);
    k('S8b sau khi xoá hạng: chỉ còn Vàng + Kim Cương (hạng đã xoá không hiện)', hangCua(sau) === 'Vàng:33250|Kim Cương:31500', hangCua(sau));
    k('S8c hạng chỉ chủ quán cấp (Kim Cương, chi_cap) VẪN hiện — là hạng đang bật', hangCua(sau).includes('Kim Cương'), hangCua(sau));
    await db.run('UPDATE pos_membership_tiers SET is_active = 0 WHERE id IN (?, ?)', [VANG, KC]);
    const khongHang = await gia(TRA.id);
    k('S8d không hạng nào đang bật → hang rỗng (không vẽ dòng)', khongHang.status === 200 && khongHang.j.hang?.length === 0, js(khongHang.j.hang));
    await db.run('UPDATE pos_membership_tiers SET is_active = 1 WHERE id IN (?, ?)', [VANG, KC]);

    // quyền + id lạ + danh sách trắng
    const khongToken = await goi(null, 'GET', `/pos/products/${TRA.id}/gia-hang`);
    const nv = await goi('nv', 'GET', `/pos/products/${TRA.id}/gia-hang`);
    const idLa = await goi('chu', 'GET', '/pos/products/999999/gia-hang');
    const idChu = await goi('chu', 'GET', `/pos/products/0x${Number(TRA.id).toString(16)}/gia-hang`);   // id hệ 16 trỏ vào món CÓ THẬT — chỉ soMon (chữ số) chặn được
    k('S9 không đăng nhập → 401; nhân viên (chỉ xem) → 200 (K5: ai đăng nhập cũng thấy giá hạng như quầy)', khongToken.status === 401 && nv.status === 200 && hangCua(nv) === 'Vàng:33250|Kim Cương:31500', `${moTa(khongToken)} · ${moTa(nv)}`);
    k('S9b id không có → 404 KHONG_THAY; id dạng 0x… của món CÓ thật → 404 (không trỏ sang món khác)', idLa.status === 404 && idLa.j.code === 'KHONG_THAY' && idChu.status === 404, `${moTa(idLa)} · ${moTa(idChu)}`);
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [CAM.id]);
    const an = await gia(CAM.id);
    k('S9c món đang tắt bán (is_active = 0) vẫn ra giá hạng — Kho vẫn mở món ẩn để sửa (K5)', an.status === 200 && hangCua(an) === 'Vàng:47500|Kim Cương:45000', `${moTa(an)} · ${hangCua(an)}`);
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [CAM.id]);
    const t = nv.j;
    k('S10 danh sách trắng trường (không giá vốn / % hạng thô / trường lạ)', js(Object.keys(t).sort()) === js(['co', 'gia', 'hang', 'id', 'success'])
      && t.hang.every((h) => js(Object.keys(h).sort()) === js(['gia', 'hang_id', 'ten'])), js(Object.keys(t)));
    const menu = await goi(null, 'GET', '/kh/menu');
    const mTra = (menu.j.data || []).find((m) => m.ma === `${TRA.sx_product_type}_${TRA.sx_product_id}`);
    k('S11 /api/kh/menu (cùng hàm giaCacHang) cho CÙNG giá hạng với route mới; menu App giữ trường gia_hang', menu.status === 200 && !!mTra
      && js((mTra.gia_hang || []).map((g) => `${g.hang_id}:${g.gia}`).sort()) === js(t.hang.map((h) => `${h.hang_id}:${h.gia}`).sort()), `${menu.status} · ${js(mTra?.gia_hang)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[U] Kho/GiaTheoHang.jsx — dòng "Giá theo hạng" dưới ô giá (dựng thật, api giả)');
  await thu('U', async () => {
    const tep = path.join(CLIENT_SRC, 'pages', 'Kho', 'GiaTheoHang.jsx');
    const nguon = doc('pages', 'Kho', 'GiaTheoHang.jsx');
    k('U0 có file Kho/GiaTheoHang.jsx', nguon.length > 0);
    if (!nguon) return;
    const dung = await chayMan(tep);
    // số máy chủ trả KHÔNG khớp công thức nào (12.345 · 6.789): chữ hiện phải đúng số đó
    const traDon = () => ({ success: true, gia: 35000, hang: [{ hang_id: 1, ten: 'Vàng', gia: 12345 }, { hang_id: 2, ten: 'Kim Cương', gia: 6789 }], co: null });
    const m = await dung({ spId: 7, dl: { v: 1 }, coDoi: false }, traDon);
    const chu = m.chu();
    k('U1 món một cỡ: "Giá theo hạng: Vàng 12.345đ · Kim Cương 6.789đ" (đúng số máy chủ trả)', chu.replace(/\s+/g, ' ').trim() === 'Giá theo hạng: Vàng 12.345đ · Kim Cương 6.789đ', js(chu));
    k('U1b hỏi đúng route /products/7/gia-hang', m.goi().length === 1 && m.goi()[0] === '/products/7/gia-hang', js(m.goi()));
    const mHai = await dung({ spId: 7, dl: { v: 1 }, coDoi: false }, () => ({ success: true, gia: 35000,
      hang: [{ hang_id: 1, ten: 'Vàng', gia: 1 }], co: [{ ma: 'thuong', ten_ngan: 'M', gia: 35000, hang: [{ hang_id: 1, ten: 'Vàng', gia: 33250 }, { hang_id: 2, ten: 'Kim Cương', gia: 31500 }] },
        { ma: 'lon', ten_ngan: 'L', gia: 45000, hang: [{ hang_id: 1, ten: 'Vàng', gia: 42750 }, { hang_id: 2, ten: 'Kim Cương', gia: 40500 }] }] }));
    const c2 = mHai.chu().replace(/\s+/g, ' ');
    k('U2 món 2 cỡ: mỗi cỡ một dòng (M: Vàng 33.250đ · Kim Cương 31.500đ; L: Vàng 42.750đ · Kim Cương 40.500đ), không in dòng của món gốc',
      /M[^L]*Vàng 33\.250đ · Kim Cương 31\.500đ/.test(c2) && /L[^M]*Vàng 42\.750đ · Kim Cương 40\.500đ/.test(c2) && !c2.includes('Vàng 1đ'), js(c2));
    const mRong = await dung({ spId: 7, dl: { v: 1 }, coDoi: false }, () => ({ success: true, gia: null, hang: [], co: null }));
    k('U3 không hạng nào / món chưa giá → không vẽ gì', mRong.chu() === '', js(mRong.chu()));
    const mMoi = await dung({ spId: null, dl: { v: 1 }, coDoi: false }, traDon);
    k('U3b món MỚI (chưa lưu, chưa có id) → không vẽ, không hỏi máy chủ', mMoi.chu() === '' && mMoi.goi().length === 0, js(mMoi.goi()));
    const mCoDoi = await dung({ spId: 7, dl: { v: 1 }, coDoi: true }, traDon);
    k('U4 đang sửa giá chưa lưu → thêm nhắc "bấm Lưu để cập nhật"; không sửa → không nhắc', /bấm Lưu/.test(mCoDoi.chu()) && !/bấm Lưu/.test(m.chu()), js(mCoDoi.chu()));
    // sau Lưu: dl đổi → hỏi lại → số mới
    let gia1 = 12345;
    const mLuu = await dung({ spId: 7, dl: { v: 1 }, coDoi: false }, () => ({ success: true, gia: 1, hang: [{ hang_id: 1, ten: 'Vàng', gia: gia1 }], co: null }));
    const truoc = mLuu.chu();
    gia1 = 54321;
    const sau = await mLuu.doiProps({ spId: 7, dl: { v: 2 }, coDoi: false });
    k('U5 sau khi lưu (dl đổi) dòng hỏi lại và cập nhật: 12.345đ → 54.321đ; 2 lần hỏi', /12\.345đ/.test(truoc) && /54\.321đ/.test(sau) && mLuu.goi().length === 2, `${truoc} → ${sau} · ${mLuu.goi().length}`);
    const mLoi = await dung({ spId: 7, dl: { v: 1 }, coDoi: false }, () => { throw new Error('mạng'); });
    k('U6 máy chủ lỗi → hiện "Chưa tải được giá theo hạng" (không im lặng, không bịa số)', /Chưa tải được giá theo hạng/.test(mLoi.chu()), js(mLoi.chu()));

    const sp = doc('pages', 'Kho', 'SanPham.jsx');
    const iGia = sp.indexOf('id="kho-o-gia"'), iDong = sp.indexOf('<GiaTheoHang'), iDonVi = sp.indexOf('Bán theo (mặc định');
    k('U7 SanPham.jsx nạp GiaTheoHang và đặt NGAY dưới ô giá (sau id="kho-o-gia", trước khối "Bán theo")', /import GiaTheoHang from '\.\/GiaTheoHang'/.test(sp) && iDong > iGia && iGia > 0 && iDong < iDonVi, `${iGia} ${iDong} ${iDonVi}`);
    k('U7b truyền dl (hỏi lại sau Lưu) + id món ĐÃ LƯU', /\{sp && <GiaTheoHang spId=\{sp\.id\} dl=\{dl\}/.test(sp), '');
    k('U8 client KHÔNG chép công thức giá hạng (không % hạng thô, không Math.round / "1 -", không giaLuatB / giaHang)', !/discount_percent|Math\.(round|floor|ceil)|\*\s*\(\s*1\s*-|giaLuatB|giaHang\s*\(|phanTramHang/.test(nguon), '');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Màn Bán hàng — bản xem trước client (tinh.js) = hàm máy chủ (giaHangMon + tiLeHangMon)');
  await thu('B', async () => {
    const T = await import(pathToFileURL(path.join(CLIENT_SRC, 'pages', 'BanHang', 'tinh.js')).href);
    const lech = [];
    let soCa = 0;
    const DOT = [null, { pt: 20, cong_hang: false }, { pt: 20, cong_hang: true }, { pt: 5, cong_hang: false }, { pt: 50, cong_hang: true }, { pt: 33, cong_hang: false }];
    for (const g of [3, 1000, 10001, 33333, 35000, 45000, 48000, 99999]) {
      for (const pt of [0, 5, 7.5, 10, 12.5, 15, 33, 90, 95]) {
        for (const dacBiet of [false, true]) {
          for (const dot of DOT) {
            const h = dacBiet ? { usable: true, discount_percent: 50, special_discount_percent: pt } : { usable: true, discount_percent: pt, special_discount_percent: 50 };
            const client = T.giaLuatB(g, T.phanTramHang(h, dacBiet), dot);
            const may = GH.giaHangMon(g, GH.tiLeHangMon(h, dacBiet), dot);
            soCa++;
            if (client !== may) lech.push(`${g}/${pt}${dacBiet ? 'đb' : ''}/${js(dot)}: client ${client} ≠ máy ${may}`);
          }
        }
      }
    }
    k(`B1 lưới ${soCa} bộ (giá × % hạng × nhóm đặc biệt × đợt có / không cộng hạng): giá hạng client = giaHangMon máy chủ`, lech.length === 0, lech.slice(0, 3).join(' · ') + ` (+${lech.length})`);
    const H10 = { usable: true, discount_percent: 10, special_discount_percent: 0 };
    const ca = (g, pt, dot) => T.giaLuatB(g, T.phanTramHang({ ...H10, discount_percent: pt }, false), dot);
    k('B2 số tay 35.000: Vàng 5 % = 33.250 · Kim Cương 10 % = 31.500 · 45.000 Kim Cương = 40.500', ca(35000, 5, null) === 33250 && ca(35000, 10, null) === 31500 && ca(45000, 10, null) === 40500,
      js([ca(35000, 5, null), ca(35000, 10, null), ca(45000, 10, null)]));
    k('B2b đợt 20 % KHÔNG cộng hạng 10 % → giá thấp hơn trong (đợt 28.000, hạng 31.500) = 28.000; hạng 30 % (24.500) thắng đợt', ca(35000, 10, { pt: 20, cong_hang: false }) === 28000 && ca(35000, 30, { pt: 20, cong_hang: false }) === 24500,
      js([ca(35000, 10, { pt: 20, cong_hang: false }), ca(35000, 30, { pt: 20, cong_hang: false })]));
    k('B2c đợt 20 % CỘNG hạng 10 % → 28.000 × 0,9 = 25.200 (khớp thu_GIAMDOT1 F3 của máy chủ)', ca(35000, 10, { pt: 20, cong_hang: true }) === 25200 && GH.giaHangMon(35000, 10, { pt: 20, cong_hang: true }) === 25200, String(ca(35000, 10, { pt: 20, cong_hang: true })));
    const dotC = { pt: 20, cong_hang: true };
    k('B3 nút cỡ ly: cỡ gốc 35.000 / Lớn 45.000, Kim Cương 10 % + đợt 20 % cộng hạng = 25.200 / 32.400 (cùng giaLuatB với thẻ món)', ca(35000, 10, dotC) === 25200 && ca(45000, 10, dotC) === 32400, js([ca(35000, 10, dotC), ca(45000, 10, dotC)]));
    k('B4 hạng hết hạn / không dùng được / đã xoá (không có trong /tiers → discount 0) → giá gốc', T.phanTramHang({ usable: false, discount_percent: 30 }, false) === 0 && T.phanTramHang({ usable: true, discount_percent: 0 }, false) === 0
      && T.giaLuatB(35000, T.phanTramHang(null, false), null) === 35000, '');
    const bh = doc('pages', 'BanHang', 'BanHangMoi.jsx');
    k('B5 thẻ món: giá gốc gạch khi giá hạng < giá gốc; nút cỡ dùng giaLuatB + đợt + nhóm đặc biệt của món', /g < s\.price && <span className="bh-gia-goc">/.test(bh) && /giaLuatB\(c\.gia, phanTramHang\(hang, !!s\.is_special_group\), s\.dot\)/.test(bh), '');
  });

  sv.close();
  const tong = dat + hong;
  console.log(`\nTHỬ BH-3: ${dat} đạt · ${hong} hỏng (tổng ${tong} ca)`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP: ' + (e && e.stack || e)); process.exit(2); });
