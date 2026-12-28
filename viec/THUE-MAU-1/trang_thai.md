# THUE-MAU-1 — trạng thái (chat POS bàn 54, 28.12.2026) — ĐANG LÀM, chưa mở PR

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
- `cong_cu/thu_SOTHUE1.js` 45 đạt · 0 hỏng (bản chưa có mã: 0 đạt · 5 hỏng).
- `dot_bien.py` 51/51 BẮT, hai bài đối chứng xanh.
## Ảnh hưởng
ĐỔI: thêm cửa `/api/pos/thue`, một nhịp nền, bốn bảng + bốn trang sao lưu. GIỮ NGUYÊN: cửa Chi Mai, báo cáo, tab Thuế cũ (`/reports/thue`, thay khi có màn mới), đường tạo / huỷ / thu đơn.
Bài cũ sửa số: `thu_NDAPI1.js` A2 đếm dòng thêm ở `server/index.js` 50 → 52 (vẫn so bằng).
## CHƯA KIỂM / Phát hiện
- Đơn năm cũ bị huỷ sau khi sổ tháng 12 đã chốt → điều chỉnh rơi vào tháng 1 năm sau (tức vào số năm sau). Cần kế toán xác nhận cách khai.
- Hộ vượt mốc phải kê khai theo quý: phần "đánh dấu nộp" hiện theo NĂM.
- Thời gian chốt trên Turso thật chưa đo.
## Còn
Ba màn · tờ A4 / PDF / Excel · gửi PDF vào Drive.
