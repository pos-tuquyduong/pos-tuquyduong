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
- Máy chủ đọc `store_logo` (grep `store_logo` + `FROM pos_settings`): `settings.js:68` (số dòng Ở GỐC `de17811`; sau vá là 81-82) loại trừ (đúng) · `GET /:key` (logoCache — cần, không đổi) · verify cũ (ĐÃ BỎ) · `DELETE` chỉ `UPDATE` (không đọc) · `server/utils/hangDoiIn.js:117` `LIKE 'store\_%'` đọc cả dòng logo cho trạm in mỗi lệnh in → **Phát hiện** (ngoài Phạm vi; logo nhỏ lại thì nhẹ theo).
- `catch {}` / `.catch(() => {})` trong vùng sửa: `thuNhoAnh.js:49` (ném lại mã `KHONG_DOC_DUOC`, không nuốt) · `api.js:70/76/95` (cũ, đều ném lỗi tiếng Việt). Không có chỗ nuốt lỗi im lặng.

## Phát hiện (ngoài Phạm vi — không sửa)
1. Hai bản thu nhỏ ảnh cùng tồn tại: `client/src/pages/Kho/anh.js:31` (JPEG/WebP, có `tran` + `ha`) và `utils/thuNhoAnh.js` mới. Không dùng lại `anh.js` vì không có PNG trong suốt, và file đó import `api.js` nên không thử được trong Node. Gộp sau.
2. `client/src/pages/Settings.jsx:726,755`: `fetch` trần FormData (xem trước / khôi phục sao lưu) không hạn — cùng khuôn "treo im lặng" (có `catch` nên không im, nhưng treo được).
3. `server/utils/hangDoiIn.js:117` đọc cả dòng `store_logo` mỗi lệnh in (xem A0).
4. Lỗi multer ở các route khác dùng `upload.single` trần cũng rơi vào "Internal server error" của `server/index.js:216` (chưa rà hết).

## Bảng chỗ vá → đột biến (62 đột biến, mỗi tên một dòng trong `dot_bien.py`; kết quả cuối: BẮT 62 · SỐNG 0 · HỎNG 0 · LẠC 0)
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
| Vòng sửa 1 — hạn phủ cả thân | BV-READBODY-NGOAI-HAN |
| Vòng sửa 1 — PNG trong suốt cuối ảnh | VS-TRONG-SUOT-CHI-QUET-DAU |
| Vòng sửa 1 — Thử lại dùng đúng ảnh cũ | VS-THU-LAI-NEN-LAI · BV-THU-LAI-KHONG-TRUYEN-ANH · VS-HOP-LOI-ANH-NULL |
| Vòng sửa 1 — kiểm đã lưu lệch / lỗi multer khác / lỗi máy chủ có code | VS-KIEM-LUU-CHI-SO-100 · VS-LOI-MULTER-LA-THANH-400 · BV-CATCH-POST-LO-LOI-NOI-BO · VS-CATCH-MAT-KET-NOI-KHO |
| Vòng sửa 1 — thân hàm màn | BV-BO-XOA-HOP-LOI-CU · BV-BO-HIEN-ANH-SAU-TAI · BV-BO-BAO-XONG-LOGO · BV-BO-XOA-GIA-TRI-O-CHON-TEP · BV-CATCH-NGOAI-NUOT-LOI |
| Vòng sửa 1 — đăng ký bài thử vào `npm test` | BV-HUY-DANG-KY-BAI-THU |

Lần chạy đầu 46/47 (SỐNG: BV-BO-KHOA-O-CHON-TEP vì regex `disabled={dangTaiLogo}` cũng khớp nút "Thử lại"); đã siết ca E2 thành `<input … type="file" … disabled={dangTaiLogo}>` và chạy lại → BẮT.

