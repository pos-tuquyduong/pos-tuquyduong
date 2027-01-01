#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ QUYEN-RA-1 — "Ai được làm gì": MỘT nguồn danh sách quyền, tách quyền hai nghĩa, nút / màn khớp cổng máy chủ
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có server/utils/danhSachQuyen.js, bước 069, khoá sua_khach / sua_mon_gia; nút gác sai quyền). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_QUYENRA1.js   [--goc <thư mục gốc của bản sao: có server/ + client/src/>]
 *  (viec/QUYEN-RA-1/dot_bien.py chạy trên bản sao; thư viện luôn lấy ở kho thật.)
 *
 *  [T] tĩnh (A7, A6): khoá máy chủ / màn ⊆ danh sách ∪ NGOAI_LE; mỗi ô có ≥ 1 chỗ máy chủ kiểm; số chỗ đổi khoá so BẰNG; chỗ màn dùng 5 khoá so BẰNG.
 *  [G] máy chủ thật trên kho SQLite TẠM (A2–A5, K5): GET danh sách; kho mới = mac_dinh; bước 069 × 4 cấu hình × 2 vai; cổng từng đường (required_permission).
 *  [V] dựng màn THẬT bằng esbuild (hook tối giản, không gọi máy chủ) — khoá NHÁNH VẼ, không chỉ dò chuỗi: Cài đặt (Ai được làm gì, Sao lưu, Tài khoản,
 *      không thẻ nào, Hạng, Điểm & quà), Kho › Món & công thức, Định mức.
 *  So HTTP status + `code` / `required_permission`, không dò lời báo (E12). Mỗi ca chặn chỉ vi phạm ĐÚNG một phép (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const KHO = path.join(__dirname, '..');   // thư viện (node_modules) luôn ở kho thật
const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : KHO;
const SV = path.join(GOC, 'server');
const SRC = path.join(GOC, 'client', 'src');

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const js = (x) => JSON.stringify(x);
const bang = (a, b) => js(a) === js(b);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, `${e.message} @ ${String(e.stack).split('\n')[1] || ''}`.trim()); } };

// ── Danh sách CHỐT (chủ quán duyệt 06.12; + gui_thong_bao_khach — THONG-BAO-KM-1, chủ quán duyệt 10.12) — viết tay, KHÔNG đọc từ danhSachQuyen.js (đọc từ đó thì bỏ một quyền vẫn xanh) ──
const NHOM_CHOT = ['Bán hàng & đơn', 'Khách & thẻ', 'Tiền & ví', 'Khuyến mãi', 'Món & giá', 'Kho', 'App khách hàng', 'Báo cáo & sao lưu', 'Nhân viên & cài đặt'];
const KHOA_CHOT = ['cancel_order', 'approve_refund', 'manage_orders', 'sua_khach', 'sua_ngay_sinh', 'cap_hang', 'xoa_pin_khach', 'tang_tay', 'topup_balance', 'adjust_balance',
  'xac_nhan_ck_tay', 'refund_package', 'manage_products', 'manage_promotions', 'sua_mon_gia', 'kho_sua_nguyen_lieu', 'kho_chinh_tay', 'kho_xuat_khong_duyet',
  'nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap', 'gui_thong_bao_khach', 'view_reports', 'export_data', 'manage_users', 'sua_chu_khach',   // sua_chu_khach: phiếu CHU-KHACH-1 K4; gui_thong_bao_khach: THONG-BAO-KM-1
  // QUYEN-THEM-1 luật 4 (chủ quán duyệt 23.12): bỏ ô manage_permissions — "Ai được làm gì" chỉ chủ quán (dòng chữ CHI_CHU_QUAN nhóm Nhân viên & cài đặt)
  'xem_nhat_ky_cai_dat',   // NHATKY-CAIDAT-1 (chủ quán duyệt 10.12): xem nhật ký Cài đặt, mặc định tắt
  'manage_settings'];
const CHI_CHU_SO = 7;   // dòng chữ "chỉ chủ quán": đơn · khoá tài khoản khách (KHOA-KH-1) · tiền · kho · app · sao lưu · cài đặt
const NAM_MOI = ['refund_package', 'xac_nhan_ck_tay', 'xoa_pin_khach', 'cap_hang', 'sua_ngay_sinh'];   // A3
const O_CHET = ['view_all_orders', 'import_data', 'view_customer_balance'];   // A4 (+ Q2 b)
// màn ngoài Phạm vi còn đọc khoá đã bỏ ô (Q2 b) — Phát hiện trong trang_thai.md: dòng CSDL giữ nhưng giá trị trên kho chạy CHƯA kiểm (= 0 thì ẩn cả khung Ví)
const NGOAI_LE_CLIENT = { view_customer_balance: ['components/ViKhach.jsx'] };
// Chỗ màn dùng 5 khoá theo dõi: file → { khoá: số lần } (so BẰNG — một nút quên đổi / đổi nhầm hiện ngay)
const CHO_MAN = {
  'App.jsx': { manage_settings: 1, sua_khach: 1 },
  'components/TheKhach.jsx': { sua_khach: 1 },   // SO-DIA-CHI-1: thẻ khách gọn — nút Sửa / Thêm địa chỉ
  'pages/CaiDat/MauVoucher.jsx': { manage_promotions: 1, manage_settings: 1 },
  'pages/CaiDat/NhomGiaBan.jsx': { manage_settings: 1 },
  'pages/CaiDat/TichDiem.jsx': { manage_promotions: 1 },
  'pages/CaiDat/ToppingToiDa.jsx': { manage_settings: 1 },
  'pages/CaiDat/theCaiDat.js': { manage_promotions: 4, manage_settings: 8, manage_users: 1, sua_khach: 1 },   // GIAM-DOT-1: + thẻ dotGiam
  'pages/Customers.jsx': { sua_khach: 2 },
  'pages/Kho/DanhSachMon.jsx': { sua_mon_gia: 1 },
  'pages/Kho/DinhMuc.jsx': { sua_mon_gia: 1 },
  'pages/Kho/SanPham.jsx': { manage_settings: 1, sua_mon_gia: 1 },   // ghép main: XOA-MON-1 nút Xoá món (manage_settings)
  'pages/Kho/mucKho.js': { manage_settings: 1, sua_mon_gia: 1 },   // KHO-GON-3: quyền từng mục của màn Kho ở một chỗ (trước: index.jsx + CaiDatKho.jsx)
  'pages/QuanLy/QuanLy.jsx': { manage_settings: 1 },
  'pages/QuanLy/menu.js': { manage_promotions: 4, manage_settings: 9, manage_users: 1 },   // GIAM-DOT-1: + nút Đợt giảm giá; CAI-DAT-GON-1: + nút Trạm in
  'pages/Settings.jsx': { manage_promotions: 2, manage_settings: 5 },   // vòng sửa 4: +2 dòng chữ "Nút Lưu phần này cần thêm quyền…"
};
const THEO_DOI = ['manage_users', 'manage_settings', 'sua_khach', 'sua_mon_gia', 'manage_promotions'];

