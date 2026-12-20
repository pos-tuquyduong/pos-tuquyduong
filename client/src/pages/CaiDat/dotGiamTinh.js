/**
 * GIAM-DOT-1 — phép thuần của Cài đặt › Đợt giảm giá (DotGiam.jsx). Bài thử: cong_cu/thu_GIAMDOT1.js (A7). Máy chủ kiểm lại hết (utils/dotGiam.js).
 * DIEM-HESO-3: cùng màn có ĐỢT NHÂN ĐIỂM (he_so_diem ≠ null — kiểu cố định lúc tạo). Bài thử: cong_cu/thu_DIEMHESO3.js (D14, D14b, D15).
 */
import { HE_SO_DIEM } from '../Kho/chung.js';
export const NGUONG_NHAC = 40;   // chủ quán 11.12 (Q5): giảm từ 40 % → nhắc cân nhắc bỏ tích "+ Hạng thẻ" (không tự bỏ)
export const KENH = [['ca_hai', 'Quầy + App'], ['quay', 'Chỉ Quầy'], ['app', 'Chỉ App']];
export const TRANG_THAI = { dang_chay: 'Đang chạy', sap_chay: 'Sắp chạy', da_het: 'Đã hết', tat: 'Tắt' };

/** Món vừa thêm vào đợt: "+ Hạng thẻ" MẶC ĐỊNH tích (chủ quán Q5). */
export const monMoi = (sp, pt = 10) => ({ product_id: sp.product_id ?? sp.id, pt, cong_hang: true });
/** Dòng nhắc khi % cao — '' khi không cần nhắc. */
export const canNhac = (pt) => (Number(pt) >= NGUONG_NHAC ? 'Giảm cao — cân nhắc bỏ tích "+ Hạng thẻ"' : '');
/** DIEM-HESO-3: các mức của ô ×k đợt nhân điểm — ×1,5 … ×10 (cùng mức ô Kho, bỏ ×1). */
export const HE_SO_DOT = HE_SO_DIEM.filter((n) => n > 1);
export const laDotDiem = (d) => d?.he_so_diem != null;
/** Đợt mới để sửa: hôm nay → hôm nay, cả hai kênh, bật, chưa món. heSo = null → đợt giảm giá; k → đợt nhân điểm ×k. */
export const dotMoi = (homNay, heSo = null) => ({ id: null, ten: '', tu_ngay: homNay, den_ngay: homNay, kenh: 'ca_hai', bat: true, he_so_diem: heSo, mon: [] });
/** Thân gửi máy chủ (chỉ các trường cửa nhận). Đợt nhân điểm: he_so_diem + món chỉ product_id; đợt giảm: như cũ (không có khoá he_so_diem). */
export const thanDot = (d) => ({ ten: d.ten, tu_ngay: d.tu_ngay, den_ngay: d.den_ngay, kenh: d.kenh, bat: d.bat,
  ...(laDotDiem(d) ? { he_so_diem: Number(d.he_so_diem), mon: d.mon.map((m) => ({ product_id: m.product_id })) }
    : { mon: d.mon.map((m) => ({ product_id: m.product_id, pt: Number(m.pt), cong_hang: m.cong_hang })) }) });
/** DIEM-HESO-3 (2A): "+ Tất cả món" — thêm mọi món đang bán CHƯA có trong đợt, giữ món đã có (và thứ tự), không lặp. */
export const tatCaMon = (dot, monBan) => [...dot.mon, ...(monBan || []).filter((x) => !dot.mon.some((m) => m.product_id === x.product_id)).map((x) => monMoi(x))];
