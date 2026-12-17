/**
 * KENH-1a — dòng "Đơn sàn" của màn Đối soát (DoiSoat.jsx). HÀM THUẦN (bài thử cong_cu/thu_KENH1a.js K26d).
 * ds = tongHop().don_san của máy chủ: [{ kenh_id, ten, so_don, tong, du_kien_ve }] — đơn sàn còn hoàn tất của kỳ; sàn trả sau, KHÔNG vào két.
 * Không đơn sàn → [] (màn không vẽ thẻ).
 *
 * KENH-1b — dongSanTuan: thẻ "Sàn chuyển về (tuần)" từ kq.san_tuan (máy chủ tính; chỉ có ở đối soát TUẦN):
 * [{ kenh_id, ten, du_kien_ve, da_chuyen, lech, do, chua_ghi }] → [{ chu, do }]. Lệch > 1.000đ máy chủ đã đánh `do`; màn chỉ tô đỏ.
 */
const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
export const dongDonSan = (ds) => (ds || []).map((d) => `${d.ten} · ${d.so_don} đơn · khách trả sàn ${tien(d.tong)} · dự kiến về ${tien(d.du_kien_ve)}`);
const coDau = (n) => (n > 0 ? '+' : '') + tien(n);
export const dongSanTuan = (ds) => (ds || []).map((d) => ({
  chu: d.chua_ghi ? `${d.ten} · dự kiến về ${tien(d.du_kien_ve)} · chưa ghi số sàn chuyển`
    : `${d.ten} · dự kiến về ${tien(d.du_kien_ve)} · sàn đã chuyển ${tien(d.da_chuyen)} · lệch ${coDau(Number(d.lech) || 0)}`,
  do: d.do === true,
}));
