#!/usr/bin/env node
/**
 * QUYEN-THEM-2 — chụp màn THẬT (bản dựng client/dist trong kho) ở 390 px và 1.024 px cho chủ quán chốt. Không chạy máy chủ: Chromium (Playwright có sẵn)
 * mở bản dựng, mọi lời gọi /api/pos/* được trả dữ liệu GIẢ ngay trong trình duyệt (page.route). Màn, chữ, CSS là của bản dựng thật; số liệu là giả.
 *     node viec/QUYEN-THEM-2/chup.js [thư mục ra ảnh]          (mặc định viec/QUYEN-THEM-2/anh)
 *     node viec/QUYEN-THEM-2/chup.js --do                       (chỉ in các cửa /api màn gọi mà bảng giả chưa có)
 *     node viec/QUYEN-THEM-2/chup.js --canh=duyet_,chu_quan_     (chỉ chụp cảnh có tên bắt đầu bằng một trong các tiền tố)
 * Lượt 1 — phía người GỬI: (1) nhân viên gửi phiếu phát sinh → hộp "gửi ai duyệt" · (2) hộp Huỷ đơn giao khách chưa tài khoản — ô Gửi ai duyệt ·
 * (3) quản lý KHÔNG được chọn mở phiếu gửi người khác → "Chờ ha duyệt", không nút Duyệt / Từ chối.
 * Lượt 2 (chủ quán xem ảnh 25.12) — phía NGƯỜI ĐƯỢC CHỌN (quản lý Hà, được Lan chọn): thấy yêu cầu (dải "Cần duyệt" + Việc › Cần duyệt) → mở → duyệt → kết
 * quả, cho phiếu kho và cho huỷ đơn giao; chủ quán mở cùng hộp vẫn thấy + duyệt được. Chụp ĐÚNG như bản dựng đang làm (phiếu kho duyệt không hỏi PIN).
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
  ha: { id: 4, username: 'ha', display_name: 'Quản lý Hà', role: 'manager' },
  chu: { id: 1, username: 'chu', display_name: 'Chủ', role: 'owner' },
};
const DS_DUYET = { data: [{ username: 'chu', ten: 'Chủ', role: 'owner' }, { username: 'ha', ten: 'Quản lý Hà', role: 'manager' },
  { username: 'minh', ten: 'Quản lý Minh', role: 'manager' }] };

const PHIEU_HA = { id: 41, so_phieu: 'PS-0041', loai: 'PS', su_co: 'hong', trang_thai: 'cho_duyet', nguoi_tao: 'lan', tao_luc: LUC, nguoi_duyet_chon: 'ha',
  ghi_chu: 'rơi vỡ hũ', tong_uoc_tinh: 45000, so_lan_in: 0 };
const DON = { id: 77, code: 'ORD-1224-077', customer_name: 'Anh Bình', customer_phone: null, status: 'completed', created_at: LUC, total: 65000, final_amount: 65000,
  payment_method: 'cash', items: [{ id: 1, product_name: 'Trà gừng mật ong', quantity: 1, unit_price: 65000, subtotal: 65000 }],
  giao: { trang_thai: 'dang_giao', cach_huy: { cach: 'hoan_ngoai_may', duoc: false, chon_do: false } } };

/** Bảng giả: [phương thức | '*', mẫu đường (sau /api/pos), hàm (url, thân, cảnh) → [mã, JSON]] — dòng đầu khớp thắng. */
const DUYET_LUC = '2026-12-24T10:06:00';
/** Lượt 2: yêu cầu huỷ đơn giao (Lan gửi Hà) như máy chủ trả trong /viec/hop (viec/duLieu.js hop → choMan + donHuy + duoc_duyet). */
const YC_HUY = { id: 9, loai: 'huy_hoan_ngoai_may', doi_tuong_id: 77, ma_cuoi: 'ORD-1224-077', ten_khach: 'Anh Bình', so_tien: 65000, cach_hoan: 'tien_mat',
  do_da_pha: null, nguoi_xin: 'lan', xin_luc: LUC, cho_phut: 3, con_phut: 7, ly_do: 'Khách đổi ý', nguoi_duyet_chon: 'ha', trang_thai: 'cho', duoc_duyet: true,
  ten_gui: 'Lan', ten_chon: 'Quản lý Hà' };   // lượt 3 (F2B): /viec/hop trả kèm tên hiển thị người gửi + người được chọn
