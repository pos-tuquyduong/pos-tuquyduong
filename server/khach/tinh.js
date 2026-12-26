/**
 * KHACH-TQ-1 — ĐỊNH NGHĨA các số của tab Khách (một chỗ) + phép tính thuần. Giờ = chuỗi giờ VN dạng getNow.
 *   GHÉ              = có đơn không huỷ. Đơn thử là đơn huỷ có mã riêng (utils/danhDauThu.js) nên cũng nằm ngoài. Mỗi khách MỘT NGÀY đếm một lần.
 *   Tuần             = từ thứ Hai. Khách của tuần = số khách khác nhau có ghé. Khách mới của tuần = lần ghé ĐẦU TIÊN nằm trong tuần đó; còn lại là khách quay lại.
 *   So tuần trước    = tuần này tới bây giờ, với tuần trước tới CÙNG LÚC (so với cả tuần trước thì đầu tuần nào cũng thành "giảm").
 *   Khách mới có quay lại = khách ghé lần đầu cách đây QUAY_LAI.tu–QUAY_LAI.den ngày; quay lại = ghé thêm vào ngày KHÁC trong QUAY_LAI.trong ngày sau lần đầu.
 *   Đơn có số điện thoại  = đơn không huỷ của SO_TUAN tuần đang vẽ có ghi SĐT / tổng đơn không huỷ của các tuần đó.
 *   Chưa đủ số       = mẫu dưới MAU_IT_NHAT, hoặc quán chưa bán từ đầu tuần trước → trả null / 'chua_du', màn ghi "chưa đủ số" (không hiện 0%).
 *   Nhóm khách (sáu ô) = thong_bao/nhomKhach.js — cùng điều kiện với danh sách mở ra và nhóm gửi tin.
 */
const { congNgay, dauNgay } = require('../thong_bao/tinh');

const SO_TUAN = 6;
const QUAY_LAI = { tu: 30, den: 90, trong: 30 };
const MAU_IT_NHAT = 10;
const TRANG = 20;   // khách mỗi lần tải

/** Đầu thứ Hai của tuần chứa `luc`. */
function dauTuan(luc) {
  const thu = new Date(luc.slice(0, 10) + 'T00:00:00Z').getUTCDay();   // 0 = Chủ nhật
  return congNgay(dauNgay(luc), -((thu + 6) % 7));
}
/** Đầu SO_TUAN tuần gần nhất, cũ trước, tuần này cuối. */
const cacTuan = (luc) => Array.from({ length: SO_TUAN }, (_, i) => congNgay(dauTuan(luc), (i - SO_TUAN + 1) * 7));

const soTuan = (nay, truoc, duSo) => ({ nay, truoc, chenh: nay - truoc, chieu: !duSo ? 'chua_du' : nay > truoc ? 'len' : nay < truoc ? 'xuong' : 'bang' });
const phanTram = (phan, mau) => ({ mau, phan_tram: mau < MAU_IT_NHAT ? null : Math.round((phan * 100) / mau) });

module.exports = { SO_TUAN, QUAY_LAI, TRANG, dauTuan, cacTuan, soTuan, phanTram };
