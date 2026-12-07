# XOA-TK-1 — kế hoạch (CHỜ DUYỆT)

**Nói ngắn cho chủ quán:** khách bấm "Xoá tài khoản" trên App → App hỏi trước "bạn sẽ mất số dư / điểm / voucher / gói / thẻ này" → khách gõ
XOA + mật khẩu (hoặc mã) → máy chủ, trong MỘT lần ghi, đổi SĐT của khách ở mọi bảng thành `XOA-<id>`, xoá tên / địa chỉ / ngày sinh / mật
khẩu / PIN / mã QR, đưa số dư về 0 bằng một dòng sổ ví mới, điểm về 0, voucher huỷ, gói và thẻ kết thúc. Sổ sách giữ nguyên số tiền nên Đối
soát vẫn khớp, và có thêm dòng "Số dư khách bỏ khi xoá tài khoản". SĐT đó đăng ký lại là khách mới tinh.
**Bạn cần làm:** đọc mục 6 (6 câu hỏi — đa số là xin thêm 3–4 file vào Phạm vi vì phiếu chưa liệt kê), trả lời / duyệt, máy làm tiếp.

---

## 1. Code đã đọc trong lượt này (K1)

| Chỗ | Điều thấy |
|---|---|
| `server/routes/kh/index.js:79–82` | `soDuVi(phone)` = `balance − dangGiu` — số `/toi.so_du_vi`. `/toi` :224–244, `/diem` :283 (`layDiemKhach`), `/voucher` :292 (`layVoucherKhach`), `/vi` :302 (`lichSuVi`), `theCuaKhach` :71–75 |
| `server/routes/kh/index.js:97–110` | `/dang-nhap/xac-minh` gọi `xacMinhMa(sdt, ma, …)` (`utils/maKhach.js:173`) — đếm lượt sai theo SĐT, `MA_SAI` / `MA_HET_HAN` / `QUA_NHIEU_LAN` |
| `server/utils/matKhauKhach.js:47–55` | `soMatKhau(sdt, bam, mk, ip)` — giữ lượt (`giuLuotMatKhau`, SĐT + IP, `maKhach.js:147`) TRƯỚC bcrypt → `MAT_KHAU_SAI` / `QUA_NHIEU_LAN` |
| `server/middleware/khachAuth.js:38–41` | token hợp lệ chỉ khi `pv === phien_so` của khách → **tăng `phien_so` = thu hồi mọi token** (không cần sửa middleware) |
| `server/routes/wallets.js:79–103, 252` | `ghiVi(tx, …)` — chỗ DUY NHẤT ghi ví (E12); `LOAI_TINH_VAO_VI` = 5 loại |
| `cong_cu/gia_lap/bat_bien.js:20, 70–96, 218–220` | **bản chép** `LOAI_TINH_VAO_VI` (I4 tổng sổ = số dư, I5 "loại dòng ví lạ"); I8 báo "loại dòng điểm lạ" cho mọi loại ngoài `earn` / `redeem` / `adjust` gắn đơn |
| `kiem_tra_truoc_khi_giao.js:640–645, 965–970` | phép kiểm khoá ĐÚNG 5 loại ví + khoá hai bản chép khớp nhau |
| `server/utils/doiSoat.js:150–176, 180–203, 369–377` | `tongHop` (thẻ tiền của Đối soát), `soSach` (giữ hộ = Σ loại trong danh sách trắng), `phepSuaTay`: mọi dòng `adjust` → CẦN XEM |
| `client/src/components/DoiSoat.jsx:205–226` | nơi VẼ các dòng Đối soát (Reports.jsx chỉ gắn `<DoiSoat />` :171) — **không có trong Phạm vi** |
| `server/routes/backup.js:58–59, 199–206, 436–472` | khôi phục: chặn trang tiền, rồi `thucHien` (`utils/khoiPhuc.js:61–75`, MỘT giao dịch) |
| `server/nang_cap/chay.js:8, 27` + `004`, `020`, `022` | bảng `_sao_luu_<NNN>_pos_customers` (và `_sao_luu_<NNN>_<bảng>` của mọi lần `themCot` trên bảng có dòng) **giữ bản chép SĐT / tên** trên production |
| `server/nd/duong.js:15–16` | `TEN_MIEN_APP` 2 tên miền; `server/index.js:71–77` `/api/kh` dùng cors chung `origin: '*'` |
| `server/routes/packages.js:248–267` | kết thúc gói = `UPDATE … status='cancelled' … WHERE status='active' AND delivered_qty < total_qty` (viết thẳng trong route, không hàm chung); `soTienHoanGoi` (`utils/tienDaTra.js:89`) tính giá trị còn lại |
| `server/routes/membership.js:73–80`, `utils/membershipStatus.js` | thu hồi thẻ = dòng sổ `loai 'thu_hoi'` + `hanSauDong`; `ghiDong` tự mở giao dịch riêng (không gọi được trong giao dịch xoá) |
| `server/utils/voucherCode.js:115` | voucher dùng được chỉ khi `g.status = 'available'` → đổi status là huỷ |
| `server/utils/donApp.js:82–85`, `giaoHang.js:522` | tiến trình đơn App; chuyến giao "đang mở" = `trang_thai NOT IN ('xong','huy','da_dong')` |
| `server/routes/settings.js:114–135` | PUT cài đặt cho owner **và manager**; chỉ khoá `kho_*` mới riêng chủ quán |
| `client/src/pages/Settings.jsx:885–889, 1846–1847` | thẻ "App khách hàng" (chỉ `isAdmin`) vẽ `CaiDat/AppKhachHang.jsx` (file đó ngoài Phạm vi) |
| Quét lược đồ thật (dựng CSDL thử bằng `initDatabase`) | danh sách bảng / cột ở mục 3 — đủ hơn danh sách phiếu |

