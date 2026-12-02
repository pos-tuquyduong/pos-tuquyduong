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

## Soát độc lập — vòng 2 (/ra-soat, chép nguyên văn)
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không ra ngoài Phạm vi, không đụng file Cấm. Đường chặn chính A1–A4 đúng, các lỗi vòng 1 đã sửa đúng, chỉ còn đúng một vế cùng khuôn với lỗi vòng 1 chưa có ca thử)

Đã kiểm lại 6 lỗi vòng 1: users.js:58 / :99 kiểm kiểu → ca A3.12 (tiến trình con), BV-KIEU-TEN-HIEN-THI chạy lại BẮT; vế chủ quán đi qua (users.js:23) → VS-CHAN-CA-CHU-QUAN BẮT ở A3.7;
trần 20 lần sai: chú thích gioiHanMatKhau.js:4–5 + ke_hoach 9.1 đúng với gioiHanDangNhap.js:39–50, ca A1.2c + VS-TRAN-20-THANH-21; loiMayChu (middleware/auth.js:26–30) gọi traLoiKho trước,
dùng ở middleware :94 :128, auth.js:131, backup.js:264/:323/:404, mọi route users.js trừ :253 (Cấm), VS-LOI-CHUNG-LO-CHU BẮT; Q6 DELETE users.js:278–281 đúng đề xuất, không đi tới được,
đã ghi CHƯA KIỂM; kiểm vai trò chỉ khi đổi users.js:107–110, ca A3.4c. Chạy lại: thu_BAOMATPOS1 70/0; dot_bien 3 tên BẮT 3/3.

LỖI TÌM ĐƯỢC:
- server/routes/users.js:77 — POST ghi display_name chỉ khi là chữ (`(typeof display_name === 'string' && display_name) || username`) — phép chặn object rơi xuống SQL (thử thẳng @libsql/client với {x:1} → panic, thoát 134). Bài thử không có ca POST display_name object; đột biến tay `display_name || username` → 70/0 SỐNG. Bảng "Vòng sửa 1" ghi như đã phủ hết. — K3 + K4 (NHẸ). Sửa: thêm vào tiến trình con POST display_name {x:1} mong 201 + không sập, đột biến BV-KIEU-TEN-HIEN-THI-TAO.
- cong_cu/thu_BAOMATPOS1.js:430–431 (A3.8b "hạ owner cuối → bị từ chối") — admin tự hạ mình bị chặn ở users.js:111 (KHONG_TU_DOI_VAI_TRO) trước luật owner cuối :116; ca chỉ kiểm status >= 400. Tên một đằng, kiểm một nẻo. — K3 (NHẸ). Kiểm đúng 403 KHONG_TU_DOI_VAI_TRO, đổi tên.
- trang_thai.md bảng "Vòng sửa 1" dòng đầu — ghi đã sửa kiểm kiểu username / display_name trong khi vế POST display_name chưa có ca. — K1 (NHẸ).

NGHI NGỜ:
- users.js:116 — vế doiVaiTro của luật owner cuối không che gì nữa; chỉ còn chặn oan: owner đang bật duy nhất hạ một owner ĐÃ TẮT → 400 CHU_QUAN_CUOI. Có từ trước, K5 nhẹ — ghi Phát hiện.
- users.js:145–155 + Q1: người có manage_users tự đặt lại mật khẩu CỦA MÌNH không cần mật khẩu cũ → ai cầm vé của họ vượt phép "phải biết mật khẩu cũ" của A1, chiếm tài khoản lâu dài, đặt PIN chủ quán nếu chưa có. Chủ quán chấp nhận Q1 cho chủ quán; ghi Phát hiện cho cả quản lý.
- Đua (users.js:277–285 DELETE, :116–131 PUT): hai owner xoá / hạ nhau cùng lúc → cả hai qua phép đếm, còn 0 owner. Có từ trước, rất hiếm.
- middleware/auth.js:52 SELECT * mỗi yêu cầu kéo băm mật khẩu chỉ để chịu máy chưa có cột, trong khi users.js:129/:155, auth.js:148 vẫn cần cột — chịu lỗi một nửa (vòng 1 đã nêu).
- Bước 044: themCot chép _sao_luu_044_pos_users mang cả băm mật khẩu, nằm mãi trong CSDL (khuôn chung chay.js:27; không lộ qua sao lưu vì danh sách bảng cố định).
- Q7 (backup.js:219–223): khôi phục vào kho TRỐNG thì chỉ còn tài khoản gieo admin / admin123 (database.js:1038–1043) — nên ghi vào hướng dẫn khôi phục.

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: A6 một phần (vế POST display_name users.js:77 chưa ca / đột biến); A7 (/ra-soat vòng 2 KHÔNG ĐẠT; /soat-bao-mat, cong.js chay chưa chạy; npm test --day-du đang chạy).
A1: auth.js:139–155, gioiHanMatKhau.js:18–33; ca A1.1–A1.9, A1.2c, A1.6c. A2: pinChuQuan.js:41–42; A2.1–A2.3b. A3: users.js:22–26, :58–62, :99–122, :152, :268; A3.1–A3.12.
A4: middleware/auth.js:71–76, auth.js:19–23 + :147–151, users.js:129–131 + :155, 044; A4.1–A4.10. A5: bảng K4 ke_hoach mục 4 (số dòng đã trôi; dòng backup.js bị mục 9.6 thay).
Đường tiền: không đụng; vé cũ không pv vẫn nhận (A4.5, A4.6); gia_lap/chay.js:249 + hơn 80 bài ký {userId} trơn chạy được. P1: không đổi client. Settings.jsx:563–567, :590, :613 đi qua đúng.

