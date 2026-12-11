# GIAM-DOT-1 — trạng thái

## Bước 1 · đối chiếu bản chụp (11.12.2026)
- Nhánh: `viec/GIAM-DOT-1` · cây sạch · `git fetch origin viec/GIAM-DOT-1` xong.
- HEAD `5fcf2ed` · FETCH_HEAD `5fcf2ed` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  5fcf2ed PHIEU: GIAM-DOT-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
  1ea7b8c Merge pull request #209 from pos-tuquyduong/viec/CAN-DUYET-2
  9cbd0c9 PHIEU: CAN-DUYET-2 — đánh lại bước 078, HEAD ĐÃ KIỂM 98f51100
  ```
- Có commit `PHIEU: GIAM-DOT-1` (5fcf2ed).

## Bước 2–3 · đọc + kế hoạch
- Đã đọc code thật của mọi đường bị đụng (file:dòng ở `ke_hoach.md` mục 1).
- KHÔNG đọc được demo của chủ quán (artifact 5h54RfbWYb2SpTpVuJPo5t): người gác chặn công cụ đọc artifact (`[CC-LA]`). Bố cục màn Cài đặt
  bám chữ trong phiếu; chỗ cần demo ghi ở câu Q5 của kế hoạch.
- Việc TIỀN, phiếu "CHỜ DUYỆT KẾ HOẠCH" → viết `ke_hoach.md`, nhờ agent phụ soát 4 câu, commit, push, **DỪNG chờ chat duyệt**.

## Câu hỏi
Xem `ke_hoach.md` mục 0 — 7 câu MỚI (Q1–Q7), mỗi câu có đề xuất; chat duyệt "theo đề xuất" là máy làm tiếp.

## Soát kế hoạch (agent phụ, chỉ đọc)
- Không file ngoài Phạm vi. Nhận: ghi giá cuối vào `tier_unit_price` (bớt sửa 6 chỗ đọc giá), Q2 đổi đề xuất thành không topping, thêm 2 đường
  song song (trần mã orders.js:938, nền mã Ahamove :948), câu đọc kênh mới lúc chốt phiên, bản in dự phòng, 12 ca + 13 đột biến — chi tiết `ke_hoach.md` mục 9.
- DỪNG — chờ chat duyệt kế hoạch (Q1–Q7).

## Làm tiếp sau duyệt (11.12.2026, lượt `tiep`)
- Nhánh `viec/GIAM-DOT-1`, cây sạch; hook mở phiên đã kéo 6511ef6 → 05f69d2. HEAD `05f69d2` = FETCH_HEAD `05f69d2`.
  ```
  05f69d2 PHIEU: GIAM-DOT-1 — chat duyệt kế hoạch (Q2 topping CÓ, còn lại đồng ý đề xuất)
  6511ef6 GIAM-DOT-1: kế hoạch (chờ chat duyệt) + trạng thái bước 1
  5fcf2ed PHIEU: GIAM-DOT-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
  ```
- Duyệt: Q1, Q3–Q7 theo đề xuất; **Q2 = CÓ** (topping vào đợt như Giờ vàng; menu App topping + ca B16).
