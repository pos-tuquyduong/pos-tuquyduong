# VI-QUA-1 — kế hoạch (chờ duyệt)

Gốc: `6b369ab` (main `883f237`). Mọi khẳng định dưới kèm file:dòng đọc trong lượt này.

## 0. Hiện trạng đã đọc
- Ví HAI ngăn: `pos_wallets.balance` (tổng) + `thuong` (ngăn thưởng); tiền nạp = balance − thuong (`server/utils/viKhach.js:1-10`).
- MỘT chỗ ghi ví: `ghiVi` (`server/routes/wallets.js:84-112`) — tự chia ngăn thưởng: trừ → `thuongKhiTru` (`viKhach.js:18`), cộng lại theo đơn →
  `thuongKhiHoan` (`viKhach.js:25`). Ngoài ghiVi chỉ đối soát `reconcileWallet` (`wallets.js:259`) ghi ví (số dư := tổng sổ `LOAI_TINH_VAO_VI`, `wallets.js:252`).
- Chỗ gọi ghiVi: `orders.js:1057` (trả đơn / ví mẹ), `orders.js:1147` (nạp), `orders.js:1772`→`ghiHoan` (huỷ / xoá), `refunds.js:174,178`, `damages.js:223`,
  `thanh-toan.js:47,230`, `wallets.js` (nạp tay, điều chỉnh), `packages.js` (qua ghiHoan).
- Kiểm "đủ số dư" NGOÀI giao dịch: `orders.js:905-963` (balance − dangGiu); giữ ví App: `giuCho.js:98-99` (balance − dangGiu); trong giao dịch: `ghiVi khongAm`.
- Số dư App: `soDuVi` (`kh/index.js:76`) → `/toi.so_du_vi` (`kh/index.js:236`); lịch sử `GET /vi` → `lichSuVi` (`utils/lichSuVi.js`, danh sách trắng `LOAI_TINH_VAO_VI`).
- Đăng ký App: `xacMinhMa` (`utils/maKhach.js:173`) — tạo khách bằng `taoKhach` TRONG giao dịch (`maKhach.js:208-211`); `taoKhach` trả `{khach}` (mới) hoặc
  `{trung}` (`khachMoi.js:31`).
- "Khách mới thật" của mã bill: `kiemKhachLanDau` + `laDonDauCuaKhach` (`routes/signup-codes.js:115-131`) — hàm CỤC BỘ, gắn với dòng mã bill, không export.
- Điểm: `tienTraDon` (`utils/diemThat.js:10`) cộng cả balance_amount + parent_balance_amount; điểm đơn mới tính NGOÀI giao dịch (`orders.js:1021-1031`).
  Trừ điểm khi hoàn: `tienHoanTinhDiem` (`diemThat.js:80`) đếm mọi dòng refund / compensation của đơn.
- Sổ sách 3 ô: `doiSoat.soSach` (`utils/doiSoat.js:181-202`) — `thuong_nap_da_dung` = −Σ thưởng dòng gắn đơn; `giu_ho` từ sổ `LOAI_TINH_VAO_VI`. Màn: `client/src/components/SoSach.jsx:46-53`.
- "Tiền thật": `loiTienThat` (`viKhach.js:55`) chặn ví cho đơn nạp + thẻ hạng. **Gift card (thẻ quà) KHÔNG có trong code** (`grep -ril gift server` = 0 file route).
  Gói trả trước mua bằng ví đang được phép (`loiTienThat` không chặn `package_buy`).
- Hợp đồng: mục "Đã hẹn v7 — QUA-1" (`HOP_DONG_API_KH.md:427-433`) đã chốt tên: `/toi.khach.qua_chao_mung: { so_tien, het_han } | null`, `so_du_vi` GỒM quà còn
  hạn, `GET /vi` thêm loại dòng `qua_chao_mung` / `qua_het_han`. XOA-TK-1 (`HOP_DONG_API_KH.md:441`) đã dùng cùng tên `qua_chao_mung`.