CHƯA SOÁT ĐƯỢC: chưa chạy lại đủ 50 đột biến (3 tên + 1 đột biến tay SỐNG); chưa thử Turso thật (object vào tham số, ghi.changes UPDATE có điều kiện); chưa xem pos_users production; chưa có cong.js chay, npm test --day-du; chưa thử tay màn Nhân viên.

BÀI HỌC:
- KHOÁ: mỗi `typeof X === 'string'` / `!== 'string'` trong server/routes đặt để chặn object rơi xuống SQL phải có ca gửi object ở ĐÚNG route + phương thức; bộ kiểm có thể đối chiếu số chỗ typeof <trường> trong routes với số chỗ trường đó mang object trong bài thử.
- NGUYÊN TẮC: sửa theo lời soát "phép X chưa có ca" → grep CẢ FILE mọi chỗ cùng phép, mỗi chỗ một ca + một đột biến, rồi mới ghi "đã sửa" (K4 áp vào chính vòng sửa).
- NGUYÊN TẮC: thêm luật chặn chạy TRƯỚC một luật cũ → rà ca của luật cũ còn đi tới luật đó không, vế cũ còn che gì hay chỉ chặn oan (K3/K5).
- BỎ: không có.

## Vòng sửa 2 (theo soát vòng 2 — chỉ lỗi nhẹ)
- users.js:77 POST display_name object: thêm vào tiến trình con A3.12 (mong 201, dùng username, không sập) + đột biến BV-KIEU-TEN-HIEN-THI-TAO → BẮT. Đã grep CẢ
  users.js `typeof`: 4 chỗ — :58 username (A3.12), :77 display_name tạo (A3.12), :99 display_name sửa (A3.12), :227 `permissions` (PUT /permissions/:role — Cấm,
  không đụng). Sửa câu cũ ở bảng "Vòng sửa 1" dòng đầu: lúc đó vế :77 CHƯA có ca (nay đã có).
- A3.8b: kiểm đúng `403 KHONG_TU_DOI_VAI_TRO`, đổi tên ca (owner cuối chỉ còn tự hạ — luật không tự đổi vai trò chặn trước).
- Bài thử 70 đạt · 0 hỏng; trên gốc 5 · 65. Chạy riêng 6 đột biến vùng sửa: BẮT 6/6.
- Phát hiện thêm (có từ trước, không sửa — ngoài mục tiêu):
  - users.js luật owner cuối: vế đổi vai trò còn chặn oan "owner đang bật duy nhất hạ một owner ĐÃ TẮT" → 400 CHU_QUAN_CUOI (từ code gốc).
  - Người có manage_users (chủ quán, quản lý) tự đặt lại mật khẩu CỦA MÌNH qua `PUT /users/:id/password` không cần mật khẩu cũ (Q1 chủ quán chấp nhận cho
    chủ quán) — ai cầm vé của họ vượt được phép "phải biết mật khẩu cũ" của A1. Đề xuất việc sau: route đặt lại chặn tự đặt cho chính mình (đi qua /auth/password).
  - Hai owner xoá / hạ nhau cùng lúc: phép đếm owner không chung giao dịch với câu ghi → hiếm, có từ trước.
  - Bước 044 chép `_sao_luu_044_pos_users` (khuôn themCot) mang cả băm mật khẩu, nằm trong CSDL (không đi qua sao lưu vì danh sách bảng cố định).
  - Q7: khôi phục vào kho TRỐNG thì chỉ còn tài khoản gieo admin / admin123 (database.js seed) → cần đổi mật khẩu ngay sau khôi phục; nên ghi vào hướng dẫn khôi phục.
  - Tên đột biến mới vòng 2: BV-KIEU-TEN-HIEN-THI-TAO.

## Soát độc lập — vòng 3 (/ra-soat, chép nguyên văn)
ĐẠT (code) — chỉ còn lỗi NHẸ ở hồ sơ, xem dưới. Hai lỗi soát vòng 2 đã sửa đúng. Đường chặn A1–A4 đúng với code thật. Không đụng tiền / điểm / ví, không đụng file Cấm.

Bạn cần biết một chuyện gấp, tuy có từ trước chứ không do việc này gây ra: nếu quán xoá tài khoản mặc định `admin`, lần máy chủ khởi động lại sẽ tự tạo lại `admin` / `admin123` với quyền chủ quán. Mình đã chạy thử và thấy đúng như vậy. Kế hoạch của việc này lại ghi chỗ đó là "chạy 1 lần".

