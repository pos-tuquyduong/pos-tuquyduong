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

## Chỗ vá → đột biến (viec/CHU-KHACH-1/dot_bien.py — bảng lần đầu 39 đột biến; vòng sửa 1/2/4 thêm (bảng ở từng vòng) → cuối 52, BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0, có đối chứng xanh; BV-APP-BILL-DOC thay bằng VS-APP-BILL-DOC-CHU ở vòng 2)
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
4. (SỬA ở vòng sửa 2 — câu cũ "hợp đồng không đổi" SAI khi bill App đọc chữ đã sửa.) Nay `/api/kh` KHÔNG đổi thật: bill App (`dongHoaDon.js`) không đọc
   `chu_khach_*`, QR phiên App giữ chuỗi chuẩn (`giuCho.js`, kenh 'APP'). Đợt 2 (phiếu riêng) mở hai chỗ này + sửa HOP_DONG_API_KH.md (v11 `qr.chuoi`, v15 `trai`)
   + tăng PHIEN_BAN trong cùng PR. Hệ quả tạm: khách App thấy chữ mặc định trên bill App, bill in ở quầy / trạm in thì theo chữ đã sửa.
5. Tem in lại: `tem_in_lai` (≤ 40, ô của In bill & tem) + " · " + `tem_lan` (≤ 20) có thể dài hơn một dòng tem 40 ký tự. Trước việc này cũng đã vậy (tem_in_lai ≤ 40 + " · LẦN n"). Đề xuất: trạm in / tem tự cắt, hoặc hạ trần `tem_lan`, ở việc sau.
6. `QUA_DAI` đo MẪU chứ không đo chữ sau khi điền (`voucher` {ma}, `giao_hang` {dia_chi}). Chữ dài trên bill tự xuống dòng như trước việc này, không mất chữ.
7. MB tự thêm mã VA vào đầu nội dung chuyển khoản (QUYET_DINH 06.11). Mẫu có tiền tố đẩy mã về phía cuối. Máy CHƯA biết ngân hàng có cắt nội dung theo tổng độ dài hay không → mặc định giữ `{ma}` (mã đứng đầu). Chủ quán thử một khoản thật trước khi dùng mẫu có tiền tố.
8. Môi trường: kho mở ở dạng nông → 3 bài cũ (BH2, SAOLUUDEM1, NDAPI1) báo "bad revision" cho tới khi `git fetch --unshallow`. Không phải lỗi code.

## Chủ quán thử tay (K6 — đúng kịch bản phiếu) — trên điện thoại, đăng nhập chủ quán
1. Cài đặt › Màn khách → bấm "Chữ gửi khách" (hoặc mở /settings?the=chuKhach). Nhóm Hoá đơn, ô "Chữ thay {ten_khach} khi khách lẻ (bill + tem)":
   gõ "bạn" → khung Xem trước ngay dưới đổi "Cảm ơn quý khách!" thành "Cảm ơn bạn!" → bấm Lưu.
2. In thử bill: mở Trạm in → bấm "In thử" ở loại Bill (hoặc in một đơn khách lẻ ở quầy) → tờ in cuối có "Cảm ơn bạn!".
3. Quay lại ô đó → bấm "Về chữ mặc định" → Lưu → In thử lần nữa → tờ in lại "Cảm ơn quý khách!".
(Thêm nếu muốn: ô "Nội dung chuyển khoản trong QR" gõ "TU QUY {ma}" → ô đếm 23/25 → tạo đơn QR ở quầy, quét bằng app ngân hàng thấy "TU QUY TQD…";
chuyển 1 khoản nhỏ → đơn tự chốt. Xong bấm "Về chữ mặc định".)

## Kết quả kiểm sau vòng sửa 1 (08.12)
- node cong_cu/thu_CHUKHACH1.js → TỔNG: 40 đạt · 0 hỏng · node cong_cu/thu_QUYENRA1.js → 77 đạt · 0 hỏng
- (cd client && npm run build) → built; dist commit cùng f496c9b3
- npm test → ĐẾM: PASS 213 · FAIL 0 · CẢNH BÁO 1 (trước vòng sửa: --day-du PASS 217 · FAIL 0 · CẢNH BÁO 1)
- python3 viec/CHU-KHACH-1/dot_bien.py → 45/45 BẮT (xem trên)

## Phát hiện (thêm sau vòng soát 2)
9. `client/src/utils/chuKhach.js` `BILL = 42` trùng số với `GIOI_HAN_CHU` của hoaDon.js (hai nguồn một số). Không nhập được vì hoaDon.js nhập chuKhach.js (vòng).
   Đề xuất việc sau: dời `GIOI_HAN_CHU` sang chuKhach.js (hoặc file hằng số giấy) để hoaDon.js nhập từ đó.
10. `--day-du` CẢNH BÁO 1 = "route GET có lệnh ghi (1) — packages.js:196". File này việc này KHÔNG sửa — có từ trước.

## Soát độc lập — vòng 2 (agent /ra-soat, 08.12 — chép nguyên văn)
KHÔNG ĐẠT

Tóm tắt: Cả 7 lỗi vòng 1 đã được sửa đúng. Mình đọc code và chạy lại để kiểm.
- Bài thử: 40 đạt · 0 hỏng. Trên cây gốc c26f944: 1 đạt · 21 hỏng.
- Đột biến của máy: BẮT 45/45.
- `--day-du`: PASS 217 · FAIL 0 · CẢNH BÁO 1, dist khớp src.

Đường tiền ổn: nội dung chuyển khoản trong QR không thể làm webhook ghép sai đơn.

Còn 1 lỗi NẶNG, thuộc loại ngoài Phạm vi. Đây là việc cần chủ quán / chat quyết, không phải lỗi code: bản vá đổi nội dung mà cổng `/api/kh` trả cho App. Trong khi đó hợp đồng ghi chữ cố định, còn phiếu ghi "Không đổi /api/kh".

Còn vài lỗ bài thử NHẸ. Mình tự cài 8 đột biến (chép ra thư mục nháp), cả 8 SỐNG trên bài này. Lỗi 2–4 dưới đây gom 4 lỗ đáng vá; 4 đột biến còn lại để ở NGHI NGỜ.

