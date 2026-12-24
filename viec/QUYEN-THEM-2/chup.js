#!/usr/bin/env node
/**
 * QUYEN-THEM-2 — chụp màn THẬT (bản dựng client/dist trong kho) ở 390 px và 1.024 px cho chủ quán chốt. Không chạy máy chủ: Chromium (Playwright có sẵn)
 * mở bản dựng, mọi lời gọi /api/pos/* được trả dữ liệu GIẢ ngay trong trình duyệt (page.route). Màn, chữ, CSS là của bản dựng thật; số liệu là giả.
 *     node viec/QUYEN-THEM-2/chup.js [thư mục ra ảnh]          (mặc định viec/QUYEN-THEM-2/anh)
 *     node viec/QUYEN-THEM-2/chup.js --do                       (chỉ in các cửa /api màn gọi mà bảng giả chưa có)
 * Ba cảnh: (1) nhân viên gửi phiếu phát sinh → hộp "gửi ai duyệt" · (2) hộp Huỷ đơn giao khách chưa tài khoản — ô Gửi ai duyệt ·
 * (3) quản lý KHÔNG được chọn mở phiếu gửi người khác → "Chờ ha duyệt", không nút Duyệt / Từ chối.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const DIST = path.join(GOC, 'client', 'dist');
const DO = process.argv.includes('--do');
const RA = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || path.join(__dirname, 'anh'));
const MAY = 'http://pos.thu';
const LUC = '2026-12-24T10:00:00';

const NGUOI = {
  lan: { id: 5, username: 'lan', display_name: 'Lan', role: 'staff' },
  minh: { id: 3, username: 'minh', display_name: 'Quản lý Minh', role: 'manager' },
};
const DS_DUYET = { data: [{ username: 'chu', ten: 'Chủ', role: 'owner' }, { username: 'ha', ten: 'Quản lý Hà', role: 'manager' },
  { username: 'minh', ten: 'Quản lý Minh', role: 'manager' }] };

const PHIEU_HA = { id: 41, so_phieu: 'PS-0041', loai: 'PS', su_co: 'hong', trang_thai: 'cho_duyet', nguoi_tao: 'lan', tao_luc: LUC, nguoi_duyet_chon: 'ha',
  ghi_chu: 'rơi vỡ hũ', tong_uoc_tinh: 45000, so_lan_in: 0 };
const DON = { id: 77, code: 'ORD-1224-077', customer_name: 'Anh Bình', customer_phone: null, status: 'completed', created_at: LUC, total: 65000, final_amount: 65000,
  payment_method: 'cash', items: [{ id: 1, product_name: 'Trà gừng mật ong', quantity: 1, unit_price: 65000, subtotal: 65000 }],
  giao: { trang_thai: 'dang_giao', cach_huy: { cach: 'hoan_ngoai_may', duoc: false, chon_do: false } } };

/** Bảng giả: [phương thức | '*', mẫu đường (sau /api/pos), hàm (url, thân, cảnh) → [mã, JSON]] — dòng đầu khớp thắng. */
function bangGia(canh) {
  const nv = NGUOI[canh.ai];
  return [
    ['GET', /^\/auth\/me$/, () => [200, { user: nv, permissions: canh.quyen || {} }]],
    ['GET', /^\/settings$/, () => [200, { data: {} }]],
    ['GET', /^\/viec\/nguoi-duyet/, () => [200, DS_DUYET]],
    ['GET', /^\/viec\/tom-tat$/, () => [200, { so: 0, cho_ids: [], phieu_ids: [] }]],
    ['GET', /^\/viec\/cai-dat$/, () => [200, { cai_dat: {} }]],
    ['GET', /^\/kho\/phat-sinh\/goi-y/, () => [200, { muc: [{ nguyen_lieu_id: 9, ten: 'Mật ong rừng', con: 1200, he_so_doi: 1, don_vi: 'g', nhom_id: 1 },
      { nguyen_lieu_id: 10, ten: 'Gừng tươi', con: 800, he_so_doi: 1, don_vi: 'g', nhom_id: 1 }], nhom: [] }]],
    ['POST', /^\/kho\/phieu-phat-sinh$/, (u, than) => (than?.nguoi_duyet ? [200, { phieu: { id: 42 } }]
      : [409, { error: 'Chọn người duyệt phiếu này', code: 'CAN_CHON_NGUOI_DUYET' }])],
    ['GET', /^\/kho\/phieu\/41$/, () => [200, { phieu: PHIEU_HA, dong: [{ id: 1, ten: 'Mật ong rừng', loai: 'phat_sinh', luong_hien: 150, so_luong: -150, don_vi: 'g', don_gia: 300 }],
      theo_mon: [], tong: [], anh: [] }]],
    ['GET', /^\/kho\/phieu(\?|$)/, () => [200, { phieu: [PHIEU_HA] }]],
    ['GET', /^\/orders\/ly-do-huy$/, () => [200, { data: [{ ma: 'khach_doi_y', nhan: 'Khách đổi ý' }, { ma: 'pha_nham', nhan: 'Pha nhầm món' }, { ma: 'khac', nhan: 'Khác' }] }]],
    ['GET', /^\/orders\/77$/, () => [200, DON]],
    ['GET', /^\/orders(\?|$)/, () => [200, { orders: [DON] }]],
    ...(canh.them || []),
  ];
}

