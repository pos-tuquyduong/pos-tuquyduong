# DIEM-HESO-2 — kế hoạch (CHỜ DUYỆT)

Hệ số điểm theo món ×1 … ×5. Phiếu: `viec/DIEM-HESO-2/phieu.md`. Luật: QUYET_DINH_CHU_QUAN 13.12 15:30, 16.12 19:40.

## 0. Nói ngắn cho chủ quán

- Mỗi món có thêm ô **"Hệ số điểm"** (×1 tới ×5, mặc định ×1) ở Kho › Món & công thức. Món cũ tự là ×1 → điểm mọi đơn cũ và đơn mới
  không đổi hệ số **y như hôm nay**.
- Cách tính: phần tiền của mỗi dòng được nhân hệ số của món đó, cộng lại rồi mới chia ra điểm và **làm tròn xuống một lần ở cuối**.
  Ví dụ phiếu: A ×1 30.000đ + B ×3 25.000đ, 1 điểm / 10.000đ → (30.000 + 75.000) / 10.000 = 10,5 → **10 điểm** (hôm nay là 5).
- Cách làm gọn nhất: **không viết công thức điểm thứ hai**. Đơn đã có sẵn một con số lưu lúc bán — "phần tiền được tính điểm"
  (`tien_hang_diem`, từ DIEM-MON-1) — mà MỌI đường điểm đều đọc (bán quầy / App, thu nợ, mã bill cửa cũ + `/nhap-ma-bill`, hoá đơn, hoàn,
  đền, huỷ, bất biến I8). Bản này chỉ cho con số đó **nhân hệ số từng dòng** lúc bán → mọi đường tự đúng theo.
- Có **6 câu cần bạn chốt** (mục 7), mỗi câu mình đã ghi đề xuất — bạn chỉ cần trả lời "đồng ý cả" hoặc sửa câu nào.

## 1. Code thật đã đọc (lượt này)

| Chỗ | Đọc thấy |
|---|---|
| `server/utils/diemThat.js:31-40` `tienHangDiem` | phần tiền hàng của dòng BẬT điểm = floor(Σ giá dòng bật × tiền hàng / Σ giá dòng); nhánh Q22 (`giamMonThuong`) dòng gói/thẻ tính đủ, cắt trần `Math.min(tienHang, …)` |
| `diemThat.js:47-52` `tienTinhDiem` | tiền trả × `tien_hang_diem` / tiền hàng — mọi đường cộng điểm đi qua đây |
| `diemThat.js:89-127` `tienHoanTinhDiem` | đền (`pos_damage_logs`, gắn mã món) tách phần tắt / bật theo giá dòng; duyệt hoàn (`refund` + `pos_hoan_tien`) KHÔNG gắn dòng → theo tỉ lệ tiền phần còn lại |
| `server/routes/orders.js:554` · `:588` · `:624` · `server/utils/topping.js:77` | cờ `tich_diem` chụp vào dòng đơn LÚC BÁN (món · gói · hạng · topping) |
| `orders.js:1137` · `:1188` · `:1216-1232` | `tienHangDiemDon` tính 1 lần, lưu `pos_orders.tien_hang_diem`, điểm lúc bán = `tinhDiemDon(tienTinhDiem(...))` |
| `orders.js:1078-1090` | chế độ chỉ tính (`chiTinh`) trả `chiTiet` TRƯỚC khi tính `tienHangDiemDon` — báo giá App (`utils/donApp.js:256-261 chiTinh`, `:274 baoGia`) đọc `chiTiet` |
| `orders.js:1745` (thu nợ) · `routes/hoaDon.js:90` · `routes/signup-codes.js:253` (mã bill cũ) · `routes/kh/nhapMaBill.js:48` | đều `tienTinhDiem(don)` trên đơn đã lưu → tự nhận hệ số |
| `utils/nhanDiem.js:44` | mã bill: `diemGoc × heSo` (hoặc `× (heSo−1)` nếu đã cộng lúc bán) |
| `cong_cu/gia_lap/bat_bien.js:150-247` I8 | trọng tài CHÉP RIÊNG: đọc `o.tien_hang_diem`; đền món tắt `den_tat` theo `i.tich_diem = 0` |
| `server/kho/mon.js:64-95 kiemMon` · `:229-275 kiemLuuMon` · `:396 chupMon` | thân sửa món (cả `PUT /products/:id` và `PUT /kho/mon/:id`, cổng `sua_mon_gia` — `kho/duong.js:188`, `routes/products.js:123`); nhật ký Cài đặt chụp cột món |
| `server/kho/duLieu.js:60-63` | `GET /kho/san-pham` kê cột món (không `p.*`) |
| `routes/products.js:62` `layMenuQuay` | `SELECT p.*` → quầy và `/api/kh/menu` thấy mọi cột món mới |
| `routes/kh/index.js:80-95 monKhach` · `:210` `/menu` | trường món của App |
| `client/src/pages/Kho/SanPham.jsx:196-215` | màn sửa món chỉ gửi phần đã đổi (`khac`) |
| `client/src/pages/BanHang/BanHangMoi.jsx:529-545` | ô món quầy (tên + `ChipNhan`) |
| `server/nang_cap/024_tich_diem_mon.js` | mẫu bước thêm cột; bước mới nhất 095, 096 GIOVANG-1 giữ → **097** |

