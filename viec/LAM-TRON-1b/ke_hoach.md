# LAM-TRON-1b — Kế hoạch (CHỜ DUYỆT)

> Viết 17.12.2026 trên phiếu `b088728`. Số dòng đọc trong lượt này (K1). Đã qua một vòng soát của agent phụ chỉ đọc (mục 12).
> **Mục 12 (sửa sau soát) THẮNG mọi chỗ khác trong file này khi lệch.**

## 0. Nói ngắn cho chủ quán

**Việc này là gì:** bill của khách vãng lai có MỘT mã 8 chữ số (in `4821 7730`) và giờ hết hạn thật ("Nhập mã trong App trước 10:05 18/12").
Khách nhập mã đó trong App (màn "Nhập mã bill") thì nhận cùng lúc: điểm của đơn × hệ số và tiền thừa (phần làm tròn lên 501–999đ) vào ví.
QR trên bill chỉ để tải App. Bấm lại vì mạng chập chờn, hay hai máy cùng bấm, không bao giờ cộng hai lần.

**Mình đề xuất làm thế nào (lời thường):**
1. Máy chủ có MỘT cửa mới "nhập mã bill" cho App; điểm và tiền thừa ghi trong MỘT lần lưu — hoặc đủ cả, hoặc không gì.
2. Nhận được gì thì cho cái đó: đơn Flash (0 điểm) vẫn nhận tiền thừa; nhân điểm đang tắt thì vẫn nhận điểm ×1.
3. Hai cửa cũ của App bản cũ vẫn chạy, nhưng dùng chung chốt "mã này đã nhận chưa" với cửa mới → một mã chỉ nhận một lần dù đi cửa nào.
4. Ưu đãi khách mới qua mã bill tắt hẳn (App cũ gọi thì nhận câu báo "đang tắt", không lỗi máy).
5. Bill, tờ dự phòng, bản mẫu: mã 2 nhóm 4 số + giờ hết hạn; QR không còn mang mã.

**Bạn cần làm gì:** đọc mục 10 (9 câu X, câu nào cũng có đề xuất). Đồng ý hết thì trả lời "duyệt theo đề xuất"; khác thì ghi số câu + ý bạn.

---

## 1. Chỗ code đã đọc (K1 — file:dòng, đọc trong lượt này)

