#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOI-QUA-TAT-1 — công tắc "Cho khách đổi điểm lấy quà (quầy và App)": khoá `doi_qua_bat`, mặc định BẬT, chỉ chủ quán đổi, ghi Nhật ký Cài đặt.
 *  TẮT → App: GET /qua rỗng + POST /qua/:id/doi 403 DOI_QUA_TAT; quầy (hai cửa) cùng mã; quà đã đổi vẫn dùng / giao / hoàn điểm như cũ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (97e8e59: chưa có công tắc, chưa có mã DOI_QUA_TAT). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DOIQUATAT1.js            (--may-chu <thư mục server>: bản sao đột biến viec/DOI-QUA-TAT-1/dot_bien.py)
 *
 *  Khuôn thu_DOIDIEM1.js + thu_HOSO2.js: database.js thật + libsql thật trên file kho TẠM, app express gắn cửa thật. TZ=UTC (Render chạy UTC).
 *  Số mong đợi viết TAY: khoá 'doi_qua_bat', mã 'DOI_QUA_TAT', câu chủ quán chốt "Quán đang tạm dừng đổi quà." — không đọc từ code đang thử.
 *  Giao diện quầy (DoiQua.jsx) dựng bằng esbuild + bộ chạy hook tối giản (khuôn thu_HANCHO1.js) — khoá NHÁNH VẼ, không dò chuỗi suông.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT_SRC = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_doiquatat1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_doiquatat1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_doiquatat1_kh_' + Date.now();
const KHOA_DV = 'khoa_dich_vu_thu_doiquatat1';
process.env.POS_SERVICE_API_KEY = KHOA_DV;