Ghi chú: Giờ vàng = Flash (`readFlashState`) → `flashApplied` (`orders.js:816-838`) → 0 điểm; bản này KHÔNG đụng.

## 2. Phương án

### Phần 1 — cách đưa hệ số vào điểm

| | A (chọn) — nhân hệ số vào `tien_hang_diem` lúc bán | B — cột mới `diem_he_so` riêng, công thức thứ hai |
|---|---|---|
| Ý | `tien_hang_diem` = Σ (phần tiền dòng bật × hệ số dòng), floor MỘT lần. Mọi đường đọc số này qua `tienTinhDiem` | lưu thêm một số / đơn, sửa từng chỗ gọi (6 chỗ) nhân thêm |
| File | `diemThat.js` (+ `tienHoanTinhDiem`), `orders.js` (chụp hệ số dòng), `topping.js`, bước 097, I8 | như A + `hoaDon.js`, `signup-codes.js`, `nhapMaBill.js`, `nhanDiem.js` |
| Dòng | ~30 dòng máy chủ | ~70 |
| Rủi ro | `tien_hang_diem` nay có thể > tiền hàng (tới ×5): rà mọi chỗ coi nó ≤ tiền hàng (đã grep: chỉ `diemThat.js` trần nhánh Q22 + I8 + `gioiThieu.js:99` (gán `null`, không ảnh hưởng)) | hai công thức → lệch (K4 "MỘT vị từ") |

**Chọn A** — ít dòng, một nguồn sự thật, đơn cũ (mọi dòng ×1 / `NULL`) cho ĐÚNG số cũ.

### Phần 2 — hệ số của dòng đơn (cho đền / bất biến)

Đền gắn MÓN (`pos_damage_logs.product_code`) phải trừ theo hệ số LÚC BÁN (chủ quán đổi ×3 → ×1 sau khi bán thì đơn cũ không đổi).

| | A (chọn, soát kế hoạch đề xuất) — ghi hệ số vào `pos_order_items.tich_diem` của dòng | B — cột mới `pos_order_items.he_so_diem` | C — đọc hệ số hiện tại của món |
|---|---|---|---|
| Ý | dòng đơn: `tich_diem` = 0 (tắt) hoặc 1–5 (bật × n); `batDiem` (`diemThat.js:20`) đã coi mọi số ≠ 0 là bật; NULL (dòng cũ) = bật ×1 | thêm cột + INSERT + SELECT | không lưu gì |
| Dòng | ~2 (`orders.js:554`, `topping.js:77` đổi `? 1 : 0` → `? heSo : 0`) + `heSoDiem(d)` | ~8 | 0 |
| Rủi ro | nghĩa cột dòng đơn rộng ra: grep `tich_diem === 1` / `= 1` chỉ gặp câu ghi BẢNG MÓN / GÓI trong bài thử, không chỗ nào so dòng đơn `= 1`; I8 + `tienHoanTinhDiem` đã đọc cột này → kho cũ (đã chạy 024, chưa 097) không lỗi SQL | I8 đọc cột mới → kho chưa chạy 097 lỗi SQL, phải dò cột | SAI khi đổi hệ số sau bán |

