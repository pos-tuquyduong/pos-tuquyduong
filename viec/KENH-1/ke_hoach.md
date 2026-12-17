# KENH-1 — Kế hoạch (CHỜ DUYỆT — việc tiền, máy dừng ở đây)

## Nói ngắn cho chủ quán

- **Việc này là gì:** thêm cách nhập đơn GrabFood · ShopeeFood · beFood · Xanh SM Ngon ở màn Bán hàng. Chọn kênh → menu đổi sang giá kênh,
  gõ mã đơn của sàn, bấm In → máy ghi đơn, trừ kho, in bill gắn túi + bill nội bộ + phiếu pha chế + tem ly. Tiền đơn sàn KHÔNG vào két;
  có báo cáo từng sàn và đối soát tiền sàn chuyển về theo tuần.
- **Mình đề xuất chia làm 2 việc** cho an toàn (mỗi việc soát riêng, gộp riêng): **KENH-1a** = cài đặt kênh + nhập đơn + in + huỷ "Sàn huỷ"
  + dòng "Đơn sàn" ở Đối soát ngày; **KENH-1b** = báo cáo tài chính từng sàn + đối soát tuần. Quán chưa có tài khoản sàn nên làm 1a trước là đủ dùng.
- **Bạn cần làm:** đọc mục **9 · Câu hỏi** (mỗi câu đã có đề xuất của mình — chỉ cần trả lời "đồng ý cả" hoặc sửa câu nào khác), và
  **câu Q1 là việc cần làm trước**: máy KHÔNG đọc được trang demo 13.12 (người gác chặn công cụ đọc artifact) — xin chat chép bản demo vào kho
  (vd `thiet_ke/demo_kenh.html`) để máy chép đúng hành vi đã duyệt. Kế hoạch dưới đây dựa trên demo cũ `thiet_ke/demo_dot2.html` tab 3 (01.11)
  + 9 câu trả lời trong phiếu.

---

## 0. Phát hiện then chốt (đã đọc code trong lượt này)

1. **Bất biến I6 sẽ báo ĐỎ mọi đơn sàn** nếu không thêm cột: `cong_cu/gia_lap/bat_bien.js:102-107` đòi
   `tiền mặt + CK + ví + ví mẹ + nợ = tổng đơn` cho MỌI đơn; Đối soát chạy bất biến này trên dữ liệu thật (`server/utils/doiSoat.js:1-9`).
   → thêm cột `pos_orders.san_tra` (tiền sàn thu hộ) và cộng vào I6. Không có cột này thì hoặc I6 đỏ, hoặc phải nhét tiền sàn vào cột tiền mặt /
   CK (làm sai két) — cả hai đều sai. Agent soát đã rà: ngoài I6 không bất biến nào khác báo đỏ đơn sàn.
2. **Mã ưu đãi trên bill hiện nay cho cả ĐIỂM**: sau khi tạo đơn, `orders.js:1466-1496` sinh mã `pos_signup_codes` gắn đơn; mã đó dùng ở
   `/signup-codes/nhan-diem` để nhận điểm của đơn (`signup-codes.js:49-74` chỉ kiểm đơn completed + paid). In mã này lên bill túi là **lỗ
   cộng điểm cho đơn sàn** (luật: đơn sàn không tích điểm). → Đề xuất Q4: bill túi in QR tới trang App (không mã) + câu "Quà chào mừng", KHÔNG sinh mã bill.
3. **Hoá đơn dồn phần lệch vào "Tiền mặt"**: `server/routes/hoaDon.js:35-41` `dungThanhToan` — đơn có tổng mà không cột tiền nào → dòng "Tiền mặt"
   trên bill. Phải thêm nhánh "Đã thanh toán qua <sàn>".
4. **Số hoá đơn đã có sẵn chỗ cho tiền tố kênh**: `helpers.js:22-47` `capSoHoaDon(tx, { kenh, now })` cấp số theo dãy chung mỗi ngày, cột `kenh`
   ('HD' / 'APP'); mã đơn `ORD-YYYYMMDD-<kênh><4 số>`, mọi chỗ in số bill đọc phần sau dấu '-' cuối (`soHdCuaMa`). Đơn sàn dùng tiền tố kênh
   (GF, SF, BE, XS…) → `ORD-20261215-GF0007` — không viết thêm bộ đếm nào. Số cấp ra phải gắn đơn (Đối soát `doiSoat.js:396` báo đỏ số trống).
5. **Huỷ đơn sàn tự hoàn 0đ**: `orders.js:1841-1867` `chiaHoan` / `hoanVi` hoàn = ví + tiền mặt + CK đã ghi trên đơn → đơn sàn (cả ba = 0, không SĐT)
   ghi KHÔNG khoản nào (không có dòng `pos_hoan_tien_mat` 0đ vì `if (ngoaiVi > 0)`). Đúng luật 5 "sàn giữ tiền" mà không phải sửa đường hoàn —
   chỉ cần ca thử khoá lại (K4) và lý do "Sàn huỷ" + chọn "đã pha / chưa pha" (trả kho qua `banHang.huyPhieuBan`, `orders.js:1958`).
6. **Ba đường tiền đã tự chặn đơn sàn**: đổi cách trả `don-mo-rong.js:136-140` (`tm <= 0 && ck <= 0` → 409 `TRA_KET_HOP`); yêu cầu hoàn `refunds.js:123`
   (đơn không trả bằng ví → 400); thu nợ (nợ 0 → `DA_THU_ROI`). Chỉ cần ca thử, không sửa.
7. **Đường tạo đơn quầy KHÔNG nhận giá từ màn**: `orders.js:518-534` giá dòng = `coLy.traCo` / `giaBanRieng` / topping tra DB; `taoDon`
   (`orders.js:214-233`) bỏ qua trường lạ. Nên "sửa giá chỉ đơn sàn" giữ được bằng cách **đơn sàn đi đường RIÊNG** (mục 1) — đường quầy không đổi một byte.
8. **Màn Báo cáo hiện KHÔNG có nút xuất Excel** (`client/src/pages/Reports.jsx` — không có xlsx/csv/download; Excel chỉ ở Sao lưu `backup.js`).
   Theo phiếu ("xuất Excel nếu màn Báo cáo hiện có xuất") → KENH-1b KHÔNG thêm xuất Excel; bảng kênh vẫn nằm trong file sao lưu Excel.
9. Bản mẫu hôm nay **273 đạt · 0 hỏng** (chạy `bash ban_mau_pos/chay_thu.sh` lượt này) — `DAC_TA.md` §7 còn ghi 266, CLAUDE.md ghi 186 (cũ).

