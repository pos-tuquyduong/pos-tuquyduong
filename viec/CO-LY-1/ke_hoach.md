# CO-LY-1 — Kế hoạch (chờ chat duyệt)

Đọc trong lượt này (11.12): phiếu, `CLAUDE.md`, `KHUON_LOI.md`, `LUAT_XAY_APP.md`, `QUYET_DINH_CHU_QUAN.md` (không có dòng nào về cỡ ly),
và code ở mọi chỗ dẫn bên dưới. Số dòng là số ở commit `342f11d`.

## 0. Phát hiện then chốt — vì sao việc này nhỏ hơn vẻ ngoài

1. **MỌI đường tạo đơn đi qua MỘT hàm** `taoDonGoc` (`server/routes/orders.js` 230): `POST /orders` (1529), `POST /orders/tinh-thu` (1586),
   phiên thanh toán QR / ví (`server/utils/giuCho.js` 86 tính, 183 chốt), báo giá + đặt đơn App (`server/utils/donApp.js` 254 qua `taoDon`),
   màn khách (`server/utils/manKhach.js` 151). Giá món tra ĐÚNG MỘT CHỖ: `orders.js` 519–521
   (`unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : product.price`). → nghiệm thu C chỉ cần đổi một chỗ đó qua một hàm chung.
2. **Mọi ưu đãi tính trên `it.unit_price` của dòng**: Giờ vàng (`orders.js` 662–692), hạng (`tiLeHangMon` 822 → `tinhUuDai` 897–905),
   mã / voucher / quà đổi điểm (`tinhUuDai`, `utils/uuDai.js` 34–35), mã "một món" chọn dòng giá cao nhất (`utils/itemScopeDiscount.js` 31–32).
   Dòng cỡ L mang `unit_price` = giá L → hạng %, Giờ vàng %, mã, voucher tự tính trên giá L, **không chép công thức nào**.
3. **Kho một hàm**: `canCuaItems` (`server/kho/banHang.js` 54–72) phục vụ cả kiểm đủ hàng lúc giữ (`giuCho.js` 120 → `kiemDuHang`), phần
   đang giữ của phiên khác (`docKhaNang` 30–49) và trừ kho trong giao dịch đơn (`truKhoDon` 108–129, gọi ở `orders.js` 1222). Huỷ / xoá đơn trả
   kho bằng cách đổi phiếu bán sang `huy` (`huyPhieuBan` 132–140, gọi ở `orders.js` 1862 và 2018) → trả ĐÚNG từng dòng đã trừ, không tính lại.
4. **Giờ vàng chỉ có kiểu %** (`utils/flashState.js` 47–48; không có khoá "giá còn lại" — grep `gia_con|giaConLai|flash_gia` không ra gì
   trong `server/`). Nhánh "đặt giá còn lại" của D không có code để sửa → ghi Phát hiện, không làm.
5. **Quầy đang chặn mọi đơn gói** (`orders.js` 211–213 `GOI_TAM_DUNG`), App không bán gói.

## 1. Dữ liệu (nghiệm thu A, B, C) — bước nâng cấp `server/nang_cap/079_co_ly.js` (số TẠM — chat đánh lại lúc gộp)

| Bảng / cột | Nội dung |
|---|---|
| `pos_co_ly` (mới) | `ma TEXT PRIMARY KEY`, `ten TEXT` (≤ 20), `ten_ngan TEXT` (≤ 3), `he_so_mac_dinh REAL`, `thu_tu INTEGER`, `hien INTEGER`, `tao_luc`, `sua_luc`. Gieo `('thuong','Thường','M',1,1,1)` và `('lon','Lớn','L',1.4,2,1)` (INSERT OR IGNORE). |
| `pos_mon_co` (mới) | `san_pham_id INTEGER`, `co_ma TEXT`, `gia INTEGER`, `he_so REAL`, khoá chính `(san_pham_id, co_ma)`. **Chỉ chứa cỡ KHÁC cỡ gốc.** |
| `pos_order_items` + 3 cột | `co_ma TEXT`, `co_ten TEXT`, `co_ten_ngan TEXT` (chụp lúc bán) — `themCot` như bước 078. |

**Cỡ gốc = `thuong`** (hằng số có tên `CO_GOC` ở `server/utils/coLy.js`, cùng khuôn `LOAI_MON_POS` của `kho/mon.js` 16):
- Giá cỡ gốc **chính là `pos_products.price`** — không chép sang bảng mới → `price` LUÔN = giá Thường *theo cấu trúc*, không cần đồng bộ
  (App cũ, báo cáo, Giờ vàng, `PUT /products/price` (products.js 148), `PUT /products/batch/prices` (192), màn "Giá bán" NhomGiaBan.jsx
  — tất cả đúng y như hôm nay, không sửa).
- Hệ số cỡ gốc = 1 (công thức món = 1 ly Thường). Cỡ gốc không ẩn, không xoá được.
- "Món bán nhiều cỡ" ⇔ món có ≥ 1 dòng `pos_mon_co`. Tắt ô → xoá các dòng của món đó (dữ liệu cấu hình, không phải sổ tiền).

