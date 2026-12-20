# DIEM-HESO-3 — Kế hoạch (CHỜ DUYỆT)

## 0. Nói ngắn cho chủ quán
- Việc gồm 3 phần: (1) hệ số món chọn được ×1,5 · ×2,5…; (2) ô "Hệ số cao nhất" ở Cài đặt › Điểm & quà, chỉ bạn đổi; (3) đợt "nhân điểm ×k"
  làm ngay trong màn Đợt giảm giá. Kèm: bỏ dòng mờ "Món trị liệu nhân đôi ×2", một dòng xem nhanh ở Đối soát, App hiện "×1,5 điểm" / "×3 điểm tới 25/12".
- Cách tính điểm KHÔNG đổi: mỗi dòng × hệ số lúc bán, cộng cả đơn rồi làm tròn xuống MỘT lần. Đơn cũ, điểm cũ giữ nguyên.
- Mình cần bạn duyệt **9 điểm ở mục 9** (mỗi điểm có đề xuất sẵn — bạn chỉ cần "đồng ý" hoặc chọn khác).

## 1. Đã đọc trong lượt này (K1)
| Chỗ | Điều đọc được |
|---|---|
| `server/utils/diemThat.js:28-31` | `HE_SO_DIEM_TOI_DA = 5`; `heSoDiemHopLe` = số NGUYÊN 1…5; `heSoMon` (món) · `heSoDong` (dòng đơn, đọc `tich_diem` 0 / 1…5 / NULL) |
| `diemThat.js:44-55` | `tienHangDiem`: Σ giá dòng × hệ số dòng, `Math.floor` một lần trên cả đơn — số thực |
| `diemThat.js:97-133` | `tienHoanTinhDiem`: đền / hoàn quy theo hệ số LÚC BÁN (`heSoDong(x) - 1`), `Math.round` |
| `server/routes/orders.js:555` · `server/utils/topping.js:78` | dòng món / topping ghi `tich_diem = batDiem ? heSoMon : 0` (gói, thẻ `:589`, `:625` ghi 1) |
| `orders.js:810` | đợt giảm đọc theo NGÀY TẠO phiên: `docDotChay({query}, String(phien?.taoLuc ‖ getNow()).slice(0,10), kênh)` |
| `orders.js:1077-1078` | `tienHangDiemDon` tính MỘT lần; `donCoDiem = phone && !flashApplied && !goiNap && !giftBan` (Giờ vàng → 0 điểm) |
| `orders.js:1084-1091` | báo giá App `diem_du_kien` dùng CÙNG `tienHangDiemDon` |
| `orders.js:1204-1205`, `:1248`, `:1449-1461` | điểm tính + ghi trong CÙNG giao dịch với đơn; lỗi ghi điểm không rollback đơn (LOY-1) |
| `orders.js:1762` · `signup-codes.js:253` · `kh/nhapMaBill.js:48` · `hoaDon.js:90` · `utils/gioiThieu.js:99` | mọi đường sau đọc `tienTinhDiem(don)` = số `tien_hang_diem` ĐÃ LƯU lúc bán → không cần sửa |
| `refunds.js:187` · `damages.js:240` · `packages.js:283` · `hoan/duLieu.js:129` · `signup-codes.js:332` | trừ điểm qua `truDiemHoan` → `tienHoanTinhDiem` (đọc hệ số dòng) |
| `utils/nhanDiem.js:40,42` | mã bill: `diemGoc = floor(tienDiem / per)` (:40) × hệ số mã (:42) → nhân trên điểm đơn (đã gồm hệ số dòng) |
| `server/utils/dotGiam.js:28-37` | `docDotChay`: một câu, đợt % cao nhất theo món; `:40-64` `kiemDot`; `:98-121` `luuDot` (một giao dịch) |
| `server/routes/dotGiam.js:11-13` | quyền đợt = `manage_settings` + chủ quán / quản lý |
| `server/nang_cap/087_dot_giam.js` | `pos_dot_giam_mon.pt INTEGER NOT NULL` |
| `server/routes/products.js:72` · `kh/index.js:95` | menu đọc `docDotChay`; App `he_so_diem = batDiem ? heSoMon : 1` |
| `server/kho/mon.js:84-86` | `kiemMon` (đồng bộ, không đọc CSDL) kiểm hệ số; `:114` `ghiMon` (trong giao dịch) — CẢ hai cửa sửa món + tạo món đi qua `ghiMon` (`mon.js:309-314`, `products.js:125-130`) |
| `server/routes/settings.js:194-202` | khuôn "chỉ chủ quán" của trần tặng tay (`tang_tay_*`) ; `:344` ghi nhật ký Cài đặt cho mọi khoá |
| `server/database.js:1279-1292` | gieo cài đặt điểm mặc định (INSERT OR IGNORE); `therapy_multiplier` chỉ còn trong chú thích `:1279` |
| `client/src/pages/Settings.jsx:1236-1242` | dòng mờ "Món trị liệu nhân đôi ×2 — Chưa bật" (không đọc / ghi khoá nào) |
| `server/utils/doiSoat.js:171-261` | câu tổng hợp `vc` gom nhiều sub-select "cùng câu (H2 khoá số câu)" |
| `server/hoan/duLieu.js:129` · `orders.js:2148` | CHỈ hoàn tiền có duyệt gọi `truDiemHoan(…, { khongAm: true })`; đền / duyệt hoàn cũ dùng mặc định (được âm); huỷ / xoá đơn trừ lại cho phép số dư âm (P24) |
| `server/utils/nhatKyCaiDat.js:30-36` | nhật ký xếp khoá pos_settings vào màn theo tiền tố; không khớp → "Cài đặt chung" |
| `server/routes/products.js:72,102` · `kh/index.js:89-95` | menu App: `layMenuQuay` gắn `p.dot` (chỉ giá); `monKhach` đồng bộ, không đọc CSDL; `layMenuQuay` còn được gọi ở `quang-cao.js:105`, `utils/manKhach.js`, menu quầy |
| `orders.js:824` | Giờ vàng `chonGioVang` nhận `dotCua` (bản đồ đợt GIÁ) |
| `orders.js:1690,1762` | thu nợ (pay-debt, tiền mặt) còn chạy, đọc `tien_hang_diem` đã lưu |
| `cong_cu/gia_lap/bat_bien.js:186-203,254-255` | I8 chép riêng trần 5 + kiểm `tich_diem` phải NGUYÊN |
| `HOP_DONG_API_KH.md:3` | `PHIEN_BAN: 64` |
| Thử libsql cục bộ (nháp, `real.js`) | cột khai `INTEGER` nhận 1.5 / 2.5 → lưu `real` đúng 1.5 / 2.5; số nguyên vẫn `integer` |

