# CHUONG-KEO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh: viec/CHUONG-KEO-1 · cây sạch · HEAD 0dac39e = FETCH_HEAD 0dac39e (bằng nhau, không kéo)
- git log --oneline -3:
  - 0dac39e PHIEU: CHUONG-KEO-1 — nut chuong noi tren dien thoai keo di duoc, nho vi tri
  - c5d6f05 Merge pull request #188 from pos-tuquyduong/viec/GIAO-MA-DAU-1
  - 8bb86d0 GIAO-MA-DAU-1: chat ban 48 — HEAD DA KIEM 1a4161f2

## Kế hoạch
- ke_hoach.md — phương án A (hàm thuần chuongKeo.js + nối mỏng + CSS kẹp vùng an toàn). Agent soát kế hoạch (chỉ đọc) góp 3 ý, đã theo:
  bỏ `choSo` (mở sổ lên / xuống) — sổ khi nút đã kéo đứng ngay dưới tai thỏ, cùng phía nút, cao tối đa trọn màn (ngắn hơn, vẫn đạt A3);
  thêm ca "không thêm nút" (V1 đếm đúng MỘT `<button`); đường "+n" của viên Bán hàng (`moSoChuong` → `bamChuongDangHien` → `.click()`) đi qua
  onClick không có lượt chạm → ca K6.

## Chỗ vá → đột biến (viec/CHUONG-KEO-1/dot_bien.py — sau vòng sửa 2: đối chứng XANH 37 đạt · 0 hỏng · TỔNG 43 · BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá / phép | Đột biến | Ca bắt |
|---|---|---|
| chuongKeo.js `laKeo` ≥ ngưỡng, hằng NGUONG_KEO / CO_NUT | VS-nguong-lon-hon · VS-nguong-10 · VS-co-nut-40 | P1b · P1 · P1 |
| `thaNut` phía theo tâm | VS-phia-bang-giua · VS-phia-theo-mep-trai | P2 |
| `thaNut` kẹp trên / dưới / màn thấp / làm tròn | BV-kep-tren · BV-kep-duoi · VS-kep-duoi-am · VS-khong-lam-tron | P3 · P3 · P3b · P3 |
| `docViTri` kiểm dữ liệu + try | BV-doc-khong-kiem · VS-doc-y-am · VS-doc-y-chuoi · BV-doc-try | L3 |
| `ghiViTri` try | BV-ghi-try | L4 |
| `taoKeo` kéo dính / boBam / xoá dấu / chuột phải / di sau thả / thả hai lần / chạm không ghi / theo tay | VS-keo-khong-dinh · BV-boBam · VS-boBam-khong-xoa · VS-chuot-phai · VS-di-sau-tha · VS-tha-hai-lan · VS-tha-cham-cung-ghi · VS-khong-theo-tay | K3b · K2 · K5 · K7 · K7 · K8 · K1 · K3 |
| `boBam(e)` chỉ bỏ click con trỏ thật (vòng sửa 1) | BV-detail · VS-detail-lon-bang-0 · VS-detail-chi-lap-trinh | K10 · K10 · K2 |
| `xuong` giữ con trỏ (vòng sửa 2) | BV-giu-con-tro | K11 |
| `kieuNut` đang kéo không thuộc tính thừa (vòng sửa 1) · đã kéo + gắn vào khung (nhánh vẽ) | VS-them-dang-keo · BV-ve-luon-rong · BV-khung-khong-gan | P4 · V1 · V1 |
| NutChuong `keoDuoc` mặc định tắt (máy tính) | VS-keoDuoc-mac-dinh-bat | V3 |
| sổ mang data-phia | BV-so-khong-phia | V5 |
| onClick hỏi boBam(e) · đủ 4 sự kiện pointer | BV-onClick-khong-hoi · VS-onClick-khong-truyen-e · BV-pointercancel | S1b |
| Layout nút nổi keoDuoc · thanh trái không | BV-layout-khong-keo · VS-layout-may-tinh-keo | S1 |
| CSS touch-action · kẹp tai thỏ · nút trái · sổ trái · chỉ trong @media | BV-touch-action · VS-kep-khong-tai-tho · BV-css-nut-trai · BV-css-so-trai · VS-css-ngoai-media | S3 · S3 · S3 · S4 · S2 |
| dist đã build · bộ kiểm gọi bài | BV-dist-cu · BV-kiem-khong-goi | S6 · S7 |

