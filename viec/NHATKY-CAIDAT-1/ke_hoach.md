# NHATKY-CAIDAT-1 — Kế hoạch (CHỜ DUYỆT)

**Nói gọn cho chủ quán:** mình thêm MỘT sổ ghi "ai đổi Cài đặt gì, lúc nào, cũ → mới" cho mọi nút Lưu ở Quản lý / Kho › Thiết lập /
Việc › Cài đặt. Màn mới "Nhật ký Cài đặt" (trong Quản lý) để xem và lọc. Với 8 chỗ đụng tiền (giá món, Giờ vàng, hạng, gói nạp, mệnh giá
gift card, mẫu voucher, quyền…) có nút "Khôi phục giá trị cũ" — chủ quán gõ PIN, máy đi lại đúng nút Lưu cũ (cùng kiểm tra, cùng ghi sổ).
**Bạn cần làm:** đọc mục 6 (4 câu hỏi, mỗi câu mình đã đề xuất sẵn), trả lời "duyệt" hoặc sửa câu nào muốn khác.

Nguồn: phiếu `viec/NHATKY-CAIDAT-1/phieu.md`. Mọi file:dòng bên dưới đọc trong phiên này (mình đọc + hai agent phụ chỉ đọc; số dòng tại
commit `ccccf53`). Lúc làm sẽ grep lại (số dòng hay trôi — CLAUDE.md §8).

---

## 1. Ký hiệu cột "Làm"

- **K** = ghi nhật ký + có **Khôi phục** (chủ quán + PIN).
- **G** = ghi nhật ký, không khôi phục.
- **S** = ghi nhật ký kiểu **bí mật**: chỉ dòng "Mục: đã đổi", KHÔNG giá trị (mật khẩu, PIN, khoá).
- **A** = ghi nhật ký kiểu **ảnh / tệp**: "đã đổi ảnh" / "đã xoá ảnh", không ghi byte.
- **L** = loại trừ, kèm lý do (thao tác ca làm / dữ liệu khách / đã có sổ riêng / ngoài Phạm vi).
- **$** = đụng tiền. **tx** = hôm nay đã ghi trong giao dịch chưa (`có` / `KHÔNG` = phải bọc giao dịch mới để nhật ký cùng giao dịch — N1).

## 2. BẢNG KÊ MỌI CỬA GHI CÀI ĐẶT

### 2a. `server/routes/settings.js` — PUT /api/pos/settings dùng chung cho ~20 màn
| Cửa | file:dòng | Màn (suy từ khoá) | $ | tx | Làm |
|---|---|---|---|---|---|
| PUT /api/pos/settings | settings.js:144 (vòng ghi :278–294) | theo tiền tố khoá — bảng `MAN_THEO_KHOA` (dưới) | có (flash_*, nhandiem_*, uudai_chung_hang_*, qua_chao_mung_*, gioi_thieu_*, voucher_toi_da, signup_mau_voucher_id, kho_han_muc_*) | KHÔNG (run trần trong vòng lặp) | **G**; khoá `flash_*` (Giờ vàng) **K** |
| POST /api/pos/settings/logo | settings.js:311 | In bill & tem | – | KHÔNG | **A** |
| DELETE /api/pos/settings/logo | settings.js:365 | In bill & tem | – | KHÔNG | **A** |
| POST /settings/invoice/log · DELETE /invoice/logs[/:id] | settings.js:401 / 495 / 522 | – | – | – | **L** — sổ in hoá đơn (thao tác ca làm, đã có sổ `pos_invoice_logs` giữ `deleted_by`) |

`MAN_THEO_KHOA` (một chỗ, `server/utils/nhatKyCaiDat.js`): `flash_` Giờ vàng · `gio_hd_` Giờ mở cửa · `man_khach_` Màn khách · `giao_` Giao hàng ·
`invoice_`/`store_` In bill & tem / Thông tin quán · `danh_gia_` Đánh giá Google · `qua_chao_mung_` Quà chào mừng · `gioi_thieu_` Giới thiệu bạn bè ·
`nhandiem_`/`signup_`/`uudai_` Điểm & quà · `voucher_` Mẫu voucher · `tb_` Thông báo khách · `kho_`/`in_phieu_` Kho › Thiết lập · khoá âm thanh
(`khoaAmThanhSai`) Âm thanh · `the_vi_bat`/`hoa_don_hien`/`so_ngay_mon_moi`/`kh_cho_xoa_tai_khoan` App khách hàng · còn lại "Cài đặt chung".
Bài thử khoá: mọi khoá đang có trong hạt giống + mọi tên khoá có trong `client/src` gửi qua PUT /settings → không rơi vào "Cài đặt chung" (trừ danh sách cho phép ghi rõ).