**Không tìm thấy trong code:** quà chào mừng (QUA-1 chưa làm — `grep -rn chao_mung server` = 0) → `qua_chao_mung` luôn `null`; bảng
"máy nhận thông báo" (nằm ở kho App KH) → không có gì để xoá phía POS; phiên đăng nhập là JWT không lưu → thu hồi bằng `phien_so`.

## 2. Phương án từng phần

### P1. Ẩn danh hoá — `server/utils/xoaTaiKhoan.js` (mới)
- **A (chọn):** MỘT hàm `xoaTaiKhoan(khachId, nguoi)` mở MỘT `beginTransaction`, chạy bảng ánh xạ `BANG_AN_DANH` (mảng hằng: bảng → cột SĐT /
  tên / xoá trắng / thay chuỗi) bằng MỘT câu UPDATE mỗi bảng. Cùng bảng ánh xạ áp cho mọi `_sao_luu_<NNN>_<bảng>` đang có (đọc
  `sqlite_master`, chỉ cột còn tồn tại). ~200 dòng. Rủi ro: số câu ~35 trên Turso (đo thời gian ở bài thử; Render → Turso mỗi câu ~20–60 ms).
- **B:** quét tự động MỌI bảng / cột chữ, `REPLACE` SĐT ở đâu thấy. ~80 dòng nhưng ~600 câu trên Turso (chậm, khoá ghi lâu ⇒ quầy đứng),
  và có thể sửa nhầm ô không phải SĐT. **Bỏ.** Quét toàn CSDL chỉ dùng ở BÀI THỬ (lưới an toàn K4).

### P2. Hai cửa App — `server/routes/kh/index.js` (+ `loi.js` 2 mã mới)
- **A (chọn):** `GET /toi/truoc-khi-xoa` + `POST /toi/xoa-tai-khoan` viết ngay trong index.js, gọi `xemTruocXoa` / `xoaTaiKhoan` của file
  utils. Số trong xem trước lấy bằng ĐÚNG hàm đang dùng: `soDuVi`, `layDiemKhach().points`, `layVoucherKhach()` (đếm), `theCuaKhach`,
  gói còn qua cùng vị từ của route kết thúc gói, giá trị còn lại qua `soTienHoanGoi`. ~70 dòng.
- **B:** file `routes/kh/xoaTaiKhoan.js` riêng như `matKhau.js`. Thêm ~15 dòng khung; không lợi gì vì bài hợp đồng quét index.js. Bỏ.

### P3. Công tắc — khoá `pos_settings` `kh_cho_xoa_tai_khoan`
- **A (chọn):** bước nâng cấp chèn `'1'` (INSERT OR IGNORE). Hai cửa đọc khoá; `'0'` → 404 `KHONG_TIM_THAY` (mã đã có). Đọc / ghi ở quầy qua
  `GET|PUT /api/pos/kh/cai-dat-xoa-tk` trong `routes/kh/quay.js` (chỉ `role === 'owner'`, khác → 403). Giao diện: một ô bật / tắt thêm trong
  `Settings.jsx` ngay trên `<AppKhachHang />` (không sửa file AppKhachHang.jsx). ~50 dòng.
- **Lỗ còn lại:** PUT `/api/pos/settings` chung cho **quản lý** ghi mọi khoá → quản lý vẫn tắt được công tắc qua cửa chung (`settings.js:114–135`
  — ngoài Phạm vi). → **Q4**.

