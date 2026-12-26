#!/usr/bin/env node
/**
 * KHOA-KH-1 — chụp màn THẬT (máy chủ thật server/index.js + client/dist đã build, kho tạm, dữ liệu giả) ở 390 px và 1024 px cho chủ quán chốt:
 *   1. Khách hàng › khách đang khoá › Thêm… (nhãn khoá ở danh sách + thẻ khách, khối "Tài khoản (chỉ chủ quán)", nhật ký khoá)
 *   2. Khách hàng › khách thường › Thêm… › Khoá / đình chỉ (ô ngày, lý do, PIN)
 *   3. Khách hàng › khách thường › Thêm… › Xoá tài khoản (bảng số sẽ mất, gõ XOA, PIN)
 *   4. Bán hàng › gõ tên khách khoá (gợi ý có 🔒 đang khoá) › bấm chọn (không gắn, báo "bán như khách lẻ")
 * Chạy ở GỐC kho:  node viec/KHOA-KH-1/chup.js     (cần: cd client && npm run build trước). Ảnh lưu viec/KHOA-KH-1/anh/.
 * Khuôn khởi động máy chủ: cong_cu/gia_lap/chay.js (ketNoiKho → file tạm, .env không nạp, khoá ngẫu nhiên, cổng 0).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const MAY_CHU = path.join(GOC, 'server');
const ANH = path.join(__dirname, 'anh');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_khoakh1_'));
const tim = (ten) => require.resolve(ten, { paths: [MAY_CHU] });
const datCache = (p, exports) => { require.cache[p] = { id: p, filename: p, loaded: true, exports }; };

(async () => {
  const FILE_KHO = path.join(THU_MUC, 'kho.db');
  datCache(path.join(MAY_CHU, 'ketNoiKho.js'), { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), FILE_THU: FILE_KHO });
  datCache(tim('dotenv'), { config: () => ({ parsed: {} }) });
  const bien = process.env;
  bien.JWT_SECRET = 'chup_' + crypto.randomBytes(16).toString('hex');
  bien.POS_SERVICE_API_KEY = 'khoa_dich_vu_chup';
  bien.PORT = '0';
  bien.TZ = 'UTC';
  const listenGoc = http.Server.prototype.listen;
  let may = null;
  http.Server.prototype.listen = function (...a) { may = may || this; return listenGoc.apply(this, a); };
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(MAY_CHU, 'index.js'));
  for (let i = 0; !may?.listening; i++) {
    if (i > 150) throw new Error('máy chủ không lên sau 15 s');
    await new Promise((ok) => setTimeout(ok, 100));
  }
  http.Server.prototype.listen = listenGoc;
  const goc = `http://127.0.0.1:${may.address().port}`;
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const bcrypt = require(tim('bcryptjs'));
  const jwt = require(tim('jsonwebtoken'));

  // ── dữ liệu giả ──
  const uid = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('chu', ?, 'Chủ quán', 'owner', 1)",
    [bcrypt.hashSync('chu_mk', 4)])).lastInsertRowid);
  await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync('2468', 10), getNow()]);
  const tk = jwt.sign({ userId: uid, pv: 0 }, bien.JWT_SECRET, { expiresIn: '1h' });
  const khach = async (sdt, ten, vi = 0, diem = 0, me = null) => {
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, parent_phone, created_at) VALUES (?, ?, ?, ?)', [sdt, ten, me, getNow()])).lastInsertRowid);
    if (vi) await db.run('INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?)', [sdt, vi, vi, getNow(), getNow()]);
    if (diem) await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_at) VALUES (?, 'earn', ?, 'mua hàng', ?)", [sdt, diem, getNow()]);
    return id;
  };
  const lan = await khach('0901111222', 'Nguyễn Thị Lan', 85000, 120);
  const minh = await khach('0903333444', 'Trần Văn Minh', 150000, 340);
  await khach('0905555666', 'Lê Thu Hà', 20000);
  const goi = (url, than) => fetch(`${goc}/api/pos${url}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
    body: JSON.stringify(than) }).then(async (r) => { if (!r.ok) throw new Error(`${url} → ${r.status} ${await r.text()}`); return r.json(); });
  await goi(`/khoa-khach/${lan}/khoa`, { pin: '2468', ly_do: 'Nhờ người khác quét mã tích điểm' });
  const mai = (await db.queryOne("SELECT date(?, '+6 day') AS d", [getToday()])).d;
  await goi(`/khoa-khach/${lan}/mo`, { pin: '2468', ly_do: 'Khách đã giải thích' });
  await goi(`/khoa-khach/${lan}/khoa`, { pin: '2468', ly_do: 'Tái phạm — đình chỉ 1 tuần', den_ngay: mai });

  // ── chụp ──
  const { chromium } = require('playwright');
  fs.mkdirSync(ANH, { recursive: true });
  const trinh = await chromium.launch();
  const ds = [];
  for (const rong of [390, 1024]) {
    const ngu = await trinh.newContext({ viewport: { width: rong, height: rong === 390 ? 844 : 768 }, deviceScaleFactor: 2 });
    await ngu.addInitScript((t) => window.localStorage.setItem('pos_token', t), tk);
    const trang = await ngu.newPage();
    const chup = async (ten) => { const f = path.join(ANH, `${ten}_${rong}.png`); await trang.screenshot({ path: f, fullPage: true }); ds.push(path.relative(GOC, f)); };
    // Màn form: chụp ĐÚNG khối "Tài khoản (chỉ chủ quán)" (không đổi cỡ khung → không vẽ lại), ẩn thanh dưới cố định để không che ô; chụp xong kiểm
    // ô cần thấy VẪN hiện (soát vòng 3: ảnh 1024 màn xoá từng thiếu form mà bước chờ vẫn qua).
    const khoi = () => trang.getByText('Tài khoản (chỉ chủ quán)', { exact: true }).locator('xpath=..');   // khung cha của dòng tiêu đề (KhoaKhach.jsx)
    const chupKhoi = async (ten, phaiThay) => {
      await trang.addStyleTag({ content: '.bottom-nav { display: none !important; }' });
      const f = path.join(ANH, `${ten}_${rong}.png`);
      await khoi().screenshot({ path: f });
      if ((await khoi().boundingBox()).height < 150) throw new Error(`${ten}_${rong}: khối chụp quá thấp — chụp nhầm phần tử`);
      for (const nhan of phaiThay) if (!(await trang.getByLabel(nhan).isVisible())) throw new Error(`${ten}_${rong}: chụp xong không còn thấy ô "${nhan}"`);
      ds.push(path.relative(GOC, f));
    };
    const moThem = async (sdt) => {
      await trang.goto(`${goc}/customers?khach=${sdt}`);
      await trang.getByRole('button', { name: 'Thêm…' }).click();
      await trang.getByText('Tài khoản (chỉ chủ quán)').first().waitFor({ timeout: 15000 });
      await trang.waitForTimeout(800);
    };
    await moThem('0901111222');
    await trang.locator('summary', { hasText: 'Nhật ký khoá' }).click();
    await chup('1_khach_dang_khoa');
    await moThem('0903333444');
    await trang.getByRole('button', { name: '🔒 Khoá / đình chỉ' }).click();
    await trang.getByPlaceholder('Lý do khoá').fill('Gian lận điểm');
    await chupKhoi('2_form_khoa', ['PIN chủ quán']);
    await moThem('0903333444');   // mở lại từ đầu: form xoá không chồng lên form khoá
    await trang.getByRole('button', { name: '🗑 Xoá tài khoản' }).click();
    await trang.getByText('Xoá là KHÔNG lấy lại được').waitFor();
    await trang.getByPlaceholder('Lý do xoá (vd khách nhờ quán xoá)').fill('Khách nhờ quán xoá');
    await trang.getByLabel('Gõ XOA').fill('XOA');
    await chupKhoi('3_form_xoa', ['Gõ XOA', 'PIN chủ quán']);
    await trang.goto(`${goc}/`);
    const o = trang.getByPlaceholder('Tìm khách: SĐT hoặc tên');
    await o.waitFor({ timeout: 15000 });
    await o.fill('Lan');
    await trang.getByText('🔒 đang khoá').first().waitFor({ timeout: 10000 });
    await chup('4_ban_hang_goi_y');
    await trang.locator('.bh-goi-y button').first().click();
    await trang.getByText('bán như khách lẻ').first().waitFor();
    await chup('5_ban_hang_bam_chon');
    await ngu.close();
  }
  await trinh.close();
  console.log = logGoc;
  console.log('đã chụp:\n' + ds.join('\n'));
  may.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(0);
})().catch((e) => { console.error('sập:', e.message); try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* */ } process.exit(2); });
