# GIAM-DOT-1 — Kế hoạch (CHỜ CHAT DUYỆT)

Lời thường: chủ quán tạo "đợt giảm giá" (tên, từ ngày – đến ngày, chạy ở Quầy / App / cả hai, Bật/Tắt), chọn món + % giảm từng món + ô "+ Hạng thẻ".
Máy chủ tự áp đợt khi tính tiền ở MỌI đường tạo đơn (một hàm), ghi tiền giảm + tên đợt vào dòng đơn, in dòng "Ưu đãi <tên đợt>" trên bill,
Đối soát có tổng giảm theo đợt, quầy có chip "−d%", App có giá sau đợt + số "ưu đãi thật" để xếp "Ưu đãi nhiều nhất".

## 0. Câu hỏi MỚI cho chat (phiếu chưa chốt) — mỗi câu một đề xuất

| # | Câu | Đề xuất của máy |
|---|---|---|
| Q1 | **Giờ vàng × đợt × hạng.** Luật cũ (orders.js:802–853, 1094): đơn "dính Flash" → TẮT hạng cả đơn, chặn mã/voucher %, 0 điểm. Phiếu Q7 nói "lấy giá THẤP hơn giữa (đợt/hạng) và Giờ vàng". Một dòng vừa trong đợt vừa trong Giờ vàng mà giá đợt (+hạng) đã thấp hơn → có tính là đơn "dính Flash" không? | **Dòng KHÔNG có đợt: Giờ vàng như hôm nay** (K5). **Dòng có đợt + trong Giờ vàng: lấy Giờ vàng CHỈ khi giá GV < giá luật B (có hạng nếu khách có)**; bằng nhau → giữ đợt. Có ít nhất một dòng lấy GV → đơn dính Flash như luật cũ (tắt hạng cả đơn, chặn %, 0 điểm) → xét lại các dòng có đợt trong GV với giá đợt KHÔNG hạng (GV nếu thấp hơn hẳn). Hai bước, tất định, một hàm thuần `chonGioVang` (giaHang.js). Không dòng nào lấy GV → đơn KHÔNG dính Flash (giữ hạng, %, điểm). |
| Q2 | **Topping có vào đợt được không?** (phiếu chỉ nói "món") | **Bản này KHÔNG** (gọn, đúng ngân sách — agent soát đề nghị cắt): màn chọn món bỏ topping, máy chủ từ chối topping (`DOT_MON_SAI`); topping trong ly giá thường. Muốn như Giờ vàng (QUYET_DINH 26.11: topping vào được Flash) thì chat ghi "Q2 = có" — máy chủ tính theo dòng nên chỉ thêm ~10 dòng (menu App topping + ca B16). |
| Q3 | **Phiên QR / chốt phiên** (giuCho.js:183): khách tạo QR 23:58 ngày cuối đợt, tiền về 00:01 → máy chủ tính lại không đợt → lệch tổng → phiên 'loi' (giuCho.js:203–207). | **Chốt phiên xét NGÀY đợt theo giờ TẠO phiên** (`phien.taoLuc` — cùng khuôn voucher Q16 orders.js:862). Bật/Tắt + % vẫn đọc lúc chốt (chủ quán tắt đợt giữa chừng → phiên 'loi' như đổi giá / Giờ vàng hôm nay). |
| Q4 | **Mã "không dùng chung với giá hạng"** (uuDai.js:42–50 so "chỉ mã" vs "chỉ hạng"). Có đợt thì so thế nào? | Đợt LUÔN giữ (như Giờ vàng — tự động, phiếu "mã / voucher tính tiếp trên giá sau đợt"); so **(giảm đợt không hạng + mã)** với **(giảm đợt/hạng theo luật B)**, lợi hơn thì chọn; bằng → giữ hạng (luật cũ). Đơn không đợt: y công thức cũ. |
| Q5 | **Chỗ đặt màn.** Phiếu ghi "Cài đặt › Ưu đãi › Đợt giảm giá"; code KHÔNG có nhóm "Ưu đãi" — có nhóm **"Khuyến mãi"** (QuanLy/menu.js:62–67: Mã giảm giá · Giờ vàng · Chương trình · Quảng cáo). Máy không đọc được demo (người gác chặn công cụ đọc artifact). | Nút **"Đợt giảm giá"** đứng ngay sau "Giờ vàng" trong nhóm Khuyến mãi, mở thẻ Cài đặt `?the=dotGiam`. Bố cục màn theo chữ phiếu mục A; chat soát với demo phần 3 khi duyệt. |
| Q6 | **Xoá đợt?** | **Không xoá ở bản này — chỉ Tắt** (đơn cũ giữ tên đợt chụp lúc bán; Đối soát gom theo mã đợt). Sửa tên / ngày / kênh / món / % được. Món bỏ khỏi đợt = xoá dòng cấu hình (không đụng đơn). |
| Q7 | **Làm tròn khi SL > 1.** Phiếu ghi công thức một đơn vị: round(round(g·(1−d))·(1−h)). Hôm nay hạng tính trên CẢ DÒNG: round(g·SL·h) (uuDai.js:29). | Đợt: theo đơn vị (giá đợt = round(g·(1−d)), tiền giảm = (g − giá đợt)·SL). Hạng trên giá đợt: **giữ công thức cũ trên cả dòng** round(giá đợt·SL·h) → SL = 1 khớp đúng số phiếu; đơn không đợt y hệt hôm nay (K5). Ca thử có SL 3 và số lẻ, so SỐ TÍNH TAY. |

