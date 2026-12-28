# THUE-MAU-1 — trạng thái (chat POS bàn 54, 28.12.2026) — ĐANG LÀM, chưa mở PR

Dựng trên DONVI-1c (`637ebaf8`). Gộp SAU PR #290.
## Xong: phần phép tính (chưa nối vào cửa / màn nào)
- `server/thue/tinh.js` (loại hình, chia nguyên đồng, số gõ eTax), `server/thue/duLieu.js` (`khoanThue`: ngày × tại chỗ / sàn × món).
- `server/chimai/duLieu.js`: tách `khoanGoi` ra khỏi `goi` để sổ thuế dùng CHUNG phép chia gói; cửa Chi Mai không đổi (DOCBAOCAO1 101 · 2 70 · 3 48, 0 hỏng).
- `cong_cu/thu_THUEMAU1.js` 24 đạt · 0 hỏng (12 hạt khác nhau), trên bản chưa có mã 0 đạt. `dot_bien.py` 18/18 BẮT, đối chứng xanh.
## Còn
Bước 134 (bốn bảng) · chốt sổ tháng + mã đối chiếu + điều chỉnh tháng sau · cửa máy chủ · ba màn · tờ A4 / PDF / Excel · gửi PDF vào Drive · sao lưu, Nhật ký Cài đặt.
Tab "Loại hình" chờ chủ quán trả lời S5.
