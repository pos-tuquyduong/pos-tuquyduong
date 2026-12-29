# TEN-BAOCAO-1 — nút "Hôm nay" trên thanh điều hướng đổi tên thành "Báo cáo"

<!-- Chat POS bàn 54 soạn và làm 29.12.2026 (main 1dc34dad). Việc thường (giao diện) → chạy thẳng. -->
Chủ quán 29.12 07:32: "Nút 'hôm nay' chưa được đổi thành 'báo cáo'." Từ BAOCAO-KHOANG-1 màn này xem được mọi khoảng ngày và có cả Đối soát, Thuế, nên tên "Hôm nay" không còn đúng; tiêu đề màn vốn đã là "Báo cáo".

## Nghiệm thu
- A1 Thanh dưới điện thoại và thanh bên máy tính: mục /hom-nay mang tên "Báo cáo"; không mục nào còn tên "Hôm nay".
- A2 Đường dẫn /hom-nay, thứ tự mục, quyền view_reports, biểu tượng GIỮ NGUYÊN (dấu trang cũ vẫn mở).
- A3 Chỗ chỉ đường trong bảng quyền: "Hôm nay › Đối soát" → "Báo cáo › Đối soát".
- A4 Nút chọn ngày "Hôm nay" trong màn Đơn, Báo cáo, Báo cáo sàn KHÔNG đổi (đó là ngày, không phải tên màn).

## Phạm vi
- viec/TEN-BAOCAO-1/**
- client/src/pages/QuanLy/menu.js
- client/src/App.jsx
- server/utils/danhSachQuyen.js
- client/dist/**
- cong_cu/thu_BH2.js
- cong_cu/thu_GIAODIEN1.js
- cong_cu/thu_GIAODIEN5.js
- cong_cu/thu_DONGOP1.js

## Ngân sách
~10 dòng mã.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi đường dẫn, quyền, thứ tự mục.