## 1. Mọi chỗ bị đụng (đọc trong lượt này)

### 1a. Đường tạo đơn — TẤT CẢ đi qua `taoDon` (orders.js:209 → taoDonGoc :230)
| Chỗ gọi | file:dòng | Kênh đợt | Việc |
|---|---|---|---|
| POST /orders (quầy, tiền mặt) | orders.js:1529 | quầy | không đổi chỗ gọi |
| POST /orders/tinh-thu (giỏ quầy) | orders.js:1586 | quầy | không đổi chỗ gọi; `chiTiet` thêm `giam_dot`, `dot[]` |
| Tạo phiên giữ chỗ (QR / ví) | giuCho.js:86 (`taoPhien`, tham số `kenh` có sẵn :65) | `kenh === 'APP'` → app | truyền `kenh` vào `phien` |
| Chốt phiên (webhook / tay / ví) | giuCho.js:183 | phiên có dòng `pos_don_app.phien_id` → app — câu đọc MỚI (câu ở :170 chỉ chạy khi `lapLai`) | truyền `kenh` (`taoLuc` đã truyền sẵn :185, orders.js:862 đã dùng) |
| Báo giá App | donApp.js:254 | app | truyền `kenh: 'app'` |
| Tạo đơn App | donApp.js:401 → taoPhien(..., { kenh: 'APP' }) → giuCho.js:86/183 | app | qua giuCho |
| Màn khách (giỏ trên máy khách) | manKhach.js:151 | quầy | không đổi chỗ gọi; dòng giảm thêm đợt (:174) |
| Đơn cũ bài thử (taoDonGoc thẳng) | cong_cu/gia_lap/donCu.js | quầy | không đổi |

Kênh do NGƯỜI GỌI phía máy chủ truyền trong `phien` (không đọc thân yêu cầu, không đọc `req.user.username` — xác nhận tay đơn App mang tên nhân viên).

### 1b. Trong taoDonGoc (orders.js)
- :521 giá dòng `unitPrice` (máy chủ tra; không đọc giá client) — giữ; đợt tính trên số này (CO-LY-1 đổi số này theo cỡ — việc của họ).
- :658–693 khối Giờ vàng F2 → đọc đợt + % hạng TRƯỚC khối này; khối F2 dùng `chonGioVang` (Q1) để quyết dòng nào lấy GV.
- :800–829 khối TIER-2: đọc hạng dời lên trước F2 (đọc khi có SĐT); `!flashApplied` vẫn quyết tắt hạng cả đơn như cũ.
- :846–853 chặn mã % lúc Flash — không đổi (flashApplied giờ chỉ đúng khi có dòng THẬT lấy GV).
- :896–904 `doiSoUuDai.dong` thêm `dot_pt`, `cong_hang` mỗi dòng → tinhUuDai.
- :924 `tier_unit_price` = giá cuối (đợt + hạng); thêm `dot_unit_price`, `dot_id`, `ten_dot` cho dòng dùng đợt.
- :936–965 total / `totalDiscountAmount` thêm `giamDot` (cột `discount` = TỔNG giảm, giữ bất biến subtotal − discount + ship = total).
- :1045–1053 `chiTiet` (tinh-thu, báo giá App, màn khách) thêm `giam_dot`, `dot[] { ten, so_tien }`, items thêm `dot_unit_price`.
- :1088 điểm `tienHangDiem` — đọc giá dòng qua hàm chung mới (dưới). :1094 Flash → 0 điểm: giữ.
- :1158 INSERT pos_orders thêm `giam_dot`; :1208 INSERT pos_order_items thêm `dot_unit_price, dot_id, ten_dot`; :1466 trả về thêm `giam_dot`.

### 1c. Hàm quyết giá (một chỗ)
- `server/utils/uuDai.js:27` tinhUuDai — thêm luật B trong tính từng dòng (hạng / mã / voucher dùng giá sau đợt). :67 `giaDong(i)` của voucher dùng giá sau đợt.
- `server/utils/giaHang.js:16–27` giaHangMon / giaCacHang — gọi tinhUuDai với dòng có đợt (menu App tính đúng luật B, không chép công thức);
  thêm `chonGioVang` (Q1) — orders.js và /api/kh/menu cùng gọi.
