#!/usr/bin/env node
/**
 * GIAO-DIEN-5 B1 + D5 + D6 + C3 — rà chụp MỌI trang POS bằng Chrome thật ở 390 · 820 · 1.280 px (D5 thêm 360 cho Bán hàng), đo tràn ngang
 * (scrollWidth > bề rộng màn), vùng chạm < 44 px ở điện thoại, đo đáy vùng món vs mép trên thanh dưới (D6) và chạy 3 thao tác thử tay của phiếu.
 * Chạy ở GỐC kho:   node viec/GIAO-DIEN-5/chup_man_hinh.js [--goc <thư mục gốc kho>] [--tien-to sau|truoc] [--chi <mẫu tên màn>]
 *   --goc       kho cần đo (mặc định: kho chứa file này). Bản "trước" = bản chép cây gốc 6fa86af (git archive) + client/node_modules nối vào.
 *   --tien-to   tiền tố tên ảnh + file kết quả (ra viec/GIAO-DIEN-5/anh/<tiền tố>_<màn>_<bề rộng>.png và <tiền tố>_ket_qua.json)
 * Máy chủ THẬT (server/index.js của --goc) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso); JWT ký khoá
 * ngẫu nhiên của lần chạy này, người dùng = chủ quán mặc định. Khuôn viec/GON-MENU-2/chup_man_hinh.js.
 * GIỚI HẠN (nói thẳng): Chromium của máy mây, không phải iPhone / trình duyệt quầy; env(safe-area-inset-*) = 0; dữ liệu là kho thử.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const arg = (ten, mac) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : mac; };
const GOC = path.resolve(arg('--goc', path.join(__dirname, '..', '..')));
const TIEN_TO = arg('--tien-to', 'sau');
const CHI = arg('--chi', '');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_gd5_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'chup_gd5_' + crypto.randomBytes(12).toString('hex');
const CONG = 39000 + Math.floor(Math.random() * 900);
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_gd5_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = String(CONG);
const GOC_ANH = path.join(__dirname, 'anh');
fs.mkdirSync(GOC_ANH, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };

const choMayChu = async () => {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`http://127.0.0.1:${CONG}/api/pos/health`)).status < 500) return true; } catch { /* chưa lên */ }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  return false;
};

