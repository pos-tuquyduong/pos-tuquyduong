# MATKHAU-1 — Khách đăng nhập App bằng MẬT KHẨU, giữ đăng nhập 90 ngày, quên PIN đặt lại bằng mã

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · OPUS. Việc BẢO MẬT → "Chờ duyệt kế hoạch" + soát bảo mật.
     TRƯỚC khai trương (chủ quán 11.11; tổng kết 26.11). App KH làm KH-MK-1 sau khi việc này gộp (thư chat gửi App).
     Mô tả gốc: TIEN_DO_POS.json mục MATKHAU-1; sổ QUYET_DINH_CHU_QUAN.md dòng 11.11 "Đăng nhập App bằng mật khẩu".

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - server/middleware/khachAuth.js:11 HAN_TOKEN = '30d' (jwt { loai: 'kh', id }); POST /gia-han (routes/kh/index.js:260) tự gia hạn.
       - routes/kh/index.js:82 POST /dang-nhap/xin-ma · :94 /dang-nhap/xac-minh (utils/maKhach.js xinMaGui / xacMinhMa — mã 6 số, giới hạn lượt
         theo SĐT + IP thật, DANG-NHAP-2) · :359 PUT /pin → utils/pinKhach.js datPin(sdt, pin, pinLai, { lanDau: false … }) — HIỆN CHỈ CẦN TOKEN.
       - utils/pinKhach.js: datPin · kiemPin · xoaPin · PIN_SAI_TOI_DA · PIN_KHOA_PHUT (khuôn đếm sai + khoá có sẵn — DÙNG LẠI cho mật khẩu).
       - HOP_DONG_API_KH.md PHIEN_BAN 21. KH-MUA-2 (Opus làn 2) chạy SONG SONG cũng sửa routes/kh/index.js + hợp đồng → đặt cửa mới của việc này
         trong file riêng `server/routes/kh/matKhau.js` (index.js chỉ thêm 1 dòng mount); số PHIEN_BAN = số KẾ TIẾP của main lúc gộp (chat ghép). -->

