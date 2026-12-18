# DONVI-1 — Kế hoạch: nhiều hộ kinh doanh, tự đổi hộ theo khung giờ

> **Nói gọn cho chủ quán.** Việc này làm sẵn chỗ cho quán có nhiều "hộ kinh doanh" bán luân phiên trong ngày. Hôm nay quán chỉ có MỘT hộ:
> sau khi làm xong, quầy chạy y như cũ cho tới khi bạn thêm hộ thứ hai. Mình đề xuất chia **3 phần** (1a · 1b · 1c), mỗi phần gộp riêng,
> để mỗi lần sửa nhỏ và dễ soát. Bạn cần: đọc mục **"Câu hỏi cho chủ quán"** ở cuối (12 câu, câu nào cũng có đề xuất sẵn — chỉ cần gõ
> "đồng ý" hoặc chọn khác) rồi duyệt kế hoạch.

Máy đã đọc (lượt này, 18.12.2026): `server/utils/thongTinQuan.js` (69 dòng), `server/utils/congQr.js`, `vietQr.js`, `tingee.js`, `sepay.js`, `payos.js`,
`server/utils/giuCho.js` (phiên), `server/routes/orders.js` `taoDon`/`taoDonGoc` (dòng 218–1290), `server/kenh/duLieu.js:93` (đơn sàn),
`server/routes/wallets.js:200` (nạp tay), `server/routes/thanh-toan.js` (tiền về muộn vào ví, dòng 25–60 và 200–245), `server/utils/doiSoat.js`
(`tienTheoSo` 141, `tongHop` 167, `soSach` 259, `soKet` 297), `server/routes/hoaDon.js:120–150`, `server/utils/dongHoaDon.js`, `server/utils/hangDoiIn.js`,
`client/src/utils/hoaDon.js` (`docChu` 77, `dungHoaDon` 216), `server/routes/kh/index.js:235` (`/quan`), `server/utils/pinChuQuan.js`,
`server/utils/nhatKyCaiDat.js`, `server/routes/settings.js:296–345`, `server/routes/backup.js:127–274`, `QUYET_DINH_CHU_QUAN.md` (01–02.11, 06.11, 13.12).

## 1. Hiện trạng (code thật)

| Việc | Hôm nay | Chỗ |
|---|---|---|
| Thông tin hộ | 6 ô hộ kinh doanh + tên/địa chỉ/SĐT quán là **khoá `pos_settings`** (`store_ten_ho_kd`, `store_ma_so_thue`, `store_so_dkhkd`, `store_ngay_cap_dkhkd`, `store_noi_cap_dkhkd`, `store_nguoi_dai_dien`, `store_address`…), cờ "Hiện trên web" `store_web_an_<trường>` | `server/utils/thongTinQuan.js:9–19` |
| Tài khoản nhận + khoá cổng | **chỉ ở biến môi trường**: Tingee `TINGEE_SO_TK` (số VA), `TINGEE_BIN`, `TINGEE_CLIENT_ID`, `TINGEE_SECRET_TOKEN`; SePay `SEPAY_SO_TK/BIN/KHOA_WEBHOOK`; payOS 3 khoá. Cổng chọn bằng `CONG_QR` (sổ 06.11: Tingee). CSDL **không** lưu số TK, không lưu bí mật | `tingee.js:16–18`, `sepay.js:19`, `payos.js:12`, `congQr.js:22–23` |
| Phiên thanh toán | `pos_phien_thanh_toan` tạo trong giao dịch (`tao_luc = getNow()`), QR dựng sau giao dịch bằng `cong.taoQr` (MỘT tài khoản) | `giuCho.js:129`, `giuCho.js:155` |
| Chốt phiên → đơn | `chotPhien` → `taoDon(…, { id, taoLuc, vaoGiaoDich, sauGhiDon })` | `giuCho.js:193` |
| Ghi đơn | MỘT câu `INSERT INTO pos_orders` cho quầy / phiên / App / màn khách | `orders.js:1208` |
| Đơn sàn | câu `INSERT INTO pos_orders` riêng | `kenh/duLieu.js:93` |
| Tiền vào không có đơn | nạp tay `wallets.js:217`; tiền QR về muộn / hỏng vào ví `thanh-toan.js:47` và `:230` (dòng `pos_balance_transactions` loại `topup`, `order_id` NULL) | |
| Đầu bill | client `docChu(settings)` đọc `invoice_chu_ten_quan` / `invoice_chu_dia_chi`, thiếu thì `store_name` / `store_address · store_phone`. MỘT hàm `dungHoaDon` dùng cho quầy, trạm in (`hangDoiIn.js:236–242` gửi `settings` + `hoa_don`), App (`dongHoaDon.js` nạp chính file client) | `client/src/utils/hoaDon.js:77–92, 216` |
| Tiền két / CK | `tienTheoSo(tu, den, cach)` cộng đơn + thu nợ + nạp tay − trả ra; két `soKet` | `doiSoat.js:141, 297` |
| PIN chủ quán | `kiemPinChuQuan` (bcrypt, khoá 5 lần sai) — ghi chú đầu file đã hẹn "DONVI-1 dùng lại" | `pinChuQuan.js:1–3` |
| Nhật ký cài đặt | `nk.ghi(req, { cua, man, chup }, lam)` — ai · lúc · cũ → mới, cùng giao dịch | `nhatKyCaiDat.js:1–10`, `settings.js:323` |

