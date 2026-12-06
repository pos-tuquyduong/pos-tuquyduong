# DT-LUI-1 — Điện thoại: màn nào cũng có nút ← quay lại + iPhone không tự phóng to khi chạm ô nhập

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 17:40 (main ed47b49). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán 06.12 17:32 (ảnh iPhone màn Kho › Pha chế): "1 số chỗ vẫn thiếu nút back" + "bên POS đã sửa việc tự phóng chưa?".
     CHAT ĐÃ ĐỌC (main ed47b49):
     - components/NutLui.jsx (GIAO-DIEN-5 A1): nút ← chung, quyetDinhLui (lùi 1 bước nếu màn trước là đích, không thì đi thẳng). Đang dùng ở 6 màn:
       DiscountCodes, DonThu, GiaoHang, InvoiceSettings, Refunds, Settings. Kho có ThanhLui riêng (Kho/ThanhLui.jsx) cho màn con trong Kho.
     - pages/QuanLy/menu.js: thanh dưới điện thoại = Hôm nay · Đơn · Bán hàng · Khách · Thêm; ngăn "Thêm" = Đơn App · Kho · Giao hàng · Màn khách · Quản lý.
       → Kho (ảnh chủ quán: tiêu đề "Quản lý kho" KHÔNG có ←), Quản lý, Đơn App, Trạm in, Hôm nay/Báo cáo khi mở từ Quản lý… cần rà.
     - TỰ PHÓNG iPhone: client/index.html:5 viewport maximum-scale=5.0; client/src/index.css:721 điện thoại `.input, .select { font-size: 0.85rem }` (13,6 px)
       và :234 `.input { font-size: 0.875rem }` → iOS Safari phóng to khi chạm ô < 16 px và không thu lại. CHƯA sửa ở POS (App KH đã sửa bằng KH-NHAP-PHONG-2). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Rà toàn bộ màn ở cỡ điện thoại (390×844)**: lập bảng trong `trang_thai.md` — mỗi đường (route) + mỗi thẻ / màn con mở được từ ngăn "Thêm", từ Quản lý, từ Kho, từ Cài đặt,
  từ Bán hàng (Giao hàng, Trạm in…): có cách quay lại không (← / thanh dưới / nút đóng). Màn NẰM trên thanh dưới (Hôm nay, Đơn, Bán hàng, Khách) không cần ←.
- A2 Mọi màn KHÔNG nằm trên thanh dưới có **NutLui** (dùng lại components/NutLui.jsx, không viết nút mới) đứng trái tiêu đề: Kho → "← Thêm" (mở lại ngăn Thêm nếu làm được
  bằng một cờ có sẵn; không thì về màn trước theo quyetDinhLui) · Quản lý · Đơn App · Trạm in · Báo cáo mở từ Quản lý · màn con của Kho chưa có ThanhLui… — theo bảng A1.
  Máy tính / máy tính bảng: giữ nguyên như hôm nay nếu màn đã có lối trên thanh trái (NutLui đã ẩn chữ ở điện thoại theo CSS sẵn có — đọc lại, không đổi luật cũ).
- A3 **Chống tự phóng iPhone:** mọi ô nhập / ô chọn / ô chữ dài ở điện thoại cỡ chữ **≥ 16 px** (index.css — một luật chung cho `input, select, textarea, .input, .select, .form-input`
  trong khối điện thoại; ô số nhỏ trong bảng cũng tính). KHÔNG khoá phóng tay (giữ maximum-scale người dùng, trợ năng). Rà style nội dòng `fontSize` < 16 trên ô nhập (grep) — K4.
- A4 Bài thử ĐỎ trên gốc (`cong_cu/thu_DTLUI1.js`): mỗi màn trong bảng A1 cần ← thì có NutLui (dựng thật hoặc đọc cấu trúc — ghi rõ cách); luật CSS ô nhập điện thoại ≥ 16 px
  (đọc index.css đã build, so BẰNG 16px hoặc lớn hơn) + ca: không còn `font-size` < 16px áp cho ô nhập trong khối điện thoại. Đột biến: bỏ NutLui ở Kho → BẮT; trả 0.85rem → BẮT.
  `npm test`, build dist, `--day-du`, `bash ban_mau_pos/chay_thu.sh` (nếu đụng màn bản mẫu), `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán, iPhone): Thêm → Kho → bấm ← về được; chạm ô tìm khách ở Bán hàng → màn KHÔNG phóng to.

## KHÔNG làm
- Không đổi thanh dưới / ngăn Thêm / menu (`QuanLy/menu.js`, `App.jsx`, `Layout.jsx` — DON-GOP-1, QUYEN-RA-1, TB-XEP-1 đang sửa). Không đổi màn Bán hàng ngoài cỡ chữ ô nhập.

## Phạm vi
- viec/DT-LUI-1/**
- client/src/index.css
- client/src/components/NutLui.jsx
- client/src/pages/Kho/index.jsx
- client/src/pages/Kho/ThanhLui.jsx
- client/src/pages/QuanLy/QuanLy.jsx
- client/src/pages/DonApp.jsx
- client/src/pages/TramIn/index.jsx
- client/src/pages/Reports.jsx
- client/src/pages/CaiDat/**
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
- KHÔNG gộp, KHÔNG đụng main. Màn cần ← mà nằm ngoài Phạm vi → ghi Phát hiện (chat thêm Phạm vi), không tự sửa.
