#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ QUYEN-THEM-2 — người tạo phiếu kho chờ duyệt / người xin huỷ đơn giao khách chưa tài khoản chọn ĐÚNG MỘT người duyệt (mặc định chủ quán);
 *  chỉ người được chọn + chủ quán thấy / được báo / duyệt được. Người khác → 403. (chủ quán duyệt kế hoạch 24.12)
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc: LOAI_CHON 3 loại, kho_phieu không có cột nguoi_duyet_chon, xin huỷ bỏ qua nguoi_duyet, không guiPhieu.jsx).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUYENTHEM2.js   [--may-chu <bản sao server/>]   (đột biến viec/QUYEN-THEM-2/dot_bien.py)
 *  Khuôn thu_VIECDUYET1.js + thu_HUYLIEN2.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8), router thật qua HTTP thật.
 *  [N…] = mục nghiệm thu của phiếu (bảng ca ke_hoach.md §6) · [K5] = luồng cũ phải KHÔNG bị chặn · [UI] = màn (esbuild + hook tối giản, khuôn thu_QUYENTHEM1).
 *  Vai: chu (chủ quán) · ha (quản lý ĐƯỢC chọn) · minh (quản lý KHÔNG được chọn) · khoa (quản lý, sau bị khoá) · lan, nv2 (nhân viên).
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quyenthem2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(8).toString('hex');
process.env.JWT_SECRET = 'thu_qt2_' + ngauNhien();
process.env.KH_JWT_SECRET = 'thu_qt2_kh_' + ngauNhien();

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

