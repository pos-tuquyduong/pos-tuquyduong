#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GON-MENU-1 — Quản lý còn 5 khối (người · tiền · khuyến mãi · cài đặt quán) và món · nhóm · giá · in phiếu kho về Kho › Thiết lập;
 *  tìm nhanh vẫn ra đúng lối mới; lối cũ tự chuyển; xoá nhóm rỗng / nhóm Topping cố định (B5); xếp nhóm theo bán chạy 30 ngày (B6).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (menu.js còn khối "Món & giá", chưa có NhomGiaBan.jsx / duongMoiCuaThe / xepBanChay / soMonNhom / đường ban-chay).
 *  Chạy ở GỐC kho POS:  node cong_cu/thu_GONMENU1.js  [--may-chu <thư mục server>]   (in "n đạt · m hỏng")
 *  [A, B] hàm thuần của client/src (ES module, nạp bằng import()) + cấu trúc nguồn (bỏ chú thích — kiểm mẫu nguy hiểm BIẾN MẤT, E11).
 *  [C] máy chủ THẬT: database.js + libsql kho TẠM, route thật qua app.listen(0), JWT theo vai trò (khuôn thu_KHOMON1.js).
 *  Số ngày: hôm nay 2026-11-30 → cửa sổ 30 ngày = 2026-11-01 … 2026-11-30 (cặp ngay trên / ngay dưới: 11-01 vào, 10-31 ra).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');   // bản sao đột biến (viec/GON-MENU-1/dot_bien.py)
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const GOC_BAN = path.dirname(MAY_CHU);
const SRC = path.join(GOC_BAN, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_gonmenu1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_gm1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_gm1_kh_' + ngauNhien();

const DateGoc = Date;
let gioGia = null;
global.Date = class extends DateGoc {
  constructor(...a) { if (a.length) super(...a); else super(gioGia ?? DateGoc.now()); }
  static now() { return gioGia ?? DateGoc.now(); }
};
const datGio = (vn) => { gioGia = vn ? DateGoc.parse(vn + '+07:00') : null; };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);
// bỏ chú thích khối, dòng, và chú thích cuối dòng (đứng sau khoảng trắng / dấu câu — không đụng "https://")
const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/(^|[ \t;,{}()])\/\/.*$/gm, '$1');
const doc = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
const sx = (...p) => sach(doc(...p));
const co = (...p) => fs.existsSync(path.join(SRC, ...p));
const nap = async (...p) => { try { return await import(pathToFileURL(path.join(SRC, ...p)).href); } catch (e) { return { loiNap: e.message }; } };
const f = (X, ten) => (typeof X[ten] === 'function' ? X[ten] : () => { throw new Error('thiếu hàm ' + ten + (X.loiNap ? ' (' + X.loiNap.slice(0, 80) + ')' : '')); });
const cayFile = (thuMuc) => fs.readdirSync(thuMuc, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? cayFile(path.join(thuMuc, d.name)) : /\.(jsx?|css)$/.test(d.name) ? [path.join(thuMuc, d.name)] : []));
const dem = (s, re) => (s.match(re) || []).length;
const thu = (ten, fn) => { try { fn(); } catch (e) { k(ten, false, e.message.slice(0, 160)); } };

const chuQuan = () => true;                                    // chủ quán: mọi quyền
const chiCo = (...q) => (x) => q.includes(x);
const tenNut = (luoi) => luoi.map((g) => [g.ten, g.nut.map((n) => n.ten)]);

