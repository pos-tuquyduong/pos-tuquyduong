# BAO-MAT-POS-1 — kế hoạch (CHỜ CHỦ QUÁN DUYỆT, chưa sửa code)

Đọc trên `b8a9cbd` (PHIEU: BAO-MAT-POS-1, cha = main `e0a7d96`). Mọi số dòng dưới đây đọc trong lượt này.

## 0. Code thật — đối chiếu với phiếu (K1)

| Phiếu nói | Code thật (đọc lượt này) | Khớp? |
|---|---|---|
| `PUT /auth/password` dùng compareSync, không giới hạn, 500 lộ `err.message` | `server/routes/auth.js:134–174`: `compareSync` :157, `hashSync` :164, `new_password.length` :144 (object → không ném nhưng `{length:9}` lọt → hashSync ném → 500), `res.status(500).json({ error: err.message })` :172 | khớp |
| màn quầy không gọi cửa này | `client/src/utils/api.js:290` có `changePassword`; grep `changePassword` trong `client/src/pages` = 0 | khớp |
| `datPinChuQuan` so mật khẩu bằng compareSync, không giới hạn | `server/utils/pinChuQuan.js:41` | khớp |
| `users.js` POST nhận role tuỳ ý; PUT đổi role tuỳ ý; reset mật khẩu bất kỳ ai; DELETE owner khi ≥2 | `server/routes/users.js:38` (`role = 'staff'` từ thân, không kiểm), :86–102, :116–136, :251–258 | khớp |
| `authenticate` không có số phiên | `server/middleware/auth.js:38–62` — chỉ `jwt.verify` + đọc user + `is_active` | khớp |
| THÊM — lỗ phiếu chưa ghi | `users.js:87` chỉ coi là "tắt owner" khi `is_active === false`; gửi `is_active: 0` thì :102 vẫn ghi 0 → **tắt được owner CUỐI** (luật cũ có lỗ). Sửa cùng chỗ (A3 "giữ luật cũ"). | mới |

## 1. Thiết kế — mỗi phần phương án A / B

### P1. Đếm lần sai mật khẩu nhân viên + so mật khẩu (A1, A2)
- **A (chọn):** file MỚI `server/utils/gioiHanMatKhau.js` (~40 dòng) — MỘT hàm `soMatKhauNhanVien(userId, matKhau)`:
  giữ lượt ĐỒNG BỘ theo `userId` (Map trong bộ nhớ, 5 lần / 15 phút từ lần thử đầu — cùng khuôn `gioiHanDangNhap.js:21–44`,
  dùng lại hằng `SAI_TOI_DA_CAP` / `KHOA_PHUT` của file đó, không chép số) → đọc băm → `await bcrypt.compare` → đúng thì xoá đếm.
  Trả `{}` hoặc `{ loi: [status, code, lời] }` (cùng dạng `pinChuQuan.js:29`). Kèm `kiemMatKhauMoi(mk)`: chuỗi, ≥ 6 ký tự, ≤ 72 byte
  (bcrypt bỏ im lặng phần sau 72 byte — khuôn `matKhauKhach.js:19`). `auth.js` PUT /password và `pinChuQuan.datPinChuQuan` cùng gọi hàm này
  → hai cửa dùng CHUNG một bộ đếm theo tài khoản (A2 "sai 5 lần → khoá như A1").
- **B:** thêm hai hàm vào `gioiHanDangNhap.js` (dùng lại `don`/`tang`). Ít hơn ~10 dòng nhưng trộn "đăng nhập theo tên+IP" với "người đã đăng
  nhập theo id" trong một file, và file đó không đọc CSDL. → chọn A vì rõ việc; chênh ~10 dòng.
- **Đếm trong bộ nhớ** (như DANG-NHAP-2, Render 1 máy): khởi động lại thì về 0. Cửa này cần token đăng nhập hợp lệ (kẻ đoán đã phải có phiên),
  nên không cần bảng mới. (Câu hỏi Q5.)
- Lượt giữ TRƯỚC khi so → 6 yêu cầu gửi cùng lúc chỉ được so tối đa 5 lần (ca hai người cùng bấm).

