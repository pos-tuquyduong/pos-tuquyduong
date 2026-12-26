#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ QUYEN-THEM-2 lượt 3 (chủ quán chốt 26.12) — F2A: duyệt phiếu kho hỏi PIN như duyệt huỷ đơn (chủ quán PIN chủ quán, quản lý PIN duyệt 6 số) ở
 *  MỌI đường duyệt (cửa máy chủ POST /kho/phieu/:id/duyet là cổng thật; nút ở Việc › Cần duyệt và trong phiếu mở hộp HoiPin). F2B: thẻ Cần duyệt ghi
 *  "<Tên người gửi> nhờ bạn duyệt" / "<Tên> nhờ <Người được chọn> duyệt" (tên hiển thị, không có → tên đăng nhập) cho phiếu kho + xin huỷ đơn giao.
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc: duyệt phiếu kho không đòi PIN; /viec/hop không trả tên; không HoiPinDuyet.jsx / dongNho).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUYENTHEM2_pin.js   [--may-chu <bản sao server/>]   (đột biến viec/QUYEN-THEM-2/dot_bien.py)
 *  Khuôn thu_QUYENTHEM2.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8), router thật qua HTTP thật; màn dựng bằng esbuild + hook tối giản.
 *  [F…] = PIN duyệt phiếu kho · [B…] = tên trên thẻ · [K5] = luồng cũ phải KHÔNG bị chặn / không bị hỏi PIN · [UI] = màn.
 *  Vai: chu (chủ quán) · ha (quản lý ĐƯỢC chọn) · minh (quản lý khác) · khoa (quản lý — ca khoá thử) · tuan (quản lý CHƯA đặt PIN duyệt)
 *       · lan (nhân viên, tên hiển thị "Lan") · nv3 (nhân viên, tên hiển thị NULL) · nv4 (nhân viên, tên hiển thị chỉ khoảng trắng).
 * ════════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const { donCu, laDonCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const SRC = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quyenthem2pin_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(8).toString('hex');
process.env.JWT_SECRET = 'thu_qt2p_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_qt2p_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => { try { return JSON.stringify(x); } catch { return String(x); } };
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, String(e && e.stack || e).slice(0, 300)); } };

// ── [UI] dựng thành phần THẬT bằng esbuild — react thay bằng bộ hook tối giản (khuôn thu_QUYENTHEM2.js), mô-đun ngoài bằng vỏ ──
const MAN = globalThis.__QT2P = { s: [], i: 0, fx: [] };
const khe = (dau) => { const i = MAN.i++; if (!(i in MAN.s)) MAN.s[i] = dau(); return MAN.s[i]; };
MAN.R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }),
  useEffect(fn, deps) { const s = khe(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; MAN.fx.push(fn); } },
  useState(d) { const s = khe(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
  useRef(d) { return khe(() => ({ current: d })); }, useCallback: (fn) => fn, useMemo: (fn) => fn() };
MAN.R.jsxs = MAN.R.jsx;
async function dungModule(tep, vo) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tat = { react: 'module.exports = globalThis.__QT2P.R;', 'react/jsx-runtime': 'module.exports = globalThis.__QT2P.R;', ...vo };
  const khop = (q) => Object.keys(tat).find((x) => x === q || (/[/.]/.test(x) && q.endsWith(x)));
  const kq = await esbuild.build({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: tat[a.path], loader: 'js' }));
    } }] });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}
const thuDung = async (tep, vo) => { try { return fs.existsSync(tep) ? await dungModule(tep, vo) : {}; } catch (e) { return { loiDung: String(e && e.message || e).slice(0, 200) }; } };
const doiNhip = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };
/** Chữ của cây (thành phần hàm KHÔNG được gọi — chỉ chữ trong thẻ thường) · tìm phần tử theo vị từ. */
const phang = (n) => (n == null || typeof n === 'boolean' ? '' : typeof n === 'string' || typeof n === 'number' ? String(n)
  : Array.isArray(n) ? n.map(phang).join('') : n.props ? phang(n.props.children) : '');
const tim = (n, f, ra = []) => {
  if (Array.isArray(n)) n.forEach((x) => tim(x, f, ra));
  else if (n && typeof n === 'object' && n.props) { if (f(n)) ra.push(n); tim(n.props.children, f, ra); }
  return ra;
};
const tenKieu = (n) => (typeof n?.type === 'function' ? n.type.name : n?.type);

