/**
 * KHO-GON-3 (chủ quán duyệt 01.01.2027) — bản đồ màn Kho: bốn nhóm, mỗi mục một màn /kho?muc=<mã>. HÀM THUẦN: không React, không mạng (bài thử cong_cu/thu_KHOGON3.js).
 * Lớp màn nằm cả trên đường dẫn nên mũi tên và nút quay lại của máy lùi đúng một bước: muc › the (thẻ nguyên liệu) › man (xuat / chinh) · muc › phieu · sp › mon · ton › man (nhom / loat).
 * `tt` = tên phần ở GET /kho/tom-tat (server/kho/tomTat.js). Quyền thật kiểm ở máy chủ; ở đây chỉ ẩn mục không dùng được.
 */
import { luoiCua } from '../QuanLy/menu.js';

const QL = 'kho_quan_ly';   // chủ quán / quản lý (không phải quyền trao được)
// `phai` = cột phải trên máy tính
const NHOM_KHO = [
  { ten: 'Làm hằng ngày', icon: 'ListChecks', mau: 'do', nut: [
    { ma: 'bg', ten: 'Nhận bàn giao', icon: 'Sunrise', tuKhoa: ['dau ngay', 'sang', 'kiem', 'nhan ca'] },
    { ma: 'pc', ten: 'Pha chế', icon: 'CookingPot', tuKhoa: ['lam san', 'xuat kho', 'nau', 'cach pha'] },
    { ma: 'nh', ten: 'Nhận hàng', icon: 'PackageCheck', tuKhoa: ['nhap hang', 'hang ve', 'nhap kho'] },
    { ma: 'ps', ten: 'Phát sinh', icon: 'TriangleAlert', phu: 'Hỏng, đổ, nội bộ', tuKhoa: ['hong', 'do', 'noi bo', 'het han', 'xuat'] },
    { ma: 'dh', ten: 'Đặt hàng', icon: 'ShoppingBasket', tuKhoa: ['mua', 'don dat'] },
    { ma: 'kk', ten: 'Kiểm kê cuối ngày', icon: 'ClipboardCheck', tuKhoa: ['dem', 'chot', 'toi'] },
  ] },
  { ten: 'Xem kho', icon: 'Warehouse', mau: 'lam', nut: [
    { ma: 'ton', ten: 'Nguyên liệu', icon: 'Leaf', tuKhoa: ['ton kho', 'con bao nhieu', 'lo', 'han', 'them', 'sua hang loat', 'nhap', 'xuat', 'chinh ton', 'nhom nguyen lieu'] },
    { ma: 'tp', ten: 'Thành phẩm', icon: 'Milk', tuKhoa: ['do pha san', 'ton kho', 'chinh ton'] },
    { ma: 'phieu', ten: 'Phiếu kho', icon: 'FileText', tuKhoa: ['duyet', 'in lai', 'lich su', 'phieu xuat', 'phieu nhap'] },
    { ma: 'haohut', ten: 'Hao hụt', icon: 'TrendingDown', quyen: QL, tuKhoa: ['mat', 'lech', 'bao cao'] },
  ] },
  { ten: 'Món bán', icon: 'CupSoda', mau: 'luc', phai: true, nut: [
    { ma: 'sp', ten: 'Món & công thức', icon: 'BookOpen', quyen: QL, tuKhoa: ['topping', 'nhom mon', 'cach pha', 'them mon'] },
    { ma: 'nhomgia', ten: 'Giá bán', icon: 'Tag', quyen: 'sua_mon_gia', tuKhoa: ['gia', 'voucher'] },
    { ma: 'dm', ten: 'Mức cần giữ', icon: 'Target', quyen: QL, tuKhoa: ['dinh muc', 'lech cho phep'] },
  ] },
  { ten: 'Cài đặt kho', icon: 'Settings', mau: 'vang', phai: true, nut: [
    { ma: 'ncc', ten: 'Nhà cung cấp', icon: 'Truck', quyen: QL, tuKhoa: ['mua o dau', 'so dien thoai'] },
    { ma: 'vcd', ten: 'Việc cố định', icon: 'ListChecks', quyen: QL, tuKhoa: ['so ca', 'viec hang ngay'] },
    { ma: 'hhcp', ten: 'Hao hụt cho phép', icon: 'Percent', quyen: QL, tuKhoa: ['muc lech', 'kiem ke'] },
    { ma: 'khn', ten: 'Kiểm hằng ngày', icon: 'CalendarCheck', quyen: QL, tuKhoa: ['chon thu can dem', 'kiem ke', 'ban giao'] },
    { ma: 'inphieu', ten: 'In phiếu kho', icon: 'Printer', quyen: 'manage_settings', tuKhoa: ['kho giay', 'a5', 'a4', 'so ban'] },
    { ma: 'bkk', ten: 'Bán không kiểm kho', icon: 'PackageOpen', quyen: QL, tuKhoa: ['ban khong tru kho', 'ban tam'] },
  ] },
].map((g) => ({ ...g, nut: g.nut.map((n) => ({ ...n, to: `/kho?muc=${n.ma}`, tt: n.ma })) }));

