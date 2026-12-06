#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-DON-VI-1 — chọn đơn vị khi gõ số kho (g / kg · ml / lít · gói / chai…) + quy cách đóng gói từng nguyên liệu
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHODONVI1.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOGON1.js: database.js thật + libsql trên kho TẠM, route thật qua app.listen(0), JWT theo vai trò, TZ=UTC,
 *  đồng hồ thay trong tiến trình (giờ Việt Nam). Số mong đợi TÍNH TAY (không chép công thức của code).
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khodonvi1_'));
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
process.env.JWT_SECRET = 'thu_khodonvi1_' + DateGoc.now();

let dat = 0, hong = 0;
let doHong = false;   // ĐO390: phép đo cần trình duyệt — KHÔNG nằm trong dòng tổng (số ca phải như nhau ở mọi máy), hỏng thì bài vẫn thoát 1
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
const js = (x) => { try { return JSON.stringify(x); } catch { return String(x); } };
const coKhoa = (x, ds) => (Array.isArray(x) ? x.some((v) => coKhoa(v, ds))
  : x && typeof x === 'object' ? Object.entries(x).some(([kh, v]) => ds.includes(kh) || coKhoa(v, ds)) : false);
/** Gọi hàm thuần; ném → { nem: code } (không làm sập bài). */
const thu = (f) => { try { return typeof f === 'function' ? f() : 'CHƯA CÓ'; } catch (e) { return { nem: e.code || e.message }; } };

