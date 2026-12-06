# XOA-MON-1 — kế hoạch (ĐÃ DUYỆT 06.12.2026 — chat bàn 47; quyết định Q1–Q4 ở trang_thai.md `## Duyệt kế hoạch`, thắng chỗ lệch trong file này)

Việc đụng dữ liệu món mà gói / công thức / topping trỏ tới → phiếu dặn **chờ duyệt kế hoạch**. Mọi số dòng dưới đây đọc trong lượt này trên `17922fd`.

## Ý chính (một câu)
**Một bất biến: món đã xoá thì `is_active = 0`.** Gần như mọi chỗ "món đang bán" đã lọc `is_active = 1` → tự ẩn mà không sửa. Chỉ phải lọc thêm `da_xoa` ở
những chỗ đọc **mọi món kể cả món ẩn** (danh sách Kho + ô chọn trong Kho, sắp thứ tự món, xoá nhóm), và **khoá đường bật lại** (`ghiMon` — chỗ duy nhất ghi `is_active`).

## A0 — mọi chỗ đọc món (`grep -rn "pos_products" server/` = 87 dòng, bỏ `nang_cap/`, `database.js` tạo bảng, `chuanHoaGio.js`, `backup.js` danh sách bảng)

### A0.1 Chỗ phải ẨN món đã xoá
| Chỗ | File:dòng | Đã lọc? | Xử lý |
|---|---|---|---|
| Quầy `GET /products` + `/api/kh/menu` + màn khách + đơn App + xem trước App (cùng `layMenuQuay`/`menuApp`) | `routes/products.js:44-48` | `is_active = 1` | tự ẩn (bất biến) |
| Topping của món ở quầy / App | `products.js:53` | `is_active = 1` | tự ẩn |
| Tạo đơn (quầy, App, giữ chỗ) | `routes/orders.js:443,448`, `utils/topping.js:45-46` | `is_active = 1` | tự chặn (đơn có món đã xoá bị từ chối như món ẩn hôm nay) |
| Ô chọn món: gói, combo, flash, nhóm giảm giá, nhóm giá bán (Settings.jsx:149,233,485 · NhomGiaBan.jsx:29 gọi `GET /products`) | `products.js:44-48` | `is_active = 1` | tự ẩn |
| Ô chọn món quảng cáo + quảng cáo App | `routes/quang-cao.js:104,109-113` (`monDangBan` → `layMenuQuay`, món không bán → đổi đích về `menu`) | có | tự ẩn |
| Tích điểm theo món | `routes/loyalty.js:130` | `is_active = 1` | tự ẩn |
| Sổ cách pha | `kho/cachPha.js:46-47` | `is_active = 1` | tự ẩn |
| Pha chế / định mức (món làm sẵn) | `kho/duLieu.js:124-127` `docMonLamSan` | `is_active = 1` | tự ẩn |
| Gợi ý nhập, phát sinh, việc pha tại chỗ, thẻ nguyên liệu, kho bán | `kho/nhapHang.js:103`, `phatSinh.js:36`, `viec.js:204`, `theNguyenLieu.js:25`, `banHang.js:29` | `is_active = 1` | tự ẩn |
| Chép topping cả nhóm | `products.js:120-123` | `is_active = 1` | tự bỏ qua |
| **Danh sách Kho › Món & công thức** + ô chọn **topping** (ToppingMon.jsx), **món được thêm**, **thành phần công thức** (KhoiCongThuc.jsx `dsMon={dl.san_pham}`, SanPham.jsx:259) — đều lấy `dl.san_pham` | `kho/duLieu.js:58-61` `docSanPham` (qua `GET /kho/san-pham`, `kho/duong.js:137-140`) | **KHÔNG** (cố ý hiện món ẩn) | **SỬA**: `WHERE COALESCE(p.da_xoa,0) = 0`; trả thêm `da_xoa: [{ id, name, xoa_luc, xoa_boi }]` cho ngăn "Món đã xoá" |
| Sắp thứ tự món trong nhóm (đòi ĐỦ mọi món của nhóm) | `products.js:357` | KHÔNG | **SỬA** (K4): `AND COALESCE(da_xoa,0) = 0` — màn chỉ còn thấy món chưa xoá, máy chủ phải đếm cùng tập |
| Xoá nhóm | `products.js:401` | KHÔNG | **SỬA** (A4) |
| Món được thêm topping (ghi) | `kho/mon.js:263-266` | tick MỚI đòi `is_active = 1`; tick cũ giữ | ~~không sửa~~ → SỬA (vòng sửa 1, soát lần 1): máy chủ đặt lại theo tập màn gửi, mà màn không còn thấy món đã xoá → trước khi vá, lưu món được thêm của một topping âm thầm gỡ topping khỏi món đã xoá. Vá: `ghiMonDuocThem` chỉ duyệt món chưa xoá (ca A0d, đột biến BV-DUOC-THEM-LOC-DA-XOA) |
| Tên trùng (tạo / sửa / hiện lại) | `kho/mon.js:29` | `is_active = 1` | không sửa → K5 "món mới cùng tên món đã xoá" tự qua; khôi phục dùng CÙNG hàm |
| Kiểm kê hằng ngày (món làm sẵn) | `kho/kiemKe.js:36-38` `dsDuocKiem` | **KHÔNG** | **Q1** |
| Tồn kho thành phẩm | `kho/duLieu.js:479-483` `docTon` | **KHÔNG** | **Q1** |

