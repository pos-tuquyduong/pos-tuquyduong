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
- **Gửi object vào tham số câu SQL làm sập CẢ tiến trình máy chủ** (thư viện CSDL panic — thấy khi đột biến bỏ kiểm vai trò). Mọi route ghi thẳng
  giá trị thân yêu cầu vào câu SQL mà không kiểm kiểu là một lối làm sập quầy (từ chối dịch vụ). Đề xuất việc sau: rà route nhận thân JSON đưa thẳng
  vào `run`/`query` (hoặc kiểm kiểu một chỗ trong database.js). Chưa rà — ngoài phạm vi.
- `PUT /users/permissions/:role` (Cấm đụng — KHO-SUA-LOAT-1 B4) vẫn trả `err.message` khi 500; `/auth/login` và `/auth/me` cũng còn `err.message` (Cấm đổi /login).
- `server/routes/membership.js:66–67` (ngoài phạm vi): 500 cửa PIN chủ quán trả `err.message`.
- Khôi phục tệp sao lưu: file trước bước 044 không mang phien_so — nay trang nhân viên bỏ qua hẳn nên không còn ảnh hưởng.

## Làm tiếp (02.12.2026) — chủ quán đồng ý Q1–Q7 theo đề xuất
- Bước 1: nhánh `viec/BAO-MAT-POS-1`, cây sạch, HEAD `ece50e79` = FETCH_HEAD `ece50e79` (không kéo). Log: `ece50e79 BAO-MAT-POS-1: ke hoach + trang thai, cho chu quan duyet (Q1-Q7)` ·
  `b8a9cbde PHIEU: BAO-MAT-POS-1 — …` · `e0a7d965 Merge pull request #128 from pos-tuquyduong/viec/GON-MENU-2`.
- Bài thử `cong_cu/thu_BAOMATPOS1.js` viết TRƯỚC, đỏ trên gốc (5 đạt · 60 hỏng) — `bang_chung_do.txt`. Trên code đã vá 65 đạt · 0 hỏng.
- Lệch kế hoạch (ghi rõ):
  - **Q7 — cách "không khôi phục"**: kế hoạch ghi "đưa pos_users vào danh sách chặn (400)". `npm test` đỏ 3 bài (SAOLUU2 F1, KHO1 J3/J5/J6): chặn cả
    tệp làm hỏng khôi phục tệp toàn bộ cho MỌI trang khác. Đổi sang **bỏ qua trang nhân viên** (`NHAN_VIEN_KHONG_KHOI_PHUC`, cùng khuôn bỏ qua
    pos_nang_cap) ở `lapKeHoachBoKhoa` — vẫn đúng ý Q7 (trang nhân viên không khôi phục bằng tệp, tệp không mang băm mật khẩu).
  - **Q6**: không đổi câu đếm owner ở DELETE. Sau A3, chỉ owner xoá được owner, và owner không tự xoá mình → người xoá luôn là một owner đang bật
    còn lại → lỗ "xoá owner bật cuối khi còn owner tắt" không còn đường đi (ca A3.3c: quản lý xoá admin khi còn chuTat → 403). Đổi câu đếm sang
    `is_active = 1` lại chặn oan "owner xoá owner ĐÃ TẮT khi chỉ còn mình bật" (K5) → không làm.
  - Lỗi 500 mới (`LOI_MAY_CHU`) gọi `traLoiKho` TRƯỚC (KETNOI1 C2e đỏ: lỗi mạng kho phải ra 503 KHO_MAT_KET_NOI).
  - Bước 044 bỏ qua kho không có bảng pos_users (KHAPI3 C4b, KHO2a E6b — kho thử toàn bảng kho), khuôn 038.
  - `thu_NDAPI1.js` đổi vì hành vi chủ quán duyệt (Q2: tắt / bật → vé quầy cũ hết): J4 ký vé quản lý theo phien_so; THÊM F4c đỏ trên gốc (LUAT §6.8–6.9).