KIỂM LẠI VÒNG 2: POST display_name object — thu_BAOMATPOS1.js:128 trong tiến trình con A3.12, mong 201; dot_bien BV-KIEU-TEN-HIEN-THI-TAO, BV-KIEU-TEN-HIEN-THI, BV-KIEU-TEN-DANG-NHAP, BV-OWNER-CUOI-SO-0: đối chứng xanh 70/0, BẮT 4/4. A3.8b kiểm `la(h, 403, 'KHONG_TU_DOI_VAI_TRO')`, tên khớp. node cong_cu/thu_BAOMATPOS1.js: 70 đạt · 0 hỏng.

LỖI TÌM ĐƯỢC:
- viec/BAO-MAT-POS-1/ke_hoach.md mục 4 (dòng `database.js:1038–1043 seed admin`) — ghi "chạy 1 lần, không có người gọi" SAI. server/database.js:38 gọi seedDefaultData() MỖI lần khởi động; :1037–1045 tạo lại admin / admin123 role owner mỗi khi không có tên admin. Chạy thử (scratchpad): xoá admin, khởi động lại → {"username":"admin","role":"owner","is_active":1}. Chủ quán xoá tài khoản mặc định (A3.7 cho làm) thì sau một lần Render ngủ dậy, ai biết admin123 vào được quyền chủ quán. Có từ trước, việc này không làm tệ hơn; nhưng A5 khẳng định sai và lỗ chưa nằm trong Phát hiện. — K1 + K4 — NHẸ với code việc này. Sửa câu ke_hoach mục 4, ghi Phát hiện bảo mật GẤP; database.js ngoài Phạm vi; đề xuất việc sau: chỉ gieo admin khi pos_users TRỐNG.
- server/routes/users.js:29 docBat — vế 'false' và '' không có ca riêng (A3.8 chỉ thử 0 / '0' / false) → đột biến bỏ riêng 'false' hoặc '' SỐNG; VS-CHUOI-0-LA-BAT bỏ cả ba cùng lúc. Màn quầy gửi boolean (Settings.jsx:590) nên lỗ thực tế không có. — K3 — NHẸ.

NGHI NGỜ:
- users.js:145–155: người có manage_users (staff / manager được cấp) đặt lại mật khẩu của một manager rồi đăng nhập thay → nâng ngang lên manager. Cùng lớp Phát hiện "tạo được manager"; phiếu chỉ khoá owner.
- users.js:103–131 kiểm rồi mới ghi, không chung giao dịch: chủ quán nâng S lên owner đúng lúc quản lý đang sửa S (gửi kèm role cũ) có thể hạ S lại. Rất hiếm, có từ trước.
- gioiHanMatKhau.js:19–21: lượt giữ trước câu đọc CSDL → lỗi mạng Turso cũng tốn lượt; 5 lần lỗi mạng khoá 15 phút. Cùng khuôn /login, chấp nhận được.
- Chú thích client/src/utils/api.js:22 "rà HẾT 10 chỗ trả 401" và CHECKLIST B1 nay thiếu chỗ thứ 11 (middleware/auth.js:71–76 INVALID_TOKEN theo pv). Mã vẫn trong danh sách phiên chết; tài liệu lệch.
- Nhiều ca đỏ trên gốc vì lý do phụ (bang_chung_do.txt:52,99); bằng chứng từng vế ở 51 đột biến.

SOÁT THEO MỤC: K3 ca chặn so đúng code, có ca trên / dưới ngưỡng (A1.2, A1.3, A1.5d–f), A1.4 đếm compare đúng 5, A3.12 phủ 5 chỗ chặn kiểu ở users.js. K4: jwt.verify chỉ ở middleware/auth.js:48; ghi pos_users: users.js:75/:125/:155/:285, auth.js:72/:148, database.js:1042 (lỗi trên); err.message còn: auth.js:100 (/login Cấm), users.js:253 (Cấm), backup.js:290/:339/:343 chỉ log. K5: Settings.jsx:565–568, :590 đi qua (A3.5b, A3.5d, A4.4); vé không pv chạy (A4.5, A4.6); vai trò ngoài danh sách sửa tên (A3.4c). Đường tiền: không đụng. P1: không đổi client. Đơn giản: bao hai bản (auth.js:16, users.js:17); vế doiVaiTro luật owner cuối (users.js:116) chỉ còn chặn oan (đã ghi Phát hiện); SELECT * middleware chịu lỗi một nửa.

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A7 (/soat-bao-mat và cong.js chay chưa chạy; npm test chạy nền chưa xong trong lượt này). A1 auth.js:139–155, gioiHanMatKhau.js:18–33. A2 pinChuQuan.js:41–42. A3 users.js:22–26, :56–62, :93–131, :152, :268. A4 middleware/auth.js:52–76, auth.js:19–23 + :147–151, users.js:131/:155, 044. A5 có bảng, dòng seed sai. A6 70 ca, gốc 5/65, đột biến 51 (chạy lại 4, BẮT 4/4).

