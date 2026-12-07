/**
 * TB-XEP-1 A3 — thẻ 🛵 khi một chuyến giao đổi trạng thái (phép tính THUẦN; Layout hỏi GET /giao-hang/trang-thai theo nhịp rồi gọi baoGoc từng sự kiện).
 * `daBao` = { [id chuyến]: trạng thái đã thấy lần trước } lưu theo máy (như tập "đã thấy" của đơn App): tải lại trang không báo lại; máy chưa có tập (null /
 * không phải đối tượng) → lần đầu chỉ ghi, không báo dồn các chuyến cũ. Chuyến mới xuất hiện tính từ 'moi' (đã có tài xế ngay trong một nhịp thì vẫn báo).
 * Chỉ báo bốn việc: tài xế đã nhận · đã giao · chuyến huỷ · giao lỗi — trạng thái khác (đang pha, đang giao…) không báo.
 */
const KHOA_MAY = 'giao_chuyen_da_bao';
const DUONG_MO = '/giao-hang';

const CHU = {
  doi_tai_xe: (c) => `Tài xế${c.tai_xe_ten ? ' ' + c.tai_xe_ten : ''} đã nhận chuyến ${c.code}`,
  xong: (c) => `Đã giao ${c.code}`,
  chuyen_huy: (c) => `Chuyến giao ${c.code} bị huỷ`,
  huy: (c) => `Chuyến giao ${c.code} bị huỷ`,
  giao_loi: (c) => `Giao lỗi ${c.code}`,
};

export function suKienShip(chuyen, daBao) {
  const biet = daBao && typeof daBao === 'object' && !Array.isArray(daBao) ? daBao : null;
  if (!Array.isArray(chuyen)) return { suKien: [], daBao: biet || {} };   // hỏi hỏng: giữ tập cũ
  const moi = {};
  const suKien = [];
  for (const c of chuyen) {
    if (!c || c.id == null) continue;
    moi[c.id] = c.trang_thai;
    const truoc = biet ? (biet[c.id] ?? 'moi') : c.trang_thai;
    if (truoc !== c.trang_thai && CHU[c.trang_thai]) suKien.push({ loai: 'ship', tieuDe: CHU[c.trang_thai](c), toi: DUONG_MO });
  }
  return { suKien, daBao: moi };
}

export function docDaBao() {
  try { return JSON.parse(localStorage.getItem(KHOA_MAY) || 'null'); } catch { return null; }
}
export function ghiDaBao(m) {
  try { localStorage.setItem(KHOA_MAY, JSON.stringify(m)); } catch { /* trình duyệt chặn lưu — bỏ qua */ }
}
