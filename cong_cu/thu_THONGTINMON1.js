#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THONG-TIN-MON-1 — giới thiệu dài + link YouTube của món; khối "Mô tả hiển thị trên web" (NHAN-RO-1; trước là "Thông tin cho khách (App)") trong trang món Kho (hợp đồng /api/kh v42)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có 2 cột, PUT chưa nhận 2 trường, /menu chưa trả, chưa có khối Kho, form còn ở trang Giá bán).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_THONGTINMON1.js [--may-chu <thư mục server của bản sao đột biến>]
 *
 *  Máy chủ: database.js thật + libsql thật trên kho TẠM (khuôn thu_KHSP1.js), chỉ thay ketNoiKho (P8). So HTTP status + `code` (E12).
 *  Ranh giới 2000 / 2001 và 300 / 301 thử cả hai phía (K3); số mong đợi viết TAY theo phiếu, không đọc từ code đang thử.
 *  Màn: khuôn chayMan của thu_NHUCAU1.js (bộ hook tối giản + api giả ghi lại từng lần gọi) cho FormThongTinMon và Kho/ThongTinKhach.jsx.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_thongtinmon1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_ttm1_nv_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_ttm1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_ttm1';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);
const bang = (a, b) => js(a) === js(b);
const cho = (ms = 30) => new Promise((ok) => setTimeout(ok, ms));
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };

// Số mong đợi viết TAY theo phiếu A2.
const TRAN = { mo_ta: 160, cong_dung: 160, thanh_phan: 200, gioi_thieu: 2000, youtube: 300 };
const LINK_DUNG = ['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com/watch?v=abc&t=10s',
  'https://www.youtube.com/shorts/Ab_c-12', 'https://www.youtube.com/live/Xy12?si=k', 'https://m.youtube.com/watch?v=abc'];
const LINK_SAI = [['http', 'http://www.youtube.com/watch?v=abc'], ['đuôi lạ', 'https://youtube.com.evil.vn/watch?v=abc'], ['javascript', 'javascript:alert(1)'],
  ['userinfo', 'https://youtube.com@evil.vn/watch?v=abc'], ['userinfo trên youtube', 'https://a:b@www.youtube.com/watch?v=abc'], ['cổng', 'https://www.youtube.com:8443/watch?v=abc'], ['tên miền khác', 'https://evil.vn/youtube.com/watch'],
  ['chỉ mật khẩu', 'https://:x@youtu.be/abc'], ['tên miền con khác', 'https://music.youtube.com/watch?v=abc'], ['khoảng trắng giữa', 'https://youtu.be/ab c'], ['gạch ngược', 'https://youtu.be\\@evil.vn/abc'],
  ['không giao thức', 'youtube.com/watch?v=abc'], ['data', 'data:text/html,<b>x</b>'], ['tên miền chứa youtube', 'https://notyoutube.com/watch?v=abc']];
// Soát lần 1: dạng `new URL` tự sửa giùm → máy chủ lưu DẠNG CHUẨN (u.href) để lời hợp đồng v42 "luôn https://, tên máy đúng bằng (chữ thường)" đúng;
// href chỉ mã hoá một số ký tự (" < > khoảng trắng …) — dấu ' trong đường dẫn giữ nguyên (hợp đồng ghi rõ, App tự thoát ký tự).
const LINK_CHUAN = [['chữ hoa', 'HTTPS://WWW.YOUTUBE.COM/watch?v=a', 'https://www.youtube.com/watch?v=a'], ['thiếu //', 'https:youtube.com/watch?v=a', 'https://youtube.com/watch?v=a'],
  ['ba gạch', 'https:///www.youtube.com/watch?v=a', 'https://www.youtube.com/watch?v=a'],
  ['ký tự " < >', 'https://youtu.be/a"><svg/onload=alert(1)>', 'https://youtu.be/a%22%3E%3Csvg/onload=alert(1)%3E']];
const THU_TU_FORM = ['mo_ta', 'thanh_phan', 'cong_dung', 'nhu_cau', 'the_chat', 'gioi_thieu', 'youtube'];

