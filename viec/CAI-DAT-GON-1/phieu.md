# CAI-DAT-GON-1 — xếp lại trang Cài đặt theo nhóm, làm đồng bộ các màn lệch kiểu

<!-- Chat POS bàn 55 soạn và làm 01.01.2027 (main eb74654d). Việc thường (giao diện) → chạy thẳng. -->
Chủ quán 01.01 12:31: "Trong phần cài đặt nên sắp xếp lại … gom theo nhóm chức năng, vì hiện nay tôi đang thấy hơi rối, phải đọc từng dòng". 14:48: "phần kết nối linh mai và cài đặt Hộ kinh doanh vẫn cho vào phần pin chủ quán (đây là mục riêng tư kín không phải ai cũng được nhìn thấy".
15:21 DUYỆT bản bấm thử 3 (https://claude.ai/artifact/UgoBF3oWkHB553Vrwppqa1): E1 Kiểu 2 (danh sách, mọi máy) · E2 Hợp · E3 Làm luôn.

## Nghiệm thu
- A1 Trang Cài đặt 8 nhóm đúng thứ tự, đúng mục, đúng tên như bản duyệt; mỗi mục có biểu tượng riêng. Mọi đường dẫn và quyền của từng mục giữ như cũ; mục cũ không mất mục nào.
- A2 Bên phải mỗi mục nói đang đặt thế nào (đang tắt, số mã, giờ mở…). Đọc không được thì để trống, trang vẫn dùng được. Không trả khoá, PIN, tên hộ.
- A3 Hộ kinh doanh và Kết nối Linh Mai chỉ nằm trong PIN chủ quán › Cài đặt riêng: trang Cài đặt, ô tìm, câu giới thiệu ở trang PIN và màn Thông tin quán không nhắc tên. Người khác chủ quán: chỉ ai được chủ quán trao quyền hộ mới còn thấy khối hộ ở Thông tin quán. Máy chủ cũng khoá: GET /ho, /ho/nhat-ky chỉ người đó; GET /settings không trả tên hộ cho người khác.
- A4 Dòng "Cổng QR" chỉ hiện khi hộ đang bán có lỗi, là dòng vàng đầu trang; cài xong thì không hiện.
- A5 Trạm in, In bill & tem, Giao hàng cùng kiểu nút, ô nhập, thẻ, tiêu đề với các màn khác; nút "Hoàn tiền" ở màn Đơn nằm cùng hàng tiêu đề; ô nhập ở Nhãn món, Nhu cầu món, Chữ gửi khách bo góc như chỗ khác. KHÔNG đổi chức năng, chữ cảnh báo, thứ tự bước.

## Phạm vi
- viec/CAI-DAT-GON-1/**
- server/utils/tomTatCaiDat.js
- server/routes/settings.js
- server/utils/hangDoiIn.js
- server/utils/danhSachQuyen.js
- server/routes/users.js
- server/ho/duong.js
- client/src/pages/Khach/SoanTin.jsx
- client/src/pages/QuanLy/**
- client/src/pages/Settings.jsx
- client/src/pages/InvoiceSettings.jsx
- client/src/pages/CaiDat/**
- client/src/pages/ThongBaoKhach/index.jsx
- client/src/pages/TramIn/**
- client/src/pages/GiaoHang/**
- client/src/pages/Orders.jsx
- client/src/pages/Orders/**
- client/src/App.jsx
- client/src/index.css
- client/src/components/**
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- KHUON_LOI.md
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~250 dòng mã + bài thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (cửa đọc mới /settings/tom-tat, chỗ ẩn Hộ kinh doanh)

## Cấm
- Không đổi cách lưu, quyền ghi, đường tiền, cách in.