| | Phương án A (chọn) | Phương án B |
|---|---|---|
| Giá Thường | ở `pos_products.price` (một nguồn) | chép vào `pos_mon_co` + đồng bộ `price` ở mọi đường ghi giá (3 route) |
| Dòng code | ~40 (bước nâng cấp) | ~40 + ~25 đồng bộ + bài thử lệch giá |
| Rủi ro | thấp — không có hai nguồn giá | hai nguồn lệch nhau (K4: 3 đường ghi giá) |

Cột `co_*` ở dòng đơn: món MỘT cỡ → để NULL (bill không thêm gì — K5 đơn cũ và món cũ in như nay); món nhiều cỡ → ghi cả khi bán cỡ gốc
(bill "Trà (M)" để nhân viên pha không nhầm). `pos_damage_logs` + cột `co_ma TEXT` (đền theo cỡ — mục 3j).

**Tên dòng đơn (soát kế hoạch vòng 1 — đổi phương án):**
| | Phương án A (chọn) | Phương án B (bản đầu) |
|---|---|---|
| Cách | `product_name` của dòng = `tenCo(ten, co)` = "Trà (L)" cho món nhiều cỡ (một hàm ở `utils/coLy.js`); cột `co_*` vẫn ghi cho tem, khoá gộp, đền, báo cáo | `product_name` = tên món; MỖI màn tự ghép " (L)" từ `co_ten_ngan` |
| Chỗ hiển thị tự đúng | bill (`hoaDon.js` 137 → quầy, App, trạm in), Lịch sử đơn (`Orders.jsx` 540–542), danh sách đơn (`donQuay.js` 16–17 `COT_MON`), bảng giao hàng (`giaoHang.js` 800–805), bản in dự phòng (`InvoicePrint.jsx` 286), lịch sử đơn App (`donApp.js` 494), dòng người pha của đơn App đã trả (`donApp.js` 604) | phải sửa từng chỗ trên (≥ 8 chỗ) — bản đầu sót 5 chỗ (agent soát bắt) |
| Phải sửa thêm | `donApp.js` 376–381 `dongThan` (thân đơn App CHƯA trả phải cùng hình đơn đã trả — chú thích 374–375) dùng cùng `tenCo`; `client/src/pages/Orders/NutCachPhaDon.jsx` 7 tra cách pha theo tên → bỏ hậu tố cỡ trước khi tra (`useCachPha.js` 15 so `m.ten === ten`) | — |
| Rủi ro | chỗ nào so `product_name` với tên menu — grep `theoTen(` chỉ ra 1 chỗ (NutCachPhaDon) | sót màn (K4) |

## 2. Hàm chung `server/utils/coLy.js` (mới, ~90 dòng)

- `docCo(csdl)` → danh sách cỡ theo `thu_tu`. `docCoMon(csdl, spIds)` → Map món → [{ ma, ten, ten_ngan, gia, he_so }] gồm cỡ gốc đầu tiên
  (gia = price, he_so = 1) rồi các cỡ đang `hien` có dòng `pos_mon_co`. **Một vị từ "món bán cỡ X"** dùng cho menu quầy, menu App, tra giá, kho.
- `traCo(csdl, product, co)` → `{ gia, he_so, co_ma, co_ten, co_ten_ngan }` hoặc `{ loi: 400 CO_KHONG_BAN }`:
  không gửi `co` (undefined / null) → cỡ gốc · `co` = cỡ gốc → gốc · cỡ ẩn / món không bán cỡ đó / `co` không phải chuỗi → 400.
  Món một cỡ → `co_*` = null. ĐỌC trong MỘT câu (JOIN `pos_mon_co` + `pos_co_ly`) → giá và nhãn cỡ là cùng một bản chụp.
- `kiemCoMon(than, laChuQuan)` (thân lưu món) và `kiemBangCo(than)` (Cài đặt › Cỡ ly): giá số nguyên > 0 → không thì 400 `GIA_KHONG_HOP_LE`
  (mã CÓ SẴN, `kho/mon.js` 35); tên 1–20, tên ngắn 1–3 ký tự, hệ số > 0 và ≤ `HE_SO_TOI_DA` (= 5, hằng số có tên), tối đa 2 số lẻ.
- `tenCo(ten, co)` / `boHauToCo(ten, coTenNgan)` — tên dòng "Trà (L)" và ngược lại (một chỗ; quầy, App, tem dùng chung).
- Kho KHÔNG thêm luật làm tròn: `trienKhai` nhân số thực, sai số `SAI_SO` = 1e-9 (`kho/tinh.js` 33–52, 72) — "luật đơn vị kho đang có" là
  không làm tròn. Hệ số ≤ 2 số lẻ → số phần = `sl × heSo` nhân thẳng (soát vòng 1: bỏ hàm làm tròn riêng của bản đầu).

## 3. Bảng mọi chỗ bị đụng — mỗi chỗ một dòng

