/**
 * donGop.js — phép tính THUẦN của mục "📦 Đơn" (DON-GOP-1): bước hiện tại của một đơn, lọc, đếm, tổng, chữ nút Nhận, hành động trên dòng.
 * Không React, không mạng; chữ bước ĐÚNG như POS đang ghi (pos_don_app.tien_trinh_quay · pos_giao_chuyen.trang_thai qua giao.buoc — chữ thẻ chung với App KH),
 * KHÔNG thêm trạng thái mới. Dòng đơn lấy từ GET /api/pos/orders (server/utils/donQuay.js). Bài thử: cong_cu/thu_DONGOP1.js.
 */
export const BUOC_APP = ['Chờ quầy làm', 'Đang làm', 'Xong'];   // tien_trinh_quay: '' → dang_lam → xong
export const MA_BUOC_GIAO = ['cho_quan_nhan', 'dang_pha', 'tim_tai_xe', 'co_tai_xe', 'dang_giao', 'da_giao'];
export const BUOC_GIAO = ['Chờ quán nhận', 'Đang pha', 'Tìm tài xế', 'Có tài xế', 'Đang giao', 'Đã giao'];
const TIEN_TRINH_APP = ['', 'dang_lam', 'xong'];
const NHAN_DON_HUY = { cancelled: 'Đã huỷ', refunded: 'Đã hoàn tiền', refund_pending: 'Chờ hoàn tiền' };   // pos_orders.status khác 'completed'
const NHAN_THANH_TOAN = { paid: 'Đã thu', pending: 'Chưa thu', partial: 'Nợ' };
const NHAN_CACH_TRA = { cash: 'Tiền mặt', transfer: 'Chuyển khoản', balance: 'Ví' };
export const LOC_HOP_LE = ['tatca', 'quay', 'app', 'giao', 'san'];   // KENH-1a: 🛍 Sàn = đơn sàn (nguon 'san' — máy chủ donQuay gắn)

/** Đơn đã huỷ / hoàn (không còn việc phải làm, không tính tiền). */
const laHuy = (d) => d?.status === 'cancelled' || d?.status === 'refunded';

/** { nhan, i, n }: nhãn bước hiện tại; i = chỉ số bước (0-based), n = số bước (0 = không có thanh bước: đơn quầy thường, giao lỗi, huỷ). */
export function buocCua(d) {
  if (d.status in NHAN_DON_HUY) return { nhan: NHAN_DON_HUY[d.status], i: -1, n: 0 };
  if (d.giao) {
    const i = MA_BUOC_GIAO.indexOf(d.giao.buoc);
    if (i >= 0) return { nhan: BUOC_GIAO[i], i, n: BUOC_GIAO.length };
    return { nhan: d.giao.buoc === 'giao_loi' ? (d.giao.dong ? 'Giao lỗi · đã đóng' : 'Giao lỗi') : d.giao.buoc === 'da_huy' ? 'Chuyến đã huỷ' : 'Giao hàng', i: -1, n: 0 };
  }
  if (d.nguon === 'app') {
    const i = Math.max(0, TIEN_TRINH_APP.indexOf(d.tien_trinh_quay || ''));
    return { nhan: BUOC_APP[i], i, n: BUOC_APP.length };
  }
  return { nhan: NHAN_THANH_TOAN[d.payment_status] || d.payment_status || '—', i: -1, n: 0 };
}

/** Cách trả của đơn QUẦY đã thu (nhỏ dưới nhãn "Đã thu"); đơn App / giao / huỷ / chưa thu / nợ → "". */
export const cachTra = (d) => (d.nguon === 'san' && !laHuy(d) ? `Qua ${d.kenh?.ten || 'sàn'}` : d.nguon === 'app' || d.giao || laHuy(d) || d.payment_status !== 'paid' ? '' : NHAN_CACH_TRA[d.payment_method] || '');

