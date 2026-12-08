# ANH-THE-1 — Ảnh cho Nạp tiền · Gift card · Thẻ thành viên · Nhóm món (như ảnh món)

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 22:35 (main sau BAN-THU-1). Máy: Claude Code · SONNET. Việc thường (giao diện + ảnh, không đổi tiền) → chạy thẳng.
     Chủ quán 06.12 22:20: "Phần nạp thẻ và thành viên trong POS cũng cần có chỗ cho ảnh lên."
     CHAT ĐÃ ĐỌC (main):
     - Màn Bán hàng client/src/pages/BanHang/BanHangMoi.jsx: tab "Nạp tiền" (NHOM_NAP, dsGoiNap — pos_goi_nap), "Gift card" (NHOM_GIFT, dsGift —
       pos_gift_card_menh_gia), "Thẻ thành viên" (NHOM_THE, dsGoiThe(dsHang) + hangChiCap — pos_membership_tiers). Thẻ vẽ ở khoảng dòng 438–478:
       chỉ chữ, KHÔNG có ảnh; món thường dùng <AnhMon> (BanHang/AnhMon.jsx) có ảnh / hình ly.
     - Ảnh món: bảng pos_anh_mon, PUT/DELETE /products/:id/anh (manage_settings, nhanAnh), GET công khai /products/anh/:id/:phienBan, luật chung
       server/utils/anhMon.js (GIOI_HAN_ANH 200 KB, loaiAnh theo byte thật, phien_ban = sha256 cắt, CACHE_ANH, duongAnh). Khuôn mới nhất: ảnh nhu cầu
       (NHU-CAU-1) — pos_anh_nhu_cau + utils/nhuCau.js ghiAnh/xoaAnh + routes/products.js:505–507.
     - Màn quản lý: CaiDat/GoiNap.jsx (98 dòng), CaiDat/GiftCard.jsx (109), CaiDat/HangThe.jsx (212); máy chủ routes/goi-nap.js, routes/gift-card.js
       (menh-gia), routes/tiers.js. Ghi ở ba màn này: CHỈ chủ quán (+ PIN ở GiftCard).
     - LƯU Ý: ô ảnh > ~48 KB (base64 > 64 KiB) treo khi đọc qua thư viện kho cũ — KHO-CHAM-1 (PR #173) sửa. Việc này chỉ GỘP sau KHO-CHAM-1. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Một bảng ảnh chung** cho ba loại (không ba bảng): bước nâng cấp `server/nang_cap/071_anh_the.js` (chỉ THÊM) tạo `pos_anh_the (loai TEXT CHECK IN ('nap','gift','hang'),
  ma INTEGER, kieu, du_lieu, co, phien_ban, sua_luc, PRIMARY KEY (loai, ma))`. Tên loại / trần ảnh / cách tính phiên bản: DÙNG LẠI utils/anhMon.js (GIOI_HAN_ANH, loaiAnh,
  DO_DAI_PHIEN_BAN, CACHE_ANH) — không chép số. Tên bảng thêm vào BACKUP_TABLES (routes/backup.js) như các bảng ảnh khác.
  (Số 071: 070 đã hẹn cho CHONG-TRUNG-1. Lệch thì lấy số trống kế tiếp, ghi trang_thai.md.)
- A2 Máy chủ (một file luật `server/utils/anhThe.js` + cửa ở route sẵn có của từng loại, hoặc một route nhỏ — chọn cách ít code, ghi lý do):
  PUT `…/:id/anh` (thân ảnh thô qua bộ đọc thân có trần như nhanAnh) · DELETE `…/:id/anh` — CHỈ chủ quán (cùng cổng ghi của màn đó), mã không tồn tại → 404;
  GET công khai `…/anh/:loai/:id/:phienBan` (không lộ gì ngoài byte ảnh; phiên bản lệch → 404; kho lỗi → loiMayChu 503). Danh sách gói nạp / mệnh giá / hạng (GET đang có)
  trả thêm `anh` (đường dẫn hoặc null) — một câu đọc riêng chỉ cột loai, ma, phien_ban (KHÔNG đọc du_lieu trong câu danh sách).
- A3 Màn quản lý GoiNap / GiftCard / HangThe: mỗi dòng có ô ảnh tròn nhỏ (khuôn ô ảnh nhu cầu `.nc-anh-tron` của NHU-CAU-1 hoặc ô ảnh món ở Kho — DÙNG LẠI, thu ảnh về 1000×1000
  như ảnh món nếu đã có hàm), bấm để tải / thay, có nút xoá; người không phải chủ quán chỉ xem.
- A4 Màn Bán hàng: thẻ Nạp tiền / Gift card / Thẻ thành viên hiện ảnh như thẻ món (dùng lại AnhMon hoặc phần vẽ ảnh của nó); chưa có ảnh → hình mặc định gọn (biểu tượng ví /
  quà / thẻ), không để ô xám trống. Không đổi luật bấm / giá / đơn riêng của ba nhóm.
- A5 Bài thử ĐỎ trên gốc `cong_cu/thu_ANHTHE1.js`: ghi / thay / xoá ảnh từng loại; quản lý / nhân viên ghi → 403; ảnh giả (đuôi .jpg, byte không phải ảnh) → 400; quá trần → 413;
  GET đúng phiên bản 200 + Content-Type thật + nosniff, sai phiên bản 404; danh sách có `anh`; câu danh sách không đọc du_lieu (dò câu SQL hoặc đếm byte). Đột biến cho
  từng vế kiểm (cổng chủ quán, kiểu ảnh, trần, phiên bản). `npm test`, build dist, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- A6 Thử tay (chủ quán, điện thoại): Cài đặt › Gift card → bấm ô ảnh một mệnh giá → chọn ảnh → Bán hàng › Gift card thấy ảnh. Làm tương tự với Nạp tiền và Thẻ thành viên.

- A7 (chủ quán bổ sung 07.12 06:50, ảnh App menu: "Tôi muốn thay cả hình đại diện nhóm nữa") — thêm loại `'nhom'` vào CÙNG bảng `pos_anh_the`
  (CHECK loai IN ('nap','gift','hang','nhom'), `ma` = `pos_nhom_mon.id`). Ô ảnh ở chỗ sửa nhóm của Kho › Món & công thức (nút ✎ của từng nhóm — đọc code tìm đúng
  hộp sửa nhóm), chỉ chủ quán. `GET /products/nhom` (danh sách nhóm, products.js ~dòng 297) trả thêm `anh`. Màn Bán hàng: tab nhóm có ảnh thì dùng ảnh thay hình ly
  (`HinhLy`), không có → giữ hình ly như hôm nay. Ca thử A5 phủ cả loại 'nhom' (+ xoá nhóm có ảnh → ảnh đi theo / không mồ côi: chọn một, ghi lý do).
  LƯU Ý chồng chéo: QUYEN-RA-1 đang sửa client/src/pages/Kho/SanPham.jsx — chỉ thêm ô ảnh trong hộp sửa nhóm, không đổi phần khác của file.

- Trả lời Câu hỏi 2 (chat bàn 47, 07.12 14:45): ĐỒNG Ý phương án 2 — ô ảnh nhóm ở DanhSachMon.jsx (thêm vào Phạm vi), màn đọc `anh` từ GET /products/nhom
  (đã có `anh` ở A7). Main đã có QUYEN-RA-1 (DanhSachMon / SanPham đổi quyền sua_mon_gia — giữ nguyên, chỉ thêm ô ảnh).

## KHÔNG làm
- Không đưa ảnh ra App KH (`/api/kh`) trong việc này — muốn thì việc sau (đổi hợp đồng). Ghi Phát hiện.
- Không đổi giá / luật bán / đơn của ba nhóm. Không đổi bản mẫu ban_mau_pos (chỉ thêm ảnh vào thẻ có sẵn — nếu bộ thử bản mẫu đòi sửa, ghi Câu hỏi).

## Phạm vi
- viec/ANH-THE-1/**
- server/nang_cap/071_anh_the.js
- server/nang_cap/chay.js
- server/utils/anhThe.js
- server/utils/anhMon.js
- server/routes/goi-nap.js
- server/routes/gift-card.js
- server/routes/tiers.js
- server/routes/backup.js
- server/utils/giftCard.js
- server/routes/products.js
- client/src/pages/Kho/SanPham.jsx
- client/src/pages/Kho/DanhSachMon.jsx
- client/src/pages/Kho/chung.js
- client/src/pages/CaiDat/GoiNap.jsx
- client/src/pages/CaiDat/GiftCard.jsx
- client/src/pages/CaiDat/HangThe.jsx
- client/src/pages/BanHang/BanHangMoi.jsx
- client/src/pages/BanHang/AnhMon.jsx
- client/src/pages/BanHang/banHang.css
- client/src/utils/api.js
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~180 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
có — bước 071 thêm bảng pos_anh_the (chỉ thêm).

## Thư viện mới
không

## Soát bảo mật
có (cửa công khai mới + tải tệp)

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
