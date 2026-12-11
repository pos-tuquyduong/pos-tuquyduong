# VOUCHER-3 — Dọn phần voucher (6 phát hiện của soát VOUCHER-2) — không lệch tiền

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 14:30 (main f17fa62e). Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**.
     Nguồn: TIEN_DO_POS.json mục VOUCHER-3 (đọc nguyên văn — có 6 ý (1)–(6), ghi 14–15.11). Chủ quán 08.12 11:56 "hướng tới hoàn thành 100%". -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code + TIEN_DO_POS.json mục VOUCHER-3, kiểm từng ý CÒN ĐÚNG trên main hôm nay (ý nào đã được việc khác sửa → ghi bằng chứng, bỏ), viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
- Mỗi ý còn đúng: mô tả lời thường (ví dụ số tiền tính tay), cách sửa, ca thử đỏ trên gốc, đột biến. Tối thiểu:
  (1) giới hạn số voucher / đơn đang ở ba nơi (orders 20 / donApp 10 / Cài đặt 1–10) → MỘT hằng số / một nguồn;
  (2) MauVoucher: lưu N đòi quyền gì là đúng (đề xuất, hỏi chủ quán);
  (3) phiên chuyển khoản chưa xét `used_count` của mã;
  (4) thêm bất biến từng đơn cho voucher (cong_cu/gia_lap/bat_bien.js);
  (5) hai voucher theo món cùng món — số giảm phụ thuộc thứ tự món trong giỏ;
  (6) voucher % giảm ra 0đ (và các ý tiếp theo ghi trong TIEN_DO).
- Số tiền: số nguyên, ca thử so với SỐ TÍNH TAY, bộ số đi qua phân số lẻ (K3 bổ sung 11.11). Đường App (donApp) và quầy (orders) cùng một hàm.
- Đổi hành vi khách thấy trên App (`/api/kh`) → hợp đồng số kế tiếp + thư App KH.

## Phạm vi
- viec/VOUCHER-3/**
- server/**
- client/src/pages/CaiDat/MauVoucher.jsx
- client/src/pages/BanHang/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js

## Ngân sách
Kế hoạch tự ước lượng.

## Đổi cấu trúc DB
có thể (chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán trả lời kế hoạch (10.12.2026 16:10 + 16:26, qua chat POS bàn 50)
- **Q2, Q4:** ĐỒNG Ý đề xuất (Q2 giữ quyền "Cài đặt quán"; Q4 phương án A — chat đã đối chiếu: điều kiện voucher trong Cài đặt (kiểu, giá trị, trần,
  đơn tối thiểu, áp dụng tất cả / nhóm / món, hạn, chính chủ, tối đa N / đơn, một voucher % / đơn, không % khi Flash — `orders.js` khối `sai` ~1562)
  xét TỪNG voucher; lỗi (5) là chia tiền giữa HAI voucher đều hợp lệ → điều kiện không che được, vẫn cần A). Bài thử: máy tự chọn.
- **Q1 + Q3 — ĐỔI theo chủ quán: voucher không dùng được thì MỜ, KHÔNG CHO CHỌN, ghi lý do NGAY DƯỚI** (thay cho "chọn rồi mới báo bỏ ra"):
  - MỘT hàm xét (tách từ khối `sai` sẵn có — KHÔNG viết điều kiện thứ hai, K4) trả cho MỖI voucher của khách `{ dung_duoc, ly_do }` theo giỏ hiện tại;
    thêm lý do **giảm 0đ** (vd phí ship đang 0đ, % làm tròn ra 0đ) vào cùng hàm. `ly_do` là câu lời thường theo điều kiện cài trong Mẫu voucher, vd
    "Áp dụng cho đơn từ 100.000đ", "Chỉ dùng cho đơn giao", "Chỉ áp cho nhóm Trà", "Mỗi đơn chỉ một voucher %", "Đang Flash sale — chỉ voucher giảm tiền",
    "Đơn này đã đủ N voucher", "Không giảm được trên đơn này (0đ)".
  - Quầy: `ChipVoucher` vẽ chip mờ + lý do dưới chip, bấm không chọn được; số lấy từ kết quả `tinh-thu` sẵn có (không gọi thêm). Giỏ đổi → xét lại.
  - App: `POST /gio/bao-gia` trả thêm `vouchers_xet[] { ma, dung_duoc, ly_do }` cho MỌI voucher đang có của khách (hợp đồng tăng số kế tiếp, TẠM — chat đánh
    lại lúc gộp; chat gửi thư App KH vẽ mờ + lý do).
  - Máy chủ vẫn là chốt chặn: voucher gửi lên mà không dùng được (kể cả 0đ) → KHÔNG bị tiêu; chưa thu tiền → 400 kèm `ly_do` cùng câu; phiên chuyển khoản đã
    nhận tiền → tự bỏ voucher đó, đơn vẫn ghi, voucher còn nguyên (đề xuất Q1 cũ). Mã lỗi giữ mã sẵn có của từng điều kiện; 0đ dùng `VOUCHER_KHONG_GIAM`.
  - K5: voucher dùng được phải vẫn chọn được ở mọi giỏ hợp lệ (ca "phải KHÔNG mờ" cho từng loại); đột biến: bỏ lý do 0đ · chip mờ mà vẫn chọn được.
- Hạn: cổng ĐẠT trước 18:00 11.12; không kịp phần App (`vouchers_xet`) thì gộp phần quầy + máy chủ trước, báo chat.

## Chat trả lời Q-A…Q-D (11.12.2026 11:50, chat POS bàn 50 — theo sổ quyết định / giữ hành vi đang chạy)
- **Q-A:** đã thêm đúng tên `cong_cu/gia_lap/bat_bien.js` + `cong_cu/thu_gia_lap.js` vào Phạm vi. Làm I20 NGAY phiên này (dán `I20_cho_pham_vi.md`), cổng phải ĐẠT
  trước khi chat gộp — KHÔNG gộp phần quầy trước khi cổng xanh.
- **Q-B:** GIỮ như đề xuất — voucher còn tiền mà hết hạn / hết lượt lúc chốt phiên chuyển khoản → phiên 'loi' như trước VOUCHER-3, không tự bỏ voucher. Khoản đã nhận
  xử lý theo luật sẵn có: đơn App → tiền tự cộng vào tài khoản khách + báo App (sổ 05.11 / CK-NOIDUNG-1); quầy → quản lý xác nhận tay có lý do. KHÔNG ghi nợ khách.
- **Q-C:** GIỮ cách hiện tại (bỏ voucher 0đ rồi tính lại — số khách thấy khớp số ghi đơn); ghi Phát hiện (cần ≥ 4 voucher theo món chồng nhau, N mặc định 3).
- **Q-D:** GIỮ câu bản mẫu "Đơn chưa có món được áp voucher này" cho kịp hạn; nêu tên nhóm / món là việc sau khai trương.
- Phát hiện 1 (bản mẫu `ban_mau_pos.html` N cứng + chip viền đỏ): chủ quán đã đổi luật sang "mờ + lý do" (10.12 16:26) → được sửa bản mẫu cho khớp (chạy `chay_thu.sh`,
  số phép không giảm). Phát hiện 2 (màn khách chưa vẽ mờ): để sau, máy chủ đã chặn.
- Lịch mới: hết gộp tính năng 20:00 T7 12.12 — App KH cần VOUCHER-3 gộp trước 15:00 T7.
