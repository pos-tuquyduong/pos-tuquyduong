/**
 * QuanLy/menu.js — menu POS (BH-2, chủ quán duyệt 27.10) và 8 nhóm trang Cài đặt (đường /quan-ly; GIAO-DIEN-6 đổi chữ tab "Quản lý" → "Cài đặt", TÊN VAI TRÒ "Quản lý" giữ) (GIAO-DIEN-2; GON-MENU-1 bỏ khối Món & giá; GON-MENU-2 bỏ khối Tiền & báo cáo). HÀM THUẦN: không React, không mạng.
 * Chỉ dời đường dẫn: mọi đường cũ vẫn mở được (App.jsx), quyền giữ đúng như từng mục cũ. Bài thử: cong_cu/thu_BH2.js.
 * `coQuyen(tên)` = hasPermission của AuthContext. Icon do Layout.jsx gắn theo đường dẫn.
 */

const hien = (coQuyen, quyen) => !quyen || [].concat(quyen).some((q) => coQuyen(q));   // QUYEN-THEM-1: danh sách = có MỘT quyền là hiện

const MAY_TINH = [
  { to: '/', ten: 'Bán hàng' },
  { to: '/hom-nay', ten: 'Báo cáo', quyen: 'view_reports' },
  { to: '/orders', ten: 'Đơn' },   // DON-GOP-1: một mục = đơn quầy + đơn App + đơn giao (trước là "Đơn hàng" + "Đơn App"); /don-app → /orders?loc=app (App.jsx)
  { to: '/viec', ten: 'Việc' },   // VIEC-DUYET-1 A1: giữa "Đơn" và "Khách hàng"; mọi vai trò (nhân viên thấy "Việc của tôi")
  { to: '/customers', ten: 'Khách hàng' },
  { to: '/kho', ten: 'Kho' },
  { to: '/quan-ly', ten: 'Cài đặt' },   // GIAO-DIEN-6: tab đổi chữ, đường dẫn /quan-ly GIỮ
];
// Điện thoại (GIAO-DIEN-5 D1, chủ quán chốt 30.11): Báo cáo (TEN-BAOCAO-1, trước 29.12 là "Hôm nay") · Đơn · BÁN HÀNG (nút tròn ở GIỮA) · Khách · Thêm. Không có quyền Báo cáo → 4 mục, Bán hàng vẫn là nút tròn.
const DIEN_THOAI = [
  { to: '/hom-nay', ten: 'Báo cáo', quyen: 'view_reports' },
  { to: '/orders', ten: 'Đơn' },
  { to: '/', ten: 'Bán hàng' },
  { to: '/customers', ten: 'Khách' },
  { to: null, ten: 'Thêm' },   // mở ngăn kéo THEM_DIEN_THOAI
];
// GIAO-DIEN-5 D4: ngăn "Thêm" trên điện thoại CHỈ chứa mục KHÔNG có ở thanh dưới. `hanhDong` = bấm là LÀM việc, không đổi màn (Màn khách: về Bán hàng + mở khung mã ghép).
const THEM_DIEN_THOAI = [
  { to: '/viec', ten: 'Việc & duyệt' },   // VIEC-DUYET-1 A1 (số vàng ở nút Thêm — Layout.jsx)
  { to: '/kho', ten: 'Kho' },
  { to: '/giao-hang', ten: 'Giao hàng' },
  { to: null, hanhDong: 'man-khach', ten: 'Màn khách' },
  { to: '/quan-ly', ten: 'Cài đặt' },
];

export function dungMenu(coQuyen) {
  const loc = (ds) => ds.filter((m) => hien(coQuyen, m.quyen));
  return { mayTinh: loc(MAY_TINH), dienThoai: loc(DIEN_THOAI), them: loc(THEM_DIEN_THOAI) };
}

/** Số cạnh mục menu: "Đơn" (/orders) = số đơn App chờ quầy nhận (đỏ — DON-GOP-1); "Việc" = việc / yêu cầu chờ mình (vàng — VIEC-DUYET-1); 0 / thiếu → 0 (không hiện). */
const SO_CUA = { '/orders': 'donApp', '/viec': 'viec' };
export const soDo = (to, so) => (SO_CUA[to] && Number(so?.[SO_CUA[to]]) > 0 ? Number(so[SO_CUA[to]]) : 0);

