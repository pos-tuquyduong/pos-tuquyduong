#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOISOAT-XULY-1 — nút "Đã xử lý" / "Mở lại" cho dòng tiền về không tạo được đơn + tách ô điểm trừ + P25 (đối soát ví không đẻ ví 0đ)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có cửa /doi-soat/xu-ly, chưa tách điểm trừ, reconcile tạo ví 0đ). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DOISOATXULY1.js [--may-chu <thư mục server>]
 *  (--may-chu: bản sao đột biến của viec/DOISOAT-XULY-1/dot_bien.py; màn đọc <may-chu>/../client/src)
 *
 *  Khuôn thu_SEPAY1 / thu_TIENKHOA2: database.js + libsql thật trên kho TẠM; webhook SePay ký bằng công thức viết riêng trong bài. Ca tiền về muộn
 *  chính (S1, S2) đi qua webhook thật; dòng payOS / Tingee / tay:<phiên> / vao_vi chèn thẳng đúng dạng câu ghi CAU_GHI (thanh-toan.js) — đường TẠO
 *  các dòng đó đã có bài riêng (P3, TINGEE1, CKNOIDUNG1, KHO3a). Mỗi ca CHẶN so đúng `code` VÀ dấu vết không ghi.
 *  Mã ca theo viec/DOISOAT-XULY-1/ke_hoach.md mục 3 (A1–A12, B1, C1–C3, D1–D3, E1). Đủ mọi ca có trong bài (đối chiếu: các dòng ✓ khi chạy):
 *    A1 · A2a–c · A3 · A4a–j · A5a–b · A6a–h · A7a–c · A8a (4 phép) · A8b · A9 · A10a (A10b nằm trong A6e) · A11a–k · A12a–e · A13a–b · B1 · C1–C3 · D1–D5 · E1a–b
 *    = 61 mã ca · 64 phép (dòng tổng "64 đạt").
 *  Thêm sau soát: A4i, A4j, A6h, A11e–k, A12c–e, D4, D5 (vòng 1–3); A13a–b và A5b đua tất định, A6e chữ "lúc" (vòng 4).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_doisoatxuly1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_dsxl1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_dsxl1_kh_' + ngauNhien();
process.env.PAYOS_CLIENT_ID = 'id_' + ngauNhien(); process.env.PAYOS_API_KEY = 'api_' + ngauNhien(); process.env.PAYOS_CHECKSUM_KEY = 'ck_' + ngauNhien();
process.env.PAYOS_BASE_URL = 'http://127.0.0.1:9';   // cổng SePay dựng VietQR tại chỗ — không gọi payOS
process.env.PAYOS_RETURN_URL = 'https://thu.dsxl1.local/tra-ve';
const SP = { bin: '970000', soTk: '9990001234', khoa: 'sp_' + ngauNhien() };
process.env.SEPAY_BIN = SP.bin; process.env.SEPAY_SO_TK = SP.soTk; process.env.SEPAY_KHOA_WEBHOOK = SP.khoa;
process.env.CONG_QR = 'sepay';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
const doc = (...p) => { try { return fs.readFileSync(path.join(...p), 'utf8'); } catch { return ''; } };
const kySepay = (than, ts) => 'sha256=' + crypto.createHmac('sha256', SP.khoa).update(`${ts}.${than}`).digest('hex');
const PIN_CQ = '8642';
const NHOM = ['do', 'can_xem', 'cu', 'da_xu_ly'];

// VẼ THẬT DoiSoat.jsx (khuôn veTep của thu_KENH1b): esbuild + React thật + react-dom/server. Thay utils/api (hàm treo — lượt vẽ máy chủ không chạy
// useEffect) và contexts/AuthContext (quyền theo `quyen`; null = mọi quyền). `thay` = [[giá trị khởi tạo, [giá trị lần 1, lần 2…]], …]: lời gọi
// useState(<giá trị khởi tạo>) lần lượt nhận các giá trị đó (vd null → [kq, hàng nhập đang mở]; 'ngay' → ['thang']).
// Soát vòng 2: lượt vẽ tĩnh không chạy onClick → ghi lại mọi <button> (jsx-runtime thay), mọi lần gọi hàm đặt trạng thái và mọi lời gọi api; bài thử
// tự gọi onClick của nút rồi xem màn ĐẶT gì / GỬI gì.
const veMan = async () => {
  const js = JSON.stringify;
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const REACT = require.resolve('react', { paths: [path.join(GOC, 'client')] });
    const tenApi = [...fs.readFileSync(path.join(CLIENT, 'utils', 'api.js'), 'utf8').matchAll(/^export (?:const|function|async function) (\w+)/gm)].map((m) => m[1]);
    const kq = await esbuild.build({
      stdin: { contents: `import * as M from ${js(path.join(CLIENT, 'components', 'DoiSoat.jsx'))}; import { renderToStaticMarkup } from 'react-dom/server';
        import { createElement } from 'react'; export const mod = M;
        export const ve = (thay, quyen) => { globalThis.__thay = thay.map(([g, ds]) => [g, [...ds]]); globalThis.__quyen = quyen;
          globalThis.__nut = []; globalThis.__dat = []; globalThis.__goi = []; globalThis.__apiTra = null;
          try { return renderToStaticMarkup(createElement(M.default, {})); } finally { globalThis.__thay = []; } };`,
      resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent',
      plugins: [{ name: 'gia', setup(b) {
        b.onResolve({ filter: /^react$/ }, (a) => (a.importer.startsWith(CLIENT) ? { path: 'react', namespace: 'gia' } : undefined));
        b.onResolve({ filter: /^react\/jsx-runtime$/ }, (a) => (a.importer.startsWith(CLIENT) ? { path: 'jsx', namespace: 'gia' } : undefined));
        b.onResolve({ filter: /utils\/api(\.js)?$|contexts\/AuthContext(\.jsx?)?$/ }, (a) => ({ path: a.path, namespace: 'gia' }));
        b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ loader: 'js', resolveDir: path.join(GOC, 'client'), contents: a.path === 'react'
          ? `const R = require(${js(REACT)}); module.exports = { ...R, useState: (v) => { const t = (globalThis.__thay || []).find(([g, ds]) => g === v && ds.length);
              const [gt] = t ? R.useState(t[1].shift()) : R.useState(v); return [gt, (x) => { globalThis.__dat.push(x); }]; } };`
          : a.path === 'jsx'
            ? `const J = require(${js(require.resolve('react/jsx-runtime', { paths: [path.join(GOC, 'client')] }))});
              const ghiNut = (f) => (t, p, k) => { if (t === 'button' || t === 'select' || t === 'input') globalThis.__nut.push({ t, p }); return f(t, p, k); };
              module.exports = { ...J, jsx: ghiNut(J.jsx), jsxs: ghiNut(J.jsxs) };`
          : /AuthContext/.test(a.path)
            ? `module.exports = { useAuth: () => ({ hasPermission: (q) => !globalThis.__quyen || globalThis.__quyen.includes(q), user: { role: 'owner', username: 'thu' } }) };`
            : `const treo = () => new Promise(() => {}); const doi = new Proxy(function () {}, { get: (_, ten) => (...d) => { globalThis.__goi.push([ten, ...d]); const tra = globalThis.__apiTra;
              return tra === 'ok' ? Promise.resolve({}) : tra === 'loi' ? Promise.reject(Object.assign(new Error('lỗi thử'), { code: 'THU' })) : treo(); }, apply: treo }); module.exports = { ${tenApi.map((n) => `${n}: doi`).join(', ')} };` }));
      } }],
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    const chuNut = (p) => [].concat(p.children ?? []).join('');
    return { mod: mo.exports.mod, ve: (thay, quyen = null) => { try { return mo.exports.ve(thay, quyen); } catch (e) { return 'LỖI VẼ: ' + e.message; } },
      // bấm nút có chữ `chu` của lượt vẽ vừa rồi → { dat: các giá trị màn đặt vào trạng thái, goi: các lời gọi api } (mảng SỐNG — việc chạy sau await
      // vẫn ghi tiếp vào) | null nếu không có nút đó. `tra`: api trả 'ok' / 'loi' (mặc định treo — không bao giờ trả).
      bam: (chu, tra = null) => { const n = globalThis.__nut.find((x) => x.t === 'button' && chuNut(x.p) === chu)?.p; if (!n?.onClick) return null;
        globalThis.__dat = []; globalThis.__goi = []; globalThis.__apiTra = tra; n.onClick(); return { dat: globalThis.__dat, goi: globalThis.__goi }; },
      // gõ / chọn `giaTri` vào ô (select / input) thoả `chon({ t, p })` → các giá trị màn đặt vào trạng thái | null nếu không có ô đó
      go: (chon, giaTri) => { const o = globalThis.__nut.find((x) => x.t !== 'button' && chon(x))?.p; if (!o?.onChange) return null;
        globalThis.__dat = []; o.onChange({ target: { value: giaTri } }); return [...globalThis.__dat]; } };
  } catch (e) { return { loi: 'không dựng được DoiSoat.jsx: ' + String(e.message).slice(0, 300), mod: {}, ve: () => '', bam: () => null, go: () => null }; }
};
// Kết quả Đối soát giả cho lượt vẽ — tên cách / người / ghi chú riêng (không trùng chữ có sẵn trong màn) để biết chữ lấy từ dữ liệu máy chủ.
const KQ_MAN = () => ({ ket_qua: 'DO', kieu: 'ngay', tu: '2026-12-19', den: '2026-12-19', hom_nay: '2026-12-19', bat_bien: [], nhac_kho: 'nhắc kho thử',
  tien: { vi: { nap: 0, chi: 0 }, diem: { cong: 30, tru: 25, tru_huy: 5, tru_doi_qua: 20 } },
  do: [{ bat_bien: 'CK', mo_ta: 'dòng đỏ có báo (báo #5)', ngay: '2026-12-19', pham_vi: 'ky', su_kien: 5 },
    { bat_bien: 'CK', mo_ta: 'phiên #9 ghi tiền vượt', ngay: '2026-12-19', pham_vi: 'ky' }],
  can_xem: [], cu: [],
  da_xu_ly: [{ bat_bien: 'CK', mo_ta: 'dòng đã xử lý (báo #6)', ngay: '2026-12-19', pham_vi: 'ky', su_kien: 6,
    xu_ly: { nguoi: 'chu_thu', luc: '2026-12-19T10:00:00', cach: 'cach_z', cach_ten: 'Cách thử Z', ghi_chu: 'ghi chú thử Q' } }],
  so_luong: { do: 2, can_xem: 0, cu: 0, da_xu_ly: 1 }, cach_xu_ly: { cach_x: 'Cách thử X', cach_y: 'Cách thử Y' } });