LỖI TÌM ĐƯỢC:
1. viec/CHU-KHACH-1/trang_thai.md:122 (Phát hiện 4: "hợp đồng HOP_DONG_API_KH.md không đổi") + server/utils/dongHoaDon.js:20 + server/utils/giuCho.js:148
   — Câu Phát hiện 4 sai so với hợp đồng.
   - HOP_DONG_API_KH.md:504 (Ghi chú v11): "Nội dung chuyển khoản trong `qr.chuoi`: `TQD<…> APP<4 số>`". Nay `qr.chuoi` (donApp.js:92 `chuoi: p.qr`) mang cả mẫu của quán, ví dụ "ABCDEFGH TQD… APP0016".
   - HOP_DONG_API_KH.md:452 (v15): `trai = "Voucher <MÃ>"` và `"Giảm phí giao"`. Nay hai chữ này sửa được trong Cài đặt và đi ra `hoa_don[]` của `GET /don/:ma`.
   - utils/dongHoaDon.js và utils/giuCho.js nằm trong danh sách DOC_TU_CODE của hợp đồng (HOP_DONG_API_KH.md:6).
   - LUAT_XAY_APP §2: PR đổi hàm tạo dữ liệu trả cho App KH thì phải sửa hợp đồng, tăng PHIEN_BAN và ghi nhật ký trong cùng PR. Nhưng phiếu ghi "KHÔNG làm: Không đổi /api/kh", và HOP_DONG_API_KH.md không nằm trong Phạm vi.
   - Dạng dữ liệu không đổi, mặc định giữ chữ cũ, App chỉ vẽ / không đọc nội dung QR. Vì vậy rủi ro thực tế thấp, nhưng máy không được tự kết luận "không đổi hợp đồng".
   - Cần chủ quán / chat chọn một trong hai:
     (a) cho phép thêm Ghi chú v46 vào hợp đồng ngay trong PR này. Đây là đề xuất của mình: "bill App = bill in" là đúng ý phiếu.
     (b) hoặc giữ đường App ở chữ mặc định.
   — Khuôn: K1 + ngoài Phạm vi. NẶNG (chỉ để ghi `## Câu hỏi`, không phải sửa code).
2. server/utils/manKhach.js:172-173 (nhánh `ten('mk_uu_dai')` và `ten('mk_hang_chung')`) — đường thật của 2 nhánh mặc định chưa có ca nào.
   - D1/D2 (cong_cu/thu_CHUKHACH1.js:268) luôn có `customer_tier` và `discount_code`.
   - C11 chỉ gọi `chuDien`, không đi qua `dungTuThan`.
   - Mình cài 2 đột biến, đều SỐNG:
     - MY-HANG-CHUNG `ten('mk_hang', {})`: màn khách in "Hạng".
     - MY-UU-DAI `ten('mk_ma', {})`: màn khách in "Mã".
   - Cách vá: thêm một ca D với máy tính đơn giả không có hạng, không có mã, nhưng `tier_discount > 0` và `discount_amount > 0`.
   — Khuôn: K3 (dò chuỗi vắng, không khoá nhánh — BAO-1a). NHẸ.
3. cong_cu/thu_CHUKHACH1.js:96 (A6) — phép này chỉ dò xem có chữ "chu_khach" trong thân `docCaiDatIn` / `docCaiDat` hay không.
   - Đột biến MY-TRAM-IN-SAI-MAU: hangDoiIn.js:165 `'chu\\_khach\\_%'` → `'chu\\_khach\\_x%'`. SỐNG: trạm in vẫn in chữ mặc định mà A6 vẫn xanh.
   - Cách vá: gọi thật `hangDoiIn.docCaiDatIn()` và `dongHoaDon` `docCaiDat` trên kho tạm có một khoá chu_khach_*.
   — Khuôn: K3 (mới kiểm marker). NHẸ.
4. cong_cu/thu_CHUKHACH1.js:217 (C5) — ca thử đường song song chỉ thử một khoá `chu_khach_khach_le`.
   - Đột biến MY-SONG-SONG-HEP: settings.js:166 `startsWith('chu_khach_')` → `startsWith('chu_khach_k')`. SỐNG.
   - Hậu quả nếu xảy ra: người có `manage_settings` ghi thẳng `chu_khach_ck`, `chu_khach_mk_*`… qua PUT /settings, lách luật thẻ và trần. Riêng QR vẫn có khoá lúc dùng nên tiền không lệch.
   - Cách vá: thêm ca `chu_khach_ck` (hoặc một khoá `mk_*`).
   — Khuôn: K3 (ca chặn chưa đủ đầu vào). NHẸ.
5. server/utils/chuKhach.js:62 — export `CK_MAU` không có chỗ nào dùng (grep server, cong_cu, client/src: 0 chỗ). Code chết (LUAT §3). NHẸ.
6. viec/CHU-KHACH-1/trang_thai.md, mục "Chủ quán thử tay" — thao tác chưa theo đúng kịch bản K6 của phiếu.
   - Phiếu: sửa "Cảm ơn quý khách" cuối hoá đơn → xem trước → **In thử bill** → "Về chữ mặc định". Chữ "quý khách" ứng với ô `quy_khach`.
   - Bản ghi lại sửa ô "Khách lẻ" và không có bước In thử.
   — Khuôn: K6. NHẸ.
7. viec/CHU-KHACH-1/trang_thai.md, mục "Kết quả kiểm sau vòng sửa 1" — chỉ ghi kết quả `--day-du` của TRƯỚC vòng sửa, không ghi lần sau vòng sửa (LUAT §6.3).
   - Mình chạy lại trên HEAD 9248efe8: PASS 217 · FAIL 0 · CẢNH BÁO 1, "dist đã commit KHỚP với src hiện tại".
   — Khuôn: K6 (hồ sơ). NHẸ.