CHƯA SOÁT ĐƯỢC: chưa chạy lại đủ 51 đột biến (4); npm test / --day-du chưa có kết quả trong lượt; chưa thử Turso thật; chưa xem production còn admin hay không / mật khẩu đã đổi chưa; chưa thử tay màn Nhân viên.

BÀI HỌC:
- KHOÁ: bộ kiểm dò mọi chỗ `INSERT INTO pos_users` ngoài routes/users.js gieo mật khẩu cứng; hoặc bài thử khởi động lại kho sau khi xoá admin phải không thấy admin quay lại.
- NGUYÊN TẮC (K1): bảng K4 ghi "chạy 1 lần" / "không có người gọi" phải dẫn chỗ GỌI (grep tên hàm) và ĐIỀU KIỆN chạy, không chỉ thân hàm.
- NGUYÊN TẮC (K3): một đột biến gỡ nhiều vế của danh sách cùng lúc không chứng minh từng vế — mỗi giá trị trong danh sách chuẩn hoá cần một ca, hoặc gỡ giá trị đó.
- BỎ: không có.

(Ghi chú phiên chính: lần chạy đủ 51 đột biến ngay trước vòng 3 — ĐỐI CHỨNG XANH 70/0 · TỔNG 51 · BẮT 51 · SỐNG 0 · HỎNG 0 · LẠC 0.)

## Vòng sửa 4 (LUAT §6.5 — sau 3 vòng soát chỉ còn lỗi NHẸ, không đụng tiền / điểm / ví / lộ thông tin / Phạm vi / file Cấm)
Chỉ đúng các lỗi vòng 3 nêu:
- ke_hoach.md mục 4: sửa câu sai về seed admin (database.js:38 gọi seedDefaultData MỖI lần khởi động).
- users.js docBat: ca A3.8 thử TỪNG giá trị tắt (0, "0", false, "false", "") + đột biến VS-CHUOI-FALSE-LA-BAT, VS-CHUOI-RONG-LA-BAT → BẮT (chạy riêng 4 đột biến vùng: BẮT 4/4).
- Bài thử 70 đạt · 0 hỏng; trên gốc 5 · 65 (bang_chung_do.txt mục 5).
- **Phát hiện bảo mật GẤP (có từ trước, ngoài Phạm vi — database.js):** `initDatabase` (database.js:38) gọi `seedDefaultData` mỗi lần máy chủ khởi động;
  :1037–1045 tạo lại `admin` / `admin123` quyền CHỦ QUÁN nếu không còn tên `admin`. Chủ quán xoá tài khoản mặc định → lần Render ngủ dậy sau, ai biết
  `admin123` vào được quyền chủ quán. Đề xuất việc sau (nên làm sớm): chỉ gieo admin khi bảng `pos_users` TRỐNG; trong lúc chờ: GIỮ tài khoản `admin` và
  đổi mật khẩu của nó (đừng xoá).
- Phát hiện khác vòng 3 (ghi để biết): người có manage_users đặt lại mật khẩu của một manager rồi đăng nhập thay (nâng ngang); kiểm-rồi-ghi ở PUT /users không
  chung giao dịch; lỗi mạng Turso cũng tốn lượt đếm (khuôn /login); chú thích client/src/utils/api.js:22 + CHECKLIST B1 "10 chỗ trả 401" nay là 11.
- Tên đột biến mới vòng 4: VS-CHUOI-FALSE-LA-BAT, VS-CHUOI-RONG-LA-BAT.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
/soat-bao-mat lần 1 (subagent general-purpose chỉ đọc, lời nhắc security-review nguyên văn + "Tiền lệ của kho này"; mốc b8a9cbd^..HEAD sau vòng sửa 4).
Số lỗi trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm).
Báo cáo (nguyên văn):

No vulnerabilities found.

Tóm tắt: mình đã đọc toàn bộ diff phía máy chủ của nhánh viec/BAO-MAT-POS-1, mốc b8a9cbd^..HEAD, 50 commit. Các file đã xem: server/middleware/auth.js, server/routes/auth.js, server/routes/users.js, server/routes/backup.js, server/utils/gioiHanMatKhau.js, server/utils/pinChuQuan.js, server/nang_cap/044_phien_nhan_vien.js. Mình cũng đối chiếu thêm phần code xung quanh chưa đổi: checkPermission và authenticateServiceOrUser trong middleware/auth.js, đăng nhập ở routes/auth.js dòng 20–80, utils/gioiHanDangNhap.js, đường export và restore trong backup.js. Không tìm ra lỗ nào có độ tin cậy từ 0.7 trở lên.

Những gì đã kiểm (không có lỗ):
- Hiệu lực phiên (auth.js middleware dòng ~66–76): vé mang `pv`, được so với `phien_so` đọc lại từ CSDL ở mỗi yêu cầu.
  - Đăng nhập dùng `SELECT *` (routes/auth.js ~dòng 48), nên vé ký có `pv` đúng.
  - Vai trò lấy từ CSDL, không lấy từ JWT. checkPermission dùng req.user.role đọc từ CSDL.
  - authenticateServiceOrUser với luồng có X-Service-Key không đổi. Luồng không có khoá thì đi qua cùng `authenticate`.