### A0.2 Chỗ GIỮ tên món cũ (đọc theo id, KHÔNG lọc `da_xoa`) — không sửa
`utils/goiKhach.js:16` (lịch sử gói), `utils/donApp.js:538` (đơn App), `utils/hangDoiIn.js:119` (in), `utils/manKhach.js:155`, `kho/duLieu.js:57,96,379,462,465`
(tên thành phần / phiếu), `kho/viec.js:112`, `kho/phaChe.js:23`, `kho/kiemKe.js:240`, `kho/cachPha.js:40,51`, `products.js:302` (bán chạy 30 ngày — đếm cả món ẩn,
giữ). Báo cáo / đối soát đọc `pos_order_items` (không JOIN lọc `is_active`) → không đổi.

### A0.3 Chỗ kiểm "món có tồn tại" theo id (ghi) — không sửa
`products.js:426` (ảnh), `kho/duong.js:253` (định mức), `kho/phatSinh.js:106`, `kho/mon.js:190` (công thức), `quang-cao.js:141` (lưu quảng cáo — App tự đổi về `menu`
khi món không bán). Ghi vào món đã xoá qua các đường này vô hại (món không hiện đâu); riêng `ghiMon` / `ghiLuuMon` khoá (xem A2).

### A0.4 Thứ TRỎ tới món và cách xử lý khi xoá (KHÔNG chặn xoá vì bất cứ thứ gì — chờ chat)
| Thứ trỏ tới | Ở đâu | Khi xoá món | Khôi phục |
|---|---|---|---|
| Topping trong `topping_cho_mon` của món khác | `kho/mon.js:91-94,110-118` | **gỡ** (phiếu A2) — cùng giao dịch, dùng lại vòng gỡ của `ghiMon` (tách thành hàm `goTopping`) | KHÔNG tự gắn lại (ghi rõ trong hộp hỏi? — Q2) |
| `topping_cho_mon` / `ghi_chu_nhanh` của chính món bị xoá | cột của món | giữ nguyên | về nguyên |
| Công thức của món (`kho_cong_thuc.san_pham_id`), cách pha, định mức, ảnh | kho | giữ nguyên | về nguyên |
| Món là **thành phần** trong công thức món khác (`kho_cong_thuc.thanh_phan_id`) | `kho/duLieu.js:57` | giữ; món kia vẫn cần thành phần này, nhưng Pha chế không còn liệt kê nó để làm (docMonLamSan lọc `is_active`) → món kia dần "chưa sẵn" | **Q2** |
| Gói (`pos_packages.package_items`), nhóm giảm giá (`pos_product_group_members`), quảng cáo `ma_mon`, flash | theo khoá `sx_product_type/_id` | giữ; lấy món đó từ gói / giảm giá không còn áp được vì không bán | **Q2** |
| Đơn cũ, phiếu kho, lô thành phẩm | theo id | giữ nguyên (đọc ra tên) | — |

