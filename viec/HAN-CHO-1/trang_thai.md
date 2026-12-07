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

Sau vòng sửa 1: `npm test -- --day-du` (HEAD 6841bab1, sau commit kiem_tra 4b37c693 + dist 9ce39f9c) → PASS 180 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196`, có từ trước).

## Soát độc lập /ra-soat — lần 2 (06.12.2026, agent general-purpose, chép nguyên văn)
```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. NẶNG (tiền / ví) — K1 + K5/K7 — client/src/utils/api.js:88 (loiQuaHan) cùng hạn mặc định 20 s trong goiFetch (api.js:98-117)
   - Bây giờ MỌI lời gọi GHI của quầy cũng bị cắt ở 20 s. Lúc đó quầy báo "Máy chủ trả lời quá lâu — thử lại sau", trong khi máy chủ vẫn đang chạy tiếp.
   - Máy chủ chỉ đặt hạn cho TỪNG câu, không cho cả yêu cầu. Câu đọc xác thực có thể tới 18 s, mỗi câu trong giao dịch tới 15 s, commit tới 15 s. Vậy một yêu cầu ghi chậm (kho chậm nhưng chưa treo) vẫn có thể ghi xong SAU giây 20.
   - Chỗ có thật, ghi không có mã chống trùng:
     · nạp ví: ViKhach.jsx:64 walletsApi.topup → server/routes/wallets.js:199-220. Không có mã lượt bấm. Biểu mẫu vẫn mở, còn nguyên số tiền → bấm lại là nạp hai lần.
     · điều chỉnh ví: walletsApi.adjust.
     · ghi hàng hỏng có hoàn tiền: Orders.jsx:301 fetchCoHan POST /api/pos/damages.
     · duyệt hoàn: refundsApi.approve.
   - Trước HAN-CHO-1 các lời gọi này không có hạn: màn chờ tới khi máy chủ trả lời, không mời bấm lại. Đây là hành vi MỚI.
   - Riêng màn thu tiền đã được che: tinh.js:413 xếp QUA_HAN vào "chưa biết đã ghi". Các đường ghi tiền khác không được che (K4).
   - Kế hoạch (ke_hoach.md:59-60) khẳng định quầy báo "máy chủ có thể vẫn đang chạy … không gửi lại nên không ghi hai lần". Câu đó chỉ có trong chú thích. Lời hiện cho nhân viên là "thử lại sau" (K1).
   - Cách gọn: request() và fetchCoHan dùng lời riêng khi QUA_HAN xảy ra ở lời gọi không phải GET: "Máy chủ trả lời quá lâu — chưa biết đã ghi chưa, xem lại trước khi bấm lại" (cùng nghĩa LOI_KHO.ghi). Thêm ca cho topup và đột biến.
   - Vì đụng ví, phải dừng hỏi theo LUAT §6.5 — không làm luôn như lỗi nhẹ.
2. NHẸ — K3 — server/database.js:1617 `rollback: () => han(tx.rollback())`
   - Không ca nào thử rollback TREO: câu lỗi thường, rồi Turso treo ở ROLLBACK.
   - S3/S4 chỉ gọi rollback trên giao dịch ĐÃ đóng, nên rollback trả ngay.
   - Đột biến bỏ hạn ở rollback sẽ SỐNG.
   - Hạn lúc MỞ giao dịch (`coHan(mo, hanGhi())` ở :1622) cũng không có ca. Trang_thai đã ghi CHƯA KIỂM — đúng.
3. NHẸ — K1/K4 (đổi hành vi chẩn đoán, không ghi lại) — database.js:1647 `doCau(() => db.execute(cau, ms))`, cùng ở run() và giao dịch
   - doCau nay bọc CẢ coHan. Bộ đếm `d.cho` của DOISOAT-NHANH A2 giảm ngay khi hết hạn, trong khi yêu cầu HTTP vẫn treo tới giây 20 (fetchKho).
   - Hệ quả: dòng [CHAM] của yêu cầu trả 503 ở giây 18 in "đang chờ 0 câu", dù còn tới 3 yêu cầu đang treo.
   - Chú thích cũ nói đúng tác dụng của dòng này ("dòng [CHAM] 'đang chờ k câu' cho thấy") đã bị xoá. Không có dòng nào ghi lại việc đổi.
   - thu_DOISOATNHANH A2 vẫn xanh vì khách bỏ ở 2,2 s, trước hạn.
4. NHẸ — K3 (ngoại lệ tạm vẫn còn) — cong_cu/thu_HANCHO1.js, ca M4, M4b, K7: vẫn chỉ dò chuỗi Settings.jsx.
   - M4b đúng là kiểu "kiểm marker": regex tìm `if (!Array.isArray(data)) throw`.
   - Lần soát 1 đề nghị thay bằng ca vẽ thật. Chưa làm, đã ghi ngoại lệ.
5. NHẸ — đơn giản / K8 — api.js:273-281 layByte
   - Giữ AbortController + hẹn giờ RIÊNG trùng đúng 10 s với hạn truyền vào goiFetch.
   - Lý do ghi trong trang_thai chỉ là "bài AMTHANH1 G29 dò đúng chữ đó": mã thừa giữ lại để làm vừa một phép dò chuỗi.
   - Hẹn giờ riêng luôn thắng, nên tải tiếng quá hạn nay ném AbortError chứ không phải QUA_HAN. Đã ghi lại; DonAppNoi chỉ kêu Ding nên vô hại.
6. NHẸ — đơn giản — api.js:495: hai chú thích `//` dính trên một dòng (giaoHangApi.danhSach).

Kiểm lại 6 lỗi lần 1 — cả 6 ĐÃ SỬA ĐÚNG (đọc code + chạy ca):
- L1: hanTheoThan dùng chung (api.js:93, :207, fetchCoHan :116); Settings.jsx:728, :757 truyền SAO_LUU_MS. Ca KQ7 xanh; đột biến VS-FETCHCOHAN-TEP-HAN-NGAN mình chạy lại → BẮT.
- L2: taiSP (Settings.jsx:236-238) ném khi không phải mảng. Ca M4b chỉ dò chuỗi (lỗi 4).
- L3: thu_HANCHO1.js rút ĐỀU mọi hẹn giờ ≥ 1 s. InvoiceSettings.jsx:330-338 bỏ hạn 10 s, ném kèm code. Đột biến VS-INVOICE-503-MAT-MA → BẮT.
- L4: database.js:1645 loiCham. Đột biến VS-DOC-HET-MOC-LOI-THO → BẮT.
- L5: kiem_tra_truoc_khi_giao.js thêm batch / executeMultiple / migrate / sync và getDb ngoài database.js. Đột biến BV-HTTP-CLIENT → BẮT. Còn hở nếu gọi qua bí danh (`const k = ketNoi; k.execute`) — chấp nhận được.
- L6: api.js:113-115 gỡ bộ nghe trong finally.
- Bản sửa không sinh lỗi mới, ngoài lỗi 3.

Theo 8 mục:
1. K3: bang_chung_do.txt: gốc 13 đạt · 35 hỏng, các ca đỏ đúng câu kết luận; chạy lại HEAD 59/0. Kho giả, giao dịch giả xếp hàng, đồng hồ rút hợp lý; S9/S9b dùng máy chủ HTTP thật. Lỗ: lỗi 2, lỗi 4.
2. K4: `createClient(` ở server/ 1 chỗ (database.js:1614); `ketNoi.execute|transaction(` mỗi loại 1, trong lối db; fetch máy chủ ra ngoài payos.js:39, ahamove.js:43 có AbortSignal.timeout; fetch trần quầy còn 3 (logoCache 8 s; 2 logo InvoiceSettings — Q1). Chưa xử lý: đường ghi tiền ngoài màn thu (lỗi 1).
3. K5: có ca cho sao lưu theo trang (K1), khôi phục (K2, KQ7, K7), khởi động (K3), ảnh (K5), hai giao dịch (K6), báo cáo / Ahamove / phiên 60 s (KQ3), tải sao lưu (KQ5), ảnh Blob (KQ2). Không ca, nghi chặn oan: `api.post('/don-thu/don')` (DonThu.jsx:52) xoá loạt 20 s; báo cáo nặng > 10 s/câu (số Q3). Lệnh gửi trạm in quá hạn rơi về in trình duyệt → có thể in trùng (giấy, không tiền).
4. K1: ke_hoach.md:59-60 (lỗi 1). Chú thích database.js:1515-1517 đúng. trang_thai chưa ghi `npm test` / `--day-du` sau vòng sửa 1.
5. Đường tiền: máy chủ ghi quá hạn không tự gửi lại (Q2); tạo phiên QUA_HAN → bao_chua_biet (tinh.js:413-424, T1); chốt phiên QUA_HAN → hỏi rồi huỷ có điều kiện; không trường tiền nào lấy từ quầy. Lỗi 1 là lỗ tiền mới ở quầy.
6. P1: build 9ce39f9c sau src cuối 7bfc7cdf; dist trỏ index-CxQ4NhgD.js, có chữ mới, không còn "Timeout - API không phản hồi". Không tự dựng lại (người gác chặn npx) → chưa so băm.
8. Đơn giản: lỗi 5, 6; `loiQuaHan` và `loiCham` (database.js:1601-1602) hai lỗi cùng code khác hình, traLoiKho phải so chữ (:1556).

NGHI NGỜ:
- Ghép LOGO-TAI-1: không có nhánh trong kho local; hai việc cùng sửa InvoiceSettings.jsx (import, api.loadAll) và NGUONG_FETCH = 3 → dễ đụng lúc gộp.
- giaoHangApi.danhSach 20 s (giữ vì GIAO2 Z3): token + chuyến 8 + 8 s + câu kho có thể quá 20 s.
- Hạn đọc 10 s / 18 s và tầng 2 với `wss://`: chưa đo trên Turso thật.