- Cài đặt: `PUT /settings` (`settings.js:114`) — khoá `kho_` chỉ owner (`settings.js:133`) là khuôn "chỉ chủ quán đổi".

## 1. Dữ liệu — bước `server/nang_cap/061_qua_chao_mung.js` (chỉ THÊM, `themCot` tự sao lưu — khuôn 014)
| Chỗ | Thêm | Nghĩa |
|---|---|---|
| `pos_wallets` | `qua INTEGER NOT NULL DEFAULT 0`, `qua_het_han TEXT` | ngăn thứ ba, NẰM TRONG `balance` (như `thuong`). Tiền nạp = balance − thuong − qua |
| `pos_balance_transactions` | `qua INTEGER NOT NULL DEFAULT 0` | phần của `amount` thuộc ngăn quà (có dấu) |
| `pos_orders` | `qua_amount INTEGER NOT NULL DEFAULT 0` | phần đơn trả bằng quà (ví con + ví mẹ) — để điểm không tính phần này |
| bảng mới `pos_qua_da_nhan` | `bam TEXT PRIMARY KEY, luc TEXT NOT NULL` | dấu "SĐT đã nhận" = HMAC-SHA256(khoá khách `khoaKhach()`, SĐT) — KHÔNG lưu SĐT |
- Cài đặt (dữ liệu, không số cứng): `qua_chao_mung_bat` ('1' | '0'), `qua_chao_mung_so_tien`, `qua_chao_mung_so_ngay`. KHÔNG seed → mặc định trống + tắt (4c).
- Hai loại dòng sổ mới: `qua_chao_mung` (+, lúc phát) và `qua_het_han` (−, lúc bớt). Thêm vào `LOAI_TINH_VAO_VI` (`wallets.js:252` — phiếu B1 là duyệt của chủ quán
  cho việc thêm) → tự vào đối soát ví, giữ hộ, lịch sử App (`lichSuVi`), bất biến.
- `backup.js`: `pos_qua_da_nhan` vào danh sách sao lưu + `BANG_KHONG_KHOI_PHUC` (như ví — khôi phục file không được xoá dấu đã nhận).

**Phương án A (chọn):** ngăn quà nằm TRONG balance (khuôn `thuong`). Mọi chỗ đang đọc balance làm "dùng được" (quầy, App, giữ ví, ví mẹ) tự gồm quà; chỉ cần
bớt phần quà hết hạn ở MỘT hàm đọc. **Phương án B:** bảng quà riêng ngoài balance → phải cộng quà vào ~6 chỗ đọc số dư + đối soát + giữ ví; nhiều dòng hơn (~+80), dễ sót
đường song song. Loại B.

## 2. Hàm chung (MỘT quy tắc — MỘT hàm)
`server/utils/viKhach.js` (+~45 dòng):
- `quaKhiTru(qua, quaHetHan, luc, soTru, khongQua)` → phần quà của một khoản TRỪ = `khongQua || !(quaHetHan > luc) ? 0 : min(qua, soTru)` (trừ quà TRƯỚC, B2).
  Phần còn lại `soTru − quaTru` chia nạp / thưởng bằng `thuongKhiTru(balance − qua, thuong, soTru − quaTru)` y như hôm nay.
- `phanKhiHoan(tx, phone, orderId, soTien, cot)` = `thuongKhiHoan` hiện tại tham số hoá theo cột (`'thuong'` | `'qua'`); `thuongKhiHoan` giữ tên (gọi `phanKhiHoan(..., 'thuong')`),
  không đổi lời gọi cũ (KHUON_LOI 11.11 K6). Phần cộng lại: `qua = phanKhiHoan(...,'qua')`, rồi `thuong = min(phanKhiHoan(...,'thuong'), soTien − qua)` (tổng hai ngăn ≤ khoản cộng).
