# FACEID-1 — trạng thái (POS)

Chat Face ID làm trọn (kế hoạch Project `claude/KE_HOACH_FACEID_25122026.md`, chủ quán duyệt 25.12 17:20). Gốc: main 446a6a5c (sau KH-THEM-TT-1). Hợp đồng `/api/kh` v71.

## Ảnh hưởng (LUAT §9.1)
- ĐỔI: thêm 6 cửa `/api/kh` (`/dang-nhap/passkey/*`, `/passkey/*`), 2 cửa quầy (`/api/pos/customers/:id/passkey`), bảng `pos_kh_passkey` (bước 110), khối trong Khách hàng › mở khách, 3 tên việc trong `pos_nhat_ky_pin`.
- PHẢI GIỮ: đăng nhập mật khẩu / mã Zalo, đổi mật khẩu, khoá tài khoản, xoá tài khoản, sao lưu – khôi phục, các cửa `/customers/:id/*` cũ. Ca K5: E9, bài MATKHAU1, KHOAKH1, XOATK1, XOATB1, SAOLUU2, KHOIPHUC1, KH1.
- Thêm 25.12 21:20: `POST /customers/phone/:phone/xoa-mat-khau` nhận `{ go_may: true, pin }`; thân rỗng → câu trả lời và hành vi y như cũ (E14). Nơi gọi cửa này: chỉ `XoaMatKhauApp.jsx`.
- Không đụng tiền / điểm / ví / kho → không thêm quy tắc đối soát.
- Song song: TIEN-THUA-2 (hợp đồng số kế tiếp), OTP-QUAY-2 (`kh/index.js`), NHAT-KY-1 (`server/index.js`, `xoaTaiKhoan.js`; cần thêm chữ cho passkey_bat / passkey_tat / passkey_go). Bước 110 không trùng số.

## Chỗ vá → đột biến (`viec/FACEID-1/dot_bien.py`, 48 tên, đối chứng XANH, chạy lại sau khi ghép main 446a6a5c)
| Đột biến | Chỗ vá | Kết quả |
|---|---|---|
| `BV-XAC-NHAN-NGUOI` | `routes/kh/passkey.js` | BẮT |
| `VS-ORIGIN` | `routes/kh/passkey.js` | BẮT |
| `VS-ORIGIN-LUA` | `passkey/tinh.js` | BẮT |
| `BV-KHOA-TK` | `routes/kh/passkey.js` | BẮT |
| `VS-KHOA-TRUOC-CHU-KY` | `routes/kh/passkey.js` | BẮT |
| `BV-MOT-LAN-BAT` | `routes/kh/passkey.js` | BẮT |
| `BV-MOT-LAN-VAO` | `passkey/duLieu.js` | BẮT |
| `VS-MOT-LAN-BANG` | `passkey/duLieu.js` | BẮT |
| `BV-TRAN-VAO` | `routes/kh/passkey.js` | BẮT |
| `VS-TRAN-CHUNG` | `routes/kh/passkey.js` | BẮT |
| `BV-TRAN-BAT` | `routes/kh/passkey.js` | BẮT |
| `BV-10-MAY` | `passkey/duLieu.js` | BẮT |
| `VS-XM` | `routes/kh/passkey.js` | BẮT |
| `VS-LOAI` | `passkey/tinh.js` | BẮT |
| `VS-KHACH` | `passkey/tinh.js` | BẮT |
| `BV-CHU-KY-THACH` | `passkey/tinh.js` | BẮT |
| `VS-HAN` | `passkey/tinh.js` | BẮT |
| `BV-CUA-KHACH-TAT` | `passkey/duLieu.js` | BẮT |
| `VS-LO-KHOA` | `passkey/duLieu.js` | BẮT |
| `BV-SO` | `passkey/duLieu.js` | BẮT |
| `BV-SO-BAT` | `passkey/duLieu.js` | BẮT |
| `BV-PIN` | `passkey/duong.js` | BẮT |
| `BV-QUYEN` | `passkey/duong.js` | BẮT |
| `BV-XOA-TK` | `utils/xoaTaiKhoan.js` | BẮT |
| `BV-SAO-LUU` | `routes/backup.js` | BẮT |
| `VS-TRUNG-KHOA` | `passkey/duLieu.js` | BẮT |
| `VS-KHOI-LUON-VE` | `FaceIdKhach.jsx` | BẮT |
| `VS-KHOI-NULL` | `FaceIdKhach.jsx` | BẮT |
| `BV-NUT-QUYEN` | `FaceIdKhach.jsx` | BẮT |
| `BV-PHIEN` | `passkey/duLieu.js` | BẮT |
| `BV-XOA-GIUA-CHUNG` | `passkey/duLieu.js` | BẮT |
| `BV-VAO-TK-XOA` | `routes/kh/passkey.js` | BẮT |
| `BV-KHOI-PHUC` | `routes/backup.js` | BẮT |
| `BV-KHOI-PHUC-DM` | `routes/backup.js` | BẮT |
| `VS-XOA-SACH` | `passkey/duLieu.js` | BẮT |
| `VS-THEO-ID` | `passkey/duLieu.js` | BẮT |
| `BV-GO-HET-PIN` | `server/routes/customers.js` | BẮT |
| `VS-LUON-GO` | `server/routes/customers.js` | BẮT |
| `VS-GO-HET-KHACH` | `D` | BẮT |
| `BV-GO-HET-SO` | `D` | BẮT |
| `BV-HOI-GO-MAY` | `client/src/components/XoaMatKhauApp.jsx` | BẮT |
| `VS-DOC-LOI-CHAN` | `client/src/components/XoaMatKhauApp.jsx` | BẮT |
| `BV-TAI-LAI-KHOI` | `client/src/components/XoaMatKhauApp.jsx` | BẮT |
| `BV-GO-PHIEN` | `D` | BẮT |
| `VS-TAT-DANG-XUAT` | `D` | BẮT |
| `BV-GO-HET-PHIEN` | `D` | BẮT |
| `VS-HAI-GIAO-DICH` | `server/utils/matKhauKhach.js` | BẮT |
| `BV-BAO-CHUA-KIEM` | `client/src/components/XoaMatKhauApp.jsx` | BẮT |

