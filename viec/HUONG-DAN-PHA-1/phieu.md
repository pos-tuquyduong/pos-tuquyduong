# HUONG-DAN-PHA-1 — Cách pha cho từng món: ghi ở Kho › Món & công thức, nhân viên xem nhanh lúc pha

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · SONNET. Việc THƯỜNG → chạy thẳng tới hết.
     Chủ quán chốt 03.12 14:40 ("Trong phần kho chỗ công thức nên có thêm phần hướng dẫn cách pha") + 16:09 "làm cả 2" (đề xuất chat 15:00: ô "Cách pha" ở mỗi món;
     xem nhanh bằng nút "Cách pha" nơi nhân viên đang pha; mọi nhân viên xem, ai có quyền sửa món thì sửa).
     CHAT ĐÃ ĐỌC: server/nang_cap/001_kho.js:48 kho_san_pham (pos_product_id, kieu, nhom_id, sua_luc) + :55 kho_cong_thuc (dòng nguyên liệu, lượng) — CHƯA có cột
     cách pha; client/src/pages/Kho/SanPham.jsx + KhoiCongThuc.jsx (màn Món & công thức); client/src/pages/BanHang/KhungChonMon.jsx (khung món ở quầy);
     client/src/pages/DonApp.jsx (thẻ đơn App); client/src/pages/Kho/PhaChe.jsx. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu. Chạy SAU khi máy NGHI-LE-1 hoặc DANH-GIA-1 xong (cùng làn Sonnet).

## Nghiệm thu
- A1 Mỗi món có ô **"Cách pha"**: nhiều dòng, mỗi dòng một bước (chữ thường, tối đa 20 bước × 200 ký tự — hằng số có tên), ở màn Kho › Món & công thức ngay dưới công
  thức. Sửa: ai có quyền sửa món (quyền đang có, không thêm quyền mới); lưu có báo xanh / đỏ; ghi nhật ký sửa như các ô món khác.
- A2 Xem nhanh: nút **"Cách pha"** (biểu tượng nhỏ) ở (1) khung món tại quầy (KhungChonMon), (2) thẻ đơn App đang chờ pha (DonApp), (3) Kho › Pha chế — bấm mở hộp
  nhỏ hiện các bước đánh số + lượng nguyên liệu của công thức (đọc từ công thức, không chép). Món chưa có cách pha → không hiện nút.
- A3 Mọi nhân viên đã đăng nhập xem được. Không hiện cho khách (không đưa vào /api/kh, không in lên bill).
- A4 Sao lưu / khôi phục có cột mới; dữ liệu cũ (chưa có cách pha) chạy như hôm nay.
- A5 Bài thử `cong_cu/thu_HUONGDANPHA1.js` ĐỎ trên gốc: lưu / đọc / xoá bước; quá 20 bước hoặc dòng quá dài → 400 `code`; không quyền sửa → 403; nhân viên xem được;
  /api/kh không có trường này; nút ẩn khi trống (ca khoá nhánh vẽ). Đột biến. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A6 Thử tay (chủ quán): (1) Kho › Món & công thức → chọn một món → gõ 3 bước cách pha → Lưu. (2) Màn Bán hàng → bấm món đó → nút "Cách pha" → thấy 3 bước.

## Phạm vi
- viec/HUONG-DAN-PHA-1/**
- server/kho/**
- server/nang_cap/064_cach_pha.js
- server/database.js
- server/routes/backup.js
- client/src/pages/Kho/**
- client/src/pages/BanHang/**
- client/src/pages/DonApp.jsx
- client/src/components/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
có — bước **064** (cột cách pha ở kho_san_pham). Chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đổi công thức / lượng / trừ kho. KHÔNG đưa cách pha ra App khách, bill, tem.
- KHÔNG gộp, KHÔNG đụng main. Số bước 064.
