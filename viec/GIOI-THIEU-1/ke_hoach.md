# GIOI-THIEU-1 — kế hoạch (chờ duyệt)

Gốc: `530cc74` (main `eb5eab8`). Mọi khẳng định dưới kèm file:dòng đọc trong lượt này.

## 0. Hiện trạng đã đọc
- **Phát voucher từ mẫu:** `phatVoucher(tx, mau, sdt, nguon, them)` (`server/utils/voucherCode.js:65-83`) — sinh mã, ghi `pos_discount_codes` + `pos_voucher_grants`
  (`nguon`, `mau_id`, `nguon_id`). Nguồn `gioi_thieu` đã được dành sẵn (`voucherCode.js:63`, `nang_cap/026_voucher.js:4`). Mẫu ở bảng `pos_mau_voucher`; nơi dùng mẫu
  đọc `WHERE id = ? AND bat = 1` (`routes/signup-codes.js:386`). Cài đặt chọn mẫu theo khuôn `signup_mau_voucher_id` (`settings.js:209-212`, màn
  `client/src/pages/CaiDat/MauVoucher.jsx:66-72,92-98`).
- **Đăng ký App lần đầu:** `xacMinhMa` (`server/utils/maKhach.js:174-223`) — trong giao dịch: chiếm mã OTP (`:206-208`), `taoKhach` (`:210`), hồ sơ tạo MỚI
  (`!t.trung`) → `phatQua` (`:212`). "Khách mới thật" của VI-QUA-1 = hồ sơ tạo mới ở đây **+** `!coDonChuaHuy(sdt, null, tx)` (`utils/quaChaoMung.js:33-35`,
  `utils/khachMoi.js:39-42`). Route: `POST /dang-nhap/xac-minh` (`routes/kh/index.js:106-118`) — thân `sdt, ma, ten, xung_ho, dia_chi`.
- **Đơn hoàn tất:** MỌI lối tạo đơn đi qua `taoDon` → `taoDonGoc` (`routes/orders.js:198-217`; App + QR qua phiên: `utils/giuCho.js:172`). Đơn ghi MỘT câu
  INSERT với `status = 'completed'` + `payment_status = finalPaymentStatus` (`orders.js:1089-1113`); `finalPaymentStatus = 'paid'` khi không nợ (`orders.js:965-974`).
  Cửa chặn: quầy không ghi nợ (`orders.js:212-214`). Giao dịch đơn commit ở `orders.js:1305`; sau đó là phần "không quan trọng, lỗi không ảnh hưởng đơn"
  (`orders.js:1315-`). Thu nợ đơn cũ: `POST /:id/pay-debt` (`orders.js:1508`, câu ghi `:1589-1593`, commit `:1642`).
  Huỷ: `DELETE /:id` (`orders.js:1881`) + `PUT /:id/cancel` (`orders.js:1708`, cổng `status = 'completed'` `:1761`); hoàn: `refunds.js:166` → `'refunded'`; App huỷ:
  `POST /don/:ma/huy` → `donApp.huyDon` (`kh/index.js:392-398`). Phần quà trả đơn: `pos_orders.qua_amount` (dương — `orders.js:1065`, `quaDon -= r.qua`).
  Đơn nạp: `goiNap` (`orders.js:586-588`), vị từ SQL `sqlDonNap` (`utils/viKhach.js:60`, nạp ở `doiSoat.js:16`, dùng `:191,194`).
- **`/toi`:** `routes/kh/index.js:233-250`, danh sách trắng `hoSo` (`:46-47`).
- **Hồ sơ khách ở quầy:** `GET /v2/customers/:phone/ho-so` → `traHoSo` (`routes/customers-v2.js:164-175`); màn `client/src/components/HoSoKhach.jsx` (dùng ở
  `pages/Customers.jsx:18`). Màn khách hàng KHÔNG thuộc bản vẽ đã chốt (`grep -n "hồ sơ\|HoSoKhach" ban_mau_pos/DAC_TA.md` = 0 dòng).
