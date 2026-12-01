# WALLET-1 — trạng thái

## Đối chiếu bản chụp (bước 1) — phiên làm tiếp 01.12
- Nhánh: `viec/WALLET-1`; cây sạch; `HEAD` = `FETCH_HEAD` = `a5d2aa2` (hook mở phiên đã kéo `63e0f7e → a5d2aa2`; không cần kéo thêm). Kho ban đầu NÔNG → chạy `git fetch --unshallow origin viec/WALLET-1`
  (chỉ tải thêm lịch sử) để hai bài `thu_BH2.js` / `thu_NDAPI1.js` (đọc commit cũ bằng `git show`) hết đỏ oan.
- `git log --oneline -3` lúc mở phiên:
  - `a5d2aa2 PHIEU: WALLET-1 — chu quan tra loi 3 cau (01.12 19:10), them Pham vi AppKhachHang.jsx + api.js — chat ban 44`
  - `387fc74 WALLET-1: chat them passkit-generator ^3.7.0 (MIT; keo theo node-forge, joi, do-not-zip, tslib) vao package.json + package-lock.json — phieu cho phep thu vien, nguoi gac chan may cai — chat ban 44`
  - `76b0aea Ghep main 159e8aed (#125 hop dong Da hen iPhone, #126 KHO-THE-1) vao viec/WALLET-1 khi may dang dung — chat ban 44`
- Commit `PHIEU: WALLET-1` có (`63e0f7e`, `a5d2aa2`). Hook mở phiên chạy `npm ci` xong → `node_modules/passkit-generator` 3.7.0 có sẵn (người gác không bị chạm).

## Câu hỏi
Không còn. Ba câu của phiên trước (thư viện · mở Phạm vi AppKhachHang.jsx + api.js · hợp đồng) chủ quán đã trả "đồng ý hết" (phiếu, mục "Chủ quán trả lời").

## Đã làm
- **Thư viện (A2):** `passkit-generator` 3.7.0 (một thư viện ký + nén zip; chat đã thêm vào package.json / lock — máy không cài gì). Lý do chọn: ít dòng nhất, không tự viết PKCS#7 / zip.
  `node-forge` (thư viện CON của passkit-generator, cùng bản 1.4.4 trong lock, đã hoisted — `npm ls node-forge`) chỉ dùng để mở `.p12` ở `theVi.js` (Node không có sẵn). KHÔNG thêm thư viện thứ hai vào package.json.
- **`server/utils/theVi.js`** (mới, 62 dòng): MODULE DUY NHẤT đọc 5 biến chứng chỉ (bài thử quét cả `server/` — A3); `docChungChi()` (thiếu / rỗng / .p12 không mở được → `null`, KHÔNG in lý do), `daCai`,
  `theViBat` (khoá `the_vi_bat` = `'1'`, mặc định TẮT), `giuLuotTheVi` (gọi `giuLuotBoNho` của `maKhach.js`; hằng `GIOI_HAN.LUOT_KHACH_GIO = 10` / giờ), `dungThe` (storeCard, màu hằng `MAU`, QR, ảnh).
- **`server/routes/kh/index.js`:** tách đoạn đọc / sinh mã QR của `/toi` thành hàm `layQrKhach` (hành vi `/toi` KHÔNG đổi — K4: một hàm cho `/toi` và `/the-vi`, không chép) + cửa `GET /the-vi` (`cuaTheVi`) đặt SAU `router.use(xacThucKhach)`.
  Thứ tự: công tắc (tắt → 404) → chứng chỉ (503) → hạn mức lượt (429; lượt bị 503 không tính) → QR → tệp.
