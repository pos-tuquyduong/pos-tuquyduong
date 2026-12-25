#!/usr/bin/env node
/**
 * FACEID-1 — thử ĐẦU-CUỐI thật: máy chủ POS thật (server/index.js, kho TẠM) + App KH dựng thật (vite build) + Chromium có MÁY XÁC THỰC ẢO (DevTools WebAuthn, chữ ký thật).
 * App mở ở đúng địa chỉ https://tuquyduong.com nhưng mọi yêu cầu bị chặn lại trong trình duyệt: tên miền App → thư mục dựng, https://pos.thu → máy chủ cục bộ. KHÔNG ra mạng.
 * Chạy:  APP_KH=<thư mục kho APP-KH> [ANH=<thư mục lưu ảnh>] node viec/FACEID-1/thu_dau_cuoi.js
 */
const fs = require('fs'), os = require('os'), path = require('path'), net = require('net'), crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const GOC = path.join(__dirname, '..', '..'), APP = path.resolve(process.env.APP_KH || path.join(GOC, '..', 'app-kh'));
const { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const { createClient } = require(path.join(GOC, 'node_modules', '@libsql/client'));
const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken')), bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
const TM = fs.mkdtempSync(path.join(os.tmpdir(), 'faceid_dc_')), ANH = process.env.ANH || path.join(TM, 'anh');
fs.mkdirSync(ANH, { recursive: true });
const APP_URL = 'https://tuquyduong.com', POS_URL = 'https://pos.thu', MK = 'matkhau-thu-1', PIN = '2468';
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log('  ✓ ' + ten); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); } };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // ── POS thật ──
  const cong = await new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
  const kho = path.join(TM, 'kho.db'), KHOA = crypto.randomBytes(12).toString('hex');
  const con = spawn(process.execPath, [path.join(GOC, 'server', 'index.js')], { cwd: TM, stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(cong), JWT_SECRET: KHOA, KH_JWT_SECRET: 'kh_' + KHOA, TURSO_DATABASE_URL: 'file:' + kho, NODE_ENV: 'production', GUI_MA_KHACH: 'gia' } });
  let nk = ''; con.stdout.on('data', (d) => { nk += d; }); con.stderr.on('data', (d) => { nk += d; });
  process.on('exit', () => { try { con.kill(); } catch { /* đã thoát */ } });
  const MC = `http://127.0.0.1:${cong}`;
  for (let i = 0; ; i++) { try { if ((await fetch(MC + '/api/pos/health')).ok) break; } catch { /* chưa nghe */ } if (i > 300) throw new Error('POS không lên: ' + nk.slice(-500)); await cho(200); }
  const db = createClient({ url: 'file:' + kho }); await db.execute('PRAGMA busy_timeout = 5000');
  const q = async (sql, args = []) => (await db.execute({ sql, args })).rows;
  const chuId = Number((await q("SELECT id FROM pos_users WHERE role = 'owner' LIMIT 1"))[0].id);
  const chu = jwt.sign({ userId: chuId, pv: Number((await q('SELECT phien_so FROM pos_users WHERE id = ?', [chuId]))[0].phien_so || 0) }, KHOA, { expiresIn: '1h' });
  await q("INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', '2026-01-01T00:00:00') ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam", [bcrypt.hashSync(PIN, 4)]);
  const goi = async (pt, d, than, tk) => (await fetch(MC + d, { method: pt, headers: { 'Content-Type': 'application/json', ...(tk ? { Authorization: 'Bearer ' + tk } : {}) }, body: than && JSON.stringify(than) })).json();
  const khach = async (sdt, ten) => { const { ma } = await goi('POST', '/api/pos/kh/cap-ma', { sdt }, chu); const r = await goi('POST', '/api/kh/dang-nhap/xac-minh', { sdt, ma: String(ma), ten, xung_ho: 'chi' });
    await goi('POST', '/api/kh/toi/dong-y', { phien_ban: 99 }, r.token);   // đã đồng ý chính sách → màn hỏi đồng ý không che
    await goi('PUT', '/api/kh/mat-khau', { mat_khau_moi: MK }, r.token); return Number((await q('SELECT id FROM pos_customers WHERE phone = ?', [sdt]))[0].id); };
  const A = '0971000001', B = '0971000002', idA = await khach(A, 'Linh Thử'); await khach(B, 'Mai Thử');
  let soBan = 0;
  const congTac = async (gt) => { await q('UPDATE nd_ban SET dang_chay = 0'); await q("INSERT INTO nd_ban (so_ban, gia_tri, luc, dang_chay) VALUES (?, ?, '2026-12-25T18:00:00', 1)", [++soBan, JSON.stringify(gt)]); };
  const BAT = { 'hien.faceid': true, 'hien.faceid.moi': true };

  // ── App dựng thật ──
  const dung = path.join(TM, 'dist');
  execFileSync('npx', ['vite', 'build', '--outDir', dung, '--emptyOutDir'], { cwd: APP, env: { ...process.env, VITE_POS_API: POS_URL, VITE_ND_API: '' }, stdio: 'ignore' });
  const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  /** Một điện thoại: kho riêng + máy xác thực ảo riêng. xacThuc: 'internal' (có Face ID / vân tay) | null (máy không có). */
  async function may({ xacThuc = 'internal', rong = 390, cao = 844, ua, goc = APP_URL } = {}) {
    const ctx = await b.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', serviceWorkers: 'block', ...(ua ? { userAgent: ua } : {}) });
    await ctx.addInitScript(() => { try { localStorage.setItem('kh_ngay_man_dau', new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })); } catch { /* */ } });
    const nhat = [];
    await ctx.route('**/*', async (r) => {
      const y = r.request(), u = new URL(y.url());
      if (u.origin === POS_URL) {
        const kq = await fetch(MC + u.pathname + u.search, { method: y.method(), headers: Object.fromEntries(Object.entries(y.headers()).filter(([t]) => /^(content-type|authorization|user-agent|origin)$/.test(t))), body: y.postData() || undefined });
        nhat.push([y.method(), u.pathname, kq.status, y.postData()]);
        return r.fulfill({ status: kq.status, headers: Object.fromEntries([...kq.headers].filter(([t]) => !/^(content-encoding|content-length|transfer-encoding)$/.test(t))), body: Buffer.from(await kq.arrayBuffer()) }).catch(() => {});
      }
      if (u.origin !== goc) return r.abort();
      const f = path.join(dung, decodeURIComponent(u.pathname)), co = f.startsWith(dung) && fs.existsSync(f) && fs.statSync(f).isFile();
      const t = co ? f : path.join(dung, 'index.html');
      return r.fulfill({ body: fs.readFileSync(t), contentType: LOAI[path.extname(t)] || 'application/octet-stream' }).catch(() => {});
    });
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    let cdp = null, xt = null;
    if (xacThuc) {
      cdp = await ctx.newCDPSession(t); await cdp.send('WebAuthn.enable');
      xt = (await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } })).authenticatorId;
    }
    const M = { ctx, t, loi, nhat, cdp, xt, goc,
      mo: async (d) => { await t.goto(goc + d); await t.waitForTimeout(900); },
      khoa: async () => (await cdp.send('WebAuthn.getCredentials', { authenticatorId: xt })).credentials,
      xacNhan: (ok) => cdp.send('WebAuthn.setUserVerified', { authenticatorId: xt, isUserVerified: ok }),
      chup: (ten) => t.screenshot({ path: path.join(ANH, ten + '.png') }),
      token: () => t.evaluate(() => localStorage.getItem('kh_token')),
      nho: (kh) => t.evaluate((x) => localStorage.getItem(x), kh),
      vaoMk: async (sdt) => { await M.mo('/dangnhap'); if (await t.locator('#sdt').count()) await t.fill('#sdt', sdt); await t.fill('#mat-khau', MK); await t.click('#login form button[type=submit]'); await t.waitForFunction(() => !!localStorage.getItem('kh_token')); await t.waitForTimeout(1200); },
      thoat: async () => { await t.evaluate(() => localStorage.removeItem('kh_token')); } };
    return M;
  }
  const NUT = '#login .fd-nut', GAT = '#matkhau .fd-dong', MOI = '.fd-moi';
  const dongQua = async (m) => { for (const x of [/^Để sau$/, /^Đóng$/]) await m.t.getByRole('button', { name: x }).first().click({ timeout: 700 }).catch(() => {}); };

  // gạt BẬT: POS đòi mật khẩu (khách vào bằng mật khẩu, không phải bằng mã) → gõ vào ô hiện ra
  const gatBat = async (m, mk = MK) => { await m.t.click(GAT); await m.t.waitForSelector('#fd-mk'); await m.t.fill('#fd-mk', mk); await m.t.click('.fd-mk button[type=submit]'); };

  console.log('[1] Công tắc TẮT (như lúc vừa gộp): khách không thấy gì');
  await congTac({});
  { const m = await may(); await m.mo('/dangnhap');
    const mk0 = await m.t.locator('#login form button[type=submit]').getAttribute('class');
    await m.chup('0_dang_nhap_tat'); await m.vaoMk(A);
    k('1a không mời, không gọi cửa passkey nào', !(await m.t.locator(MOI).count()) && !m.nhat.some((x) => /passkey/.test(x[1])));
    await m.mo('/taikhoan/matkhau');
    k('1b không có mục "Đăng nhập nhanh"; nút Đăng nhập giữ kiểu cũ', !(await m.t.locator(GAT).count()) && mk0 === 'checkout-btn giua', mk0);
    await m.chup('0_mat_khau_tat'); k('1c không lỗi trang', !m.loi.length, m.loi.join()); await m.ctx.close(); }

  await congTac(BAT);
  console.log('[2] iPhone 1: mời → Để sau → gạt bật → đăng nhập → tắt');
  const m1 = await may({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1' });
  await m1.mo('/dangnhap'); k('2a máy chưa bật: màn Đăng nhập KHÔNG có nút Face ID', !(await m1.t.locator(NUT).count()));
  await m1.vaoMk(A);
  k('2b đăng nhập bằng mật khẩu xong → bảng mời', await m1.t.locator(MOI).isVisible().catch(() => false)); await m1.t.waitForTimeout(400); await m1.chup('7_moi_bat');
  await m1.t.locator(MOI).getByText('Để sau').click(); await m1.thoat(); await m1.vaoMk(A);
  k('2c bấm "Để sau" → lần đăng nhập sau KHÔNG hỏi lại', !(await m1.t.locator(MOI).count()));
  await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT); await m1.chup('1_tai_khoan_tat');
  k('2d công tắc đang tắt, đứng TRÊN nhóm Mật khẩu', (await m1.t.locator(GAT).getAttribute('aria-checked')) === 'false' && await m1.t.evaluate(() => document.querySelector('#matkhau .sec-head h2').textContent === 'Đăng nhập nhanh'));
  await gatBat(m1, 'sai-be-bet'); await m1.t.locator('#matkhau [role=alert]').waitFor(); await m1.chup('2_hoi_mat_khau');
  k('2e0 gạt bật → hỏi mật khẩu; gõ sai → câu lỗi, không bật', /không đúng/.test(await m1.t.locator('#matkhau [role=alert]').innerText()) && !(await m1.khoa()).length && !(await q('SELECT 1 FROM pos_kh_passkey')).length);
  await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT); await m1.xacNhan(false); await gatBat(m1); await m1.t.waitForTimeout(900);
  k('2e khách không xác nhận được / đóng hộp của máy → công tắc vẫn tắt, không khoá ở POS', (await m1.t.locator(GAT).getAttribute('aria-checked')) === 'false' && !(await q('SELECT 1 FROM pos_kh_passkey')).length);
  await m1.xacNhan(true); await m1.t.click('.fd-mk button[type=submit]'); await m1.t.waitForSelector(GAT + '[aria-checked=true]'); await m1.chup('3_da_bat');
  const khoa1 = await m1.khoa(), hang1 = (await q('SELECT * FROM pos_kh_passkey'))[0];
  k('2f gạt bật → có khoá thật trong máy, POS giữ đúng mã khoá + tên máy iPhone; "✓ Đã bật"', khoa1.length === 1 && hang1?.ma_khoa === Buffer.from(khoa1[0].credentialId, 'base64').toString('base64url') && hang1.ten_may === 'iPhone' && await m1.t.getByText('✓ Đã bật').count() === 1);
  k('2g khoá gắn tên miền tuquyduong.com, mã người dùng không phải SĐT', khoa1[0].rpId === 'tuquyduong.com' && !Buffer.from(khoa1[0].userHandle, 'base64').toString().includes(A));
  await m1.t.waitForTimeout(2000); await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT); k('2h tải lại: vẫn sáng', (await m1.t.locator(GAT).getAttribute('aria-checked')) === 'true');
  await m1.thoat(); await m1.mo('/dangnhap'); await m1.t.waitForSelector(NUT); await m1.chup('4_dang_nhap');
  k('2i sau Đăng xuất: nút lớn ở trên, ô mật khẩu còn, nút Đăng nhập thành nút viền', await m1.t.locator('#mat-khau').isVisible() && /ghost-btn/.test(await m1.t.locator('#login form button[type=submit]').getAttribute('class')));
  await m1.xacNhan(false); await m1.t.click(NUT); await m1.t.waitForTimeout(900);
  k('2k đóng hộp của máy → đứng yên, không báo lỗi', !(await m1.token()) && !(await m1.t.locator('#login [role=alert]').count()));
  await m1.xacNhan(true); await m1.t.click(NUT); await m1.t.waitForFunction(() => !!localStorage.getItem('kh_token'));
  const toi = await goi('GET', '/api/kh/toi', undefined, await m1.token());
  k('2l bấm nút → vào đúng tài khoản, không gõ gì', toi.khach?.sdt === A); await m1.t.waitForTimeout(1200);
  k('2m vào bằng Face ID → không mời bật nữa', !(await m1.t.locator(MOI).count()));
  const guiCu = m1.nhat.filter((x) => x[1].endsWith('/dang-nhap/passkey/xong')).pop();
  const lai = await goi('POST', '/api/kh/dang-nhap/passkey/xong', JSON.parse(guiCu[3]));
  k('2n gửi lại nguyên câu trả lời Chromium vừa ký → bị từ chối (bộ đếm của máy hoặc thử thách đã dùng)', !lai.token && ['PASSKEY_HET_HAN', 'PASSKEY_SAI'].includes(lai.code), JSON.stringify(lai));

  console.log('[3] Android (máy thứ hai, cùng khách) + quầy gỡ');
  const m2 = await may({ rong: 412, cao: 915, ua: 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36' });
  await m2.vaoMk(A); await dongQua(m2); await m2.thoat(); await m2.t.evaluate(() => localStorage.removeItem('kh_passkey_moi')); await m2.vaoMk(A);
  await m2.t.locator(MOI).getByText('Bật Face ID / vân tay').click(); await m2.t.waitForFunction(() => !!localStorage.getItem('kh_passkey_may'));
  k('3a bật ngay từ bảng mời → POS có 2 máy: iPhone, Android', (await q('SELECT ten_may FROM pos_kh_passkey ORDER BY id')).map((x) => x.ten_may).join() === 'iPhone,Android');
  await m2.thoat(); await m2.mo('/dangnhap'); await m2.t.waitForSelector(NUT); await m2.chup('6_android_dang_nhap');

  // quầy: màn Khách hàng thật
  for (const [rong, cao] of [[1280, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: rong, height: cao }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    await t.goto(MC); await t.evaluate(([tk]) => { for (const x of ['token', 'pos_token', 'auth_token']) localStorage.setItem(x, tk); }, [chu]);
    await t.goto(MC + '/customers'); await t.waitForTimeout(1500);
    await t.getByText('Linh Thử').first().click(); await t.getByText('đang bật 2 máy').waitFor();
    await t.getByText('đang bật 2 máy').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(ANH, `pos_khoi_${rong}.png`) });
    if (rong === 1280) {
      await t.getByRole('button', { name: 'Gỡ', exact: true }).nth(1).click(); await t.screenshot({ path: path.join(ANH, 'pos_hoi_pin_1280.png') });
      await t.getByLabel('PIN chủ quán', { exact: true }).fill('0000'); await t.getByRole('button', { name: 'Xác nhận' }).click(); await t.waitForTimeout(700);
      k('3b quầy gõ sai PIN → chưa gỡ, ô vẫn mở', (await q('SELECT 1 FROM pos_kh_passkey')).length === 2 && await t.getByLabel('PIN chủ quán', { exact: true }).isVisible());
    }
    if (rong === 390) {
      await t.getByRole('button', { name: 'Gỡ', exact: true }).nth(1).click(); await t.getByLabel('PIN chủ quán', { exact: true }).fill(PIN); await t.getByRole('button', { name: 'Xác nhận' }).click();
      await t.getByText('đang bật 1 máy').waitFor();
      k('3c đúng PIN → còn 1 máy, sổ ghi passkey_go · Android', (await q("SELECT ly_do FROM pos_nhat_ky_pin WHERE viec = 'passkey_go'"))[0]?.ly_do === 'Android');
      await t.goto(MC + '/customers'); await t.waitForTimeout(1200); await t.getByText('Mai Thử').first().click(); await t.waitForTimeout(1000);
      k('3d khách chưa bật máy nào → khối ẩn', !(await t.getByText('Đăng nhập bằng Face ID').count())); await t.screenshot({ path: path.join(ANH, 'pos_khong_may_390.png') });
    }
    await ctx.close();
  }
  await m2.t.click(NUT); await m2.t.locator('#login [role=alert]').waitFor();
  k('3e Android bị gỡ bấm nút → câu của quán, nút biến mất, ô mật khẩu còn', /đã tắt/.test(await m2.t.locator('#login [role=alert]').innerText()) && !(await m2.t.locator(NUT).count()) && await m2.t.locator('#mat-khau').isVisible() && !(await m2.token())); await m2.chup('loi_da_go');
  await m2.vaoMk(A); k('3f vẫn vào được bằng mật khẩu; không mời lại', !!(await m2.token()) && !(await m2.t.locator(MOI).count())); await m2.ctx.close();

  console.log('[4] Cài lại App, khách khác, tắt, khoá tài khoản, xoá tài khoản');
  await m1.t.evaluate(() => { localStorage.clear(); localStorage.setItem('kh_ngay_man_dau', new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })); localStorage.setItem('kh_passkey_moi', '1'); });
  await m1.vaoMk(A); await dongQua(m1); await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT + '[aria-checked=false]'); await gatBat(m1); await m1.t.waitForSelector(GAT + '[aria-checked=true]');
  k('4a cài lại App (mất dấu, khoá còn trong máy) → gạt bật dùng lại khoá cũ, POS vẫn 1 máy', (await q('SELECT 1 FROM pos_kh_passkey')).length === 1 && (await m1.khoa()).length === 1 && !!(await m1.token()));
  await m1.thoat(); await m1.t.evaluate(() => localStorage.removeItem('kh_sdt_may')); await m1.vaoMk(B); await dongQua(m1); await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT);
  k('4b khách B đăng nhập trên máy của A → công tắc của B tắt', (await m1.t.locator(GAT).getAttribute('aria-checked')) === 'false');
  await m1.thoat(); await m1.mo('/dangnhap'); await m1.t.click(NUT); await m1.t.waitForFunction(() => !!localStorage.getItem('kh_token'));
  k('4c nút Face ID vẫn vào tài khoản A (khoá trong máy là của A)', (await goi('GET', '/api/kh/toi', undefined, await m1.token())).khach?.sdt === A);
  await goi('POST', `/api/pos/khoa-khach/${idA}/khoa`, { pin: PIN, ly_do: 'thử' }, chu); await m1.thoat(); await m1.mo('/dangnhap'); await m1.t.click(NUT); await m1.t.locator('#login [role=alert]').waitFor();
  k('4d tài khoản bị khoá → câu khoá của quán, không vào', !(await m1.token()) && /khoá/.test(await m1.t.locator('#login [role=alert]').innerText()), await m1.t.locator('#login [role=alert]').innerText());
  await goi('POST', `/api/pos/khoa-khach/${idA}/mo`, { pin: PIN }, chu);
  await m1.mo('/dangnhap'); await m1.t.click(NUT); await m1.t.waitForFunction(() => !!localStorage.getItem('kh_token'));
  await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT + '[aria-checked=true]'); await m1.t.click(GAT); await m1.t.waitForSelector(GAT + '[aria-checked=false]');
  k('4e gạt tắt → POS sạch, dấu máy xoá', !(await q('SELECT 1 FROM pos_kh_passkey')).length && !(await m1.nho('kh_passkey_may')));
  await m1.thoat(); await m1.mo('/dangnhap'); k('4f đã tắt → màn Đăng nhập không còn nút', !(await m1.t.locator(NUT).count()));
  await m1.vaoMk(A); await m1.mo('/taikhoan/matkhau'); await m1.t.waitForSelector(GAT); await gatBat(m1); await m1.t.waitForSelector(GAT + '[aria-checked=true]');
  await goi('POST', `/api/pos/khoa-khach/${idA}/xoa`, { pin: PIN, ly_do: 'thử', xac_nhan: 'XOA' }, chu); await m1.t.evaluate(() => localStorage.removeItem('kh_token')); await m1.mo('/dangnhap'); await m1.t.click(NUT); await m1.t.locator('#login [role=alert]').waitFor();
  k('4g xoá tài khoản → khoá sạch ở POS, Face ID cũ không vào được, nút biến mất', !(await q('SELECT 1 FROM pos_kh_passkey')).length && !(await m1.token()) && !(await m1.t.locator(NUT).count()));
  k('4h không lỗi trang nào trong cả lượt', !m1.loi.length && !m2.loi.length, [...m1.loi, ...m2.loi].join(' | '));
  await m1.ctx.close();

  console.log('[4b] Bảng mời nhường bảng khác');
  { const q0 = await may();
    await q("INSERT OR REPLACE INTO pos_wallets (phone, balance, qua, qua_het_han) VALUES (?, 20000, 20000, '2099-01-01T00:00:00')", [B]);
    await q0.vaoMk(B); await q0.t.waitForTimeout(800); await q0.chup('8_qua_chao');
    k('4i đang báo Quà chào mừng → chỉ MỘT bảng (quà), chưa mất lượt mời', await q0.t.locator('.bqc').isVisible() && !(await q0.t.locator(MOI).count()) && !(await q0.nho('kh_passkey_moi')));
    await dongQua(q0); await q0.t.waitForTimeout(500); k('4k đóng bảng quà → không có bảng mời bật lên giữa chừng', !(await q0.t.locator(MOI).count()));
    await q0.thoat(); await q0.vaoMk(B); k('4l lần đăng nhập sau → mới mời', await q0.t.locator(MOI).isVisible()); await q0.ctx.close();
    const v = await may(); await q("INSERT OR REPLACE INTO pos_wallets (phone, balance) VALUES (?, 50000)", [B]);
    await v.mo('/uudai/vi'); if (await v.t.locator('#sdt').count()) await v.t.fill('#sdt', B); await v.t.fill('#mat-khau', MK); await v.t.click('#login form button[type=submit]'); await v.t.waitForFunction(() => !!localStorage.getItem('kh_token')); await v.t.waitForTimeout(1800); await v.chup('9_vi_dat_pin');
    k('4m đăng nhập để vào Ví, đang bắt đặt mã PIN → không có bảng mời đè lên', /\/uudai\/vi/.test(v.t.url()) && await v.t.getByText(/mã PIN/i).first().isVisible() && !(await v.t.locator(MOI).count()) && !(await v.nho('kh_passkey_moi')), v.t.url());
    k('4n không lỗi trang', !q0.loi.length && !v.loi.length); await v.ctx.close(); }

  console.log('[5] Máy không dùng được → ẩn hết, y như hôm nay');
  for (const [ten, o] of [['máy không có Face ID / vân tay', { xacThuc: null }], ['địa chỉ xem thử (khác tên miền)', { goc: 'https://app-kh.pages.dev' }]]) {
    const m = await may(o); await m.mo('/dangnhap'); await m.t.evaluate(() => localStorage.setItem('kh_passkey_may', '{"id":1,"ma":"x"}')); await m.mo('/dangnhap');
    const nut = await m.t.locator(NUT).count(); await m.chup(`5_${o.goc ? 'xem_thu' : 'khong_co'}_dang_nhap`); await m.vaoMk(B); await dongQua(m); await m.mo('/taikhoan/matkhau');
    k(`5 ${ten}: không nút, không công tắc, không mời`, !nut && !(await m.t.locator(GAT).count()) && !(await m.t.locator(MOI).count()));
    await m.chup(`5_${o.goc ? 'xem_thu' : 'khong_co'}_mat_khau`); await m.ctx.close();
  }
  console.log('[6] Cỡ màn 375 / 430');
  for (const rong of [375, 430]) { const m = await may({ rong }); await m.mo('/dangnhap'); await m.t.evaluate(() => localStorage.setItem('kh_passkey_may', '{"id":1,"ma":"x"}')); await m.mo('/dangnhap'); await m.t.waitForSelector(NUT); await m.chup(`4_dang_nhap_${rong}`);
    const tran = await m.t.evaluate(() => document.documentElement.scrollWidth > innerWidth); const h = await m.t.locator(NUT).boundingBox(); k(`6 ${rong}: không tràn ngang, nút cao ≥ 44`, !tran && h.height >= 44, JSON.stringify(h)); await m.ctx.close(); }

  console.log(`\nĐẦU-CUỐI: ${dat} đạt · ${hong} hỏng · ảnh ở ${ANH}`);
  await b.close(); con.kill(); process.exit(hong ? 1 : 0);
})().catch((e) => { console.error('✖ sập:', e.stack); console.log(`ĐẦU-CUỐI: ${dat} đạt · ${hong + 1} hỏng · ảnh ở ${ANH}`); process.exit(2); });
