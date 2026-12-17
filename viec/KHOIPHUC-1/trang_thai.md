# KHOIPHUC-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KHOIPHUC-1` · cây sạch lúc mở phiên.
- HEAD `40baf83` · FETCH_HEAD `40baf83` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  40baf83 PHIEU: KHOIPHUC-1 — bỏ bat_bien.js khỏi Phạm vi (chỉ gọi)
  5921e58 PHIEU: KHOIPHUC-1 — khôi phục sổ tiền từ file sao lưu vào máy trống (chờ duyệt kế hoạch)
  103cd90 Merge pull request #241 from pos-tuquyduong/viec/LAM-LAI-1
  ```
- Mốc phiếu (commit `PHIEU: KHOIPHUC-1` đầu tiên): `5921e58`.

## Đang ở
Bước 3 xong — `ke_hoach.md` đã viết, agent phụ đã soát. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → dừng, chờ chủ quán trả lời các câu ở `ke_hoach.md` mục 9 và Q6 cuối mục 11.

## Soát kế hoạch
Agent phụ chỉ đọc soát 4 câu (phạm vi · cách ngắn hơn · ca thiếu · đường song song): 10 điểm, đã đưa vào `ke_hoach.md` mục 11 (tệp phải là
sao lưu toàn bộ, việc đang chờ sống lại → Q6, khách đã xoá trên bảng tiền, 6 bài cũ đổi kết quả, chú thích cũ, PIN trước giao dịch).
Không theo một đề xuất: bỏ phép chỉ-đọc `kiemChiDoc` (lý do ở mục 11.9).

## Câu hỏi
Xem `ke_hoach.md` mục 9 (Q1–Q5) và cuối mục 11 (Q6) — mỗi câu có đề xuất của máy, chủ quán chỉ cần xác nhận hoặc chọn phương án khác.

## Phát hiện
- Hai tên "I21" khác nghĩa: `viec/KENH-1/trang_thai.md` gọi I21 là quy tắc đối soát đơn sàn (chờ Q12); phiếu KHOIPHUC-1 gọi I21 là bất biến làm tròn
  (LAM-TRON-1). Trên nhánh này `cong_cu/gia_lap/bat_bien.js` chỉ có I1–I20 (không I10) — LAM-TRON-1 (bước 090) chưa vào main. Chat đặt tên khi ghép.
- `cong_cu/gia_lap/bat_bien.js:101-107` (I6) chưa cộng `pos_orders.san_tra` (đơn sàn) — đã biết ở KENH-1 Q12; với việc này nó thành điều kiện chặn (Q2).
