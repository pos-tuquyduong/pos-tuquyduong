# WALLET-1 — trạng thái

## Đối chiếu bản chụp (bước 1) — phiên làm tiếp 06.12 tối (sau khi chat ghép main)
- Hook mở phiên kéo `456d0335 → 23678dc0`; nhánh `viec/WALLET-1`; `HEAD` = `FETCH_HEAD` = `23678dc0`; kho đủ lịch sử (không nông).
- `git log --oneline -3`:
  - `23678dc0 Ghep main ed47b492 vao viec/WALLET-1 — con xung dot, may go (chat ban 47)`
  - `456d0335 WALLET-1: trang_thai — npm test xanh sau unshallow (3 bai do oan do kho nong)`
  - `920ba64a WALLET-1: trang_thai — cau hoi 4: nguoi gac chan fetch/merge main (GIT-KEO, GIT-LENH), de xuat chat ghep chu roi may lam tiep — may dung`
- Commit `PHIEU: WALLET-1` có (`63e0f7e`, `a5d2aa2`).

## Đối chiếu bản chụp (bước 1) — phiên làm tiếp 06.12 (vòng ghép main)
- Nhánh `viec/WALLET-1`, cây sạch; `HEAD` = `FETCH_HEAD` = `ebe591d` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `ebe591d WALLET-1: chat ban 47 giao vong ghep main cho may`
  - `fb5e7b2 WALLET-1: trang_thai — vong 2 DAT, bang chung nghiem thu, cong chay DAT, bao cao 7 muc, HEAD DA KIEM b0a52ced`
  - `b0a52ce WALLET-1: bang_chung_do — SO CA co tien to cong_cu/, ca do tren hop dong goc (A11)`
- Commit `PHIEU: WALLET-1` có (`63e0f7e`, `a5d2aa2`). Người gác chặn lấy / ghép main → xem `## Câu hỏi` câu 4, máy DỪNG.
- Stop hook báo `npm test` đỏ 3 bài (`thu_BH2` / `thu_SAOLUUDEM1` / `thu_NDAPI1` — kho NÔNG, không có commit cũ `cbbb809`) → `git fetch -q --unshallow origin viec/WALLET-1` → `npm test` PASS 149 · FAIL 0 · CẢNH BÁO 1.

## Đối chiếu bản chụp (bước 1) — phiên làm tiếp 01.12
- Nhánh: `viec/WALLET-1`; cây sạch; `HEAD` = `FETCH_HEAD` = `a5d2aa2` (hook mở phiên đã kéo `63e0f7e → a5d2aa2`; không cần kéo thêm). Kho ban đầu NÔNG → chạy `git fetch --unshallow origin viec/WALLET-1`
  (chỉ tải thêm lịch sử) để hai bài `thu_BH2.js` / `thu_NDAPI1.js` (đọc commit cũ bằng `git show`) hết đỏ oan.
- `git log --oneline -3` lúc mở phiên:
  - `a5d2aa2 PHIEU: WALLET-1 — chu quan tra loi 3 cau (01.12 19:10), them Pham vi AppKhachHang.jsx + api.js — chat ban 44`
  - `387fc74 WALLET-1: chat them passkit-generator ^3.7.0 (MIT; keo theo node-forge, joi, do-not-zip, tslib) vao package.json + package-lock.json — phieu cho phep thu vien, nguoi gac chan may cai — chat ban 44`
  - `76b0aea Ghep main 159e8aed (#125 hop dong Da hen iPhone, #126 KHO-THE-1) vao viec/WALLET-1 khi may dang dung — chat ban 44`
- Commit `PHIEU: WALLET-1` có (`63e0f7e`, `a5d2aa2`). Hook mở phiên chạy `npm ci` xong → `node_modules/passkit-generator` 3.7.0 có sẵn (người gác không bị chạm).

## Câu hỏi
### Câu 5 (06.12 tối, vòng ghép — máy DỪNG: cổng `cong.js chay` còn hai ✗ [A11] do BÀI CỦA MAIN, ngoài Phạm vi) — ĐÃ TRẢ LỜI (chat bàn 47, 51f74375: mốc cổng `ed47b492`; đồng ý chỉ chủ quán bật thẻ Ví — máy đã làm, xem `## Vòng vá "chỉ chủ quán"`)
**Việc này là gì:** phần của WALLET-1 sau ghép đã xanh hết (`npm test --day-du` 183 · 0 hỏng; `/ra-soat` lỗi nhẹ đã sửa; `/soat-bao-mat` 0 lỗ hổng; 72 dòng `SỐ CA` cho bài main mang vào).
Cổng còn đúng hai dòng đỏ, cả hai đến từ bài thử của việc KHÁC trên main (lần ghép kéo vào khoảng `<mốc>^..HEAD`), nguyên văn:
```
✗ [A11] bài thử `cong_cu/thu_gia_lap.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_QUATANG1.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
QUA-TANG-1: 117 đạt · 1 hỏng · tổng 118 ca
```
- `thu_QUATANG1.js:690` (ca D2) đòi `/^PHIEN_BAN: 35$/` — số hợp đồng ĐÚNG BẰNG 35. Main đã lên 36 (GIOI-THIEU-1, chat bàn 47) nên bài này **đỏ ngay trên main `ed47b492`**, không do WALLET-1;
  main không thấy vì bài không có trong `kiem_tra_truoc_khi_giao.js` (`git grep thu_QUATANG1 -- kiem_tra_truoc_khi_giao.js` rỗng). Lô gộp (XOA-TK-1, THONG-BAO-1, WALLET-1, DONG-Y-1) đều tăng số nên đỏ mãi.
- `thu_gia_lap.js` do DON-DEP-1 sửa trên main (`64675e2b`, `c5aebcf6`) — bài cũ sửa mà xanh trên gốc → cổng đòi phiếu có `## Bài thử cũ sửa`. Máy KHÔNG tự sửa phiếu.
**Đề xuất của mình (bạn / chat chỉ cần xác nhận):**
- (a) **`thu_QUATANG1.js`**: chat sửa trên main (hoặc mở Phạm vi `cong_cu/thu_QUATANG1.js` cho máy) đổi ca D2 sang `PHIEN_BAN ≥ 35` như mọi bài hợp đồng khác (`thu_HOPDONG_KH.js:197` dùng
  `HD.phien_ban >= 35`, `thu_GIAOMATAI1.js:293` dùng `≥ 28`) — một dòng; kèm thêm bài vào `kiem_tra_truoc_khi_giao.js` để lần sau `npm test` bắt được.
- (b) **phiếu WALLET-1** thêm `## Bài thử cũ sửa` với `- cong_cu/thu_gia_lap.js` (bài của DON-DEP-1 kéo vào qua ghép). Máy CHƯA KIỂM được bản gốc của bài chạy trên HEAD có xanh không (HOC-1 d —
  người gác chặn tạo tệp tạm ngoài Phạm vi); cổng sẽ chạy phép này khi phiếu có mục.
- (kèm, không chặn) **"chỉ chủ quán bật thẻ Ví"** — xem `## Phát hiện (vòng ghép)`: đồng ý thì mở Phạm vi `server/routes/settings.js`, máy thêm `the_vi_bat` vào khối chỉ chủ quán (403 `CHI_CHU_QUAN`) + ca thử + đột biến.
Xong (a) + (b) → giao lại `/lam-viec WALLET-1 tiep`: máy chạy lại `cong.js chay`, ghi HEAD ĐÃ KIỂM, báo cáo, push.

### Câu 4 (06.12, vòng ghép main — máy DỪNG ở bước 1 của lời giao chat bàn 47)
**ĐÃ TRẢ LỜI (chat bàn 47, 06.12): câu 4 = (a)** — chat ghép main `ed47b492` (commit `23678dc0`), máy gỡ xung đột + làm bước 2–3. Xem `## Vòng ghép main ed47b492`.
**Việc này là gì:** chat giao máy chạy `git merge origin/main` vào nhánh `viec/WALLET-1`. Người gác của bộ khung CHẶN cả hai lệnh, đúng luật đã cài:
- `git fetch origin main` → `[GIT-KEO] … kéo nhánh chỉ đúng hai dạng: git fetch [-q] origin viec/<MÃ> và git pull --no-rebase --ff-only [-q] origin viec/<MÃ> … (merge, rebase vẫn cấm)`;
- `git merge` → luật `GIT-LENH` (`tu_chay/nguoi_gac.js:60`: "merge, reset, rebase… bị cấm — gộp là việc của chủ quán") + `Bash(git merge *)` nằm trong danh sách cấm (`tu_chay/cai_dat.js:28`).
Máy không có bản `main` nào trong kho (`git branch -r` chỉ có `origin/viec/WALLET-1`) nên cũng chưa xem được chỗ xung đột. Không lách (không đọc main qua `gh api`, không chép tay).
**Đề xuất của mình (bạn chỉ cần xác nhận một dòng):**
- **(a — đề xuất)** Chat làm phần GHÉP CHỮ như các lần trước (`76b0aea` chat bàn 44): `git merge origin/main` trên `viec/WALLET-1`; chỗ xung đột giữ ĐỦ hai phía —
  phần của việc này chỉ là THÊM (cửa `GET /the-vi` + hàm `layQrKhach` trong `server/routes/kh/index.js`; một dòng `THE_VI_CHUA_CAI` trong `loi.js`; cửa `the-vi/trang-thai` trong `quay.js`;
  khối v27 / bảng cửa / mã lỗi / khối máy đọc `tep` trong `HOP_DONG_API_KH.md`; một dòng `chayBaiThat('cong_cu/thu_WALLET1.js')` trong `kiem_tra_truoc_khi_giao.js`).
  Push lên `viec/WALLET-1`, rồi giao máy `/lam-viec WALLET-1 tiep`: máy làm bước 2–3 của lời giao (K4 trên main mới: `ma_gioi_thieu`, HO-SO-2, XOA-TK-1; số hợp đồng TẠM; build dist; `npm test`,
  `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay`, HEAD ĐÃ KIỂM, báo cáo).
- (b) Chủ quán mở tạm cho máy một lệnh ghép (sửa người gác) — KHÔNG đề xuất: bộ khung đang đóng băng (LUAT_XAY_APP §7) và gộp là việc của chủ quán.

Câu 1–3 (phiên trước): Không còn. Ba câu của phiên trước (thư viện · mở Phạm vi AppKhachHang.jsx + api.js · hợp đồng) chủ quán đã trả "đồng ý hết" (phiếu, mục "Chủ quán trả lời").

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

