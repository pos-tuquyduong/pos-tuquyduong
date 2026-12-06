# LOGO-TAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/LOGO-TAI-1`; HEAD = FETCH_HEAD = `de17811`; kho phiên này bị cắt lịch sử (shallow) nên đã `git fetch --unshallow` (chỉ tải thêm lịch sử, không đổi file).
```
de17811 PHIEU: LOGO-TAI-1 — tải logo luôn xong hoặc báo lỗi, thu nhỏ trước khi gửi
03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c
```
Ghi chú: một mục của `npm test` (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2) đỏ khi kho còn bị cắt lịch sử ("bad revision cbbb809"); sau khi tải đủ lịch sử thì xanh.

## A0 — đo trước khi sửa (K1)
Dựng trên kho thử (file libsql cục bộ), chạy bài thử trên cây gốc `de17811`: POST /logo ảnh 59 KB →
- **3 câu SQL**: tra người dùng, GHI `store_logo`, rồi `SELECT value FROM pos_settings WHERE key='store_logo'` (đọc lại CẢ dòng base64);
- **trả về 80.691 byte** (ảnh 59 KB → ~80 KB base64, gửi ngược về quầy); thời gian ~7 ms.
→ Chỗ nặng khi đi qua mạng tới Turso: **ghi** ~80 KB, **đọc lại** ~80 KB, **trả về** ~80 KB. Kho thử là file cục bộ, KHÔNG qua mạng, nên **không dựng lại được cảnh treo**; đường nào treo thật trên production (ghi, đọc lại hay trả về): **CHƯA KIỂM**. Phía quầy thì chắc chắn: `uploadLogo` là `fetch` trần không hạn (InvoiceSettings.jsx cũ 370-382), treo thì không bao giờ vào `catch` — đúng hiện tượng "không báo gì". A1–A3 đúng bất kể nguyên nhân.

## Đã làm
- `client/src/utils/thuNhoAnh.js` (mới): `tinhKichThuoc`, `coTrongSuot`, `chonBanNen` (thuần) + `thuNhoAnh(file)` (canvas) + `taiLogo(file, {gui})` (không bao giờ ném). Hằng số có tên: `CANH_DAI_TOI_DA` 400, `MUC_TIEU_BYTE` 40 KB, `BAC_CHAT_LUONG`, `BAC_CANH_PNG`.
- `client/src/utils/api.js`: `api.upload(endpoint, formData, { han })` (hạn tuỳ chọn; mặc định KHÔNG hạn → `syncApi.import` giữ hành vi cũ); `logoApi.tai / logoApi.xoa`, `HAN_LOGO_MS = 20000`.
- `client/src/pages/InvoiceSettings.jsx`: bỏ `uploadLogo` / `deleteLogo` (`fetch` trần) và tiền kiểm 500 KB ảnh gốc, bỏ nhánh FileReader ảnh gốc; thêm `taiLogoLen`, state `dangTaiLogo` (khoá ô chọn tệp + chữ "Đang tải…"), `loiLogo` (hộp lỗi + "Thử lại" gửi lại đúng ảnh đã thu nhỏ) + toast `baoLoi`.
- `server/routes/settings.js`: trần 60 KB (413 `LOGO_QUA_TO`), kiểm đã lưu bằng `SELECT length(value)` (không khớp → 500 `LOGO_KHONG_LUU`), không trả base64, bọc multer (413 `LOGO_QUA_TO` · 400 `LOGO_SAI_LOAI` thay cho "Internal server error").
- `kiem_tra_truoc_khi_giao.js`: `NGUONG_FETCH` 19 → 17 (bánh cóc hạ theo, không nới phép nào).
- `client/dist` đã build (`index-C-qpq9WB.js`).

## Rà K4
- `grep -rnE "uploadLogo|deleteLogo" client/src server` → 0 chỗ còn lại.
- Máy chủ đọc `store_logo` (grep `store_logo` + `FROM pos_settings`): `settings.js:68` loại trừ (đúng) · `GET /:key` (logoCache — cần, không đổi) · verify cũ (ĐÃ BỎ) · `DELETE` chỉ `UPDATE` (không đọc) · `server/utils/hangDoiIn.js:117` `LIKE 'store\_%'` đọc cả dòng logo cho trạm in mỗi lệnh in → **Phát hiện** (ngoài Phạm vi; logo nhỏ lại thì nhẹ theo).
- `catch {}` / `.catch(() => {})` trong vùng sửa: `thuNhoAnh.js:49` (ném lại mã `KHONG_DOC_DUOC`, không nuốt) · `api.js:70/76/95` (cũ, đều ném lỗi tiếng Việt). Không có chỗ nuốt lỗi im lặng.

