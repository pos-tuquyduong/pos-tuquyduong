# ANH-THE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/ANH-THE-1` · cây sạch (không file đang sửa dở).
- Hai SHA: HEAD `229e0be` = FETCH_HEAD `229e0be` (bằng nhau, không cần kéo).
- Ba dòng log:
  ```
  229e0be PHIEU: ANH-THE-1 — anh cho Nap tien, Gift card, The thanh vien (chat ban 47)
  7129559 Merge pull request #172 from pos-tuquyduong/viec/BAN-THU-1
  1dbc0d1 BAN-THU-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM dd4802ce
  ```

## Đã đọc (bước 2) — file + dòng vừa đọc trong lượt này
- `server/utils/anhMon.js:7-14` — `GIOI_HAN_ANH = 200 * 1024`; `GIOI_HAN_ANH_NGUYEN_LIEU = 23 * 1024` (vừa một ô Excel).
- `server/routes/products.js:454-487` — khuôn ảnh món (PUT/DELETE `/:id/anh` có `nhanAnh`, GET công khai `/anh/:id/:phienBan`);
  `:505-512` — khuôn ảnh nhu cầu (`CHI_CHU`, `nhanAnhNhuCau`).
- `server/nang_cap/` — số cao nhất là 068; chưa có 069 / 070 → 071 trống (phiếu đã hẹn 070 cho CHONG-TRUNG-1).
- `server/routes/goi-nap.js`, `gift-card.js:42-69`, `tiers.js:33-51` — ba danh sách GET hiện có (đều `SELECT` trần, chưa có `anh`).
- `server/routes/backup.js:59-86` (BACKUP_TABLES), `:185-190` (BANG_KHONG_XUAT_EXCEL).

## Câu hỏi

**Phiếu tự mâu thuẫn ở A1 — cần chủ quán chọn một trong hai trước khi làm tiếp.**

Phiếu A1 viết: dùng `GIOI_HAN_ANH` (200 KB) và "thêm tên bảng vào BACKUP_TABLES như các bảng ảnh khác". Hai vế này không đi cùng nhau:

- Ảnh 200 KB thành base64 ≈ 273.000 ký tự; một ô Excel chỉ chứa tối đa 32.767 ký tự → xuất sao lưu bị **cắt cụt** (đúng lý do `server/routes/backup.js:185` ghi cho `pos_anh_mon`).
- Các bảng ảnh nằm trong `BACKUP_TABLES` đều là ảnh ≤ 23 KB (`pos_anh_nhu_cau` backup.js:85, `kho_anh_nguyen_lieu` backup.js:157). Ảnh 200 KB như ảnh món thì nằm ở `BANG_KHONG_XUAT_EXCEL` (backup.js:190).
- Bài thử cũ KHOÁ ĐÚNG danh sách `BANG_KHONG_XUAT_EXCEL` = 3 bảng: `cong_cu/thu_SAOLUU2.js:109-119` (D2e "không nới thêm bảng khác", D2f, D2g, D2h), `cong_cu/thu_NHUCAU1.js:682` (SL2), `cong_cu/thu_KHOGON2.js:371` (B5a).
  Và backup.js:186 dặn: "thêm bảng vào danh sách này phải có lý do ghi cạnh và **hỏi chủ quán**". Máy không tự quyết.
- Bảng mới `pos_anh_the` mà không nằm ở một trong hai danh sách thì phép chốt "đủ bảng" `thu_SAOLUU2.js` D2c đỏ.

Hai cách, mình đề xuất **cách 1** (khớp với phiếu A3 "thu về 1000×1000 như ảnh món" và cách các ảnh lớn khác của quán đang làm):

1. **Ảnh lớn như ảnh món (trần 200 KB)** — thêm `pos_anh_the` vào `BANG_KHONG_XUAT_EXCEL` (ảnh chỉ nằm trong kho dữ liệu, KHÔNG có trong file sao lưu Excel; mất thì tải lại — như ảnh món). Phải sửa đúng các dòng danh sách ở ba bài thử cũ trên từ 3 → 4 bảng (vẫn so BẰNG, không nới), bài sửa thường theo LUAT_XAY_APP §6.8 (bản mới đỏ trên gốc, xanh trên code mới) — **cần chủ quán duyệt** đổi danh sách này.
2. **Ảnh nhỏ như ảnh nhu cầu (trần 23 KB)** — dùng `GIOI_HAN_ANH_NGUYEN_LIEU`, thêm `pos_anh_the` vào `BACKUP_TABLES` (ảnh có trong file sao lưu Excel), KHÔNG đụng bài thử cũ nào. Ảnh sẽ phải thu nhỏ hơn (cỡ ~300×300) — đủ cho ô tròn nhỏ nhưng thẻ ở màn Bán hàng nếu vẽ to sẽ kém nét hơn ảnh món; và lệch phiếu ("1000×1000", "không chép số", KHO-CHAM-1 chỉ cần cho ô > 48 KB).