### P2. `PUT /auth/password` (A1)
Viết lại thân route (~30 dòng thay ~40): kiểm `typeof current_password === 'string'` + `kiemMatKhauMoi(new_password)` → 400
`YEU_CAU_KHONG_HOP_LE` / `MAT_KHAU_YEU`; `soMatKhauNhanVien` → 400 `MAT_KHAU_SAI` / 429 `QUA_NHIEU_LAN`; đúng → MỘT câu
`UPDATE pos_users SET password = ?, phien_so = phien_so + 1 WHERE id = ?` (băm `await bcrypt.hash`), ký token MỚI mang `pv` mới, trả `{ success, token }`.
`catch` → 500 `{ error: 'Lỗi máy chủ — thử lại', code: 'LOI_MAY_CHU' }` + `console.error` (không lộ `err.message`).

### P3. `datPinChuQuan` (A2)
Dòng :40–41 thay bằng `const so = await soMatKhauNhanVien(user.id, matKhau); if (so.loi) return so;` (+ `QUA_NHIEU_LAN: [429, …]` trong `LOI`
nếu hàm chung không tự mang). Phần PIN (:42–51, `kiemPinChuQuan`) không đổi. ~3 dòng.

### P4. `users.js` — ai được chạm tài khoản nào (A3)
- **A (chọn):** MỘT hàm trong `users.js` `chanChamChuQuan(req, dich, vaiTroMoi)` → trả lời 403 `CHI_CHU_QUAN` khi người gọi KHÔNG phải owner và
  (`dich?.role === 'owner'` hoặc `vaiTroMoi === 'owner'`). Gọi ở POST (dich = null, vaiTroMoi = role), PUT /:id, PUT /:id/password, DELETE /:id.
  Hằng `VAI_TRO = ['owner', 'manager', 'staff']` một chỗ (đúng 3 vai trò `database.js:1050–1084` gieo + màn `Settings.jsx:1735–1737`);
  role lạ → 400 `VAI_TRO_KHONG_HOP_LE`. PUT /:id: role gửi lên KHÁC role hiện tại mà `dich.id === req.user.id` → 403 `KHONG_TU_DOI_VAI_TRO`
  (role gửi lên BẰNG role cũ vẫn qua — màn Sửa luôn gửi kèm role, `Settings.jsx:565–568`). Luật owner cuối: "tắt" = `is_active !== undefined && !is_active`
  (vá lỗ `is_active: 0`). Mọi 500 → `LOI_MAY_CHU` không lộ chữ. Mật khẩu mới ở POST + reset qua `kiemMatKhauMoi`, băm `await bcrypt.hash`.
- **B:** middleware riêng đọc `:id` → không dùng được cho POST (không có :id) và phải đọc user hai lần. Dài hơn. → A.
- Ước lượng: users.js +~35 / −~15.

### P5. Số phiên nhân viên (A4)
- `server/nang_cap/044_phien_nhan_vien.js` (số trống kế tiếp: 043 là cuối — `ls server/nang_cap`): `themCot('pos_users', 'phien_so INTEGER NOT NULL DEFAULT 0')`
  — chỉ THÊM, `themCot` tự chép bảng sao lưu (`nang_cap/chay.js:21–27`). Khuôn `038_mat_khau_khach.js:11`. ~8 dòng.
- `auth.js` `/login` :68–72: ký thêm `pv: Number(user.phien_so) || 0` (đúng phần Cấm cho phép). `user` ở :40 là `SELECT *` nên đã có cột.
- `middleware/auth.js` :41–45: đổi thành `SELECT *` rồi dựng `req.user` đúng 5 trường cũ (không đưa `password` ra `/me`), thêm
  `if ((Number(decoded.pv) || 0) !== (Number(u.phien_so) || 0)) → 401 { code: 'INVALID_TOKEN' }`. Dùng `SELECT *` (không ghi tên cột `phien_so`)
  để nếu bước 044 chưa chạy thì quầy VẪN đăng nhập được (cả hai vế coi 0). Mã 401 dùng lại `INVALID_TOKEN` — có trong danh sách "phiên chết"
  của quầy (`client/src/utils/api.js:25,48`) → quầy tự về màn đăng nhập, **không phải sửa / build client**.
- Tăng `phien_so` (cùng câu UPDATE, không câu riêng): `PUT /auth/password` (người tự đổi nhận token mới); `PUT /users/:id/password`;
  `PUT /users/:id` khi role ĐỔI hoặc is_active ĐỔI (`phien_so = phien_so + CASE …`).
- Token cũ không có `pv` (đang nằm trên quầy lúc gộp + mọi bài thử cũ ký `{ userId }` trơn) → coi `pv = 0` = `phien_so` mặc định 0 → VẪN chạy
  (không đăng xuất cả quán).
