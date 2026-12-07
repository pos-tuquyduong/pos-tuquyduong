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

## Chỗ vá → đột biến (viec/CHUONG-KEO-1/dot_bien.py — sau vòng sửa 4: đối chứng XANH 40 đạt · 0 hỏng · TỔNG 48 · BẮT 48 · SỐNG 0 · HỎNG 0 · LẠC 0)
Mọi BẮT là ca TẤT ĐỊNH (chạy ở cổng GitHub); không đột biến nào chỉ ca Chromium D bắt.
| Chỗ vá / phép | Đột biến | Ca bắt |
|---|---|---|
| chuongKeo.js `laKeo` ≥ ngưỡng, hằng NGUONG_KEO / CO_NUT | VS-nguong-lon-hon · VS-nguong-10 · VS-co-nut-40 | P1b · P1 · P1 |
| `thaNut` phía theo tâm | VS-phia-bang-giua · VS-phia-theo-mep-trai | P2 |
| `thaNut` kẹp trên / dưới / màn thấp / làm tròn | BV-kep-tren · BV-kep-duoi · VS-kep-duoi-am · VS-khong-lam-tron | P3 · P3 · P3b · P3 |
| `docViTri` kiểm dữ liệu + try · biên y = 0 (vòng sửa 4) | BV-doc-khong-kiem · VS-doc-y-am · VS-doc-y-chuoi · BV-doc-try · VS-y-0-bi-bo | L3 · L3 · L3 · L3 · L5 |
| `ghiViTri` try | BV-ghi-try | L4 |
| `taoKeo` kéo dính / boBam / xoá dấu / chuột phải / di sau thả / thả hai lần / chạm không ghi / theo tay (hàm; nút thật theo tay: S1c + D3a) | VS-keo-khong-dinh · BV-boBam · VS-boBam-khong-xoa · VS-chuot-phai · VS-di-sau-tha · VS-tha-hai-lan · VS-tha-cham-cung-ghi · VS-khong-theo-tay | K3b · K2 · K5 · K7 · K7 · K8 · K1 · K3 |
| `boBam(e)` chỉ bỏ click con trỏ thật (vòng sửa 1) | BV-detail · VS-detail-lon-bang-0 · VS-detail-chi-lap-trinh | K10 · K10 · K2 |
| `xuong` giữ con trỏ (vòng sửa 2) | BV-giu-con-tro | K11 |
| `tha` kẹp theo chiều cao màn (vòng sửa 4) | VS-rong-thay-cao | K12 |
| dây nối ở CHỖ GỌI NutChuong: kieuNut(vt, dangKeo) · taoKeo(setDangKeo, setVt) (vòng sửa 4) | VS-goi-kieuNut-null · VS-taoKeo-khong-nho · VS-taoKeo-dao | S1c |
| `kieuNut` đang kéo không thuộc tính thừa (vòng sửa 1) · đã kéo + gắn vào khung (nhánh vẽ) | VS-them-dang-keo · BV-ve-luon-rong · BV-khung-khong-gan | P4 · V1 · V1 |
| NutChuong `keoDuoc` mặc định tắt (máy tính) | VS-keoDuoc-mac-dinh-bat | V3 |
| sổ mang data-phia | BV-so-khong-phia | V5 |
| onClick hỏi boBam(e) · đủ 4 sự kiện pointer | BV-onClick-khong-hoi · VS-onClick-khong-truyen-e · BV-pointercancel | S1b |
| Layout nút nổi keoDuoc · thanh trái không | BV-layout-khong-keo · VS-layout-may-tinh-keo | S1 |
| CSS touch-action · kẹp tai thỏ · nút trái · sổ trái · chỉ trong @media | BV-touch-action · VS-kep-khong-tai-tho · BV-css-nut-trai · BV-css-so-trai · VS-css-ngoai-media | S3 · S3 · S3 · S4 · S2 |
| dist đã build · bộ kiểm gọi bài | BV-dist-cu · BV-kiem-khong-goi | S6 · S7 |

