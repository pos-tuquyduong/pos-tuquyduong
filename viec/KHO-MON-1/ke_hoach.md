# KHO-MON-1 — kế hoạch (chờ chủ quán duyệt)

Viết 30.11.2026 trên HEAD `252cb37` (đã có KH-MUA-2 + GIAO-DIEN-4b + MATKHAU-1; CHƯA có TOPPING-2, GIAO-DIEN-5, KHO-DON-VI-1).
Mọi số dòng dưới đây đọc trong lượt này.

## Nói ngắn (lời thường)
Mình sẽ làm màn "Món & công thức" thành một danh sách theo đúng nhóm tab ở quầy, sửa món ở MỘT màn có MỘT nút Lưu, topping thành nhóm "Topping"
cố định (máy chủ khoá không cho xoá / đổi tên), Kho chia hai tầng (việc hằng ngày + "Thiết lập"), và bỏ hẳn "Nhập từ SX".
**Bạn cần trả lời 6 câu ở mục "Cần chủ quán duyệt"** — mỗi câu mình đã ghi đề xuất, đồng ý thì chỉ cần trả "đồng ý cả 6" (hoặc sửa câu nào).

## Cần chủ quán duyệt (Q1–Q6)

**Q1 · A3 — "% lệch cho phép" đi theo nhóm món.** Hôm nay % lệch (cảnh báo khi làm ra lệch so với chuẩn, `server/kho/duLieu.js:311–312` `lechCuaMon`)
đọc từ "nhóm công thức" (`kho_nhom_cong_thuc`) gắn ở từng món (`kho_san_pham.nhom_id`). Màn món thôi có ô nhóm công thức thì món MỚI sẽ không bao giờ có
cảnh báo lệch. **Đề xuất:** thêm cột `lech_cho_phep` vào nhóm món (`pos_nhom_mon`, bước 041, chỉ THÊM, bảng cũ giữ nguyên); `lechCuaMon` đọc theo nhóm
món của món. Chép giá trị cũ, cho từng nhóm món: (1) các món trong nhóm đang mang **đúng một** % lệch → chép số đó; (2) mang **nhiều** số khác nhau →
lấy số **nhỏ nhất** (cảnh báo sớm hơn, không bao giờ bỏ sót cảnh báo cũ); (3) chưa món nào có → lấy % của nhóm công thức **trùng tên** (nếu có);
còn lại để trống (= không cảnh báo, như hôm nay). Màn Định mức sửa % theo nhóm món. Cùng lúc **Pha chế và Tồn kho (thành phẩm) cũng chia tab theo
nhóm món** (hôm nay theo nhóm công thức: `phaChe.js:62`, `duLieu.js:476–477, 492`) — để cả Kho chỉ còn MỘT loại nhóm.
Phương án B (không đề xuất): giữ nhóm công thức nguyên, chỉ ẩn ở màn món → món mới không có cảnh báo lệch, Pha chế vẫn tab theo nhóm cũ.

**Q2 · Công tắc "hiện ở quầy / hiện trên App" của nhóm Topping cũng khoá.** Quầy và App lọc món theo công tắc của NHÓM (`products.js:54`,
`BanHangMoi.jsx:339`). Lỡ tắt "hiện trên App" của nhóm Topping thì App mất HẾT topping, kể cả topping trong khung chọn món. **Đề xuất:** nhóm Topping
chỉ đổi được thứ tự (và % lệch); xoá / đổi tên / đổi mã / hai công tắc → 409 `NHOM_CO_DINH`.

**Q3 · Câu trả App: hai giá trị của topping bán riêng đổi theo.** `/api/kh/menu` hôm nay trả topping bán riêng với `nhom: "topping"` (viết cứng,
`routes/kh/index.js:61`) nhưng `nhom_ten` / `nhom_thu_tu` lại là của nhóm cũ của nó (vd "Nước ép", 1). Sau việc này món nằm thật trong nhóm Topping
nên hai trường đó thành "Topping" / số thứ tự của nhóm Topping. **Không thêm / bớt / đổi tên trường nào** — hình dạng câu trả giữ nguyên,
`thu_HOPDONG_KH.js` vẫn xanh; chỉ giá trị khớp lại với `nhom`. Món thường và topping trong `topping[]` KHÔNG đổi. **Đề xuất:** coi là không đổi hợp
đồng (không tăng PHIEN_BAN; mình không được sửa `HOP_DONG_API_KH.md`). Nếu bạn / chat App KH thấy đó là đổi hợp đồng → mình dừng, không làm B2.
(Màn khách `utils/manKhach.js:113` cũng sẽ thấy `nhom: "topping"` cho topping bán riêng.)

**Q4 · "Rời trang" khi chưa lưu.** Ứng dụng dùng `BrowserRouter` (`client/src/App.jsx:91`) — không có cách chặn bấm menu bên trái từ bên trong màn Kho.
**Đề xuất:** hỏi bằng hộp trong màn khi bấm ←, đổi tab Kho, đổi mục Thiết lập; đóng / tải lại trình duyệt thì dùng hộp hỏi CỦA TRÌNH DUYỆT
(`beforeunload` — trình duyệt không cho tự vẽ hộp); bấm menu trái sang màn khác thì CHƯA hỏi (cần sửa `App.jsx` — ngoài Phạm vi) → ghi Phát hiện.

