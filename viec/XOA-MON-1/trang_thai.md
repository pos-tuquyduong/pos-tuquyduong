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
~~Chờ chat POS duyệt `ke_hoach.md` (các câu Q1–Q4 ở mục "Câu hỏi cho chat" trong kế hoạch).~~ ĐÃ GIẢI — xem `## Duyệt kế hoạch`.

## Phát hiện
- `server/routes/products.js:97` chú thích "Không có đường xoá cứng" vẫn đúng sau việc này (xoá mềm) — giữ.
- `server/kho/kiemKe.js:37` (danh sách kiểm kê) và `server/kho/duLieu.js:482` (Tồn kho) hôm nay hiện cả món làm sẵn ĐANG ẨN (không lọc `is_active`) — có chủ ý hay không, chưa rõ; xem Q1.

## Duyệt kế hoạch (06.12.2026 11:45 — chủ quán duyệt mẫu tab ⑨ qua chat POS bàn 47)
Chủ quán đồng ý mẫu tab ⑨ (xoá món / xoá nhóm). Chat duyệt kế hoạch `ke_hoach.md` NGUYÊN như viết, phương án A ở mọi phần, ngân sách ~100 dòng code + ~250 thử.
- **Q1 = đề xuất:** kiểm kê hằng ngày ẨN món đã xoá (một vị từ ở `dsDuocKiem` cho cả danh sách lẫn dòng gửi lên) + ca + đột biến `BV-LOC-KIEM-KE`; Tồn kho GIỮ (lô còn là hàng thật).
- **Q2 = đề xuất:** không chặn xoá, không xoá dữ liệu trỏ tới; THÊM dòng "Đang là thành phần của: A, B" trong hộp hỏi (`trang-thai` trả `thanh_phan_cua`) — có ca.
  Gói / giảm giá / quảng cáo không cảnh báo. Topping đã gỡ KHÔNG tự gắn lại khi khôi phục — hộp hỏi Khôi phục không cần nói thêm.
- **Q3 = A:** giữ `category` = mã nhóm cũ (0 dòng).
- **Q4 = đồng ý, chặn ở CẢ HAI:** `ghiMon` VÀ `ghiLuuMon` (nhánh không đổi thông tin bán ở `mon.js:289` hiện chỉ kiểm "có món") → 409 `MON_DA_XOA`. Lý do: bảng ca A2
  đã có "`PUT /kho/mon/:id` lên món đã xoá → 409" và đột biến `BV-CHAN-LUU-DA-XOA` — mục A2 kế hoạch ghi "KHÔNG chặn" mâu thuẫn với hai chỗ đó; theo bảng ca + đột biến.
  Một vị từ dùng chung (vd `daXoa(tx, id)`), không viết hai câu kiểm khác nhau (K4).
- Bài cũ `thu_GONMENU1` B5d: bài sửa thường (hành vi đã duyệt đổi), đúng LUAT 6.8–6.9.
- Song song: LOGO-TAI-1 và KHO-TOPPING-HIEN-1 đang chạy cùng lúc. KHO-TOPPING-HIEN-1 đụng `Kho/ToppingMon.jsx` / màn Kho — KHÔNG sửa `ToppingMon.jsx` trong việc này
  (kế hoạch không cần); xung đột `client/dist` chat ghép lúc gộp.
→ Máy làm tiếp từ bước 4 (`/lam-viec XOA-MON-1 tiep`, Opus).

