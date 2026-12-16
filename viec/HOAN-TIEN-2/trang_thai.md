# HOAN-TIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HOAN-TIEN-2` · cây sạch lúc mở phiên.
- HEAD `6866111` · FETCH_HEAD `6866111` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  6866111 PHIEU: HOAN-TIEN-2 — hoàn tiền mặt / CK có duyệt + điểm khi hoàn + trả lượt mã giảm
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```

## Tiến độ
- 16.12 · Bước 2–3: đọc phiếu, `QUYET_DINH_CHU_QUAN.md` (đợt 13.12, 11.12, 05.11, 08.11, 09.11), code vùng huỷ / hoàn / Cần duyệt / đối soát / mã giảm.
  Viết `ke_hoach.md`; agent phụ chỉ đọc soát kế hoạch 4 câu → sửa kế hoạch (trần dùng lại soTienHoan, dùng lại khung CAN-DUYET-2,
  thêm đường song song I8 / I1 / hoaDon / App KH / donThu chụp mã / refunds cũ, thêm ca thử, đủ cặp đột biến VS-/BV-). Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Câu hỏi
Xem mục "Câu hỏi cho chủ quán" cuối `ke_hoach.md` (Q1–Q13, mỗi câu có đề xuất sẵn).

## Phát hiện
- `server/routes/damages.js:229` — đền bù "Hoàn tiền" cho đơn KHÔNG có SĐT: ghi `refund_amount` vào sổ sự cố nhưng không ghi khoản tiền ra nào
  (không ví, không két). Két cuối ngày sẽ thiếu đúng số đó mà Đối soát không biết. Ngoài phiếu — không sửa.
- `cong_cu/gia_lap/bat_bien.js:426–433` I19 ("khách nhận lại ≤ đã trả") chỉ đọc sổ ví + sổ đền; khoản hoàn tiền mặt / CK mới sẽ không được
  soát, và I8 (điểm từng đơn) sẽ báo đỏ oan, nếu file này không được thêm vào Phạm vi (xem Q9).
- Báo cáo doanh thu: đơn hoàn MỘT PHẦN vẫn tính đủ tổng đơn (như đền bù hôm nay) — Q13.
- `server/utils/xoaTaiKhoan.js`: `pos_yeu_cau.khach_sdt` có thể chưa được ẩn khi xoá tài khoản (soát kế hoạch nêu; máy chưa đọc kỹ `anDanh`). Ngoài phiếu.