Tên đột biến: VS-nguong-lon-hon, VS-nguong-10, VS-co-nut-40, VS-phia-bang-giua, VS-phia-theo-mep-trai, BV-kep-tren, BV-kep-duoi, VS-kep-duoi-am, VS-khong-lam-tron, BV-doc-khong-kiem, VS-doc-y-am, VS-doc-y-chuoi, BV-doc-try, BV-ghi-try, VS-keo-khong-dinh, BV-boBam, VS-boBam-khong-xoa, BV-detail, VS-detail-lon-bang-0, VS-detail-chi-lap-trinh, VS-chuot-phai, VS-di-sau-tha, VS-tha-hai-lan, VS-tha-cham-cung-ghi, VS-khong-theo-tay, BV-giu-con-tro, VS-rong-thay-cao, VS-y-0-bi-bo, VS-goi-kieuNut-null, VS-taoKeo-khong-nho, VS-taoKeo-dao, VS-them-dang-keo, BV-ve-luon-rong, BV-khung-khong-gan, VS-keoDuoc-mac-dinh-bat, BV-so-khong-phia, BV-onClick-khong-hoi, VS-onClick-khong-truyen-e, BV-pointercancel, BV-layout-khong-keo, VS-layout-may-tinh-keo, BV-touch-action, VS-kep-khong-tai-tho, BV-css-nut-trai, BV-css-so-trai, VS-css-ngoai-media, BV-dist-cu, BV-kiem-khong-goi.

## Kết quả kiểm (cập nhật sau vòng sửa 4 — mọi số lấy từ lần chạy cuối và `git diff --numstat 0dac39e^ HEAD`)
- Bài thử `cong_cu/thu_CHUONGKEO1.js` (SỐ dòng ở mục Kiểm cuối): gốc 0dac39e 3 đạt · 37 hỏng (bang_chung_do.txt) → HEAD 40 đạt · 0 hỏng, phần Chromium 11/11 (ngoài dòng tổng).
  Không Chromium (PLAYWRIGHT_BROWSERS_PATH trỏ thư mục rỗng, qua tệp bọc trong nháp): "⚠ CHƯA KIỂM … phần D bị bỏ" · SỐ CA 40 · 40 đạt · 0 hỏng — BẰNG nhau (A5).
  Lịch sử: lần đầu 33 ca (gốc 3 · 30); vòng sửa 1 thêm P4, K10, K10b, D8b → 36 (đỏ trên b14a8c07: 33 · 3, D8b đỏ); vòng sửa 2 thêm K11 → 37; vòng sửa 4 thêm L5, K12, S1c, D3a → 40.
- Đột biến: `python3 viec/CHUONG-KEO-1/dot_bien.py` → ĐỐI CHỨNG XANH 40 đạt · 0 hỏng · TỔNG 48 · BẮT 48 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test -- --day-du`: lần 1 (kho NÔNG) PASS 202 · FAIL 3 · CẢNH BÁO 1 — ba lỗi (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) là `git log` tới commit cũ (vd cbbb809)
  mà kho nông không có; đã `git fetch -q --unshallow origin viec/CHUONG-KEO-1` (chỉ tải lịch sử), chạy lại riêng: 100 · 0, 40 · 0, 90 · 0.
  Lần 2 trên f8ffa65e (sau vòng sửa 1): PASS 205 · FAIL 0 · CẢNH BÁO 1. Trên 085035ec (sau vòng sửa 2): PASS 205 · FAIL 0 · CẢNH BÁO 1 — cảnh báo là
  `! route GET có lệnh ghi (1) — packages.js:196` (máy chủ, có sẵn, ngoài việc này). Lần cuối (sau vòng sửa 4) ở mục "Kiểm cuối" cuối file.
- Ngân sách (`git diff --numstat`): chuongKeo.js 65 (gồm chú thích) · ThongBao.jsx +10/−5 · index.css +6/−1 · Layout.jsx +1/−1 → ~82 dòng code, sát ~80.
  Bài thử vượt ~150 dòng: thêm phần Chromium thật (D1–D9, D3a, D8b) mà A5 đòi khi có Chromium, và các ca của ba vòng soát (P4, K10, K10b, K11, K12, L5, S1c).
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

## /ra-soat vòng 3 — lần soát cuối (agent độc lập, báo cáo nguyên văn — phần kết luận / lỗi / nghi ngờ / nghiệm thu / chưa soát / bài học)
```
KHÔNG ĐẠT (chỉ có lỗi NHẸ, đều nằm ở bài thử. Code chạy đúng, không đụng tiền / điểm / ví / bảo mật, không ra ngoài Phạm vi)

