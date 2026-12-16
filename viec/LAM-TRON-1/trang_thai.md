# LAM-TRON-1 — trạng thái

## Bản chụp lúc mở phiên (bước 1)
- Nhánh: `viec/LAM-TRON-1` · cây sạch · kho nông (`--is-shallow-repository` = true)
- HEAD `7b5369b` · FETCH_HEAD `7b5369b` (bằng nhau — không kéo)
- `git log --oneline -3`:
  ```
  7b5369b PHIEU: LAM-TRON-1 — làm tròn tiền mặt 1.000đ + tiền thừa vào ví / mã voucher bill
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```

## Kéo thêm giữa phiên (chat POS dặn)
- Trước kéo: HEAD `7b5369b` · FETCH_HEAD `7d38e2f` · HEAD là tổ tiên → `git pull --no-rebase --ff-only origin viec/LAM-TRON-1`.
- Sau kéo, `git log --oneline -3`:
  ```
  7d38e2f PHIEU: LAM-TRON-1 — chép 7 điểm App KH trả lời 16.12 (dạng mã, QR không ?ma, thu_lai_sau, ly_do_diem, giờ VN, câu lịch sử)
  024d808 PHIEU: LAM-TRON-1 — thêm chuẩn nhập mã voucher trong App (một cửa, thành công một phần, gửi lại an toàn)
  7b5369b PHIEU: LAM-TRON-1 — làm tròn tiền mặt 1.000đ + tiền thừa vào ví / mã voucher bill
  ```

## Tiến độ
- 16.12 — bước 1–3: đọc code, viết `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → push rồi DỪNG. Chưa sửa code, chưa viết bài thử.
- 16.12 — agent phụ chỉ đọc soát kế hoạch vòng 1 (4 câu: phạm vi / cách ngắn hơn / ca thiếu / đường song song) → sửa hết vào `ke_hoach.md` (mục 14).
- 16.12 — kéo phiếu mới (`024d808`, `7d38e2f`): đưa mục "Nhập mã voucher trong App" + 7 điểm App KH vào `ke_hoach.md` mục 5, 8, 9, 11, 12.
- Code chỉ bắt đầu SAU khi KENH-1a gộp (phiếu). Kho này chưa có `viec/KENH-1a/` — chưa đọc được KENH-1a đổi gì.

## Phát hiện
- **Lệch sổ quyết định:** `QUYET_DINH_CHU_QUAN.md` dòng 130 (01.11): "phần lẻ TỪ 600 trở lên tròn lên, 500 trở xuống tròn xuống".
  Phiếu (chủ quán 16.12): "1–500 xuống, 501–999 lên" + khách có tài khoản luôn lên. Luật §2: sổ thắng khi lệch — nhưng phiếu là lời chủ quán MỚI hơn.
  Kế hoạch theo phiếu; xin chủ quán xác nhận khi duyệt (câu X1 trong `ke_hoach.md`), chat ghi lại sổ.
- `cong_cu/gia_lap/bat_bien.js` (ngoài Phạm vi) nên có bất biến mới cho làm tròn (đề xuất I21 ở `ke_hoach.md` mục 9) — máy không sửa.
- `server/routes/hoaDon.js` `dungMaNhanDiem` (đọc lượt này): khách có SĐT → không in ô mã. Đơn "Không cộng ví" có tiền thừa chờ nhận phải in mã
  (phiếu mục 5) → kế hoạch đổi chỗ này.

- Phiếu ghi lịch sử ví ở `GET /vi/lich-su`; cửa thật là `GET /vi` (`server/routes/kh/index.js:496`) — kế hoạch dùng `GET /vi`.
- `cong_cu/gia_lap/bat_bien.js:20` giữ BẢN CHÉP `LOAI_TINH_VAO_VI` (phép S3 đòi khớp) — thêm loại ví mới buộc sửa file ngoài Phạm vi → câu X10.

## Câu hỏi
(các điểm cần chủ quán xác nhận nằm ở `ke_hoach.md` mục 12, X1–X14; X10 xin THÊM `cong_cu/gia_lap/bat_bien.js` vào Phạm vi — trả lời khi duyệt kế hoạch)
