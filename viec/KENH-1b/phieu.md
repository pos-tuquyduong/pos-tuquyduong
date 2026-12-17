# KENH-1b — Báo cáo từng sàn + đối soát tiền sàn chuyển theo tuần

<!-- Chat POS bàn 51 soạn 16.12.2026 21:00. Phần 1b của KENH-1 (kế hoạch KENH-1 mục 3, chủ quán đồng ý Q10 + Q11 ngày 13.12). Việc TIỀN (đối soát) → **CHỜ DUYỆT KẾ HOẠCH**.
     Model: **Opus**. Code bắt đầu SAU khi KENH-1a (PR #236) gộp vào main — ghép main trước. Đọc trước: viec/KENH-1/ke_hoach.md mục 3 + mục 9 (Q10), server/kenh/
     (của 1a), doiSoat.js (tinhKy, sổ két pos_doi_soat_ghi — khuôn chỉ thêm), reports.js (/daily, ghi sổ két :410, san_revenue 1a đã trả), Reports.jsx. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## SỬA TRƯỚC — lỗ còn lại của KENH-1a (đã gộp #236 17.12; soát vòng cuối ghi ở viec/KENH-1/trang_thai.md "NGHI NGỜ" + Q12) — làm ĐẦU TIÊN, có ca + đột biến
- **Q12 · bất biến I6 + I21 (chặn):** `cong_cu/gia_lap/bat_bien.js:102-107` (I6) chưa cộng `pos_orders.san_tra` → từ đơn sàn đầu tiên màn Đối soát đỏ vĩnh viễn (doiSoat.js:21).
  Chat duyệt thêm `cong_cu/gia_lap/**` vào Phạm vi (đã có `cong_cu/**`): I6 cộng `san_tra`; thêm **I21** (quy tắc đối soát riêng đơn sàn: tổng giá kênh − giảm quán chịu − phí − thuế = dự kiến về,
  đơn "Sàn huỷ" không vào doanh thu). Sửa luôn chú thích `server/nang_cap/089_ban_kenh.js:8` cho đúng.
- **Ô giá kênh gõ "28.000" ra 28đ** (`client/src/pages/BanHang/kenh.js:11` soDong dùng Number()): nhận dấu chấm / phẩy ngàn như ô tiền khác của quầy (dùng hàm đọc số tiền có sẵn,
  không viết mới); ca "28.000" → 28000, "28,000" → 28000, "28" → 28.
- **Tem + phiếu pha chế đơn sàn** (`client/src/utils/inPhieu.js:180,199`): in thêm số nội bộ (vd GF0007) nhỏ bên dưới mã sàn, đúng Q6 đã duyệt.
- **Xem trước ≠ in thật khi `invoice_so_to = 1`** (`GioKenh.jsx:147` ép 2 tờ, `ManKetThuc.jsx:29` in theo cài đặt): đơn sàn LUÔN in 2 tờ (bill túi + bill nội bộ "KHÔNG ĐƯA KHÁCH"),
  không phụ thuộc cài đặt số tờ của đơn quầy — xem trước và in thật cùng một hàm.
- Mẫu in cũ `InvoicePreview.jsx:459-473` in chữ thô "san": thêm nhãn "Sàn" cho cách trả này.
- Bài thử K26d / K26e của 1a chỉ dò chuỗi (soát vòng cuối mục 2) → thêm ca khoá nhánh vẽ.
Chủ quán CHƯA bật kênh nào (mặc định tắt) — chat đã dặn chủ quán không bật Kênh bán tới khi phiếu này gộp.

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
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- client/src/pages/BanHang/kenh.js
- client/src/pages/BanHang/ManKetThuc.jsx
- client/src/utils/hoaDon.js
- client/src/utils/inPhieu.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_kenh.js
- ban_mau_pos/DAC_TA.md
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

## Chat POS bàn 51 duyệt kế hoạch 7d4a7759 (17.12.2026 08:25) — chủ quán bảo "triển khai nốt tất cả … sync với toàn hệ thống"
- **Q1:** đã thêm 9 file vào Phạm vi (trên). Bản mẫu `ban_mau_pos/` được sửa TRƯỚC đúng 2 điểm chủ quán đã duyệt (ô giá nhận dấu ngàn — sửa lỗi; tem có số nội bộ — Q6 13.12),
  `bash ban_mau_pos/chay_thu.sh` số phép chỉ tăng.
- **Q2–Q7:** theo đề xuất (tuần lệch > 1.000đ → đỏ, tuần chưa ghi không đỏ; tháng đỏ nếu có tuần đỏ; ô giá nhận "28.000" / "28,000" / "1.500.000", "1,5" báo lỗi; K26d/e đã xong;
  đơn huỷ khác lý do đếm cột huỷ, đơn thử không đếm; I21 thêm vế d + e).
- Làm tới hết, push, KHÔNG gộp. Nhánh đã ghép main tới #237; chat sẽ ghép thêm khi gộp.


## Chat ghi thêm (17.12.2026, ghi lại sau khi đưa nhánh về 7d230f4e theo phép chủ quán 17:37)
- Bất biến của KENH-1b là `I22` (LAM-TRON-1 giữ `I21`) — máy đã đổi (214f64f7). Bước nâng cấp đổi `090_kenh_chuyen.js` → `092_kenh_chuyen.js` lúc chat ghép main (090 = LAM-TRON-1, 091 = LAM-LAI-1).
