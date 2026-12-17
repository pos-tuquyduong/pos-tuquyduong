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
    const khongMa = await goi('nv', 'POST', '/pos/kho/lam-lai', { order_id: O1.id, dong: [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'pha_nham' }] });
    k('A3 số ly 0 / 1,5 · dòng topping · dòng đơn khác → 400 DONG_SAI; thiếu ma_gui → 400 MA_GUI_SAI; không lượt nào ghi',
      sai.every((x) => la(x, 400, 'DONG_SAI')) && la(khongMa, 400, 'MA_GUI_SAI') && (await so('SELECT COUNT(*) FROM kho_lam_lai')) === 0,
    `${sai.map(moTa).join(' · ')} · ${moTa(khongMa)}`);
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
    const du = r.j.du_lieu;
    k('B6a trạm chưa bật → không lệnh in; trả dữ liệu tờ = chỉ các ly làm lại (Trà 1 + Nếp 1 + Cam 1) kèm lam_lai (người, lý do)',
      la(r, 200) && !r.j.tram && (await lenhCua(O1.id)).length === 0 && du?.order?.items?.length === 3 && du.order.lam_lai?.nguoi === ten.nv
      && du.order.items.every((i) => Number(i.quantity) === 1), JSON.stringify(du?.order?.items?.map((i) => [i.product_name, i.quantity])));
    if (!P || !du) { k('B6b dựng tờ bằng utils/inPhieu', false, 'thiếu dữ liệu'); return; }
    const viec = P.dungBoIn(du.order, du.settings || {}, { nhomTheoMa: du.nhom || {}, loai: ['pha_che', 'tem'] });
    const pc = viec.find((v) => v.loai === 'pha_che')?.trang[0];
    const tem = viec.find((v) => v.loai === 'tem')?.trang || [];
    k('B6b phiếu pha chế "LÀM LẠI · <mã>", giờ 09:10, dòng ghi lý do, chân "Không thu thêm tiền · <người>"; 2 tem "LÀM LẠI · Pha nhầm" / "LÀM LẠI · rơi ly"',
      /^LÀM LẠI · /.test(pc?.ma || '') && pc.gio === '09:10' && pc.dong.length === 2 && pc.dong.some((d) => /Pha nhầm/.test(d.ghiChu)) && pc.dong.some((d) => /rơi ly/.test(d.ghiChu))
      && /Không thu thêm tiền/.test(pc.chan || '') && pc.chan.includes(ten.nv) && tem.length === 2 && tem.some((t) => t.dau === 'LÀM LẠI · Pha nhầm')
      && tem.some((t) => t.dau === 'LÀM LẠI · rơi ly') && tem.every((t) => t.gio === '09:10'), JSON.stringify({ pc, tem: tem.map((t) => t.dau) }));
  });

  await chay('G', async () => {
    const dong = [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'lam_do' }];
    const ma = maGui();
    const r1 = await goi('nv', 'POST', '/pos/kho/lam-lai', { order_id: O1.id, dong, ma_gui: ma });
    const r2 = await goi('nv', 'POST', '/pos/kho/lam-lai', { order_id: O1.id, dong, ma_gui: ma });
    k('G1 bấm 2 lần cùng mã lượt → MỘT lượt, MỘT phiếu (lần 2 trả lại kết quả lần 1)', la(r1, 200) && la(r2, 200) && r1.j.lam_lai?.id === r2.j.lam_lai?.id
      && (await so('SELECT COUNT(*) FROM kho_lam_lai')) === 2 && (await phieuLL()).length === 2, `${moTa(r1)} · ${moTa(r2)}`);
    const r3 = await lamLai('nv', O1.id, [{ dong_id: d1Tra?.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const g = await docDon('nv', O1.id);
    k('G3 dòng 2 ly đã làm lại 2 → xin thêm 1 → 409 VUOT_SO_LY, không ghi; GET hiện đã làm lại 2', la(r3, 409, 'VUOT_SO_LY') && (await so('SELECT COUNT(*) FROM kho_lam_lai')) === 2
      && g.j.dong?.find((d) => d.dong_id === Number(d1Tra.id))?.da_lam_lai === 2, moTa(r3));
    k('G3b GET khi đơn ĐÃ có lượt: nhân viên vẫn KHÔNG nhận giá vốn / hạn mức', la(g, 200) && (g.j.luot || []).length >= 2 && !/"gia|han_muc/.test(g.tho), g.tho.slice(0, 200));
    const OG = await banTM([mon(TRA, 2)]);
    const dG = await goc_(OG.id, TRA);
    const [x, y] = await Promise.all([lamLai('nv', OG.id, [{ dong_id: dG.id, so_ly: 2, ly_do: 'pha_nham' }]), lamLai('nv3', OG.id, [{ dong_id: dG.id, so_ly: 2, ly_do: 'lam_do' }])]);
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
    k('C2 công tắc bật → 200, KHÔNG phiếu, tồn không đổi, lượt bo_qua_kho = 1, giá vốn 2.000 vẫn ghi (đếm hạn mức)', la(r, 200) && (await phieuLL()).length === soPhieu0
      && gan(await tonNL(NL.cam), cam0) && Number(l?.bo_qua_kho) === 1 && Number(l?.gia_von) === 2000, moTa(r));
    const dHiem = await goc_(OC.id, HIEM), dThieu = await goc_(OT.id, THIEU);
    const c3 = await lamLai('nv', OC.id, [{ dong_id: dHiem.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const c3b = await lamLai('nv', OT.id, [{ dong_id: dThieu.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('C3 hết nguyên liệu (đã bán hết phần hiếm) → 400 THIEU_NGUYEN_LIEU, không lượt; món "bán khi thiếu" → 200', la(c3, 400, 'THIEU_NGUYEN_LIEU') && la(c3b, 200)
      && (await so('SELECT COUNT(*) FROM kho_lam_lai_dong WHERE dong_id = ?', [dHiem.id])) === 0, `${moTa(c3)} · ${moTa(c3b)}`);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [CAM.id]);
    const c4 = await lamLai('nv', OC.id, [{ dong_id: dCam.id, so_ly: 1, ly_do: 'pha_nham' }]);
    await ghiDb('UPDATE pos_products SET is_active = 1 WHERE id = ?', [CAM.id]);
    k('C4 món đã ngừng bán → 409 MON_KHONG_CON_BAN (không lượt "trừ 0" mà vẫn in)', la(c4, 409, 'MON_KHONG_CON_BAN'), moTa(c4));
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
    await hanMuc(1999);
    const e1b = await lamLai('nv3', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('E1b ngay trên ngưỡng: hạn mức 1.999, lượt 2.000 (người chưa dùng gì) → 409 VUOT_HAN_MUC', la(e1b, 409, 'VUOT_HAN_MUC'), moTa(e1b));
    await hanMuc(1000000);
    const e3 = await lamLai('nv3', OE.id, [{ dong_id: dKG.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('E3 món có nguyên liệu chưa có giá → coi như vượt (409 VUOT_HAN_MUC) dù hạn mức 1.000.000', la(e3, 409, 'VUOT_HAN_MUC'), moTa(e3));
    await hanMuc(1999);
    const e4 = await lamLai('chu', OE.id, [{ dong_id: dE.id, so_ly: 2, ly_do: 'doi_y' }]);
    k('E4 chủ quán không qua hạn mức (4.000 > 1.999) → 200 đã làm', la(e4, 200) && e4.j.lam_lai?.trang_thai === 'da_lam', moTa(e4));
    await hanMuc(3000);
    const ps = await goi('nv3', 'POST', '/pos/kho/phieu-phat-sinh', { su_co: 'noi_bo', muc: [{ nguyen_lieu_id: NL.cam, luong: 15 }], ma_gui: maGui() });
    const e5 = await lamLai('nv3', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    k('E5 hạn mức CHUNG: phiếu nội bộ 1.500 rồi làm lại 2.000 (> 3.000) → 409 VUOT_HAN_MUC', la(ps, 200) && la(e5, 409, 'VUOT_HAN_MUC'), `${moTa(ps)} · ${moTa(e5)}`);
    const dc = await goi('ql', 'POST', '/pos/kho/phieu-phat-sinh', { su_co: 'noi_bo', muc: [{ nguyen_lieu_id: NL.cam, luong: 15 }], ma_gui: maGui() });
    const e5b = await lamLai('ql2', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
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
    const sai = await goi('ql2', 'POST', `/pos/viec/yeu-cau/${ycE2?.id}/duyet`, { mat_khau: MK.ql2 });
    const tuChoiSai = await goi('ql2', 'POST', `/pos/viec/yeu-cau/${ycE2?.id}/tu-choi`, { ly_do: 'không' });
    k('E6a quản lý không được chọn: duyệt / từ chối → 403 NGUOI_DUYET_KHAC, yêu cầu vẫn chờ', la(sai, 403, 'NGUOI_DUYET_KHAC') && la(tuChoiSai, 403, 'NGUOI_DUYET_KHAC')
      && (await mot('SELECT trang_thai FROM pos_yeu_cau WHERE id = ?', [ycE2?.id]))?.trang_thai === 'cho', `${moTa(sai)} · ${moTa(tuChoiSai)}`);
    const cam0 = await tonNL(NL.cam);
    datGio(`${HOM_NAY}T10:05:00`);
    const ok = await goi('ql', 'POST', `/pos/viec/yeu-cau/${ycE2?.id}/duyet`, { mat_khau: MK.ql });
    const l = await mot('SELECT * FROM kho_lam_lai WHERE id = ?', [luotE2]);
    const lenh = await lenhCua(OE.id);
    k('E6b người được chọn duyệt → lượt đã làm (người duyệt ghi), trừ 20 g cam, phiếu lam_lai, 2 lệnh in to_so = −id', la(ok, 200) && l?.trang_thai === 'da_lam'
      && l.nguoi_duyet === ten.ql && gan(cam0 - await tonNL(NL.cam), 20) && !!l.phieu_id && lenh.length === 2 && lenh.every((x) => Number(x.to_so) === -luotE2),
      `${moTa(ok)} · ${l?.trang_thai} · ${l?.nguoi_duyet} · cam −${cam0 - await tonNL(NL.cam)} · phiếu ${l?.phieu_id} · ${lenh.map((x) => `${x.loai}/${x.to_so}`).join(',')}`);
  });

  await chay('E7', async () => {
    datGio(`${HOM_NAY}T11:00:00`);
    await hanMuc(2000);   // nv4: 2.000 trong mức, lượt thứ hai vượt
    await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const da0 = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    const g = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }], { nguoi_duyet: ten.chu });
    const yc = await mot("SELECT * FROM pos_yeu_cau WHERE loai = 'lam_lai' AND doi_tuong_id = ?", [g.j.lam_lai?.id]);
    const daCho = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    const tc = await goi('chu', 'POST', `/pos/viec/yeu-cau/${yc?.id}/tu-choi`, { ly_do: 'không cần' });
    const daSau = (await docDon('nv', OE.id)).j.dong?.find((d) => d.dong_id === Number(dE.id))?.da_lam_lai;
    await hanMuc(4000);
    const lai = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);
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
    const sau = await lamLai('nv4', OE.id, [{ dong_id: dE.id, so_ly: 1, ly_do: 'pha_nham' }]);   // 4.000 + 2.000 ≤ 6.000 chỉ khi lượt hết hạn thôi tính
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
    const d = await goi('ql', 'POST', `/pos/viec/yeu-cau/${yc?.id}/duyet`, { mat_khau: MK.ql });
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
    const lenh = await lenhCua(OT.id);
    k('B1 trạm bật → 200 tram, không gửi tờ trình duyệt; đúng 2 lệnh pha_che + tem, to_so = −id, lần 1, không "in lại", đang chờ',
      la(r, 200) && r.j.tram === true && !r.j.du_lieu && lenh.length === 2 && JSON.stringify(lenh.map((l) => l.loai).sort()) === '["pha_che","tem"]'
      && lenh.every((l) => Number(l.to_so) === -id && Number(l.lan) === 1 && Number(l.in_lai) === 0 && l.trang_thai === 'cho'), moTa(r));
    const nhan = [await nhanTram(), await nhanTram()].filter(Boolean);
    const lTem = nhan.find((l) => l.loai === 'tem');
    const du = lTem?.du_lieu;
    const tem = P && du ? P.dungBoIn(du.order, du.settings || {}, { nhomTheoMa: du.nhom || {}, loai: ['tem'] })[0]?.trang || [] : [];
    k('B2 trạm nhận: dữ liệu chỉ ly làm lại (Trà ×3) + lam_lai; tờ tem: 3 tem "LÀM LẠI · Làm đổ"', nhan.length === 2 && du?.order?.lam_lai?.id === id
      && du.order.items.length === 1 && Number(du.order.items[0].quantity) === 3 && tem.length === 3 && tem.every((t) => t.dau === 'LÀM LẠI · Làm đổ'),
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
      && temLai.length === 3 && temLai.every((t) => /LẦN 2/.test(t.chuInLai) && t.dau === 'LÀM LẠI · Làm đổ'), JSON.stringify({ moi, chu: temLai[0]?.chuInLai }));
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
    k('A5 đơn App chưa "Nhận" → 409 CHUA_NHAN; đã Nhận → 200 như đơn quầy', la(a5, 409, 'CHUA_NHAN') && la(a5b, 200), `${moTa(a5)} · ${moTa(a5b)}`);
    await ghiDb("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE order_id = ? AND to_so < 0", [OA.id]);
    await nhanTram();
    const app = (await lenhCua(OA.id)).filter((l) => Number(l.to_so) >= 0 && l.nguon === 'app');
    k('B7 đơn App chưa tự in mà đã có lệnh làm lại → trạm VẪN xếp lệnh in đơn App', app.length > 0, JSON.stringify((await lenhCua(OA.id)).map((l) => [l.loai, l.to_so, l.nguon])));
    await khoaTram.thuHoiKhoa();
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT7] Huỷ / xoá đơn sau làm lại — phần làm lại KHÔNG về kho; phiếu làm lại không huỷ ở Kho');
  await chay('G4', async () => {
    datGio(`${HOM_NAY}T13:00:00`);
    const OH = await banTM([mon(CAM, 2)]);
    const dH = await goc_(OH.id, CAM);
    const r = await lamLai('nv', OH.id, [{ dong_id: dH.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const cam0 = await tonNL(NL.cam);
    const huy = await goi('chu', 'PUT', `/pos/orders/${OH.id}/cancel`, { reason: 'khách đổi ý (thử)' });
    const pl = await mot('SELECT p.* FROM kho_phieu p JOIN kho_lam_lai l ON l.phieu_id = p.id WHERE l.id = ?', [r.j.lam_lai?.id]);
    k('G4 huỷ đơn → phiếu bán trả 40 g cam (2 ly bán), phần làm lại 20 g KHÔNG về; phiếu làm lại còn "da_duyet"', la(r, 200) && la(huy, 200)
      && gan(await tonNL(NL.cam) - cam0, 40) && pl?.trang_thai === 'da_duyet', `${moTa(huy)} · +${await tonNL(NL.cam) - cam0}`);
    const OB2 = await banTM([mon(CAM, 1)]);
    const dB2 = await goc_(OB2.id, CAM);
    await lamLai('nv', OB2.id, [{ dong_id: dB2.id, so_ly: 1, ly_do: 'pha_nham' }]);
    const c1 = await tonNL(NL.cam);
    imLang(); try { await banHang.huyPhieuBan(db, OB2.id, { doDaPha: 'bo_di', nguoi: ten.chu, luc: getNow(), lyDo: 'thử' }); } finally { noiLai(); }
    k('G4c nhánh "đồ đã pha bỏ đi" → không trả gì, phiếu làm lại còn', gan(await tonNL(NL.cam), c1)
      && (await so("SELECT COUNT(*) FROM kho_phieu WHERE su_co = 'lam_lai' AND trang_thai = 'da_duyet'")) === (await phieuLL()).filter((p) => p.trang_thai === 'da_duyet').length);
    const OX = await banTM([mon(CAM, 1)]);
    const dX = await goc_(OX.id, CAM);
    const rx = await lamLai('nv', OX.id, [{ dong_id: dX.id, so_ly: 1, ly_do: 'doi_y' }]);
    const xoa = await goi('chu', 'DELETE', `/pos/orders/${OX.id}`);
    const conDong = await mot('SELECT d.ten_mon, l.ma_don FROM kho_lam_lai_dong d JOIN kho_lam_lai l ON l.id = d.lam_lai_id WHERE l.id = ?', [rx.j.lam_lai?.id]);
    k('G4b XOÁ đơn → lượt + dòng còn, mã đơn + tên món (cột chụp) còn', la(xoa, 200) && conDong?.ma_don === OX.code && conDong.ten_mon === dX.product_name, moTa(xoa));
    const pid = pl?.id;
    const h1 = await goi('chu', 'POST', `/pos/kho/phieu/${pid}/huy`, { ly_do: 'thử huỷ' });
    const h2 = await goi('chu', 'POST', `/pos/kho/phieu/${pid}/sua`, { ly_do: 'thử sửa', muc: [{ nguyen_lieu_id: NL.cam, luong: 1 }] });
    k('G5 huỷ / sửa phiếu làm lại ở Kho → 409 PHIEU_LAM_LAI', la(h1, 409, 'PHIEU_LAM_LAI') && la(h2, 409, 'PHIEU_LAM_LAI'), `${moTa(h1)} · ${moTa(h2)}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[NT6] Đối soát — khối Hao hụt (số tay)');
  await chay('F', async () => {
    datGio(`${HOM_NAY}T20:00:00`);
    const r = await goi('chu', 'GET', `/pos/reports/doi-soat/hao-hut?tu=${HOM_NAY}&den=${HOM_NAY}`);
    const ds = await q(`SELECT d.so_ly, d.ly_do, d.gia_von, l.nguoi FROM kho_lam_lai l JOIN kho_lam_lai_dong d ON d.lam_lai_id = l.id WHERE l.trang_thai = 'da_lam'`);
    const soLy = ds.reduce((t, d) => t + Number(d.so_ly), 0);
    const ll = r.j.lam_lai || {};
    const lyDo = (m) => (ll.theo_ly_do || []).find((g) => g.ly_do === m);
    const ng = (n) => (ll.theo_nguoi || []).find((g) => g.nguoi === n);
    // số tay theo các ca trên (đã làm): nv — C1 (Trà L 1 + Cam 1) · G1 (Trà L 1) · G2 (Trà M 2, một trong nv / nv3) · C2 (Cam 1) · C3b (Trà bán thiếu 1) · B1 (Trà M 3) ·
    // A5 (Cam 1) · G4 (Cam 1) · G4c (Cam 1) · G4b (Cam 1) — kiểm theo lý do "Làm đổ": G1 (1) + B1 (3) + G2 nếu nv3 thắng (2)
    k('F1 Đối soát: tổng ly = Σ lượt ĐÃ LÀM; theo lý do / theo người cộng đúng tổng; "Làm đổ" ≥ 4 ly; từng ly đủ', la(r, 200) && ll.so_ly === soLy
      && (ll.theo_ly_do || []).reduce((t, g) => t + g.so_ly, 0) === soLy && (ll.theo_nguoi || []).reduce((t, g) => t + g.so_ly, 0) === soLy
      && lyDo('lam_do')?.so_ly >= 4 && ng(ten.chu)?.so_ly === 2 && ng(ten.chu)?.gia_von === 4000 && (ll.dong || []).reduce((t, d) => t + d.so_ly, 0) === soLy,
    `${moTa(r)} · ${ll.so_ly}/${soLy} · ${JSON.stringify(ll.theo_nguoi)}`);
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
  });

  noiLai();
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* thư mục tạm */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