### P4. Tiền / điểm / voucher / gói / thẻ (B3)
- Ví: `ghiVi(tx, { phone: khoa, loai: 'xoa_tai_khoan', soTien: −balance, ghiChu: 'khách tự xoá tài khoản', nguoi: 'app_kh' })` SAU khi đổi
  khoá (dòng sổ mang SĐT ẩn danh như mọi dòng cũ). Phần thưởng nạp tự chia theo tỷ lệ (`ghiVi` :86–88 ⇒ thưởng về 0 cùng số dư). Số bỏ =
  `balance` (cả phần "đang giữ" — chặn B1 bảo đảm không còn phiên giữ). Thêm `'xoa_tai_khoan'` vào `LOAI_TINH_VAO_VI` (wallets.js) **và** bản
  chép bat_bien.js + phép kiểm 5 loại → **Q1, Q2**.
- Điểm: số dư điểm = Σ dòng còn hạn (`diemKhach.js:10–14`) nên MỘT dòng `−số dư` sẽ làm điểm **âm** khi các dòng cộng hết hạn sau đó. Cách đúng:
  với MỖI nhóm `expires_at` đang còn hạn (kể cả NULL), ghi một dòng `type 'expire'`, `points = −Σ nhóm`, cùng `expires_at` ⇒ mọi thời điểm sau
  tổng vẫn đúng 0. Chỉ ghi khi số dư điểm > 0. Loại `expire` hiện bị I8 báo "loại dòng điểm lạ" → **Q2**.
- Voucher: `UPDATE pos_voucher_grants SET status = 'huy' WHERE customer_phone = khoa AND status = 'available'` (chỉ voucher chưa dùng; dòng đã dùng
  giữ nguyên để `tienDaTra.js:76` trả voucher khi huỷ đơn cũ vẫn đúng chỗ).
- Gói: cùng câu điều kiện của route kết thúc gói (`status='active' AND delivered_qty < total_qty`), ghi chú "Kết thúc gói (không hoàn): khách
  tự xoá tài khoản", không ghi ví (không hoàn). Giá trị còn lại tính bằng `soTienHoanGoi` (lỗi → 0, chỉ để báo).
- Thẻ: mỗi hạng còn hạn → một dòng `pos_membership_purchases loai 'thu_hoi'` (cùng cột + `hanSauDong` như `membership.js:73–80`, trong giao dịch xoá).

### P5. Đối soát (B4)
- `tongHop` thêm `xoa_tk: { so_du_bo, so_khach, so_goi, gia_tri_goi }` (Σ `−amount` dòng `xoa_tai_khoan` trong kỳ + nhật ký xoá trong kỳ). KHÔNG đụng
  `tienTheoSo` (chỉ đọc `topup`) ⇒ két / tiền mặt / CK / Thực thu không đổi. `soSach.giu_ho` tự giảm (Σ danh sách trắng) — đúng nghĩa
  "quán hết giữ hộ". `phepSuaTay` chỉ đọc `adjust` ⇒ không vào CẦN XEM. Vẽ dòng ở `components/DoiSoat.jsx` → **Q3** (file ngoài Phạm vi).

### P6. Nhật ký xoá + khôi phục (B5) — bước `server/nang_cap/043_xoa_tai_khoan.js`
- Bảng `pos_xoa_tai_khoan (id, khach_id UNIQUE, luc, so_du_bo, diem_bo, so_voucher, so_goi, gia_tri_goi, so_the)` — không SĐT / tên. + khoá công tắc.
- Khôi phục: `chayLaiAnDanh(tx, bangDaKhoiPhuc, khachTrongFile)`: với mỗi id trong nhật ký mà dòng `pos_customers` (vừa khôi phục) có SĐT không mở
  đầu `XOA-` → chạy lại phần ẩn danh (KHÔNG ghi ví / điểm lần nữa — sổ tiền không khôi phục bằng file, `backup.js:199`) **chỉ trên các bảng vừa
  khôi phục** (bảng không khôi phục vẫn là bản đã ẩn danh; khách MỚI dùng lại SĐT đó trong bảng tiền KHÔNG bị gộp nhầm).
  - **A:** gọi trong `backup.js` sau `thucHien` — giao dịch thứ hai; giữa hai giao dịch có vài trăm ms dữ liệu cũ hiện lại; lỗi bước 2 → trả 500 kèm
    câu "đã khôi phục nhưng chưa ẩn danh lại — bấm khôi phục lại". 0 file ngoài Phạm vi.
  - **B (đề xuất):** thêm tham số `sauKhi(tx)` vào `thucHien` (`utils/khoiPhuc.js`, 2 dòng) ⇒ cùng MỘT giao dịch, hỏng thì không khôi phục gì. → **Q5**.
  - File chỉnh tay có trang bảng mang SĐT mà THIẾU trang Khách hàng (không biết SĐT cũ của id) → chặn 400 `KHOI_PHUC_THIEU_KHACH` TRƯỚC khi ghi
    (chỉ khi nhật ký xoá có dòng). Mã lỗi mới → **Q5**.
