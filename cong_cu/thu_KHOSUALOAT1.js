#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════
 *  THỬ KHO-SUA-LOAT-1 — sửa nguyên liệu từng cái / cả loạt qua MỘT hàm (lý do bắt buộc, so giá trị cũ, một giao dịch, nhật ký từng ô) ·
 *  nhà cung cấp (màn riêng, sửa có lý do) · ba quyền kho ở "Ai được làm gì" (chép từ hai khoá pos_settings cũ) · chỉ chủ quán lưu phân quyền ·
 *  B-THE-1 lô 0 đ không kéo giá nhập về 0 · B-THE-2 ảnh nguyên liệu tự hạ chất lượng.
 * ════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHOSUALOAT1.js [--may-chu <thư mục server>]
 *  Khuôn thu_KHOTHE1.js: database.js thật + libsql trên kho TẠM, route thật (kho + users) qua app.listen(0), JWT theo vai trò, TZ=UTC,
 *  đồng hồ giả (`datGio` = giờ Việt Nam). Hàm màn (chung.js) gọi THẬT bằng import; anh.js dựng thật bằng esbuild (khuôn thu_ANHMON2.js).
 *  Số mong đợi TÍNH TAY (ghi cạnh từng ca).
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
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khosualoat1_'));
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
process.env.JWT_SECRET = 'thu_khosualoat1_' + DateGoc.now();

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
const js = (x) => JSON.stringify(x);
const KB = 1024;