## 2. Phương án từng phần

### 2.1 Lưu hệ số lẻ (nghiệm thu 1)
| | A — giữ cột cũ, lưu đúng số bậc nửa (1.5) | B — số nguyên ×10 ở cột mới |
|---|---|---|
| CSDL | KHÔNG thêm cột: `pos_products.he_so_diem`, `pos_order_items.tich_diem` nhận 1.5 (đã thử: lưu `real` đúng) | thêm `pos_products.he_so_x10` + `pos_order_items.he_so_x10` (dòng cũ NULL → đọc `tich_diem`) |
| Sai số | 0,5 · 1,5 · 2,5… là phân số nhị phân **chính xác tuyệt đối** (không như 0,1). Phép tính trong máy quy về số nguyên "nửa điểm" (×2) + BigInt, làm tròn một lần | không có số lẻ nào trong CSDL |
| Dữ liệu cũ | 1–5 / NULL đọc y như cũ, không đụng một dòng | dòng cũ phải đọc hai cột, hai nguồn cho một ý |
| Quay lại bản cũ (Render rollback) | bản cũ đọc 1.5 là "lạ" → ×1 (thiếu điểm, không thừa) | bản cũ đọc cột cũ đã cũ → có thể THỪA điểm nếu bạn đã hạ hệ số |
| Bảng lớn | không chép bảng dòng đơn | `themCot` chép cả `pos_order_items` (sao lưu) trên Turso |
| Số dòng | ~15 | ~60 + sửa mọi câu SQL đọc `tich_diem` (I8, Đối soát) |
**Chọn A.** Khoá "chỉ bậc nửa" bằng MỘT vị từ `heSoDiemHopLe(x) = typeof x === 'number' && Number.isInteger(x * 2) && 1 ≤ x ≤ HE_SO_DIEM_TOI_DA`
(2,3 → 4,6 không nguyên → từ chối). Đổi bước sau này (vd 0,1) là đổi vị từ có bài thử canh — không phải đổi cách lưu.

### 2.2 Mức cao nhất (nghiệm thu 2) — BỎ (chủ quán 1B, 20.12): chỉ còn trần cứng `HE_SO_DIEM_TOI_DA = 10`; phần dưới giữ để đối chiếu, KHÔNG làm
- Khoá Cài đặt `diem_muc_he_so` (gieo '5' như `tang_tay_*`, đọc hỏng / lạ / thiếu → 5 = như hôm nay). Trần cứng của máy `HE_SO_DIEM_TOI_DA = 10`.
  Thêm `[/^diem_/, 'Điểm & quà']` vào `MAN_THEO_KHOA` (nhật ký ghi đúng màn). Mức đọc NGAY trong câu đợt của `docDotNgay` (sub-select `pos_settings`,
  luôn trả ít nhất một hàng) → không thêm lượt mạng; đơn không SĐT cũng cần mức (hệ số dòng ghi cho mọi đơn để mã bill sau tính đúng).
- A: kiểm mức ở lúc bán (min) + lúc sửa món (chặn > mức) — **chọn**. B: chỉ chặn lúc sửa món → hạ mức không có tác dụng với món đã đặt (sai nghiệm thu 2).
- Hạ mức dưới hệ số món đang đặt: **không tự sửa món**; phản hồi PUT /settings kèm `vuot_muc: [{ id, ten, he_so }]` (một câu đọc, chỉ khi khoá này
  có trong thân); lúc bán tính `min(hệ số, mức)` cho tới khi sửa. Đợt có k > mức cũng kẹp lúc bán (không liệt kê — màn đợt tự hiện).
- Quyền: CHỈ chủ quán (cùng khuôn `tang_tay_*`, `settings.js:194`), không PIN (mức chỉ là TRẦN — tự nó không cho thêm điểm nào). Ghi nhật ký qua `nk.ghi` sẵn có (`:344`) + nhãn trong `nhatKyCaiDat.js`.

### 2.3 Đợt nhân điểm (nghiệm thu 3)
| | A — dùng lại bảng đợt, thêm MỘT cột `pos_dot_giam.he_so_diem` | B — bảng đợt điểm riêng |
|---|---|---|
| Dữ liệu | NULL = đợt giảm giá (mọi đợt cũ) · số = đợt nhân điểm ×k. Món của đợt nhân điểm ghi `pt = 0` | 2 bảng mới + route + màn mới |
| Đọc lúc bán | `docDotNgay` trả `{ gia, diem, muc }` từ **CÙNG một câu** (không thêm lượt mạng); `docDotChay` giữ tên = `.gia` — bản đồ GIÁ (đi vào `dotCua`, `chonGioVang` `orders.js:824`, `uuDai`) không bao giờ chứa đợt điểm | thêm 1 câu mỗi đơn |
| Số dòng | ~45 máy chủ + ~35 màn | ~150 |
**Chọn A.** Luật:
- Hệ số dòng lúc bán = `min(mức, max(hệ số món, k của đợt))` — một hàm `heSoBan(heSoMon, muc, k)` ở `diemThat.js`. Không nhân dồn.
- Hai đợt nhân điểm chồng cùng món → k LỚN nhất (như đợt giảm lấy % lớn nhất). Đợt nhân điểm + đợt giảm cùng món → giá theo đợt giảm, điểm ×k trên giá đã giảm.
- Đợt KHÔNG bật điểm cho món / topping đang tắt tích điểm (`tich_diem = 0` giữ 0) — điểm duyệt 9.4.
- Theo ngày TẠO phiên + kênh như đợt giảm (cùng câu, cùng tham số `orders.js:810`). Giờ vàng / Flash → 0 điểm như cũ (vị từ `donCoDiem` không đổi).
- Đợt giảm giá KHÔNG BAO GIỜ đọc đợt nhân điểm: `docDotNgay` tách theo `he_so_diem IS NULL`; `canhBaoTrung` chỉ so cùng kiểu.
- Kiểu đợt cố định lúc tạo: PUT đổi kiểu → 400 `DOT_DOI_KIEU` (đơn cũ đã ghi `dot_id`/`ten_dot` của đợt giảm). Cửa PUT đọc dòng đợt đang có TRƯỚC:
  đợt điểm (đang có hoặc thân gửi) mà người gọi không phải chủ quán → 403 trước mọi kiểm khác.
- `dotGiam.js` phải đổi cùng: `kiemDot` (:51 đang từ chối pt ngoài 1…90 → đợt điểm không đòi pt, ghi pt 0), `dangDot`/`dangMon` (:77-79 thêm `he_so_diem`),
  `canhBaoTrung` (:67-75 chỉ so cùng kiểu); màn `DotGiam.jsx` :50 (`{c.pt}%`) và :74 (ô % min 1) ẩn với đợt điểm.
