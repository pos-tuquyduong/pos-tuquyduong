# XOA-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/XOA-MON-1`. `git status --short` sạch. HEAD = FETCH_HEAD = `17922fd` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - 17922fd PHIEU: XOA-MON-1 — xoá món (khôi phục được) · xoá nhóm kèm món
  - 03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
  - 4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c

## Tiến độ
- Bước 2 (đọc) xong · bước 3 (kế hoạch `ke_hoach.md`) xong, agent phụ chỉ đọc soát 4 câu: CẦN SỬA 3 điểm (sót tên thành phần đã xoá ở `KhoiCongThuc.jsx`, thiếu vài ca, gọn Q4 / bỏ route số đơn) — đã sửa vào kế hoạch, tóm tắt ở cuối `ke_hoach.md`.
- Kho nông (bản chụp) làm 3 bài `thu_BH2` / `thu_SAOLUUDEM1` / `thu_NDAPI1` đỏ — đã `git fetch --unshallow` (chỉ tải lịch sử).
- Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở đây, chưa viết bài thử / chưa sửa code.

## Câu hỏi
Chờ chat POS duyệt `ke_hoach.md` (các câu Q1–Q4 ở mục "Câu hỏi cho chat" trong kế hoạch).

## Phát hiện
- `server/routes/products.js:97` chú thích "Không có đường xoá cứng" vẫn đúng sau việc này (xoá mềm) — giữ.
- `server/kho/kiemKe.js:37` (danh sách kiểm kê) và `server/kho/duLieu.js:482` (Tồn kho) hôm nay hiện cả món làm sẵn ĐANG ẨN (không lọc `is_active`) — có chủ ý hay không, chưa rõ; xem Q1.
