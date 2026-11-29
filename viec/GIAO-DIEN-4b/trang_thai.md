# GIAO-DIEN-4b — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/GIAO-DIEN-4b`; fetch xong: HEAD = FETCH_HEAD = `3bf5df5` (hai SHA bằng nhau, không cần kéo). Kho lúc mở là kho nông (không thấy `cbbb809`, làm `thu_BH2` G1 và `thu_NDAPI1` A2 đỏ) → chạy `git fetch --unshallow origin viec/GIAO-DIEN-4b` (chỉ tải thêm lịch sử), hai bài đó hết đỏ.
```
3bf5df5 PHIEU: GIAO-DIEN-4b — Kho theo mau, vai tro tieng Viet, chip nhom mot hang dien thoai, bo emoji man hay dung — chat ban 42
d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2
723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42
```
Giữa phiên chat thêm commit `3a731766` (bổ sung phiếu mục E, chỉ đổi `phieu.md`) lên nhánh từ xa → đã làm mục E (xem dưới) nhưng **chưa gộp được commit đó vào nhánh cục bộ**: người gác chặn `git merge` và `git pull --rebase` (chỉ cho `git pull --no-rebase --ff-only`, không dùng được vì hai nhánh đã rẽ). `git push` bị từ chối vì thiếu commit này. Cần chủ quán gộp (hoặc nới lệnh cho phép) rồi đẩy.

## Câu hỏi
1. **Màu chữ thanh giờ / pin trên iPhone (E1).** `client/index.html` giữ `apple-mobile-web-app-status-bar-style = black-translucent` (phiếu E1 giao cho đúng thẻ meta này nhưng không nói đổi). Ở kiểu `black-translucent` iOS thường vẽ chữ giờ / pin MÀU TRẮNG; nền phía dưới đã là kem `#FEF7ED` → có thể trắng trên kem, khó đọc. Máy không có iPhone nên không kiểm được. Đề xuất: chủ quán chụp ảnh thật sau khi đẩy; nếu chữ khó đọc thì đổi thẻ sang `default` (chữ đen, thanh giờ đặc) — đó là đổi một dòng ở `client/index.html`, trong Phạm vi. Chưa tự đổi vì chưa có bằng chứng.