- **Cài đặt:** `PUT /settings` (`settings.js:118`), khuôn "chỉ chủ quán + kiểm trạng thái SAU khi lưu" của quà chào mừng (`settings.js:150-160`).
- **Đối soát:** `tongHop` (`utils/doiSoat.js:150-176`) đã có khối `voucher { da_giam, giam_phi_giao }` (Q19); màn `client/src/components/DoiSoat.jsx:221-226`.
  Số giảm thật của từng voucher = `pos_voucher_grants.so_tien_giam` ghi lúc tiêu (`orders.js:1233-1234`); huỷ / hoàn trả voucher về (`utils/tienDaTra.js:76`).
- **Sao lưu:** `BACKUP_TABLES` (`routes/backup.js:67` khuôn `pos_qua_da_nhan`), `BANG_KHONG_KHOI_PHUC` (`backup.js:184-188`). Phép E8
  (`kiem_tra_truoc_khi_giao.js:388-397`) chỉ soi bảng tạo trong `database.js`, không soi `nang_cap/` (xem Phát hiện).
- **Bước nâng cấp:** khoá là SỐ bước (`nang_cap/chay.js:4-8`); thư mục có 049, 050, 059, 061–064 — số 055 trống, chạy được.
- Hợp đồng: `PHIEN_BAN: 32` (`HOP_DONG_API_KH.md:3`); phiếu hẹn **v34 tạm**.

## 1. Định nghĩa "đơn đầu hoàn tất" (mục "Dừng hỏi khi" — xác định ĐƯỢC bằng dữ liệu đang có)
Đơn `o` của người được mời tính là "đơn đầu hoàn tất" khi, ngay sau lúc đơn được ghi / thu đủ:
1. `o.customer_phone` = SĐT người được mời, `o.status = 'completed'` VÀ `o.payment_status = 'paid'`;
2. **tiền thật > 0**: `cash_amount + transfer_amount + balance_amount + parent_balance_amount − qua_amount > 0` (không tính phần quà chào mừng; đơn 0 đồng nhờ voucher
   / quà không tính) — đề xuất, xem Q1;
3. KHÔNG phải đơn nạp (`sqlDonNap`) — đề xuất, xem Q1;
4. quan hệ giới thiệu của SĐT đó CHƯA được chốt (cột `don_id IS NULL`) — đơn thoả 1–3 ĐẦU TIÊN chốt; đơn sau không chốt lại.
Huỷ / hoàn SAU khi đã chốt → KHÔNG thu hồi (B2). "Huỷ trước hoàn tất" = đơn App / phiên QR huỷ trước khi tiền về → không có dòng `pos_orders` → chưa chốt.

## 2. Dữ liệu — bước `server/nang_cap/055_gioi_thieu.js` (chỉ THÊM)
| Bảng mới | Cột | Nghĩa |
|---|---|---|
| `pos_customers` (cột mới, `themCot`) | `ma_gioi_thieu TEXT` + chỉ mục UNIQUE `WHERE ma_gioi_thieu IS NOT NULL` | mã riêng mỗi khách (A2), sinh khi cần. Bảng khách đã được sao lưu; App chỉ thấy qua danh sách trắng `/toi` |
| `pos_gioi_thieu` (bảng mới) | `id INTEGER PK, nguoi_moi TEXT NOT NULL, duoc_moi TEXT NOT NULL UNIQUE, tao_luc TEXT NOT NULL,` `don_id INTEGER, chot_luc TEXT, ket_qua TEXT` + chỉ mục `(nguoi_moi, ket_qua, chot_luc)` | MỘT dòng / người được mời (UNIQUE = một người chỉ được mời một lần). `ket_qua`: `da_phat` · `vuot_tran` · `tat`. Voucher đã phát tìm qua grant `nguon = 'gioi_thieu'` + `nguon_id` = id dòng này (không cột trùng) |
- Cài đặt (dữ liệu, KHÔNG gieo): `gioi_thieu_bat` ('1'/'0'), `gioi_thieu_mau_moi` (id mẫu cho người được mời), `gioi_thieu_mau_thuong` (id mẫu cho người giới thiệu),
  `gioi_thieu_tran_thang` (rỗng = mặc định **10**, hằng số có tên `TRAN_MAC_DINH` trong `gioiThieu.js`).