Tóm tắt: cả 4 lỗi của vòng 1–2 đều đã sửa thật. Mình chạy lại thì khớp hết: gốc 3 đạt · 34 hỏng, HEAD 37 · 0, phần Chromium 10/10, đột biến 43/43 BẮT, dist dựng lại giống từng byte. Tuy vậy mình tự dựng thêm 5 đột biến ngoài bộ (các bản sửa sai cố ý, chạy trong nháp). Hai cái SỐNG ở mọi nơi, kể cả khi có Chromium. Ba cái chỉ ca Chromium bắt, mà ca Chromium không chạy ở cổng GitHub. Theo LUAT §6.5, hết 3 vòng mà chỉ còn lỗi NHẸ thì phiên chính làm luôn vòng sửa 4: thêm ca thử và đột biến, không phải sửa code.

LỖI TÌM ĐƯỢC:
1. client/src/components/ThongBao.jsx:151 `{...kieuNut(vt, dangKeo)}`: nhánh vẽ "đang kéo, nút đi theo tay" của thành phần thật không có ca nào khoá — K3 (KHUON_LOI 11.11: "khoá nhánh vẽ") — NHẸ.
   - Đột biến nháp M2: đổi `kieuNut(vt, dangKeo)` thành `kieuNut(vt, null)`. Kết quả 37 đạt · 0 hỏng, Chromium 10/10, thoát 0, tức SỐNG ở mọi nơi.
   - P4 chỉ thử hàm thuần `kieuNut`. Các ca D chỉ đo chỗ nút đứng SAU khi thả, không đo lúc đang kéo.
   - Bảng ở trang_thai.md:24 ghi "theo tay → K3" nghe như đã khoá cả nút thật. Thật ra K3 chỉ khoá `taoKeo`.
   - Cách sửa gọn: thêm ca D đo vị trí nút giữa `mouse.move` và `mouse.up`. Thêm phép so chuỗi tất định `kieuNut(vt, dangKeo)` + `taoKeo(setDangKeo, setVt)` vào S1b, kèm đột biến.
2. client/src/components/chuongKeo.js:22 `v.y >= 0`: biên y = 0 không có ca ngay trên biên, chỉ có ca −1 ở L3 (thu_CHUONGKEO1.js:93–95) — K3 — NHẸ.
   - Đột biến nháp M7: đổi `v.y >= 0` thành `v.y > 0`. Kết quả 37 · 0, Chromium 10/10, SỐNG.
   - Hậu quả nếu lỗi này lọt vào: kéo nút vượt lên mép trên thì `thaNut` kẹp y về 0 (P3: −1 → 0). Tải lại trang, `docViTri` bỏ chỗ đã lưu, nút nhảy về góc phải trên.
   - Cần thêm một ca: lưu `{phia, y: 0}` thì đọc ra đúng `{phia, y: 0}`. Hoặc ca nối: thả ở y âm → ghi → đọc lại.
3. client/src/components/ThongBao.jsx:133 `taoKeo(setDangKeo, setVt)` và chuongKeo.js:54 (đối số `globalThis.innerHeight`): dây nối chỉ có ca Chromium bắt — K3 — NHẸ.
   - M1 `taoKeo(setDangKeo, () => {})`: 37 · 0. Chỉ D3/D6/D7 đỏ. M3 đảo hai hàm `taoKeo(setVt, setDangKeo)`: 37 · 0. Chỉ D3/D6/D7/D8 đỏ. M4 truyền `innerWidth` vào chỗ chiều cao: 37 · 0. Chỉ D3–D7 đỏ.
   - Chính dot_bien.py:8 quy định BẮT phải là ca tất định, "không phải ca Chromium D". Theo luật đó, ba đột biến này là SỐNG ở cổng.

NGHI NGỜ:
- trang_thai.md:44 ghi "Lần cuối … ghi ở mục 'Kiểm cuối' bên dưới". Ở HEAD 085035ec chưa có mục "Kiểm cuối" nào. Phiên chính sẽ ghi ở bước cuối nên KHÔNG tính là lỗi, nhưng phải có trước khi giao.
- chuongKeo.js:37–41 không kiểm `pointerId`: ngón thứ hai chạm vào giữa lúc kéo sẽ trộn toạ độ. Đã ghi Phát hiện. Không có trạng thái kẹt.
- Nút đã kéo về mép phải, ở giữa màn (không phải Bán hàng): thẻ góc `.thong-bao-khung` (z 10000, rộng 300, sát phải) có thể đè lên chuông (z 9990), che mất nút cho tới khi thẻ ẩn. Phiếu cấm dời thông báo khác, nên chỉ ghi lại để chủ quán biết khi thử tay.
- iPhone: chạm giữ lâu trước khi kéo có bật menu chạm giữ hay chọn chữ không (không có `-webkit-touch-callout` / `user-select`). Cần thử tay.