---

## 1. Phương án lớn — đơn sàn đi đường nào

| | A. Nhánh `kenh` trong `taoDonGoc` (`orders.js:235-1566`) | **B. Đường riêng `server/kenh/` (CHỌN)** |
|---|---|---|
| Số dòng (riêng hàm tạo đơn) | ~110 dòng chen vào hàm tiền 1.330 dòng | ~170 dòng ở file mới (cả `server/kenh/` gồm Cài đặt + bảng giá ≈ 330), `orders.js` ~20 dòng (huỷ / xoá) |
| Rủi ro | phải TẮT từng vế (hạng, flash, đợt, mã, voucher, ví, điểm, giao, gói, nạp, gift) và MỞ nhận giá màn gửi ngay trong hàm của đơn quầy — đúng lỗ chủ quán lo (bán rẻ đơn quầy) | đường quầy giữ nguyên từng byte → K5 "đơn quầy y nguyên" đúng do cấu tạo; đường kênh chỉ có những gì đơn sàn được làm |
| Dùng lại | — | `coLy.traCo`, `giaBanRieng`, `dongTopping` (giá tra DB), `banHang.truKhoDon` (trừ kho), `capSoHoaDon`, `chongTrung.motLan` (bấm hai lần), `nhatKyCaiDat.boc`, `kiemPinChuQuan` |

Phiếu cấm "đổi đường tạo đơn quầy / App (ngoài nhánh kênh)"; LUAT §5 "đơn App đi đúng đường quầy" nói về App KH, không về sàn. Chọn **B**: ít rủi ro hơn,
số dòng tăng ~60 so với A — đáng, vì A đặt "nhận giá từ màn" vào chính hàm đơn quầy.

Bố trí theo LUAT §3 "mục nghiệp vụ mới": `server/kenh/tinh.js` (phép tính thuần, có bài thử) · `duLieu.js` (đọc / ghi CSDL) · `duong.js` (đường nối,
mount `/api/pos/kenh` ở `server/index.js`) · giao diện `client/src/pages/Kenh/` + phần nhỏ trong `BanHang/`.

---

## 2. KENH-1a — dữ liệu, máy chủ, in, huỷ

### 2a. Bước nâng cấp `server/nang_cap/089_ban_kenh.js` (số TẠM — chat đánh lại lúc gộp) · chỉ THÊM, sao lưu bảng cũ bị thêm cột
- `pos_kenh` (id, ten, tien_to UNIQUE, mau, bat 0/1, `cong_pn`, `phi_pn`, `thue_pn` — **phần nghìn, số nguyên** (25% = 250, 4,5% = 45: tính tiền
  bằng số nguyên, không số thực), thu_tu, luc_tao, luc_sua). Gieo 4 dòng **TẮT**: GrabFood `GF` · ShopeeFood `SF` · beFood `BE` · Xanh SM Ngon `XS`,
  số tạm theo demo 01.11 (+25% / phí 25%, 23%, 18%, 20% / thuế 4,5%) — chủ quán sửa trong Cài đặt. Số gieo là DỮ LIỆU, code không viết số nào.
- `pos_gia_kenh` (kenh_id, product_id, gia; khoá chính (kenh_id, product_id)) — "Giá riêng" cỡ Thường (Q5).
- `pos_don_kenh` (order_id PK, kenh_id, ma_san, `ma_san_chuan` (chữ hoa, bỏ khoảng trắng), ten_khach, tong_gia_kenh, giam_quan, phi_pn, thue_pn, phi, thue,
  du_kien_ve, nguoi, luc) + **UNIQUE (kenh_id, ma_san_chuan)** — chặn trùng ngay trong câu INSERT (chốt cuối), không chỉ ở giao diện.
  % chụp lúc bán: chủ quán đổi % sau không làm đổi số của đơn cũ. Giữ `phi / thue / du_kien_ve` dù tính lại được: báo cáo 1b đọc thẳng, đổi cách làm tròn
  sau này không làm đổi số đơn cũ; I21 canh một vế `du_kien_ve = total − phi − thue`.
- `pos_order_items` thêm `gia_kenh INTEGER` (giá kênh máy tự tính) + `sua_gia_boi TEXT` (tên người sửa; NULL = không sửa). `unit_price` = giá đã sửa.
- `pos_orders` thêm `san_tra INTEGER DEFAULT 0` (= tổng đơn sàn). Đơn sàn: `payment_method = 'san'`, `payment_status = 'paid'`, tiền mặt / CK / ví / nợ = 0,
  `discount` = 0 (giảm quán chịu chỉ ở `pos_don_kenh` — không lọt vào báo cáo mã giảm `reports.js:38`, `/discounts`), `customer_phone` NULL, `tien_hang_diem` 0.
- Sao lưu: 3 bảng mới vào `BACKUP_TABLES` (`backup.js:~100-140`) **và** `BANG_KHONG_KHOI_PHUC` (`backup.js:~235`) — % / giá riêng là lối đổi tiền
  (cùng lý do `pos_goi_nap`), đơn sàn là sổ tiền. Bảng `pos_kenh_chuyen` của 1b vào cùng hai danh sách ở 1b.
- Dọn dữ liệu thử: `pos_don_kenh` vào `server/utils/donThu.js:36` `BANG_THEO_DON` (bài `thu_KHSDT1.js` D14 dò mọi bảng có `order_id` sẽ đỏ nếu thiếu).

### 2b. `server/kenh/tinh.js` (thuần, ~70 dòng)
- `giaKenh(giaQuay, cong_pn)` = làm tròn tới 1.000 của `giaQuay × (1000 + cong_pn) / 1000`, tính nguyên: `Math.round(giaQuay * (1000 + cong_pn) / 1e6) * 1000`
  (nửa lên như demo). Có giá riêng → dùng giá riêng.
- `tienDon(dong, giam, phi_pn, thue_pn)` → `{ tong_gia_kenh, phi, thue, tong, du_kien_ve }`: tong_gia_kenh = Σ unit_price × SL; phí / thuế tính trên
  **tổng giá kênh** (như demo 01.11 — Q3), làm tròn tới đồng; tong (khách trả sàn) = tong_gia_kenh − giam; du_kien_ve = tong − phi − thue.
- `chuanMaSan(s)`: bỏ khoảng trắng, chữ hoa, 1–30 ký tự `[A-Z0-9-#]` → chuỗi | null.
- `kiemTienTo(s)`: 1–4 chữ cái hoa, KHÔNG phải 'HD' / 'APP' (dãy của quầy / App — `helpers.js:24`).

