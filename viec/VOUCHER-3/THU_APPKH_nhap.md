# Bản NHÁP thư POS → App KH (VOUCHER-3) — chat sửa / gửi, máy không gửi

Chủ quán chốt 10.12: voucher không dùng được thì **MỜ, KHÔNG cho chọn, ghi lý do NGAY DƯỚI** (thay cho "chọn rồi mới báo bỏ ra").

POS đã làm (hợp đồng `HOP_DONG_API_KH.md` "Ghi chú v45" — số v45 TẠM, chat đánh lại lúc gộp):

1. `POST /gio/bao-gia` trả thêm `vouchers_xet[] { ma, dung_duoc, ly_do }` — mọi voucher đang có trong ví khách (như `GET /voucher`), xét theo đúng giỏ đang báo giá,
   cùng hàm với quầy.
2. Voucher giảm 0đ không bao giờ bị tiêu; báo ở `voucher_loi[]` mã mới `VOUCHER_KHONG_GIAM`.

App cần làm (đề xuất):

- Màn chọn voucher: sau mỗi lần báo giá, ghép `vouchers_xet` theo `ma` với danh sách `GET /voucher`. `dung_duoc: false` và voucher CHƯA chọn → vẽ mờ, bấm không
  chọn, hiện `ly_do` ngay dưới (hiện nguyên câu máy chủ, không tự dựng câu). Voucher đã chọn mà `dung_duoc: false` → bỏ chọn như hôm nay với `voucher_loi[]`.
- Giỏ đổi (thêm / bớt món, đổi cách nhận) → báo giá lại như hôm nay → danh sách mờ tự cập nhật.
- Thêm `VOUCHER_KHONG_GIAM` vào danh sách mã voucher App nhận (lời đã có trong `error` / `ly_do`).
- App cũ chưa sửa vẫn chạy: bỏ qua trường lạ; khác duy nhất là voucher 0đ nay bị bỏ ra ở báo giá (không bị tiêu).