- k: bậc nửa, 1,5 ≤ k ≤ trần cứng 10 → sai: 400 `DOT_HE_SO_SAI`. KHÔNG so với mức lúc lưu — lúc bán `heSoBan` kẹp theo mức (một chỗ kẹp cho món và đợt);
  màn đợt hiện "đang tính ×mức" khi k > mức.
- Quyền đợt nhân điểm: CHỈ chủ quán (tạo / sửa / tắt) — điểm duyệt 9.5. Đợt giảm giá giữ chủ quán + quản lý (K5).
- KHÔNG thêm cột vào `pos_order_items` (không ghi "dòng này nhờ đợt nào") — đỡ chép bảng lớn; dòng đã mang hệ số áp dụng trong `tich_diem`. Điểm duyệt 9.6.

### 2.4 Các phần còn lại
- **/api/kh (nghiệm thu 5):** `he_so_diem` giữ NGHĨA cũ (hệ số của món), chỉ đổi dải: có thể lẻ, đã kẹp theo mức (món ×3, mức 2 → 2); món tắt điểm → 1 như v64.
  THÊM `nhan_diem_dot`: `{ he_so, den }` (k đã kẹp mức) khi món đang trong đợt nhân điểm kênh App hôm nay và k > `he_so_diem`, không thì `null`.
  App hiện "×1,5 điểm" từ `he_so_diem`, hoặc "×3 điểm tới 25/12" khi có `nhan_diem_dot` (không cộng hai số). Số thật vẫn ở `diem_du_kien`.
  `layMenuQuay` (`products.js:72`) đọc `docDotNgay` (cùng một câu) và gắn `p.dot_diem` + `p.muc_he_so`; rà các nơi gọi khác (`quang-cao.js:105`,
  `utils/manKhach.js`, menu quầy) — trường thêm không lọt ra ngoài danh sách trắng của chúng. PHIEN_BAN 65 + nhật ký + thư `viec/DIEM-HESO-3/thu_app_kh.md`.
  Báo giá `diem_du_kien` tự đúng (cùng đường tạo đơn). Màn Bán hàng KHÔNG thêm nhãn (Cấm).
- **Bỏ dòng cũ (nghiệm thu 6):** xoá 7 dòng JSX `Settings.jsx:1236-1242`; sửa chú thích `database.js:1279` (bỏ `therapy_multiplier`). Không khoá nào đang đọc / ghi (grep ở mục 1).
- **Đối soát (nghiệm thu 7):** THÊM một sub-select vào câu `vc` sẵn có (`doiSoat.js`, không thêm câu — H2 / DOISOATNHANH A1 canh): đơn còn
  `completed`, có dòng `earn`, tạo trong kỳ, dòng `tich_diem > 1` → `{ so_don, tien_them = Σ giá dòng × số lượng × (hệ số − 1), diem_uoc = floor(tien_them / per) }`
  (per đọc bằng sub-select trong cùng câu). Màn: một dòng "Điểm nhờ hệ số / đợt (ước): ~N điểm · M đơn" — ghi rõ "ước" vì mã giảm cả đơn chia theo tỷ lệ.
  Mảng tham số `Array.from({ length: 16 })` (`doiSoat.js:249`) tăng theo. Phép thuần dựng dòng để trong file nhỏ kiểu `components/doiSoatDot.js` để bài thử gọi thẳng.
- **I8 (nghiệm thu 4):** trần chép riêng 5 → 10; kiểm "nguyên" → "bậc nửa" (`tich_diem * 2 <> CAST(tich_diem * 2 AS INTEGER)`). Thêm kịch bản giả lập
  "món ×1,5 + đợt ×3 + đền + hoàn một phần" vào `kich_ban.js` để I8 chạy qua.
- **Màn Kho › Món:** ô chọn ×1 … ×mức bước 0,5 (mức trả kèm `GET /kho/san-pham`); món đang VƯỢT mức vẫn hiện đúng số + chữ "vượt mức — đang tính ×mức".
- **Màn Đợt giảm giá:** thêm lựa chọn kiểu "Giảm % / Nhân điểm ×k" lúc tạo (sửa thì khoá kiểu); kiểu nhân điểm: một ô ×k, danh sách món không cột %.
- **Phép tính:** hệ số bậc nửa nhân giá nguyên đồng (`uuDai.js:85-93` làm tròn) cho kết quả chính xác trong số thực → `tienHoanTinhDiem` KHÔNG sửa.
  Riêng phép nhân–chia cuối của `tienHangDiem` (`diemThat.js:49,54`): trần mới 10 làm tích `bat × tienHang` của đơn ~30 triệu vượt 2^53 → đổi sang BigInt
  trên `bat2 = Σ giá × (hệ số × 2)` (số nguyên), ~4 dòng, vẫn làm tròn xuống MỘT lần.

## 3. Đổi cấu trúc DB — bước `server/nang_cap/101_he_so_le.js`
`themCot('pos_dot_giam', 'he_so_diem REAL')` (bảng nhỏ; `themCot` tự chép sao lưu). KHÔNG đụng `pos_products`, `pos_order_items`, `pos_orders`.
Mức: gieo `diem_muc_he_so = '5'` ở `database.js` cạnh `tang_tay_*` (INSERT OR IGNORE). Sao lưu / khôi phục: `pos_dot_giam` đã trong danh sách
(`backup.js:96`) — cột mới đi theo; file sao lưu cũ (không cột) khôi phục → NULL = đợt giảm (đúng).

## 4. Bảng tình huống lỗi
Ca = mã ca trong bài mới `cong_cu/thu_DIEMHESO3.js` (mục 5). Đột biến = tên trong `viec/DIEM-HESO-3/dot_bien.py`.