### 2c. `server/kenh/duong.js` + `duLieu.js` (~260 dòng)
| Đường | Quyền | Việc |
|---|---|---|
| `GET /kenh` | nhân viên đăng nhập | kênh ĐANG BẬT kèm bảng giá theo cỡ + topping (một đường cho quầy — chỉ để HIỂN THỊ, máy chủ tính lại lúc ghi) |
| `GET /kenh/tat-ca` | `manage_products` | mọi kênh + giá riêng (Cài đặt) |
| `POST /kenh`, `PUT /kenh/:id` (tên, màu, tiền tố, %, bật / tắt, thứ tự) | **chỉ chủ quán + PIN** (khuôn `goi-nap.js:21-31`) | ghi qua `nhatKyCaiDat.boc` (cửa `kenh`, màn "Kênh bán"; thêm `cong_pn/phi_pn/thue_pn/gia` vào nhóm TIEN) |
| `PUT /kenh/:id/gia-rieng` `{ product_id, gia | null }` | chủ quán + PIN | giá riêng một món — nhật ký Cài đặt |
| `POST /kenh/don` | nhân viên đăng nhập (= quyền bán đơn quầy — phiếu ý 3) | **tạo đơn sàn** (dưới) |

**`POST /kenh/don`** thân `{ kenh_id, ma_san, ten_khach?, giam_quan, items: [...], ma_gui }`:
1. Kênh tồn tại + **đang bật** → không thì 400 `KENH_TAT`. Thân và từng dòng chỉ nhận **danh sách TRẮNG** khoá (thân: `kenh_id, ma_san, ten_khach, giam_quan,
   items, ma_gui`; dòng: `product_id, sx_product_type, sx_product_id, quantity, co, topping, note, gia_sua`) — khoá khác (SĐT, ví, voucher, mã, gói, nạp, gift,
   giao, from_package, payment_*, khoá mới sau này…) → 400 `KENH_KHONG_NHAN`. Một phép thay cho 10 vế, tự chặn trường thêm sau này.
2. Mỗi dòng: giá quầy tra như đơn quầy (`traCo`, `giaBanRieng`, `dongTopping`) → `gia_kenh` = giá riêng hoặc `giaKenh(...)`; topping con: `giaKenh(giá topping)`.
   `gia_sua` có → số nguyên ≥ 0 (không thì 400 `GIA_SUA_SAI`), unit_price = gia_sua, `sua_gia_boi` = người đăng nhập; không có → unit_price = gia_kenh.
   SL nguyên ≥ 1 (cùng vị từ `soNguyenDuong`).
3. `giam_quan` nguyên, 0 ≤ giam ≤ tổng giá kênh → không thì 400 `GIAM_QUAN_SAI`. `ma_san` qua `chuanMaSan` → không thì 400 `MA_SAN_SAI`.
4. **MỘT giao dịch** qua `chongTrung.motLan({ ma: ma_gui, duong: 'kenh/don', … })` — bấm hai lần / mạng chập gửi lại → trả kết quả lần đầu, KHÔNG đơn thứ hai.
   `ma_gui` **BẮT BUỘC** ở đường này (thiếu → 400 `KHOA_GUI_SAI`; `motLan` không mã = không chống trùng). Kết quả lưu KHÔNG kèm tên khách (`chongTrung.js:10-11`).
   Trong giao dịch: `capSoHoaDon(tx, { kenh: tien_to })` → INSERT `pos_orders` (`san_tra = total`) → gắn số → INSERT `pos_order_items` → INSERT `pos_don_kenh`
   (UNIQUE trùng → rollback cả đơn, 409 `MA_SAN_TRUNG` kèm lời "Mã đơn <sàn> này đã nhập lúc … (đơn …)") → `banHang.truKhoDon` (thiếu → rollback, 400
   như đơn quầy) → nhật ký đơn `tao`. Không ví, không điểm, không voucher, không mã bill, không Ahamove.
5. Trả `{ order: { id, code, so_bill } }`; quầy gửi lệnh in sau (`POST /in/lenh` như đơn quầy — **lỗi máy in không rollback đơn**).

### 2d. Sửa trong file có sẵn
- `server/routes/orders.js` — lý do "Sàn huỷ" là hằng RIÊNG `LY_DO_SAN_HUY = { san_huy: 'Sàn huỷ' }`, KHÔNG thêm vào `LY_DO_HUY` (danh sách đó trả nguyên ở
  `GET /ly-do-huy` `orders.js:172` và dùng chung với App `donApp.js:542` — thêm vào thì mọi đơn quầy hiện "Sàn huỷ"). Phép "san_huy chỉ cho đơn sàn" đặt trong
  `huyDonTrongGiaoDich` (`orders.js:1896` — hàm chung của route huỷ, đánh dấu thử, duyệt huỷ ở `viec/duLieu.js`), không ở `docLyDoHuy` (không biết đơn nào);
  đơn khác gửi `san_huy` → 400 `LY_DO_BAT_BUOC`. Đơn sàn nhận `do_da_pha: 'bo_di' | null` từ thân (hiện chỉ nhánh giao đọc — `orders.js:1958`) để trả kho
  khi chưa pha. Quyền huỷ giữ HUY-1 (quản lý + chủ quán trong ngày). **Xoá đơn (`DELETE /:id`) chặn đơn sàn** (409 `DON_SAN_DUNG_HUY` — giữ sổ chỉ-thêm).
- Một vị từ `laDonKenh(tx, id)` ở `server/kenh/duLieu.js` (có dòng `pos_don_kenh`, khuôn `laDonNap`) — mọi nhánh "đơn sàn" ở máy chủ và `hoaDon.js` đọc vị từ
  này / dòng `pos_don_kenh`, KHÔNG đọc `payment_method` (đường quầy lưu nguyên `payment_method` khách gửi — `orders.js:1209`).
- `server/routes/hoaDon.js` — khối `kenh` ({ ten, tien_to, ma_san, ten_khach, tong_gia_kenh, giam_quan, phi, thue, du_kien_ve, pct, dong_sua }) + `dungThanhToan`
  nhánh `san` (không dồn vào tiền mặt).
- `server/utils/donQuay.js` `ganThongTinDon` — `nguon = 'san'` + `kenh` (gộp vào câu đọc sẵn có, không thêm truy vấn mỗi đơn).
- `server/routes/damages.js` — chỉ chặn `action = 'refund'` của đơn sàn (400 `DON_SAN_KHONG_HOAN`: sàn giữ tiền); "Chỉ ghi nhận" hàng đổ vẫn được.
  `refunds.js` KHÔNG sửa (`refunds.js:123` đã chặn) — chỉ ca khoá.