## Bảng "chỗ vá → đột biến" (`viec/WALLET-1/dot_bien.py`, chạy: 38/38 BẮT · đối chứng XANH 84 đạt · 0 hỏng — HEAD b6999827, sau soát lần 3 của vòng ghép)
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
| vòng ghép · công tắc chỉ chủ quán (`settings.js`, Câu 5) | `BV-WALLET-CHI-CHU-QUAN` · `VS-WALLET-CHI-CHU-QUAN-CHI-KHI-BAT` · `VS-WALLET-CHI-CHU-QUAN-CHAN-STAFF` · `VS-WALLET-CHI-CHU-QUAN-MOT-KHOA` · `VS-WALLET-CHI-CHU-QUAN-CHAN-CHU` | A4 quản lý BẬT · quản lý TẮT · quản lý BẬT · quản lý gửi KÈM khoá khác · chủ quán bật (K5) |
| vòng ghép · công tắc chỉ nhận '0' / '1' (`khoaSai`, soát lần 2–3) | `BV-WALLET-GIA-TRI-01` (bỏ vế `\|\| key === KHOA_THE_VI`) · `VS-WALLET-GIA-TRI-CHAN-HET` (siết quá tay: chặn cả `'1'`) | A4 chủ quán gửi `"true"` → 400 · K5 chủ quán bật qua PUT |

Lần chạy đầu `VS-WALLET-TRANG-THAI-LO-CHUNG-CHI` SỐNG → lỗi ở BÀI THỬ (ca "không lộ chứng chỉ" chạy lúc mật khẩu đang sai nên không có gì để lộ, K3) → sửa bài chạy với chứng chỉ ĐÚNG, chạy lại: 25/25.

## Phát hiện (ngoài phạm vi, không sửa)
- Phiếu ghi logo "có sẵn trong client/public": chỉ có `icons/icon-512x512.png` (+72…384) → máy thu nhỏ vào `server/assets/the_vi/` (làm xong).
- `thu_WALLET1.js` kiểm chữ ký bằng `openssl smime -verify` (cài sẵn ở máy mây này); người gác chặn LỆNH Bash `openssl …` trực tiếp ([B-CHUONGTRINH]) nhưng bài thử chạy được `openssl` bên trong tiến trình `node`.
  Nếu `cong.js chay` / Render CI không có `openssl` thì ca "máy có openssl" đỏ ngay (không xanh oan).
- Chưa kiểm: Render dùng Node nào (`engines` ghi `>=18`; passkit-generator `>=14.21`) — chạy cục bộ Node 22.23.
- Hook pre-commit / mở phiên chạy lệnh nặng (`npm ci`) — không ảnh hưởng.
- **A6 của cổng tĩnh (`cong.js tinh`)** liệt kê ~50 file ngoài Phạm vi (`server/kho/**`, `viec/KHO-THE-1/**`, …): do bản ghép main `76b0aea` của chat nằm trong khoảng `<mốc>^..HEAD`, KHÔNG phải file việc này sửa
  (`git diff --name-only a5d2aa2 HEAD` chỉ có file trong Phạm vi). Chat xử lý khi gộp.
- ~~`the_vi_bat` ghi qua `PUT /api/pos/settings`: giá trị lạ như `'true'` không bị từ chối; quản lý cũng bật / tắt được~~ — **ĐÃ VÁ ở vòng ghép** (Câu 5 mở Phạm vi `settings.js`): chỉ chủ quán đổi (`settings.js:167`, `e9a6b4ea`) + chỉ nhận `'0'`/`'1'` (`khoaSai` `settings.js:205`, `60fe6cc7`).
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
- **KHOÁ 4** (vòng 2 + cổng, làm xong): một bài cũ chỉ THÊM nhánh chạy khi hợp đồng có khoá mới (`tep`) thì XANH trên hợp đồng gốc (cổng A11 bắt) — phải thêm một ca ĐỎ trên hợp đồng gốc (ca v27 trong `thu_HOPDONG_KH.js`, `bang_chung_do.txt`). Dòng `SỐ CA` trong `bang_chung_do.txt` phải ghi ĐƯỜNG DẪN đầy đủ (`cong_cu/thu_X.js`), không chỉ tên bài.

### Vòng 2 (01.12) — báo cáo (tóm nguyên nội dung)
ĐẠT — còn lỗi nhẹ, không có lỗi nặng (không đụng tiền, điểm, ví, lộ thông tin hay ngoài Phạm vi). Người soát tự chạy: thu_WALLET1 72 đạt · thu_HOPDONG_KH 127 đạt · dot_bien 30/30 BẮT. Cả 6 sửa vòng 1 đúng và được khoá; không có lỗi mới do vòng sửa.
Lỗi nhẹ: (1) theVi.js:25-43 — "dùng được" chưa kiểm WWDR có thật là nơi cấp chứng chỉ ký, hạn dùng, và `PASS_TYPE_ID` / `PASS_TEAM_ID` khớp chứng chỉ (dán nhầm WWDR đời cũ → vẫn "đã cài" + 200 mà iPhone từ chối; phiếu A3 chỉ đòi "có biến") — **chưa vá, ghi CHƯA KIỂM** (ngoài nghiệm thu, cần chứng chỉ thật để thử); (2) không có ca cho "khoá riêng không khớp chứng chỉ" / ".p12 không có khoá riêng" (hành vi an toàn: `null` → 503); (3) thiếu đột biến cho `.replace(/\\n/g…)` → **đã thêm** `BV-WALLET-WWDR-MOT-DONG` (BẮT); (4) thiếu dòng bằng chứng A7 (`npm test`, `--day-du`) và CHƯA KIỂM trong trang_thai.md → **đã ghi bên dưới**; (5) ghi "62 dòng" cũ (thực 63) → đừng ghi số dòng vào hồ sơ trạng thái; (6) nit bài thử: tham số `qrDau` không dùng, `kyTu` lặp ý — để nguyên (không đổi hành vi).
Nghiệm thu 6/7 + A7 (xem dưới). Chạy tiếp theo cổng A11 bắt thêm một chỗ — xem KHOÁ 4.

## Bằng chứng nghiệm thu (đếm từng mục, HEAD b0a52ced)
- A1 — `cong_cu/thu_WALLET1.js` mục [B] (Content-Type / Disposition / Cache-Control / storeCard / QR = `/toi` / serialNumber / màu / ảnh 29·58·50·100), [D], [E]; ảnh nguồn `server/assets/the_vi/NGUON.txt`.
- A2 — [C] manifest SHA-1 từng tệp, chữ ký PKCS#7 kiểm bằng `openssl smime -verify`, đối chứng đổi 1 byte, WWDR kèm; thư viện `passkit-generator` (mục "Đã làm").
- A3 — [A] 5 biến thiếu / rỗng / mật khẩu sai / .p12 hỏng / WWDR rác → 503 `THE_VI_CHUA_CAI`; [H] chứng chỉ đọc ở MỘT module (quét cả `server/`); [G] trạng thái "đã cài / chưa cài"; không in log; UI `AppKhachHang.jsx`.
- A4 — [A] công tắc mặc định TẮT → 404; [F] 10 lượt / khách / giờ (ca 10 và ca 11); [G] bật / tắt qua `PUT /api/pos/settings`.
- A5 — `HOP_DONG_API_KH.md` v27 (bảng cửa, "Ghi chú v27", nhật ký, khối máy đọc `tep`, bỏ khỏi "Đã hẹn"); `thu_HOPDONG_KH.js` 128 đạt (đỏ trên hợp đồng gốc); `BAO_APPKH.md`.
- A6 — `thu_WALLET1.js` ĐỎ trên gốc (8 đạt · 64 hỏng, `bang_chung_do.txt`); chứng chỉ giả tự sinh; 4 đột biến phiếu yêu cầu (`VS-WALLET-ANH-SAU-BAM`, `VS-WALLET-QR-TU-SDT`, `BV-WALLET-CONG-TAT`, `BV-WALLET-TOKEN`) đều BẮT; tổng 31 đột biến.
- A7 — `npm test` PASS 149 · FAIL 0 · CẢNH BÁO 1; `node kiem_tra_truoc_khi_giao.js --day-du` PASS 153 · FAIL 0 · CẢNH BÁO 1 (cả hai ở HEAD sau vòng sửa 1; cảnh báo 1 có sẵn từ trước); `/soat-bao-mat` ĐẠT; `/ra-soat` vòng 1 KHÔNG ĐẠT (nhẹ) → sửa → vòng 2 ĐẠT; `cong.js chay`: xem dưới.
- **CHƯA KIỂM (nói thẳng):** thêm thẻ THẬT vào Ví iPhone — chưa có chứng chỉ Apple Pass Type ID; chỉ thử cấu trúc, băm, chữ ký bằng chứng chỉ GIẢ. Không biết Apple có chấp nhận thẻ không (hạn / WWDR G4 thật / SHA-1 vs SHA-256 trong chữ ký, `PASS_TYPE_ID` + `PASS_TEAM_ID` khớp chứng chỉ). Giao diện Cài đặt chưa xem bằng mắt trên điện thoại (chỉ build + dò chuỗi). Render có `openssl` hay không (bài thử cần). Bản Node trên Render.

## Cổng chạy
`node tu_chay/cong.js chay . 63e0f7e^ HEAD viec/WALLET-1` (HEAD b0a52ced, cây sạch):
✓ CỔNG CHẠY ĐẠT
(kèm cảnh báo không phải lỗi: `· CẢNH BÁO A16: cong_cu/thu_HOPDONG_KH.js chạy trên gốc in 125 ca ≠ 128 ca ở head` — gốc thiếu 3 ca mới nên ít ca hơn, đã ghi trong bang_chung_do.txt: 124 đạt · 1 hỏng trên hợp đồng gốc.)
Cổng TĨNH (`cong.js tinh`) còn liệt kê ~50 `✗ [A6]` do bản ghép main — xem Phát hiện.

