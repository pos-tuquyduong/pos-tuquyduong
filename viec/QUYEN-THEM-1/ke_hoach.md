# QUYEN-THEM-1 — Kế hoạch (CHỜ DUYỆT)

**Lời thường:** chủ quán bật từng "quyền thêm" cho từng quản lý trong hồ sơ của họ; máy chủ cho qua ở đúng những chỗ hôm nay "chỉ chủ quán"
nếu người đó được bật quyền tương ứng. Quản lý duyệt bằng PIN 6 số riêng thay cho mật khẩu đăng nhập. Mình đã dò hết các chỗ "chỉ chủ quán" thật
trong code (bảng mục 2) — có **9 câu hỏi** ở cuối cần bạn trả lời trước khi viết code, quan trọng nhất là **Q1 (thêm file vào Phạm vi)** và
**Q3 (PIN chủ quán ở các việc được trao)**.

Mọi số dòng dưới đây đọc ở HEAD `3685edc` trong lượt này (grep `role === 'owner'`, `!== 'owner'`, `checkRole('owner'`, `chi_chu_quan`, `chiChuQuan`,
`CHU_QUAN`, `kiemPinChuQuan`, `xacNhanNguoiDuyet` ở `server/` và `client/src/`).

---

## 1. Thiết kế — một hàm, một cột, không thêm cấp

### 1.1 Lưu ở đâu (phương án A — chọn)
| Thứ | Ở đâu | Vì sao |
|---|---|---|
| Quyền thêm của một người | cột `pos_users.quyen_them TEXT NOT NULL DEFAULT ''` (mã, cách nhau dấu phẩy) | `authenticate` (middleware/auth.js:55) **đã** `SELECT * FROM pos_users` mỗi lần gọi → đọc quyền thêm **không tốn thêm câu truy vấn nào**, trao / thu có hiệu lực ngay ở lần gọi kế tiếp (nghiệm thu 2). Bảng `pos_users` đã **không khôi phục từ sao lưu** (backup.js:342) → quyền thêm tự theo tiền lệ HANG-1. |
| PIN duyệt | cột `pos_users.pin_duyet_bam TEXT` (bcrypt) | Cùng dòng người dùng, xoá được bằng một câu (chủ quán "Đặt lại PIN duyệt"). |
| Nhật ký bật / tắt | bảng mới `pos_quyen_them_nk (id, user_id, username, quyen, bat, ai, luc)` — chỉ thêm | KHÔNG ghi vào Nhật ký Cài đặt chung: màn đó quản lý có ô `xem_nhat_ky_cai_dat` đọc được (nhat-ky-cai-dat.js:15) → lộ "ai được trao gì" (trái mục 2). |

Phương án B (bảng `pos_quyen_them(user_id, quyen)`): đúng chuẩn hoá hơn nhưng `authenticate` phải thêm MỘT câu truy vấn cho MỌI yêu cầu của mọi máy
(Turso qua mạng) + thêm bảng sao lưu / khôi phục. B dài hơn ~25 dòng và chậm hơn → **chọn A**.

Bước nâng cấp: `server/nang_cap/103_quyen_them.js` (101 là số cuối đã có; 102 giữ cho CT-1b — phiếu). Chỉ THÊM: 2 cột (`themCot` tự sao lưu bảng),
1 bảng, và `UPDATE pos_permissions SET allowed = 0 WHERE permission = 'manage_permissions' AND role <> 'owner'` (mục 4 — kho đang chạy có thể đã bật
tay). `database.js:1095,1109` đã gieo `manage_permissions` = 0 cho staff / manager → **không cần sửa database.js**.

### 1.2 Một hàm quyền — `server/utils/quyenThem.js`
```
QUYEN_THEM = [{ ma, ten, nhom }, …15 dòng]     // danh sách trao được — MỘT nguồn (màn ★ vẽ theo đây)
docQuyenThem(dongUser) → Set mã hợp lệ          // bỏ mã lạ; vai ≠ manager → rỗng
duocLam(user, ma) → user.role === 'owner' || (user.role === 'manager' && user.quyen_them?.includes(ma))
```
- `authenticate` gắn thêm `req.user.quyen_them` (mảng mã — chỉ của CHÍNH người đó; /auth/me trả nguyên req.user nên người được trao thấy đúng
  việc của mình, không thấy của người khác, không thấy danh sách chưa trao — mục 3).
- Mọi chỗ ở mục 2 đổi `req.user.role !== 'owner'` → `!duocLam(req.user, '<mã>')`; middleware `chiChuQuan` mỗi file → `chiChuHoac('<mã>')` (một hàm
  sinh middleware trong quyenThem.js, cùng `code: 'CHI_CHU_QUAN'`, cùng lời cũ — không đổi mã lỗi).
- Mục 7 không có mã → không có đường nào cho qua ngoài owner.
- Đổi vai khỏi `manager` (users.js PUT) → cùng câu UPDATE xoá `quyen_them` (lên lại quản lý không tự sống lại quyền cũ).

### 1.3 Cửa trao quyền (users.js) — chỉ chủ quán
- (Sau soát: bỏ cửa GET riêng và khung "10 lần đổi gần nhất" — phiếu chỉ đòi GHI nhật ký.) Danh sách quyền trao được đi kèm GET `/users` CHỈ khi
  người gọi là owner (`ds_quyen_them` + mỗi quản lý `quyen_them`); vai khác không có hai trường này (403 không cần — trường không tồn tại).
- `PUT /api/pos/users/:id/quyen-them { ma, bat }` — owner; đích phải đang là `manager` và đang bật (400 `CHI_TRAO_QUAN_LY` — bảng lỗi dòng 4);
  mã phải có trong QUYEN_THEM (400). Một giao dịch: UPDATE có điều kiện (`WHERE id = ? AND role = 'manager'`, kiểm `changes`) + INSERT nhật ký.
- Nhãn "★ +N" = độ dài `quyen_them` ở GET `/users` của owner. PUT `/users/:id/quyen-them` với MỌI vai khác owner → 403 `CHI_CHU_QUAN`.
- `DELETE /api/pos/users/:id/pin-duyet` — owner "Đặt lại PIN duyệt".

### 1.4 PIN duyệt (mục 8)
- `xacNhanDuyet.js`: owner → `kiemPinChuQuan(body.pin)` (y như cũ); manager → chưa có PIN → 403 `CAN_DAT_PIN_DUYET`; có → so `body.pin` với
  `pin_duyet_bam`, đếm sai bằng **bộ đếm có sẵn** `gioiHanDangNhap` khoá `nv#<id>` (5 lần sai liền / 15 phút, trần 20 — gioiHanMatKhau.js:3-5) →
  429 `QUA_NHIEU_LAN`. **Mật khẩu đăng nhập không còn được nhận** ở đây. PIN chủ quán đếm ở bảng riêng `pos_pin_chu_quan` → không bị ảnh hưởng.