## A1 — `server/nang_cap/066_xoa_mon.js` (~8 dòng)
`themCot('pos_products', 'da_xoa INTEGER DEFAULT 0')`, `'xoa_luc TEXT'`, `'xoa_boi TEXT'` — cùng khuôn `064_cach_pha.js` (themCot tự sao lưu bảng có dòng). Mọi câu đọc dùng
`COALESCE(da_xoa, 0)` để dữ liệu cũ NULL coi như chưa xoá.

## A2 — máy chủ xoá / khôi phục (`server/kho/mon.js` + `server/routes/products.js`)
- **Phương án A (chọn):** hai hàm ở `kho/mon.js` (chỗ luật món duy nhất): `xoaMon(tx, id, { nguoi, luc })`, `khoiPhucMon(tx, id, { nguoi, luc })`; ba route mỏng ở `products.js`
  cạnh `PUT /:id`, cùng cổng `soMon` + `authenticate` + `checkPermission('manage_settings')`:
  - `POST /:id/xoa` → `xoaMon`: không thấy → 404 `KHONG_THAY`; đã xoá → 200 (không ghi gì); còn lại `UPDATE … SET da_xoa = 1, is_active = 0, xoa_luc, xoa_boi WHERE id = ?
    AND COALESCE(da_xoa,0) = 0` (điều kiện trong câu ghi; `changes` = 0 → coi như đã xoá) → `goTopping(tx, id)` → nhật ký `kho_nhat_ky_sua` (đối tượng `'mon'`, trường `da_xoa`,
    0 → 1) qua `ghiNguyenLieu.ghiNhatKy` — đúng cách `cachPha.ghi` đang ghi nhật ký món (`kho/cachPha.js:38-41`).
  - `POST /:id/khoi-phuc` → `khoiPhucMon`: 404 `KHONG_THAY`; chưa xoá → 200 không đổi; `tenTrung(tx, name, id)` (CÙNG hàm `mon.js:29`) → 409 `TEN_TRUNG`; `UPDATE … SET da_xoa = 0,
    xoa_luc = NULL, xoa_boi = NULL WHERE id = ? AND da_xoa = 1` — **`is_active` không đụng (vẫn 0)**; nhật ký 1 → 0.
  - Số đơn cũ cho hộp hỏi: THÊM trường `so_don` (= `COUNT(DISTINCT order_id)` trong `pos_order_items` theo `product_id`) vào `GET /kho/mon/:id/trang-thai` — không route mới.
    **Đã làm khác (vòng sửa 1):** chỉ khi `?xoa=1` (cùng `thanh_phan_cua`), do `XoaMon.jsx` gọi lúc bấm "Xoá món"; màn sửa món (`SanPham.jsx`) gọi KHÔNG `?xoa=1` → không đếm đơn.
  - `xoa_boi` = `req.user.username` (như `nguoi` mọi nhật ký Kho).
- **Khoá bật lại** (giữ bất biến): `ghiMon` (`mon.js:99`) đọc thêm `da_xoa`; món đã xoá → 409 `MON_DA_XOA` "Món đã xoá — khôi phục trước khi sửa" (1 dòng). `ghiMon` là
  chỗ DUY NHẤT ghi `is_active` của món đã có (soát kế hoạch xác nhận) → đủ giữ bất biến; ~~`ghiLuuMon` nhánh không đổi thông tin bán KHÔNG chặn~~ → **Q4 đã duyệt: chặn ở CẢ HAI** — `ghiLuuMon` nhánh
  không đổi thông tin bán cũng trả 409 `MON_DA_XOA`, cùng vị từ `daXoa` (ca A2n, đột biến BV-CHAN-LUU-DA-XOA). Đường giá SX / ảnh / `PUT /kho/san-pham` không chặn (không ghi `is_active`).