NGHIỆM THU: 4/6 đủ bằng chứng · mục thiếu: A5 (một phần, chờ ghi), A6 (chờ ghi)
- A1: CÓ — P1–P4, K1–K11, S1b, S3, D2/D3/D6/D8/D8b/D9. Lỗ: nhánh "theo tay" của thành phần thật chưa khoá (lỗi 1).
- A2: CÓ — L1–L4, V1/V2/V4, S5, D4, D7. Lỗ: biên y = 0 (lỗi 2).
- A3: CÓ — V5, V6, S4, D5.
- A4: CÓ — V3, S1, S2.
- A5: MỘT PHẦN. Đã có: đỏ trên gốc 3 · 34; HEAD 37 · 0; Chromium 10/10; SỐ CA vẫn 37 khi không Chromium (đọc code); 43/43 BẮT; dist khớp byte. Chờ ghi: `cong.js chay`, kết quả /ra-soát. Cổng tĩnh chỉ đỏ A19.
- A6: chờ ghi.

CHƯA SOÁT ĐƯỢC:
- `npm test -- --day-du`, `node tu_chay/cong.js chay`, dòng CẢNH BÁO 1. Đường "không có Chromium": chỉ đọc code.
- iPhone Safari thật: click sau khi kéo bằng ngón, `e.detail`, tai thỏ / env(), chạm giữ, thẻ góc đè nút. Enter thật sau khi kéo: chỉ suy ra từ detail 0.

