# VI-QUA-2 — /api/kh báo phần trả bằng Quà chào mừng (báo giá + đơn) để App hiện dòng "Trả bằng Quà chào mừng"

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (main eb5eab8c). Máy: Claude Code · OPUS. Chỉ ĐỌC / HIỆN số tiền (không đổi cách trừ) → **Chờ duyệt kế hoạch** (đụng đường tiền để đọc).
     Thư App KH 04.12 18:45 mục 1.1 (YEU_CAU_APPKH_GUI_POS_04122026.md): bản hẹn 03.12 mục 2 hứa tên trường "trả bằng Quà chào mừng" ở báo giá / POST /don / GET /don/:ma — v32 chưa có.
     CHAT ĐÃ ĐỌC: server/nang_cap/061_qua_chao_mung.js:5 (`pos_orders.qua_amount` = phần đơn trả bằng quà, đã ghi từ VI-QUA-1); HOP_DONG_API_KH.md "Ghi chú v32" (:98-112 — trừ quà TRƯỚC
     khi trả bằng tài khoản; thẻ, nạp không trả bằng tài khoản; gói trả trước không dùng quà); /gio/bao-gia không biết cách trả (cach_tra chỉ có ở POST /don). -->

**Chờ duyệt kế hoạch** — viết `ke_hoach.md` rồi DỪNG. Trong khung → chat duyệt thay.

## Nghiệm thu (tên trường CỐ ĐỊNH — đã gửi App KH làm bản hẹn)
- A1 `POST /gio/bao-gia` thêm `qua_chao_mung_dung_duoc` (số nguyên đồng; 0 khi khách không có quà còn hạn / giỏ chỉ có thẻ, nạp, gift card): số quà SẼ trừ NẾU khách trả bằng tài
  khoản — tính bằng CÙNG hàm trừ ví của đường tạo đơn (không chép công thức), không giữ chỗ, không ghi gì.
- A2 `POST /don` (thành công) và `GET /don/:ma` thêm `tra_qua_chao_mung` = `pos_orders.qua_amount` (0 khi không dùng). Đơn huỷ / hoàn: giữ số đã trừ lúc trả (App hiện kèm trạng thái huỷ).
- A3 Sửa HOP_DONG_API_KH.md (bảng cửa + "Ghi chú v35") — PHIEN_BAN **v35 tạm** (chat đánh lại lúc gộp).
- A4 `cong_cu/thu_VIQUA2.js` ĐỎ trên gốc: báo giá có / không quà; quà lớn hơn / nhỏ hơn tổng (ca ngay trên / bằng / ngay dưới); giỏ chỉ có thẻ / nạp → 0; số báo giá = số đơn thật trừ
  khi đặt bằng `vi`; khách A không đọc đơn khách B (403). Đột biến + đối chứng. `npm test`, `--day-du`, `cong.js chay` ĐẠT; bài canh hợp đồng xanh.

## KHÔNG làm
- Không đổi thứ tự / cách trừ ví, không đổi điểm. Không thêm dòng ở quầy.

## Phạm vi
- server/routes/wallets.js
- viec/VI-QUA-2/**
- server/routes/kh/**
- server/utils/donApp.js
- server/utils/viKhach.js
- server/utils/quaChaoMung.js
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chat POS bàn 46 duyệt kế hoạch (05.12.2026 08:40)
- Q1 CÓ: thêm `server/routes/wallets.js` vào Phạm vi — tách công thức trừ quà ra MỘT hàm chung (cùng kết quả), báo giá gọi hàm đó; không chép công thức.
- Q2 giữ 404 `KHONG_THAY_DON` (không lộ đơn tồn tại) — ca "khách A đọc đơn B" kiểm 404. Q3 như đề xuất (số theo cách trả `vi_qr`). Q4 trả đúng cột, ghi Phát hiện + "Ghi chú v35".
