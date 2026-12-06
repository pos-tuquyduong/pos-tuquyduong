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

## Soát độc lập /ra-soat — lần 1 (06.12.2026, agent general-purpose, chép nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: phần lõi chạy đúng. `npm test -- --day-du` và bài thử `thu_HANCHO1.js` (46/0) đều xanh, dist khớp với src. Nhưng mình tìm ra 2 lỗi thật ở luồng hợp lệ và màn hình (lỗi 1 và 2). Mục A6 còn thiếu ca và thiếu kết quả cổng, nên chưa đạt.

LỖI TÌM ĐƯỢC:
1. `client/src/pages/Settings.jsx:752` (khôi phục) và `:723` (xem trước khôi phục) gọi `fetchCoHan` mà không truyền hạn, nên chỉ có hạn mặc định 20 s. Thuộc khuôn K5 và K4.
   - Phía máy chủ, khôi phục là MỘT giao dịch với mỗi dòng một câu INSERT, gửi lần lượt (`server/utils/khoiPhuc.js:70-74`). Trên Turso, vài nghìn dòng mất cỡ phút.
   - Hậu quả: sau 20 s quầy báo "Máy chủ trả lời quá lâu — thử lại sau" trong khi máy chủ vẫn đang khôi phục. Câu báo còn mời bấm khôi phục lần hai.
   - Kế hoạch (`ke_hoach.md:110`) đã ghi khôi phục dùng hạn 60 s (`HAN_TAI_LEN_MS`), code không làm theo. Quy tắc "thân không phải chuỗi thì hạn dài" có ở `api.js` (`request`) nhưng không có trong `fetchCoHan`, nên FormData đi qua `fetchCoHan` vẫn chỉ được 20 s.
   - Ca K2 chỉ thử phía máy chủ với 4 dòng, không có ca nào thử quầy chờ khôi phục.
2. `client/src/pages/Settings.jsx:191` và `:236` (+ `:887`, `:1632`): màn vẫn quay mãi trong đúng tình huống phiếu nhắm tới. Thuộc khuôn K4 và K3.
   - `pkgApi` trả về `r.json()` mà không ném lỗi khi `!res.ok`.
   - Khi kho treo, máy chủ trả 503 `KHO_QUA_HAN` ở giây 18, trước hạn 20 s của quầy. `taiSP` nhận `{error, code}`: không phải mảng, cũng không ném, nên `loiSP` vẫn null và "Đang tải SP..." ở lại vĩnh viễn.
   - Ca M4 chỉ dò chuỗi (`thu_HANCHO1.js`, ca M4 ở cuối `main`). Máy chủ giả của các ca màn chỉ "treo", không bao giờ trả 503, nên không bắt được lỗi này.
3. `cong_cu/thu_HANCHO1.js` (dòng `globalThis.setTimeout = … ms >= 15000 ? ms / 100`) — ca M3 xanh oan, thuộc khuôn K3 (đồng hồ rút đảo thứ tự hai hạn).
   - Bài thử chỉ rút các hạn ≥ 15 s, nên hạn 20 s của quầy (còn 200 ms) thắng hạn riêng 10 s của InvoiceSettings (`InvoiceSettings.jsx:328`, không rút).
   - Thực tế thì hạn 10 s riêng cắt trước. Lỗi bị đổi thành `Error("Timeout - API không phản hồi")` không có `code` (`:347`), nên màn hiện câu đó chứ không phải "Máy chủ chậm" như ca M3 khẳng định. Nút Thử lại vẫn có.
   - Vì hạn quầy 10 s ngắn hơn 18 s, màn này cũng không bao giờ nhận được 503 `KHO_QUA_HAN` từ máy chủ. Hai lớp hạn chồng nhau là rườm rà.
4. `server/database.js:1644` — `if (han && ms <= 0) throw loiQuaHan()`. Thuộc khuôn K4 (một nhánh chưa được đổi cùng khuôn).
   - Với hạn đọc mặc định (không phải `hanRieng`), nhánh này ném lỗi thô "Câu đọc quá hạn", không có `status` 503 và lời không phải `LOI_KHO.cham`.
   - Vì vậy `traLoiKho` (`:1556`) và `mocLoiKho` (`:1565`) đều không nhận ra, route trả 500.
   - Xảy ra khi đồng hồ chạy trễ hơn phần còn lại `het - now - CHO_DOC_MS[lan]` mà `conLuot` (`:1655`) đã cho qua. Hiếm, nhưng chỉ nhánh cuối (`:1661`) được đổi. Không ca nào chạm nhánh này.
