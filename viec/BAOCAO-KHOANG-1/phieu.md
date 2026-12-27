# BAOCAO-KHOANG-1 — Báo cáo › Hàng ngày chọn được khoảng ngày

<!-- Chat POS bàn 54 soạn và làm 27.12.2026 (main 00d5a52b). Việc thường (màn + cửa CHỈ ĐỌC) → chạy thẳng; gộp sau khi chủ quán xem ảnh. -->
Chủ quán 27.12 18:55 (ảnh iPhone, màn Báo cáo › Hàng ngày): "Phần này cần có chọn theo ngày". Ô ngày cũ nhìn không biết là bấm được và chỉ xem được từng ngày.

## Nghiệm thu
- A1 Hàng nút: Hôm nay · Hôm qua · 7 ngày · Tháng này · Tháng trước · Chọn ngày (Từ – Đến), dòng "Đang xem: …". Cùng hàm `khoangNgay` với màn Đơn. Mở ra vẫn là Hôm nay.
- A2 Mọi ô số cộng đúng theo khoảng: cộng từng ngày = cả khoảng; giây đầu / giây cuối khoảng tính, giây sát ngoài không tính.
- A3 `GET /reports/daily?date=…` và không tham số: câu trả lời y như trước (bộ khớp tiền, bản sao đang gọi).
- A4 Bấm nhanh hai nút: chỉ số của lần bấm cuối được vẽ. Tải hỏng: không để số khoảng cũ, báo rõ + nút Tải lại.
- A5 Tab Chiết khấu dùng cùng hàng nút, mặc định vẫn Tháng này.

## Phạm vi
- viec/BAOCAO-KHOANG-1/**
- server/routes/reports.js
- client/src/components/ChonKy.jsx
- client/src/components/BaoCaoHoan.jsx
- client/src/pages/Reports.jsx
- client/src/utils/api.js
- client/src/index.css
- client/dist/**
- cong_cu/thu_BAOCAOKHOANG1.js
- cong_cu/thu_GIAO3.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~100 dòng mã.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi công thức nào của `utils/doanhThuNgay.js`, `utils/doiSoat.js`; không đổi các cửa khác của reports.js.
