# GIOVANG-1 — Giờ vàng: mỗi món % riêng + App hiện giá Giờ vàng TRƯỚC giờ (mờ, "Mở lúc HH:MM") — gộp GV-TRUOC-1

<!-- Chat POS bàn 51 soạn 18.12.2026 14:35. Luật: QUYET_DINH_CHU_QUAN.md 30.10 (Giờ vàng ở Cài đặt POS: chọn vài món hoặc tất cả; mỗi lựa chọn giảm % HOẶC đặt giá còn lại;
     giờ bắt đầu / kết thúc; KHÔNG cộng thêm giảm hạng; App KH chỉ đọc từ POS), 13.12 15:30 GV-TRUOC-1 (App thấy món SẮP có giá Giờ vàng, mờ + "Mở lúc HH:MM", KHÔNG nút
     "Nhắc tôi"; tới giờ chỉ món còn hàng sáng, món hết hiện mờ "Đã bán hết" theo số còn thật; đồng bộ quầy · App KH · iPhone), 16.12 19:40 tên trường App `uu_dai_gv_sap`,
     dòng "cỡ: Giờ vàng giá còn lại → cỡ Thường = giá GV, cỡ khác giữ chênh lệch" (CO-LY-1), GIAM-DOT-1 (trùng Giờ vàng: lấy giá thấp hơn).
     Đọc trước: server/utils/flashState.js, server/routes/flash.js, orders.js (đường bán dùng flash), server/routes/kh/ (`/gio-vang`, `/menu` `uu_dai`), utils/giaHang.js,
     client/src/pages/CaiDat/ (màn Giờ vàng), HOP_DONG_API_KH.md (`GET /gio-vang`, `uu_dai`). Hôm nay Giờ vàng là MỘT % chung (`phan_tram`) — kế hoạch đọc code xác nhận.
     Việc GIÁ + /api/kh → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Không bắt buộc trước khai trương 21.12 — xong lúc nào gộp lúc đó. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (ghi rõ phần ĐÃ CÓ / CÒN THIẾU), push, DỪNG.

## Nghiệm thu
1. Cài đặt › Khuyến mãi › Giờ vàng: mỗi món (và topping nếu đang có) đặt riêng % giảm HOẶC giá còn lại; nút "áp cùng một % cho các món đã chọn" để nhập nhanh.
   Dữ liệu cũ (một % chung) chạy y như hôm nay sau nâng cấp (mỗi món đã chọn mang % chung đó).
2. Quầy + App + đơn App: giá Giờ vàng của từng món / cỡ đúng luật cũ (không cộng giảm hạng; trùng đợt giảm lấy giá thấp hơn; cỡ khác giữ chênh lệch khi "giá còn lại").
   Máy chủ tự tính, một hàm cho quầy / App / đơn.
3. `GET /menu` thêm `uu_dai_gv_sap` (món SẮP vào Giờ vàng hôm nay, trước giờ bắt đầu): `{ gia, pt, bat_dau }` | `null` (chỉ THÊM trường, hợp đồng tăng PHIEN_BAN). `GET /gio-vang`
   trả % / giá từng món. Tới giờ: món hết hàng → App hiện "Đã bán hết" (theo số còn thật máy chủ đã có).
4. Không đổi luật điểm (đơn Giờ vàng có cộng điểm hay không giữ như hôm nay), không đổi đối soát.
5. Thư App KH: tên trường + ví dụ; iPhone bọc web nên tự nhận.

## Ca thử (số tay)
Món A 30.000 giảm 20% → 24.000; món B đặt giá còn lại 25.000 (cỡ Lớn 35.000 → 30.000); khách hạng Vàng mua trong Giờ vàng → giá Giờ vàng, không trừ thêm hạng; trùng đợt giảm 15% → lấy
thấp hơn; 1 phút trước giờ → `/menu` có `uu_dai_gv_sap`, quầy chưa giảm; đúng giờ → giảm; hết giờ → hết; dữ liệu cũ một % → như cũ; App gửi đơn giá sai → máy chủ tự tính.
Đột biến mỗi vế.

## Phạm vi
- viec/GIOVANG-1/**
- server/**
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/src/pages/BanHang/**
- client/src/utils/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~700 dòng gồm bài thử).

## Đổi cấu trúc DB
có thể — bước số trống kế tiếp (096).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính giá theo số màn hình / App gửi. Không xoá / đổi tên trường /api/kh đang dùng.
