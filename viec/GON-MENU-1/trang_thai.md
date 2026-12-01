# GON-MENU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: `viec/GON-MENU-1`; cây sạch (không dòng nào ngoài `??`); `git fetch origin viec/GON-MENU-1` được.
- HEAD `34fad97` · FETCH_HEAD `34fad97` — bằng nhau, không kéo. Kho báo nông (`--is-shallow-repository` = true) → đã `git fetch -q --unshallow origin viec/GON-MENU-1`
  (chỉ tải thêm lịch sử), giờ `false`.
- `git log --oneline -3`:
  ```
  34fad97 Ghep main (#120 HAO-HUT-1) vao viec/GON-MENU-1 truoc khi may chay — chat ban 43
  7e14544 Merge pull request #120 from pos-tuquyduong/viec/HAO-HUT-1
  31f94bf PHIEU: GON-MENU-1 — them B6 (nut Xep theo ban chay 30 ngay cho nhom), Pham vi them DanhSachMon / products.js cho B5 B6 — chat ban 43
  ```
- Có commit `PHIEU: GON-MENU-1` (4833cb3, 84f28a9, 31f94bf).

## Đọc phiếu — hai chỗ phiếu tự mâu thuẫn, cách đọc đã chọn
- Dòng `## Cấm` còn ghi "KHÔNG đụng server/**" và "KHÔNG sửa màn Món & công thức", nhưng B5 / B6 và `## Phạm vi` (commit 31f94bf "Phạm vi thêm DanhSachMon /
  products.js cho B5 B6") bắt buộc sửa `server/routes/products.js` + `Kho/DanhSachMon.jsx`. Đọc: Phạm vi + B5/B6 là bản MỚI hơn → chỉ chạm đúng hai file đó
  ở máy chủ / màn Món; KHÔNG chạm file khác trong `server/`, KHÔNG chạm `SanPham.jsx` / `NguyenLieu.jsx` / `DinhMuc.jsx`.
- B5 nói "nhóm Topping không vẽ nút xoá / đổi tên / tắt công tắc" ở "Nhóm & giá bán", mà máy chủ `GET /products/nhom` chưa trả cờ `co_dinh`
  (chỉ `GET /kho/san-pham` có, `duLieu.js:68`). Thêm cờ này vào `GET /products/nhom` (cùng `MA_NHOM_CO_DINH`) — một dòng, trong Phạm vi.

## Ghi chú giữa phiên