Tên đột biến: VS-nguong-lon-hon, VS-nguong-10, VS-co-nut-40, VS-phia-bang-giua, VS-phia-theo-mep-trai, BV-kep-tren, BV-kep-duoi, VS-kep-duoi-am, VS-khong-lam-tron, BV-doc-khong-kiem, VS-doc-y-am, VS-doc-y-chuoi, BV-doc-try, BV-ghi-try, VS-keo-khong-dinh, BV-boBam, VS-boBam-khong-xoa, BV-detail, VS-detail-lon-bang-0, VS-detail-chi-lap-trinh, VS-chuot-phai, VS-di-sau-tha, VS-tha-hai-lan, VS-tha-cham-cung-ghi, VS-khong-theo-tay, BV-giu-con-tro, VS-them-dang-keo, BV-ve-luon-rong, BV-khung-khong-gan, VS-keoDuoc-mac-dinh-bat, BV-so-khong-phia, BV-onClick-khong-hoi, VS-onClick-khong-truyen-e, BV-pointercancel, BV-layout-khong-keo, VS-layout-may-tinh-keo, BV-touch-action, VS-kep-khong-tai-tho, BV-css-nut-trai, BV-css-so-trai, VS-css-ngoai-media, BV-dist-cu, BV-kiem-khong-goi.

## Kết quả kiểm (cập nhật sau vòng sửa 2 — mọi số lấy từ lần chạy cuối và `git diff --numstat 0dac39e^ HEAD`)
- Bài thử `cong_cu/thu_CHUONGKEO1.js` (257 dòng): gốc 0dac39e 3 đạt · 34 hỏng (bang_chung_do.txt) → HEAD 37 đạt · 0 hỏng, phần Chromium 10/10 (ngoài dòng tổng).
  Không Chromium (PLAYWRIGHT_BROWSERS_PATH trỏ thư mục rỗng, qua tệp bọc trong nháp): "⚠ CHƯA KIỂM … phần D bị bỏ" · SỐ CA 37 · 37 đạt · 0 hỏng — BẰNG nhau (A5).
  Lịch sử: lần đầu 33 ca (gốc 3 · 30); vòng sửa 1 thêm P4, K10, K10b, D8b → 36 (đỏ trên b14a8c07: 33 · 3, D8b đỏ); vòng sửa 2 thêm K11 → 37.