- `khaDungVi(q, phone, { luc, boQua, khongQua })` = balance − (quà nếu hết hạn hoặc `khongQua`) − dangGiu — MỘT hàm cho `GET /wallets/:phone`, `soDuVi` App,
  `orders.js:920/942`, `giuCho.js:98`, và `ghiVi khongAm`. (`dangGiu` dời sang viKhach? KHÔNG — gọi qua tham số để không đổi chỗ khai báo.)
- `donKhongDungQua(don)` = có `package_buy` / `membership_buy` / `goi_nap_id` (B3; thẻ + nạp đã bị `loiTienThat` chặn ví, gói thì ví được nhưng KHÔNG phần quà).
  Gọi ở ĐÚNG hai chỗ như `loiTienThat`: `giuCho.taoPhien` và `orders.js taoDon`. Áp CẢ ĐƠN (đơn có món + gói → cả đơn không dùng quà — cùng luật "áp cả đơn" 14.11).

`server/utils/quaChaoMung.js` (mới, ~70 dòng):
- `docCaiDat(q)` → `{ bat, soTien, soNgay }` — bật chỉ khi cả hai số nguyên ≥ 1.
- `phatQua(tx, phone, luc)` — gọi TRONG giao dịch đăng ký của `xacMinhMa`, chỉ khi `taoKhach` trả `{khach}` (hồ sơ tạo MỚI). Điều kiện: cài đặt bật · SĐT chưa có đơn nào
  không huỷ (hàm chung — xem Q1) · `INSERT INTO pos_qua_da_nhan ... ON CONFLICT DO NOTHING` + kiểm `changes === 1` (chặn đua: hai đăng ký cùng lúc / đăng ký lại sau xoá →
  một). Đủ → `ghiVi(tx, { loai: 'qua_chao_mung', soTien, qua: soTien, quaHetHan: luc + soNgay ngày })`.
- `chotQuaHetHan(tx, phone)` — gọi ở ĐẦU `ghiVi` (mọi lối ghi) và cuối ghiVi (khoản cộng lại vừa trả quà vào ví đã hết hạn): ví có `qua > 0` và `qua_het_han <= luc` → MỘT dòng
  sổ `qua_het_han` (amount = −qua, qua = −qua, ghi chú "Quà chào mừng hết hạn"), `balance −= qua, qua = 0`. Chỉ THÊM dòng.
- Sổ sách CHỈ ĐỌC (soát kế hoạch): `soSach` trừ khỏi `giu_ho.qua_chao_mung` phần quà của ví hết hạn tới cuối ngày `den` mà chưa ghi dòng `qua_het_han` (ví đó chưa ghi gì từ lúc hết hạn — mọi lối ghi qua ghiVi đã chốt trước — nên `pos_wallets.qua` còn đúng số đã hết hạn). Không quét ghi, không cron (B1).
- `quaCuaKhach(phone)` → `{ so_tien, het_han } | null` (còn hạn và > 0) cho App + quầy.