**Q5 · Nguyên liệu vào "Thiết lập" = nhân viên không còn tab Nguyên liệu.** Hôm nay tab Nguyên liệu hiện cho mọi vai trò (`Kho/index.jsx:153`).
Phiếu D1 xếp nó vào Thiết lập (chỉ chủ / quản lý). Nhân viên vẫn mở thẻ nguyên liệu từ Tồn kho. **Đề xuất:** làm đúng phiếu.

**Q6 · Đã có nhóm tên "Topping" do bạn tự tạo.** Nếu kho thật đã có một nhóm món tên "Topping" (mã ngẫu nhiên `nm_…`), bước 041 tạo nhóm cố định mã
`topping` và đổi tên nhóm cũ thành "Topping (cũ)" (sao lưu bảng trước), chuyển mọi topping sang nhóm cố định; nhóm cũ hết món thì bạn tự xoá ở Cài đặt.
**Đề xuất:** như trên (dữ liệu cũ, LUAT §6.6 — chọn an toàn, không hứa gì).

## Quyết định đã chốt trong kế hoạch (không cần hỏi)
- **B2 — giữ cột `la_topping`, máy chủ TỰ đặt theo nhóm** ở mọi câu ghi `category`: `la_topping = (category = MA_NHOM_TOPPING)`. Lý do: mọi chỗ đọc
  (`utils/topping.js:20`, `routes/kh/index.js:60`, `utils/donApp.js:199`, `utils/manKhach.js:112`, `BanHangMoi.jsx:340–341`) đều nằm trong vùng Cấm hoặc
  chỉ đọc → không đụng một dòng nào của quầy / App. Bỏ hẳn cột thì phải sửa 5 file Cấm. Thân yêu cầu cũ gửi `la_topping` (bài TOPPING-1, `thu_TOPPING1.js:189–191`)
  được hiểu là "chuyển vào / ra nhóm Topping": `la_topping: 1` = vào nhóm Topping; `la_topping: 0` mà không gửi `category` khi đang là topping → 400
  `CAN_CHON_NHOM`. Không đường nào đặt `la_topping` lệch `category` được.
- **Mã nhóm cố định** `MA_NHOM_TOPPING = 'topping'` — một hằng số ở `server/utils/topping.js`; trùng chữ `nhom: 'topping'` App đã dùng.
- **Đường lưu gộp** `PUT /api/pos/kho/mon/:id` (thêm món: `POST /api/pos/kho/mon`) — đặt ở `server/kho/duong.js`, logic ở file mới `server/kho/mon.js`.
  Cổng: `checkPermission('manage_settings')` như sửa món hôm nay; thân có BẤT KỲ phần nào của công thức (`kieu`, `cong_thuc`, `han_ngay`, `cho_ban_thieu`,
  `me_ra`, `me_ghi`) mà người gọi không phải chủ quán → 403 `CHI_CHU_QUAN` TRƯỚC khi mở giao dịch (không ghi gì). Hôm nay đó là quyền của
  `PUT /kho/san-pham/:id` (`duong.js:123`, `CHU_QUAN`) — giữ đúng.
- **Không chép luật:** tách thân `PUT /products/:id` (`products.js:116–174`), `POST /products` (`:91–113`), `PUT /products/price` (`:199–241`) và
  `PUT /kho/san-pham/:id` (`duong.js:123–172`) thành hàm `kiem…` (thuần, trả lỗi hoặc dữ liệu) + `ghi…(tx, …)`; route cũ gọi lại đúng hàm đó, đường gộp
  gọi cả bốn trong MỘT `trongGiaoDich`. Giá đi qua `ghiGia(tx, …)` tách từ `/price` (luật giá giữ: số nguyên đồng ≥ 0 như `POST` `:95–96`; `/price`
  hôm nay nhận cả số lẻ — Phát hiện, không đổi ở đường cũ).
- **Ảnh** giữ đường riêng `PUT/DELETE /products/:id/anh` (như phiếu C2).
- **Đơn vị "Bán theo":** mặc định `DON_VI_BAN_MAC_DINH = ['ly','chai','gói','phần']` + đơn vị quán thêm lưu ở `pos_settings` khoá `KHOA_DON_VI_BAN = 'kho_don_vi_ban'`
  (mảng JSON) — hai hằng số ở `server/kho/mon.js`. `GET /kho/san-pham` trả thêm `don_vi_ban[]`. Lưu món với đơn vị chưa có trong danh sách → thêm vào
  khoá Cài đặt trong CÙNG giao dịch. Một hàm kiểm `donViBan(v)`: 1–12 ký tự sau gọn khoảng trắng, chữ thường; sai → 400 `DON_VI_KHONG_HOP_LE`.
  `POST/PUT /products` cũ vẫn nhận tới 30 ký tự (giữ K5 cho dữ liệu / bài cũ) — chỉ đường gộp mới siết 12.
