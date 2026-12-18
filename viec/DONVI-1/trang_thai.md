# DONVI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/DONVI-1`; cây sạch (không dòng đã theo dõi đang sửa).
- `git fetch origin viec/DONVI-1` xong. HEAD = `4a3da5f` · FETCH_HEAD = `4a3da5f` (bằng nhau → không kéo).
- `git log --oneline -3`:
  ```
  4a3da5f PHIEU: DONVI-1 — nhiều hộ kinh doanh, tự đổi hộ theo khung giờ (chờ duyệt kế hoạch)
  2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗
  ```
- Có commit `PHIEU: DONVI-1` (4a3da5f).

## Tiến độ
- 18.12.2026: bước 2 (đọc) + bước 3 (kế hoạch) xong → `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.
  Agent phụ chỉ đọc đã soát kế hoạch theo 4 câu; các điểm nó nêu đã sửa vào `ke_hoach.md` (mục 9).
  Chưa sửa code, chưa viết bài thử.

## Câu hỏi
Các câu cần chủ quán chốt nằm ở `ke_hoach.md` mục **"Câu hỏi cho chủ quán"** (Q1–Q12, mỗi câu có đề xuất của máy — chỉ cần xác nhận
hoặc chọn khác). Cần trả lời TRƯỚC khi máy làm phần tương ứng (Q1–Q6 cho 1a, Q7–Q9 cho 1b, Q10–Q12 cho 1c).

## Phát hiện
- Hai chỗ đọc `store_name` NGOÀI đường hoá đơn đơn hàng: `server/utils/hangDoiIn.js` hàm `duLieuGift` (tên quán trên tờ in gift card) và
  `server/utils/giaoHang.js:645` (tên điểm lấy hàng gửi Ahamove). Kế hoạch giữ tên thương hiệu chung ở hai chỗ này (không theo hộ) — ghi để
  người soát khỏi tưởng sót (K4).
