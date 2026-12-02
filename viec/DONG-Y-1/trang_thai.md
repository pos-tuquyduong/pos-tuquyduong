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
Q1–Q2 ở `ke_hoach.md` mục 7 (mỗi câu có đề xuất của máy).

## Phát hiện
- (chưa có)
- Xoá khách (dọn khách thử `server/utils/donThu.js:42–58`, xoá khách trắng `server/routes/registrations.js:36`, khôi phục Excel `pos_customers`) để lại dòng
  `pos_kh_dong_y` mồ côi theo `khach_id` — chủ ý (chủ quán 02.12: giữ dòng đồng ý, chỉ id). id AUTOINCREMENT nên không trỏ sang khách khác.

## Soát kế hoạch (agent phụ, 4 câu)
- Ngoài Phạm vi: không. Ngắn hơn: thiết kế đã tối thiểu. Thiếu: D4, ca chữ hợp đồng v27, T2h (khách cũ cùng giao dịch), danh sách bài KH-*. Song song: lỗi phạm vi
  biến `t` (ReferenceError cho mọi khách mới) + dòng mồ côi khi xoá khách. ĐÃ SỬA hết vào `ke_hoach.md`.