// ── [UI] dựng hook / thành phần THẬT bằng esbuild — react thay bằng bộ hook tối giản (khuôn thu_QUYENTHEM1.js), mô-đun ngoài bằng vỏ ──
const MAN = globalThis.__QT2 = { s: [], i: 0, fx: [] };
const khe = (dau) => { const i = MAN.i++; if (!(i in MAN.s)) MAN.s[i] = dau(); return MAN.s[i]; };
MAN.R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }),
  useEffect(fn, deps) { const s = khe(() => ({})); if (!('deps' in s) || deps === undefined || deps.some((x, i) => !Object.is(x, s.deps[i]))) { s.deps = deps; MAN.fx.push(fn); } },
  useState(d) { const s = khe(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
  useRef(d) { return khe(() => ({ current: d })); }, useCallback: (fn) => fn, useMemo: (fn) => fn() };
MAN.R.jsxs = MAN.R.jsx;
async function dungModule(tep, vo) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const tat = { react: 'module.exports = globalThis.__QT2.R;', 'react/jsx-runtime': 'module.exports = globalThis.__QT2.R;', ...vo };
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
const doiNhip = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setImmediate(r)); };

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
  const T = require(path.join(MAY_CHU, 'viec', 'tinh.js'));
  const TB = require(path.join(MAY_CHU, 'thong_bao_nv', 'tinh.js'));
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
  const id = { chu: chuRow.id }, tk = {};
  for (const [u, vai, ten] of [['ha', 'manager', 'Quản lý Hà'], ['minh', 'manager', 'Quản lý Minh'], ['khoa', 'manager', 'Quản lý Khoa'], ['lan', 'staff', 'Lan'], ['nv2', 'staff', 'Nv2']]) {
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
  const quyen = async (vai, q, bat) => {
    await db.run('DELETE FROM pos_permissions WHERE role = ? AND permission = ?', [vai, q]);
    await db.run('INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)', [vai, q, bat ? 1 : 0, getNow()]);
  };
  const caiDat = (loai, aiDuyet) => db.run(`INSERT INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio, sua_boi, sua_luc) VALUES (?, ?, 1, 30, 0, 'thu', ?)
    ON CONFLICT(loai) DO UPDATE SET ai_duyet = excluded.ai_duyet`, [loai, aiDuyet, getNow()]);

  // Kho: một nguyên liệu (giá 1.000 đ) nhập sẵn 1.000 · một món pha chế 1 nguyên liệu / phần
  const nl = Number((await db.run(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, kiem_hang_ngay, dang_dung, tao_luc)
    VALUES ('NL qt2', 'nl qt2', NULL, 'g', 'g', 1, 1000, 1, 1, '2026-12-01T00:00:00')`)).lastInsertRowid);
  const nhap = await goi('POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nl, luong: 1000 }], ma_gui: 'qt2-nhap' });
  const sp = Number((await db.run("INSERT INTO pos_products (code, name, category, price, unit, is_active) VALUES ('QT2', 'Món qt2', 'drink', 20000, 'ly', 1)")).lastInsertRowid);
  const ct = await goi('PUT', `/kho/san-pham/${sp}`, { kieu: 'lam_san', han_ngay: 3, cong_thuc: [{ nguyen_lieu_id: nl, luong: 1 }] });
  k('nền: nhập 1.000 g nguyên liệu, món pha chế 1 g / phần', la(nhap, 200) && la(ct, 200), `${moTa(nhap)} / ${moTa(ct)}`);

  const PS = { su_co: 'hong', muc: [{ nguyen_lieu_id: nl, luong: 1 }] };
  const PX = { mon: [{ san_pham_id: sp, so_phan: 1 }] };
  const DH = { nguyen_lieu: [{ nguyen_lieu_id: nl, luong: 1 }], mon: [] };        // 1.000 đ — trong hạn mức đặt hàng mặc định 500.000
  const DH_VUOT = { nguyen_lieu: [{ nguyen_lieu_id: nl, luong: 600 }], mon: [] };  // 600.000 đ — vượt hạn mức
  const CUA = { PS: 'phieu-phat-sinh', PX: 'phieu-xuat', DH: 'phieu-dat', DH_VUOT: 'phieu-dat' };
  const THAN = { PS, PX, DH, DH_VUOT };
  /** → { r, p: dòng kho_phieu tạo theo ma_gui (null = không tạo) } */
  const tao = async (loai, ai, them = {}, ma = 'qt2-' + ngauNhien()) => {
    const r = await goi('POST', `/kho/${CUA[loai] || loai}`, { ...(THAN[loai] || {}), ...them, ma_gui: ma }, ai);
    return { r, ma, p: await mot('SELECT * FROM kho_phieu WHERE ma_gui = ?', [ma]) };
  };
  const phieu = (pid) => mot('SELECT * FROM kho_phieu WHERE id = ?', [pid]);
  // lượt 3 (F2A): duyệt phiếu kho gửi PIN như duyệt yêu cầu huỷ
  const duyetP = (pid, ai) => goi('POST', `/kho/phieu/${pid}/duyet`, ai === 'chu' ? { pin: PIN } : { pin_duyet: PD }, ai);
  const tuChoiP = (pid, ai) => goi('POST', `/kho/phieu/${pid}/tu-choi`, { ly_do: 'thử từ chối' }, ai);
  const demKho = async () => J([await so('SELECT COUNT(*) FROM kho_phieu'), await so('SELECT COUNT(*) FROM kho_phieu_dong'), await so('SELECT COUNT(*) FROM kho_lo')]);
  const tonNL = () => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [nl]);
  const nguoiDuyetDs = async (loai, ai) => ((await goi('GET', `/viec/nguoi-duyet?loai=${loai}`, undefined, ai)).data || []).map((n) => n.username);

  console.log('\nTHỬ QUYEN-THEM-2 — chọn ĐÚNG MỘT người duyệt cho phiếu kho chờ duyệt + huỷ đơn giao khách chưa tài khoản');

  // ═══════════════════════════════════════════════════════════════════
  muc('[N1] danh sách loại + danh sách người duyệt (CÙNG hàm nguoiDuyetChon)');
  await chay('N1', async () => {
    k('N1a LOAI_CHON đúng 7 loại (so BẰNG): in_gift, chinh_vi, huy_gift, phieu_kho, huy_hoan_ngoai_may, vuot_cap_ma (OTP-QUAY-2 ghép sau), huy_ho_khac (DONVI-1b)',
      J(T.LOAI_CHON) === '["in_gift","chinh_vi","huy_gift","phieu_kho","huy_hoan_ngoai_may","vuot_cap_ma","huy_ho_khac"]', J(T.LOAI_CHON));
    const dsPk = await nguoiDuyetDs('phieu_kho', 'lan');
    k('N1b GET /viec/nguoi-duyet?loai=phieu_kho (nhân viên lan): chủ quán ĐẦU, rồi các quản lý đang làm; không nhân viên, không chính mình',
      dsPk[0] === CHU && J([...dsPk].sort()) === J([CHU, 'ha', 'khoa', 'minh'].sort()), J(dsPk));
    const dsPkHa = await nguoiDuyetDs('phieu_kho', 'ha');
    k('N1b2 quản lý ha xem danh sách phiếu kho: không có chính ha', dsPkHa[0] === CHU && !dsPkHa.includes('ha') && dsPkHa.includes('minh'), J(dsPkHa));
    await caiDat('huy_hoan_ngoai_may', 'ql');
    await quyen('staff', 'cancel_order', 1);
    const dsHuy = await nguoiDuyetDs('huy_hoan_ngoai_may', 'lan');
    k('N1c loai=huy_hoan_ngoai_may (nhân viên có quyền Huỷ đơn, Cài đặt "Quản lý hoặc chủ quán"): chủ quán đầu + quản lý', dsHuy[0] === CHU
      && J([...dsHuy].sort()) === J([CHU, 'ha', 'khoa', 'minh'].sort()), J(dsHuy));
    await quyen('manager', 'cancel_order', 0);
    const dsTat = await nguoiDuyetDs('huy_hoan_ngoai_may', 'lan');
    await quyen('manager', 'cancel_order', 1);
    k('N1c2 quản lý bị tắt quyền "Huỷ đơn" → danh sách người duyệt huỷ chỉ còn chủ quán', J(dsTat) === J([CHU]), J(dsTat));
    await quyen('staff', 'cancel_order', 0);
    const dsHuy0 = await goi('GET', '/viec/nguoi-duyet?loai=huy_hoan_ngoai_may', undefined, 'lan');
    k('N1d nhân viên KHÔNG có quyền Huỷ đơn → danh sách người duyệt huỷ RỖNG (không lộ ai duyệt được)', la(dsHuy0, 200) && J(dsHuy0.data) === '[]', J(dsHuy0));
    await quyen('staff', 'cancel_order', 1);
    await caiDat('huy_hoan_ngoai_may', 'chu');
    const dsChu = await nguoiDuyetDs('huy_hoan_ngoai_may', 'lan');
    k('[K5] N1e Cài đặt huỷ "Chỉ chủ quán" → danh sách chỉ chủ quán (một người — màn không hỏi)', J(dsChu) === J([CHU]), J(dsChu));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[N2] phiếu kho chờ duyệt KHÔNG chọn ai → chủ quán; quản lý khác chủ quán không duyệt được');
  await chay('N2', async () => {
    for (const loai of ['PS', 'PX', 'DH']) {
      const t = await tao(loai, 'lan');
      k(`N2-${loai} nhân viên tạo phiếu ${loai} không gửi nguoi_duyet → 200, chờ duyệt, nguoi_duyet_chon = chủ quán`, la(t.r, 200) && t.p?.trang_thai === 'cho_duyet'
        && t.p?.nguoi_duyet_chon === CHU, `${moTa(t.r)} · ${t.p?.trang_thai} · ${t.p?.nguoi_duyet_chon}`);
      const q = await duyetP(t.p?.id, 'ha');
      const sau = await phieu(t.p?.id);
      k(`N2-${loai}b quản lý ha duyệt phiếu gửi chủ quán → 403 NGUOI_DUYET_KHAC, phiếu vẫn chờ duyệt`, la(q, 403, 'NGUOI_DUYET_KHAC') && sau?.trang_thai === 'cho_duyet',
        `${moTa(q)} · ${sau?.trang_thai}`);
      const c = await duyetP(t.p?.id, 'chu');
      k(`N2-${loai}c chủ quán duyệt → 200, da_duyet, người duyệt = chủ quán`, la(c, 200) && (await phieu(t.p?.id))?.trang_thai === 'da_duyet'
        && (await phieu(t.p?.id))?.nguoi_duyet === CHU, moTa(c));
    }
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[N4] phiếu gửi ĐÍCH DANH ha: minh không thấy / không được báo / không duyệt, không từ chối; ha thấy + duyệt');
  await chay('N4', async () => {
    const t = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    k('N4a lan tạo phiếu phát sinh gửi ha → 200, nguoi_duyet_chon = ha', la(t.r, 200) && t.p?.trang_thai === 'cho_duyet' && t.p?.nguoi_duyet_chon === 'ha',
      `${moTa(t.r)} · ${t.p?.nguoi_duyet_chon}`);
    const ton0 = await tonNL(), dem0 = await demKho();
    const q = await duyetP(t.p?.id, 'minh');
    const tc = await tuChoiP(t.p?.id, 'minh');
    k('N4b minh duyệt → 403 NGUOI_DUYET_KHAC · minh từ chối → 403 NGUOI_DUYET_KHAC; phiếu vẫn chờ, tồn + số dòng kho không đổi',
      la(q, 403, 'NGUOI_DUYET_KHAC') && la(tc, 403, 'NGUOI_DUYET_KHAC') && (await phieu(t.p?.id))?.trang_thai === 'cho_duyet' && (await tonNL()) === ton0
      && (await demKho()) === dem0, `${moTa(q)} / ${moTa(tc)}`);
    const hopM = await goi('GET', '/viec/hop', undefined, 'minh'), hopH = await goi('GET', '/viec/hop', undefined, 'ha'), hopC = await goi('GET', '/viec/hop', undefined, 'chu');
    const co = (h) => (h.phieu_kho || []).find((p) => Number(p.id) === Number(t.p?.id));
    k('N4c hộp Cần duyệt: minh KHÔNG có phiếu; ha có (duoc_duyet); chủ quán có (duoc_duyet)', la(hopM, 200) && !co(hopM) && co(hopH)?.duoc_duyet === true
      && co(hopC)?.duoc_duyet === true, J({ m: co(hopM), h: co(hopH), c: co(hopC) }));
    const ttM = await goi('GET', '/viec/tom-tat', undefined, 'minh'), ttH = await goi('GET', '/viec/tom-tat', undefined, 'ha');
    const sk = { loai: 'can_duyet', nhom: 'phieu_ids', id: Number(t.p?.id) };
    k('N4d tóm tắt + tin đẩy (thong_bao_nv nhanDuoc trên tóm tắt của chủ máy): minh KHÔNG nhận, ha nhận', !(ttM.phieu_ids || []).includes(sk.id)
      && (ttH.phieu_ids || []).includes(sk.id) && !TB.nhanDuoc(sk, ['can_duyet'], ttM) && TB.nhanDuoc(sk, ['can_duyet'], ttH), J({ m: ttM.phieu_ids, h: ttH.phieu_ids }));
    const h = await duyetP(t.p?.id, 'ha');
    k('N4e ha duyệt → 200, da_duyet, người duyệt ha, tồn trừ đúng 1', la(h, 200) && (await phieu(t.p?.id))?.trang_thai === 'da_duyet'
      && (await phieu(t.p?.id))?.nguoi_duyet === 'ha' && (await tonNL()) === ton0 - 1, `${moTa(h)} · ${ton0} → ${await tonNL()}`);
    const t2 = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const h2 = await tuChoiP(t2.p?.id, 'ha');
    k('N4f ha từ chối phiếu gửi mình → 200, phiếu huỷ', la(h2, 200) && (await phieu(t2.p?.id))?.trang_thai === 'huy', moTa(h2));
    const t2c = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const c2 = await tuChoiP(t2c.p?.id, 'chu');
    k('[K5] N4f2 chủ quán từ chối phiếu gửi ha → 200, phiếu huỷ (chủ quán luôn xử lý được)', la(c2, 200) && (await phieu(t2c.p?.id))?.trang_thai === 'huy', moTa(c2));
    const t3 = await tao('PX', 'lan', { nguoi_duyet: 'ha' });
    const c3 = await duyetP(t3.p?.id, 'chu');
    k('[K5] N4g chủ quán duyệt phiếu xuất gửi ha → 200 (chủ quán luôn duyệt được)', la(t3.r, 200) && t3.p?.nguoi_duyet_chon === 'ha' && la(c3, 200)
      && (await phieu(t3.p?.id))?.trang_thai === 'da_duyet', `${moTa(t3.r)} / ${moTa(c3)}`);
    // hai người cùng bấm (soát vòng 2): thứ tự vào giao dịch không tất định → minh bị từ chối bằng 403 (vào trước) HOẶC 409 đã xử lý (ha ghi trước) — không bao giờ
    // 200; ha 200; tồn trừ ĐÚNG MỘT lần. Mã nào ứng với phiếu đã xong được khoá tất định ở N4i.
    const t4 = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const ton4 = await tonNL();
    const [a, b] = await Promise.all([duyetP(t4.p?.id, 'minh'), duyetP(t4.p?.id, 'ha')]);
    k('N4h minh + ha cùng bấm Duyệt: minh bị từ chối (403 NGUOI_DUYET_KHAC hoặc 409 PHIEU_DA_XU_LY), ha 200, tồn trừ ĐÚNG MỘT lần',
      (la(a, 403, 'NGUOI_DUYET_KHAC') || la(a, 409, 'PHIEU_DA_XU_LY')) && la(b, 200) && (await tonNL()) === ton4 - 1, `${moTa(a)} / ${moTa(b)} · ${ton4} → ${await tonNL()}`);
    // [K5] N4i (xanh trên gốc — khoá hành vi cũ) phiếu gửi ha ĐÃ duyệt xong → minh bấm duyệt / từ chối: 409 PHIEU_DA_XU_LY (phiếu xong rồi — không báo "gửi ha"), như người được chọn bấm muộn
    const t5 = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    const h5 = await duyetP(t5.p?.id, 'ha');
    const m5 = await duyetP(t5.p?.id, 'minh'), m5t = await tuChoiP(t5.p?.id, 'minh');
    k('[K5] N4i phiếu gửi ha đã duyệt → minh duyệt / từ chối → 409 PHIEU_DA_XU_LY cả hai (không 403)', la(h5, 200) && la(m5, 409, 'PHIEU_DA_XU_LY') && la(m5t, 409, 'PHIEU_DA_XU_LY'),
      `${moTa(h5)} / ${moTa(m5)} / ${moTa(m5t)}`);
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[N2f] màn mới gửi hoi_nguoi_duyet: phiếu chờ duyệt chưa chọn → 409 CAN_CHON_NGUOI_DUYET, CHƯA ghi gì; gửi lại cùng ma_gui kèm người → 200');
  await chay('N2f', async () => {
    const dem0 = await demKho(), dien0 = await so('SELECT COUNT(*) FROM kho_dien_bien');
    const t = await tao('PS', 'lan', { hoi_nguoi_duyet: 1 });
    k('N2f1 → 409 CAN_CHON_NGUOI_DUYET; không phiếu, không dòng, không diễn biến', la(t.r, 409, 'CAN_CHON_NGUOI_DUYET') && !t.p && (await demKho()) === dem0
      && (await so('SELECT COUNT(*) FROM kho_dien_bien')) === dien0, `${moTa(t.r)} · ${J(t.p)}`);
    const t2 = await tao('PS', 'lan', { hoi_nguoi_duyet: 1, nguoi_duyet: 'ha' }, t.ma);
    k('N2f2 gửi lại CÙNG ma_gui kèm nguoi_duyet ha → 200, một phiếu, nguoi_duyet_chon = ha', la(t2.r, 200) && t2.p?.nguoi_duyet_chon === 'ha'
      && (await so('SELECT COUNT(*) FROM kho_phieu WHERE ma_gui = ?', [t.ma])) === 1, `${moTa(t2.r)} · ${t2.p?.nguoi_duyet_chon}`);
    const t3 = await tao('PX', 'lan', { hoi_nguoi_duyet: 1 });
    const t4 = await tao('DH', 'lan', { hoi_nguoi_duyet: 1 });
    k('N2f3 phiếu xuất / đặt hàng chờ duyệt kèm cờ hỏi → cũng 409 CAN_CHON_NGUOI_DUYET, không tạo', la(t3.r, 409, 'CAN_CHON_NGUOI_DUYET') && !t3.p
      && la(t4.r, 409, 'CAN_CHON_NGUOI_DUYET') && !t4.p, `${moTa(t3.r)} / ${moTa(t4.r)}`);
    await caiDat('phieu_kho', 'chu');
    const t5 = await tao('PS', 'lan', { hoi_nguoi_duyet: 1 });
    k('[K5] N2f4 Cài đặt phiếu kho "Chỉ chủ quán" (một người duyệt được) + cờ hỏi → KHÔNG hỏi, 200, gửi chủ quán', la(t5.r, 200) && t5.p?.nguoi_duyet_chon === CHU,
      `${moTa(t5.r)} · ${t5.p?.nguoi_duyet_chon}`);
    await caiDat('phieu_kho', 'ql');
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[N3] chọn người KHÔNG đủ quyền / không có / chính mình → 400 NGUOI_DUYET_SAI, không tạo gì');
  await chay('N3', async () => {
    await db.run('UPDATE pos_users SET is_active = 0 WHERE id = ?', [id.khoa]);
    for (const [ai, ten] of [['nv2', 'nhân viên'], ['khong_co_ai', 'người không có'], ['lan', 'chính mình'], ['khoa', 'quản lý đã khoá']]) {
      const dem0 = await demKho();
      const t = await tao('PS', 'lan', { nguoi_duyet: ai });
      k(`N3 chọn ${ten} (${ai}) → 400 NGUOI_DUYET_SAI, không phiếu`, la(t.r, 400, 'NGUOI_DUYET_SAI') && !t.p && (await demKho()) === dem0, `${moTa(t.r)} · ${J(t.p?.id)}`);
    }
    await db.run('UPDATE pos_users SET is_active = 1 WHERE id = ?', [id.khoa]);
    await caiDat('phieu_kho', 'chu');
    const t = await tao('PS', 'lan', { nguoi_duyet: 'ha' });
    k('N3e Cài đặt phiếu kho "Chỉ chủ quán" mà chọn quản lý ha → 400 NGUOI_DUYET_SAI, không phiếu', la(t.r, 400, 'NGUOI_DUYET_SAI') && !t.p, moTa(t.r));
    const rong = await tao('PS', 'lan', { nguoi_duyet: '' });
    k('N3g (soát vòng 1) nguoi_duyet rỗng "" → 400 NGUOI_DUYET_SAI như xin in / xin huỷ (CÙNG hàm chonNguoiDuyet), không phiếu', la(rong.r, 400, 'NGUOI_DUYET_SAI') && !rong.p,
      moTa(rong.r));
    await caiDat('phieu_kho', 'ql');
    const dv1 = await tao('DH_VUOT', 'lan', { nguoi_duyet: 'ha' });
    k('N3b đơn đặt hàng VƯỢT hạn mức chọn quản lý ha → 400 NGUOI_DUYET_SAI "chỉ chủ quán duyệt", không phiếu', la(dv1.r, 400, 'NGUOI_DUYET_SAI') && /chỉ chủ quán/.test(dv1.r.error || '')
      && !dv1.p, moTa(dv1.r));
    const dv2 = await tao('DH_VUOT', 'lan', { hoi_nguoi_duyet: 1 });
    k('N3c đơn VƯỢT hạn mức + cờ hỏi → KHÔNG hỏi (chỉ chủ quán), 200, gửi chủ quán', la(dv2.r, 200) && dv2.p?.nguoi_duyet_chon === CHU, `${moTa(dv2.r)} · ${dv2.p?.nguoi_duyet_chon}`);
    const q = await duyetP(dv2.p?.id, 'ha');
    k('[K5] N3d quản lý duyệt đơn vượt hạn mức → 403 CAN_CHU_QUAN như cũ', la(q, 403, 'CAN_CHU_QUAN'), moTa(q));
    const dv3 = await tao('DH_VUOT', 'lan', { nguoi_duyet: CHU });
    k('N3f đơn vượt hạn mức chọn chủ quán → 200', la(dv3.r, 200) && dv3.p?.nguoi_duyet_chon === CHU, moTa(dv3.r));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[K5] luồng cũ phải KHÔNG bị chặn');
  await chay('K5', async () => {
    const q1 = await tao('PS', 'ha', { hoi_nguoi_duyet: 1 }), q2 = await tao('PX', 'ha', { hoi_nguoi_duyet: 1 }), q3 = await tao('DH', 'ha', { hoi_nguoi_duyet: 1 });
    k('K5-2a quản lý tạo PS / PX / ĐH trong hạn mức kèm cờ hỏi → TỰ DUYỆT, không 409, không gắn người', [q1, q2, q3].every((x) => la(x.r, 200) && x.p?.trang_thai === 'da_duyet'
      && x.p?.nguoi_duyet_chon == null), [q1, q2, q3].map((x) => `${moTa(x.r)} ${x.p?.trang_thai}`).join(' / '));
    const c1 = await tao('PS', 'chu', { hoi_nguoi_duyet: 1 });
    k('K5-2b chủ quán tạo phiếu kèm cờ hỏi → TỰ DUYỆT', la(c1.r, 200) && c1.p?.trang_thai === 'da_duyet', moTa(c1.r));
    await quyen('staff', 'kho_xuat_khong_duyet', 1);
    const n1 = await tao('PX', 'lan', { hoi_nguoi_duyet: 1 });
    await quyen('staff', 'kho_xuat_khong_duyet', 0);
    k('K5-2c nhân viên có ô "Xuất kho không cần duyệt" tạo phiếu xuất kèm cờ hỏi → TỰ DUYỆT, không 409', la(n1.r, 200) && n1.p?.trang_thai === 'da_duyet', moTa(n1.r));
    const pn = await goi('POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nl, luong: 5 }], ma_gui: 'qt2-pn-' + ngauNhien(), hoi_nguoi_duyet: 1 }, 'lan');
    k('K5-2d nhân viên nhập hàng (phiếu nhận) kèm cờ hỏi → 200, không 409', la(pn, 200), moTa(pn));
    // K5-3 dữ liệu cũ: phiếu chờ có nguoi_duyet_chon NULL (tạo trước nâng cấp) → ai duyệt phiếu kho được đều duyệt như hôm nay
    const cu = await tao('PS', 'lan');
    await db.run('UPDATE kho_phieu SET nguoi_duyet_chon = NULL WHERE id = ?', [cu.p?.id]).catch(() => {});
    const hopM = await goi('GET', '/viec/hop', undefined, 'minh');
    const m = await duyetP(cu.p?.id, 'minh');
    k('K5-3 phiếu CŨ (không gửi ai) → minh thấy ở hộp Cần duyệt và duyệt được (200)', (hopM.phieu_kho || []).some((p) => Number(p.id) === Number(cu.p?.id)) && la(m, 200), moTa(m));
    // K5-4 người được chọn bị khoá sau khi gửi → chủ quán vẫn duyệt được
    const kh = await tao('PS', 'lan', { nguoi_duyet: 'khoa' });
    await db.run('UPDATE pos_users SET is_active = 0 WHERE id = ?', [id.khoa]);
    const c = await duyetP(kh.p?.id, 'chu');
    await db.run('UPDATE pos_users SET is_active = 1 WHERE id = ?', [id.khoa]);
    k('K5-4 phiếu gửi khoa, khoa bị khoá → chủ quán duyệt được (200)', kh.p?.nguoi_duyet_chon === 'khoa' && la(c, 200), `${kh.p?.nguoi_duyet_chon} · ${moTa(c)}`);
    // K5-4b phiếu xuất chờ duyệt, kho đã không đủ lúc duyệt: minh (không được chọn) 403 — không lộ thiếu kho; ha 409 thiếu như cũ
    const px = await tao('PX', 'lan', { nguoi_duyet: 'ha' });
    const ton = await tonNL();
    await tao('PS', 'chu', { muc: [{ nguyen_lieu_id: nl, luong: ton }] });
    const m2 = await duyetP(px.p?.id, 'minh'), h2 = await duyetP(px.p?.id, 'ha');
    k('K5-4b phiếu xuất gửi ha, kho hết lúc duyệt: minh → 403 NGUOI_DUYET_KHAC (trước phép thiếu kho); ha → 409 thiếu như cũ', la(m2, 403, 'NGUOI_DUYET_KHAC') && h2.status === 409,
      `${moTa(m2)} / ${moTa(h2)}`);
    await goi('POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nl, luong: 1000 }], ma_gui: 'qt2-nhap2' });
    const tu = await duyetP((await tao('PS', 'ha', { nguoi_duyet: CHU })).p?.id, 'ha');
    k('K5-7 (phiếu tự duyệt khi quản lý tạo) duyệt lại phiếu đã duyệt → 409 PHIEU_DA_XU_LY như cũ', la(tu, 409, 'PHIEU_DA_XU_LY'), moTa(tu));
    // K5-7b (soát vòng 1) người TẠO bấm duyệt / từ chối phiếu chờ gửi người khác → TU_DUYET như cũ (không NGUOI_DUYET_KHAC): quản lý ha tạo PS lúc Cài đặt
    // "Chỉ chủ quán" (phiếu chờ, gửi chủ quán), rồi Cài đặt đổi "Quản lý hoặc chủ quán" → ha qua được cổng Cài đặt, tới hàm duyệt
    await caiDat('phieu_kho', 'chu');
    const tq = await tao('PS', 'ha');
    await caiDat('phieu_kho', 'ql');
    const tqD = await duyetP(tq.p?.id, 'ha'), tqT = await tuChoiP(tq.p?.id, 'ha');
    k('K5-7b quản lý tạo phiếu chờ (gửi chủ quán) rồi tự bấm duyệt / từ chối → 403 TU_DUYET cả hai (như cũ), phiếu vẫn chờ', tq.p?.trang_thai === 'cho_duyet'
      && tq.p?.nguoi_duyet_chon === CHU && la(tqD, 403, 'TU_DUYET') && la(tqT, 403, 'TU_DUYET') && (await phieu(tq.p?.id))?.trang_thai === 'cho_duyet',
    `${tq.p?.trang_thai} · ${tq.p?.nguoi_duyet_chon} · ${moTa(tqD)} · ${moTa(tqT)}`);
    // K5-9 (soát vòng 1) chủ quán SỬA phiếu xuất đang chờ gửi ha → phiếu mới tự duyệt, không gắn người (đường sửa không qua ganNguoiDuyet)
    const pxS = await tao('PX', 'lan', { nguoi_duyet: 'ha' });
    const sS = await goi('POST', `/kho/phieu/${pxS.p?.id}/sua`, { mon: [{ san_pham_id: sp, so_phan: 2 }], ly_do: 'ghi nhầm số' }, 'chu');
    const moiS = await mot('SELECT * FROM kho_phieu WHERE thay_cho_id = ?', [pxS.p?.id]);
    k('[K5] K5-9 chủ quán sửa phiếu xuất chờ gửi ha → 200, phiếu mới da_duyet, không người được chọn', pxS.p?.nguoi_duyet_chon === 'ha' && la(sS, 200)
      && moiS?.trang_thai === 'da_duyet' && moiS?.nguoi_duyet_chon == null, `${moTa(sS)} · ${moiS?.trang_thai} · ${moiS?.nguoi_duyet_chon}`);
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[H] huỷ đơn giao khách chưa tài khoản — gửi ĐÍCH DANH một người; người khác không thấy / không duyệt');
  await chay('H', async () => {
    const ds = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 3');   // khuôn thu_HUYLIEN2: món 3 + món 1 = 75.000
    for (const [i, g] of [25000, 20000, 50000].entries()) await db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, ds[i].id]);
    const mon = (i) => ({ product_id: ds[i].id, sx_product_type: ds[i].sx_product_type, sx_product_id: ds[i].sx_product_id, quantity: 1 });
    let soThe = 0;
    const donGiao = async () => {
      const r = await goi('POST', '/orders', { customer_name: 'Khách QT2', items: [mon(2), mon(0)], payment_method: 'cash', cash_amount: 75000 });
      if (r.status !== 200) throw new Error('không tạo được đơn: ' + moTa(r));
      await db.run(`INSERT INTO pos_giao_chuyen (order_id, ma_bao_phi, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, phi_khach, tao_luc, ma_ahamove)
        VALUES (?, ?, 'Người nhận', '0912000111', 'Số 1', 'BIKE', 'moi', 0, ?, NULL)`, [r.order.id, 'BPQT2' + (++soThe), getNow()]);
      return r.order;
    };
    const HUY = 'huy_hoan_ngoai_may';
    const LY = { ly_do_ma: 'khach_doi_y', hoan_ngoai_may: 'tien_mat' };
    const xin = (o, them = {}, ai = 'lan') => goi('POST', '/viec/yeu-cau', { loai: HUY, order_id: o.id, ...LY, ...them }, ai);
    const yc = async (o) => (await db.query('SELECT * FROM pos_yeu_cau WHERE loai = ? AND doi_tuong_id = ? ORDER BY id', [HUY, o.id]))[0];
    const duyetY = (yid, ai) => goi('POST', `/viec/yeu-cau/${yid}/duyet`, ai === 'chu' ? { pin: PIN } : { pin_duyet: PD }, ai);
    await quyen('staff', 'cancel_order', 1);
    await caiDat(HUY, 'ql');

    const o1 = await donGiao();
    const x1 = await xin(o1);
    const y1 = await yc(o1);
    k('N2e xin huỷ KHÔNG gửi nguoi_duyet → 200, yêu cầu gửi chủ quán (nguoi_duyet_chon = chủ quán)', la(x1, 200) && y1?.nguoi_duyet_chon === CHU, `${moTa(x1)} · ${y1?.nguoi_duyet_chon}`);
    const hopM1 = await goi('GET', '/viec/hop', undefined, 'minh');
    const m1 = await duyetY(y1?.id, 'minh');
    k('N2e2 quản lý minh: không thấy yêu cầu gửi chủ quán; duyệt → 403 NGUOI_DUYET_KHAC, đơn chưa huỷ', !(hopM1.cho || []).some((y) => y.id === Number(y1?.id))
      && la(m1, 403, 'NGUOI_DUYET_KHAC') && (await mot('SELECT status FROM pos_orders WHERE id = ?', [o1.id]))?.status === 'completed', moTa(m1));
    const c1 = await duyetY(y1?.id, 'chu');
    k('[K5] N2e3 chủ quán duyệt (PIN) yêu cầu gửi mình → 200, đơn huỷ', la(c1, 200) && (await mot('SELECT status FROM pos_orders WHERE id = ?', [o1.id]))?.status === 'cancelled', moTa(c1));

    const o2 = await donGiao();
    const x2 = await xin(o2, { nguoi_duyet: 'ha' });
    const y2 = await yc(o2);
    k('N4-H1 xin huỷ gửi ha → 200, nguoi_duyet_chon = ha', la(x2, 200) && y2?.nguoi_duyet_chon === 'ha', `${moTa(x2)} · ${y2?.nguoi_duyet_chon}`);
    const hopM = await goi('GET', '/viec/hop', undefined, 'minh'), hopH = await goi('GET', '/viec/hop', undefined, 'ha');
    const ttM = await goi('GET', '/viec/tom-tat', undefined, 'minh'), ttH = await goi('GET', '/viec/tom-tat', undefined, 'ha');
    const sk = { loai: 'can_duyet', nhom: 'cho_ids', id: Number(y2?.id) };
    k('N4-H2 hộp + tóm tắt + tin đẩy: minh KHÔNG có, ha có', !(hopM.cho || []).some((y) => y.id === sk.id) && (hopH.cho || []).some((y) => y.id === sk.id)
      && !TB.nhanDuoc(sk, ['can_duyet'], ttM) && TB.nhanDuoc(sk, ['can_duyet'], ttH), J({ m: ttM.cho_ids, h: ttH.cho_ids }));
    const m2 = await duyetY(y2?.id, 'minh');
    const tc = await goi('POST', `/viec/yeu-cau/${y2?.id}/tu-choi`, { ly_do: 'không' }, 'minh');
    k('N4-H3 minh duyệt / từ chối → 403 NGUOI_DUYET_KHAC; đơn vẫn completed, yêu cầu vẫn chờ', la(m2, 403, 'NGUOI_DUYET_KHAC') && la(tc, 403, 'NGUOI_DUYET_KHAC')
      && (await mot('SELECT status FROM pos_orders WHERE id = ?', [o2.id]))?.status === 'completed' && (await yc(o2))?.trang_thai === 'cho', `${moTa(m2)} / ${moTa(tc)}`);
    const h2 = await duyetY(y2?.id, 'ha');
    k('N4-H4 ha duyệt (PIN duyệt) → 200, đơn huỷ', la(h2, 200) && (await mot('SELECT status FROM pos_orders WHERE id = ?', [o2.id]))?.status === 'cancelled', moTa(h2));

    for (const [ai, ten] of [['nv2', 'nhân viên'], ['khong_co_ai', 'người không có'], ['lan', 'chính mình']]) {
      const o = await donGiao();
      const x = await xin(o, { nguoi_duyet: ai });
      k(`N3-H chọn ${ten} → 400 NGUOI_DUYET_SAI, không yêu cầu`, la(x, 400, 'NGUOI_DUYET_SAI') && !(await yc(o)), moTa(x));
    }
    await caiDat(HUY, 'chu');
    const o3 = await donGiao();
    const x3 = await xin(o3, { nguoi_duyet: 'ha' });
    k('N3-H2 Cài đặt huỷ "Chỉ chủ quán" mà chọn quản lý ha → 400 NGUOI_DUYET_SAI', la(x3, 400, 'NGUOI_DUYET_SAI') && !(await yc(o3)), moTa(x3));
    await caiDat(HUY, 'ql');
    const o4 = await donGiao();
    await xin(o4, { nguoi_duyet: 'khoa' });
    const y4 = await yc(o4);
    await db.run('UPDATE pos_users SET is_active = 0 WHERE id = ?', [id.khoa]);
    const c4 = await duyetY(y4?.id, 'chu');
    await db.run('UPDATE pos_users SET is_active = 1 WHERE id = ?', [id.khoa]);
    k('[K5] K5-4-H yêu cầu gửi khoa, khoa bị khoá → chủ quán duyệt được (200), đơn huỷ', y4?.nguoi_duyet_chon === 'khoa' && la(c4, 200)
      && (await mot('SELECT status FROM pos_orders WHERE id = ?', [o4.id]))?.status === 'cancelled', `${y4?.nguoi_duyet_chon} · ${moTa(c4)}`);
    const o5 = await donGiao();
    const x5 = await xin(o5, { nguoi_duyet: 'ha' }, 'ha');
    k('[K5] K5-8 người TỰ huỷ được (quản lý, Cài đặt "Quản lý hoặc chủ quán") xin → 409 TU_HUY_DUOC như cũ (làm thẳng ở quầy)', la(x5, 409, 'TU_HUY_DUOC'), moTa(x5));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[UI] màn: useGuiPhieu (hỏi rồi gửi lại cùng thân) · duyetDuocPhieu · bốn màn Kho + Xem phiếu + số tab dùng chung');
  await chay('UI', async () => {
    const tep = path.join(SRC, 'pages', 'Kho', 'guiPhieu.jsx');
    const G = fs.existsSync(tep) ? await dungModule(tep, {
      'utils/api': 'module.exports = { api: { post: (...a) => globalThis.__QT2.post(...a) } };',
      'components/HopGuiDuyet': 'export default function HopGuiDuyet() { return null; }',
    }) : {};
    const goiPost = [];
    let traLoi = [];
    MAN.post = async (duong, than) => { goiPost.push([duong, than]); const x = traLoi.shift(); if (x instanceof Error) throw x; return x; };
    const loi409 = () => Object.assign(new Error('Chọn người duyệt phiếu này'), { status: 409, code: 'CAN_CHON_NGUOI_DUYET' });
    if (typeof G.useGuiPhieu !== 'function') { k('UI1 guiPhieu.jsx xuất useGuiPhieu', false, 'không có'); return; }
    const rieng = [];
    const ve = () => { MAN.s = rieng; MAN.i = 0; MAN.fx = []; const r = G.useGuiPhieu(); for (const fn of MAN.fx.splice(0)) fn(); return r; };
    // a) phiếu tự duyệt / một người: máy chủ ghi luôn → trả kết quả, không hộp
    traLoi = [{ phieu: { id: 1 } }];
    const kqA = await ve().guiPhieu('/kho/phieu-xuat', { mon: [1], ma_gui: 'm1' }, 'tiêu đề');
    k('UI1 gửi kèm hoi_nguoi_duyet: 1 + đúng thân; máy chủ ghi luôn → trả kết quả, không hộp chọn', J(goiPost[0]) === J(['/kho/phieu-xuat', { mon: [1], ma_gui: 'm1', hoi_nguoi_duyet: 1 }])
      && kqA?.phieu?.id === 1 && !ve().hopChon, J(goiPost));
    // b) 409 hỏi → hộp HopGuiDuyet loai phieu_kho → chọn ha → gửi lại CÙNG thân (cùng ma_gui) kèm nguoi_duyet, không cờ hỏi
    goiPost.length = 0; traLoi = [loi409(), { phieu: { id: 2 } }];
    const hua = ve().guiPhieu('/kho/phieu-dat', { mon: [], ma_gui: 'm2' }, 'Đơn đặt hàng cần duyệt — gửi ai duyệt?').catch((e) => ({ nem: e?.code || String(e) }));   // ném → ca đỏ, bài không sập
    await doiNhip();
    const hop = ve().hopChon;
    k('UI2 máy chủ trả 409 CAN_CHON_NGUOI_DUYET → màn vẽ hộp HopGuiDuyet loai "phieu_kho" đúng tiêu đề', hop?.type?.name === 'HopGuiDuyet' && hop.props.loai === 'phieu_kho'
      && hop.props.tieuDe === 'Đơn đặt hàng cần duyệt — gửi ai duyệt?', J(hop?.props && { loai: hop.props.loai, tieuDe: hop.props.tieuDe }));
    if (hop?.props?.gui) { await hop.props.gui('ha'); hop.props.dong(); }
    const kqB = await Promise.race([hua, new Promise((r) => setTimeout(() => r('treo'), 300))]);
    k('UI3 chọn ha → gửi lại CÙNG thân + nguoi_duyet "ha" (không cờ hỏi); lời hứa trả kết quả lần gửi lại; hộp đóng',
      J(goiPost[1]) === J(['/kho/phieu-dat', { mon: [], ma_gui: 'm2', nguoi_duyet: 'ha' }]) && kqB?.phieu?.id === 2 && !ve().hopChon, `${J(goiPost)} · ${J(kqB)}`);
    // c) bấm Huỷ ở hộp → null, không gửi thêm
    goiPost.length = 0; traLoi = [loi409()];
    const huaC = ve().guiPhieu('/kho/phieu-phat-sinh', { ma_gui: 'm3' }, 't').catch((e) => ({ nem: e?.code || String(e) }));
    await doiNhip();
    ve().hopChon?.props?.dong();
    const kqC = await Promise.race([huaC, new Promise((r) => setTimeout(() => r('treo'), 300))]);
    k('UI4 bấm Huỷ ở hộp chọn → trả null (màn mở lại nút gửi), không gửi lần hai', kqC === null && goiPost.length === 1 && !ve().hopChon, `${J(kqC)} · ${goiPost.length}`);
    // d) lỗi khác → ném cho màn (không hộp)
    goiPost.length = 0; traLoi = [Object.assign(new Error('thiếu'), { status: 409, code: 'THIEU_NGUYEN_LIEU' })];
    let nem = null;
    try { await ve().guiPhieu('/kho/phieu-xuat', { ma_gui: 'm4' }, 't'); } catch (e) { nem = e; }
    k('UI5 lỗi khác (THIEU_NGUYEN_LIEU) → ném cho màn, không vẽ hộp chọn', nem?.code === 'THIEU_NGUYEN_LIEU' && !ve().hopChon, J(nem?.code));
    const D = G.duyetDuocPhieu || (() => undefined);
    k('UI6 duyetDuocPhieu: không gửi ai → được · gửi đúng mình → được · gửi người khác → KHÔNG · chủ quán → được', D({}, { username: 'minh', role: 'manager' }) === true
      && D({ nguoi_duyet_chon: 'ha' }, { username: 'ha', role: 'manager' }) === true && D({ nguoi_duyet_chon: 'ha' }, { username: 'minh', role: 'manager' }) === false
      && D({ nguoi_duyet_chon: 'ha' }, { username: CHU, role: 'owner' }) === true);
    const doc = (f) => { try { return fs.readFileSync(path.join(SRC, 'pages', 'Kho', f), 'utf8'); } catch { return ''; } };
    const MAN4 = [['PhaChe.jsx', '/kho/phieu-xuat'], ['DatHang.jsx', '/kho/phieu-dat'], ['PhatSinh.jsx', '/kho/phieu-phat-sinh'], ['TheNguyenLieu.jsx', '/kho/phieu-phat-sinh']];
    const sai = MAN4.filter(([f, d]) => { const s = doc(f); return !(/useGuiPhieu\(\)/.test(s) && s.includes(`guiPhieu('${d}'`) && /\{hopChon\}/.test(s)
      && !s.includes(`api.post('${d}'`)); }).map(([f]) => f);
    k('UI7 bốn màn gửi phiếu qua guiPhieu (đúng cửa), vẽ {hopChon}, không còn api.post trần cho cửa đó', !sai.length, sai.join(', '));
    const xp = doc('XemPhieu.jsx'), ix = doc('index.jsx');
    k('UI8 Xem phiếu: nút Duyệt / Từ chối có điều kiện duyetDuocPhieu + chữ "Chờ <người> duyệt"; tab Phiếu đếm chờ duyệt lọc duyetDuocPhieu',
      /duyetDuocPhieu\(p, nguoiXem\) && p\.nguoi_tao !== tenDangNhap/.test(xp) && /Chờ \{p\.nguoi_duyet_chon\} duyệt/.test(xp) && /duyetDuocPhieu\(p, \{ username: tenMinh, role: vaiTro \}\)/.test(ix));
  });

  sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng`);
  console.log(`SỐ CA thu_QUYENTHEM2.js: ${dat + hong}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* thư mục tạm */ }
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