- Quầy: `GET /api/pos/v2/customers/da-xoa` (customers-v2.js, chỉ owner; đặt TRƯỚC route `/:phone`) + một danh sách gọn trong `Customers.jsx`.

### P7. CORS (C1) — `server/nd/duong.js`: hằng `NGUON_APP_IPHONE = 'capacitor://localhost'` thêm vào `TEN_MIEN_APP`. `/api/kh` không đổi.

### P8. Hợp đồng (A4) — `HOP_DONG_API_KH.md`: 2 cửa lên bảng, `Ghi chú v27`, nhật ký, `PHIEN_BAN: 27`, JSON máy đọc; `viec/XOA-TK-1/BAO_APPKH.md`.

## 3. Bảng ẩn danh (K4 — từ lược đồ thật, khoá `K = 'XOA-' || id`, tên `T = 'Khách đã xoá #' || id`, P = SĐT cũ)

| Bảng | Đổi | Xoá trắng (NULL) / khác |
|---|---|---|
| pos_customers (id) | phone→K, name→T | address, ngay_sinh, email, password, mat_khau_bam, pin_code, pin_sai, pin_khoa_den, qr_code, notes, xung_ho, relationship, discount_note, requested_product, sx_group_name, sx_product; `phien_so+1` (thu hồi token). **Câu này mang điều kiện chặn B1** |
| pos_wallets | phone→K | — (rồi ghiVi đưa về 0) |
| pos_balance_transactions | customer_phone→K, customer_name→T | notes: REPLACE(P→K) |
| pos_point_transactions | customer_phone→K | reason: REPLACE |
| pos_voucher_grants · pos_promotion_usage · pos_customer_packages · pos_membership_purchases · pos_refund_requests | customer_phone→K | notes / reason: REPLACE |
| pos_orders | customer_phone→K, customer_name→T, parent_phone (=P)→K | notes: REPLACE |
| pos_damage_logs | customer_phone→K, customer_name→T | reason_note: REPLACE |
| pos_registrations | phone→K, name→T, parent_phone(=P)→K | notes |
| pos_signup_codes | order_customer_phone / claimed_phone / diem_nhan_phone (=P)→K | — |
| pos_phien_thanh_toan | phone / phone_me (=P)→K | than, noi_dung: REPLACE |
| pos_don_app | phone→K | than: `json_set` giao.dia_chi → NULL + REPLACE |
| pos_ngay_sinh_sua | phone→K | cu, moi |
| pos_nhat_ky_pin | phone→K | ly_do: REPLACE |
| pos_giao_chuyen (đơn của K) | — | ten_nhan, sdt_nhan, dia_chi, lat, lng, ghi_chu (giữ phí / km / trạng thái / tài xế) |
| pos_giao_bao_phi (khach_id = id hoặc đơn của K) | — | dia_chi, lat, lng |
| pos_kh_ma_dang_nhap · pos_kh_lan_thu (sdt = P) | DELETE (mã / lượt đăng nhập — không phải sổ) | — |
| pos_promotions.applicable_customers · pos_discount_codes.notes · pos_sync_logs.details | REPLACE(P→K) | — |
| `_sao_luu_<NNN>_<bảng>` mọi bảng trên | cùng cột (cột nào còn) | — |

Cột NOT NULL (vd lat / lng nếu có ràng buộc) kiểm khi viết — không xoá được thì ghi chuỗi rỗng / 0, nêu ở báo cáo.

## 4. Chặn (B1) — trong câu ghi đầu, kiểm `changes`
`UPDATE pos_customers SET … WHERE id = ? AND phone = ? AND parent_phone IS NULL AND NOT EXISTS (khách khác có parent_phone = P)
 AND NOT EXISTS (phiên 'cho' còn hạn có phone / phone_me = P) AND NOT EXISTS (đơn App của P: phiên 'cho' còn hạn, hoặc 'da_thu' mà đơn chưa huỷ và
 tien_trinh_quay ≠ 'xong') AND NOT EXISTS (chuyến giao của đơn P chưa ở 'xong','huy','da_dong')`. `changes = 0` → rollback, đọc lại để trả đúng
`TK_GIA_DINH` / `CON_DON_DANG_LAM` (409). Tất cả trong `beginTransaction` (khoá ghi độc quyền) ⇒ hai lần bấm cùng lúc: lần sau thấy phone đã là K → 401 / 409, không ghi đôi.

## 5. Ca thử `cong_cu/thu_XOATK1.js` ↔ nghiệm thu (máy chủ thật + CSDL thử, khuôn `thu_MATKHAU1.js`)