- `server/utils/flashState.js` — đọc, không sửa.

### 1d. Đọc giá dòng đã lưu (K4 — biểu thức `flash || tier || unit` ở 6 chỗ)
- **Đổi theo agent soát:** dòng dùng đợt ghi GIÁ CUỐI (đợt, hoặc đợt + hạng) vào `tier_unit_price` (nghĩa mới: "giá dòng sau giảm tự động"), `dot_unit_price` = giá
  sau đợt chưa hạng. Sáu chỗ đọc tự đúng, KHÔNG sửa: diemThat.js:33 (điểm lúc bán), :92 (trừ điểm khi hoàn), tienDaTra.js:19 (hoàn / đền từng dòng),
  donApp.js:556/558 (dòng đơn App), BanHangMoi.jsx:517 (giỏ), Orders.jsx:227 (gợi ý số đền). Bài thử vẫn có ca cho từng chỗ (C4, C5, C6, C7).
- `server/utils/tienDaTra.js:27` nhánh mã 1 món `giam = discount − flash − tier` → trừ thêm `giam_dot` (sửa).
- `routes/hoaDon.js:108` % hạng trên bill: nền `dot_unit_price ?? unit_price` (dòng chỉ đợt: tier = dot → không vào phép `<`, không làm sai %).

### 1e. Huỷ / hoàn (rà K4)
- Huỷ cả đơn hoàn theo số ĐÃ THU (ví / tiền mặt của đơn — tienDaTra.js soTienHoan) — không đọc giá dòng → không đổi.
- Duyệt hoàn từng món + đền (refunds.js, damages.js) → qua `tienDaTraTheoDong` (1d) — sửa ở 1d là đủ; bài thử có ca hoàn một dòng có đợt.

### 1f. In bill / hoá đơn (quầy, trạm in, App — MỘT đường)
- `server/routes/hoaDon.js:90–96` tinhGiam: `giamMa` suy từ tổng → trừ `giam_dot` (không thì đợt hiện thành "Giảm mã"); trả thêm `giamDot`.
- `:108` % hạng trên bill suy từ giá dòng → nền = `dot_unit_price ?? unit_price` (không thì dòng đợt+hạng làm mất %).
- `:133–139` `mon[].gia_hang` đọc `tier_unit_price` = giá cuối → tự đúng; `:95` `tong` cộng `giamDot` (donApp.js:465 / :483 tóm tắt đơn App); `:140` `tien` thêm `dot[] { ten, so_tien }` CHỈ khi đơn có đợt (đơn không đợt giữ y bố cục — K5).
- `client/src/utils/hoaDon.js:197–198` thêm dòng "Ưu đãi {ten}" (chữ cài được — `client/src/utils/chuKhach.js:16–33` thêm khoá `dot` mặc định
  `Ưu đãi {ten}`, và `mk_dot` cho màn khách). Trạm in (TramIn/VeTrang.jsx), App (server/utils/dongHoaDon.js:61) dùng CHÍNH hàm này → tự có.
- `server/utils/hangDoiIn.js:218` (tờ in thử) — không đổi.

### 1g. Màn khách, báo giá App
- `server/utils/manKhach.js:174` thêm dòng giảm "Ưu đãi {ten}" (khoá `mk_dot`).
- `server/utils/donApp.js:280` `giam[]` báo giá thêm `{ loai: 'dot', so_tien, ten }`.

### 1h. Menu
- `server/routes/products.js:45–84` layMenuQuay(category, cho) — mỗi món thêm `dot { id, ten, pt, cong_hang, den } | null` và `gia_dot`
  (kênh = `cho === 'app' ? app : quầy`; đọc đợt MỘT câu cho cả menu). Quầy (GET /products), App (menuApp :529), màn khách cùng hàm.
- `server/routes/kh/index.js:62–74` monKhach thêm `dot`, `gia_dot`, `gia_hang[]` theo luật B (qua giaCacHang), `uu_dai` (dưới);
  `:77–84` topping: chỉ khi Q2 = có. `:151–157` docGioVang dùng lại cho `uu_dai`.

### 1i. Đối soát
- `server/utils/doiSoat.js:151–190` tongHop thêm `dot: [{ dot_id, ten, so_tien, so_dong }]` (đơn completed trong kỳ, gom theo đợt) — MỘT câu
  GROUP BY (thu_DOISOAT1 H2 khoá TRẦN số câu, không khoá đúng số — sẽ đo lại); `client/src/components/DoiSoat.jsx` hiện bảng nhỏ.

### 1j. Quyền ghi (cùng Giờ vàng)
- Giờ vàng ghi qua `PUT /api/pos/settings` = `checkPermission('manage_settings')` (settings.js:147) + vai trò owner/manager (settings.js:155).
  Đợt: đúng hai cổng đó. Thẻ Cài đặt: `client/src/pages/CaiDat/theCaiDat.js:6` `dotGiam: 'manage_settings'` như `flash`.

