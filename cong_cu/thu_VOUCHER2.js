#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ VOUCHER-2 — mẫu voucher, nhiều voucher một đơn, mã chung, voucher ship, không áp lên thẻ / gói / nạp
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_VOUCHER2.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/VOUCHER-2/dot_bien.py).
 *
 *  Khuôn thu_UUDAI1.js / thu_KHTHE1.js: database.js thật + libsql thật trên kho TẠM, SX giả. co.mocTruocTx chạy TRỌN một lệnh khác trước khi
 *  giao dịch kế tiếp mở (hai quầy chồng nhau TẤT ĐỊNH). Số tiền tính TAY (K3), có bộ số đi qua phân số lẻ.
 *  Món: M0 = 50.000 · M1 = 33.333 (nhóm 92) · M2 = 20.000. Gói 300.000 · thẻ 100.000 · gói nạp 100.000.
 *  [Q2] mã bill → MỘT voucher theo mẫu (Cài đặt) cho khách có tài khoản tạo SAU lúc in bill (chủ quán Q2 11.11, Q9 12.11);
 *  Q18a–g: hồ sơ tạo trong 30 phút TRƯỚC bill của chính SĐT, chưa có đơn trước (đơn đã huỷ không tính — Q23) → vẫn là khách mới (Q21 14.11).
 *  Q22a–d: tiền tính điểm lưu lúc bán theo luật Q7 (gói / thẻ / nạp đủ giá, giảm chỉ trên món thường) — chủ quán 14.11.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');   // BO-MAN-CU-1: dựng đơn cũ (ví / CK / nợ / gói) bằng thân taoDonGoc
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_voucher2_'));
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
const ngauNhien = () => crypto.randomBytes(8).toString('hex');
process.env.JWT_SECRET = 'thu_voucher2_nv_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_voucher2_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

/**
 * KHUNG CHẠY MÀN HÌNH THẬT (vòng sửa 1, lỗi soát 13.11 (1): ca giao diện chỉ dò chữ → báo xanh oan). Kho không có jsdom / thư viện dựng thành phần
 * (phiếu: không thư viện mới) → esbuild (client/node_modules, sẵn có cho vite) gói ĐÚNG file .jsx của client/src (bản sao khi --may-chu) cùng
 * utils/api.js THẬT; `fetch('/api/pos/…')` đi tới máy chủ thử của bài này. React thay bằng bộ chạy hook tối giản dưới đây: useState / useEffect /
 * useMemo / useRef / useCallback, dựng lại tới khi yên. Chỉ MỞ các thành phần có tên trong `mo`; thành phần khác giữ nguyên props (bài gọi thẳng
 * onChon / onLuu / onThu như con thật gọi). Gói ngoài (router, icon, react-dom) và AuthContext / MaGhep / logoCache là vỏ rỗng; thongBaoKho ghi lại lời báo.
 */
