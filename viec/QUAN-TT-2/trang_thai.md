# QUAN-TT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD c234571 · FETCH_HEAD c234571 (bằng nhau — không kéo).
- git log --oneline -3:
  - c234571 PHIEU: QUAN-TT-2 — thông tin pháp lý hộ kinh doanh trong Thông tin quán (chân trang web)
  - af67ebd Merge pull request #203 from pos-tuquyduong/viec/CHU-KHACH-1
  - ea1f8f3 PHIEU: CHU-KHACH-1 — chat bàn 49 ghép main 57c0a7d5, HEAD ĐÃ KIỂM 448e20ca

## Quyết định trong phạm vi phiếu
- Khoá đúng theo phiếu K2 (`store_ten_ho_kd`, `store_so_dkhkd`, `store_ngay_cap_dkhkd`, `store_noi_cap_dkhkd`, `store_ma_so_thue`, `store_nguoi_dai_dien`); trường App đúng tên phiếu.
- Trần: tên hộ KD 150 · số GCN 50 · ngày cấp 30 · nơi cấp 150 · người đại diện 100 (theo phiếu); MST không trần riêng — mẫu `MAU_MST_QUAN`
  `/^(\d{10}|\d{12}|\d{10}-\d{3})$/` (hằng có tên, `server/utils/thongTinQuan.js`) giới hạn độ dài. Khoảng trắng hai đầu cắt trước khi kiểm (như mọi ô).
- Mã lỗi mới `MST_SAI` chỉ ở `PUT /api/pos/settings` (không thuộc `/api/kh` → không thêm vào `ma_loi` hợp đồng).
- Màn: O_QUAN thêm cờ `phapLy`; màn vẽ ô thường → tiêu đề nhỏ "Thông tin pháp lý (hiện ở chân trang web)" → 6 ô pháp lý. Cột hoá đơn của 6 ô ghi "—"
  (phiếu: không in MST / số ĐKHKD lên hoá đơn). Không thêm chữ gợi ý (placeholder) — phiếu không đòi (agent soát kế hoạch nêu).
- Hợp đồng: PHIEN_BAN 46 (TẠM — chat đánh lại lúc gộp).
- Soát kế hoạch (agent phụ, chỉ đọc): (1) không ra ngoài Phạm vi; (2) cách ngắn hơn: bỏ `goiY` → đã bỏ; (3) H5 / phần lưu của H1 xanh cả trên gốc
  (PUT vốn ghi mọi khoá lạ) — giữ làm ca K5 "phải KHÔNG bị chặn", ca đỏ là H1 (cắt khoảng trắng), H3, H4, H6, B4b, B5, G; E6 chỉ cấm `MAU_MST` (không cấm
  hoSoKhach — đã dùng cho email); (4) SÓT `cong_cu/thu_ANHAPP1.js` B4j khoá đúng 7 khoá `/quan` → đã sửa dòng danh sách (§6.7).

## Sự cố trong lúc làm
- Người gác chặn `for` / `until` trong bash (B-CHUONGTRINH), chạy bài thử chưa commit có cụm bí mật của bài (B-BIMAT-CHU), và heredoc Python ghi
  `trang_thai.md` có chữ đó (B-BIMAT-CHU) → chạy từng bài một, commit bài thử trước khi chạy, ghi hồ sơ bằng công cụ Edit.
- Bài mới đỏ oan 2 ca sau khi vá (K2, truy nguyên trước): H3 so "người đại diện giữ nguyên" với DU nhưng H1 vừa đổi nó → đặt lại DU trước H3
  (82c34c6); E6 khớp chữ `MAU_MST` trong CHÚ THÍCH code → đổi lời chú thích (phép giữ nguyên).

## Phát hiện (không sửa — ngoài Phạm vi / ngoài mục tiêu)
- `server/database.js:1177` gieo khoá `store_tax_id` = '' nhưng không chỗ nào đọc (grep `store_tax_id` trong server/ + client/src chỉ thấy dòng gieo).
  Phiếu chốt khoá `store_ma_so_thue` → dùng khoá phiếu; khoá cũ để nguyên (database.js ngoài Phạm vi). Dọn ở việc sau.
