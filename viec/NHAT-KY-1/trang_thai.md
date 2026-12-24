# NHAT-KY-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (24.12.2026)
- Nhánh: `viec/NHAT-KY-1` · cây sạch (không dòng sửa dở) · `git fetch origin viec/NHAT-KY-1` được.
- HEAD = `335b6f5` · FETCH_HEAD = `335b6f5` → bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  335b6f5 PHIEU: NHAT-KY-1 — chủ quán chốt 24.12
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: NHAT-KY-1` (335b6f5).

## Bước 2–3 — đọc + kế hoạch
- Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** (việc bảo mật): lần chạy này chỉ đọc + `ke_hoach.md`, rồi DỪNG.
- Kế hoạch: `viec/NHAT-KY-1/ke_hoach.md` (có mục "Ảnh hưởng" theo LUAT §9.1 và `## Câu hỏi cho chủ quán`).

## Câu hỏi
Xem `ke_hoach.md` mục 8 — 6 câu, mỗi câu có đề xuất; chủ quán chỉ cần xác nhận khi duyệt kế hoạch.

## Phát hiện
- Người gác chặn `git ls-remote` và `gh` → máy KHÔNG đọc được nhánh `viec/OTP-QUAY-2`, `viec/KHOA-KH-1`, `viec/QUYEN-THEM-2` (LUAT §9.3).
  Số bước nâng cấp chọn `108` (bỏ trống 104–107) để tránh trùng; chat xếp thứ tự gộp kiểm lại số bước của ba việc kia.
- `POST /membership/cap` · `/thu-hoi` (cấp / thu hồi Kim Cương làm thẳng ở quầy, `server/routes/membership.js` dòng 140–142) ghi sổ thẻ
  `pos_membership_purchases` nhưng không thuộc danh sách bắt buộc của phiếu — kế hoạch KHÔNG đọc nguồn này (câu Q4).
