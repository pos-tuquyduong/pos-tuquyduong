# DON-DEP-1 — Dọn: bài thử cũ dùng kiểm số bước, đột biến cũ AM-THANH-1, khởi động bớt lượt gọi Turso, bài thu_gia_lap đỏ thất thường

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (main eb5eab8c). Máy: Claude Code · SONNET. Việc DỌN (không đổi hành vi quầy) → chạy thẳng.
     Khung đã duyệt: claude/DUYET_TRUOC_10122026.md mục DON-DEP-1. Chủ quán 04.12 18:54 "mở hết phiên đi".
     CHAT ĐÃ ĐỌC (bàn 45 / 46): thu_gia_lap.js chạy 97 s / hạn 120 s khi máy soát nặng; lần đầu --day-du từng đỏ "data/ không đổi" khi có tiến trình khác chạy cùng (HUONG-DAN-PHA-1
     trang_thai Phát hiện); BUOC-KHOA-1 (03.12) thêm kiểm số bước nâng cấp — vài bài thử cũ còn tự liệt kê số bước. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Bài thử cũ còn tự đếm / liệt kê số bước nâng cấp → chuyển sang dùng hàm kiểm số bước của BUOC-KHOA-1 (grep `nang_cap/0` trong cong_cu/thu_*.js — ghi danh sách, sửa từng bài,
  mỗi bài vẫn ĐỎ được trên gốc tương ứng — luật §6.8/§6.9).
- A2 Đột biến cũ của AM-THANH-1 (`viec/AM-THANH-1/dot_bien.py`) chạy lại trên main: neo LẠC / SỐNG → sửa neo; ghi kết quả.
- A3 Khởi động máy chủ: đo số lượt gọi kho (Turso) lúc bật (`node` + bộ đếm của gia_lap) trước / sau; mục tiêu bớt ~40 lượt (gộp câu đọc cài đặt / kiểm bảng lặp). KHÔNG đổi
  thứ tự nâng cấp dữ liệu, không bỏ bước kiểm nào — chỉ gộp câu đọc.
- A4 `thu_gia_lap.js`: tìm nguyên nhân đỏ thất thường ("data/ không đổi" khi tiến trình khác chạy; thời gian sát hạn) — đo chạy riêng 3 lần; sửa bằng thư mục tạm riêng / so đúng
  tệp của bài; KHÔNG nới hạn 120 s (KHUON_LOI K8 — sát ngưỡng thì báo, không nới).
- A5 `npm test`, `--day-du`, `cong.js chay` ĐẠT; báo cáo ghi số đo A3 và A4.

## KHÔNG làm
- Không đổi hành vi quầy / máy chủ (trừ gộp câu đọc khi khởi động). Không sửa `kiem_tra_truoc_khi_giao.js` để tắt cảnh báo.

## Phạm vi
- cong_cu/thu_gia_lap.js
- cong_cu/gia_lap/chay.js
- viec/DON-DEP-1/**
- cong_cu/**
- viec/AM-THANH-1/dot_bien.py
- server/index.js
- server/database.js
- server/nang_cap/chay.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chat POS bàn 46 trả lời (05.12.2026 08:40)
- Thêm `cong_cu/thu_gia_lap.js` vào Phạm vi (tên đúng, cổng A6).

## Bài thử cũ sửa
- cong_cu/thu_KHACHAPP1.js — R6 dùng `kiemSoBuoc` (BUOC-KHOA-1); bản gốc chạy trên code mới vẫn xanh.
- cong_cu/thu_KHO1.js — B1 dùng `kiemSoBuoc`; bản gốc chạy trên code mới vẫn xanh.
- cong_cu/thu_gia_lap.js — phép data/ chạy trên bản chép riêng (cờ `--chi-kiem-data`); bản gốc chạy trên code mới vẫn xanh.

## Vòng sửa thêm (chat yêu cầu — CHƯA KIỂM (2) là lỗ thật)
- KHOÁ thay phép cũ: giả lập / gia_lap PHẢI từ chối chạy khi đường kho tạm (realpath) nằm trong `data/` của kho thật hoặc trùng đường kho thật — ca thử ĐỎ trên bản không có khoá
  + đột biến gỡ khoá BẮT. Không chỉ dựa vào bản chép.
- Migration `pos_order_items` mất `flash_unit_price` / `tier_unit_price` ở kho cũ (Phát hiện 7): KHÔNG sửa trong việc này — ghi rõ file:dòng + điều kiện kích hoạt vào Phát hiện để chat đối chiếu kho thật.
- Chạy §6.9 cho thu_gia_lap.js; ghi file log số đo A4 vào viec/DON-DEP-1/.
