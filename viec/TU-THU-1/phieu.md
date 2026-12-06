# TU-THU-1 — Máy tự chạy thử toàn bộ POS như người: trình duyệt thật bấm mọi màn / nút chính trên kho tạm, chụp ảnh từng bước, báo chỗ hỏng

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Việc HẠ TẦNG KIỂM (không tiền, không đổi hành vi quầy) → chạy thẳng.
     Chủ quán 03.12 14:40 ("POS có hệ thống để sau khi hoàn thành máy tự chạy giả lập test tất cả các chức năng, các nút, các sequence… kỹ lưỡng cẩn thận") + 16:00
     (hỏi chat tự thao tác hay mở máy) + 16:09 "làm cả 2" (đề xuất chat: phương án C — bộ tự thử dùng mãi, chạy sau mỗi lần gộp + thử tổng T5 10.12).
     CHAT ĐÃ ĐỌC: cong_cu/gia_lap/chay.js (TU-CHAY-4: bật NGUYÊN server/index.js trên kho tạm, từ chối khi thấy biến môi trường máy thật, kịch bản API + bất biến —
     KHÔNG có trình duyệt); máy cát có Chrome + Python Playwright. App KH (thư YEU_CAU_APPKH_GUI_POS_03122026c mục 3) sẽ ghép gia_lap với App để thử luồng hai bên —
     KHÔNG đổi cách bật chay.js (tham số, biến môi trường) mà không báo chat POS. -->

**Bắt đầu T2 07** (bộ khung tự chạy đóng băng tới khai trương — việc này nằm ngoài khung, chỉ THÊM công cụ mới). Không chờ duyệt — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Công cụ mới `cong_cu/tu_thu/` (Node + Playwright, cài bằng npm — kế hoạch nêu cách cài không cần mạng ngoài allowlist): bật máy chủ thật trên KHO TẠM bằng ĐÚNG
  phần an toàn của gia_lap (gọi lại, không chép — từ chối khi thấy biến môi trường máy thật, không chạm data/, không nối Turso), dựng client/dist, mở trình duyệt thật.
- A2 Kịch bản "như nhân viên" (mỗi kịch bản một file, tên tiếng Việt), tối thiểu: đăng nhập các vai; Bán hàng (chọn món, topping, ghi chú, voucher, hạng, tiền mặt,
  chuyển khoản giả, in xem trước, in lại); Đơn hàng + huỷ + hoàn; Khách (tạo, PIN, nạp ví, đổi quà khi có); Kho (nhận hàng, pha chế, kiểm kê tối, sửa hàng loạt);
  Giao hàng (Ahamove GIẢ — không gọi Ahamove thật); Cài đặt chính; Màn khách; điện thoại 390 px + máy tính 1280 px. Mỗi bước: chụp ảnh, kiểm chữ báo xanh / đỏ
  đúng, kiểm số trên màn khớp máy chủ.
- A3 Báo cáo: một trang HTML (ảnh từng bước, bước hỏng tô đỏ + lý do) + dòng tổng "ĐẠT x / y"; thoát ≠ 0 khi có bước hỏng. Lệnh một dòng, chạy được ở máy cát chat
  POS (soát lần cuối) và máy Claude Code.
- A4 Kịch bản cho mỗi việc MỚI gộp sau này: hướng dẫn ngắn trong README của công cụ (thêm một file kịch bản). Thêm kịch bản cho các việc đã gộp tới lúc làm.
- A5 Chạy lặp 3 lần liền không đỏ thất thường (K3); thời gian chạy đủ ≤ 15 phút (ghi số đo thật).
- A6 KHÔNG gắn vào `npm test` / cổng PR lần này (chậm + cần trình duyệt) — chỉ thêm lệnh riêng; đề xuất gắn sau ở `## Phát hiện`.
- A7 Bài thử của chính công cụ: đột biến làm hỏng một màn (vd nút Thu tiền không gọi máy chủ) → bộ tự thử ĐỎ đúng bước đó; gỡ đột biến → xanh.

## Phạm vi
- viec/TU-THU-1/**
- cong_cu/tu_thu/**
- cong_cu/gia_lap/chay.js
- package.json
- package-lock.json
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~900 dòng công cụ + kịch bản. Thư viện: Playwright (bắt buộc cho trình duyệt thật) — ghi vào devDependencies.

## Đổi cấu trúc DB
không

## Thư viện mới
có — playwright (devDependency), lý do: điều khiển trình duyệt thật; tự viết không khả thi.

## Soát bảo mật
có (không được chạm dữ liệu / khoá máy thật)

## Cấm
- KHÔNG đổi code server/ hay client/src/ (chỉ đọc). KHÔNG đổi phần an toàn của gia_lap (chỉ gọi lại; đổi tham số bật thì báo chat để chat báo App KH).
- KHÔNG gọi dịch vụ thật (Ahamove, ngân hàng, Zalo, APNs). KHÔNG gộp, KHÔNG đụng main.

## Chat POS bàn 46 trả lời (05.12.2026 08:40) — không cần máy chạy lại
- A6 CÓ: giữ bài kiểm khung (~2 giây, không mở trình duyệt) trong npm test. Chat báo App KH về `main({ thuMuc })` ở thư kế tiếp; chat chạy `node cong_cu/tu_thu/chay.js` trên máy cát lúc soát gộp.