- `backup.js`: `pos_gioi_thieu` vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (file cũ xoá dấu "đã chốt" → thưởng lần hai).

## 3. Máy chủ — từng phần, phương án A / B
### 3a. `server/utils/gioiThieu.js` (MỚI, ~110 dòng) — MỘT chỗ cho mọi luật giới thiệu
- `docCaiDat(q)` → `{ bat, mauMoi, mauThuong, tran }`; bật mà thiếu mẫu → coi như tắt (khuôn `quaChaoMung.docCaiDat`).
- `layMa(phone)` — sinh khi cần: `UPDATE pos_customers SET ma_gioi_thieu = ? WHERE phone = ? AND ma_gioi_thieu IS NULL` rồi đọc (hai lần đọc chồng nhau → một mã); mã 8 ký tự từ bảng chữ của `generateVoucherCode` (bỏ O/0/I/1/L) bằng
  `crypto.randomInt` (không đoán được; KHÔNG dựa SĐT); trùng mã (UNIQUE) → thử lại ≤ 5 lần.
- `ghiKhiDangKy(tx, sdt, maNhap, luc)` — gọi trong giao dịch đăng ký, NGAY sau `phatQua` (cùng nhánh `!t.trung`): chuẩn hoá (`typeof string`, trim, IN HOA,
  ≤ 16, không hợp lệ → bỏ qua) → cài đặt bật · `!coDonChuaHuy(sdt, null, tx)` (CÙNG hàm VI-QUA-1) · mã tồn tại · người mời ≠ sdt → `INSERT … ON CONFLICT(duoc_moi)
  DO NOTHING` + kiểm `changes` → `phatVoucher(tx, mauMoi, sdt, 'gioi_thieu', { nguon_id: id, nguoi: 'app_kh' })`. Mọi nhánh sai → return, không ném.
- `chotDonDau(orderId)` — gọi SAU commit đơn, giao dịch RIÊNG, bọc try/catch chỉ log (CLAUDE.md §5.2–3: lỗi thưởng không bao giờ huỷ đơn): một câu
  `UPDATE pos_gioi_thieu SET don_id = ?, chot_luc = ? WHERE duoc_moi = (SĐT đơn) AND don_id IS NULL AND EXISTS (đơn thoả mục 1)` + kiểm `changes` (hai đơn
  song song → một lần). Thắng → cài đặt tắt / mẫu tắt → `ket_qua = 'tat'`; đếm `da_phat` của người mời trong tháng (giờ VN, `getNow().slice(0,7)`) ≥ trần →
  `vuot_tran`; còn lại `phatVoucher(tx, mauThuong, nguoi_moi, 'gioi_thieu', { nguon_id })` → `da_phat`. Đếm + ghi trong CÙNG giao dịch.
- `soLieu(phone)` → `{ da_moi, da_thuong_thang, tran_thang }`; `nguoiMoiCua(phone)` → `{ sdt, ten } | null` (cho quầy).
- **A (chọn):** một file utils theo luật mục 3 (`LUAT_XAY_APP.md` §3: dùng ≥ 2 chỗ → utils). **B:** viết thẳng vào `maKhach.js` + `orders.js` + hai route → luật
  nằm 4 chỗ, trùng câu đọc cài đặt, ~+40 dòng. Loại B.