## 3. Sửa ở từng chỗ
| File | Sửa | ~dòng |
|---|---|---|
| `routes/wallets.js` `ghiVi` | `chotQuaHetHan` đầu hàm; khoản TRỪ loại `purchase` → `quaKhiTru` (tham số `khongQua`); trừ loại khác (`adjust` âm) KHÔNG đụng quà và `khongAm` tính trên khả dụng không quà (B6: quà không rút / điều chỉnh ra); cộng lại theo đơn → `phanKhiHoan(...,'qua')`; UPDATE thêm `qua = qua + ?`, `qua_het_han = COALESCE(?, qua_het_han)`; dòng sổ ghi `qua`; trả thêm `qua` (phần quà của khoản). `LOAI_TINH_VAO_VI` + 2 loại; `reconcileWallet` tính lại `qua` = Σ sổ. `GET /:phone` → `khaDungVi` + `qua_chao_mung` | 40 |
| `routes/orders.js` | kiểm đủ (`:904-912` trả cả đơn, `:920`, `:942`) qua `khaDungVi` (+`khongQua`); `tinhDiemDon` tách đôi: đọc cấu hình điểm NGOÀI giao dịch (giữ luật "lỗi điểm không rollback đơn"), phép tính thuần chạy TRONG giao dịch sau ghiVi với phần quà THẬT ghiVi trả (không ước, không đua); ghi `qua_amount` vào đơn | 25 |
| `utils/giuCho.js:98` | `khaDung` → `khaDungVi(tx, sdt, { khongQua: donKhongDungQua(don) })` | 4 |
| `utils/maKhach.js:208` | sau `taoKhach` trả khách MỚI → `phatQua(tx, sdt, now)` | 4 |
| `utils/diemThat.js` | `tienTraDon` trừ `qua_amount` (B5); `tienHoanTinhDiem` trừ Σ `qua` của dòng refund / compensation (phần quà trả lại không trừ điểm — nó chưa từng sinh điểm) | 8 |
| `utils/doiSoat.js soSach` | `ban_hang.qua_chao_mung_da_dung` = −Σ qua dòng gắn đơn; `doanh_thu_that` trừ thêm; `giu_ho.qua_chao_mung` = Σ qua sổ ≤ den − quà hết hạn chưa ghi (trên); `tong` trừ cùng phần; `tien_nap = tong − thuong − qua` | 14 |
| `utils/docKhach.js:27-28` | `balance` / `parent_balance` trả quầy = số dùng được (bớt quà hết hạn) + `qua_con_han` | 4 |
| `client/src/pages/BanHang/tinh.js:225,237` | giỏ có gói → `soDuDung` không gồm `qua_con_han` (khớp máy chủ, khỏi 400 oan) | 6 |
| `utils/donThu.js:205` | lọc ví còn tiền theo số dùng được (quà hết hạn không giữ ví lại) — rà lúc làm, chỉ sửa nếu đúng là đọc "còn tiền" | 2 |
| `routes/settings.js` | khoá `qua_chao_mung_*` chỉ owner (khuôn `kho_` `:133`); số tiền / số ngày số nguyên ≥ 1 hoặc rỗng; bật = '1' chỉ khi hai số (gửi kèm hoặc đã lưu) hợp lệ → 400 `CAI_DAT_KHONG_HOP_LE` | 15 |
| `routes/kh/index.js` | `soDuVi` → `khaDungVi`; `/toi.khach.qua_chao_mung` (tên ĐÃ HẸN); `GET /vi` thêm `qua_chao_mung` (phiếu D1) | 8 |
| `utils/lichSuVi.js phanLoai` | 2 loại `qua_chao_mung` "Quà chào mừng", `qua_het_han` "Quà chào mừng hết hạn" | 3 |
| `routes/backup.js` | `pos_qua_da_nhan` vào sao lưu + không khôi phục | 2 |
| `database.js` | KHÔNG đổi (bước 061 thêm cột / bảng; khuôn 014) | 0 |
| `client/src/pages/Settings.jsx` (thẻ loyalty) | khối "Quà chào mừng": công tắc + số tiền + số ngày; công tắc khoá khi chưa nhập đủ số; chỉ owner thấy sửa | 35 |
| `client/src/components/SoSach.jsx` | dòng "Quà chào mừng đã dùng" + "Quà chào mừng còn hạn" | 4 |
| `client/dist/**` | `npm run build` | — |
| `HOP_DONG_API_KH.md` | chuyển QUA-1 từ "Đã hẹn" lên bảng cửa, `PHIEN_BAN` 26 → 27 (hoặc số kế tiếp lúc gộp), nhật ký; `GET /vi` thêm `qua_chao_mung`; phần máy đọc | — |
| `cong_cu/gia_lap/bat_bien.js` + `kich_ban.js:380` | ví: `qua` = Σ sổ qua, 0 ≤ qua ≤ balance − thuong; `qua_het_han` có khi qua > 0; danh sách loại sổ chép cứng ở `kich_ban.js:380` thêm 2 loại | 12 |
| `cong_cu/thu_HOPDONG_KH.js` | (không sửa nếu tự đọc phần máy đọc) — chạy để canh hợp đồng khớp code | 0 |
Tổng code ≈ 345 dòng (ngân sách ~350).

