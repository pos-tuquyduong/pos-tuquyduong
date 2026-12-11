/**
 * GIAM-DOT-1 — phép thuần của Cài đặt › Đợt giảm giá (DotGiam.jsx). Bài thử: cong_cu/thu_GIAMDOT1.js (A7). Máy chủ kiểm lại hết (utils/dotGiam.js).
 */
export const NGUONG_NHAC = 40;   // chủ quán 11.12 (Q5): giảm từ 40 % → nhắc cân nhắc bỏ tích "+ Hạng thẻ" (không tự bỏ)
export const KENH = [['ca_hai', 'Quầy + App'], ['quay', 'Chỉ Quầy'], ['app', 'Chỉ App']];
export const TRANG_THAI = { dang_chay: 'Đang chạy', sap_chay: 'Sắp chạy', da_het: 'Đã hết', tat: 'Tắt' };

/** Món vừa thêm vào đợt: "+ Hạng thẻ" MẶC ĐỊNH tích (chủ quán Q5). */
export const monMoi = (sp, pt = 10) => ({ product_id: sp.product_id ?? sp.id, pt, cong_hang: true });
/** Dòng nhắc khi % cao — '' khi không cần nhắc. */
export const canNhac = (pt) => (Number(pt) >= NGUONG_NHAC ? 'Giảm cao — cân nhắc bỏ tích "+ Hạng thẻ"' : '');
/** Đợt mới để sửa: hôm nay → hôm nay, cả hai kênh, bật, chưa món. */
export const dotMoi = (homNay) => ({ id: null, ten: '', tu_ngay: homNay, den_ngay: homNay, kenh: 'ca_hai', bat: true, mon: [] });
/** Thân gửi máy chủ (chỉ các trường cửa nhận). */
export const thanDot = (d) => ({ ten: d.ten, tu_ngay: d.tu_ngay, den_ngay: d.den_ngay, kenh: d.kenh, bat: d.bat,
  mon: d.mon.map((m) => ({ product_id: m.product_id, pt: Number(m.pt), cong_hang: m.cong_hang })) });
