# DT-DINH-1 — kế hoạch

Phiếu không chờ duyệt kế hoạch → làm thẳng. Nguồn sự thật: code đọc ở lượt này (HEAD 4a08dbc).

## Đã đọc (K1)
- `client/index.html:12` theme-color #FEF7ED · `:20` status-bar-style black-translucent (KHÔNG đổi).
- `client/src/index.css:46` `--kem: #fef7ed` · `:76-79` `body { padding-top: env(safe-area-inset-top) … }` (giữ nguyên).
- z-index hiện có trong index.css: nội dung 0–10 · giỏ hàng điện thoại `.sales-layout > div.cart-panel` 100 · `.modal-overlay` 1000 ·
  `.bottom-nav` 1000 · `.mobile-menu-overlay` 2000 (số dòng ở commit 4a08dbc đã trôi sau bản vá — tìm lại bằng grep `z-index` trong index.css) · `.thanh-luu` 9000 · `.hoi-pin-nen` 9500 · `.thong-bao-khung` 10000.
  Hộp thoại nội dòng (JSX): 1000 · 1100 · 1200 · 1300. Thanh trạm in không có z-index (cuộn theo trang).

## Phần 1 — dải che vùng tai thỏ
- **A (chọn):** một luật `body::before` trong `index.css`: fixed, top/left/right 0, height env(safe-area-inset-top), nền var(--kem), content "", pointer-events none,
  z-index **40** (bản đầu ghi 900 — đã đổi, xem dưới). ~12 dòng, 1 file, không đụng React. Rủi ro: ::before của body — body không có `position`/`transform`, nên fixed bám khung nhìn. Máy tính / Android: height 0.
- B: thêm một thẻ `<div className="dai-tai-tho">` ở `Layout.jsx` — phiếu cấm đụng Layout, thêm thành phần React; bỏ.
- **z-index: ĐỔI 900 → 40 sau soát kế hoạch** (agent soát, đã grep kiểm lại): có ba lớp phủ toàn màn z THẤP — `.gh-nen` 50 (giaoHang.css:31) · `.kho-anh-to` 50 (kho.css:73) ·
  `.kho-hop-nen` 60 (kho.css:78) — dải 900 sẽ đè lên lớp phủ tối của chúng. Hai file đó ngoài Phạm vi, nên hạ dải: 40 > mọi thứ trong trang (cao nhất 30: `.bh-cai-dat`
  banHang.css:111) và < mọi lớp phủ toàn màn (thấp nhất 50). Giỏ hàng điện thoại (100) nằm đáy màn, cao ≤ 50vh, không chạm vùng trên → không cần dải đè lên.
- **Màn khách `.mk`** (manKhach.css:2: fixed, inset 0, nền tối, không z-index; gốc duy nhất `ManKhach/index.jsx:43`): dải 40 sẽ đè kem lên nền tối → thêm luật
  `body:has(.mk)::before { display: none }` (một dòng, cùng file). Trình duyệt không hiểu :has thì bỏ luật → dải hiện ở màn khách (xấu, không hỏng).

## Phần 2 — bài thử `cong_cu/thu_DTDINH1.js` (đọc client/dist ĐÃ BUILD, file css do dist/index.html trỏ tới)
| Nghiệm thu | Ca |
|---|---|
| A1 | dải fixed top/left/right 0 + height env(safe-area-inset-top) · nền đặc (không transparent / alpha < 1 / backdrop-filter / filter / opacity) · nền = --kem = theme-color · pointer-events none · content có (pseudo) · không trong @media nào (mọi bề rộng) |
| A2 | z-index > mọi z-index của phần tử trong trang (không fixed) · < MỌI lớp phủ toàn màn (fixed + inset 0, đọc từ CSS) · < .bottom-nav · màn khách .mk có luật ẩn dải |
| A3 | body padding-top env(safe-area-inset-top) vẫn còn (K5: nội dung đầu trang không mất chỗ) · nối vào bộ kiểm |
| A3 đột biến | `viec/DT-DINH-1/dot_bien.py`: BV (bỏ dải · bỏ padding body) và VS (nền rgba .5 · transparent · backdrop-filter · height 0 · thiếu content · thiếu pointer-events · z thấp · z cao · chỉ ở @media · nền #fff) |

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
Máy tính / Android (env() = 0 → dải cao 0, bài thử chấp nhận biểu thức, không đòi giá trị > 0) · bấm xuyên dải (pointer-events none) · hộp thoại / toast / menu kéo
(nằm trên dải) · đầu trang vẫn có chỗ (padding body giữ).

## Đường song song (K4)
`grep "position: fixed"` index.css → .sidebar đã chừa env(...), .thong-bao-khung chừa env(...), lớp phủ phủ cả màn; không còn thanh fixed ở đỉnh nào khác phải chừa.
Ngoài index.css: các `position: 'fixed'` trong JSX đều là lớp phủ hộp thoại (zIndex ≥ 1000) — không đổi.

## Ngân sách
~10 dòng CSS + ~80 dòng bài thử (+ dot_bien.py nằm trong viec/).
