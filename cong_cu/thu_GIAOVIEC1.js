#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-VIEC-1 (đợt 1) — giao việc cho nhân viên: nút (+) chỉ chủ / quản lý, giao một người / ca, ba mức xem (máy chủ lọc), cần ảnh,
 *  cần kiểm lại (Đạt / Làm lại), nhắc trước hạn + quá hạn, việc lặp lại gộp mẫu Kho, dọn ảnh 30 ngày / dòng 12 tháng, sao lưu.
 * ═══════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có /viec/giao, bảng kho_anh_viec, cột nguoi_giao). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_GIAOVIEC1.js   [--may-chu <bản sao server/>] [--src <bản sao client/src/>]  (đột biến viec/GIAO-VIEC-1/dot_bien.py)
 *  Khuôn thu_VIECDUYET1.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8). [G1]…[G5] ánh xạ mục Nghiệm thu cùng tên của phiếu;
 *  [K4] = đường song song phải bị chặn; [K5] = luồng cũ phải KHÔNG bị chặn.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return path.resolve(i > 0 ? process.argv[i + 1] : macDinh); };
const MAY_CHU = thamSo('--may-chu', path.join(GOC, 'server'));
const SRC = thamSo('--src', path.join(GOC, 'client', 'src'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giaoviec1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_gv1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_gv1_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thuNap = (ten) => { try { return require(path.join(MAY_CHU, ...ten)); } catch { return null; } };   // gốc chưa có file → ca đỏ, bài không sập
const napEsm = async (p) => { try { return await import(pathToFileURL(p).href); } catch { return {}; } };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
/** Cộng giây vào giờ VN dạng 'YYYY-MM-DDTHH:mm:ss' (phép UTC thuần trên chuỗi — cùng cách tinh.congPhut). */
const congGiay = (luc, giay) => new Date(Date.parse(luc + 'Z') + giay * 1000).toISOString().slice(0, 19);

/**
 * Dựng components/ViecNoi.jsx THẬT bằng esbuild (vòng soát 1 — khoá chỗ NỐI, không chỉ hàm thuần): react giả (hook theo ô), api / tiếng / điều hướng giả ghi vào
 * globalThis.__GV; pages/Viec/tinhGiao.js và localStorage giả là thật-trên-bộ-nhớ. Trả { useViec, DaiViec, chay(nguoi) } | {} khi không dựng được (gốc → ca đỏ).
 */
async function dungViecNoi() {
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const H = { s: [], i: 0, fx: [] };
    const o = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
    const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }), useCallback: (fn) => fn,
      useState(d) { const s = o(() => ({ v: d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
      useEffect(fn, deps) { const s = o(() => ({})); if (!s.deps || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; H.fx.push(() => { s.cl?.(); s.cl = fn(); }); } } };
    R.jsxs = R.jsx;
    globalThis.__GV = { R, keu: [], tom: {} };
    const vo = { react: 'module.exports = globalThis.__GV.R;', 'react/jsx-runtime': 'module.exports = globalThis.__GV.R;',
      'utils/api': 'export const viecApi = { tomTat: async () => globalThis.__GV.tom };',
      '/DonAppNoi': 'export const keuViec = async (am) => { globalThis.__GV.keu.push(am); };',
      'utils/chuaLuu': 'export const diHoacHoi = (f) => f();',
      'react-router-dom': 'export const useNavigate = () => () => {};',
      'lucide-react': 'module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });' };
    const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
    const kq = await esbuild.build({ stdin: { contents: `export { useViec, DaiViec } from ${JSON.stringify(path.join(SRC, 'components', 'ViecNoi.jsx'))};`, resolveDir: GOC, loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
      plugins: [{ name: 'vo', setup(b) {
        b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
        b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
      } }] });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    const { useViec, DaiViec } = mo.exports;
    if (typeof useViec !== 'function') return {};
    /** Một máy mới (ô hook trống): vẽ cho `nguoi`, chạy hiệu ứng (một lượt hỏi), dừng nhịp; trả hàm vẽ lại cho người bất kỳ (KHÔNG chạy hiệu ứng). */
    const chay = async (nguoi) => {
      H.s = []; H.fx = [];
      const ve = (ng) => { H.i = 0; return useViec(ng); };
      ve(nguoi);
      const fx = H.fx.splice(0);
      fx.forEach((f) => f());
      await new Promise((r) => setTimeout(r, 30));
      H.s.forEach((s) => { if (typeof s?.cl === 'function') s.cl(); });
      return (ng) => { const r = ve(ng); H.fx = []; return r; };
    };
    return { useViec, DaiViec, chay };
  } catch { return {}; }
}

const chuTrong = (x) => (x == null || typeof x === 'boolean' ? '' : typeof x !== 'object' ? String(x) : Array.isArray(x) ? x.map(chuTrong).join('') : chuTrong(x.props?.children));

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const gioHD = require(path.join(MAY_CHU, 'utils', 'gioHoatDong.js'));
  await db.initDatabase();
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [bcrypt.hashSync(PIN, 4)]);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(path.join(MAY_CHU, 'routes', 'settings.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const T = thuNap(['viec', 'tinh.js']) || {};
  const G = thuNap(['viec', 'giaoViec.js']) || {};
  const C = await napEsm(path.join(SRC, 'pages', 'Viec', 'tinhGiao.js'));
  noiLai();

  // ── Người ─────────────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const nguoi = async (ten, vai) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [ten, ten, vai])).lastInsertRowid);
  const TK = { chu: ky(chu.id), ql1: ky(await nguoi('ql1_gv', 'manager')), ql2: ky(await nguoi('ql2_gv', 'manager')),
    nvA: ky(await nguoi('nva_gv', 'staff')), nvB: ky(await nguoi('nvb_gv', 'staff')) };
  const goi = async (method, url, body, tk, kieu = 'json') => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = kieu === 'json' ? 'application/json' : kieu;
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : kieu === 'json' ? JSON.stringify(body) : body });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho) || {}; } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  const tao = (than, tk = TK.ql1) => goi('POST', '/pos/viec/giao', than, tk);
  const ds = async (tk, ca, caNgay = getNow().slice(0, 10)) => { const r = await goi('GET', '/pos/viec/giao' + (ca ? `?ca=${ca}&ca_ngay=${caNgay}` : ''), undefined, tk); return r.j.viec || []; };
  const coTen = (list, ten) => list.some((v) => v.ten === ten);
  const dong = (id) => db.queryOne('SELECT * FROM kho_viec WHERE id = ?', [id]).catch(() => null);
  const xong = (id, tk, anh, ca) => goi('POST', `/pos/viec/giao/${id}/xong${ca ? `?ca=${ca}` : ''}`, anh || {}, tk, anh ? 'image/png' : 'json');
  const kiem = (id, than, tk = TK.chu) => goi('POST', `/pos/viec/giao/${id}/kiem`, than, tk);
  const tomTat = async (tk) => (await goi('GET', '/pos/viec/tom-tat', undefined, tk)).j;
  const idCua = (r) => Number(r.j.viec?.id) || 0;
  const NGAY = getNow().slice(0, 10);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G1] Tờ giao — (+) chỉ chủ / quản lý, hạn máy chủ tính, lặp lại lưu mẫu');
  let LAU = 0, RUA = 0, QUET = 0, DEN = 0;
  await chay('G1', async () => {
    const nv = await tao({ ten: 'Nhân viên tự giao', giao: 'tat_ca' }, TK.nvA);
    k('G1 nhân viên bấm (+) → 403 (máy chủ chặn, không chỉ ẩn nút)', la(nv, 403), moTa(nv));
    const lau = await tao({ ten: 'Lau kính', ghi_chu: 'cửa trước', giao: 'nguoi', nguoi_nhan: 'nvb_gv', ai_xem: 'rieng', can_anh: true, han: { kieu: 'mot_gio' } });
    LAU = idCua(lau);
    const dl = await dong(LAU);
    k('G1 quản lý giao một người → 200, dòng kho_viec có người giao / người nhận / ghi chú', la(lau, 200) && dl?.nguoi_giao === 'ql1_gv' && dl?.nguoi_nhan === 'nvb_gv'
      && dl?.ghi_chu === 'cửa trước' && dl?.ngay === NGAY, moTa(lau));
    k('G1 "Trong 1 giờ" = giờ máy chủ + 60 phút (không tin giờ máy gửi)', !!dl?.han_luc && dl.han_luc === congGiay(dl.tao_luc, 3600), `${dl?.tao_luc} → ${dl?.han_luc}`);
    const rua = await tao({ ten: 'Rửa máy xay', giao: 'nguoi', nguoi_nhan: 'nva_gv', can_anh: true, can_kiem: true, han: { kieu: 'truoc', gio: '23:58' } }, TK.chu);
    RUA = idCua(rua);
    const dr = await dong(RUA);
    k('G1 chủ quán giao; "Ai xem được" không gửi → mặc định + Quản lý (ql); "Trước HH:MM" = hôm nay HH:MM', la(rua, 200) && dr?.ai_xem === 'ql'
      && dr?.han_luc === `${NGAY}T23:58:00` && Number(dr?.can_anh) === 1 && Number(dr?.can_kiem) === 1, moTa(rua) + ' ' + dr?.ai_xem);
    const quet = await tao({ ten: 'Quét sân', giao: 'tat_ca', ai_xem: 'tat_ca' });
    QUET = idCua(quet);
    k('G1 giao Cả quán → 200', la(quet, 200) && (await dong(QUET))?.giao === 'tat_ca', moTa(quet));
    const den = await tao({ ten: 'Kiểm đèn', giao: 'tat_ca', can_kiem: true, ai_xem: 'tat_ca' });
    DEN = idCua(den);
    const sang = await tao({ ten: 'Lau quầy sáng', giao: 'sang', han: { kieu: 'cuoi_ca' } });
    const ds1 = await dong(idCua(sang));
    k('G1 giao Ca sáng + "Cuối ca" (chưa cài giờ hoạt động → 23:59 hôm nay)', la(sang, 200) && ds1?.giao === 'sang' && ds1?.han_luc === `${NGAY}T23:59:00`, moTa(sang) + ' ' + ds1?.han_luc);
    // vòng soát 1: quán đóng QUA NỬA ĐÊM — giờ HH:mm cắt từ giờ đóng hôm sau mất phần ngày (mốc 00:00 và 00:30)
    const kg = (lap, dongCua) => (T.kiemGiao ? T.kiemGiao({ ten: 'x', giao: 'tat_ca', han: { kieu: 'cuoi_ca' }, lap }, '2026-12-08T15:00:00', dongCua) : {});
    const [l30, m00, l00, cung] = [kg({ kieu: 'ngay' }, '2026-12-09T00:30:00'), kg(undefined, '2026-12-09T00:00:00'), kg({ kieu: 'ngay' }, '2026-12-09T00:00:00'),
      kg({ kieu: 'ngay' }, '2026-12-08T22:00:00')];
    k('G1 "Cuối ca" đóng qua nửa đêm (00:30 / 00:00): việc một lần hạn đúng giờ đóng hôm sau; việc LẶP giờ hạn 23:59 (không quá hạn từ sáng); đóng 22:00 cùng ngày → 22:00',
      l30.gio_han === '23:59' && l30.han_luc === '2026-12-09T00:30:00' && m00.han_luc === '2026-12-09T00:00:00' && l00.gio_han === '23:59' && cung.gio_han === '22:00'
      && cung.han_luc === '2026-12-08T22:00:00', JSON.stringify([l30.gio_han, m00.han_luc, l00.gio_han, cung.gio_han]));
    const mai = congGiay(NGAY + 'T00:00:00', 86400).slice(0, 10);
    const ngay = await tao({ ten: 'Đặt hàng tuần', giao: 'toi', han: { kieu: 'ngay', ngay: mai, gio: '10:00' } });
    k('G1 giao Ca tối + "Chọn ngày" → hạn đúng ngày giờ chọn', la(ngay, 200) && (await dong(idCua(ngay)))?.han_luc === `${mai}T10:00:00`, moTa(ngay));
    const sai = await Promise.all([
      tao({ ten: 'x', giao: 'nguoi', nguoi_nhan: 'khong_co_ai' }), tao({ ten: 'x', giao: 'tat_ca', han: { kieu: 'truoc', gio: '25:00' } }),
      tao({ ten: '  ', giao: 'tat_ca' }), tao({ ten: 'x', giao: 'ql' }), tao({ ten: 'x', giao: 'tat_ca', ai_xem: 'ai_cung' }),
      tao({ ten: 'x', giao: 'tat_ca', han: { kieu: 'mot_gio' }, lap: { kieu: 'ngay' } }), tao({ ten: 'x', giao: 'tat_ca', han: { kieu: 'ngay', ngay: '2020-01-01' } }),
      tao({ ten: 'x', giao: 'tat_ca', lap: { kieu: 'thu', thu: [9] } })]);
    k('G1 người nhận không có / giờ sai / tên trống / giao lạ / ai xem lạ / lặp với "Trong 1 giờ" / ngày đã qua / thứ sai → 400', sai.every((r) => r.status === 400),
      sai.map((r) => r.status).join(','));
    const thu = gioHD.thuCua(NGAY);
    const lap = await tao({ ten: 'Đổ rác', giao: 'sang', han: { kieu: 'truoc', gio: '21:00' }, lap: { kieu: 'thu', thu: [thu] } });
    const mau = await db.queryOne("SELECT * FROM kho_viec_mau WHERE ten = 'Đổ rác'").catch(() => null);
    const banHN = await db.query("SELECT * FROM kho_viec WHERE ten = 'Đổ rác' AND ngay = ?", [NGAY]).catch(() => []);
    k('G1 lặp theo thứ → lưu MẪU trong kho_viec_mau (thu_lap) + sinh luôn bản hôm nay (hạn = giờ mẫu)', la(lap, 200) && mau?.thu_lap === String(thu)
      && mau?.nguoi_giao === 'ql1_gv' && banHN.length === 1 && banHN[0].han_luc === `${NGAY}T21:00:00`, moTa(lap));
    k('G1 quầy: nút (+) chỉ chủ quán + quản lý', C.hienNutThem?.('owner') === true && C.hienNutThem?.('manager') === true && C.hienNutThem?.('staff') === false);
    const nn = await goi('GET', '/pos/viec/giao/nguoi', undefined, TK.ql1), nnNv = await goi('GET', '/pos/viec/giao/nguoi', undefined, TK.nvA);
    k('G1 danh sách người nhận: quản lý đọc được (không cần quyền quản lý tài khoản), nhân viên 403, không lộ mật khẩu', la(nn, 200) && la(nnNv, 403)
      && (nn.j.nguoi || []).some((n) => n.username === 'nva_gv') && !/password/.test(nn.tho), moTa(nn) + ' / ' + moTa(nnNv));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G2] Ba mức xem — máy chủ lọc theo người đăng nhập');
  await chay('G2', async () => {
    const [a, b, q1, q2, c] = [await ds(TK.nvA), await ds(TK.nvB), await ds(TK.ql1), await ds(TK.ql2), await ds(TK.chu)];
    k('G2 nhân viên A KHÔNG thấy việc "Riêng người làm" của B', !coTen(a, 'Lau kính') && coTen(b, 'Lau kính'), a.map((v) => v.ten).join(', '));
    const anh = await goi('GET', `/pos/viec/giao/${LAU}/anh`, undefined, TK.nvA);
    k('G2 nhân viên A đọc ảnh việc riêng của B → 403', la(anh, 403), moTa(anh));
    k('G2 "Riêng người làm": người giao (ql1) thấy, quản lý khác (ql2) KHÔNG thấy', coTen(q1, 'Lau kính') && !coTen(q2, 'Lau kính'));
    k('G2 "+ Quản lý": quản lý khác thấy, nhân viên không phải người làm KHÔNG thấy', coTen(q2, 'Rửa máy xay') && coTen(a, 'Rửa máy xay') && !coTen(b, 'Rửa máy xay'));
    k('G2 "Cả quán": mọi người thấy', [a, b, q1, q2, c].every((l) => coTen(l, 'Quét sân')));
    k('G2 chủ quán thấy mọi việc', ['Lau kính', 'Rửa máy xay', 'Quét sân', 'Kiểm đèn', 'Đổ rác'].every((t) => coTen(c, t)));
    k('G2 ca: nhân viên đang ca tối không thấy / không là người làm việc Ca sáng "+ Quản lý"', !coTen(await ds(TK.nvA, 'toi'), 'Lau quầy sáng') && coTen(await ds(TK.nvA, 'sang'), 'Lau quầy sáng'));
    k('G2 ca chọn từ HÔM QUA (ca_ngay cũ) không tính — như chưa chọn ca', coTen(await ds(TK.nvA, 'toi', '2020-01-01'), 'Lau quầy sáng'));
    const tc = await goi('GET', '/pos/viec/giao', undefined, TK.chu);
    k('G2 máy chủ không trả byte ảnh trong danh sách', la(tc, 200) && (tc.j.viec || []).length >= 5 && !tc.tho.includes('du_lieu') && !tc.tho.includes(PNG.toString('base64').slice(0, 20)));
    // nhóm theo cờ qua_han MÁY CHỦ tính (vòng soát 1: màn không tự tính lại — id 2 hạn đã qua theo đồng hồ máy nhưng máy chủ nói chưa quá → ĐANG CHỜ)
    const mau = [{ id: 1, ten: 'q', han_luc: '2026-12-08T11:00:00', xong_luc: null, qua_han: true }, { id: 2, ten: 'c', han_luc: '2020-01-01T00:00:00', xong_luc: null, qua_han: false },
      { id: 3, ten: 'x', xong_luc: '2026-12-08T09:00:00', qua_han: false }, { id: 4, ten: 'c2', han_luc: null, xong_luc: null, qua_han: false }];
    const n = C.nhomViec ? C.nhomViec(mau) : {};
    k('G2 nhóm QUÁ HẠN (cờ máy chủ) · ĐANG CHỜ LÀM (mới trên cùng) · XONG', JSON.stringify((n.qua || []).map((v) => v.id)) === '[1]' && JSON.stringify((n.cho || []).map((v) => v.id)) === '[4,2]'
      && JSON.stringify((n.xong || []).map((v) => v.id)) === '[3]', JSON.stringify(n));
    const qBan = (await ds(TK.chu)).find((v) => v.ten === 'Đặt hàng tuần');   // hạn NGÀY MAI 10:00 — không phụ thuộc giờ chạy bài (vòng soát 2)
    k('G2 danh sách máy chủ có cờ qua_han (màn dùng cờ này)', qBan?.qua_han === false && (await ds(TK.chu)).every((v) => typeof v.qua_han === 'boolean'), JSON.stringify(qBan?.qua_han));
    // vòng soát 2 — mức "Cả quán" với việc giao MỘT người: người khác (không phải người làm) vẫn thấy
    const ket = await tao({ ten: 'Đếm két', giao: 'nguoi', nguoi_nhan: 'nva_gv', ai_xem: 'tat_ca' });
    k('G2 "Cả quán" + giao một người: nhân viên khác và quản lý khác thấy (không là người làm)', la(ket, 200) && coTen(await ds(TK.nvB), 'Đếm két') && coTen(await ds(TK.ql2), 'Đếm két')
      && (await ds(TK.nvB)).find((v) => v.ten === 'Đếm két')?.la_nguoi_lam === false, moTa(ket));
    const loc = [{ id: 1, nguoi_giao: 'ql1', nguoi_nhan: 'a', giao: 'nv' }, { id: 2, nguoi_giao: 'chu', nguoi_nhan: null, giao: 'sang' }, { id: 3, nguoi_giao: 'ql1', nguoi_nhan: 'b', giao: 'nv' }];
    const ids = (x) => (C.locViec ? C.locViec(loc, x, 'ql1') : []).map((v) => v.id).join(',');
    k('G2 lọc Tất cả / Tôi giao / theo người / theo ca', ids({ kieu: 'tat_ca' }) === '1,2,3' && ids({ kieu: 'toi_giao' }) === '1,3' && ids({ kieu: 'nguoi', gia_tri: 'b' }) === '3'
      && ids({ kieu: 'ca', gia_tri: 'sang' }) === '2', [ids({ kieu: 'toi_giao' }), ids({ kieu: 'nguoi', gia_tri: 'b' }), ids({ kieu: 'ca', gia_tri: 'sang' })].join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G3] Báo xong — cần ảnh, máy chủ ghi tên + giờ, cần kiểm lại → Cần duyệt (Đạt / Làm lại)');
  await chay('G3', async () => {
    const khongAnh = await xong(RUA, TK.nvA);
    k('G3 việc cần ảnh: báo xong KHÔNG ảnh → 400 CAN_ANH', la(khongAnh, 400, 'CAN_ANH') && !(await dong(RUA))?.xong_luc, moTa(khongAnh));
    const nguoiKhac = await xong(RUA, TK.nvB, PNG), qlXem = await xong(RUA, TK.ql2, PNG);
    k('G3 người không phải người làm báo xong → 403 (cả quản lý XEM được việc)', la(nguoiKhac, 403) && la(qlXem, 403) && !(await dong(RUA))?.xong_luc,
      moTa(nguoiKhac) + ' / ' + moTa(qlXem));
    const sai = await xong(RUA, TK.nvA, Buffer.from('khong phai anh that'));
    k('G3 thân không phải ảnh thật → 400 ANH_KHONG_HOP_LE', la(sai, 400, 'ANH_KHONG_HOP_LE'), moTa(sai));
    const truoc = getNow();
    const ok = await goi('POST', `/pos/viec/giao/${RUA}/xong?xong_luc=2020-01-01T00:00:00&nguoi_xong=ai_do`, PNG, TK.nvA, 'image/png');
    const d = await dong(RUA);
    k('G3 có ảnh → 200; máy chủ ghi tên người đăng nhập + giờ máy chủ (bỏ giờ / tên máy gửi); co_anh = 1', la(ok, 200) && d?.nguoi_xong === 'nva_gv'
      && d?.xong_luc >= truoc && d?.xong_luc <= getNow() && Number(d?.co_anh) === 1, moTa(ok) + ` ${d?.nguoi_xong} ${d?.xong_luc}`);
    k('G3 việc cần kiểm lại → kiem_tt = cho', d?.kiem_tt === 'cho', d?.kiem_tt);
    const lan2 = await xong(RUA, TK.nvA, PNG);
    k('G3 báo xong lần hai → 409 nói rõ ai đã xong lúc mấy giờ (kiểm TRƯỚC câu ghi)', la(lan2, 409, 'VIEC_DA_XONG') && /^nva_gv đã báo xong lúc \d\d:\d\d$/.test(lan2.j.error || ''), moTa(lan2));
    const anhChu = await goi('GET', `/pos/viec/giao/${RUA}/anh`, undefined, TK.chu);
    k('G3 người xem được đọc ảnh (data URL đúng byte đã gửi)', la(anhChu, 200) && anhChu.j.anh === 'data:image/png;base64,' + PNG.toString('base64'), moTa(anhChu));
    const hopChu = await goi('GET', '/pos/viec/hop', undefined, TK.chu), hopQl = await goi('GET', '/pos/viec/hop', undefined, TK.ql1);
    k('G3 vào hộp Cần duyệt của người giao (chủ quán); quản lý không phải người giao không có', (hopChu.j.viec_kiem || []).some((v) => v.id === RUA)
      && !(hopQl.j.viec_kiem || []).some((v) => v.id === RUA), moTa(hopChu));
    k('G3 tóm tắt của người giao đếm việc chờ kiểm (kiem_ids, so)', ((await tomTat(TK.chu)).kiem_ids || []).includes(RUA));
    const nvKiem = await kiem(RUA, { dat: true }, TK.nvA), ql2Kiem = await kiem(RUA, { dat: true }, TK.ql2);
    k('G3 nhân viên / quản lý không phải người giao bấm Đạt → 403', la(nvKiem, 403) && la(ql2Kiem, 403) && (await dong(RUA))?.kiem_tt === 'cho', moTa(nvKiem) + ' / ' + moTa(ql2Kiem));
    const khongLyDo = await kiem(RUA, { dat: false, ly_do: '  ' });
    k('G3 Làm lại không lý do → 400', la(khongLyDo, 400) && (await dong(RUA))?.kiem_tt === 'cho', moTa(khongLyDo));
    const lamLai = await kiem(RUA, { dat: false, ly_do: 'còn bẩn đáy cối' });
    const d2 = await dong(RUA);
    const anhSau = await db.queryOne('SELECT 1 AS c FROM kho_anh_viec WHERE viec_id = ?', [RUA]).catch(() => ({ c: 1 }));
    k('G3 Làm lại → việc mở lại (chưa xong), ghi lý do + người kiểm, xoá ảnh cũ', la(lamLai, 200) && !d2?.xong_luc && d2?.kiem_tt === 'lam_lai'
      && d2?.ly_do_lam_lai === 'còn bẩn đáy cối' && d2?.nguoi_kiem === chu.username && !anhSau, moTa(lamLai));
    const voiA = (await ds(TK.nvA)).find((v) => v.id === RUA);
    k('G3 người làm thấy lý do Làm lại trong danh sách của mình', voiA?.kiem_tt === 'lam_lai' && voiA?.ly_do_lam_lai === 'còn bẩn đáy cối');
    await xong(RUA, TK.nvA, PNG);
    const datR = await kiem(RUA, { dat: true }), lai = await kiem(RUA, { dat: true });
    k('G3 làm lại xong → Đạt → kiem_tt = dat; bấm lần hai → 409', la(datR, 200) && (await dong(RUA))?.kiem_tt === 'dat' && la(lai, 409), moTa(datR) + ' / ' + moTa(lai));
    const denX = await xong(DEN, TK.ql1);
    const tuKiem = await kiem(DEN, { dat: true }, TK.ql1);
    const chuKiem = await kiem(DEN, { dat: true });
    k('G3 người giao tự làm việc Cả quán rồi tự bấm Đạt → 403 TU_DUYET; chủ quán Đạt được', la(denX, 200) && la(tuKiem, 403, 'TU_DUYET') && la(chuKiem, 200),
      `${moTa(denX)} / ${moTa(tuKiem)} / ${moTa(chuKiem)}`);
    // vòng sửa 4 — chủ quán tự làm việc CHÍNH MÌNH giao có "Cần kiểm lại": không còn ai kiểm (TU_DUYET chặn chủ quán) → không vào chờ kiểm, không kẹt
    const chuLam = idCua(await tao({ ten: 'Chủ tự làm', giao: 'tat_ca', can_kiem: true, ai_xem: 'tat_ca' }, TK.chu));
    const chuXong = await xong(chuLam, TK.chu);
    const rc = await dong(chuLam);
    const hopChu2 = await goi('GET', '/pos/viec/hop', undefined, TK.chu);
    k('G3 chủ quán tự làm việc mình giao (cần kiểm lại) → xong luôn, KHÔNG chờ kiểm, không vào hộp Cần duyệt', la(chuXong, 200) && !!rc?.xong_luc && rc?.kiem_tt == null
      && !(hopChu2.j.viec_kiem || []).some((v) => v.id === chuLam), moTa(chuXong) + ' ' + rc?.kiem_tt);
    const [x1, x2] = await Promise.all([xong(QUET, TK.nvA), xong(QUET, TK.nvB)]);
    const dq = await dong(QUET);
    k('G3 hai người cùng bấm xong → một lần ghi (một 200, một 409)', [x1.status, x2.status].sort().join(',') === '200,409', `${moTa(x1)} / ${moTa(x2)}`);
    k('[K5] G3 việc không cần ảnh, không kiểm lại: báo xong là xong (không vào Cần duyệt)', !!dq?.xong_luc && dq?.kiem_tt == null && Number(dq?.co_anh) === 0);
    // vòng soát 1 — khoá TRONG câu ghi, thử TẤT ĐỊNH: giao dịch đọc bản CŨ (như hai người cùng đọc trước khi ai ghi) → câu ghi vẫn phải chặn
    const cuKhi = (row) => { let lan = 0; return { query: (s, p) => db.query(s, p), run: (s, p) => db.run(s, p), queryOne: (s, p) => (lan++ === 0 ? Promise.resolve({ ...row }) : db.queryOne(s, p)) }; };
    const thua = dq?.nguoi_xong === 'nva_gv' ? 'nvb_gv' : 'nva_gv';
    const dua = G.xong ? await G.xong(cuKhi({ ...dq, xong_luc: null, nguoi_xong: null }), QUET, { nguoi: thua, vaiTro: 'staff', ca: null }, null, getNow()) : {};
    k('G3 đua: bản đọc cũ "chưa xong" → câu ghi (xong_luc IS NULL) chặn 409, người xong giữ nguyên', dua.loi?.[0] === 409 && (await dong(QUET))?.nguoi_xong === dq?.nguoi_xong,
      JSON.stringify(dua.loi || dua.viec?.nguoi_xong));
    const quat = idCua(await tao({ ten: 'Kiểm quạt', giao: 'tat_ca', can_kiem: true, ai_xem: 'tat_ca' }));
    await xong(quat, TK.ql1);
    const rq = await dong(quat), ql1 = { nguoi: 'ql1_gv', vaiTro: 'manager', ca: null };
    const tuDat = G.kiem ? await G.kiem(cuKhi({ ...rq, nguoi_xong: 'nva_gv' }), quat, ql1, true, null, getNow()) : {};
    const tuLai = G.kiem ? await G.kiem(cuKhi({ ...rq, nguoi_xong: 'nva_gv' }), quat, ql1, false, 'x', getNow()) : {};
    const rq2 = await dong(quat);
    k('G3 tự duyệt qua bản đọc cũ (người xong là người khác) → câu ghi Đạt / Làm lại (nguoi_xong <> người kiểm) chặn 409, việc vẫn chờ kiểm',
      rq?.nguoi_xong === 'ql1_gv' && tuDat.loi?.[0] === 409 && tuLai.loi?.[0] === 409 && rq2?.kiem_tt === 'cho' && !!rq2?.xong_luc, JSON.stringify([tuDat.loi, tuLai.loi, rq2?.kiem_tt]));
    await kiem(quat, { dat: true });
    const chuAi = { nguoi: chu.username, vaiTro: 'owner', ca: null };
    const duaDat = G.kiem ? await G.kiem(cuKhi({ ...rq, kiem_tt: 'cho' }), quat, chuAi, true, null, getNow()) : {};
    const duaLai = G.kiem ? await G.kiem(cuKhi({ ...rq, kiem_tt: 'cho' }), quat, chuAi, false, 'x', getNow()) : {};
    const rq3 = await dong(quat);
    k('G3 đua kiểm: bản đọc cũ "chờ kiểm" sau khi đã Đạt → câu ghi (kiem_tt = cho) chặn 409, không mở lại', duaDat.loi?.[0] === 409 && duaLai.loi?.[0] === 409
      && rq3?.kiem_tt === 'dat' && !!rq3?.xong_luc, JSON.stringify([duaDat.loi, duaLai.loi, rq3?.kiem_tt]));
    // vòng soát 1 — Làm lại bản LẶP của hôm trước: người làm vẫn thấy + được nhắc (một vị từ "còn phải làm" cho danh sách và nhắc)
    const mauDo = (await db.queryOne("SELECT id FROM kho_viec_mau WHERE ten = 'Đổ rác'").catch(() => null))?.id;
    const homQua = congGiay(NGAY + 'T00:00:00', -86400).slice(0, 10);
    const cuLap = Number((await db.run(`INSERT INTO kho_viec (ngay, mau_id, ten, giao, loai, thu_tu, tao_luc, nguoi_giao, nguoi_nhan, ai_xem, can_kiem, han_luc, nguoi_xong, xong_luc, kiem_tt)
      VALUES (?, ?, 'Lặp hôm qua', 'nv', 'thuong', 0, ?, 'ql1_gv', 'nvb_gv', 'rieng', 1, ?, 'nvb_gv', ?, 'cho')`, [homQua, mauDo, homQua + 'T08:00:00', homQua + 'T21:00:00', homQua + 'T20:00:00'])
      .catch(() => ({ lastInsertRowid: 0 }))).lastInsertRowid);
    // vòng soát 2 — từng vế của vị từ "còn hiện": việc MỘT LẦN giao hôm qua chưa xong vẫn hiện; việc xong hôm qua đang CHỜ KIỂM vẫn hiện
    const chenCu = (ten, xongLuc, kiemTt) => db.run(`INSERT INTO kho_viec (ngay, ten, giao, loai, thu_tu, tao_luc, nguoi_giao, nguoi_nhan, ai_xem, can_kiem, nguoi_xong, xong_luc, kiem_tt)
      VALUES (?, ?, 'nv', 'thuong', 0, ?, 'ql1_gv', 'nvb_gv', 'rieng', 1, ?, ?, ?)`, [homQua, ten, homQua + 'T08:00:00', xongLuc ? 'nvb_gv' : null, xongLuc, kiemTt]).catch(() => null);
    await chenCu('Một lần hôm qua', null, null);
    await chenCu('Chờ kiểm từ hôm qua', homQua + 'T20:00:00', 'cho');
    const [cuB, cuChu] = [await ds(TK.nvB), await ds(TK.chu)];
    k('G3 việc MỘT LẦN giao hôm qua chưa xong vẫn hiện cho người làm; việc xong hôm qua đang chờ kiểm vẫn hiện cho chủ quán', coTen(cuB, 'Một lần hôm qua')
      && coTen(cuChu, 'Chờ kiểm từ hôm qua') && cuChu.find((v) => v.ten === 'Chờ kiểm từ hôm qua')?.duoc_kiem === true, `${coTen(cuB, 'Một lần hôm qua')}/${coTen(cuChu, 'Chờ kiểm từ hôm qua')}`);
    const laiCu = await kiem(cuLap, { dat: false, ly_do: 'làm lại cho kỹ' }, TK.ql1);
    const voiB = (await ds(TK.nvB)).find((v) => v.id === cuLap);
    k('G3 Làm lại bản lặp HÔM QUA → người làm vẫn thấy (kèm lý do) và được nhắc quá hạn', la(laiCu, 200) && voiB?.ly_do_lam_lai === 'làm lại cho kỹ'
      && ((await tomTat(TK.nvB)).nhac || []).some((x) => x.id === cuLap && x.muc === 'qua'), moTa(laiCu) + ' ' + !!voiB);
    const kho = await goi('POST', '/pos/kho/viec/hom-nay', {}, TK.nvA);
    k('G3 "Việc của tôi" gộp việc Kho hôm nay (Kho vẫn trả việc mẫu); Kho KHÔNG lặp lại việc giao', la(kho, 200) && (kho.j.viec || []).some((v) => v.loai === 'bangiao')
      && !(kho.j.viec || []).some((v) => v.nguoi_giao), moTa(kho));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K4] Đường song song của Kho không lách được cổng ảnh / kiểm lại; mẫu giao không lộ qua màn Mẫu việc Kho');
  await chay('K4', async () => {
    const lach = await goi('POST', `/pos/kho/viec/${LAU}/xong`, {}, TK.nvB);
    k('K4 POST /kho/viec/:id/xong với việc giao cần ảnh → 409 VIEC_GIAO, vẫn chưa xong', la(lach, 409, 'VIEC_GIAO') && !(await dong(LAU))?.xong_luc, moTa(lach));
    const moLai = await goi('POST', `/pos/kho/viec/${QUET}/mo-lai`, {}, TK.chu);
    k('K4 POST /kho/viec/:id/mo-lai với việc giao → 409 VIEC_GIAO', la(moLai, 409, 'VIEC_GIAO') && !!(await dong(QUET))?.xong_luc, moTa(moLai));
    const mau = await goi('GET', '/pos/kho/viec-mau', undefined, TK.ql2);
    const coMau = !!(await db.queryOne("SELECT 1 AS c FROM kho_viec_mau WHERE ten = 'Đổ rác'").catch(() => null));
    k('K4 quản lý mở Mẫu việc Kho KHÔNG thấy mẫu giao việc (mẫu có trong bảng)', coMau && la(mau, 200) && (mau.j.mau || []).length >= 3 && !(mau.j.mau || []).some((m) => m.ten === 'Đổ rác'), moTa(mau));
    const mId = (await db.queryOne("SELECT id FROM kho_viec_mau WHERE ten = 'Đổ rác'").catch(() => null))?.id;
    const sua = await goi('PUT', `/pos/kho/viec-mau/${mId}`, { ten: 'Bị sửa', giao: 'nv' }, TK.ql2);
    const xoa = await goi('DELETE', `/pos/kho/viec-mau/${mId}`, undefined, TK.ql2);
    k('K4 sửa / xoá mẫu giao qua đường Mẫu việc Kho → 404 (mẫu còn nguyên)', la(sua, 404) && la(xoa, 404)
      && (await db.queryOne('SELECT ten FROM kho_viec_mau WHERE id = ?', [mId]).catch(() => null))?.ten === 'Đổ rác', moTa(sua) + ' / ' + moTa(xoa));
    // vòng soát 1 — chiều ngược: đường giao việc gọi trên id việc KHO (bàn giao — Kho cấm tự Xong) → 404, việc Kho không đổi
    const bg = await db.queryOne("SELECT id FROM kho_viec WHERE loai = 'bangiao' AND nguoi_giao IS NULL AND xong_luc IS NULL ORDER BY id DESC LIMIT 1").catch(() => null);
    const bgId = Number(bg?.id) || 0;
    const [gx, ga, gk, gl] = [await xong(bgId, TK.nvA), await goi('GET', `/pos/viec/giao/${bgId}/anh`, undefined, TK.chu), await kiem(bgId, { dat: true }),
      await goi('DELETE', `/pos/viec/giao/${bgId}/lap`, undefined, TK.chu)];
    k('K4 /viec/giao/:id (xong · ảnh · kiểm · ngừng lặp) trên id việc Kho → 404, việc Kho vẫn chưa xong', bgId > 0 && [gx, ga, gk, gl].every((r) => la(r, 404))
      && !(await dong(bgId))?.xong_luc, [gx, ga, gk, gl].map(moTa).join(' / '));
    const cu = await goi('POST', '/pos/kho/viec', { ten: 'Phát sinh Kho', giao: 'nv' }, TK.nvA);
    const xongCu = await goi('POST', `/pos/kho/viec/${cu.j.viec?.id}/xong`, {}, TK.nvA);
    k('[K5] K4 việc phát sinh Kho cũ: thêm + Xong vẫn 200', la(cu, 200) && la(xongCu, 200), moTa(cu) + ' / ' + moTa(xongCu));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G4] Nhắc trước hạn / quá hạn — mốc, ai nhận, máy quầy im, đổi người mất thẻ');
  await chay('G4', async () => {
    const H = '2026-12-08T10:00:00', v = { han_luc: H, xong_luc: null };
    const tt = (l, p = 15) => (T.trangThaiNhac ? T.trangThaiNhac(v, l, p) : 'X');
    k('G4 trước mốc nhắc 1 giây → không nhắc; đúng mốc nhắc (hạn − 15 phút) → sắp', tt('2026-12-08T09:44:59') === null && tt('2026-12-08T09:45:00') === 'sap');
    k('G4 đúng hạn → còn "sắp" (chưa quá); hạn + 1 giây → quá hạn', tt(H) === 'sap' && tt('2026-12-08T10:00:01') === 'qua');
    k('G4 việc đã xong / không hạn → không nhắc', T.trangThaiNhac?.({ han_luc: H, xong_luc: H }, '2026-12-08T11:00:00', 15) === null
      && T.trangThaiNhac?.({ han_luc: null, xong_luc: null }, H, 15) === null);
    k('G4 số phút nhắc theo cài đặt (5 phút: 09:54:59 chưa, 09:55 sắp)', tt('2026-12-08T09:54:59', 5) === null && tt('2026-12-08T09:55:00', 5) === 'sap');
    const cd = await goi('GET', '/pos/viec/cai-dat', undefined, TK.chu);
    k('G4 Cài đặt việc có loại "giao_viec": nhắc mặc định 15 phút, im ngoài giờ bật', cd.j.cai_dat?.giao_viec?.het_han_phut === 15 && cd.j.cai_dat?.giao_viec?.im_ngoai_gio === 1, moTa(cd));
    const L = getNow();
    const chen = (ten, han) => db.run(`INSERT INTO kho_viec (ngay, ten, giao, loai, thu_tu, tao_luc, nguoi_giao, nguoi_nhan, ai_xem, han_luc)
      VALUES (?, ?, 'nv', 'thuong', 0, ?, 'ql1_gv', 'nvb_gv', 'rieng', ?)`, [NGAY, ten, L, han]).catch(() => null);
    await chen('Quá hạn của B', congGiay(L, -3600));
    await chen('Sắp hạn của B', congGiay(L, 600));
    const nh = async (tk) => ((await tomTat(tk)).nhac || []).map((x) => `${x.ten}:${x.muc}`);
    const [b, q1, c, a, q2] = [await nh(TK.nvB), await nh(TK.ql1), await nh(TK.chu), await nh(TK.nvA), await nh(TK.ql2)];
    k('G4 người làm nhận cả "sắp hạn" và "quá hạn"', b.includes('Quá hạn của B:qua') && b.includes('Sắp hạn của B:sap'), b.join(', '));
    k('G4 quá hạn báo người giao + chủ quán (không báo họ "sắp hạn" của người khác)', q1.includes('Quá hạn của B:qua') && c.includes('Quá hạn của B:qua')
      && !q1.includes('Sắp hạn của B:sap') && !c.includes('Sắp hạn của B:sap'), q1.join(', ') + ' | ' + c.join(', '));
    k('G4 người khác (nhân viên A, quản lý không phải người giao) KHÔNG nhận nhắc việc riêng của B', b.length >= 2 && !a.some((x) => /của B/.test(x)) && !q2.some((x) => /của B/.test(x)), a.join(', ') + ' | ' + q2.join(', '));
    // vòng soát 2 — việc Ca sáng mức "Riêng người làm": quản lý không phải người giao (màn KHÔNG cho quản lý chọn ca → gửi không ca, đúng như màn thật)
    await db.run(`INSERT INTO kho_viec (ngay, ten, giao, loai, thu_tu, tao_luc, nguoi_giao, ai_xem, han_luc) VALUES (?, 'Riêng ca sáng', 'sang', 'thuong', 0, ?, 'ql1_gv', 'rieng', ?)`,
      [NGAY, L, congGiay(L, 600)]).catch(() => null);
    const [ql2Ds, nvADs, ql2Nh, nvANh] = [await ds(TK.ql2), await ds(TK.nvA), await nh(TK.ql2), await nh(TK.nvA)];
    k('G4 việc Ca sáng "Riêng": quản lý không phải người giao (không ca) KHÔNG thấy, KHÔNG nhận nhắc; nhân viên (chưa chọn ca) thấy + nhận "sắp hạn"',
      !coTen(ql2Ds, 'Riêng ca sáng') && !ql2Nh.includes('Riêng ca sáng:sap') && coTen(nvADs, 'Riêng ca sáng') && nvANh.includes('Riêng ca sáng:sap'),
      `${coTen(ql2Ds, 'Riêng ca sáng')} · ${ql2Nh.join(', ')} · ${nvANh.join(', ')}`);
    const luuCd = await goi('PUT', '/pos/viec/cai-dat', { cai_dat: { giao_viec: { het_han_phut: 5 } }, pin: PIN }, TK.chu);
    const b5 = await nh(TK.nvB);
    k('G4 chủ quán đổi nhắc 5 phút (PIN) → việc còn 10 phút KHÔNG còn "sắp"', la(luuCd, 200) && !b5.includes('Sắp hạn của B:sap') && b5.includes('Quá hạn của B:qua'), moTa(luuCd) + ' ' + b5.join(', '));
    const qlDoi = await goi('PUT', '/pos/viec/cai-dat', { cai_dat: { giao_viec: { het_han_phut: 30 } }, pin: PIN }, TK.ql1);
    k('G4 quản lý không đổi được số phút nhắc → 403', la(qlDoi, 403), moTa(qlDoi));
    const t = await tomTat(TK.nvB);
    k('G4 tóm tắt trả cờ im lặng của giao việc + tiếng viec_moi', t.im?.giao_viec === false && t.am?.giao_viec === 'viec_moi', JSON.stringify({ im: t.im, am: t.am }));
    k('G4 ngoài giờ: im lặng (imLang của loại giao_viec)', T.imLang?.({ im_ngoai_gio: 1 }, false) === true && T.imLang?.({ im_ngoai_gio: 1 }, true) === false);
    const ct = C.coTieng || (() => 'X');
    k('G4 máy dùng chung ở quầy KHÔNG kêu; máy riêng kêu; ngoài giờ không kêu', ct(false, false) === true && ct(true, false) === false && ct(false, true) === false && ct(true, true) === false);
    const tn = { nguoi: 'nvb_gv', ds: [{ id: 1 }] };
    k('G4 đổi người / đăng xuất → thẻ nhắc của người trước KHÔNG vẽ', (C.nhacCua?.(tn, 'nva_gv') || ['X']).length === 0 && (C.nhacCua?.(tn, 'nvb_gv') || []).length === 1
      && (C.nhacCua?.(tn, undefined) || ['X']).length === 0);
    k('G4 cờ "Máy dùng chung ở quầy" lưu trên máy (localStorage, khoá có tên)', typeof C.KHOA_MAY_CHUNG === 'string' && C.KHOA_MAY_CHUNG.length > 0);
    // vòng soát 1 — chỗ NỐI thật ở components/ViecNoi.jsx (useViec + DaiViec), không chỉ hàm thuần
    const bo = new Map();
    globalThis.localStorage = { getItem: (x) => (bo.has(x) ? bo.get(x) : null), setItem: (x, y) => bo.set(x, String(y)), removeItem: (x) => bo.delete(x) };
    const VN = await dungViecNoi();
    const nhacMot = [{ id: 7, ten: 'Lau kính', muc: 'sap', han_luc: '2026-12-08T10:00:00' }];
    const mot = async (mayChung, im = false) => {   // máy đã từng hỏi (tập "đã thấy" rỗng) → nhắc mới
      bo.clear(); bo.set('viec_nhac_da_thay:nvb_gv', '[]');
      if (mayChung) bo.set(C.KHOA_MAY_CHUNG || 'x', '1');
      Object.assign(globalThis.__GV || {}, { keu: [], tom: { so: 0, nhac: nhacMot, im: { giao_viec: im }, am: { giao_viec: 'viec_moi' } } });
      const ve = VN.chay ? await VN.chay('nvb_gv') : () => ({});
      return { keu: (globalThis.__GV?.keu || []).length, cua: ve('nvb_gv'), khac: ve('nva_gv') };
    };
    const [chung, rieng, ngoaiGio] = [await mot(true), await mot(false), await mot(false, true)];
    k('G4 ViecNoi thật: máy dùng chung có nhắc mới → KHÔNG kêu; máy riêng → kêu đúng một lần', !!VN.chay && chung.keu === 0 && rieng.keu === 1, `chung ${chung.keu} · riêng ${rieng.keu}`);
    k('G4 ViecNoi thật: ngoài giờ (im) máy riêng có nhắc mới → KHÔNG kêu, thẻ vẫn vẽ', !!VN.chay && rieng.keu === 1 && ngoaiGio.keu === 0 && (ngoaiGio.cua.nhac || []).length === 1,
      `ngoài giờ ${ngoaiGio.keu}`);
    k('G4 ViecNoi thật: thẻ nhắc của nvb vẽ cho nvb (đếm vào số), đổi sang nva → KHÔNG còn thẻ', (rieng.cua.nhac || []).length === 1 && rieng.cua.so === 1
      && (rieng.khac.nhac || ['X']).length === 0 && rieng.khac.so === 0, JSON.stringify([rieng.cua.so, rieng.khac.so]));
    // vòng sửa 4 — nhánh "việc chờ kiểm mới" của cùng hook: dải Cần duyệt +n; tiếng theo cùng cổng máy dùng chung / ngoài giờ
    const kiemMot = async (mayChung, im = false) => {
      bo.clear(); bo.set('viec_kiem_da_thay:nvb_gv', '[]');
      if (mayChung) bo.set(C.KHOA_MAY_CHUNG || 'x', '1');
      Object.assign(globalThis.__GV || {}, { keu: [], tom: { so: 1, nhac: [], kiem_ids: [5], im: { giao_viec: im }, am: { giao_viec: 'viec_moi' } } });
      const ve = VN.chay ? await VN.chay('nvb_gv') : () => ({});
      return { keu: (globalThis.__GV?.keu || []).length, moi: ve('nvb_gv').moi };
    };
    const [kChung, kRieng, kNgoai] = [await kiemMot(true), await kiemMot(false), await kiemMot(false, true)];
    k('G4 ViecNoi thật: việc chờ kiểm mới → dải "Cần duyệt" +1 ở mọi máy; máy riêng kêu một lần; máy dùng chung / ngoài giờ KHÔNG kêu', !!VN.chay
      && kChung.moi === 1 && kRieng.moi === 1 && kNgoai.moi === 1 && kRieng.keu === 1 && kChung.keu === 0 && kNgoai.keu === 0, JSON.stringify([kChung, kRieng, kNgoai]));
    const dai = (nh) => (VN.DaiViec ? VN.DaiViec({ viec: { moi: 0, deBiet: [], nhac: nh, xemMoi() {}, anDeBiet() {} } }) : 'X');
    const coDai = dai([{ id: 7, ten: 'Lau kính', muc: 'qua', han_luc: '2026-12-08T10:00:00' }]);
    k('G4 dải nhắc: có nhắc → một dòng "việc quá hạn" kèm tên + giờ; không nhắc → không vẽ', !!coDai && coDai !== 'X' && /1 việc quá hạn: Lau kính \(10:00\)/.test(chuTrong(coDai))
      && dai([]) === null, chuTrong(coDai));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G5] Dữ liệu — lặp một bản / ngày, dọn ảnh 30 ngày / dòng 12 tháng, sao lưu, bước nâng cấp');
  await chay('G5', async () => {
    const thu = gioHD.thuCua(NGAY), thuKhac = thu === 8 ? 2 : thu + 1;
    await tao({ ten: 'Lặp hằng ngày', giao: 'tat_ca', lap: { kieu: 'ngay' } });
    await tao({ ten: 'Lặp thứ khác', giao: 'tat_ca', lap: { kieu: 'thu', thu: [thuKhac] } });
    await ds(TK.chu); await ds(TK.nvA);
    const dem = async (ten) => Number((await db.queryOne('SELECT COUNT(*) AS n FROM kho_viec WHERE ten = ? AND ngay = ?', [ten, NGAY]).catch(() => ({ n: -1 }))).n);
    k('G5 mở danh sách hai lần → việc lặp hằng ngày đúng MỘT bản hôm nay', await dem('Lặp hằng ngày') === 1, String(await dem('Lặp hằng ngày')));
    k('G5 mẫu lặp thứ khác → hôm nay không sinh (mẫu có trong bảng)', await dem('Lặp thứ khác') === 0
      && !!(await db.queryOne("SELECT 1 AS c FROM kho_viec_mau WHERE ten = 'Lặp thứ khác'").catch(() => null)));
    if (G.sinh) { await G.sinh(db, getNow()); await G.sinh(db, getNow()); }
    k('G5 gọi sinh trực tiếp thêm hai lần → vẫn một bản', await dem('Lặp hằng ngày') === 1);
    const mai = congGiay(NGAY + 'T08:00:00', 86400);
    if (G.sinh) await G.sinh(db, mai);
    k('G5 ngày mai → sinh bản mới của ngày mai (mỗi ngày một bản)', Number((await db.queryOne('SELECT COUNT(*) AS n FROM kho_viec WHERE ten = ? AND ngay = ?', ['Lặp hằng ngày', mai.slice(0, 10)]).catch(() => ({ n: -1 }))).n) === 1);
    // vòng soát 2 — nhịp tóm tắt (mọi máy, 20 giây) tự sinh bản lặp của ngày mới, dù không ai mở danh sách giao việc
    const ngay8 = congGiay(NGAY + 'T08:00:00', 8 * 86400);
    if (G.tomTat) await G.tomTat(db, { nguoi: chu.username, vaiTro: 'owner', ca: null }, ngay8);
    const sinhTT = Number((await db.queryOne('SELECT COUNT(*) AS n FROM kho_viec WHERE ten = ? AND ngay = ?', ['Lặp thứ khác', ngay8.slice(0, 10)]).catch(() => ({ n: -1 }))).n);
    k('G5 tóm tắt (nhịp hỏi) ngày mới → sinh bản lặp hôm đó (không cần mở danh sách)', sinhTT === 1, String(sinhTT));
    // sinh giao trước khi ai mở Kho một ngày mới → việc Kho của ngày đó vẫn sinh
    const ngayMoi = congGiay(NGAY + 'T08:00:00', 3 * 86400);
    if (G.sinh) await G.sinh(db, ngayMoi);
    const vk = await db.query("SELECT 1 FROM kho_viec WHERE ngay = ? AND loai = 'bangiao'", [ngayMoi.slice(0, 10)]).catch(() => []);
    const khoSinh = await db.query('SELECT 1 FROM kho_viec WHERE ngay = ? AND nguoi_giao IS NOT NULL', [ngayMoi.slice(0, 10)]).catch(() => []);
    const vien = require(path.join(MAY_CHU, 'kho', 'viec.js'));
    await vien.homNay(db, { vaiTro: 'owner', ca: null, luc: ngayMoi }).catch(() => null);
    const vk2 = await db.query("SELECT 1 FROM kho_viec WHERE ngay = ? AND loai = 'bangiao'", [ngayMoi.slice(0, 10)]).catch(() => []);
    k('[K5] G5 bản lặp giao sinh trước → mở Kho cùng ngày vẫn sinh việc Kho (bàn giao…)', khoSinh.length > 0 && !vk.length && vk2.length === 1, `${khoSinh.length}/${vk2.length}`);
    // vòng soát 1 — Ngừng lặp: chỉ người giao / chủ quán; xong thì ngày sau không sinh, nút + nhãn lặp tắt, bấm lại → 404
    const banLap = await db.queryOne('SELECT id FROM kho_viec WHERE ten = ? AND ngay = ?', ['Lặp hằng ngày', NGAY]).catch(() => null);
    const lapId = Number(banLap?.id) || 0;
    const truocNg = (await ds(TK.ql1)).find((v) => v.id === lapId);
    const [ngQl2, ngNv] = [await goi('DELETE', `/pos/viec/giao/${lapId}/lap`, undefined, TK.ql2), await goi('DELETE', `/pos/viec/giao/${lapId}/lap`, undefined, TK.nvA)];
    const ngOk = await goi('DELETE', `/pos/viec/giao/${lapId}/lap`, undefined, TK.ql1), ngLai = await goi('DELETE', `/pos/viec/giao/${lapId}/lap`, undefined, TK.ql1);
    const sauNg = (await ds(TK.ql1)).find((v) => v.id === lapId);
    const ngayKia = congGiay(NGAY + 'T08:00:00', 5 * 86400);
    if (G.sinh) await G.sinh(db, ngayKia);
    const sinhSau = Number((await db.queryOne('SELECT COUNT(*) AS n FROM kho_viec WHERE ten = ? AND ngay = ?', ['Lặp hằng ngày', ngayKia.slice(0, 10)]).catch(() => ({ n: -1 }))).n);
    k('G5 Ngừng lặp: quản lý khác / nhân viên → 403; người giao → 200; bấm lại → 404; ngày sau không sinh; nút + nhãn "lặp lại" tắt (bản hôm nay giữ)',
      truocNg?.duoc_ngung_lap === true && truocNg?.lap === true && la(ngQl2, 403) && la(ngNv, 403) && la(ngOk, 200) && la(ngLai, 404) && sinhSau === 0
      && !!sauNg && sauNg.duoc_ngung_lap === false && sauNg.lap === false, [ngQl2, ngNv, ngOk, ngLai].map(moTa).join(' / ') + ` · sinh ${sinhSau}`);
    // dọn ảnh: đúng 30 ngày xoá, 30 ngày − 1 giây giữ (so bằng)
    const A = '2026-11-01T10:00:00';
    await db.run('INSERT OR REPLACE INTO kho_anh_viec (viec_id, kieu, du_lieu, co, luc) VALUES (?, ?, ?, ?, ?)', [LAU, 'image/png', PNG.toString('base64'), PNG.length, A]).catch(() => null);
    await db.run('UPDATE kho_viec SET co_anh = 1 WHERE id = ?', [LAU]).catch(() => null);
    const conAnh = async () => !!(await db.queryOne('SELECT 1 AS c FROM kho_anh_viec WHERE viec_id = ?', [LAU]).catch(() => null));
    if (G.don) await G.don(db, congGiay(A, 30 * 86400 - 1));
    const giu29 = await conAnh();
    if (G.don) await G.don(db, congGiay(A, 30 * 86400));
    const xoa30 = !(await conAnh());
    k('G5 ảnh: 30 ngày − 1 giây GIỮ, đúng 30 ngày XOÁ', giu29 && xoa30, `giữ ${giu29} · xoá ${xoa30}`);
    k('G5 xoá ảnh vẫn giữ dòng việc + dấu "đã có ảnh"', Number((await dong(LAU))?.co_anh) === 1);
    const xemAnh = await goi('GET', `/pos/viec/giao/${LAU}/anh`, undefined, TK.nvB);
    k('G5 ảnh đã dọn → 404 ANH_KHONG_CO (không sập)', la(xemAnh, 404, 'ANH_KHONG_CO'), moTa(xemAnh));
    // dòng 12 tháng: ngày mốc (hôm nay − 12 tháng) GIỮ, trước mốc một ngày XOÁ; việc Kho cũ không đụng
    const ref = '2026-12-08T09:00:00';
    const chen = (ten, ngay, giao = 'ql1_gv') => db.run(`INSERT INTO kho_viec (ngay, ten, giao, loai, thu_tu, tao_luc, nguoi_giao)
      VALUES (?, ?, 'tat_ca', 'thuong', 0, ?, ?)`, [ngay, ten, ngay + 'T08:00:00', giao]).catch(() => null);
    await chen('Cũ đúng mốc', '2025-12-08'); await chen('Cũ trước mốc', '2025-12-07'); await chen('Kho cũ', '2025-01-01', null);
    if (G.don) await G.don(db, ref);
    const con = async (ten) => !!(await db.queryOne('SELECT 1 AS c FROM kho_viec WHERE ten = ?', [ten]).catch(() => null));
    k('G5 dòng việc giao: đúng mốc 12 tháng GIỮ, trước mốc một ngày XOÁ; việc Kho cũ không đụng', await con('Cũ đúng mốc') && !(await con('Cũ trước mốc')) && await con('Kho cũ'),
      `${await con('Cũ đúng mốc')}/${await con('Cũ trước mốc')}/${await con('Kho cũ')}`);
    k('G5 hằng số có tên: giữ ảnh 30 ngày, dòng 12 tháng (Cài đặt việc trả về)', T.GIU_ANH_NGAY === 30 && T.GIU_DONG_THANG === 12
      && (await goi('GET', '/pos/viec/cai-dat', undefined, TK.chu)).j.giu?.anh_ngay === 30);
    const bk = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    const khongXuat = (bk.match(/BANG_KHONG_XUAT_EXCEL\s*=\s*\[([^\]]*)\]/) || [, ''])[1];
    k('G5 sao lưu: mẫu việc, việc, cài đặt việc trong BACKUP_TABLES; ảnh việc KHÔNG (danh sách không xuất Excel)', /name: 'kho_viec_mau'/.test(bk) && /name: 'kho_viec'/.test(bk)
      && /name: 'pos_viec_cai_dat'/.test(bk) && !/name: 'kho_anh_viec'/.test(bk) && /'kho_anh_viec'/.test(khongXuat));
    const buoc = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).find((f) => /^07\d_giao_viec\.js$/.test(f));
    const nc = buoc ? fs.readFileSync(path.join(MAY_CHU, 'nang_cap', buoc), 'utf8') : '';
    k('G5 bước nâng cấp chỉ THÊM (không DROP / DELETE / UPDATE, cột qua themCot)', !!buoc && !/DROP|DELETE|UPDATE /i.test(nc) && /themCot\('kho_viec'/.test(nc), buoc || 'không có bước');
    let chayLai = false;
    if (buoc) {
      const truocCot = JSON.stringify(await db.query('PRAGMA table_info(kho_viec)'));
      const { trongGiaoDich } = require(path.join(MAY_CHU, 'routes', 'wallets.js'));
      await trongGiaoDich((tx) => require(path.join(MAY_CHU, 'nang_cap', buoc)).chay(tx, { themCot: async () => {} }));
      chayLai = JSON.stringify(await db.query('PRAGMA table_info(kho_viec)')) === truocCot;
    }
    k('G5 chạy lại bước nâng cấp không đổi gì', chayLai, String(chayLai));
  });

  noiLai();
  console.log(`\nGIAO-VIEC-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