5. `kiem_tra_truoc_khi_giao.js` (nhóm C2): khoá A5 (a) hở, thuộc khuôn K4.
   - Phép kiểm chỉ đếm `ketNoi.execute(` và `ketNoi.transaction(`. Nó không chặn `ketNoi.batch(` / `executeMultiple(`, trong khi phiếu A5 (a) ghi rõ "db.batch".
   - Nó cũng không chặn file khác trong `server/` gọi `getDb()`. `getDb()` (`database.js:1471`) trả client gốc không có hạn. Hôm nay chỉ bài thử gọi nó (grep `server/`: 0 chỗ ngoài database.js), nhưng không có khoá nào giữ điều đó.
6. `client/src/utils/api.js:100` (nối `rieng.addEventListener`) và `layByte` (`:270-274`): đổi hành vi không ghi lại. Thuộc khuôn K4 (đổi nhánh lỗi của hàm dùng chung).
   - Khi tín hiệu riêng của nơi gọi tự huỷ, goiFetch ném nguyên AbortError thay vì `MAT_KET_NOI` như trước.
   - `layByte` có hạn riêng 10 s trùng đúng hạn truyền vào, và hẹn giờ của nó đặt trước nên luôn thắng. Kết quả: tải tiếng báo quá hạn nay ném AbortError chứ không còn `MAT_KET_NOI`. Hẹn giờ đó cũng thừa.
   - Bộ nghe `abort` gắn vào tín hiệu riêng không bao giờ được gỡ (rò nhỏ).

NGHI NGỜ:
- Hạn đọc 10 s mỗi lần, 18 s cả câu có thể chặn oan báo cáo nặng.
  - Quầy cho `reportsApi` hạn 60 s (`api.js` `DAI`), nhưng máy chủ cắt mọi câu đọc đơn lẻ ở 10 s, rồi gửi LẠI chính câu nặng đó (`database.js:1655`) trong khi câu cũ vẫn chạy trên Turso tới 20 s (`fetchKho`), tức là gấp đôi tải. Hạn dài ở quầy thành vô nghĩa.
  - Chưa đo trên Turso thật (kế hoạch ghi CHƯA ĐO). Sao lưu đêm `/tu-dong` và xuất Excel cũng vậy.
- Tầng 2 (`fetchKho`) chỉ có tác dụng khi client là HTTP.
  - `createClient` của Node gọi `expandConfig(config, true)`, nên `libsql://` thành https (`node_modules/@libsql/client/lib-cjs/node.js:28-36`, `@libsql/core config.js:56-64`) — đúng.
  - Nhưng nếu `TURSO_DATABASE_URL` là `wss://` thì `fetch` bị bỏ qua. Mình không đọc được biến môi trường.
- Ca S9/S9b chỉ thử `fetchKho` đứng riêng. Việc client thật dùng `fetchKho` chỉ được phép tĩnh C2 canh bằng dò chuỗi; không có đột biến bỏ `fetch: fetchKho` trong `taoKetNoi`.
- Ghi quá hạn ở `chotPhien`: máy chủ trả 503 `KHO_MAT_KET_NOI`, và quầy TỰ GỬI LẠI vì mã này có trong `MA_GUI_LAI` (`api.js:84`).
  - An toàn nhờ chốt phiên có điều kiện + kiểm `changes` (`giuCho.js:182-184`) và mã lượt bấm.
  - Nhưng với giao dịch commit quá hạn mà Turso vẫn đang giữ khoá, lần gửi lại sẽ gặp `KHO_BAN` rồi lại gửi lại. Chưa thử trên Turso.
  - Các đường huỷ / hoàn / ví vẫn CHƯA rà (CLAUDE.md §8).
- `giaoHangApi.danhSach` để hạn 20 s, dựa vào chú thích "mỗi lời ≤ 8 s" (`server/utils/giaoHang.js:43`). Nếu lấy token rồi mới đọc chuyến (nối tiếp, 8 + 8 s) cộng thêm câu kho thì có thể vượt 20 s.
- Hai chỗ `fetch` trần tải lên / xoá logo (`InvoiceSettings.jsx:376`, `:388`) vẫn không có hạn. Chủ quán đã cho để lại (Q1, LOGO-TAI-1 lo). Nhưng A5 (b) ghi "ngoại lệ CÓ HẠN" mà hai chỗ này không có hạn, nên phải chắc chắn LOGO-TAI-1 thật sự thêm hạn.