// ── Màn dựng với bộ hook tối giản (khuôn chayMan thu_NHUCAU1.js) — api giả ghi lại MỌI lần gọi vào __TT.goi ─────────────────────────────────────────
async function chayMan(tep, tenXuat = 'default', voThem = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const H = { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id',
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { s.cl?.(); const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  globalThis.__TT = globalThis.__TT || {};
  Object.assign(globalThis.__TT, { R });
  const apiGia = `const g = (ten) => (...a) => { globalThis.__TT.goi.push([ten, ...a]); return globalThis.__TT.tra(ten, ...a); };
    export const api = { get: g('get'), put: g('put'), post: g('post'), delete: g('delete'), request: g('request') };
    export const nhuCauApi = new Proxy({}, { get: (_, ten) => g('nhuCau.' + String(ten)) });
    export const productsApi = new Proxy({}, { get: (_, ten) => g(String(ten)) });`;
  const vo = { 'utils/api': apiGia,
    'thongBaoKho.js': 'export const baoXong = (t) => globalThis.__TT.bao.push(["xong", t]); export const baoLoiTu = (t, e) => globalThis.__TT.bao.push(["loi", t, e && e.message]); export const baoLoi = (t) => globalThis.__TT.bao.push(["loi", t]);',
    'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });',
    'react-dom': 'export const createPortal = (x) => x;',
    react: 'module.exports = globalThis.__TT.R;', 'react/jsx-runtime': 'module.exports = globalThis.__TT.R;', ...voThem };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { ${tenXuat} as default } from ${js(tep)};`, resolveDir: GOC, loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const C = mo.exports.default;
  if (typeof C !== 'function') throw new Error(`${path.basename(tep)} không xuất ${tenXuat}`);
  const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
  return async (props, tra) => {
    H.s = []; H.fx = [];
    Object.assign(globalThis.__TT, { goi: [], bao: [], tra });
    const ve = () => { H.i = 0; const c = C(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await cho();
    const tim = (f) => duyet(ve(), f);
    const bam = async (e, ev = { target: {}, preventDefault() {}, stopPropagation() {} }) => { await (e.props.onClick || e.props.onChange)(ev); await cho(); };
    const chu = (e) => { const ra = []; const d = (x) => { if (typeof x === 'string' || typeof x === 'number') ra.push(String(x)); else if (Array.isArray(x)) x.forEach(d); else if (x && x.props) d(x.props.children); }; d(e); return ra.join(''); };
    return { tim, bam, chu, ve, goi: () => globalThis.__TT.goi, bao: () => globalThis.__TT.bao };
  };
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(path.join(MAY_CHU, 'routes', 'products.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('nv_ttm1', 'x', 'Thu ngân', 'staff', 1)");
  const nv = await db.queryOne("SELECT id FROM pos_users WHERE username = 'nv_ttm1'");
  const tkNv = jwt.sign({ userId: nv.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const capNv = async (duoc) => { await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'sua_mon_gia'"); await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'sua_mon_gia', ?)", [duoc]); };
  await capNv(0);
  // 811, 812 đang bán; 813 TẮT bán (vẫn nhập được thông tin trước khi mở bán).
  for (const [i, loai, bat] of [[811, 'juice', 1], [812, 'tea', 1], [813, 'juice', 0]]) {
    await db.run('INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id) VALUES (?, ?, ?, 25000, ?, ?, ?)',
      [`TTM1_${i}`, `Món thử ${i}`, loai, bat, loai, i]);
  }
  imLang(); await require('./gia_lap/monThu').dungMonThu(db); noiLai();
  const goi = async (method, url, body, tk) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()); } catch { /* không JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const ghi = (than, tk = tkChu, ma = 811, loai = 'juice') => goi('PUT', '/pos/products/thong-tin', { sx_product_type: loai, sx_product_id: ma, ...than }, tk);
  const hang = (ma = 811) => db.queryOne('SELECT * FROM pos_products WHERE sx_product_id = ?', [ma]);
  const idCua = async (ma) => Number((await hang(ma)).id);
  const monMenu = async (ma = 'juice_811') => ((await goi('GET', '/kh/menu')).j.data || []).find((m) => m.ma === ma);
  const dai = (n, ch = 'a') => ch.repeat(n);

  muc('[A] Bước 073 — hai cột gioi_thieu, youtube; chạy lại không đổi (A1)');
  await chay('A', async () => {
    const cot = async () => (await db.query('PRAGMA table_info(pos_products)')).map((c) => [c.name, c.type]);
    const co = await cot();
    k('A1 pos_products có gioi_thieu TEXT và youtube TEXT', co.some(([n, t]) => n === 'gioi_thieu' && t === 'TEXT') && co.some(([n, t]) => n === 'youtube' && t === 'TEXT'), js(co.filter(([n]) => /gioi|you/.test(n))));
    const truoc = (await db.query('SELECT so, ten FROM pos_nang_cap ORDER BY so')).map((r) => `${r.so}:${r.ten}`);
    k('A2 pos_nang_cap ghi bước 73 (tệp 073_*)', truoc.some((x) => /^73:073_/.test(x)), truoc.slice(-3).join(' '));
    const tep = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^073_/.test(f));
    k('A2b đúng MỘT tệp 073_*.js', tep.length === 1, js(tep));
    const { chayNangCap } = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    imLang(); const lai = await chayNangCap({ beginTransaction: db.beginTransaction, query: db.query }); noiLai();
    const sau = (await db.query('SELECT so, ten FROM pos_nang_cap ORDER BY so')).map((r) => `${r.so}:${r.ten}`);
    k('A3 chạy lại: không lỗi, không bước mới, không thêm cột', lai.hong === null && bang(truoc, sau) && bang(co, await cot()), js(lai));
    // Bước chạy trên bảng CÓ dòng và chưa có cột: chép sao lưu, thêm cột, dòng cũ NULL (chỉ THÊM).
    if (tep.length !== 1) return;
    const buoc = require(path.join(MAY_CHU, 'nang_cap', tep[0]));
    const dbTam = require(path.join(GOC, 'node_modules', '@libsql', 'client')).createClient({ url: 'file:' + path.join(THU_MUC, 'buoc.db') });
    await dbTam.execute('CREATE TABLE pos_products (id INTEGER PRIMARY KEY, name TEXT)');
    await dbTam.execute("INSERT INTO pos_products (name) VALUES ('cũ')");
    const tx = { query: async (s, a = []) => (await dbTam.execute({ sql: s, args: a })).rows, queryOne: async (s, a = []) => (await dbTam.execute({ sql: s, args: a })).rows[0], run: (s, a = []) => dbTam.execute({ sql: s, args: a }) };
    const daThem = [];
    const themCot = async (bangTen, dn) => { daThem.push(`${bangTen}.${dn}`); await tx.run(`ALTER TABLE ${bangTen} ADD COLUMN ${dn}`); };
    await buoc.chay(tx, { themCot });
    const d = await tx.queryOne('SELECT * FROM pos_products');
    k('A4 bước đi qua themCot (tự sao lưu), dòng cũ giữ, hai cột mới NULL', bang(daThem, ['pos_products.gioi_thieu TEXT', 'pos_products.youtube TEXT']) && d.name === 'cũ' && d.gioi_thieu === null && d.youtube === null, js([daThem, d]));
    dbTam.close();
  });

  muc('[B] PUT /api/pos/products/thong-tin — gioi_thieu, youtube (A2)');
  await chay('B', async () => {
    const r1 = await ghi({ gioi_thieu: '  Dòng 1\r\nDòng 2\r\n\r\nDòng 4\rhết  ', youtube: '  https://youtu.be/dQw4w9WgXcQ  ' });
    const h1 = await hang();
    k('B1 ghi hai trường → 200, câu trả lời có hai trường', la(r1, 200) && r1.j.gioi_thieu === 'Dòng 1\nDòng 2\n\nDòng 4\nhết' && r1.j.youtube === 'https://youtu.be/dQw4w9WgXcQ', `${mt(r1)} ${js([r1.j.gioi_thieu, r1.j.youtube])}`);
    k('B2 \\r\\n và \\r → \\n, xuống dòng (cả dòng trống) giữ, cắt khoảng trắng hai đầu; link cắt khoảng trắng', h1.gioi_thieu === 'Dòng 1\nDòng 2\n\nDòng 4\nhết' && h1.youtube === 'https://youtu.be/dQw4w9WgXcQ', js([h1.gioi_thieu, h1.youtube]));
    const rCu = await ghi({ mo_ta: ' a\r\nb ', cong_dung: 'c\rd', thanh_phan: 'e\r\nf' });
    const hCu = await hang();
    k('B2b ba ô cũ (mô tả, công dụng, thành phần) cũng đổi \\r\\n, \\r → \\n', la(rCu, 200) && hCu.mo_ta === 'a\nb' && hCu.cong_dung === 'c\nd' && hCu.thanh_phan === 'e\nf', js([hCu.mo_ta, hCu.cong_dung, hCu.thanh_phan]));
    // Ranh giới 2000 / 2001 — đếm ký tự THẬT (chữ ngoài BMP = 1), đếm SAU khi chuẩn hoá xuống dòng.
    const g2000 = await ghi({ gioi_thieu: dai(2000, '🍵') });
    k('B3 giới thiệu 2000 ký tự ngoài BMP → 200', la(g2000, 200) && [...(await hang()).gioi_thieu].length === 2000, mt(g2000));
    const g2001 = await ghi({ gioi_thieu: dai(2001) });
    k('B3b giới thiệu 2001 ký tự → 400 QUA_DAI, không ghi', la(g2001, 400, 'QUA_DAI') && [...(await hang()).gioi_thieu].length === 2000, mt(g2001));
    const gCrlf = await ghi({ gioi_thieu: dai(1000) + '\r\n' + dai(999) });
    k('B3c 1000 + \\r\\n + 999 (2001 ký tự thô, 2000 sau chuẩn hoá) → 200', la(gCrlf, 200) && (await hang()).gioi_thieu.length === 2000, mt(gCrlf));
    const gSo = await ghi({ gioi_thieu: 123 });
    k('B3d giới thiệu không phải chữ → 400 YEU_CAU_KHONG_HOP_LE', la(gSo, 400, 'YEU_CAU_KHONG_HOP_LE'), mt(gSo));
    // Link ranh giới 300 / 301
    const l300 = 'https://youtu.be/' + dai(300 - 17);
    const y300 = await ghi({ youtube: l300 });
    k('B4 link 300 ký tự → 200', la(y300, 200) && (await hang()).youtube === l300, mt(y300));
    const y301 = await ghi({ youtube: l300 + 'b' });
    k('B4b link 301 ký tự → 400 QUA_DAI, không ghi', la(y301, 400, 'QUA_DAI') && (await hang()).youtube === l300, mt(y301));
    // Đếm trên DẠNG CHUẨN (chuỗi được lưu), không trên chuỗi thô — soát lần 2: hai chiều, mỗi chiều đổi kết quả khi đếm thô.
    const lMaHoa = 'https://youtu.be/' + dai(270) + '"'.repeat(10);   // thô 297 → chuẩn 317 (mỗi " thành %22)
    const yMaHoa = await ghi({ youtube: lMaHoa });
    k('B4c link thô 297 ký tự nhưng dạng chuẩn 317 → 400 QUA_DAI, không ghi', lMaHoa.length === 297 && la(yMaHoa, 400, 'QUA_DAI') && (await hang()).youtube === l300, mt(yMaHoa));
    const lCong = 'https://youtu.be:443/' + dai(280);   // thô 301 → chuẩn 297 (bỏ cổng mặc định :443)
    const yCong = await ghi({ youtube: lCong });
    k('B4d link thô 301 ký tự có :443, dạng chuẩn 297 → 200, lưu dạng chuẩn', lCong.length === 301 && la(yCong, 200) && (await hang()).youtube === 'https://youtu.be/' + dai(280), mt(yCong));
    for (const l of LINK_DUNG) {
      const r = await ghi({ youtube: l });
      k(`B5 link hợp lệ qua: ${l}`, la(r, 200) && (await hang()).youtube === l, mt(r));
    }
    const truoc = (await hang()).youtube;
    for (const [ten, l] of LINK_SAI) {
      const r = await ghi({ youtube: l });
      k(`B6 link sai (${ten}) → 400 YOUTUBE_SAI, không ghi`, la(r, 400, 'YOUTUBE_SAI') && (await hang()).youtube === truoc, mt(r));
    }
    for (const [ten, vao, ra] of LINK_CHUAN) {
      const r = await ghi({ youtube: vao });
      const luu = (await hang()).youtube;
      k(`B5b link dạng lạ (${ten}) → lưu DẠNG CHUẨN ${ra}`, la(r, 200) && luu === ra && r.j.youtube === ra && /^https:\/\//.test(luu) && !/["<>\s]/.test(luu), `${mt(r)} ${js(luu)}`);
    }
    const ySo = await ghi({ youtube: ['https://youtu.be/a'] });
    k('B6b link không phải chữ → 400 YEU_CAU_KHONG_HOP_LE', la(ySo, 400, 'YEU_CAU_KHONG_HOP_LE'), mt(ySo));
    const ghep = await ghi({ mo_ta: 'Đổi cùng lúc', youtube: 'http://youtu.be/x' });
    k('B6c link sai đi kèm trường hợp lệ → cả yêu cầu bị từ chối (mo_ta KHÔNG ghi)', la(ghep, 400, 'YOUTUBE_SAI') && (await hang()).mo_ta !== 'Đổi cùng lúc', mt(ghep));
    // Xoá
    const x1 = await ghi({ gioi_thieu: '', youtube: '   ' });
    const hx1 = await hang();
    k('B7 rỗng / toàn khoảng trắng = xoá (NULL)', la(x1, 200) && hx1.gioi_thieu === null && hx1.youtube === null && x1.j.gioi_thieu === null && x1.j.youtube === null, js([hx1.gioi_thieu, hx1.youtube]));
    await ghi({ gioi_thieu: 'Có', youtube: 'https://youtu.be/a' });
    const x2 = await ghi({ gioi_thieu: null, youtube: null });
    const hx2 = await hang();
    k('B7b null = xoá (NULL)', la(x2, 200) && hx2.gioi_thieu === null && hx2.youtube === null, js([hx2.gioi_thieu, hx2.youtube]));
    // K5: đường cũ (chỉ trường cũ) giữ nguyên hai trường mới.
    await ghi({ gioi_thieu: 'Giữ lại\nhai dòng', youtube: 'https://youtu.be/giu' });
    const cu = await ghi({ mo_ta: 'Chỉ sửa mô tả', nhu_cau: [], the_chat: ['binh_hoa'] });
    const hc = await hang();
    k('B8 PUT chỉ trường cũ (App / form cũ) → 200, hai trường mới GIỮ NGUYÊN', la(cu, 200) && hc.mo_ta === 'Chỉ sửa mô tả' && hc.gioi_thieu === 'Giữ lại\nhai dòng' && hc.youtube === 'https://youtu.be/giu', js([hc.gioi_thieu, hc.youtube]));
    const chiYt = await ghi({ youtube: 'https://youtu.be/moi' });
    k('B8b chỉ gửi youtube → mô tả + giới thiệu giữ nguyên', la(chiYt, 200) && (await hang()).mo_ta === 'Chỉ sửa mô tả' && (await hang()).gioi_thieu === 'Giữ lại\nhai dòng', mt(chiYt));
    // Quyền (không đổi quyền sua_mon_gia)
    const nv0 = await ghi({ youtube: 'https://youtu.be/nv' }, tkNv);
    const khong = await ghi({ gioi_thieu: 'không đăng nhập' }, null);
    k('B9 nhân viên KHÔNG có sua_mon_gia → 403; không đăng nhập → 401; không ghi', la(nv0, 403) && la(khong, 401) && (await hang()).youtube === 'https://youtu.be/moi', `${mt(nv0)} / ${mt(khong)}`);
    await capNv(1);
    const nv1 = await ghi({ youtube: 'https://youtu.be/nv' }, tkNv);
    k('B9b nhân viên ĐƯỢC cấp sua_mon_gia → 200 (K5)', la(nv1, 200) && (await hang()).youtube === 'https://youtu.be/nv', mt(nv1));
    await capNv(0);
    // Hằng số máy chủ
    const tm = require(path.join(MAY_CHU, 'utils', 'thongTinMon.js'));
    k('B10 GIOI_HAN máy chủ = { mo_ta 160, cong_dung 160, thanh_phan 200, gioi_thieu 2000, youtube 300 }', bang(tm.GIOI_HAN, TRAN), js(tm.GIOI_HAN));
    k('B10b COT_THONG_TIN có gioi_thieu, youtube', ['nhu_cau', 'the_chat', 'mo_ta', 'cong_dung', 'thanh_phan', 'gioi_thieu', 'youtube'].every((c) => (tm.COT_THONG_TIN || []).includes(c)), js(tm.COT_THONG_TIN));
    k('B10c docThongTin(hàng chưa nhập) → gioi_thieu null, youtube null', (() => { const d = tm.docThongTin({}); return 'gioi_thieu' in d && d.gioi_thieu === null && 'youtube' in d && d.youtube === null; })(), js(tm.docThongTin({})));
  });

  muc('[B11] GET /api/pos/products/:id/thong-tin — khối Kho đọc theo id (cả món tắt bán)');
  await chay('B11', async () => {
    await ghi({ gioi_thieu: 'Món tắt\nnhập trước', youtube: 'https://youtu.be/tat', mo_ta: 'Tắt bán' }, tkChu, 813);
    const id = await idCua(813);
    const r = await goi('GET', `/pos/products/${id}/thong-tin`, undefined, tkChu);
    k('B11 món TẮT bán đọc được: khoá món + 7 trường thông tin', la(r, 200) && r.j.sx_product_type === 'juice' && Number(r.j.sx_product_id) === 813 && r.j.name === 'Món thử 813'
      && r.j.gioi_thieu === 'Món tắt\nnhập trước' && r.j.youtube === 'https://youtu.be/tat' && r.j.mo_ta === 'Tắt bán' && Array.isArray(r.j.nhu_cau) && Array.isArray(r.j.the_chat), `${mt(r)} ${js(r.j)}`);
    const KHOA_DOC = 'code,cong_dung,gioi_thieu,id,mo_ta,name,nhan,nhu_cau,success,sx_product_id,sx_product_type,thanh_phan,the_chat,youtube';   // NHAN-MON-1 (LUAT §6.7): nhan
    k('B11d câu trả lời ĐÚNG bộ khoá (khoá món + 7 trường) — không trả cả hàng pos_products', Object.keys(r.j || {}).sort().join(',') === KHOA_DOC, Object.keys(r.j || {}).sort().join(','));
    const nvDoc = await goi('GET', `/pos/products/${id}/thong-tin`, undefined, tkNv);
    k('B11b nhân viên không có sua_mon_gia vẫn ĐỌC được (khối hiện chỉ xem)', la(nvDoc, 200) && nvDoc.j.youtube === 'https://youtu.be/tat', mt(nvDoc));
    const khong = await goi('GET', `/pos/products/${id}/thong-tin`);
    const r404 = await goi('GET', '/pos/products/999999/thong-tin', undefined, tkChu);
    k('B11c không đăng nhập → 401; id không có → 404 KHONG_THAY', la(khong, 401) && la(r404, 404, 'KHONG_THAY'), `${mt(khong)} / ${mt(r404)}`);
  });

  muc('[C] /api/kh/menu — hai trường mới, trường cũ không đổi; hợp đồng v42 (A3)');
  await chay('C', async () => {
    await ghi({ gioi_thieu: 'Giới thiệu dài\ndòng hai', youtube: 'https://www.youtube.com/watch?v=abc', mo_ta: 'Mô tả M' });
    const m = await monMenu('juice_811');
    k('C1 món đã nhập: gioi_thieu (giữ xuống dòng) + youtube', !!m && m.gioi_thieu === 'Giới thiệu dài\ndòng hai' && m.youtube === 'https://www.youtube.com/watch?v=abc' && m.mo_ta === 'Mô tả M', js(m && [m.gioi_thieu, m.youtube]));
    const t = await monMenu('tea_812');
    k('C2 món chưa nhập: gioi_thieu null, youtube null (khoá CÓ mặt)', !!t && 'gioi_thieu' in t && t.gioi_thieu === null && 'youtube' in t && t.youtube === null, js(t && Object.keys(t)));
    const KHOA = ['anh', 'co', 'con_hang', 'cong_dung', 'dot', 'ghi_chu_nhanh', 'gia', 'gia_dot', 'gia_hang', 'gioi_thieu', 'he_so_diem', 'ma', 'mo_ta', 'moi', 'nhan', 'nhan_diem_dot', 'nhom', 'nhom_ten', 'nhom_thu_tu', 'nhu_cau', 'ten', 'thanh_phan', 'the_chat', 'ton_cu', 'ton_luc', 'topping', 'uu_dai', 'uu_dai_dot', 'uu_dai_gv_sap', 'youtube'];   // KH-THEM-TT-1 (LUAT §6.7): uu_dai_dot · NHAN-MON-1 (LUAT §6.7): nhan · GIOVANG-1: uu_dai_gv_sap · DIEM-HESO-3 (LUAT §6.7): nhan_diem_dot
    k('C3 mỗi món ĐÚNG bộ khoá: 19 cũ + gioi_thieu + youtube + nhan (NHAN-MON-1) + dot, gia_dot, uu_dai (GIAM-DOT-1) + co (CO-LY-1) + uu_dai_gv_sap (GIOVANG-1)  + he_so_diem (DIEM-HESO-2) + nhan_diem_dot (DIEM-HESO-3) + uu_dai_dot (KH-THEM-TT-1) (không đổi / xoá trường cũ)', !!m && !!t && bang(Object.keys(m).sort(), KHOA) && bang(Object.keys(t).sort(), KHOA), Object.keys(m || {}).sort().join(','));
    const quay = (await goi('GET', '/pos/products', undefined, tkChu)).j;
    const mq = Array.isArray(quay) ? quay.find((x) => x.unique_id === 'juice_811') : null;
    k('C4 quầy (GET /pos/products) cũng có hai trường (cùng docThongTin)', !!mq && mq.gioi_thieu === 'Giới thiệu dài\ndòng hai' && mq.youtube === 'https://www.youtube.com/watch?v=abc', js(mq && [mq.gioi_thieu, mq.youtube]));
    const hd = doc(path.join(MAY_CHU, '..', 'HOP_DONG_API_KH.md'));
    const khoi = JSON.parse((hd.match(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)```/) || [, '{}'])[1]);
    const cua = (khoi.cua || []).find((c) => c.pt === 'GET' && c.duong === '/menu');
    // WALLET-2 (LUAT §6.8–6.9): bản sau tăng số → C5 so ≥ 42 (như thu_HOPDONG_KH); C5b khoá bản v44 vượt qua 42 KHÔNG đụng /menu của v42
    const pbHd = Number((hd.match(/^PHIEN_BAN: (\d+)$/m) || [])[1]);
    k('C5 hợp đồng: PHIEN_BAN ≥ 42 = phien_ban khối máy đọc', pbHd >= 42 && khoi.phien_ban === pbHd, `${pbHd} / ${khoi.phien_ban}`);
    const dongV44 = (hd.match(/^- v44 · [^\n]*(?:\n {2}[^\n]*)*/m) || [''])[0];
    k('C5b v44 (WALLET-2) chỉ đổi /toi: dòng nhật ký v44 có, không nhắc /menu; /menu vẫn giữ gioi_thieu, youtube của v42', pbHd >= 44 && /WALLET-2/.test(dongV44)
      && !/\/menu/.test(dongV44) && !!cua && cua.tra.includes('data[].gioi_thieu') && cua.tra.includes('data[].youtube'), dongV44.slice(0, 80));
    k('C6 khối máy đọc /menu tra có data[].gioi_thieu và data[].youtube', !!cua && cua.tra.includes('data[].gioi_thieu') && cua.tra.includes('data[].youtube'), cua && js(cua.tra.slice(-6)));
    // Chat bàn 48 (ghép v43 ANH-APP-1, LUAT §6.8 ca đỏ trên gốc): bản sau cùng sửa /menu không được đè hai trường v42 — v42 và v43 cùng có trong khối máy đọc.
    k('C6b ghép v43 (ANH-APP-1) không đè v42: /menu tra có CẢ data[].gioi_thieu, data[].youtube VÀ nhom_ds[].anh', !!cua && cua.tra.includes('data[].gioi_thieu') && cua.tra.includes('data[].youtube') && cua.tra.includes('nhom_ds[].anh'), cua && js(cua.tra.slice(-10)));
    const ghiChu = (hd.split(/^### Ghi chú v42/m)[1] || '').split(/^##/m)[0];
    k('C7 có mục "Ghi chú v42": 2000 ký tự, 300 ký tự, 4 tên miền, null, giữ xuống dòng', !!ghiChu && /2000/.test(ghiChu) && /300/.test(ghiChu)
      && ['youtu.be', 'www.youtube.com', 'm.youtube.com'].every((x) => ghiChu.includes(x)) && /null/.test(ghiChu) && /xuống dòng/.test(ghiChu), ghiChu.slice(0, 80));
    k('C8 nhật ký có dòng v42 THONG-TIN-MON-1; dòng bảng /menu có gioi_thieu, youtube', /^- v42 · [^\n]*THONG-TIN-MON-1/m.test(hd)
      && /\| `GET \/menu` \|[^\n]*gioi_thieu[^\n]*youtube/.test(hd));
    k('C9 Ghi chú v4 không còn chỉ "Cài đặt → Sản phẩm" (chỗ nhập là Kho › Thiết lập › Món & công thức)', !/Quầy nhập ở Cài đặt → Sản phẩm/.test(hd) && /Kho › Thiết lập › Món & công thức/.test(hd));
  });

  muc('[D] Giao diện — FormThongTinMon mở rộng · khối Kho · trang Giá bán gỡ form (A4)');
  await chay('D-form', async () => {
    const F = await chayMan(path.join(CLIENT, 'components', 'ThongTinMon.jsx'), 'FormThongTinMon');
    const tra = async (ten) => {
      if (ten === 'nhuCau.doc') return { nhu_cau: [{ ma: 'ngu_ngon', ten: 'Ngủ ngon', hien: 1 }], mon: [] };
      if (ten === 'updateThongTin') return { nhu_cau: [], the_chat: [], mo_ta: null, cong_dung: null, thanh_phan: null, gioi_thieu: 'GT', youtube: 'https://youtu.be/x' };
      return {};
    };
    const mon = { sx_product_type: 'juice', sx_product_id: 5, name: 'Trà', code: 'POS5', nhu_cau: [], the_chat: [], gioi_thieu: 'abc\n', youtube: 'https://youtu.be/cu' };
    const M = await F({ mon }, tra);
    const o = M.tim((e) => typeof e.props['data-o'] === 'string').map((e) => e.props['data-o']);
    k('D1 form đủ 7 phần ĐÚNG thứ tự phiếu (Mô tả ngắn · Thành phần · Công dụng · Nhu cầu · Hợp thể chất · Giới thiệu dài · Link YouTube)', bang(o, THU_TU_FORM), js(o));
    const oGt = M.tim((e) => e.props['data-o'] === 'gioi_thieu')[0];
    const ta = oGt && M.tim((e) => e.type === 'textarea' && e.props.value === 'abc\n')[0];
    k('D1b giới thiệu = ô NHIỀU dòng, đếm còn lại theo ký tự thật (abc\\n → còn 1997)', !!ta && (ta.props.rows || 0) >= 4 && /còn 1997 ký tự/.test(M.chu(oGt)), oGt && M.chu(oGt));
    const oYt = M.tim((e) => e.props['data-o'] === 'youtube')[0];
    const inp = M.tim((e) => e.type === 'input' && e.props.value === 'https://youtu.be/cu')[0];
    k('D1c link = ô MỘT dòng, gợi ý "Dán link YouTube của món", nhãn "Link video YouTube"', !!inp && /Dán link YouTube của món/.test(inp.props.placeholder || '') && /Link video YouTube/.test(oYt ? M.chu(oYt) : ''), inp && inp.props.placeholder);
    await M.bam(ta, { target: { value: 'Mới\ndòng 2' } });
    await M.bam(M.tim((e) => e.type === 'input' && e.props.value === 'https://youtu.be/cu')[0], { target: { value: 'https://youtu.be/moi' } });
    await M.bam(M.tim((e) => e.type === 'button' && M.chu(e) === 'Lưu thông tin món')[0]);
    const g = M.goi().find((x) => x[0] === 'updateThongTin');
    k('D2 Lưu → MỘT updateThongTin gửi gioi_thieu + youtube + khoá món', !!g && g[1].gioi_thieu === 'Mới\ndòng 2' && g[1].youtube === 'https://youtu.be/moi' && g[1].sx_product_id === 5 && g[1].sx_product_type === 'juice'
      && M.goi().filter((x) => x[0] === 'updateThongTin').length === 1, js(g && g[1]));
    k('D2b lưu xong báo bằng baoXong', M.bao().some((b) => b[0] === 'xong'), js(M.bao()));
    const nhan = [];
    const O = await F({ mon, onXong: (tt) => nhan.push(tt) }, tra);
    await O.bam(O.tim((e) => e.type === 'button' && O.chu(e) === 'Lưu thông tin món')[0]);
    k('D2e lưu xong → onXong nhận gioi_thieu + youtube của MÁY CHỦ (khối cha giữ bản mới)', nhan.length === 1 && nhan[0].gioi_thieu === 'GT' && nhan[0].youtube === 'https://youtu.be/x', js(nhan));
    const qua = await F({ mon: { ...mon, gioi_thieu: dai(2001) } }, tra);
    const nutQua = qua.tim((e) => e.type === 'button' && qua.chu(e) === 'Lưu thông tin món')[0];
    k('D2c giới thiệu quá 2000 → nút Lưu khoá', !!nutQua && nutQua.props.disabled === true, nutQua && js(nutQua.props.disabled));
    // Soát lần 3: link cũng khoá nút — ngay dưới / ngay trên ngưỡng (màn đếm chuỗi gõ; dạng chuẩn do máy chủ đếm — B4c/B4d).
    const nutLink = async (l) => { const V = await F({ mon: { ...mon, youtube: l } }, tra); const n = V.tim((e) => e.type === 'button' && V.chu(e) === 'Lưu thông tin món')[0]; return n && n.props.disabled; };
    const yt300 = await nutLink('https://youtu.be/' + dai(283));
    const yt301 = await nutLink('https://youtu.be/' + dai(284));
    k('D2f link 301 ký tự → nút Lưu khoá; 300 ký tự → không khoá', yt301 === true && yt300 === false, js([yt300, yt301]));
    const loi = await F({ mon }, async (ten) => { if (ten === 'updateThongTin') throw new Error('Link YouTube không hợp lệ'); return tra(ten); });
    await loi.bam(loi.tim((e) => e.type === 'button' && loi.chu(e) === 'Lưu thông tin món')[0]);
    k('D2d máy chủ từ chối → baoLoiTu (lời của máy chủ)', loi.bao().some((b) => b[0] === 'loi' && /YouTube/.test(b[2] || '')), js(loi.bao()));
    const X = await F({ mon, chiXem: true }, tra);
    const nutLuu = X.tim((e) => e.type === 'button' && X.chu(e) === 'Lưu thông tin món');
    const oNhap = X.tim((e) => e.type === 'textarea' || e.type === 'input' || (e.type === 'button' && e.props['data-ma'] !== undefined));
    k('D3 chiXem (không quyền) → KHÔNG nút Lưu, mọi ô / nút chọn KHOÁ', nutLuu.length === 0 && oNhap.length >= 5 + 9 && oNhap.every((e) => e.props.disabled === true || e.props.readOnly === true),
      js([nutLuu.length, oNhap.length, oNhap.filter((e) => !(e.props.disabled === true || e.props.readOnly === true)).map((e) => e.type)]));
  });

  await chay('D-kho', async () => {
    const tep = path.join(CLIENT, 'pages', 'Kho', 'ThongTinKhach.jsx');
    k('D4 có tệp client/src/pages/Kho/ThongTinKhach.jsx', fs.existsSync(tep));
    if (!fs.existsSync(tep)) return;
    const K = await chayMan(tep, 'default', { '/components/ThongTinMon': 'export function FormThongTinMon() { return null; }' });
    const tieuDe = (M) => M.tim((e) => /Mô tả hiển thị trên web/.test(M.chu(e)) && (e.type === 'button' || /^h\d$/.test(e.type)));
    const form = (M) => M.tim((e) => typeof e.type === 'function' && e.type.name === 'FormThongTinMon');
    const moi = await K({ sp: null, duocSua: true }, async () => ({}));
    k('D4a món CHƯA lưu (Thêm món) → báo "Lưu món trước", không form, không gọi máy chủ', /Lưu món trước/.test(moi.chu({ props: { children: moi.ve() } })) && form(moi).length === 0 && moi.goi().length === 0, js(moi.goi()));
    const traMon = async (ten, id) => (ten === 'thongTin' ? { success: true, sx_product_type: 'pos', sx_product_id: id, name: 'Trà gừng', code: `POS${id}`, nhu_cau: [], the_chat: [], gioi_thieu: 'GT', youtube: 'https://youtu.be/k' } : {});
    const M = await K({ sp: { id: 7, name: 'Trà gừng' }, duocSua: true }, traMon);
    const nut = tieuDe(M).find((e) => e.type === 'button');
    k('D4b món đã lưu: khối GẬP sẵn có tiêu đề "Mô tả hiển thị trên web" (NHAN-RO-1), chưa đọc máy chủ', !!nut && form(M).length === 0 && M.goi().length === 0, js(M.goi()));
    if (!nut) return;
    await M.bam(nut);
    const f = form(M)[0];
    k('D4c mở khối → đọc productsApi.thongTin(7) MỘT lần rồi vẽ FormThongTinMon với dữ liệu máy chủ, sửa được', bang(M.goi(), [['thongTin', 7]]) && !!f && f.props.mon.youtube === 'https://youtu.be/k'
      && f.props.mon.sx_product_id === 7 && !f.props.chiXem, js([M.goi(), f && f.props.mon, f && f.props.chiXem]));
    f.props.onXong({ gioi_thieu: 'GT mới', youtube: 'https://youtu.be/moi' });
    await cho();
    await M.bam(tieuDe(M).find((e) => e.type === 'button'));   // đóng
    await M.bam(tieuDe(M).find((e) => e.type === 'button'));   // mở lại
    const f2 = form(M)[0];
    k('D4f lưu → đóng → mở lại: form dựng từ bản VỪA LƯU (không hiện link cũ — lưu lần sau sẽ ghi đè), không đọc lại máy chủ', !!f2 && f2.props.mon.youtube === 'https://youtu.be/moi'
      && f2.props.mon.gioi_thieu === 'GT mới' && f2.props.mon.sx_product_id === 7 && M.goi().length === 1, js([f2 && f2.props.mon, M.goi().length]));
    const X = await K({ sp: { id: 7, name: 'Trà gừng' }, duocSua: false }, traMon);
    await X.bam(tieuDe(X).find((e) => e.type === 'button'));
    const fx = form(X)[0];
    k('D4d không có sua_mon_gia → FormThongTinMon chiXem', !!fx && fx.props.chiXem === true, fx && js(fx.props.chiXem));
    const L = await K({ sp: { id: 7, name: 'Trà gừng' }, duocSua: true }, async () => { throw new Error('mất mạng'); });
    imLang(); await L.bam(tieuDe(L).find((e) => e.type === 'button')); noiLai();
    k('D4e đọc hỏng → baoLoiTu, không vẽ form rỗng (lưu form rỗng sẽ xoá thông tin thật)', form(L).length === 0 && L.bao().some((b) => b[0] === 'loi'), js(L.bao()));
  });

  await chay('D-nguon', async () => {
    const sp = doc(path.join(CLIENT, 'pages', 'Kho', 'SanPham.jsx'));
    const iBan = sp.indexOf("{sp ? 'Thông tin bán' : 'Thêm món'}");
    const iKhoi = sp.search(/<ThongTinKhach\b[^>]*\bsp=\{sp\}[^>]*\bduocSua=\{duocSua\}/);
    const iCt = sp.indexOf('<KhoiCongThuc ');
    const giua = iBan > 0 && iKhoi > 0 ? sp.slice(iBan, iKhoi) : '';
    k('D5 SanPham.jsx gắn <ThongTinKhach sp={sp} duocSua={duocSua} /> NGAY sau thẻ "Thông tin bán" (trước KhoiCongThuc)', /import ThongTinKhach from '\.\/ThongTinKhach'/.test(sp)
      && iBan > 0 && iKhoi > iBan && iKhoi < iCt && (giua.match(/<div className="card"/g) || []).length === 0, js([iBan, iKhoi, iCt]));
    const ng = doc(path.join(CLIENT, 'pages', 'CaiDat', 'NhomGiaBan.jsx'));
    k('D6 trang Giá bán (NhomGiaBan.jsx) KHÔNG còn form / ô nhập thông tin món', ng.length > 0 && !/FormThongTinMon/.test(ng) && !/monMoThongTin/.test(ng) && !/updateThongTin/.test(ng) && !/<textarea/.test(ng), '');
    k('D6b thay bằng một dòng chữ "Mô tả hiển thị trên web sửa ở Kho › Thiết lập › Món & công thức › <món>" (NHAN-RO-1)', /Mô tả hiển thị trên web sửa ở Kho › Thiết lập › Món &(amp;)? công thức ›/.test(ng));
    const ds = [];
    const quet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) quet(p); else if (/\.jsx?$/.test(f.name) && /<FormThongTinMon\b/.test(doc(p))) ds.push(path.relative(CLIENT, p)); } };
    quet(CLIENT);
    k('D6c cả client chỉ MỘT chỗ vẽ <FormThongTinMon> (Kho/ThongTinKhach.jsx) — không hai chỗ sửa', bang(ds, [path.join('pages', 'Kho', 'ThongTinKhach.jsx')]), js(ds));
    const nguon = doc(path.join(CLIENT, 'utils', 'thongTinMon.js'));
    const gh = (nguon.match(/GIOI_HAN\s*=\s*\{([^}]*)\}/) || [])[1] || '';
    const so = Object.fromEntries([...gh.matchAll(/(\w+):\s*(\d+)/g)].map((x) => [x[1], Number(x[2])]));
    const tm = require(path.join(MAY_CHU, 'utils', 'thongTinMon.js'));
    k('D7 GIOI_HAN giao diện = máy chủ (cùng 5 khoá, cùng số)', bang(so, TRAN) && bang(so, tm.GIOI_HAN), js(so));
    const api = doc(path.join(CLIENT, 'utils', 'api.js'));
    k('D8 api.js: productsApi.thongTin(id) đọc /products/<id>/thong-tin', /thongTin:\s*\(id\)\s*=>\s*api\.get\(`\/products\/\$\{id\}\/thong-tin`\)/.test(api));
  });

  sv.close();
  ket();
}

function ket() {
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error('BÀI SẬP:', e);
  console.log(`\nTỔNG: ${dat} đạt · ${hong + 1} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
