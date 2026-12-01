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

## Bảng "chỗ vá → đột biến" (`viec/WALLET-1/dot_bien.py`, chạy: 25/25 BẮT · đối chứng XANH 67 đạt · 0 hỏng)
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
| cửa nhân viên | `BV-WALLET-QUAY-DANG-NHAP` · `VS-WALLET-TRANG-THAI-LO-CHUNG-CHI` · `VS-WALLET-DA-CAI-CHI-BIEN` | A3 trạng thái (3 ca) |

Lần chạy đầu `VS-WALLET-TRANG-THAI-LO-CHUNG-CHI` SỐNG → lỗi ở BÀI THỬ (ca "không lộ chứng chỉ" chạy lúc mật khẩu đang sai nên không có gì để lộ, K3) → sửa bài chạy với chứng chỉ ĐÚNG, chạy lại: 25/25.

## Phát hiện (ngoài phạm vi, không sửa)
- Phiếu ghi logo "có sẵn trong client/public": chỉ có `icons/icon-512x512.png` (+72…384) → máy thu nhỏ vào `server/assets/the_vi/` (làm xong).
- `thu_WALLET1.js` kiểm chữ ký bằng `openssl smime -verify` (cài sẵn ở máy mây này); người gác chặn LỆNH Bash `openssl …` trực tiếp ([B-CHUONGTRINH]) nhưng bài thử chạy được `openssl` bên trong tiến trình `node`.
  Nếu `cong.js chay` / Render CI không có `openssl` thì ca "máy có openssl" đỏ ngay (không xanh oan).
- Chưa kiểm: Render dùng Node nào (`engines` ghi `>=18`; passkit-generator `>=14.21`) — chạy cục bộ Node 22.23.
- Hook pre-commit / mở phiên chạy lệnh nặng (`npm ci`) — không ảnh hưởng.
