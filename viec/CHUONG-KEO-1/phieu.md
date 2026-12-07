# CHUONG-KEO-1 — Nút chuông 🔔 nổi trên điện thoại kéo đi được tới chỗ chủ quán thích (nhớ vị trí trên máy đó)

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 19:40 (main c5d6f058). Máy: Claude Code · OPUS. Việc giao diện → chạy thẳng, không chờ duyệt.
     Chủ quán 07.12 19:31 (ảnh iPhone màn Bán hàng, khoanh nút chuông đè lên ô nhóm "Bữa ăn bổ…"): "Có thể di chuyển được biểu tượng này không? Kiểu di trên
     màn hình tới chỗ mình thích?"
     Code chat đã đọc (main c5d6f058): client/src/components/ThongBao.jsx:126 NutChuong ({ lop }) — nút .chuong-nut mở sổ thông báo hôm nay;
     client/src/components/Layout.jsx:205 <NutChuong lop="chuong-noi" /> (điện thoại); client/src/index.css:927 .chuong-noi ẩn trên máy tính, :946 điện thoại
     position fixed, top var(--chuong-top) + safe-area, right 8px, z-index 9990. Máy tính: chuông nằm ở đầu thanh trái (.chuong-trai) — KHÔNG đổi. -->

**Không chờ duyệt** — làm hết.

## Nghiệm thu
- A1 Chỉ nút chuông NỔI (.chuong-noi, điện thoại / màn hẹp): **chạm giữ rồi kéo** (pointer events, cả cảm ứng lẫn chuột) để dời đi; thả ra thì **tự hít vào mép trái hoặc phải gần
  nhất**, giữ độ cao đã thả, không ra ngoài màn (chừa vùng tai thỏ / safe-area trên, thanh dưới + nút giỏ hàng dưới). Chạm nhẹ (dời < ngưỡng px có tên, vd 8) vẫn là BẤM mở sổ
  như cũ — kéo xong KHÔNG mở sổ. Trong lúc kéo không cuộn trang (touch-action: none trên nút).
- A2 **Nhớ vị trí trên máy đó** (localStorage, bọc try/catch — lỗi thì về chỗ mặc định); xoay màn / đổi cỡ cửa sổ → kẹp lại vào trong màn. Mặc định khi chưa kéo: như hôm nay.
  Không gửi gì lên máy chủ. Không thêm nút / cài đặt mới (chủ quán: càng ít nút càng tốt).
- A3 Sổ thông báo mở ra vẫn đọc được trọn trên điện thoại 390 px dù nút ở mép trái hay phải (đặt sổ theo phía nút, không tràn màn).
- A4 Máy tính (chuông ở thanh trái) và mọi màn khác KHÔNG đổi.
- A5 Bài thử ĐỎ trên gốc (`cong_cu/thu_CHUONGKEO1.js`): hàm thuần tính vị trí (hít mép trái / phải, kẹp trên / dưới, ngưỡng chạm-hay-kéo: ca ngay trên + ngay dưới), đọc / ghi
  vị trí (localStorage lỗi → mặc định), kéo xong không mở sổ, chạm nhẹ mở sổ; khoá nhánh vẽ (đột biến). Nếu có Chromium thì thêm ca kéo thật 390 px; KHÔNG có Chromium thì in
  CHƯA KIỂM và KHÔNG đổi tổng số ca (cổng GitHub không có Chromium — SỐ CA phải bằng nhau ở hai nơi: phần Chromium tính riêng, không vào dòng "N đạt · M hỏng").
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build dist.
- A6 1–2 thao tác chủ quán thử tay trên iPhone.

## KHÔNG làm
- Không đổi chỗ các thông báo khác (dải trên, góc phải, giữa dưới — TB-XEP-1). Không đổi bản mẫu màn Bán hàng.

## Phạm vi
- viec/CHUONG-KEO-1/**
- client/src/components/ThongBao.jsx
- client/src/components/Layout.jsx
- client/src/components/chuongKeo.js
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~80 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa ban_mau_pos/, LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md.