- **Sắp thứ tự món** `PUT /api/pos/products/nhom/:ma/thu-tu-mon { id: [...] }` — cùng khuôn `PUT /nhom-thu-tu` (`products.js:385–398`): gửi ĐỦ mọi món của
  nhóm (cả món ẩn), thiếu / thừa / trùng → 400, ghi `sort_order = 1..n` trong một giao dịch. Quầy / App xếp `ORDER BY p.sort_order, p.name` (`:47`) — chạy nguyên.
- **Chip "Chưa sẵn sàng bán N"**: lấy `GET /kho/mon-chua-san` (`duong.js:402` → `banHang.monChuaSan`, `banHang.js:155–164`), lọc danh sách theo
  `san_pham_id` trả về, số đếm = `so` máy chủ trả. Không có vị từ thứ hai ở màn.
- **Nút lui chung:** chưa có `NutLui.jsx` / GIAO-DIEN-5 trên nhánh → làm MỘT thành phần nhỏ `client/src/pages/Kho/ThanhLui.jsx` (nút "← <màn trước>" +
  dòng đường dẫn, dùng lại lớp `btn btn-outline` + `kho-duong-dan` đang có ở `index.jsx:219–220`); thay luôn chỗ đó cho thẻ nguyên liệu. Không chép CSS.
  Khi GIAO-DIEN-5 gộp, chat thay `ThanhLui` bằng `NutLui` một chỗ.

## Từng phần — phương án A / B

| Phần | A (chọn) | B (bỏ) | File · ước dòng | Rủi ro |
|---|---|---|---|---|
| B1 nhóm Topping cố định | Bước `041_nhom_topping.js` INSERT OR IGNORE nhóm `topping`; `MA_NHOM_GOC` thêm `topping`; `PUT /nhom/:ma` với nhóm cố định: `ten`, `ma`, `hien_quay`, `hien_app` → 409 (chỉ `lech_cho_phep` qua); thứ tự vẫn qua `PUT /nhom-thu-tu` | Khoá ở màn | nang_cap +60 · products.js +8 | nhóm "Topping" do quán tự tạo (Q6) |
| B2 topping ⇔ nhóm | `la_topping` suy từ `category` trong `ghiMon` (một hàm `laToppingTheoNhom` ở topping.js) | Bỏ cột | topping.js +12 · kho/mon.js | đường cũ `/price`, `/batch/prices`, `/thong-tin` CHÈN món với `juice`/`tea` → `la_topping` mặc định 0 = đúng; ca thử khoá |
| B3 chuyển ra / vào | Trong `ghiMon`: ra khỏi Topping khi đang có trong `topping_cho_mon` của N món, thân KHÔNG có `xac_nhan_go: true` → 409 `CAN_XAC_NHAN { so_mon, ten[] }`, không ghi; có → gỡ id khỏi đúng N món cùng giao dịch. Vào Topping khi món có danh sách topping riêng → 409 tương tự; xác nhận → xoá danh sách | Màn tự gỡ bằng nhiều yêu cầu | kho/mon.js +35 | đọc danh sách của N món + ghi trong CÙNG tx (không đua) |
| B5 màn topping | Thân gộp nhận `mon_duoc_them: [id]` cho món là topping → cập nhật `topping_cho_mon` từng món tick / bỏ tick, cùng giao dịch (món thường đang bán, ≤ 30 topping/món như `products.js:142`) | Gọi PUT từng món | kho/mon.js +25 · ToppingMon.jsx | hai người cùng tick hai topping khác nhau trên một món → ca thử hai yêu cầu song song |
| C2 lưu gộp | `kho/mon.js: luuMon(tx, id, than, vaiTro)` gọi `kiemMon/ghiMon`, `ghiGia`, `kiemCongThuc/ghiCongThuc`, topping | Màn gọi 3 route nối nhau (hôm nay) | kho/mon.js ~170 · products.js −60/+25 · duong.js −40/+20 | tách hàm làm đổi route cũ → bài NHOMMON1 / TOPPING1 / KHO2a / KHOGON2 phải xanh nguyên |
| C1/C2 màn sửa | SanPham.jsx viết lại = màn sửa (thanh trên, thanh Lưu dính, hộp hỏi, ảnh giữ `AnhMonSua`) | — | SanPham.jsx ~280 | thu_ANHMON1 H1–H3, thu_KHOGON2 B2c/D5, thu_NHOMMON1 A3e đọc nguồn SanPham.jsx → giữ đúng các chuỗi đó trong SanPham.jsx hoặc sửa bài (xem "Bài cũ phải sửa") |
| A1/A2/C4/D2 danh sách | `DanhSachMon.jsx`: nhóm theo `pos_nhom_mon`, "+ Nhóm mới", ✎, ↑↓ nhóm, "Sắp thứ tự", chip chưa giá / chưa sẵn sàng, tìm | — | DanhSachMon.jsx ~170 | dùng route NHOM-MON-1 có sẵn |
| C5/C6 công thức | `KhoiCongThuc.jsx`: chip cách làm, dòng NL (tên · số · đơn vị · ✕), "+ Thêm nguyên liệu — gõ tên" (lọc `boDau` của `chung.js`, gồm món làm sẵn), [−] N [+] tự tính: chỉ nguyên liệu → tính ngay ở màn (lượng × N, đổi g→kg ≥ 1.000, ml→lít ≥ 1.000); có món làm sẵn làm thành phần → gọi `GET …/trien-khai` sau 400 ms ngừng gõ. Chưa lưu thì gửi công thức đang sửa: `GET` đổi thành `POST /kho/san-pham/:id/trien-khai { so_phan, cong_thuc? }` | Nút Tính (hôm nay) | KhoiCongThuc.jsx ~170 · duong.js +6 | hai nơi tính lệch nhau → MỘT hàm đổi đơn vị hiện ở `chung.js`, phép nhân đơn giản; có thành phần làm sẵn thì chỉ máy chủ tính |
| C7/B5 topping & ghi chú | `ToppingMon.jsx` viết lại: khối món thường (công tắc + chip + ghi chú cuối + "Chép … cho cả nhóm <tên>" có hỏi) và khối topping (giá thêm, công tắc bán riêng, "Món được thêm topping này") — chỉ vẽ, dữ liệu đi theo nút Lưu chung | — | ToppingMon.jsx ~140 | H14 (`<AnhMon` ở ToppingMon.jsx) → giữ ảnh nhỏ ở chip topping |
| D1 hai tầng | `index.jsx`: hàng chính 7 tab + "Thiết lập" (chủ / quản lý) → hàng con 4 mục; bỏ tab `cs`, `sx`; huy hiệu giữ | — | index.jsx ±30 | `moId` từ chỗ khác vẫn mở đúng món (ca tĩnh) |
| D3 nút lui | `ThanhLui.jsx`; XemPhieu.jsx (← Phiếu, thay "Quay lại" cuối `:153`, `:270`), NguyenLieu.jsx (danh mục `:181` "Xong" → ← Nguyên liệu ở trên) | Mỗi màn tự viết nút | ThanhLui.jsx ~20 · 2 file ±6 | thu_GIAODIEN4b / KHOIN1 / KHQUAY2 đọc XemPhieu.jsx (khối in giữ nguyên) |
| A3 % lệch | Q1 | Q1-B | 041 +25 · duLieu.js ~8 · phaChe.js 1 · DinhMuc.jsx ~6 · products.js +3 (`lech_cho_phep` vào PUT `/nhom/:ma`) | bỏ route `/kho/nhom-cong-thuc` (`duong.js:84`) — không còn màn dùng; bài KHO2a dùng nó phải sửa |
| E bỏ Nhập từ SX | xoá `NhapSx.jsx`, `server/kho/nhapSx.js` (202), `POST /nhap-sx` + `multer` + `fs` của duong.js (`:15,17,24,174–195`); `tinh.chuanTenHienThi` / `chuanHoaTen` GIỮ (dùng ở duLieu.js) | — | −300 | thu_KHO1 nạp dữ liệu bằng chính đường nhập SX (`thu_KHO1.js:344–440`) → phải dựng dữ liệu bằng SQL |