NGHIỆM THU: 5/6 mục có bằng chứng (A4 bỏ theo Q1) · mục thiếu: A6 (một phần)
- A1 CÓ — S1, S1c, S2, S2b, S3, S4, S5, S6, S8, S9, S9b, S9c, R1, R2.
- A2 CÓ — Q1–Q4, KQ1–KQ7; NGUONG_FETCH 19 → 3. Còn lỗi 1.
- A3 CÓ — M1, M2, M3, M5 vẽ thật (treo + 503); M4 / M4b dò chuỗi.
- A5 CÓ — (a) C2; (b) bánh cóc 3; (c) bài thử + 42 đột biến (chạy lại 4/4 BẮT, đối chứng 59/0).
- A6 THIẾU MỘT PHẦN: không ca route `/backup/tu-dong`, `/export-all`; không ca xuất / nhập Excel, ảnh App (K7–K8 kế hoạch); chưa ghi `npm test` / `--day-du` sau vòng 1.
- A7 CÓ — ke_hoach.md mục 11 (K9).

CHƯA SOÁT ĐƯỢC: không chạy `npm test` / `--day-du`; chỉ chạy lại 4/42 đột biến; Turso thật; nhánh LOGO-TAI-1; không đọc giuCho.js / damages.js / refunds (riêng wallets.js:199-220 đã đọc: không mã chống trùng).

BÀI HỌC:
- KHOÁ: ca "lời gọi GHI không mã chống trùng gặp QUA_HAN ở quầy → lời có 'chưa biết đã ghi', không 'thử lại'" + đột biến; ca rollback treo; ca vẽ thật Settings.jsx thay M4 / M4b.
- NGUYÊN TẮC: K7/K5 hạn MẶC ĐỊNH ở cửa quầy đổi hành vi MỌI đường ghi — liệt kê mọi lời gọi ghi không mã chống trùng, lời quá hạn phải nói "chưa biết đã ghi"; K1 lời hứa trong kế hoạch về câu hiện cho người dùng phải trích đúng chuỗi trong code; K3 đổi chỗ đặt bộ đếm chẩn đoán là đổi nghĩa dòng log — ghi lại và có ca.
```
(Bản trên rút gọn phần trình bày mục 1–8 thành đoạn, giữ nguyên mọi lỗi, số dòng, kết luận.)

Mình đã đọc lại tận mắt lỗi 1: `server/routes/wallets.js:199-220` nạp ví không mã chống trùng; `client/src/components/ViKhach.jsx:64-66` lỗi → `baoLoiTu`, biểu mẫu
giữ số tiền; `client/src/utils/api.js:329` `walletsApi.topup` = `api.post` (không `thuLai`, không mã). Đúng như người soát nói.

## Câu hỏi (06.12.2026 — dừng theo phiếu "Dừng hỏi khi: ghi quá hạn ở đường tiền không có cách biết đã ghi hay chưa")
**Chuyện gì:** việc này cho MỌI lời gọi của quầy hạn 20 giây. Với lời GHI tiền không có "mã chống bấm hai lần" (nạp ví, điều chỉnh ví,
ghi hàng hỏng có hoàn, duyệt hoàn), nếu kho chậm (chưa treo) máy chủ có thể ghi xong ở giây 21–30, nhưng quầy đã báo "Máy chủ trả lời quá lâu —
thử lại sau" ở giây 20 → nhân viên bấm lại → **nạp ví hai lần**. Trước việc này quầy chờ mãi (vòng quay) nên không có lời mời bấm lại.
(Mất mạng thật thì trước giờ quầy cũng báo "kiểm tra mạng rồi thử lại" — rủi ro cũ, giờ thêm một đường.)

**Đề xuất của mình (A):** một luật ở cửa quầy `api.js`: lời gọi KHÔNG phải GET mà quá hạn → lời "Máy chủ trả lời quá lâu — chưa biết đã ghi chưa,
xem lại (số dư / lịch sử) trước khi bấm lại" (cùng nghĩa lời "chưa biết đã ghi" của máy chủ). Không đổi luật tiền, không đổi máy chủ; thêm ca thử
(nạp ví quá hạn → lời có "chưa biết đã ghi", không gửi lại) + đột biến. Cùng vòng này mình sửa luôn 5 lỗi NHẸ (ca rollback treo, ghi lại đổi nghĩa
bộ đếm [CHAM], gọn chú thích…).
**Phương án khác:** (B) giữ lời cũ, chỉ nâng hạn lời GHI lên 60 s (giảm chứ không hết rủi ro); (C) thêm mã chống trùng cho nạp / điều chỉnh ví
ở máy chủ — đổi đường tiền, ngoài Phạm vi, nên làm phiếu riêng.

**Bạn cần làm:** trả lời "A", "B" hoặc "C" (hoặc ý khác) ở chat bàn soát; rồi chạy `/lam-viec HAN-CHO-1 tiep`.

## Trả lời chủ quán (06.12.2026 18:59 — chat POS bàn 47 ghi) — chọn **A** (+ C thành việc riêng)
- **A:** một luật ở `client/src/utils/api.js`: lời gọi KHÔNG phải GET quá hạn → lời "Máy chủ trả lời quá lâu — chưa biết đã ghi chưa, xem lại (số dư / lịch sử) trước khi bấm lại"
  (cùng nghĩa lời "ghi" của KET-NOI-1 `LOI_KHO.ghi`), không tự gửi lại; GET quá hạn giữ lời cũ "thử lại". Ca thử: nạp ví quá hạn → lời có "chưa biết đã ghi", 1 lần gọi; GET quá hạn
  → lời cũ (K5); đột biến bỏ nhánh không-GET → BẮT. Làm luôn 5 lỗi NHẸ của lần soát (đúng như đã nêu).
- **C** (mã chống trùng cho ghi tiền ở quầy: nạp / điều chỉnh ví, hàng hỏng có hoàn, duyệt hoàn, tạo đơn quầy…) = việc riêng **CHONG-TRUNG-1** (chat soạn, chờ duyệt kế hoạch).
  Việc này KHÔNG làm C.
- Chủ quán hỏi nguyên nhân gốc lỗi chậm: việc **KHO-CHAM-1** đang tìm (hạn chờ mọi câu kho). Hạn của HAN-CHO-1 (20 s) giữ nguyên.
→ `/lam-viec HAN-CHO-1 tiep`. Hạn gộp 20:00 T2 07.


## Vòng sửa 2 (sau soát lần 2 + chủ quán chọn A)
| Lỗi soát lần 2 | Xử lý | Ca · đột biến |
|---|---|---|
| 1 NẶNG lời ghi quá hạn mời "thử lại" | `api.js` MỘT luật: `laLoiGhi(options)` (method ≠ GET) → `LOI_QUA_HAN.ghi` "Máy chủ trả lời quá lâu — chưa biết đã ghi chưa, xem lại (số dư / lịch sử) trước khi bấm lại"; GET giữ "… thử lại sau". Áp cho `request`, `upload`, `fetchCoHan` (cùng `goiFetch`) | QG0 · QG1 (nạp ví, gửi đúng 1 lần) · QG2 (POST hàng hỏng) · BV-GHI-QUA-HAN-LOI-THU-LAI · VS-DOC-CUNG-LOI-GHI · VS-GHI-CHI-THEO-THAN |
| 2 rollback treo không ca | giao dịch giả cho ROLLBACK đi qua luật thử | S3r · BV-ROLLBACK-HAN |
| 3 "đang chờ k câu" đếm theo hạn | đếm `d.cho` trong `coHan` theo lời gọi GỐC (giảm khi kho thật trả lời / fetchKho huỷ), `doCau` chỉ đếm câu + ms | S8b · VS-DEM-CHO-THEO-HAN · `thu_DOISOATNHANH` A2 vẫn xanh (npm test) |
| 4 M4 / M4b dò chuỗi | khung màn hình giả `react-router-dom` (`?the=flash`) → vẽ THẬT Settings › Giờ vàng, chỉ `/api/pos/products` treo / 503 | M4 (treo + 503) · BV-SETTINGS-SP · BV-SETTINGS-503-LANG-IM. Chỗ thứ hai (gói, modal) cùng `taiSP` / `loiSP` — không vẽ riêng |
| 5 layByte hẹn giờ riêng | GIỮ: bài cũ `thu_AMTHANH1.js` G29 dò chữ AbortController / clearTimeout trong `layByte` — gỡ thì G29 đỏ, sửa bài cũ cần `## Bài thử cũ sửa` trong phiếu. Vô hại (DonAppNoi chỉ kêu Ding). Đề xuất gỡ khi chạm AM-THANH lần sau | — |
| 6 chú thích dính dòng | gộp thành một chú thích (`giaoHangApi.danhSach`) | — |
| K1 ke_hoach.md:59-60 | sửa câu "không ghi hai lần" → ghi rõ lỗi và cách chủ quán chọn A | — |

Kết quả sau vòng 2: gốc 13 đạt · 40 hỏng, HEAD 66 · 0 (`bang_chung_do.txt`); `dot_bien.py` **47/47 BẮT** (đối chứng 66/0; lượt đầu 46/47 vì neo
`VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI` còn chuỗi cũ — sửa neo, chạy riêng → BẮT).
Tên đột biến thêm ở vòng 2 (tổng 47): BV-ROLLBACK-HAN, VS-DEM-CHO-THEO-HAN, BV-GHI-QUA-HAN-LOI-THU-LAI, VS-DOC-CUNG-LOI-GHI, VS-GHI-CHI-THEO-THAN.
Ngoại lệ dò chuỗi còn lại: K7 (Settings khôi phục dùng hạn sao lưu) — phần hành vi do KQ7 giữ.

