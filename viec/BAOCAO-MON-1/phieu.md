# BAOCAO-MON-1 — Báo cáo › Món & người bán

<!-- Chat POS bàn 55 soạn và làm 02.01.2027 (main 55c4f5b0). Chỉ đọc số, không ghi tiền; màn chủ quán đã duyệt → không chờ duyệt thêm. -->
Chủ quán: 29.12 20:06 D1 (có giờ bán chạy, ít thao tác, số dễ hiểu), D2 A (chỉ chủ quán xem người bán) · 20:26 (chọn ngày, bấm khung giờ / món ra danh sách, tổng kết lên trên, gợi ý thông minh) ·
30.12 14:03 duyệt bản bấm thử 3 https://claude.ai/artifact/DL2iWc6oTjsWeoeF6VmDvA: D3 Được · D4 Hợp (muốn thêm tự cài khung giờ, xem hiệu quả Giờ vàng → việc sau, có bản bấm thử riêng) · D5 cả ba gợi ý. 02.01 16:50 "nếu không vướng gì hãy triển khai".

## Nghiệm thu
- A1 Tab "Món & người bán" cạnh "Hàng ngày". Trên cùng là tổng kết: bao nhiêu ly, bao nhiêu tiền, hơn kém kỳ trước, món chạy nhất, buổi đông nhất, món chưa ai mua.
- A2 Chọn ngày như tab Hàng ngày. Mặc định 7 ngày.
- A3 Khung giờ: sáng 8–11, trưa 11–14, chiều 14–17, tối 17–22; bán ngoài các giờ đó thì có dòng "Ngoài giờ", không mất ly nào. Bấm một buổi → danh sách món của buổi đó mở ngay dưới.
- A4 Món bán chạy: 5 món đầu, bấm "Xem đủ". Bấm một món → từng buổi, bán ở đâu (quầy, App, sàn), hơn kém kỳ trước.
- A5 Người bán: chỉ chủ quán, máy chủ không gửi cho người khác (kể cả cửa cũ /reports/staff).
- A6 Gợi ý: chuẩn bị hàng cho mai, bán kèm, buổi vắng. Chưa đủ bốn tuần bán thì ẩn. Mỗi gợi ý ghi dựa vào đâu. Chỉ gợi ý, không tự làm gì.
- A7 Kỳ có hôm nay thì so với kỳ trước TỚI CÙNG GIỜ, không so nửa ngày với cả ngày.
- A8 Hai hộ: chỉ số của hộ đang bán, ghi rõ tên hộ.
- K1 Phải KHÔNG đổi: số của tab Hàng ngày, /reports/daily, /sales, /products, /discounts; cửa Linh Mai; công thức doanh thu. Tiền ở tổng kết = "Doanh thu thuần" của Hàng ngày cùng khoảng; số ly từng món = báo cáo Sản phẩm (cùng điều kiện).

## Phạm vi
- viec/BAOCAO-MON-1/**
- server/bao_cao/**
- server/routes/reports.js
- server/utils/doanhThuNgay.js
- server/utils/doiSoat.js
- server/chimai/duLieu.js
- client/src/pages/Reports.jsx
- client/src/pages/BaoCao/**
- client/src/utils/api.js
- client/src/index.css
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- README.md
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~350 dòng mã + bài thử.
**Phương án đơn giản nhất đã xét:** một cửa đọc mới dùng lại đúng điều kiện và hàm doanh thu đang có; không bảng mới, không lưu số đã tính.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (cửa đọc mới, phần người bán chỉ chủ quán)

## Cấm
- Không đổi công thức tiền đang chạy. Không tự bật Giờ vàng, tạo combo hay phiếu kho từ gợi ý.
