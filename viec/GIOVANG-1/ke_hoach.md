# GIOVANG-1 — kế hoạch (CHỜ DUYỆT)

**Lời thường:** hôm nay Giờ vàng chỉ có MỘT % giảm chung cho mọi món được tích. Việc này cho mỗi món đặt riêng % giảm HOẶC "giá còn lại",
quầy · App · đơn App cùng tính bằng một hàm ở máy chủ, và App thấy trước giá Giờ vàng (mờ, "Mở lúc HH:MM") trong ngày trước giờ bắt đầu.
Dữ liệu cũ không cần nâng cấp: món nào chưa đặt riêng thì tự mang % chung như hôm nay.

## 1. ĐÃ CÓ / CÒN THIẾU (đọc code lượt này)

| Mục | ĐÃ CÓ (file:dòng) | CÒN THIẾU |
|---|---|---|
| Cấu hình | 5 khoá `pos_settings` — `flash_enabled/start/end/percent/product_keys` (`server/utils/flashState.js:7`); lưu qua `PUT /api/pos/settings` KHÔNG kiểm giá trị (`server/routes/settings.js:159`), `readFlashState` tự lọc khi đọc (`flashState.js:37–48`) | mức riêng từng món; kiểm hợp lệ lúc lưu |
| Một % chung | `percent` dùng ở: đơn `orders.js:819–832`, App `kh/index.js:75,183,217,274`, màn khách `manKhach.js:378–383`, tin tự báo `thong_bao/luat/gioVang.js:13`, quầy xem trước `client/src/pages/BanHang/tinh.js:121–124`, Cài đặt `Settings.jsx:548–559,1691` | mọi chỗ đọc mức theo MÓN |
| Không cộng hạng | đơn dính Flash → hạng tắt cả đơn (`orders.js:842`, `giaHang.js:34–38` `chonGioVang`) | giữ nguyên, chỉ đổi `pt` chung → mức từng dòng |
| Trùng đợt → giá thấp hơn | `chonGioVang` (`giaHang.js:34–38`) dùng ở đơn và `uuDaiKhach` (`kh/index.js:72–78`) | giữ, nhận mức từng dòng |
| Cỡ ly | giá dòng = giá cỡ do máy chủ tra (`orders.js:531–536`, `coLy.traCo`); App `co[].uu_dai` cùng hàm (`kh/index.js:88–89`) | luật "giá còn lại: cỡ khác giữ chênh lệch" (QĐ 11.12) — chưa có vì chưa có "giá còn lại" |
| Topping | topping là dòng riêng, Flash theo khoá của chính topping (`tinh.js:126`, TOPPING-1 QĐ 26.11) | mức riêng cho topping (cùng đường món) |
| App đang chạy | `/menu` `uu_dai` gồm Giờ vàng ĐANG chạy; `/gio-vang` `dang_chay, bat_dau, ket_thuc, phan_tram, mon[]` (`kh/index.js:187–197`) | `uu_dai_gv_sap` (trước giờ), `gia_mon[]` của `/gio-vang` (tên trường QĐ 30.10) |
| Hết hàng tới giờ | `/menu` `con_hang` theo số còn thật (`kh/index.js:82`) | KHÔNG thiếu gì ở máy chủ — App đọc `con_hang` (ghi rõ trong thư App) |
| Điểm / đối soát | đơn có `flash_discount > 0` → 0 điểm (`server/utils/nhanDiem.js:30`); `diemThat.js`, `tienDaTra.js` đọc `flash_unit_price` từng dòng | không đổi (nghiệm thu 4) |
| Nhật ký Cài đặt | khoá `flash_*` tự vào nhật ký + Khôi phục từng khoá (`nhatKyCaiDat.js:25,31,88`) | tên đời thường cho khoá mới |

## 2. Thiết kế + phương án

### Phần 1 — Lưu mức từng món
- **A (chọn):** thêm khoá `flash_mon_gia` = JSON `{ "<type_id>": { "pt": 1–90 } | { "gia": số nguyên ≥ 1 } }`. Món trong `flash_product_keys` mà không có mục
  (hoặc mục hỏng) → mang `flash_percent` (luật cũ) ⇒ dữ liệu cũ chạy y hệt, KHÔNG cần bước nâng cấp 096, Khôi phục từng khoá ở nhật ký vẫn ra cấu hình
  dùng được. Mục của món không còn trong danh sách → bỏ qua. 1 file đọc (`flashState.js` ~+35), 1 cổng lưu (`settings.js` ~+12).
