# SO-DIA-CHI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Lần 1 (08.12): người gác GIT-KEO / G2-PHIEU chặn vì tiêu đề `## Phạm vi (…)` lệch mẫu → dừng, báo chủ quán. Chat sửa phiếu ở 16d75457.
- Lần 2 (`tiep`): nhánh viec/SO-DIA-CHI-1, cây sạch. HEAD 16d7545 · FETCH_HEAD 16d7545 (bằng nhau) → không kéo.
  `git fetch -q --unshallow origin viec/SO-DIA-CHI-1` → kho đủ lịch sử (`--is-shallow-repository` = false).
- git log --oneline -3:
  - 16d75457 PHIEU: SO-DIA-CHI-1 — tiêu đề Phạm vi đúng dạng (người gác / cổng A14)
  - b97b9699 PHIEU: SO-DIA-CHI-1 — chờ duyệt kế hoạch
  - f17fa62e Merge pull request #194 from pos-tuquyduong/viec/WALLET-2

## Bước 2–3 — đọc code, kế hoạch
- Kế hoạch: `ke_hoach.md`. Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → push rồi DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục 9 (câu hỏi cho chủ quán, mỗi câu kèm đề xuất).
