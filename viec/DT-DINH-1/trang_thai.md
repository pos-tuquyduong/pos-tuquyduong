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

Kết quả: `python3 viec/DT-DINH-1/dot_bien.py` → đối chứng bản chưa đột biến XANH (22 đạt · 0 hỏng), **72/72 ĐÚNG** (67 BẮT + 5 đối chứng ngược xanh). Ba đột biến phiếu đòi (bỏ dải · nền rgba .5 ·
height 0 cứng) = BV-BO-DAI · VS-NEN-RGBA-NUA-TRONG · VS-CAO-0-CUNG, đều BẮT. Bằng chứng đỏ trên gốc của cổng PR #174 (`872e600e`): bang_chung_do.txt (SỐ CA 22, 15 hỏng + 2 ca phần C đỏ riêng ngoài dòng tổng).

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
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy ở HEAD mã nguồn cuối `59bccff3`): dist khớp src · PASS 188 · FAIL 0 · CẢNH BÁO 1 (có sẵn từ trước).
- `node tu_chay/cong.js chay . 4a08dbc0^ HEAD viec/DT-DINH-1` (HEAD `e825f845`, cây sạch): lần 1 `✗ [A16] bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_DTDINH1.js: <N>"` (mình ghi thiếu đường dẫn) → sửa → lần 2:
  `✓ CỔNG CHẠY ĐẠT`.
- Bundle JS `index-BrrYtu3q.js` 1.148.671 byte = đúng bản trước (git cat-file -s) — không phình (P2). CSS dist khác bản cũ đúng hai luật.

## Phát hiện (không sửa — ngoài Phạm vi hoặc ngoài mục tiêu)
- `.gh-nen` (giaoHang.css:31), `.kho-anh-to` (kho.css:73) z 50 và `.kho-hop-nen` (kho.css:78) z 60 thấp hơn mọi hộp thoại còn lại (≥ 1000) — lớp phủ lệch chuẩn; nâng lên ≥ 1000 ở việc riêng thì dải có thể để z cao hơn. Hiện dải 40 vẫn đúng.
- `.mk` (manKhach.css:2) phủ toàn màn không z-index; hiện được xử lý bằng luật ẩn dải. Nếu có màn tối thứ hai phủ toàn màn không z-index sẽ bị dải đè — bài thử A2b đòi lớp phủ toàn màn phải có z-index (trừ `.mk`).
- Hai commit đầu của việc (13f13c62, bda0e67a) thiếu dòng `Co-Authored-By` / `Claude-Session` (quên) — không sửa lịch sử (cấm amend / rebase).
- Hook môi trường chặn `sed -i`, `env`, chữ `environ` trong script, `tee` — đã dùng Edit/Write và truyền môi trường tối thiểu qua `subprocess` (không sao chép biến của máy).
- A4 (chủ quán thử tay trên iPhone, mở từ biểu tượng màn hình chính) CHƯA làm — máy không thử được; nếu vẫn mờ: chụp ảnh gửi chat (chat cân nhắc đổi status-bar-style, việc riêng).

## Câu hỏi
Không có.

## Nghiệm thu — đếm từng mục
- A1 ✓ — `client/src/index.css` luật `body::before` (fixed, top/left/right 0, height env(safe-area-inset-top), nền var(--kem), pointer-events none, content "", z 40); ca A1a–A1k + C1 (Chromium: 390 × 20 px, rgb(254,247,237));
  không thêm React (git diff chỉ index.css + dist + bài thử); máy tính / Android env() = 0 → cao 0 (A1c: không đổi theo @media).
- A2 ✓ — z 40 giữa 30 (nội dung) và 50 (lớp phủ thấp nhất); lý do ở mục "A2" trên; ca A2a–A2f; đột biến VS-Z-*.
- A3 ✓ — bài thử `cong_cu/thu_DTDINH1.js` SỐ CA 22 (+3 ca phần C Chromium ngoài dòng tổng): ĐỎ trên gốc `872e600e` (15 hỏng + 2 ca C, bang_chung_do.txt), xanh sau vá; luật cũ body padding-top còn (A3a) + `.sidebar` chừa env (A3b); 3 đột biến phiếu đòi BẮT (BV-BO-DAI ·
  VS-NEN-RGBA-NUA-TRONG · VS-CAO-0-CUNG); `npm test` PASS 184 · `--day-du` PASS 188 · build dist (bundle JS không phình) · `/ra-soat` 3 lần (mục trên) · `cong.js chay` ĐẠT.
- A4 ✗ CHƯA LÀM — thử tay trên iPhone là việc của chủ quán (xem CHƯA KIỂM). 3/4 mục có bằng chứng máy; mục A4 đúng phiếu là việc tay.

