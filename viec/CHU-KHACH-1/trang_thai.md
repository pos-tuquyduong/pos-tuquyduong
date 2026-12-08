# CHU-KHACH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/CHU-KHACH-1 · cây sạch
- HEAD c26f944 · FETCH_HEAD c26f944 (bằng nhau — không kéo)
- git log --oneline -3:
  - c26f944 PHIEU: CHU-KHACH-1 — chữ gửi khách sửa được trong Cài đặt — đợt 1 phía POS (kế hoạch ngắn rồi làm)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

- Môi trường: kho mở ở dạng NÔNG (shallow) → 3 bài cũ dùng lịch sử git (BH2, SAOLUUDEM1, NDAPI1) đỏ "bad revision"; đã `git fetch -q --unshallow origin viec/CHU-KHACH-1`
  (chỉ tải lịch sử, không đổi file) → xanh lại.

## Chỗ vá → đột biến (viec/CHU-KHACH-1/dot_bien.py — 39 đột biến, chạy 08.12: BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0, có đối chứng xanh)
| Chỗ vá | Đột biến |
|---|---|
| hoaDon.js dòng voucher | BV-HD-VOUCHER |
| hoaDon.js tên khách lẻ (so mốc TEN_KHACH_LE_LUU) | BV-HD-KHACH-LE · VS-HD-KHACH-LE-DE-TEN-GO |
| hoaDon.js {ten_khach} khách lẻ / chuTem | BV-HD-QUY-KHACH · BV-TEM-QUY-KHACH |
| hoaDon.js giao hàng / Mã GD / Ahamove / giảm ship | BV-HD-GIAO · BV-HD-MA-GD · BV-HD-AHA · BV-HD-SHIP |
| inPhieu.js "LẦN n" tem in lại | BV-TEM-LAN · VS-TEM-LAN-QUEN-TRUYEN |
| chuKhach.js mặc định / trim / thẻ / trần | VS-MD-KHACH-LE · VS-KHONG-TRIM · BV-THE-LA · VS-THE-LA-BO-DANH-SACH · BV-THIEU-THE · VS-TRAN-LECH |
| chuKhach.js luật ngân hàng CK + khoá lúc dùng | VS-CK-CHU-THUONG · VS-CK-DAI · BV-DIEN-CK-KHOA |
| server chuKhach.js luật đối soát (lưu + dùng) | BV-DOI-SOAT-LUU · VS-DOI-SOAT-KHONG-BO-CACH · BV-DOI-SOAT-QR |
| giuCho.js QR qua mẫu | BV-QR-MAU |
| manKhach.js dòng giảm màn khách | BV-MK-GIO-VANG · BV-MK-VOUCHER · BV-MK-HANG |
| hangDoiIn.js / dongHoaDon.js đọc khoá chu_khach_ | BV-TRAM-IN-DOC · BV-APP-BILL-DOC |
| routes/chu-khach.js cổng quyền + kiểm + về mặc định | BV-CONG-PUT · BV-CONG-XEM · BV-PUT-KIEM · BV-XEM-KIEM · VS-VE-MAC-DINH-CHI-O-TRONG |
| settings.js chặn đường song song + gắn cửa | BV-SONG-SONG · BV-GAN-CUA |
| danhSachQuyen.js quyền mặc định TẮT | VS-QUYEN-QL-MAC-DINH-BAT |
| theCaiDat.js thẻ màn | BV-THE-MAN |
| kiem_tra_truoc_khi_giao.js chạy bài | BV-BO-KIEM |

Lần chạy đầu: BV-TRAM-IN-DOC SỐNG — phép A6 soi cả chú thích ("chu_khach_" trong lời nhắc) → sửa bài: bỏ chú thích trước khi soi (commit 933a5ff6), chạy lại BẮT.

## Soát độc lập — vòng 1 (agent /ra-soat, 08.12 — chép nguyên văn)
KHÔNG ĐẠT

Tóm tắt: phần chữ trên bill và tem ổn. Bài thử đỏ trên bản gốc và xanh trên bản vá. Bộ kiểm `--day-du` mình chạy lại ra PASS 217 · FAIL 0 · CẢNH BÁO 1 (dòng cảnh báo bị cắt mất, chưa biết là gì).
Có 1 lỗi đụng đường tiền: mẫu nội dung chuyển khoản tính độ dài sai với đơn App.
Có 1 lỗ bài thử: màn khách và chỗ tạo QR chỉ được kiểm "vắng chuỗi". Mình cài 4 đột biến thì cả 4 sống.
Sổ trạng thái chưa có kết quả cổng.

