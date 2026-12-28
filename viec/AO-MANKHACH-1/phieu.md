# AO-MANKHACH-1 — màn khách ở quầy tự mặc áo theo bảng "Áo App"

<!-- Chat POS bàn 54, 28.12.2026. Chủ quán 17:06, 17:21, 19:27: thay áo ở cài đặt App khách hàng thì "màn khách" cũng nhận luôn. Mẫu màn khách chủ quán duyệt 27.12 (12:46, 13:40);
     chỉ mặc lúc rảnh, lúc thu tiền giữ như cũ (26.12 13:19). Thư: YEU_CAU_AODIPLE_GUI_POS_26/27/28122026*.md, TRA_LOI_POS_GUI_AODIPLE_28122026b_MOTCHO.md. -->

## Hành vi
- Một nguồn: bản nội dung App đang chạy (`server/nd`). Đăng, hẹn giờ, quay lại, tắt áo → màn khách theo ở lần hỏi nội dung kế (60 giây). POS không có chỗ chọn áo; Cài đặt chỉ có một dòng chỉ đường.
- Luật "hôm nay áo nào" = CHÍNH hàm App đang dùng, đóng thành `server/ao/aoApp.gen.js` bằng `cong_cu/chep_ao_app.js`, không viết lại.
- Lúc rảnh: trang chào dịp lễ ở đầu vòng + hình góc, màu tiêu đề ở trang Thực đơn. Màn dựng đứng dùng hình dọc. Có băng rôn, kiểu bay như App.
- Phải KHÔNG đổi: thu tiền, chọn voucher, PIN, cảm ơn; ngày không áo; các trang khác. Đọc áo hỏng, ảnh hỏng, mất mạng → như ngày thường, không trang trắng.

## Nghiệm thu
Bài thử đỏ trên gốc → xanh; bảng ngày viết tay; ba năm từng ngày khớp App (so với hàm App thật, 14 bộ cài đặt); đăng / hẹn / quay lại / tắt qua kho thật + HTTP; đột biến có đối chứng; ảnh màn thật ngang + dọc; các bài màn khách cũ xanh nguyên.

## Phạm vi
- viec/AO-MANKHACH-1/**
- server/ao/**
- server/utils/manKhach.js
- client/src/pages/ManKhach/**
- client/src/pages/CaiDat/ManKhach.jsx
- client/dist/**
- cong_cu/chep_ao_app.js
- cong_cu/thu_AOMANKHACH1.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng máy chủ + ~120 dòng giao diện + ~130 dòng thử (không kể tệp chép). **Phương án đơn giản nhất đã xét:** đọc `dip-le.json` ở tuquyduong.com — bỏ, vì không có phần chủ quán tự sửa và thêm một chỗ phụ thuộc mạng.

## Đổi cấu trúc DB
không

## Thư viện mới
không