NGHIỆM THU: 4/6 mục có bằng chứng (A4 đã bỏ theo Q1) · mục thiếu: A5 (thiếu một phần), A6
- A1 — CÓ: S1, S2, S2b, S3, S4, S5, S6, S8, S9, S9b, R1, R2 trong `thu_HANCHO1.js`. Gốc đỏ / sau vá xanh theo `bang_chung_do.txt`. Còn lỗi 4.
- A2 — CÓ: Q1, Q1b, Q2, Q2b, Q3, Q3b, Q4, KQ1–KQ6. `NGUONG_FETCH` 19 → 3. Nhưng khôi phục 20 s (lỗi 1).
- A3 — CÓ, nhưng còn lỗ: M1, M2, M3, M5 vẽ thật; M4 dò chuỗi. Còn lỗi 2 và lỗi 3.
- A5 — THIẾU MỘT PHẦN. (b) và (c) có, đột biến tự khai 35/35 (mình không chạy lại). (a) không khoá `batch` / `getDb` (lỗi 5).
- A6 — THIẾU:
  - Kế hoạch có ca K7–K8 (xuất / nhập Excel, ảnh App) nhưng bài thử không có. Chỉ có K5 (ảnh 200 KB qua `db` trực tiếp).
  - Không có ca nào cho `/tu-dong` theo đường route, hay cho khôi phục phía quầy.
  - `trang_thai.md` chưa có kết quả `cong.js chay`, `/soat-bao-mat`, `/ra-soat`.
- A7 — CÓ: `ke_hoach.md` mục 11 (K9).