## Báo cáo 7 mục
```
VIỆC:        DT-DINH-1 — iPhone: vùng giờ / pin không bị mờ khi cuộn
ĐÃ SỬA:      client/src/index.css:84-85 — body::before dải fixed nền đặc var(--kem) cao env(safe-area-inset-top), z-index 40, pointer-events none
             + body:has(.mk)::before { display:none } (màn khách nền tối); client/dist build lại (index-zeq1oCbd.css, index-BrrYtu3q.js, index.html);
             cong_cu/thu_DTDINH1.js (bài thử SỐ CA 22 + 3 ca phần C dựng Chromium thật, ngoài dòng tổng); kiem_tra_truoc_khi_giao.js — nối bài thử; viec/DT-DINH-1/*
BÀI THỬ:     chạy trên bản chưa vá (872e600e) → ĐỎ 15/22 ở A1a–A1i, A2a–A2d, B1, B2 (+ C1, C3 đỏ riêng); sau khi vá → XANH 22/22 (+ C 3/3); đột biến 72/72 ĐÚNG (67 BẮT + 5 đối chứng ngược xanh)
ĐÃ RÀ K4:    grep "z-index|zIndex" + "position: *fixed|'fixed'" trong client/src (css + jsx) → mọi lớp phủ toàn màn z ≥ 50 (thấp nhất .gh-nen / .kho-anh-to 50, .kho-hop-nen 60), nội dung trong trang ≤ 30,
             lớp phủ không z-index chỉ còn .mk (đã ẩn dải) và .sidebar (đã chừa env); không có sticky/fixed top:0 nào khác trong client/src → đã xử lý hết (A2b, A2e, A2f canh lại)
CHƯA KIỂM:   A4 — chủ quán thử tay trên iPhone (mở từ biểu tượng màn hình chính): vùng giờ / pin nền kem đặc khi cuộn ở Đơn hàng, chữ thanh đỏ hết nhoè. Máy không có iPhone: phần C chỉ là Chromium
             (env() thay bằng 20px), KHÔNG phải Safari / iOS thật. Chưa đo: chữ giờ trắng (black-translucent) trên dải kem có đủ đọc không; đường nối dải phẳng với nền mây hoa văn của body; iOS < 15.4
             không hiểu `:has` (dải kem hiện đè màn khách — xấu, không hỏng); runner GitHub thật có Chromium hay không (nếu không, phần C in CHƯA KIỂM và bài vẫn xanh với 22 ca)
GIT:         e825f845 DT-DINH-1: bang_chung_do — dòng SỐ CA ghi đúng đường dẫn bài thử (cổng A16)
             7152faa0 DT-DINH-1: trang_thai — lý do z-index, bảng đột biến, ba lần soát, phát hiện
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 4 — chi tiết ở ## Bài học dưới đây
```

## Bài học
Sự cố gom lại: (a) bài thử đỏ bất ngờ ở `npm test` lần đầu — 3 phép "bad revision" do kho nông; (b) ba lần `/ra-soat` đều KHÔNG ĐẠT — toàn lỗi ở bài thử, CSS giao đúng: lần 1 lọt 11/19, lần 2 lọt 29/31, lần 3 một lỗi NẶNG ở
cổng (launch không bọc); (c) người gác chặn: `sed -i` (SED-I), `env` (B-CHUONGTRINH), chữ `environ` trong script (B-BIMAT-CHU), lệnh có `tee` / `$'…'` (B-PHANTICH) — đều làm theo hướng dẫn (Edit / Write, truyền môi trường tối thiểu
qua `subprocess`); (d) cổng A16 đỏ vì ghi dòng `SỐ CA` thiếu đường dẫn; (e) agent soát kế hoạch bắt đúng lỗi z-index 900 trước khi vá; (f) hai commit đầu quên trailer.

**KHOÁ (đã làm, trong Phạm vi, có ca đỏ trước):**
1. Phần C của `thu_DTDINH1.js`: dựng CSS ĐÃ BUILD trong Chromium, đọc `getComputedStyle` (C1–C3) — chặn cả đột biến mà bộ đọc chữ không thấy (VS-BODY-DISPLAY-NONE-CHI-TRINH-DUYET-BAT). Ca đỏ trên gốc: C1, C3 (+ 15/22 ca A/B). Sau cổng PR #174 ba ca C ra ngoài dòng tổng (xem mục cuối).
2. A1h / A1i / A1j / A2e / A2f: dải so BẰNG 9 khai báo, đúng HAI luật nhắm ::before của body, gốc trang không transform / luật lồng, z-index chỉ số nguyên, không thanh khác dính top:0 — mỗi cái có ≥ 1 đột biến BẮT.
3. Đối chứng ngược trong `dot_bien.py` (K5-RESET-SAO-BEFORE-AFTER · K5-BODY-AFTER-KHAC-PHAN-TU-GIA · K5-HAU-DUE-CUA-BODY-HOP-LE · K2-HAI-CHAM-BUILD-DOI-KIEU · K7-CO-PLAYWRIGHT-THIEU-CHROMIUM): đổi vô hại thì bài phải XANH; K7 đã đo
   bản cũ thoát 1, bản mới thoát 0.

**NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, máy KHÔNG tự sửa; chat soát duyệt):**
1. K3 · Bài thử CSS bằng bộ đọc tự viết + bộ đột biến tự viết: "28/28 BẮT" chỉ nói bộ đột biến phủ chỗ ca kiểm đã nhìn tới. Đã gây: DT-DINH-1 lọt 11/19 rồi 29/31 đột biến "làm phần tử vô hình bằng cách khác".
   Dấu hiệu: ca chỉ kiểm khai báo CÓ trong luật chính, không kiểm vắng mặt / cascade. Chặn: dựng trang trong trình duyệt thật và đọc getComputedStyle; bộ đọc phải từ chối / đếm @-rule, khai trùng, `!important`, CSS lồng.
2. K7 · Nhánh "thiếu X → CHƯA KIỂM" phải bọc CẢ bước khởi động X (`chromium.launch()`), không chỉ `require`. Đã gây: thu_DTDINH1 lần 3 sập khi có gói playwright mà thiếu Chromium (cổng PR chỉ `npm ci`). Chặn: chép khuôn
   thu_KHODONVI1:434-436; ca đối chứng chạy bản cũ với thư mục trình duyệt rỗng phải ĐỎ.
3. K4 · Chọn một số xếp lớp (z-index) → grep MỌI lớp cùng khuôn (css + jsx) TRƯỚC khi chốt số. Đã gây: kế hoạch ghi 900 trong khi `.gh-nen` / `.kho-anh-to` 50 và `.kho-hop-nen` 60 nằm dưới — chỉ agent soát kế hoạch bắt được.
   (K1 phụ: sau khi đổi 900 → 40 còn một chú thích "900" ở kiem_tra_truoc_khi_giao.js — chú thích cũng là khẳng định.)

**BỎ (chỉ xảy ra một lần):**
1. Kho mở dạng nông làm `npm test` đỏ giả 3 phép — đã `--unshallow`; chỉ ảnh hưởng máy mây mở từ bản chụp cũ.
2. Người gác chặn `sed -i`, `env`, `environ`, `tee`, `$'…'` — đã làm theo hướng dẫn, không mất gì.
3. Hai commit đầu thiếu trailer `Co-Authored-By` — quên một lần, không sửa lịch sử.
4. Cổng A16 đỏ vì dòng `SỐ CA` thiếu `cong_cu/` — lỗi định dạng một lần, cổng đã bắt đúng.

Dọn `KHUON_LOI.md` / `CLAUDE.md`: không đề xuất xoá mục nào (không có lời dặn nào của việc này đã có phép kiểm làm thay mà chưa xoá).

HEAD ĐÃ KIỂM: e825f845

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 872e600e không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 8c810f79

## Phiên tiếp 07.12.2026 — cổng GitHub PR #174 ĐỎ (A16 + A17)
Đối chiếu bản chụp (bước 1): nhánh `viec/DT-DINH-1`, cây sạch, kho không nông; `git fetch` → HEAD = FETCH_HEAD = `4e20093d` (không cần kéo, không merge / reset).
```
4e20093d DT-DINH-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM 8c810f79
8c810f79 Ghep main 872e600e vao viec/DT-DINH-1 — chi client/dist, build lai
6dbadb28 DT-DINH-1: trang_thai — nghiệm thu, báo cáo 7 mục, bài học, HEAD ĐÃ KIỂM
```
Lý do cổng đỏ (chat chuyển): **(1) A16** — `bang_chung_do.txt` ghi `SỐ CA cong_cu/thu_DTDINH1.js: 25` nhưng máy cổng in 22: máy cổng chỉ `npm ci`, không có Chromium nên 3 ca phần C bị bỏ → số ca phụ thuộc máy
(K3: số ca phải tất định). **(2) A17** — tên đột biến `DISPLAY-NONE`, `WIDTH-0` … chưa có trong trang_thai.md: hai khối trong `dot_bien.py` SINH tên bằng vòng lặp (`f'VS-TANG-HINH-{t}'`, `f'VS-LUAT-DE-SAU-LUNG-{t}'`)
nên cổng chỉ đọc được đoạn cụt `{t}` — luật phiếu đã ghi "không sinh tên bằng vòng lặp" (mình bỏ sót ở vòng 1).

