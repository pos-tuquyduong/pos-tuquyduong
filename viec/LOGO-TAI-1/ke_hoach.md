# LOGO-TAI-1 — kế hoạch

Mốc: `de17811` (PHIEU). Việc thường, không chờ duyệt. Đã đọc trong lượt này: `server/routes/settings.js` 245-317 (POST/DELETE /logo),
`client/src/pages/InvoiceSettings.jsx` 328-394 (`api` cục bộ, `uploadLogo`/`deleteLogo` = `fetch` trần) + 734-788 (`handleLogoUpload`) + 890-956 (ô logo),
`client/src/utils/api.js` 176-260 (`request` có `han`, `upload` KHÔNG có `han`), `client/src/utils/logoCache.js` (LOGO-CHO-1, không đụng).

## Chọn phương án

| Phần | A | B (chọn) | Lý do |
|---|---|---|---|
| Thời hạn gửi | thêm `han` vào `api.upload` + `logoApi` trong `api.js` | tự dựng AbortController trong InvoiceSettings | A: hết `fetch` trần (A2), dùng lại bộ phân loại lỗi / `QUA_HAN` / `MAT_KET_NOI` của `api.js`; ~14 dòng. Chọn **A**. |
| Thu nhỏ | hàm thuần `tinhKichThuoc` + `chonBanNen(veRa, bac, mucTieu)` + keo canvas mỏng `thuNhoAnh(file)` trong `utils/thuNhoAnh.js` | viết thẳng trong handler | A: phần thuần có bài thử trong Node; keo canvas chỉ chạy trong trình duyệt (thử bằng Chromium có sẵn). Chọn **A**. ~55 dòng. |
| Điều phối "không im lặng" | `taiLogo(file, { thuNho, gui })` trong `thuNhoAnh.js`, KHÔNG BAO GIỜ ném, trả `{ ok, dataUrl }` hoặc `{ ok:false, lyDo }` | rải try/catch trong handler | A: một chỗ, thử được không cần React. Chọn **A**. ~20 dòng. |
| Máy chủ | thêm trần 60 KB + `SELECT length(value)` + không trả base64 | giữ verify cũ, chỉ thêm trần | B không xử lý được gốc (đọc cả dòng to). Chọn **A**. ~10 dòng. |
| Hộp lỗi + "Thử lại" | state `loiLogo = { lyDo, anh }` trong InvoiceSettings, hộp đỏ dưới ô logo, "Thử lại" gửi lại đúng ảnh đã thu nhỏ (không bắt chọn lại) | toast `baoLoi` | Toast không có nút Thử lại. Chọn **A** (~12 dòng JSX). |

Tổng ước lượng: ~110 dòng code (vượt ~80 của phiếu vì phiếu đòi thêm hộp lỗi + hàm thuần tách riêng) + ~250 dòng thử.

## Ánh xạ Nghiệm thu → ca thử (`cong_cu/thu_LOGOTAI1.js`, `--goc <gốc kho>` cho đột biến)

- **A0** [Đ] đo trên kho thử (file cục bộ): dòng 100 KB, ghi nhận byte câu trả lời + thời gian ghi/đọc; in dòng `ĐO`. Kho cục bộ KHÔNG qua mạng nên không dựng lại được cảnh treo của Turso → ghi CHƯA KIỂM nguyên nhân thật.
- **A1** [A] `tinhKichThuoc` (cạnh dài ≤ 400; ảnh nhỏ giữ nguyên, KHÔNG phóng to; ngay dưới 399/400 · ngay trên 401; dọc/ngang/vuông; làm tròn ≥ 1) · `chonBanNen` (bậc đầu đạt thì dừng, đúng 40 KB đạt, 40 KB + 1 chuyển bậc kế, hết bậc → null) · hằng số 400 / 40 KB (khoá số phiếu chốt) · [B] `taiLogo`: ảnh không đọc được → "Chỉ nhận JPG, PNG, GIF"; nén không được → "Ảnh quá chi tiết, chọn ảnh đơn giản hơn".
- **A2** [C] `logoApi.tai` qua `api.js` THẬT (esbuild): máy chủ giả treo → `QUA_HAN` trong ≤ hạn (hạn nhỏ qua tham số) · mặc định không truyền = 20000 (bắt `setTimeout` như LOGO-CHO-1) · JSON hỏng (200 không JSON) → `taiLogo` ok:false · HTTP 500/413/mạng đứt → ok:false, lời không chứa "HTTP"/stack · upload KHÔNG gửi `Content-Type: application/json` (K5: multipart) · DELETE qua `api.js` có hạn · [E] màn: không còn `fetch(` cho logo, có `dangTaiLogo` khoá nút + chữ "Đang tải…", có "Thử lại" (quét cấu trúc — nói rõ ở tên ca).
- **A3** [D] máy chủ thật + kho file tạm: 403 nhân viên thường · quản lý 200 · ngay dưới/ngay trên 60 KB (61440 → 200, 61441 → 413 `LOGO_QUA_TO`) · không statement nào `SELECT … value … store_logo` trong lúc POST (bắt ở `execute` của client kho) · câu trả lời không chứa base64 · ghi mất (INSERT bị nuốt) → 500 `LOGO_KHONG_LUU` (không báo xong oan) · K5: GET `/settings/store_logo` vẫn trả đúng ảnh (logoCache dùng), GET `/settings` vẫn KHÔNG lộ logo, DELETE vẫn xoá, loại ảnh lạ vẫn 400.
- **A4** = các ca trên, **đỏ trên `de17811`**; `bang_chung_do.txt` + dòng `SỐ CA`.
- **A5** thử tay của chủ quán — ghi 3 thao tác ở báo cáo.

