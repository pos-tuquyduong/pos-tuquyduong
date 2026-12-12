#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONG-Y-2 — BẮT BUỘC đồng ý Chính sách riêng tư (`CHUA_DONG_Y`): số bản bắt buộc = Cài đặt `dong_y_bat_buoc` (chỉ chủ quán, 0…9999,
 *  vắng / 0 = TẮT) · khách MỚI đăng ký thiếu / dưới số bắt buộc → 403, chưa tạo khách, mã còn dùng được · khách CŨ chưa đồng ý: KHÔNG chặn đăng nhập /
 *  xem, chặn `POST /don` → đồng ý (`POST /toi/dong-y`) → đặt được. Phần 2 (chủ quán 10.12 18:52): chặn thêm `POST /nhan-diem`, `/nhan-ma-bill`,
 *  `/qua/:id/doi`, `/gift-card/nhap` (khối [E]) + MỘT câu giải thích cho mọi cửa (E5).
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ trên code chưa vá (chưa có khoá, chưa có mã, chưa chặn). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho:  node cong_cu/thu_DONGY2.js   — đột biến: --may-chu <bản sao>/server (viec/DONG-Y-2/dot_bien.py).
 *  Khuôn thu_DONGY1.js (database.js thật + libsql trên file kho TẠM; chỉ thay ketNoiKho — P8) + đơn mẫu khuôn thu_KHMUA1.js (trả ví + PIN, món thử
 *  gia_lap/monThu). Số mong đợi viết TAY: khoá 'dong_y_bat_buoc', mã 'CHUA_DONG_Y', trạng thái 403 — không đọc từ code đang thử.
 *  Mỗi ca "phải chặn" có đối chứng "phải qua" chỉ khác ĐÚNG một điều kiện (công tắc / số đã đồng ý) — K3.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_dongy2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(8).toString('hex');
const KHOA_NV = 'thu_dongy2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_dongy2_kh_' + ngauNhien();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_dongy2';

