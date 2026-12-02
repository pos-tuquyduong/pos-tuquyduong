# DONG-Y-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: `viec/DONG-Y-1`; cây sạch (không dòng sửa dở).
- `git rev-parse --short HEAD FETCH_HEAD`: HEAD `4ae8379` · FETCH_HEAD `4ae8379` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  4ae8379 PHIEU: DONG-Y-1 — ghi khach dong y Chinh sach rieng tu khi dang ky App (bang chi them dong + dong_y_chinh_sach / dong_y_phien_ban / POST /toi/dong-y) (Opus, cho duyet ke hoach) — chu quan dong y 02.12 17:27 — chat ban 45
  9d63f72 Merge pull request #131 from pos-tuquyduong/viec/GIAO-DIEN-5
  28b2214 GIAO-DIEN-5: chep lai SO CA thu_GIAODIEN2 (107 → 109) sau ghep main — cong chay PR #131 do A16, khong doi code — chat ban 44
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, LUAT_XAY_APP.md, KHUON_LOI.md và code thật (danh sách file + dòng trong `ke_hoach.md` mục 1).
- Ba thư phiếu dẫn (`claude/TRA_LOI_POS_02122026c.md`, `…b.md`, `claude/YEU_CAU_*_02122026.md`) KHÔNG có trong kho (thư mục `claude/` không tồn tại) —
  kế hoạch bám đúng tên trong phiếu (`dong_y_chinh_sach`, `dong_y_phien_ban`, `POST /toi/dong-y` `{ phien_ban }`, `YEU_CAU_KHONG_HOP_LE`, `CHUA_DONG_Y`).
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở bước 3.

## Câu hỏi
Q1–Q2 (`ke_hoach.md` mục 7): chủ quán ĐÃ TRẢ LỜI 02.12 19:15 (phiếu, commit 6b59a859) — Q1 một luật "chỉ ghi khi lớn hơn" cho cả ba cửa · Q2 không
trigger. Không còn câu hỏi mở.

## Phát hiện
- Xoá khách (dọn khách thử `server/utils/donThu.js:42–58`, xoá khách trắng `server/routes/registrations.js:36`, khôi phục Excel `pos_customers`) để lại dòng
  `pos_kh_dong_y` mồ côi theo `khach_id` — chủ ý (chủ quán 02.12: giữ dòng đồng ý, chỉ id). id AUTOINCREMENT nên không trỏ sang khách khác.

## Soát kế hoạch (agent phụ, 4 câu)
- Ngoài Phạm vi: không. Ngắn hơn: thiết kế đã tối thiểu. Thiếu: D4, ca chữ hợp đồng v27, T2h (khách cũ cùng giao dịch), danh sách bài KH-*. Song song: lỗi phạm vi
  biến `t` (ReferenceError cho mọi khách mới) + dòng mồ côi khi xoá khách. ĐÃ SỬA hết vào `ke_hoach.md`.

## Bước 4–6 (làm tiếp sau khi duyệt, 02.12.2026)
- Kéo nhánh: 51a73897 → 6b59a859 (hook mở phiên). Bài thử viết TRƯỚC: `cong_cu/thu_DONGY1.js` (c6026c30) — trên gốc 4 đạt · 31 hỏng.
- Bằng chứng đỏ + `SỐ CA`: `bang_chung_do.txt` (4 bài: thu_DONGY1 35 · thu_HOPDONG_KH 128 · thu_KH1 157 · thu_ANHMON2 26 — cả 3 bài cũ sửa đều ĐỎ trên gốc →
  bài sửa thường LUAT §6.8, không cần `## Bài thử cũ sửa`).
- Code: `server/nang_cap/048_dong_y_chinh_sach.js` (17 dòng) · `server/utils/dongY.js` (31) · `server/utils/maKhach.js` (+9) · `server/routes/kh/index.js` (+16) ·
  `server/routes/backup.js` (+2) ≈ 75 dòng (ngân sách ~120). `HOP_DONG_API_KH.md` v27 TẠM. `kiem_tra_truoc_khi_giao.js` +1 dòng đăng ký bài.
- `npm test -- --day-du`: PASS 157 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn trước việc này). Không đụng `client/src` → không build.
- Bộ kiểm bắt ĐÚNG (K8): `thu_KHO1` B7 — chú thích bước 048 có chữ câu xoá viết thẳng → viết lại chú thích (952ce38e), không đụng phép kiểm.
- K3: bản đầu T4c (10 lần gửi song song) KHÔNG lộ được khe đua — kho thử cục bộ chạy yêu cầu nối nhau, đột biến "đọc rồi mới ghi" SỐNG. Thêm RÀO tất định
  (10 câu đọc MAX cùng chờ rồi mới chạy, 21dc3be7) → đột biến BẮT 3/3 lần chạy riêng.

### Chỗ vá → đột biến (`python3 viec/DONG-Y-1/dot_bien.py` — ĐỐI CHỨNG xanh 35 · 0; 16/16 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| maKhach.js ghi `dang_ky` / `dang_nhap` trong giao dịch | BV-GHI-DANG-KY · VS-NGOAI-GIAO-DICH · VS-NGUON-DANG-KY | T2a · T2g · T3a |
| maKhach.js kiểm kiểu cùng chỗ XUNG_HO_SAI | BV-KIEM-KIEU · VS-KIEM-SAU-LUOT | T2c |
| dongY.js `chuanPhienBan` | VS-NHAN-CHUOI | T2c |
| dongY.js điều kiện "lớn hơn" trong câu INSERT | BV-CHAN-NHO-HON · VS-CHONG-GHI-DOI · VS-DOC-ROI-GHI | T3a · T3a · T4c |
| sổ chỉ-thêm (một nơi ghi) | VS-UPDATE-BANG · VS-DELETE-BANG | T1b |
| index.js POST /toi/dong-y khách từ token | VS-KHACH-TU-THAN | T4e |
| index.js /toi `dong_y_phien_ban`, hoSo không đổi | BV-TOI · VS-HOSO-CO-TRUONG | T2a · T5a |
| backup.js BACKUP_TABLES + BANG_KHONG_KHOI_PHUC | BV-SAO-LUU-XUAT · BV-SAO-LUU-KHOI-PHUC | T6a |

Tên đột biến: BV-GHI-DANG-KY, VS-NGOAI-GIAO-DICH, BV-KIEM-KIEU, VS-KIEM-SAU-LUOT, VS-NGUON-DANG-KY, VS-NHAN-CHUOI, BV-CHAN-NHO-HON, VS-CHONG-GHI-DOI,
VS-DOC-ROI-GHI, VS-UPDATE-BANG, VS-DELETE-BANG, VS-KHACH-TU-THAN, BV-TOI, VS-HOSO-CO-TRUONG, BV-SAO-LUU-KHOI-PHUC, BV-SAO-LUU-XUAT.