- `server/utils/doiSoat.js` `tongHop` — dòng "Đơn sàn (sàn trả sau)": số đơn, tổng, dự kiến về theo kênh — **gộp vào câu sẵn có** (H2 khoá số câu SQL).
  `tienTheoSo` (két) không đổi: đơn sàn tiền mặt / CK = 0 nên tự không vào két (ca khoá). `soSach`: `tong_ban` đã gồm đơn sàn (là doanh thu) nhưng `tien_vao`
  không có → thêm ô `ban_hang.trong_do_san` (Σ `san_tra`) để sổ sách nói rõ phần "sàn trả sau"; không đổi công thức `doanh_thu_that`.
- `server/routes/reports.js` `/daily` + `/sales` — thêm `san_revenue` (Σ `san_tra` đơn completed) để "doanh thu = tiền mặt + CK + ví + sàn" vẫn cân.
  `/products`, `/staff` tính đơn sàn theo giá kênh — để nguyên (là bán thật).
- `cong_cu/gia_lap/bat_bien.js` — I6 cộng `san_tra`; **I21 mới (đơn sàn)**: có dòng `pos_don_kenh` ⇔ `san_tra > 0 hoặc total = 0` ⇔ tiền mặt / CK / ví / nợ = 0;
  `san_tra = total = tong_gia_kenh − giam_quan`; `du_kien_ve = total − phi − thue`; không SĐT; không mã bill. `doiSoat.js` thêm khoá ngày I21 (bài C4 canh từng bất biến).
- **Đơn thử (DON-THU-2)**: đánh dấu đơn sàn là đơn thử vẫn cho (0đ qua cổng, trả kho) — đã rà, không sửa.

### 2e. Giao diện quầy (bản mẫu TRƯỚC — phiếu ý 8)
1. `ban_mau_pos/ban_mau_pos.html` + **`ban_mau_pos/thu/thu_kenh.js`** (mới) + `DAC_TA.md` (mục "Bán theo kênh") — `chay_thu.sh` phải ≥ 273 + số phép mới.
   KHÔNG sửa bài thử cũ `ban_mau_pos/thu/*.js` (ngoài Phạm vi) — bài cũ đỏ thì dừng, hỏi.
2. **Hàng chip kênh** `[Tại quầy] [GrabFood] …` (chỉ kênh BẬT; không kênh nào bật → không có hàng) ngay **TRÊN ô "Tìm khách"** — điện thoại (phiếu ý 7);
   máy tính / máy tính bảng: cùng chỗ (Q2). Màu chip = màu kênh.
3. Chọn kênh: lưới món hiện giá kênh (+ dòng nhỏ "quầy 25k"), ô khách / mã / voucher / giao hàng / khối thu tiền ẨN; giỏ có ✎ từng dòng (gõ giá → dòng
   "đã sửa", giá kênh gạch); khối dưới giỏ: **Mã đơn <sàn>** (bắt buộc — nút In mờ khi trống), **Tên khách** (tuỳ chọn), **Giảm quán chịu**, rồi
   Tổng giá kênh · Phí x% · Thuế y% · **Dự kiến về** · "Đã thanh toán qua <sàn>". Đổi kênh khi giỏ có món → hỏi rồi làm trống giỏ (demo 01.11).
4. Nút **Xem trước & In** → màn xem trước 4 tờ (bill túi · bill nội bộ · phiếu pha chế · tem) → **In** mới gọi `POST /kenh/don` (luật bản mẫu 1); Quay lại = chưa ghi gì.
   Trùng mã → ở lại màn xem trước, báo đỏ lời máy chủ.
5. Code: `client/src/pages/BanHang/` — `HangKenh.jsx` (chip), `KhungKenh.jsx` (mã sàn / tên / giảm / tóm tắt), sửa `BanHangMoi.jsx` (trạng thái kênh, chọn đường gửi;
   file đã 652 dòng → chỉ ~40 dòng nối), `tinh.js` (giá hiển thị, khoá tính). Gọi máy chủ qua `client/src/utils/api.js` (`kenhApi`) — không `fetch` trần.
6. 📦 Đơn (Q9): nút lọc "🛍 Sàn", chip màu kênh + mã sàn trên dòng; hộp Huỷ của đơn sàn thêm "Sàn huỷ" + "Đã pha chưa?".

### 2f. In (trạm in vẽ bằng trang POS — `tram_in/ve.js:1-4`; không sửa trạm)
- `client/src/utils/hoaDon.js`: đơn có `hd.kenh` → **liên khách = bill gắn túi** (tên khách nếu có; món + ghi chú; "Giảm (mã của quán)" nếu có; TỔNG;
  "Đã thanh toán qua <sàn>"; QR trang App + câu quà chào mừng, KHÔNG mã — Q4), **liên lưu = bill nội bộ "KHÔNG ĐƯA KHÁCH"** (tổng giá kênh, giảm quán chịu,
  phí x%, thuế y%, DỰ KIẾN VỀ, dòng sửa giá "Giá <sàn> 35.000 → 30.000 (sửa: Hoa)").
- Ô số "đóng khung góc phải" (Q6): tờ vẽ ở `client/src/components/InvoicePreview.jsx` `HoaDonTo` (~dòng 661 — hôm nay số bill trái / QR phải) — sửa cho đơn sàn;
  phiếu pha chế + tem: `client/src/utils/inPhieu.js` — ô số có tiền tố kênh.
- Đơn không `kenh`: mọi hàm đi đúng nhánh cũ (ca thử so nguyên tờ đơn quầy trước / sau).

### 2g. Cài đặt › Kênh bán — `client/src/pages/Kenh/CaiDatKenh.jsx` (+ một mục ở menu Cài đặt)
- Danh sách kênh: bật / tắt, tên, màu, tiền tố, +% / phí % / thuế % (chỉ chủ quán sửa, hỏi PIN; người khác chỉ xem), ＋ Thêm kênh.
- Bảng giá kênh: chọn kênh → mỗi món: giá quầy · giá kênh tự tính · ô **Giá riêng** (trống = theo %) · nút **In bảng giá kênh** (in qua trình duyệt, A4).

---