Kiểm lại từng lỗi vòng 1 (đọc code, không tin bảng):
- Trần CK:
  - client/src/utils/chuKhach.js `DAI_MA_CK = 16`, `daiCk` dùng chung cho luật và ô đếm. Đúng với helpers.js:22-36: kênh APP có 3 chữ, số tối đa 9999 (capSoHoaDon ném nếu vượt) → mã dài nhất 16.
  - Bundle dist có `Zb=16`.
  - Ca ngay trên (B10 "dài 26") và ngay dưới (B11, D3 APP đúng 25) đều có. VS-CK-MA-HD-15 BẮT.
- Màn khách và QR đi đường thật:
  - D1/D2 gọi `MK.baoPhien` thật. Chỉ `taoDon` bị thay qua require.cache (thu:270-276), và manKhach được nạp lại để nhận bản giả đó. `docCaiDatChu`, `tenDongVoucher`, `pos_discount_codes` đều là thật.
  - D3 gọi `taoPhien` thật → sepay.taoQr → tách trường 62.08 của VietQR.
  - Không có chỗ "bài tự gắn rồi tự đo".
  - 4 đột biến người soát vòng 1 cài nay đều BẮT.
- C11: đã đổi tên.
- ChuKhach.jsx:29: ô đếm dùng `daiCk`.
- PUT trong một giao dịch: routes/chu-khach.js:25-36.
- inPhieu.js:53 `KHACH_LE = TEN_KHACH_LE_LUU`.
- ke_hoach.md: số dòng trích ở c26f944 khớp hết. Mình in lại hoaDon.js:186/204/207/208/219/258/259/284, inPhieu.js:161, helpers.js:36, giuCho.js:130/144, manKhach.js:135/169/170 — tất cả đúng.

Đường tiền:
- Máy chủ không tin chữ quầy gửi. `chuKhach.kiem` (server/utils/chuKhach.js:43-50) chạy lại luật danh mục, rồi đọc ngược bằng `docNoiDung` thật với cả mẫu HD lẫn APP.
- `noi_dung` lưu vẫn là chuỗi chuẩn (giuCho.js:131-133). Webhook so BẰNG như cũ (sepay.js:38-42).
- Lúc dùng, mẫu được kiểm lại cả hai lớp (chuKhach.js:31-35). Mẫu ghi lách cửa thì QR quay về chuỗi chuẩn (C8).
- Một tiền tố cố tình tạo trận khớp giả cần tối thiểu 14 ký tự ("TQDJAN01HD0001"). Cộng mã ≥ 15 thì vượt 25 → bị luật ngân hàng chặn.
- payOS giữ nguyên `TQD<id>`. Chỉ có một chỗ tạo QR: grep `taoQr` / `dungVietQr` → giuCho.js:149.

K5 (luồng hợp lệ):
- PUT /settings không có khoá chu_khach_* vẫn 200 (C5).
- Mẫu CK lưu theo trần cũ 15: tính năng chưa gộp nên trên production không có dữ liệu cũ → không ai bị ảnh hưởng. Nếu có, ô đếm hiện đỏ, nút Lưu bị chặn với CK_SAI_LUAT, QR rơi về chuỗi chuẩn (an toàn).
- Mặc định `{ma}` luôn qua.

NGHI NGỜ:
- MY-BO-GIAO-DICH (chu-khach.js:25 bỏ giao dịch) SỐNG. Khớp với dòng "CHƯA KIỂM" máy đã tự ghi.
- MY-QR-NUOT-LOI (giuCho.js:148 bỏ `.catch`) SỐNG: nhánh "đọc mẫu lỗi → dùng chuỗi chuẩn" không có ca thử nào.
- MY-BO-APP-DOI-SOAT (chuKhach.js:48 bỏ CK_MAU_APP) SỐNG. Mình cho là đột biến tương đương, vì mẫu regex dùng chung `(HD|APP)`.
- MY-VC-O-MA-LO-MA (màn khách lộ mã voucher gõ ở ô mã) SỐNG trên bài này. Có thể đã được thu_QUET2.js:263 T7c canh, nhưng mình chưa chạy bài đó với đột biến.
- manKhach.js:167: `docCaiDatChu` nằm trong `try` và chạy sau khi `hien.tong` đã có giá trị. Kho lỗi đúng lúc đó → danh sách giảm rỗng nhưng tổng đã trừ giảm. Hiếm xảy ra.
- client/src/utils/chuKhach.js:13: `BILL = 42` khai lần hai (trùng `GIOI_HAN_CHU` của hoaDon.js) — hai nguồn cho một số.
- Ngân hàng (MB thêm mã VA ở đầu) có cắt nội dung theo tổng độ dài không — chưa có căn cứ (Phát hiện 7).

NGHIỆM THU: 6/6 mục có bằng chứng · mục thiếu: không.
- K1 có: bảng kê ke_hoach.md, số dòng đã kiểm.
- K2 có: A9/A9b, B7, B12, C4, C9, C10.
- K3 có: B1/B5/C6/C11/C12/D1 so BẰNG; B8–B11, D3 cho trần; B10/C4b/C8 cho luật CK. Còn lỗ ca ở lỗi 2.
- K4 có: A8, C1, C2, QUYENRA1 T1c/G2a, chú thích hẹn nhật ký ở chu-khach.js:7. NHATKY-CAIDAT-1 "dang_mo" (TIEN_DO_POS.json:1559).
- K5 có: đỏ trên gốc (mình tự chạy lại: 1 đạt · 21 hỏng), 45/45 BẮT, npm test 213/0 (theo trang_thai), build + `--day-du` 217/0 (mình chạy). `cong.js chay`: chưa chạy, không tính thiếu.
- K6 có thao tác ghi, nhưng lệch kịch bản phiếu (lỗi 6).

CHƯA SOÁT ĐƯỢC:
- Nội dung dòng CẢNH BÁO 1 của `--day-du`: bộ lọc grep của mình bỏ mất dòng "  ! …". Chạy lại mất hơn 10 phút. Rất có thể là cảnh báo môi trường (.claude/tu_chay), vì vòng 1 cũng thấy 1 cảnh báo.
- `node tu_chay/cong.js chay`.
- Ngân hàng / VietQR thật, Turso / Render, giao diện thật trên điện thoại.
- Rollback khi PUT lỗi giữa chừng.
- Mình không chạy `npm test` riêng; dựa vào `--day-du` (đã gồm npm test).

