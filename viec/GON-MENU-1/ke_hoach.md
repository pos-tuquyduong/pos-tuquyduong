# GON-MENU-1 — kế hoạch

Việc thường (giao diện / điều hướng) → không chờ duyệt kế hoạch. Mọi số dòng dưới đây là ƯỚC LƯỢNG; đã đọc code thật trong lượt này:
`QuanLy/menu.js` (NHOM_QUAN_LY :44), `QuanLy.jsx`, `Kho/index.jsx` (TAB_CHINH :49, TAB_THIET_LAP :58), `Kho/CaiDatKho.jsx`, `Kho/DanhSachMon.jsx`,
`Settings.jsx` (thẻ products :1071–1205, NhomMon :2400, thẻ inPhieu :2109), `App.jsx`, `server/routes/products.js` (:287 GET /nhom, :318 PUT /nhom-thu-tu,
:378 DELETE /nhom/:ma).

## Phần 1 — Quản lý (A1–A4)
- A: sửa `NHOM_QUAN_LY` tại chỗ (bỏ khối, dời một nút, bỏ hai nút) ≈ −15 dòng. Tìm nhanh: thêm mảng `LOI_TAT` (4 mục dữ liệu, không vẽ thành nút) + `timMuc`
  nối nhóm "Ở Kho và Khách hàng" khi có chuỗi tìm ≈ +20 dòng. **Chọn A.**
- B: chép từ khoá vào mục gần nhất trong lưới → lưới còn nút "Nhóm & giá bán" → trái A3 (đúng 5 khối, đúng nút). Loại.
- Dữ liệu tìm ở MỘT chỗ (menu.js); `THE_DA_DOI` (thẻ cũ → lối mới) cũng ở menu.js, `LOI_TAT` lấy `to` từ đó, App.jsx import → hai bên không lệch.

## Phần 2 — Kho › Thiết lập (B1–B4)
- B1: **thành phần dùng chung** `CaiDat/NhomGiaBan.jsx` (mới) = thẻ products của Settings + `NhomMon` (chuyển nguyên văn) và tự giữ state giá (`products`, `banChupGia`,
  `monMoThongTin`, lưu giá). Phần "nhóm sản phẩm khách mới" (`signupGroupMembers`, tải / tick / lưu) Settings còn dùng ở thẻ `signup` → tách thành hook
  `CaiDat/nhomKhachMoi.js` để CẢ HAI gọi, không chép (một quy tắc — một hàm). Settings gỡ thẻ products + toàn bộ phần giá ≈ −170 dòng; file mới ≈ +190.
  - A: tách thành phần + hook (như trên). **Chọn A.**
  - B: gắn `<Settings chiThe="products" />` vào Kho (ít dòng nhất) — nhưng nhúng cả màn Settings 2.400 dòng cùng state của nó vào Kho, trái ý "tách khối thành
    thành phần dùng chung". Loại, nêu lý do.
- B2: `CaiDatKho.jsx` thêm `<h4>In phiếu kho</h4><InPhieu />` cuối, bọc `hasPermission('manage_settings')`; Settings gỡ thẻ inPhieu (+import) ≈ +8 / −10.
- B3: `App.jsx`: route `settings` bọc thành `CaiDat` — `?the=products|inPhieu` → `<Navigate replace>` tới `THE_DA_DOI[the]` (menu.js); Kho đọc `?muc=` để chọn tab
  ban đầu (chỉ nhận mã tab có thật, tab Thiết lập chỉ khi chủ / quản lý) ≈ +10 dòng. grep mọi chỗ trỏ `the=products` / `the=inPhieu` trong `client/src`.
- B4: `TAB_CHINH` đổi thứ tự thành viec · pc · ton · nh · ps · dh · phieu (hiện đang viec · pc · nh · ps · ton · phieu · dh — **thiếu → làm**, 2 dòng). Bài cũ
  `thu_KHOMON1.js` D1a (và ghi chú thu_KHO2a / thu_KHOGON1 nếu khoá thứ tự) sửa theo vì chủ quán đã duyệt (LUẬT §6.8).

## Phần 3 — B5 xoá nhóm rỗng / nhóm cố định
- Máy chủ: `GET /products/nhom` thêm `co_dinh` (1 dòng). Chặn cuối (409 NHOM_CO_DINH / NHOM_GOC / NHOM_CON_MON) đã có → KHÔNG đổi.
- `NhomGiaBan` (NhomMon): hàng nhóm cố định → bỏ hai công tắc, "Sửa tên", thùng rác; hiện chữ mờ "nhóm cố định"; Lên / Xuống giữ (máy chủ cho phép).
- `DanhSachMon.jsx`: chữ mờ "nhóm cố định" cạnh tên nhóm Topping; ô bút chì thêm nút "Xoá nhóm" — bật khi `soMonNhom(dl, ma) === 0` (hàm thuần mới ở `Kho/chung.js`,
  đếm CẢ món ẩn: `dl.san_pham` đã gồm món ẩn — `duLieu.js:57` "Mọi món (cả món ẩn)"), tắt kèm chữ "còn N món (kể cả món ẩn) — chuyển món sang nhóm khác trước". Không đường mới. ≈ +25.