**Ngân sách:** code mới / viết lại ≈ 1.000 dòng (client ~800, server ~250), xoá ≈ 330 → tăng ròng ≈ +650; vượt mức ~600 của phiếu vì SanPham + ToppingMon
viết lại toàn bộ (385 dòng cũ) và A3 kéo Pha chế / Tồn kho / Định mức theo. Phương án gọn hơn đã xét: giữ ô chọn nguyên liệu kiểu `<select>` (−40),
không tự tính khi có thành phần làm sẵn (−30) — KHÔNG chọn vì C5/C6 của phiếu đòi. Bài thử ≈ 450 dòng mới + sửa 7 bài cũ.
`products.js` sau tách ≈ 460 dòng (< 500).

## Bước nâng cấp `server/nang_cap/041_nhom_topping.js` (chỉ THÊM, chạy lại không đổi gì)
1. `themCot('pos_nhom_mon', 'lech_cho_phep REAL')` (tự sao lưu bảng).
2. Có nhóm khác mã `topping` mà tên (gọn, thường) = "topping" → chép `_sao_luu_041_pos_nhom_mon`, đổi tên thành "Topping (cũ)" (Q6).
3. `INSERT OR IGNORE pos_nhom_mon (ma 'topping', ten 'Topping', thu_tu max+1)`.
4. Món `la_topping = 1` và `category <> 'topping'` → chép `_sao_luu_041_pos_products`, `UPDATE category = 'topping'`; món `category = 'topping'` mà
   `la_topping = 0` → `la_topping = 1` (khớp hai chiều). Topping: `topping_cho_mon` của chính nó giữ (đã rỗng theo luật TOPPING-1).