- Phương án B: route tự viết UPDATE trong `products.js` → chép luật món ra ngoài `kho/mon.js`, đường gộp `/kho/mon` không thấy luật. Bỏ.
- Ước lượng: `mon.js` +28, `products.js` +12, `kho/duong.js` +2.

## A4 — xoá nhóm (`products.js:394-405`)
- Không `kem_mon`: câu xoá đổi điều kiện thành `NOT EXISTS (… category = ? AND COALESCE(da_xoa,0) = 0)` → nhóm chỉ còn món đã xoá xoá được; còn món chưa xoá (kể cả ẨN) → 409
  `NHOM_CON_MON` như cũ (thu_GONMENU1 B5j vẫn đúng).
- `?kem_mon=1`: MỘT `trongGiaoDich`: đọc id món chưa xoá của nhóm → `xoaMon` từng món (cùng hàm A2, có nhật ký) → CÙNG câu DELETE có điều kiện `NOT EXISTS` ở trên; `changes` = 0
  (có món mới chen vào giữa chừng) → huỷ cả giao dịch, 409 `NHOM_CON_MON`. Kiểm nhóm cố định / gốc đứng TRƯỚC như cũ (409 `NHOM_CO_DINH` / `NHOM_GOC`).
- "Chưa xếp nhóm": màn tính bằng `!co.has(p.category)` (`DanhSachMon.jsx:52`) — mọi `category` KHÔNG có trong `pos_nhom_mon` là "Chưa xếp nhóm"; không có đường ghi nào đặt
  `category = ''` (`kiemMon` từ chối chuỗi rỗng, `mon.js:56`). → **Phương án A (chọn, 0 dòng):** giữ `category` = mã nhóm cũ; nhóm xoá rồi thì mã mồ côi = "Chưa xếp nhóm"
  ở mọi màn (`layMenuQuay` cũng coi mã lạ như chưa nhóm, `products.js:40-41`). B: `UPDATE … SET category = ''` — thêm 1 câu, mất dấu nhóm cũ. **Q3.**
- Ước lượng +12.

## A3 — lọc (máy chủ) — chỉ 2 chỗ + bất biến
`duLieu.docSanPham` (+4: lọc + danh sách `da_xoa`), `products.js:357` (+1). Còn lại tự ẩn nhờ `is_active = 0` (bảng A0.1). Q1 có thể thêm 1 dòng ở `kiemKe.js:37`.

## A5 — giao diện (theo DAC_TA mẫu tab ⑨)
- `Kho/SanPham.jsx` (SuaMon, cuối form, CHỈ khi `sp` có và `hasPermission('manage_settings')`): nút **"Xoá món"** → hộp hỏi NGAY TRONG màn
  (không `window.confirm`): "Xoá <tên>? N đơn cũ vẫn giữ tên món. Món vào 'Món đã xoá', khôi phục được." → Xoá → `POST /xoa` → `tai()` + đóng màn.
  **Đã làm khác:** hộp hỏi + nút nằm ở tệp mới `Kho/XoaMon.jsx` (không dùng `setHoi` của SanPham), số lấy từ `trang-thai?xoa=1` lúc bấm; bỏ emoji (luật `thu_GIAODIEN4b` A4a).
- `Kho/DanhSachMon.jsx`: ngăn **"🗑 Món đã xoá (N)"** cuối trang (`<details>`, chỉ khi N > 0): mỗi dòng "tên · xoá bởi … dd.mm" + nút **Khôi phục** (`POST /khoi-phuc`, lỗi
  `TEN_TRUNG` báo bằng `baoLoiTu` có sẵn). Bút chì nhóm: nút "Xoá nhóm" BỎ `disabled … con > 0`; `con > 0` → dòng cam "Nhóm còn N món: a, b, c" + nút "Xoá nhóm và N món"
  (`DELETE …?kem_mon=1`); `con = 0` → "Xoá hẳn" như cũ. Nhóm cố định giữ nguyên (khối Topping không có nút). Sửa luôn chữ "kể cả món ẩn" (`DanhSachMon.jsx:126`,
  chú thích `chung.js:107`) cho đúng nghĩa mới ("món chưa xoá, kể cả món ẩn"). ~25 dòng.