- **`server/routes/kh/loi.js`:** `THE_VI_CHUA_CAI: [503, …]`. **`server/routes/kh/quay.js`:** `GET /api/pos/kh/the-vi/trang-thai` (nhân viên đăng nhập) → `{ da_cai, bat }` — chỉ hai cờ.
- **`server/assets/the_vi/`:** `icon.png` 29 · `icon@2x.png` 58 · `logo.png` 50 · `logo@2x.png` 100 px thu nhỏ từ `client/public/icons/icon-512x512.png` (nguồn ghi ở `NGUON.txt`). (Phiếu dặn "ghi rõ nguồn".)
- **Giao diện:** `client/src/utils/api.js` `theViApi` (trạng thái + bật / tắt qua `PUT /settings` có sẵn, khoá `the_vi_bat`); `client/src/pages/CaiDat/AppKhachHang.jsx` thêm khối "Thẻ Ví Apple: đã cài / chưa cài" + nút Bật / Tắt.
  `client/dist/` build lại (+1,5 kB, 1.013 kB cùng cỡ cũ — không phình do NODE_ENV, P2).
- **Hợp đồng (A5):** `HOP_DONG_API_KH.md` PHIEN_BAN 27 (tạm — chat đánh lại số lúc gộp): `GET /the-vi` lên bảng cửa, "Ghi chú v27", nhật ký v27, mã lỗi `THE_VI_CHUA_CAI`, khối máy đọc khoá `tep`, bỏ dòng WALLET-1 khỏi "Đã hẹn".
  `cong_cu/thu_HOPDONG_KH.js`: cửa có `tep` chỉ thử 404 (công tắc tắt) + 401 (không token) — tệp thật ở `thu_WALLET1.js`.
- **`viec/WALLET-1/BAO_APPKH.md`:** thư báo App iPhone (chủ quán chuyển — không tạo `BAO_APPKH.md` ở gốc, đúng câu 3).
- **`kiem_tra_truoc_khi_giao.js`:** THÊM một dòng `chayBaiThat('cong_cu/thu_WALLET1.js')` (không bớt / nới phép nào — K8).

## Bảng "chỗ vá → đột biến" (`viec/WALLET-1/dot_bien.py`, chạy: 30/30 BẮT · đối chứng XANH 72 đạt · 0 hỏng — sau vòng sửa 1)
| Chỗ vá | Đột biến (VS = vá sai · BV = bỏ vá) | Ca bắt |
|---|---|---|
| manifest băm sau khi ảnh đã cố định | `VS-WALLET-ANH-SAU-BAM` (đổi một byte ảnh sau khi băm) | A2/A6 manifest băm |
| chữ ký kèm WWDR | `VS-WALLET-BO-WWDR` | A2 chữ ký kèm WWDR |
| QR = mã `/toi` | `VS-WALLET-QR-TU-SDT` · `VS-WALLET-QR-HAM-THU-HAI` | A1/A6 message QR · K5 khách qr NULL |
| serial = id khách, khách từ token | `VS-WALLET-SERIAL-LA-SDT` · `VS-WALLET-KHACH-TU-THAM-SO` | A1/A6 serialNumber · A6 `?id=` |
| không điểm / SĐT, thẻ tĩnh, màu | `VS-WALLET-DIEM-TREN-THE` · `VS-WALLET-SDT-TREN-THE` · `VS-WALLET-THE-DONG` · `VS-WALLET-MAU-HEX` | A1/A6 … |
| cổng token | `BV-WALLET-TOKEN` (cửa đăng ký TRƯỚC `xacThucKhach`) | A6 không token |
| cổng công tắc | `BV-WALLET-CONG-TAT` | A4 công tắc mặc định tắt |
| cổng chứng chỉ | `BV-WALLET-503` · `VS-WALLET-MAT-KHAU-SAI-VAN-CAI` | A3 thiếu biến · A3 mật khẩu sai |
| hạn mức lượt | `BV-WALLET-HAN-MUC` · `VS-WALLET-HAN-MUC-NOI` (10→11) · `VS-WALLET-HAN-MUC-SIET` (10→9) · `VS-WALLET-DEM-CA-503` (đếm cả lượt 503) | A4 lượt 11 · A4 10 lượt đầu · A4 lượt bị 503 |
| không in chứng chỉ ra log | `VS-WALLET-IN-KHOA-RA-LOG` | A3 ca thành công |
| kiểu tệp | `BV-WALLET-KIEU-TEP` | A1 Content-Type |
| mã lỗi dùng chung | `BV-WALLET-MA-LOI` | A3 loi.js |
| chứng chỉ đọc ở MỘT module | `VS-WALLET-ENV-HAI-CHO` | A3 mọi biến chỉ ở một file |
| vòng sửa 1 (đưa ĐÚNG lỗi người soát trở lại) | `VS-WALLET-WWDR-KHONG-KIEM` · `VS-WALLET-CHON-CHUNG-CHI-DAU` · `BV-WALLET-CACHE` · `BV-WALLET-TEN-TEP` · `VS-WALLET-TRUONG-LA` | A3 WWDR rác · K5 .p12 kèm trung gian · A1 Cache-Control · A1 Content-Disposition · A1/A6 storeCard chỉ 1 trường |
| cửa nhân viên | `BV-WALLET-QUAY-DANG-NHAP` · `VS-WALLET-TRANG-THAI-LO-CHUNG-CHI` · `VS-WALLET-DA-CAI-CHI-BIEN` | A3 trạng thái (3 ca) |