5. Chép `lech_cho_phep` theo Q1 vào nhóm món đang NULL (lần chạy sau không đè).
Chạy lại: mọi câu có điều kiện `IS NULL` / `<>` / `OR IGNORE` → không đổi gì (ca thử chạy hai lần so ảnh chụp bảng).
`routes/backup.js`: `pos_nhom_mon`, `pos_products`, `pos_settings` đã có trong danh sách (`backup.js:62, 70, 77`) → cột mới đi theo; không cần sửa.

## Ca thử — `cong_cu/thu_KHOMON1.js` (máy chủ thật + CSDL thử, ánh xạ 1-1 mục Nghiệm thu)
| Nghiệm thu | Ca | Đỏ trên gốc vì |
|---|---|---|
| A1 | `GET /kho/san-pham` trả `nhom_mon[]` (= `/products/nhom`, đúng `thu_tu`); món mang `category`; ô Nhóm màn sửa = cùng danh sách (tĩnh: DanhSachMon + SanPham đọc một nguồn) | chưa có trường |
| A2 | tĩnh: danh sách gọi `POST /products/nhom`, `PUT /products/nhom/:ma`, `PUT /products/nhom-thu-tu`; không route nhóm thứ hai (`grep router.*nhom` products.js đúng 5 + 1 mới `thu-tu-mon`); ô chọn có "+ Tạo nhóm mới…" | chưa có |
| A3 | dữ liệu cũ: món ở nhóm công thức lệch 10 → sau bước 041 cảnh báo lệch bắn ở 10,1 % và KHÔNG ở 9,9 % (ngay trên / ngay dưới); hai nhóm công thức 10 / 30 trong cùng nhóm món → 10; trùng tên; bảng `kho_nhom_cong_thuc` còn nguyên; `PUT /products/nhom/:ma { lech_cho_phep }` đổi ngưỡng | cột chưa có |
| B1 | nhóm `topping` có sau 041; `DELETE` / `PUT {ten}` / `PUT {ma}` / `PUT {hien_quay}` / `PUT {hien_app}` gọi THẲNG route → 409 `NHOM_CO_DINH`, bảng không đổi; `PUT /nhom-thu-tu` đổi được vị trí nhóm Topping; juice / tea vẫn `NHOM_GOC` | chưa có nhóm |
| B2 | mỗi đường một ca: `POST /products` vào `topping` → `la_topping 1`; `PUT /products/:id { category }` ra / vào; `PUT { la_topping: 1 }` → `category topping`; `PUT { la_topping: 0 }` không category → 400 `CAN_CHON_NHOM`; `POST /kho/mon` (thêm ở Kho); `PUT /kho/mon/:id`; `POST /:id/chep-nhom` không đổi cờ; `/price`, `/thong-tin` chèn món mới → `la_topping 0`. Sau mỗi ca: `SELECT COUNT(*) WHERE la_topping <> (category = 'topping')` = 0 | không suy |
| B2 nâng cấp | CSDL có 2 món `la_topping 1` ở `juice` + nhóm "Topping" tự tạo → chạy 041: hai món sang `topping`, nhóm cũ thành "Topping (cũ)", bảng sao lưu có; chạy lần 2 → ảnh chụp 3 bảng y hệt | chưa có bước |
| B3 | topping T đang trong 5 món: lần 1 `PUT /kho/mon/T { category: 'tea' }` → 409 `CAN_XAC_NHAN`, `so_mon 5`, đủ 5 tên, CSDL không đổi; lần 2 kèm `xac_nhan_go` → T ở `tea`, 5 món mất T, món khác giữ; lỗi giữa chừng (thân có thêm phần sai làm huỷ sau bước gỡ) → không đổi gì. Món thường có `topping_cho_mon` vào Topping → 409 rồi xác nhận → danh sách rỗng | chưa có |
| B4 | `/api/kh/menu` món thường + `topping[]` y hệt trước / sau 041 (so ảnh chụp trừ `nhom_ten`/`nhom_thu_tu` của topping bán riêng — Q3); `thu_HOPDONG_KH.js`, `thu_TOPPING1.js` xanh (chạy ở `npm test`) | — (K5) |
| B5 | `PUT /kho/mon/T { mon_duoc_them: [A, B] }` → A, B có T; bỏ B → B mất T, A giữ; tick món là topping / món ẩn → 400; đọc lại hai phía khớp (`GET /products` món A có T ⇔ T liệt kê A); **hai yêu cầu song song** tick T1 và T2 vào cùng món A → A có cả T1, T2 | chưa có |
| C1 | tĩnh: SanPham.jsx có nút "← Món & công thức" + dòng "Kho › Thiết lập › Món & công thức ›"; hộp hỏi "Chưa lưu thay đổi" là phần tử trong màn, KHÔNG `window.confirm` / `alert` trong các file mới; `beforeunload` gắn khi có thay đổi | chưa có |
| C2 | quản lý gửi công thức (kèm tên + giá mới) → 403 `CHI_CHU_QUAN`, tên / giá / công thức giữ nguyên (đọc CSDL); quản lý gửi chỉ tên + giá → 200; chủ quán gửi đủ (tên, nhóm, giá, đơn vị, đang bán, kiểu, công thức, hạn, mẻ, cho bán thiếu, topping, ghi chú) → mọi phần đổi đúng; giá sai (âm / lẻ) → 400 không ghi phần nào; giá đi qua `ghiGia` (đột biến chép công thức giá BẮT); thân có công thức vòng → 400, tên không đổi | chưa có đường |
| C3 | `GET /kho/san-pham` có `don_vi_ban` = 4 mặc định; lưu `unit 'hũ'` → khoá Cài đặt thêm "hũ" một lần (lưu lại lần 2 không nhân đôi); 13 ký tự / rỗng / toàn khoảng trắng → 400 `DON_VI_KHONG_HOP_LE`; 12 ký tự → 200 (ngay dưới / ngay trên ngưỡng) | chưa có |
| C4 | `PUT /nhom/tea/thu-tu-mon` đảo hai món → `layMenuQuay` trả đúng thứ tự mới; thiếu / thừa / trùng id → 400, không đổi; tĩnh: SanPham.jsx không còn ô "Thứ tự" | chưa có |
| C5 | tĩnh: tiêu đề "Công thức cho 1 {bán theo}", chip "Pha khi có đơn" / "Làm sẵn theo lô", chưa định lượng → chữ "quầy chưa bán được"; "+ Thêm nguyên liệu — gõ tên" gồm món làm sẵn; công tắc "Vẫn cho bán khi thiếu nguyên liệu" chỉ khi pha | chưa có |
| C6 | hàm đổi đơn vị hiện (chạy thật): 999 g → "999 g", 1.000 g → "1 kg", 1.500 ml → "1,5 lít"; `POST …/trien-khai { cong_thuc }` dùng công thức gửi (chưa lưu) và `tinh.trienKhai`; tĩnh: không còn nút "Tính" | chưa có |
| C7 | tĩnh + chạy hàm: tắt "Cho thêm topping" → thân lưu `topping_cho_mon: []`; bật chưa tick → dòng nhắc; nút chép có TÊN nhóm (không mã) và hỏi trước | chưa có |
| D1 | tĩnh `index.jsx`: hàng chính đúng 7 tab + Thiết lập (chỉ khi quản lý); hàng con đúng 4 mục; không còn "Nhập từ SX", "Chưa sẵn sàng bán" | còn 13 tab |
| D2 | số chip = `GET /kho/mon-chua-san .so`; danh sách lọc theo `san_pham_id` máy chủ trả; tĩnh: DanhSachMon không tự xét `kieu`/`cong_thuc` để lọc; `moId` vẫn mở món | chưa có chip |
| D3 | tĩnh: SanPham, XemPhieu, NguyenLieu (danh mục) dùng `ThanhLui` ở đầu màn; không chép lớp CSS mới | chưa có |
| E | `POST /kho/nhap-sx` → 404; `server/kho/nhapSx.js`, `NhapSx.jsx` không còn; `grep -r nhapSx server client/src` rỗng; bảng `kho_*` không đổi số dòng | còn đường |

## Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca
1. Quầy bán món có topping + topping bán riêng: `thu_TOPPING1.js` xanh nguyên (chạy cả ca `la_topping: 1` cũ).
2. App menu / báo giá / đơn có topping: `thu_HOPDONG_KH.js` + `thu_TOPPING1.js` T30* xanh.
3. Cảnh báo lệch dữ liệu cũ bắn đúng ngưỡng (ca A3).
4. juice / tea vẫn không xoá được (409 `NHOM_GOC`) — ca B1.
5. Quản lý sửa tên / giá / nhóm / đang bán (không đụng công thức) → 200 (ca C2) — không bị 403 oan.
6. Món đang bán chỉ đổi nhóm (không đổi tên) dù tên trùng dữ liệu cũ → 200 (giữ luật `products.js:148–156`).
7. Món topping đổi giá thêm / giá bán riêng mà không đổi nhóm → không bị hỏi xác nhận (ca B3 phủ định).
8. `thu_KHOGON1`, `thu_KHOGON2`, `thu_NHOMMON1`, `thu_ANHMON1` xanh (sửa nếu đọc nguồn tên file — xem dưới).

## Đường song song phải canh (K4)
- Mọi câu ghi `category`: `POST /products` `:102`, `PUT /products/:id` `:165`, `/price` `:221`, `/batch/prices` `:269`, `/thong-tin` `:328`,
  `chep-nhom` `:186` (không đổi category), đường gộp mới, `nhapSx.js` (xoá). `grep -n "category" server -r` trước khi sửa dòng đầu.
- Mọi chỗ gỡ / ghi `topping_cho_mon`: PUT `:145`, chep-nhom `:186`, B3, B5.
- Mọi chỗ đọc nhóm công thức: `duLieu.js:64, 70–71, 120, 129, 311, 476–477, 492`, `phaChe.js:57, 62`, `duong.js:84, 125, 153` — đổi hết theo Q1.
- Mọi chỗ `window.confirm` trong Kho (`ChuaSan.jsx:16` xoá cùng file; `NguyenLieu.jsx:58` ngoài việc — giữ).
- Mọi nút "Quay lại" / "Xong" cuối màn Kho: `XemPhieu.jsx:153, 270`, `NguyenLieu.jsx:181`, `SanPham.jsx:279`.

