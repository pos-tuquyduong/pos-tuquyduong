# DT-DINH-3 — iPhone: dải tên hộ ở đầu màn vẫn mờ

<!-- Chat POS bàn 54 soạn và làm 27.12.2026 (main eb66aba9). Việc thường (giao diện) → chạy thẳng. -->
Chủ quán 27.12 07:46 (ảnh iPhone, màn Bán hàng, dải "HỘ KINH DOANH TỨ QUÝ ĐƯỜNG" bị nhoè): "Sao vẫn bị mờ phía trên vậy?"

Nối DT-DINH-2. Nguyên nhân: iOS 26 trở lên phủ mờ ~105 điểm đầu màn của app mở từ biểu tượng. Đổi thẻ sang `default` CHƯA đủ: còn phải có một phần tử THẬT, `position: fixed`, kín bề ngang, cao hơn 10px, có
`background-color` đặc ở giữa mép trên. Dải `body::before` của DT-DINH-1 là phần tử giả và cao 0 khi env() = 0 → không được tính. Biểu tượng cài kiểu cũ (`black-translucent`) thì iOS luôn phủ mờ, không tắt được bằng CSS.
Nguồn: github.com/rexdotsh/ios-pwa-top-blur (đọc từ mã WebKit + máy thật).

## Nghiệm thu
- A1 `index.html`: `<div id="dinh-trang">` là phần tử đầu tiên trong body; CSS chỉ bật khi mở từ biểu tượng trên iPhone / iPad.
- A2 Biểu tượng kiểu cũ: khu dải trên cùng lùi 28px khỏi vùng mờ. Không ai phải gỡ biểu tượng.
- A3 Safari thường, Android, máy tính, màn khách: không đổi (ca khoá).
- A4 Chủ quán thử tay: vuốt tắt hẳn POS rồi mở lại từ biểu tượng → dải tên hộ nét.

## Phạm vi
- viec/DT-DINH-3/**
- client/index.html
- client/src/index.css
- client/dist/**
- cong_cu/thu_DTDINH1.js

## Ngân sách
~20 dòng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi Layout / dải trạm in / luật cũ của DT-DINH-1, DT-DINH-2.