**Chọn A.** Bảng MÓN vẫn tách hai cột: `tich_diem` (công tắc ở Cài đặt › Điểm & quà, `loyalty.js:139-152` ghi 0/1) và `he_so_diem` mới — gộp ở bảng món thì
bật lại công tắc sẽ xoá hệ số. Gói / hạng / nạp / kênh: ghi 0 / 1 như cũ (×1).

### Phần 3 — `diem_du_kien` ở báo giá App

| | A (chọn) — tính trong `taoDon` chế độ `chiTinh + tinhThu` | B — tính lại trong `donApp.baoGia` |
|---|---|---|
| | dùng CÙNG `tienHangDiem` + `tienTinhDiem` + `diemTheoCauHinh` (orders.js) + cùng cờ `flashApplied` / `goiNap` / `giftBan` | phải chép các cờ đó ra ngoài |
| Dòng | ~8 | ~20 |

**Chọn A.** Chỉ chạy khi `tinhThu` (báo giá App, `/tinh-thu` quầy) — tạo phiên thanh toán không đọc thêm cài đặt.

### Phần 4 — ô cài đặt & nhãn quầy

- Máy chủ: `kiemMon` nhận `he_so_diem` (số nguyên 1–5, sai → 400 `HE_SO_DIEM_SAI`), danh sách thân của `kiemLuuMon` thêm khoá này; một chỗ
  kiểm cho CẢ hai cửa sửa món (cổng `sua_mon_gia` sẵn có). `chupMon` thêm cột → nhật ký Cài đặt ghi "hệ số điểm: 1 → 3"
  (`nhatKyCaiDat.js` thêm nhãn). `docSanPham` thêm `p.he_so_diem`.
- Kho: `SanPham.jsx` thêm một ô chọn ×1…×5 (gửi khi đổi). ~10 dòng.
- Quầy: `BanHangMoi.jsx` ô món thêm nhãn nhỏ "×n điểm" khi `he_so_diem > 1` VÀ món bật tích điểm VÀ không bán theo kênh (kênh 0 điểm). ~3 dòng
  + build `client/dist`.

## 3. Thay đổi cụ thể (ước lượng)