async function phanClient() {
  const menu = await nap('pages', 'QuanLy', 'menu.js');
  const chung = await nap('pages', 'Kho', 'chung.js');

  muc('[A] Quản lý — đúng 5 khối, tìm nhanh trỏ đúng lối mới (một chỗ trong menu.js)');
  thu('A', () => {
    const luoi = f(menu, 'luoiQuanLy')(chuQuan);
    // GON-MENU-2 (chủ quán 01.12): khối "Tiền & báo cáo" bỏ — Báo cáo / Đối soát từ "Hôm nay", Hoàn tiền từ màn Đơn hàng; ô tìm không còn nhóm "Ở Kho và Khách hàng"; các ca A3a/d/e/g, A4, B1 đổi theo
    k('A3a chủ quán thấy ĐÚNG 4 khối theo thứ tự', js(luoi.map((g) => g.ten)) === js(['Khách & thẻ', 'Khuyến mãi', 'Nhân viên', 'Cài đặt quán']), js(luoi.map((g) => g.ten)));
    k('A1a không còn khối "Món & giá"', !luoi.some((g) => g.ten === 'Món & giá'));
    k('A3b "Khách & thẻ" = Hạng thành viên · Điểm & quà · Gói nạp tiền (Gói nạp tiền CUỐI — A1)',
      js(tenNut(luoi).find(([t]) => t === 'Khách & thẻ')?.[1]) === js(['Hạng thành viên', 'Điểm & quà', 'Gói nạp tiền']), js(tenNut(luoi)));
    k('A3c "Cài đặt quán" = Giờ mở cửa · Âm thanh · Giao hàng · In bill & tem · Màn khách · PIN chủ quán · Sao lưu · App khách hàng · Đánh giá Google (AM-THANH-1 thêm Âm thanh; DANH-GIA-1 thêm Đánh giá Google)',
      js(tenNut(luoi).find(([t]) => t === 'Cài đặt quán')?.[1]) === js(['Giờ mở cửa', 'Âm thanh', 'Giao hàng', 'In bill & tem', 'Màn khách', 'PIN chủ quán', 'Sao lưu', 'App khách hàng', 'Đánh giá Google']));
    k('A3d "Khuyến mãi" 4 nút · "Nhân viên" 2 nút',
      js(luoi.filter((g) => ['Khuyến mãi', 'Nhân viên'].includes(g.ten)).map((g) => g.nut.length)) === js([4, 2]));
    const goiNap = luoi.flatMap((g) => g.nut).find((n) => n.ten === 'Gói nạp tiền');
    k('A1b "Gói nạp tiền" mở /settings?the=goiNap, quyền manage_products giữ nguyên', goiNap?.to === '/settings?the=goiNap' && goiNap?.quyen === 'manage_products', js(goiNap));
    const ten = luoi.flatMap((g) => g.nut.map((n) => n.ten));
    k('A2 không còn nút "Danh sách khách" / "In phiếu kho" / "Giá bán & nhóm món" / "Món, giá & công thức" trong lưới', !['Danh sách khách', 'In phiếu kho', 'Giá bán & nhóm món', 'Món, giá & công thức'].some((t) => ten.includes(t)), js(ten));
    const nv = f(menu, 'luoiQuanLy')(chiCo('view_reports'));
    k('A3e nhân viên chỉ có view_reports: lưới trống (Báo cáo / Đối soát mở từ "Hôm nay")', js(tenNut(nv)) === js([]), js(tenNut(nv)));
    k('A3f chỉ có manage_products: chỉ thấy "Gói nạp tiền" (K5 — quyền cũ giữ)', js(tenNut(f(menu, 'luoiQuanLy')(chiCo('manage_products')))) === js([['Khách & thẻ', ['Gói nạp tiền']]]));
    k('A3g chuỗi tìm rỗng → vẫn đúng 4 khối, KHÔNG nhóm phụ', f(menu, 'timMuc')('', chuQuan).length === 4);
  });
  thu('A4', () => {
    const tim = (q, quyen = chuQuan) => f(menu, 'nutDuyNhat')(f(menu, 'timMuc')(q, quyen));
    const den = f(menu, 'duongMoiCuaThe');
    // GON-MENU-2: ô tìm CHỈ tìm nút của Quản lý — việc đã ở Kho / Khách hàng không còn lối tắt ở đây (mỗi thứ MỘT chỗ)
    const lois = (q) => f(menu, 'timMuc')(q, chuQuan).flatMap((g) => g.nut).map((n) => n.to);
    for (const chuoi of ['nhóm món', 'giá bán', 'in phiếu kho', 'danh sách khách', 'nhóm đặc biệt', 'món tặng khách mới', 'công thức', 'nguyên liệu']) {
      k(`A4 gõ "${chuoi}" → KHÔNG ra lối nào (Kho / Khách hàng không còn trong ô tìm của Quản lý)`, lois(chuoi).length === 0, js(lois(chuoi)));
    }
    k('A4b lối mới của hai thẻ dời nằm trong Kho (?muc=nhomgia / ?muc=caidat), khách hàng ở /customers',
      den('products') === '/kho?muc=nhomgia' && den('inPhieu') === '/kho?muc=caidat', js([den('products'), den('inPhieu')]));
    const q = chiCo('view_reports');
    k('A4e không có quyền manage_settings: "giá bán" / "in phiếu kho" / "danh sách khách" KHÔNG ra lối nào; "pin" của chủ quán vẫn ra (K5 — ô tìm chạy với nút của Quản lý)',
      tim('giá bán', q) === null && tim('in phiếu kho', q) === null && tim('danh sách khách', q) === null && tim('pin', chuQuan)?.to === '/settings?the=pin', js([tim('giá bán', q), tim('in phiếu kho', q)]));
    k('A4f mục tìm có tên + từ khoá ở MỘT chỗ: lối tắt không vẽ thành nút trong lưới (chuỗi rỗng không ra "Nhóm & giá bán")',
      !f(menu, 'timMuc')('', chuQuan).some((g) => g.nut.some((n) => n.ten === 'Nhóm & giá bán')));
  });
  thu('B3 hàm', () => {
    const den = f(menu, 'duongMoiCuaThe');
    k('B3a thẻ cũ products → /kho?muc=nhomgia · inPhieu → /kho?muc=caidat', den('products') === '/kho?muc=nhomgia' && den('inPhieu') === '/kho?muc=caidat');
    k('B3b thẻ khác (tiers, goiNap, pin, signup), rỗng, lạ → null (không chặn nhầm luồng hợp lệ — K5)', ['tiers', 'goiNap', 'pin', 'signup', 'loyalty', '', null, undefined, 'constructor', '__proto__'].every((t) => den(t) === null), js(['tiers', 'goiNap', '', null, 'constructor'].map(den)));
  });

  muc('[B] Kho › Thiết lập — thứ tự tab, "Nhóm & giá bán" một định nghĩa, "In phiếu kho" ở Cài đặt kho, lối cũ chuyển đúng');
  const idx = sx('pages', 'Kho', 'index.jsx'), st = sx('pages', 'Settings.jsx'), cd = sx('pages', 'Kho', 'CaiDatKho.jsx'), app = sx('App.jsx');
  const mang = (ten) => (idx.match(new RegExp('const ' + ten + ' = \\[([\\s\\S]*?)\\];')) || [])[1] || '';
  const tenTab = (m) => [...m.matchAll(/ten: '([^']*)'/g)].map((x) => x[1]);
  const maTab = (m) => [...m.matchAll(/ma: '([^']*)'/g)].map((x) => x[1]);
  k('B4 hàng chính Kho: Việc hôm nay · Pha chế · Tồn kho · Nhận hàng · Phát sinh · Đặt hàng · Phiếu (rồi nút Thiết lập)',
    js(tenTab(mang('TAB_CHINH'))) === js(['Việc hôm nay', 'Pha chế', 'Tồn kho', 'Nhận hàng', 'Phát sinh', 'Đặt hàng', 'Phiếu']) && /Thiết lập<\/button>/.test(idx), js(tenTab(mang('TAB_CHINH'))));
  k('B1a Thiết lập: "Giá bán" (nhomgia; GON-MENU-2 đổi tên) ngay SAU "Món & công thức" (sp), trước Nguyên liệu',
    js(maTab(mang('TAB_THIET_LAP')).slice(0, 3)) === js(['sp', 'nhomgia', 'nl']) && tenTab(mang('TAB_THIET_LAP'))[1] === 'Giá bán', js(maTab(mang('TAB_THIET_LAP'))));
  k('B1b tab nhomgia đòi quyền sua_mon_gia (QUYEN-RA-1 L22 — cùng cổng máy chủ giá) và hàng tab lọc theo quyền đó',
    /ma: 'nhomgia', ten: 'Giá bán', quyen: 'sua_mon_gia'/.test(idx) && /!t\.quyen \|\| hasPermission\(t\.quyen\)/.test(idx));
  k('B1c Kho vẽ thành phần dùng chung: tab === \'nhomgia\' && quanLy → <NhomGiaBan />', /tab === 'nhomgia' && quanLy && <NhomGiaBan\b/.test(idx) && /import NhomGiaBan from '\.\.\/CaiDat\/NhomGiaBan'/.test(idx));
  const nhomGia = sx('pages', 'CaiDat', 'NhomGiaBan.jsx');
  const tatCa = cayFile(SRC).map((p) => [path.relative(SRC, p), sach(fs.readFileSync(p, 'utf8'))]);
  const dinhNghia = (re) => tatCa.filter(([, s]) => re.test(s)).map(([p]) => p);
  k('B1d "Quản lý giá bán" (bảng giá) chỉ ĐỊNH NGHĨA ở NhomGiaBan.jsx — không bản thứ hai', js(dinhNghia(/Quản lý giá bán/)) === js([path.join('pages', 'CaiDat', 'NhomGiaBan.jsx')]), js(dinhNghia(/Quản lý giá bán/)));
  k('B1e GON-MENU-2: bảng Nhóm món (NhomMon) không còn ở file nào — nhóm món chỉ ở Món & công thức (DanhSachMon)', js(dinhNghia(/function NhomMon\b/)) === js([]), js(dinhNghia(/function NhomMon\b/)));
  k('B1f NhomGiaBan giữ bảng giá lưu một nút (updatePricesBatch + ThanhLuu); nhóm món + topping đã dời sang DanhSachMon (GON-MENU-2)', !/<NhomMon\b/.test(nhomGia) && !/<ToppingToiDa\b/.test(nhomGia) && /updatePricesBatch/.test(nhomGia) && /<ThanhLuu\b/.test(nhomGia));
  k('B1g Settings.jsx hết thẻ products: không NhomMon, không bảng giá, không tab === \'products\', không <ToppingToiDa', !/NhomMon|Quản lý giá bán|tab === 'products'|<ToppingToiDa|updatePricesBatch|chupLaiGia|demThayDoi/.test(st), js(st.match(/NhomMon|Quản lý giá bán|tab === 'products'|<ToppingToiDa|updatePricesBatch|chupLaiGia|demThayDoi/g)));
  k('B1h nhóm sản phẩm khách mới tải / lưu bằng CÙNG hàm (không chép): NhomGiaBan và Settings (thẻ signup) cùng gọi taiNhomKhachMoi + luuNhomKhachMoi',
    /taiNhomKhachMoi\(/.test(nhomGia) && /luuNhomKhachMoi\(/.test(nhomGia) && /taiNhomKhachMoi\(/.test(st) && /luuNhomKhachMoi\(/.test(st) && co('pages', 'CaiDat', 'nhomKhachMoi.js')
    && dem(sx('pages', 'CaiDat', 'nhomKhachMoi.js'), /product-groups\/khach_moi\/members/g) === 1 && !/product-groups\/khach_moi/.test(st) && !/product-groups\/khach_moi/.test(nhomGia));
  k('B1j thẻ signup của Settings còn nguyên danh sách tick + nút "Lưu nhóm sản phẩm" (dùng products / signupGroupMembers của Settings) — K5',
    /Lưu nhóm sản phẩm/.test(st) && /products\.map\(p =>/.test(st) && /signupGroupMembers\.has\(uid\)/.test(st));
  k('B1i công tắc hiện quầy / App ở bút chì nhóm chỉ sửa được khi sua_mon_gia (duocSua — QUYEN-RA-1 tách khỏi manage_settings)', /const duocSua = hasPermission\('sua_mon_gia'\)/.test(sx('pages', 'Kho', 'DanhSachMon.jsx')));
  k('B2a Cài đặt kho vẽ <InPhieu /> nguyên vẹn, đòi manage_settings', /import InPhieu from '\.\.\/CaiDat\/InPhieu'/.test(cd) && /hasPermission\('manage_settings'\) && <InPhieu \/>/.test(cd), '');
  k('B2b "In phiếu kho" là phần CUỐI của Cài đặt kho (sau bảng ngưỡng)', cd.lastIndexOf('<InPhieu') > cd.lastIndexOf('Lưu ngưỡng') && cd.lastIndexOf('<InPhieu') > 0);
  k('B2c Settings.jsx hết thẻ inPhieu: không import InPhieu, không tab === \'inPhieu\', không khoá inPhieu trong TAB_PERMISSION / NHOM_THE', !/InPhieu|'inPhieu'|inPhieu:/.test(st), js(st.match(/InPhieu|'inPhieu'|inPhieu:/g)));
  k('B3c App.jsx: route settings tự chuyển thẻ cũ bằng duongMoiCuaThe (Navigate replace), thẻ khác vẫn mở Settings',
    /import \{[^}]*\bduongMoiCuaThe\b[^}]*\} from '\.\/pages\/QuanLy\/menu'/.test(app) && /duongMoiCuaThe\(/.test(app) && /<Navigate to=\{[^}]*\} replace \/>[\s\S]{0,80}<Settings \/>/.test(app) && /path="settings" element=\{<CaiDat\b/.test(app));
  k('B3d Kho chọn tab đầu theo ?muc= (useSearchParams, get(\'muc\')), chỉ nhận mã tab CÓ THẬT; tab Thiết lập chỉ khi chủ / quản lý',
    /useSearchParams/.test(idx) && /const hopLe = \(ma\) => TAB_CHINH\.some\(\(t\) => t\.ma === ma\) \|\| \(quanLy && TAB_THIET_LAP\.some\(\(t\) => t\.ma === ma && duoc\(t\)\)\)/.test(idx)
    && /useState\(\(\) => \(hopLe\(timKiem\.get\('muc'\)\) \? timKiem\.get\('muc'\) : 'viec'\)\)/.test(idx));
  const hasOwnMoi = tatCa.filter(([, s]) => /Object\.hasOwn\b/.test(s)).map(([p]) => p);
  k('B3f client/src không dùng Object.hasOwn (Safari < 15.4 / Chrome < 93 ném TypeError — duongMoiCuaThe bọc MỌI trang /settings; luật R8 của GIAODIEN-4)', hasOwnMoi.length === 0, js(hasOwnMoi));
  const conLoiCu = tatCa.filter(([, s]) => /the=products|the=inPhieu/.test(s)).map(([p]) => p);
  k('B3e grep client/src: không còn chuỗi trỏ tới /settings?the=products hay ?the=inPhieu', conLoiCu.length === 0, js(conLoiCu));

  muc('[B5/B6] hàm thuần: soMonNhom (đếm cả món ẩn), xepBanChay');
  thu('B5 hàm', () => {
    const dl = { san_pham: [{ id: 1, category: 'a', is_active: 1 }, { id: 2, category: 'a', is_active: 0 }, { id: 3, category: 'b', is_active: 0 }], nhom_mon: [] };
    const dem2 = f(chung, 'soMonNhom');
    k('B5a soMonNhom đếm CẢ món ẩn (nhóm a: 1 hiện + 1 ẩn = 2; nhóm b: chỉ 1 món ẩn = 1)', dem2(dl, 'a') === 2 && dem2(dl, 'b') === 1, js([dem2(dl, 'a'), dem2(dl, 'b')]));
    k('B5b nhóm không có món / mã lạ → 0 (được xoá)', dem2(dl, 'c') === 0 && dem2({ san_pham: [] }, 'a') === 0);
  });
  thu('B6 hàm', () => {
    const xep = f(chung, 'xepBanChay');
    const ds = (ma, tt = {}) => ma.map((m) => ({ ma: m, co_dinh: !!tt[m] }));
    const g = (nhom, d) => xep(nhom, d);
    k('B6a nhóm bán nhiều trước; nhóm 0 phần giữ thứ tự cũ ở sau; Topping cố định luôn CUỐI dù bán nhiều nhất',
      js(g(ds(['a', 'b', 'c', 'd', 'tp'], { tp: 1 }), { a: 0, b: 5, c: 9, d: 0, tp: 100 })) === js(['c', 'b', 'a', 'd', 'tp']), js(g(ds(['a', 'b', 'c', 'd', 'tp'], { tp: 1 }), { a: 0, b: 5, c: 9, d: 0, tp: 100 })));
    k('B6b hoà số phần → giữ thứ tự cũ (không đảo): 5 · 5 · 5 giữ a b c', js(g(ds(['a', 'b', 'c']), { a: 5, b: 5, c: 5 })) === js(['a', 'b', 'c']));
    k('B6c hoà ở mức 1 / 0 vẫn ổn định: c(1) a(1) sau b(2); b trước; nhóm 0 giữ nguyên thứ tự', js(g(ds(['x', 'c', 'a', 'b', 'y']), { c: 1, a: 1, b: 2 })) === js(['b', 'c', 'a', 'x', 'y']));
    k('B6d Topping đang ở ĐẦU, mọi nhóm 0 phần → vẫn chuyển Topping xuống cuối, còn lại giữ thứ tự', js(g(ds(['tp', 'a', 'b'], { tp: 1 }), {})) === js(['a', 'b', 'tp']));
    k('B6e thiếu khoá trong bảng đếm = 0; số dạng chuỗi vẫn đọc đúng ("7" > 3)', js(g(ds(['a', 'b', 'c']), { c: '7', a: 3 })) === js(['c', 'a', 'b']));
    const vao = ds(['a', 'b', 'c', 'tp'], { tp: 1 }), chup = js(vao);
    const ra = g(vao, { b: 2 });
    k('B6f kết quả là hoán vị ĐỦ mã (không mất / không lặp) và KHÔNG sửa danh sách đầu vào', js([...ra].sort()) === js(['a', 'b', 'c', 'tp']) && js(vao) === chup, js(ra));
  });

  muc('[B5/B6] nguồn màn: DanhSachMon · NhomGiaBan');
  const dsm = sx('pages', 'Kho', 'DanhSachMon.jsx');
<<<<<<< HEAD
  k('B5c DanhSachMon: nhóm Topping cố định hiện chữ "nhóm cố định"; GON-MENU-2: bút chì của nó chỉ mở số phần topping (không ô đổi tên — khối nhap && !nhap.coDinh)', /n\.co_dinh && <span[^>]*>nhóm cố định<\/span>/.test(dsm) && /n\.ma && \(duocSua \|\| \(quanLy && n\.co_dinh\)\) && <button[^\n]*<Pencil/.test(dsm) && /nhap && !nhap\.coDinh &&/.test(dsm));   // QUYEN-RA-1 L5
  k('B5d bút chì nhóm có nút "Xoá nhóm" — tắt khi còn món (disabled có điều kiện còn món), gọi DELETE /products/nhom/:ma',
    /disabled=\{dang \|\| con > 0\} onClick=\{\(\) => setNhap\(\{ \.\.\.nhap, xoa: true \}\)\}>Xoá nhóm</.test(dsm) && /api\.delete\(`\/products\/nhom\/\$\{nhap\.ma\}`\)/.test(dsm) && /const con = nhap\?\.ma \? soMonNhom\(dl, nhap\.ma\) : 0/.test(dsm));
  k('B5e nhóm còn món: chữ "còn N món (kể cả món ẩn) — chuyển món sang nhóm khác trước"', /còn \{con\} món \(kể cả món ẩn\) — chuyển món sang nhóm khác trước/.test(dsm));
=======
  k('B5c DanhSachMon: nhóm Topping cố định hiện chữ "nhóm cố định"; GON-MENU-2: bút chì của nó chỉ mở số phần topping (không ô đổi tên — khối nhap && !nhap.coDinh)', /n\.co_dinh && <span[^>]*>nhóm cố định<\/span>/.test(dsm) && /quanLy && n\.ma && <button[^\n]*<Pencil/.test(dsm) && /nhap && !nhap\.coDinh &&/.test(dsm));
  k('B5d bút chì nhóm có nút "Xoá nhóm" — XOA-MON-1: KHÔNG mờ khi còn món (chỉ mờ lúc đang gửi), gọi DELETE /products/nhom/:ma',
    /disabled=\{dang\} onClick=\{\(\) => setNhap\(\{ \.\.\.nhap, xoa: true \}\)\}>Xoá nhóm</.test(dsm) && /api\.delete\(`\/products\/nhom\/\$\{nhap\.ma\}`\)/.test(dsm) && /const con = nhap\?\.ma \? soMonNhom\(dl, nhap\.ma\) : 0/.test(dsm));
  k('B5e nhóm còn món: XOA-MON-1 chữ "Nhóm còn N món: …" + nút "Xoá nhóm và N món" (xoá kèm món)', /Nhóm còn \{con\} món: /.test(dsm) && /onClick=\{xoaKemMon\}>Xoá nhóm và \{con\} món</.test(dsm));
>>>>>>> origin/main
  k('B5f Xoá nhóm hỏi lại NGAY TRONG màn (hai bước: "Xoá nhóm" → "Xoá hẳn" / "Thôi"), không window.confirm (luật KHO-MON-1 C1b)',
    /onClick=\{\(\) => setNhap\(\{ \.\.\.nhap, xoa: true \}\)\}>Xoá nhóm</.test(dsm) && /nhap\.xoa && con === 0 && <>[\s\S]*?onClick=\{xoaNhom\}>Xoá hẳn</.test(dsm) && !/window\.confirm/.test(dsm));
  const khoiTp = dsm.slice(dsm.indexOf('nhap?.coDinh &&'), dsm.indexOf('nhap && !nhap.coDinh'));
  k('B5g GON-MENU-2: bút chì nhóm Topping cố định — không công tắc, không ô đổi tên, không Xoá nhóm (chỉ số phần topping); vẫn ↑ ↓ ở chế độ sắp thứ tự',
    khoiTp.length > 20 && !/Hiện ở quầy|Hiện trên App|Xoá nhóm|Lưu nhóm|placeholder/.test(khoiTp) && /<ToppingToiDa \/>/.test(khoiTp) && /aria-label="Nhóm lên"/.test(dsm) && /aria-label="Nhóm xuống"/.test(dsm));
  k('B6g DanhSachMon: nút "Xếp theo bán chạy (30 ngày)" CHỈ trong chế độ Sắp thứ tự (sapXep), gọi /products/nhom/ban-chay rồi MỘT PUT /products/nhom-thu-tu',
    /sapXep && duocSua &&[^\n]*Xếp theo bán chạy \(30 ngày\)/.test(dsm) && /api\.get\('\/products\/nhom\/ban-chay'\)/.test(dsm) && /datThuTuNhom\(xepBanChay\(nhom,/.test(dsm) && dem(dsm, /api\.put\('\/products\/nhom-thu-tu'/g) === 1 && dem(dsm, /datThuTuNhom\(/g) >= 2);
  k('B6h hiện số phần cạnh tên nhóm khi đang sắp (đếm do máy chủ trả)', /sapXep && dem\[n\.ma\] != null && <span/.test(dsm));
  k('B6t số phần chỉ hiện SAU khi lưu thứ tự thành công (lưu lỗi thì không hiện số của một thứ tự chưa đổi)', /await datThuTuNhom\(xepBanChay\(nhom, d\)\);\s*setDem\(d\);/.test(dsm));

  muc('[B] K4 — gỡ khối khỏi file lớn không để lại định danh thiếu (vite build VẪN xanh, lỗi chỉ lộ lúc chạy: ReferenceError ở thẻ Hạng thành viên)');
  try {
    const { ESLint } = require(path.join(GOC, 'client', 'node_modules', 'eslint'));
    const e = new ESLint({ cwd: path.join(GOC_BAN, 'client'), overrideConfigFile: path.join(GOC, 'client', 'eslint.config.js') });
    const ds = ['pages/Settings.jsx', 'pages/CaiDat/NhomGiaBan.jsx', 'pages/CaiDat/nhomKhachMoi.js', 'pages/Kho/index.jsx', 'pages/Kho/CaiDatKho.jsx', 'pages/Kho/DanhSachMon.jsx',
      'pages/Kho/chung.js', 'pages/QuanLy/QuanLy.jsx', 'pages/QuanLy/menu.js', 'App.jsx'].map((x) => path.join(GOC_BAN, 'client', 'src', x));
    const kq = await e.lintFiles(ds);
    const thieu = kq.flatMap((r) => r.messages.filter((m) => m.ruleId === 'no-undef' || (m.fatal && /Parsing/.test(m.message))).map((m) => `${path.basename(r.filePath)}:${m.line} ${m.message}`));
    k('B7a ESLint no-undef trên 10 file client việc này chạm: 0 định danh thiếu (Settings.jsx còn dùng api ở thẻ Hạng thành viên)', kq.length === ds.length && thieu.length === 0, thieu.join(' | ') || `${kq.length} file`);
  } catch (e2) { k('B7a ESLint chạy được trên các file client', false, String(e2.message).slice(0, 160)); }
  const ql = sx('pages', 'QuanLy', 'QuanLy.jsx');
  k('B7b lưới trống mà chưa gõ gì (người không quyền nào bấm Quản lý) → câu rõ "chưa có mục nào", KHÔNG hiện Không có mục nào khớp ""', /chuoi\.trim\(\) === ''\s*\? '[^']*chưa có mục nào/.test(ql) && /Không có mục nào khớp/.test(ql));
}

async function phanMayChu() {
  muc('[C] Máy chủ — GET /products/nhom/ban-chay, co_dinh, xoá nhóm (route thật, kho tạm)');
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => 'http://127.0.0.1:9', FILE_THU: FILE_KHO } };
  imLang();
  const db = require(path.join(MAY_CHU, 'database.js'));
  datGio('2026-11-30T09:00:00');
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/products', require(path.join(MAY_CHU, 'routes', 'products.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  app.use('/api/pos/product-groups', require(path.join(MAY_CHU, 'routes', 'product-groups.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  noiLai();
  const q = (sql, a = []) => db.query(sql, a).catch(() => []);
  const ghiDb = (sql, a = []) => db.run(sql, a);
  const mot = (sql, a = []) => db.queryOne(sql, a).catch(() => null);
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nguoi = { chu: chu.id };
  for (const [ai, ten, vaiTro] of [['ql', 'ql_gm1', 'manager'], ['nv', 'nv_gm1', 'staff']]) {
    nguoi[ai] = Number((await ghiDb("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro])).lastInsertRowid);
  }
  // QUYEN-RA-1 (chủ quán duyệt 06.12): sửa món / nhóm / thứ tự đi theo quyền mới sua_mon_gia (tách khỏi manage_settings)
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'sua_mon_gia', 1)");
  await ghiDb("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'sua_mon_gia', 0)");
  const the = Object.fromEntries(Object.entries(nguoi).map(([a, id]) => [a, jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '3650d' })]));
  const goi = async (ai, method, url, body) => {
    imLang();
    try {
      const headers = {};
      if (ai) headers.Authorization = 'Bearer ' + the[ai];
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const chuoi = await r.text();
      let j = {}; try { j = JSON.parse(chuoi); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j?.code ? ' · ' + r.j.code : ''}${r.j?.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' | ')); } };
  const nhomMoi = async (ten) => (await goi('chu', 'POST', '/products/nhom', { ten })).j.nhom?.ma;
  const monMoi = async (ten, category) => (await goi('chu', 'POST', '/products', { name: ten, price: 10000, category, unit: 'ly' })).j.product?.id;
  let so = 0;
  const don = async (status, luc, dong) => {
    const id = Number((await ghiDb("INSERT INTO pos_orders (code, subtotal, total, payment_method, status, created_at) VALUES (?, 0, 0, 'cash', ?, ?)", [`GM1-${++so}`, status, luc])).lastInsertRowid);
    for (const [pid, sl] of dong) await ghiDb("INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price) VALUES (?, ?, 'x', 'x', ?, 0, 0)", [id, pid, sl]);
  };
  const dsMa = async () => (await q('SELECT ma FROM pos_nhom_mon ORDER BY thu_tu, id')).map((r) => r.ma);
  const dem2 = async () => Object.fromEntries(((await goi('chu', 'GET', '/products/nhom/ban-chay')).j.data || []).map((x) => [x.ma, Number(x.so_phan)]));

  const gX = await nhomMoi('Nhóm X GM1'), gY = await nhomMoi('Nhóm Y GM1'), gZ = await nhomMoi('Nhóm Z GM1'), gW = await nhomMoi('Nhóm W GM1');
  const x1 = await monMoi('Món X1', gX), x2 = await monMoi('Món X2 ẩn', gX), y1 = await monMoi('Món Y1', gY), z1 = await monMoi('Món Z1', gX), t1 = await monMoi('Topping T1', 'topping');
  await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [x2]);
  await don('completed', '2026-11-30T08:00:00', [[x1, 3], [x2, 2]]);          // gX: 3 + 2 (món ẩn vẫn tính)
  await don('refunded', '2026-11-30T08:30:00', [[x1, 2]]);                       // hoàn hết → không tính
  await don('cancelled', '2026-11-29T10:00:00', [[x1, 7]]);                      // huỷ → không tính
  await don('completed', '2026-11-01T00:00:00', [[y1, 5]]);                      // ngay TRÊN ngưỡng: ngày −29 → vào
  await don('completed', '2026-10-31T23:59:59', [[y1, 100]]);                    // ngay DƯỚI ngưỡng: ngày −30 → ra
  await don('completed', '2026-11-15 10:00:00', [[y1, 1]]);                      // dạng giờ cũ (CURRENT_TIMESTAMP, dấu cách) vẫn tính
  await don('completed', '2026-11-20T09:00:00', [[z1, 4]]);                      // z1 còn ở gX lúc bán, chuyển sang gZ ngay dưới
  await don('completed', '2026-11-25T09:00:00', [[t1, 50]]);                     // Topping bán nhiều nhất — máy chủ vẫn báo thật; "luôn cuối" là việc của màn
  await goi('chu', 'PUT', `/products/${z1}`, { category: gZ });

  await chay('B6 đếm', async () => {
    const truoc = js(await dsMa());
    const r = await goi('chu', 'GET', '/products/nhom/ban-chay');
    const d = Object.fromEntries((r.j.data || []).map((x) => [x.ma, Number(x.so_phan)]));
    k('B6i chủ quán GET /products/nhom/ban-chay → 200, mỗi nhóm một dòng { ma, so_phan } (cả nhóm 0 phần)', la(r, 200) && Array.isArray(r.j.data) && r.j.data.length === (await dsMa()).length && [gX, gY, gZ, gW, 'topping', 'juice', 'tea'].every((m) => m in d), moTa(r) + ' ' + js(d));
    k('B6j gX = 5: 3 + 2 (món ẩn tính), đơn hoàn hết (2) và đơn huỷ (7) KHÔNG tính', d[gX] === 5, js(d));
    k('B6k gY = 6: ngày −29 (5) vào, ngày −30 (100) ra, dạng giờ có dấu cách (1) vào', d[gY] === 6, js(d));
    k('B6l món đổi nhóm tính theo nhóm HIỆN TẠI: gZ = 4, gX không còn 4', d[gZ] === 4 && d[gX] === 5, js(d));
    k('B6m nhóm không bán = 0 (gW, juice, tea); Topping báo đúng số thật 50', d[gW] === 0 && d.juice === 0 && d.tea === 0 && d.topping === 50, js(d));
    k('B6n chỉ ĐỌC: thứ tự nhóm không đổi sau khi đếm', js(await dsMa()) === truoc);
    k('B6o quản lý (sua_mon_gia) đọc được; nhân viên → 403; không đăng nhập → 401', la(await goi('ql', 'GET', '/products/nhom/ban-chay'), 200) && la(await goi('nv', 'GET', '/products/nhom/ban-chay'), 403) && la(await goi(null, 'GET', '/products/nhom/ban-chay'), 401));
    k('B6p khoá trong tuần lệch ngày: hôm sau 2026-12-01 → cửa sổ trượt (11-01 ra, 11-02 vào): gY còn 1', await (async () => {
      datGio('2026-12-01T09:00:00'); const d2 = await dem2(); datGio('2026-11-30T09:00:00'); return d2[gY] === 1;
    })());
  });
  await chay('B6 xếp', async () => {
    const chung = await nap('pages', 'Kho', 'chung.js');
    const ds = (await goi('chu', 'GET', '/products/nhom')).j.data || [];
    const d = await dem2();
    const moi = f(chung, 'xepBanChay')(ds, d);
    const luu = await goi('chu', 'PUT', '/products/nhom-thu-tu', { ma: moi });
    const sau = await dsMa();
    const khong0 = ds.map((g) => g.ma).filter((m) => !(d[m] > 0) && m !== 'topping');
    k('B6q nối cả đường: đếm → xepBanChay → PUT nhom-thu-tu (cùng đường cũ) lưu được 200 và thứ tự đọc lại = thứ tự đã xếp', la(luu, 200) && js(sau) === js(moi), moTa(luu));
    k('B6r sau khi bấm: gY (6) · gX (5) · gZ (4) đứng đầu; nhóm 0 phần giữ thứ tự cũ; Topping cuối', js(sau.slice(0, 3)) === js([gY, gX, gZ]) && sau[sau.length - 1] === 'topping' && js(sau.slice(3, -1)) === js(khong0), js(sau));
    // quầy dựng tab từ GET /products: nhóm xếp theo nhom_thu_tu của từng món (BanHangMoi.jsx) — phải ra ĐÚNG thứ tự vừa lưu
    const menu = await goi('chu', 'GET', '/products');
    const mon = Array.isArray(menu.j) ? menu.j : (menu.j.data || menu.j.products || []);
    const tab = [...new Map(mon.map((p) => [p.category, p.nhom_thu_tu])).entries()].sort((a, b) => a[1] - b[1]).map(([m]) => m);
    k('B6s quầy (GET /products → tab theo nhom_thu_tu) thấy các nhóm có món đúng thứ tự mới: gY · gX · gZ đầu, Topping cuối', tab.length >= 4 && js(tab.slice(0, 3)) === js([gY, gX, gZ]) && tab[tab.length - 1] === 'topping' && js(tab) === js(sau.filter((m) => tab.includes(m))), js(tab) + ' · HTTP ' + menu.status);
  });

  muc('[C] B5 — co_dinh trong GET /products/nhom; xoá nhóm: rỗng xoá được, còn món (kể cả ẩn) → 409, Topping → 409');
  await chay('B5 máy chủ', async () => {
    const r = await goi('ql', 'GET', '/products/nhom');
    const g = Object.fromEntries((r.j.data || []).map((x) => [x.ma, x.co_dinh]));
    k('B5h GET /products/nhom trả co_dinh: Topping = true, mọi nhóm khác = false (màn không chép mã nhóm)', la(r, 200) && g.topping === true && Object.entries(g).filter(([m]) => m !== 'topping').every(([, v]) => v === false), js(g));
    const rong = await nhomMoi('Rỗng GM1');
    const x = await goi('chu', 'DELETE', `/products/nhom/${rong}`);
    const sauDs = ((await goi('ql', 'GET', '/products/nhom')).j.data || []).map((n) => n.ma);
    const kho = ((await goi('chu', 'GET', '/kho/san-pham')).j.nhom_mon || []).map((n) => n.ma);
    k('B5i xoá nhóm RỖNG → 200; biến mất ở danh sách nhóm (quầy / App) và ở Kho', la(x, 200) && !sauDs.includes(rong) && !kho.includes(rong) && !(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [rong])), moTa(x));
    const con = await nhomMoi('Còn món ẩn GM1'); const mA = await monMoi('Món ẩn GM1', con);
    await ghiDb('UPDATE pos_products SET is_active = 0 WHERE id = ?', [mA]);
    const c1 = await goi('chu', 'DELETE', `/products/nhom/${con}`);
    k('B5j nhóm chỉ còn một món ẨN → 409 NHOM_CON_MON, nhóm còn nguyên', la(c1, 409, 'NHOM_CON_MON') && !!(await mot('SELECT 1 AS c FROM pos_nhom_mon WHERE ma = ?', [con])), moTa(c1));
    await goi('chu', 'PUT', `/products/${mA}`, { category: gW });
    const c2 = await goi('chu', 'DELETE', `/products/nhom/${con}`);
    k('B5k chuyển món sang nhóm khác rồi xoá → 200 (luồng hợp lệ — K5)', la(c2, 200), moTa(c2));
    const tp = await goi('chu', 'DELETE', '/products/nhom/topping');
    k('B5l nhóm Topping → 409 NHOM_CO_DINH (kể cả chủ quán), vẫn còn nguyên', la(tp, 409, 'NHOM_CO_DINH') && !!(await mot("SELECT 1 AS c FROM pos_nhom_mon WHERE ma = 'topping'")), moTa(tp));
    const nv = await goi('nv', 'DELETE', `/products/nhom/${gW}`);
    k('B5m nhân viên xoá nhóm → 403', la(nv, 403), moTa(nv));
  });

  muc('[C] Nhóm sản phẩm khách mới — hàm dùng chung (CaiDat/nhomKhachMoi.js) chạy THẬT với api trỏ vào máy chủ thử');
  await chay('KM', async () => {
    // api của client dùng import.meta.env (không chạy được trong node) → chép module sang thư mục tạm, thay dòng import bằng api gọi thẳng máy chủ thử.
    const nguon = doc('pages', 'CaiDat', 'nhomKhachMoi.js');
    const stub = `const api = { get: async (u) => (await fetch(${JSON.stringify(goc)} + u, { headers: { Authorization: 'Bearer ${the.chu}' } })).json(),
      put: async (u, b) => (await fetch(${JSON.stringify(goc)} + u, { method: 'PUT', headers: { Authorization: 'Bearer ${the.chu}', 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json() };`;
    const dich = path.join(THU_MUC, 'nhomKhachMoi.mjs');
    fs.writeFileSync(dich, nguon.replace(/import \{ api \} from '[^']*';/, stub));
    const m = await import(pathToFileURL(dich).href);
    const truoc = await f(m, 'taiNhomKhachMoi')();
    const dsKhoa = ['tea_101', 'juice_7', 'loai_co_gach_9'];
    const so = await f(m, 'luuNhomKhachMoi')(new Set(dsKhoa));
    const doc2 = await f(m, 'taiNhomKhachMoi')();
    const that = await goi('chu', 'GET', '/product-groups/khach_moi/members');
    k('KM1 lưu 3 món → trả 3; tải lại ra ĐÚNG tập đó; máy chủ có đủ 3 dòng (type có dấu "_" tách đúng id ở cuối)',
      so === 3 && js([...doc2].sort()) === js([...dsKhoa].sort()) && (that.j.data?.members || []).length === 3
      && (that.j.data?.members || []).some((x) => x.sx_product_type === 'loai_co_gach' && x.sx_product_id === 9), js([so, [...doc2], that.j]));
    k('KM2 lưu tập rỗng → xoá hết (máy chủ thay thế toàn bộ), tải lại rỗng', await f(m, 'luuNhomKhachMoi')(new Set()) === 0 && (await f(m, 'taiNhomKhachMoi')()).size === 0 && truoc instanceof Set);
    const t = new Set(['a_1']);
    const doi = f(m, 'doiThanhVien');
    k('KM3 doiThanhVien tick / bỏ tick, KHÔNG sửa tập cũ', doi(t, 'b_2').has('b_2') && !t.has('b_2') && !doi(t, 'a_1').has('a_1') && t.has('a_1'));
  });
  await new Promise((ok) => sv.close(ok));
}

(async () => {
  console.log('\nTHỬ GON-MENU-1 — Quản lý gọn · Kho › Thiết lập gánh món / nhóm / giá / in phiếu kho · B5 xoá nhóm · B6 xếp theo bán chạy');
  try { await phanClient(); } catch (e) { k('phần client: bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  try { await phanMayChu(); } catch (e) { noiLai(); k('phần máy chủ: bài chạy hết mục', false, e.stack?.split('\n').slice(0, 3).join(' | ')); }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ */ }
  process.exit(hong ? 1 : 0);
})().catch((e) => { noiLai(); console.error('Bài thử sập: ' + (e.stack || e)); process.exit(2); });