- Đặt PIN lần đầu: `POST /api/pos/users/toi/pin-duyet { mat_khau, pin, pin_lai }` — chỉ `manager`, chưa có PIN (đã có → 409; muốn đổi thì nhờ chủ quán
  đặt lại). Gõ lại mật khẩu đăng nhập một lần lúc ĐẶT (qua `soMatKhauNhanVien`, chung bộ đếm) — để người cầm máy đang mở phiên không tự đặt PIN thay.
  PIN đúng 6 số (`/^\d{6}$/`).
- Chỗ gọi `xacNhanNguoiDuyet` (đổi một lần ở hàm chung, các chỗ gọi giữ nguyên): viec/duong.js:74 (Duyệt hộp Cần duyệt :146, làm thẳng :121 — tặng
  tay, chỉnh ví, huỷ gift card), hoan/duong.js:61 (hoàn tiền làm thẳng), utils/giaoHang.js:492 ("Huỷ — đã hoàn tiền ngoài máy").
  viec/duong.js:108 hiện nhận ra cách "quản lý tự làm" bằng `body.mat_khau !== undefined` → quản lý gửi PIN duyệt trong trường `pin_duyet`, dòng :108
  đổi `mat_khau` → `pin_duyet` (một dòng). (Sau soát: GIỮ nhãn nội bộ `'mat_khau'` của `cachLam` viec/tinh.js:80 và `xac_nhan` giaoHang.js:453 — nghĩa
  "quản lý tự xác nhận"; đổi tên nhãn phải chạm ~15 chỗ so sánh ở màn + 4 file máy chủ, không thêm giá trị. Chỉ sửa chú thích.)
- Sao lưu: `pos_users` thêm `boCot: ['password', 'pin_duyet_bam']` (backup.js:110 — **ngoài Phạm vi, xem Q1**). Băm PIN 6 số dò được ngoại tuyến → không xuất.

### 1.5 Màn hình (client)
- **Quyền gửi xuống quầy:** login / `/auth/me` trả `permissions` = ô theo vai + `{ <mã quyền thêm>: true }` của chính người đó → `hasPermission('<mã>')`
  có sẵn ở AuthContext dùng luôn (owner luôn true) — **không sửa AuthContext**, cần sửa routes/auth.js:80-99 và :117-130 (ngoài Phạm vi, Q1).
- Settings.jsx thẻ Tài khoản nhân viên (chỉ owner thấy): nhãn "★ +N" cạnh quản lý; bấm quản lý → hồ sơ có khối **★ Quyền thêm** (15 công tắc theo nhóm,
  10 lần đổi gần nhất) + nút **Đặt lại PIN duyệt**. Tài khoản của chính mình (quản lý được trao): một dòng nhỏ "Bạn được chủ quán giao thêm: …".
- Hộp PIN: `components/HoiPin.jsx` thêm chế độ "đặt PIN duyệt lần đầu" (mật khẩu + PIN + PIN lại) khi máy chủ trả `CAN_DAT_PIN_DUYET`, rồi tự duyệt
  tiếp. Các chỗ đang hỏi mật khẩu khi duyệt đổi sang PIN duyệt: components/TangKhach.jsx:45,97 · ViKhach.jsx:45,130 · GiftCardKhach.jsx:82 ·
  HopHuyDon.jsx:215,226 · pages/Viec/HopDuyet.jsx · pages/Orders/HopHoan.jsx (hai file cuối ngoài Phạm vi — Q1).
- Mỗi chỗ ở mục 2 có cổng ở màn: đổi `user?.role === 'owner'` → `hasPermission('<mã>')`; không có quyền thì **ẩn** khối / nút (mục 5).
  menu.js: `Ai được làm gì` → chỉ owner (`quyen: 'chi_chu_quan'`); `Đánh giá Google` → `quyen: 'qt_hoa_don'`.
- Màn "Ai được làm gì": bỏ ô `manage_permissions` (danhSachQuyen.js:47 → chuyển thành dòng chữ "chỉ chủ quán"); GET `/users/permissions`
  (users.js:207) từ `checkPermission('manage_permissions')` → chỉ owner.

---

## 2. Bảng gán — mọi chỗ "chỉ chủ quán" thật