## 3. KENH-1b — báo cáo + đối soát tuần (bước `090_kenh_chuyen.js`)
- `pos_kenh_chuyen` (id, kenh_id, tuan_tu 'YYYY-MM-DD' thứ Hai, so_tien, ghi_chu, nguoi, luc) — **chỉ thêm**; sửa số = thêm dòng mới, dòng mới nhất là số dùng
  (khuôn sổ két `pos_doi_soat_ghi`). Sao lưu + không khôi phục; vào `donThu` nếu có cột đơn (không có).
- `GET /kenh/bao-cao?tu&den&nhom=ngay|tuan|thang&kenh_id` (`view_reports`): mỗi kỳ × kênh — số đơn, tổng giá kênh, giảm quán chịu, phí, thuế, dự kiến về,
  sàn đã chuyển, lệch, "đã sửa giá: n dòng · Σ chênh" (chỉ đơn completed theo ngày tạo; đơn "Sàn huỷ" chỉ đếm số đơn huỷ). Tuần = thứ Hai–Chủ nhật (`doiSoat.tinhKy`).
- `POST /kenh/doi-soat` `{ kenh_id, tuan_tu, so_tien, ghi_chu?, ma_gui }` (`view_reports` — cùng quyền ghi sổ két `reports.js:410`): ghi một dòng.
  |sàn chuyển − dự kiến về| > `LECH_TO_DO` (1.000đ, hằng số có tên) → tô đỏ.
- Màn: `Reports.jsx` thêm tab **"Kênh bán"** (`client/src/pages/Kenh/BaoCaoKenh.jsx`): chọn ngày / tuần / tháng + lọc kênh; chế độ tuần mỗi dòng có ô
  "Sàn đã chuyển" + nút Lưu. Xuất Excel: KHÔNG (màn Báo cáo chưa có — phát hiện 8).

---

## 4. Ca thử — ánh xạ 1-1 với phiếu (bài `cong_cu/thu_KENH1a.js`, khuôn `thu_HUY1.js`: database thật trên kho TẠM; số mong đợi viết TAY)

Giá cài sẵn trong bài: Trà 25.000, Cà phê 32.000 (cỡ L 39.000), topping Trân châu 5.000; GrabFood +25% / phí 25% / thuế 4,5%.
Số tay: Trà kênh 31.250 → **31.000**; Cà phê 40.000; L 48.750 → **49.000**; topping 6.250 → **6.000**. Đơn 2 Trà + 1 Cà phê = 102.000, giảm quán 10.000 →
tổng 92.000, phí 25.500, thuế 4.590, dự kiến về **61.910**; ca số lẻ: 1 Trà 31.000 → thuế 1.395, phí 7.750, về 21.855.

