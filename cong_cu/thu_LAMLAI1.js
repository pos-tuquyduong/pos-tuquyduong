#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LAM-LAI-1 — làm lại ly hỏng: trừ kho như bán (phiếu PS 'lam_lai'), in phiếu pha chế + tem "LÀM LẠI", không đổi tiền / điểm / doanh thu,
 *  hạn mức dùng nội bộ CHUNG, vượt → gửi người duyệt được CHỌN, trần số ly, chống bấm hai lần, Đối soát khối Hao hụt.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_LAMLAI1.js   (--may-chu <thư mục server> cho bản sao đột biến / bản gốc)
 *  Khuôn thu_COLY1.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò. Đồng hồ: TZ=UTC, datGio = giờ VN.
 *  Số tay (giá nhập): trà 50đ/g · sữa 30đ/ml · nếp 20đ/g · cam 100đ/g. Trà sữa M = 10 g trà + 100 ml sữa = 3.500đ; L ×1,4 = 4.900đ (14 g · 140 ml);
 *  topping nếp 1 phần = 30 g = 600đ; Nước cam = 20 g cam = 2.000đ.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/LAM-LAI-1/dot_bien.py) / server của commit gốc
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const KHACH_SRC = path.join(path.dirname(MAY_CHU), 'client', 'src');   // bản sao mang client/src cạnh server
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_lamlai1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_ll1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_ll1_kh_' + ngauNhien();