## Đường song song / K4 (đã grep, ghi kết quả vào trang_thai.md)
- `uploadLogo` / `deleteLogo` chỉ có trong `InvoiceSettings.jsx` (grep cả `client/src`).
- Máy chủ đọc `store_logo`: `settings.js:68` (loại trừ, đúng) · `:91` GET /:key (logoCache — cần) · `:270` verify (BỎ) · `hangDoiIn.js:117` (`LIKE 'store\_%'` đọc logo cho trạm in — ngoài Phạm vi, ghi Phát hiện; logo nhỏ lại thì nhẹ theo).
- `.catch(() => {})` / `catch {}` rỗng trong vùng sửa: rà ở bước tự rà.
- Bánh cóc `NGUONG_FETCH`: hạ khi số `fetch(` ngoài `api.js` giảm (đo lúc chạy).

## Luồng hợp lệ KHÔNG được chặn (K5)
Ảnh nhỏ hơn 400 giữ nguyên cỡ · PNG nền trong suốt vẫn ra PNG · GIF/PNG/JPG qua máy chủ · quản lý (không chỉ chủ) tải được · logo cũ lớn đã lưu trên production vẫn đọc/hiện được (không thêm trần phía ĐỌC) · xoá logo · LOGO-CHO-1 (logoCache) không đổi.

## Đột biến (`dot_bien.py`): mỗi chỗ vá một VS- và một BV- (tên ghi ở trang_thai.md sau khi chạy).

## Điều chỉnh sau khi agent phụ soát kế hoạch (4 câu)
1. Ngoài Phạm vi: không.
2. Có `client/src/pages/Kho/anh.js:31-57` (`thuNhoAnh` JPEG/WebP, có `tran` + `ha`). **Không dùng lại**, lý do đọc từ chính file đó: (i) không có nhánh PNG nền trong suốt (JPEG làm nền đen — phiếu đòi PNG); (ii) file import `utils/api.js` nên không nạp trực tiếp được trong Node để thử; (iii) cạnh dài ≤ 400 không vuông, cỡ khác. Phần keo canvas của tôi ~15 dòng. Ghi Phát hiện: hai bản thu nhỏ ảnh cùng tồn tại, gộp sau (ngoài Phạm vi).
3. Ca còn thiếu → đã thêm: PNG trong suốt (`coTrongSuot`, `BAC_CANH_PNG`) là hàm thuần có ca; keo canvas thử bằng Chromium có sẵn (kết quả ghi trang_thai.md). Hộp lỗi / khoá nút / "Đang tải…" chỉ quét cấu trúc (nói rõ ở tên ca; .jsx không chạy trong Node). A4 cuối (npm test, --day-du, /ra-soat, cong.js chay, build dist) = các bước 6, 8, 11 của skill, ghi ở trang_thai.md.
4. Đường song song thật tìm thấy: (a) tiền kiểm cũ `InvoiceSettings.jsx:737-744` (kiểu ảnh + 500 KB gốc) chặn ảnh điện thoại > 500 KB trước khi kịp thu nhỏ → BỎ kiểm cỡ gốc, kiểm kiểu chuyển vào `thuNhoAnh` ("Chỉ nhận JPG, PNG, GIF"). (b) `:749-780` đọc `result.data?.logo` + nhánh FileReader ảnh gốc → thay bằng `dataUrl` đã thu nhỏ. (c) **multer ném Error thường → `server/index.js:216` trả 500 "Internal server error"** (không `code`) cho tệp > 500 KB / sai loại → bọc `upload.single` trong `settings.js` trả `{ error, code }` (413 `LOGO_QUA_TO` · 400 `LOGO_SAI_LOAI`), có ca. (d) `api.upload` còn có `syncApi.import` (api.js:539) dùng chung → `han` là tham số tuỳ chọn, mặc định KHÔNG hạn (hành vi cũ giữ). (e) Phát hiện ngoài Phạm vi: `Settings.jsx:726,755` fetch trần FormData không hạn (khôi phục sao lưu).