/** Hộp Cần duyệt theo trạng thái cảnh: đã duyệt phiếu / yêu cầu thì rời "chờ"; yêu cầu đã duyệt vào "Đã xử lý hôm nay". */
const hopGia = (canh) => ({
  cho: canh.daDuyetHuy ? [] : [YC_HUY],
  phieu_kho: canh.daDuyetKho ? [] : [{ ...PHIEU_HA, cho_phut: 6, can_chu_quan: false, duoc_duyet: true, ten_gui: 'Lan', ten_chon: 'Quản lý Hà' }],
  viec_kiem: [],
  da_xu_ly: canh.daDuyetHuy ? [{ ...YC_HUY, trang_thai: 'duyet', nguoi_xu_ly: canh.ai, xu_ly_luc: DUYET_LUC, lenh: null }] : [],
});
const phieuGia = (canh) => (canh.daDuyetKho ? { ...PHIEU_HA, trang_thai: 'da_duyet', nguoi_duyet: canh.ai, duyet_luc: DUYET_LUC } : PHIEU_HA);

const phieuDayDu = (canh) => ({ phieu: phieuGia(canh), dong: [{ id: 1, ten: 'Mật ong rừng', loai: 'phat_sinh', luong_hien: 150, so_luong: -150, don_vi: 'g',
  don_gia: 300 }], theo_mon: [], tong: [], anh: [] });