### 3a. Đường tạo đơn / tiền (C, D)
| # | file:dòng (342f11d) | Sửa |
|---|---|---|
| C1 | `server/routes/orders.js` 449–461 (đọc món), 519–521 (giá) | gọi `traCo(queryOne, product, item.co)`; `unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : co.gia`; lỗi → 400 trả nguyên |
| C2 | `orders.js` 525–539 (`orderItems.push`) | thêm `co_ma, co_ten, co_ten_ngan`; `product_name: tenCo(product.name, co)` (món một cỡ → tên y như cũ). Không ghi hệ số lên dòng (kho đọc lại từ bảng — E1) |
| C3 | `orders.js` 1206–1216 (INSERT `pos_order_items`) | ghi 3 cột `co_*` |
| C4 | `orders.js` 1044–1056 (kết quả `chiTinh` / tinh-thu) | trả `co_ma`, `co_ten_ngan` mỗi dòng (quầy, màn khách, báo giá App ghép dòng) |
| D1 | Giờ vàng `orders.js` 662–692 | KHÔNG sửa — % trên `unit_price` dòng = giá cỡ (bài thử khoá) |
| D2 | Hạng / mã / voucher / quà đổi điểm `orders.js` 810–934, `utils/uuDai.js`, `utils/itemScopeDiscount.js` | KHÔNG sửa — tính trên `unit_price` dòng (bài thử khoá hạng % trên L, mã một món chọn dòng L) |
| D3 | Gói: `orders.js` 503–521 | `item.from_package` + cỡ ≠ gốc → 400 `GOI_CHI_CO_THUONG` (3 dòng, trước khi cho 0đ). Không gửi cỡ = gốc → luồng gói cũ không đổi (K5) |
| C5 | Topping: `utils/topping.js` `dongTopping` | KHÔNG sửa — topping không có cỡ; `co` của dòng topping bị bỏ qua. Món `la_topping` không bật cỡ được (kiểm ở B) |
| C6 | `taoDon` cửa chặn `orders.js` 209–228 | KHÔNG sửa |

### 3b. Đường App (H) — `server/utils/donApp.js`, `server/routes/kh/*`
| # | file:dòng | Sửa |
|---|---|---|
| H1 | `donApp.js` 154–160 (kiểm dòng món, danh sách trắng ngầm) | nhận `co` (chuỗi ≤ 20 hoặc bỏ trống); khác → `sai` như mọi khoá lạ |
| H2 | `donApp.js` 78–82 `bamGio` | thêm `co` vào phần băm **CHỈ KHI CÓ** (cùng khuôn topping dòng 82) → khoá gửi App cũ không lệch |
| H3 | `donApp.js` 207–231 `dungItems` | chuyển `co: m.co` vào items; bảng `can` (tồn sơ bộ) giữ đếm theo ly — kiểm thật theo hệ số ở `giuCho.js` 120 (`kiemDuHang` → E2) |
| H4 | `donApp.js` 296–301 (báo giá: dòng trả App) | thêm `co` (mã) + `co_ten` vào dòng |
| H5 | `donApp.js` 552–560 (chi tiết đơn App), 494 (lịch sử), 604 (dòng người pha — đọc JSON `than.dong`, dựng ở 376–381) | tên tự có "(L)" nhờ C2; `dongThan` 376–381 dùng `tenCo` cho đơn CHƯA trả; chi tiết đơn thêm `co` (mã) cho App |
| H6 | `server/routes/kh/index.js` 62–67 `monKhach` | `co`: món nhiều cỡ → `[{ ma, ten, ten_ngan, gia, gia_hang }]` (gốc đứng đầu, `gia_hang = giaCacHang(gia, …)` hàm sẵn có `utils/giaHang.js` 22); món một cỡ → `null`. Giữ `gia`, `gia_hang` = cỡ gốc. **Không trả hệ số** (thông tin kho). |
| H7 | `server/utils/donApp.js` 62–67 `GIU_MA` | thêm `CO_KHONG_BAN` (mã quầy giữ nguyên khi trả App, cùng khuôn mã topping dòng 66); `routes/kh/loi.js` KHÔNG sửa |
| H8 | `HOP_DONG_API_KH.md` | PHIEN_BAN 47 → 48 (TẠM), cửa `/menu` (`co`), thân đặt / báo giá (`mon[].co`), mã lỗi mới, khối máy đọc, nhật ký |
| H9 | `cong_cu/thu_HOPDONG_KH.js` | khoá trường mới (danh sách trắng — LUAT §6.7: sửa đúng dòng danh sách, vẫn so BẰNG) |

### 3c. Menu quầy + màn khách
| # | file:dòng | Sửa |
|---|---|---|
| M1 | `server/routes/products.js` 45–80 `layMenuQuay` (dùng chung quầy + App + màn khách) | thêm `co` (cùng `docCoMon`, một câu cho cả menu) |
| M2 | `server/utils/manKhach.js` 158–161 (màn khách lúc thu) | dòng lấy tên từ MENU (160), không từ `product_name` → `tenCo(ten, co của dòng tinh-thu)` |
| M3 | `manKhach.js` 124–126 (thực đơn lúc rảnh) | KHÔNG sửa — hiện giá cỡ gốc như nay (ghi CHƯA KIỂM / đề xuất sau) |

