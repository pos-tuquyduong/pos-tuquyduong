# Thư POS → App KH (DIEM-HESO-2) — chat sửa / gửi, máy không gửi

Chủ quán chốt 13.12: mỗi món có **hệ số điểm ×1 tới ×5** (mua món ×3 được điểm gấp 3). Chủ quán đặt ở POS, Kho › Món & công thức. 16.12: App
hiện hệ số món và điểm dự kiến của giỏ, tên trường `he_so_diem`.

POS đã làm (hợp đồng `HOP_DONG_API_KH.md` "Ghi chú v62" — số v62 TẠM, chat đánh lại lúc gộp):

1. `GET /menu` — mỗi món thêm `he_so_diem`: số nguyên 1 – 5. Món đang TẮT tích điểm trả `1` (App không dùng trường này để biết món có tích
   điểm hay không — POS không hứa điểm cho món tắt).
2. `POST /gio/bao-gia` — thêm `diem_du_kien`: số nguyên ≥ 0, điểm DỰ KIẾN khách nhận nếu trả hết bằng tiền thật hôm nay, máy chủ tự tính
   (cùng hàm với lúc đơn hoàn tất: tiền từng món × hệ số món, rồi chia theo cài đặt điểm của quán). Số này:
   - CHƯA gồm nhân mã bill (khách nhập mã 8 số sau khi mua);
   - coi như KHÔNG trả bằng quà chào mừng;
   - bằng `0` khi giỏ Flash Sale, giỏ nạp, giỏ gift card, hoặc quán đang tắt tích điểm.
3. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường. App cũ chạy nguyên (bỏ qua trường lạ).

App cần làm (đề xuất):

- Thẻ món ở Menu: `he_so_diem` > 1 → nhãn nhỏ "×3 điểm" (= 1 thì không vẽ gì).
- Màn giỏ / thanh toán: hiện "Dự kiến nhận **N điểm**" lấy đúng `diem_du_kien` của lần báo giá mới nhất; `0` thì ẩn dòng. Ghi chữ "dự kiến" —
  số thật xem ở lịch sử điểm sau khi đơn xong (có thể khác nếu trả bằng quà chào mừng hoặc giỏ đổi).
- KHÔNG tự cộng / nhân điểm ở App: chỉ hiện số máy chủ trả.
