#!/usr/bin/env node
/**
 * BH-GON-1 — mở MỌI màn chính trên 11 cỡ máy (điện thoại, máy tính bảng, máy tính), chụp và đo: trang trôi dọc ở màn một khung, tràn ngang, nút bị che, nút 🔔 đè nút khác.
 * Điểm mới so với viec/HIEN-THI-1/chup_man.js: giả lập iPhone / iPad mở từ BIỂU TƯỢNG kiểu "default" — ở đó `100vh` = cả màn hình, CAO HƠN phần web thật (873 trên 932) nên trang
 * trôi được đúng phần chênh. Chromium không có cảnh này: thay `100vh` trong CSS bằng số px của máy, bật hai điều kiện standalone / -webkit-touch-callout.
 * node viec/BH-GON-1/chup_man.js [--goc <kho>] [--ra <thư mục ảnh>] [--may a,b] [--man a,b]
 */
const fs = require('fs'), os = require('os'), path = require('path');
const ts = (t, m) => { const i = process.argv.indexOf(t); return i > 0 ? process.argv[i + 1] : m; };
const GOC = path.resolve(ts('--goc', path.join(__dirname, '..', '..'))), RA = path.resolve(ts('--ra', path.join(os.tmpdir(), 'bhgon'))), loc = (t) => (ts(t, '') ? ts(t, '').split(',') : null);
const MAY = [   // w × h = phần web thật; vh = số px của 100vh; tren / duoi = safe-area; bt = mở từ biểu tượng trên iOS
  ['ip_bieu_tuong', 430, 873, 932, 0, 34, 1], ['ip_kieu_cu', 390, 844, 844, 47, 34, 1], ['ip_se', 375, 667, 667, 0, 0, 0], ['android', 360, 740, 740, 0, 0, 0],
  ['ipad_dung_nho', 744, 1109, 1133, 0, 20, 1], ['ipad_dung', 820, 1156, 1180, 0, 20, 1], ['ipad_ngang', 1180, 796, 820, 0, 20, 1], ['ipad_ngang_nho', 1024, 744, 768, 0, 20, 1],
  ['may_tinh_nho', 1280, 720, 720, 0, 0, 0], ['may_tinh', 1440, 900, 900, 0, 0, 0], ['may_tinh_to', 1920, 1080, 1080, 0, 0, 0]].map(([ten, w, h, vh, tren, duoi, bt]) => ({ ten, w, h, vh, tren, duoi, bt }));
const vaoGio = async (tr) => {
  await tr.locator('button.bh-mon:enabled').first().click(); await tr.waitForTimeout(200);
  const n = tr.locator('.bh-khung').getByRole('button', { name: /^Thêm vào giỏ/ }); if (await n.count()) await n.click();
  await tr.waitForTimeout(400); const g = tr.locator('.bh-thanh-gio button'); if (await g.count()) await g.click(); await tr.waitForTimeout(500);
};
const batCt = async (tr) => { await tr.locator('.bh-tab-ct').first().click(); await tr.waitForTimeout(250); const d = tr.getByRole('button', { name: 'Đã xem' }); if (await d.count()) await d.click(); await tr.waitForTimeout(400); };
const hoiCt = async (tr) => { await tr.locator('.bh-tab-ct').first().click(); await tr.waitForTimeout(300); };
const soChuong = async (tr) => { await tr.locator('.chuong button, button.chuong').filter({ visible: true }).first().click(); await tr.waitForTimeout(400); };
const thuTien = async (tr) => {
  await vaoGio(tr); await tr.locator('.bh-cot-gio').getByRole('button', { name: /^Đúng tiền/ }).click();
  await tr.waitForFunction(() => [...document.querySelectorAll('.bh-cot-gio button')].some((b) => /Đã nhận tiền/.test(b.innerText) && !b.disabled), null, { timeout: 9000 });
  await tr.getByRole('button', { name: /Đã nhận tiền/ }).click(); await tr.locator('.bh-xong').waitFor(); await tr.waitForTimeout(400);
};
const MAN = [['ban_hang', '/'], ['gio', '/', vaoGio], ['ct_hoi', '/', hoiCt], ['ct_bat', '/', batCt], ['xong', '/', thuTien], ['so_chuong', '/', soChuong], ['bao_cao', '/hom-nay'], ['doi_soat', '/reports?tab=doisoat'], ['thue', '/reports?tab=thue'], ['kenh', '/reports?tab=kenh'], ['don', '/orders'], ['khach', '/customers'], ['viec', '/viec'], ['kho', '/kho'],
  ['kho_thiet_lap', '/kho?muc=caidat'], ['cai_dat', '/quan-ly'], ['thong_tin_quan', '/settings?the=gioHoatDong'], ['tram_in', '/tram-in'], ['giao_hang', '/giao-hang'], ['ma_giam', '/discount-codes'], ['in_bill', '/invoice-settings'], ['thong_bao', '/thong-bao']];