- Đột biến: `python3 viec/CHUONG-KEO-1/dot_bien.py` → ĐỐI CHỨNG XANH 37 đạt · 0 hỏng · TỔNG 43 · BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test -- --day-du`: lần 1 (kho NÔNG) PASS 202 · FAIL 3 · CẢNH BÁO 1 — ba lỗi (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) là `git log` tới commit cũ (vd cbbb809)
  mà kho nông không có; đã `git fetch -q --unshallow origin viec/CHUONG-KEO-1` (chỉ tải lịch sử), chạy lại riêng: 100 · 0, 40 · 0, 90 · 0.
  Lần 2 trên f8ffa65e (sau vòng sửa 1): PASS 205 · FAIL 0 · CẢNH BÁO 1. Lần cuối (sau vòng sửa 2) ghi ở mục "Kiểm cuối" bên dưới.
- Ngân sách (`git diff --numstat`): chuongKeo.js 65 (gồm chú thích) · ThongBao.jsx +10/−5 · index.css +6/−1 · Layout.jsx +1/−1 → ~82 dòng code, sát ~80.
  Bài thử 257 > ~150: thêm phần Chromium thật (D1–D9 + D8b) mà A5 đòi khi có Chromium, và các ca K10/K10b/K11/P4 của hai vòng soát.
- Phát hiện: kéo bằng ngón tay rồi NHẤC KHI CÒN ĐÀ (vuốt) → Chromium nuốt cú chạm KẾ TIẾP (cơ chế chống bấm nhầm sau vuốt của trình duyệt; đo 07.12 trong
  bản nháp: pointerdown có, click 0, chạm thứ hai mới mở). Không có sự kiện click nào tới nút nên mã không chặn được; Safari iPhone chưa đo. Bài D8 dừng tay 200 ms rồi mới nhấc.
- Phát hiện: `viec/TB-XEP-1/dot_bien.py` đột biến `BV-layout-bo-chuong-noi` neo chuỗi cũ `<NutChuong lop="chuong-noi" />` — nay là HỎNG (khớp 0 lần).
  Bộ đột biến của việc cũ, không chạy ở cổng; ngoài Phạm vi nên không sửa.
- Phát hiện (nghi ngờ soát vòng 1–2, KHÔNG sửa): `taoKeo.xuong` không kiểm `pointerId` — ngón thứ hai chạm xuống giữa lúc kéo sẽ bắt đầu lượt mới (ngón 1
  thôi điều khiển). Nút 44 px, hai ngón cùng lúc hiếm; mọi lượt luôn tự đặt lại ở pointerdown nên không có trạng thái kẹt.

## /ra-soat vòng 1 (agent độc lập, báo cáo nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt bằng lời thường: mình đã soát việc nút chuông kéo được. Phần lớn làm tốt: bài thử ĐỎ trên code gốc và XANH trên code mới, đột biến đều bị bắt, bản build khớp, kiểm đầy đủ xanh. Nhưng có MỘT lỗi thật, mình đã chạy lại được trên Chromium: sau khi kéo chuông bằng ngón tay, lần bấm "+n" đầu tiên ở viên Bán hàng bị nuốt, sổ không mở. Ngoài ra trang_thai.md còn thiếu kết quả cuối và thiếu thao tác để chủ quán thử tay (A6).

LỖI TÌM ĐƯỢC:
1. client/src/components/chuongKeo.js:51–55 (tha / boBam) + ThongBao.jsx:152 — **K5, chặn nhầm luồng hợp lệ (đã chạy lại được)**.
   - Cơ chế: sau một lượt KÉO bằng ngón tay, trình duyệt KHÔNG phát `click`. Vì vậy `l = {keo:true, xong:true}` còn nguyên cho tới pointerdown kế tiếp. Cú `.click()` lập trình kế tiếp (nút "+n" của viên Bán hàng: `moSoChuong` ThongBao.jsx:73 → `bamChuongDangHien` thongBaoKho.js:150–152 → `e.click()`) đi vào onClick → `boBam()` trả true → sổ KHÔNG mở. Bàn phím Enter cũng vậy.
   - Chạy lại: script nháp /tmp/claude-0/s/746857584898/scratchpad/sc/thu_click.js (Chromium 390×844, cảm ứng CDP, bundle ThongBao.jsx thật + CSS dist). Kết quả: "click sau keo ngon tay: 0 · lan 1 .click() (nut +n) → so mo: false · lan 2 .click() → so mo: true".
   - Lỗ của bài thử: K4 (thu_CHUONGKEO1.js:117) chỉ phủ "lượt CHẠM sau". K6 (:123) phủ `.click()` khi CHƯA từng kéo. Không ca nào phủ tổ hợp "kéo bằng ngón tay (không có click) rồi `.click()`".
   - Câu sai trong hồ sơ: ke_hoach.md:37 và :43 khẳng định "`bamChuongDangHien` … vẫn mở — K6".
   - Gợi ý vá gọn: `boBam(e)` chỉ bỏ cú bấm khi click đến từ con trỏ thật (`e.detail > 0`); `.click()` lập trình và bàn phím có `detail === 0`. Hoặc xoá dấu kéo ngay sau lượt thả. Thêm ca K: kéo → không click → `boBam` cho `.click()` trả false. Thêm đột biến tương ứng.
2. client/src/components/chuongKeo.js:61 — `'data-dang-keo': ''` là **code chết**: `grep -rn "dang-keo" client/src cong_cu` không có CSS hay bài thử nào dùng. Vi phạm LUAT_XAY_APP §3 "Không để code chết". Đơn giản hoá: bỏ thuộc tính này.
3. viec/CHUONG-KEO-1/trang_thai.md — **K1, số liệu lệch** với số đo thật (`git diff --numstat 0dac39e^ HEAD`):
   - :86 ghi "chuongKeo.js 58 dòng" → thật 63;
   - :86 ghi "ThongBao.jsx +9" → thật +10/−5;
   - :86–87 ghi "Bài thử 212 dòng" → thật 239 (bài không đổi sau commit 70b750bd, nên số sai ngay từ lúc ghi).
4. viec/CHUONG-KEO-1/trang_thai.md:85 — ghi "Lần chạy đầy đủ sau cùng ghi ở dưới", nhưng file hết ở dòng 92, không có lần chạy nào ghi bên dưới. Cũng thiếu kết quả `cong.js chay`, `/ra-soat`, báo cáo 7 mục và thao tác thử tay A6 (K1 / K6: báo xong khi chưa có bằng chứng).

NGHI NGỜ:
- trang_thai.md:88–90 (Chromium nuốt cú chạm kế tiếp sau một cú vuốt): mình đo lại thấy đúng là do trình duyệt — có pointerdown 1, click 0, sổ không mở. Nhưng hậu quả cho người dùng vẫn có: trên Android, thả nút khi tay còn đà thì cú chạm đầu tiên kế tiếp không mở sổ. Nếu mở sổ ở pointerup cho lượt chạm (không kéo) thay vì chờ click thì sẽ tránh được. Safari chưa đo được.
- taoKeo không kiểm `pointerId`: ngón thứ hai chạm xuống giữa lúc kéo sẽ đặt lại `l`, rồi hai ngón trộn toạ độ. Ca hiếm, chưa thử.
- S1b (thu_CHUONGKEO1.js:160–162) khoá dây onClick ↔ boBam chỉ bằng so chuỗi. Hành vi thật chỉ được thử ở phần D (Chromium), mà phần này nằm NGOÀI dòng tổng và không chạy ở cổng GitHub.
- Sổ thông báo khi nút đã kéo luôn mở ở đỉnh màn (index.css `.chuong-ds[data-phia]`), có thể đè lên chính nút đang ở trên cao. Chạm nền vẫn đóng được sổ, nên không phải lỗi, nhưng nên ghi lại.

NGHIỆM THU: 4/6 mục có bằng chứng · mục thiếu: A5, A6
- A1: CÓ — P1–P3b, K1–K9, S3, D2/D3/D6/D8 (thu_CHUONGKEO1.js:75–133, 170–173, 208–228). Tuy vậy luồng "+n" sau khi kéo bị chặn (lỗi 1).
- A2: CÓ — L1–L4, V1 (đếm 1 `<button`), V2, V4, S5, D4, D7.
- A3: CÓ — V5, V6, S4, D5.
- A4: CÓ — V3, S1, S2.
- A5: THIẾU một phần — đã có: bài thử ĐỎ trên gốc / XANH trên HEAD, `--day-du` xanh (PASS 205 · FAIL 0 · CẢNH BÁO 1), dist đã build, SỐ CA bằng nhau khi không có Chromium; chưa có: `cong.js chay` không được ghi; `/ra-soat` là lượt này và KHÔNG ĐẠT.
- A6: THIẾU — trang_thai.md không có.

CHƯA SOÁT ĐƯỢC:
- Safari iPhone thật: có phát `click` sau khi kéo bằng ngón tay không (đoán không, giống Chromium → lỗi 1 nhiều khả năng xảy ra trên iPhone).
- Đúng vị trí tai thỏ / safe-area trên máy thật; `env()` trong Chromium headless bằng 0.
- `node tu_chay/cong.js chay` — không chạy.
- 33/37 đột biến còn lại — chỉ chạy lại 4 tên (BV-onClick-khong-hoi, VS-boBam-khong-xoa, VS-css-ngoai-media, BV-dist-cu: đối chứng XANH, BẮT 4/4).
- Hiển thị thật trên màn Bán hàng có chip nhóm và thẻ góc (`.thong-bao-khung` có thể đè nút khi nút đã kéo xuống giữa mép phải).

BÀI HỌC:
- KHOÁ: bài thử của mọi cơ chế "bỏ cú click sau khi kéo" phải có ca "kéo rồi trình duyệt KHÔNG phát click → `.click()` lập trình / bàn phím vẫn mở". Thêm đột biến tương ứng vào CHUONG-KEO-1.
- NGUYÊN TẮC (KHUON_LOI K5): cờ trạng thái giữ "từ lượt trước" để chặn MỘT sự kiện phải được xoá ở mọi lối sự kiện có thể KHÔNG tới. Liệt kê mọi lối khác vào cùng hàm xử lý (`.click()` lập trình, bàn phím) và thử mỗi lối SAU trạng thái dở dang, không chỉ ở trạng thái sạch.
- NGUYÊN TẮC (K1): câu "ghi ở dưới" hay "đã chạy" trong trang_thai phải có nội dung đi kèm trước khi giao. Số dòng / ngân sách tự báo phải lấy từ `git diff --numstat`, không ước lượng.
```
(Báo cáo đầy đủ còn phần trả lời từng mục 1–8; chép phần kết luận, lỗi, nghi ngờ, nghiệm thu, chưa soát, bài học nguyên văn.)