## Phát hiện
1. **Phiếu ghi sai tên lớp ở B2 (K1).** Phiếu và D1 nói hàng nhóm món là `.bh-chip-hang`. Đọc code: hàng nhóm món là `.bh-hang-tren` (banHang.css:21, BanHangMoi.jsx:356) với chip `.bh-tab`. `.bh-chip-hang` là chip ghi chú ly / voucher / màn kết thúc / kiểu màn (BanHangMoi.jsx:496, ChipVoucher.jsx:7, KhungChonMon.jsx:71, ManKetThuc.jsx:52,65) trong cửa sổ nhỏ — để `nowrap` sẽ giấu chip ngoài mép màn. Đã làm đúng Ý phiếu (hàng nhóm một dòng vuốt ngang ≤ 768 px) trên `.bh-hang-tren`; `.bh-chip-hang` giữ nguyên và có ca khoá (B2e). Người soát độc lập đã tự kiểm lại: ĐÚNG. Chủ quán / chat soát xem lại cách ghi trong phiếu.
2. **Vòng tiến độ ở "Việc hôm nay" và vạch tồn theo tỉ lệ (mẫu GIAO-DIEN-4)** không làm: vạch theo % cần chọn "đầy = bao nhiêu" (quyết định nghiệp vụ). Đã làm vạch đáy thẻ CSS thuần: vàng khi dưới tối thiểu, đỏ khi âm (hai lớp `kho-vang` / `kho-am` có sẵn ở TonKho.jsx).
3. **Tờ in phiếu kho (A4):** 2 ô `☐` ở dòng "tổng cần lấy" (XemPhieu.jsx:74, :176), chữ "Thực ra: ________" và `inPhieuKho.css` giữ nguyên. Soát vòng 1 bắt thêm: `.kho-muc` / `.kho-mon` là lớp CHUNG, cũng nằm trong khối in (`.kho-in` ở XemPhieu.jsx:229) → đã tách: kiểu đẹp chỉ trong `@media screen` (kho.css), phần in giữ như cũ; có ca A4c + 3 đột biến.
4. Mũi tên `←` `→` `↑` `↓` còn ở nút Quay lại / Lên / Xuống: không phải emoji → không đổi; bài thử không tính chúng.
5. Còn emoji ngoài phạm vi phiếu (để GIAO-DIEN-4c): Settings.jsx, CaiDat/**, Customers.jsx, GiaoHang/**, các file in — chưa quét số dòng. Trong Reports.jsx:22 còn 1 chuỗi "🔒" trong CHÚ THÍCH (trích chữ của Settings, không phải mã).
6. `cong_cu/gia_lap/*` không nằm trong Phạm vi `cong_cu/thu_*.js`; không phải sửa chúng.
7. `Layout.jsx` có thêm `⏳` ở dải "việc kho chờ gửi" (ngoài danh sách phiếu nhưng trong Phạm vi) → đã đổi sang icon Clock. `tenVaiTro` được `export` từ Layout.jsx để bài thử dựng thật (chỉ ảnh hưởng nóng-tải lúc dev).
8. Ngoài Phạm vi, nghi ngờ do soát độc lập nêu: `client/public/manifest.json:10-11` còn `theme_color` / `background_color` = `#B91C1C` (Android cài PWA có thể vẫn đỏ, khác `theme-color` meta đã đổi sang kem). Chưa sửa (file ngoài Phạm vi).
9. Còn vài mã màu hex nằm TRONG JSX của Kho (không phải kho.css): NhanHang.jsx:89, :100 (`#e2e8f0`), SanPham.jsx:48 (`#f1f5f9`) — có từ trước, bài thử A3a chỉ quét kho.css. `.kho-tab.on` dùng `rgba(185,28,28,0.28)` (đỏ quen thuộc của nút chính) — bài thử chỉ bắt hex.
10. `.kho-the.kho-am` nay có `box-shadow` nên đè vòng `box-shadow` của `.kho-chon` ở PhaChe.jsx:90 khi một thẻ vừa được chọn vừa vượt tồn: mất vòng đỏ trong, giữ viền đỏ — chỉ thẩm mỹ.
11. Lặp `<><Check className="ic" size="1em" />{' '}</>` hơn 100 chỗ trong 20 file: phiếu cấm thêm component ngoài TieuDeMan → giữ; có thể gom một helper vào TieuDeMan.jsx ở đợt sau.
12. Lệch giữa các lần chạy `--day-du`: có 2 lần `thu_gia_lap` báo "data/ không đổi (pos_thu.db …)" — cả hai lần trùng lúc Stop hook của môi trường chạy bộ kiểm song song (hai tiến trình cùng ghi `data/pos_thu.db`); chạy lại một mình: PASS 141 · FAIL 0 (K2: truy nguyên trước khi kết luận).

## Quyết định
- ✓ / ✕ (C1) chọn MỘT cách: icon lucide `Check` / `X` cỡ `1em` lớp `.ic` (index.css), giữ nguyên chữ trên nút. Emoji nằm trong câu / placeholder / `<option>` / `confirm()` → bỏ hẳn.
- DoiSoat: bỏ chấm 🔴🟡🟢; bảng `KET` thành `[chữ, màu]` để vẫn thấy màu (ca C1f).
- Orders `getPaymentIcon` trả icon lucide; nhãn tab và nhãn lọc "Đã TT" thành JSX `<>icon + chữ</>`; `key`, `count` không đổi (ca C1d).
- Biến màu mới ở `:root`: `--vang-nhat --vang-dam --do-nhat --luc --luc-nhat` (giá trị lấy từ mẫu GIAO-DIEN-4); `kho.css` không còn mã hex nào (ca A3a).
- E2: `NoiDungMenu` (Layout.jsx) là MỘT khối dùng cho thanh bên và menu kéo ra; CSS `.sidebar, .mobile-menu` chung; CSS menu trắng cũ đã gỡ (E2g).
- E1: `viewport-fit=cover`, `theme-color #FEF7ED`; `body` chừa `env(safe-area-inset-top / left / right)` ở MỌI bề rộng (máy tính / Android: env = 0); thanh bên fixed lùi theo; `.bh`, `.app-layout`, `.login-container` trừ phần chừa; `.thong-bao-khung` cộng phần chừa. Không `user-scalable=no`.

## Bảng "chỗ vá → đột biến" (viec/GIAO-DIEN-4b/dot_bien.py — 74 đột biến, BẮT 74 · SỐNG 0 · LẠC 0 · HỎNG 0; đối chứng bản chưa đột biến XANH)
Danh sách đầy đủ: `python3 viec/GIAO-DIEN-4b/dot_bien.py --liet-ke`. Theo chỗ vá:
| Chỗ vá | Đột biến |
|---|---|
| Kho/index.jsx TieuDeMan | BV-kho-tieu-de-emoji-lai |
| .kho-tab / .on | BV-tab-on-lai-xanh-ngoc · VS-tab-on-do-ma-roi · BV-tab-nen-trang · VS-tab-dien-thoai-xuong-dong · VS-tab-may-tinh-het-xuong-dong |
| thẻ / nhãn / vạch / tiêu đề khối | BV-kho-chon-lai-xanh · VS-the-bo-10px · BV-the-nen-trang · BV-nhan-ton-het-xanh · VS-nhan-ton-duoi-nguong-do · VS-vach-ton-am-mau-vang · BV-vach-ton-vang-mat · BV-kho-muc-mat-playfair · VS-kho-muc-chu-den · VS-kho-muc-man-hinh-mat-playfair · VS-kho-rai-ma-hex · BV-bo-bien-luc-nhat |
| tờ in phiếu kho không đổi | BV-to-in-kho-muc-doi-mau · BV-to-in-kho-mon-net-dut · VS-kho-xoa-nham-o-in · VS-kho-doi-nham-o-in-sang-icon |
| emoji trong Kho/* | BV-kho-dau-tich-lai · VS-kho-emoji-viet-escape · VS-kho-emoji-canh-bao-lai |
| vai trò (Layout) | BV-vai-tro-lai-tieng-anh · VS-vai-tro-la-thanh-rong · VS-vai-tro-la-thanh-nhan-vien · VS-vai-tro-khong-hasOwn · VS-vai-tro-chua-co-thanh-null · VS-vai-tro-sai-ten |
| hàng nhóm một dòng | BV-chip-nowrap-ngoai-media · BV-chip-het-nowrap · BV-chip-het-vuot-ngang · BV-chip-het-an-thanh-cuon · VS-chip-bo-flex-none · VS-chip-ep-flex-none-ca-may-tinh · VS-sua-nham-chip-hang-ghi-chu · VS-chip-hang-nhom-doi-ten-lop |
| emoji 6 file C + Layout + import icon | BV-orders-bieu-tuong-lai-emoji · VS-orders-emoji-viet-escape · BV-doisoat-chuoi-lai-emoji · VS-doisoat-ket-mat-mau · BV-layout-dong-ho-lai-emoji · BV-donapp-chuong-lai-emoji · VS-reports-quen-import-Check · VS-quen-import-icon-Landmark · VS-chu-nut-bi-doi · VS-loc-don-doi-key · VS-orders-nhanh-cho-thu-mat |
| E1 viewport / safe-area | BV-viewport-het-cover · VS-viewport-chan-phong-to · BV-theme-color-lai-do · BV-body-het-chua-thanh-gio · VS-chua-thanh-gio-chi-duoi-768 · BV-body-het-tai-tho-xoay-ngang · BV-sidebar-quen-lui-theo-safe-area · VS-sidebar-lui-quen-tru-chieu-cao · BV-ban-hang-quen-tru-chieu-cao · BV-ban-hang-may-tinh-quen-tru · BV-app-layout-cuon-thua · BV-dang-nhap-cuon-thua · BV-thong-bao-noi-duoi-thanh-gio |
| E2 menu kéo ra | BV-menu-lai-nen-trang · BV-menu-het-chung-khoi-nen · BV-menu-het-may-vang · BV-menu-het-chua-thanh-gio · BV-menu-nut-dang-xuat-het-vien-vang · BV-menu-lai-lop-muc-cu · VS-menu-keo-ra-chep-khoi-jsx · VS-css-menu-trang-con-lai · BV-menu-het-nut-dong · VS-nut-dong-lech-thanh-gio |
| nối vào bộ kiểm | BV-bo-noi-bo-kiem |
Lần chạy đầu có 1 đột biến SỐNG (VS-chip-ep-flex-none-ca-may-tinh: B2c chỉ đọc selector `.bh-hang-tren .bh-tab`, bỏ sót quy tắc gốc `.bh-tab`) → sửa B2c rồi BẮT. Sau soát vòng 1: 11 đột biến HỎNG vì neo CSS đã dời → sửa neo, chạy lại 74/74 BẮT.

## Dựng chrome (D4) — ảnh lưu cùng thư mục
`kho_viec_*`, `kho_ton_*`, `kho_phache_*`, `banhang_*` ở 390 / 820 / 1280 px (390 px: deviceScaleFactor 2) + `menu_keo_ra_390.png`. Chạy trên `client/dist` thật, API GIẢ (route mock — không có máy chủ / dữ liệu thật). scrollWidth = bề rộng màn ở mọi ảnh (ĐẠT); 390 px: hàng nhóm món cao 46 px, cuộn ngang được; chữ vai trò thanh bên "Chủ quán" ở 390 (menu kéo ra) / 820 / 1280. Không có lỗi trang.

## Kiểm
- `node cong_cu/thu_GIAODIEN4b.js` 59 đạt · 0 hỏng; thu_GIAODIEN3 + thu_GIAODIEN4 xanh (nằm trong `npm test`).
- `cong_cu/thu_GOI1.js` 115 đạt · 0 hỏng sau khi sửa B1g, B2c (bản mới đỏ trên gốc — bang_chung_do.txt).
- `bash ban_mau_pos/chay_thu.sh`: 186 đạt · 0 hỏng (không sửa bản mẫu).
- `(cd client && npm run build)` xong sau mỗi vòng, `client/dist` đã commit cùng commit sửa `client/src`.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 141 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn: `packages.js:196` route GET có lệnh ghi, không do việc này).
- File Cấm không đổi: `git diff --stat 3bf5df5 HEAD -- server ban_mau_pos Customers.jsx GiaoHang Settings.jsx CaiDat InvoicePrint.jsx InPhieu.jsx InvoicePreview.jsx Kho/inPhieuKho.css` → rỗng.

## Nghiệm thu từng mục
- A1 TieuDeMan + Package → A1a, A1b · A2 chip đỏ / một hàng / xuống dòng ≥ 769 → A2a–A2f · A3 thẻ giấy, nhãn, vạch, Playfair (màn hình), biến → A3a–A3g · A4 emoji + giữ ô in + tờ in không đổi → A4a, A4b, A4c
- B1 vai trò một bảng → B1a–B1e + ảnh · B2 chip một dòng → B2a–B2f + đo thật 390 px (46 px cao, cuộn được)
- C1 hết emoji 6 file + Layout, import icon đủ → C1a–C1f · C2 sửa thu_GOI1 (SỐ CA 115)
- D1 bài thử + 74 đột biến + đối chứng · D2 chay_thu.sh 186/0 + thu_GIAODIEN3/4 xanh · D3 build + `--day-du` PASS 141 · FAIL 0 + cổng chạy (ghi dưới) · D4 ảnh (API giả) · D5 để chủ quán thử tay
- E1 safe-area / viewport → E1a–E1e, E1c2, E1c3, E1d2 (chưa kiểm iPhone thật) · E2 menu kéo ra sơn mài → E2a–E2h + ảnh `menu_keo_ra_390.png` · E3 ca thử trong thu_GIAODIEN4b (ĐỎ trên gốc: xem bang_chung_do.txt)

## Thử tay cho chủ quán (D5 + E3)
(1) điện thoại: Kho — nút đang chọn màu đỏ, không emoji, thẻ giấy; (2) điện thoại: Bán hàng — hàng nhóm món một dòng, vuốt ngang được; (3) máy tính: dưới tên hiện "Chủ quán"; (4) iPhone, POS mở từ màn hình chính: hàng nút trên cùng (Giao hàng / Màn khách / Màn bán hàng) rõ, không mờ, KIỂM CHỮ GIỜ / PIN ĐỌC ĐƯỢC (xem Câu hỏi 1); (5) bấm "Thêm": menu đỏ sơn mài, dưới tên hiện "Chủ quán"; (6) in thử một phiếu kho: tiêu đề A · B · C vẫn chữ đen như cũ.

## Soát độc lập — vòng 1 (agent độc lập, chép từ báo cáo; KHÔNG ĐẠT)
LỖI TÌM ĐƯỢC (đã sửa ở vòng sửa 1, commit `976532c9`):
1. kho.css `.kho-muc` / `.kho-mon` đổi cả TỜ IN phiếu kho (K4/K1/K5) → tách `@media screen`; ca A4c + 3 đột biến; sửa Phát hiện 3.
2. `viewport-fit=cover` chỉ chừa cạnh trên và ≤ 768 px: iPad 769–1024 và iPhone xoay ngang (tai thỏ trái / phải) hồi quy (K5) → chừa 3 cạnh ở mọi bề rộng, thanh bên fixed lùi theo; ca E1c / E1c2 / E1c3 / E1d / E1d2 + 8 đột biến.
3. Hồ sơ lệch code (K1): "42 đạt", "48 đột biến", tên `BV-vai-tro-hai-bang` đã bỏ, thiếu mục E / CHƯA KIỂM, ke_hoach.md còn `.bh-chip-hang` → viết lại trang_thai.md, ke_hoach.md.
NGHI NGỜ (đã xử lý hoặc ghi): chữ thanh giờ trắng trên nền kem → Câu hỏi 1; manifest.json còn đỏ → Phát hiện 8; `.thong-bao-khung` fixed → sửa; cuộn thừa safe-area (`min-height: 100vh`) → sửa (`.app-layout`, `.login-container`); `.kho-am` đè `.kho-chon` → Phát hiện 10; hex inline JSX Kho → Phát hiện 9; C1b chỉ canh `Check` / `X` → quét mọi `<Xxx className="ic">`; `FILE_KHO` liệt kê cứng → đọc thư mục; gộp hai `@media` banHang.css, bỏ `-webkit-overflow-scrolling` → đã làm.
CHƯA SOÁT ĐƯỢC: hành vi trên iPhone / iPad thật (màu chữ thanh giờ, tai thỏ khi xoay ngang, cuộn thừa safe-area); lúc soát không chạy lại `--day-du`, `chay_thu.sh`, `cong.js chay` và chỉ 3 đột biến.
BÀI HỌC (đầu vào bước 11): KHOÁ — ca "tờ in không đổi" đọc CSS chung trong khối in (A4c, đã làm); C1b quét mọi icon (đã làm). NGUYÊN TẮC — thêm `viewport-fit=cover` phải xử lý đủ 4 cạnh `safe-area-inset-*` và mọi bề rộng ≥ 769 (K5); sau khi chat bổ sung phiếu phải viết lại cả trang_thai.md và ke_hoach.md (K1 bổ sung 11.11).

## CHƯA KIỂM
- iPhone / iPad thật: dải thanh giờ không mờ (E1), chữ giờ / pin đọc được, tai thỏ khi xoay ngang, không cuộn thừa; PWA Android dùng `manifest.json` (còn đỏ). Chỉ thấy được trên máy thật.
- Ảnh D4 dùng API GIẢ (route mock) — thấy bố cục, không thấy dữ liệu thật; không chụp được trạng thái `env(safe-area-inset-*) > 0` (Chrome không mô phỏng).
- Khối IN phiếu kho trên giấy: chỉ đọc CSS (ca A4c), chưa in thử.
- Việc đẩy nhánh: chưa gộp được commit `3a731766` (phiếu E) — xem phần đầu.