- B: bước `096` chép % chung vào từng món, đổi `flash_product_keys` thành mảng đối tượng. Phá `/gio-vang mon[]` của App cũ và Khôi phục từng khoá
  (hai khoá lệch nhau) — nhiều dòng hơn, rủi ro hơn. Bỏ.
- Cổng lưu: `PUT /settings` có `flash_mon_gia` → phải là đối tượng, khoá dạng `<a>_<b>`, mỗi mục ĐÚNG MỘT trong `pt` (nguyên 1–90) / `gia` (nguyên ≥ 1),
  ≤ 500 mục; sai → 400 `CAI_DAT_KHONG_HOP_LE`, không ghi gì (khuôn các cổng có sẵn ở `settings.js`). Quyền giữ nguyên (`manage_settings` + chủ quán / quản lý).
  `readFlashState` vẫn lọc lại khi đọc (phòng vệ lớp 2 — dữ liệu khôi phục / nhập tay).

### Phần 2 — Một hàm giá Giờ vàng (quầy · App · đơn App)
- `readFlashState` trả thêm `mon_gia: { key: { pt } | { gia, tru } }` (đủ mọi món trong danh sách có mức dùng được) và `co_giam` (có ≥ 1 món có mức).
  `tru` = giá gốc cỡ Thường HIỆN TẠI (`pos_products.price`) − `gia`; chỉ đọc bảng món khi có mục `gia` (dữ liệu cũ: không thêm truy vấn).
  `gia` ≥ giá gốc (giá món đã đổi sau khi đặt) → món đó KHÔNG giảm (không có mục).
  Vì sao tính `tru` ở đây chứ không ở chỗ gọi (người soát đề xuất): màn quầy (`tinh.js`) không biết giá cỡ Thường của dòng cỡ L, và `/gio-vang gia_mon`
  cần giá gốc — tính một chỗ thì mọi nơi cùng số; truy vấn bảng món chỉ chạy khi có mục `gia`.
- `giaHang.js` thêm `giaGioVang(giaDong, muc)`: `pt` → `round(giaDong × (1 − pt/100))` (đúng công thức cũ); `tru` → `giaDong − tru`
  ⇒ cỡ Thường = giá còn lại, cỡ khác giữ chênh lệch (QĐ 11.12). Kết quả ≤ 0 hoặc ≥ giaDong → `null` (dòng không lấy Giờ vàng — không bán 0đ, không
  dính Flash oan làm mất hạng / điểm). `chonGioVang(dong)` nhận `d.muc` từng dòng thay `pt` chung (luật chọn giữ nguyên).
- Gọi ở: `orders.js` F2 (đơn quầy, tinh-thu, phiên payOS, báo giá + đơn App — đều qua `taoDon`), `kh/index.js` `uuDaiKhach` (món, cỡ, topping bán riêng),
  `client/src/pages/BanHang/tinh.js` (chỉ để hiện trước khi có số máy chủ — mức đọc từ `GET /api/pos/flash` `mon_gia`, chép đúng công thức như `giaLuatB`).
- Mọi cổng "có Giờ vàng" (`percent > 0 && product_keys.length`) đổi thành MỘT vị từ `f.co_giam`: `orders.js:819`, `kh/index.js:183`, `manKhach.js:378`,
  `tinh.js:121` (K4 — 4 chỗ, grep `percent > 0` / `flash.percent` lại trước khi sửa).
- **Tổng giảm Flash** (`orders.js:827`): xem Q2.
- B (bỏ): mỗi chỗ gọi tự tính từ `flash_mon_gia` — 4 bản công thức, lệch nhau là bán sai giá.

### Phần 3 — App: `uu_dai_gv_sap` + `/gio-vang gia_mon[]`
- `/menu`: mỗi món (và mỗi `co[]` — cùng hàm, để App hiện đúng giá cỡ L) thêm `uu_dai_gv_sap: { gia, pt, bat_dau } | null`. Có giá trị khi: Giờ vàng
  bật + `co_giam` + CHƯA chạy + giờ bắt đầu của khung hôm nay còn ở phía trước (`khungHangNgay(bayGio).mo > bayGio` — đúng cả khung qua nửa đêm) + món có
  mức + `chonGioVang` (khách thường, đợt hôm nay của kênh App) chọn Giờ vàng. `gia` = giá Giờ vàng khách thường; `pt` = % so với giá của chính món / cỡ
  (cùng cách làm tròn `uu_dai.pt`); `bat_dau` = `YYYY-MM-DDTHH:mm:ss` (cùng dạng `/gio-vang bat_dau`). Đang chạy / đã qua giờ hôm nay → `null`
  (`uu_dai` lo phần đang chạy như cũ).
