# Kế hoạch BAO-MAT-POS-3 — chờ duyệt (phiếu: "Chờ duyệt kế hoạch")

Mốc code: `fbc3065` (PHIEU: BAO-MAT-POS-3). Mọi số dòng dưới đây đọc trong lượt này.

## 0. Hiện trạng (code thật)

| Chỗ | Hành vi hôm nay |
|---|---|
| `server/routes/users.js:23-27` `chanChamChuQuan` | chỉ chặn người KHÔNG phải owner chạm owner / tạo-nâng thành owner (403 `CHI_CHU_QUAN`) |
| `users.js:54` POST / (`:63`) | quản lý có `manage_users` tạo được tài khoản `manager` |
| `users.js:94` PUT /:id (`:106`, `:108-114`) | quản lý nâng `staff → manager` được; không tự đổi vai trò mình |
| `users.js:146` PUT /:id/password (`:153`) | đặt lại mật khẩu BẤT KỲ ai trừ owner — kể cả chính mình (bỏ qua mật khẩu cũ của `/auth/password`), kể cả quản lý khác |
| `users.js:266` PUT /permissions/:role | `res.status(500).json({ error: err.message })` |
| `server/routes/auth.js:100` POST /login | `res.status(500).json({ error: err.message })` (chú thích `:131` còn ghi "/login giữ nguyên — Cấm" của BAO-MAT-POS-1) |
| `server/routes/membership.js:33,46,55,67,114,132` | 6 chỗ `res.status(500).json({ error: err.message })` |
| `server/middleware/auth.js:26` `loiMayChu` | hàm lỗi chung đã có: lỗi mạng kho → 503 `KHO_MAT_KET_NOI`, còn lại log + `{ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' }` |
| `server/database.js:1085,1092` | gieo `manager.manage_users = 0`, `manager.manage_permissions = 0` (chủ quán bật được ở màn Phân quyền) |

`grep -n "res.status(500).json({ error: err.message" server/routes/*.js` → **63 chỗ / 18 file**; trong Phạm vi: users 1 · auth 1 · membership 6 = **8 chỗ**;
ngoài Phạm vi **55 chỗ / 15 file** → Phát hiện (customers 9, discount-codes 7, reports 6, rewards 5, customers-v2 4, don-mo-rong 3, products 3,
registrations 3, tiers 3, wallets 3, damages 2, loyalty 2, orders 2, refunds 2, flash 1).

## 1. Phần A1 + A2 — vai trò quản trị chỉ chủ quán trao / đặt lại

**Định nghĩa "vai trò quản trị"** (một vị từ — K4 BAN-HANG-1): `role === 'manager'` HOẶC `pos_permissions` của vai trò đó có `manage_users` hoặc
`manage_permissions` `allowed = 1`. (owner đã do `chanChamChuQuan` lo, giữ nguyên mã `CHI_CHU_QUAN` → bài cũ A3.1–A3.3c vẫn đúng.)

- **Phương án A (chọn)** — trong `users.js`: hàm `laVaiTroQuanTri(role)` (1 câu `queryOne`) + hàm `chanQuanTri(req, res, vaiTro)` trả 403
  `KHONG_DU_QUYEN` khi người gọi không phải owner; gọi ở:
  - POST / ngay sau `chanChamChuQuan` (`:63`) với `role`;
  - PUT /:id sau `:114`, chỉ khi `doiVaiTro`, với `vaiTroMoi` (sửa tên mà màn gửi lại role cũ KHÔNG bị chặn — K5);
  - PUT /:id/password: (1) `Number(user.id) === Number(req.user.id)` → 403 `DUNG_DOI_MAT_KHAU_CUA_MINH` cho MỌI người gọi, kể cả owner (đặt TRƯỚC
    kiểm mật khẩu mới để không lộ gì); (2) `chanQuanTri(req, res, user.role)` — quản lý đặt lại mật khẩu quản lý khác → 403.
  1 file, ~25 dòng.