| Chỗ | Đọc thấy |
|---|---|
| `server/routes/orders.js:216–226` `ghiMaBill` | một chỗ sinh mã bill; mã = `generateVoucherCode()` (6 ký tự, `utils/voucherCode.js:10` — **`Math.random`**), thử 5 lần chống trùng |
| `orders.js:1258` | đơn vãng lai `cho` → `ghiMaBill(tx, …)` TRONG giao dịch đơn |
| `orders.js:1499–1515` | đơn khác: sinh mã NGOÀI giao dịch (lỗi chỉ log); bỏ qua khi SĐT đã từng claim, đơn nạp / gift |
| `orders.js:1556–1582` | câu `signup_nhan` / `signup_loi` cho tờ dự phòng — chữ KHÔNG dấu, còn "uu dai khach moi", hạn "trong 1 ngay" (`:1565` — không giờ thật) |
| `orders.js:1866–1870` `tienMatHoan`, `:1900–1916` `huyTienLe` | huỷ: `da_nhan` để nguyên trong ví; đơn thử chỉ thu hồi `vao_vi` (cần SĐT đơn) — **`da_nhan` của đơn thử chưa thu hồi** (mục 6) |
| `orders.js:2271` | xoá đơn: xoá dòng mã chưa dùng `claimed_at IS NULL AND diem_nhan_luc IS NULL` |
| `server/routes/signup-codes.js:47–74` `kiemDonCuaMa` | danh sách trắng `completed` + `paid`; `DON_DA_HUY` / `DON_DA_HOAN` / `BILL_CHUA_THANH_TOAN` |
| `signup-codes.js:96–99` `billSdtKhac` | bill có SĐT → chỉ SĐT đó |
| `signup-codes.js:151–165` `docCauHinhNhanDiem` | `bat`, `heSo` (≥ 1, mặc định 2), `hanGio` (mặc định 24), `chiLanDau` |
| `signup-codes.js:173–309` `nhanDiemMaBill` | kiểm ngoài giao dịch → `tinhDiemNhanMa` → giao dịch: chiếm mã `diem_nhan_luc IS NULL` (+ chỉ-lần-đầu, + đơn còn completed) → INSERT earn → `truDiemHoan`; ròng ≤ 0 → rollback cả lần |
| `signup-codes.js:314–` `nhanMaUuDai` | `signup_enabled` tắt → 400 `UU_DAI_DANG_TAT` |
| `server/utils/nhanDiem.js:31–43` `tinhDiemNhanMa` | `DON_FLASH_KHONG_DIEM` · `TICH_DIEM_DANG_TAT` · `CAU_HINH_DIEM_SAI` · `DON_KHONG_DU_DIEM` · `KHONG_THEM_DIEM` |
| `server/utils/diemThat.js` `truDiemHoan` | trừ điểm theo tiền đã trả vào tài khoản — ghi `adjust` trong giao dịch |
| `server/routes/kh/index.js:233` `GET /quan`, `:307` `chanChuaDongY`, `:449` `/diem`, `:496` `/vi`, `:555–565` | hai cửa cũ = `nhanQuaToken(ham, loai)`: giữ lượt → hàm quầy với SĐT từ token |
| `server/utils/maKhach.js:26–27, :136–146` `giuLuotNhanMa` | ≤ 10 / SĐT / giờ, ≤ 30 / IP / giờ, chung mọi loai trừ `mat_khau_sai`; trả true / false (không biết chờ bao lâu) |
| `server/index.js:61` + `utils/ipKhach.js` | `req.ip` đã là IP thật (Cloudflare) — dùng như cửa cũ |
| `server/routes/kh/loi.js:13–71` | `QUA_NHIEU_LAN` 429; `thanLoi(code, them)` thêm trường; `/don` đã dùng `thu_lai_sau_giay` (`utils/donApp.js:365`) |
| `server/utils/lichSuVi.js:31` | `tien_le` → "Tiền lẻ làm tròn đơn tiền mặt"; **`tien_thua` rơi vào "Quán điều chỉnh số dư"**; `ma_don` chỉ khi đơn là của chính khách |
| `server/utils/diemKhach.js:17–29` `layDiemKhach` | lịch sử điểm trả nguyên `reason` |
| `server/utils/doiSoat.js:161, :214–222, :232` | khối `lam_tron` có sẵn (`da_nhan`, `cho`, `het_han` theo `created_at + hạn`); ranh giới `>` lệch cửa nhận (xem Phát hiện) |
| `server/routes/hoaDon.js:67–93` `dungMaNhanDiem` | bill: khách có SĐT → không ô mã; `tien_thua` khi `cho` còn hạn; chưa có giờ hết hạn |
| `client/src/utils/hoaDon.js:26–30, :36, :154–163, :254–299` | `CHU_LAM_TRON.tien_thua` / `ma_tien_thua` "MÃ VOUCHER…(24 giờ)"; `chu_qr` "đăng ký tài khoản — mã điểm điền sẵn"; QR mang `?ma=` khi mã còn dùng |
| `client/src/components/InvoicePrint.jsx:307–316`, `InvoicePreview.jsx:626–643` | tờ dự phòng in `signup_code` nguyên chuỗi + `signup_loi` của máy chủ |
| `server/database.js:1216, :1220, :1434–1454` | `invoice_kh_url` mặc định `''`; `invoice_chu_chu_qr` seed; bảng `pos_signup_codes` (`code` UNIQUE) |
| `client/src/pages/Settings.jsx:120–131, :1282, :1342–1356` | thẻ "Nhân điểm từ mã bill" + thẻ "Ưu đãi khách mới" (công tắc `signup_enabled`) |
| `cong_cu/gia_lap/bat_bien.js:140–200` I8 | mã đã nhận điểm (`diem_nhan_luc`) → đơn vãng lai phải có đúng `round(g × k)` — **luật ×1 mới sẽ bị báo lệch** → sửa I8 (mục 7) |
| `cong_cu/gia_lap/bat_bien.js:463–478` I21 | `da_nhan` ⇔ Σ dòng ví `tien_le` + `tien_thua` của đơn = `lam_tron` |
| `kiem_tra_truoc_khi_giao.js:431–480` E9 | phép tĩnh: `/claim`, `/nhan-diem` gọi `kiemDonCuaMa` và dùng kết quả TRƯỚC lệnh ghi ; `:489–503` (P20-v4) neo trong khối `/nhan-diem` (từ `router.post('/nhan-diem'` tới `router.` kế): UPDATE `… AND diem_nhan_luc IS NULL` → `if (!X \|\| X.changes === 0) { await tx.rollback(); return` → `INSERT INTO pos_point_transactions` |
| `server/utils/doiSoat.js:354–366` D1 | SĐT có ≥ 2 dòng `diem_nhan_phone` → báo lệch (khi chỉ-lần-đầu bật) |
| `server/utils/xoaTaiKhoan.js:55`, `server/utils/donThu.js:48–57` | danh sách cột SĐT của `pos_signup_codes` (ẩn danh khi xoá tài khoản; dọn dữ liệu thử) |
| `client/src/pages/Customers.jsx:185` (NGOÀI Phạm vi) | quầy thêm khách có ô "mã bill" → gọi `/signup-codes/claim` |
| `ban_mau_pos/ban_mau_pos.html:697, :718–722, :823`; `ban_mau_pos/thu/thu_lamtron.js` | bản mẫu: dòng tiền thừa "nhập mã voucher … (24 giờ)", ô "MÃ NHẬN ĐIỂM" mã liền, "QR nhận điểm" |

**Chưa đọc:** project doc `claude/TRA_LOI_APPKH_GUI_POS_16122026.md` (không có trong kho) — kế hoạch theo chữ phiếu.

## 2. Mã 8 chữ số (Nghiệm thu 1)

- File mới `server/utils/maBill.js` (~35 dòng) — MỘT chỗ cho luật mã: `MA_BILL = { do_dai: 8, nhom: [4, 4] }`, `sinhMaBill()` = `crypto.randomInt(0, 10^8)` đệm 8 số
  (ngẫu nhiên an toàn — không `Math.random`), `chuanMa(s)` (bỏ dấu cách / gạch, chữ hoa), `dangMa(s)` (8 số MỚI hoặc 6 ký tự bảng cũ `[A-HJKMNP-Z2-9]` — mã cũ),
  `hetHanMa(issuedAt, hanGio)` → giờ VN `YYYY-MM-DDTHH:mm:ss`, `conHanMa(issuedAt, hanGio, bayGio)` (MỘT vị từ hạn: còn hạn khi bây giờ ≤ hết hạn — đúng
  luật cửa cũ `daQua > hanGio`).
- `ghiMaBill` (`orders.js:216`) gọi `sinhMaBill()` thay `generateVoucherCode()` → mọi mã MỚI 8 số, cả hai lối sinh (trong / ngoài giao dịch). Chống trùng giữ
  vòng 5 lần (`code` UNIQUE). Mã cũ 6 ký tự không đụng 8 số (khác độ dài). `generateVoucherCode` giữ cho voucher.