| File | Việc | Dòng |
|---|---|---|
| `server/nang_cap/097_he_so_diem.js` (mới) | `pos_products.he_so_diem INTEGER NOT NULL DEFAULT 1` — `themCot` tự sao lưu | 10 |
| `server/utils/diemThat.js` | `heSoDiem(d)` (MỘT vị từ: tắt → 0, NULL / 1 / lạ → 1, kẹp 1–5); `tienHangDiem` nhân hệ số dòng bật; trần nhánh Q22 đổi thành `min(max(0, tiền hàng), phần gói) + phần món đã nhân` (= kết quả cũ khi mọi hệ số 1); `tienHoanTinhDiem` đền dòng bật quy theo hệ số dòng (cột `tich_diem` đã SELECT); sửa chú thích "`tien_hang_diem` ≤ tiền hàng" (`:29-30`, `:44`) | 22 |
| `server/routes/orders.js` | dòng món ghi `tich_diem = batDiem ? hệ số món : 0`; `chiTiet` thêm `diem_du_kien` | 9 |
| `server/utils/topping.js` | dòng topping ghi hệ số của chính topping (câu hỏi 5) | 1 |
| `server/kho/mon.js` · `server/kho/duLieu.js` · `server/utils/nhatKyCaiDat.js` | kiểm + nhật ký + đọc | 8 |
| `server/routes/kh/index.js` · `server/utils/donApp.js` | `/menu` món thêm `he_so_diem`; báo giá thêm `diem_du_kien` | 4 |
| `HOP_DONG_API_KH.md` | PHIEN_BAN 61 → 62, hai trường (chỉ THÊM), nhật ký cuối file | 20 |
| `viec/DIEM-HESO-2/THU_APPKH.md` | thư cho App KH (chủ quán chuyển) — Phạm vi không có file thư ở gốc kho | 20 |
| `client/src/pages/Kho/SanPham.jsx` · `client/src/pages/BanHang/BanHangMoi.jsx` + `client/dist` | ô chọn + nhãn | 13 |
| `cong_cu/gia_lap/bat_bien.js` I8 | trọng tài chép riêng: đền món bật nhân hệ số dòng (đọc `i.tich_diem` trong câu JOIN `dt` sẵn có, không thêm câu — DOI-SOAT-1 H2; không cột mới → kho cũ không lỗi) | 8 |
| `cong_cu/thu_DIEMHESO2.js` (mới) | bài thử chính (mục 4); gọi thẳng `BAT_BIEN.I8` trên kho của bài (thay cho sửa kịch bản giả lập — soát kế hoạch) | 350 |
| `cong_cu/thu_HOPDONG_KH.js` | danh sách trắng trường `/menu` + báo giá thêm 2 trường (luật §6.7, vẫn so BẰNG) | 6 |
| `viec/DIEM-HESO-2/dot_bien.py` | đột biến (mục 5) | 45 |
| **Tổng** | | **~500** (ngân sách ~700) |

## 4. Ca thử ↔ nghiệm thu (bài `cong_cu/thu_DIEMHESO2.js`, máy chủ thật + kho tạm như `thu_HOANTIEN2.js`)

Số tay ghi thẳng trong bài (không chép công thức — KHUON_LOI 11.11). Cài đặt: 1 điểm / 10.000đ, tích điểm bật, Flash tắt.