## Kiểm (sau vòng sửa 1)
- `node cong_cu/thu_LOGOTAI1.js`: 88 đạt · 0 hỏng (gốc `de17811`: 11 đạt · 79 hỏng — `bang_chung_do.txt`, `SỐ CA` 88).
- `python3 viec/LOGO-TAI-1/dot_bien.py`: 62 đột biến · BẮT 62 · SỐNG 0 · HỎNG 0 · LẠC 0 (lần chạy đầu 60 BẮT + 2 HỎNG vì mẫu `daLuu.n !== …` đổi thành `Number(daLuu.n) !== …`; đã sửa mẫu, chạy lại hai ca đó → BẮT).
- `node kiem_tra_truoc_khi_giao.js --day-du` (gồm toàn bộ `npm test`): PASS 178 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước việc này). Bài mới nằm trong đó: `✓ bài chạy thật cong_cu/thu_LOGOTAI1.js xanh`.
- `node tu_chay/cong.js chay . de17811^ HEAD viec/LOGO-TAI-1` → `✓ CỔNG CHẠY ĐẠT`. Kèm một dòng cảnh báo A16: bài chạy trên gốc in 90 ca ≠ 88 ca ở head — do các nhánh "chưa có hàm / không gói được" trên gốc sinh thêm ca ✗ (A0 nạp, C0 gói); không phải bài dừng sớm (gốc: 11 đạt + 79 hỏng = 90).
- Keo canvas (Node không chạy được) thử bằng Chromium thật, script lưu ở `viec/LOGO-TAI-1/do_canvas.js` (cần Playwright; KHÔNG chạy trong cổng): JPEG 2000×1500 → JPEG 400×300 (6,2 KB) · PNG nền trong suốt 800×600 → PNG 400×300 (9,9 KB) · PNG đặc 120×80 giữ 120×80 · nhiễu 1200×1200 → `QUA_CHI_TIET` · `image/heic` và PNG hỏng → `KHONG_DOC_DUOC` · `taiLogo` ghép thật `ok:true`.

## Soát độc lập `/ra-soat` — vòng 1: KHÔNG ĐẠT (tóm các mục lỗi trong báo cáo của agent soát)
1. `kiem_tra_truoc_khi_giao.js` chưa đăng ký `chayBaiThat('cong_cu/thu_LOGOTAI1.js')` (K6/K4) → **ĐÃ SỬA** (dòng đăng ký + ca K6 trong bài thử + đột biến BV-HUY-DANG-KY-BAI-THU).
2. `api.js` `upload`: bài chỉ mô phỏng treo ở `fetch`, không treo giữa THÂN (đột biến dời `readBody` ra ngoài hẹn giờ SỐNG) (K3) → **ĐÃ SỬA** (ca `than-treo` + BV-READBODY-NGOAI-HAN).
3. `thuNhoAnh.js` `coTrongSuot`: ca chỉ để điểm trong suốt ở đầu mảng (đột biến chỉ quét 2 điểm đầu SỐNG) (K3) → **ĐÃ SỬA** (ca alpha ở cuối + VS-TRONG-SUOT-CHI-QUET-DAU).
4. `InvoiceSettings.jsx` `taiLogoLen`: bài quét chuỗi không khoá thân hàm (7 đột biến SỐNG) (K3) → **ĐÃ SỬA** (đưa lời hứa "Thử lại gửi lại đúng ảnh" vào hàm thuần `taiLogo(file, { anh })` có ca; thêm 6 ca quét cấu trúc cho thân `taiLogoLen`; 8 đột biến).
5. `settings.js`: ca chỉ có ghi mất hẳn (n=0), không có ghi lệch; lỗi multer khác không có ca → **ĐÃ SỬA** (ca ghi lệch 300 ký tự, ca trường tệp lạ, `Number(daLuu.n)`; VS-KIEM-LUU-CHI-SO-100 · VS-LOI-MULTER-LA-THANH-400).
6. `settings.js` hai khối `catch` POST/DELETE trả `err.message` không `code` (LUAT §2/§4) → **ĐÃ SỬA** (`loiMayChuLogo`: `LOGO_LOI_MAY_CHU` + câu chung; mất kết nối kho giữ `KHO_MAT_KET_NOI` + câu tiếng Việt của kho; ca + 2 đột biến).
7. `trang_thai.md` thiếu `npm test` / `cong.js chay` / A5 → **ĐÃ GHI** ở đây.

