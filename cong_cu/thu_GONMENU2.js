#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GON-MENU-2 — mỗi thứ MỘT chỗ: nhóm món chỉ ở Kho › Thiết lập › Món & công thức; Quản lý chỉ còn việc của quán (4 khối, ô tìm không trỏ sang Kho);
 *  /settings trần không còn trang Cài đặt cũ; Kho hai tầng tách bạch (⚙ Thiết lập ⇄ ← Việc hằng ngày).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (NhomGiaBan còn bảng Nhóm món + ToppingToiDa, menu.js còn LOI_TAT + khối Tiền & báo cáo, chưa có CaiDat/theCaiDat.js,
 *  Kho vẽ hai hàng cùng lúc).
 *  Chạy ở GỐC kho POS:  node cong_cu/thu_GONMENU2.js  [--may-chu <thư mục server>]   (in "n đạt · m hỏng"; --may-chu cho bản sao đột biến, viec/GON-MENU-2/dot_bien.py)
 *  Chỉ đọc client/src (hàm thuần nạp bằng import() + cấu trúc nguồn đã bỏ chú thích — kiểm mẫu nguy hiểm BIẾN MẤT, E11) và đối chiếu route với server/routes/products.js.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const GOC_BAN = path.dirname(MAY_CHU);
const SRC = path.join(GOC_BAN, 'client', 'src');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const js = (x) => JSON.stringify(x);
// bỏ chú thích khối, dòng, và chú thích cuối dòng (đứng sau khoảng trắng / dấu câu — không đụng "https://")
const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/(^|[ \t;,{}()])\/\/.*$/gm, '$1');
const doc = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8'); } catch { return ''; } };
const sx = (...p) => sach(doc(...p));
const nap = async (...p) => { try { return await import(pathToFileURL(path.join(SRC, ...p)).href); } catch (e) { return { loiNap: e.message }; } };
const f = (X, ten) => (typeof X[ten] === 'function' ? X[ten] : () => { throw new Error('thiếu hàm ' + ten + (X.loiNap ? ' (' + X.loiNap.slice(0, 80) + ')' : '')); });
const cayFile = (thuMuc) => fs.readdirSync(thuMuc, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? cayFile(path.join(thuMuc, d.name)) : /\.(jsx?|css)$/.test(d.name) ? [path.join(thuMuc, d.name)] : []));
const thu = (ten, fn) => { try { fn(); } catch (e) { k(ten, false, e.message.slice(0, 160)); } };
const chuQuan = () => true;
const chiCo = (...q) => (x) => q.includes(x);
const tenNut = (luoi) => luoi.map((g) => [g.ten, g.nut.map((n) => n.ten)]);

