# QUAN-TT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD c234571 · FETCH_HEAD c234571 (bằng nhau — không kéo).
- git log --oneline -3:
  - c234571 PHIEU: QUAN-TT-2 — thông tin pháp lý hộ kinh doanh trong Thông tin quán (chân trang web)
  - af67ebd Merge pull request #203 from pos-tuquyduong/viec/CHU-KHACH-1
  - ea1f8f3 PHIEU: CHU-KHACH-1 — chat bàn 49 ghép main 57c0a7d5, HEAD ĐÃ KIỂM 448e20ca

## Phát hiện (không sửa — ngoài Phạm vi / ngoài mục tiêu)
- `server/database.js:1177` gieo khoá `store_tax_id` = '' nhưng không chỗ nào đọc (grep `store_tax_id` trong server/ + client/src chỉ thấy dòng gieo).
  Phiếu chốt khoá `store_ma_so_thue` → dùng khoá phiếu; khoá cũ để nguyên (database.js ngoài Phạm vi). Dọn ở việc sau.