## Chỗ vá → đột biến (`viec/BAO-MAT-POS-1/dot_bien.py`, 41 đột biến — đối chứng XANH 65/0, BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| gioiHanMatKhau: giữ lượt trước khi so | BV-GIU-LUOT (A1.1b), VS-GIU-SAU-SO (A1.1c) |
| ngưỡng 5 / 15 phút (dùng lại gioiHanDangNhap) | VS-NGUONG-6 (A1.1b), VS-HET-HAN-16 (A1.3b) |
| đúng thì xoá đếm | BV-DAT-LAI-DEM (A1.2b) |
| khoá theo tài khoản `nv#<id>` | VS-DEM-CHUNG-MOI-NGUOI (A1.8) |
| kiểm kiểu mật khẩu cũ (auth.js) / mới (kiemMatKhauMoi) | BV-KIEU-CHUOI-CU (A1.5), BV-KIEU-CHUOI-MOI (A1.5c) |
| 6 ký tự – 72 byte | VS-72-KY-TU (A1.5d), VS-TOI-THIEU-7 (A1.5f) |
| 500 không lộ chữ (auth.js / middleware / users.js) | BV-LO-LOI-DOI-MK (A1.6), BV-LO-LOI-XAC-THUC (A1.6b), BV-LO-LOI-USERS (A3.9) |
| PIN chủ quán dùng chung bộ đếm | BV-PIN-DEM-RIENG (A2.1) |
| chanChamChuQuan ở 4 route | BV-CHI-CHU-QUAN-TAO (A3.1), BV-CHI-CHU-QUAN-SUA (A3.2b), BV-CHI-CHU-QUAN-DAT-LAI (A3.3), BV-CHI-CHU-QUAN-XOA (A3.3c) |
| điều kiện hai vế của chanChamChuQuan | VS-CHI-XET-DICH (A3.1), VS-CHI-XET-VAI-TRO-MOI (A3.2c) |
| vai trò đúng danh sách | BV-VAI-TRO-LA-TAO (A3.4), BV-VAI-TRO-LA-SUA (A3.4b) |
| không tự đổi vai trò (chỉ khi ĐỔI) | BV-TU-DOI-VAI-TRO (A3.5), VS-TU-DOI-CHAN-CA-GIU-NGUYEN (A3.5b) |
| owner cuối: is_active 0 / "0" | BV-OWNER-CUOI-SO-0 (A3.8), VS-CHUOI-0-LA-BAT (A3.8) |
| bcrypt async ở users.js | VS-BAM-DONG-BO (A3.6) |
| middleware so pv | BV-SO-PHIEN (A4.1), VS-PV-THIEU-LA-LOI (A4.5), VS-CHON-COT (A4.6) |
| ký pv khi đăng nhập / đổi mật khẩu | BV-KY-PV (A4.1b), BV-TANG-DOI-MK (A4.1) |
| tăng phiên: đặt lại / đổi vai trò / tắt-bật / chỉ khi đổi | BV-TANG-DAT-LAI (A4.2), BV-TANG-VAI-TRO (A4.3), BV-TANG-TAT-BAT (A4.3b), VS-TANG-MOI-LAN-SUA (A4.4) |
| ghi có điều kiện phien_so (đua với đặt lại) | BV-GHI-CO-DIEU-KIEN (A4.10), VS-PV-SAU-GHI (A4.10) |
| sao lưu không mang băm / trang nhân viên bỏ qua | BV-XUAT-BAM-MAT-KHAU (B1), BV-KHOI-PHUC-NHAN-VIEN (B2) |
| nối bộ kiểm | BV-NOI-BO-KIEM (I1) |

Lần chạy đầu BV-VAI-TRO-LA-TAO = LẠC (bài sập): ca vai trò kiểu object rơi xuống câu INSERT làm thư viện CSDL **sập cả tiến trình**. Bỏ ca object
khỏi A3.4 (bài sập không đếm là bắt), chạy lại riêng BV-VAI-TRO-LA-TAO / BV-VAI-TRO-LA-SUA → BẮT 2/2.
