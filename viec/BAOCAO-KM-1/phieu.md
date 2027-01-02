# BAOCAO-KM-1 — Tự sửa khung giờ, xem khuyến mãi có hiệu quả không, gửi sang Linh Mai

<!-- Chat POS bàn 55 soạn và làm 02.01.2027 (main 7eb695f2). Chỉ đọc số bán, ghi một khoá cài đặt; màn chủ quán đã duyệt → không chờ duyệt thêm. -->
Chủ quán: 30.12 14:03 D4 "có cài đặt được khung giờ thì tốt và có thêm đoạn chọn Giờ vàng, hay các khung giờ khuyến mãi để đánh giá tính hiệu quả" ·
02.01.2027 18:34 duyệt bản bấm thử https://claude.ai/artifact/KiM7LEQQ1h86wHbtKTZAE6: D6 Được · D7 Dễ hiểu · D8 A (tiền bán thu về, đã trừ giảm giá) "Nhớ đảm bảo dữ liệu cũng được gọi sang Chi Mai".

## Nghiệm thu
- A1 Nút "Sửa giờ" ở Báo cáo › Món & người bán: đổi tên, giờ, thêm / bỏ buổi (1–6 buổi), về như ban đầu. Trùng giờ, thiếu tên, giờ ngược → nhắc, không lưu. Chỉ chủ quán; có nhật ký Cài đặt.
- A2 Mọi chỗ của tab (tổng kết, khung giờ, món, gợi ý) theo khung đã sửa. Cài đặt hỏng → về khung ban đầu, không sập.
- A3 Thẻ "Khuyến mãi có hiệu quả không?": chọn Giờ vàng (từng lần chạy), đợt giảm giá, chương trình, mẫu voucher. Kết luận trên cùng, số so ở dưới.
- A4 So số ngày chạy (bội số của 7, tối đa 28 ngày đầu) với đúng ngần ấy ngày liền trước. Chưa đủ 7 ngày, hoặc ngày trước bán quá ít → nói chưa kết luận được.
- A5 Tiền = tiền món khách trả sau mọi giảm giá, đã trừ hoàn; gói tính khi khách lấy; không tính tiền bán gói, thẻ, phí giao. Chưa trừ nguyên liệu (D8 A), ghi rõ trên màn.
- A6 Khách chỉ dời giờ (buổi khuyến mãi đông hơn mà cả ngày không thu thêm) → "Chưa hiệu quả".
- A7 Hai hộ: chỉ số của hộ đang bán.
- B1 Linh Mai: ba cửa mới `/khung-gio`, `/ban-gio`, `/khuyen-mai`, hợp đồng bản 5; mười ba cửa cũ giữ nguyên.
- K1 Phải KHÔNG đổi: số của mọi báo cáo, mười ba cửa Linh Mai cũ, giá và cách tính Giờ vàng, khuyến mãi, đơn.

## Phạm vi
- viec/BAOCAO-KM-1/**
- server/bao_cao/**
- server/routes/reports.js
- server/routes/settings.js
- server/chimai/**
- server/utils/nhatKyCaiDat.js
- HOP_DONG_CHI_MAI.md
- client/src/pages/BaoCao/**
- client/src/utils/api.js
- client/src/index.css
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~400 dòng mã + bài thử.
**Phương án đơn giản nhất đã xét:** không bảng mới: lịch sử Giờ vàng dựng lại từ Nhật ký Cài đặt đang có; tiền dùng hàm của sổ thuế (`khoanThue`) đã trừ giảm, hoàn từng món.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (cửa ghi mới chỉ chủ quán; ba cửa đọc mới cho Linh Mai)

## Cấm
- Không đổi giá, cách tính khuyến mãi, không tự bật tắt khuyến mãi. Không gửi tên, số điện thoại khách.