### 2b. Khách & thẻ · Khuyến mãi (Quản lý)
| Cửa | file:dòng | Màn | $ | tx | Làm |
|---|---|---|---|---|---|
| PUT /api/pos/tiers | tiers.js:97 (giao dịch :117) | Hạng thành viên | có | có | **K** |
| DELETE /api/pos/tiers/:id | tiers.js:148 | Hạng thành viên | có | KHÔNG | **G** |
| PUT/DELETE /tiers/:ma/anh | utils/anhThe.js:48/:61 (gắn ở tiers.js:165) | Hạng thành viên | – | KHÔNG | **A** |
| POST /api/pos/goi-nap | goi-nap.js:59 | Gói nạp tiền | có | KHÔNG | **G** |
| PUT /api/pos/goi-nap/:id | goi-nap.js:75 | Gói nạp tiền | có | KHÔNG | **K** |
| PUT/DELETE /goi-nap/:ma/anh | anhThe.js:48/:61 (goi-nap.js:93) | Gói nạp tiền | – | KHÔNG | **A** |
| POST /api/pos/gift-card/menh-gia | gift-card.js:65 → utils/giftCard.js:71 `luuMenhGia` | Gói nạp › Gift card | có | KHÔNG | **G** |
| PUT /api/pos/gift-card/menh-gia/:id | gift-card.js:66 → giftCard.js:74 | Gói nạp › Gift card | có | KHÔNG | **K** |
| PUT /api/pos/gift-card/cai-dat | gift-card.js:72 → giftCard.js:83 `luuCaiDat` | Gói nạp › Gift card | có | KHÔNG | **G** |
| PUT/DELETE /gift-card/menh-gia/:ma/anh | anhThe.js (gift-card.js:154) | Gói nạp › Gift card | – | KHÔNG | **A** |
| POST /gift-card/nhap · /in · /:id/huy | gift-card.js:86 / 117 / 141 | – | – | – | **L** — thao tác trên từng thẻ của khách (nạp ví, in, huỷ), có sổ riêng trên thẻ |
| PUT /api/pos/loyalty/tich-diem | loyalty.js:140 | Điểm & quà | có | KHÔNG | **G** (câu hỏi Q3: K?) |
| POST /loyalty/redeem · /doi-qua · /qua-da-doi/:id/giao | loyalty.js:72 / 98 / 110 | – | – | – | **L** — đổi quà của khách (sổ điểm) |
| POST /api/pos/rewards/mau | rewards.js:39 | Mẫu voucher | có | KHÔNG | **G** |
| PUT /api/pos/rewards/mau/:id | rewards.js:52 | Mẫu voucher | có | KHÔNG | **K** |
| POST / PUT / DELETE /api/pos/rewards[/:id] | rewards.js:86 / 116 / 150 | Kho quà | có | KHÔNG / KHÔNG / có | **G** |
| PUT/DELETE /rewards/:ma/anh | anhThe.js (rewards.js:164) | Kho quà | – | KHÔNG | **A** |
| PUT /api/pos/chuong-trinh/khoang-tuoi | chuong-trinh.js:193 | Chương trình | – | có | **G** |
| POST / PUT / DELETE /api/pos/chuong-trinh[/:id] | chuong-trinh.js:209 / 219 / 230 | Chương trình | có | KHÔNG | **G** (Q3) |
| POST / PUT / DELETE /api/pos/discount-codes[/:id] | discount-codes.js:175 / 241 / 323 | Mã giảm giá | có | KHÔNG | **G** (Q3) |
| POST /discount-codes/validate · /:id/increment-usage | discount-codes.js:64 / 354 | – | – | – | **L** — không ghi / bộ đếm lượt dùng (thao tác bán) |
| PUT /api/pos/product-groups/:code/members | product-groups.js:44 | Giá bán › Voucher KH mới | có | có | **G** |
| POST /signup-codes/nhan-diem · /claim · /:id/reset | signup-codes.js:173 / 323 / 462 | – | – | – | **L** — mã bill của khách |
| POST /membership/cap · /thu-hoi | membership.js:103 / 123 | – | – | – | **L** — cấp hạng cho từng khách, đã có sổ chỉ-thêm `pos_membership_purchases` |
| POST /api/pos/membership/pin-chu-quan | membership.js:60 → utils/pinChuQuan.js:39 `datPinChuQuan` | PIN chủ quán | – | KHÔNG | **S** |
| PUT /api/pos/quang-cao | quang-cao.js:135 (giao dịch :155) | Quảng cáo trên App | – | có | **G** |

