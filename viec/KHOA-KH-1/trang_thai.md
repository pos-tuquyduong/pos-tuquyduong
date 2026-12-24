# KHOA-KH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Lượt đầu (kế hoạch): HEAD 79b5f23 = FETCH_HEAD, không kéo.
- Lượt làm (sau duyệt 24.12 21:09): `git pull --ff-only` → HEAD 1b681e8 (chat ghi duyệt vào `phieu.md`). Mốc so bài thử ĐỎ = 1b681e8 (chưa có dòng code nào vá).

## Tiến độ
- Bước 2–3: kế hoạch `ke_hoach.md` — chủ quán DUYỆT 24.12 21:09, mọi câu theo đề xuất (phương án A một bảng nhật ký). Số bước nâng cấp giữ 104 (số tạm).
- Bước 4: bài thử `cong_cu/thu_KHOAKH1.js` viết TRƯỚC (0cf851d), chạy trên code chưa vá → ĐỎ (`bang_chung_do.txt`).
- Bước 5: code máy chủ + hợp đồng v67 + màn quầy + build `client/dist`. Bài thử XANH (xem Kết quả).
- Đột biến `viec/KHOA-KH-1/dot_bien.py` (VS- / BV- cho mỗi chỗ vá, có đối chứng).
- Ảnh màn thật: `viec/KHOA-KH-1/chup.js` → `viec/KHOA-KH-1/anh/`.

## Ảnh hưởng (LUAT §9.1) — ĐỔI / GIỮ (rà bằng grep tên thật, bảng đầy đủ ở `ke_hoach.md` mục 1)
- ĐỔI: `middleware/khachAuth.js` (khoá → 403 TRƯỚC so pv) · `routes/kh/index.js` (xin-ma không gửi mã cho SĐT khoá; xác minh: mã đúng mới báo khoá;
  tách `truocKhiXoa` dùng chung — câu trả lời App y cũ) · `routes/kh/matKhau.js` · `routes/kh/quay.js` (cấp mã) · `routes/kh/loi.js` (`TK_BI_KHOA`) ·
  `utils/maKhach.js` (`xinMaGui(…, { khongGui })`, mặc định như cũ) · `routes/orders.js` (`taoDon` + `pay-debt`) · `wallets /topup`, `gift-card /nhap`,
  `signup-codes nhanDiemMaBill + nhanMaUuDai`, `loyalty /redeem + /doi-qua`, `thanh-toan /pin` · `utils/docKhach.js` (`khoa`, `parent_khoa`, mẹ khoá →
  `parent_balance` 0) · `utils/xoaTaiKhoan.js` (đối số tuỳ chọn `{ nguoi, lyDo }`, mặc định = hằng cũ; `CHU_TU_DO` thêm `pos_khoa_khach`) · `routes/backup.js`
  (sao lưu được, không khôi phục vào máy đang bán) · `utils/quyenThem.js` (TÊN hiển thị `qt_xoa_tk_khach`, mã giữ) · `utils/danhSachQuyen.js` · `server/index.js`
  (mount) · `HOP_DONG_API_KH.md` v67 · màn `TheKhach.jsx`, `ThanhKhach.jsx`, `Customers.jsx`, mới `KhoaKhach.jsx`.
- MỚI: `server/nang_cap/104_khoa_khach.js` (bảng chỉ-thêm `pos_khoa_khach`), `server/khoa_khach/{tinh,duLieu,duong}.js`.
- GIỮ (có ca K5): khách không khoá dùng App / quầy như cũ (G1, K5-6a/b/c, N7e, K5-5/5b); khách tự xoá trong App như cũ (K5-3 — sổ ghi `app_kh` /
  "khách tự xoá tài khoản"); huỷ đơn cũ của khách khoá không bị chặn (N12-K5); nhân viên: chủ quán xoá quản lý được, không tự xoá mình (N16, K5-1/2);
  Đối soát: xoá của chủ quán ghi CÙNG loại dòng sổ `xoa_tai_khoan` + `pos_xoa_tai_khoan` (N13b) → `utils/doiSoat.js` không đổi.
- Lệch nhỏ so với kế hoạch (ghi lại, cùng mục đích): kế hoạch viết "xin-ma của SĐT khoá không tạo mã"; code vẫn GHI dòng mã (không gửi, không ai biết mã) để
  trần 429 giống hệt SĐT thường — đóng luôn lỗ "lộ qua trần 429" kế hoạch ghi ở mục 3 (ca N6x3).