## Báo cáo 7 mục
```
VIỆC:        WALLET-1 — Thẻ hội viên trong Ví Apple (GET /api/kh/the-vi → .pkpass: tên khách + mã QR thành viên)
ĐÃ SỬA:      server/utils/theVi.js (mới) · server/routes/kh/index.js (cửa /the-vi, hàm layQrKhach dùng chung với /toi) · server/routes/kh/loi.js (THE_VI_CHUA_CAI 503)
             · server/routes/kh/quay.js (GET /api/pos/kh/the-vi/trang-thai) · server/assets/the_vi/* (4 ảnh) · client/src/pages/CaiDat/AppKhachHang.jsx + utils/api.js
             · client/dist (build lại) · HOP_DONG_API_KH.md (v27) · cong_cu/thu_HOPDONG_KH.js · cong_cu/thu_WALLET1.js (mới) · kiem_tra_truoc_khi_giao.js (+1 dòng chayBaiThat)
BÀI THỬ:     thu_WALLET1.js trên gốc a5d2aa2 → ĐỎ 8 đạt · 64 hỏng (không có cửa, không có cấu trúc thẻ); sau khi vá → XANH 72 đạt · 0 hỏng; thu_HOPDONG_KH.js đỏ trên hợp đồng gốc → 128 đạt;
             dot_bien.py 31/31 BẮT (có đối chứng xanh); npm test 149 · --day-du 153 xanh; cong.js chay ĐẠT
ĐÃ RÀ K4:    grep "sinhQrKhongTrung|layQrKhach" trong server/ → /toi và /the-vi cùng qua layQrKhach, các chỗ khác (022_chep_dang_ky_qr, khachMoi, helpers) không đụng;
             grep "PASS_CHUNG_CHI_P12|PASS_MAT_KHAU|PASS_WWDR_PEM" → chỉ theVi.js (bài thử quét cả server/); cửa trả tệp dưới /api/kh → 1 chỗ; the_vi_bat chỉ ghi qua PUT /settings
CHƯA KIỂM:   thẻ THẬT trong Ví iPhone (chưa có chứng chỉ Apple; chỉ chữ ký chứng chỉ giả); WWDR đời cũ / sai mã đội / hạn chứng chỉ không bị phát hiện trước khi iPhone từ chối;
             giao diện Cài đặt chưa xem trên điện thoại; Render có openssl và Node nào; cổng tĩnh còn ~50 ✗ [A6] do bản ghép main của chat (ngoài việc này)
GIT:         git log --oneline -2 → xem GIT ở cuối câu trả lời / dòng HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học phía trên
```
HEAD ĐÃ KIỂM: b0a52ced

## Chat POS bàn 47 — VÒNG GHÉP MAIN (06.12.2026 17:20) — máy làm
Việc đã ĐẠT từ 01–02.12; main đã đi thêm ~5 ngày (hợp đồng /api/kh nay v36: VI-QUA-1/2, QUA-TANG-1 gift card, GIOI-THIEU-1, HO-SO-2, DANH-GIA-1, GIAO-MA-1…).
Thử ghép có xung đột ở cửa /api/kh + backup + hợp đồng → máy làm vòng ghép (chat không tự ghép cửa khách):
1. `git merge origin/main`, giữ ĐỦ cả hai phía (mọi cửa / trường / mã lỗi / bảng sao lưu của main + của việc này). Bài thử cũ khoá danh sách trường → sửa đúng dòng (§6.7), ghi SỐ CA.
2. K4: đọc lại phần việc này đụng tới trên main mới (cửa mới của main có cần theo luật việc này không — vd đăng ký có `ma_gioi_thieu`, hồ sơ HO-SO-2, xoá tài khoản XOA-TK-1 đang ghép song song).
   Chỗ nguyên tắc cũ không trả lời được → `## Câu hỏi` + đề xuất, DỪNG.
3. Hợp đồng: ghi số TẠM trong nhánh (chat đánh lại lúc gộp, thứ tự lô: XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1). Build dist, `npm test`, `--day-du`, `/ra-soat`,
   (`/soat-bao-mat` nếu phiếu có), `cong.js chay` ĐẠT, HEAD ĐÃ KIỂM, báo cáo, push, DỪNG.
Hạn: tối CN 06 / sáng T2 07 (nộp Apple T3 08).

## Vòng ghép main ed47b492 (06.12 tối) — máy làm
### Gỡ xung đột (commit `12373b89`, dist `49e33d8e`)
Chat ghép để lại dấu xung đột ở 6 tệp + dist. Gỡ bằng Python, giữ ĐỦ hai phía (so `git diff ed47b492 HEAD`: chỉ 25 tệp của việc này, đều trong Phạm vi; mọi dòng của main còn nguyên):
- `server/routes/kh/index.js`, `server/routes/kh/quay.js` — hai bên cùng thêm một dòng `require` (theVi ↔ doiQua / danhGia) → giữ cả hai.
- `kiem_tra_truoc_khi_giao.js` — `chayBaiThat('cong_cu/thu_WALLET1.js')` + 14 dòng `chayBaiThat` của main → giữ cả hai.
- `client/src/pages/CaiDat/AppKhachHang.jsx` — import gộp (`Smartphone` + `api` của main, `theViApi` của việc này); khối "Thẻ Ví Apple" đổi theo kiểu mới của main (màu `var(--phu)`,
  biểu tượng `Smartphone` thay 📱); công tắc "Hiện thông tin xuất hoá đơn" (HO-SO-2) giữ ở ĐẦU thẻ đúng chỗ main đặt; tiêu đề khoá sao lưu của main + đường kẻ `var(--vien)`.
- `HOP_DONG_API_KH.md` — số TẠM **v37** (main đã dùng v27 cho NGHI-LE-1, lên v36): PHIEN_BAN 37 · DOC_TU_CODE thêm `WALLET-1 (utils/theVi.js)` · dòng bảng cửa `GET /the-vi` trước `PUT /mat-khau` ·
  "Ghi chú v37" đứng đầu các ghi chú · khối máy đọc `phien_ban: 37` + cửa `/the-vi` + `THE_VI_CHUA_CAI` cuối `ma_loi` (sau `GIFT_*` của main) · nhật ký `- v37 · 06.12.2026 · WALLET-1 (viết v27…; số v37 TẠM…)`
  cuối nhật ký · "Mã lỗi" và "Đã hẹn" đổi v27 → v37. Ba chỗ v27 của NGHI-LE-1 giữ nguyên. Chat đánh lại số lúc gộp theo lô XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1.
- `cong_cu/thu_HOPDONG_KH.js` — ca "v27" → "v37" (neo `### Ghi chú v37 — thẻ hội viên` + `^- v37 · …WALLET-1`, không xanh oan nhờ số v37 của việc khác).
- `client/dist` — build lại: 1.132.172 B (main 1.130.554 B, +1,6 kB = khối thẻ Ví; 01.12 là +1,5 kB) — không phình (P2).

### Rà K4 trên main mới (bước 2 của lời giao)
- `git grep sinhQrKhongTrung|qr_code -- server`: sinh mã ở `helpers.js:65` (hàm), `khachMoi.js:27` (khách mới — đăng ký App kể cả có `ma_gioi_thieu` GIOI-THIEU-1 đi đường này, mã có tiền tố sẵn), `kh/index.js:243–254`
  (`layQrKhach`, `/toi` dòng 258 và `/the-vi` dòng 274 cùng gọi); đọc ở `customers.js:307`. Không chỗ nào cần sửa.
- HO-SO-2 (email, giới tính, hoá đơn vào `hoSo`): thẻ chỉ nhận `{ id, ten, qr }` (`index.js:274`) → không lọt. Ca "storeCard CHỈ một trường" của `thu_WALLET1.js` khoá điều này.
- MATKHAU-1 (`pv` trong token): `/the-vi` (dòng 280) đứng sau `router.use(xacThucKhach)` (dòng 229), hàm này kiểm `pv` (`middleware/khachAuth.js:43`).
- XOA-TK-1 chưa có trên main → xem Phát hiện (thẻ Ví tĩnh không thu hồi được).

### Bằng chứng (HEAD `49e33d8e`)
- `npm test -- --day-du`: PASS 183 · FAIL 0 · CẢNH BÁO 1.
- `thu_WALLET1.js` 72 đạt · 0 hỏng; `thu_HOPDONG_KH.js` 160 đạt · 0 hỏng; trên main `ed47b492` (code + hợp đồng gốc): 156 đạt · 1 hỏng (ca v37) — `bang_chung_do.txt`.
- `python3 viec/WALLET-1/dot_bien.py` trên mã đã ghép: TỔNG 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0.

### Soát độc lập (`/ra-soat`) vòng ghép — lần 1 (báo cáo, tóm nguyên nội dung)
KHÔNG ĐẠT — mã và phần gỡ xung đột đúng; lỗi nằm ở hồ sơ giao nộp. Mọi lỗi NHẸ (không tiền / điểm / ví / lộ thông tin / ngoài Phạm vi).
Lỗi: (1) `bang_chung_do.txt:46` còn `SỐ CA cong_cu/thu_HOPDONG_KH.js: 128` (head 160) + câu ca đỏ cũ "v27"; chưa ghi bằng chứng đỏ bản bài mới — cổng A16 sẽ đỏ (K1/K7). (2) `BAO_APPKH.md:3` còn "v27 tạm"
+ "📱 App khách hàng" (main đã bỏ emoji ở tên thẻ) (K4). (3) `trang_thai.md` chưa ghi vòng ghép (gỡ 6 tệp, K4, v27 → v37, SỐ CA).
Nghi ngờ: công tắc `the_vi_bat` quản lý cũng đổi được (`settings.js` ngoài Phạm vi), trong khi main khoá chủ quán mọi công tắc App khách mới (`settings.js:162–185`); `GET /api/pos/kh/the-vi/trang-thai` chỉ `authenticate`
· XOA-TK-1: thẻ tĩnh không thu hồi được — đề nghị XOA-TK-1 đặt `qr_code` NULL khi ẩn danh + ca "quét QR cũ sau khi xoá → 404" · bộ thử không đối chiếu ảnh thẻ với logo · `node-forge` không khai trong package.json (đã nêu hai vòng trước).
K3 / K4 / K5 / tiền / P1: không lỗi (ca v37 neo chặt; layQrKhach là chỗ duy nhất; 6 luồng K5 xanh; không trường tiền; dist build sau src). Gỡ xung đột: 25 tệp phần riêng trước / sau ghép trùng danh sách,
server / kiem_tra / api.js / package.json / thu_WALLET1.js trùng từng dòng; hợp đồng PHIEN_BAN = `phien_ban` = nhật ký cuối = 37, JSON hợp lệ, v27 của NGHI-LE-1 nguyên.
Đơn giản: hai công tắc cùng thẻ làm hai kiểu (ô tick hoá đơn ↔ nút Bật / Tắt thẻ Ví) — không bắt buộc. Nghiệm thu 7/7 (A5/A6 bằng chứng cũ — lỗi 1).
Bài học: KHOÁ thư báo App khớp số nhật ký · NGUYÊN TẮC chạy lại mọi bài + chép SỐ CA trước khi gọi soát · NGUYÊN TẮC K4 khi ghép: đối chiếu khuôn MỚI của main với phần của việc.
**Xử lý (vòng sửa 1 của vòng ghép):** (1) `bang_chung_do.txt` thêm mục vòng ghép (ca đỏ v37 trên main, luật 6.9, SỐ CA 160 / 72); (2) `BAO_APPKH.md` v37 tạm + bỏ 📱; (3) mục này.
Nghi ngờ công tắc chủ quán + XOA-TK-1 → `## Phát hiện (vòng ghép)` bên dưới (ngoài Phạm vi, không vá).