- Tự đổi mật khẩu (PUT /auth/password):
  - Mật khẩu cũ được kiểm là chuỗi.
  - Bộ đếm sai theo tài khoản dùng khoá `nv#<id>`, giữ lượt TRƯỚC khi chạy bcrypt.
  - Câu ghi có điều kiện theo `phien_so`, kiểm `changes`. Vé mới mang `pv` mới.
  - Không lộ hash hay chữ lỗi nội bộ.
- Chặn nâng quyền lên owner qua manage_users (users.js, chanChamChuQuan): người không phải owner không thể làm 4 việc sau với tài khoản owner, và không thể đặt role = 'owner':
  - tạo (POST)
  - sửa vai trò / bật tắt (PUT /:id)
  - đặt lại mật khẩu (PUT /:id/password)
  - xoá (DELETE /:id)

  Vai trò được kiểm theo danh sách trắng. Role kiểu object hoặc mảng thì bị trả 400 trước khi tới câu ghi. Không ai tự đổi được vai trò của mình. `docBat` đã chặn lỗ `"0"` bị hiểu là bật.
- Sao lưu và khôi phục:
  - Export bỏ cột `password` qua `boCot` (readTablePaged dòng 31–39), áp cho cả export-all và export/:table.
  - Trang pos_users luôn bị BỎ QUA khi khôi phục.
  - restore và export đều chỉ cho owner.
- Lộ lỗi: mọi `err.message` đã chạm tới đều được thay bằng `loiMayChu`, chỉ trả `{error, code}`.
- PIN chủ quán: phần so mật khẩu giờ đi qua bộ đếm chung. Thứ tự kiểm không làm lộ gì.

Có thấy nhưng không báo vì đã có trước PR này hoặc là chủ ý thiết kế: quản lý có quyền manage_users vẫn đặt lại mật khẩu, hạ quyền hoặc tắt được tài khoản quản lý hay nhân viên khác. PR không đổi hành vi này.

SOÁT BẢO MẬT: ĐẠT

## Đếm nghiệm thu (từng mục, không lấy mẫu)
- A1 `PUT /auth/password` — ĐỦ: cong_cu/thu_BAOMATPOS1.js A1.1/1b/1c (5 sai 400, lần 6 429, đúng vẫn 429), A1.2/2b (ngay dưới ngưỡng, đúng đặt lại đếm), A1.2c (trần 20 sai / 15 phút), A1.3/3b (14'30" vẫn 429, 15' thử lại), A1.4/4b (8 yêu cầu cùng lúc → 5×400 + 3×429, đúng 5 lần bcrypt.compare), A1.5–5f (object / số → 400 YEU_CAU_KHONG_HOP_LE, 5 ký tự / 73 byte → MAT_KHAU_YEU, 6 ký tự / 72 byte → 200), A1.6/6b/6c (500 LOI_MAY_CHU không lộ chữ), A1.8/8b (đếm theo tài khoản), A1.9 (không bcrypt đồng bộ). Đột biến BV-GIU-LUOT, VS-GIU-SAU-SO, VS-NGUONG-6, VS-TRAN-20-THANH-21, BV-DAT-LAI-DEM, VS-DEM-CHUNG-MOI-NGUOI, VS-HET-HAN-16, BV-KIEU-CHUOI-CU/MOI, VS-72-KY-TU, VS-TOI-THIEU-7, BV-LO-LOI-*.
- A2 `datPinChuQuan` — ĐỦ: A2.1/2.1b (cửa PIN 5 sai → 429, đúng vẫn 429, PIN không đặt), A2.2 (chung bộ đếm hai cửa), A2.3/3b (đặt PIN lần đầu 200; PIN cũ sai 5 → 400, lần 6 → 423 như cũ). Đột biến BV-PIN-DEM-RIENG.
- A3 users.js — ĐỦ: A3.1 (tạo owner 403), A3.2/2b/2c (nâng mình / nâng nhân viên / hạ owner 403), A3.3/3b/3c (đặt lại mật khẩu / sửa / tắt / xoá owner 403), A3.4/4b (vai trò lạ 400), A3.4c (K5 dữ liệu cũ), A3.5–5d (không tự đổi vai trò; giữ nguyên thì qua), A3.6–6c (K5 quản lý với nhân viên thường), A3.7 (K5 chủ quán như cũ), A3.8/8b (owner cuối, mọi giá trị tắt), A3.9 (500 không lộ), A3.10 (staff 403 như cũ), A3.11/11b (mật khẩu object / 73 byte), A3.12 (object không làm sập máy chủ — tiến trình con). Đột biến BV-CHI-CHU-QUAN-*, VS-CHI-XET-*, VS-CHAN-CA-CHU-QUAN, BV-VAI-TRO-LA-*, VS-KIEM-VAI-TRO-CA-KHI-GIU, BV-TU-DOI-VAI-TRO, VS-TU-DOI-CHAN-CA-GIU-NGUYEN, BV-OWNER-CUOI-SO-0, VS-CHUOI-*-LA-BAT, BV-KIEU-TEN-*, VS-BAM-DONG-BO.
- A4 số phiên — ĐỦ: A4.1/1b (tự đổi → vé cũ 401, vé mới dùng được), A4.2 (bị đặt lại → 401), A4.3/3b (đổi vai trò, tắt / bật → 401), A4.4 (sửa tên → vé vẫn chạy), A4.5/5b (vé không pv / pv 0 vẫn chạy; pv lệch 401), A4.6 (kho chưa có cột vẫn đăng nhập), A4.7 (/me đúng 5 trường), A4.8 (bước 044 + sao lưu bảng, chạy lại không hỏng), A4.9 (vé mang pv = phien_so), A4.10 (đua với đặt lại → 409). thu_NDAPI1 F4c. Đột biến BV-SO-PHIEN, VS-PV-THIEU-LA-LOI, VS-CHON-COT, BV-KY-PV, BV-TANG-*, VS-TANG-MOI-LAN-SUA, BV-GHI-CO-DIEU-KIEN, VS-PV-SAU-GHI.
- A5 K4 — ĐỦ: ke_hoach.md mục 4 (bảng mọi chỗ so / đặt mật khẩu và ghi pos_users; dòng seed admin đã sửa sau soát vòng 3); /api/nd chỉ đọc, không đổi.
- A6 bài thử — ĐỦ: cong_cu/thu_BAOMATPOS1.js 70 ca, ĐỎ trên gốc (5 đạt · 65 hỏng, mã thoát 1 — bang_chung_do.txt), XANH trên HEAD 70/0; 53 đột biến có đối chứng BẮT 53/53.
- A7 — ĐỦ (cổng chạy ghi ở dưới): /ra-soat 3 vòng + vòng sửa 4 (chat soát thay); /soat-bao-mat ĐẠT (0 lỗi); `npm test` và `--day-du` xanh; `node tu_chay/cong.js chay` — dòng kết quả ở cuối file.
- Q7 (sao lưu): B1 (tệp không có cột password), B2 (trang nhân viên bỏ qua khi khôi phục), B3 (500 không lộ). Đột biến BV-XUAT-BAM-MAT-KHAU, BV-KHOI-PHUC-NHAN-VIEN, BV-LO-LOI-SAO-LUU.

