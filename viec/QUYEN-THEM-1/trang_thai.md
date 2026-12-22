# QUYEN-THEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (22.12.2026)
- Nhánh: `viec/QUYEN-THEM-1` · cây sạch (không dòng sửa dở).
- `git fetch origin viec/QUYEN-THEM-1` → HEAD `3685edc` = FETCH_HEAD `3685edc` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  3685edc PHIEU: QUYEN-THEM-1 — trao quyền đích danh (chỉ chủ quán thấy) + PIN duyệt quản lý (chủ quán chốt QLCC 1–3, 22.12)
  d290823 Merge pull request #258 from pos-tuquyduong/viec/LOI-NHO-1
  af4450f GOP-LOI-NHO-1: ghép main 533e9cd7 (#257, chỉ .md) + HEAD ĐÃ KIỂM
  ```
- Có commit `PHIEU: QUYEN-THEM-1` → đi tiếp.

## Bước 2–3 — đọc + kế hoạch
- Phiếu ghi "CHỜ DUYỆT KẾ HOẠCH · Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG" → lần chạy này DỪNG sau kế hoạch, chưa viết bài thử / code.
- Kế hoạch: `viec/QUYEN-THEM-1/ke_hoach.md` (bảng gán từng chỗ "chỉ chủ quán" → quyền thêm, phương án A/B, ca thử, Ảnh hưởng, Câu hỏi).
- Người gác chặn (ghi cho bước 11): `read_artifact` (không đọc được bản chạy thử chủ quán đã duyệt), `git ls-remote` và `gh` (không rà được nhánh `viec/*` / PR đang mở — LUAT §9.3).

## Câu hỏi
Xem `ke_hoach.md` mục **"## Câu hỏi cho chủ quán"** (Q1–Q9). Tóm tắt điều bắt buộc trước khi làm:
- **Q1 — Phạm vi thiếu file** (máy không được sửa ngoài Phạm vi): `server/routes/auth.js`, `server/routes/backup.js`, `client/src/contexts/AuthContext.jsx` (nếu chọn cách khác), và các màn ngoài Phạm vi có chỗ "chỉ chủ quán" được trao: `client/src/pages/Kho/**`, `client/src/pages/TramIn/**`, `client/src/pages/Viec/**`, `client/src/pages/Kenh/**`, `client/src/pages/NhatKyCaiDat/**`, `client/src/pages/Orders.jsx` + `Orders/**`, `client/src/pages/ThongBaoKhach/**`, `client/src/pages/Customers.jsx`, `client/src/utils/hoanTien.js`, `server/viec/duong.js`, `server/hoan/duong.js` (chi tiết ke_hoach.md Q1).
- **Q2 — phiếu lỗi cổng A20**: mục `## Soát bảo mật` dòng đầu là "Bắt buộc `/soat-bao-mat`…" — cổng A20 chỉ nhận dòng mở đầu `có` / `không` → cổng sẽ đỏ. Cần chủ quán sửa thành `có — bắt buộc /soat-bao-mat…` trong commit `PHIEU: QUYEN-THEM-1`.

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu)
Tìm thêm: file ngoài Phạm vi chưa liệt kê (hoanTien.js, Customers.jsx, ThongBaoKhach/SoanTin.jsx, viec/duong.js, hoan/duong.js) · cách ngắn hơn (giữ nhãn
`'mat_khau'`, bỏ cửa GET riêng + khung nhật ký) · 8 ca thử thiếu · chỗ màn sót (theCaiDat.js, menu.js:85,87, AppKhachHang.jsx, xinDuyet.js, HoiPin.jsx, loiPin.js)
và 5 chỗ chưa phân loại. Mình đã đọc lại từng chỗ, nhận hết và ghi vào ke_hoach.md (mục 1.3, 1.4, 4, 7, Q1).

## DỪNG — chờ chủ quán duyệt kế hoạch + trả lời Q1–Q9