| Nghiệm thu | Ca |
|---|---|
| A1 | X1 xem trước = `/toi.so_du_vi`, `/diem.points`, số voucher `/voucher`, `/toi.hang`, gói còn + giá trị; có đơn đang làm → `don_dang_lam` / `chan` |
| A2 | X2 thiếu / sai `xac_nhan` → 400; X3 có mật khẩu: sai → 400 MAT_KHAU_SAI + đếm, lần 6 → 429; X4 không mật khẩu: mã sai → 400 MA_SAI, quá lượt → 429; X5 đúng → `{da_xoa:true}` |
| A3 | X6 công tắc `'0'` → hai cửa 404 KHONG_TIM_THAY; X7 PUT công tắc: quản lý / nhân viên → 403, chủ quán → 200 |
| A4 | `node cong_cu/thu_HOPDONG_KH.js` xanh (cửa mới có trong hợp đồng) |
| B1 | X8 còn phiên chờ trả / đơn App chưa xong / chuyến giao mở → 409 CON_DON_DANG_LAM **và không đổi dòng nào** (băm toàn CSDL trước = sau); X9 là mẹ → 409 TK_GIA_DINH; X10 là con → 409 |
| B2 | X11 quét MỌI bảng (kể cả `_sao_luu_*` dựng sẵn trong bài), mọi cột chữ: không còn P, tên, địa chỉ, ngày sinh cũ; qr_code NULL, `/customers/qr/<mã cũ>` 404 |
| B2/K5 | X12 tổng tiền / điểm / ngày giờ / mã đơn mọi bảng trước = sau (trừ dòng mới) |
| B3 | X13 đúng một dòng `xoa_tai_khoan` = −số dư (có thưởng nạp), ví 0, thưởng 0; điểm 0 hôm nay **và** sau khi lùi giờ qua hạn các dòng cộng (không âm); voucher `huy`; gói `cancelled` không dòng hoàn; thẻ hết |
| B4 | X14 Đối soát ngày: `tien.xoa_tk.so_du_bo` = số dư; tiền mặt / CK / két / Thực thu (`soSach.tien_vao`, `ban_hang`) trước = sau; không thêm dòng CẦN XEM; I4 / I5 / I8 xanh |
| B5 | X15 nhật ký có đúng 1 dòng, không chứa P / tên; X16 khôi phục file cũ (trang Khách hàng + Đăng ký) → P biến mất lại; khách MỚI cùng P trong sổ ví KHÔNG bị đụng; X17 file thiếu trang Khách hàng → 400, không ghi gì |
| B6 | X18 xin mã + xác minh lại P → khách mới, `so_du_vi` 0, `/don` rỗng, `/vi` rỗng, `/diem` 0 |
| D1 | X19 token cũ → 401; X20 token khách A chỉ xoá A (thân gửi `sdt` / `id` của B bị bỏ qua, B nguyên vẹn); X21 hai lần POST cùng lúc → một `da_xoa`, một 401/409, đúng 1 dòng sổ |
| C1 | X22 preflight `/api/nd` từ `capacitor://localhost` có `Access-Control-Allow-Origin`; nguồn lạ không; X23 preflight `/api/kh` từ capacitor → `*` |
| D2 (K5) | X24 khách khác (cả cùng nhà ví) không đổi; đơn cũ đọc được ở quầy với tên "Khách đã xoá #id"; Đối soát ngày CŨ không đổi số; chạy lại bài TIEN-KHOA (`thu_P26*`), DOI-SOAT (`thu_DOISOAT1`), KH-*, MATKHAU-1, KH-MUA-2, GIAO-TOA-DO-1 |
| D3 | đột biến mục 7 |

Ca hai người cùng bấm (tiền): X21. Đường song song đã canh: mọi khoản "bỏ" (ví · điểm · voucher · gói · thẻ) đều có ca; mọi đường vào tài khoản
(token, mật khẩu, mã) có ca sau xoá; chặn B1 có ca cho TỪNG vế (phiên quầy, đơn App, chuyến giao, mẹ, con).

## 6. Câu hỏi cho chủ quán (cần trả lời khi duyệt)
- **Q1 (luật kho):** thêm loại `xoa_tai_khoan` vào `LOAI_TINH_VAO_VI` (phiếu đã chốt) buộc sửa phép kiểm "đúng 5 loại" ở
  `kiem_tra_truoc_khi_giao.js:643` thành 6 loại. CLAUDE.md §6 bắt hỏi khi đổi phép kiểm. **Đề xuất: đồng ý** (đổi đúng danh sách, không nới).