Lần chạy đầu `VS-WALLET-TRANG-THAI-LO-CHUNG-CHI` SỐNG → lỗi ở BÀI THỬ (ca "không lộ chứng chỉ" chạy lúc mật khẩu đang sai nên không có gì để lộ, K3) → sửa bài chạy với chứng chỉ ĐÚNG, chạy lại: 25/25.

## Phát hiện (ngoài phạm vi, không sửa)
- Phiếu ghi logo "có sẵn trong client/public": chỉ có `icons/icon-512x512.png` (+72…384) → máy thu nhỏ vào `server/assets/the_vi/` (làm xong).
- `thu_WALLET1.js` kiểm chữ ký bằng `openssl smime -verify` (cài sẵn ở máy mây này); người gác chặn LỆNH Bash `openssl …` trực tiếp ([B-CHUONGTRINH]) nhưng bài thử chạy được `openssl` bên trong tiến trình `node`.
  Nếu `cong.js chay` / Render CI không có `openssl` thì ca "máy có openssl" đỏ ngay (không xanh oan).
- Chưa kiểm: Render dùng Node nào (`engines` ghi `>=18`; passkit-generator `>=14.21`) — chạy cục bộ Node 22.23.
- Hook pre-commit / mở phiên chạy lệnh nặng (`npm ci`) — không ảnh hưởng.
- **A6 của cổng tĩnh (`cong.js tinh`)** liệt kê ~50 file ngoài Phạm vi (`server/kho/**`, `viec/KHO-THE-1/**`, …): do bản ghép main `76b0aea` của chat nằm trong khoảng `<mốc>^..HEAD`, KHÔNG phải file việc này sửa
  (`git diff --name-only a5d2aa2 HEAD` chỉ có file trong Phạm vi). Chat xử lý khi gộp.
- `the_vi_bat` ghi qua `PUT /api/pos/settings` (settings.js — ngoài Phạm vi): giá trị lạ như `'true'` không bị từ chối, chỉ làm công tắc im lặng TẮT (chỉ `'1'` bật); giao diện luôn ghi `'1'`/`'0'` nên không gặp. Quản lý (manager) cũng bật / tắt được, không chỉ chủ quán.
- `docChungChi()` (mở `.p12` bằng forge thuần JS, ~15 ms) chạy TRƯỚC hạn mức lượt: khách đăng nhập spam vẫn tốn CPU dù bị 429 — rủi ro thấp (chỉ khi công tắc bật), chưa đo nên không tối ưu; nếu cần thì ghi nhớ theo chuỗi biến môi trường.
- `node-forge` là thư viện con của passkit-generator (không khai trong package.json — phiếu cấm thư viện thứ hai). `npm ci` theo lock luôn có; nếu passkit đổi dependency thì phải khai riêng.
- Tách `layQrKhach` ra khỏi `/toi` chạm vùng "KHÔNG đổi /toi" của phiếu Cấm: thân hàm giữ nguyên chữ, chỉ `req.khach.id` → tham số; mọi bài thử cũ của /toi vẫn xanh (npm test). Là cách duy nhất để A1 "dùng cùng hàm sinh qr, không viết hàm thứ hai".

