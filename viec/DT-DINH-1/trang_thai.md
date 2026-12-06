# DT-DINH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/DT-DINH-1`; cây sạch lúc mở phiên; `git fetch` → HEAD = FETCH_HEAD = `4a08dbc` (không cần kéo). Kho mở dạng nông (shallow) nên `npm test` lần đầu đỏ 3 phép
"bad revision" (thu_BH2 · thu_SAOLUUDEM1 · thu_NDAPI1) — `git fetch --unshallow origin viec/DT-DINH-1` (chỉ tải lịch sử, không đổi file) rồi xanh.
```
4a08dbc PHIEU: DT-DINH-1 — iPhone: vung tren cung khong mo khi cuon (chat ban 47)
4ee48ad Merge pull request #135 from pos-tuquyduong/viec/DONG-Y-1
d36f52e DONG-Y-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM 7df62ccf
```

## A2 — số z-index và lý do (phiếu đòi ghi ở đây)
Dải `body::before` **z-index 40**. Đọc từ CSS thật: nội dung trong trang cao nhất 30 (`.bh-cai-dat`, banHang.css) · mọi lớp phủ toàn màn thấp nhất 50 (`.gh-nen` giaoHang.css,
`.kho-anh-to` kho.css) và 60 (`.kho-hop-nen`) · hộp thoại `.modal-overlay` / `.bottom-nav` 1000 · menu kéo 2000 · toast 10000. 40 nằm giữa 30 và 50: dải đè nội dung cuộn
nhưng KHÔNG đè lớp phủ tối của hộp thoại nào. Bản kế hoạch đầu ghi 900 — agent soát kế hoạch chỉ ra ba lớp phủ z 50/60 sẽ bị đè (grep xác nhận) → đổi 40 (ke_hoach.md).
Màn khách `.mk` (manKhach.css, fixed toàn màn nền tối, không z-index) → thêm luật `body:has(.mk)::before { display:none }`. Giỏ hàng điện thoại (z 100) nằm đáy màn, cao ≤ 50vh,
không chạm vùng trên. Máy tính / Android: env() = 0 → dải cao 0.

## Bảng chỗ vá → đột biến (cổng A17, A18)
| Chỗ vá | Đột biến |
|---|---|
| `client/src/index.css` luật dải (cả build) | BV-BO-DAI · VS-NEN-RGBA-NUA-TRONG · VS-NEN-TRANSPARENT · VS-NEN-BLUR · VS-NEN-OPACITY-NUA · VS-NEN-TRANG · VS-THEME-COLOR-LECH · VS-CAO-0-CUNG · VS-CAO-THEM-10PX · VS-LECH-TOP-1PX · VS-CHI-O-DIEN-THOAI · VS-THIEU-CONTENT · VS-THIEU-POINTER-EVENTS · VS-TANG-HINH-DISPLAY-NONE · VS-TANG-HINH-VISIBILITY · VS-TANG-HINH-TRANSFORM · VS-TANG-HINH-MARGIN-TOP · VS-TANG-HINH-WIDTH-0 · VS-TANG-HINH-CLIP-PATH · VS-TANG-HINH-MIX-BLEND · VS-TRUNG-CAO-0-IMPORTANT · VS-TRUNG-NEN-TRONG-IMPORTANT · VS-TRUNG-POINTER-IMPORTANT · VS-TRUNG-Z-5-IMPORTANT · VS-CONTENT-NONE · VS-DAI-O-AFTER-KHONG-KHOP-LUAT-AN |
| luật đè / ẩn dải sau lưng | VS-LUAT-DE-SAU-LUNG-DISPLAY-NONE · VS-LUAT-DE-SAU-LUNG-HEIGHT-0 · VS-LUAT-DE-SAU-LUNG-NEN-TRONG-SUOT · VS-LUAT-DE-SAU-LUNG-Z-5 · VS-SUPPORTS-AN-DAI · VS-LAYER-AN-DAI · VS-LONG-AN-DAI · VS-SAO-BEFORE-AN-DAI · VS-BODY-CLASS-AN-DAI · VS-BODY-TRANSFORM · VS-HTML-FILTER · VS-BODY-DISPLAY-NONE-CHI-TRINH-DUYET-BAT · VS-KEM-DINH-NGHIA-LAI-O-ROOT · VS-KEM-DINH-NGHIA-LAI-O-BODY |
| z-index 40 và thứ tự lớp | VS-Z-DUOI-NOI-DUNG · VS-Z-NGANG-NOI-DUNG-30 · VS-Z-KHONG-PHAI-SO · VS-Z-40.0 · VS-Z-4E1 · VS-Z-CALC-NOI-DUNG · VS-Z-NGANG-LOP-PHU-NHO-50 · VS-Z-TREN-LOP-PHU-NHO-55 · VS-Z-900-BAN-DAU · VS-Z-TREN-THANH-DUOI-1000 · VS-LOP-PHU-MOI-BON-CANH-Z-THAP · VS-LOP-PHU-MOI-KHONG-Z · VS-THANH-FIXED-TOP-0-Z-100 · VS-HEADER-STICKY-TOP-0 |
| luật ẩn dải ở màn khách `body:has(.mk)` | BV-BO-LUAT-AN-MAN-KHACH · VS-MK-AN-RONG-QUA · VS-MK-THEM-KHAI-BAO · VS-MAN-KHACH-TRONG-MEDIA · VS-MAN-KHACH-SAI-LOP · VS-MAN-KHACH-KHONG-AN |
| luật cũ phải còn (K5) | BV-BO-PADDING-BODY · VS-PADDING-BODY-VIET-GON-0 · VS-PADDING-HTML-BODY-0 · VS-THANH-TRAI-MAT-CHO |
| build / nguồn / meta / nối bộ kiểm | VS-NGUON-TUT-HAU-SO-VOI-BUILD · VS-BO-VIEWPORT-FIT-COVER · BV-BO-CHAY-BAI-KHOI-BO-KIEM |
| đối chứng NGƯỢC (đổi vô hại → bài phải XANH, K5/K2/K7) | K5-RESET-SAO-BEFORE-AFTER · K5-BODY-AFTER-KHAC-PHAN-TU-GIA · K5-HAU-DUE-CUA-BODY-HOP-LE · K2-HAI-CHAM-BUILD-DOI-KIEU · K7-CO-PLAYWRIGHT-THIEU-CHROMIUM (kiểm trong hàm `khong_chromium`, không nằm trong DOT_BIEN) |