### Kết quả `npm test -- --day-du` sau vòng 2 (HEAD 40b72c76)
`ĐẾM (không đoán):  PASS 180  ·  FAIL 0  ·  CẢNH BÁO 1` — cảnh báo duy nhất `route GET có lệnh ghi (1) — packages.js:196`, có từ trước việc này.

## Soát độc lập /ra-soat — lần 3 (06.12.2026, agent general-purpose, chép nguyên văn)
KHÔNG ĐẠT (chỉ còn lỗi NHẸ, nên theo LUAT §6.5 làm vòng sửa 4, không cần hỏi chủ quán)

Tóm tắt bằng lời thường: cả 6 lỗi của lần soát 2 đã sửa đúng, và lỗi nặng về ví đã sửa đúng theo phương án A chủ quán chọn. Code hiện tại đúng. Còn hai lỗ nhỏ trong bài thử và hồ sơ:
- Bài thử chưa khoá đủ phương án A: mình cài thử hai đột biến làm hỏng luật A, cả hai vẫn cho bài thử xanh. Một bản bản vá sai sau này có thể lọt lên quầy mà không ai biết.
- Mục A6 vẫn thiếu một phần, và kế hoạch còn một câu khẳng định sai.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_HANCHO1.js:263-275 và viec/HAN-CHO-1/dot_bien.py:57 — K3 — NHẸ (code đúng, chỉ bài thử hở). Luật A (`api.js:91` `laLoiGhi` theo method ≠ GET) chỉ được thử bằng GET (QG0) và hai lời POST có thân (QG1, QG2). Không ca nào thử PUT hay DELETE.
  - Mình tự chạy hai đột biến qua chính `ban_sao`/`chay` của dot_bien.py (script nháp ở scratchpad, kho không đổi):
    · `laLoiGhi = (o) => !!o.body` → SỐNG, 66/0 xanh.
    · `laLoiGhi = (o) => o.method === 'POST'` → SỐNG, 66/0 xanh.
  - Hệ quả nếu một trong hai lọt lên: `ordersApi.delete` (`api.js:459` `api.delete('/orders/${id}')`, xoá đơn, không thân) và `customers address` PUT (`Customers.jsx:270`) quá hạn lại hiện "thử lại sau".
  - Đột biến VS-GHI-CHI-THEO-THAN được chọn vừa khít để QG2 bắt (`body.length > 2` với thân `'{}'`), nên không đại diện cho cách vá sai thường gặp.
  - Cách sửa: thêm một ca DELETE không thân, ví dụ `ordersApi.delete(1)` treo → lời "chưa biết đã ghi". Thay đột biến bằng hai đột biến "theo thân" và "chỉ POST".
- viec/HAN-CHO-1/ke_hoach.md:224 (và :192) — K1 — NHẸ.
  - Câu ghi "Ca thiếu → đã thêm: … K7–K8 (ảnh App, xuất / nhập Excel)" là sai. Bài thử không có hai ca đó.
  - Ca tên K7 trong bài thử (`thu_HANCHO1.js`, ca cuối) là ca khác: khôi phục dùng hạn sao lưu, dò chuỗi. Hai thứ trùng tên.
  - A6 vẫn thiếu đúng như lần soát 2 nêu: không có ca theo đường route cho `/backup/tu-dong`, `/export-all`, xuất / nhập Excel. Vòng sửa 2 không xử lý và cũng không ghi lý do (bảng vòng 2 trong trang_thai.md chỉ có 6 lỗi + K1).
- client/src/utils/api.js:87 — K1 (chú thích) — NHẸ. Chú thích "Câu báo do màn gọi tự đặt" nay sai: câu báo do `LOI_QUA_HAN` ở api.js:90 đặt (luật A). Sửa cùng chỗ với dòng 88-89.

KIỂM LẠI 6 LỖI LẦN 2 (đọc code + chạy):
1. Lời ghi quá hạn — ĐÚNG.
   - `api.js:90-92` có `LOI_QUA_HAN`, `laLoiGhi`, `loiQuaHan(ghi)`. `:112` dùng `throw loiQuaHan(laLoiGhi(options))`. Một luật trong `goiFetch` phủ cả request, upload, fetchCoHan.
   - QUA_HAN không nằm trong `MA_GUI_LAI` hay `MA_GUI_LAI_CO_MA` (`:84-85`), nên không tự gửi lại. QG1 kiểm đúng 1 lần gửi.
   - Lời đi tới nhân viên nguyên vẹn: ViKhach.jsx:65 → `baoLoiTu` → `lyDoLoi` (thongBaoKho.js:60-62) không thay lời.
   - Không màn nào tự đặt "thử lại" cho lời ghi. Grep `QUA_HAN` trong client/src: DoiSoat.jsx:45 là GET; ThuLai.jsx chỉ gắn ở 6 chỗ tải, đều GET (DoiQua:24, CapHang:23-25, XemPhieu:35, InvoiceSettings:334, Settings taiSP); Orders.jsx:428 chỉ bắt MAT_KET_NOI.
2. Rollback treo — ĐÚNG. Ca S3r ở `thu_HANCHO1.js:158`. Giao dịch giả ở `:55` đi qua luật thử. BV-ROLLBACK-HAN mình chạy lại → BẮT.
3. Đếm "đang chờ k câu" — ĐÚNG.
   - `database.js:1603-1604` đếm `d.cho` trong `coHan` theo lời gọi gốc; `doCau` ở `:1548-1550` bỏ phần đếm.
   - S8b (`:218`) và VS-DEM-CHO-THEO-HAN → BẮT. Mình thêm đột biến bỏ hẳn dòng đếm → BẮT. `thu_DOISOATNHANH.js` mình chạy: 39/0.
4. M4 vẽ thật — ĐÚNG. Khung giả `react-router-dom` (`?the=flash`) vẽ Settings › Giờ vàng. Gốc đỏ "Quản lýGiờ vàngĐang tải..." (bang_chung). BV-SETTINGS-SP và BV-SETTINGS-503-LANG-IM → BẮT. Chỗ thứ hai (Settings.jsx:888, gói) không vẽ riêng, đã ghi.
5. layByte — GIỮ có lý do thật: `thu_AMTHANH1.js:580` (G29) dò AbortController / clearTimeout trong thân layByte.
6. Chú thích dính dòng — đã gộp (`api.js:499`).

Bản sửa không sinh lỗi mới về hành vi.

THEO 8 MỤC:
1. K3
   - bang_chung_do.txt: gốc 13/40, HEAD 66/0, SỐ CA 66. Mình chạy HEAD: 66 đạt · 0 hỏng.
   - QG0 và QG2 đỏ trên gốc vì gốc chưa có hạn (QG0: `undefined`; QG2: chưa có fetchCoHan), không phải vì sai lời. Phần lời do BV-GHI-QUA-HAN-LOI-THU-LAI và VS-DOC-CUNG-LOI-GHI khoá; mình chạy lại → BẮT.
   - 7 đột biến vòng 2 mình chạy lại: 7/7 BẮT, đối chứng 66/0.
   - Khung giả react-router-dom không làm ca xanh oan: gốc đỏ đúng câu.
   - Lỗ còn lại: PUT / DELETE (lỗi 1 ở trên).
2. K4
   - Lời gọi fetchCoHan còn lại (16 chỗ, grep) đều ném hoặc đưa lời qua `baoLoiTu` / `data.error`. Pha trộn: lời ghi đi `pkgApi` (Settings.jsx:191) / InvoiceSettings `saveConfig` (:342-358), lời đọc vẽ ThuLai.
   - fetch trần còn 3 (logo, Q1), không hạn nên không có lời "thử lại".
   - tinh.js:413 xếp QUA_HAN vào "chưa biết". `loiTinhGia` (:417) gọi QUA_HAN là "Mất kết nối" — đúng là sai chữ, nhưng vô hại vì tinh-thu chỉ đọc.
3. K5
   - GET giữ lời "thử lại" (QG0). Luồng dài: K1, K2, K3, K5, K6, KQ1–KQ7 xanh.
   - Lời gọi POST chỉ đọc (`baoPhi` api.js:498, upload ảnh) quá hạn nay nói "xem lại (số dư / lịch sử)" — lạc ngữ cảnh nhưng an toàn, và đúng chữ quyết định A ("không phải GET").
4. K1: ke_hoach.md:224 và api.js:87 (ở trên). ke_hoach.md:56-63 đã sửa đúng. Trang_thai vòng 2 khớp code mình đọc.
5. Đường tiền
   - Vòng 2 chỉ đổi chữ lời quá hạn và bộ đếm chẩn đoán. Không trường tiền nào lấy từ quầy.
   - Nạp ví: commit quá hạn → `nemLoiGhi` → 503 KHO_MAT_KET_NOI "chưa biết đã ghi" (database.js:1543-1546, wallets.js:173-179, 213-215). Quầy không gửi lại vì topup không có `thuLai`.
   - Huỷ / hoàn có chặn điều kiện (refunds.js approve UPDATE có điều kiện trong giao dịch).
6. P1 — ĐẠT.
   - Commit build dc5951ad nằm sau commit src cuối 4084cd68. index.html trỏ `index-fFnj8pLV.js`; chuỗi "chưa biết đã ghi chưa, xem lại (số dư / lịch sử)" có trong bundle (1 lần).
   - Mình tự build lại bằng `node node_modules/vite/bin/vite.js build --outDir <scratchpad>`: `cmp` trùng từng byte.