## Soát độc lập (`/ra-soat`)
### Vòng 1 (01.12) — báo cáo (tóm nguyên nội dung các mục)
KHÔNG ĐẠT (nhẹ — không có lỗi tiền, điểm, ví, lộ thông tin hay lọt khỏi Phạm vi; còn 1 lỗi hành vi nhỏ + 2 lỗ bài thử + A7 còn dang dở).
Lỗi: (1) theVi.js:26-30 + kh/index.js:250-258 — K4/K5: `docChungChi()` chỉ kiểm PASS_WWDR_PEM có chuỗi, không kiểm mở được → WWDR rác ra 500 `LOI_MAY_CHU` thay vì 503 `THE_VI_CHUA_CAI`, Cài đặt vẫn "đã cài", lượt lỗi tốn hạn mức.
(2) thu_WALLET1.js:82 (+theVi.js:36) — K5/K3: không ca nào cho `.p12` kèm chứng chỉ trung gian; đột biến `.find((c) => c)` SỐNG. (3) index.js:257 — K3/K4: `Cache-Control: no-store` hợp đồng ghi mà không ca / đột biến bắt (xoá đi: SỐNG).
(4) trang_thai.md thiếu `## Bài học`. (5) ke_hoach.md — K1: dòng "Đã đọc" cũ sau khi ghép main. (6) nhẹ: theVi.js:62 xuất `KHOA_BAT`, `GIOI_HAN` không ai dùng; thu_WALLET1.js:315 dòng bỏ kết quả (code chết), :308 lệch khoảng trắng.
Nghi ngờ: node-forge không khai trong package.json · docChungChi chạy trước hạn mức · ca "không điểm" chỉ dò từ khoá · tách layQrKhach vs Cấm "không đổi /toi" · `the_vi_bat` giá trị lạ · manager cũng bật được.
Nghiệm thu 6/7 (A7 đang làm). Người soát tự thêm 7 đột biến: 5 BẮT, 2 SỐNG (= lỗi 2 và 3).
**Xử lý vòng sửa 1:** (1) vá `forge.pki.certificateFromPem(wwdr)` trong `docChungChi` + 2 ca (503 và `da_cai` false) — bài ĐỎ trước vá (70 đạt · 2 hỏng, `bang_chung_do.txt`), xanh sau; (2) ca `.p12` kèm trung gian + `VS-WALLET-CHON-CHUNG-CHI-DAU`; (3) ca Cache-Control + `BV-WALLET-CACHE` (+ `BV-WALLET-TEN-TEP`); (4) mục Bài học bên dưới; (5) ke_hoach.md gắn nhãn "bản chụp lúc HEAD 63e0f7e"; (6) bỏ export thừa + dòng chết; thêm ca "storeCard chỉ 1 trường" + `VS-WALLET-TRUONG-LA`.