## Đầu-cuối thật
`node viec/FACEID-1/thu_dau_cuoi.js` (POS thật cục bộ, kho tạm + App KH dựng thật + Chromium có máy xác thực ảo, chữ ký thật): 39 đạt · 0 hỏng.
Ảnh khối quầy: `viec/FACEID-1/anh/`.

## Bài thử cũ đổi (LUAT §6.8 — bản mới đều ĐỎ trên gốc)
Khoá số hợp đồng 70 → 71: CT1b, DIEMHESO2, DIEMHESO3, GIOVANG1, LOINHO1, TANGTAY1. HOPDONG_KH thêm ca v71. KHOIPHUC1 thêm ca T13f. NDAPI1 A2: `server/index.js` thêm đúng một dòng. MATKHAU1: thêm ca Q1h; nhóm G tìm nút trong khối (thêm ô hỏi gỡ máy).

## Soát độc lập (người soát riêng, không viết code)
- **Vòng 1 — KHÔNG ĐẠT, vòng sửa 1 (4b3fe376):** bật máy đúng lúc xoá tài khoản để sót khoá; khôi phục sổ tiền để khoá cũ trỏ sang khách khác; lỗi thư viện bị nuốt; iPad hiện "Máy tính Mac"; gỡ máy khách đã tự tắt; tên ca F1 / F3; chú thích v70; trần 60 lần / IP đếm cả lượt đúng → 300. Đã sửa hết, thêm A18–A25, T13f.
- **Vòng 2 — KHÔNG ĐẠT, vòng sửa 2 (commit này):** khôi phục RIÊNG trang Khách hàng cũng thay danh sách khách → nay mọi chế độ đối chiếu (mã khách, SĐT) trước / sau, khoá đổi chủ thì bỏ (F8); đột biến từng vế miễn mật khẩu (A21b, A21c); đổi phiên giữa chừng báo PASSKEY_HET_HAN thay vì "tối đa 10 máy"; log bỏ ký tự điều khiển; hồ sơ cập nhật số ca.
- **Vòng 4 (phần thêm 21:18 – 21:20) — KHÔNG ĐẠT, đã sửa hết:** (1) TRUNG BÌNH: gỡ máy khi khách không còn mật khẩu thì máy bị mất vẫn đang ở trong App và tự gạt bật lại được → quán gỡ (cả nút Gỡ từng máy lẫn gỡ hết) nay đăng xuất App ở mọi máy của khách (E8b, E16); (2) không đọc được danh sách máy mà nhân viên không biết → câu hỏi báo rõ (H7); (3)(4) chữ Chính sách; (5) ca "một giao dịch" (E17), khách không có (E18); (6) hồ sơ cũ.