/** Ngoài nhóm hằng ngày và Xem kho, mọi mục chỉ của chủ quán / quản lý — nhân viên được trao quyền lẻ cũng không mở (như trước). */
export const quyenTrongKho = (quanLy, coQuyen) => (q) => quanLy && (q === QL || coQuyen(q));
export const luoiKho = (coQuyenKho) => luoiCua(NHOM_KHO, coQuyenKho);

const MA_CU = { nl: 'ton' };   // dấu trang cũ: "Nguyên liệu" gộp vào danh sách tồn. "caidat" tách sáu mục → không còn màn riêng, mở trang Kho.
const TEN_MAN_TON = { nhom: 'Nhóm nguyên liệu', loat: 'Sửa cả loạt' };
export const TEN_MAN_THE = { xuat: 'Xuất / hao hụt', chinh: 'Chỉnh tồn tay' };

const coKhoa = (o, k) => Object.prototype.hasOwnProperty.call(o, k);   // không Object.hasOwn: điện thoại cũ chưa có

/** Đường dẫn của một lớp màn: bỏ tham số trống. */
export const duongKho = (q) => {
  const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v != null && v !== '')).toString();
  return s ? `/kho?${s}` : '/kho';
};

/** Đường dẫn → các lớp màn từ dưới lên [{ ten, duong }] (lớp cuối = màn đang mở, lớp kế = nơi mũi tên về khi không có màn trước) + mã đang mở. `get` = URLSearchParams.get. */
export function docMan(get, { coQuyenKho, quanLy }) {
  const so = (k) => { const n = Number(get(k)); return Number.isInteger(n) && n > 0 ? n : null; };
  const soHoacMoi = (k) => (get(k) === 'moi' ? (quanLy ? 'moi' : null) : so(k));
  const ma = MA_CU[get('muc')] || get('muc');
  const nut = luoiKho(coQuyenKho).flatMap((g) => g.nut).find((n) => n.ma === ma) || null;
  const muc = nut?.ma || null, q = { muc };
  const lop = [{ ten: 'Kho', duong: '/kho' }];
  const them = (ten, moi = {}) => { Object.assign(q, moi); lop.push({ ten, duong: duongKho(q) }); };
  if (nut) them(nut.ten);
  const phieu = so('phieu'), the = phieu ? null : soHoacMoi('the');
  let man = null, mon = null;
  if (phieu) them('Phiếu', { phieu });
  else if (the) {
    const ten = the === 'moi' ? 'Thêm nguyên liệu' : get('ten') || 'Nguyên liệu';
    them(ten, { the, ten: the === 'moi' ? null : get('ten') });
    if (the !== 'moi' && coKhoa(TEN_MAN_THE, get('man') || '')) { man = get('man'); them(TEN_MAN_THE[man], { man }); }
  } else if (muc === 'sp' && soHoacMoi('mon')) { mon = soHoacMoi('mon'); them(mon === 'moi' ? 'Thêm món' : 'Sửa món', { mon }); }
  else if (muc === 'ton' && quanLy && coKhoa(TEN_MAN_TON, get('man') || '')) { man = get('man'); them(TEN_MAN_TON[man], { man }); }
  return { muc, phieu, the, man, mon, lop, ten: lop[lop.length - 1].ten, cha: lop[lop.length - 2] || null };
}