const DateGoc = Date;
let gioGia = null;
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length) super(...a); else super(gioGia ?? DateGoc.now()); }
  static now() { return gioGia ?? DateGoc.now(); }
};
const datGio = (vn) => { gioGia = vn ? DateGoc.parse(vn + '+07:00') : null; };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const gan = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-6;
const HOM_NAY = '2026-12-17';

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => null, FILE_THU: FILE_KHO } };
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  datGio(`${HOM_NAY}T07:00:00`);
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['products', 'orders', 'settings', 'reports']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const HDI = require(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'));
  const khoaTram = require(path.join(MAY_CHU, 'utils', 'khoaTramIn.js'));
  const banHang = require(path.join(MAY_CHU, 'kho', 'banHang.js'));
  const haoHut = require(path.join(MAY_CHU, 'kho', 'haoHut.js'));
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const MK = { ql: 'mk-ql-' + ngauNhien().slice(0, 6), ql2: 'mk-ql2-' + ngauNhien().slice(0, 6) };
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  const ten = { chu: chu.username };
  for (const [ai, vaiTro] of [['ql', 'manager'], ['ql2', 'manager'], ['nv', 'staff'], ['nv2', 'staff'], ['nv3', 'staff'], ['nv4', 'staff']]) {
    ten[ai] = `${ai}_ll1`;
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)",
      [ten[ai], bcrypt.hashSync(MK[ai] || 'x', 4), `Tên ${ai}`, vaiTro])).lastInsertRowid);
  }
  // QUYEN-THEM-1 luật 8 (chủ quán duyệt 23.12): quản lý duyệt bằng PIN DUYỆT 6 số của mình (trường pin_duyet), mật khẩu đăng nhập không còn nhận
  const PD = { ql: '135791', ql2: '246802' };
  for (const ai of Object.keys(PD)) {
    try { await ghiDb('UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ?', [bcrypt.hashSync(PD[ai], 4), nguoi[ai]]); } catch { /* kho chưa có cột (bản trước QUYEN-THEM-1) */ }
  }
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'view_reports', 0)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten_, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten_}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const datCaiDat = (key, value) => ghiDb(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['gio_hd_lich', ''], ['gio_hd_ngung_truoc_phut', '0']]) await datCaiDat(a, b);
  const hanMuc = (n) => datCaiDat('kho_han_muc_noi_bo', n);
  await hanMuc(1000000);

  console.log('\nTHỬ LAM-LAI-1 — làm lại ly: kho như bán · in LÀM LẠI · tiền không đổi · hạn mức chung · người duyệt được chọn · Đối soát Hao hụt');

  // ── Dữ liệu nền ──
  const nhom = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm LL1', 1)")).lastInsertRowid);
  const themNL = async (ten_, dv, gia) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES (?, ?, ?, ?, ?, 1, ?, '2026-11-01T00:00:00')`, [ten_, ten_.toLowerCase(), nhom, dv, dv, gia])).lastInsertRowid);
  const NL = { tra: await themNL('Trà LL1', 'g', 50), sua: await themNL('Sữa LL1', 'ml', 30), nep: await themNL('Nếp LL1', 'g', 20), cam: await themNL('Cam LL1', 'g', 100),
    hiem: await themNL('Hiếm LL1', 'g', 10), khongGia: await themNL('Không giá LL1', 'g', null) };
  let soPhieu = 0;
  const napNL = async (nl, sl) => {
    const id = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc) VALUES ('PN', ?, 'da_duyet', 'nen', ?, 'nen', ?)`,
      [`LL1-${++soPhieu}`, getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, ?, NULL, ?, ?)', [nl, sl, id, getNow()])).lastInsertRowid);
    await ghiDb("INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, 'nhap')", [id, nl, lo, sl]);
  };
  for (const nl of [NL.tra, NL.sua, NL.nep, NL.cam, NL.khongGia]) await napNL(nl, 100000);
  await napNL(NL.hiem, 5);   // đúng 1 ly "Trà hiếm" (5 g / ly)
  const tonNL = (nl) => so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [nl]);
  const taoMon = async (ten_, gia, category = 'tea') => {
    const r = await goi('chu', 'POST', '/pos/products', { name: ten_, price: gia, category, unit: 'ly' });
    const p = r.j.product;
    return { id: p.id, code: p.code, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, ten: ten_ };
  };
  const luuKho = (sp, than) => goi('chu', 'PUT', `/pos/kho/san-pham/${sp.id}`, than);
  const TRA = await taoMon('Trà Sữa LL1', 35000);
  const NEP = await taoMon('Nếp LL1', 10000, 'topping');
  const CAM = await taoMon('Nước Cam LL1', 25000, 'juice');
  const HIEM = await taoMon('Trà Hiếm LL1', 30000);
  const THIEU = await taoMon('Trà Bán Thiếu LL1', 30000);
  const KG = await taoMon('Trà Không Giá LL1', 30000);
  await luuKho(TRA, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: NL.tra, luong: 10 }, { nguyen_lieu_id: NL.sua, luong: 100 }] });
  await luuKho(NEP, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: NL.nep, luong: 30 }] });
  await luuKho(CAM, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: NL.cam, luong: 20 }] });
  await luuKho(HIEM, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: NL.hiem, luong: 5 }] });
  await luuKho(THIEU, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: NL.hiem, luong: 5 }] });
  await luuKho(KG, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: NL.khongGia, luong: 5 }] });
  // món LÀM SẴN (thành phẩm theo lô): đúng 1 cái, lô có giá vốn 5.000 — bán 1 là hết lô (C3c)
  const BANH = await taoMon('Bánh LL1', 20000);
  await luuKho(BANH, { kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: NL.nep, luong: 10 }] });
  {
    const ph = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc) VALUES ('PX', ?, 'da_duyet', 'nen', ?, 'nen', ?)`,
      [`LL1-${++soPhieu}`, getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (san_pham_id, so_luong, han_dung, gia_von, phieu_id, tao_luc) VALUES (?, 1, NULL, 5000, ?, ?)', [BANH.id, ph, getNow()])).lastInsertRowid);
    await ghiDb("INSERT INTO kho_phieu_dong (phieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, 1, 'thanh_pham')", [ph, BANH.id, lo]);
  }
  await goi('chu', 'PUT', `/pos/kho/mon/${TRA.id}`, { co: [{ ma: 'lon', gia: 45000, he_so: 1.4 }] });
  await goi('chu', 'PUT', `/pos/products/${TRA.id}`, { topping_cho_mon: [NEP.id] });

  const mon = (sp, sl = 1, co, topping) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl,
    ...(co !== undefined ? { co } : {}),
    ...(topping ? { topping: topping.map(([t, n]) => ({ product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: n })) } : {}) });
  const banTM = async (items) => {
    const tong = Number((await goi('chu', 'POST', '/pos/orders/tinh-thu', { items })).j.total);
    const r = await goi('chu', 'POST', '/pos/orders', { items, payment_method: 'cash', cash_amount: tong, cash_received: tong });
    if (r.status !== 200 && r.status !== 201) throw new Error(`bán thử hỏng: ${moTa(r)}`);
    return r.j.order || r.j.data || r.j;
  };
  const dongDon = (id) => q('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]);
  const goc_ = async (id, sp) => (await dongDon(id)).find((d) => d.dong_cha_id == null && Number(d.product_id) === Number(sp.id));
  let soMa = 0;
  const maGui = () => `ll1-${++soMa}-${ngauNhien().slice(0, 8)}`;
  const lamLai = (ai, orderId, dong, them = {}) => goi(ai, 'POST', '/pos/kho/lam-lai', { order_id: orderId, dong, ma_gui: maGui(), ...them });
  const docDon = (ai, id) => goi(ai, 'GET', `/pos/kho/lam-lai/don/${id}`);
  const phieuLL = () => q("SELECT * FROM kho_phieu WHERE su_co = 'lam_lai' ORDER BY id");
  const lenhCua = (orderId) => q('SELECT * FROM pos_lenh_in WHERE order_id = ? ORDER BY id', [orderId]);
  // SỔ TAY cho Đối soát (F1): mỗi lượt ĐÃ LÀM ghi tay ở chỗ nó thành, giá vốn một ly TÍNH TAY từ giá nhập (đầu file) — không đọc CSDL
  const GIA = { traL: 5500, traM: 3500, cam: 2000, thieu: 50 };   // Trà L + 1 Nếp = 4.900 + 600 · Trà M = 3.500 · Cam 20 g = 2.000 · Hiếm 5 g × 10đ = 50
  const SO_TAY = [];
  const ghiSo = (r, ai, ...dong) => {
    if (r?.status === 200 && r.j.lam_lai?.trang_thai === 'da_lam') for (const [lyDo, soLy, gia] of dong) SO_TAY.push({ nguoi: ten[ai], ly_do: lyDo, so_ly: soLy, gia_von: soLy * gia });
  };
  const nhatKy = (orderId) => q("SELECT * FROM pos_order_log WHERE order_id = ? AND loai = 'lam_lai' ORDER BY id", [orderId]);
  const inTrinhDuyet = (ai, id) => goi(ai, 'POST', `/pos/kho/lam-lai/${id}/in`, {});
  const P = await import(pathToFileURL(path.join(KHACH_SRC, 'utils', 'inPhieu.js')).href).catch(() => null);
  const sanSang = Object.fromEntries(Object.values(HDI.MAY_CUA || {}).map((m) => [m, 'san_sang']));
  const nhanTram = async () => { imLang(); try { return (await HDI.tramNhan(sanSang, null, [])).lenh; } finally { noiLai(); } };

  datGio(`${HOM_NAY}T09:00:00`);
  const O1 = await banTM([mon(TRA, 2, 'lon', [[NEP, 1]]), mon(CAM, 1)]);
  const d1Tra = await goc_(O1.id, TRA), d1Cam = await goc_(O1.id, CAM);
  const d1Nep = (await dongDon(O1.id)).find((d) => d.dong_cha_id != null);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT1] Hộp làm lại — dòng gốc, lý do, trần số ly (A1–A4)');
  await chay('A', async () => {
    const r = await docDon('nv', O1.id);
    const tra = (r.j.dong || []).find((d) => d.dong_id === Number(d1Tra?.id));
    k('A1 GET đơn: đúng 2 dòng GỐC (topping không thành dòng), Trà có cỡ + topping "Nếp", số ly 2, đã làm lại 0; người duyệt = chủ + 2 quản lý (không có người gọi)',
      la(r, 200) && r.j.dong?.length === 2 && tra?.so_ly === 2 && tra.da_lam_lai === 0 && !!tra.co_ten && tra.topping?.length === 1 && /Nếp/.test(tra.topping[0])
      && JSON.stringify((r.j.nguoi_duyet || []).map((n) => n.username).sort()) === JSON.stringify([ten.chu, ten.ql, ten.ql2].sort()), moTa(r));
    k('A1b nhân viên KHÔNG nhận giá vốn / hạn mức (không trường gia_* / han_muc*)', la(r, 200) && !/"gia|han_muc/.test(r.tho), r.tho.slice(0, 160));
    const a2 = await lamLai('nv', O1.id, [{ dong_id: d1Tra?.id, so_ly: 1 }]);
    const a2b = await lamLai('nv', O1.id, [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'khac', ghi_chu: '   ' }]);
    k('A2 thiếu lý do → 400 THIEU_LY_DO · "Khác" không ghi chú → 400 THIEU_GHI_CHU', la(a2, 400, 'THIEU_LY_DO') && la(a2b, 400, 'THIEU_GHI_CHU'), `${moTa(a2)} · ${moTa(a2b)}`);
    const sai = [];
    for (const dg of [{ dong_id: d1Tra?.id, so_ly: 0 }, { dong_id: d1Tra?.id, so_ly: 1.5 }, { dong_id: d1Nep?.id, so_ly: 1 }, { dong_id: 999999, so_ly: 1 }]) {
      sai.push(await lamLai('nv', O1.id, [{ ...dg, ly_do: 'pha_nham' }]));
    }
    const trung = await lamLai('nv', O1.id, [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'pha_nham' }, { dong_id: d1Tra?.id, so_ly: 1, ly_do: 'lam_do' }]);
    const khongMa = await goi('nv', 'POST', '/pos/kho/lam-lai', { order_id: O1.id, dong: [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'pha_nham' }] });
    k('A3 số ly 0 / 1,5 · dòng topping · dòng đơn khác · CÙNG một dòng hai lần (lách trần số ly) → 400 DONG_SAI; thiếu ma_gui → 400 MA_GUI_SAI; không lượt nào ghi',
      sai.every((x) => la(x, 400, 'DONG_SAI')) && la(trung, 400, 'DONG_SAI') && la(khongMa, 400, 'MA_GUI_SAI') && (await so('SELECT COUNT(*) FROM kho_lam_lai')) === 0,
    `${sai.map(moTa).join(' · ')} · trùng ${moTa(trung)} · ${moTa(khongMa)}`);
    const KC = await import(pathToFileURL(path.join(KHACH_SRC, 'pages', 'Kho', 'chung.js')).href).catch(() => null);
    let xem = ''; try { xem = fs.readFileSync(path.join(KHACH_SRC, 'pages', 'Kho', 'XemPhieu.jsx'), 'utf8'); } catch { /* không có file */ }
    k('A6 màn Kho không cho Sửa / Huỷ phiếu "lam_lai" và "ban_hang": SU_CO_KHONG_SUA đúng hai sự cố; XemPhieu.jsx dùng nó, không còn so riêng "ban_hang"',
      JSON.stringify([...(KC?.SU_CO_KHONG_SUA || [])].sort()) === '["ban_hang","lam_lai"]' && /!SU_CO_KHONG_SUA\.includes\(p\.su_co\)/.test(xem)
      && !/su_co\s*!==?\s*['"]ban_hang['"]/.test(xem), JSON.stringify(KC?.SU_CO_KHONG_SUA));
    let don = ''; try { don = fs.readFileSync(path.join(KHACH_SRC, 'pages', 'Orders.jsx'), 'utf8'); } catch { /* không có file */ }
    const DG = await import(pathToFileURL(path.join(KHACH_SRC, 'pages', 'Orders', 'donGop.js')).href).catch(() => null);
    k('A7 nút "↻ Làm lại" ẩn ở đơn App CHƯA Nhận (bản mẫu coLL): Orders.jsx xét !choNhan(selectedOrder); choNhan đúng cho App lấy / App giao / đơn quầy',
      /\{!\['cancelled', 'refunded'\]\.includes\(selectedOrder\.status\) && !choNhan\(selectedOrder\) && \(/.test(don) && !!DG && DG.choNhan({ nguon: 'app', status: 'completed', tien_trinh_quay: '' }) === true
      && DG.choNhan({ nguon: 'app', status: 'completed', tien_trinh_quay: 'dang_lam' }) === false && DG.choNhan({ nguon: 'quay', status: 'completed' }) === false,
    String(!!DG));
    const TI = await import(pathToFileURL(path.join(KHACH_SRC, 'utils', 'tramIn.js')).href).catch(() => null);
    let tramMan = ''; try { tramMan = fs.readFileSync(path.join(KHACH_SRC, 'pages', 'TramIn', 'index.jsx'), 'utf8'); } catch { /* không có file */ }
    const dsL = [{ id: 1, order_id: 11, loai: 'pha_che', to_so: -5, trang_thai: 'cho', nguon: 'quay' }, { id: 2, order_id: 11, loai: 'tem', to_so: -5, trang_thai: 'loi', nguon: 'quay' },
      { id: 3, order_id: 12, loai: 'bill', to_so: 0, trang_thai: 'cho', nguon: 'quay' }, { id: 4, order_id: 12, loai: 'tem', to_so: -7, trang_thai: 'cho', nguon: 'quay' },
      { id: 5, order_id: 13, loai: 'bill', to_so: 0, trang_thai: 'da_in', nguon: 'quay' }, { id: 6, order_id: 14, loai: 'bill', to_so: 0, trang_thai: 'cho', nguon: 'thu' }];
    // hàm chưa có (bản trước vòng sửa 2) → ca ĐỎ đúng câu kết luận, bài không sập
    // hợp đồng (vòng sửa 4): vị từ chỉ bỏ lệnh làm lại — lệnh thử (nguon 'thu') vẫn trong donChoIn, MÀN tự bỏ (thu_INTHU1 C3 đọc màn)
    k('B9 màn Trạm in "In bằng máy này": đơn CHỈ còn lệnh làm lại (to_so âm) KHÔNG hiện, đơn có lệnh thường chỉ lấy lệnh thường (không in cả đơn thay tờ làm lại);'
      + ' lệnh thử vẫn trong donChoIn, màn tự bỏ; màn dùng đúng hai hàm này', typeof TI?.donChoIn === 'function' && typeof TI.lenhChoCuaDon === 'function' && JSON.stringify(TI.donChoIn(dsL).map((l) => l.order_id)) === '[12,14]' && TI.lenhChoCuaDon(dsL, 11).length === 0
      && JSON.stringify(TI.lenhChoCuaDon(dsL, 12).map((l) => l.id)) === '[3]' && /lenhChoCuaDon\(ds, orderId\)/.test(tramMan) && /donChoIn\(ds\)\.filter\(\(l\) => l\.nguon !== 'thu'\)/.test(tramMan)
      && !/ds\.filter\(\(l\) => l\.order_id === orderId/.test(tramMan) && !/new Map\(ds\.filter\(/.test(tramMan), JSON.stringify(typeof TI?.donChoIn === 'function' && typeof TI.lenhChoCuaDon === 'function'
        ? [TI.donChoIn(dsL).map((l) => l.order_id), TI.lenhChoCuaDon(dsL, 11).length] : 'không có hàm donChoIn / lenhChoCuaDon'));
    const L = await import(pathToFileURL(path.join(KHACH_SRC, 'utils', 'lamLai.js')).href).catch(() => null);
    if (!L) { k('A4 utils/lamLai.js nạp được', false, 'không có file'); return; }
    const dg = { dong_id: 7, so_ly: 3, da_lam_lai: 1 };
    let c = L.doiTich({}, dg);
    const moChuaLyDo = L.chonHopLe(c);
    c = { ...c, 7: { ...c[7], ly_do: 'khac' } };
    const khacRong = L.chonHopLe(c);
    c = { ...c, 7: { ...c[7], ghi_chu: 'rơi' } };
    const tren = L.doiSoLy(L.doiSoLy(L.doiSoLy(c, dg, 1), dg, 1), dg, 1)[7].so_ly;
    const duoi = L.doiSoLy(c, dg, -1)[7].so_ly;
    const het = L.doiTich({}, { dong_id: 8, so_ly: 2, da_lam_lai: 2 });
    k('A4 utils/lamLai: chưa lý do khoá nút · "Khác" rỗng khoá · đủ mở; trần +/− = [1, số ly − đã làm lại] (3 − 1 = 2); dòng hết ly không tích',
      !moChuaLyDo && !khacRong && L.chonHopLe(c) && tren === 2 && duoi === 1 && !het[8], JSON.stringify({ moChuaLyDo, khacRong, tren, duoi, het }));
    let hop = ''; try { hop = fs.readFileSync(path.join(KHACH_SRC, 'components', 'HopLamLai.jsx'), 'utf8'); } catch { /* không có file */ }
    const nIn = typeof L.coNutIn === 'function' ? [[{ trang_thai: 'da_lam', chua_in: false }, false], [{ trang_thai: 'da_lam', chua_in: true }, true],
      [{ trang_thai: 'da_lam', chua_in: false }, true], [{ trang_thai: 'cho_duyet', chua_in: true }, true], [{ trang_thai: 'cho_duyet', chua_in: true }, false]].map(([l, t]) => L.coNutIn(l, t)) : null;
    k('A4b nút In ở dòng lượt: trạm chưa bật → có (lượt đã làm); trạm bật → CHỈ lượt chưa có lệnh; lượt chưa làm → không. Hộp dùng coNutIn và KHOÁ nút khi đang gửi (dang)',
      JSON.stringify(nIn) === '[true,true,false,false,false]' && /coNutIn\(l, du\.tram\) && nut\('In', \(\) => inLuot\(l\.id\), false, dang\)/.test(hop)
      && /onClick=\{bam\} disabled=\{tat\}/.test(hop), JSON.stringify(nIn));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT3 · NT4 · NT2] Làm lại trong hạn mức: kho như bán (cỡ L + topping), tiền đơn không đổi, tờ in LÀM LẠI (trạm chưa bật)');
  let luot1 = null;
  await chay('C1', async () => {
    const truoc = { don: await mot('SELECT * FROM pos_orders WHERE id = ?', [O1.id]), dong: await dongDon(O1.id), soDon: await so('SELECT COUNT(*) FROM pos_orders'),
      soSach: (await goi('chu', 'GET', `/pos/reports/so-sach?tu=${HOM_NAY}&den=${HOM_NAY}`)).tho };
    const ton = Object.fromEntries(await Promise.all(Object.entries(NL).map(async ([a, id]) => [a, await tonNL(id)])));
    datGio(`${HOM_NAY}T09:10:00`);
    const r = await lamLai('nv', O1.id, [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'pha_nham' }, { dong_id: d1Cam?.id, so_ly: 1, ly_do: 'khac', ghi_chu: '  rơi   ly ' }]);
    luot1 = r.j.lam_lai?.id;
    const ps = await phieuLL();
    const dg = ps.length ? await q('SELECT * FROM kho_phieu_dong WHERE phieu_id = ? ORDER BY id', [ps[0].id]) : [];
    const tong = (nl) => dg.filter((d) => Number(d.nguyen_lieu_id) === nl).reduce((t, d) => t + Number(d.so_luong), 0);
    const giaDung = dg.every((d) => Number(d.don_gia) === { [NL.tra]: 50, [NL.sua]: 30, [NL.nep]: 20, [NL.cam]: 100 }[Number(d.nguyen_lieu_id)]);
    k('C1 200 da_lam → MỘT phiếu PS "lam_lai" đã duyệt, không gắn đơn; trà −14 g · sữa −140 ml (L ×1,4) · nếp −30 g · cam −20 g; đơn giá = giá nhập; dòng "phat_sinh"',
      la(r, 200) && r.j.lam_lai?.trang_thai === 'da_lam' && ps.length === 1 && ps[0].loai === 'PS' && ps[0].trang_thai === 'da_duyet' && ps[0].don_hang_id == null
      && gan(tong(NL.tra), -14) && gan(tong(NL.sua), -140) && gan(tong(NL.nep), -30) && gan(tong(NL.cam), -20) && giaDung && dg.every((d) => d.loai === 'phat_sinh'),
    `${moTa(r)} · phiếu ${ps.length} · ${JSON.stringify(dg.map((d) => [d.nguyen_lieu_id, d.so_luong, d.don_gia, d.loai]))}`);
    k('C1b tồn kho giảm đúng phần làm lại (trà 14 · sữa 140 · nếp 30 · cam 20)', gan(ton.tra - await tonNL(NL.tra), 14) && gan(ton.sua - await tonNL(NL.sua), 140)
      && gan(ton.nep - await tonNL(NL.nep), 30) && gan(ton.cam - await tonNL(NL.cam), 20));
    const l = await mot('SELECT * FROM kho_lam_lai WHERE id = ?', [luot1]);
    const ld = await q('SELECT * FROM kho_lam_lai_dong WHERE lam_lai_id = ? ORDER BY id', [luot1]);
    k('C6 lượt ghi: người, mã đơn, giá vốn 7.500 (4.900 + 600 + 2.000) · dòng: món, cỡ, số ly, lý do, ghi chú gọn "rơi ly", giá vốn 5.500 / 2.000',
      l?.nguoi === ten.nv && l.ma_don === O1.code && Number(l.gia_von) === 7500 && ld.length === 2 && ld[0].ten_mon === d1Tra.product_name && !!ld[0].co_ten
      && ld[0].ly_do === 'pha_nham' && Number(ld[0].gia_von) === 5500 && ld[1].ly_do === 'khac' && ld[1].ghi_chu === 'rơi ly' && Number(ld[1].gia_von) === 2000,
    JSON.stringify({ l, ld }).slice(0, 300));
    k('C6b phiếu làm lại có dòng diễn biến kho (nhật ký Kho thấy nó)', ps.length === 1 && (await so("SELECT COUNT(*) FROM kho_dien_bien WHERE phieu_id = ? AND loai = 'phat_sinh'", [ps[0].id])) === 1);
    const sau = { don: await mot('SELECT * FROM pos_orders WHERE id = ?', [O1.id]), dong: await dongDon(O1.id), soDon: await so('SELECT COUNT(*) FROM pos_orders'),
      soSach: (await goi('chu', 'GET', `/pos/reports/so-sach?tu=${HOM_NAY}&den=${HOM_NAY}`)).tho };
    k('D1 dòng đơn, dòng món, số đơn, sổ sách (tiền thật vào · doanh thu) BẰNG trước / sau', JSON.stringify(truoc) === JSON.stringify(sau));
    ghiSo(r, 'nv', ['pha_nham', 1, GIA.traL], ['khac', 1, GIA.cam]);
    const nk = await nhatKy(O1.id);
    k('C7 nhật ký đơn: MỘT dòng "Làm lại 2 ly" của người bấm', nk.length === 1 && nk[0].noi_dung === 'Làm lại 2 ly' && nk[0].nguoi === ten.nv, JSON.stringify(nk));
    const lenhTruoc = await lenhCua(O1.id);
    const in1 = await inTrinhDuyet('nv', luot1);
    const du = in1.j.du_lieu;
    const lenhIn1 = await lenhCua(O1.id);
    k('B6a trạm chưa bật → POST /lam-lai không trả tờ, không lệnh chờ; POST /lam-lai/:id/in trả tờ lần 1 (không "in lại"), loại = pha chế + tem, dữ liệu = chỉ ly làm lại'
      + ' (Trà 1 + Nếp 1 + Cam 1) kèm lam_lai; ghi 2 lệnh "in_tay" to_so −id lần 1',
      la(r, 200) && !r.j.tram && !r.j.du_lieu && r.j.khong_to === false && lenhTruoc.length === 0 && la(in1, 200)
      && JSON.stringify(in1.j.to) === '[{"loai":"pha_che","lan":1,"in_lai":false},{"loai":"tem","lan":1,"in_lai":false}]' && du?.order?.items?.length === 3 && du.order.lam_lai?.nguoi === ten.nv
      && du.order.items.every((i) => Number(i.quantity) === 1) && lenhIn1.length === 2
      && lenhIn1.every((l) => l.trang_thai === 'in_tay' && Number(l.to_so) === -luot1 && Number(l.lan) === 1 && Number(l.in_lai) === 0),
    `${moTa(in1)} · ${JSON.stringify(in1.j.to)} · ${JSON.stringify(lenhIn1.map((l) => [l.loai, l.to_so, l.lan, l.trang_thai]))}`);
    if (!P || !du) { k('B6b dựng tờ bằng utils/inPhieu', false, 'thiếu dữ liệu'); return; }
    const in2 = await inTrinhDuyet('nv', luot1);
    const t2 = in2.j.du_lieu ? (in2.j.to || []).flatMap((t) => P.dungBoIn(in2.j.du_lieu.order, in2.j.du_lieu.settings || {}, { nhomTheoMa: in2.j.du_lieu.nhom || {},
      loai: [t.loai], inLai: t.in_lai, lan: t.lan })) : [];
    const tem2 = t2.find((v) => v.loai === 'tem')?.trang || [];
    k('B6c bấm In lần hai (trình duyệt) → mỗi loại tờ "in lại", lần 2; tờ ghi "IN LẠI · LẦN 2" và vẫn LÀM LẠI; 4 lệnh "in_tay"', la(in2, 200)
      && (in2.j.to || []).length === 2 && in2.j.to.every((t) => t.in_lai === true && t.lan === 2)
      && tem2.length === 2 && tem2.every((t) => /LẦN 2/.test(t.chuInLai || '') && /^↻ LÀM LẠI · /.test(t.dau)) && (await lenhCua(O1.id)).filter((l) => l.trang_thai === 'in_tay').length === 4,
    `${moTa(in2)} · ${JSON.stringify(in2.j.to)} · ${JSON.stringify(tem2.map((t) => [t.dau, t.chuInLai]))}`);
    const in404 = await inTrinhDuyet('nv', 999999);
    k('B6d lượt không có → 404 KHONG_THAY_LUOT', la(in404, 404, 'KHONG_THAY_LUOT'), moTa(in404));
    const [d1, d2] = await Promise.all([inTrinhDuyet('nv', luot1), inTrinhDuyet('nv2', luot1)]);
    const lanTem = [d1, d2].map((x) => (x.j.to || []).find((t) => t.loai === 'tem')?.lan).sort();
    k('B6e hai lần bấm In cùng lúc → cả hai 200, lần in KHÁC nhau (3 và 4), 8 lệnh "in_tay" — không hai tờ cùng "LẦN n"', la(d1, 200) && la(d2, 200)
      && JSON.stringify(lanTem) === '[3,4]' && (await lenhCua(O1.id)).filter((l) => l.trang_thai === 'in_tay').length === 8, `${moTa(d1)} · ${moTa(d2)} · ${JSON.stringify(lanTem)}`);
    const viec = P.dungBoIn(du.order, du.settings || {}, { nhomTheoMa: du.nhom || {}, loai: (in1.j.to || []).map((t) => t.loai) });
    const pc = viec.find((v) => v.loai === 'pha_che')?.trang[0];
    const tem = viec.find((v) => v.loai === 'tem')?.trang || [];
    k('B6b phiếu pha chế như bản mẫu: dải "↻ LÀM LẠI · <người> · 09:10", mã + giờ đơn (09:00) như phiếu thường, dòng ghi lý do, chân "Không thu thêm tiền";'
      + ' 2 tem "↻ LÀM LẠI · Pha nhầm" / "↻ LÀM LẠI · rơi ly", giờ làm lại',
      pc?.dai === `↻ LÀM LẠI · ${ten.nv} · 09:10` && !/LÀM LẠI/.test(pc.ma || '') && pc.gio === '09:00' && pc.dong.length === 2 && pc.dong.some((d) => /Pha nhầm/.test(d.ghiChu))
      && pc.dong.some((d) => /rơi ly/.test(d.ghiChu)) && pc.chan === 'Không thu thêm tiền' && tem.length === 2 && tem.some((t) => t.dau === '↻ LÀM LẠI · Pha nhầm')
      && tem.some((t) => t.dau === '↻ LÀM LẠI · rơi ly') && tem.every((t) => t.gio === '09:10'), JSON.stringify({ pc, tem: tem.map((t) => t.dau) }));
  });

  await chay('G', async () => {
    const dong = [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'lam_do' }];
    const ma = maGui();
    const r1 = await goi('nv', 'POST', '/pos/kho/lam-lai', { order_id: O1.id, dong, ma_gui: ma });
    const r2 = await goi('nv', 'POST', '/pos/kho/lam-lai', { order_id: O1.id, dong, ma_gui: ma });
    ghiSo(r1, 'nv', ['lam_do', 1, GIA.traL]);
    k('G1 bấm 2 lần cùng mã lượt → MỘT lượt, MỘT phiếu (lần 2 trả lại kết quả lần 1)', la(r1, 200) && la(r2, 200) && r1.j.lam_lai?.id === r2.j.lam_lai?.id
      && (await so('SELECT COUNT(*) FROM kho_lam_lai')) === 2 && (await phieuLL()).length === 2, `${moTa(r1)} · ${moTa(r2)}`);
    const r3 = await lamLai('nv', O1.id, [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const g = await docDon('nv', O1.id);
    k('G3 dòng 2 ly đã làm lại 2 → xin thêm 1 → 409 VUOT_SO_LY, không ghi; GET hiện đã làm lại 2', la(r3, 409, 'VUOT_SO_LY') && (await so('SELECT COUNT(*) FROM kho_lam_lai')) === 2
      && g.j.dong?.find((d) => d.dong_id === Number(d1Tra.id))?.da_lam_lai === 2, moTa(r3));
    k('G3b GET khi đơn ĐÃ có lượt: nhân viên vẫn KHÔNG nhận giá vốn / hạn mức', la(g, 200) && (g.j.luot || []).length >= 2 && !/"gia|han_muc/.test(g.tho), g.tho.slice(0, 200));
    const OG = await banTM([mon(TRA, 2)]);
    const dG = await goc_(OG.id, TRA);
    const [x, y] = await Promise.all([lamLai('nv', OG.id, [{ dong_id: dG.id, so_ly: 2, ly_do: 'lam_do' }]), lamLai('nv3', OG.id, [{ dong_id: dG.id, so_ly: 2, ly_do: 'lam_do' }])]);
    ghiSo(x, 'nv', ['lam_do', 2, GIA.traM]); ghiSo(y, 'nv3', ['lam_do', 2, GIA.traM]);   // ai thắng thì sổ tay ghi người đó
    k('G2 hai người cùng bấm (2 + 2 ly trên dòng 2 ly) → đúng một 200, một 409 VUOT_SO_LY', [x, y].filter((z) => la(z, 200)).length === 1
      && [x, y].filter((z) => la(z, 409, 'VUOT_SO_LY')).length === 1 && (await so('SELECT COALESCE(SUM(d.so_ly), 0) FROM kho_lam_lai_dong d WHERE d.dong_id = ?', [dG.id])) === 2,
    `${moTa(x)} · ${moTa(y)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT3] Công tắc "Bán không kiểm kho", thiếu nguyên liệu, món ngừng bán, hồi quy đơn bán');
  await chay('C2', async () => {
    // "Trà bán thiếu" dùng chung nguyên liệu hiếm (5 g, tồn đúng 1 ly): bán Trà hiếm trước (hết hiếm), rồi bật "bán khi thiếu" và bán đơn riêng
    const OC = await banTM([mon(CAM, 3), mon(HIEM, 1)]);
    await ghiDb('UPDATE kho_san_pham SET cho_ban_thieu = 1 WHERE pos_product_id = ?', [THIEU.id]);
    const OT = await banTM([mon(THIEU, 1)]);
    const dCam = await goc_(OC.id, CAM);
    await datCaiDat(banHang.KHOA_BAN_KHONG_KIEM || 'ban_khong_kiem_kho', '1');
    const soPhieu0 = (await phieuLL()).length, cam0 = await tonNL(NL.cam);
    const r = await lamLai('nv', OC.id, [{ dong_id: dCam.id, so_ly: 1, ly_do: 'doi_y' }]);
    const l = await mot('SELECT * FROM kho_lam_lai WHERE id = ?', [r.j.lam_lai?.id]);
    await datCaiDat(banHang.KHOA_BAN_KHONG_KIEM || 'ban_khong_kiem_kho', '0');
    ghiSo(r, 'nv', ['doi_y', 1, GIA.cam]);
    k('C2 công tắc bật → 200, KHÔNG phiếu, tồn không đổi, lượt bo_qua_kho = 1, giá vốn 2.000 vẫn ghi (đếm hạn mức)', la(r, 200) && (await phieuLL()).length === soPhieu0
      && gan(await tonNL(NL.cam), cam0) && Number(l?.bo_qua_kho) === 1 && Number(l?.gia_von) === 2000, moTa(r));
    const dHiem = await goc_(OC.id, HIEM), dThieu = await goc_(OT.id, THIEU);
    const c3 = await lamLai('nv', OC.id, [{ dong_id: dHiem.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const c3b = await lamLai('nv', OT.id, [{ dong_id: dThieu.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(c3b, 'nv', ['pha_nham', 1, GIA.thieu]);
    k('C3 hết nguyên liệu (đã bán hết phần hiếm) → 400 THIEU_NGUYEN_LIEU, không lượt, không dòng nhật ký (chỉ còn dòng của C2); món "bán khi thiếu" → 200',
      la(c3, 400, 'THIEU_NGUYEN_LIEU') && la(c3b, 200) && (await so('SELECT COUNT(*) FROM kho_lam_lai_dong WHERE dong_id = ?', [dHiem.id])) === 0
      && (await nhatKy(OC.id)).length === 1, `${moTa(c3)} · ${moTa(c3b)} · nhật ký ${(await nhatKy(OC.id)).length}`);
    const OBa = await banTM([mon(BANH, 1)]);   // bán cái bánh duy nhất → lô hết
    const c3c = await lamLai('nv', OBa.id, [{ dong_id: (await goc_(OBa.id, BANH)).id, so_ly: 1, ly_do: 'lam_do' }]);
    await hanMuc(1);   // nhân viên chắc chắn vượt hạn mức: thiếu hàng vẫn phải báo THIẾU, không "vượt hạn mức" / gửi duyệt thứ không làm được
    const c3d = await lamLai('nv', OC.id, [{ dong_id: dHiem.id, so_ly: 1, ly_do: 'pha_nham' }], { nguoi_duyet: ten.ql });
    const c3e = await lamLai('nv', OT.id, [{ dong_id: dThieu.id, so_ly: 1, ly_do: 'pha_nham' }]);
    await hanMuc(1000000);
    k('C3c thiếu hàng chặn như đường bán TRƯỚC hạn mức: món làm sẵn hết lô → 400 HET_HANG (không 409 VUOT_HAN_MUC); vượt hạn mức + hết nguyên liệu (kèm người duyệt)'
      + ' → 400 THIEU_NGUYEN_LIEU, không lượt chờ duyệt; món "bán khi thiếu" vượt hạn mức → vẫn 409 VUOT_HAN_MUC', la(c3c, 400, 'HET_HANG') && la(c3d, 400, 'THIEU_NGUYEN_LIEU')
      && la(c3e, 409, 'VUOT_HAN_MUC') && (await so("SELECT COUNT(*) FROM kho_lam_lai WHERE trang_thai = 'cho_duyet' AND don_hang_id IN (?, ?)", [OC.id, OBa.id])) === 0,
    `${moTa(c3c)} · ${moTa(c3d)} · ${moTa(c3e)}`);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [CAM.id]);
    const c4 = await lamLai('nv', OC.id, [{ dong_id: dCam.id, so_ly: 1, ly_do: 'pha_nham' }]);
    await ghiDb('UPDATE pos_products SET is_active = 1 WHERE id = ?', [CAM.id]);
    k('C4 món đã ngừng bán → 409 MON_KHONG_CON_BAN (không lượt "trừ 0" mà vẫn in)', la(c4, 409, 'MON_KHONG_CON_BAN'), moTa(c4));
    // vượt hạn mức + món ngừng bán (kèm người duyệt): chặn NGAY lúc tạo — không có lượt chờ duyệt giữ số ly + hạn mức cho món không làm được
    await hanMuc(1000);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [CAM.id]);
    const c4b = await lamLai('nv', OC.id, [{ dong_id: dCam.id, so_ly: 1, ly_do: 'pha_nham' }], { nguoi_duyet: ten.ql });
    await ghiDb('UPDATE pos_products SET is_active = 1 WHERE id = ?', [CAM.id]);
    await hanMuc(1000000);
    k('C4b vượt hạn mức + món ngừng bán (kèm người duyệt) → 409 MON_KHONG_CON_BAN ngay lúc tạo, không lượt chờ duyệt', la(c4b, 409, 'MON_KHONG_CON_BAN')
      && (await so("SELECT COUNT(*) FROM kho_lam_lai WHERE trang_thai = 'cho_duyet' AND don_hang_id = ?", [OC.id])) === 0, moTa(c4b));
    const OB = await banTM([mon(TRA, 1, 'lon', [[NEP, 2]])]);
    const pb = await q("SELECT * FROM kho_phieu WHERE su_co = 'ban_hang' AND don_hang_id = ?", [OB.id]);
    const db_ = pb.length ? await q('SELECT * FROM kho_phieu_dong WHERE phieu_id = ?', [pb[0].id]) : [];
    k('C5 hồi quy: đơn bán mới vẫn ra MỘT phiếu "ban_hang" gắn đơn, dòng "ban" (trà 14 · nếp 60)', pb.length === 1 && db_.every((d) => d.loai === 'ban')
      && gan(db_.filter((d) => Number(d.nguyen_lieu_id) === NL.tra).reduce((t, d) => t + Number(d.so_luong), 0), -14)
      && gan(db_.filter((d) => Number(d.nguyen_lieu_id) === NL.nep).reduce((t, d) => t + Number(d.so_luong), 0), -60), JSON.stringify(db_.map((d) => [d.nguyen_lieu_id, d.so_luong, d.loai])));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT5] Hạn mức dùng nội bộ CHUNG — vượt thì gửi người được chọn duyệt');
  const OE = await banTM([mon(CAM, 10), mon(KG, 2)]);
  const dE = await goc_(OE.id, CAM), dKG = await goc_(OE.id, KG);
  let ycE2 = null, luotE2 = null;
  await chay('E', async () => {
    datGio(`${HOM_NAY}T10:00:00`);
    await hanMuc(2000);
    const e1 = await lamLai('nv2', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(e1, 'nv2', ['pha_nham', 1, GIA.cam]);
    k('E1 hạn mức 2.000, lượt 2.000 (đúng ngưỡng) → 200 đã làm', la(e1, 200) && e1.j.lam_lai?.trang_thai === 'da_lam', moTa(e1));
    const cam0 = await tonNL(NL.cam), soYc0 = await so('SELECT COUNT(*) FROM pos_yeu_cau');
    const e2 = await lamLai('nv2', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const e2sai = await lamLai('nv2', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }], { nguoi_duyet: ten.nv3 });
    k('E2 đã dùng 2.000 + 2.000 > 2.000 → 409 VUOT_HAN_MUC (không người duyệt); chọn nhân viên làm người duyệt → 400 NGUOI_DUYET_SAI; không ghi gì',
      la(e2, 409, 'VUOT_HAN_MUC') && la(e2sai, 400, 'NGUOI_DUYET_SAI') && (await so('SELECT COUNT(*) FROM pos_yeu_cau')) === soYc0, `${moTa(e2)} · ${moTa(e2sai)}`);
    const e2b = await lamLai('nv2', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }], { nguoi_duyet: ten.ql });
    luotE2 = e2b.j.lam_lai?.id;
    ycE2 = await mot("SELECT * FROM pos_yeu_cau WHERE loai = 'lam_lai' AND doi_tuong_id = ?", [luotE2]);
    k('E2b kèm người duyệt (quản lý 1) → 200 chờ duyệt + MỘT yêu cầu "lam_lai" gửi đúng người; kho KHÔNG đổi, không lệnh in',
      la(e2b, 200) && e2b.j.lam_lai?.trang_thai === 'cho_duyet' && ycE2?.nguoi_duyet_chon === ten.ql && ycE2.trang_thai === 'cho' && gan(await tonNL(NL.cam), cam0)
      && (await lenhCua(OE.id)).length === 0, moTa(e2b));
    const nkE = (await nhatKy(OE.id)).find((x) => JSON.parse(x.chi_tiet || '{}').lam_lai_id === luotE2);
    k('E2c nhật ký đơn: "Gửi duyệt làm lại 1 ly · chờ <tên người được chọn> duyệt"; lượt bị chặn (409 / 400) không ghi nhật ký',
      nkE?.noi_dung === 'Gửi duyệt làm lại 1 ly · chờ Tên ql duyệt' && nkE.nguoi === ten.nv2
      && (await nhatKy(OE.id)).length === 2, JSON.stringify(await nhatKy(OE.id)));
    const inCho = await inTrinhDuyet('nv2', luotE2);
    k('E2d lượt CHỜ DUYỆT → In (trình duyệt) 404 KHONG_THAY_LUOT, không lệnh in nào — không in được tờ LÀM LẠI khi chưa duyệt', la(inCho, 404, 'KHONG_THAY_LUOT')
      && (await lenhCua(OE.id)).length === 0, moTa(inCho));
    await hanMuc(1999);
    const e1b = await lamLai('nv3', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('E1b ngay trên ngưỡng: hạn mức 1.999, lượt 2.000 (người chưa dùng gì) → 409 VUOT_HAN_MUC', la(e1b, 409, 'VUOT_HAN_MUC'), moTa(e1b));
    await hanMuc(1000000);
    const e3 = await lamLai('nv3', OE.id, [{ dong_id: dKG.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('E3 món có nguyên liệu chưa có giá → coi như vượt (409 VUOT_HAN_MUC) dù hạn mức 1.000.000', la(e3, 409, 'VUOT_HAN_MUC'), moTa(e3));
    await hanMuc(1999);
    const e4 = await lamLai('chu', OE.id, [{ dong_id: dE.id, so_ly: 2, ly_do: 'doi_y' }]);
    ghiSo(e4, 'chu', ['doi_y', 2, GIA.cam]);
    k('E4 chủ quán không qua hạn mức (4.000 > 1.999) → 200 đã làm', la(e4, 200) && e4.j.lam_lai?.trang_thai === 'da_lam', moTa(e4));
    await hanMuc(3000);
    const ps = await goi('nv3', 'POST', '/pos/kho/phieu-phat-sinh', { su_co: 'noi_bo', muc: [{ nguyen_lieu_id: NL.cam, luong: 15 }], ma_gui: maGui() });
    const e5 = await lamLai('nv3', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('E5 hạn mức CHUNG: phiếu nội bộ 1.500 rồi làm lại 2.000 (> 3.000) → 409 VUOT_HAN_MUC', la(ps, 200) && la(e5, 409, 'VUOT_HAN_MUC'), `${moTa(ps)} · ${moTa(e5)}`);
    const dc = await goi('ql', 'POST', '/pos/kho/phieu-phat-sinh', { su_co: 'noi_bo', muc: [{ nguyen_lieu_id: NL.cam, luong: 15 }], ma_gui: maGui() });
    const e5b = await lamLai('ql2', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(e5b, 'ql2', ['pha_nham', 1, GIA.cam]);
    const ps2 = await goi('ql2', 'POST', '/pos/kho/phieu-phat-sinh', { su_co: 'noi_bo', muc: [{ nguyen_lieu_id: NL.cam, luong: 15 }], ma_gui: maGui() });
    const tt = async (r) => (await mot('SELECT trang_thai FROM kho_phieu WHERE id = ?', [r.j.phieu?.id ?? r.j.id]))?.trang_thai;
    k('E5b chiều ngược: quản lý làm lại 2.000 trước, phiếu nội bộ 1.500 sau → phiếu CHỜ DUYỆT; đối chứng quản lý chưa dùng gì → phiếu đã duyệt',
      la(e5b, 200) && la(ps2, 200) && await tt(ps2) === 'cho_duyet' && la(dc, 200) && await tt(dc) === 'da_duyet', `${moTa(e5b)} · ${moTa(ps2)} · ${await tt(ps2)} · ${await tt(dc)}`);
  });

  await chay('E6', async () => {
    await hanMuc(1000000);
    await khoaTram.taoKhoa('thu');   // trạm bật: duyệt xong ra lệnh in
    const hopQl2 = await goi('ql2', 'GET', '/pos/viec/hop'), hopQl = await goi('ql', 'GET', '/pos/viec/hop'), hopChu = await goi('chu', 'GET', '/pos/viec/hop');
    const thay = (r) => (r.j.cho || []).some((y) => y.id === Number(ycE2?.id));
    const ttQl2 = await goi('ql2', 'GET', '/pos/viec/tom-tat'), ttQl = await goi('ql', 'GET', '/pos/viec/tom-tat');
    const coId = (r) => (r.j.cho_ids || []).includes(Number(ycE2?.id));
    k('E9 quản lý KHÔNG được chọn: không thấy thẻ, chuông không đếm; người được chọn + chủ quán thấy', !thay(hopQl2) && !coId(ttQl2) && thay(hopQl) && coId(ttQl) && thay(hopChu),
      JSON.stringify([thay(hopQl2), coId(ttQl2), thay(hopQl), coId(ttQl), thay(hopChu)]));
    const sai = await goi('ql2', 'POST', `/pos/viec/yeu-cau/${ycE2?.id}/duyet`, { pin_duyet: PD.ql2 });
    const tuChoiSai = await goi('ql2', 'POST', `/pos/viec/yeu-cau/${ycE2?.id}/tu-choi`, { ly_do: 'không' });
    k('E6a quản lý không được chọn: duyệt / từ chối → 403 NGUOI_DUYET_KHAC, yêu cầu vẫn chờ', la(sai, 403, 'NGUOI_DUYET_KHAC') && la(tuChoiSai, 403, 'NGUOI_DUYET_KHAC')
      && (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [ycE2?.id]))?.trang_thai === 'cho', `${moTa(sai)} · ${moTa(tuChoiSai)}`);
    const cam0 = await tonNL(NL.cam);
    datGio(`${HOM_NAY}T10:05:00`);
    const ok = await goi('ql', 'POST', `/pos/viec/yeu-cau/${ycE2?.id}/duyet`, { pin_duyet: PD.ql });
    const l = await mot('SELECT * FROM kho_lam_lai WHERE id = ?', [luotE2]);
    const lenh = await lenhCua(OE.id);
    if (la(ok, 200) && l?.trang_thai === 'da_lam') SO_TAY.push({ nguoi: ten.nv2, ly_do: 'pha_nham', so_ly: 1, gia_von: GIA.cam });   // lượt E2b của nv2, được duyệt
    k('E6b người được chọn duyệt → lượt đã làm (người duyệt ghi), trừ 20 g cam, phiếu lam_lai, 2 lệnh in to_so = −id', la(ok, 200) && l?.trang_thai === 'da_lam'
      && l.nguoi_duyet === ten.ql && gan(cam0 - await tonNL(NL.cam), 20) && !!l.phieu_id && lenh.length === 2 && lenh.every((x) => Number(x.to_so) === -luotE2),
      `${moTa(ok)} · ${l?.trang_thai} · ${l?.nguoi_duyet} · cam −${cam0 - await tonNL(NL.cam)} · phiếu ${l?.phieu_id} · ${lenh.map((x) => `${x.loai}/${x.to_so}`).join(',')}`);
  });

  await chay('E7', async () => {
    datGio(`${HOM_NAY}T11:00:00`);
    await hanMuc(2000);   // nv4: 2.000 trong mức, lượt thứ hai vượt
    ghiSo(await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]), 'nv4', ['pha_nham', 1, GIA.cam]);
    const da0 = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    const g = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }], { nguoi_duyet: ten.chu });
    const yc = await mot("SELECT * FROM pos_yeu_cau WHERE loai = 'lam_lai' AND doi_tuong_id = ?", [g.j.lam_lai?.id]);
    const daCho = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    const tc = await goi('chu', 'POST', `/pos/viec/yeu-cau/${yc?.id}/tu-choi`, { ly_do: 'không cần' });
    const daSau = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    await hanMuc(4000);
    const lai = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(lai, 'nv4', ['pha_nham', 1, GIA.cam]);
    k('E7 từ chối → lượt "tu_choi", trả lại số ly (chờ duyệt tính, từ chối thôi tính) + hạn mức (2.000 + 2.000 ≤ 4.000 qua)',
      la(tc, 200) && (await mot('SELECT trang_thai FROM kho_lam_lai WHERE id = ?', [g.j.lam_lai?.id]))?.trang_thai === 'tu_choi' && daCho === da0 + 1 && daSau === da0
      && la(lai, 200) && lai.j.lam_lai?.trang_thai === 'da_lam', `${moTa(tc)} · ${da0}/${daCho}/${daSau} · ${moTa(lai)}`);
    await hanMuc(6000);
    const h = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 2, ly_do: 'lam_do' }], { nguoi_duyet: ten.chu });   // 4.000 + 4.000 > 6.000
    const daH = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    datGio(`${HOM_NAY}T11:31:00`);
    const sauHan = await docDon('nv', OE.id);
    const daHH = sauHan.j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    const luotH = (sauHan.j.luot || []).find((x) => x.id === h.j.lam_lai?.id);
    const sau = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(sau, 'nv4', ['pha_nham', 1, GIA.cam]);   // 4.000 + 2.000 ≤ 6.000 chỉ khi lượt hết hạn thôi tính
    k('E8 yêu cầu hết hạn (31 phút, không ai mở hộp) → lượt hiện "het_han", trả lại số ly + hạn mức', la(h, 200) && daH === daSau + 1 + 2 && daHH === daSau + 1
      && luotH?.trang_thai === 'het_han' && la(sau, 200), `${moTa(h)} · ${daH}/${daHH} · ${luotH?.trang_thai} · ${moTa(sau)}`);
  });

  await chay('E10', async () => {
    datGio(`${HOM_NAY}T11:40:00`);
    await hanMuc(1000);   // 1 ly cam 2.000 > 1.000 → phải gửi duyệt
    const OD = await banTM([mon(CAM, 1)]);
    const dD = await goc_(OD.id, CAM);
    const g = await lamLai('nv2', OD.id, [{ dong_id: dD.id, so_ly: 1, ly_do: 'lam_do' }], { nguoi_duyet: ten.ql });
    const yc = await mot("SELECT * FROM pos_yeu_cau WHERE loai = 'lam_lai' AND doi_tuong_id = ?", [g.j.lam_lai?.id]);
    const huyDon = await goi('chu', 'PUT', `/pos/orders/${OD.id}/cancel`, { reason: 'khách bỏ về (thử)' });
    const cam0 = await tonNL(NL.cam), soPhieu0 = (await phieuLL()).length;
    const d = await goi('ql', 'POST', `/pos/viec/yeu-cau/${yc?.id}/duyet`, { pin_duyet: PD.ql });
    const l = await mot('SELECT * FROM kho_lam_lai WHERE id = ?', [g.j.lam_lai?.id]);
    const y2 = await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yc?.id]);
    const gD = await docDon('nv', OD.id);
    const lD = (gD.j.luot || []).find((x) => x.id === g.j.lam_lai?.id);
    k('E10 lượt chờ duyệt, đơn bị huỷ trước khi duyệt → duyệt 409 HET_HIEU_LUC: không trừ kho, không phiếu, không lệnh in; lượt không "đã làm", yêu cầu hết hiệu lực, thôi giữ số ly',
      la(g, 200) && la(huyDon, 200) && la(d, 409, 'HET_HIEU_LUC') && gan(await tonNL(NL.cam), cam0) && (await phieuLL()).length === soPhieu0
      && (await lenhCua(OD.id)).filter((x) => Number(x.to_so) < 0).length === 0 && l?.trang_thai !== 'da_lam' && y2?.trang_thai === 'het_hieu_luc'
      && gD.j.dong?.[0]?.da_lam_lai === 0 && lD?.trang_thai === 'het_han',
    `${moTa(g)} · ${moTa(huyDon)} · ${moTa(d)} · ${l?.trang_thai} · ${y2?.trang_thai} · ${gD.j.dong?.[0]?.da_lam_lai} · ${lD?.trang_thai}`);
    const sauHuy = await lamLai('nv', OD.id, [{ dong_id: dD.id, so_ly: 1, ly_do: 'lam_do' }]);
    k('E10b đơn đã huỷ → làm lại 409 DON_DA_HUY, không lượt mới; GET báo không làm lại được', la(sauHuy, 409, 'DON_DA_HUY') && gD.j.don?.lam_lai_duoc === false
      && (await so('SELECT COUNT(*) FROM kho_lam_lai WHERE don_hang_id = ?', [OD.id])) === 1, moTa(sauHuy));
    await hanMuc(1000000);
  });

  await chay('E10c', async () => {
    datGio(`${HOM_NAY}T11:45:00`);
    await hanMuc(1000);   // 1 ly cam 2.000 > 1.000 → phải gửi duyệt
    const OM = await banTM([mon(CAM, 1)]);
    const dM = await goc_(OM.id, CAM);
    const g = await lamLai('nv2', OM.id, [{ dong_id: dM.id, so_ly: 1, ly_do: 'lam_do' }], { nguoi_duyet: ten.ql });
    const yc = await mot("SELECT * FROM pos_yeu_cau WHERE loai = 'lam_lai' AND doi_tuong_id = ?", [g.j.lam_lai?.id]);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [CAM.id]);   // món bị tắt TRONG LÚC chờ duyệt
    const cam0 = await tonNL(NL.cam), soPhieu0 = (await phieuLL()).length;
    const d = await goi('ql', 'POST', `/pos/viec/yeu-cau/${yc?.id}/duyet`, { pin_duyet: PD.ql });
    await ghiDb('UPDATE pos_products SET is_active = 1 WHERE id = ?', [CAM.id]);
    const l = await mot('SELECT * FROM kho_lam_lai WHERE id = ?', [g.j.lam_lai?.id]);
    const y2 = await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [yc?.id]);
    const gM = await docDon('nv', OM.id);
    k('E10c món bị TẮT trong lúc chờ duyệt → duyệt 409 HET_HIEU_LUC "không còn bán" (không trừ thiếu mà vẫn in): không trừ kho, không phiếu, không lệnh in;'
      + ' lượt không "đã làm", yêu cầu hết hiệu lực, thôi giữ số ly', la(g, 200) && g.j.lam_lai?.trang_thai === 'cho_duyet' && la(d, 409, 'HET_HIEU_LUC')
      && /không còn bán/.test(d.j.error || '') && gan(await tonNL(NL.cam), cam0) && (await phieuLL()).length === soPhieu0
      && (await lenhCua(OM.id)).filter((x) => Number(x.to_so) < 0).length === 0 && l?.trang_thai !== 'da_lam' && y2?.trang_thai === 'het_hieu_luc'
      && gM.j.dong?.[0]?.da_lam_lai === 0,
    `${moTa(g)} · ${moTa(d)} · ${l?.trang_thai} · ${y2?.trang_thai} · ${gM.j.dong?.[0]?.da_lam_lai}`);
    await hanMuc(1000000);
  });

  await chay('E11', async () => {
    datGio(`${HOM_NAY}T11:50:00`);
    await ghiDb("INSERT OR REPLACE INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio) VALUES ('lam_lai', 'chu', 0, 30, 0)");
    await hanMuc(1000);
    const OK = await banTM([mon(CAM, 1)]);
    const dK = await goc_(OK.id, CAM);
    const g = await docDon('nv2', OK.id);
    const chonQl = await lamLai('nv2', OK.id, [{ dong_id: dK.id, so_ly: 1, ly_do: 'lam_do' }], { nguoi_duyet: ten.ql });
    const chonChu = await lamLai('nv2', OK.id, [{ dong_id: dK.id, so_ly: 1, ly_do: 'lam_do' }], { nguoi_duyet: ten.chu });
    k('E11 Cài đặt việc "Làm lại" = Chỉ chủ quán → danh sách người duyệt CHỈ chủ quán; chọn quản lý → 400 NGUOI_DUYET_SAI (không lượt); chọn chủ → 200 chờ duyệt',
      la(g, 200) && JSON.stringify((g.j.nguoi_duyet || []).map((n) => n.username)) === JSON.stringify([ten.chu]) && la(chonQl, 400, 'NGUOI_DUYET_SAI')
      && la(chonChu, 200) && chonChu.j.lam_lai?.trang_thai === 'cho_duyet' && (await so('SELECT COUNT(*) FROM kho_lam_lai WHERE don_hang_id = ?', [OK.id])) === 1,
    `${JSON.stringify(g.j.nguoi_duyet)} · ${moTa(chonQl)} · ${moTa(chonChu)}`);
    await goi('chu', 'POST', `/pos/viec/yeu-cau/${chonChu.j.yeu_cau_id}/tu-choi`, { ly_do: 'dọn ca thử' });
    await ghiDb("DELETE FROM pos_viec_cai_dat WHERE loai = 'lam_lai'");
    await hanMuc(1000000);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT2] Trạm in bật — 2 lệnh to_so âm, tờ chỉ các ly làm lại, lệnh lỗi không tự in, in lại "LẦN 2", đơn App');
  await chay('B', async () => {
    datGio(`${HOM_NAY}T12:00:00`);
    await hanMuc(1000000);
    await khoaTram.taoKhoa('thu');
    while (await nhanTram()) { /* dọn lệnh cũ (lượt E6) */ }
    await ghiDb("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE trang_thai = 'dang_in'");
    const OT = await banTM([mon(TRA, 3)]);
    const dT = await goc_(OT.id, TRA);
    const r = await lamLai('nv', OT.id, [{ dong_id: dT.id, so_ly: 3, ly_do: 'lam_do' }]);
    const id = r.j.lam_lai?.id;
    ghiSo(r, 'nv', ['lam_do', 3, GIA.traM]);
    const lenh = await lenhCua(OT.id);
    k('B1 trạm bật → 200 tram, không gửi tờ trình duyệt; đúng 2 lệnh pha_che + tem, to_so = −id, lần 1, không "in lại", đang chờ',
      la(r, 200) && r.j.tram === true && !r.j.du_lieu && lenh.length === 2 && JSON.stringify(lenh.map((l) => l.loai).sort()) === '["pha_che","tem"]'
      && lenh.every((l) => Number(l.to_so) === -id && Number(l.lan) === 1 && Number(l.in_lai) === 0 && l.trang_thai === 'cho'), moTa(r));
    const nhan = [await nhanTram(), await nhanTram()].filter(Boolean);
    const lTem = nhan.find((l) => l.loai === 'tem');
    const du = lTem?.du_lieu;
    const tem = P && du ? P.dungBoIn(du.order, du.settings || {}, { nhomTheoMa: du.nhom || {}, loai: ['tem'] })[0]?.trang || [] : [];
    k('B2 trạm nhận: dữ liệu chỉ ly làm lại (Trà ×3) + lam_lai; tờ tem: 3 tem "↻ LÀM LẠI · Làm đổ"', nhan.length === 2 && du?.order?.lam_lai?.id === id
      && du.order.items.length === 1 && Number(du.order.items[0].quantity) === 3 && tem.length === 3 && tem.every((t) => t.dau === '↻ LÀM LẠI · Làm đổ'),
    JSON.stringify(tem.map((t) => t.dau)));
    await HDI.tramXong(lTem?.id, false, 'het_giay');
    const pc = nhan.find((l) => l.loai === 'pha_che');
    await HDI.tramXong(pc?.id, true);
    k('B4a lệnh tem lỗi → KHÔNG tự sinh lệnh mới (vẫn 2 lệnh, tem "loi")', (await lenhCua(OT.id)).length === 2
      && (await mot('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [lTem?.id]))?.trang_thai === 'loi');
    const gui = await HDI.quayGuiIn(OT.id, { loai: ['tem'], inLai: true }, ten.nv);
    const lCa = await nhanTram();
    await HDI.tramXong(lCa?.id, true);
    await nhanTram();
    k('B4b in lại tem CẢ ĐƠN và in xong → lệnh tem làm lại lỗi vẫn "loi" (không bị coi là đã có tờ thay)', (gui.ids || []).length === 1
      && (await mot('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [lTem?.id]))?.trang_thai === 'loi', JSON.stringify(gui));
    const il = await HDI.inLaiLenh(lTem?.id, ten.nv);
    const moi = il.ids?.length ? await mot('SELECT * FROM pos_lenh_in WHERE id = ?', [il.ids[0]]) : null;
    const nhanLai = await nhanTram();
    const temLai = P && nhanLai?.du_lieu ? P.dungBoIn(nhanLai.du_lieu.order, nhanLai.du_lieu.settings || {}, { nhomTheoMa: nhanLai.du_lieu.nhom || {}, loai: ['tem'],
      inLai: true, lan: Math.max(2, Number(nhanLai.so_lan_in) + 1) })[0]?.trang || [] : [];
    k('B4c In lại lệnh tem làm lại → lệnh mới to_so −id, lần 2, "in lại", số lần in đã có = 1 → tờ "IN LẠI · LẦN 2", vẫn LÀM LẠI',
      Number(moi?.to_so) === -id && Number(moi.lan) === 2 && Number(moi.in_lai) === 1 && Number(moi.so_lan_in) === 1 && nhanLai?.id === moi.id
      && temLai.length === 3 && temLai.every((t) => /LẦN 2/.test(t.chuInLai) && t.dau === '↻ LÀM LẠI · Làm đổ'), JSON.stringify({ moi, chu: temLai[0]?.chuInLai }));
    await HDI.tramXong(nhanLai?.id, true);
    // In lại hai lần từ CÙNG lệnh pha chế gốc (lần 1, đã in): lần sau phải là LẦN 3 — không lặp "LẦN 2" theo số lần của lệnh gốc
    const lanIn = [];
    for (const _ of [1, 2]) {
      const x = await HDI.inLaiLenh(pc?.id, ten.nv);
      const nx = await nhanTram();
      await HDI.tramXong(nx?.id, true);
      lanIn.push({ x, nx, chu: P && nx?.du_lieu ? P.dungBoIn(nx.du_lieu.order, nx.du_lieu.settings || {}, { nhomTheoMa: nx.du_lieu.nhom || {}, loai: ['pha_che'],
        inLai: true, lan: Math.max(2, Number(nx.so_lan_in) + 1) })[0]?.trang?.[0] : null });
    }
    k('B4d In lại lệnh pha chế làm lại GỐC hai lần → lần 2 rồi lần 3 (tờ "IN LẠI · LẦN 2" rồi "LẦN 3", vẫn LÀM LẠI), không lặp số lần',
      lanIn.every((t) => (t.x.ids || []).length === 1 && Number(t.nx?.to_so) === -id && t.chu?.inLai === true && /^↻ LÀM LẠI · /.test(t.chu.dai || ''))
      && Number(lanIn[0].nx?.lan) === 2 && Number(lanIn[1].nx?.lan) === 3 && lanIn[0].chu?.lan === 2 && lanIn[1].chu?.lan === 3,
    JSON.stringify(lanIn.map((t) => [t.nx?.lan, t.nx?.so_lan_in, t.chu?.lan])));
    // đơn App (đã Nhận) — liên kết đơn App giả: phiên đã thu + dòng pos_don_app
    const OA = await banTM([mon(CAM, 2)]);
    const dA = await goc_(OA.id, CAM);
    const ph = Number((await ghiDb(`INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, trang_thai, het_han, order_id, luc_chot, nguoi_tao, tao_luc)
      VALUES ('{}', 0, 0, 'qr', 'da_thu', ?, ?, ?, 'app', ?)`, [getNow(), OA.id, getNow(), getNow()])).lastInsertRowid);
    await ghiDb(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, tien_trinh_quay, tao_luc) VALUES (?, '0900000001', ?, 'x', '{}', ?, '', ?)`,
      ['APP-' + ngauNhien().slice(0, 6), ngauNhien(), ph, getNow()]);
    const a5 = await lamLai('nv', OA.id, [{ dong_id: dA.id, so_ly: 1, ly_do: 'pha_nham' }]);
    await ghiDb("UPDATE pos_don_app SET tien_trinh_quay = 'dang_lam' WHERE phien_id = ?", [ph]);
    const a5b = await lamLai('nv', OA.id, [{ dong_id: dA.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(a5b, 'nv', ['pha_nham', 1, GIA.cam]);
    k('A5 đơn App chưa "Nhận" → 409 CHUA_NHAN; đã Nhận → 200 như đơn quầy', la(a5, 409, 'CHUA_NHAN') && la(a5b, 200), `${moTa(a5)} · ${moTa(a5b)}`);
    await ghiDb("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE order_id = ? AND to_so < 0", [OA.id]);
    await nhanTram();
    const app = (await lenhCua(OA.id)).filter((l) => Number(l.to_so) >= 0 && l.nguon === 'app');
    k('B7 đơn App chưa tự in mà đã có lệnh làm lại → trạm VẪN xếp lệnh in đơn App', app.length > 0, JSON.stringify((await lenhCua(OA.id)).map((l) => [l.loai, l.to_so, l.nguon])));
    // Cài đặt in tắt tem → tờ làm lại chỉ phiếu pha chế, cả đường trạm lẫn trình duyệt
    const boInCu = (await mot("SELECT value FROM pos_settings WHERE key = 'invoice_print_set'"))?.value;
    await datCaiDat('invoice_print_set', JSON.stringify({ tem: { bat: false } }));
    const O8 = await banTM([mon(CAM, 3)]);
    const d8 = await goc_(O8.id, CAM);
    const b8 = await lamLai('nv', O8.id, [{ dong_id: d8.id, so_ly: 1, ly_do: 'lam_do' }]);
    ghiSo(b8, 'nv', ['lam_do', 1, GIA.cam]);
    const l8 = (await lenhCua(O8.id)).filter((l) => Number(l.to_so) < 0);
    const tramBat = await inTrinhDuyet('nv', b8.j.lam_lai?.id);
    await khoaTram.thuHoiKhoa();
    const b8b = await lamLai('nv', O8.id, [{ dong_id: d8.id, so_ly: 1, ly_do: 'lam_do' }]);
    ghiSo(b8b, 'nv', ['lam_do', 1, GIA.cam]);
    const in8 = await inTrinhDuyet('nv', b8b.j.lam_lai?.id);
    k('B8 Cài đặt in TẮT tem: trạm bật → chỉ 1 lệnh pha_che; In trình duyệt khi trạm bật → 409 TRAM_DANG_BAT; trạm tắt → chỉ tờ pha chế',
      la(b8, 200) && b8.j.tram === true && b8.j.khong_to === false && l8.length === 1 && l8[0].loai === 'pha_che' && la(tramBat, 409, 'TRAM_DANG_BAT')
      && la(b8b, 200) && !b8b.j.tram && la(in8, 200) && JSON.stringify((in8.j.to || []).map((t) => t.loai)) === '["pha_che"]',
    `${JSON.stringify(l8.map((l) => l.loai))} · ${moTa(tramBat)} · ${moTa(in8)} · ${JSON.stringify(in8.j.to)}`);
    await datCaiDat('invoice_print_set', JSON.stringify({ pha_che: { bat: false }, tem: { bat: false } }));
    const b8c = await lamLai('nv', O8.id, [{ dong_id: d8.id, so_ly: 1, ly_do: 'lam_do' }], {});
    ghiSo(b8c, 'nv', ['lam_do', 1, GIA.cam]);
    const in8c = await inTrinhDuyet('nv', b8c.j.lam_lai?.id);
    await datCaiDat('invoice_print_set', boInCu ?? '{}');
    k('B8c Cài đặt in TẮT cả phiếu pha chế lẫn tem → làm lại vẫn ghi, báo khong_to (quầy nói rõ "không in tờ nào"); In → danh sách tờ rỗng, không lệnh',
      la(b8c, 200) && b8c.j.khong_to === true && la(in8c, 200) && (in8c.j.to || []).length === 0
      && (await lenhCua(O8.id)).filter((l) => Number(l.to_so) === -b8c.j.lam_lai?.id).length === 0, `${moTa(b8c)} · ${JSON.stringify(b8c.j)} · ${JSON.stringify(in8c.j.to)}`);
    // đếm lần in THEO TỪNG LOẠI TỜ như trạm: lượt B1 đã có pha chế lần 1–3 (B4d), tem lần 1–2 (B4c) → in trình duyệt: pha chế LẦN 4, tem LẦN 3
    const inB = await inTrinhDuyet('nv', id);
    k('B8d trạm tắt rồi In trình duyệt lượt đã in ở trạm → mỗi loại tờ tiếp số của CHÍNH nó: pha chế lần 4, tem lần 3 (không nhảy số)',
      la(inB, 200) && JSON.stringify(inB.j.to) === '[{"loai":"pha_che","lan":4,"in_lai":true},{"loai":"tem","lan":3,"in_lai":true}]', `${moTa(inB)} · ${JSON.stringify(inB.j.to)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT7] Huỷ / xoá đơn sau làm lại — phần làm lại KHÔNG về kho; phiếu làm lại không huỷ ở Kho');
  let maXoa = null;
  await chay('G4', async () => {
    datGio(`${HOM_NAY}T13:00:00`);
    const OH = await banTM([mon(CAM, 2)]);
    const dH = await goc_(OH.id, CAM);
    const r = await lamLai('nv', OH.id, [{ dong_id: dH.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(r, 'nv', ['pha_nham', 1, GIA.cam]);
    const cam0 = await tonNL(NL.cam);
    const huy = await goi('chu', 'PUT', `/pos/orders/${OH.id}/cancel`, { reason: 'khách đổi ý (thử)' });
    const pl = await mot('SELECT p.* FROM kho_phieu p JOIN kho_lam_lai l ON l.phieu_id = p.id WHERE l.id = ?', [r.j.lam_lai?.id]);
    k('G4 huỷ đơn → phiếu bán trả 40 g cam (2 ly bán), phần làm lại 20 g KHÔNG về; phiếu làm lại còn "da_duyet"', la(r, 200) && la(huy, 200)
      && gan(await tonNL(NL.cam) - cam0, 40) && pl?.trang_thai === 'da_duyet', `${moTa(huy)} · +${await tonNL(NL.cam) - cam0}`);
    const OB2 = await banTM([mon(CAM, 1)]);
    const dB2 = await goc_(OB2.id, CAM);
    ghiSo(await lamLai('nv', OB2.id, [{ dong_id: dB2.id, so_ly: 1, ly_do: 'pha_nham' }]), 'nv', ['pha_nham', 1, GIA.cam]);
    const c1 = await tonNL(NL.cam);
    imLang(); try { await banHang.huyPhieuBan(db, OB2.id, { doDaPha: 'bo_di', nguoi: ten.chu, luc: getNow(), lyDo: 'thử' }); } finally { noiLai(); }
    k('G4c nhánh "đồ đã pha bỏ đi" → không trả gì, phiếu làm lại còn', gan(await tonNL(NL.cam), c1)
      && (await so("SELECT COUNT(*) FROM kho_phieu WHERE su_co = 'lam_lai' AND trang_thai = 'da_duyet'")) === (await phieuLL()).filter((p) => p.trang_thai === 'da_duyet').length);
    const OX = await banTM([mon(CAM, 1)]);
    const dX = await goc_(OX.id, CAM);
    const rx = await lamLai('nv', OX.id, [{ dong_id: dX.id, so_ly: 1, ly_do: 'doi_y' }]);
    ghiSo(rx, 'nv', ['doi_y', 1, GIA.cam]);
    maXoa = OX.code;
    const xoa = await goi('chu', 'DELETE', `/pos/orders/${OX.id}`);
    const conDong = await mot('SELECT d.ten_mon, l.ma_don FROM kho_lam_lai_dong d JOIN kho_lam_lai l ON l.id = d.lam_lai_id WHERE l.id = ?', [rx.j.lam_lai?.id]);
    k('G4b XOÁ đơn → lượt + dòng còn, mã đơn + tên món (cột chụp) còn', la(xoa, 200) && conDong?.ma_don === OX.code && conDong.ten_mon === dX.product_name, moTa(xoa));
    const pid = pl?.id;
    const h1 = await goi('chu', 'POST', `/pos/kho/phieu/${pid}/huy`, { ly_do: 'thử huỷ' });
    const h2 = await goi('chu', 'POST', `/pos/kho/phieu/${pid}/sua`, { ly_do: 'thử sửa', muc: [{ nguyen_lieu_id: NL.cam, luong: 1 }] });
    k('G5 huỷ / sửa phiếu làm lại ở Kho → 409 PHIEU_LAM_LAI', la(h1, 409, 'PHIEU_LAM_LAI') && la(h2, 409, 'PHIEU_LAM_LAI'), `${moTa(h1)} · ${moTa(h2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT1 · NT8] Đơn giao hàng và đơn sàn — làm lại như đơn quầy, chuyến giao / sổ tiền sàn không đổi');
  await chay('H', async () => {
    datGio(`${HOM_NAY}T14:00:00`);
    const OG = await banTM([mon(CAM, 1)]);
    const dGh = await goc_(OG.id, CAM);
    await ghiDb(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, phi_khach, tao_luc)
      VALUES (?, 'Khách giao', '0900000002', '1 Đường A', 'bike', 'dang_giao', 15000, ?)`, [OG.id, getNow()]);
    const anhG = async () => JSON.stringify([await mot('SELECT * FROM pos_orders WHERE id = ?', [OG.id]), await mot('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [OG.id])]);
    const g0 = await anhG();
    const gGet = await docDon('nv', OG.id);
    const h1 = await lamLai('nv', OG.id, [{ dong_id: dGh.id, so_ly: 1, ly_do: 'lam_do' }]);
    ghiSo(h1, 'nv', ['lam_do', 1, GIA.cam]);
    k('H1 đơn GIAO HÀNG: làm lại được (GET lam_lai_duoc) → 200 đã làm; đơn + chuyến giao (phí, trạng thái) không đổi', gGet.j.don?.lam_lai_duoc === true
      && la(h1, 200) && h1.j.lam_lai?.trang_thai === 'da_lam' && (await anhG()) === g0, moTa(h1));
    const OS = await banTM([mon(CAM, 1)]);
    const dS = await goc_(OS.id, CAM);
    const kenh = Number((await ghiDb("INSERT INTO pos_kenh (ten, tien_to, mau, bat, luc_tao) VALUES ('Sàn LL1', 'LL1', '#000000', 1, ?)", [getNow()])).lastInsertRowid);
    await ghiDb(`INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, tong_gia_kenh, phi_pn, thue_pn, phi, thue, du_kien_ve, luc)
      VALUES (?, ?, 'SAN-1', 'san1', 30000, 2000, 0, 6000, 0, 24000, ?)`, [OS.id, kenh, getNow()]);
    const anhS = async () => JSON.stringify([await mot('SELECT * FROM pos_orders WHERE id = ?', [OS.id]), await mot('SELECT * FROM pos_don_kenh WHERE order_id = ?', [OS.id])]);
    const s0 = await anhS();
    const h2 = await lamLai('nv', OS.id, [{ dong_id: dS.id, so_ly: 1, ly_do: 'pha_nham' }]);
    ghiSo(h2, 'nv', ['pha_nham', 1, GIA.cam]);
    k('H2 đơn SÀN (KENH-1): làm lại như đơn quầy → 200 đã làm; đơn + sổ tiền sàn (giá kênh, phí, dự kiến về) không đổi', la(h2, 200) && h2.j.lam_lai?.trang_thai === 'da_lam'
      && (await anhS()) === s0, moTa(h2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  await chay('A8', async () => {
    // Q2 (chat duyệt): bill CHƯA THU vẫn làm lại được — luồng hợp lệ phải KHÔNG bị chặn (K5). Quầy nay thu đủ rồi mới in; đơn còn nợ là dữ liệu cũ.
    // Đặt cuối (trước Đối soát): phiếu làm lại của ca này không làm lệch số phiếu các ca trên
    const OCT = await banTM([mon(CAM, 1)]);
    await ghiDb("UPDATE pos_orders SET payment_status = 'pending', debt_amount = total WHERE id = ?", [OCT.id]);
    const dCT = await goc_(OCT.id, CAM);
    const gCT = await docDon('nv', OCT.id);
    const a8 = await lamLai('chu', OCT.id, [{ dong_id: dCT?.id, so_ly: 1, ly_do: 'khac', ghi_chu: 'khách chưa trả' }]);
    ghiSo(a8, 'chu', ['khac', 1, GIA.cam]);
    k('A8 bill CHƯA THU (đơn còn nợ) → GET báo làm lại được; làm lại 200 "đã làm" (không chặn như đơn huỷ)', la(gCT, 200) && gCT.j.don?.lam_lai_duoc === true
      && la(a8, 200) && a8.j.lam_lai?.trang_thai === 'da_lam' && (await mot('SELECT payment_status FROM pos_orders WHERE id = ?', [OCT.id]))?.payment_status === 'pending',
    `${moTa(gCT)} · ${gCT.j.don?.lam_lai_duoc} · ${moTa(a8)}`);
  });

  muc('[NT6] Đối soát — khối Hao hụt (số tay)');
  await chay('F', async () => {
    datGio(`${HOM_NAY}T20:00:00`);
    const r = await goi('chu', 'GET', `/pos/reports/doi-soat/hao-hut?tu=${HOM_NAY}&den=${HOM_NAY}`);
    const ds = await q(`SELECT d.so_ly, d.ly_do, d.gia_von, l.nguoi FROM kho_lam_lai l JOIN kho_lam_lai_dong d ON d.lam_lai_id = l.id WHERE l.trang_thai = 'da_lam'`);
    const soLy = ds.reduce((t, d) => t + Number(d.so_ly), 0);
    const ll = r.j.lam_lai || {};
    // SỐ TÍNH TAY (lượt ĐÃ LÀM ở các ca trên, giá vốn một ly ở GIA):
    //   Pha nhầm 12 ly = C1 Trà L 5.500 + C3b 50 + 10 ly cam (E1, E5b, E6b, E7 ×3, A5b, G4, G4c, H2) 20.000 = 25.550
    //   Làm đổ   10 ly = G1 Trà L 5.500 + G2 Trà M ×2 7.000 + B1 Trà M ×3 10.500 + B8 / B8b / B8c cam ×3 6.000 + H1 cam 2.000 = 31.000
    //   Khách đổi ý 4 ly = C2 cam 2.000 + E4 cam ×2 4.000 + G4b cam 2.000 = 8.000 · Khác 2 ly = C1 cam 2.000 + A8 cam 2.000 = 4.000 · TỔNG 28 ly · 68.550
    const TAY = { pha_nham: [12, 25550], lam_do: [10, 31000], doi_y: [4, 8000], khac: [2, 4000] };
    const gomTay = (khoa) => SO_TAY.reduce((m, d) => { const g = m[d[khoa]] || [0, 0]; m[d[khoa]] = [g[0] + d.so_ly, g[1] + d.gia_von]; return m; }, {});
    const gomMay = (ds, khoa) => Object.fromEntries((ds || []).map((g) => [g[khoa], [g.so_ly, g.gia_von]]));
    const sx = (o) => JSON.stringify(Object.keys(o).sort().map((x) => [x, o[x]]));
    k('F1 Đối soát khớp SỐ TÍNH TAY: tổng 28 ly · 68.550đ, không ly chưa giá; theo lý do đúng từng dòng; sổ tay từng lượt cộng đúng bảng tay',
      la(r, 200) && ll.so_ly === 28 && ll.gia_von === 68550 && ll.chua_gia === 0 && sx(gomMay(ll.theo_ly_do, 'ly_do')) === sx(TAY) && sx(gomTay('ly_do')) === sx(TAY)
      && soLy === 28, `${moTa(r)} · ${ll.so_ly} · ${ll.gia_von} · ${sx(gomMay(ll.theo_ly_do, 'ly_do'))} · tay ${sx(gomTay('ly_do'))}`);
    k('F1c theo NGƯỜI đúng sổ tay (chủ 3 ly 6.000 · nv2 2 ly 4.000 · nv4 3 ly 6.000 · ql2 1 ly 2.000 · nv / nv3 theo người thắng G2); từng ly đủ 28',
      sx(gomMay(ll.theo_nguoi, 'nguoi')) === sx(gomTay('nguoi')) && JSON.stringify(gomTay('nguoi')[ten.chu]) === '[3,6000]'
      && JSON.stringify(gomTay('nguoi')[ten.nv4]) === '[3,6000]' && (ll.dong || []).reduce((t, d) => t + d.so_ly, 0) === 28,
    `${sx(gomMay(ll.theo_nguoi, 'nguoi'))} · tay ${sx(gomTay('nguoi'))}`);
    k('G4d đơn đã XOÁ vẫn hiện trong Đối soát (mã đơn chụp, lý do "Khách đổi ý")', !!maXoa && (ll.dong || []).some((d) => d.ma_don === maXoa && d.ly_do === 'doi_y'), maXoa);
    const choTc = await so("SELECT COALESCE(SUM(d.so_ly), 0) FROM kho_lam_lai l JOIN kho_lam_lai_dong d ON d.lam_lai_id = l.id WHERE l.trang_thai <> 'da_lam'");
    k('F4 lượt chờ duyệt / từ chối / hết hạn KHÔNG đếm (có ' + choTc + ' ly như thế trong sổ)', choTc > 0 && ll.so_ly === soLy);
    const ps = r.j.phat_sinh || [];
    k('F2 phát sinh khác: có "noi_bo", KHÔNG lẫn "lam_lai" / "ban_hang"; kiểm kê = bảng Hao hụt của Kho', ps.some((p) => p.su_co === 'noi_bo')
      && !ps.some((p) => ['lam_lai', 'ban_hang'].includes(p.su_co))
      && JSON.stringify(r.j.kiem_ke) === JSON.stringify(await haoHut.docBang(db, { tu: HOM_NAY, den: HOM_NAY })), JSON.stringify(ps));
    k('F5 "đồ đã pha bỏ đi" của đơn huỷ hiện ở khối Hao hụt (1 đơn)', r.j.do_da_pha_bo?.so_don === 1, JSON.stringify(r.j.do_da_pha_bo));
    const nv = await goi('nv', 'GET', `/pos/reports/doi-soat/hao-hut?tu=${HOM_NAY}&den=${HOM_NAY}`);
    const ngaySai = await goi('chu', 'GET', '/pos/reports/doi-soat/hao-hut?tu=2026-12-18&den=2026-12-17');
    k('F3 nhân viên không có quyền báo cáo → 403; khoảng ngày sai → 400 NGAY_SAI', nv.status === 403 && la(ngaySai, 400, 'NGAY_SAI'), `${moTa(nv)} · ${moTa(ngaySai)}`);
    const homQua = await goi('chu', 'GET', '/pos/reports/doi-soat/hao-hut?tu=2026-12-16&den=2026-12-16');
    k('F1b ngày khác (hôm qua) → 0 ly', la(homQua, 200) && homQua.j.lam_lai?.so_ly === 0, moTa(homQua));
    // F6 khoảng NHIỀU ngày (đặt cuối F: chèn lượt ngày cũ không làm lệch F1–F5): 10.12 NGOÀI · 11.12 = biên đầu (trong) · 14.12 giữa khoảng
    for (const [ngay, soLyC, gv] of [['2026-12-10', 5, 900], ['2026-12-11', 2, 1000], ['2026-12-14', 3, 1500]]) {
      const idC = Number((await ghiDb(`INSERT INTO kho_lam_lai (don_hang_id, ma_don, trang_thai, gia_von, nguoi, luc) VALUES (?, 'CU-${ngay}', 'da_lam', ?, ?, ?)`,
        [O1.id, soLyC * gv, ten.nv, `${ngay}T10:00:00`])).lastInsertRowid);
      await ghiDb("INSERT INTO kho_lam_lai_dong (lam_lai_id, dong_id, ten_mon, so_ly, ly_do, gia_von) VALUES (?, ?, 'Món cũ', ?, 'lam_do', ?)", [idC, d1Cam.id, soLyC, soLyC * gv]);
    }
    const nhieu = await goi('chu', 'GET', `/pos/reports/doi-soat/hao-hut?tu=2026-12-11&den=${HOM_NAY}`);
    const lN = nhieu.j.lam_lai || {};
    k('F6 khoảng 11.12–17.12: hôm nay 28 ly · 68.550 + ngày 11 (biên đầu) 2 ly · 2.000 + ngày 14 3 ly · 4.500 = 33 ly · 75.050; ngày 10 (ngay ngoài) không đếm',
      la(nhieu, 200) && lN.so_ly === 33 && lN.gia_von === 75050 && !(lN.dong || []).some((d) => d.ma_don === 'CU-2026-12-10')
      && ['CU-2026-12-11', 'CU-2026-12-14'].every((m) => (lN.dong || []).some((d) => d.ma_don === m)), `${moTa(nhieu)} · ${lN.so_ly} · ${lN.gia_von}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT2] Lượt làm lúc trạm CHƯA bật, rồi bật trạm — tờ không bị kẹt (luật in 5)');
  await chay('B10', async () => {
    datGio(`${HOM_NAY}T21:00:00`);
    await hanMuc(1000000);
    await khoaTram.thuHoiKhoa();
    const O10 = await banTM([mon(CAM, 3)]);
    const d10 = await goc_(O10.id, CAM);
    const r1 = await lamLai('nv', O10.id, [{ dong_id: d10.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const r2 = await lamLai('nv', O10.id, [{ dong_id: d10.id, so_ly: 1, ly_do: 'lam_do' }]);
    await hanMuc(1);
    const r3 = await lamLai('nv', O10.id, [{ dong_id: d10.id, so_ly: 1, ly_do: 'khac', ghi_chu: 'chờ duyệt' }], { nguoi_duyet: ten.ql });   // lượt CHỜ DUYỆT
    const id1 = r1.j.lam_lai?.id, id2 = r2.j.lam_lai?.id, id3 = r3.j.lam_lai?.id;
    const daInTay = await inTrinhDuyet('nv', id2);   // lượt 2 đã in bằng trình duyệt lúc trạm chưa bật
    await khoaTram.taoKhoa('thu');
    const g = await docDon('nv', O10.id);
    const lt = (id) => (g.j.luot || []).find((l) => l.id === id);
    k('B10a trạm vừa bật: GET đơn báo lượt chưa in chua_in = true, lượt đã in trình duyệt chua_in = false', la(r1, 200) && !r1.j.tram && la(daInTay, 200)
      && lt(id1)?.chua_in === true && lt(id2)?.chua_in === false, JSON.stringify(g.j.luot));
    const dua = await Promise.all([inTrinhDuyet('nv', id1), inTrinhDuyet('nv', id1)]);
    const l1 = (await lenhCua(O10.id)).filter((l) => Number(l.to_so) === -id1);
    k('B10b In lượt chưa in khi trạm bật (hai lần bấm đua) → 200 { tram: true } (ít nhất một), ĐÚNG MỘT bộ lệnh pha_che + tem, lần 1, đang chờ',
      dua.some((x) => la(x, 200) && x.j.tram === true && x.j.khong_to === false) && dua.every((x) => la(x, 200) || la(x, 409, 'TRAM_DANG_BAT'))
      && l1.length === 2 && JSON.stringify(l1.map((l) => l.loai).sort()) === '["pha_che","tem"]' && l1.every((l) => l.trang_thai === 'cho' && Number(l.lan) === 1),
    `${dua.map(moTa).join(' · ')} · ${JSON.stringify(l1.map((l) => [l.loai, l.trang_thai, l.lan]))}`);
    const lai = await inTrinhDuyet('nv', id1);
    const tay = await inTrinhDuyet('nv', id2);
    const choD = await inTrinhDuyet('nv', id3);
    k('B10c đã có lệnh → In lần nữa 409 TRAM_DANG_BAT (in lại ở màn Trạm in); lượt đã in trình duyệt → 409, KHÔNG xếp lệnh chờ mới; lượt CHỜ DUYỆT → 409, không lệnh',
      la(lai, 409, 'TRAM_DANG_BAT') && la(tay, 409, 'TRAM_DANG_BAT') && r3.j.lam_lai?.trang_thai === 'cho_duyet' && la(choD, 409, 'TRAM_DANG_BAT')
      && (await lenhCua(O10.id)).filter((l) => Number(l.to_so) < 0).length === 2 + (daInTay.j.to || []).length
      && !(await lenhCua(O10.id)).some((l) => Number(l.to_so) === -id2 && l.trang_thai === 'cho'), `${moTa(lai)} · ${moTa(tay)} · ${moTa(r3)} · ${moTa(choD)}`);
    await khoaTram.thuHoiKhoa();
  });

  noiLai();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* thư mục tạm */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
