# DIA-CHI-HN-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (13.12.2026)
- Nhánh `viec/DIA-CHI-HN-1`, cây sạch (`git status --short` rỗng) · HEAD = FETCH_HEAD = `9bdf0be` (đã đủ commit của origin, không kéo).
- `git log --oneline -3`:
  - `9bdf0be PHIEU: DIA-CHI-HN-1 — tự nối ', Hà Nội' địa chỉ gửi Ahamove + dọn mã chờ khoá gợi ý`
  - `961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2`
  - `c1945ef PHIEU: TAM-DUNG-BH-2 — SỐ CA thu_TRAMMAC1 = 53 (cách đếm của A16, như TRAM-MAC-1 / TRAM-GON-1)`
- Có commit `PHIEU: DIA-CHI-HN-1` (9bdf0be) → đi tiếp.

## Ghi chú máy
- Người gác chặn hai lệnh `grep -r` ở gốc (B-BIMAT-CHU: grep đệ quy chạm `.replit`) → dùng công cụ Grep với `glob` loại `node_modules/.git/dist/viec`; không lách. Vì thế **`.replit` CHƯA được rà** tìm `AHAMOVE_DIA_CHI_*` (xem CHƯA KIỂM).
