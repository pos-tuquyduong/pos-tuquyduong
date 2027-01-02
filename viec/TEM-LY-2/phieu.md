# TEM-LY-2 — tem dán ly mới

<!-- Chat POS bàn 55 soạn và làm 02.01.2027 (main fd08e031). Việc thường (in, giao diện), chủ quán đã duyệt → không chờ duyệt thêm. -->
Chủ quán 02.01: 12:57 gửi ảnh tem một quán khác, hỏi học được gì; 12:59 "Nên để gọi là ví dụ chị Lan"; 13:06 duyệt trang bấm thử https://claude.ai/artifact/L21QTD6tVdyU731uVwrUf4:
"G1: Hợp, làm luôn — Nhưng nhớ có tuỳ chỉnh trong cài đặt để nhỡ cần thay đổi nội dung lời chào ở dưới cùng / G2: Chưa có xưng hô thì gọi Bạn / G3: Làm sẵn ô, để trống, gõ giờ sau".

## Nghiệm thu
- A1 Số ly đếm theo CẢ ĐƠN: đơn ba ly in "Ly 1/3", "2/3", "3/3" (trước: đếm riêng từng món). Món không in tem không tính.
- A2 Gọi khách "Chị Lan": xưng hô khách đã chọn trong App + tên gọi (bỏ họ, "Thị", "Văn"; "Lan Anh" giữ nguyên). Chưa có xưng hô → "Bạn Lan". Khách lẻ → không in tên. Không in họ tên đầy đủ.
- A3 Cách nhận: Tại quầy · App, tự lấy · Giao hàng · tên sàn. Bốn số cuối điện thoại chỉ ở đơn giao hàng (số người nhận).
- A4 Có ngày và giờ. Ghi chú pha to, gạch chân, đứng trước topping. Hai đường kẻ.
- A5 Dòng cuối tem sửa được ở Cài đặt › In bill & tem. Để trống và có số giờ của nhóm → "Ngon nhất trong N giờ". Chữ có {gio} mà nhóm chưa có giờ → không in. Chữ không có {gio} → luôn in.
- A6 Ô số giờ từng nhóm món, mặc định trống → hôm nay không tem nào in câu nhắc.
- A7 Chữ "Ly", "Tại quầy", "App, tự lấy", "Giao hàng" sửa được ở Chữ gửi khách.
- A8 Tem chật: gộp topping một dòng → bỏ dòng cuối → chữ nhỏ lại. Không mất món, ghi chú, topping.
- A9 Ba đường in cùng một tem: trình duyệt, trạm in, tờ làm lại. In thử có tên mẫu.
- K1 Phải KHÔNG đổi: bill, phiếu pha chế, số tiền, hợp đồng /api/kh, bill trong App, khổ tem, lọc nhóm, in lại từng ly, đơn đã huỷ không ra tem, dòng THỬ lúc test.

## Phạm vi
- viec/TEM-LY-2/**
- client/src/utils/inPhieu.js
- client/src/utils/hoaDon.js
- client/src/utils/chuKhach.js
- client/src/components/InPhieu.jsx
- client/src/components/InvoicePrint.jsx
- client/src/components/HopLamLai.jsx
- client/src/pages/TramIn/VeTrang.jsx
- client/src/pages/InvoiceSettings.jsx
- client/src/pages/CaiDat/ChuKhach.jsx
- client/dist/**
- server/utils/temDon.js
- server/utils/hangDoiIn.js
- server/routes/hoaDon.js
- server/thong_bao/loiGoi.js
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_cai.js
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~180 dòng mã + bài thử.
**Phương án đơn giản nhất đã xét:** xưng hô + cách nhận gắn vào dữ liệu hoá đơn quầy (GET /hoa-don/:id) vì cả ba đường in đều đã đọc nó; không thêm cửa, không thêm bảng, giờ từng nhóm nằm trong mục "bộ in" đang lưu.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không (chỉ bớt dữ liệu khách in ra; cửa đọc cũ, quyền cũ)

## Cấm
- Không đổi số tiền, điểm, kho, đơn. Lỗi khi dựng tên / cách nhận KHÔNG được làm hỏng hoá đơn hay việc in.