7. Nghiệm thu: bên dưới.
8. Đơn giản: luật A gọn (một vị từ, một chỗ). Không thấy lan man ngoài Phạm vi; vòng 2 không đụng file ngoài Phạm vi.

NGHI NGỜ:
- Route ghi mà có câu ĐỌC SAU câu ghi, ngoài giao dịch: đọc quá hạn → 503 KHO_QUA_HAN "Kho dữ liệu trả lời quá lâu — thử lại sau" (database.js:1509, 1601) dù đã ghi. Cùng khuôn với lời LOI_KHO.doc của KET-NOI-1 (đã có từ trước). Mình chỉ rà wallets topup, damages, refunds approve — cả ba nằm trọn trong giao dịch. Chưa rà hết route.
- Lời ghi quá hạn đi qua `baoLoiTu`: tiêu đề "Chưa nạp tiền được" (thongBaoKho.js:66) mâu thuẫn với thân "chưa biết đã ghi chưa". Nhân viên đọc tiêu đề vẫn có thể bấm lại. Tình trạng này có từ trước với KHO_MAT_KET_NOI; nên đưa vào CHONG-TRUNG-1.
- Thu tiền ở màn Bán hàng: chốt phiên quá hạn → hỏi rồi huỷ có điều kiện (tinh.js:425-433). An toàn nhờ chốt có điều kiện ở máy chủ, nhưng chưa thử trên Turso.

NGHIỆM THU: 5/6 mục có bằng chứng (A4 bỏ theo Q1) · mục thiếu: A6 (một phần)
- A1 CÓ — S1, S1c, S2, S2b, S3, S3r, S4, S5, S6, S8, S8b, S9, S9b, S9c, R1, R2 (66/0; gốc đỏ theo bang_chung).
- A2 CÓ — Q1–Q4, QG0–QG2, KQ1–KQ7; `NGUONG_FETCH = 3` (kiem_tra_truoc_khi_giao.js:223).
- A3 CÓ — M1–M5 vẽ thật, cả lúc treo lẫn 503.
- A5 CÓ — (a) C2 (kiem_tra_truoc_khi_giao.js:243-271); (b) bánh cóc 3; (c) bài thử + 47 đột biến. Mình chạy lại 7 đột biến vòng 2: 7/7 BẮT. Còn lỗ PUT/DELETE như trên.
- A6 THIẾU MỘT PHẦN — không ca route `/backup/tu-dong`, `/export-all`, Excel, ảnh App. ke_hoach:192/224 hứa mà bài không có. Các bước `cong.js` / soát bảo mật / `npm test` là bước sau, không tính thiếu.
- A7 CÓ — ke_hoach.md:231 (K9).

CHƯA SOÁT ĐƯỢC:
- Hành vi trên Turso thật (khoá ghi sau đóng giao dịch, thời gian luồng dài).
- Không chạy lại 40/47 đột biến cũ.
- Không tự dựng cây gốc 5a632540; dựa vào bang_chung_do.txt.
- Chưa rà mọi route ghi có câu đọc sau ghi ngoài giao dịch.
- Không chạy `npm test` / `--day-du` (theo dặn).

BÀI HỌC:
- KHOÁ: luật "theo method" phải có ca cho TỪNG method ghi mà quầy dùng (POST có thân, PUT, DELETE không thân) và đột biến "theo thân" + "chỉ POST". Đột biến không được chọn vừa khít với dữ liệu của một ca.
- NGUYÊN TẮC (K3): đột biến VS phải là cách vá sai người ta hay viết thật, không phải biến thể dựng để ca có sẵn bắt được.
- NGUYÊN TẮC (K1): tên ca trong kế hoạch và trong bài thử phải là một (K7 kế hoạch ≠ K7 bài thử). Câu "đã thêm ca X" phải grep tên ca trong bài trước khi ghi.

Ghi chú của máy: đây là lần soát thứ 3 sau **2** vòng sửa (người soát gọi là "vòng sửa 4" — đếm nhầm). Theo `/lam-viec` bước 8 còn được 1 vòng sửa (vòng 3);
chỉ còn lỗi NHẸ, không đụng tiền / ví / bảo mật / ngoài Phạm vi → làm vòng sửa 3 ngay, không hỏi chủ quán.

## Vòng sửa 3 (sau soát lần 3 — vòng sửa cuối được phép)
| Lỗi soát lần 3 | Xử lý | Ca · đột biến |
|---|---|---|
| 1 K3 luật A chỉ thử bằng GET + POST có thân | thêm ca DELETE không thân (`ordersApi.delete`) và PUT (`customersV2Api.updateDiscount`); thay đột biến "vừa khít" bằng hai cách vá sai thật: "theo thân" `!!options.body`, "chỉ POST" | QG3 (gửi đúng 1 lần) · QG4 · VS-GHI-CHI-THEO-THAN (nay `!!options.body`) · VS-GHI-CHI-POST |
| 2 K1 / A6 thiếu ca route, kế hoạch ghi "K7–K8" mà bài không có | thêm ca theo ROUTE THẬT: `GET /api/pos/backup/export-all` (cùng hàm `dungTepSaoLuu` với cửa đêm `/tu-dong`) khi ≥ 4 câu đọc chậm 0,6 × hạn đọc; `POST /restore` tệp vừa xuất (trang Cài đặt) khi 4 câu ghi trong giao dịch chậm 0,6 × hạn ghi. Sửa hai câu trong `ke_hoach.md` (bảng ca + mục 10 câu 3) | K8a · K8b (xanh cả gốc — luồng hợp lệ) · VS-DOC-HAN-CA-YEU-CAU (hạn đọc tính cả yêu cầu) · VS-TX-HAN-CA-GIAO-DICH (hạn tính cả giao dịch) |
| 3 K1 chú thích `api.js:87` | "Câu báo do màn gọi tự đặt" → "Câu báo đặt ở LOI_QUA_HAN ngay dưới" (bản dựng không đổi — chú thích bị bỏ khi build) | — |

Kết quả sau vòng 3: gốc **15 đạt · 42 hỏng**, HEAD **70 · 0** (`bang_chung_do.txt`, SỐ CA 70); `dot_bien.py` **50/50 BẮT** (đối chứng 70/0; lượt đầu 49/50 — VS-TX-KHONG-DONG
LẠC vì bài SẬP ở khối K8 mới khi kho còn khoá → bọc khối K8 thành ca đỏ, chạy riêng → BẮT ở S5).
Tên đột biến thêm ở vòng 3 (tổng 50): VS-GHI-CHI-POST, VS-DOC-HAN-CA-YEU-CAU, VS-TX-HAN-CA-GIAO-DICH (VS-GHI-CHI-THEO-THAN đổi nội dung, giữ tên).
Ảnh App / ảnh món: K5 (tầng kho, 200 KB ghi + đọc lại). Cửa `/tu-dong` không có ca riêng: nó gọi cùng `dungTepSaoLuu` với `/export-all` (backup.js) — phần khác chỉ là khoá Bearer, không câu kho dài.

### Phát hiện thêm (vòng 3)
- `server/routes/backup.js` `dungTepSaoLuu`: một giá trị dài > 32.767 ký tự trong bảng được xuất (vd ảnh data URL lưu trong `pos_settings`) làm `/export-all` và
  `/tu-dong` trả 500 "Text length must not exceed 32767 characters" — cả bản sao lưu đêm hỏng. Bài thử gặp khi dòng ảnh 200 KB của K5 còn trong Cài đặt. Ngoài Phạm vi;
  liên quan LOGO-TAI-1 (logo lưu ở Cài đặt) — đề xuất cắt / bỏ ô quá dài như trang nội dung App (`chiaPhan`).
- (từ người soát) tiêu đề `baoLoiTu` "Chưa nạp tiền được" đi kèm thân "chưa biết đã ghi chưa" → đưa vào CHONG-TRUNG-1.
- (từ người soát) route ghi có câu đọc SAU câu ghi, ngoài giao dịch: đọc quá hạn trả "thử lại" dù đã ghi — chưa rà hết route.

## Soát độc lập /ra-soat — lần 4 (06.12.2026, agent general-purpose, sau vòng sửa 3)
KHÔNG ĐẠT — chỉ còn lỗi NHẸ (không tiền / ví / điểm / bảo mật / ngoài Phạm vi) → theo LUAT §6.5 làm vòng sửa 4, không hỏi chủ quán.
- Ba lỗi lần 3 đã sửa đúng (đọc code + chạy): QG3/QG4 + VS-GHI-CHI-THEO-THAN / VS-GHI-CHI-POST BẮT ở QG3; K8a/K8b theo route thật, VS-DOC-HAN-CA-YEU-CAU /
  VS-TX-HAN-CA-GIAO-DICH BẮT; câu kế hoạch K7–K8 và chú thích `api.js:87` đã sửa. HEAD 70/0; 8 đột biến người soát chạy lại 8/8 BẮT; `--liet-ke` 50 tên;
  P1 ĐẠT (build vào nháp, `diff -rq` trùng `client/dist`).
- LỖI 1 — `kiem_tra_truoc_khi_giao.js` (khối `chayBaiThat`) — K4/K6 — NHẸ: `cong_cu/thu_HANCHO1.js` chưa chạy trong `npm test` (A5 "khoá vĩnh viễn"); xoá
  `database.js:1643` thì `npm test` vẫn xanh. Sửa: thêm `chayBaiThat('cong_cu/thu_HANCHO1.js')`.
- LỖI 2 — `ke_hoach.md:231` (K9) và `:161` (6a) — K1 — NHẸ: tên hàm `bocHan` không có trong code (thật là `taoKetNoi` + lối `db` / `coHan`).
- NGHI NGỜ: sao lưu đêm có thể hỏng trên production nếu logo base64 trong `pos_settings` > 32.767 ký tự (Phát hiện vòng 3 — người soát xác nhận lỗi xlsx);
  route ghi có câu đọc sau ghi ngoài giao dịch; tiêu đề `baoLoiTu` (→ CHONG-TRUNG-1).
