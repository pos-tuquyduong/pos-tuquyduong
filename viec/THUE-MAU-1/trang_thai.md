# THUE-MAU-1 — trạng thái (chat POS bàn 54, 28.12.2026) — MÃ XONG, chưa mở PR

Dựng trên DONVI-1c (`755de2f4`). Gộp SAU PR #290.
## Xong: phần phép tính (chưa nối vào cửa / màn nào)
- `server/thue/tinh.js` (loại hình, chia nguyên đồng, số gõ eTax), `server/thue/duLieu.js` (`khoanThue`: ngày × tại chỗ / sàn × món).
- `server/chimai/duLieu.js`: tách `khoanGoi` ra khỏi `goi` để sổ thuế dùng CHUNG phép chia gói; cửa Chi Mai không đổi (DOCBAOCAO1 101 · 2 70 · 3 48, 0 hỏng).
- `cong_cu/thu_THUEMAU1.js` 24 đạt · 0 hỏng (12 hạt khác nhau), trên bản chưa có mã 0 đạt. `dot_bien.py` 18/18 BẮT, đối chứng xanh.
## Xong: sổ + cửa máy chủ (chưa có màn nào gọi)
- Bước 134: `pos_thue_luat` · `pos_thue_nghe` · `pos_thue_so` · `pos_thue_nop` (chỉ thêm).
- `server/thue/soThue.js`: chốt sổ tháng từ 0 giờ 05 ngày 1 (máy ngủ thì chốt bù), điều chỉnh sau chốt, mã đối chiếu, số gõ eTax theo loại hình, luật theo năm, đánh dấu nộp. `hen.js`: nhịp 10 phút.
- `server/thue/duong.js` → `/api/pos/thue`: xem = quyền báo cáo; ghi = chủ quán + PIN, vào Nhật ký Cài đặt.
- Sao lưu: bốn bảng có trong tệp, khôi phục máy trống y nguyên; tệp cũ không đè máy đang bán.
- `server/thue/to.js`: các dòng của tờ (màn, PDF, Excel dùng chung), PDF một trang A4 (pdfkit nạp lúc cần, phông chữ nằm trong kho), Excel.
- `/api/pos/thue/tu-dong`: script Google Drive lấy PDF sổ đã chốt bằng khoá sao lưu đang có. Thư nhờ chat App KH: `YEU_CAU_POS_GUI_APPKH_28122026_SOTHUE_DRIVE.md`.
## Xong: ba màn (`client/src/pages/Thue/`)
Gõ vào eTax · Sổ doanh thu (tìm ngày, xem từng ngày, xem tờ, In A4, PDF, Excel) · Loại hình. Ảnh màn thật 390 + 1024 ở `anh/` (`node viec/THUE-MAU-1/chup.js`): không tràn ngang, giấy in một trang.
Khác bản bấm thử: thêm chọn năm, nhắc khi năm trước chưa đánh dấu nộp, nhắc từ 80 % mốc, "Bỏ" luật tự đặt.
## Bài thử
- `thu_THUEMAU1.js` 27 · `thu_SOTHUE1.js` 57 · `thu_SOTHUE1UI.js` 35, 0 hỏng. `dot_bien.py`: mọi đột biến BẮT, ba bài đối chứng xanh.
- `thu_DONVI1c.js` 95, `thu_DONVI1cUI.js` 54: bỏ các ca của tab Thuế cũ, thêm ca "cửa cũ 404" / "đọc cửa mới" (đỏ trên DONVI-1c).
## Ảnh hưởng
ĐỔI: thêm cửa `/api/pos/thue`, một nhịp nền, bốn bảng + bốn trang sao lưu. BỎ: `/reports/thue`, `/reports/thue/xuat`, `BaoCaoThue.jsx`, `server/ho/thue.js` (chỉ tab Thuế gọi). Thư viện mới `pdfkit` 0.21 cần Node ≥ 20.19 (cổng chạy 22). GIỮ NGUYÊN: cửa Chi Mai, các báo cáo khác, đường tạo / huỷ / thu đơn.
Bài cũ sửa số: `thu_NDAPI1.js` A2 đếm dòng thêm ở `server/index.js` 50 → 52 (vẫn so bằng).
## CHƯA KIỂM / Phát hiện
- Đơn năm cũ bị huỷ sau khi sổ tháng 12 đã chốt → điều chỉnh rơi vào tháng 1 năm sau (tức vào số năm sau). Cần kế toán xác nhận cách khai.
- Hộ vượt mốc phải kê khai theo quý: phần "đánh dấu nộp" hiện theo NĂM.
- Chưa thử: tốc độ chốt trên Turso thật, bản Node trên Render, in từ iPhone / máy in A4 thật, chữ từng mục trên eTax Mobile thật.
## Còn
Ghép main sau khi DONVI-1c, XOA-HOAN-1 gộp · soát độc lập · mở PR.
