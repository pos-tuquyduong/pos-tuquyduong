#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-THE-1 — mỗi nguyên liệu một thẻ: thêm + nhập một giao dịch · giá theo đơn vị → đ/kg (máy chủ đổi) · số lô theo từng nguyên liệu
 *  (ổn định khi sửa / huỷ phiếu) · đơn vị / nhà cung cấp / nhóm "thêm một lần" · trạng thái món = vị từ quầy · ảnh nguyên liệu · sắp xếp
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHOTHE1.js [--may-chu <thư mục server>]
 *  Khuôn thu_HAOHUT1.js: database.js thật + libsql trên kho TẠM, route thật (kho + products) qua app.listen(0), JWT theo vai trò, TZ=UTC,
 *  đồng hồ giả (`datGio` = giờ Việt Nam). Hàm màn (chung.js) gọi THẬT bằng import. Số mong đợi TÍNH TAY (ghi cạnh từng ca).
 * ════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const KD = path.join(CLIENT, 'pages', 'Kho');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khothe1_'));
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
process.env.JWT_SECRET = 'thu_khothe1_' + DateGoc.now();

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
/** Có khoá giá nào (tên trong tinh.KHOA_GIA) ở bất kỳ tầng nào không — nhân viên không được nhận. */
const coKhoaGia = (x) => (Array.isArray(x) ? x.some(coKhoaGia) : x && typeof x === 'object'
  ? Object.entries(x).some(([kh, v]) => ['gia_nhap', 'don_gia', 'gia_von', 'tong_uoc_tinh'].includes(kh) || coKhoaGia(v)) : false);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), Buffer.from('0123456789abcdef-anh-nguyen-lieu')]);