### 1k. Quầy
- `client/src/pages/BanHang/BanHangMoi.jsx` thẻ món: chip "−d%" + giá sau đợt (từ `gia_dot` máy chủ trả); `:243` giá một ly trong khung chọn;
  `:517` giá dòng giỏ thêm `dot_unit_price`; `:565–566` dòng "Ưu đãi <tên>" từ `mayChu.dot[]`.
- `client/src/pages/BanHang/tinh.js:61–87` tinhGio (CHỈ hiện trước khi có số máy chủ) — nền giá dòng = `gia_dot`, hạng theo `cong_hang`.
- `ban_mau_pos/ban_mau_pos.html` + `ban_mau_pos/thu/thu_dot.js` TRƯỚC (chủ quán đồng ý đổi bản mẫu 11.12 12:28), `chay_thu.sh` không giảm số phép.

## 2. Phương án từng phần (chọn ít dòng nhất mà đạt mọi ca)

| Phần | A | B | Chọn |
|---|---|---|---|
| Lưu đợt | 2 bảng mới `pos_dot_giam` + `pos_dot_giam_mon` (bước 079 TẠM) — ~30 dòng | JSON trong pos_settings như Giờ vàng — ~10 dòng nhưng không gom đối soát theo mã đợt, không kiểm trùng bằng câu SQL | **A** |
| Hàm quyết giá | mở rộng tinhUuDai (dòng mang `dot_pt`, `cong_hang`) + `chonGioVang` — ~60 dòng | hạ `unit_price` dòng xuống giá đợt trước mọi thứ — ~10 dòng nhưng mất giá gốc / subtotal thật, bill không tách được "Ưu đãi", KHÔNG làm được nhánh "không tích → min với giá hạng" | **A** |
| Ghi đơn | dòng: `dot_unit_price, dot_id, ten_dot`; đơn: `giam_dot` — ~15 dòng | chỉ cột dòng, tổng suy khi đọc — tinhGiam / đối soát / tienDaTra phải đọc thêm dòng ở mọi chỗ | **A** |
| Kênh | người gọi phía máy chủ truyền trong `phien` — ~6 dòng | đọc `req.user.username === 'app_kh'` — sai khi nhân viên xác nhận tay đơn App | **A** |
| Gắn cửa Cài đặt | cửa con trong `routes/flash.js` (đã gắn `/api/pos/flash`, trong Phạm vi): `/api/pos/flash/dot` — 1 dòng gắn | xin thêm `server/index.js` vào Phạm vi | **A** (không cần hỏi) |
| App "ưu đãi thật" | máy chủ trả `uu_dai` tính sẵn mỗi món — ~15 dòng | App tự ghép /gio-vang + gia_hang (chép luật tiền sang App — LUAT §2 cấm) | **A** |
| Xem trước ở quầy | `tinh.js` dùng `gia_dot` máy chủ trả làm nền — ~8 dòng | bỏ qua đợt ở bản xem trước (giá nhảy khi số máy chủ về) | **A** |
| Đối soát | thêm 1 câu GROUP BY đợt | gộp vào câu voucher (không tách theo đợt) | **A** |

### Dữ liệu (bước `server/nang_cap/079_dot_giam.js`, số TẠM)
- `pos_dot_giam(id, ten, tu_ngay TEXT 'YYYY-MM-DD', den_ngay, kenh 'quay'|'app'|'ca_hai', bat 0/1, tao_luc, sua_luc, nguoi_sua)`.
- `pos_dot_giam_mon(dot_id, product_id, pt INTEGER 1–90, cong_hang 0/1, PRIMARY KEY(dot_id, product_id))`.
- `themCot` (tự sao lưu bảng — chay.js:25): `pos_order_items.dot_unit_price REAL`, `.dot_id INTEGER`, `.ten_dot TEXT`; `pos_orders.giam_dot INTEGER NOT NULL DEFAULT 0`.
  Rủi ro: sao lưu pos_orders + pos_order_items một lần lúc khởi động trên Turso (cùng khuôn bước 026 đã thêm cột pos_orders).

### Luật (một chỗ — `server/utils/dotGiam.js` đọc / kiểm, `giaHang.js` + `uuDai.js` tính)
- Đợt chạy ⇔ `bat = 1` ∧ `tu_ngay ≤ ngày VN ≤ den_ngay` (ngày = `getNow()` hoặc `taoLuc` của phiên, 10 ký tự đầu) ∧ kênh khớp (`ca_hai` khớp cả hai).
- Trạng thái màn: Tắt / Sắp chạy / Đang chạy / Đã hết — CÙNG vị từ.
- Một món trong ≥ 2 đợt đang chạy → đợt % lớn hơn; bằng → đợt id nhỏ hơn (tất định). Lưu đợt mà món trùng một đợt BẬT khác có khoảng ngày + kênh giao nhau
  → vẫn lưu, trả `canh_bao[] { ma_mon, ten_mon, dot_khac, pt_khac }`, màn hiện.