BÀI HỌC:
- KHOÁ: Mỗi nhánh của chỗ dựng chữ (có hạng / không hạng, có mã / không mã / voucher ở ô mã) cần một ca chạy qua đường thật. Phép "vắng chuỗi cứng" không thay được ca đó. Đột biến bắt buộc: MY-HANG-CHUNG, MY-UU-DAI.
- KHOÁ: Phép "đọc thêm khoá X" phải gọi chính hàm đọc trên kho tạm, không dò chữ trong thân hàm. Ca chặn theo tiền tố khoá phải thử ít nhất hai khoá khác nhau, trong đó có khoá nguy hiểm nhất (`chu_khach_ck`).
- NGUYÊN TẮC: Trước khi viết "hợp đồng không đổi", grep HOP_DONG_API_KH.md tìm (a) tên file mình sửa trong DOC_TU_CODE, (b) chữ / định dạng cố định mà bản vá biến thành tuỳ chỉnh. Có thì đó là câu hỏi cho chủ quán / chat (luật §2 hoặc ngoài Phạm vi), không phải một dòng Phát hiện.

## Vòng sửa 2 (theo soát vòng 2)
| Lỗi soát nêu | Sửa | Ca thử | Đột biến |
|---|---|---|---|
| 1 NẶNG: bản vá đổi chữ ra `/api/kh` (bill App + `qr.chuoi` App) trong khi phiếu ghi "KHÔNG làm: Không đổi /api/kh (đợt 2)" | Làm ĐÚNG phiếu (phương án b của người soát — không phải tự chọn: phiếu đã cấm): `dongHoaDon.js` docCaiDat KHÔNG đọc `chu_khach_*`; `giuCho.js` QR phiên `kenh 'APP'` giữ chuỗi chuẩn. Hợp đồng không đổi thật; đợt 2 mở hai chỗ này cùng sửa HOP_DONG_API_KH.md | A6 (vắng), D5 chạy SQL thật: trạm in lấy được khoá, bill App không · D3: QR App = chuỗi chuẩn | VS-APP-BILL-DOC-CHU (thay BV-APP-BILL-DOC) · VS-QR-APP-MAU |
| 2 nhánh không hạng / không mã chưa có ca | D4 (baoPhien thật, máy tính đơn giả không hạng, không mã) | D4 | BV-MK-HANG-CHUNG · BV-MK-UU-DAI |
| 3 A6 chỉ dò chữ | D5 lấy NGUYÊN câu SQL trong thân hàm, chạy trên kho tạm | D5 | VS-TRAM-IN-SAI-MAU |
| 4 C5 một khoá | C5 thêm `chu_khach_ck` | C5 | VS-SONG-SONG-HEP |
| 5 export CK_MAU chết | bỏ khỏi module.exports | — | — |
| 6 K6 lệch kịch bản phiếu | viết lại mục thử tay theo đúng phiếu (dưới) | — | — |
| 7 thiếu `--day-du` sau vòng sửa | ghi dưới | — | — |
| NGHI NGỜ: giao dịch PUT, `.catch` của QR, CK_MAU_APP, voucher ô mã, BILL = 42 | không sửa: giao dịch + `.catch` → CHƯA KIỂM (không dựng được lỗi kho tất định); CK_MAU_APP tương đương (người soát nêu); voucher ô mã có bài QUET2 canh; BILL 42 không nhập được GIOI_HAN_CHU (hoaDon.js nhập chuKhach.js → vòng) — Phát hiện 9 | — | — |

Đột biến sau vòng sửa 2: 50 tên. Tên mới / đổi: VS-APP-BILL-DOC-CHU (thay BV-APP-BILL-DOC) · BV-MK-HANG-CHUNG · BV-MK-UU-DAI · VS-SONG-SONG-HEP · VS-TRAM-IN-SAI-MAU · VS-QR-APP-MAU.

## Soát độc lập — vòng 3 (agent /ra-soat, 08.12 — chép nguyên văn)
KHÔNG ĐẠT — vì còn lỗi NHẸ. Không có lỗi NẶNG nào: không còn đường nào làm đổi dữ liệu `/api/kh` trả cho App, đường tiền an toàn, dist khớp src. Chỗ yếu chính: bài thử khoá cam kết "không đổi /api/kh" chưa đúng cách. Mình viết hai đột biến giữ nguyên câu SQL mà đổi hành vi, cả hai đều SỐNG. Một trong hai làm bill App đổi chữ thật: mình đã chạy hàm thật để đo. Mọi lỗi đều NHẸ, nên đủ điều kiện làm vòng sửa 4 ngay trong phiếu theo LUAT §6.5.

