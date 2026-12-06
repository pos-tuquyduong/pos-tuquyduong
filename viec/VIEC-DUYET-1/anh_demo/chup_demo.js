#!/usr/bin/env node
/**
 * VIEC-DUYET-1 — ẢNH DEMO cho chủ quán quyết câu "Phiếu kho — Chỉ chủ quán" (chat POS bàn 47, 06.12.2026).
 * Chạy MÁY CHỦ THẬT (server/index.js, mã đang ở nhánh — KHÔNG đổi dòng nào) trên KHO DỮ LIỆU THỬ trong thư mục tạm, phục vụ client/dist đã build,
 * nạp dữ liệu mẫu qua API (giống quầy), rồi chụp bằng Playwright ở 3 cỡ màn. Không đụng kho thật, không gọi mạng ngoài.
 *   node viec/VIEC-DUYET-1/anh_demo/chup_demo.js        → viec/VIEC-DUYET-1/anh_demo/<cỡ>_<số>.png
 * Ảnh 4 ("phiếu của quản lý nằm chờ ở Cần duyệt") là HÀNH VI ĐỀ XUẤT, chưa có trong code: dựng bằng một dòng kho_phieu 'cho_duyet' ghi thẳng vào kho thử.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..', '..');
const RA = __dirname;
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'demo_viecduyet_'));
const FILE_KHO = path.join(TAM, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA = 'demo_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA;
process.env.KH_JWT_SECRET = 'demo_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = String(5400 + Math.floor(Math.random() * 400));
process.env.NODE_ENV = 'production';

const CO = [{ ten: 'dt', w: 390, h: 844 }, { ten: 'mtb', w: 800, h: 1280 }, { ten: 'mt', w: 1280, h: 800 }];
const cho = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function main() {
  const logGoc = console.log;
  console.log = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const goc = `http://127.0.0.1:${process.env.PORT}`;
  for (let i = 0; i < 100; i++) { try { if ((await fetch(goc + '/')).ok) break; } catch { /* chưa lên */ } await cho(200); }
  console.log = logGoc;
  const ghi = (...a) => console.log('  ·', ...a);

  // ── Dữ liệu mẫu ─────────────────────────────────────────────────────────
  const PIN = '2468';
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'demo', '2026-01-01T00:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  await db.run('UPDATE pos_users SET display_name = ? WHERE id = ?', ['Chủ quán', chu.id]);
  const nguoi = async (ten, hien, vai) => Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
    [ten, bcrypt.hashSync('demo-' + ten, 4), hien, vai])).lastInsertRowid);
  const idQl = await nguoi('lan_ql', 'Lan (quản lý)', 'manager');
  const idNv = await nguoi('minh_nv', 'Minh (nhân viên)', 'staff');
  const ky = (id) => jwt.sign({ userId: id }, KHOA, { expiresIn: '1h' });
  const tk = { chu: ky(chu.id), ql: ky(idQl), nv: ky(idNv) };
  const goi = async (ai, method, url, body) => {
    const r = await fetch(goc + '/api/pos' + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk[ai] }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) ghi(`${ai} ${method} ${url} → ${r.status} ${j.code || ''} ${j.error || ''}`);
    return j;
  };
  await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('store_name', 'Tứ Quý Đường')").catch(() => {});

  // nguyên liệu + tồn (phiếu nhận của chủ quán — tự duyệt)
  const luc = getNow();
  const nl = async (ten, dv) => Number((await db.run('INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, he_so_doi, tao_luc) VALUES (?, ?, ?, 1, ?)',
    [ten, ten.toLowerCase(), dv, luc])).lastInsertRowid);
  const nlSua = await nl('Sữa tươi', 'lít'), nlTra = await nl('Trà ô long', 'kg'), nlDuong = await nl('Đường phèn', 'kg');
  await goi('chu', 'POST', '/kho/phieu-nhan', { dong: [{ nguyen_lieu_id: nlSua, luong: 20, don_gia: 32000 }, { nguyen_lieu_id: nlTra, luong: 5, don_gia: 420000 },
    { nguyen_lieu_id: nlDuong, luong: 10, don_gia: 38000 }], ghi_chu: 'Nhập đầu kỳ (dữ liệu demo)', ma_gui: 'demo-pn' });

  // gift card: chủ quán đặt mệnh giá, nhân viên bán + in lần đầu, rồi xin in lại (mất phiếu)
  const mg = await goi('chu', 'POST', '/gift-card/menh-gia', { pin: PIN, thu_tu: 0, ten: 'Gift 200k', khach_tra: 200000, vao_tk: 200000 });
  const sdt = '0961234567';
  await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Chị Hoa', luc]);
  const don = await goi('nv', 'POST', '/orders', { customer_name: 'Chị Hoa', customer_phone: sdt, items: [], payment_method: 'cash',
    gift_card: { menh_gia_id: mg.data?.id, so_luong: 1 }, cash_amount: 200000 });
  const the = await db.queryOne('SELECT id FROM pos_gift_card WHERE order_id = ?', [don.order?.id]);
  await goi('nv', 'POST', '/gift-card/in', { ids: [Number(the?.id)], order_id: Number(don.order?.id) });
  await goi('nv', 'POST', '/viec/yeu-cau', { gift_id: Number(the?.id), ly_do_ma: 'mat_phieu' });

  // phiếu phát sinh của NHÂN VIÊN → chờ duyệt (hành vi hôm nay)
  const psNv = await goi('nv', 'POST', '/kho/phieu-phat-sinh', { su_co: 'do_vo', ghi_chu: 'Rơi vỡ bình sữa lúc pha', muc: [{ nguyen_lieu_id: nlSua, luong: 1 }], ma_gui: 'demo-ps-nv' });
  ghi('phiếu NV:', psNv.phieu?.so_phieu, psNv.phieu?.trang_thai);

  // ── Chụp ────────────────────────────────────────────────────────────────
  const { chromium } = require('playwright');
  const trinh = await chromium.launch();
  const loiTrang = [];
  const mo = async (co, ai) => {
    const ctx = await trinh.newContext({ viewport: { width: co.w, height: co.h }, deviceScaleFactor: 2, locale: 'vi-VN' });
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('demo_da_dat')) { localStorage.setItem('pos_token', t); sessionStorage.setItem('demo_da_dat', '1'); } }, tk[ai]);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => loiTrang.push(`${co.ten} ${ai}: ${e.message}`));
    return { ctx, p };
  };
  const chup = async (p, ten) => { await cho(1200); await p.screenshot({ path: path.join(RA, ten + '.png') }); ghi('chụp', ten); };
  const den = async (p, url) => { await p.goto(goc + url, { waitUntil: 'networkidle' }); };

  for (const co of CO) {
    // 1 · Việc › Cài đặt việc
    let { ctx, p } = await mo(co, 'chu');
    await den(p, '/viec?tab=cai-dat');
    await p.getByText('Phiếu kho', { exact: false }).first().scrollIntoViewIfNeeded().catch(() => {});
    await chup(p, `${co.ten}_1`);
    // 2 · Việc › Cần duyệt — 1 phiếu kho chờ (của nhân viên) + 1 yêu cầu in lại gift card
    await den(p, '/viec?tab=can-duyet');
    await chup(p, `${co.ten}_2`);
    // 5 · thẻ nổi "Cần duyệt" + số trên menu: máy chủ quán đang mở màn Bán hàng, nhân viên gửi một phiếu MỚI → nhịp hỏi sau (≤ 20 s) hiện dải.
    //     (Lần mở đầu chỉ ghi nhận cái đang có — thiết kế.) Phiếu này chỉ để chụp ảnh 5: chụp xong huỷ, không lẫn vào các ảnh khác.
    await den(p, '/');
    await cho(1500);
    const maGui = 'demo-ps-dai-' + co.ten;
    await goi('nv', 'POST', '/kho/phieu-phat-sinh', { su_co: 'hong', ghi_chu: 'Sữa chua bị chua quá', muc: [{ nguyen_lieu_id: nlSua, luong: 0.5 }], ma_gui: maGui });
    await p.waitForSelector('.dai-viec', { timeout: 45000 }).catch(() => ghi(co.ten, 'không thấy dải .dai-viec'));
    await chup(p, `${co.ten}_5`);
    await db.run("UPDATE kho_phieu SET trang_thai = 'huy' WHERE ma_gui = ?", [maGui]);
    await ctx.close();

    // 3 · quản lý tạo phiếu phát sinh TRONG hạn mức bằng màn thật → sau khi bấm "Gửi phiếu" (hôm nay: tự duyệt)
    ({ ctx, p } = await mo(co, 'ql'));
    await den(p, '/kho?muc=ps');
    try {
      await p.getByRole('button', { name: /Hỏng/ }).first().click();
      await p.waitForSelector('text=2 · Món nào?');
      const nut = p.getByText('Trà ô long', { exact: false }).first();
      if (!(await nut.isVisible().catch(() => false))) {
        for (const b of await p.locator('.kho-tab, button').all()) {
          const t = (await b.textContent() || '').trim();
          if (/nguyên liệu|Trà|NL/i.test(t) && !/Thành phẩm/.test(t)) { await b.click().catch(() => {}); if (await nut.isVisible().catch(() => false)) break; }
        }
      }
      await nut.click();
      await p.getByRole('button', { name: 'Tiếp' }).click();
      await p.locator('input[type=number]').first().fill('0.2');
      await p.getByRole('button', { name: 'Xem phiếu' }).click();
      await p.locator('input.input').last().fill('Trà bị ẩm, bỏ');
      await p.getByRole('button', { name: 'Gửi phiếu' }).click();
      await p.waitForSelector('text=Tạo:', { timeout: 15000 });
      await chup(p, `${co.ten}_3`);
    } catch (e) {
      ghi(co.ten, 'đi màn Phát sinh hỏng:', e.message.split('\n')[0]);
      await chup(p, `${co.ten}_3_loi`);
    }
    await ctx.close();
  }

  // 4 · HÀNH VI ĐỀ XUẤT (chưa có trong code): phiếu phát sinh của QUẢN LÝ nằm chờ ở Cần duyệt của chủ quán — một dòng dữ liệu giả
  const mau = await db.queryOne("SELECT id FROM kho_phieu WHERE loai = 'PS' AND nguoi_tao = 'lan_ql' ORDER BY id LIMIT 1");
  if (mau) {
    await db.run("UPDATE kho_phieu SET trang_thai = 'cho_duyet', nguoi_duyet = NULL, duyet_luc = NULL WHERE id = ?", [mau.id]).catch((e) => ghi('dựng ảnh 4:', e.message));
  } else ghi('ảnh 4: không có phiếu PS của quản lý để dựng');
  for (const co of CO) {
    const { ctx, p } = await mo(co, 'chu');
    await den(p, '/viec?tab=can-duyet');
    await chup(p, `${co.ten}_4`);
    await ctx.close();
  }
  await trinh.close();
  if (loiTrang.length) ghi('lỗi trang:', loiTrang.join(' | '));
  fs.rmSync(TAM, { recursive: true, force: true });
  process.exit(0);
}

main().catch((e) => { console.error('✖ demo sập:', e.stack || e.message); process.exit(2); });