## Đột biến (`viec/KHO-MON-1/dot_bien.py`, có đối chứng, chạy từng tên)
VS-DOI-TEN-TOPPING (bỏ chặn đổi tên nhóm Topping) · BV-XOA-TOPPING (gỡ `topping` khỏi MA_NHOM_GOC) · VS-CONG-TAC-TOPPING · VS-QUEN-SUY-POST (POST /products
không đặt la_topping theo nhóm) · VS-QUEN-SUY-PUT · VS-GO-NGOAI-GD (gỡ topping khỏi món bằng `run` ngoài tx) · BV-HOI-CHUYEN (bỏ 409 CAN_XAC_NHAN) ·
VS-GHI-ROI-403 (đường gộp ghi tên / giá trước rồi mới kiểm quyền công thức) · VS-CHEP-GIA (đường gộp UPDATE price trực tiếp thay vì `ghiGia`) ·
VS-CHIP-VI-TU-RIENG (DanhSachMon tự lọc `kieu === 'chua_dinh_luong'`) · VS-DON-VI-13 (`<= 13`) · VS-THU-TU-THIEU (bỏ kiểm đủ id) · BV-LECH-NHOM-MON
(lechCuaMon đọc lại nhóm công thức) · VS-LECH-MAX (chép lệch lấy số lớn nhất) · VS-TICK-DOC-NGOAI (B5 đọc danh sách món ngoài tx → mất tick khi song song).

## Bài cũ phải sửa (bài sửa thường LUAT §6.8 — đỏ trên code mới vì hành vi được duyệt đổi; ghi SỐ CA; sẽ chạy bản GỐC trên code mới trước khi xếp, §6.9)
- `thu_KHO1.js` `:142–143, 177–196, 344–440` — nạp dữ liệu bằng `POST /kho/nhap-sx` → thay bằng dựng đúng 12 nguyên liệu / nhóm / công thức bằng SQL; bỏ ca F/G/K
  (chỉ của nhập SX), thêm ca "POST /kho/nhap-sx → 404".
- `thu_KHO2a.js` `:68–69, 117–125, 425–440, 590–591` — nhóm công thức + lệch qua `/kho/nhom-cong-thuc` → qua nhóm món; bỏ E7 (nhập SX điền hạn).
- `thu_BAO1a.js` `:57` (bỏ `NhapSx.jsx`), số `fetch`/khoá nút của SanPham / file mới (danh sách trắng — LUAT §6.7).
- `thu_ANHMON1.js` `:280–287, 334`, `thu_KHOGON2.js` `:428–429, 453–461`, `thu_NHOMMON1.js` `:301–302` — đọc nguồn `SanPham.jsx` / `ToppingMon.jsx`:
  cố giữ đúng các chuỗi đó trong đúng file; chỗ nào phải dời (ô chọn nhóm sang DanhSachMon…) thì sửa đường dẫn file của ca.
- `kiem_tra_truoc_khi_giao.js` — `NhapSx.jsx` không có `fetch` trần → `NGUONG_FETCH` không đổi; chỉ THÊM phép nếu cần.

## TOPPING-2 (chưa ghép) — chỗ đụng
`server/utils/topping.js`: thêm `MA_NHOM_TOPPING`, `laToppingTheoNhom(category)`; KHÔNG đổi `dongTopping`, `TOPPING_TOI_DA_PHAN`, `giaBanRieng` (vùng TOPPING-2
đổi giới hạn phần). `server/routes/products.js`: thân `PUT /:id` dời sang `kho/mon.js` → dễ xung đột với TOPPING-2 nếu nó sửa cùng thân; chat ghép TOPPING-2
trước khi mình bắt tay (phiếu đã dặn). Sau ghép mình đọc lại hai file rồi mới viết bài thử.

## Thứ tự làm (sau khi duyệt)
1. Đọc lại nhánh sau khi chat ghép TOPPING-2; chạy bản gốc các bài cũ trên HEAD.
2. Bài `thu_KHOMON1.js` + `dot_bien.py` → chạy trên gốc, ĐỎ → `bang_chung_do.txt`.
3. Máy chủ: 041 → topping.js → kho/mon.js (tách hàm, route cũ gọi lại) → duong.js (đường gộp, trien-khai POST, bỏ nhap-sx, bỏ nhom-cong-thuc) →
   duLieu.js / phaChe.js (Q1) → products.js (khoá nhóm, thu-tu-mon, lech).
4. Màn: ThanhLui → index.jsx → DanhSachMon → SanPham → KhoiCongThuc → ToppingMon → DinhMuc / XemPhieu / NguyenLieu → `npm run build`.
5. Sửa bài cũ; `npm test`, `--day-du`, đột biến; `/ra-soat`, `/soat-bao-mat`; Chrome chụp 390 / 820 / 1.280 (nếu có); `cong.js chay`; báo cáo.

