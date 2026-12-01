# XOA-TK-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: `viec/XOA-TK-1`; cây sạch; `git fetch origin viec/XOA-TK-1` → HEAD `5b6a434` = FETCH_HEAD `5b6a434` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  5b6a434 PHIEU: XOA-TK-1 — phieu (chat ban 44, 01.12)
  00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
  d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md, code vùng sửa (file + dòng ghi trong `ke_hoach.md` mục 1).
- KHÔNG đọc được bản chốt "Đã hẹn" của hợp đồng (PR #125, nhánh `viec/SO-QUYET-DINH-2`): người gác chỉ cho `git fetch origin viec/XOA-TK-1`
  và chặn `gh`. Bản `HOP_DONG_API_KH.md` trên nhánh này (main 00ce143) chưa có mục XOA-TK-1. Kế hoạch dùng tên / trường / mã lỗi ghi trong phiếu.
- Phiếu "Chờ duyệt kế hoạch" → viết `ke_hoach.md`, commit, push, DỪNG ở bước 3.

## Câu hỏi
Xem `ke_hoach.md` mục 6 (Q1–Q6) và mục 10 (Q7–Q9) — cần chủ quán trả lời cùng lúc duyệt kế hoạch.

## Ghi chú môi trường
- Kho mở NÔNG (shallow): `npm test` đỏ ở thu_BH2 G1 (`bad revision cbbb809..HEAD`) và thu_NDAPI1 A2 (so với gốc không có trong lịch sử) — chưa đổi
  dòng code nào. Đã chạy `git fetch -q --unshallow origin viec/XOA-TK-1` (chỉ tải lịch sử, không đổi file) rồi chạy lại `npm test` → PASS 146 · FAIL 0 · CẢNH BÁO 1.
- Soát kế hoạch: agent chỉ đọc theo 4 câu — kết quả đã đưa vào `ke_hoach.md` mục 10.