async function chay() {
  const menu = await nap('pages', 'QuanLy', 'menu.js');
  const the = await nap('pages', 'CaiDat', 'theCaiDat.js');
  const ng = sx('pages', 'CaiDat', 'NhomGiaBan.jsx'), dsm = sx('pages', 'Kho', 'DanhSachMon.jsx'), idx = sx('pages', 'Kho', 'index.jsx');
  const st = sx('pages', 'Settings.jsx'), app = sx('App.jsx'), ql = sx('pages', 'QuanLy', 'QuanLy.jsx'), menuNguon = sx('pages', 'QuanLy', 'menu.js');
  const css = sach(doc('pages', 'Kho', 'kho.css'));
  const sp = (() => { try { return sach(fs.readFileSync(path.join(MAY_CHU, 'routes', 'products.js'), 'utf8')); } catch { return ''; } })();
  const tatCa = cayFile(SRC).map((p) => [path.relative(SRC, p), sach(fs.readFileSync(p, 'utf8'))]);
  const dinhNghia = (re) => tatCa.filter(([, s]) => re.test(s)).map(([p]) => p);

  muc('[A1] Nhóm món — NhomGiaBan hết bảng nhóm; DanhSachMon còn đủ việc cũ (K5)');
  k('A1a NhomGiaBan: không còn bảng Nhóm món (function NhomMon / <NhomMon), không "Xem trước", không gọi /products/nhom, không công tắc hien_quay / hien_app',
    !/function NhomMon\b|<NhomMon\b|<ToppingToiDa\b|Xem trước|\/products\/nhom|hien_quay|hien_app/.test(ng), js(ng.match(/function NhomMon\b|<NhomMon\b|<ToppingToiDa\b|Xem trước|\/products\/nhom|hien_quay|hien_app/g)));
  k('A1b không có NhomMon ở BẤT KỲ file client nào (không bản thứ hai ở chỗ khác)', dinhNghia(/function NhomMon\b/).length === 0, js(dinhNghia(/function NhomMon\b/)));
  k('A1c DanhSachMon giữ đủ việc cũ: + Nhóm mới · bút chì đổi tên · ↑ ↓ thứ tự nhóm · xoá nhóm rỗng · xếp theo bán chạy',
    /\+ Nhóm mới/.test(dsm) && /<Pencil\b/.test(dsm) && /aria-label="Nhóm lên"/.test(dsm) && /aria-label="Nhóm xuống"/.test(dsm) && />Xoá nhóm</.test(dsm) && /Xếp theo bán chạy \(30 ngày\)/.test(dsm)
    && /api\.put\('\/products\/nhom-thu-tu'/.test(dsm) && /api\.get\('\/products\/nhom\/ban-chay'\)/.test(dsm));

  muc('[A2] Bút chì nhóm: hai công tắc gọi ĐÚNG route NHOM-MON-1; nhóm Topping chỉ có số phần tối đa; dòng "Khách thấy trên App" ở đầu danh sách');
  const congTac = (cot) => new RegExp('api\\.put\\(`/products/nhom/\\$\\{[^}]+\\}`, \\{ ' + cot + ': [^}]*\\}\\)').test(dsm);
  k('A2a có công tắc "Hiện ở quầy" gọi PUT /products/nhom/:ma { hien_quay } và "Hiện trên App" gọi { hien_app }',
    /Hiện ở quầy/.test(dsm) && /Hiện trên App/.test(dsm) && congTac('hien_quay') && congTac('hien_app'), js(dsm.match(/api\.put\(`\/products\/nhom\/[^\n]*/g)));
  k('A2b hai route đó CÓ THẬT ở máy chủ (PUT /nhom/:ma nhận hien_quay / hien_app; GET /nhom/xem-truoc) — không viết route mới',
    /router\.put\('\/nhom\/:ma'/.test(sp) && /\['hien_quay', 'hien_app'\]/.test(sp) && /router\.get\('\/nhom\/xem-truoc'/.test(sp));
  const kTopping = dsm.indexOf('nhap?.coDinh &&'), kThuong = dsm.indexOf('nhap && !nhap.coDinh');
  const khoiTopping = kTopping >= 0 && kThuong > kTopping ? dsm.slice(kTopping, kThuong) : '';
  k('A2c bút chì nhóm Topping (co_dinh): mở khối có <ToppingToiDa />, KHÔNG có ô đổi tên / Lưu nhóm / Xoá nhóm / công tắc',
    /<ToppingToiDa \/>/.test(khoiTopping) && !/Lưu nhóm|Xoá nhóm|Hiện ở quầy|Hiện trên App|placeholder/.test(khoiTopping) && /import ToppingToiDa from '\.\.\/CaiDat\/ToppingToiDa'/.test(dsm), js(khoiTopping.slice(0, 80)));
  // QUYEN-RA-1 L5 (chủ quán duyệt 06.12): bút chì nhóm thường theo quyền "Sửa món, giá, nhóm món" (sua_mon_gia); nhóm Topping cố định (chỉ mở số phần) giữ chủ / quản lý
  k('A2d bút chì vẽ cho MỌI nhóm có mã (kể cả Topping): không còn điều kiện !n.co_dinh trước Pencil; đưa coDinh vào ô nhập; nhóm thường đòi sua_mon_gia',
    /n\.ma && \(duocSua \|\| \(quanLy && n\.co_dinh\)\) && <button[^\n]*<Pencil\b/.test(dsm) && /coDinh: !!n\.co_dinh/.test(dsm) && !/!n\.co_dinh &&[^\n]*Pencil/.test(dsm));
  k('A2i <ToppingToiDa /> chỉ được VẼ ở MỘT file của client: Kho/DanhSachMon.jsx (không còn ở Giá bán, Cài đặt…)', js(dinhNghia(/<ToppingToiDa\b/)) === js([path.join('pages', 'Kho', 'DanhSachMon.jsx')]), js(dinhNghia(/<ToppingToiDa\b/)));
  k('A2e nhóm Topping vẫn hiện chữ "nhóm cố định" (không có ô đổi tên / công tắc ở khối thường)', /n\.co_dinh && <span[^>]*>nhóm cố định<\/span>/.test(dsm) && /nhap && !nhap\.coDinh &&/.test(dsm));
  k('A2f bật / tắt xong KHÔNG đóng bút chì (lam có đối số giuMo, chỉ setNhap(null) khi !giuMo); hai công tắc đều truyền giuMo',
    /const lam = async \(viec, loiBao, viecLoi, giuMo\)/.test(dsm) && /if \(!giuMo\) setNhap\(null\)/.test(dsm) && /hien_quay: [^\n]*\), [^\n]*, true\)/.test(dsm) && /hien_app: [^\n]*\), [^\n]*, true\)/.test(dsm),
    js((dsm.match(/const lam[^\n]*/) || [])[0]));
  k('A2g công tắc khoá khi không có quyền sua_mon_gia (QUYEN-RA-1 tách khỏi manage_settings) hoặc đang lưu (máy chủ vẫn kiểm lần nữa)', /const duocSua = hasPermission\('sua_mon_gia'\)/.test(dsm) && /disabled=\{!duocSua \|\| dang\}/.test(dsm));
  k('A2h dòng "Khách thấy trên App: …" CHỈ chủ / quản lý: gọi /products/nhom/xem-truoc có điều kiện quanLy, vẽ ở ĐẦU danh sách (trước ô "Tìm món"), mỗi nhóm kèm số món trong ngoặc',
    /quanLy && api\.get\('\/products\/nhom\/xem-truoc'\)/.test(dsm) && dsm.includes('Khách thấy trên App:') && dsm.indexOf('Khách thấy trên App:') < dsm.indexOf('placeholder="Tìm món"') && /\(\$\{[^}]*\}\)/.test(dsm));

  k('A2j công tắc ghi ĐÚNG giá trị và đúng nhãn: tick → 1, bỏ tick → 0 (hien_quay: bat ? 1 : 0, hien_app: bat ? 1 : 0); ô "Hiện ở quầy" đọc nhomSua.hien_quay + gọi batQuay; ô "Hiện trên App" đọc nhomSua.hien_app + gọi batApp; mỗi hàm chỉ ghi cột của mình',
    /const batQuay = [^\n]*\{ hien_quay: bat \? 1 : 0 \}/.test(dsm) && /const batApp = [^\n]*\{ hien_app: bat \? 1 : 0 \}/.test(dsm) && !/const batQuay = [^\n]*hien_app/.test(dsm) && !/const batApp = [^\n]*hien_quay/.test(dsm)
    && /checked=\{!!nhomSua\.hien_quay\}[^\n]*batQuay\(e\.target\.checked\)[^\n]*> Hiện ở quầy/.test(dsm) && /checked=\{!!nhomSua\.hien_app\}[^\n]*batApp\(e\.target\.checked\)[^\n]*> Hiện trên App/.test(dsm));
  k('A2k dòng "Khách thấy trên App" tải lại mỗi khi dl đổi (phụ thuộc [dl, quanLy]) và KHÔNG vẽ lúc chưa tải xong (xem khởi tạo null, vẽ khi quanLy && xem) — không hiện "chưa có món nào" khi chưa biết (CLAUDE.md §5.8)',
    /const \[xem, setXem\] = useState\(null\)/.test(dsm) && /\}, \[dl, quanLy\]\);/.test(dsm) && /\{quanLy && xem && <p className="kho-nho">Khách thấy trên App:/.test(dsm)
    && /\.catch\(\(e\) => \{ setXem\(null\); baoLoiTu\('tải nhóm khách thấy trên App', e\); \}\)/.test(dsm), js(dsm.match(/const \[xem[^\n]*/)));

  muc('[A3] Tab "Giá bán" — đổi tên, câu đầu trang mới; bảng giá + tick voucher + MỘT nút lưu còn nguyên (K5)');
  k('A3a Kho › Thiết lập: tab mã nhomgia tên "Giá bán", quyền sua_mon_gia (QUYEN-RA-1 L22 — cùng cổng máy chủ giá); không còn chữ "Nhóm & giá bán" ở BẤT KỲ file client nào',
    /ma: 'nhomgia', ten: 'Giá bán', quyen: 'sua_mon_gia'/.test(idx) && dinhNghia(/Nhóm & giá bán/).length === 0, js(dinhNghia(/Nhóm & giá bán/)));
  const tho = cayFile(SRC).filter((p) => /Nhóm & giá bán/.test(fs.readFileSync(p, 'utf8'))).map((p) => path.relative(SRC, p));
  k('A3a2 kể cả CHÚ THÍCH: không file nào của client/src còn chữ "Nhóm & giá bán" (chú thích sai tên tab là hồ sơ sai — K1)', tho.length === 0, js(tho));
  k('A3b câu đầu trang NGUYÊN VĂN: "Giá từng món sửa ở Món & công thức; ở đây chỉnh giá hàng loạt, nhóm đặc biệt và món tặng khách mới." — câu cũ đã bỏ',
    ng.includes('Giá từng món sửa ở Món & công thức; ở đây chỉnh giá hàng loạt, nhóm đặc biệt và món tặng khách mới.') && !/Giá sửa ở Kho › Sản phẩm/.test(ng));
  k('A3c NhomGiaBan giữ: bảng "Quản lý giá bán", tick "Voucher KH mới" + "SP đặc biệt", updatePricesBatch, luuNhomKhachMoi, MỘT nút lưu chung (đúng 1 onClick={luuTatCaThayDoi}), thanh ThanhLuu',
    /Quản lý giá bán/.test(ng) && /Voucher KH mới/.test(ng) && /SP đặc biệt/.test(ng) && /updatePricesBatch/.test(ng) && /luuNhomKhachMoi\(/.test(ng) && /<ThanhLuu\b/.test(ng)
    && (ng.match(/onClick=\{luuTatCaThayDoi\}/g) || []).length === 1);
  k('A3e bảng giá 7 cột nằm trong khung cuộn ngang (overflowX auto) — màn hẹp (390 / 820 px) không tràn trang (Chrome đo: scrollWidth 886 / 914 trước khi bọc)',
    /<div style=\{\{ overflowX: 'auto' \}\}>\s*<table className="table">[\s\S]*<\/table>\s*<\/div>/.test(ng));
  thu('A3d', () => k('A3d dấu trang cũ /settings?the=products → /kho?muc=nhomgia, inPhieu → /kho?muc=caidat vẫn đúng (mã tab nhomgia GIỮ)',
    f(menu, 'duongMoiCuaThe')('products') === '/kho?muc=nhomgia' && f(menu, 'duongMoiCuaThe')('inPhieu') === '/kho?muc=caidat'));

  muc('[B1] Quản lý — ô tìm chỉ tìm nút của Quản lý, không trỏ sang Kho / khách');
  k('B1a menu.js hết LOI_TAT và nhóm "Ở Kho và Khách hàng"', !/LOI_TAT|Ở Kho và Khách hàng/.test(menuNguon), js(menuNguon.match(/LOI_TAT|Ở Kho và Khách hàng/g)));
  thu('B1', () => {
    const tim = f(menu, 'timMuc');
    const lois = (q, quyen = chuQuan) => tim(q, quyen).flatMap((g) => g.nut).map((n) => n.to);
    const ngoai = (ds) => ds.filter((to) => /^\/(kho|customers|reports|refunds)\b/.test(to));
    for (const q of ['giá bán', 'gia ban', 'nhóm món', 'công thức', 'nguyên liệu', 'in phiếu kho', 'danh sách khách', 'khách hàng', 'báo cáo', 'đối soát', 'hoàn tiền', 'doanh thu']) {
      k(`B1b gõ "${q}" → không ra lối nào sang Kho / Khách hàng / Báo cáo / Hoàn tiền`, ngoai(lois(q)).length === 0, js(ngoai(lois(q))));
    }
    k('B1c tìm "pin" vẫn ra đúng MỘT nút "PIN chủ quán" → /settings?the=pin (K5 — ô tìm vẫn chạy với nút của Quản lý)', f(menu, 'nutDuyNhat')(tim('pin', chuQuan))?.to === '/settings?the=pin');
    k('B1d tìm "máy in" vẫn ra "In bill & tem" (từ khoá cũ của chính nút)', lois('may in').includes('/invoice-settings'), js(lois('may in')));
    k('B1e chuỗi rỗng → đúng 4 khối, không khối phụ', tim('', chuQuan).length === 4, js(tim('', chuQuan).map((g) => g.ten)));
  });

  muc('[B2] Quản lý — 4 khối; Báo cáo / Đối soát / Hoàn tiền chỉ còn lối ở "Hôm nay" và màn Đơn hàng');
  thu('B2', () => {
    const luoi = f(menu, 'luoiQuanLy')(chuQuan);
    k('B2a chủ quán thấy ĐÚNG 4 khối: Khách & thẻ · Khuyến mãi · Nhân viên · Cài đặt quán', js(luoi.map((g) => g.ten)) === js(['Khách & thẻ', 'Khuyến mãi', 'Nhân viên', 'Cài đặt quán']), js(luoi.map((g) => g.ten)));
    const to = luoi.flatMap((g) => g.nut.map((n) => n.to));
    k('B2b không nút nào mở /reports hay /refunds (lưới Quản lý)', !to.some((t) => /^\/(reports|refunds)/.test(t)), js(to.filter((t) => /^\/(reports|refunds)/.test(t))));
    k('B2c số nút giữ: Khách & thẻ 3 · Khuyến mãi 6 (+ Thông báo cho khách THONG-BAO-KM-1, + Đợt giảm giá GIAM-DOT-1) · Nhân viên 4 (+ Nhật ký Cài đặt NHATKY-CAIDAT-1, + Nhật ký hoạt động NHAT-KY-1) · Cài đặt quán 13 (K5 — không bớt oan; 7 + Âm thanh AM-THANH-1 + Đánh giá Google DANH-GIA-1 + Cỡ ly CO-LY-1 + Nhãn món + Nhu cầu món ANH-O-2 + Kênh bán KENH-1a)', js(luoi.map((g) => g.nut.length)) === js([3, 6, 4, 13]), js(luoi.map((g) => g.nut.length)));
    k('B2d nhân viên chỉ có view_reports → lưới trống (không còn khối báo cáo); chỉ có approve_refund → cũng trống', f(menu, 'luoiQuanLy')(chiCo('view_reports')).length === 0 && f(menu, 'luoiQuanLy')(chiCo('approve_refund')).length === 0);
    k('B2e Hoàn tiền vẫn mở được từ màn Đơn hàng (loiThem orders, quyền approve_refund) — K5', js(f(menu, 'loiThem')('orders', chuQuan).map((l) => l.to)) === js(['/refunds']) && f(menu, 'loiThem')('orders', chiCo('view_reports')).length === 0);
    k('B2f "Hôm nay" vẫn là lối mở Báo cáo / Đối soát ở thanh trái và điện thoại (quyền view_reports) — K5', js(f(menu, 'dungMenu')(chuQuan).mayTinh.filter((m) => m.to === '/hom-nay').length) === '1' && f(menu, 'dungMenu')(chuQuan).dienThoai.some((m) => m.to === '/hom-nay'));
  });
  // QUYEN-RA-1 L17: ba đường giữ nguyên, gác đúng quyền máy chủ (không quyền → về trang chủ)
  // soát QUYEN-RA-1 lần 1: /reports gác danh sách QUYEN_BAO_CAO (view_reports · sua_khach · refund_package) — thẻ Gói SP là lối vào của người giữ gói
  k('B2g App.jsx còn đủ đường cũ /reports · /refunds · /hom-nay (dấu trang không gãy), gác QUYEN_BAO_CAO / approve_refund / view_reports', /path="reports" element=\{<CanQuyen quyen=\{QUYEN_BAO_CAO\}><Reports \/>/.test(app)
    && /path="refunds" element=\{<CanQuyen quyen="approve_refund"><Refunds \/>/.test(app) && /path="hom-nay" element=\{<CanQuyen quyen="view_reports"><Reports \/>/.test(app));
  k('B2h QuanLy.jsx không còn icon Wallet / khối tiền', !/Wallet/.test(ql) && !/Tiền & báo cáo/.test(menuNguon));

  muc('[B3] /settings trần (hoặc ?the= lạ) → /quan-ly; thẻ hợp lệ giữ; trang Cài đặt cũ gỡ hẳn');
  thu('B3 hàm', () => {
    const hop = f(the, 'laTheCaiDat');
    const tuMenu = [...menuNguon.matchAll(/\/settings\?the=(\w+)/g)].map((m) => m[1]);
    k('B3a MỌI nút của Quản lý trỏ /settings?the=<mã> đều là thẻ hợp lệ (K5 — không nút nào bị đẩy về /quan-ly; 21 nút sau ghép GIAM-DOT-1 + CO-LY-1 + ANH-O-2 thêm Nhãn món, Nhu cầu món + KENH-1a Kênh bán)', tuMenu.length === 21 && tuMenu.every((t) => hop(t)), js(tuMenu.filter((t) => !hop(t))) + ' · ' + tuMenu.length);
    k('B3b rỗng / thiếu / lạ → KHÔNG hợp lệ (chuyển về /quan-ly): "" · null · undefined · "lạ" · "constructor" · "__proto__" · "toString"', ['', null, undefined, 'lạ', 'constructor', '__proto__', 'toString', 'hasOwnProperty'].every((t) => hop(t) === false), js(['', null, 'constructor'].map(hop)));
    k('B3c thẻ packages (tạm ngưng, không có nút) và thẻ rewards / signup (mở từ màn Điểm & quà) vẫn hợp lệ — K5', hop('packages') && hop('rewards') && hop('signup') && hop('loyalty'));
    // QUYEN-THEM-1: appKh mở bằng MỘT trong các quyền thêm của thẻ (chủ quán luôn có) — mảng mã; thẻ "Ai được làm gì" chỉ chủ quán (luật 4)
    k('B3d quyền từng thẻ do Settings.jsx đọc cùng bảng với App.jsx (QUYEN_THE) — một nguồn; pin = chi_chu_quan, appKh = chủ quán hoặc quyền thêm của thẻ, permissions = chi_chu_quan, users = manage_users',
      the.QUYEN_THE?.pin === 'chi_chu_quan' && JSON.stringify(the.QUYEN_THE?.appKh) === JSON.stringify(['chi_chu_quan', 'qt_hoa_don', 'qt_ban_khong_kiem', 'qt_thong_bao', 'qt_xoa_tk_khach'])
      && the.QUYEN_THE?.permissions === 'chi_chu_quan' && the.QUYEN_THE?.users === 'manage_users' && the.QUYEN_THE?.goiNap === 'manage_products',
      js({ appKh: the.QUYEN_THE?.appKh, permissions: the.QUYEN_THE?.permissions }));
  });
  k('B3e App.jsx: route settings — thẻ đã dời → Kho, thẻ hợp lệ → <Settings />, còn lại → <Navigate to="/quan-ly" replace />',
    /if \(moi\) return <Navigate to=\{moi\} replace \/>;\s*return laTheCaiDat\(the\) \? <Settings \/> : <Navigate to="\/quan-ly" replace \/>;/.test(app) && /const moi = duongMoiCuaThe\(the\)/.test(app) && /path="settings" element=\{<CaiDat\b/.test(app));
  const hasOwnMoi = tatCa.filter(([, s]) => /Object\.hasOwn\b/.test(s)).map(([p]) => p);
  k('B3i client/src không dùng Object.hasOwn (Safari < 15.4 / Chrome < 93 ném TypeError — laTheCaiDat bọc MỌI trang /settings; luật R8 của GIAODIEN-4)', hasOwnMoi.length === 0, js(hasOwnMoi));
  k('B3f Settings.jsx hết trang Cài đặt cũ: không NHOM_THE / theRieng / hàng nhóm (nhomHienDuoc, chonNhom) / <CongQr; không còn bảng quyền chép riêng',
    !/NHOM_THE|theRieng|nhomHienDuoc|chonNhom|theTrongNhom|CongQr|const TAB_PERMISSION = \{/.test(st) && /from '\.\/CaiDat\/theCaiDat'/.test(st), js(st.match(/NHOM_THE|theRieng|nhomHienDuoc|chonNhom|theTrongNhom|CongQr|const TAB_PERMISSION = \{/g)));
  k('B3g Settings.jsx giữ thẻ riêng: nút "← Cài đặt" + tiêu đề theo thẻ (TEN_THE) — K5', /<NutLui\b[^>]*den="\/quan-ly"[^>]*ten="Cài đặt"/.test(st) && /TEN_THE\[tab\]/.test(st));
  k('B3h dòng "Cổng QR" (CongQr, TINGEE-1) không mất theo trang cũ: vẽ ở đầu trang Quản lý, chỉ khi có quyền manage_settings',
    /import CongQr from '\.\.\/CaiDat\/CongQr'/.test(ql) && /hasPermission\('manage_settings'\) && <CongQr \/>/.test(ql));

  muc('[C] Kho hai tầng — MỘT hàng tại một lúc: ⚙ Thiết lập ⇄ ← Việc hằng ngày');
  const tab = (ten) => [...(((idx.match(new RegExp('const ' + ten + ' = \\[([\\s\\S]*?)\\];')) || [])[1]) || '').matchAll(/ma: '([^']*)'/g)].map((x) => x[1]);
  k('C2a thứ tự hàng Thiết lập: Món & công thức · Giá bán · Nguyên liệu · Nhà cung cấp (KHO-SUA-LOAT-1 E0) · Định mức · Hao hụt · Cài đặt kho', js(tab('TAB_THIET_LAP')) === js(['sp', 'nhomgia', 'nl', 'ncc', 'dm', 'haohut', 'caidat']), js(tab('TAB_THIET_LAP')));
  k('C0 hàng chính 6 tab (VIEC-DUYET-1: Việc hôm nay dời sang mục Việc)', js(tab('TAB_CHINH')) === js(['pc', 'ton', 'nh', 'ps', 'dh', 'phieu']), js(tab('TAB_CHINH')));
  const m = idx.match(/quanLy && laThietLap\(tab\)\s*\?\s*(<div[\s\S]*?<\/div>)\s*:\s*(<div[\s\S]*?<\/div>)/);
  const thietLap = m ? m[1] : '', chinh = m ? m[2] : '';
  k('C2b đang ở Thiết lập (chủ / quản lý): CHỈ vẽ hàng Thiết lập — không TAB_CHINH.map, không nút Thiết lập', !!m && /TAB_THIET_LAP\.filter\(duoc\)\.map\(nutTab\)/.test(thietLap) && !/TAB_CHINH/.test(thietLap) && !/> Thiết lập<\/button>/.test(thietLap), js(thietLap.slice(0, 120)));
  k('C2c đầu hàng Thiết lập có nút "← Việc hằng ngày" về hàng chính (doiTab(\'pc\') — tab đầu Pha chế từ VIEC-DUYET-1; vẫn hỏi khi còn thay đổi chưa lưu), đứng TRƯỚC các tab', /<button className="kho-tab" onClick=\{\(\) => doiTab\('pc'\)\}>← Việc hằng ngày<\/button>/.test(thietLap) && thietLap.indexOf('Việc hằng ngày') < thietLap.indexOf('TAB_THIET_LAP'));
  k('C1a đang ở tab chính: hàng chính + nút bánh răng "Thiết lập" (icon lucide — luật GIAO-DIEN-4b cấm emoji ⚙ trong mã Kho) ở CUỐI hàng, chỉ chủ / quản lý, mở tab đầu của Thiết lập (sp)', !!m && /TAB_CHINH\.map\(nutTab\)/.test(chinh) && /quanLy && <button className="kho-tab" onClick=\{\(\) => doiTab\('sp'\)\}><Settings className="ic" size="1em" \/> Thiết lập<\/button>/.test(chinh) && chinh.indexOf('TAB_CHINH') < chinh.indexOf('> Thiết lập</button>') && !/TAB_THIET_LAP/.test(chinh), js(chinh.slice(0, 120)));
  k('C1b nút Thiết lập cùng cỡ / kiểu các tab: lớp kho-tab thuần, không lớp riêng (thiet-lap) và kho.css hết luật riêng cho nó', !/thiet-lap|kho-tabs-con/.test(idx) && !/thiet-lap|kho-tabs-con/.test(css), js([idx.match(/thiet-lap|kho-tabs-con/g), css.match(/thiet-lap|kho-tabs-con/g)]));
  k('C3a /kho?muc=<mã> mở thẳng tab đó như cũ: hopLe + useState(timKiem.get(\'muc\')) nguyên (K5)',
    /const hopLe = \(ma\) => TAB_CHINH\.some\(\(t\) => t\.ma === ma\) \|\| ma === 'kk' \|\| ma === 'bg' \|\| \(quanLy && TAB_THIET_LAP\.some\(\(t\) => t\.ma === ma && duoc\(t\)\)\)/.test(idx) && /useState\(\(\) => \(hopLe\(timKiem\.get\('muc'\)\) \? timKiem\.get\('muc'\) : 'pc'\)\)/.test(idx));
  k('C3b điện thoại: hàng tab cuộn ngang, không tràn trang (.kho-tabs display:flex + overflow-x:auto)', /\.kho-tabs \{[^}]*display: flex[^}]*overflow-x: auto/.test(css));
  k('C3c quyền tab Giá bán như cũ: hàng Thiết lập lọc theo quyền (duoc) — người không manage_settings không thấy tab', /const duoc = \(t\) => !t\.quyen \|\| hasPermission\(t\.quyen\)/.test(idx));

  muc('[D2] K4 — ESLint: không định danh thiếu, không import thừa ở file việc này chạm (vite build vẫn xanh khi thiếu, chỉ lộ lúc chạy)');
  try {
    const { ESLint } = require(path.join(GOC, 'client', 'node_modules', 'eslint'));
    const e = new ESLint({ cwd: path.join(GOC_BAN, 'client'), overrideConfigFile: path.join(GOC, 'client', 'eslint.config.js') });
    const ds = ['pages/Settings.jsx', 'pages/CaiDat/NhomGiaBan.jsx', 'pages/CaiDat/theCaiDat.js', 'pages/Kho/index.jsx', 'pages/Kho/DanhSachMon.jsx', 'pages/QuanLy/QuanLy.jsx',
      'pages/QuanLy/menu.js', 'App.jsx'].map((x) => path.join(GOC_BAN, 'client', 'src', x));
    const kq = await e.lintFiles(ds);
    const loi = kq.flatMap((r) => r.messages.filter((x) => x.ruleId === 'no-undef' || x.ruleId === 'no-unused-vars' || x.fatal).map((x) => `${path.basename(r.filePath)}:${x.line} ${x.message}`));
    k('D2a ESLint trên 8 file client: 0 định danh thiếu, 0 biến / import thừa', kq.length === ds.length && loi.length === 0, loi.slice(0, 4).join(' | ') || `${kq.length} file`);
  } catch (e2) { k('D2a ESLint chạy được trên các file client', false, String(e2.message).slice(0, 160)); }
}

(async () => {
  console.log('\nTHỬ GON-MENU-2 — mỗi thứ MỘT chỗ: nhóm món ở Món & công thức · Quản lý 4 khối · /settings trần về Quản lý · Kho hai tầng');
  try { await chay(); } catch (e) { k('bài chạy hết mục', false, e.stack?.split('\n').slice(0, 2).join(' | ')); }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error('Bài thử sập: ' + (e.stack || e)); process.exit(2); });
