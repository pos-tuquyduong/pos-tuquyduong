#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-IN-2 — tờ in phiếu kho mới: đầu phiếu, bảng cột, ô ký có tên in sẵn, mỗi liên một tờ A5 (A4 vẫn chọn được: mỗi liên một tờ, giãn theo khổ);
 *                 CHỈ phiếu nhận (PN) in Đơn giá + Thành tiền + Tổng — số của MÁY CHỦ, nhân viên không nhận số giá.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có ToInPhieu, máy chủ chưa trả thanh_tien / tong_thanh_tien).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_KHOIN2.js [--goc <bản sao kho>]
 *  [S] máy chủ thật: database.js + server/kho/duong.js + libsql trên file kho TẠM, JWT theo vai trò; phiếu tạo qua route thật (Lô số gắn ở traPhieu).
 *  [V] VẼ THẬT: esbuild gói XemPhieu.jsx (api + thongBaoKho thay bằng vỏ), React thật + react-dom/server vẽ ToInPhieu ra HTML, so chữ / thẻ.
 *  [C] đọc nguồn: portal lúc in, CSS in (ngắt trang, đầu bảng lặp, dòng không cắt), luật cũ của bảng chốt KiemKe giữ nguyên.
 *  Công cụ (esbuild, react) lấy ở client/node_modules của kho THẬT; mã nguồn lấy ở --goc (đột biến: viec/KHO-IN-2/dot_bien.py).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createRequire } = require('module');
const { pathToFileURL } = require('url');

const KHO_THAT = path.join(__dirname, '..');
const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : KHO_THAT;
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoin2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_khoin2_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
const js = JSON.stringify;
/** Mọi khoá ở mọi tầng của một phản hồi. */
const khoa = (x, ra = new Set()) => {
  if (Array.isArray(x)) x.forEach((v) => khoa(v, ra));
  else if (x && typeof x === 'object') for (const [kh, v] of Object.entries(x)) { ra.add(kh); khoa(v, ra); }
  return ra;
};

