/**
 * KENH-1a — dòng "Đơn sàn" của màn Đối soát (DoiSoat.jsx). HÀM THUẦN (bài thử cong_cu/thu_KENH1a.js K26d).
 * ds = tongHop().don_san của máy chủ: [{ kenh_id, ten, so_don, tong, du_kien_ve }] — đơn sàn còn hoàn tất của kỳ; sàn trả sau, KHÔNG vào két.
 * Không đơn sàn → [] (màn không vẽ thẻ). Đối chiếu tiền sàn chuyển về theo tuần: KENH-1b.
 */
const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
export const dongDonSan = (ds) => (ds || []).map((d) => `${d.ten} · ${d.so_don} đơn · khách trả sàn ${tien(d.tong)} · dự kiến về ${tien(d.du_kien_ve)}`);