| # | Chuyện gì xảy ra | Máy xử lý thế nào | Ca khoá | Đột biến bắt |
|---|---|---|---|---|
| T1 | Hệ số MÓN / mức đổi giữa lúc phiên đang chờ (tạo trước, chốt sau) | đọc hệ số món + mức lúc CHỐT (như DIEM-HESO-2 hôm nay — giá không phụ thuộc hệ số nên tổng không lệch); đợt theo NGÀY TẠO phiên. Điểm có thể khác "dự kiến"; luôn ≤ mức. Điểm duyệt 9.8 | T1 (ca khoá hành vi: đổi ×1→×2 trước chốt → dòng ghi ×2) | (khoá hành vi — không có chỗ vá) |
| T2 | Đợt nhân điểm hết ngày khi phiên đang chờ (tạo 23:58 ngày cuối, chốt 00:03 hôm sau) | xét đợt theo ngày TẠO phiên → vẫn ×k; phiên tạo trước ngày bắt đầu, chốt trong đợt → ×1 | D8a · D8b | VS-dot-ngay-chot |
| T3 | Đợt bị TẮT / sửa k giữa lúc phiên chờ | đọc bảng đợt lúc chốt (như đợt giảm): tắt → ×1 (thiếu, không thừa); k mới vẫn ≤ mức | D9 | VS-dot-bo-loc-bat |
| T4 | Hai đợt nhân điểm chồng cùng món (×2, ×3) | lấy ×3, không nhân dồn; lưu đợt sau có `canh_bao` trùng | D4 | VS-dot-cong-don |
| T5 | Đợt nhân điểm trùng đợt giảm cùng món | giá theo đợt giảm (giam_dot, dot_unit_price đúng như không có đợt điểm); điểm ×k trên giá đã giảm (số tay) | D5 · D2 | BV-dot-loc-gia |
| T6 | Đợt nhân điểm trùng Giờ vàng | đơn có Flash → 0 điểm như cũ; App vẫn hiện đợt, `diem_du_kien` = 0 | D6 | VS-flash-co-diem |
| T7 | Món có hệ số riêng ×4 nằm trong đợt ×3 | ×4 (lớn hơn), không ×12 | D3 | VS-dot-cong-don |
| T8 | Hệ số lẻ + mã giảm cả đơn + voucher tiền + làm tròn tiền thừa + gói + topping | số tay, làm tròn MỘT lần cuối đơn (ca có phân số lẻ mà làm tròn từng dòng ra số khác) | L3 · L4 · L6 | VS-lam-tron-tung-dong |
| T9 | Đơn lớn × hệ số cao (tích vượt 2^53) | BigInt — đúng từng đồng; không dựng được bộ số làm số thực sai TẤT ĐỊNH thì ghi CHƯA KIỂM, không đếm là phép | L7 | VS-bo-bigint |
| T10 | Hoàn một phần / đền một món / huỷ SAU khi bạn đổi hệ số món hoặc đợt đã hết | thu lại theo hệ số LÚC BÁN (đọc `tich_diem` dòng); đền món ×1,5 trừ đúng số tay | P3 · P4 | VS-hoan-he-so-moi |
| T11 | Khách đã tiêu bớt điểm rồi mới hoàn / đền / huỷ | KHÔNG đổi luật (Cấm): hoàn tiền có duyệt → về 0 không âm (`hoan/duLieu.js:129`); đền, duyệt hoàn cũ, huỷ đơn → trừ đủ, số dư ĐƯỢC âm (P24, `orders.js:2148`). Dòng phiếu "về 0 không âm" chỉ đúng cho hoàn có duyệt — điểm duyệt 9.9 | P4b (hoàn có duyệt → 0) · P4c (đền ×1,5 khi khách đã tiêu → âm đúng số tay, như cũ) | (khoá luật cũ) |
| T12 | Nhập mã bill ×2 sau khi đợt hết | điểm = điểm đơn (đã gồm ×k lúc bán, số lưu) × 2 | D13 | VS-ma-bill-doc-lai |
| T13 | Hai người cùng nhập một mã bill (đơn có món ×1,5) | một lần cộng (cổng có sẵn) | T13 | (cổng sẵn — ca khoá, không đột biến mới) |
| ~~BỎ 1B~~ T14 | Bạn hạ mức xuống dưới hệ số món / đợt đang đặt | lưu được; phản hồi liệt kê món vượt; món, đợt giữ số cũ; bán tính ×mức (cả món lẫn đợt); nâng mức lại → về số cũ | M5 | VS-tran-muc-bo · BV-vuot-ds |
| T15 | Nhập sai ở cửa sửa món (0, −1, 2,3, 1,25, "1.5", null, true, 11) | 400 `HE_SO_DIEM_SAI` ở CẢ BA cửa (PUT /kho/mon/:id, POST /kho/mon, PUT /products/:id), không ghi | L2 | VS-he-so-nguyen · VS-buoc-nua-sai |
| ~~BỎ 1B~~ T16 | Sửa món > mức (vd mức 5, gửi 6) | 400 `HE_SO_VUOT_MUC`, không ghi (cả ba cửa — `ghiMon` là chỗ chung) | M4 | BV-muc-ghi-mon |
| ~~BỎ 1B~~ T17 | Nhập sai ô mức ('0', '−1', '2.3', 'abc', '', '10.5', '11') | 400 `CAI_DAT_KHONG_HOP_LE`, không ghi khoá nào; biên '1', '10', '1.5' → 200 | M3 | VS-muc-nhan-sai |
| T18 | Nhập sai k đợt (1, 0.5, 2.3, 11, "3") / đổi kiểu đợt | 400 `DOT_HE_SO_SAI` / `DOT_DOI_KIEU`, không ghi; k > mức lưu được, lúc bán kẹp | D10 · D11 | VS-kieu-doi · VS-dot-k-sai |
| T19 | Nhân viên / quản lý sửa mức hoặc đợt nhân điểm (kể cả quản lý PUT vào id đợt điểm với thân kiểu giảm) | 403, không ghi; quản lý vẫn sửa đợt GIẢM được (K5) | M2 · D1 · D1c | BV-muc-chu-quan · BV-dot-chu-quan · VS-dot-quyen-than |
| T20 | Hai người cùng lưu mức / cùng lưu một đợt | mỗi lệnh một giao dịch; giá trị cuối = lệnh sau, nhật ký đủ 2 dòng; đợt không lặp món (UNIQUE) | T20a · T20b | (không đột biến — ca khoá) |
| T21 | Lỗi giữa ghi đơn và cộng điểm / bấm hai lần chốt | không đổi: điểm cùng giao dịch, lỗi ghi điểm không rollback đơn (`orders.js:1449-1461`); chốt lần 2 → 409 `PHIEN_DA_CHOT`, một lần điểm | T21 | (khoá sẵn ở thu_P3 — ca chạy lại với món ×1,5) |
| T22 | Dữ liệu cũ (dòng `tich_diem` NULL / 1 / 3, đợt cũ không cột mới) | đọc như cũ; đợt cũ = đợt giảm | O1 · O2 | VS-dong-cu |
| T23 | Sao lưu → khôi phục (máy trống) | `tich_diem` 1.5 và `pos_dot_giam.he_so_diem` đi qua file Excel nguyên giá trị | O3 | (ca khoá) |
| T24 | App / màn gửi `he_so_diem`, `tich_diem`, `diem` trong món | máy chủ bỏ qua, tự tính | P8 | VS-tin-may-khach |
| ~~BỎ 1B~~ T25 | Giá trị mức trong CSDL bị hỏng (sửa tay) | đọc → mặc định 5 (như hôm nay), bán vẫn chạy | T25 | VS-muc-doc-hong |
| T26 | Quay lại bản cũ sau khi đã bán ×1,5 | bản cũ đọc 1.5 là lạ → ×1 (thiếu, không thừa); không có cột mới nào bản cũ cần | — | CHƯA KIỂM (không chạy bản cũ trên dữ liệu mới) |

