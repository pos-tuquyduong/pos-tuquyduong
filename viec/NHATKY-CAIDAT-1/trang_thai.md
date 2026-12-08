# NHATKY-CAIDAT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/NHATKY-CAIDAT-1; cây sạch.
- HEAD ccccf53 · FETCH_HEAD ccccf53 (bằng nhau → không kéo).
- git log --oneline -3:
  - ccccf53 PHIEU: NHATKY-CAIDAT-1 — nhật ký ai đổi Cài đặt (chờ duyệt kế hoạch)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

## Bước 2–3 — đọc + kế hoạch (08.12.2026)
- Đọc phiếu, CLAUDE.md, KHUON_LOI.md, code vùng sửa; hai agent phụ chỉ đọc kê mọi cửa ghi; một agent phụ soát kế hoạch theo 4 câu (kết quả + cách xử lý:
  `ke_hoach.md` mục 8).
- Kế hoạch: `viec/NHATKY-CAIDAT-1/ke_hoach.md` (bảng kê mọi cửa ghi cài đặt mục 2, thiết kế mục 3, ca thử T1–T16 + đột biến mục 5).
- Phiếu ghi CHỜ DUYỆT KẾ HOẠCH → DỪNG ở đây, chưa viết bài thử, chưa sửa code.

## Câu hỏi
Chờ chủ quán duyệt kế hoạch — 3 câu ở `ke_hoach.md` mục 6 (đã có đề xuất):
- Q1 Phạm vi / ngân sách: (a) đề xuất — ghi mọi cửa ở bảng kê (~480 dòng code, vượt ngân sách ~130); (b) chỉ cửa tiền + quyền + PUT /settings (~350).
- Q2 Cửa có "Khôi phục": đề xuất 8 cửa (giá món qua Giá bán và qua Kho › Món, Giờ vàng, hạng, gói nạp tiền, mệnh giá gift card, mẫu voucher, quyền).
- Q3 Giờ vàng khôi phục từng khoá (đề xuất) hay cả 5 khoá cùng lúc.
