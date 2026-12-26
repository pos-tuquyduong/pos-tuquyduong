#!/usr/bin/env node
/**
 * OTP-QUAY-2 — chụp màn thật bằng Chromium (Playwright có sẵn ở máy): máy chủ THẬT (server/index.js) trên kho TẠM (khuôn viec/KHO-SUA-LOAT-2/chup.js —
 * ketNoiKho trỏ file tạm, khoá ký phiên giả), dữ liệu dựng qua API thật (+ một dòng ví 50.000đ ghi thẳng vào kho tạm cho "số đã có tài khoản").
 * Chủ quán 25.12: quản lý Hùng được trao ★ "Cấp mã App" (PUT /users/:id/quyen-them — đường thật), quản lý Tuấn KHÔNG.
 * Ở 390 và 1.024 px chụp: (1) nhân viên lấy mã cho số đã có tài khoản → dòng báo cam · (2) nhân viên đủ trần ngày → dòng báo + nút "Xin cấp thêm",
 * bấm → hộp "Gửi ai duyệt" (chủ quán + Hùng, không Tuấn) → chọn Hùng → "Đã gửi yêu cầu" · (3) Hùng lấy mã cho số đã có tài khoản → ô PIN duyệt ·
 *   gõ PIN → mã 6 số (không tải lại trang) ·
 * (4) chủ quán Cài đặt › App khách hàng → ô "Giới hạn cấp mã đăng nhập App ở quầy" · (5) Hùng Việc › Cần duyệt → thẻ "Cấp thêm mã" có nút Duyệt (Tuấn: không
 * thấy) · (6) chủ quán Tài khoản nhân viên › Sửa Hùng → ★ Quyền thêm có dòng "Cấp mã App" đang bật. Đo tràn ngang. Sai một kiểm → thoát 1.
 * Không đụng data/, Turso. Chạy ở GỐC kho:   node viec/OTP-QUAY-2/chup.js <thư mục ra ảnh>
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'chup_otpquay2'));
const THU = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_otpquay2_'));
const FILE_KHO = path.join(THU, 'kho.db');
const CONG = 3996;
fs.mkdirSync(RA, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'chup_otpquay2_' + Date.now();
process.env.KH_JWT_SECRET = 'chup_otpquay2_kh_' + Date.now();   // fake customer-app key, this process only
process.env.PORT = String(CONG);
process.env.NODE_ENV = 'production';

const SO_CU = '0987654321';    // có ví 50.000đ → "đã có tài khoản"
const MAT_KHAU = 'MatKhau#2468';

async function main() {
  const log = console.log;
  console.log = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const MC = `http://localhost:${CONG}`;
  const dangNhap = (username, password) => fetch(`${MC}/api/pos/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }) }).then((r) => r.json()).catch(() => null);
  let dn = null;
  for (let i = 0; i < 60 && !dn?.token; i++) {
    await new Promise((ok) => setTimeout(ok, 500));
    dn = await dangNhap('admin', 'admin123');
  }
  console.log = log;
  const goi = async (tk, m, u, b) => { const r = await fetch(`${MC}/api/pos${u}`, { method: m, headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' },
    body: b ? JSON.stringify(b) : undefined }); return { ...(await r.json().catch(() => ({}))), status: r.status }; };
  const tkChu = dn.token;
  for (const [username, role, display_name] of [['nv_lan', 'staff', 'Lan'], ['nv_mai', 'staff', 'Mai'], ['ql_hung', 'manager', 'Hùng'], ['ql_tuan', 'manager', 'Tuấn']]) {
    const r = await goi(tkChu, 'POST', '/users', { username, password: MAT_KHAU, role, display_name });
    if (r.status !== 200 && r.status !== 201) throw new Error(`tạo ${username}: ${r.status} ${r.error || ''}`);
  }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Chị Hoa', ?)", [SO_CU, getNow()]);
  await db.run('INSERT INTO pos_wallets (phone, balance, total_topup, total_spent) VALUES (?, 50000, 50000, 0)', [SO_CU]);
  const idHung = Number((await db.queryOne("SELECT id FROM pos_users WHERE username = 'ql_hung'")).id);
  const trao = await goi(tkChu, 'PUT', `/users/${idHung}/quyen-them`, { ma: 'qt_cap_ma_app', bat: true });
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  await db.run('UPDATE pos_users SET pin_duyet_bam = ? WHERE id = ?', [bcrypt.hashSync('135790', 4), idHung]);   // PIN duyệt (thường Hùng tự đặt ở lần Duyệt đầu)
  // trần thấp để chụp màn "đủ trần" — chủ quán đặt qua Cài đặt (đường thật)
  const dat = await goi(tkChu, 'PUT', '/settings', { settings: { ma_quay_nguoi_ngay: '1', ma_quay_sdt_ngay: '5' } });
  const tk = { chu: tkChu, nv_lan: (await dangNhap('nv_lan', MAT_KHAU)).token, nv_mai: (await dangNhap('nv_mai', MAT_KHAU)).token, ql_hung: (await dangNhap('ql_hung', MAT_KHAU)).token,
    ql_tuan: (await dangNhap('ql_tuan', MAT_KHAU)).token };

  const { chromium } = require('playwright');
  const tr = await chromium.launch();
  const kq = [];
  const hv = [];
  hv.push([`chủ quán đặt trần 1 / 5 qua PUT /settings → ${dat.status}`, dat.status === 200]);
  hv.push([`chủ quán trao Hùng "Cấp mã App" qua PUT /users/:id/quyen-them → ${trao.status}`, trao.status === 200]);
  let soMoi = 0;
  for (const rong of [390, 1024]) {
    const mo = async (ai) => {
      const pg = await tr.newPage({ viewport: { width: rong, height: 900 }, deviceScaleFactor: 2 });
      await pg.addInitScript((t) => localStorage.setItem('pos_token', t), tk[ai]);
      return pg;
    };
    const chup = async (pg, ten, khung) => {
      await pg.waitForTimeout(700);
      const t = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await (khung || pg).screenshot({ path: path.join(RA, `${ten}_${rong}.png`), ...(khung ? {} : { fullPage: false }) });
      kq.push(`${ten} ${rong} px: tràn ngang ${t} px`);
    };
    const xinMa = async (pg, sdt) => {
      await pg.goto(`${MC}/customers`);
      const o = pg.getByPlaceholder('SĐT khách chưa có trong danh sách');
      await o.fill(sdt);
      await pg.getByRole('button', { name: 'Cấp mã', exact: true }).click();
      await pg.waitForTimeout(900);
      const form = o.locator('xpath=ancestor::form[1]/..');   // cả ô: form nhập SĐT + phần mã / lời báo bên cạnh (MaAppSoMoi — không lồng form)
      await form.scrollIntoViewIfNeeded();
      return form;
    };

    // (1) nhân viên + số đã có tài khoản
    let pg = await mo('nv_lan');
    let form = await xinMa(pg, SO_CU);
    const chu1 = await form.innerText();
    hv.push([`${rong}: nhân viên + số có ví → báo "đã có tài khoản", không có mã`, /đã có tài khoản/i.test(chu1) && !/\b\d{6}\b/.test(chu1)]);
    await chup(pg, '1_nhan_vien_so_cu');
    await pg.close();

    // (2) nhân viên đủ trần (trần 1): mã thứ nhất được, mã thứ hai → báo + nút xin
    pg = await mo(rong === 390 ? 'nv_lan' : 'nv_mai');
    if (rong === 390) await goi(tk.nv_lan, 'POST', '/kh/cap-ma', { sdt: `09120000${String(++soMoi).padStart(2, '0')}` });
    else await goi(tk.nv_mai, 'POST', '/kh/cap-ma', { sdt: `09120000${String(++soMoi).padStart(2, '0')}` });
    form = await xinMa(pg, `09130000${String(++soMoi).padStart(2, '0')}`);
    const nut = form.getByRole('button', { name: 'Xin cấp thêm' });
    const coNut = (await nut.count()) === 1;
    hv.push([`${rong}: đủ trần → có nút "Xin cấp thêm"${coNut ? '' : ' — khung: ' + (await form.innerText()).replace(/\s+/g, ' ')}`, coNut]);
    await chup(pg, '2a_du_tran');
    if (coNut) await nut.click();
    const hopChon = pg.getByRole('dialog', { name: 'Gửi ai duyệt' });
    await hopChon.waitFor({ timeout: 8000 }).catch(() => {});
    const chon = hopChon.getByLabel('Người duyệt');
    const cacTen = (await chon.count()) ? await chon.locator('option').allInnerTexts() : [];
    hv.push([`${rong}: hộp "Gửi ai duyệt": chủ quán đứng đầu + Hùng, không Tuấn — ${JSON.stringify(cacTen)}`,
      cacTen.length === 2 && /chủ quán/.test(cacTen[0]) && /Hùng/.test(cacTen[1]) && !cacTen.some((t) => /Tuấn/.test(t))]);
    await chup(pg, '2b_chon_nguoi');
    if (await chon.count()) await chon.selectOption('ql_hung');
    const nutGui = hopChon.getByRole('button', { name: 'Gửi yêu cầu' });
    const chuSo = await nutGui.evaluate((b) => `form của nút: ${b.form?.className || '(không)'} · form lồng trong form: ${!!b.form?.parentElement?.closest('form')}`).catch((e) => e.message);
    const diHuong = [];
    const ghiDi = (f) => { if (f === pg.mainFrame()) diHuong.push(f.url()); };
    pg.on('framenavigated', ghiDi);
    await nutGui.click().catch((e) => diHuong.push('LỖI BẤM ' + e.message.split('\n')[0]));
    await pg.waitForTimeout(900);
    pg.off('framenavigated', ghiDi);
    const daGui = /Đã gửi yêu cầu/.test(await form.innerText().catch(() => '')) && (await hopChon.count()) === 0;
    hv.push([`${rong}: gửi Hùng → "Đã gửi yêu cầu", hộp đóng${daGui ? '' : ` — ${chuSo} · điều hướng: ${JSON.stringify(diHuong)}`}`, daGui]);
    await chup(pg, '2c_da_xin');
    await pg.close();

    // (3) quản lý + số đã có tài khoản → ô PIN duyệt (trần người cấp tạm nâng: Hùng cấp ở cả hai khổ — trần 1 dành cho ảnh "đủ trần")
    await goi(tkChu, 'PUT', '/settings', { settings: { ma_quay_nguoi_ngay: '30' } });
    pg = await mo('ql_hung');
    await xinMa(pg, SO_CU);
    const hop = pg.getByRole('dialog');
    hv.push([`${rong}: quản lý + số có ví → ô hỏi PIN duyệt`, (await hop.count()) === 1 && /PIN duyệt/.test(await hop.innerText())]);
    await chup(pg, '3_quan_ly_hoi_pin');
    // gõ PIN duyệt rồi Xác nhận → ra mã 6 số NGAY trên màn (hộp có <form> riêng — không được làm trình duyệt gửi form ngoài)
    const diPin = [];
    const ghiPin = (f) => { if (f === pg.mainFrame()) diPin.push(f.url()); };
    pg.on('framenavigated', ghiPin);
    await hop.getByLabel('PIN duyệt (6 số)').fill('135790').catch(() => {});
    await hop.getByRole('button', { name: 'Xác nhận' }).click().catch((e) => diPin.push('LỖI BẤM ' + e.message.split('\n')[0]));
    await pg.waitForTimeout(1200);
    pg.off('framenavigated', ghiPin);
    const maRa = await pg.getByText(/^\d{6}$/).count();
    hv.push([`${rong}: quản lý gõ PIN duyệt + Xác nhận → hiện mã 6 số, không tải lại trang${maRa === 1 && !diPin.length ? '' : ` — mã ${maRa} · điều hướng ${JSON.stringify(diPin)}`}`,
      maRa === 1 && diPin.length === 0]);
    await chup(pg, '3b_quan_ly_co_ma');
    await pg.close();
    await goi(tkChu, 'PUT', '/settings', { settings: { ma_quay_nguoi_ngay: '1' } });

    // (4) chủ quán Cài đặt › App khách hàng
    pg = await mo('chu');
    await pg.goto(`${MC}/settings?the=appKh`);
    const the = pg.getByText('Giới hạn cấp mã đăng nhập App ở quầy (mỗi ngày)').first();
    await the.waitFor({ timeout: 8000 }).catch(() => {});
    hv.push([`${rong}: Cài đặt › App khách hàng có ô giới hạn mã quầy`, (await the.count()) === 1]);
    if (await the.count()) await the.scrollIntoViewIfNeeded();
    await chup(pg, '4_cai_dat_gioi_han');

    // (6) chủ quán Tài khoản nhân viên › Sửa Hùng → ★ Quyền thêm
    await pg.goto(`${MC}/settings?the=users`);
    const dongHung = pg.locator('tr', { hasText: 'Hùng' }).first();
    await dongHung.waitFor({ timeout: 8000 }).catch(() => {});
    await dongHung.getByTitle('Sửa').click().catch(() => {});
    const oQuyen = pg.getByRole('checkbox', { name: /Cấp mã App cho số đã có tài khoản/ });
    await oQuyen.waitFor({ timeout: 8000 }).catch(() => {});
    hv.push([`${rong}: Sửa Hùng → ★ Quyền thêm có "Cấp mã App…" đang bật`, (await oQuyen.count()) === 1 && await oQuyen.isChecked()]);
    if (await oQuyen.count()) await oQuyen.scrollIntoViewIfNeeded();
    await chup(pg, '6_quyen_them');
    await pg.close();

    // (5) Hùng (người được chọn) Việc › Cần duyệt; Tuấn (không quyền, không được chọn) không thấy
    pg = await mo('ql_hung');
    await pg.goto(`${MC}/viec`);
    const yc = pg.getByText(/Cấp thêm 1 mã đăng nhập App/).first();
    await yc.waitFor({ timeout: 8000 }).catch(() => {});
    const theYc = pg.locator('.viec-the', { hasText: /Cấp thêm 1 mã đăng nhập App/ }).first();
    hv.push([`${rong}: Hùng Cần duyệt có thẻ "Cấp thêm 1 mã đăng nhập App" + nút Duyệt`, (await yc.count()) >= 1
      && (await theYc.getByRole('button', { name: /^Duyệt/ }).count()) >= 1]);
    if (await yc.count()) await yc.scrollIntoViewIfNeeded();
    await chup(pg, '5_can_duyet');
    await pg.close();
    pg = await mo('ql_tuan');
    await pg.goto(`${MC}/viec`);
    await pg.waitForTimeout(2500);
    hv.push([`${rong}: Tuấn (chưa trao) Cần duyệt KHÔNG có thẻ cấp thêm mã`, (await pg.getByText(/Cấp thêm 1 mã đăng nhập App/).count()) === 0]);
    await pg.close();
  }
  await tr.close();
  log(hv.map(([chu, dung]) => `${dung ? '✓' : '✗'} ${chu}`).join('\n'));
  log(kq.join('\n'));
  log(`ảnh: ${RA}`);
  fs.rmSync(THU, { recursive: true, force: true });
  process.exit(kq.some((x) => !/tràn ngang 0 px$/.test(x)) || hv.some(([, dung]) => !dung) ? 1 : 0);
}
main().catch((e) => { console.error('LỖI', e.message); fs.rmSync(THU, { recursive: true, force: true }); process.exit(2); });
