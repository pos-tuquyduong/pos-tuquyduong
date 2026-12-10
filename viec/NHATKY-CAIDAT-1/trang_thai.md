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
(ĐÃ TRẢ LỜI 10.12 — chủ quán đồng ý tất cả đề xuất, xem "Phiên tiếp". Còn lại để đối chiếu:)
Chờ chủ quán duyệt kế hoạch — 3 câu ở `ke_hoach.md` mục 6 (đã có đề xuất):
- Q1 Phạm vi / ngân sách: (a) đề xuất — ghi mọi cửa ở bảng kê (~480 dòng code, vượt ngân sách ~130); (b) chỉ cửa tiền + quyền + PUT /settings (~350).
- Q2 Cửa có "Khôi phục": đề xuất 8 cửa (giá món qua Giá bán và qua Kho › Món, Giờ vàng, hạng, gói nạp tiền, mệnh giá gift card, mẫu voucher, quyền).
- Q3 Giờ vàng khôi phục từng khoá (đề xuất) hay cả 5 khoá cùng lúc.

## Phiên tiếp (10.12.2026) — bước 1 đối chiếu
- Hook mở phiên kéo 8b6f141 → 26c39b2. HEAD 26c39b2 · FETCH_HEAD 26c39b2 (bằng nhau).
- git log --oneline -3:
  - 26c39b2 PHIEU: NHATKY-CAIDAT-1 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - 8b6f141 NHATKY-CAIDAT-1: ke_hoach sửa theo soát kế hoạch + câu hỏi chờ duyệt
  - f2d888c NHATKY-CAIDAT-1: ke_hoach — bảng kê cửa ghi Cài đặt, thiết kế, ca thử (chờ duyệt)
- Chủ quán duyệt: Q1 (a) mọi cửa trong bảng kê · Q2 8 cửa Khôi phục · Q3 Giờ vàng từng khoá. Hạn: cổng ĐẠT trước 18:00 11.12.

## Phiên tiếp (10.12.2026) — bước 4–7 (bài thử, code, kiểm)
- Đã làm (commit trên nhánh): hàm `server/utils/nhatKyCaiDat.js` (boc / ghi CÙNG giao dịch), bước `076_nhat_ky_cai_dat.js`, cửa xem
  `server/routes/nhat-ky-cai-dat.js` (+ GET /:id/khoi-phuc), quyền `xem_nhat_ky_cai_dat` (mặc định tắt; nhân viên KHÔNG BAO GIỜ), nối ~80 cửa ghi
  của bảng kê, 8 cửa Khôi phục (`nk.choKhoiPhuc`), màn `client/src/pages/NhatKyCaiDat/` + nút ở Quản lý › Nhân viên, build `client/dist`.
- Bài thử mới `cong_cu/thu_NHATKYCAIDAT1.js`: gốc 7 đạt · 35 hỏng → đã vá 55 đạt · 0 hỏng. 12 bài cũ sửa — mỗi bài ĐỎ trên gốc (chi tiết + `SỐ CA`:
  `bang_chung_do.txt`).
- Bài thử mới bắt 2 lỗi THẬT của bản vá đầu (đã sửa, có đột biến BV-):
  - tạo khoá trạm in / đặt PIN chủ quán LẦN ĐẦU (chưa có dòng cấu hình) → nhật ký chỉ ghi "thêm mới", mất mục bí mật "đã đổi" → bộ chụp dùng
    `(SELECT 1) LEFT JOIN` (in.js NK_TRAM, membership.js NK_PIN). K4: rà mọi `chupDong … WHERE id = 1` → đúng 2 chỗ này.
  - quyền chưa có dòng trong pos_permissions (thiếu dòng = TẮT — middleware/auth.js:112–118) bật lần đầu → "thêm mới", KHÔNG khôi phục được →
    `nkQuyen` chụp đủ danh sách QUYEN, thiếu dòng = 0 (users.js).