- Độ khó đoán: 10⁸ tổ hợp; mã còn sống = bill trong 24 giờ (≈ 600) → mỗi lần đoán trúng ≤ 6·10⁻⁶; trần 10 lần / SĐT / giờ, 30 / IP / giờ → ≤ 4,3·10⁻³ / IP / ngày,
  trúng được ≤ 999đ + điểm một đơn (đã duyệt X11 của 1a).

## 3. Cửa mới `POST /api/kh/nhap-ma-bill` (Nghiệm thu 3, 4)

**Chỗ đặt:** route ở `kh/index.js` (cạnh hai cửa cũ): `chanChuaDongY` → giữ lượt `giuLuotNhanMa(sdt, req.ip, 'nhap_ma_bill')` (chung trần với hai cửa cũ) → hàm
`nhapMaBill` đặt trong `signup-codes.js` (cạnh `nhanDiemMaBill`, dùng chung `kiemDonCuaMa`, `billSdtKhac`, `docCauHinhNhanDiem`). SĐT LUÔN từ token.

**Thứ tự (lỗi trước khi ghi KHÔNG tiêu mã, KHÔNG ghi gì):**
1. `chuanMa`; sai dạng (7 số, 9 số, chữ lạ…) → 400 `MA_SAI_DANG` (mã MỚI, X6). Đúng dạng mà không có dòng → 404 `MA_KHONG_TON_TAI`.
2. Dòng mã đã nhận qua cửa mới (`nhap_luc` có): CÙNG SĐT → **200 y kết quả lần trước** + `da_nhan_truoc: true` (gửi lại an toàn); SĐT khác → 409 `MA_DA_DUNG`.
3. Hết hạn (`conHanMa` sai) → 400 `MA_HET_HAN` "Mã đã hết hạn lúc HH:mm dd/mm" — không điểm, không tiền thừa (X7).
4. `kiemDonCuaMa` (đơn huỷ / đơn thử — là đơn `cancelled` / hoàn / chưa thu → `DON_DA_HUY` · `DON_DA_HOAN` · `BILL_CHUA_THANH_TOAN` · …).
5. Đơn có SĐT (khách có tài khoản — điểm + tiền lẻ đã cộng lúc bán): SĐT khác → 400 `BILL_SDT_KHAC` (có sẵn); chính chủ → 409 `DON_DA_TICH_DIEM` (mã MỚI, X2).
6. Tính hai phần (chỉ đọc):
   - **Tiền thừa** = `lam_tron` khi đơn `tien_le_trang_thai = 'cho'` (khác → 0).
   - **Điểm** = `tinhDiemNhanMa` (hàm sẵn có) với hệ số áp dụng: công tắc nhân điểm tắt → ×1, `ly_do_diem NHANDIEM_DANG_TAT`; chỉ-lần-đầu bật mà SĐT đã nhận
     điểm qua mã trước → ×1, `ly_do_diem SDT_DA_NHAN`; còn lại × `heSo`. Lỗi của `tinhDiemNhanMa` (Flash, tích điểm tắt, cấu hình sai, không đủ điểm) → 0 điểm +
     `ly_do_diem` mã đó; mã đã nhận điểm qua cửa cũ `/nhan-diem` → 0 điểm + `MA_DA_NHAN_DIEM`.
   - Không có gì để nhận (0 điểm VÀ 0 tiền thừa) → 400 với mã của `ly_do_diem` (như cửa cũ hôm nay — mã KHÔNG bị tiêu).
7. **MỘT giao dịch** (`ghiNhapMa`):
   - Chốt mã: `UPDATE pos_signup_codes SET nhap_luc, nhap_phone WHERE id = ? AND nhap_luc IS NULL AND EXISTS (đơn còn completed)` + `changes === 1`; 0 → rollback,
     đọc lại → bước 2 (gửi lại / 409) hoặc lỗi đơn của `kiemDonCuaMa` (huỷ chen giữa).
   - Tiền thừa: `UPDATE pos_orders SET tien_le_trang_thai = 'da_nhan' WHERE id = ? AND tien_le_trang_thai = 'cho' AND status = 'completed'` + `changes === 1` →
     `ghiVi(loai 'tien_thua', +lam_tron, orderId, ghiChu "Tiền thừa đơn #<số bill>")` (hàm ví sẵn có); `changes 0` → tiền thừa 0.
   - Điểm: hàm chung `ghiDiemMaBill(tx, …)` (mục 4) — chiếm `diem_nhan_luc IS NULL` (+ chỉ-lần-đầu khi ×heSo) → INSERT earn reason "Điểm đơn #<số bill> (×k)" →
     `truDiemHoan`. Ròng ≤ 0, hoặc chỉ-lần-đầu thua đua → rollback cả giao dịch rồi chạy lại MỘT lần với phần điểm hạ bậc (×1 / bỏ điểm + `ly_do_diem`) — không
     dùng SAVEPOINT (Turso chưa kiểm). Tối đa 3 lượt.
   - Ghi `nhap_kq` (JSON `{ diem, he_so, ly_do_diem, tien_thua }`) để trả lại y nguyên khi gửi lại.
8. **Trả 200:** `{ success, diem, he_so, ly_do_diem, tien_thua, so_du_vi, tong_diem, het_han_luc, da_nhan_truoc, ma_don }` — `diem` ròng, `he_so` 1 khi không nhân,
   `ly_do_diem` `{ code, error }` | `null`, `tien_thua` số nguyên (0 khi không có, không null), `so_du_vi` / `tong_diem` sau giao dịch, `het_han_luc` giờ VN.