const cayFile = (thu, loc) => {
  const ra = [];
  const di = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') di(p); } else if (loc(p)) ra.push(p); } };
  if (fs.existsSync(thu)) di(thu);
  return ra.sort();
};
const boChuThich = (s) => s.replace(/(^|[^\w'"`])\/\*[\s\S]*?\*\//g, '$1')   // "image/*" trong accept= không phải chú thích (ghép main: SanPham.jsx có {/* … */} phía sau)
  .replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');

async function main() {
  let DS = null;
  try { DS = require(path.join(SV, 'utils', 'danhSachQuyen.js')); } catch (e) { /* gốc: chưa có */ }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T1] server/utils/danhSachQuyen.js — MỘT nguồn (A2, A3, A4)');
  k('T1a tải được, xuất NHOM · QUYEN · CHI_CHU_QUAN · NGOAI_LE', !!DS && Array.isArray(DS.QUYEN) && Array.isArray(DS.NHOM) && Array.isArray(DS.CHI_CHU_QUAN) && Array.isArray(DS.NGOAI_LE), DS ? Object.keys(DS).join(',') : 'không có tệp');
  const Q = DS?.QUYEN || [], N = DS?.NHOM || [], CC = DS?.CHI_CHU_QUAN || [], NL = DS?.NGOAI_LE || [];
  k('T1b 9 nhóm tiếng Việt đúng thứ tự (so BẰNG)', bang(N, NHOM_CHOT), js(N));
  k('T1c khoá ô so BẰNG danh sách chốt (26 — QUYEN-THEM-1 bỏ manage_permissions, đúng thứ tự nhóm): có 5 ô A3, không ô chết A4', bang(Q.map((x) => x.key), KHOA_CHOT), js(Q.map((x) => x.key)));
  k('T1d 5 ô còn thiếu (A3) có mặt', NAM_MOI.every((x) => Q.some((q) => q.key === x)));
  k('T1e ô chết view_all_orders, import_data, view_customer_balance KHÔNG còn ô', O_CHET.every((x) => !Q.some((q) => q.key === x) && !CC.some((q) => q.key === x)));
  const loiDong = Q.filter((x) => !N.includes(x.nhom) || !String(x.ten || '').trim() || !String(x.mo_ta || '').trim()
    || ![0, 1].includes(x.mac_dinh?.manager) || ![0, 1].includes(x.mac_dinh?.staff) || /\b(Owner|Manager|Staff|Export|Import|admin)\b/i.test(x.ten + ' ' + x.mo_ta)).map((x) => x.key);
  k('T1f mỗi ô: nhóm ∈ 9 nhóm, có tên + mô tả (tiếng Việt, không Owner / Manager / Staff / Export / Import / admin), mac_dinh 0 | 1 cho 2 vai', Q.length > 0 && !loiDong.length, js(loiDong));
  k('T1g dòng chỉ-chủ-quán: có key, nhóm ∈ 9 nhóm, chữ có "chỉ chủ quán"; dòng Kho giữ NGUYÊN chữ (bài S21c)', CC.length === CHI_CHU_SO && CC.every((x) => x.key && N.includes(x.nhom) && /chỉ chủ quán/.test(x.ten))
    && CC.some((x) => x.key === 'kho_chi_chu_quan' && x.nhom === 'Kho' && x.ten === 'Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán'), js(CC.map((x) => x.key)));
  k('T1h NGOAI_LE = [chi_chu_quan] (so BẰNG)', bang(NL, ['chi_chu_quan']), js(NL));
  k('T1i khoá không trùng (ô + dòng chữ)', new Set([...Q, ...CC].map((x) => x.key)).size === Q.length + CC.length);
  // soát lần 2: mô tả viết từ grep MỌI chỗ màn dùng khoá (A2 "cho làm gì, ở màn nào") — mỗi việc dưới đây là một hasPermission('<khoá>') thật
  const moTaO = (key) => (Q.find((x) => x.key === key) || {}).mo_ta || '';
  const tenCaiDat = (Q.find((x) => x.key === 'manage_settings') || {}).ten || '?';
  const VIEC_CAI_DAT = ['Voucher KH mới', 'In phiếu kho', 'topping tối đa', 'Điểm thưởng', 'Hạng', 'Mẫu voucher', 'Cổng QR'];   // NhomGiaBan · Kho/mucKho · ToppingToiDa · Settings ×2 · MauVoucher · QuanLy
  k('T1j mô tả manage_settings nhắc mọi việc màn gác bằng nó (Kho › Giá bán cột Voucher KH mới, In phiếu kho, topping tối đa, nút Lưu Điểm thưởng / Hạng / Mẫu voucher, Cổng QR)',
    VIEC_CAI_DAT.every((v) => moTaO('manage_settings').includes(v)), js(VIEC_CAI_DAT.filter((v) => !moTaO('manage_settings').includes(v))));
  k('T1k mô tả sua_mon_gia nói cột "Voucher KH mới" ở Giá bán cần thêm ô "' + tenCaiDat + '" (một nút khoá theo khoá khác)',
    /Voucher KH mới/.test(moTaO('sua_mon_gia')) && moTaO('sua_mon_gia').includes(tenCaiDat), moTaO('sua_mon_gia'));
  // soát lần 3 (vòng sửa 4): mô tả SAI so với code — mỗi ca một ô, đọc từ code thật
  k('T1l cap_hang: cấp / thu hồi hạng "chỉ cấp", mỗi lần cần PIN chủ quán (membership.js docYeuCau + kiemPinChuQuan); không viết cứng tên hạng',
    /chỉ cấp/.test(moTaO('cap_hang')) && /PIN chủ quán/.test(moTaO('cap_hang')) && !/Kim Cương|Vàng|Bạch Kim/.test(moTaO('cap_hang')), moTaO('cap_hang'));
  k('T1m sua_mon_gia: % lệch ở Kho › Mức cần giữ; Nhân viên được tick vẫn không mở được Món bán, Cài đặt kho (mucKho.quyenTrongKho)',
    /Kho › Mức cần giữ \(% lệch\)/.test(moTaO('sua_mon_gia')) && /Nhân viên được tick không mở được Món bán và Cài đặt kho/.test(moTaO('sua_mon_gia')), moTaO('sua_mon_gia'));
  k('T1n topup_balance: Nạp tay chỉ chủ quán (ViKhach.jsx nút theo vai owner); ô tick mở nhập mã gift card',
    /Nạp tay: chỉ chủ quán/.test(moTaO('topup_balance')) && /gift card/.test(moTaO('topup_balance')), moTaO('topup_balance'));
  k('T1o manage_promotions nói nút Lưu Điểm thưởng / Hạng / Mẫu voucher cần thêm ô "' + tenCaiDat + '" (phụ thuộc ghi CẢ hai phía)',
    moTaO('manage_promotions').includes(tenCaiDat), moTaO('manage_promotions'));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T2] Khoá chống quên (A7): máy chủ dùng ⊆ danh sách ∪ NGOAI_LE; mỗi ô có chỗ máy chủ kiểm');
  const tepSv = cayFile(SV, (p) => p.endsWith('.js') && !p.includes(`${path.sep}nang_cap${path.sep}`) && !p.endsWith(`${path.sep}database.js`)
    && !p.endsWith(path.join('utils', 'danhSachQuyen.js')));
  const choSv = {};   // khoá → [file:dòng]
  const ghiCho = (bangCho, key, f, s, i) => { (bangCho[key] = bangCho[key] || []).push(`${path.relative(GOC, f)}:${s.slice(0, i).split('\n').length}`); };
  for (const f of tepSv) {
    const s = boChuThich(fs.readFileSync(f, 'utf8'));
    for (const m of s.matchAll(/(?:checkPermission|canQuyen)\(\s*['"]([a-z_]+)['"]\s*\)/g)) ghiCho(choSv, m[1], f, s, m.index);
    for (const m of s.matchAll(/permission\s*=\s*'([a-z_]+)'/g)) ghiCho(choSv, m[1], f, s, m.index);
    if (f.endsWith(path.join('kho', 'quyenKho.js'))) for (const m of s.matchAll(/=\s*'(kho_[a-z_]+)'/g)) ghiCho(choSv, m[1], f, s, m.index);
  }
  const hopLe = new Set([...Q.map((x) => x.key), ...NL]);
  const la1 = Object.keys(choSv).filter((x) => !hopLe.has(x));
  k('T2a mọi khoá máy chủ kiểm (checkPermission / canQuyen / permission = \'…\' / quyenKho) có trong danh sách hoặc NGOAI_LE', Q.length > 0 && !la1.length, js(la1.map((x) => `${x} @ ${choSv[x][0]}`)));
  const chet = Q.map((x) => x.key).filter((x) => !choSv[x]);
  k('T2b mọi ô có ≥ 1 chỗ máy chủ kiểm (không ô chết)', Q.length > 0 && !chet.length, js(chet));
  const dem = (key) => (choSv[key] || []).filter((c) => !/quyenKho\.js/.test(c)).length;
  k('T2c sua_khach: đúng 8 chỗ (customers-v2 × 5 — SO-DIA-CHI-1 thêm POST / PUT sổ địa chỉ, packages × 3) — so BẰNG', dem('sua_khach') === 8 && (choSv.sua_khach || []).filter((c) => /customers-v2\.js/.test(c)).length === 5
    && (choSv.sua_khach || []).filter((c) => /packages\.js/.test(c)).length === 3, js(choSv.sua_khach));
  k('T2d sua_mon_gia: đúng 16 chỗ (products × 14, kho/duong × 1, kho/duongThe × 1) — so BẰNG', dem('sua_mon_gia') === 16 && (choSv.sua_mon_gia || []).filter((c) => /routes[/\\]products\.js/.test(c)).length === 14
    && (choSv.sua_mon_gia || []).filter((c) => /kho[/\\]duong\.js/.test(c)).length === 1 && (choSv.sua_mon_gia || []).filter((c) => /kho[/\\]duongThe\.js/.test(c)).length === 1, js(choSv.sua_mon_gia));
  const dongPr = boChuThich(fs.readFileSync(path.join(__dirname, '..', 'server', 'routes', 'products.js'), 'utf8')).split('\n');   // cùng cách đánh số dòng với choSv
  const soDongXoa = dongPr.findIndex((d) => /^const viecMon = /.test(d)) + 1;   // ghép main XOA-MON-1: viecMon (POST /:id/xoa · /:id/khoi-phuc) giữ manage_settings — ngoại lệ ĐÚNG MỘT dòng
  const XOA_MON_GIU = new RegExp(`products\\.js:${soDongXoa}$`);
  k('T2e manage_settings không còn ở products.js / kho/duong.js / kho/duongThe.js; manage_users không còn ở customers-v2.js / packages.js',
    !(choSv.manage_settings || []).filter((c) => !XOA_MON_GIU.test(c)).some((c) => /routes[/\\]products\.js|kho[/\\]duong(The)?\.js/.test(c)) && !(choSv.manage_users || []).some((c) => /customers-v2\.js|packages\.js/.test(c)),
    js([...(choSv.manage_settings || []), ...(choSv.manage_users || [])].filter((c) => /products\.js|kho[/\\]duong|customers-v2|packages/.test(c))));

  // ═════════════════════════════════════════════════════════════════════════
  muc('[T3] Màn quầy (A6): khoá màn dùng ⊆ danh sách; chỗ dùng 5 khoá so BẰNG danh sách chốt');
  const tepCl = cayFile(SRC, (p) => /\.(js|jsx)$/.test(p));
  const vuTru = new Set([...KHOA_CHOT, ...O_CHET, 'chi_chu_quan']);
  const choCl = {};   // file → { khoá: n }
  const la2 = [];
  for (const f of tepCl) {
    const s = boChuThich(fs.readFileSync(f, 'utf8'));
    const ten = path.relative(SRC, f).split(path.sep).join('/');
    for (const m of s.matchAll(/['"]([a-z_]+)['"]/g)) {
      if (!vuTru.has(m[1])) continue;
      if (THEO_DOI.includes(m[1])) { choCl[ten] = choCl[ten] || {}; choCl[ten][m[1]] = (choCl[ten][m[1]] || 0) + 1; }
      if (!hopLe.has(m[1]) && !(NGOAI_LE_CLIENT[m[1]] || []).includes(ten)) la2.push(`${ten}: ${m[1]}`);
    }
  }
  k('T3a mọi khoá màn dùng có trong danh sách / NGOAI_LE (ngoại lệ có tên: view_customer_balance ở ViKhach.jsx)', Q.length > 0 && !la2.length, js(la2));
  const sapXep = (o) => Object.fromEntries(Object.keys(o).sort().map((f) => [f, Object.fromEntries(Object.keys(o[f]).sort().map((x) => [x, o[f][x]]))]));
  const lech = [...new Set([...Object.keys(CHO_MAN), ...Object.keys(choCl)])].filter((f) => !bang(sapXep({ a: CHO_MAN[f] || {} }), sapXep({ a: choCl[f] || {} })))
    .map((f) => `${f}: chốt ${js(CHO_MAN[f] || {})} · thật ${js(choCl[f] || {})}`);
  k('T3b chỗ màn dùng manage_users / manage_settings / sua_khach / sua_mon_gia / manage_promotions so BẰNG danh sách chốt (file × khoá × số lần)', !lech.length, lech.join(' | '));
  const the = doc('client', 'src', 'pages', 'CaiDat', 'theCaiDat.js'), menu = doc('client', 'src', 'pages', 'QuanLy', 'menu.js');
  k('T3c thẻ: packages = sua_khach (L21), loyalty = manage_promotions (Q5)', /packages: 'sua_khach'/.test(the) && /loyalty: 'manage_promotions'/.test(the));
  k('T3d menu Quản lý: Mã giảm giá = manage_promotions (L1), In bill & tem = manage_settings (L2), Điểm & quà = manage_promotions (Q5)',
    /ten: 'Mã giảm giá', icon: '\w+', to: '\/discount-codes', quyen: 'manage_promotions'/.test(menu) && /ten: 'In bill & tem', icon: '\w+', to: '\/invoice-settings', quyen: 'manage_settings'/.test(menu)
    && /ten: 'Điểm & quà', icon: '\w+', to: '\/settings\?the=loyalty', quyen: 'manage_promotions'/.test(menu));
  const app = doc('client', 'src', 'App.jsx');
  k('T3e App.jsx gác /hom-nay (view_reports), /refunds (approve_refund), /invoice-settings (manage_settings) — L17',
    /path="hom-nay" element=\{<CanQuyen quyen="view_reports"><Reports \/><\/CanQuyen>\}/.test(app)
    && /path="refunds" element=\{<CanQuyen quyen="approve_refund"><Refunds \/><\/CanQuyen>\}/.test(app) && /path="invoice-settings" element=\{<CanQuyen quyen="manage_settings"><InvoiceSettings \/><\/CanQuyen>\}/.test(app)
    && /return \[\]\.concat\(quyen\)\.some\(\(q\) => hasPermission\(q\)\) \? children : <Navigate to="\/" replace \/>;/.test(app));
  // soát lần 1: thẻ Gói SP của Báo cáo là lối vào của người giữ thẻ Gói (sua_khach) và người kết thúc gói (refund_package) — gác /reports chỉ view_reports chặn nhầm (K5)
  k('T3e2 App.jsx gác /reports bằng ĐÚNG ba khoá: view_reports · sua_khach · refund_package (một trong ba là vào)',
    /path="reports" element=\{<CanQuyen quyen=\{QUYEN_BAO_CAO\}><Reports \/><\/CanQuyen>\}/.test(app)
    && /const QUYEN_BAO_CAO = \['view_reports', 'sua_khach', 'refund_package'\];/.test(app));
  const kh = doc('client', 'src', 'pages', 'Customers.jsx'), dh = doc('client', 'src', 'pages', 'Orders.jsx'), gh = doc('client', 'src', 'pages', 'CaiDat', 'GiaoHang.jsx');
  const mv = doc('client', 'src', 'pages', 'CaiDat', 'MauVoucher.jsx'), sp = doc('client', 'src', 'pages', 'Kho', 'SanPham.jsx'), tm = doc('client', 'src', 'pages', 'Kho', 'ToppingMon.jsx');
  // KHACH-TQ-1: "Lưu thay đổi" (chỉ lưu ghi chú) đổi chữ thành "Lưu ghi chú"
  k('T3f Khách: hồ sơ + nút "Lưu ghi chú" gác sua_khach (L4)', /coQuyenSua=\{hasPermission\('sua_khach'\)\}/.test(kh) && /\{hasPermission\('sua_khach'\) && <button[^\n]*handleSaveDetail[^\n]*'Lưu ghi chú'/.test(kh));
  // HUY-LIEN-2: điều kiện gom vào MỘT biến coQuyenSuCo (nút ở chi tiết + lối "Xử lý sự cố →" của hộp Huỷ đơn) — phép soi biểu thức của biến + nút dùng biến
  k('T3g Đơn hàng: nút "Xử lý sự cố" đòi vai quản lý VÀ manage_orders như POST /damages (L6)', /const coQuyenSuCo = \(user\?\.role === 'owner' \|\| user\?\.role === 'manager'\) && hasPermission\('manage_orders'\);/.test(dh)
    && /&& coQuyenSuCo && \(\s*<button onClick=\{\(\) => openDamageModal/.test(dh));
  k('T3h Giao hàng: ô + nút "Lưu địa chỉ" chỉ chủ / quản lý (L7)', /const quanLy = \['owner', 'manager'\]\.includes\(user\?\.role\);/.test(gh) && /\{quanLy \? <>[\s\S]{0,400}Lưu địa chỉ[\s\S]{0,600}<\/> : /.test(gh));
  k('T3i Mẫu voucher: hai ô lưu qua PUT /settings gác manage_settings (L13)', /const duocLuuCaiDat = duocSua && hasPermission\('manage_settings'\)/.test(mv) && /disabled=\{!duocLuuCaiDat\} \/>\s*\{duocLuuCaiDat && <button[^\n]*luuToiDa/.test(mv)
    && /luuMauKM\(e\.target\.value\)\} disabled=\{!duocLuuCaiDat\}/.test(mv));
  k('T3j Kho › sửa món: trạng thái, ảnh, "+ Tạo nhóm mới", thanh Lưu, chép nhóm topping gác sua_mon_gia (L5)', /const duocSua = hasPermission\('sua_mon_gia'\)/.test(sp)
    && /\{duocSua \? <DongTrangThai /.test(sp) && /\{duocSua && \(sp \? <AnhMonSua /.test(sp) && /\{duocSua && <option value="__moi">/.test(sp) && /\{duocSua && <ThanhLuu id="kho-mon"/.test(sp)
    && /duocSua=\{duocSua\}\n/.test(sp) && /\{spId && tenNhom && duocSua && \(/.test(tm));

  // ═════════════════════════════════════════════════════════════════════════
  // [G] máy chủ thật — kho TẠM
  const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_quyenra1_'));
  const FILE_KHO = path.join(THU_MUC, 'kho.db');
  const duongKN = require.resolve(path.join(SV, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
  const KHOA_NV = 'thu_quyenra1_nv_' + Date.now();
  process.env.JWT_SECRET = KHOA_NV;
  imLang();
  const express = require(path.join(KHO, 'node_modules', 'express'));
  const jwt = require(path.join(KHO, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(SV, 'database.js'));
  const { getNow } = require(path.join(SV, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(SV, 'routes', f);
  const app2 = express();
  app2.use(express.json());
  app2.use('/api/pos/users', require(R('users.js')));
  app2.use('/api/pos/v2/customers', require(R('customers-v2.js')));
  app2.use('/api/pos/customers', require(R('customers.js')));
  app2.use('/api/pos/packages', require(R('packages.js')));
  app2.use('/api/pos/products', require(R('products.js')));
  app2.use('/api/pos/product-groups', require(R('product-groups.js')));
  app2.use('/api/pos/loyalty', require(R('loyalty.js')));
  app2.use('/api/pos/settings', require(R('settings.js')));
  app2.use('/api/pos/kho', require(path.join(SV, 'kho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app2.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();

  // Kho MỚI: đọc trước khi bài đổi gì (A5 — mặc định đo được = mac_dinh của danh sách)
  const dongMoi = await db.query("SELECT role, permission, allowed FROM pos_permissions WHERE role IN ('manager', 'staff')");
  const giaMoi = (vai, key) => Number(dongMoi.find((d) => d.role === vai && d.permission === key)?.allowed || 0);

  const nhanVien = async (ten, vai) => {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, vai]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkChu = await nhanVien('chu_qr1', 'owner'), tkQl = await nhanVien('ql_qr1', 'manager'), tkNv = await nhanVien('nv_qr1', 'staff');
  const choQuyen = (vai, quyen, duoc) => db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`, [vai, quyen, duoc, getNow()]);
  const goi = async (method, url, body, tk) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.required_permission ? ' · ' + r.j.required_permission : ''}`;

  muc('[G1] GET /users/permissions trả từ danh sách (A2, A3, A4)');
  let ap = [];
  await chay('G1', async () => {
    await choQuyen('manager', 'refund_package', 1);   // A3: giá trị đang lưu đọc ra đúng
    const r = await goi('GET', '/users/permissions', undefined, tkChu);
    ap = r.j.all_permissions || [];
    const o = ap.filter((p) => !p.chi_chu);
    k('G1a 200; ô (không kể dòng chữ) so BẰNG danh sách chốt, đúng thứ tự nhóm', r.status === 200 && bang(o.map((p) => p.key), KHOA_CHOT), js(o.map((p) => p.key)));
    k('G1b mỗi ô có label (= tên), mo_ta, nhom ∈ 9 nhóm; nhóm đi liền theo đúng thứ tự 9 nhóm', o.length > 0 && o.every((p) => p.label && p.mo_ta && NHOM_CHOT.includes(p.nhom))
      && bang([...new Set(ap.map((p) => p.nhom))], NHOM_CHOT.filter((n) => ap.some((p) => p.nhom === n))) && ap.every((p, i) => i === 0 || NHOM_CHOT.indexOf(p.nhom) >= NHOM_CHOT.indexOf(ap[i - 1].nhom)),
      js(ap.map((p) => p.nhom)));
    k('G1c ô chết view_all_orders / import_data / view_customer_balance không trả; dòng CSDL của chúng GIỮ (không xoá)', !ap.some((p) => O_CHET.includes(p.key))
      && (await db.query(`SELECT DISTINCT permission FROM pos_permissions WHERE permission IN ('view_all_orders', 'import_data', 'view_customer_balance')`)).length === 3);
    k('G1d dòng chỉ-chủ-quán (chi_chu) có trong danh sách, kể cả dòng Kho; không ô tick', ap.some((p) => p.chi_chu && p.key === 'kho_chi_chu_quan') && ap.filter((p) => p.chi_chu).length >= 2);
    k('G1e "—" / "luôn" của kho giữ (nhân viên "—" sửa nguyên liệu + chỉnh tay; quản lý "luôn" xuất không duyệt)', bang(ap.find((p) => p.key === 'kho_sua_nguyen_lieu')?.khong_cho, ['staff'])
      && bang(ap.find((p) => p.key === 'kho_xuat_khong_duyet')?.luon, ['manager']));
    k('G1f A3: giá trị đang lưu của ô mới đọc đúng (quản lý refund_package = true)', r.j.permissions?.manager?.refund_package === true, js(r.j.permissions?.manager));
  });

  muc('[G2] Kho MỚI cài bằng code này: allowed (thiếu dòng = 0) BẰNG mac_dinh cho mọi ô × 2 vai (A5)');
  await chay('G2', async () => {
    const sai = [];
    for (const q of Q) for (const vai of ['manager', 'staff']) if (giaMoi(vai, q.key) !== q.mac_dinh[vai]) sai.push(`${vai}.${q.key}: kho ${giaMoi(vai, q.key)} · danh sách ${q.mac_dinh[vai]}`);
    k('G2a kho mới = mac_dinh (26 × 2)', Q.length > 0 && !sai.length, sai.join(' | '));
    const daChay = await db.queryOne('SELECT ten FROM pos_nang_cap WHERE so = 69');
    k('G2b pos_nang_cap ghi bước 069_tach_quyen', daChay?.ten === '069_tach_quyen', js(daChay));
  });

  muc('[G3] Bước 069 chép quyền cũ cho từng vai — không ai thêm / mất việc (A5)');
  await chay('G3', async () => {
    let buoc = null;
    try { buoc = require(path.join(SV, 'nang_cap', '069_tach_quyen.js')); } catch { /* gốc */ }
    k('G3a có bước server/nang_cap/069_tach_quyen.js', !!buoc?.chay);
    if (!buoc?.chay) return;
    const chay069 = async () => { const tx = await db.beginTransaction(); try { await buoc.chay(tx, { themCot: async () => {} }); await tx.commit(); } catch (e) { await tx.rollback(); throw e; } };
    const giaTri = async (vai, key) => { const d = await db.queryOne('SELECT allowed FROM pos_permissions WHERE role = ? AND permission = ?', [vai, key]); return d ? Number(d.allowed) : null; };
    const xoaMoi = () => db.run("DELETE FROM pos_permissions WHERE permission IN ('sua_khach', 'sua_mon_gia') AND role IN ('manager', 'staff')");
    const CAU_HINH = [['tắt hết', 0, 0], ['bật hết', 1, 1], ['chỉ manage_users', 1, 0], ['chỉ manage_settings', 0, 1]];
    const sai = [];
    for (const [ten, u, s] of CAU_HINH) {
      for (const [vu, vs, vai] of [[u, s, 'manager'], [1 - u, 1 - s, 'staff']]) { await choQuyen(vai, 'manage_users', vu); await choQuyen(vai, 'manage_settings', vs); }
      await xoaMoi();
      await chay069();
      for (const [vu, vs, vai] of [[u, s, 'manager'], [1 - u, 1 - s, 'staff']]) {
        const gk = await giaTri(vai, 'sua_khach'), gm = await giaTri(vai, 'sua_mon_gia');
        if (gk !== vu || gm !== vs) sai.push(`${ten} · ${vai}: sua_khach ${gk} (cần ${vu}), sua_mon_gia ${gm} (cần ${vs})`);
      }
    }
    k('G3b 4 cấu hình × 2 vai (vai kia đảo ngược): sua_khach = manage_users, sua_mon_gia = manage_settings của ĐÚNG vai đó', !sai.length, sai.join(' | '));
    await choQuyen('manager', 'manage_users', 1); await choQuyen('manager', 'manage_settings', 1);
    await xoaMoi(); await chay069();
    await choQuyen('manager', 'sua_khach', 0); await choQuyen('manager', 'sua_mon_gia', 0);   // chủ quán đổi sau nâng cấp
    await chay069();
    k('G3c chạy lại 069 KHÔNG đè giá trị chủ quán đã đổi (INSERT OR IGNORE)', (await giaTri('manager', 'sua_khach')) === 0 && (await giaTri('manager', 'sua_mon_gia')) === 0);
    await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission IN ('manage_settings', 'manage_users')");
    await xoaMoi(); await chay069();
    k('G3d vai KHÔNG có dòng quyền cũ → không sinh dòng mới (vẫn cấm, cùng luật checkPermission)', (await giaTri('staff', 'sua_khach')) === null && (await giaTri('staff', 'sua_mon_gia')) === null);
    k('G3e 069 không đụng dòng khác: chủ quán / dòng cũ còn nguyên', (await giaTri('manager', 'manage_users')) === 1 && (await giaTri('manager', 'manage_settings')) === 1);
  });

  muc('[G4] Cổng từng đường đổi khoá — required_permission đúng (nhân viên không quyền nào)');
  // đặt lại: quản lý / nhân viên tắt hết các khoá đang thử
  for (const vai of ['manager', 'staff']) for (const x of ['sua_khach', 'sua_mon_gia', 'manage_users', 'manage_settings', 'manage_promotions']) await choQuyen(vai, x, 0);
  const DUONG = [
    ['PUT', '/v2/customers/0911111111/address', 'sua_khach'], ['PUT', '/v2/customers/0911111111/discount', 'sua_khach'], ['PUT', '/v2/customers/0911111111/ho-so', 'sua_khach'],
    ['POST', '/packages', 'sua_khach'], ['PUT', '/packages/1', 'sua_khach'], ['DELETE', '/packages/1', 'sua_khach'],
    ['POST', '/products', 'sua_mon_gia'], ['PUT', '/products/1', 'sua_mon_gia'], ['POST', '/products/1/chep-nhom', 'sua_mon_gia'], ['PUT', '/products/price', 'sua_mon_gia'],
    ['PUT', '/products/batch/prices', 'sua_mon_gia'], ['PUT', '/products/thong-tin', 'sua_mon_gia'], ['GET', '/products/nhom/ban-chay', 'sua_mon_gia'], ['POST', '/products/nhom', 'sua_mon_gia'],
    ['PUT', '/products/nhom-thu-tu', 'sua_mon_gia'], ['PUT', '/products/nhom/tea/thu-tu-mon', 'sua_mon_gia'], ['PUT', '/products/nhom/tea', 'sua_mon_gia'], ['DELETE', '/products/nhom/tea', 'sua_mon_gia'],
    ['PUT', '/products/1/anh', 'sua_mon_gia'], ['DELETE', '/products/1/anh', 'sua_mon_gia'],
    ['POST', '/kho/mon', 'sua_mon_gia'], ['PUT', '/kho/mon/1', 'sua_mon_gia'], ['GET', '/kho/mon/1/trang-thai', 'sua_mon_gia'],
    ['GET', '/loyalty/tich-diem', 'manage_promotions'], ['POST', '/settings/logo', 'manage_settings'], ['DELETE', '/settings/logo', 'manage_settings'],
    ['PUT', '/product-groups/khach_moi/members', 'manage_settings'], ['PUT', '/customers/1/discount', 'manage_settings'],
  ];
  await chay('G4', async () => {
    const sai = [];
    for (const [m, u, q] of DUONG) {
      const r = await goi(m, u, m === 'GET' || m === 'DELETE' ? undefined : {}, tkNv);
      if (!(r.status === 403 && r.j.code === 'PERMISSION_DENIED' && r.j.required_permission === q)) sai.push(`${m} ${u}: ${moTa(r)} (cần ${q})`);
    }
    k(`G4a ${DUONG.length} đường: nhân viên không quyền → 403 PERMISSION_DENIED, required_permission đúng khoá mới (6 sua_khach · 17 sua_mon_gia · tích điểm · logo × 2 · 2 đường giữ manage_settings)`, !sai.length, sai.join(' | '));
  });

  muc('[G5] Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca; và khoá cũ KHÔNG còn mở đường mới');
  await chay('G5', async () => {
    const qua = (r) => r.status !== 403 && r.status !== 401;
    await choQuyen('manager', 'sua_khach', 1);
    const a = await goi('PUT', '/v2/customers/0911111111/address', { address: 'x' }, tkQl);
    const g = await goi('POST', '/packages', {}, tkQl);
    k('G5a quản lý có sua_khach: sửa địa chỉ khách + mẫu gói qua cổng (không 401 / 403)', qua(a) && qua(g), `${moTa(a)} · ${moTa(g)}`);
    await choQuyen('manager', 'sua_khach', 0); await choQuyen('manager', 'manage_users', 1);
    const a2 = await goi('PUT', '/v2/customers/0911111111/address', { address: 'x' }, tkQl);
    k('G5b quản lý CHỈ có manage_users (sau nâng cấp, chủ quán tắt sua_khach) → sửa khách 403 sua_khach (hai quyền đã tách)', a2.status === 403 && a2.j.required_permission === 'sua_khach', moTa(a2));
    await choQuyen('manager', 'sua_mon_gia', 1);
    const p = await goi('PUT', '/products/batch/prices', { updates: [] }, tkQl);
    const t = await goi('GET', '/kho/mon/999999/trang-thai', undefined, tkQl);
    const kh = await goi('PUT', '/kho/mon/999999', {}, tkQl);
    k('G5c quản lý có sua_mon_gia: giá hàng loạt, trạng thái món, lưu món (kho) qua cổng', qua(p) && qua(t) && qua(kh), `${moTa(p)} · ${moTa(t)} · ${moTa(kh)}`);
    await choQuyen('manager', 'sua_mon_gia', 0); await choQuyen('manager', 'manage_settings', 1);
    const p2 = await goi('PUT', '/products/batch/prices', { updates: [] }, tkQl);
    const ng = await goi('PUT', '/product-groups/khach_moi/members', { members: [] }, tkQl);
    k('G5d quản lý CHỈ có manage_settings → sửa giá 403 sua_mon_gia; nhóm ưu đãi khách mới VẪN qua (khoá giữ manage_settings)', p2.status === 403 && p2.j.required_permission === 'sua_mon_gia' && qua(ng), `${moTa(p2)} · ${moTa(ng)}`);
    await choQuyen('manager', 'manage_promotions', 1); await choQuyen('manager', 'manage_settings', 0);
    const td = await goi('GET', '/loyalty/tich-diem', undefined, tkQl);
    k('G5e Q5: quản lý có manage_promotions (không manage_settings) XEM được cài đặt tích điểm → 200', td.status === 200, moTa(td));
    const lg0 = await goi('DELETE', '/settings/logo', undefined, tkQl);
    k('G5f logo: quản lý KHÔNG có manage_settings xoá logo → 403 manage_settings (khoá mới, chủ quán duyệt)', lg0.status === 403 && lg0.j.required_permission === 'manage_settings', moTa(lg0));
    await choQuyen('manager', 'manage_settings', 1);
    const lg = await goi('DELETE', '/settings/logo', undefined, tkQl);
    const lp = await goi('POST', '/settings/logo', {}, tkQl);
    k('G5g logo K5: quản lý CÓ manage_settings xoá → 200; tải lên không kèm tệp → 400 (qua cổng, tới phép kiểm tệp)', lg.status === 200 && lp.status === 400, `${moTa(lg)} · ${moTa(lp)}`);
    await choQuyen('staff', 'manage_settings', 1);
    const ln = await goi('DELETE', '/settings/logo', undefined, tkNv);
    k('G5h logo: nhân viên được tick manage_settings vẫn bị luật vai (chỉ chủ / quản lý) chặn như PUT /settings — 403, không nới', ln.status === 403, moTa(ln));
    await choQuyen('staff', 'manage_settings', 0);
    const lc = await goi('DELETE', '/settings/logo', undefined, tkChu);
    k('G5i chủ quán: logo 200 (luôn được)', lc.status === 200, moTa(lc));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[V] Dựng màn THẬT (esbuild, hook tối giản) — khoá nhánh vẽ');
  await chay('V', async () => { await thuMan(ap); });

  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
}

// ── Dựng màn với bộ hook tối giản (khuôn chayMan của thu_HUONGDANPHA1.js) ──
async function dungMan(tep) {
  const esbuild = require(path.join(KHO, 'client', 'node_modules', 'esbuild'));
  const H = globalThis.__QR = globalThis.__QR || { s: [], i: 0, fx: [] };
  const slot = (dau) => { const i = H.i++; if (!(i in H.s)) H.s[i] = dau(); return H.s[i]; };
  const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
  const R = { Fragment: 'frag', jsx: (type, props) => ({ type, props: props || {} }) };
  Object.assign(R, { jsxs: R.jsx, useRef: (d) => slot(() => ({ current: d })), useId: () => 'id', useCallback: (f) => f, useContext: () => undefined,
    createContext: () => ({ Provider: 'prov' }), memo: (c) => c, forwardRef: (c) => c,
    useEffect(fn, deps) { const s = slot(() => ({})); if (!('deps' in s) || deps === undefined || khac(s.deps, deps)) { s.deps = deps; H.fx.push(() => { const r = fn(); s.cl = typeof r === 'function' ? r : null; }); } },
    useState(d) { const s = slot(() => ({ v: typeof d === 'function' ? d() : d })); s.set = s.set || ((x) => { s.v = typeof x === 'function' ? x(s.v) : x; }); return [s.v, s.set]; },
    useMemo(fn, deps) { const s = slot(() => ({})); if (!('v' in s) || khac(s.deps, deps)) { s.v = fn(); s.deps = deps; } return s.v; } });
  R.useLayoutEffect = R.useEffect;
  globalThis.__QRR = R;
  const vo = {
    // H().ghi: các lệnh GHI màn gửi (V8 đếm lệnh PUT theo đường)
    'utils/api': 'const H = () => globalThis.__QR; const tra = (u) => Promise.resolve(H().tra(u)); const ghi = (u) => { H().ghi.push(u); return Promise.resolve({}); };'
      + ' const conLai = { get: (t, n) => (n in t ? t[n] : async () => ({})) };'
      + ' module.exports = new Proxy({ api: { get: (u) => tra("GET " + u), post: async () => ({}), put: (u) => ghi("PUT " + u), delete: async () => ({}) },'
      + ' productsApi: new Proxy({ list: () => tra("productsApi.list"), updatePricesBatch: () => ghi("productsApi.updatePricesBatch") }, conLai),'
      + ' usersApi: { list: () => tra("usersApi.list"), permissions: () => tra("usersApi.permissions"), updatePermissions: async () => ({}) },'
      + ' fetchCoHan: (u, o) => { (H().fch = H().fch || []).push(String(u)); return fetch(u, o); }, HAN_QUAY: { MAC_DINH_MS: 20000, DAI_MS: 60000, SAO_LUU_MS: 300000 } }, { get: (t, n) => (n in t ? t[n] : n === "__esModule" ? false : new Proxy({}, { get: () => async () => ({}) })) });',
    'react-dom': 'module.exports = { createPortal: (x) => x };',
    'contexts/AuthContext': 'module.exports = { useAuth: () => globalThis.__QR.auth };',
    'react-router-dom': 'module.exports = { useSearchParams: () => [globalThis.__QR.sp, () => {}], useNavigate: () => () => {}, useLocation: () => ({ pathname: "/" }), Link: function Link() { return null; }, Navigate: function Navigate() { return null; } };',
    'lucide-react': `module.exports = new Proxy({}, { get: (_, n) => (n === "__esModule" ? false : function Icon() { return null; }) });`,
    // tên xuất viết RÕ: esbuild chép thuộc tính RIÊNG của module CJS — Proxy rỗng làm mọi tên thành undefined (sập ở nhánh báo lỗi)
    'thongBaoKho.js': 'const f = () => {}; module.exports = { TG_TU_AN: 4000, TOI_DA: 3, dangKy: () => f, laySnapshot: () => [], bo: f, baoXong: f, baoLoi: f, lyDoLoi: () => "", baoLoiTu: f };',
    'thayDoiKho.js': 'module.exports = { datChuaLuu: () => {}, coChuaLuu: () => false };',
    react: 'module.exports = globalThis.__QRR;', 'react/jsx-runtime': 'module.exports = globalThis.__QRR;',
  };
  const khop = (p) => Object.keys(vo).find((kk) => kk === p || (/[/.]/.test(kk) && p.endsWith(kk)));
  const kq = await esbuild.build({
    stdin: { contents: `export { default } from ${js(tep)};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
    bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(KHO, 'client', 'node_modules')], logLevel: 'silent',
    plugins: [{ name: 'vo', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: vo[a.path], loader: 'js' }));
    } }],
  });
  if (!globalThis.window) globalThis.window = { confirm: () => true, prompt: () => null };
  if (!globalThis.localStorage) globalThis.localStorage = { getItem: () => 'x', setItem: () => {}, removeItem: () => {} };
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  const Cmp = mo.exports.default;
  return async (props, { auth, sp, tra }) => {
    H.s = []; H.fx = []; H.ghi = []; H.auth = auth; H.sp = sp || new URLSearchParams(); H.tra = tra || (() => ({}));
    const ve = () => { H.i = 0; const c = Cmp(props); for (const fn of H.fx.splice(0)) fn(); return c; };
    ve();
    await new Promise((ok) => setTimeout(ok, 30));
    return ve;
  };
}
const duyet = (x, f, ra = []) => { if (Array.isArray(x)) x.forEach((y) => duyet(y, f, ra)); else if (x && typeof x === 'object' && x.props) { if (f(x)) ra.push(x); duyet(x.props.children, f, ra); } return ra; };
const chuCua = (x) => (x == null || typeof x === 'boolean' ? '' : typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(chuCua).join('') : x.props ? chuCua(x.props.children) : '');
const nutCo = (cay, chu) => duyet(cay, (e) => (e.type === 'button' || e.type === 'label') && chuCua(e).includes(chu));
const quyenLa = (role, ds) => ({ user: { role }, isAdmin: role === 'owner', hasPermission: (q) => role === 'owner' || ds.includes(q) });

async function thuMan(ap) {
  const ST = path.join(SRC, 'pages', 'Settings.jsx');
  let veSt = null;
  try { veSt = await dungMan(ST); } catch (e) { k('V0 dựng được Settings.jsx', false, e.message.slice(0, 200)); }
  if (veSt) {
    // Ai được làm gì — dữ liệu THẬT từ GET của máy chủ (G1)
    const tq = await veSt({}, { auth: quyenLa('owner', []), sp: new URLSearchParams('the=permissions'), tra: (u) => (u === 'usersApi.permissions' ? { permissions: { manager: {}, staff: {} }, all_permissions: ap } : {}) });
    const cay = tq();
    const chu = chuCua(cay);
    const o = duyet(cay, (e) => e.type === 'input' && e.props.type === 'checkbox');
    const soO = ap.filter((p) => !p.chi_chu).length * 2 - ap.filter((p) => !p.chi_chu).reduce((n, p) => n + (p.khong_cho || []).length + (p.luon || []).length, 0);
    k('V1a "Ai được làm gì": một ô tick cho mỗi (ô × Quản lý / Nhân viên), trừ ô "—" / "luôn" của kho', ap.length > 0 && o.length === soO, `${o.length} ô · cần ${soO}`);
    k('V1b có đủ 9 tiêu đề nhóm, mỗi ô có tên + mô tả trên màn', ap.length > 0 && NHOM_CHOT.every((n) => chu.includes(n)) && ap.filter((p) => !p.chi_chu).every((p) => chu.includes(p.label) && chu.includes(p.mo_ta)));
    k('V1c chữ tiếng Việt: "Chủ quán luôn làm được mọi việc", nhãn vai Quản lý / Nhân viên; KHÔNG Owner / Manager / Staff', /Chủ quán luôn làm được mọi việc/.test(chu) && /Quản lý/.test(chu) && /Nhân viên/.test(chu)
      && !/\b(Owner|Manager|Staff)\b/.test(chu), chu.slice(0, 160));
    k('V1d dòng chỉ-chủ-quán vẽ thành chữ (không ô)', ap.filter((p) => p.chi_chu).length === CHI_CHU_SO && ap.filter((p) => p.chi_chu).every((p) => chu.includes(p.label)));

    // Sao lưu (L3)
    // HAN-CHO-1: màn đọc sao lưu qua fetchCoHan của utils/api (bản giả ở dungMan ghi lại đường rồi chuyển sang fetch giả) → máy chủ giả trả Response THẬT
    globalThis.__QR.fch = [];
    globalThis.fetch = async () => new Response(JSON.stringify({ tables: [{ name: 'pos_users', label: 'Nhân viên', count: 2 }], totalRows: 2 }), { status: 200 });
    const sl = async (vai, ds) => (await veSt({}, { auth: quyenLa(vai, ds), sp: new URLSearchParams('the=backup') }))();
    // đếm NÚT / nhãn tải và cột "Tải về" — không dò chữ (phần "Hướng dẫn" có nhắc chữ "Tải tất cả")
    const nutSl = (cay) => [nutCo(cay, 'Tải tất cả').length, nutCo(cay, 'Chọn tệp để khôi phục').length, duyet(cay, (e) => e.type === 'th' && chuCua(e) === 'Tải về').length];
    const cSlChu = await sl('owner', []), cSlQl = await sl('manager', ['export_data']);
    const slChu = chuCua(cSlChu), slQl = chuCua(cSlQl);
    k('V2a Sao lưu — chủ quán: nút "Tải tất cả", cột "Tải về", nhãn "Chọn tệp để khôi phục"', bang(nutSl(cSlChu), [1, 1, 1]), js(nutSl(cSlChu)));
    k('V2b Sao lưu — quản lý có export_data: KHÔNG nút tải / khôi phục (máy chủ chỉ chủ quán), thấy "Chỉ chủ quán tải / khôi phục được" + số dòng (K5)',
      bang(nutSl(cSlQl), [0, 0, 0]) && /Chỉ chủ quán tải \/ khôi phục được/.test(slQl) && /pos_users/.test(slQl) && !/Chỉ chủ quán tải/.test(slChu), `${js(nutSl(cSlQl))} ${slQl.slice(0, 120)}`);
    const goiInfo = globalThis.__QR.fch.filter((u) => u.includes('/backup/info'));
    k('V2c Sao lưu — lời đọc /backup/info đi lối có hạn chờ fetchCoHan của utils/api (HAN-CHO-1, không quay mãi khi máy chủ treo) — cả chủ quán lẫn quản lý', goiInfo.length >= 2, js(globalThis.__QR.fch));

    // Tài khoản (L14, A2)
    const DS_NV = [{ id: 1, username: 'chu', display_name: 'Chủ', role: 'owner', is_active: 1 }, { id: 2, username: 'nv', display_name: 'NV', role: 'staff', is_active: 1 }];
    const tk = async (vai, ds) => (await veSt({}, { auth: quyenLa(vai, ds), sp: new URLSearchParams('the=users'), tra: (u) => (u === 'usersApi.list' ? DS_NV : {}) }))();
    const hang = (cay, ten) => duyet(cay, (e) => e.type === 'tr' && chuCua(e).includes(ten))[0];
    const nutHang = (h) => duyet(h, (e) => e.type === 'button').map((e) => e.props.title);
    const cQl = await tk('manager', ['manage_users']), cChu = await tk('owner', []);
    k('V3a Tài khoản — quản lý: dòng CHỦ QUÁN không nút Sửa / Đổi mật khẩu / Vô hiệu / Xoá, có chữ "Chỉ chủ quán sửa"', nutHang(hang(cQl, 'chu')).length === 0 && /Chỉ chủ quán sửa/.test(chuCua(hang(cQl, 'chu'))), js(nutHang(hang(cQl, 'chu'))));
    k('V3b K5 quản lý vẫn sửa / xoá tài khoản nhân viên (4 nút); chủ quán thấy 4 nút trên dòng chủ quán', nutHang(hang(cQl, 'nv')).length === 4 && nutHang(hang(cChu, 'chu')).length === 4, `${js(nutHang(hang(cQl, 'nv')))} · ${js(nutHang(hang(cChu, 'chu')))}`);
    k('V3c tên vai tiếng Việt: Chủ quán / Nhân viên; không Owner / Staff; cột "Tên đăng nhập"', /Chủ quán/.test(chuCua(hang(cQl, 'chu'))) && /Nhân viên/.test(chuCua(hang(cQl, 'nv')))
      && !/\b(Owner|Manager|Staff|Username)\b/.test(chuCua(cQl)) && /Tên đăng nhập/.test(chuCua(cQl)));
    const moThem = async (vai, ds) => { const ve = await veSt({}, { auth: quyenLa(vai, ds), sp: new URLSearchParams('the=users'), tra: (u) => (u === 'usersApi.list' ? DS_NV : {}) }); nutCo(ve(), 'Thêm nhân viên')[0].props.onClick(); return ve(); };
    const giaTriVai = (cay) => duyet(cay, (e) => e.type === 'option').map((e) => e.props.value).filter((v) => ['owner', 'manager', 'staff'].includes(v));
    k('V3d ô chọn vai: quản lý thêm mới chỉ chọn được Nhân viên (main BAO-MAT-POS-3 M7, chặt hơn L14); chủ quán có cả ba', bang(giaTriVai(await moThem('manager', ['manage_users'])), ['staff']) && bang(giaTriVai(await moThem('owner', [])), ['staff', 'manager', 'owner']));

    // Không thẻ nào (L15)
    let goiList = 0;
    let rong = '';
    try { rong = chuCua((await veSt({}, { auth: quyenLa('staff', []), sp: new URLSearchParams('the=users'), tra: (u) => { if (u === 'usersApi.list') goiList++; return {}; } }))()); } catch (e) { rong = 'sập: ' + e.message; }   // bản cũ rơi về thẻ users rồi sập — vẫn chạy tiếp V5–V7
    k('V4 không có quyền thẻ nào: "Bạn chưa được giao việc nào ở đây", không gọi danh sách tài khoản (không rơi về thẻ users → 403)', /Bạn chưa được giao việc nào ở đây/.test(rong) && goiList === 0, rong.slice(0, 120));

    // Hạng (L12) và Điểm & quà (Q5): nút lưu gọi PUT /settings chỉ khi có manage_settings
    const nutLuu = async (the, ds, ham) => duyet((await veSt({}, { auth: quyenLa('manager', ds), sp: new URLSearchParams('the=' + the) }))(), (e) => e.type === 'button' && e.props.onClick && String(e.props.onClick.name) === ham).length;
    k('V5a Hạng — quản lý manage_promotions KHÔNG manage_settings: không nút Lưu "Mã giảm & giá hạng"; có cả hai → có (L12)',
      (await nutLuu('tiers', ['manage_promotions'], 'saveUuDaiChung')) === 0 && (await nutLuu('tiers', ['manage_promotions', 'manage_settings'], 'saveUuDaiChung')) === 1);
    const vaoThe = async (the, ds) => chuCua((await veSt({}, { auth: quyenLa('manager', ds), sp: new URLSearchParams('the=' + the) }))());
    k('V5b Điểm & quà — quản lý manage_promotions vào được thẻ, nút Lưu điểm thưởng chỉ khi có thêm manage_settings (Q5)',
      /Bật tích điểm/.test(await vaoThe('loyalty', ['manage_promotions'])) && !/Bật tích điểm/.test(await vaoThe('loyalty', ['manage_settings']))
      && (await nutLuu('loyalty', ['manage_promotions'], 'saveLoyalty')) === 0 && (await nutLuu('loyalty', ['manage_promotions', 'manage_settings'], 'saveLoyalty')) === 1);
    // soát lần 3 lỗi 5: nút Lưu ẩn / ô khoá theo manage_settings phải nói vì sao bằng CHỮ HIỆN trên màn (điện thoại không hiện title) — mỗi chỗ một câu riêng để đếm
    const LUU_SET = 'Nút Lưu phần này cần thêm quyền "Cài đặt quán".', MAU_SET = 'Hai ô dưới cần thêm quyền "Cài đặt quán" để lưu.';
    const dem = (chu, cau) => chu.split(cau).length - 1;
    const hChi = await vaoThe('tiers', ['manage_promotions']), hCa = await vaoThe('tiers', ['manage_promotions', 'manage_settings']);
    const lChi = await vaoThe('loyalty', ['manage_promotions']), lCa = await vaoThe('loyalty', ['manage_promotions', 'manage_settings']);
    k('V5c thiếu "Cài đặt quán": Hạng + Điểm thưởng mỗi thẻ đúng 1 câu "Nút Lưu phần này cần…"; có đủ → 0 câu (K5)',
      dem(hChi, LUU_SET) === 1 && dem(lChi, LUU_SET) === 1 && dem(hCa, LUU_SET) === 0 && dem(lCa, LUU_SET) === 0,
      js([dem(hChi, LUU_SET), dem(lChi, LUU_SET), dem(hCa, LUU_SET), dem(lCa, LUU_SET)]));
    // Mẫu voucher là thành phần CON của thẻ Điểm & quà — bộ dựng không vẽ con → dựng riêng
    let veMv = null;
    try { veMv = await dungMan(path.join(SRC, 'pages', 'CaiDat', 'MauVoucher.jsx')); } catch (e) { k('V9 dựng được MauVoucher.jsx', false, e.message.slice(0, 200)); }
    if (veMv) {
      const mv = async (ds) => chuCua((await veMv({}, { auth: quyenLa('manager', ds) }))());
      const mChi = await mv(['manage_promotions']), mCa = await mv(['manage_promotions', 'manage_settings']), mKhong = await mv([]);
      k('V9 Mẫu voucher: có Khuyến mãi, thiếu "Cài đặt quán" → đúng 1 câu "' + MAU_SET + '"; có đủ / không Khuyến mãi → 0 câu (K5)',
        dem(mChi, MAU_SET) === 1 && dem(mCa, MAU_SET) === 0 && dem(mKhong, MAU_SET) === 0, js([dem(mChi, MAU_SET), dem(mCa, MAU_SET), dem(mKhong, MAU_SET)]));
    }
  }

  // Kho › Món & công thức (L5)
  let veDs = null;
  try { veDs = await dungMan(path.join(SRC, 'pages', 'Kho', 'DanhSachMon.jsx')); } catch (e) { k('V6 dựng được DanhSachMon.jsx', false, e.message.slice(0, 200)); }
  if (veDs) {
    const dl = { san_pham: [{ id: 1, name: 'Trà', category: 'tea', is_active: 1, price: 10000, cong_thuc: [] }], nhom_mon: [{ ma: 'tea', ten: 'Trà', thu_tu: 1 }, { ma: 'topping', ten: 'Topping', thu_tu: 2, co_dinh: 1 }] };
    const tra = (u) => (u === 'GET /kho/mon-chua-san' ? { mon: [], so: 0 } : u === 'GET /products/nhom/xem-truoc' ? { data: [] } : {});
    const ds = async (ds2) => (await veDs({ dl, quanLy: true, onMo: () => {}, onThem: () => {}, tai: () => {} }, { auth: quyenLa('manager', ds2), tra }))();
    const co = await ds(['sua_mon_gia']), khong = await ds([]);
    const but = (cay, nhan) => duyet(cay, (e) => e.type === 'button' && (e.props['aria-label'] || '') === nhan).length;
    k('V6a quản lý CÓ sua_mon_gia: "+ Thêm món", "+ Nhóm mới", "Sắp thứ tự", bút chì nhóm Trà', nutCo(co, '+ Thêm món').length === 1 && nutCo(co, '+ Nhóm mới').length === 1 && nutCo(co, 'Sắp thứ tự').length === 1 && but(co, 'Sửa nhóm Trà') === 1);
    k('V6b quản lý KHÔNG sua_mon_gia: không nút sửa nào (máy chủ 403); bút chì nhóm Topping cố định vẫn còn (chỉ mở số phần — K5)', nutCo(khong, '+ Thêm món').length === 0 && nutCo(khong, '+ Nhóm mới').length === 0
      && nutCo(khong, 'Sắp thứ tự').length === 0 && but(khong, 'Sửa nhóm Trà') === 0 && but(khong, 'Sửa nhóm Topping') === 1);
  }
  let veDm = null;
  try { veDm = await dungMan(path.join(SRC, 'pages', 'Kho', 'DinhMuc.jsx')); } catch (e) { k('V7 dựng được DinhMuc.jsx', false, e.message.slice(0, 200)); }
  if (veDm) {
    const tra = (u) => (/dinh-muc/.test(u) ? { mon: [], nhom: [{ id: 1, ma: 'tea', ten: 'Trà', lech_cho_phep: 10 }] } : {});
    const dm = async (ds2) => duyet((await veDm({ vaiTro: 'manager', hasPermission: (q) => ds2.includes(q) }, { auth: quyenLa('manager', ds2), tra }))(), (e) => e.type === 'button' && chuCua(e) === 'Lưu').length;
    k('V7 Định mức: nút Lưu "% lệch" của nhóm chỉ khi có sua_mon_gia (PUT /products/nhom/:ma)', (await dm(['sua_mon_gia'])) === 1 && (await dm([])) === 0, `${await dm(['sua_mon_gia'])} · ${await dm([])}`);
  }

  // Kho › Giá bán (soát lần 1): MỘT nút Lưu gọi giá (sua_mon_gia) + tick "Voucher KH mới" (PUT /product-groups — manage_settings).
  // Có sua_mon_gia mà KHÔNG manage_settings: ô tick khoá, Lưu chỉ gửi giá (không 403 → không "Chưa lưu được hết" mãi).
  let veNg = null;
  try { veNg = await dungMan(path.join(SRC, 'pages', 'CaiDat', 'NhomGiaBan.jsx')); } catch (e) { k('V8 dựng được NhomGiaBan.jsx', false, e.message.slice(0, 200)); }
  if (veNg) {
    const NHOM = 'PUT /product-groups/khach_moi/members', GIA = 'productsApi.updatePricesBatch';
    const tra = (u) => (u === 'productsApi.list' ? [{ sx_product_type: 'tea', sx_product_id: 1, code: 'T1', name: 'Trà', price: 10000, is_active: 1 }]
      : u === 'GET ' + NHOM.slice(4) ? { data: { members: [] } } : {});
    const giaBan = async (ds2) => {
      const ve = await veNg({}, { auth: quyenLa('manager', ds2), tra });
      const cay = ve();
      const tick = nutCo(cay, 'Voucher KH mới')[0];
      const luu = duyet(cay, (e) => e.type === 'button' && e.props.onClick && String(e.props.onClick.name) === 'luuTatCaThayDoi')[0];
      if (luu) await luu.props.onClick();
      return { co: !!tick, khoa: !!(tick && tick.props.disabled), title: tick ? String(tick.props.title || '') : '', chu: chuCua(cay), ghi: [...globalThis.__QR.ghi].sort() };
    };
    const chiGia = await giaBan(['sua_mon_gia']), caHai = await giaBan(['sua_mon_gia', 'manage_settings']);
    k('V8a Giá bán — có sua_mon_gia, KHÔNG manage_settings: ô "Voucher KH mới" khoá; Lưu gửi giá, KHÔNG gửi PUT /product-groups (máy chủ 403)',
      chiGia.co && chiGia.khoa && bang(chiGia.ghi, [GIA]), js(chiGia));
    k('V8c ô "Voucher KH mới" khoá thì nói vì sao: chữ nổi có "Cài đặt quán" (soát lần 2 — nút bấm không ăn mà không lời)', chiGia.khoa && /Cài đặt quán/.test(chiGia.title), chiGia.title);
    const COT = 'Voucher KH mới: cần thêm quyền "Cài đặt quán"';
    k('V8d chữ HIỆN dưới tiêu đề cột (điện thoại không hiện title): thiếu manage_settings → "' + COT + '", không còn "bấm để bật hoặc tắt"; có đủ → ngược lại (soát lần 3)',
      chiGia.chu.includes(COT) && !chiGia.chu.includes('bấm để bật hoặc tắt') && !caHai.chu.includes(COT) && caHai.chu.includes('bấm để bật hoặc tắt'));
    k('V8b K5 có cả hai khoá: ô tick CÓ và mở, Lưu gửi CẢ giá lẫn nhóm khách mới', caHai.co && !caHai.khoa && bang(caHai.ghi, [NHOM, GIA].sort()), js(caHai));
  }
}

main().then(() => {
  console.log(`\n${C.dam}TỔNG: ${dat} đạt · ${hong} hỏng${C.het}`);
  process.exit(hong ? 1 : 0);
}).catch((e) => { noiLai(); console.log(`${C.do}✗ Bài thử sập: ${e.stack}${C.het}`); console.log(`\n${C.dam}TỔNG: ${dat} đạt · ${hong + 1} hỏng${C.het}`); process.exit(2); });