## Phần 4 — B6 xếp theo bán chạy
- Máy chủ `GET /products/nhom/ban-chay` (manage_settings): MỘT câu SQL gom số phần theo nhóm HIỆN TẠI của món (`pos_order_items` ⋈ `pos_products.category`), đơn
  `status NOT IN ('cancelled','refunded')`, `DATE(created_at) >= tu_ngay`, `tu_ngay = addDaysToDateString(getNow().slice(0,10), −29)` (30 ngày kể cả hôm nay; hằng
  `SO_NGAY_BAN_CHAY = 30`). Trả mọi nhóm (0 nếu không bán) ≈ +14 dòng. Nằm TRƯỚC / sau `/nhom/:ma` không đụng (khác method GET).
- Quy tắc xếp = hàm thuần `xepBanChay(nhom, dem)` ở `Kho/chung.js`: nhóm có bán xếp số lớn trước (hoà → giữ thứ tự cũ); nhóm 0 phần giữ thứ tự cũ, đứng sau;
  nhóm `co_dinh` luôn cuối. Màn gọi đường đếm rồi lưu bằng ĐÚNG `PUT /products/nhom-thu-tu` (không đường ghi mới). Nút chỉ hiện trong "Sắp thứ tự"; số phần hiện
  cạnh tên nhóm trong chế độ này. ≈ +25.
- Quy ước đếm: 30 ngày = hôm nay + 29 ngày trước (giờ VN, getNow); đơn "chưa thu" vẫn tính (đã bán); đơn huỷ / hoàn hết không tính; dòng "lấy từ gói" tính là phần đã bán.
  Ghi vào CHƯA KIỂM / Phát hiện để chủ quán biết (không nằm trong mục 6 của DAC_TA).

## Ca thử ↔ nghiệm thu (`cong_cu/thu_GONMENU1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 A2 A3 | A1a 5 khối đúng tên · A1b "Gói nạp tiền" cuối "Khách & thẻ", quyền manage_products · A2 không còn "Danh sách khách" / "In phiếu kho" · A3 đủ nút theo quyền chủ quán & nhân viên |
| A4 | 4 từ khoá → đúng lối mới (và nhân viên không quyền không thấy lối cần quyền) · dữ liệu tìm ở menu.js (không danh sách thứ hai) |
| B1 | Kho có tab "Nhóm & giá bán" ngay sau "Món & công thức" · MỘT định nghĩa NhomMon / "Quản lý giá bán" trong client/src · Settings hết thẻ products · quyền |
| B2 | CaiDatKho gắn `<InPhieu />`, Settings hết thẻ inPhieu |
| B3 | `duongMoiCuaThe` + App.jsx dùng nó + Kho đọc `muc` · không còn chuỗi `the=products` / `the=inPhieu` trong client/src |
| B4 | thứ tự TAB_CHINH (chủ quán) |
| B5 | HTTP: GET /nhom có co_dinh · xoá nhóm rỗng → 200, biến mất ở /nhom và menu · nhóm còn món ẩn → 409 NHOM_CON_MON · Topping → 409 NHOM_CO_DINH · `soMonNhom` đếm món ẩn · màn: chữ "nhóm cố định", nút "Xoá nhóm" theo `soMonNhom` |
| B6 | HTTP: số đếm đúng (huỷ / hoàn hết không tính, món đổi nhóm tính nhóm mới, ngày −29 vào / −30 ra, 403 cho nhân viên) · `xepBanChay` (thứ tự, hoà, 0 phần, Topping cuối) · màn: một PUT nhom-thu-tu |
| C1–C3 | đột biến + đối chứng ở `dot_bien.py`; thu_BH2 / GIAODIEN2 / GIAODIEN4 / KHOMON1 sửa kèm `SỐ CA` |

Luồng hợp lệ phải KHÔNG bị chặn (K5): chủ quán / quản lý vẫn vào được mọi thẻ còn ở Quản lý; dấu trang `/settings?the=tiers` (thẻ khác) vẫn mở Settings; nhóm
thường vẫn đổi tên / tắt / xoá (nếu rỗng); `signup` vẫn tick được nhóm sản phẩm (hook dùng chung); nhóm Topping vẫn Lên / Xuống.

Đường song song canh (K4): hai chỗ vẽ nhóm (NhomMon + DanhSachMon) cùng cần luật "nhóm cố định"; hai chỗ dùng nhóm khách mới (NhomGiaBan + thẻ signup) cùng một hook;
hai chỗ trỏ lối cũ (menu.js + chuỗi trong Settings / components) cùng đổi.