| Mục phiếu | Ca | Bằng chứng |
|---|---|---|
| Ý 1 · kênh làm sẵn, mặc định TẮT, kênh tắt không hiện | K1 kho mới: 4 kênh, đủ tên / tiền tố, `bat = 0`; `GET /kenh` rỗng · K2 bật GF → `GET /kenh` chỉ GF | thu_KENH1a |
| Ý 1 · kênh tắt không nhập được | K2b `POST /kenh/don` vào kênh TẮT → 400 `KENH_TAT`, không đơn · K2c kênh không tồn tại → 400 | thu_KENH1a |
| Ý 1 · thêm / sửa kênh (tên, màu, tiền tố) | K3 chủ quán + PIN thêm kênh "Loship" `LS` → có; tiền tố trùng / 'HD' / 'APP' → 400 · K4 quản lý sửa → 403 `CHI_CHU_QUAN`; PIN sai → 400, không đổi | thu_KENH1a |
| Ý 2 · số % sửa được, nhật ký Cài đặt | K5 đổi phí 25% → 20% → 1 dòng `pos_nhat_ky_cai_dat` "Kênh bán › GrabFood: phí 25% → 20%" | thu_KENH1a |
| Ý 2 · giá kênh làm tròn 1.000, giá riêng, in bảng giá | K6 `GET /kenh` đúng 4 số tay trên; giá riêng Trà 30.000 → 30.000; xoá giá riêng → về 31.000 · K6b quản lý `PUT /gia-rieng` → 403; PIN sai → 400 · bản mẫu: nút In bảng giá | thu_KENH1a · thu_kenh |
| Ý 3 · mọi nhân viên nhập được | K7 vai trò staff tạo đơn sàn → 200 | thu_KENH1a |
| Ý 4 · sửa giá dòng, ghi người + giá gốc | K8 `gia_sua` 28.000 → unit_price 28.000, gia_kenh 31.000, sua_gia_boi = staff; bill nội bộ có dòng sửa · K8b `gia_sua` 0 → 200 · K8c `gia_sua` −1 / 1,5 / "abc" → 400 `GIA_SUA_SAI` (mỗi ca một giá trị) | thu_KENH1a · thu_kenh |
| Ý 4 · đơn quầy KHÔNG sửa giá | K9 `POST /orders` (đường quầy, phiên tiền mặt) kèm `gia_sua`, `unit_price`, `kenh_id` → giá vẫn 25.000, không dòng `pos_don_kenh` | thu_KENH1a |
| Ý 5 · Sàn huỷ: không hoàn, trả kho nếu chưa pha, không doanh thu | K10 huỷ `san_huy` chưa pha → không dòng ví / `pos_hoan_tien_mat`; phiếu bán → `huy` (kho về) · K11 đã pha (`bo_di`) → kho không về, ghi hao hụt · K12 `san_huy` trên đơn quầy → 400 · K12b `GET /ly-do-huy` KHÔNG có "Sàn huỷ" · K13 báo cáo ngày không cộng đơn huỷ | thu_KENH1a |
| Ý 6 · đối soát tuần (1b) | B1 gõ số chuyển → lệch = chuyển − dự kiến; lệch 1.000 → KHÔNG đỏ, 1.001 → đỏ, −1.001 → đỏ; sửa = dòng mới, dòng cũ còn | thu_KENH1b |
| Ý 7 · điện thoại: hàng chip TRÊN "Tìm khách" | bản mẫu: ở bề rộng 390 px hàng chip đứng ngay trước ô khách, không nằm trong hàng trên cùng | thu_kenh |
| Ý 8 · sửa bản mẫu trước, số phép không giảm | `chay_thu.sh` ≥ 273 + phép mới, 0 hỏng; commit bản mẫu TRƯỚC commit client | git log + chay_thu |
| Ý 9 · báo cáo ngày / tuần / tháng, lọc kênh (1b) | B2 3 đơn rải 2 tuần × 2 kênh → số tay từng ô ở cả 3 chế độ; lọc kênh chỉ ra kênh đó | thu_KENH1b |
| Luật 01–02.11 · mã sàn BẮT BUỘC, không trùng, chặn trong câu ghi | K14 thiếu mã → 400 `MA_SAN_SAI` · K15 trùng (khác hoa thường / khoảng trắng) → 409, không đơn, không phiếu kho, số hoá đơn không bị chiếm · K16 cùng mã ở kênh KHÁC → được | thu_KENH1a |
| · **hai người cùng bấm** | K17 hai yêu cầu cùng mã sàn song song (`ma_gui` khác) → đúng 1 đơn, 1 bị 409 · K18 cùng `ma_gui` gửi 2 lần nối tiếp → 1 đơn, lần 2 `trung: true` · K18b cùng `ma_gui` gửi SONG SONG → 1 đơn · K18c thiếu `ma_gui` → 400 | thu_KENH1a |
| · giảm quán chịu | K8d `giam_quan` = tổng giá kênh → 200 · K8e = tổng + 1 → 400 `GIAM_QUAN_SAI` · K8f −1 → 400 | thu_KENH1a |
| · không điểm / hạng / ví / gói / voucher / gắn khách | K19 thân kèm từng khoá ngoài danh sách trắng (`customer_phone`, `balance_amount`, `vouchers`, `discount_code`, `from_package` ở dòng — một ca mỗi khoá) → 400 `KENH_KHONG_NHAN` · K20 đơn hợp lệ: 0 dòng điểm, 0 mã bill, `customer_phone` NULL, `discount` 0 | thu_KENH1a |
| · vẫn trừ kho; in pha chế + tem; không Ahamove | K21 phiếu bán đúng SL (I7 xanh) · K21b "Bán không kiểm kho" bật → đơn sàn tạo được, không phiếu · K22 hết hàng → 400, không đơn · K23 không dòng `pos_giao_chuyen` · K23b `POST /in/lenh` loại `pha_che` + `tem` cho đơn sàn → tạo lệnh · client: tờ pha chế + tem của đơn sàn có ô số tiền tố kênh, tờ đơn quầy KHÔNG đổi | thu_KENH1a |
| · không nút thu; In mới ghi đơn | bản mẫu: chế độ kênh không có nút tiền mặt / CK / QR; Quay lại từ xem trước → 0 đơn | thu_kenh |
| · bill túi + bill nội bộ + tiền tố kênh | K24 `GET /hoa-don/:id` có `kenh`, thanh toán `san` = tổng, không dòng tiền mặt · client: `danhSachTo` ra bill túi ("Đã thanh toán qua GrabFood", không phí / thuế, có QR trang App, KHÔNG mã bill) + nội bộ (DỰ KIẾN VỀ 61.910) · tờ đơn quầy KHÔNG đổi · K24b đơn quầy gửi `payment_method: 'san'` → hoá đơn KHÔNG ra nhánh sàn | thu_KENH1a |
| · lỗi máy in không rollback | K25 trạm in tắt → đơn vẫn có, lệnh 'cho' | thu_KENH1a |
| · Đối soát ngày tách dòng "Đơn sàn", không vào két | K26 ngày có 1 đơn tiền mặt 25.000 + 1 đơn sàn 92.000 → két tiền mặt 25.000, CK 0; dòng Đơn sàn: 1 đơn · 92.000 · về 61.910 · I6, I21 xanh · K26b Sổ sách `trong_do_san` 92.000 · K26c sửa tay `cash_amount` của đơn sàn → Đối soát ĐỎ (I21) | thu_KENH1a |
| Kỹ thuật · bước 089 chỉ THÊM, sao lưu bảng cũ, sao lưu Excel + khôi phục an toàn | K27 chạy bước 2 lần không lỗi · K27b bước sao lưu `pos_orders` + `pos_order_items` trước khi thêm cột (khuôn `nang_cap/chay.js`) · K28 `export-all` có 3 trang mới; khôi phục file có trang `pos_don_kenh` → 400 chặn · K28b dọn đơn thử sàn xoá cả `pos_don_kenh` (thu_KHSDT1 D14 xanh) | thu_KENH1a |
| Kỹ thuật · getNow | K29 `pos_don_kenh.luc`, `created_at` dạng `YYYY-MM-DDTHH:mm:ss` không hậu tố | thu_KENH1a |
| Kỹ thuật · K5 đơn quầy y nguyên (giá, điểm, ví, hạng) | K30 đơn quầy khách Vàng trừ ví qua phiên → giá, % hạng, điểm, số dư BẰNG số tay · bài cũ `npm test` xanh | thu_KENH1a + npm test |
| Kỹ thuật · `/soat-bao-mat` | bước 8b `/lam-viec` (phiếu `## Soát bảo mật: có`) → dòng `SOÁT BẢO MẬT: ĐẠT` | trang_thai.md |
| Kỹ thuật · không đổi `/api/kh` | K31 `thu_HOPDONG_KH.js` xanh, diff không chạm `server/routes/kh/` | npm test |
| Đường song song (mục 6) | K32 hoàn (refunds) đơn sàn → 400 · K33 đền tiền (damages refund) → 400; "chỉ ghi nhận" → 200 · K34 đổi cách trả → 409 `TRA_KET_HOP` · K35 thu nợ → 409 `DA_THU_ROI` · K36 xoá đơn → 409 · K37 không mã `pos_signup_codes` nào gắn đơn sàn | thu_KENH1a |
| Giao diện · 1–3 thao tác thử tay | mục 8 | trang_thai.md |

Bài bản mẫu `ban_mau_pos/thu/thu_kenh.js` (~30 phép): chip theo kênh bật, đổi giá lưới, ✎ "đã sửa", nút In mờ khi trống mã, tóm tắt phí / thuế / dự kiến về số tay,
xem trước 4 tờ, Quay lại không ghi, ô số tiền tố, điện thoại 390 px chip trên ô khách.

## 5. Đột biến (`viec/KENH-1/dot_bien.py`, chạy từng tên, có đối chứng)

