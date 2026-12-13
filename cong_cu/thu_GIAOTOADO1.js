#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIAO-TOA-DO-1 — báo phí giao trả thêm `toa_do` = ĐÚNG cặp toạ độ đã lưu vào pos_giao_bao_phi (điểm Ahamove dùng tính km và gọi xe),
 *  null khi thiếu / không phải số / ngoài khung Việt Nam. Quầy (/api/pos/giao-hang/bao-phi) và App (/api/kh/giao/bao-phi) cùng nhận.
 *  Log một dòng `[GIAO] toa_do co|khong` mỗi báo phí. Km / phí / can_xac_nhan / chặn quá km KHÔNG đổi.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (169b686: trả lời không có toa_do, không log). Chạy ở GỐC kho POS:   node cong_cu/thu_GIAOTOADO1.js
 *
 *  Khuôn thu_GIAO4.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8); Ahamove là máy chủ GIẢ trong tiến trình
 *  (AHAMOVE_BASE_URL), khoá thử sinh ngẫu nhiên. Ahamove giả trả path[1] theo địa chỉ gửi (bảng DEN) — mỗi ca một địa chỉ riêng.
 *  Số mong đợi viết TAY trong bài (K1), không tính lại bằng công thức của code.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_giaotoado1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_gtd1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_gtd1_kh_' + ngauNhien();
