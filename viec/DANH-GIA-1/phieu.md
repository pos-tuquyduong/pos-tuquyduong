# DANH-GIA-1 — Mời đánh giá Google: làm sẵn hạ tầng, mặc định TẮT (chờ quán có biển bảng / hồ sơ Google Maps)

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · SONNET. Việc THƯỜNG → chạy thẳng tới hết.
     Chủ quán chốt: 28.10 (QUYET_DINH "Đánh giá Google": chỉ Google Maps; không quà / voucher đổi đánh giá; không viết sẵn câu; mời mọi khách như nhau; đơn
     huỷ / hoàn không mời; không chỉ tiêu theo nhân viên; dữ liệu, lịch mời, màn quản lý ở POS, App chỉ giao diện + thông báo khi POS nhờ),
     03.12 14:04 "chờ cửa hàng có biển bảng — để sẵn hạ tầng (tạm ẩn), sau có thông tin là gắn vào", duyệt mẫu 03.12 14:40 "DANH-GIA-1 1a 2a" + ý thêm
     "link lưu trong tài khoản cá nhân khách, đánh giá xong thì tự mất; khách chưa làm thì sau này vẫn tìm thấy dễ".
     Nghiên cứu chat 03.12: link "Xin đánh giá" (Ask for reviews) của Google Business Profile miễn phí, không cần API; đọc / trả lời đánh giá bằng API cần Google
     duyệt (~14 ngày) → KHÔNG làm lần này. Google KHÔNG báo cho quán khách đã đánh giá hay chưa. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Quản lý › Đánh giá Google (chỉ chủ quán thấy khi đang tắt): ô link "Xin đánh giá" (chỉ nhận https://g.page/… hoặc https://search.google.com/local/writereview…),
  công tắc bật (KHÔNG bật được khi link trống), "mời sau khi đơn hoàn tất N giờ" (mặc định **2** — 1a), "mỗi khách tối đa 1 lần / N ngày" (mặc định **90**,
  đã mở link thì không mời lại — 2a).
- A2 Đang TẮT: App, bill, thông báo KHÔNG có gì về đánh giá; /api/kh không trả lời mời.
- A3 Đang BẬT: đơn hoàn tất (không huỷ / hoàn) của khách có tài khoản → sau N giờ có lời mời (ghi bảng lời mời); App đọc qua /api/kh: thẻ "Đánh giá quán" trong
  Tài khoản có link; thẻ CÒN ĐÓ tới khi khách bấm "Tôi đã đánh giá" hoặc hết 90 ngày (ý thêm chủ quán — Google không báo đã đánh giá). Gửi thông báo đẩy
  chỉ qua THONG-BAO-1 khi đã gộp (chưa gộp → chỉ thẻ trong App).
- A4 Nhật ký lời mời ở POS: khách, mời lúc, đã mở link / đã bấm "đã đánh giá" — App báo bằng cửa /api/kh (khách từ token).
- A5 Câu mời lấy từ Cài đặt (sửa được, không viết sẵn nội dung đánh giá).
- A6 Kế hoạch có **"Bản hẹn /api/kh"** cho KH-GOOGLE-1 (App làm sau, khi chủ quán bật); sửa HOP_DONG_API_KH.md + PHIEN_BAN.
- A7 Bài thử `cong_cu/thu_DANHGIA1.js` ĐỎ trên gốc: tắt → không gì; link trống không bật được; link lạ → 400; bật → đơn hoàn tất sau N giờ có mời (ngay trước /
  ngay sau N), đơn huỷ / hoàn không mời, mời lại trong 90 ngày không, đã mở link không mời lại, "đã đánh giá" ẩn thẻ, A↔B 403. Đột biến. `npm test`, `--day-du`,
  `/ra-soat`, `cong.js chay` ĐẠT.
- A8 Thử tay: (1) Quản lý › Đánh giá Google → thấy màn, công tắc không bật được khi trống. (Phần còn lại thử khi quán có link.)

## Phạm vi
- viec/DANH-GIA-1/**
- server/routes/kh/**
- server/routes/settings.js
- server/utils/**
- server/nang_cap/063_danh_gia.js
- server/database.js
- server/routes/backup.js
- client/src/pages/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~180 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
có — bước **063** (bảng lời mời). Chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
không (soát thường; link chỉ nhận đúng mẫu Google)

## Cấm
- KHÔNG đọc / trả lời đánh giá bằng máy, KHÔNG gọi API Google. KHÔNG tặng quà đổi đánh giá. KHÔNG hiện gì khi tắt.
- KHÔNG gộp, KHÔNG đụng main. Số bước 063.