Nghi ngờ / không sửa (có lý do): (a) vừa toast `baoLoi` vừa hộp lỗi trong ô logo — GIỮ: `thu_BAO1a.js` D2 khoá ≥ 11 lời gọi báo ở màn này (toast là chuẩn BAO-1a), hộp có "Thử lại" là yêu cầu phiếu A2; (b) hai trần chồng nhau (multer 500 KB + 60 KB) — GIỮ: phiếu A3 đòi giữ 500 KB; (c) PNG trong suốt phức tạp > 40 KB ở cạnh 200 → báo "quá chi tiết" dù máy chủ cho 60 KB (hiếm; ghi nhận, không chặn luồng phiếu); (d) trình duyệt không có `createImageBitmap` báo "Chỉ nhận JPG, PNG, GIF" (nhẹ); (e) **rủi ro Turso**: `length(value)` trên Turso trả số hay BigInt — đã phòng bằng `Number(daLuu.n)`, nhưng chạy thật trên Turso **CHƯA KIỂM** → cần A5.

Ngân sách: phiếu ~80 dòng code + ~150 dòng thử; thực tế code ròng ≈ +100, bài thử ≈ 360 dòng (gấp ~2,4) + `dot_bien.py` — vượt phần thử vì phiếu A4 đòi 5 nhóm ca + đột biến cho từng chỗ vá và soát độc lập đòi thêm ca; không có dòng code ngoài Phạm vi.
Số vòng sửa đã dùng: 1/3. Chưa gọi soát lần hai.

## A5 — chủ quán thử tay (≤ 3 thao tác, điện thoại hoặc máy trạm in)
1. Cài đặt → Hoá đơn → bật Logo → bấm **Upload** → chọn ảnh logo 74 KB.
2. Trong ≤ 10 giây phải thấy logo hiện + thông báo xanh "Đã tải logo lên" (nút hiện "Đang tải…" lúc đó). Nếu lỗi: hộp đỏ có lý do + nút **Thử lại**.
3. Tải lại trang (F5) → logo vẫn còn.
(Thử thêm một ảnh rất to từ điện thoại → vẫn lên được vì quầy tự thu nhỏ.)

## Báo cáo 7 mục
VIỆC:        LOGO-TAI-1 — Tải logo lên luôn xong hoặc báo lỗi rõ; logo thu nhỏ trước khi gửi
ĐÃ SỬA:      `client/src/utils/thuNhoAnh.js` (mới) · `client/src/utils/api.js` (`upload` có `han` tuỳ chọn, `logoApi`, `HAN_LOGO_MS`) · `client/src/pages/InvoiceSettings.jsx` (`taiLogoLen`, `dangTaiLogo`, `loiLogo`, bỏ fetch trần + tiền kiểm 500 KB gốc) · `server/routes/settings.js` (trần 60 KB, `SELECT length(value)`, không trả base64, bọc multer, `loiMayChuLogo`) · `kiem_tra_truoc_khi_giao.js` (đăng ký bài, NGUONG_FETCH 19→17) · `client/dist` (build `index-C4JyxQrC.js`)
BÀI THỬ:     `cong_cu/thu_LOGOTAI1.js` chạy trên gốc `de17811` → ĐỎ (11 đạt · 79 hỏng: chưa có `thuNhoAnh`/`logoApi`, POST /logo đọc lại cả dòng + trả 80 KB base64, không có trần 60 KB, multer → "Internal server error", màn không khoá nút/không hộp lỗi); sau vá → XANH 88/88; đột biến 62/62 BẮT
ĐÃ RÀ K4:    `grep -rnE "uploadLogo|deleteLogo" client/src server` → 0 chỗ · máy chủ đọc `store_logo`: 4 chỗ trong settings.js (`:68` loại trừ, GET `/:key` cần, verify cũ ĐÃ BỎ, DELETE chỉ UPDATE) + `hangDoiIn.js:117` (ngoài Phạm vi, Phát hiện) · `catch {}` rỗng trong vùng sửa: 0 chỗ nuốt lỗi · `upload.single` trần còn ở `backup.js:429,461`, `nd/duong.js:90` (ngoài Phạm vi, Phát hiện) · `fetch` trần FormData còn ở `Settings.jsx:723,752` (ngoài Phạm vi, Phát hiện)
CHƯA KIỂM:   (1) nguyên nhân treo thật trên production (ghi / đọc lại / trả về qua Turso) — kho thử là file cục bộ, không qua mạng; (2) chạy thật trên Turso: `length(value)` kiểu số, ghi 60 KB — cần A5 của chủ quán; (3) giao diện thật trên điện thoại (hộp lỗi, khoá nút, "Đang tải…") — `.jsx` chỉ quét cấu trúc mã; (4) keo canvas chỉ thử tay bằng Chromium (`do_canvas.js`), không nằm trong cổng; (5) ảnh HEIC trên iPhone: chưa thử máy thật; (6) soát lần hai sau vòng sửa 1 chưa chạy
GIT:         xem dòng `HEAD ĐÃ KIỂM` cuối file; nhánh `viec/LOGO-TAI-1` đã push
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 2 · BỎ 2 — chi tiết ở ## Bài học

