# KHACH-LOI-1 — kế hoạch

Code đã đọc lượt này: `server/routes/customers.js:198–253` (GET /:id), `:330–350` (POST / kiểm đầu), `:519–546` (POST /:id/children: nhánh `!name` ở :525 vẫn 400 KHÔNG `code`;
nhánh `kq.loi` ở :541 có `code`), `server/database.js:379–392` (pos_balance_transactions chỉ có `customer_phone`), `:221–251` (pos_orders không có `customer_id`;
grep `customer_id` trong server/ ngoài nang_cap/ chỉ còn chú thích database.js:218 và index.js:7),
`server/routes/orders.js:185` (xem), `:1905` (`huyDonTrongGiaoDich` — dùng chung cho huỷ và đơn thử), `:2135` (xoá), `:1697` (pay-debt, đã có mã).
`server/utils/khachMoi.js:20–23` (`taoKhach` → SDT_KHONG_HOP_LE / TEN_TRONG). `client/src/utils/api.js:491` (`customersApi.get`) — grep `customersApi.get` ngoài api.js = 0 nơi gọi
(`customersApi` thì có: `client/src/pages/BanHang/ThanhKhach.jsx:7,42` gọi `getByQR`); duy nhất `cong_cu/thu_P3.js:453` gọi `GET /pos/customers/:id`.

## Phần 1 — GET /customers/:id (nghiệm thu 1)
- **A (chọn):** đổi hai truy vấn sang `WHERE customer_phone = ?` + `[customer.phone]` (đúng cột có thật). 4 dòng đổi. Giữ cửa vì thu_P3 canh cửa này (E6) và
  đã có `boMat` bọc `res.json` MỘT chỗ (customers.js:22–24) nên sửa 500 không mở lỗ lộ băm.
- B: bỏ cửa (không ai gọi `customersApi.get`). Ít dòng hơn nhưng đổi hợp đồng cửa; phiếu cho phép HOẶC — chọn A vì rủi ro thấp hơn.

## Phần 2 — POST /customers thiếu SĐT / tên (nghiệm thu 2)
- Hiện trạng đã đọc: không còn 500 (KHACH-APP-1 đã dời sang `taoKhach`); nhánh kiểm đầu trả 400 NHƯNG thiếu `code`.
- **A (chọn):** thêm `code: phone ? 'TEN_TRONG' : 'SDT_KHONG_HOP_LE'` — mã theo trường đang thiếu, cùng bộ mã `taoKhach` đã trả. 1 dòng.
- B: xoá nhánh kiểm đầu cho `taoKhach` lo — đổi lời báo người dùng đang thấy. Loại.

## Phần 3 — 3 nhánh 404 (nghiệm thu 3)
- **A (chọn):** thêm `code: "KHONG_TIM_THAY_DON"` ở 3 chỗ (orders.js:185, 1905, 2135). Nhánh 1905 nằm trong `huyDonTrongGiaoDich` nên đường huỷ + đơn thử + mục Việc cùng nhận mã. 3 dòng.
- B: hằng `LOI_KHONG_TIM_THAY_DON` dùng chung — thêm khai báo, KENH-1 sắp sửa cùng hàm → diff to hơn. Loại.

## Phần 4 — bài thử `cong_cu/thu_KHACHLOI1.js` (khuôn thu_P3, kho tạm, `--goc` cho đột biến) — 23 ca ↔ nghiệm thu
| Ca | Nghiệm thu | Kiểm |
|---|---|---|
| A1–A8 | 1 + 4 (K5) | khách thật 200 · đủ trường cũ · giao dịch đúng 10, của đúng khách, mới nhất trước · đơn đúng khách · không lộ password/pin_code · khách B không lẫn A · id lạ 404 · khách 12 đơn → đúng 10 đơn, mới nhất trước (A8) |
| B1–B6 | 2 | thiếu SĐT / rỗng / thiếu tên / thiếu cả hai / SĐT sai → 400 + code, có lời Việt, không ghi khách |
| B7–B8 | 2 + K5 | khách hợp lệ 201 · trùng SĐT 400 SDT_DA_CO |
| C1–C4 | 3 | xem / huỷ / xoá đơn không có → 404 KHONG_TIM_THAY_DON; lời giữ nguyên |
| C5–C7 | 4 (K5) | đơn thật xem 200 · huỷ 200 (cancelled) · xoá 200 (mất dòng) |
Đường song song đã rà (K4): `GET /:id/children` đọc theo `phone` sẵn; `PUT /:id/don-thu` đi qua cùng `huyDonTrongGiaoDich` (một dòng vá phủ cả hai); `pay-debt` (1697) đã có mã.
Cùng khuôn "400/404 không `code`" CÒN trong customers.js (ngoài phiếu, đã ghi Phát hiện): :525 và 404 khách ở :206, 268, 403, 459, 502, 534.
Luồng hợp lệ phải KHÔNG bị chặn: khách thật · tạo khách hợp lệ · SĐT trùng · đơn thật xem/huỷ/xoá.
Đột biến: `viec/KHACH-LOI-1/dot_bien.py` — 19 tên (BV 6 · VS 13); hai truy vấn song song của GET /:id có đột biến đối xứng ở ba kiểu: bỏ LIMIT · đảo thứ tự · lẫn khách (bỏ ORDER BY chỉ có ở truy vấn đơn; "lấy theo SĐT cha" chỉ có ở truy vấn giao dịch — A3 vẫn bắt kiểu tương đương).
