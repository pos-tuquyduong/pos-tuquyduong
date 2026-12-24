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
- `npm test` ở 4bc524b (chỉ đổi tài liệu trong `viec/NHAT-KY-1/`): PASS 247 · FAIL 3 · CẢNH BÁO 2. Ba bài đỏ (`thu_BH2` G1, `thu_SAOLUUDEM1` B3,
  `thu_NDAPI1` A2) đều do kho NÔNG — thiếu commit cũ (`fatal: bad revision 'cbbb809..HEAD'`). Đã `git fetch -q --unshallow origin viec/NHAT-KY-1`
  (chỉ tải thêm lịch sử, không đổi file) → chạy lại riêng: BH-2 100 đạt · 0 hỏng; SAOLUU-DEM-1 40 · 0; ND-API-1 90 · 0. Không phải lỗi của việc này.

## Soát kế hoạch
Agent phụ chỉ đọc soát theo 4 câu (24.12): 3 lỗi nặng (bốn cửa qua `soDiaChi` / `hoSoKhach` không gom được một giao dịch nếu không thêm móc; S7 ra
hai dòng khi máy tự từ chối hoàn ví; S10 nhận cả `het_han` / `het_hieu_luc`) — máy tự kiểm lại trong code, đều đúng, đã sửa vào `ke_hoach.md` (mục 9).

**DỪNG — chờ chủ quán duyệt kế hoạch.**