Những gì mình tự chạy lại trên HEAD b3e23e71:
- Bài thử `thu_CHUKHACH1.js`: 42 đạt · 0 hỏng, chạy 4 lần, lần nào cũng xanh.
- `thu_QUYENRA1.js`: 77 đạt · 0 hỏng.
- Trên cây gốc (`--cay-goc c26f944`): 1 đạt · 23 hỏng, khớp `bang_chung_do.txt`.
- `dot_bien.py` chạy đủ: 50 đột biến, BẮT 50 · SỐNG 0 · HỎNG 0 · LẠC 0, có đối chứng xanh.
- `npm test`: PASS 213 · FAIL 0 · CẢNH BÁO 1. Cảnh báo đó là `packages.js:196`, có từ trước việc này.
- Build lại client ra thư mục nháp: tên băm các file .js trùng hết với `client/dist/assets`.
- Kho vẫn sạch (`git status` rỗng).

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_CHUKHACH1.js:300-304 (D5) + :96-97 (A6) — D5 không gọi hàm đọc thật. Nó dùng regex chép câu `query("…")` ĐẦU TIÊN trong thân hàm rồi chạy trên kho tạm; A6 chỉ dò chữ "chu_khach". Như vậy chỉ khoá đúng một dạng chữ của câu SQL. Người soát vòng 2 đã đề nghị gọi thật `docCaiDatIn` / `docCaiDat`, nhưng vòng sửa 2 không làm.
   Mình cài hai đột biến trên bản chép trong thư mục nháp, cả hai SỐNG (42 đạt · 0 hỏng):
   (a) MY-APP-BILL-QUA-HAM — thêm `Object.assign(s, await require('./chuKhach').docCaiDatChu())` vào cuối `dongHoaDon.js` docCaiDat. Mình đo bằng `dongHoaDonKhach` thật trên kho tạm có `chu_khach_ma_gd = 'MA NGAN HANG'`:
       - code HEAD: dòng ma_gd ra `trai: "Mã GD"`;
       - bản đột biến: ra `trai: "MA NGAN HANG"`.
       Tức là `hoa_don[]` của GET /don/:ma đổi, đúng lỗi NẶNG của vòng 2, mà bài vẫn xanh.
   (b) MY-TRAM-IN-LOC — `hangDoiIn.js:165` giữ nguyên câu SQL nhưng bỏ khoá: `if (!r.key.startsWith('chu_')) settings[r.key] = r.value`. Khi đó trạm in in chữ mặc định, bước 2 của thao tác thử tay (In thử ở Trạm in) hỏng, bài vẫn xanh.
   Cách vá: D5 gọi `dongHoaDonKhach` (đã export, dongHoaDon.js:66) trên một đơn có ma_gd / voucher khi kho có khoá chu_khach_*, so BẰNG chữ mặc định; trạm in đi qua hàm export của hangDoiIn. Lấy (a) và (b) làm đột biến bắt buộc.
   — Khuôn K3 (tên ca nói "bill App KHÔNG lấy", máy chỉ đo một bản chép câu SQL — HOC/BAO-1a). — NHẸ (code hiện tại đúng, nhưng chốt cho ràng buộc "không đổi /api/kh" còn lỗ).
2. viec/CHU-KHACH-1/trang_thai.md — dòng 7 của bảng "Vòng sửa 2" ghi "ghi dưới", nhưng file dừng ở dòng "Đột biến sau vòng sửa 2: 50 tên." Không có mục kết quả kiểm SAU vòng sửa 2: thiếu npm test, build, `--day-du`, và cũng không ghi số BẮT của 50 đột biến. Mục kết quả cuối cùng vẫn là "sau vòng sửa 1" (dòng 138-142), và mục đó cũng không có `--day-du` chạy sau khi sửa. Đây đúng là lỗi 7 của vòng 2, chưa sửa. — K6 (hồ sơ, LUAT §6.3) — NHẸ.
3. Câu cũ chưa sửa sau vòng sửa 2 — K1/K4 (sửa một câu thì phải grep cả file) — NHẸ:
   - ke_hoach.md:58-59 vẫn ghi "trạm in hangDoiIn.docCaiDatIn + bill App dongHoaDon.docCaiDat thêm khoá chu_khach_%". Code và phiếu thì ngược lại (dongHoaDon.js:17-19).
   - thu_CHUKHACH1.js:9 (đầu file): "đường đọc cài đặt in của trạm + bill App có khoá chu_khach_" — nay là ngược lại.
   - client/src/utils/chuKhach.js:58-59 giải thích trần bằng "tính theo HD thì QR đơn App vượt trần 1 ký tự", trong khi QR App không còn dùng mẫu (giuCho.js:149 `kenh !== 'APP'`). Nghĩa là DAI_MA_CK=16 nay chỉ áp cho mã HD dài 15. Chặt hơn 1 ký tự thì vẫn an toàn, nhưng lời giải thích sai và cần ghi rõ là "giữ cho đợt 2".
   - ke_hoach.md:46,58 gọi hàm là `docChuKhach`, tên thật là `chuKhach`.

NGHI NGỜ:
- giuCho.js:149 `.catch(() => phien.noi_dung)` — đột biến bỏ `.catch` vẫn SỐNG (mình chạy lại). Nhánh "đọc mẫu lỗi thì dùng chuỗi chuẩn" chưa có ca nào; máy đã ghi CHƯA KIỂM.
- server/utils/chuKhach.js:18,48 — phép đọc ngược dùng `CK_MAU_APP` nay không đường thật nào cần, vì App không dùng mẫu. Đột biến bỏ nó SỐNG; nhiều khả năng là đột biến tương đương (regex dùng chung `(HD|APP)`).
- manKhach.js:167 (`docCaiDatChu` nằm trong try, chạy SAU khi đã có `hien.tong`) — nghi ngờ của vòng 2 không được trả lời trong bảng vòng sửa 2. Trước bản vá, khối này cũng đã có truy vấn kho, nên rủi ro thêm là nhỏ.
- ChuKhach.jsx:86 và nhãn "Nội dung chuyển khoản trong QR": màn không nói cho chủ quán biết QR App và bill App vẫn giữ chữ mặc định (chỉ ghi ở Phát hiện 4). Xem trước CK hiện mẫu bất kể cổng QR nào; nếu bật lại payOS thì mẫu không có tác dụng.
- MB tự chèn mã VA vào đầu nội dung (QUYET_DINH 06.11). Mẫu có chữ đứng trước `{ma}` thì chuỗi dài thêm khoảng 11 ký tự, và chưa biết ngân hàng có cắt hay không (Phát hiện 7). Mặc định `{ma}` vẫn an toàn.