- `/gio-vang`: thêm `gia_mon[] { ma, pt, gia }` (giá cỡ Thường) cho mọi món có mức; `phan_tram` xem Q1. Không xoá / đổi tên trường.
- `HOP_DONG_API_KH.md`: bảng cửa + khối JSON `tra` + ghi chú v62 + nhật ký, `PHIEN_BAN` 61 → 62; `cong_cu/thu_HOPDONG_KH.js` canh.

### Phần 4 — Màn Cài đặt › Khuyến mãi › Giờ vàng
- **B (chọn):** tách màn ra `client/src/pages/CaiDat/GioVang.jsx` (khuôn `DotGiam.jsx`, gọi máy chủ qua `utils/api.js`) + phép tính thuần
  `client/src/pages/CaiDat/gioVangTinh.js` (đọc mức, "áp cùng một %", dựng thân lưu, kiểm trước khi lưu — có bài thử). `Settings.jsx` (2066 dòng) bỏ
  khối cũ (~−110 dòng). Lý do chọn nhiều dòng hơn A: luật §3 "một màn một file", file đã quá dài; khối mới dài hơn khối cũ.
- A: sửa tại chỗ trong `Settings.jsx` (ít dòng hơn ~60) — bỏ vì làm file 2066 dòng dài thêm.
- Mỗi món (gồm topping có giá) khi tích: chọn "% giảm" hoặc "Giá còn lại" + ô số; hiện giá gạch / giá sau giảm; giá còn lại ≥ giá bán → chữ đỏ "không
  thấp hơn giá bán". Ô "% chung" + nút **"Áp cho các món đã chọn"** (đặt `pt` cho mọi món đang tích); món mới tích mang sẵn % chung. Lưu = một lệnh
  `PUT /settings` với `flash_enabled/start/end/percent/product_keys/mon_gia` (% chung lưu vào `flash_percent`).
- `nhatKyCaiDat.js`: tên đời thường `flash_mon_gia: 'mức giảm từng món'`.
- `(cd client && npm run build)` → `client/dist/`.

### Phần 5 — Chỗ hiện "% Giờ vàng" (Q1)
`/gio-vang phan_tram`, dải quảng cáo App (`kh/index.js:274` "⏰ Giờ vàng: giảm X% đến …"), màn khách (`manKhach.js:383` → `TrangRanh.jsx:60`
"Giờ vàng — giảm X%"), tin tự báo `{phan_tram}` (`thong_bao/luat/gioVang.js:13`).

### Phần 6 — Thư App KH
`viec/GIOVANG-1/TRA_LOI_POS_GIOVANG1.md`: tên trường `uu_dai_gv_sap` (món + `co[]`), `gia_mon[]`, ví dụ JSON trước giờ / đang chạy / hết hàng (`con_hang:
false` → "Đã bán hết"), luật `null`; iPhone bọc web nên tự nhận.

## 3. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần xác nhận)
- **Q1 — "Giờ vàng giảm X%" khi mỗi món một mức.** Đề xuất: X = **% giảm CAO NHẤT** trong các món (món "giá còn lại" tính % so với giá cỡ Thường); các
  món cùng một % → chữ như cũ "giảm X%"; khác nhau → **"giảm đến X%"**. Dải quảng cáo App bị trần 32 ký tự (`HOP_DONG_API_KH.md:677`;
  "⏰ Giờ vàng: giảm đến 50% đến 21:00" = 34) nên dải dùng **"⏰ Giờ vàng: tới −50% đến 21:00"** (30 ký tự) khi các món khác nhau. Màn khách cần thêm
  `client/src/pages/ManKhach/TrangRanh.jsx` vào Phạm vi (1 dòng chữ) — bạn đồng ý thì thêm vào phiếu. Tin tự báo dùng mẫu chữ bạn viết `{phan_tram}`:
  máy chỉ đưa số cao nhất; bạn tự sửa mẫu thành "giảm đến {phan_tram}%" ở Cài đặt › Thông báo khách nếu muốn.