| Chỗ vá | VS- (vá sai) | BV- (bỏ vá) |
|---|---|---|
| UNIQUE mã sàn | `VS-MA-TRUNG-CHI-KIEM-TRUOC` (bỏ UNIQUE, chỉ SELECT trước → K17 bắt) · `VS-MA-KHONG-CHUAN` (so chuỗi thô → K15 bắt) | `BV-MA-TRUNG` |
| kênh tắt | `VS-KENH-TAT-CHI-KIEM-TON-TAI` (K2b bắt) | `BV-KENH-TAT` |
| sửa giá chỉ đơn sàn | `VS-GIA-SUA-AM` (K8c bắt) | `BV-GIA-SUA-BO-NGUOI` (K8 bắt) |
| đơn quầy không sửa giá | `VS-QUAY-NHAN-GIA-SUA` (thêm đọc `gia_sua` vào dòng giá `orders.js` → K9 bắt) | — (đường quầy không có chỗ vá; K9 là ca khoá) |
| danh sách trắng | `VS-KENH-TRANG-THEM-PHONE` (K19 ca SĐT bắt) | `BV-KENH-KHONG-NHAN` |
| giảm quán ≤ tổng | `VS-GIAM-LON-HON-TONG` (`<` thay `≤` → K8d bắt; `≤ tổng+1` → K8e bắt) | `BV-GIAM-QUAN` |
| phép tính | `VS-PHI-TREN-TONG-SAU-GIAM` · `VS-LAM-TRON-XUONG` | — |
| Sàn huỷ chỉ đơn sàn / trả kho | `VS-SAN-HUY-MOI-DON` (K12 bắt) · `VS-SAN-HUY-VAO-LY-DO-CHUNG` (K12b bắt) | `BV-SAN-HUY-TRA-KHO` (K10/K11 bắt) |
| I6 / I21 | `VS-I6-BO-SAN-TRA` | `BV-I21` (K26c bắt) |
| chống bấm hai lần | `VS-MA-GUI-KHONG-BAT-BUOC` (K18c bắt) | `BV-MA-GUI` (K18/K18b bắt) |
| hoá đơn | `VS-HD-THEO-PAYMENT-METHOD` (K24b bắt) · `VS-HD-DON-TIEN-MAT` | — |
| không mã bill | — | `BV-KHONG-MA-BILL` (K37 bắt) |
Tên chính thức chép vào `trang_thai.md` lúc làm (cổng A17, A18).

## 6. Đường song song phải canh (K4) — đã đọc trong lượt này
- Mọi đường đụng tiền của một đơn: huỷ (`orders.js:1896`), xoá (`orders.js:2116`), hoàn (`refunds.js:113, 152`), đền (`damages.js:149`), đổi cách trả
  (`don-mo-rong.js:113`), thu nợ (`orders.js:1675`), đánh dấu thử (`orders.js:2079`), duyệt huỷ (`viec/duLieu.js`), nhận điểm / ưu đãi bằng mã bill
  (`signup-codes.js`), dọn dữ liệu thử (`donThu.js:36`) → mỗi đường một ca (K10–K13, K28b, K32–K37).
- Mọi chỗ cộng doanh thu / tiền: `reports.js` (`/daily`, `/sales`, `/staff`, `/discounts`), `doiSoat.js` (`tienTheoSo`, `tongHop`, `soSach`), `GET /orders`
  todayStats (`orders.js:141-162` — `SUM(total)` gồm đơn sàn = doanh thu, đúng).
- Mọi chỗ dựng tờ in: `hoaDon.js` (máy chủ) + `client/src/utils/hoaDon.js`, `InvoicePreview.jsx` (`HoaDonTo`), `inPhieu.js` (tem, pha chế).
- Danh sách lý do huỷ dùng chung với App (`orders.js:1868`, `donApp.js:542`) → KHÔNG đổi (hằng riêng). App KH không thấy đơn sàn (không SĐT).
- Không ảnh hưởng (agent soát đã rà): `sepay.js` chỉ nhận HD / APP; `gioiThieu.js`, `danhGia.js` cần SĐT khách.

## 7. Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Đơn quầy mọi kiểu (tiền mặt, QR, ví, ví mẹ, hạng, mã, voucher, giao, nạp, gift) — bài cũ `npm test` + K30.
2. Đơn App KH — bài cũ (đường App không đổi).
3. Đơn sàn tối thiểu: không sửa giá, không giảm, không tên khách → 200 (K7).
4. Đơn sàn giá sửa = 0 (sàn tặng món) → 200 (K8b); giảm quán = tổng → 200 (K8d).
5. Cùng mã sàn ở hai kênh khác nhau → 200 (K16).
6. Huỷ đơn quầy với 5 lý do cũ → như cũ (bài `thu_HUY1.js`).
7. "Bán không kiểm kho" bật → đơn sàn tạo được, không phiếu kho (K21b).
8. Đơn sàn chỉ topping bán riêng (giá bán riêng × %) → 200.
9. Hàng đổ của đơn sàn "chỉ ghi nhận" ở Sự cố → 200 (K33).

## 8. Thử tay cho chủ quán (sau khi gộp 1a)
1. Cài đặt › Kênh bán: bật GrabFood (gõ PIN) → màn Bán hàng (iPhone) thấy hàng chip ngay trên ô "Tìm khách".
2. Chọn GrabFood, thêm 2 món, ✎ sửa giá một món, gõ mã đơn → Xem trước: bill túi + bill nội bộ đúng số → In → làm đơn mới gõ lại CÙNG mã → máy báo trùng.
3. 📦 Đơn: mở đơn vừa in → Huỷ → "Sàn huỷ" → chọn "chưa pha" → Đối soát ngày: dòng "Đơn sàn" không còn đơn đó.

## 9. Câu hỏi — kèm đề xuất (bạn chỉ cần "đồng ý cả" hoặc sửa câu nào)
- **Q1 (cần trước khi làm)** Máy không mở được demo 13.12 (artifact) — người gác chặn công cụ đọc. **Đề xuất:** CHAT (không phải máy — `thiet_ke/` ngoài
  Phạm vi) chép bản demo vào kho thành `thiet_ke/demo_kenh.html` trong commit phiếu. Không có thì máy làm theo demo 01.11 + 9 câu trả lời, chỗ nào demo 13.12
  khác sẽ phải sửa sau.
- **Q2** Máy tính / máy tính bảng: hàng chip kênh đặt cùng chỗ với điện thoại (ngay trên ô "Tìm khách") — **đề xuất: có** (một bố cục, ít lỗi). Demo 13.12 khác thì theo demo.
- **Q3** Phí sàn + thuế tính trên **tổng giá kênh TRƯỚC giảm quán chịu** (như demo 01.11) hay SAU giảm? **Đề xuất: theo demo 01.11** (trước giảm); khi có sao kê
  sàn thật mà khác thì sửa một hàm (`server/kenh/tinh.js`).
- **Q4** Bill gắn túi: in **QR tới trang App + câu "Tạo tài khoản nhận quà chào mừng <số tiền>"** (không mã), KHÔNG in mã ưu đãi / nhận điểm như bill quầy —
  vì mã đó cho nhận điểm của đơn (đơn sàn không tích điểm). Quà chào mừng phát khi đăng ký App nên không cần mã. **Đề xuất: đồng ý.**