9. **429:** `QUA_NHIEU_LAN` + `thu_lai_sau_giay` (X1 — tên trường) = số giây tới khi lượt cũ nhất trong cửa sổ 1 giờ hết tính (hàm mới `giayChoNhanMa(sdt, ip)`
   trong `maKhach.js`, ~12 dòng, giờ qua `getNow` — không `Date.now` trần), số nguyên ≥ 1. Cùng trường thêm cho 429 của hai cửa cũ (chỉ THÊM).

**Phép tĩnh mới** (`kiem_tra_truoc_khi_giao.js`, chỉ THÊM — khuôn E9): `nhapMaBill` gọi `kiemDonCuaMa` và dùng kết quả TRƯỚC `beginTransaction(`.

## 4. Hai cửa cũ — MỘT đường cộng điểm (Nghiệm thu 7)

- **A (chọn):** tách phần ghi điểm trong giao dịch của `nhanDiemMaBill` (chiếm `diem_nhan_luc` + INSERT earn + `truDiemHoan`) thành `ghiDiemMaBill(tx, …)` trả
  `{ diemCong, diemTru }` | `{ chiemHong }`; `/nhan-diem` (quầy + App cũ) và cửa mới cùng gọi → **một đường ghi điểm cho mọi mã**. `/nhan-diem` giữ đủ hành vi
  (lời, mã lỗi, rollback khi ròng ≤ 0). Thêm vào câu chiếm của nó `AND nhap_luc IS NULL` (nối SAU chuỗi cũ — chuỗi `… AND diem_nhan_luc IS NULL` bị E9 neo) →
  mã đã nhận qua cửa mới thì cửa cũ báo `MA_DA_NHAN_DIEM`. Ngược lại: cửa cũ nhận điểm trước thì cửa mới thấy `diem_nhan_luc` có → điểm 0 + `MA_DA_NHAN_DIEM`,
  tiền thừa VẪN nhận (đúng một lần, cổng `= 'cho'`). ~+15 dòng.
- B (bỏ): `/api/kh/nhan-diem` gọi thẳng `nhapMaBill` rồi đổi dạng trả về cũ — đổi hành vi App cũ (×1 khi tắt, thành công một phần) mà App cũ không hiểu; dài hơn.
- **"Mã khuyến mãi khách mới qua QR bill" — tắt an toàn (X4):** bước nâng cấp 095 đặt `signup_enabled = '0'` một lần; Settings.jsx bỏ thẻ "Ưu đãi khách mới"
  (không còn chỗ bật lại). `/nhan-ma-bill` (App cũ) và `/claim` (quầy) trả 400 `UU_DAI_DANG_TAT` có sẵn — không 500, không mã mới. Bill: `orders.js` / `hoaDon.js`
  đọc `signup_enabled` → tự hết câu "ưu đãi khách mới".

## 5. Cấu hình + câu lịch sử (Nghiệm thu 5, 6)

