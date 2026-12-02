# KHO-SUA-LOAT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: `viec/KHO-SUA-LOAT-1`; cây sạch (không dòng sửa dở).
- HEAD `0a47501` · FETCH_HEAD `0a47501` — bằng nhau, không kéo.
- `git log --oneline -3`:
```
0a47501 PHIEU: KHO-SUA-LOAT-1 — them B-THE-1 (lo 0d khong keo gia nhap ve 0), B-THE-2 (anh nguyen lieu tu ha chat luong) — chu quan dong y 01.12 19:10 — chat ban 44
9acbb80 Ghep main 159e8aed (#125, #126 KHO-THE-1) vao viec/KHO-SUA-LOAT-1 truoc khi may chay — chat ban 44
159e8ae Merge pull request #126 from pos-tuquyduong/viec/KHO-THE-1
```
- Có commit `PHIEU: KHO-SUA-LOAT-1` (0a47501).

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md, QUYET_DINH_CHU_QUAN.md (mục KHO-SUA-LOAT-1, KHO-THE-1) và code thật (số dòng trong `ke_hoach.md`).
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở bước 3, chờ chủ quán duyệt.

## Câu hỏi
(chưa có — các điểm cần chủ quán xác nhận nằm ở mục "Cần chủ quán xác nhận khi duyệt" của `ke_hoach.md`, duyệt kế hoạch là duyệt luôn đề xuất ở đó)

## Phát hiện
- `server/routes/settings.js:146` vẫn nhận khoá `kho_px_nv_can_duyet` qua PUT /settings (ngoài Phạm vi). Sau việc này khoá đó không còn được đọc
  — ghi vào cũng vô hại, nhưng là chỗ ghi "chết". Gom vào việc dọn sau.
- `server/database.js:1055–1091` (hạt giống quyền, ngoài Phạm vi) không có 3 quyền kho; máy mới vẫn có quyền nhờ bước nâng cấp 044 chạy sau
  createTables — không cần sửa, chỉ ghi lại.
- Neo đột biến của việc cũ sẽ không còn khớp sau việc này (mã đổi): `viec/KHO-GON-1/dot_bien.py:112,114`, `viec/KHO-GON-2/dot_bien.py:62,64`,
  `viec/KHO-2a/dot_bien.py:44`, `viec/KHO-THE-1/dot_bien.py:41` (ngoài Phạm vi; cổng không chạy các file đó) — ghi lại theo K4.
- Bộ kiểm báo đỏ ở `thu_BH2.js` / `thu_NDAPI1.js` khi phiên mở: kho nông (`git rev-parse --is-shallow-repository` = true, thiếu commit `cbbb809`)
  — không do code. Đã `git fetch --unshallow` (chỉ tải thêm lịch sử) rồi chạy lại `npm test`.