## Sau soát kế hoạch (agent chỉ đọc, 30.11) — đã nhận và chỉnh
- **Ngắn hơn:** GIỮ `GET /kho/san-pham/:id/trien-khai` (`duong.js:113`, bài `thu_KHO1.js:504–508` giữ xanh), chỉ THÊM `POST` cùng đường cho công thức chưa lưu.
  `PUT /kho/san-pham/:id` giữ (còn dùng ở `cong_cu/gia_lap/kich_ban.js:587–610` và nhiều bài); `nhom_id` không gửi = giữ, gửi vẫn nhận như cũ
  (`thu_KHO1.js:515–531` E18/I17, `thu_KHO2a.js:268–271`, `thu_KHOGON2.js:188` chạy nguyên). Route `/kho/nhom-cong-thuc` bỏ chỉ khi Q1 duyệt
  (không màn nào dùng nữa — để lại là hai chỗ sửa % lệch).
- **Q1 tách hai ý:** **Q1a** % lệch theo nhóm món (bắt buộc cho A3) · **Q1b** Pha chế / Tồn kho chia tab theo nhóm món (thêm ngoài A3 — đề xuất CÓ cho
  "một loại nhóm"; không thì để phiếu sau). Nếu Q1b có: máy chủ trả `nhom_id` = `pos_nhom_mon.id` (số) và danh sách `nhom`/`nhom_cong_thuc` lấy từ
  `pos_nhom_mon` → `PhaChe.jsx:66–67`, `TonKho.jsx:35,40` so số như cũ, không sửa lọc. Món `category` lạ (không có nhóm) → "Chưa xếp nhóm".
- **Q3 thêm hai hệ quả hiển thị** của topping bán riêng: (i) App: thứ tự nhóm của chúng = `thu_tu` nhóm Topping (nhóm cuối); (ii) quầy: hình ly ở tab Topping
  lấy màu theo nhóm `topping` (`AnhMon.jsx:17` `mauNhom` → màu mặc định) thay vì màu nhóm cũ. Không đổi gì về bán / giá. Duyệt Q3 = chấp nhận cả hai.
- **B1 thứ tự kiểm:** nhóm cố định xét TRƯỚC `MA_NHOM_GOC` → xoá `topping` trả `NHOM_CO_DINH` (không phải `NHOM_GOC`); `topping` KHÔNG thêm vào `MA_NHOM_GOC`
  mà là hằng riêng `MA_NHOM_CO_DINH = [MA_NHOM_TOPPING]`.
- **Ca thêm:** B5 nhãn "Giá thêm vào ly (đồng / phần)", tắt bán riêng → `gia_ban_rieng` NULL, bật mà giá ≤ 0 → 400, khối topping không có ghi chú nhanh;
  C1 đổi tab / đổi mục Thiết lập khi có thay đổi → hộp hỏi, màn hẹp chỉ mũi tên (lớp CSS ẩn chữ ≤ 420 px); C2 ô công thức `disabled` + dòng "chỉ chủ quán sửa"
  khi không phải chủ quán; C3 món mới mặc định `ly`, vào Topping khi đang `ly` → `phần`, chip "+ Khác"; A3 DinhMuc sửa % qua `PUT /products/nhom/:ma`;
  A3 nhóm món chưa có % → không cảnh báo (như hôm nay); D1 huy hiệu Phiếu / Việc hôm nay giữ, số "chưa sẵn sàng" dời vào chip (huy hiệu tab `cs` mất theo tab).
- **Bài cũ sẽ đỏ, thêm vào danh sách sửa:** `thu_NHOMMON1.js:133` (đếm 3 nhóm → 4 vì có Topping), `:135, 153` (`nhom-thu-tu` phải đủ mã, thêm `topping`);
  `thu_KHO2a.js:359` (cột `lech_cho_phep` — nếu Q1a); `thu_KHOGON2.js:409–410` (PhaChe `nhom_id` — nếu Q1b); `thu_BAO1a.js:54–77` (số đếm DinhMuc / NguyenLieu /
  PhaChe / XemPhieu); `thu_GIAODIEN4b.js:110–111` (index.jsx GIỮ `<TieuDeMan>` — giữ, không đỏ). Tất cả xác nhận bằng chạy bản gốc trên code mới (§6.9).
- **TOPPING-1 rủi ro:** `thu_TOPPING1.js:155–191` tạo nhóm "Topping TP1" rồi `la_topping: 1` → theo B2 món dời sang `topping`. Chưa chứng minh bài xanh nguyên;
  sẽ chạy ngay sau bước 3 máy chủ — đỏ thì là bài sửa thường (hành vi B2 được duyệt), ghi SỐ CA.
- **Phát hiện (ngoài Phạm vi):** `client/src/pages/Settings.jsx:2432–2441` (Cài đặt › Nhóm món) vẫn vẽ nút xoá / đổi tên / công tắc cho nhóm Topping — bấm sẽ ra
  409 do máy chủ khoá; `GET /products/nhom/xem-truoc` (`products.js:361–366`) sẽ liệt kê topping bán riêng dưới nhóm "Topping".