- `backup.js`: KHÔNG sửa. Xuất `pos_users` là `SELECT *` (`backup.js:31–48`) nên cột mới tự đi theo; khôi phục chèn cột ∩ bảng. Khôi phục file cũ đưa
  `phien_so` về số cũ CÙNG LÚC đưa băm mật khẩu về bản cũ — nhất quán, không mở lỗ mới (ghi Phát hiện). Khôi phục chỉ owner (`backup.js:439`).
- **B:** bảng riêng "phiên bị thu hồi" — thêm bảng, thêm câu đọc mỗi yêu cầu. Dài hơn, không lợi gì. → A.

### P6. Client — KHÔNG sửa
Màn quầy không gọi `PUT /auth/password`; reset / sửa / xoá nhân viên đã hiện `error` từ máy chủ qua `baoLoiTu` (`Settings.jsx:583,593,602,626`). Lựa chọn
"Owner" trong ô Vai trò vẫn hiện cho quản lý — chọn thì máy chủ trả 403 với lời rõ. (Giấu lựa chọn là việc giao diện, ngoài mục tiêu — ghi Phát hiện.)

## 2. Ngân sách
Code: gioiHanMatKhau.js ~40 · auth.js ±35 · users.js ±50 · middleware ±10 · pinChuQuan ±4 · 044 ~8 → **~150 dòng** (≤ 200).
Thử: `cong_cu/thu_BAOMATPOS1.js` ~330 dòng (khuôn `thu_DANGNHAP2.js`: router thật + kho thử tạm + HTTP thật + lệch `Date.now`), + 1 dòng
`chayBaiThat` ở `kiem_tra_truoc_khi_giao.js` (THÊM phép, được phép theo CLAUDE.md §6). Đột biến `viec/BAO-MAT-POS-1/dot_bien.py`.

## 3. Ca thử ↔ nghiệm thu (1-1)

**A1** (route thật auth.js, người A staff):
- A1.1 sai mật khẩu cũ lần 1–5 → 400 `MAT_KHAU_SAI`; lần 6 → 429 `QUA_NHIEU_LAN`; lần 7 gõ ĐÚNG → vẫn 429, mật khẩu KHÔNG đổi (đăng nhập mật khẩu cũ vẫn được).
- A1.2 ngưỡng: sai 4 lần rồi đúng → 200 (ngay dưới ngưỡng); sau đúng bộ đếm về 0 → sai thêm 5 lần mới 429 (đặt lại bộ đếm).
- A1.3 lệch `Date.now` +15 phút +1s → thử lại được (200 khi đúng); +14 phút → vẫn 429 (ca ngay trên/dưới).
- A1.4 hai người cùng bấm: 8 yêu cầu sai gửi CÙNG LÚC → đúng 5 cái 400, 3 cái 429; đếm số lần `bcrypt.compare` thật = 5.
- A1.5 `current_password` object / số / mảng → 400 `YEU_CAU_KHONG_HOP_LE` (không 500); `new_password` 5 ký tự → 400 `MAT_KHAU_YEU`; 6 ký tự → 200 (K5); 73 byte
  → 400; 72 byte → 200; `new_password` object `{length: 9}` → 400.
- A1.6 lỗi CSDL giả (đóng / ném ở queryOne) → 500 `LOI_MAY_CHU`, thân KHÔNG chứa chữ lỗi nội bộ đã gài.
- A1.7 mọi lỗi có `code` (lặp qua các ca trên).
- A1.8 đếm theo TÀI KHOẢN: A sai 5 lần → B (tài khoản khác, cùng IP) đổi mật khẩu vẫn 200.
- A1.9 dùng bcrypt async: đếm `compareSync` / `hashSync` được gọi trong route = 0 (thay bằng bọc `bcrypt.compareSync` ném lỗi khi chạy route).

**A2** (route thật `POST /membership/pin-chu-quan`, owner):
- A2.1 sai mật khẩu đăng nhập 5 lần ở cửa PIN → lần 6 → 429 `QUA_NHIEU_LAN`, PIN KHÔNG đổi.
- A2.2 chung bộ đếm: sai 3 lần ở `/auth/password` + 2 lần ở PIN → lần kế ở CẢ HAI cửa → 429.
- A2.3 hành vi PIN giữ: mật khẩu đúng + PIN cũ sai 5 lần → 423 `PIN_CHU_QUAN_KHOA` như cũ; đặt PIN lần đầu đúng → 200 (K5).
- A2.4 không còn `compareSync` trong `pinChuQuan.js` (đột biến đưa lại phải đỏ ở A1.9-kiểu cho PIN).