### 3d. Kho (E)
| # | file:dòng | Sửa |
|---|---|---|
| E1 | `server/kho/banHang.js` 30–33 `docKhaNang` | đọc thêm hệ số món–cỡ (một câu `pos_mon_co`) vào `ctx.heSo` |
| E2 | `banHang.js` 54–72 `canCuaItems` | `sl` của dòng món = `sl × heSo(p.id, i.co)` (gốc / không cỡ / cỡ lạ → 1); topping không nhân. Áp cho CẢ ba người dùng hàm (kiểm, giữ, trừ) — một chỗ sửa |
| E3 | `banHang.js` 109 `truKhoDon` (`that = items.map(...)`) | chép thêm `co: i.co_ma` — **đường song song K4**: không chép thì trừ kho theo hệ số 1 dù kiểm theo 1,4 |
| E4 | `huyPhieuBan` 132–140 | KHÔNG sửa — trả đúng dòng phiếu đã trừ (bài thử khoá: huỷ đơn L → tồn về đúng số trước bán) |
| E5 | `tonMenu` 143–165 (số còn trên thẻ món) | KHÔNG sửa — số còn tính theo 1 ly cỡ gốc; bán L vẫn bị `xetDu` chặn đúng theo hệ số (ghi CHƯA KIỂM: badge L lạc quan) |
| E6 | `kho/viec.js` 217 | KHÔNG sửa — kiểm 1 ly gốc |

### 3e. Lưu món (B) và Cài đặt › Cỡ ly (A)
| # | file:dòng | Sửa |
|---|---|---|
| B1 | `server/kho/mon.js` 227–264 `kiemLuuMon` | nhận `co: [{ ma, gia, he_so }]` (mảng rỗng = tắt nhiều cỡ). Giá → quyền như `price` (route `QUYEN_MON` = `sua_mon_gia`); **hệ số → chỉ chủ quán** (như `PHAN_CONG_THUC` 22, vì đổi lượng trừ kho). Món topping → 400 |
| B2 | `kho/mon.js` 293–322 `ghiLuuMon` | trong CÙNG giao dịch: xoá dòng `pos_mon_co` của món rồi ghi lại theo thân (chỉ cỡ đang có trong `pos_co_ly`); không mở đường ghi thứ hai |
| B3 | `server/kho/duLieu.js` 61 (danh sách món của màn Kho) | trả `co` của từng món (để màn sửa món nạp bảng cỡ) |
| A1 | `server/routes/co-ly.js` (mới) | `GET /` (mọi nhân viên đăng nhập) · `PUT /` cả danh sách một lần (chỉ chủ quán — `checkPermission('chi_chu_quan')` cùng khuôn `products.js` 502; ghi qua `loiGhi` để bánh cóc "route ghi không qua loiGhi" `kiem_tra_truoc_khi_giao.js` 650–657 không mọc): thêm / sửa tên / tên ngắn / hệ số mặc định / thứ tự / ẩn; cỡ không có trong thân = xoá → chặn 409 `CO_DANG_DUNG` nếu còn dòng `pos_mon_co` (gợi ý ẩn); cỡ gốc không ẩn / xoá → 400 |
| A2 | `server/routes/products.js` (đầu file, trước các route `/:id`) | `router.use('/co-ly', require('./co-ly'))` → `/api/pos/products/co-ly` (không sửa `server/index.js` — ngoài Phạm vi) |
| A3 | `server/routes/backup.js` 60–112 (danh sách bảng sao lưu) | thêm `pos_co_ly`, `pos_mon_co` (K4: bảng mới mà quên sao lưu = mất cấu hình khi khôi phục) |

### 3f. In (F) — mọi tờ đều dựng từ `client/src/utils/` (trạm in và App gọi lại cùng hàm qua `import()`)
| # | file:dòng | Sửa |
|---|---|---|
| F1 | `server/routes/hoaDon.js` 137 `dungHoaDon` (bill quầy + bill App qua `utils/dongHoaDon.js` + trạm in qua `hangDoiIn.js` 235) | KHÔNG sửa — `product_name` đã là "Trà (L)" (C2) |
| F2 | `client/src/utils/inPhieu.js` 173 `dungTem` | `ten` = `boHauToCo(product_name)` + " · LỚN" (`co_ten` in hoa) khi có cỡ |
| F3 | `inPhieu.js` 189–190 `dungPhieuPhaChe` | **K4**: khoá gộp dòng thêm `co_ma` (hai cỡ cùng món đang bị gộp làm MỘT dòng!), tên dòng thêm " · LỚN" |
| F4 | In lại | KHÔNG sửa — in lại đọc lại cột `co_*` của dòng đơn qua F1–F3 (bài thử: in lại đơn L ra (L); đơn cũ cột NULL in như cũ) |
| F5 | `tram_in/` | KHÔNG sửa — trạm vẽ dữ liệu `hangDoiIn.duLieuVe` (225–241) = F1 + bộ in client |

