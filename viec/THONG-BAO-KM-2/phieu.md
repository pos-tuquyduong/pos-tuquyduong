# THONG-BAO-KM-2 — Thông báo ưu đãi bước 3–4: báo cáo từng tin, gợi ý hôm nay, Giờ vàng tự gửi, MÃ SĂN SALE + B11 xoá hộp tin khi xoá tài khoản

<!-- Phiếu chat POS bàn 50, 11.12.2026 15:00. Phần CÒN LẠI của THONG-BAO-KM-1 (bước 1–2 đã xong, đang gộp PR #214, hợp đồng v49, bước 083/084).
     Kế hoạch đã duyệt: `viec/THONG-BAO-KM-1/ke_hoach.md` bản 5 (bước 3–4, B10 Giờ vàng, B11) + `viec/THONG-BAO-KM-1/phieu.md` mục "Chủ quán trả lời kế hoạch"
     (10.12 16:10) và "Chủ quán bổ sung" 16:26 (MÃ SĂN SALE làm luôn: cột hien_app ở mã giảm giá, `GET /api/kh/ma-san-sale`, khách dùng qua `ma_giam`).
     Chủ quán 11.12 14:13: "tôi cần tất cả code xong trong ngày mai". KHÔNG chờ duyệt lại kế hoạch (đã duyệt) — làm thẳng, chỉ dừng hỏi ở câu MỚI đụng tiền.
     Nhánh tách từ viec/THONG-BAO-KM-1 (chưa gộp) — khi #214 gộp, PR này chỉ còn phần của việc này. Hạn: cổng ĐẠT trước 15:00 T7 12.12. -->

## Nghiệm thu
- **Bước 3** theo ke_hoach THONG-BAO-KM-1: báo cáo theo từng tin (số máy, số mở, %) · gợi ý hôm nay · **Giờ vàng tự gửi** tin khi Giờ vàng bắt đầu (B10, luật
  `luat/gioVang.js` như kế hoạch) · tin sinh nhật / khách mới 30 ngày nếu kế hoạch đã ghi ở bước 3.
- **Bước 4 · Mã săn sale:** ô "Hiện trên App" ở màn Mã giảm giá (cột mới `hien_app`, bước nâng cấp mới — số TẠM, chat đánh lại); `GET /api/kh/ma-san-sale`
  (danh sách mã đang hiện, còn hạn, còn lượt — KHÔNG lộ mã riêng của khách, không lộ số lượt đã dùng của người khác); khách dùng qua `ma_giam` sẵn có
  (máy chủ vẫn kiểm như mã thường); loại tin "Mã săn sale" bật được. Hợp đồng (PHIEN_BAN TẠM, chat đánh lại) + `thu_HOPDONG_KH.js`.
- **B11:** xoá tài khoản xoá `tb_km_nhan` của khách trong CÙNG giao dịch, đúng chỗ XOA-TB-1 xoá `tb_thiet_bi` (`server/utils/xoaTaiKhoan.js`); ca thử.
- Bài thử đỏ trước, đột biến từng vế, `npm test`, build + `--day-du`, `cong.js chay` ĐẠT. Thử tay 1–3 thao tác cho chủ quán.

## Phạm vi
- viec/THONG-BAO-KM-2/**
- server/utils/xoaTaiKhoan.js
- server/thong_bao/**
- server/utils/thongBao.js
- server/utils/flashState.js
- server/routes/kh/index.js
- server/routes/kh/thietBi.js
- server/routes/discount-codes.js
- server/routes/flash.js
- server/routes/backup.js
- server/routes/settings.js
- server/index.js
- server/database.js
- server/nang_cap/**
- HOP_DONG_API_KH.md
- client/src/pages/ThongBaoKhach/**
- client/src/pages/CaiDat/ThongBaoKhach.jsx
- client/src/pages/DiscountCodes.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**

## Ngân sách
~350 dòng code + ~400 dòng thử.

## Đổi cấu trúc DB
có — chỉ THÊM (cột `hien_app` ở mã giảm giá; bảng báo cáo nếu kế hoạch cần).

## Thư viện mới
không

## Soát bảo mật
có — cửa App mới không token (`/ma-san-sale`) và xoá dữ liệu khách. `/soat-bao-mat` trước khi báo xong.

## Model
Opus 5.5 · High

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa phần đã gộp của bước 1–2 trừ chỗ bước 3–4 cần nối vào.