- Dòng gói / thẻ / nạp / gift (`khongGiam`, orders.js:707) và dòng lấy từ gói (giá 0) không giảm đợt.
- Luật B mỗi dòng (g = unit_price, d = % đợt, h = % hạng, SL):
  - không đợt → như hôm nay;
  - đợt, tích → giá đợt gd = round(g·(1−d)); giảm đợt (g−gd)·SL; giảm hạng round(gd·SL·h) (Q7);
  - đợt, không tích → so (g·SL − round(g·SL·h)) với gd·SL: hạng thấp hơn hẳn → dòng dùng giá hạng (không ghi đợt); còn lại → đợt (không hạng);
  - Giờ vàng: Q1; mã / voucher tính trên phần còn lại sau đợt + hạng (Q4 cho mã không dùng chung).
- Kiểm khi lưu (400 + `code`): tên 1–60 ký tự (`DOT_TEN_SAI`), ngày đúng dạng và từ ≤ đến (`DOT_NGAY_SAI`), kênh đúng 3 giá trị (`DOT_KENH_SAI`),
  % số nguyên 1–90 (`DOT_PT_SAI` — 0, 91, 12.5, "20" chuỗi đều 400), món có thật / đang bán / không trùng trong danh sách (`DOT_MON_SAI`), ≤ 300 món.
  Không quyền → 403 (cổng có sẵn). Lưu = MỘT giao dịch (ghi đợt + thay cả danh sách món).

### Cửa mới (dưới `/api/pos/flash`, file `server/routes/dotGiam.js`)
- `GET /dot` — danh sách đợt + món + trạng thái + số món (manage_settings).
- `POST /dot`, `PUT /dot/:id` — tạo / sửa (manage_settings + owner/manager). Không có DELETE (Q6).

### App (`HOP_DONG_API_KH.md`, PHIEN_BAN 48 TẠM — chat đánh lại lúc gộp)
- `/menu` mỗi món + topping: `dot { ten, pt, cong_hang, den } | null` (chỉ đợt kênh app / cả hai), `gia_dot` (giá khách thường sau đợt | null),
  `gia_hang[]` theo luật B (món không đợt: y hôm nay), `uu_dai { pt, gia, hang[] { hang_id, gia, pt } } | null` — giá THẬT nhận một ly (đợt / hạng / Giờ vàng
  đang chạy, Q1) và % so với `gia`; `null` khi món không có đợt và không trong Giờ vàng đang chạy → App lọc "Ưu đãi nhiều nhất" = `uu_dai != null`, xếp
  theo `pt` của hạng khách (khách thường: `uu_dai.pt`).
- Báo giá `giam[]` thêm `loai: 'dot'` (+ `ten`); `hoa_don[]` thêm `loai: 'uu_dai_dot'`. Ghi chú có ví dụ số, khối máy đọc, nhật ký; `thu_HOPDONG_KH.js` khớp.

## 3. Ngân sách
Ước: máy chủ ~420 dòng (bước 30 · dotGiam utils 90 · route 70 · uuDai/giaHang 70 · orders 45 · hoaDon/diemThat/tienDaTra/donApp/manKhach/giuCho 40 ·
products/kh 35 · doiSoat 12), giao diện ~230 (màn đợt 140 · quầy 35 · bill/chữ 12 · đối soát 15 · menu/thẻ/api 10), bản mẫu ~40. Tổng ~650 > 500 của phiếu
(+30 %) — phiếu có 8 phần A–H, phần màn Cài đặt (A) đã ~140. Cắt được nếu chat đồng ý: bỏ xem trước đợt ở `tinh.js` (−8) — KHÔNG đề xuất cắt.
Thử ~600 dòng.

## 4. Ca thử ↔ Nghiệm thu (bài mới `cong_cu/thu_GIAMDOT1.js` — kho tạm + database.js thật như thu_UUDAI1; số tính TAY ghi trong ca)

Số mẫu: Trà 35.000 (món), Nước ép 27.000, topping Thạch 7.000; hạng Vàng 10 %, Kim Cương 10 % (nhóm đặc biệt 20 %); đợt "Thử" Trà 20 %.