LỖI TÌM ĐƯỢC:
- client/src/utils/chuKhach.js:236 (`DAI_MA_CK = 15`) + :239-240 (`dungLuatCk`) — luật độ dài nội dung chuyển khoản giả định mã luôn dài 15 ký tự. Đơn App có mã dài 16: `noiDungCk` ở server/utils/helpers.js:24,36 sinh "TQDJAN31 APP9999", vì kênh 'APP' có 3 chữ. Đường App đi qua cùng `taoPhien`: donApp.js:401 truyền `kenh: 'APP'`, giuCho.js:148 gọi `noiDungQr`.
  Mình chạy thử bằng script trong thư mục nháp. Mẫu "ABCDEFGHI {ma}" và "ABCDEFGHIJ{ma}" đều qua cả quầy lẫn máy chủ. Đơn HD ra 25 ký tự, nhưng QR của đơn App mang 26 ký tự, vượt đúng trần 25 mà code tự đặt (sepay.js:16 ghi "VietQR 62/08 cho tới 25 ký tự").
  Nếu ngân hàng hoặc VietQR cắt ở 25 ký tự thì "…APP9999" thành "…APP999". Khi đó `docNoiDung` ra null: tiền vào mà phiên không khớp. Mình kiểm `docNoiDung(app.slice(0,25))` → null.
  Lớp đối soát (server/utils/chuKhach.js:28,52) không bắt được, vì nó chỉ đọc ngược chứ không kiểm độ dài. Bài thử B8/B10/B11 chỉ dùng mã 15 ký tự, không có ca APP; chú thích chuKhach.js:235 ("dài 15") và ke_hoach.md ("dài ≤ 25 sau khi điền mã 15 ký tự") cũng sai.
  Khuôn: K3 (ngưỡng thiếu ca, đầu vào chưa phủ) + K4 (cùng khuôn ở kênh thứ hai) + K1. Đường tiền.
- cong_cu/thu_CHUKHACH1.js:91 (A4), :94 (A5), :253 (C11) — đường thật của màn khách (`manKhach.dungTuThan` / `tenDongVoucher`, server/utils/manKhach.js:132-136, 167-175) và chỗ tạo QR (`giuCho.taoPhien`, giuCho.js:148) chỉ được canh bằng phép "vắng chuỗi cứng". Không ca nào gọi hàm thật.
  C11 tên là "màn khách MẶC ĐỊNH = 7 nhãn" nhưng thật ra kiểm `xem-truoc` → `chuDien`, không đi qua `dungTuThan`: tên ca nói một đằng, máy kiểm một nẻo.
  Mình tự cài 4 đột biến (bản chép trong thư mục nháp, không đụng kho), cả 4 SỐNG, bài vẫn 36 đạt · 0 hỏng:
  (a) `ten('mk_hang', {})` — màn khách in "Hạng" thiếu tên hạng;
  (b) `'mk_voucher', {}, chu` — mất mức giảm;
  (c) `const chu = {};` — màn khách bỏ qua hẳn cài đặt;
  (d) `noiDungQr(phien.noi_dung, {})` — QR không bao giờ dùng mẫu của quán.
  Khuôn: K3 (dò chuỗi, không khoá nhánh — luật bổ sung 11.11 BAO-1a).
- viec/CHU-KHACH-1/trang_thai.md — chỉ có "bước 1". Thiếu:
  - kết quả `npm test`, build, `--day-du`, `node tu_chay/cong.js chay` (LUAT_XAY_APP §6.3);
  - mục Phát hiện mà ke_hoach.md hứa ghi: chữ dưới QR (`tomPhien`) vẫn là chuỗi chuẩn trong khi QR mang mẫu; chưa có nút ở Quản lý (QuanLy/menu.js không có mục "Chữ gửi khách" — quản lý chỉ có quyền `sua_chu_khach` thì không có lối vào màn); bảng chữ "KHÔNG làm đợt này";
  - thao tác thử tay K6.
  Khuôn: K6.