async function main() {
  // ═════════════════════════════════════════════════════════════════════════
  console.log('\nTHỬ KHO-DON-VI-1 — đơn vị khi gõ số kho + quy cách đóng gói');
  muc('[T1–T2 · A1 · A3] hàm đổi thuần (tinh.js)');
  const t = nap('kho/tinh.js');
  const CP = { don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001 };
  const SIRO = { don_vi_luu: 'lít', don_vi_hien: 'ml', he_so_doi: 0.001 };
  const RAU = { don_vi_luu: 'kg', don_vi_hien: 'kg', he_so_doi: 1 };
  const TRUNG = { don_vi_luu: 'quả', don_vi_hien: 'quả', he_so_doi: 1 };
  const GOI = [{ don_vi: 'gói', so_luu: 0.5 }];
  const dv = (nl, so, d, qc = []) => thu(() => t.doiVeLuu(nl, so, d, qc));
  k('T1a 1,5 kg → lưu 1.5 (kg là đơn vị lưu)', dv(CP, 1.5, 'kg', GOI) === 1.5, js(dv(CP, 1.5, 'kg', GOI)));
  k('T1b 1.500 g → 1.5 · 333 g → 0.333 — ĐÚNG số veLuu hôm nay (x × he_so_doi)', dv(CP, 1500, 'g') === 1500 * 0.001 && dv(CP, 333, 'g') === 333 * 0.001
    && gan(dv(CP, 333, 'g'), 0.333), js([dv(CP, 1500, 'g'), dv(CP, 333, 'g')]));
  k('T1c 750 ml → 0,75 lít · 0,1 lít → 0.1', dv(SIRO, 750, 'ml') === 0.75 && dv(SIRO, 0.1, 'lít') === 0.1, js([dv(SIRO, 750, 'ml'), dv(SIRO, 0.1, 'lít')]));
  k('T1d 3 gói × 500 g → 1.5 kg', dv(CP, 3, 'gói', GOI) === 1.5, js(dv(CP, 3, 'gói', GOI)));
  k('T1e cùng loại qua bảng: rau lưu kg / hiện kg, gõ 500 g → 0.5; siro gõ "L" / "l" = lít', dv(RAU, 500, 'g') === 0.5 && dv(SIRO, 2, 'l') === 2 && dv(SIRO, 2, 'L') === 2,
    js([dv(RAU, 500, 'g'), dv(SIRO, 2, 'l'), dv(SIRO, 2, 'L')]));
  k('T1f khác loại g → ml, kg → lít ném DON_VI_KHONG_DOI_DUOC', dv(CP, 100, 'ml')?.nem === 'DON_VI_KHONG_DOI_DUOC' && dv(CP, 1, 'lít')?.nem === 'DON_VI_KHONG_DOI_DUOC'
    && dv(SIRO, 1, 'g')?.nem === 'DON_VI_KHONG_DOI_DUOC', js([dv(CP, 100, 'ml'), dv(SIRO, 1, 'g')]));
  k('T1g quy cách không có trong danh sách của nguyên liệu → ném (gói không truyền · chai)', dv(CP, 1, 'gói')?.nem === 'DON_VI_KHONG_DOI_DUOC'
    && dv(CP, 1, 'chai', GOI)?.nem === 'DON_VI_KHONG_DOI_DUOC', js([dv(CP, 1, 'gói'), dv(CP, 1, 'chai', GOI)]));
  k('T2 đơn vị lạ của nguyên liệu (quả) đổi như veLuu; kg trên nguyên liệu "quả" → ném', dv(TRUNG, 4, 'quả') === 4 && dv(TRUNG, 1, 'kg')?.nem === 'DON_VI_KHONG_DOI_DUOC',
    js([dv(TRUNG, 4, 'quả'), dv(TRUNG, 1, 'kg')]));
  const CHANH = { don_vi_luu: 'kg', don_vi_hien: 'quả', he_so_doi: 0.08 };   // 1 quả ≈ 80 g — đơn vị hiện NGOÀI bảng, khác đơn vị lưu
  k('T2b đơn vị hiện ngoài bảng khác đơn vị lưu (Chanh: 5 quả × 0.08) → 0.4 kg — đúng he_so_doi như veLuu', gan(dv(CHANH, 5, 'quả'), 0.4) && dv(CHANH, 5, 'quả') === 5 * 0.08,
    js(dv(CHANH, 5, 'quả')));
  const ra = (nl, so, d, qc = []) => thu(() => t.doiRaDonVi(nl, so, d, qc));
  k('T1h doiRaDonVi: 1 kg = 1.000 g · 1,5 kg = 3 gói · 0,75 lít = 750 ml', ra(CP, 1, 'g') === 1000 && ra(CP, 1.5, 'gói', GOI) === 3 && gan(ra(SIRO, 0.75, 'ml'), 750),
    js([ra(CP, 1, 'g'), ra(CP, 1.5, 'gói', GOI), ra(SIRO, 0.75, 'ml')]));
  k('T6 TEN_QUY_CACH đúng 9 tên mặc định (so BẰNG)', js(t.TEN_QUY_CACH) === js(['gói', 'chai', 'túi', 'hộp', 'lon', 'thùng', 'quả', 'bó', 'cái']), js(t.TEN_QUY_CACH));
  const ch = thu(() => t.donViChon(CP, GOI));
  k('T1i donViChon Cà phê: g (hiện, đầu) · kg · gói (đánh dấu goi) — mỗi đơn vị kèm số đơn vị lưu', Array.isArray(ch) && ch.map((x) => x.don_vi).join() === 'g,kg,gói'
    && ch[0].so_luu === 0.001 && ch[1].so_luu === 1 && ch[2].so_luu === 0.5 && ch[2].goi === true && !ch[0].goi, js(ch));
  const qcSrc = doc(path.join(MAY_CHU, 'kho', 'quyCach.js'));
  k('T1k đường ghi thật đổi bằng ĐÚNG hàm A1: quyCach.js gọi tinh.doiVeLuu, không tự nhân hệ số (một quy tắc — một hàm)', /tinh\.doiVeLuu\(/.test(qcSrc)
    && !/heSoVeLuu/.test(qcSrc));
  const chS = thu(() => t.donViChon({ don_vi_luu: 'l', don_vi_hien: 'ml', he_so_doi: 0.001 }, []));
  k('T1j donViChon không lặp tên cùng nghĩa (lưu "l" → không thêm "lít")', Array.isArray(chS) && chS.map((x) => x.don_vi).join() === 'ml,l', js(chS));

  // ═════════════════════════════════════════════════════════════════════════
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(path.join(MAY_CHU, 'routes', 'settings.js')));
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const { trongGiaoDich } = require(path.join(MAY_CHU, 'routes', 'wallets.js'));
  const banHang = nap('kho/banHang.js');
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const nguoi = { chu: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_a', 'manager'], ['ql2', 'ql_b', 'manager'], ['nv', 'nv_a', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = ai ? { Authorization: 'Bearer ' + the[ai] } : {};
      if (body) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`;
  const tonNL = async (id) => Number(await so(`SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id = ? AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH'`, [id]));
  const demPhieu = (loai) => so('SELECT COUNT(*) FROM kho_phieu WHERE loai = ?', [loai]);

  datGio('2026-11-30T08:00:00');
  const themNL = async (ten, luu, hien, he, han = null) => Number((await ghiDb(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi,
    gia_nhap, han_ngay, dang_dung, tao_luc) VALUES (?, ?, ?, ?, ?, 100000, ?, 1, '2026-11-01T00:00:00')`, [ten, ten.toLowerCase(), luu, hien, he, han]))?.lastInsertRowid);
  const nCP = await themNL('Cà phê', 'kg', 'g', 0.001);
  const nSiro = await themNL('Siro', 'lít', 'ml', 0.001);
  const nCam = await themNL('Cam', 'kg', 'kg', 1, 1);
  const nTrung = await themNL('Trứng', 'quả', 'quả', 1);
  const nBo = await themNL('Bơ thử xoá', 'kg', 'g', 0.001);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T3 · A2] bảng kho_quy_cach (bước nâng cấp chỉ THÊM)');
  const bang = await mot("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'kho_quy_cach'");
  k('T3a có bảng kho_quy_cach (nguyen_lieu_id, don_vi, so_luu, dang_dung, UNIQUE nguyên liệu + đơn vị)', !!bang && /nguyen_lieu_id/.test(bang.sql) && /so_luu/.test(bang.sql)
    && /dang_dung/.test(bang.sql) && /UNIQUE\s*\(\s*nguyen_lieu_id\s*,\s*don_vi\s*\)/i.test(bang.sql), bang ? bang.sql.slice(0, 120) : 'không có bảng');
  const buoc = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^\d{3}_quy_cach\.js$/.test(f));
  const nguonBuoc = buoc.length ? doc(path.join(MAY_CHU, 'nang_cap', buoc[0])) : '';
  k('T3b bước 040_quy_cach.js: CREATE TABLE IF NOT EXISTS, không DROP / DELETE / UPDATE', js(buoc) === '["040_quy_cach.js"]' && /CREATE TABLE IF NOT EXISTS kho_quy_cach/.test(nguonBuoc)
    && !/\b(DROP|DELETE|UPDATE)\b/i.test(nguonBuoc), js(buoc));
  const chk = await db.run("INSERT INTO kho_quy_cach (nguyen_lieu_id, don_vi, so_luu, tao_luc) VALUES (?, 'túi', 0, '2026-11-30T08:00:00')", [nCP]).then(() => 'lọt', (e) => 'chặn ' + e.message.slice(0, 40));
  k('T3c CHECK so_luu > 0 ở CSDL (0 bị chặn — bảng phải có, lỗi "no such table" không tính)', !!bang && /^chặn/.test(chk) && !/no such table/.test(chk), chk);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T4–T5 · A2 · B3] thêm / sửa / tắt quy cách — chủ quán / quản lý; nhân viên 403');
  const qcCP = await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'gói', so: 500, so_don_vi: 'g' });
  const dongCP = await mot('SELECT * FROM kho_quy_cach WHERE nguyen_lieu_id = ? AND don_vi = ?', [nCP, 'gói']);
  k('T4a quản lý thêm "1 gói = 500 g" Cà phê → 200, lưu so_luu 0.5 (đơn vị lưu kg)', qcCP.status === 200 && qcCP.id > 0 && gan(dongCP?.so_luu, 0.5) && Number(dongCP?.dang_dung) === 1,
    moTa(qcCP) + ' ' + js(dongCP));
  const nvThem = await goi('nv', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'túi', so: 1, so_don_vi: 'kg' });
  const nvSua = await goi('nv', 'PUT', `/kho/quy-cach/${qcCP.id}`, { so: 1, so_don_vi: 'kg' });
  k('T4b nhân viên thêm / sửa quy cách → 403, không ghi', nvThem.status === 403 && nvSua.status === 403 && gan((await mot('SELECT so_luu FROM kho_quy_cach WHERE id = ?', [qcCP.id]))?.so_luu, 0.5)
    && !(await mot("SELECT 1 AS c FROM kho_quy_cach WHERE don_vi = 'túi' AND so_luu > 0")), `${moTa(nvThem)} / ${moTa(nvSua)}`);
  const chuSua = await goi('chu', 'PUT', `/kho/quy-cach/${qcCP.id}`, { so: 0.25, so_don_vi: 'kg' });
  const sau1 = await mot('SELECT so_luu FROM kho_quy_cach WHERE id = ?', [qcCP.id]);
  const chuLai = await goi('chu', 'PUT', `/kho/quy-cach/${qcCP.id}`, { so: 500, so_don_vi: 'g' });
  k('T4c chủ quán sửa số (0,25 kg) rồi sửa lại 500 g → so_luu 0.25 rồi 0.5', chuSua.status === 200 && gan(sau1?.so_luu, 0.25) && chuLai.status === 200
    && gan((await mot('SELECT so_luu FROM kho_quy_cach WHERE id = ?', [qcCP.id]))?.so_luu, 0.5), `${moTa(chuSua)} ${js(sau1)}`);
  const dsNL = await goi('ql', 'GET', '/kho/nguyen-lieu');
  const qcTrongDs = (dsNL.quy_cach || []).find((x) => Number(x.id) === Number(qcCP.id));
  const dsNV = await goi('nv', 'GET', '/kho/nguyen-lieu');
  k('T4g nhân viên GET /nguyen-lieu KHÔNG nhận quy_cach / ten_quy_cach_them (chỉ người sửa được); quản lý nhận', dsNV.status === 200 && !('quy_cach' in dsNV)
    && !('ten_quy_cach_them' in dsNV) && Array.isArray(dsNL.quy_cach) && !!dsNL.ten_quy_cach_them, Object.keys(dsNV).join());
  const them = dsNL.ten_quy_cach_them || {};
  const lai = await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'Gói', so: 1, so_don_vi: 'kg' });
  k('T4h tên còn thêm được (máy chủ lọc MỘT hàm): Cà phê bỏ "gói" (đã có), còn "chai"; Trứng bỏ "quả" (trùng đơn vị); thêm lại "Gói" → 409 TEN_TRUNG',
    Array.isArray(them[nCP]) && !them[nCP].includes('gói') && them[nCP].includes('chai') && Array.isArray(them[nTrung]) && !them[nTrung].includes('quả')
    && them[nTrung].includes('gói') && lai.status === 409 && lai.code === 'TEN_TRUNG', js([them[nCP], them[nTrung]]) + ' ' + moTa(lai));
  k('T4d GET /nguyen-lieu kèm quy_cach (gói Cà phê, so_hien 500 theo đơn vị hiện g)', !!qcTrongDs && qcTrongDs.don_vi === 'gói' && Number(qcTrongDs.nguyen_lieu_id) === nCP
    && gan(qcTrongDs.so_hien, 500), js(dsNL.quy_cach));
  // T5: hai quản lý cùng bấm thêm "chai" Siro — một được, một 409 (UNIQUE)
  const hai = await Promise.all([goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nSiro, don_vi: 'chai', so: 750, so_don_vi: 'ml' }),
    goi('ql2', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nSiro, don_vi: 'chai', so: 750, so_don_vi: 'ml' })]);
  const st = hai.map((r) => r.status).sort();
  k('T5a hai người cùng thêm "chai" Siro → một 200, một 409 TEN_TRUNG, CSDL một dòng', js(st) === '[200,409]' && hai.some((r) => r.code === 'TEN_TRUNG')
    && (await so("SELECT COUNT(*) FROM kho_quy_cach WHERE nguyen_lieu_id = ? AND don_vi = 'chai'", [nSiro])) === 1, hai.map(moTa).join(' / '));
  // KHO-THE-1 B1 (LUAT §6.8 — chủ quán 30.11 "đơn vị thêm một lần thành lựa chọn sẵn"): tên NGOÀI 9 tên cũ được nhận (vỉ cho Trứng); cơ bản / trùng → 400
  const viTrung = await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nTrung, don_vi: 'vỉ', so: 10, so_don_vi: 'quả' });
  const sai = [await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'kg', so: 1, so_don_vi: 'kg' }),
    await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nTrung, don_vi: 'quả', so: 1, so_don_vi: 'quả' })];
  k('T5b tên ngoài 9 tên cũ (Trứng "vỉ" — KHO-THE-1 B1) → 200; tên trùng đơn vị cơ bản (kg) · trùng đơn vị của nguyên liệu (Trứng "quả") → 400 DON_VI_SAI',
    viTrung.status === 200 && sai.every((r) => r.status === 400 && r.code === 'DON_VI_SAI'), [viTrung, ...sai].map(moTa).join(' / '));
  const saiSo = [await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'túi', so: 0, so_don_vi: 'g' }),
    await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'túi', so: 'abc', so_don_vi: 'g' }),
    await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nCP, don_vi: 'túi', so: 1, so_don_vi: 'ml' }),
    await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: 99999, don_vi: 'túi', so: 1, so_don_vi: 'g' })];
  k('T5c số 0 / chữ → 400 · "1 túi = 1 ml" cho Cà phê → 400 DON_VI_KHONG_DOI_DUOC · nguyên liệu không có → 404', saiSo[0].status === 400 && saiSo[1].status === 400
    && saiSo[2].status === 400 && saiSo[2].code === 'DON_VI_KHONG_DOI_DUOC' && saiSo[3].status === 404
    && !(await mot("SELECT 1 AS c FROM kho_quy_cach WHERE don_vi = 'túi'")), saiSo.map(moTa).join(' / '));
  // B3: ô chọn chỉ có quy cách đang BẬT của đúng nguyên liệu
  const ton1 = await goi('nv', 'GET', '/kho/ton');
  const chonCP = (ton1.nguyen_lieu || []).find((n) => n.id === nCP)?.don_vi_chon;
  const chonCam = (ton1.nguyen_lieu || []).find((n) => n.id === nCam)?.don_vi_chon;
  k('T4e GET /ton (cả nhân viên) kèm don_vi_chon: Cà phê g,kg,gói · Cam kg,g (không có gói của Cà phê)', js((chonCP || []).map((x) => x.don_vi)) === '["g","kg","gói"]'
    && js((chonCam || []).map((x) => x.don_vi)) === '["kg","g"]' && !coKhoa(ton1, ['gia_nhap']), js(chonCP) + ' ' + js(chonCam));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T7–T12 · A4 · A5] đường ghi nhận { so, don_vi } — máy chủ tự đổi');
  const pn1 = await goi('nv', 'POST', '/kho/phieu-nhan', { ma_gui: 'pn1', dong: [{ nguyen_lieu_id: nCP, so: 2, don_vi: 'gói', luong: 77, don_gia: 240000 }] });
  const lo1 = await mot('SELECT so_luong, gia_von FROM kho_lo WHERE phieu_id = ?', [pn1.phieu?.id]);
  const dg1 = await mot("SELECT so_luong, don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [pn1.phieu?.id]);
  k('T12 nhận 2 gói (gói 500 g) + giá 240.000 → lô 1 kg · giá vốn 240.000 đ / kg (giá KHÔNG nhân / chia; bỏ qua luong 77 màn gửi)', pn1.status === 200
    && gan(lo1?.so_luong, 1) && Number(lo1?.gia_von) === 240000 && gan(dg1?.so_luong, 1) && Number(dg1?.don_gia) === 240000, moTa(pn1) + ' ' + js([lo1, dg1]));
  const pn2 = await goi('nv', 'POST', '/kho/phieu-nhan', { ma_gui: 'pn2', dong: [{ nguyen_lieu_id: nSiro, so: 750, don_vi: 'ml', don_gia: 80000 },
    { nguyen_lieu_id: nCam, so: 500, don_vi: 'g' }, { nguyen_lieu_id: nSiro, so: 2, don_vi: 'chai' }] });
  const dong2 = await q("SELECT nguyen_lieu_id, so_luong, don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap' ORDER BY id", [pn2.phieu?.id]);
  k('T8a nhận 750 ml Siro → 0.75 lít (giá 80.000 giữ) · 500 g Cam → 0.5 kg · 2 chai Siro (750 ml) → 1.5 lít', pn2.status === 200 && dong2.length === 3
    && gan(dong2[0].so_luong, 0.75) && Number(dong2[0].don_gia) === 80000 && gan(dong2[1].so_luong, 0.5) && gan(dong2[2].so_luong, 1.5), moTa(pn2) + ' ' + js(dong2));
  const pnLai = await goi('nv', 'POST', '/kho/phieu-nhan', { ma_gui: 'pn1', dong: [{ nguyen_lieu_id: nCP, so: 2, don_vi: 'gói', don_gia: 240000 }] });
  k('T15 bấm lại cùng ma_gui (dạng mới) → cùng phiếu, không cộng kho lần hai', pnLai.status === 200 && pnLai.phieu?.id === pn1.phieu?.id && gan(await tonNL(nCP), 1),
    `${moTa(pnLai)} · tồn ${await tonNL(nCP)}`);
  // tồn: Cà phê 1 · Siro 2.25 · Cam 0.5
  const ps1 = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { ma_gui: 'ps1', su_co: 'hong', muc: [{ nguyen_lieu_id: nCP, so: 100, don_vi: 'g', luong: 50 }] });
  k('T8b phát sinh 100 g Cà phê (màn gửi kèm luong 50) → dòng −0.1 kg; tồn Cà phê 0.9', ps1.status === 200 && gan(await tonNL(nCP), 0.9), `${moTa(ps1)} · tồn ${await tonNL(nCP)}`);
  const loCP = await mot('SELECT id FROM kho_lo WHERE phieu_id = ?', [pn1.phieu?.id]);
  const ps2 = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { ma_gui: 'ps2', su_co: 'hong', muc: [{ lo_id: Number(loCP?.id), so: 1, don_vi: 'gói' }] });
  const dPs2 = await mot("SELECT lo_id, so_luong FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'phat_sinh'", [ps2.phieu?.id]);
  k('T8c phát sinh theo LÔ Cà phê: 1 gói → dòng lô −0.5; tồn Cà phê 0.4', ps2.status === 200 && Number(dPs2?.lo_id) === Number(loCP?.id) && gan(dPs2?.so_luong, -0.5)
    && gan(await tonNL(nCP), 0.4), `${moTa(ps2)} ${js(dPs2)} · tồn ${await tonNL(nCP)}`);
  const ps3 = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { ma_gui: 'ps3', su_co: 'hong', muc: [{ lo_id: Number(loCP?.id), so: 1, don_vi: 'kg' }] });
  k('T9b lô Cà phê còn 0.5 kg, gõ 1 kg → 409 KHONG_DU_TON (so lô với số ĐÃ đổi)', ps3.status === 409 && ps3.code === 'KHONG_DU_TON' && gan(await tonNL(nCP), 0.4), moTa(ps3));
  const tonA = await goi('chu', 'GET', '/kho/ton');
  const ct1 = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: nCP, so: 3, don_vi: 'gói', thuc: 999, ly_do: 'đếm lại', moc: tonA.moc, moc_luc: tonA.moc_luc, ma_gui: 'ct1' });
  k('T7a chỉnh tồn tay Cà phê: 3 gói → tồn 1.5 kg (bỏ qua thuc 999 màn gửi kèm)', ct1.status === 200 && gan(await tonNL(nCP), 1.5), `${moTa(ct1)} · tồn ${await tonNL(nCP)}`);
  const tonB = await goi('chu', 'GET', '/kho/ton');
  const ct2 = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: nSiro, so: 0, don_vi: 'lít', ly_do: 'hết', moc: tonB.moc, moc_luc: tonB.moc_luc, ma_gui: 'ct2' });
  k('T7b chỉnh tay về 0 (so 0, lít) được → Siro 0', ct2.status === 200 && gan(await tonNL(nSiro), 0), `${moTa(ct2)} · tồn ${await tonNL(nSiro)}`);

  // T9: chặn
  const truoc = await demPhieu('PN');
  const bi = [
    await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nCP, so: 100, don_vi: 'ml' }] }),
    await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nCam, so: 1, don_vi: 'gói' }] }),
    await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nCP, so: 1, don_vi: 'thùng' }] }),
  ];
  k('T9a g → ml · quy cách của nguyên liệu KHÁC (gói Cà phê cho Cam) · quy cách không có → 400 DON_VI_KHONG_DOI_DUOC, không tạo phiếu',
    bi.every((r) => r.status === 400 && r.code === 'DON_VI_KHONG_DOI_DUOC') && (await demPhieu('PN')) === truoc, bi.map(moTa).join(' / '));
  const nhieu = await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nCP, so: 1, don_vi: 'gói' }, { nguyen_lieu_id: nCam, so: 1, don_vi: 'gói' }] });
  k('T9f MỘT phiếu nhiều dòng: dòng Cà phê theo gói hợp lệ nhưng dòng Cam mượn "gói" của Cà phê → 400 DON_VI_KHONG_DOI_DUOC, không tạo phiếu',
    nhieu.status === 400 && nhieu.code === 'DON_VI_KHONG_DOI_DUOC' && (await demPhieu('PN')) === truoc, moTa(nhieu));
  const qcChai = await mot("SELECT id FROM kho_quy_cach WHERE nguyen_lieu_id = ? AND don_vi = 'chai'", [nSiro]);
  const tat = await goi('ql', 'PUT', `/kho/quy-cach/${qcChai?.id}`, { dang_dung: 0 });
  const sauTat = await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nSiro, so: 1, don_vi: 'chai' }] });
  const ton2 = await goi('nv', 'GET', '/kho/ton');
  k('T9c tắt "chai" Siro → nhận theo chai 400 DON_VI_KHONG_DOI_DUOC; ô chọn Siro không còn chai', tat.status === 200 && sauTat.status === 400 && sauTat.code === 'DON_VI_KHONG_DOI_DUOC'
    && js(((ton2.nguyen_lieu || []).find((n) => n.id === nSiro)?.don_vi_chon || []).map((x) => x.don_vi)) === '["ml","lít"]', `${moTa(tat)} / ${moTa(sauTat)}`);
  const tonC = await goi('chu', 'GET', '/kho/ton');
  const soSai = [
    await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nCP, so: -1, don_vi: 'g' }] }),
    await goi('nv', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nCP, so: 'abc', don_vi: 'g', luong: 1 }] }),
    await goi('ql', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ nguyen_lieu_id: nCP, so: 'x', don_vi: 'g', luong: 1 }] }),
    await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: nCP, so: -2, don_vi: 'kg', thuc: 1, ly_do: 'x', moc: tonC.moc, moc_luc: tonC.moc_luc }),
  ];
  k('T9d số âm / chữ (có kèm số cũ hợp lệ) → 400 ở nhận · phát sinh · chỉnh tay; tồn Cà phê vẫn 1.5', soSai.every((r) => r.status === 400) && gan(await tonNL(nCP), 1.5),
    soSai.map(moTa).join(' / '));
  const spPha = Number((await ghiDb("INSERT INTO pos_products (code, name, category, price, is_active) VALUES ('DV1', 'Cà phê đen', 'drink', 20000, 1)"))?.lastInsertRowid);
  await goi('chu', 'PUT', `/kho/san-pham/${spPha}`, { kieu: 'pha_tai_cho', cong_thuc: [{ nguyen_lieu_id: nCP, luong: 0.02 }] });
  const tp = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { su_co: 'noi_bo', muc: [{ san_pham_id: spPha, so: 1, don_vi: 'gói' }] });
  k('T9e dòng thành phẩm / món pha có don_vi → 400 DON_VI_KHONG_DOI_DUOC (màn gửi dạng cũ cho chúng)', tp.status === 400 && tp.code === 'DON_VI_KHONG_DOI_DUOC', moTa(tp));

  // T10: dạng cũ (không don_vi) — y như hôm nay
  const pnCu = await goi('nv', 'POST', '/kho/phieu-nhan', { ma_gui: 'pncu', dong: [{ nguyen_lieu_id: nCam, luong: 2, don_gia: 30000 }] });
  const psCu = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { ma_gui: 'pscu', su_co: 'hong', muc: [{ nguyen_lieu_id: nCam, luong: 0.25 }] });
  const tonD = await goi('chu', 'GET', '/kho/ton');
  const ctCu = await goi('chu', 'POST', '/kho/chinh-tay', { nguyen_lieu_id: nTrung, thuc: 12, ly_do: 'đếm', moc: tonD.moc, moc_luc: tonD.moc_luc, ma_gui: 'ctcu' });
  const psCuDon = await goi('ql', 'POST', '/kho/phieu-phat-sinh', { ma_gui: 'pscu2', su_co: 'noi_bo', muc: [{ san_pham_id: spPha, luong: 2 }] });
  k('T10 dạng cũ (số đơn vị lưu, không don_vi): nhận Cam 2 · phát sinh 0.25 · chỉnh tay Trứng 12 · món pha 2 ly (−0.04 Cà phê) → đúng số tính tay',
    pnCu.status === 200 && psCu.status === 200 && ctCu.status === 200 && psCuDon.status === 200 && gan(await tonNL(nCam), 2.25) && gan(await tonNL(nTrung), 12)
    && gan(await tonNL(nCP), 1.46), [pnCu, psCu, ctCu, psCuDon].map(moTa).join(' / ') + ` · Cam ${await tonNL(nCam)} Trứng ${await tonNL(nTrung)} CP ${await tonNL(nCP)}`);

  // T11: sửa phiếu (chủ quán) — đường song song gọi cùng hàm tạo
  const sua = await goi('chu', 'POST', `/kho/phieu/${pn1.phieu?.id}/sua`, { ly_do: 'sai số', dong: [{ nguyen_lieu_id: nCP, so: 4, don_vi: 'gói', don_gia: 240000 }] });
  const moiId = sua.phieu?.id;
  const dSua = await mot("SELECT so_luong, don_gia FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'nhap'", [moiId]);
  k('T11a chủ quán sửa phiếu nhận: 4 gói → phiếu mới 2 kg · 240.000 đ / kg (thay phiếu 1 kg)', sua.status === 200 && moiId !== pn1.phieu?.id && gan(dSua?.so_luong, 2)
    && Number(dSua?.don_gia) === 240000 && gan(await tonNL(nCP), 2.46), `${moTa(sua)} ${js(dSua)} · tồn ${await tonNL(nCP)}`);
  const sua2 = await goi('chu', 'POST', `/kho/phieu/${pnCu.phieu?.id}/sua`, { ly_do: 'sửa cũ', dong: [{ nguyen_lieu_id: nCam, luong: 3, don_gia: 30000 }] });
  k('T11b sửa phiếu dạng cũ (màn XemPhieu) vẫn đúng: Cam 2 → 3 (tồn 3.25)', sua2.status === 200 && gan(await tonNL(nCam), 3.25), `${moTa(sua2)} · Cam ${await tonNL(nCam)}`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T8d · C2] kiểm kê tối (đếm mù) · bàn giao sáng — cùng khuôn { so, don_vi }');
  datGio('2026-11-30T21:00:00');   // huỷ phiếu (sửa) lúc 08:00 — màn kiểm mở SAU đó (gocCua so huy_luc >= mốc)
  await ghiDb('UPDATE kho_nguyen_lieu SET kiem_hang_ngay = 1 WHERE id IN (?, ?)', [nCP, nCam]);
  const kk = await goi('nv', 'GET', '/kho/kiem-ke?che_do=kiemke');
  const dongKK = kk.dong || [];
  const cpKK = dongKK.find((d) => d.nguyen_lieu_id === nCP);
  k('T8d GET kiểm kê (nhân viên): dòng Cà phê có don_vi_chon g,kg,gói; vẫn KHÔNG số máy (mù)', js((cpKK?.don_vi_chon || []).map((x) => x.don_vi)) === '["g","kg","gói"]'
    && !coKhoa(kk, ['may', 'ton', 'ton_hien', 'goc', 'chot', 'may_ghi']), moTa(kk) + ' ' + js(cpKK));
  const kkLuu = await goi('nv', 'POST', '/kho/kiem-ke', { che_do: 'kiemke', moc: kk.moc, moc_luc: kk.moc_luc, ma_gui: 'kk1',
    dong: dongKK.map((d) => (d.nguyen_lieu_id === nCP ? { nguyen_lieu_id: nCP, so: 5, don_vi: 'gói', thuc: 0 } : d.nguyen_lieu_id === nCam ? { nguyen_lieu_id: nCam, thuc: 3 }
      : { ...d, thuc: 0 })) });
  k('T8e nhân viên chốt kiểm kê: Cà phê 5 gói → 2.5 kg; Cam dạng cũ 3; phản hồi CHỈ "đã chốt" (mù)', kkLuu.status === 200 && kkLuu.da_chot === true
    && gan(await tonNL(nCP), 2.5) && gan(await tonNL(nCam), 3) && !coKhoa(kkLuu, ['anh', 'lech', 'phieu_id', 'may', 'goc', 'chot', 'ton', 'dong']),
  `${moTa(kkLuu)} ${js(kkLuu)} · CP ${await tonNL(nCP)} Cam ${await tonNL(nCam)}`);
  datGio('2026-12-01T07:30:00');
  const bg = await goi('nv', 'GET', '/kho/kiem-ke?che_do=bangiao');
  const bgLuu = await goi('nv', 'POST', '/kho/kiem-ke', { che_do: 'bangiao', moc: bg.moc, moc_luc: bg.moc_luc, ma_gui: 'bg1',
    dong: (bg.dong || []).map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, san_pham_id: d.san_pham_id, so: '', don_vi: (d.don_vi_chon || [])[0]?.don_vi, ghi_chu: '' })) });
  k('T14a bàn giao sáng: ô trống (kèm don_vi) = đúng chốt → không phiếu KK mới, tồn giữ', bgLuu.status === 200 && gan(await tonNL(nCP), 2.5) && gan(await tonNL(nCam), 3)
    && !bgLuu.phieu_id, `${moTa(bgLuu)} ${js(bgLuu.lech)}`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T14 · C2] luồng không đổi: đặt hàng · bán trừ kho · gợi ý có ô chọn');
  const dh = await goi('chu', 'POST', '/kho/phieu-dat', { ma_gui: 'dh1', nguyen_lieu: [{ nguyen_lieu_id: nCP, luong: 1 }] });
  const dDh = await mot("SELECT so_luong FROM kho_phieu_dong WHERE phieu_id = ? AND loai = 'dat'", [dh.phieu?.id]);
  k('T14b Đặt hàng dạng cũ 1 kg → dòng đặt 1 (không đổi)', dh.status === 200 && gan(dDh?.so_luong, 1), moTa(dh) + ' ' + js(dDh));
  let soDon = 7000;
  const ban = await trongGiaoDich(async (tx) => {
    const r = await banHang.truKhoDon(tx, { orderId: ++soDon, items: [{ product_id: spPha, quantity: 5 }], nguoi: 'quay', luc: require(path.join(MAY_CHU, 'utils', 'helpers')).getNow() });
    return r.loi ? { ...r, huy: true } : r;
  }).catch((e) => ({ loi: e.message }));
  k('T14c bán 5 ly Cà phê đen trừ kho 0.1 kg (2.5 → 2.4) — đường bán không đụng', !ban?.loi && gan(await tonNL(nCP), 2.4), js(ban) + ` · CP ${await tonNL(nCP)}`);
  const gy = await goi('nv', 'GET', '/kho/goi-y-nhap');
  const gyCP = (gy.nguyen_lieu || []).find((n) => n.id === nCP);
  const psGy = await goi('nv', 'GET', '/kho/phat-sinh/goi-y?su_co=hong');
  const psCP = (psGy.muc || []).find((m) => m.nguyen_lieu_id === nCP && !m.lo_id);
  const psTP = (psGy.muc || []).filter((m) => m.san_pham_id);
  const hh = await goi('nv', 'GET', '/kho/phat-sinh/goi-y?su_co=het_han');
  const hhCam = (hh.muc || []).find((m) => m.nguyen_lieu_id === nCam && m.lo_id);
  k('T14d gợi ý nhận hàng · phát sinh (nguyên liệu + lô hết hạn) có don_vi_chon; thành phẩm không có', js((gyCP?.don_vi_chon || []).map((x) => x.don_vi)) === '["g","kg","gói"]'
    && js((psCP?.don_vi_chon || []).map((x) => x.don_vi)) === '["g","kg","gói"]' && js((hhCam?.don_vi_chon || []).map((x) => x.don_vi)) === '["kg","g"]'
    && psTP.every((m) => !m.don_vi_chon), js([gyCP?.don_vi_chon, psCP?.don_vi_chon, hhCam?.don_vi_chon]));

  // T4f: xoá nguyên liệu → quy cách của nó đi theo
  const qcBo = await goi('ql', 'POST', '/kho/quy-cach', { nguyen_lieu_id: nBo, don_vi: 'hộp', so: 200, so_don_vi: 'g' });
  const xoaChuaCap = await goi('ql', 'DELETE', `/kho/nguyen-lieu/${nBo}`, { ly_do: 'thử' });
  k('T4f0 (KHO-SUA-LOAT-1, chủ quán duyệt 02.12) quản lý CHƯA được cấp quyền sửa nguyên liệu xoá → 403, nguyên liệu còn', xoaChuaCap.status === 403
    && Number((await q('SELECT COUNT(*) AS n FROM kho_nguyen_lieu WHERE id = ?', [nBo]))[0]?.n) === 1, `HTTP ${xoaChuaCap.status}`);
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'kho_sua_nguyen_lieu', 1)");   // KHO-SUA-LOAT-1: xoá cần quyền + lý do
  const xoa = await goi('ql', 'DELETE', `/kho/nguyen-lieu/${nBo}`, { ly_do: 'thử' });
  k('T4f xoá nguyên liệu chưa dùng → quy cách của nó cũng xoá (không mồ côi)', qcBo.status === 200 && xoa.status === 200
    && (await so('SELECT COUNT(*) FROM kho_quy_cach WHERE nguyen_lieu_id = ?', [nBo])) === 0, `${moTa(qcBo)} / ${moTa(xoa)}`);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T13 · B1–B4] màn (soi mã + hàm hiển thị thuần ở chung.js)');
  const kd = path.join(CLIENT, 'pages', 'Kho');
  const f = (ten) => doc(path.join(kd, ten));
  const chung = f('chung.js');
  const lay = (ten) => (chung.match(new RegExp(`^export const ${ten} = (.*);$`, 'm')) || [])[1];
  const hh2 = (() => {
    try {
      // eslint-disable-next-line no-new-func
      // KHO-DON-VI-2: luuCua / dongSo đọc chữ gõ qua docSoLuong (client/src/utils/soLuong.js) — nạp nguyên văn hàm thuần đó + docO
      const soLuong = doc(path.join(CLIENT, 'utils', 'soLuong.js')).replace(/^export /gm, '');
      const docO = (chung.match(/^const docO = (.*);$/m) || [])[1];
      return new Function(`${soLuong}\n const docO = ${docO}; const so = ${lay('so')}; const veLuu = ${lay('veLuu')}; const luuTheo = ${lay('luuTheo')}; const luuCua = ${lay('luuCua')};
        const dongSo = ${lay('dongSo')}; const soSanh = ${lay('soSanh')}; const doiGan = ${lay('doiGan')}; const dvMacDinh = ${lay('dvMacDinh')};
        return { luuTheo, luuCua, dongSo, soSanh, doiGan, dvMacDinh };`)();
    } catch (e) { return { loi: e.message }; }
  })();
  const DS = [{ don_vi: 'g', so_luu: 0.001 }, { don_vi: 'kg', so_luu: 1 }, { don_vi: 'gói', so_luu: 0.5, goi: true }];
  const g2 = (f2) => thu(f2);
  k('T13b xem trước B1: "(nhiều hơn 500 g)" · "(ít hơn 500 g)" · "(không đổi)"', g2(() => hh2.soSanh(1500, 1000, 'g')) === '(nhiều hơn 500 g)'
    && g2(() => hh2.soSanh(500, 1000, 'g')) === '(ít hơn 500 g)' && g2(() => hh2.soSanh(1000, 1000, 'g')) === '(không đổi)',
  js([g2(() => hh2.soSanh(1500, 1000, 'g')), g2(() => hh2.soSanh(500, 1000, 'g')), g2(() => hh2.soSanh(1000, 1000, 'g')), hh2.loi]));
  k('T13c "Máy ghi 1.000 g = 1 kg": doiGan lấy đơn vị cơ bản khác (KHÔNG lấy gói — chỉ có gói thì rỗng); không có anh em → rỗng', g2(() => hh2.doiGan(DS, 1, 'g')) === ' = 1 kg'
    && g2(() => hh2.doiGan(DS, 1.5, 'kg')) === ' = 1.500 g' && g2(() => hh2.doiGan([{ don_vi: 'quả', so_luu: 1 }], 4, 'quả')) === ''
    && g2(() => hh2.doiGan([{ don_vi: 'kg', so_luu: 1 }, { don_vi: 'gói', so_luu: 0.5, goi: true }], 2, 'kg')) === '',
  js([g2(() => hh2.doiGan(DS, 1, 'g')), g2(() => hh2.doiGan(DS, 1.5, 'kg'))]));
  k('T13d luuTheo / dongSo: 3 gói → 1.5; nguyên liệu có ô chọn gửi { so (SỐ đã đọc — KHO-DON-VI-2: "1,5" → 1.5), don_vi }; không có (máy chủ cũ / thành phẩm) gửi số cũ veLuu',
    g2(() => hh2.luuTheo(DS, '3', 'gói')) === 1.5 && js(g2(() => hh2.dongSo({ don_vi_chon: DS, he_so_doi: 0.001 }, '3', 'gói', 'thuc'))) === '{"so":3,"don_vi":"gói"}'
    && js(g2(() => hh2.dongSo({ don_vi_chon: DS, he_so_doi: 0.001 }, '1,5', 'gói', 'thuc'))) === '{"so":1.5,"don_vi":"gói"}'
    && js(g2(() => hh2.dongSo({ he_so_doi: 0.001 }, '500', 'g', 'luong'))) === '{"luong":0.5}' && g2(() => hh2.luuCua({ he_so_doi: 0.001 }, '500', 'g')) === 0.5
    && g2(() => hh2.dvMacDinh(DS)) === 'g' && g2(() => hh2.dvMacDinh(undefined)) === '',
  js([g2(() => hh2.luuTheo(DS, '3', 'gói')), g2(() => hh2.dongSo({ don_vi_chon: DS, he_so_doi: 0.001 }, '3', 'gói', 'thuc')), hh2.loi]));
  const ct = f('ChinhTonTay.jsx');
  k('T13e ChinhTonTay: GIỮ "Chỉnh tồn tay · {t.ten}", có ChonDonVi + "→ máy sẽ ghi" + soSanh + doiGan, gửi dongSo (không veLuu thẳng)', /Chỉnh tồn tay · \{t\.ten\}/.test(ct)
    && /<ChonDonVi /.test(ct) && /→ máy sẽ ghi/.test(ct) && /soSanh\(/.test(ct) && /doiGan\(/.test(ct) && /dongSo\(t, soThat, dv, 'thuc'\)/.test(ct) && !/thuc: veLuu/.test(ct));
  const nh = f('NhanHang.jsx');
  k('T13f NhanHang: ô chọn mỗi dòng, gửi dongSo(... "luong"); giá thô Number(d.gia) KHÔNG nhân so_luu; nhãn "đ / {đơn vị lưu}" thấy được', /<ChonDonVi /.test(nh)
    && /dongSo\(d, d\.nhan, d\.dv, 'luong'\)/.test(nh) && /don_gia: d\.gia === '' \? null : Number\(d\.gia\)/.test(nh) && !/so_luu/.test(nh) && /đ \/ \{d\.don_vi_luu\}/.test(nh));
  const ps = f('PhatSinh.jsx'), kke = f('KiemKe.jsx'), tnl = f('TheNguyenLieu.jsx');
  k('T13g PhatSinh · KiemKe · thẻ nguyên liệu: ô chọn + gửi dongSo (không còn luong / thuc: veLuu thẳng)', [ps, kke, tnl].every((s) => /<ChonDonVi /.test(s) && /dongSo\(/.test(s))
    && !/luong: veLuu\(/.test(ps + tnl) && !/thuc: o\(d\)\.so === '' \? '' : veLuu/.test(kke));
  // KHO-THE-1 (LUAT §6.8): khối quy cách tách ra QuyCach.jsx, nằm trong chế độ sửa của THẺ (chỉ chủ / quản lý mở được — nút bút chì theo suaDuoc)
  const qcj = f('QuyCach.jsx'), tnl2 = f('TheNguyenLieu.jsx');
  k('T13h Nguyên liệu: khối "Quy cách đóng gói" (QuyCach.jsx) gọi /kho/quy-cach (thêm + sửa / tắt), chỉ trong chế độ sửa của thẻ (suaDuoc)', /Quy cách đóng gói/.test(qcj)
    && /api\.post\('\/kho\/quy-cach'/.test(qcj) && /api\.put\(`\/kho\/quy-cach\/\$\{/.test(qcj) && /<QuyCach /.test(tnl2) && /\{sua && <SuaDauThe\b/.test(tnl2)
    && /\{suaDuoc && <button[^>]*aria-label="Sửa nguyên liệu"/.test(tnl2));
  const cdv = f('ChonDonVi.jsx'), css = f('kho.css');
  // KHO-THE-1 B1 (LUAT §6.8 — bản thử chủ quán chốt 30.11): ô chọn đơn vị thành CHIP (lớp kho-chip-dv, cao ≥ 44 px), hàng chip tự xuống dòng
  const cao = (css.match(/\.kho-chip-dv\s*\{[^}]*min-height:\s*([\d.]+)(rem|px)/) || []);
  const px = cao[2] === 'rem' ? Number(cao[1]) * 16 : Number(cao[1]);
  k('T13i ChonDonVi.jsx: chip lớp kho-chip-dv trong hàng kho-chip-hang (xuống dòng), không có danh sách → không vẽ; css chip cao ≥ 44 px', /className="kho-chip kho-chip-dv"/.test(cdv)
    && /className="kho-chip-hang"/.test(cdv) && /if \(!ds \|\| !ds\.length\) return null/.test(cdv) && px >= 44 && /\.kho-chip-hang\s*\{[^}]*flex-wrap:\s*wrap/.test(css), `cao ${px}`);

  // T13j: khoá NHÁNH VẼ (K3) — dựng ChonDonVi.jsx / ChinhTonTay.jsx thật bằng esbuild rồi vẽ HTML (khuôn thu_ANHMON1.js), không chỉ dò chuỗi
  const dung = (tep) => {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = esbuild.buildSync({
      stdin: { contents: `import C from ${JSON.stringify(path.join(kd, tep))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));`,
        resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')],
      define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent',   // utils/api.js đọc import.meta.env lúc nạp
    });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    return mo.exports.ve;
  };
  // màn dùng localStorage (utils/api.js) + window.crypto (maGuiMoi) lúc nạp / vẽ — giả tạm trong lúc vẽ, gỡ ngay sau
  const veThu = (tep, p) => {
    const cu = { localStorage: global.localStorage, window: global.window };
    global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    global.window = { crypto: require('crypto').webcrypto, localStorage: global.localStorage, location: { href: '' }, addEventListener: () => {} };
    try { return dung(tep)(p); } catch (e) { return 'LỖI ' + e.message.slice(0, 120); } finally { Object.assign(global, cu); }
  };
  const h1 = veThu('ChonDonVi.jsx', { ds: DS, value: 'gói', onChange: () => {} });
  const h0 = veThu('ChonDonVi.jsx', { ds: [], value: '', onChange: () => {} });
  k('T13j ChonDonVi vẽ thật: 3 chip g / kg / gói, đang chọn gói (aria-pressed); không "+ Thêm" khi không truyền themDuoc; danh sách rỗng → không vẽ gì',
    (h1.match(/kho-chip-dv"/g) || []).length === 3 && /aria-pressed="true">gói/.test(h1) && (h1.match(/aria-pressed="true"/g) || []).length === 1 && !/\+ Thêm/.test(h1)
    && h0 === '', h1.slice(0, 200) + ' | ' + h0.slice(0, 60));
  const hc = veThu('ChinhTonTay.jsx', { ton: { moc: 0, moc_luc: '2026-11-30T08:00:00', ton_kiem: [] }, xong: () => {}, thoi: () => {},
    thu: { id: 1, ten: 'Cà phê', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, ton: 1, ton_hien: 1000, don_vi_chon: DS } });
  k('T13k ChinhTonTay vẽ thật: "Chỉnh tồn tay · Cà phê" · "Máy ghi 1.000 g = 1 kg" · chip mặc định g (đơn vị hiện)', /Chỉnh tồn tay · <!-- -->Cà phê|Chỉnh tồn tay · Cà phê/.test(hc)
    && /Máy ghi <!-- -->1\.000<!-- --> <!-- -->g<!-- --> = 1 kg|Máy ghi 1\.000 g = 1 kg/.test(hc) && /aria-pressed="true">g</.test(hc), hc.slice(0, 300));

  // T13l (B4): ĐO THẬT ở khung 390 px — Chỉnh tồn tay vẽ thật (tên dài) + index.css + kho.css trong Chromium (Playwright có sẵn ở máy)
  // playwright KHÔNG nằm trong package.json (cổng PR chỉ có `npm ci`) → thiếu playwright / Chromium thì CHƯA KIỂM (không đếm ca, không đỏ oan) + thử tay
  let pw = null; try { pw = require('playwright'); } catch { /* máy không có playwright */ }
  let tr = null; try { tr = pw && await pw.chromium.launch(); } catch { /* có gói mà thiếu trình duyệt */ }
  if (!tr) console.log('  ~ CHƯA KIỂM ĐO390 (máy không có playwright / Chromium) — đo 390 px bằng tay trên điện thoại');
  else {
    const css = ['index.css', path.join('pages', 'Kho', 'kho.css')].map((x) => doc(path.join(CLIENT, x))).join('\n').replace(/@import[^;]+;/g, '');
    const hm = veThu('ChinhTonTay.jsx', { ton: { moc: 0, moc_luc: '2026-11-30T08:00:00', ton_kiem: [] }, xong: () => {}, thoi: () => {},
      thu: { id: 1, ten: 'Cà phê rang xay nguyên chất loại đặc biệt', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, ton: 12.5, ton_hien: 12500, don_vi_chon: DS } });
    let ket = null;
    try {
      const pg = await tr.newPage({ viewport: { width: 390, height: 800 } });
      await pg.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body>${hm}</body></html>`);
      // tràn = trang cuộn ngang HOẶC phần tử nào đó lòi ra ngoài mép phải 390 px (bị khung cha cắt thì người dùng cũng không thấy hết)
      ket = await pg.evaluate(() => ({ tran: Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ...[...document.body.querySelectorAll('*')].map((e) => Math.ceil(e.getBoundingClientRect().right - window.innerWidth))),
        cao: document.querySelector('.kho-chip-dv')?.getBoundingClientRect().height ?? 0 }));
    } catch { /* trình duyệt hỏng giữa chừng — CHƯA KIỂM, không sập bài */ } finally { await tr.close().catch(() => {}); }
    const ten390 = 'ĐO390 Chỉnh tồn tay ở khung 390 px: không tràn ngang, chip đơn vị cao ≥ 44 px';
    if (!ket) console.log(`  ~ CHƯA KIỂM ${ten390} (trình duyệt hỏng giữa chừng)`);
    else if (ket.tran <= 0 && ket.cao >= 44) console.log(`  ✓ ${ten390}`);
    else { doHong = true; console.log(`  ✗ ${ten390}  — ${js(ket)}`); }
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] sao lưu · bộ kiểm');
  const bk = doc(path.join(MAY_CHU, 'routes', 'backup.js'));
  const vt = (x) => bk.indexOf(`name: '${x}'`);
  k('S1 BACKUP_TABLES có kho_quy_cach, sau kho_nguyen_lieu (cha trước con)', vt('kho_quy_cach') > 0 && vt('kho_nguyen_lieu') < vt('kho_quy_cach'));
  k('S2 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_KHODONVI1\.js'\)/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));

  sv.close();
  datGio(null);
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  if (doHong) console.log('  ✗ ĐO390 hỏng (dòng riêng, ngoài dòng tổng) → bài thoát 1\n');
  process.exit(hong || doHong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
