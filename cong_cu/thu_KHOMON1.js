#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-MON-1 — một loại nhóm (pos_nhom_mon), nhóm Topping cố định khoá ở máy chủ, topping ⇔ nhóm Topping ở mọi đường ghi,
 *  một đường lưu món gộp (quyền từng phần, một giao dịch), đơn vị "Bán theo", sắp thứ tự món, % lệch theo nhóm món, bỏ Nhập từ SX,
 *  Kho hai tầng + nút lui ở trên (dò nguồn client).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_KHOMON1.js  [--may-chu <thư mục server>]
 *  Khuôn thu_TOPPING2.js: database.js thật + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò.
 *  Ngưỡng có CẶP ngay dưới / ngay trên (đơn vị 12 / 13 ký tự; lệch 10 % → 10,5 % bắn, 9,5 % không).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/KHO-MON-1/dot_bien.py)
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const GOC_BAN = path.dirname(MAY_CHU);
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khomon1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_km1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_km1_kh_' + ngauNhien();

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
const docTep = (...p) => { try { return fs.readFileSync(path.join(GOC_BAN, ...p), 'utf8'); } catch { return ''; } };
const coTep = (...p) => fs.existsSync(path.join(GOC_BAN, ...p));
const kho = (f) => docTep('client', 'src', 'pages', 'Kho', f);
const js = (x) => JSON.stringify(x);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  datGio('2026-11-30T08:00:00');
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['products', 'orders', 'settings']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_km1', 'manager'], ['nv', 'nv_km1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  // QUYEN-RA-1 (chủ quán duyệt 06.12): sửa món theo quyền mới sua_mon_gia (tách khỏi manage_settings)
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'sua_mon_gia', 1)");
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'sua_mon_gia', 0)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const chuoi = await r.text();
      let j = {}; try { j = JSON.parse(chuoi); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const sp = (id) => mot('SELECT * FROM pos_products WHERE id = ?', [id]);
  const dsTp = async (id) => { try { return JSON.parse((await sp(id))?.topping_cho_mon || '[]').map(Number); } catch { return []; } };
  const lechCo = async () => Number((await mot('SELECT COUNT(*) AS n FROM pos_products WHERE COALESCE(la_topping, 0) <> (CASE WHEN category = ? THEN 1 ELSE 0 END)', ['topping']))?.n ?? -1);
  datGio('2026-11-30T09:00:00');

  console.log('\nTHỬ KHO-MON-1 — món & công thức gọn, nhóm Topping cố định, một nút Lưu, Kho hai tầng');

  // ── Dữ liệu nền ──
  const nhomNL = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm KM1', 1)")).lastInsertRowid);
  const themNL = async (ten, dv = 'kg', hien = 'g', he = 0.001) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, tao_luc)
    VALUES (?, ?, ?, ?, ?, ?, 1000, '2026-11-01T00:00:00')`, [ten, ten.toLowerCase(), nhomNL, dv, hien, he])).lastInsertRowid);
  const nlTra = await themNL('Trà KM1'), nlDuong = await themNL('Đường KM1');
  let soPhieu = 0;
  const phieuNen = async (loai, d) => {
    const id = Number((await ghiDb(`INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc, nguoi_duyet, duyet_luc)
      VALUES (?, ?, 'da_duyet', 'nen', ?, 'nen', ?)`, [loai, `KM1-${++soPhieu}`, getNow(), getNow()])).lastInsertRowid);
    const lo = Number((await ghiDb('INSERT INTO kho_lo (nguyen_lieu_id, san_pham_id, so_luong, han_dung, phieu_id, tao_luc) VALUES (?, ?, ?, NULL, ?, ?)',
      [d.nl ?? null, d.sp ?? null, d.sl, id, getNow()])).lastInsertRowid);
    await ghiDb('INSERT INTO kho_phieu_dong (phieu_id, nguyen_lieu_id, san_pham_id, lo_id, so_luong, loai) VALUES (?, ?, ?, ?, ?, ?)',
      [id, d.nl ?? null, d.sp ?? null, lo, d.sl, d.nl ? 'nhap' : 'thanh_pham']);
  };
  await phieuNen('PN', { nl: nlTra, sl: 1000 });
  await phieuNen('PN', { nl: nlDuong, sl: 1000 });
  const taoMon = async (ten, gia, category = 'tea') => {
    const r = await goi('chu', 'POST', '/pos/products', { name: ten, price: gia, category, unit: 'ly' });
    return r.j.product?.id;
  };
  const congThuc = (id, kieu = 'pha_tai_cho', nl = nlTra) => goi('chu', 'PUT', `/pos/kho/san-pham/${id}`, { kieu, cong_thuc: [{ nguyen_lieu_id: nl, luong: 0.01 }] });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1] Nhóm Topping cố định — khoá ở MÁY CHỦ (gọi thẳng route)');
  await chay('B1', async () => {
    const g = await mot("SELECT * FROM pos_nhom_mon WHERE ma = 'topping'");
    k('B1a bước nâng cấp tạo sẵn nhóm mã "topping" tên "Topping", hai công tắc bật', !!g && g.ten === 'Topping' && Number(g.hien_quay) === 1 && Number(g.hien_app) === 1, js(g));
    const anh = js(await mot("SELECT ma, ten, thu_tu, hien_quay, hien_app FROM pos_nhom_mon WHERE ma = 'topping'"));
    const xoa = await goi('chu', 'DELETE', '/pos/products/nhom/topping');
    k('B1b xoá nhóm Topping → 409 NHOM_CO_DINH (kể cả chủ quán)', la(xoa, 409, 'NHOM_CO_DINH'), moTa(xoa));
    const ten = await goi('chu', 'PUT', '/pos/products/nhom/topping', { ten: 'Đồ thêm' });
    k('B1c đổi tên nhóm Topping → 409 NHOM_CO_DINH', la(ten, 409, 'NHOM_CO_DINH'), moTa(ten));
    const ma = await goi('chu', 'PUT', '/pos/products/nhom/topping', { ma: 'do_them' });
    k('B1d đổi mã nhóm Topping → 409 NHOM_CO_DINH', la(ma, 409, 'NHOM_CO_DINH'), moTa(ma));
    const ctQ = await goi('chu', 'PUT', '/pos/products/nhom/topping', { hien_quay: 0 });
    const ctA = await goi('chu', 'PUT', '/pos/products/nhom/topping', { hien_app: 0 });
    k('B1e tắt "hiện ở quầy" / "hiện trên App" của nhóm Topping → 409 NHOM_CO_DINH (Q2)', la(ctQ, 409, 'NHOM_CO_DINH') && la(ctA, 409, 'NHOM_CO_DINH'), moTa(ctQ) + ' / ' + moTa(ctA));
    k('B1f sau mọi lần bị chặn: nhóm Topping y nguyên', js(await mot("SELECT ma, ten, thu_tu, hien_quay, hien_app FROM pos_nhom_mon WHERE ma = 'topping'")) === anh);
    const dsMa = (await q('SELECT ma FROM pos_nhom_mon ORDER BY thu_tu, id')).map((r) => r.ma);
    const dao = ['topping', ...dsMa.filter((m) => m !== 'topping')];
    const tt = await goi('chu', 'PUT', '/pos/products/nhom-thu-tu', { ma: dao });
    k('B1g thứ tự nhóm Topping VẪN đổi được (lên đầu)', la(tt, 200) && (await q('SELECT ma FROM pos_nhom_mon ORDER BY thu_tu, id'))[0]?.ma === 'topping', moTa(tt));
    await goi('chu', 'PUT', '/pos/products/nhom-thu-tu', { ma: dsMa });
    const x = await goi('chu', 'DELETE', '/pos/products/nhom/tea');
    k('B1h juice / tea vẫn không xoá được (NHOM_GOC) — K5', la(x, 409, 'NHOM_GOC'), moTa(x));
    const tenNhomKhac = await goi('chu', 'POST', '/pos/products/nhom', { ten: 'Cà phê KM1' });
    const doiTen = await goi('chu', 'PUT', `/pos/products/nhom/${tenNhomKhac.j.nhom?.ma}`, { ten: 'Cà phê' });
    k('B1i nhóm thường vẫn đổi tên được — K5', la(doiTen, 200) && doiTen.j.nhom?.ten === 'Cà phê', moTa(doiTen));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2] Topping ⇔ nhóm Topping — mọi đường ghi món');
  const TRA = await taoMon('Trà Sen KM1', 30000, 'tea');
  const TRA2 = await taoMon('Trà Gừng KM1', 30000, 'tea');
  const CAM = await taoMon('Nước Cam KM1', 25000, 'juice');
  for (const m of [TRA, TRA2, CAM]) await congThuc(m);
  let T1, T2;
  await chay('B2', async () => {
    T1 = await taoMon('Trân châu KM1', 5000, 'topping');
    k('B2a POST /products vào nhóm topping → la_topping = 1', Number((await sp(T1))?.la_topping) === 1, js(await sp(T1)));
    T2 = await taoMon('Thạch KM1', 4000, 'tea');
    k('B2b POST vào nhóm thường → la_topping = 0', Number((await sp(T2))?.la_topping) === 0);
    const vao = await goi('chu', 'PUT', `/pos/products/${T2}`, { category: 'topping' });
    k('B2c PUT /products/:id đổi category vào topping → la_topping = 1', la(vao, 200) && Number((await sp(T2))?.la_topping) === 1, moTa(vao));
    const X = await taoMon('Bánh KM1', 10000, 'tea');
    const cu = await goi('chu', 'PUT', `/pos/products/${X}`, { la_topping: 1 });
    k('B2d PUT kiểu cũ { la_topping: 1 } (TOPPING-1) → món sang nhóm topping, cờ 1', la(cu, 200) && (await sp(X))?.category === 'topping' && Number((await sp(X))?.la_topping) === 1, moTa(cu) + ' ' + (await sp(X))?.category);
    const bo = await goi('chu', 'PUT', `/pos/products/${X}`, { la_topping: 0 });
    k('B2e PUT { la_topping: 0 } không kèm nhóm khi đang là topping → 400 CAN_CHON_NHOM, không đổi', la(bo, 400, 'CAN_CHON_NHOM') && Number((await sp(X))?.la_topping) === 1, moTa(bo));
    const ra = await goi('chu', 'PUT', `/pos/products/${X}`, { category: 'tea' });
    k('B2f PUT ra khỏi topping (không món nào dùng) → la_topping = 0, không hỏi', la(ra, 200) && Number((await sp(X))?.la_topping) === 0, moTa(ra));
    const lechCat = await goi('chu', 'PUT', `/pos/products/${X}`, { category: 'tea', la_topping: 1 });
    k('B2g gửi category thường + la_topping 1 → cờ theo NHÓM (0), không lệch', la(lechCat, 200) && Number((await sp(X))?.la_topping) === 0, moTa(lechCat));
    const kMoi = await goi('chu', 'POST', '/pos/kho/mon', { name: 'Hạt é KM1', category: 'topping', price: 3000, unit: 'phần' });
    k('B2h thêm món ở Kho (POST /kho/mon) vào topping → la_topping = 1', la(kMoi, 200) && Number((await sp(kMoi.j.id))?.la_topping) === 1, moTa(kMoi));
    const kSua = await goi('chu', 'PUT', `/pos/kho/mon/${kMoi.j.id}`, { category: 'juice' });
    k('B2i lưu món ở Kho (PUT /kho/mon/:id) ra khỏi topping → la_topping = 0', la(kSua, 200) && Number((await sp(kMoi.j.id))?.la_topping) === 0, moTa(kSua));
    await goi('chu', 'PUT', `/pos/products/${TRA}`, { topping_cho_mon: [T1], ghi_chu_nhanh: ['Ít đá'] });
    const chep = await goi('chu', 'POST', `/pos/products/${TRA}/chep-nhom`, {});
    k('B2j chép nhóm: TRA2 nhận topping, không món nào lệch cờ', la(chep, 200) && js(await dsTp(TRA2)) === js([T1]) && (await lechCo()) === 0, moTa(chep));
    await goi('chu', 'PUT', '/pos/products/price', { sx_product_type: 'tea', sx_product_id: 98765, price: 12000 });
    k('B2k đường cũ /price chèn món SX mới (tea) → la_topping 0; toàn kho không món nào lệch cờ ↔ nhóm', (await lechCo()) === 0, String(await lechCo()));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3] Chuyển topping đang dùng RA khỏi nhóm / món có topping VÀO nhóm — hỏi trước, gỡ cùng giao dịch');
  await chay('B3', async () => {
    await goi('chu', 'PUT', `/pos/products/${CAM}`, { topping_cho_mon: [T1, T2] });
    const truoc = js([await dsTp(TRA), await dsTp(TRA2), await dsTp(CAM)]);
    const l1 = await goi('chu', 'PUT', `/pos/kho/mon/${T1}`, { category: 'tea' });
    // 4 món: TRA (cài tay), TRA2 + Bánh KM1 (chép nhóm tea ở B2j), CAM (cài ngay trên)
    k('B3a lần 1 (chưa xác nhận) → 409 CAN_XAC_NHAN, so_mon 4, đủ 4 tên; KHÔNG ghi gì', la(l1, 409, 'CAN_XAC_NHAN') && l1.j.so_mon === 4
      && ['Trà Sen KM1', 'Trà Gừng KM1', 'Nước Cam KM1', 'Bánh KM1'].every((t) => (l1.j.ten || []).includes(t))
      && (await sp(T1))?.category === 'topping' && js([await dsTp(TRA), await dsTp(TRA2), await dsTp(CAM)]) === truoc, moTa(l1) + ' ' + js(l1.j));
    const l1b = await goi('chu', 'PUT', `/pos/products/${T1}`, { category: 'tea' });
    k('B3b đường cũ PUT /products/:id cũng hỏi (cùng hàm) → 409 CAN_XAC_NHAN', la(l1b, 409, 'CAN_XAC_NHAN'), moTa(l1b));
    const hong = await goi('chu', 'PUT', `/pos/kho/mon/${T1}`, { category: 'tea', xac_nhan_go: true, kieu: 'pha_tai_cho', cong_thuc: [{ thanh_phan_id: T1, luong: 1 }] });
    k('B3c xác nhận nhưng phần sau hỏng (công thức vòng) → 400, KHÔNG đổi gì (gỡ nằm cùng giao dịch)', hong.status === 400
      && (await sp(T1))?.category === 'topping' && js([await dsTp(TRA), await dsTp(TRA2), await dsTp(CAM)]) === truoc, moTa(hong));
    const l2 = await goi('chu', 'PUT', `/pos/kho/mon/${T1}`, { category: 'tea', xac_nhan_go: true });
    k('B3d xác nhận → T1 sang tea, cờ 0; ba món mất T1, CAM giữ T2', la(l2, 200) && (await sp(T1))?.category === 'tea' && Number((await sp(T1))?.la_topping) === 0
      && js(await dsTp(TRA)) === '[]' && js(await dsTp(TRA2)) === '[]' && js(await dsTp(CAM)) === js([T2]), moTa(l2) + ' ' + js([await dsTp(TRA), await dsTp(CAM)]));
    const v1 = await goi('chu', 'PUT', `/pos/kho/mon/${CAM}`, { category: 'topping' });
    k('B3e món thường có danh sách topping VÀO nhóm Topping → 409 CAN_XAC_NHAN, không ghi', la(v1, 409, 'CAN_XAC_NHAN') && (await sp(CAM))?.category === 'juice', moTa(v1));
    const v2 = await goi('chu', 'PUT', `/pos/kho/mon/${CAM}`, { category: 'topping', xac_nhan_go: true });
    k('B3f xác nhận → CAM thành topping, danh sách topping riêng rỗng', la(v2, 200) && Number((await sp(CAM))?.la_topping) === 1 && js(await dsTp(CAM)) === '[]', moTa(v2));
    await goi('chu', 'PUT', `/pos/kho/mon/${CAM}`, { category: 'juice' });
    const gia = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { price: 4500, gia_ban_rieng: 8000 });
    k('B3g topping chỉ đổi giá thêm / giá bán riêng (không đổi nhóm) → 200, không bị hỏi — K5', la(gia, 200) && Number((await sp(T2))?.price) === 4500 && Number((await sp(T2))?.gia_ban_rieng) === 8000, moTa(gia));
    k('B3h sau mọi ca B: không món nào lệch cờ ↔ nhóm', (await lechCo()) === 0);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B5] Màn topping — "Món được thêm topping này" + bán riêng');
  await chay('B5', async () => {
    const r = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { mon_duoc_them: [TRA, TRA2] });
    k('B5a tick TRA, TRA2 từ phía topping → cả hai món có T2', la(r, 200) && (await dsTp(TRA)).includes(T2) && (await dsTp(TRA2)).includes(T2), moTa(r));
    const r2 = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { mon_duoc_them: [TRA] });
    k('B5b bỏ tick TRA2 → TRA2 mất T2, TRA giữ', la(r2, 200) && (await dsTp(TRA)).includes(T2) && !(await dsTp(TRA2)).includes(T2), moTa(r2));
    const ds = await goi('chu', 'GET', '/pos/products');
    const tra = (Array.isArray(ds.j) ? ds.j : []).find((p) => p.id === TRA);
    k('B5c đọc ngược: menu món TRA có T2 (tick ở topping = tick ở món, cùng dữ liệu)', (tra?.topping || []).includes(T2), js(tra?.topping));
    const sai = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { mon_duoc_them: [T1 + 999999] });
    k('B5d tick món không có → 400, không đổi', sai.status === 400 && (await dsTp(TRA)).includes(T2), moTa(sai));
    const T3 = await taoMon('Pudding KM1', 6000, 'topping');
    const tpTick = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { mon_duoc_them: [T3] });
    k('B5e tick một topping khác (topping không có topping) → 400', tpTick.status === 400, moTa(tpTick));
    const kq = await Promise.all([goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { mon_duoc_them: [TRA, TRA2] }), goi('chu', 'PUT', `/pos/kho/mon/${T3}`, { mon_duoc_them: [TRA2] })]);
    k('B5f HAI người cùng bấm (T2 → TRA, TRA2 và T3 → TRA2 song song): TRA2 có CẢ T2 lẫn T3', kq.every((x) => x.status === 200)
      && (await dsTp(TRA2)).includes(T2) && (await dsTp(TRA2)).includes(T3), js([kq.map(moTa), await dsTp(TRA2)]));
    const tat = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { gia_ban_rieng: null });
    k('B5g tắt "Bán riêng" → gia_ban_rieng NULL', la(tat, 200) && (await sp(T2))?.gia_ban_rieng === null, moTa(tat));
    const am = await goi('chu', 'PUT', `/pos/kho/mon/${T2}`, { gia_ban_rieng: 0 });
    k('B5h bật bán riêng mà giá 0 → 400', am.status === 400, moTa(am));
    const mt = await goi('chu', 'PUT', `/pos/kho/mon/${TRA}`, { mon_duoc_them: [TRA2] });
    k('B5i món THƯỜNG gửi mon_duoc_them → 400 (chỉ topping có khối này)', mt.status === 400, moTa(mt));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C2] Lưu MỘT lần — quyền từng phần, một giao dịch, giá qua hàm giá');
  await chay('C2', async () => {
    const truoc = await sp(TRA);
    const ctTruoc = js(await q('SELECT nguyen_lieu_id, luong FROM kho_cong_thuc WHERE san_pham_id = ? ORDER BY id', [TRA]));
    const ql = await goi('ql', 'PUT', `/pos/kho/mon/${TRA}`, { name: 'Trà Sen Mới', price: 35000, kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlDuong, luong: 0.02 }] });
    k('C2a quản lý gửi công thức (kèm tên + giá) → 403 CHI_CHU_QUAN; tên, giá, công thức GIỮ NGUYÊN', la(ql, 403, 'CHI_CHU_QUAN') && (await sp(TRA)).name === truoc.name
      && Number((await sp(TRA)).price) === Number(truoc.price) && js(await q('SELECT nguyen_lieu_id, luong FROM kho_cong_thuc WHERE san_pham_id = ? ORDER BY id', [TRA])) === ctTruoc, moTa(ql));
    for (const [khoa, gt] of [['han_ngay', 3], ['cho_ban_thieu', 1], ['me_ra', 5]]) {
      const r = await goi('ql', 'PUT', `/pos/kho/mon/${TRA}`, { name: 'X', [khoa]: gt });
      k(`C2b quản lý gửi riêng ${khoa} → 403 CHI_CHU_QUAN, tên giữ`, la(r, 403, 'CHI_CHU_QUAN') && (await sp(TRA)).name === truoc.name, moTa(r));
    }
    const ql2 = await goi('ql', 'PUT', `/pos/kho/mon/${TRA}`, { name: 'Trà Sen QL', price: 32000, is_active: 1 });
    k('C2c quản lý gửi tên + giá (không công thức) → 200, đổi đúng — K5', la(ql2, 200) && (await sp(TRA)).name === 'Trà Sen QL' && Number((await sp(TRA)).price) === 32000, moTa(ql2));
    const nv = await goi('nv', 'PUT', `/pos/kho/mon/${TRA}`, { name: 'NV' });
    k('C2d nhân viên (không sua_mon_gia) → 403', nv.status === 403 && (await sp(TRA)).name === 'Trà Sen QL', moTa(nv));
    const du = await goi('chu', 'PUT', `/pos/kho/mon/${TRA}`, { name: 'Trà Sen Đủ', category: 'juice', price: 41000, unit: 'chai', is_active: 1,
      kieu: 'lam_san', cong_thuc: [{ nguyen_lieu_id: nlDuong, luong: 0.03 }], han_ngay: 4, me_ra: 10, me_ghi: '+ 2 L nước',
      topping_cho_mon: [T2], ghi_chu_nhanh: ['Ít ngọt', 'Nóng'] });
    const s = await sp(TRA);
    const ks = await mot('SELECT * FROM kho_san_pham WHERE pos_product_id = ?', [TRA]);
    k('C2e chủ quán lưu đủ → mọi phần đổi đúng (tên, nhóm, giá, đơn vị, kiểu, công thức, hạn, mẻ, topping, ghi chú)', la(du, 200) && s.name === 'Trà Sen Đủ'
      && s.category === 'juice' && Number(s.price) === 41000 && s.unit === 'chai' && ks?.kieu === 'lam_san' && Number(ks?.han_ngay) === 4 && Number(ks?.me_ra) === 10
      && ks?.me_ghi === '+ 2 L nước' && js(await dsTp(TRA)) === js([T2]) && s.ghi_chu_nhanh === js(['Ít ngọt', 'Nóng'])
      && js(await q('SELECT nguyen_lieu_id, luong FROM kho_cong_thuc WHERE san_pham_id = ?', [TRA])) === js([{ nguyen_lieu_id: nlDuong, luong: 0.03 }]), moTa(du) + ' ' + js([s.name, s.category, s.unit, ks?.kieu]));
    for (const g of [-1, 1500.5, '12a']) {
      const r = await goi('chu', 'PUT', `/pos/kho/mon/${TRA}`, { name: 'Sai giá', price: g });
      k(`C2f giá ${js(g)} → 400 GIA_KHONG_HOP_LE, tên KHÔNG đổi`, la(r, 400, 'GIA_KHONG_HOP_LE') && (await sp(TRA)).name === 'Trà Sen Đủ', moTa(r));
    }
    const thieu = await goi('chu', 'PUT', `/pos/kho/mon/${TRA}`, { han_ngay: 5 });
    k('C2g gửi phần công thức mà thiếu kieu / cong_thuc → 400 (không xoá công thức âm thầm)', thieu.status === 400
      && Number((await q('SELECT COUNT(*) AS n FROM kho_cong_thuc WHERE san_pham_id = ?', [TRA]))[0]?.n) === 1, moTa(thieu));
    const SX = await mot("SELECT id FROM pos_products WHERE sx_product_type = 'tea' AND sx_product_id = 98765");
    const gSx = await goi('chu', 'PUT', `/pos/kho/mon/${SX.id}`, { price: 13000 });
    k('C2h giá qua khoá (sx_product_type, sx_product_id) của hàm giá — món SX cũ đổi đúng 13.000', la(gSx, 200) && Number((await sp(SX.id)).price) === 13000, moTa(gSx));
    const mon = await goi('chu', 'POST', '/pos/kho/mon', { name: 'Cà Phê Đen KM1', category: 'tea', price: 20000, unit: 'ly', kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nlTra, luong: 0.02 }] });
    k('C2i chủ quán thêm món mới kèm công thức ở MỘT lần lưu → 200, có kho_san_pham', la(mon, 200) && (await mot('SELECT kieu FROM kho_san_pham WHERE pos_product_id = ?', [mon.j.id]))?.kieu === 'pha_tai_cho', moTa(mon));
    const khongKhoa = Number((await ghiDb("INSERT INTO pos_products (code, name, category, price, is_active) VALUES ('KM1-NULL', 'Món thiếu khoá KM1', 'tea', 5000, 1)")).lastInsertRowid);
    const kk = await goi('chu', 'PUT', `/pos/kho/mon/${khongKhoa}`, { name: 'Món thiếu khoá KM1 mới', price: 7000 });
    k('C2n món thiếu khoá giá (sx_product_type NULL): đổi giá → 409 KHONG_GHI_DUOC_GIA, KHÔNG báo xong, tên không đổi (cùng giao dịch)', la(kk, 409, 'KHONG_GHI_DUOC_GIA')
      && Number((await sp(khongKhoa)).price) === 5000 && (await sp(khongKhoa)).name === 'Món thiếu khoá KM1', moTa(kk));
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [khongKhoa]);
    const monQl = await goi('ql', 'POST', '/pos/kho/mon', { name: 'Món QL KM1', category: 'tea', price: 20000, kieu: 'pha_tai_cho', cong_thuc: [] });
    k('C2j quản lý thêm món kèm phần công thức → 403, không tạo món', la(monQl, 403, 'CHI_CHU_QUAN') && !(await mot("SELECT id FROM pos_products WHERE name = 'Món QL KM1'")), moTa(monQl));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5] Lưu khi dữ liệu cũ có topping / món ĐÃ ẨN — soát lần 1');
  await chay('K5', async () => {
    const T3 = Number((await mot("SELECT id FROM pos_products WHERE name = 'Pudding KM1'"))?.id);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [T2]);
    // Màn Món chỉ gửi danh sách topping khi nó ĐỔI (C2m) — đổi giá không gửi danh sách; luật TOPPING-1 (T05d / T05e) giữ ở máy chủ
    const r = await goi('ql', 'PUT', `/pos/kho/mon/${TRA}`, { price: 41500 });
    k('B5k món có topping ĐÃ ẨN trong danh sách: quản lý đổi giá → 200, giá đổi, danh sách giữ (không chặn oan)', la(r, 200)
      && Number((await sp(TRA)).price) === 41500 && js(await dsTp(TRA)) === js([T2]), moTa(r));
    const r2 = await goi('ql', 'PUT', `/pos/kho/mon/${TRA}`, { topping_cho_mon: [T2] });
    k('B5k2 GỬI danh sách còn topping đã ẩn → 400 TOPPING_KHONG_HOP_LE (luật TOPPING-1 T05e — màn hiện chip "đã ẩn" để bỏ tick)', la(r2, 400, 'TOPPING_KHONG_HOP_LE')
      && /' · đã ẩn'/.test(kho('ToppingMon.jsx')) && /p\.is_active \|\| goc\.topping\.includes\(p\.id\)/.test(kho('SanPham.jsx')), moTa(r2));
    const moi = await goi('ql', 'PUT', `/pos/kho/mon/${CAM}`, { topping_cho_mon: [T2] });
    k('B5n THÊM mới topping đã ẩn vào món → 400 TOPPING_KHONG_HOP_LE (luật TOPPING-1 giữ)', la(moi, 400, 'TOPPING_KHONG_HOP_LE') && js(await dsTp(CAM)) === '[]', moTa(moi));
    await ghiDb('UPDATE pos_products SET is_active = 1 WHERE id = ?', [T2]);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id IN (?, ?)', [TRA2, CAM]);
    const t3 = await goi('ql', 'PUT', `/pos/kho/mon/${T3}`, { price: 6500, mon_duoc_them: [TRA2] });
    k('B5l topping có món ĐÃ ẨN đang dùng: lưu (thân gửi lại danh sách gồm món ẩn) → 200, món ẩn GIỮ topping', la(t3, 200)
      && Number((await sp(T3)).price) === 6500 && (await dsTp(TRA2)).includes(T3), moTa(t3));
    const t3b = await goi('ql', 'PUT', `/pos/kho/mon/${T3}`, { mon_duoc_them: [TRA2, CAM] });
    k('B5m tick MỚI một món đang ẩn từ phía topping → 400, không đổi', t3b.status === 400 && !(await dsTp(CAM)).includes(T3), moTa(t3b));
    await ghiDb('UPDATE pos_products SET is_active = 1 WHERE id IN (?, ?)', [TRA2, CAM]);
    // B4: câu trả App (/api/kh/menu) — món thường mang đúng topping[]; topping không bán riêng không hiện như món; bán riêng: nhom 'topping', nhom_ten 'Topping'
    await congThuc(T3, 'lam_san');
    await congThuc(T2, 'lam_san');   // topping có công thức mới "bán được" — App chỉ đưa topping bán được vào topping[]
    await goi('chu', 'PUT', `/pos/kho/mon/${T3}`, { gia_ban_rieng: 9000 });
    const menu = await goi(null, 'GET', '/kh/menu');
    const ds = menu.j.data || [];
    const tenTra = (await sp(TRA)).name;
    const traApp = ds.find((m) => m.ten === tenTra) || {};
    const t3App = ds.find((m) => m.ten === 'Pudding KM1') || {};
    k('B4a App menu: món thường có topping[] gồm Thạch (T2); Thạch (không bán riêng) không hiện như món; Pudding bán riêng: nhom "topping", nhom_ten "Topping", giá 9.000',
      menu.status === 200 && (traApp.topping || []).some((t) => t.ten === 'Thạch KM1') && !ds.some((m) => m.ten === 'Thạch KM1')
      && t3App.nhom === 'topping' && t3App.nhom_ten === 'Topping' && t3App.gia === 9000, js([traApp.topping, t3App]).slice(0, 300));
  });
  await chay('C2-man', async () => {
    const spx = kho('SanPham.jsx');
    k('C2l lưu xong đặt lại ô theo số máy chủ (setF(oCua(...))) → thanh Lưu tắt; thanh Lưu theo ĐÚNG coDoi (món mới không ghi "có thay đổi" khi chưa gõ)',
      /setF\(oCua\(/.test(spx) && /<ThanhLuu id="kho-mon" coDoi=\{coDoi\}/.test(spx));
    k('C2m màn chỉ gửi phần ĐÃ ĐỔI (đơn vị, tên, công thức…) — dữ liệu cũ (tên trùng, đơn vị dài) không chặn các lần lưu khác', /const khac = /.test(spx)
      && /if \(khac\('unit'\)\)/.test(spx) && /if \(khac\('name'\)\)/.test(spx) && /PHAN_CONG_THUC\.some\(khac\)/.test(spx)
      && /if \(khac\('co_tp'\) \|\| khac\('topping'\)\) b\.topping_cho_mon/.test(spx) && /if \(khac\('mon_duoc_them'\)\) b\.mon_duoc_them/.test(spx));
    // Soát lần 3: gọi THẬT hàm oCua (chung.js, JS thuần) thay vì dò chuỗi — id không còn là topping rơi lúc nạp, topping đã ẩn giữ, món ở nhóm Topping rỗng
    let oCua = null;
    try { oCua = (await import(require('url').pathToFileURL(path.join(GOC_BAN, 'client', 'src', 'pages', 'Kho', 'chung.js')).href)).oCua; } catch { /* chưa có */ }
    const dlGia = { nhom_mon: [{ ma: 'tea', co_dinh: false }, { ma: 'topping', co_dinh: true }],
      san_pham: [{ id: 1, la_topping: 1, is_active: 1 }, { id: 2, la_topping: 0, is_active: 1 }, { id: 3, la_topping: 1, is_active: 0 }, { id: 9, la_topping: 0, is_active: 1, topping_cho_mon: [] }] };
    const chay1 = (sp0) => { try { return oCua(sp0, dlGia); } catch { return {}; } };
    const oThuong = typeof oCua === 'function' ? chay1({ id: 9, category: 'tea', topping_cho_mon: [1, 2, 3, 9, 77] }) : {};
    const oTp = typeof oCua === 'function' ? chay1({ id: 1, category: 'topping', topping_cho_mon: [3] }) : {};
    k('C2o oCua (chạy thật): danh sách [1, 2 (không còn topping), 3 (topping ẩn), 9 (chính nó), 77 (không có)] → [1, 3], co_tp; món nhóm Topping → [] — soát lần 2/3',
      js(oThuong.topping) === '[1,3]' && oThuong.co_tp === true && js(oTp.topping) === '[]' && oTp.co_tp === false, js([oThuong.topping, oTp.topping]));
    k('C2p lưu xong mà tải lại lỗi → vẫn tắt thanh Lưu (chup) và BÁO lỗi tải lại — soát lần 3', /else \{ chup\(f\); baoLoiTu\('tải lại món sau khi lưu'/.test(spx));
    const dinhNghia = ['kho/duong.js', 'kho/tinh.js', 'routes/products.js'].map((f) => (docTep('server', ...f.split('/')).match(/const soKhongAm = \(/g) || []).length);
    k('L1 soKhongAm MỘT định nghĩa (kho/tinh.js) — duong.js + products.js dùng chung (LUAT §2)', js(dinhNghia) === '[0,1,0]', js(dinhNghia));
    // KHO-THE-1 (LUAT §6.8): form thêm / sửa bỏ — "+ Thêm" mở THẺ (thanh lui của thẻ do index.jsx vẽ); NguyenLieu.jsx còn ThanhLui ở Nhóm & nhà cung cấp
    k('D3c thêm / sửa nguyên liệu: "+ Thêm" mở thẻ (moThe(\'moi\')); không tệp nào của Kho còn thanh lùi riêng (KHO-GON-3: một mũi tên ở đầu màn)', /moThe\('moi'/.test(kho('NguyenLieu.jsx')) && !/<ThanhLui\b/.test(kho('NguyenLieu.jsx') + kho('index.jsx')));
    const ton = await goi('ql', 'GET', '/pos/kho/ton');
    k('A3i Tồn kho chỉ vẽ tab nhóm CÓ thành phẩm (như Pha chế) — không tab rỗng (vd nhóm Cà phê KM1 chưa có món làm sẵn)', (ton.j.nhom_cong_thuc || []).length > 0
      && (ton.j.nhom_cong_thuc || []).every((n) => (ton.j.thanh_pham || []).some((m) => m.nhom_id === n.id)), js(ton.j.nhom_cong_thuc));
  });

  muc('[C3] Đơn vị "Bán theo" — danh sách chung trong Cài đặt');
  await chay('C3', async () => {
    const ds = await goi('ql', 'GET', '/pos/kho/san-pham');
    k('C3a GET /kho/san-pham có don_vi_ban = ly · chai · gói · phần (mặc định)', js((ds.j.don_vi_ban || []).slice(0, 4)) === js(['ly', 'chai', 'gói', 'phần']), js(ds.j.don_vi_ban));
    const r = await goi('chu', 'PUT', `/pos/kho/mon/${TRA2}`, { unit: '  Hũ ' });
    const lai = await goi('chu', 'PUT', `/pos/kho/mon/${TRA2}`, { unit: 'hũ' });
    const ds2 = await goi('ql', 'GET', '/pos/kho/san-pham');
    k('C3b "+ Khác" hũ → lưu "hũ" vào danh sách chung MỘT lần (lưu lại không nhân đôi)', la(r, 200) && la(lai, 200) && (await sp(TRA2)).unit === 'hũ'
      && (ds2.j.don_vi_ban || []).filter((x) => x === 'hũ').length === 1, js(ds2.j.don_vi_ban));
    const d12 = await goi('chu', 'PUT', `/pos/kho/mon/${TRA2}`, { unit: 'x'.repeat(12) });
    const d13 = await goi('chu', 'PUT', `/pos/kho/mon/${TRA2}`, { unit: 'y'.repeat(13) });
    const rong = await goi('chu', 'PUT', `/pos/kho/mon/${TRA2}`, { unit: '   ' });
    k('C3c 12 ký tự → 200 · 13 ký tự → 400 DON_VI_KHONG_HOP_LE · rỗng → 400', la(d12, 200) && la(d13, 400, 'DON_VI_KHONG_HOP_LE') && la(rong, 400, 'DON_VI_KHONG_HOP_LE')
      && (await sp(TRA2)).unit === 'x'.repeat(12), [moTa(d12), moTa(d13), moTa(rong)].join(' / '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C4] Sắp thứ tự món trong nhóm');
  await chay('C4', async () => {
    const a = await taoMon('Trà A KM1', 10000, 'juice'), b = await taoMon('Trà B KM1', 10000, 'juice');
    for (const m of [a, b]) await congThuc(m);
    const dsJuice = (await q("SELECT id FROM pos_products WHERE category = 'juice' ORDER BY sort_order, name, id")).map((r) => Number(r.id));
    const moi = [b, a, ...dsJuice.filter((x) => x !== a && x !== b)];
    const r = await goi('ql', 'PUT', '/pos/products/nhom/juice/thu-tu-mon', { id: moi });
    const menu = await goi('ql', 'GET', '/pos/products');
    const thuTu = (Array.isArray(menu.j) ? menu.j : []).filter((p) => p.category === 'juice').map((p) => p.id);
    k('C4a đảo hai món → 200, quầy đọc ra B trước A', la(r, 200) && thuTu.indexOf(b) < thuTu.indexOf(a) && thuTu.indexOf(b) >= 0, moTa(r) + ' ' + js(thuTu));
    const thieu = await goi('ql', 'PUT', '/pos/products/nhom/juice/thu-tu-mon', { id: moi.slice(1) });
    const trung = await goi('ql', 'PUT', '/pos/products/nhom/juice/thu-tu-mon', { id: [...moi, moi[0]] });
    const la1 = await goi('ql', 'PUT', '/pos/products/nhom/juice/thu-tu-mon', { id: [...moi.slice(1), TRA2] });
    k('C4b thiếu / trùng / lẫn món nhóm khác → 400, thứ tự giữ', [thieu, trung, la1].every((x) => x.status === 400)
      && js((await q("SELECT id FROM pos_products WHERE category = 'juice' ORDER BY sort_order, name, id")).map((x) => Number(x.id))) === js(moi), [thieu, trung, la1].map(moTa).join(' / '));
    k('C4c nhân viên sắp thứ tự → 403', (await goi('nv', 'PUT', '/pos/products/nhom/juice/thu-tu-mon', { id: moi })).status === 403);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C6] Tính nguyên liệu pha — công thức đang sửa, phép triển khai của máy chủ');
  await chay('C6', async () => {
    const r = await goi('ql', 'POST', `/pos/kho/san-pham/${TRA2}/trien-khai`, { so_phan: 3, cong_thuc: [{ nguyen_lieu_id: nlDuong, luong: 0.5 }] });
    const d = (r.j.nguyen_lieu || [])[0] || {};
    k('C6a POST trien-khai với công thức CHƯA lưu: 3 × 0,5 kg = 1,5 kg (hiện 1500 g)', la(r, 200) && d.nguyen_lieu_id === nlDuong && Math.abs(d.luong - 1.5) < 1e-9
      && Math.abs(d.luong_hien - 1500) < 1e-6, js(r.j).slice(0, 200));
    const sp0 = await goi('ql', 'POST', '/pos/kho/san-pham/0/trien-khai', { so_phan: 2, cong_thuc: [{ thanh_phan_id: TRA, luong: 1 }] });
    k('C6b món mới (id 0) dùng món làm sẵn làm thành phần → triển khai ra nguyên liệu của món đó (2 × 0,03 Đường)', la(sp0, 200)
      && Math.abs(((sp0.j.nguyen_lieu || []).find((x) => x.nguyen_lieu_id === nlDuong) || {}).luong - 0.06) < 1e-9, js(sp0.j).slice(0, 200));
    const g = await goi('ql', 'GET', `/pos/kho/san-pham/${TRA}/trien-khai?so_phan=2`);
    k('C6c GET cũ vẫn chạy (K5)', la(g, 200) && (g.j.nguyen_lieu || []).length === 1, moTa(g));
    const chung = kho('chung.js');
    const src = (chung.match(/^export const hienLuong = (.*);$/m) || [])[1];
    let hl = () => 'CHƯA CÓ';
    try { const f = new Function('so', 'return ' + src)((x) => String(x)); if (typeof f === 'function') hl = f; } catch { /* chưa có */ }
    k('C6d hienLuong (KHO-DON-VI-2 A1: giữ đơn vị hiện, không đổi lên kg / lít): 999 g → "999 g", 1000 g → "1000 g", 1500 ml → "1500 ml", 2 kg → "2 kg"', hl(999, 'g') === '999 g' && hl(1000, 'g') === '1000 g'
      && hl(1500, 'ml') === '1500 ml' && hl(2, 'kg') === '2 kg', js([hl(999, 'g'), hl(1000, 'g'), hl(1500, 'ml')]));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1/A3] Một loại nhóm + % lệch theo nhóm món');
  await chay('A', async () => {
    const ds = await goi('ql', 'GET', '/pos/kho/san-pham');
    const nhom = await goi('ql', 'GET', '/pos/products/nhom');
    k('A1a GET /kho/san-pham trả nhom_mon = đúng danh sách /products/nhom (mã, thứ tự)', js((ds.j.nhom_mon || []).map((n) => n.ma)) === js((nhom.j.data || []).map((n) => n.ma)) && (ds.j.nhom_mon || []).length > 2,
      js((ds.j.nhom_mon || []).map((n) => n.ma)));
    k('A1b nhóm Topping đánh dấu co_dinh', (ds.j.nhom_mon || []).find((n) => n.ma === 'topping')?.co_dinh === true);
    const L = await goi('ql', 'PUT', '/pos/products/nhom/juice', { lech_cho_phep: 10 });
    k('A3a PUT /products/nhom/:ma { lech_cho_phep: 10 } → 200, ghi vào pos_nhom_mon', la(L, 200) && Number((await mot("SELECT lech_cho_phep FROM pos_nhom_mon WHERE ma = 'juice'"))?.lech_cho_phep) === 10, moTa(L));
    const Lt = await goi('ql', 'PUT', '/pos/products/nhom/topping', { lech_cho_phep: 15 });
    k('A3b % lệch của nhóm Topping VẪN đặt được (không phải khoá cố định)', la(Lt, 200), moTa(Lt));
    const dm = await goi('ql', 'GET', '/pos/kho/dinh-muc');
    k('A3c GET /kho/dinh-muc: danh sách nhóm = nhóm món (có ma + lech_cho_phep)', (dm.j.nhom || []).some((n) => n.ma === 'juice' && Number(n.lech_cho_phep) === 10), js(dm.j.nhom).slice(0, 200));
    const LS = await taoMon('Nước làm sẵn KM1', 20000, 'juice');
    await congThuc(LS, 'lam_san');
    const lech = async (thuc, ma) => {
      const p = await goi('ql', 'POST', '/pos/kho/phieu-xuat', { mon: [{ san_pham_id: LS, so_phan: 10 }], ma_gui: ma });
      const r = await goi('ql', 'POST', `/pos/kho/phieu/${p.j.phieu?.id}/ket-qua`, { san_pham_id: LS, so_thuc: thuc });
      return r.status === 200 ? r.j.lech : 'HTTP ' + r.status + ' ' + moTa(p);
    };
    const kq = [await lech(8.95, 'km1-l1'), await lech(9.05, 'km1-l2')];
    k('A3d món ở nhóm Nước ép 10 %: lệch 10,5 % → cảnh báo; 9,5 % → không (ngưỡng đọc theo NHÓM MÓN)', js(kq) === '[true,false]', js(kq));
    const pc = await goi('ql', 'GET', '/pos/kho/pha-che');
    const g = await mot("SELECT id FROM pos_nhom_mon WHERE ma = 'juice'");
    k('A3e Pha chế chia tab theo nhóm món: món LS có nhom_id = id nhóm Nước ép, danh sách nhóm = nhóm món (Q1b)',
      ((pc.j.mon || []).find((m) => m.san_pham_id === LS) || {}).nhom_id === Number(g?.id) && (pc.j.nhom || []).some((n) => Number(n.id) === Number(g?.id) && n.ten), js((pc.j.mon || []).find((m) => m.san_pham_id === LS)).slice(0, 150));
    const ton = await goi('ql', 'GET', '/pos/kho/ton');
    k('A3f Tồn kho thành phẩm chia nhóm theo nhóm món', ((ton.j.thanh_pham || []).find((m) => m.san_pham_id === LS) || {}).nhom_id === Number(g?.id)
      && (ton.j.nhom_cong_thuc || []).some((n) => Number(n.id) === Number(g?.id)), js((ton.j.thanh_pham || []).find((m) => m.san_pham_id === LS)).slice(0, 150));
    k('A3g bảng cũ kho_nhom_cong_thuc còn nguyên (không xoá)', !!(await mot("SELECT name FROM sqlite_master WHERE name = 'kho_nhom_cong_thuc'")));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NC] Bước nâng cấp 041 trên dữ liệu cũ — chạy hai lần không đổi');
  await chay('NC', async () => {
    let buoc = null;
    try { buoc = require(path.join(MAY_CHU, 'nang_cap', '041_nhom_topping.js')); } catch { /* chưa có */ }
    k('NC0 có bước server/nang_cap/041_nhom_topping.js', !!buoc);
    if (!buoc) return;
    // Dựng lại trạng thái TRƯỚC 041: chưa có nhóm cố định, topping nằm ở juice, một nhóm "Topping" quán tự tạo, nhóm công thức có % lệch.
    await ghiDb("DELETE FROM pos_nhom_mon WHERE ma = 'topping'");
    await ghiDb("UPDATE pos_products SET category = 'juice', la_topping = 0 WHERE category = 'topping'");
    await ghiDb("INSERT INTO pos_nhom_mon (ma, ten, thu_tu, tao_luc) VALUES ('nm_cu', 'topping', 50, '2026-11-01T00:00:00')");
    await ghiDb("INSERT INTO pos_nhom_mon (ma, ten, thu_tu, tao_luc) VALUES ('nm_ct', 'Trà thảo mộc', 51, '2026-11-01T00:00:00')");
    await ghiDb("INSERT INTO pos_nhom_mon (ma, ten, thu_tu, tao_luc) VALUES ('nm_ten', 'Sữa hạt', 52, '2026-11-01T00:00:00')");
    const o1 = await taoMon('Topping cũ 1 KM1', 5000, 'juice'), o2 = await taoMon('Topping cũ 2 KM1', 5000, 'nm_cu');
    await ghiDb('UPDATE pos_products SET la_topping = 1 WHERE id IN (?, ?)', [o1, o2]);
    const nA = Number((await ghiDb("INSERT INTO kho_nhom_cong_thuc (ten, thu_tu, lech_cho_phep) VALUES ('CT A', 1, 10)")).lastInsertRowid);
    const nB = Number((await ghiDb("INSERT INTO kho_nhom_cong_thuc (ten, thu_tu, lech_cho_phep) VALUES ('CT B', 2, 30)")).lastInsertRowid);
    await ghiDb("INSERT INTO kho_nhom_cong_thuc (ten, thu_tu, lech_cho_phep) VALUES ('Sữa hạt', 3, 7)");
    const m1 = await taoMon('Trà ct1 KM1', 1000, 'nm_ct'), m2 = await taoMon('Trà ct2 KM1', 1000, 'nm_ct');
    for (const [m, n] of [[m1, nA], [m2, nB]]) await ghiDb("INSERT INTO kho_san_pham (pos_product_id, kieu, nhom_id, sua_luc) VALUES (?, 'lam_san', ?, '2026-11-01T00:00:00')", [m, n]);
    await ghiDb("UPDATE pos_nhom_mon SET lech_cho_phep = NULL WHERE ma IN ('nm_ct', 'nm_ten')");
    const chayBuoc = async () => {
      const tx = await db.beginTransaction();
      try { await buoc.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); throw e; }
    };
    await chayBuoc();
    const g = await mot("SELECT * FROM pos_nhom_mon WHERE ma = 'topping'");
    k('NC1 nhóm cố định "topping" tạo lại', g?.ten === 'Topping', js(g));
    k('NC2 nhóm "topping" quán tự tạo → "Topping (cũ)" (không trùng tên, Q6)', (await mot("SELECT ten FROM pos_nhom_mon WHERE ma = 'nm_cu'"))?.ten === 'Topping (cũ)');
    k('NC3 món la_topping cũ (ở juice và ở nhóm tự tạo) → category topping', (await sp(o1)).category === 'topping' && (await sp(o2)).category === 'topping');
    k('NC4 % lệch chép sang nhóm món: hai nhóm công thức 10 / 30 trong cùng nhóm → 10 (số nhỏ nhất, Q1a)', Number((await mot("SELECT lech_cho_phep FROM pos_nhom_mon WHERE ma = 'nm_ct'"))?.lech_cho_phep) === 10);
    k('NC5 nhóm chưa món nào có % → lấy nhóm công thức TRÙNG TÊN (Sữa hạt 7)', Number((await mot("SELECT lech_cho_phep FROM pos_nhom_mon WHERE ma = 'nm_ten'"))?.lech_cho_phep) === 7);
    k('NC6 có bảng sao lưu pos_products trước khi đổi nhóm', !!(await mot("SELECT name FROM sqlite_master WHERE name = '_sao_luu_041_pos_products'")));
    const chup = async () => js([await q('SELECT ma, ten, thu_tu, hien_quay, hien_app, lech_cho_phep FROM pos_nhom_mon ORDER BY ma'),
      await q('SELECT id, category, la_topping, topping_cho_mon FROM pos_products ORDER BY id')]);
    const lan1 = await chup();
    await chayBuoc();
    k('NC7 chạy lần hai → hai bảng y hệt', (await chup()) === lan1);
    k('NC8 sau 041 không món nào lệch cờ ↔ nhóm', (await lechCo()) === 0);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D2/E] Chưa sẵn sàng bán + bỏ Nhập từ SX');
  await chay('DE', async () => {
    const r = await goi('chu', 'POST', '/pos/kho/nhap-sx', {});
    const la2 = await goi('chu', 'POST', '/pos/kho/duong-khong-co-km1', {});
    k('E1 POST /kho/nhap-sx → như mọi đường lạ của /kho (403 DUONG_LA — đường đã bỏ)', la(r, 403, 'DUONG_LA') && la(la2, 403, 'DUONG_LA'), moTa(r));
    k('E2 server/kho/nhapSx.js và client NhapSx.jsx không còn', !coTep('server', 'kho', 'nhapSx.js') && !coTep('client', 'src', 'pages', 'Kho', 'NhapSx.jsx'));
    const duong = docTep('server', 'kho', 'duong.js');
    k('E3 duong.js không còn nhapSx / multer / nhom-cong-thuc', !/nhapSx|multer|nhom-cong-thuc/.test(duong));
    const ds = kho('DanhSachMon.jsx');
    k('D2a chip "Chưa sẵn sàng bán" lấy /kho/mon-chua-san (số + danh sách máy chủ); lọc = thuộc danh sách đó, màn không tự so kiểu / công thức',
      /\/kho\/mon-chua-san/.test(ds) && /Chưa sẵn sàng bán \$\{chuaSan\.so\}/.test(ds) && /loc !== 'san' \|\| chuaSan\.ids\.has\(p\.id\)/.test(ds)
      && !/kieu\s*[!=]==|chua_dinh_luong/.test(ds));
    k('D2b ChuaSan.jsx bỏ (tab gộp vào chip)', !coTep('client', 'src', 'pages', 'Kho', 'ChuaSan.jsx'));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Màn] dò nguồn client/src/pages/Kho');
  await chay('MAN', async () => {
    const idx = kho('index.jsx');
    const mk = kho('mucKho.js');   // KHO-GON-3: bốn nhóm mục thay hai hàng tab
    const con = (mk.split("ten: 'Món bán', icon")[1] || '').split('].map(')[0];
    const ten = (s) => [...s.matchAll(/ten: '([^']+)'/g)].map((m) => m[1]);
    k('D1a nhóm việc hằng ngày và nhóm Xem kho (KHO-GON-3)', js(ten(mk.split("ten: 'Làm hằng ngày', icon")[1].split("ten: 'Món bán', icon")[0]).filter((x) => x !== 'Xem kho')) === js(['Nhận bàn giao', 'Pha chế', 'Nhận hàng', 'Phát sinh', 'Đặt hàng', 'Kiểm kê cuối ngày', 'Nguyên liệu', 'Thành phẩm', 'Phiếu kho', 'Hao hụt']));
    k('D1b nhóm Món bán và Cài đặt kho (chỉ chủ / quản lý: mục nào cũng có quyền)', js(ten(con).filter((x) => x !== 'Cài đặt kho')) === js(['Món & công thức', 'Giá bán', 'Mức cần giữ', 'Nhà cung cấp', 'Việc cố định', 'Hao hụt cho phép', 'Kiểm hằng ngày', 'In phiếu kho', 'Bán không kiểm kho'])
      && (con.match(/\{ ma: '/g) || []).length === (con.match(/\{ ma: '[^\n]*quyen: /g) || []).length, js(ten(con)));
    const viecIdx = docTep('client', 'src', 'pages', 'Viec', 'index.jsx');   // VIEC-DUYET-1: huy hiệu Việc đi cùng tab Việc hôm nay sang mục Việc
    k('D1c không còn "Nhập từ SX", "Chưa sẵn sàng bán" trong Kho/index.jsx; số phiếu chờ ở dòng Phiếu kho (TrangKho), huy hiệu Việc ở mục Việc', !/Nhập từ SX|Chưa sẵn sàng bán|NhapSx|ChuaSan/.test(idx)
      && /soChoDuyet=\{choDuyet\.length\}/.test(idx) && /soChoDuyet > 0 \? \{ chu: `\$\{soChoDuyet\} chờ duyệt`, xau: true \}/.test(kho('TrangKho.jsx')) && !/soMoi > 0/.test(idx) && /soMoi > 0/.test(viecIdx));
    k('D1d sang mục khác khi còn thay đổi chưa lưu → hỏi bằng hộp chung (diHoacHoi; mũi tên: NutLui; bấm "Kho" trên menu: thử hành vi ở thu_QUANTT1 F7d2)', /const diHoi = \(q\) => diHoacHoi\(\(\) => di\(q\)\);/.test(idx) && /moTab=\{\(m\) => diHoi\(\{ muc: m \}\)\}/.test(idx));
    const spx = kho('SanPham.jsx');
    k('C1a món đang sửa nằm trên đường dẫn (?mon=), mũi tên và tiêu đề do index.jsx vẽ; màn món không tự giữ', /chon=\{mon\}/.test(idx) && /export default function SanPham\(\{ vaiTro, hasPermission, chon, moMon, dong \}\)/.test(spx) && !/useState\(null\);   \/\/ id món/.test(spx));
    k('C1b chưa lưu mà bấm ← → hộp hỏi chung: màn món ghi sổ chưa lưu (ThanhLuu id kho-mon), NutLui hỏi (diHoacHoi); không window.confirm / alert ở các file Kho', /<ThanhLuu id="kho-mon" coDoi=\{coDoi\}/.test(spx) && /onClick=\{\(\) => \(lui \? lui\(\) : diHoacHoi\(ve\)\)\}/.test(docTep('client', 'src', 'components', 'NutLui.jsx'))
      && !['SanPham.jsx', 'DanhSachMon.jsx', 'KhoiCongThuc.jsx', 'ToppingMon.jsx', 'TrangKho.jsx', 'NguyenLieu.jsx', 'index.jsx'].some((f) => /window\.(confirm|alert)\(/.test(kho(f))));
    k('C1c rời / tải lại trang khi có thay đổi → beforeunload (Q4), gắn khi coDoi', /window\.addEventListener\('beforeunload', chan\)/.test(spx) && /if \(!coDoi\) return undefined;/.test(spx));
    k('C1d thanh lùi riêng của Kho đã bỏ hẳn (tệp + luật CSS)', !coTep('client', 'src', 'pages', 'Kho', 'ThanhLui.jsx') && !/kho-lui-chu|kho-duong-dan|kho-thanh-lui/.test(kho('kho.css')));
    k('C2a thanh Lưu chung (ThanhLuu: "Có thay đổi chưa lưu" · Bỏ · Lưu) chỉ hiện khi có thay đổi; MỘT lời gọi /kho/mon', /<ThanhLuu\b/.test(spx) && /useThayDoi/.test(spx)
      && (spx.match(/\/kho\/mon/g) || []).length >= 1 && !/\/products\/price|productsApi\.update|\/kho\/san-pham\/\$\{[^}]*\}`, \{ kieu/.test(spx));
    // 7 ô của khối công thức: 2 chip cách làm (một chỗ kieuNut) · ô số · nút ✕ · hạn · mẻ ra · ghi chú mẻ · cho bán khi thiếu
    const soKhoa = (kho('KhoiCongThuc.jsx').match(/disabled=\{!chuQuan\}/g) || []).length;
    k('C2k màn khoá ĐỦ 7 ô công thức với người không phải chủ quán + dòng "chỉ chủ quán sửa"', /chỉ chủ quán sửa/.test(kho('KhoiCongThuc.jsx')) && soKhoa === 7, `${soKhoa} ô`);
    k('C3a "Bán theo" chip từ don_vi_ban + "+ Khác" (≤ 12 ký tự); món mới mặc định ly, vào Topping đang ly → phần', /Bán theo/.test(spx) && /don_vi_ban/.test(spx)
      && /\+ Khác/.test(spx) && /maxLength=\{12\}/.test(spx) && /'phần'/.test(spx));
    k('C4a không còn ô "Thứ tự" ở màn sửa; danh sách có "Sắp thứ tự" + /thu-tu-mon', !/>Thứ tự</.test(spx) && /Sắp thứ tự/.test(kho('DanhSachMon.jsx')) && /thu-tu-mon/.test(kho('DanhSachMon.jsx')));
    const ct = kho('KhoiCongThuc.jsx');
    k('C5a "Công thức cho 1 {bán theo}", chip Pha khi có đơn / Làm sẵn theo lô, chưa định lượng → "quầy chưa bán được"', /Công thức cho 1/.test(ct) && /Pha khi có đơn/.test(ct)
      && /Làm sẵn theo lô/.test(ct) && /quầy chưa bán được/.test(ct));
    k('C5b "+ Thêm nguyên liệu — gõ tên" gồm món làm sẵn; "Vẫn cho bán khi thiếu nguyên liệu"', /\+ Thêm nguyên liệu — gõ tên/.test(ct) && /Vẫn cho bán khi thiếu nguyên liệu/.test(ct));
    k('C6e tự tính (POST trien-khai, không nút "Tính"), [−] N [+]', /trien-khai/.test(ct) && /method: 'POST'|api\.post/.test(ct) && !/>Tính</.test(ct) && /aria-label="Bớt"/.test(ct) && /aria-label="Thêm"/.test(ct));
    const tp = kho('ToppingMon.jsx');
    k('C7a khối Topping: công tắc "Cho thêm topping", nhắc khi bật chưa tick, "Ghi chú nhanh", nút chép có TÊN nhóm (nhom_ten) và hỏi trước',
      /Cho thêm topping/.test(tp) && /Chưa tick topping nào/.test(tp) && /Ghi chú nhanh/.test(tp) && /Chép topping & ghi chú cho cả nhóm \{/.test(tp) && !/sp\.category\}/.test(tp) && /<HopHoi\b/.test(tp));
    // KHO-TOPPING-HIEN-1 A1b (chủ quán duyệt 06.12): công tắc đổi chữ "Bán riêng như một món" → "Bán riêng trong nhóm Topping"
    k('B5j màn topping: "Giá thêm vào ly (đồng / phần)", "Bán riêng trong nhóm Topping", "Món được thêm topping này"', /Giá thêm vào ly \(đồng \/ phần\)/.test(spx + tp)
      && /Bán riêng trong nhóm Topping/.test(tp) && !/Bán riêng như một món/.test(tp) && /Món được thêm topping này/.test(tp));
    const dsm = kho('DanhSachMon.jsx');
    k('A2a danh sách: "+ Nhóm mới" (POST /products/nhom), ✎ đổi tên (PUT /products/nhom/), ↑ ↓ nhóm (/products/nhom-thu-tu)', /\+ Nhóm mới/.test(dsm)
      && /\/products\/nhom'/.test(dsm) && /\/products\/nhom\/\$\{/.test(dsm) && /\/products\/nhom-thu-tu/.test(dsm));
    k('A2b ô chọn nhóm của món có "+ Tạo nhóm mới…"', /\+ Tạo nhóm mới…/.test(spx));
    k('A1c danh sách xếp theo nhom_mon (category), "Chưa xếp nhóm" cuối; không còn nhom_id công thức', /nhom_mon/.test(dsm) && /Chưa xếp nhóm/.test(dsm) && !/nhom_id/.test(dsm + spx));
    k('A3h Định mức sửa % lệch qua PUT /products/nhom/:ma (không còn /kho/nhom-cong-thuc)', /\/products\/nhom\/\$\{/.test(kho('DinhMuc.jsx')) && !/nhom-cong-thuc/.test(kho('DinhMuc.jsx')));
    k('D3a XemPhieu và Nguyên liệu không có nút "Quay lại" / "Xong" / "← …" riêng', !/>Quay lại<|>\s*← /.test(kho('XemPhieu.jsx')) && !/>Xong<|>\s*← /.test(kho('NguyenLieu.jsx')));
    k('D3b index.jsx: một NutLui cho mọi màn con, đích = lớp màn ngay dưới', (idx.match(/<NutLui\b/g) || []).length === 1 && /<NutLui den=\{cha\.duong\}/.test(idx));
  });

  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