### 2.1 Mười lăm quyền trao được (phiếu mục 6) → chỗ máy chủ / chỗ màn
| Mã | Quyền (tên hiển thị) | Máy chủ (file:dòng) | PIN hôm nay | Màn (file:dòng) |
|---|---|---|---|---|
| `qt_thong_bao` | Gửi thông báo cho khách (và gửi thử) | thong_bao/duong.js:99 gửi thử · :48 cờ `la_chu_quan` (giữ tên trường, giá trị = duocLam) · settings.js:190 `tbkm_*` | — | ThongBaoKhach/SoanTin.jsx:168-170, index.jsx:103,170 (đọc cờ máy chủ — tự đúng) · CaiDat/ThongBaoKhach.jsx:84 |
| `qt_may_in` | Cài đặt máy in, trạm in | in.js:39 `chiChuQuan` → 5 cửa :120 :124 :137 :141 :146 | có (in.js:42) | TramIn/index.jsx:34,168 (ngoài Phạm vi) |
| `qt_giao_viec` | Cài đặt giao việc (Việc) | viec/duong.js:179 `checkRole('owner')` | có (:183) | Viec/CaiDatViec.jsx (ngoài Phạm vi) |
| `qt_khoi_phuc` | Khôi phục giá trị cài đặt cũ | utils/nhatKyCaiDat.js:157 · routes/nhat-ky-cai-dat.js:31 (`khoi_phuc_duoc`), :47 | có (nhatKyCaiDat.js:158) | NhatKyCaiDat/index.jsx (nút theo cờ máy chủ; chữ "PIN chủ quán" — ngoài Phạm vi). Cửa đích vẫn tự kiểm quyền của nó (vd khôi phục gói nạp còn cần `qt_goi_nap`). |
| `qt_tai_khoan` | Tạo / khoá tài khoản nhân viên | users.js:66,85,126,181,296 `checkPermission('manage_users')` → qua khi có `qt_tai_khoan` (Q4). `chanChamChuQuan` :37 và `chanQuanTri` :51 **giữ nguyên** → không tạo / sửa / khoá chủ quán hay quản lý, không đổi vai lên quản lý / chủ quán; cửa quyền thêm chỉ owner | — | Settings.jsx thẻ users · menu.js:71 |
| `qt_hoa_don` | Hoá đơn, đánh giá Google, nhãn "Mới" trên App | settings.js:230 hiện thông tin xuất hoá đơn · :258 `danh_gia_*` · :244 số ngày nhãn "Mới" | — | menu.js:88 · CaiDat/DanhGiaGoogle.jsx · CaiDat/NhanMon.jsx:60 (ô số ngày) · công tắc hoá đơn (Settings.jsx) |
| `qt_kho` | Cài đặt kho, thẻ nguyên liệu, hao hụt | settings.js:217 `kho_*` (gồm hạn mức đặt hàng / nội bộ) · kho/duongHaoHut.js:33 PUT /hao-hut · kho/duong.js:485 PUT /cai-dat-viec (số ca). *Thẻ nguyên liệu* (kho/duongThe.js:14-15) hôm nay đã cho cả quản lý → không có chỗ "chỉ chủ quán" để gán. | — | Kho/CaiDatKho.jsx:24-126 · Kho/DinhMuc.jsx:47 · CaiDat/BanKhongKiemKho (không — thuộc `qt_ban_khong_kiem`) (Kho ngoài Phạm vi) |
| `qt_lam_lai` | Làm lại ly vượt hạn mức không cần duyệt | kho/lamLai.js:113 `user.role !== 'owner'` | — | không có (máy chủ quyết; màn đã xử lý 409) |
| `qt_hoan_tien` | Hoàn tiền làm thẳng, không cần duyệt — **tiền** | hoan/duong.js:52 `lamThang` (truyền xuống hoan/duLieu `xin`) | có (xacNhanNguoiDuyet :61 → PIN duyệt) | Orders.jsx:891 `laChu` · Orders/HopHoan.jsx (ngoài Phạm vi) |
| `qt_giam_gia` | Đợt giảm giá, Giờ vàng — **tiền** | routes/dotGiam.js:16 `chuQuan` (đợt nhân điểm — chỗ "chỉ chủ quán" duy nhất; đợt giảm / Giờ vàng thường đã cho quản lý có `manage_settings`) | — | CaiDat/DotGiam.jsx:19 |
| `qt_qua` | Quà chào mừng, giới thiệu bạn, trần tặng điểm — **tiền** | settings.js:198 `tang_tay_*` · :265 `qua_chao_mung_*` · :277 `gioi_thieu_*` | — | CaiDat/QuaChaoMung.jsx · GioiThieu.jsx · ô trần tặng (TichDiem / Settings.jsx) |
| `qt_goi_nap` | Gói nạp tiền, gift card (cài + in lại phiếu) — **tiền** | goi-nap.js:22 → :62 :78 · gift-card.js:22 → :72 :73 :79 :148 · :133 in lại (`coPin`) | có (goi-nap.js:26, gift-card.js:27) | CaiDat/GoiNap.jsx:21 · GiftCard.jsx:20 · components/GiftCardKhach.jsx:44 |
| `qt_ban_khong_kiem` | Cài đặt "bán không kiểm kho", đổi quà, thẻ & ví — **tiền** | settings.js:226 · :234 · :238 | — | CaiDat/BanKhongKiemKho.jsx:37,55 (prop từ Kho/index.jsx:159 — ngoài Phạm vi) · công tắc đổi quà / thẻ Ví (Settings.jsx) |
| `qt_ho_kenh` | Hộ kinh doanh, kênh bán sàn — **tiền** | ho/duong.js:25 → :88 :107 :127 · kenh/duong.js:37 → :80 :97 :118 | có (ho/duong.js:41, kenh/duong.js:41; ho/duong.js:158 đổi tay) | CaiDat/HoKinhDoanh.jsx:23 · Kenh/CaiDatKenh.jsx:23 (ngoài Phạm vi) |
| `qt_xoa_tk_khach` | Xoá tài khoản khách | settings.js:221 công tắc "cho khách tự xoá tài khoản" · customers-v2.js:59 danh sách đã xoá | — | Settings.jsx:56-59 |

### 2.2 Mục 7 — luôn chỉ chủ quán (không có mã, KHÔNG đổi dòng nào)
pinChuQuan.js:40 + membership.js:131 (PIN chủ quán) · users.js:249 lưu "Ai được làm gì" + GET `/users/permissions` (đổi thành chỉ owner — mục 4) ·
cửa quyền thêm mới · backup.js:447,481,516,555,587 + nd/khoaSaoLuu.js:12 (sao lưu, khôi phục, khoá tự động) · don-thu.js:11 + orders.js:2138 (Đơn thử) ·
tiers.js:116,150 (cấp / thu hồi Kim Cương) · wallets.js:239 (nạp tay / chỉnh ví tay bằng PIN chủ quán).

### 2.3 Chỗ "chỉ chủ quán" KHÔNG khớp dòng nào của bảng → GIỮ NGUYÊN chỉ chủ quán (Q5)
orders.js:1972 huỷ đơn ngày trước · :2175 xoá đơn · settings.js:251 bắt buộc đồng ý chính sách · settings.js:553,580 xoá nhật ký hoá đơn ·
kho/duong.js:179 + kho/mon.js:236-243 + utils/coLy.js:65,87 + co-ly.js:24 (công thức, hệ số cỡ, cỡ ly) · kho/duong.js:365,376 huỷ / sửa phiếu kho ·
:471 mở lại việc kho · kho/duLieu.js:279 + kho/nhapHang.js:35 (đơn đặt hàng vượt hạn mức chỉ chủ quán duyệt) · kho/duong.js:333 + viec/tinh.js:75
(Cài đặt việc "chỉ chủ quán duyệt") · products.js:547 (nhu cầu món, nhãn món) · utils/anhThe.js:63 (ảnh nhóm / hạng / gói nạp / mệnh giá / quà / màn khách) ·
quang-cao.js:152 · utils/tienVeDaXuLy.js:39 · routes/kh/quay.js:68 nhật ký mời đánh giá (file **Cấm** — dù có `qt_hoa_don` vẫn chỉ chủ quán xem) ·
viec/duLieu.js:398,456 + viec/giaoViec.js:16,91 + viec/tinh.js:153 (chủ quán thấy mọi việc giao — không phải cổng hành động).

---

## 3. Phương án từng phần — số dòng ước lượng

