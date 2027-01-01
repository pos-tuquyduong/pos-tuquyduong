#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ HAO-HUT-1 — hao hụt cho phép khi kiểm kê tối (ngưỡng % của lượng ĐÃ DÙNG) · bảng Hao hụt quy ra tiền
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_HAOHUT1.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOGON1.js: database.js thật + libsql trên kho TẠM, route thật qua app.listen(0), JWT theo vai trò, TZ=UTC, đồng hồ giả
 *  (`datGio` = giờ Việt Nam). Bán = banHang.truKhoDon thật trong giao dịch thật. Số mong đợi TÍNH TAY (ghi cạnh từng ca).
 *  Mọi nguyên liệu tồn đầu 2.000 g (2 kg) ≠ lượng đã dùng 800 g — đột biến "% trên tồn" lộ ra.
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_haohut1_'));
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
process.env.JWT_SECRET = 'thu_haohut1_' + DateGoc.now();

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
const SO_HH = ['da_dung', 'phan_tram', 'vuot', 'trong_muc', 'moc', 'gia'];

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const { trongGiaoDich } = require(path.join(MAY_CHU, 'routes', 'wallets.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers'));
  const banHang = nap('kho/banHang.js');
  const tinh = nap('kho/tinh.js');
  const haoHut = nap('kho/haoHut.js');
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const nguoi = { chu: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_hh', 'manager'], ['nv', 'nv_hh', 'staff']]) {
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

  console.log('\nTHỬ HAO-HUT-1 — hao hụt cho phép khi kiểm kê tối · bảng Hao hụt');

  // ── Nền (D0 = 20.11): mỗi ca một nguyên liệu riêng, kiểm hằng ngày, tồn đầu 2.000 g ──
  datGio('2026-11-20T08:00:00');
  const nhomNam = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm năm', 1)"))?.lastInsertRowid);
  const themNL = async (ten, { kg = false, nhom = null, gia = null } = {}) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id,
    don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, kiem_hang_ngay, dang_dung, tao_luc) VALUES (?, ?, ?, ?, 'g', ?, ?, 1, 1, '2026-11-01T00:00:00')`,
  [ten, ten.toLowerCase(), nhom, kg ? 'kg' : 'g', kg ? 0.001 : 1, gia]))?.lastInsertRowid);
  const NL = {};
  for (const ten of ['A', 'Ad', 'B', 'Bd', 'U', 'PSx', 'CT', 'BG', 'NH', 'HUY', 'X1', 'X2', 'Bo', 'N', 'N2', 'HC', 'BG2']) NL[ten] = await themNL('NL ' + ten);
  NL.Akg = await themNL('NL Akg', { kg: true });
  NL.Bkg = await themNL('NL Bkg', { kg: true });
  NL.Gn = await themNL('NL Gn', { nhom: nhomNam });
  NL.Gn2 = await themNL('NL Gn2', { nhom: nhomNam });
  NL.Z = await themNL('NL Z', { nhom: nhomNam });
  const nhomKhong = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Nhóm không', 5)"))?.lastInsertRowid);
  NL.G0 = await themNL('NL G0', { nhom: nhomKhong });   // vòng sửa 4: nhóm 0%
  NL.Ckg = await themNL('NL Ckg', { kg: true, gia: 123440 });   // H18: 123.440 đ / kg
  NL.Sua = await themNL('NL Sua', { gia: 12.3457 });   // H18: 12,3457 đ / g
  const laKg = (id) => [NL.Akg, NL.Bkg, NL.Ckg].includes(id);
  const donVi = (id) => (laKg(id) ? 0.001 : 1);   // 1 g theo đơn vị lưu
  let soMa = 0;
  const pn = await goi('ql', 'POST', '/kho/phieu-nhan', { dong: Object.values(NL).map((id) => ({ nguyen_lieu_id: id, luong: 2000 * donVi(id) })), ma_gui: 'pn-nen' });
  const MON = {};
  for (const [ten, id] of Object.entries(NL)) {
    const sp = Number((await ghiDb("INSERT INTO pos_products (code, name, category, price, is_active) VALUES (?, ?, 'drink', 20000, 1)", ['HH' + ten, 'Món ' + ten]))?.lastInsertRowid);
    await goi('chu', 'PUT', `/kho/san-pham/${sp}`, { kieu: ['X1', 'X2'].includes(ten) ? 'lam_san' : 'pha_tai_cho', han_ngay: 30, cong_thuc: [{ nguyen_lieu_id: id, luong: 8 * donVi(id) }] });
    MON[ten] = sp;
  }
  let soDon = 7000;
  const ban = (ten, ly) => trongGiaoDich(async (tx) => {
    const r = await banHang.truKhoDon(tx, { orderId: ++soDon, items: [{ product_id: MON[ten], quantity: ly }], nguoi: 'quay', luc: getNow() });
    return r.loi ? { ...r, huy: true } : r;
  });
  const tonNL = async (id) => Number((await mot(`SELECT COALESCE(SUM(d.so_luong), 0) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [id]))?.n);
  /** Tồn để KIỂM (như kiemKe.tongDong: đã duyệt + chờ duyệt; thành phẩm đã duyệt chỉ dòng có lô). */
  const tonKiem = async (d) => Number((await mot(`SELECT COALESCE(SUM(d.so_luong), 0) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.${d.nguyen_lieu_id ? 'nguyen_lieu_id' : 'san_pham_id'} = ? AND ((p.trang_thai = 'da_duyet' AND p.loai <> 'DH'${d.nguyen_lieu_id ? '' : ' AND d.lo_id IS NOT NULL'})
    OR (p.trang_thai = 'cho_duyet' AND p.loai <> 'DH'))`, [d.nguyen_lieu_id || d.san_pham_id]))?.n);
  /** Gửi kiểm kê tối: mọi dòng = tồn để kiểm, trừ `sua` (khoá NL → lệch theo g; khoá 'sp:<id>' → lệch theo phần). */
  const kiemKe = async (ai, sua = {}, ma = 'kk' + ++soMa, giua = null) => {   // giua: việc chen GIỮA lúc mở màn và lúc chốt (vd bán)
    const r = await goi(ai, 'GET', '/kho/kiem-ke?che_do=kiemke');
    const dong = [];
    for (const d of r.dong || []) {
      const ten = Object.keys(NL).find((t) => NL[t] === d.nguyen_lieu_id);
      const them = d.nguyen_lieu_id ? (sua[ten] || 0) * donVi(d.nguyen_lieu_id) : sua['sp:' + d.san_pham_id] || 0;
      dong.push({ ...(d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id } : { san_pham_id: d.san_pham_id }), thuc: (await tonKiem(d)) + them });
    }
    if (giua) await giua();
    const than = { che_do: 'kiemke', moc: r.moc, moc_luc: r.moc_luc, dong, ma_gui: ma };
    return { kq: await goi(ai, 'POST', '/kho/kiem-ke', than), than };
  };
  const chotCuoi = async () => {
    const c = await mot("SELECT * FROM kho_chot WHERE che_do = 'kiemke' ORDER BY id DESC LIMIT 1");
    let anh = []; try { anh = JSON.parse(c?.anh) || []; } catch { /* hỏng */ }
    return { ...c, anh, dong: (ten) => anh.find((a) => Number(a.nguyen_lieu_id) === NL[ten]) || {} };
  };
  const dbCuoi = () => mot("SELECT chi_tiet, chu_y FROM kho_dien_bien WHERE loai = 'kiem_ke' ORDER BY id DESC LIMIT 1");
  k('Nền: phiếu nhận 2.000 g mỗi nguyên liệu', pn.status === 200 && gan(await tonNL(NL.A), 2000) && gan(await tonNL(NL.Akg), 2), moTa(pn));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] Cài % (PUT /kho/hao-hut — chỉ chủ quán) · đọc "đang áp"');
  const putNV = await goi('nv', 'PUT', '/kho/hao-hut', { mac_dinh: 10 });
  const putQL = await goi('ql', 'PUT', '/kho/hao-hut', { nhom: [{ id: nhomNam, phan_tram: 50 }] });
  k('H19a nhân viên đổi % → 403', putNV.status === 403, moTa(putNV));
  k('H19b quản lý đổi % → 403 (chủ quán 30.11: quản lý chỉ xem)', putQL.status === 403, moTa(putQL));
  for (const [ten, than] of [['101', { mac_dinh: 101 }], ['-1', { mac_dinh: -1 }], ['"abc"', { mac_dinh: 'abc' }], ['true', { mac_dinh: true }],
    ['nhóm 100.5', { nhom: [{ id: nhomNam, phan_tram: 100.5 }] }], ['nguyên liệu -0.1', { nguyen_lieu: [{ id: NL.Z, phan_tram: -0.1 }] }],
    ['nhóm không phải mảng', { nhom: 'abc' }], ['nguyên liệu id 0', { nguyen_lieu: [{ id: 0, phan_tram: 3 }] }]]) {
    const r = await goi('chu', 'PUT', '/kho/hao-hut', than);
    k(`H19c chủ quán gửi ${ten} → 400 CAI_DAT_KHONG_HOP_LE`, r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE', moTa(r));
  }
  const ok100 = await goi('chu', 'PUT', '/kho/hao-hut', { nhom: [{ id: nhomNam, phan_tram: 100 }] });
  const ok5 = await goi('chu', 'PUT', '/kho/hao-hut', { nhom: [{ id: nhomNam, phan_tram: 5 }], nguyen_lieu: [{ id: NL.Z, phan_tram: 0 }, { id: NL.Gn, phan_tram: 9 }] });
  const okNull = await goi('chu', 'PUT', '/kho/hao-hut', { nguyen_lieu: [{ id: NL.Gn, phan_tram: null }] });
  k('H19d chủ quán: 100 · 0 · 5 · null (về theo cấp trên) → 200', [ok100, ok5, okNull].every((r) => r.status === 200), [ok100, ok5, okNull].map(moTa).join(' | '));
  const lo404 = await goi('chu', 'PUT', '/kho/hao-hut', { nguyen_lieu: [{ id: 999999, phan_tram: 3 }] });
  k('H19e nguyên liệu không có → 404', lo404.status === 404, moTa(lo404));
  const nuaChung = await goi('chu', 'PUT', '/kho/hao-hut', { mac_dinh: 9, nhom: [{ id: nhomNam, phan_tram: 50 }], nguyen_lieu: [{ id: 999999, phan_tram: 3 }] });
  const sauNua = await goi('ql', 'GET', '/kho/hao-hut/cai-dat');
  k('H19h một dòng sai (404) → KHÔNG ghi nửa chừng: nhóm vẫn 5, mặc định vẫn trống', nuaChung.status === 404 && sauNua.mac_dinh == null
    && Number((sauNua.nhom || []).find((n) => Number(n.id) === nhomNam)?.phan_tram) === 5, `${moTa(nuaChung)} · ${JSON.stringify(sauNua.nhom)} · md ${sauNua.mac_dinh}`);
  const cd = await goi('ql', 'GET', '/kho/hao-hut/cai-dat');
  const ap = (ten) => (cd.nguyen_lieu || []).find((n) => Number(n.id) === NL[ten]) || {};
  k('H10 chưa cài khoá → mặc định 3 (mac_dinh trống, đang áp 3)', cd.status === 200 && cd.mac_dinh == null && Number(cd.mac_dinh_ap) === 3
    && Number(ap('A').dang_ap) === 3 && ap('A').theo === 'mac_dinh', moTa(cd) + ' ' + JSON.stringify(ap('A')));
  k('H8/H9 "đang áp": Z 0% theo nguyên liệu · Gn (đã về null) 5% theo nhóm · nhóm "Nhóm năm" 5', Number(ap('Z').dang_ap) === 0 && ap('Z').theo === 'nguyen_lieu'
    && Number(ap('Gn').dang_ap) === 5 && ap('Gn').theo === 'nhom' && ap('Gn').rieng == null
    && Number((cd.nhom || []).find((n) => Number(n.id) === nhomNam)?.phan_tram) === 5, JSON.stringify([ap('Z'), ap('Gn')]));
  const cdNV = await goi('nv', 'GET', '/kho/hao-hut/cai-dat');
  k('H19f nhân viên đọc cài đặt % → 403', cdNV.status === 403, moTa(cdNV));
  // vòng sửa 4: 0 = "không cho phép hao hụt" ở CẢ cấp nhóm và cấp mặc định (không bị coi là trống → 3)
  const cai0 = await goi('chu', 'PUT', '/kho/hao-hut', { mac_dinh: 0, nhom: [{ id: nhomKhong, phan_tram: 0 }] });
  const cd0 = await goi('ql', 'GET', '/kho/hao-hut/cai-dat');
  const ap0 = (ten) => (cd0.nguyen_lieu || []).find((n) => Number(n.id) === NL[ten]) || {};
  k('H19i 0% là giá trị thật: mặc định 0 → đang áp 0 (A theo mặc định) · nhóm 0 → G0 đang áp 0 theo nhóm', cai0.status === 200 && cd0.mac_dinh === 0
    && Number(cd0.mac_dinh_ap) === 0 && ap0('A').dang_ap === 0 && ap0('A').theo === 'mac_dinh' && ap0('G0').dang_ap === 0 && ap0('G0').theo === 'nhom',
  `${moTa(cai0)} · ${cd0.mac_dinh}/${cd0.mac_dinh_ap} · ${JSON.stringify([ap0('A'), ap0('G0')])}`);
  await goi('chu', 'PUT', '/kho/hao-hut', { mac_dinh: null });   // về chưa cài (các kỳ sau dùng 3)

  // ═════════════════════════════════════════════════════════════════════════
  muc('[R1] Kiểm kê tối D0 — mọi dòng lệch đều TRONG mức → không báo chủ quán');
  k('H15a chưa từng kiểm kê → mốc trước = 0 (từ lúc có tồn)', typeof haoHut.mocTruoc === 'function' && (await haoHut.mocTruoc(db)).moc === 0, haoHut.loiNap || '');
  datGio('2026-11-20T10:00:00');
  await ban('HC', 25);   // 200 g rồi huỷ đơn — TRƯỚC lần chốt R1 (cận dưới cửa sổ trừ phiếu huỷ, H12h)
  await trongGiaoDich((tx) => banHang.huyPhieuBan(tx, soDon, { nguoi: 'chu', luc: getNow(), lyDo: 'khách huỷ' }));
  for (const t of ['A', 'Ad', 'Akg', 'Gn', 'Bo', 'Ckg', 'Sua']) await ban(t, 100);   // 100 ly × 8 g = 800 g (kg: 0,8)
  const px1 = await goi('ql', 'POST', '/kho/phieu-xuat', { mon: [{ san_pham_id: MON.X1, so_phan: 100 }], ma_gui: 'px1' });
  const px2 = await goi('nv', 'POST', '/kho/phieu-xuat', { mon: [{ san_pham_id: MON.X2, so_phan: 100 }], ma_gui: 'px2' });
  const tt = async (id) => (await mot('SELECT trang_thai FROM kho_phieu WHERE id = ?', [id]))?.trang_thai;
  const idPX1 = Number(px1.phieu?.id ?? px1.id), idPX2 = Number(px2.phieu?.id ?? px2.id);
  k('Nền R1: phiếu xuất X1 đã duyệt (quản lý) · X2 CHỜ duyệt (nhân viên)', (await tt(idPX1)) === 'da_duyet' && (await tt(idPX2)) === 'cho_duyet', `${moTa(px1)} | ${moTa(px2)}`);
  await trongGiaoDich((tx) => banHang.huyPhieuBan(tx, soDon - 2, { doDaPha: 'bo_di', nguoi: 'chu', luc: getNow(), lyDo: 'khách đổi ý' }));   // đơn Bo
  datGio('2026-11-20T21:00:00');
  // 800 × 3% = 24 (tay) · Gn nhóm 5%: 800 × 5% = 40 · kg: 0,8 × 3% = 0,024
  const r1 = await kiemKe('ql', { A: -24, Ad: 24, Akg: -24, Gn: -40, X1: -24, X2: -24, Bo: -24, Ckg: -24, Sua: 10 });
  const c1 = await chotCuoi();
  const db1 = await dbCuoi();
  k('R1 lưu được', r1.kq.status === 200 && !!c1.id, moTa(r1.kq));
  k('H1 thiếu 24 g / đã dùng 800 g, 3% → trong mức (ảnh: vuot false, trong_muc true, da_dung 800, phan_tram 3)', c1.dong('A').vuot === false
    && c1.dong('A').trong_muc === true && gan(c1.dong('A').da_dung, 800) && Number(c1.dong('A').phan_tram) === 3, JSON.stringify(c1.dong('A')));
  k('H3 dư 24 g → trong mức', c1.dong('Ad').vuot === false && c1.dong('Ad').trong_muc === true, JSON.stringify(c1.dong('Ad')));
  k('H5 lưu kg: thiếu 0,024 / đã dùng 0,8 → trong mức', c1.dong('Akg').vuot === false && c1.dong('Akg').trong_muc === true, JSON.stringify(c1.dong('Akg')));
  k('H7a nhóm 5% đè mặc định 3%: thiếu 40 / 800 → trong mức', c1.dong('Gn').vuot === false && Number(c1.dong('Gn').phan_tram) === 5, JSON.stringify(c1.dong('Gn')));
  k('H13b phiếu xuất ĐÃ DUYỆT cộng vào đã dùng (X1 800)', gan(c1.dong('X1').da_dung, 800) && c1.dong('X1').vuot === false, JSON.stringify(c1.dong('X1')));
  k('H13c phiếu xuất CHỜ DUYỆT cộng vào đã dùng (X2 800)', gan(c1.dong('X2').da_dung, 800) && c1.dong('X2').vuot === false, JSON.stringify(c1.dong('X2')));
  k('H13d "đồ đã pha bỏ đi" cộng vào đã dùng (Bo 800)', gan(c1.dong('Bo').da_dung, 800) && c1.dong('Bo').vuot === false, JSON.stringify(c1.dong('Bo')));
  k('B1 chỉ trong mức → diễn biến KHÔNG chú ý', db1 && Number(db1.chu_y) === 0, JSON.stringify(db1));
  k('H24 chi tiết ghi "hao hụt trong mức" + "NL A 24 / 24 g cho phép" + "NL Ad dư 24 / 24 g"', /hao hụt trong mức/.test(db1?.chi_tiet || '')
    && /NL A 24 \/ 24 g cho phép/.test(db1?.chi_tiet || '') && /NL Ad dư 24 \/ 24 g/.test(db1?.chi_tiet || ''), db1?.chi_tiet);
  // vòng sửa 4: nguyên liệu LƯU kg, hiện g (như dữ liệu thật — nhapSx) → chữ đổi ra đơn vị hiện: 0,024 kg = 24 g
  k('H24b đơn vị hiện: "NL Akg 24 / 24 g cho phép" (không phải 0.024 / 0.024 g)', /NL Akg 24 \/ 24 g cho phép/.test(db1?.chi_tiet || ''), db1?.chi_tiet);
  k('H16a tồn sau kiểm = số đếm (A: 2000 − 800 − 24 = 1176, trong mức vẫn chỉnh)', gan(await tonNL(NL.A), 1176), String(await tonNL(NL.A)));
  k('H18a ảnh ghi giá LÚC KIỂM (Ckg 123.440 đ/kg · A chưa có giá → null)', Number(c1.dong('Ckg').gia) === 123440 && 'gia' in c1.dong('A') && c1.dong('A').gia === null,
    JSON.stringify([c1.dong('Ckg').gia, c1.dong('A').gia]));
  k('H23 bấm lại cùng mã gửi → cùng lech + anh như lần đầu', JSON.stringify((await goi('ql', 'POST', '/kho/kiem-ke', r1.than)).lech) === JSON.stringify(r1.kq.lech)
    && Array.isArray(r1.kq.lech) && r1.kq.lech.length > 0);
  const lai = await goi('nv', 'POST', '/kho/kiem-ke', { ...r1.than, ma_gui: 'kk-lai' });
  k('H22 hai người cùng chốt cùng mốc (lần đầu có lệch) → lần hai 409 KHO_DA_KIEM, vẫn MỘT phiếu KK', lai.status === 409 && lai.code === 'KHO_DA_KIEM'
    && Number((await mot("SELECT COUNT(*) AS n FROM kho_phieu WHERE loai = 'KK'"))?.n) === 1, moTa(lai));
  const moc1 = c1.dong('A').moc;
  const mt1 = typeof haoHut.mocTruoc === 'function' ? await haoHut.mocTruoc(db) : {};
  k('H15b mốc trước = mốc ghi trong ảnh lần chốt R1', Number.isInteger(moc1) && mt1.moc === moc1, `${moc1} · ${JSON.stringify(mt1)}`);
  const anhGoc = (await mot('SELECT anh FROM kho_chot WHERE id = ?', [c1.id]))?.anh;
  await ghiDb('UPDATE kho_chot SET anh = ? WHERE id = ?', [JSON.stringify(JSON.parse(anhGoc || '[]').map(({ moc, ...a }) => a)), c1.id]);
  const mtCu = typeof haoHut.mocTruoc === 'function' ? await haoHut.mocTruoc(db) : {};
  const tayCu = Number((await mot('SELECT MAX(id) AS n FROM kho_phieu WHERE tao_luc <= ?', [c1.luc]))?.n);
  k('H15c chốt CŨ không có mốc trong ảnh → mốc = phiếu lớn nhất tạo trước giờ chốt', mtCu.moc === tayCu, `${JSON.stringify(mtCu)} · tay ${tayCu}`);
  await ghiDb('UPDATE kho_chot SET anh = ? WHERE id = ?', [anhGoc, c1.id]);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[R2] D1 — vượt mức (thiếu / dư / không dùng) · những gì KHÔNG cộng vào đã dùng · kỳ');
  datGio('2026-12-01T07:00:00');
  await ban('BG', 100);
  datGio('2026-12-01T08:00:00');
  const bg = await goi('nv', 'GET', '/kho/kiem-ke?che_do=bangiao');
  const dongBG = (ghi) => (bg.dong || []).map((d) => ({ ...(d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id } : { san_pham_id: d.san_pham_id }),
    thuc: d.may + (d.nguyen_lieu_id === NL.BG ? -200 : 0), ghi_chu: ghi(d) }));
  const bgThieu = await goi('nv', 'POST', '/kho/kiem-ke', { che_do: 'bangiao', moc: bg.moc, moc_luc: bg.moc_luc, dong: dongBG((d) => (d.nguyen_lieu_id === NL.BG ? '' : 'thử')), ma_gui: 'bg0' });
  k('K2a bàn giao lệch thiếu ghi chú → vẫn 400 KHO_THIEU_GHI_CHU', bgThieu.status === 400 && bgThieu.code === 'KHO_THIEU_GHI_CHU', moTa(bgThieu));
  const bgOk = await goi('nv', 'POST', '/kho/kiem-ke', { che_do: 'bangiao', moc: bg.moc, moc_luc: bg.moc_luc, dong: dongBG(() => 'đổ 200 g'), ma_gui: 'bg1' });
  const cBG = await mot("SELECT anh FROM kho_chot WHERE che_do = 'bangiao' ORDER BY id DESC LIMIT 1");
  const dbBG = await mot("SELECT chu_y FROM kho_dien_bien WHERE loai = 'nhan_ca' ORDER BY id DESC LIMIT 1");
  k('K2b bàn giao có ghi chú → lưu, chú ý như cũ; ảnh bàn giao KHÔNG có trường hao hụt (B3)', bgOk.status === 200 && Number(dbBG?.chu_y) === 1
    && !JSON.parse(cBG?.anh || '[{"vuot":1}]').some((a) => SO_HH.some((x) => x in a)), `${moTa(bgOk)} · ${cBG?.anh?.slice(0, 160)}`);
  datGio('2026-12-01T10:00:00');
  for (const t of ['B', 'Bd', 'Bkg', 'Gn2', 'Z', 'PSx', 'CT', 'NH', 'HUY', 'Ckg', 'HC']) await ban(t, 100);
  await ban('A', 12.5); await ban('Ad', 12.5);   // 12,5 × 8 = 100 g — kỳ D1 chỉ 100 g
  await ban('HUY', 25);   // 200 g rồi huỷ đơn (trả kho)
  await trongGiaoDich((tx) => banHang.huyPhieuBan(tx, soDon, { nguoi: 'chu', luc: getNow(), lyDo: 'khách huỷ' }));
  const ps = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ nguyen_lieu_id: NL.PSx, luong: 200 }], ma_gui: 'ps1' });
  const nh = await goi('ql', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: NL.NH, luong: 200 }], ma_gui: 'pn2' });
  const dh = await goi('chu', 'POST', '/kho/phieu-dat', { mon: [], nguyen_lieu: [{ nguyen_lieu_id: NL.NH, luong: 200 }], ma_gui: 'dh2' });   // đơn đặt (dòng 'dat' +200)
  const g0 = await goi('chu', 'GET', '/kho/kiem-ke?che_do=kiemke');
  const ct = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: NL.CT, thuc: (await tonNL(NL.CT)) - 200, ly_do: 'đổ', moc: g0.moc, moc_luc: g0.moc_luc, ma_gui: 'ct1' });
  const sua = await goi('chu', 'POST', `/kho/phieu/${idPX1}/sua`, { ly_do: 'pha thêm', mon: [{ san_pham_id: MON.X1, so_phan: 125 }] });   // 1000 g − 800 g cũ = 200
  k('Nền R2: phát sinh · nhận hàng · chỉnh tay · sửa phiếu xuất X1 đều ghi được', [ps, nh, ct, sua].every((r) => r.status === 200), [ps, nh, ct, sua].map(moTa).join(' | '));
  datGio('2026-12-01T21:00:00');
  // 25 > 24 → vượt · Gn2 41 > 40 · A: kỳ D1 100 g → 3 g cho phép, thiếu 4 → vượt; Ad thiếu 3 → trong · X1: 200 × 3% = 6, thiếu 7 → vượt
  // NH: 800 g (nhận 200 KHÔNG cộng) → 24 cho phép, thiếu 20 → trong
  const r2 = await kiemKe('nv', { B: -25, Bd: 25, Bkg: -25, Gn2: -41, Z: -1, U: -1, A: -4, Ad: -3, PSx: -25, CT: -25, BG: -25, NH: -20, HUY: -25, X1: -7, Ckg: -13, HC: -24 });
  const c2 = await chotCuoi();
  const db2 = await dbCuoi();
  const vuot = (t) => c2.dong(t).vuot === true;
  k('H17 nhân viên chốt → phản hồi CHỈ { chot_id, da_chot } (đếm mù, không trường hao hụt)', r2.kq.status === 200
    && Object.keys(r2.kq).filter((x) => !['success', 'status'].includes(x)).sort().join() === 'chot_id,da_chot', JSON.stringify(r2.kq));
  k('H2 thiếu 25 g / 800 g → vượt', vuot('B'), JSON.stringify(c2.dong('B')));
  k('H4 dư 25 g → vượt (dư cùng luật)', vuot('Bd'), JSON.stringify(c2.dong('Bd')));
  k('H5b lưu kg: thiếu 0,025 / 0,8 → vượt', vuot('Bkg'), JSON.stringify(c2.dong('Bkg')));
  k('H7b nhóm 5%: thiếu 41 / 800 → vượt', vuot('Gn2'), JSON.stringify(c2.dong('Gn2')));
  k('H8 nguyên liệu 0% trong nhóm 5%: lệch 1 g → vượt', vuot('Z') && Number(c2.dong('Z').phan_tram) === 0, JSON.stringify(c2.dong('Z')));
  k('H6 không dùng mà lệch 1 g → vượt', vuot('U') && gan(c2.dong('U').da_dung, 0), JSON.stringify(c2.dong('U')));
  k('H14 kỳ = từ lần kiểm kê tối trước: A đã dùng 100 (không phải 900), thiếu 4 → vượt; Ad thiếu 3 → trong', vuot('A') && gan(c2.dong('A').da_dung, 100)
    && c2.dong('Ad').vuot === false && gan(c2.dong('Ad').da_dung, 100), JSON.stringify([c2.dong('A'), c2.dong('Ad')]));
  k('H12a phát sinh (hỏng 200) KHÔNG cộng: đã dùng 800, thiếu 25 → vượt', vuot('PSx') && gan(c2.dong('PSx').da_dung, 800), JSON.stringify(c2.dong('PSx')));
  k('H12b chỉnh tay (−200) KHÔNG cộng', vuot('CT') && gan(c2.dong('CT').da_dung, 800), JSON.stringify(c2.dong('CT')));
  k('H12c bàn giao sáng (−200) KHÔNG cộng', vuot('BG') && gan(c2.dong('BG').da_dung, 800), JSON.stringify(c2.dong('BG')));
  k('H12d nhận hàng (+200) + đơn đặt hàng (+200) KHÔNG cộng: đã dùng 800, thiếu 20 → trong', dh.status === 200 && c2.dong('NH').vuot === false
    && gan(c2.dong('NH').da_dung, 800), `${moTa(dh)} · ${JSON.stringify(c2.dong('NH'))}`);
  k('H12e đơn bán đã huỷ (200) KHÔNG cộng', vuot('HUY') && gan(c2.dong('HUY').da_dung, 800), JSON.stringify(c2.dong('HUY')));
  k('H12g sửa phiếu xuất kỳ trước: chỉ phần chênh (1000 − 800 = 200), thiếu 7 > 6 → vượt', vuot('X1') && gan(c2.dong('X1').da_dung, 200), JSON.stringify(c2.dong('X1')));
  // HC: 200 g bán rồi huỷ TRƯỚC lần chốt R1 → kỳ R2 KHÔNG trừ lại: đã dùng 800, thiếu 24 → trong (trừ nhầm: 600 → 18 → vượt)
  k('H12h phiếu huỷ TRƯỚC lần chốt trước KHÔNG bị trừ lại ở kỳ sau (cận dưới cửa sổ): đã dùng 800, thiếu 24 → trong', c2.dong('HC').vuot === false
    && gan(c2.dong('HC').da_dung, 800), JSON.stringify(c2.dong('HC')));
  k('H13a bán thẳng cộng (B 800)', gan(c2.dong('B').da_dung, 800));
  k('B1 có dòng vượt → diễn biến CHÚ Ý', db2 && Number(db2.chu_y) === 1, JSON.stringify(db2));
  k('H2b chi tiết nêu % thực / % cho phép: "NL B … (thiếu 3,1% đã dùng / cho phép 3%)"', /NL B [^;]*\(thiếu 3,1% đã dùng \/ cho phép 3%\)/.test(db2?.chi_tiet || ''), db2?.chi_tiet);
  k('H6b chi tiết "NL U … (không dùng mà lệch)" · "NL Bd … (dư 3,1% …)"', /NL U [^;]*\(không dùng mà lệch\)/.test(db2?.chi_tiet || '')
    && /NL Bd [^;]*\(dư 3,1% đã dùng \/ cho phép 3%\)/.test(db2?.chi_tiet || ''), db2?.chi_tiet);
  k('H16b tồn sau kiểm = số đếm cả khi vượt (B: 2000 − 800 − 25 = 1175)', gan(await tonNL(NL.B), 1175), String(await tonNL(NL.B)));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[R3] D2 — mặc định chung 4% (nguyên liệu NULL, không nhóm)');
  datGio('2026-12-02T09:00:00');
  const md4 = await goi('chu', 'PUT', '/kho/hao-hut', { mac_dinh: 4 });
  for (const t of ['N', 'N2']) await ban(t, 100);
  // X2 (phiếu xuất CHỜ duyệt 800 g ở kỳ R1) — chủ quán SỬA GIẢM còn 75 phần (600 g): kỳ R3 = +600 − 800 = −200 → kẹp 0
  const suaGiam = await goi('chu', 'POST', `/kho/phieu/${idPX2}/sua`, { ly_do: 'pha ít hơn', mon: [{ san_pham_id: MON.X2, so_phan: 75 }] });
  datGio('2026-12-02T21:00:00');
  await kiemKe('nv', { N: -32, N2: -33 });   // 800 × 4% = 32
  const c3 = await chotCuoi();
  k('H9 nhóm NULL → mặc định đã cài 4%: thiếu 32 trong, 33 vượt', md4.status === 200 && c3.dong('N').vuot === false && c3.dong('N2').vuot === true
    && Number(c3.dong('N').phan_tram) === 4, `${moTa(md4)} · ${JSON.stringify([c3.dong('N'), c3.dong('N2')])}`);
  k('H12i sửa GIẢM phiếu kỳ trước (600 − 800 = −200) → đã dùng kẹp 0, không âm', suaGiam.status === 200 && c3.dong('X2').da_dung === 0,
    `${moTa(suaGiam)} · ${JSON.stringify(c3.dong('X2'))}`);
  const mdXoa = await goi('chu', 'PUT', '/kho/hao-hut', { mac_dinh: null });
  const sauXoa = await goi('ql', 'GET', '/kho/hao-hut/cai-dat');
  k('H19g chủ quán xoá ô mặc định (null) → về 3 (mac_dinh trống, đang áp 3)', mdXoa.status === 200 && sauXoa.mac_dinh == null && Number(sauXoa.mac_dinh_ap) === 3,
    `${moTa(mdXoa)} · ${sauXoa.mac_dinh} / ${sauXoa.mac_dinh_ap}`);

  muc('[R4–R5] K5 — thành phẩm lệch vẫn báo · kiểm đúng hết không báo');
  datGio('2026-12-03T21:00:00');
  await kiemKe('nv', { ['sp:' + MON.X1]: -1 });
  const c4 = await chotCuoi();
  const db4 = await dbCuoi();
  const spX1 = c4.anh.find((a) => Number(a.san_pham_id) === MON.X1) || { vuot: 1 };
  k('K3 thành phẩm lệch 1 phần (mọi nguyên liệu đúng) → vẫn CHÚ Ý; ảnh thành phẩm không có trường hao hụt', Number(db4?.chu_y) === 1
    && !SO_HH.some((x) => x in spX1), `${JSON.stringify(db4)} · ${JSON.stringify(spX1)}`);
  datGio('2026-12-04T21:00:00');
  const r5 = await kiemKe('nv', {}, undefined, () => ban('BG2', 100));   // BG2 bán 800 g LÚC màn kiểm đang mở → thuộc kỳ sau, chốt đã gồm nó
  const db5 = await dbCuoi();
  k('K1 kiểm kê đúng hết → không chú ý', r5.kq.status === 200 && Number(db5?.chu_y) === 0, JSON.stringify(db5));
  k('K1b không dòng nào lệch → chi tiết KHÔNG có "hao hụt trong mức", không dòng nào trong_muc', !/hao hụt trong mức/.test(db5?.chi_tiet || '')
    && !(await chotCuoi()).anh.some((a) => a.trong_muc), db5?.chi_tiet);
  const c5 = await chotCuoi();
  k('H14b CẬN TRÊN kỳ: BG2 bán LÚC màn kiểm đang mở (phiếu sau mốc) → KHÔNG thuộc kỳ này (đã dùng 0)', c5.dong('BG2').da_dung === 0, JSON.stringify(c5.dong('BG2')));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C2] Bảng Hao hụt (GET /kho/hao-hut) — tiền theo giá lúc kiểm');
  const bang = (ai, qs) => goi(ai, 'GET', '/kho/hao-hut?' + qs);
  const b = await bang('ql', 'tu=2026-11-20&den=2026-12-04');
  const dongB = (ten, x = b) => (x.nguyen_lieu || []).find((n) => Number(n.nguyen_lieu_id) === NL[ten]) || {};
  // Ckg: 24 g + 13 g = 37 g · tiền (0,024 + 0,013) × 123.440 = 4.567,28 → 4.567 (làm tròn MỘT lần; từng lần 2.963 + 1.605 = 4.568 là SAI)
  k('H18a quản lý xem được (200); Ckg hao hụt 37 g (đơn vị hiện), đã dùng 1.600 g', b.status === 200 && gan(dongB('Ckg').hao_hut, 37)
    && gan(dongB('Ckg').da_dung, 1600) && dongB('Ckg').don_vi === 'g', moTa(b) + ' ' + JSON.stringify(dongB('Ckg')));
  k('H18b tiền Ckg = 4.567 (tính tay, làm tròn một lần cuối)', dongB('Ckg').tien === 4567, JSON.stringify(dongB('Ckg')));
  k('H18c % Ckg = 37 / 1600 = 2,3125', gan(dongB('Ckg').phan_tram, 2.3125), JSON.stringify(dongB('Ckg')));
  // Sua: dư 10 g × 12,3457 = 123,457 → −123
  k('H18d dư tính ÂM: Sua hao hụt −10 g, tiền −123', gan(dongB('Sua').hao_hut, -10) && dongB('Sua').tien === -123, JSON.stringify(dongB('Sua')));
  k('H18e chưa có giá → tien null + chua_co_gia, không vào tổng; tổng = 4.567 − 123 = 4.444', dongB('B').tien === null && dongB('B').chua_co_gia === true
    && b.tong_tien === 4444, `${JSON.stringify(dongB('B'))} · tổng ${b.tong_tien}`);
  k('H18f số lần vượt: A 1 (R2) · B 1 · Ckg 0', dongB('A').so_lan_vuot === 1 && dongB('B').so_lan_vuot === 1 && dongB('Ckg').so_lan_vuot === 0,
    JSON.stringify([dongB('A').so_lan_vuot, dongB('B').so_lan_vuot, dongB('Ckg').so_lan_vuot]));
  const b7 = await bang('ql', 'so_ngay=7');
  const b30 = await bang('ql', 'so_ngay=30');
  k('H18g 7 ngày (28.11–04.12): Ckg chỉ lần D1 13 g → 1.604,72 → 1.605; 30 ngày gồm cả D0 → 4.567', dongB('Ckg', b7).tien === 1605 && b7.tu === '2026-11-28'
    && b7.den === '2026-12-04' && dongB('Ckg', b30).tien === 4567, `${JSON.stringify(dongB('Ckg', b7))} · ${b7.tu}–${b7.den} · ${dongB('Ckg', b30).tien}`);
  await ghiDb('UPDATE kho_nguyen_lieu SET gia_nhap = 200000 WHERE id = ?', [NL.Ckg]);
  const bSau = await bang('ql', 'tu=2026-11-20&den=2026-12-04');
  k('H26 đổi giá nhập SAU khi chốt → tiền kỳ cũ KHÔNG đổi (vẫn 4.567, không cờ giá hiện tại)', dongB('Ckg', bSau).tien === 4567 && !dongB('Ckg', bSau).gia_hien_tai,
    JSON.stringify(dongB('Ckg', bSau)));
  const c2Goc = (await mot('SELECT anh FROM kho_chot WHERE id = ?', [c2.id]))?.anh;
  await ghiDb('UPDATE kho_chot SET anh = ? WHERE id = ?', [JSON.stringify(JSON.parse(c2Goc || '[]').map(({ gia, ...a }) => a)), c2.id]);
  const bCu = await bang('ql', 'tu=2026-11-20&den=2026-12-04');
  // chốt cũ không có giá: 0,024 × 123.440 + 0,013 × 200.000 = 2.962,56 + 2.600 = 5.562,56 → 5.563
  k('H26b chốt CŨ chưa có giá trong ảnh → giá nhập hiện tại + cờ gia_hien_tai', dongB('Ckg', bCu).tien === 5563 && dongB('Ckg', bCu).gia_hien_tai === true,
    JSON.stringify(dongB('Ckg', bCu)));
  // vòng sửa 4: BG2 KHÔNG lệch lần nào (chưa có giá) — cờ giá chỉ xét dòng có lệch, kể cả ở chốt cũ không ghi giá
  k('H18i nguyên liệu không lệch, chưa có giá → KHÔNG "chưa có giá", không cờ giá hiện tại, tiền 0', !!dongB('BG2').nguyen_lieu_id && dongB('BG2').chua_co_gia === false
    && dongB('BG2').gia_hien_tai === false && dongB('BG2').tien === 0 && dongB('BG2', bCu).gia_hien_tai === false && dongB('BG2', bCu).chua_co_gia === false,
  JSON.stringify([dongB('BG2'), dongB('BG2', bCu)]));
  await ghiDb('UPDATE kho_chot SET anh = ? WHERE id = ?', [JSON.stringify(JSON.parse(c2Goc || '[]').map(({ da_dung, moc, vuot, trong_muc, phan_tram, ...a }) => a)), c2.id]);
  const bCu2 = await bang('ql', 'tu=2026-11-20&den=2026-12-04');
  k('H26c chốt CŨ (trước HAO-HUT-1) chưa có da_dung → đã dùng / % = "—" (null), hao hụt + tiền vẫn tính (37 g · 4.567)', dongB('Ckg', bCu2).da_dung === null
    && dongB('Ckg', bCu2).phan_tram === null && gan(dongB('Ckg', bCu2).hao_hut, 37) && dongB('Ckg', bCu2).tien === 4567, JSON.stringify(dongB('Ckg', bCu2)));
  await ghiDb('UPDATE kho_chot SET anh = ? WHERE id = ?', [c2Goc, c2.id]);
  // vòng sửa 4: B chốt R2 lúc CHƯA có giá (ảnh gia: null) — chủ quán nhập giá SAU → vẫn "chưa có giá", không lấy giá muộn (không đoán)
  await ghiDb('UPDATE kho_nguyen_lieu SET gia_nhap = 1000 WHERE id = ?', [NL.B]);
  const bGiaMuon = await bang('ql', 'tu=2026-11-20&den=2026-12-04');
  k('H26d chốt lúc chưa có giá, giá nhập SAU → vẫn "chưa có giá" (tien null), không cờ giá hiện tại', dongB('B', bGiaMuon).tien === null
    && dongB('B', bGiaMuon).chua_co_gia === true && dongB('B', bGiaMuon).gia_hien_tai === false, JSON.stringify(dongB('B', bGiaMuon)));
  // cận khoảng ngày: Ckg lệch ở 20.11 (24 g) và 01.12 (13 g)
  const bDen = await bang('ql', 'tu=2026-11-20&den=2026-12-01');
  const bTu = await bang('ql', 'tu=2026-12-01&den=2026-12-04');
  k('H18h CẬN khoảng ngày: đến = 01.12 GỒM chốt ngày 01.12 (4.567) · từ = 01.12 BỎ chốt 20.11 (1.605)', dongB('Ckg', bDen).tien === 4567 && dongB('Ckg', bTu).tien === 1605,
    `${dongB('Ckg', bDen).tien} · ${dongB('Ckg', bTu).tien}`);
  const bNV = await bang('nv', 'so_ngay=7');
  const bNgay = await bang('ql', 'tu=2026-12-04&den=2026-12-01');
  const bSai = await bang('ql', 'so_ngay=5');
  const bDai = await bang('ql', 'tu=2025-01-01&den=2026-12-04');
  k('H20 nhân viên → 403 · tu > den → 400 NGAY_SAI · so_ngay 5 → 400 · quá 366 ngày → 400', bNV.status === 403 && bNgay.status === 400 && bNgay.code === 'NGAY_SAI'
    && bSai.status === 400 && bDai.status === 400, [bNV, bNgay, bSai, bDai].map(moTa).join(' | '));
  const b366 = await bang('ql', 'tu=2025-12-04&den=2026-12-04');   // 04.12.2025 → 04.12.2026 = 366 ngày tính cả hai đầu
  const b367 = await bang('ql', 'tu=2025-12-03&den=2026-12-04');   // 367 ngày
  k('H20b trần 366 ngày: đúng 366 → 200 · 367 → 400', b366.status === 200 && b367.status === 400, `${moTa(b366)} | ${moTa(b367)}`);
  const bAoTu = await bang('ql', 'tu=2026-02-30&den=2026-12-04');
  const bAoDen = await bang('ql', 'tu=2026-11-20&den=2026-11-31');
  k('H20c ngày ảo (30.02 / 31.11) → 400 NGAY_SAI', bAoTu.status === 400 && bAoTu.code === 'NGAY_SAI' && bAoDen.status === 400 && bAoDen.code === 'NGAY_SAI',
    `${moTa(bAoTu)} | ${moTa(bAoDen)}`);

  // ═════════════════════════════════════════════════════════════════════════
  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3] Bàn giao sáng lệch NHỎ (nằm trong mức nếu áp ngưỡng) — vẫn báo như cũ');
  datGio('2026-12-05T08:00:00');
  const bg5 = await goi('nv', 'GET', '/kho/kiem-ke?che_do=bangiao');
  const bg5Dong = (bg5.dong || []).map((d) => ({ ...(d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id } : { san_pham_id: d.san_pham_id }),
    thuc: d.may - (d.nguyen_lieu_id === NL.BG2 ? 1 : 0), ghi_chu: d.nguyen_lieu_id === NL.BG2 ? 'rớt 1 g' : '' }));
  const bg5Kq = await goi('nv', 'POST', '/kho/kiem-ke', { che_do: 'bangiao', moc: bg5.moc, moc_luc: bg5.moc_luc, dong: bg5Dong, ma_gui: 'bg5' });
  const db5bg = await mot("SELECT chi_tiet, chu_y FROM kho_dien_bien WHERE loai = 'nhan_ca' ORDER BY id DESC LIMIT 1");
  // BG2: đã dùng từ mốc kiểm kê trước = 800 g → nếu (sai) áp ngưỡng 3% thì lệch 1 g "trong mức" → không báo
  k('K2c bàn giao: CHỈ BG2 lệch 1 g (đã dùng 800 g trong kỳ) → vẫn CHÚ Ý, chi tiết nêu NL BG2', bg5Kq.status === 200 && Number(db5bg?.chu_y) === 1
    && /NL BG2/.test(db5bg?.chi_tiet || ''), `${moTa(bg5Kq)} · ${JSON.stringify(db5bg)}`);

  muc('[A1] Bước nâng cấp 042 — đặt 5% cho nhóm "Rau củ quả" nếu đang trống; chạy lại không đổi gì');
  const b042 = nap('nang_cap/042_hao_hut.js');
  const themCot = async (bang2, dinhNghia) => {
    if (!(await db.query(`PRAGMA table_info(${bang2})`)).some((c) => c.name === dinhNghia.split(/\s+/)[0])) await db.run(`ALTER TABLE ${bang2} ADD COLUMN ${dinhNghia}`);
  };
  const cotCo = async (bang2) => (await q(`PRAGMA table_info(${bang2})`)).some((c) => c.name === 'hao_hut_cho_phep');
  k('H11a hai cột hao_hut_cho_phep có sau khi khởi động (bước 042 đã chạy)', (await cotCo('kho_nhom_nguyen_lieu')) && (await cotCo('kho_nguyen_lieu')));
  if (typeof b042.chay === 'function') await b042.chay(db, { themCot });
  k('H25 KHÔNG có nhóm "rau củ quả" → bước chạy, không nhóm nào thành 5 ngoài nhóm đã cài', Number((await mot("SELECT COUNT(*) AS n FROM kho_nhom_nguyen_lieu WHERE hao_hut_cho_phep = 5 AND id <> ?", [nhomNam]))?.n) === 0
    && typeof b042.chay === 'function', b042.loiNap || '');
  const nRCQ = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Rau  CỦ quả', 2)"))?.lastInsertRowid);
  const nRCQ2 = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu, hao_hut_cho_phep) VALUES ('rau củ quả', 3, 7)"))?.lastInsertRowid);
  const nDL = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu) VALUES ('Dược liệu', 4)"))?.lastInsertRowid);
  const pt = async (id) => (await mot('SELECT hao_hut_cho_phep AS x FROM kho_nhom_nguyen_lieu WHERE id = ?', [id]))?.x;
  if (typeof b042.chay === 'function') { await b042.chay(db, { themCot }); }
  const lan1 = [await pt(nRCQ), await pt(nRCQ2), await pt(nDL)];
  if (typeof b042.chay === 'function') { await b042.chay(db, { themCot }); }
  const lan2 = [await pt(nRCQ), await pt(nRCQ2), await pt(nDL)];
  k('H11b "Rau  CỦ quả" (trống) → 5 · nhóm đã cài 7 giữ 7 · "Dược liệu" giữ trống', Number(lan1[0]) === 5 && Number(lan1[1]) === 7 && lan1[2] == null, JSON.stringify(lan1));
  k('H11c chạy lại lần nữa → không đổi gì', JSON.stringify(lan1) === JSON.stringify(lan2), JSON.stringify(lan2));

  muc('[A1] Đọc % phòng thủ — giá trị lạ trong CSDL (ghi qua PUT /settings chung / sửa tay) = theo cấp trên');
  await ghiDb("INSERT INTO pos_settings (key, value, updated_at) VALUES ('kho_hao_hut_mac_dinh', 'abc', 'x') ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  await ghiDb('UPDATE kho_nhom_nguyen_lieu SET hao_hut_cho_phep = 150 WHERE id = ?', [nhomNam]);
  const cdLa = await goi('ql', 'GET', '/kho/hao-hut/cai-dat');
  const apLa = (ten) => (cdLa.nguyen_lieu || []).find((n) => Number(n.id) === NL[ten]) || {};
  k('H27 mặc định "abc" → áp 3 · nhóm 150 → bỏ qua, nguyên liệu trong nhóm theo mặc định 3 · Z riêng 0 vẫn 0', Number(cdLa.mac_dinh_ap) === 3 && cdLa.mac_dinh == null
    && Number(apLa('Gn').dang_ap) === 3 && apLa('Gn').theo === 'mac_dinh' && Number(apLa('Z').dang_ap) === 0, JSON.stringify([cdLa.mac_dinh, cdLa.mac_dinh_ap, apLa('Gn'), apLa('Z')]));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C1 · C2] Màn (dò mã nguồn — chủ quán 30.11: cả ba cấp % ở Cài đặt kho, KHÔNG ở form nguyên liệu)');
  const kd = path.join(CLIENT, 'pages', 'Kho');
  const cdk = doc(path.join(kd, 'HaoHutChoPhep.jsx'));
  k('H21a Kho › Hao hụt cho phép (KHO-GON-3): ô "Hao hụt cho phép mặc định (%)", đọc /kho/hao-hut/cai-dat, lưu PUT /kho/hao-hut', /Hao hụt cho phép mặc định \(%\)/.test(cdk)
    && /\/kho\/hao-hut\/cai-dat/.test(cdk) && /api\.put\('\/kho\/hao-hut'/.test(cdk));
  k('H21b Kho › Hao hụt cho phép: ô % theo nhóm + theo nguyên liệu, chữ mờ "đang áp … theo nhóm / mặc định"', /nhom:\s*\[/.test(cdk) && /nguyen_lieu:\s*\[/.test(cdk)
    && /đang áp/.test(cdk) && /theo nhóm/.test(cdk) && /theo mặc định/.test(cdk));
  const oHH = cdk.match(/aria-label=\{`Hao hụt[^>]*/g) || [];
  k('H21c MỌI ô % (mặc định · nhóm · nguyên liệu) khoá với người không phải chủ quán', oHH.length === 3 && oHH.every((o) => /disabled=\{!chuQuan/.test(o)),
    `${oHH.length} ô`);
  k('H21d form / khối nhóm của NguyenLieu.jsx KHÔNG có ô hao hụt (chờ KHO-THE-1)', !/hao_hut|Hao hụt/.test(doc(path.join(kd, 'NguyenLieu.jsx'))));
  const idx = doc(path.join(kd, 'index.jsx'));
  const hh = doc(path.join(kd, 'HaoHut.jsx'));
  k('H21e mục "Hao hụt" và "Hao hụt cho phép" chỉ chủ / quản lý (KHO-GON-3: mucKho)', /\{ ma: 'haohut', ten: 'Hao hụt'[^\n]*quyen: QL/.test(doc(path.join(kd, 'mucKho.js'))) && /\{ ma: 'hhcp', ten: 'Hao hụt cho phép'[^\n]*quyen: QL/.test(doc(path.join(kd, 'mucKho.js')))
    && /muc === 'haohut' && <HaoHut \/>/.test(idx) && /muc === 'hhcp' && <HaoHutChoPhep\b/.test(idx));
  k('H21f HaoHut.jsx: nút 7 ngày / 30 ngày / khoảng ngày, gọi /kho/hao-hut, dòng tổng, "chưa có giá", "giá hiện tại", "dư"', /so_ngay=7/.test(hh.replace(/\$\{[^}]*\}/g, '7'))
    && /7 ngày/.test(hh) && /30 ngày/.test(hh) && /Khoảng ngày/.test(hh) && /\/kho\/hao-hut\?/.test(hh) && /tong_tien/.test(hh) && /chưa có giá/.test(hh)
    && /giá hiện tại/.test(hh) && /dư/.test(hh));
  const kt = doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'));
  k('D4 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_HAOHUT1\.js'\)/.test(kt));
  k('A2 hàm thuần tinh.haoHutQuaNguong có, mặc định 3 là hằng số có tên', typeof tinh.haoHutQuaNguong === 'function' && tinh.HAO_HUT_MAC_DINH === 3);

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