## 2. Chia phần — ranh giới và lý do

Ngân sách phiếu ~700 dòng / phần (gồm bài thử). Ước lượng cả việc ≈ 1.800 dòng → **3 phần** (phiếu gợi ý 2; chia 3 vì gói "dữ liệu + đơn
+ bill + đối soát" vào một phần ước ~1.100 dòng, vượt xa ngân sách). Thứ tự gộp 1a → 1b → 1c. **Chưa xong 1c thì chưa bật hộ 2 thật**
(1a có khoá chặn QR cho hộ chưa có cổng — mục 3.6).

| Phần | Gồm | Ước | Vì sao ranh giới ở đây |
|---|---|---|---|
| **1a — Hộ + lịch + gắn hộ** | bảng hộ (hộ 1 = Thông tin quán hiện có), lịch khung giờ, đổi tay có PIN, **mọi tiền vào gắn đúng một hộ**, khoá QR cho hộ chưa có cổng, sao lưu | ~700 | Nền: từ lúc gộp, mọi đồng tiền vào đã mang hộ. Các phần sau chỉ ĐỌC cột này — làm sau không mất dữ liệu |
| **1b — Hoá đơn + Đối soát + App** | đầu bill theo hộ của đơn (quầy, trạm in, App), Đối soát / Sổ sách / Báo cáo lọc theo hộ + bất biến "tổng các hộ = tổng chung", `/api/kh/quan` thêm trường | ~650 | Chỉ đọc dữ liệu 1a; không đụng đường ghi tiền |
| **1c — Tài khoản nhận + cổng QR từng hộ** | số TK / ngân hàng / tên TK từng hộ (chủ quán + PIN), bí mật cổng từng hộ ở biến môi trường, QR ra đúng TK hộ của phiên, Webhook so đúng TK hộ | ~500 | Phụ thuộc cách Tingee / ngân hàng cấp tài khoản cho hộ 2 (Q10) — chưa biết thì không nên viết |

## 3. Phần 1a — chi tiết

### 3.1 Dữ liệu hộ
- **A (chọn):** hộ 1 = các khoá `pos_settings` ĐANG có (không chép, không đổi — "không phải điền lại"); hộ 2…n = bảng mới `pos_ho_kd`
  (cột cùng nghĩa: `ten_ho_kd, nguoi_dai_dien, ma_so_thue, dia_chi, so_dkhkd, ngay_cap_dkhkd, noi_cap_dkhkd, chu_bill_ten, chu_bill_dia_chi,
  dang_dung, tao_luc, sua_luc`). MỘT hàm đọc `docHo(q, id)` trả cùng dạng cho mọi hộ (hộ 1 đọc khoá, hộ ≥ 2 đọc bảng). Kiểm ô dùng LẠI
  `TRAN_QUAN`, `MAU_MST_QUAN` của `thongTinQuan.js` (một luật). ~60 dòng.
- **B:** chuyển hộ 1 vào bảng, các chỗ đọc `store_*` đọc bảng. Phải sửa `thongTinQuan.js`, `/api/kh/quan`, `docChu`, nhật ký, sao lưu, bài thử
  QUANTT1/2… — ~250 dòng, rủi ro làm lệch thứ đang chạy. Bỏ.
- Bảng **không có cột bí mật nào** (bài thử khoá: tên cột không chứa `khoa|secret|token|api|checksum`).

### 3.2 Lịch khung giờ (`pos_settings` khoá `ho_lich`, JSON) + hộ mặc định (`ho_mac_dinh`, mặc định 1)
- Dạng lưu: `[{ "tu": "06:00", "den": "12:00", "ho": 1 }, { "tu": "12:00", "den": "19:00", "ho": 2 }]` — khung **nửa mở** `[tu, den)`:
  giờ kết thúc khung trước = giờ bắt đầu khung sau (Q1). Màn nhập tự điền "Từ" của dòng sau bằng "Đến" của dòng trên.
- Máy chủ kiểm (`server/ho/tinh.js kiemLich`, hàm thuần): đúng dạng `HH:MM`; `tu < den` (không qua nửa đêm — Q1); `khung[i+1].tu === khung[i].den`
  (hở → 400 `LICH_HO_HO` "Khung 2 bắt đầu 12:01 nhưng khung 1 kết thúc 12:00 — các khung phải nối liền"; chồng → 400 `LICH_HO_CHONG`); hộ tồn
  tại và đang dùng; quán chỉ một hộ → lịch phải rỗng.
- Chọn hộ (`hoTheoGio(cauHinh, now)`, hàm thuần): đổi tay còn hạn → hộ đổi tay; giờ `HH:MM:SS` của `now` thuộc `[tu, den)` → hộ khung đó;
  ngoài mọi khung → `ho_mac_dinh`. Ca phiếu: 11:59:59 → hộ 1 · 12:00:00 → hộ 2 · 19:00:01 → mặc định (19:00:00 cũng mặc định — `den` không thuộc khung).
- **B (bỏ):** bảng `pos_ho_lich` riêng — thêm bảng, thêm đường sao lưu, không lợi gì cho một danh sách < 10 dòng.
- **C (xét, chưa chọn):** lưu `ho_lich` qua `PUT /settings` có sẵn (gắn `kiemLich` vào chuỗi kiểm như `danhGia.kiemCaiDat`, `settings.js:296`)
  — bớt ~25 dòng route, nhưng `PUT /settings` KHÔNG hỏi PIN chủ quán. Chủ quán chọn Q5 = "quản lý sửa được, không PIN" thì dùng C; giữ
  đề xuất "chủ quán + PIN" thì route riêng `PUT /ho/lich`.

### 3.3 Đổi tay (ngoài lịch)
- `POST /api/pos/ho/doi-tay { ho, pin_chu_quan }` — quyền `manage_settings` (cùng quyền `PUT /settings`, `settings.js:160`) + **PIN chủ quán** (`kiemPinChuQuan`):
  thiếu PIN → 403 `CAN_PIN_CHU_QUAN` (mã MỚI, kiểm TRƯỚC `kiemPinChuQuan` — hàm này không phân biệt thiếu / sai: PIN rỗng rơi vào
  `PIN_CHU_QUAN_SAI` 400 và ăn một lượt thử, `pinChuQuan.js:57–66`), sai → 400 `PIN_CHU_QUAN_SAI` (có sẵn).
- Ghi `ho_doi_tay = { ho, het_luc, nguoi, luc }` qua `nk.ghi` (nhật ký cài đặt có sẵn: ai · lúc · cũ → mới). `het_luc` = giờ `den` của khung
  đang chạy hôm nay; đang ngoài mọi khung → `tu` của khung kế tiếp hôm nay, không còn khung → 23:59:59 hôm nay (Q3). Hết hạn → tự về lịch
  (so chuỗi với `getNow()`, không hẹn giờ — Render ngủ).
- Nút "Đổi hộ ngay" đặt ở **Cài đặt › Thông tin quán** (không thêm vào màn Bán hàng — bản vẽ `ban_mau_pos/` đã chốt; Q4).

### 3.4 Gắn hộ vào MỌI tiền vào
Cột mới (bước nâng cấp `server/nang_cap/099_ho_kinh_doanh.js`, chỉ THÊM): `pos_orders.ho_id`, `pos_phien_thanh_toan.ho_id`,
`pos_balance_transactions.ho_id`. **Không điền lại dữ liệu cũ**: mọi chỗ đọc dùng MỘT mảnh SQL `sqlHo(bi_danh)` = `COALESCE(<bí danh>.ho_id, 1)`
(đơn cũ = hộ 1 — phiếu NT3). Không cần sao lưu bảng vì không đổi dòng nào.

| Lối | Hộ lấy từ | Sửa ở |
|---|---|---|
| Đơn thẳng tiền mặt (quầy) | `hoTheoGio(now)` — `now` của chính giao dịch ghi đơn | `orders.js` `taoDonGoc` (đọc cấu hình hộ NGOÀI giao dịch, cạnh `docCauHinhDiem`) + câu INSERT |
| Phiên (QR / xác nhận tay / tiền mặt phiên / trả đủ tài khoản / **App**) | `hoTheoGio(now)` LÚC TẠO phiên → `pos_phien_thanh_toan.ho_id`; đơn chốt từ phiên lấy `phien.ho_id` (NULL = phiên tạo trước nâng cấp = hộ 1), KHÔNG tính lại theo giờ chốt | `giuCho.js` `taoPhien` (INSERT) + `chotPhien` (truyền `hoId`) |
| Gift card, gói, thẻ hạng, nạp theo gói | đi qua `taoDon` → như hai dòng trên | không sửa riêng |
| Đơn sàn | Q6 (đề xuất: theo giờ như quầy ở 1a) | `kenh/duLieu.js:93` |
| Nạp tay (không đơn) | `hoTheoGio(now)` | `wallets.js` `/topup` → `ghiVi` thêm tham số tuỳ chọn `ho` (mặc định không ghi = NULL — lời gọi cũ không đổi dạng) |
| Tiền QR về muộn / hỏng vào ví | hộ của PHIÊN (tiền đã vào TK hộ đó) | `thanh-toan.js` `vaoVi` + `hoanTayHetHang` |
| Huỷ / hoàn tiền / thu nợ cũ | hộ của ĐƠN GỐC (đọc qua JOIN, không cột mới) — Q9 | chỉ chỗ đọc (1b) |

### 3.5 Màn Cài đặt › Thông tin quán (`client/src/pages/CaiDat/`)
- Hộp hiện có giữ nguyên = "Hộ 1". Thêm khối **"Hộ kinh doanh"**: danh sách hộ, nút "Thêm hộ" (chủ quán + PIN — Q5), sửa / tắt hộ ≥ 2.
- Khối **"Khung giờ tự đổi hộ"** CHỈ hiện khi có ≥ 2 hộ đang dùng (phiếu NT2); mỗi dòng "HH:MM – HH:MM → hộ X"; lưu lỗi thì hiện đúng câu máy chủ.
- Dòng "Đang bán: Hộ X (theo lịch / đổi tay tới HH:MM)" + nút "Đổi hộ ngay" (hỏi PIN).
- File mới `client/src/pages/CaiDat/HoKinhDoanh.jsx` (~170 dòng), gọi máy chủ qua `client/src/utils/api.js` (không `fetch` trần — bánh cóc).
  Sau sửa: `(cd client && npm run build)` + `--day-du`.

### 3.6 Khoá QR cho hộ chưa có cổng (1a, ~8 dòng)
Tới khi 1c xong, cổng QR chỉ có tài khoản của hộ 1. `taoPhien` cách `payos` mà hộ của phiên ≠ 1 → 503 `HO_CHUA_CAI_QR` "Hộ <tên> chưa cài tài
khoản nhận chuyển khoản — thu tiền mặt hoặc QR tĩnh của hộ (xác nhận tay)". Không bao giờ dựng QR hộ 2 trỏ vào tài khoản hộ 1 (NT4).

### 3.7 Đường máy chủ mới — mục nghiệp vụ mới theo LUAT §3: `server/ho/`
- `tinh.js` — `kiemLich`, `hoTheoGio`, `hanDoiTay`, `sqlHo` (thuần, có bài thử) ~90 dòng.
- `duLieu.js` — `docHo`, `dsHo`, `docCauHinhHo(q)`, `hoLuc(q, now)` ~70 dòng.
- `duong.js` — `GET /api/pos/ho`, `POST /api/pos/ho`, `PUT /api/pos/ho/:id`, `PUT /api/pos/ho/lich`, `POST /api/pos/ho/doi-tay` (xác thực nhân viên
  + quyền + PIN; lỗi `{ error, code }`) ~120 dòng. Mount một dòng ở `server/index.js`.
- `server/routes/backup.js`: thêm `pos_ho_kd` vào `BACKUP_TABLES` và **`BANG_KHONG_KHOI_PHUC`** (như `pos_pin_chu_quan` — tệp cũ không được ghi đè
  thông tin pháp lý / tài khoản hộ); khoá `ho_lich`, `ho_doi_tay` không khôi phục từ tệp (đổi hộ đang bán ngầm). ~4 dòng.

### 3.8 Bài thử 1a — `cong_cu/thu_DONVI1a.js` (ánh xạ nghiệm thu)

| Ca | Nghiệm thu | Nội dung | Đỏ trên gốc vì |
|---|---|---|---|
| A1 | NT1 | `GET /ho` trên kho chỉ một hộ: trả đúng hộ 1 = các khoá `store_*` hiện có, không phải điền lại | chưa có route |
| A2 | NT1 | thêm hộ 2 không PIN → 403; đúng PIN → 200; MST sai mẫu → 400 `MST_SAI`; quá trần → 400 `QUA_DAI` | như trên |
| A3 | NT1 | lược đồ `pos_ho_kd` không có cột tên chứa khoá / bí mật | chưa có bảng |
| B1–B4 | NT2 | `hoTheoGio`: 11:59:59 → 1 · 12:00:00 → 2 · 19:00:00 và 19:00:01 → mặc định · 05:59:59 → mặc định (ca biên trên + dưới — K3) | chưa có hàm |
| B5–B8 | NT2 | `PUT /ho/lich`: hở 1 phút → 400 `LICH_HO_HO` + câu dễ hiểu · chồng 1 phút → 400 `LICH_HO_CHONG` · qua nửa đêm → 400 · lịch đúng → 200 + nhật ký | chưa có |
| B9 | NT2 | một hộ: không lưu được lịch có khung (lịch rỗng vẫn lưu được — K5) | |
| C1–C4 | NT2 | đổi tay: không PIN → 403 · sai PIN → 400 · đúng PIN → đơn tạo sau đó mang hộ mới · quá `het_luc` → đơn về hộ theo lịch; nhật ký có dòng đổi | |
| C5 | NT2 (hai người) | hai lần đổi tay gần như cùng lúc: cả hai vào nhật ký, hộ cuối = lần ghi sau; đơn tạo giữa hai lần mang đúng hộ lúc đó | |
| D1 | NT3 | đơn tiền mặt 11:59:59 → `ho_id` 1; 12:00:00 → 2 (đồng hồ giả, khuôn `thu_GIOVN1.js`) | chưa có cột |
| D2 | NT3 + ca bắt buộc | **phiên QR tạo 11:59:59, tiền về (webhook) 12:00:01** → đơn hộ 1; cùng ca với xác nhận tay và phiên tiền mặt | |
| D3 | NT3 | phiên App (`donApp`) tạo 11:59:59, chốt 12:00:01 → hộ 1 | |
| D4 | NT3 | gift card / nạp theo gói / thẻ hạng qua `taoDon` → hộ theo giờ; nạp tay → dòng ví có `ho_id`; tiền về muộn vào ví → hộ của phiên | |
| D5 | NT3 | đơn cũ (`ho_id` NULL, dựng bằng `cong_cu/gia_lap/donCu.js`) đọc ra hộ 1; phiên tạo trước nâng cấp (`ho_id` NULL) chốt sau khi bật hộ 2 → hộ 1 | |
| D6 | NT3 (hai người) | phiên hộ 1 và đơn tiền mặt hộ 2 chốt cùng lúc qua mốc 12:00 → mỗi đơn đúng hộ của mình; webhook + tiền mặt cùng chốt MỘT phiên → MỘT đơn (cổng cũ) mang hộ phiên | |
| D7 | NT3 | đơn sàn (`kenh/duLieu.js`) 11:59:59 → hộ 1, 12:00:00 → hộ 2 (theo Q6) | |
| B10 | NT2 + ca phiếu | nhập NGUYÊN VĂN ví dụ phiếu "06:00–11:59 hộ 1, 12:00–19:00 hộ 2": theo Q1 đề xuất → 400 `LICH_HO_HO` với câu gợi ý "khung 1 nên kết thúc 12:00" (chủ quán chọn cách 11:59 thì ca này đổi thành 200) | |
| E1 | NT4 (phần 1a) | phiên QR khi hộ đang bán = 2 (chưa có cổng) → 503 `HO_CHUA_CAI_QR`, không ghi phiên; hộ 1 → QR như cũ | |
| K1 | K5 | quán một hộ, không lịch: đơn / phiên / QR / App / bill / Đối soát y như cũ — **mọi bài thử cũ xanh** (`npm test`, `--day-du`, `cong_cu/thu_gia_lap.js`) | (canh hồi quy) |

### 3.9 Đột biến 1a (`viec/DONVI-1/dot_bien.py`, mỗi cái một dòng tên cố định)
- `BV-HO-DON` — bỏ ghi `ho_id` trong INSERT đơn → D1 đỏ.
- `VS-HO-GIO-CHOT` — đơn chốt từ phiên lấy `hoTheoGio(now)` thay `phien.ho_id` → D2/D3 đỏ (vế "giờ tạo phiên vs giờ chốt").
- `VS-HO-PHIEN-NULL` — phiên NULL tính theo giờ thay vì hộ 1 → D5 đỏ.
- `VS-KHUNG-BIEN` — so `<=` ở mút `den` → B1/B3 đỏ.
- `BV-LICH-HO` — bỏ kiểm hở → B5 đỏ · `BV-LICH-CHONG` — bỏ kiểm chồng → B6 đỏ.
- `BV-PIN-DOI-TAY` — bỏ `kiemPinChuQuan` → C1/C2 đỏ · `VS-HAN-DOI-TAY` — `het_luc` không so → C4 đỏ.
- `BV-QR-HO` — gỡ khoá 3.6 → E1 đỏ.
- `VS-NAP-TAY-HO` — nạp tay không truyền `ho` → D4 đỏ.
- `BV-SAN-HO` — bỏ ghi `ho_id` ở câu INSERT đơn sàn → D7 đỏ.
- `VS-PIN-RONG` — gỡ phép "thiếu PIN → 403" (để rơi vào `kiemPinChuQuan`) → C1 đỏ (ra 400 thay 403).
Mỗi đột biến có đối chứng (bản chưa đột biến xanh), chạy được từng tên.

### 3.10 Đường song song phải canh (K4) — `grep` đã chạy lượt này
- `grep -rn "INSERT INTO pos_orders" server` → 2 chỗ: `orders.js:1208`, `kenh/duLieu.js:93`. Cả hai gắn hộ.
- `grep -rn "INSERT INTO pos_phien_thanh_toan" server` → 1 chỗ `giuCho.js:129`.
- `grep -rn "'topup'\|\"topup\"" server` → 4 chỗ ghi (`orders.js:1290` trong đơn — theo đơn; `wallets.js:217`, `thanh-toan.js:47`, `:230` — không đơn,
  gắn hộ) + các chỗ đọc ở `doiSoat.js`, `donThu.js:97` (1b). Điều chỉnh tay `wallets.js:265 chinhVi` (loại `adjust`, cộng `total_topup`) KHÔNG phải tiền
  thật vào két / TK — `tienTheoSo` không đếm nó (`doiSoat.js:149` chỉ `type = 'topup'`) → không gắn hộ.
- `grep -rn "taoDon(" server` → `giuCho.js` (2), `donApp.js:260`, `manKhach.js:156` — hai cái sau chỉ `chiTinh` (không ghi), không cần hộ.
- `cong.taoQr` chỉ gọi ở `giuCho.js:157` → khoá 3.6 đặt ở `taoPhien`, trước giao dịch (không ghi phiên rồi mới báo).

## 4. Phần 1b — chi tiết (làm sau khi 1a gộp)

### 4.1 Đầu bill theo hộ của đơn
- **A (chọn):** máy chủ `routes/hoaDon.js dungHoaDon(o)` thêm `ho_chu: { ten_quan, dia_chi } | null` — `null` cho hộ 1 (bill y như hôm nay),
  hộ ≥ 2: chữ "Tên trên bill" / "Địa chỉ · SĐT trên bill" của hộ (trống → giữ chữ của hộ 1). Client `dungHoaDon` (MỘT chỗ) đè hai khoá
  `invoice_chu_ten_quan`, `invoice_chu_dia_chi` khi `hd.ho_chu` có mặt. Một chỗ sửa phủ cả quầy, xem trước, trạm in (`hangDoiIn.js:236`
  gửi `hoa_don` + `settings` cho cùng hàm), App (`dongHoaDon.js` nạp cùng file). Không đổi bố cục → không đụng `ban_mau_pos/`. ~25 dòng.
- **B:** thêm dòng tên hộ + MST lên bill — đổi bố cục bản vẽ đã chốt → phải sửa `ban_mau_pos/` (Cấm của phiếu) → bỏ; chủ quán muốn thêm dòng MST / tên hộ lên bill thì là việc sửa bản mẫu riêng.
- In lại đơn cũ sau khi sửa thông tin hộ: **đề xuất đọc theo id hộ** (in lại ra thông tin HIỆN TẠI của hộ của đơn) — y như hôm nay (sửa tên quán
  thì in lại cũng ra tên mới), không thêm cột chụp. Cách kia: chụp chữ đầu bill vào đơn lúc ghi (+1 cột, ~15 dòng) — in lại đúng y tờ cũ. Q9.
- Trường `quan: { ten, dia_chi, sdt }` máy chủ trả trong hoá đơn (`routes/hoaDon.js:150`) cũng lấy theo hộ của đơn (cùng `docHo`), để không còn hai
  nguồn lệch nhau trong cùng một tờ.
- Giữ tên thương hiệu chung (không theo hộ): tờ gift card `hangDoiIn.js duLieuGift`, điểm lấy hàng Ahamove `giaoHang.js:645`, tờ IN THỬ
  `hangDoiIn.js:219` (dữ liệu mẫu). `client/src/pages/InvoicePrint.jsx` — rà ở 1b xem còn được dùng không (soát phụ báo có vẻ không dùng).

### 4.2 Đối soát / két / sổ sách / báo cáo theo hộ
- Tham số `ho` (không có = "Tất cả" = đúng số hôm nay) cho `tienTheoSo`, `tongHop` (các dòng tiền: két, CK, nạp, hoàn, huỷ), `soSach`, báo cáo
  `GET /reports/daily`, `/sales`, `/products`, `/staff`, và thống kê doanh thu của danh sách đơn (`orders.js` khoảng dòng 146–160).
  Giữ CHUNG (không lọc, ghi "(chung mọi hộ)"): `/reports/balance` (ví khách), `/reports/discounts`, báo cáo gift card (`giftCard.js:248`),
  `donThu.js tienMatTheoNgay` (két chung — Q7; két tách hộ thì hàm này cũng phải lọc). Lọc bằng MỘT mảnh `sqlHo('o') = ?` (đơn, thu nợ, hoàn, huỷ qua JOIN đơn gốc; nạp tay theo `ho_id` của dòng ví).
- Két: **một két chung** (một ngăn kéo thật — Q7); chọn hộ thì hiện "tiền mặt vào của hộ X" để xem, đếm két vẫn như cũ.
- Dòng không chia theo hộ (ví khách giữ hộ, điểm, voucher, kho): giữ chung, ghi rõ trên màn "(chung mọi hộ)".
- Bất biến mới (thêm vào `cong_cu/gia_lap/bat_bien.js` + bài thử): với mọi kỳ, Σ theo từng hộ của (tiền mặt, CK, tiền bán, hoàn trả) = số "Tất cả".
  Đột biến `VS-TONG-HO` (lọc `o.ho_id = ?` thiếu COALESCE → đơn cũ rơi khỏi hộ 1) phải đỏ.
- Màn Đối soát / Báo cáo: thêm ô chọn "Tất cả · Hộ 1 · Hộ 2…" (chỉ hiện khi ≥ 2 hộ).

### 4.3 App KH (`/api/kh/quan`)
- Giữ NGUYÊN mọi trường đang có (chân trang web = hộ đăng ký website). THÊM `ho_dang_ban: { id, ten_ho_kd, … }` theo giờ máy chủ, cùng cờ
  "Hiện trên web" (Q8). `HOP_DONG_API_KH.md` tăng `PHIEN_BAN` 61 → 62 + nhật ký + thư App KH và iPhone `viec/DONVI-1/BAO_APPKH.md` (khuôn `viec/ANH-MON-1/BAO_APPKH.md`).
- Hoá đơn App (`/api/kh/don/:ma`) tự theo 4.1 (cùng hàm).

### 4.4 Bài thử 1b — `cong_cu/thu_DONVI1b.js`
- F1 (NT4): đơn hộ 2 → bill có chữ hộ 2; đơn hộ 1 → bill byte-y-hệt hôm nay; F2: in lại đơn cũ sau khi sửa thông tin hộ → theo Q9.
- F3 (NT4): hoá đơn App của đơn hộ 2 mang chữ hộ 2 (đường `dongHoaDon`).
- G1–G3 (NT5): Đối soát "Tất cả" = số trước việc (bộ đơn mẫu cố định, so số tính tay); Σ hộ = tổng chung (có đơn cũ NULL, đơn huỷ, hoàn, nạp tay, tiền
  về muộn); hoàn đơn hộ 1 lúc hộ 2 đang bán → trừ ở hộ 1.
- G4 (NT5): `soKet` chọn hộ hiện tiền mặt vào của hộ, đếm két vẫn so với số "Tất cả"; G5: `/reports/daily`, `/sales`, `/products`, `/staff` lọc
  hộ — Σ hộ = Tất cả; G6: bất biến mới chạy trong `cong_cu/thu_gia_lap.js` (đột biến `VS-TONG-HO` làm giả lập ĐỎ).
- H1 (NT6): `/api/kh/quan` có `ho_dang_ban` đúng theo giờ; trường cũ (chân trang web) không đổi kể cả khi hộ 2 đang bán (theo Q8);
  `cong_cu/thu_HOPDONG_KH.js` xanh.
- Đột biến: `VS-TONG-HO`, `BV-HO-BILL` (bỏ đè chữ hộ), `VS-HOAN-HO` (hoàn tính theo hộ lúc hoàn thay hộ đơn), `BV-KH-HO-DANG-BAN`.

## 5. Phần 1c — chi tiết (làm sau khi có trả lời Q10–Q12)
- Tài khoản nhận từng hộ (ngân hàng BIN + số TK/VA + tên TK) lưu ở `pos_ho_kd` (không phải bí mật) — sửa CHỈ chủ quán + PIN, nhật ký ghi số cũ → mới
  (chống đổi tài khoản nhận để chuyển hướng tiền). Hộ 1: ô trống → dùng biến môi trường hiện có (`TINGEE_SO_TK`, `TINGEE_BIN`) — Render không phải sửa gì.
- Bí mật cổng từng hộ CHỈ ở biến môi trường, đặt tên theo hộ: hộ 1 giữ tên cũ; hộ k: `TINGEE_SECRET_TOKEN_H<k>`, `TINGEE_CLIENT_ID_H<k>` (hoặc theo Q10).
  Màn Cài đặt chỉ hiện "đã cài / chưa cài" + 4 số cuối TK, không bao giờ hiện / ghi khoá.
- `taoQr` nhận tài khoản của hộ phiên (`vietQr.dungVietQr({ bin, soTk })` đã nhận tham số — chỉ đổi chỗ lấy). Gỡ khoá 3.6 cho hộ đã cài.
- NT1 phần tài khoản (ngân hàng + số TK + tên TK) làm ở 1c, có ca lưu / đọc lại / ẩn còn 4 số cuối.
- Webhook: `docBao` (`sepay.js:48`, `tingee.js:47` — cả hai) so `tkKhac` với TK của **hộ của phiên** (không còn một số chung); khoá ký thử theo hộ của phiên. Tiền vào TK hộ khác → `chua_khop`
  `LY_DO_TK_KHAC` như hôm nay.
- Bài thử `cong_cu/thu_DONVI1c.js`: QR phiên hộ 2 chứa BIN + số TK hộ 2 (giải chuỗi VietQR); **phiên tạo 11:59:59 thu 12:00:01 → QR TK hộ 1**;
  Webhook tiền vào TK hộ 2 cho phiên hộ 1 → không chốt, `chua_khop`; sửa TK không PIN → 403; khoá bí mật không có trong CSDL / log / câu trả.
  Đột biến `VS-QR-TK` (QR dùng TK hộ 1 cho phiên hộ 2), `VS-WEBHOOK-TK` (so với TK hộ đang bán thay hộ phiên), `BV-PIN-TK`.
- Soát bảo mật (phiếu: có) chạy ở cả 1a và 1c.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca
1. Quán một hộ, không lịch → mọi thứ như cũ (K1 + toàn bộ bài thử cũ).
2. Phiên QR / App tạo TRƯỚC nâng cấp (`ho_id` NULL), chốt sau → hộ 1, không lỗi (D5).
3. Xác nhận tay chuyển khoản sau khi QR hết hạn (`muon`) → hộ của phiên (D2).
4. Đổi tay hết hạn → về lịch, không kẹt ở hộ đổi tay (C4).
5. Lưu lịch rỗng khi chỉ có một hộ (B9).
6. Phiên QR của hộ 1 khi đã có hộ 2 trong lịch nhưng giờ đang là hộ 1 (E1 vế hộ 1).
7. In lại / xem hoá đơn đơn cũ (`ho_id` NULL) → chữ hộ 1 (1b F1).
8. Khôi phục tệp sao lưu cũ (không có `pos_ho_kd`) → không lỗi, bỏ qua bảng (1a, ca sao lưu).

## 7. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần "đồng ý" hoặc chọn khác)

**Cho 1a**
- **Q1 — Cách ghi khung giờ.** Đề xuất: giờ "Đến" của khung trước = giờ "Từ" của khung sau, ví dụ **06:00–12:00 hộ 1, 12:00–19:00 hộ 2**
  (12:00:00 đúng là hộ 2; 19:00 trở đi là hộ mặc định). Khung không được vắt qua nửa đêm (quán không bán đêm). *Lý do:* cách "06:00–11:59" làm
  câu hỏi "11:59:30 thuộc ai" khó trả lời; cách này không bao giờ có giây nào lọt hay trùng.
- **Q2 — Hộ mặc định** (giờ ngoài mọi khung): đề xuất **hộ 1**, có ô chọn lại.
- **Q3 — Đổi tay hết hạn lúc nào:** đề xuất tới **hết khung đang chạy**; đổi lúc ngoài khung → tới đầu khung kế tiếp trong ngày; không còn khung → hết ngày.
- **Q4 — Chỗ đặt nút "Đổi hộ ngay":** đề xuất ở **Cài đặt › Thông tin quán** (có PIN). Màn Bán hàng là bản vẽ đã chốt — muốn hiện "Đang bán: hộ X" /
  nút đổi ở màn Bán hàng thì cần bạn duyệt sửa bản mẫu (việc riêng).
- **Q5 — Ai thêm / sửa hộ và lịch:** đề xuất **chỉ chủ quán + PIN** (giống gói nạp, hạng). Hộp Thông tin quán của hộ 1 giữ quyền như hôm nay.
- **Q6 — Đơn trên sàn (Grab / Shopee / Be):** đề xuất **theo giờ như quầy** ở 1a (đơn giản). Nếu tài khoản sàn đứng tên MỘT hộ cố định và tiền sàn
  chuyển về tài khoản hộ đó, nói mình — sẽ thêm ô "hộ của kênh" ở 1c.

**Cho 1b**
- **Q7 — Két tiền mặt:** đề xuất **một két chung** (một ngăn kéo thật, đếm như cũ); Đối soát tách số tiền mặt theo hộ để xem. Nếu mỗi hộ đếm và giao
  két riêng khi đổi ca, nói mình.
- **Q8 — Chân trang web / App:** đề xuất chân trang **giữ hộ 1** (hộ đã đăng ký website — đổi theo giờ thì thông tin pháp lý trên web nhảy liên tục);
  App thêm dòng "Đang bán: hộ X" và hoá đơn App theo hộ của đơn.
- **Q9 — In lại đơn cũ sau khi sửa thông tin hộ:** đề xuất **in theo thông tin hiện tại của hộ của đơn** (như hôm nay). Muốn in đúng y tờ cũ thì
  mình chụp chữ đầu bill vào đơn (thêm chút dữ liệu mỗi đơn). Hoàn / huỷ đơn: **thuộc hộ của đơn gốc** dù lúc hoàn hộ khác đang bán.

**Cho 1c** (cần thông tin thật trước khi làm)
- **Q10 — Tingee cho hộ 2:** hộ 2 có tài khoản MB riêng + số tài khoản ảo (VA) riêng không? Dùng CHUNG một tài khoản Tingee (một khoá) theo dõi nhiều
  VA, hay mỗi hộ một tài khoản Tingee (khoá riêng)? Bạn hỏi Tingee giúp mình câu này.
- **Q11 — Ví khách dùng chung mọi hộ:** khách nạp ở hộ 1 rồi tiêu ở hộ 2 → tiền thật nằm ở TK hộ 1, doanh thu ghi hộ 2. Đề xuất: máy **chỉ báo số
  chéo** ở Đối soát (hộ 1 đang giữ hộ cho hộ 2 bao nhiêu), quán tự thanh toán chéo ngoài máy. Hay bạn muốn khác (vd ví tách theo hộ)?
- **Q12 — Số hoá đơn (TQD… HD0016):** đề xuất **giữ một dãy chung** cho mọi hộ (số này dùng để khớp chuyển khoản, không phải hoá đơn điện tử).

## 8. Rủi ro
- `orders.js` (2.272 dòng) là đường tiền đã khoá (CLAUDE.md P4, H.1): 1a chỉ thêm một cột vào câu INSERT + một biến; không đụng phép tính tiền.
- Đồng hồ giả trong bài thử: dùng khuôn có sẵn (`thu_GIOVN1.js`, `thu_CKNOIDUNG1.js`); ca thời gian chạy riêng, nghi thì chạy lặp ≥ 3 lần (K3).
- Turso: đọc cấu hình hộ NGOÀI giao dịch ghi (như `docCauHinhDiem`) — đổi tay chen giữa lúc đọc và lúc ghi đơn thì đơn mang hộ trước lúc đổi
  (chênh < 1 giây, chấp nhận; ca C5 khoá hành vi).
- Bước nâng cấp số 099 (phiếu): trùng lúc gộp thì chat đánh lại.

## 9. Soát kế hoạch (agent phụ chỉ đọc, 18.12.2026) — đã sửa vào các mục trên
- Phạm vi: đúng; thư App KH đổi chỗ thành `viec/DONVI-1/BAO_APPKH.md` (đặt ở gốc kho sẽ ra ngoài Phạm vi).
- Cách ngắn hơn: lưu lịch qua `PUT /settings` → ghi thành phương án C ở 3.2, chọn theo Q5.
- Ca thiếu: thiếu PIN không có mã 403 sẵn (thêm `CAN_PIN_CHU_QUAN` + đột biến `VS-PIN-RONG`); đơn sàn (D7 + `BV-SAN-HO`); nhập nguyên văn ví dụ
  của phiếu (B10); két / báo cáo / bất biến trong giả lập (G4–G6); chân trang web không đổi (H1); tài khoản hộ (1c).
- Đường song song: thêm báo cáo `/products`, `/staff`, thống kê danh sách đơn; ghi rõ cái giữ chung (`/balance`, `/discounts`, gift card,
  `donThu.js`); `quan` trong `routes/hoaDon.js:150`; điều chỉnh tay `adjust` không phải tiền vào; `tkKhac` ở cả `sepay.js:48` và `tingee.js:47`.
