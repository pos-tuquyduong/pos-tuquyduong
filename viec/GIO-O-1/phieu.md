# GIO-O-1 — ô chọn giờ không bị cắt chữ "SA / CH" (chat bàn 51, chủ quán báo 14.12 10:30)

Loại: giao diện · Máy: không (chat tự làm — sửa 1 dòng CSS) · Chờ duyệt kế hoạch: không

## Mục tiêu
Cài đặt › Thông tin quán & giờ mở cửa › Giờ hoạt động: ô giờ hiện "07:00 S" / "06:00 C" — trình duyệt dùng kiểu 12 giờ (SA/CH) nên ô rộng
110 px bị cắt mất chữ. Sửa MỘT chỗ cho mọi ô giờ của quầy: `input[type=time] { min-width: 9.5em }` trong `client/src/index.css`
(min-width thắng `width` viết tay trong từng màn). K4: cùng khuôn ở GioHoatDong (4 ô), Settings.jsx (2), ThongBaoKhach (2), QuangCao (2),
CaiDatKho (1), GiaoViec (1) — một luật CSS phủ hết.

## Phạm vi
- viec/GIO-O-1/**
- client/src/index.css
- client/dist/**
- cong_cu/thu_GIOO1.js

## Bài thử đỏ
cong_cu/thu_GIOO1.js — đỏ trên gốc (chưa có luật), xanh sau vá (src + dist đều có).