## Phát hiện (vòng ghép)
- ~~**Công tắc thẻ Ví chưa "chỉ chủ quán"**~~ — **ĐÃ VÁ** (chat đồng ý ở Câu 5; `settings.js:167` + `:205`, xem `## Vòng vá "chỉ chủ quán"`). Nguyên văn lúc ghi (số dòng TRƯỚC khi chèn; nay `hoa_don_hien` :163, `danh_gia_*` :172, `qua_chao_mung_*` :178, `gioi_thieu_*` :190): main (sau 01.12) khoá ở máy chủ từng công tắc App khách mới: `hoa_don_hien` (`settings.js:162`), `danh_gia_*` (:167), `qua_chao_mung_*` (:173), `gioi_thieu_*` (:185);
  `the_vi_bat` thì quản lý (manager) vẫn đổi được qua `PUT /api/pos/settings` (thẻ Cài đặt chỉ chủ quán THẤY — `client/src/pages/CaiDat/theCaiDat.js:8` — nhưng máy chủ không chặn). Rủi ro thấp (bật lên thẻ chỉ có
  tên + QR, vẫn cần chứng chỉ). **Đề xuất cho chủ quán / chat** (một dòng xác nhận): "chỉ chủ quán bật thẻ Ví" → mở Phạm vi `server/routes/settings.js`, thêm `the_vi_bat` vào khối chỉ chủ quán
  (403 `CHI_CHU_QUAN`, cùng khuôn :162) + ca thử manager → 403 / owner → 200 + đột biến; cửa đọc `quay.js` `the-vi/trang-thai` giữ `authenticate` (chỉ hai cờ). Máy không tự mở Phạm vi.
- **XOA-TK-1 ↔ thẻ Ví tĩnh** — thẻ không `webServiceURL` nên quán không thu hồi được thẻ đã nằm trong Ví (`server/utils/theVi.js`). Hợp đồng hẹn XOA-TK-1 "ẩn danh hoá, KHÔNG xoá sổ". Nếu ẩn danh mà giữ
  `qr_code`, quầy quét thẻ cũ (`customers.js:307`) vẫn ra hồ sơ đã ẩn danh. Đề xuất (cho XOA-TK-1, gộp TRƯỚC WALLET-1 theo lô): đặt `qr_code` = NULL khi ẩn danh + ca "quét QR cũ sau xoá → không thấy khách".

## Soát bảo mật — vòng ghép (06.12 tối, HEAD a2983e80, diff thật `git diff ed47b492 HEAD`)
Lỗi trước lọc: 0 · sau lọc: 0 (không có lỗ hổng nên không cần bước lọc). Báo cáo của người soát (tóm nguyên nội dung):
> Không có lỗ hổng nào (không HIGH / MEDIUM nào có độ tin ≥ 7/10); chỉ đọc mã. (1) `GET /the-vi` (`index.js:280`) sau `router.use(xacThucKhach)` (:229), trước 404 bắt-mọi-đường (:471); `xacThucKhach`
> (`khachAuth.js:31-46`) bắt Bearer, chữ ký, `loai === 'kh'`, so `pv` (MATKHAU-1) — gỡ xung đột không dời dòng này. (2) `cuaTheVi` chỉ dùng `req.khach.id` / `req.khach.name`, không đọc tham số / query / thân → khách A
> không lấy được thẻ khách B. (3) `layQrKhach` (:243-253) tách nguyên văn từ `/toi`, SQL có tham số, câu ghi so-đổi giữ nguyên; `/toi` giữ đủ phần HO-SO-2. (4) Thẻ (`theVi.js:50-60`) chỉ tên, QR, serial = id;
> không SĐT / điểm / ví / email / giới tính / hoá đơn; tĩnh; đường ảnh là hằng. (5) Chứng chỉ chỉ từ biến môi trường; `catch` trả null không log; `loiMayChu` (`loi.js:77-81`) chỉ log `err.message`, trả lời chung.
> (6) `/api/pos/kh/the-vi/trang-thai` (`quay.js:37`) có `authenticate`, chỉ hai cờ. (7) `the_vi_bat` qua `PUT /settings` (`settings.js:139-148`, `manage_settings`, chủ quán / quản lý) — phiếu A4 không đòi chỉ chủ quán,
> không đụng tiền / dữ liệu khách khác; khoá chỉ-chủ-quán của main nguyên (PR không sửa settings.js). (8) React, không `dangerouslySetInnerHTML`. (9) Giới hạn lượt — loại trừ. Đã xét bỏ: giải mã .p12 mỗi lần (DoS,
> loại trừ) · quản lý bật được công tắc (không tác động bảo mật cụ thể) · serialNumber tuần tự (thẻ tĩnh, không cửa nào dùng).

SOÁT BẢO MẬT: ĐẠT

## Cổng chạy — vòng ghép
`node tu_chay/cong.js chay . 63e0f7e^ HEAD viec/WALLET-1` (HEAD a2983e80, cây sạch): ✗ CỔNG ĐỎ (CHẠY) — 74 lý do = 70 `[A16]` thiếu `SỐ CA` + 2 `[A16]` số cũ (bài của main kéo vào qua ghép —
đã ghi đủ 72 dòng ở `bang_chung_do.txt`, commit kế tiếp) + 2 `[A11]` (câu hỏi 5). 23 dòng `CẢNH BÁO A16` (số ca gốc ≠ head của bài main) — cảnh báo, không đỏ. Chạy lại cổng sau khi chat xử lý câu 5.

## Trả lời chat (06.12.2026 19:35 — chat POS bàn 47) — Câu 5
- (a)(b) KHÔNG cần sửa bài main / phiếu: hai ✗ [A11] là do MỐC cổng còn là mốc cũ của việc (01.12) nên cổng tưởng bài của main (thu_QUATANG1, thu_gia_lap) là bài
  của việc này. Sau vòng ghép, chạy cổng với mốc = main đã ghép (cha thứ hai của commit ghép 23678dc0): `node tu_chay/cong.js chay . ed47b492 HEAD viec/WALLET-1`
  (ed47b492 nằm trong lịch sử nhánh). Cổng GitHub so với main nên cũng chỉ thấy phần WALLET-1. Bài thu_QUATANG1 "PHIEN_BAN = 35" đỏ trên main là chuyện của main —
  chat ghi Phát hiện, sửa ở việc dọn sau (không thuộc việc này).
- (kèm) **Đồng ý** "chỉ chủ quán bật thẻ Ví": đã thêm `server/routes/settings.js` vào Phạm vi (commit PHIEU). Máy thêm `the_vi_bat` vào khối chỉ chủ quán (403 `CHI_CHU_QUAN`)
  + ca thử (nhân viên / quản lý → 403; chủ quán → 200 — K5) + đột biến.
→ `/lam-viec WALLET-1 tiep`.

## Vòng vá "chỉ chủ quán" (06.12 tối, sau Câu 5) — máy làm
- **`server/routes/settings.js`** (Phạm vi mở ở PHIEU `f0f0c812`), chép ĐỦ khuôn `hoa_don_hien` của HO-SO-2:
  - :20 `const { KHOA_BAT: KHOA_THE_VI } = require('../utils/theVi')` — tên khoá ở MỘT chỗ (`theVi.js:17`, export thêm `KHOA_BAT`).
  - :167 cổng vai trò: có `the_vi_bat` mà không phải chủ quán → 403 `CHI_CHU_QUAN`, đứng TRƯỚC mọi câu ghi (commit `e9a6b4ea`).
  - :205 `khoaSai` thêm `|| key === KHOA_THE_VI`: giá trị khác `'0'`/`'1'` → 400 `CAI_DAT_KHONG_HOP_LE`, không khoá nào được ghi (commit `60fe6cc7`, soát lần 2 lỗi 1).
- **`cong_cu/thu_WALLET1.js`** thêm 12 ca (7 ở `a0c6e3d7` + 5 ở `5ecfa160`): đối chứng quản lý đổi `voucher_toi_da` → 200 · quản lý BẬT / TẮT / gửi KÈM khoá khác → 403, không ghi · chủ quán bật / tắt → 200 (K5) ·
  nhân viên → 403 `PERMISSION_DENIED` (ca CANH: cổng chung `manage_settings` chặn trước — kiểm đúng mã của cổng đó, không tính vào bằng chứng đỏ) · chủ quán gửi `'true'`, `''`, `'on'`, `'2'` → 400 ·
  gửi `the_vi_bat: 'true'` KÈM `voucher_toi_da` → 400, cả hai khoá giữ nguyên.
- **Bằng chứng đỏ** (`bang_chung_do.txt`): `--goc a0c6e3d7` → 75 · 4 (3 ca quản lý thật + ca nhân viên đỏ do ca trước); `--goc 5ecfa160` → 79 · 5 (đúng 5 ca giá trị lạ); `--goc ed47b492` → 11 · 73.
  Sau vá: **84 đạt · 0 hỏng**. `SỐ CA cong_cu/thu_WALLET1.js: 84`; dòng SỐ CA cũ (72, 128, 101, 62) đổi sang "số ca CŨ" để hồ sơ không còn hai số.
- **`dot_bien.py`**: 6 đột biến mới (bảng trên) — `TỔNG 37 · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0`, đối chứng XANH 84 · 0 (HEAD `4d37cb5c`).
- Cửa đọc `GET /api/pos/kh/the-vi/trang-thai` (`quay.js`) giữ `authenticate` (chỉ hai cờ, chat đồng ý).
- **Cho chat ghi sổ:** chủ quán chốt 06.12 "chỉ chủ quán bật / tắt thẻ Ví Apple" — chat ghi vào `QUYET_DINH_CHU_QUAN.md` (máy không sửa sổ này).