### 3g. Quầy — giao diện (G) — bản mẫu TRƯỚC
| # | file | Sửa |
|---|---|---|
| G1 | `ban_mau_pos/ban_mau_pos.html` (thẻ món ~938) | món nhiều cỡ: hàng nút "M 35k · L 45k" trên thẻ; bấm = vào giỏ một chạm (món có tuỳ chọn topping / ghi chú → mở khung như nay, cỡ đã chọn sẵn — DAC_TA 2410 mục 7); giỏ: hai cỡ cùng món = hai dòng, tên "Trà (L)"; vừa 360 px |
| G2 | `ban_mau_pos/DAC_TA.md` | thêm mục "Cỡ ly" (hành vi trên) |
| G3 | `ban_mau_pos/thu/co_ly.js` (mới) | phép mới: thẻ có nút cỡ, một chạm thêm đúng cỡ/giá, hai cỡ hai dòng, món một cỡ không có nút. `chay_thu.sh` ĐẠT, tổng phép ≥ 235 (mốc đo 11.12 trên 342f11d: `TỔNG: 235 đạt · 0 hỏng`; CLAUDE.md §3 còn ghi 186 — số cũ) + số phép mới |
| G4 | `client/src/pages/BanHang/BanHangMoi.jsx` 251 `chamMon` + chỗ vẽ thẻ món | nút cỡ trên thẻ; `chamMon(s, co)` |
| G5 | `client/src/pages/BanHang/tinh.js` 96 `khoaGop` | **K4**: thêm `co` vào khoá gộp (không thì L gộp vào dòng M) |
| G6 | `tinh.js` 227–235 (thân gửi máy chủ) | gửi `co` mỗi dòng; tên dòng giỏ "Trà (L)", `unit_price` = giá cỡ (chỉ hiển thị — máy chủ tự tra) |
| G7 | `client/src/pages/BanHang/KhungChonMon.jsx` | nhận cỡ đã chọn, giữ khi thêm vào giỏ |
| G8 | `client/src/pages/Orders.jsx` 540–542 · `client/src/pages/Reports.jsx` 255 | Lịch sử đơn: tên tự có "(L)" (C2). Báo cáo: `key={p.product_code}` trùng khi J1 tách cỡ → khoá `product_code + co_ma` |
| B4 | `client/src/pages/Kho/SanPham.jsx` (~269 ô giá) + `BangCo.jsx` (mới) | ô "Món này bán nhiều cỡ" + bảng: tích cỡ, giá, hệ số (mặc định lấy của cỡ; ô hệ số chỉ chủ quán sửa) — gửi chung thân `PUT /kho/mon/:id` |
| A4 | `client/src/pages/CaiDat/CoLy.jsx` (mới) + đăng ký thẻ ở `theCaiDat.js` / `Settings.jsx` | Cài đặt › Cỡ ly: danh sách, thêm, sửa, thứ tự, ẩn; nút xoá → máy chủ báo `CO_DANG_DUNG` |
| P | `client/dist/` | `npm run build` sau mọi sửa `client/src/` (P1) |

### 3j. Đền / sự cố theo dòng — ĐƯỜNG TIỀN song song (agent soát bắt; bản đầu ghi sai là "chỉ hiển thị")
| # | file:dòng | Sửa |
|---|---|---|
| R1 | `server/routes/damages.js` 187–189 (dòng của mã: `MAX(unit_price)`), 194–195 (đã đền), 199–200 (topping của ly), 207–216 (trần `tranLan` / `tranTong`) | thêm điều kiện `COALESCE(co_ma,'') = COALESCE(?,'')` (thân gửi `co_ma`, bỏ trống = không cỡ) ở CẢ bốn chỗ; ghi `co_ma` vào `pos_damage_logs`. Hôm nay đơn có Trà M 35.000 + Trà L 45.000: đền 1 ly M thì trần = 45.000 (giá L) — **đền lố tiền khách** |
| R2 | `client/src/pages/Orders.jsx` 872–878 (chọn món đền: `key/value = product_code`) | khoá `product_code + co_ma`, gửi `co_ma` |
| R3 | `server/utils/giaoHang.js` 454–457 `chotHuyGiao` (`GROUP BY product_code`, `MAX(unit_price)` → sổ hàng hỏng) | gom theo `product_code, co_ma` (giá trị hàng hỏng đúng theo cỡ; không có tiền khách) |
| R4 | `server/routes/refunds.js`, `server/utils/tienDaTra.js` 17 | KHÔNG sửa — hoàn theo đơn / theo id dòng (grep `product_code` trong refunds.js: 0 chỗ) |

### 3h. Đối soát / báo cáo (J)
| # | file:dòng | Sửa |
|---|---|---|
| J1 | `server/routes/reports.js` 64–76 (bán chạy trong ngày) và 178–202 (bán theo món) | `GROUP BY oi.product_id, COALESCE(oi.co_ma, '')`, tên " (L)" → tách theo cỡ; tổng tiền không đổi (cùng tập dòng). Bài thử: Σ doanh thu trước = sau |
| J2 | `server/utils/doiSoat.js` | KHÔNG sửa — đối soát theo đơn (144, 413 chỉ xét dấu `product_id`) |

### 3i. Chỗ đọc `product_name` mà KHÔNG sửa (chỉ hiển thị phụ — ghi để chat biết đã rà)
`server/routes/don-mo-rong.js`, `server/routes/packages.js`, `client/src/pages/CaiDat/ChuKhach.jsx` (chữ mẫu) — tên tự có "(L)" nhờ C2.
(Bản đầu xếp nhầm `damages.js` vào đây — nay ở 3j.) Chương trình đặc biệt "miễn món" CHƯA nối vào tính tiền đơn (`orders.js` chỉ nhắc ở 1491,
phần in) → không có gì để sửa; quà đổi điểm là voucher → đi `tinhUuDai` như mọi voucher (ca C·voucher).

