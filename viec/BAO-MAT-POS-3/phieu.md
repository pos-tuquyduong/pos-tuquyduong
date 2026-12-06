# BAO-MAT-POS-3 — Quản lý không tự tạo quản lý / tự đặt lại mật khẩu qua đường quản trị; đăng nhập và phân quyền không lộ lỗi nội bộ

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (main eb5eab8c). Máy: Claude Code · OPUS. Việc BẢO MẬT → **Chờ duyệt kế hoạch**.
     Khung đã duyệt: claude/DUYET_TRUOC_10122026.md mục BAO-MAT-POS-3 (chủ quán 03.12). Chủ quán 04.12 18:54 "mở hết phiên đi".
     CHAT ĐÃ ĐỌC: server/routes/users.js:54 POST / (checkPermission manage_users → `chanChamChuQuan(req, res, null, role)` — chỉ chặn chạm CHỦ QUÁN, chưa chặn quản lý tạo
     quản lý), :94 PUT /:id, :146 PUT /:id/password (đặt lại mật khẩu bất kỳ người nào trừ chủ quán — kể cả CHÍNH MÌNH, bỏ qua bước nhập mật khẩu cũ của /auth/password),
     :230 PUT /permissions/:role, :266 `res.status(500).json({ error: err.message })` (lộ lỗi nội bộ); server/routes/auth.js:29 POST /login, :100 cùng lỗi lộ `err.message`,
     :139 PUT /password (đổi mật khẩu của mình — đường đúng). Phát hiện BAO-MAT-POS-1 (02.12): membership.js lộ chữ lỗi nội bộ. -->

**Chờ duyệt kế hoạch** — viết `ke_hoach.md` rồi DỪNG. Trong khung → chat duyệt thay.

## Nghiệm thu
- A1 Người không phải chủ quán KHÔNG tạo được tài khoản vai trò quản lý (hoặc vai trò có `manage_users` / `manage_permissions`) và KHÔNG nâng ai lên các vai trò đó (POST / và
  PUT /:id) → 403 `KHONG_DU_QUYEN`. Chủ quán vẫn làm được (K5).
- A2 `PUT /users/:id/password` với `:id` = chính mình → 403 `DUNG_DOI_MAT_KHAU_CUA_MINH` (phải qua `/auth/password` có mật khẩu cũ). Quản lý đặt lại mật khẩu NHÂN VIÊN vẫn được;
  quản lý đặt lại mật khẩu QUẢN LÝ KHÁC → 403 (chỉ chủ quán).
- A3 `/auth/login`, `/users/permissions*`, `/users/*`, `routes/membership.js`: lỗi 500 chỉ trả `{ error: '<câu tiếng Việt>', code }` qua hàm lỗi chung đang có (`loiMayChu`),
  không trả `err.message`. grep cả ba file + mọi route `res.status(500).json({ error: err.message` trong server/routes/ (K4) — ghi số chỗ; chỗ ngoài Phạm vi → Phát hiện.
- A4 `cong_cu/thu_BAOMATPOS3.js` ĐỎ trên gốc: từng vế A1 / A2 (một ca chỉ vi phạm một phép); ca K5 chủ quán làm được hết; ca nhân viên đổi mật khẩu của mình qua /auth/password vẫn
  được; ca lỗi kho giả → body không chứa chuỗi lỗi gốc. Đột biến VS- + BV- mỗi vế + đối chứng. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.

## KHÔNG làm
- Không đổi màn đăng nhập. Không đổi phân quyền đang chạy đúng. Không đổi cách băm mật khẩu / phiên.

## Phạm vi
- client/src/pages/Settings.jsx
- client/dist/**
- client/dist/assets
- client/dist/icons
- client/dist/index.html
- client/dist/manifest.json
- client/dist/sw.js
- client/dist/vite.svg
- viec/BAO-MAT-POS-3/**
- server/routes/users.js
- server/routes/auth.js
- server/routes/membership.js
- server/middleware/auth.js
- server/utils/helpers.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~120 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
không (bước 058 để trống nếu không cần)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chat POS bàn 46 duyệt kế hoạch (05.12.2026 08:40 — duyệt theo DUYET_TRUOC_10122026)
- Câu 1 CÓ: tắt / xoá / hạ vai trò / đổi tên tài khoản vai trò quản trị — cùng luật "chỉ chủ quán" (mỗi vế một ca + đột biến).
- Câu 2 CÓ: sửa ca A3.6 / A3.6c của thu_BAOMATPOS1.js theo hành vi mới (bài SỬA thường — cần ca đỏ trên gốc, luật §6.8).
- Phát hiện nút "Đổi mật khẩu" ở dòng của chính mình: thêm `client/src/pages/Settings.jsx` + `client/dist/**` vào Phạm vi — ẩn nút đặt lại mật khẩu / xoá / tắt ở dòng
  của chính mình và ở dòng vai trò quản trị khi người đăng nhập không phải chủ quán (chỉ ẩn nút — máy chủ vẫn là khoá). 55 chỗ lộ lỗi ở 15 file khác: việc sau.