NGHIỆM THU: 6/6 mục có bằng chứng · mục thiếu: không. Riêng K5 thiếu kết quả `--day-du` trong hồ sơ sau vòng sửa 2 (lỗi 2) và mục "/ra-soat ĐẠT" chưa có; `node tu_chay/cong.js chay` chưa chạy (không tính thiếu).
- K1: bảng kê ke_hoach.md. Mình kiểm "Khách lẻ" lưu ở hoaDon.js:127 và orders.js:1170.
- K2: màn ChuKhach.jsx (6 nhóm, xem trước bằng dungHoaDon/HoaDonTo/dungTem + cửa xem-trước, nút "Về chữ mặc định"); ca B7, B12, C9, C10, A9b.
- K3: so BẰNG ở B1/B5/C6/C11/D1/D4; trần ở B8/B9/B10/B11/B13/C4; luật CK hai lớp ở B10/C4b/C7/C8. Đột biến VS-CK-MA-HD-15 BẮT (mình chạy lại).
- K4: danhSachQuyen.js (0/0), C1/C2, QUYENRA1 77/0, chú thích hẹn nhật ký ở chu-khach.js:7.
- K5: đỏ trên gốc (1 đạt · 23 hỏng), 50/50 BẮT, npm test 213/0/1, build khớp.
- K6: trang_thai mục "Chủ quán thử tay" đúng kịch bản phiếu. Mình kiểm đường In thử trạm in: hangDoiIn.js:183 duLieuThu → docCaiDatIn → VeTrang.jsx:53 danhSachTo.

