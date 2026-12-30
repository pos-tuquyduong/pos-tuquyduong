# BAN-THAT-1b — bỏ dải xanh "ĐƠN THẬT", nút "Quay lại test" vào menu

<!-- Chat POS bàn 55 soạn và làm 30.12.2026 (main 35708edf). Việc thường (giao diện) → chạy thẳng. -->
Chủ quán 30.12 17:16: "Không cần phải có dải xanh nói là đơn thật. Không có thông báo test thì nghiễm nhiên là thật."

## Nghiệm thu
- A1 Đang có phiên test mà trang ở phần đơn thật: đầu màn KHÔNG có dải nào của test (không chữ, không màu).
- A2 Lối quay lại test nằm trong menu: thanh trái (máy tính), ngăn "Thêm" (điện thoại). Chỉ hiện khi đang ở phần đơn thật lúc test.
- A3 GIỮ NGUYÊN: dải vàng lúc test, nút "Mở đơn thật", nút "Kết thúc"; còn khách chờ quét QR thì không cho quay lại test; hết test thì trang tự về bình thường.

## Phạm vi
- viec/BAN-THAT-1b/**
- client/src/components/DaiTest.jsx
- client/src/components/Layout.jsx
- client/src/pages/BanThat/BanThat.jsx
- client/src/index.css
- client/dist/**
- cong_cu/thu_BANTHAT1.js
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~40 dòng mã.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi máy chủ, không đổi cách chọn kho.