Kết quả: `python3 viec/DT-DINH-1/dot_bien.py` → đối chứng bản chưa đột biến XANH (25 đạt · 0 hỏng), **72/72 ĐÚNG** (67 BẮT + 5 đối chứng ngược xanh). Ba đột biến phiếu đòi (bỏ dải · nền rgba .5 ·
height 0 cứng) = BV-BO-DAI · VS-NEN-RGBA-NUA-TRONG · VS-CAO-0-CUNG, đều BẮT. Bằng chứng đỏ trên gốc `4a08dbc`: bang_chung_do.txt (25 ca, 17 hỏng).

## Soát độc lập (/ra-soat) — ba lần, báo cáo của agent chép lại (rút gọn phần dẫn đường, giữ nguyên kết luận)
**Lần 1 — KHÔNG ĐẠT.** Mã vá đúng; (1) K3: bài thử chỉ xét khai báo CÓ SẴN trong luật dải, 11/19 đột biến "làm dải tàng hình" (display:none, visibility, transform, margin âm, width 0, clip-path,
mix-blend, luật `body:before{…}` đặt sau lưng, `body:has(div):before{display:none}` ẩn rộng…) SỐNG; (2) thiếu trang_thai.md (K1/K6); (3) nit K1: số dòng index.css trong ke_hoach.md trôi.
→ **đã sửa (vòng 1):** ca A1h (luật dải ĐÚNG 9 khai báo) + A1i (đúng HAI luật nhắm phần tử giả của body) + 13 đột biến; ke_hoach.md bỏ số dòng; trang_thai.md này. Chú thích z-index 900 trong
kiem_tra_truoc_khi_giao.js (do mình để sót, K1) sửa thành 40 trước lần soát này.
**Lần 2 — KHÔNG ĐẠT.** CSS giao không lỗi hiển thị; 29/31 đột biến mới lọt: @supports / @layer / CSS lồng (parser bỏ), khai trùng + `!important` (Map gộp), `z-index:40.0` / `4e1`, `content:none`,
`--kem` đặt lại, `*:before{display:none}`, dải ở `::after` mà luật ẩn ở `::before`, `body{padding:0}` / `html body{padding-top:0}`, lớp phủ bốn cạnh / `inset:0 0 0 0`, thiếu `viewport-fit=cover`; ca đỏ oan:
`body.x .y::before` hậu duệ (K5), build đổi `:before`→`::before` (K2). BÀI HỌC của agent: đóng ở gốc — dựng trang bằng trình duyệt, đọc getComputedStyle.
→ **đã sửa (vòng 2):** bộ đọc hiểu @supports/@layer/@container, khai trùng, `!important`, luật lồng, `::`≡`:`; ca A1j (gốc trang không transform/filter/contain/luật lồng), A1k (viewport-fit=cover),
A3a (cả `padding` viết gọn / `html body`), A2b (lớp phủ bốn cạnh, lớp phủ không z-index); **phần C: Chromium headless đọc getComputedStyle** (C1 hộp fixed 390 × 20 px nền kem z 40; C2 cuộn 1500 px hộp fixed
vẫn dính; C3 màn khách ẩn dải) — thiếu playwright → in CHƯA KIỂM; +22 đột biến + 2 đối chứng ngược.
**Lần 3 (vòng cuối, luật 6.5) — KHÔNG ĐẠT, lỗi toàn ở bài thử, CSS giao không lỗi.** NẶNG (ở cổng): `chromium.launch()` không bọc try → máy có gói playwright mà thiếu Chromium thì bài SẬP
(đã đo: bản cũ thoát 1; cổng PR chỉ có `npm ci`). NHẸ: A1i đỏ oan với reset `*::before,*::after{box-sizing}` / `body::after` khác; chú thích đầu bài thử còn nói "không dựng trình duyệt" (K1);
kẽ hở (đo điểm ảnh thật): z-index `calc()` / `var()` ở nội dung, thanh fixed `top:0 z-index:100`, `sticky top:0`, `body.no-scroll:before{display:none}`, lớp phủ `width/height:100%`.
Đỏ oan vô hại (đều BẮT, chấp nhận vì bài chủ ý khoá chặt): `@media dark{:root{--kem}}`, thêm z-index vào `.mk`, `background-color` thay `background`, `env(…,0px)`. NGHI NGỜ (A4 sẽ lộ ra): chữ giờ iOS
trắng trên dải kem có khó đọc không · iOS < 15.4 không hiểu `:has` → dải kem hiện trên màn khách (xấu, không hỏng).
→ **đã sửa (vòng 3 = vòng cuối; lỗi còn lại NHẸ, không đụng tiền / bảo mật nên theo luật 6.5 không gọi agent soát nữa):** bọc `launch()` (cùng khuôn thu_KHODONVI1:434-436) + đối chứng K7 (bản cũ đo ra
thoát 1, bản mới thoát 0 và in "không khởi động được Chromium"); A2e (mọi z-index là số nguyên), A2f (không thanh nào khác dính top:0); A1i chỉ đếm `*` khi có khai báo đổi hiển thị, chỉ đếm cùng phần tử giả
với dải, và đếm cả `body.class:before`; sửa chú thích đầu bài; +4 đột biến +2 đối chứng. Phần còn lại agent nêu (lớp phủ `width/height:100%`, `container-type`) KHÔNG sửa: chưa có chỗ nào trong client/src dùng,
chủ yếu mỹ thuật; ghi ở Phát hiện.