## 5. Ca thử ánh xạ nghiệm thu (bài mới `cong_cu/thu_DIEMHESO3.js`, khuôn `thu_DIEMHESO2.js`: database.js + libsql thật trên kho tạm)
Số tay ghi trong tên ca, không chép công thức máy chủ. Cài đặt thử: 1 điểm / 10.000đ, mã bill ×2.

| Nghiệm thu | Ca |
|---|---|
| 1 Số lẻ | L1 (1.5 · 2.5 lưu và đọc đúng ở cả ba cửa) · L2 (T15) · L3 (giá LẺ, vd 12.345 ×1,5 + 7.777 ×2,5 + món ×1; bộ số chọn sao cho làm tròn từng dòng / chia tiền từng dòng ra số khác — số tay trong tên ca) · L4 (mã giảm cả đơn + voucher tiền + làm tròn) · L5 (dòng cũ NULL/1/3) · L6 (gói + topping ×2,5) · L7 (T9) |
| ~~BỎ 1B~~ 2 Mức | M1 (mặc định 5) · M2 (chủ quán 200 + nhật ký ở màn "Điểm & quà"; quản lý / nhân viên 403) · M3 (T17) · M4 (T16) · M5 (T14) · M6 (ô Kho bước 0,5 tới mức; món vượt vẫn hiện) |
| 3 Đợt | D1 (quyền) · D1c (quản lý PUT id đợt điểm, thân kiểu giảm → 403) · D2 (đợt điểm không đổi giá ở đơn và /menu) · D3 · D4 · D5 · D6 · D7 (kênh quầy / App) · D8a/b · D9 (tắt / sắp chạy / đã hết) · D10 · D11 · D12 (món tắt điểm giữ 0) · D13 |
| 4 Đường song song | P1 (quầy = phiên App = `diem_du_kien` cùng giỏ) · P2 (`/nhan-diem` = `/api/kh/nhap-ma-bill`) · P3 · P4/P4b/P4c · P5 (thu nợ `orders.js:1690`: đơn nợ ×1,5 thu đủ → đúng điểm số tay) · P6 (hoá đơn in lại) · P7 (I8: giả lập xanh với kịch bản mới; dòng 2,3 / 11 → I8 báo lệch) · P8 |
| 5 /api/kh | A1 (`he_so_diem` 1.5; ×3 khi mức 2 → 2; món ×1,5 trong đợt App ×3 → `he_so_diem` 1.5 + `nhan_diem_dot {he_so:3, den}`; món ×4 trong đợt ×3 → null; đợt chỉ quầy → null; món tắt điểm → 1, null) · A2 (HOP_DONG PHIEN_BAN 65, có `nhan_diem_dot`, nhật ký) |
| 6 Dòng cũ | C1 (Settings.jsx không còn "Món trị liệu nhân đôi"; không mã nào đọc khoá trị liệu) |
| 7 Đối soát | S1 (số tay: đơn ×1,5 + đơn đợt ×3 → tien_them, diem_uoc; đơn huỷ / đơn không cộng điểm không tính) · S2 (số câu SQL không tăng — chạy thu_DOISOAT1 H2 + thu_DOISOATNHANH A1) · S3 (phép dựng dòng của màn: có số → có dòng; 0 → không dòng) |
| Tình huống | T1 · T13 · T20a/b · T21 · T25 · O1–O3 (bảng mục 4) |

Đột biến (`dot_bien.py`, mỗi tên một dòng, có đối chứng bản chưa đột biến xanh): VS-lam-tron-tung-dong · VS-he-so-nguyen · VS-buoc-nua-sai · VS-tran-muc-bo ·
BV-muc-ghi-mon · VS-muc-nhan-sai · VS-muc-doc-hong · BV-muc-chu-quan · BV-vuot-ds · VS-dot-cong-don · BV-dot-loc-gia · VS-dot-ngay-chot · VS-dot-bo-loc-bat ·
VS-dot-bat-mon-tat · VS-kieu-doi · VS-dot-k-sai · BV-dot-chu-quan · VS-flash-co-diem · VS-hoan-he-so-moi · VS-ma-bill-doc-lai · VS-bo-bigint · VS-dong-cu ·
VS-tin-may-khach · VS-api-he-so · BV-api-dot · BV-doi-soat-dong · VS-i8-nguyen · VS-dot-quyen-than · VS-nk-man.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca
- Món ×1 … ×5 nguyên đang có (dữ liệu DIEM-HESO-2) vẫn sửa / bán như cũ (O1, H-cũ của thu_DIEMHESO2).
- Sửa món KHÔNG gửi `he_so_diem` khi món đang vượt mức → 200, hệ số giữ (M5b) — hạ mức không khoá việc sửa tên / giá món.
- Tắt / đổi tên đợt nhân điểm có k > mức (sau khi hạ mức) → chủ quán lưu được (k chỉ so trần cứng 10) (D11b).
- Quản lý tạo / sửa / tắt đợt GIẢM giá → 200 như cũ (D1b).
- Đơn không SĐT vẫn ghi hệ số dòng (để mã bill sau tính đúng) (D13).
- Đơn chỉ gói / thẻ / nạp: không đổi (L6, P1).
- Món trong đợt nhân điểm còn được lấy từ gói (dòng 0đ) → không lỗi, không điểm thêm (L6b).
- Lưu Cài đặt › Điểm & quà các khoá cũ (bật điểm, tiền / điểm, hạn) bởi quản lý có quyền → 200 như cũ (M2b — cổng chủ quán chỉ bắt khoá `diem_muc_he_so`).

