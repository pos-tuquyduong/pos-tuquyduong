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


## Đối chiếu bản chụp — phiên 2 (`tiep`, 06.12.2026)
- Nhánh `viec/XOA-MON-1`, cây sạch. HEAD = FETCH_HEAD = `0e1561a0` (bằng nhau, không kéo).
- `git log --oneline -3`: 0e1561a0 (duyệt kế hoạch, chat bàn 47) · ad19a916 · 17922fd0 PHIEU: XOA-MON-1.
- Kho nông: `git fetch -q --unshallow origin viec/XOA-MON-1` (chỉ tải lịch sử).

## Làm (bước 4–7)
- Bài thử `cong_cu/thu_XOAMON1.js` (mới, 70 ca) — trên gốc 0e1561a0: 17 đạt · 45 hỏng (`bang_chung_do.txt`); sau vá 70/70.
- `cong_cu/thu_GONMENU1.js` B5d–f: bài sửa thường (luật 6.8 — "Xoá nhóm" đổi đã duyệt) — gốc đỏ 3 ca, sau vá 79/79.
- Q4 áp ở CẢ HAI chỗ: `ghiMon` và nhánh `ghiLuuMon` không đổi thông tin bán, cùng vị từ `daXoa` (`server/kho/mon.js`).
- Không sửa `Kho/ToppingMon.jsx` (đúng duyệt): ô chọn topping lấy `dl.san_pham` đã lọc ở `docSanPham` nên món đã xoá tự biến mất.

## Chỗ vá → đột biến (`python3 viec/XOA-MON-1/dot_bien.py` — 38 đột biến · BẮT 38 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH 70)
| Chỗ vá | Đột biến |
|---|---|
| `066_xoa_mon.js` thêm cột | BV-066-COT |
| `mon.js` xoaMon: tắt bán + điều kiện chưa xoá + 404 + gỡ topping + nhật ký | VS-XOA-QUEN-AN · VS-XOA-KHONG-DIEU-KIEN · BV-XOA-KHONG-THAY · BV-GO-TOPPING · BV-NHAT-KY-XOA |
| `mon.js` chặn sửa món đã xoá (ghiMon / ghiLuuMon, vị từ chung) | BV-CHAN-SUA-DA-XOA · BV-CHAN-LUU-DA-XOA · VS-VI-TU-DA-XOA |
| `mon.js` khoiPhucMon: giữ tắt bán, trùng tên, nhật ký | VS-KHOI-PHUC-BAT-BAN · BV-TEN-TRUNG-KP · BV-NHAT-KY-KP |
| `mon.js` trangThaiBan: so_don, thanh_phan_cua | VS-SO-DON-DEM-DONG · BV-THANH-PHAN-LOC-DA-XOA |
| `products.js` route xoa / khoi-phuc + quyền | BV-QUYEN-XOA-KP · VS-XOA-GOI-KHOI-PHUC |
| `duLieu.js` lọc Kho + ngăn đã xoá | BV-LOC-KHO · BV-NGAN-DA-XOA-SV |
| `products.js` thứ tự món nhóm | BV-LOC-THU-TU |
| `kiemKe.js` (Q1) | BV-LOC-KIEM-KE |
| `products.js` xoá nhóm kèm món | BV-QUYEN-KEM-MON · BV-KEM-MON · VS-NHOM-DEM-CA-DA-XOA · VS-NHOM-KHONG-DIEU-KIEN · VS-KEM-MON-HAI-GIAO-DICH |
| `XoaMon.jsx` | VS-XOA-MON-KHONG-HOI · BV-SO-DON-UI · BV-THANH-PHAN-UI · VS-XOA-GOI-SAI · BV-NGAN-RONG · VS-KHOI-PHUC-UI-SAI |
| `DanhSachMon.jsx` / `chung.js` | VS-NHOM-CON-MO · BV-KEM-MON-UI · BV-NHOM-TEN-MON · BV-NGAN-DS |
| `KhoiCongThuc.jsx` | BV-TEN-DA-XOA |
| `SanPham.jsx` | BV-NUT-XOA-SP · BV-MON-DA-XOA-PROP |
