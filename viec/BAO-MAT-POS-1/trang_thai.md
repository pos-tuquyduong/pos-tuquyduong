# BAO-MAT-POS-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: `viec/BAO-MAT-POS-1`; cây sạch; HEAD `b8a9cbd` = FETCH_HEAD `b8a9cbd` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `b8a9cbd PHIEU: BAO-MAT-POS-1 — doi mat khau / PIN chu quan co gioi han lan sai, chan nang quyen owner qua manage_users, doi mat khau thi phien cu het hieu luc (Opus, bao mat, cho duyet ke hoach) — chat ban 44`
  - `e0a7d96 Merge pull request #128 from pos-tuquyduong/viec/GON-MENU-2`
  - `0dfdf67 GON-MENU-2: chat ban 44 ghep lai sau #127, HEAD DA KIEM d1228c5d`

## Bước 2–3 — đọc code, kế hoạch
- Đã đọc: auth.js, users.js, middleware/auth.js, pinChuQuan.js, gioiHanDangNhap.js, membership.js (pin-chu-quan), backup.js (pos_users), nang_cap/038 + chay.js,
  client api.js (mã 401 phiên chết), Settings.jsx (màn nhân viên), thu_DANGNHAP2.js (khuôn bài thử).
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → DỪNG sau bước 3, chưa sửa code, chưa viết bài thử.
- Agent phụ soát kế hoạch (4 câu): không ra ngoài phạm vi; đã nhận 5 điểm → `ke_hoach.md` mục 9.
- Phiên mở từ kho nông → bộ kiểm đỏ oan 3 bài (git `bad revision`); đã `git fetch --unshallow` (chỉ tải lịch sử).
- Người gác chặn 1 lệnh grep có chữ khoá bí mật (B-BIMAT-CHU) — chuyển sang công cụ Grep, không lách.

## Câu hỏi
Chờ chủ quán duyệt kế hoạch + trả lời Q1–Q6 ở `ke_hoach.md` mục 7 và Q7 ở mục 9 (mỗi câu đã có đề xuất — chỉ cần xác nhận).

## Phát hiện
- Vé `/admin` App KH (`server/nd/xacThuc.js:32`) không hết khi đổi / đặt lại mật khẩu POS — ngoài phạm vi (Cấm đụng /api/nd).
- `users.js:87` coi "tắt owner" chỉ khi `is_active === false` → gửi `is_active: 0` tắt được owner CUỐI (đưa vào A3, "giữ luật cũ").
- `users.js:253` DELETE đếm owner cả đã tắt (khác :89) → Q6.
- Quản lý vẫn thấy lựa chọn "Owner" ở `Settings.jsx:1737` — Q5.