## 7. Đường song song cần canh (K4)
- Ghi `tich_diem` dòng: `orders.js:555` (món) · `topping.js:78` (topping) — áp đợt + mức ở MỘT vòng sau khi đọc đợt (`orders.js:~811`), chạy trên mọi dòng `product_id > 0`; `:589` gói, `:625` thẻ giữ 1; `kenh/duLieu.js:74,80` sàn giữ 0.
- Đọc hệ số dòng: `heSoDong` (diemThat `:31`) dùng ở `tienHangDiem` + `tienHoanTinhDiem`; I8 SQL (`bat_bien.js:198,203`); Đối soát mới. Bốn chỗ — cùng luật bậc nửa + trần 10.
- Đọc hệ số món: `heSoMon` ở `orders.js:555`, `topping.js:78`, `kh/index.js:95` (App kẹp mức, đợt ở trường riêng).
- Đọc bảng đợt: `docDotChay` (orders `:810`, products `:72`) · `canhBaoTrung` · `docDot` / `dsDot` / `luuDot` · Đối soát (qua `dot_unit_price` — đợt điểm không ghi cột này).
- Kiểm hệ số: `kiemMon` (vị từ) + `ghiMon` (mức) — mọi cửa: PUT /kho/mon/:id, POST /kho/mon, PUT /products/:id (POST /products không nhận hệ số — H7 cũ giữ).
- Cài đặt: chỉ cửa PUT /settings ghi `diem_muc_he_so`; nút Khôi phục của nhật ký chỉ nhận `flash_*` / `doi_qua_bat` (`nhatKyCaiDat.js:25`) → không lách được.

## 8. Bài thử cũ phải sửa (hành vi đổi theo phiếu — bài sửa thường, có ca đỏ trên gốc, ghi `SỐ CA`)
- `cong_cu/thu_DIEMHESO2.js`: H3a (2,5 và 6 nay không còn "sai" cùng mã), H8 (`HE_SO_DIEM` không còn [1..5]), M11e (trần 5 → 10), A4 (PHIEN_BAN 64 → 65).
- Danh sách trắng khoá menu App (LUAT 6.7, so BẰNG): `thu_KH1.js:534`, `thu_KHAPI2.js:275`, `thu_THONGTINMON1.js:290-291`, `thu_KHSP1.js:46`, `thu_ANHMON1.js:49` thêm `nhan_diem_dot`.
- `thu_GIAMDOT1.js:587-589` chỉ in tên hàm của `dotGiamTinh.js`, không khoá bộ trường → dự kiến KHÔNG phải sửa (chạy lại để chắc).
- Trước khi ghi bài nào vào `## Bài thử cũ sửa`: chạy bản GỐC bài đó trên code mới (LUAT 6.9).

## 9. Điểm cần chủ quán duyệt (đề xuất của mình in đậm)
1. **Cách lưu:** **A — giữ cột, lưu đúng 1,5** (chính xác tuyệt đối vì chỉ bậc nửa; phép chia cuối đơn bằng số nguyên lớn) — thay vì số nguyên ×10 ở cột mới (B). Bạn vẫn muốn số nguyên → chọn B, thêm ~60 dòng.
2. **Trần cứng của máy: 10.** Mức mặc định 5. Bậc 0,5. Mức tự nó cũng theo bậc 0,5 (1 … 10).
3. **Mức chỉ chủ quán, không PIN** (mức chỉ là trần, như trần tặng tay).
4. **Đợt KHÔNG bật điểm cho món đang tắt tích điểm** (thà thiếu hơn thừa).
5. **Đợt nhân điểm chỉ chủ quán tạo / sửa / tắt**; đợt giảm giá giữ chủ quán + quản lý.
6. **Không ghi "dòng nhờ đợt nào"** vào đơn → Đối soát chỉ một dòng gộp "nhờ hệ số / đợt (ước)", không tách từng đợt. Muốn tách theo đợt → thêm một cột dòng đơn (~15 dòng + chép bảng dòng đơn khi nâng cấp).
7. **Làm MỘT lượt** (ước ~770 dòng gồm bài thử, mục 10). Muốn chia: 3a = số lẻ + mức + bỏ dòng cũ + /api/kh `he_so_diem` lẻ + Đối soát; 3b = đợt nhân điểm + `nhan_diem_dot`.
8. **Lúc phiên thanh toán chờ:** hệ số món + mức đọc lúc CHỐT (như hôm nay), đợt theo NGÀY TẠO phiên (như đợt giảm, Giờ vàng). Điểm có thể lệch "dự kiến"
   nếu bạn sửa món đúng lúc khách đang trả — **giữ như vậy** (đóng băng hệ số lúc tạo phiên phải lưu thêm vào phiên, ~30 dòng).
9. **Hoàn / đền / huỷ khi khách đã tiêu điểm:** phiếu ghi "về 0, không âm" — luật hiện tại chỉ hoàn tiền có duyệt là không âm; đền, duyệt hoàn cũ, huỷ đơn
   thì số dư ĐƯỢC âm (P24). Phiếu cấm đổi luật thu điểm → **việc này giữ nguyên**, mình chỉ báo để bạn biết; muốn đổi thì mở việc riêng.

## 10. Ngân sách
| Phần | Dòng ước |
|---|---|
| `diemThat.js` (vị từ, heSoBan, BigInt phép cuối, hằng số mức) | 20 |
| `dotGiam.js` + `routes/dotGiam.js` (kiểu, k, docDotNgay + mức, cảnh báo, quyền đọc dòng cũ) | 55 |
| `orders.js` (một vòng áp) · `products.js` `layMenuQuay` · `kh/index.js` | 25 |
| `kho/mon.js` · `kho/duLieu.js` (mức) · `settings.js` (cổng + `vuot`) · `database.js` · `nhatKyCaiDat.js` · `101_he_so_le.js` | 40 |
| `doiSoat.js` + `DoiSoat.jsx` + phép dựng dòng | 25 |
| Màn: `Settings.jsx` (−7, +25) · `DotGiam.jsx` + `dotGiamTinh.js` · `Kho/chung.js` + `SanPham.jsx` | 70 |
| `bat_bien.js` I8 + `kich_ban.js` | 25 |
| `HOP_DONG_API_KH.md` + thư App KH | 30 |
| Bài mới `thu_DIEMHESO3.js` | 420 |
| Sửa bài cũ (mục 8) + `dot_bien.py` | 65 |
| **Tổng** | **~770** (trong ngân sách ~800) |

## 11. Chưa kiểm được (nói trước)
- Turso đám mây lưu 1.5 trong cột khai INTEGER: đã thử libsql CỤC BỘ (cùng lõi SQLite); bản trên mây không thử được từ máy này.
- Quay lại bản cũ trên dữ liệu mới (T26) — chỉ suy từ code (`heSoDiemHopLe` cũ trả "lạ" → ×1).
- App KH hiện "×1,5 điểm" / "tới 25/12" — kho App riêng; chỉ gửi thư + hợp đồng.

## 12. Phát hiện (ngoài phạm vi, không sửa)
- `database.js:920-950` còn bước dựng lại `pos_order_items` với danh sách cột cứng — chỉ chạy khi bảng còn khoá ngoại cũ (không còn trên kho thật). Ghi để biết: nếu bước đó chạy lại sẽ làm rơi mọi cột thêm sau.