Bạn trả lời "1" hoặc "2" (hoặc cách khác) là mình làm tiếp, không cần hỏi lại.

Ngoài ra (không chặn, ghi để chat soát biết):
- Bước 071: số 069 và 070 chưa có file trong nhánh này; dùng 071 đúng phiếu.
- KHO-CHAM-1 (PR #173): lệnh `git ls-remote` bị người gác chặn nên mình không kiểm được nó đã vào main chưa; phiếu đã dặn việc này chỉ GỘP sau KHO-CHAM-1 — chủ quán lo thứ tự gộp.

## Tiến độ
- Bước 1–2 xong. Chưa viết kế hoạch / bài thử / code (chờ trả lời câu hỏi trên, vì nó quyết định trần ảnh, danh sách bảng sao lưu và ba bài thử cũ phải sửa).

## Làm tiếp 07.12 (chủ quán đã trả lời Câu hỏi A1)
- Đối chiếu lại bản chụp: HEAD `61ff649b` = FETCH_HEAD `61ff649b` (hook mở phiên đã kéo `4d8f93d4 → 61ff649b`, phiếu thêm A7). Ba dòng log:
  ```
  61ff649b PHIEU: ANH-THE-1 — them anh nhom mon (chu quan 07.12)
  4d8f93d4 ANH-THE-1: ghi Cau hoi — A1 mau thuan (anh 200 KB vs BACKUP_TABLES), dung cho chu quan chon
  229e0bea PHIEU: ANH-THE-1 — anh cho Nap tien, Gift card, The thanh vien (chat ban 47)
  ```
- Câu hỏi A1 — chủ quán chọn CÁCH 1: ảnh 200 KB (GIOI_HAN_ANH), thu 1000×1000, `pos_anh_the` vào `BANG_KHONG_XUAT_EXCEL` (lý do ghi cạnh), sửa đúng dòng danh sách 3 → 4 bảng ở `thu_SAOLUU2.js` / `thu_NHUCAU1.js` / `thu_KHOGON2.js` (vẫn so BẰNG; bài sửa thường §6.8, ca đỏ trên gốc — KHÔNG ghi vào `## Bài thử cũ sửa`).

## Câu hỏi 2 — A7 trỏ sai file (Phạm vi thiếu `client/src/pages/Kho/DanhSachMon.jsx`)
Phiếu A7 bảo "ô ảnh ở hộp sửa nhóm của Kho › Món & công thức (nút ✎), đọc code tìm đúng hộp sửa nhóm", và Phạm vi ghi `SanPham.jsx` + `Kho/chung.js`. Đã đọc code:
- Nút ✎ "Sửa nhóm" và hộp sửa nhóm (đổi tên / ẩn hiện quầy · App / xoá nhóm) nằm ở **`client/src/pages/Kho/DanhSachMon.jsx`**: nút ✎ dòng 147 (`aria-label={`Sửa nhóm …`}` → `setNhap`), hộp sửa dòng 117–133 (`nhap && !nhap.coDinh`).
- `SanPham.jsx` chỉ có ô chọn nhóm của MỘT món + "Tạo nhóm mới" (dòng 238–248) — không phải hộp sửa nhóm; `chung.js` không có hộp nào.
- `DanhSachMon.jsx` KHÔNG có trong `## Phạm vi` → máy không sửa (luật cứng).

Đề xuất: chủ quán / chat thêm `client/src/pages/Kho/DanhSachMon.jsx` vào Phạm vi (chỉ thêm ô ảnh trong hộp sửa nhóm, không đổi phần khác). Trong lúc chờ: máy làm HẾT phần không cần file đó (A1–A6, máy chủ + màn Bán hàng của A7: `GET /products/nhom` trả `anh`, PUT/DELETE/GET ảnh nhóm, tab nhóm dùng ảnh) — chỉ phần ô tải ảnh trong hộp sửa nhóm còn thiếu. Ngay khi Phạm vi có file đó thì làm tiếp, không cần hỏi lại.