const PNG2 = Buffer.concat([PNG, Buffer.from('-ban-hai')]);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(path.join(MAY_CHU, 'routes', 'products.js')));
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const nguoi = { chu: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_the', 'manager'], ['nv', 'nv_the', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'sua_mon_gia', 1)");   // quản lý sửa món như quầy thật (QUYEN-RA-1: quyền sua_mon_gia, tách khỏi manage_settings)
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body, raw = null) => {
    imLang();
    try {
      const headers = { Authorization: 'Bearer ' + the[ai] };
      if (raw) headers['Content-Type'] = raw;
      else if (body) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: raw ? body : body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;
  const nl = (id) => mot('SELECT * FROM kho_nguyen_lieu WHERE id = ?', [id]);
  const theCua = (ai, id) => goi(ai, 'GET', `/kho/nguyen-lieu/${id}/the`);
  const soLoDs = (t) => (t.lich_su_lo || []).map((l) => l.so_lo);
  let soMa = 0;
  const nhan = (ai, dong, them = {}) => goi(ai, 'POST', '/kho/phieu-nhan', { ma_gui: 'pn' + ++soMa, dong, ...them });

  console.log('\nTHỬ KHO-THE-1 — thẻ nguyên liệu · nhập · số lô · đơn vị / nhà cung cấp · trạng thái món · ảnh');
  datGio('2026-12-01T08:00:00');
  const nhom1 = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Topping thử', 1)"))?.lastInsertRowid);
  const nhom2 = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu, hao_hut_cho_phep) VALUES ('Rau thử', 2, 5)"))?.lastInsertRowid);
  const ncc1 = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten) VALUES ('Chợ Long Biên')"))?.lastInsertRowid);
  const ncc2 = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten) VALUES ('Cô Hoa')"))?.lastInsertRowid);

  // ════════ A1 — thêm nguyên liệu + "đang có sẵn" = MỘT yêu cầu, MỘT giao dịch ════════
  muc('A1 · thêm nguyên liệu kèm nhập lần đầu');
  const thanA1 = { ten: 'Đào giao', don_vi: 'g', nhom_id: nhom1, nha_cung_cap_id: ncc1,
    nhap: { so: 500, don_vi: 'g', gia: 120000, don_vi_gia: 'kg', han_ngay: 7, nha_cung_cap_id: ncc1, ma_gui: 'a1-dao' } };
  const a1 = await goi('ql', 'POST', '/kho/nguyen-lieu', thanA1);
  const dao = Number(a1.id);
  const nDao = await nl(dao);
  k('T1a quản lý thêm "Đào giao" kèm đang có 500 g → 200, có id nguyên liệu + id phiếu nhận', a1.status === 200 && dao > 0 && Number(a1.phieu_id) > 0, moTa(a1));
  k('T1b chip g → đơn vị lưu kg / hiện g / tỉ lệ 0,001 (như MAU hôm nay); nhóm + nhà cung cấp ghi đúng', nDao?.don_vi_luu === 'kg' && nDao?.don_vi_hien === 'g'
    && gan(nDao?.he_so_doi, 0.001) && Number(nDao?.nhom_id) === nhom1 && Number(nDao?.nha_cung_cap_id) === ncc1, js(nDao));
  const pnA1 = await mot('SELECT * FROM kho_phieu WHERE id = ?', [Number(a1.phieu_id)]);
  const dA1 = await q("SELECT * FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [Number(a1.phieu_id)]);
  k('T1c phiếu nhận PN đã duyệt, nhà cung cấp của phiếu, MỘT dòng 0,5 kg · 120.000 đ/kg · hạn 08.12 (7 ngày từ 01.12, giờ VN máy chủ)', pnA1?.loai === 'PN'
    && pnA1?.trang_thai === 'da_duyet' && Number(pnA1?.nha_cung_cap_id) === ncc1 && dA1.length === 1 && gan(dA1[0]?.so_luong, 0.5)
    && Number(dA1[0]?.don_gia) === 120000 && String(dA1[0]?.han_dung).startsWith('2026-12-08'), js({ pnA1, dA1 }));
  const loA1 = await q('SELECT * FROM kho_lo WHERE nguyen_lieu_id = ?', [dao]);
  k('T1d một lô 0,5 kg giá vốn 120.000; Diễn biến "nhận hàng" của phiếu (cùng log như Nhận hàng)', loA1.length === 1 && Number(loA1[0]?.gia_von) === 120000
    && !!(await mot("SELECT id FROM kho_dien_bien WHERE loai = 'nhan_hang' AND phieu_id = ?", [Number(a1.phieu_id)])), js(loA1));
  const tDao1 = await theCua('ql', dao);
  k('T1e thẻ: lịch sử lô có Lô số 1 · còn 500 / nhập 500 g · nhà cung cấp · người nhập', js(soLoDs(tDao1)) === '[1]' && gan(tDao1.lich_su_lo?.[0]?.con_hien, 500)
    && gan(tDao1.lich_su_lo?.[0]?.so_luong_hien, 500) && tDao1.lich_su_lo?.[0]?.nha_cung_cap === 'Chợ Long Biên' && tDao1.lich_su_lo?.[0]?.nguoi === 'ql_the', js(tDao1.lich_su_lo));
  k('T1f (1A) giá nhập + hạn dùng (ngày) của nguyên liệu = theo lô vừa nhận: 120.000 đ/kg · 7 ngày', Number(nDao?.gia_nhap) === 120000 && Number(nDao?.han_ngay) === 7,
    js({ gia: nDao?.gia_nhap, han: nDao?.han_ngay }));
  const a1b = await goi('ql', 'POST', '/kho/nguyen-lieu', thanA1);
  k('T1g bấm Lưu hai lần (cùng ma_gui) → trả ĐÚNG nguyên liệu + phiếu đã có; 1 nguyên liệu, 1 phiếu', a1b.status === 200 && Number(a1b.id) === dao
    && Number(a1b.phieu_id) === Number(a1.phieu_id) && Number((await mot("SELECT COUNT(*) AS n FROM kho_nguyen_lieu WHERE ten = 'Đào giao'"))?.n) === 1
    && Number((await mot("SELECT COUNT(*) AS n FROM kho_phieu WHERE ma_gui = 'a1-dao'"))?.n) === 1, moTa(a1b));

  const a2 = await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Đường phèn', don_vi: 'g' });
  const phen = Number(a2.id);
  k('T2 không gõ số đang có → có nguyên liệu, KHÔNG phiếu, không lô', a2.status === 200 && phen > 0 && a2.phieu_id == null
    && Number((await mot('SELECT COUNT(*) AS n FROM kho_lo WHERE nguyen_lieu_id = ?', [phen]))?.n) === 0, moTa(a2));
  const a3 = await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Hỏng giữa chừng', don_vi: 'g', nhap: { so: 100, don_vi: 'g', gia: -5, don_vi_gia: 'kg', ma_gui: 'a3' } });
  k('T3 phiếu nhận lỗi (giá âm) → 400 và KHÔNG có nguyên liệu nào được tạo (một giao dịch)', a3.status === 400
    && !(await mot("SELECT id FROM kho_nguyen_lieu WHERE ten = 'Hỏng giữa chừng'")), moTa(a3));
  const [s1, s2] = await Promise.all(['ss1', 'ss2'].map((ma) => goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Song song', don_vi: 'g',
    nhap: { so: 100, don_vi: 'g', ma_gui: ma } })));
  const idSS = (await mot("SELECT id FROM kho_nguyen_lieu WHERE ten = 'Song song'"))?.id;
  k('T3b hai người cùng thêm "Song song" kèm nhập → một 200 một 409 TEN_TRUNG; 1 nguyên liệu, 1 phiếu nhận', js([s1.status, s2.status].sort()) === '[200,409]'
    && Number((await mot("SELECT COUNT(*) AS n FROM kho_nguyen_lieu WHERE ten = 'Song song'"))?.n) === 1
    && Number((await mot("SELECT COUNT(DISTINCT phieu_id) AS n FROM kho_phieu_dong WHERE nguyen_lieu_id = ? AND loai = 'nhap'", [idSS ?? -1]))?.n) === 1, `${moTa(s1)} / ${moTa(s2)}`);
  const chip = {};
  for (const c of ['ml', 'cái', 'gói', 'kg']) chip[c] = await nl(Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Chip ' + c, don_vi: c })).id));
  k('T4 chip ml → lít / ml / 0,001 · cái → cái / cái / 1 · "gói" (đơn vị đã thêm) → gói / gói / 1 · kg → kg / g / 0,001',
    chip.ml?.don_vi_luu === 'lít' && chip.ml?.don_vi_hien === 'ml' && gan(chip.ml?.he_so_doi, 0.001) && chip['cái']?.don_vi_luu === 'cái' && chip['cái']?.don_vi_hien === 'cái'
    && gan(chip['cái']?.he_so_doi, 1) && chip['gói']?.don_vi_luu === 'gói' && gan(chip['gói']?.he_so_doi, 1) && chip.kg?.don_vi_luu === 'kg' && chip.kg?.don_vi_hien === 'g',
    js(Object.fromEntries(Object.entries(chip).map(([c, n]) => [c, n && [n.don_vi_luu, n.don_vi_hien, n.he_so_doi]]))));
  const nvThem = await goi('nv', 'POST', '/kho/nguyen-lieu', { ten: 'NV thêm', don_vi: 'g' });
  k('T4b nhân viên thêm nguyên liệu → 403', nvThem.status === 403, moTa(nvThem));

  // ════════ A2 / A3 — sửa tại chỗ chỉ ghi ô có gửi; đơn vị khoá khi đã có dữ liệu ════════
  muc('A2 / A3 · sửa tại chỗ');
  await ghiDb("UPDATE kho_nguyen_lieu SET gia_nhap = 5000, ton_toi_thieu = 2, han_ngay = 3, ghi_chu = 'gc cũ', kiem_hang_ngay = 1 WHERE id = ?", [phen]);
  // KHO-SUA-LOAT-1 (chủ quán duyệt 02.12): sửa cần quyền kho_sua_nguyen_lieu (quản lý: chủ quán tick) + lý do; thân = { thay_doi: { <ô>: { cu, moi } }, ly_do }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'kho_sua_nguyen_lieu', 1)");
  const suaNL = (ai, id, o) => goi(ai, 'PUT', `/kho/nguyen-lieu/${id}`, { thay_doi: Object.fromEntries(Object.entries(o).map(([k2, [cu, moi]]) => [k2, { cu, moi }])), ly_do: 'thử' });
  const sTen = await suaNL('ql', phen, { ten: ['Đường phèn', 'Đường phèn vàng'] });
  const nPhen = await nl(phen);
  k('T5 PUT chỉ gửi tên → tên đổi; giá nhập, ngưỡng, hạn, ghi chú, kiểm hằng ngày, đơn vị GIỮ NGUYÊN (không ghi đè cả dòng)', sTen.status === 200
    && nPhen?.ten === 'Đường phèn vàng' && Number(nPhen?.gia_nhap) === 5000 && Number(nPhen?.ton_toi_thieu) === 2 && Number(nPhen?.han_ngay) === 3
    && nPhen?.ghi_chu === 'gc cũ' && Number(nPhen?.kiem_hang_ngay) === 1 && nPhen?.don_vi_luu === 'kg', js(nPhen));
  const cot = (await q("PRAGMA table_info('kho_nguyen_lieu')")).map((c) => c.name);
  k('T5b cột cũ còn đủ (gia_nhap, ton_toi_thieu, han_ngay, ghi_chu, don_vi_luu, don_vi_hien, he_so_doi)',
    ['gia_nhap', 'ton_toi_thieu', 'han_ngay', 'ghi_chu', 'don_vi_luu', 'don_vi_hien', 'he_so_doi'].every((c) => cot.includes(c)), js(cot));
  const sNcc = await suaNL('ql', dao, { nha_cung_cap_id: [ncc1, ncc2] });
  const dvDung = await suaNL('ql', dao, { don_vi: ['g', 'ml'] });
  const dvMoi = await suaNL('ql', phen, { don_vi: ['g', 'ml'] });
  const nvSua = await suaNL('nv', phen, { ten: ['Đường phèn vàng', 'NV sửa'] });
  k('T6a đổi nhà cung cấp tại chỗ → 200', sNcc.status === 200 && Number((await nl(dao))?.nha_cung_cap_id) === ncc2, moTa(sNcc));
  k('T6b đổi đơn vị khi ĐÃ có lô → 409 DON_VI_DA_DUNG, đơn vị giữ kg', dvDung.status === 409 && dvDung.code === 'DON_VI_DA_DUNG' && (await nl(dao))?.don_vi_luu === 'kg', moTa(dvDung));
  k('T6c đổi đơn vị khi chưa có lô / phiếu / công thức → lít / ml / 0,001', dvMoi.status === 200 && (await nl(phen))?.don_vi_luu === 'lít'
    && (await nl(phen))?.don_vi_hien === 'ml', moTa(dvMoi));
  k('T6d nhân viên sửa → 403', nvSua.status === 403, moTa(nvSua));
  await suaNL('ql', phen, { don_vi: ['ml', 'g'] });

  // ════════ A4 / A3 — nhập theo gói, giá theo gói → máy chủ quy về đ/kg; điền sẵn ════════
  muc('A4 · nhập trong thẻ — giá theo đơn vị đang chọn');
  const qcGoi = await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: dao, don_vi: 'gói', so: 500, so_don_vi: 'g' });
  datGio('2026-12-02T09:00:00');
  const n2 = await nhan('nv', [{ nguyen_lieu_id: dao, so: 2, don_vi: 'gói', gia: 60000, don_vi_gia: 'gói', don_gia: 1, han_ngay: 7 }], { nha_cung_cap_id: ncc2 });
  const d2 = await mot("SELECT * FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [Number(n2.phieu?.id)]);
  k('T8a nhân viên nhập 2 gói × 60.000 đ/gói (gói = 500 g) → lô 1 kg, đơn giá 120.000 đ/kg (60.000 ÷ 0,5); màn gửi kèm don_gia 1 → máy chủ BỎ QUA',
    qcGoi.status === 200 && n2.status === 200 && gan(d2?.so_luong, 1) && Number(d2?.don_gia) === 120000, `${moTa(n2)} ${js(d2)}`);
  k('T8b dòng nhập lưu số + đơn vị đã gõ (2 gói) và hạn 09.12 (7 ngày từ 02.12)', gan(d2?.so_go, 2) && d2?.don_vi_go === 'gói' && String(d2?.han_dung).startsWith('2026-12-09'), js(d2));
  const tDao2 = await theCua('ql', dao);
  k('T7 điền sẵn theo lô trước: đơn vị gói · 60.000 đ/gói · 7 ngày · nhà cung cấp Cô Hoa; hom_nay = ngày máy chủ', js(tDao2.lo_truoc) === js({ don_vi: 'gói', don_gia: 60000,
    han_ngay: 7, nha_cung_cap_id: ncc2 }) && tDao2.hom_nay === '2026-12-02', js({ lo: tDao2.lo_truoc, h: tDao2.hom_nay }));
  k('T9d lịch sử lô: Lô số 2 trên cùng · "2 gói" · 120.000 đ/kg · Cô Hoa · nv_the; Lô số 1 dưới', js(soLoDs(tDao2)) === '[2,1]' && gan(tDao2.lich_su_lo?.[0]?.so_go, 2)
    && tDao2.lich_su_lo?.[0]?.don_vi_go === 'gói' && Number(tDao2.lich_su_lo?.[0]?.gia_von) === 120000 && tDao2.lich_su_lo?.[0]?.nha_cung_cap === 'Cô Hoa'
    && tDao2.lich_su_lo?.[0]?.nguoi === 'nv_the', js(tDao2.lich_su_lo));
  const tNv = await theCua('nv', dao);
  k('T7b nhân viên đọc thẻ: có lịch sử lô + điền sẵn nhưng KHÔNG có khoá giá nào (giá vốn ẩn)', tNv.status === 200 && (tNv.lich_su_lo || []).length === 2 && !coKhoaGia(tNv),
    js(tNv.lo_truoc));
  const tran = Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Trân châu', don_vi: 'g' })).id);
  await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: tran, don_vi: 'gói', so: 300, so_don_vi: 'g' });
  const n3 = await nhan('ql', [{ nguyen_lieu_id: tran, so: 1, don_vi: 'gói', gia: 50000, don_vi_gia: 'gói' }]);
  const d3 = await mot("SELECT don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [Number(n3.phieu?.id)]);
  k('T8c 50.000 đ / gói 300 g → 166.667 đ/kg (50.000 ÷ 0,3 = 166.666,67 → làm tròn đồng)', Number(d3?.don_gia) === 166667, js(d3));
  const n4 = await nhan('ql', [{ nguyen_lieu_id: tran, so: 1, don_vi: 'kg', don_gia: 90000, han_ngay: 5 }]);
  const d4 = await mot("SELECT don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [Number(n4.phieu?.id)]);
  k('T8d (K5) không gửi don_vi_gia → don_gia đ/kg như hôm nay (90.000)', n4.status === 200 && Number(d4?.don_gia) === 90000, js(d4));
  const nTran = await nl(tran);
  k('T8e (1A) giá nhập của nguyên liệu = giá lô MỚI NHẤT (90.000), hạn = 5 ngày', Number(nTran?.gia_nhap) === 90000 && Number(nTran?.han_ngay) === 5, js(nTran));
  const n5 = await nhan('ql', [{ nguyen_lieu_id: tran, so: 1, don_vi: 'kg' }]);
  k('T8f (1A) lô mới KHÔNG có giá → giá nhập giữ giá lô có giá gần nhất (90.000)', n5.status === 200 && Number((await nl(tran))?.gia_nhap) === 90000);

  // ════════ A5 — số lô theo từng nguyên liệu, ổn định khi sửa / huỷ phiếu ════════
  muc('A5 · số lô');
  const loThu = Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Lô thử', don_vi: 'g' })).id);
  const R = [];
  for (let i = 1; i <= 3; i++) { datGio(`2026-12-0${2 + i}T08:00:00`); R.push(Number((await nhan('ql', [{ nguyen_lieu_id: loThu, luong: 0.1 * i, don_gia: 1000 * i }])).phieu?.id)); }
  const t9a = await theCua('chu', loThu);
  k('T9a ba lần nhận → Lô số 3, 2, 1 (mới nhất trên); số lô RIÊNG của nguyên liệu (Đào giao có lô 1, 2 không làm số này nhảy)', js(soLoDs(t9a)) === '[3,2,1]', js(soLoDs(t9a)));
  const sua = await goi('chu', 'POST', `/kho/phieu/${R[1]}/sua`, { ly_do: 'gõ nhầm', dong: [{ nguyen_lieu_id: loThu, luong: 0.25, don_gia: 2500 }] });
  const t9b = await theCua('chu', loThu);
  const lo2 = (t9b.lich_su_lo || []).find((l) => l.so_lo === 2);
  k('T9b sửa phiếu nhận lô 2 → lô thay VẪN số 2 (0,25 kg), lô 3 vẫn 3; lô của phiếu đã huỷ không hiện', sua.status === 200 && js(soLoDs(t9b).sort()) === '[1,2,3]'
    && gan(lo2?.so_luong, 0.25), `${moTa(sua)} ${js(t9b.lich_su_lo?.map((l) => [l.so_lo, l.so_luong]))}`);
  // vòng soát 2 (lỗi 1): sửa phiếu nhận giữ NGÀY NHẬN THẬT của lô (như sửa phiếu xuất giữ giờ làm) — lô 2 nhận 04.12, sửa 05.12
  k('T9k lô thay của phiếu sửa giữ ngày nhận thật 04.12 (không phải ngày sửa 05.12)', String(lo2?.tao_luc).startsWith('2026-12-04'), js(lo2));
  const huy = await goi('chu', 'POST', `/kho/phieu/${R[0]}/huy`, { ly_do: 'nhận nhầm' });
  const t9c = await theCua('chu', loThu);
  k('T9c huỷ hẳn phiếu lô 1 → còn Lô số 3, 2 (lô 3 KHÔNG thành 2)', huy.status === 200 && js(soLoDs(t9c)) === '[3,2]', js(soLoDs(t9c)));
  datGio('2026-12-05T09:00:00');   // chỉnh tay SAU lần huỷ (đồng hồ giả đứng yên → cùng giây là "tồn vừa đổi")
  const ton = await goi('chu', 'GET', '/kho/ton');
  const ct = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: loThu, thuc: 1, moc: ton.moc, moc_luc: ton.moc_luc, ly_do: 'đếm thừa', ma_gui: 'ct1' });
  const t9e = await theCua('chu', loThu);
  k('T9e chỉnh tồn tay thừa tạo lô (kiểm kê) → Lô số 4', ct.status === 200 && soLoDs(t9e)[0] === 4, `${moTa(ct)} ${js(soLoDs(t9e))}`);
  const [c1, c2] = await Promise.all(['s1', 's2'].map((ma) => goi('ql', 'POST', '/kho/phieu-nhan', { ma_gui: 'cung' + ma, dong: [{ nguyen_lieu_id: loThu, luong: 0.1 }] })));
  const t9f = await theCua('chu', loThu);
  k('T9f hai người nhận cùng lúc → Lô số 5 và 6, không trùng', c1.status === 200 && c2.status === 200 && js(soLoDs(t9f).slice(0, 2).sort()) === '[5,6]', js(soLoDs(t9f)));
  const pR3 = await goi('ql', 'GET', `/kho/phieu/${R[2]}`);
  k('T9g phiếu nhận (xem / in) mang số lô của dòng: phiếu lô 3 → so_lo 3', pR3.dong?.[0]?.so_lo === 3, js(pR3.dong));
  const giaTruoc = Number((await nl(loThu))?.gia_nhap);
  datGio('2026-12-05T10:00:00');
  const huy3 = await goi('chu', 'POST', `/kho/phieu/${R[2]}/huy`, { ly_do: 'nhận nhầm' });
  k('T9i (1A) huỷ phiếu nhận lô MỚI NHẤT có giá (lô 3 · 3.000) → giá nhập lùi về lô còn lại mới nhất có giá (lô 2 sửa · 2.500)', giaTruoc === 3000 && huy3.status === 200
    && Number((await nl(loThu))?.gia_nhap) === 2500, `${giaTruoc} → ${(await nl(loThu))?.gia_nhap} ${moTa(huy3)}`);
  // vòng soát 1 (lỗi 3): SỬA phiếu nhận bỏ hẳn một nguyên liệu → giá nhập của nó lùi về lô nhận còn lại mới nhất (1A — như đường huỷ)
  const sx = Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Sửa X', don_vi: 'g', nhap: { so: 100, don_vi: 'g', gia: 5000, don_vi_gia: 'kg', ma_gui: 'sx1' } })).id);
  const pXY = await nhan('ql', [{ nguyen_lieu_id: sx, luong: 0.1, don_gia: 7000 }, { nguyen_lieu_id: tran, luong: 0.1, don_gia: 90000 }]);
  const giaX = Number((await nl(sx))?.gia_nhap);
  const suaXY = await goi('chu', 'POST', `/kho/phieu/${pXY.phieu?.id}/sua`, { ly_do: 'không mua X', dong: [{ nguyen_lieu_id: tran, luong: 0.1, don_gia: 90000 }] });
  k('T9j (1A) sửa phiếu nhận bỏ dòng X → giá nhập X lùi 7.000 → 5.000 (lô còn lại mới nhất)', giaX === 7000 && suaXY.status === 200 && Number((await nl(sx))?.gia_nhap) === 5000,
    `${giaX} → ${(await nl(sx))?.gia_nhap} ${moTa(suaXY)}`);
  // vòng soát 2 (lỗi 1): sửa phiếu nhận ngày D+4, màn gửi lại hạn cũ (XemPhieu) → hạn dùng của nguyên liệu, điền sẵn, ngày nhập KHÔNG đổi (vẫn 7 ngày)
  const hs = Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Hạn sửa', don_vi: 'g', nhap: { so: 100, don_vi: 'g', gia: 1000, don_vi_gia: 'kg', han_ngay: 7, ma_gui: 'hs1' } })).id);
  const pHs = await goi('ql', 'GET', `/kho/phieu/${(await mot("SELECT id FROM kho_phieu WHERE ma_gui = 'hs1'"))?.id}`);
  datGio('2026-12-09T10:00:00');
  const suaHs = await goi('chu', 'POST', `/kho/phieu/${pHs.phieu?.id}/sua`, { ly_do: 'sai số', dong: (pHs.dong || []).map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id,
    luong: 0.12, don_gia: d.don_gia, han_dung: d.han_dung })) });
  const tHs = await theCua('ql', hs);
  k('T9l sửa phiếu nhận 4 ngày sau (giữ hạn cũ) → hạn dùng nguyên liệu vẫn 7 ngày, điền sẵn 7, lô vẫn "nhập 05.12"', suaHs.status === 200 && Number((await nl(hs))?.han_ngay) === 7
    && tHs.lo_truoc?.han_ngay === 7 && String(tHs.lich_su_lo?.[0]?.tao_luc).startsWith('2026-12-05'), `${moTa(suaHs)} han_ngay ${(await nl(hs))?.han_ngay} ${js(tHs.lo_truoc)} ${tHs.lich_su_lo?.[0]?.tao_luc}`);
  // vòng soát 3 (lỗi 1): sửa lần nữa, BỎ TRỐNG hạn → hạn lô = giờ nhận THẬT (05.12 10:00) + 7 ngày = 12.12, không phải ngày sửa (09.12) + 7 = 16.12
  const pHs2 = Number((await mot('SELECT id FROM kho_phieu WHERE thay_cho_id = ? ORDER BY id DESC LIMIT 1', [pHs.phieu?.id]))?.id);
  const suaHs2 = await goi('chu', 'POST', `/kho/phieu/${pHs2}/sua`, { ly_do: 'bỏ hạn', dong: [{ nguyen_lieu_id: hs, luong: 0.11, don_gia: 1000 }] });
  const tHs2 = await theCua('ql', hs);
  k('T9m sửa phiếu nhận 4 ngày sau, bỏ trống hạn → hạn lô = ngày nhận thật + 7 (12.12), không phải ngày sửa + 7', suaHs2.status === 200
    && String(tHs2.lich_su_lo?.[0]?.han_dung).startsWith('2026-12-12'), `${moTa(suaHs2)} ${tHs2.lich_su_lo?.[0]?.han_dung}`);
  datGio('2026-12-06T08:00:00');
  const het = Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Hết lô', don_vi: 'g', nhap: { so: 100, don_vi: 'g', ma_gui: 'het' } })).id);
  datGio('2026-12-07T10:00:00');
  await goi('ql', 'POST', '/kho/phieu-phat-sinh', { ma_gui: 'ps-het', su_co: 'hong', muc: [{ nguyen_lieu_id: het, luong: 0.1 }] });
  const tHet = await theCua('ql', het);
  k('T9h lô dùng hết vẫn hiện: còn 0, "dùng hết" = 07.12', (tHet.lich_su_lo || []).length === 1 && gan(tHet.lich_su_lo[0].con, 0)
    && String(tHet.lich_su_lo[0].dung_het).startsWith('2026-12-07'), js(tHet.lich_su_lo));

  // ════════ A6 — đổi nhóm ghi Diễn biến ════════
  muc('A6 · đổi nhóm');
  // KHO-SUA-LOAT-1 A4: đổi nhóm nằm trong MỘT dòng Diễn biến "sua_nguyen_lieu" của lượt sửa (giữ nội dung A6)
  const demDB = async () => q("SELECT chi_tiet, chu_y, nguoi FROM kho_dien_bien WHERE loai IN ('doi_nhom', 'sua_nguyen_lieu') AND chi_tiet LIKE '%Đổi nhóm%' ORDER BY id");
  await suaNL('ql', dao, { nhom_id: [nhom1, nhom2] });
  const db1 = await demDB();
  k('T10a quản lý đổi nhóm Đào giao Topping thử → Rau thử: 1 dòng chú ý có "Đổi nhóm Đào giao: Topping thử → Rau thử (hao hụt cho phép 3% → 5%)"', db1.length === 1
    && Number(db1[0].chu_y) === 1 && db1[0].chi_tiet.includes('Đổi nhóm Đào giao: Topping thử → Rau thử (hao hụt cho phép 3% → 5%)'), js(db1));
  await suaNL('chu', dao, { nhom_id: [nhom2, nhom1] });
  await suaNL('chu', dao, { nhom_id: [nhom1, nhom1], ten: ['Đào giao', 'Đào giao'] });
  const db2 = await demDB();
  k('T10b chủ quán đổi lại → có dòng, KHÔNG chú ý; gửi nhóm như cũ → không thêm dòng', db2.length === 2 && Number(db2[1].chu_y) === 0, js(db2));

  // ════════ B1 / B2 — đơn vị "+ Thêm" thành lựa chọn sẵn ════════
  muc('B1 / B2 · đơn vị thêm một lần');
  const qc = (ai, ten, so = 250, id = loThu) => goi(ai, 'POST', '/kho/quy-cach', { nguyen_lieu_id: id, don_vi: ten, so, so_don_vi: 'g' });
  const h1 = await qc('ql', 'hộp');
  const h2 = await qc('ql', 'Hộp ');
  k('T11a "+ Thêm" hộp lần 1 → tạo quy cách; lần 2 cùng tên → 409 TEN_TRUNG, vẫn 1 dòng', h1.status === 200 && h2.status === 409 && h2.code === 'TEN_TRUNG'
    && Number((await mot("SELECT COUNT(*) AS n FROM kho_quy_cach WHERE nguyen_lieu_id = ? AND don_vi = 'hộp'", [loThu]))?.n) === 1, `${moTa(h1)} ${moTa(h2)}`);
  const ly = await qc('ql', 'ly');
  k('T11b tên ngoài 9 tên cũ (ly) → được', ly.status === 200, moTa(ly));
  const sai = [await qc('ql', 'abcdefghijklm'), await qc('ql', ''), await qc('ql', 'kg'), await qc('ql', 'g')];
  k('T11c tên 13 ký tự · rỗng · kg · g → 400 DON_VI_SAI', sai.every((r) => r.status === 400 && r.code === 'DON_VI_SAI'), sai.map(moTa).join(' | '));
  const nvQc = await qc('nv', 'túi');
  k('T11d nhân viên thêm đơn vị → 403', nvQc.status === 403, moTa(nvQc));
  const gy = await goi('ql', 'GET', '/kho/quy-cach/goi-y');
  k('T12a gợi ý chung = 9 tên cũ + tên đã thêm ở bất kỳ nguyên liệu nào (hộp, ly)', Array.isArray(gy.ten) && ['gói', 'chai', 'túi', 'hộp', 'lon', 'thùng', 'quả', 'bó', 'cái', 'ly']
    .every((t) => gy.ten.includes(t)), js(gy));
  const hopTran = await nhan('ql', [{ nguyen_lieu_id: tran, so: 1, don_vi: 'hộp' }]);
  k('T12b nguyên liệu khác chọn "hộp" mà chưa khai "1 hộp = ?" → 400 DON_VI_KHONG_DOI_DUOC', hopTran.status === 400 && hopTran.code === 'DON_VI_KHONG_DOI_DUOC', moTa(hopTran));
  const nlDs = await goi('ql', 'GET', '/kho/nguyen-lieu');
  k('T12c màn Nguyên liệu: tên còn thêm được của Trân châu có "hộp" và "ly" (cùng vị từ máy chủ)', ['hộp', 'ly'].every((t) => (nlDs.ten_quy_cach_them?.[tran] || []).includes(t)),
    js(nlDs.ten_quy_cach_them?.[tran]));
  k('T12d tên ĐÃ có ở nguyên liệu đó (Lô thử: hộp, ly) KHÔNG còn trong danh sách thêm được', Array.isArray(nlDs.ten_quy_cach_them?.[loThu])
    && !['hộp', 'ly'].some((t) => nlDs.ten_quy_cach_them[loThu].includes(t)) && nlDs.ten_quy_cach_them[loThu].includes('gói'), js(nlDs.ten_quy_cach_them?.[loThu]));

  // ════════ B3 / B4 — nhà cung cấp, nhóm: trùng tên không dấu → dùng cái có sẵn ════════
  muc('B3 / B4 · nhà cung cấp và nhóm');
  const c1n = await goi('ql', 'POST', '/kho/nha-cung-cap', { ten: 'Cô Lan', sdt: '0901' });
  const c2n = await goi('ql', 'POST', '/kho/nha-cung-cap', { ten: 'co  LAN' });
  k('T13a "Cô Lan" rồi "co  LAN" → cùng id, da_co, chỉ 1 dòng', c1n.status === 200 && c2n.status === 200 && Number(c2n.id) === Number(c1n.id) && c2n.da_co === true
    && Number((await mot("SELECT COUNT(*) AS n FROM kho_nha_cung_cap WHERE ten LIKE '%an'"))?.n) === 1, `${moTa(c1n)} ${js(c2n)}`);
  const g1 = await goi('ql', 'POST', '/kho/nhom', { ten: 'Rau củ' });
  const g2 = await goi('ql', 'POST', '/kho/nhom', { ten: 'rau cu' });
  k('T13b nhóm "Rau củ" rồi "rau cu" → cùng id, 1 dòng', g1.status === 200 && Number(g2.id) === Number(g1.id), `${moTa(g1)} ${js(g2)}`);
  const suaNcc = (id, o) => goi('ql', 'PUT', `/kho/nha-cung-cap/${id}`, { thay_doi: Object.fromEntries(Object.entries(o).map(([k2, [cu, moi]]) => [k2, { cu, moi }])), ly_do: 'thử' });
  const doiTrung = await suaNcc(ncc2, { ten: ['Cô Hoa', 'co lan'] });   // KHO-SUA-LOAT-1 E2: sửa nhà cung cấp có lý do (thân { cu, moi })
  k('T13d đổi tên nhà cung cấp thành tên trùng KHÔNG DẤU với dòng khác ("Cô Hoa" → "co lan") → 409 TEN_TRUNG, tên giữ', doiTrung.status === 409 && doiTrung.code === 'TEN_TRUNG'
    && (await mot('SELECT ten FROM kho_nha_cung_cap WHERE id = ?', [ncc2]))?.ten === 'Cô Hoa', moTa(doiTrung));
  const doiGiu = await suaNcc(ncc2, { ten: ['Cô Hoa', 'Cô Hoa'], sdt: [null, '0909'] });
  k('T13e (K5) sửa SĐT, giữ đúng tên của chính nó → 200', doiGiu.status === 200, moTa(doiGiu));
  // vòng soát 2 (lỗi 3): dữ liệu CŨ đã có hai dòng trùng không dấu (UNIQUE cũ chỉ so đúng chữ) → sửa SĐT dòng thứ hai, giữ tên → phải qua
  const cu2 = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten) VALUES ('co hoa')"))?.lastInsertRowid);
  const suaCu2 = await suaNcc(cu2, { ten: ['co hoa', 'co hoa'], sdt: [null, '0911'] });
  k('T13f (K5 dữ liệu cũ) hai dòng trùng không dấu có sẵn ("Cô Hoa" · "co hoa") → sửa SĐT dòng "co hoa" giữ tên → 200', suaCu2.status === 200, moTa(suaCu2));
  const g3 = await goi('ql', 'POST', '/kho/nhom', { ten: 'Rau thơm' });
  k('T13c tên khác hẳn → tạo mới', g3.status === 200 && Number(g3.id) !== Number(g1.id) && !g3.da_co, js(g3));

  // ════════ C1 — tạo nguyên liệu ngay trong công thức (đường A1) ════════
  muc('C1 · tạo nguyên liệu trong công thức');
  const phe = Number((await goi('chu', 'POST', '/kho/nguyen-lieu', { ten: 'Đường phè', don_vi: 'g' })).id);
  const mChu = await goi('chu', 'POST', '/kho/mon', { name: 'Topping đào giao', category: 'topping', price: 10000, kieu: 'pha_tai_cho',
    cong_thuc: [{ nguyen_lieu_id: phe, luong: 0.03 }] });
  k('T14a chủ quán: tạo nguyên liệu rồi lưu món kèm dòng công thức đó → có cả hai', phe > 0 && mChu.status === 200
    && !!(await mot('SELECT id FROM kho_cong_thuc WHERE san_pham_id = ? AND nguyen_lieu_id = ?', [Number(mChu.id), phe])), moTa(mChu));
  const mQl = await goi('ql', 'POST', '/kho/mon', { name: 'Món QL', category: 'topping', price: 5000, kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: phe, luong: 0.01 }] });
  k('T14b quản lý lưu món kèm dòng công thức → 403 CHI_CHU_QUAN, không món nào được tạo', mQl.status === 403 && mQl.code === 'CHI_CHU_QUAN'
    && !(await mot("SELECT id FROM pos_products WHERE name = 'Món QL'")), moTa(mQl));
  const kct = doc(path.join(KD, 'KhoiCongThuc.jsx'));
  k('T14c màn: dòng "+ Tạo nguyên liệu mới" gọi đường A1 (POST /kho/nguyen-lieu), chỉ trong khối của chủ quán, tải lại CHỈ danh sách nguyên liệu (taiNL) — không đặt lại món đang sửa',
    /Tạo nguyên liệu mới/.test(kct) && /api\.post\('\/kho\/nguyen-lieu'/.test(kct) && /taiNL\(/.test(kct) && /\{chuQuan && \(tim == null/.test(kct)
    && /taiNL=\{/.test(doc(path.join(KD, 'SanPham.jsx'))));
  // vòng soát 3 (lỗi 2): dòng "+ Tạo nguyên liệu mới" hiện khi KHÔNG có tên KHỚP ĐÚNG (không dấu) — có "Sữa đặc" vẫn tạo được "Sữa"
  let ct3 = []; let chungC = {};
  try { chungC = await import(require('url').pathToFileURL(path.join(KD, 'chung.js')).href); ct3 = [chungC.choTaoNL('Sữa', [{ ten: 'Sữa đặc' }]), chungC.choTaoNL('sua  DAC ', [{ ten: 'Sữa đặc' }]),
    chungC.choTaoNL('  ', []), chungC.choTaoNL('Đường', [{ ten: 'Đường phèn' }, { ten: 'Đá' }])]; } catch { /* chưa có */ }
  k('T14e cho tạo khi không có tên KHỚP ĐÚNG: "Sữa" (có "Sữa đặc") → được; "sua  DAC " → không (trùng không dấu); rỗng → không; KhoiCongThuc dùng hàm này',
    js(ct3) === js([true, false, false, true]) && /choTaoNL\(tim, nl\)/.test(kct), js(ct3));
  const dsTrung = await goi('chu', 'POST', '/kho/nguyen-lieu', { ten: 'đường phè', don_vi: 'g' });
  k('T14d tên đã có (khác hoa) → 409 TEN_TRUNG (màn báo, không thêm dòng)', dsTrung.status === 409 && dsTrung.code === 'TEN_TRUNG' && /đang ngừng dùng|đã có/.test(kct), moTa(dsTrung));

  // ════════ C2 — trạng thái món = đúng vị từ quầy ════════
  muc('C2 · dòng trạng thái món');
  const taoMon = async (ten, them) => Number((await ghiDb(`INSERT INTO pos_products (code, name, category, price, is_active) VALUES (?, ?, 'drink', ?, ?)`,
    [ten, ten, 'gia' in them ? them.gia : 20000, them.tat ? 0 : 1]))?.lastInsertRowid);
  const mA = await taoMon('Món A', {});
  await goi('chu', 'PUT', `/kho/san-pham/${mA}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: dao, luong: 0.01 }] });
  const tt = (id, ai = 'ql') => goi(ai, 'GET', `/kho/mon/${id}/trang-thai`);
  const sellable = async (id) => {
    imLang();
    try { const r = await fetch(goc + '/products', { headers: { Authorization: 'Bearer ' + the.chu } }); const ds = await r.json(); return (Array.isArray(ds) ? ds : ds.products || []).find((p) => p.id === id); } finally { noiLai(); }
  };
  const ttA = await tt(mA);
  k('T15a món có giá + 1 dòng công thức → ban_duoc = true = sellable của quầy', ttA.status === 200 && ttA.ban_duoc === true && (await sellable(mA))?.sellable === true, js(ttA));
  await goi('chu', 'PUT', `/kho/san-pham/${mA}`, { kieu: 'pha_tai_cho', cong_thuc: [] });
  const ttA2 = await tt(mA);
  k('T15b xoá dòng công thức → ban_duoc false, lý do CONG_THUC_RONG; quầy sellable false', ttA2.ban_duoc === false && (ttA2.ly_do || []).some((l) => l.ma === 'CONG_THUC_RONG')
    && (await sellable(mA))?.sellable === false, js(ttA2));
  const mB = await taoMon('Món B', { gia: null });
  await goi('chu', 'PUT', `/kho/san-pham/${mB}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: dao, luong: 0.01 }] });
  const mC = await taoMon('Món C', {});
  const mD = await taoMon('Món D', { tat: true });
  await goi('chu', 'PUT', `/kho/san-pham/${mD}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: dao, luong: 0.01 }] });
  const [ttB, ttC, ttD] = [await tt(mB), await tt(mC), await tt(mD)];
  k('T15c chưa giá → CHUA_GIA · chưa chọn cách làm → CHUA_CACH_LAM · tắt bán → TAT_BAN (đều ban_duoc false)', ttB.ban_duoc === false && ttB.ly_do?.[0]?.ma === 'CHUA_GIA'
    && ttC.ban_duoc === false && (ttC.ly_do || []).some((l) => l.ma === 'CHUA_CACH_LAM') && ttD.ban_duoc === false && ttD.ly_do?.[0]?.ma === 'TAT_BAN', js([ttB, ttC, ttD]));
  const mE = await taoMon('Món E', {});
  await goi('chu', 'PUT', `/kho/san-pham/${mE}`, { kieu: 'lam_san', han_ngay: 2, cong_thuc: [{ nguyen_lieu_id: dao, luong: 0.01 }] });
  const ttE = await tt(mE);
  const qE = await sellable(mE);
  k('T15d làm sẵn hết thành phẩm → dòng VÀNG riêng (het_hang, HET_THANH_PHAM); đỏ / xanh vẫn đúng sellable của quầy (5A)', ttE.het_hang === true && ttE.ma_het === 'HET_THANH_PHAM'
    && ttE.ban_duoc === (qE?.sellable === true) && qE?.stock_quantity === 0, js({ ttE, qE: qE && [qE.sellable, qE.stock_quantity] }));
  const ttNv = await tt(mA, 'nv');
  k('T15e nhân viên xem trạng thái món → 403', ttNv.status === 403, moTa(ttNv));
  const spx = doc(path.join(KD, 'SanPham.jsx'));
  k('T15f màn món: dòng xanh "Đang bán ở quầy" / đỏ "Chưa bán được", vàng hết hàng, bấm lý do → cuộn tới ô (ánh xạ mã → id ô)', /Đang bán ở quầy/.test(spx) && /Chưa bán được/.test(spx)
    && /scrollIntoView/.test(spx) && /CHUA_GIA:\s*'/.test(spx) && /CONG_THUC_RONG:\s*'/.test(spx) && /het_hang/.test(spx) && /\/trang-thai/.test(spx));

  // ════════ C3 / C4 — mặc định Pha khi có đơn, gập chi tiết, ảnh khi thêm món ════════
  muc('C3 / C4 · màn món');
  let chung = {};
  try { chung = await import(require('url').pathToFileURL(path.join(KD, 'chung.js')).href); } catch { /* chưa có */ }
  const dlGia = { nhom_mon: [{ ma: 'tea', ten: 'Trà', co_dinh: 0 }, { ma: 'topping', ten: 'Topping', co_dinh: 1 }], san_pham: [] };
  let o0 = {}; try { o0 = chung.oCua(null, dlGia); } catch { /* sập */ }
  k('T16a món mới mặc định Pha khi có đơn (oCua chạy thật)', o0.kieu === 'pha_tai_cho', js(o0.kieu));
  // vòng soát 1 (lỗi 1): chú thích dán giữa dòng nuốt han_ngay / me_ra của oCua → sửa công thức món làm sẵn xoá hạn + mẻ. Khoá ĐỦ danh sách trường (so BẰNG)
  let oLs = {}; try { oLs = chung.oCua({ id: 5, name: 'Chè', category: 'tea', kieu: 'lam_san', han_ngay: 3, me_ra: 10, me_ghi: '+ 5 L nước', cong_thuc: [] }, dlGia); } catch { /* sập */ }
  const KHOA_O = ['name', 'category', 'price', 'unit', 'is_active', 'kieu', 'han_ngay', 'me_ra', 'me_ghi', 'cho_ban_thieu', 'dong', 'co_tp', 'topping', 'ghi_chu_nhanh',
    'ban_rieng', 'gia_ban_rieng', 'mon_duoc_them', 'cach_pha', 'co_nhieu', 'co', 'he_so_diem', 'khong_vao_ct'];   // CT-1b (LUAT 6.7): khong_vao_ct (công tắc "không vào chương trình")   // DIEM-HESO-2 (LUAT 6.7): he_so_diem   // CO-LY-1 (LUAT 6.7): co_nhieu, co (khối Cỡ ly)   // HUONG-DAN-PHA-1 thêm ô cach_pha (luật 6.7: sửa đúng danh sách, vẫn so BẰNG)
  k('T16d oCua món làm sẵn giữ hạn 3 · mẻ 10 · ghi chú mẻ; danh sách ô ĐÚNG 22 trường (không thiếu, không thừa)', oLs.han_ngay === '3' && oLs.me_ra === '10'
    && oLs.me_ghi === '+ 5 L nước' && js(Object.keys(oLs).sort()) === js([...KHOA_O].sort()), js(oLs));
  let kieuTp = null, kieuGiu = null, kieuTra = null;
  try { kieuTp = chung.kieuSauDoiNhom(dlGia, 'topping', 'chua_dinh_luong'); kieuGiu = chung.kieuSauDoiNhom(dlGia, 'topping', 'lam_san'); kieuTra = chung.kieuSauDoiNhom(dlGia, 'tea', 'chua_dinh_luong'); } catch { /* chưa có */ }
  k('T16b món chưa định lượng chuyển vào nhóm Topping → Pha khi có đơn; món đã có cách làm giữ; nhóm thường không đổi', kieuTp === 'pha_tai_cho' && kieuGiu === 'lam_san'
    && kieuTra === 'chua_dinh_luong', js([kieuTp, kieuGiu, kieuTra]));
  k('T16c khối ít dùng gập dưới "Thêm chi tiết ▸" (không đổi thân gửi đi)', /Thêm chi tiết/.test(spx) && /than\(\)/.test(spx));
  const apiGia = (loiAnh) => {
    const goiDs = [];
    return { goiDs, post: async (u, b) => { goiDs.push(['POST', u, b]); return { id: 77 }; },
      request: async (u, o) => { goiDs.push([o.method, u]); if (loiAnh) throw new Error('ảnh hỏng'); return { anh: '/x', co: 10 }; } };
  };
  let kq1 = {}, kq2 = {}; const ap1 = apiGia(false), ap2 = apiGia(true);
  try { kq1 = await chung.luuMonKemAnh(ap1, { name: 'M' }, { type: 'image/webp' }); kq2 = await chung.luuMonKemAnh(ap2, { name: 'M' }, { type: 'image/webp' }); } catch { /* chưa có */ }
  k('T17a thêm món kèm ảnh: POST /kho/mon MỘT lần rồi PUT /products/77/anh', js(ap1.goiDs.map((x) => x.slice(0, 2))) === js([['POST', '/kho/mon'], ['PUT', '/products/77/anh']])
    && kq1.id === 77 && !kq1.loiAnh, js(ap1.goiDs));
  k('T17b ảnh lỗi → món VẪN tạo (id 77), có loiAnh, KHÔNG gửi POST lần hai', ap2.goiDs.filter((x) => x[0] === 'POST').length === 1 && kq2.id === 77 && !!kq2.loiAnh, js(ap2.goiDs));
  const mAnh = await goi('chu', 'POST', '/kho/mon', { name: 'Món ảnh hỏng', category: 'tea', price: 30000 });
  const anhHong = await goi('chu', 'PUT', `/products/${mAnh.id}/anh`, Buffer.from('khong phai anh 1234567890'), 'image/jpeg');
  k('T17c máy chủ: món tạo xong, ảnh hỏng → 400; còn đúng 1 món, không ảnh', anhHong.status === 400 && Number((await mot("SELECT COUNT(*) AS n FROM pos_products WHERE name = 'Món ảnh hỏng'"))?.n) === 1
    && !(await mot('SELECT product_id FROM pos_anh_mon WHERE product_id = ?', [Number(mAnh.id)])), moTa(anhHong));
  k('T17d màn: ô ảnh hiện cả khi thêm món (không còn điều kiện `sp &&`), Lưu gọi luuMonKemAnh, ảnh lỗi báo "chưa lưu được ảnh"', !/\{sp && <AnhMonSua/.test(spx)
    && /luuMonKemAnh\(/.test(spx) && /chưa lưu được ảnh/.test(spx));

  // ════════ D1 / D2 — Tồn kho: lô, hạn, nút, sắp xếp ════════
  muc('D1 / D2 · danh sách');
  datGio('2026-12-08T07:00:00');
  const tonQ = await goi('ql', 'GET', '/kho/ton');
  const tDao = (tonQ.nguyen_lieu || []).find((n) => n.id === dao);
  k('T18a /ton: Đào giao kèm 2 lô (số lô, ngày nhập, hạn, cờ hạn): lô 1 hạn 08.12 → sap_het', (tDao?.lo || []).length === 2
    && js(tDao.lo.map((l) => l.so_lo).sort()) === '[1,2]' && tDao.lo.some((l) => l.so_lo === 1 && l.han === 'sap_het' && String(l.tao_luc).startsWith('2026-12-01')), js(tDao?.lo));
  const tonNv = await goi('nv', 'GET', '/kho/ton');
  k('T18b nhân viên /ton: có lô nhưng KHÔNG khoá giá', (tonNv.nguyen_lieu || []).find((n) => n.id === dao)?.lo?.length === 2 && !coKhoaGia(tonNv.nguyen_lieu));
  const tk = doc(path.join(KD, 'NguyenLieu.jsx'));
  k('T18c (KHO-GON-3: một dòng mỗi thứ, Nhập / Xuất ở thẻ) danh sách: nhóm · hạn gần nhất + cờ sắp / quá hạn máy chủ gắn, số đang có, ảnh nhỏ, chạm mở thẻ', /hạn \$\{ddmm\(han\.han_dung\)\}/.test(tk) && /CHU_HAN\[xau\]/.test(tk)
    && /moThe\(n\.id, n\.ten\)/.test(tk) && /<AnhNho\b/.test(tk) && /\+ Nhập<\/button>/.test(doc(path.join(KD, 'TheNguyenLieu.jsx'))) && /− Xuất \/ hao hụt<\/button>/.test(doc(path.join(KD, 'TheNguyenLieu.jsx'))));
  const dsSx = [{ id: 1, ten: 'B', ton: 5, nhom_ten: 'Y', lo: [{ han_dung: '2026-12-20T00:00:00', tao_luc: '2026-12-01T00:00:00' }] },
    { id: 2, ten: 'A', ton: 1, nhom_ten: 'Z', lo: [] }, { id: 3, ten: 'C', ton: 3, nhom_ten: 'X', lo: [{ han_dung: null, tao_luc: '2026-11-01T00:00:00' },
      { han_dung: '2026-12-10T00:00:00', tao_luc: '2026-12-05T00:00:00' }] }];   // lô ĐẦU không hạn — hạn gần nhất nằm ở lô sau
  const xep = (kh) => { try { return [...dsSx].sort(chung.SAP_XEP_NL[kh]).map((x) => x.id); } catch { return null; } };
  k('T19a SAP_XEP_NL: tên [2,1,3] · tồn ít [2,3,1] · hạn gần (không lô cuối) [3,1,2] · nhập gần nhất [3,1,2] · nhóm [3,1,2]', js(xep('ten')) === '[2,1,3]'
    && js(xep('ton')) === '[2,3,1]' && js(xep('han')) === '[3,1,2]' && js(xep('nhap')) === '[3,1,2]' && js(xep('nhom')) === '[3,1,2]',
  js(['ten', 'ton', 'han', 'nhap', 'nhom'].map(xep)));
  let nho = 'loi';
  const lsGoc = global.localStorage;
  global.localStorage = { getItem: () => { throw new Error('chặn'); }, setItem: () => { throw new Error('chặn'); } };
  try { nho = chung.docSapXep('kho_sx_ton', 'ten'); chung.ghiSapXep('kho_sx_ton', 'han'); } catch { nho = 'vỡ'; }
  global.localStorage = { getItem: (kh) => (kh === 'kho_sx_nl' ? 'han' : 'khong_co'), setItem: () => {} };
  let nho2 = null, nho3 = null;
  try { nho2 = chung.docSapXep('kho_sx_nl', 'ten'); nho3 = chung.docSapXep('kho_sx_khac', 'ten'); } catch { /* vỡ */ }
  global.localStorage = lsGoc;
  k('T19b nhớ sắp xếp theo máy: localStorage chặn → mặc định, không vỡ; có giá trị hợp lệ → dùng; giá trị lạ → mặc định', nho === 'ten' && nho2 === 'han' && nho3 === 'ten',
    js([nho, nho2, nho3]));
  const DSG = [{ don_vi: 'g', so_luu: 0.001 }, { don_vi: 'kg', so_luu: 1 }, { don_vi: 'gói', so_luu: 0.5, goi: true }];
  let gd = []; try { gd = [chung.giaKhiDoiDonVi('60000', DSG, 'gói', 'kg'), chung.giaKhiDoiDonVi('60000', DSG, 'gói', 'g'), chung.giaKhiDoiDonVi('', DSG, 'gói', 'kg'),
    chung.giaKhiDoiDonVi('120000', DSG, 'kg', 'gói')]; } catch { /* chưa có */ }
  // vòng soát 1 (lỗi 4): giá điền sẵn theo gói, đổi chip sang kg → giá phải đổi theo (60.000 đ/gói = 120.000 đ/kg), không giữ nguyên số
  k('T21 đổi đơn vị ở khối nhập → giá đổi theo: 60.000 đ/gói → 120.000 đ/kg · 120 đ/g; ô trống giữ trống; 120.000 đ/kg → 60.000 đ/gói; KhoiNhapLo gọi ĐÚNG thứ tự (giá, ds, cũ, mới)',
    js(gd) === js(['120000', '120', '', '60000']) && /gia: giaKhiDoiDonVi\(f\.gia, ds, f\.dv, v\)/.test(doc(path.join(KD, 'KhoiNhapLo.jsx'))), js(gd));
  // vòng soát 2 (lỗi 2): đổi CHIP đơn vị định lượng khi thêm nguyên liệu (g → ml / cái) — giá đang gõ không còn nghĩa → ô giá phải TRỐNG
  let nc = {}; try { nc = chung.nhapKhiDoiChip({ so: '1', dv: 'kg', gia: '120000', han: '7', ncc: 3 }, 'ml'); } catch { /* chưa có */ }
  k('T21b "Thêm nguyên liệu" đổi chip g → ml: đơn vị khối "Đang có sẵn" thành ml, ô giá TRỐNG, số / hạn / nhà cung cấp giữ; TheMoi dùng hàm này',
    js(nc) === js({ so: '1', dv: 'ml', gia: '', han: '7', ncc: 3 }) && /nhapKhiDoiChip\(n, /.test(doc(path.join(KD, 'TheNguyenLieu.jsx'))), js(nc));
  // vòng soát 3 (lỗi 3, 4): bấm lại chip ĐANG chọn không xoá giá; ChonDonVi không sửa thẳng mảng của màn cha — báo onThem, màn cha tự thêm
  const tnlNay = doc(path.join(KD, 'TheNguyenLieu.jsx'));
  k('T21d "Thêm nguyên liệu": bấm lại chip đang chọn → bỏ qua (không xoá giá, không đổi đơn vị khối nhập)', /const doiChip = \(c\) => \{\s*if \(c === f\.chip\) return;/.test(tnlNay));
  const cdv3 = doc(path.join(KD, 'ChonDonVi.jsx'));
  k('T22 ChonDonVi không sửa mảng ds nhận qua props (không ds.push), báo onThem; Nhận hàng · Phát sinh · Chỉnh tồn · thẻ (nhập + xuất) đều nhận onThem',
    !/ds\.push\(/.test(cdv3) && /onThem\(/.test(cdv3) && ['NhanHang.jsx', 'PhatSinh.jsx', 'ChinhTonTay.jsx', 'KhoiNhapLo.jsx'].every((f) => /onThem=\{/.test(doc(path.join(KD, f))))
    && /onThemDv=\{/.test(tnlNay) && /<ChonDonVi [^\n]*onThem=\{/.test(tnlNay));
  k('T21c tạo nguyên liệu trong công thức thêm dòng bằng hàm cập nhật (không ghi đè ô vừa sửa trong lúc chờ máy chủ)',
    /doi\(\(x\) => \(\{ dong: \[\.\.\.x\.dong,/.test(kct) && /typeof gt === 'function' \? gt\(x\) : gt/.test(spx));
  k('T19c danh sách Nguyên liệu (một chỗ — KHO-GON-3) dùng SAP_XEP_NL + nhớ sắp xếp theo máy; Thành phẩm dùng cùng hàm xếp tên', /SAP_XEP_NL\[sapXep\]/.test(tk) && /docSapXep\(/.test(tk) && /ghiSapXep\(/.test(tk) && /SAP_XEP_NL\.ten/.test(doc(path.join(KD, 'ThanhPham.jsx'))));

  // ════════ E1 — ảnh nguyên liệu ════════
  muc('E1 · ảnh nguyên liệu');
  const duongAnh = `/kho/nguyen-lieu/${dao}/anh`;
  const p1 = await goi('ql', 'PUT', duongAnh, PNG, 'image/png');
  const g1a = await goi('nv', 'GET', duongAnh);
  k('T20a quản lý gửi ảnh PNG thật → 200; nhân viên XEM được đúng byte', p1.status === 200 && g1a.status === 200 && g1a.du_lieu === PNG.toString('base64') && g1a.kieu === 'image/png',
    `${moTa(p1)} ${moTa(g1a)}`);
  const pTxt = await goi('ql', 'PUT', duongAnh, Buffer.from('day la chu, khong phai anh .jpg'), 'image/jpeg');
  const anhMon = nap('utils/anhMon.js');
  const tran23 = Number(anhMon.GIOI_HAN_ANH_NGUYEN_LIEU);
  const pTo = await goi('ql', 'PUT', duongAnh, Buffer.concat([PNG, Buffer.alloc((tran23 || 30000) + 10)]), 'image/png');
  k('T20b tệp chữ đổi đuôi → 400 ANH_KHONG_HOP_LE; quá trần → 413 ANH_QUA_LON', pTxt.status === 400 && pTxt.code === 'ANH_KHONG_HOP_LE' && pTo.status === 413 && pTo.code === 'ANH_QUA_LON',
    `${moTa(pTxt)} ${moTa(pTo)}`);
  const pNv = await goi('nv', 'PUT', duongAnh, PNG2, 'image/png');
  const pNvTo = await goi('nv', 'PUT', duongAnh, Buffer.concat([PNG, Buffer.alloc((tran23 || 30000) + 10)]), 'image/png');
  k('T20c2 nhân viên gửi ảnh QUÁ CỠ → vẫn 403 (quyền kiểm TRƯỚC khi đọc byte, không 413)', pNvTo.status === 403, moTa(pNvTo));
  const pKhong = await goi('ql', 'PUT', '/kho/nguyen-lieu/999999/anh', PNG, 'image/png');
  k('T20c nhân viên gửi ảnh → 403 (ảnh cũ giữ); nguyên liệu không có → 404', pNv.status === 403 && pKhong.status === 404
    && (await goi('ql', 'GET', duongAnh)).du_lieu === PNG.toString('base64'), `${moTa(pNv)} ${moTa(pKhong)}`);
  await goi('ql', 'PUT', duongAnh, PNG2, 'image/png');
  k('T20d thay ảnh → vẫn MỘT dòng, byte mới', Number((await mot('SELECT COUNT(*) AS n FROM kho_anh_nguyen_lieu WHERE nguyen_lieu_id = ?', [dao]))?.n) === 1
    && (await goi('nv', 'GET', duongAnh)).du_lieu === PNG2.toString('base64'));
  const tAnh = await theCua('nv', dao);
  k('T20e thẻ + /ton báo có ảnh (phiên bản) để màn tải ảnh', !!tAnh.nguyen_lieu?.anh && !!(await goi('nv', 'GET', '/kho/ton')).nguyen_lieu?.find((n) => n.id === dao)?.anh);
  const xNv = await goi('nv', 'DELETE', duongAnh);
  const xQl = await goi('ql', 'DELETE', duongAnh);
  k('T20f nhân viên xoá ảnh → 403; quản lý xoá → GET 404', xNv.status === 403 && xQl.status === 200 && (await goi('nv', 'GET', duongAnh)).status === 404, `${moTa(xNv)} ${moTa(xQl)}`);
  const xoaNl = Number((await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Xoá kèm ảnh', don_vi: 'g' })).id);
  await goi('ql', 'PUT', `/kho/nguyen-lieu/${xoaNl}/anh`, PNG, 'image/png');
  const xx = await goi('ql', 'DELETE', `/kho/nguyen-lieu/${xoaNl}`, { ly_do: 'thử' });
  k('T20g xoá hẳn nguyên liệu chưa dùng → ảnh của nó cũng đi (cùng giao dịch)', xx.status === 200 && !(await mot('SELECT 1 AS c FROM kho_anh_nguyen_lieu WHERE nguyen_lieu_id = ?', [xoaNl])));
  const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
  const khongXuat = (bk.match(/BANG_KHONG_XUAT_EXCEL\s*=\s*\[([^\]]*)\]/) || [, ''])[1];
  k('T20h (2A) bảng ảnh NẰM trong sao lưu (BACKUP_TABLES, không ở danh sách không xuất Excel); trần 23 KB → base64 + tiền tố vừa ô Excel 32.767 ký tự',
    /\{ name: 'kho_anh_nguyen_lieu'/.test(bk) && !/kho_anh_nguyen_lieu/.test(khongXuat) && tran23 === 23 * 1024 && Math.ceil(tran23 / 3) * 4 + 40 <= 32767, String(tran23));
  const anhJs = doc(path.join(KD, 'anh.js'));
  k('T20i màn thu nhỏ ảnh nguyên liệu bằng thuNhoAnh sẵn có, cạnh 320 px (hằng số có tên)', /ANH_NGUYEN_LIEU\s*=\s*\{\s*canh:\s*CANH_NGUYEN_LIEU/.test(anhJs) && /CANH_NGUYEN_LIEU = 320/.test(anhJs));

  // ════════ F2 — luồng hợp lệ phải KHÔNG bị chặn (K5) ════════
  muc('F2 · luồng cũ (K5)');
  const cu = await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Thân cũ', nhom_id: nhom1, don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, gia_nhap: 50000, han_ngay: 10, ton_toi_thieu: 1 });
  const nCu = await nl(Number(cu.id));
  k('K5a POST thân cũ (máy chưa tải lại) → như hôm nay: đủ cột kể cả giá, hạn, ngưỡng', cu.status === 200 && Number(nCu?.gia_nhap) === 50000 && Number(nCu?.ton_toi_thieu) === 1
    && nCu?.don_vi_hien === 'g', moTa(cu));
  const putCu = await goi('ql', 'PUT', `/kho/nguyen-lieu/${Number(cu.id)}`, { ...nCu, ten: 'Thân cũ 2', gia_nhap: 51000 });
  // KHO-SUA-LOAT-1 (chủ quán duyệt 02.12): sửa phải có lý do + "cũ → mới" — thân cũ (máy chưa tải lại) trả 400 rõ lời, KHÔNG ghi đè gì
  k('K5b PUT thân cũ (không lý do, không "cũ → mới") → 400, giá giữ 50.000', putCu.status === 400 && Number((await nl(Number(cu.id)))?.gia_nhap) === 50000, moTa(putCu));
  const nhieu = await nhan('nv', [{ nguyen_lieu_id: tran, luong: 0.2, don_gia: 80000 }, { nguyen_lieu_id: loThu, luong: 0.1, don_gia: 2000 }]);
  k('K5c Nhận hàng nhiều dòng như cũ (đ/kg, không don_vi_gia) → 200', nhieu.status === 200, moTa(nhieu));
  const ng = await suaNL('ql', tran, { ton_toi_thieu: [(await nl(tran))?.ton_toi_thieu ?? null, 3] });   // KHO-SUA-LOAT-1 A5: ngưỡng chỉ ở bảng sửa loạt
  await suaNL('ql', tran, { ten: [(await nl(tran))?.ten, 'Trân châu đen'] });
  k('K5d ngưỡng đặt ở bảng sửa loạt không bị sửa tên ở thẻ xoá', ng.status === 200 && Number((await nl(tran))?.ton_toi_thieu) === 3 && (await nl(tran))?.ten === 'Trân châu đen', moTa(ng));

  // ════════ Màn còn lại (dò) + bộ kiểm chạy bài này ════════
  muc('Màn · dò');
  const tnl = doc(path.join(KD, 'TheNguyenLieu.jsx')) + doc(path.join(KD, 'KhoiNhapLo.jsx'));
  k('A3 thẻ: "+ Nhập" mở NGAY trong thẻ (KhoiNhapLo), "Lưu lô mới", xem trước "→ máy ghi", Lịch sử lô "Lô số"', /KhoiNhapLo/.test(tnl) && /Lưu lô mới/.test(tnl)
    && /→ máy ghi/.test(tnl) && /Lô số/.test(tnl) && /lich_su_lo/.test(tnl) && /don_vi_gia/.test(tnl));
  const nlj = doc(path.join(KD, 'NguyenLieu.jsx'));
  k('A2 form 10 ô bỏ khỏi NguyenLieu.jsx (không còn ô "Đơn vị lưu", "Tồn tối thiểu", "Ghi chú"); "+ Thêm" mở thẻ chế độ mới', !/'Đơn vị lưu'/.test(nlj)
    && !/Tồn tối thiểu/.test(nlj) && !/'Ghi chú'/.test(nlj) && /moThe\('moi'/.test(nlj));
  const ccdv = doc(path.join(KD, 'ChonDonVi.jsx'));
  k('B1 ChonDonVi: chip + "+ Thêm" (hỏi "1 <tên> = ?") chỉ khi themDuoc; Nhận hàng · Phát sinh · Chỉnh tồn truyền themDuoc theo vai trò', /\+ Thêm/.test(ccdv) && /themDuoc/.test(ccdv)
    && /\/kho\/quy-cach/.test(ccdv) && ['NhanHang.jsx', 'PhatSinh.jsx', 'ChinhTonTay.jsx'].every((f) => /themDuoc=/.test(doc(path.join(KD, f)))));
  k('A5 phiếu in "Lô số"', /Lô số/.test(doc(path.join(KD, 'XemPhieu.jsx'))));
  k('D4 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_KHOTHE1\.js'\)/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));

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