- **Q2 — cách cộng tổng giảm Flash của đơn.** Hôm nay: `làm tròn(tổng tiền món × %)` (`orders.js:827`), còn từng dòng hoá đơn `làm tròn(giá × %)`;
  màn quầy (`tinh.js:131`) đã cộng THEO DÒNG. Đề xuất: máy chủ cộng **theo dòng** (Σ (giá − giá Giờ vàng) × số ly) — tổng khớp đúng các dòng hoá đơn và
  màn quầy, và bắt buộc khi mỗi món một mức. Với giá chẵn trăm đồng (mọi giá hiện nay) hai cách ra CÙNG số; chỉ khác vài đồng khi giá lẻ dưới 100đ.
  Bài thử có ca "dữ liệu cũ: số y như cũ" với giá chẵn trăm.
- **Q4 — phiên thanh toán (payOS / đơn App) qua mốc Giờ vàng.** Hiện nay lúc chốt phiên, Giờ vàng xét theo giờ CHỐT (`orders.js:818` `getNow`), còn đợt
  giảm xét theo giờ TẠO phiên (`orders.js:809` `phien.taoLuc`, truyền từ `giuCho.js:196`). Khách đặt 18:59 trả 19:01 thì giá lúc chốt khác giá đã báo.
  Có App hiện giá trước giờ thì chuyện này gặp nhiều hơn. Đề xuất: Giờ vàng xét theo giờ TẠO phiên như đợt (giá khách thấy lúc đặt là giá chốt) — thêm
  ca C30. Bạn không đồng ý thì giữ như cũ, máy chỉ ghi Phát hiện.
- **Q3 — `uu_dai_gv_sap` cho từng cỡ.** Đề xuất: có cả ở `co[]` (như `co[].uu_dai` v56) để App hiện đúng "sắp" của cỡ L; phiếu chỉ ghi ở món.

(Luật an toàn máy tự chọn, ghi để bạn biết — LUAT §6.6: dòng có giá sau Giờ vàng ≤ 0đ, hoặc "giá còn lại" không thấp hơn giá bán hiện tại → dòng đó
không giảm, đơn không bị coi là "dính Giờ vàng" (khách vẫn có hạng, điểm).)

## 3b. Soát kế hoạch (agent phụ chỉ đọc, 18.12)
Đã sửa theo soát: số dòng `giaHang.js` (trích sai 128–132 → 34–38); chữ dải quảng cáo vượt 32 ký tự (Q1); thêm ca C4b, C11b, C27–C30, topping ở C5;
thêm Q4 (phiên qua mốc giờ). Giữ: tách màn (Phần 4 — luật §3), tính `tru` trong `readFlashState` (lý do ở Phần 2). Không thấy chỗ tự tính giá Giờ vàng
nào khác; `hoaDon.js`, `diemThat.js`, `tienDaTra.js`, `nhanDiem.js`, `donApp.js` chỉ đọc `flash_*` đã ghi.

## 4. Ca thử ↔ nghiệm thu — `cong_cu/thu_GIOVANG1.js` (khuôn `thu_GIAMDOT1.js`: `database.js` thật + libsql kho TẠM, giờ giả, SX giả)
Số tính TAY trong tên ca. Món thử: A 30.000 · B 30.000 (cỡ Lớn 35.000) · C 27.000 · topping T 7.000 (bán riêng 9.000). Hạng Vàng 10 %.

