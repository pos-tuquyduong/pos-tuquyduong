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

## Đối chiếu bản chụp — phiên `tiep` 17.12 (bước 1)
- Nhánh `viec/HOAN-TIEN-2` · cây sạch. HEAD `eae3188` · FETCH_HEAD `eae3188` (bằng nhau — không kéo; hook mở phiên đã kéo 6866111 → eae3188).
- `git log --oneline -3`:
  ```
  eae3188 PHIEU: HOAN-TIEN-2 — chat ghi đúng tên file luật vào Phạm vi, bất biến I23, code ngay
  d921b62 GOP-HOAN-TIEN-2: ghép origin/main (#238–#242) cho máy làm tiếp
  7a64e23 PHIEU: HOAN-TIEN-2 — chat ghi: LAM-LAI-1 + LAM-TRON-1a đã gộp, gọi lại hàm có sẵn
  ```

## Tiến độ
- 16.12 · Bước 2–3: đọc phiếu, `QUYET_DINH_CHU_QUAN.md` (đợt 13.12, 11.12, 05.11, 08.11, 09.11), code vùng huỷ / hoàn / Cần duyệt / đối soát / mã giảm.
  Viết `ke_hoach.md`; agent phụ chỉ đọc soát kế hoạch 4 câu → sửa kế hoạch (trần dùng lại soTienHoan, dùng lại khung CAN-DUYET-2,
  thêm đường song song I8 / I1 / hoaDon / App KH / donThu chụp mã / refunds cũ, thêm ca thử, đủ cặp đột biến VS-/BV-). Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.
- 17.12 · Phiên `tiep`: kế hoạch được duyệt (Q1 đổi 3 cách, Q13 cách B). Đọc code mới gộp (LAM-LAI-1 `nguoi_duyet_chon`, LAM-TRON-1a `tienMatHoan` /
  `huyTienLe`, KENH-1a). Ghi `ke_hoach.md` mục 11 (dùng lại, 3 cách một trần, bố trí `server/hoan/`, Q13, ngân sách ~1.800 → đề xuất 2a / 2b). Làm 2a (máy chủ) trước.

## Câu hỏi
Xem mục "Câu hỏi cho chủ quán" cuối `ke_hoach.md` (Q1–Q13, mỗi câu có đề xuất sẵn).

## Phát hiện
- `server/routes/damages.js:229` — đền bù "Hoàn tiền" cho đơn KHÔNG có SĐT: ghi `refund_amount` vào sổ sự cố nhưng không ghi khoản tiền ra nào
  (không ví, không két). Két cuối ngày sẽ thiếu đúng số đó mà Đối soát không biết. Ngoài phiếu — không sửa.
- `cong_cu/gia_lap/bat_bien.js:426–433` I19 ("khách nhận lại ≤ đã trả") chỉ đọc sổ ví + sổ đền; khoản hoàn tiền mặt / CK mới sẽ không được
  soát, và I8 (điểm từng đơn) sẽ báo đỏ oan, nếu file này không được thêm vào Phạm vi (xem Q9).
- Báo cáo doanh thu: đơn hoàn MỘT PHẦN vẫn tính đủ tổng đơn (như đền bù hôm nay) — Q13.
- `server/utils/xoaTaiKhoan.js`: `pos_yeu_cau.khach_sdt` có thể chưa được ẩn khi xoá tài khoản (soát kế hoạch nêu; máy chưa đọc kỹ `anDanh`). Ngoài phiếu.