## 4. Ca thử — ánh xạ 1-1 với `## Nghiệm thu` (bài `cong_cu/thu_COLY1.js`, chạy trên kho thử như các `thu_*` hiện có)

| NT | Ca | Đỏ trên gốc vì |
|---|---|---|
| A | A1 sau bước 079: có `Thường/M/1` và `Lớn/L/1,4`, thứ tự 1–2 · A2 chủ quán thêm "Nhỏ/S/0,8", đổi tên, đổi thứ tự, ẩn → GET thấy đúng · A3 quản lý / nhân viên PUT → 403 · A4 xoá cỡ đang có món dùng → 409 `CO_DANG_DUNG`, dữ liệu không đổi · A5 ẩn / xoá cỡ gốc → 400 · A6 tên 21 ký tự / tên ngắn 4 ký tự → 400 (ca ngay trên + ngay dưới ngưỡng 20 / 3) | bảng / route chưa có |
| B | B1 lưu món bật L 45.000 → `pos_mon_co` có dòng, `price` vẫn 35.000 · B2 giá L 0 / −1 / 1,5 / "45000" → 400 `GIA_KHONG_HOP_LE` · B3 quản lý gửi hệ số → 403, gửi chỉ giá → được · B4 tắt nhiều cỡ (mảng rỗng) → hết dòng · B5 món topping bật cỡ → 400 · B6 `PUT /products/price` đổi giá → giá cỡ gốc trên menu đổi theo (một nguồn) | chưa có |
| C | C1 quầy `POST /orders` L → unit_price 45.000, total đúng · C2 tinh-thu L · C3 phiên QR (tạo + chốt) L · C4 báo giá + đặt App L — **4 đường, mỗi đường một ca** · C5 client gửi `unit_price: 1` với L → máy chủ bỏ qua · C6 `co` món không bán / cỡ ẩn / `co: 5` → 400 `CO_KHONG_BAN`, không đơn nào được ghi · C7 không gửi `co` → Thường · C8 dòng đơn có `co_ma='lon'`, `co_ten='Lớn'`, `co_ten_ngan='L'` | quầy hôm nay bỏ qua `co`, ghi 35.000 → đỏ |
| C·hạng | khách Vàng 10 % mua L 45.000 → tier_unit_price 40.500 (số tính tay) | giá gốc 35.000 → 31.500 |
| C·mã | mã "giảm 1 món 100 %" với giỏ M + L → giảm dòng L (45.000) | — (khoá luồng; ca đột biến) |
| C·voucher | voucher % 10 (cả quà đổi điểm) trên đơn 1 L → giảm 4.500 (tính tay) | gốc 3.500 |
| C·điểm | khách có SĐT mua 1 L trả đủ → điểm tính trên 45.000 đã trả (cùng `tinhDiemDon`) | gốc tính trên 35.000 |
| D | D1 Giờ vàng 20 % L → flash_unit_price 36.000, M 28.000 · D2 gói `from_package` + L (qua `taoDonGoc` như `thu_BOMANCU1`) → 400 `GOI_CHI_CO_THUONG`; `from_package` không cỡ → vẫn 0đ (K5) | gốc cho L 0đ |
| E | E1 công thức 15 g × 3 ly L (1,4) → trừ 63 g (tính tay, so ±1e-9) · E2 ca số lẻ: 7 g × 1 L → 9,8 g; hệ số 1,25 × 2 ly × 0,3 kg → 0,75 kg; topping trong ly L KHÔNG nhân hệ số · E3 giữ hàng phiên QR L tính 1,4 · E4 đủ cho 2 ly M mà thiếu cho 2 ly L → 400 `THIEU_NGUYEN_LIEU` · E5 huỷ đơn L → tồn về đúng số trước bán; xoá đơn L cũng vậy | gốc trừ 45 g |
| F | F1 bill dòng "Trà (L)" (dungHoaDon) · F2 tem "Trà · LỚN" · F3 phiếu pha chế M và L cùng món là HAI dòng, dòng L có chữ "LỚN" · F6 danh sách đơn `mon_tom` và bảng giao hàng có "(L)" · F7 đơn App CHƯA trả và ĐÃ trả cùng tên dòng "Trà (L)" (chú thích donApp 374–375) · F4 in lại đơn L vẫn (L) · F5 màn khách dòng "Trà (L)" | gốc in "Trà" / gộp một dòng |
| G | bản mẫu: `ban_mau_pos/thu/co_ly.js` (thẻ có nút cỡ; một chạm đúng cỡ; hai cỡ hai dòng; món một cỡ không nút); 360 px: chụp bản mẫu và màn thật bằng Chromium có sẵn ở khổ 360 px, kiểm `scrollWidth ≤ 360` (không tràn ngang), ghi vào `trang_thai.md` + `chay_thu.sh` tổng ≥ 235 + mới · màn thật: `tinh.js` `khoaGop` M ≠ L, thân gửi có `co` (bài thử hàm thuần trong `thu_COLY1.js`) | khoá gộp gốc gộp M + L |
| H | H6 App gửi `co` món không bán → 400 `CO_KHONG_BAN` (mã giữ nguyên qua `GIU_MA`, không thành `DON_KHONG_HOP_LE`) · H1 `/api/kh/menu`: món nhiều cỡ có `co[]` 2 phần tử, gốc đầu, `gia_hang` theo cỡ; món một cỡ `co: null`; `gia` = giá Thường; KHÔNG có `he_so` · H2 đặt App `mon[].co='lon'` → đơn 45.000 · H3 `co` sai kiểu / khoá lạ → 400 · H4 `bamGio` không đổi với thân không `co` (khoá gửi cũ sống) · H5 `thu_HOPDONG_KH.js` xanh | menu chưa có `co` |
| I | các ca trên + K5: K5a món cũ không bật cỡ bán như cũ (giá, kho, bill không thêm "(M)") · K5b đơn cũ (cột `co_*` NULL) in lại được, bill không đổi · K5c App cũ không gửi `co` đặt được |  |
| J | J1 báo cáo bán theo món: Trà (M) và Trà (L) hai dòng · J2 Σ doanh thu báo cáo = Σ `total_price` các dòng (trước = sau) | gốc gộp một dòng |
| Đền (3j) | R1a đơn M 35.000 + L 45.000, đền 1 ly M 45.000 → 400 vượt trần; 35.000 → được (số tính tay) · R1b đền 1 ly L 45.000 → được · R1c đơn một cỡ (cột NULL) đền như cũ (K5) · R3 huỷ đơn giao "bỏ đi" M + L → hai dòng hàng hỏng đúng giá từng cỡ | gốc cho đền 45.000 cho ly M |
| K | thử tay — mục 7 | — |
| Hai người | 2a hai quầy cùng bán L cho phần nguyên liệu cuối (đủ 1 ly L) → một đơn qua, một đơn 400 `THIEU_NGUYEN_LIEU`, kho không âm · 2b chủ quán xoá cỡ L đúng lúc quầy gửi đơn L (Promise.all) → hoặc đơn có cỡ L giá L, hoặc 400 — KHÔNG có dòng đơn giá Thường mà ghi cỡ L | — |

