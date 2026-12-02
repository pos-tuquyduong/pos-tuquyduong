# BAO-MAT-POS-1 — Tài khoản nhân viên POS: chặn đoán mật khẩu khi đổi mật khẩu / đặt PIN chủ quán, chặn tự nâng quyền, đổi mật khẩu thì phiên cũ hết hiệu lực

<!-- Phiếu do chat POS soạn 02.12.2026 08:50 (bàn 44, main e0a7d965). Máy: Claude Code · OPUS (làn 1 — rảnh sau XOA-TK-1). Việc BẢO MẬT → **Chờ duyệt kế hoạch**:
     máy đọc code, viết ke_hoach.md + câu hỏi, DỪNG; chủ quán duyệt rồi mới sửa code. Soát bảo mật CÓ. Chỉ quầy — KHÔNG đổi /api/kh, /api/nd.
     NGUỒN: ban_giao_ban42 mục 1 ("giới hạn lần sai khi đổi mật khẩu POS / đặt PIN chủ quán; chỉ chủ quán lưu Phân quyền") — phần "chỉ chủ quán lưu Phân quyền" ĐÃ
     chuyển sang KHO-SUA-LOAT-1 B4 (chủ quán 01.12) → KHÔNG làm ở đây, KHÔNG đụng `PUT /api/pos/users/permissions/:role`.
     CHAT ĐÃ ĐỌC (main e0a7d965):
       server/routes/auth.js:134–175 `PUT /auth/password`: so mật khẩu cũ bằng `bcrypt.compareSync` (chặn cả máy chủ khi so), KHÔNG giới hạn lần sai, không kiểm kiểu
         (current_password là object → ném → 500), lỗi 500 trả `err.message` (LUAT §4 cấm lộ lỗi nội bộ), lỗi không có `code`. Màn quầy hiện KHÔNG gọi cửa này
         (client/src/utils/api.js:290 có hàm changePassword, grep jsx = 0 chỗ gọi) — cửa vẫn mở cho ai có token.
       server/utils/pinChuQuan.js:38–49 `datPinChuQuan`: so mật khẩu đăng nhập của chủ quán bằng compareSync, KHÔNG giới hạn lần sai (PIN thì có: :52–66, 5 lần / 15 phút).
       server/routes/users.js: `POST /` (:36) nhận `role` tuỳ ý từ thân (kể cả 'owner'); `PUT /:id` (:73) đổi `role` tuỳ ý — chỉ chặn hạ / tắt owner CUỐI; `PUT /:id/password`
         (:116) đặt lại mật khẩu của BẤT KỲ ai kể cả owner; `DELETE /:id` (:237) xoá owner khi còn ≥ 2. Tất cả chỉ cần quyền `manage_users` — quyền này chủ quán CẤP ĐƯỢC
         cho quản lý (database.js:1057–1084 mặc định chỉ owner) → quản lý có manage_users tự lên owner / đặt lại mật khẩu chủ quán rồi đăng nhập thay = LỖ NÂNG QUYỀN.
       server/middleware/auth.js:25–60 `authenticate`: đọc lại user + is_active mỗi lần (tốt) nhưng KHÔNG có số phiên → đổi / đặt lại mật khẩu thì token cũ (30 ngày,
         auth.js:71) VẪN dùng được.
       Khuôn có sẵn để dùng lại: server/utils/gioiHanDangNhap.js (DANG-NHAP-2 — đếm trong bộ nhớ, giữ lượt TRƯỚC khi so), pinChuQuan.js (đếm trong CSDL), khách:
       khachAuth.js `pv` = phien_so (MATKHAU-1 — đổi mật khẩu tăng số → token cũ 401). -->

## Mục tiêu
Không ai đoán được mật khẩu / PIN qua cửa đổi mật khẩu; quản lý được cấp quyền quản lý nhân viên vẫn KHÔNG chạm được tài khoản chủ quán và không tự nâng mình lên
chủ quán; đổi hay bị đặt lại mật khẩu thì các máy đang đăng nhập bằng mật khẩu cũ phải đăng nhập lại.

## Nghiệm thu
- A1 `PUT /auth/password`: giới hạn lần sai mật khẩu cũ theo TÀI KHOẢN (5 lần / 15 phút — dùng lại khuôn có sẵn, MỘT bộ đếm "gõ sai mật khẩu của tài khoản này"
  dùng chung cho A1 + A2), giữ lượt TRƯỚC khi so; quá → 429 `QUA_NHIEU_LAN`. So / băm bằng bcrypt async. Kiểm kiểu chuỗi, độ dài mới 6–72 ký tự (giới hạn của bcrypt).
  Mọi lỗi `{ error, code }` (MAT_KHAU_SAI, MAT_KHAU_YEU, YEU_CAU_KHONG_HOP_LE, LOI_MAY_CHU — 500 không lộ `err.message`). Đúng → đặt lại bộ đếm.
