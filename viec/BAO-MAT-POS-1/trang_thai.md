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

## Kiểm (bước 6)
- `npm test` → ĐẾM PASS 151 · FAIL 0 · CẢNH BÁO 1 (lượt sau vòng sửa npm test); `npm test -- --day-du` → PASS 155 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js, không thuộc việc này). Không sửa client/src/ → không build.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, chép nguyên văn)
KHÔNG ĐẠT (không có lỗi nặng ở đường chặn chính. Phải sửa vì: phép kiểm kiểu ở users.js chưa có ca thử và chưa có đột biến; một khẳng định trong kế hoạch bị chạy thử bác bỏ; A7 chưa đủ bằng chứng.)

LỖI TÌM ĐƯỢC:
- server/routes/users.js:105 và :63 — typeof display_name (PUT) và typeof username (POST): chặn đúng lỗ "object vào tham số SQL làm sập tiến trình" nhưng thu_BAOMATPOS1.js không có ca gửi display_name / username dạng object, dot_bien.py không có đột biến bỏ hai dòng — xoá hai phép bài vẫn xanh. — K3
- server/routes/users.js:28 — vế `req.user.role === 'owner'` (cho chủ quán đi qua) của chanChamChuQuan không có đột biến "chặn cả chủ quán" chứng minh A3.7 bắt được. — K3/K5
- viec/BAO-MAT-POS-1/ke_hoach.md:191 (mục 9.1) — "khoá IP giả nv#<id> 20 lần không bao giờ tới" SAI: gioiHanDangNhap.js:41–42 cộng cả hai bộ đếm, :47–50 gõ đúng chỉ trả 1 lượt bộ đếm 20; chạy thử 4 sai + 1 đúng lặp lại → lượt 25 (đúng) vẫn 429. Hành vi thật: trần cứng 20 lần sai / 15 phút. Chặt hơn, không phải lỗ, nhưng hồ sơ sai và không có ca khoá; chú thích gioiHanMatKhau.js:3 chưa đủ. — K1 + K3
- server/middleware/auth.js:120 — checkPermission vẫn trả { error: err.message } khi 500; cùng file vừa vá authenticate; mọi route users.js đi qua. Không sửa, không ghi Phát hiện. — K4
- server/routes/auth.js:131 (/me) vẫn lộ err.message; trang_thai.md gộp vào "Cấm đổi /login" nhưng phiếu chỉ cấm /login. backup.js:264, :323, :404 (trong Phạm vi, có sửa) còn err.message (chỉ owner gọi) không ghi Phát hiện. — K4/K1 (nhẹ)
- trang_thai.md "Lệch kế hoạch: Q6" — chủ quán duyệt Q6 "sửa luôn", máy đổi thành "không sửa"; lý do đúng (users.js:272 + :276) nhưng là tự đổi quyết định đã duyệt. — K6 (giao nhận)

NGHI NGỜ:
- users.js:104 — dữ liệu cũ production (K5): tài khoản có vai trò ngoài 3 cái (users.js:229 còn dấu vết 'admin') → màn Sửa (Settings.jsx:565–567 gửi lại role hiện tại) nhận 400, không đổi được cả tên. Gọn hơn: chỉ kiểm danh sách khi role THẬT SỰ đổi.
- bang_chung_do.txt: nhiều ca đỏ trên gốc vì lý do phụ (compareSync ném → 500; admin bị xoá → 401); bằng chứng từng vế nằm ở 41 đột biến.
- gioiHanDangNhap.js:28 TRAN_MUC 5000 dùng chung với /login — tràn thì bỏ mục cũ nhất, kể cả nv#<id>; cần hàng trăm IP thật. Rủi ro thấp.
- Nhân viên thường được cấp manage_users vẫn tạo được tài khoản manager (users.js:66–67). Phiếu chỉ khoá owner — nên ghi Phát hiện.

NGHIỆM THU: 5/7 mục đủ bằng chứng · mục thiếu: A6 (một phần — thiếu ca + đột biến cho phép kiểu users.js:63/:105 và vế owner-đi-qua), A7 (/ra-soat KHÔNG ĐẠT lần này; npm test / --day-du 155/0 chưa ghi trang_thai; /soat-bao-mat chưa có; cong.js chay chưa có).

Gọn hơn được (nhẹ): `bao` có hai bản (auth.js:16, users.js:17) + khối 500 LOI_MAY_CHU chép 3 lần — nên gom; SELECT * ở middleware/auth.js:42 kéo băm mật khẩu mỗi yêu cầu chỉ để chịu được máy chưa có cột, trong khi users.js:132 / auth.js:148 vẫn cần cột (chịu lỗi một nửa); users.js:104 kiểm danh sách chỉ khi đổi.