const BI_MAT = { api: 'ahk_' + ngauNhien(), diaChi: 'ahd_' + ngauNhien(), token: 'aht_' + ngauNhien() };
process.env.AHAMOVE_API_KEY = BI_MAT.api;
process.env.AHAMOVE_SDT = '0900000071';
delete process.env.AHAMOVE_DIA_CHI_URL;
delete process.env.AHAMOVE_DIA_CHI_KHOA;
delete process.env.AHAMOVE_MOI_TRUONG;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
const ra = (s) => process.stdout.write(s + '\n');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; ra(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; ra(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const nhatKy = [];
console.log = console.error = console.warn = console.info = (...a) => nhatKy.push(a.map(String).join(' '));
const J = (x) => String(JSON.stringify(x) ?? 'undefined');

// ─── Ahamove GIẢ: path[1] của trả lời estimate theo địa chỉ gửi (không có trong bảng → không trả path) ───
const DEN = {
  'Số 1 Ngõ Có Toạ Độ, HCM': { address: 'Ahamove hiểu số 1', lat: 10.77, lng: 106.7 },
  'Số 2 Ngõ Không Toạ Độ, HCM': { address: 'Ahamove hiểu số 2' },
  'Số 3 Lat Rỗng, HCM': { lat: '', lng: 106.7 },
  'Số 4 Lat Chữ, HCM': { lat: 'abc', lng: 106.7 },
  'Số 5 Lat NaN, HCM': { lat: 'NaN', lng: 106.7 },
  'Số 6 Thiếu Lng, HCM': { lat: 10.77 },
  'Số 7 Lat Dưới Khung': { lat: 7.99, lng: 106.7 },
  'Số 8 Lat Trên Khung': { lat: 24.01, lng: 106.7 },
  'Số 9 Lng Dưới Khung': { lat: 10.77, lng: 101.99 },
  'Số 10 Lng Trên Khung': { lat: 10.77, lng: 110.01 },
  'Số 11 Sát Khung Dưới': { lat: 8, lng: 102 },
  'Số 12 Sát Khung Trên': { lat: 24, lng: 110 },
  'Số 13 Chữ Số, HCM': { lat: '10.5', lng: '106.5' },
  'Số 14 Song Song A': { lat: 10.11, lng: 106.11 },
  'Số 15 Song Song B': { lat: 20.22, lng: 105.22 },
  'Số 16 App Có, HCM': { lat: 10.66, lng: 106.66 },
};
const XA = 'Số 99 Đường Rất Xa', XA_CO = 'Số 98 Xa Có Toạ Độ';   // quá km: không / CÓ toạ độ (ghim bị đẩy ra xa — Ahamove vẫn trả điểm)
DEN[XA_CO] = { lat: 10.9, lng: 106.8 };
const daGui = [];   // DIA-CHI-HN-1: địa chỉ giao máy chủ GỬI Ahamove (đã nối ", Hà Nội" khi thiếu)
function dungAhamoveGia(express) {
  const g = express();
  g.use(express.json());
  g.post('/v3/accounts/token', (req, res) => (req.body.api_key === BI_MAT.api ? res.json({ token: BI_MAT.token }) : res.status(401).json({})));
  g.post('/v3/orders/estimates', (req, res) => {
    const gui = req.body.path?.[1] || {};
    daGui.push(gui.address);
    const goc = String(gui.address ?? '').replace(/, Hà Nội$/, '');   // DIA-CHI-HN-1: máy chủ nối ", Hà Nội" vào địa chỉ thiếu — bảng tra theo chữ khách gõ
    const den = DEN[goc];
    const data = { distance: [XA, XA_CO].includes(goc) ? 50 : 3, total_price: 21000, ...(den ? { path: [{ address: 'quán' }, den] } : {}) };
    res.json([{ _id: req.body.services?.[0]?._id, data }]);
  });
  g.get('/gplaces/web/v2/detail', (req, res) => { daGui.push('GOI-Y'); res.status(500).json({}); });   // cách gợi ý đã bỏ (DIA-CHI-HN-1): máy chủ KHÔNG được gọi tới đây — T8 đếm
  return g;
}

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  const svAha = await new Promise((ok) => { const s = dungAhamoveGia(express).listen(0, '127.0.0.1', () => ok(s)); });
  const gocAha = `http://127.0.0.1:${svAha.address().port}`;
  process.env.AHAMOVE_BASE_URL = gocAha;
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/giao-hang', require(R('giao-hang.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(GOC, 'server', 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;

  const owner = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id;
  const tkNv = jwt.sign({ userId: owner }, KHOA_NV, { expiresIn: '1h' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['giao_diem_lay', J({ dia_chi: 'Quán thử, HCM', lat: 10.78, lng: 106.69 })], ['giao_sdt_quan', '0900000777'], ['giao_gio_nhan', ''],
    ['giao_km_toi_da', '10']]) await datCaiDat(a, b);
  const idKhach = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', ['0911000071', 'Khách Toạ Độ', getNow()])).lastInsertRowid);
  const tkKhach = kyTokenKhach(idKhach);

  const goi = async (url, body, tk) => {
    const r = await fetch(goc + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(body) });
    const tho = await r.text();
    let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
    return { status: r.status, j };
  };
  const quay = (b) => goi('/pos/giao-hang/bao-phi', b, tkNv);
  const appKh = (b) => goi('/kh/giao/bao-phi', b, tkKhach);
  const dong = (ma) => (ma ? db.queryOne('SELECT * FROM pos_giao_bao_phi WHERE ma = ?', [ma]) : null);
  const logToaDo = (tu) => nhatKy.slice(tu).filter((l) => l.includes('toa_do'));
  const coTruong = (j) => Object.prototype.hasOwnProperty.call(j, 'toa_do');

  // ── T1: Ahamove trả toạ độ trong VN → toa_do = ĐÚNG cột lat/lng đã lưu ──
  let l0 = nhatKy.length;
  const t1 = await quay({ dia_chi: 'Số 1 Ngõ Có Toạ Độ, HCM' });
  const d1 = await dong(t1.j.ma_bao_phi);
  k('T1 quầy: Ahamove trả path[1] (10.77, 106.7) → 200, toa_do = { lat: 10.77, lng: 106.7 }', t1.status === 200 && J(t1.j.toa_do) === J({ lat: 10.77, lng: 106.7 }), J([t1.status, t1.j]));
  k('T1 toa_do = đúng cột lat / lng của dòng pos_giao_bao_phi vừa lưu (so bằng)', !!d1 && d1.lat === t1.j.toa_do?.lat && d1.lng === t1.j.toa_do?.lng, J([d1?.lat, d1?.lng, t1.j.toa_do]));
  k('T11 log đúng MỘT dòng "[GIAO] toa_do co" (không số toạ độ, không địa chỉ)', J(logToaDo(l0)) === J(['[GIAO] toa_do co']), J(logToaDo(l0)));

  // ── T2: Ahamove không trả path[1] → toa_do null (trường VẪN có mặt) ──
  l0 = nhatKy.length;
  const t2 = await quay({ dia_chi: 'Số 2 Ngõ Không Toạ Độ, HCM' });
  const d2 = await dong(t2.j.ma_bao_phi);
  k('T2 Ahamove không trả toạ độ → 200, có trường toa_do = null; dòng lưu lat / lng null', t2.status === 200 && coTruong(t2.j) && t2.j.toa_do === null
    && d2?.lat == null && d2?.lng == null, J([t2.status, t2.j, d2?.lat, d2?.lng]));
  k('T11 log đúng MỘT dòng "[GIAO] toa_do khong"', J(logToaDo(l0)) === J(['[GIAO] toa_do khong']), J(logToaDo(l0)));
  const t2b = await quay({ dia_chi: 'Số 2b Không Có Trong Bảng, HCM' });
  k('T2b Ahamove không trả path → toa_do null', t2b.status === 200 && coTruong(t2b.j) && t2b.j.toa_do === null, J([t2b.status, t2b.j]));

  // ── T3–T7: hỏng / thiếu / ngoài khung → null; sát khung trong → có ──
  const CA = [
    // T3–T6: chuỗi không phải số bị so() của ahamove.js (tầng CŨ) đổi thành null trước khi tới toaDoXem — khoá hành vi cả đường, không khoá riêng phần vá.
    ['T3 lat rỗng', 'Số 3 Lat Rỗng, HCM', null],
    ['T4 lat chữ "abc"', 'Số 4 Lat Chữ, HCM', null],
    ['T5 lat "NaN"', 'Số 5 Lat NaN, HCM', null],
    ['T6 thiếu lng', 'Số 6 Thiếu Lng, HCM', null],
    ['T7 lat 7.99 (dưới khung)', 'Số 7 Lat Dưới Khung', null],
    ['T7 lat 24.01 (trên khung)', 'Số 8 Lat Trên Khung', null],
    ['T7 lng 101.99 (dưới khung)', 'Số 9 Lng Dưới Khung', null],
    ['T7 lng 110.01 (trên khung)', 'Số 10 Lng Trên Khung', null],
    ['T7 sát khung dưới (8, 102)', 'Số 11 Sát Khung Dưới', { lat: 8, lng: 102 }],
    ['T7 sát khung trên (24, 110)', 'Số 12 Sát Khung Trên', { lat: 24, lng: 110 }],
    ['T7 chữ số "10.5" / "106.5" (Ahamove đọc thành số, lưu số)', 'Số 13 Chữ Số, HCM', { lat: 10.5, lng: 106.5 }],
  ];
  for (const [ten, dc, mong] of CA) {
    l0 = nhatKy.length;
    const r = await quay({ dia_chi: dc });
    const d = await dong(r.j.ma_bao_phi);
    const khopDong = mong ? d?.lat === mong.lat && d?.lng === mong.lng : true;
    k(`${ten} → 200, toa_do = ${J(mong)}${mong ? ' = dòng đã lưu' : ''}`, r.status === 200 && coTruong(r.j) && J(r.j.toa_do) === J(mong) && khopDong,
      J([r.status, r.j.toa_do, d?.lat, d?.lng]));
    k(`T11 ${ten} → log đúng một dòng "[GIAO] toa_do ${mong ? 'co' : 'khong'}"`, J(logToaDo(l0)) === J([`[GIAO] toa_do ${mong ? 'co' : 'khong'}`]), J(logToaDo(l0)));
  }

  // ── T9: km / phí / can_xac_nhan / hạn / địa chỉ / xe không đổi; khoá trả lời = khoá cũ + toa_do ──
  const KHOA_CU = ['success', 'ma_bao_phi', 'phi', 'km', 'dia_chi', 'dia_chi_ahamove', 'het_han', 'can_xac_nhan', 'loai_xe'];
  const khoa = (j) => Object.keys(j).sort().join(',');
  k('T9 quầy: khoá trả lời = 9 khoá cũ + toa_do + giam_aha (GIAO-MA-1) (có và không toạ độ)', [t1, t2].every((r) => khoa(r.j) === [...KHOA_CU, 'toa_do', 'giam_aha'].sort().join(',')), J([khoa(t1.j), khoa(t2.j)]));
  k('T9 có / không toạ độ: km 3, phi 21000, can_xac_nhan true, loai_xe HAN-BIKE, dia_chi = chữ gửi, dia_chi_ahamove như Ahamove',
    [t1, t2].every((r) => r.j.km === 3 && r.j.phi === 21000 && r.j.can_xac_nhan === true && r.j.loai_xe === 'HAN-BIKE')
    && t1.j.dia_chi === 'Số 1 Ngõ Có Toạ Độ, HCM' && t1.j.dia_chi_ahamove === 'Ahamove hiểu số 1' && t2.j.dia_chi_ahamove === 'Ahamove hiểu số 2'
    && Number(d1?.km) === 3 && Number(d1?.phi) === 21000 && Number(d2?.phi) === 21000 && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(t1.j.het_han || ''), J([t1.j, t2.j]));

  // ── T12: quá km → 400 như cũ, không toa_do; VẪN log một dòng toa_do (ca ghim bị đẩy ra xa — cần chẩn đoán nhất) ──
  l0 = nhatKy.length;
  const t12 = await quay({ dia_chi: XA });
  k('T12 quá km (50 > 10) → 400 QUA_KHOANG_CACH, không toa_do trong trả lời, log đúng một dòng "[GIAO] toa_do khong"', t12.status === 400
    && t12.j.code === 'QUA_KHOANG_CACH' && !coTruong(t12.j) && J(logToaDo(l0)) === J(['[GIAO] toa_do khong']), J([t12.status, t12.j, logToaDo(l0)]));
  l0 = nhatKy.length;
  const t12b = await quay({ dia_chi: XA_CO });
  k('T12b quá km, Ahamove CÓ trả toạ độ (10.9, 106.8) → 400 QUA_KHOANG_CACH, không toa_do trong trả lời, log đúng một dòng "[GIAO] toa_do co"', t12b.status === 400
    && t12b.j.code === 'QUA_KHOANG_CACH' && !coTruong(t12b.j) && J(logToaDo(l0)) === J(['[GIAO] toa_do co']), J([t12b.status, t12b.j, logToaDo(l0)]));

  // ── H1: hai báo phí cùng lúc → mỗi cái đúng toạ độ của dòng mình ──
  const [ha, hb] = await Promise.all([quay({ dia_chi: 'Số 14 Song Song A' }), quay({ dia_chi: 'Số 15 Song Song B' })]);
  const [da, db2] = [await dong(ha.j.ma_bao_phi), await dong(hb.j.ma_bao_phi)];
  k('H1 hai máy cùng bấm → A (10.11, 106.11), B (20.22, 105.22), mỗi cái = dòng của mình', J(ha.j.toa_do) === J({ lat: 10.11, lng: 106.11 })
    && J(hb.j.toa_do) === J({ lat: 20.22, lng: 105.22 }) && da?.lat === 10.11 && db2?.lat === 20.22, J([ha.j.toa_do, hb.j.toa_do, da?.lat, db2?.lat]));

  // ── T10: App khách nhận toa_do qua /api/kh ──
  const a1 = await appKh({ dia_chi: 'Số 16 App Có, HCM' });
  const da1 = await dong(a1.j.ma_bao_phi);
  k('T10 App /api/kh/giao/bao-phi có toạ độ → 200, toa_do = { lat: 10.66, lng: 106.66 } = dòng đã lưu (khach_id của khách)', a1.status === 200
    && J(a1.j.toa_do) === J({ lat: 10.66, lng: 106.66 }) && da1?.lat === 10.66 && da1?.lng === 106.66 && Number(da1?.khach_id) === idKhach, J([a1.status, a1.j, da1?.lat]));
  const a2 = await appKh({ dia_chi: 'Số 2 Ngõ Không Toạ Độ, HCM' });
  k('T10 App không toạ độ → 200, có trường toa_do = null', a2.status === 200 && coTruong(a2.j) && a2.j.toa_do === null, J([a2.status, a2.j]));
  k('T10 App: khoá trả lời = 8 khoá cũ của danh sách trắng + toa_do (không lat / lng / loai_xe rời)', khoa(a1.j)
    === ['success', 'ma_bao_phi', 'phi', 'km', 'het_han', 'dia_chi', 'dia_chi_ahamove', 'can_xac_nhan', 'toa_do', 'giam_ma_ahamove'].sort().join(','), khoa(a1.j));

  // ── T8 (DIA-CHI-HN-1 lật ca): cách gợi ý đã bỏ — đặt hai biến AHAMOVE_DIA_CHI_* rồi chỉ gửi `ma_goi_y` → 400 DIA_CHI_TRONG, KHÔNG gọi địa chỉ gợi ý ──
  process.env.AHAMOVE_DIA_CHI_URL = gocAha; process.env.AHAMOVE_DIA_CHI_KHOA = BI_MAT.diaChi;
  daGui.length = 0;
  const t8 = await quay({ ma_goi_y: 'G1' });
  k('T8 đặt biến gợi ý + chỉ `ma_goi_y` → 400 DIA_CHI_TRONG (cách gợi ý đã bỏ), không gọi Ahamove gợi ý / báo phí', t8.status === 400 && t8.j.code === 'DIA_CHI_TRONG' && daGui.length === 0, J([t8.status, t8.j, daGui]));
  daGui.length = 0;
  const t8b = await quay({ dia_chi: 'Số 14 Song Song A' });
  k('T8b vẫn đặt biến: gõ chữ → 200, địa chỉ gửi Ahamove = "Số 14 Song Song A, Hà Nội" (máy chủ nối thành phố), chữ trả ra giữ "Số 14 Song Song A"',
    t8b.status === 200 && daGui.join('|') === 'Số 14 Song Song A, Hà Nội' && t8b.j.dia_chi === 'Số 14 Song Song A', J([t8b.status, daGui, t8b.j.dia_chi]));
  delete process.env.AHAMOVE_DIA_CHI_URL; delete process.env.AHAMOVE_DIA_CHI_KHOA;

  // ── T13: hợp đồng /api/kh ghi toa_do (khối máy đọc + bảng cửa + một mục Ghi chú) ──
  const md = fs.readFileSync(path.join(GOC, 'HOP_DONG_API_KH.md'), 'utf8');
  const dongMay = md.split('\n').find((l) => l.includes('"duong": "/giao/bao-phi"')) || '';
  const dongBang = md.split('\n').find((l) => l.startsWith('| `POST /giao/bao-phi`')) || '';
  const ghiChu = md.split(/^### /m).find((s) => s.startsWith('Ghi chú v') && s.includes('`toa_do`') && /null/.test(s)) || '';
  k('T13 hợp đồng: khối máy đọc `tra` của /giao/bao-phi có "toa_do"; bảng cửa nhắc `toa_do`; một mục "Ghi chú v…" giải thích `toa_do` (có thể null)',
    dongMay.includes('"toa_do"') && dongBang.includes('toa_do') && !!ghiChu, J([dongMay.slice(0, 60), dongBang.slice(0, 60), ghiChu.slice(0, 40)]));

  ra(`\n${hong ? C.do : C.xanh}${C.dam}GIAO-TOA-DO-1: ${dat} đạt · ${hong} hỏng${C.het}`);
  sv.closeAllConnections?.(); svAha.closeAllConnections?.();
  return hong;
}

main().then((h) => { fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(h ? 1 : 0); },
  (e) => { ra('SẬP: ' + (e.stack || e)); fs.rmSync(THU_MUC, { recursive: true, force: true }); process.exit(2); });