### 2c. Nhân viên (quyền)
| Cửa | file:dòng | Màn | $ | tx | Làm |
|---|---|---|---|---|---|
| POST /api/pos/users | users.js:72 | Tài khoản nhân viên | quyền | KHÔNG | **G** + mật khẩu **S** |
| PUT /api/pos/users/:id | users.js:113 | Tài khoản nhân viên | quyền (vai trò) | KHÔNG | **G** |
| PUT /api/pos/users/:id/password | users.js:168 | Tài khoản nhân viên | – | KHÔNG | **S** |
| DELETE /api/pos/users/:id | users.js:280 | Tài khoản nhân viên | quyền | KHÔNG | **G** |
| PUT /api/pos/users/permissions/:role | users.js:235 (vòng ghi :250–267) | Ai được làm gì | quyền | KHÔNG | **K** |

(users router còn gắn ở `/api/pos/permissions` — index.js:107: cùng hàm, nhật ký đi theo hàm nên không sót.)

### 2d. Cài đặt quán (Quản lý)
| Cửa | file:dòng | Màn | $ | tx | Làm |
|---|---|---|---|---|---|
| POST /api/pos/am-thanh | am-thanh.js:70 | Âm thanh | – | KHÔNG | **A** |
| DELETE /api/pos/am-thanh/:id | am-thanh.js:90 (giao dịch :94) | Âm thanh | – | có | **A** + khoá chuông về 'ding' **G** |
| PUT /api/pos/in/tram | in.js:120 → utils/hangDoiIn.js:353 `luuCauHinh` | In bill & tem › Trạm in | – | KHÔNG | **G** |
| POST /in/tram/khoa · /tram/khoa/thu-hoi | in.js:133 / 137 → utils/khoaTramIn.js:38 / 48 | Trạm in | – | KHÔNG | **S** |
| POST /in/may/* · /in/lenh · /thu · /in-lai · /in-tay · /tam-dung-app | in.js:60–109 | – | – | – | **L** — lệnh in / trạm báo việc / nút tạm dừng trong ca |
| POST /api/pos/giao-hang/diem-lay | giao-hang.js:32 → utils/giaoHang.js:297 `datDiemLay` | Giao hàng | – | KHÔNG | **G** |
| POST /giao-hang/ma-aha/dan · /nhieu-luot | giao-hang.js:37 / 38 → giaoHang.js:150 / 177 | Giao hàng › Mã Ahamove | có | có / KHÔNG | **G** (mã che như màn đang che — giaoHang.js:121; ghi "thêm N mã") |
| POST /giao-hang/bao-phi · /:id/* | giao-hang.js:33, 43–49 | – | – | – | **L** — từng đơn giao |
| POST /api/pos/man-khach/may/:id/thu-hoi | man-khach.js:49 → utils/manKhach.js:110 | Màn khách | – | KHÔNG | **G** |
| POST /man-khach/quay/* · /ghep · /voucher | man-khach.js:38–55 | – | – | – | **L** — ghép / phiên màn khách trong ca |
| POST /api/pos/backup/khoa-tu-dong · /thu-hoi | backup.js:399 / 403 → utils/khoaSaoLuuPos.js:44 / 53 | Sao lưu | – | KHÔNG | **S** |
| POST /api/pos/backup/restore | backup.js:481 → utils/khoiPhuc.js:61 (giao dịch :63) | Sao lưu | có (cả kho) | có | **G** một dòng "Khôi phục sao lưu từ tệp …: đã thay toàn bộ" (không kê từng khoá) |
| PUT /customers/:id/discount · PUT /v2/customers/:phone/discount | customers.js:445 · customers-v2.js:112 | – | – | – | **L** — dữ liệu khách |

### 2e. Món & giá · Kho › Thiết lập (`server/routes/products.js`, `server/kho/**`)
| Cửa | file:dòng | Màn | $ | tx | Làm |
|---|---|---|---|---|---|
| PUT /api/pos/products/batch/prices | products.js:192 (màn dùng: CaiDat/NhomGiaBan.jsx:57) | Kho › Giá bán | **giá** | KHÔNG | **K** |
| PUT /api/pos/products/price | products.js:148 → kho/mon.js:165 `ghiGia` (màn không gọi) | Kho › Giá bán | **giá** | KHÔNG | **G** (vẫn là cửa sống) |
| POST /api/pos/kho/mon | kho/duong.js:192 → kho/mon.js:293 `ghiLuuMon` (màn: Kho/chung.js:82) | Kho › Món & công thức | giá | có | **G** |
| PUT /api/pos/kho/mon/:id | kho/duong.js:193 → mon.js:293 (giá: mon.js:308) (màn: Kho/SanPham.jsx:225) | Kho › Món & công thức | **giá** | có | **K** (giá, giá topping) |
| POST /api/pos/products | products.js:91 → mon.js:147 `taoMon` (màn không gọi) | Kho › Món | giá | có | **G** |
| PUT /api/pos/products/:id | products.js:101 → mon.js:107 `ghiMon` (màn không gọi) | Kho › Món | giá topping | có | **G** |
| POST /products/:id/chep-nhom | products.js:118 | Kho › Món | – | có | **G** |
| POST /products/:id/xoa · /khoi-phuc | products.js:141/142 → mon.js:360/371 | Kho › Món | – | có | **L** — đã ghi `kho_nhat_ky_sua` (mon.js:354); màn mới ĐỌC ghép sổ này (Q2) |
| PUT /api/pos/products/thong-tin | products.js:255 | Kho › Thông tin món (App) | – | KHÔNG | **G** |
| POST /products/nhom · PUT /nhom-thu-tu · /nhom/:ma/thu-tu-mon · /nhom/:ma · DELETE /nhom/:ma | products.js:331 / 348 / 365 / 382 / 410 | Kho › Nhóm món | – | có | **G** |
| PUT/DELETE /products/:id/anh | products.js:469 / 484 | Kho › Món | – | KHÔNG | **A** |
| PUT/DELETE /products/o/:ma/anh · /nhom/:ma/anh | anhThe.js (products.js:524 / 525) | Kho › Ảnh thẻ | – | KHÔNG | **A** |
| PUT/DELETE /products/nhu-cau[...] (5 cửa) | products.js:513–517 → utils/nhuCau.js:59/112/93/136/150 | Kho › Nhu cầu | – | có | **L** — đã ghi `kho_nhat_ky_sua` (nhuCau.js:31); màn mới đọc ghép (Q2) |
| PUT /api/pos/kho/san-pham/:id | kho/duong.js:168 → mon.js:199 `ghiCongThuc` | Kho › Công thức | giá vốn gián tiếp | có | **G** |
| PUT /api/pos/kho/dinh-muc | kho/duong.js:246 → kho/duLieu.js:143 | Kho › Định mức | – | có | **G** |
| PUT /api/pos/kho/cai-dat-viec | kho/duong.js:463 → kho/viec.js:22 | Kho › Thiết lập (số ca) | – | có | **G** |
| PUT /api/pos/kho/nguong | kho/duong.js:473 | Kho › Thiết lập (kiểm hằng ngày) | – | có | **G** |
| POST / PUT /viec-mau · /len · /xuong · DELETE | kho/duong.js:455–459 → kho/viec.js:162/170/178/189 | Việc › Việc mẫu | – | có | **G** |
| PUT /api/pos/kho/hao-hut | kho/duongHaoHut.js:29 → kho/haoHut.js:104 | Kho › % hao hụt | – | có | **G** |
| POST /quy-cach · PUT /quy-cach/:id | kho/duongQuyCach.js:24 / 25 → kho/quyCach.js:117/133 | Kho › Quy cách | – | KHÔNG | **G** |
| POST /kho/nhom · PUT /kho/nhom/:id · POST /kho/nha-cung-cap | kho/duong.js:117 (vòng :114) / 124 | Kho › Nhóm NL / NCC | – | có / KHÔNG / có | **G** |
| POST/PUT/DELETE /kho/nguyen-lieu[...] · PUT/DELETE /nha-cung-cap/:id | kho/duong.js:78–106 → kho/ghiNguyenLieu.js | Kho › Nguyên liệu | giá nhập | có | **L** — dữ liệu kho, đã ghi `kho_nhat_ky_sua` có lý do (ghiNguyenLieu.js:138); màn mới đọc ghép (Q2) |
| PUT/DELETE /kho/nguyen-lieu/:id/anh | kho/duongThe.js:31 / 41 | Kho › Nguyên liệu | – | có | **L** — ảnh dữ liệu kho |
| Phiếu, kiểm kê, chỉnh tay, việc hôm nay, đã xem | kho/duong.js:269–505 | – | – | – | **L** — thao tác kho có sổ `kho_dien_bien` |
| PUT /api/pos/viec/cai-dat | viec/duong.js:84 → viec/duLieu.js:24 | Việc › Cài đặt việc | – | có | **G** |
| POST /viec/yeu-cau[...] | viec/duong.js:52–70 | – | – | – | **L** — yêu cầu duyệt trong ca |

### 2f. Ngoài Phạm vi / không có cửa
- `server/nd/**` (nội dung App, khoá sao lưu nội dung): **L** — ngoài Phạm vi phiếu; nội dung App đã có phiên bản + `nd_nhat_ky` + quay lại. Khoá sao lưu
  nội dung (`nd/khoaSaoLuu.js:34/41`) chưa có nhật ký Cài đặt → **Phát hiện** (không sửa).
- `server/routes/kh/**`: agent B grep — không cửa nào ghi cài đặt chung (chỉ dữ liệu của chính khách) → không đụng (đúng mục Cấm).
- `server/routes/hoaDon.js`: chỉ `GET /:id` (hoaDon.js:155). `server/routes/flash.js`: chỉ GET — Giờ vàng ghi qua PUT /settings (khoá `flash_*`).

**Đếm:** ~66 cửa G/K/S/A (trong đó **8 cửa K**), ~45 cửa L. Bài thử T1 khoá cả hai danh sách: cửa ghi mới xuất hiện trong các file trên mà
không nằm ở danh sách nào → ĐỎ (bịt bằng khoá, không bằng lời dặn).

## 3. Thiết kế

### 3.1 Bảng — bước `server/nang_cap/076_nhat_ky_cai_dat.js` (chỉ THÊM; số chốt lại lúc gộp)
`pos_nhat_ky_cai_dat(id, luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu, khoi_phuc_tu)` + chỉ mục `(luc)`, `(man, luc)`.
- `ai` = tên đăng nhập, `vai_tro`, `luc` = getNow (N1). `cua` = mã cửa (vd `tiers`, `gia_loat`, `cai_dat`) — để khôi phục đi đúng cửa.
- `doi_tuong` = id dòng / tên khoá; `khoa` = cột máy; `ten_muc` = chữ hiển thị ("Trà sen · giá"). `kieu` = `tien` | `bi_mat` | `anh` | null (màn định dạng 25.000).
- `cu` / `moi` = chữ gọn (JSON gọn cho mảng / đối tượng). `bi_mat` / `anh` → `cu` NULL, `moi` = "đã đổi" / "đã xoá" — không bao giờ giá trị.
- Giữ 12 tháng: mỗi lần ghi nhật ký XOÁ dòng `luc < getNow − 12 tháng` trong CÙNG giao dịch (khuôn `chongTrung.donMaCu`, Render ngủ nên không hẹn giờ).
- Bảng KHÔNG vào sao lưu Excel / dọn dữ liệu thử (chỉ-thêm như `pos_ngay_sinh_sua`) — sẽ ghi vào danh sách `donThu.js` "không bao giờ dọn" nếu bài thử DONDEP đòi.

### 3.2 MỘT hàm — `server/utils/nhatKyCaiDat.js`
```
boc(tx, req, { cua, man, chup }, lam)
  truoc = await chup(tx)          // ảnh chụp phẳng { khoa: { ten, gia_tri, kieu } }
  kq = await lam(tx)              // ghi thật; kq.huy / kq.loi → không ghi nhật ký
  sau = await chup(tx)
  dong = khác(truoc, sau)         // CHỈ khoá có giá trị THẬT đổi (so chuỗi đã chuẩn hoá)
  req.khoiPhuc ? kiemKhoiPhuc(...)  // xem 3.3 — ném → rollback cả lượt
  INSERT từng dòng + dọn 12 tháng (cùng tx)
```
- `chup` dựng bằng 3 hàm nhỏ dùng lại: `theoKhoa(keys)` (pos_settings), `theoBang(bang, { cot, ten, dieuKien })` (dòng cấu hình), `theoTep(...)` (ảnh: chỉ
  `phien_ban`, kieu `anh`). Cột `updated_at / sua_luc / sua_boi / updated_by` không bao giờ vào ảnh chụp.
- Bí mật: MỘT tập tên cột / khoá `BI_MAT` (`password`, `pin_bam`, `ma_bam`, `khoa_bam`, `khoa_sao_luu_pos` — so ĐÚNG tên, không dò chuỗi con: `tai_khoan`
  chứa "khoa"). Bài thử: sau mọi ca bí mật, không ô nào của bảng chứa `$2` / mã băm / mật khẩu thử.
- Cửa đang ghi KHÔNG giao dịch (cột tx = KHÔNG) → bọc `trongGiaoDich` (wallets.js:184), đổi `run` → `tx.run`. Hành vi ngoài không đổi, chỉ thêm "tất cả
  hoặc không" (PUT /settings, /batch/prices, quyền hôm nay có thể ghi dở nửa chừng). Kiểm PIN (`kiemPinChuQuan` ghi bộ đếm riêng) giữ NGOÀI giao dịch như cũ.
- Hàm phụ trong `server/utils` mà cửa giao việc ghi (`giftCard.luuMenhGia/luuCaiDat`, `hangDoiIn.luuCauHinh`, `khoaTramIn.taoKhoa/thuHoiKhoa`,
  `khoaSaoLuuPos.taoKhoa/thuHoiKhoa`, `giaoHang.datDiemLay/danMa/nhieuLuotMa`, `manKhach.thuHoiMay`, `pinChuQuan.datPinChuQuan`, `anhThe.gan`): nhận thêm
  `tx` (tham số cuối, mặc định = csdl cũ — KHUON_LOI bổ sung 11.11) để ghi trong giao dịch của cửa.

### 3.3 Khôi phục (N3) — đi CHÍNH cửa ghi cũ
- Màn Nhật ký dựng yêu cầu của **đúng cửa đã ghi dòng đó** (`cua`), giá trị = `cu`, kèm `khoi_phuc_tu: <id dòng>` + `pin`. Ví dụ giá Trà sen ghi từ Giá bán
  → gửi lại PUT /products/batch/prices một món; ghi từ Kho › Món → PUT /kho/mon/:id `{ gia }`. Cửa chạy đủ kiểm của nó, ghi nhật ký như thường.
- Khoá ở máy chủ (không ở màn):
  1. middleware `choKhoiPhuc(cua)` đứng trong chuỗi của 8 cửa K: có `khoi_phuc_tu` → chỉ **owner** (403 `CHI_CHU_QUAN`), PIN đúng (`kiemPinChuQuan`,
     trước giao dịch), dòng tồn tại, `dong.cua === cua`, dòng khôi phục được (không bí mật / ảnh, `cu` khác NULL, khoá thuộc `KHOI_PHUC_DUOC[cua]`) → `req.khoiPhuc`.
  2. trong `boc` (cùng giao dịch): giá trị TRƯỚC của khoá đó phải bằng `dong.moi` (ai đó đã đổi tiếp / người kia vừa khôi phục → 409 `DA_DOI_SAU`); SAU khi
     ghi chỉ ĐÚNG khoá đó đổi và bằng `dong.cu` (cửa nhận thân sai → 400 `KHOI_PHUC_SAI`) — ném → rollback, không ghi gì.
  3. dòng mới ghi `khoi_phuc_tu = id` → N5 "thêm một dòng".
- Hai người cùng bấm Khôi phục một dòng: giao dịch ghi khoá độc quyền → người sau thấy giá trị trước = `cu` ≠ `moi` → 409, không ghi đôi.
- 8 cửa K: `cai_dat` (chỉ khoá `flash_*`), `tiers` (PUT /), `goi_nap` (PUT /:id), `menh_gia` (PUT /menh-gia/:id), `mau_voucher` (PUT /mau/:id),
  `quyen` (PUT /permissions/:role), `gia_loat` (PUT /batch/prices: price), `mon` (PUT /kho/mon/:id: `gia`, `gia_ban_rieng`).

### 3.4 Xem (N2)
- `server/routes/nhat-ky-cai-dat.js` GET `/api/pos/nhat-ky-cai-dat?man=&ai=&tu=&den=&truoc_id=` (trang 100 dòng): owner; manager khi có quyền mới
  `xem_nhat_ky_cai_dat`; staff LUÔN 403 (thêm vào `quyenKho.KHONG_BAO_GIO`-kiểu trong route, màn quyền hiện "—"). Trả kèm danh sách màn / người để lọc và
  cờ `khoi_phuc_duoc` (chỉ khi người xem là owner).
- Quyền mới: một dòng ở `server/utils/danhSachQuyen.js` (nhóm "Nhân viên & cài đặt", mặc định 0/0 — không cần dòng CSDL).
- Màn `client/src/pages/NhatKyCaiDat/` (một màn + một file thuần `khoiPhuc.js` dựng yêu cầu theo `cua`), lối vào: nút "Nhật ký Cài đặt" nhóm "Nhân viên"
  trong `QuanLy/menu.js`, đường `/nhat-ky-cai-dat` ở `App.jsx`, gọi máy chủ qua `utils/api.js`. Dòng: "Ai · lúc · Màn › Mục: cũ → mới"; `kieu=tien` → 25.000.

## 4. Phương án và số dòng

| Phần | A (chọn) | B | Ghi chú |
|---|---|---|---|
| Phủ cửa | Mọi cửa G/K/S/A ở mục 2 (~66 cửa) | Chỉ cửa $ + quyền + PUT /settings (~30 cửa) | B ít hơn ~90 dòng nhưng KHÔNG đạt phiếu ("mọi màn Cài đặt", N4 "mỗi cửa trong bảng kê") |
| Chụp trước / sau | `boc` + ảnh chụp từ CSDL (một hàm cho mọi cửa) | mỗi cửa tự so thân gửi với dòng cũ | B dài hơn và sai với cửa tự chuẩn hoá giá trị (COALESCE, mặc định '500') |
| Khôi phục | màn dựng yêu cầu cửa cũ + khoá máy chủ ở `choKhoiPhuc` / `boc` | điểm cuối riêng gọi lại hàm lõi của từng cửa | B phải tách lõi 8 cửa (~+80 dòng) và không còn là "chính cửa" theo nghĩa đường HTTP |
| Kho đã có sổ | màn mới đọc ghép `kho_nhat_ky_sua` (chỉ đọc) | ghi đôi vào bảng mới | B là hai nguồn cho một sự thật |

**Ước lượng A:** code ~470 dòng (util 120 · bước 25 · route xem 45 · ~66 chỗ gọi ~150 · bọc giao dịch / tham số tx cho hàm phụ ~40 · màn + khoiPhuc.js + api
~150 · App/menu/quyền/index 5) + thử ~480 dòng. **Vượt ngân sách code ~120 dòng** — lý do: bảng kê thật có ~66 cửa (phiếu ước theo ~10 nhóm) và ~20 cửa
hôm nay ghi không giao dịch phải bọc lại để N1 "cùng giao dịch" đúng. Nếu chủ quán muốn giữ 350: chọn Q1-b.

## 5. Ca thử (một bài `cong_cu/thu_NHATKYCAIDAT1.js` — máy chủ thật trên kho tạm, khuôn `thu_CHONGTRUNG1.js`; phần tĩnh không cần Chromium)

| Ca | Nghiệm thu | Nội dung | Đỏ trên gốc vì |
|---|---|---|---|
| T1 tĩnh | N4, N1 | Bảng cửa trong bài: mỗi cửa G/K/S/A → thân route (từ `router.<m>('<đường>'` tới `router.` kế; **không theo hàm phụ** — hàm phụ liệt kê ở 3.2 được kiểm riêng thân của nó) có `nhatKy.boc(`/mã cửa; mỗi cửa K có `choKhoiPhuc(`. Quét NGƯỢC: mọi `router.(put|post|patch|delete)` + `anhThe.gan` trong file ở mục 2 phải nằm trong danh sách ghi HOẶC danh sách L có lý do | chưa file nào gọi |
| T2 | N1 | Đổi giá Trà sen 25.000 → 27.000 qua batch/prices → đúng 1 dòng: ai, vai_tro, luc dạng getNow, man "Kho › Giá bán", cu '25000', moi '27000', kieu tien | chưa có bảng |
| T3 | N1 | Lưu lại y nguyên (màn gửi cả danh sách) → 0 dòng mới; PUT /settings 5 khoá, 1 khoá đổi → đúng 1 dòng | – |
| T4 | N1 | Đổi mật khẩu nhân viên, tạo khoá trạm in, đặt PIN chủ quán → dòng "đã đổi", cu NULL; quét CẢ bảng không có `$2`, mật khẩu thử, PIN thử, mã khoá | – |
| T5 | N1 | Ghi lỗi giữa chừng (đột biến ném sau `lam`) → không dòng nhật ký, không giá trị mới (cùng giao dịch); kiểm hỏng (400) → 0 dòng | – |
| T6 | N1 | Dọn 12 tháng: dòng `luc` = 12 tháng + 1 ngày trước bị xoá ở lần ghi sau; 12 tháng − 1 ngày còn | – |
| T7 | N1 | Mỗi màn ở `MAN_THEO_KHOA`: khoá mẫu → đúng tên màn; mọi tên khoá PUT /settings trong `client/src` không rơi "Cài đặt chung" | – |
| T8 | N2 | Xem: staff 403; manager không quyền 403; manager có `xem_nhat_ky_cai_dat` 200; owner 200; lọc man / ai / tu–den đúng (ca ngày ở MÉP từ / đến) | chưa có đường |
| T9 | N3, N5 | Khôi phục giá: không PIN 400/423 · PIN sai · manager 403 · owner + PIN → giá về 25.000, thêm 1 dòng `khoi_phuc_tu` | – |
| T10 | N3 | Hai người cùng bấm Khôi phục một dòng (2 yêu cầu song song) → đúng 1 × 200 + 1 × 409 `DA_DOI_SAU`, giá 25.000, 1 dòng mới | – |
| T11 | N3 | Khôi phục sai: dòng của cửa khác (`cua` lệch) 400; thân đổi thêm khoá khác 400 `KHOI_PHUC_SAI` + rollback; dòng bí mật / ảnh / cu NULL 400; khoá không trong `KHOI_PHUC_DUOC` (vd `gio_hd_mo`) 400 | – |
| T12 | N3 | Mỗi cửa K: khôi phục qua đúng cửa đó xanh (8 ca) — chạy đủ kiểm của cửa (vd hạng thiếu PIN cửa vẫn 400) | – |
| T13 | K5 | Luồng hợp lệ KHÔNG bị chặn: lưu bình thường (không `khoi_phuc_tu`) ở cả 8 cửa K bởi manager có quyền → 200 như cũ; PUT /settings của manager với khoá không-chủ-quán → 200; màn Giá bán lưu cả danh sách → 200 |  – |
| T14 | N2 | Màn (esbuild + hook tối giản, khuôn thu_HANCHO1): dòng "Ai · lúc · Màn › Mục: 25.000 → 27.000"; nút Khôi phục chỉ hiện cho owner + dòng `khoi_phuc_duoc`; `khoiPhuc.js` dựng đúng thân cho 8 cửa (phần thuần chạy không cần Chromium) | chưa có màn |

Đột biến `viec/NHATKY-CAIDAT-1/dot_bien.py` (mỗi cái một dòng, có đối chứng): `BV-boc-gia-loat` (gỡ nhật ký batch/prices) · `BV-boc-cai-dat` · `BV-choKhoiPhuc`
· `VS-ghi-khi-khong-doi` (bỏ lọc khác) · `VS-lo-bi-mat` (bỏ BI_MAT) · `VS-ngoai-giao-dich` (ghi bằng `run` thay `tx.run`) · `VS-bo-kiem-truoc` (bỏ so
`moi`) · `VS-bo-kiem-sau` (bỏ "chỉ đúng khoá đó") · `VS-khoi-phuc-khong-pin` · `VS-khoi-phuc-quan-ly` · `VS-don-12-ngay` (tháng → ngày) ·
`VS-xem-nhan-vien` (bỏ chặn staff) · `VS-man-chung` (MAN_THEO_KHOA rỗng).

Đường song song cần canh (K4): mọi chỗ ghi `pos_settings` ngoài PUT /settings — tiers.js:133-134, quang-cao.js:170, chuong-trinh.js:199, am-thanh.js:97,
giaoHang.js:301, khoaSaoLuuPos.js:47/53, kho/viec.js (kho_so_ca), kho/haoHut.js, kho/mon.js:54 (`kho_don_vi_ban`), khoiPhuc.js; mọi chỗ ghi giá: batch/prices,
ghiGia (/price + /kho/mon), taoMon, ghiMon (gia_ban_rieng); `anhThe.gan` gắn ở 6 router.

## 6. Câu hỏi cho chủ quán (đã có đề xuất — chỉ cần xác nhận)
- **Q1 Phạm vi / ngân sách:** (a) **đề xuất** ghi mọi cửa mục 2 (~470 dòng, vượt ~120); (b) chỉ cửa tiền + quyền + PUT /settings (~350, các màn Kho /
  Việc / Âm thanh / Trạm in… chưa có nhật ký).
- **Q2 Sổ kho đã có** (`kho_nhat_ky_sua`: sửa nguyên liệu / nhà cung cấp có lý do, xoá / khôi phục món, cách pha, nhu cầu): **đề xuất** màn Nhật ký Cài đặt
  đọc ghép sổ này (chỉ xem, màn "Kho"), không ghi đôi.
- **Q3 Cửa Khôi phục:** **đề xuất** đúng 8 cửa ở 3.3 (giá món ×2 đường, Giờ vàng, hạng, gói nạp, mệnh giá gift card, mẫu voucher, quyền). Thêm Tích điểm,
  Chương trình, Mã giảm giá thì mỗi cửa +~8 dòng.
- **Q4 Khôi phục khoá Giờ vàng** cần cả 5 khoá `flash_*` cùng lúc hay từng khoá: **đề xuất** từng khoá (một dòng nhật ký = một lần khôi phục; đơn giản,
  đúng luật "chỉ đúng khoá đó đổi").

## 7. Rủi ro
- Bọc giao dịch cho cửa cũ: cửa gọi hàm đọc ngoài (`queryOne` trần) GIỮA lúc giao dịch đang mở trên kho file → kho bận. Rà từng cửa: mọi đọc trong thân
  sau khi bọc đổi sang `tx.*` (K4) — T13 chạy thật từng cửa K trên kho file.
- `chup` cả bảng nhỏ (hạng, gói, mẫu voucher, quyền ~40 dòng) mỗi lần lưu — không đáng kể; batch/prices chụp đúng các món trong thân (~60 món).
- Turso: giao dịch thật mở ở câu đầu (database.js:1746) — không đổi gì.
- Đụng tiền: không đổi đường tạo đơn, không đổi giá trị nào; chỉ thêm ghi sổ và khoá khôi phục.

## 8. Rà soát kế hoạch (agent phụ chỉ đọc)
(điền sau khi agent trả)