**Không đổi:** luật thưởng nạp (`thuongKhiTru` / `thuongKhiHoan` giữ nguyên công thức, chỉ chạy trên phần sau quà), voucher "Quà khách mới" (`signup-codes.js` không đụng trừ Q1),
cách tính điểm cho đơn không quà (`qua_amount` = 0 → `tienTraDon` y cũ), giá. Không cron.

## 4. Công thức hoàn (B4) + ví dụ phân số lẻ
Đơn trả ví 7.000 trên ví {quà 3.000 còn hạn, thưởng 1.000, nạp 5.000}: quà trừ 3.000; còn 4.000 chia thưởng `round(4000×1000/6000)` = 667; nạp 3.333.
Huỷ một phần, cộng lại 5.000 theo đơn: `qua = round(5000 × 3000 / 7000)` = **2.143** (tính tay 2142,857…), `thuong = min(round(5000 × 667 / 7000), 5000 − 2143)` = **476**
(476,43); nạp 2.381. Cộng nốt 2.000: lần đủ phần ví → trả nốt `qua` 857, `thuong` 191; tổng quà trả = 3.000, thưởng 667 (khớp tay). Quà hết hạn lúc cộng lại → phần quà
vẫn ghi vào ví ở dòng hoàn rồi `chotQuaHetHan` ghi ngay dòng `qua_het_han` −phần đó (sổ đủ dấu vết; số dư khách không tăng phần quà = "hết hạn thì thôi").