const viet = (s) => process.stdout.write(s + '\n');
(async () => {
  fs.mkdirSync(RA, { recursive: true });
  const { main: dungMay } = require(path.join(GOC, 'cong_cu', 'gia_lap', 'chay.js'));
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'bhgon_kho_')); process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
  const may = await dungMay({ thuMuc }), goc = may.goc.replace(/\/api\/pos$/, ''), db = may.db;
  const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] })), MK = 'chup_man_1357';
  await db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MK, 4)]);
  const chu = (await db.queryOne("SELECT username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).username;
  await may.ctx.goi('chu', 'PUT', '/settings', { settings: { ban_khong_kiem_kho: '1' } });
  await db.run("INSERT OR IGNORE INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Hộ kinh doanh Nắng 9', 1, '2026-01-01T08:00:00')");
  await db.run("UPDATE pos_chuong_trinh SET dang_bat = 1 WHERE ma IN ('hoc_sinh_gioi', 'sinh_nhat')");
  const { chromium } = require(require.resolve('playwright', { paths: [GOC, __dirname] }));
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  let loiTong = 0;
  for (const m of MAY.filter((x) => !loc('--may') || loc('--may').includes(x.ten))) {
    const nc = await trinh.newContext({ viewport: { width: m.w, height: m.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: m.w < 1200 });
    await nc.route('**/*', async (q) => {
      const u = q.request().url();
      if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(u)) return q.abort();
      if (/\/api\/pos\/in\/tom-tat/.test(u)) return q.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, bat: true, tram_song: false, so_cho: 3, so_loi: 0 }) });
      if (/\/assets\/[^/]+\.css$/.test(u)) {
        const r = await q.fetch(); let c = await r.text();
        c = c.replace(/env\(\s*safe-area-inset-top\s*\)/g, m.tren + 'px').replace(/env\(\s*safe-area-inset-bottom\s*\)/g, m.duoi + 'px').replace(/env\(\s*safe-area-inset-(left|right)\s*\)/g, '0px').replace(/\b100vh\b/g, m.vh + 'px');
        if (m.bt) c = c.replace(/\(display-mode:\s*standalone\)/g, '(min-width:1px)').replace(/\(-webkit-touch-callout:\s*none\)/g, '(display:block)');
        return q.fulfill({ response: r, body: c });
      }
      return q.continue();
    });
    const tr = await nc.newPage(); tr.setDefaultTimeout(9000); tr.on('dialog', (d) => d.accept());
    await tr.goto(goc + '/login'); await tr.getByPlaceholder('Nhập tên đăng nhập').fill(chu); await tr.getByPlaceholder('Nhập mật khẩu').fill(MK);
    await tr.locator('button.login-btn').click(); await tr.waitForURL((u) => !u.pathname.startsWith('/login'));
    const dong = [];
    for (const [ten, url, lam] of MAN.filter((x) => !loc('--man') || loc('--man').includes(x[0]))) {
      const loi = [];
      try {
        await tr.goto(goc + url); if (url === '/') await tr.locator('button.bh-mon').first().waitFor();
        await tr.getByText('Trạm in đang tắt').first().waitFor(); await tr.locator('.dai-ho').waitFor(); await tr.waitForTimeout(700);
        if (lam) await lam(tr);
        const kq = await tr.evaluate(() => {
          const S = document.scrollingElement, W = innerWidth, H = innerHeight, mc = document.querySelector('.main-content'), nav = document.querySelector('.bottom-nav'), tron = document.querySelector('.bottom-nav-giua .tron');
          const vach = getComputedStyle(nav).display !== 'none' ? Math.min(nav.getBoundingClientRect().top, tron.getBoundingClientRect().top) : H, chu = (e) => (e.innerText || e.placeholder || e.getAttribute('aria-label') || e.className || '').toString().replace(/\s+/g, ' ').slice(0, 28);
          const mot = !!document.querySelector('.bh'), ra = {};
          S.scrollTop = 0; mc.scrollTop = 0;
          if (mot) { S.scrollTop = 1e6; ra.troi = Math.round(S.scrollTop); S.scrollTop = 0; ra.khung = Math.max(0, mc.scrollHeight - mc.clientHeight); }
          ra.ngang = S.scrollWidth - W;
          const noi = (e) => e.closest('.chuong-noi, .chuong-dai, .bottom-nav, .sidebar'), bam = [...mc.querySelectorAll('button, a, input, select')].filter((e) => !noi(e) && !e.disabled && e.getClientRects().length);
          ra.bi = bam.filter((e) => { const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (y < 0 || y > vach || x < 0 || x > W) return false;
            return [[x, y], [b.right - 6, y], [b.left + 6, y]].some(([px, py]) => { const t = document.elementFromPoint(px, py); return t && t.closest('.chuong'); }) && !e.closest('.khu-dai .chuong'); }).map(chu);
          if (mot) {
            const day = mc.querySelector('.bh').getBoundingClientRect(); ra.bhDay = Math.round(day.bottom); ra.vach = Math.round(vach);
            const luoi = document.querySelector('.bh-luoi'); if (luoi) { const b = luoi.getBoundingClientRect(); ra.luoi = Math.round(Math.min(b.bottom, vach) - b.top); }
            const cg = document.querySelector('.bh-cot-gio'); if (cg) ra.gioDay = Math.round(cg.getBoundingClientRect().bottom);
          }
          ra.dai = [...document.querySelectorAll('.khu-dai > *')].map((e) => `${e.className || e.firstElementChild?.className || 'dải'}:${Math.round(e.getBoundingClientRect().top)}-${Math.round(e.getBoundingClientRect().bottom)}`).join(' ');
          return ra;
        });
        await tr.screenshot({ path: path.join(RA, `${m.ten}__${ten}.jpg`), type: 'jpeg', quality: 72 });
        if (kq.troi > 0) loi.push(`cả trang trôi ${kq.troi}px`); if (kq.khung > 0) loi.push(`khung chính cuộn ${kq.khung}px`); if (kq.ngang > 0) loi.push(`tràn ngang ${kq.ngang}px`);
        if (kq.bi.length) loi.push(`chuông đè: ${kq.bi.slice(0, 3).join(' · ')}`); if (kq.bhDay > kq.vach + 0.5) loi.push(`đáy màn bán ${kq.bhDay} > ${kq.vach}`);
        dong.push(`${loi.length ? '✗' : '✓'} ${ten}${kq.luoi ? ` (lưới món ${kq.luoi}px)` : ''}${loi.length ? ' — ' + loi.join(' | ') : ''}`);
      } catch (e) { loi.push('x'); dong.push(`✗ ${ten} — ${String(e.message).split('\n')[0].slice(0, 140)}`); await tr.screenshot({ path: path.join(RA, `${m.ten}__${ten}.jpg`), type: 'jpeg', quality: 72 }).catch(() => {}); }
      loiTong += loi.length ? 1 : 0;
    }
    viet(`\n${m.ten} ${m.w}×${m.h}`); dong.forEach((d) => viet('  ' + d));
    await nc.close();
  }
  await trinh.close(); viet(`\nMàn có lỗi: ${loiTong}`); process.exit(loiTong ? 1 : 0);
})().catch((e) => { viet('SẬP ' + (e.stack || e).toString().split('\n').slice(0, 4).join(' · ')); process.exit(2); });