## Bài học (bước 11)
Sự cố gom lại: bài xanh oan do quét chuỗi .jsx (soát bắt 7 đột biến SỐNG) · quên đăng ký bài vào `npm test` · bài hạn chỉ mô phỏng treo ở `fetch` · người gác chặn `sleep` / `until` / `pgrep` khi chờ tác vụ nền, và chặn chạy script đang sửa dở có chữ cấm (phải commit trước) · `npm test` đỏ lần đầu: kho bị cắt lịch sử (3 mục) + tôi bỏ bớt lời gọi báo lỗi (D2 ≥ 11) · mẫu đột biến vỡ khi đổi chuỗi ở code (2 HỎNG).
- **KHOÁ 1 — đã làm:** ca K6 "được đăng ký `chayBaiThat`" + đột biến BV-HUY-DANG-KY-BAI-THU. **Đề xuất ngoài Phạm vi:** phép kiểm trong `kiem_tra_truoc_khi_giao.js` "mỗi `cong_cu/thu_*.js` có dòng `chayBaiThat`" (soát đếm 13/119 file chưa đăng ký) — ca đỏ: thêm một file `thu_X.js` không đăng ký → phép kiểm đỏ.
- **KHOÁ 2 — đã làm:** hạn của `upload` phủ cả lúc đọc thân (ca `than-treo`, BV-READBODY-NGOAI-HAN).
- **KHOÁ 3 — đã làm:** lời hứa "Thử lại gửi lại đúng ảnh" tách vào hàm thuần `taiLogo(file, { anh })` có ca (VS-THU-LAI-NEN-LAI), không chỉ quét chuỗi `.jsx`.
- **NGUYÊN TẮC 1 (đề xuất, `KHUON_LOI.md`, K3):** Đã gây: bài "hạn chờ" chỉ giả lập treo ở `fetch` nên đột biến dời `readBody` ra ngoài hẹn giờ vẫn xanh. Dấu hiệu: bài chỉ có một kiểu "treo". Chặn: mô phỏng treo ở MỌI giai đoạn của một yêu cầu (trước đầu trả lời, giữa thân) + đột biến dời đoạn ra khỏi khối có hẹn giờ.
- **NGUYÊN TẮC 2 (đề xuất, K3):** Đã gây: ca quét chuỗi `.jsx` chỉ khoá biểu thức ở nút ("Thử lại" truyền `loiLogo.anh`) trong khi lời hứa nằm ở thân hàm; 7 đột biến sống. Chặn: lời hứa hành vi → tách phần điều phối ra hàm thuần có bài thử; quét cấu trúc chỉ khoá lớp keo mỏng.
- **BỎ 1:** `sleep` / `until` / `pgrep` bị người gác chặn — chỉ khi chờ tác vụ nền; dùng `run_in_background` + thông báo.
- **BỎ 2:** kho bị cắt lịch sử làm 3 mục git-history đỏ — đã `git fetch --unshallow` (skill bước 1.3 cho phép); lỗi môi trường, không phải mã.
- **Dọn:** không đề xuất xoá lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` ở việc này.

HEAD ĐÃ KIỂM: 1e739f76

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 174d1320 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: da578c37
