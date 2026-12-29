# BH-GON-1 — màn Bán hàng hết bị che; nút chương trình về cùng hàng nhóm món; rà mọi cỡ máy

<!-- Chat POS bàn 54 soạn và làm 29.12.2026 (main 9ca9986b). Việc thường (giao diện), chủ quán tự yêu cầu → chạy thẳng. -->
Chủ quán 29.12 08:05: "Màn bán hàng đang bị che. Mục học sinh giỏi hay sinh nhật v.v nên để cùng dòng với các nhóm sản phẩm (kéo sang để tìm) vì để như bây giờ rất mất diện tích và khung hình." 08:06: "Có vẻ đang lỗi, kiểm tra và sửa tất cả các màn máy tính, máy tính bảng v.v nếu bị."

Nguyên nhân (đo): iPhone / iPad mở từ biểu tượng, `100vh` = cả màn hình, cao hơn phần web thật (iPhone 59 px, iPad 24 px) → cả trang trôi, dải trên bị cắt; ở máy rộng `.bh` trừ cứng 90 px nên có dải trạm in là đáy giỏ tụt khỏi màn.

## Nghiệm thu
- A1 Một hàng kéo ngang trên lưới món: nhóm món → chương trình → Nạp / Gift card / Thẻ; chương trình đang bật đứng đầu hàng. Máy tính dùng chuột thì xuống dòng như cũ.
- A2 Mọi cỡ máy (điện thoại, máy tính bảng, máy tính): trang không trôi, đáy khung bán nằm trong màn, kể cả khi có dải trạm in và mở từ biểu tượng.
- A3 Máy tính bảng dựng đứng (phần còn lại cạnh thanh bên < 600 px) → hai trang Món ↔ Giỏ như điện thoại; từ 840 px giữ hai cột.
- A4 Điện thoại, màn Bán hàng: nút 🔔 nằm trong dải tên hộ, không đè nút khác; quán một hộ (không có dải) giữ nút nổi.
- A5 Dải trạm in gọn một dòng ở điện thoại; chữ và nút giữ nguyên.
- A6 Luật bật / bỏ chương trình, giá, giỏ, đơn GIỮ NGUYÊN.

## Phạm vi
- viec/BH-GON-1/**
- client/src/pages/BanHang/BanHangMoi.jsx
- client/src/pages/BanHang/NutChuongTrinh.jsx
- client/src/pages/BanHang/banHang.css
- client/src/pages/BanHang/tinh.js
- client/src/components/Layout.jsx
- client/src/components/DaiHo.jsx
- client/src/components/ThanhTramIn.jsx
- client/src/index.css
- client/dist/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/DAC_TA_BAN_HANG_2410.md
- ban_mau_pos/thu/thu_chuongtrinh.js
- cong_cu/thu_*.js

## Ngân sách
~100 dòng mã.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đụng máy chủ, giá, luật chương trình.
