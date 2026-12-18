# GIOVANG-1 — Giờ vàng: mỗi món % riêng + App hiện giá Giờ vàng TRƯỚC giờ (mờ, "Mở lúc HH:MM") — gộp GV-TRUOC-1

<!-- Chat POS bàn 51 soạn 18.12.2026 14:35. Luật: QUYET_DINH_CHU_QUAN.md 30.10 (Giờ vàng ở Cài đặt POS: chọn vài món hoặc tất cả; mỗi lựa chọn giảm % HOẶC đặt giá còn lại;
     giờ bắt đầu / kết thúc; KHÔNG cộng thêm giảm hạng; App KH chỉ đọc từ POS), 13.12 15:30 GV-TRUOC-1 (App thấy món SẮP có giá Giờ vàng, mờ + "Mở lúc HH:MM", KHÔNG nút
     "Nhắc tôi"; tới giờ chỉ món còn hàng sáng, món hết hiện mờ "Đã bán hết" theo số còn thật; đồng bộ quầy · App KH · iPhone), 16.12 19:40 tên trường App `uu_dai_gv_sap`,
     dòng "cỡ: Giờ vàng giá còn lại → cỡ Thường = giá GV, cỡ khác giữ chênh lệch" (CO-LY-1), GIAM-DOT-1 (trùng Giờ vàng: lấy giá thấp hơn).
     Đọc trước: server/utils/flashState.js, server/routes/flash.js, orders.js (đường bán dùng flash), server/routes/kh/ (`/gio-vang`, `/menu` `uu_dai`), utils/giaHang.js,
     client/src/pages/CaiDat/ (màn Giờ vàng), HOP_DONG_API_KH.md (`GET /gio-vang`, `uu_dai`). Hôm nay Giờ vàng là MỘT % chung (`phan_tram`) — kế hoạch đọc code xác nhận.
     Việc GIÁ + /api/kh → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Không bắt buộc trước khai trương 21.12 — xong lúc nào gộp lúc đó. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (ghi rõ phần ĐÃ CÓ / CÒN THIẾU), push, DỪNG.

## Nghiệm thu
1. Cài đặt › Khuyến mãi › Giờ vàng: mỗi món (và topping nếu đang có) đặt riêng % giảm HOẶC giá còn lại; nút "áp cùng một % cho các món đã chọn" để nhập nhanh.
   Dữ liệu cũ (một % chung) chạy y như hôm nay sau nâng cấp (mỗi món đã chọn mang % chung đó).
2. Quầy + App + đơn App: giá Giờ vàng của từng món / cỡ đúng luật cũ (không cộng giảm hạng; trùng đợt giảm lấy giá thấp hơn; cỡ khác giữ chênh lệch khi "giá còn lại").
   Máy chủ tự tính, một hàm cho quầy / App / đơn.
3. `GET /menu` thêm `uu_dai_gv_sap` (món SẮP vào Giờ vàng hôm nay, trước giờ bắt đầu): `{ gia, pt, bat_dau }` | `null` (chỉ THÊM trường, hợp đồng tăng PHIEN_BAN). `GET /gio-vang`
   trả % / giá từng món. Tới giờ: món hết hàng → App hiện "Đã bán hết" (theo số còn thật máy chủ đã có).
4. Không đổi luật điểm (đơn Giờ vàng có cộng điểm hay không giữ như hôm nay), không đổi đối soát.
5. Thư App KH: tên trường + ví dụ; iPhone bọc web nên tự nhận.

## Ca thử (số tay)
Món A 30.000 giảm 20% → 24.000; món B đặt giá còn lại 25.000 (cỡ Lớn 35.000 → 30.000); khách hạng Vàng mua trong Giờ vàng → giá Giờ vàng, không trừ thêm hạng; trùng đợt giảm 15% → lấy
thấp hơn; 1 phút trước giờ → `/menu` có `uu_dai_gv_sap`, quầy chưa giảm; đúng giờ → giảm; hết giờ → hết; dữ liệu cũ một % → như cũ; App gửi đơn giá sai → máy chủ tự tính.
Đột biến mỗi vế.

## Phạm vi
- viec/GIOVANG-1/**
- server/**
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/src/pages/BanHang/**
- client/src/pages/ManKhach/TrangRanh.jsx
- client/src/utils/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~700 dòng gồm bài thử).

## Đổi cấu trúc DB
có thể — bước số trống kế tiếp (096).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính giá theo số màn hình / App gửi. Không xoá / đổi tên trường /api/kh đang dùng.


## Chat duyệt kế hoạch (18.12.2026 14:35, chat POS bàn 51 — theo luật chủ quán 30.10 · 11.12 · 13.12 · 16.12) — LUẬT

Duyệt kế hoạch b7c6e75a: Phần 1 A, Phần 2 (một hàm `giaGioVang` + một vị từ `co_giam`), Phần 3, Phần 4 B (tách `CaiDat/GioVang.jsx`), Phần 5, Phần 6.
Ca C1–C30 + đột biến như kế hoạch (gồm `BV-PHIEN-TAO`). Trả lời:

- **Q1 — ĐỒNG Ý đề xuất.** X = % giảm cao nhất (món "giá còn lại" tính % so với giá cỡ Thường). Mọi món cùng một % → "giảm X%" như cũ; khác nhau →
  "giảm đến X%". Dải quảng cáo App khi khác nhau: "⏰ Giờ vàng: tới −X% đến HH:MM" (≤ 32 ký tự — ca C28 kiểm cả ca X = 2 chữ số). Màn khách: đã thêm
  `client/src/pages/ManKhach/TrangRanh.jsx` vào Phạm vi (chỉ dòng chữ đó). Tin tự báo: máy chỉ đưa số cao nhất, KHÔNG sửa mẫu chữ của chủ quán.
- **Q2 — ĐỒNG Ý cộng theo dòng** (Σ (giá − giá Giờ vàng) × số ly). Ca "dữ liệu cũ y số cũ" với giá chẵn trăm (C4) là bắt buộc; thêm một ca giá lẻ dưới 100đ
  ghi rõ số TÍNH TAY theo dòng (để thấy khác biệt là chủ ý, không phải lỗi).
- **Q3 — ĐỒNG Ý** có `uu_dai_gv_sap` ở cả `co[]` (C21 bắt buộc).
- **Q4 — ĐỒNG Ý xét Giờ vàng theo giờ TẠO phiên** như đợt giảm (giá khách thấy lúc đặt = giá chốt; một luật cho Giờ vàng và đợt — "sync toàn hệ thống",
  chủ quán 16.12). An toàn vì phiên chỉ sống `HAN_PHUT` = 10 phút (`server/utils/giuCho.js:28`). Đơn quầy không qua phiên: xét theo giờ tạo đơn như cũ.
  C30 + `BV-PHIEN-TAO` bắt buộc; thêm ca "phiên tạo 20:59 (trong giờ), hết hạn 21:09 không trả → không có đơn nào mang giá Giờ vàng sau giờ".
- Luật an toàn máy tự chọn (giá ≤ 0đ hoặc "giá còn lại" ≥ giá bán → dòng không giảm, đơn không dính Giờ vàng): ĐỒNG Ý, ghi vào thư App.
- Hợp đồng: `PHIEN_BAN` 62 (nếu khi gộp main đã có 62 của việc khác → chat đánh lại số lúc gộp, máy không phải lo).
- Không bước nâng cấp: đúng (096 bỏ trống, ghi Phát hiện để việc sau không trùng).

Máy chạy tiếp `/lam-viec GIOVANG-1 tiep`.