function khungManHinh(cong) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const FRAG = Symbol.for('v2.frag');
  let hien = null, hen = () => {};
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const slot = (dau) => { const i = hien.i++; if (!(i in hien.s)) hien.s[i] = dau(); return hien.s[i]; };
  const tao = (type, props, key) => ({ type, props: props || {}, key });
  const R = {
    Fragment: FRAG, jsx: tao, jsxs: tao,
    createElement: (type, cfg, ...con) => tao(type, { ...(cfg || {}), ...(con.length ? { children: con.length === 1 ? con[0] : con } : {}) }, cfg?.key),
    useState(dau) {
      const s = slot(() => ({ v: typeof dau === 'function' ? dau() : dau }));
      s.set = s.set || ((x) => { const v = typeof x === 'function' ? x(s.v) : x; if (!Object.is(v, s.v)) { s.v = v; hen(); } });
      return [s.v, s.set];
    },
    useRef: (dau) => slot(() => ({ current: dau })),
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; },
    useCallback: (fn, deps) => R.useMemo(() => fn, deps),
    useEffect(fn, deps) { const s = slot(() => ({})); if (!s.da || khac(s.deps, deps)) { s.da = true; s.deps = deps; s.fn = fn; hien.fx.push(s); } },
  };
  R.default = R;
  globalThis.__V2_REACT = R;
  globalThis.__V2_BAO = [];
  const VO = { 'AuthContext': 'module.exports = { useAuth: () => ({ hasPermission: () => true, user: { role: "owner", username: "chu" } }) };',
    'MaGhep': 'module.exports = { __esModule: true, default: function MaGhepManKhach() { return null; }, useQuayManKhach: () => ({ baoPhien: () => {}, q: null, lamMoi: () => {} }) };',
    'logoCache': 'module.exports = { getLogo: async () => null };',
    'thongBaoKho': 'const b = (k) => (...a) => { globalThis.__V2_BAO.push([k, a.map((x) => (x && x.message) || String(x)).join(" · ")]); };'
      + ' module.exports = { baoXong: b("xong"), baoLoi: b("loi"), baoLoiTu: b("loi"), lyDoLoi: (e) => (e && e.message) || "", dangKy: () => () => {}, laySnapshot: () => [], bo: () => {} };' };
  // Vỏ gói ngoài: đúng các tên file nhập (đọc từ câu import của file nhập) — esbuild chép thuộc tính của module CommonJS, không đọc được Proxy.
  const tenNhap = (file, goi) => {
    let s = ''; try { s = fs.readFileSync(file, 'utf8'); } catch { /* — */ }
    const e = goi.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    const ds = new Set();
    for (const m of s.matchAll(new RegExp(`import\\s+([^;]*?)\\s+from\\s+['"]${e}['"]`, 'g'))) {   // [^;]: không vắt qua câu import trước
      const nhom = m[1].match(/\{([^}]*)\}/);
      if (nhom) nhom[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean).forEach((x) => ds.add(x));
    }
    return [...ds];
  };
  const GOI_RONG = (ten) => 'const vo = (k) => Object.defineProperty(function () { return null; }, "name", { value: "Goi_" + k });'
    + ' const ham = (k) => k.startsWith("use") ? () => (k === "useSearchParams" ? [new URLSearchParams(), () => {}] : () => {}) : vo(k);'
    + ` module.exports = { __esModule: true, default: vo("default"), ${ten.map((t) => `${JSON.stringify(t)}: ham(${JSON.stringify(t)})`).join(', ')} };`;
  const vo = { name: 'v2', setup(b) {
    b.onResolve({ filter: /\.(css|png|jpe?g|svg|gif|webp)$/ }, () => ({ path: 'css', namespace: 'v2' }));   // tài nguyên tĩnh: rỗng
    b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'v2' }));
    b.onResolve({ filter: /(AuthContext|ManKhach\/MaGhep|logoCache|thongBaoKho(\.js)?)$/ }, (a) => ({ path: Object.keys(VO).find((x) => a.path.includes(x)), namespace: 'v2' }));
    b.onResolve({ filter: /^[^./]/ }, (a) => ({ path: 'goi:' + tenNhap(a.importer, a.path).join(','), namespace: 'v2' }));
    b.onLoad({ filter: /.*/, namespace: 'v2' }, (a) => ({ loader: 'js', contents: a.path === 'css' ? '' : a.path === 'react' ? 'module.exports = globalThis.__V2_REACT;'
      : a.path.startsWith('goi:') ? GOI_RONG(a.path.slice(4).split(',').filter(Boolean)) : VO[a.path] }));
  } };
  const fetchGoc = globalThis.fetch;
  globalThis.fetch = (u, o) => fetchGoc(typeof u === 'string' && u.startsWith('/') ? `http://127.0.0.1:${cong}${u}` : u, o);
  globalThis.window = { innerWidth: 1400, addEventListener() {}, removeEventListener() {}, location: { pathname: '/ban-hang', href: '' }, URL };
  let token = '';
  globalThis.localStorage = { getItem: (key) => (key === 'pos_token' ? token : null), setItem() {}, removeItem() {} };

  /** Gói một file .jsx của client/src (dưới thư mục `src`) → export default. tk: token nhân viên mà utils/api.js thật sẽ đọc lúc nạp. */
  const nap = async (src, rel, tk) => {
    token = tk;
    const kq = await esbuild.build({ entryPoints: [path.join(src, ...rel)], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
      keepNames: true, logLevel: 'silent', define: { 'import.meta.env': '{}' }, plugins: [vo] })
      .catch((e) => { throw new Error('gói ' + rel.join('/') + ': ' + (e.errors || []).map((x) => `${x.text} @${x.location?.file}:${x.location?.line}`).join(' | ')); });
    const m = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    return m.exports.default;
  };

  /** Dựng thành phần gốc. Trả { cay(), tim(dk), chu(nut), yen(ms) }. */
  const dung = (Goc, props, mo) => {
    const ds = new Map();
    let cay = null, dangVe = false, lai = false;
    const veNut = (el, duong, gap) => {
      if (el == null || typeof el === 'boolean') return [];
      if (Array.isArray(el)) return el.flatMap((c, i) => veNut(c, `${duong}.${c?.key ?? i}`, gap));
      if (typeof el !== 'object') return [String(el)];
      const { type, props: p } = el;
      if (type === FRAG) return veNut(p.children, duong + '~', gap);
      if (typeof type === 'function' && mo.includes(type.name)) {
        const kh = `${duong}/${type.name}`;
        if (!ds.has(kh)) ds.set(kh, { s: [], fx: [] });
        const x = ds.get(kh); gap.add(kh);
        const truoc = hien; hien = x; x.i = 0;
        let ra; try { ra = type(p); } finally { hien = truoc; }
        return [{ type, props: p, con: veNut(ra, kh, gap) }];
      }
      if (typeof type === 'function') return [{ type, props: p, con: [] }];
      return [{ type, props: p, con: veNut(p.children, `${duong}>${type}`, gap) }];
    };
    const ve = () => {
      dangVe = true;
      try {
        for (let n = 0; n < 60; n++) {
          lai = false;
          const gap = new Set();
          cay = veNut(tao(Goc, props), '', gap)[0];
          for (const [kh, x] of ds) {
            const fx = x.fx; x.fx = [];
            if (!gap.has(kh)) { for (const s of x.s) if (s && s.don) s.don(); ds.delete(kh); continue; }
            for (const s of fx) { if (s.don) s.don(); const d = s.fn(); s.don = typeof d === 'function' ? d : null; }
          }
          if (!lai) break;
        }
      } finally { dangVe = false; }
    };
    hen = () => { lai = true; if (!dangVe) queueMicrotask(() => { if (lai && !dangVe) ve(); }); };
    ve();
    const tat = (n, kq = []) => { if (n && typeof n === 'object') { kq.push(n); n.con.forEach((c) => tat(c, kq)); } return kq; };
    const chu = (n) => (typeof n === 'string' ? n : n ? n.con.map(chu).join('') : '');
    return {
      cay: () => cay, chu, tat: () => tat(cay),
      tim: (dk) => tat(cay).filter(dk),
      yen: async (ms = 80) => { await new Promise((ok) => setTimeout(ok, ms)); },
      doi: async (dk, ms = 4000) => { const het = Date.now() + ms; while (Date.now() < het) { if (dk()) return true; await new Promise((ok) => setTimeout(ok, 25)); } return !!dk(); },
    };
  };
  const ev = (them = {}) => ({ preventDefault() {}, stopPropagation() {}, key: '', ...them, target: { value: '', type: 'text', checked: false, ...(them.target || {}) } });
  return { nap, dung, ev, bao: () => globalThis.__V2_BAO };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a (Câu 1): món thử có công thức + lô — bán trừ kho POS
  const { getNow, getToday, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));

  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => false,
    checkStock: async () => ({ sufficient: true, stock: 999 }), outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };

  const co = { mocTruocTx: null };
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    const moc = co.mocTruocTx; co.mocTruocTx = null;
    if (moc) await moc();
    return txGoc(...a);
  };

  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'settings', 'refunds', 'thanh-toan', 'wallets', 'rewards', 'loyalty', 'reports', 'damages', 'signup-codes', 'discount-codes',
    'products', 'flash', 'tiers', 'membership', 'goi-nap', 'registrations']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/pos/v2/customers', require(R('customers-v2.js')));   // màn Thêm khách (khung màn hình thật) tải danh sách khách
  app.use('/api/pos/hoa-don', require(R('hoaDon.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { tienDaTraTheoDong, soTienHoanGoi } = require(path.join(MAY_CHU, 'utils', 'tienDaTra.js'));
  const { tienHangDiem } = require(path.join(MAY_CHU, 'utils', 'diemThat.js'));
  const batBien = require(path.join(GOC, 'cong_cu', 'gia_lap', 'bat_bien.js'));
  let vc = {};
  try { vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js')); } catch { /* gốc lỗi nạp — A/B đỏ */ }
  let tinhUuDai = null;
  try { ({ tinhUuDai } = require(path.join(MAY_CHU, 'utils', 'uuDai.js'))); } catch { /* — */ }
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();
  const man = khungManHinh(sv.address().port);

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  for (const [key, v] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', 1000], ['loyalty_expiry_mode', 'none'], ['flash_enabled', 'false'],
    ['thanh_toan_payos_bat_buoc', '0'], ['signup_enabled', '0'], ['uudai_chung_hang_percent', '1'], ['uudai_chung_hang_fixed', '1']]) await datCaiDat(key, v);

  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nv = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_voucher2', 'x', 'nv', 'staff', 1)")).lastInsertRowid);
  const theCua = { chu: jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' }),
    nv: jwt.sign({ userId: nv }, process.env.JWT_SECRET, { expiresIn: '1h' }) };
  const goiTk = async (tk, method, url, body) => {
    // BO-MAN-CU-1: đơn quầy ví / mẹ / CK / nợ / gói = ĐƠN CŨ (đường thẳng nay chặn) → dựng bằng thân taoDonGoc (luật mã / voucher nằm ở đó).
    if (method === 'POST' && url === '/pos/orders' && laDonCu(body)) return donCu(MAY_CHU, body).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body !== undefined ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(tk ? { Authorization: 'Bearer ' + tk } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const goi = (method, url, body, ai = 'chu') => goiTk(theCua[ai], method, url, body);
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
  for (const [i, g] of [50000, 33333, 20000].entries()) await db.run('UPDATE pos_products SET price = ?, is_special_group = 0, ton_gan_nhat = NULL WHERE id = ?', [g, sp[i].id]);
  const mon = (i, sl = 1, them = {}) => ({ product_id: sp[i].id, sx_product_type: sp[i].sx_product_type, sx_product_id: sp[i].sx_product_id, quantity: sl, ...them });
  await db.run("INSERT INTO pos_product_groups (id, code, name) VALUES (92, 'NHOM_V2', 'Nhóm thử VOUCHER-2')");
  await db.run('INSERT INTO pos_product_group_members (group_id, sx_product_type, sx_product_id) VALUES (92, ?, ?)', [sp[1].sx_product_type, sp[1].sx_product_id]);
  const goiId = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, package_items, is_active) VALUES ('GOI_V2', 'Gói thử', 300000, 'túi', 10, NULL, 1)")).lastInsertRowid);
  const hangId = Number((await db.run(`INSERT INTO pos_membership_tiers (name, card_price, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi)
    VALUES ('Vàng V2', 0, 0, 0, 77, 1, 'ban', ?)`, [JSON.stringify([{ so_thang: 1, gia: 100000, bat: true }])])).lastInsertRowid);
  const napId = Number((await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Nạp V2', 100000, 110000, 1, 0, ?, ?)", [getNow(), getNow()])).lastInsertRowid);

  let soSdt = 0;
  const khach = async (vi = 0, pin = '1357') => {
    const sdt = '09' + String(61000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()])).lastInsertRowid);
    if (vi) await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: vi });
    if (pin) await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin, pin_lai: pin });
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  // Phát voucher qua ĐÚNG hàm phatVoucher (một giao dịch) — o: { kieu, gia_tri, tran, min, ap_dung, ids, han, chinh_chu, nguon }.
  const phat = async (sdt, kieu, gia_tri, o = {}) => {
    const mau = { ten: o.ten || `V2 ${kieu} ${gia_tri}`, kieu, gia_tri, tran: o.tran || 0, don_toi_thieu: o.min || 0, ap_dung: o.ap_dung || 'tat_ca',
      ap_dung_ids: o.ids || null, han_ngay: o.han || 30, chinh_chu: o.chinh_chu ? 1 : 0, id: o.mau_id || null };
    if (typeof vc.phatVoucher !== 'function') {   // gốc chưa có hàm: ghi thẳng như /redeem cũ để TỪNG ca đỏ riêng (không sập cả mục)
      const code = 'V2G' + ngauNhien().slice(0, 8).toUpperCase(), han = addDaysToDateString(getToday(), mau.han_ngay);
      await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, valid_to, is_active)
        VALUES (?, ?, ?, ?, ?, 1, 0, ?, 1)`, [code, /phan_tram/.test(kieu) ? 'percent' : 'fixed', gia_tri, mau.don_toi_thieu, mau.tran, han]);
      await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, expires_at) VALUES (?, ?, 'available', ?, ?)", [code, sdt, getNow(), han]);
      return code;
    }
    const tx = await db.beginTransaction();
    try { const r = await vc.phatVoucher(tx, mau, sdt, o.nguon || 'tay', {}); await tx.commit(); return r.code; } catch (e) { await tx.rollback(); throw e; }
  };
  let soMa = 0;
  const maChung = async (loai, giaTri, o = {}) => {
    const ma = 'V2CHUNG' + (++soMa);
    await db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, min_order, max_discount, usage_limit, used_count, is_active, discount_scope)
      VALUES (?, ?, ?, ?, 0, ?, 0, 1, 'order')`, [ma, loai, giaTri, o.min || 0, o.luot || 0]);
    return ma;
  };
  const grant = (ma) => mot('SELECT * FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [ma]);
  const luot = (ma) => so('SELECT used_count FROM pos_discount_codes WHERE UPPER(code) = UPPER(?)', [ma]);
  const soDon = () => so('SELECT COUNT(*) AS n FROM pos_orders');
  const donDb = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const ban = (body, tien) => goi('POST', '/pos/orders', { customer_name: 'Khách V2', payment_method: 'cash', cash_amount: tien, ...body });
  const tinhThu = (body) => goi('POST', '/pos/orders/tinh-thu', { customer_name: 'Khách V2', ...body });
  const tongDon = async (r) => (r.order ? Number((await donDb(r.order.id))?.total) : null);
  const la400 = async (ten, r, code, truocDon, ma) => {
    const sau = await soDon();
    k(ten, r.status === 400 && r.code === code && sau === truocDon && (ma === undefined || (await luot(ma)) === 0), `${moTa(r)} · đơn ${truocDon}→${sau}`);
  };

  console.log('\nTHỬ VOUCHER-2 — mẫu voucher + nhiều voucher một đơn');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Mẫu voucher (Cài đặt → Voucher) — CRUD + MỘT hàm dựng câu khách thấy');
  await chay('A', async () => {
    const mau = { ten: 'Giảm 20k', kieu: 'tien', gia_tri: 20000, tran: 0, don_toi_thieu: 50000, ap_dung: 'tat_ca', han_ngay: 30, chinh_chu: 0 };
    const t1 = await goi('POST', '/pos/rewards/mau', mau);
    const t0 = await goi('POST', '/pos/rewards/mau', mau, 'nv');
    k('A1 chủ quán tạo mẫu → 200 có id; nhân viên → 403', t1.status === 200 && Number(t1.id) > 0 && t0.status === 403, `${moTa(t1)} / ${moTa(t0)}`);
    const s1 = await goi('PUT', `/pos/rewards/mau/${t1.id}`, { gia_tri: 25000 });
    const s2 = await goi('PUT', `/pos/rewards/mau/${t1.id}`, { bat: 0 });
    const ds = await goi('GET', '/pos/rewards/mau');
    const m1 = (ds.data || []).find((m) => Number(m.id) === Number(t1.id));
    k('A1 sửa giá trị 25.000 + tắt → danh sách có mẫu, gia_tri 25000, bat 0, kèm mo_ta', s1.status === 200 && s2.status === 200 && !!m1
      && Number(m1.gia_tri) === 25000 && Number(m1.bat) === 0 && typeof m1.mo_ta === 'string', JSON.stringify(m1));
    const f = typeof vc.moTaVoucher === 'function' ? vc.moTaVoucher : () => '';
    const cau = [
      f({ kieu: 'tien', gia_tri: 20000, tran: 0, don_toi_thieu: 50000, ap_dung: 'tat_ca', han_ngay: 30 }),
      f({ kieu: 'phan_tram', gia_tri: 10, tran: 30000, don_toi_thieu: 0, ap_dung: 'tat_ca', han_ngay: 7 }),
      f({ kieu: 'ship_tien', gia_tri: 15000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', han_ngay: 30 }),
      f({ kieu: 'ship_phan_tram', gia_tri: 50, tran: 20000, don_toi_thieu: 100000, ap_dung: 'tat_ca', han_ngay: 14 }),
      f({ kieu: 'phan_tram', gia_tri: 10, tran: 0, don_toi_thieu: 0, ap_dung: 'nhom', ap_dung_ids: '[92]', han_ngay: 30 }),
      f({ kieu: 'tien', gia_tri: 5000, tran: 9000, don_toi_thieu: 0, ap_dung: 'tat_ca', han_ngay: 3 }),
    ];
    const mong = ['Giảm 20.000đ cho đơn từ 50.000đ · HSD 30 ngày', 'Giảm 10% tối đa 30.000đ · HSD 7 ngày', 'Giảm 15.000đ phí giao · HSD 30 ngày',
      'Giảm 50% phí giao tối đa 20.000đ cho đơn từ 100.000đ · HSD 14 ngày', 'Giảm 10% cho món chọn · HSD 30 ngày',
      'Giảm 5.000đ · HSD 3 ngày'];
    k('A2 moTaVoucher dựng đúng câu 4 kiểu + áp dụng món chọn + voucher tiền không in trần', cau.every((c, i) => c === mong[i]), JSON.stringify(cau));
    const xt = await goi('POST', '/pos/rewards/mau/mo-ta', mau);
    k('A2 cửa xem trước (không ghi) trả cùng câu', xt.status === 200 && xt.mo_ta === mong[0], moTa(xt) + ' ' + xt.mo_ta);
    const sai = await Promise.all([{ ...mau, gia_tri: 0 }, { ...mau, kieu: 'phan_tram', gia_tri: 101 }, { ...mau, tran: -1 }, { ...mau, kieu: 'la' },
      { ...mau, han_ngay: 0 }, { ...mau, ten: ' ' }].map((m) => goi('POST', '/pos/rewards/mau', m)));
    const doc = (...p) => { try { return fs.readFileSync(path.join(MAY_CHU, '..', 'client', 'src', ...p), 'utf8'); } catch { return ''; } };
    const st = doc('pages', 'Settings.jsx');
    k('A4 Cài đặt: Settings.jsx nạp và gắn <MauVoucher /> (thẻ Điểm thưởng)', /import MauVoucher from '\.\/CaiDat\/MauVoucher'/.test(st) && /<MauVoucher \/>/.test(st));
    await chay('A4', async () => {   // MÀN THẬT: MauVoucher.jsx + utils/api.js thật → /rewards/mau của máy chủ thử (vòng sửa 1, lỗi soát (1))
      const MV = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'CaiDat', 'MauVoucher.jsx'], theCua.chu);
      const m = man.dung(MV, {}, ['MauVoucher']);
      const nut = (chu) => m.tim((n) => n.type === 'button' && m.chu(n).trim() === chu)[0];
      const o = (nhan) => { const l = m.tim((n) => n.type === 'label' && m.chu(n).startsWith(nhan))[0]; return l && l.con.find((c) => c && (c.type === 'input' || c.type === 'select')); };
      await m.doi(() => !!nut('+ Thêm mẫu'));
      nut('+ Thêm mẫu')?.props.onClick();
      await m.yen(10);
      for (const [nhan, v] of [['Tên hiển thị', 'Mẫu màn A4'], ['Số tiền giảm', '20000'], ['Đơn tối thiểu', '50000'], ['Hạn dùng', '30']]) {
        o(nhan)?.props.onChange(man.ev({ target: { value: v } }));
        await m.yen(10);
      }
      const cau = 'Giảm 20.000đ cho đơn từ 50.000đ · HSD 30 ngày';
      const thay = await m.doi(() => m.chu(m.cay()).includes('Khách thấy: ' + cau));
      const truoc = await so('SELECT COUNT(*) AS n FROM pos_mau_voucher');
      const nb = man.bao().length;
      nut('Lưu mẫu')?.props.onClick();
      await m.doi(() => man.bao().length > nb);
      const moi = await mot("SELECT * FROM pos_mau_voucher WHERE ten = 'Mẫu màn A4'");
      await m.doi(() => m.chu(m.cay()).includes('Mẫu màn A4'));
      k('A4 màn Mẫu voucher (thật): Thêm mẫu → xem trước câu MÁY CHỦ dựng → Lưu → máy chủ có mẫu đúng số (tiền 20.000, từ 50.000, 30 ngày), báo xong, danh sách hiện mẫu',
        thay && (await so('SELECT COUNT(*) AS n FROM pos_mau_voucher')) === truoc + 1 && moi?.kieu === 'tien' && Number(moi.gia_tri) === 20000
        && Number(moi.don_toi_thieu) === 50000 && Number(moi.han_ngay) === 30 && man.bao().slice(nb).some(([kq]) => kq === 'xong')
        && m.chu(m.cay()).includes('Mẫu màn A4'), `${thay} · ${JSON.stringify(moi)} · ${JSON.stringify(man.bao().slice(nb))}`);
      const toiDa = m.tim((n) => n.type === 'input' && n.props.id === 'voucher-toi-da')[0];
      toiDa?.props.onChange(man.ev({ target: { value: '4' } }));
      await m.yen(10);
      const nb2 = man.bao().length;
      nut('Lưu')?.props.onClick();
      await m.doi(() => man.bao().length > nb2);
      const td = (await mot("SELECT value FROM pos_settings WHERE key = 'voucher_toi_da'"))?.value;
      await datCaiDat('voucher_toi_da', 3);
      k('A4 màn Mẫu voucher (thật): "Tối đa voucher mỗi đơn" = 4 → Lưu → máy chủ lưu voucher_toi_da 4, báo xong', td === '4'
        && man.bao().slice(nb2).some(([kq]) => kq === 'xong'), `${td} · ${JSON.stringify(man.bao().slice(nb2))}`);
    });
    k('A3 giá trị 0 / % > 100 / trần âm / kiểu lạ / hạn 0 / tên rỗng → 400 MAU_KHONG_HOP_LE', sai.every((r) => r.status === 400 && r.code === 'MAU_KHONG_HOP_LE'),
      sai.map(moTa).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Phát từ mẫu — MỘT hàm phatVoucher; đổi điểm đi qua hàm này');
  await chay('B', async () => {
    const a = await khach();
    const ma = await phat(a.sdt, 'tien', 10000, { han: 31, nguon: 'gioi_thieu', min: 40000, mau_id: 5 });
    const g = await grant(ma), d = await mot('SELECT * FROM pos_discount_codes WHERE code = ?', [ma]);
    k('B1 phatVoucher → 1 mã + 1 grant đúng SĐT, nguon, mau_id, hạn = hôm nay + 31 ngày, dùng 1 lần, đơn tối thiểu chụp vào mã',
      !!g && !!d && g.customer_phone === a.sdt && g.nguon === 'gioi_thieu' && Number(g.mau_id) === 5 && g.status === 'available'
      && g.expires_at === addDaysToDateString(getToday(), 31) && d.valid_to === g.expires_at && Number(d.usage_limit) === 1 && Number(d.min_order) === 40000,
      JSON.stringify({ g, d }).slice(0, 300));
    await db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_at) VALUES (?, 'earn', 500, 'thử', ?)`, [a.sdt, getNow()]);
    const qua = Number((await db.run("INSERT INTO pos_reward_catalog (name, points_cost, discount_type, discount_value, max_discount, valid_days, is_active) VALUES ('Quà V2', 200, 'fixed', 15000, 0, 20, 1)")).lastInsertRowid);
    // DOI-DIEM-1: đổi ở quầy qua cửa mới, khách nhập PIN (nhân viên gọi /redeem cũ không PIN → 400 — chủ quán Q2 03.12)
    await db.run('INSERT INTO pos_customers (phone, name) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING', [a.sdt, 'Khách V2']);
    await require(path.join(MAY_CHU, 'utils', 'pinKhach.js')).datPin(a.sdt, '1357', '1357', { lanDau: true, viec: 'dat_quay', nguoi: 'thu' });
    const r = await goi('POST', '/pos/loyalty/doi-qua', { phone: a.sdt, reward_id: qua, pin: '1357', ma_bam: 'v2-b2' });
    const g2 = r.data ? await grant(r.data.code) : null, d2 = r.data ? await mot('SELECT * FROM pos_discount_codes WHERE code = ?', [r.data.code]) : null;
    k('B2 đổi điểm vẫn trừ 200 điểm + đẻ mã 15.000 dùng 1 lần, hạn 20 ngày, grant nguon doi_diem, chia sẻ được', r.status === 200 && r.data.points_left === 300
      && !!g2 && g2.nguon === 'doi_diem' && Number(g2.point_tx_id) > 0 && Number(d2.discount_value) === 15000 && Number(d2.usage_limit) === 1
      && d2.valid_to === addDaysToDateString(getToday(), 20) && Number(d2.chinh_chu) === 0, `${moTa(r)} ${JSON.stringify(g2)}`);
    const tm = await goi('POST', '/pos/rewards/mau', { ten: 'Mẫu B3', kieu: 'tien', gia_tri: 7000, han_ngay: 10 });
    const m = (await goi('GET', '/pos/rewards/mau')).data?.find((x) => Number(x.id) === Number(tm.id));
    const ma3 = m ? await phat(a.sdt, m.kieu, m.gia_tri, { han: m.han_ngay, mau_id: m.id }) : null;
    await goi('PUT', `/pos/rewards/mau/${tm.id}`, { gia_tri: 9000, han_ngay: 60 });
    const d3 = ma3 ? await mot('SELECT * FROM pos_discount_codes WHERE code = ?', [ma3]) : null;
    k('B3 sửa mẫu sau khi phát → voucher đã phát giữ 7.000 và hạn cũ', !!d3 && Number(d3.discount_value) === 7000 && d3.valid_to === addDaysToDateString(getToday(), 10), JSON.stringify(d3));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Nhiều voucher một đơn (tối đa N) + MỘT mã chung');
  await datCaiDat('voucher_toi_da', 3);
  await chay('C', async () => {
    const a = await khach();
    const v1 = await phat(a.sdt, 'tien', 10000), v2 = await phat(a.sdt, 'tien', 5000), v3 = await phat(a.sdt, 'phan_tram', 10);
    // 50.000 + 33.333 = 83.333 → −10.000 −5.000 = 68.333 → 10 % = 6.833,3 → 6.833 → 61.500.
    const r1 = await ban({ customer_phone: a.sdt, items: [mon(0), mon(1)], vouchers: [v3, v1, v2] }, 61500);
    const d1 = r1.order ? await donDb(r1.order.id) : null;
    k('C1 2 voucher tiền + 1 voucher % → voucher tiền trừ trước, % trên phần còn lại: tổng 61.500 (tính tay)', r1.status === 200 && Number(d1?.total) === 61500
      && Number(d1?.discount) === 21833, `${moTa(r1)} · ${d1 ? d1.total + ' / ' + d1.discount : ''}`);
    const g1 = await grant(v1), g3 = await grant(v3);
    k('C1 / I1 grant ghi đơn + số giảm từng voucher (10.000, 6.833), lượt mã = 1, đơn cờ giam_mon_thuong = 1', g1?.status === 'used' && Number(g1.used_order_id) === r1.order?.id
      && Number(g1.so_tien_giam) === 10000 && Number(g3?.so_tien_giam) === 6833 && (await luot(v1)) === 1 && Number(d1?.giam_mon_thuong) === 1, JSON.stringify([g1, g3]).slice(0, 300));

    const b = await khach();
    const w = [];
    for (const x of [1000, 2000, 3000, 4000]) w.push(await phat(b.sdt, 'tien', x));
    let tr = await soDon();
    await la400('C2 voucher thứ N+1 (4 > 3) → 400 VUOT_SO_VOUCHER, không đơn, không tiêu', await ban({ customer_phone: b.sdt, items: [mon(0)], vouchers: w }, 40000), 'VUOT_SO_VOUCHER', tr, w[0]);
    await datCaiDat('voucher_toi_da', 2);
    tr = await soDon();
    await la400('C2 N = 2 (Cài đặt) → 3 voucher (ngay trên) bị chặn', await ban({ customer_phone: b.sdt, items: [mon(0)], vouchers: w.slice(0, 3) }, 44000), 'VUOT_SO_VOUCHER', tr, w[0]);
    const r2 = await ban({ customer_phone: b.sdt, items: [mon(0)], vouchers: w.slice(0, 2) }, 47000);
    k('C2 N = 2 → đúng 2 voucher (bằng ngưỡng) → 200, tổng 47.000', r2.status === 200 && (await tongDon(r2)) === 47000, moTa(r2));
    await datCaiDat('voucher_toi_da', 3);

    const c = await khach();
    const mc = await maChung('fixed', 3000, { luot: 5 }), vc1 = await phat(c.sdt, 'tien', 10000);
    const r3 = await ban({ customer_phone: c.sdt, items: [mon(0), mon(1)], discount_code: mc, vouchers: [vc1] }, 70333);
    const d3 = r3.order ? await donDb(r3.order.id) : null;
    k('C3 mã chung 3.000 + voucher 10.000 cùng đơn → 70.333; đơn ghi mã chung, voucher ghi grant', r3.status === 200 && Number(d3?.total) === 70333 && d3?.discount_code === mc
      && (await grant(vc1)).status === 'used', moTa(r3));

    // C4 — chính chủ / chia sẻ (Q1).
    const A = await khach(), B = await khach();
    const vcc = await phat(B.sdt, 'tien', 10000, { chinh_chu: true });
    tr = await soDon();
    await la400('C4a voucher CHỈ CHÍNH CHỦ của B trên đơn khách A → 400 VOUCHER_CHINH_CHU', await ban({ customer_phone: A.sdt, items: [mon(0)], vouchers: [vcc] }, 40000), 'VOUCHER_CHINH_CHU', tr, vcc);
    await la400('C4d voucher chính chủ, đơn không SĐT → 400 VOUCHER_CHINH_CHU', await ban({ items: [mon(0)], vouchers: [vcc] }, 40000), 'VOUCHER_CHINH_CHU', tr, vcc);
    const c4b = await ban({ customer_phone: B.sdt, items: [mon(0)], vouchers: [vcc] }, 40000);
    k('C4b cùng voucher trên đơn của chính B → 200 (K5)', c4b.status === 200 && (await tongDon(c4b)) === 40000, moTa(c4b));
    const vcs = await phat(B.sdt, 'tien', 10000);
    const c4c = await ban({ customer_phone: A.sdt, items: [mon(0)], vouchers: [vcs] }, 40000);
    k('C4c voucher CHIA SẺ của B trên đơn A → 200, grant used ghi đơn A', c4c.status === 200 && Number((await grant(vcs)).used_order_id) === c4c.order?.id, moTa(c4c));

    // C5 — hết hạn / đã dùng / chưa đủ tối thiểu (ngay dưới / bằng).
    const e = await khach();
    const vhh = await phat(e.sdt, 'tien', 5000);
    await db.run("UPDATE pos_discount_codes SET valid_to = '2000-01-01' WHERE code = ?", [vhh]);
    await db.run("UPDATE pos_voucher_grants SET expires_at = '2000-01-01' WHERE code = ?", [vhh]);
    tr = await soDon();
    await la400('C5 voucher hết hạn → 400 VOUCHER_HET_HAN', await ban({ customer_phone: e.sdt, items: [mon(0)], vouchers: [vhh] }, 45000), 'VOUCHER_HET_HAN', tr, vhh);
    await la400('C5 voucher đã dùng (dùng lại v1 của C1) → 400 VOUCHER_DA_DUNG', await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v1] }, 40000), 'VOUCHER_DA_DUNG', tr);
    const vmin = await phat(e.sdt, 'tien', 5000, { min: 83334 }), vbang = await phat(e.sdt, 'tien', 5000, { min: 83333 });
    await la400('C5 đơn tối thiểu 83.334, món thường 83.333 (ngay dưới) → 400 VOUCHER_CHUA_DU_DON', await ban({ customer_phone: e.sdt, items: [mon(0), mon(1)], vouchers: [vmin] }, 78333), 'VOUCHER_CHUA_DU_DON', tr, vmin);
    const c5 = await ban({ customer_phone: e.sdt, items: [mon(0), mon(1)], vouchers: [vbang] }, 78333);
    k('C5 đơn tối thiểu = 83.333 (bằng) → 200, 78.333', c5.status === 200 && (await tongDon(c5)) === 78333, moTa(c5));
    const vrac = 'KHONGCO9';
    tr = await soDon();
    await la400('C5 mã voucher không có → 400 VOUCHER_KHONG_TON_TAI', await ban({ customer_phone: e.sdt, items: [mon(0)], vouchers: [vrac] }, 50000), 'VOUCHER_KHONG_TON_TAI', tr);

    const vto = await phat(e.sdt, 'tien', 200000);
    const c6 = await ban({ customer_phone: e.sdt, items: [mon(0), mon(1)], vouchers: [vto] }, 0);
    k('C6 voucher 200.000 > tiền món 83.333 → kẹp, tổng 0, giảm ghi đúng 83.333', c6.status === 200 && (await tongDon(c6)) === 0 && Number((await grant(vto)).so_tien_giam) === 83333, moTa(c6));

    const vok = await phat(e.sdt, 'tien', 4000);
    const c7 = await tinhThu({ customer_phone: e.sdt, items: [mon(0)], vouchers: [vok, vhh] });
    k('C7 tinh-thu có voucher hỏng → 200 MỀM: tính voucher tốt (46.000) + voucher_loi đúng mã / code', c7.status === 200 && c7.total === 46000
      && Array.isArray(c7.voucher_loi) && c7.voucher_loi.length === 1 && c7.voucher_loi[0].ma === vhh && c7.voucher_loi[0].code === 'VOUCHER_HET_HAN', JSON.stringify(c7).slice(0, 300));

    // C8 — Q4: tối đa MỘT voucher %.
    const p = await khach();
    const p1 = await phat(p.sdt, 'phan_tram', 10), p2 = await phat(p.sdt, 'phan_tram', 20), t1 = await phat(p.sdt, 'tien', 5000), t2 = await phat(p.sdt, 'tien', 5000);
    tr = await soDon();
    const c8 = await ban({ customer_phone: p.sdt, items: [mon(0)], vouchers: [p1, p2] }, 36000);
    await la400('C8 voucher % thứ hai → 400 VOUCHER_PHAN_TRAM_HAI', c8, 'VOUCHER_PHAN_TRAM_HAI', tr, p1);
    k('C8 lời báo đúng câu chủ quán', c8.error === `Voucher ${p2}: Mỗi đơn chỉ dùng một voucher giảm %`, c8.error);
    const c8c = await tinhThu({ customer_phone: p.sdt, items: [mon(0)], vouchers: [p1, p2] });
    k('C8c tinh-thu → voucher_loi có mã % thứ hai, tổng chỉ tính % đầu (45.000)', c8c.status === 200 && c8c.total === 45000
      && c8c.voucher_loi?.[0]?.ma === p2 && c8c.voucher_loi?.[0]?.code === 'VOUCHER_PHAN_TRAM_HAI', JSON.stringify(c8c.voucher_loi));
    // 50.000 −5.000 −5.000 = 40.000 → 10 % = 4.000 → 36.000.
    const c8b = await ban({ customer_phone: p.sdt, items: [mon(0)], vouchers: [p1, t1, t2] }, 36000);
    k('C8b 1 voucher % + 2 voucher tiền → 200, 36.000 (K5)', c8b.status === 200 && (await tongDon(c8b)) === 36000, moTa(c8b));

    // Voucher nhóm món (Q3): 10 % các món nhóm 92 (M1 33.333) → 3.333; đơn 83.333 → 80.000.
    const n = await khach();
    const vn = await phat(n.sdt, 'phan_tram', 10, { ap_dung: 'nhom', ids: '[92]' });
    const cn = await ban({ customer_phone: n.sdt, items: [mon(0), mon(1)], vouchers: [vn] }, 80000);
    k('C9 voucher % nhóm món → chỉ trên món thuộc nhóm: 10 % × 33.333 = 3.333, tổng 80.000', cn.status === 200 && (await tongDon(cn)) === 80000, moTa(cn));
    const vn2 = await phat(n.sdt, 'tien', 5000, { ap_dung: 'nhom', ids: '[92]' });
    tr = await soDon();
    await la400('C9 voucher nhóm món, giỏ không có món nhóm → 400 VOUCHER_KHONG_CO_MON', await ban({ customer_phone: n.sdt, items: [mon(0)], vouchers: [vn2] }, 45000), 'VOUCHER_KHONG_CO_MON', tr, vn2);
  });

  // ═════════════════════════════════════════════════════════════════════════
  const gioFlash = async (fn) => {
    const gio = Number(getNow().slice(11, 13));
    for (const [key, v] of [['flash_enabled', 'true'], ['flash_start', `${String(gio).padStart(2, '0')}:00`],
      ['flash_end', `${String((gio + 2) % 24).padStart(2, '0')}:00`], ['flash_percent', 20],
      ['flash_product_keys', JSON.stringify([`${sp[0].sx_product_type}_${sp[0].sx_product_id}`])]]) await datCaiDat(key, v);
    try { return await fn(); } finally { await datCaiDat('flash_enabled', 'false'); }
  };
  muc('[D] Giờ flash: không voucher %, voucher tiền vẫn dùng');
  await chay('D', async () => gioFlash(async () => {
    const a = await khach();
    const vp = await phat(a.sdt, 'phan_tram', 10), vt = await phat(a.sdt, 'tien', 10000);
    const tr = await soDon();
    await la400('D1 giờ flash + voucher % → 400 VOUCHER_PHAN_TRAM_FLASH', await ban({ customer_phone: a.sdt, items: [mon(0), mon(1)], vouchers: [vp] }, 66000), 'VOUCHER_PHAN_TRAM_FLASH', tr, vp);
    // 50.000 −20 % flash (10.000) + 33.333 = 73.333 → −10.000 = 63.333.
    const r = await ban({ customer_phone: a.sdt, items: [mon(0), mon(1)], vouchers: [vt] }, 63333);
    k('D2 giờ flash + voucher tiền → 200, đúng 63.333', r.status === 200 && (await tongDon(r)) === 63333, moTa(r));
  }));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Voucher ship — chỉ giảm dòng phí giao, không quá phí giao, tính vào N');
  let soBp = 0;
  const baoPhi = async (phi) => {
    const ma = 'BPV2' + ngauNhien() + (++soBp);
    await db.run(`INSERT INTO pos_giao_bao_phi (ma, dia_chi, km, loai_xe, phi, het_han, tao_luc) VALUES (?, 'Số 1 Ngõ Thử', 2, 'BIKE', ?, ?, ?)`,
      [ma, phi, '2999-01-01T00:00:00', getNow()]);
    return { ma_bao_phi: ma, ten: 'Chị Nhận', sdt: '0988000111' };
  };
  await chay('E', async () => {
    const a = await khach();
    const s1 = await phat(a.sdt, 'ship_tien', 15000), s2 = await phat(a.sdt, 'ship_phan_tram', 50, { tran: 10000 }), s3 = await phat(a.sdt, 'ship_tien', 50000);
    const e1 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [s1], giao: await baoPhi(30000) }, 65000);
    const d1 = e1.order ? await donDb(e1.order.id) : null;
    const chuyen = e1.order ? await mot('SELECT phi_khach FROM pos_giao_chuyen WHERE order_id = ?', [e1.order.id]) : null;
    k('E1 ship tiền 15.000 trên phí 30.000 → tổng 65.000; cột shipping_fee = phần khách trả 15.000, giam_ship 15.000', e1.status === 200 && Number(d1?.total) === 65000
      && Number(d1?.shipping_fee) === 15000 && Number(d1?.giam_ship) === 15000, `${moTa(e1)} · ${JSON.stringify(d1 && { t: d1.total, s: d1.shipping_fee, g: d1.giam_ship })}`);
    k('E4 chuyến giao ghi phí khách trả 15.000 (phần quán bù vào chênh lệch đối soát)', Number(chuyen?.phi_khach) === 15000, JSON.stringify(chuyen));
    const e1b = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [s2], giao: await baoPhi(30000) }, 70000);
    k('E1 ship 50 % có trần 10.000 trên phí 30.000 → giảm 10.000, tổng 70.000', e1b.status === 200 && (await tongDon(e1b)) === 70000, moTa(e1b));
    const e1c = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [s3], giao: await baoPhi(30000) }, 50000);
    k('E1 ship 50.000 trên phí 30.000 → kẹp 30.000, tổng 50.000 (không trừ vào món)', e1c.status === 200 && (await tongDon(e1c)) === 50000, moTa(e1c));
    const s4 = await phat(a.sdt, 'ship_tien', 15000);
    let tr = await soDon();
    const e2 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [s4] }, 50000);
    await la400('E2 đơn tại quán + voucher ship → 400 VOUCHER_SHIP_CAN_GIAO', e2, 'VOUCHER_SHIP_CAN_GIAO', tr, s4);
    k('E2 lời báo "Voucher giao hàng chỉ dùng cho đơn giao"', e2.error === `Voucher ${s4}: Voucher giao hàng chỉ dùng cho đơn giao`, e2.error);
    await la400('E2b phí ship gõ tay (không qua giao) + voucher ship → 400 VOUCHER_SHIP_CAN_GIAO', await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [s4], shipping_fee: 20000 }, 55000), 'VOUCHER_SHIP_CAN_GIAO', tr, s4);
    const ds = [];
    for (let i = 0; i < 3; i++) ds.push(await phat(a.sdt, 'tien', 1000));
    await la400('E3 3 voucher tiền + 1 voucher ship (N = 3) → 400 VUOT_SO_VOUCHER', await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [...ds, s4], giao: await baoPhi(30000) }, 62000), 'VUOT_SO_VOUCHER', tr, s4);
    // Q10: 1 voucher % món + 1 voucher ship % → không phải "hai voucher %". 50.000 − 10 % = 45.000; phí 30.000 − 50 % (trần 10.000) = 20.000 → 65.000.
    const vp = await phat(a.sdt, 'phan_tram', 10), s5 = await phat(a.sdt, 'ship_phan_tram', 50, { tran: 10000 });
    const e6 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [s5, vp], giao: await baoPhi(30000) }, 65000);   // ship % gửi TRƯỚC: thứ tự không đổi kết quả
    k('E6 (Q10) voucher ship % (gửi trước) + voucher % món → 200, 65.000', e6.status === 200 && (await tongDon(e6)) === 65000, moTa(e6));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] Mã / voucher KHÔNG áp lên thẻ hạng, gói trả trước, nạp');
  let donF7 = null;
  await chay('F', async () => {
    const a = await khach();
    const m10 = await maChung('percent', 10);
    const f1 = await ban({ customer_phone: a.sdt, items: [mon(0)], membership_buy: { tier_id: hangId, so_thang: 1 }, discount_code: m10 }, 145000);
    k('F1 thẻ 100.000 + món 50.000 + mã chung 10 % → mã chỉ trên món: 145.000', f1.status === 200 && (await tongDon(f1)) === 145000, moTa(f1));
    const b = await khach();
    const f2 = await ban({ customer_phone: b.sdt, items: [mon(0)], package_buy: { package_id: goiId }, discount_code: m10 }, 345000);
    donF7 = f2.order?.id;
    k('F2 gói 300.000 + món 50.000 + mã 10 % → 345.000', f2.status === 200 && (await tongDon(f2)) === 345000, moTa(f2));
    const c = await khach();
    const vt = await phat(c.sdt, 'tien', 10000);
    let tr = await soDon();
    await la400('F3 chỉ thẻ + voucher → 400 MA_KHONG_AP_MON_THUONG', await ban({ customer_phone: c.sdt, items: [], membership_buy: { tier_id: hangId, so_thang: 1 }, vouchers: [vt] }, 90000), 'MA_KHONG_AP_MON_THUONG', tr, vt);
    const f3b = await tinhThu({ customer_phone: c.sdt, items: [], membership_buy: { tier_id: hangId, so_thang: 1 }, discount_code: m10 });
    k('F3 chỉ thẻ + mã chung → mềm: không giảm (100.000), ma_loi_code MA_KHONG_AP_MON_THUONG', f3b.status === 200 && f3b.total === 100000 && f3b.ma_loi_code === 'MA_KHONG_AP_MON_THUONG', JSON.stringify(f3b).slice(0, 200));
    await la400('F4 nạp + voucher → 400 NAP_CHI_TIEN_MAT_QR', await ban({ customer_phone: c.sdt, goi_nap_id: napId, vouchers: [vt] }, 100000), 'NAP_CHI_TIEN_MAT_QR', tr, vt);
    const ph = await goi('POST', '/pos/thanh-toan/phien', { don: { customer_phone: b.sdt, customer_name: 'K', items: [mon(0)], package_buy: { package_id: goiId }, discount_code: m10 }, cach: 'tien_mat' });
    // BO-MAN-CU-1 (chủ quán 17.11): quầy tạm ngưng gói ở mọi lối → phiên có gói bị chặn; luật "mã không áp lên gói" vẫn khoá ở F2 (đơn cũ).
    k('F5 phiên thanh toán: gói + món + mã 10 % → 400 GOI_TAM_DUNG (quầy tạm ngưng gói), không tạo phiên', ph.status === 400 && ph.code === 'GOI_TAM_DUNG' && !ph.phien,
      moTa(ph));
    if (ph.phien) await goi('POST', `/pos/thanh-toan/phien/${ph.phien.id}/huy`, {});
    const mMin = await maChung('fixed', 5000, { min: 50000 });
    const f6 = await tinhThu({ customer_phone: c.sdt, items: [mon(1)], membership_buy: { tier_id: hangId, so_thang: 1 }, discount_code: mMin });
    k('F6 mã chung tối thiểu 50.000, giỏ thẻ 100.000 + món 33.333 → không áp (133.333)', f6.status === 200 && f6.total === 133333 && f6.ma_loi_code === 'MA_KHONG_AP_DUNG', JSON.stringify(f6).slice(0, 200));

    const vMin = await phat(c.sdt, 'tien', 5000, { min: 50000 });
    tr = await soDon();
    await la400('F6b voucher tối thiểu 50.000, giỏ thẻ 100.000 + món 33.333 → 400 VOUCHER_CHUA_DU_DON (tính trên món thường)',
      await ban({ customer_phone: c.sdt, items: [mon(1)], membership_buy: { tier_id: hangId, so_thang: 1 }, vouchers: [vMin] }, 128333), 'VOUCHER_CHUA_DU_DON', tr, vMin);

    // F7 (Q7) — tiền đã trả theo dòng, số tính tay: món 45.000, gói 300.000.
    const tx = { query: db.query, queryOne: db.queryOne };
    const o = donF7 ? await donDb(donF7) : null;
    const dong = o ? await tienDaTraTheoDong(tx, o) : [];
    const dGoi = dong.find((x) => Number(x.product_id) < 0), dMon = dong.find((x) => Number(x.product_id) > 0);
    k('F7 đơn mới gói + món + mã 10 % món → gói đã trả 300.000, món đã trả 45.000', dGoi?.da_tra === 300000 && dMon?.da_tra === 45000, JSON.stringify(dong.map((x) => x.da_tra)));
    const cp = o ? await mot('SELECT * FROM pos_customer_packages WHERE order_id = ?', [o.id]) : null;
    const hg = cp ? await soTienHoanGoi(tx, cp) : null;
    k('F7 kết thúc gói chưa lấy lượt nào → hoàn theo 300.000', hg?.tong === 300000, JSON.stringify(hg && { tong: hg.tong, loi: hg.loi }));
    const den = (tien) => goi('POST', '/pos/damages', { order_id: o?.id, product_code: sp[0].code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: tien });
    const den1 = await den(45001), den2 = await den(45000);
    k('F7 đền món: 45.001 (ngay trên số khách trả) → 400 VUOT_GIA; 45.000 → 200', den1.status === 400 && den1.code === 'VUOT_GIA' && den2.status === 200, `${moTa(den1)} / ${moTa(den2)}`);
    if (o) await db.run('UPDATE pos_orders SET giam_mon_thuong = 0 WHERE id = ?', [o.id]);
    const cu = o ? await tienDaTraTheoDong(tx, await donDb(o.id)) : [];
    k('F7b cùng đơn đặt cờ đơn CŨ (0) → chia cũ: gói 295.714, món 49.285', cu.find((x) => Number(x.product_id) < 0)?.da_tra === 295714
      && cu.find((x) => Number(x.product_id) > 0)?.da_tra === 49285, JSON.stringify(cu.map((x) => x.da_tra)));
    if (o) await db.run('UPDATE pos_orders SET giam_mon_thuong = 1 WHERE id = ?', [o.id]);
  });

  // Q22 (chủ quán 14.11): tiền tính điểm lưu lúc bán (tien_hang_diem) theo luật Q7 — dòng gói / thẻ / nạp đủ giá, giảm chỉ chia trên món thường.
  // Số tính tay: gói 300.000 + món 50.000, mã 10 % món → khách trả 345.000. Gói TẮT điểm → 50.000 − 5.000 = 45.000 (luật cũ: 49.285);
  // món TẮT điểm → 300.000 (luật cũ: 295.714). Cả hai bật → 345.000; không gói → 45.000 (y trước — K5).
  await chay('Q22', async () => {
    const m10 = await maChung('percent', 10);
    const thd = async (body, tien) => { const r = await ban(body, tien); return { r, t: r.order ? Number((await donDb(r.order.id)).tien_hang_diem) : null }; };
    const goiMon = async () => thd({ customer_phone: (await khach()).sdt, items: [mon(0)], package_buy: { package_id: goiId }, discount_code: m10 }, 345000);
    try {
      await db.run('UPDATE pos_packages SET tich_diem = 0 WHERE id = ?', [goiId]);
      const a = await goiMon();
      k('Q22a gói TẮT điểm + món 50.000 + mã 10 % → tien_hang_diem 45.000 (không phải 49.285)', a.r.status === 200 && a.t === 45000, `${moTa(a.r)} · ${a.t}`);
      await db.run('UPDATE pos_packages SET tich_diem = 1 WHERE id = ?', [goiId]);
      await db.run('UPDATE pos_products SET tich_diem = 0 WHERE id = ?', [sp[0].id]);
      const b = await goiMon();
      k('Q22b gói BẬT + món TẮT điểm, mã 10 % món → tien_hang_diem 300.000 (không phải 295.714)', b.r.status === 200 && b.t === 300000, `${moTa(b.r)} · ${b.t}`);
    } finally {
      await db.run('UPDATE pos_packages SET tich_diem = 1 WHERE id = ?', [goiId]);
      await db.run('UPDATE pos_products SET tich_diem = 1 WHERE id = ?', [sp[0].id]);
    }
    const c = await goiMon();
    const d = await thd({ customer_phone: (await khach()).sdt, items: [mon(0)], discount_code: m10 }, 45000);
    k('Q22c K5: gói + món đều bật → 345.000; chỉ món + mã 10 % → 45.000 (y trước)', c.t === 345000 && d.t === 45000, `${c.t} / ${d.t}`);
    const dong = [{ product_id: -goiId, unit_price: 300000, quantity: 1, tich_diem: 0 }, { product_id: sp[0].id, unit_price: 50000, quantity: 1, tich_diem: 1 }];
    k('Q22d hàm KHÔNG truyền cờ (đơn cũ, mặc định) → chia cũ 49.285', tienHangDiem(dong, 345000) === 49285, String(tienHangDiem(dong, 345000)));
    // Q22e (soát lần 4): THẺ HẠNG (không chỉ gói) + bộ số qua phân số lẻ. Thẻ 100.000 bật + M1 33.333 × 2 bật + M2 20.000 TẮT, mã chung 10.000:
    // khách trả 176.666 · phần món 76.666 · tien_hang_diem = 100.000 + ⌊66.666 × 76.666 / 86.666⌋ = 100.000 + ⌊58.973,71⌋ = 158.973 (tính tay).
    const m10k = await maChung('fixed', 10000);
    try {
      await db.run('UPDATE pos_products SET tich_diem = 0 WHERE id = ?', [sp[2].id]);
      const e = await thd({ customer_phone: (await khach()).sdt, items: [mon(1, 2), mon(2)], membership_buy: { tier_id: hangId, so_thang: 1 }, discount_code: m10k }, 176666);
      k('Q22e thẻ hạng + món lẻ (một món tắt điểm) + mã 10.000 → tien_hang_diem 158.973 (làm tròn xuống)', e.r.status === 200 && e.t === 158973, `${moTa(e.r)} · ${e.t}`);
    } finally {
      await db.run('UPDATE pos_products SET tich_diem = 1 WHERE id = ?', [sp[2].id]);
    }
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] Huỷ / xoá / duyệt hoàn → trả MỌI voucher + lượt mã chung; phiên QR không tiêu; hai đơn cùng voucher → một đơn');
  await chay('G', async () => {
    const a = await khach(100000);
    const mc = await maChung('fixed', 1000, { luot: 5 });
    const vs = [await phat(a.sdt, 'tien', 2000), await phat(a.sdt, 'tien', 3000), await phat(a.sdt, 'phan_tram', 10)];
    // 50.000 − 1.000 − 2.000 − 3.000 = 44.000 → 10 % = 4.400 → 39.600.
    const r = await ban({ customer_phone: a.sdt, items: [mon(0)], discount_code: mc, vouchers: vs }, 39600);
    const huy = r.order ? await goi('PUT', `/pos/orders/${r.order.id}/cancel`, { reason: 'thử VOUCHER-2' }) : {};
    const gs = await Promise.all(vs.map(grant));
    k('G1 huỷ đơn 3 voucher + mã chung → mọi grant available, used_count về 0, mã chung về 0', r.status === 200 && huy.status === 200
      && gs.every((g) => g.status === 'available' && g.used_order_id == null) && (await Promise.all(vs.map(luot))).every((n) => n === 0) && (await luot(mc)) === 0,
      `${moTa(r)} / ${moTa(huy)} · ${gs.map((g) => g.status).join(',')}`);
    const vb = await phat(a.sdt, 'tien', 5000);
    const r2 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vb] }, 45000);
    const huy2 = r2.order ? await goi('PUT', `/pos/orders/${r2.order.id}/cancel`, { reason: 'thử VOUCHER-2' }) : {};
    k('G1b đơn CHỈ voucher (không mã chung) huỷ → voucher về available, lượt 0', huy2.status === 200 && (await grant(vb)).status === 'available' && (await luot(vb)) === 0, moTa(huy2));
    const r3 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vb] }, 45000);
    const xoa = r3.order ? await goi('DELETE', `/pos/orders/${r3.order.id}`, { reason: 'thử VOUCHER-2' }) : {};
    k('G2 xoá đơn → voucher về available', r3.status === 200 && xoa.status === 200 && (await grant(vb)).status === 'available' && (await luot(vb)) === 0, moTa(xoa));
    const r4 = await goi('POST', '/pos/orders', { customer_phone: a.sdt, customer_name: 'K', items: [mon(0)], vouchers: [vb], payment_method: 'balance', balance_amount: 45000 });
    const daTieu = (await grant(vb)).status === 'used' && (await tongDon(r4)) === 45000;   // K3: chứng minh voucher ĐÃ tiêu trước khi duyệt hoàn
    const yc = r4.order ? await goi('POST', '/pos/refunds', { order_id: r4.order.id, reason: 'thử VOUCHER-2' }) : {};
    const dy = yc.refund_id;
    const duyet = dy ? await goi('POST', `/pos/refunds/${dy}/approve`, {}) : {};
    k('G2 duyệt hoàn đơn 45.000 (voucher đã tiêu) → voucher về available, lượt 0', daTieu && duyet.status === 200 && (await grant(vb)).status === 'available'
      && (await luot(vb)) === 0, `đã tiêu ${daTieu} · ${moTa(yc)} / ${moTa(duyet)}`);

    // G3 — phiên giữ chỗ: tạo với voucher (tổng ĐÃ trừ voucher) → huỷ → voucher không tiêu; phiên tiền mặt chốt → tiêu.
    const vq = await phat(a.sdt, 'tien', 10000);
    const p1 = await goi('POST', '/pos/thanh-toan/phien', { don: { customer_phone: a.sdt, customer_name: 'K', items: [mon(0)], vouchers: [vq] }, cach: 'ck_tay' });
    const h1 = p1.phien ? await goi('POST', `/pos/thanh-toan/phien/${p1.phien.id}/huy`, {}) : {};
    k('G3 phiên ck_tay tổng 40.000 (đã trừ voucher) → huỷ → voucher vẫn available, lượt 0', p1.status === 200 && p1.phien?.tong === 40000 && h1.status === 200
      && (await grant(vq)).status === 'available' && (await luot(vq)) === 0, `${moTa(p1)} ${p1.phien?.tong} / ${moTa(h1)}`);
    const p2 = await goi('POST', '/pos/thanh-toan/phien', { don: { customer_phone: a.sdt, customer_name: 'K', items: [mon(0)], vouchers: [vq] }, cach: 'tien_mat' });
    const c2 = p2.phien ? await goi('POST', `/pos/thanh-toan/phien/${p2.phien.id}/chot`, { cash_received: 40000 }) : {};
    k('G3 phiên tiền mặt chốt → đơn 40.000, voucher used', c2.status === 200 && (await grant(vq)).status === 'used' && (await luot(vq)) === 1, moTa(c2));

    // G4 — hai quầy cùng dùng một voucher: lệnh chen vào chạy TRỌN trước giao dịch của lệnh sau.
    const vr = await phat(a.sdt, 'tien', 10000);
    let chen = null;
    co.mocTruocTx = async () => { chen = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vr] }, 40000); imLang(); };
    const sau = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vr] }, 40000);
    co.mocTruocTx = null;
    k('G4 hai đơn cùng voucher → đúng một 200, một 400 VOUCHER_DA_DUNG; lượt = 1', chen?.status === 200 && sau.status === 400 && sau.code === 'VOUCHER_DA_DUNG'
      && (await luot(vr)) === 1 && Number((await grant(vr)).used_order_id) === chen.order?.id, `${chen && moTa(chen)} / ${moTa(sau)}`);
    // G4b / G4c — MỖI điều kiện của câu tiêu tự đứng được (K3: mỗi vế một ca): giữa phép kiểm (ngoài giao dịch) và giao dịch, chỉ MỘT phía đổi.
    const vb4 = await phat(a.sdt, 'tien', 10000);
    co.mocTruocTx = async () => { await db.run("UPDATE pos_voucher_grants SET status = 'used' WHERE code = ?", [vb4]); };
    const g4b = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vb4] }, 40000);
    co.mocTruocTx = null;
    k('G4b ví voucher vừa chuyển "used" (mã chưa tăng lượt) → 400 VOUCHER_DA_DUNG, lượt mã KHÔNG tăng (rollback)', g4b.status === 400 && g4b.code === 'VOUCHER_DA_DUNG'
      && (await luot(vb4)) === 0, moTa(g4b));
    const vc4 = await phat(a.sdt, 'tien', 10000);
    co.mocTruocTx = async () => { await db.run('UPDATE pos_discount_codes SET used_count = 1 WHERE code = ?', [vc4]); };
    const g4c = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vc4] }, 40000);
    co.mocTruocTx = null;
    k('G4c mã vừa hết lượt (ví còn "available") → 400 VOUCHER_DA_DUNG, ví vẫn available', g4c.status === 400 && g4c.code === 'VOUCHER_DA_DUNG'
      && (await grant(vc4)).status === 'available', moTa(g4c));
    await db.run('UPDATE pos_discount_codes SET used_count = 0 WHERE code = ?', [vc4]);   // trả dữ liệu tay về đúng sổ (I4 soát BẰNG)
    // G5 — đơn kiểu cũ (voucher ở ô mã) huỷ: trả ĐÚNG một lượt (mã nhiều lượt để MAX(0) không che lỗi trả hai lần).
    const vcu = await phat(a.sdt, 'tien', 5000);
    await db.run('UPDATE pos_discount_codes SET usage_limit = 5, used_count = 3 WHERE code = ?', [vcu]);
    const g5 = await ban({ customer_phone: a.sdt, items: [mon(0)], discount_code: vcu }, 45000);
    const l5 = await luot(vcu);
    const h5 = g5.order ? await goi('PUT', `/pos/orders/${g5.order.id}/cancel`, { reason: 'thử VOUCHER-2' }) : {};
    k('G5 voucher ở ô mã (đơn ghi discount_code) → lượt 3 → 4; huỷ → về 3 (không trừ hai lần)', g5.status === 200 && (await donDb(g5.order.id)).discount_code === vcu
      && l5 === 4 && h5.status === 200 && (await luot(vcu)) === 3, `${moTa(g5)} · ${l5} → ${await luot(vcu)}`);
    await db.run('UPDATE pos_discount_codes SET usage_limit = 1, used_count = 0 WHERE code = ?', [vcu]);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] App KH — ví có mo_ta + nguon; báo giá + đặt đơn nhận danh sách voucher; App cũ gửi một mã vẫn chạy');
  const ma = (i) => `${sp[i].sx_product_type}_${sp[i].sx_product_id}`;
  const gioApp = (dong, them = {}) => ({ mon: dong.map(([i, sl]) => ({ ma: ma(i), so_luong: sl })), cach_nhan: 'tai_quan', ...them });
  const baoGiaApp = (kh, than) => goiTk(kh.tk, 'POST', '/kh/gio/bao-gia', than);
  await chay('H', async () => {
    await datCaiDat('gio_hd_lich', ''); await datCaiDat('gio_hd_ngung_truoc_phut', 0);
    const a = await khach(200000);
    const v1 = await phat(a.sdt, 'tien', 20000, { min: 50000, han: 30, nguon: 'gioi_thieu' });
    const vi = await goiTk(a.tk, 'GET', '/kh/voucher');
    const dv = (vi.data || []).find((x) => x.code === v1);
    k('H1 GET /kh/voucher → dòng có mo_ta (câu từ mẫu) + nguon', vi.status === 200 && dv?.nguon === 'gioi_thieu'
      && dv?.mo_ta === `Giảm 20.000đ cho đơn từ 50.000đ · HSD ${addDaysToDateString(getToday(), 30).split('-').reverse().join('/')}`, JSON.stringify(dv));
    const v2 = await phat(a.sdt, 'phan_tram', 10);
    const bg = await baoGiaApp(a, gioApp([[0, 2]], { vouchers: [v1, v2] }));
    // 100.000 − 20.000 = 80.000 → 10 % = 8.000 → 72.000.
    const gV = (bg.giam || []).filter((x) => x.loai === 'voucher');
    k('H2 báo giá với vouchers[] → tong 72.000, giam[] có 2 dòng loai voucher kèm ma', bg.status === 200 && bg.tong === 72000 && gV.length === 2
      && gV.some((x) => x.ma === v1 && x.so_tien === 20000) && gV.some((x) => x.ma === v2 && x.so_tien === 8000), JSON.stringify(bg).slice(0, 300));
    const dd = await goiTk(a.tk, 'POST', '/kh/don', { ...gioApp([[0, 2]], { vouchers: [v1, v2] }), khoa_gui: 'khoa-v2-' + ngauNhien(), cach_tra: 'vi', pin: '1357', tong_da_xem: 72000 });
    k('H2 POST /kh/don với vouchers[] (trả tài khoản) → 200, hai voucher used', dd.status === 200 && (await grant(v1)).status === 'used' && (await grant(v2)).status === 'used', moTa(dd));
    const v3 = await phat(a.sdt, 'tien', 5000);
    const cu = await baoGiaApp(a, gioApp([[0, 1]], { ma_giam: v3 }));
    k('H3 App cũ gửi ma_giam = mã voucher → vẫn áp (45.000), báo ra y như trước (dòng ma_giam 5.000, không dòng voucher)', cu.status === 200 && cu.tong === 45000
      && (cu.giam || []).some((x) => x.loai === 'ma_giam' && x.so_tien === 5000) && !(cu.giam || []).some((x) => x.loai === 'voucher'), JSON.stringify(cu).slice(0, 200));
    const v4 = await phat(a.sdt, 'tien', 5000, { chinh_chu: true });
    const B0 = await khach();
    const lau = await baoGiaApp(B0, gioApp([[0, 1]], { ma_giam: v4 }));
    k('H3b ô mã cũ KHÔNG lách luật mới: voucher chính chủ của A gõ ở ma_giam của B → không áp, ma_giam_loi VOUCHER_CHINH_CHU', lau.status === 200 && lau.tong === 50000
      && lau.ma_giam_loi?.code === 'VOUCHER_CHINH_CHU', JSON.stringify(lau).slice(0, 200));
    // LOI-NHO-1 (soát vòng 2): mã chung % lúc Giờ vàng → App nhận NGUYÊN câu của orders.js ở ma_giam_loi.error (MA_KHONG_AP_DUNG), báo giá tính không mã
    const mPt = await maChung('percent', 10);
    const gv = await gioFlash(() => baoGiaApp(a, gioApp([[0, 1]], { ma_giam: mPt })));
    k('H3-GV mã chung % lúc Giờ vàng → ma_giam_loi { MA_KHONG_AP_DUNG, "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %." }',
      gv.status === 200 && gv.ma_giam_loi?.code === 'MA_KHONG_AP_DUNG'
      && gv.ma_giam_loi?.error === 'Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %.', JSON.stringify(gv.ma_giam_loi || gv).slice(0, 200));
    const B = await khach();
    const vb = await phat(B.sdt, 'tien', 5000, { chinh_chu: true });
    const h4 = await baoGiaApp(a, gioApp([[0, 1]], { vouchers: [vb] }));
    k('H4 khách A gửi voucher chính chủ của B → báo giá không áp (50.000) + voucher_loi VOUCHER_CHINH_CHU', h4.status === 200 && h4.tong === 50000
      && h4.voucher_loi?.[0]?.code === 'VOUCHER_CHINH_CHU' && h4.voucher_loi?.[0]?.ma === vb, JSON.stringify(h4).slice(0, 200));
    const tr3c = await soDon();
    const h3c = await ban({ customer_phone: B0.sdt, items: [mon(0)], discount_code: v4 }, 50000);
    k('H3c POST quầy: voucher chính chủ của người khác gõ ở ô mã → MỀM như mã cũ (đơn 200, 50.000, không ghi mã, voucher không tiêu)', h3c.status === 200
      && (await tongDon(h3c)) === 50000 && (await donDb(h3c.order.id)).discount_code == null && (await soDon()) === tr3c + 1 && (await grant(v4)).status === 'available', moTa(h3c));
    const sai = await baoGiaApp(a, gioApp([[0, 1]], { vouchers: 'ABC' }));
    k('H5 vouchers không phải mảng chuỗi → 400 YEU_CAU_KHONG_HOP_LE', sai.status === 400 && sai.code === 'YEU_CAU_KHONG_HOP_LE', moTa(sai));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[I] Đơn lưu đủ mã đã dùng — hoá đơn, báo cáo, đối soát');
  await chay('I', async () => {
    const a = await khach();
    const v1 = await phat(a.sdt, 'tien', 10000), v2 = await phat(a.sdt, 'ship_tien', 10000);
    const mc = await maChung('fixed', 2000, { luot: 5 });
    const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v1, v2], discount_code: mc, giao: await baoPhi(25000) }, 53000);
    const hd = r.order ? await goi('GET', `/pos/hoa-don/${r.order.id}`) : {};
    const t = hd.hoa_don?.tien || {};
    // Tờ in hiện tại chưa có dòng voucher (mẫu in chờ chủ quán — Q14): giam_ma / phi_giao GIỮ nghĩa cũ để cộng khớp tổng; dòng voucher THÊM riêng.
    k('I2 hoá đơn: thêm vouchers [mã, 10.000] + giam_ship 10.000; giam_ma (mã 2.000 + voucher 10.000) và phi_giao (khách trả 15.000) giữ nghĩa cũ — gốc − giảm + phí = tổng 53.000',
      r.status === 200 && Array.isArray(t.vouchers) && t.vouchers.length === 1 && t.vouchers[0].ma === v1 && t.vouchers[0].so_tien === 10000 && t.giam_ma === 12000
      && t.phi_giao === 15000 && t.giam_ship === 10000 && t.tong === 53000 && t.gia_goc - t.giam_hang - t.giam_flash - t.giam_ma + t.phi_giao === t.tong,
      `${moTa(r)} ${JSON.stringify(t)}`);
    const bc = await goi('GET', `/pos/reports/discounts?from=${getToday()}&to=${getToday()}`);
    const dongV = (bc.by_voucher || []).find((x) => x.code === v1);
    k('I3 báo cáo mã có nhóm theo voucher (mã, số đơn, tiền giảm) + tổng giảm phí giao quán bù', bc.status === 200 && Number(dongV?.usage_count) === 1
      && Number(dongV?.total_discount) === 10000 && Number(bc.summary?.total_ship_discount) >= 10000, JSON.stringify(bc).slice(0, 300));
    const q = (sql, p) => db.query(sql, p);
    const lech = [...await batBien.BAT_BIEN.I12(q), ...await batBien.BAT_BIEN.I13(q, { thuc: false, soQuay: { tangMa: new Map() } })];
    k('I4 bất biến I12 / I13 (so BẰNG) sau mọi kịch bản dùng / huỷ voucher → không dòng lệch', lech.length === 0, JSON.stringify(lech).slice(0, 400));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q2] Mã in bill → MỘT voucher theo mẫu, chỉ cho khách có tài khoản tạo SAU lúc in bill (Q2 · Q9)');
  // Vòng sửa 1 (lỗi soát (3)): MỖI ca một `chay` — trên code gốc một ca hỏng / ném chỉ đỏ ca đó (dòng "✗ <ca>: bài chạy hết mục"), các ca sau vẫn chạy.
  {
    await datCaiDat('signup_enabled', '1');
    let tm = {};
    await chay('Q2l', async () => {
      tm = await goi('POST', '/pos/rewards/mau', { ten: 'Khách mới V2', kieu: 'tien', gia_tri: 15000, tran: 0, don_toi_thieu: 0, ap_dung: 'tat_ca', han_ngay: 10, chinh_chu: 1 });
      const cd = await goi('PUT', '/pos/settings', { settings: { signup_mau_voucher_id: String(tm.id) } });
      const cdSai = await goi('PUT', '/pos/settings', { settings: { signup_mau_voucher_id: 'abc' } });
      k('Q2l cài mẫu khách mới: id mẫu → 200; chữ lạ → 400 CAI_DAT_KHONG_HOP_LE', tm.status === 200 && cd.status === 200 && cdSai.status === 400
        && cdSai.code === 'CAI_DAT_KHONG_HOP_LE', `${moTa(tm)} / ${moTa(cd)} / ${moTa(cdSai)}`);
    });
    const bill = async () => {
      const r = await ban({ items: [mon(2)] }, 20000);
      const s = r.order?.signup_code ? await mot('SELECT * FROM pos_signup_codes WHERE code = ?', [r.order.signup_code]) : null;
      if (!s) throw new Error('đơn không có mã bill: ' + moTa(r));
      return s;
    };
    let soQ2 = 0;
    const sdtQ2 = () => '09' + String(62000000 + (++soQ2)).padStart(8, '0');
    const taoTk = async (sdt, luc) => Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, luc || getNow()])).lastInsertRowid);
    const nhan = (ma, sdt) => goi('POST', '/pos/signup-codes/claim', { code: ma, phone: sdt });
    const truGiay = (luc, s) => new Date(new Date(luc + 'Z').getTime() - s * 1000).toISOString().slice(0, 19);
    const grantBill = (s) => mot("SELECT * FROM pos_voucher_grants WHERE nguon = 'khach_moi' AND nguon_id = ?", [s.id]);
    const daNhan = async (s) => !!(await mot('SELECT claimed_at FROM pos_signup_codes WHERE id = ?', [s.id])).claimed_at;

    let b1 = null, r1 = {}, g1 = null;
    await chay('Q2a', async () => {
      b1 = await bill(); const s1 = sdtQ2();
      await taoTk(s1);
      r1 = await nhan(b1.code, s1);
      g1 = await grantBill(b1); const d1 = r1.data ? await mot('SELECT * FROM pos_discount_codes WHERE code = ?', [r1.data.voucher_code]) : null;
      k('Q2a tài khoản tạo SAU bill → 200, voucher_code MỚI ≠ mã bill, 1 grant khach_moi đúng SĐT + mẫu, hạn = hôm nay + 10, luật mẫu chụp vào mã',
        r1.status === 200 && !!g1 && r1.data.voucher_code !== b1.code && g1.code === r1.data.voucher_code && g1.customer_phone === s1
        && Number(g1.mau_id) === Number(tm.id) && g1.expires_at === addDaysToDateString(getToday(), 10) && !!d1 && Number(d1.discount_value) === 15000
        && d1.discount_type === 'fixed' && Number(d1.chinh_chu) === 1 && Number(d1.usage_limit) === 1 && r1.data.valid_to === g1.expires_at,
      `${moTa(r1)} ${JSON.stringify(g1)}`);
    });
    await chay('Q2d', async () => {
      k('Q2d mã bill KHÔNG còn là mã giảm: không có dòng pos_discount_codes cùng chữ; gõ ở ô mã → tinh-thu MA_KHONG_TON_TAI, đơn đủ giá',
        !(await mot('SELECT id FROM pos_discount_codes WHERE UPPER(code) = UPPER(?)', [b1.code]))
        && (await tinhThu({ items: [mon(0)], discount_code: b1.code })).ma_loi_code === 'MA_KHONG_TON_TAI'
        && (await tongDon(await ban({ items: [mon(0)], discount_code: b1.code }, 50000))) === 50000);
    });

    let b2 = null, s2 = '';
    await chay('Q2a2', async () => {
      b2 = await bill(); s2 = sdtQ2();
      await taoTk(s2, b2.issued_at);
      const r2 = await nhan(b2.code, s2);
      k('Q2a2 tài khoản tạo CÙNG giây in bill → vẫn nhận (≥, không >)', r2.status === 200 && !!(await grantBill(b2)), moTa(r2));
    });
    await chay('Q2a3', async () => {
      const b2c = await bill(), s2c = sdtQ2();
      await taoTk(s2c, truGiay(b2c.issued_at, -1).replace('T', ' '));
      const r2c = await nhan(b2c.code, s2c);
      k('Q2a3 tài khoản ghi giờ kiểu cũ (dấu cách) 1 giây SAU bill → vẫn nhận (so sau khi chuẩn hoá, không so chuỗi thô)', r2c.status === 200 && !!(await grantBill(b2c)), moTa(r2c));
    });

    // b3: mã bill KHÔNG ai nhận được ở Q2b / Q2c / Q2h (mỗi ca đòi "mã chưa bị chiếm"); trên gốc một ca lỡ chiếm thì ca sau dùng mã mới (không đỏ lây).
    const b3Moi = async (b) => (b && !(await daNhan(b)) ? b : bill());
    let b3 = null;
    await chay('Q2b', async () => {
      b3 = await b3Moi(b3); const s3 = sdtQ2(), s3b = sdtQ2();
      await taoTk(s3, truGiay(b3.issued_at, 1));
      await taoTk(s3b, '2026-01-01 08:00:00');
      const r3 = await nhan(b3.code, s3), r3b = await nhan(b3.code, s3b);
      k('Q2b tài khoản có TRƯỚC bill 1 giây (và dạng giờ cũ có dấu cách) → 400 KHACH_DA_CO_TAI_KHOAN, không grant, mã bill chưa bị chiếm',
        [r3, r3b].every((r) => r.status === 400 && r.code === 'KHACH_DA_CO_TAI_KHOAN') && !(await grantBill(b3)) && !(await daNhan(b3)), `${moTa(r3)} / ${moTa(r3b)}`);
    });
    await chay('Q2c', async () => {
      b3 = await b3Moi(b3);
      const r4 = await nhan(b3.code, sdtQ2());
      k('Q2c SĐT chưa có tài khoản → 400 CAN_TAO_TAI_KHOAN, mã chưa bị chiếm', r4.status === 400 && r4.code === 'CAN_TAO_TAI_KHOAN' && !(await daNhan(b3)), moTa(r4));
    });
    await chay('Q2h', async () => {
      b3 = await b3Moi(b3);
      await goi('PUT', `/pos/rewards/mau/${tm.id}`, { bat: 0 });
      const s5 = sdtQ2(); await taoTk(s5);
      const r5 = await nhan(b3.code, s5);
      await goi('PUT', `/pos/rewards/mau/${tm.id}`, { bat: 1 });
      b3 = await b3Moi(b3);
      await datCaiDat('signup_mau_voucher_id', '');
      const r5b = await nhan(b3.code, s5);
      await datCaiDat('signup_mau_voucher_id', String(tm.id));
      k('Q2h mẫu đang tắt / chưa chọn mẫu → 400 UU_DAI_CHUA_CO_MAU, mã chưa bị chiếm', [r5, r5b].every((r) => r.status === 400 && r.code === 'UU_DAI_CHUA_CO_MAU')
        && !(await daNhan(b3)), `${moTa(r5)} / ${moTa(r5b)}`);
    });

    await chay('Q2f', async () => {
      const b6 = await bill(), s6a = sdtQ2(), s6b = sdtQ2();
      await taoTk(s6a); await taoTk(s6b);
      let r6b = null;
      co.mocTruocTx = async () => { r6b = await nhan(b6.code, s6b); };
      const r6a = await nhan(b6.code, s6a);
      co.mocTruocTx = null;
      const n6 = await so("SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE nguon = 'khach_moi' AND nguon_id = ?", [b6.id]);
      k('Q2f hai SĐT nhận CÙNG mã bill chồng nhau → một 200, một 409 MA_DA_DUNG, đúng 1 grant', r6b?.status === 200 && r6a.status === 409 && r6a.code === 'MA_DA_DUNG'
        && n6 === 1, `${moTa(r6a)} / ${r6b && moTa(r6b)} · grant ${n6}`);
    });

    await chay('Q2e', async () => {
      const rs = await goi('POST', `/pos/signup-codes/${b1.id}/reset`, {});
      k('Q2e hoàn tác lần nhận → 200, xoá grant + mã voucher mới, mã bill nhận lại được', !!g1 && rs.status === 200 && !(await grantBill(b1))
        && !(await mot('SELECT id FROM pos_discount_codes WHERE code = ?', [r1.data?.voucher_code])) && !(await daNhan(b1)), moTa(rs));
    });
    await chay('Q2e2', async () => {
      const v2 = (await grantBill(b2))?.code;
      const dung = await ban({ customer_phone: s2, items: [mon(0)], vouchers: [v2] }, 35000);
      const rs2 = await goi('POST', `/pos/signup-codes/${b2.id}/reset`, {});
      k('Q2e2 voucher đã dùng trong đơn → hoàn tác 400, grant + mã còn nguyên', !!v2 && dung.status === 200 && rs2.status === 400 && (await grantBill(b2))?.status === 'used'
        && !!(await mot('SELECT id FROM pos_discount_codes WHERE code = ?', [v2])), `${v2} · ${moTa(dung)} / ${moTa(rs2)}`);
    });

    await chay('Q2g', async () => {
      const b7 = await bill(), s7 = sdtQ2();
      const tk7 = kyTokenKhach(await taoTk(s7));
      const r7 = await goiTk(tk7, 'POST', '/kh/nhan-ma-bill', { ma: b7.code });
      const vi7 = await goiTk(tk7, 'GET', '/kh/voucher');
      const dv7 = (vi7.data || []).find((x) => x.code === r7.data?.voucher_code);
      k('Q2g App /kh/nhan-ma-bill (CÙNG hàm) → 200, voucher mới nằm trong ví App, nguon khach_moi, mo_ta từ mẫu', r7.status === 200 && !!dv7 && dv7.nguon === 'khach_moi'
        && dv7.mo_ta === 'Giảm 15.000đ · HSD ' + addDaysToDateString(getToday(), 10).split('-').reverse().join('/'), `${moTa(r7)} ${JSON.stringify(dv7)}`);
    });

    await chay('Q2i', async () => {
      const b8 = await bill(), s8 = sdtQ2();
      await taoTk(s8);
      const v8 = (await nhan(b8.code, s8)).data?.voucher_code;
      await goi('PUT', `/pos/orders/${b8.order_id}/cancel`, { reason: 'thử Q2i' });
      const tr8 = await soDon();
      const r8 = await ban({ customer_phone: s8, items: [mon(0)], vouchers: [v8] }, 35000);
      const r8b = await ban({ customer_phone: s8, items: [mon(0)], discount_code: v8 }, 35000);
      const r8c = await goi('POST', '/pos/discount-codes/validate', { code: v8, order_subtotal: 50000, items: [] });
      k('Q2i P20b: đơn gốc của mã bill đã huỷ → voucher mới bị chặn 400 MA_DON_GOC_KHONG_HOP_LE (danh sách voucher, ô mã, /validate), không đơn, không tiêu',
        !!v8 && [r8, r8b, r8c].every((r) => r.status === 400 && r.code === 'MA_DON_GOC_KHONG_HOP_LE') && (await soDon()) === tr8 && (await grant(v8))?.status === 'available',
        `${v8} · ${moTa(r8)} / ${moTa(r8b)} / ${moTa(r8c)}`);
    });
    await chay('Q2n', async () => {   // ca riêng: voucher MÃ RIÊNG (≠ mã bill, nối qua ví) — trên gốc voucher = mã bill nên chặn đổi tên cũ không chứng minh gì
      const b9 = await bill(), s9 = sdtQ2();
      await taoTk(s9);
      const v9 = (await nhan(b9.code, s9)).data?.voucher_code;
      const d9 = v9 ? await mot('SELECT id, code FROM pos_discount_codes WHERE code = ?', [v9]) : null;
      const r9 = d9 ? await goi('PUT', `/pos/discount-codes/${d9.id}`, { code: 'DOITEN' + soQ2 }) : {};
      k('Q2n voucher khách mới (mã riêng ≠ mã bill, nối mã bill qua ví) KHÔNG đổi tên được → 400 MA_BILL_KHONG_DOI_TEN, mã giữ nguyên', !!d9 && v9 !== b9.code
        && !!(await grantBill(b9)) && r9.status === 400 && r9.code === 'MA_BILL_KHONG_DOI_TEN' && (await mot('SELECT code FROM pos_discount_codes WHERE id = ?', [d9.id])).code === v9,
      `${v9} / bill ${b9.code} · ${moTa(r9)}`);
    });

    let b026 = null;
    try { b026 = require(path.join(MAY_CHU, 'nang_cap', '026_voucher.js')); } catch { /* gốc chưa có bước 026 */ }
    const chay026 = async (cfg) => {
      for (const [key, v] of Object.entries(cfg)) await datCaiDat(key, v);
      await db.run("DELETE FROM pos_settings WHERE key = 'signup_mau_voucher_id'");
      const truoc = await so('SELECT COALESCE(MAX(id), 0) AS n FROM pos_mau_voucher');
      const tx = await db.beginTransaction();
      try { await b026.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); throw e; }
      return { moi: await mot('SELECT * FROM pos_mau_voucher WHERE id > ?', [truoc]), id: (await mot("SELECT value FROM pos_settings WHERE key = 'signup_mau_voucher_id'"))?.value };
    };
    // Q2j: gốc của bước 026 phần Q9 là e3ef76a (trước VOUCHER-2 — chưa có bước 026); d919c83e đã có bước này (commit 9064187a) nên ca xanh ở đó là ĐÚNG.
    await chay('Q2j', async () => {
      const m1 = b026 ? await chay026({ signup_scope: 'order', signup_discount_type: 'percent', signup_discount_value: '10', signup_min_order: '50000', signup_voucher_valid_days: '15' }) : {};
      const m2 = b026 ? await chay026({ signup_scope: 'item' }) : {};
      await datCaiDat('signup_mau_voucher_id', String(tm.id));
      k('Q2j bước 026: ưu đãi giảm cả đơn 10 % từ 50.000, hạn 15 ngày → tạo SẴN mẫu y cấu hình (chia sẻ được) + ghi signup_mau_voucher_id; kiểu giảm 1 món → không tạo',
        !!m1.moi && m1.moi.kieu === 'phan_tram' && Number(m1.moi.gia_tri) === 10 && Number(m1.moi.don_toi_thieu) === 50000 && Number(m1.moi.han_ngay) === 15
        && Number(m1.moi.chinh_chu) === 0 && m1.id === String(m1.moi.id) && !m2.moi && !m2.id, JSON.stringify({ m1, m2 }));
    });

    await chay('Q2o', async () => {   // vòng sửa 1, lỗi soát (4): loại voucher trả App lấy theo MẪU thật, không viết cứng scope 'order'
      const mauSo = async (m) => (await goi('POST', '/pos/rewards/mau', { ten: 'Q2o', tran: 0, don_toi_thieu: 0, han_ngay: 5, chinh_chu: 1, ...m })).id;
      const ra = [];
      for (const m of [{ kieu: 'ship_tien', gia_tri: 9000, ap_dung: 'tat_ca' }, { kieu: 'phan_tram', gia_tri: 20, tran: 15000, ap_dung: 'nhom', ap_dung_ids: [92] },
        { kieu: 'tien', gia_tri: 15000, ap_dung: 'tat_ca' }]) {
        const id = await mauSo(m);
        await datCaiDat('signup_mau_voucher_id', String(id));
        const b = await bill();
        const tk = kyTokenKhach(await taoTk(sdtQ2()));
        ra.push((await goiTk(tk, 'POST', '/kh/nhan-ma-bill', { ma: b.code })).data || {});
      }
      await datCaiDat('signup_mau_voucher_id', String(tm.id));
      const [sh, nh, tc] = ra;
      k('Q2o nhan-ma-bill trả loại theo MẪU: ship → scope "ship" kieu ship_tien; % nhóm món → scope "item" kieu phan_tram ap_dung nhom; tiền cả đơn → scope "order"',
        sh.scope === 'ship' && sh.kieu === 'ship_tien' && sh.discount_type === 'fixed' && nh.scope === 'item' && nh.kieu === 'phan_tram' && nh.ap_dung === 'nhom'
        && nh.discount_type === 'percent' && tc.scope === 'order' && tc.kieu === 'tien' && tc.ap_dung === 'tat_ca', JSON.stringify(ra));
    });

    // Q18 (Q21 chủ quán 14.11): hồ sơ tạo TRƯỚC bill vẫn là khách mới khi đủ CẢ BA — bill là đơn của chính SĐT · SĐT chưa có đơn nào trước đơn
    // in bill · hồ sơ tạo trong vòng 30 phút TRƯỚC lúc in (mốc tính tay: 29:00 · 30:00 nhận; 30:01 · 31:00 không). Thiếu một điều → như Q9.
    const loiS7 = [];
    const billCua = async (sdt) => {
      const r = await ban({ items: [mon(2)], customer_phone: sdt }, 20000);
      // LAM-TRON-1b (S7, chủ quán duyệt): đơn có SĐT — POST /orders KHÔNG trả signup_code (tờ dự phòng không in ô mã); mã vẫn ghi trong kho → đọc từ kho.
      if (r.order?.signup_code) loiS7.push(r.order.signup_code);
      const s = r.order ? await mot('SELECT * FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [r.order.id]) : null;
      if (!s) throw new Error('đơn không có mã bill: ' + moTa(r));
      return s;
    };
    // Hồ sơ ghi lùi `giay` giây so với lúc in bill (đơn có SĐT có thể đã tạo hồ sơ — có thì sửa giờ tạo, chưa có thì thêm).
    const hoSoTruoc = async (sdt, b, giay) => {
      const luc = truGiay(b.issued_at, giay);
      if (await mot('SELECT id FROM pos_customers WHERE phone = ?', [sdt])) await db.run('UPDATE pos_customers SET created_at = ? WHERE phone = ?', [luc, sdt]);
      else await taoTk(sdt, luc);
    };
    const nhanQ18 = async (giay, { donTruoc = false, billKhac = null } = {}) => {
      const s = sdtQ2();
      if (donTruoc) await ban({ items: [mon(2)], customer_phone: s }, 20000);
      const b = billKhac === 'khong_sdt' ? await bill() : await billCua(billKhac || s);
      await hoSoTruoc(s, b, giay);
      const r = await nhan(b.code, s);
      return { r, b, g: await grantBill(b), daNhan: await daNhan(b) };
    };
    await chay('Q18a', async () => {
      const x = await nhanQ18(29 * 60);
      k('Q18a hồ sơ tạo 29 phút TRƯỚC bill, bill của chính SĐT, chưa có đơn trước → 200, 1 grant khach_moi đúng SĐT', x.r.status === 200 && !!x.g
        && x.g.customer_phone === x.b.order_customer_phone, moTa(x.r));
    });
    await chay('Q18b', async () => {
      const x = await nhanQ18(30 * 60);
      k('Q18b hồ sơ tạo ĐÚNG 30 phút trước bill → vẫn nhận (mốc tính cả 30:00)', x.r.status === 200 && !!x.g, moTa(x.r));
    });
    await chay('Q18c', async () => {
      const x1 = await nhanQ18(30 * 60 + 1), x2 = await nhanQ18(31 * 60);
      k('Q18c hồ sơ tạo 30 phút 1 giây / 31 phút trước bill → 400 KHACH_DA_CO_TAI_KHOAN, không grant, mã chưa bị chiếm',
        [x1, x2].every((x) => x.r.status === 400 && x.r.code === 'KHACH_DA_CO_TAI_KHOAN' && !x.g && !x.daNhan), `${moTa(x1.r)} / ${moTa(x2.r)}`);
    });
    await chay('Q18d', async () => {
      const x = await nhanQ18(29 * 60, { donTruoc: true });
      k('Q18d hồ sơ 29 phút nhưng SĐT đã có đơn TRƯỚC đơn in bill → 400 KHACH_DA_CO_TAI_KHOAN, không grant, mã chưa bị chiếm',
        x.r.status === 400 && x.r.code === 'KHACH_DA_CO_TAI_KHOAN' && !x.g && !x.daNhan, moTa(x.r));
    });
    await chay('Q18e', async () => {
      const x1 = await nhanQ18(29 * 60, { billKhac: 'khong_sdt' });
      const x2 = await nhanQ18(29 * 60, { billKhac: sdtQ2() });
      k('Q18e hồ sơ 29 phút nhưng bill KHÔNG phải đơn của SĐT đó: bill không ghi SĐT → 400 KHACH_DA_CO_TAI_KHOAN; bill SĐT khác → 400 BILL_SDT_KHAC; không grant',
        x1.r.status === 400 && x1.r.code === 'KHACH_DA_CO_TAI_KHOAN' && x2.r.status === 400 && x2.r.code === 'BILL_SDT_KHAC' && !x1.g && !x2.g && !x1.daNhan && !x2.daNhan,
        `${moTa(x1.r)} / ${moTa(x2.r)}`);
    });
    await chay('Q18f', async () => {   // K5: đơn SAU bill (khách mua thêm rồi mới nhận mã) không làm mất quyền — chỉ đơn TRƯỚC mới chặn
      const s = sdtQ2();
      const b = await billCua(s);
      await ban({ items: [mon(2)], customer_phone: s }, 20000);
      await hoSoTruoc(s, b, 29 * 60);
      const r = await nhan(b.code, s);
      k('Q18f hồ sơ 29 phút, có đơn SAU đơn in bill (không có đơn trước) → vẫn nhận 200', r.status === 200 && !!(await grantBill(b)), moTa(r));
    });
    await chay('Q18g', async () => {   // Q23 (chủ quán 14.11): đơn trước ĐÃ HUỶ (quầy bấm nhầm rồi bấm lại) không tính là "đã có đơn"
      const s = sdtQ2();
      const truoc = await ban({ items: [mon(2)], customer_phone: s }, 20000);
      const huy = truoc.order ? await goi('PUT', `/pos/orders/${truoc.order.id}/cancel`, { reason: 'thử Q23 bấm nhầm' }) : {};
      const b = await billCua(s);
      await hoSoTruoc(s, b, 29 * 60);
      const r = await nhan(b.code, s);
      k('Q18g hồ sơ 29 phút, đơn TRƯỚC bill đã HUỶ (không còn đơn nào khác) → vẫn nhận 200, 1 grant', huy.status === 200 && r.status === 200 && !!(await grantBill(b)),
        `${moTa(huy)} / ${moTa(r)}`);
    });
    await chay('Q18h', async () => {   // soát lần 4: đơn trước có status NULL (dữ liệu cũ / phục hồi) vẫn là "đã có đơn" — chỉ đơn ĐÃ HUỶ mới bỏ qua
      const s = sdtQ2();
      const truoc = await ban({ items: [mon(2)], customer_phone: s }, 20000);
      if (truoc.order) await db.run('UPDATE pos_orders SET status = NULL WHERE id = ?', [truoc.order.id]);
      const b = await billCua(s);
      await hoSoTruoc(s, b, 29 * 60);
      const r = await nhan(b.code, s);
      k('Q18h đơn TRƯỚC bill có status NULL → 400 KHACH_DA_CO_TAI_KHOAN, không grant', !!truoc.order && r.status === 400 && r.code === 'KHACH_DA_CO_TAI_KHOAN'
        && !(await grantBill(b)), moTa(r));
    });

    // LAM-TRON-1b (X11, chủ quán duyệt): ô "Mã trên bill" ở Thêm khách đã bỏ — ưu đãi khách mới qua mã bill tắt; khách tự nhập mã bill trong App.
    await chay('Q2k', async () => {   // MÀN THẬT: Customers.jsx + utils/api.js thật → /registrations của máy chủ thử, KHÔNG còn /signup-codes/claim
      const KH = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'Customers.jsx'], theCua.chu);
      const luuKhach = async (sdt, ma) => {
        const m = man.dung(KH, {}, ['Customers']);
        const nut = m.tim((n) => n.type === 'button' && m.chu(n).includes('Thêm khách'))[0];
        nut?.props.onClick();
        const form = () => m.tim((n) => n.type === 'form' && m.chu(n).includes('Tên KH *'))[0];   // màn còn form Tìm — chọn đúng form Thêm khách
        await m.doi(() => !!form());
        const o = (ph) => m.tim((n) => n.type === 'input' && String(n.props.placeholder || '').startsWith(ph))[0];
        for (const [ph, v] of [['0901234567', sdt], ['Nguyễn Thị A', 'Khách ' + sdt], ['Mã in trên bill', ma]]) {   // như gõ thật: mỗi ô một nhịp vẽ lại
          o(ph)?.props.onChange(man.ev({ target: { value: v } }));
          await m.yen(10);
        }
        const truoc = man.bao().length, coO = !!o('Mã in trên bill');   // ô mã có trên form TRƯỚC khi lưu (lưu xong form đóng)
        form()?.props.onSubmit(man.ev());
        await m.doi(() => man.bao().length > truoc, 6000);
        return { nut: !!nut, o: coO, bao: man.bao().slice(truoc) };
      };
      const b = await bill(), s = sdtQ2();
      const a = await luuKhach(s, ' ' + b.code.toLowerCase() + ' ');
      const g = await grantBill(b);
      k('Q2k Thêm khách (màn thật) KHÔNG còn ô "Mã trên bill" → lưu khách, báo "Đã thêm khách …", mã bill KHÔNG bị nhận (không grant)',
        !!a.nut && !a.o && !!(await mot('SELECT id FROM pos_customers WHERE phone = ?', [s])) && !g
        && a.bao.some(([kq, c]) => kq === 'xong' && c.startsWith('Đã thêm khách')), JSON.stringify(a));
      k('Q18s (LAM-TRON-1b S7) đơn có SĐT: POST /orders không trả signup_code (tờ dự phòng không in ô mã), mã vẫn ghi trong kho (mọi bill của Q18)',
        loiS7.length === 0, JSON.stringify(loiS7));
    });

    await chay('Q2m', async () => {   // MÀN THẬT: MauVoucher.jsx — chọn "Mẫu cho ưu đãi khách mới" (lỗi soát (1))
      const MV = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'CaiDat', 'MauVoucher.jsx'], theCua.chu);
      const m = man.dung(MV, {}, ['MauVoucher']);
      const chon = () => m.tim((n) => n.type === 'select' && n.props.id === 'mau-khach-moi')[0];
      await m.doi(() => chon() && String(chon().props.value) === String(tm.id));
      const daCo = String(chon()?.props.value) === String(tm.id);
      const moi = (await goi('POST', '/pos/rewards/mau', { ten: 'Q2m', kieu: 'tien', gia_tri: 12000, tran: 0, don_toi_thieu: 0, han_ngay: 7, chinh_chu: 0 })).id;
      const m2 = man.dung(MV, {}, ['MauVoucher']);
      const chon2 = () => m2.tim((n) => n.type === 'select' && n.props.id === 'mau-khach-moi')[0];
      await m2.doi(() => m2.tim((n) => n.type === 'option' && String(n.props.value) === String(moi)).length > 0);
      const truoc = man.bao().length;
      chon2()?.props.onChange(man.ev({ target: { value: String(moi) } }));
      await m2.doi(() => man.bao().length > truoc);
      const luu = (await mot("SELECT value FROM pos_settings WHERE key = 'signup_mau_voucher_id'"))?.value;
      await datCaiDat('signup_mau_voucher_id', String(tm.id));
      k('Q2m Cài đặt → Voucher (màn thật): hiện mẫu đang chọn từ máy chủ; chọn mẫu khác → máy chủ lưu signup_mau_voucher_id, báo xong',
        daCo && luu === String(moi) && man.bao().slice(truoc).some(([kq, c]) => kq === 'xong' && c.includes('ưu đãi khách mới')), `${daCo} · ${luu} vs ${moi}`);
    });
    await datCaiDat('signup_enabled', '0');
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q14] Màn Bán hàng (chip voucher dưới ô mã) + tờ bill quầy / hoá đơn App tách dòng voucher, phí giao gốc + giảm phí giao (chủ quán Q14 12.11)');
  await chay('Q14', async () => {
    const { pathToFileURL } = require('url');
    const nap = async (...p) => { try { return await import(pathToFileURL(path.join(MAY_CHU, '..', 'client', 'src', ...p)).href); } catch { return {}; } };
    const T = await nap('pages', 'BanHang', 'tinh.js');
    const HD = await nap('utils', 'hoaDon.js');
    const gio = [{ product_id: sp[0].id, sx_product_type: sp[0].sx_product_type, sx_product_id: sp[0].sx_product_id, quantity: 1, note: '' }];
    const kh = { phone: '0900000000', name: 'K' };
    const coV = T.thanTinhThu ? T.thanTinhThu(gio, kh, 'KM', null, ['VA', 'VB']) : {}, khongV = T.thanTinhThu ? T.thanTinhThu(gio, kh, 'KM') : {};
    k('Q14a tinh.js thanTinhThu gửi vouchers khi có; KHÔNG có khoá vouchers khi không chọn (thân cũ y nguyên — K5)', JSON.stringify(coV.vouchers) === '["VA","VB"]'
      && !('vouchers' in khongV) && khongV.discount_code === 'KM');
    k('Q14a khoaTinh đổi khi chọn / bỏ voucher (hỏi lại máy chủ); không voucher → khoá y cũ', !!T.khoaTinh && T.khoaTinh(gio, kh, 'KM', null, ['VA']) !== T.khoaTinh(gio, kh, 'KM')
      && T.khoaTinh(gio, kh, 'KM', null, []) === T.khoaTinh(gio, kh, 'KM'));
    const ph = T.thanPhien ? T.thanPhien({ gio, khach: kh, ma: '', cach: 'tien_mat', dungTK: false, dungMe: false, vouchers: ['VA'] }) : {};
    k('Q14a thanPhien mang vouchers trong don (phiên thu dùng ĐÚNG voucher đã báo giá)', JSON.stringify(ph.don?.vouchers) === '["VA"]');
    const bo = T.boVoucherLoi ? T.boVoucherLoi(['VA', 'VB', 'VC'], [{ ma: 'VB', code: 'VOUCHER_PHAN_TRAM_HAI', error: 'Voucher VB: Mỗi đơn chỉ dùng một voucher giảm %' }]) : {};
    k('Q14b voucher máy chủ báo lỗi → bỏ khỏi danh sách chọn + giữ lý do theo mã (chip viền đỏ); voucher khác giữ nguyên', JSON.stringify(bo.chon) === '["VA","VC"]'
      && bo.loi?.VB === 'Voucher VB: Mỗi đơn chỉ dùng một voucher giảm %', JSON.stringify(bo));
    await chay('Q14c', async () => {   // MÀN THẬT: BanHangMoi.jsx + ChipVoucher.jsx + utils/api.js thật → máy chủ thử (vòng sửa 1, lỗi soát (1))
      const c = await khach();
      const vt = await phat(c.sdt, 'tien', 10000), vp = await phat(c.sdt, 'phan_tram', 10), vt2 = await phat(c.sdt, 'tien', 5000), vs = await phat(c.sdt, 'ship_tien', 8000);
      await datCaiDat('voucher_toi_da', 2);
      const BH = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'BanHang', 'BanHangMoi.jsx'], theCua.chu);
      const m = man.dung(BH, { kieu: 'tudong', onDoiKieu() {} }, ['BanHangMoi', 'ChipVoucher']);
      const nut = (dk) => m.tim((n) => n.type === 'button' && dk(n));
      const conTen = (ten) => m.tim((n) => typeof n.type === 'function' && n.type.name === ten)[0];
      const chip = (ma) => nut((n) => /bh-chip-voucher/.test(n.props.className || '') && m.chu(n).includes(ma === vt ? 'Giảm 10.000đ' : ma === vp ? 'Giảm 10%'
        : ma === vt2 ? 'Giảm 5.000đ' : 'phí giao'))[0];
      await m.doi(() => nut((n) => n.props.className === 'bh-mon' && m.chu(n).includes(sp[0].name)).length > 0);
      nut((n) => n.props.className === 'bh-mon' && m.chu(n).includes(sp[0].name))[0]?.props.onClick();
      await m.doi(() => !!conTen('KhungChonMon'));
      conTen('KhungChonMon')?.props.onLuu({ note: '', quantity: 1 });
      await m.doi(() => !!conTen('ThanhKhach'));
      conTen('ThanhKhach')?.props.onChon({ phone: c.sdt, name: 'Khách ' + c.sdt, balance: 0 });
      await m.doi(() => !!chip(vt) && !!chip(vs));
      const ds = m.tat(), iO = ds.findIndex((n) => n.type === 'input' && /Mã khuyến mãi/.test(n.props.placeholder || ''));
      const iC = ds.findIndex((n) => /bh-chip-voucher/.test(n.props?.className || ''));
      const iT = ds.findIndex((n) => typeof n.type === 'function' && n.type.name === 'ThuTien');
      const vi = (await goi('GET', `/pos/loyalty/vouchers/${c.sdt}`)).data || [];
      k('Q14c Bán hàng (màn thật): chọn khách → ví voucher máy chủ hiện thành chip "🎟 <mo_ta>" NGAY DƯỚI ô mã khuyến mãi (trước khối thu), đủ 4 chip, đếm 0/2',
        iO >= 0 && iC > iO && (iT < 0 || iC < iT) && [vt, vp, vt2, vs].every((ma) => !!chip(ma))
        && vi.every((v) => !!nut((n) => m.chu(n) === '🎟 ' + v.mo_ta)[0]) && m.chu(m.cay()).includes('0/2 voucher'), `ô mã ${iO} · chip ${iC} · thu ${iT}`);
      chip(vt)?.props.onClick(); chip(vp)?.props.onClick();   // `?.`: trên gốc không có chip — từng ca dưới vẫn chạy và đỏ riêng
      await m.doi(() => m.chu(m.cay()).includes(`Voucher ${vp}`));
      const chu1 = m.chu(m.cay());
      k('Q14c chọn 2 chip → máy chủ tính: dòng "Voucher <MÃ> −10.000đ" rồi "Voucher <MÃ> −4.000đ" (50.000 − 10.000 = 40.000 − 10 %); đủ N = 2 → chip thứ ba MỜ',
        chu1.includes(`Voucher ${vt}−10.000đ`) && chu1.includes(`Voucher ${vp}−4.000đ`) && chip(vt2)?.props.disabled === true && chip(vt)?.props.disabled === false
        && chu1.includes('2/2 voucher'), chu1.slice(0, 400));
      chip(vp)?.props.onClick();
      await m.doi(() => !m.chu(m.cay()).includes(`Voucher ${vp}`));
      chip(vs)?.props.onClick();   // VOUCHER-3 (chủ quán 10.12): voucher không dùng được thì MỜ, không cho chọn, lý do ngay dưới — thay "chọn rồi viền đỏ"
      await m.doi(() => chip(vs)?.props.disabled === true && m.chu(chip(vs)).includes('chỉ dùng cho đơn giao'));
      const cs = chip(vs);
      k('Q14c voucher không dùng được (ship ở đơn tại quầy) → chip MỜ (disabled) + đúng lý do máy chủ dưới chip, bấm không chọn; voucher khác giữ',
        !!cs && cs.props.disabled === true && m.chu(cs).includes('chỉ dùng cho đơn giao') && !/bh-chon/.test(cs.props.className)
        && /bh-chon/.test(chip(vt)?.props.className), m.chu(cs));
      await m.doi(() => m.chu(m.cay()).includes(`Voucher ${vt}−10.000đ`) && !!conTen('ThuTien')?.props.coSo);
      const truoc = await soDon();
      conTen('ThuTien')?.props.onThu({ cach: 'tien_mat', khachDua: 50000 });
      const coDon = await m.doi(() => !!conTen('ManKetThuc'), 6000);
      const don = await mot('SELECT * FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [c.sdt]);
      const gv = await grant(vt);
      k('Q14c thu tiền từ màn thật (phiên thu) → đơn 40.000 ghi voucher đã chọn (grant used, đúng đơn); voucher bị từ chối / bỏ chọn còn nguyên',
        coDon && (await soDon()) === truoc + 1 && Math.round(don?.total) === 40000 && gv?.status === 'used' && Number(gv.used_order_id) === Number(don?.id)
        && (await grant(vp))?.status === 'available' && (await grant(vs))?.status === 'available', `${coDon} · ${JSON.stringify(don && { total: don.total })} · ${m.chu(m.cay()).slice(0, 200)}`);
      await datCaiDat('voucher_toi_da', 3);
    });
    // Tờ bill quầy (CÙNG hàm dựng hoá đơn App): đơn mã chung 2.000 + voucher 10.000 + voucher ship 10.000 trên phí giao 25.000 (số tính tay ở I2).
    const a = await khach();
    const v1 = await phat(a.sdt, 'tien', 10000), v2 = await phat(a.sdt, 'ship_tien', 10000);
    const mc = await maChung('fixed', 2000, { luot: 5 });
    const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v1, v2], discount_code: mc, giao: await baoPhi(25000) }, 53000);
    const hd = r.order ? await goi('GET', `/pos/hoa-don/${r.order.id}`) : {};
    const to = HD.dungHoaDon && hd.hoa_don ? HD.dungHoaDon(hd.hoa_don, {}, { lien: 'khach' }) : { tien: [] };
    const dt = to.tien.map((x) => `${x.khoa}|${x.ten}|${x.tien}`);
    const iMa = dt.findIndex((x) => x.startsWith('giam_ma|')), iV = dt.indexOf(`voucher|Voucher ${v1}|−10.000đ`);
    k('Q14d bill quầy: "Giảm mã" 2.000 rồi NGAY DƯỚI "Voucher <MÃ> −10.000"; "Phí giao" gốc 25.000 + "Giảm phí giao −10.000"; tổng 53.000',
      r.status === 200 && iMa >= 0 && dt[iMa].endsWith('|−2.000đ') && iV === iMa + 1 && dt.includes('phi_giao|Phí giao Ahamove|+25.000đ')
      && dt.includes('giam_ship|Giảm phí giao|−10.000đ') && dt.indexOf('giam_ship|Giảm phí giao|−10.000đ') === dt.indexOf('phi_giao|Phí giao Ahamove|+25.000đ') + 1
      && dt[dt.length - 1].endsWith('|53.000đ'), `${moTa(r)} ${JSON.stringify(dt)}`);
    const k0 = await khach();
    const r0 = await ban({ customer_phone: k0.sdt, items: [mon(0)], discount_code: mc, giao: await baoPhi(25000) }, 73000);
    const hd0 = r0.order ? await goi('GET', `/pos/hoa-don/${r0.order.id}`) : {};
    const dt0 = HD.dungHoaDon && hd0.hoa_don ? HD.dungHoaDon(hd0.hoa_don, {}, { lien: 'khach' }).tien.map((x) => x.khoa) : [];
    k('Q14d K5: đơn KHÔNG voucher → bố cục tờ y cũ (không dòng voucher / giảm phí giao)', r0.status === 200 && JSON.stringify(dt0) === '["gia_goc","giam_ma","phi_giao","tong"]',
      JSON.stringify(dt0));
    // Hoá đơn App (dongHoaDon.js — CÙNG hàm): đơn App dùng voucher có dòng loai "voucher".
    await datCaiDat('gio_hd_lich', ''); await datCaiDat('gio_hd_ngung_truoc_phut', 0);
    const b = await khach(200000);
    const vb = await phat(b.sdt, 'tien', 7000);
    const gioA = { mon: [{ ma: `${sp[0].sx_product_type}_${sp[0].sx_product_id}`, so_luong: 1 }], cach_nhan: 'tai_quan', vouchers: [vb] };
    const dA = await goiTk(b.tk, 'POST', '/kh/don', { ...gioA, khoa_gui: 'khoa-q14-' + ngauNhien(), cach_tra: 'vi', pin: '1357', tong_da_xem: 43000 });
    const xem = dA.ma_don ? await goiTk(b.tk, 'GET', `/kh/don/${dA.ma_don}`) : {};
    const hdA = xem.don?.hoa_don || [];
    k('Q14e hoá đơn App (/kh/don/:ma hoa_don[]) có dòng loai "voucher" trai "Voucher <MÃ>" phai "−7.000đ" (cùng hàm tờ quầy)', dA.status === 200
      && hdA.some((x) => x.loai === 'voucher' && x.trai === `Voucher ${vb}` && x.phai === '−7.000đ'), `${moTa(dA)} ${JSON.stringify(hdA.filter((x) => x.loai !== 'mon')).slice(0, 300)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q16] Phiên chờ chuyển khoản GIỮ voucher: đơn / phiên khác không dùng được; huỷ / hết hạn → nhả; voucher hết hạn lúc đang giữ vẫn chốt được (chủ quán 13.11)');
  {
    const phienCk = (sdt, vs, cach = 'ck_tay') => goi('POST', '/pos/thanh-toan/phien', { don: { customer_phone: sdt, customer_name: 'K', items: [mon(0)], vouchers: vs }, cach });
    const tay = (id) => goi('POST', `/pos/thanh-toan/phien/${id}/xac-nhan-tay`, { ly_do: 'Khách đã chuyển khoản — thử Q16' });
    const trongVi = async (kh, ma) => ({ quay: ((await goi('GET', `/pos/loyalty/vouchers/${kh.sdt}`)).data || []).some((v) => v.code === ma),
      app: ((await goiTk(kh.tk, 'GET', '/kh/voucher')).data || []).some((v) => v.code === ma) });
    await chay('Q16a', async () => {
      const a = await khach(), v = await phat(a.sdt, 'tien', 10000);
      const p = await phienCk(a.sdt, [v]);
      const tr = await soDon();
      const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v] }, 40000);
      const rOMa = await ban({ customer_phone: a.sdt, items: [mon(0)], discount_code: v }, 40000);
      const p2 = await phienCk(a.sdt, [v], 'tien_mat');
      const t = await tinhThu({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v] });
      const vi = await trongVi(a, v);
      k('Q16a phiên ck_tay đang chờ giữ voucher: đơn quầy (danh sách + ô mã cũ) và phiên khác → 400 VOUCHER_DANG_GIU, không đơn; tinh-thu báo mềm;'
        + ' ví quầy / App không hiện', p.status === 200 && [r, rOMa, p2].every((x) => x.status === 400 && x.code === 'VOUCHER_DANG_GIU') && (await soDon()) === tr
        && (t.voucher_loi || []).some((x) => x.code === 'VOUCHER_DANG_GIU') && !vi.quay && !vi.app && (await grant(v))?.status === 'available',
      `${moTa(p)} / ${moTa(r)} / ${moTa(rOMa)} / ${moTa(p2)} · ${JSON.stringify(t.voucher_loi)} · ${JSON.stringify(vi)}`);
      const c = p.phien ? await tay(p.phien.id) : {};
      k('Q16a CHÍNH phiên giữ chốt (xác nhận tay) → đơn 40.000, voucher used đúng đơn', c.status === 200 && (await grant(v))?.status === 'used'
        && Number((await grant(v))?.used_order_id) === Number(c.order?.id), moTa(c));
    });
    await chay('Q16b', async () => {
      const a = await khach(), v = await phat(a.sdt, 'tien', 10000);
      const p = await phienCk(a.sdt, [v]);
      if (p.phien) await goi('POST', `/pos/thanh-toan/phien/${p.phien.id}/huy`, {});
      const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v] }, 40000);
      const b = await khach(), v2 = await phat(b.sdt, 'tien', 10000);
      const p2 = await phienCk(b.sdt, [v2]);
      if (p2.phien) await db.run("UPDATE pos_phien_thanh_toan SET het_han = '2026-01-01T00:00:00' WHERE id = ?", [p2.phien.id]);
      const vi2 = await trongVi(b, v2);
      const r2 = await ban({ customer_phone: b.sdt, items: [mon(0)], vouchers: [v2] }, 40000);
      k('Q16b phiên huỷ → nhả (đơn khác dùng được); phiên hết hạn → nhả (ví hiện lại, đơn dùng được)', p.status === 200 && r.status === 200 && p2.status === 200
        && vi2.quay && vi2.app && r2.status === 200 && (await grant(v2))?.status === 'used', `${moTa(r)} / ${moTa(r2)} · ${JSON.stringify(vi2)}`);
    });
    await chay('Q16c', async () => {
      const a = await khach(), v = await phat(a.sdt, 'tien', 10000);
      const p = await phienCk(a.sdt, [v]);
      // Tình huống thật: phiên tạo HÔM QUA 23:58 (voucher còn hạn tới hết hôm qua), tiền về hôm nay → giữ thì vẫn dùng được.
      const homQua = addDaysToDateString(getToday(), -1);
      if (p.phien) await db.run('UPDATE pos_phien_thanh_toan SET tao_luc = ? WHERE id = ?', [homQua + 'T23:58:00', p.phien.id]);
      await db.run('UPDATE pos_discount_codes SET valid_from = ?, valid_to = ? WHERE UPPER(code) = UPPER(?)', [addDaysToDateString(getToday(), -5), homQua, v]);   // phát 5 ngày trước
      await db.run('UPDATE pos_voucher_grants SET expires_at = ? WHERE UPPER(code) = UPPER(?)', [homQua, v]);
      const c = p.phien ? await tay(p.phien.id) : {};
      k('Q16c voucher HẾT HẠN trong lúc phiên đang giữ → tiền về (xác nhận tay) vẫn chốt: đơn 40.000, voucher used', p.status === 200 && c.status === 200
        && Math.round((await mot('SELECT total FROM pos_orders WHERE id = ?', [c.order?.id]))?.total) === 40000 && (await grant(v))?.status === 'used', moTa(c));
      const b = await khach(), v2 = await phat(b.sdt, 'tien', 10000);
      await db.run('UPDATE pos_discount_codes SET valid_to = ? WHERE UPPER(code) = UPPER(?)', [homQua, v2]);
      const r = await ban({ customer_phone: b.sdt, items: [mon(0)], vouchers: [v2] }, 40000);
      k('Q16c K5: voucher hết hạn KHÔNG giữ (đơn quầy thường) → vẫn 400 VOUCHER_HET_HAN', r.status === 400 && r.code === 'VOUCHER_HET_HAN', moTa(r));
    });
    await chay('Q16e', async () => {   // App cũ / quầy cũ gửi voucher ở ô mã (discount_code) — phiên cũng phải giữ
      const a = await khach(), v = await phat(a.sdt, 'tien', 10000);
      const p = await goi('POST', '/pos/thanh-toan/phien', { don: { customer_phone: a.sdt, customer_name: 'K', items: [mon(0)], discount_code: v }, cach: 'ck_tay' });
      const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v] }, 40000);
      if (p.phien) await goi('POST', `/pos/thanh-toan/phien/${p.phien.id}/huy`, {});
      k('Q16e phiên giữ voucher gửi ở Ô MÃ cũ → đơn khác dùng voucher đó (danh sách) → 400 VOUCHER_DANG_GIU', p.status === 200 && p.phien?.tong === 40000
        && r.status === 400 && r.code === 'VOUCHER_DANG_GIU', `${moTa(p)} ${p.phien?.tong} / ${moTa(r)}`);
    });
    await chay('Q16d', async () => {   // đua: phiên chen vào giữa lúc đơn quầy đã kiểm xong và lúc mở giao dịch
      const a = await khach(), v = await phat(a.sdt, 'tien', 10000);
      let p = null;
      co.mocTruocTx = async () => { p = await phienCk(a.sdt, [v]); imLang(); };
      const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v] }, 40000);
      co.mocTruocTx = null;
      const c = p?.phien ? await tay(p.phien.id) : {};
      k('Q16d đua — phiên chen trước giao dịch đơn quầy: đơn quầy 400 VOUCHER_DANG_GIU (phép trong giao dịch); phiên chốt được', p?.status === 200
        && r.status === 400 && r.code === 'VOUCHER_DANG_GIU' && c.status === 200 && (await grant(v))?.status === 'used', `${p && moTa(p)} / ${moTa(r)} / ${moTa(c)}`);
      const b = await khach(), v2 = await phat(b.sdt, 'tien', 10000);
      let d = null;
      co.mocTruocTx = async () => { d = await ban({ customer_phone: b.sdt, items: [mon(0)], vouchers: [v2] }, 40000); imLang(); };
      const p2 = await phienCk(b.sdt, [v2]);
      co.mocTruocTx = null;
      k('Q16d đua ngược — đơn quầy chen trước giao dịch tạo phiên: đơn 200, phiên 400 VOUCHER_DA_DUNG (không giữ voucher đã tiêu → không thu tiền oan)',
        d?.status === 200 && p2.status === 400 && p2.code === 'VOUCHER_DA_DUNG' && !(await mot("SELECT id FROM pos_phien_thanh_toan WHERE than LIKE ? AND trang_thai = 'cho'", [`%${v2}%`])),
      `${d && moTa(d)} / ${moTa(p2)}`);
    });
    await chay('Q16f', async () => {   // soát 14.11 lần 3: đua PHIÊN ↔ PHIÊN — phiên A chen vào lúc phiên B đã qua phép ngoài giao dịch, mở giao dịch tạo phiên
      const a = await khach(), b = await khach(), v = await phat(a.sdt, 'tien', 10000);   // voucher chia sẻ được — B cũng gửi được
      let pA = null;
      co.mocTruocTx = async () => { pA = await phienCk(a.sdt, [v]); imLang(); };
      const pB = await phienCk(b.sdt, [v]);
      co.mocTruocTx = null;
      const nCho = await so("SELECT COUNT(*) AS n FROM pos_phien_thanh_toan WHERE than LIKE ? AND trang_thai = 'cho'", [`%${v}%`]);
      k('Q16f đua hai PHIÊN chuyển khoản cùng voucher: phiên chen trước 200, phiên kia 400 VOUCHER_DANG_GIU (phép TRONG giao dịch tạo phiên); đúng 1 phiên chờ',
        pA?.status === 200 && pB.status === 400 && pB.code === 'VOUCHER_DANG_GIU' && nCho === 1, `${pA && moTa(pA)} / ${moTa(pB)} · phiên chờ ${nCho}`);
    });
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q17] MỘT hàm "voucher còn dùng được" cho ví (quầy + App) và lúc bán — dữ liệu lệch không còn cảnh chip hiện mà máy chủ từ chối (chủ quán 13.11)');
  await chay('Q17', async () => {
    const a = await khach();
    const vi = async (all) => ((await goi('GET', `/pos/loyalty/vouchers/${a.sdt}${all ? '?all=1' : ''}`)).data || []);
    const viApp = async () => ((await goiTk(a.tk, 'GET', '/kh/voucher')).data || []);
    const ca = [];
    const lech = async (ten, sua, ma) => {
      const v = await phat(a.sdt, 'tien', 10000);
      await sua(v);
      const coQuay = (await vi()).some((x) => x.code === v), coApp = (await viApp()).some((x) => x.code === v);
      const r = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [v] }, 40000);
      ca.push({ ten, coQuay, coApp, ban: r.status, code: r.code, dung: !coQuay && !coApp && r.status === 400 && r.code === ma });
    };
    const mai = addDaysToDateString(getToday(), 1), homQua = addDaysToDateString(getToday(), -1);
    await lech('grant used, lượt 0', (v) => db.run("UPDATE pos_voucher_grants SET status = 'used' WHERE code = ?", [v]), 'VOUCHER_DA_DUNG');
    await lech('mã hết hạn, ví còn hạn', (v) => db.run('UPDATE pos_discount_codes SET valid_to = ? WHERE code = ?', [homQua, v]), 'VOUCHER_HET_HAN');
    await lech('mã chưa tới ngày', (v) => db.run('UPDATE pos_discount_codes SET valid_from = ? WHERE code = ?', [mai, v]), 'VOUCHER_HET_HAN');
    await lech('hết lượt dùng', (v) => db.run('UPDATE pos_discount_codes SET used_count = 1, usage_limit = 1 WHERE code = ?', [v]), 'VOUCHER_DA_DUNG');
    k('Q17a dữ liệu lệch (grant used / mã hết hạn / chưa tới ngày / hết lượt) → ví quầy + App KHÔNG hiện và lúc bán từ chối đúng mã — cùng một phép',
      ca.every((x) => x.dung), JSON.stringify(ca));
    const vt = await phat(a.sdt, 'tien', 10000);
    const coVt = (await vi()).some((x) => x.code === vt) && (await viApp()).some((x) => x.code === vt);
    const tat = await vi(true);
    k('Q17b K5: voucher bình thường → ví quầy + App hiện; ?all=1 vẫn trả mọi voucher kèm status suy từ CÙNG phép (used / expired)', coVt
      && tat.filter((x) => x.status === 'used').length >= 2 && tat.filter((x) => x.status === 'expired').length >= 2
      && tat.find((x) => x.code === vt)?.status === 'available', JSON.stringify(tat.map((x) => [x.code, x.status])));
    const rv = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vt] }, 40000);
    k('Q17b K5: voucher bình thường bán được (40.000)', rv.status === 200 && (await tongDon(rv)) === 40000, moTa(rv));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q19] Đối soát ngày: dòng "Tiền voucher đã giảm" + "Giảm phí giao" khớp đơn (số tính tay; chủ quán 13.11)');
  await chay('Q19', async () => {
    const NGAY = '2026-03-03';   // ngày riêng của mục này — không đơn nào khác của bài
    const a = await khach();
    const vt = await phat(a.sdt, 'tien', 10000), vp = await phat(a.sdt, 'phan_tram', 10), vt5 = await phat(a.sdt, 'tien', 5000), vs = await phat(a.sdt, 'ship_tien', 8000);
    const vh = await phat(a.sdt, 'tien', 10000);
    const mc = await maChung('fixed', 2000, { luot: 5 });
    // Đơn A: 50.000 − mã chung 2.000 = 48.000 − voucher 10.000 = 38.000 − 10 % (3.800) = 34.200 → voucher A = 13.800 (mã chung KHÔNG tính là voucher).
    const dA = await ban({ customer_phone: a.sdt, items: [mon(0)], discount_code: mc, vouchers: [vt, vp] }, 34200);
    // Đơn B (giao): 50.000 − voucher 5.000 + phí giao 25.000 − giảm phí giao 8.000 = 62.000 → voucher B = 5.000, giảm phí giao 8.000.
    const dB = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vt5, vs], giao: await baoPhi(25000) }, 62000);
    // Đơn C: voucher 10.000 rồi HUỶ → voucher trả về, không tính.
    const dC = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [vh] }, 40000);
    if (dC.order) await goi('PUT', `/pos/orders/${dC.order.id}/cancel`, { reason: 'thử Q19' });
    for (const d of [dA, dB, dC]) if (d.order) await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [NGAY + 'T10:00:00', d.order.id]);
    const ds = await goi('GET', `/pos/reports/doi-soat?kieu=ngay&ngay=${NGAY}`);
    const v = ds.tien?.voucher || {};
    k('Q19 máy chủ: Đối soát ngày → tiền voucher đã giảm 18.800 (13.800 + 5.000; đơn huỷ không tính, mã chung không tính) · giảm phí giao 8.000',
      [dA, dB, dC].every((d) => d.status === 200) && v.da_giam === 18800 && v.giam_phi_giao === 8000, `${[dA, dB, dC].map(moTa).join(' / ')} · ${JSON.stringify(v)}`);
    const DS = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['components', 'DoiSoat.jsx'], theCua.chu);
    const m = man.dung(DS, {}, ['DoiSoat']);
    await m.doi(() => m.chu(m.cay()).includes('Kỳ:'), 8000);   // lần chạy đầu (hôm nay) xong rồi mới đổi ngày — không bị nó đè
    m.tim((n) => n.type === 'input' && n.props.type === 'date')[0]?.props.onChange(man.ev({ target: { value: NGAY } }));
    await m.yen(10);
    m.tim((n) => n.type === 'button' && m.chu(n) === 'Đối soát')[0]?.props.onClick();
    await m.doi(() => m.chu(m.cay()).includes(`Kỳ: ${NGAY}`) && m.chu(m.cay()).includes('Tiền voucher đã giảm'), 8000);
    const chu = m.chu(m.cay());
    k('Q19 màn Đối soát (thật): ngày đó hiện "Tiền voucher đã giảm: 18.800đ" và "Giảm phí giao: 8.000đ"', chu.includes('Tiền voucher đã giảm: 18.800đ')
      && chu.includes('Giảm phí giao: 8.000đ'), chu.slice(0, 300));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q24] Hai voucher theo món cùng món: voucher sau chỉ giảm phần CÒN LẠI của chính các món đó (chủ quán 14.11)');
  await chay('Q24', async () => {
    await datCaiDat('voucher_toi_da', 3);
    const a = await khach();
    const theoX = (gia) => phat(a.sdt, 'tien', gia, { ap_dung: 'mon', ids: JSON.stringify([sp[2].id]) });
    // Số tính tay: món X = M2 20.000 × 2 = 40.000; món khác = M0 50.000 × 2 = 100.000; tiền món 140.000.
    const gio = [mon(2, 2), mon(0, 2)];
    const v1 = await theoX(50000), v2 = await theoX(50000);
    const tr = await soDon();
    const r = await ban({ customer_phone: a.sdt, items: gio, vouchers: [v1, v2] }, 100000);
    await la400('Q24a hai voucher "Giảm 50.000đ cho món X" (X 40.000) → 400 VOUCHER_HET_MON, không đơn, không tiêu voucher', r, 'VOUCHER_HET_MON', tr, v1);
    k('Q24a lời báo đúng câu chủ quán "Voucher <MÃ> không còn món để giảm" (mã = voucher thứ hai)', r.error === `Voucher ${v2} không còn món để giảm` && r.ma === v2, r.error);
    const g = await grant(v1);
    k('Q24a voucher thứ nhất vẫn còn (available)', g?.status === 'available', JSON.stringify(g));
    const c = await tinhThu({ customer_phone: a.sdt, items: gio, vouchers: [v1, v2] });
    k('Q24c tinh-thu → MỀM: tổng 100.000 (chỉ voucher đầu 40.000), voucher_loi có voucher thứ hai VOUCHER_HET_MON', c.status === 200 && c.total === 100000
      && c.voucher_loi?.length === 1 && c.voucher_loi[0].ma === v2 && c.voucher_loi[0].code === 'VOUCHER_HET_MON', JSON.stringify(c).slice(0, 300));
    const b = await ban({ customer_phone: a.sdt, items: gio, vouchers: [v1] }, 100000);
    const d = b.order ? await donDb(b.order.id) : null;
    k('Q24b bỏ voucher thứ hai → 200, giảm đúng 40.000 (= món X), tổng 100.000', b.status === 200 && Number(d?.total) === 100000
      && Number((await grant(v1)).so_tien_giam) === 40000, `${moTa(b)} · ${d?.total}`);
    // 30.000 + 30.000 trên X 40.000 → voucher sau giảm 10.000 (phần còn lại), tổng giảm 40.000.
    const w1 = await theoX(30000), w2 = await theoX(30000);
    const e = await ban({ customer_phone: a.sdt, items: gio, vouchers: [w1, w2] }, 100000);
    k('Q24d hai voucher theo món 30.000 + 30.000 trên X 40.000 → 200 (không chặn oan): 30.000 + 10.000, tổng 100.000', e.status === 200
      && (await tongDon(e)) === 100000 && Number((await grant(w1)).so_tien_giam) === 30000 && Number((await grant(w2)).so_tien_giam) === 10000, moTa(e));
    // Voucher cả đơn giữ y như cũ: cả đơn 50.000 + theo món 50.000 → 50.000 + 40.000, tổng 50.000.
    const t = await phat(a.sdt, 'tien', 50000), x = await theoX(50000);
    const f = await ban({ customer_phone: a.sdt, items: gio, vouchers: [t, x] }, 50000);
    k('Q24e voucher cả đơn 50.000 + theo món X 50.000 → 200, 50.000 + 40.000, tổng 50.000 (voucher cả đơn không đổi)', f.status === 200
      && (await tongDon(f)) === 50000 && Number((await grant(x)).so_tien_giam) === 40000, moTa(f));
  });

  // ═════════════════════════════════════════════════════════════════════════
  // VOUCHER-3 (chủ quán 10.12): (1) MỘT nguồn số voucher / đơn · (3) phiên CK xét lượt của mã · (5) voucher theo món không phụ thuộc thứ tự giỏ ·
  // (6) voucher giảm 0đ không bao giờ bị tiêu · voucher không dùng được: MỜ, không cho chọn, lý do ngay dưới (quầy + App + màn khách).
  muc('[V3] VOUCHER-3 — một nguồn N · phiên CK xét lượt · thứ tự giỏ · 0đ · voucher mờ + lý do (chủ quán 10.12)');
  const TD = vc.VOUCHER_TOI_DA;
  const doiToiDa = (k2, v) => { if (TD) TD[k2] = v; };
  const phienV3 = (sdt, items, vs, cach = 'ck_tay', them = {}) => goi('POST', '/pos/thanh-toan/phien', { don: { customer_phone: sdt, customer_name: 'K', items, vouchers: vs, ...them }, cach });
  const choCua = (ma) => so("SELECT COUNT(*) AS n FROM pos_phien_thanh_toan WHERE than LIKE ? AND trang_thai = 'cho'", [`%${ma}%`]);
  const xetCua = (r, ma) => (r.vouchers_xet || []).find((x) => x.ma === ma);
  await chay('V3-1', async () => {
    k('V3-1 voucherCode.VOUCHER_TOI_DA = { mac_dinh: 3, tran: 10 } — MỘT nguồn', TD?.mac_dinh === 3 && TD?.tran === 10, JSON.stringify(TD));
    const a = await khach();
    const ds = [await phat(a.sdt, 'tien', 1000), await phat(a.sdt, 'tien', 1000), await phat(a.sdt, 'tien', 1000)];
    doiToiDa('tran', 2);
    const q = await tinhThu({ customer_phone: a.sdt, items: [mon(0)], vouchers: ds });
    const ap = await baoGiaApp(a, gioApp([[0, 1]], { vouchers: ds }));
    const cd = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '3' } });
    const cd2 = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '2' } });
    doiToiDa('tran', 10);
    k('V3-1a đổi trần trong tiến trình (tran = 2) → quầy 3 mã 400 VOUCHER_SAI_DANG · App 3 mã 400 YEU_CAU_KHONG_HOP_LE · Cài đặt N=3 → 400, N=2 → 200',
      !!TD && q.status === 400 && q.code === 'VOUCHER_SAI_DANG' && ap.status === 400 && ap.code === 'YEU_CAU_KHONG_HOP_LE' && cd.status === 400 && cd2.status === 200,
      `${moTa(q)} / ${moTa(ap)} / ${moTa(cd)} / ${moTa(cd2)}`);
    await db.run("DELETE FROM pos_settings WHERE key = 'voucher_toi_da'");
    doiToiDa('mac_dinh', 2);
    const g = await goi('GET', '/pos/settings');
    const q2 = await tinhThu({ customer_phone: a.sdt, items: [mon(0)], vouchers: ds });
    doiToiDa('mac_dinh', 3);
    k('V3-1b thiếu dòng Cài đặt → N = mac_dinh (đổi trong tiến trình = 2): GET /settings voucher_toi_da 2 + voucher_toi_da_tran 10; tinh-thu 3 mã → mã thứ ba VUOT_SO_VOUCHER "tối đa 2"',
      String(g.data?.voucher_toi_da) === '2' && Number(g.data?.voucher_toi_da_tran) === 10 && q2.status === 200 && q2.voucher_loi?.length === 1
      && q2.voucher_loi[0].code === 'VUOT_SO_VOUCHER' && /tối đa 2 voucher/.test(q2.voucher_loi[0].error), `${JSON.stringify(g.data && { n: g.data.voucher_toi_da, t: g.data.voucher_toi_da_tran })} · ${JSON.stringify(q2.voucher_loi)}`);
    await datCaiDat('voucher_toi_da', 10);
    const muoi = [];
    for (let i = 0; i < 10; i++) muoi.push(await phat(a.sdt, 'tien', 1000));
    const q3 = await tinhThu({ customer_phone: a.sdt, items: [mon(0)], vouchers: muoi });
    const l1 = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '1' } }), l10 = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '10' } });
    const l0 = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '0' } }), l11 = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '11' } });
    k('V3-1d K5: N = 10 gửi 10 mã → 200, giảm 10.000 (không chặn dạng); Cài đặt N = 1 và 10 lưu được, 0 và 11 → 400', q3.status === 200 && q3.total === 40000
      && !(q3.voucher_loi || []).length && l1.status === 200 && l10.status === 200 && l0.status === 400 && l11.status === 400,
      `${moTa(q3)} ${q3.total} · ${[l1, l10, l0, l11].map((x) => x.status).join('/')}`);
    await datCaiDat('voucher_toi_da', 3);
    doiToiDa('tran', 7);
    const MV = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'CaiDat', 'MauVoucher.jsx'], theCua.chu);
    const m = man.dung(MV, {}, ['MauVoucher']);
    const o = () => m.tim((n) => n.type === 'input' && n.props.id === 'voucher-toi-da')[0];
    await m.doi(() => String(o()?.props.value) === '3');
    doiToiDa('tran', 10);
    k('V3-1c màn Mẫu voucher (thật): ô "Tối đa N" lấy trần từ máy chủ (trần đổi = 7 → max 7), giá trị 3 từ Cài đặt', Number(o()?.props.max) === 7
      && String(o()?.props.value) === '3', JSON.stringify(o()?.props && { max: o().props.max, value: o().props.value }));
  });
  await chay('V3-3', async () => {
    const a = await khach();
    const v = await phat(a.sdt, 'tien', 10000);
    co.mocTruocTx = async () => { await db.run('UPDATE pos_discount_codes SET used_count = 1 WHERE code = ?', [v]); };
    const p = await phienV3(a.sdt, [mon(0)], [v]);
    co.mocTruocTx = null;
    k('V3-3a mã vừa hết lượt giữa lúc tính và giao dịch tạo phiên (ví còn available) → 400 VOUCHER_DA_DUNG, 0 phiên chờ giữ voucher', p.status === 400
      && p.code === 'VOUCHER_DA_DUNG' && (await choCua(v)) === 0, `${moTa(p)} · chờ ${await choCua(v)}`);
    const v2 = await phat(a.sdt, 'tien', 10000);
    await db.run('UPDATE pos_discount_codes SET used_count = 1 WHERE code = ?', [v2]);
    const p2 = await phienV3(a.sdt, [mon(0)], [v2]);
    k('V3-3b dữ liệu lệch có sẵn (ví available, mã hết lượt) → tạo phiên 400 VOUCHER_DA_DUNG', p2.status === 400 && p2.code === 'VOUCHER_DA_DUNG', moTa(p2));
    const v3 = await phat(a.sdt, 'tien', 10000);
    await db.run('UPDATE pos_discount_codes SET usage_limit = 5, used_count = 3 WHERE code = ?', [v3]);
    const p3 = await phienV3(a.sdt, [mon(0)], [v3]);
    k('V3-3c K5: mã nhiều lượt còn lượt (5 / 3) → phiên 200, tổng 40.000', p3.status === 200 && p3.phien?.tong === 40000, moTa(p3));
    if (p3.phien) await goi('POST', `/pos/thanh-toan/phien/${p3.phien.id}/huy`, {});
    await db.run('UPDATE pos_discount_codes SET used_count = 0 WHERE code IN (?, ?)', [v, v2]);
    await db.run('UPDATE pos_discount_codes SET usage_limit = 1, used_count = 0 WHERE code = ?', [v3]);
  });
  await chay('V3-5', async () => {
    const f = typeof tinhUuDai === 'function' ? tinhUuDai : () => ({ giam_voucher: [] });
    const D = (gia) => ({ unit_price: gia, quantity: 1, ti_le_hang: 0 });
    // Giỏ: M1 33.333 và M0 50.000. A "40.000đ cho {M0, M1}", B "30.000đ cho {M1}" (hoặc 15 % cho {M1}). Số tính tay: A trừ M0 trước → M1 còn nguyên.
    const thu = (vB, thuTuGui) => [['M1 trước', [D(33333), D(50000)], 0, 1], ['M0 trước', [D(50000), D(33333)], 1, 0]].map(([ten, dong, iM1, iM0]) => {
      const A = { loai: 'fixed', gia_tri: 40000, tran: 0, ship: false, dong: [0, 1] }, B = { ...vB, ship: false, dong: [iM1] };
      return [ten, f({ dong, ma: null, dungChung: true, vouchers: thuTuGui === 'B_truoc' ? [B, A] : [A, B] }).giam_voucher];
    });
    const s1 = thu({ loai: 'fixed', gia_tri: 30000, tran: 0 });
    k('V3-5a hai voucher tiền chồng một phần (A {M0,M1} 40.000, B {M1} 30.000) → MỌI thứ tự giỏ: A 40.000 + B 30.000 (tính tay)',
      s1.every(([, g]) => JSON.stringify(g) === '[40000,30000]'), JSON.stringify(s1));
    const s2 = thu({ loai: 'percent', gia_tri: 15, tran: 0 });
    k('V3-5a bộ số lẻ: B = 15 % cho M1 → 33.333 × 15 % = 4.999,95 → 5.000 ở MỌI thứ tự giỏ', s2.every(([, g]) => JSON.stringify(g) === '[40000,5000]'), JSON.stringify(s2));
    const s3 = thu({ loai: 'percent', gia_tri: 15, tran: 0 }, 'B_truoc');
    k('V3-5c gửi B % TRƯỚC A tiền (A vẫn tính trước — tiền rồi mới %) → mọi thứ tự giỏ: B 5.000, A 40.000', s3.every(([, g]) => JSON.stringify(g) === '[5000,40000]'), JSON.stringify(s3));
    // Q24 giữ: voucher CẢ ĐƠN chỉ trừ phần chung của đơn, không trừ vào phần riêng của món (đột biến "cả đơn trừ theo dòng" chỉ lộ khi HAI món đều có voucher theo món).
    const W = { loai: 'fixed', gia_tri: 50000, tran: 0, ship: false, dong: null };
    const s4 = f({ dong: [D(40000), D(40000)], ma: null, dungChung: true, vouchers: [W, { loai: 'fixed', gia_tri: 40000, tran: 0, ship: false, dong: [0] },
      { loai: 'fixed', gia_tri: 40000, tran: 0, ship: false, dong: [1] }] }).giam_voucher;
    k('V3-5e cả đơn 50.000 + theo món X 40.000 + theo món Y 40.000 trên X 40.000 + Y 40.000 → 50.000 + 30.000 + 0 (tính tay: cả đơn không trừ phần riêng của món)',
      JSON.stringify(s4) === '[50000,30000,0]', JSON.stringify(s4));
    // Nhánh HOÀ của thứ tự trừ: M0 và M1 cùng có MỘT voucher theo món đứng sau (B cho M0, C cho M1) → xếp theo danh sách voucher phủ, không theo vị trí trong giỏ.
    const hoa = [['M0 trước', [D(50000), D(33333)], 0, 1], ['M1 trước', [D(33333), D(50000)], 1, 0]].map(([ten, dong, i0, i1]) => [ten, f({ dong, ma: null, dungChung: true,
      vouchers: [{ loai: 'fixed', gia_tri: 40000, tran: 0, ship: false, dong: [0, 1] }, { loai: 'fixed', gia_tri: 30000, tran: 0, ship: false, dong: [i0] },
        { loai: 'fixed', gia_tri: 30000, tran: 0, ship: false, dong: [i1] }] }).giam_voucher]);
    k('V3-5f hoà (M0 có B đứng sau, M1 có C đứng sau) → MỌI thứ tự giỏ: A trừ M0 trước (B đứng trước C) → A 40.000 + B 10.000 + C 30.000 (tính tay)',
      hoa.every(([, g]) => JSON.stringify(g) === '[40000,10000,30000]'), JSON.stringify(hoa));
    await datCaiDat('voucher_toi_da', 3);
    const a = await khach();
    const kq = [];
    for (const items of [[mon(1), mon(0)], [mon(0), mon(1)]]) {
      const A = await phat(a.sdt, 'tien', 40000, { ap_dung: 'mon', ids: JSON.stringify([sp[0].id, sp[1].id]) });
      const B = await phat(a.sdt, 'tien', 30000, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) });
      const r = await ban({ customer_phone: a.sdt, items, vouchers: [A, B] }, 13333);
      const bg = await baoGiaApp(a, gioApp(items === undefined ? [] : items.map((it) => [sp.findIndex((x) => x.id === it.product_id), 1]), { vouchers: [
        await phat(a.sdt, 'tien', 40000, { ap_dung: 'mon', ids: JSON.stringify([sp[0].id, sp[1].id]) }),
        await phat(a.sdt, 'tien', 30000, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) })] }));
      kq.push({ quay: r.status === 200 ? await tongDon(r) : moTa(r), app: bg.status === 200 ? bg.tong : moTa(bg) });
    }
    k('V3-5b quầy POST hai thứ tự giỏ → cùng 200, tổng 13.333 (83.333 − 70.000)', kq.every((x) => x.quay === 13333), JSON.stringify(kq));
    k('V3-5d App báo giá hai thứ tự giỏ → cùng tong 13.333 (cùng hàm với quầy)', kq.every((x) => x.app === 13333), JSON.stringify(kq));
  });
  await chay('V3-6', async () => {
    await datCaiDat('voucher_toi_da', 3);
    const a = await khach();
    const A = await phat(a.sdt, 'tien', 33300, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) });
    const B = await phat(a.sdt, 'phan_tram', 1, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) });
    let tr = await soDon();
    const r = await ban({ customer_phone: a.sdt, items: [mon(1)], vouchers: [A, B] }, 33);
    await la400('V3-6a % theo món làm tròn ra 0đ (33.333 − 33.300 = 33đ × 1 % = 0,33) → 400 VOUCHER_KHONG_GIAM, không đơn, A không tiêu', r, 'VOUCHER_KHONG_GIAM', tr, A);
    k('V3-6a lời đúng "Voucher <MÃ>: Không giảm được trên đơn này (0đ)" (không còn câu "không còn món")', r.error === `Voucher ${B}: Không giảm được trên đơn này (0đ)`
      && r.ma === B, r.error);
    const t = [await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000)];
    tr = await soDon();
    const r2 = await ban({ customer_phone: a.sdt, items: [mon(2)], vouchers: t }, 0);
    k('V3-6b ba voucher cả đơn 10.000 trên đơn 20.000 (10.000 + 10.000 + 0) → 400 VOUCHER_KHONG_GIAM ở voucher thứ ba; không đơn; cả ba còn nguyên',
      r2.status === 400 && r2.code === 'VOUCHER_KHONG_GIAM' && r2.ma === t[2] && (await soDon()) === tr
      && (await Promise.all(t.map(grant))).every((g) => g.status === 'available'), moTa(r2));
    const c = await tinhThu({ customer_phone: a.sdt, items: [mon(2)], vouchers: t });
    k('V3-6d tinh-thu cùng giỏ → MỀM 200: tổng 0, voucher_loi đúng voucher thứ ba VOUCHER_KHONG_GIAM, vouchers chỉ còn 2', c.status === 200 && c.total === 0
      && c.voucher_loi?.length === 1 && c.voucher_loi[0].ma === t[2] && c.voucher_loi[0].code === 'VOUCHER_KHONG_GIAM' && c.vouchers?.length === 2, JSON.stringify(c).slice(0, 300));
    const s = [await phat(a.sdt, 'ship_tien', 20000), await phat(a.sdt, 'ship_tien', 20000), await phat(a.sdt, 'ship_tien', 20000)];
    tr = await soDon();
    const r3 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: s, giao: await baoPhi(30000) }, 50000);
    k('V3-6c ba voucher ship 20.000 trên phí 30.000 (20.000 + 10.000 + 0) → 400 VOUCHER_KHONG_GIAM ở voucher thứ ba; cả ba còn nguyên',
      r3.status === 400 && r3.code === 'VOUCHER_KHONG_GIAM' && r3.ma === s[2] && (await soDon()) === tr
      && (await Promise.all(s.map(grant))).every((g) => g.status === 'available'), moTa(r3));
    const u = [await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000)];
    const r4 = await ban({ customer_phone: a.sdt, items: [mon(2), mon(2, 1, { note: 'b' })], vouchers: u }, 10000);
    k('V3-6f K5: ba voucher cả đơn trên đơn 40.000 (10.000 × 3, còn tiền) → 200, tổng 10.000, cả ba used', r4.status === 200 && (await tongDon(r4)) === 10000
      && (await Promise.all(u.map(grant))).every((g) => g.status === 'used'), moTa(r4));
    // V3-6h: món của voucher theo món CÒN tiền, chỉ phần chung của đơn đã giảm hết → câu "Không giảm được (0đ)", KHÔNG phải "không còn món" (tính tay: đơn 50.000 + 33.333;
    // W cả đơn 50.000 → còn 33.333; X 40.000 cho M1 → 33.333, đơn còn 0; Y 10.000 cho M0 — M0 vẫn còn nguyên 50.000 → Y 0đ).
    const W = await phat(a.sdt, 'tien', 50000), X = await phat(a.sdt, 'tien', 40000, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) });
    const Y = await phat(a.sdt, 'tien', 10000, { ap_dung: 'mon', ids: JSON.stringify([sp[0].id]) });
    const h = await tinhThu({ customer_phone: a.sdt, items: [mon(0), mon(1)], vouchers: [W, X, Y] });
    k('V3-6h món còn tiền, đơn đã giảm hết → voucher_loi đúng Y, VOUCHER_KHONG_GIAM "Không giảm được trên đơn này (0đ)" (không phải VOUCHER_HET_MON); tổng 0',
      h.status === 200 && h.total === 0 && h.voucher_loi?.length === 1 && h.voucher_loi[0].ma === Y && h.voucher_loi[0].code === 'VOUCHER_KHONG_GIAM'
      && h.voucher_loi[0].ly_do === 'Không giảm được trên đơn này (0đ)', JSON.stringify(h).slice(0, 300));
    // V3-6e: mã Ahamove "cho khách" trừ phí giao TRƯỚC → ở lần tính lại voucher ship thứ hai thành 0đ (tính tay: phí 25.000 − mã 8.000 = 17.000; S1 17.000, S2 0).
    for (const [kk, vv] of Object.entries({ giao_ma_bat: '1', giao_ma_nguong: '0', giao_ma_che_do: 'cho_khach' })) await datCaiDat(kk, vv);
    const maA = 'AHV3' + ngauNhien();
    await db.run("INSERT INTO pos_ma_ahamove (ma, kieu, kieu_giam, gia_tri, tran, luot_tong, han, tao_luc) VALUES (?, 'nhieu_luot', 'dong', 8000, NULL, 5, NULL, ?)", [maA, getNow()]);
    const idA = (await mot('SELECT id FROM pos_ma_ahamove WHERE ma = ?', [maA]))?.id;
    const bpAha = async () => { const bp = await baoPhi(25000); await db.run('UPDATE pos_giao_bao_phi SET ma_aha_id = ?, giam_aha = 8000 WHERE ma = ?', [idA, bp.ma_bao_phi]); return bp; };
    const sa = [await phat(a.sdt, 'ship_tien', 17000), await phat(a.sdt, 'ship_tien', 5000)];
    tr = await soDon();
    const r5 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: sa, giao: await bpAha() }, 50000);
    k('V3-6e mã Ahamove cho khách làm voucher ship thứ hai còn 0đ → 400 VOUCHER_KHONG_GIAM đúng voucher đó; không đơn; cả hai còn nguyên',
      r5.status === 400 && r5.code === 'VOUCHER_KHONG_GIAM' && r5.ma === sa[1] && (await soDon()) === tr
      && (await Promise.all(sa.map(grant))).every((g) => g.status === 'available'), moTa(r5));
    const r6 = await ban({ customer_phone: a.sdt, items: [mon(0)], vouchers: [sa[0]], giao: await bpAha() }, 50000);
    k('V3-6e K5: chỉ voucher ship 17.000 + mã Ahamove → 200, tổng 50.000 (phí 25.000 − 8.000 − 17.000 = 0), voucher used', r6.status === 200 && (await tongDon(r6)) === 50000
      && (await grant(sa[0])).status === 'used', moTa(r6));
    // Tính lại sau khi bỏ voucher 0đ dùng PHÍ ĐÃ TRỪ mã Ahamove (soát vòng 3). Tính tay: phí 25.000 − 8.000 = 17.000; S1 20.000 → kẹp 17.000; S2 0đ → bỏ (MỀM);
    // phí khách trả 0 → tổng 50.000 (tính lại bằng phí gốc 25.000 sẽ cho S1 20.000 → phí khách −3.000 → tổng 47.000).
    const sb = [await phat(a.sdt, 'ship_tien', 20000), await phat(a.sdt, 'ship_tien', 5000)];
    const c6 = await tinhThu({ customer_phone: a.sdt, items: [mon(0)], vouchers: sb, giao: await bpAha() });
    k('V3-6i tinh-thu mã Ahamove + S1 20.000 + S2 5.000 (phí 25.000) → MỀM: S2 0đ trong voucher_loi, tổng 50.000 (S1 kẹp 17.000 theo phí đã trừ mã)',
      c6.status === 200 && c6.total === 50000 && c6.voucher_loi?.length === 1 && c6.voucher_loi[0].ma === sb[1] && c6.voucher_loi[0].code === 'VOUCHER_KHONG_GIAM',
      JSON.stringify(c6).slice(0, 300));
    await datCaiDat('giao_ma_bat', '0');
    // Chốt phiên (khách có thể đã trả tiền): voucher thành 0đ lúc chốt → bỏ ra, đơn vẫn ghi, voucher còn nguyên.
    const b = await khach();
    const P = await phat(b.sdt, 'tien', 10000), Q = await phat(b.sdt, 'tien', 10000);
    const ph = await phienV3(b.sdt, [mon(2)], [P, Q], 'tien_mat', { membership_buy: { tier_id: hangId, so_thang: 1 } });
    await db.run('UPDATE pos_discount_codes SET discount_value = 20000 WHERE code = ?', [P]);   // P nay giảm 20.000 → Q còn 0đ, tổng vẫn 100.000
    const ch = ph.phien ? await goi('POST', `/pos/thanh-toan/phien/${ph.phien.id}/chot`, { cash_received: 100000 }) : {};
    const don = await mot('SELECT * FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [b.sdt]);
    k('V3-6g chốt phiên có voucher thành 0đ → 200, đơn 100.000 ghi, P used, Q còn available (lượt 0) — không tiêu voucher 0đ', ph.status === 200 && ph.phien?.tong === 100000
      && ch.status === 200 && Math.round(don?.total) === 100000 && (await grant(P)).status === 'used' && (await grant(Q)).status === 'available' && (await luot(Q)) === 0,
    `${moTa(ph)} ${ph.phien?.tong} / ${moTa(ch)} / ${don?.total}`);
  });
  await chay('V3-7', async () => {   // vòng soát 2: tạo phiên 0đ → 400 · biên 1đ (K5) · voucher ĐÃ chọn mà lỗi → dung_duoc false · lý do Flash
    await datCaiDat('voucher_toi_da', 3);
    const a = await khach();
    // Tổng > 0 (phiên TẠO ĐƯỢC nếu bỏ phép chặn — soát vòng 3): M1 33.333 − A 33.300 = 33đ; B 1 % × 33 = 0,33 → 0đ; tổng 33.
    const t = [await phat(a.sdt, 'tien', 33300, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) }), await phat(a.sdt, 'phan_tram', 1, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) })];
    const dem = () => so("SELECT COUNT(*) AS n FROM pos_phien_thanh_toan WHERE trang_thai = 'cho'");
    const cho = await dem();
    const p = await phienV3(a.sdt, [mon(1)], t);
    k('V3-7a tạo phiên (chưa thu tiền) A 33.300 + B 1 % trên M1 33.333 (B 0đ, tổng 33 > 0) → 400 VOUCHER_KHONG_GIAM kèm ly_do; không thêm phiên chờ; A, B còn nguyên',
      p.status === 400 && p.code === 'VOUCHER_KHONG_GIAM' && p.ly_do === 'Không giảm được trên đơn này (0đ)' && (await dem()) === cho
      && (await Promise.all(t.map(grant))).every((g) => g.status === 'available'), `${moTa(p)} · ly_do ${p.ly_do}`);
    // Vòng bỏ voucher 0đ bỏ HẾT (≥ 2 voucher 0đ): bốn voucher cả đơn 10.000 trên đơn 20.000 → hai voucher sau 0đ.
    await datCaiDat('voucher_toi_da', 5);
    const q = [await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000)];
    const c4 = await tinhThu({ customer_phone: a.sdt, items: [mon(2)], vouchers: q });
    k('V3-7f tinh-thu bốn voucher cả đơn 10.000 trên đơn 20.000 → MỀM: voucher_loi đúng HAI voucher sau (VOUCHER_KHONG_GIAM), vouchers còn 2, tổng 0',
      c4.status === 200 && c4.total === 0 && JSON.stringify((c4.voucher_loi || []).map((l) => [l.ma, l.code])) === JSON.stringify([[q[2], 'VOUCHER_KHONG_GIAM'], [q[3], 'VOUCHER_KHONG_GIAM']])
      && c4.vouchers?.length === 2, JSON.stringify(c4).slice(0, 300));
    await datCaiDat('voucher_toi_da', 3);
    // Ô mã cũ (đường cũ: voucher gõ vào discount_code) giảm 0đ → MỀM: đơn vẫn ghi, báo ma_loi, voucher ô mã KHÔNG bị tiêu (K5 — kế hoạch §8/§10).
    const o = [await phat(a.sdt, 'tien', 10000), await phat(a.sdt, 'tien', 10000)], om = await phat(a.sdt, 'phan_tram', 10);
    const ro = await ban({ customer_phone: a.sdt, items: [mon(2)], vouchers: o, discount_code: om }, 0);
    k('V3-7h ô mã cũ: voucher 10 % ở ô mã trên đơn 20.000 đã có hai voucher 10.000 (10 % tính sau → 0đ) → 200, tổng 0, hai voucher used, voucher ô mã còn available',
      ro.status === 200 && (await tongDon(ro)) === 0 && (await Promise.all(o.map(grant))).every((g) => g.status === 'used') && (await grant(om)).status === 'available',
      `${moTa(ro)} · ${(await grant(om))?.status}`);
    // Biên 1đ (tính tay): M1 33.333 − A 33.233 = 100đ; B 1 % cho M1 = 1đ đúng (không làm tròn).
    const A = await phat(a.sdt, 'tien', 33233, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) });
    const B = await phat(a.sdt, 'phan_tram', 1, { ap_dung: 'mon', ids: JSON.stringify([sp[1].id]) });
    const x = await tinhThu({ customer_phone: a.sdt, items: [mon(1)], vouchers: [A] });
    k('V3-7b K5 xét: đã chọn A, B (1 % trên 100đ còn lại = 1đ) chưa chọn → B KHÔNG mờ', xetCua(x, B)?.dung_duoc === true, JSON.stringify(xetCua(x, B)));
    const r = await ban({ customer_phone: a.sdt, items: [mon(1)], vouchers: [A, B] }, 99);
    k('V3-7c K5 biên 1đ: A + B → 200, tổng 99 (33.333 − 33.233 − 1), B used — voucher giảm 1đ vẫn qua và bị tiêu', r.status === 200 && (await tongDon(r)) === 99
      && (await grant(B)).status === 'used', moTa(r));
    // Voucher ĐÃ chọn mà không dùng được, ví không còn nó (đã dùng) → vẫn có trong vouchers_xet: dung_duoc false + CÙNG lý do voucher_loi (hợp đồng v45).
    const tt = await phat(a.sdt, 'tien', 5000);
    const y = await tinhThu({ customer_phone: a.sdt, items: [mon(0)], vouchers: [tt, B] });
    const lB = y.voucher_loi?.find((l) => l.ma === B);
    k('V3-7d voucher ĐÃ chọn mà lỗi (B đã dùng) → vouchers_xet dung_duoc false + đúng lý do của voucher_loi; voucher đã chọn dùng được → true',
      !!lB?.ly_do && xetCua(y, B)?.dung_duoc === false && xetCua(y, B)?.ly_do === lB.ly_do && xetCua(y, tt)?.dung_duoc === true,
      `${JSON.stringify(lB)} · ${JSON.stringify(y.vouchers_xet)}`);
    await gioFlash(async () => {
      const f = await khach();
      const vt = await phat(f.sdt, 'tien', 10000), vp = await phat(f.sdt, 'phan_tram', 10);
      const z = await tinhThu({ customer_phone: f.sdt, items: [mon(0)], vouchers: [vt] });
      k('V3-7e giờ flash: voucher % chưa chọn → mờ "Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %"; voucher tiền đã chọn dùng được',
        xetCua(z, vp)?.dung_duoc === false && xetCua(z, vp)?.ly_do === 'Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %'
        && xetCua(z, vt)?.dung_duoc === true, JSON.stringify(z.vouchers_xet));
    });
  });
  await chay('V3-X', async () => {
    await datCaiDat('voucher_toi_da', 5);
    const a = await khach();
    const tA = await phat(a.sdt, 'tien', 10000), pA = await phat(a.sdt, 'phan_tram', 10);
    const tB = await phat(a.sdt, 'tien', 5000), pB = await phat(a.sdt, 'phan_tram', 5), sh = await phat(a.sdt, 'ship_tien', 8000);
    const mn = await phat(a.sdt, 'tien', 5000, { min: 200000 });
    const nhCo = await phat(a.sdt, 'tien', 5000, { ap_dung: 'nhom', ids: JSON.stringify([92]) });
    const moC = await phat(a.sdt, 'tien', 5000, { ap_dung: 'mon', ids: JSON.stringify([sp[2].id]) });
    const monM0 = await phat(a.sdt, 'tien', 5000, { ap_dung: 'mon', ids: JSON.stringify([sp[0].id]) });
    const items = [mon(0, 2), mon(1)];   // 100.000 + 33.333 (M1 thuộc nhóm 92) — không có M2
    const r = await tinhThu({ customer_phone: a.sdt, items, vouchers: [tA, pA] });
    const ly = (ma) => { const x = xetCua(r, ma); return x ? (x.dung_duoc ? 'DUNG' : x.ly_do) : 'THIẾU'; };
    const mong = { [tA]: 'DUNG', [pA]: 'DUNG', [tB]: 'DUNG', [nhCo]: 'DUNG', [monM0]: 'DUNG', [pB]: 'Mỗi đơn chỉ dùng một voucher giảm %',
      [sh]: 'Voucher giao hàng chỉ dùng cho đơn giao', [mn]: 'Đơn chưa đủ tối thiểu 200.000đ (tính trên món thường)', [moC]: 'Đơn chưa có món được áp voucher này' };
    const lech = Object.entries(mong).filter(([ma, v]) => ly(ma) !== v).map(([ma]) => `${ma}: ${ly(ma)}`);
    k('V3-X1 tinh-thu trả vouchers_xet cho MỌI voucher ví (2 đã chọn + 7 chưa chọn) — lý do đúng câu từng điều kiện (% thứ hai · ship đơn tại quán · tối thiểu · món không có)',
      r.status === 200 && (r.vouchers_xet || []).length === 9 && !lech.length, `${moTa(r)} · ${lech.join(' | ') || JSON.stringify(r.vouchers_xet)}`);
    k('V3-X2 K5 "phải KHÔNG mờ": đã chọn (tiền, %), tiền cả đơn, nhóm có món, theo món có món → dung_duoc true', [tA, pA, tB, nhCo, monM0].every((ma) => ly(ma) === 'DUNG'),
      [tA, pA, tB, nhCo, monM0].map(ly).join(' | '));
    const rg = await tinhThu({ customer_phone: a.sdt, items, vouchers: [tA, pA], giao: await baoPhi(20000) });
    k('V3-X2 K5: đơn giao → voucher ship KHÔNG mờ', ly.call(null, sh) !== 'DUNG' && xetCua(rg, sh)?.dung_duoc === true, JSON.stringify(xetCua(rg, sh)));
    await datCaiDat('voucher_toi_da', 2);
    const rN = await tinhThu({ customer_phone: a.sdt, items, vouchers: [tA, pA] });
    k('V3-X1 đủ N (= 2) → mọi voucher chưa chọn mờ "Mỗi đơn dùng tối đa 2 voucher"; hai voucher đã chọn vẫn dùng được', [tB, nhCo, monM0, sh, mn].every((ma) => xetCua(rN, ma)?.dung_duoc === false
      && xetCua(rN, ma)?.ly_do === 'Mỗi đơn dùng tối đa 2 voucher') && xetCua(rN, tA)?.dung_duoc === true, JSON.stringify(rN.vouchers_xet));
    await datCaiDat('voucher_toi_da', 5);
    const b = await khach();
    const x1 = await phat(b.sdt, 'tien', 10000), x2 = await phat(b.sdt, 'tien', 10000), x3 = await phat(b.sdt, 'tien', 5000);
    const r0 = await tinhThu({ customer_phone: b.sdt, items: [mon(2)], vouchers: [x1, x2] });
    k('V3-X1 0đ: đơn 20.000 đã có 2 voucher 10.000 → voucher 5.000 chưa chọn mờ "Không giảm được trên đơn này (0đ)"', xetCua(r0, x3)?.dung_duoc === false
      && xetCua(r0, x3)?.ly_do === 'Không giảm được trên đơn này (0đ)' && xetCua(r0, x1)?.dung_duoc === true, JSON.stringify(r0.vouchers_xet));
    const bg = await baoGiaApp(a, gioApp([[0, 2], [1, 1]], { vouchers: [tA, pA] }));
    const gon = (ds) => JSON.stringify((ds || []).map((x) => [x.ma, x.dung_duoc, x.ly_do]).sort());
    k('V3-X3 App bao-gia trả vouchers_xet { ma, dung_duoc, ly_do } BẰNG quầy (cùng hàm)', bg.status === 200 && (bg.vouchers_xet || []).length === 9
      && gon(bg.vouchers_xet) === gon(r.vouchers_xet), `${moTa(bg)} · ${gon(bg.vouchers_xet).slice(0, 200)}`);
    // Màn khách (đường song song): chạm voucher mờ bị từ chối với đúng lý do; voucher dùng được chạm được.
    const mk = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
    const quay = 'qv3' + ngauNhien();
    await db.run('INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES (?, ?, ?, ?)', [quay, '123456', '2999-01-01T00:00:00', getNow()]);
    await mk.baoGio(quay, { customer_phone: a.sdt, customer_name: 'K', items, vouchers: [] }, 'chu');
    const l1 = await mk.latTuQuay(quay, sh);
    const l2 = await mk.latTuQuay(quay, tB);
    k('V3-X4 màn khách: lật voucher mờ (ship ở đơn tại quán) → từ chối VOUCHER_SHIP_CAN_GIAO + đúng lý do, không vào danh sách chọn; voucher dùng được lật được',
      l1.loi?.code === 'VOUCHER_SHIP_CAN_GIAO' && l1.loi?.error === 'Voucher giao hàng chỉ dùng cho đơn giao' && JSON.stringify(l2.chon) === JSON.stringify([tB]),
      `${JSON.stringify(l1)} / ${JSON.stringify(l2)}`);
    k('V3-X4 quầy hỏi chọn (GET /quay/voucher — hoiChon): ly_do có lý do của voucher mờ', mk.hoiChon(quay).ly_do?.[sh] === 'Voucher giao hàng chỉ dùng cho đơn giao',
      JSON.stringify(mk.hoiChon(quay).ly_do));
    // Cửa MÀN KHÁCH đọc (GET /man-khach/trang-thai → trangThai): thẻ voucher mờ có `loi` = lý do — màn khách vẽ t.loi ngay dưới thẻ (soát vòng 3).
    const gSh = await grant(sh), gTB = await grant(tB);
    const theMan = (await mk.trangThai(quay)).chon_voucher?.the || [];
    k('V3-X4 màn khách (trangThai): thẻ voucher mờ có loi = "Voucher giao hàng chỉ dùng cho đơn giao"; thẻ đã chọn dùng được không có loi',
      theMan.find((t) => t.id === gSh?.id)?.loi === 'Voucher giao hàng chỉ dùng cho đơn giao' && theMan.find((t) => t.id === gTB?.id)?.loi === null,
      JSON.stringify(theMan.map((t) => [t.id, t.chon, t.loi])));
    await datCaiDat('voucher_toi_da', 3);
  });
  await chay('V3-X5', async () => {   // MÀN THẬT: chip mờ + disabled + lý do dưới; bấm chip mờ không chọn; số N mặc định lấy từ máy chủ
    const c = await khach();
    const vt = await phat(c.sdt, 'tien', 10000), vs = await phat(c.sdt, 'ship_tien', 8000);
    await db.run("DELETE FROM pos_settings WHERE key = 'voucher_toi_da'");
    doiToiDa('mac_dinh', 4);
    const BH = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'BanHang', 'BanHangMoi.jsx'], theCua.chu);
    const m = man.dung(BH, { kieu: 'tudong', onDoiKieu() {} }, ['BanHangMoi', 'ChipVoucher']);
    const nut = (dk) => m.tim((n) => n.type === 'button' && dk(n));
    const conTen = (ten) => m.tim((n) => typeof n.type === 'function' && n.type.name === ten)[0];
    const chip = (ma) => nut((n) => /bh-chip-voucher/.test(n.props.className || '') && m.chu(n).includes(ma === vt ? 'Giảm 10.000đ' : 'phí giao'))[0];
    await m.doi(() => nut((n) => n.props.className === 'bh-mon' && m.chu(n).includes(sp[0].name)).length > 0);
    nut((n) => n.props.className === 'bh-mon' && m.chu(n).includes(sp[0].name))[0]?.props.onClick();
    await m.doi(() => !!conTen('KhungChonMon'));
    conTen('KhungChonMon')?.props.onLuu({ note: '', quantity: 1 });
    await m.doi(() => !!conTen('ThanhKhach'));
    conTen('ThanhKhach')?.props.onChon({ phone: c.sdt, name: 'Khách ' + c.sdt, balance: 0 });
    await m.doi(() => chip(vs)?.props.disabled === true && m.chu(chip(vs)).includes('chỉ dùng cho đơn giao'), 6000);
    const cs = chip(vs);
    k('V3-X5 chip voucher không dùng được (ship ở đơn tại quán) → MỜ (disabled) + lý do ngay dưới chip, chưa chọn; chip dùng được không mờ',
      cs?.props.disabled === true && m.chu(cs).includes('Voucher giao hàng chỉ dùng cho đơn giao') && !/bh-chon/.test(cs?.props.className || '')
      && chip(vt)?.props.disabled === false, `${m.chu(cs || { props: {} })} · ${cs?.props.disabled} / ${chip(vt)?.props.disabled}`);
    k('V3-X5 N mặc định lấy từ máy chủ (thiếu dòng Cài đặt, mac_dinh = 4) → "0/4 voucher"', m.chu(m.cay()).includes('0/4 voucher'), m.chu(m.cay()).slice(0, 200));
    cs?.props.onClick();   // gọi thẳng như con thật — nút mờ cũng không được lật
    await m.yen(10);
    k('V3-X5 ngay sau bấm chip mờ (trước lượt tính kế tiếp của máy chủ) → chip vẫn CHƯA chọn, đếm 0/4 (màn tự chặn, không chờ máy chủ bỏ ra)',
      !/bh-chon/.test(chip(vs)?.props.className || '') && m.chu(m.cay()).includes('0/4 voucher'), `${chip(vs)?.props.className} · ${m.chu(m.cay()).includes('0/4 voucher')}`);
    chip(vt)?.props.onClick();
    await m.doi(() => m.chu(m.cay()).includes(`Voucher ${vt}`), 6000);
    k('V3-X5 bấm chip mờ (gọi thẳng onClick) → KHÔNG chọn; bấm chip dùng được → chọn, máy chủ tính "Voucher <MÃ> −10.000đ", đếm 1/4',
      !/bh-chon/.test(chip(vs)?.props.className || '') && /bh-chon/.test(chip(vt)?.props.className || '') && m.chu(m.cay()).includes(`Voucher ${vt}−10.000đ`)
      && m.chu(m.cay()).includes('1/4 voucher'), m.chu(m.cay()).slice(0, 300));
    doiToiDa('mac_dinh', 3);
    await datCaiDat('voucher_toi_da', 3);
  });
  await chay('V3-X6', async () => {   // K5 + CLAUDE.md §5.3: GET /settings hỏng (mạng, Render ↔ Turso) → quầy KHÔNG chặn voucher; máy chủ vẫn là chốt N
    const c = await khach();
    const vt = await phat(c.sdt, 'tien', 10000);
    const f0 = globalThis.fetch;
    globalThis.fetch = (u, o) => (/\/api\/pos\/settings(\?|$)/.test(String(u)) ? Promise.reject(new Error('socket hang up')) : f0(u, o));
    try {
      const BH = await man.nap(path.join(MAY_CHU, '..', 'client', 'src'), ['pages', 'BanHang', 'BanHangMoi.jsx'], theCua.chu);
      const m = man.dung(BH, { kieu: 'tudong', onDoiKieu() {} }, ['BanHangMoi', 'ChipVoucher']);
      const nut = (dk) => m.tim((n) => n.type === 'button' && dk(n));
      const conTen = (ten) => m.tim((n) => typeof n.type === 'function' && n.type.name === ten)[0];
      const chip = () => nut((n) => /bh-chip-voucher/.test(n.props.className || '') && m.chu(n).includes('Giảm 10.000đ'))[0];
      await m.doi(() => nut((n) => n.props.className === 'bh-mon' && m.chu(n).includes(sp[0].name)).length > 0);
      nut((n) => n.props.className === 'bh-mon' && m.chu(n).includes(sp[0].name))[0]?.props.onClick();
      await m.doi(() => !!conTen('KhungChonMon'));
      conTen('KhungChonMon')?.props.onLuu({ note: '', quantity: 1 });
      await m.doi(() => !!conTen('ThanhKhach'));
      conTen('ThanhKhach')?.props.onChon({ phone: c.sdt, name: 'Khách ' + c.sdt, balance: 0 });
      await m.doi(() => !!chip() && !!m.tim((n) => n.props?.className === 'bh-ghi-chu-ngu').length, 6000);
      k('V3-X6 tải Cài đặt hỏng → chip voucher dùng được KHÔNG mờ (quầy không tự chặn khi chưa biết N)', chip()?.props.disabled === false, `${chip()?.props.disabled} · ${m.chu(m.cay()).slice(0, 160)}`);
      chip()?.props.onClick();
      await m.doi(() => m.chu(m.cay()).includes(`Voucher ${vt}`), 6000);
      k('V3-X6 bấm chip → chọn, máy chủ tính "Voucher <MÃ> −10.000đ"', /bh-chon/.test(chip()?.props.className || '') && m.chu(m.cay()).includes(`Voucher ${vt}−10.000đ`),
        m.chu(m.cay()).slice(0, 300));
    } finally { globalThis.fetch = f0; }
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5] Không đổi: đơn không voucher, mã chung trên đơn chỉ món, đơn lấy từ gói + voucher');
  await chay('K5', async () => {
    const a = await khach();
    const r = await ban({ customer_phone: a.sdt, items: [mon(0), mon(1)] }, 83333);
    k('K1 đơn không voucher, không mã → 83.333 y hệt', r.status === 200 && (await tongDon(r)) === 83333, moTa(r));
    const m = await maChung('percent', 10);
    const r2 = await ban({ customer_phone: a.sdt, items: [mon(0), mon(1)], discount_code: m }, 75000);
    k('K3 mã chung 10 % trên đơn chỉ món → 83.333 − 8.333 = 75.000 y hệt cũ', r2.status === 200 && (await tongDon(r2)) === 75000, moTa(r2));
    const b = await khach();
    const g = await ban({ customer_phone: b.sdt, items: [], package_buy: { package_id: goiId } }, 300000);
    const cp = g.order ? await mot('SELECT id FROM pos_customer_packages WHERE order_id = ?', [g.order.id]) : null;
    const vt = await phat(b.sdt, 'tien', 10000);
    const r3 = cp ? await ban({ customer_phone: b.sdt, customer_package_id: cp.id, items: [mon(2, 1, { from_package: true }), mon(0)], vouchers: [vt] }, 40000) : {};
    k('K5 lấy từ gói (dòng 0đ) + món 50.000 + voucher 10.000 → 200, 40.000 (không chặn oan)', r3.status === 200 && (await tongDon(r3)) === 40000, moTa(r3));
    const f = typeof tinhUuDai === 'function' ? tinhUuDai : () => ({});
    const D = (gia, sl, tl) => ({ unit_price: gia, quantity: sl, ti_le_hang: tl });
    const x = f({ dong: [D(39000, 2, 10)], ma: { loai: 'fixed', gia_tri: 5000, tran: 0, mot_mon: null }, dungChung: false });
    k('K2 tinhUuDai không voucher: bộ số UUDAI-1 A4 (hạng 7.800, mã 0) giữ nguyên', x.cach === 'hang' && x.giam_hang === 7800 && x.giam_ma === 0, JSON.stringify(x));
  });

  // VOUCHER-3 (4): bất biến I20 chạy trên MỌI đơn thật bài này vừa tạo (quầy, App, phiên CK, voucher món / ship / ô mã cũ) — đặt CUỐI để gom đủ đơn.
  await chay('V3-I20', async () => {
    const I20 = require('./gia_lap/bat_bien').BAT_BIEN.I20;
    const lech = typeof I20 === 'function' ? await I20((sql, a = []) => db.query(sql, a)) : ['không có I20'];
    const n = await mot("SELECT COUNT(DISTINCT used_order_id) AS n FROM pos_voucher_grants WHERE used_order_id IS NOT NULL");
    k('V3-4 bất biến I20 (Σ voucher ship = giam_ship; discount − flash − hạng = Σ voucher món khi không mã chung) trên mọi đơn thật của bài → 0 dòng lệch',
      lech.length === 0 && Number(n?.n) >= 10, `${Number(n?.n)} đơn có voucher · ${JSON.stringify(lech).slice(0, 400)}`);
  });

  sv.close();
  console.log(`\nVOUCHER-2: ${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* — */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✗ bài sập:', e); console.log(`\nVOUCHER-2: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