Từng mục được hỏi (file:dòng):
1. K3: D3 đo đúng đường thật — `taoPhien` thật → sepay.taoQr → tách trường 62.08 (thu:307-325); đột biến VS-QR-APP-MAU BẮT. D4 đi `baoPhien` thật với máy tính đơn giả (thu:293-299); BV-MK-HANG-CHUNG và BV-MK-UU-DAI BẮT. C5 có thêm `chu_khach_ck` (thu:219); VS-SONG-SONG-HEP BẮT. D5 thì chưa đạt, xem lỗi 1.
2. K4: đường ra /api/kh — routes/kh/** không đổi.
   - QR chỉ ra App qua `qrCua` khi `r.ma_app` (donApp.js:92,527,338).
   - Phiên App chỉ tạo ở donApp.js:401 với kenh 'APP', và nhánh đó giữ chuỗi chuẩn (giuCho.js:149).
   - Bill App: dongHoaDon.js:20-24 chỉ đọc `invoice%` + store_*. Mình đo `dongHoaDonKhach` thật: ra "Mã GD" dù kho có chu_khach_ma_gd. Hàm `detTo` không đẩy `dau.giao` ra App.
   - manKhach chỉ đi ra /api/pos/man-khach (index.js:133), không qua /api/kh.
   - Chỉ có một chỗ dựng QR có nội dung: giuCho.js:150.
   - Ghi pos_settings: PUT /settings có chặn ở settings.js:166; các chỗ ghi khác (kho, tiers, chuong-trinh, quang-cao, khoaSaoLuu) đều dùng khoá cố định.
   - Không màn quầy nào PUT lại toàn bộ cài đặt: InvoiceSettings.jsx:354 chỉ gửi invoice_*.
3. K5: `kenh !== 'APP'` chỉ loại đúng phiên App. Quầy đi kenh mặc định 'HD' (thanh-toan.js:77). Bỏ chu_khach khỏi docCaiDat thì App giữ chữ mặc định, không chặn luồng nào. PUT /settings khoá khác vẫn 200 (C5).
4. K1: xem lỗi 3.
5. Đường tiền — nội dung QR không làm webhook ghép sai đơn:
   - `noi_dung` lưu vẫn là chuỗi chuẩn (giuCho.js:133).
   - Lúc lưu: luật ngân hàng (client/src/utils/chuKhach.js) + đọc ngược bằng `docNoiDung` thật (server/utils/chuKhach.js:43-50).
   - Lúc dùng: kiểm lại cả hai lớp (server/utils/chuKhach.js:31-35).
   - `docNoiDung` lấy trận khớp đầu tiên (sepay.js:14,36-40). Muốn tạo một trận khớp giả ở phía trước thì tiền tố cần ít nhất 14 ký tự; cộng mã 15 là vượt 25 → bị chặn.
   - payOS và App giữ nguyên.
6. P1: build lại ra thư mục nháp, tên băm trùng dist. Vòng sửa 2 không đụng client/src.
7. Nghiệm thu: như trên.
8. Đơn giản: không thấy phần rườm rà. Đọc ngược bằng CK_MAU_APP và DAI_MA_CK=16 nay chỉ để chuẩn bị cho đợt 2 — giữ được, nhưng phải ghi rõ lý do (lỗi 3).

CHƯA SOÁT ĐƯỢC:
- Mình không chạy `--day-du` (bước so dist và giả lập quầy); thay bằng npm test + build so băm tay.
- `node tu_chay/cong.js chay`.
- Ngân hàng / VietQR / Tingee thật và chuyện MB cắt nội dung; Turso / Render.
- Giao diện thật trên điện thoại (không có Chromium).
- Rollback giữa chừng của PUT chữ.

BÀI HỌC:
- KHOÁ: ràng buộc "đường X KHÔNG đọc / KHÔNG đổi Y" phải khoá bằng ĐẦU RA của hàm export trên đường đó (`dongHoaDonKhach` → `hoa_don[]`), không bằng câu SQL chép từ mã nguồn. Đột biến bắt buộc: "thêm đường đọc qua hàm phụ" và "giữ câu SQL nhưng lọc kết quả".
- NGUYÊN TẮC: cách vá do người soát đề nghị ("gọi thật hàm") mà làm bản rút gọn ("chạy câu chép ra") thì phải tự dựng lại đúng đột biến của người soát VÀ một đột biến lách bản rút gọn trước khi ghi "đã sửa". Hàng "ghi dưới" trong bảng vòng sửa phải trỏ tới một mục có thật trong cùng commit.
```

## Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ: chat soát thay, không gọi agent soát nữa)
| Lỗi vòng 3 | Sửa | Ca | Đột biến |
|---|---|---|---|
| 1 D5 chép câu SQL thay vì gọi hàm thật | D5 đo ĐẦU RA hàm export trên đơn thật ở kho tạm có `chu_khach_khach_le`: `dongHoaDonKhach` (bill App → /api/kh) dòng khách = "Khách lẻ" mặc định; `tramNhan` (trạm in) nhận `du_lieu.settings.chu_khach_khach_le` = chữ đã sửa | D5 | VS-APP-BILL-QUA-HAM (= MY-APP-BILL-QUA-HAM) · VS-TRAM-IN-LOC (= MY-TRAM-IN-LOC) · VS-APP-BILL-DOC-CHU · VS-TRAM-IN-SAI-MAU (giữ) |
| 2 thiếu kết quả kiểm sau vòng sửa | mục "Kết quả kiểm cuối" dưới | — | — |
| 3 câu cũ (ke_hoach.md đường App + tên hàm, đầu bài thử, chú thích trần CK) | sửa cả ba file; chú thích trần ghi rõ "giữ 16 cho đợt 2"; tên ca A6 trỏ D5 | — | — |
| NGHI NGỜ (`.catch` QR, CK_MAU_APP, manKhach try, màn không nói App giữ mặc định, MB) | không sửa (ngoài đúng các lỗi vòng 3 nêu — §6.5): `.catch` → CHƯA KIỂM; CK_MAU_APP giữ cho đợt 2 (tương đương); manKhach try có từ trước; ghi chú trên màn → Phát hiện 11; MB → Phát hiện 7 | — | — |

Đột biến cuối: 52 tên — chạy đủ 08.12: BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 42 đạt · 0 hỏng).
SOÁT LẦN CUỐI: chat soát thay

## Phát hiện (thêm sau vòng soát 3)
11. Màn Chữ gửi khách chưa ghi cho chủ quán biết: QR của đơn App và bill trong App vẫn giữ chữ mặc định (đợt 2). Nếu bật lại payOS thì mẫu nội dung CK không có tác dụng (payOS giữ `TQD<id>`). Đề xuất: thêm một dòng giải thích ở nhóm Chuyển khoản khi làm đợt 2.

## Kết quả kiểm cuối (08.12, sau vòng sửa 4 — trên HEAD đã push)
- node cong_cu/thu_CHUKHACH1.js → TỔNG: 42 đạt · 0 hỏng (trên gốc c26f944: 1 đạt · 23 hỏng — bang_chung_do.txt)
- node cong_cu/thu_QUYENRA1.js → 77 đạt · 0 hỏng (trên gốc: 75 đạt · 2 hỏng — T1c, G1a)
- python3 viec/CHU-KHACH-1/dot_bien.py → tổng 52 · BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 42 đạt · 0 hỏng)
- npm test → ĐẾM: PASS 213 · FAIL 0 · CẢNH BÁO 1
- node kiem_tra_truoc_khi_giao.js --day-du → ✓ dist đã commit KHỚP với src hiện tại · ĐẾM: PASS 217 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 — có từ trước, Phát hiện 10)
- Cổng lần 1 (`node tu_chay/cong.js chay . 8a1b696f HEAD viec/CHU-KHACH-1`) đỏ 2 dòng A16 (dòng SỐ CA thiếu đường dẫn `cong_cu/`) → sửa ce6c8922. Cổng lần 2:
  · CẢNH BÁO A16: `cong_cu/thu_CHUKHACH1.js` chạy trên gốc in 24 ca ≠ 42 ca ở head — bài dừng sớm trên gốc thì bỏ qua (đúng: gốc chưa có chuKhach.js — ghi chú trong bang_chung_do.txt)
  ✓ CỔNG CHẠY ĐẠT

## Nghiệm thu — đếm đủ từng mục
- K1 bảng kê: `ke_hoach.md` mục "K1 · Bảng kê chữ khách đọc mà POS viết cứng" — mỗi chữ: chỗ dựng (file:dòng), khoá cài đặt, nhóm.
- K2 màn + xem trước + về mặc định + thẻ + 400: `ChuKhach.jsx` (6 nhóm, ô đếm, "Về chữ mặc định"), `Settings.jsx:1773` thẻ, xem trước qua `POST /settings/chu-khach/xem-truoc`
  (`server/utils/chuKhach.js:52-59` gọi chính `noiDungQr`/`chuDien`) + bill/tem dựng bằng `dungHoaDon`/`dungTem` thật ở quầy. Ca: phần A (tĩnh, đỏ trên gốc), B (thẻ lạ → 400 THE_LA,
  thiếu thẻ → 400, khoá lạ → 400, PUT /settings với chu_khach_* → 400), xem trước = hàm thật.
- K3 mặc định = chữ hôm nay, trần, luật CK: phần C (so BẰNG chữ viết tay), B10/B11/B13 + C4 (CK: dấu, thường, ký tự lạ, thiếu/2 {ma}, dài 26 mã App → chặn; 25 qua), C4b lớp đối soát, D3 QR thật.
- K4 quyền: `danhSachQuyen.js:41` `sua_chu_khach` mặc định TẮT; `chu-khach.js:18,44` checkPermission; chủ quán luôn qua; lời nhắc NHATKY-CAIDAT-1 `chu-khach.js:7`. Ca phần D quyền
  (quản lý không quyền 403 · có quyền 200 · chủ quán 200 · nhân viên 403) + QUYENRA1 KHOA_CHOT.
- K5 cổng: bài đỏ trên gốc (bang_chung_do.txt), 52 đột biến BẮT, npm test, build, --day-du, /ra-soat 3 vòng + vòng sửa 4 (chat soát thay), cong.js chay (trên).
- K6 thử tay: mục "Chủ quán thử tay" ở trên — CHỦ QUÁN làm, máy chưa làm.

## Bài học
- KHOÁ 1 (đã làm): trần độ dài nội dung CK tính theo mã DÀI NHẤT (App 16), không theo một mẫu dữ liệu (HD 15) — ca B10 "dài 26 — mã App" + đột biến VS-CK-MA-HD-15.
- KHOÁ 2 (đã làm): ràng buộc "đường X KHÔNG đọc Y" khoá bằng ĐẦU RA hàm export thật (D5 `dongHoaDonKhach` / `tramNhan`), không bằng câu SQL chép — đột biến VS-APP-BILL-QUA-HAM, VS-TRAM-IN-LOC.
- NGUYÊN TẮC 1 (đề xuất — KHUON_LOI.md ngoài Phạm vi): K1 · Hằng số độ dài / trần lấy từ MỘT mẫu dữ liệu. Đã gây: CHU-KHACH-1 vòng 1 tính trần CK theo mã HD 15 ký tự, mã App 16.
  Chặn: liệt kê mọi nguồn sinh giá trị (mọi kênh) trước khi đặt hằng số; ca ngay trên trần dùng nguồn dài nhất.
- NGUYÊN TẮC 2 (đề xuất): K4 · Đụng hàm dựng dữ liệu dùng chung → grep `HOP_DONG_API_KH.md` / chỗ gọi từ `routes/kh/` TRƯỚC khi sửa. Đã gây: vòng 2 bill App (/api/kh) đổi theo cài đặt
  trong khi phiếu cấm đổi /api/kh. Chặn: bảng kê chỗ dựng ghi cột "ai gọi" (quầy / trạm in / /api/kh).
- NGUYÊN TẮC 3 (đề xuất): K3 · Làm bản rút gọn cách vá người soát đề nghị → phải dựng lại đúng đột biến của người soát + một đột biến lách bản rút gọn (vòng 3: D5 chép SQL).
- BỎ 1: người gác chặn (B-PHANTICH, B-CD-VITRI, GIT-RM --cached, B-CHUONGTRINH for/until, SED-I) — đều có cách đơn giản theo luật, không lặp thành lỗi.
- BỎ 2: kho mở NÔNG làm 3 bài cũ đỏ "bad revision" — bước 1.3 của /lam-viec đã có cách (unshallow).
- BỎ 3: neo đột biến cũ chết sau khi đổi PUT sang giao dịch (VS-VE-MAC-DINH-CHI-O-TRONG HỎNG) — bộ đột biến tự báo HỎNG, đã sửa neo.
- BỎ 4: vượt ngân sách code ~28% (+385 so ~300) — phần lớn là màn mới + route; bài thử +366 trong 400.
- BỎ 5: cổng A16 đòi dòng `SỐ CA` đủ đường dẫn bài (`cong_cu/thu_X.js`) — máy ghi tên ngắn lần đầu; thông báo cổng đã rõ.

## Báo cáo 7 mục
VIỆC:        CHU-KHACH-1 — chữ gửi khách sửa được trong Cài đặt (đợt 1 phía POS)
ĐÃ SỬA:      client/src/utils/chuKhach.js (mới) — danh mục một nguồn: khoá, mặc định = chữ hôm nay, trần, thẻ cho phép, luật CK (`dungLuatCk`/`daiCk`, mã dài 16)
             client/src/utils/hoaDon.js:8,187,205-220,260-261,286 — bill/tem lấy chữ từ cài đặt (quý khách, khách lẻ, voucher, giao, Mã GD, Ahamove, giảm ship)
             client/src/utils/inPhieu.js:12,53,162 — tem in lại "LẦN n" từ cài đặt; mốc "Khách lẻ" một nguồn
             client/src/pages/CaiDat/ChuKhach.jsx (mới) + theCaiDat.js:9 + Settings.jsx:90,848,1773 — màn 6 nhóm, xem trước, về mặc định, ô đếm
             server/routes/chu-khach.js (mới) — PUT (một giao dịch) + POST xem-truoc, quyền sua_chu_khach; settings.js:114-115 gắn cửa, :165-166 chặn đường song song
             server/utils/chuKhach.js (mới) — đọc cài đặt, kiểm, `noiDungQr` (đọc ngược đối soát), xem trước bằng hàm thật
             server/utils/manKhach.js:13,136,167-168 — dòng giảm màn khách từ cài đặt; giuCho.js:20,149 — QR quầy theo mẫu, App giữ chuỗi chuẩn
             server/utils/hangDoiIn.js:164 — trạm in nhận chu_khach_*; dongHoaDon.js:18 — bill App KHÔNG đọc (không đổi /api/kh)
             server/utils/danhSachQuyen.js:41 — quyền sua_chu_khach (mặc định tắt); kiem_tra_truoc_khi_giao.js:1090 — chạy bài mới
             cong_cu/thu_CHUKHACH1.js (mới, 42 ca); cong_cu/thu_QUYENRA1.js — thêm sua_chu_khach vào danh sách chốt; client/dist build lại
BÀI THỬ:     thu_CHUKHACH1 trên gốc c26f944 → ĐỎ 1 đạt · 23 hỏng (A tĩnh: còn chuỗi cứng; B/C/D: chưa có chuKhach.js / cửa); QUYENRA1 gốc → ĐỎ T1c, G1a.
             Sau vá → XANH 42/0 và 77/0. Đột biến 52/52 BẮT, đối chứng xanh.
ĐÃ RÀ K4:    grep "Khách lẻ\|quý khách\|Voucher\|Giao hàng\|Mã GD\|LẦN" trong client/src/utils/hoaDon.js, inPhieu.js → mọi chỗ dựng chữ khách đọc trong bảng kê K1 đã qua chuKhach;
             grep "chu_khach_" trong server/ → 3 đường đọc (chuKhach.js, hangDoiIn.js, chặn ở settings.js) — dongHoaDon cố ý KHÔNG đọc (ca A6 + D5); PUT /settings song song đã chặn.
             grep "noi_dung\|noiDung" giuCho.js → 1 chỗ dựng QR, App và payOS giữ chuỗi chuẩn (D3).
CHƯA KIỂM:   rollback giữa chừng của PUT chữ (không dựng được lỗi giữa giao dịch); nhánh `.catch` QR (giuCho.js:149); giao dịch ngân hàng / VietQR thật, chuyện MB cắt hoặc
             thêm mã VA trước nội dung (Phát hiện 7); Turso / Render; giao diện thật trên điện thoại (máy không có Chromium) → K6 chủ quán thử tay.
GIT:         ce6c8922 CHU-KHACH-1: bằng chứng đỏ — dòng SỐ CA đủ đường dẫn bài (cổng A16)
             45ba72f7 CHU-KHACH-1: trang_thai — báo cáo soát vòng 3 nguyên văn, vòng sửa 4, SOÁT LẦN CUỐI: chat soát thay   (trước commit ghi sổ này)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 5 — chi tiết ở ## Bài học trên

HEAD ĐÃ KIỂM: ce6c8922

## Chat POS bàn 49 — ghép main 57c0a7d5 + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 448e20ca
