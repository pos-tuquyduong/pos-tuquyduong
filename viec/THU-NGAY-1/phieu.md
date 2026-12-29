# THU-NGAY-1 — bài thử tab Khách không đỏ theo ngày trên lịch

<!-- Chat POS bàn 54, 28.12.2026. Chỉ sửa bài thử, không đụng mã quầy. -->

## Hành vi
`cong_cu/thu_KHACHTQ1.js` gieo khách sinh 28/12, 04/01, 05/01, 28/02, 29/02, 18/06… cho các ca cuối năm, rồi ca N1 / S1 đếm "khách sinh nhật HÔM NAY" theo ngày thật → đúng các ngày đó bài đỏ oan và mọi PR bị chặn.
Sửa: trước khi gieo bộ khách của mục N, bỏ ngày sinh của khách cũ trùng hôm nay. Không đổi số mong, không bớt ca.

## Phạm vi
- viec/THU-NGAY-1/**
- cong_cu/thu_KHACHTQ1.js

## Bài thử cũ sửa
- cong_cu/thu_KHACHTQ1.js — N1, S1 đếm khách sinh hôm nay: dọn khách của ca trước trùng ngày, hết đỏ oan vào 28/12, 04/01, 05/01, 28/02…; không đổi số mong, không bớt ca

## Bài thử đỏ
không — việc chỉ sửa bài thử, không đổi mã quầy; bài cũ chỉ đỏ vào đúng 6 ngày trong năm nên hôm chạy cổng nó xanh. Bằng chứng đỏ theo từng ngày giả ở `bang_chung_do.txt`.

## Đổi cấu trúc DB
không

## Thư viện mới
không