| NT | Ca | Kỳ vọng (tính tay) |
|---|---|---|
| A | A1 tạo đợt hợp lệ → GET thấy trạng thái Đang chạy, số món | 200 |
| A | A2 % 0 / 91 / 12.5 / "20" / thiếu → 400 `DOT_PT_SAI`; ngày đến < từ → `DOT_NGAY_SAI`; kênh lạ → `DOT_KENH_SAI`; món không có / lặp → `DOT_MON_SAI` | 400 |
| A | A3 nhân viên không `manage_settings` → 403; có quyền nhưng vai trò `staff` → 403; quản lý → 200 (K5) | |
| A | A4 lưu đợt có món trùng đợt bật khác giao ngày + kênh → 200 + `canh_bao` đúng món; trùng món nhưng khác kênh / không giao ngày → không cảnh báo | |
| A | A5 trạng thái: tắt → Tắt; mai mới chạy → Sắp chạy; hôm qua hết → Đã hết | |
| A | A6 hai người cùng lưu một đợt (co.mocTruocTx, hai danh sách khác nhau) → danh sách cuối là MỘT trong hai, không trộn | |
| B | B1 khách thường, có đợt (tích) → 28.000 | |
| B | B2 Kim Cương, tích → 25.200 | |
| B | B3 Kim Cương, KHÔNG tích, đợt 20 % → 28.000 (đợt thấp hơn); đợt 5 % → 31.500 (giá hạng — ca "hạng nhiều hơn đợt") | |
| B | B4 khách thường không tích → 28.000; Vàng không tích đợt 10 % bằng hạng 10 % → 31.500 (bằng → đợt, ghi tên đợt) | |
| B | B5 số lẻ, SL 3: Trà 33.333 đợt 15 % → gd 28.333, giảm đợt 15.000; Vàng tích → hạng round(84.999·0,1)=8.500 → dòng 76.499 | |
| B | B6 Giờ vàng 30 % trên Trà có đợt 20 %, khách thường → 24.500 (GV thấp hơn), đơn dính Flash (0 điểm, chặn mã %) | |
| B | B7 Giờ vàng 10 % trên Trà đợt 20 %, Kim Cương tích → 25.200 (đợt+hạng thấp hơn GV 31.500), đơn KHÔNG dính Flash (có điểm, mã % được) | |
| B | B8 Q1 bước hai: giỏ Trà (đợt 20 %, GV 25 %) + Nước ép (GV 30 %, không đợt), Kim Cương → Nước ép lấy GV → tắt hạng → Trà 26.250 (GV < 28.000) | |
| B | B9 mã % 10 sau đợt: khách thường 35.000 → 28.000 → mã 2.800 → 25.200; voucher tiền 5.000 sau đợt → 23.000 | |
| B | B10 mã "không dùng chung" (Q4): Kim Cương tích, mã 15 % → so (7.000 + 4.200 = 11.200) vs (7.000 + 2.800 = 9.800) → chọn mã | |
| B | B11 đợt chưa tới / đã hết / tắt / sai kênh (đợt chỉ App, bán ở quầy; đợt chỉ Quầy, báo giá App) → 35.000 | |
| B | B12 biên: `getNow` = ngày đầu 00:00:00 → có đợt; ngày cuối 23:59:59 → có; ngày sau 00:00:00 → không; ngày trước 23:59:59 → không | |
| B | B13 hai đợt trùng món 15 % và 25 % → 26.250; bằng % → đợt id nhỏ (tên đợt ghi đúng) | |
| B | B14 client gửi `unit_price` 1.000 / tổng thấp → tổng máy chủ không đổi (đơn bị 400 lệch tổng, không ghi giá client) | |
| B | B15 dòng thẻ hạng / gói nạp trong cùng giỏ → không giảm đợt | |
| B | B16 Q2 = không: gửi topping vào đợt → 400 `DOT_MON_SAI`; ly có topping → topping 7.000 giá thường (Q2 = có: Thạch đợt 50 % → 3.500) | |
| B | B17 mọi đường cùng số: POST /orders, tinh-thu, tạo phiên + chốt phiên, báo giá App + đơn App (đợt kênh app), màn khách → cùng total | |
| B | B18 Q3: phiên tạo 23:59:50 ngày cuối, chốt 00:00:10 hôm sau → đơn vẫn giá đợt, phiên da_thu | |
| C | C1 dòng đơn ghi `dot_unit_price`, `dot_id`, `ten_dot`; pos_orders.giam_dot; subtotal − discount + ship = total | |
| C | C2 GET /hoa-don: `tien.dot[]` đúng; `giam_ma` KHÔNG gồm đợt; dòng món giá cuối; % hạng trên bill đúng với dòng đợt+hạng | |
| C | C3 dungHoaDon (client) in "Ưu đãi Thử: −7.000"; chữ cài đặt `chu_khach_dot` thay được | |
| C | C4 điểm: đơn đợt có SĐT → điểm theo tiền thật trả (tien_hang_diem = tổng sau đợt) | |
| C | C5 duyệt hoàn một dòng có đợt → số hoàn = giá sau đợt; huỷ cả đơn → hoàn đúng số đã thu | |
| D | D1 Đối soát kỳ ngày / tuần / tháng: `dot[]` cộng đúng theo đợt, đơn huỷ không tính; két / thực thu không đổi so với cùng đơn tính tay | |
| E | E1 bản mẫu: thẻ món đợt có chip "−20%" + giá 28.000; món không đợt không chip (`ban_mau_pos/thu/thu_dot.js`), `chay_thu.sh` ≥ 186 + mới, 0 hỏng | |
| E | E2 GET /products trả `dot` / `gia_dot` kênh quầy; đợt chỉ App → null | |
| F | F1 /menu: `dot`, `gia_dot`, `gia_hang[]` luật B (Vàng tích 25.200, không tích = min), `uu_dai` gồm Giờ vàng đang chạy, null khi không giảm | |
| F | F2 đợt chỉ Quầy → /menu `dot` null, `uu_dai` null; thu_HOPDONG_KH khớp hợp đồng | |
| G | đột biến VS-/BV- (mục 6) mỗi cái BẮT; đối chứng bản chưa đột biến xanh | |
| K5 | K1 giỏ KHÔNG món đợt (khách thường, Vàng, GV, mã %, voucher, SL lẻ) → số y bảng đo trên GỐC (ghi cứng trong bài) | |
| H | thử tay — mục 7 | |