const KHOA = 'doi_qua_bat';
const MA = 'DOI_QUA_TAT';
const CAU = 'Quán đang tạm dừng đổi quà.';
const PIN = '1357';
const PIN_CHU = '2468';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/rewards', require(R('rewards.js')));
  app.use('/api/pos/loyalty', require(R('loyalty.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const pinKhach = require(path.join(MAY_CHU, 'utils', 'pinKhach.js'));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')", [bcrypt.hashSync(PIN_CHU, 4)]);
  for (const [ten, vai] of [['dqt_nv', 'staff'], ['dqt_ql', 'manager']]) {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, vai]);
  }
  await db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'manage_settings', 1, ?)
    ON CONFLICT(role, permission) DO UPDATE SET allowed = 1`, [getNow()]);
  const tkNv = async (sql, a = []) => jwt.sign({ userId: (await db.queryOne(sql, a)).id }, KHOA_NV, { expiresIn: '1h' });
  const chu = await tkNv("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ql = await tkNv("SELECT id FROM pos_users WHERE username = 'dqt_ql'");
  const nv = await tkNv("SELECT id FROM pos_users WHERE username = 'dqt_nv'");

  const goi = async (method, url, body, o = {}) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (o.dv) headers['X-Service-Key'] = KHOA_DV;
    else headers.Authorization = 'Bearer ' + (o.tk || nv);
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error && r.status >= 400 ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, a = []) => { try { return Number(Object.values((await db.queryOne(sql, a)) || { n: 0 })[0] || 0); } catch { return -1; } };

  let soSdt = 0, soBam = 0;
  const themDiem = (sdt, n) => db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'earn', ?, 'thử DOI-QUA-TAT-1', 'thu', ?)", [sdt, n, getNow()]);
  const khachMoi = async (diem) => {
    const sdt = '09' + String(53000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách DQT ' + soSdt, getNow()])).lastInsertRowid);
    await pinKhach.datPin(sdt, PIN, PIN, { lanDau: true, viec: 'dat_quay', nguoi: 'thu' });
    await themDiem(sdt, diem);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const diem = (sdt) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const quaMoi = async (than) => (await goi('POST', '/pos/rewards', { valid_days: 30, ...than }, { tk: chu })).j.id;
  const voucherMoi = (ten, d) => quaMoi({ name: ten, points_cost: d, discount_type: 'fixed', discount_value: 10000 });
  const hienVatMoi = (ten, d, con) => quaMoi({ name: ten, points_cost: d, loai: 'hien_vat', con });
  // Dấu vết một lượt đổi: số dòng ba sổ liên quan (so bằng trước / sau).
  const dauVet = async (sdt) => js([await so('SELECT COUNT(*) AS n FROM pos_doi_qua WHERE customer_phone = ?', [sdt]), await diem(sdt),
    await so('SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?', [sdt]), await so('SELECT COALESCE(SUM(con), 0) AS n FROM pos_reward_catalog')]);
  const doiApp = (kh, id, them = {}) => goi('POST', `/kh/qua/${id}/doi`, { ma_bam: 'app-' + (++soBam), ...them }, { tk: kh.tk });
  const doiQuay = (sdt, id, them = {}) => goi('POST', '/pos/loyalty/doi-qua', { phone: sdt, reward_id: id, pin: PIN, ma_bam: 'quay-' + (++soBam), ...them });
  const dsApp = (kh) => goi('GET', '/kh/qua', undefined, { tk: kh.tk });
  const dsQuay = (sdt) => goi('GET', `/pos/loyalty/qua/${sdt}`);
  const congTac = (v, tk = chu, them = {}) => goi('PUT', '/pos/settings', { settings: { [KHOA]: v }, ...them }, { tk });
  const giaTri = async () => (await db.queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA]))?.value ?? null;
  const nhatKy = () => db.query('SELECT * FROM pos_nhat_ky_cai_dat WHERE khoa = ? ORDER BY id', [KHOA]);
  const homNay = getNow().slice(0, 10);
  const homQua = (await db.queryOne("SELECT date(?, '-1 day') AS d", [homNay])).d;

  const vc = await voucherMoi('Voucher DQT', 100);
  const re = await voucherMoi('Voucher rẻ DQT', 50);
  const hv = await hienVatMoi('Ly DQT', 200, 5);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C1] Chưa từng đặt khoá (dữ liệu cũ) → BẬT, y như hôm nay (K5)');
  {
    const kh = await khachMoi(1000);
    const ds = await dsApp(kh), dq = await dsQuay(kh.sdt);
    const ten = (ds.j.data || []).map((q) => q.id);
    const dung = await doiApp(kh, vc);
    const dungQuay = await doiQuay(kh.sdt, hv);
    k('C1a chưa có dòng doi_qua_bat → App thấy quà (rẻ trước), đổi App 200, đổi quầy 200', await giaTri() === null && ten.includes(vc) && ten.includes(re) && ten.includes(hv)
      && ten.indexOf(re) < ten.indexOf(vc) && la(dung, 200) && la(dungQuay, 200), `${js(ten)} · ${moTa(dung)} · ${moTa(dungQuay)}`);
    k('C1b quầy đọc kho quà: doi_qua_bat === true (khoá vắng)', la(dq, 200) && dq.j.doi_qua_bat === true && (dq.j.data || []).length >= 3, js({ st: dq.status, bat: dq.j.doi_qua_bat }));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C2/C3] Chỉ chủ quán đổi (máy chủ kiểm); giá trị chỉ 0 | 1');
  {
    const a = await congTac('0', ql);
    const khac = async () => (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'voucher_toi_da'"))?.value ?? null;
    const khacTruoc = await khac();
    const b = await goi('PUT', '/pos/settings', { settings: { [KHOA]: '0', voucher_toi_da: '4' } }, { tk: ql });
    const c = await congTac('0', nv);
    k('C2a quản lý (có manage_settings) đổi doi_qua_bat → 403 CHI_CHU_QUAN, khoá vẫn vắng', la(a, 403, 'CHI_CHU_QUAN') && await giaTri() === null, `${moTa(a)} · ${await giaTri()}`);
    k('C2b quản lý gửi kèm khoá khác → 403, khoá khác CŨNG không ghi (từ chối trước khi ghi gì)', la(b, 403, 'CHI_CHU_QUAN')
      && await khac() === khacTruoc && await giaTri() === null, `${moTa(b)} · ${khacTruoc} → ${await khac()}`);
    k('C2c nhân viên → 403 (dừng sớm ở quyền, không cần mã), khoá vẫn vắng', la(c, 403) && await giaTri() === null, moTa(c));
    const sai = [];
    for (const v of ['2', 'tat', '', true, null]) sai.push([v, await congTac(v)]);
    const lot = sai.filter(([, r]) => !la(r, 400, 'CAI_DAT_KHONG_HOP_LE')).map(([v, r]) => `${js(v)}→${moTa(r)}`);
    k("C3a chủ quán gửi '2' / 'tat' / '' / true / null → 400 CAI_DAT_KHONG_HOP_LE, khoá vẫn vắng", lot.length === 0 && await giaTri() === null, `${lot.join(', ')} · ${await giaTri()}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C4/C5] Nhật ký Cài đặt + khôi phục (chủ quán + PIN)');
  {
    const r1 = await congTac('0');
    const nk1 = await nhatKy();
    k("C4 chủ quán tắt → 200, giá trị '0', MỘT dòng nhật ký: màn 'App khách hàng', cửa cai_dat, cũ null → mới '0'", la(r1, 200) && await giaTri() === '0' && nk1.length === 1
      && nk1[0].man === 'App khách hàng' && nk1[0].cua === 'cai_dat' && nk1[0].cu === null && nk1[0].moi === '0', `${moTa(r1)} · ${js(nk1)}`);
    const dauTien = nk1[0]?.id;
    const dau = await goi('PUT', '/pos/settings', { settings: { [KHOA]: '1' }, pin: PIN_CHU, khoi_phuc_tu: dauTien }, { tk: chu });
    k('C5a dòng ĐẦU (cũ trống — chưa có giá trị để quay về) → 400 KHONG_KHOI_PHUC_DUOC, khoá vẫn tắt (giới hạn đã chấp nhận)', la(dau, 400, 'KHONG_KHOI_PHUC_DUOC') && await giaTri() === '0', moTa(dau));
    await congTac('1');
    await congTac('0');
    const nk3 = await nhatKy();
    const cuoi = nk3[nk3.length - 1];
    const kp = await goi('PUT', '/pos/settings', { settings: { [KHOA]: cuoi?.cu }, pin: PIN_CHU, khoi_phuc_tu: cuoi?.id }, { tk: chu });
    const sau = await nhatKy();
    k("C5b dòng có giá trị cũ ('1' → '0') + PIN chủ quán → 200, khoá về '1', thêm đúng MỘT dòng ghi khoi_phuc_tu", la(kp, 200) && await giaTri() === '1' && sau.length === nk3.length + 1
      && sau[sau.length - 1].khoi_phuc_tu === cuoi?.id, `${moTa(kp)} · ${await giaTri()} · ${nk3.length}→${sau.length}`);
    const truocKhac = await so("SELECT COUNT(*) AS n FROM pos_settings WHERE key = 'voucher_toi_da' AND value = '4'");
    const ngoai = await goi('PUT', '/pos/settings', { settings: { voucher_toi_da: '4' }, pin: PIN_CHU, khoi_phuc_tu: cuoi?.id }, { tk: chu });
    k('C5c gửi dòng doi_qua_bat vào lệnh đổi khoá KHÁC → bị từ chối (4xx), khoá khác không đổi', ngoai.status >= 400 && ngoai.status < 500
      && await so("SELECT COUNT(*) AS n FROM pos_settings WHERE key = 'voucher_toi_da' AND value = '4'") === truocKhac, moTa(ngoai));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C6–C10] TẮT: App rỗng, đổi 403 DOI_QUA_TAT (App · quầy · cửa cũ), điểm + sổ không đổi, quầy biết "tạm dừng"');
  {
    await congTac('1');
    const kh = await khachMoi(5000);
    const bat = await dsApp(kh);
    await congTac('0');
    const tat = await dsApp(kh);
    const dq = await dsQuay(kh.sdt);
    k('C6a TẮT → GET /kh/qua: success true, data [], diem = số điểm thật 5000', la(tat, 200) && tat.j.success === true && js(tat.j.data) === '[]' && tat.j.diem === 5000, `${moTa(tat)} · ${js(tat.j)}`);
    k('C6b tập khoá của GET /kh/qua khi TẮT = khi BẬT (không đổi / xoá / thêm trường), không lộ doi_qua_bat', js(Object.keys(tat.j).sort()) === js(Object.keys(bat.j).sort())
      && !('doi_qua_bat' in tat.j) && (bat.j.data || []).length > 0, `${js(Object.keys(tat.j))} vs ${js(Object.keys(bat.j))}`);
    const truoc = await dauVet(kh.sdt);
    const app = await doiApp(kh, vc);
    const q1 = await doiQuay(kh.sdt, vc);
    const q2 = await doiQuay(kh.sdt, hv, { pin: undefined });
    const q3 = await goi('POST', '/pos/loyalty/redeem', { phone: kh.sdt, reward_id: vc }, { dv: true });
    const q4 = await goi('POST', '/pos/loyalty/redeem', { phone: kh.sdt, reward_id: vc, pin: PIN });
    const dung = (r) => la(r, 403, MA) && r.j.error === CAU;
    k('C7 App đổi voucher khi TẮT → 403 DOI_QUA_TAT đúng câu "Quán đang tạm dừng đổi quà.", điểm / phiếu / ví voucher / còn không đổi', dung(app) && await dauVet(kh.sdt) === truoc, `${moTa(app)} · ${truoc} → ${await dauVet(kh.sdt)}`);
    k('C8 quầy /doi-qua: có PIN → 403 DOI_QUA_TAT; KHÔNG PIN cũng 403 DOI_QUA_TAT (chặn đứng TRƯỚC kiểm PIN); cùng câu', dung(q1) && dung(q2), `${moTa(q1)} / ${moTa(q2)}`);
    k('C9 cửa cũ /redeem (khoá dịch vụ VÀ nhân viên + PIN) → 403 DOI_QUA_TAT, cùng câu; không dòng nào mới', dung(q3) && dung(q4) && await dauVet(kh.sdt) === truoc, `${moTa(q3)} / ${moTa(q4)}`);
    k('C10 quầy đọc kho quà khi TẮT: doi_qua_bat === false, data [], điểm 5000, da_doi vẫn là mảng', la(dq, 200) && dq.j.doi_qua_bat === false && js(dq.j.data) === '[]'
      && dq.j.diem === 5000 && Array.isArray(dq.j.da_doi), js({ st: dq.status, bat: dq.j.doi_qua_bat, d: dq.j.data, diem: dq.j.diem }));
    const song = await Promise.all([doiApp(kh, vc), doiApp(kh, vc), doiQuay(kh.sdt, re)]);
    k('C17 ba lượt cùng lúc (2 App + 1 quầy) khi TẮT → cả ba 403 DOI_QUA_TAT, không ghi gì', song.every(dung) && await dauVet(kh.sdt) === truoc, song.map(moTa).join(' / '));
    // Khách chưa đồng ý chính sách: cổng đồng ý đứng TRƯỚC (hợp đồng v50) — ghi lại thứ tự thật.
    await db.run("INSERT INTO pos_settings (key, value, updated_at) VALUES ('dong_y_bat_buoc', '5', ?) ON CONFLICT(key) DO UPDATE SET value = '5'", [getNow()]);
    const chua = await doiApp(kh, vc);
    await db.run("UPDATE pos_settings SET value = '0' WHERE key = 'dong_y_bat_buoc'");
    k('C7b khách CHƯA đồng ý chính sách + công tắc TẮT → 403 CHUA_DONG_Y (cổng đồng ý chạy trước, đúng hợp đồng v50)', la(chua, 403, 'CHUA_DONG_Y') && await dauVet(kh.sdt) === truoc, moTa(chua));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C12–C15] TẮT không đụng quà ĐÃ đổi: xem lại, dùng, giao, hoàn điểm quá hạn (luồng hợp lệ — K5)');
  {
    await congTac('1');
    const kh = await khachMoi(3000);
    const d1 = await doiApp(kh, vc);
    const d2 = await doiQuay(kh.sdt, hv);
    const hvPhieu = await db.queryOne("SELECT id FROM pos_doi_qua WHERE customer_phone = ? AND loai = 'hien_vat'", [kh.sdt]);
    const truoc = await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk });
    await congTac('0');
    const sau = await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk });
    k('C12 đổi 1 voucher + 1 hiện vật khi BẬT; tắt → GET /kh/qua-da-doi y nguyên (so bằng JSON), có 2 phiếu', la(d1, 200) && la(d2, 200) && js(sau.j) === js(truoc.j) && (sau.j.data || []).length === 2, `${moTa(sau)} · ${(sau.j.data || []).length} phiếu`);
    const g = await db.queryOne("SELECT status FROM pos_voucher_grants WHERE customer_phone = ? AND UPPER(code) = UPPER(?)", [kh.sdt, d1.j.data?.code]);
    k("C13 voucher đã đổi vẫn 'available' khi TẮT và hiện 'chua_dung' trong Quà đã đổi", g?.status === 'available' && (sau.j.data || []).some((p) => p.loai === 'voucher' && p.trang_thai === 'chua_dung'), js(g));
    const giao = await goi('POST', `/pos/loyalty/qua-da-doi/${hvPhieu?.id}/giao`, {});
    k('C14 giao quà hiện vật đã đổi khi TẮT → 200 (quầy vẫn giao được)', la(giao, 200), moTa(giao));
    // Quà quá hạn chưa dùng: lùi hạn phiếu voucher + mã về hôm qua → đọc "Quà đã đổi" hoàn điểm khi TẮT.
    const p = await db.queryOne("SELECT id, ma FROM pos_doi_qua WHERE customer_phone = ? AND loai = 'voucher'", [kh.sdt]);
    await db.run('UPDATE pos_doi_qua SET het_han = ? WHERE id = ?', [homQua, p?.id]);
    await db.run('UPDATE pos_discount_codes SET valid_to = ? WHERE UPPER(code) = UPPER(?)', [homQua, p?.ma]);
    await db.run('UPDATE pos_voucher_grants SET expires_at = ? WHERE UPPER(code) = UPPER(?)', [homQua, p?.ma]);
    const diemTruoc = await diem(kh.sdt);
    const doc = await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk });
    const hoan = await so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ? AND type = 'hoan_qua'", [kh.sdt]);
    k('C15 voucher quá hạn chưa dùng khi TẮT → đọc Quà đã đổi hoàn đúng 100 điểm, đúng MỘT dòng hoan_qua (hoàn ≠ đổi quà)', la(doc, 200) && hoan === 1 && await diem(kh.sdt) === diemTruoc + 100, `${moTa(doc)} · hoàn ${hoan} · ${diemTruoc} → ${await diem(kh.sdt)}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C16] BẬT lại → y như hôm nay (rẻ trước, App + quầy đổi được)');
  {
    const bat = await congTac('1');
    const kh = await khachMoi(2000);
    const ds = await dsApp(kh);
    const ten = (ds.j.data || []).filter((q) => [re, vc].includes(q.id)).map((q) => q.id);
    const a = await doiApp(kh, re), b = await doiQuay(kh.sdt, vc);
    const dq = await dsQuay(kh.sdt);
    k('C16 chủ quán bật lại → 200; App thấy quà rẻ trước; đổi App 200, đổi quầy 200; quầy doi_qua_bat true', la(bat, 200) && js(ten) === js([re, vc]) && la(a, 200) && la(b, 200) && dq.j.doi_qua_bat === true,
      `${moTa(bat)} · ${js(ten)} · ${moTa(a)} · ${moTa(b)}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C5d/C11] Giao diện: công tắc ở Cài đặt › App khách hàng + nút đổi quà ở quầy');
  {
    const doc = (...p) => { try { return fs.readFileSync(path.join(CLIENT_SRC, ...p), 'utf8'); } catch { return ''; } };
    const ch = doc('pages', 'CaiDat', 'AppKhachHang.jsx');
    k('C5d công tắc: nhãn "Cho khách đổi điểm lấy quà (quầy và App)"; tải GET /settings/doi_qua_bat (value '0' → TẮT, vắng → BẬT, lỗi khác → ẩn); lưu PUT /settings với 1 | 0',
      ch.includes('Cho khách đổi điểm lấy quà (quầy và App)') && /api\.get\('\/settings\/doi_qua_bat'\)/.test(ch) && /e\.status === 404 \? setDoiQua\(true\)/.test(ch)
      && /setDoiQua\(r\.data\?\.value !== '0'\)/.test(ch) && /doi_qua_bat: bat \? '1' : '0'/.test(ch) && /\{doiQua !== null && \(/.test(ch));
    const dq = doc('components', 'DoiQua.jsx');
    k('C11b lỗi đổi quà ngoài PIN (kể cả 403 DOI_QUA_TAT giữa chừng) đi baoLoiTu có sẵn + tải lại kho quà; không fetch trần', /baoLoiTu\('đổi quà', e\); await tai\(\)/.test(dq) && !/\bfetch\(/.test(dq));
    const { chay } = khungDoiQua(imLang, noiLai);
    const mau = { doi_qua_bat: false, diem: 900, data: [], da_doi: [{ id: 7, ten: 'Ly sứ', ma: 'QA-ABC', het_han: '2026-12-30', trang_thai: 'cho_nhan', loai: 'hien_vat' }] };
    const tat = await chay(CLIENT_SRC, mau);
    const bat = await chay(CLIENT_SRC, { ...mau, doi_qua_bat: true, data: [{ id: 1, ten: 'Voucher A', loai: 'voucher', diem: 100, du_diem: true, con: null }] });
    const cu = await chay(CLIENT_SRC, { diem: 900, data: [], da_doi: [] });
    const dangMo = await chay(CLIENT_SRC, { ...mau, doi_qua_bat: true, data: [{ id: 1, ten: 'Voucher A', loai: 'voucher', diem: 100, du_diem: true, con: null }] });
    const sauTat = await dangMo.doiTaiVoi(mau);
    k('C11a TẮT: nút "Đổi quà" KHÔNG bấm được + có câu "tạm dừng đổi quà"; "Quà chờ nhận / Đã giao quà" vẫn hiện; mở không ra kho quà',
      tat.nutDoiQua && tat.nutDoiQua.disabled === true && /tạm dừng đổi quà/.test(tat.chu) && /Quà chờ nhận \(1\)/.test(tat.chu) && tat.coNutGiao && !/Kho quà/.test(tat.chuSauBam), js({ tat: tat.chu.slice(0, 160), dis: tat.nutDoiQua && tat.nutDoiQua.disabled }));
    k('C11d kho quà ĐANG MỞ rồi quán tắt đổi quà (tải lại thấy doi_qua_bat false) → kho quà tự đóng: hết "Kho quà" / "Chưa có quà", còn câu "tạm dừng", nút mờ',
      /Kho quà/.test(dangMo.chuSauBam) && !/Kho quà|Chưa có quà/.test(sauTat) && /tạm dừng đổi quà/.test(sauTat), js({ truoc: dangMo.chuSauBam.slice(0, 80), sau: sauTat.slice(0, 120) }));
    k('C11c BẬT: nút "🎫 Đổi quà" bấm được, bấm → ra kho quà có nút Đổi; khoá VẮNG (bản cũ / dữ liệu cũ) cũng bấm được (K5)',
      bat.nutDoiQua && !bat.nutDoiQua.disabled && /Kho quà/.test(bat.chuSauBam) && !/tạm dừng/.test(bat.chu) && cu.nutDoiQua && !cu.nutDoiQua.disabled, js({ bat: bat.chuSauBam.slice(0, 120), cu: cu.chu.slice(0, 80) }));
  }

  sv.close();
  console.log(`\n${hong ? C.do : C.xanh}${dat} đạt · ${hong} hỏng · tổng ${dat + hong}${C.het}`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

// ─── Dựng DoiQua.jsx thật bằng esbuild + bộ chạy hook tối giản (rút gọn từ thu_HANCHO1.js khungManHinh; chỉ cái màn này cần) ───
function khungDoiQua(imLang, noiLai) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const FRAG = Symbol.for('dqt.frag');
  const tao = (type, props, key) => ({ type, props: props || {}, key });
  const chu = (n) => (typeof n === 'string' ? n : n && n.con ? n.con.map(chu).join('') : '');
  const tat = (n, kq = []) => { if (n && typeof n === 'object') { kq.push(n); (n.con || []).forEach((c) => tat(c, kq)); } return kq; };
  const doi = (ms) => new Promise((r) => setTimeout(r, ms));
  const STUB = {
    api: 'module.exports = { api: { get: async () => globalThis.__DQT_DS, post: async () => ({}) }, thanhToanApi: {} };',
    thongBao: 'const b = () => {}; module.exports = { baoXong: b, baoLoiTu: b };',
    ro: 'module.exports = { __esModule: true, default: () => null };',
  };
  const plugin = { name: 'dqt', setup(b) {
    b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'dqt' }));
    b.onResolve({ filter: /utils\/api(\.js)?$/ }, () => ({ path: 'api', namespace: 'dqt' }));
    b.onResolve({ filter: /thongBaoKho(\.js)?$/ }, () => ({ path: 'thongBao', namespace: 'dqt' }));
    b.onResolve({ filter: /(ManPin|ThuLai)(\.jsx)?$/ }, () => ({ path: 'ro', namespace: 'dqt' }));
    b.onLoad({ filter: /.*/, namespace: 'dqt' }, (a) => ({ loader: 'js', contents: a.path === 'react' ? 'module.exports = globalThis.__DQT_REACT;' : STUB[a.path] }));
  } };

  async function chay(clientSrc, ds) {
    globalThis.__DQT_DS = ds;
    let sdt = '0901000001';
    let hien = null, lai = false;
    const slot = (dau) => { const i = hien.i++; if (!(i in hien.s)) hien.s[i] = dau(); return hien.s[i]; };
    const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
    const R = { Fragment: FRAG, jsx: tao, jsxs: tao,
      useState(dau) {
        const s = slot(() => ({ v: typeof dau === 'function' ? dau() : dau }));
        s.set = s.set || ((x) => { const v = typeof x === 'function' ? x(s.v) : x; if (!Object.is(v, s.v)) { s.v = v; lai = true; } });
        return [s.v, s.set];
      },
      useEffect(fn, deps) { const s = slot(() => ({})); if (!s.da || khac(s.deps, deps)) { s.da = true; s.deps = deps; hien.fx.push(fn); } } };
    R.default = R;
    globalThis.__DQT_REACT = R;
    const file = path.join(clientSrc, 'components', 'DoiQua.jsx');
    imLang();
    const kq = await esbuild.build({ entryPoints: [file], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent',
      define: { 'import.meta.env': '{}' }, plugins: [plugin] });
    const m = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
    noiLai();
    const Man = m.exports.default;
    const may = new Map();
    let cay = null;
    const ve = (el, duong) => {
      if (el == null || typeof el === 'boolean') return [];
      if (Array.isArray(el)) return el.flatMap((c, i) => ve(c, `${duong}.${c && c.key != null ? c.key : i}`));
      if (typeof el !== 'object') return [String(el)];
      const { type, props: p } = el;
      if (type === FRAG) return ve(p.children, duong + '~');
      if (typeof type === 'function') {
        if (!may.has(duong)) may.set(duong, { s: [], fx: [] });
        const x = may.get(duong); const truoc = hien; hien = x; x.i = 0;
        let r; try { r = type(p); } finally { hien = truoc; }
        return [{ type, props: p, con: ve(r, duong + '/' + type.name) }];
      }
      return [{ type, props: p, con: ve(p.children, duong + '>' + type) }];
    };
    const veLai = async () => {
      for (let n = 0; n < 30; n++) {
        lai = false;
        cay = ve(tao(Man, { sdt }), '')[0];
        for (const x of may.values()) { const fx = x.fx; x.fx = []; for (const f of fx) f(); }
        await doi(5);
        if (!lai) break;
      }
    };
    await veLai();
    await doi(20);
    await veLai();
    const nutDoiQua = () => tat(cay).find((n) => n.type === 'button' && /Đổi quà/.test(chu(n)) && !/Đã giao quà/.test(chu(n)));
    const nut = nutDoiQua();
    const ra = { chu: chu(cay), nutDoiQua: nut && { disabled: !!nut.props.disabled }, coNutGiao: !!tat(cay).find((n) => n.type === 'button' && chu(n).trim() === 'Đã giao quà') };
    if (nut && !nut.props.disabled && nut.props.onClick) { nut.props.onClick({}); await veLai(); await doi(20); await veLai(); }
    ra.chuSauBam = chu(cay);
    // Đổi SĐT khách → effect [sdt] chạy lại tai() với ds MỚI (mô phỏng: kho quà đang mở thì quán tắt đổi quà).
    ra.doiTaiVoi = async (dsMoi) => { globalThis.__DQT_DS = dsMoi; sdt = '0901000002'; await veLai(); await doi(20); await veLai(); return chu(cay); };
    return ra;
  }
  return { chay };
}

main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e && e.stack); process.exit(2); });