- `Kho/KhoiCongThuc.jsx:28,78-81` (sót, soát kế hoạch bắt): tên thành phần lấy từ `dsMon = dl.san_pham`; lọc món đã xoá thì dòng công thức có thành phần đã xoá hiện TRỐNG tên.
  → SanPham truyền thêm `monDaXoa={dl.da_xoa}`; `monTheo` dựng từ cả hai (chỉ để TRA TÊN), tên món đã xoá kèm "(đã xoá)"; ô gõ thêm thành phần vẫn chỉ lấy `dsMon` (không chọn mới
  được món đã xoá). ~4 dòng.
- Build `client/dist` (P1), `--day-du`.

## Ngân sách
Code ≈ 8 + 28 + 14 + 5 + 45 = **~100 dòng** (phiếu ~150). Thử ≈ 250.

> **Sau soát (vòng sửa 1–2):** các ca A3 "đơn cũ `GET /orders/:id` / `/reports/products` / lịch sử gói đọc ra tên", "tạo đơn với món đã xoá → bị từ chối",
> quảng cáo `mon`, `/kho/pha-che`, và A6 K5 "bật hiện lại món ẨN", "chép topping cả nhóm" KHÔNG viết thành ca — thay bằng căn cứ đọc code, ghi **CHƯA KIỂM** từng ca ở
> `trang_thai.md` (`## Chưa kiểm`). Bảng dưới là kế hoạch gốc.

## Ca thử ↔ Nghiệm thu (`cong_cu/thu_XOAMON1.js`, khuôn `thu_KHOMON1.js`: kho SQLite tạm, nạp THẬT `server/`, chạy được với `--may-chu <bản đột biến>`)
| Mục | Ca |
|---|---|
| A1 | 066 chạy trên bảng có dòng → có 3 cột, dòng cũ `da_xoa` NULL/0 vẫn hiện ở quầy; chạy lại không đổi gì |
| A2 | xoá → 200, `da_xoa 1 / is_active 0 / xoa_luc / xoa_boi = username`; xoá lần 2 → 200, `xoa_luc` không đổi · id lạ → 404 `KHONG_THAY` · id `0x9`/`abc` → không trúng route · xoá topping X đang ở `topping_cho_mon` của 2 món → cả 2 mất X (cùng giao dịch), món không liên quan không đổi `updated_at` · 1 dòng nhật ký `kho_nhat_ky_sua` (mon, da_xoa, 0→1) · khôi phục → `da_xoa 0`, **`is_active 0`**, có trong Kho, không ở quầy · khôi phục khi đã có món ĐANG BÁN cùng tên → 409 `TEN_TRUNG`, dữ liệu không đổi · khôi phục khi món cùng tên chỉ đang ẨN → 200 (ngay dưới ngưỡng) · `PUT /:id {is_active:1}` và `PUT /kho/mon/:id` lên món đã xoá → 409 `MON_DA_XOA`, vẫn không ở quầy · `trang-thai`.`so_don` = số đơn thật (2 đơn, 1 đơn 2 dòng cùng món → 2) · khôi phục ghi 1 dòng nhật ký (da_xoa 1→0) |
| A3 | sau xoá: không có trong `GET /products`, `/api/kh/menu`, `/products/nhom/xem-truoc`, `GET /kho/san-pham` `.san_pham` (= ô chọn topping / thành phần / món được thêm), quảng cáo `mon`, tích điểm `mon`, `/kho/cach-pha`, `/kho/pha-che`; CÓ trong `GET /kho/san-pham` `.da_xoa` · tạo đơn với món đã xoá → bị từ chối · đơn cũ có món → `GET /orders/:id`, lịch sử gói khách (`goiKhach.js:16`), báo cáo món (`/reports/products`) vẫn đọc ra tên · công thức món B có thành phần là món đã xoá → màn vẽ tên + "(đã xoá)", không dòng trống · thứ tự món nhóm: gửi đủ món chưa xoá (thiếu món đã xoá) → 200 |
| A4 | nhóm có 2 món (1 ẩn) không `kem_mon` → 409 `NHOM_CON_MON` · `kem_mon=1` → 200, 2 món `da_xoa 1`, nhóm mất, món hiện ở "Chưa xếp nhóm" (category mồ côi) · nhóm chỉ còn món đã xoá, không `kem_mon` → 200 · Topping `kem_mon=1` → 409 `NHOM_CO_DINH`, không món nào bị xoá · `juice` → 409 `NHOM_GOC` · **một giao dịch**: đột biến tách (xoá món ngoài giao dịch / DELETE ngoài) + món thứ hai ném lỗi giả → BẮT (món thứ nhất không được ở trạng thái đã xoá) |
| A5 | (dựng màn thật, khuôn `chayMan` của thu_HUONGDANPHA1) nút "Xoá món" chỉ khi có quyền & món đã lưu; bấm → hộp hỏi có "N đơn cũ"; không `window.confirm` · ngăn "Món đã xoá (N)" + Khôi phục gọi đúng route · "Xoá nhóm" không còn `disabled` theo `con`; `con>0` → chữ "Nhóm còn N món" + nút "Xoá nhóm và N món" gọi `?kem_mon=1` · nhóm cố định không có nút |
| A6 quyền | nhân viên (không `manage_settings`) → 403 cho `/xoa`, `/khoi-phuc`, `DELETE /nhom/:ma?kem_mon=1` và dữ liệu không đổi; không token → 401 |
| A6 K5 | tạo món mới cùng tên món đã xoá → 200 · sửa món đang bán đổi tên trùng tên món đã xoá → 200 · bật hiện lại món ẨN (chưa xoá) vẫn được · xoá nhóm rỗng như cũ → 200 · chép topping cả nhóm vẫn chạy |
| A7 | thử tay chủ quán (ghi ở trang_thai) |

