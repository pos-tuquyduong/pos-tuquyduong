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
3. **Tờ in phiếu kho (A4):** 2 ô `☐` ở dòng "tổng cần lấy" (XemPhieu.jsx:74, :176), chữ "Thực ra: ________" và `inPhieuKho.css` giữ nguyên. Soát vòng 1 bắt thêm: `.kho-muc` / `.kho-mon` là lớp CHUNG, cũng nằm trong khối in (`.kho-in` ở XemPhieu.jsx:229) → đã tách: kiểu đẹp chỉ trong `@media screen` (kho.css), phần in giữ như cũ; có ca A4c + đột biến. Soát lần 2 bắt thêm: A4c lúc đầu chỉ đọc `border-top` (xanh oan khi dời `border-top-style: dashed` ra ngoài `@media screen`) và màu viền `.kho-mon` in đổi từ `#e2e8f0` sang `--vien` → A4c nay đọc mọi thuộc tính viền, viền in dùng `var(--gray-200)` (`#E7E5E4`, gần như trùng `#e2e8f0` cũ — đổi không nhìn thấy được, vì kho.css không còn hex); thêm 2 đột biến.
4. Mũi tên `←` `→` `↑` `↓` còn ở nút Quay lại / Lên / Xuống: không phải emoji → không đổi; bài thử không tính chúng.
5. Còn emoji ngoài phạm vi phiếu (để GIAO-DIEN-4c): Settings.jsx, CaiDat/**, Customers.jsx, GiaoHang/**, các file in — chưa quét số dòng. Trong Reports.jsx:22 còn 1 chuỗi "🔒" trong CHÚ THÍCH (trích chữ của Settings, không phải mã).
6. `cong_cu/gia_lap/*` không nằm trong Phạm vi `cong_cu/thu_*.js`; không phải sửa chúng.
7. `Layout.jsx` có thêm `⏳` ở dải "việc kho chờ gửi" (ngoài danh sách phiếu nhưng trong Phạm vi) → đã đổi sang icon Clock. `tenVaiTro` được `export` từ Layout.jsx để bài thử dựng thật (chỉ ảnh hưởng nóng-tải lúc dev).
8. Ngoài Phạm vi, nghi ngờ do soát độc lập nêu: `client/public/manifest.json:10-11` còn `theme_color` / `background_color` = `#B91C1C` (Android cài PWA có thể vẫn đỏ, khác `theme-color` meta đã đổi sang kem). Chưa sửa (file ngoài Phạm vi).
9. Còn vài mã màu hex nằm TRONG JSX của Kho (không phải kho.css): NhanHang.jsx:89, :100 (`#e2e8f0`), SanPham.jsx:48 (`#f1f5f9`) — có từ trước, bài thử A3a chỉ quét kho.css. `.kho-tab.on` dùng `rgba(185,28,28,0.28)` (đỏ quen thuộc của nút chính) — bài thử chỉ bắt hex.
10. `.kho-the.kho-am` nay có `box-shadow` nên đè vòng `box-shadow` của `.kho-chon` ở PhaChe.jsx:90 khi một thẻ vừa được chọn vừa vượt tồn: mất vòng đỏ trong, giữ viền đỏ — chỉ thẩm mỹ.
11. Lặp `<><Check className="ic" size="1em" />{' '}</>` hơn 100 chỗ trong 20 file: phiếu cấm thêm component ngoài TieuDeMan → giữ; có thể gom một helper vào TieuDeMan.jsx ở đợt sau.
12. **`viewport-fit=cover` làm đáy iPhone thay đổi (soát lần 2).** `env(safe-area-inset-bottom)` ở `.bottom-nav` (index.css, có từ trước) nay > 0 → thanh đáy cao thêm ~34 px; đã chừa thêm: `.main-content` padding-bottom, `.sales-layout > div.cart-panel` bottom, `.bh` height (ca E1g). Màn khách `.mk{position:fixed;inset:0}` (pages/ManKhach/manKhach.css) và modal fixed khác không chịu padding của body → khi xoay ngang trên iPad có thể chui dưới tai thỏ; file ngoài Phạm vi → để chủ quán / đợt sau.
13. Lệch giữa các lần chạy `--day-du`: có 2 lần `thu_gia_lap` báo "data/ không đổi (pos_thu.db …)" — cả hai lần trùng lúc Stop hook của môi trường chạy bộ kiểm song song (xác nhận: chạy `--day-du` một mình lúc không kết thúc lượt → xanh, lần thứ hai cũng vậy) (hai tiến trình cùng ghi `data/pos_thu.db`); chạy lại một mình: PASS 141 · FAIL 0 (K2: truy nguyên trước khi kết luận).

## Quyết định
- ✓ / ✕ (C1) chọn MỘT cách: icon lucide `Check` / `X` cỡ `1em` lớp `.ic` (index.css), giữ nguyên chữ trên nút. Emoji nằm trong câu / placeholder / `<option>` / `confirm()` → bỏ hẳn.
- DoiSoat: bỏ chấm 🔴🟡🟢; bảng `KET` thành `[chữ, màu]` để vẫn thấy màu (ca C1f).
- Orders `getPaymentIcon` trả icon lucide; nhãn tab và nhãn lọc "Đã TT" thành JSX `<>icon + chữ</>`; `key`, `count` không đổi (ca C1d).
- Biến màu mới ở `:root`: `--vang-nhat --vang-dam --do-nhat --luc --luc-nhat` (giá trị lấy từ mẫu GIAO-DIEN-4); `kho.css` không còn mã hex nào (ca A3a).
- E2: `NoiDungMenu` (Layout.jsx) là MỘT khối dùng cho thanh bên và menu kéo ra; CSS `.sidebar, .mobile-menu` chung; CSS menu trắng cũ đã gỡ (E2g).
- E1: `viewport-fit=cover`, `theme-color #FEF7ED`; `body` chừa `env(safe-area-inset-top / left / right)` ở MỌI bề rộng (máy tính / Android: env = 0); thanh bên fixed lùi theo; `.bh`, `.app-layout`, `.login-container` trừ phần chừa; `.thong-bao-khung` cộng phần chừa. Không `user-scalable=no`.

## Bảng "chỗ vá → đột biến" (viec/GIAO-DIEN-4b/dot_bien.py — 82 đột biến, BẮT 82 · SỐNG 0 · LẠC 0 · HỎNG 0; đối chứng bản chưa đột biến XANH)
Danh sách đầy đủ: `python3 viec/GIAO-DIEN-4b/dot_bien.py --liet-ke`. Theo chỗ vá:
| Chỗ vá | Đột biến |
|---|---|
| Kho/index.jsx TieuDeMan | BV-kho-tieu-de-emoji-lai |
| .kho-tab / .on | BV-tab-on-lai-xanh-ngoc · VS-tab-on-do-ma-roi · BV-tab-nen-trang · VS-tab-dien-thoai-xuong-dong · VS-tab-may-tinh-het-xuong-dong |
| thẻ / nhãn / vạch / tiêu đề khối | BV-kho-chon-lai-xanh · VS-the-bo-10px · BV-the-nen-trang · BV-nhan-ton-het-xanh · VS-nhan-ton-duoi-nguong-do · VS-vach-ton-am-mau-vang · BV-vach-ton-vang-mat · BV-kho-muc-mat-playfair · VS-kho-muc-chu-den · VS-kho-muc-man-hinh-mat-playfair · VS-kho-rai-ma-hex · BV-bo-bien-luc-nhat |
| tờ in phiếu kho không đổi | BV-to-in-kho-muc-doi-mau · BV-to-in-kho-mon-net-dut · VS-to-in-kho-mon-net-dut-ra-ngoai-screen · BV-to-in-kho-mon-mau-kem · VS-kho-xoa-nham-o-in · VS-kho-doi-nham-o-in-sang-icon |
| emoji trong Kho/* | BV-kho-dau-tich-lai · VS-kho-emoji-viet-escape · VS-kho-emoji-canh-bao-lai |
| vai trò (Layout) | BV-vai-tro-lai-tieng-anh · VS-vai-tro-la-thanh-rong · VS-vai-tro-la-thanh-nhan-vien · VS-vai-tro-khong-hasOwn · VS-vai-tro-chua-co-thanh-null · VS-vai-tro-sai-ten |
| hàng nhóm một dòng | BV-chip-nowrap-ngoai-media · BV-chip-het-nowrap · BV-chip-het-vuot-ngang · BV-chip-het-an-thanh-cuon · VS-chip-bo-flex-none · VS-chip-ep-flex-none-ca-may-tinh · VS-sua-nham-chip-hang-ghi-chu · VS-chip-hang-nhom-doi-ten-lop |
| emoji 6 file C + Layout + import icon | BV-orders-bieu-tuong-lai-emoji · VS-orders-emoji-viet-escape · BV-doisoat-chuoi-lai-emoji · VS-doisoat-ket-mat-mau · BV-layout-dong-ho-lai-emoji · BV-donapp-chuong-lai-emoji · VS-reports-quen-import-Check · VS-quen-import-icon-Landmark · VS-chu-nut-bi-doi · VS-loc-don-doi-key · VS-orders-nhanh-cho-thu-mat |
| E1 viewport / safe-area | BV-env-het-du-phong-sidebar · BV-env-het-du-phong-ban-hang · BV-env-het-du-phong-main-content · BV-main-content-quen-env-day · BV-thanh-gio-mini-quen-env-day · BV-ban-hang-quen-tru-env-day · BV-viewport-het-cover · VS-viewport-chan-phong-to · BV-theme-color-lai-do · BV-body-het-chua-thanh-gio · VS-chua-thanh-gio-chi-duoi-768 · BV-body-het-tai-tho-xoay-ngang · BV-sidebar-quen-lui-theo-safe-area · VS-sidebar-lui-quen-tru-chieu-cao · BV-ban-hang-quen-tru-chieu-cao · BV-ban-hang-may-tinh-quen-tru · BV-app-layout-cuon-thua · BV-dang-nhap-cuon-thua · BV-thong-bao-noi-duoi-thanh-gio |
| E2 menu kéo ra | BV-menu-lai-nen-trang · BV-menu-het-chung-khoi-nen · BV-menu-het-may-vang · BV-menu-het-chua-thanh-gio · BV-menu-nut-dang-xuat-het-vien-vang · BV-menu-lai-lop-muc-cu · VS-menu-keo-ra-chep-khoi-jsx · VS-css-menu-trang-con-lai · BV-menu-het-nut-dong · VS-nut-dong-lech-thanh-gio |
| nối vào bộ kiểm | BV-bo-noi-bo-kiem |
Lần chạy đầu có 1 đột biến SỐNG (VS-chip-ep-flex-none-ca-may-tinh: B2c chỉ đọc selector `.bh-hang-tren .bh-tab`, bỏ sót quy tắc gốc `.bh-tab`) → sửa B2c rồi BẮT. Sau mỗi vòng sửa có đột biến HỎNG vì neo CSS đã dời → sửa neo, chạy lại: vòng 1 → 74/74 BẮT; vòng 2 → 82/82 BẮT (đối chứng XANH).

## Dựng chrome (D4) — ảnh lưu cùng thư mục
`kho_viec_*`, `kho_ton_*`, `kho_phache_*`, `banhang_*` ở 390 / 820 / 1280 px (390 px: deviceScaleFactor 2) + `menu_keo_ra_390.png`. Chạy trên `client/dist` thật, API GIẢ (route mock — không có máy chủ / dữ liệu thật). scrollWidth = bề rộng màn ở mọi ảnh (ĐẠT); 390 px: hàng nhóm món cao 46 px, cuộn ngang được; chữ vai trò thanh bên "Chủ quán" ở 390 (menu kéo ra) / 820 / 1280. Không có lỗi trang.

## Kiểm
- `node cong_cu/thu_GIAODIEN4b.js` 61 đạt · 0 hỏng (bản chưa vá: 19 đạt · 42 hỏng); thu_GIAODIEN3 + thu_GIAODIEN4 xanh (nằm trong `npm test`).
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

## Soát độc lập — lần 2 (agent độc lập, sau vòng sửa 1; KHÔNG ĐẠT nhẹ) — đã sửa ở vòng sửa 2, commit `7145ccdd`
LỖI TÌM ĐƯỢC:
1. `thu_GIAODIEN4b.js` A4c xanh oan đúng lỗi (a) cũ: chỉ đọc `border-top`; dời dòng `border-top-style: dashed` ra ngoài `@media screen` vẫn xanh (K3, TACH-GL) → A4c đọc `border-top` + `-style` + `-color` khi in; thêm đột biến VS-to-in-kho-mon-net-dut-ra-ngoai-screen.
2. Viền `.kho-mon` khi in đổi màu (`#e2e8f0` → `--vien`) → viền in dùng `var(--gray-200)`; đột biến BV-to-in-kho-mon-mau-kem.
3. `env()` không có dự phòng (trình duyệt cũ bỏ cả khai báo) → mọi khai báo dùng `env()` có dòng giá trị cũ đứng trước; ca E1f + 3 đột biến.
NGHI NGỜ: đáy iPhone (`env(safe-area-inset-bottom)` > 0 nay làm thanh đáy cao thêm mà `.main-content`, `.cart-panel`, `.bh` chưa trừ) → đã chừa, ca E1g + 3 đột biến; màn khách `.mk{position:fixed;inset:0}` (ngoài Phạm vi) → Phát hiện 12; chữ giờ trắng trên kem (`black-translucent`) → Câu hỏi 1; hex inline Kho, `.kho-am` đè `.kho-chon`, manifest.json → Phát hiện 8–10 (đồng ý mức thẩm mỹ / ngoài Phạm vi); `TonKho.jsx:62` trong ke_hoach.md → sửa thành :61.
Người soát tái hiện: `thu_GIAODIEN4b` 59 → xanh; bản chưa vá 19 đạt · 40 hỏng khớp bang_chung_do.txt; thu_GIAODIEN3 31/0; thu_GIAODIEN4 114/0; `ban_mau_pos/chay_thu.sh` 186/0; 6 đột biến BẮT 6/6; K4 grep emoji: 6 dòng còn lại hợp lệ (5 chú thích + 2 ô ☐ khối in); file Cấm không đổi; mọi file sửa nằm trong Phạm vi. NGHIỆM THU: 16/16 mục có bằng chứng.
CHƯA SOÁT ĐƯỢC: thiết bị thật (chữ thanh giờ, tai thỏ khi xoay ngang, đáy iPhone, tờ in giấy thật, Android PWA); `cong.js chay` và `--day-du` người soát không tái hiện (máy chạy: xem Kiểm).
BÀI HỌC: KHOÁ — ca "tờ in không đổi" phải đọc MỌI thuộc tính của lớp chung khi in + đột biến "dời đúng dòng vá ra ngoài @media" (đã làm: A4c); NGUYÊN TẮC — `viewport-fit=cover` phải rà cả cạnh ĐÁY và `position:fixed`, mọi khai báo `env()` kèm dòng dự phòng, màu chữ status-bar quyết cùng theme-color (xem Bài học).
Vòng soát: 2 lần soát độc lập, 2 vòng sửa (tối đa 3). Lần soát cuối còn nghi ngờ nhẹ — không đụng tiền / điểm / ví, không lộ thông tin: đã sửa, không dừng hỏi (LUAT_XAY_APP §6.5).

## Bài học
KHOÁ (đã làm, nằm trong Phạm vi):
- `thu_GIAODIEN4b` A4c — ca "tờ in không đổi" đọc CSS chung khi in, MỌI thuộc tính viền, có đột biến đưa đúng lỗi cũ trở lại (lỗi: bản vá chỉ đổi thuộc tính vá đang dùng, K3 / TACH-GL). Ca đỏ trước: chạy trên bản có `border-top-style` ngoài `@media screen` (VS-to-in-kho-mon-net-dut-ra-ngoai-screen BẮT).
- `thu_GIAODIEN4b` C1b — quét MỌI `<Xxx className="ic">` phải có import lucide (quên import = build qua, màn trắng); `FILE_KHO` đọc thư mục (file mới không lọt); E1f — mọi `env()` có dòng dự phòng; E1g — đáy iPhone.
- `thu_GOI1` B1g, B2c — chữ trạng thái đã đổi theo thiết kế (LUAT §6.8): bản mới đỏ trên gốc.
NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md` — ngoài Phạm vi, chat soát duyệt):
- K1: phiếu cũng là hồ sơ — phiếu ghi sai tên lớp (`.bh-chip-hang` thay `.bh-hang-tren`) làm lộ việc "chép lớp theo phiếu" sẽ hỏng chip trong cửa sổ nhỏ. Dấu hiệu: tên lớp / hàm trong phiếu chưa grep. Chặn: grep nơi dùng trước khi sửa theo tên trong phiếu; bài thử khoá cả lớp KHÔNG được đổi.
- K4 / K5 (mới — gợi ý K9): thêm `viewport-fit=cover` phải xử lý đủ 4 cạnh `safe-area-inset-*`, mọi bề rộng (iPad, xoay ngang), cạnh đáy (thanh Home), các lớp `position:fixed`, mọi khai báo `env()` kèm dòng dự phòng, và quyết cả màu chữ thanh trạng thái cùng `theme-color`. Đã gây: lần soát 1 bắt trên / trái / phải, lần soát 2 bắt đáy + dự phòng.
- K4: lớp CSS dùng chung cho màn hình lẫn khối in — kiểu mới đặt trong `@media screen`; bài thử đọc cả hai.
BỎ (một lần): kho nông làm hai bài đỏ (`git fetch --unshallow`); `thu_gia_lap` đỏ oan hai lần do Stop hook chạy bộ kiểm song song (ghi Phát hiện 13); người gác chặn `git merge` / `git pull --rebase` khi phiếu bị bổ sung giữa phiên (việc của chủ quán).
Dọn: không có lời dặn nào của `KHUON_LOI.md` / `CLAUDE.md` được phép kiểm làm thay trong việc này (K1 phép cổng A…: chưa đủ căn cứ) — không đề xuất xoá.

## Báo cáo 7 mục (CLAUDE.md §7)
```
VIỆC:        GIAO-DIEN-4b — Làm đẹp đợt 1b: Kho theo mẫu, vai trò tiếng Việt, chip nhóm một hàng trên điện thoại, bỏ emoji ở các màn hay dùng (+ bổ sung E 29.11: dải mờ iPhone, menu kéo ra sơn mài)
ĐÃ SỬA:      client/src/pages/Kho/kho.css (biến màu, chip đỏ, thẻ giấy, nhãn / vạch tồn, @media screen cho tiêu đề; tờ in giữ) · Kho/*.jsx (index.jsx TieuDeMan; ✓ ✕ ⚠ 🛒 📄 📷 → icon lucide) · components/Layout.jsx (TEN_VAI_TRO + tenVaiTro; NoiDungMenu dùng chung thanh bên + menu kéo ra; Clock) · index.css (biến --vang-nhat … --luc-nhat, .ic, khối .sidebar, .mobile-menu chung, safe-area ở body / sidebar / app-layout / login / thông báo / main-content / cart-panel) · BanHang/banHang.css (.bh-hang-tren một hàng ≤ 768; .bh trừ safe-area) · Orders / Reports / DonApp / DoiSoat / ViKhach / SoSach (emoji → icon / chữ) · client/index.html (viewport-fit=cover, theme-color kem) · client/dist (build) · cong_cu/thu_GOI1.js (B1g, B2c) · kiem_tra_truoc_khi_giao.js (+1 dòng nối bài mới)
BÀI THỬ:     cong_cu/thu_GIAODIEN4b.js (mới, 61 ca): chạy trên bản chưa vá (3bf5df5) → ĐỎ 42 ca (A1a, A2b, A2c, A3c, A4a, B1a–B1e, B2a, B2d, C1a, E1a, E1c–E1g, E2a–E2h …); sau khi vá → XANH 61/61. thu_GOI1 (sửa) bản mới đỏ 2 ca (B1g, B2c) trên gốc, 115/115 sau vá. Đột biến 82/82 BẮT (đối chứng XANH). thu_GIAODIEN3 + thu_GIAODIEN4 xanh; ban_mau_pos/chay_thu.sh 186/0; --day-du PASS 141 · FAIL 0.
ĐÃ RÀ K4:    grep emoji / ✓ ✕ ⚠ ⏳ ☐ (U+1F000–1FAFF, 2300–23FF, 2600–27BF, 2B00–2BFF, FE0F) trong 6 file C + Layout + Kho/* → còn 7 dòng: 5 chú thích + 2 ô ☐ khối in (giữ theo A4); `grep "'Owner'|'Manager'|'Staff'" client/src` → 0; `grep "#0f766e|#f0fdfa"` kho.css → 0, hex kho.css → 0; `.mobile-menu-(header|user|item|logout|nav)` → 0; `.bh-chip-hang` (5 chỗ dùng) giữ nguyên.
CHƯA KIỂM:   iPhone / iPad thật (dải thanh giờ không mờ, chữ giờ / pin trắng-trên-kem?, tai thỏ khi xoay ngang, đáy thanh Home, cuộn thừa); Android PWA (manifest.json còn đỏ); in thử tờ phiếu kho trên giấy (chỉ đọc CSS, ca A4c); ảnh D4 dùng API giả; màn khách `.mk` và modal fixed khi xoay ngang; push: nhánh chưa gộp commit 3a731766 nên CHƯA đẩy được.
GIT:         ccf8dc5f GIAO-DIEN-4b: trạng thái — soát lần 2, bài học, báo cáo 7 mục (61 ca, 82 đột biến)
             7145ccdd GIAO-DIEN-4b: vòng sửa 2 theo soát lần 2 … (+ build dist)   [chưa push — xem phần đầu: thiếu commit 3a731766]
BÀI HỌC:     KHOÁ 4 (A4c đọc mọi thuộc tính viền · C1b quét mọi icon · E1f dự phòng env() · E1g đáy iPhone) · NGUYÊN TẮC 3 (đề xuất: K1 phiếu sai tên lớp · K9 viewport-fit=cover đủ 4 cạnh + dự phòng · K4 CSS chung màn hình / khối in) · BỎ 3 — chi tiết ở ## Bài học.
```

## Cổng chạy (bước 11.4)
✓ CỔNG CHẠY ĐẠT
(Lần chạy trước báo `✗ [A16]` vì `bang_chung_do.txt` lúc đó chưa commit số 61 — đã commit và chạy lại: ĐẠT. `node tu_chay/cong.js chay . 3bf5df5^ HEAD viec/GIAO-DIEN-4b`.)

HEAD ĐÃ KIỂM: ccf8dc5f

## Chat bàn 43 (29.11)
- Máy không đẩy được vì commit phiếu 3a731766 của chat trên nhánh từ xa → chat lùi nhánh về 3bf5df57, máy đẩy 92c81d2f, chat thêm lại phần phiếu mục E (929a4520).
- Ghép viec/MATKHAU-1 (PR #114, b4088bc9) vào nhánh (e165f2a1): xung đột `kiem_tra_truoc_khi_giao.js` (giữ cả thu_GIAODIEN4b + thu_MATKHAU1) và `client/dist` (build lại).
- `--day-du` máy chat ở e165f2a1: PASS 141 · FAIL 1 (thu_NDAPI1 — đỏ y hệt trên main, môi trường hộp cát) · CẢNH BÁO 1.
- Gộp #114 TRƯỚC PR này.

HEAD ĐÃ KIỂM: e165f2a1
