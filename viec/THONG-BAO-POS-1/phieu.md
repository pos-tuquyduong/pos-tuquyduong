# THONG-BAO-POS-1 — Báo về điện thoại chủ quán / quản lý / nhân viên kể cả khi đã đóng POS: có yêu cầu Cần duyệt mới · có đơn App mới · (sau GIAO-VIEC-1) việc giao / quá hạn

<!-- Phiếu chat POS bàn 49, 08.12.2026 18:15. Chủ quán 17:47 lùi khai trương 10.12 để làm nốt → làm ngay; gộp 09.12 nếu kịp (ngừng gộp 20:00).
     Liên quan: HUY-LIEN-2 B6 + CAN-DUYET-2 (chủ quán VẮNG quán duyệt từ xa → cần tin báo về điện thoại); GIAO-VIEC-1 phiếu dòng 26 "Báo về điện thoại khi đã đóng POS: KHÔNG ở đợt này
     (THONG-BAO-POS-1)"; chủ quán 14:42 cờ "Máy dùng chung ở quầy" theo TỪNG MÁY — máy quầy tích thì IM, cùng tài khoản trên điện thoại vẫn kêu.
     CHAT ĐÃ ĐỌC (main): client/public/sw.js (Service Worker cache "pos-tqd-v2", đăng ký ở client/index.html:46) · khoá VAPID đã có trên Render (VAPID_KHOA_CONG_KHAI / _BI_MAT / _LIEN_HE,
     server/utils/khoaThongBao.js) · server/utils/thongBao.js guiWeb / canGo (gửi Web Push cho KHÁCH, bảng tb_thiet_bi) · server/viec/ (pos_yeu_cau, tom-tat).
     Không phải việc tiền (chỉ báo tin, không ghi tiền) → máy viết `ke_hoach.md` NGẮN rồi LÀM TIẾP không dừng; chat chuyển chủ quán xem song song. -->

## Nghiệm thu
- P1 **Đăng ký máy của NHÂN VIÊN** (tách hẳn máy KHÁCH): bảng mới (bước chỉ THÊM) `user_id`, endpoint Web Push, khoá, `ten_may`, loại tin bật; cửa `/api/pos/thong-bao-nv/*` (authenticate;
  mỗi người chỉ thấy / xoá máy của mình). Dùng lại hàm gửi Web Push + gỡ máy hỏng của `thongBao.js` (tách hàm chung, không chép).
- P2 **Màn "Báo về điện thoại này"** (menu tài khoản / Cài đặt cá nhân): nút Bật (xin quyền trình duyệt) / Tắt; tích loại tin: Cần duyệt mới (chỉ hiện cho người DUYỆT được), Đơn App mới,
  (để sẵn chỗ) Việc được giao. Máy đang tích "Máy dùng chung ở quầy" (khi GIAO-VIEC-1 có cờ này; chưa có thì kế hoạch nói cách nhận biết / bỏ qua) → không mời bật.
  iPhone: Web Push chỉ chạy khi POS đã "Thêm vào Màn hình chính" (iOS 16.4+) → màn hiện hướng dẫn 3 bước khi chưa thêm.
- P3 **Tin:** (a) yêu cầu Cần duyệt mới → gửi tới người duyệt được theo `ai_duyet` của loại (chủ quán; + quản lý khi "Quản lý hoặc chủ quán"), không gửi cho chính người xin;
  (b) đơn App mới (nhận tại quán / giao) → người bật loại này; chạm tin mở đúng màn (Việc › Cần duyệt / Đơn). Một sự kiện một tin mỗi máy (không trùng khi hai nhịp đua).
  Tin không chứa SĐT / tên đầy đủ khách / số tiền chi tiết (màn khoá ai cũng thấy) — chỉ "Có 1 yêu cầu cần duyệt: Chỉnh ví" / "Đơn App mới #A123".
- P4 Service Worker POS: thêm `push` + `notificationclick` vào `client/public/sw.js` (giữ phần cache; tăng tên cache nếu cần để máy cũ nhận sw mới).
- P5 Bài thử ĐỎ trên gốc (phần TĨNH đỏ trên gốc — cổng GitHub không Chromium): đăng ký / xoá máy chỉ của mình (B không xoá máy A → 403/404); tin Cần duyệt chỉ tới người duyệt được, không tới
  người xin; nhân viên không nhận tin Cần duyệt; endpoint lạ → 400 (cùng danh sách dịch vụ đẩy của thietBi.js — một hàm); máy hỏng 410 → gỡ; nội dung tin không có SĐT. Đột biến từng vế.
  `npm test`, build, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- P6 Thử tay (chủ quán): điện thoại Android / iPhone (đã thêm POS ra màn hình chính) → "Báo về điện thoại này" → Bật → đóng POS → nhân viên tạo một yêu cầu Cần duyệt → điện thoại chủ quán
  nhận tin → chạm → mở Cần duyệt.

<!-- Chat bàn 49 09.12 06:50: Câu hỏi 1 của máy — ĐỒNG Ý thêm server/routes/backup.js (đúng 2 dòng BACKUP_TABLES + 2 dòng danh sách không khôi phục, như máy đề xuất). -->
## KHÔNG làm
- Không đổi tin gửi KHÁCH, không đổi bảng máy khách. Không SMS / Zalo. Không báo việc giao (chờ GIAO-VIEC-1 gộp — chỉ để sẵn loại tin).

## Phạm vi
- viec/THONG-BAO-POS-1/**
- server/thong_bao_nv/**
- server/utils/thongBao.js
- server/utils/khoaThongBao.js
- server/routes/backup.js
- server/routes/kh/thietBi.js
- server/viec/**
- server/utils/donApp.js
- server/routes/kh/**
- server/index.js
- server/database.js
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- client/public/sw.js
- client/src/pages/**
- client/src/components/**
- client/src/App.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng code + ~450 dòng thử.

## Đổi cấu trúc DB
có (chỉ THÊM; số bước kế tiếp lúc gộp).

## Thư viện mới
không (Web Push dùng đúng thư viện / hàm đang có cho khách).

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG đổi hợp đồng /api/kh (routes/kh chỉ khi cần tách hàm chung, không đổi cửa).