| Phần | A (chọn) | B | Rủi ro |
|---|---|---|---|
| Lưu quyền | cột trên pos_users, 0 truy vấn thêm (~5 dòng) | bảng riêng + 1 truy vấn / yêu cầu (~30) | A: mã lạ trong cột → docQuyenThem lọc theo QUYEN_THEM |
| Cổng máy chủ | `duocLam` / `chiChuHoac` thay ĐÚNG từng chỗ bảng 2.1 (~60 dòng đổi, phần lớn 1 dòng / chỗ) | sửa `checkPermission` đọc bảng ánh xạ (che chỗ cổng nằm trong thân hàm → vẫn phải sửa từng chỗ) | K4: mỗi chỗ một ca thử |
| PIN cho việc được trao (Q3) | owner → PIN chủ quán; quản lý được trao → PIN duyệt CỦA MÌNH: đổi trong 7 hàm `quaPin` / chỗ gọi `kiemPinChuQuan` của bảng 2.1 sang `xacNhanNguoiDuyet` (~10) | quản lý được trao làm không cần PIN (~0, kém an toàn với việc tiền) | — |
| PIN duyệt | sửa `xacNhanDuyet.js` + hàm đặt / xoá (~45) | tách sang việc riêng (phiếu gợi ý khi vượt ngân sách) | Q3 phụ thuộc PIN duyệt → làm CHUNG |
| Màn | Settings.jsx khối ★ (~90) · HoiPin đặt PIN (~40) · chỗ gọi (~30) · cổng màn từng chỗ (~50) · menu (~4) | — | Màn ngoài Phạm vi (Q1) |
| Bài thử | `cong_cu/thu_QUYENTHEM1.js` (~450, không tính vào ngân sách code) | — | — |

**Tổng code ước lượng ≈ 530 dòng** (máy chủ ~290, màn ~240) — dưới ngân sách 800 → **không tách** PIN duyệt (Q3 cần PIN duyệt).

---

## 4. Ảnh hưởng (LUAT §9.1)
**ĐỔI:** bảng 2.1 (đúng các dòng nêu) · xacNhanDuyet.js (quản lý: mật khẩu → PIN duyệt) · nhãn cách trường quản lý gửi khi duyệt `mat_khau` → `pin_duyet`
(viec/duong.js:108 + xacNhanDuyet.js; nhãn cách giữ nguyên) · GET `/users/permissions` chỉ owner · ô `manage_permissions` rời màn · danh sách nhân viên
(owner thấy `so_quyen_them`) · `/auth/me` + login có thêm `user.quyen_them` của chính mình và mã quyền thêm trong `permissions` · sao lưu bỏ cột `pin_duyet_bam` ·
bảng sao lưu thêm `pos_quyen_them_nk` (E8 kiem_tra:419 + thu_SAOLUU2 D2c đòi mọi bảng có trong BACKUP_TABLES).