const loaiTep = { '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.html': 'text/html', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

async function moTrang(trinh, rong, canh, chuaCo) {
  const pg = await trinh.newPage({ viewport: { width: rong, height: 900 }, deviceScaleFactor: 2 });
  await pg.addInitScript(() => localStorage.setItem('pos_token', 'gia'));
  if (DO) pg.on('console', (m) => { if (m.type() === 'error') console.log('  console:', m.text().slice(0, 400)); });
  await pg.route(`${MAY}/**`, async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.pathname.startsWith('/api/pos/')) {
      const duong = u.pathname.slice('/api/pos'.length);
      let than = null; try { than = req.postDataJSON(); } catch { /* không JSON */ }
      const dong = bangGia(canh).find(([m, re]) => (m === '*' || m === req.method()) && re.test(duong));
      if (!dong) { chuaCo.add(`${req.method()} ${duong}`); return route.fulfill({ status: 200, contentType: 'application/json', body: '{"data":[]}' }); }
      const [ma, j] = dong[2](u, than, canh);
      (canh.goi = canh.goi || []).push([req.method(), duong, than]);
      return route.fulfill({ status: ma, contentType: 'application/json', body: JSON.stringify(j) });
    }
    const tep = path.join(DIST, u.pathname);
    if (u.pathname !== '/' && fs.existsSync(tep) && fs.statSync(tep).isFile()) {
      return route.fulfill({ status: 200, contentType: loaiTep[path.extname(tep)] || 'application/octet-stream', body: fs.readFileSync(tep) });
    }
    return route.fulfill({ status: 200, contentType: 'text/html', body: fs.readFileSync(path.join(DIST, 'index.html')) });
  });
  return pg;
}

async function canh1(pg) {   // nhân viên Lan gửi phiếu phát sinh chờ duyệt → hộp chọn người duyệt
  await pg.goto(`${MAY}/kho?muc=ps`);
  await pg.getByRole('button', { name: 'Hỏng', exact: true }).click();
  await pg.getByRole('button', { name: /Mật ong rừng/ }).click();
  await pg.getByRole('button', { name: 'Tiếp', exact: true }).click();
  await pg.getByLabel('Bao nhiêu Mật ong rừng').fill('150');
  await pg.getByRole('button', { name: 'Xem phiếu', exact: true }).click();
  await pg.getByRole('button', { name: 'Gửi phiếu', exact: true }).click();
  await pg.waitForTimeout(500);
}
async function canh2(pg) {   // nhân viên Lan mở Huỷ đơn của đơn giao khách chưa có tài khoản → nhánh gửi duyệt
  await pg.goto(`${MAY}/orders`);
  await pg.getByText('Anh Bình').first().click();
  await pg.getByRole('button', { name: /Huỷ đơn/ }).first().click();
  await pg.getByRole('button', { name: 'Khách đổi ý', exact: true }).click();
  await pg.getByRole('button', { name: /Tiền mặt/ }).click();
  await pg.waitForTimeout(400);
}
async function canh3(pg) {   // quản lý Minh (không được chọn) mở phiếu Lan gửi Hà
  await pg.goto(`${MAY}/kho?muc=phieu&phieu=41`);
  await pg.getByText('Chờ ha duyệt').first().waitFor({ timeout: 5000 });
  await pg.waitForTimeout(400);
}

async function main() {
  const { chromium } = require('playwright');
  const trinh = await chromium.launch();
  const chuaCo = new Set();
  const kq = [];
  if (!DO) fs.mkdirSync(RA, { recursive: true });
  for (const [ten, lam, vai] of [['kho_gui_ai_duyet', canh1, { ai: 'lan' }], ['huy_don_gui_duyet', canh2, { ai: 'lan', quyen: { cancel_order: true } }],
    ['xem_phieu_nguoi_khac', canh3, { ai: 'minh' }]]) {
    for (const rong of [390, 1024]) {
      const pg = await moTrang(trinh, rong, { ...vai }, chuaCo);
      try {
        await lam(pg);
        const tran = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (!DO) await pg.screenshot({ path: path.join(RA, `${ten}_${rong}.png`), fullPage: true });
        kq.push(`✓ ${ten} ${rong} px · tràn ngang ${tran} px`);
      } catch (e) {
        kq.push(`✗ ${ten} ${rong} px: ${String(e.message).split('\n')[0]}`);
        console.log(`— ${ten} ${rong}: ${pg.url()}\n` + (await pg.locator('body').innerText().catch(() => '')).slice(0, 900));
      } finally { await pg.close(); }
    }
  }
  await trinh.close();
  if (chuaCo.size) console.log('Cửa chưa có trong bảng giả (trả {"data":[]}):\n  ' + [...chuaCo].join('\n  '));
  console.log(kq.join('\n'));
  process.exit(kq.some((x) => x.startsWith('✗')) ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
