#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-2c — sửa phiếu nhận / phiếu làm thành phẩm khi lô đã bị dùng bớt (luật chủ quán 31.10, QUYET_DINH_CHU_QUAN.md mục Kho)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHO2c.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHO2b.js: database.js thật + libsql trên kho TẠM, route thật qua app.listen(0), JWT theo vai trò, SX giả, TZ=UTC,
 *  đồng hồ thay trong tiến trình. Số mong đợi TÍNH TAY (ke_hoach.md §2): nhận 1 kg, dùng 0,3 kg, sửa 0,8 kg → lô mới còn 0,5 kg.
 *  Mỗi ca kiểm cả "tồn = Σ dòng sổ = Σ lô còn hàng" (đổi số ở một chỗ mà chỗ kia lệch là lỗi).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_kho2c_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const DateGoc = Date;
let gioGia = null;
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length) super(...a); else super(gioGia ?? DateGoc.now()); }
  static now() { return gioGia ?? DateGoc.now(); }
};
const datGio = (vn) => { gioGia = vn ? DateGoc.parse(vn + '+07:00') : null; };

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_kho2c_' + DateGoc.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const nap = (ten) => { try { return require(path.join(MAY_CHU, ten)); } catch (e) { return { loiNap: e.message }; } };
const gan = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-9;
const js = (x) => JSON.stringify(x);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => false, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: async () => ({ ok: true }), inStockReturn: async () => ({ ok: true }), callSxApi: async () => ({ ok: true }) };
  const app = express();
  app.use(express.json());
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const nguoi = { chu: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_a', 'manager'], ['nv', 'nv_a', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = { Authorization: 'Bearer ' + the[ai] };
      if (body) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;

  console.log('\nTHỬ KHO-2c — sửa phiếu khi lô đã bị dùng bớt');

  // ── Dữ liệu nền: mỗi kịch bản một nguyên liệu riêng (lưu kg, hiện g) + một món làm sẵn 0,1 kg / phần ──
  datGio('2026-12-10T08:00:00');
  const nhom = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Rau củ quả', 1)"))?.lastInsertRowid);
  let soMa = 0;
  const ma = () => 'k2c-' + ++soMa;
  const themNL = async (ten, heSo = 0.001) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap,
    tao_luc) VALUES (?, ?, ?, 'kg', ?, ?, 20000, '2026-12-01T00:00:00')`, [ten, ten.toLowerCase(), nhom, heSo === 1 ? 'kg' : 'g', heSo]))?.lastInsertRowid);
  const themMon = async (ten, nlId) => {
    const id = Number((await ghiDb("INSERT INTO pos_products (code, name, category, price, is_active) VALUES (?, ?, 'juice', 30000, 1)", [ma(), ten]))?.lastInsertRowid);
    await goi('chu', 'PUT', `/kho/san-pham/${id}`, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nlId, luong: 0.1 }] });
    return id;
  };
  const nhan = (dong, them = {}) => goi('ql', 'POST', '/kho/phieu-nhan', { ma_gui: ma(), dong, ...them });
  const xuat = (spId, soPhan) => goi('ql', 'POST', '/kho/phieu-xuat', { mon: [{ san_pham_id: spId, so_phan: soPhan }], ma_gui: ma() });
  const sua = (id, than, ai = 'chu') => goi(ai, 'POST', `/kho/phieu/${id}/sua`, { ly_do: 'gõ nhầm số', ...than });
  const huy = (id, ai = 'chu') => goi(ai, 'POST', `/kho/phieu/${id}/huy`, { ly_do: 'nhận nhầm' });
  const DUYET = "p.trang_thai = 'da_duyet' AND p.loai <> 'DH'";
  const conLo = (id) => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.lo_id = ? AND ${DUYET}`, [id]);
  const loCua = async (pid) => (await q('SELECT id FROM kho_lo WHERE phieu_id = ? ORDER BY id', [pid || 0])).map((l) => Number(l.id));
  const tonDoc = () => goi('chu', 'GET', '/kho/ton');
  const tonNL = async (id) => Number(((await tonDoc()).nguyen_lieu || []).find((x) => x.id === id)?.ton);
  const tonTP = async (id) => Number(((await tonDoc()).thanh_pham || []).find((x) => x.san_pham_id === id)?.ton ?? 0);
  const soCai = (id) => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.nguyen_lieu_id = ? AND ${DUYET}`, [id]);
  const conTheoLo = (cot, id) => q(`SELECT l.id, (SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.lo_id = l.id
    AND ${DUYET}) AS con FROM kho_lo l WHERE l.${cot} = ?`, [id]);
  const loConHang = async (cot, id) => (await conTheoLo(cot, id)).reduce((t, l) => t + (Number(l.con) > 1e-9 ? Number(l.con) : 0), 0);
  const loAm = async (cot, id) => (await conTheoLo(cot, id)).filter((l) => Number(l.con) < -1e-9).length;
  /** Ba cách đếm tồn nguyên liệu phải khớp nhau: /ton · Σ dòng sổ · Σ lô còn hàng; không lô nào âm. */
  const khopNL = async (id, mong) => {
    const [t, c, l, am] = [await tonNL(id), await soCai(id), await loConHang('nguyen_lieu_id', id), await loAm('nguyen_lieu_id', id)];
    return { dung: gan(t, mong) && gan(c, mong) && gan(l, mong) && am === 0, mo: `tồn ${t} · sổ ${c} · Σ lô ${l} · lô âm ${am} (mong ${mong})` };
  };
  const ttCua = async (id) => (await mot('SELECT trang_thai FROM kho_phieu WHERE id = ?', [id || 0]))?.trang_thai;
  const soThay = (id) => so('SELECT COUNT(*) FROM kho_phieu WHERE thay_cho_id = ?', [id || 0]);
  const dongChuyen = (pid) => so("SELECT COUNT(*) FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'chuyen_lo'", [pid || 0]);

  // ════════ A — nghiệm thu 1, 2, 5, 6: sửa phiếu nhận lô đã dùng bớt ════════
  muc('A · phiếu nhận Gừng A: nhận 1 kg, pha dùng 0,3 kg, sửa');
  const gA = await themNL('Gừng A');
  const mA = await themMon('Trà A', gA);
  const pA = await nhan([{ nguyen_lieu_id: gA, luong: 1, don_gia: 10000, han_dung: '2026-12-20' }], { ghi_chu: 'HĐ 1' });
  const [loA0] = await loCua(pA.phieu?.id);
  datGio('2026-12-10T09:00:00');
  const xA = await xuat(mA, 3);
  const giaVonTruoc = await q("SELECT id, don_gia, so_luong FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'xuat' ORDER BY id", [xA.phieu?.id || 0]);
  datGio('2026-12-10T10:00:00');
  const sA = await sua(pA.phieu?.id, { dong: [{ nguyen_lieu_id: gA, luong: 0.8, don_gia: 12000, han_dung: '2026-12-25' }], ghi_chu: 'HĐ 123' });
  const pA1 = Number(sA.phieu?.id);
  const dA1 = (await q("SELECT don_gia, han_dung FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [pA1 || 0]))[0];
  k('C1 lô đã dùng 0,3 kg VẪN sửa được số, giá, hạn, ghi chú → 200; phiếu mới tự duyệt, thay phiếu cũ (phiếu cũ huỷ); dòng nhận mang giá 12.000, hạn 25.12; ghi chú "HĐ 123"',
    pA.status === 200 && xA.status === 200 && sA.status === 200 && sA.phieu?.trang_thai === 'da_duyet' && Number(sA.phieu?.thay_cho_id) === pA.phieu?.id
    && (await ttCua(pA.phieu?.id)) === 'huy' && Number(dA1?.don_gia) === 12000 && String(dA1?.han_dung).startsWith('2026-12-25') && sA.phieu?.ghi_chu === 'HĐ 123',
  `${moTa(sA)} ${js(dA1)} ghi_chu=${sA.phieu?.ghi_chu}`);
  const [loA1] = await loCua(pA1);
  const kA = await khopNL(gA, 0.5);
  k('C2 còn lại = số mới − đã dùng: lô mới 0,5 kg, lô cũ 0; tồn Gừng A = Σ sổ = Σ lô = 0,5', gan(await conLo(loA1), 0.5) && gan(await conLo(loA0), 0) && kA.dung,
    `lô mới ${await conLo(loA1)} · lô cũ ${await conLo(loA0)} · ${kA.mo}`);
  const nlA = await mot('SELECT gia_nhap FROM kho_nguyen_lieu WHERE id = ?', [gA]);
  k('C14 (Q2 — KHO-THE-1 1A giữ) giá nhập Gừng A theo lô nhận mới nhất = 12.000', Number(nlA?.gia_nhap) === 12000, js(nlA));
  const giaVonSau = await q("SELECT id, don_gia, so_luong FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'xuat' ORDER BY id", [xA.phieu?.id || 0]);
  k('C15 (Q3) giá vốn các dòng xuất ĐÃ ghi giữ nguyên (cùng id, cùng giá 10.000, cùng lượng)', giaVonTruoc.length > 0 && js(giaVonSau) === js(giaVonTruoc)
    && giaVonTruoc.every((d) => Number(d.don_gia) === 10000),`${js(giaVonTruoc)} → ${js(giaVonSau)}`);
  const xemA = await goi('chu', 'GET', `/kho/phieu/${pA1}`);
  const ddA = xemA.phan_da_dung || [];
  k('C17 xem phiếu mới: KHÔNG có dòng chuyển (chỉ dòng nhận), phan_da_dung = 300 g Gừng A', xemA.status === 200 && (xemA.dong || []).length === 1
    && (xemA.dong || []).every((d) => d.loai === 'nhap') && ddA.length === 1 && ddA[0].nguyen_lieu_id === gA && gan(ddA[0].luong_hien, 300) && ddA[0].don_vi === 'g',
  `${js((xemA.dong || []).map((d) => d.loai))} ${js(ddA)}`);
  const theA = await goi('chu', 'GET', `/kho/nguyen-lieu/${gA}/the`);
  const lsA = (theA.lich_su || []).find((d) => d.phieu_id === pA1);
  k('C18 thẻ nguyên liệu: lịch sử ghi phiếu mới +0,8 kg (dòng chuyển triệt tiêu, không 0, không 1,1)', gan(lsA?.so_luong, 0.8), js(lsA));

  muc('A · sửa lần 2 (chuỗi), huỷ phiếu đã sửa');
  datGio('2026-12-10T11:00:00');
  const xA2 = await xuat(mA, 1);
  const sA2sai = await sua(pA1, { dong: [{ nguyen_lieu_id: gA, luong: 0.399, don_gia: 12000 }] });
  const sA2 = await sua(pA1, { dong: [{ nguyen_lieu_id: gA, luong: 0.9, don_gia: 12000 }] });
  const pA2 = Number(sA2.phieu?.id);
  const [loA2] = await loCua(pA2);
  const kA2 = await khopNL(gA, 0.5);
  k('C7 sửa lần 2: đã dùng 0,3 (lô gốc) + 0,1 (lô sửa) = 0,4 → sửa 0,399 bị 409; sửa 0,9 → lô mới nhất 0,5, mọi lô cũ 0, tồn 0,5',
    xA2.status === 200 && sA2sai.status === 409 && sA2sai.code === 'DUOI_PHAN_DA_DUNG' && sA2.status === 200 && gan(await conLo(loA2), 0.5) && gan(await conLo(loA0), 0)
    && gan(await conLo(loA1), 0) && kA2.dung, `${moTa(sA2sai)} | ${moTa(sA2)} · ${kA2.mo}`);
  const hA2 = await huy(pA2);
  const kA3 = await khopNL(gA, 0.5);
  k('C9b huỷ phiếu ĐÃ sửa khi phần đã dùng nằm ở lô CŨ → 409 LO_DA_BI_TRU, phiếu còn, tồn vẫn 0,5', hA2.status === 409 && hA2.code === 'LO_DA_BI_TRU'
    && (await ttCua(pA2)) === 'da_duyet' && kA3.dung, `${moTa(hA2)} · ${kA3.mo}`);
  k('C14b chỉ chủ quán: quản lý gọi sửa / huỷ → 403', (await sua(pA2, { dong: [{ nguyen_lieu_id: gA, luong: 1 }] }, 'ql')).status === 403
    && (await huy(pA2, 'ql')).status === 403);
  const sA3 = await sua(pA2, { dong: [{ nguyen_lieu_id: gA, luong: 0.9, gia: '15', don_vi_gia: 'g' }] });   // đúng dạng màn gửi (chữ trong ô)
  const dA3 = (await q("SELECT don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [Number(sA3.phieu?.id) || 0]))[0];
  k('C1b (K5 — thân màn gửi) giá gõ theo đơn vị hiện { gia: "15", don_vi_gia: "g" } → máy chủ đổi: dòng nhận 15.000 đ/kg', sA3.status === 200
    && Number(dA3?.don_gia) === 15000, `${moTa(sA3)} ${js(dA3)}`);

  // ════════ B — ranh giới ════════
  muc('B · ranh giới: Gừng B nhận 1 kg, dùng 0,3 kg');
  const gB = await themNL('Gừng B');
  const mB = await themMon('Trà B', gB);
  const pB = await nhan([{ nguyen_lieu_id: gB, luong: 1, don_gia: 10000 }]);
  await xuat(mB, 3);
  const sB299 = await sua(pB.phieu?.id, { dong: [{ nguyen_lieu_id: gB, so: 299, don_vi: 'g', don_gia: 10000 }] });
  const kB = await khopNL(gB, 0.7);
  k('C4 sửa 299 g (nhỏ hơn đã dùng 1 g, gõ theo đơn vị hiện) → 409 DUOI_PHAN_DA_DUNG, lời có "300 g Gừng B"; phiếu cũ còn, không phiếu mới, tồn 0,7',
    sB299.status === 409 && sB299.code === 'DUOI_PHAN_DA_DUNG' && /300 g Gừng B/.test(sB299.error || '') && (await ttCua(pB.phieu?.id)) === 'da_duyet'
    && (await soThay(pB.phieu?.id)) === 0 && kB.dung, `${moTa(sB299)} · ${kB.mo}`);
  const sB301 = await sua(pB.phieu?.id, { dong: [{ nguyen_lieu_id: gB, so: 301, don_vi: 'g', don_gia: 10000 }] });
  const [loB1] = await loCua(sB301.phieu?.id);
  k('C5 sửa 301 g → 200, lô mới còn 1 g', sB301.status === 200 && gan(await conLo(loB1), 0.001) && (await khopNL(gB, 0.001)).dung, `${moTa(sB301)} lô ${await conLo(loB1)}`);
  datGio('2026-12-11T08:00:00');
  const sB300 = await sua(sB301.phieu?.id, { dong: [{ nguyen_lieu_id: gB, luong: 0.3, don_gia: 10000 }] });
  const [loB2] = await loCua(sB300.phieu?.id);
  k('C3 sửa ĐÚNG bằng phần đã dùng (300 g) → 200, lô mới 0, tồn 0', sB300.status === 200 && gan(await conLo(loB2), 0) && (await khopNL(gB, 0)).dung, moTa(sB300));
  const loThe = ((await goi('chu', 'GET', `/kho/nguyen-lieu/${gB}/the`)).lich_su_lo || []).find((l) => l.id === loB2);
  k('C18b thẻ: lô mới về 0 chỉ do dòng chuyển → KHÔNG ghi "dùng hết" lúc sửa (11.12) — dòng chuyển không phải lần dùng', loThe != null && gan(loThe.con, 0)
    && loThe.dung_het == null, js(loThe));

  // ════════ C — nhiều dòng, huỷ, luồng không đổi ════════
  muc('C · bỏ nguyên liệu đã dùng · hạn gần trước · huỷ');
  const gC1 = await themNL('Cam C');
  const gC2 = await themNL('Chanh C');
  const mC = await themMon('Nước cam C', gC1);
  const pC = await nhan([{ nguyen_lieu_id: gC1, luong: 1 }, { nguyen_lieu_id: gC2, luong: 1 }]);
  await xuat(mC, 3);
  const sC = await sua(pC.phieu?.id, { dong: [{ nguyen_lieu_id: gC2, luong: 1 }] });
  k('C6 sửa bỏ hẳn nguyên liệu đã dùng (chỉ còn Chanh) → 409, lời có "Cam C"; tồn Cam 0,7', sC.status === 409 && sC.code === 'DUOI_PHAN_DA_DUNG' && /Cam C/.test(sC.error || '')
    && (await khopNL(gC1, 0.7)).dung, moTa(sC));
  const gD = await themNL('Gừng D');
  const mD = await themMon('Trà D', gD);
  const pD = await nhan([{ nguyen_lieu_id: gD, luong: 0.5, han_dung: '2026-12-30' }, { nguyen_lieu_id: gD, luong: 0.5, han_dung: '2026-12-20' }]);
  await xuat(mD, 3);
  const sD = await sua(pD.phieu?.id, { dong: [{ nguyen_lieu_id: gD, luong: 0.5, han_dung: '2026-12-30' }, { nguyen_lieu_id: gD, luong: 0.5, han_dung: '2026-12-22' }] });
  const [loD30, loD22] = await loCua(sD.phieu?.id);
  k('C8 hai dòng cùng nguyên liệu khác hạn: phần đã dùng 0,3 trừ vào lô mới hạn GẦN (22.12) → 0,2; lô 30.12 giữ 0,5', sD.status === 200 && gan(await conLo(loD22), 0.2)
    && gan(await conLo(loD30), 0.5) && (await khopNL(gD, 0.7)).dung, `${moTa(sD)} 22.12=${await conLo(loD22)} 30.12=${await conLo(loD30)}`);
  const gE = await themNL('Gừng E');
  const mE = await themMon('Trà E', gE);
  const pE = await nhan([{ nguyen_lieu_id: gE, luong: 1 }]);
  await xuat(mE, 2);
  const hE = await huy(pE.phieu?.id);
  k('C9 huỷ phiếu nhận lô đã dùng → 409 LO_DA_BI_TRU (lời chỉ sang "sửa số được"), phiếu còn, tồn 0,8', hE.status === 409 && hE.code === 'LO_DA_BI_TRU'
    && /sửa số được/.test(hE.error || '') && (await ttCua(pE.phieu?.id)) === 'da_duyet' && (await khopNL(gE, 0.8)).dung, moTa(hE));
  const gE2 = await themNL('Gừng E2');
  const mE2 = await themMon('Trà E2', gE2);
  const pE2 = await nhan([{ nguyen_lieu_id: gE2, luong: 1 }]);
  await xuat(mE2, 2);
  await ghiDb("UPDATE kho_phieu SET trang_thai = 'huy' WHERE id = ?", [pE2.phieu?.id || 0]);   // dữ liệu cũ: huỷ ở bản trước khi lô đã dùng
  const hE2 = await huy(pE2.phieu?.id);
  k('C9c (dữ liệu cũ) huỷ lại phiếu ĐÃ huỷ mà lô đã dùng → 409 PHIEU_DA_XU_LY (không phải LO_DA_BI_TRU)', hE2.status === 409 && hE2.code === 'PHIEU_DA_XU_LY', moTa(hE2));
  const gF = await themNL('Gừng F');
  const pF = await nhan([{ nguyen_lieu_id: gF, luong: 1 }]);
  const hF = await huy(pF.phieu?.id);
  k('C10 (K5) huỷ phiếu nhận lô CHƯA dùng → 200, tồn 0', hF.status === 200 && (await ttCua(pF.phieu?.id)) === 'huy' && (await khopNL(gF, 0)).dung, moTa(hF));
  const gG = await themNL('Gừng G');
  const mG = await themMon('Trà G', gG);
  const pG = await nhan([{ nguyen_lieu_id: gG, luong: 1 }]);
  const xG = await xuat(mG, 2);
  const hxG = await huy(xG.phieu?.id);
  const hG = await huy(pG.phieu?.id);
  k('C11 (K5) phiếu dùng lô đã huỷ trước → huỷ phiếu nhận được (200), tồn 0', hxG.status === 200 && hG.status === 200 && (await khopNL(gG, 0)).dung, `${moTa(hxG)} | ${moTa(hG)}`);
  const gH = await themNL('Gừng H');
  const pH = await nhan([{ nguyen_lieu_id: gH, luong: 1 }]);
  const sH = await sua(pH.phieu?.id, { dong: [{ nguyen_lieu_id: gH, luong: 0.5 }] });
  k('C19 (K5) sửa phiếu nhận lô CHƯA dùng → 200 như hôm nay, không có dòng chuyển, tồn 0,5', sH.status === 200 && (await dongChuyen(sH.phieu?.id)) === 0
    && (await khopNL(gH, 0.5)).dung, moTa(sH));
  const psH = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ nguyen_lieu_id: gH, luong: 0.1 }], ma_gui: ma() });
  const sPsH = await sua(psH.phieu?.id, { su_co: 'hong', muc: [{ nguyen_lieu_id: gH, luong: 0.05 }] });
  k('C20 (K5) sửa phiếu phát sinh → 200, không dòng chuyển, tồn 0,45', psH.phieu?.trang_thai === 'da_duyet' && sPsH.status === 200 && (await dongChuyen(sPsH.phieu?.id)) === 0
    && (await khopNL(gH, 0.45)).dung, `${moTa(psH)} | ${moTa(sPsH)}`);

  // ════════ D — thành phẩm (nghiệm thu 4) ════════
  muc('D · thành phẩm: phiếu làm Trà T 10 phần');
  const gT = await themNL('Gừng T');
  const mT = await themMon('Trà T', gT);
  const pT = await nhan([{ nguyen_lieu_id: gT, luong: 5 }]);
  const [loGT] = await loCua(pT.phieu?.id);
  const xT = await xuat(mT, 10);
  const psT = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ san_pham_id: mT, luong: 3 }], ma_gui: ma() });
  const sT = await sua(xT.phieu?.id, { mon: [{ san_pham_id: mT, so_phan: 8 }] });
  const [loT1] = await loCua(sT.phieu?.id);
  k('C12 phiếu làm 10 phần, phát sinh trừ 3 → sửa thành 8 → 200, lô mới 5, tồn Trà T 5', xT.status === 200 && psT.phieu?.trang_thai === 'da_duyet' && sT.status === 200
    && gan(await conLo(loT1), 5) && gan(await tonTP(mT), 5), `${moTa(sT)} lô ${await conLo(loT1)} tồn ${await tonTP(mT)}`);
  k('C12b lô Gừng T của phiếu NHẬN không bị chuyển gì: còn 5 − 0,8 = 4,2', gan(await conLo(loGT), 4.2) && (await khopNL(gT, 4.2)).dung, String(await conLo(loGT)));
  const sT2 = await sua(sT.phieu?.id, { mon: [{ san_pham_id: mT, so_phan: 2 }] });
  const sT3 = await sua(sT.phieu?.id, { mon: [{ san_pham_id: mT, so_phan: 3 }] });
  const [loT2] = await loCua(sT3.phieu?.id);
  k('C12c sửa 2 phần (< đã dùng 3) → 409 lời "3 phần Trà T"; sửa đúng 3 → 200, lô 0, tồn 0', sT2.status === 409 && sT2.code === 'DUOI_PHAN_DA_DUNG'
    && /3 phần Trà T/.test(sT2.error || '') && sT3.status === 200 && gan(await conLo(loT2), 0) && gan(await tonTP(mT), 0), `${moTa(sT2)} | ${moTa(sT3)}`);
  const hT = await huy(sT3.phieu?.id);
  k('C12d huỷ phiếu làm đã dùng (đã sửa) → 409 LO_DA_BI_TRU', hT.status === 409 && hT.code === 'LO_DA_BI_TRU', moTa(hT));
  const mS = await themMon('Trà S', gT);
  const xS = await xuat(mS, 5);
  const [loS0] = await loCua(xS.phieu?.id);
  const ban = Number((await ghiDb("INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, su_co) VALUES ('PS', 'PS-BAN-K2C', 'da_duyet', 'nv_a', ?, 'ban_hang')",
    ['2026-12-10T11:30:00']))?.lastInsertRowid);
  await ghiDb("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, loai, nguoi, luc) VALUES (?, ?, ?, -2, 'ban', 'nv_a', '2026-12-10T11:30:00')", [ban, mS, loS0]);
  const sS = await sua(xS.phieu?.id, { mon: [{ san_pham_id: mS, so_phan: 4 }] });
  const [loS1] = await loCua(sS.phieu?.id);
  k('C13 thành phẩm đã BÁN 2 rồi sửa phiếu làm 5 → 4: lô mới 2, tồn Trà S 2', sS.status === 200 && gan(await conLo(loS1), 2) && gan(await tonTP(mS), 2) && gan(await conLo(loS0), 0),
    `${moTa(sS)} lô ${await conLo(loS1)}`);

  // ════════ E — phiếu CHỜ duyệt giữ sẵn lô cũ (phát sinh "hết hạn") ════════
  muc('E · phiếu chờ giữ lô');
  const gP = await themNL('Gừng P');
  const mP = await themMon('Trà P', gP);
  const pP = await nhan([{ nguyen_lieu_id: gP, luong: 1, han_dung: '2026-12-11' }]);
  const [loP0] = await loCua(pP.phieu?.id);
  await xuat(mP, 3);
  const giu = async (loId, nlId) => {
    const id = Number((await ghiDb("INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, su_co) VALUES ('PS', ?, 'cho_duyet', 'nv_a', '2026-12-10T12:00:00', 'het_han')",
      [ma()]))?.lastInsertRowid);
    await ghiDb("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, lo_id, so_luong, loai, nguoi, luc) VALUES (?, ?, ?, -0.1, 'phat_sinh', 'nv_a', '2026-12-10T12:00:00')", [id, nlId, loId]);
    return id;
  };
  const psP = await giu(loP0, gP);
  const sP = await sua(pP.phieu?.id, { dong: [{ nguyen_lieu_id: gP, luong: 1, han_dung: '2026-12-11' }] });
  const dP = await goi('ql', 'POST', `/kho/phieu/${psP}/duyet`);
  const [loP1] = await loCua(sP.phieu?.id);
  k('C23 phát sinh "hết hạn" chờ duyệt giữ 0,1 kg lô cũ → sửa phiếu nhận (1 kg) → lô mới 0,6; duyệt phiếu chờ → 200, lô cũ 0, tồn 0,6',
    sP.status === 200 && gan(await conLo(loP1), 0.6) && dP.status === 200 && gan(await conLo(loP0), 0) && (await khopNL(gP, 0.6)).dung,
    `${moTa(sP)} | duyệt ${moTa(dP)} · lô mới ${await conLo(loP1)} lô cũ ${await conLo(loP0)}`);
  const gP2 = await themNL('Gừng P2');
  const pP2 = await nhan([{ nguyen_lieu_id: gP2, luong: 1 }]);
  await giu((await loCua(pP2.phieu?.id))[0], gP2);
  const hP2 = await huy(pP2.phieu?.id);
  k('C23b lô đang bị phiếu chờ giữ → huỷ phiếu nhận 409', hP2.status === 409 && hP2.code === 'LO_DA_BI_TRU', moTa(hP2));

  // ════════ F — kiểm kê (Q1: luật chung mọi phiếu có lô) ════════
  muc('F · phiếu kiểm kê có lô đã dùng');
  const gK = await themNL('Gừng K', 1);
  const mK = await themMon('Trà K', gK);
  const ton0 = await tonDoc();
  const ctK = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: gK, thuc: 1, moc: ton0.moc, moc_luc: ton0.moc_luc, ly_do: 'đếm thừa', ma_gui: ma() });
  const kk = Number((await mot("SELECT id FROM kho_phieu WHERE loai = 'KK' ORDER BY id DESC LIMIT 1"))?.id);
  await xuat(mK, 2);
  const hK = await huy(kk);
  k('C24 (Q1) phiếu kiểm kê thừa tạo lô, lô đã dùng → huỷ 409 LO_DA_BI_TRU, lời KHÔNG chỉ sang "sửa" (phiếu kiểm kê không sửa được), tồn 0,8',
    ctK.status === 200 && hK.status === 409 && hK.code === 'LO_DA_BI_TRU' && /không huỷ được/.test(hK.error || '') && !/sửa/.test(hK.error || '')
    && (await khopNL(gK, 0.8)).dung, `${moTa(ctK)} | ${moTa(hK)}`);

  // ════════ G — đua: sửa phiếu nhận và xuất cùng lúc ════════
  muc('G · đua (5 lượt): sửa về 0,4 kg và xuất thêm 0,2 kg cùng lúc, đã dùng 0,3');
  const luot = [];
  for (let i = 0; i < 5; i++) {
    const gR = await themNL('Gừng R' + i);
    const mR = await themMon('Trà R' + i, gR);
    const pR = await nhan([{ nguyen_lieu_id: gR, luong: 1 }]);
    await xuat(mR, 3);
    const [rs, rx] = await Promise.all([sua(pR.phieu?.id, { dong: [{ nguyen_lieu_id: gR, luong: 0.4 }] }), xuat(mR, 2)]);
    const mong = rs.status === 200 && rx.status === 200 ? null : rs.status === 200 ? 0.1 : rx.status === 200 ? 0.5 : 0.7;
    const kR = mong == null ? { dung: false, mo: 'cả hai cùng được — đã dùng 0,5 > 0,4' } : await khopNL(gR, mong);
    luot.push({ dung: kR.dung && (rs.status === 200 || rs.status === 409) && (rx.status === 200 || rx.status === 409), mo: `sửa ${moTa(rs)} · xuất ${moTa(rx)} · ${kR.mo}` });
  }
  k('C16 mỗi lượt: một bên thua 409, tồn = Σ sổ = Σ lô còn hàng, không lô âm (sửa thắng → 0,1; xuất thắng → 0,5)', luot.every((l) => l.dung),
    luot.filter((l) => !l.dung).map((l) => l.mo).join(' | '));

  // ════════ H — phép chia thuần + màn ════════
  muc('H · tinh.chiaPhanDaDung · màn XemPhieu');
  const tinh = nap('kho/tinh.js');
  const chia = (dd, lo) => { try { return tinh.chiaPhanDaDung(dd, lo); } catch (e) { return { loi: e.message }; } };
  const dd = [{ lo_id: 1, khoa: 'nl:1', luong: 3 }];
  const r1 = chia(dd, [{ id: 9, khoa: 'nl:1', con: 3 }]);
  const r2 = chia(dd, [{ id: 9, khoa: 'nl:1', con: 2.999 }]);
  const r3 = chia(dd, [{ id: 9, khoa: 'nl:1', con: 2 }, { id: 10, khoa: 'nl:1', con: 5 }]);
  const r4 = chia(dd, [{ id: 9, khoa: 'nl:2', con: 5 }]);
  const r5 = chia([], [{ id: 9, khoa: 'nl:1', con: 5 }]);
  k('C22 chiaPhanDaDung: bằng → +3 lô cũ / −3 lô mới · thiếu 0,001 → thieu · hai lô → −2 rồi −1 · khác nguyên liệu → thieu · rỗng → không dòng',
    js(r1.dong) === js([{ lo_id: 1, khoa: 'nl:1', luong: 3 }, { lo_id: 9, khoa: 'nl:1', luong: -3 }]) && r2.thieu?.khoa === 'nl:1' && gan(r2.thieu?.luong, 3)
    && js(r3.dong?.slice(1)) === js([{ lo_id: 9, khoa: 'nl:1', luong: -2 }, { lo_id: 10, khoa: 'nl:1', luong: -1 }]) && r4.thieu?.khoa === 'nl:1' && js(r5.dong) === '[]',
  js([r1, r2, r3, r4, r5]));
  const xp = doc(path.join(MAY_CHU, '..', 'client', 'src', 'pages', 'Kho', 'XemPhieu.jsx'));
  // Thân gửi máy chủ: CHẠY hàm thuần của màn (pages/Kho/suaPhieu.js) — không dò chữ (soát vòng 2). Số mong đợi tính tay.
  let SP = {};
  try { SP = await import(require('url').pathToFileURL(path.join(MAY_CHU, '..', 'client', 'src', 'pages', 'Kho', 'suaPhieu.js')).href); } catch (e) { SP = { loiNap: e.message }; }
  const chay = (f) => { try { return f(); } catch (e) { return { nem: e.message }; } };
  const dlPN = { phieu: { loai: 'PN', ghi_chu: 'HĐ 1' }, phan_da_dung: [{ nguyen_lieu_id: 5, luong_hien: 300, don_vi: 'g' }], dong: [
    { id: 1, nguyen_lieu_id: 5, luong: 1, luong_hien: 1000, don_vi: 'g', don_gia: 10000, han_dung: '2026-12-20T23:59:59' },
    { id: 2, nguyen_lieu_id: 6, luong: 2, luong_hien: 2, don_vi: 'kg', don_gia: null, han_dung: null }] };
  const t0 = chay(() => SP.themBanDau(dlPN));
  const soMoi = { 1: '800', 2: '2' };
  k('C21e ô ban đầu: giá theo đơn vị HIỆN (10.000 đ/kg → "10" đ/g; không giá → ""), hạn "2026-12-20", ghi chú "HĐ 1"', js(t0)
    === js({ ghi_chu: 'HĐ 1', 1: { gia: '10', han: '2026-12-20' }, 2: { gia: '', han: '' } }), js(t0) + (SP.loiNap || ''));
  const b0 = chay(() => SP.thanSua(dlPN, soMoi, t0));
  k('C21f KHÔNG đổi ô nào → gửi đúng giá cũ (don_gia 10.000, không gia / don_vi_gia), hạn cũ nguyên giờ, ghi chú cũ; lượng 800 g → 0,8',
    js(b0) === js({ ghi_chu: 'HĐ 1', dong: [{ nguyen_lieu_id: 5, luong: 0.8, don_gia: 10000, han_dung: '2026-12-20T23:59:59' },
      { nguyen_lieu_id: 6, luong: 2, don_gia: null, han_dung: null }] }), js(b0));
  const b1 = chay(() => SP.thanSua(dlPN, soMoi, { ...t0, 1: { gia: '12', han: '2026-12-20' } }));
  k('C21a đổi giá "12" (đ/g) → gửi { gia: "12", don_vi_gia: "g" } cho máy chủ đổi, KHÔNG gửi don_gia (màn không tự đổi / làm tròn)',
    js(b1?.dong?.[0]) === js({ nguyen_lieu_id: 5, luong: 0.8, gia: '12', don_vi_gia: 'g', han_dung: '2026-12-20T23:59:59' }), js(b1));
  const b2 = chay(() => SP.thanSua(dlPN, soMoi, { ...t0, 1: { gia: '', han: '' }, 2: { gia: '5', han: '2026-12-31' } }));
  k('C21c đổi hạn "2026-12-31" → han_dung "2026-12-31"; xoá trắng hạn → null (máy chủ đặt hạn mặc định như màn Nhận hàng); xoá trắng giá → { gia: "" } (máy chủ: không giá)',
    js(b2?.dong) === js([{ nguyen_lieu_id: 5, luong: 0.8, gia: '', don_vi_gia: 'g', han_dung: null },
      { nguyen_lieu_id: 6, luong: 2, gia: '5', don_vi_gia: 'kg', han_dung: '2026-12-31' }]), js(b2));
  const b3 = chay(() => SP.thanSua(dlPN, soMoi, { ...t0, ghi_chu: 'HĐ 999' }));
  k('C21b đổi ghi chú → gửi ghi_chu "HĐ 999"', b3?.ghi_chu === 'HĐ 999', js(b3));
  const chuDD = chay(() => [SP.chuDaDung(dlPN, dlPN.dong[0]), SP.chuDaDung(dlPN, dlPN.dong[1])]);
  k('C21g chữ "đã dùng": dòng Gừng (id 5) → " · đã dùng 300 g"; dòng chưa dùng → ""', js(chuDD) === js([' · đã dùng 300 g', '']), js(chuDD));
  // Phần JSX (không chạy được ở đây — thao tác tay): neo chuỗi MỚI, RIÊNG, mỗi neo có đột biến (dot_bien.py)
  k('C21d màn: mở Sửa phiếu nhận dựng ô từ themBanDau; ô giá / hạn / ghi chú gắn value + onChange; hiện chuDaDung; nút Huỷ ẩn khi phan_da_dung có phần tử; '
    + 'phiếu kiểm kê không chỉ sang "sửa"; đổi phiếu → đóng ô sửa', /setThem\(p\.loai === 'PN' \? themBanDau\(dl\) : null\)/.test(xp)
    && /placeholder="giá" value=\{them\[d\.id\]\.gia\}\s*onChange=\{\(e\) => setThem\(\{ \.\.\.them, \[d\.id\]: \{ \.\.\.them\[d\.id\], gia: e\.target\.value \} \}\)\}/.test(xp)
    && /type="date" value=\{them\[d\.id\]\.han\} onChange=\{\(e\) => setThem\(\{ \.\.\.them, \[d\.id\]: \{ \.\.\.them\[d\.id\], han: e\.target\.value \} \}\)\}/.test(xp)
    && /value=\{them\.ghi_chu\} onChange=\{\(e\) => setThem\(\{ \.\.\.them, ghi_chu: e\.target\.value \}\)\}/.test(xp)
    && /\{chuDaDung\(dl, d\)\}/.test(xp) && /\{chuDaDung\(dl, m\)\}/.test(xp) && /thanSua\(dl, sua, them\)/.test(xp)
    && /phan_da_dung\?\.length\s*\?/.test(xp) && /không huỷ được\{p\.loai === 'KK' \? '' : ', chỉ sửa số được'\}/.test(xp)
    && /useEffect\(\(\) => \{ setDl\(null\); setSua\(null\); tai\(\); \}, \[id\]\)/.test(xp), '');
  const kt = doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'));
  k('K1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_KHO2c\.js'\)/.test(kt));

  sv.close();
  datGio(null);
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
