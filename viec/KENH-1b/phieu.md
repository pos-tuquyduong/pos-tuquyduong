# KENH-1b — Báo cáo từng sàn + đối soát tiền sàn chuyển theo tuần

<!-- Chat POS bàn 51 soạn 16.12.2026 21:00. Phần 1b của KENH-1 (kế hoạch KENH-1 mục 3, chủ quán đồng ý Q10 + Q11 ngày 13.12). Việc TIỀN (đối soát) → **CHỜ DUYỆT KẾ HOẠCH**.
     Model: **Opus**. Code bắt đầu SAU khi KENH-1a (PR #236) gộp vào main — ghép main trước. Đọc trước: viec/KENH-1/ke_hoach.md mục 3 + mục 9 (Q10), server/kenh/
     (của 1a), doiSoat.js (tinhKy, sổ két pos_doi_soat_ghi — khuôn chỉ thêm), reports.js (/daily, ghi sổ két :410, san_revenue 1a đã trả), Reports.jsx. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu (theo kế hoạch KENH-1 mục 3 đã duyệt)
1. Bước nâng cấp kế tiếp (`090_kenh_chuyen.js` hoặc số trống kế tiếp): bảng `pos_kenh_chuyen` chỉ thêm; sửa số = thêm dòng mới, dòng mới nhất là số dùng.
2. `GET /kenh/bao-cao?tu&den&nhom=ngay|tuan|thang&kenh_id` (quyền view_reports): mỗi kỳ × kênh — số đơn, tổng giá kênh, giảm quán chịu, phí, thuế, dự kiến về, sàn đã chuyển, lệch,
   "đã sửa giá: n dòng · Σ chênh". Đơn completed theo ngày tạo; "Sàn huỷ" chỉ đếm số đơn huỷ. Tuần = thứ Hai–Chủ nhật (doiSoat.tinhKy).
3. `POST /kenh/doi-soat` `{ kenh_id, tuan_tu, so_tien, ghi_chu?, ma_gui }` — chống gửi trùng bằng ma_gui; |sàn chuyển − dự kiến về| > 1.000đ (hằng số có tên) → tô đỏ.
4. Q10 (chủ quán 13.12): cột "sàn đã chuyển / lệch" chỉ ở chế độ **tuần**; chế độ tháng cộng các tuần bắt đầu trong tháng; chế độ ngày không có cột này.
5. Màn Báo cáo thêm tab **"Kênh bán"**; màn Báo cáo tổng hiện riêng dòng doanh thu sàn (1a đã trả `san_revenue` / `total_san` mà màn chưa đọc — Phát hiện soát vòng 2 của 1a).
6. Đối soát ngày / tuần: thêm dòng tiền sàn (dự kiến về / đã chuyển / lệch) theo luật "mỗi tính năng tiền có quy tắc đối soát" (LUAT_XAY_APP §5).

## Ca thử
Số tay cho 2 kênh × 2 tuần (có đơn sàn huỷ, có sửa giá, có giảm quán chịu); ghi sổ 2 lần → lấy dòng mới nhất; gửi trùng ma_gui → một dòng; lệch 1.000 / 1.001 (ngưỡng);
tháng có tuần vắt qua 2 tháng; quyền (nhân viên không view_reports → 403). Đột biến mỗi vế.

## Phạm vi
- viec/KENH-1b/**
- server/**
- client/src/pages/Reports.jsx
- client/src/pages/Kenh/**
- client/src/pages/DoiSoat/**
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~550 dòng).

## Đổi cấu trúc DB
có (bước nâng cấp, chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi luật tạo đơn sàn của 1a. Không gọi API thật của sàn.