### 3b. Nối vào đường có sẵn (mỗi chỗ 1–3 dòng)
| File | Sửa |
|---|---|
| `utils/maKhach.js:174,212` | `xacMinhMa(sdt, ma, { …, maGioiThieu })`; trong nhánh `!t.trung`: `await ghiKhiDangKy(tx, sdt, maGioiThieu, now)` |
| `routes/kh/index.js:111` | truyền `maGioiThieu: b.ma_gioi_thieu` |
| `routes/kh/index.js:245` | `/toi` thêm `gioi_thieu: { ma, da_moi, da_thuong_thang, tran_thang, bat }` (`bat` false → `ma: null`, không sinh mã) |
| `routes/orders.js` SAU khối try/catch giao dịch (commit `:1305`, catch `:1308-1313`) — KHÔNG đặt trong try (soát kế hoạch: ném ở đó → rollback giao dịch đã commit, đơn báo hỏng) | `await gioiThieu.chotDonDau(orderId)` (hàm tự nuốt lỗi + log) |
| `routes/orders.js` sau `:1642` (pay-debt) | cùng dòng khi `newPaymentStatus === 'paid'` — đường song song K4 (đơn nợ cũ thu đủ) |
| `routes/settings.js` (khuôn `:150-160`) | khoá `gioi_thieu_*`: CHỈ chủ quán (Q3); bật → hai mẫu phải tồn tại + `bat = 1`; trần rỗng hoặc số nguyên 1–999 → sai 400 `CAI_DAT_KHONG_HOP_LE` |
| `routes/customers-v2.js:164` | `traHoSo` thêm `gioi_thieu: { ma, duoc_moi_boi, da_moi }` (chỉ xem; `ma` sinh khi bật) |
| `utils/doiSoat.js:150-176` | `tongHop` thêm `gioi_thieu: { da_phat, da_dung, tien_giam }` — grant `nguon = 'gioi_thieu'` phát trong kỳ; dùng trên đơn còn `completed` trong kỳ + Σ `so_tien_giam` |
| `routes/backup.js` | 1 bảng (mục 2) |

### 3c. Hai đường thưởng B2 — phương án A / B
- **A (chọn): chốt SAU commit đơn, giao dịch riêng.** Đơn không bao giờ hỏng vì thưởng (§5.2–3). Lỗi giữa chừng → giao dịch thưởng rollback, chưa chốt → đơn sau
  chốt (tự lành, không mất thưởng; "đơn đầu" khi đó là đơn hợp lệ kế tiếp — ghi CHƯA KIỂM nếu không dựng được lỗi tất định).
- **B: chốt TRONG giao dịch đơn.** Lỗi thưởng phải nuốt giữa giao dịch (như điểm) → có thể commit `don_id` mà chưa có voucher (mất thưởng, khó thấy). Loại B.
- B1 phát voucher người được mời TRONG giao dịch đăng ký (phiếu dặn "cùng giao dịch tạo hồ sơ") — như `phatQua`: lỗi CSDL thật → cả đăng ký rollback, khách
  bấm lại; mọi nhánh "không đủ điều kiện" chỉ return (không chặn đăng ký — K5).

## 4. Màn mới (đủ để chat dựng mẫu HTML)
### 4a. Cài đặt › Voucher › khối "Giới thiệu bạn bè" — `client/src/pages/CaiDat/GioiThieu.jsx` (MỚI, ~70 dòng), đặt NGAY DƯỚI `<MauVoucher />` (`Settings.jsx:1226`)
```
┌ 🤝 Giới thiệu bạn bè ─────────────────────────────────────────────┐
│ [ ] Bật giới thiệu bạn bè qua App            (mặc định TẮT)         │
│ Voucher cho NGƯỜI ĐƯỢC MỜI (nhận khi đăng ký App lần đầu):          │
│   [ — Chọn mẫu — ▼ ]   (danh sách mẫu đang bật, kèm câu khách thấy)  │
│ Voucher cho NGƯỜI GIỚI THIỆU (nhận khi đơn đầu của bạn hoàn tất):   │
│   [ — Chọn mẫu — ▼ ]                                                 │
│ Tối đa [ 10 ] lần thưởng / người giới thiệu / tháng                  │
│ Mức giảm, hạn dùng do mẫu quyết (sửa ở "Mẫu voucher" phía trên).    │
│                                                        [ Lưu ]       │
└──────────────────────────────────────────────────────────────────────┘
```
- Không phải chủ quán: chỉ xem (ô khoá) + dòng "Chỉ chủ quán đổi". Lưu: MỘT lệnh `PUT /settings` gồm 4 khoá; máy chủ từ chối → hiện nguyên lời máy chủ.
### 4b. Quầy — hồ sơ khách (`client/src/components/HoSoKhach.jsx`, khối đang có; thêm ~8 dòng, chỉ xem, không ô nhập)
```
🤝 Mã giới thiệu: K7QM2XPA · Được giới thiệu bởi: Chị Lan (0901…234) · Đã giới thiệu: 3 người
```
- `duoc_moi_boi` null → "Được giới thiệu bởi: —". Công tắc tắt → không hiện mã (vẫn hiện hai số liệu nếu > 0).
### 4c. Đối soát (`client/src/components/DoiSoat.jsx:221-226`, khối voucher) — thêm MỘT dòng
`Voucher giới thiệu: đã phát 5 · đã dùng 2 (giảm 40.000đ)`