## 5. Ca thử `cong_cu/thu_VIQUA1.js` ↔ Nghiệm thu (bài chạy CSDL thử như thu_NAP1)
| Nghiệm thu | Ca |
|---|---|
| A1 | C1 mặc định không phát (không khoá cài đặt); C2 PUT bật khi trống → 400; C3 quản lý (manager) PUT khoá `qua_chao_mung_*` → 403; C4 owner bật 30.000 · 14 → 200 |
| A2 | C5 SĐT mới đăng ký → ví 30.000, hạn = lúc + 14 ngày, dòng sổ `qua_chao_mung`; C6 SĐT có đơn completed trước → 0; C6b SĐT chỉ có đơn huỷ → CÓ quà (K5); C7 khách đã có hồ sơ (quầy tạo) đăng nhập App → 0; C8 hai `xacMinhMa` song song cùng SĐT → đúng một dòng phát; C9 xoá dấu hồ sơ + đơn (giả lập xoá tài khoản) rồi đăng ký lại → 0 (dấu băm chặn); C10 bảng dấu không chứa SĐT trần |
| B1 | C11 `khaDungVi` ngay trước hạn (luc = het_han − 1s) gồm quà; ngay sau (= het_han) không gồm; C12 ghiVi bất kỳ sau hạn → dòng `qua_het_han`, balance giảm đúng quà, ghi một lần (gọi hai lần → một dòng) |
| B2 | C13 trả đơn ví 7.000 bộ số mục 4 → quà 3.000, thưởng 667, nạp 3.333 (số TÍNH TAY); C14 trả nhỏ hơn quà → chỉ quà giảm; C15 ví mẹ có quà → trừ quà mẹ trước |
| B3 | C16 đơn `package_buy` trả ví: quà KHÔNG giảm, khả dụng không gồm quà (ví chỉ có quà → 400 SO_DU_KHONG_DU); C17 thẻ / nạp vẫn 400 như cũ (loiTienThat); C18 giữ ví App đơn gói không giữ phần quà |
| B4 | C19 huỷ đơn còn hạn → quà về ví đúng 2.143 / 857 (mục 4); C20 huỷ sau hạn → dòng hoàn + dòng `qua_het_han`, số dư không tăng phần quà; C21 duyệt hoàn (refunds.js) + đền bù (damages.js) đi qua cùng phanKhiHoan |
| B5 | C22 đơn 30.000 trả 20.000 quà + 10.000 tiền mặt → điểm như đơn 10.000; C23 huỷ đơn đó → trừ điểm chỉ theo phần không quà |
| B6 | C24 điều chỉnh âm (`/adjust`) không trừ quà, không đưa ví dưới phần quà |
| C1 | C25 `soSach`: `qua_chao_mung_da_dung`, `doanh_thu_that` = bán − thưởng − quà, `giu_ho.qua_chao_mung` + `tien_nap` khớp tay; C26 `reconcileWallet` giữ `qua` |
| D1 | C27 `/toi.khach.qua_chao_mung` + `so_du_vi` gồm quà; hết hạn → null; C28 `GET /vi` dòng loại `qua_chao_mung` / `qua_het_han` + trường `qua_chao_mung`; C29 khách A không thấy quà khách B (token) |
| E1 đua | C30 hai đơn cùng lúc trên ví chỉ có quà 30.000, mỗi đơn 20.000 → một đơn, một 400; C31 đơn sau thua đua vẫn tính điểm đúng phần quà THẬT (không ước) |
| C1 kỳ | C32 `soSach` theo kỳ ngày / tuần / tháng (3 khoảng) trên cùng bộ dữ liệu: `qua_chao_mung_da_dung` của kỳ = −Σ qua sổ gắn đơn trong kỳ (so tay); C33 quà hết hạn chưa ghi dòng → giữ hộ hôm nay đã bớt; bất biến `bat_bien.js` ràng ví ↔ sổ |
| D1 hợp đồng | C34 `thu_HOPDONG_KH.js` xanh với PHIEN_BAN mới (phần máy đọc có `qua_chao_mung`) |
| A1 giao diện / E4 | thử tay chủ quán (E4 1–3); build `dist` + `--day-du` |
| E1 K5 | ví không quà: thu_NAP1, thu_P26c, thu_VIME1, thu_KHNAP1, thu_DOISOAT1, thu_HUY1, thu_GOI1 xanh không sửa; giả lập `cong_cu/gia_lap` + `bat_bien.js` thêm ngăn quà |
Đột biến (`dot_bien.py`): VS-QUA-SAU (trừ quà SAU tiền nạp), VS-QUA-HAN-LE (`>=` thay `>` ở hạn), VS-HOAN-TRAN (bỏ `min(..., soTien − qua)`), VS-DIEM-QUA (tienTraDon không trừ
qua_amount), VS-GOI-QUA (bỏ khongQua đơn gói), VS-DAU-CHANGES (bỏ kiểm changes dấu đã nhận), VS-SO-SACH (doanh thu không trừ quà); BV-PHAT (gỡ phatQua), BV-HET-HAN
(gỡ chotQuaHetHan), BV-KHA-DUNG (khaDungVi về balance − dangGiu), BV-CAI-DAT-OWNER (gỡ khoá owner). Mỗi đột biến có ĐỐI CHỨNG (bản không đột biến xanh).

## 6. Đường song song phải canh (K4)
- Mọi lối ghi ví đi qua ghiVi — chia ngăn quà ở ĐÚNG ghiVi; `grep "UPDATE pos_wallets"` → chỉ ghiVi + reconcileWallet (bộ kiểm E12 canh), reconcile tính lại `qua`.
- Mọi lối ĐỌC "dùng được": `docKhach.js:27-28` → màn Bán hàng `BanHang/tinh.js:225,237` (đề nghị số trừ ví), `orders.js:905` (thanh toán cả đơn bằng ví — `currentBalance < total`), `:920`, `:942`, `giuCho.js:98`, `wallets.js GET /:phone`, `kh soDuVi` → cả 6 về `khaDungVi`.
  `grep "balance FROM pos_wallets\|wallet?.balance"` rà hết; chỗ chỉ HIỂN THỊ (danh sách khách quầy) ghi Phát hiện nếu còn số chưa bớt quà hết hạn.