- **Q2 (Phạm vi):** thêm `cong_cu/gia_lap/bat_bien.js` — dòng 20 (bản chép danh sách ví, phép kiểm nhóm S bắt hai bản khớp) và I8 :218 (cho
  phép loại điểm `expire` không gắn đơn). Không có thì Đối soát báo ĐỎ "loại dòng ví lạ" / "loại dòng điểm lạ" ngay sau lần xoá đầu.
- **Q3 (Phạm vi):** dòng Đối soát được vẽ ở `client/src/components/DoiSoat.jsx`, không phải `Reports.jsx`. Xin thêm file đó (≈6 dòng).
- **Q4 (Phạm vi, bảo mật):** "chỉ chủ quán" bật / tắt công tắc: cửa riêng ở `routes/kh/quay.js` chặn được, nhưng cửa chung `PUT /api/pos/settings`
  cho **quản lý** ghi mọi khoá. Xin thêm `server/routes/settings.js` (1–2 dòng: khoá `kh_cho_xoa_tai_khoan` chỉ chủ quán, khuôn khoá `kho_*`).
  Không thêm → ghi Phát hiện, chấp nhận quản lý tắt được.
- **Q5 (Phạm vi + mã lỗi mới):** chạy lại ẩn danh khi khôi phục trong CÙNG giao dịch cần thêm `server/utils/khoiPhuc.js` (2 dòng) — đề xuất B.
  Và mã mới `KHOI_PHUC_THIEU_KHACH` (400) khi file thiếu trang Khách hàng mà có trang mang SĐT. Đề xuất: đồng ý cả hai.