BÀI HỌC:
- KHOÁ: đột biến của một thành phần giao diện phải có cả loại "đổi đối số ở CHỖ GỌI" (`kieuNut(vt, null)`, `taoKeo(a, ()=>{})`), không chỉ sửa hàm thuần.
- NGUYÊN TẮC (K3): giá trị một hàm GHI ra (thaNut kẹp về 0) phải đi khứ hồi qua hàm ĐỌC (docViTri `>= 0`). Ca biên của hàm đọc phải gồm đúng giá trị biên mà hàm ghi sinh ra.
- NGUYÊN TẮC: khi A5 cho phép phần Chromium nằm ngoài dòng tổng, chỗ vá nào chỉ ca D bắt thì ghi rõ "chỉ D bắt — cổng không bắt" trong bảng đột biến.
```

### Vòng sửa 4 — chat soát thay (LUAT_XAY_APP §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ — không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)
Chỉ đúng các lỗi lần soát nêu, KHÔNG đổi code chạy thật (client/src, dist không đổi so với abda2e33):
- Lỗi 1 (nhánh "đang kéo" ở thành phần thật): ca tất định S1c (khung nút rải `kieuNut(vt, dangKeo)`) + ca Chromium D3a (đo nút GIỮA lúc kéo: tâm nút ở chỗ con trỏ).
  Đột biến VS-goi-kieuNut-null (= M2) → BẮT ở S1c. Bảng đột biến ghi rõ "theo tay (hàm; nút thật theo tay: S1c + D3a)".
- Lỗi 2 (biên y = 0): ca L5 (ghi {trai, 0} → đọc lại; thả y −50 → thaNut kẹp 0 → ghi → đọc lại). Đột biến VS-y-0-bi-bo (= M7) → BẮT ở L5.
- Lỗi 3 (dây nối chỉ Chromium bắt): S1c khoá `taoKeo(setDangKeo, setVt)` đúng thứ tự và `docViTri()` khi keoDuoc; ca K12 (thả đỉnh nút 600 trên màn 390 × 800 → y 600:
  kẹp theo innerHeight). Đột biến VS-taoKeo-khong-nho (= M1), VS-taoKeo-dao (= M3) → BẮT ở S1c; VS-rong-thay-cao (= M4) → BẮT ở K12.
- Nghi ngờ "Kiểm cuối": mục đó ghi ở cuối file (dưới đây). Nghi ngờ thẻ góc đè nút và chạm giữ trên iPhone: đưa vào thao tác thử tay A6.
- Bài thử: gốc 3 · 37 (4 ca mới đều ✗ trên gốc), HEAD 40 · 0, Chromium 11/11, không Chromium SỐ CA 40. Đột biến: đối chứng XANH 40 · 0 · TỔNG 48 · BẮT 48 (mọi BẮT là ca tất định).

SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối (sau vòng sửa 4)
- `npm test -- --day-du` trên dde6466b (code client/src, dist, bài thử như HEAD; commit sau chỉ đổi trang_thai.md): `✓ bài chạy thật cong_cu/thu_CHUONGKEO1.js xanh (2.4 s)` ·
  `ĐẾM (không đoán):  PASS 205  ·  FAIL 0  ·  CẢNH BÁO 1` — cảnh báo `! route GET có lệnh ghi (1) — packages.js:196` (máy chủ, có sẵn trên main, ngoài việc này).
- `git diff --numstat c5d6f058 HEAD`: chuongKeo.js +65 · ThongBao.jsx +10/−5 · index.css +6/−1 · Layout.jsx +1/−1 · kiem_tra_truoc_khi_giao.js +1 ·
  cong_cu/thu_CHUONGKEO1.js +271 · viec/CHUONG-KEO-1/dot_bien.py +166.
- Cổng `node tu_chay/cong.js chay . c5d6f058 HEAD viec/CHUONG-KEO-1`: kết quả ghi ngay dưới mục Bài học (chạy khi cây sạch ở HEAD).

## Nghiệm thu — đếm đủ
- A1 kéo / hít mép / giữ độ cao / ngưỡng 8 px / kéo xong không mở sổ / chạm nhẹ mở sổ: P1–P4, K1–K12, K10b, S1b, S1c, S3 (touch-action) · Chromium D2, D3a, D3, D6, D8, D8b, D9 — CÓ.
- A2 nhớ vị trí (localStorage, try/catch) / dữ liệu lạ → chỗ mặc định / xoay màn kẹp lại / không gửi máy chủ / không thêm nút: L1–L5, V1, V2, V4, S3 (100vh → 100dvh), S5 · Chromium D1, D4, D7 — CÓ.
- A3 sổ đọc trọn ở 390 px khi nút ở trái lẫn phải: V5, V6, S4 · Chromium D5 — CÓ.
- A4 máy tính không đổi: V3, S1 (thanh trái không keoDuoc), S2 (luật mới chỉ trong @media ≤ 768) — CÓ.
- A5 đỏ trên gốc + Chromium tính riêng + SỐ CA bằng nhau khi không Chromium: bang_chung_do.txt (gốc 3 · 37, SỐ CA 40; không Chromium SỐ CA 40 · 40 · 0); dot_bien.py 48/48 BẮT; S7 nối vào bộ kiểm — CÓ.
- A6 thử tay trên iPhone: mục "Thử tay" dưới đây — CÓ (chủ quán làm).

## Thử tay cho chủ quán (A6) — iPhone, mở pos-tuquyduong.io.vn sau khi Merge
1. Ở màn bất kỳ (không phải Bán hàng): **chạm giữ nút 🔔 rồi kéo** sang mép trái, khoảng giữa màn, thả tay. Nút phải dính sát mép trái, giữ đúng độ cao đó, và
   **sổ thông báo KHÔNG mở**. Tải lại trang → nút vẫn ở chỗ cũ. Kéo lên sát tai thỏ / xuống sát thanh dưới → nút không chui vào tai thỏ hay che thanh dưới.
2. **Chạm nhẹ** vào nút → sổ thông báo mở, đọc được trọn trong màn (cả khi nút ở trái lẫn phải). Ở màn Bán hàng, ngay sau khi kéo nút, bấm "+n" trên thanh báo → sổ vẫn mở.
   Để ý thêm: chạm giữ lâu có hiện menu chép / chọn chữ không; thẻ thông báo ở góc phải có đè lên nút không. Thấy thì chụp màn hình gửi chat.

## Báo cáo
```
VIỆC:        CHUONG-KEO-1 — nút 🔔 nổi trên điện thoại kéo đi được, hít mép, nhớ vị trí
ĐÃ SỬA:      client/src/components/chuongKeo.js (mới, 65 dòng) — hằng NGUONG_KEO/CO_NUT/KHOA_VI_TRI, laKeo, thaNut, docViTri/ghiViTri (try/catch), taoKeo, kieuNut
             client/src/components/ThongBao.jsx — NutChuong thêm prop keoDuoc, 4 sự kiện pointer, onClick hỏi boBam(e), sổ mang data-phia
             client/src/components/Layout.jsx:205 — <NutChuong lop="chuong-noi" keoDuoc /> (thanh trái máy tính :208 không đổi)
             client/src/index.css (@media ≤ 768) — touch-action none; .chuong-noi[data-phia] top clamp theo tai thỏ / thanh dưới (vh rồi dvh); trái/phải; sổ theo phía
             client/dist/ — build lại · kiem_tra_truoc_khi_giao.js:561 — chayBaiThat('cong_cu/thu_CHUONGKEO1.js')