## 5. Hợp đồng `HOP_DONG_API_KH.md`
`PHIEN_BAN: 34` (tạm, theo phiếu) + ghi chú v34 + nhật ký: `/dang-nhap/xac-minh` thân thêm `ma_gioi_thieu?` (chuỗi ≤ 16; sai / không dùng được → BỎ QUA, không mã lỗi
mới — chống dò mã); `GET /toi` thêm `khach.gioi_thieu { ma: string|null, da_moi: int, da_thuong_thang: int, tran_thang: int, bat: bool }`. Phần máy đọc cập nhật
nếu `thu_HOPDONG_KH.js` đòi (chạy để biết).

## 6. Bài thử `cong_cu/thu_GIOITHIEU1.js` (~350 dòng, khuôn `thu_VIQUA1.js`: database.js thật + libsql trên kho TẠM, đăng ký qua `xacMinhMa` thật, đơn qua
`taoDon` thật / `donCu` cho đơn trừ ví) — ánh xạ 1-1 Nghiệm thu
| Mục | Ca |
|---|---|
| A1 | PUT /settings: chủ quán bật + 2 mẫu → 200; quản lý → 403 `CHI_CHU_QUAN`; bật thiếu mẫu / mẫu tắt / trần 0, 1.5, "abc" → 400; trần 1 và 999 → 200 (ngưỡng hai phía); KHÔNG đặt trần → `/toi.tran_thang = 10` (mặc định là hành vi) |
| A2 | `layMa` hai lần cùng SĐT → cùng mã; hai khách → khác mã; mã không chứa SĐT, dài 8, đúng bảng chữ |
| B1 | mời hợp lệ → 1 dòng quan hệ + 1 grant `gioi_thieu` cho người được mời; mã sai / mã ≥ 17 ký tự / không phải chuỗi / tự mời / khách cũ (hồ sơ có sẵn) / SĐT đã có đơn chưa huỷ / công tắc tắt → đăng ký VẪN 200 + token, 0 quan hệ, 0 grant; mã viết thường → vẫn khớp |
| B2 | đơn đầu (tiền mặt) → người mời 1 grant; đơn thứ hai → không thêm; đơn 0 đồng tiền thật (Q1) → chưa chốt, đơn sau có tiền → chốt; đơn nạp → chưa chốt; trần N=3: lần 2 → phát, lần 3 → phát, lần 4 → `vuot_tran` không grant (N−1/N/N+1); tháng sau → phát lại; hai đơn đầu song song (`mocTruocTx`) → đúng 1 grant; đơn App huỷ trước khi trả → chưa chốt; đơn đã chốt rồi huỷ → grant giữ nguyên; công tắc tắt lúc đơn đầu → `tat`, 0 grant; pay-debt (đơn nợ cũ dựng bằng `donCu`) thu đủ → chốt |
| B3 | `GET /v2/customers/:phone/ho-so` trả `gioi_thieu.duoc_moi_boi` + `da_moi`; không có cửa ghi người giới thiệu (grep route) |
| C1 | `/toi.gioi_thieu` đúng 5 khoá (danh sách TRẮNG, so bằng); `bat` false → `ma` null; App A không thấy số của B |
| D1 | `tongHop` → `gioi_thieu.da_phat` / `da_dung` / `tien_giam` = số TÍNH TAY sau một đơn dùng voucher giới thiệu; đơn đó huỷ → da_dung giảm |
| B1 (cùng giao dịch) | đột biến thử: `phatVoucher` ném trong đăng ký → KHÔNG còn hồ sơ khách, KHÔNG dòng quan hệ, mã OTP chưa bị chiếm (rollback trọn) |
| E1 | toàn bộ trên ĐỎ ở gốc `530cc74` (thiếu hàm / cột / khoá) — ghi `bang_chung_do.txt` + `SỐ CA`; rồi `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay` ĐẠT — ghi `trang_thai.md` |
| E2 (thử tay, máy không kiểm) | 1) Cài đặt › Voucher › Giới thiệu bạn bè: bật, chọn 2 mẫu, Lưu → báo đã lưu. 2) Khách hàng › mở một khách › thấy dòng 🤝 Mã giới thiệu. 3) Đăng nhập tài khoản quản lý → khối Giới thiệu chỉ xem. Phần giao diện (khoá ô cho người không phải chủ quán) là CHƯA KIỂM tự động |
- **Luồng hợp lệ phải KHÔNG bị chặn (K5):** đăng ký không mã; đăng ký mã sai; đăng nhập lại khách cũ kèm mã; đơn khách lẻ không SĐT; đơn của khách không
  được mời; lỗi trong `chotDonDau` (đột biến ném) → đơn VẪN 200 + có dòng `pos_orders`.