- Phương án B — dời vị từ vào `server/middleware/auth.js` thành middleware dùng chung. ~40 dòng, 2 file, không chỗ thứ hai dùng → bỏ (luật "hàm
  dùng ≥ 2 chỗ mới tách").

## 2. Phần A3 — 500 không lộ lỗi nội bộ

- **A (chọn)**: thay đúng 8 chỗ bằng `loiMayChu(res, err, '<việc>')` (users 1, auth 1, membership 6 + thêm `loiMayChu` vào `require` của
  membership.js). Sửa chú thích `auth.js:131`. ~10 dòng.
- B: middleware lỗi chung cho cả router (`router.use((err,…))`) — route đang tự `catch` nên không tới; phải đổi thân 8 route → nhiều dòng hơn, bỏ.

`PUT /permissions/:role` còn 2 lỗi 400 thiếu `code` (`:237`, `:241`) — thêm `code` khi chạm tới (LUAT §2): `VAI_TRO_KHONG_HOP_LE`, `YEU_CAU_KHONG_HOP_LE`.

## 3. Bài thử `cong_cu/thu_BAOMATPOS3.js` (mới, khuôn `thu_BAOMATPOS1.js`: route thật + kho tạm + HTTP thật, lỗi CSDL giả mang chữ `BI_MAT`)

Ánh xạ 1-1 nghiệm thu (mỗi ca chặn chỉ vi phạm MỘT phép):

| Ca | Nghiệm thu | Nội dung |
|---|---|---|
| T1.1 | A1 | quản lý (có manage_users) POST role `manager` → 403 `KHONG_DU_QUYEN`, không có dòng mới |
| T1.2 | A1 | quản lý PUT staff `{role:'manager'}` → 403, vẫn staff, `phien_so` không tăng |
| T1.3 | A1 (vế "có quyền") | chủ quán bật `manage_permissions` cho `staff`; quản lý POST role `staff` → 403, không có dòng mới (tắt lại quyền sau ca) |
| T1.4 | A1 (vế "vai trò quản lý" không dựa quyền) | tắt `manage_users` của manager, bật cho staff: nhân viên-có-quyền POST role `manager` → 403 |
| T1.3b | A1 (vế `manage_users`) | chủ quán bật CHỈ `manage_users` cho `staff`; quản lý POST role `staff` → 403 (tắt lại sau ca) |
| T1.6 | A1 PUT sang vai trò có quyền | `staff` có `manage_permissions`; quản lý PUT một `manager` → `{role:'staff'}` → 403, vai trò không đổi |
| T1.5 | A1 K5 | chủ quán POST manager → 201; PUT staff→manager → 200; quản lý sửa tên mình (role gửi lại = manager) → 200; quản lý tạo staff → 201; chủ quán tạo / nâng sang `staff` đang có `manage_permissions` → 201 / 200 |
| T2.1 | A2 | chủ quán `PUT /users/<mình>/password` → 403 `DUNG_DOI_MAT_KHAU_CUA_MINH`, băm không đổi (chỉ vi phạm phép "của mình") |
| T2.2 | A2 | quản lý đặt lại mật khẩu quản lý khác → 403 `KHONG_DU_QUYEN`, băm không đổi |
| T2.3 | A2 K5 | quản lý đặt lại mật khẩu staff → 200; chủ quán đặt lại mật khẩu quản lý → 200 |
| T2.4 | A4 K5 | nhân viên đổi mật khẩu của mình qua `/auth/password` (có mật khẩu cũ) → 200, đăng nhập bằng mật khẩu mới được |
| T3.1–3.8 | A3 | 8 chỗ: lỗi kho giả (câu khớp mẫu ném `BI_MAT`) → 500, `code === 'LOI_MAY_CHU'`, body KHÔNG chứa `BI_MAT` — /login, PUT /users/permissions/manager, membership status, nhat-ky, GET pin-chu-quan, POST pin-chu-quan, cap, thu-hoi |
| T3.10 | A3 đối chứng | GET /users/permissions (đã dùng `loiMayChu`, `users.js:216`) lỗi kho giả → cùng dạng 500 không lộ |
| T3.9 | A3 tĩnh | grep 3 file trong Phạm vi: 0 chỗ `json({ error: err.message` (ca đếm, chống thêm mới) |

Bài MỚI chạy trên gốc `fbc3065` phải ĐỎ ở T1.1–T1.4, T1.3b, T1.6, T2.1, T2.2, T3.1–T3.8 (T1.5, T2.3, T2.4, T3.10 xanh cả hai — ca K5 / đối chứng);
ghi `bang_chung_do.txt` + `SỐ CA thu_BAOMATPOS3.js` / `SỐ CA thu_BAOMATPOS1.js`. T3.1–T3.8 viết thành một bảng dữ liệu (một vòng lặp).

Đăng ký 1 dòng `chayBaiThat('cong_cu/thu_BAOMATPOS3.js')` trong `kiem_tra_truoc_khi_giao.js` (THÊM phép kiểm — được phép).

**Bài cũ phải đổi** (hành vi chủ quán đã duyệt đổi → LUAT §6.8, bài sửa thường, ghi `SỐ CA`, đỏ trên gốc): `cong_cu/thu_BAOMATPOS1.js`
- `:335` A3.6 "K5 quản lý tạo staff / manager → 201" → tách: staff 201 giữ K5, manager → 403 `KHONG_DU_QUYEN`;
- `:338-342` A3.6c chuỗi `staff↔manager` do quản lý làm → bỏ hai lời gọi đổi vai trò khỏi chuỗi K5 (giữ sửa tên, tắt / bật, đặt lại, xoá).
Rà các bài khác gọi `/api/pos/users`: thu_NDAPI1 (`:188`, `:288`), thu_P17 (`:105`) dùng vé chủ quán (`vePos`) → không ảnh hưởng — sẽ chạy `npm test` xác nhận.

## 4. Đột biến `viec/BAO-MAT-POS-3/dot_bien.py` (khuôn BAO-MAT-POS-1, có đối chứng, chạy từng tên)

| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| POST kiểm vai trò | `BV-TAO-QUAN-TRI` | T1.1 |
| PUT /:id kiểm vai trò | `BV-SUA-QUAN-TRI` | T1.2 |
| vị từ — vế quyền | `VS-CHI-TEN-MANAGER` (bỏ vế pos_permissions) | T1.3 |
| vị từ — vế `manage_users` | `VS-BO-MANAGE-USERS` (chỉ xét `manage_permissions`) | T1.3b |
| PUT /:id sang vai trò có quyền | (không có đột biến riêng — sau Câu 1, T1.6 bị chặn bởi CẢ vế "người bị chạm là manager"; vị từ chung đã có VS-BO-MANAGE-*) | T1.6 |
| vị từ — vế tên | `VS-CHI-THEO-QUYEN` (bỏ vế `=== 'manager'`) | T1.4 |
| PUT /:id nới (chặn cả khi không đổi / chặn cả dòng mình) | `VS-SUA-LUON-XET-VAI-MOI` · `VS-SUA-CHAN-CA-MINH` | T1.5 (K5 sửa tên) |
| đặt lại — của mình | `BV-TU-DAT-LAI` | T2.1 |
| đặt lại — của mình, vá sai | `VS-SO-CHUOI-ID` (so `req.params.id === req.user.id` — chuỗi với số, không bao giờ bằng) | T2.1 |
| đặt lại — quản trị khác | `BV-DAT-LAI-QUAN-TRI` | T2.2 |
| đặt lại — xét người gọi thay người bị đặt | `VS-DAT-LAI-XET-NGUOI-GOI` | T2.3 (K5) |
| 8 chỗ lỗi 500 | `BV-LOI-LOGIN`, `BV-LOI-QUYEN`, `BV-LOI-MS-STATUS`, `BV-LOI-MS-NHATKY`, `BV-LOI-MS-PIN-DOC`, `BV-LOI-MS-PIN-DAT`, `BV-LOI-MS-CAP`, `BV-LOI-MS-THUHOI` | T3.1–T3.8 tương ứng |
| lỗi 500 vá sai | `VS-LOI-GHEP-CHU` (một chỗ trả `'Lỗi máy chủ: ' + err.message` + code) | T3.x tương ứng |

Tên đột biến CUỐI CÙNG (đã chạy): danh sách đủ ở `trang_thai.md` mục "Chỗ vá → đột biến" và `python3 viec/BAO-MAT-POS-3/dot_bien.py --liet-ke`.

## 5. Đường song song (K4) và luồng hợp lệ không được chặn (K5)

- Song song đã rà: POST / · PUT /:id · PUT /:id/password · DELETE /:id (`:275`) · `/auth/password` (`auth.js:139`, đường đúng — không đụng).
- **Câu hỏi cho chat duyệt (không tự quyết):** nghiệm thu chỉ nói TẠO / NÂNG / ĐẶT LẠI. Hai đường cùng khuôn còn mở: quản lý **tắt / xoá / hạ
  vai trò / đổi tên** một quản lý KHÁC (PUT /:id, DELETE /:id). Đề xuất của máy: áp cùng luật "người bị chạm là vai trò quản trị → chỉ chủ quán"
  cho cả PUT /:id và DELETE /:id (+ ~4 dòng, 2 ca, 2 đột biến) — vì đặt lại mật khẩu bị chặn mà xoá / tắt được thì vẫn là lối gây hại. Chat
  không duyệt thì làm đúng nghiệm thu, ghi Phát hiện.
- Luồng hợp lệ (mỗi luồng một ca K5): chủ quán tạo / nâng / đặt lại mọi vai trò (T1.5, T2.3); quản lý tạo / sửa / đặt lại nhân viên thường
  (T1.5, T2.3, bài cũ A3.6c); quản lý sửa tên mình với role gửi lại (T1.5 + bài cũ A3.5d); dữ liệu cũ vai trò ngoài danh sách sửa tên
  (bài cũ A3.4c — `doiVaiTro` false nên không qua vị từ); nhân viên đổi mật khẩu mình qua `/auth/password` (T2.4).
- Không phải đường tiền → không có ca hai người cùng bấm. Không đổi cấu trúc DB, không thư viện mới.

Lỗi cũ thiếu `code` trong 3 file đang chạm (LUAT §2 "thêm khi chạm tới"): `users.js:237,241,285,294`, `membership.js:29,41` — thêm `code`, không đổi
chữ, không đổi status.

## 5b. Cổng trước khi báo xong
`npm test` · `node kiem_tra_truoc_khi_giao.js --day-du` · `python3 viec/BAO-MAT-POS-3/dot_bien.py` (đối chứng + mọi tên BẮT) · `/ra-soat` ·
`/soat-bao-mat` (phiếu `## Soát bảo mật: có`) · `node tu_chay/cong.js chay . fbc3065^ HEAD viec/BAO-MAT-POS-3` · dòng `HEAD ĐÃ KIỂM`.

## 6. Ngân sách
Code ~40 dòng (users ~28, auth ~2, membership ~9) ≤ 120. Thử: thu_BAOMATPOS3 ~220 + thu_BAOMATPOS1 ~6 + bộ kiểm 1 ≤ 250.

## 6b. Soát kế hoạch (agent phụ chỉ đọc)
Không ra ngoài Phạm vi; không có cách ngắn hơn đáng kể (không gộp vào `chanChamChuQuan` được — PUT gọi nó trước khi biết `doiVaiTro`, sẽ chặn
quản lý sửa tên mình, phá A3.5d). Đã bổ sung theo soát: T1.3b, T1.6, K5 chủ quán với staff có quyền, VS-SO-CHUOI-ID, T3.10, bằng chứng đỏ bài mới,
cổng 5b, `code` thiếu ở users.js:285,294 / membership.js:29,41. Bài cũ khác gọi `/users` (NDAPI1, P17, SAOLUUDEM1, KHOSUALOAT1) dùng vé chủ quán → không vỡ.

## 7. Phát hiện (ngoài Phạm vi — không sửa)
- 55 chỗ `res.status(500).json({ error: err.message })` ở 15 file route khác (bảng mục 0).
- `client/src/pages/Settings.jsx:960-965` nút "Đổi mật khẩu" hiện ở MỌI dòng kể cả tài khoản đang đăng nhập — sau vá bấm vào dòng của mình
  sẽ nhận 403 với lời "dùng Đổi mật khẩu của tôi"; màn nên ẩn nút ở dòng mình (việc giao diện sau).