- A2 `datPinChuQuan`: mật khẩu đăng nhập sai đi qua CÙNG bộ đếm A1 (sai 5 lần → khoá như A1); compareSync → async. Hành vi PIN giữ nguyên.
- A3 `users.js` — tài khoản chủ quán chỉ chủ quán chạm: người gọi không phải owner thì KHÔNG được (a) tạo người role 'owner', (b) đổi role của ai thành / khỏi 'owner',
  (c) đặt lại mật khẩu, sửa, tắt, xoá một tài khoản owner → 403 `CHI_CHU_QUAN`. `role` chỉ nhận đúng danh sách vai trò có thật (lạ → 400). Không ai tự đổi role của
  chính mình. Giữ luật cũ (không hạ / tắt / xoá owner cuối). Lỗi 500 không lộ `err.message`.
- A4 Phiên nhân viên: đổi mật khẩu (A1) hoặc bị đặt lại mật khẩu (users.js) hoặc bị tắt / đổi vai trò → token cũ của người đó 401 (khuôn `pv` / phien_so của khách:
  cột số phiên cho pos_users, bước nâng cấp chỉ THÊM, số trống kế tiếp — chat đổi lúc gộp; token ký kèm số phiên; `authenticate` so). Người tự đổi mật khẩu nhận
  token MỚI (máy đang dùng không bị đăng xuất). Token đang có trên quầy lúc triển khai (chưa mang số phiên) → coi là phiên 0, VẪN dùng được tới khi đổi mật khẩu
  (KHÔNG đăng xuất cả quán khi gộp). Máy đề xuất ở kế hoạch; chủ quán duyệt.
- A5 K4: rà MỌI chỗ so / đặt mật khẩu nhân viên và mọi route đổi `pos_users` (grep `pos_users`, `bcrypt`) — liệt kê trong kế hoạch; /api/nd (nd/xacThuc.js, đã có giới
  hạn) đọc mà không đổi.
- A6 `cong_cu/thu_BAOMATPOS1.js` ĐỎ trên gốc: sai mật khẩu cũ lần 5 → 400, lần 6 → 429 (kể cả gõ đúng); hết 15 phút → được thử lại; mật khẩu kiểu object → 400 (không 500);
  500 không lộ chữ lỗi nội bộ; quản lý có manage_users: tạo owner / nâng mình / đặt lại mật khẩu owner / xoá owner → 403, với nhân viên thường → vẫn được (K5);
  owner làm mọi việc như cũ; đổi mật khẩu → token cũ 401, token mới dùng được; token không số phiên vẫn dùng được. Đột biến có đối chứng cho TỪNG vế chặn.
- A7 `/ra-soat`, `/soat-bao-mat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/BAO-MAT-POS-1/**
- server/routes/auth.js
- server/routes/users.js
- server/middleware/auth.js
- server/utils/pinChuQuan.js
- server/utils/gioiHanDangNhap.js
- server/utils/gioiHanMatKhau.js
- server/nang_cap/*_phien_nhan_vien.js
- server/routes/backup.js
- client/src/utils/api.js
- client/src/pages/**
- client/dist/**
- cong_cu/thu_BAOMATPOS1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~200 dòng code + ~350 dòng thử. **Phương án đơn giản nhất đã xét:** dùng lại khuôn đếm DANG-NHAP-2 và khuôn số phiên của khách (MATKHAU-1); một hàm "ai được chạm
tài khoản này" cho mọi route users.js.

## Đổi cấu trúc DB
có — một cột số phiên ở pos_users (A4, chỉ THÊM; sao lưu / khôi phục mang cột này).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG đổi đăng nhập quầy (auth.js `/login` — DANG-NHAP-2 đã xong) trừ đúng phần ký token kèm số phiên; KHÔNG đổi `PUT /users/permissions/:role` (KHO-SUA-LOAT-1 B4).
- KHÔNG đổi /api/kh, /api/nd, App KH. KHÔNG đăng xuất cả quán khi gộp (A4 token cũ vẫn chạy).
- KHÔNG gộp, KHÔNG đụng main.