function bangGia(canh) {
  const nv = NGUOI[canh.ai];
  return [
    ['GET', /^\/auth\/me$/, () => [200, { user: nv, permissions: canh.quyen || {} }]],
    ['GET', /^\/settings$/, () => [200, { data: {} }]],
    ['GET', /^\/viec\/nguoi-duyet/, () => [200, DS_DUYET]],
    ['GET', /^\/viec\/tom-tat/, () => [200, canh.hop ? { so: 2, cho_ids: canh.daDuyetHuy ? [] : [9], cho_loai: { 9: 'huy_hoan_ngoai_may' },
      phieu_ids: canh.daDuyetKho ? [] : [41], de_biet: [], ket_qua: [], am: {}, im: {}, cach_lam: {} } : { so: 0, cho_ids: [], phieu_ids: [] }]],
    ['GET', /^\/viec\/hop$/, () => [200, hopGia(canh)]],
    ['POST', /^\/viec\/yeu-cau\/9\/duyet$/, () => { canh.daDuyetHuy = true; return [200, { ok: true, hoan: { tien_mat: 65000, chuyen_khoan: 0 } }]; }],
    ['POST', /^\/kho\/phieu\/41\/duyet$/, (u, than) => {   // lượt 3 (F2A): máy chủ đòi PIN (chủ quán: pin · quản lý: pin_duyet); trả lại cả phiếu (traPhieu)
      if (!(canh.ai === 'chu' ? than?.pin : than?.pin_duyet)) return [400, { error: 'PIN duyệt không đúng', code: 'PIN_DUYET_SAI' }];
      canh.daDuyetKho = true; return [200, phieuDayDu(canh)];
    }],
    ['GET', /^\/kho\/dien-bien\/so$/, () => [200, { chua_xem: 0 }]],
    ['GET', /^\/viec\/cai-dat$/, () => [200, { cai_dat: {} }]],
    ['GET', /^\/kho\/phat-sinh\/goi-y/, () => [200, { muc: [{ nguyen_lieu_id: 9, ten: 'Mật ong rừng', con: 1200, he_so_doi: 1, don_vi: 'g', nhom_id: 1 },
      { nguyen_lieu_id: 10, ten: 'Gừng tươi', con: 800, he_so_doi: 1, don_vi: 'g', nhom_id: 1 }], nhom: [] }]],
    ['POST', /^\/kho\/phieu-phat-sinh$/, (u, than) => (than?.nguoi_duyet ? [200, { phieu: { id: 42 } }]
      : [409, { error: 'Chọn người duyệt phiếu này', code: 'CAN_CHON_NGUOI_DUYET' }])],
    ['GET', /^\/kho\/phieu\/41$/, () => [200, phieuDayDu(canh)]],
    ['GET', /^\/kho\/phieu(\?|$)/, () => [200, { phieu: [phieuGia(canh)] }]],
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
  await pg.addInitScript((ai) => {
    localStorage.setItem('pos_token', 'gia');
    // lượt 2: máy này đã "thấy" tập rỗng → id 9 (huỷ) + 41 (phiếu) là MỚI → dải "Cần duyệt: n yêu cầu mới" hiện như khi yêu cầu vừa tới
    localStorage.setItem(`viec_da_thay:${ai}`, '[]');
    localStorage.setItem(`viec_phieu_da_thay:${ai}`, '[]');
  }, canh.ai);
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

// ── Lượt 2: phía người được chọn duyệt ──
async function hopCanDuyet(pg) {
  await pg.goto(`${MAY}/viec?tab=can-duyet`);
  await pg.getByText('Phiếu xử lý phát sinh PS-0041').first().waitFor({ timeout: 5000 });
  await pg.getByText(/Cần duyệt: \d+ yêu cầu mới/).first().waitFor({ timeout: 5000 });
  await pg.waitForTimeout(400);
}
const theCua = (pg, chu) => pg.locator('.viec-the').filter({ hasText: chu });
async function kho1(pg) { await hopCanDuyet(pg); }   // Hà: dải "Cần duyệt" + thẻ phiếu PS-0041 ở Việc › Cần duyệt
async function kho2(pg) {   // Hà bấm "Mở phiếu" → màn phiếu có Duyệt / Từ chối
  await hopCanDuyet(pg);
  await theCua(pg, 'PS-0041').getByRole('button', { name: /Mở phiếu/ }).click();
  await pg.getByRole('button', { name: 'Duyệt', exact: true }).first().waitFor({ timeout: 5000 });
  await pg.waitForTimeout(400);
}
async function kho2b(pg) {   // lượt 3 (F2A): Hà bấm Duyệt trên màn phiếu → hộp hỏi PIN duyệt (chưa duyệt gì)
  await kho2(pg);
  await pg.getByRole('button', { name: 'Duyệt', exact: true }).first().click();
  await pg.getByRole('dialog').waitFor({ timeout: 5000 });
  await pg.waitForTimeout(300);
}
async function kho3(pg) {   // Hà gõ PIN duyệt → kết quả "Đã duyệt", dòng "Duyệt: ha · giờ"
  await kho2b(pg);
  await pg.getByLabel('PIN duyệt (6 số)').fill('246810');
  await pg.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await pg.getByText(/Duyệt: ha/).first().waitFor({ timeout: 5000 });
  await pg.waitForTimeout(600);
}
async function kho4(pg) {   // lượt 3 (F2A): Hà bấm Duyệt ngay trên thẻ Cần duyệt → cùng hộp PIN duyệt
  await hopCanDuyet(pg);
  await theCua(pg, 'PS-0041').getByRole('button', { name: 'Duyệt', exact: true }).click();
  await pg.getByRole('dialog').waitFor({ timeout: 5000 });
  await pg.waitForTimeout(300);
}
async function huy1(pg) {   // Hà: thẻ "Huỷ đơn ORD-1224-077" ở Việc › Cần duyệt
  await hopCanDuyet(pg);
  await theCua(pg, 'Huỷ đơn ORD-1224-077').first().scrollIntoViewIfNeeded();
}
async function huy2(pg) {   // Hà bấm Duyệt → hộp PIN duyệt
  await hopCanDuyet(pg);
  await theCua(pg, 'Huỷ đơn ORD-1224-077').getByRole('button', { name: /Duyệt/ }).click();
  await pg.getByRole('dialog').waitFor({ timeout: 5000 });
  await pg.waitForTimeout(300);
}
async function huy3(pg) {   // Hà gõ PIN duyệt → kết quả: thông báo + "Đã xử lý hôm nay"
  await huy2(pg);
  await pg.getByLabel('PIN duyệt (6 số)').fill('246810');
  await pg.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await pg.getByText('Đã xử lý hôm nay').first().waitFor({ timeout: 5000 });
  await pg.waitForTimeout(600);
}
async function chu1(pg) { await hopCanDuyet(pg); }   // chủ quán: cùng hai yêu cầu gửi Hà — vẫn thấy, có nút Duyệt
async function chu3(pg) {   // lượt 3 (F2A): chủ quán bấm Duyệt phiếu kho gửi Hà → hộp PIN chủ quán
  await hopCanDuyet(pg);
  await theCua(pg, 'PS-0041').getByRole('button', { name: 'Duyệt', exact: true }).click();
  await pg.getByRole('dialog').waitFor({ timeout: 5000 });
  await pg.waitForTimeout(300);
}
async function chu2(pg) {   // chủ quán bấm Duyệt yêu cầu huỷ → hộp PIN chủ quán
  await hopCanDuyet(pg);
  await theCua(pg, 'Huỷ đơn ORD-1224-077').getByRole('button', { name: /Duyệt/ }).click();
  await pg.getByRole('dialog').waitFor({ timeout: 5000 });
  await pg.waitForTimeout(300);
}

const CANH = [
  ['kho_gui_ai_duyet', canh1, { ai: 'lan' }],
  ['huy_don_gui_duyet', canh2, { ai: 'lan', quyen: { cancel_order: true } }],
  ['xem_phieu_nguoi_khac', canh3, { ai: 'minh' }],
  ['duyet_kho_1_thay_yeu_cau', kho1, { ai: 'ha', hop: true }],
  ['duyet_kho_2_mo_phieu', kho2, { ai: 'ha', hop: true }],
  ['duyet_kho_2b_hoi_pin', kho2b, { ai: 'ha', hop: true }],
  ['duyet_kho_3_ket_qua', kho3, { ai: 'ha', hop: true }],
  ['duyet_kho_4_hoi_pin_the', kho4, { ai: 'ha', hop: true }],
  ['duyet_huy_1_thay_yeu_cau', huy1, { ai: 'ha', hop: true, quyen: { cancel_order: true } }],
  ['duyet_huy_2_hoi_pin', huy2, { ai: 'ha', hop: true, quyen: { cancel_order: true } }],
  ['duyet_huy_3_ket_qua', huy3, { ai: 'ha', hop: true, quyen: { cancel_order: true } }],
  ['chu_quan_van_thay', chu1, { ai: 'chu', hop: true }],
  ['chu_quan_hoi_pin', chu2, { ai: 'chu', hop: true }],
  ['chu_quan_hoi_pin_kho', chu3, { ai: 'chu', hop: true }],
];
const CHI = (process.argv.find((a) => a.startsWith('--canh=')) || '').slice('--canh='.length).split(',').filter(Boolean);

async function main() {
  const { chromium } = require('playwright');
  const trinh = await chromium.launch();
  const chuaCo = new Set();
  const kq = [];
  if (!DO) fs.mkdirSync(RA, { recursive: true });
  for (const [ten, lam, vai] of CANH.filter(([t]) => !CHI.length || CHI.some((c) => t.startsWith(c)))) {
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