// ── danh sách màn: [tên tệp, đường dẫn] — mọi route của App.jsx + mọi thẻ ?the= của Cài đặt + các tab Kho ──
const THE = ['packages', 'goiNap', 'users', 'permissions', 'backup', 'loyalty', 'rewards', 'signup', 'flash', 'tiers', 'gioHoatDong', 'manKhach', 'chuongTrinh', 'giaoHang', 'quangCao', 'appKh', 'pin'];
const MUC_KHO = ['viec', 'pc', 'ton', 'nh', 'ps', 'dh', 'phieu', 'sp', 'nhomgia', 'nl', 'dm', 'haohut', 'caidat'];
const MAN = [
  ['ban_hang', '/'], ['khach_hang', '/customers'], ['don_hang', '/orders'], ['bao_cao', '/reports'], ['hom_nay', '/hom-nay'], ['ma_giam_gia', '/discount-codes'],
  ['hoan_tien', '/refunds'], ['mau_hoa_don', '/invoice-settings'], ['quan_ly', '/quan-ly'], ['don_thu', '/don-thu'], ['don_app', '/don-app'], ['giao_hang', '/giao-hang'],
  ['man_khach', '/man-khach'], ...THE.map((t) => [`cai_dat_${t}`, `/settings?the=${t}`]), ...MUC_KHO.map((m) => [`kho_${m}`, `/kho?muc=${m}`]),
].filter(([t]) => !CHI || t.includes(CHI));
const CO = [['360', 360, 740], ['390', 390, 844], ['820', 820, 1000], ['1280', 1280, 800]];

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const lenh = await choMayChu();
  if (!lenh) { console.error('Máy chủ không lên'); process.exit(2); }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const the = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' });
  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const goc = `http://127.0.0.1:${CONG}`;
  const KQ = { man: [], thuTay: [] };
  const k = (ten, dung, them = '') => { logGoc(`  ${dung ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); KQ.thuTay.push({ ten, dung, them }); };

  for (const [ten, rong, cao] of CO) {
    logGoc(`\n== ${ten}px (${TIEN_TO})`);
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: 1 });
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    const loiTrang = [];
    trang.on('pageerror', (e) => loiTrang.push(e.message));
    for (const [tep, duong] of MAN) {
      if (ten === '360' && tep !== 'ban_hang') continue;   // 360 px chỉ cho Bán hàng (D5)
      loiTrang.length = 0;
      await trang.goto(goc + duong, { waitUntil: 'networkidle' }).catch(() => {});
      await trang.waitForTimeout(400);
      await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_${tep}_${ten}.png`), fullPage: true }).catch(() => {});
      const do_ = await trang.evaluate((r) => {
        const tren = [];
        document.querySelectorAll('body *').forEach((e) => {
          const c = e.getBoundingClientRect();
          if (c.width > 0 && c.right > r + 1 && getComputedStyle(e).position !== 'fixed') tren.push(`${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : ''}`);
        });
        const nhoDs = [...document.querySelectorAll('main button, main a, main input:not([type=checkbox]):not([type=radio]), main select')].filter((e) => { const c = e.getBoundingClientRect(); return c.width > 0 && c.height > 0 && (c.height < 44 || c.width < 44); });
        const dem = {};
        nhoDs.forEach((e) => { const t = `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : ''}`; dem[t] = (dem[t] || 0) + 1; });
        return { sw: document.documentElement.scrollWidth, tran: [...new Set(tren)].slice(0, 4), nho: nhoDs.length, nhoLop: dem, lop: location.pathname + location.search };
      }, rong);
      KQ.man.push({ tep, duong, ten, rong, sw: do_.sw, tran: do_.tran, nho: do_.nho, nhoLop: do_.nhoLop, den: do_.lop, loi: loiTrang.slice() });
      k(`${duong} → ${TIEN_TO}_${tep}_${ten}.png · scrollWidth ${do_.sw} / ${rong}${do_.sw > rong ? ' TRÀN: ' + do_.tran.join(',') : ''}${do_.nho && rong < 800 ? ` · chạm<44px: ${do_.nho}` : ''}${loiTrang.length ? ' · LỖI JS: ' + loiTrang[0] : ''}`, do_.sw <= rong && loiTrang.length === 0);
    }
    await ctx.close();
  }

  // ═══ D6 — đáy vùng món vs mép trên thanh dưới, 390 × 844 và 360 × 740 ═══
  logGoc('\n== D6 đo đáy vùng món');
  for (const [rong, cao] of [[390, 844], [360, 740]]) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: rong, height: cao } });
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    // kho thử chỉ có món "chưa có công thức" (mờ, không bấm được) → chỉ ở TRÌNH DUYỆT này đổi danh sách món thành bán được (giá 25.000, không quản kho) để đo giỏ có món / khung giao
    await trang.route(/\/api\/pos\/products(\?.*)?$/, async (route) => {
      const r = await route.fetch();
      const j = await r.json();
      const sua = (a) => a.map((p) => ({ ...p, chua_cong_thuc: 0, khong_quan_kho: 1, price: p.price > 0 ? p.price : 25000 }));
      if (Array.isArray(j)) await route.fulfill({ response: r, json: sua(j) });
      else if (Array.isArray(j.data)) await route.fulfill({ response: r, json: { ...j, data: sua(j.data) } });
      else if (Array.isArray(j.products)) await route.fulfill({ response: r, json: { ...j, products: sua(j.products) } });
      else await route.fulfill({ response: r, json: j });
    });
    const do6 = (nhan) => trang.evaluate(() => {
      const r = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
      const nav = r('.bottom-nav'), bh = r('.bh'), luoi = r('.bh-luoi'), tron = r('.bottom-nav-giua .tron');
      return { navTop: nav?.top, bhBottom: bh?.bottom, luoiBottom: luoi?.bottom, tronTop: tron?.top, doc: document.documentElement.scrollHeight - window.innerHeight };
    }).then((o) => { const gap = o.navTop - o.bhBottom; logGoc(`    ${rong}×${cao} ${nhan}: nav.top ${o.navTop} · .bh.bottom ${o.bhBottom} · vùng món.bottom ${o.luoiBottom ?? '—'} · gap(nav.top − .bh.bottom) ${gap} · nút tròn top ${o.tronTop ?? '—'} · trang cuộn thừa ${o.doc}`); return { ...o, gap }; });
    await trang.goto(goc + '/', { waitUntil: 'networkidle' });
    await trang.waitForTimeout(500);
    const trong = await do6('giỏ trống');
    await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_d6_gio_trong_${rong}.png`) });
    k(`D6 ${rong}: giỏ trống — đáy vùng bán hàng cách mép trên thanh dưới đúng phần nhô nút tròn (26 ± 4), không dải trống`, Math.abs(trong.gap - 26) <= 4, `gap ${trong.gap}`);
    k(`D6 ${rong}: trang không cuộn thừa (≤ 1 px) ở màn Bán hàng`, trong.doc <= 1, `cuộn thừa ${trong.doc}`);
    const luoi = await trang.evaluate(() => { const l = document.querySelector('.bh-luoi'); if (!l) return null; l.scrollTop = l.scrollHeight; const ds = [...l.querySelectorAll('.bh-mon')]; const cuoi = ds.at(-1)?.getBoundingClientRect(); const lc = l.getBoundingClientRect(); return { n: ds.length, cuoiBottom: cuoi?.bottom, luoiBottom: lc.bottom, cuonDuoc: l.scrollHeight > l.clientHeight }; });
    k(`D6 ${rong}: cuộn tới món cuối — món cuối nằm trong vùng món (không bị cắt / bị nút tròn che)`, !!luoi && (luoi.n === 0 || luoi.cuoiBottom <= luoi.luoiBottom + 1), JSON.stringify(luoi));
    // thêm một món vào giỏ rồi đo lại (hai trang: "Xem giỏ" hiện)
    const mon = trang.locator('.bh-mon:not([disabled])').first();
    if (await mon.count()) {
      await mon.click().catch(() => {});
      await trang.waitForTimeout(400);
      const khung = trang.locator('.bh-lop');
      if (await khung.count()) { const nut = khung.locator('button.bh-nut').last(); if (await nut.count()) await nut.click().catch(() => {}); await trang.waitForTimeout(400); }
      const co = await do6('giỏ có món');
      await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_d6_gio_co_mon_${rong}.png`) });
      k(`D6 ${rong}: giỏ có món — gap = phần nhô (26 ± 4)`, Math.abs(co.gap - 26) <= 4, `gap ${co.gap}`);
      const xemGio = trang.locator('.bh-thanh-gio button');
      if (await xemGio.count()) {
        await xemGio.click(); await trang.waitForTimeout(400);
        const gio = await do6('trang giỏ');
        await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_d6_trang_gio_${rong}.png`) });
        k(`D6 ${rong}: trang giỏ — gap = phần nhô (26 ± 4)`, Math.abs(gio.gap - 26) <= 4, `gap ${gio.gap}`);
        const giao = trang.getByRole('button', { name: /Giao hàng · Ahamove/ });
        if (await giao.count()) { await giao.first().click().catch(() => {}); await trang.waitForTimeout(400); const kg = await do6('có khung giao'); k(`D6 ${rong}: có khung giao — gap = phần nhô (26 ± 4)`, Math.abs(kg.gap - 26) <= 4, `gap ${kg.gap}`); await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_d6_khung_giao_${rong}.png`) }); }
      }
    } else logGoc('    (kho thử không có món bán được — bỏ qua ca giỏ có món; CHƯA KIỂM)');
    // cùng khuôn: các màn có cuộn riêng — cuối trang phải cao hơn thanh dưới + phần nhô
    for (const duong of ['/orders', '/customers', '/hom-nay', '/kho', '/don-app', '/quan-ly']) {
      await trang.goto(goc + duong, { waitUntil: 'networkidle' }); await trang.waitForTimeout(300);
      const m = await trang.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); const main = document.querySelector('.main-content'); const nav = document.querySelector('.bottom-nav').getBoundingClientRect(); const khoi = [...main.children].filter((e) => e.getBoundingClientRect().height > 0 && getComputedStyle(e).position !== 'fixed' && getComputedStyle(e).position !== 'absolute'); const cuoi = khoi.at(-1)?.getBoundingClientRect(); return { cuoi: cuoi?.bottom, navTop: nav.top }; });
      k(`D6 ${rong}: ${duong} — cuộn hết: khối cuối cách mép trên thanh dưới ≥ phần nhô (26), không bị nút tròn che`, m.cuoi == null || m.navTop - m.cuoi >= 25, `cuối ${m.cuoi} · nav.top ${m.navTop}`);
    }
    await ctx.close();
  }

  // ═══ C3 — ba thao tác thử tay, bằng Chrome ═══
  logGoc('\n== C3 thử tay (390 px)');
  if (arg('--bo-c3', '') !== '1') {   // bản "trước" (cây gốc) chưa có nút ← / menu Thêm nên bỏ phần thử tay
    const ctx = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript((t) => { try { localStorage.setItem('pos_token', t); } catch { /* bỏ */ } }, the);
    const trang = await ctx.newPage();
    await trang.goto(goc + '/quan-ly', { waitUntil: 'networkidle' });
    await trang.getByRole('link', { name: /Mã giảm giá/ }).first().click();
    await trang.waitForTimeout(500);
    const nutLui = trang.locator('.nut-lui');
    const o = await nutLui.boundingBox();
    k('(1) Quản lý › Mã giảm giá: có nút ← ở trên cùng, cao ≥ 44 px, chỉ mũi tên (chữ ẩn)', !!o && o.height >= 44 && o.y < 140 && !(await trang.locator('.nut-lui-chu').isVisible()), JSON.stringify(o));
    await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_c3_ma_giam_gia_390.png`) });
    await nutLui.click(); await trang.waitForTimeout(400);
    k('(1) bấm ← → về Quản lý', trang.url().endsWith('/quan-ly'), trang.url());
    await trang.goto(goc + '/discount-codes', { waitUntil: 'networkidle' });
    await trang.locator('.nut-lui').click(); await trang.waitForTimeout(400);
    k('(1b) mở thẳng /discount-codes (không lịch sử) rồi bấm ← → vẫn về Quản lý', trang.url().endsWith('/quan-ly'), trang.url());
    await trang.goto(goc + '/', { waitUntil: 'networkidle' });
    await trang.getByRole('button', { name: 'Giao hàng' }).first().click(); await trang.waitForTimeout(500);
    k('(2) Bán hàng › Giao: mở /giao-hang, có ← ở trên', trang.url().endsWith('/giao-hang') && (await trang.locator('.nut-lui').count()) === 1, trang.url());
    await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_c3_giao_hang_390.png`) });
    await trang.locator('.nut-lui').click(); await trang.waitForTimeout(400);
    k('(2) bấm ← → về Bán hàng', new URL(trang.url()).pathname === '/', trang.url());
    // menu Thêm
    await trang.getByRole('button', { name: 'Thêm' }).click(); await trang.waitForTimeout(400);
    const muc = (await trang.locator('.mobile-menu .nav-item').allTextContents()).map((s) => s.trim());
    k('(3) ngăn Thêm: Đơn App · Kho · Giao hàng · Màn khách · Quản lý (không có Bán hàng / Hôm nay / Đơn / Khách)', muc.join('|').replace(/\d+$/, '') === 'Đơn App|Kho|Giao hàng|Màn khách|Quản lý' || muc.map((s) => s.replace(/\d+$/, '')).join('|') === 'Đơn App|Kho|Giao hàng|Màn khách|Quản lý', muc.join('|'));
    const rongNgan = (await trang.locator('.mobile-menu').boundingBox())?.width;
    k('(3) ngăn rộng ≈ 78 % màn (390 → ~304 px)', Math.abs(rongNgan - 0.78 * 390) <= 3, String(rongNgan));
    await trang.screenshot({ path: path.join(GOC_ANH, `${TIEN_TO}_c3_menu_them_390.png`) });
    await trang.getByRole('button', { name: 'Màn khách', exact: true }).click(); await trang.waitForTimeout(600);
    k('(3b) bấm Màn khách trong ngăn → về Bán hàng và mở khung mã ghép', new URL(trang.url()).pathname === '/' && (await trang.getByText('Ghép màn khách').count()) === 1, trang.url());
    await trang.reload({ waitUntil: 'networkidle' });
    k('(3c) tải lại trang → KHÔNG tự mở lại khung mã ghép', (await trang.getByText('Ghép màn khách').count()) === 0);
    const giua = await trang.locator('.bottom-nav-item').allTextContents();
    k('thanh dưới: Hôm nay · Đơn · Bán hàng · Khách · Thêm', giua.map((s) => s.trim()).join('|') === 'Hôm nay|Đơn|Bán hàng|Khách|Thêm', giua.join('|'));
    const tron = await trang.locator('.bottom-nav-giua .tron').boundingBox();
    const nav = await trang.locator('.bottom-nav').boundingBox();
    k('nút tròn 58 px, nhô lên trên mép trên thanh 26 ± 2 px', !!tron && Math.abs(tron.width - 58) <= 1 && Math.abs((nav.y - tron.y) - 26) <= 2, JSON.stringify({ tron, nav: nav.y }));
    const tenQuan = await trang.locator('.bh-hang-quan').boundingBox();
    const tran = await trang.evaluate(() => document.documentElement.scrollWidth);
    k('hàng trên Bán hàng: một hàng (cao ≤ 52), không tràn', !!tenQuan && tenQuan.height <= 52 && tran <= 390, JSON.stringify({ tenQuan, tran }));
    await ctx.close();
  }

  fs.writeFileSync(path.join(GOC_ANH, `${TIEN_TO}_ket_qua.json`), JSON.stringify(KQ, null, 1));
  const loi = KQ.thuTay.filter((x) => !x.dung);
  logGoc(`\n${KQ.thuTay.length - loi.length} đạt · ${loi.length} chưa đạt`);
  await trinhDuyet.close();
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(0);
})().catch((e) => { console.error(e.stack || e); process.exit(2); });