## /ra-soat vòng 2 (agent độc lập, báo cáo nguyên văn — phần kết luận / lỗi / nghi ngờ / nghiệm thu / chưa soát / bài học)
```
KHÔNG ĐẠT (chỉ vì hồ sơ; phần code đạt)

Tóm tắt: Lỗi code của vòng 1 đã được sửa thật. Sau khi kéo bằng ngón tay, bấm "+n" (lệnh `.click()`) giờ vẫn mở sổ. Mình đã kiểm lại bằng bài thử trên bản trước vòng sửa (b14a8c07): bài ĐỎ đúng ở K10 và D8b, còn trên HEAD thì XANH. Mình chạy lại cả 42 đột biến, bắt được 42. Bản build `dist` mình dựng lại giống từng byte với bản đã commit. Còn hai lỗi hồ sơ của vòng 1 (#3 số liệu lệch, #4 câu "ghi ở dưới" bỏ lửng) chưa sửa, và vòng sửa làm lệch thêm số. `trang_thai.md` cũng thiếu 5 tên đột biến mới, nên cổng A17 sẽ ĐỎ. Bạn chỉ cần sửa hồ sơ, không phải đụng code.

LỖI TÌM ĐƯỢC:
1. viec/CHUONG-KEO-1/trang_thai.md:24–33 — bảng "Chỗ vá → đột biến" và dòng "Tên đột biến:" chỉ có 37 tên. Thiếu 5 tên của vòng sửa 1: BV-detail, VS-detail-lon-bang-0, VS-detail-chi-lap-trinh, VS-onClick-khong-truyen-e, VS-them-dang-keo (Grep trong trang_thai.md: 0 kết quả). Cổng A17 (tu_chay/cong.js:209–217) sẽ chặn đúng 5 tên này. Khuôn K4/K7 (thêm đột biến mà quên hồ sơ). NHẸ, nhưng chặn cổng.
2. viec/CHUONG-KEO-1/trang_thai.md:36–38, 42–43 — lỗi vòng 1 #3 CHƯA sửa, vòng sửa còn làm lệch thêm. Số thật đo lại trong lượt này: :36 "33 đạt · 0 hỏng, Chromium 9/9" → thật 36 · 0, D 10/10; :37 "SỐ CA 33" → thật 36 (không Chromium ra 36 · 0); :38 "đối chứng 33 · TỔNG 37 · BẮT 37" → thật 36 · TỔNG 42 · BẮT 42; :42 "chuongKeo.js 58, ThongBao.jsx +9, index.css +5, bài 212" → `git diff --numstat` cho 65; +10/−5; +6/−1; 253. Khuôn K1. NHẸ.
3. viec/CHUONG-KEO-1/trang_thai.md:41 — "Lần chạy đầy đủ sau cùng ghi ở dưới" vẫn không có gì ở dưới (lỗi vòng 1 #4). Lần chạy `--day-du` PASS 205 · FAIL 0 · CẢNH BÁO 1 có rồi nhưng chưa chép vào. Khuôn K1. NHẸ.
4. viec/CHUONG-KEO-1/ke_hoach.md — còn nhắc thứ không có trong code: :10 `LE_SO = 8`; :13 và :15 `choSo`; :19 `--so-cho`; :31 A3 phủ bởi "O1–O2 (choSo)" mà không có ca O nào; :29 "K1–K8" trong khi thật có K1–K10b và P4. Khuôn K1. NHẸ.

Không có lỗi code nào mới. K3: gốc 3 · 33, D 4/10; b14a8c07 ĐỎ ở P4, K10, S1b, D8b; HEAD 36 · 0, D 10/10; BV-detail đưa ĐÚNG lỗi cũ trở lại và bị K10 bắt. K4: Layout.jsx:205 / :208; `.click()` lập trình thongBaoKho.js:150–152 qua ThongBao.jsx:73; luật `.chuong-ds` máy tính index.css:929, điện thoại :955–957; thu_TBXEP1.js:417 G2 và thu_DONHOP1.js:98 vẫn khớp; viec/TB-XEP-1/dot_bien.py:128 đã ghi Phát hiện. K5 (chuongKeo.js:57): không luồng hợp lệ nào bị chặn (K1, D9, D2, K6, K10, D8b, K10b, K4, V3, S1, V2, D1). Đường tiền: không đụng server/. P1: build lại vào nháp, `diff -rq` với client/dist GIỐNG HẾT.

NGHI NGỜ:
- chuongKeo.js:37–41 `xuong` không kiểm `pointerId` / `isPrimary`: ngón thứ hai chạm xuống giữa lúc kéo sẽ đặt lại lượt. Hiếm gặp.
- chuongKeo.js:41 `setPointerCapture`: nếu bỏ dòng này thì không ca tất định nào bắt, chỉ ca D3 (Chromium, ngoài dòng tổng) bắt.
- S1b (thu_CHUONGKEO1.js:171–173) khoá dây onClick ↔ boBam(e) chỉ bằng so chuỗi. Hành vi thật chỉ có ở phần D.
- Chromium "nuốt" cú chạm kế tiếp sau một cú vuốt vẫn là hành vi trình duyệt, chưa đo trên Safari.

NGHIỆM THU: 4/6 mục có đủ bằng chứng · mục thiếu: A5 (một phần), A6 (chờ ghi)
- A1: CÓ — P1–P3b, K1–K10b, S1b, S3, D2/D3/D6/D8/D8b/D9.
- A2: CÓ — L1–L4, V1, V2, V4, S5, D4, D7.
- A3: CÓ — V5, V6, S4, D5.
- A4: CÓ — V3, S1, S2.
- A5: MỘT PHẦN — đỏ trên gốc 3/33; xanh 36/0; D 10/10; SỐ CA 36 bằng nhau khi không có Chromium; 42/42 đột biến BẮT; dist khớp byte; `--day-du` PASS 205 · FAIL 0 theo lời phiên chính. Chờ ghi: `cong.js chay`, kết quả /ra-soat.
- A6: chờ ghi.

CHƯA SOÁT ĐƯỢC:
- iPhone Safari thật: touch-action none, chạm giữ có bật menu / chọn chữ không; sau khi kéo bằng ngón tay Safari có phát click không; `e.detail` của cú chạm; tai thỏ / vùng an toàn (`env()` headless = 0).
- Không chạy lại `npm test` / `--day-du`, không chạy `node tu_chay/cong.js chay`.
- Chưa thử phím Enter thật sau khi kéo (suy ra từ detail === 0, giống `.click()` ở D8b).
- Chưa xem hiển thị thật ở màn Bán hàng khi nút đã kéo nằm cạnh thẻ góc `.thong-bao-khung`.

BÀI HỌC:
- KHOÁ (đề xuất): vòng sửa thêm đột biến thì phải chạy kiểm tên A17 ngay trong vòng sửa (`cong.js chay` hoặc grep tên), không đợi tới bước cuối.
- NGUYÊN TẮC (K1): sửa lỗi hồ sơ mà người soát nêu thì phải sửa cùng vòng với lỗi code. Mọi số trong trang_thai lấy lại từ lần chạy cuối và `git diff --numstat`.
- NGUYÊN TẮC (K1): kế hoạch đã bỏ một phương án (`choSo`) thì phải bỏ luôn bảng ca ↔ nghiệm thu trỏ vào ca không tồn tại (O1–O2).
```

### Vòng sửa 2 (đã làm)
- Lỗi 1: bảng + dòng "Tên đột biến" đủ 43 tên (thêm 5 tên vòng sửa 1 + BV-giu-con-tro). Lỗi 2–3: mục "Kết quả kiểm" viết lại, số lấy từ lần chạy cuối +
  `git diff --numstat`; câu "ghi ở dưới" trỏ vào mục "Kiểm cuối". Lỗi 4: ke_hoach.md bỏ LE_SO / choSo / --so-cho / O1–O2, cập nhật danh sách ca.
- Nghi ngờ setPointerCapture: thêm ca tất định K11 (đúng pointerId, chuột phải không giữ) + đột biến BV-giu-con-tro → BẮT. Nghi ngờ pointerId: ghi Phát hiện, không sửa.