## Bài học
Sự cố của việc này:
1. Phiên mở từ kho nông → bộ kiểm đỏ oan 3 bài (`bad revision`) → `git fetch --unshallow`.
2. Người gác chặn: B-BIMAT-CHU ×4 (lệnh / heredoc có chữ TOKEN / SECRET — sửa file có cụm đó bằng Edit/Write, chạy bài có cụm đó phải commit trước),
   B-PHANTICH ×2 (lệnh chạy script ghép thêm phần khác), B-CD-VITRI ×1, B-CHUONGTRINH ×1 (`for`), CC-LA ×1 (ReadNotifications). Đều làm lại đúng cách.
3. `npm test` đỏ 6 bài sau lần vá đầu: bước 044 trên kho thiếu bảng; LOI_MAY_CHU che đường 503 của KET-NOI-1; chặn cả tệp khôi phục; NDAPI1 đổi hành vi.
4. Đột biến LẠC vì object vào tham số SQL làm SẬP cả tiến trình (thư viện CSDL panic) → tách ca sang tiến trình con.
5. Soát: vòng 1 (phép kiểu chưa có ca, khẳng định sai về bộ đếm, err.message còn sót, lệch Q6), vòng 2 (một vế typeof còn sót, ca A3.8b kiểm lỏng),
   vòng 3 (khẳng định sai "seed admin chạy 1 lần" — thật ra mỗi lần khởi động; docBat từng giá trị chưa có ca).

Xếp ngăn:
- **KHOÁ** (ngoài Phạm vi → đề xuất, máy không làm):
  - K-a `kiem_tra_truoc_khi_giao.js` (đã trong Phạm vi nhưng là phép kiểm MỚI cần chủ quán duyệt nội dung): phép dò `typeof <trường> [!=]== 'string'` mới trong
    `server/routes/*.js` của nhánh mà bài thử của việc không gửi `<trường>: {` → đỏ. Ca đỏ: users.js:77 trước vòng sửa 2.
  - K-b việc sau (database.js): bài thử khởi động lại kho sau khi xoá `admin` → `admin` không được quay lại; sửa seed chỉ khi pos_users trống. Ca đỏ: code hiện tại.
  - K-c việc sau: kiểm kiểu tham số ở MỘT chỗ (`database.js` run/query từ chối object/mảng) — chặn cả lớp "object làm sập máy chủ" (Phát hiện).