CHƯA SOÁT ĐƯỢC:
- Hành vi trên Turso thật: Turso có thật sự nhả khoá ghi sau `tx.close()` cộng huỷ HTTP không, và thời gian thật của các luồng dài. Máy không có khoá Turso.
- Không chạy lại `dot_bien.py` (35 đột biến). Chỉ đọc danh sách và đọc khuôn đột biến.
- Không tự dựng lại bản gốc 5a632540. Mình tin `bang_chung_do.txt`; lý do đỏ ghi trong đó khớp với code mình đã đọc.
- Đã chạy:
  - `node cong_cu/thu_HANCHO1.js` → 46 đạt · 0 hỏng.
  - `npm test -- --day-du` → PASS 180 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196`, có từ trước).
  - Mục D xanh: dist đã commit khớp src (P1 đạt). Build `c800f18b` nằm sau commit src cuối `f3084d28`; các commit sau chỉ đụng `viec/`.
- Chưa thử trên Edge / Safari cũ (nối tín hiệu bằng tay).

BÀI HỌC:
- KHOÁ:
  - Ca "phải KHÔNG bị chặn" cho khôi phục phía quầy, kiểm hạn của Settings.jsx khôi phục ≥ hạn tải lên.
  - Ca màn trong đó máy chủ giả trả 503 `KHO_QUA_HAN` (không chỉ treo) cho mọi chỗ gắn ThuLai. Thay M4 dò chuỗi bằng ca vẽ thật.
  - Phép C2 chặn thêm `ketNoi.batch(` / `executeMultiple(` và `getDb(` ngoài `database.js`.
  - Đột biến bỏ `fetch: fetchKho` trong `taoKetNoi`.
  - Ca cho nhánh `ms <= 0` của `query()`.
- NGUYÊN TẮC (KHUON_LOI.md):
  - K3: đồng hồ rút phải rút MỌI hẹn giờ theo cùng một tỉ lệ. Rút một phần làm đảo thứ tự giữa hai hạn chồng nhau và cho ca xanh oan (M3).
  - K4: khi thêm hạn ở máy chủ ngắn hơn hạn ở quầy, mọi màn đọc kết quả mà không ném lỗi (`r.json()` không kiểm `ok`) phải coi 5xx là lỗi. Nếu không thì "Đang tải" vẫn ở lại mãi.
  - K1: luật đã ghi trong kế hoạch (khôi phục 60 s) phải grep lại trong code trước khi báo xong.
```

## Vòng sửa 1 (sau soát lần 1)
| Lỗi soát | Xử lý | Ca bắt · đột biến |
|---|---|---|
| 1 khôi phục 20 s | `api.js` MỘT luật `hanTheoThan` (thân tệp → 60 s) dùng cho cả `request` lẫn `fetchCoHan`; Settings.jsx khôi phục + xem trước truyền `HAN_QUAY.SAO_LUU_MS` (5 phút, Q3) | KQ7 (hành vi) · K7 (dò chuỗi) · VS-FETCHCOHAN-TEP-HAN-NGAN · BV-KHOI-PHUC-HAN · BV-XEM-TRUOC-KHOI-PHUC-HAN |
| 2 taiSP lặng im khi 503 | `taiSP`: không phải mảng → ném lỗi có `code` → `ThuLai` (không đổi `pkgApi` — 19 nhánh khác đọc `data.error`) | M4b · BV-SETTINGS-503-LANG-IM |
| 3 M3 xanh oan (đồng hồ rút lệch) | bài thử rút ĐỀU mọi hẹn giờ ≥ 1 s; InvoiceSettings `loadAll` bỏ hạn riêng 10 s (fetchCoHan lo), `!res.ok` ném lỗi mang `code` của máy chủ | M3 (treo + 503) · VS-INVOICE-503-MAT-MA · BV-INVOICE-FETCH |
| 4 nhánh `ms <= 0` lỗi thô | `loiCham()` dùng chung cho nhánh hết mốc trước khi gửi và nhánh hết lượt | S1c (đồng hồ trễ) · VS-DOC-HET-MOC-LOI-THO |
| 5 C2 hở batch / getDb | thêm phép: `ketNoi.batch / executeMultiple / migrate / sync(` trong database.js và `getDb(` ở file khác trong `server/` → đỏ. Thử trên bản sao nháp: cài `ketNoi.batch([])` + `getDb()` trong `routes/settings.js` → ✗ đủ hai lời | phép tĩnh (npm test) · thêm S9c + BV-HTTP-CLIENT cho `fetch: fetchKho` |
| 6 layByte / bộ nghe abort | gỡ bộ nghe trong `finally`; chú thích ghi đổi hành vi: nơi gọi tự huỷ nhận AbortError (trước MAT_KET_NOI) — nơi duy nhất truyền tín hiệu là `layByte`, `DonAppNoi.jsx:58` chỉ bắt rồi kêu Ding. Giữ AbortController riêng của `layByte` (bài AMTHANH1 G29 dò đúng chữ đó) | KQ6 · gỡ bộ nghe: CHƯA KIỂM (Node không đếm được bộ nghe) |

Nghi ngờ của người soát — trả lời:
- Hạn đọc 10 s / 18 s với báo cáo nặng: con số chủ quán duyệt (Q3); câu đọc quá 10 s là chính sự cố cần chặn. Đo thật trên Turso: CHƯA KIỂM (máy không có khoá Turso, người gác chặn công cụ Render).
- `wss://`: libsql Node 0.4.3 với `libsql://` đi HTTP (người soát đã đọc `node.js:28-36`); `wss://` thì tầng 2 không có tác dụng, tầng 1 (`coHan`) vẫn có. CHƯA KIỂM biến môi trường thật.
- `chotPhien` gửi lại khi `KHO_MAT_KET_NOI`: hành vi KET-NOI-1 có từ trước (mã lượt bấm + chốt có điều kiện); việc này không đổi `MA_GUI_LAI`. Ghi Phát hiện để soát đường tiền.
- `giaoHangApi.danhSach` 20 s: giữ dạng cũ vì GIAO2 Z3 dò chuỗi; ghi Phát hiện.
- Logo `InvoiceSettings.jsx` tải lên / xoá chưa hạn: theo Q1 (LOGO-TAI-1).

Kết quả sau vòng 1: bài thử gốc 13 đạt · 35 hỏng, HEAD 59 · 0 (`bang_chung_do.txt`); `dot_bien.py` **42/42 BẮT** (đối chứng 59/0).
Tên đột biến thêm ở vòng 1 (tổng 42): VS-FETCHCOHAN-TEP-HAN-NGAN, VS-INVOICE-503-MAT-MA, BV-SETTINGS-503-LANG-IM, BV-KHOI-PHUC-HAN,
BV-XEM-TRUOC-KHOI-PHUC-HAN, VS-DOC-HET-MOC-LOI-THO, BV-HTTP-CLIENT.

### Phát hiện thêm (vòng 1)
- `client/src/utils/api.js` `MA_GUI_LAI` gửi lại GET / lời gọi có mã khi `KHO_MAT_KET_NOI` — với commit quá hạn trên Turso còn giữ khoá, lần gửi lại có thể gặp `KHO_BAN`; cần soát cùng đường huỷ / hoàn / ví (CLAUDE.md §8 vùng chưa rà).
- `giaoHangApi.danhSach` hạn 20 s mà máy chủ có thể gọi Ahamove nối tiếp (lấy token + đọc chuyến ≤ 8 s mỗi lời, `server/utils/giaoHang.js:43`).