- NGHIỆM THU người soát: A1, A2, A3, A7 CÓ; A5 có nhưng chưa khoá vĩnh viễn (lỗi 1); A6 ca thử ĐỦ (K5, K8a/K8b, K3/S6, đối soát), cổng chưa ghi.
- BÀI HỌC người soát: KHOÁ — bài `cong_cu/thu_<MÃ>.js` mới phải có dòng `chayBaiThat` hoặc phiếu ghi lý do; NGUYÊN TẮC (K4) — "có bài thử + đột biến"
  chưa phải "khoá vĩnh viễn": hỏi "sau khi gộp, ai chạy bài này?"; NGUYÊN TẮC (K1) — tên hàm trong câu khuôn lỗi đề xuất phải grep trên HEAD.

## Vòng sửa 4 (LUAT §6.5 — chat soát thay)
| Lỗi soát lần 4 | Xử lý | Bằng chứng |
|---|---|---|
| 1 bài thử chưa trong `npm test` | `kiem_tra_truoc_khi_giao.js`: THÊM `chayBaiThat('cong_cu/thu_HANCHO1.js')` sau dòng DOISOAT-NHANH (lần đầu mình bật cờ canh ngưỡng → `thu_gia_lap` C3f đỏ: chỉ bộ khung được bật — bỏ cờ, dùng mặc định 120 s; bài chạy 38,3–38,6 s). Bài thử thêm dọn thư mục tạm khi thoát (trước đó để lại `thu_hc1_*` mỗi lần chạy) | `npm test -- --day-du`: `✓ bài chạy thật cong_cu/thu_HANCHO1.js xanh (38.5 s)` · **PASS 181 · FAIL 0 · CẢNH BÁO 1** (cảnh báo packages.js:196 có từ trước); đột biến hành vi do bài này bắt (50/50, `dot_bien.py`) nay đỏ cả `npm test` |
| 2 tên `bocHan` | `ke_hoach.md` mục 11 (K9): "máy chủ: `taoKetNoi` + lối `db` qua `coHan`; quầy: `goiFetch`; phép C2 + bài thử trong `npm test`"; mục 6a thêm ghi chú tên thật | grep `bocHan` chỉ còn ở phương án lúc lập kế hoạch (mục 3, 6a) kèm ghi chú |

Bằng chứng sau vòng 4: gốc 15 đạt · 42 hỏng, HEAD 70 · 0, SỐ CA 70 (bài ở commit ed014bc3 — chỉ thêm dọn thư mục tạm).
**Lỗi thất thường gặp khi chạy cả bộ (chưa tìm ra nguyên nhân — CHƯA KIỂM):** hai lượt `npm test -- --day-du` liền nhau đỏ ở `thu_gia_lap` A2 "data/ không đổi"
(`data/pos_thu.db` đổi mốc giờ trong 75 s bài chạy); `thu_gia_lap` chạy riêng xanh; `thu_HANCHO1.js` chạy riêng không đổi tệp (stub `ketNoiKho` trỏ kho tạm). Lượt thứ ba
chạy kèm script canh `/proc/*/fd` (nháp `canh_db.js`): chỉ `server/index.js` của một bài khác mở tệp lúc 14:10 (đầu lượt), không gì trong cửa sổ `thu_gia_lap` → XANH
181/0. Nghi: tiến trình sót của bài khác ghi trễ, rơi vào cửa sổ vì cả lượt dài thêm ~38 s — chưa chứng minh. Ghi Phát hiện, không nới phép (K8).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Bước 1: mốc `PHIEU: HAN-CHO-1` đầu tiên 2c017892; nhánh đã ghép main nhiều lần (PR khác soát riêng) → thay đổi của việc này `git diff 5a632540 HEAD -- . ':!client/dist'`
(18 file). Bước 2: một subagent general-purpose độc lập, lời nhắc tiếng Anh nguyên văn + "Tiền lệ của kho này". Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 3 không cần chạy).

Báo cáo (nguyên văn):

# Soát bảo mật `viec/HAN-CHO-1` (5a632540..HEAD, trừ client/dist)

**Kết luận: Mình không tìm thấy lỗ hổng bảo mật nào do việc này đưa vào.**

## Những gì đã đọc
- **`server/database.js`**:
  - `ketNoi` là client gốc, chỉ được gọi qua lối có hạn chờ `db` (`coHan`, `bocGiaoDich`). `fetchKho` dùng AbortController. Có thêm cờ `dangKhoiDong`.
  - Thêm lời `LOI_KHO.cham` và mã `KHO_QUA_HAN`. `traLoiKho` và `mocLoiKho` trả 503 kèm `err.message`. Lời này chỉ là một trong các câu cố định của `LOI_KHO` (`traLoiKho` so đúng `err.message === LOI_KHO.cham`; `mocLoiKho` chỉ đổi khi `CAU_LOI_KHO.includes(than.error)`), nên không lộ lỗi nội bộ.
  - Không có câu SQL mới, không ghép chuỗi SQL. `sanitizeArgs` và tham số vẫn như cũ.
  - Không có log mới chứa bí mật, token hay thông tin khách. Dòng `baoRot` / `[CHAM]` vẫn theo khuôn cũ.
  - Câu ghi hoặc giao dịch quá hạn được coi như mất mạng: không gửi lại, trả "chưa biết đã ghi chưa". Như vậy máy chủ không tự gửi lại câu ghi tiền, tức không mở thêm đường ghi tiền hai lần.
- **`client/src/utils/api.js`**:
  - `goiFetch` nay có hạn chờ, và có thêm lối `fetchCoHan`.
  - Lời gọi GHI quá hạn trả `QUA_HAN` và không gửi lại, vì `guiLai` vẫn chỉ áp cho GET và các lời gọi có mã lượt bấm (`co_ma`).
  - Token vẫn chỉ đi trong header `Authorization`, như trước.
  - Chỉ đổi hạn chờ; không đổi route, quyền hay số tiền gửi lên.
- **Các màn** (CapHang, DoiQua, InvoicePrint, ThuLai, Customers, InvoiceSettings, Orders, Settings, Kho/XemPhieu, BanHang/tinh.js):
  - Chỉ thay `fetch` trần bằng `fetchCoHan` và thêm thành phần `ThuLai`.
  - `ThuLai` hiện lời lỗi qua JSX (React tự thoát ký tự), không dùng `dangerouslySetInnerHTML`.
  - Ảnh trong XemPhieu vẫn dựng `data:` URL như code cũ; HAN-CHO-1 chỉ thêm nút Thử lại.
- **Không đụng:** phân quyền (`checkPermission`, JWT), `/api/kh`, cách tính tiền, webhook, mã ngắn hay PIN.

**Đã bỏ qua:** `cong_cu/thu_HANCHO1.js`, `kiem_tra_truoc_khi_giao.js` và `viec/HAN-CHO-1/*` là bài thử, bộ kiểm và hồ sơ, nằm ngoài phạm vi soát theo luật loại trừ.

**Chưa kiểm:** chỉ đọc mã, không chạy gì. `client/dist` (bản dựng) cũng chưa đối chiếu với `src`.

SOÁT BẢO MẬT: ĐẠT

### Phát hiện thêm (vòng 4)
- `thu_gia_lap` A2 "data/ không đổi" đỏ 2/3 lượt `npm test -- --day-du` ngày 06.12 (13:33–13:59), xanh khi chạy riêng và ở lượt có canh — nguồn ghi chưa tìm ra
  (máy chủ thật `server/index.js` của bài KHUI1 / KHNHANHPOS1 mở `data/pos_thu.db` ở chế độ Replit; nghi tiến trình sót). Đề xuất việc khung: bài thử mở máy chủ thật dùng kho tạm.
- Máy mây còn ~285 thư mục `/tmp/thu_hc1_*` của các lần chạy trước khi thêm bước dọn (người gác không cho xoá ngoài kho) — mất khi máy được thu hồi.

## Báo cáo 7 mục (06.12.2026)

**Lời thường:** quầy và máy chủ nay không còn chờ mãi: mỗi câu hỏi kho dữ liệu và mỗi lời gọi từ quầy đều có hạn; quá hạn thì báo rõ, màn đang
"Đang tải…" mãi thì hiện "Máy chủ chậm — Thử lại". Lời GHI (nạp ví, xoá đơn…) quá hạn báo "chưa biết đã ghi chưa, xem lại trước khi bấm lại" —
không mời bấm lại (chủ quán chọn A). Bài thử 70 ca, 50 đột biến bị bắt hết, bộ kiểm 181/0, soát độc lập 4 lần + soát bảo mật ĐẠT.