**A3** (route thật users.js; quản lý `ql` role manager được cấp `manage_users`):
- A3.1 ql tạo người role 'owner' → 403 `CHI_CHU_QUAN`, không có dòng mới.
- A3.2 ql đổi role của chính mình → 'owner' → 403; ql đổi role nhân viên S → 'owner' → 403; ql hạ owner phụ O2 → 'staff' → 403.
- A3.3 ql reset mật khẩu owner → 403, băm owner không đổi; ql sửa tên / tắt / xoá owner → 403.
- A3.4 role lạ ('admin', 'OWNER', '', object) ở POST và PUT → 400 `VAI_TRO_KHONG_HOP_LE`.
- A3.5 tự đổi role của mình: owner đổi mình → 'staff' (còn owner khác) → 403 `KHONG_TU_DOI_VAI_TRO`; owner gửi role = 'owner' + tên mới cho chính mình → 200 (K5, màn Sửa).
- A3.6 K5 ql với nhân viên thường: tạo staff / manager → 201; sửa tên, đổi role staff↔manager, tắt / bật, reset mật khẩu, xoá staff → 200.
- A3.7 K5 owner làm mọi việc như cũ: tạo owner, nâng / hạ owner phụ, reset mật khẩu owner phụ, xoá owner phụ → 200/201.
- A3.8 luật cũ: hạ / tắt (`false` VÀ `0`) / xoá owner cuối → 400 (ca `is_active: 0` ĐỎ trên gốc).
- A3.9 500 ở users.js không lộ chữ lỗi nội bộ.
- A3.10 staff không có manage_users → 403 `PERMISSION_DENIED` như cũ (cổng cũ không bị đổi).

**A4** (router thật auth.js + users.js + middleware thật; kho thử đã chạy bước 044):
- A4.1 A tự đổi mật khẩu → token cũ gọi `/auth/me` → 401 `INVALID_TOKEN`; token MỚI trong thân trả về → 200.
- A4.2 owner reset mật khẩu của S → token cũ của S → 401; S đăng nhập mật khẩu mới → 200.
- A4.3 owner đổi role S → token cũ S 401; owner tắt rồi bật lại S → token trước khi tắt 401 (chặn "sống lại").
- A4.4 owner chỉ sửa tên S (role, is_active không đổi) → token S VẪN 200 (K5).
- A4.5 token ký kiểu cũ `{ userId }` không `pv` → 200 khi `phien_so = 0` (không đăng xuất cả quán).
- A4.6 token có `pv` mà cột `phien_so` CHƯA có (kho chưa chạy 044) → vẫn 200 (`SELECT *`, cả hai vế 0) — K5 cho máy nâng cấp hỏng.
- A4.7 `/auth/me` không trả `password` / `phien_so` (danh sách trắng 5 trường, so BẰNG).
- A4.8 bước 044: chạy hai lần không đổi gì; bảng có dòng → có `_sao_luu_044_pos_users`.
- A4.9 đăng nhập ký `pv` = `phien_so` hiện tại (giải mã token).

**A5** — mục 4 dưới đây (bảng K4) + ca A3.x/A4.x phủ từng route.
**A6** — các ca trên; ĐỎ trên gốc ở A1.1, A1.5, A1.6, A2.1, A3.1–A3.4, A3.8, A4.1–A4.3 (gốc không có khoá / số phiên). Đột biến mục 5.
**A7** — `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay`.

## 4. K4 — mọi chỗ so / đặt mật khẩu nhân viên và mọi route đổi `pos_users` (grep lượt này)

`grep -rn "pos_users" server` + `grep -rn "bcrypt" server`:

| Chỗ | Việc | Xử lý |
|---|---|---|
| `routes/auth.js:40–44` `/login` | so mật khẩu (async, đã giới hạn DANG-NHAP-2) | chỉ thêm `pv` khi ký (:68) |
| `routes/auth.js:157,164` `PUT /password` | so + đặt (sync) | P2 |
| `utils/pinChuQuan.js:40–41` | so mật khẩu (sync) | P3 |
| `routes/users.js:54` POST | đặt (sync), role tuỳ ý | P4 |
| `routes/users.js:96–102` PUT /:id | đổi role / is_active | P4 + P5 |
| `routes/users.js:129–130` PUT /:id/password | đặt (sync), mọi người | P4 + P5 |
| `routes/users.js:260` DELETE | xoá | P4 |
| `routes/auth.js:62–65` | ghi last_login | không đổi |
| `database.js:1038–1043` seed admin | đặt admin / admin123 role owner | không đổi (ngoài Phạm vi). **[Sửa sau soát vòng 3 — câu cũ "chạy 1 lần, không có người gọi" SAI (K1):** `initDatabase` (database.js:38) gọi `seedDefaultData` MỖI lần khởi động, tạo lại admin / admin123 khi không có tên `admin` → ghi Phát hiện GẤP.] |
| `nd/cauNoi.js:13–14`, `nd/xacThuc.js:26` | /api/nd ĐỌC + so (đã có giới hạn) | không đổi (Cấm); phát hiện: vé nd KHÔNG hết khi đổi mật khẩu POS — ghi Phát hiện |
| `routes/backup.js:87` + `/restore` | ghi đè `pos_users` (chỉ owner) | không đổi (P5) |
| `middleware/auth.js:41–45` | đọc user mỗi yêu cầu | P5 |
| `routes/users.js:193` `PUT /permissions/:role` | quyền (không đổi pos_users) | KHÔNG đụng (Cấm, KHO-SUA-LOAT-1 B4) |

## 5. Đột biến (mỗi vế chặn một cái, có đối chứng) — `viec/BAO-MAT-POS-1/dot_bien.py`
- `BV-giu-luot` bỏ giữ lượt (luôn cho so) → A1.1 đỏ. `VS-giu-sau-so` giữ lượt SAU khi so → A1.4 đỏ. `VS-nguong-6` ngưỡng 6 → A1.1/A1.2 đỏ.
- `VS-khong-dat-lai` không xoá đếm khi đúng → A1.2 đỏ. `VS-dem-theo-ip` khoá theo IP thay tài khoản → A1.8 đỏ. `VS-het-han-sai` hết hạn 16 phút → A1.3 đỏ.
- `BV-kieu-chuoi` bỏ kiểm kiểu → A1.5 đỏ. `VS-72-ky-tu` đếm ký tự thay byte → A1.5 (73 byte có dấu) đỏ. `BV-lo-loi` trả `err.message` → A1.6 đỏ.
- `BV-pin-dung-chung` pinChuQuan quay về compareSync riêng → A2.1/A2.2 đỏ.
- `BV-chi-chu-quan-post` / `-put` / `-reset` / `-xoa` bỏ từng chỗ gọi `chanChamChuQuan` → A3.1 / A3.2 / A3.3 đỏ (mỗi cái riêng).
- `VS-chi-xet-dich` chỉ xét role của người bị chạm (bỏ vế `vaiTroMoi === 'owner'`) → A3.1/A3.2 (nâng staff) đỏ.
- `BV-vai-tro-la` bỏ kiểm danh sách vai trò → A3.4 đỏ. `BV-tu-doi-vai-tro` → A3.5 đỏ. `VS-tu-doi-chan-ca-giu-nguyen` chặn cả khi role bằng cũ → A3.5 K5 đỏ.
- `BV-owner-cuoi-so-0` quay về `=== false` → A3.8 đỏ.
- `BV-so-phien` middleware bỏ so `pv` → A4.1–A4.3 đỏ. `VS-pv-thieu-la-loi` token không `pv` bị 401 → A4.5 đỏ. `BV-tang-reset` / `BV-tang-doi-mk` /
  `BV-tang-vai-tro` / `BV-tang-tat` bỏ tăng phiên ở từng chỗ → A4.2 / A4.1 / A4.3 đỏ riêng. `VS-tang-moi-lan-sua` tăng cả khi chỉ đổi tên → A4.4 đỏ.
  `VS-chon-cot` middleware ghi tên cột `phien_so` trong SELECT → A4.6 đỏ. `BV-ky-pv` login không ký `pv` → A4.9 đỏ (và A4.1 token mới).
- Đối chứng: chạy bài trên bản sao chưa đột biến → xanh. Luật sập: bài không in dòng tổng = KHÔNG tính là bắt.