### Soát độc lập (`/ra-soat`) vòng ghép — lần 2 (HEAD 263e12cd) — báo cáo NGUYÊN VĂN
> KHÔNG ĐẠT. Mọi lỗi đều NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không ra ngoài Phạm vi. Mã vá ở settings.js đúng, bài thử và đột biến có giá trị. Lỗi nằm ở hồ sơ, và ở nửa khuôn hoa_don_hien chưa chép (kiểm giá trị 0/1).
>
> Mình đã chạy (chỉ đọc, không sửa file nào):
> - `python3 viec/WALLET-1/dot_bien.py` với 5 đột biến mới: đối chứng XANH 79 đạt · 0 hỏng. Cả 5 BẮT, mỗi đột biến khớp đúng ca của nó.
> - `dot_bien.py --goc a0c6e3d7 WALLET1` (server chưa vá) → 75 đạt · 4 hỏng, thoát 1.
> - `dot_bien.py --goc ed47b492 WALLET1` (mốc cổng) → 11 đạt · 68 hỏng, tổng 79 ca, khớp `SỐ CA` 79.
> - `node cong_cu/thu_HOPDONG_KH.js` → 160 đạt · 0 hỏng, khớp `SỐ CA` 160.
>
> LỖI TÌM ĐƯỢC:
> 1. **server/routes/settings.js:167 và :205** — Chỉ chép NỬA khuôn hoa_don_hien. hoa_don_hien có hai phần: cổng chỉ chủ quán (:163) và kiểm giá trị 0/1 trong `khoaSai` (:205 `|| key === KHOA_HOA_DON_HIEN`). `the_vi_bat` chỉ có phần cổng (:167).
>    Hậu quả: chủ quán gửi `'true'` / `'on'` / `''` vẫn nhận 200, nhưng công tắc lặng lẽ TẮT (theVi.js:46 so `=== '1'`). Lý do để ngoài ("settings.js ngoài Phạm vi", trang_thai.md:110) nay không còn.
>    Cách sửa: thêm `|| key === KHOA_THE_VI` vào vị từ :205, một ca `'true'` → 400, một đột biến bỏ vế đó. Giao diện luôn gửi '1'/'0' (client/src/utils/api.js:625), nên không gặp ở quầy. Khuôn K4 — NHẸ.
> 2. **viec/WALLET-1/trang_thai.md:229 và :110** — Phát hiện còn ghi "quản lý (manager) vẫn đổi được / cũng bật / tắt được" — nay SAI sau e9a6b4ea. Số dòng settings.js trích ở :228 đã trôi: :162→163, :167→172, :173→178, :185→190. Khuôn K1 — NHẸ.
> 3. **trang_thai.md** — Chưa ghi gì về vòng vá settings.js: 7 ca, 5 đột biến, 79 / 36/36 / npm test 183, HEAD. Bảng đột biến (:81) vẫn ghi "30/30 BẮT · 72 đạt", thiếu 5 dòng `*-CHI-CHU-QUAN`.
>    `### Câu 5` (:30) vẫn ghi "máy DỪNG", chưa có dấu "ĐÃ TRẢ LỜI". Số npm test --day-du chưa có dòng nào cho HEAD 263e12cd. Khuôn K1/K7 — NHẸ.
> 4. **cong_cu/thu_WALLET1.js:365–366** (ca "nhân viên (staff) đổi the_vi_bat → 403") — Ca này không thử phép mới. Staff bị `checkPermission` chặn (PERMISSION_DENIED), mà ca chỉ kiểm `status === 403`, không kiểm `code`.
>    Trên bản chưa vá nó đỏ chỉ vì ca "quản lý TẮT" ngay trước đã ghi '0'. Bằng chứng đỏ thật là 3 ca, không phải 4. Đột biến `VS-WALLET-CHI-CHU-QUAN-CHAN-STAFF` bị bắt bởi ca QUẢN LÝ. Không sai hành vi, chỉ thừa. Khuôn K3 — NHẸ.
>
> NGHI NGỜ: bang_chung_do.txt dòng `SỐ CA … 128` (:46) và `… 72` (:45, :75) vẫn nằm trước 160 / 79 — cổng đọc dòng SAU CÙNG nên không đỏ, người đọc thấy hai số mâu thuẫn · câu "thu_WALLET1.js đỏ trên ed47b492"
> không kèm dòng tổng (11 · 68) · client/src/utils/api.js:622 chú thích còn "📱 App khách hàng" (main cũng còn, không tính lỗi; sửa thì phải build lại) · settings.js:20 nạp cả theVi.js chỉ để lấy một chuỗi
> (không vòng phụ thuộc, không tác dụng phụ lúc nạp, lúc chạy không tốn thêm vì kh/index.js:33 đã nạp; HO-SO-2 cũng làm kiểu này).
>
> 8 mục: K3 bài đỏ trên server chưa vá 75 · 4, kiểm HÀNH VI (status, code, giá trị CSDL), có đối chứng, 5 đột biến neo đúng ca — chỉ có lỗi 4 · K4 chỉ 1 đường ghi the_vi_bat (PUT /settings); 13 đường ghi
> pos_settings khác đều khoá cố định; cổng :167 đứng trước mọi câu ghi — còn đúng lỗi 1 · K5 chủ quán bật / tắt qua theViApi.bat → qua; quản lý đổi khoá khác → qua; mọi màn khác chỉ gửi khoá riêng — không chặn oan ·
> K1 lỗi 2 và 3 · Tiền: không trường tiền · P1: từ 49e33d8e không đụng client/src · Đơn giản: cổng :167 có thể gộp với :163, tách để lời báo riêng cũng hợp lý.
> NGHIỆM THU: 7/7 mục có bằng chứng (A7: số npm test của HEAD 263e12cd chưa ghi — lỗi 3).
> CHƯA SOÁT ĐƯỢC: không chạy npm test / --day-du, không chạy đủ 36 đột biến, không chạy cổng, không xem giao diện trên điện thoại, chưa đọc QUYET_DINH_CHU_QUAN.md về quyết định 06.12.
> BÀI HỌC: KHOÁ thêm khoá vào nhóm "chỉ chủ quán" thì chép ĐỦ khuôn (cổng vai trò + `khoaSai`), mỗi vế một ca + một đột biến · NGUYÊN TẮC sửa mã làm một Phát hiện cũ hết đúng thì cùng commit gạch câu
> đó + mọi số dòng trích của file vừa chèn · NGUYÊN TẮC ca "phải bị chặn" của vai trò đã bị cổng khác chặn sẵn thì kiểm `code`, không đếm vào bằng chứng đỏ.

**Xử lý (vòng sửa 2 của vòng ghép — mọi lỗi NHẸ, máy tự làm theo LUAT §6.5):**
1. `settings.js:205` thêm `|| key === KHOA_THE_VI` (`60fe6cc7`) + 5 ca giá trị lạ (`5ecfa160`, đỏ trên gốc 79 · 5) + đột biến `BV-WALLET-GIA-TRI-01` (`4d37cb5c`, BẮT).
2. Gạch hai câu Phát hiện cũ (01.12 và vòng ghép), ghi số dòng mới 163 / 172 / 178 / 190.
3. Mục này + bảng đột biến 37/37 · 84 + Câu 5 ĐÃ TRẢ LỜI + bằng chứng `--day-du` (câu này sai lúc viết — bằng chứng ghi ở mục "Bằng chứng HEAD" cuối file, soát lần 3 lỗi 1).
4. Ca nhân viên kiểm `code === 'PERMISSION_DENIED'`, ghi là ca CANH; bằng chứng đỏ thật ghi 3 ca (`bang_chung_do.txt`).
Nghi ngờ: SỐ CA cũ đổi thành "số ca CŨ" (không còn hai số) + dòng tổng 11 · 73 trên `ed47b492` (bài nay 84 ca). Chú thích 📱 ở `api.js` và nạp `theVi.js` trong settings.js: GIỮ (main cùng kiểu; đổi `client/src` phải build lại dist — không đáng cho một chú thích).