async function main() {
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
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'damages']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  // ── Dữ liệu nền ──
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  for (const [key, v] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['thanh_toan_payos_bat_buoc', '0']]) {
    await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]);
  }
  const PIN = '2468', PD = '135791';
  await db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)`, [await bcrypt.hash(PIN, 4), getNow()]);
  const chuRow = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const CHU = chuRow.username;
  await db.run('UPDATE pos_users SET display_name = ? WHERE id = ?', ['Chủ quán Tứ', chuRow.id]);
  const id = { chu: chuRow.id }, tk = {};
  for (const [u, vai, ten] of [['ha', 'manager', 'Quản lý Hà'], ['minh', 'manager', 'Quản lý Minh'], ['khoa', 'manager', 'Quản lý Khoa'], ['tuan', 'manager', 'Quản lý Tuấn'],
    ['lan', 'staff', 'Lan'], ['nv3', 'staff', null], ['nv4', 'staff', '   ']]) {
    id[u] = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [u, ten, vai])).lastInsertRowid);
  }
  for (const u of ['ha', 'minh', 'khoa']) await db.run('UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ?', [await bcrypt.hash(PD, 4), id[u]]).catch(() => {});
  for (const u of Object.keys(id)) tk[u] = jwt.sign({ userId: id[u] }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (method, url, body, ai = 'chu') => {
    if (method === 'POST' && url === '/orders' && laDonCu(body)) return donCu(MAY_CHU, body).then((x) => ({ ...x.body, status: x.status }));
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk[ai] } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.code === code);
  const tuChoi = (r) => r.status >= 400 && r.status < 500;
  const quyen = async (vai, q, bat) => {
    await db.run('DELETE FROM pos_permissions WHERE role = ? AND permission = ?', [vai, q]);
    await db.run('INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)', [vai, q, bat ? 1 : 0, getNow()]);
  };
  const caiDat = (loai, aiDuyet) => db.run(`INSERT INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio, sua_boi, sua_luc) VALUES (?, ?, 1, 30, 0, 'thu', ?)
    ON CONFLICT(loai) DO UPDATE SET ai_duyet = excluded.ai_duyet`, [loai, aiDuyet, getNow()]);
  await caiDat('phieu_kho', 'ql');

  // Kho: một nguyên liệu nhập sẵn 1.000 g · một món pha chế 1 g / phần
  const nl = Number((await db.run(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, kiem_hang_ngay, dang_dung, tao_luc)
    VALUES ('NL qt2p', 'nl qt2p', NULL, 'g', 'g', 1, 1000, 1, 1, '2026-12-01T00:00:00')`)).lastInsertRowid);
  const nhap = await goi('POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nl, luong: 1000 }], ma_gui: 'qt2p-nhap' });
  const sp = Number((await db.run("INSERT INTO pos_products (code, name, category, price, unit, is_active) VALUES ('QT2P', 'Món qt2p', 'drink', 20000, 'ly', 1)")).lastInsertRowid);
  const ct = await goi('PUT', `/kho/san-pham/${sp}`, { kieu: 'lam_san', han_ngay: 3, cong_thuc: [{ nguyen_lieu_id: nl, luong: 1 }] });
  k('nền: nhập 1.000 g nguyên liệu, món pha chế 1 g / phần', la(nhap, 200) && la(ct, 200), `${moTa(nhap)} / ${moTa(ct)}`);

  const THAN = { PS: { su_co: 'hong', muc: [{ nguyen_lieu_id: nl, luong: 1 }] }, PX: { mon: [{ san_pham_id: sp, so_phan: 1 }] },
    DH_VUOT: { nguyen_lieu: [{ nguyen_lieu_id: nl, luong: 600 }], mon: [] } };   // 600.000 đ — vượt hạn mức đặt hàng mặc định 500.000
  const CUA = { PS: 'phieu-phat-sinh', PX: 'phieu-xuat', DH_VUOT: 'phieu-dat' };
  /** → { r, p: dòng kho_phieu tạo theo ma_gui (null = không tạo) } */
  const tao = async (loai, ai, them = {}) => {
    const ma = 'qt2p-' + ngauNhien();
    const r = await goi('POST', `/kho/${CUA[loai]}`, { ...THAN[loai], ...them, ma_gui: ma }, ai);
    return { r, p: await mot('SELECT * FROM kho_phieu WHERE ma_gui = ?', [ma]) };
  };
  const phieu = (pid) => mot('SELECT * FROM kho_phieu WHERE id = ?', [pid]);
  const duyet = (pid, ai, than) => goi('POST', `/kho/phieu/${pid}/duyet`, than, ai);
  const DUNG = (ai) => (ai === 'chu' ? { pin: PIN } : { pin_duyet: PD });
  const tonNL = () => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [nl]);
  /** Phiếu không đổi: vẫn chờ duyệt, chưa người duyệt, tồn bằng trước. */
  const yNguyen = async (pid, ton0) => { const p = await phieu(pid); return p?.trang_thai === 'cho_duyet' && p?.nguoi_duyet == null && (await tonNL()) === ton0; };

  console.log('\nTHỬ QUYEN-THEM-2 lượt 3 — duyệt phiếu kho hỏi PIN · thẻ "… nhờ … duyệt"');

  // ═══════════════════════════════════════════════════════════════════
  muc('[F] cửa máy chủ POST /kho/phieu/:id/duyet đòi PIN — thiếu / sai → từ chối, phiếu không đổi, kho không trừ');
  await chay('F', async () => {
    const t = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const ton0 = await tonNL();
    const f1 = await duyet(t.p?.id, 'ha');
    k('F1 quản lý ha (được chọn) duyệt KHÔNG gửi PIN → 400 PIN_DUYET_SAI; phiếu vẫn chờ, không người duyệt, tồn không đổi', la(f1, 400, 'PIN_DUYET_SAI') && await yNguyen(t.p?.id, ton0), moTa(f1));
    const f2 = await duyet(t.p?.id, 'ha', { pin_duyet: '000000' });
    k('F2 ha gõ SAI PIN duyệt → 400 PIN_DUYET_SAI; phiếu không đổi, tồn không đổi', la(f2, 400, 'PIN_DUYET_SAI') && await yNguyen(t.p?.id, ton0), moTa(f2));
    const f2b = await duyet(t.p?.id, 'ha', { pin: PIN });
    k('F2b ha gửi PIN CHỦ QUÁN (trường pin) thay PIN duyệt → 400 PIN_DUYET_SAI (quản lý chỉ PIN duyệt của mình); phiếu không đổi', la(f2b, 400, 'PIN_DUYET_SAI')
      && await yNguyen(t.p?.id, ton0), moTa(f2b));
    const f3 = await duyet(t.p?.id, 'ha', DUNG('ha'));
    const p3 = await phieu(t.p?.id);
    k('F3 ha gõ ĐÚNG PIN duyệt → 200, đã duyệt bởi ha, tồn trừ đúng 1 g', la(f3, 200) && p3?.trang_thai === 'da_duyet' && p3?.nguoi_duyet === 'ha' && (await tonNL()) === ton0 - 1,
      `${moTa(f3)} · ${p3?.trang_thai} · tồn ${ton0} → ${await tonNL()}`);

    const c = await tao('PX', 'lan');   // không chọn ai → chủ quán
    const tonC = await tonNL();
    const f4a = await duyet(c.p?.id, 'chu');
    const f4b = await duyet(c.p?.id, 'chu', { pin: '9999' });
    k('F4 chủ quán duyệt KHÔNG PIN / SAI PIN chủ quán → 400 PIN_CHU_QUAN_* cả hai; phiếu không đổi, kho không trừ',
      f4a.status === 400 && /^PIN_CHU_QUAN_/.test(f4a.code || '') && la(f4b, 400, 'PIN_CHU_QUAN_SAI') && await yNguyen(c.p?.id, tonC), `${moTa(f4a)} / ${moTa(f4b)}`);
    const f4c = await duyet(c.p?.id, 'chu', { pin_duyet: PIN });
    k('F4c chủ quán gửi pin_duyet thay pin → bị từ chối (chủ quán chỉ PIN chủ quán); phiếu không đổi', tuChoi(f4c) && await yNguyen(c.p?.id, tonC), moTa(f4c));
    const f5 = await duyet(c.p?.id, 'chu', DUNG('chu'));
    k('F5 chủ quán gõ ĐÚNG PIN chủ quán → 200, đã duyệt bởi chủ quán, tồn trừ', la(f5, 200) && (await phieu(c.p?.id))?.nguoi_duyet === CHU && (await tonNL()) < tonC, moTa(f5));

    const u = await tao('PS', 'lan', { nguoi_duyet: 'tuan' });
    const tonU = await tonNL();
    const f6 = await duyet(u.p?.id, 'tuan', { pin_duyet: PD });
    k('F6 quản lý tuan CHƯA đặt PIN duyệt → 403 CAN_DAT_PIN_DUYET, lời nói cách đặt (không lỗi trống); phiếu không đổi', u.p?.nguoi_duyet_chon === 'tuan'
      && la(f6, 403, 'CAN_DAT_PIN_DUYET') && /đặt PIN/i.test(f6.error || '') && await yNguyen(u.p?.id, tonU), `${u.p?.nguoi_duyet_chon} · ${moTa(f6)}`);

    // F8 — kiểm TRƯỚC PIN (không tốn lượt gõ): minh không được chọn, gõ sai 7 lần → luôn 403 NGUOI_DUYET_KHAC; rồi minh duyệt phiếu gửi minh bằng PIN đúng → 200
    const m = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const ketQuaM = [];
    for (let i = 0; i < 7; i++) ketQuaM.push(await duyet(m.p?.id, 'minh', { pin_duyet: '111111' }));
    const mm = await tao('PS', 'lan', { nguoi_duyet: 'minh' });
    const f8 = await duyet(mm.p?.id, 'minh', DUNG('minh'));
    k('F8 minh (KHÔNG được chọn) gõ sai PIN 7 lần → cả 7 lần 403 NGUOI_DUYET_KHAC (báo trước PIN); minh duyệt phiếu gửi minh bằng PIN đúng → 200 (không bị khoá)',
      m.p?.nguoi_duyet_chon === 'ha' && ketQuaM.every((r) => la(r, 403, 'NGUOI_DUYET_KHAC')) && la(f8, 200), `${ketQuaM.map(moTa).join(' | ').slice(0, 160)} · ${moTa(f8)}`);

    const f9a = await duyet(t.p?.id, 'chu');
    k('F9a phiếu ĐÃ duyệt, chủ quán bấm không PIN → 409 PHIEU_DA_XU_LY (báo trước PIN)', la(f9a, 409, 'PHIEU_DA_XU_LY'), moTa(f9a));
    await caiDat('phieu_kho', 'chu');
    const q = await tao('PS', 'ha');   // "Chỉ chủ quán": quản lý tạo → phiếu chờ chủ quán
    await caiDat('phieu_kho', 'ql');
    const f9b = await duyet(q.p?.id, 'ha');
    k('F9b người TẠO (quản lý ha) tự bấm duyệt không PIN → 403 TU_DUYET (báo trước PIN, như cũ)', q.p?.trang_thai === 'cho_duyet' && la(f9b, 403, 'TU_DUYET'), `${q.p?.trang_thai} · ${moTa(f9b)}`);
    const dv = await tao('DH_VUOT', 'lan');
    const f9c = await duyet(dv.p?.id, 'ha');
    k('F9c đơn đặt hàng VƯỢT hạn mức, quản lý bấm không PIN → 403 (chỉ chủ quán — báo trước PIN), đơn vẫn chờ', f9c.status === 403 && /^(CAN_CHU_QUAN|NGUOI_DUYET_KHAC)$/.test(f9c.code || '')
      && (await phieu(dv.p?.id))?.trang_thai === 'cho_duyet', moTa(f9c));
    // F9e — ĐH vượt hạn mức nay luôn gửi chủ quán (F9c đi nhánh NGUOI_DUYET_KHAC); CAN_CHU_QUAN chỉ còn gặp ở ĐH CŨ (trước nâng cấp, không người được chọn)
    await db.run('UPDATE kho_phieu SET nguoi_duyet_chon = NULL WHERE id = ?', [dv.p?.id]).catch(() => {});   // gốc chưa có cột: bỏ qua, bài chạy hết
    const f9e = await duyet(dv.p?.id, 'ha'), f9e2 = await duyet(dv.p?.id, 'ha', DUNG('ha'));
    k('F9e ĐH CŨ vượt hạn mức (không người được chọn): quản lý bấm không PIN → 403 CAN_CHU_QUAN (trước PIN); có PIN đúng → vẫn 403 CAN_CHU_QUAN, đơn vẫn chờ',
      la(f9e, 403, 'CAN_CHU_QUAN') && la(f9e2, 403, 'CAN_CHU_QUAN') && (await phieu(dv.p?.id))?.trang_thai === 'cho_duyet', `${moTa(f9e)} / ${moTa(f9e2)}`);
    const f9d = await duyet(999999, 'ha');
    k('F9d phiếu không có, không PIN → 404 KHONG_THAY (báo trước PIN)', la(f9d, 404, 'KHONG_THAY'), moTa(f9d));

    // F10 — hai người cùng bấm (ha được chọn + chủ quán), PIN đúng → đúng MỘT lần duyệt, tồn trừ MỘT lần
    const d = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const tonD = await tonNL();
    const [r1, r2] = await Promise.all([duyet(d.p?.id, 'ha', DUNG('ha')), duyet(d.p?.id, 'chu', DUNG('chu'))]);
    const ok = [r1, r2].filter((r) => r.status === 200).length;
    k('F10 ha + chủ quán cùng bấm Duyệt (PIN đúng) → đúng MỘT 200, người kia 409 PHIEU_DA_XU_LY; phiếu đã duyệt, tồn trừ đúng 1 g', ok === 1
      && [r1, r2].some((r) => la(r, 409, 'PHIEU_DA_XU_LY')) && (await phieu(d.p?.id))?.trang_thai === 'da_duyet' && (await tonNL()) === tonD - 1,
    `${moTa(r1)} / ${moTa(r2)} · tồn ${tonD} → ${await tonNL()}`);

    // F7 — cùng luật khoá thử đang có (giuLuot: 5 lần sai / 15 phút): khoa sai 5 lần → lần 6 kể cả PIN đúng → 429; chủ quán vẫn duyệt được (việc không treo)
    const kh = await tao('PS', 'lan', { nguoi_duyet: 'khoa' });
    const tonK = await tonNL();
    const sai5 = [];
    for (let i = 0; i < 5; i++) sai5.push(await duyet(kh.p?.id, 'khoa', { pin_duyet: '222222' }));
    const f7 = await duyet(kh.p?.id, 'khoa', DUNG('khoa'));
    k('F7 khoa gõ sai 5 lần (400 PIN_DUYET_SAI) → lần 6 dù PIN đúng → 429 QUA_NHIEU_LAN; phiếu không đổi', kh.p?.nguoi_duyet_chon === 'khoa'
      && sai5.every((r) => la(r, 400, 'PIN_DUYET_SAI')) && la(f7, 429, 'QUA_NHIEU_LAN') && await yNguyen(kh.p?.id, tonK), `${sai5.map((r) => r.code).join(',')} · ${moTa(f7)}`);
    const f7b = await duyet(kh.p?.id, 'chu', DUNG('chu'));
    k('[K5] F7b phiếu gửi khoa (đang bị khoá thử) → chủ quán duyệt bằng PIN chủ quán được (200)', la(f7b, 200) && (await phieu(kh.p?.id))?.trang_thai === 'da_duyet', moTa(f7b));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[K5] luồng không hỏi PIN: phiếu tự duyệt lúc tạo · từ chối · phiếu cũ (trước nâng cấp) duyệt được có PIN');
  await chay('K5', async () => {
    const ps = await tao('PS', 'ha'), px = await tao('PX', 'ha');
    k('[K5] K1 quản lý ha tạo phiếu phát sinh + phiếu xuất (tự duyệt theo quyền) KHÔNG gửi PIN → 200, đã duyệt ngay', la(ps.r, 200) && la(px.r, 200)
      && ps.p?.trang_thai === 'da_duyet' && px.p?.trang_thai === 'da_duyet', `${moTa(ps.r)} · ${ps.p?.trang_thai} / ${moTa(px.r)} · ${px.p?.trang_thai}`);
    const pc = await tao('PX', 'chu');
    k('[K5] K2 chủ quán tạo phiếu xuất KHÔNG gửi PIN → 200, đã duyệt ngay', la(pc.r, 200) && pc.p?.trang_thai === 'da_duyet', `${moTa(pc.r)} · ${pc.p?.trang_thai}`);
    const t = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const tc = await goi('POST', `/kho/phieu/${t.p?.id}/tu-choi`, { ly_do: 'thử từ chối' }, 'ha');
    k('[K5] K3 ha TỪ CHỐI phiếu gửi mình KHÔNG gửi PIN → 200, phiếu huỷ (như từ chối xin huỷ đơn)', la(tc, 200) && (await phieu(t.p?.id))?.trang_thai === 'huy', moTa(tc));
    const cu = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    await db.run('UPDATE kho_phieu SET nguoi_duyet_chon = NULL WHERE id = ?', [cu.p?.id]).catch(() => {});   // phiếu tạo trước nâng cấp: không người được chọn
    const ton0 = await tonNL();
    const k4a = await duyet(cu.p?.id, 'minh');
    const k4b = await duyet(cu.p?.id, 'minh', DUNG('minh'));
    k('K4 phiếu CŨ (không người được chọn): minh bấm không PIN → 400 PIN_DUYET_SAI, phiếu không đổi; có PIN → 200 (duyệt được như hôm nay)', la(k4a, 400, 'PIN_DUYET_SAI')
      && la(k4b, 200) && (await phieu(cu.p?.id))?.trang_thai === 'da_duyet' && (await tonNL()) === ton0 - 1, `${moTa(k4a)} / ${moTa(k4b)}`);
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[B] /viec/hop trả tên HIỂN THỊ người gửi + người được chọn (phiếu kho + xin huỷ đơn giao); không tên hiển thị → tên đăng nhập');
  await chay('B', async () => {
    const pLan = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const pNv3 = await tao('PS', 'nv3', { nguoi_duyet: 'ha' });
    const pNv4 = await tao('PS', 'nv4', { nguoi_duyet: 'ha' });
    const pCu = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    await db.run('UPDATE kho_phieu SET nguoi_duyet_chon = NULL WHERE id = ?', [pCu.p?.id]).catch(() => {});
    // yêu cầu huỷ đơn giao khách chưa tài khoản (khuôn thu_QUYENTHEM2 [H])
    const ds = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');
    for (const [i, g] of [25000, 20000, 50000].entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, ds[i].id]);
    const mon = (i) => ({ product_id: ds[i].id, sx_product_type: ds[i].sx_product_type, sx_product_id: ds[i].sx_product_id, quantity: 1 });
    let soThe = 0;
    const donGiao = async () => {
      const r = await goi('POST', '/orders', { customer_name: 'Khách QT2P', items: [mon(2), mon(0)], payment_method: 'cash', cash_amount: 75000 });
      if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
      await db.run(`INSERT INTO pos_giao_chuyen (order_id, ma_bao_phi, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, phi_khach, tao_luc, ma_ahamove)
        VALUES (?, ?, 'Người nhận', '0912000111', 'Số 1', 'BIKE', 'moi', 0, ?, NULL)`, [r.order.id, 'BPQT2P' + (++soThe), getNow()]);
      return r.order;
    };
    const HUY = 'huy_hoan_ngoai_may';
    await quyen('staff', 'cancel_order', 1);
    await caiDat(HUY, 'ql');
    const oLan = await donGiao(), oNv3 = await donGiao();
    const xLan = await goi('POST', '/viec/yeu-cau', { loai: HUY, order_id: oLan.id, ly_do_ma: 'khach_doi_y', hoan_ngoai_may: 'tien_mat', nguoi_duyet: 'ha' }, 'lan');
    const xNv3 = await goi('POST', '/viec/yeu-cau', { loai: HUY, order_id: oNv3.id, ly_do_ma: 'khach_doi_y', hoan_ngoai_may: 'tien_mat', nguoi_duyet: 'ha' }, 'nv3');
    k('nền B: 4 phiếu chờ gửi ha (một làm phiếu cũ) + 2 yêu cầu huỷ gửi ha', [pLan, pNv3, pNv4, pCu].every((t) => la(t.r, 200) && t.p?.trang_thai === 'cho_duyet')
      && la(xLan, 200) && la(xNv3, 200), `${moTa(xLan)} / ${moTa(xNv3)}`);
    const hopHa = await goi('GET', '/viec/hop', undefined, 'ha'), hopChu = await goi('GET', '/viec/hop', undefined, 'chu');
    const pk = (h, t) => (h.phieu_kho || []).find((p) => Number(p.id) === Number(t.p?.id)) || {};
    const yc = (h, o) => (h.cho || []).find((y) => y.loai === HUY && Number(y.doi_tuong_id) === Number(o.id)) || {};
    const ten = (x) => J([x.ten_gui, x.ten_chon]);
    k('B1 hộp của ha: phiếu kho lan gửi ha → ten_gui "Lan", ten_chon "Quản lý Hà" (tên hiển thị, không phải tên đăng nhập)', ten(pk(hopHa, pLan)) === J(['Lan', 'Quản lý Hà']),
      ten(pk(hopHa, pLan)));
    k('B1b hộp của ha: yêu cầu huỷ đơn lan gửi ha → ten_gui "Lan", ten_chon "Quản lý Hà"', ten(yc(hopHa, oLan)) === J(['Lan', 'Quản lý Hà']), ten(yc(hopHa, oLan)));
    k('B1c hộp của chủ quán: cùng phiếu + yêu cầu (gửi ha) → ten_chon "Quản lý Hà" (màn ghi "Lan nhờ Quản lý Hà duyệt")', ten(pk(hopChu, pLan)) === J(['Lan', 'Quản lý Hà'])
      && ten(yc(hopChu, oLan)) === J(['Lan', 'Quản lý Hà']), `${ten(pk(hopChu, pLan))} · ${ten(yc(hopChu, oLan))}`);
    k('B2 người gửi KHÔNG có tên hiển thị (NULL) → tên đăng nhập "nv3" (phiếu kho + yêu cầu huỷ)', pk(hopHa, pNv3).ten_gui === 'nv3' && yc(hopHa, oNv3).ten_gui === 'nv3',
      `${pk(hopHa, pNv3).ten_gui} · ${yc(hopHa, oNv3).ten_gui}`);
    k('B2b tên hiển thị chỉ khoảng trắng → tên đăng nhập "nv4"', pk(hopHa, pNv4).ten_gui === 'nv4', J(pk(hopHa, pNv4).ten_gui));
    const c = pk(hopHa, pCu);
    k('[K5] B3 phiếu CŨ (không người được chọn) vẫn trong hộp của ha, KHÔNG kèm ten_gui / ten_chon (màn giữ dòng cũ "lan tạo lúc …")', c.id != null && c.ten_gui === undefined
      && c.ten_chon === undefined, J(c).slice(0, 160));
  });

  // ═══════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════
  muc('[T] duyetPhieu (trong giao dịch) TỰ kiểm lại khi lớp kiểm-trước-PIN bị vượt — gọi thẳng hàm như cửa gọi sau PIN');
  await chay('T', async () => {
    const khoDL = require(path.join(MAY_CHU, 'kho', 'duLieu.js'));
    const goiHam = (pid, ai, vai) => khoDL.duyetPhieu(db, Number(pid), ai, getNow(), vai).catch((e) => ({ loi: [0, { code: 'NEM:' + String(e && e.message || e).slice(0, 60) }] }));
    const ma = (r) => r?.loi?.[1]?.code || (r?.loi ? '?' : 'KHONG_LOI');
    const t1 = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const r1 = await goiHam(t1.p?.id, 'minh', 'manager');
    k('T1 phiếu gửi ha, minh gọi duyetPhieu → 403 NGUOI_DUYET_KHAC, phiếu vẫn chờ', r1?.loi?.[0] === 403 && ma(r1) === 'NGUOI_DUYET_KHAC'
      && (await phieu(t1.p?.id))?.trang_thai === 'cho_duyet', ma(r1));
    await caiDat('phieu_kho', 'chu');
    const t2 = await tao('PS', 'ha');   // "Chỉ chủ quán": quản lý tạo → chờ chủ quán
    await caiDat('phieu_kho', 'ql');
    const r2 = await goiHam(t2.p?.id, 'ha', 'manager');
    k('T2 người TẠO (ha) gọi duyetPhieu phiếu chờ gửi chủ quán → 403 TU_DUYET (không NGUOI_DUYET_KHAC), phiếu vẫn chờ', t2.p?.trang_thai === 'cho_duyet'
      && ma(r2) === 'TU_DUYET' && (await phieu(t2.p?.id))?.trang_thai === 'cho_duyet', `${t2.p?.trang_thai} · ${ma(r2)}`);
    const dv = await tao('DH_VUOT', 'lan');
    await db.run('UPDATE kho_phieu SET nguoi_duyet_chon = NULL WHERE id = ?', [dv.p?.id]).catch(() => {});   // gốc chưa có cột: bỏ qua, bài chạy hết
    const r4 = await goiHam(dv.p?.id, 'ha', 'manager');
    k('T4 ĐH CŨ vượt hạn mức, quản lý gọi duyetPhieu → 403 CAN_CHU_QUAN, đơn vẫn chờ', ma(r4) === 'CAN_CHU_QUAN' && (await phieu(dv.p?.id))?.trang_thai === 'cho_duyet', ma(r4));
    const px = await tao('PX', 'lan', { nguoi_duyet: 'ha' });
    await tao('PS', 'chu', { muc: [{ nguyen_lieu_id: nl, luong: await tonNL() }] });   // kho hết trước lúc duyệt
    const r3 = await goiHam(px.p?.id, 'minh', 'manager');
    k('T3 phiếu xuất gửi ha, kho đã hết: minh gọi duyetPhieu → 403 NGUOI_DUYET_KHAC (TRƯỚC phép thiếu kho — không lộ kho), phiếu vẫn chờ',
      px.p?.trang_thai === 'cho_duyet' && ma(r3) === 'NGUOI_DUYET_KHAC' && (await phieu(px.p?.id))?.trang_thai === 'cho_duyet', `${px.p?.trang_thai} · ${ma(r3)}`);
  });

  muc('[UI] màn: HoiPinDuyet (hộp PIN dùng chung) · Việc › Cần duyệt (nút Duyệt phiếu mở hộp PIN, dòng "… nhờ … duyệt") · Kho › Xem phiếu (nút Duyệt mở hộp PIN)');
  await chay('UI', async () => {
    const post = [];
    MAN.post = async (duong, than) => { post.push([duong, than]); return { phieu: { id: 7, trang_thai: 'da_duyet' }, tong: [], theo_mon: [], dong: [] }; };   // đủ dạng phiếu máy chủ trả
    MAN.bao = [];
    const VO = {
      'utils/api': `module.exports = { api: { post: (...a) => globalThis.__QT2P.post(...a), get: async () => ({ data: {} }) },
        viecApi: { hop: async () => { globalThis.__QT2P.soHop = (globalThis.__QT2P.soHop || 0) + 1; return globalThis.__QT2P.hop; }, duyet: async () => ({}), tuChoi: async () => ({}) } };`,
      'components/HoiPin': 'export default function HoiPin() { return null; }',
      'components/thongBaoKho.js': 'module.exports = { baoXong: (s) => globalThis.__QT2P.bao.push(["xong", s]), baoLoiTu: (v, e) => globalThis.__QT2P.bao.push(["loi", v, e && e.code]), lyDoLoi: (e) => String(e && e.message || e), baoLoi() {} };',
    };
    // ── HoiPinDuyet: dựng thật, HoiPin là vỏ (bắt props) ──
    const P = await thuDung(path.join(SRC, 'pages', 'Kho', 'HoiPinDuyet.jsx'), VO);
    const HPD = typeof P.default === 'function' ? P.default : null;
    const xong = [];
    const veHPD = (laChu) => (HPD ? HPD({ phieu: { id: 7, so_phieu: 'PS-0041' }, laChu, xong: (r) => xong.push(r), dong: () => xong.push('dong') }) : null);
    const hQ = veHPD(false), hC = veHPD(true);
    k('UI1 HoiPinDuyet vẽ hộp HoiPin dùng chung: quản lý → ô PIN duyệt (matKhau), tiêu đề "Duyệt phiếu PS-0041 — gõ PIN duyệt của bạn"; chủ quán → ô PIN chủ quán',
      tenKieu(hQ) === 'HoiPin' && hQ.props.mo === true && hQ.props.matKhau === true && hQ.props.tieuDe === 'Duyệt phiếu PS-0041 — gõ PIN duyệt của bạn'
      && tenKieu(hC) === 'HoiPin' && hC.props.matKhau === false && hC.props.tieuDe === 'Duyệt phiếu PS-0041 — gõ PIN chủ quán', J([hQ?.props?.tieuDe, hC?.props?.tieuDe, P.loiDung]));
    if (hQ?.props?.chay) await hQ.props.chay('135791');
    if (hC?.props?.chay) await hC.props.chay('2468');
    k('UI2 xác nhận PIN → gửi ĐÚNG cửa /kho/phieu/7/duyet: quản lý { pin_duyet }, chủ quán { pin }; báo "Đã duyệt phiếu PS-0041"; xong(phiếu máy chủ trả)',
      J(post) === J([['/kho/phieu/7/duyet', { pin_duyet: '135791' }], ['/kho/phieu/7/duyet', { pin: '2468' }]])
      && MAN.bao.filter((b) => J(b) === J(['xong', 'Đã duyệt phiếu PS-0041'])).length === 2 && xong.filter((r) => r?.phieu?.id === 7).length === 2, `${J(post)} · ${J(MAN.bao)}`);
    xong.length = 0; MAN.bao.length = 0;
    if (hQ?.props?.loiKhac) hQ.props.loiKhac(Object.assign(new Error('đã xử lý'), { code: 'PHIEU_DA_XU_LY' }));
    k('UI3 lỗi khác lỗi PIN (vd PHIEU_DA_XU_LY) → báo lỗi "duyệt phiếu" + xong(null) (màn tải lại)', J(MAN.bao) === J([['loi', 'duyệt phiếu', 'PHIEU_DA_XU_LY']]) && J(xong) === '[null]',
      `${J(MAN.bao)} · ${J(xong)}`);

    // ── Việc › Cần duyệt: dựng HopDuyet thật (HoiPinDuyet thật, HoiPin vỏ) ──
    const H = await thuDung(path.join(SRC, 'pages', 'Viec', 'HopDuyet.jsx'), { ...VO,
      'react-router-dom': 'module.exports = { useNavigate: () => () => {} };',
      'lucide-react': 'const n = () => null; module.exports = { Check: n, X: n, FileText: n };',
      'components/LoiO': 'export default function LoiO() { return null; }',
      './GiaoViec': 'module.exports = { XemAnh: () => null, kiemViec() {} };',
      'components/KhoanHoan': 'module.exports = { NutKhoan: () => null };',
    });
    const dongNho = typeof H.dongNho === 'function' ? H.dongNho : () => undefined;
    const x = { nguoi_duyet_chon: 'ha', ten_gui: 'Lan', ten_chon: 'Quản lý Hà' };
    k('UI4 dongNho: gửi đích danh người xem → "Lan nhờ bạn duyệt" · chủ quán xem yêu cầu gửi Hà → "Lan nhờ Quản lý Hà duyệt" · không chọn ai → null',
      dongNho(x, 'ha') === 'Lan nhờ bạn duyệt' && dongNho(x, CHU) === 'Lan nhờ Quản lý Hà duyệt' && dongNho({ nguoi_tao: 'lan' }, 'ha') === null,
      J([dongNho(x, 'ha'), dongNho(x, CHU), dongNho({}, 'ha'), H.loiDung]));
    MAN.hop = { cho: [{ id: 9, loai: 'huy_hoan_ngoai_may', ma_cuoi: 'ORD-1224-077', ten_khach: 'Anh Bình', so_tien: 65000, cach_hoan: 'tien_mat', nguoi_xin: 'lan',
      xin_luc: '2026-12-24T10:00:00', cho_phut: 3, con_phut: 7, ly_do: 'Khách đổi ý', duoc_duyet: true, ...x }],
    phieu_kho: [{ id: 7, loai: 'PS', so_phieu: 'PS-0041', nguoi_tao: 'lan', tao_luc: '2026-12-24T10:00:00', cho_phut: 6, duoc_duyet: true, ...x },
      { id: 8, loai: 'PS', so_phieu: 'PS-0042', nguoi_tao: 'nv3', tao_luc: '2026-12-24T10:01:00', cho_phut: 5, duoc_duyet: true, nguoi_duyet_chon: null }],
    da_xu_ly: [], viec_kiem: [] };
    const veHop = async (vaiTro, nguoi) => {
      const rieng = [];
      const ve = () => { MAN.s = rieng; MAN.i = 0; MAN.fx = []; const r = typeof H.default === 'function' ? H.default({ vaiTro, nguoi }) : null; for (const fn of MAN.fx.splice(0)) fn(); return r; };
      ve(); await doiNhip();
      return ve;
    };
    post.length = 0;
    const veHa = await veHop('manager', 'ha');
    const cayHa = veHa(), chuHa = phang(cayHa);
    k('UI5 thẻ Cần duyệt của ha: phiếu PS-0041 + yêu cầu huỷ ghi "Lan nhờ bạn duyệt" (2 lần); phiếu CŨ PS-0042 giữ dòng "nv3 tạo lúc"',
      (chuHa.match(/Lan nhờ bạn duyệt/g) || []).length === 2 && chuHa.includes('nv3 tạo lúc') && !chuHa.includes('lan tạo lúc') && !chuHa.includes('lan xin lúc'), chuHa.slice(0, 300));
    const chuChu = phang((await veHop('owner', CHU))());
    k('UI6 chủ quán xem cùng hộp: "Lan nhờ Quản lý Hà duyệt" (2 lần), không "nhờ bạn"', (chuChu.match(/Lan nhờ Quản lý Hà duyệt/g) || []).length === 2 && !chuChu.includes('nhờ bạn'),
      chuChu.slice(0, 300));
    const nutDuyet = tim(cayHa, (n) => n.type === 'button' && /Duyệt/.test(phang(n)) && typeof n.props.onClick === 'function');
    if (nutDuyet.length) nutDuyet[nutDuyet.length - 2]?.props.onClick();   // thứ tự: yêu cầu huỷ · PS-0041 · PS-0042 → nút của PS-0041
    await doiNhip();
    const hoi = tim(veHa(), (n) => tenKieu(n) === 'HoiPinDuyet');
    k('UI7 ha bấm Duyệt trên thẻ phiếu PS-0041 → mở HoiPinDuyet (phiếu 7, PIN duyệt — laChu false), CHƯA gọi /kho/phieu/7/duyet', nutDuyet.length === 3 && hoi.length === 1
      && hoi[0].props.phieu?.id === 7 && hoi[0].props.laChu === false && !post.length, `${nutDuyet.length} nút · ${hoi.length} hộp · ${J(post)}`);
    // UI7c (vòng sửa 4): hộp PIN ở thẻ — xong → tải lại hộp Cần duyệt; dong (nút Huỷ / HoiPin gọi sau khi duyệt) → hộp đóng
    const soTruoc = MAN.soHop || 0;
    if (hoi[0]?.props?.xong) await hoi[0].props.xong({ phieu: { id: 7, trang_thai: 'da_duyet' } });
    await doiNhip();
    const soSau = MAN.soHop || 0;
    if (hoi[0]?.props?.dong) hoi[0].props.dong();
    await doiNhip();
    const conHoi = tim(veHa(), (n) => tenKieu(n) === 'HoiPinDuyet').length;
    k('UI7c thẻ Cần duyệt: hộp PIN báo xong → tải lại hộp (gọi viecApi.hop thêm đúng 1 lần); hộp báo đóng (Huỷ / sau khi duyệt) → hộp PIN biến mất',
      hoi.length === 1 && soSau === soTruoc + 1 && conHoi === 0, `hop ${soTruoc} → ${soSau} · còn ${conHoi} hộp`);
    // UI7b (soát vòng 1): chủ quán bấm Duyệt trên thẻ → hộp PIN CHỦ QUÁN (laChu true) — gửi nhầm pin_duyet thì mỗi lần bấm tốn một lượt PIN chủ quán
    post.length = 0;
    const veChu = await veHop('owner', CHU);
    const nutChu = tim(veChu(), (n) => n.type === 'button' && /Duyệt/.test(phang(n)) && typeof n.props.onClick === 'function');
    if (nutChu.length) nutChu[nutChu.length - 2]?.props.onClick();
    await doiNhip();
    const hoiChu = tim(veChu(), (n) => tenKieu(n) === 'HoiPinDuyet');
    k('UI7b chủ quán bấm Duyệt trên thẻ phiếu PS-0041 → mở HoiPinDuyet với PIN CHỦ QUÁN (laChu true), CHƯA gọi /kho/phieu/7/duyet', nutChu.length === 3
      && hoiChu.length === 1 && hoiChu[0].props.phieu?.id === 7 && hoiChu[0].props.laChu === true && !post.length, `${nutChu.length} nút · ${J(hoiChu.map((h) => h.props.laChu))} · ${J(post)}`);
    const ix = (() => { try { return fs.readFileSync(path.join(SRC, 'pages', 'Viec', 'index.jsx'), 'utf8'); } catch { return ''; } })();
    k('UI9 màn Việc truyền tên đăng nhập người xem cho hộp Cần duyệt (dòng "nhờ bạn" cần biết ai đang xem)', /<HopDuyet vaiTro=\{vaiTro\} nguoi=\{user\?\.username\} \/>/.test(ix));

    // ── Kho › Xem phiếu: dựng XemPhieu thật (dữ liệu mẫu qua prop mau — không gọi máy chủ) ──
    const X = await thuDung(path.join(SRC, 'pages', 'Kho', 'XemPhieu.jsx'), { ...VO,
      'react-dom': 'module.exports = { createPortal: (x) => x };',
      'lucide-react': 'const n = () => null; module.exports = { Check: n };',
      './suaPhieu': 'module.exports = { themBanDau: () => null, chuDaDung: () => "", thanSua: () => ({}) };',
      './anh': 'module.exports = { thuNhoAnh: async () => null, guiAnhPhieu: async () => null, ANH_HOA_DON: "", SO_ANH_HOA_DON: 0, kb: () => "" };',
      'utils/inPhieu': 'module.exports = { docInPhieuKho: () => ({ kho: "a5", ban: 1 }), thuTuNutIn: () => ["a5"] };',
      './ThanhLui': 'export default function ThanhLui() { return null; }',
      'components/ThuLai': 'export default function ThuLai() { return null; }',
      'components/XemAnh': 'module.exports = { BamXemAnh: () => null, NutTaiAnh: () => null };',
      'components/HopGuiDuyet': 'export default function HopGuiDuyet() { return null; }',
      './inPhieuKho.css': '',
    });
    const mau = { phieu: { id: 7, loai: 'PS', so_phieu: 'PS-0041', trang_thai: 'cho_duyet', nguoi_tao: 'lan', tao_luc: '2026-12-24T10:00:00', nguoi_duyet_chon: 'ha' },
      tong: [], theo_mon: [], dong: [] };
    const veXem = async (vaiTro, tenDangNhap, dl = () => mau) => {   // dl(): phiếu đang mở (UI8c đổi sang phiếu khác giữa chừng)
      const rieng = [];
      const ve = () => { MAN.s = rieng; MAN.i = 0; MAN.fx = []; const m = dl();
        const r = typeof X.default === 'function' ? X.default({ id: m.phieu.id, vaiTro, duyetDuoc: true, tenDangNhap, moPhieu() {}, dong() {}, mau: m }) : null;
        for (const fn of MAN.fx.splice(0)) fn(); return r; };
      ve(); await doiNhip();
      return ve;
    };
    for (const [vai, ten, laChu, ma] of [['manager', 'ha', false, 'UI8'], ['owner', CHU, true, 'UI8b']]) {
      post.length = 0;
      const ve = await veXem(vai, ten);
      const nut = tim(ve(), (n) => n.type === 'button' && phang(n) === 'Duyệt' && typeof n.props.onClick === 'function');
      if (nut.length) nut[0].props.onClick();
      await doiNhip();
      const h = tim(ve(), (n) => tenKieu(n) === 'HoiPinDuyet');
      k(`${ma} Xem phiếu PS-0041 (${ten}) bấm Duyệt → mở HoiPinDuyet (phiếu 7, laChu ${laChu}), CHƯA gọi /kho/phieu/7/duyet`, nut.length === 1 && h.length === 1
        && h[0].props.phieu?.id === 7 && h[0].props.laChu === laChu && !post.length, `${nut.length} nút · ${h.length} hộp · ${J(post)} · ${X.loiDung || ''}`);
    }
    // UI8d (vòng sửa 4): Xem phiếu — hộp báo đóng → hộp biến mất; mở lại, hộp báo xong với phiếu ĐÃ duyệt → màn hiện phiếu đó, hết nút Duyệt
    const ve9 = await veXem('manager', 'ha');
    const timNut = (cay) => tim(cay, (n) => n.type === 'button' && phang(n) === 'Duyệt' && typeof n.props.onClick === 'function');
    const timHop = (cay) => tim(cay, (n) => tenKieu(n) === 'HoiPinDuyet');
    timNut(ve9())[0]?.props.onClick();
    await doiNhip();
    const h9 = timHop(ve9());
    if (h9[0]?.props?.dong) h9[0].props.dong();
    await doiNhip();
    const dong9 = timHop(ve9()).length;
    timNut(ve9())[0]?.props.onClick();
    await doiNhip();
    const h9b = timHop(ve9());
    if (h9b[0]?.props?.xong) h9b[0].props.xong({ phieu: { ...mau.phieu, trang_thai: 'da_duyet', nguoi_duyet: 'ha' }, tong: [], theo_mon: [], dong: [] });
    await doiNhip();
    const nut9 = timNut(ve9()).length;
    k('UI8d Xem phiếu PS-0041: hộp PIN báo đóng → hộp biến mất; mở lại, hộp báo xong với phiếu đã duyệt → màn cập nhật, hết nút Duyệt (không bấm lại ra 409)',
      h9.length === 1 && dong9 === 0 && h9b.length === 1 && nut9 === 0, `mở ${h9.length} · sau đóng ${dong9} · mở lại ${h9b.length} · nút Duyệt sau xong ${nut9}`);
    // UI8c (soát vòng 1): hộp PIN đang mở rồi màn chuyển sang phiếu KHÁC (cùng XemPhieu, đổi id) → hộp PIN phải đóng, không tự bật ở phiếu mới khi chưa bấm Duyệt
    let dangMo = mau;
    const ve8 = await veXem('manager', 'ha', () => dangMo);
    const nut8 = tim(ve8(), (n) => n.type === 'button' && phang(n) === 'Duyệt' && typeof n.props.onClick === 'function');
    if (nut8.length) nut8[0].props.onClick();
    await doiNhip();
    const truoc8 = tim(ve8(), (n) => tenKieu(n) === 'HoiPinDuyet').length;
    dangMo = { ...mau, phieu: { ...mau.phieu, id: 8, so_phieu: 'PS-0042' } };
    ve8(); await doiNhip();
    const cay8 = ve8();
    const sau8 = tim(cay8, (n) => tenKieu(n) === 'HoiPinDuyet').length;
    k('UI8c ô PIN đang mở ở PS-0041 → màn đổi sang phiếu PS-0042 (chờ duyệt, gửi ha) → ô PIN ĐÓNG, nút Duyệt còn đó (chưa bấm thì không hỏi PIN)',
      truoc8 === 1 && sau8 === 0 && phang(cay8).includes('PS-0042') && tim(cay8, (n) => n.type === 'button' && phang(n) === 'Duyệt').length === 1, `trước ${truoc8} · sau ${sau8}`);
  });

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  console.log(`SỐ CA thu_QUYENTHEM2_pin.js: ${dat + hong}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* thư mục tạm */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