## Phát hiện (ngoài Phạm vi — không sửa)
1. Hai bản thu nhỏ ảnh cùng tồn tại: `client/src/pages/Kho/anh.js:31` (JPEG/WebP, có `tran` + `ha`) và `utils/thuNhoAnh.js` mới. Không dùng lại `anh.js` vì không có PNG trong suốt, và file đó import `api.js` nên không thử được trong Node. Gộp sau.
2. `client/src/pages/Settings.jsx:726,755`: `fetch` trần FormData (xem trước / khôi phục sao lưu) không hạn — cùng khuôn "treo im lặng" (có `catch` nên không im, nhưng treo được).
3. `server/utils/hangDoiIn.js:117` đọc cả dòng `store_logo` mỗi lệnh in (xem A0).
4. Lỗi multer ở các route khác dùng `upload.single` trần cũng rơi vào "Internal server error" của `server/index.js:216` (chưa rà hết).

## Bảng chỗ vá → đột biến (47 đột biến, mỗi tên một dòng trong `dot_bien.py`; kết quả: BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| `tinhKichThuoc` (cạnh 400, không phóng to, cạnh ngắn ≥ 1) | VS-CANH-500 · VS-PHONG-TO-ANH-NHO · VS-CANH-NGAN-LA-CHUAN · BV-CANH-NGAN-VE-0 |
| `chonBanNen` / hằng số 40 KB / bậc | VS-MUC-TIEU-50KB · VS-NGUONG-NHO-HON · VS-NGUONG-NOI-LONG · BV-BO-MUC-TIEU · VS-MAC-DINH-MUC-TIEU-VO-HAN · VS-BAC-CHAT-LUONG-TANG |
| PNG nền trong suốt | BV-BO-TRONG-SUOT · VS-TRONG-SUOT-CHI-KHI-HET · VS-BAC-PNG-DAO |
| `taiLogo` (không im lặng, lời thường) | BV-NUOT-KHONG-SUCCESS · VS-SUCCESS-LONG · VS-LOI-KY-THUAT-LO · VS-LOI-KHONG-PHAN-BIET · VS-CAU-QUA-CHI-TIET-SAI · VS-CAU-KHONG-DOC-SAI |
| `api.upload` hạn + `logoApi` | BV-BO-HAN-UPLOAD · BV-BO-SIGNAL-UPLOAD · BV-UPLOAD-QUA-HAN-THANH-MANG · VS-HAN-LOGO-10-PHUT · VS-LOGO-TAI-KHONG-HAN-MAC-DINH · BV-XOA-KHONG-HAN · VS-UPLOAD-GUI-JSON-HEADER |
| Trần 60 KB | VS-TRAN-GOM-60KB · VS-TRAN-62KB · BV-BO-TRAN-60KB · VS-413-THIEU-MA |
| Bỏ đọc lại cả dòng / kiểm đã lưu | BV-VERIFY-CU-DOC-LAI-CA-DONG · VS-TRA-LAI-BASE64 · BV-BO-KIEM-DA-LUU · VS-KIEM-CHI-HOI-CO-DONG |
| Quyền | BV-BO-KIEM-QUYEN-LOGO · VS-QUYEN-CHO-NHAN-VIEN · VS-QUYEN-CHI-CHU |
| Bọc multer | BV-BO-BOC-MULTER · VS-500KB-THANH-400 · BV-LOAI-LA-ROI-500 |
| Màn (quét cấu trúc) | BV-BO-KHOA-O-CHON-TEP · BV-BO-CHU-DANG-TAI · BV-MO-KHOA-NGOAI-FINALLY · BV-BO-HOP-LOI · VS-THU-LAI-DOI-CHON-LAI · BV-FETCH-TRAN-XOA-LOGO · VS-CON-CHAN-500KB-GOC |

Lần chạy đầu 46/47 (SỐNG: BV-BO-KHOA-O-CHON-TEP vì regex `disabled={dangTaiLogo}` cũng khớp nút "Thử lại"); đã siết ca E2 thành `<input … type="file" … disabled={dangTaiLogo}>` và chạy lại → BẮT.

## Kiểm
- `node cong_cu/thu_LOGOTAI1.js`: 74 đạt · 0 hỏng (gốc `de17811`: 9 đạt · 67 hỏng — `bang_chung_do.txt`).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 177 · FAIL 0 · CẢNH BÁO 1.
- Keo canvas (không chạy được trong Node) thử bằng Chromium thật (Playwright): JPEG 2000×1500 → JPEG 400×300 (6,2 KB) · PNG nền trong suốt 800×600 → PNG 400×300 (9,9 KB) · PNG đặc 120×80 giữ 120×80 (không phóng to) · nhiễu 1200×1200 → `QUA_CHI_TIET` · `image/heic` và PNG hỏng → `KHONG_DOC_DUOC` · `taiLogo` ghép thật ra `ok:true`.
