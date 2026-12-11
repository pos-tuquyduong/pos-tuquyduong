/**
 * THONG-BAO-POS-1 — phép THUẦN của hộp "Báo về điện thoại này" (BaoDienThoai.jsx). Bài thử cong_cu/thu_THONGBAOPOS1.js gọi thẳng.
 * Cờ "Máy dùng chung ở quầy" (GIAO-VIEC-1) chưa có: hộp không tự mời bật — chỉ người dùng tự mở và bấm Bật. Có cờ thì thêm điều kiện ở đây.
 */
export const KHOA_MAY_ID = 'tb_nv_may_id';   // localStorage: id máy này ở máy chủ (biết máy này đang bật)

/** iPhone / iPad chưa mở POS từ Màn hình chính → Web Push không chạy (iOS 16.4+ chỉ cho web đã thêm ra màn hình chính).
 *  iPad Safari báo "Macintosh" — phân biệt với Mac thật bằng số điểm chạm. */
export const canThemManHinh = ({ ua = '', standalone = false, cham = 0 } = {}) =>
  (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && cham > 1)) && !standalone;

export const HUONG_DAN_IPHONE = [
  'Mở POS bằng Safari, bấm nút Chia sẻ (ô vuông có mũi tên lên).',
  'Chọn "Thêm vào Màn hình chính" rồi bấm Thêm.',
  'Mở POS từ biểu tượng mới trên màn hình chính, vào lại đây bấm Bật.',
];

/** Loại tin hiện ở hộp: loại vai trò này bật được + loại sắp có (làm mờ). Loại không bật được (Cần duyệt của nhân viên) ẩn. */
export const loaiHien = (ds) => (ds || []).filter((l) => l.duoc || l.sap_co);

/** Tên máy gọn gửi máy chủ (≤ 40 ký tự, không mang thông tin riêng). */
export const tenMay = (ua = '') => (/iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Điện thoại Android' : 'Máy tính');

/** Khoá công khai VAPID (base64url) → Uint8Array cho pushManager.subscribe. */
export function khoaSangMang(b64) {
  const s = (b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