```
VIỆC:        HAN-CHO-1 — không lời gọi nào được chờ mãi (máy chủ → Turso, quầy → máy chủ)
ĐÃ SỬA:      server/database.js:1597-1633 — HAN_KHO (đọc 10 s/lần, 18 s cả câu · ghi 15 s · khởi động 120 s · thêm HTTP 5 s), dangKhoiDong,
               hanGhi, loiCham (503 KHO_QUA_HAN), coHan (Promise.race + đếm "đang chờ k câu" theo lời gọi gốc), fetchKho (AbortController — huỷ
               HTTP thật), taoKetNoi (createClient + fetchKho, dùng ở :31 initDatabase và :1733 thayKetNoiNeuBan), bocGiaoDich (execute / commit /
               rollback có hạn; quá hạn → tx.close()), lối db; query() :1639-1672 hạn mặc định cho câu đọc, ghi quá hạn → KHO_MAT_KET_NOI "chưa biết đã ghi"
             client/src/utils/api.js:90-123 — LOI_QUA_HAN (đọc "thử lại" / ghi "chưa biết đã ghi"), laLoiGhi (method ≠ GET), HAN_QUAY (20 s · 60 s
               tải lên / luồng dài · 5 phút sao lưu), goiFetch (một fetch duy nhất, hạn phủ cả lúc đọc thân, nối tín hiệu huỷ riêng), fetchCoHan
             client/src/components/ThuLai.jsx (mới, 12 dòng) — "Máy chủ chậm — Thử lại"; gắn ở CapHang.jsx:74, DoiQua.jsx:115, Kho/XemPhieu.jsx:60,
               InvoiceSettings.jsx:798, Settings.jsx:888 + :1633
             16 chỗ fetch trần → fetchCoHan (Orders, Customers, InvoicePrint, InvoiceSettings, Settings…); BanHang/tinh.js:413 QUA_HAN / KHO_QUA_HAN = chưa biết
             kiem_tra_truoc_khi_giao.js:223 NGUONG_FETCH 19 → 3; :243-271 phép C2 (một fetch trong goiFetch; ketNoi chỉ qua lối db; getDb( ngoài
               database.js); :552 chayBaiThat('cong_cu/thu_HANCHO1.js')
             client/dist build lại
BÀI THỬ:     cong_cu/thu_HANCHO1.js 70 ca. Gốc 5a632540 → ĐỎ 42 ca (S1–S9c, R1–R2, Q1–Q4, QG0–QG4, KQ4–KQ7, T1, M1–M5 cả treo lẫn 503, K7);
             15 ca xanh trên gốc là ca "luồng hợp lệ phải KHÔNG bị chặn" (K1–K6, K8a–K8b, KQ1–KQ3, T1b). Sau vá → XANH 70/0 (bang_chung_do.txt).
             viec/HAN-CHO-1/dot_bien.py 50/50 BẮT, đối chứng 70/0. npm test -- --day-du: PASS 181 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước).
ĐÃ RÀ K4:    grep "createClient(" server → 1 chỗ (taoKetNoi, dùng 2 nơi); "ketNoi\.(execute|transaction|batch|executeMultiple|migrate|sync)" ngoài lối db → 0 (C2);
             "getDb(" ngoài database.js → 0 (C2); "fetch(" trong client/src ngoài api.js → 3 (logo — để LOGO-TAI-1, bánh cóc 3); 16 chỗ fetch cũ → fetchCoHan;
             method ghi quầy dùng POST / PUT / DELETE (không PATCH) → QG1–QG4; "Đang tải" chờ mãi → 6 chỗ gắn ThuLai (12 màn nhóm c để sau theo Q5)
CHƯA KIỂM:   - Turso THẬT: thời gian luồng dài, khoá ghi có nhả sau tx.close() + huỷ HTTP, trường hợp wss:// (bài thử dùng libsql file + giả lập HTTP)
             - Treo lúc MỞ giao dịch (đã có nhánh đóng muộn, chưa ca riêng)
             - Gỡ bộ nghe abort (Node không đếm được bộ nghe)
             - Chỗ "Đang tải SP" thứ hai (modal gói, Settings.jsx:888) chưa vẽ riêng — cùng taiSP / loiSP với chỗ đã vẽ
             - Cửa /backup/tu-dong không ca riêng: gọi cùng dungTepSaoLuu với /export-all (K8a)
             - thu_gia_lap A2 "data/ không đổi" đỏ 2/3 lượt npm test cả bộ, nguyên nhân chưa tìm ra (xem Vòng sửa 4)
             - Màn thật trên điện thoại chưa thử tay
GIT:         c092ffac HAN-CHO-1: soát lần 4, vòng sửa 4 (chat soát thay), soát bảo mật ĐẠT, bằng chứng 15/42 · 70/0
             ed014bc3 HAN-CHO-1 vòng sửa 4: bài thử dọn thư mục tạm khi thoát
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 5 · BỎ 2 — chi tiết ở ## Bài học
```

Thử tay trên điện thoại (chủ quán): 1) mở Cài đặt › Giờ vàng khi mạng yếu — không còn "Đang tải..." mãi, sau ~20 s hiện "Máy chủ chậm — Thử lại", bấm
Thử lại tải lại; 2) Cài đặt hoá đơn mở bình thường; 3) nạp ví một lần bình thường — số dư đúng, chỉ một lần nạp.

### Nghiệm thu (đếm từng mục)
- A1 CÓ — kho có hạn: S1, S1c, S2, S2b, S3 ×2, S3r, S4, S5, S6, S8, S8b, S9, S9b, S9c, R1, R2 (đỏ gốc, xanh HEAD); đột biến BV-DOC-HAN-MAC-DINH, BV-GHI-HAN, BV-TX-HAN, BV-COMMIT-HAN, BV-ROLLBACK-HAN, BV-HTTP-*, BV-KHOI-DONG… BẮT.
- A2 CÓ — quầy có hạn: Q1–Q4, QG0–QG4, KQ1–KQ7; NGUONG_FETCH = 3; BV-QUAY, BV-FETCHCOHAN-DOC-THAN, VS-GHI-CHI-THEO-THAN, VS-GHI-CHI-POST BẮT.
- A3 CÓ — "Máy chủ chậm — Thử lại": M1 CapHang, M2 DoiQua, M3 InvoiceSettings, M4 Settings Giờ vàng, M5 XemPhieu — vẽ thật, cả treo lẫn 503; VS-THU-LAI-* BẮT.
- A4 BỎ — theo Q1 (logo do LOGO-TAI-1 làm).
- A5 CÓ — (a) C2 kiem_tra_truoc_khi_giao.js:243-271; (b) bánh cóc NGUONG_FETCH = 3; (c) bài thử chạy trong npm test (:552) + 50 đột biến.
- A6 CÓ — luồng dài phải KHÔNG bị chặn: K1 sao lưu theo trang, K2 khôi phục một giao dịch, K3 khởi động chậm, K5 ảnh 200 KB, K6 hai quầy cùng ghi, K8a /export-all (= hàm của /tu-dong), K8b /restore, KQ2–KQ7 (tải lên, báo cáo, Ahamove, QR); đối soát tháng: thu_DOISOATNHANH xanh trong npm test. npm test --day-du 181/0 · /ra-soat 4 lần (lần cuối chat soát thay) · /soat-bao-mat ĐẠT · cong.js ĐẠT (dòng dưới) · build dist.
- A7 CÓ — đề xuất K9 ở ke_hoach.md mục 11 (tên hàm đã sửa theo code thật).

## Bài học
**KHOÁ**
1. Bài thử mới `cong_cu/thu_<MÃ>.js` phải có dòng `chayBaiThat` trong `kiem_tra_truoc_khi_giao.js` (soát lần 4 bắt: "có bài + đột biến" chưa phải
   "khoá vĩnh viễn"). Ngoài Phạm vi việc này → đề xuất phép kiểm: mỗi `cong_cu/thu_*.js` mà nhánh THÊM phải xuất hiện trong một dòng `chayBaiThat`,
   hoặc phiếu ghi lý do; ca đỏ: nhánh thêm bài mà không đăng ký.
2. Luật "theo method" (lời ghi quá hạn) có ca cho TỪNG method ghi quầy dùng — QG1 POST, QG3 DELETE không thân, QG4 PUT — đã làm trong bài thử.
3. Luồng dài phải KHÔNG bị chặn theo ROUTE THẬT (K8a/K8b) + đột biến "một mốc cho cả yêu cầu / cả giao dịch" — đã làm.
**NGUYÊN TẮC**
1. K9 (đề xuất, chat ghi vào KHUON_LOI.md): ke_hoach.md mục 11 — "lời gọi không có hạn chờ"; hạn đặt ở cửa duy nhất (taoKetNoi + lối db / goiFetch).
2. K3: đột biến VS là cách vá sai người ta hay viết thật, không chọn vừa khít dữ liệu của một ca (soát lần 3: `body.length > 2`).
3. K3: đồng hồ rút phải rút ĐỀU mọi hẹn giờ (soát lần 1 — rút lệch đảo thứ tự hai hạn chồng nhau làm ca xanh oan).
4. K4: hạn mặc định đặt ở cửa quầy đổi hành vi MỌI đường ghi — rà lời báo của từng loại method ngay khi đặt hạn (soát lần 2 bắt nạp ví mời "thử lại").
5. K1: tên ca / tên hàm trong kế hoạch và câu khuôn lỗi đề xuất phải grep trên HEAD (K7 kế hoạch ≠ K7 bài thử; `bocHan` không có trong code).
**BỎ**
1. Neo đột biến còn chuỗi cũ sau khi đổi dòng (VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI HỎNG) — dot_bien.py đã báo HỎNG đúng, sửa neo là xong.
2. Đặt số mong đợi cứng 3 câu ở S8b (thật là 2 vì câu xác thực) — một lần, đã đổi sang đếm `soGui` câu treo.
Người gác chặn trong việc: `$D` làm đích ghi, heredoc nối lệnh khác, chạy script có cụm bí mật khi chưa commit, `| sed` ghi file, `cd /tmp`, `find -exec`,
`ps e`, `until` — đều làm theo hướng dẫn, không lách.