- **NGUYÊN TẮC** (KHUON_LOI.md ngoài Phạm vi → đề xuất thêm):
  - K1 · Bảng K4 / chú thích ghi "chạy 1 lần", "không bao giờ tới", "không có người gọi" phải dẫn chỗ GỌI (grep tên hàm) + điều kiện chạy, hoặc một lần chạy thử
    làm chứng (BAO-MAT-POS-1: seed admin chạy mỗi lần khởi động; bộ đếm dùng lại có trần thứ hai 20).
  - K4 · Sửa theo lời soát "phép X chưa có ca" → grep CẢ FILE mọi chỗ cùng phép, mỗi chỗ một ca + một đột biến rồi mới ghi "đã sửa" (vòng 1 sót :77).
  - K3 · Một đột biến gỡ nhiều giá trị của danh sách cùng lúc không chứng minh từng giá trị — mỗi giá trị một ca (docBat).
  - K5 · Đổi câu trả lỗi chung (500 → LOI_MAY_CHU) phải giữ đường đổi dạng cũ (traLoiKho → 503) — grep nơi đọc `error` của câu 500 (doYeuCau).
  - K6 · Lệch khỏi câu trả lời chủ quán đã duyệt (Q6) → làm đúng điều đã duyệt hoặc dừng hỏi, không tự "lệch kế hoạch".
- **BỎ**: kho nông (lỗi môi trường mở phiên, skill đã có bước unshallow); `for` bị chặn (một lần, viết lệnh riêng).
- Dọn: không đề xuất xoá lời dặn nào.

## Báo cáo 7 mục
VIỆC:        BAO-MAT-POS-1 — đổi mật khẩu / PIN chủ quán có giới hạn lần sai, chặn nâng quyền owner qua manage_users, đổi mật khẩu thì phiên cũ hết hiệu lực
ĐÃ SỬA:      server/utils/gioiHanMatKhau.js (mới) — soMatKhauNhanVien (5 sai / 15 phút theo tài khoản, trần 20, giữ lượt trước bcrypt async) + kiemMatKhauMoi (6 ký tự – 72 byte)
             server/routes/auth.js — PUT /password viết lại (kiểu, giới hạn, ghi có điều kiện phien_so, trả vé mới, lỗi có code); kyVe ký pv ở /login; /me không lộ lỗi
             server/middleware/auth.js — so pv với phien_so (SELECT * chịu máy chưa có cột), loiMayChu MỘT chỗ (traLoiKho trước), checkPermission không lộ lỗi
             server/utils/pinChuQuan.js — mật khẩu qua bộ đếm chung
             server/routes/users.js — chanChamChuQuan ở 4 route, VAI_TRO đúng danh sách (kiểm khi đổi), không tự đổi vai trò, docBat ("0"/0 là tắt), tăng phien_so khi
               đặt lại / đổi vai trò / tắt-bật, kiểm kiểu (object không xuống SQL), Q6 đếm owner đang bật còn lại, bcrypt async, lỗi không lộ
             server/nang_cap/044_phien_nhan_vien.js (mới) — cột phien_so (chỉ THÊM, bỏ qua kho thiếu bảng)
             server/routes/backup.js — không xuất cột password; trang nhân viên BỎ QUA khi khôi phục (Q7); 500 không lộ
             cong_cu/thu_BAOMATPOS1.js (mới, 70 ca) · cong_cu/thu_NDAPI1.js (J4 ký vé theo phiên, F4c) · kiem_tra_truoc_khi_giao.js (+1 chayBaiThat)
BÀI THỬ:     thu_BAOMATPOS1 trên gốc b8a9cbd → ĐỎ 5 đạt · 65 hỏng (A1.1 500 thay 400/429, A3.2 quản lý tự lên owner 200, A3.3c quản lý xoá được chủ quán, A3.12 máy chủ
             SIGABRT…); sau vá → XANH 70/0. thu_NDAPI1 F4c đỏ trên gốc (HTTP 200) → xanh 90/0. Đột biến 53: BẮT 53/53, đối chứng xanh.
ĐÃ RÀ K4:    grep "pos_users" server → users.js 4 route + auth.js /login, /password + backup.js + database.js seed + nd (chỉ đọc) — đã xử lý hết trừ seed (ngoài Phạm vi,
             Phát hiện GẤP); grep "bcrypt\.(compareSync|hashSync)" route → 0 (còn seed + nd BAM_GIA, ngoài phạm vi); grep "err.message" trong 5 file sửa → còn
             auth.js /login và users.js PUT /permissions/:role (Cấm) + backup.js 3 dòng chỉ ghi log; grep "typeof" users.js → 4 chỗ, 3 có ca, 1 thuộc Cấm.