- Mọi lối cộng lại theo đơn: huỷ / xoá (`hoanVi`→`ghiHoan`), duyệt hoàn (`refunds.js:174,178`), đền bù (`damages.js:223`), kết thúc gói (`packages.js`→`ghiHoan`) — đều qua
  ghiVi nhánh `orderId && refund|compensation` → `phanKhiHoan`. `damages.js` / `packages.js` NGOÀI Phạm vi nhưng KHÔNG cần sửa (chia ở ghiVi).
- `diemThat.js:108` `conTra = tienTraDon(d) − den`: đổi `tienTraDon` (trừ `qua_amount`) đổi luôn mẫu số này — tử `khongGan` cũng phải là phần hoàn KHÔNG quà (trừ Σ qua dòng hoàn) để tỷ lệ cùng đơn vị; ca C23 khoá.
- Mọi lối tính điểm: `orders.js:1026` (tạo), `:1571` (pay-debt — đơn đọc lại có `qua_amount`), `hoaDon.js:82` (SELECT * → có cột), `signup-codes.js:53` (KÊ CỘT, thiếu
  `qua_amount` → nhận điểm mã bill sẽ tính cả phần quà) → **Q2**.
- Danh sách loại sổ viết cứng: `LOAI_TINH_VAO_VI` (một chỗ, lichSuVi / doiSoat / bat_bien đọc theo) — `bat_bien.js` chép hằng riêng → sửa cùng.

## 7. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Ví không quà (mọi khách hôm nay) trả đơn / mua gói / ví mẹ / huỷ / hoàn / đền / nạp / điều chỉnh y như cũ; đơn gói trả ví bằng tiền nạp + thưởng vẫn được; khách
có đơn huỷ trước vẫn nhận quà; quà tắt → đăng ký App y như hôm nay; ví có quà nhưng đơn không trừ ví → không đụng quà; App `tru_tai_khoan` dùng được quà.

## 8. Bản hẹn /api/kh
Theo tên ĐÃ CHỐT `HOP_DONG_API_KH.md:427-433` (thắng tên trong phiếu nếu lệch):
- `GET /toi` → `khach.qua_chao_mung: { so_tien, het_han } | null`; `khach.so_du_vi` = tiền nạp + thưởng + quà còn hạn − phần đang giữ.
- `GET /vi` → mỗi dòng `loai` thêm `qua_chao_mung` / `qua_het_han`; thêm trường gốc `qua_chao_mung` (giống `/toi`, phiếu D1).
- Thanh toán App (`POST /don` `tru_tai_khoan`) trừ quà trước — cùng ghiVi với quầy (chốt phiên đi `orders.js taoDon`), không cửa mới, không mã lỗi mới. Quà hết hạn đúng giữa lúc giữ phiên và lúc chốt → chốt báo SO_DU_KHONG_DU như phiên hôm nay khi ví bị tiêu mất (đường có sẵn).
- `PHIEN_BAN` kế tiếp + nhật ký; không xoá / đổi tên trường cũ.

## 9. Câu hỏi (MỚI — chưa có trong phiếu / sổ quyết định)
- **Q1 — hàm "khách mới thật" (A2).** Luật đang chạy nằm trong `routes/signup-codes.js:122-131` (`laDonDauCuaKhach`, cục bộ, không export, gắn dòng mã bill) — file NGOÀI
  Phạm vi. **Đề xuất (a):** thêm `server/routes/signup-codes.js` vào Phạm vi; tách câu "SĐT có đơn chưa huỷ trước mốc" ra `utils/khachMoi.js` (`coDonChuaHuy(q, phone, truocId)`),
  signup-codes gọi lại (hành vi không đổi, thu_VOUCHER2 canh) và quà chào mừng gọi cùng hàm. (b) không đụng signup-codes: viết hàm mới cùng câu SQL trong utils + ghi
  Phát hiện (phiếu cấm chép điều kiện → không đề xuất).