- **Đột biến `viec/GIOI-THIEU-1/dot_bien.py`** (mỗi cái một dòng, tên nguyên chuỗi): `BV-dang-ky-khong-goi` (bỏ dòng gọi ở maKhach) · `BV-don-khong-chot` (bỏ dòng
  gọi ở orders) · `BV-pay-debt-khong-chot` · `VS-bo-kiem-changes-chot` (song song → 2 grant) · `VS-tran-lon-hon-bang` (`>` thay `≥` → N+1 vẫn phát) ·
  `VS-bo-khach-moi-that` (bỏ `coDonChuaHuy`) · `VS-tu-moi` (bỏ so người mời ≠ sdt) · `VS-tien-that-tinh-qua` (bỏ trừ `qua_amount`) · `VS-chot-trong-tx-don-nem`
  (bỏ try/catch → đơn hỏng) · `VS-settings-khong-chi-chu` · `VS-toi-them-truong` · `VS-doisoat-tinh-don-huy` + đối chứng (bản chưa đột biến xanh).
- Ca hai người cùng bấm (đụng tiền): hai đơn đầu song song; hai đăng ký cùng SĐT chồng nhau (UNIQUE `duoc_moi` → một quan hệ, một grant).

## 7. Đường song song cần canh (K4) + ngân sách
- Lối tạo đơn: route thẳng, phiên QR, phiên ví PIN, App (`giuCho.js:172`), tiền về muộn — TẤT CẢ qua `taoDonGoc` → một chỗ gọi. Thêm `pay-debt`. Hoàn / huỷ:
  không đụng (B2 không thu hồi). Phát voucher: chỉ qua `phatVoucher`, không đường mới.
- Đọc "khách mới thật": chỉ `coDonChuaHuy` + nhánh `!t.trung` có sẵn — không định nghĩa lần hai.
- Ngân sách: code ~285 dòng (utils 110 · bước 055 20 · nối ~60 — riêng kiểm Cài đặt ~12 · client 90) ≤ 300; thử ~350. Sát ngân sách: nếu vượt thì nêu lý do ở báo cáo.