## 6. Luồng hợp lệ KHÔNG được chặn (K5) — mỗi luồng một ca
1. Đăng nhập quầy như cũ (thu_DANGNHAP2 chạy lại, không sửa) + A4.9.
2. Token cũ trên quầy lúc gộp — A4.5. Kho chưa chạy 044 — A4.6.
3. Owner sửa tên chính mình (màn gửi kèm role) — A3.5.
4. Quản lý có manage_users quản lý staff / manager — A3.6.
5. Owner làm mọi việc với owner phụ — A3.7.
6. Người tự đổi mật khẩu vẫn ở lại máy (token mới) — A4.1.
7. Đặt PIN chủ quán lần đầu / đổi PIN có PIN cũ — A2.3.
8. Sửa tên nhân viên không đăng xuất họ — A4.4.
9. Hơn 50 bài thử cũ ký `{ userId }` trơn — `npm test` xanh là bằng chứng.

## 7. Câu hỏi cho chủ quán (đề xuất của mình ở mỗi câu — bạn chỉ cần xác nhận)
- **Q1 — chủ quán tự đặt lại mật khẩu CỦA MÌNH ở trang Nhân viên** (nút chìa khoá, không hỏi mật khẩu cũ): sau khi đặt, máy đang dùng sẽ bị
  đăng xuất, đăng nhập lại bằng mật khẩu mới. **Đề xuất: chấp nhận** (không sửa màn). Cách khác: máy chủ trả vé mới và màn lưu lại — phải sửa
  + build màn Cài đặt.
- **Q2 — đổi vai trò hoặc tắt / bật nhân viên** thì máy người đó đang dùng cũng phải đăng nhập lại. **Đề xuất: có** (đúng A4). Quyền thật đã đổi
  ngay từ trước (máy chủ đọc vai trò mỗi lần), đây chỉ là "đăng xuất cho sạch".
- **Q3 — danh sách vai trò** = đúng 3 cái đang có `owner · manager · staff`, ghi một chỗ trong `users.js`. Vai trò lạ → từ chối. **Đề xuất: đồng ý.**
- **Q4 — bộ đếm sai mật khẩu nằm trong bộ nhớ máy chủ** (như đăng nhập DANG-NHAP-2): máy chủ khởi động lại thì đếm về 0. **Đề xuất: đồng ý** —
  muốn thử cửa này phải đang đăng nhập sẵn.
- **Q5 — quản lý vẫn thấy chữ "Owner" trong ô Vai trò**; chọn thì máy báo "Chỉ chủ quán…". Giấu chữ đó là việc giao diện. **Đề xuất: để việc sau**
  (ghi Phát hiện), việc này chỉ khoá ở máy chủ.

- **Q6 — xoá owner khi chỉ còn owner đã tắt** (xem mục 8): **đề xuất: sửa luôn** (1 dòng, cùng hàm).

## 8. Phát hiện (ngoài phạm vi, không sửa)
- Vé `/admin` App KH (`nd/xacThuc.js:32`) không hết khi đổi / đặt lại mật khẩu POS (Cấm đụng /api/nd).
- `users.js:253` đếm owner khi XOÁ tính cả owner đã tắt, còn :89 khi HẠ / TẮT chỉ đếm owner đang bật → xoá owner đang bật duy nhất được khi còn
  một owner đã tắt → quán còn 0 owner đăng nhập được. Phiếu bảo "giữ luật cũ" → hỏi: sửa luôn (đếm `is_active = 1` ở DELETE, 1 dòng) hay để?
  **Đề xuất: sửa luôn trong việc này** (cùng hàm, cùng loại lỗ với `is_active: 0`). → ghi thêm là **Q6**.
- `PUT /users/permissions/:role` nhận role tuỳ ý — thuộc KHO-SUA-LOAT-1 B4.

