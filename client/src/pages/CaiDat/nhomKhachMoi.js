// GON-MENU-1 — "nhóm sản phẩm khách mới" (món được áp voucher khách mới): MỘT chỗ tải / lưu / tick cho cả hai nơi dùng nó —
// Kho › Thiết lập › Nhóm & giá bán (cột "Voucher KH mới") và thẻ "Quà khách mới" của Cài đặt (danh sách tick). Mỗi nơi tự giữ state của mình.
import { api } from '../../utils/api';

const DUONG = '/product-groups/khach_moi/members';

/** Khoá một món trong tập: `${sx_product_type}_${sx_product_id}` (type có thể chứa "_", id là số ở cuối). */
export const khoaMon = (p) => `${p.sx_product_type}_${p.sx_product_id}`;

/** Tải tập khoá món đang thuộc nhóm. Lỗi mạng / máy chủ → ném (người gọi báo). */
export async function taiNhomKhachMoi() {
  const r = await api.get(DUONG);
  return new Set((r.data?.members || []).map((m) => `${m.sx_product_type}_${m.sx_product_id}`));
}

/** Lưu cả tập (máy chủ thay thế). Trả số món đã lưu. */
export async function luuNhomKhachMoi(tap) {
  const members = Array.from(tap).map((key) => {
    // product_type có thể chứa dấu "_" nên tách bằng cách lấy đúng sx_product_id ở cuối (phần số), không split('_') ngây thơ.
    const cuoi = key.lastIndexOf('_');
    return { sx_product_type: key.slice(0, cuoi), sx_product_id: parseInt(key.slice(cuoi + 1), 10) };
  });
  const r = await api.put(DUONG, { members });
  return r.data?.count ?? members.length;
}

/** Tick / bỏ tick một món → tập mới (không sửa tập cũ). */
export function doiThanhVien(tap, khoa) {
  const moi = new Set(tap);
  if (moi.has(khoa)) moi.delete(khoa); else moi.add(khoa);
  return moi;
}