- **Q5** Cỡ ly + topping ở kênh: "Giá riêng" chỉ cho **cỡ Thường**; cỡ khác và topping tự tính theo % (làm tròn 1.000). **Đề xuất: đồng ý** — món nào lệch thì ✎ sửa ngay trên đơn.
- **Q6** Ô số to ở góc bill / tem / phiếu pha chế: **tiền tố + mã đơn sàn** (vd `GF 482` — tài xế đọc mã sàn; đúng luật 01.11 "số đơn = mã nền tảng"); số nội
  bộ `GF0007` in nhỏ bên dưới. Mã sàn dài quá 10 ký tự thì ô in 10 ký tự CUỐI. **Đề xuất: đồng ý.**
- **Q7** Sửa % / tiền tố / bật-tắt kênh / giá riêng: chỉ chủ quán **+ PIN chủ quán** (cùng luật gói nạp, hạng — vì % là tiền). **Đề xuất: có PIN.**
- **Q8** Mã sàn đã dùng cho một đơn rồi bị "Sàn huỷ": vẫn **giữ chỗ** (không cho nhập lại cùng mã) — **đề xuất: giữ** (đơn huỷ vẫn là sổ; sàn đặt lại sẽ ra mã mới).
- **Q9** 📦 Đơn: nút lọc **"🛍 Sàn"** (cạnh Quầy · App · Giao), dòng đơn sàn có chip màu kênh + mã sàn; hộp Huỷ của đơn sàn có thêm "Sàn huỷ" + "Đã pha chưa?".
  Đây là sửa bản mẫu tab ⑦ (phiếu ý 8 chỉ nói màn Bán hàng) — **đề xuất: đồng ý sửa luôn** (theo demo 13.12 tab ② nếu khác). Máy KHÔNG sửa bài thử cũ
  `ban_mau_pos/thu/*.js`; nếu thêm nút làm bài cũ (vd `thu_dg.js`) đỏ thì máy dừng, xin thêm bài đó vào Phạm vi.
- **Q10** Báo cáo (1b): cột "sàn đã chuyển / lệch" chỉ có ở chế độ **tuần**; chế độ tháng cộng các tuần bắt đầu trong tháng; chế độ ngày không có cột này.
  **Đề xuất: đồng ý.**
- **Q11** Chia việc: **KENH-1a** (mục 2 — ~1.800 dòng gồm bài thử) rồi **KENH-1b** (mục 3 — ~550 dòng). **Đề xuất: đồng ý**; chat tách phiếu (Phạm vi 1b
  thêm `server/nang_cap/090_*` + `cong_cu/thu_KENH1b.js`).

## 10. Ngân sách (ước lượng, dòng thêm / sửa)
| Phần | 1a | 1b |
|---|---|---|
| Máy chủ (`server/kenh/*` ≈ 330, bước nâng cấp ≈ 70, 9 file sửa nhỏ ≈ 110, bất biến ≈ 40) | ~550 | ~180 |
| Quầy (`BanHang/*`, `hoaDon.js`, `InvoicePreview.jsx`, `inPhieu.js`, `Kenh/CaiDatKenh.jsx`, `Orders`, `api.js`) | ~560 | ~200 (tab Báo cáo) |
| Bản mẫu + `thu_kenh.js` + `DAC_TA.md` | ~260 | — |
| Bài thử máy chủ + đột biến | ~450 | ~170 |
| **Cộng** | **~1.820** | **~550** |
`client/dist/` build lại (không đếm).

## 11. Rủi ro
- **Demo 13.12 chưa đọc** (Q1) — lệch bố cục với bản đã duyệt. Giảm: làm bản mẫu trước, chủ quán xem bản mẫu trước khi code client.
- Phép tính phí / thuế của từng sàn thật có thể khác — chưa có sao kê thật. Giảm: % chụp theo đơn, đối soát tuần lộ lệch ngay tuần đầu.
- Đơn sàn bị dùng để "bán ngoài sổ" (thu tiền mặt khách tại quầy rồi nhập như đơn sàn với mã bịa): tiền không vào két nên chỉ lộ khi đối soát tuần lệch.
  Chặn (đã có trong kế hoạch): kênh tắt không nhập được · mã sàn bắt buộc + không trùng · mỗi lần sửa giá ghi người + giá gốc, bill nội bộ in ra ·
  báo cáo 1b có "đã sửa giá: n dòng, Σ chênh" theo người nhập · lệch tuần tô đỏ. Không chặn cứng hơn vì chủ quán đã chốt "ai nhập cũng sửa được".
- `orders.js` đang 2.232 dòng — chỉ chạm hàm huỷ / xoá (~20 dòng), không chạm `taoDonGoc`.

## 12. Soát kế hoạch (agent phụ chỉ đọc, 13.12) — đã sửa vào các mục trên
- Ngoài Phạm vi: `thiet_ke/demo_kenh.html` → ghi rõ chat làm (Q1); tab ⑦ bản mẫu → cam kết không sửa bài cũ (Q9).
- Sai: thêm `san_huy` vào `LY_DO_HUY` làm mọi đơn quầy hiện "Sàn huỷ" (`orders.js:172`, App `donApp.js:542`) → hằng riêng, chặn trong `huyDonTrongGiaoDich` (2d).
- Ngắn hơn: bỏ sửa `refunds.js` (`refunds.js:123` đã chặn); `damages.js` chỉ chặn nhánh hoàn tiền; danh sách cấm 10 trường → danh sách trắng (1 phép, 1 VS-);
  gộp `GET /kenh` + bảng giá thành một đường.
- Thiếu ca: POST vào kênh tắt (K2b), `gia_sua` sai (K8c), biên giảm quán (K8d–f), tờ pha chế + tem (K23b), giá riêng 403 (K6b), sao lưu bảng cũ (K27b),
  QR không mã (K24), `ma_gui` song song (K18b), `/soat-bao-mat`.
- Đường song song sót: `donThu.js` `BANG_THEO_DON` (K28b); `soSach` (K26b); `discount` = 0 với đơn sàn; nhánh sàn đọc `pos_don_kenh` không đọc `payment_method`
  (K24b); `ma_gui` bắt buộc + kết quả không tên khách; `InvoicePreview.jsx` `HoaDonTo` cho ô số góc phải.
- Agent xác nhận: ngoài I6, không bất biến nào khác báo đỏ đơn sàn.