| NT | Ca | Mong đợi (số tay) |
|---|---|---|
| 1 | C1 lưu `flash_mon_gia` hợp lệ (A pt 20, B gia 25.000) → `GET /flash` | 200; `mon_gia.A = {pt:20}`, `mon_gia.B = {gia:25000, tru:5000}` |
| 1 | C2 lưu sai — mỗi vế một ca: pt 0 · pt 91 · pt 1,5 · gia 0 · gia −1 · gia 1,5 · có cả pt lẫn gia · không phải đối tượng · khoá không dạng `a_b` | 400 `CAI_DAT_KHONG_HOP_LE`, khoá cũ còn nguyên |
| 1 | C3 ngay trên / dưới ngưỡng: pt 1 và 90 qua; gia 1 qua | 200 |
| 1 | C4 dữ liệu cũ: không có `flash_mon_gia`, `flash_percent` 20, A + C trong danh sách | `mon_gia` A, C = `{pt:20}`; đơn A+C = 24.000 + 21.600, flash_discount 11.400 (y số công thức cũ) |
| 1 | C5 `gioVangTinh.js`: "Áp cho các món đã chọn" 15 % → mọi món tích (gồm topping T) `{pt:15}`, món không tích không đổi; món mới tích mang % chung; thân lưu đúng 6 khoá | so BẰNG |
| 1 | C4b dữ liệu cũ ở App: `/menu` A `uu_dai.gia` 24.000, `/gio-vang` `phan_tram` 20, `gia_mon` mọi món `pt` 20 | như cũ |
| 2 | C6 quầy `tinh-thu` + `POST /orders`: A → 24.000 (flash_unit_price 24.000, flash_discount 6.000) | đúng |
| 2 | C7 B Thường → 25.000; B cỡ Lớn → 30.000 (giữ chênh 5.000) | đúng |
| 2 | C8 khách hạng Vàng mua A trong Giờ vàng → 24.000, `tier_discount` 0 | không cộng hạng |
| 2 | C9 đợt 15 % trùng: A GV 24.000 < đợt 25.500 → 24.000; B giá còn lại 28.000 > đợt 25.500 → 25.500, đơn không dính Flash | lấy giá thấp hơn |
| 2 | C10 đơn trộn A (pt) + B (gia) + topping T trong ly (pt 20 → 5.600) | flash_discount = Σ dòng = 6.000 + 5.000 + 1.400 |
| 2 | C11 App: `/menu` A `uu_dai.gia` 24.000; B `co[1].uu_dai.gia` 30.000; `/gio/bao-gia` = số `tinh-thu` | khớp đơn |
| 2 | C11b App đặt đơn THẬT (`datDon` → phiên → chốt, `giuCho.js:91,193`) món A trong Giờ vàng | đơn ghi 24.000, flash_discount 6.000 |
| 2 | C12 quầy gửi `unit_price` 1 → máy chủ tính 24.000 ; App gửi giỏ kèm `don_gia` 1 → báo giá / đơn vẫn 24.000 (thân gửi `taoDon` do `server/utils/donApp.js` tự dựng từ mã món + số lượng) | không tin số gửi |
| 2 | C13 giá còn lại ≥ giá bán (B gia 30.000) → không giảm, khách hạng Vàng vẫn được hạng | flash_discount 0, tier > 0 |
| 2 | C14 topping bán riêng 9.000, mức gia làm giá ≤ 0 → không giảm dòng đó | flash 0 dòng đó |
| 2 | C15 quầy xem trước `client/src/pages/BanHang/tinh.js` với `mon_gia` = số máy chủ C6/C7/C10 | so BẰNG |
| 2 | C16 hai người cùng bấm: hai `PUT /settings` song song (một đổi danh sách, một đổi `mon_gia`) → mọi món còn trong danh sách đều có giá đúng (mức riêng hoặc % chung); hai đơn A song song cùng 24.000 | không món nào bán sai giá |
| 3 | C17 1 phút trước giờ: `/menu` A `uu_dai_gv_sap = {24000, 20, '<ngày>T<giờ>:00'}`, `uu_dai` null; `tinh-thu` chưa giảm | đúng |
| 3 | C18 đúng giờ: `uu_dai_gv_sap` null, `uu_dai.gia` 24.000; đơn giảm | đúng |
| 3 | C19 hết giờ (đúng giờ kết thúc) → cả hai null, đơn không giảm | đúng |
| 3 | C20 `uu_dai_gv_sap` null khi: Giờ vàng tắt · món không trong danh sách · đợt thấp hơn GV · đã qua giờ hôm nay; khung qua nửa đêm (22:00–02:00) lúc 21:59 có, 23:00 null | từng vế một ca |
| 3 | C21 `co[].uu_dai_gv_sap` B Lớn = 30.000 (nếu Q3 đồng ý) | đúng |
| 3 | C22 `/gio-vang gia_mon` = `[{A,20,24000},{B,17,25000}]`; `phan_tram` theo Q1 | đúng |
| 3 | C23 tới giờ món A hết hàng: `con_hang` false, `uu_dai` vẫn có (App hiện "Đã bán hết") | khoá ĐÃ CÓ |
| 3 | C24 `node cong_cu/thu_HOPDONG_KH.js` xanh, `PHIEN_BAN` 62 | hợp đồng khớp code |
| 4 | C25 đơn có Giờ vàng → 0 điểm như cũ; đơn C13 (không giảm) → có điểm; `tienDaTra` dòng = flash_unit_price × số ly | không đổi luật |
| 5 | C26 thư App có đủ `uu_dai_gv_sap`, `gia_mon`, ví dụ JSON | kiểm chuỗi trong file thư |
| 3/Q1 | C27 màn khách (`manKhach.noiDung`): chỉ có mức riêng (không % chung) → `flash.dang_chay` true, `phan_tram` theo Q1 | cổng `co_giam` |
| 3/Q1 | C28 `/quang-cao` dòng `gio_vang`: cùng % → "giảm 20%"; khác → chữ Q1, ≤ 32 ký tự | đúng |
| 3/Q1 | C29 tin tự báo (`luat/gioVang.tinCanGui`): chỉ có mức riêng → có tin, `phan_tram` theo Q1 | đúng |
| 2/Q4 | C30 (nếu Q4 đồng ý) phiên tạo 18:59 (chưa Giờ vàng), chốt 19:01 → giá lúc tạo; tạo 19:30, chốt sau giờ kết thúc → giá Giờ vàng | theo giờ tạo phiên |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** lưu cấu hình cũ chỉ 5 khoá (không gửi `flash_mon_gia`) → 200 · lưu các khoá Cài đặt khác cùng lúc → 200 ·
đơn ngoài Giờ vàng, đơn lấy từ gói (0đ), đơn thẻ / nạp / gift → như cũ · Khôi phục từng khoá `flash_*` từ nhật ký → cấu hình dùng được.