| Nghiệm thu | Ca | Số tay |
|---|---|---|
| 1 | H1 tạo / sửa món `he_so_diem` 3 qua `PUT /kho/mon/:id` (quyền `sua_mon_gia`) → 200, đọc lại 3 | 3 |
| 1 | H2 `PUT /products/:id` cùng kiểm (đường song song K4) | 3 |
| 1 | H3 giá trị sai 0 / 6 / 2,5 / "3" / null → 400 `HE_SO_DIEM_SAI`, giá trị không đổi (ca ngay trên + ngay dưới ngưỡng: 1 và 5 qua — K3) | — |
| 1 | H4 nhân viên không quyền `sua_mon_gia` → 403, không đổi | — |
| 1 | H5 nhật ký Cài đặt có dòng `he_so_diem` cũ → mới | 1 → 3 |
| 1 | H6 món cũ (dòng thêm trước bước 097 / không gửi khoá) đọc ra 1; `GET /kho/san-pham` có trường | 1 |
| 1 | H7 cửa cũ `POST /products` gửi `he_so_diem: 3` → 200, món tạo ra ×1 (cửa này không nhận hệ số — chủ ý); tạo ở `POST /kho/mon` kèm 3 → ×3 | 1 / 3 |
| 2 | D1 phiếu: A ×1 30.000 + B ×3 25.000 tiền mặt | **10** điểm (5 khi không hệ số) |
| 2 | D2 phân số lẻ + làm tròn MỘT lần: đơn D1 + mã giảm 10% cả đơn → (27.000 + 22.500×3)/10.000 = 9,45 | **9** (làm tròn từng dòng ra 8 — đột biến bắt) |
| 2 | D3 món tắt tích điểm ×5: A ×1 30.000 + C(tắt, ×5) 40.000 | **3** |
| 2 | D4 Flash / Giờ vàng: đơn có giảm Flash với món ×3 | **0** |
| 2 | D5 nhánh Q22: món B ×3 25.000 + gói trả trước (bật điểm) 100.000 cùng đơn + voucher giảm món 5.000 → gói 100.000 + món 20.000 × 3 | **16** |
| 2 | D6 topping: ly A ×1 30.000 + topping T ×2 5.000 (1 phần) → 30.000 + 10.000 | **4** (ăn theo ly: 3) |
| 2 | D7 bán đơn D1 còn nợ, đổi B về ×1, rồi thu đủ nợ → vẫn theo hệ số lúc bán | **10** |
| 2 | D8 kho cũ: dòng đơn `tich_diem` NULL / 1 (trước bước 097) và món chưa có cột `he_so_diem` → ×1 | như cũ |
| 3 | M1 đơn App (`POST /api/kh/don`) cùng giỏ D1 → cùng 10 điểm | 10 |
| 3 | M2 mã bill cửa cũ `/nhan-diem` ×2 trên đơn có món ×3, chưa cộng lúc bán | 10 × 2 = **20** |
| 3 | M3 `/nhap-ma-bill` ×2, đơn đã cộng lúc bán | 10 + **10** |
| 3 | M4 hai người cùng nhập một mã bill (Promise.all) → đúng một lần cộng (ca "hai người cùng bấm") | 1 lần |
| 3 | M5 đền ĐỦ món B (×3) 25.000 vào tài khoản → trừ phần của B | ceil(10 × 75.000/105.000) = **8** |
| 3 | M5b đền MỘT PHẦN món B 10.000 → 30.000 quy đổi | ceil(10 × 30.000/105.000) = **3** |
| 3 | M6 đền món A (×1) 30.000 → trừ phần của A | ceil(10 × 30.000/105.000) = **3** |
| 3 | M7 duyệt hoàn một phần (theo SỐ TIỀN, câu hỏi 2) 25.000 vào tài khoản | ceil(10 × 25.000/55.000) = **5** |
| 3 | M7b đền B 25.000 RỒI hoàn 25.000 trên CÙNG đơn (cộng dồn — không phải 8 + 5) | ceil(10 × (75.000 + 25.000 × 30.000/30.000)/105.000) = **10** |

Ghi chú: M5, M5b, M6, M7 mỗi ca một đơn RIÊNG (giỏ D1); M7b là ca cộng dồn.
| 3 | M8 thu nợ đủ (pay-debt) đơn có món ×3 | 10 |
| 3 | M9 huỷ đơn → điểm về 0 | 0 |
| 3 | M10 hoá đơn (`hoaDon.js`) báo số điểm mã bill đúng hệ số | 20 |
| 3 | M11 I8 (`BAT_BIEN.I8`, cũng là phép Đối soát chạy — `doiSoat.js:340`) trên kho sau toàn bộ ca: 0 lệch; ghi tay một đơn sai hệ số → I8 báo đúng đơn đó | |
| 4 | A1 `/api/kh/menu`: món ×3 có `he_so_diem: 3`, món cũ `1`; kiểu số nguyên | |
| 4 | A2 `POST /gio/bao-gia` giỏ D1 → `diem_du_kien: 10`; giỏ có Flash → 0; giỏ nạp / gift → 0; tích điểm tắt → 0 | |
| 4 | A3 báo giá không ghi gì (đếm dòng điểm trước / sau) | |
| 4 | A4 `thu_HOPDONG_KH.js` danh sách trắng khớp + PHIEN_BAN 62 | |
| 5 | Q1 dist build chứa nhãn "điểm" (`--day-du` so băm); thử tay trên điện thoại (mục 8) | |
| dữ liệu cũ | O1 đơn trước bước 097 (`tich_diem` dòng NULL / 1, `tien_hang_diem` cũ) → điểm / đền / I8 y cũ (cùng D8) | |
| K5 | mọi bài thử cũ về điểm vẫn xanh = luồng hợp lệ không bị chặn / không đổi số: `thu_DIEMMON1`, `thu_VOUCHER2` (nhánh Q22), `thu_GIAMDOT1`, `thu_DIEMTHAT1`, `thu_LAMTRON1b`, `thu_VIQUA1`, `thu_DOISOAT1`, `thu_KENH1a`, `thu_KENH1b`, `thu_NAP1`, `thu_TOPPING1`, `thu_HOANTIEN2`, `thu_HUY1`, `thu_P3`, `thu_GIOITHIEU1`, `thu_gia_lap` (chạy qua `npm test`) | |