## Cổng
`node tu_chay/cong.js chay . 174d1320 HEAD viec/HAN-CHO-1` (mốc = commit main đã ghép ở 806925d6 — như ANH-MON-1/2, DANG-NHAP-2; cây sạch, HEAD c092ffac):
✓ CỔNG CHẠY ĐẠT
Mốc theo lệnh skill (`2c017892^`) đỏ 18 dòng, đều `✗ [A16] … thiếu dòng "SỐ CA cong_cu/<bài>"` của bài việc khác vào nhánh qua ghép main
(thu_DOISOAT1, thu_GIAOMA1, thu_GIAOTOADO1, thu_HOPDONG_KH, thu_HUONGDANPHA1, thu_KHMUA2, thu_KHOGON2, thu_LOGOCHO1, thu_NDAPI1, thu_P17, thu_PHACHEGON1,
thu_QUATANG1, thu_QUET2, thu_QUET2b, thu_TRAM2MAY1, thu_TRAMKHOA1, thu_VIQUA2, tu_thu/thu_tu_thu) — không phải bài của việc này.

HEAD ĐÃ KIỂM: c092ffac


## Làm tiếp 07.12.2026 — gỡ xung đột ghép main 4304155b (chat POS bàn 48 ghép = 4e689012)
Bước 1: nhánh viec/HAN-CHO-1, cây sạch · HEAD 4e689012 · FETCH_HEAD 4e689012 — bằng nhau, không kéo. Kho nông → `git fetch -q --unshallow` (bộ kiểm đọc lịch sử:
BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 đỏ oan khi nông — như 05.12). `git log --oneline -3`:
  - 4e689012 Ghep main 4304155b vao viec/HAN-CHO-1 — con xung dot, may go: client/src/pages/InvoiceSettings.jsx client/src/pages/Orders.jsx client/src/pages/Settings.jsx client/src/utils/api.js kiem_tra_truoc_khi_giao.js server/database.js (+ client/dist: build lai)
  - 4304155b Merge pull request #179 from pos-tuquyduong/viec/LAM-MOI-1
  - bad7c810 LAM-MOI-1: chat ban 48 — HEAD DA KIEM b3582709

### Gỡ theo luật "một quy tắc — một hàm" (chủ quán / chat dặn: cơ chế hạn kho của MAIN là gốc duy nhất)
| File | Cách gỡ |
|---|---|
| server/database.js | Lấy NGUYÊN bản main (KHO-CHAM-1 fetchKho / coHan huỷ thật / chayKho + DON-DEP-1 themCotNeuThieu). BỎ toàn bộ phần máy chủ của việc: lối `db` bọc `ketNoi`, `bocGiaoDich` (tx.close), `dangKhoiDong` + hạn khởi động, `LOI_KHO.cham` + 503 `KHO_QUA_HAN`, `fetchKho` bản node-fetch, đếm "đang chờ" ở coHan. `git diff 4304155b HEAD -- server` = rỗng |
| client/src/utils/api.js | Giữ `goiFetch` có hạn mặc định của việc (20 s · 60 s · 5 phút). `upload(…, { han })` của LOGO-TAI-1 đi `goiFetch` với `han \|\| HAN_QUAY.DAI_MS` (một bộ hẹn giờ — LOGOTAI1 "2 hẹn giờ 20000" giữ đúng). `taiTep` (ANH-TAI-1) đổi sang `goiFetch(duong, {}, HAN_TAI_BYTE_MS, …)` — hạn phủ cả lúc đọc thân, lời QUA_HAN như main. `giaoHangApi`: giữ `DAI` của việc + `trangThai` của main |
| Settings.jsx · InvoiceSettings.jsx · Orders.jsx | Chỉ xung đột dòng import: gộp tên hai bên (Orders: khuôn DON-GOP-1 của main + `fetchCoHan`; bỏ `productsApi` không còn dùng). InvoiceSettings: `fetchCoHan` + `logoApi` / `taiLogo` của LOGO-TAI-1 |
| ThuLai.jsx · BanHang/tinh.js | Bỏ mã `KHO_QUA_HAN` (máy chủ main không trả mã này nữa — code chết). Quầy quá hạn `QUA_HAN` giữ nguyên hành vi đã duyệt (Q2 / chọn A) |
| kiem_tra_truoc_khi_giao.js | `NGUONG_FETCH` 17 (main) / 3 (việc) → **1** (đếm thật: còn `logoCache.js`). C2 phía máy chủ VIẾT LẠI trỏ vào lối có hạn của main: createClient chỉ trong `taoKetNoi` (fetch: fetchKho); `fetchKho` luôn gửi tín hiệu (`tin` hoặc `AbortSignal.timeout`); `coHan` huỷ (`huy.abort()`, `tinHieuKho.run`); mọi execute / commit trong query, run, beginTransaction qua `chayKho`. C2 phía quầy giữ |
| client/dist | build lại |

### Bài thử theo cơ chế main
- `cong_cu/thu_HANCHO1.js`: BỎ ca máy chủ trùng `thu_KHOCHAM1.js` / gắn với code đã bỏ (S1–S5, S1c, S3r, S6, S8, S8b, S9–S9c, R1, R2). THÊM ca C2 chạy NGUYÊN khối C2 của bộ kiểm trên cây
  đang thử (một quy tắc một chỗ — đột biến database.js của main phải làm nó đỏ). K3 đổi: câu khởi động chậm 0,6 × hạn mỗi câu (main không còn hạn khởi động riêng).
  Ca màn "máy chủ trả 503" nay là `KHO_MAT_KET_NOI` lời "Mất kết nối máy chủ — thử lại sau vài giây" (màn hiện lời máy chủ + nút Thử lại). T1 bỏ `KHO_QUA_HAN`.
  Gốc main 4304155b **14 đạt · 26 hỏng** → HEAD **54 · 0** (SỐ CA 70 → 54).
- Bài cũ của main bị bản vá chặn (bản gốc chạy trên code mới ĐỎ — sửa thường, không thuộc "Bài thử cũ sửa"):
  - `cong_cu/thu_LOGOTAI1.js` E1: "InvoiceSettings còn đúng 2 fetch( trần" → "hết fetch( trần" (loadAll / saveConfig đi fetchCoHan). Gốc 88 · 1 → HEAD 89 · 0 (SỐ CA 89).
  - `cong_cu/thu_QUYENRA1.js`: bản giả `utils/api` thêm `fetchCoHan` (ghi đường, chuyển sang fetch giả) + `HAN_QUAY`; fetch giả trả `Response` thật; THÊM V2c (màn Sao lưu
    đọc /backup/info qua fetchCoHan). Gốc 76 · 1 → HEAD 77 · 0 (SỐ CA 77).
- `thu_KHOCHAM1.js` (main) không đổi — chạy trong npm test.

### Chỗ vá → đột biến (`viec/HAN-CHO-1/dot_bien.py`, **36/36 BẮT**, đối chứng 54/0)
Bỏ 21 đột biến nhắm code máy chủ cũ của việc (đã bỏ) và BV-TINH-KHO-QUA-HAN, BV-HTTP-CLIENT, VS-DOC-HAN-CA-YEU-CAU, VS-TX-HAN-CA-GIAO-DICH. BV-UPLOAD-HAN, BV-TINH-QUA-HAN đổi neo.
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| C2 phía máy chủ (lối có hạn của main) | BV-C2-FETCHKHO-KHONG-HAN · BV-C2-CLIENT-KHONG-FETCHKHO · VS-C2-COHAN-KHONG-HUY · BV-C2-QUERY-KHONG-HAN · BV-C2-RUN-KHONG-HAN · VS-C2-COMMIT-KHONG-HAN · VS-C2-CAU-DAU-GIAO-DICH-KHONG-HAN | C2 database.js |
| C2 phía quầy (một fetch) | VS-C2-FETCH-TRAN-API | C2 api.js |
| api.js `goiFetch` / `fetchCoHan` / hạn dài | BV-QUAY · VS-QUAY-CHI-DAU · VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI · VS-QUAY-BO-TIN-HIEU-RIENG · BV-GHI-QUA-HAN-LOI-THU-LAI · VS-DOC-CUNG-LOI-GHI · VS-GHI-CHI-THEO-THAN · VS-GHI-CHI-POST · BV-FETCHCOHAN-DOC-THAN · VS-TAI-LEN-HAN-NGAN · VS-FETCHCOHAN-TEP-HAN-NGAN · BV-HAN-DAI-LUONG-DAI · BV-UPLOAD-HAN · BV-DOWNLOAD-HAN | Q1 · Q3 · Q1 · KQ6 · QG1 · QG0 · QG3 · QG3 · Q3b · KQ2 · KQ7 · KQ3 · Q2 · Q2b |
| tinh.js quá hạn = chưa biết | BV-TINH-QUA-HAN | T1 |
| ThuLai + 5 màn | VS-THU-LAI-KHONG-CHAM · VS-THU-LAI-NULL · VS-THU-LAI-NUT-CHET · BV-CAPHANG · BV-DOIQUA · BV-INVOICE · BV-INVOICE-FETCH · VS-INVOICE-503-MAT-MA · BV-SETTINGS-503-LANG-IM · BV-KHOI-PHUC-HAN · BV-XEM-TRUOC-KHOI-PHUC-HAN · BV-SETTINGS-SP · BV-XEMPHIEU-ANH | M1 · M1 · M1 · M1 · M2 · M3 · M3 · M3 503 · M4 503 · K7 · K7 · M4 · M5 |