## 13. Soát kế hoạch (agent phụ chỉ đọc, 4 câu) — đã sửa theo
- Phạm vi / Cấm: không ra ngoài. Nghĩa `he_so_diem` ở App: đổi lại → giữ nghĩa cũ (hệ số món), đợt ở trường riêng `nhan_diem_dot` (đúng "chỉ đổi dải").
- Ngắn hơn: bỏ viết lại `tienHoanTinhDiem` bằng số nguyên nửa (bậc nửa × giá nguyên đã chính xác); BigInt chỉ ở phép cuối `tienHangDiem`; k đợt không so mức lúc lưu
  (kẹp lúc bán); mức đọc trong cùng câu đợt (không thêm lượt mạng).
- Ca thiếu / yếu: L3 đổi sang giá lẻ; T11 nói thật (đền / huỷ được âm — luật cũ, điểm duyệt 9.9); T1 thành ca khoá hành vi + điểm duyệt 9.8; "ba cửa" sửa món;
  D1c (quản lý PUT id đợt điểm); M2 nhật ký đúng màn; P5 thu nợ bắt buộc.
- Đường song song sót: `layMenuQuay` (+ các nơi gọi khác), `kiemDot` pt, `dangDot`/`dangMon`, `canhBaoTrung`, `DotGiam.jsx` :50/:74, `chonGioVang` (bản đồ giá),
  mảng tham số Đối soát. Đã đưa vào mục 2–7.
- Sai dẫn chứng đã sửa: `nhanDiem.js:40,42`; nỗi lo nút Khôi phục Cài đặt là thừa (`nhatKyCaiDat.js:25`).

## 14. Sau duyệt 20.12 (phiếu mục "Chủ quán duyệt kế hoạch 9ae55525") — THẮNG mọi mục trên chỗ lệch
**Bỏ (1B):** khoá `diem_muc_he_so`, ô mức ở Điểm & quà, `vuot_muc`, `HE_SO_VUOT_MUC`, nhãn nhật ký `diem_`, mọi kẹp theo mức; dòng T14 · T16 · T17 · T25,
ca M1–M6, đột biến VS-tran-muc-bo · BV-muc-ghi-mon · VS-muc-nhan-sai · VS-muc-doc-hong · BV-muc-chu-quan · BV-vuot-ds · VS-nk-man. `docDotNgay` không đọc mức.
**Luật lúc bán:** `heSoBan(heSoMon, k) = min(HE_SO_DIEM_TOI_DA, max(heSoMon, k ‖ 0))` (món tắt điểm giữ 0). `/api/kh` `he_so_diem` = hệ số món (chỉ trần 10).
**Thêm:**
- 2A nút "+ Tất cả món" trong form đợt nhân điểm (phép thuần `tatCaMon(dot, monBan)` ở `dotGiamTinh.js` — thêm mọi món đang bán chưa có, không lặp).
- 3A hai nút "+ Đợt giảm giá" / "+ Đợt nhân điểm" (nút sau chỉ chủ quán thấy); nhãn "Giảm giá" / "Nhân điểm" ở danh sách; form đợt điểm: ô ×k, món không cột %.
- 5B bill: máy chủ (`routes/hoaDon.js dungHoaDon`) THÊM `he_so_diem` vào dòng `mon` khi `tich_diem > 1` và đơn không Flash (`flash_discount` = 0) và không phải
  đơn sàn; tờ (`client/src/utils/hoaDon.js`) nối nhãn vào tên món bằng khoá chữ mới `nhan_he_so` (mặc định `×{he_so}`, dấu phẩy thập phân, ẩn được) trong nhóm
  "Điểm thưởng" của `NHOM_CHU`. Hai liên + App KH (`dongHoaDon.js` dẹt cùng tờ) tự có. Mẫu xem trước "Khách quen" có món ×1,5. `thu_HD1.js` G80 (phủ khoá)
  thêm nhận khoá ở dòng món + ca mới đỏ trên gốc.
- Kho › Món: dòng tính sẵn dưới ô hệ số "1 ly 45.000đ × 2 ÷ 10.000đ = 9 điểm" — phép thuần `dongTinhDiem` ở `Kho/chung.js`; "bao nhiêu tiền = 1 điểm" trả
  kèm `GET /kho/san-pham` (`tien_moi_diem`). Ô chọn ×1 · ×1,5 … ×10.
**Ca mới (thu_DIEMHESO3.js):** L8 (trần: 10 qua, 10,5 / 11 bị từ chối — cả ba cửa và đợt) · D14 (nút Tất cả món: phép thuần) · D15 (màn: hai nút, nút điểm chỉ
chủ quán) · B1 (dòng mon có `he_so_diem` 1.5 ở đơn ×1,5; không có ở đơn ×1 / Flash / món tắt điểm) · B2 (tờ in "Trà ×1,5"; ẩn khoá → không nhãn; chữ sửa được)
· B3 (mẫu xem trước có dòng ×1,5) · K1 (dòng tính sẵn: 45.000 × 2 ÷ 10.000 = 9; 45.000 × 1,5 ÷ 10.000 = 6 (6,75 làm tròn xuống); thiếu giá / thiếu cài đặt → rỗng).
**Đột biến thêm:** VS-tran-10 (trần thành 10,5) · BV-bill-he-so (bỏ he_so_diem khỏi dòng mon) · VS-bill-flash (in nhãn cả đơn Flash) · BV-nhan-ten (tờ không nối
nhãn) · VS-tinh-san-tron (dòng tính sẵn làm tròn lên) · BV-tat-ca-mon (nút thêm cả món đã có → lặp).
**Ngân sách mới:** bỏ mức (−45) · thêm bill (+25) · Tất cả món + 2 nút (+15) · dòng tính sẵn (+12) · ca mới (+40) → **~800**.

## Cập nhật sau soát lần 1 (20.12) — ca thêm cho các dòng bảng mục 4 / 5 trước đây hứa mà bài chưa có (lỗi 1 của người soát)
- **T8** (hệ số lẻ + voucher tiền + làm tròn tiền thừa + gói): thêm **L4b** (voucher tiền 5.000 + làm tròn tiền mặt qua phiên quầy, khách có SĐT) ·
  **L6g / L6g2** (nhánh gói `du` của `tienHangDiem` với hệ số lẻ: gói + B ×1,5 giảm món → 130.000; gói + F ×1,5 → 118.517, làm tròn một lần). Đột biến VS-GOI-BAC-NUA.