- **Q2 — điểm nhận qua mã bill (B5).** `signup-codes.js:53` kê cột đơn cho `tienTinhDiem`; thiếu `qua_amount` thì đơn trả bằng quà vẫn được điểm trên phần quà khi khách nhận
  điểm bằng mã bill. **Đề xuất:** cùng (a) của Q1 — thêm `qua_amount` vào danh sách cột (1 dòng).
- **Q4 — khoá dấu đã nhận.** Dấu = HMAC(`KH_JWT_SECRET`, SĐT). Đổi khoá này (hiếm) làm mất dấu → SĐT đã xoá tài khoản có thể nhận lại một lần. **Đề xuất:** chấp nhận, ghi
  `CHƯA KIỂM` + Phát hiện (khoá riêng thêm biến môi trường mới — Render phải cài, nặng hơn).

## 10. Phát hiện (không làm)
- Chỗ chỉ HIỂN THỊ số dư thô (quà hết hạn chưa ghi dòng vẫn hiện): `customers-v2.js:170,188-190` (ngoài Phạm vi), `customers.js:168` (ngoài Phạm vi), `refunds.js:95` `current_balance`, `Customers.jsx:107` — sửa `refunds.js` / `Customers.jsx` nếu rẻ (trong Phạm vi), còn lại ghi.
- B6 "xoá tài khoản → quà mất" và B3 "gift card" không có ca trong việc này (việc khác làm) — CHƯA KIỂM ghi rõ.
- Gift card (thẻ quà) chưa có trong code — B3 phần "gift card" để lại cho việc làm thẻ quà: gọi `donKhongDungQua`.
- XOA-TK-1 (chưa gộp, bước 046) phải ghi dòng sổ bớt quà khi xoá (`qua_het_han` hoặc loại riêng) — B6 phần "xoá tài khoản → quà mất" nằm ở việc đó; dấu băm của việc này
  đã đủ chặn nhận lại.
- Phiếu D1 ghi `/api/kh/vi` trả `qua_chao_mung`; hợp đồng đã hẹn đặt ở `/toi.khach` — làm CẢ HAI (một hàm), không lệch.

## Soát kế hoạch (agent phụ chỉ đọc, 03.12)
1. Ngoài Phạm vi: không — signup-codes.js nêu thành Q1/Q2; damages.js / packages.js không sửa (chia ở ghiVi). Sửa: thêm `orders.js:904-912` vào bảng mục 3.
2. Cách ngắn hơn: (a) bỏ ước quà + 409 → tính điểm TRONG giao dịch từ phần quà thật — ĐÃ NHẬN (bỏ Q3, bỏ ca 409); (b) bỏ quét ghi ở báo cáo → sổ sách chỉ đọc, lọc theo `qua_het_han` — ĐÃ NHẬN.
3. Nghiệm thu thiếu ca: B6 nửa sau + gift card (việc khác — ghi CHƯA KIỂM); C1 theo kỳ → thêm C32–C33; D1 hợp đồng → C34 `thu_HOPDONG_KH.js`; A1 giao diện → thử tay E4.
4. Đường song song sót: `docKhach.js:27-28` → `BanHang/tinh.js:225,237` (đề nghị số trừ ví — PHÉP TÍNH, đã thêm); `diemThat.js:108` mẫu số `conTra` (đã thêm); `kich_ban.js:380` danh sách loại sổ chép cứng (đã thêm); `donThu.js:205` (đã thêm, rà lúc làm); hiển thị thô `customers-v2.js`, `customers.js`, `refunds.js:95`, `Customers.jsx:107` → Phát hiện.