### Đường song song phải canh (K4)
- Hai cửa sửa món (`PUT /products/:id`, `PUT|POST /kho/mon`) → MỘT hàm `kiemMon`. Cửa tạo món cũ `POST /products` đi `taoMon` (`mon.js:149-164`,
  danh sách cột riêng): món tạo ở đó luôn ×1 (mặc định cột) — chủ ý, không thêm; ca H7 khoá "gửi `he_so_diem` ở cửa này → món ×1, không lỗi".
  Màn Kho tạo món đi `POST /kho/mon` (taoMon rồi kiemMon → có hệ số).
- Khôi phục từ nhật ký: `KHOI_PHUC_DUOC.mon` chỉ nhận giá (`nhatKyCaiDat.js:27`, danh sách chủ quán duyệt 10.12) → dòng hệ số điểm hiện trong
  nhật ký nhưng không có nút khôi phục — chủ ý, không thêm.
- Màn Cài đặt › Điểm & quà (`loyalty.js:127-152`, `client/src/pages/CaiDat/TichDiem.jsx`) bật / tắt tích điểm theo món — không đổi; `client/src/pages/CaiDat/`
  ngoài Phạm vi (Phát hiện: có thể hiện thêm hệ số ở đó sau).
- Bốn chỗ chụp dòng đơn: món (`orders.js:554`), topping (`topping.js:77`), gói (`:588`), hạng (`:624`) — gói / hạng / nạp / kênh luôn ×1
  (`heSoDiem` NULL → 1); kênh (`kenh/duLieu.js`) `tich_diem 0` → 0 điểm, không cần cột.
- Mọi đường đọc điểm đơn: lúc bán, thu nợ, mã bill cũ, `/nhap-ma-bill`, hoá đơn, `truDiemHoan` (hoàn / đền / kết thúc gói / nhận mã sau đền),
  I8 — đều qua `tien_hang_diem` → ca M1–M11.
- `tienHoanTinhDiem` (máy chủ) và I8 (trọng tài) đổi CÙNG luật đền theo hệ số, viết riêng.

### Luồng hợp lệ phải KHÔNG bị chặn (K5)
Sửa món không gửi `he_so_diem` (màn cũ, dist cũ) → 200 như cũ; tạo món mới không gửi → ×1; đơn không SĐT / đơn kênh / đơn nạp; sửa giá món
(cổng giá) không đụng hệ số.

## 5. Đột biến (`dot_bien.py`, mỗi tên một dòng)
`BV-he-so-tien-hang` (bỏ nhân hệ số trong `tienHangDiem` → D1 đỏ) · `VS-lam-tron-tung-dong` (làm tròn điểm từng dòng → D2 đỏ: 8 thay 9) ·
`VS-he-so-dong-tat` (nhân hệ số cả dòng tắt → D3 đỏ) · `VS-tran-q22` (giữ trần cũ `min(tiền hàng, …)` cho cả phần đã nhân → D5 đỏ: 12 thay 16) ·
`BV-chup-he-so-dong` (dòng đơn ghi 1 thay hệ số, đền / I8 đọc hệ số món hiện tại → D7 / M5 đỏ) · `VS-null-he-so` (`heSoDiem(NULL)` → 0 → D8 đỏ) ·
`BV-he-so-topping` (topping ghi 1 → D6 đỏ: 3 thay 4) · `BV-he-so-den` (đền không quy hệ số → M5 đỏ) · `VS-kiem-he-so-6` (cho 6 qua) · `VS-kiem-he-so-le` (cho 2,5 qua) ·
`BV-kiem-he-so` (bỏ khoá khỏi kiemLuuMon → H1 đỏ) · `BV-nhat-ky-he-so` (chupMon thiếu cột → H5 đỏ) · `BV-menu-he-so` · `BV-diem-du-kien` ·
`VS-du-kien-flash` (bỏ cờ Flash khỏi dự kiến → A2 đỏ) · `BV-I8-he-so-den` (I8 bỏ hệ số đền → giả lập đỏ). Có đối chứng (bản chưa đột biến xanh),
chạy từng tên.

