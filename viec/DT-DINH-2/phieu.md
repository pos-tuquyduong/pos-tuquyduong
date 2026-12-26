# DT-DINH-2 — iPhone: bỏ hẳn vệt mờ ở đầu màn

<!-- Chat POS bàn 53 soạn và làm 26.12.2026 (main 48564c711). Việc thường (giao diện) → chạy thẳng. -->
Chủ quán 26.12 12:32 (ảnh iPhone, màn Giao hàng, dải vàng "Trạm in đang tắt" bị nhoè dòng đầu): "Đừng để mờ mờ phía trên khó làm việc".

Nối DT-DINH-1 (mục A4 của phiếu đó: "nếu vẫn mờ thì cân nhắc đổi status-bar-style sang default"). Nguyên nhân: iOS 26 trở lên phủ hiệu ứng mờ lên đầu trang khi app khai `black-translucent`; dải nền đặc không ngăn được vì
hiệu ứng lan xuống quá vùng giờ / pin.

## Nghiệm thu
- A1 `client/index.html`: `apple-mobile-web-app-status-bar-style` = `default` (nguồn + bản build). Ca A1l đỏ trên gốc.
- A2 Luật cũ giữ nguyên (padding theo env(), dải nền, viewport-fit=cover) cho biểu tượng cài trước và khi mở bằng Safari.
- A3 Chủ quán thử tay: gỡ biểu tượng POS trên iPhone, thêm lại từ Safari → đầu màn nét.

## Phạm vi
- viec/DT-DINH-2/**
- client/index.html
- client/src/index.css
- client/dist/**
- cong_cu/thu_DTDINH1.js

## Ngân sách
~5 dòng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi Layout / dải trạm in.