Ước lượng: `thu_COLY1.js` ~380 dòng · `ban_mau_pos/thu/co_ly.js` ~60 · sửa `thu_HOPDONG_KH.js` ~15.

## 5. Đột biến (`viec/CO-LY-1/dot_bien.py`) — mỗi chỗ chặn và mỗi phép tính
- `BV-GIA-CO` (gỡ tra giá theo cỡ, dùng `product.price`) → C1–C4, C·hạng, D1 đỏ.
- `VS-GIA-CO-MAC-DINH` (cỡ không gửi → lấy cỡ ĐẦU tiên có dòng thay vì cỡ gốc) → C7 đỏ.
- `VS-CO-AN-VAN-BAN` (bỏ điều kiện `hien`) → C6 cỡ ẩn đỏ. `BV-CO-KHONG-BAN` (cỡ lạ → coi như gốc) → C6 đỏ.
- `BV-GOI-CO` (gỡ chặn gói L) → D2 đỏ. `VS-GOI-CO` (chặn cả gói không cỡ) → D2 K5 đỏ.
- `BV-KHO-HE-SO` (gỡ nhân hệ số) → E1–E4 đỏ. `VS-KHO-TRU-CHEP` (truKhoDon quên chép `co`) → E1 đỏ, E3 xanh (khoá đường song song).
- `VS-KHO-LAM-TRON` (làm tròn `Math.round(sl*heSo)` về số nguyên) → E2 đỏ. `VS-KHO-TOPPING` (nhân cả topping) → E2 đỏ.
- `BV-PHA-CHE-GOP` (khoá gộp phiếu pha chế bỏ `co_ma`) → F3 đỏ. `BV-KHOA-GOP` (tinh.js) → G đỏ.
- `BV-MENU-CO` (menu không trả `co`) → H1 đỏ. `VS-MENU-HE-SO` (lộ `he_so`) → H1 đỏ. `BV-APP-CO` (dungItems bỏ `co`) → H2 đỏ.
- `VS-CO-QUYEN` (PUT Cỡ ly bỏ kiểm owner) → A3 đỏ. `BV-CO-DANG-DUNG` → A4 đỏ. `VS-HE-SO-QUYEN` → B3 đỏ. `VS-GIA-0` (giá ≥ 0) → B2 đỏ.
- `BV-BAO-CAO-CO` (GROUP BY bỏ cỡ) → J1 đỏ.
- `BV-DEN-CO` (damages bỏ điều kiện cỡ) → R1a đỏ. `VS-DEN-CO-TRAN` (lọc cỡ ở câu dòng nhưng quên ở phép trần `tienDaTra`) → R1a đỏ. `BV-HONG-GIAO-CO` → R3 đỏ.
- `BV-CO-GOC-AN` (cho ẩn cỡ gốc) → A5 đỏ. `VS-TEN-21` (trần tên 21) → A6 đỏ. `BV-CO-TOPPING` (cho món topping bật cỡ) → B5 đỏ.
- `BV-GIU-MA-CO` (bỏ `CO_KHONG_BAN` khỏi `GIU_MA`) → H6 đỏ. `BV-CHUP-CO` (không ghi cột `co_*`) → C8, F2 đỏ. `BV-TEN-CO` (tên dòng không hậu tố) → F1, F6 đỏ.
- `VS-TEN-APP-CHUA-TRA` (`dongThan` quên `tenCo`) → F7 đỏ.
Đối chứng: bản không đột biến xanh. Chạy từng tên.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Món cũ không bật cỡ (mọi đường) · App / màn cũ không gửi `co` · gửi `co` = cỡ gốc cho món một cỡ · topping lồng trong ly L · topping bán riêng ·
đơn thẻ / nạp / gift (không có dòng món) · gói `from_package` không cỡ · đơn cũ in lại · `PUT /products/price` và màn "Giá bán" đổi giá Thường ·
chủ quán ẩn cỡ L khi món còn dùng (ẩn được, chỉ xoá bị chặn) · Bán không kiểm kho (`dangBanKhongKiem`) với L → không trừ, không chặn.

