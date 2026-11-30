# KHO-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1, 30.11.2026)
- Nhánh: `viec/KHO-MON-1` · cây sạch (chỉ file `??` không có) · kho nông (`--is-shallow-repository` = true) nhưng không cần tải thêm.
- `git fetch origin viec/KHO-MON-1` → HEAD `252cb37` · FETCH_HEAD `252cb37` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  252cb37 PHIEU: KHO-MON-1 — da ghep KH-MUA-2, TOPPING-2 ghep sau, buoc 041 — chat ban 43
  b647fa5 Ghep viec/KH-MUA-2 (#116, gom #114 + #115) vao viec/KHO-MON-1 truoc khi may viet ke hoach — chat ban 43
  b830fd5 KH-MUA-2: chat soat lan cuoi + ghep GIAO-DIEN-4b/MATKHAU-1, buoc 039, v23, HEAD DA KIEM 21529572 — chat ban 43
  ```
- Có commit `PHIEU: KHO-MON-1` (`252cb37`).

## Đang ở
Bước 3 — kế hoạch viết xong (`ke_hoach.md`), phiếu dặn **Chờ duyệt kế hoạch** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Ghi chú phiên
- `python3 dong_tien_do.py`: sổ việc cập nhật 16.11, chưa có dòng KHO-MON-1 (chủ quán ghi sau) — việc lấy từ phiếu `viec/KHO-MON-1/phieu.md`.
- Người gác chặn 2 lệnh lúc đọc (B-PHANTICH: lệnh ghép `python3 … 2>/dev/null | grep …; …`; GIT-LENH: `git ls-remote`) → tách lệnh / bỏ, không lách.
- Stop hook báo `npm test` đỏ ở `thu_BH2.js` G1 / `thu_NDAPI1.js` A2 — do kho nông (`bad revision cbbb809`). Đã `git fetch -q --unshallow origin viec/KHO-MON-1`
  (luật bước 1.3, chỉ tải lịch sử) → `npm test`: PASS 139 · FAIL 0 · CẢNH BÁO 1. Không sửa code.
- Agent soát kế hoạch (chỉ đọc) đã chạy; mọi điểm nhận được ghi ở mục "Sau soát kế hoạch" cuối `ke_hoach.md`.

## Câu hỏi
Chờ chủ quán duyệt kế hoạch — 6 câu Q1 (tách Q1a / Q1b) · Q2 · Q3 · Q4 · Q5 · Q6 ở `ke_hoach.md`, mục "Cần chủ quán duyệt" + "Sau soát kế hoạch".
TOPPING-2 cần được chat ghép vào nhánh trước khi máy bắt tay làm.
