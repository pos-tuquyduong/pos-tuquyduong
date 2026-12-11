/**
 * GIAM-DOT-1 — dòng "Giảm theo đợt" của màn Đối soát (DoiSoat.jsx). HÀM THUẦN (bài thử cong_cu/thu_GIAMDOT1.js D2).
 * ds = tongHop().dot của máy chủ: [{ dot_id, ten, so_tien, so_dong }] — tên đợt LÚC bán; không đợt → [] (màn không vẽ thẻ).
 */
const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
export const dongDot = (ds) => (ds || []).map((d) => `${d.ten} — ${tien(d.so_tien)} (${d.so_dong} dòng)`);