- **T11:** **P4b** (đã tiêu 5 / 6 điểm, hoàn có duyệt đủ → trừ 1, số dư 0) · **P4c** (đã tiêu, đền B ×1,5 → số dư −3, luật cũ). Hai ca KHOÁ luật cũ.
- **T21:** thêm **T21b** (trigger chặn ghi điểm → đơn vẫn hoàn tất, dòng ×1,5, 0 điểm — luật cũ). T11 / T21b chạy SAU trọng tài I8 (dữ liệu giả làm I8 báo lệch đúng).
- **T23:** **O3** chỉ kiểm tệp xuất; thêm **O3b** — chiều KHÔI PHỤC trang "Đợt giảm giá" + "Món của đợt" (máy đang bán) đưa đợt về ×3. Trang "Chi tiết đơn"
  là sổ tiền (chỉ khôi phục vào máy trống + PIN chủ quán) → khôi phục `tich_diem` 1.5 **CHƯA KIỂM** ở bài này (chỉ có chiều xuất).
- **P1:** thêm đơn App THẬT (trả bằng tài khoản) trong đợt App ×3 → 7 điểm = `diem_du_kien` (D7 trước chỉ là báo giá). **P6:** in lại (đã in 1 lần) → "IN LẠI · LẦN 2" + nhãn ×1,5.
- **L6b:** món trong đợt ×3 lấy ngay từ gói (0đ) → đơn hợp lệ, không thêm điểm; bill không in nhãn (**B5**).
- **K5 D1b** chỉ kiểm TẠO → thêm **D1e** (quản lý sửa rồi tắt đợt giảm → 200) + đột biến BV-DOT-QL-SUA-GIAM.
- Bill (lỗi 3): MỘT vị từ `loaiDonTichDiem` (`diemThat.js`) cho lúc bán / báo giá (`orders.js donCoDiem` = có SĐT + vị từ) và nhãn bill; công tắc đọc như
  `docCauHinhDiem` (đúng 'true' — **B1c**); dòng 0đ không nhãn (**B5**); đơn không SĐT vẫn in (điểm qua mã bill — **B4**, khớp danh sách loại trừ của phiếu 5B).
- Màn (lỗi 6): tiêu đề cảnh báo trùng theo kiểu đợt (**D15b**); Kho ẩn dòng tính sẵn khi món tắt điểm / quán tắt điểm (**K0b · K0c · K2b**).
- Đơn giản: bỏ chốt kiểu trong câu UPDATE của `luuDot` (không bao giờ chạy tới — route đọc đợt và báo `DOT_DOI_KIEU` trước).

## Đính chính sau soát lần 2 (20.12) — đối chiếu TỪNG mã ca mục 4–6 với bài thật (lỗi 5 của người soát)
Đối chiếu bằng máy: lấy mọi mã ca trong mục 4–6 (bỏ dòng ~~BỎ 1B~~), so với tên ca `k('<mã> ` trong `cong_cu/thu_DIEMHESO3.js` → còn lệch: T20a, T20b, O2, S2,
M2, M2b, M5b (P24, I8, H2, K5 là tên bài / khuôn khác, không phải ca bài này). Sửa từng dòng (chỗ lệch dưới đây THẮNG mục 4–6):
| Dòng kế hoạch | Ghi cũ | Đúng với bài + bộ đột biến |
|---|---|---|
| T6 | đột biến VS-flash-co-diem | VS-LOAI-DON-FLASH (vị từ chung; bắt D6 · B1b) |
| T10 | ca P3 · P4; đột biến VS-hoan-he-so-moi | P3 (đổi hệ số món rồi đền gắn dòng → trừ theo hệ số LÚC BÁN — ca duy nhất phân biệt hệ số lúc bán / hiện tại) · **P4d** (vòng 2: bán trong đợt ×4, TẮT đợt rồi hoàn một phần + huỷ → trừ theo điểm ĐÃ CỘNG; hoàn không gắn dòng thì hệ số triệt tiêu trong phép trừ, nên P4d chỉ khoá "đọc sổ đã lưu" — đính chính soát 3) — P4 / P9 trả lại ngay, không đổi gì ở giữa; không đột biến (đường hoàn / huỷ không đổi code) |
| T15 | đột biến VS-he-so-nguyen | VS-BUOC-NUA-SAI · VS-TRAN-10 (cửa kiểm `heSoDiemHopLe`; bắt L2 · L7b · D10). VS-HE-SO-NGUYEN đột biến phép tính `tienHangDiem`, không phải cửa sửa món |
| T20 | ca T20a · T20b | chỉ **T20** (hai lệnh lưu cùng một đợt). Phần "cùng lưu mức" bỏ theo 1B (không còn ô mức) |
| T21 | "(khoá sẵn ở thu_P3)" | T21 (chốt phiên lần 2 → 409, một lần điểm) + T21b (lỗi ghi điểm không làm mất đơn) — cả hai trong bài này |
| T22 | ca O1 · O2 | chỉ **O1** (bước 101 thêm cột `he_so_diem`, NULL = đợt giảm giá — đợt cũ đọc là đợt giảm) + D5 (đợt giảm không mang hệ số vẫn giảm giá như cũ) + L5 (dòng cũ NULL / 1 / 3); không có O2 |
| Mục 5 nhóm 4 — P5 | "thu nợ `orders.js:1690`" | dòng 1689 là đầu chú thích pay-debt; chỗ cộng điểm khi thu đủ ở `orders.js:1764` (vòng 2: gọi vị từ chung `loaiDonTichDiem`; đột biến VS-THU-NO-FLASH bắt C3 của thu_P2223) |
| Mục 5 nhóm 7 — S2 | "số câu SQL không tăng" | không phải ca bài này: phép do thu_DOISOAT1 H2 + thu_DOISOATNHANH A1 chạy trong `npm test` (xanh) |
| Mục 6 — "Đơn chỉ gói / thẻ / nạp: không đổi (L6, P1)" | L6, P1 | L6 là ca topping, P1 nay là đơn App. Đúng: gói L6g · L6g2 · L6b; nạp / gift → 0 điểm khoá ở thu_DIEMHESO2 A2 · A2b · A5 (đột biến VS-LOAI-DON-NAP / VS-LOAI-DON-GIFT, vòng 2); thẻ: KHÔNG có ca riêng (dòng thẻ giữ `tich_diem` 1, code không đổi) |
| Mục 6 — M2b, M5b; T19 — M2 | ca của ô mức | bỏ theo 1B (không còn ô mức hệ số) |
| Mục 4 — tên đột biến chữ thường (VS-dot-ngay-chot …) | tên dự kiến | tên thật + ca đỏ ở bảng "chỗ vá → đột biến" của `trang_thai.md` (bảng đó là nguồn đúng) |
