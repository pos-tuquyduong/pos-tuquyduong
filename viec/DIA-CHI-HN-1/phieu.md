# DIA-CHI-HN-1 — Máy chủ tự nối ", Hà Nội" vào địa chỉ giao khi thiếu + dọn mã chờ khoá gợi ý địa chỉ

<!-- Phiếu do chat POS bàn 51 soạn 13.12.2026 16:30 (main 961212f3). Việc THƯỜNG (giao hàng, không đổi tiền) → chạy thẳng. Model: **Sonnet**.
     Luật: QUYET_DINH_CHU_QUAN.md đợt 17.11–01.12, mục "Tài khoản App, đặt đơn, giao hàng" (30.11): "Sau khai trương: máy chủ tự nối ', Hà Nội' khi thiếu; dọn mã chờ khoá gợi ý."
     Đọc trước: server/utils/giaoHang.js, server/utils/ahamove.js, server/utils/soDiaChi.js, server/utils/maViTri.js (Plus Code lên đầu — GIAO-MA-DAU-1), routes/giao-hang.js, routes/kh/giao.js. -->

## Nghiệm thu
1. Địa chỉ GỬI AHAMOVE (báo phí + tạo chuyến), từ quầy lẫn App: không có "Hà Nội" (so không dấu, không phân biệt hoa thường: "ha noi", "hn", "hà nội") → máy chủ nối ", Hà Nội" vào cuối phần chữ
   (trước / sau Plus Code theo đúng luật GIAO-MA-DAU-1 đang có — đọc code, không đổi thứ tự hiện tại). Đã có → giữ nguyên. MỘT hàm dùng chung cho mọi chỗ gửi Ahamove (K4: grep mọi chỗ gọi báo phí / tạo chuyến).
2. Không đổi chữ khách gõ đang LƯU (sổ địa chỉ, đơn) — chỉ chuẩn hoá chuỗi gửi đi. Tên thành phố là hằng số có tên / Cài đặt (thông tin riêng của quán — LUAT §3), không viết rải.
3. "Dọn mã chờ khoá gợi ý": tìm code / cài đặt / chú thích còn chờ "khoá gợi ý địa chỉ" (Ahamove không có API gợi ý — 30.11) → bỏ phần chết, ghi danh sách trong trang_thai.md. Không bỏ thứ đang dùng.
4. Không đổi `/api/kh` (nếu buộc phải đổi → hợp đồng số kế tiếp + ghi rõ). Bài thử đỏ trước: địa chỉ thiếu Hà Nội → chuỗi gửi có ", Hà Nội"; có sẵn (các kiểu viết) → không nối hai lần; có Plus Code → đúng vị trí.

## Phạm vi
- viec/DIA-CHI-HN-1/**
- server/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- HOP_DONG_API_KH.md

## Bài thử đỏ
có

## Ngân sách
Nhỏ.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không gọi Ahamove thật. Không sửa `server/routes/kh/index.js` vùng /qua (DOI-QUA-TAT-1 đang sửa).