Đã sửa (đo lại, không đoán):
- **A16:** ca phần C (C1–C3) in ✓ / ✗ RIÊNG, NGOÀI dòng tổng — đúng khuôn `cong_cu/thu_KHODONVI1.js` ĐO390 ("dòng riêng, ngoài dòng tổng"); ca C đỏ vẫn làm bài thoát 1; `SỐ CA` = 22 ca A + B, không đổi dù có Chromium hay
  không; trình duyệt hỏng giữa chừng → ⚠ CHƯA KIỂM (không sập). Đã đo bản cũ: **25** (có Chromium) / **22** (không có) — tái hiện đúng lỗi cổng; bản mới **22 / 22**. Đối chứng K7 trong `dot_bien.py` giờ đòi thêm
  "SỐ CA khi thiếu Chromium = SỐ CA khi có Chromium". `bang_chung_do.txt` chạy lại trên gốc mới của cổng (`872e600e`): SỐ CA 22, 7 đạt · 15 hỏng (+ C1, C3 đỏ riêng); dòng `SỐ CA cong_cu/thu_DTDINH1.js: 22`.
- **A17:** 11 dòng sinh tên viết lại thành từng dòng `('<TÊN NGUYÊN VĂN>', TH(…) | SAU(…), …)` (hai hàm nhỏ `TH`, `SAU` để dòng ngắn). Cổng tĩnh `cong.js tinh` hết `✗ [A17]`. Danh sách tên ở bảng "chỗ vá → đột biến" phía trên đã đủ
  mọi tên (không đổi): DISPLAY-NONE, WIDTH-0 … nằm trong `VS-TANG-HINH-DISPLAY-NONE`, `VS-TANG-HINH-WIDTH-0`, `VS-LUAT-DE-SAU-LUNG-DISPLAY-NONE` … — đủ 71 tên + đối chứng K7.
- Đột biến vẫn **72/72 ĐÚNG** (67 BẮT + 5 đối chứng ngược xanh) sau khi đổi bài thử; `npm test` PASS 187 · FAIL 0 · CẢNH BÁO 1.
- Cổng `node tu_chay/cong.js chay . 872e600e HEAD viec/DT-DINH-1` chạy ở HEAD `1d3a2587` **khi ẩn Chromium** (`PLAYWRIGHT_BROWSERS_PATH` trỏ thư mục rỗng, môi trường tối thiểu — giống máy GitHub): `✓ CỔNG CHẠY ĐẠT`.

Bài học thêm (vào ## Bài học): KHOÁ — ca đo bằng môi trường TUỲ CHỌN (trình duyệt) không vào số ca; đối chứng "số ca thiếu / có trình duyệt bằng nhau" (đã làm, K7); BỎ — tên đột biến sinh bằng vòng lặp: cổng A17 đã khoá sẵn,
chỉ mình đọc sót luật phiếu; NGUYÊN TẮC (đề xuất KHUON_LOI.md, K3): khi viết bài thử có ca đo bằng thứ không chắc có ở máy cổng, tự chạy bài trong môi trường tối thiểu như máy cổng (không Chromium) và so `SỐ CA` TRƯỚC khi ghi `bang_chung_do.txt`.

Kiểm cuối của phiên tiếp, ở HEAD `b2e129c7` (cây sạch, sau lần kiểm này chỉ còn commit ghi dòng này):
- `node tu_chay/cong.js chay . 872e600e HEAD viec/DT-DINH-1` khi ẩn Chromium (môi trường tối thiểu, thư mục trình duyệt rỗng — giống máy GitHub): `✓ CỔNG CHẠY ĐẠT`.
- cùng lệnh, môi trường thường (có Chromium): `✓ CỔNG CHẠY ĐẠT`.
- `node kiem_tra_truoc_khi_giao.js --day-du`: dist khớp src (sau commit ghép main của chat) · PASS 191 · FAIL 0 · CẢNH BÁO 1 (có sẵn). `npm test` (trước khi commit mã cuối `1d3a2587`): PASS 187 · FAIL 0.
- Mã ngoài `viec/DT-DINH-1/` đổi lần cuối ở `1d3a2587` (cong_cu/thu_DTDINH1.js); từ đó tới HEAD chỉ đổi file trong `viec/DT-DINH-1/`.

HEAD ĐÃ KIỂM: b2e129c7
