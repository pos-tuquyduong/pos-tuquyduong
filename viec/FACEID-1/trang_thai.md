# FACEID-1 — trạng thái (POS)

Chat Face ID làm trọn (kế hoạch Project `claude/KE_HOACH_FACEID_25122026.md`, chủ quán duyệt 25.12 17:20). Gốc: main 446a6a5c (sau KH-THEM-TT-1). Hợp đồng `/api/kh` v71.

## Ảnh hưởng (LUAT §9.1)
- ĐỔI: thêm 6 cửa `/api/kh` (`/dang-nhap/passkey/*`, `/passkey/*`), 2 cửa quầy (`/api/pos/customers/:id/passkey`), bảng `pos_kh_passkey` (bước 110), khối trong Khách hàng › mở khách, 3 tên việc trong `pos_nhat_ky_pin`.
- PHẢI GIỮ: đăng nhập mật khẩu / mã Zalo, đổi mật khẩu, khoá tài khoản, xoá tài khoản, sao lưu – khôi phục, các cửa `/customers/:id/*` cũ. Ca K5: E9, bài MATKHAU1, KHOAKH1, XOATK1, XOATB1, SAOLUU2, KHOIPHUC1, KH1.
- Không đụng tiền / điểm / ví / kho → không thêm quy tắc đối soát.
- Song song: TIEN-THUA-2 (hợp đồng số kế tiếp), OTP-QUAY-2 (`kh/index.js`), NHAT-KY-1 (`server/index.js`, `xoaTaiKhoan.js`; cần thêm chữ cho passkey_bat / passkey_tat / passkey_go). Bước 110 không trùng số.

## Chỗ vá → đột biến (`viec/FACEID-1/dot_bien.py`, 29 tên, đối chứng XANH, chạy lại sau khi ghép main 446a6a5c)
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

## Đầu-cuối thật
`node viec/FACEID-1/thu_dau_cuoi.js` (POS thật cục bộ, kho tạm + App KH dựng thật + Chromium có máy xác thực ảo, chữ ký thật): 34 đạt · 0 hỏng.
Ảnh khối quầy: `viec/FACEID-1/anh/`.

## Bài thử cũ đổi (LUAT §6.8 — bản mới đều ĐỎ trên gốc)
Khoá số hợp đồng 70 → 71: CT1b, DIEMHESO2, DIEMHESO3, GIOVANG1, LOINHO1, TANGTAY1. HOPDONG_KH thêm ca v71. NDAPI1 A2: `server/index.js` thêm đúng một dòng.

## Phát hiện
- Nhân viên có quyền xem khách thì xem được danh sách máy (loại máy + ngày); chỉ Gỡ mới cần quyền `xoa_pin_khach` + PIN chủ quán.
- Chính sách riêng tư chưa nói POS lưu khoá công khai + loại máy + ngày bật / dùng — chờ chủ quán quyết.
- Khoá đồng bộ iCloud / Google: POS thấy là một máy; tắt là tắt ở mọi máy dùng khoá đó (đã ghi trong hợp đồng).