## 8. Câu hỏi cho chủ quán (đã có đề xuất — chỉ cần xác nhận)
- **Q1 — "đơn đầu hoàn tất" có tính đơn 0 đồng / đơn nạp?** Đề xuất: KHÔNG. Chỉ đơn có tiền thật > 0 (tiền mặt + chuyển khoản + tài khoản, KHÔNG tính phần quà chào
  mừng) và không phải đơn chỉ nạp tiền. Lý do: chặn vòng "dùng voucher được mời + quà chào mừng lấy ly miễn phí → người giới thiệu ăn thưởng".
- **Q2 — công tắc / mẫu bị tắt đúng lúc bạn mua đơn đầu?** Đề xuất: đơn đó vẫn được tính là "đơn đầu" nhưng KHÔNG phát (ghi lý do "đang tắt"); bật lại sau không
  phát bù. Đơn giản, không phát bất ngờ.
- **Q3 — ai đổi Cài đặt giới thiệu?** Đề xuất: CHỈ chủ quán (như quà chào mừng — tiền khuyến mãi). Quản lý xem được.
- **Q4 — thưởng người giới thiệu lúc nào với đơn GIAO?** Đơn App ghi `completed` ngay khi tiền về (trước khi giao). Đề xuất: thưởng lúc tiền về (như mọi đơn);
  giao hỏng rồi huỷ → không thu hồi (đúng B2). Phương án khác (chờ giao xong) cần thêm móc ở đường giao — nhiều dòng hơn, không đề xuất.

## 9. Soát kế hoạch (agent phụ, chỉ đọc) — kết quả đã áp vào bản này
1. Ngoài Phạm vi / KHÔNG làm: **không**.
2. Ngắn hơn: bỏ bảng mã riêng → cột `pos_customers.ma_gioi_thieu` (ĐÃ ĐỔI); bỏ cột `grant_moi` / `grant_thuong` — grant đã có `nguon` + `nguon_id` (ĐÃ BỎ);
   phần nối ~45 dòng là thấp → nâng ~60 (ĐÃ SỬA mục 7).
3. Ca thiếu: E2 (ĐÃ THÊM dòng thử tay), E1 chưa liệt kê cổng (ĐÃ THÊM), B1 "cùng giao dịch" chưa có ca rollback (ĐÃ THÊM), A1 phần giao diện → CHƯA KIỂM tự động (ghi rõ).
4. Đường song song: **không sót** — `INSERT INTO pos_orders` chỉ `orders.js:1089`; mọi lối gọi qua `taoDon` (`giuCho.js:84,172`, `donApp.js:239`, `manKhach.js:129`,
   `orders.js:1442,1499`), các lối chỉ-tính trả sớm ở `orders.js:978`; đổi sang `paid` chỉ INSERT + pay-debt (`:1590`); tạo tài khoản App chỉ `maKhach.js:210`
   (đăng nhập mật khẩu `matKhauKhach.js` chỉ UPDATE). Khách quầy tạo trước rồi đăng ký App → hồ sơ có sẵn → không thưởng (đúng).
   Rủi ro chỗ đặt: "sau :1306" nằm TRONG try → ĐÃ dời ra sau catch.
   Trích dẫn sai: `doiSoat.js:15` → `:16`; `tongHop` `:150`; `orders.js:1708` là `PUT /:id/cancel` — ĐÃ SỬA.

## Phát hiện
- `claude/DUYET_TRUOC_10122026.md` phiếu trích không có trong kho.
- ~~E8 chỉ soi `database.js` — bảng ở `server/nang_cap/` thiếu trong `BACKUP_TABLES` sẽ không bị bắt.~~ **SAI (soát vòng 1, 05.12):** `cong_cu/thu_SAOLUU2.js`
  D2c (`bangThieu`, đọc `server/nang_cap/**`) đã canh, và chạy trong `npm test`. Không cần phiếu mở rộng E8. Ca M3 của việc này canh thêm `BANG_KHONG_KHOI_PHUC`.
- `registrations.js` `DAU_VET_KHACH` (`:23-35`) không có bảng mới: người giới thiệu chưa từng giao dịch mà bị xoá thì dòng quan hệ mồ côi (không tiền). File ngoài Phạm vi.