CHƯA KIỂM:   - Turso thật: `changes` của UPDATE có điều kiện (A4.10) và object vào tham số trên kho mây — chỉ thử trên kho file (libsql cục bộ).
             - Q6 (DELETE đếm owner ĐANG BẬT còn lại): không có ca / đột biến — sau A3 không còn đường API nào phân biệt câu đếm cũ / mới (lớp giữ thêm).
             - Dữ liệu production: còn tài khoản vai trò ngoài 3 cái không, tài khoản `admin` còn không / đã đổi mật khẩu chưa (seed tạo lại admin/admin123 nếu bị xoá).
             - Bộ đếm trong bộ nhớ: khởi động lại máy chủ thì về 0 (Q4 chấp nhận); không thử nhiều máy chủ cùng lúc.
             - Thử tay trên điện thoại (chủ quán làm): (1) Cài đặt → Nhân viên → sửa tên một nhân viên → lưu được, người đó KHÔNG bị đăng xuất; (2) bấm chìa khoá
               đặt lại mật khẩu một nhân viên đang đăng nhập máy khác → máy đó về màn đăng nhập ở thao tác kế; (3) đăng nhập tài khoản quản lý (nếu đã cấp quyền
               quản lý nhân viên) → chọn vai trò "Owner" khi thêm người → báo "Chỉ chủ quán…".
GIT:         ab0ad9b6 BAO-MAT-POS-1: soat bao mat — DAT (0 loi)
             56709d03 BAO-MAT-POS-1 vong sua 4: trang thai + phat hien GAP seed admin   (HEAD lúc kiểm cuối; commit này chỉ thêm trang_thai.md)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 5 · BỎ 2 — chi tiết ở ## Bài học

## Kiểm cuối (trên HEAD ab0ad9b6, cây sạch)
- `npm test -- --day-du` → lượt 1 FAIL 1 (thu_gia_lap: data/pos_thu.db đổi giờ sửa) — truy nguyên (K2): chạy CHỒNG với `npm test` nền của agent soát vòng 3;
  chạy riêng `node cong_cu/thu_gia_lap.js` → 179 đạt · 0 hỏng; chạy lại một mình `npm test -- --day-du` → ĐẾM PASS 155 · FAIL 0 · CẢNH BÁO 1 (cũ, packages.js).
- `python3 viec/BAO-MAT-POS-1/dot_bien.py` → ĐỐI CHỨNG XANH 70/0 · TỔNG 53 · BẮT 53 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node tu_chay/cong.js chay . b8a9cbd^ HEAD viec/BAO-MAT-POS-1` →
✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: ab0ad9b6

## Chat bàn 45 soát lần cuối (02.12.2026 17:30)
- Ghép main 9d63f722 (#130 AM-THANH-1, #131 GIAO-DIEN-5): tự ghép êm (backup.js, kiem_tra_truoc_khi_giao.js, thu_NDAPI1.js chạm khác dòng). Build lại dist → khớp main.
- **Lỗi khi ghép (đã sửa):** main có `044_am_thanh.js`, nhánh có `044_phien_nhan_vien.js`. `server/nang_cap/chay.js` lấy SỐ bước làm khoá `pos_nang_cap`
  (INSERT so, trùng khoá = "đã chạy" → bỏ qua) → bước của nhánh bị BỎ QUA IM LẶNG, cột `phien_so` không bao giờ được thêm (Turso thật đã ghi 44 = am_thanh).
  Bằng chứng: thu_BAOMATPOS1 trên bản ghép chưa sửa ĐỎ 47 đạt · 23 hỏng (A4.8: bước 44 = `044_am_thanh`). Sửa: đổi thành `045_phien_nhan_vien.js`
  (phiếu cho `*_phien_nhan_vien.js`), A4.8 / A4.6 đọc bước 45 + `_sao_luu_045_pos_users`, dot_bien.py FILE_MOI. Sau sửa XANH 70/0.
- Trên head: thu_BAOMATPOS1 70/0 · thu_NDAPI1 82/8 — 8 ca đỏ y hệt trên main sạch (81/8, môi trường máy cát: ảnh 500 KB) → tổng 90 = SỐ CA cũ, không đổi.
  `--day-du` PASS 156 · FAIL 1 (thu_NDAPI1 — như trên); dist KHỚP src. Đột biến chạy lại đủ: 53 · BẮT 53 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh).
  Máy cát cài `xlsx` 0.18.5 từ npm thay 0.20.3 (cdn.sheetjs.com bị chặn) — chỉ để chạy thử, lockfile không đổi; cổng GitHub chạy bản thật.
- CHƯA KIỂM "Turso thật — changes của UPDATE có điều kiện": đã đọc `database.js` 1644–1654 / 1726–1728 — `changes = rowsAffected` của libsql; main đã dùng
  khuôn này ở 61 chỗ đang chạy thật (cùng khuôn `pinChuQuan.js` giu.changes). Rủi ro thấp; vẫn cần chủ quán thử tay 3 thao tác của báo cáo.
- Phát hiện (đề xuất KHOÁ, việc riêng): chưa phép nào chặn hai bước nâng cấp TRÙNG SỐ — lỗi này chỉ lộ nhờ ca A4.8 tình cờ đọc `so = 44`.
  Tối CN 06.12 gộp XOA-TK-1 / THONG-BAO-1 / WALLET-1 cũng thêm bước → đề xuất thêm phép "số bước trong server/nang_cap/ không trùng" vào bộ kiểm.
HEAD ĐÃ KIỂM: 44cfb86b