NGHI NGỜ:
- MB tự thêm mã VA vào ĐẦU nội dung (QUYET_DINH_CHU_QUAN.md, mục 06.11). Mẫu có tiền tố đẩy mã về cuối chuỗi, nên nếu ngân hàng cắt theo tổng độ dài thì càng dễ mất đuôi mã. Mặc định `{ma}` đặt mã ở đầu nên an toàn; mẫu có tiền tố thì chưa có căn cứ là an toàn.
- client/src/pages/CaiDat/ChuKhach.jsx:104 — ô CK đếm độ dài MẪU trên trần 25, nhưng trần thật tính SAU khi điền mã. Ví dụ "{ma}" hiện 4/25 trong khi mẫu chỉ được dài tối đa 14 ký tự. Người sửa dễ hiểu sai.
- chuKhach.js:258 — `QUA_DAI` đo mẫu chứ không đo chữ sau khi điền (`voucher`, `giao_hang`).
- inPhieu.js:162 — `nhanLan` không cắt: `tem_in_lai` (≤ 40) + " · " + `tem_lan` (≤ 20) có thể vượt 40 ký tự của tem.
- server/routes/chu-khach.js:25-31 — ghi nhiều khoá không nằm trong một giao dịch; lỗi giữa chừng thì lưu được một phần. Không phải tiền, nên lỗi nhẹ.
- dongHoaDon.js:20 — bill trả qua /api/kh nay mang chữ cài đặt. Dạng dữ liệu không đổi nên mình cho là không phải đổi hợp đồng, nhưng phiếu ghi "Không đổi /api/kh".
- manKhach.js:167 — đọc chữ cài đặt nằm trong `try`. Kho lỗi thì mất cả danh sách giảm (trước đây chỉ phụ thuộc phép tính). Có ghi log, chạy suy giảm.
- ke_hoach.md "Đường đi" vẫn ghi `GET /settings/chu-khach` và "Ba cửa", trong khi phần soát kế hoạch cùng file nói đã bỏ GET. Câu cũ chưa sửa (K4 tài liệu).
- ke_hoach.md bảng kê: `mk_gio_vang` / `mk_hang` ghi manKhach.js:169, thật ra ở dòng 170 của c26f944. Lệch nhỏ.
- Dòng CẢNH BÁO 1 của `--day-du` không thấy được, vì mình chỉ đọc 25 dòng cuối.

NGHIỆM THU: 3/6 mục có bằng chứng.
- K1 có: ke_hoach.md bảng kê; mình đã kiểm số dòng.
- K2 có: A9/A9b, B7, B12, C4, C9, C10. Riêng xem trước màn khách dùng `chuDien`, không dùng `dungTuThan`.
- K4 có: A8, C1, C2, QUYENRA1 T1c/G2a, chu-khach.js:7 (chú thích hẹn nhật ký).
- Thiếu K3: luật CK "độ dài" sai cho kênh APP, không có ca APP; "mặc định = chữ cũ" của màn khách không chạy trên hàm thật.
- Thiếu K5: không có bằng chứng `node tu_chay/cong.js chay` ĐẠT; trang_thai.md không ghi npm test / build / `--day-du` (mình tự chạy `--day-du` thì xanh); đột biến chưa đủ cho mỗi vế (màn khách, giuCho).
- Thiếu K6: máy chưa ghi thao tác thử tay vào trang_thai.md.

CHƯA SOÁT ĐƯỢC:
- Ngân hàng / VietQR thật có cắt nội dung ở 25 ký tự hay không (không thử được ở đây).
- `node tu_chay/cong.js chay` — chưa chạy.
- Chưa chạy lại đủ 39 đột biến của dot_bien.py (chỉ chạy cây gốc + 4 đột biến của mình).
- Giao diện thật trên điện thoại (không có Chromium).
- Turso / Render.
- Dòng CẢNH BÁO 1 của bộ kiểm.