Sửa bài cũ (bài sửa thường — đỏ trên gốc vì hành vi được duyệt đổi, LUAT §6.7–6.8): `cong_cu/thu_BH2.js` (danh sách nút nhóm Khuyến mãi),
`cong_cu/thu_CHUKHACH1.js` nếu khoá đúng danh sách khoá chữ, `cong_cu/thu_HOPDONG_KH.js` (nếu khoá danh sách trường `/menu`). Chạy BẢN GỐC từng bài trên
code mới trước khi xếp loại (LUAT §6.9).

## 5. Đường song song phải canh (K4) và luồng hợp lệ KHÔNG bị chặn (K5)
- Song song: 4 chỗ đọc giá dòng (1d) · tinhGiam suy giảm mã (1f) · % hạng trên bill (1f) · `giaDong` voucher trong tinhUuDai · `gia_hang` mã 1 món
  (uuDai.js:36) · signup_unit_price (orders.js:943) · topping trong menu App (kh/index.js:79) · dòng giảm màn khách + báo giá App + bill (3 nơi vẽ "giảm") ·
  `chiTiet` (tinh-thu) và `order` trả về (:1466) · 5 chỗ gọi taoDon (1a).
- Không bị chặn: đơn không món đợt (K1) · đơn gói nạp / gift / thẻ (B15) · đơn lấy từ gói (giá 0) · đơn có mã 1 món · đơn giao + voucher ship ·
  khách lẻ · đơn App chỉ thẻ / chỉ nạp · quản lý (không chỉ chủ quán) lưu đợt (A3) · lưu đợt có món trùng (cảnh báo, KHÔNG chặn — A4).

## 6. Đột biến (`viec/GIAM-DOT-1/dot_bien.py`, mỗi cái một dòng tên nguyên chuỗi)
VS-TICH-MIN (tích mà tính min) · VS-KHONG-TICH-CHONG (không tích mà cộng chồng) · VS-HANG-TREN-GOC (hạng trên giá gốc) · VS-GV-CONG (GV cộng thêm đợt) ·
VS-GV-TAT-HANG (dòng đợt thắng GV vẫn tắt hạng) · VS-BIEN-NGAY (`<` thay `<=`) · VS-KENH (bỏ lọc kênh) · VS-HAI-DOT (lấy đợt đầu) · VS-PT-91 ·
VS-PT-LE (nhận số lẻ) · VS-MA-TREN-GOC (mã % trên giá gốc) · VS-THOI-DIEM (chốt phiên dùng getNow) · BV-DOT-TAODON (bỏ đọc đợt) ·
BV-TAT (bỏ điều kiện bat) · BV-QUYEN · BV-VAI-TRO · BV-KHONG-GIAM (đợt áp dòng thẻ / nạp) · BV-GIAM-MA-HOA-DON (tinhGiam không trừ đợt) ·
BV-DIEM-GIA (diemThat bỏ dot_unit_price) · BV-HOAN-GIA (tienDaTra bỏ dot_unit_price) · BV-DOI-SOAT · BV-MENU-UU-DAI (uu_dai bỏ Giờ vàng) ·
BV-DISCOUNT (cột discount không gồm đợt).

## 7. Thử tay cho chủ quán (sau khi gộp)
1. Quản lý › Khuyến mãi › Đợt giảm giá › tạo "Thử" hôm nay → thêm Trà 20 % (ô "+ Hạng thẻ" đã tích) → Lưu.
2. Bán hàng: thẻ Trà có chip "−20%" và giá sau đợt → chọn khách Kim Cương → thu → bill có dòng "Ưu đãi Thử".
3. Tắt đợt "Thử".