BÀI THỬ:     cong_cu/thu_CHUONGKEO1.js trên gốc 0dac39e → ĐỎ 3 đạt · 37 hỏng (P1…S7, D 4/11); sau vá → XANH 40 · 0, D 11/11; không Chromium SỐ CA 40 · 40 · 0.
             Đột biến dot_bien.py: đối chứng XANH 40 · 0 · TỔNG 48 · BẮT 48 (mọi BẮT là ca tất định, không ca D).
ĐÃ RÀ K4:    grep "NutChuong" trong client/src → 2 chỗ vẽ (Layout 205 / 208): chỉ nút nổi kéo. grep "chuong-ds" trong index.css → luật máy tính + điện thoại:
             chỉ thêm [data-phia] trong @media. grep "chuong-nut" → bamChuongDangHien (thongBaoKho.js) gọi .click() detail 0 → vẫn mở (K6, K10, D8b).
CHƯA KIỂM:   Safari iPhone thật: click sau kéo bằng ngón, e.detail, env(safe-area) ở tai thỏ, menu chạm giữ, thẻ góc đè nút, cú chạm sau một cú vuốt (Chromium nuốt);
             phím Enter thật (chỉ suy từ detail 0); hai ngón cùng lúc (không kiểm pointerId — Phát hiện); cổng GitHub không có Chromium nên phần D chỉ chạy trên máy này.
GIT:         (dòng git log --oneline -2 ghi ở câu trả lời cuối phiên — commit này là một trong hai)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
KHOÁ (trong Phạm vi — đã làm):
1. Nhánh vẽ "đang kéo" và dây nối ở chỗ gọi (`kieuNut(vt, dangKeo)`, `taoKeo(setDangKeo, setVt)`, `docViTri()`) chỉ ca Chromium bắt → ca tất định S1c + đột biến
   VS-goi-kieuNut-null / VS-taoKeo-khong-nho / VS-taoKeo-dao (ra-soát vòng 3).
2. Biên y = 0 phải đi khứ hồi thaNut → ghiViTri → docViTri → ca L5 + VS-y-0-bi-bo.
3. `.click()` lập trình sau lượt kéo bằng ngón tay bị nuốt (ra-soát vòng 1) → K10, K10b, D8b + BV-detail / VS-detail-*.
NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, máy không tự sửa):
1. K3 — thành phần giao diện: đột biến phải gồm loại "đổi đối số ở CHỖ GỌI", không chỉ sửa hàm thuần (vụ này: 5 đột biến sống ở cổng sau 2 vòng soát).
   Khi phần trình duyệt nằm ngoài dòng tổng (cổng không có Chromium), mỗi chỗ vá phải có ít nhất một ca TẤT ĐỊNH bắt.
2. K3 — giá trị biên hàm GHI sinh ra (kẹp về 0) phải là ca của hàm ĐỌC (`>= 0`): ca khứ hồi ghi → đọc.
3. K5 — cờ "vừa kéo" dính tới cú click kế tiếp phải phân biệt click do con trỏ thật (detail ≥ 1) với click lập trình / bàn phím (detail 0); liệt kê mọi
   nguồn click của nút (ở đây: ngón tay, chuột, `.click()` của "+n", Enter).
BỎ:
1. Kho nông làm 3 bài cũ đỏ oan (bad revision) — đã có hướng dẫn `git fetch --unshallow` ở skill bước 1.3; chỉ cần nhớ chạy trước `npm test`.
2. D9 đỏ vì Chromium nuốt cú chạm sau một cú vuốt — đặc tính trình duyệt, đã ghi Phát hiện, D8 dừng tay 200 ms.

## Cổng
`node tu_chay/cong.js chay . c5d6f058 HEAD viec/CHUONG-KEO-1` (cây sạch, HEAD ff3dfa6e):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: ff3dfa6e

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: c0f89d93