Tên đột biến (đủ 36): BV-C2-FETCHKHO-KHONG-HAN, BV-C2-CLIENT-KHONG-FETCHKHO, VS-C2-COHAN-KHONG-HUY, BV-C2-QUERY-KHONG-HAN, BV-C2-RUN-KHONG-HAN, VS-C2-COMMIT-KHONG-HAN,
VS-C2-CAU-DAU-GIAO-DICH-KHONG-HAN, VS-C2-FETCH-TRAN-API, BV-QUAY, VS-QUAY-CHI-DAU, VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI, VS-QUAY-BO-TIN-HIEU-RIENG, BV-GHI-QUA-HAN-LOI-THU-LAI,
VS-DOC-CUNG-LOI-GHI, VS-GHI-CHI-THEO-THAN, VS-GHI-CHI-POST, BV-FETCHCOHAN-DOC-THAN, VS-TAI-LEN-HAN-NGAN, VS-FETCHCOHAN-TEP-HAN-NGAN, BV-HAN-DAI-LUONG-DAI, BV-UPLOAD-HAN,
BV-DOWNLOAD-HAN, BV-TINH-QUA-HAN, VS-THU-LAI-KHONG-CHAM, VS-THU-LAI-NULL, VS-THU-LAI-NUT-CHET, BV-CAPHANG, BV-DOIQUA, BV-INVOICE, BV-INVOICE-FETCH, VS-INVOICE-503-MAT-MA,
BV-SETTINGS-503-LANG-IM, BV-KHOI-PHUC-HAN, BV-XEM-TRUOC-KHOI-PHUC-HAN, BV-SETTINGS-SP, BV-XEMPHIEU-ANH.

### Phát hiện (đợt ghép main)
- **Hằng số hạn hai bên khác → dùng số của main** (chat dặn): việc này có đọc 10 s/lần · 18 s cả câu · ghi 15 s · khởi động 120 s · thêm HTTP 5 s; main (KHO-CHAM-1) có
  `HAN_KHO = { doc: 9000, ghi: 15000 }` (đọc lại 1 lần → cả câu ≤ 18,2 s), KHÔNG có hạn khởi động riêng. Hệ quả: chủ quán đã duyệt "khởi động 120 s" (Q3 06.12) nay không còn —
  một bước nâng cấp lúc khởi động có câu ghi > 15 s hoặc câu đọc > 9 s (×2) trên Turso sẽ hỏng bước đó (`nangCapHong` → đường kho 503, quầy vẫn mở). Cần thì bước nặng
  truyền `han` riêng cho `query` (đã có tham số) — việc sau, ngoài Phạm vi đợt gỡ.
- Kho quá hạn tới quầy nay là 503 `KHO_MAT_KET_NOI` lời "Mất kết nối máy chủ — thử lại sau vài giây" (đọc) / "… chưa biết đã ghi chưa…" (ghi) — không còn lời riêng
  "Kho dữ liệu trả lời quá lâu" / mã `KHO_QUA_HAN` của việc. Màn "Thử lại" hiện lời máy chủ (quầy tự quá hạn mới hiện "Máy chủ chậm").
- Giao dịch quá hạn: main không `tx.close()` như bản của việc — dựa vào huỷ fetch thật (hrana đóng luồng, thu_KHOCHAM1 T12). Kho file (Replit) chỉ thôi chờ.
- `api.upload` không truyền `han` (syncApi.import): main = không hạn; nay 60 s (`HAN_QUAY.DAI_MS`, Q3 "tải lên 60 s"). Tệp nhập rất lớn > 60 s sẽ báo QUA_HAN "chưa biết đã
  ghi" — chưa đo trên Turso thật.
- Không chạy lại `/soat-bao-mat`: đợt này chỉ BỚT code máy chủ (về đúng bản main) và gộp nhập; phần quầy là tập con đã soát 06.12 (+ `taiTep` / `upload` đổi lối hẹn giờ).

### Kiểm (07.12.2026)
- `npm test -- --day-du`: **PASS 197 · FAIL 0 · CẢNH BÁO 1** (`packages.js:196` có từ trước). Trong đó: `fetch trần ngoài api.js = 1` · C2 api.js ĐẠT · C2 database.js ĐẠT ·
  thu_HANCHO1 xanh (24,4 s) · thu_KHOCHAM1 xanh (19,3 s) · thu_LOGOTAI1 xanh · thu_QUYENRA1 xanh. Lượt đầu (trước khi sửa hai bài cũ + unshallow) đỏ 5 bài — đã ghi ở trên.
- `python3 viec/HAN-CHO-1/dot_bien.py`: ĐỐI CHỨNG 54 · 0 · **36/36 BẮT** · SỐNG 0 · LẠC 0 · HỎNG 0.
- Máy mây khởi động lại giữa lượt npm test đầu (mất kết quả) — chạy lại từ đầu, kết quả trên là lượt chạy lại.

### Cổng
`node tu_chay/cong.js chay . 4304155b HEAD viec/HAN-CHO-1` (cây sạch, HEAD 8e608424):
· CẢNH BÁO A16: `cong_cu/thu_HANCHO1.js` chạy trên gốc in 40 ca ≠ 54 ca ở head — (bằng chứng đỏ đã giải thích: trên gốc ca màn dừng ở ca đầu, KQ4–KQ7 gộp, C2 một dòng)
✓ CỔNG CHẠY ĐẠT

### Báo cáo 7 mục (đợt ghép main)
```
VIỆC:        HAN-CHO-1 — gỡ xung đột ghép main 4304155b (KHO-CHAM-1, DON-DEP-1, LOGO-TAI-1, DON-GOP-1, QUYEN-RA-1…)
ĐÃ SỬA:      server/database.js = NGUYÊN bản main (bỏ toàn bộ phần máy chủ trùng việc của HAN-CHO-1; git diff 4304155b HEAD -- server rỗng)
             client/src/utils/api.js — upload theo goiFetch (han || HAN_QUAY.DAI_MS); taiTep qua goiFetch (HAN_TAI_BYTE_MS); giaoHangApi DAI + trangThai
             Settings.jsx · InvoiceSettings.jsx · Orders.jsx — gộp import hai bên; ThuLai.jsx · BanHang/tinh.js — bỏ mã KHO_QUA_HAN (máy chủ không còn trả)
             kiem_tra_truoc_khi_giao.js — NGUONG_FETCH → 1; C2 phía máy chủ viết lại trỏ vào lối có hạn của main (taoKetNoi/fetchKho/coHan/chayKho)
             client/dist build lại
BÀI THỬ:     thu_HANCHO1.js gốc main 14 đạt · 26 hỏng → HEAD 54 · 0 (SỐ CA 70 → 54); thu_LOGOTAI1.js E1 gốc 88 · 1 → 89 · 0; thu_QUYENRA1.js V2c gốc 76 · 1 → 77 · 0
             (bản gốc của hai bài main chạy trên code mới ĐỎ → sửa thường). dot_bien.py 36/36 BẮT. npm test --day-du 197/0. Cổng ĐẠT.
ĐÃ RÀ K4:    git grep "KHO_QUA_HAN|HAN_KHO.DOC_MS|LOI_KHO.cham|dangKhoiDong|bocGiaoDich|ketNoi." ngoài viec/ → chỉ còn của main (database.js, doiSoat.js, thu_DOISOATNHANH);
             "goiFetch(" trong api.js → mọi chỗ 4 đối số (taiTep 2 đối số của main đã đổi — thiếu hạn sẽ huỷ ngay); "fetch(" trần client/src → 1 (logoCache.js);
             "upload(" / "{ han }" của main → logoApi + syncApi; dấu xung đột còn lại (git grep ^<<<<<<<) → 0
CHƯA KIỂM:   - Turso THẬT: thời gian luồng dài dưới hạn main (đọc 9 s/lần, ghi 15 s), bước nâng cấp nặng lúc khởi động (không còn hạn 120 s)
             - Nhập dữ liệu lớn (syncApi.import) nay có hạn 60 s — chưa đo
             - Không chạy lại /ra-soat, /soat-bao-mat cho đợt gộp (phần máy chủ về đúng main; phần quầy là tập con đã soát 06.12)
             - Màn thật trên điện thoại chưa thử tay
GIT:         8e608424 HAN-CHO-1: trang thai — go xung dot ghep main 4304155b, bai thu + dot bien theo co che main, phat hien hang so han
             e8f75da5 HAN-CHO-1: bang chung do — LOGOTAI1 89, QUYENRA1 77
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ### Bài học (đợt ghép main)
```
Thử tay trên điện thoại (chủ quán): 1) Cài đặt › Hoá đơn mở bình thường, đổi logo được; 2) Cài đặt › Sao lưu hiện danh sách bảng; 3) Đơn hàng mở danh sách bình thường.

### Bài học (đợt ghép main)
**KHOÁ**
1. Bài thử chạy NGUYÊN khối phép khoá của bộ kiểm (ca C2) thay vì chép lại luật — đột biến database.js của main bị bắt qua đúng một chỗ luật. Đã làm.
**NGUYÊN TẮC**
1. K4 (ghép): đổi chữ ký hàm dùng chung (`goiFetch(url, options, han, doc)`) → mọi chỗ gọi MỚI từ nhánh kia là chỗ vá riêng; `taiTep` của main gọi 2 đối số — để nguyên
   thì hạn `undefined` = huỷ ngay, không xung đột nào báo. grep chỗ gọi sau mỗi lần ghép.
2. K6: bài thử dựng bản giả cả module (`utils/api` của QUYENRA1) sẽ gãy khi module thêm tên mới — tên lạ rơi vào Proxy rỗng, lỗi lộ ở màn khác. Khi thêm tên xuất mới,
   grep bài thử có `'utils/api':` giả.
**BỎ**
1. Máy mây khởi động lại giữa lượt npm test — chạy lại là xong.
Người gác chặn trong đợt: `git checkout <sha> -- file` [GIT-CHECKOUT] → dùng `git show sha:file >`; `sed -i`; `for` / `until`; biến làm đích ghi; `git reset`; chạy
bài có cụm bí mật trước khi commit; chạy script nối sau lệnh khác — đều làm theo hướng dẫn.

HEAD ĐÃ KIỂM: 8e608424

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 006319a5