## Chỗ vá → đột biến (`python3 viec/KHOA-KH-1/dot_bien.py`)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `khoa_khach/duong.js` chỉ chủ quán | BV-OWNER · VS-DUOCLAM (mở cho ★ qt_xoa_tk_khach) | N1 |
| PIN chủ quán khoá / mở / xoá | BV-PIN-KHOA · BV-PIN-MO · BV-PIN-XOA | N2 · N15c · N13a2 |
| ô hạn | VS-HAN-BO | N17b |
| xoá dùng hàm chung + người / lý do | VS-XOA-RIENG · BV-XOA-THAM-SO | N13c |
| SĐT trong lý do xoá → `***` / ẩn danh dòng cũ | VS-LO-LYDO · BV-CHU-TU-DO | N13g (+ S3) |
| khách đã xoá → 409 | BV-DA-XOA | N13e |
| vị từ "đang khoá" (dòng mới nhất) | VS-KHOA-TAT-CA | N15a |
| hạn tự hết | VS-HAN-DEN | N3a |
| SĐT chuẩn hoá trước khi so | VS-TAODON-CHUAN | N7b |
| khoá giết phiên cũ (phien_so) | BV-PV | N4 |
| điều kiện "đang khoá" trong câu ghi Mở | VS-MO-DUA | N15g (N15f là ca hành vi, không tất định) |
| `tinh.js` hạn / lý do | VS-HAN-NGAY · VS-HAN-QUA · VS-LYDO | T2 · T4 · T5 |
| App: middleware · đăng nhập mk · mã | BV-AUTH · BV-LOGIN-MK · BV-LOGIN-MA | N5 · N6a · N6c |
| xin-ma không gửi, không lộ | BV-XINMA · BV-XINMA-GUI · VS-XINMA-LO | N6x2 · N6x2 · N6x3 |
| cấp mã quầy | BV-CAPMA | N6e |
| taoDon khách · ví mẹ | BV-TAODON · BV-ME | N7a · N8a |
| 8 đường quầy | BV-PAYDEBT · BV-TOPUP · BV-GIFT · BV-NHANDIEM · BV-CLAIM · BV-REDEEM · BV-DOIQUA · BV-PIN-KHACH | N12-* |
| docKhach | BV-ME-HIEN · BV-KHOA-HIEN | N8c · N18a |
| sao lưu | BV-SAOLUU · BV-KHONG-KHOI-PHUC | S1 · S2 |
| màn (phép tĩnh) | BV-NHAN-THE · BV-CHON-KHOA · VS-HAN-TEN | L6 · L7 · L8 |

## Phát hiện (ngoài việc — ghi, không sửa)
- Q4 (chủ quán duyệt): `ban_mau_pos/` chưa có nhãn "🔒 đang khoá" ở ô tìm khách / thẻ khách — bản vẽ đã chốt, máy không sửa; chat cập nhật bản mẫu nếu cần.
- Lúc đọc code: `POST /orders/:id/pay-debt`, `signup-codes /nhan-diem` + `/claim`, `loyalty /doi-qua`, `thanh-toan /pin`, `PUT /customers/:id` chỉ có `authenticate`
  (không `checkPermission`) — việc này chỉ thêm chặn khoá, không đổi phân quyền.
- Bài thử lúc đầu dùng `den` ở màn trong khi máy chủ đọc `den_ngay` → đình chỉ có hạn sẽ thành khoá vô hạn; đã sửa màn + thêm vế L8 khoá tên trường (đột biến VS-HAN-TEN).

## CHƯA KIỂM
- VS-HAN-GE (`den > ?` → `den >= ?`): chỉ khác đúng giây bằng — không dựng được ca tất định; thay bằng ca ±giây N3c (−1 s mở, +5 s khoá).
- Màn quầy chỉ có phép tĩnh (L6–L8) + ảnh màn thật; chưa có bài bấm thử tự động cho `KhoaKhach.jsx`.
- Nhánh `viec/*` / PR song song (OTP-QUAY-2, TIEN-THUA-2, CT-1b, MANKHACH-3, QUYEN-THEM-2, KH-THEM-TT-1, NHAT-KY-1): người gác chặn `git ls-remote` / `gh` → không đọc
  được; số bước 104 và `PHIEN_BAN` 67 có thể trùng — chat đổi khi gộp.
- App KH chưa xử lý `TK_BI_KHOA` (nháp thư `thu_app_kh.md`) — App cũ bị chặn đúng nhưng chưa tự đăng xuất.
- Turso thật (Render): chỉ chạy trên kho libsql file tạm.

## Sự cố
- Người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH) → không đọc được nhánh song song.
- Người gác chặn lệnh có chữ khớp mẫu bí mật (B-BIMAT-CHU) — sửa hợp đồng phần có tên mã lỗi token bằng công cụ Edit; bài thử chạy sau khi đã commit.
- Công cụ nhớ (memory) bị người gác chặn (CC-LA) — bỏ qua.
