# TIEN-THUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (23.12.2026)
- Nhánh: `viec/TIEN-THUA-2` · cây sạch · HEAD `87769d3` = FETCH_HEAD `87769d3` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  87769d3 PHIEU: TIEN-THUA-2 — tiền thối không đủ vào ví / mã bill (chủ quán 23.12: trần 50.000đ, hạn 7 ngày)
  bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
  3c49102 PHIEU: KHOP-TIEN-1 — chủ quán trả lời C2 C3 C4 đồng ý, C6 KHOP-TIEN-2 (gộp phần đã làm); C1 C5 hỏi lại
  ```

## Lượt 1 — chỉ đọc + kế hoạch (phiếu: CHỜ DUYỆT KẾ HOẠCH)
- Kế hoạch: `ke_hoach.md`. Dừng chờ chủ quán duyệt.
- Soát kế hoạch bằng agent phụ chỉ đọc (4 câu): bắt 1 file ngoài Phạm vi (`client/src/pages/Settings.jsx` cho thẻ Cài đặt → đổi sang seed khoá, không thẻ),
  5 đường song song sót (tờ dự phòng orders.js, xoá đơn, BanHangMoi dự phòng, tinh.js soDuSauDon, X tính độc lập coKiemDua), 3 đột biến thiếu. Đã ghi vào
  `ke_hoach.md` mục "Soát kế hoạch".
- Người gác chặn `git ls-remote` (GIT-LENH) → chưa rà được nhánh `viec/*` song song (LUAT §9.3) — ghi trong kế hoạch, chat xếp thứ tự gộp.

## Câu hỏi
- Q1–Q8 ở `ke_hoach.md` (mục "Câu hỏi cho chủ quán" + Q5/Q6 sửa lại ở mục "Soát kế hoạch"). Chờ chủ quán duyệt kế hoạch rồi mới viết bài thử / code.

## Phát hiện
- Giả lập quầy (`cong_cu/gia_lap/`, ngoài Phạm vi) không gửi cờ tiền thối → không phủ tính năng mới; đề xuất thêm kịch bản ở việc sau.
- Tiền lẻ làm tròn 'cho' hôm nay: `ghiMaBill` trả null (5 lần trùng) thì đơn vẫn ghi mà không có mã (`orders.js:1268`) — tiền khách không có chìa khoá. Xác
  suất rất nhỏ; không sửa (ngoài việc), tiền thối sẽ rollback ở trường hợp này.
- `npm test` (lượt 1, chỉ đổi file trong `viec/TIEN-THUA-2/`): PASS 243 · FAIL 3 · CẢNH BÁO 2. Ba FAIL đều do kho NÔNG (`git rev-parse --is-shallow-repository`
  = true; `git cat-file -t cbbb809` → không có): `thu_BH2.js` G1 ("bad revision 'cbbb809..HEAD'"), `thu_SAOLUUDEM1.js` B3 ("không đo được"),
  `thu_NDAPI1.js` A2 (so với commit gốc không có). Không do việc này. Trước khi viết code (lượt 2) cần tải đủ lịch sử để bộ kiểm đo được — chat / chủ quán
  quyết cách (người gác chỉ cho `fetch --unshallow` khi hai phía lệch).