// ── [S] máy chủ thật ──
async function mayChu() {
  imLang();
  const express = require(path.join(KHO_THAT, 'node_modules', 'express'));
  const jwt = require(path.join(KHO_THAT, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  await db.initDatabase();
  const duongSX = require.resolve(path.join(GOC, 'server', 'utils', 'sxApi.js'));
  require.cache[duongSX].exports = { ...require(duongSX), isSxConfigured: () => false, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: async () => ({ ok: true }), inStockReturn: async () => ({ ok: true }), callSxApi: async () => ({ ok: true }) };
  const app = express();
  app.use(express.json());
  app.use('/api/pos/kho', require(path.join(GOC, 'server', 'kho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos/kho`;
  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const id = { chu: chu.id };
  for (const [ai, ten, vai] of [['ql', 'ql_thu', 'manager'], ['nv', 'nv_thu', 'staff']]) {
    id[ai] = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vai])).lastInsertRowid);
  }
  const the = Object.fromEntries(Object.entries(id).map(([a, v]) => [a, jwt.sign({ userId: v }, process.env.JWT_SECRET, { expiresIn: '1h' })]));
  const goi = async (ai, method, url, body) => {
    const r = await fetch(goc + url, { method, headers: { Authorization: 'Bearer ' + the[ai], ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? js(body) : undefined });
    let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
    return { ...j, status: r.status };
  };
  const nhom = Number((await db.run("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Khô', 1)")).lastInsertRowid);
  const themNL = async (ten, dvHien, heSo, gia) => Number((await db.run(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES (?, ?, ?, 'kg', ?, ?, ?, '2026-12-01T00:00:00')`, [ten, ten.toLowerCase(), nhom, dvHien, heSo, gia])).lastInsertRowid);
  const A = await themNL('Ý dĩ', 'g', 0.001, 370000);
  const B = await themNL('Táo đỏ', 'kg', 1, 200000);
  const C = await themNL('Nghệ', 'g', 0.001, 333333);
  // Số tính tay: 0,5 × 370.000 = 185.000 · 1,2 × 200.000 = 240.000 · 0,0015 × 333.333 = 499,9995 → 500 · tổng 425.500
  const pn = await goi('chu', 'POST', '/phieu-nhan', { ma_gui: 'pn1', ghi_chu: 'HĐ 55', dong: [{ nguyen_lieu_id: A, luong: 0.5, don_gia: 370000, han_dung: '2027-06-22' },
    { nguyen_lieu_id: B, luong: 1.2, don_gia: 200000 }, { nguyen_lieu_id: C, luong: 0.0015, don_gia: 333333 }] });
  const pn2 = await goi('chu', 'POST', '/phieu-nhan', { ma_gui: 'pn2', dong: [{ nguyen_lieu_id: A, luong: 0.1, don_gia: 370000 }, { nguyen_lieu_id: B, luong: 1, don_gia: null }] });
  const ps = await goi('chu', 'POST', '/phieu-phat-sinh', { ma_gui: 'ps1', su_co: 'hong', ghi_chu: 'Rơi vỡ', muc: [{ nguyen_lieu_id: A, luong: 0.1 }] });
  // PX hai lô: Kỷ tử nhận 2 lần × 0,2 kg; xuất 3 phần × 0,1 kg = 0,3 kg → BẮT BUỘC lấy cả hai lô (không phụ thuộc lô nào lấy trước). Chủ tạo → tự duyệt, lô đã trừ.
  const D = await themNL('Kỷ tử', 'g', 0.001, 90000);
  for (const maGui of ['pnD1', 'pnD2']) await goi('chu', 'POST', '/phieu-nhan', { ma_gui: maGui, dong: [{ nguyen_lieu_id: D, luong: 0.2, don_gia: 90000 }] });
  const spKt = Number((await db.run("INSERT INTO pos_products (code, name, category, price, is_active) VALUES ('KTU1', 'Trà kỷ tử', 'juice', 30000, 1)")).lastInsertRowid);
  const ct = await goi('chu', 'PUT', `/san-pham/${spKt}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: D, luong: 0.1 }] });
  const px = await goi('chu', 'POST', '/phieu-xuat', { ma_gui: 'px1', mon: [{ san_pham_id: spKt, so_phan: 3 }] });
  // Ô ký phiếu TỰ DUYỆT theo NGƯỜI TẠO: nhân viên TẠO phiếu nhận (luôn tự duyệt) · quản lý TẠO phiếu xuất (quản lý tự duyệt) — nguyên liệu riêng, không đụng số liệu ca khác
  const E = await themNL('Hoa cúc', 'g', 0.001, 500000);
  const pnTaoNv = await goi('nv', 'POST', '/phieu-nhan', { ma_gui: 'pnE1', dong: [{ nguyen_lieu_id: E, luong: 0.3 }] });
  const ctE = Number((await db.run("INSERT INTO pos_products (code, name, category, price, is_active) VALUES ('HCU1', 'Trà hoa cúc', 'juice', 30000, 1)")).lastInsertRowid);
  await goi('chu', 'PUT', `/san-pham/${ctE}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: E, luong: 0.1 }] });
  const pxTaoQl = await goi('ql', 'POST', '/phieu-xuat', { ma_gui: 'pxE1', mon: [{ san_pham_id: ctE, so_phan: 1 }] });
  const r = {
    pnTaoNv: await goi('chu', 'GET', `/phieu/${pnTaoNv.phieu?.id}`), pxTaoQl: await goi('chu', 'GET', `/phieu/${pxTaoQl.phieu?.id}`),
    ct, px, pxChu: await goi('chu', 'GET', `/phieu/${px.phieu?.id}`), pxNv: await goi('nv', 'GET', `/phieu/${px.phieu?.id}`),
    pn, pnChu: await goi('chu', 'GET', `/phieu/${pn.phieu?.id}`), pnQl: await goi('ql', 'GET', `/phieu/${pn.phieu?.id}`), pnNv: await goi('nv', 'GET', `/phieu/${pn.phieu?.id}`),
    pn2Ql: await goi('ql', 'GET', `/phieu/${pn2.phieu?.id}`), psQl: await goi('ql', 'GET', `/phieu/${ps.phieu?.id}`), psNv: await goi('nv', 'GET', `/phieu/${ps.phieu?.id}`),
    tenChu: chu.username,
  };
  sv.close();
  noiLai();
  return r;
}

// ── [V] gói XemPhieu.jsx, React thật ──
async function goiXemPhieu() {
  const can = createRequire(path.join(KHO_THAT, 'client', 'package.json'));
  const esbuild = can('esbuild');
  const VO_MAU = /(?:^|[\\/])(utils[\\/]api|thongBaoKho)(\.jsx?)?$/;
  const kq = await esbuild.build({
    stdin: { contents: `export * from ${js(path.join(GOC, 'client', 'src', 'pages', 'Kho', 'XemPhieu.jsx'))};
      export { PHIEU_MAU } from ${js(path.join(GOC, 'client', 'src', 'utils', 'inPhieu.js'))};`, resolveDir: path.join(KHO_THAT, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', packages: 'external', logLevel: 'silent',
    loader: { '.css': 'empty' }, define: { 'import.meta.env': '{}' },
    plugins: [{ name: 'vo-khoin2', setup(b) { b.onResolve({ filter: VO_MAU }, (a) => ({ path: `vo:${a.path.match(VO_MAU)[1].split(/[\\/]/).pop()}`, external: true })); } }],
  });
  const nghe = { addEventListener() {}, removeEventListener() {} };
  globalThis.window = globalThis.window || { ...nghe, print() {}, location: { pathname: '/', href: '' }, innerWidth: 390, innerHeight: 844 };
  globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
  const VO = { api: { api: {} }, thongBaoKho: { baoXong() {}, baoLoiTu() {}, baoLoi() {}, lyDoLoi: () => '' } };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, (ten) => (ten.startsWith('vo:') ? VO[ten.slice(3)] : can(ten)));
  return { M: mo.exports, React: can('react'), Sv: can('react-dom/server') };
}

const chu = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const dem = (s, x) => s.split(x).length - 1;
/** Bảng thứ n của tờ (n từ 0): { th: [...], dong: [[ô...]] }. */
const bang = (html, n = 0) => {
  const t = (html.match(/<table[\s\S]*?<\/table>/g) || [])[n] || '';
  const o = (s, the) => [...s.matchAll(new RegExp(`<${the}[^>]*>([\\s\\S]*?)</${the}>|<${the}[^>]*/>`, 'g'))].map((m) => chu(m[1] || ''));
  return { th: o(t, 'th'), dong: [...t.replace(/<thead[\s\S]*?<\/thead>/, '').matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => o(m[1], 'td')), coThead: /<thead>/.test(t) };
};
/** Ô ký: [[vai, tên in sẵn]] của liên đầu, theo đúng khuôn (ký, ghi rõ họ tên) → chỗ ký → vai → tên. */
const oKy = (html) => [...html.split('kho-lien')[1]?.matchAll(/\(ký, ghi rõ họ tên\)<\/i><div class="kho-to-cho"><\/div><b>([^<]*)<\/b><span>([^<]*)<\/span>/g) || []].map((m) => [m[1], m[2]]);

async function main() {
  console.log('THỬ KHO-IN-2 — tờ in phiếu kho mới');
  const S = await mayChu();
  const giaTay = { 'Ý dĩ': 185000, 'Táo đỏ': 240000, 'Nghệ': 500 };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] Máy chủ: phiếu nhận trả thành tiền + tổng (số tính tay), nhân viên không nhận');
  const dongChu = S.pnChu.dong || [];
  k('S0 tạo phiếu nhận / đọc phiếu → 200', S.pn.status === 200 && S.pnChu.status === 200 && S.psQl.status === 200, `${S.pn.status} ${S.pn.error || ''} / ${S.pnChu.status} / ${S.psQl.status}`);
  k('S1 thành tiền từng dòng = lượng lưu × đơn giá, làm tròn đồng (185.000 · 240.000 · 0,0015 × 333.333 = 499,9995 → 500)',
    dongChu.length === 3 && dongChu.every((d) => d.thanh_tien === giaTay[d.ten]), js(dongChu.map((d) => [d.ten, d.thanh_tien])));
  k('S2 tổng = 425.500 = cộng đúng các dòng in trên giấy', S.pnChu.phieu?.tong_thanh_tien === 425500, js(S.pnChu.phieu?.tong_thanh_tien));
  k('S2b đơn vị của đơn giá = đơn vị lưu (đ / kg)', dongChu.length === 3 && dongChu.every((d) => d.don_vi_gia === 'kg'), js(dongChu.map((d) => d.don_vi_gia)));
  const d2 = S.pn2Ql.dong || [];
  k('S3 dòng chưa có giá → thành tiền null; tổng null (không bịa tổng thiếu); dòng có giá vẫn 37.000; quản lý vẫn nhận khoá tổng',
    d2.length === 2 && d2[0].thanh_tien === 37000 && d2[1].thanh_tien === null && 'tong_thanh_tien' in (S.pn2Ql.phieu || {}) && S.pn2Ql.phieu.tong_thanh_tien === null, js([d2.map((d) => d.thanh_tien), S.pn2Ql.phieu?.tong_thanh_tien]));
  const kNv = khoa(S.pnNv);
  k('S4 nhân viên đọc phiếu nhận: KHÔNG có thanh_tien / tong_thanh_tien / don_gia / don_vi_gia (boGia gỡ khoá mới)', S.pnNv.status === 200 && !['thanh_tien', 'tong_thanh_tien', 'don_gia', 'don_vi_gia'].some((x) => kNv.has(x)),
    [...kNv].filter((x) => /gia|tien/.test(x)).join(','));
  k('S4b nhân viên đọc phiếu phát sinh: không khoá giá nào', S.psNv.status === 200 && !['thanh_tien', 'tong_thanh_tien', 'don_gia', 'gia_von'].some((x) => khoa(S.psNv).has(x)));
  k('S5 (K5) quản lý vẫn thấy don_gia như cũ; phiếu PHÁT SINH không có thanh_tien / tong_thanh_tien (chỉ phiếu nhận)', khoa(S.pnQl).has('don_gia')
    && khoa(S.psQl).has('don_gia') && !khoa(S.psQl).has('thanh_tien') && !khoa(S.psQl).has('tong_thanh_tien'), [...khoa(S.psQl)].filter((x) => /gia|tien/.test(x)).join(','));
  k('S5b (K5) Lô số vẫn gắn ở phiếu nhận (traPhieu)', dongChu.some((d) => d.so_lo != null), js(dongChu.map((d) => d.so_lo)));
  const ktTong = (dl) => (dl.tong || []).find((t) => t.ten === 'Kỷ tử');
  const loKt = (dl) => js((ktTong(dl)?.lo || []).map((l) => l.so_lo));
  k('S6 phiếu xuất pha chế đã duyệt: dòng Tổng cần lấy mang số lô máy chủ ĐÃ trừ (Kỷ tử 0,3 kg từ hai lô 0,2 kg → lô 1, 2) — cho chủ lẫn nhân viên (lô không phải giá)',
    S.ct.status === 200 && S.px.status === 200 && S.pxChu.phieu?.trang_thai === 'da_duyet' && loKt(S.pxChu) === js([1, 2]) && loKt(S.pxNv) === js([1, 2]),
    `${S.ct.status}/${S.px.status} ${S.px.error || ''} ${S.pxChu.phieu?.trang_thai} ${js(ktTong(S.pxChu))}`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[V] Vẽ thật ToInPhieu (React + react-dom/server)');
  let V = null;
  try { V = await goiXemPhieu(); } catch (e) { k('V0 gói XemPhieu.jsx được', false, e.message.slice(0, 200)); }
  const coTo = !!V && typeof V.M.ToInPhieu === 'function';
  k('V0 XemPhieu.jsx xuất ToInPhieu (tờ in)', coTo, V ? Object.keys(V.M).join(',') : 'không gói được');
  const CD = { store_name: 'QUÁN THỬ KHO', store_address: '12 Phố Thử' };
  const ve = (dl, kho = 'a5', ban = 1, caiDat = CD) => { if (!coTo) return ''; try { return V.Sv.renderToStaticMarkup(V.React.createElement(V.M.ToInPhieu, { dl, caiDat, kho, ban })); } catch (e) { return 'LỖI VẼ ' + e.message; } };
  const P = (them) => ({ id: 9, trang_thai: 'da_duyet', nguoi_tao: 'nv_lap', tao_luc: '2026-12-23T07:30:00', nguoi_duyet: 'ql_duyet', duyet_luc: '2026-12-23T07:31:00', so_lan_in: 1, ...them });
  const DH = { phieu: P({ loai: 'DH', so_phieu: 'DH-261223-001', tong_uoc_tinh: 60000, ghi_chu: 'Gọi cô Hoa' }), tong: [], theo_mon: [], con_lai: null,
    dong: [{ id: 1, ten: 'Táo đỏ', loai: 'dat', luong_hien: 2, don_vi: 'kg', don_gia: 30000 }, { id: 2, ten: 'Kỷ tử', loai: 'dat', luong_hien: 300, don_vi: 'g', don_gia: 90000 }] };
  const KK = { phieu: P({ loai: 'KK', so_phieu: 'KK-261223-001', ly_do: 'Kiểm cuối ngày' }), tong: [], theo_mon: [],
    dong: [{ id: 1, ten: 'Cam', loai: 'kiem_ke', tang: false, luong_hien: 200, don_vi: 'g', don_gia: 30000, so_lo: 2, han_dung: '2026-12-30T23:59:59' }] };
  const PX = { phieu: P({ loai: 'PX', so_phieu: 'PX-261223-004' }),
    tong: [{ nguyen_lieu_id: 1, ten: 'Phổ nhĩ', luong_hien: 240, don_vi: 'g', don_gia: 900000 }, { nguyen_lieu_id: 2, ten: 'Táo đỏ', luong_hien: 160, don_vi: 'g', don_gia: 200000, am: true }],
    theo_mon: [{ san_pham_id: 5, ten: 'Trà Phổ Nhĩ', so_phan: 40, so_noi: 2, me_ra: 20, gia_von: 4800, han_dung: '2026-12-24T07:30:00', ket_qua: null,
      nguyen_lieu: [{ nguyen_lieu_id: 1, ten: 'Phổ nhĩ', luong_hien: 240, mot_phan_hien: 6, don_vi: 'g', don_gia: 900000 }, { nguyen_lieu_id: 2, ten: 'Táo đỏ', luong_hien: 160, mot_phan_hien: 4, don_vi: 'g' }] }] };
  const TEN = [[S.pnChu, 'PHIẾU NHẬN HÀNG'], [S.psQl, 'PHIẾU XỬ LÝ PHÁT SINH'], [DH, 'ĐƠN ĐẶT HÀNG'], [KK, 'PHIẾU KIỂM KÊ'], [PX, 'PHIẾU XUẤT PHA CHẾ']];
  const ngayCua = (luc) => `${luc.slice(8, 10)}/${luc.slice(5, 7)}/${luc.slice(0, 4)}`;
  const ve1 = TEN.map(([dl, ten]) => [dl, ten, chu(ve(dl))]);
  k('V1 đầu phiếu mọi loại (PN · PS · DH · KK · PX): tên quán + địa chỉ từ Cài đặt · TÊN PHIẾU in hoa đúng loại · "Số: <số phiếu>" · ngày dd/mm/yyyy',
    ve1.every(([dl, ten, t]) => t.includes('QUÁN THỬ KHO') && t.includes('12 Phố Thử') && t.includes(ten) && t.includes(`Số: ${dl.phieu?.so_phieu}`) && !!dl.phieu?.tao_luc && t.includes(ngayCua(dl.phieu.tao_luc))),
    ve1.filter(([dl, ten, t]) => !t.includes(ten)).map(([, ten]) => ten).join(',') || ve1[0][2].slice(0, 160));
  k('V1b Cài đặt chưa có tên quán → không in chữ quán viết cứng', coTo && !/TỨ QUÝ|TÚ QUÝ/.test(chu(ve(DH, 'a5', 1, {}))) && chu(ve(DH, 'a5', 1, {})).includes('ĐƠN ĐẶT HÀNG'));
  const bPn = bang(ve(S.pnNv)), bPs = bang(ve(S.psQl)), bDh = bang(ve(DH)), bKk = bang(ve(KK));
  const COT = ['#', 'Nguyên liệu', 'Lô', 'Hạn dùng', 'Số lượng'];
  k('V2 PN / PS / KK: bảng có cột # · Nguyên liệu · Lô · Hạn dùng · Số lượng, đầu bảng ở <thead> (lặp khi sang trang)', js(bPn.th) === js(COT) && js(bPs.th) === js(COT) && js(bKk.th) === js(COT)
    && bPn.coThead && bPs.coThead, `${js(bPn.th)} ${js(bPs.th)} ${js(bKk.th)}`);
  const yDi = bPn.dong.find((d) => d[1] === 'Ý dĩ') || [];
  const soLo = dongChu.find((d) => d.ten === 'Ý dĩ')?.so_lo;
  k('V2b dòng PN: số thứ tự · tên · "Lô <số lô máy chủ>" · hạn 22/06/2027 · 500 g', bPn.dong.length === 3 && yDi[0] === '1' && yDi[2] === `Lô ${soLo}` && yDi[3] === '22/06/2027' && yDi[4] === '500 g', js(bPn.dong));
  k('V2c DH: ô ☐ đầu mỗi dòng, KHÔNG in cột Lô / Hạn dùng rỗng (đơn đặt chưa có lô)', js(bDh.th) === js(['', '#', 'Nguyên liệu', 'Số lượng']) && bDh.dong.length === 2 && bDh.dong.every((d) => d[0] === '☐'), js(bDh));
  k('V2d KK: lượng có dấu (− 200 g)', bKk.dong[0]?.[4] === '−200 g', js(bKk.dong));
  const hPx = ve(PX), tPx = chu(hPx), aPx = bang(hPx, 0), bPx = bang(hPx, 1), cPx = bang(hPx, 2);
  k('V2e PX: A bảng ☐ · # · Nguyên liệu · Cần lấy; B "2 nồi · 40 phần" + "1 nồi = …" + bảng con Nguyên liệu · 1 phần · Cả mẻ; C bảng Món · Chuẩn · Thực ra "________"',
    tPx.includes('A · Tổng cần lấy') && js(aPx.th) === js(['', '#', 'Nguyên liệu', 'Cần lấy']) && aPx.dong.length === 2 && aPx.dong.every((d) => d[0] === '☐')
    && tPx.includes('Trà Phổ Nhĩ — 2 nồi · 40 phần') && tPx.includes('1 nồi = 120 g Phổ nhĩ + 80 g Táo đỏ → ra 20 phần') && js(bPx.th) === js(['Nguyên liệu', '1 phần', 'Cả mẻ'])
    && js(bPx.dong[0]) === js(['Phổ nhĩ', '6 g', '240 g']) && js(cPx.th) === js(['Món', 'Chuẩn', 'Thực ra']) && cPx.dong[0]?.[2] === '________', `${js(aPx)} ${js(bPx)} ${js(cPx)}`);
  // Hạn lô = giờ nhận / giờ làm + N ngày, GIỮ giờ, cho cả thành phẩm lẫn nguyên liệu (duLieu.hanLo · nhapHang) và máy so tới giây (tinh.trangThaiHan) → giấy có GIỜ;
  // chỉ hạn người dùng gõ theo NGÀY mới lưu 23:59:59 (tinh.js chuẩn hoá hạn) → in ngày
  const PSF = { phieu: P({ loai: 'PS', so_phieu: 'PS-261223-002', su_co: 'hong' }), tong: [], theo_mon: [],
    dong: [{ id: 1, ten: 'Trà Phổ Nhĩ', san_pham_id: 5, nguyen_lieu_id: null, loai: 'xuat', luong_hien: 2, don_vi: 'phần', so_lo: 3, han_dung: '2026-12-24T07:30:00' },
      { id: 2, ten: 'Cam', nguyen_lieu_id: 7, loai: 'xuat', luong_hien: 200, don_vi: 'g', so_lo: 1, han_dung: '2026-12-30T15:20:00' },
      { id: 3, ten: 'Sữa', nguyen_lieu_id: 8, loai: 'xuat', luong_hien: 100, don_vi: 'ml', so_lo: 2, han_dung: '2026-12-31T23:59:59' }] };
  const bPsf = bang(ve(PSF));
  k('V2f hạn có giờ in cả GIỜ ở thành phẩm lẫn nguyên liệu (07:30 24/12/2026 · 15:20 30/12/2026 · phần B phiếu xuất); hạn gõ theo ngày (23:59:59) chỉ in ngày (31/12/2026)',
    bPsf.dong[0]?.[3] === '07:30 24/12/2026' && bPsf.dong[1]?.[3] === '15:20 30/12/2026' && bPsf.dong[2]?.[3] === '31/12/2026' && tPx.includes('hạn 07:30 24/12/2026'),
    `${js(bPsf.dong)} ‖ ${tPx.match(/hạn [^·]{0,20}/)?.[0]}`);
  const aPxThat = bang(ve(S.pxChu), 0);
  k('V2g phiếu xuất pha chế đã duyệt (máy chủ thật): bảng A thêm cột Lô — "Lô 1, 2" (hai lô đã trừ); phiếu chưa có lô thì không cột Lô (V2e)',
    js(aPxThat.th) === js(['', '#', 'Nguyên liệu', 'Lô', 'Cần lấy']) && js(aPxThat.dong.find((d) => d[2] === 'Kỷ tử')) === js(['☐', '1', 'Kỷ tử', 'Lô 1, 2', '300 g']), js(aPxThat));
  const bPnChu = bang(ve(S.pnChu));
  const o = (ten) => bPnChu.dong.find((d) => d[1] === ten) || [];
  k('V3 PN (chủ / quản lý): thêm cột Đơn giá · Thành tiền; Ý dĩ 370.000đ/kg · 185.000đ; Nghệ 500đ; dòng Tổng 425.500đ (số máy chủ = số tính tay)',
    js(bPnChu.th) === js([...COT, 'Đơn giá', 'Thành tiền']) && o('Ý dĩ')[5] === '370.000đ/kg' && o('Ý dĩ')[6] === '185.000đ' && o('Táo đỏ')[6] === '240.000đ' && o('Nghệ')[6] === '500đ'
    && js(bPnChu.dong[3]) === js(['Tổng', '425.500đ']), js(bPnChu));
  const bPn2 = bang(ve(S.pn2Ql));
  k('V3b PN của quản lý có dòng thiếu giá: vẫn cột giá, dòng đó "—", Tổng "—" (không bịa tổng)', bPn2.th.includes('Thành tiền') && bPn2.dong[1]?.[bPn2.th.length - 1] === '—'
    && js(bPn2.dong[2]) === js(['Tổng', '—']), js(bPn2));
  const coGia = (t) => /giá|Thành tiền|\d[\d.]*\s?đ/i.test(t);
  k('V4 PS / DH / KK / PX KHÔNG có chữ giá (dữ liệu của QUẢN LÝ — có don_gia / gia_von / tong_uoc_tinh)', [S.psQl, DH, KK, PX].every((dl) => !coGia(chu(ve(dl)))) && !/Tổng/.test(chu(ve(S.psQl))),
    [S.psQl, DH, KK, PX].map((dl) => chu(ve(dl)).match(/.{0,30}(giá|Thành tiền|\d[\d.]*\s?đ).{0,10}/i)?.[0]).join(' ‖ '));
  k('V5 PN của NHÂN VIÊN (máy chủ gỡ giá): không cột giá, không số tiền — vẫn in bảng lượng', !coGia(chu(ve(S.pnNv))) && bPn.dong.length === 3);
  const tenKy = (dl, tao, duyet) => oKy(ve({ ...dl, phieu: { ...dl.phieu, nguoi_tao: tao, nguoi_duyet: duyet } }));
  k('V6 ô ký PN: Người giao (trống) · Người nhận = người lập · Quản lý / chủ quán = người duyệt', js(tenKy(S.pnChu, 'nv_nhan', 'ql_ok')) === js([['Người giao', ''], ['Người nhận', 'nv_nhan'], ['Quản lý / chủ quán', 'ql_ok']]), js(tenKy(S.pnChu, 'nv_nhan', 'ql_ok')));
  const KY_CHUNG = [['Người lập', 'nv_lap'], ['Người nhận / dùng', ''], ['Quản lý / chủ quán', 'ql_duyet']];
  k('V6b ô ký PS / DH / KK: Người lập (tên) · Người nhận / dùng (trống) · Quản lý / chủ quán (tên)', [S.psQl, DH, KK].every((dl) => js(tenKy(dl, 'nv_lap', 'ql_duyet')) === js(KY_CHUNG)), js(tenKy(S.psQl, 'nv_lap', 'ql_duyet')));
  k('V6c ô ký PX: Người lấy hàng · Người pha (trống) · Quản lý (tên người duyệt)', js(oKy(hPx)) === js([['Người lấy hàng', ''], ['Người pha', ''], ['Quản lý', 'ql_duyet']]), js(oKy(hPx)));
  // Phiếu TỰ DUYỆT (nguoi_duyet = người lập — dữ liệu máy chủ thật): ô Quản lý in tên CHỈ khi người tự duyệt là chủ / quản lý (như mẫu chủ quán duyệt);
  // NHÂN VIÊN tự duyệt (phiếu nhận luôn tự duyệt) → ô Quản lý trống ký tay, không in tên nhân viên như thể quản lý đã ký
  const tuDuyet = [S.pnTaoNv, S.pnChu, S.pxTaoQl].map((dl) => [dl.phieu?.nguoi_tao, dl.phieu?.nguoi_duyet, oKy(ve(dl))]);
  const [kyNv, kyChu, kyQl] = tuDuyet.map((t) => t[2]);
  k('V6e phiếu TỰ DUYỆT: nhân viên TẠO phiếu nhận → ô Quản lý trống, Người nhận = nhân viên; chủ TẠO phiếu nhận → ô Quản lý = chủ; quản lý TẠO phiếu xuất → ô Quản lý = quản lý',
    tuDuyet.every(([tao, duyet]) => tao && duyet === tao) && tuDuyet[0][0] === 'nv_thu' && kyNv[2]?.[1] === '' && kyNv[1]?.[1] === 'nv_thu'
    && kyChu[2]?.[1] === S.tenChu && kyQl[2]?.[1] === 'ql_thu', js(tuDuyet));
  k('V6d phiếu chưa có người duyệt → ô Quản lý để trống (không chữ "null" / "undefined")', js(tenKy(DH, 'nv_lap', null)[2]) === js(['Quản lý / chủ quán', '']) && !/null|undefined/.test(ve({ ...DH, phieu: { ...DH.phieu, nguoi_duyet: null } })));
  const h1 = ve(DH, 'a5', 1), h2 = ve(DH, 'a5', 2), h3 = ve(DH, 'a5', 3);
  k('V7 1 liên: một khối, không nhãn liên', dem(h1, 'class="kho-lien"') === 1 && !/LIÊN/.test(chu(h1)), `${dem(h1, 'class="kho-lien"')}`);
  k('V7b 2 liên: hai khối, đúng một "LIÊN 1 · GIAO" và một "LIÊN 2 · LƯU"', dem(h2, 'class="kho-lien"') === 2 && dem(h2, 'LIÊN 1 · GIAO') === 1 && dem(h2, 'LIÊN 2 · LƯU') === 1, `${dem(h2, 'class="kho-lien"')}`);
  k('V7c 3 liên (tối đa): ba khối, liên thứ ba "LIÊN 3"', dem(h3, 'class="kho-lien"') === 3 && dem(h3, 'LIÊN 3') === 1);
  const lan = (n, ban = 2) => dem(ve({ ...DH, phieu: { ...DH.phieu, so_lan_in: n } }, 'a5', ban), 'IN LẠI · LẦN ' + n);
  k('V8 in lần 3, 2 liên → "IN LẠI · LẦN 3" ở CẢ hai liên; lần 2 (ngưỡng) có; lần 1 không', lan(3) === 2 && lan(2) === 2 && lan(1) === 0, `${lan(3)}/${lan(2)}/${lan(1)}`);
  const lop = (kho, ban) => (ve(DH, kho, ban).match(/^<div class="([^"]*)"/) || [])[1] || '';
  // chủ quán chốt thêm 23.12 21:10 (phieu.md trên nhánh, cea56a90): thiết kế cho A5, BỎ ghép 2 liên một tờ A4 — A4 mỗi liên một tờ, giãn theo khổ
  k('V9 khổ: lớp đúng "kho-to-in <khổ>" ở mọi số liên — a5 / a4, 1 / 2 / 3 liên (KHÔNG ghép hai liên một tờ A4)',
    lop('a5', 1) === 'kho-to-in a5' && lop('a4', 1) === 'kho-to-in a4' && lop('a4', 2) === 'kho-to-in a4' && lop('a4', 3) === 'kho-to-in a4' && lop('a5', 2) === 'kho-to-in a5',
    [lop('a5', 1), lop('a4', 1), lop('a4', 2), lop('a4', 3), lop('a5', 2)].join(' | '));
  const tPs = chu(ve({ ...S.psQl, phieu: { ...S.psQl.phieu, ly_do: 'Thay phiếu cũ' } }));
  k('V10 khối thông tin: Người lập (người · giờ) · Duyệt · Loại: Hỏng (PS) · Lý do · Ghi chú', tPs.includes(`Người lập: ${S.psQl.phieu?.nguoi_tao}`) && /Duyệt: \S+ · \d\d:\d\d/.test(tPs)
    && tPs.includes('Loại: Hỏng') && tPs.includes('Lý do: Thay phiếu cũ') && tPs.includes('Ghi chú: Rơi vỡ') && chu(ve(DH)).includes('Duyệt: ql_duyet · 07:31 23/12'), tPs.slice(0, 260));
  const tMau = coTo && V.M.PHIEU_MAU ? chu(ve(V.M.PHIEU_MAU)) : '';
  k('V11 In thử (PHIEU_MAU ở Cài đặt) vẽ bằng cùng tờ: "PHIẾU XUẤT PHA CHẾ" · "IN THỬ — KHÔNG PHẢI PHIẾU" · bảng A', tMau.includes('PHIẾU XUẤT PHA CHẾ') && tMau.includes('IN THỬ — KHÔNG PHẢI PHIẾU') && tMau.includes('Nguyên liệu mẫu A'), tMau.slice(0, 120));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Nguồn: in qua portal, CSS tờ in, luật cũ của bảng chốt');
  const xem = boChuThich(doc('client/src/pages/Kho/XemPhieu.jsx'));
  const css = doc('client/src/pages/Kho/inPhieuKho.css');
  const inCss = (css.match(/@media print\s*\{([\s\S]*)\}\s*$/) || [])[1] || css;
  k('C1 XemPhieu vẽ tờ in qua createPortal vào document.body CHỈ khi đang in, đúng số liên của Cài đặt (mac.ban) và khổ đang in',
    /\{kho && createPortal\(<ToInPhieu dl=\{dl\} caiDat=\{caiDat\} kho=\{kho\} ban=\{mac\.ban\} \/>, document\.body\)\}/.test(xem) && /import \{ createPortal \} from 'react-dom'/.test(xem));
  k('C2 kiểu chèn lúc in ẩn mọi phần khác của trang (không trang trắng thừa) cùng @page của khổ', /kieu\.textContent = KHO_IN\[kho\] \+ AN_KHAC/.test(xem)
    && /const AN_KHAC = '@media print \{ body > :not\(\.kho-to-in\) \{ display: none !important; \} \}'/.test(xem));
  k('C3 CSS: tờ in ẩn trên màn hình; khi in hiện, đầu bảng lặp (table-header-group), dòng không cắt ngang (break-inside: avoid)', /^\.kho-to-in \{ display: none; \}/m.test(css)
    && /\.kho-to-in thead \{ display: table-header-group; \}/.test(inCss) && /\.kho-to-in tr \{ break-inside: avoid;/.test(inCss) && /\.kho-to-in, \.kho-to-in \* \{ visibility: visible;/.test(inCss));
  k('C4 CSS: mỗi liên một tờ ở MỌI khổ (break-after: page, liên cuối auto); A4 giãn cả tờ (cao + chữ lớn hơn); không luật ghép hai liên (.doi, đường cắt)',
    /\.kho-lien \{[^}]*break-after: page/.test(inCss) && /\.kho-lien:last-child \{ break-after: auto/.test(inCss)
    && /\.kho-to-in\.a4 \{ font-size: 12\.5pt; \}/.test(inCss) && /\.kho-to-in\.a4 \.kho-lien \{ min-height: 262mm; \}/.test(inCss)
    && !/\.doi\b|dashed/.test(css.slice(css.indexOf('KHO-IN-2'))));
  k('C5 (K5) luật cũ cho bảng chốt KiemKe (.kho-in / .kho-ban) giữ nguyên', /\.kho-in, \.kho-in \* \{ visibility: visible; \}/.test(css) && /\.kho-ban \{ break-after: page; page-break-after: always; \}/.test(css)
    && /^\.kho-ban:not\(:first-child\) \{ display: none; \}/m.test(css) && /className="kho-in"/.test(doc('client/src/pages/Kho/KiemKe.jsx')));
  k('C6 (K5) In / In thử vẫn: In ghi đếm lần (POST /in) rồi mới mở hộp in; In thử không đếm', /if \(await ghi\(\(\) => api\.post\(`\/kho\/phieu\/\$\{id\}\/in`\)\)\) setKho\(/.test(xem)
    && /onClick=\{\(\) => \(mau \? setKho\(k\) : inRa\(k\)\)\}/.test(xem));
  // C7 — dựng Chromium thật (trang_thai.md): overflow-wrap anywhere bóp cột "#", lô, hạn tới từng chữ → phiếu 40 dòng A5 4 tờ; sửa xong 3 tờ.
  const hPnQl = ve(S.pnChu);
  k('C7 tờ gọn: gốc không overflow-wrap anywhere; ô lô / hạn một dòng (.n nowrap); cột tên nhận chỗ thừa (th.t width 100%) ở mọi bảng',
    /\.kho-to-in \{ display: block;[^}]*overflow-wrap: break-word; \}/.test(inCss) && /\.kho-to-in \.n \{ white-space: nowrap; \}/.test(inCss) && /\.kho-to-in th\.t \{ width: 100%; \}/.test(inCss)
    && /<td class="n">Lô /.test(hPnQl) && /<td class="n">\d\d\/\d\d\/\d{4}<\/td>/.test(hPnQl) && dem(hPnQl, '<th class="t">Nguyên liệu</th>') === 1
    && dem(hPx, '<th class="t">') === 2 + PX.theo_mon.length, `${dem(hPx, '<th class="t">')} th.t ở PX (A + mỗi món B + C)`);
  // C8 — soát độc lập đo bằng Chromium (chế độ in, đủ CSS app): luật in chung của index.css gắn THẲNG vào thẻ (td, th xám #78716C · b đỏ #991B1B · h4 đỏ)
  // đè màu đen đặt ở khung .kho-to-in → bảng in xám, chữ đậm in đỏ. Chặn: lớp + mọi thẻ con (độ ưu tiên lớp thắng thẻ) và luật in chung không dùng !important cho màu.
  const index = doc('client/src/index.css');
  const khoiIn = [...index.matchAll(/@media print\s*\{/g)].map((m) => { let sau = 0, i = m.index + m[0].length; for (let mo = 1; mo && i < index.length; i++) mo += index[i] === '{' ? 1 : index[i] === '}' ? -1 : 0; sau = i; return index.slice(m.index, sau); }).join('\n');
  k('C8 chữ tờ in ĐEN ở mọi thẻ: ".kho-to-in, .kho-to-in * { … color: #000 }" (thắng td / th / b / h4 của luật in chung index.css); luật in chung không đặt màu !important',
    /\.kho-to-in, \.kho-to-in \* \{ visibility: visible; color: #000; \}/.test(inCss) && khoiIn.length > 0 && !/color:[^;}]*!important/.test(khoiIn), `${khoiIn.length} ký tự luật in chung`);

  console.log(`\nSỐ CA: ${dat + hong}`);
  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.log(`  ✗ bài thử sập — ${e.stack || e.message}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
