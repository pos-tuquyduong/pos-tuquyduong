# HAN-CHO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (05.12.2026)
- Nhánh: viec/HAN-CHO-1 · cây sạch
- HEAD 2c01789 · FETCH_HEAD 2c01789 — bằng nhau, không kéo
- git log --oneline -3:
  - 2c01789 PHIEU: HAN-CHO-1 — han cho cho moi cau kho + moi loi goi quay, khong vong quay vo han, phep kiem khoa (chat ban 46)
  - 493e22a Merge pull request #149 from pos-tuquyduong/viec/TRAM-IN-TEM-1
  - aa11738 TRAM-IN-TEM-1: ket qua cong, bai hoc, bao cao 7 muc, HEAD da kiem

## Bước 2–3
- Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → đọc code, viết `ke_hoach.md`, commit, push, DỪNG (chưa viết bài thử, chưa sửa code).
- Người gác chặn (đúng luật, ghi lại): `git fetch origin main` [GIT-KEO], `git ls-remote` [GIT-LENH] — không kiểm được LOGO-CHO-1 đã gộp
  main chưa; công cụ Render (đọc nhật ký [CHAM] để đo luồng dài) [CC-LA]; `xargs` [B-CHUONGTRINH]; một lệnh có `'…'` lồng [B-PHANTICH].
- Máy không có biến kết nối Turso → không thử được nguyên nhân treo ô logo trên kho thật (A4) — xem ke_hoach.md mục A4.