BÀI HỌC:
- KHOÁ (bài thử): ca CK cho kênh APP (mã 16 ký tự) — trần áp theo mã DÀI NHẤT, có ca ngay trên + ngay dưới cho từng kênh. Ca hành vi gọi `dungTuThan` / `tenDongVoucher` và `taoPhien` (SePay giả) so BẰNG nhãn + QR, kèm 4 đột biến SỐNG nêu trên làm đột biến bắt buộc.
- NGUYÊN TẮC (KHUON_LOI K3/K4): hằng độ dài suy từ MỘT mẫu dữ liệu (HD) là ngưỡng chưa phủ đầu vào — liệt kê mọi kênh / dạng của biến trước khi chốt trần. Phép tĩnh "vắng chuỗi cứng" không thay được ca hành vi cho đường thật, nhất là khi xem trước gọi một hàm phụ chứ không gọi hàm dựng thật.

## Vòng sửa 1 (theo soát vòng 1)
| Lỗi soát nêu | Sửa | Ca thử | Đột biến |
|---|---|---|---|
| Trần CK giả định mã 15 ký tự — mã App 16 → QR App 26 > 25 | `client/src/utils/chuKhach.js` `DAI_MA_CK = 16` (mã dài nhất) + `daiCk` dùng chung | B10 ca "dài 26 — mã App", B11 "ABCDEFGH {ma}" = 25 qua, C4 "CK dài 26 (mã App)", D3 QR App thật đúng 25 + đọc ngược | VS-CK-MA-HD-15 |
| Màn khách + QR chỉ kiểm "vắng chuỗi" (4 đột biến của người soát SỐNG) | bài thử mục D: `manKhach.baoPhien` thật (máy tính đơn giả số cố định) · `giuCho.taoPhien` thật (SePay, kênh HD + APP, đọc 62.08) | D1 mặc định · D2 chữ cài đặt + thẻ · D3 QR | BV-MK-HANG-THE · BV-MK-VOUCHER-MUC · BV-MK-BO-CAI-DAT · BV-QR-BO-MAU (đúng 4 đột biến người soát cài) |
| C11 tên nói "màn khách" mà kiểm chuDien | đổi tên C11 cho đúng; đường thật ở D1/D2 | C11 | — |
| (nghi ngờ) ô CK đếm độ dài mẫu, không phải sau khi điền | `ChuKhach.jsx` ô CK đếm `daiCk` | B13 (hàm), A9b (màn dùng hàm) | BV-MAN-DEM-CK |
| (nghi ngờ) PUT ghi nhiều khoá không trong giao dịch | `routes/chu-khach.js` `beginTransaction` — lỗi giữa chừng rollback | C1–C4 vẫn xanh (đường thường); rollback giữa chừng CHƯA KIỂM (không dựng được lỗi kho tất định ở đây) | — |
| (nghi ngờ) hằng 'Khách lẻ' khai hai lần | `inPhieu.js` `KHACH_LE = TEN_KHACH_LE_LUU` | B4–B6 | — |
| (nghi ngờ) ke_hoach.md câu GET / "Ba cửa", số dòng 169, "mã 15 ký tự" | sửa ke_hoach.md | — | — |
| Sổ trạng thái thiếu kết quả kiểm, Phát hiện, thao tác thử tay | ghi dưới đây | — | — |

Đột biến sau vòng sửa 1: 45 tên (39 cũ + 6 mới) — chạy đủ: BẮT 44 · HỎNG 1 (VS-VE-MAC-DINH-CHI-O-TRONG: neo cũ `await run` lạc sau khi gom giao dịch → sửa neo `await tx.run`, chạy lại BẮT) ⇒ BẮT 45/45 · SỐNG 0.
Tên mới: BV-MK-HANG-THE · BV-MK-VOUCHER-MUC · BV-MK-BO-CAI-DAT · BV-QR-BO-MAU · VS-CK-MA-HD-15 · BV-MAN-DEM-CK.