/** Còn việc phải làm? App chưa xong · thẻ giao chưa Đã giao / chưa huỷ / chưa đóng (giao lỗi CHƯA đóng còn chờ; giao.dong = máy chủ báo thẻ đã đóng) · bill chưa thu. */
export function dangCho(d) {
  if (laHuy(d)) return false;
  if (d.giao) return d.giao.buoc !== 'da_giao' && d.giao.buoc !== 'da_huy' && !d.giao.dong;
  if (d.nguon === 'app') return d.tien_trinh_quay !== 'xong';
  return d.payment_status !== 'paid';
}

/** Đơn App còn ở bước đầu — chờ quầy nhận (App lấy: tien_trinh_quay ''; App giao: thẻ còn "Chờ quán nhận"). */
export const choNhan = (d) => d.nguon === 'app' && !laHuy(d) && (d.giao ? d.giao.buoc === 'cho_quan_nhan' : !d.tien_trinh_quay);

/** Nguồn chồng nhau: 🏪 Quầy = đơn tạo ở quầy (trừ đơn sàn) · 📱 App = đơn App (đến lấy lẫn giao) · 🛵 Giao = mọi đơn có thẻ giao · 🛍 Sàn = đơn sàn. */
const khopNguon = (d, loc) => loc === 'tatca' || (loc === 'quay' && d.nguon !== 'app' && d.nguon !== 'san') || (loc === 'san' && d.nguon === 'san') || (loc === 'app' && d.nguon === 'app') || (loc === 'giao' && !!d.giao);
export const locHopLe = (loc) => (LOC_HOP_LE.includes(loc) ? loc : 'tatca');

/** Lọc theo nút nguồn + "Chỉ đơn đang chờ" + ô tìm (mã đơn · SĐT · tên). */
export function locDon(ds, { loc = 'tatca', chiCho = false, tim = '' } = {}) {
  const q = String(tim || '').trim().toLowerCase();
  return ds.filter((d) => khopNguon(d, locHopLe(loc)) && (!chiCho || dangCho(d))
    && (!q || (d.code || '').toLowerCase().includes(q) || (d.customer_phone || '').includes(q) || (d.customer_name || '').toLowerCase().includes(q)));
}

/** Số đơn trên từng nút nguồn (đếm cả ngày đang xem, không theo ô tìm / tick). */
export const demLoc = (ds) => Object.fromEntries(LOC_HOP_LE.map((loc) => [loc, ds.filter((d) => khopNguon(d, loc)).length]));

/** Dòng tổng: n = số đơn của ngày đang xem; tien = không tính đơn huỷ / đơn nạp-gift / đơn mang từ hôm trước; tuTruoc = số đơn mang từ hôm trước. */
export function tongHien(ds) {
  const homNay = ds.filter((d) => !d.tu_truoc);
  return { n: homNay.length, tien: homNay.filter((d) => !laHuy(d) && !Number(d.la_don_nap)).reduce((s, d) => s + Number(d.total || 0), 0), tuTruoc: ds.length - homNay.length };
}

/** Chữ nút Nhận theo trạm in (GET /in/tom-tat): trạm đang tự in đơn App → "Nhận + In" (nút KHÔNG tạo lệnh in — đơn đã vào hàng in lúc tiền về). */
export function chuNutNhan(tt) {
  if (tt?.bat && tt.tam_dung_app) return { chu: 'Nhận', ghiChu: 'Đang tạm dừng in đơn App (Trạm in)' };
  return { chu: tt?.bat ? 'Nhận + In' : 'Nhận', ghiChu: null };
}

/** Nút trên dòng: nhan · xong (App lấy ở Đang làm) · mo_ban_hang (bill Chưa thu). KHÔNG có nút thu — thu bill chỉ ở màn Bán hàng (luật 3). */
export function hanhDong(d) {
  if (choNhan(d)) return ['nhan'];
  if (d.nguon === 'app' && !d.giao && !laHuy(d) && d.tien_trinh_quay === 'dang_lam') return ['xong'];
  if (!laHuy(d) && d.nguon !== 'app' && !d.giao && d.payment_status === 'pending') return ['mo_ban_hang'];
  return [];
}