## Soát bảo mật — vòng ghép lần 2 (06.12 tối, HEAD 263e12cd, diff thật `git diff ed47b492 HEAD`, sau bản vá "chỉ chủ quán")
Lỗi trước lọc: 0 · sau lọc: 0 (không có lỗ hổng nên không cần bước lọc). Báo cáo của người soát (tóm nguyên nội dung):
> **Không có lỗ hổng** (không lỗ nào chắc trên 80% là khai thác được), cả phần mới (`settings.js`) lẫn phần còn lại. Phần mới (e9a6b4ea): phép chặn (`settings.js:166-169`) đứng trước vòng ghi
> `INSERT … ON CONFLICT` (:251-259) — 403 thì không khoá nào được ghi, kể cả gửi kèm khoá khác · không lách bằng đổi tên khoá (cột `key` không `COLLATE NOCASE`, `database.js:582-586`; `theViBat` so đúng khoá và
> đúng `'1'`, `theVi.js:46`; `settings` dạng mảng chỉ sinh khoá "0", "1"…) · vai trò đọc lại từ `pos_users` mỗi lần (`auth.js:52-53`), khoá service không gắn ở `PUT /settings` · không còn đường ghi `the_vi_bat`
> khác (rà mọi chỗ ghi `pos_settings`: database.js, kho/*, chuong-trinh, quang-cao, tiers, khoaSaoLuuPos, giaoHang, settings.js:297/341 — đều khoá cố định; `POST /backup/restore` chỉ chủ quán, `backup.js:466-468`) ·
> nạp `theVi.js` từ settings.js không rủi ro (không đọc biến / chứng chỉ lúc nạp). Phần còn lại: `GET /api/kh/the-vi` sau `xacThucKhach`, khách từ token, công tắc → chứng chỉ → hạn mức, thẻ chỉ tên + QR,
> `no-store`, lỗi qua `loiMayChu` chung · `layQrKhach` giữ hành vi `/toi` · cửa trạng thái có `authenticate`, chỉ hai cờ · `docChungChi` nuốt lỗi không log · `THE_VI_CHUA_CAI` lời chung · quầy dùng
> `api.get/put`, không `dangerouslySetInnerHTML` · thư viện ngoài không thuộc phạm vi báo. **Kết luận: ĐẠT.**
Sau lần soát này chỉ thêm vế kiểm giá trị `'0'`/`'1'` (`settings.js:205`, siết chặt hơn — trả 400 trước vòng ghi), không mở đường mới.

SOÁT BẢO MẬT: ĐẠT

### Soát độc lập (`/ra-soat`) vòng ghép — lần 3 (HEAD e47bf3b5) — báo cáo NGUYÊN VĂN
> KHÔNG ĐẠT. Mọi lỗi đều NHẸ: không đụng tiền, điểm hay ví, không lộ thông tin, không ra ngoài Phạm vi.
> Phần mã của vòng sửa 2 đúng và đủ. Bài thử và đột biến có giá trị. Còn lỗi ở hồ sơ: một câu hứa "có bằng chứng --day-du bên dưới" nhưng bên dưới không có. Dòng "HEAD ĐÃ KIỂM" cũng đã cũ, nên cổng tĩnh đang ĐỎ.
>
> Mình đã chạy (chỉ đọc): `thu_WALLET1.js` → 84 · 0 · `thu_HOPDONG_KH.js` → 160 · 0 · `dot_bien.py --goc 5ecfa160 WALLET1` → 79 · 5, thoát 1, đỏ đúng 5 ca giá trị lạ · `--goc ed47b492 WALLET1` → 11 · 73 ·
> `dot_bien.py` toàn bộ: đối chứng XANH 84 · 0, TỔNG 37 · BẮT 37 · `kiem_tra_truoc_khi_giao.js --day-du` ở HEAD e47bf3b5 → PASS 183 · FAIL 0 · CẢNH BÁO 1 ·
> `cong.js tinh <kho> ed47b492 HEAD viec/WALLET-1` → ✗ CỔNG ĐỎ (TĨNH), 1 lý do [A19] · 3 đột biến tự dựng ngoài kho (siết `khoaSai` chặn mọi giá trị the_vi_bat → BẮT ở ca "chủ quán bật công tắc qua PUT";
> nới nhận `''` → BẮT; chỉ chặn `'true'` → BẮT ở ca `""`).
>
> LỖI TÌM ĐƯỢC:
> 1. trang_thai.md:310 — Câu "bằng chứng `--day-du` bên dưới" sai: bên dưới không có. Dòng `--day-du` duy nhất là :212, của HEAD 49e33d8e. Nửa này của lỗi 3 lần soát 2 CHƯA sửa. Số thật ở HEAD là PASS 183 · 0 · 1. K1. NHẸ.
> 2. trang_thai.md:179 — `HEAD ĐÃ KIỂM: b0a52ced` cũ hơn các commit đổi code e9a6b4ea và 60fe6cc7; cổng tĩnh: `✗ [A19] "HEAD ĐÃ KIỂM: b0a52ced" cũ hơn commit 60fe6cc đổi code`. Từ vòng ghép tới nay chưa có lần
>    `cong.js chay` ĐẠT nào (:250 ghi ĐỎ 74 lý do, "chạy lại sau Câu 5", chưa chạy lại). K7. NHẸ. Vẫn phải xong trước khi báo xong (A7).
> 3. bang_chung_do.txt:167 — Còn dòng sống `SỐ CA cong_cu/thu_WALLET1.js: 79` trước `: 84` ở :188, trái câu "để hồ sơ không còn hai số" (trang_thai.md:271, :312). Cổng không đỏ, người đọc vẫn thấy hai số. K1/K4 — sót dòng thứ 5. NHẸ.
> 4. bang_chung_do.txt:47 — Chú thích "6 dòng dưới … ghi số ca hiện tại" nay sai: 2 trong 6 dòng (:48 BAO1a, :50 KHODONVI1) đã thành "số ca CŨ". K1. NHẸ.
>
> NGHI NGỜ: vế mới trong `khoaSai` chỉ có một đột biến đăng ký (BV-WALLET-GIA-TRI-01), chưa có VS "siết quá tay" trong dot_bien.py — thử tay thì ca có sẵn (thu_WALLET1.js:358) BẮT, không phải lỗ; thêm cho đủ bảng K3 ·
> 4 ca giá trị lạ chạy nối nhau, vế "công tắc vẫn '0'" của ca sau phụ thuộc ca trước — trên gốc mỗi ca vẫn đỏ riêng nhờ `status 200`, không xanh oan · soát bảo mật lần 2 chạy ở 263e12cd, trước 60fe6cc7 —
> hồ sơ ghi rõ (:322), thay đổi chỉ siết thêm, trả 400 trước vòng ghi (settings.js:251), chấp nhận được.
>
> 8 MỤC: K3 ĐẠT (đỏ 79 · 5 trên gốc; kiểm status, `code`, giá trị CSDL qua `congTac()` / `khoaKhac()`; mỗi ca chỉ vi phạm một phép; BV-WALLET-GIA-TRI-01 bắt đúng ca `"true"`; lỗi 4 lần 2 đã sửa — ca nhân viên kiểm
> `PERMISSION_DENIED`, khớp auth.js:121, ghi là ca CANH) · K4 đủ (7 chỗ `role !== 'owner'` trong settings.js; mọi công tắc 0/1 chỉ chủ quán đã có kiểm giá trị — khoaSai :205, qua_chao_mung_bat :183,
> danh_gia_/gioi_thieu_ qua `kiemCaiDat`; chỗ ghi pos_settings khác khoá cố định hoặc chỉ chủ quán) · K5 không chặn oan (giao diện chỉ gửi `'1'`/`'0'`, api.js:625 là chỗ duy nhất; số JSON 0/1 vẫn qua vì `String(1) === '1'`;
> không màn nào gửi cả bộ cài đặt; khôi phục sao lưu ghi thẳng; dữ liệu cũ kiểu `'true'` đọc ra TẮT — chiều an toàn; quản lý đổi khoá khác vẫn 200) · K1 số trong hồ sơ đúng trừ lỗi 1, 3, 4 (đã kiểm settings.js
> :20/:163/:167/:172/:178/:190/:205, theVi.js:17, 7 + 5 ca, 72 → 79 → 84, 37/37, 79 · 5, 11 · 73, mã commit 5ecfa160 / 60fe6cc7 / 4d37cb5c) · Tiền: không có trường tiền · P1: từ 263e12cd không đụng client/src,
> so băm dist trong `--day-du` xanh · Nghiệm thu A1–A6 có bằng chứng, A7 thiếu · Đơn giản: mã vá một vế là gọn nhất; phần rườm là sửa lại dòng bằng chứng cũ thành "số ca CŨ" (cổng đọc dòng sau cùng) — vừa thừa vừa sót :167.
> NGHIỆM THU: 6/7 · thiếu A7 (`cong.js chay` ĐẠT ở HEAD chưa có, cổng tĩnh đỏ [A19]; số `--day-du` ở HEAD chưa ghi; `/ra-soat` đang lần 3).
> CHƯA SOÁT ĐƯỢC: không chạy `cong.js chay`; không chạy `npm test` thường (đã chạy `--day-du`, rộng hơn); không xem giao diện trên điện thoại; không thử thẻ thật trong Ví iPhone (chưa có chứng chỉ Apple);
> chưa đọc QUYET_DINH_CHU_QUAN.md về quyết định 06.12.
> BÀI HỌC: KHOÁ trước khi viết "bằng chứng X bên dưới", grep hồ sơ tìm đúng dòng X; mỗi vòng sửa đổi code kết thúc bằng `cong.js tinh` (A19) và ghi lại `HEAD ĐÃ KIỂM` · NGUYÊN TẮC "đổi mọi dòng số cũ" thì
> grep theo TÊN BÀI (`grep -n "thu_WALLET1.js:"`), không theo danh sách số nhớ trong đầu (sót :167 vì danh sách 72, 128, 101, 62 thiếu 79).
> Theo LUAT §6.5: đây là lần soát cuối và chỉ còn lỗi NHẸ, nên máy làm vòng sửa luôn trong phiếu.

**Xử lý (vòng sửa 3 của vòng ghép — lần soát cuối, mọi lỗi NHẸ; không gọi soát nữa):**
1. `--day-du` của HEAD ghi ở mục "Bằng chứng HEAD" dưới đây; câu sai ở mục vòng sửa 2 sửa lại cho đúng.
2. Chạy `cong.js chay` ở HEAD sạch (mục "Cổng chạy — sau vòng sửa 3") + dòng `HEAD ĐÃ KIỂM` cuối file (dòng cũ `b0a52ced` ở mục 01.12 giữ làm sử).
3. `bang_chung_do.txt` dòng `SỐ CA … thu_WALLET1.js: 79` → "số ca CŨ" (grep theo tên bài: nay chỉ còn MỘT dòng sống mỗi bài của việc — `thu_HOPDONG_KH.js: 160`, `thu_WALLET1.js: 84`).
4. Chú thích "6 dòng dưới" ghi rõ hai dòng BAO1a / KHODONVI1 là số cũ, số hiện tại ở mục main ed47b492.
Nghi ngờ "thiếu VS siết quá tay": thêm `VS-WALLET-GIA-TRI-CHAN-HET` (`b6999827`) → BẮT ở ca K5 "A4 chủ quán bật công tắc qua PUT" (HTTP 400). Hai nghi ngờ còn lại: giữ nguyên (người soát kết luận không xanh oan / chấp nhận được).

SOÁT LẦN CUỐI: chat soát thay

## Bằng chứng HEAD (sau vòng sửa 3 — code cuối ở `60fe6cc7`, sau đó chỉ đổi bài đột biến / hồ sơ)
- `node kiem_tra_truoc_khi_giao.js --day-du` (máy chạy ở code 4d37cb5c; người soát chạy lại ở e47bf3b5): **PASS 183 · FAIL 0 · CẢNH BÁO 1** — "✓ Qua hết" (gồm so băm dist với src).
- `node cong_cu/thu_WALLET1.js`: 84 đạt · 0 hỏng · `node cong_cu/thu_HOPDONG_KH.js`: 160 đạt · 0 hỏng.
- `python3 viec/WALLET-1/dot_bien.py` (HEAD b6999827): ĐỐI CHỨNG XANH 84 · 0 · **TỔNG 38 đột biến · BẮT 38 · SỐNG 0 · HỎNG 0 · LẠC 0**.

## Cổng chạy — sau vòng sửa 3 (mốc ed47b492 theo chat bàn 47)
`node tu_chay/cong.js chay . ed47b492 HEAD viec/WALLET-1` (HEAD 9e970e84, cây sạch; code cuối 60fe6cc7):
```
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 157 ca ≠ 160 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo (không phải lỗi): hợp đồng gốc `ed47b492` chưa có cửa `/the-vi` nên bài sinh ít ca hơn — đúng bằng chứng đỏ đã ghi (`bang_chung_do.txt`: 156 đạt · 1 hỏng = 157 ca).

## Bằng chứng nghiệm thu — vòng ghép (đếm từng mục, HEAD 9e970e84)
- A1 — `thu_WALLET1.js` [B] (Content-Type / Disposition / Cache-Control / storeCard một trường / QR = `/toi` qua `layQrKhach` / serial = id / màu / ảnh), [D], [E]: 84 đạt · 0 hỏng.
- A2 — [C] manifest SHA-1 từng tệp, chữ ký PKCS#7 (`openssl smime -verify`), WWDR kèm; đột biến VS-WALLET-ANH-SAU-BAM, VS-WALLET-BO-WWDR BẮT.
- A3 — [A] thiếu / rỗng / sai mật khẩu / .p12 hỏng / WWDR rác → 503 `THE_VI_CHUA_CAI`; [H] chứng chỉ đọc ở MỘT module; [G] trạng thái đã cài / chưa cài; không in log.
- A4 — [A] mặc định TẮT → 404; [F] 10 lượt / giờ (ca 10 · 11); [G] công tắc qua `PUT /api/pos/settings` — **chỉ chủ quán** (403 `CHI_CHU_QUAN`) và **chỉ '0' / '1'** (400) — chủ quán đồng ý 06.12.
- A5 — `HOP_DONG_API_KH.md` v37 TẠM (chat đánh lại lúc gộp lô); `thu_HOPDONG_KH.js` 160 đạt (đỏ trên `ed47b492`: 156 · 1); `BAO_APPKH.md` v37 tạm.
- A6 — `thu_WALLET1.js` ĐỎ trên gốc (`a5d2aa2`: 8 · 64; `ed47b492`: 11 · 73); chứng chỉ giả tự sinh; 4 đột biến phiếu đòi BẮT; tổng 38/38 BẮT.
- A7 — `--day-du` PASS 183 · FAIL 0 · CẢNH BÁO 1 (gồm `npm test`); `/soat-bao-mat` lần 2 ĐẠT (0 lỗ hổng); `/ra-soat` vòng ghép lần 1–3 KHÔNG ĐẠT (đều NHẸ) → đã sửa hết, SOÁT LẦN CUỐI: chat soát thay;
  `cong.js chay` ĐẠT (trên). `npm test` thường không chạy riêng lần này (`--day-du` chạy toàn bộ phép của nó + so băm dist).
- **CHƯA KIỂM:** thẻ THẬT trong Ví iPhone (chưa có chứng chỉ Apple); giao diện Cài đặt chưa xem trên điện thoại; Render có `openssl` / Node nào.
Nghiệm thu 7/7 có bằng chứng.

## Bài học (vòng ghép — bước 11)
- **KHOÁ 1** — thêm một khoá vào nhóm "chỉ chủ quán" phải chép ĐỦ khuôn có sẵn (cổng vai trò + kiểm giá trị trong `khoaSai`): đã khoá bằng ca + đột biến cho TỪNG vế (`thu_WALLET1.js` [G], 6 đột biến `*-CHI-CHU-QUAN` / `*-GIA-TRI-*`).
- **KHOÁ 2** — ca nhân viên kiểm đúng `code` của cổng chặn trước (`PERMISSION_DENIED`), không chỉ status — ca "phải bị chặn" mà hai phép cùng chặn không được đếm là bằng chứng đỏ.
- **NGUYÊN TẮC 1** — "đổi mọi dòng số cũ" thì grep theo TÊN BÀI (`grep -n "thu_WALLET1.js:"`), không theo danh sách số nhớ trong đầu (sót dòng 79).
- **NGUYÊN TẮC 2** — sửa mã làm một câu Phát hiện / một số dòng trích hết đúng thì cùng vòng gạch câu đó; trước khi viết "bằng chứng X bên dưới", grep đúng dòng X. Mỗi vòng sửa đổi code kết thúc bằng
  ghi lại `HEAD ĐÃ KIỂM` (bộ khung đóng băng tới khai trương — không thêm phép máy, ghi để chat xét đưa vào `KHUON_LOI.md`).
- **BỎ 1** — sửa lại dòng `SỐ CA` cũ thành dạng khác: cổng vốn đọc dòng SAU CÙNG; lần sau chỉ thêm mục mới, ghi một câu "số trước đây là số cũ".
- **Cho chat ghi sổ:** chủ quán chốt 06.12 "chỉ chủ quán bật / tắt thẻ Ví Apple" → `QUYET_DINH_CHU_QUAN.md`. Phát hiện cho XOA-TK-1: đặt `qr_code` NULL khi ẩn danh (thẻ Ví tĩnh không thu hồi được).
  `thu_QUATANG1.js` đỏ trên main (PHIEN_BAN = 35) — việc dọn sau.

## Báo cáo 7 mục — vòng ghép main
```
VIỆC:        WALLET-1 — Thẻ hội viên trong Ví Apple (vòng ghép main ed47b492 + Câu 5 "chỉ chủ quán bật")
ĐÃ SỬA:      gỡ xung đột ghép (kh/index.js, kh/quay.js, kiem_tra_truoc_khi_giao.js, AppKhachHang.jsx, HOP_DONG_API_KH.md v37 tạm, thu_HOPDONG_KH.js) + client/dist build lại;
             server/routes/settings.js:20 (tên khoá từ theVi.js), :167 (the_vi_bat chỉ chủ quán → 403 CHI_CHU_QUAN), :205 (khoaSai: chỉ '0'/'1' → 400);
             server/utils/theVi.js (export KHOA_BAT); cong_cu/thu_WALLET1.js (+12 ca); viec/WALLET-1/dot_bien.py (+7 đột biến)
BÀI THỬ:     thu_WALLET1.js: bài mới trên server chưa vá → ĐỎ (a0c6e3d7: 75 · 4 — 3 ca quản lý; 5ecfa160: 79 · 5 — 5 ca giá trị lạ; ed47b492: 11 · 73); sau vá → XANH 84 · 0.
             thu_HOPDONG_KH.js đỏ trên ed47b492 (156 · 1) → 160 · 0. dot_bien.py 38/38 BẮT, đối chứng xanh. --day-du 183 · 0 · 1. cong.js chay ĐẠT.
ĐÃ RÀ K4:    grep "role !== 'owner'" trong settings.js → 8 chỗ (6 công tắc + 2 cửa logo); mọi công tắc 0/1 chỉ chủ quán đều có kiểm giá trị; grep the_vi_bat / KHOA_BAT trong server, client/src → 1 đường ghi (PUT /settings);
             grep sinhQrKhongTrung|qr_code → /toi và /the-vi cùng qua layQrKhach, không chỗ nào khác cần sửa
CHƯA KIỂM:   thẻ THẬT trong Ví iPhone (chưa có chứng chỉ Apple — chỉ chứng chỉ giả); giao diện Cài đặt chưa xem trên điện thoại; Render có openssl / Node nào;
             số hợp đồng v37 là TẠM (chat đánh lại lúc gộp lô); soát bảo mật lần 2 chạy trước vế 0/1 (vế đó chỉ siết thêm)
GIT:         git log --oneline -2 → xem cuối câu trả lời
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học (vòng ghép) phía trên
```

HEAD ĐÃ KIỂM: 9e970e84

## Vòng ghép main b121eaed (07.12) — máy làm
Đối chiếu bước 1.4 (07.12, đầu phiên): HEAD = FETCH_HEAD = `f532b81` (bằng nhau, không cần kéo). `git log --oneline -3` lúc đó:
```
f532b81 Ghep main b121eaed (XOA-TK-1 v40) vao viec/WALLET-1 — con xung dot, may go: HOP_DONG_API_KH.md package-lock.json package.json server/routes/kh/index.js server/routes/settings.js  (+ client/dist: build lai)
b121eae Merge pull request #178 from pos-tuquyduong/viec/XOA-TK-1
1edeb91 XOA-TK-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM f2c5cd83
```
Kho mở ở dạng nông (`--is-shallow-repository` true) → ba bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ oan "bad revision cbbb809..HEAD / không đo được"; chạy `git fetch -q --unshallow origin viec/WALLET-1` (chỉ tải thêm lịch sử) rồi chạy lại: BH-2 100 · 0, SAOLUUDEM1 40 · 0, NDAPI1 90 · 0.

**Gỡ xung đột (giữ cả hai phía) — `cc8125f`, dist `a57fe5b`:**
- `HOP_DONG_API_KH.md`: PHIEN_BAN 41; DOC_TU_CODE = bản main + `WALLET-1 (utils/theVi.js)`; "Đã hẹn": giữ dòng "XOA-TK-1 đã xong ở v40", "THONG-BAO-1 đã xong ở v38", WALLET-1 thành "đã xong ở v41"; khối máy đọc `phien_ban` 41, cửa `/thiet-bi*` của main + `/the-vi` (tep) của việc này; `ma_loi` = main + `THE_VI_CHUA_CAI`; "Ghi chú v37" của WALLET đổi thành **"Ghi chú v41"** đặt TRƯỚC "Ghi chú v40" (ghi chú v37 NHU-CAU-1 của main giữ nguyên); nhật ký thêm dòng v41 sau v40; bảng cửa `GET /the-vi` và mục "Thẻ Ví Apple (v41)" trỏ v41.
- `cong_cu/thu_HOPDONG_KH.js`: khối WALLET đổi v37 → v41 (cần "Ghi chú v41", dòng nhật ký v41, `PHIEN_BAN ≥ 41`); các khối v37–v40 của main giữ nguyên.
- `package.json` / `package-lock.json`: giữ `passkit-generator ^3.7.0` + `web-push ^4.0.0`; `npm ci` qua (lock khớp, không phải sinh lại).
- `server/routes/kh/index.js`: giữ cả `cuaTheVi` + `router.get('/the-vi')` (việc này) lẫn `POST /toi/dong-y` (DONG-Y-1 của main).
- `server/routes/settings.js`: `khoaSai` = bản main (`KHOA_BAN_KHONG_KIEM`, `KHOA_XOA_TK`) + `|| key === KHOA_THE_VI` (chỗ vá "chỉ '0'/'1'" của WALLET-1 còn nguyên, `:226`); phép chặn "chỉ chủ quán" `:179` còn.
- `client/dist/`: build lại (`index-ClGWj1oS.js`).
- `viec/WALLET-1/BAO_APPKH.md`: hợp đồng v37 tạm → **v41**.

**Kết quả (HEAD `a57fe5b` + hồ sơ):**
- `thu_WALLET1.js` **84 đạt · 0 hỏng** (số ca không đổi) · `thu_HOPDONG_KH.js` **182 đạt · 0 hỏng** (160 → 182: main thêm ca v37–v40, ca WALLET đổi v37 → v41, số ca của KHỐI WALLET không đổi) · `thu_XOATK1.js` 111 · 0 · `thu_QUYENRA1.js` 76 · 0.
- `dot_bien.py` (HEAD `a57fe5b`): đối chứng XANH 84 · 0 · **TỔNG 38 · BẮT 38 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- `npm test` (kho nông, trước khi tải thêm lịch sử): PASS 186 · FAIL 4 · CẢNH BÁO 1 — 3 đỏ là lỗi kho nông (đã hết sau unshallow, ở trên); **1 đỏ THẬT** — dưới đây.

## Câu hỏi (07.12 — vòng ghép b121eaed) — cần chat thêm một dòng vào phiếu
**Lỗi thật còn lại:** `cong_cu/thu_NHUCAU1.js` đỏ 1 ca trên code đã ghép — "Màn App khách hàng: bài chạy hết mục — Build failed: `client/src/pages/CaiDat/AppKhachHang.jsx:7:25: ERROR: No matching export in "vo:utils/api" for import "theViApi"`".
Nguyên nhân: bài dựng `api` giả của riêng nó (`thu_NHUCAU1.js:68-72`, `apiGia`) chỉ có `api`, `nhuCauApi`, `productsApi`, `ndKhoaApi`; `AppKhachHang.jsx:7` (WALLET-1, Phạm vi đã được duyệt) import thêm `theViApi` (`api.js:647`). Chạy bản GỐC của bài trên code mới (đúng LUAT §6 mục 9): **TỔNG 145 đạt · 1 hỏng = 146 ca** → ĐỎ → đây là bài SỬA THƯỜNG (không ghi `## Bài thử cũ sửa`).
**Cách sửa đã soạn (chưa áp):** thêm đúng một dòng vào `apiGia` ngay dưới `ndKhoaApi`: `export const theViApi = { trangThai: async () => ({ da_cai: false, bat: false }), bat: async () => ({}) };` — không đổi ca nào khác, không ghi vào `goi` (cùng khuôn `ndKhoaApi.ds`).
**Vì sao dừng:** chat bàn 48 đã trả lời trong lời nhắn ("cho phép thêm `cong_cu/thu_NHUCAU1.js` vào Phạm vi WALLET-1 — CHỈ thêm theViApi vào api giả"), nhưng phiếu chưa có dòng đó: người gác chặn sửa `thu_NHUCAU1.js` (`G5-NGOAIPV`) và chặn máy sửa phiếu (`G1-PHIEU`). Máy không lách. **Đề nghị:** chat thêm dòng `- cong_cu/thu_NHUCAU1.js` vào `## Phạm vi` của phiếu, rồi cho máy chạy tiếp: (1) áp một dòng trên; (2) chạy lại `thu_NHUCAU1.js` (kỳ vọng 146 đạt · 0) và chép `SỐ CA cong_cu/thu_NHUCAU1.js: 146` + bằng chứng đỏ 145 · 1 vào `bang_chung_do.txt`; (3) thêm đột biến (gỡ dòng `theViApi` khỏi bài → ĐỎ lại) nếu chat muốn; (4) `npm test`, `--day-du`, `cong.js chay . b121eaed HEAD viec/WALLET-1`; (5) ghi `HEAD ĐÃ KIỂM`.
Chưa ghi `HEAD ĐÃ KIỂM` cho vòng này vì bộ kiểm còn đỏ 1 ca (dòng cuối cũ `HEAD ĐÃ KIỂM: 9e970e84` thuộc vòng trước; cổng A19 sẽ đỏ tới khi ghi lại). Main nay là 4304155b — KHÔNG ghép thêm theo lời chat; chat sẽ ghép sau.
CHƯA KIỂM (vòng này): `--day-du` và `cong.js chay` chưa chạy (chờ sửa bài NHUCAU1); thẻ thật trong Ví iPhone (chưa có chứng chỉ Apple); giao diện Cài đặt chưa xem trên điện thoại.

## Trả lời chat bàn 48 + hoàn tất vòng ghép b121eaed (07.12) — máy làm
**Câu hỏi ở mục trên: ĐÃ TRẢ LỜI.** Chat bàn 48 thêm `- cong_cu/thu_NHUCAU1.js` vào Phạm vi phiếu (commit `9234c9e4`); máy kéo về (fast-forward) rồi làm:
1. `abdcaf2e` — `cong_cu/thu_NHUCAU1.js`: thêm đúng một dòng `export const theViApi = { trangThai: async () => ({ da_cai: false, bat: false }), bat: async () => ({}) };` vào api giả. Bản GỐC chạy trên code mới: 145 đạt · 1 hỏng (146 ca) → ĐỎ = bài SỬA THƯỜNG (LUAT §6 mục 9, không ghi `## Bài thử cũ sửa`); sau vá 147 · 0.
2. Cổng `cong.js chay` lần đầu ĐỎ 2 lý do thật: **[A11]** `thu_NHUCAU1.js` XANH trên code gốc b121eaed (gốc chưa có mục "Thẻ Ví Apple" nên không import `theViApi`) và **[A16]** `bang_chung_do.txt` còn "SỐ CA thu_HOPDONG_KH.js: 160" ≠ 182. Xử lý: `c96cc2e5` thêm đúng MỘT ca **A5g** vào bài (mục "Thẻ Ví Apple: chưa cài" + nút Bật đọc qua `theViApi.trangThai` — đỏ trên gốc, xanh trên code mới) → bài nay **148 đạt · 0 hỏng**; `2d51e45e` ghi `SỐ CA thu_NHUCAU1.js: 148` và `SỐ CA thu_HOPDONG_KH.js: 182` (dòng cuối của mỗi bài là dòng cổng đọc).
3. Kiểm lại ở HEAD `2d51e45e` (cây sạch, kho đã unshallow):
   - `node cong_cu/thu_NHUCAU1.js` 148 · 0 · `thu_WALLET1.js` 84 · 0 · `thu_HOPDONG_KH.js` 182 · 0 · `thu_XOATK1.js` 111 · 0 · `thu_QUYENRA1.js` 76 · 0 · `viec/WALLET-1/dot_bien.py` 38/38 BẮT (đối chứng xanh 84 · 0; chạy ở `a57fe5b1` — sau đó chỉ đổi `thu_NHUCAU1.js` và hồ sơ, không đổi `server/` hay `thu_WALLET1.js`).
   - `node kiem_tra_truoc_khi_giao.js --day-du`: **PASS 194 · FAIL 0 · CẢNH BÁO 1** ("✓ Qua hết", gồm so băm dist với src và các phép của `npm test`). Lần `npm test` đỏ 4 ở đầu vòng (kho nông + NHUCAU1) đã xử lý hết như trên.
   - `node tu_chay/cong.js chay . b121eaed HEAD viec/WALLET-1` (HEAD `2d51e45e`, cây sạch):
```
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 179 ca ≠ 182 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo A16 không phải lỗi: gốc b121eaed chưa có cửa `/the-vi` / mục v41 nên bài in ít ca hơn (bằng chứng đỏ đã ghi).

**Nghiệm thu (đếm lại, HEAD `2d51e45e`)** — A1–A6: `thu_WALLET1.js` 84 · 0 + `dot_bien.py` 38/38 + `thu_HOPDONG_KH.js` 182 · 0 (hợp đồng v41, cửa trả tệp). A7: `--day-du` 194 · 0 · 1; `cong.js chay` ĐẠT; `/soat-bao-mat` lần 2 ĐẠT và `/ra-soat` đã xong ở vòng ghép trước — vòng này chỉ gỡ xung đột (giữ cả hai phía) + một dòng api giả + một ca, không mở đường mới ở `server/` (không có chỗ vá mới, nên không soát lại).

## Báo cáo 7 mục — vòng ghép main b121eaed
```
VIỆC:        WALLET-1 — Thẻ hội viên trong Ví Apple (ghép main b121eaed: XOA-TK-1 v40, DONG-Y-1 v39, THONG-BAO-1 v38, NHU-CAU-1 v37 → WALLET-1 = v41)
ĐÃ SỬA:      HOP_DONG_API_KH.md (v41, ghi chú v41 trước v40, nhật ký, khối máy đọc, ma_loi) · cong_cu/thu_HOPDONG_KH.js (khối WALLET v37 → v41) · package.json + package-lock.json (giữ passkit-generator + web-push)
             · server/routes/kh/index.js (giữ /the-vi + /toi/dong-y) · server/routes/settings.js (khoaSai thêm `|| key === KHOA_THE_VI`, :226) · client/dist build lại
             · cong_cu/thu_NHUCAU1.js (+ theViApi vào api giả, +ca A5g) · viec/WALLET-1/BAO_APPKH.md (v41)
BÀI THỬ:     thu_NHUCAU1.js bản gốc trên code mới → ĐỎ 145 · 1 (theViApi); cổng A11 đỏ (xanh trên gốc b121eaed) → thêm A5g; sau vá → XANH 148 · 0.
             thu_HOPDONG_KH.js 182 · 0 · thu_WALLET1.js 84 · 0 · thu_XOATK1.js 111 · 0 · thu_QUYENRA1.js 76 · 0 · dot_bien.py 38/38 BẮT · --day-du 194 · 0 · 1 · cong.js chay ĐẠT
ĐÃ RÀ K4:    grep "<<<<<<<|>>>>>>>" khắp kho (trừ node_modules, dist) → 0 chỗ; grep "v37" HOP_DONG_API_KH.md → 12 dòng, đã đối chiếu ở lượt gỡ: còn lại là ghi chú / nhật ký NHU-CAU-1, chữ "máy ghi tạm v37" (lịch sử) và nhắc `/menu` — không dòng nào còn trỏ thẻ Ví về v37; grep "theViApi" client/src + cong_cu →
             AppKhachHang.jsx, api.js:647, thu_WALLET1.js, thu_NHUCAU1.js (api giả) — grep "export const ndKhoaApi" trong cong_cu → 2 file: thu_NHUCAU1.js (dựng api giả — đã vá) và thu_NDAPI1.js (chỉ dò chuỗi trong api.js thật :731, không dựng api giả; chạy 90 · 0 xanh) → không còn bài dựng api giả thiếu theViApi
CHƯA KIỂM:   thẻ THẬT trong Ví iPhone (chưa có chứng chỉ Apple — chỉ chứng chỉ giả); giao diện Cài đặt trên điện thoại; Render có openssl / Node nào; số hợp đồng v41 do chat có thể đánh lại nếu main đã đi tiếp
             (main nay là 4304155b — KHÔNG ghép theo lời chat, chat ghép sau; KHUNG-GIO-1 / LAM-MOI-1 có thể xung đột lần nữa); ca A5g đỏ-trên-gốc chỉ được cổng A11 xác nhận gián tiếp (máy mây chặn `git worktree` nên không dựng bản gốc riêng để đọc dòng đỏ)
GIT:         git log --oneline -2 → xem cuối câu trả lời
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 1 · BỎ 1 — chi tiết ở ## Bài học (vòng ghép b121eaed) bên dưới
```

## Bài học (vòng ghép b121eaed — bước 11)
- **KHOÁ 1** — bài thử dựng `api` giả của riêng nó (thu_NHUCAU1.js `apiGia`) vỡ khi màn thật import thêm một export: cổng không canh. Đề xuất cho chat (ngoài Phạm vi, máy KHÔNG làm): một phép tĩnh "mọi export có tên mà `client/src/pages/CaiDat/*.jsx` import từ `utils/api` phải có trong `apiGia` của bài nào dựng màn đó" — hoặc `apiGia` đọc danh sách export từ `api.js` thật (Proxy) thay vì liệt kê tay; ca đỏ: bỏ dòng `theViApi` khỏi `apiGia` → bài đỏ (đã thấy: 145 · 1).
- **NGUYÊN TẮC 1** (K4/K5) — thêm một export vào `utils/api.js` mà màn dùng thì grep `export const ndKhoaApi` (cùng khuôn) khắp `cong_cu/` tìm mọi bài dựng api giả; bài cũ sửa kèm màn mới thì cần ca ĐỎ trên gốc cho chính phần thêm (cổng A11 đỏ vì bản sửa một dòng vẫn xanh trên gốc).
- **BỎ 1** — kho mở dạng nông làm ba bài đỏ oan (`bad revision cbbb809..HEAD`); chỉ là môi trường — `git fetch --unshallow` đã có trong bước 1.3 của skill.

HEAD ĐÃ KIỂM: 2d51e45e

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 7c1016ee