**Chờ duyệt kế hoạch:** viết `viec/MATKHAU-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Khách đăng nhập App bằng SĐT + mật khẩu (không phải chờ mã mỗi lần), giữ đăng nhập 90 ngày. Quán KHÔNG biết, KHÔNG xem được mật khẩu khách.
PIN 4 số giữ riêng để xác nhận tiền; quên PIN thì đặt lại bằng mã (OTP Zalo, hoặc mã quầy khi Zalo chưa chạy).

## Nghiệm thu
### A. Mật khẩu
- A1 Luật: ≥ 6 ký tự; không toàn một ký tự lặp (111111, aaaaaa); không trùng SĐT (kể cả bỏ số 0 đầu). Lưu BĂM bằng `bcryptjs` (package.json đã có —
  dùng lại, không thêm thư viện), cột mới trên bảng khách qua bước nâng cấp số trống kế tiếp (chỉ THÊM). KHÔNG bao giờ trả mật khẩu / băm ra ngoài, không ghi log.
- A2 `POST /api/kh/dang-nhap/mat-khau { sdt, mat_khau }` → `{ token, khach }` như xac-minh. Sai SĐT / chưa có mật khẩu / sai mật khẩu → CÙNG MỘT lời
  `MAT_KHAU_SAI` (không tiết lộ SĐT có tài khoản / có mật khẩu hay không — cùng mã, cùng thời gian xấp xỉ: so băm giả khi không có tài khoản).
  Sai 5 lần → khoá 15 phút `QUA_NHIEU_LAN` 429 (theo SĐT + IP thật như DANG-NHAP-2; hằng số có tên một chỗ). Đúng → xoá đếm sai.
- A3 `PUT /api/kh/mat-khau { mat_khau_moi, mat_khau_cu? }` (cần token): đặt LẦN ĐẦU không cần mật khẩu cũ; ĐỔI cần mật khẩu cũ HOẶC vừa đăng nhập bằng mã
  trong 10 phút (quên mật khẩu). Đổi xong → MỌI phiên cũ hết hạn (vd `phien_tu` trên khách; token cấp trước mốc → 401), trả token mới cho máy đang đổi.
- A4 Token App 90 ngày (HAN_TOKEN), `/gia-han` giữ như cũ. Token cũ 30 ngày đang có trên máy khách vẫn chạy tới hạn (K5).
- A5 `GET /toi` thêm `co_mat_khau` (true / false) — chỉ cho CHÍNH khách đã đăng nhập.

### B. PIN
- B1 `PUT /api/kh/pin`: đặt LẦN ĐẦU (chưa có PIN) giữ như cũ; ĐỔI PIN cần `pin_cu` đúng HOẶC vừa xác minh mã trong 10 phút. Sai PIN cũ đi chung đếm sai
  của pinKhach (khoá sẵn có).
- B2 Quên PIN: khách xin mã (đường xin-ma / mã quầy sẵn có) → xác minh → trong 10 phút đặt PIN mới không cần PIN cũ. Kế hoạch chọn cách đánh dấu "vừa xác minh"
  (vd cột thời điểm trên khách, hay cờ trong token) — đơn giản, không đoán được, hết hạn đúng 10 phút (giờ VN qua getNow).

### C. Quầy
- C1 Màn chi tiết khách (quầy): nút **"Xoá mật khẩu App"** — chỉ chủ quán / quản lý (checkPermission), xác nhận một bước, ghi nhật ký ai bấm + lúc; xoá xong
  khách đăng nhập bằng mã rồi đặt lại. KHÔNG có "xem mật khẩu". Quản lý xem mọi thông tin khách TRỪ mật khẩu (không trường nào lộ băm).
- C2 Xoá mật khẩu → mọi phiên App cũ của khách hết hạn.

### D. Hợp đồng + thư App
- D1 `HOP_DONG_API_KH.md`: thêm cửa A2, A3, trường A5, luật B1 / B2, mã lỗi mới (`MAT_KHAU_SAI`, `MAT_KHAU_YEU`, `MAT_KHAU_TRUNG_SDT`, `CAN_MAT_KHAU_CU`, `CAN_PIN_CU`
  …— kế hoạch chốt danh sách), HAN 90 ngày; tăng PHIEN_BAN (số kế tiếp lúc gộp), nhật ký cuối file. `cong_cu/thu_HOPDONG_KH.js` xanh.
- D2 `viec/MATKHAU-1/BAO_APPKH.md`: tóm tắt cho App KH (màn đăng nhập MỘT kiểu cho mọi SĐT: ô mật khẩu + "Đăng nhập bằng mã"; màn đặt / đổi mật khẩu; quên PIN).

### E. Kiểm
- E1 `cong_cu/thu_MATKHAU1.js` (giả lập máy chủ thật + CSDL thử): mỗi mục A–C một ca; ĐỎ trên d4f446a9. Bắt buộc: khách A không đổi được mật khẩu / PIN của
  khách B (403 / bỏ qua SĐT trong thân); 4 trường hợp đăng nhập sai trả CÙNG mã; đếm 5 lần (ca 4 lần vẫn qua, ca lần 5 khoá, ca hết 15 phút mở lại);
  đổi mật khẩu → token cũ 401; nhân viên không quyền bấm Xoá → 403; không đường nào trả băm (grep thân trả).
- E2 K5 phải KHÔNG bị chặn: đăng nhập bằng mã như cũ · khách chưa có mật khẩu · đặt PIN lần đầu · token 30 ngày cũ · quầy đặt PIN cho khách (đường quầy sẵn có).
- E3 Đột biến: bỏ so băm giả (lộ SĐT qua thời gian / mã) · nới 5 → 6 lần · bỏ kiểm mật khẩu cũ · bỏ hết hạn phiên khi đổi · PIN đổi không cần PIN cũ · nút xoá
  thiếu kiểm quyền. Có đối chứng.
- E4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. 3 thao tác thử tay cho chủ quán (quầy: Xoá mật khẩu App).

## Phạm vi
- viec/MATKHAU-1/**
- server/routes/kh/matKhau.js
- server/routes/kh/index.js
- server/routes/kh/loi.js
- server/middleware/khachAuth.js
- server/utils/pinKhach.js
- server/utils/maKhach.js
- server/utils/matKhauKhach.js
- server/nang_cap/*_mat_khau_khach.js   (số trống kế tiếp — hiện main có 001…037; KH-MUA-2 song song dùng tên *_giao_app.js nếu cần)
- server/routes/customers-v2.js
- server/routes/customers.js
- server/utils/donThu.js   (chủ quán duyệt Q5 29.11 — CHỈ thêm 'mat_khau_bam' vào COT_BI_MAT + ca M1h)
- server/routes/backup.js   (chủ quán duyệt Q4 29.11 — CHỈ boCot ['mat_khau_bam'] cho pos_customers)
- client/src/pages/Customers.jsx
- client/src/components/**  (CHỈ khối chi tiết khách có nút C1)
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_MATKHAU1.js
- cong_cu/thu_HOPDONG_KH.js
- cong_cu/thu_*.js  (chỉ dòng kiểm HAN_TOKEN 30d / PUT /pin cũ — LUAT §6.7–6.8)
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng code + ~400 dòng thử. **Phương án đơn giản nhất đã xét:** dùng lại khuôn đếm sai + khoá của pinKhach và giới hạn lượt của maKhach; một hàm băm /
so băm một chỗ; không làm "thiết bị đăng nhập" / đăng xuất từ xa (sau khai trương).

## Đổi cấu trúc DB
có — cột băm mật khẩu + mốc phiên (+ mốc "vừa xác minh" nếu kế hoạch chọn) trên bảng khách; bước nâng cấp chỉ THÊM.

## Thư viện mới
không (`bcryptjs` đã có trong package.json).

## Soát bảo mật
có

## Cấm
- KHÔNG sửa đường tiền, đơn, ví, điểm; KHÔNG sửa server/routes/kh/quay.js, server/utils/giaoHang.js, server/utils/donApp.js (KH-MUA-2 đang sửa).
- KHÔNG trả / ghi log mật khẩu, băm, mã OTP.