**Ca hai người cùng bấm:** hai `POST /xoa` song song → cả hai 200, một dòng nhật ký (điều kiện `da_xoa = 0` trong câu ghi); `kem_mon` song song với `PUT /:id {category: ma}` (món mới chen vào) → hoặc món mới cũng bị tính, hoặc 409, không bao giờ "nhóm mất mà còn món chưa xoá".

**Bài cũ phải sửa (hành vi đã duyệt đổi — bài sửa thường, đỏ trên gốc):** `thu_GONMENU1.js` B5d (dò `disabled={dang || con > 0}` — phiếu A5 bỏ cái mờ). Sẽ chạy
mọi bài `thu_GONMENU1/2`, `thu_NHOMMON1`, `thu_KHOMON1`, `thu_TOPPING1/2`, `thu_KHOGON2`, `thu_ANHMON1` sau vá; bài nào dò chuỗi đổi thì xử lý đúng mục 6.7–6.9 LUAT_XAY_APP.

## Đường song song (K4)
- Mọi chỗ ghi `is_active` của `pos_products`: chỉ `ghiMon` (qua `kiemMon`, `mon.js:59`), `taoMon` (món mới) và `xoaMon` của việc này (đặt 0) — grep `is_active` trong `products.js` / `kho/` lúc vá lại một lần.
- Gỡ topping: `ghiMon` B3 (`mon.js:110-118`) và `xoaMon` dùng CHUNG `goTopping`.
- Xoá món: route `/xoa` và nhánh `kem_mon` dùng CHUNG `xoaMon`.
- "Đọc mọi món kể cả ẩn": `docSanPham`, `/thu-tu-mon`, `DELETE /nhom`, `ban-chay` (giữ), `kiemKe.dsDuocKiem`, `docTon` (Q1).