const dem = (s, chu) => s.split(chu).length - 1;

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // KHO-3a: món thử có công thức + lô — xác nhận tay tạo đơn trừ kho POS
  // A5b (vòng 4): đua TẤT ĐỊNH — bọc db.run TRƯỚC khi nạp route (tienVeDaXuLy.js tách `run` lúc nạp). Đặt chenDua = hàm: câu ghi pos_tien_ve_xu_ly KẾ TIẾP
  // chờ hàm đó chạy xong rồi mới ghi (người kia ghi XEN GIỮA lúc người này đã kiểm xong và lúc câu ghi chạy). Chạy một lần rồi tự tắt.
  const runGoc = db.run;
  let chenDua = null;
  db.run = async (sql, ...a) => {
    if (chenDua && /^\s*INSERT INTO pos_tien_ve_xu_ly\b/.test(sql)) { const f = chenDua; chenDua = null; await f(); }
    return runGoc(sql, ...a);
  };
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use('/api/sepay/webhook', express.raw({ type: '*/*', limit: '100kb' }));
  app.use(express.json());
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/reports', require(R('reports.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/sepay/webhook', tt.webhookSepay);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const tkChu = ky(chu.id), tkNv = ky(await nguoi('nv_dsxl1', 'staff')), tkQl = ky(await nguoi('ql_dsxl1', 'manager'));
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['flash_enabled', 'false'], ['signup_enabled', '0'],
    ['thanh_toan_payos_bat_buoc', '0']]) await datCaiDat(a, b);
  await db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_dsxl1', ?)`,
    [await bcrypt.hash(PIN_CQ, 4), getNow()]);
  const moKhoaPin = () => db.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL WHERE id = 1');
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);

  const goi = async (method, url, body, tk = tkChu, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...them.headers };
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: them.tho ?? (body !== undefined ? JSON.stringify(body) : undefined) });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number(Object.values((await db.queryOne(sql, p).catch(() => null)) || { n: -1 })[0] ?? -1);
  const soDongXL = (id) => so('SELECT COUNT(*) AS n FROM pos_tien_ve_xu_ly' + (id ? ' WHERE su_kien_id = ?' : ''), id ? [id] : []);
  const bamTien = async () => {   // dòng tiền gốc + ví + đơn: "không đổi gì"
    const h = crypto.createHash('sha1');
    for (const b of ['pos_payos_su_kien', 'pos_phien_thanh_toan', 'pos_orders', 'pos_wallets', 'pos_balance_transactions']) {
      h.update(b + JSON.stringify(await db.query(`SELECT * FROM ${b} ORDER BY rowid`)));
    }
    return h.digest('hex');
  };
  const doiSoat = async (kieu = 'ngay', ngay = getToday()) => (await goi('GET', `/pos/reports/doi-soat?kieu=${kieu}&ngay=${ngay}`)).j;
  const dongCua = (kq, id) => { for (const n of NHOM) { const l = (kq?.[n] || []).find((x) => x.mo_ta.includes(`(báo #${id})`)); if (l) return { nhom: n, l }; } return { nhom: null, l: null }; };
  const xuLy = (su_kien_id, them = {}, tk = tkChu) => goi('POST', '/pos/reports/doi-soat/xu-ly',
    { su_kien_id, hanh_dong: 'xu_ly', cach: 'hoan_ngoai_may', ghi_chu: 'Đã chuyển trả khách qua VCB', pin: PIN_CQ, ...them }, tk);
  const moLai = (su_kien_id, them = {}, tk = tkChu) => goi('POST', '/pos/reports/doi-soat/xu-ly',
    { su_kien_id, hanh_dong: 'mo_lai', ghi_chu: 'Đánh dấu nhầm — khách chưa nhận', pin: PIN_CQ, ...them }, tk);
  // Ca CHẶN: đúng status + code, không thêm dòng xử lý, tiền / đơn / báo gốc y nguyên.
  const caChan = async (ten, gui, status, code) => {
    const t = [await soDongXL(), await bamTien()].join('|');
    const r = await gui();
    const s = [await soDongXL(), await bamTien()].join('|');
    k(`${ten} → ${status}${code ? ' ' + code : ''}, không ghi gì`, la(r, status, code) && s === t, `${moTa(r)}${s === t ? '' : ' · dấu vết đổi'}`);
    return r;
  };

  const taoPhien = () => goi('POST', '/pos/thanh-toan/phien', {
    don: { items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] }, cach: 'payos', tru_tai_khoan: false });
  const luiPhien = (id) => db.run("UPDATE pos_phien_thanh_toan SET het_han = strftime('%Y-%m-%dT%H:%M:%S', ?, '-1 seconds') WHERE id = ?", [getNow(), id]);
  let soGd = 810000;
  const guiSepay = (p) => {
    const tho = JSON.stringify({ id: ++soGd, gateway: 'Vietcombank', transactionDate: getNow().replace('T', ' '), accountNumber: SP.soTk, subAccount: '',
      code: p.noi_dung ?? null, content: `${p.noi_dung || ''} chuyen tien`, transferType: 'in', description: 'NGUYEN VAN A chuyen tien',
      transferAmount: p.con_lai, accumulated: 0, referenceCode: 'FT' + soGd });
    const ts = String(Math.floor(Date.now() / 1000));
    return goi('POST', '/sepay/webhook', undefined, null, { headers: { 'Content-Type': 'application/json', 'X-SePay-Timestamp': ts, 'X-SePay-Signature': kySepay(tho, ts) }, tho });
  };
  const baoCua = async (phienId) => (await db.queryOne(`SELECT s.id, s.ket_qua FROM pos_payos_su_kien s JOIN pos_phien_thanh_toan p ON p.ma_payos = s.ma_payos
    WHERE p.id = ? ORDER BY s.id DESC LIMIT 1`, [phienId])) || {};
  const phienMuon = async () => {   // phiên QUẦY, QR hết hạn rồi tiền SePay mới về → chua_khop (ĐỎ, có nút xác nhận tay)
    const p = (await taoPhien()).j.phien || {};
    await luiPhien(p.id);
    await guiSepay(p);
    return { p, s: await baoCua(p.id) };
  };
  const chen = async (khoa, maPayos, soTien, ketQua, lyDo, luc = getNow()) => Number((await db.run(
    'INSERT INTO pos_payos_su_kien (khoa, ma_payos, so_tien, ket_qua, ly_do, du_lieu, luc) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [khoa, maPayos, soTien, ketQua, lyDo, '{}', luc])).lastInsertRowid);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] nút "Đã xử lý" / "Mở lại" — chủ quán + PIN, chỉ ghi nhận, sổ chỉ thêm');
  const v = {};
  await chay('A', async () => {
    const m1 = await phienMuon();
    v.p1 = m1.p; v.s1 = m1.s.id;
    const hom = getToday();
    const truoc = { ngay: await doiSoat('ngay', hom), tuan: await doiSoat('tuan', hom), thang: await doiSoat('thang', hom) };
    v.truoc = truoc;
    const d0 = dongCua(truoc.ngay, v.s1);
    k('A1 phiên quầy, tiền SePay về sau hết hạn (webhook thật) → dòng CK ở ĐỎ, có su_kien = mã báo, có nút xác nhận tay',
      m1.s.ket_qua === 'chua_khop' && d0.nhom === 'do' && d0.l?.su_kien === v.s1 && d0.l?.xac_nhan_tay === v.p1.id && truoc.ngay.ket_qua === 'DO',
      `${m1.s.ket_qua} · nhóm ${d0.nhom} · ${JSON.stringify(d0.l)?.slice(0, 160)}`);

    await caChan('A4a sai PIN', () => xuLy(v.s1, { pin: '1111' }), 400, 'PIN_CHU_QUAN_SAI');
    await moKhoaPin();
    await caChan('A4b thiếu ghi chú', () => xuLy(v.s1, { ghi_chu: undefined }), 400, 'CAN_LY_DO');
    await caChan('A4c ghi chú "  ab " (dưới 3 ký tự sau khi cắt trắng)', () => xuLy(v.s1, { ghi_chu: '  ab ' }), 400, 'CAN_LY_DO');
    await caChan('A4d cách xử lý lạ', () => xuLy(v.s1, { cach: 'xoa_dong' }), 400, 'TIEN_VE_CACH_SAI');
    await caChan('A4e thiếu cách xử lý', () => xuLy(v.s1, { cach: undefined }), 400, 'TIEN_VE_CACH_SAI');
    await caChan('A4f nhân viên (không có quyền Chỉnh số dư)', () => xuLy(v.s1, {}, tkNv), 403);
    await caChan('A4g quản lý (mặc định không có quyền Chỉnh số dư)', () => xuLy(v.s1, {}, tkQl), 403);
    await caChan('A4h thiếu PIN', () => xuLy(v.s1, { pin: undefined }), 400, 'PIN_CHU_QUAN_SAI');
    await caChan("A4i cách không phải chuỗi (['khac'])", () => xuLy(v.s1, { cach: ['khac'] }), 400, 'TIEN_VE_CACH_SAI');
    await moKhoaPin();

    const b0 = await bamTien();
    const r = await xuLy(v.s1);
    const b1 = await bamTien();
    k('A2a chủ quán + PIN đúng + ghi chú + cách → 201, sổ xử lý đúng 1 dòng của báo đó', la(r, 201) && Number(r.j.data?.id) > 0 && await soDongXL(v.s1) === 1,
      `${moTa(r)} · ${await soDongXL(v.s1)} dòng`);
    k('A3 dòng tiền gốc, phiên, đơn, ví, sổ ví y nguyên sau khi đánh dấu (băm 5 bảng)', b0 === b1);
    const sau = { ngay: await doiSoat('ngay', hom), tuan: await doiSoat('tuan', hom), thang: await doiSoat('thang', hom) };
    const d1 = dongCua(sau.ngay, v.s1);
    const xl = d1.l?.xu_ly || {};
    k('A2b dòng sang nhóm ĐÃ XỬ LÝ kèm người · lúc · cách · ghi chú; không còn ở ĐỎ; kết quả ngày hết ĐỎ vì nó',
      d1.nhom === 'da_xu_ly' && xl.nguoi === chu.username && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(xl.luc || '') && xl.cach === 'hoan_ngoai_may'
        && xl.cach_ten === 'Đã hoàn cho khách ngoài máy' && xl.ghi_chu === 'Đã chuyển trả khách qua VCB' && sau.ngay.so_luong?.do === truoc.ngay.so_luong?.do - 1
        && sau.ngay.so_luong?.da_xu_ly === 1 && sau.ngay.ket_qua === (sau.ngay.so_luong?.do > 0 ? 'DO' : 'XANH'),
      `nhóm ${d1.nhom} · ${JSON.stringify(xl)} · đỏ ${truoc.ngay.so_luong?.do} → ${sau.ngay.so_luong?.do}`);
    k('A2c danh sách cách xử lý do máy chủ trả (một nguồn cho màn): đúng 4 cách', JSON.stringify(Object.keys(sau.ngay.cach_xu_ly || {}))
      === '["hoan_ngoai_may","da_nap_tk","da_tao_don_tay","khac"]', JSON.stringify(sau.ngay.cach_xu_ly));
    k('A10a dòng ĐÃ XỬ LÝ không còn nút "Xác nhận tay → tạo đơn" (xac_nhan_tay)', d1.l && d1.l.xac_nhan_tay === undefined, JSON.stringify(d1.l)?.slice(0, 120));
    v.sau = sau;

    // E1 — ngày / tuần / tháng cùng số
    const nhomBa = (o) => ['ngay', 'tuan', 'thang'].map((x) => dongCua(o[x], v.s1).nhom).join();
    k('E1a ngày / tuần / tháng chứa ngày báo: CÙNG nhóm ở cả ba kỳ — trước ĐỎ, sau ĐÃ XỬ LÝ', nhomBa(truoc) === 'do,do,do' && nhomBa(sau) === 'da_xu_ly,da_xu_ly,da_xu_ly',
      `${nhomBa(truoc)} → ${nhomBa(sau)}`);
    k('E1b mọi số tiền của ba kỳ (két, CK, ví, điểm, hoàn…) giống hệt trước / sau đánh dấu',
      ['ngay', 'tuan', 'thang'].every((x) => JSON.stringify(truoc[x].tien) === JSON.stringify(sau[x].tien)));

    await caChan('A5a bấm "Đã xử lý" lần hai', () => xuLy(v.s1), 409, 'TIEN_VE_DA_XU_LY');
    const m2 = await phienMuon();
    let x2 = null;   // người 2: cả yêu cầu chạy trọn XEN GIỮA — sau khi người 1 đã qua mọi phần kiểm, ngay trước câu ghi của người 1
    chenDua = async () => { x2 = await xuLy(m2.s.id, { ghi_chu: 'người 2 ghi' }); };
    const x1 = await xuLy(m2.s.id, { ghi_chu: 'người 1 ghi' });
    const daChen = chenDua === null && x2 !== null;
    chenDua = null;
    const gc2 = (await db.query('SELECT ghi_chu FROM pos_tien_ve_xu_ly WHERE su_kien_id = ?', [m2.s.id]).catch(() => [])).map((x) => x.ghi_chu).join('|');
    k('A5b hai người cùng bấm "Đã xử lý" một dòng — người 2 ghi XEN GIỮA lúc người 1 đã kiểm xong và câu ghi của người 1 (chèn tất định) → người 2 201, người 1 409 TIEN_VE_DA_XU_LY, MỘT dòng sổ (của người 2)',
      daChen && la(x2, 201) && la(x1, 409, 'TIEN_VE_DA_XU_LY') && await soDongXL(m2.s.id) === 1 && gc2 === 'người 2 ghi',
      `chèn ${daChen} · người 1 ${moTa(x1)} / người 2 ${x2 && moTa(x2)} · ${await soDongXL(m2.s.id)} dòng · ${gc2}`);
    v.p2 = m2.p; v.s2 = m2.s.id;

    // A12 (Q3) — dòng đã xử lý chặn xác nhận tay tạo đơn
    const xn = () => goi('POST', `/pos/thanh-toan/phien/${v.p1.id}/xac-nhan-tay`, { ly_do: 'đã thấy sao kê' });
    const donTruoc = await so('SELECT COUNT(*) AS n FROM pos_orders');
    const c = await xn();
    k('A12a báo tiền về của phiên đã "Đã xử lý" → xác nhận tay tạo đơn bị chặn 409 TIEN_VE_DA_XU_LY, không có đơn',
      la(c, 409, 'TIEN_VE_DA_XU_LY') && await so('SELECT COUNT(*) AS n FROM pos_orders') === donTruoc && !(await db.queryOne('SELECT order_id FROM pos_phien_thanh_toan WHERE id = ?', [v.p1.id]))?.order_id,
      moTa(c));
    // A12c (LUAT §5) — chủ quán đánh dấu XEN GIỮA lúc bắt đầu xác nhận tay và lúc chốt: trigger ghi dòng "xu_ly" đúng lúc câu chốt phiên chạy (trong giao dịch
    // chốt) → kiểm lại TRONG giao dịch phải huỷ cả giao dịch: 409, không đơn, phiên không da_thu (dòng của trigger cùng rollback).
    const m4 = await phienMuon();
    await db.run(`CREATE TRIGGER thu_dsxl1_dua AFTER UPDATE OF trang_thai ON pos_phien_thanh_toan WHEN NEW.id = ${Number(m4.p.id)} AND NEW.trang_thai = 'da_thu'
      BEGIN INSERT INTO pos_tien_ve_xu_ly (su_kien_id, hanh_dong, cach, ghi_chu, nguoi, luc) VALUES (${Number(m4.s.id)}, 'xu_ly', 'hoan_ngoai_may', 'đánh dấu xen giữa', 'nguoi_khac', '2026-01-01T00:00:00'); END`);
    const dua = await goi('POST', `/pos/thanh-toan/phien/${m4.p.id}/xac-nhan-tay`, { ly_do: 'đã thấy sao kê' });
    await db.run('DROP TRIGGER IF EXISTS thu_dsxl1_dua');
    const p4 = await db.queryOne('SELECT trang_thai, order_id FROM pos_phien_thanh_toan WHERE id = ?', [m4.p.id]);
    k('A12c đánh dấu xen giữa lúc bắt đầu xác nhận tay và câu chốt (trigger trong giao dịch) → 409 TIEN_VE_DA_XU_LY, không đơn, phiên chưa chốt',
      m4.s.ket_qua === 'chua_khop' && la(dua, 409, 'TIEN_VE_DA_XU_LY') && !p4?.order_id && p4?.trang_thai !== 'da_thu' && await soDongXL(m4.s.id) === 0,
      `${m4.s.ket_qua} · ${moTa(dua)} · ${JSON.stringify(p4)} · ${await soDongXL(m4.s.id)} dòng`);
    // A12d — phiên đã "Đã xử lý" (A5b) mà món vừa hết hàng: xác nhận tay KHÔNG được đi nhánh hoàn tay (kho hỏng → máy hoàn vào ví / dòng HOÀN TIỀN TAY)
    // — khoản đã trả lại ngoài máy không được hoàn lần hai. Hết hàng thật: mọi lô của món tạm hết hạn, xong trả lại hạn cũ.
    const m5 = await phienMuon();   // đối chứng (K3): phiên CHƯA xử lý, cùng lúc hết hàng → nhánh hoàn tay chạy như cũ (A12d không xanh suông)
    const loCu = await db.query('SELECT id, han_dung FROM kho_lo WHERE san_pham_id = ?', [sp.id]);
    await db.run("UPDATE kho_lo SET han_dung = '2000-01-01' WHERE san_pham_id = ?", [sp.id]);
    const hh = await goi('POST', `/pos/thanh-toan/phien/${v.p2.id}/xac-nhan-tay`, { ly_do: 'đã thấy sao kê' });
    const hh5 = await goi('POST', `/pos/thanh-toan/phien/${m5.p.id}/xac-nhan-tay`, { ly_do: 'đã thấy sao kê' });
    for (const l of loCu) await db.run('UPDATE kho_lo SET han_dung = ? WHERE id = ?', [l.han_dung, l.id]);
    const p2 = await db.queryOne('SELECT trang_thai, order_id FROM pos_phien_thanh_toan WHERE id = ?', [v.p2.id]);
    const tay2 = await so('SELECT COUNT(*) AS n FROM pos_payos_su_kien WHERE khoa = ?', [`tay:${v.p2.id}`]);
    k('A12d phiên đã "Đã xử lý" + món hết hàng → xác nhận tay 409 TIEN_VE_DA_XU_LY, KHÔNG hoàn tay (không dòng tay:<phiên>), phiên không sang loi, không đơn',
      loCu.length > 0 && la(hh, 409, 'TIEN_VE_DA_XU_LY') && tay2 === 0 && p2?.trang_thai !== 'loi' && !p2?.order_id,
      `lô ${loCu.length} · ${moTa(hh)} · tay ${tay2} · ${JSON.stringify(p2)}`);
    k('A12e (K5 · đối chứng A12d) phiên CHƯA xử lý + món hết hàng → 400 HET_HANG, nhánh hoàn tay chạy như cũ (dòng tay:<phiên> HOÀN TIỀN TAY)',
      la(hh5, 400, 'HET_HANG') && Number(hh5.j.hoan?.hoan_tay) === Number(m5.p.con_lai) && await so('SELECT COUNT(*) AS n FROM pos_payos_su_kien WHERE khoa = ?', [`tay:${m5.p.id}`]) === 1,
      `${moTa(hh5)} · ${JSON.stringify(hh5.j.hoan)}`);

    // A6 — mở lại
    await caChan('A6a mở lại sai PIN', () => moLai(v.s1, { pin: '1111' }), 400, 'PIN_CHU_QUAN_SAI');
    await moKhoaPin();
    await caChan('A6b mở lại thiếu ghi chú', () => moLai(v.s1, { ghi_chu: ' ' }), 400, 'CAN_LY_DO');
    await caChan('A6c nhân viên mở lại', () => moLai(v.s1, {}, tkNv), 403);
    await caChan('A6d hành động lạ', () => moLai(v.s1, { hanh_dong: 'xoa' }), 400, 'TIEN_VE_HANH_DONG_SAI');
    const ml = await moLai(v.s1, { ghi_chu: '  Đánh dấu nhầm — khách chưa nhận ' + 'x'.repeat(250) + '  ' });   // 282 ký tự sau khi cắt trắng
    const sauMo = await doiSoat('ngay', hom);
    const d2 = dongCua(sauMo, v.s1);
    const so2 = await db.query('SELECT hanh_dong FROM pos_tien_ve_xu_ly WHERE su_kien_id = ? ORDER BY id', [v.s1]).catch(() => []);
    const lucMo = (await db.queryOne("SELECT luc FROM pos_tien_ve_xu_ly WHERE su_kien_id = ? AND hanh_dong = 'mo_lai'", [v.s1]).catch(() => null))?.luc || 'chưa-có';
    k('A6e mở lại (PIN + ghi chú) → 201; dòng về ĐỎ, mô tả "mở lại bởi <người> lúc <giờ của dòng mở lại>: <lý do>"; sổ 2 dòng xu_ly, mo_lai; nút xác nhận tay trở lại (A10b)',
      la(ml, 201) && d2.nhom === 'do' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(lucMo)
        && d2.l?.mo_ta.includes(`mở lại bởi ${chu.username} lúc ${lucMo}: Đánh dấu nhầm — khách chưa nhận`)
        && so2.map((x) => x.hanh_dong).join() === 'xu_ly,mo_lai' && d2.l?.xac_nhan_tay === v.p1.id && d2.l?.xu_ly === undefined,
      `${moTa(ml)} · nhóm ${d2.nhom} · ${so2.map((x) => x.hanh_dong).join()} · ${d2.l?.mo_ta?.slice(-90)}`);
    const gcMo = (await db.queryOne("SELECT ghi_chu FROM pos_tien_ve_xu_ly WHERE su_kien_id = ? AND hanh_dong = 'mo_lai'", [v.s1]).catch(() => null))?.ghi_chu || '';
    k('A6h ghi chú dài (282 ký tự sau khi cắt trắng) → lưu ĐÚNG 200 ký tự đầu, không còn khoảng trắng đầu',
      gcMo.length === 200 && gcMo.startsWith('Đánh dấu nhầm — khách chưa nhận x'), `${gcMo.length} ký tự · "${gcMo.slice(0, 40)}"`);
    await caChan('A6f mở lại dòng CHƯA xử lý', () => moLai(v.s1), 409, 'TIEN_VE_CHUA_XU_LY');
    const xn2 = await xn();
    k('A12b (K5) đã mở lại → xác nhận tay tạo đơn chạy như cũ (200, phiên có đơn)', la(xn2, 200)
      && !!(await db.queryOne('SELECT order_id FROM pos_phien_thanh_toan WHERE id = ?', [v.p1.id]))?.order_id, moTa(xn2));
    const lai = await xuLy(v.s1, { cach: 'da_tao_don_tay', ghi_chu: '  abc  ' });   // ghi chú ĐÚNG 3 ký tự sau khi cắt trắng (ngưỡng — A4j)
    const d3 = dongCua(await doiSoat('ngay', hom), v.s1);
    k('A6g (K5) đánh dấu lại sau mở lại được — cả dòng CẦN XEM (đã xác nhận tay) — sổ 3 dòng, nhóm ĐÃ XỬ LÝ',
      la(lai, 201) && await soDongXL(v.s1) === 3 && d3.nhom === 'da_xu_ly' && d3.l?.xu_ly?.cach === 'da_tao_don_tay', `${moTa(lai)} · ${d3.nhom}`);
    k('A4j (K3 ngưỡng · cặp với A4c "  ab ") ghi chú ĐÚNG 3 ký tự sau khi cắt trắng → nhận 201, lưu "abc"',
      la(lai, 201) && d3.l?.xu_ly?.ghi_chu === 'abc', `${moTa(lai)} · "${d3.l?.xu_ly?.ghi_chu}"`);

    // A7 — chỉ dòng CK
    const p3 = (await taoPhien()).j.phien || {};
    await guiSepay(p3);
    const s3 = await baoCua(p3.id);
    v.p3 = p3; v.s3 = s3.id;
    await caChan(`A7a báo đã khớp đơn (ket_qua ${s3.ket_qua}) không phải dòng tiền về không tạo đơn`, () => xuLy(s3.id), 404, 'TIEN_VE_KHONG_CO');
    await caChan('A7b mã báo không có', () => xuLy(99999999), 404, 'TIEN_VE_KHONG_CO');
    await caChan('A7c mã báo không phải số', () => xuLy('abc'), 404, 'TIEN_VE_KHONG_CO');

    // A8 — mọi nguồn dòng CK
    const nguon = [
      ['payOS chua_khop', await chen('900001:REF-DSXL', 900001, 15000, 'chua_khop', 'tiền về sau khi QR hết hạn'), 'do', /^payOS mã 900001/],
      ['Tingee chua_khop', await chen('tingee:GD-DSXL-A', 900003, 16000, 'chua_khop', 'tiền về sau khi QR hết hạn'), 'do', /^Tingee giao dịch GD-DSXL-A/],
      ['Tingee khong_phien', await chen('tingee:GD-DSXL-B', null, 17000, 'khong_phien', 'khách sửa nội dung'), 'can_xem', /^Tingee giao dịch GD-DSXL-B/],
      ['tay:<phiên> HOÀN TIỀN TAY', await chen('tay:900002', 900002, 18000, 'chua_khop', 'Hết hàng: Trà — xác nhận tay, không tạo được đơn — khách chưa có tài khoản: HOÀN TIỀN TAY 18000'), 'do', /HOÀN TIỀN TAY/],
    ];
    const kq8 = await doiSoat('ngay', hom);
    for (const [ten, id, nhom, mau] of nguon) {
      const d = dongCua(kq8, id);
      k(`A8a ${ten} → nhóm ${nhom}, có su_kien`, d.nhom === nhom && d.l?.su_kien === id && mau.test(d.l.mo_ta), `${d.nhom} · ${d.l?.mo_ta?.slice(0, 80)}`);
    }
    const ra8 = [];
    for (const [, id] of nguon) ra8.push((await xuLy(id, { cach: 'khac', ghi_chu: 'đã đối chiếu sao kê' })).status);
    const kq8b = await doiSoat('ngay', hom);
    k('A8b đánh dấu được dòng của MỌI nguồn (payOS · Tingee · tay:, cả CẦN XEM) → tất cả vào ĐÃ XỬ LÝ',
      ra8.join() === '201,201,201,201' && nguon.every(([, id]) => dongCua(kq8b, id).nhom === 'da_xu_ly'), `${ra8.join()} · ${nguon.map(([, id]) => dongCua(kq8b, id).nhom).join()}`);

    // A9 — dòng "phiên ghi tiền vượt" không có nút
    const ngayVuot = '2027-05-01';
    await chen(`${p3.id}:VUOT-DSXL`, p3.ma_payos ?? p3.id, p3.con_lai, 'vao_vi', 'thử dòng vượt', `${ngayVuot}T10:00:00`);
    const kq9 = await doiSoat('ngay', ngayVuot);
    const vuot = (kq9.do || []).find((l) => l.bat_bien === 'CK' && l.mo_ta.startsWith(`phiên #${p3.id} `));
    k('A9 dòng ĐỎ "phiên ghi tiền vượt số khoản" KHÔNG có su_kien (không nút Đã xử lý — Q5)', !!vuot && vuot.su_kien === undefined, JSON.stringify(vuot)?.slice(0, 160));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] "Đã nạp vào tài khoản khách" khi máy đã tự cộng ví — chỉ ghi nhận, không cộng lần hai');
  await chay('B', async () => {
    const sdt = '0952777001';
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách B1', getNow()]);
    const nap = await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: 40000 });
    const id = await chen('sepay:VAOVI-DSXL', null, 20000, 'vao_vi', `tiền về sau khi QR hết hạn — đã cộng vào tài khoản ${sdt} (phiên #900004)`);
    const t = [await so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [sdt]), await so('SELECT COUNT(*) AS n FROM pos_balance_transactions')];
    const r = await xuLy(id, { cach: 'da_nap_tk', ghi_chu: 'máy đã tự cộng 20.000 vào ví' });
    const s = [await so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [sdt]), await so('SELECT COUNT(*) AS n FROM pos_balance_transactions')];
    k('B1 dòng vao_vi (CẦN XEM) đánh dấu "Đã nạp vào tài khoản khách" → 201; số dư ví 40.000 và số dòng sổ ví KHÔNG đổi',
      la(nap, 200) && la(r, 201) && t.join() === s.join() && s[0] === 40000, `${moTa(r)} · ${t.join()} → ${s.join()}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] ô "điểm trừ" tách: trừ do huỷ / hoàn đơn · trừ do đổi quà (tổng không đổi)');
  await chay('C', async () => {
    const sdt = '0952777002', luc = '2027-03-10T10:00:00';
    const dong = (loai, diem, donId) => db.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, reason, created_by, created_at)
      VALUES (?, ?, ?, ?, 'DSXL_C1', 'thu', ?)`, [sdt, loai, diem, donId, luc]);
    await dong('earn', 30, 990001); await dong('adjust', -5, 990001); await dong('redeem', -20, null);
    const th = await doiSoat('thang', '2027-03-15');
    const dm = th.tien?.diem || {};
    k('C1 tháng 03.2027: huỷ đơn 5 điểm + đổi quà 20 điểm → trừ do huỷ / hoàn 5 · trừ do đổi quà 20 · tổng trừ 25 · cộng 30 (số tính tay)',
      dm.tru_huy === 5 && dm.tru_doi_qua === 20 && dm.tru === 25 && dm.cong === 30, JSON.stringify(dm));
    const ds = doc(MAY_CHU, 'utils', 'doiSoat.js');
    k('C3 doiSoat.js: chú thích cũ "chủ quán chốt giữ floor(total/per)" đã sửa (I8 tính theo tiền thật — DIEM-THAT-1)',
      ds.length > 0 && !ds.includes('giữ floor(total/per)') && /D2 = I8[^\n]*DIEM-THAT-1/.test(ds));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A11 · C2] màn Đối soát — VẼ THẬT DoiSoat.jsx (esbuild + React, dữ liệu giả)');
  await chay('A11', async () => {
    const M = await veMan();
    if (M.loi) k('A11 dựng màn', false, M.loi);
    const NUT_XL = '>Đã xử lý</button>', NUT_ML = '>Mở lại</button>', PIN = 'type="password" placeholder="PIN chủ quán"';
    const h0 = M.ve([[null, [KQ_MAN()]]]);
    k('A11a nhóm thứ tư "ĐÃ XỬ LÝ" vẽ dòng da_xu_ly', h0.includes('ĐÃ XỬ LÝ — ') && h0.includes('dòng đã xử lý (báo #6)'), h0.slice(0, 160));
    k('A11b dòng đã xử lý vẽ "Đã xử lý bởi <người> lúc <giờ> — <cách> — <ghi chú>" (chữ từ máy chủ)',
      h0.includes('Đã xử lý bởi chu_thu lúc 2026-12-19 10:00:00 — Cách thử Z — ghi chú thử Q'));
    k('A11c đủ quyền: đúng MỘT nút "Đã xử lý" (dòng có su_kien) + MỘT nút "Mở lại" (dòng đã xử lý); dòng "ghi tiền vượt" không nút; chưa mở hàng nhập',
      dem(h0, NUT_XL) === 1 && dem(h0, NUT_ML) === 1 && h0.indexOf(NUT_XL) > h0.indexOf('báo #5') && h0.indexOf(NUT_XL) < h0.indexOf('phiên #9') && !h0.includes(PIN),
      `Đã xử lý ×${dem(h0, NUT_XL)} · Mở lại ×${dem(h0, NUT_ML)} · PIN ${h0.includes(PIN)}`);
    const h1 = M.ve([[null, [KQ_MAN()]]], ['view_reports', 'xac_nhan_ck_tay']);
    k('A11e không có quyền Chỉnh số dư (có xem báo cáo + xác nhận tay): không nút Đã xử lý / Mở lại, chữ "Đã xử lý bởi…" vẫn hiện',
      dem(h1, NUT_XL) === 0 && dem(h1, NUT_ML) === 0 && h1.includes('Đã xử lý bởi chu_thu'), `Đã xử lý ×${dem(h1, NUT_XL)} · Mở lại ×${dem(h1, NUT_ML)}`);
    const mo = (xl) => M.ve([[null, [KQ_MAN(), { cach: '', ghi_chu: '', pin: '', ...xl }]]]);
    const h2 = mo({ su_kien: 5, hanh_dong: 'xu_ly' });
    const viTri = h2.indexOf(PIN);
    k('A11f bấm "Đã xử lý" dòng báo #5: hàng nhập NGAY dưới dòng đó — chọn cách từ kq.cach_xu_ly (máy chủ) + ô PIN kiểu password',
      dem(h2, PIN) === 1 && viTri > h2.indexOf('báo #5') && viTri < h2.indexOf('phiên #9') && h2.includes('>Cách thử X</option>') && h2.includes('>Cách thử Y</option>'),
      `PIN ×${dem(h2, PIN)} · vị trí ${viTri} · cách X ${h2.includes('>Cách thử X</option>')}`);
    const h3 = mo({ su_kien: 99, hanh_dong: 'xu_ly' }), h4 = mo({ su_kien: 6, hanh_dong: 'mo_lai' });
    k('A11g hàng nhập chỉ ở dòng đang bấm (báo khác → không hiện); "Mở lại" có ô PIN, KHÔNG có ô chọn cách',
      !h3.includes(PIN) && dem(h4, PIN) === 1 && h4.indexOf(PIN) > h4.indexOf('báo #6') && !h4.includes('<select'), `báo khác PIN ${h3.includes(PIN)} · mở lại select ${h4.includes('<select')}`);
    const than = M.mod.thanXuLy ? [M.mod.thanXuLy({ su_kien: 5, hanh_dong: 'xu_ly', cach: 'khac', ghi_chu: 'gc', pin: '8642' }),
      M.mod.thanXuLy({ su_kien: 6, hanh_dong: 'mo_lai', cach: 'khac', ghi_chu: 'lý do', pin: '1357' })] : [];
    k('A11d thân gửi /reports/doi-soat/xu-ly mang mã báo, hành động, cách (chỉ khi xu_ly), ghi chú, PIN gõ vào',
      JSON.stringify(than) === '[{"su_kien_id":5,"hanh_dong":"xu_ly","cach":"khac","ghi_chu":"gc","pin":"8642"},{"su_kien_id":6,"hanh_dong":"mo_lai","ghi_chu":"lý do","pin":"1357"}]',
      JSON.stringify(than));
    // Soát vòng 2: BẤM thật onClick của nút trong lượt vẽ — màn đặt gì vào hàng nhập, nút Ghi gửi gì tới đâu.
    M.ve([[null, [KQ_MAN()]]]);
    const bXl = M.bam('Đã xử lý'), bMl = M.bam('Mở lại');
    const moHang = (b) => JSON.stringify(b?.dat.find((x) => x && typeof x === 'object') ?? null);
    k('A11h bấm "Đã xử lý" (báo #5) → mở hàng nhập {su_kien 5, xu_ly, trống}; bấm "Mở lại" (báo #6) → {su_kien 6, mo_lai, trống}',
      moHang(bXl) === '{"su_kien":5,"hanh_dong":"xu_ly","cach":"","ghi_chu":"","pin":""}' && moHang(bMl) === '{"su_kien":6,"hanh_dong":"mo_lai","cach":"","ghi_chu":"","pin":""}',
      `${moHang(bXl)} / ${moHang(bMl)}`);
    const gui = (xl) => { mo(xl); return JSON.stringify(M.bam('Ghi')?.goi ?? null); };
    const gXl = gui({ su_kien: 5, hanh_dong: 'xu_ly', cach: 'cach_x', ghi_chu: 'gc thử', pin: '8642' });
    const gMl = gui({ su_kien: 6, hanh_dong: 'mo_lai', cach: 'cach_x', ghi_chu: 'lý do thử', pin: '1357' });
    k('A11i bấm "Ghi" → MỘT lời gọi api.post("/reports/doi-soat/xu-ly", thân đúng hàng nhập); mở lại không gửi cách',
      gXl === '[["post","/reports/doi-soat/xu-ly",{"su_kien_id":5,"hanh_dong":"xu_ly","cach":"cach_x","ghi_chu":"gc thử","pin":"8642"}]]'
        && gMl === '[["post","/reports/doi-soat/xu-ly",{"su_kien_id":6,"hanh_dong":"mo_lai","ghi_chu":"lý do thử","pin":"1357"}]]', `${gXl} / ${gMl}`);
    // Soát vòng 3: ô nhập quyết định nút Ghi gửi gì — gõ vào từng ô, xem màn đặt đúng trường đó, giữ nguyên các trường khác.
    const xep = (o) => JSON.stringify(o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).sort()) : o ?? null);
    const goO = (chon, gt) => { mo({ su_kien: 5, hanh_dong: 'xu_ly' }); return xep((M.go(chon, gt) || []).find((x) => x && typeof x === 'object')); };
    const oCach = goO((x) => x.t === 'select' && [].concat(x.p.children)[0]?.props?.children === '— Cách đã xử lý —', 'cach_y');
    const oGhi = goO((x) => x.t === 'input' && x.p.placeholder === 'Ghi chú (đã trả khách thế nào…)', 'gc mới');
    const oPin = goO((x) => x.t === 'input' && x.p.placeholder === 'PIN chủ quán', '2468');
    const hang = (them) => xep({ su_kien: 5, hanh_dong: 'xu_ly', cach: '', ghi_chu: '', pin: '', ...them });
    k('A11j hàng nhập: chọn cách → chỉ đổi `cach`; gõ ghi chú → chỉ đổi `ghi_chu`; gõ PIN → chỉ đổi `pin`',
      oCach === hang({ cach: 'cach_y' }) && oGhi === hang({ ghi_chu: 'gc mới' }) && oPin === hang({ pin: '2468' }), `${oCach} / ${oGhi} / ${oPin}`);
    const ngu = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
    mo({ su_kien: 5, hanh_dong: 'xu_ly' });
    const thoi = M.bam('Thôi');
    const dongTra = async (tra) => { mo({ su_kien: 5, hanh_dong: 'xu_ly', cach: 'cach_x', ghi_chu: 'gc thử', pin: '8642' }); const b = M.bam('Ghi', tra); await ngu(); return b; };
    const ok = await dongTra('ok'), hong = await dongTra('loi');
    k('A11k "Thôi" → đóng hàng nhập (đặt null); "Ghi" máy chủ nhận → đóng hàng; máy chủ báo lỗi → GIỮ hàng nhập (không đặt null) để chủ quán sửa',
      JSON.stringify(thoi?.dat) === '[null]' && !!ok && ok.dat.includes(null) && !!hong && hong.goi.length === 1 && !hong.dat.includes(null),
      `Thôi ${JSON.stringify(thoi?.dat)} · ok ${ok?.dat.includes(null)} · lỗi ${hong?.dat.includes(null)} (${hong?.goi.length} lời gọi)`);
    const h5 = M.ve([[null, [KQ_MAN()]], ['ngay', ['thang']]]);
    k('C2 màn Đối soát tháng vẽ hai dòng: "trừ do huỷ / hoàn đơn 5" ← diem.tru_huy, "trừ do đổi quà 20" ← diem.tru_doi_qua',
      h5.includes('trừ do huỷ / hoàn đơn 5<') && h5.includes('trừ do đổi quà 20<'), h5.includes('LỖI VẼ') ? h5.slice(0, 200) : '');
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] P25 — đối soát ví không đẻ ví 0đ cho khách chưa có ví');
  await chay('D', async () => {
    const coVi = async (sdt) => !!(await db.queryOne('SELECT 1 AS c FROM pos_wallets WHERE phone = ?', [sdt]));
    const noTra = '0952777003', trang = '0952777004';
    await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, payment_method, notes, created_by, created_at)
      VALUES (?, 'debt_payment', 20000, 'cash', 'thu nợ', 'thu', ?)`, [noTra, getNow()]);
    const r1 = await goi('POST', `/pos/wallets/${noTra}/reconcile`), r2 = await goi('POST', `/pos/wallets/${trang}/reconcile`);
    k('D1 khách chỉ có nợ / khách chưa có gì → /wallets/:sdt/reconcile 200, KHÔNG tạo dòng pos_wallets',
      la(r1, 200) && la(r2, 200) && !(await coVi(noTra)) && !(await coVi(trang)), `${moTa(r1)} / ${moTa(r2)} · ví ${await coVi(noTra)} / ${await coVi(trang)}`);
    const bu = '0952777005';   // sổ trắng cộng về 0, chưa có ví
    for (const [loai, tien] of [['topup', 10000], ['adjust', -10000]]) {
      await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, thuong, qua, payment_method, notes, created_by, created_at)
        VALUES (?, ?, ?, 0, 0, 'cash', 'DSXL_D2', 'thu', ?)`, [bu, loai, tien, getNow()]);
    }
    const a1 = await goi('POST', '/pos/wallets/reconcile-all');
    const a2 = await goi('POST', '/pos/wallets/reconcile-all');
    k('D2 /reconcile-all: khách sổ = 0 không ví → không tạo ví; lần chạy thứ hai không "sửa" ví nào (fixed 0 — không đếm khách đó)',
      la(a1, 200) && la(a2, 200) && !(await coVi(bu)) && a2.j.fixed === 0, `${moTa(a1)} · ví ${await coVi(bu)} · lần 2 fixed ${a2.j.fixed}`);
    const lech = '0952777006', thieu = '0952777007';
    await goi('POST', '/pos/wallets/topup', { phone: lech, amount: 50000 });
    await db.run('UPDATE pos_wallets SET balance = 1 WHERE phone = ?', [lech]);
    await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, thuong, qua, payment_method, notes, created_by, created_at)
      VALUES (?, 'topup', 7000, 0, 0, 'cash', 'DSXL_D3', 'thu', ?)`, [thieu, getNow()]);
    const c1 = await goi('POST', `/pos/wallets/${lech}/reconcile`), c2 = await goi('POST', `/pos/wallets/${thieu}/reconcile`);
    k('D3 (K5) ví lệch → sửa về tổng sổ 50.000 như cũ; chưa có ví mà sổ 7.000 → vẫn tạo ví đúng 7.000 (Q4)',
      la(c1, 200) && la(c2, 200) && await so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [lech]) === 50000
        && await so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [thieu]) === 7000,
      `${moTa(c1)} / ${moTa(c2)} · ${await so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [lech])} / ${await so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [thieu])}`);
    // Soát vòng 2: từng vế của P25 — sổ tiền 0 nhưng ngăn thưởng / ngăn quà ≠ 0 vẫn là sổ lệch thật → tạo ví đúng số (Q4).
    const chiThuong = '0952777008', chiQua = '0952777009';
    for (const [sdt, thuong, qua] of [[chiThuong, 3000, 0], [chiQua, 0, 4000]]) {
      await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, thuong, qua, payment_method, notes, created_by, created_at)
        VALUES (?, 'adjust', 0, ?, ?, 'cash', 'DSXL_D4', 'thu', ?)`, [sdt, thuong, qua, getNow()]);
    }
    const e1 = await goi('POST', `/pos/wallets/${chiThuong}/reconcile`), e2 = await goi('POST', `/pos/wallets/${chiQua}/reconcile`);
    const vi1 = await db.queryOne('SELECT balance, thuong, qua FROM pos_wallets WHERE phone = ?', [chiThuong]);
    const vi2 = await db.queryOne('SELECT balance, thuong, qua FROM pos_wallets WHERE phone = ?', [chiQua]);
    k('D4 (K5) chưa có ví, sổ tiền 0 mà ngăn thưởng 3.000 / ngăn quà 4.000 → vẫn tạo ví (thưởng 3.000 · quà 4.000), không bị P25 bỏ qua',
      la(e1, 200) && la(e2, 200) && JSON.stringify(vi1) === '{"balance":0,"thuong":3000,"qua":0}' && JSON.stringify(vi2) === '{"balance":0,"thuong":0,"qua":4000}',
      `${moTa(e1)} / ${moTa(e2)} · ${JSON.stringify(vi1)} / ${JSON.stringify(vi2)}`);
    // Soát vòng 3: vế "chưa có ví" của P25 — khách CÓ ví mà sổ / thưởng / quà cộng về 0, số dư lưu trôi → vẫn sửa về 0 như cũ; chưa ví mà sổ ÂM → vẫn tạo ví âm.
    const viTroi = '0952777010', soAm = '0952777011';
    for (const [sdt, loai, tien] of [[viTroi, 'topup', 10000], [viTroi, 'adjust', -10000], [soAm, 'adjust', -3000]]) {
      await db.run(`INSERT INTO pos_balance_transactions (customer_phone, type, amount, thuong, qua, payment_method, notes, created_by, created_at)
        VALUES (?, ?, ?, 0, 0, 'cash', 'DSXL_D5', 'thu', ?)`, [sdt, loai, tien, getNow()]);
    }
    await db.run(`INSERT INTO pos_wallets (phone, balance, thuong, qua, total_topup, total_spent, created_at, updated_at) VALUES (?, 5000, 0, 0, 0, 0, ?, ?)`,
      [viTroi, getNow(), getNow()]);
    const f1 = await goi('POST', `/pos/wallets/${viTroi}/reconcile`), f2 = await goi('POST', `/pos/wallets/${soAm}/reconcile`);
    const soDu = async (sdt) => (await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance ?? null;
    k('D5 (K5) khách CÓ ví, sổ cộng về 0 mà số dư lưu 5.000 → sửa về 0 (trước 5.000 · sau 0); chưa có ví mà sổ −3.000 → vẫn tạo ví −3.000 (Q4)',
      la(f1, 200) && la(f2, 200) && Number(f1.j.balance_before) === 5000 && Number(f1.j.balance_after) === 0 && Number(await soDu(viTroi)) === 0
        && Number(await soDu(soAm)) === -3000, `${moTa(f1)} ${f1.j.balance_before} → ${f1.j.balance_after} · ví ${await soDu(viTroi)} / ${moTa(f2)} ví ${await soDu(soAm)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A13] sổ đã xử lý: không khôi phục bằng file sao lưu · ghi chú làm mờ khi khách xoá tài khoản (khuôn thu_KENH1b B3b/B3c)');
  await chay('A13', async () => {
    const bk = doc(MAY_CHU, 'routes', 'backup.js');
    const khong = (bk.match(/const BANG_KHONG_KHOI_PHUC = \[([\s\S]*?)\];/) || [])[1] || '';
    k('A13a pos_tien_ve_xu_ly nằm trong danh sách KHÔNG khôi phục bằng file (backup.js BANG_KHONG_KHOI_PHUC — sổ chỉ thêm)', khong.includes("'pos_tien_ve_xu_ly'"),
      khong.slice(-200));
    const xtk = doc(MAY_CHU, 'utils', 'xoaTaiKhoan.js');
    const chuTuDo = (xtk.match(/const CHU_TU_DO = \{([\s\S]*?)\n\};/) || [])[1] || '';
    k("A13b pos_tien_ve_xu_ly: ['ghi_chu'] nằm trong danh sách chữ tự do làm mờ khi khách xoá tài khoản (xoaTaiKhoan.js CHU_TU_DO)",
      /\bpos_tien_ve_xu_ly: \['ghi_chu'\]/.test(chuTuDo), chuTuDo.slice(-200));
  });

  sv.close();
}

main().catch((e) => { noiLai(); console.error('Bài thử sập:', e); hong++; }).finally(() => {
  noiLai();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* — */ }
  console.log(`\nDOISOAT-XULY-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
});
