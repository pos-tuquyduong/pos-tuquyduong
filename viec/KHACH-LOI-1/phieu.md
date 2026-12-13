# KHACH-LOI-1 (+ P26e) — Sửa 2 lỗi 500 ở cửa khách cũ + mã lỗi cho 3 nhánh "không tìm thấy đơn"

<!-- Phiếu do chat POS bàn 51 soạn 13.12.2026 15:35 (main 961212f3 sau #227). Việc THƯỜNG (không đổi tiền) → chạy thẳng tới hết. Model: **Sonnet**.
     Rà code 13.12 (chat bàn 51): server/routes/customers.js GET /:id (~dòng 198) đọc pos_balance_transactions.customer_id — bảng chỉ có customer_phone
     (server/database.js ~379) → luôn 500. Thêm khách không SĐT → 500 (P3 phát hiện). orders.js: "Không tìm thấy đơn hàng" thiếu `code` ở ~185 (xem), ~1905 (huỷ —
     huyDonTrongGiaoDich), ~2135 (xoá); ~1697 đã có code KHONG_TIM_THAY_DON → dùng CÙNG mã (LUAT §2 "mã lỗi dùng chung"). -->

## Nghiệm thu
1. `GET /api/pos/customers/:id` không còn 500: đọc giao dịch theo `customer_phone` (đúng cột có thật) — HOẶC, nếu grep client / App / bài thử cho thấy KHÔNG nơi nào gọi cửa này,
   đề xuất trong trang_thai.md và bỏ cửa (kèm bằng chứng grep). Chọn cách nào phải ghi lý do.
2. Thêm khách không SĐT ở cửa cũ → 400 có `code` (lời tiếng Việt), không 500. KHÔNG đổi luật "không tạo khách ở quầy" của màn Bán hàng (bản vẽ đã chốt luật 6).
3. 3 nhánh 404 của orders.js (xem / huỷ / xoá) trả `{ error: "Không tìm thấy đơn hàng", code: "KHONG_TIM_THAY_DON" }` — cùng mã nhánh đã có. Không đổi status, không đổi lời.
4. Bài thử đỏ trên gốc, xanh sau vá; ca K5: khách có thật → 200 đủ dữ liệu như trước; đơn có thật → xem / huỷ / xoá như trước (bài cũ xanh).
5. KHÔNG đụng đường tạo đơn, hoàn tiền, ví, điểm. Chỉ đổi đúng các chỗ trên.

## Phạm vi
- viec/KHACH-LOI-1/**
- server/routes/customers.js
- server/routes/orders.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Bài thử đỏ
có

## Ngân sách
Nhỏ (~150 dòng gồm bài thử).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa hàm huỷ / xoá ngoài dòng trả 404 (KENH-1 sắp sửa cùng hàm — giữ diff nhỏ nhất).