## Đột biến (`viec/XOA-MON-1/dot_bien.py`, mỗi chỗ vá ≥ 1)
Danh sách THẬT (45 đột biến, tên khớp `dot_bien.py`) ở bảng "Chỗ vá → đột biến" của `trang_thai.md` — tên dự kiến lúc lập kế hoạch đã đổi khi viết, không giữ ở đây
để khỏi lệch (soát lần 1). Có đối chứng (bản không đột biến xanh).

## Câu hỏi cho chat (cần duyệt trước khi làm)
- **Q1 — kiểm kê / tồn kho món làm sẵn đã xoá.** Hôm nay hai chỗ này hiện cả món ẨN (`kiemKe.js:36-38`, `duLieu.js:479-483`). **Đề xuất:** kiểm kê hằng ngày ẨN món
  đã xoá (+1 dòng ở `dsDuocKiem` — một vị từ cho danh sách và dòng gửi lên); Tồn kho GIỮ (lô còn trong tủ là hàng thật, vẫn hết hạn / hao hụt như thường).
- **Q2 — không chặn xoá, không cảnh báo thêm?** Món là thành phần công thức món khác, nằm trong gói / nhóm giảm giá / quảng cáo: **đề xuất** không chặn, không xoá dữ liệu trỏ
  tới (khôi phục về nguyên); THÊM một dòng trong hộp hỏi khi món đang là thành phần: "Đang là thành phần của: A, B" (`trang-thai` trả thêm `thanh_phan_cua`, ~4 dòng). Gói / giảm giá:
  không cảnh báo (món không bán thì không lấy / không giảm được — như món ẩn hôm nay). Topping đã gỡ KHÔNG tự gắn lại khi khôi phục.
- **Q3 — món của nhóm bị xoá:** giữ `category` = mã nhóm cũ (tự thành "Chưa xếp nhóm" vì nhóm không còn) — **đề xuất A**, 0 dòng; hay đặt `''`?
- **Q4 — sửa món đã xoá:** chặn 409 `MON_DA_XOA` ở `ghiMon` / `ghiLuuMon` (phải Khôi phục trước) — đây là khoá giữ bất biến "đã xoá ⇒ không bán". Đồng ý?

## Kiểm chung (A6 — ngoài bảng ca)
`npm test` xanh · `(cd client && npm run build)` + `node kiem_tra_truoc_khi_giao.js --day-du` xanh · `python3 viec/XOA-MON-1/dot_bien.py` BẮT đủ, đối chứng xanh · `/ra-soat`
ĐẠT · `/soat-bao-mat` (phiếu `## Soát bảo mật: có`) · `node tu_chay/cong.js chay . 17922fd^ HEAD viec/XOA-MON-1` ĐẠT. Q1 được duyệt → thêm ca "món làm sẵn đã xoá không
có trong GET /kho/kiem-ke, gửi dòng của nó → bị từ chối" + đột biến `BV-LOC-KIEM-KE`.

## Soát kế hoạch (agent phụ chỉ đọc, 06.12) — tóm tắt + đã xử lý
1. Ngoài Phạm vi: **không**. 2. Ngắn hơn: Q4 thu về một dòng ở `ghiMon` (đã nhận); số đơn gộp vào `/kho/mon/:id/trang-thai` (đã nhận, bỏ route `/so-don`).
3. Ca thiếu: nhật ký khi khôi phục, màn khách / lịch sử khách / báo cáo, các lệnh kiểm chung, ca Q1 → **đã thêm** vào bảng / mục Kiểm chung.
4. Song song: bất biến "đã xoá ⇒ is_active 0" đứng vững (chỉ `ghiMon` ghi `is_active` của món đã có; `/price`, `/batch/prices`, `/thong-tin` chỉ INSERT khi chưa có dòng;
   khôi phục sao lưu chép nguyên bảng). **SÓT** `KhoiCongThuc.jsx` tên thành phần trống → **đã thêm** vào A5. Chữ "kể cả món ẩn" ở `DanhSachMon.jsx:126` / `chung.js:107` → đã thêm.