**Đường song song cần canh (K4):** 4 cổng `percent > 0` (Phần 2); 4 chỗ hiện % (Phần 5); `uuDaiKhach` gọi ở món, `co[]`, topping bán riêng; `taoDon`
ở quầy / tinh-thu / payOS / App báo giá + chốt; `readFlashState` ở `thong_bao/mo.js` (chỉ đọc `enabled/end` — không đổi); client `tinh.js` ↔ máy chủ.

**Đột biến** (`viec/GIOVANG-1/dot_bien.py`, mỗi đột biến chỉ phá một vế): `BV-MUC-RIENG` (bỏ đọc `flash_mon_gia`) · `VS-CO-GIA-CUNG` (giá còn lại
áp nguyên cho mọi cỡ) · `VS-CONG-HANG` (Giờ vàng cộng hạng) · `VS-BO-SO-DOT` (luôn lấy Giờ vàng dù đợt thấp hơn) · `VS-TIN-MAN` (dùng `unit_price` gửi lên) ·
`BV-KIEM-LUU` (bỏ cổng lưu) · `VS-NOI-PT` (cổng lưu nhận 91) · `VS-GIA-BANG-GOC` (giá còn lại ≥ giá bán vẫn tính dính Flash) · `BV-SAP` (bỏ
`uu_dai_gv_sap`) · `VS-SAP-CA-NGAY` (còn hiện sau giờ kết thúc) · `VS-SAP-NUA-DEM` (so giờ chuỗi không theo khung) · `BV-CO-GIAM` (cổng cũ
`percent > 0` ở một chỗ) · `VS-TONG-GOP` (tổng giảm theo công thức gộp) · `VS-QUAY-PT-CHUNG` (`tinh.js` dùng % chung) · `BV-AP-PT` (nút áp % chỉ đổi
món đầu). Nếu Q4 đồng ý: thêm `BV-PHIEN-TAO` (Giờ vàng lúc chốt lại đọc giờ chốt). Có đối chứng (bản không đột biến xanh), chạy được TỪNG TÊN.

## 5. File + ngân sách (ước lượng dòng đổi)
| File | ± dòng |
|---|---|
| `server/utils/flashState.js` | +35 |
| `server/utils/giaHang.js` | +10 |
| `server/routes/orders.js` | ~12 đổi |
| `server/routes/kh/index.js` | +25 |
| `server/routes/settings.js` | +12 |
| `server/utils/manKhach.js`, `server/thong_bao/luat/gioVang.js`, `server/utils/nhatKyCaiDat.js` | +4 |
| `client/src/pages/BanHang/tinh.js` | ~6 đổi |
| `client/src/pages/CaiDat/GioVang.jsx` + `gioVangTinh.js` (mới) / `Settings.jsx` | +200 / −110 |
| `HOP_DONG_API_KH.md` | +25 |
| `cong_cu/thu_GIOVANG1.js` | +330 |
| `viec/GIOVANG-1/*` (thư App, đột biến) | ngoài ngân sách code |
| **Tổng** | ~660 dòng thêm (trong ngân sách "Vừa ~700") + `client/dist/` build |

Không đổi cấu trúc DB (khoá `pos_settings` mới, không bước `nang_cap`). Không thư viện mới. Soát bảo mật: có (bước 8b).