## Phát hiện (ngoài Phạm vi / để đợt sau — máy KHÔNG sửa)
1. Chữ dưới QR trên màn (`giuCho.tomPhien` → ManQr / ManThu) vẫn hiện chuỗi CHUẨN, còn QR mang mẫu của quán. Khách gõ tay chuỗi chuẩn vẫn khớp đơn; chỉ là hai chỗ khác chữ.
2. Lối vào màn: nút ở Cài đặt (thẻ Giờ hoạt động / Màn khách / App KH / Đánh giá, khi có quyền `sua_chu_khach`) + đường `/settings?the=chuKhach`. Menu Quản lý (`client/src/pages/QuanLy/menu.js`) ngoài Phạm vi → chưa có nút riêng; quản lý chỉ có `sua_chu_khach` mà không có `manage_settings` thì có thể không thấy thẻ Cài đặt để bấm. Đề xuất: thêm một dòng vào menu.js ở việc sau.
3. Chữ khách đọc KHÔNG làm đợt này (ngoài Phạm vi hoặc thuộc đợt 2):
   - Chữ cố định trong các màn `client/src/pages/ManKhach/*.jsx`.
   - Nhãn của `TheQr.jsx`.
   - Mô tả voucher `moTaVoucher`: nó đi ra `/api/kh`, nên để đợt 2.
   - Lỗi trên dải vàng của màn khách.
   - Mẫu bill dự phòng `InvoicePrint.jsx` và `signup_nhan` / `signup_loi` trong orders.js.
   - Phiếu thẻ quà tặng: `TramIn/VeTrang.jsx`, `phieuGiftCard.js`.
   - Tên thẻ Apple Wallet trong `theVi.js`.
4. Bill trả qua `/api/kh` (`dongHoaDon.js`) nay mang chữ khách đã sửa ở Cài đặt. Dạng dữ liệu không đổi và mặc định giữ nguyên chữ cũ, nên hợp đồng `HOP_DONG_API_KH.md` không đổi. Chat App KH nên biết chữ có thể khác chữ mặc định.
5. Tem in lại: `tem_in_lai` (≤ 40, ô của In bill & tem) + " · " + `tem_lan` (≤ 20) có thể dài hơn một dòng tem 40 ký tự. Trước việc này cũng đã vậy (tem_in_lai ≤ 40 + " · LẦN n"). Đề xuất: trạm in / tem tự cắt, hoặc hạ trần `tem_lan`, ở việc sau.
6. `QUA_DAI` đo MẪU chứ không đo chữ sau khi điền (`voucher` {ma}, `giao_hang` {dia_chi}). Chữ dài trên bill tự xuống dòng như trước việc này, không mất chữ.
7. MB tự thêm mã VA vào đầu nội dung chuyển khoản (QUYET_DINH 06.11). Mẫu có tiền tố đẩy mã về phía cuối. Máy CHƯA biết ngân hàng có cắt nội dung theo tổng độ dài hay không → mặc định giữ `{ma}` (mã đứng đầu). Chủ quán thử một khoản thật trước khi dùng mẫu có tiền tố.
8. Môi trường: kho mở ở dạng nông → 3 bài cũ (BH2, SAOLUUDEM1, NDAPI1) báo "bad revision" cho tới khi `git fetch --unshallow`. Không phải lỗi code.

## Chủ quán thử tay (K6) — trên điện thoại, đăng nhập chủ quán
1. Mở Cài đặt › Màn khách → bấm "Chữ gửi khách" (hoặc gõ /settings?the=chuKhach).
   - Sửa ô "Tên dòng khách khi khách lẻ" thành "Khách quý" → xem trước bill đổi ngay → bấm Lưu.
   - In một bill khách lẻ: dòng khách ghi "Khách quý".
2. Ô "Nội dung chuyển khoản trong QR":
   - Gõ "TU QUY {ma}" → ô đếm hiện 23/25, xem trước hiện "TU QUY TQD… HD…" → Lưu.
   - Tạo một đơn chuyển khoản QR, quét QR bằng app ngân hàng: nội dung là "TU QUY TQD…".
   - Chuyển 1 khoản nhỏ thật → đơn tự chốt.
3. Bấm "Về chữ mặc định" ở hai ô vừa sửa → Lưu.
   - Bill in lại "Khách lẻ".
   - QR quay về nội dung cũ.

## Kết quả kiểm sau vòng sửa 1 (08.12)
- node cong_cu/thu_CHUKHACH1.js → TỔNG: 40 đạt · 0 hỏng · node cong_cu/thu_QUYENRA1.js → 77 đạt · 0 hỏng
- (cd client && npm run build) → built; dist commit cùng f496c9b3
- npm test → ĐẾM: PASS 213 · FAIL 0 · CẢNH BÁO 1 (trước vòng sửa: --day-du PASS 217 · FAIL 0 · CẢNH BÁO 1)
- python3 viec/CHU-KHACH-1/dot_bien.py → 45/45 BẮT (xem trên)
