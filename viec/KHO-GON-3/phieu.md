# KHO-GON-3 — màn Kho gọn như trang Cài đặt

<!-- Chat POS bàn 55 soạn và làm 01.01.2027 (main db2aba67). Việc thường (giao diện) → chạy thẳng. -->
Chủ quán 01.01 17:56: "Bây giờ xem “kho” xem có thể sắp xếp khoa học gọn như cài đặt vừa làm không". 19:09 DUYỆT bản bấm thử (https://claude.ai/artifact/BjKVLKAaVXMhQnM6T3Jctg): "ok cả K" = K1 danh sách · K2 bốn nhóm, tên như bản bấm thử · K3 gộp Tồn kho và Nguyên liệu thành một danh sách.

## Nghiệm thu
- A1 /kho mở ra danh sách bốn nhóm (Làm hằng ngày · Xem kho · Món bán · Cài đặt kho), 19 mục, đúng tên và thứ tự bản duyệt; không còn hàng nút ngang. Nhân viên chỉ thấy hai nhóm đầu (không có Hao hụt).
- A2 Bên phải mỗi mục nói tình trạng (món cần làm, đơn đang về, thứ sắp hết, phiếu chờ duyệt…), việc đang chờ chữ đỏ. Đọc hỏng thì để trống, vẫn dùng được. Nhân viên không nhận số tiền nào.
- A3 Mỗi mục một màn, tiêu đề = tên mục, MỘT mũi tên ở đầu màn, luôn lùi đúng một bước (thẻ nguyên liệu, phiếu, sửa món, nhóm nguyên liệu đều dùng mũi tên đó). Nút quay lại của trình duyệt / điện thoại cũng lùi đúng.
- A4 Nguyên liệu: một danh sách, mỗi thứ một dòng (tên, nhóm, hạn, số đang có), lọc Sắp hết / Gần hết hạn / nhóm, ô tìm, sắp xếp; bấm dòng mở thẻ (Nhập, Xuất, Chỉnh tồn). Chủ / quản lý có + Thêm, Sửa cả loạt, Nhóm nguyên liệu. Thành phẩm: cùng kiểu, bấm dòng xem lô và chỉnh tồn.
- A5 Ô tìm ở màn Kho: gõ tên mục hoặc tên nguyên liệu, mở thẳng.
- A6 Cài đặt kho tách sáu mục; không mất ô cài nào.
- A7 Dấu trang cũ /kho?muc=<mã cũ> vẫn mở đúng chỗ. Ô gõ số ở Kiểm kê, Nhận bàn giao hết phình to trên điện thoại.

## Phạm vi
- viec/KHO-GON-3/**
- server/kho/tomTat.js
- server/kho/duong.js
- server/kho/nhapHang.js
- server/kho/duLieu.js
- server/utils/tomTatCaiDat.js
- server/utils/danhSachQuyen.js
- server/utils/nhatKyCaiDat.js
- client/src/App.jsx
- client/src/pages/Settings.jsx
- client/src/pages/Viec/**
- client/src/pages/CaiDat/ToppingToiDa.jsx
- client/src/pages/CaiDat/nhomKhachMoi.js
- client/src/pages/Kho/**
- client/src/pages/CaiDat/BanKhongKiemKho.jsx
- client/src/pages/CaiDat/NhomGiaBan.jsx
- client/src/pages/CaiDat/InPhieu.jsx
- client/src/pages/QuanLy/**
- client/src/components/**
- client/src/index.css
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~350 dòng mã + bài thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (cửa đọc mới /kho/tom-tat, phân vai)

## Cấm
- Không đổi cách tính tồn, lô, phiếu, duyệt, in, quyền ghi.
