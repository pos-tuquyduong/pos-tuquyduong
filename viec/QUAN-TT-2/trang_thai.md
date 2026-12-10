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

## Kiểm (bước 6)
- `npm test -- --day-du` ở d5e707a: lần 1 FAIL 3 (thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 — "git lỗi: bad revision" vì kho NÔNG); `git fetch --unshallow`
  (chỉ tải lịch sử) rồi chạy lại: **PASS 218 · FAIL 0 · CẢNH BÁO 1**.
- Build client: `(cd client && npm run build)` → dist mới commit d5e707a; `--day-du` so băm dist ↔ src đạt.

## Chỗ vá → đột biến (dot_bien.py — 22 đột biến)
Lệnh: `python3 viec/QUAN-TT-2/dot_bien.py` ở HEAD fcf1fb8 (code = d5e707a). ĐỐI CHỨNG: XANH (thu_ANHAPP1 88/0 · thu_HOPDONG_KH 188/0 · thu_QUANTT1 191/0).
**TỔNG 22 đột biến · BẮT 22 · SỐNG 0 · HỎNG 0 · LẠC 0.**

| Chỗ vá | Đột biến |
|---|---|
| server/utils/thongTinQuan.js — KHOA_QUAN thêm 6 khoá (K2) | BV-QUANTT2-KHOA-NGUOI-DAI-DIEN · BV-QUANTT2-KHOA-NGUOI-DAI-DIEN-ANHAPP1 |
| server/utils/thongTinQuan.js — MAU_MST_QUAN + MST_SAI (K1) | BV-QUANTT2-MST · VS-QUANTT2-MST-NOI · VS-QUANTT2-MST-CHI-NHANH-NOI · VS-QUANTT2-MST-BO-NEO · VS-QUANTT2-MST-KHONG-RONG · VS-QUANTT2-MST-CHU-GO · VS-QUANTT2-MST-MAU-KHACH |
| server/utils/thongTinQuan.js — TRAN_QUAN / TEN_O ô mới (K1) | BV-QUANTT2-TRAN-NOI-CAP · VS-QUANTT2-TRAN-LECH · BV-QUANTT2-TEN-O |
| server/utils/thongTinQuan.js — tích web trường mới (choWeb + kiểm cờ, K2) | BV-QUANTT2-AN-WEB-MOI · VS-QUANTT2-CO-WEB-MOI-TU-CHOI |
| client/src/utils/thongTinQuan.js — O_QUAN 6 ô (K1, K2) | BV-QUANTT2-QUAY-O · VS-QUANTT2-QUAY-KHOA-SAI |
| client/src/pages/CaiDat/ThongTinQuan.jsx — tích web + tiêu đề nhỏ (K1) | BV-QUANTT2-TICH-WEB-MOI · BV-QUANTT2-TIEU-DE · VS-QUANTT2-TIEU-DE-SAI-CHO |
| HOP_DONG_API_KH.md — v46 (K3) | BV-QUANTT2-HD-MAY-DOC · BV-QUANTT2-HD-PHIEN-BAN · BV-QUANTT2-HD-GHI-CHU |

## Sự cố trong lúc làm
- Người gác chặn `for` / `until` trong bash (B-CHUONGTRINH), chạy bài thử chưa commit có cụm bí mật của bài (B-BIMAT-CHU), và heredoc Python ghi
  `trang_thai.md` có chữ đó (B-BIMAT-CHU) → chạy từng bài một, commit bài thử trước khi chạy, ghi hồ sơ bằng công cụ Edit.
- Bài mới đỏ oan 2 ca sau khi vá (K2, truy nguyên trước): H3 so "người đại diện giữ nguyên" với DU nhưng H1 vừa đổi nó → đặt lại DU trước H3
  (82c34c6); E6 khớp chữ `MAU_MST` trong CHÚ THÍCH code → đổi lời chú thích (phép giữ nguyên).

## Phát hiện (không sửa — ngoài Phạm vi / ngoài mục tiêu)
- `server/database.js:1177` gieo khoá `store_tax_id` = '' nhưng không chỗ nào đọc (grep `store_tax_id` trong server/ + client/src chỉ thấy dòng gieo).
  Phiếu chốt khoá `store_ma_so_thue` → dùng khoá phiếu; khoá cũ để nguyên (database.js ngoài Phạm vi). Dọn ở việc sau.