const KHOA = 'dong_y_bat_buoc';   // tên khoá Cài đặt — viết tay (phiếu / ke_hoach.md P1)
const MA = 'CHUA_DONG_Y';
const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (ten, f) => { try { await f(); } catch (e) { noiLai(); k(`${ten} (bài sập giữa chừng)`, false, e.message); } };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);   // món thử có công thức + lô (bán trừ kho POS)
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/wallets', require(R('wallets.js')));
  app.use('/api/pos/thanh-toan', require(R('thanh-toan.js')));
  app.use('/api/pos/rewards', require(R('rewards.js')));   // E3: tạo quà voucher để đổi điểm (khuôn thu_DOIDIEM1)
  app.use('/api/pos/loyalty', require(R('loyalty.js')));   // E6: quầy đổi quà — KHÔNG bị chặn
  app.use('/api/pos/gift-card', require(R('gift-card.js')));   // E7: quầy nhập gift card — KHÔNG bị chặn
  app.use('/api/pos/signup-codes', require(R('signup-codes.js')));   // E8: quầy nhận điểm / nhận mã bill — KHÔNG bị chặn
  app.use('/api/pos/orders', require(R('orders.js')));   // E8: bill thật có mã in (nhận điểm / ưu đãi khách mới)
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const tkChu = ky((await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  const tkQl = ky(Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('ql_dongy2', 'x', 'ql', 'manager', 1)")).lastInsertRowid));
  await db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'manage_settings', 1, ?)
    ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`, [getNow()]);   // quản lý QUA cổng chung — 403 chỉ có thể từ phép "chỉ chủ quán" (K3)
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  const boKhoa = () => db.run('DELETE FROM pos_settings WHERE key = ?', [KHOA]);
  const giaTri = async () => (await db.queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA]))?.value ?? null;
  for (const [a, b] of [['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'], ['gio_hd_lich', ''], ['gio_hd_ngung_truoc_phut', '0'],
    ['qua_chao_mung_bat', '1'], ['qua_chao_mung_so_tien', '20000'], ['qua_chao_mung_so_ngay', '30']]) await datCaiDat(a, b);
  const sp = (await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1'))[0];
  await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [sp.id]);
  const maMon = `${sp.sx_product_type}_${sp.sx_product_id}`;
  // Giới thiệu bạn bè bật (khuôn thu_GIOITHIEU1): để vế "không ghi quan hệ giới thiệu" của D1 KHÔNG xanh suông
  const mau = async (ten, giaTri2) => Number((await db.run(`INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, tran, don_toi_thieu, ap_dung, han_ngay, chinh_chu, bat, tao_luc)
    VALUES (?, 'tien', ?, 0, 0, 'tat_ca', 30, 0, 1, ?)`, [ten, giaTri2, getNow()])).lastInsertRowid);
  for (const [a, b] of [['gioi_thieu_bat', '1'], ['gioi_thieu_mau_moi', String(await mau('Bạn được mời', 10000))],
    ['gioi_thieu_mau_thuong', String(await mau('Cảm ơn giới thiệu', 20000))]]) await datCaiDat(a, b);

  let soSdt = 0, soIp = 0, soKhoa = 0;
  const sdtMoi = () => '09' + String(53000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, tk, ipThat) => {   // ipThat: GIỮ một IP thật (cf-connecting-ip) qua nhiều lần gọi — E4d đếm lượt gift card
    const headers = { 'X-Forwarded-For': `10.9.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}` };
    if (ipThat) headers['CF-Connecting-IP'] = ipThat;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const caiDat = (o, tk = tkChu) => goi('PUT', '/pos/settings', { settings: o }, tk);
  const capMa = async (sdt) => String((await goi('POST', '/pos/kh/cap-ma', { sdt }, tkChu)).j.ma);
  const xacMinh = (than) => goi('POST', '/kh/dang-nhap/xac-minh', than);
  const khach = (sdt) => db.queryOne('SELECT * FROM pos_customers WHERE phone = ?', [sdt]);
  const maCuoi = (sdt) => db.queryOne('SELECT so_lan_thu, dung_luc FROM pos_kh_ma_dang_nhap WHERE sdt = ? ORDER BY id DESC LIMIT 1', [sdt]);
  const soQua = () => so('SELECT COUNT(*) AS n FROM pos_qua_da_nhan');
  const coGioiThieu = (sdt) => so('SELECT COUNT(*) AS n FROM pos_gioi_thieu WHERE duoc_moi = ?', [sdt]);
  const soDong = (id) => so('SELECT COUNT(*) AS n FROM pos_kh_dong_y WHERE khach_id = ?', [id]);
  const MOI = { ten: 'Khách Bắt Buộc', xung_ho: 'anh' };
  // Khách CŨ do quầy tạo (chưa đồng ý bản nào — dữ liệu cũ thật), ví + PIN để đặt đơn trả ví
  const khachCu = async (napVi = 200000) => {
    const sdt = sdtMoi();
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách quầy ' + sdt.slice(-3), getNow()])).lastInsertRowid);
    if (napVi) await goi('POST', '/pos/wallets/topup', { phone: sdt, amount: napVi }, tkChu);
    await goi('POST', '/pos/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' }, tkChu);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const soDu = async (sdt) => Number((await db.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const soDon = (sdt) => so('SELECT COUNT(*) AS n FROM pos_don_app WHERE phone = ?', [sdt]);
  const GIO = { mon: [{ ma: maMon, so_luong: 1 }], cach_nhan: 'tai_quan' };
  // MỘT thân đơn HỢP LỆ (tong_da_xem từ báo giá ngay trước, như App); khoá gửi mới mỗi lần trừ khi truyền sẵn
  const thanDon = async (kh, khoa) => ({ ...GIO, khoa_gui: khoa || 'khoa-dongy2-' + String(++soKhoa).padStart(6, '0') + '-' + ngauNhien(),
    cach_tra: 'vi', pin: '1357', tong_da_xem: (await goi('POST', '/kh/gio/bao-gia', GIO, kh.tk)).j.tong });
  const datDon = async (kh, than) => goi('POST', '/kh/don', than || await thanDon(kh), kh.tk);
  const dongY = (kh, pb) => goi('POST', '/kh/toi/dong-y', { phien_ban: pb }, kh.tk);
  const loiCau = [];   // E5: lời `error` của mọi lần nhận CHUA_DONG_Y (đăng ký mới, POST /don, 4 cửa E1–E4)

  console.log('\nTHỬ DONG-Y-2 — bắt buộc đồng ý Chính sách riêng tư (CHUA_DONG_Y)');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[S] Cài đặt `dong_y_bat_buoc` — chỉ chủ quán, số nguyên 0…9999 (0 = tắt)');
  await thu('S', async () => {
    const r1 = await caiDat({ [KHOA]: '2' });
    k("S1 chủ quán lưu '2' → 200, CSDL '2'", la(r1, 200) && (await giaTri()) === '2', `${moTa(r1)} · ${await giaTri()}`);
    const doiChung = await caiDat({ voucher_toi_da: '4' }, tkQl);
    const r2 = await caiDat({ [KHOA]: '5' }, tkQl);
    k("S2 quản lý (CÓ manage_settings — đối chứng khoá khác 200) đổi dong_y_bat_buoc → 403 CHI_CHU_QUAN, CSDL vẫn '2'",
      la(doiChung, 200) && la(r2, 403, 'CHI_CHU_QUAN') && (await giaTri()) === '2', `${moTa(doiChung)} · ${moTa(r2)} · ${await giaTri()}`);
    const sai = [];
    for (const v of ['-1', '1.5', 'abc', '10000', '', null, ' 3x', true]) sai.push([v, await caiDat({ [KHOA]: v })]);
    const lot = sai.filter(([, r]) => !la(r, 400, 'CAI_DAT_KHONG_HOP_LE')).map(([v, r]) => `${JSON.stringify(v)}→${moTa(r)}`);
    k("S3 sai ('-1', '1.5', 'abc', '10000', '', null, ' 3x', true) → 400 CAI_DAT_KHONG_HOP_LE, CSDL vẫn '2'", lot.length === 0 && (await giaTri()) === '2',
      `${lot.join(', ')} · ${await giaTri()}`);
    const b0 = await caiDat({ [KHOA]: '0' }), g0 = await giaTri();
    const b9 = await caiDat({ [KHOA]: '9999' }), g9 = await giaTri();
    k("S3 biên phải qua: '0' → 200 lưu '0'; '9999' → 200 lưu '9999'", la(b0, 200) && g0 === '0' && la(b9, 200) && g9 === '9999', `${moTa(b0)} ${g0} · ${moTa(b9)} ${g9}`);
    await boKhoa();
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] khách MỚI đăng ký (xac-minh) — chặn chỉ khi mã ĐÚNG + chưa là khách; chưa tạo khách, mã còn dùng được');
  // Người giới thiệu (đăng ký khi công tắc vắng) — mã của họ dùng cho D1 / D3
  const sdtGT = sdtMoi();
  const gt = await xacMinh({ sdt: sdtGT, ma: await capMa(sdtGT), ...MOI });
  const maGT = (await goi('GET', '/kh/toi', undefined, gt.j.token)).j.khach?.gioi_thieu?.ma;
  await thu('D9', async () => {
    const sdt = sdtMoi();
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ...MOI });
    k('D9 KHÔNG có dòng cài đặt (mặc định = tắt) → khách mới không gửi đồng ý vẫn đăng ký 200', la(r, 200) && !!(await khach(sdt)), moTa(r));
  });
  await datCaiDat(KHOA, '2');
  let d1 = null;
  await thu('D1', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt), qua0 = await soQua();
    const r = await xacMinh({ sdt, ma, ...MOI, ma_gioi_thieu: maGT });
    const m = await maCuoi(sdt);
    d1 = { sdt, ma };
    loiCau.push(['POST /dang-nhap/xac-minh', r.j.error]);
    k(`D1 bắt buộc 2, SĐT mới + tên + xưng hô, KHÔNG gửi dong_y_chinh_sach → 403 ${MA}`, la(r, 403, MA), moTa(r));
    k('D1 chưa tạo khách · mã CHƯA dùng (dung_luc null) · so_lan_thu 0 (chưa tốn lượt thử)', !(await khach(sdt)) && !!m && m.dung_luc === null && Number(m.so_lan_thu) === 0,
      JSON.stringify(m));
    k('D1 không phát quà chào mừng (pos_qua_da_nhan không thêm) · không ghi quan hệ giới thiệu', (await soQua()) === qua0 && (await coGioiThieu(sdt)) === 0 && !!maGT,
      `quà ${qua0}→${await soQua()} · giới thiệu ${await coGioiThieu(sdt)} · mã GT ${maGT}`);
  });
  await thu('D2', async () => {
    const sdt = sdtMoi();
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ...MOI, dong_y_chinh_sach: 1 });
    k(`D2 gửi bản 1 (< 2) → 403 ${MA}, chưa tạo khách`, la(r, 403, MA) && !(await khach(sdt)), moTa(r));
  });
  await thu('D3', async () => {
    const sdt = sdtMoi(), qua0 = await soQua();
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ...MOI, ma_gioi_thieu: maGT, dong_y_chinh_sach: 2 });
    const kh = await khach(sdt);
    k('D3 gửi bản 2 (= bắt buộc, biên) → 200, tạo khách, sổ đồng ý 1 dòng', la(r, 200) && !!kh && (await soDong(kh.id)) === 1, moTa(r));
    k('D3 đối chứng D1 (cùng cấu hình): CÓ quà chào mừng + quan hệ giới thiệu', (await soQua()) === qua0 + 1 && (await coGioiThieu(sdt)) === 1,
      `quà ${qua0}→${await soQua()} · giới thiệu ${await coGioiThieu(sdt)}`);
  });
  await thu('D4', async () => {
    const sdt = sdtMoi();
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ...MOI, dong_y_chinh_sach: 3 });
    k('D4 gửi bản 3 (> 2) → 200, tạo khách', la(r, 200) && !!(await khach(sdt)), moTa(r));
  });
  await thu('D5', async () => {
    if (!d1) { k('D5 cần D1', false); return; }
    const r = await xacMinh({ sdt: d1.sdt, ma: d1.ma, ...MOI, dong_y_chinh_sach: 2 });
    k(`D5 sau ${MA} ở D1, gửi lại CÙNG mã kèm bản 2 → 200, tạo khách (mã không bị tiêu)`, la(r, 200) && !!(await khach(d1.sdt)), moTa(r));
  });
  await thu('D6', async () => {
    const sdt = sdtMoi(), ma = await capMa(sdt);
    const sai = String((Number(ma) + 1) % 1000000).padStart(6, '0');
    const r = await xacMinh({ sdt, ma: sai, ...MOI });
    const cu = await khachCu(0);
    const maCu = await capMa(cu.sdt);
    const r2 = await xacMinh({ sdt: cu.sdt, ma: String((Number(maCu) + 1) % 1000000).padStart(6, '0') });
    k(`D6 SĐT mới + mã SAI + chưa đồng ý → 400 MA_SAI (KHÔNG ${MA} — không lộ SĐT chưa là khách); SĐT là khách + mã sai → cùng MA_SAI`,
      la(r, 400, 'MA_SAI') && la(r2, 400, 'MA_SAI'), `${moTa(r)} · ${moTa(r2)}`);
  });
  await thu('D7', async () => {
    const sdt = sdtMoi();
    const r = await xacMinh({ sdt, ma: await capMa(sdt) });
    k(`D7 SĐT mới thiếu tên + chưa đồng ý → 400 CAN_TEN (hỏi tên trước, ${MA} sau)`, la(r, 400, 'CAN_TEN'), moTa(r));
  });
  await thu('D8', async () => {
    const sdt = sdtMoi();
    const r = await xacMinh({ sdt, ma: await capMa(sdt), ...MOI, dong_y_chinh_sach: '2' });
    k('D8 gửi "2" (chuỗi) → 400 YEU_CAU_KHONG_HOP_LE (giữ hành vi DONG-Y-1), chưa tạo khách', la(r, 400, 'YEU_CAU_KHONG_HOP_LE') && !(await khach(sdt)), moTa(r));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] khách CŨ chưa đồng ý — KHÔNG chặn đăng nhập / xem; chặn POST /don (4 cửa thêm ở khối [E])');
  await thu('C1', async () => {
    const cu = await khachCu(0);
    const xm = await xacMinh({ sdt: cu.sdt, ma: await capMa(cu.sdt) });
    const dmk = await goi('PUT', '/kh/mat-khau', { mat_khau_moi: 'TraSen#2026' }, xm.j.token);
    const mk = await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: cu.sdt, mat_khau: 'TraSen#2026' });
    const tk = mk.j.token;
    const doc = [['GET /toi', await goi('GET', '/kh/toi', undefined, tk)], ['GET /diem', await goi('GET', '/kh/diem', undefined, tk)],
      ['GET /don', await goi('GET', '/kh/don', undefined, tk)], ['GET /vi', await goi('GET', '/kh/vi', undefined, tk)],
      ['POST /gio/bao-gia', await goi('POST', '/kh/gio/bao-gia', GIO, tk)], ['GET /qua', await goi('GET', '/kh/qua', undefined, tk)],
      ['GET /gift-card/da-mua', await goi('GET', '/kh/gift-card/da-mua', undefined, tk)], ['GET /menu (có token)', await goi('GET', '/kh/menu', undefined, tk)]];
    const hong2 = doc.filter(([, r]) => !la(r, 200)).map(([t, r]) => `${t} ${moTa(r)}`);
    k('C1 bắt buộc 2, khách quầy tạo (chưa đồng ý): đăng nhập bằng mã 200 · đặt mật khẩu 200 · đăng nhập mật khẩu 200', la(xm, 200) && la(dmk, 200) && la(mk, 200),
      `${moTa(xm)} · ${moTa(dmk)} · ${moTa(mk)}`);
    k('C1 xem /toi · /diem · /don · /vi · báo giá · /qua · /gift-card/da-mua · /menu → đều 200 (không cửa nào CHUA_DONG_Y)', hong2.length === 0, hong2.join(', '));
  });
  let c2 = null;
  await thu('C2', async () => {
    c2 = await khachCu();
    const vi0 = await soDu(c2.sdt);
    const r = await datDon(c2);
    loiCau.push(['POST /don', r.j.error]);
    k(`C2 bắt buộc 2, khách chưa đồng ý, thân đơn HỢP LỆ → 403 ${MA}; 0 đơn App; ví không đổi`, la(r, 403, MA) && (await soDon(c2.sdt)) === 0 && (await soDu(c2.sdt)) === vi0,
      `${moTa(r)} · đơn ${await soDon(c2.sdt)} · ví ${vi0}→${await soDu(c2.sdt)}`);
  });
  await thu('C5', async () => {
    if (!c2) { k('C5 cần C2', false); return; }
    await datCaiDat(KHOA, '0');
    const truoc = await soDon(c2.sdt);
    const r = await datDon(c2);
    k('C5 đối chứng C2: công tắc 0, CÙNG khách, thân hợp lệ → 200 + thêm 1 đơn App', la(r, 200) && (await soDon(c2.sdt)) === truoc + 1, `${moTa(r)} · đơn ${truoc}→${await soDon(c2.sdt)}`);
    await datCaiDat(KHOA, '2');
  });
  await thu('C3', async () => {
    const kh = await khachCu();
    const d = await dongY(kh, 1);
    const r = await datDon(kh);
    k(`C3 khách đã đồng ý bản 1 (< 2) → POST /don 403 ${MA}, 0 đơn`, la(d, 200) && la(r, 403, MA) && (await soDon(kh.sdt)) === 0, `${moTa(d)} · ${moTa(r)}`);
  });
  await thu('C4', async () => {
    const kh = await khachCu();
    const truoc = await datDon(kh);
    const d = await dongY(kh, 2);
    const r = await datDon(kh);
    k(`C4 chưa đồng ý → ${MA}; POST /toi/dong-y 2 → CÙNG kiểu thân → 200 + 1 đơn`, la(truoc, 403, MA) && la(d, 200) && la(r, 200) && (await soDon(kh.sdt)) === 1,
      `${moTa(truoc)} · ${moTa(d)} · ${moTa(r)} · đơn ${await soDon(kh.sdt)}`);
    const kh2 = await khachCu();
    await dongY(kh2, 3);
    const r2 = await datDon(kh2);
    k('C4b đã đồng ý bản 3 (> 2) → 200 + 1 đơn', la(r2, 200) && (await soDon(kh2.sdt)) === 1, moTa(r2));
  });
  await thu('C7', async () => {
    const kh = await khachCu();
    const r1 = await datDon(kh);
    await boKhoa();
    const r2 = await datDon(kh);
    k(`C7 bắt buộc 2 → ${MA}; xoá dòng cài đặt (vắng = tắt) → CÙNG khách đặt 200 ngay (đọc mỗi lần, không nhớ đệm)`, la(r1, 403, MA) && la(r2, 200) && (await soDon(kh.sdt)) === 1,
      `${moTa(r1)} · ${moTa(r2)}`);
    await datCaiDat(KHOA, '2');
  });
  await thu('C8', async () => {
    const kh = await khachCu();
    await datCaiDat(KHOA, '0');
    const than = await thanDon(kh);
    const r1 = await datDon(kh, than);
    const vi1 = await soDu(kh.sdt);
    await datCaiDat(KHOA, '2');
    const r2 = await datDon(kh, than);
    await dongY(kh, 2);
    const r3 = await datDon(kh, than);
    k(`C8 đơn tạo khi tắt → bật 2 → gửi lại CÙNG khoa_gui → 403 ${MA}; đồng ý 2 → gửi lại → ĐÚNG đơn cũ, vẫn 1 đơn, ví trừ MỘT lần`,
      la(r1, 200) && la(r2, 403, MA) && la(r3, 200) && !!r1.j.ma_don && r3.j.ma_don === r1.j.ma_don && (await soDon(kh.sdt)) === 1 && (await soDu(kh.sdt)) === vi1,
      `${moTa(r1)} ${r1.j.ma_don} · ${moTa(r2)} · ${moTa(r3)} ${r3.j.ma_don} · đơn ${await soDon(kh.sdt)} · ví ${vi1}→${await soDu(kh.sdt)}`);
  });
  await thu('C9', async () => {
    const kh = await khachCu(0);
    const r = await goi('POST', '/kh/toi/xoa-tai-khoan', { xac_nhan: 'XOA', ma: await capMa(kh.sdt) }, kh.tk);
    k(`C9 xoá tài khoản: khách cũ chưa đồng ý, bắt buộc 2, mã đúng → 200 da_xoa (KHÔNG ${MA})`, la(r, 200) && r.j.da_xoa === true, moTa(r));
  });
  // C9b (soát phần 2 vòng 3): cửa huỷ đơn KHÔNG có cổng — huỷ đơn QR đang chờ là đường nhả tiền ví đang giữ (đường đó cần PayOS giả: thu_KHMUA1 G1).
  // Ở đây đơn trả ví (đã thu) → cửa trả ĐÚNG lời của CHÍNH nó, viết tay: 400 DA_TRA_GOI_QUAN (donApp.huyDon), ví không đổi — KHÔNG 403 CHUA_DONG_Y.
  await thu('C9b', async () => {
    const kh = await khachCu();
    await datCaiDat(KHOA, '0');
    const r1 = await datDon(kh);
    const viSauDat = await soDu(kh.sdt);
    await datCaiDat(KHOA, '2');
    const r2 = await goi('POST', `/kh/don/${r1.j.ma_don}/huy`, {}, kh.tk);
    const viSauHuy = await soDu(kh.sdt);
    k(`C9b huỷ đơn: khách cũ chưa đồng ý, đơn trả ví đặt lúc công tắc 0, bật 2 → POST /kh/don/:ma/huy → 400 DA_TRA_GOI_QUAN của chính cửa (KHÔNG ${MA}), ví không đổi`,
      la(r1, 200) && la(r2, 400, 'DA_TRA_GOI_QUAN') && viSauHuy === viSauDat,
      `${moTa(r1)} ${r1.j.ma_don} · ${moTa(r2)} · ví ${viSauDat}→${viSauHuy}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] 4 cửa thêm (chủ quán 10.12 18:52 — Chính sách bản 3 Điều 3): chặn khi bật + chưa đồng ý; KHÔNG chặn khi công tắc 0 / đã đồng ý');
  // Mỗi cửa BA lần gọi, CÙNG khách + CÙNG thân, chỉ khác MỘT điều kiện (K3): (a) bật 2 + chưa đồng ý → 403 CHUA_DONG_Y, không để dấu vết;
  // (b) công tắc '0' → đúng trả lời của CHÍNH cửa; (c) bật 2 + đã đồng ý 2 → như (b). Trả lời (b)/(c) viết TAY (mã thử không có / chương trình tắt → mã lỗi
  // của cửa; đổi quà / gift card thẻ thật → 200). Gift card: (a) và (c) CÙNG thẻ, (b) thẻ khác. Đổi quà: (a) và (c) CÙNG `ma_bam` (403 rồi đồng ý → làm lại đúng thao tác → 200: khoá chưa bị tiêu); (b) khoá riêng
  // (cùng khoá với lần đã đổi thì 409 DA_DOI_ROI).
  const soLuot = (sdt) => so('SELECT COUNT(*) AS n FROM pos_kh_lan_thu WHERE sdt = ?', [sdt]);
  const diemKh = (sdt) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const themDiem = (sdt, n) => db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'earn', ?, 'thử DONG-Y-2', 'thu', ?)",
    [sdt, n, getNow()]);
  // Gift card THẬT (vòng sửa 2 phần 2): tạo thẳng bằng hàm của máy chủ đang thử (taoThe) — cửa nhập đi tới bước cộng ví, không dừng ở "mã không có".
  const G = require(path.join(MAY_CHU, 'utils', 'giftCard.js'));
  const theMoi = async () => (await G.taoThe(db, { mg: { id: 0, ten: 'Thẻ thử DONG-Y-2', khach_tra: 50000, vao_tk: 50000 }, soLuong: 1, orderId: 0, sdt: null,
    luc: getNow() }))[0].ma;
  const theAC = await theMoi(), theB = await theMoi();
  const vc = (await goi('POST', '/pos/rewards', { valid_days: 30, name: 'Voucher DONG-Y-2', points_cost: 100, discount_type: 'fixed', discount_value: 10000 }, tkChu)).j.id;
  const CUA = [
    // [tên, cửa, đường, thân, dấu vết (không đổi khi bị chặn), mô tả dấu vết, trả lời (b)/(c) phải là, điểm nạp sẵn]
    ['E1', 'POST /nhan-diem', '/kh/nhan-diem', { ma: 'KHONGCO1' }, soLuot, 'không giữ lượt nhận mã', (r) => la(r, 400, 'NHANDIEM_DANG_TAT'), '400 NHANDIEM_DANG_TAT', 0],
    ['E2', 'POST /nhan-ma-bill', '/kh/nhan-ma-bill', { ma: 'KHONGCO1' }, soLuot, 'không giữ lượt nhận mã', (r) => la(r, 400, 'UU_DAI_DANG_TAT'), '400 UU_DAI_DANG_TAT', 0],
    ['E3', 'POST /qua/:id/doi', `/kh/qua/${vc}/doi`, (lan) => ({ ma_bam: lan === 'b' ? 'app-dongy2-b' : 'app-dongy2-ac' }), diemKh, 'điểm không đổi', (r) => la(r, 200) && r.j.data?.loai === 'voucher', '200 voucher', 500],
    ['E4', 'POST /gift-card/nhap', '/kh/gift-card/nhap', (lan) => ({ ma: lan === 'b' ? theB : theAC }), soDu, 'ví không đổi (thẻ THẬT 50.000)',
      (r) => la(r, 200) && r.j.vao_tk === 50000 && r.j.da_nhap_truoc === false, '200 cộng 50.000 vào ví', 0],
  ];
  for (const [ten, cua, url, than, vet, moTaVet, qua, moTaQua, diem0] of CUA) {
    await thu(ten, async () => {
      const kh = await khachCu(0);
      if (diem0) await themDiem(kh.sdt, diem0);
      await datCaiDat(KHOA, '2');
      const v0 = await vet(kh.sdt);
      const goiCua = (lan) => goi('POST', url, typeof than === 'function' ? than(lan) : than, kh.tk);
      const a = await goiCua('a');
      const v1 = await vet(kh.sdt);
      loiCau.push([cua, a.j.error]);
      k(`${ten}a ${cua}: bật 2 + khách chưa đồng ý → 403 ${MA}, ${moTaVet}`, la(a, 403, MA) && v1 === v0, `${moTa(a)} · ${v0}→${v1}`);
      await datCaiDat(KHOA, '0');
      const b = await goiCua('b');
      k(`${ten}b ${cua}: công tắc '0', CÙNG khách + thân → ${moTaQua} (KHÔNG chặn)`, qua(b), moTa(b));
      await datCaiDat(KHOA, '2');
      const d = await dongY(kh, 2);
      const c = await goiCua('c');
      k(`${ten}c ${cua}: bật 2 + khách đã đồng ý 2 → ${moTaQua} (KHÔNG chặn)`, la(d, 200) && qua(c), `${moTa(d)} · ${moTa(c)}`);
    });
  }
  await thu('E6', async () => {
    // Quầy KHÔNG đổi (phiếu 18:52, Chính sách Điều 2.2): cổng chỉ ở cửa App — đặt nhầm vào hàm dùng chung (doiQua) thì ca này đỏ.
    const kh = await khachCu(0);
    await themDiem(kh.sdt, 300);
    await datCaiDat(KHOA, '2');
    const r = await goi('POST', '/pos/loyalty/doi-qua', { phone: kh.sdt, reward_id: vc, pin: '1357', ma_bam: 'quay-dongy2' }, tkChu);
    k('E6 QUẦY đổi quà cho khách CHƯA đồng ý khi bật 2 → 200, điểm 300→200 (quầy không chặn)', la(r, 200) && (await diemKh(kh.sdt)) === 200,
      `${moTa(r)} · điểm ${await diemKh(kh.sdt)}`);
  });
  await thu('E4d', async () => {
    // Gift card: trần 5 lần sai / (SĐT, IP thật) giữ trong bộ nhớ — đo từ ngoài: 5 lần bị chặn CÙNG IP, đồng ý, lần 6 phải là trả lời của cửa (404), không 429.
    const kh = await khachCu(0), ip = '203.0.113.77', MA_GIFT = { ma: 'ABCD-EFGH-JKMN' };
    await datCaiDat(KHOA, '2');
    const chan = [];
    for (let i = 0; i < 5; i++) chan.push(await goi('POST', '/kh/gift-card/nhap', MA_GIFT, kh.tk, ip));
    const d = await dongY(kh, 2);
    const sau = await goi('POST', '/kh/gift-card/nhap', MA_GIFT, kh.tk, ip);
    k(`E4d POST /gift-card/nhap: 5 lần ${MA} cùng IP KHÔNG tính lượt sai → đồng ý → lần 6 vẫn 404 GIFT_KHONG_CO (không 429)`,
      chan.every((r) => la(r, 403, MA)) && la(d, 200) && la(sau, 404, 'GIFT_KHONG_CO'), `${chan.map(moTa).join(' / ')} · ${moTa(d)} · ${moTa(sau)}`);
  });
  await thu('E7', async () => {
    // Quầy nhập gift card — CÙNG hàm nhapCoGioiHan với App: cổng nhét vào hàm chung thì ca này đỏ.
    // Thẻ THẬT → đi tới bước cộng ví (cổng đặt sâu trong nhapMa cũng bị bắt — soát vòng 2).
    const kh = await khachCu(0), the = await theMoi();
    await datCaiDat(KHOA, '2');
    const v0 = await soDu(kh.sdt);
    const r = await goi('POST', '/pos/gift-card/nhap', { ma: the, phone: kh.sdt }, tkChu);
    k('E7 QUẦY nhập gift card THẬT cho khách CHƯA đồng ý khi bật 2 → 200, ví +50.000 (quầy không chặn)', la(r, 200) && (await soDu(kh.sdt)) === v0 + 50000,
      `${moTa(r)} · ví ${v0}→${await soDu(kh.sdt)}`);
  });
  await thu('E8', async () => {
    // Quầy nhận điểm / nhận mã bill — CÙNG hàm nhanDiemMaBill / nhanMaUuDai với App. Bill THẬT (có mã in), chương trình BẬT → đi tới bước ghi điểm / phát voucher.
    for (const [a, b] of [['nhandiem_enabled', '1'], ['loyalty_enabled', 'true'], ['loyalty_earn_per_amount', '10000'], ['signup_enabled', '1'],
      ['signup_mau_voucher_id', String(await mau('Ưu đãi khách mới DONG-Y-2', 10000))]]) await datCaiDat(a, b);
    const bill = async () => (await goi('POST', '/pos/orders', { customer_name: 'K', payment_method: 'cash', cash_amount: 25000,
      items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] }, tkChu)).j.order?.signup_code;
    const maDiem = await bill(), maUuDai = await bill();
    const khD = await khachCu(0), khU = await khachCu(0);   // tạo SAU lúc in bill (luật ưu đãi khách mới)
    await datCaiDat(KHOA, '2');
    const d0 = await diemKh(khD.sdt);
    const d = await goi('POST', '/pos/signup-codes/nhan-diem', { code: maDiem, phone: khD.sdt }, tkChu);
    const vc0 = await so('SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?', [khU.sdt]);
    const m = await goi('POST', '/pos/signup-codes/claim', { code: maUuDai, phone: khU.sdt }, tkChu);
    const vc1 = await so('SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?', [khU.sdt]);
    k('E8 QUẦY nhận điểm bill THẬT → 200 + điểm tăng · nhận mã bill THẬT → 200 + 1 voucher — khách CHƯA đồng ý, bật 2 (quầy không chặn)',
      !!maDiem && !!maUuDai && la(d, 200) && (await diemKh(khD.sdt)) > d0 && la(m, 200) && vc1 === vc0 + 1,
      `mã ${maDiem}/${maUuDai} · ${moTa(d)} điểm ${d0}→${await diemKh(khD.sdt)} · ${moTa(m)} voucher ${vc0}→${vc1}`);
    for (const [a, b] of [['nhandiem_enabled', '0'], ['signup_enabled', '0']]) await datCaiDat(a, b);
  });
  await thu('E5', async () => {
    // chủ quán 18:52: MỘT câu giải thích cho mọi cửa — viết tay. KH-CO-2 (thư App KH 12.12): câu nói rõ CẢ HAI văn bản App hỏi đồng ý trong một ô.
    const CAU = 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán';
    const lech = loiCau.filter(([, e]) => e !== CAU).map(([c, e]) => `${c}: ${JSON.stringify(e)}`);
    k(`E5 lời ${MA} ở đăng ký mới, POST /don và 4 cửa (${loiCau.length} lần) = ĐÚNG MỘT câu "${CAU}"`, loiCau.length === 6 && lech.length === 0,
      `${loiCau.length} lần · ${lech.join(' | ')}`);
  });

  sv.close();
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng · SỐ CA ${dat + hong}`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* kho tạm */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e); process.exit(2); });