/** VIEC-DUYET-1 A1: "Việc hôm nay" đã dời khỏi Kho — dấu trang cũ /kho?muc=viec mở /viec; mục khác của Kho → null (Kho mở như thường). */
export const duongKhoCu = (muc) => (muc === 'viec' ? '/viec?tab=hom-nay' : null);

// Lối thêm cạnh tiêu đề màn đã có (ThanhLoi.jsx): Đơn hàng → Hoàn tiền. (Số dư đã gộp vào trang Khách hàng — GIAO-DIEN-1 C.)
const LOI_THEM = {
  orders: [{ to: '/refunds', ten: 'Hoàn tiền', quyen: 'approve_refund' }],
};
export const loiThem = (man, coQuyen) => (LOI_THEM[man] || []).filter((l) => hien(coQuyen, l.quyen));

// CAI-DAT-GON-1 (chủ quán duyệt 01.01.2027): 8 nhóm theo việc, mỗi nút mở THẲNG đúng màn. `icon` = TÊN icon lucide (QuanLy.jsx ánh xạ, menu.js vẫn thuần), `mau` = lớp .ql-mau-* ở
// index.css, `tt` = tên phần ở GET /settings/tom-tat (chữ "đang đặt thế nào" bên phải). `?the=` = mã thẻ trong CaiDat/theCaiDat.js (QUYEN_THE). Thẻ `packages` (gói tạm ngưng) cố ý
// không có nút; `signup`, `rewards` mở từ màn Điểm & quà. Hộ kinh doanh và Kết nối Linh Mai là mục KÍN (PIN chủ quán › Cài đặt riêng): không có nút, không có từ khoá tìm.
const NHOM_QUAN_LY = [
  { ten: 'Khuyến mãi', icon: 'Megaphone', mau: 'do', nut: [
    { ten: 'Mã giảm giá', icon: 'TicketPercent', to: '/discount-codes', quyen: 'manage_promotions', tuKhoa: ['ma chiet khau', 'voucher', 'khuyen mai'], tt: 'maGiam' },
    { ten: 'Giờ vàng', icon: 'Zap', to: '/settings?the=flash', quyen: 'manage_settings', tuKhoa: ['flash sale', 'giam gia gio'], tt: 'flash' },
    { ten: 'Đợt giảm giá', icon: 'Tag', to: '/settings?the=dotGiam', quyen: 'manage_settings', tuKhoa: ['khai truong', 'giam gia dot', 'sale'], tt: 'dotGiam' },   // GIAM-DOT-1
    { ten: 'Chương trình', icon: 'Gift', to: '/settings?the=chuongTrinh', quyen: 'manage_promotions', tuKhoa: ['khuyen mai', 'combo'], tt: 'chuongTrinh' },
  ] },
  { ten: 'Khách & thẻ', icon: 'Users', mau: 'lam', nut: [
    { ten: 'Hạng thành viên', icon: 'Crown', to: '/settings?the=tiers', quyen: 'manage_promotions', tuKhoa: ['hang vang', 'kim cuong', 'the thanh vien', 'goi hang'], tt: 'tiers' },
    { ten: 'Điểm & quà', icon: 'Star', to: '/settings?the=loyalty', quyen: 'manage_promotions', tuKhoa: ['tich diem', 'doi qua', 'kho qua', 'khach moi'], tt: 'loyalty' },
    { ten: 'Gói nạp tiền', icon: 'Wallet', to: '/settings?the=goiNap', quyen: 'manage_products', tuKhoa: ['nap tien', 'goi nap', 'gift card'], tt: 'goiNap' },   // QUA-TANG-1: thẻ này có cả khối Gift card
    { ten: 'Đánh giá Google', icon: 'MapPin', to: '/settings?the=danhGia', quyen: 'qt_hoa_don', tuKhoa: ['google maps', 'moi danh gia', 'review', 'link google'], tt: 'danhGia' },   // DANH-GIA-1
  ] },
  { ten: 'App & tin nhắn', icon: 'Smartphone', mau: 'lam', nut: [
    { ten: 'App khách hàng', icon: 'Smartphone', to: '/settings?the=appKh', quyen: ['chi_chu_quan', 'qt_hoa_don', 'qt_ban_khong_kiem', 'qt_thong_bao', 'qt_xoa_tk_khach'], tuKhoa: ['app', 'noi dung app'] },
    { ten: 'Quảng cáo', icon: 'Image', to: '/settings?the=quangCao', quyen: 'manage_settings', tuKhoa: ['banner', 'app khach', 'quang cao tren app'], tt: 'quangCao' },
    { ten: 'Gửi thông báo', icon: 'BellRing', to: '/thong-bao', quyen: 'gui_thong_bao_khach', tuKhoa: ['gui tin', 'thong bao cho khach', 'tin khuyen mai', 'mon moi'] },   // THONG-BAO-KM-1
    { ten: 'Chữ gửi khách', icon: 'MessageSquareText', to: '/settings?the=chuKhach', quyen: 'sua_chu_khach', tuKhoa: ['chu tren bill', 'noi dung chuyen khoan', 'loi cam on', 'tin nhan'] },   // CHU-KHACH-1
  ] },
  { ten: 'Món bán', icon: 'CupSoda', mau: 'luc', nut: [
    { ten: 'Nhãn món', icon: 'Sparkles', to: '/settings?the=nhanMon', quyen: ['chi_chu_quan', 'qt_hoa_don'], tuKhoa: ['nhan mon', 'moi', 'hot', 'ban chay', 'dac biet', 'anh nhom', 'nhieu uu dai', 'so ngay moi'], tt: 'nhanMon' },   // ANH-O-2
    { ten: 'Nhu cầu món', icon: 'HeartPulse', to: '/settings?the=nhuCau', quyen: 'chi_chu_quan', tuKhoa: ['nhu cau', 'gan nhu cau', 'bang tick'], tt: 'nhuCau' },   // ANH-O-2
    { ten: 'Cỡ ly', icon: 'Ruler', to: '/settings?the=coLy', quyen: 'chi_chu_quan', tuKhoa: ['co ly', 'size', 'ly lon', 'he so'], tt: 'coLy' },   // CO-LY-1
    { ten: 'Bán trên sàn', icon: 'ShoppingBag', to: '/settings?the=kenh', quyen: 'manage_products', tuKhoa: ['grab', 'shopee', 'be', 'xanh sm', 'kenh ban', 'san'], tt: 'kenh' },   // KENH-1a
  ] },
  { ten: 'Máy ở quầy', icon: 'MonitorCog', mau: 'vang', nut: [
    { ten: 'In bill & tem', icon: 'Receipt', to: '/invoice-settings', quyen: 'manage_settings', tuKhoa: ['may in', 'hoa don', 'tem', 'bill'] },
    { ten: 'Trạm in', icon: 'Printer', to: '/tram-in', quyen: ['manage_settings', 'qt_may_in'], tuKhoa: ['may in', 'in lai', 'hoc kho tem', 'khoa tram'], tt: 'tramIn' },   // P17
    { ten: 'Màn khách', icon: 'Tablet', to: '/settings?the=manKhach', quyen: 'manage_settings', tuKhoa: ['man hinh khach', 'may tinh bang'], tt: 'manKhach' },
    { ten: 'Âm thanh', icon: 'Volume2', to: '/settings?the=amThanh', quyen: 'manage_settings', tuKhoa: ['am thanh', 'chuong', 'tieng bao', 'chuong don app'] },   // AM-THANH-1
  ] },
  { ten: 'Quán', icon: 'Store', mau: 'vang', nut: [
    { ten: 'Thông tin & giờ mở', icon: 'Clock', to: '/settings?the=gioHoatDong', quyen: 'manage_settings', tuKhoa: ['thong tin quan', 'ten quan', 'dang ky kinh doanh', 'ma so thue', 'gio hoat dong', 'gio mo cua', 'dong cua'], tt: 'gioHoatDong' },
    { ten: 'Trạng thái quán', icon: 'CirclePause', to: '/trang-thai-quan', quyen: 'chi_chu_quan', tuKhoa: ['test', 'tam dung', 'ban thu', 'ban that', 'tap huan'], tt: 'trangThaiQuan' },   // BAN-THAT-1
    { ten: 'Giao hàng', icon: 'Bike', to: '/settings?the=giaoHang', quyen: 'manage_settings', tuKhoa: ['ship', 'ahamove', 'phi giao'], tt: 'giaoHang' },
  ] },
  { ten: 'Nhân viên', icon: 'UserCog', mau: 'luc', nut: [
    { ten: 'Tài khoản', icon: 'KeyRound', to: '/settings?the=users', quyen: 'manage_users', tuKhoa: ['tai khoan nhan vien', 'nguoi dung', 'mat khau'], tt: 'users' },
    { ten: 'Ai được làm gì', icon: 'ListChecks', to: '/settings?the=permissions', quyen: 'chi_chu_quan', tuKhoa: ['phan quyen', 'quyen han'] },
    { ten: 'Nhật ký hoạt động', icon: 'History', to: '/nhat-ky-hoat-dong', quyen: 'chi_chu_quan', tuKhoa: ['nhat ky hoat dong', 'ai lam gi', 'lich su', 'dang nhap', 'sua khach', 'huy don', 'hoan tien'] },   // NHAT-KY-1: chỉ chủ quán (không trao được)
    { ten: 'Nhật ký Cài đặt', icon: 'FileClock', to: '/nhat-ky-cai-dat', quyen: 'xem_nhat_ky_cai_dat', tuKhoa: ['nhat ky', 'lich su cai dat', 'khoi phuc', 'ai doi'] },   // NHATKY-CAIDAT-1
  ] },
  { ten: 'An toàn & dữ liệu', icon: 'ShieldCheck', mau: 'do', nut: [
    { ten: 'PIN chủ quán', icon: 'Lock', to: '/settings?the=pin', quyen: 'chi_chu_quan', tuKhoa: ['ma pin', 'doi pin', 'mat khau', 'cai dat rieng'], tt: 'pin' },   // không nhắc tên mục nằm trong Cài đặt riêng
    { ten: 'Sao lưu', icon: 'CloudUpload', to: '/settings?the=backup', quyen: 'export_data', tuKhoa: ['backup', 'khoi phuc', 'google drive'], tt: 'backup' },
    { ten: 'Dọn dữ liệu thử', icon: 'Eraser', to: '/don-thu', quyen: 'chi_chu_quan', tuKhoa: ['don thu', 'xoa thu', 'khai truong'] },   // KH-SDT-1
  ] },
];

