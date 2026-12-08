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