## 8. Ghi chú cho chat
- Chạy song song CO-LY-1: hàm tính trên `unit_price` của dòng — CO-LY-1 đặt số đó theo cỡ thì đợt tự đúng. Dễ đụng nhau ở orders.js (khối dòng món),
  products.js / kh/index.js (`/menu`), HOP_DONG (PHIEN_BAN), số bước nâng cấp (cả hai cùng 079 TẠM).
- Phát hiện (không sửa): Màn khách trang "Thực đơn" hiện `price` gốc (manKhach.js:353) — không có giá đợt / Giờ vàng; ngoài nghiệm thu.

## 9. Bổ sung sau agent soát (4 câu)
1. **Phạm vi:** không file nào ngoài Phạm vi. Thêm vào danh sách: `client/src/pages/Settings.jsx` (thẻ `dotGiam`), `client/src/pages/CaiDat/DotGiam.jsx` (mới),
   `client/src/utils/api.js` (`dotGiamApi`), `client/src/components/InvoicePrint.jsx` + `InvoicePreview.jsx` (bản in dự phòng khi /hoa-don lỗi: :292–299 chuyền
   `giam_dot`, :409–418 trừ `giam_dot` khỏi "Chiết khấu" và in dòng "Ưu đãi" — ~4 dòng).
2. **Ngắn hơn:** nhận (a) ghi giá cuối vào `tier_unit_price` (mục 1d — bớt ~10 dòng + 2 đột biến); (b) `taoLuc` có sẵn; (c) Q2 đổi đề xuất thành KHÔNG topping.
   Giữ ca A6 (luật skill: việc tiền phải có ca hai người cùng bấm).
3. **Ca thêm:** B9b voucher % 10 sau đợt (28.000 → 25.200) và voucher theo món chỉ Trà 5.000 trên dòng đợt · B11b đợt `ca_hai` chạy cả quầy lẫn báo giá App ·
   C6 trừ điểm khi duyệt hoàn dòng đợt (diemThat :92) · C7 đền (damages) dòng đợt = giá sau đợt · C8 hoàn đơn mã 1 món + đợt (tienDaTra :27) ·
   C9 báo giá App `giam[] loai 'dot'` · C10 `hoa_don[]` App có `uu_dai_dot` · C11 màn khách có dòng "Ưu đãi Thử" · C12 bản in dự phòng (InvoicePreview) không
   đưa đợt vào "Chiết khấu" · A7 màn đợt: thêm món → "+ Hạng thẻ" đã tích; % 40 → hiện dòng nhắc, 39 → không (bản mẫu `thu_dot.js` + hàm thuần của màn) ·
   D2 DoiSoat.jsx vẽ bảng `dot[]` (hàm thuần) · B19 dòng lấy từ gói giá 0 không giảm đợt (giữ trong bài dù quầy đang tạm ngưng gói — đường `donCu`).
4. **Đường song song thêm:** orders.js:938–941 trần mã / voucher `subtotal − flash − tier` → trừ `giamDot` · orders.js:948 nền mã Ahamove → trừ `giamDot` ·
   các chỗ đọc `flashApplied` / `flash_discount` ĐỌC LẠI, không sửa (nghĩa giữ: "đơn có dòng THẬT lấy Giờ vàng" — Q1): orders.js:1094, :1500, :1567, :1665,
   nhanDiem.js:30, signup-codes.js:54 · `tinhGiam().tong` (mục 1f) · `KHONG_AN` (client hoaDon.js:16, máy chủ hoaDon.js:23): dòng "Ưu đãi" LUÔN in (không có
   ô ẩn — như dòng voucher), không thêm khoá. Phát hiện (không sửa): reports.js:327 `by_code` cộng `SUM(discount)` = tổng giảm cả đơn (đã gồm Flash / hạng, nay
   gồm đợt) — số "tiền giảm theo mã" của Báo cáo vốn đã lẫn khoản khác.
5. **Đột biến thêm** (mỗi vế một cái): VS-PT-0 · VS-NGAY-DAU (vế `tu_ngay ≤`) · VS-NGAY-CUOI (vế `≤ den_ngay`, thay VS-BIEN-NGAY) · VS-KENH-CA-HAI ·
   VS-VOUCHER-TREN-GOC · VS-GIA-CLIENT (đọc `unit_price` client) · BV-CANH-BAO · BV-KIEM-NGAY · BV-KIEM-MON · BV-GOI-GIAM · BV-TRAN-MA (trần :938 không trừ
   đợt) · BV-AHA-NEN · BV-KENH-CHOT (chốt phiên App coi là quầy). Bỏ BV-DIEM-GIA, BV-HOAN-GIA (chỗ đó không sửa nữa — ca C4–C8 vẫn canh: đột biến
   BV-TIER-GIA-CUOI = ghi `tier_unit_price` giá hạng không đợt → C4/C5/C7 phải ĐỎ).