## Soát bảo mật
- Vòng 1: 1 MEDIUM — phiên bị lộ tự gắn được Face ID, sống qua đổi mật khẩu. Sửa: bật phải gõ mật khẩu (hoặc vừa xác minh mã) như đổi mật khẩu.
- Vòng 2 (4b3fe376): chạy lại kịch bản tấn công trên bản sao — 0 HIGH · 0 MEDIUM — ĐẠT. Một điểm LOW chờ chủ quán quyết (Phát hiện 1).

- **Chủ quán 25.12 21:18 "Không cần nhập mật khẩu lúc gạt"** → bỏ bước hỏi mật khẩu của vòng 1. Rủi ro đã nói với chủ quán và CHẤP NHẬN: ai cầm máy đang mở sẵn App của khách thì tự bật Face ID được, và máy đó còn vào được sau khi khách đổi mật khẩu; gỡ ở quầy.

SOÁT BẢO MẬT: ĐẠT

## Phát hiện
1. ĐÃ LÀM (chủ quán 25.12 21:20): quầy "Xoá mật khẩu App" khi khách còn máy đang bật → hỏi "Xoá mật khẩu và gỡ N máy" / "Chỉ xoá mật khẩu" / Huỷ. Gỡ cần PIN chủ quán, cùng một giao dịch, mỗi máy một dòng sổ (E10–E15, H1–H7).
- Nhân viên có quyền xem khách thì xem được danh sách máy (loại máy + ngày); chỉ Gỡ mới cần quyền `xoa_pin_khach` + PIN chủ quán.
- Chính sách riêng tư: App KH ra bản mới có phần Face ID (PR App KH). Cài đặt "số bản bắt buộc đồng ý" ở POS là của chủ quán, không đổi.
- Khoá đồng bộ iCloud / Google: POS thấy là một máy; tắt là tắt ở mọi máy dùng khoá đó (đã ghi trong hợp đồng).

## Kiểm cuối (HEAD 56becc4f)
- `npm test -- --day-du`: PASS 257 · FAIL 2 · cảnh báo 3. FAIL: thu_NDAPI1 (8 ca đỏ sẵn trong máy cát, giống hệt main 446a6a5c) và thu_VOUCHER2 A4 (ca bấm trình duyệt, đỏ lúc máy chạy ba việc nặng cùng lúc; chạy riêng 3/3 lần xanh). Lượt trước trên 4b3fe376: 258 · 1 (chỉ NDAPI1).
- Cảnh báo "thu_gia_lap gần hạn 119/120 giây" cũng do máy cát bận — không nới hạn.
- Soát độc lập vòng 3 (56becc4f): ĐẠT, 7/7 nghiệm thu.

## Bài học
- KHOÁ: khôi phục thay danh sách khách phải thử cả hai chiều "bỏ khoá đổi chủ" và "giữ khoá đúng chủ" (F8). "Một giao dịch" phải có ca làm hỏng giữa chừng (E17), ca bị chặn từ trước không khoá được.
- NGUYÊN TẮC (đề xuất KHUON_LOI K4): cửa mới tạo một cách đăng nhập → (1) câu GHI tự mang điều kiện tài khoản còn sống + đúng phiên; (2) hỏi chủ quán có đòi xác thực lại không; (3) bảng trỏ theo mã khách phải xét lúc danh sách khách bị thay.
- BỎ: 0.

## Báo cáo 7 mục
VIỆC:        FACEID-1 — đăng nhập App bằng Face ID / vân tay (phần POS)
ĐÃ SỬA:      server/routes/kh/passkey.js, server/passkey/*, bước 110, khối quầy FaceIdKhach.jsx, xoaTaiKhoan.js, backup.js, hợp đồng v71
BÀI THỬ:     thu_FACEID1 trên gốc 1 đạt · 71 hỏng → sau vá 86 · 0; MATKHAU1 96 · 0; thu_KHOIPHUC1 61 · 1 → 62 · 0; 48/48 đột biến BẮT; đầu-cuối 39/39
ĐÃ RÀ K4:    mọi cửa cấp token, xoá / khoá tài khoản, sao lưu – khôi phục (hai chế độ). KHÔNG đổi: đăng nhập mật khẩu / mã, tiền, điểm, ví, màn Bán hàng
CHƯA KIỂM:   iPhone / Android thật; phiên bản Node trên Render (thư viện cần ≥ 20 — thấp hơn thì chỉ Face ID không chạy, quầy không ảnh hưởng); bước 110 trên Turso thật
GIT:         nhánh viec/FACEID-1
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 1 · BỎ 0

HEAD ĐÃ KIỂM: 56becc4f