## 9. Sửa kế hoạch sau soát (agent phụ chỉ đọc, 02.12) — các điểm dưới đây THẮNG mục 1–6 khi lệch
1. **Ngắn hơn (P1):** `gioiHanMatKhau.js` KHÔNG chép Map / `don` / `tang` — gọi thẳng `giuLuot('nv#' + id, '')` / `dangNhapDung('nv#' + id, '')`
   của `gioiHanDangNhap.js:33,47` (khoá "IP" giả `nv#<id>` 20 lần không bao giờ tới trước cặp 5 lần → đúng 5 lần / tài khoản; câu số phút có sẵn).
   **[Sửa sau soát vòng 1 — câu trước SAI (K1):** gõ đúng chỉ trả 1 lượt ở bộ đếm "IP" nên vẫn có TRẦN 20 lần sai / 15 phút dù xen lần đúng
   (chạy thử: 4 sai + 1 đúng lặp lại → lượt 25 gõ đúng 429). Chặt hơn phiếu, không phải lỗ; khoá bằng ca A1.2c.]
   File còn ~20 dòng (so mật khẩu + `kiemMatKhauMoi`). Ca A1.8 thêm: sai 5 lần ở tài khoản A KHÔNG làm đăng nhập `/login` của A từ một IP bị chặn
   (hai bộ đếm tách khoá).
2. **Đua khi tự đổi mật khẩu (P2/P5):** đọc `phien_so` cũ cùng lúc đọc băm; ghi `UPDATE … SET password = ?, phien_so = cũ + 1 WHERE id = ? AND phien_so = cũ`,
   `changes ≠ 1` → 409 `THU_LAI` (không ký vé); ký vé `pv = cũ + 1`. Ca A4.10: chủ quán reset mật khẩu của A xen giữa lúc A so xong và lúc A ghi
   (gài trễ) → A nhận 409, vé cũ của A 401.
3. **Một vị từ ở `PUT /users/:id` (K4):** chuẩn hoá MỘT lần `vaiTroMoi` (undefined / null = không đổi) và `batMoi` (`is_active` → 0/1; chuỗi `"0"` / `"false"`
   tính là tắt), rồi DÙNG CHUNG cho: kiểm owner cuối, kiểm tự đổi vai trò, `chanChamChuQuan`, tăng phiên, và câu ghi. Ca A3.8 thêm `is_active: "0"`.
4. **Ca thêm:** A2.1b lần 6 ở cửa PIN gõ ĐÚNG mật khẩu → vẫn 429. A3.5b quản lý tự đổi manager → staff → 403 `KHONG_TU_DOI_VAI_TRO`. A3.6b POST
   không gửi `role` → 201, role = 'staff' (mặc định là hành vi). A3.11 POST và reset: mật khẩu object / 73 byte → 400, 72 byte → 200/201; `hashSync` = 0
   ở users.js. A4.4 gửi ĐÚNG thân màn quầy `{ display_name, role: <không đổi> }` (`Settings.jsx:565–568`); A4.3 tắt / bật gửi `{ is_active: !x }`
   (`Settings.jsx:590`). Đột biến thêm: `VS-pv-sau-ghi` (đọc phien sau UPDATE, bỏ `AND phien_so = cũ`) → A4.10 đỏ; `VS-chuoi-0` → A3.8 đỏ.
5. **Phát hiện thêm (ngoài phạm vi / chỉ ghi):**
   - `server/routes/membership.js:66–67` (không trong Phạm vi): 500 của cửa PIN chủ quán trả `err.message` — `soMatKhauNhanVien` không tự ném (lỗi CSDL
     thì vẫn lộ ở đó). Đề xuất việc sau.
   - Khôi phục bản sao lưu: file trước bước 044 → `phien_so` về 0 → vé `pv ≥ 1` bị 401 (cả quán đăng nhập lại — an toàn, chỉ phiền); file có người
     đã bị xoá → người đó trở lại với id cũ, vé cũ sống lại (chỉ owner khôi phục được).
6. **Q7 — băm mật khẩu nhân viên nằm trong tệp sao lưu** (`backup.js:87` không `boCot`; tệp toàn bộ `dungTepSaoLuu` :265 đi cả qua cửa `/tu-dong` :325 tự gửi
   mỗi đêm sang Google). Ai cầm tệp có thể dò mật khẩu nhân viên / chủ quán ngoài máy. `backup.js` có trong Phạm vi nhưng nghiệm thu không nhắc.
   Bỏ cột `password` khỏi tệp thì khôi phục trang "Tài khoản nhân viên" sẽ hỏng (cột bắt buộc) → phải đổi luôn: trang đó không khôi phục nữa
   (thêm vào danh sách không khôi phục). **Đề xuất: làm trong việc này** (≈2 dòng: `boCot: ['password']` + đưa `pos_users` vào `BANG_KHONG_KHOI_PHUC`;
   ca thử: tệp xuất không có cột password; khôi phục trang nhân viên → 400 như trang tiền). Bạn không đồng ý thì để nguyên và ghi việc sau.
