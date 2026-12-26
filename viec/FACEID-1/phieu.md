# FACEID-1 — Đăng nhập App bằng Face ID / vân tay (passkey) — phần POS

<!-- Chat Face ID soạn 25.12.2026. Chủ quán duyệt 25.12 17:20 (nguyên văn): "Duyệt kế hoạch Face ID, duyệt demo POS, có màn 7, đồng ý thư viện".
     Kế hoạch đầy đủ: Project `claude/KE_HOACH_FACEID_25122026.md`. Việc BẢO MẬT, kế hoạch ĐÃ duyệt → chạy tới hết phiếu. Model: Opus. -->

## Vì sao
Khách đăng nhập App một chạm bằng Face ID / vân tay, không gõ mật khẩu. POS giữ khoá CÔNG KHAI của từng máy, kiểm chữ ký và cấp token như đăng nhập mật khẩu.

## Chủ quán đã chốt (không hỏi lại)
1. Chỉ THÊM cửa mới dưới `/api/kh`; không đổi luồng mật khẩu / mã Zalo. Đổi mật khẩu GIỮ Face ID (như app ngân hàng). Khoá tài khoản → từ chối. Xoá tài khoản → xoá hết.
2. Quầy: đúng MỘT khối ở Khách hàng › mở khách, dưới đơn gần đây: "🔐 Đăng nhập bằng Face ID / vân tay · đang bật N máy", mỗi máy một dòng (loại máy, ngày bật, dùng gần nhất)
   + nút **Gỡ** (hỏi PIN chủ quán, ghi sổ ai gỡ, lúc nào) + câu "Khách mất máy hoặc nhờ quán tắt → bấm Gỡ…". Chưa máy nào → khối ẩn. Không cài đặt mới, không đổi màn Bán hàng.
3. Gạt bật KHÔNG hỏi mật khẩu (25.12 21:18, nguyên văn: "Không cần nhập mật khẩu lúc gạt").
4. Quầy bấm "Xoá mật khẩu App" khi khách còn máy đang bật → hỏi luôn có gỡ các máy đó không (25.12 21:20: "1 có 2 có , sửa luôn tất cả các chỗ"); chọn gỡ thì cần PIN chủ quán.
5. Thêm đúng 1 thư viện: `@simplewebauthn/server`.

## Nghiệm thu
- A. Bật: khách đang đăng nhập bật được bằng chữ ký thật; tối đa 10 máy; thử thách hết hạn / sửa / của khách khác / dùng lại → từ chối.
- B. Đăng nhập: đúng → token như mật khẩu (không `xm`); sai địa chỉ App, sai tên miền, máy chưa xác nhận người dùng, chữ ký sai, thử thách dùng lại, máy đã tắt → từ chối; quá lượt → 429.
- C. Khoá tài khoản → 403 `TK_BI_KHOA`; mở khoá → dùng lại. Đổi mật khẩu → vẫn dùng được. Xoá tài khoản → sạch khoá.
- D. Khách A không xem / tắt được máy của khách B.
- E. Quầy: xem; Gỡ cần quyền + PIN chủ quán; ghi sổ; khối ẩn khi không có máy.
- E2. Xoá mật khẩu App kèm gỡ hết máy: một giao dịch, sai PIN không xoá gì, mỗi máy một dòng sổ, không đụng khách khác; chỉ xoá mật khẩu → y như cũ. H. Ô hỏi ở quầy.
- F. Sao lưu không xuất mã khoá / khoá công khai, không khôi phục bằng file. Hợp đồng `/api/kh` khớp code.
- K5: đăng nhập mật khẩu, đổi mật khẩu, trang Khách hàng chạy như cũ.

## Phạm vi
- viec/FACEID-1/**
- server/passkey/**
- server/nang_cap/110_passkey.js
- server/routes/kh/passkey.js
- server/routes/kh/index.js
- server/routes/kh/loi.js
- server/routes/backup.js
- server/utils/xoaTaiKhoan.js
- server/index.js
- client/src/components/FaceIdKhach.jsx
- client/src/components/XoaMatKhauApp.jsx
- client/src/pages/Customers.jsx
- server/routes/customers.js
- server/utils/matKhauKhach.js
- client/dist/**
- HOP_DONG_API_KH.md
- package.json
- package-lock.json
- cong_cu/thu_*.js
- cong_cu/may_passkey_gia.js

## Việc song song
- KH-THEM-TT-1, OTP-QUAY-2, TIEN-THUA-2 cũng tăng `PHIEN_BAN`; NHAT-KY-1 sửa `server/index.js`, `xoaTaiKhoan.js`. Số phiên bản hợp đồng + số bước nâng cấp là số TẠM, lấy số kế tiếp lúc gộp.

## Ngân sách
~450 dòng code (không kể bài thử, dist, lockfile).

## Đổi cấu trúc DB
có — bước 110, chỉ THÊM một bảng.

## Thư viện mới
có — `@simplewebauthn/server` (chủ quán đồng ý 25.12 17:20)

## Soát bảo mật
có

## Cấm
- Không sửa mục hợp đồng cũ, không đổi đăng nhập mật khẩu / mã. Không gọi POS thật, không SĐT khách thật. Chỉ push `viec/FACEID-1`.