- **Q6 (hợp đồng):** máy KHÔNG đọc được bản chốt "Đã hẹn" (PR #125, nhánh `viec/SO-QUYET-DINH-2` — người gác chỉ cho kéo nhánh việc này). Kế hoạch
  dùng tên trong phiếu: cửa, 8 trường xem trước, `xac_nhan:"XOA"`, `mat_khau?`, `ma?`, mã `CON_DON_DANG_LAM` / `TK_GIA_DINH` (409, mới — thêm vào
  `loi.js`), `MAT_KHAU_SAI` / `MA_SAI` / `MA_HET_HAN` / `QUA_NHIEU_LAN` / `KHONG_TIM_THAY`. Kiểu từng trường xem trước máy đề xuất:
  `so_du_vi` số · `qua_chao_mung` `null` (QUA-1 chưa làm) · `diem` số · `voucher_chua_dung` số đếm · `the` `{ten, het_han}|null` ·
  `goi_tra_truoc_con` `[{ten, con_lai, gia_tri}]` · `don_dang_lam` số đếm · `chan` `null | "CON_DON_DANG_LAM" | "TK_GIA_DINH"`; thiếu / sai
  `xac_nhan` → 400 `YEU_CAU_KHONG_HOP_LE`. Nhờ chat đối chiếu với bản chốt; lệch thì sửa theo bản chốt.

## 7. Đột biến (D3) — `viec/XOA-TK-1/dot_bien.py`, mỗi tên một dòng, có đối chứng
VS-SOT-BANG-DIEM (bỏ bảng điểm khỏi ánh xạ) · VS-SOT-SAO-LUU (không xử lý `_sao_luu_*`) · BV-CHAN-DON (bỏ vế đơn đang làm) · BV-CHAN-GIAO ·
BV-CHAN-ME · BV-CHAN-CON · VS-VI-UPDATE-THANG (số dư về 0 bằng UPDATE, không dòng sổ) · VS-NGOAI-GIAO-DICH (ghi bằng `run` ngoài tx) ·
BV-THU-HOI-TOKEN (bỏ `phien_so+1`) · BV-DEM-LUOT (gọi bcrypt thẳng, không `soMatKhau`) · VS-DIEM-MOT-DONG (một dòng −số dư, điểm âm khi hết hạn) ·
VS-THUC-THU (cộng `xoa_tai_khoan` vào `tienTheoSo`) · VS-CORS-MO (`origin: true` ở /api/nd) · BV-CONG-TAC (bỏ đọc công tắc) ·
VS-TOKEN-TU-THAN (lấy khách theo `id` trong thân) · BV-KHOI-PHUC (bỏ gọi chạy lại ẩn danh).

## 8. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Khách không gia đình, không đơn mở → xoá được; khách có đơn App ĐÃ xong / đã huỷ, chuyến giao đã xong → xoá được; khách có mật khẩu dùng mật
khẩu, khách chỉ đăng nhập mã dùng mã; số dư 0 / không điểm / không gói → không ghi dòng sổ rỗng nào; khách khác cùng tên; đăng ký lại SĐT; quầy
bán cho SĐT đó sau xoá (khách mới); khôi phục file KHÔNG có khách đã xoá → y như cũ; Đối soát ngày không có lần xoá → không dòng mới.

## 9. Ngân sách ước lượng
Code: utils/xoaTaiKhoan.js ~230 · kh/index.js + loi.js ~75 · quay.js ~25 · wallets.js 1 · doiSoat.js ~12 · backup.js (+khoiPhuc.js) ~20 ·
customers-v2.js ~15 · nd/duong.js 2 · nâng cấp ~25 · Settings.jsx ~40 · Customers.jsx ~40 · DoiSoat.jsx ~6 · bat_bien.js 2 · kiem_tra 1 ⇒
**~495 dòng** (< 600). Thử: thu_XOATK1.js ~550 ⇒ trong 600. Hợp đồng + BAO_APPKH ngoài ngân sách code.

## Phát hiện (ngoài Phạm vi — không sửa)
- Danh sách khách ở quầy (`utils/docKhach.js`, `routes/customers.js`) sẽ hiện dòng "Khách đã xoá #id" — đúng yêu cầu D2 (đơn cũ vẫn mở), nếu chủ
  quán muốn ẩn khỏi danh sách tìm khách thì cần việc riêng.
- Tên khách có thể nằm trong ghi chú TỰ DO của người khác (vd dòng sổ ví mẹ "KH: <tên>") — không thay theo tên (tên ngắn thay nhầm chữ khác);
  bị chặn gia đình nên chỉ còn ở dữ liệu cũ. Ghi CHƯA KIỂM khi báo cáo.

## 10. Sửa sau soát kế hoạch (agent chỉ đọc, 01.12) — mục này THẮNG chỗ lệch ở trên
Agent soát xác nhận: không file nào ngoài Phạm vi bị giấu (Q2–Q5 đủ); `/cap-ma`, `/xin-ma`, `/xac-minh` qua `chuanSdt` nên `XOA-…` không đăng nhập
được (`maKhach.js:50–53`); tăng `phien_so` đủ thu hồi token. Phát hiện đã nhận vào kế hoạch:

**Bảng mục 3 — thêm / sửa**
- Cột NOT NULL không ghi NULL được (cả giao dịch sẽ rollback): `pos_giao_chuyen.ten_nhan / sdt_nhan / dia_chi` (021:28–30), `pos_giao_bao_phi.dia_chi`
  (021:13), `pos_ngay_sinh_sua.moi` (017:36) → ghi `''`. Bài thử chạy trên lược đồ thật nên bắt được nếu sót.
- `than` của `pos_phien_thanh_toan` / `pos_don_app` có `customer_name` (`donApp.js:232`, `giuCho.js:27`) → `json_set` tên = T (ngoài REPLACE SĐT).
- `pos_man_khach_quay.hien` (tên khách trên màn khách, `manKhach.js:120`) → xoá tên của dòng mang SĐT / tên khách.
- `pos_giao_chuyen` có `sdt_nhan = P` trên đơn của KHÁCH KHÁC (P là người nhận) → xoá ten_nhan / sdt_nhan / dia_chi của các chuyến đó luôn.
- `pos_sync_logs.details`: dòng `xoa_khach` (registrations.js:41–42, 226–228) có tên / địa chỉ / ngày sinh; dòng `don_thu_chup` CẮT thành nhiều ô
  (`donThu.js:311–319`) nên SĐT có thể bị cắt ngang → thay theo đối tượng: dòng `xoa_khach` của khách này xoá trắng trường cá nhân trong JSON;
  ảnh chụp `don_thu_chup` ghép lại → thay → cắt lại (nếu quá phức tạp: ghi CHƯA KIỂM + Phát hiện, không giả "đã sạch").
- `pos_payos_su_kien.du_lieu` (thân báo của cổng, `thanh-toan.js:201, 293, 309, 335`): có thể có tên người chuyển / nội dung → thay SĐT trong các
  sự kiện của phiên thuộc P; tên người chuyển do NGÂN HÀNG gửi, không chắc là khách → **Q8**.
- Bảng nhật ký `pos_xoa_tai_khoan`: đưa vào `BACKUP_TABLES` **và** `BANG_KHONG_KHOI_PHUC` (backup.js:58, 175) — khôi phục file cũ không được xoá nhật ký
  (mất nhật ký = SĐT cũ quay lại vĩnh viễn).

**Điểm (sửa P4)** — nhóm `expires_at` NULL có thể ÂM (dòng `redeem` không hạn, `loyalty.js:104–105`). Giữ cách "mỗi nhóm một dòng −Σ nhóm" (mọi lúc tổng
= 0, kể cả nhóm âm → dòng `expire` dương), và `tongHop` (doiSoat.js:155–156) LOẠI `expire` khỏi cộng / trừ điểm, báo riêng `xoa_tk.diem_bo`. Viết bằng MỘT câu
`INSERT … SELECT … GROUP BY expires_at` (khuôn `orders.js:1858–1862`), không vòng lặp. Thẻ: cũng MỘT `INSERT … SELECT`.

**Tiền vẫn chảy vào ví K SAU khi xoá** (huỷ đơn cũ hoàn ví `wallets.js:115`, duyệt yêu cầu hoàn `pending` `refunds.js:174`, đền bù `damages.js:223`, tiền QR về
muộn cho phiên đã huỷ / hết hạn `thanh-toan.js:212, 230`; huỷ đơn cũ còn trả voucher đã dùng về `available` `tienDaTra.js:76`) → **Q7**. Trong Phạm vi
máy làm được: B1 chặn thêm "còn yêu cầu hoàn `pending`" (CON_DON_DANG_LAM); `POST /wallets/topup` từ chối SĐT `XOA-…` (wallets.js:159).

**Quầy vẫn sửa được dòng K** (`customers.js:384–421, 519–541` ngoài Phạm vi; `customers-v2.js:73, 132` trong Phạm vi) → v2 từ chối `XOA-…` (400
`KHACH_DA_XOA`); customers.js → Phát hiện.

**Khôi phục:** `chayLaiAnDanh` tăng lại `phien_so` của dòng khôi phục; chọn phương án B (cùng giao dịch) để token cũ không sống lại dù vài trăm ms.

**Ca thử thêm vào mục 5:** X25 `GET /v2/customers/da-xoa` chủ quán 200 / quản lý, nhân viên 403 / không SĐT, tên (B5a) · X14b Đối soát tab THÁNG + `so_goi`,
`gia_tri_goi` · X18b `/voucher` rỗng cho khách mới · X24b báo cáo + Excel cũ mở được với tên ẩn danh · X3b trần lượt sai theo IP (nhiều SĐT một IP → 429) ·
X4b mã hết hạn → MA_HET_HAN · X16b khôi phục xong token cũ vẫn 401 · X7b (nếu Q4 duyệt) quản lý PUT `/api/pos/settings` khoá công tắc → 403 · X26 nạp tay
vào `XOA-…` → 400 · X27 còn yêu cầu hoàn pending → 409 · X28 điểm nhóm NULL âm → sau xoá và sau lùi giờ qua mọi hạn: tổng = 0, Đối soát "điểm cộng" không đổi.
D4 (không phải ca bài thử — làm ở bước 6–11): `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay`, thử tay nạp 10.000.

**Rút ngắn:** nếu Q4 duyệt → bỏ cửa riêng ở quay.js (~25 dòng), Settings.jsx ghi qua `PUT /api/pos/settings` có sẵn.
**Chép logic thay vì gọi hàm chung** (phiếu "một quy tắc một hàm"): vị từ "gói còn dùng" chỉ có trong route `packages.js:262–263`, `ghiDong` tự mở giao
dịch (`membership.js:73–80`) → **Q9**.

### Câu hỏi thêm
- **Q7 (tiền, nghiệp vụ):** sau khi khách đã xoá, nếu quầy huỷ một đơn CŨ của họ / duyệt hoàn / đền bù / tiền QR về muộn → tiền đó đi đâu? Hiện code sẽ
  cộng vào ví ẩn danh (không ai dùng được, Đối soát "giữ hộ" tăng). **Đề xuất:** (a) chặn xoá khi còn yêu cầu hoàn đang chờ; (b) mọi khoản sau đó vào ví
  ẩn danh vẫn ghi sổ như thường (sổ khớp), và Đối soát dòng "Số dư khách bỏ" chỉ tính dòng `xoa_tai_khoan` — tiền vào sau xoá hiện ở "giữ hộ", quán tự
  xử lý tay (hoàn tiền mặt nếu khách liên hệ). Muốn chặn hẳn các đường đó thì cần thêm orders.js (Cấm) / refunds.js / damages.js / thanh-toan.js — việc riêng.
- **Q8:** sự kiện cổng thanh toán (`pos_payos_su_kien.du_lieu`) có tên người chuyển do ngân hàng gửi — có xoá theo khách không? **Đề xuất:** thay SĐT
  trong các sự kiện thuộc phiên của khách, giữ nguyên phần còn lại (là chứng từ ngân hàng để đối soát).
- **Q9:** cho phép chép hai câu (vị từ gói còn dùng, câu INSERT thu hồi thẻ) vào `xoaTaiKhoan.js`, hay thêm `packages.js` / `membership.js` vào Phạm vi để
  tách hàm chung? **Đề xuất:** thêm vào Phạm vi để tách (mỗi file ~5 dòng), đúng "một quy tắc một hàm".