**PHẢI GIỮ NGUYÊN (ca "phải KHÔNG đổi", K5):** owner làm mọi việc như cũ, vẫn PIN chủ quán · quản lý KHÔNG được trao: mọi chỗ bảng 2.1 vẫn 403 như cũ, mọi việc
đang làm được (ô tick theo vai) vẫn làm được · nhân viên: không đổi gì (duocLam luôn false; trao cho staff bị chặn) · mã lỗi cũ `CHI_CHU_QUAN`, `CAN_PIN_CHU_QUAN`,
`PIN_CHU_QUAN_*` giữ nguyên · `phien_so` (đổi vai, khoá) như cũ · App KH: không chạm `/api/kh` (routes/kh/** Cấm) · khôi phục sao lưu: pos_users vẫn bỏ qua
(quyền thêm + PIN duyệt không khôi phục — tiền lệ HANG-1) · cột `password` vẫn không xuất.

**Tương thích:** tab quầy còn JS cũ gửi `mat_khau` khi duyệt → 403 `CAN_DAT_PIN_DUYET` / `PIN_DUYET_SAI` có lời rõ; tải lại trang là xong (ghi CHƯA KIỂM).
Bản sao lưu cũ không có cột mới → khôi phục bỏ qua pos_users như cũ.

**Nhánh song song (§9.3):** người gác chặn `git ls-remote` / `gh` → CHƯA rà được. Số bước 103 có thể trùng việc khác đang mở → chat xếp số khi gộp.

---

## 5. Ca thử — `cong_cu/thu_QUYENTHEM1.js` (kho SQLite tạm + app thật, khuôn thu_BAOMATPOS1 / thu_VIECDUYET1)

### 5.1 Ánh xạ 1-1 với `## Nghiệm thu`
| Nghiệm thu | Ca |
|---|---|
| N1 máy chủ: owner HOẶC có quyền thêm; mục 7 chỉ owner; một hàm | **Q-x** cho MỖI mã ở bảng 2.1 (15 mã, mỗi mã ít nhất một cửa đại diện; mã có nhiều file → mỗi file một ca — K4): (a) owner 200 · (b) quản lý có mã 200 · (c) quản lý không mã 403 `CHI_CHU_QUAN` · (d) quản lý có **mã khác** 403 (ca "đúng một phép") · (e) staff có mã ghi tay trong cột 403. **M7-x**: quản lý có ĐỦ 15 mã gọi từng cửa mục 7 (PIN chủ quán, lưu Ai được làm gì, GET permissions, sao lưu tải / khôi phục / khoá tự động, đơn thử, cấp Kim Cương, nạp tay) → 403. **Tĩnh**: grep `server/` không còn `role === 'owner'` ở các chỗ bảng 2.1 (đọc danh sách file:mẫu cố định). |
| N2 hiệu lực ngay, không cần đăng nhập lại; khoá / đổi vai như cũ | trao → cùng vé gọi lại 200; thu → cùng vé 403 (bảng lỗi dòng 3, `qt_hoan_tien`); đổi vai manager→staff → `phien_so` tăng (vé cũ 401) và `quyen_them` rỗng |
| N3 giao diện | bài tĩnh JSX: khối ★ chỉ vẽ khi `isAdmin`; nhãn ★ +N chỉ từ `so_quyen_them`; dòng nhỏ đọc `user.quyen_them`; menu.js dòng "Ai được làm gì" = `chi_chu_quan`; đột biến "luôn vẽ" bị bắt (KHUON_LOI 11.11). + 1–3 thao tác thử tay (mục 7). |
| N4 PIN duyệt | chưa PIN → 403 `CAN_DAT_PIN_DUYET`, gửi `mat_khau` đúng cũng 403 · đặt (sai mật khẩu 400; PIN 5 số / 7 số / chữ 400 — ca ngay dưới / trên ngưỡng; hai lần khác nhau 400; đã có → 409) · duyệt đúng 200 · sai 5 lần → lần 6 429 kể cả PIN đúng · PIN chủ quán vẫn dùng được (bộ đếm pos_pin_chu_quan không đổi) · owner "Đặt lại" → lần sau lại `CAN_DAT_PIN_DUYET` · quản lý gọi đặt lại → 403 · GET users / auth/me / tệp sao lưu không chứa `pin_duyet_bam` |
| N5 đỏ trên gốc, đột biến từng vế | bài chạy trên gốc: cửa quyền thêm 404 / cột thiếu → ĐỎ. `dot_bien.py`: **BV-** gỡ từng chỗ vá (mỗi mã một BV); **VS-** `duocLam` bỏ vế `role === 'manager'` (staff lọt) · bỏ vế `includes(ma)` (mọi quản lý lọt) · `owner` bị chặn · cửa trao bỏ cổng owner · xacNhanDuyet nhận lại `mat_khau` · bộ đếm PIN không tăng · boCot thiếu `pin_duyet_bam` · GET users trả `so_quyen_them` cho quản lý |
| N6 K5 — mọi việc hôm nay vẫn làm được | xem 5.2 |
| N7 thao tác thử tay | ghi ở trang_thai.md khi xong |

### 5.2 Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca
owner: mỗi cửa bảng 2.1 + mục 7 vẫn 200 (với PIN chủ quán nơi cần) · owner duyệt hộp Cần duyệt / hoàn thẳng / huỷ hoàn ngoài máy bằng PIN chủ quán ·
quản lý không trao: duyệt Cần duyệt (sau khi đặt PIN duyệt), xin hoàn tiền (vào Cần duyệt), làm lại ly TRONG hạn mức, tạo đợt giảm thường, sửa Giờ vàng,
đọc gói nạp (`manage_products`), xem nhật ký Cài đặt (`xem_nhat_ky_cai_dat`), sửa tên mình · quản lý có ô `manage_users` theo vai (không qua quyền thêm):
vẫn tạo / khoá nhân viên · nhân viên: bán hàng, xin làm lại vượt hạn mức (409 như cũ), xin hoàn · đơn và phiên đang dở lúc nâng cấp: không chạm.

### 5.3 Bảng tình huống lỗi của phiếu → ca
| Tình huống | Ca |
|---|---|
| Quản lý gọi API trao cho mình / người khác | PUT / GET `/users/:id/quyen-them` bằng quản lý (cả khi có `qt_tai_khoan` + ô `manage_users`) → 403 |
| Quản lý có `qt_tai_khoan` tạo owner / đổi vai lên owner / đọc quyền thêm người khác | POST role owner 403 · PUT role owner 403 · PUT role manager 403 (`chanQuanTri`) · GET quyen-them 403 · GET users không có `so_quyen_them` |
| Thu "Hoàn tiền làm thẳng" giữa ca | trao → hoàn thẳng 200 → thu → cùng vé hoàn thẳng: không làm thẳng (thành yêu cầu chờ duyệt như quản lý thường — Q7) |
| Staff được trao bằng sửa yêu cầu | PUT quyen-them đích staff → 400 `CHI_TRAO_QUAN_LY`; cột ghi tay cho staff → duocLam false |
| Mục 7 bằng quản lý đủ quyền | M7-x ở trên |
| Chưa đặt PIN bấm Duyệt | 403 `CAN_DAT_PIN_DUYET`, gửi mật khẩu cũng không qua |
| Gõ sai PIN nhiều lần | 429 đúng ngưỡng 5 (ca lần 5 còn 400, lần 6 429); PIN chủ quán vẫn 200 |
| Khôi phục sao lưu | tệp chứa `quyen_them` / không chứa `pin_duyet_bam`; khôi phục → pos_users skipped, cột giữ nguyên |
| App KH | bài HOPDONG_KH chạy xanh, không file `routes/kh/**` trong diff |
| Hai người cùng bấm (đụng tiền) | hai PUT quyen-them cùng lúc bật / tắt cùng mã → kết quả cuối khớp một trong hai, nhật ký đủ 2 dòng; hai lần đặt PIN duyệt cùng lúc → đúng một 200, một 409 (UPDATE có điều kiện `pin_duyet_bam IS NULL`) |

### 5.4 Bài cũ phải đổi (LUAT §6.8 — hành vi được duyệt đổi), dự kiến
thu_VIECDUYET1, thu_CANDUYET2, thu_HUYLIEN2, thu_HOANTIEN2, thu_TANGTAY1, thu_WALLET2 (quản lý duyệt bằng mật khẩu → PIN duyệt) · thu_QUYENRA1,
thu_KHOSUALOAT1, thu_BAOMATPOS3, thu_GIAODIEN2 (ô `manage_permissions`). Mỗi bài: bản mới đỏ trên gốc, xanh trên mới, có dòng `SỐ CA`; trước khi ghi bài nào vào
`## Bài thử cũ sửa` sẽ chạy bản gốc bài đó trên code mới (LUAT §6.9). Các bài thuộc `file_luat` (thu_gia_lap, P20, P21, P26a, P26b) nếu đỏ → dừng hỏi, không sửa.

---

## 6. Đường song song cần canh (K4)
- Mỗi file có `chiChuQuan` riêng (in, goi-nap, gift-card, ho, kenh, nd/khoaSaoLuu, don-thu) → chỉ đổi file thuộc bảng 2.1; khoaSaoLuu / don-thu giữ (mục 7).
- `settings.js` PUT có 15 cổng chủ quán liền nhau (:190–:277) → gán từng khoá theo bảng; bỏ sót một khoá = quản lý được trao vẫn 403 (ca riêng từng khoá).
- PIN: mỗi file có `quaPin` riêng → chỉ đổi file bảng 2.1; tiers / wallets / membership / backup / orders don-thu GIỮ `kiemPinChuQuan`.
- `xacNhanNguoiDuyet` có 3 chỗ gọi + viec/duong.js:108 nhận cách bằng `mat_khau` → đổi cùng lúc, ca cho cả 3 đường.
- Cờ gửi xuống màn (`la_chu_quan` thong_bao, `khoi_phuc_duoc`, `xac_nhan` giaoHang, `cach` viec) phải dùng CÙNG `duocLam` với cổng (một vị từ — K4 BAN-HANG-1).
- Danh sách quyền: `QUYEN_THEM` một nguồn; thu_QUYENRA1 đòi mọi khoá màn dùng có trong danhSachQuyen (trừ NGOAI_LE) → mã `qt_*` thêm vào NGOAI_LE hoặc thu_QUYENRA1 đọc QUYEN_THEM.

---

## 7. Bổ sung sau soát kế hoạch (agent phụ chỉ đọc — mỗi điểm mình đã đọc lại code)
**Chỗ màn thiếu (trong Phạm vi):** `CaiDat/theCaiDat.js:8,11` thẻ `appKh`, `danhGia`, `nhanMon` đang `'chi_chu_quan'` → thẻ mở khi có quyền tương ứng
(`danhGia` → `qt_hoa_don`; `appKh` / `nhanMon` mở khi có MỘT trong các quyền có công tắc nằm trong đó, phần còn lại của thẻ vẫn ẩn) · `menu.js:85,87` cùng luật ·
các công tắc hoá đơn / đổi quà / bắt buộc đồng ý nằm ở `CaiDat/AppKhachHang.jsx:31-48` (không phải Settings.jsx như bảng 2.1 ghi) — mỗi công tắc cổng theo
đúng mã của nó, công tắc "bắt buộc đồng ý" vẫn chỉ chủ quán (bảng 2.3).
**Chỗ hỏi mật khẩu khi duyệt còn sót:** `components/xinDuyet.js:43-44` `lamBangMatKhau` (gọi từ ViKhach.jsx:68, GiftCardKhach.jsx:85) → gửi `pin_duyet` ·
`components/HoiPin.jsx:11` `laLoiMatKhau` và `components/loiPin.js:2` thêm mã `PIN_DUYET_SAI`, `CAN_DAT_PIN_DUYET` để lỗi hiện dưới ô · chú thích `utils/api.js:670,672`.
**Đường song song đã phân loại thêm:** orders.js:1988 (huỷ đơn mua gói: owner hoặc ô `refund_package` — cổng theo ô, không đổi) · viec/duLieu.js:254 (cùng luật
viec/tinh.js:75, bảng 2.3 — giữ) · nd/cauNoi.js:17-18 (`coQuyen` của kho nội dung App, quyền `nd_*` theo ô — không có quyền thêm, giữ) · DoiSoat.jsx:388 (owner
HOẶC manager — không phải chỉ chủ quán) · QuanLy.jsx:56 (ô tra SĐT khách, KH-SDT-1, chỉ chủ quán — không khớp dòng nào, bảng 2.3 — giữ).
**Ca thử thêm (vá chỗ §5 thiếu):** (1) mỗi mã ở bảng 2.1 có MỘT phép tĩnh ở màn: chỗ màn đọc `hasPermission('<mã>')`, không còn chữ "Chỉ chủ quán…" ở chỗ đó, đột
biến "luôn ẩn" / "luôn hiện" bị bắt · (2) khoá tài khoản (`is_active` 0) tăng `phien_so`, vé cũ 401 · (3) nhật ký trao: đúng `user_id`, `quyen`, `bat`, `ai`, `luc`
(so bằng từng trường) · (4) Cần duyệt sau khi duyệt bằng PIN duyệt ghi đúng người duyệt · (5) bước 103: kho có `manage_permissions` = 1 cho manager → sau bước = 0,
owner giữ 1, chạy lại bước không đổi gì · (6) `POST /users/toi/pin-duyet` bằng owner / staff → 403 · (7) việc được trao có PIN (Q3): PIN duyệt đúng 200, sai 400,
gửi PIN chủ quán của owner thay → 400, không gửi → 403 / 400 như lỗi hiện có · (8) dòng 3 bảng lỗi theo câu trả lời Q7.

## 8. Bổ sung 23.12 — chủ quán trả lời Q1–Q9 + luật 9, 10, 11, 12 (máy cập nhật, làm tiếp không chờ duyệt lại)

### 8.1 Trả lời Q1–Q9 áp vào kế hoạch
- **Q1, Q3, Q4, Q5, Q7, Q8, Q9:** theo đúng đề xuất ở mục "Câu hỏi" bên dưới (PIN duyệt thay PIN chủ quán ở việc được trao; 3 quyền mở ô tương ứng; bảng 2.3 giữ
  chỉ chủ quán; thu "Hoàn tiền làm thẳng" → lần sau thành yêu cầu vào Cần duyệt; đặt PIN lần đầu gõ mật khẩu một lần; luật "không hiện" áp cho chỗ việc này chạm).
- **Q6 — BỎ `qt_kho`.** Còn **14 quyền**. Các chỗ của dòng đó chuyển sang bảng 2.3 (giữ chỉ chủ quán, KHÔNG sửa): settings.js:217 `kho_*` · kho/duongHaoHut.js:33 ·
  kho/duong.js:485 · màn Kho/CaiDatKho.jsx, Kho/DinhMuc.jsx:47 không đổi. → bớt khỏi Phạm vi cần thêm: `client/src/pages/Kho/**` chỉ còn cần nếu… không cần nữa
  (BanKhongKiemKho nhận prop `chuQuan` từ Kho/index.jsx:159 — `qt_ban_khong_kiem`; đổi để thẻ tự đọc `hasPermission` trong CaiDat/BanKhongKiemKho.jsx, bỏ dùng prop →
  không chạm Kho/index.jsx). Ước lượng code giảm ~15 dòng.

### 8.2 Luật 9 — quản lý chỉ thấy MÌNH + CẤP DƯỚI ở màn Tài khoản nhân viên
Đọc lượt này: users.js:45-48 `vaiTroQuanTri()` = owner, manager + vai có ô `manage_users` / `manage_permissions`; users.js:51-57 `chanQuanTri` đã chặn mọi người
gọi không phải owner chạm tài khoản vai quản trị ở CẢ 4 cửa ghi (POST :95, PUT :149, đặt lại mật khẩu :192, DELETE :308).
- **Vị từ "cấp dưới" = vai KHÔNG thuộc `vaiTroQuanTri()`** — dùng lại đúng hàm đang chặn ghi (một vị từ cho đọc + ghi, K4 BAN-HANG-1).
- **Đọc:** GET `/users` (users.js:66) với người gọi ≠ owner → chỉ trả dòng của chính mình + dòng có vai cấp dưới (lọc ở máy chủ, không ở màn). Đồng cấp / chủ quán
  KHÔNG có trong danh sách (luật 5 — ẩn hẳn). Áp cho MỌI người gọi ≠ owner có quyền vào màn (ô `manage_users` theo vai hoặc `qt_tai_khoan`) — hôm nay họ thấy dòng
  chủ quán / quản lý nhưng không có nút (Settings.jsx:73-77 `anNutTaiKhoan` / `anNutSua`) → nay ẩn hẳn dòng, đúng luật 5, không mất việc nào họ đang làm được.
- **Ghi:** không đổi — `chanQuanTri` + `chanChamChuQuan` đã 403. Vai chọn được ở màn: Settings.jsx:77 `vaiTroChonDuoc` đã chỉ cho non-owner chọn `staff`.
- **Tài khoản của mình:** sửa tên mình, đổi mật khẩu mình như hôm nay; không tự đổi vai (users.js:146 `KHONG_TU_DOI_VAI_TRO`).
- **Ca thử (thêm vào §5.3):** quản lý A có `qt_tai_khoan`: GET `/users` → có A + nhân viên, KHÔNG có quản lý B, KHÔNG có chủ quán (so BẰNG danh sách tên) ·
  PUT / password / DELETE vào B hoặc chủ quán → 403 · POST role manager / owner → 403 · POST role staff → 201 · khoá / mở khoá / đặt lại mật khẩu nhân viên → 200 ·
  owner GET `/users` vẫn thấy TẤT CẢ (K5). Đột biến **VS-BO-LOC-USERS** (bỏ lọc GET → B, chủ quán hiện lại) phải BẮT; **VS-LOC-CHU** (lọc nhầm cả owner) phải BẮT.

### 8.3 Luật 10 — chữ dòng nhỏ
"★ Bạn được trao thêm quyền: <tên các quyền, cách nhau dấu phẩy>" — đọc tên từ `QUYEN_THEM` theo `user.quyen_them`. Bài tĩnh khoá ĐÚNG chuỗi mở đầu này.

### 8.4 Luật 11 — bản demo chính xác (artifact 9hH3Vjh1i5jmKaftoYrrZq)
Người gác chặn công cụ đọc artifact (`read_artifact` — CC-LA, lượt 22.12) → máy KHÔNG xem được ảnh 1–5. Làm theo chữ của luật 9–11: khối **★ Quyền thêm + PIN duyệt
nằm ngay dưới ô Vai trò trong hộp Sửa nhân viên** (Settings.jsx — hộp sửa đang có), nhãn "★ +N quyền" ở danh sách, dòng nhỏ **trong menu** (QuanLy/QuanLy.jsx — phần
đầu trang Quản lý), ô Cài đặt tự hiện theo quyền (menu.js / theCaiDat.js). Thao tác thử tay ghi rõ để chủ quán so với ảnh — ghi CHƯA KIỂM.

### 8.5 Luật 12 — xin duyệt ĐÍCH DANH
Đọc lượt này: viec/duLieu.js:41-50 `nguoiDuyetChon` / `timNguoiDuyetChon` (danh sách = owner + quản lý ĐANG duyệt được loại đó, trừ người gửi); :27 `CHON` — thẻ chọn
người chỉ người đó + chủ quán thấy; :251 duyệt thẻ của người khác → 403 `NGUOI_DUYET_KHAC`. Đang dùng ở: hoan/duLieu.js:59,78 (hoàn tiền) và kho/lamLai.js:70,116 (làm lại).
- **Thiết kế của việc này KHÔNG thêm người duyệt cho loại nào:** 14 quyền thêm đều là "người được trao TỰ làm thẳng" (hoàn thẳng, làm lại vượt hạn mức không cần
  duyệt, in lại gift card, cài đặt…), không phải "được duyệt yêu cầu của người khác". Ai duyệt loại nào vẫn theo Cài đặt việc + ô "Ai được làm gì" như hôm nay →
  không loại nào tự dưng có nhiều người duyệt vì phiếu này. Hai loại đã đích danh (hoàn tiền, làm lại) giữ nguyên.
- **Ca thử luật 12 (giữ, khoá điều đang đúng):** hai quản lý A, B cùng duyệt được hoàn tiền; nhân viên chọn A → B không thấy thẻ ở Cần duyệt, B gọi thẳng duyệt → 403
  `NGUOI_DUYET_KHAC`; chọn người không duyệt được (quản lý tắt ô `approve_refund`) → 400 `NGUOI_DUYET_SAI`; quản lý A được trao `qt_hoan_tien` KHÔNG làm B thấy thẻ;
  A bị khoá tài khoản khi đang chờ → thẻ vẫn ở chủ quán (CHON có vế `? = 'owner'`). Đột biến **VS-GUI-TAT-CA** (bỏ vế `nguoi_duyet_chon = ?` khỏi CHON) phải BẮT.
- **Phát hiện (ngoài luật 12 như phiếu tả — Q11):** phiếu viết các hộp khác "chỉ chủ quán duyệt nên đã là một người". Code: viec/tinh.js:9 `in_gift` (In lại gift card) và
  :10 `phieu_kho` mặc định `ai_duyet: 'ql'` → **hôm nay gửi cho MỌI quản lý + chủ quán** (không chọn người). `chinh_vi`, `huy_gift`, `huy_hoan_ngoai_may` mặc định 'chu' nhưng
  chủ quán đổi được sang 'ql' ở Cài đặt việc (:41) → cũng thành gửi tất cả. Chỉ `kim_cuong`, `tang_tay` khoá 'chu' (:13, :24).

### 8.6 Ngân sách sau bổ sung
Bỏ `qt_kho` (−15) · luật 9 lọc GET (+8) · luật 10 (0 — đổi chữ) · luật 12 (0 code nếu Q11 = không mở rộng) → **≈ 525 dòng code**, dưới 800, không tách.
Q11 = có (đích danh cho mọi loại có thể nhiều người duyệt) → thêm ~60 dòng (cột `nguoi_duyet_chon` đã có; cổng xin của in_gift / phieu_kho / chinh_vi / huy_gift /
huy_hoan_ngoai_may nhận `nguoi_duyet` + hộp gửi ở màn chọn người) → ≈ 585, vẫn dưới 800.

## Câu hỏi cho chủ quán
**Q1 — Thêm vào Phạm vi** (máy không được sửa ngoài Phạm vi). Đề xuất thêm:
`server/routes/auth.js` (trả quyền thêm của chính mình khi đăng nhập / mở lại — ~6 dòng) · `server/routes/backup.js` (KHÔNG xuất băm PIN duyệt + sao lưu bảng
nhật ký — 2 dòng; bắt buộc vì phép E8 / thu_SAOLUU2) · màn có chỗ được trao: `client/src/pages/Kho/**`, `client/src/pages/TramIn/**`, `client/src/pages/Viec/**`
(hộp Duyệt hỏi PIN duyệt + Cài đặt việc), `client/src/pages/Kenh/**`, `client/src/pages/NhatKyCaiDat/**`, `client/src/pages/Orders.jsx` + `client/src/pages/Orders/**`
(hộp Hoàn tiền) · `client/src/utils/hoanTien.js` (hoàn thẳng chọn "PIN chủ quán" theo `laChu` :31,39) · `client/src/pages/Customers.jsx` (:371 danh sách khách
đã xoá — `qt_xoa_tk_khach`) · `client/src/pages/ThongBaoKhach/**` (SoanTin.jsx:168-170 đang hiện nút mờ + chữ "Chỉ chủ quán gửi thử được" → ẩn hẳn, mục 5) ·
máy chủ phần PIN duyệt không phải chỗ "chỉ chủ quán": `server/viec/duong.js` (:108), `server/hoan/duong.js` (nếu Q3 / hoàn thẳng cần). Không thêm thì các quyền `qt_may_in`, `qt_giao_viec`, `qt_kho`, `qt_hoan_tien`, phần kênh của `qt_ho_kenh`, `qt_khoi_phuc` chỉ mở ở máy chủ mà màn vẫn ẩn.

**Q2 — Phiếu lỗi cổng A20:** `## Soát bảo mật` dòng đầu phải bắt đầu `có` / `không` (tu_chay/cong.js:136-139). Đề xuất sửa thành
"có — bắt buộc `/soat-bao-mat` trước khi báo xong. Không lộ băm PIN…".

**Q3 — Việc được trao mà hôm nay đòi PIN chủ quán** (máy in khoá trạm, cài đặt việc, khôi phục, gói nạp, gift card, hộ, kênh): quản lý được trao xác nhận bằng
gì? **Đề xuất: PIN duyệt của chính họ** (vẫn có lớp xác nhận, PIN chủ quán không bao giờ lộ cho quản lý). Khác: không cần PIN.

**Q4 — Cổng ô tick theo vai:** quyền thêm có mở luôn ô tick của màn đó cho riêng người đó không? **Đề xuất:** chỉ 3 quyền mở ô tương ứng —
`qt_tai_khoan` → `manage_users`, `qt_thong_bao` → `gui_thong_bao_khach`, `qt_khoi_phuc` → `xem_nhat_ky_cai_dat` (không có ô đó thì quyền vô dụng); các quyền khác chỉ mở phần
"chỉ chủ quán", màn vẫn theo ô tick vai Quản lý (vd `qt_giam_gia` cần vai Quản lý có `manage_settings`).

**Q5 — Chỗ "chỉ chủ quán" không khớp dòng nào** (bảng 2.3: huỷ đơn ngày cũ, xoá đơn, công thức / cỡ ly, sửa / huỷ phiếu kho, duyệt đơn đặt hàng vượt hạn mức, nhu cầu
& nhãn món, ảnh thẻ, xoá nhật ký hoá đơn, bắt buộc đồng ý chính sách, quảng cáo, tiền về đã xử lý): **đề xuất giữ nguyên chỉ chủ quán** — muốn trao chỗ nào thì bạn
chỉ dòng của bảng. Riêng nhật ký mời đánh giá Google nằm trong `routes/kh/` (Cấm) → vẫn chỉ chủ quán xem dù được trao `qt_hoa_don`.

**Q6 — Lời ghi chú phiếu QLCC "bảng: −Cài đặt kho, thẻ nguyên liệu, hao hụt"** nhưng bảng mục 6 vẫn có dòng này. Mình làm theo bảng (có dòng, mặc định TẮT).
"Thẻ nguyên liệu" hôm nay quản lý đã sửa được (duongThe.js:14) → dòng này thực chất gồm cài đặt kho (`kho_*`, hạn mức) + % hao hụt + số ca. Đúng ý bạn không?

**Q7 — Thu "Hoàn tiền làm thẳng" giữa ca:** lần bấm sau máy chủ coi người đó là quản lý thường → yêu cầu hoàn **vào Cần duyệt** (không báo 403). Đúng ý "403 ngay lần
gọi sau" của bảng lỗi không? Cửa hoàn tiền hôm nay không trả 403 cho quản lý (họ được xin), nên đề xuất giữ cách này.

**Q8 — Đặt PIN duyệt lần đầu gõ lại mật khẩu đăng nhập một lần** (chống người cầm máy đang mở phiên đặt PIN thay). Sau đó duyệt chỉ cần PIN. Đồng ý?

**Q9 — "Không có quyền thì KHÔNG HIỆN" (mục 5)**: mình áp cho đúng các chỗ việc này chạm (bảng 2.1, menu, màn "Ai được làm gì"). Các dòng cũ khác kiểu "Chỉ chủ quán
sửa" / ô bị mờ ở màn không thuộc việc này (vd Kho › công thức) → ghi Phát hiện để làm việc sau, không mở rộng việc này. Đồng ý?

**Q10 — Phạm vi của phiếu không đọc được (CHẶN — máy dừng ở đây).** Người gác và cổng đọc mỗi dòng `## Phạm vi` lấy ĐÚNG MỘT đường dẫn đầu dòng
(tu_chay/nguoi_gac.js:982-991 `phamViTuChu`). Các dòng phiếu viết nhiều đường dẫn cách dấu phẩy → máy chỉ thấy `server/middleware/auth.js,`, `client/src/pages/Settings.jsx,`,
`cong_cu/thu_QUYENTHEM1.js,` (có cả dấu phẩy — không khớp file nào). Thử ghi `cong_cu/thu_QUYENTHEM1.js` → `[G5-NGOAIPV] ngoài phạm vi phiếu`. Câu trả lời Q1 "đồng ý"
cũng chưa được chép vào `## Phạm vi`. Đề xuất thay cả mục `## Phạm vi` bằng (mỗi dòng MỘT đường dẫn; `kiem_tra_truoc_khi_giao.js` là file luật → phải ghi đúng tên, chỉ để
THÊM dòng `chayBaiThat('cong_cu/thu_QUYENTHEM1.js')`):
```
## Phạm vi
- viec/QUYEN-THEM-1/**
- server/**
- client/src/pages/Settings.jsx
- client/src/pages/QuanLy/**
- client/src/pages/CaiDat/**
- client/src/components/**
- client/src/utils/api.js
- client/src/utils/hoanTien.js
- client/src/pages/TramIn/**
- client/src/pages/Viec/**
- client/src/pages/Kenh/**
- client/src/pages/NhatKyCaiDat/**
- client/src/pages/Orders.jsx
- client/src/pages/Orders/**
- client/src/pages/ThongBaoKhach/**
- client/src/pages/Customers.jsx
- client/dist/**
- cong_cu/thu_QUYENTHEM1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
```
(`server/**` đã có sẵn ở dòng 3 của mục cũ — vẫn giữ Cấm `server/routes/kh/**` ở mục Cấm. Bỏ `client/src/pages/Kho/**` vì Q6 đã bỏ dòng kho.)

**Q11 — Luật 12 mở rộng tới loại hôm nay đã gửi cho TẤT CẢ quản lý?** `in_gift` (In lại gift card) và `phieu_kho` mặc định "Quản lý hoặc chủ quán" (viec/tinh.js:9-10) →
đang gửi cho mọi quản lý, không chọn người — trái ý luật 12 nhưng không do phiếu này gây ra. **Đề xuất: CÓ, làm trong việc này** — mọi loại mà Cài đặt việc cho
"Quản lý hoặc chủ quán" thì hộp gửi bắt chọn MỘT người bằng `nguoiDuyetChon` (mặc định chủ quán, một người thì chọn sẵn); ~60 dòng, vẫn dưới ngân sách. Khác: để việc riêng.

## Phát hiện
- `kiem_tra` mục G / CHECKLIST P3: không liên quan.
- Màn "Ai được làm gì" hiện chữ "chỉ chủ quán" cho nhiều dòng (danhSachQuyen.js CHI_CHU_QUAN) — sau việc này một số dòng thành "chủ quán hoặc người được trao" (chỉ
  chủ quán thấy màn này nên không lộ); sẽ sửa chữ các dòng thuộc bảng 2.1 trong cùng file.