- `GET /api/kh/quan` thêm `ma_bill: { do_dai: 8, nhom: [4, 4] }` (hằng `MA_BILL` của `maBill.js`) — cửa có sẵn, không thêm cửa.
- `lichSuVi.js` `phanLoai`: `tien_le` + → "Tiền lẻ đơn #<số bill>"; `tien_thua` → `loai 'tien_thua'` "Tiền thừa đơn #<số bill>" (thu hồi đơn thử: "Thu hồi tiền …
  đơn thử"). Số bill = phần cuối mã đơn (`soHdCuaMa`, số in to trên bill — X8). Đọc số bill từ đơn của dòng ví (JOIN sẵn có) — không lộ SĐT / tên ai.
- Điểm: dòng earn của mã ghi `reason` "Điểm đơn #<số bill> (×2)" (cửa mới); `GET /diem` trả `reason` như hôm nay.

## 6. Bill, tờ dự phòng, đối soát, huỷ (Nghiệm thu 1, 2, 8, 9 + K4)

| Chỗ | Sửa |
|---|---|
| `hoaDon.js` `dungMaNhanDiem` | thêm `het_han_luc` (= `hetHanMa`); hạn dùng `conHanMa` (một vị từ) |
| `client/src/utils/hoaDon.js` | hàm `nhomMa(ma)` ("48217730" → "4821 7730"; mã cũ giữ nguyên); ô mã in mã đã nhóm + "Nhập mã trong App trước HH:mm dd/mm" (giờ từ `het_han_luc`); dòng `tien_thua` "Tiền thừa +499đ — nhập mã bill trong App trước HH:mm dd/mm"; `ma_tien_thua` bỏ chữ "VOUCHER"; **QR luôn `duongQr(url, null)`** (không `?ma=`); `chu_qr` mặc định "Quét để tải App Tứ Quý Đường" |
| `InvoicePreview.jsx` (tờ dự phòng) | `signup_code` in qua `nhomMa`; câu `signup_loi` do máy chủ gửi |
| `orders.js:1556–1582` | `signup_nhan` / `signup_loi` có dấu: "MÃ NHẬN ĐIỂM" + "Nhập mã trong App trước HH:mm dd/mm" (+ " · Tiền thừa +499đ" khi `cho`); thêm `ma_bill_het_han` |
| bước nâng cấp `095_nhap_ma_bill.js` | `pos_signup_codes` thêm `nhap_luc TEXT`, `nhap_phone TEXT`, `nhap_kq TEXT` (`themCot`, tự sao lưu); đặt `signup_enabled = '0'`; `invoice_kh_url` = `https://tuquyduong.com/tai` CHỈ khi đang trống hoặc còn `{ma}`; `invoice_chu_chu_qr` đổi CHỈ khi còn đúng câu mặc định cũ (X5) |
| `doiSoat.js:219–222` | ranh giới "còn hạn" theo CÙNG vị từ cửa nhận (`≥` thay `>`) — đúng giây hết hạn không còn bị đếm "hết hạn" khi khách vẫn nhận được |
| `orders.js` `huyTienLe` (K4) | đơn thử có tiền thừa đã nhận (`da_nhan`) → thu hồi bằng dòng `tien_thua` âm vào ví NGƯỜI đã nhận (SĐT của dòng ví, đơn vãng lai không có SĐT), → `huy` — cùng luật X6 của 1a |
| `orders.js:2271` (xoá đơn, K4) | không xoá dòng mã đã nhận qua cửa mới (`AND nhap_luc IS NULL`) |
| `ban_mau_pos/ban_mau_pos.html` + `thu/thu_lamtron.js` | CHỈ dòng mã 8 số 2 nhóm + giờ hết hạn + QR "Quét để tải App" (luật 16.12, phiếu cho phép) |

Đối soát (Nghiệm thu 8): khối `lam_tron` đã có `da_nhan` / `het_han`; nhận qua cửa mới chuyển `cho → da_nhan` đúng một lần (cổng) → "chờ" giảm, "đã nhận" tăng,
tổng làm tròn không đổi; dòng ví `tien_thua` không vào két / nạp (chỉ vào "quán giữ hộ" qua `LOAI_TINH_VAO_VI`). I21 đạt vì cùng giao dịch ghi cả trạng thái lẫn dòng ví.

## 7. Bất biến giả lập + hợp đồng (Nghiệm thu 10)

- `bat_bien.js` I8: mã nhận qua cửa mới → hệ số từ `json_extract(nhap_kq, '$.he_so')`, CHỈ chấp nhận `1` hoặc hệ số cài đặt (trọng tài vẫn so số tay); mã cửa cũ → `k`
  như cũ. ~5 dòng. I21 không đổi.
- `HOP_DONG_API_KH.md` v60: cửa `POST /nhap-ma-bill` (thân, trả, mọi `code` + câu, mọi `ly_do_diem` + câu, 429 + `thu_lai_sau_giay`), `/quan` `ma_bill`, `/vi`
  `loai tien_thua` + câu mới, `/diem` câu "Điểm đơn #… (×k)", hai cửa cũ "sắp bỏ" (vẫn chạy, một mã một lần), `/nhan-ma-bill` luôn `UU_DAI_DANG_TAT`, QR không
  `?ma=`; bảng máy đọc + nhật ký. Chỉ THÊM.

**`ly_do_diem` (đủ mã — mỗi mã một câu trong hợp đồng):** `NHANDIEM_DANG_TAT` (×1) · `SDT_DA_NHAN` (×1) · `MA_DA_NHAN_DIEM` · `DON_FLASH_KHONG_DIEM` ·
`TICH_DIEM_DANG_TAT` · `CAU_HINH_DIEM_SAI` · `DON_KHONG_DU_DIEM` · `KHONG_THEM_DIEM`.
**`code` lỗi của cửa:** `CHUA_DONG_Y` 403 · `QUA_NHIEU_LAN` 429 · `MA_SAI_DANG` 400 (mới) · `MA_KHONG_TON_TAI` 404 · `MA_DA_DUNG` 409 · `MA_HET_HAN` 400 ·
`MA_KHONG_GAN_DON` 400 · `KHONG_THAY_DON` 404 · `DON_DA_HUY` 400 · `DON_DA_HOAN` 400 · `DON_KHONG_HOP_LE` 400 · `BILL_CHUA_THANH_TOAN` 400 · `BILL_SDT_KHAC` 400 ·
`DON_DA_TICH_DIEM` 409 (mới) · 8 mã `ly_do_diem` ở trên (400, khi không có gì để nhận) · `LOI_MAY_CHU` 500.

## 8. Ca thử — ánh xạ 1-1 với Nghiệm thu (số mong đợi viết TAY)

Bài mới `cong_cu/thu_LAMTRON1b.js` (máy chủ thật trên kho tạm, khuôn `thu_LAMTRON1.js`). Cài đặt ca: tích điểm 1 điểm / 1.000đ, hệ số 2, hạn 24 giờ.

| NT | Ca | Mong đợi (tay) |
|---|---|---|
| 1 | 30 đơn mới (vãng lai, có SĐT, đơn `cho`, đơn không tiền thừa) | mọi mã `^\d{8}$`, không trùng; `ghiMaBill` không còn gọi `generateVoucherCode` (đột biến "quay lại Math.random 6 ký tự" BẮT) |
| 1 | bill đơn 42.501 TM vãng lai in lúc `2026-12-17T10:05:30` | ô mã "4821 7730"-dạng `\d{4} \d{4}`, "trước 10:05 18/12"; `het_han_luc` `2026-12-18T10:05:30` |
| 1 | mã cũ 6 ký tự (đơn `cho` dựng bằng mã cũ) còn hạn | 200, tiền thừa vào |
| 2 | bill mọi đơn có QR | QR = `invoice_kh_url` không `?ma=` (kể cả khi mẫu có `{ma}`); bước 095: trống → `…/tai`, `…?ma={ma}` → `…/tai`, URL khác chủ quán gõ → giữ |
| 3 | vãng lai 42.501 → +499 chờ → nhập trong hạn | 200: `tien_thua 499`, ví +499 (dòng `tien_thua` "Tiền thừa đơn #…"), `diem 84` (42 × 2), `he_so 2`, `ly_do_diem null`, đơn `da_nhan` |
| 3 | nhập lại cùng khách | 200 cùng số, `da_nhan_truoc true`, ví / điểm không đổi |
| 3 | khách khác nhập mã đã nhận | 409 `MA_DA_DUNG`, không ghi |
| 3 | 23:59:59 sau giờ in | nhận được; **24:00:00** nhận được (ranh giới); 24:00:01 → 400 `MA_HET_HAN` "hết hạn lúc 10:05 18/12", ví / điểm / đơn không đổi |
| 3 | công tắc nhân điểm tắt | 200, `diem 42`, `he_so 1`, `ly_do_diem.code NHANDIEM_DANG_TAT`, tiền thừa 499 vào |
| 3 | chỉ-lần-đầu bật, khách đã nhận qua mã khác | 200, `diem 42`, `he_so 1`, `SDT_DA_NHAN`, tiền thừa VẪN vào |
| 3 | đơn Flash có tiền thừa | 200, `diem 0`, `DON_FLASH_KHONG_DIEM`, tiền thừa vào |
| 3 | đơn Flash không tiền thừa | 400 `DON_FLASH_KHONG_DIEM`, mã không bị tiêu (nhập lại vẫn cùng lỗi, `nhap_luc` NULL) |
| 3 | đơn của khách có TK, chính chủ / khách khác | 409 `DON_DA_TICH_DIEM` / 400 `BILL_SDT_KHAC`, không ghi |
| 3 | đơn huỷ sau khi in; đơn thử; đơn duyệt hoàn | 400 `DON_DA_HUY` / `DON_DA_HUY` / `DON_DA_HOAN`, không cộng gì |
| 3 | đua: `Promise.all` 2 lần cùng mã cùng khách; 2 khách khác nhau | đúng MỘT dòng ví +499, một dòng earn; lần thua = 200 `da_nhan_truoc` / 409 `MA_DA_DUNG` |
| 3 | đua huỷ đơn và nhập mã | khách luôn có lại đúng 43.000 (42.501 TM hoàn + 499 ví, hoặc 43.000 TM) |
| 3 | mã sai: 7 số · 9 số · "ABCDEFGH" · 8 số không có | 400 `MA_SAI_DANG` ×3 · 404 `MA_KHONG_TON_TAI` |
| 3 | mã có dấu cách / gạch "4821-7730" | nhận như mã liền |
| 4 | 11 lần trong giờ (cùng SĐT); 31 lần cùng IP khác SĐT | lần 11 / 31 → 429, `thu_lai_sau_giay` số nguyên đúng (lượt cũ nhất + 3600 − bây giờ, đẩy giờ trên kho tạm); hai cửa cũ cũng có trường |
| 4 | mỗi `code` + `ly_do_diem` máy chủ trả | có trong hợp đồng kèm đúng câu (`thu_HOPDONG_KH.js` + ca so chữ) |
| 5 | `GET /quan` | `ma_bill { do_dai: 8, nhom: [4, 4] }` |
| 6 | `GET /vi`, `GET /diem` sau nhận | "Tiền thừa đơn #<số bill>", "Tiền lẻ đơn #<số bill>" (đơn có TK), "Điểm đơn #<số bill> (×2)" |
| 7 | nhận qua cửa mới rồi `/nhan-diem` cũ cùng mã; ngược lại | cửa cũ 400 `MA_DA_NHAN_DIEM`; ngược lại cửa mới 200 `diem 0` + `MA_DA_NHAN_DIEM`, tiền thừa vào; tổng điểm đúng MỘT lần |
| 7 | `/nhan-ma-bill` (App cũ) sau bước 095 | 400 `UU_DAI_DANG_TAT`, không 500 |
| 8 | đối soát ngày trước / sau nhận; đơn quá hạn | `cho` 499 → 0, `da_nhan` 0 → 499, `tong` không đổi; quá hạn: `het_han` 499; đúng giây hết hạn: `cho` (cùng vị từ); bất biến I21 + I8 đạt |
| 9 | tờ dự phòng (`InvoicePreview` với dữ liệu `POST /orders`) | mã "xxxx xxxx" + câu giờ hết hạn + tiền thừa |
| K4 | đơn thử có tiền thừa đã nhận | dòng `tien_thua` âm vào ví người nhận, đơn `huy`, I21 đạt |
| K4 | xoá đơn có mã đã nhận qua cửa mới | dòng mã còn |
| K5 | quầy in bill mới y 1a (đơn TM có TK, CK, tròn sẵn, nạp / gift); đơn CK không tiền thừa; `/nhan-diem` cũ với mã chưa dùng | y như hôm nay (chỉ khác mã 8 số + giờ hết hạn + QR không mã) |

Đột biến (`dot_bien.py`, mỗi chỗ vá ≥ 1 `VS-` + 1 `BV-`): bỏ chốt `nhap_luc IS NULL` · bỏ cổng `= 'cho'` · bỏ hạn · hạn đo bằng `Date.now` trần · bỏ hệ số (luôn ×1) ·
nhân cả khi tắt · cộng tiền thừa cả khi quá hạn · mã về `Math.random` 6 ký tự · bỏ `kiemDonCuaMa` · bỏ `billSdtKhac` · bỏ chặn đơn có TK · cửa cũ thiếu `nhap_luc` ·
`thu_lai_sau_giay` cố định · QR còn `?ma=` · đối soát ranh giới `>` · đơn thử không thu hồi `da_nhan` · I8 nhận mọi hệ số.

Bài cũ có thể phải sửa (luật §6.7–6.9 — chạy bản GỐC trên code mới trước khi xếp mục): `thu_HD1.js` (QR `?ma=`, chữ `chu_qr`), `thu_LAMTRON1.js` (chữ tiền thừa),
`thu_P20.js` / `thu_P2223.js` / `thu_KHAPI2.js` (dạng mã 6 ký tự nếu có), `thu_HOPDONG_KH.js` (bảng máy đọc), `ban_mau_pos/thu/thu_lamtron.js`.

## 9. Đường song song (K4) + luồng hợp lệ không được chặn (K5)

- Lối SINH mã: một hàm `ghiMaBill` (2 chỗ gọi). Lối NHẬN mã: cửa mới + `/nhan-diem` (quầy, App cũ) + `/claim` (tắt) → chốt chung `nhap_luc` / `diem_nhan_luc`.
- Lối đổi `tien_le_trang_thai`: bán (`vao_vi` / `cho`), cửa mới (`cho → da_nhan`), huỷ / đơn thử (`huyTienLe`), duyệt hoàn (không đổi — Phát hiện).
- Lối đọc hạn mã: cửa mới, `/nhan-diem`, `/claim`, bill (`hoaDon.js`), đối soát → `conHanMa` / cùng phép `≥`.
- Lối in mã: bill HD-1 (`client/src/utils/hoaDon.js`), tờ dự phòng (`InvoicePreview`), bill App (`dongHoaDon.js` — cố ý không in ô mã / QR), bản mẫu.
- Luồng hợp lệ: khách vãng lai nhập mã trong hạn (mới + cũ) · đơn không tiền thừa nhận điểm · đơn chỉ có tiền thừa (Flash) · App cũ `/nhan-diem` với mã chưa nhận ·
  gửi lại cùng khách · quầy bán mọi cách trả (K5 bảng 8).

## 10. Câu cần chủ quán xác nhận (mỗi câu có đề xuất)

- **X1.** Tên trường 429: phiếu ghi `thu_lai_sau`; hợp đồng đã có `thu_lai_sau_giay` (đặt đơn). **Đề xuất: `thu_lai_sau_giay`** — một tên cho mọi cửa (luật "cùng tên").
- **X2.** Đơn của khách có tài khoản (đã tích điểm + tiền lẻ lúc bán): chính chủ nhập mã → 409 `DON_DA_TICH_DIEM` "Đơn này đã tích điểm vào tài khoản lúc mua";
  người khác → 400 `BILL_SDT_KHAC` (có sẵn). **Đề xuất: duyệt.**
- **X3.** "Chỉ lần đầu": lần đầu = mã ĐẦU TIÊN khách nhận được điểm (kể cả lần nhận ×1 lúc nhân điểm đang tắt). **Đề xuất: duyệt** (đúng "nhân điểm đơn đầu").
- **X4.** Tắt ưu đãi khách mới qua mã bill: bước 095 đặt công tắc tắt + bỏ thẻ "Ưu đãi khách mới" ở Cài đặt; App cũ gọi → "Chương trình ưu đãi khách mới hiện
  đang tắt". **Đề xuất: duyệt.**
- **X5.** QR: giữ ô Cài đặt "đường dẫn QR" (không viết cứng); bước 095 điền `https://tuquyduong.com/tai` khi ô đang trống / còn `{ma}`; chữ cạnh QR đổi thành
  "Quét để tải App Tứ Quý Đường" khi bạn chưa sửa chữ đó. **Đề xuất: duyệt.**
- **X6.** Mã sai dạng (không phải 8 số / mã cũ 6 ký tự) → 400 `MA_SAI_DANG` "Mã gồm 8 chữ số in trên bill" (mã lỗi mới); đúng dạng mà không có → 404. **Đề xuất: duyệt.**
- **X7.** Quá hạn: cả điểm lẫn tiền thừa không nhận (luật mã bill hôm nay: hết hạn là hết) — báo giờ hết hạn. **Đề xuất: duyệt.**
- **X8.** "Đơn #…" trong câu lịch sử = số bill in to trên bill (phần cuối mã đơn). **Đề xuất: duyệt.**
- **X10.** Giờ hết hạn tính từ giờ in + cài đặt "hạn mã" HIỆN TẠI (như mọi cửa hôm nay). Bạn đổi số giờ hạn thì bill đã in trước đó lệch giờ in. **Đề xuất: giữ như hôm
  nay** (ít khi đổi; lưu giờ hết hạn vào từng mã phải sửa thêm 5 chỗ đọc hạn).
- **X11.** `client/src/pages/Customers.jsx:185` (ngoài Phạm vi): ô "mã bill" khi quầy thêm khách gọi cửa ưu đãi khách mới — sau khi tắt thì gõ mã luôn báo
  "đang tắt" (khách vẫn được lưu). **Đề xuất: thêm `client/src/pages/Customers.jsx` vào Phạm vi để bỏ ô đó** — hoặc để việc sau (chỉ là câu báo thừa).
- **X9.** Phát hiện (thuộc 1a): đơn vãng lai `cho` bị duyệt hoàn vẫn đếm "chờ nhận" → "hết hạn" ở Đối soát. **Đề xuất: sửa luôn trong 1b** (1 điều kiện
  `status = 'completed'` ở 2 câu đếm `doiSoat.js`, có ca thử) — hoặc để việc sau.

## 11. Ngân sách (phiếu: ~800, trần 1.200)

Máy chủ: `maBill.js` ~35 · cửa mới + `ghiDiemMaBill` ~130 · `orders.js` ~25 · `kh/index.js` + `maKhach.js` + `loi.js` ~30 · `lichSuVi.js` ~6 · `hoaDon.js` ~4 ·
`doiSoat.js` ~2 · bước 095 ~25 → ~255. Quầy: `utils/hoaDon.js` ~20 · `InvoicePreview` ~3 · `Settings.jsx` ~−30 · bản mẫu ~15 · I8 ~5 · phép tĩnh ~12 ·
hợp đồng ~60 → ~100. Bài thử + đột biến ~450. **≈ 805 dòng.** Vượt 1.100 lúc làm → dừng, đề xuất chia (cửa nhập mã / bill + bản mẫu).

## 12. Soát kế hoạch (agent phụ chỉ đọc, vòng 1) — sửa vào kế hoạch (THẮNG các mục trên)

Agent kết luận: không ra ngoài Phạm vi, không phạm Cấm. Máy đã kiểm lại trong code từng điểm NẶNG (`doiSoat.js:354–366`, `xoaTaiKhoan.js:55`,
`donThu.js:48–57`, `kiem_tra_truoc_khi_giao.js:489–503`) — đúng.

| # | Soát thấy | Sửa trong kế hoạch |
|---|---|---|
| S1 NẶNG | ×1 vì `SDT_DA_NHAN` mà ghi `diem_nhan_phone` → phép D1 Đối soát báo lệch oan mọi khách quen | `diem_nhan_phone` CHỈ ghi khi lần nhận này là "lần đầu" của SĐT (X3); lần ×1 vì đã nhận trước → `diem_nhan_phone` NULL (người nhận nằm ở `nhap_phone`). Ca: khách nhận 2 mã → D1 không báo; đột biến "luôn ghi diem_nhan_phone" BẮT |
| S2 NẶNG | cột mới `nhap_phone` không có trong ẩn danh khi xoá tài khoản / dọn dữ liệu thử → lộ SĐT | thêm `nhap_phone` vào `xoaTaiKhoan.js:55` và `donThu.js` (`BANG_THEO_SDT`, `DONG_CON_CO_SDT`); `nhap_kq` không chứa SĐT. Ca: xoá tài khoản người đã nhập mã → `nhap_phone` ẩn danh; dọn dữ liệu thử giữ đơn có dòng của SĐT khác |
| S3 VỪA | tách `ghiDiemMaBill` ra ngoài khối `/nhan-diem` → E9 (P20-v4) đỏ | `ghiDiemMaBill` đặt NGAY sau `nhanDiemMaBill`, trước `router.post('/claim'` (trong khối E9 cắt), giữ ĐÚNG dạng `const chiem = await tx.run('UPDATE … AND diem_nhan_luc IS NULL' + …)` → `if (!chiem \|\| chiem.changes === 0) { await tx.rollback(); return …` → `INSERT INTO pos_point_transactions`. Không sửa phép kiểm. `npm test` xác nhận E9 xanh |
| S4 VỪA | cửa cũ cho A nhận điểm, rồi B (SĐT khác) nhận tiền thừa qua cửa mới | cửa mới: `diem_nhan_luc` có mà `diem_nhan_phone` ≠ SĐT token → 409 `MA_DA_DUNG`, không ghi. Ca thêm |
| S5 VỪA | đua đơn thử ↔ nhập mã: `huyTienLe` đọc lại thấy `da_nhan` rồi `return` → không thu hồi | sau lần đọc lại, rơi tiếp xuống nhánh thu hồi (`vao_vi` / `da_nhan`). Ca đua `Promise.all(đánh dấu thử, nhập mã)` → I21 đạt, ví người nhận về đúng |
| S6 VỪA | bill (`hoaDon.js:78–89`) tính điểm 0 khi nhân điểm tắt → ẩn ô mã, trong khi cửa mới cho ×1 | MỘT hàm hệ số `heSoNhapMa(ch, daNhanTruoc)` dùng cho cả bill và cửa mới; bill xét thêm `nhap_luc` (đã nhận → không hứa). Ca: tắt nhân điểm → bill hứa "+42 điểm" |
| S7 VỪA | tờ dự phòng in mã cho đơn có SĐT (bill chính không in) → khách nhập gặp 409 | `POST /orders` chỉ trả `signup_code` (và câu) khi đơn KHÔNG SĐT. Ca K5 |
| S8 NHẸ | cửa mới nhận 0 điểm rồi `/nhan-diem` cũ → `baoChiemHong` báo `SDT_DA_NHAN` | `nhanDiemMaBill` kiểm `dong.nhap_luc` sớm → 400 `MA_DA_NHAN_DIEM` |
| S9 NHẸ | giờ hết hạn theo cài đặt hiện tại | câu hỏi X10 (đề xuất giữ) |
| S10 NHẸ | mã 8 số có thể trùng mã giảm giá chủ quán đặt bằng số | `ghiMaBill` (dời vào `maBill.js`, nhận `q` — thử được bằng `q` giả) kiểm trùng cả `pos_discount_codes`. Ca: `q` giả báo trùng 4 lần → lần 5 ghi; trùng 5 lần → null |
| S11 | bỏ vòng "chạy lại tối đa 3 lượt" — đơn vãng lai không có tiền trả vào tài khoản (duyệt hoàn bị `kiemDonCuaMa` chặn; đền bù chỉ ghi ví đơn có SĐT) nên ròng ≤ 0 gần như không xảy ra | ròng ≤ 0 → rollback cả lần, 400 `KHONG_THEM_DIEM` (như cửa cũ); thua đua chỉ-lần-đầu / chiếm điểm → rollback, đọc lại, tính lại đúng MỘT lần. Giữ `nhap_kq` (để gửi lại trả đúng số cũ + I8) |
| S12 | ca thiếu | thêm: phép tĩnh `crypto.randomInt` trong `maBill.js` + không `Math.random` (đột biến "Math.random 8 số" BẮT); mã cũ 6 ký tự hết hạn → `MA_HET_HAN`; lời trả có đủ `so_du_vi`, `tong_diem`, `het_han_luc` đúng số tay; 401 không token, 403 `CHUA_DONG_Y` (không giữ lượt); `/claim` quầy → `UU_DAI_DANG_TAT`; tờ dự phòng đi qua `InvoicePrint.jsx` (thêm trường `ma_bill_het_han` vào bản chép ở `:314–316`) |
| S13 | Customers.jsx ngoài Phạm vi | Phát hiện + câu X11 |

Ngân sách sau sửa: +~40 dòng máy chủ, +~60 dòng bài thử → **≈ 905 dòng** (trần 1.200).
