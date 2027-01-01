# BAN-THAT-2 — nút "Bán thật (xoá số liệu thử)"

<!-- Chat POS bàn 55 soạn và làm 01.01.2027 (main ef0a618e). Việc tiền + xoá dữ liệu; kế hoạch chủ quán đã duyệt (F1–F3, 01.01 19:25) → không chờ duyệt thêm. -->
Chủ quán: 29.12 B1 (nút riêng, chỉ chủ quán, hỏi lại), B2 (không xoá khách hàng loạt), C5 (chọn từng khách + "Tất cả"); 01.01 19:25 trang https://claude.ai/artifact/YS9EFnQyt7WU2GibTsSP4V: "F1 ok / F2 không nhớ nhưng có cho chọn tất cả hoặc từng giao dịch để thao tác / F3 ok" (F3 = xoá nhật ký lúc chạy thử).

## Nghiệm thu
- A1 Trang Cài đặt › Trạng thái quán có phần "Bán thật (xoá số liệu thử)", chỉ chủ quán. Mở ra thấy sẽ xoá gì, giữ gì, kèm số đếm thật.
- A2 Chọn Giữ / Xoá từng dòng hoặc "Tất cả" theo ba nhóm: khách còn ví, điểm, thẻ, gói, voucher (Giữ / Về 0) · đơn có tiền vào tài khoản (chuyển khoản, App, sàn, tiền về chưa rõ đơn) · đơn tiền mặt. Chưa chọn hết thì chưa xoá được.
- A3 Giữ đơn thì khách của đơn cũng giữ; đơn trả bằng ví, gói, thẻ, voucher, gift đi cùng khách. Lựa chọn lệch: màn tự đổi theo, máy chủ từ chối.
- A4 Phải tải bản sao, gõ BÁN THẬT, gõ PIN chủ quán. Còn đơn App, mã QR, chuyến giao đang chạy, hoặc đang test, hoặc có đơn mới từ lúc xem → từ chối, không xoá gì.
- A5 Xoá trong một giao dịch: đơn bị xoá không sót dòng nào; đơn và khách được giữ còn nguyên từng đồng; khách, món, khai báo kho, khuyến mãi, nhân viên, cài đặt, nội dung App không đổi. Kho về 0, két, sổ thuế, nhật ký hoạt động sạch.
- A6 Bấm xong khoá hẳn (bấm lần hai, hai máy cùng bấm đều bị từ chối). Quầy bán, huỷ, nạp, chốt thuế chạy tiếp được.
- A7 Bảng mới sau này chưa xếp loại → bài thử đỏ và nút từ chối chạy.
- A8 Menu bỏ mục "Dọn dữ liệu thử" cũ.

## Phạm vi
- viec/BAN-THAT-2/**
- server/ban_that/**
- server/nang_cap/138_ban_that.js
- server/utils/soHoaDonIn.js
- server/database.js
- server/routes/don-thu.js
- server/routes/backup.js
- client/src/pages/BanThat/**
- client/src/pages/QuanLy/**
- client/src/utils/banThatApi.js
- client/src/index.css
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~420 dòng mã + bài thử.

## Đổi cấu trúc DB
có: bước 138 thêm bảng pos_ban_that (một dòng dấu "đã bán thật")

## Thư viện mới
không

## Soát bảo mật
có (cửa xoá dữ liệu, phân vai, PIN)

## Cấm
- Không đổi công thức tiền, điểm, ví, kho, thuế. Không chạy nút này trên quầy thật: chỉ chủ quán bấm.