## Soát bảo mật (`/soat-bao-mat`) — lần 1, sau vòng sửa 1 (HEAD c513efe4)
Lỗi trước lọc: 0 · sau lọc: 0 (không có lỗ hổng nên không cần bước lọc). Báo cáo của người soát (tóm nguyên nội dung):
> Không có lỗ hổng. Đã đọc `git diff a5d2aa2 HEAD`. (a) khách chỉ lấy thẻ của mình: `/the-vi` đứng sau `router.use(xacThucKhach)` (index.js:216), `id` / `ten` / `layQrKhach` đều từ `req.khach`, không nhận tham số chọn khách. (b) pass.json không lọt SĐT, điểm, hạng, số dư, `webServiceURL`. (c) 5 biến PASS_* chỉ đọc trong theVi.js; `docChungChi` nuốt lỗi thư viện không in lý do; cửa trạng thái nhân viên chỉ trả `{da_cai, bat}`; `loiMayChu` chỉ log `err.message`; lời `THE_VI_CHUA_CAI` tĩnh. (d) SHA-1 chỉ trong manifest theo chuẩn Apple, không lỗi do code này. (e) thứ tự cổng công tắc → chứng chỉ → hạn mức → QR đúng phiếu; `the_vi_bat` ghi qua PUT /settings (authenticate + manage_settings, owner / manager), giá trị lạ = tắt. (f) tên khách qua JSON.stringify của thư viện, không chèn mã. (g) `/the-vi/trang-thai` có `authenticate`; chỉ hai cờ. Chưa kiểm: chưa chạy thu_WALLET1.js, chưa đọc mã nguồn passkit-generator.

SOÁT BẢO MẬT: ĐẠT

## Bài học
- **KHOÁ 1** (làm xong): MỘT vị từ cho "đã cài" và "dùng được" — `docChungChi()` thử dựng MỌI mảnh (`.p12` + WWDR); cổng 503, `daCai()` (Cài đặt) và dựng thẻ cùng gọi nó. Ca đỏ trước vá (bang_chung_do.txt, vòng sửa 1); đột biến `VS-WALLET-WWDR-KHONG-KIEM`.
- **KHOÁ 2** (làm xong): mọi tiêu đề hợp đồng hứa (`Cache-Control: no-store`, `Content-Disposition`) cần 1 ca + 1 đột biến xoá nó — `BV-WALLET-CACHE`, `BV-WALLET-TEN-TEP`. Ca "không có X" của thẻ khẳng định ĐÚNG TẬP trường (`VS-WALLET-TRUONG-LA`), không dò từ khoá.
- **KHOÁ 3** (làm xong): ca "không lộ chứng chỉ" phải chạy lúc chứng chỉ ĐÚNG (lần đầu chạy lúc mật khẩu sai → chứng chỉ rỗng → đột biến `VS-WALLET-TRANG-THAI-LO-CHUNG-CHI` SỐNG); luồng K5 người soát nêu tên (".p12 Keychain kèm chứng chỉ trung gian") có ca thật với dữ liệu nhiều chứng chỉ.
- **NGUYÊN TẮC 1** (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi — K3): "code xử lý được" không phải bằng chứng cho luồng K5: dựng đúng dữ liệu của luồng đó trong bài (chứng chỉ giả có 2 bag, không chỉ 1) — đột biến "lấy phần tử đầu" phải ĐỎ. Chứng chỉ giả của bài: sê-ri phải KHÁC nhau (openssl chọn người ký theo nơi cấp + sê-ri; trùng sê-ri làm chữ ký "không kiểm được" oan — K2).
- **NGUYÊN TẮC 2** (đề xuất, K1): hồ sơ kế hoạch ghi "đã đọc file:dòng" phải gắn mốc commit; sau khi ghép main / đổi nhánh thì gắn nhãn "bản chụp" hoặc cập nhật.
- **BỎ**: hai bài `thu_BH2` / `thu_NDAPI1` đỏ oan lúc mở phiên vì kho nông — lỗi môi trường, `git fetch --unshallow` sửa; người gác chặn lệnh `openssl` trực tiếp và lệnh ghép / heredoc có cụm bí mật — chỉ vướng thao tác.
- Dọn: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` cần xoá (đã có phép máy làm thay thì chưa gặp).