## Kiểm cuối
- `npm test`: PASS 184 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn).
- `node kiem_tra_truoc_khi_giao.js --day-du`: xem dòng cuối mục này (chạy ở HEAD mã nguồn cuối).
- Bundle JS `index-BrrYtu3q.js` 1.148.671 byte = đúng bản trước (git cat-file -s) — không phình (P2). CSS dist khác bản cũ đúng hai luật.

## Phát hiện (không sửa — ngoài Phạm vi hoặc ngoài mục tiêu)
- `.gh-nen` (giaoHang.css:31), `.kho-anh-to` (kho.css:73) z 50 và `.kho-hop-nen` (kho.css:78) z 60 thấp hơn mọi hộp thoại còn lại (≥ 1000) — lớp phủ lệch chuẩn; nâng lên ≥ 1000 ở việc riêng thì dải có thể để z cao hơn. Hiện dải 40 vẫn đúng.
- `.mk` (manKhach.css:2) phủ toàn màn không z-index; hiện được xử lý bằng luật ẩn dải. Nếu có màn tối thứ hai phủ toàn màn không z-index sẽ bị dải đè — bài thử A2b đòi lớp phủ toàn màn phải có z-index (trừ `.mk`).
- Hai commit đầu của việc (13f13c62, bda0e67a) thiếu dòng `Co-Authored-By` / `Claude-Session` (quên) — không sửa lịch sử (cấm amend / rebase).
- Hook môi trường chặn `sed -i`, `env`, chữ `environ` trong script, `tee` — đã dùng Edit/Write và truyền môi trường tối thiểu qua `subprocess` (không sao chép biến của máy).
- A4 (chủ quán thử tay trên iPhone, mở từ biểu tượng màn hình chính) CHƯA làm — máy không thử được; nếu vẫn mờ: chụp ảnh gửi chat (chat cân nhắc đổi status-bar-style, việc riêng).

## Câu hỏi
Không có.