## 7. Thử tay cho chủ quán (K)
1. Cài đặt › Cỡ ly → thấy Thường (M) và Lớn (L).
2. Kho › Món & công thức › Trà → bật "Món này bán nhiều cỡ", tích Lớn, giá 45.000 → Lưu.
3. Bán hàng → thẻ Trà có nút "M 35k · L 45k" → bấm L → giỏ "Trà (L) 45.000" → In → bill có "(L)", tem "Trà · LỚN".

## 8. Ngân sách
Code ~640 dòng (sau soát vòng 1: + đền 3j ~20, − hiển thị từng màn ~10, − hàm làm tròn ~3; máy chủ ~350: 079 ~40, coLy.js ~90, co-ly.js ~70, orders ~15, banHang ~12, mon/duLieu ~45, donApp/kh/loi ~25, menu ~10,
in/báo cáo/màn khách/sao lưu ~20 · giao diện ~290: CoLy.jsx ~110, BangCo.jsx ~80, Bán hàng ~45, tinh.js ~10, inPhieu ~8, Orders ~3, bản mẫu
~40) — sát ngân sách 600; vượt thì ghi lý do. Thử ~520 (thêm ca đền, voucher, điểm, 360 px). Phương án ít dòng hơn đã xét: dồn bảng cỡ vào `pos_settings` JSON (bỏ bảng + route
riêng, ~−40 dòng) — loại vì "cỡ đang dùng thì không xoá" phải quét JSON mọi món và không khoá được ở CSDL.

## 9. Câu hỏi MỚI (chưa có trong phiếu) — kèm đề xuất máy; chat duyệt = duyệt đề xuất
1. **Món LÀM SẴN (bán theo lô thành phẩm) bật nhiều cỡ thì trừ kho thế nào?** Đề xuất: áp CÙNG một luật "× hệ số" cho mọi kiểu (L làm sẵn
   = 1,4 phần lô) — không thêm nhánh riêng, ít code nhất; chủ quán muốn L làm sẵn tính 1 phần thì đặt hệ số món đó = 1.
2. **Cỡ Thường luôn được bán** (không bỏ tích được) — vì giá Thường chính là giá món (`price`). Đề xuất: đúng vậy.
3. **Ai sửa hệ số nguyên liệu của món?** Đề xuất: chỉ chủ quán (như công thức — đổi lượng trừ kho); giá từng cỡ: ai sửa được giá món thì sửa được.
4. **App: món một cỡ trả `co: null`** (không mảng 1 phần tử) — App chỉ vẽ nút cỡ khi `co` là mảng. Đề xuất: `null`.

## 10. Rủi ro
- Soát kế hoạch vòng 1 (agent độc lập, chỉ đọc) — đã nhận và kiểm lại tận mắt: đường đền `damages.js` (tiền), 5 màn hiển thị sót, `donApp.js` 604 đọc
  JSON chứ không đọc cột, khoá React báo cáo, hàm làm tròn thừa, `he_so` trên dòng thừa, quyền `chi_chu_quan` có sẵn, bánh cóc `loiGhi`, ca thiếu
  (voucher, điểm, mã lỗi App, chữ cỡ trên phiếu pha chế, 360 px, 5 đột biến). Không có file ngoài Phạm vi.
- Khoá gộp / gom theo món ở SÁU nơi: giỏ quầy `tinh.js` 96, phiếu pha chế `inPhieu.js` 189, báo cáo `reports.js` 73 / 200 (+ khoá React
  `Reports.jsx` 255), đền `damages.js` 187–216 + `Orders.jsx` 872–878, hàng hỏng huỷ giao `giaoHang.js` 454–457 — quên một nơi là gộp M + L
  (ở đền: lố TIỀN). Mỗi nơi có ca + đột biến riêng (G, F3, J1, R1, R3).
- `truKhoDon` chép dòng (`banHang.js` 109) — quên `co` thì kho trừ thiếu mà kiểm lại đúng (lỗi im lặng). Đột biến `VS-KHO-TRU-CHEP`.
- `BanHangMoi.jsx` 632 dòng (> 500): thêm nút cỡ bằng thành phần nhỏ, không phình file.
- Chạy song song GIAM-DOT-1: việc này chỉ đổi đơn giá dòng (C1), không đụng phần giảm theo đợt.
