# POS → App KH / App iPhone: THONG-BAO-1 đã làm xong trên nhánh (hợp đồng v37 — số TẠM)

Chat POS chuyển thư này cho chat App KH và chat App iPhone khi gộp. Nhánh `viec/THONG-BAO-1` — gộp sớm nhất tối CN 06.12 (đóng băng `/api/kh` tuần khai trương).

## Đã có gì
Ba cửa của mục "Đã hẹn — THONG-BAO-1" lên bảng cửa, ĐÚNG tên đã chốt (không đổi gì so với bản hẹn):
- `GET /thiet-bi/khoa-web` → `{ khoa_cong_khai }` (null = quán chưa cài Web Push → ẩn mục thông báo trên App web).
- `POST /thiet-bi` `{ loai: "apns" | "webpush", token? , subscription? { endpoint, keys { p256dh, auth } }, ten_may?, cho_phep? { don_san_sang } }` → `{ id }`.
- `DELETE /thiet-bi/:id` → `{ da_xoa: true }` (gọi khi Đăng xuất).
Chi tiết + luật kiểm đầu vào: `HOP_DONG_API_KH.md` mục "Ghi chú v37" (v27 của hợp đồng nay là NGHI-LE-1 — đừng tra nhầm).

## App cần biết (điểm có thể lệch với bản hẹn)
1. **Công tắc mặc định TẮT** tới khi chủ quán cài khoá + bật → cả ba cửa 404 `KHONG_TIM_THAY`. App coi 404 là "quán chưa bật" → ẩn mục, không báo lỗi.
2. `endpoint` Web Push chỉ nhận 4 dịch vụ đẩy (Chrome `fcm.googleapis.com`, Firefox `updates.push.services.mozilla.com`, Safari `web.push.apple.com`,
   Edge `*.notify.windows.com`), phải `https://`. Trình duyệt khác → 400 `YEU_CAU_KHONG_HOP_LE` → App ẩn mục, không thử lại.
3. `cho_phep` TUỲ CHỌN (bản hẹn ghi không dấu `?`): không gửi = nhận tin. Gửi thì `don_san_sang` phải là true / false.
4. `ten_may` tối đa 40 ký tự; dài hơn → 400 (App tự cắt trước khi gửi).
5. Gọi `POST /thiet-bi` mỗi lần mở App (token APNs / subscription có thể đổi) — gửi lại cùng token / endpoint là cập nhật, không tạo trùng.
6. Tin: APNs `aps.alert { title, body }` + `loai: "don_san_sang"`, `ma_don` · Web Push JSON `{ tieu_de, noi_dung, loai, ma_don }` (Service Worker tự
   `showNotification(tieu_de, { body: noi_dung, data: { ma_don } })`). `ma_don` = `ma_don` của `POST /don`.
7. Không mã lỗi mới. Số phiên bản 37 là TẠM (viết v27 ngày 01.12; ghép main v36 ngày 06.12 → v37) — chat POS đánh lại số khi gộp theo lô
   XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1; tên cửa / trường / mã lỗi không đổi.

## Chủ quán cần làm trước khi bật (trên Render › Environment)
`APNS_KHOA_P8` (dán nguyên nội dung tệp .p8), `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_BUNDLE_ID`, `APNS_MOI_TRUONG` — gõ đúng chữ thường
`production` cho TestFlight và App Store (bản khách cài); `sandbox` CHỈ khi App iPhone chạy thẳng từ Xcode (bản dựng của người làm App). Sai / thiếu / gõ
khác hai chữ đó → POS coi như "chưa cài" APNs, không gửi (nếu gửi nhầm môi trường, Apple báo máy hỏng và POS sẽ gỡ máy của khách) · `VAPID_KHOA_CONG_KHAI`, `VAPID_KHOA_BI_MAT` (một cặp tạo bằng `npx web-push generate-vapid-keys`), `VAPID_LIEN_HE`
(`mailto:<email quán>`). Rồi Quản lý › Cài đặt quán › App khách hàng: thấy "đã cài" → tick "Gửi thông báo cho khách" → Lưu.
