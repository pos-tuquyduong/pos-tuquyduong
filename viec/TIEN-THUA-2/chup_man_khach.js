#!/usr/bin/env node
/**
 * TIEN-THUA-2 — chụp màn khách "Cảm ơn" THẬT để chủ quán chốt chữ (Q6 + chủ quán 12:55).
 *   Máy chủ THẬT (server/index.js) + client/dist đã build, kho TẠM (libsql file trong thư mục tạm — không đụng data/, Turso). Luồng thật từ đầu tới cuối:
 *   quầy mở mã ghép → trình duyệt mở /man-khach, gõ mã, bấm Ghép → quầy tạo phiên tiền mặt, báo phiên cho màn khách, chốt (có / không cờ
 *   "không đủ tiền trả lại") → chụp màn khách trong 8 giây "Cảm ơn". Không chặn / giả mạng.
 * Chạy ở GỐC kho:  node viec/TIEN-THUA-2/chup_man_khach.js   (ảnh ra viec/TIEN-THUA-2/anh/, máy tính bảng ngang 1280 × 800)
 * Khuôn viec/GON-MENU-2/chup_man_hinh.js.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..', '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_tienthua2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const KHOA_NV = 'chup_tt2_' + crypto.randomBytes(12).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'chup_tt2_kh_' + crypto.randomBytes(12).toString('hex');
process.env.PORT = '39873';
const GOC_ANH = path.join(__dirname, 'anh');
fs.mkdirSync(GOC_ANH, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };

const goc = 'http://127.0.0.1:39873';
const choMayChu = async () => {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(goc + '/api/pos/health')).status < 500) return true; } catch { /* chưa lên */ }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  return false;
};

(async () => {
  const logGoc = console.log;
  console.log = () => {}; console.warn = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const lenh = await choMayChu();
  console.log = logGoc;
  if (!lenh) { console.error('Máy chủ không lên'); process.exit(2); }
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const the = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1d' });
  const goi = async (cach, u, than) => {
    const r = await fetch(goc + '/api/pos' + u, { method: cach, headers: { Authorization: 'Bearer ' + the, 'Content-Type': 'application/json' }, body: than ? JSON.stringify(than) : undefined });
    return { status: r.status, ...(await r.json().catch(() => ({}))) };
  };
  for (const [key, v] of Object.entries({ loyalty_enabled: 'true', loyalty_earn_per_amount: '1000', nhandiem_enabled: '1', nhandiem_han_gio: '24', flash_enabled: 'false',
    thanh_toan_payos_bat_buoc: '0', signup_enabled: '0', dong_y_bat_buoc: '0', ban_khong_kiem_kho: '1' /* kho tạm chưa có công thức món */ })) await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 60000 WHERE id = ?', [sp.id]);
  const sdt = '0936999001';
  await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Chị Lan', getNow()]);

  const LOI = [];
  const k = (ten, dung, them = '') => { console.log(`  ${dung ? '✓' : '✗'} ${ten}${them ? ' — ' + them : ''}`); if (!dung) LOI.push(ten); };
  const quay = await goi('POST', '/man-khach/quay/mo', {});
  const { chromium } = require('playwright');
  const trinhDuyet = await chromium.launch();
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  const trang = await ctx.newPage();
  trang.on('pageerror', (e) => LOI.push(e.message));
  await trang.goto(goc + '/man-khach', { waitUntil: 'networkidle' });
  await trang.locator('.mk-o-ma').fill(quay.ma);
  await trang.getByRole('button', { name: 'Ghép' }).click();
  await trang.waitForTimeout(1500);

  const chup = async (tep, { phone, dua, giu }) => {
    const p = await goi('POST', '/thanh-toan/phien', { cach: 'tien_mat', don: { customer_name: phone ? 'Chị Lan' : 'Khách lẻ', ...(phone ? { customer_phone: phone } : {}),
      items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] } });
    if (!p.phien) k(`${tep}: tạo phiên`, false, JSON.stringify(p).slice(0, 300));
    await goi('POST', '/man-khach/quay/phien', { quay_id: quay.quay_id, phien_id: p.phien?.id });
    const c = await goi('POST', `/thanh-toan/phien/${p.phien?.id}/chot`, { cash_received: dua, ...(giu ? { giu_tien_thoi: true } : {}) });
    await trang.waitForSelector('text=Cảm ơn quý khách', { timeout: 6000 }).catch(() => null);
    await trang.waitForTimeout(300);
    await trang.screenshot({ path: path.join(GOC_ANH, `${tep}.png`) });
    const chu = (await trang.locator('.mk').innerText()).replace(/\s+/g, ' ').trim();
    k(`${tep}.png — chốt ${c.status}`, c.status === 200, chu);
    return chu;
  };
  const a = await chup('cam_on_thanh_vien_bam_nut', { phone: sdt, dua: 100000, giu: true });
  k('  thành viên bấm nút: "Tiền trả lại 40.000đ đã vào tài khoản" + điểm, không "Trả lại 0đ"', /Tiền trả lại 40\.000đ đã vào tài khoản/.test(a) && /Đã cộng 60 điểm/.test(a)
    && !/Trả lại 0đ/.test(a));
  await trang.waitForTimeout(8500);   // hết 8 giây "Cảm ơn" của đơn trước
  const b = await chup('cam_on_khach_le_bam_nut', { dua: 100000, giu: true });
  k('  khách lẻ bấm nút: "Tiền trả lại 40.000đ — nhập mã trên bill…", không "Tiền thừa", không mã', /Tiền trả lại 40\.000đ — nhập mã trên bill trong App trước/.test(b)
    && !/Tiền thừa/.test(b) && !/Mã \d/.test(b));
  await trang.waitForTimeout(8500);
  const c = await chup('cam_on_khach_le_thuong_doi_chung', { dua: 100000, giu: false });
  k('  đối chứng khách lẻ không bấm nút: "Trả lại 40.000đ" + mã nhận điểm (như MANKHACH-3)', /Trả lại 40\.000đ/.test(c) && /Mã \d{8}/.test(c));
  await trinhDuyet.close();
  console.log(LOI.length ? `\nCÓ LỖI: ${LOI.join(' | ')}` : '\nCHỤP XONG — 3 ảnh, 0 lỗi');
  process.exit(LOI.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