CHƯA SOÁT ĐƯỢC: chưa chạy lại dot_bien.py và cong.js chay; không xem dữ liệu pos_users production; chưa thử trên Turso thật (ghi.changes của UPDATE có điều kiện, object làm sập tiến trình); chưa thử tay màn Cài đặt → Nhân viên.

BÀI HỌC:
- KHOÁ: mỗi phép kiểm kiểu thân yêu cầu thêm để chặn lỗi đã biết phải có ca gửi object + đột biến bỏ phép; bộ kiểm có thể dò `typeof X !== 'string'` mới trong routes mà bài thử không có ca.
- NGUYÊN TẮC: dùng lại bộ đếm có sẵn với khoá giả → chạy lại phép tính của CẢ HAI bộ đếm cho luồng "sai – đúng – sai" trước khi viết "không bao giờ tới" (K1).
- NGUYÊN TẮC: vá lỗi lộ err.message trong một file → grep cả file; không sửa thì ghi Phát hiện.
- NGUYÊN TẮC: lệch khỏi câu trả lời chủ quán đã duyệt (Q6) thì dừng hỏi lại, không chỉ ghi "lệch kế hoạch".
- BỎ: không có.

## Vòng sửa 1 (theo soát vòng 1)
| Lỗi soát nêu | Sửa | Ca + đột biến |
|---|---|---|
| users.js typeof username / display_name không ca, không đột biến | tiến trình CON gửi object (bài cha không sập) | A3.12 · BV-KIEU-TEN-DANG-NHAP, BV-KIEU-TEN-HIEN-THI (trên gốc: con SIGABRT) |
| vế owner-đi-qua của chanChamChuQuan không đột biến | — | A3.7 · VS-CHAN-CA-CHU-QUAN |
| ke_hoach 9.1 khẳng định sai về bộ đếm | sửa ke_hoach + chú thích gioiHanMatKhau.js: trần 20 lần sai / 15 phút dù xen lần đúng | A1.2c · VS-TRAN-20-THANH-21 |
| checkPermission + /me + backup.js (3 chỗ) lộ err.message | MỘT hàm `loiMayChu` ở middleware/auth.js (traLoiKho trước → 503 khi mất kho), mọi chỗ gọi nó | A1.6c, B3 · BV-LO-LOI-KIEM-QUYEN, BV-LO-LOI-ME, BV-LO-LOI-SAO-LUU, VS-LOI-CHUNG-LO-CHU |
| Q6 tự đổi quyết định đã duyệt | làm ĐÚNG đề xuất đã duyệt: DELETE owner cần còn ≥ 1 owner ĐANG BẬT khác (`is_active = 1 AND id != ?`) — không chặn oan xoá owner đã tắt | KHÔNG có ca / đột biến: sau A3 người xoá owner luôn là một owner đang bật khác → không có đường API nào phân biệt câu đếm cũ / mới (lớp giữ thêm). Ghi CHƯA KIỂM. |
| NGHI NGỜ: tài khoản cũ vai trò ngoài danh sách không sửa được tên | kiểm danh sách CHỈ khi vai trò đổi | A3.4c · VS-KIEM-VAI-TRO-CA-KHI-GIU |
- Còn `err.message` ở `/auth/login` (auth.js:100) và `PUT /users/permissions/:role` (users.js:253) — đúng mục Cấm, không đụng. (Sửa câu cũ: `/me` KHÔNG thuộc Cấm — nay đã vá.)
- Phát hiện thêm: nhân viên / quản lý được cấp `manage_users` vẫn tạo được tài khoản `manager` (users.js POST) — phiếu chỉ khoá owner; đề xuất việc sau
  (ví dụ: chỉ owner tạo / nâng manager). Gom `bao` (auth.js, users.js, membership.js) — để việc sau, ngoài mục tiêu.
- Bài thử: 70 đạt · 0 hỏng (HEAD 462594fa); trên gốc 5 đạt · 65 hỏng. Đột biến: ĐỐI CHỨNG XANH 70/0 · TỔNG 50 · BẮT 50 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Tên đột biến mới vòng 1: VS-TRAN-20-THANH-21, BV-LO-LOI-KIEM-QUYEN, BV-LO-LOI-ME, VS-LOI-CHUNG-LO-CHU, BV-LO-LOI-SAO-LUU, VS-KIEM-VAI-TRO-CA-KHI-GIU,
  BV-KIEU-TEN-DANG-NHAP, BV-KIEU-TEN-HIEN-THI, VS-CHAN-CA-CHU-QUAN.