// GON-MENU-1: hai thẻ của Settings đã dời về Kho — dấu trang cũ `/settings?the=<mã>` tự chuyển (App.jsx). Lối mới ở MỘT chỗ này.
const THE_DA_DOI = { products: '/kho?muc=nhomgia', inPhieu: '/kho?muc=inphieu' };
export const duongMoiCuaThe = (the) => (Object.prototype.hasOwnProperty.call(THE_DA_DOI, the) ? THE_DA_DOI[the] : null);

/** Lưới trang Quản lý: nút cần quyền mà người dùng không có bị ẩn; nhóm hết nút thì ẩn cả nhóm. */
export function luoiCua(nhom, coQuyen) {   // màn Kho dùng chung (Kho/mucKho.js — KHO-GON-3)
  return nhom.map((g) => ({ ...g, nut: g.nut.filter((n) => hien(coQuyen, n.quyen)) })).filter((g) => g.nut.length > 0);
}
export const luoiQuanLy = (coQuyen) => luoiCua(NHOM_QUAN_LY, coQuyen);

/** Bỏ dấu + chữ thường: "Giờ Mở Cửa" → "gio mo cua". */
export const boDau = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

/** Ô tìm nhanh: chuỗi rỗng → đủ nhóm; ngược lại chỉ còn nút của Quản lý có tên / từ khoá chứa chuỗi (không dấu). Quyền áp như luoiQuanLy. GON-MENU-2: không trỏ sang Kho / Khách hàng / Báo cáo. */
export const timMuc = (chuoi, coQuyen) => timTrong(luoiQuanLy(coQuyen), chuoi);
export function timTrong(luoi, chuoi) {
  const q = boDau(chuoi);
  if (!q) return luoi;
  const khop = (n) => boDau([n.ten, ...n.tuKhoa].join(' ')).includes(q);
  return luoi.map((g) => ({ ...g, nut: g.nut.filter(khop) })).filter((g) => g.nut.length > 0);
}

/** Enter trong ô tìm: còn ĐÚNG một nút thì trả nút đó, ngược lại null. */
export function nutDuyNhat(nhom) {
  const nut = nhom.flatMap((g) => g.nut);
  return nut.length === 1 ? nut[0] : null;
}