/** Dựng anh.js thật (thay utils/api bằng khối rỗng) → module. Khuôn thu_ANHMON2.js. */
async function dungAnh() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    entryPoints: [path.join(KD, 'anh.js')], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'khong-api', setup(b) {
      b.onResolve({ filter: /utils\/api$/ }, () => ({ path: 'api', namespace: 'rong' }));
      b.onLoad({ filter: /.*/, namespace: 'rong' }, () => ({ contents: 'export const api = {};', loader: 'js' }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/users', require(path.join(MAY_CHU, 'routes', 'users.js')));
  const kho = nap('kho/duong.js');
  if (typeof kho === 'function') app.use('/api/pos/kho', kho);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a).catch(() => null);
  const mot = async (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_sl', 'manager'], ['nv', 'nv_sl', 'staff']]) {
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
  const nl = (id) => mot('SELECT * FROM kho_nguyen_lieu WHERE id = ?', [id]);
  const quyen = (vai, ma, duoc) => ghiDb('INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES (?, ?, ?)', [vai, ma, duoc ? 1 : 0]);
  const caiDat = (khoa, v) => ghiDb('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [khoa, v]);
  const demNK = async (dk = '1 = 1', a = []) => Number((await mot(`SELECT COUNT(*) AS n FROM kho_nhat_ky_sua WHERE ${dk}`, a))?.n ?? -1);
  const demDB = async (dk = '1 = 1', a = []) => Number((await mot(`SELECT COUNT(*) AS n FROM kho_dien_bien WHERE ${dk}`, a))?.n ?? -1);
  const suaLoat = (ai, thay_doi, ly_do) => goi(ai, 'PUT', '/kho/nguyen-lieu', { thay_doi, ly_do });
  const suaMot = (ai, id, thay_doi, ly_do) => goi(ai, 'PUT', `/kho/nguyen-lieu/${id}`, { thay_doi, ly_do });
  let soMa = 0;
  const nhan = (dong) => goi('chu', 'POST', '/kho/phieu-nhan', { ma_gui: 'pn' + ++soMa, dong });
  const LY_DO = 'Nhà cung cấp đổi giá';

  console.log('\nTHỬ KHO-SUA-LOAT-1 — một đường sửa · lý do · nhật ký · nhà cung cấp · quyền kho · chỉ chủ quán lưu phân quyền');
  datGio('2026-12-02T09:00:00');
  const nhom1 = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu, hao_hut_cho_phep) VALUES ('Dược liệu thử', 1, 3)"))?.lastInsertRowid);
  const nhom2 = Number((await ghiDb("INSERT INTO kho_nhom_nguyen_lieu (ten, thu_tu, hao_hut_cho_phep) VALUES ('Rau thử', 2, 5)"))?.lastInsertRowid);
  const ncc1 = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten) VALUES ('Lãn Ông thử')"))?.lastInsertRowid);
  const ncc2 = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten) VALUES ('Chợ Mơ thử')"))?.lastInsertRowid);
  const nccNgung = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten, dang_dung) VALUES ('Ngừng thử', 0)"))?.lastInsertRowid);
  const taoNL = async (ten, chip, nhom, ncc, them) => {
    const r = await goi('chu', 'POST', '/kho/nguyen-lieu', { ten, don_vi: chip, nhom_id: nhom, nha_cung_cap_id: ncc });
    const id = Number(r.id);
    const cot = Object.keys(them);
    if (cot.length) await ghiDb(`UPDATE kho_nguyen_lieu SET ${cot.map((c) => c + ' = ?').join(', ')} WHERE id = ?`, [...cot.map((c) => them[c]), id]);
    return id;
  };
  const taoDo = await taoNL('Táo đỏ', 'g', nhom1, ncc1, { gia_nhap: 180000, han_ngay: 180, ton_toi_thieu: 0.5, kiem_hang_ngay: 1, ghi_chu: 'gc' });
  const kyTu = await taoNL('Kỷ tử', 'g', nhom1, ncc1, { gia_nhap: 240000, han_ngay: 180, ton_toi_thieu: 0.3 });
  const caRot = await taoNL('Cà rốt', 'g', nhom2, ncc2, { gia_nhap: 22000, han_ngay: 5, ton_toi_thieu: 2 });
  const canTay = await taoNL('Cần tây', 'g', nhom2, ncc2, { gia_nhap: 35000, han_ngay: 4, ton_toi_thieu: 1.5 });
  const daoLo = await taoNL('Đào lô', 'g', nhom2, ncc1, {});
  const coLo = await nhan([{ nguyen_lieu_id: daoLo, luong: 1, don_gia: 50000 }]);
  k('S0 dựng dữ liệu: 5 nguyên liệu + một phiếu nhận (Đào lô, Lãn Ông thử)', [taoDo, kyTu, caRot, canTay, daoLo].every((x) => x > 0) && coLo.status === 200, moTa(coLo));
  await ghiDb('UPDATE kho_phieu SET nha_cung_cap_id = ? WHERE id = ?', [ncc1, Number(coLo.phieu?.id)]);   // phiếu nhận trả { phieu, dong }
  const goc0 = await nl(taoDo);

  // ════════ B1 — quyền: quản lý mặc định CHƯA có kho_sua_nguyen_lieu ════════
  muc('B1 / B2 · quyền kho');
  const nv0 = await mot("SELECT allowed FROM pos_permissions WHERE role = 'manager' AND permission = 'kho_sua_nguyen_lieu'");
  k('S17a bước nâng cấp gieo quyền: quản lý kho_sua_nguyen_lieu = 0 (mặc định TẮT)', nv0 && Number(nv0.allowed) === 0, js(nv0));
  const qlChua = await suaMot('ql', taoDo, { gia_nhap: { cu: 180000, moi: 1 } }, LY_DO);
  k('S17b quản lý CHƯA được cấp → 403, giá không đổi', qlChua.status === 403 && Number((await nl(taoDo)).gia_nhap) === 180000, moTa(qlChua));
  // vòng soát 1: cờ duoc_sua (màn ẩn / hiện nút sửa) theo ĐÚNG luật máy chủ — quản lý chưa cấp false, cấp rồi true, nhân viên false, chủ quán true
  const coSua = async (ai) => [(await goi(ai, 'GET', '/kho/nguyen-lieu')).duoc_sua, (await goi(ai, 'GET', '/kho/nha-cung-cap')).duoc_sua];
  const cs0 = await coSua('ql');
  await quyen('manager', 'kho_sua_nguyen_lieu', 1);
  const cs1 = await coSua('ql');
  await quyen('manager', 'kho_sua_nguyen_lieu', 0);
  const csNv = (await goi('nv', 'GET', '/kho/nguyen-lieu')).duoc_sua;
  const csChu = await coSua('chu');
  k('V1c duoc_sua (nguyên liệu · nhà cung cấp): quản lý chưa cấp [false,false] · cấp rồi [true,true] · nhân viên false · chủ quán [true,true]',
    js(cs0) === '[false,false]' && js(cs1) === '[true,true]' && csNv === false && js(csChu) === '[true,true]', js({ cs0, cs1, csNv, csChu }));

  // ════════ A1 / A4 — sửa một (chủ quán) ════════
  muc('A1 / A4 · sửa một');
  const nk0 = await demNK();
  const db0 = await demDB();
  const s1 = await suaMot('chu', taoDo, { gia_nhap: { cu: 180000, moi: 189000 } }, LY_DO);
  const n1 = await nl(taoDo);
  k('S1a chủ quán sửa giá Táo đỏ 180.000 → 189.000 có lý do → 200, cột giá đổi', s1.status === 200 && Number(n1?.gia_nhap) === 189000, moTa(s1));
  k('S1b CHỈ cột giá đổi: tên · nhóm · NCC · hạn · ngưỡng · kiểm hằng ngày · ghi chú · đơn vị giữ nguyên', ['ten', 'nhom_id', 'nha_cung_cap_id', 'han_ngay',
    'ton_toi_thieu', 'kiem_hang_ngay', 'ghi_chu', 'don_vi_luu', 'don_vi_hien', 'he_so_doi', 'dang_dung'].every((c) => String(n1?.[c]) === String(goc0[c])),
  js({ truoc: goc0, sau: n1 }));
  const nk1 = await q("SELECT * FROM kho_nhat_ky_sua WHERE doi_tuong = 'nguyen_lieu' AND doi_tuong_id = ? ORDER BY id", [taoDo]);
  k('S13 nhật ký MỘT dòng: đối tượng · id · tên lúc đó · trường gia_nhap · cũ "180.000" → mới "189.000" · lý do · người · lúc (giờ VN, không hậu tố) · mã lượt',
    (await demNK()) - nk0 === 1 && nk1.length === 1 && nk1[0].ten === 'Táo đỏ' && nk1[0].truong === 'gia_nhap' && /180\.000/.test(nk1[0].cu) && /189\.000/.test(nk1[0].moi)
    && nk1[0].ly_do === LY_DO && nk1[0].nguoi === chu.username && nk1[0].luc === '2026-12-02T09:00:00' && !!nk1[0].ma_luot, js(nk1));
  const db1 = await q('SELECT * FROM kho_dien_bien ORDER BY id DESC LIMIT 1');
  k('S1c MỘT dòng Diễn biến "sua_nguyen_lieu": "<người> sửa 1 nguyên liệu — <lý do>", chủ quán sửa → KHÔNG chú ý', (await demDB()) - db0 === 1
    && db1[0]?.loai === 'sua_nguyen_lieu' && /sửa 1 nguyên liệu/.test(db1[0]?.chi_tiet || '') && (db1[0]?.chi_tiet || '').includes(LY_DO)
    && Number(db1[0]?.chu_y) === 0, js(db1));

  // ════════ A1 — sửa loạt 3 nguyên liệu (quản lý ĐÃ được cấp) ════════
  muc('A1 · sửa loạt (quản lý được cấp)');
  await quyen('manager', 'kho_sua_nguyen_lieu', 1);
  const nk2 = await demNK();
  const db2 = await demDB();
  const s2 = await suaLoat('ql', [
    { id: kyTu, gia_nhap: { cu: 240000, moi: 252000 } },
    { id: caRot, ten: { cu: 'Cà rốt', moi: 'Cà rốt Đà Lạt' }, han_ngay: { cu: 5, moi: 7 } },
    { id: canTay, ton_toi_thieu: { cu: 1.5, moi: 2 } },
  ], 'Sửa nhập nhầm');
  const [k2, c2, t2] = [await nl(kyTu), await nl(caRot), await nl(canTay)];
  k('S2a quản lý được cấp sửa 3 nguyên liệu → 200, đúng cột: Kỷ tử 252.000 · Cà rốt "Cà rốt Đà Lạt" hạn 7 · Cần tây ngưỡng 2', s2.status === 200
    && Number(k2.gia_nhap) === 252000 && c2.ten === 'Cà rốt Đà Lạt' && Number(c2.han_ngay) === 7 && Number(t2.ton_toi_thieu) === 2 && Number(c2.gia_nhap) === 22000, moTa(s2));
  const nkL = await q('SELECT ma_luot, truong FROM kho_nhat_ky_sua ORDER BY id DESC LIMIT ?', [Math.max(0, (await demNK()) - nk2)]);
  k('S2b nhật ký mỗi trường một dòng (4 dòng), CÙNG một mã lượt', nkL.length === 4 && new Set(nkL.map((x) => x.ma_luot)).size === 1, js(nkL));
  const nkNg = await mot("SELECT cu, moi FROM kho_nhat_ky_sua WHERE doi_tuong_id = ? AND truong = 'ton_toi_thieu' ORDER BY id DESC LIMIT 1", [canTay]);
  k('V2a nhật ký ngưỡng cùng đơn vị với bảng / hộp xem lại (đơn vị HIỆN): Cần tây 1,5 kg → 2 kg ghi "1.500 g" → "2.000 g"', nkNg?.cu === '1.500 g' && nkNg?.moi === '2.000 g', js(nkNg));
  const dbL = await q("SELECT * FROM kho_dien_bien WHERE loai = 'sua_nguyen_lieu' ORDER BY id DESC LIMIT 1");
  k('S2c ĐÚNG một dòng Diễn biến cho cả lượt: "sửa 3 nguyên liệu — Sửa nhập nhầm", quản lý sửa → CHÚ Ý', (await demDB()) - db2 === 1
    && /sửa 3 nguyên liệu/.test(dbL[0]?.chi_tiet || '') && (dbL[0]?.chi_tiet || '').includes('Sửa nhập nhầm') && Number(dbL[0]?.chu_y) === 1, js(dbL));

  // ════════ A1 — chống ghi đè, một giao dịch ════════
  muc('A1 · chống ghi đè · một giao dịch');
  const nk3 = await demNK();
  const s3 = await suaMot('chu', kyTu, { gia_nhap: { cu: 240000, moi: 1 } }, LY_DO);
  k('S3 "cũ" lệch (người khác vừa sửa 240.000 → 252.000) → 409 DA_CO_NGUOI_SUA nêu tên + id, giá giữ 252.000, không nhật ký', s3.status === 409
    && s3.code === 'DA_CO_NGUOI_SUA' && Number(s3.id) === kyTu && /Kỷ tử/.test(s3.error || '') && Number((await nl(kyTu)).gia_nhap) === 252000 && (await demNK()) === nk3, moTa(s3));
  const db4 = await demDB();
  const s4 = await suaLoat('chu', [
    { id: taoDo, han_ngay: { cu: 180, moi: 200 } },
    { id: kyTu, han_ngay: { cu: 180, moi: 200 } },
    { id: canTay, ten: { cu: 'Cần tây', moi: 'Táo đỏ' } },
  ], 'Sửa nhập nhầm');
  k('S4 dòng thứ 3 trùng tên → 409 TEN_TRUNG + id dòng 3; dòng 1–2 KHÔNG ghi (hạn vẫn 180), không nhật ký, không Diễn biến', s4.status === 409
    && s4.code === 'TEN_TRUNG' && Number(s4.id) === canTay && Number((await nl(taoDo)).han_ngay) === 180 && Number((await nl(kyTu)).han_ngay) === 180
    && (await demNK()) === nk3 && (await demDB()) === db4, moTa(s4));
  const s4b = await suaLoat('chu', [{ id: taoDo, ten: { cu: 'Táo đỏ', moi: 'Trùng mới' } }, { id: kyTu, ten: { cu: 'Kỷ tử', moi: 'TRÙNG  MỚI' } }], 'Sửa nhập nhầm');
  k('S4b hai dòng cùng lượt đổi về CÙNG tên (lỗi lộ khi đang ghi) → 409 TEN_TRUNG + id dòng 2; dòng 1 KHÔNG còn tên mới', s4b.status === 409
    && s4b.code === 'TEN_TRUNG' && Number(s4b.id) === kyTu && (await nl(taoDo)).ten === 'Táo đỏ' && (await demNK()) === nk3, moTa(s4b));
  const [p1, p2] = await Promise.all([suaMot('chu', caRot, { gia_nhap: { cu: 22000, moi: 23000 } }, LY_DO), suaMot('ql', caRot, { gia_nhap: { cu: 22000, moi: 24000 } }, LY_DO)]);
  k('S5 hai người cùng bấm Lưu một ô (cùng "cũ" 22.000) → một 200 một 409; nhật ký giá Cà rốt đúng 1 dòng', js([p1.status, p2.status].sort()) === '[200,409]'
    && (await demNK("truong = 'gia_nhap' AND doi_tuong_id = ?", [caRot])) === 1 && [23000, 24000].includes(Number((await nl(caRot)).gia_nhap)), `${moTa(p1)} / ${moTa(p2)}`);
  const giaCaRot = Number((await nl(caRot)).gia_nhap);

  // ════════ A2 — trường cấm, kiểm giá trị ════════
  muc('A2 · trường được / không được sửa');
  const cam = [];
  for (const [truong, cu, moi] of [['don_vi_luu', 'kg', 'g'], ['he_so_doi', 0.001, 1], ['ton', 0, 5], ['gia_von', 0, 1], ['ghi_chu', 'gc', 'x'], ['kiem_hang_ngay', 1, 0]]) {
    const r = await suaMot('chu', taoDo, { [truong]: { cu, moi } }, LY_DO);
    if (r.status !== 400) cam.push(`${truong} → ${moTa(r)}`);
  }
  const n6 = await nl(taoDo);
  k('S6 gửi đơn vị lưu / tỉ lệ / tồn / giá vốn / ghi chú / kiểm hằng ngày → 400, không cột nào đổi', !cam.length && n6.don_vi_luu === 'kg' && String(n6.he_so_doi) === String(goc0.he_so_doi)
    && n6.ghi_chu === 'gc' && Number(n6.kiem_hang_ngay) === 1 && (await demNK()) === nk3 + 1, cam.join(' · ') || js(n6));
  const sai = [];
  for (const [ten, thay] of [['tên trống', { ten: { cu: 'Táo đỏ', moi: '   ' } }], ['nhóm không có', { nhom_id: { cu: nhom1, moi: 99999 } }],
    ['NCC ngừng dùng', { nha_cung_cap_id: { cu: ncc1, moi: nccNgung } }], ['giá âm', { gia_nhap: { cu: 189000, moi: -1 } }], ['hạn chữ', { han_ngay: { cu: 180, moi: 'abc' } }],
    ['ngưỡng âm', { ton_toi_thieu: { cu: 0.5, moi: -2 } }], ['thiếu "cũ"', { gia_nhap: { moi: 5 } }],
    ['hạn lẻ 1,5', { han_ngay: { cu: 180, moi: 1.5 } }], ['hạn 0', { han_ngay: { cu: 180, moi: 0 } }], ['hạn 3651', { han_ngay: { cu: 180, moi: 3651 } }]]) {
    const r = await suaMot('chu', taoDo, thay, LY_DO);
    if (r.status !== 400) sai.push(`${ten} → ${moTa(r)}`);
  }
  k('S7 tên trống · nhóm không có · NCC ngừng dùng · giá âm · hạn chữ · ngưỡng âm · thiếu "cũ" · hạn 1,5 / 0 / 3651 (V1b: cùng vị từ soNgayNguyen của lô) → 400; dữ liệu giữ nguyên',
    !sai.length && Number((await nl(taoDo)).gia_nhap) === 189000 && (await demNK()) === nk3 + 1, sai.join(' · '));
  const bot = await taoNL('Bột thử', 'g', null, null, {});
  const s8 = await suaMot('chu', bot, { don_vi: { cu: 'g', moi: 'ml' } }, 'Sửa nhập nhầm');
  const nBot = await nl(bot);
  k('S8a thẻ đổi đơn vị khi CHƯA dùng (g → ml) → 200, đơn vị lưu lít / hiện ml, có nhật ký trường đơn vị', s8.status === 200 && nBot.don_vi_luu === 'lít'
    && nBot.don_vi_hien === 'ml' && (await demNK("doi_tuong_id = ? AND truong = 'don_vi'", [bot])) === 1, moTa(s8));
  const s8b = await suaMot('chu', daoLo, { don_vi: { cu: 'g', moi: 'ml' } }, 'Sửa nhập nhầm');
  k('S8b đổi đơn vị khi ĐÃ có lô → 409 DON_VI_DA_DUNG, đơn vị giữ kg', s8b.status === 409 && s8b.code === 'DON_VI_DA_DUNG' && (await nl(daoLo)).don_vi_luu === 'kg', moTa(s8b));

  // ════════ A3 — lý do ════════
  muc('A3 · lý do');
  const lyDoSai = [];
  for (const [ten, ld] of [['không gửi', undefined], ['khoảng trắng', '   '], ['201 ký tự', 'x'.repeat(201)]]) {
    const r = await suaMot('chu', taoDo, { han_ngay: { cu: 180, moi: 181 } }, ld);
    if (r.status !== 400 || (ten !== '201 ký tự' && r.code !== 'THIEU_LY_DO')) lyDoSai.push(`${ten} → ${moTa(r)}`);
  }
  k('S9a thiếu lý do / chỉ khoảng trắng → 400 THIEU_LY_DO; 201 ký tự → 400; hạn giữ 180, không nhật ký', !lyDoSai.length && Number((await nl(taoDo)).han_ngay) === 180
    && (await demNK()) === nk3 + 2, lyDoSai.join(' · '));
  const s9 = await suaMot('chu', taoDo, { han_ngay: { cu: 180, moi: 181 } }, '  ' + 'y'.repeat(200) + '  ');
  k('S9b lý do ĐÚNG 200 ký tự (sau trim) → 200 (ca biên trên)', s9.status === 200 && Number((await nl(taoDo)).han_ngay) === 181, moTa(s9));
  await quyen('manager', 'kho_sua_nguyen_lieu', 0);
  const s10 = await goi('ql', 'POST', '/kho/nguyen-lieu', { ten: 'Thêm không lý do', don_vi: 'g' });
  k('S10 (K5) quản lý CHƯA có quyền sửa vẫn THÊM nguyên liệu, không lý do → 200 (chủ quán chốt điểm 4)', s10.status === 200 && Number(s10.id) > 0, moTa(s10));
  const xoaNl = Number(s10.id);
  const x1 = await goi('ql', 'DELETE', `/kho/nguyen-lieu/${xoaNl}`, { ly_do: 'Thêm nhầm' });
  const x2 = await goi('chu', 'DELETE', `/kho/nguyen-lieu/${xoaNl}`);
  const x3 = await goi('chu', 'DELETE', `/kho/nguyen-lieu/${xoaNl}`, { ly_do: 'Thêm nhầm' });
  k('S11 xoá: quản lý chưa có quyền → 403; chủ quán thiếu lý do → 400; có lý do → 200, mất dòng, nhật ký trường "xoa"', x1.status === 403 && x2.status === 400
    && x3.status === 200 && !(await nl(xoaNl)) && (await demNK("doi_tuong_id = ? AND truong = 'xoa'", [xoaNl])) === 1, `${moTa(x1)} / ${moTa(x2)} / ${moTa(x3)}`);
  const nk12 = await demNK();
  const db12 = await demDB();
  const s12 = await suaMot('chu', taoDo, { gia_nhap: { cu: 189000, moi: 189000 }, ten: { cu: 'Táo đỏ', moi: 'Táo đỏ' } }, LY_DO);
  k('S12 không thay đổi gì thật (mới = đang có) → 200, KHÔNG nhật ký, KHÔNG Diễn biến', s12.status === 200 && (await demNK()) === nk12 && (await demDB()) === db12, moTa(s12));

  // ════════ A4 — đổi nhóm: MỘT dòng Diễn biến có % hao hụt ════════
  muc('A4 · đổi nhóm');
  const dn0 = await demDB("loai = 'doi_nhom'");
  const db14 = await demDB();
  const s14 = await suaMot('chu', taoDo, { nhom_id: { cu: nhom1, moi: nhom2 } }, 'Xếp lại nhóm');
  const dong14 = await mot('SELECT * FROM kho_dien_bien ORDER BY id DESC LIMIT 1');
  k('S14 đổi nhóm Dược liệu thử → Rau thử: ĐÚNG một dòng Diễn biến (sua_nguyen_lieu) chứa "3% → 5%", không thêm dòng doi_nhom', s14.status === 200
    && (await demDB()) - db14 === 1 && dong14?.loai === 'sua_nguyen_lieu' && /3% → 5%/.test(dong14?.chi_tiet || '') && (await demDB("loai = 'doi_nhom'")) === dn0, js(dong14));

  // ════════ A5 — ngưỡng chỉ còn một đường ════════
  muc('A5 · ngưỡng');
  const ng1 = await goi('chu', 'PUT', '/kho/nguong', { nguyen_lieu: [{ id: taoDo, ton_toi_thieu: 9 }] });
  k('S15a PUT /kho/nguong có ton_toi_thieu → 400, ngưỡng giữ 0,5', ng1.status === 400 && Number((await nl(taoDo)).ton_toi_thieu) === 0.5, moTa(ng1));
  const ng2 = await goi('ql', 'PUT', '/kho/nguong', { nguyen_lieu: [{ id: taoDo, kiem_hang_ngay: 0 }] });
  k('S15b (K5) PUT /kho/nguong chỉ "Kiểm hằng ngày" → 200, cột đổi', ng2.status === 200 && Number((await nl(taoDo)).kiem_hang_ngay) === 0, moTa(ng2));
  const khoDir = path.join(MAY_CHU, 'kho');
  const ghiNgoai = fs.readdirSync(khoDir).filter((f) => f.endsWith('.js') && f !== 'ghiNguyenLieu.js').flatMap((f) => {
    const s = doc(path.join(khoDir, f));
    const ra = [];
    for (const m of s.matchAll(/UPDATE kho_nguyen_lieu SET ([^`'"]*?)(WHERE|`|'|")/g)) {
      const cot = m[1].match(/\b(ten|ten_chuan|nhom_id|nha_cung_cap_id|gia_nhap|han_ngay|ton_toi_thieu|dang_dung)\b/g) || [];
      const duoc = f === 'loNguyenLieu.js' ? ['gia_nhap', 'han_ngay'] : [];
      if (cot.some((c) => !duoc.includes(c)) || /\$\{/.test(m[1])) ra.push(`${f}: ${m[0].slice(0, 70)}`);
    }
    if (/UPDATE kho_nha_cung_cap/.test(s)) ra.push(`${f}: còn câu ghi nhà cung cấp ngoài hàm sửa`);   // vòng lặp POST chung (thêm) giữ — S27b canh PUT cũ
    return ra;
  });
  k('S16a ngoài ghiNguyenLieu.js không còn câu ghi cột A2 của nguyên liệu (trừ giá / hạn theo lô ở loNguyenLieu.js), không còn đường ghi nhà cung cấp',
    !ghiNgoai.length, ghiNgoai.join(' · '));
  k('S16b Kiểm hằng ngày (KHO-GON-3 tách khỏi Cài đặt kho) không có ô ngưỡng (ton_toi_thieu); duLieu.js không còn suaNguyenLieu (ghi đè 12 cột)', !/ton_toi_thieu/.test(doc(path.join(KD, 'KiemHangNgay.jsx')))
    && /kiem_hang_ngay/.test(doc(path.join(KD, 'KiemHangNgay.jsx'))) && !/suaNguyenLieu/.test(doc(path.join(khoDir, 'duLieu.js'))));

  // ════════ B1 — nhân viên không bao giờ (chặn theo vai trò) ════════
  muc('B1 · chặn nhân viên theo vai trò');
  await quyen('staff', 'kho_sua_nguyen_lieu', 1);
  await quyen('staff', 'kho_chinh_tay', 1);
  const nvSua = await suaMot('nv', taoDo, { han_ngay: { cu: 181, moi: 1 } }, LY_DO);
  const qk = nap('kho/quyenKho.js');
  const qkCo = typeof qk.co === 'function';
  const qkNv = qkCo ? [await qk.co(db, 'staff', 'kho_sua_nguyen_lieu'), await qk.co(db, 'staff', 'kho_chinh_tay')] : null;
  const gnl = nap('kho/ghiNguyenLieu.js');
  const { trongGiaoDich } = nap('routes/wallets.js');
  let hamNv = null;
  try {
    hamNv = await trongGiaoDich(async (tx) => {
      const r = await gnl.sua(tx, { doiTuong: 'nguyen_lieu', thayDoi: [{ id: taoDo, han_ngay: { cu: 181, moi: 2 } }], lyDo: LY_DO, nguoi: 'nv_sl', vaiTro: 'staff',
        luc: '2026-12-02T09:00:00' });
      return r.loi ? { ...r, huy: true } : r;
    });
  } catch (e) { hamNv = { nem: e.message }; }
  k('S18 nhân viên CÓ dòng allowed = 1: PUT → 403; gọi thẳng hàm sửa (vai staff) → 403; quyenKho.co staff sửa / chỉnh tay = false; hạn giữ 181',
    nvSua.status === 403 && hamNv?.loi?.[0] === 403 && qkCo && js(qkNv) === '[false,false]' && Number((await nl(taoDo)).han_ngay) === 181, `${moTa(nvSua)} · ${js(hamNv)} · ${js(qkNv)}`);
  const qkQl = qkCo ? await qk.co(db, 'manager', 'kho_xuat_khong_duyet') : null;
  k('B1 quản lý xuất luôn tự duyệt: quyenKho.co(manager, kho_xuat_khong_duyet) = true dù không có dòng', qkQl === true, js(qkQl));

  // ════════ B2 — bước nâng cấp chép đúng lựa chọn cũ ════════
  muc('B2 · bước nâng cấp 049');
  const buoc = nap('nang_cap/049_sua_nguyen_lieu.js');
  const tx0 = { query: (s, a) => db.query(s, a), queryOne: (s, a) => db.queryOne(s, a), run: (s, a) => db.run(s, a) };
  const BA = ['kho_sua_nguyen_lieu', 'kho_chinh_tay', 'kho_xuat_khong_duyet'];
  const docBa = async () => (await q(`SELECT role, permission, allowed FROM pos_permissions WHERE permission IN ('kho_sua_nguyen_lieu', 'kho_chinh_tay',
    'kho_xuat_khong_duyet') ORDER BY role, permission`)).map((r) => `${r.role}.${r.permission}=${r.allowed}`).join(' ');
  const toHop = [];
  for (const [ql, nvDuyet, mong] of [['1', '0', [1, 1]], ['1', '1', [1, 0]], ['0', '0', [0, 1]], ['0', '1', [0, 0]]]) {
    await ghiDb("DELETE FROM pos_permissions WHERE permission IN ('kho_sua_nguyen_lieu', 'kho_chinh_tay', 'kho_xuat_khong_duyet')");
    await caiDat('kho_ql_chinh_tay', ql);
    await caiDat('kho_px_nv_can_duyet', nvDuyet);
    let loi = '';
    try { await buoc.chay(tx0, { themCot: async () => {} }); } catch (e) { loi = e.message; }
    const ra = await docBa();
    const mongDoi = `manager.kho_chinh_tay=${mong[0]} manager.kho_sua_nguyen_lieu=0 manager.kho_xuat_khong_duyet=1 owner.kho_chinh_tay=1 owner.kho_sua_nguyen_lieu=1 `
      + `owner.kho_xuat_khong_duyet=1 staff.kho_chinh_tay=0 staff.kho_sua_nguyen_lieu=0 staff.kho_xuat_khong_duyet=${mong[1]}`;
    if (ra !== mongDoi || loi || typeof buoc.chay !== 'function') toHop.push(`ql ${ql} / nv cần duyệt ${nvDuyet}: ${loi || buoc.loiNap || ra}`);
  }
  k('S19a 4 tổ hợp (ql chỉnh tay 1/0 × nv cần duyệt 0/1) → đúng 9 dòng quyền mỗi lần (quản lý chỉnh tay = khoá cũ; nhân viên xuất không duyệt = khoá cũ "0")',
    !toHop.length, toHop.join(' | '));
  await quyen('manager', 'kho_chinh_tay', 0);
  await caiDat('kho_ql_chinh_tay', '1');   // khoá cũ nói "1" — bước chép đè (OR REPLACE) sẽ đổi dòng 0 chủ quán vừa đặt
  const truocChayLai = await docBa();
  try { await buoc.chay(tx0, { themCot: async () => {} }); } catch { /* đỏ ở ca dưới */ }
  k('S19b chạy lại bước 049 → KHÔNG đổi (lựa chọn chủ quán đã sửa sau đó giữ nguyên)', (await docBa()) === truocChayLai && /manager\.kho_chinh_tay=0/.test(truocChayLai), truocChayLai);
  k('S28 bảng nhật ký có trong sao lưu (BACKUP_TABLES của backup.js)', /name:\s*'kho_nhat_ky_sua'/.test(doc(path.join(MAY_CHU, 'routes', 'backup.js'))));

  // ════════ B2 — sau nâng cấp CHỈ đọc pos_permissions ════════
  muc('B2 · chỉnh tồn tay / xuất theo pos_permissions');
  await caiDat('kho_ql_chinh_tay', '1');
  await quyen('manager', 'kho_chinh_tay', 0);
  const ton1 = await goi('ql', 'GET', '/kho/ton');
  const ct1 = await goi('ql', 'POST', '/kho/chinh-tay', { ly_do: 'đếm lại', nguyen_lieu_id: daoLo, thuc: 0.9, moc: ton1.moc, moc_luc: ton1.moc_luc });
  k('S20a khoá cũ kho_ql_chinh_tay = "1" nhưng quyền kho_chinh_tay = 0 → quản lý KHÔNG chỉnh tay (GET /ton duoc_chinh_tay false, POST 403)',
    ton1.duoc_chinh_tay === false && ct1.status === 403 && ct1.code === 'KHONG_CO_QUYEN', `${ton1.duoc_chinh_tay} · ${moTa(ct1)}`);   // vòng soát 1: cùng mã với sửa nguyên liệu
  await caiDat('kho_ql_chinh_tay', '0');
  await quyen('manager', 'kho_chinh_tay', 1);
  const ton2 = await goi('ql', 'GET', '/kho/ton');
  const ct2 = await goi('ql', 'POST', '/kho/chinh-tay', { ly_do: 'đếm lại', nguyen_lieu_id: daoLo, thuc: 0.9, moc: ton2.moc, moc_luc: ton2.moc_luc });
  k('S20b (K5) quyền kho_chinh_tay = 1 (khoá cũ "0") → quản lý chỉnh tay được (duoc_chinh_tay true, POST không 403)', ton2.duoc_chinh_tay === true
    && ct2.status === 200, `${ton2.duoc_chinh_tay} · ${moTa(ct2)}`);
  const ct3 = await goi('chu', 'GET', '/kho/ton');
  k('S20c (K5) chủ quán luôn chỉnh tay', ct3.duoc_chinh_tay === true, String(ct3.duoc_chinh_tay));
  const ps = async (ma) => goi('nv', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', muc: [{ nguyen_lieu_id: daoLo, luong: 0.01 }], ma_gui: ma });
  await caiDat('kho_px_nv_can_duyet', '0');
  await quyen('staff', 'kho_xuat_khong_duyet', 0);
  const ps1 = await ps('ps-1');
  await caiDat('kho_px_nv_can_duyet', '1');
  await quyen('staff', 'kho_xuat_khong_duyet', 1);
  const ps2 = await ps('ps-2');
  k('S20d nhân viên xuất (phát sinh): khoá cũ "0" mà quyền 0 → CHỜ duyệt; quyền 1 mà khoá cũ "1" → tự duyệt (K5)', ps1.phieu?.trang_thai === 'cho_duyet'
    && ps2.phieu?.trang_thai === 'da_duyet', `${moTa(ps1)} ${ps1.phieu?.trang_thai} / ${moTa(ps2)} ${ps2.phieu?.trang_thai}`);
  await quyen('staff', 'kho_xuat_khong_duyet', 0);
  const cd = await goi('chu', 'GET', '/kho/cai-dat-viec');
  const cdPut = await goi('chu', 'PUT', '/kho/cai-dat-viec', { ql_chinh_tay: 1 });
  k('S20e GET /cai-dat-viec không còn ql_chinh_tay / nv_can_duyet; PUT ql_chinh_tay → 400 (quyền ở "Ai được làm gì")', cd.status === 200
    && !('ql_chinh_tay' in cd) && !('nv_can_duyet' in cd) && cdPut.status === 400, `${js(cd)} / ${moTa(cdPut)}`);
  const dm = await goi('chu', 'GET', '/kho/dinh-muc');
  k('S20f Định mức không còn trả nv_can_duyet; DinhMuc.jsx / CaiDatKho.jsx không còn công tắc kho_px_nv_can_duyet / ql_chinh_tay', dm.status === 200 && !('nv_can_duyet' in dm)
    && !/kho_px_nv_can_duyet|nv_can_duyet|ql_chinh_tay/.test(doc(path.join(KD, 'DinhMuc.jsx')) + doc(path.join(KD, 'CaiDatKho.jsx'))), moTa(dm));
  k('B2 Kho › Việc cố định có dòng dẫn tới "Ai được làm gì" (/settings?the=permissions)', /settings\?the=permissions/.test(doc(path.join(KD, 'ViecCoDinh.jsx'))));

  // ════════ B3 / B4 — "Ai được làm gì" ════════
  muc('B3 / B4 · Ai được làm gì');
  await quyen('manager', 'manage_permissions', 1);
  // QUYEN-THEM-1 luật 4 (chủ quán duyệt 23.12): "Ai được làm gì" chỉ chủ quán — quản lý kể cả có ô manage_permissions bật tay → 403; đọc bảng bằng chủ quán
  const gqQl = await goi('ql', 'GET', '/users/permissions');
  const gq = await goi('chu', 'GET', '/users/permissions');
  const ap = gq.all_permissions || [];
  const tim = (key) => ap.find((p) => p.key === key) || {};
  k('S21a GET quyền: quản lý (kể cả ô manage_permissions bật tay) → 403 CHI_CHU_QUAN; chủ quán → 200, 3 quyền nhóm "Kho" đúng nhãn',
    gqQl.status === 403 && gqQl.code === 'CHI_CHU_QUAN' && gq.status === 200
    && tim('kho_sua_nguyen_lieu').label === 'Sửa thông tin nguyên liệu & nhà cung cấp' && tim('kho_chinh_tay').label === 'Chỉnh tồn tay'
    && tim('kho_xuat_khong_duyet').label === 'Xuất kho không cần duyệt' && BA.every((x) => tim(x).nhom === 'Kho'), js(ap.filter((p) => p.nhom === 'Kho')));
  // V1d (vòng soát 2: khoá HÀNH VI, không dò chuỗi): với mỗi vai × quyền kho, "—" (khong_cho) ⇔ có dòng allowed = 1 mà máy chủ vẫn chặn; "luôn" (luon) ⇔
  // dòng allowed = 0 mà máy chủ vẫn cho — so GET /users/permissions với quyenKho.co (luật thật)
  const lechVai = [];
  const giuQuyen = await q("SELECT role, permission, allowed FROM pos_permissions WHERE role IN ('manager', 'staff') AND permission LIKE 'kho\\_%' ESCAPE '\\'");
  for (const vai of ['manager', 'staff']) {
    for (const key of BA) {
      await quyen(vai, key, 1);
      const co1 = qkCo ? await qk.co(db, vai, key) : null;
      await quyen(vai, key, 0);
      const co0 = qkCo ? await qk.co(db, vai, key) : null;
      if ((tim(key).khong_cho || []).includes(vai) !== (co1 === false)) lechVai.push(`${vai}.${key} "—"`);
      if ((tim(key).luon || []).includes(vai) !== (co0 === true)) lechVai.push(`${vai}.${key} "luôn"`);
    }
  }
  for (const r of giuQuyen) await quyen(r.role, r.permission, Number(r.allowed) === 1);
  k('V1d "—" / "luôn" của màn "Ai được làm gì" KHỚP luật máy chủ (quyenKho.co) cho mọi vai × quyền kho', qkCo && !lechVai.length, lechVai.join(' · '));
  k('S21b nhân viên "—" cho sửa nguyên liệu + chỉnh tay; quản lý "luôn" cho xuất không duyệt (khai ở danh sách quyền)', js(tim('kho_sua_nguyen_lieu').khong_cho) === '["staff"]'
    && js(tim('kho_chinh_tay').khong_cho) === '["staff"]' && js(tim('kho_xuat_khong_duyet').luon) === '["manager"]', js(ap.filter((p) => p.nhom === 'Kho')));
  const st = doc(path.join(CLIENT, 'pages', 'Settings.jsx'));
  k('S21c dòng chữ (không ô tick) "Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán" trong nhóm Kho; Settings.jsx vẽ chi_chu, "—" (khong_cho), "luôn" (luon),'
    + ' nút Lưu chỉ chủ quán', tim('kho_chi_chu_quan').label === 'Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán' && tim('kho_chi_chu_quan').chi_chu === true
    && tim('kho_chi_chu_quan').nhom === 'Kho' && /p\.chi_chu/.test(st) && /khong_cho/.test(st) && /p\.luon/.test(st) && /Chỉ chủ quán lưu được/.test(st), js(tim('kho_chi_chu_quan')));
  const truocPut = await docBa();
  const pq = await goi('ql', 'PUT', '/users/permissions/manager', { permissions: { kho_sua_nguyen_lieu: true } });
  k('S22a quản lý CÓ manage_permissions lưu "Ai được làm gì" → 403 CHI_CHU_QUAN, không đổi gì', pq.status === 403 && pq.code === 'CHI_CHU_QUAN' && (await docBa()) === truocPut, moTa(pq));
  const pc = await goi('chu', 'PUT', '/users/permissions/manager', { permissions: { kho_sua_nguyen_lieu: true } });
  k('S22b chủ quán lưu → 200, quản lý được sửa nguyên liệu', pc.status === 200 && /manager\.kho_sua_nguyen_lieu=1/.test(await docBa()), moTa(pc));

  // ════════ D2 — nhật ký trong thẻ ════════
  muc('D2 · nhật ký sửa trong thẻ');
  const nkChu = await goi('chu', 'GET', `/kho/nguyen-lieu/${taoDo}/nhat-ky`);
  const nkNv = await goi('nv', 'GET', `/kho/nguyen-lieu/${taoDo}/nhat-ky`);
  const coGia = (r) => (r.luot || []).some((l) => (l.dong || []).some((d) => d.truong === 'gia_nhap'));
  k('S25a chủ quán thấy lượt sửa giá (mới nhất trên: đổi nhóm trước, giá cuối); nhân viên XEM được nhưng KHÔNG có dòng / lượt giá, không chữ "189.000"',
    nkChu.status === 200 && coGia(nkChu) && nkChu.luot?.[0]?.ly_do === 'Xếp lại nhóm' && nkNv.status === 200 && !coGia(nkNv) && (nkNv.luot || []).length > 0
    && !js(nkNv).includes('189.000') && (nkNv.luot || []).every((l) => (l.dong || []).length > 0), `${moTa(nkChu)} ${js(nkChu.luot?.map((l) => l.ly_do))} / ${js(nkNv).slice(0, 300)}`);
  const nhieu = await taoNL('Nhiều lượt', 'g', null, null, { han_ngay: 0 });
  for (let i = 0; i < 21; i++) await suaMot('chu', nhieu, { han_ngay: { cu: i, moi: i + 1 } }, `lượt ${i + 1}`);
  const tr1 = await goi('chu', 'GET', `/kho/nguyen-lieu/${nhieu}/nhat-ky`);
  const tr2 = tr1.truoc ? await goi('chu', 'GET', `/kho/nguyen-lieu/${nhieu}/nhat-ky?truoc=${encodeURIComponent(tr1.truoc)}`) : {};
  k('S25c 21 lượt → trang đầu 20 lượt (mới nhất "lượt 21" trên) + mốc "Xem thêm"; trang sau ra đúng "lượt 1"', (tr1.luot || []).length === 20
    && tr1.luot[0].ly_do === 'lượt 21' && !!tr1.truoc && (tr2.luot || []).length === 1 && tr2.luot[0].ly_do === 'lượt 1' && !tr2.truoc,
  `${(tr1.luot || []).length} · ${tr1.truoc} · ${js(tr2.luot?.map((l) => l.ly_do))}`);

  // ════════ E — nhà cung cấp ════════
  muc('E · nhà cung cấp');
  const e1 = await goi('ql', 'POST', '/kho/nha-cung-cap', { ten: 'Cô Lan thử', sdt: '0901' });
  const e1b = await goi('ql', 'POST', '/kho/nha-cung-cap', { ten: 'co LAN thu' });
  k('S27a (K5) thêm NCC không lý do → 200; tên trùng không dấu → dòng có sẵn (da_co)', e1.status === 200 && Number(e1.id) > 0 && e1b.da_co === true && Number(e1b.id) === Number(e1.id),
    `${moTa(e1)} / ${js(e1b)}`);
  const lan = Number(e1.id);
  const eCu = await goi('chu', 'PUT', `/kho/nha-cung-cap/${lan}`, { ten: 'Cô Lan thử', sdt: '0909' });
  k('S27b PUT thân cũ (không lý do, không "cũ → mới") → 400, SĐT giữ 0901', eCu.status === 400 && (await mot('SELECT sdt FROM kho_nha_cung_cap WHERE id = ?', [lan]))?.sdt === '0901', moTa(eCu));
  const db27 = await demDB("loai = 'sua_nha_cung_cap'");
  const e2 = await goi('chu', 'PUT', `/kho/nha-cung-cap/${lan}`, { thay_doi: { sdt: { cu: '0901', moi: '0909' } }, ly_do: 'Đổi số' });
  k('S27c sửa SĐT có lý do → 200, nhật ký đối tượng nha_cung_cap, một dòng Diễn biến sua_nha_cung_cap', e2.status === 200
    && (await mot('SELECT sdt FROM kho_nha_cung_cap WHERE id = ?', [lan]))?.sdt === '0909' && (await demNK("doi_tuong = 'nha_cung_cap' AND doi_tuong_id = ? AND truong = 'sdt'", [lan])) === 1
    && (await demDB("loai = 'sua_nha_cung_cap'")) - db27 === 1, moTa(e2));
  const e3 = await goi('chu', 'PUT', `/kho/nha-cung-cap/${lan}`, { thay_doi: { dang_dung: { cu: 1, moi: 0 } } });
  const e3b = await goi('chu', 'PUT', `/kho/nha-cung-cap/${lan}`, { thay_doi: { dang_dung: { cu: 1, moi: 0 } }, ly_do: 'Không bán nữa' });
  k('S27d ngừng dùng thiếu lý do → 400; có lý do → 200', e3.status === 400 && e3b.status === 200 && Number((await mot('SELECT dang_dung FROM kho_nha_cung_cap WHERE id = ?', [lan]))?.dang_dung) === 0,
    `${moTa(e3)} / ${moTa(e3b)}`);
  const qlNcc = await goi('ql', 'PUT', `/kho/nha-cung-cap/${ncc2}`, { thay_doi: { sdt: { cu: null, moi: '0911' } }, ly_do: 'Đổi số' });
  await quyen('manager', 'kho_sua_nguyen_lieu', 0);
  const qlNcc2 = await goi('ql', 'PUT', `/kho/nha-cung-cap/${ncc2}`, { thay_doi: { sdt: { cu: '0911', moi: '0912' } }, ly_do: 'Đổi số' });
  await quyen('manager', 'kho_sua_nguyen_lieu', 1);
  k('S27e sửa NCC theo CÙNG quyền kho_sua_nguyen_lieu: quản lý có → 200, tắt → 403', qlNcc.status === 200 && qlNcc2.status === 403, `${moTa(qlNcc)} / ${moTa(qlNcc2)}`);
  const ex1 = await goi('chu', 'DELETE', `/kho/nha-cung-cap/${ncc1}`, { ly_do: 'Xoá thử' });
  // mỗi điều kiện "đang dùng" một ca riêng (K3): NCC CHỈ có nguyên liệu hay mua · NCC CHỈ có phiếu nhận (lô)
  const chiNL = Number((await goi('chu', 'POST', '/kho/nha-cung-cap', { ten: 'Chỉ nguyên liệu thử' })).id);
  await ghiDb('UPDATE kho_nguyen_lieu SET nha_cung_cap_id = ? WHERE id = ?', [chiNL, bot]);
  const chiLo = Number((await goi('chu', 'POST', '/kho/nha-cung-cap', { ten: 'Chỉ lô thử' })).id);
  await goi('chu', 'POST', '/kho/phieu-nhan', { ma_gui: 'pn-chi-lo', nha_cung_cap_id: chiLo, dong: [{ nguyen_lieu_id: daoLo, luong: 0.1, don_gia: 50000 }] });
  const exNL = await goi('chu', 'DELETE', `/kho/nha-cung-cap/${chiNL}`, { ly_do: 'Xoá thử' });
  const exLo = await goi('chu', 'DELETE', `/kho/nha-cung-cap/${chiLo}`, { ly_do: 'Xoá thử' });
  const ban = Number((await ghiDb("INSERT INTO kho_nha_cung_cap (ten, sdt) VALUES ('Chợ  Bình Tây', '0901 ')"))?.lastInsertRowid);
  const v1a1 = await goi('chu', 'PUT', `/kho/nha-cung-cap/${ban}`, { thay_doi: { sdt: { cu: '0901 ', moi: '0902' } }, ly_do: 'Đổi số' });
  const v1a2 = await goi('chu', 'PUT', `/kho/nha-cung-cap/${ban}`, { thay_doi: { ten: { cu: 'Chợ  Bình Tây', moi: 'Chợ Bình Tây' } }, ly_do: 'Sửa nhập nhầm' });
  await ghiDb("UPDATE kho_nguyen_lieu SET ten = 'Bột  thử ' WHERE id = ?", [bot]);
  const v1a3 = await suaMot('chu', bot, { ten: { cu: 'Bột  thử ', moi: 'Bột thử' } }, 'Sửa nhập nhầm');
  const v1a4 = await goi('chu', 'PUT', `/kho/nha-cung-cap/${ban}`, { thay_doi: { sdt: { cu: '0999', moi: '0903' } }, ly_do: 'Đổi số' });
  k('V1a dữ liệu cũ có khoảng trắng thừa (SĐT "0901 ", tên "Chợ  Bình Tây", nguyên liệu "Bột  thử ") → sửa được 200, tên gọn lại; "cũ" sai thật (0999) vẫn 409',
    v1a1.status === 200 && v1a2.status === 200 && (await mot('SELECT ten, sdt FROM kho_nha_cung_cap WHERE id = ?', [ban]))?.ten === 'Chợ Bình Tây'
    && (await mot('SELECT sdt FROM kho_nha_cung_cap WHERE id = ?', [ban]))?.sdt === '0902' && v1a3.status === 200 && (await nl(bot)).ten === 'Bột thử'
    && v1a4.status === 409 && v1a4.code === 'DA_CO_NGUOI_SUA', `${moTa(v1a1)} / ${moTa(v1a2)} / ${moTa(v1a3)} / ${moTa(v1a4)}`);
  k('S27f2 xoá NCC chỉ có nguyên liệu hay mua → 409; chỉ có phiếu nhận / lô → 409 (còn dòng)', exNL.status === 409 && exLo.status === 409
    && !!(await mot('SELECT id FROM kho_nha_cung_cap WHERE id = ?', [chiNL])) && !!(await mot('SELECT id FROM kho_nha_cung_cap WHERE id = ?', [chiLo])), `${moTa(exNL)} / ${moTa(exLo)}`);
  const moiNcc = Number((await goi('chu', 'POST', '/kho/nha-cung-cap', { ten: 'Xoá được' })).id);
  const ex2 = await goi('chu', 'DELETE', `/kho/nha-cung-cap/${moiNcc}`);
  const ex3 = await goi('chu', 'DELETE', `/kho/nha-cung-cap/${moiNcc}`, { ly_do: 'Thêm nhầm' });
  k('S27f xoá NCC đã có nguyên liệu / lô → 409; chưa dùng: thiếu lý do 400, có lý do 200 + nhật ký', ex1.status === 409 && !!(await mot('SELECT id FROM kho_nha_cung_cap WHERE id = ?', [ncc1]))
    && ex2.status === 400 && ex3.status === 200 && !(await mot('SELECT id FROM kho_nha_cung_cap WHERE id = ?', [moiNcc])) && (await demNK("doi_tuong = 'nha_cung_cap' AND truong = 'xoa'")) === 1,
  `${moTa(ex1)} / ${moTa(ex2)} / ${moTa(ex3)}`);
  // V2c: nút "Xoá hẳn" theo cờ xoa_duoc máy chủ tính bằng ĐÚNG câu chặn của đường xoá (NCC chỉ có phiếu đặt hàng → không xoá được)
  const chiDH = Number((await goi('chu', 'POST', '/kho/nha-cung-cap', { ten: 'Chỉ đặt hàng thử' })).id);
  await goi('chu', 'POST', '/kho/phieu-dat', { ma_gui: 'dh-chi', nha_cung_cap_id: chiDH, nguyen_lieu: [{ nguyen_lieu_id: daoLo, luong: 1 }] });
  const nccTrong = Number((await goi('chu', 'POST', '/kho/nha-cung-cap', { ten: 'Trống thử' })).id);
  const ds = await goi('ql', 'GET', '/kho/nha-cung-cap');
  const l1 = (ds.nha_cung_cap || []).find((x) => Number(x.id) === ncc1) || {};
  const cuaNcc = (id) => (ds.nha_cung_cap || []).find((x) => Number(x.id) === id) || {};
  const xDH = await goi('chu', 'DELETE', `/kho/nha-cung-cap/${chiDH}`, { ly_do: 'thử' });
  k('V2c cờ xoa_duoc = đúng câu chặn xoá: có nguyên liệu (Lãn Ông) false · chỉ phiếu đặt hàng false (xoá → 409) · chưa dùng true', cuaNcc(ncc1).xoa_duoc === false
    && cuaNcc(chiDH).xoa_duoc === false && xDH.status === 409 && cuaNcc(nccTrong).xoa_duoc === true, js([cuaNcc(ncc1).xoa_duoc, cuaNcc(chiDH).xoa_duoc, moTa(xDH), cuaNcc(nccTrong).xoa_duoc]));
  k('S27g GET /kho/nha-cung-cap: Lãn Ông thử hay mua cho 3 nguyên liệu (Táo đỏ, Kỷ tử, Đào lô), đã nhập 1 lô', ds.status === 200 && Number(l1.so_nguyen_lieu) === 3
    && Number(l1.so_lo) === 1, js(l1));
  const nhomPut = await goi('ql', 'PUT', `/kho/nhom/${nhom2}`, { ten: 'Rau thử 2', thu_tu: 2 });
  k('S27h (K5) nhóm nguyên liệu vẫn sửa như cũ (không lý do) → 200', nhomPut.status === 200, moTa(nhomPut));
  const nkNcc = [await goi('nv', 'GET', `/kho/nha-cung-cap/${lan}/nhat-ky`), await goi('ql', 'GET', `/kho/nha-cung-cap/${lan}/nhat-ky`)];
  k('S25b nhật ký NCC: nhân viên 403, quản lý 200 có lượt "Đổi số"', nkNcc[0].status === 403 && nkNcc[1].status === 200
    && (nkNcc[1].luot || []).some((l) => l.ly_do === 'Đổi số'), `${moTa(nkNcc[0])} / ${moTa(nkNcc[1])}`);

  // ════════ B-THE-1 · F2 giá hiện hành ════════
  muc('B-THE-1 · lô 0 đ · giá hiện hành');
  const giaLo = await taoNL('Giá lô', 'g', null, null, {});
  await nhan([{ nguyen_lieu_id: giaLo, luong: 1, don_gia: 120000 }]);
  const g1 = Number((await nl(giaLo)).gia_nhap);
  await nhan([{ nguyen_lieu_id: giaLo, luong: 1, don_gia: 0 }]);
  const lo0 = await taoNL('Lô đầu 0', 'g', null, null, {});
  await nhan([{ nguyen_lieu_id: lo0, luong: 1, don_gia: 0 }]);
  k('S29 lô 120.000 đ/kg rồi lô 0 đ (hàng tặng) → giá nhập GIỮ 120.000; nguyên liệu mà lô đầu tiên 0 đ → giá nhập 0', g1 === 120000
    && Number((await nl(giaLo)).gia_nhap) === 120000 && Number((await nl(lo0)).gia_nhap) === 0, `${g1} → ${(await nl(giaLo)).gia_nhap} · ${(await nl(lo0)).gia_nhap}`);
  const hh = nap('kho/haoHut.js');
  const sGia = await suaMot('chu', canTay, { gia_nhap: { cu: 35000, moi: 36000 } }, LY_DO);
  const choKK = typeof hh.choKiemKe === 'function' ? await hh.choKiemKe(db, 0).catch(() => null) : null;
  k('S31 (K5) hao hụt tính tiền theo giá hiện hành MỚI: sửa giá qua hàm sửa → haoHut.choKiemKe đọc 36.000', sGia.status === 200 && choKK?.gia?.get(canTay) === 36000,
    `${moTa(sGia)} · ${choKK?.gia?.get(canTay)}`);
  k('S5b (đối chứng) giá Cà rốt sau lượt song song vẫn là số người thắng ghi', [23000, 24000].includes(giaCaRot));

  // ════════ C · màn ════════
  muc('C / D / E0 · màn');
  let chung = {};
  try { chung = await import(require('url').pathToFileURL(path.join(KD, 'chung.js')).href); } catch { /* chưa có */ }
  const ap1 = typeof chung.apPhanTram === 'function' ? chung.apPhanTram : () => NaN;
  const caSo = [[180000, 5, 189000], [22000, 5, 23000], [45000, -10, 41000], [38000, 3, 39000], [1200, 5, 1300], [9800, 5, 10000], [9500, 5, 10000], [300, 5, 300]];
  const lechSo = caSo.filter(([g, p, m]) => ap1(g, p) !== m).map(([g, p, m]) => `${g} ${p}% → ${ap1(g, p)} (đúng ${m})`);
  k('S23a apPhanTram (tính tay): 180.000 +5% → 189.000 · 22.000 +5% → 23.000 · 45.000 −10% → 41.000 · 38.000 +3% → 39.000 · 1.200 +5% → 1.300 · '
    + '9.800 +5% → 10.000 · 9.500 +5% → 10.000 (9.975 bậc 100) · 300 +5% → giữ 300', !lechSo.length, lechSo.join(' · '));
  k('S23b hằng số làm tròn có tên: LAM_TRON_GIA 1.000 · LAM_TRON_GIA_NHO 100 · MOC_LAM_TRON 10.000; làm tròn ra 0 → giữ (0 +5% → 0, 9 −50% → 9)',
    chung.LAM_TRON_GIA === 1000 && chung.LAM_TRON_GIA_NHO === 100 && chung.MOC_LAM_TRON === 10000 && ap1(0, 5) === 0 && ap1(9, -50) === 9, `${chung.LAM_TRON_GIA} ${chung.LAM_TRON_GIA_NHO} ${chung.MOC_LAM_TRON}`);
  // V4 (vòng soát 3): "đã đổi?" của cùng trường ở MỌI màn = MỘT hàm (chung.daDoiChu, so chữ THÔ người dùng gõ) — dữ liệu cũ có khoảng trắng thừa, không chạm thì
  // không gửi; gõ lại đúng chữ cũ cũng không gửi. Tồn kho vẽ ngưỡng theo đơn vị HIỆN như mọi chỗ khác (thẻ, bảng, nhật ký).
  const dd = typeof chung.daDoiChu === 'function' ? chung.daDoiChu : () => null;
  const ddCa = [[['Bột thử ', 'Bột thử '], false], [['Bột thử', 'Bột thử '], true], [['', null], false], [[' 0901', '0901'], true], [['0901 ', '0901 '], false]];
  const ddLech = ddCa.filter(([[go, tho], m]) => dd(go, tho) !== m).map(([[go, tho], m]) => `"${go}" / "${tho}" → ${dd(go, tho)} (đúng ${m})`);
  k('V4a daDoiChu(chữ gõ, chữ đang có): so chữ THÔ — "Bột thử " gõ lại y hệt → false; bỏ khoảng trắng cuối → true; "" / null → false', !ddLech.length, ddLech.join(' · '));
  const goiDD = ['TheNguyenLieu.jsx', 'NhaCungCap.jsx', 'SuaLoat.jsx'].filter((f) => !/daDoiChu\(/.test(doc(path.join(KD, f))));
  k('V4b thẻ · màn NCC · bảng sửa loạt đều dùng daDoiChu cho "đã đổi?" (một vị từ)', !goiDD.length, goiDD.join(', '));
  k('V4c danh sách Nguyên liệu: số đang có theo đơn vị HIỆN, dưới ngưỡng thì đỏ (sapHet); ngưỡng cụ thể ở thẻ, chia he_so_doi', /so\(n\.ton_hien\)\} \{n\.don_vi_hien \|\| n\.don_vi_luu\}/.test(doc(path.join(KD, 'NguyenLieu.jsx')))
    && /sapHet\(n\) \? 'kho-am'/.test(doc(path.join(KD, 'NguyenLieu.jsx'))) && /n\.ton_toi_thieu \/ \(n\.he_so_doi \|\| 1\)/.test(doc(path.join(KD, 'TheNguyenLieu.jsx'))));
  const sl = doc(path.join(KD, 'SuaLoat.jsx'));
  const css = doc(path.join(KD, 'kho.css'));
  k('S23c SuaLoat.jsx: MỘT yêu cầu PUT /kho/nguyen-lieu, hộp lý do dùng chung, hỏi khi rời (datChuaLuu + beforeunload), apPhanTram; kho.css cột Tên sticky + ô gõ 16px',
    (sl.match(/api\.put\('\/kho\/nguyen-lieu'/g) || []).length === 1 && /HopLyDo/.test(sl) && /datChuaLuu/.test(sl) && /beforeunload/.test(sl) && /apPhanTram/.test(sl)
    && /position:\s*sticky/.test(css) && /font-size:\s*16px/.test(css));
  const tnl = doc(path.join(KD, 'TheNguyenLieu.jsx'));
  k('S24 thẻ: Lưu / Ngừng dùng / Xoá qua hộp lý do (HopLyDo, ly_do), có mục "Nhật ký sửa" (NhatKySua)', /HopLyDo/.test(tnl) && /ly_do/.test(tnl) && /NhatKySua/.test(tnl)
    && /Nhật ký sửa/.test(doc(path.join(KD, 'NhatKySua.jsx'))));
  const idx = doc(path.join(KD, 'index.jsx'));
  const viTri = (ma) => idx.indexOf(`{ ma: '${ma}'`);
  k('S26 "Nhà cung cấp" là mục riêng, đầu nhóm Cài đặt kho (KHO-GON-3); không có khối Nhà cung cấp trong NguyenLieu.jsx', /ten: 'Cài đặt kho'[^\n]*\n\s*\{ ma: 'ncc', ten: 'Nhà cung cấp'/.test(doc(path.join(KD, 'mucKho.js')))
    && /muc === 'ncc' && <NhaCungCap \/>/.test(idx) && !/nha-cung-cap/.test(doc(path.join(KD, 'NguyenLieu.jsx'))));

  // ════════ B-THE-2 — ảnh nguyên liệu tự hạ chất lượng ════════
  muc('B-THE-2 · ảnh nguyên liệu');
  let A = {};
  try { A = await dungAnh(); } catch (e) { k('B-THE-2 dựng anh.js', false, e.message); }
  const goiQ = [];
  globalThis.createImageBitmap = async () => ({ width: 800, height: 800, close() {} });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ drawImage() {} }),
    toBlob: (cb, kieu, chatLuong) => { goiQ.push(chatLuong); cb({ type: kieu, size: chatLuong >= 0.6 ? 30 * KB : 20 * KB }); } }) };
  let ra = null;
  try { ra = typeof A.thuNhoAnh === 'function' ? await A.thuNhoAnh({}, A.ANH_NGUYEN_LIEU) : null; } catch (e) { ra = { loi: e.message }; }
  k('S30 ảnh nguyên liệu: trần 23 KB (= máy chủ); bản đầu 30 KB > trần → tự hạ, lấy bản 20 KB (không báo lỗi oan)', A.ANH_NGUYEN_LIEU?.tran === 23 * KB
    && ra?.size === 20 * KB && goiQ.length >= 2 && goiQ[0] === 0.6, `${A.ANH_NGUYEN_LIEU?.tran} · ${js(ra)} · ${js(goiQ)}`);
  k('F1 bộ kiểm chạy bài này', /chayBaiThat\('cong_cu\/thu_KHOSUALOAT1\.js'\)/.test(doc(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'))));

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
