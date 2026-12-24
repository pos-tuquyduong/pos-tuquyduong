# KH-THEM-TT-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-THEM-TT-1`; `git status --short` sạch (không dòng sửa dở).
- `git fetch origin viec/KH-THEM-TT-1` → HEAD `82434ae` · FETCH_HEAD `82434ae` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  82434ae PHIEU: KH-THEM-TT-1 — thêm thông tin cho App KH (uu_dai_dot, chi tiết đơn)
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: KH-THEM-TT-1` → đi tiếp.

## Kế hoạch
- Lần chạy đầu (phiếu: CHỜ DUYỆT KẾ HOẠCH): đọc code + viết `ke_hoach.md`, commit, push, DỪNG. Chưa sửa code, chưa viết bài thử.

- Agent phụ chỉ đọc soát kế hoạch (4 câu) → đã sửa: che SĐT dùng `cheSdt` của `thanh-toan.js` (3 + 3), chữ dòng thu lại điểm chung, thêm ca in lại /
  huỷ / đền bù / ẩn mục điểm / topping / đơn sàn, bỏ đột biến dựa trên dữ liệu không thể có, thêm mục chạy lại 4 bài cũ gọi `dongHoaDonKhach`.
  Tóm tắt ở mục "Soát kế hoạch" của `ke_hoach.md`.

## Phát hiện
- Hai hàm che SĐT khác dạng: `server/routes/hoaDon.js:34` `cheSdt` ("0912 ••• 123"; chuỗi < 7 số trả NGUYÊN, không che) và
  `server/routes/thanh-toan.js:21` `cheSdt` ("091****123"). Ngoài phạm vi việc này để gom — ghi để chat xếp việc sau.
- `daTraSauHoan` (`server/utils/tienDaTra.js:60`) chỉ tính khoản hoàn CÓ DUYỆT (`pos_hoan_tien`); tiền hoàn khi HUỶ đơn (sổ ví `refund`,
  `pos_hoan_tien_mat`) không vào hàm này → với đơn đã huỷ, `da_tra_sau_hoan` theo đúng phiếu sẽ KHÔNG trừ tiền hoàn lúc huỷ (xem Câu hỏi Q4 trong kế hoạch).
- Người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH) → không đọc được nhánh `viec/TIEN-THUA-2`, `viec/CT-1b` để soát đụng file
  (LUAT §9.3). Ghi ở CHƯA KIỂM; chat xếp thứ tự gộp (phiếu đã báo hai việc này cùng tăng `PHIEN_BAN`, TIEN-THUA-2 sửa `hoaDon.js`).
- Hai thư App KH phiếu dẫn (`TRA_LOI_APPKH_GUI_POS_24122026_HD66.md`, `..._CTDON.md`) KHÔNG có trong kho — kế hoạch chỉ dựa phiếu + code.

## Câu hỏi
- Xem mục "Câu hỏi cần chủ quán duyệt" trong `ke_hoach.md` (Q1–Q5) — chờ duyệt kế hoạch.