## 6. DB
Bước `097_he_so_diem.js`, chỉ THÊM cột, `themCot` tự sao lưu bảng. Không đổi `database.js` (bước 024 cũng chỉ ở `nang_cap`).

## 7. Câu hỏi cho chủ quán (đề xuất của mình in đậm)

1. **Hệ số món và "nhân điểm từ mã bill" có nhân với nhau không?** Ví dụ đơn có món ×3 ra 10 điểm, nhập mã bill ×2 → **20 điểm (nhân
   nhau)**. Đề xuất: **CÓ** — không thêm dòng code nào (mã bill nhân "điểm của đơn", điểm đơn đã gồm hệ số món). Nếu KHÔNG thì mã bill chỉ
   nhân phần ×1 → phải lưu thêm một số / đơn.
2. **Hoàn tiền có duyệt** (HOAN-TIEN-2) hiện nhập theo **số tiền**, không chọn món → máy không biết tiền hoàn là của món A hay B. Đề xuất:
   **giữ đúng luật 17.12 "thu điểm theo tỉ lệ tiền hoàn"** (hoàn 25.000 / 55.000 → thu 5 / 10 điểm, ca M7). **Đền bù** (gắn món) thì thu đúng
   phần của món đó theo hệ số (ca M5: đền B ×3 → thu 8 / 10). Muốn hoàn theo món → một phiếu riêng (thêm chọn món ở màn hoàn).
3. **`/menu` của món đang TẮT tích điểm** trả `he_so_diem` bao nhiêu? Đề xuất: **trả 1** (không hiện nhãn ×n, không hứa điểm — App không
   biết món tắt điểm; số thật nằm ở `diem_du_kien`). Phương án khác: trả 0 (phải nới dải 1–5 trong hợp đồng).
4. **Bản mẫu `ban_mau_pos/`**: nhãn "×2 điểm" chỉ là chữ nhỏ trong ô món, không đổi bố cục. Đề xuất: **không sửa bản mẫu** (nằm ngoài Phạm vi);
   muốn khoá vào bản mẫu thì thêm `ban_mau_pos/**` vào Phạm vi.
5. **Topping** tính hệ số của **chính topping** (mặc định ×1) hay ăn theo ly? Đề xuất: **của chính topping** — cùng luật cờ tích điểm từng dòng
   đã chốt ở TOPPING-1 (Q7).
6. **`diem_du_kien`** = điểm cộng ngay khi đơn thu đủ, **chưa gồm nhân mã bill, coi như không trả bằng quà chào mừng**; Flash / nạp / gift /
   tích điểm tắt → 0. Đề xuất: **đồng ý** (App ghi "dự kiến").

## 8. Thử tay (sau khi làm, cho chủ quán)
1. Kho › Món & công thức › mở một món → chọn "Hệ số điểm ×3" → Lưu → Cài đặt › Nhật ký thấy dòng đổi.
2. Bán hàng: ô món đó có chữ nhỏ "×3 điểm"; bán cho khách có SĐT → điểm gấp 3 phần món đó.

## 9. Chưa kiểm được (dự kiến)
Đối soát không có ca riêng ngoài I8 (Đối soát chỉ cộng sổ điểm — `doiSoat.js:175`; phần soát đơn chạy I8 — ca M11).
App KH hiển thị hai trường mới (kho khác); máy in không liên quan; Turso thật (bài thử chạy SQLite tạm).