- Stop hook báo `npm test` ĐỎ ở thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — gốc: kho NÔNG (`bad revision 'cbbb809..HEAD'`), không phải
  lỗi code (việc này chưa đổi code). Chạy `git fetch -q --unshallow origin viec/HAN-CHO-1` (lệnh skill bước 1.3) → `npm test`:
  PASS 166 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196` route GET có lệnh ghi — có từ trước, ngoài Phạm vi). Bài học: máy mở từ bản chụp nông
  thì bộ kiểm đọc lịch sử đỏ oan → nên unshallow ngay ở bước 1 kể cả khi hai SHA bằng nhau (đề xuất cho skill — chat duyệt).

## Phát hiện (ngoài Phạm vi — không sửa)
- `server/routes/backup.js:30-49` sao lưu đọc `pos_settings` cả dòng `store_logo` → sao lưu đêm chạm đúng ô đã treo 05.12.
- 12 màn "tắt quay nhưng hiện trống không lời" (ke_hoach.md 4a nhóm c) — chờ Q5.
- `pages/Kho/TheNguyenLieu.jsx:165` lỗi cũ không xoá khi đổi id → có thể hiện lỗi của món trước (agent phụ báo, mình chưa đọc dòng này).
- `client/src/AuthContext.jsx:30-34` lỗi `authApi.me` âm thầm xoá token, đá về /login không lời (agent phụ báo, mình chưa đọc).
- (06.12) `client/src/pages/InvoiceSettings.jsx` hai lời gọi tải lên / xoá logo (`fetch(` trần còn lại — 3 chỗ cùng `utils/logoCache.js`) chưa có hạn: để nguyên
  theo Q1 (LOGO-TAI-1 lo). Vì vậy `NGUONG_FETCH` hạ 19 → 3, chưa về 0.
- (06.12) `client/src/pages/Orders.jsx` thu nợ (`payDebt`) gặp `QUA_HAN` thì hiện lời lỗi chung, không nói "chưa biết đã thu" — an toàn nhờ máy chủ chặn thu hai lần
  (409 `DA_THU_ROI`), nhưng lời nên rõ hơn. Ngoài mục tiêu việc này.
- (06.12) Mở giao dịch (`db.transaction`) treo: có hạn + đóng muộn trong `server/database.js`, nhưng bài thử không dựng được ca treo lúc MỞ (kho file mở ngay,
  Turso gửi BEGIN gộp với câu đầu — đã phủ bằng S3) → ghi CHƯA KIỂM.

## Câu hỏi
Xem `ke_hoach.md` mục "Cần chủ quán quyết" (Q1–Q5) — phiếu dặn CHỜ DUYỆT KẾ HOẠCH, máy dừng ở đây.

## Duyệt kế hoạch (chủ quán duyệt tab ⑥ câu 3 lúc 06.12.2026 13:32 — chat POS bàn 47 ghi)
- **Q1 = đồng ý nhưng KHÔNG làm trong việc này:** phần logo (A4: quầy thu nhỏ bằng canvas + máy chủ chặn > 40 KB) đã do **LOGO-TAI-1** làm xong (nhánh viec/LOGO-TAI-1,
  cổng ĐẠT, chat gộp trước). Bỏ A4 khỏi kế hoạch — chỉ còn "không lời gọi nào chờ mãi". Nếu kế hoạch có chỗ đụng `InvoiceSettings.jsx` / `logoCache.js` / `settings.js`
  vì logo: để nguyên, chat ghép LOGO-TAI-1 lúc gộp.
- **Q2 = đồng ý** (commit quá hạn xử như mất mạng hôm nay, không đọc lại kiểm; không đổi luật tiền).
- **Q3 = đồng ý** con số: đọc 10 s/lần, 18 s cả câu · ghi 15 s · khởi động 120 s · quầy 20 s · tải lên 60 s · sao lưu 5 phút. Mỗi số một hằng có tên.
- **Q4 = đã xử lý:** chat đã ghép main (174d1320, có LOGO-CHO-1 #153 và TRAM-KHOA-1 #159) vào nhánh — commit 806925d. Máy `git pull --ff-only` lúc mở phiên.
- **Q5 = đồng ý để sau:** chỉ chữa nhóm d + màn vụ 05.12; 12 màn nhóm c ghi Phát hiện.
→ `/lam-viec HAN-CHO-1 tiep` (Opus). Hạn gộp 20:00 T2 07.


## Bước 4–7 — bài thử, sửa, kiểm, commit (06.12.2026)
- Bước làm tiếp sau duyệt: `git fetch` + ghép đã có ở 5a632540 (chat ghép main). Bản lưu trước vá ở thư mục nháp (`goc/*.truoc_HANCHO1`), không trong kho.
- Bài thử `cong_cu/thu_HANCHO1.js`: gốc 5a632540 **13 đạt · 27 hỏng**, HEAD **46 đạt · 0 hỏng** (`bang_chung_do.txt`, `SỐ CA … 46`).
- Lượt đầu `dot_bien.py` 29/35 BẮT — 6 đột biến lọt cho thấy bài thử còn hở (K3), đã vá BÀI THỬ (không đổi code): giao dịch giả cho rollback chạy ngay dù
  câu trước treo (luồng HTTP thật xếp hàng) → `VS-TX-KHONG-DONG` sống; R1 đi qua `mocLoiKho` nên nhánh `traLoiKho` không ca nào chạm → thêm R2;
  S9 treo trước dòng đầu → thêm S9b treo giữa thân; K3 chỉ có câu GHI chậm → thêm câu ĐỌC chậm; K3 đỏ thì bài SẬP (không in ✗ K3) → dựng lại kho rồi chạy tiếp;
  XemPhieu chỉ dò chuỗi → thay bằng M5 vẽ thật `AnhHoaDon` (khung gói thêm một dòng xuất, không sửa file thật). Lượt hai: **35/35 BẮT** (đối chứng 46/0).
- `npm test -- --day-du` (trước bổ sung bài thử): PASS 180 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196`, có từ trước). Ba bài cũ đỏ ở lượt giữa vì dò câu chữ
  (GIAO2 Z3, BAO1b G6d, AMTHANH1 G29) → sửa CODE cho khớp dạng cũ (không đụng bài cũ): `giaoHangApi.danhSach` giữ hạn mặc định, `taiSP` giữ nguyên câu
  `.catch((e) => baoLoiTu(…))`, `layByte` giữ AbortController riêng.
- Ngân sách: code ~210 dòng thêm (phiếu ~200); bài thử 411 dòng (phiếu ~300) — vượt vì phải dựng khung màn hình (esbuild + bộ chạy hook) cho 5 màn và giao dịch giả
  đúng luồng HTTP; không bài cũ nào có sẵn khung này cho `api.js` thật.

### Chỗ vá → đột biến (`viec/HAN-CHO-1/dot_bien.py`, 35/35 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js `query()` hạn đọc mặc định | BV-DOC-HAN-MAC-DINH · VS-DOC-QUA-HAN-THANH-MAT-KET-NOI | S1 |
| database.js `traLoiKho` nhận KHO_QUA_HAN | VS-TRA-LOI-KHONG-NHAN-QUA-HAN | R2 |
| database.js hạn đọc KHÔNG áp lúc khởi động | VS-DOC-HAN-KHI-KHOI-DONG | K3 |
| database.js `db.execute` hạn ghi | BV-GHI-HAN | S2 |
| database.js `run()` quá hạn = lỗi ghi | VS-RUN-QUA-HAN-KHONG-DOI-DANG | S2 |
| database.js `query()` câu ghi quá hạn = lỗi ghi | VS-GHI-QUERY-THANH-QUA-HAN | S2b |
| database.js `bocGiaoDich` hạn câu / commit, đóng giao dịch | BV-TX-HAN · VS-TX-KHONG-DONG · BV-COMMIT-HAN | S3 · S5 · S4 |
| database.js `nemLoiGhi` quá hạn = mất mạng | VS-TX-QUA-HAN-NEM-NGUYEN | S3 |
| database.js `dangKhoiDong` + hạn khởi động | BV-KHOI-DONG · VS-KHOI-DONG-KHONG-HAN | K3 · S6 |
| database.js `fetchKho` huỷ thật, phủ cả thân | BV-HTTP-TIN-HIEU · VS-HTTP-HAN-XOA-SOM | S9 · S9b |
| api.js `goiFetch` hạn, phủ thân, QUA_HAN, tín hiệu riêng | BV-QUAY · VS-QUAY-CHI-DAU · VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI · VS-QUAY-BO-TIN-HIEU-RIENG | Q1 · Q3 · Q1 · KQ6 |
| api.js `fetchCoHan` đọc thân trong hạn | BV-FETCHCOHAN-DOC-THAN | Q3b |
| api.js hạn dài: thân Blob, `DAI`, upload, download | VS-TAI-LEN-HAN-NGAN · BV-HAN-DAI-LUONG-DAI · BV-UPLOAD-HAN · BV-DOWNLOAD-HAN | KQ2 · KQ3 · Q2 · Q2b |
| BanHang/tinh.js quá hạn = chưa biết đã ghi | BV-TINH-QUA-HAN · BV-TINH-KHO-QUA-HAN | T1 |
| ThuLai.jsx | VS-THU-LAI-KHONG-CHAM · VS-THU-LAI-NULL · VS-THU-LAI-NUT-CHET | M1 |
| CapHang / DoiQua / InvoiceSettings / Settings / XemPhieu | BV-CAPHANG · BV-DOIQUA · BV-INVOICE · BV-INVOICE-FETCH · BV-SETTINGS-SP · BV-XEMPHIEU-ANH | M1 · M2 · M3 · M3 · M4 · M5 |

Tên đột biến (đủ 35): BV-DOC-HAN-MAC-DINH, VS-DOC-QUA-HAN-THANH-MAT-KET-NOI, VS-TRA-LOI-KHONG-NHAN-QUA-HAN, VS-DOC-HAN-KHI-KHOI-DONG, BV-GHI-HAN,
VS-RUN-QUA-HAN-KHONG-DOI-DANG, VS-GHI-QUERY-THANH-QUA-HAN, BV-TX-HAN, VS-TX-KHONG-DONG, BV-COMMIT-HAN, VS-TX-QUA-HAN-NEM-NGUYEN, BV-KHOI-DONG,
VS-KHOI-DONG-KHONG-HAN, BV-HTTP-TIN-HIEU, VS-HTTP-HAN-XOA-SOM, BV-QUAY, VS-QUAY-CHI-DAU, VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI, VS-QUAY-BO-TIN-HIEU-RIENG,
BV-FETCHCOHAN-DOC-THAN, VS-TAI-LEN-HAN-NGAN, BV-HAN-DAI-LUONG-DAI, BV-UPLOAD-HAN, BV-DOWNLOAD-HAN, BV-TINH-QUA-HAN, BV-TINH-KHO-QUA-HAN,
VS-THU-LAI-KHONG-CHAM, VS-THU-LAI-NULL, VS-THU-LAI-NUT-CHET, BV-CAPHANG, BV-DOIQUA, BV-INVOICE, BV-INVOICE-FETCH, BV-SETTINGS-SP, BV-XEMPHIEU-ANH.

Ngoại lệ tạm (dò chuỗi, chờ TU-CHAY-8): M4 Settings.jsx (màn ~1.700 dòng, dựng khung quá nặng) — có đột biến BV-SETTINGS-SP bắt. Phép khoá C2 trong
`kiem_tra_truoc_khi_giao.js` (A5 a, b) là phép tĩnh, chạy trong `npm test`, không nằm trong `dot_bien.py`.