### Đột biến (`python3 viec/NHATKY-CAIDAT-1/dot_bien.py`) — đối chứng xanh 56/56; 31/31 BẮT (28/29 lượt đầu + 3/3 sau khi tách VS-khoi-phuc-bi-mat)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| cửa giá loạt gọi nk.ghi (N1) | BV-boc-gia-loat | T1b |
| PUT /settings gọi nk.ghi | BV-boc-cai-dat | T1b |
| cửa G (Quảng cáo) gọi nk.ghi | VS-bo-cua | T1b |
| ghi nhật ký bằng tx (cùng giao dịch) | VS-ngoai-giao-dich | T1i |
| chỉ ghi mục thật đổi | VS-ghi-khi-khong-doi | T2a |
| JSON gọn (xếp khoá) | VS-json-khong-gon | T3c |
| bí mật chỉ "đã đổi" | VS-lo-bi-mat | T4b |
| cũ / mới đúng chiều | VS-cu-moi-dao | T2b |
| vai trò người đổi | VS-thieu-vai-tro | T2b |
| giờ VN getNow | VS-ghi-luc-utc | T2c |
| giữ 12 tháng | VS-don-12-ngay | T6a |
| màn theo khoá | VS-man-chung | T7a |
| khoá trạm in lần đầu (LEFT JOIN) | BV-tram-left-join | T4a |
| quyền thiếu dòng = 0 | BV-quyen-chua-co-dong | T8c |
| cổng xem checkPermission | VS-xem-bo-quyen | T8a |
| nhân viên không bao giờ xem | VS-xem-nhan-vien | T8b |
| lọc ngày tới 23:59:59 | VS-loc-ngay | T8g |
| nút Khôi phục chỉ chủ quán | VS-khoi-phuc-cho-quan-ly | T8d |
| màn quầy: tiền 25.000 | BV-man-quay-tien | T14a |
| 8 cửa K có choKhoiPhuc | BV-choKhoiPhuc | T1d |
| cửa G không nhận khôi phục | VS-cua-g-nhan-co | T1e |
| ghi khoi_phuc_tu | BV-khoi-phuc-tu | T9c |
| khôi phục đòi PIN | VS-khoi-phuc-khong-pin | T9b |
| khôi phục chỉ chủ quán | VS-khoi-phuc-quan-ly | T9b |
| giá trị trước = "mới" của dòng (409) | VS-bo-kiem-truoc | T9d |
| sau khi ghi: đúng mục về "cũ" | VS-bo-kiem-sau | T11b |
| dòng đúng cửa | VS-khoi-phuc-cua-khac | T11a |
| cũ trống không khôi phục | VS-khoi-phuc-cu-trong | T11d |
| dòng bí mật không khôi phục | VS-khoi-phuc-bi-mat | T11d |
| dòng ảnh không khôi phục | VS-khoi-phuc-anh | T11d |
| máy chủ dựng yêu cầu cửa cũ | BV-yeu-cau-gia-loat | T9a |

### Lệch kế hoạch (ghi lại, không đổi hành vi đã duyệt)
- Yêu cầu khôi phục do MÁY CHỦ dựng (`GET /nhat-ky-cai-dat/:id/khoi-phuc` → { method, url, body } của chính cửa cũ; `nk.yeuCauKhoiPhuc`) thay cho
  `khoiPhuc.js` thuần ở quầy: cửa hạng thẻ / giá loạt cần dữ liệu đang có (cả hạng, khoá SX) — dựng ở máy chủ đọc đúng dữ liệu, quầy chỉ gửi lại
  kèm PIN. Cửa cũ vẫn kiểm hết (quyền, PIN, dòng, giá trị trước / sau).
- T11 kế hoạch: cửa KHÔNG có Khôi phục nhận `khoi_phuc_tu` → bỏ qua trường, lưu như thường (dòng không ghi là khôi phục) — bài thử T11c khoá.
- `giftCard.luuMenhGia` trả `{ id }` (route đọc lại dòng sau khi chốt giao dịch) thay vì dòng.
- Bài cũ tiêm lỗi vào câu ghi ngoài giao dịch (ANHTHE1, LOGOTAI1, BAOMATPOS1/3, KHOCHAM1, P26a) → móc dời sang đường giao dịch (cửa giờ ghi trong
  nk.ghi); BAOMATPOS1 / BAOMATPOS3 thêm ca lỗi ở câu ghi nhật ký (đỏ trên gốc).
- Logo: bộ chụp KHÔNG đọc cột value (ảnh lớn — LOGO-TAI-1) mà đọc `length(value) || ':' || updated_at` → giới hạn: hai lần tải cùng độ dài trong cùng
  một giây chỉ ra một dòng.
- `pos_nhat_ky_cai_dat` thêm vào BACKUP_TABLES (sao lưu có nhật ký) — xem Phát hiện 2.
- Phép quét tĩnh T1 KHÔNG theo hàm phụ (K4 TU-CHAY-6) — hàm phụ ghi qua `q.run` / tx truyền vào liệt kê ở đầu bài thử; câu route cuối file đọc
  tới hết file.

### Ngân sách
- Code (server + client/src): +735 / −235 (ròng ~500) — chủ quán duyệt ~470, vượt ~30 (bộ chụp LEFT JOIN, nkQuyen đủ danh sách, dựng yêu cầu khôi
  phục ở máy chủ). Bài thử: mới ~480 + sửa 12 bài cũ ~60 (ngân sách ~450).

## Phát hiện
1. `server/nd/khoaSaoLuu.js` (khoá sao lưu ND) ghi cấu hình không qua nhật ký — ngoài bảng kê đã duyệt, chưa nối.
2. Khôi phục sao lưu (POST /backup/restore) thay CẢ bảng `pos_nhat_ky_cai_dat` bằng bản trong tệp (có thể mất dòng mới hơn tệp). Nhật ký ghi một dòng
   "Khôi phục sao lưu: đã thay toàn bộ" SAU khi thay. Có nên đưa bảng này vào BANG_KHONG_KHOI_PHUC (giữ nhật ký thật qua khôi phục)? — chủ quán quyết.
