# DANH-GIA-1 — kế hoạch

Việc thường, phiếu ghi "Không chờ duyệt" → làm thẳng tới hết. Số dòng / tên file dưới đây là KẾ HOẠCH; số dòng code thật đọc lúc làm (K1).

## Đã đọc (lượt này)
- `server/routes/kh/index.js`: cửa đứng sau `router.use(xacThucKhach)` lấy khách từ `req.khach`; mẫu "GET-ghi" có sẵn ở `GET /toi` (đổi mã QR một lần, câu ghi có điều kiện).
- `server/routes/kh/quay.js`: route nhân viên gắn `/api/pos/kh` (`authenticate`) — chỗ đặt nhật ký lời mời cho quầy.
- `server/routes/settings.js` `PUT /`: mỗi nhóm khoá một đoạn kiểm, sai một khoá thì không ghi khoá nào; khoá `kho_*` đã có mẫu "chỉ chủ quán" (403 `CHI_CHU_QUAN`).
- `server/database.js:203-233` + `routes/refunds.js:166` + `routes/orders.js:1752`: đơn có `status` `completed` / `cancelled` / `refunded`, `payment_status` mặc định `paid`.
- `server/nang_cap/chay.js` + bước 044 / 045: khuôn bước nâng cấp (chỉ THÊM, lặp lại được).
- `cong_cu/thu_HOPDONG_KH.js`: bài thử hợp đồng gọi MỌI cửa trong khối máy đọc và đòi 200 + đủ trường `tra` → cửa mới phải có dữ liệu mẫu ở đó.
- `cong_cu/thu_GONMENU2.js:122` khoá số nút Quản lý `[3,4,2,8]` → thêm nút thì bài này đỏ (xem "Bài thử cũ phải đổi").

## Quyết định thiết kế (mỗi cái có phương án A / B)

### 1. Lời mời tạo lúc nào?
- **A (chọn)** — tạo LƯỜI khi App đọc `GET /api/kh/danh-gia`: tìm đơn hoàn tất đã quá N giờ của chính khách, nếu chưa mời trong N ngày thì INSERT một dòng (câu ghi có `WHERE NOT EXISTS`, kiểm `changes`). ~70 dòng, một file `server/utils/danhGia.js`, không đụng `orders.js` (ngoài Phạm vi, đường tiền).
- B — bấm giờ / móc vào lúc đơn hoàn tất: cần timer (Render free ngủ khi idle — CLAUDE.md §8) hoặc sửa `orders.js` (ngoài Phạm vi). Loại.
- Hệ quả: "mời lúc" = lần đầu App đọc sau khi đơn quá N giờ. Gửi thông báo đẩy cần máy quét → để THONG-BAO-1 (phiếu: "chưa gộp → chỉ thẻ trong App"). Không viết code đẩy chết.

### 2. Cửa `/api/kh`: có id hay không?
- **A (chọn)** — 3 cửa KHÔNG có id: `GET /danh-gia`, `POST /danh-gia/mo`, `POST /danh-gia/da-danh-gia`; "lời mời của khách" luôn lấy từ token (một khách tối đa một lời mời còn hiệu lực). Không có chỗ nào khách A nêu được lời mời của B — id / SĐT trong thân hoặc query bị bỏ qua (LUAT §4). Ít dòng hơn B, và `thu_HOPDONG_KH.js` chỉ thay `:ma` bằng mã đơn.
- B — `/danh-gia/:id/...` + so khách: thêm nhánh 404 / 403, thêm mã lỗi, `:ma` đụng chỗ thay mã đơn của bài hợp đồng.
- "A↔B 403" của phiếu A7 → với thiết kế A là: mọi cách A nhắm vào B (thân `{ sdt, id, khach_id }`, query) đều KHÔNG đổi dòng của B; B không có lời mời mà gọi `mo` → 404 `KHONG_TIM_THAY` (hợp đồng đã ghi: dữ liệu khách khác → 404 như không có). Ghi ở Phát hiện.
- Khi TẮT: GET → `{ success: true, moi: null }` (App không phải xử lý lỗi, "không có gì"); hai POST → 404 `KHONG_TIM_THAY`. Không mã lỗi mới.

### 3. Cài đặt
- **A (chọn)** — 5 khoá `pos_settings`: `danh_gia_bat` (0/1) · `danh_gia_link` · `danh_gia_sau_gio` (1–168, mặc định 2) · `danh_gia_cach_ngay` (1–365, mặc định 90) · `danh_gia_cau_moi` (≤ 200 ký tự; trống = câu mặc định hằng số có tên). Kiểm trong `danhGia.js` (`kiemCaiDat`), gọi từ `settings.js`; chỉ chủ quán ghi (403 `CHI_CHU_QUAN` như `kho_*`).
- B — bảng cài đặt riêng: thêm một bảng + cửa, không có lợi. Loại.
- Link: chỉ `https://g.page/<đường>` hoặc `https://search.google.com/local/writereview…`; kiểm bằng `new URL` (host đúng bằng, không userinfo / cổng, không khoảng trắng, ≤ 300 ký tự) — không dò chuỗi (ca nằm GIỮA: `https://evil.com/?u=https://g.page/x`, `g.page.evil.com`, `http://`).
- Bật khi link trống / sai → 400 `CAI_DAT_KHONG_HOP_LE` (kiểm trên giá trị GỘP kho + yêu cầu, nên xoá link khi đang bật cũng bị chặn).

### 4. Dữ liệu — bước 063
`pos_danh_gia_moi (id, khach_id, don_id UNIQUE, moi_luc, mo_luc, da_danh_gia_luc)` + chỉ mục theo `khach_id`. Chỉ THÊM, chạy lặp được. Thêm vào danh sách bảng sao lưu của `routes/backup.js` (phép chốt "đủ bảng" của thu_SAOLUU2).

### 5. Luật mời (một chỗ — `danhGia.js`)
- Chỉ khi BẬT + link hợp lệ.
- Đơn đủ điều kiện: của chính SĐT khách, `status = 'completed'`, `payment_status = 'paid'`, `created_at <= bây giờ − N giờ`, không quá `cach_ngay` ngày, chưa có lời mời. Lấy đơn mới nhất.
- Mời mới chỉ khi khách KHÔNG có lời mời nào mà (mời trong `cach_ngay` ngày qua) HOẶC (đã mở link) HOẶC (đã bấm "đã đánh giá") — một câu `INSERT … SELECT … WHERE NOT EXISTS` (chống hai lượt đọc cùng lúc).
- Thẻ hiện khi: lời mời trong `cach_ngay` ngày, chưa "đã đánh giá", đơn VẪN `completed` (đơn huỷ / hoàn sau đó → ẩn). Mở link KHÔNG ẩn thẻ (Google không báo đã đánh giá — ý thêm chủ quán).
- Lựa chọn an toàn (LUAT §6.6, không dừng hỏi): "đã mở link thì không mời lại" hiểu là KHÔNG BAO GIỜ mời lại sau khi đã mở / đã bấm — kể cả quá 90 ngày. Đơn chỉ nạp tiền / mua thẻ vẫn tính "đơn hoàn tất" (phiếu không loại) → Phát hiện.

### 6. Quầy
- **A (chọn)** — một thẻ Cài đặt `danhGia` (file `client/src/pages/CaiDat/DanhGiaGoogle.jsx`, khuôn `GioHoatDong.jsx`: `api.get('/settings')`, `api.put('/settings')`, `ThanhLuu`, `LoiO`), quyền `chi_chu_quan`, nút ở Quản lý › Cài đặt quán; công tắc vô hiệu khi ô link trống; bảng nhật ký lấy `GET /api/pos/kh/danh-gia/nhat-ky` (chỉ chủ quán, 100 dòng mới nhất). Không dùng `fetch` trần; `api.js` không đổi (đã có `get` / `put`).
- B — làm trang riêng + route riêng trong `App.jsx`: thêm file ngoài Phạm vi. Loại.

## Số dòng ước lượng (ngân sách ~180 code + ~250 thử)
`danhGia.js` ~85 · `063_danh_gia.js` ~15 · `settings.js` ~8 · `kh/index.js` ~22 · `kh/quay.js` ~10 · `backup.js` 1 · `DanhGiaGoogle.jsx` ~90 (giao diện — vượt ngân sách "code" nếu tính cả; báo ở cuối) · `menu.js` / `theCaiDat.js` / `Settings.jsx` ~6 · hợp đồng + nhật ký ~25 chữ · bài thử ~250.

## Ca thử ↔ Nghiệm thu (`cong_cu/thu_DANHGIA1.js`, đỏ trên gốc)
| Nghiệm thu | Ca |
|---|---|
| A1 | link trống không bật được · xoá link khi đang bật · link lạ → 400 (http, host khác, `g.page.evil.com`, link giữa chuỗi, userinfo, `g.page` không đường) · link `g.page` và `writereview` HỢP LỆ → 200 (K5) · sau_gio / cach_ngay sai + biên (0, 1, 168, 169 · 0, 1, 365, 366) · mặc định 2 / 90 khoá bằng ca KHÔNG truyền · nhân viên (manager) sửa `danh_gia_*` → 403 · màn `DanhGiaGoogle.jsx` dựng thật: công tắc khoá khi link trống |
| A2 | tắt: GET → `moi: null`, không ghi bảng dù có đơn đủ điều kiện; hai POST → 404; `/toi`, `/don`, `/don/:ma` không chữ "đánh giá" / "danh_gia"; tắt lại sau khi bật → ẩn |
| A3 | ngay TRƯỚC N giờ không mời / ngay SAU N giờ có mời · đơn huỷ · đơn hoàn · đơn chưa thu · đơn khách khác · đơn không SĐT → không mời · mời lại: trong 90 ngày không (ngay trước / sau mốc 90) · đã mở link không mời lại (cả sau 90 ngày) · chưa mở sau 90 ngày → mời lại (K5) · thẻ còn sau khi mở link · "đã đánh giá" ẩn thẻ và không mời lại · đơn huỷ SAU khi mời → ẩn · 8 lượt đọc song song → đúng 1 dòng |
| A4 | nhật ký quầy: chủ quán 200 có đủ cột khách / mời lúc / mở / đã đánh giá; nhân viên 403; không token 401 · `mo` ghi giờ lần ĐẦU (lần 2 không đổi) · `da-danh-gia` ghi giờ · khách A nhắm khách B qua thân / query → dòng B không đổi |
| A5 | câu mời trống → câu mặc định; có → đúng câu đã cài; > 200 ký tự → 400 |
| A6 | `thu_HOPDONG_KH.js` (sửa: seed bật + đơn quá N giờ; thêm ca v27 đỏ trên gốc) · PHIEN_BAN 27 · 3 cửa trong khối máy đọc + bảng + nhật ký v27 |
| A7 | gồm mọi ca trên; đột biến `VS-` / `BV-` ở `viec/DANH-GIA-1/dot_bien.py`; `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` |
| A8 | 1–3 thao tác cho chủ quán thử tay — ghi ở báo cáo cuối |
Thêm: bước 063 tạo bảng + chạy hai lần không đổi gì, `don_id` UNIQUE chặn lời mời thứ hai của một đơn; bảng nằm trong sao lưu.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
Link `g.page/r/…/review` và `search.google.com/local/writereview?placeid=…` → 200 · bật khi link cùng yêu cầu → 200 · chủ quán lưu khoá khác (`gio_hd_*`…) khi chưa có `danh_gia_*` → không bị kiểm đánh giá · khách có đơn đủ điều kiện, chưa từng mở link, quá 90 ngày → được mời lại · khách chưa đăng nhập App: không có cửa nào lộ (401) · tắt rồi bật lại trong hạn → thẻ cũ hiện lại · mọi cửa cũ của `/api/kh` đáp y như trước (bài hợp đồng + `thu_KHAPI3.js` giữ xanh).

## Đường song song cần canh (K4)
- Mọi chỗ ghi `pos_settings` ngoài `PUT /settings`: `grep -rn "pos_settings" server/routes` — nếu đường nào khác ghi khoá `danh_gia_*` thì phải cùng cổng. (Đã thấy: `quang-cao.js` ghi khoá riêng của nó; sẽ rà ở bước làm.)
- Mọi chỗ đọc đơn "hoàn tất": `status = 'completed'` còn ở doiSoat / donApp (HUY gồm `cancelled`, `refunded`) — dùng đúng `completed` + `paid`.
- App đọc `hoa_don[]` / `/toi`: không thêm trường đánh giá khi tắt (đã chọn: thẻ chỉ ở cửa riêng).
- Sao lưu / khôi phục: bảng mới vào danh sách; xoá khách thử (KH-SDT-1) để lại dòng mồ côi — vô hại (JOIN đơn), ghi Phát hiện.

## Bản hẹn `/api/kh` cho KH-GOOGLE-1 (App làm sau, khi chủ quán bật)
Hợp đồng v27 (thêm, không đổi trường cũ — App v26 chạy nguyên):
| Cửa | Token | Gửi | Trả |
|---|---|---|---|
| `GET /danh-gia` | có | — | `moi`: `null` (tắt / chưa có / đã đánh giá / hết hạn) hoặc `{ link, cau_moi, moi_luc, het_han, da_mo }` |
| `POST /danh-gia/mo` | có | — | `link` — App ghi nhận khách bấm "Đánh giá trên Google" rồi MỞ `link` (tab ngoài). Lần sau không đổi giờ |
| `POST /danh-gia/da-danh-gia` | có | — | — (thẻ biến mất; không mời lại) |
- Lỗi: chỉ `KHONG_TIM_THAY` 404 (đang tắt hoặc khách không có lời mời còn hiệu lực), `KH_TOKEN_SAI` 401. Không mã lỗi mới.
- App: gọi `GET /danh-gia` khi mở Tài khoản; `moi === null` → KHÔNG vẽ gì (cũng không chỗ trống); `cau_moi` là chữ quán soạn, App không tự thêm câu đánh giá, không tặng quà / điểm; link chỉ mở bằng cửa `mo` trả về.
- Thông báo đẩy: không có ở bản này (THONG-BAO-1 chưa gộp). Khi gộp, POS nhờ App gửi — lúc đó bàn riêng.

## Bài thử cũ phải đổi (rà K6 / LUAT §6.7–6.9)
- `thu_GONMENU2.js` B2c (`[3,4,2,8]` → 9 nút "Cài đặt quán") và có thể `thu_GIAODIEN2.js` (danh sách nút): đổi vì hành vi chủ quán đã duyệt (thêm nút "Đánh giá Google") → bản MỚI đỏ trên gốc (8 nút), xanh trên code mới → bài sửa thường có `SỐ CA`, KHÔNG ghi `## Bài thử cũ sửa`. Chạy BẢN GỐC của hai bài trên code mới để xác nhận đỏ trước khi kết luận (LUAT §6.9).
- `thu_HOPDONG_KH.js`: thêm seed + ca v27 → bản mới đỏ trên gốc (ca v27) → bài sửa thường.
- Nếu một bài cũ khác phải sửa mà bản gốc VẪN xanh trên code mới → dừng, ghi `## Câu hỏi`.

## Đột biến (viec/DANH-GIA-1/dot_bien.py — mỗi chỗ vá một `BV-`, một `VS-`)
Chỗ vá → đột biến: bỏ kiểm link (`BV-LINK-TUY-Y`) · kiểm link bằng `includes` thay vì host (`VS-LINK-CHUA-CHUOI`) · bật không cần link (`BV-BAT-KHONG-LINK`) · chỉ kiểm yêu cầu không gộp kho (`VS-BAT-CHI-YEU-CAU`) · bỏ kiểm tắt (`BV-BO-KIEM-TAT`) · so `<` thay `<=` ở mốc N giờ (`VS-MOC-GIO-LECH`) · bỏ lọc `completed` (`BV-DON-HUY-VAN-MOI`) · bỏ lọc `paid` (`BV-DON-CHUA-THU`) · bỏ `NOT EXISTS` mốc 90 ngày (`BV-MOI-LAI-TRONG-HAN`) · bỏ vế "đã mở link" (`VS-MO-LINK-MOI-LAI`) · bỏ vế "đã đánh giá" (`VS-DA-DG-MOI-LAI`) · thẻ ẩn khi mở link (`VS-MO-AN-THE`) · thẻ không ẩn khi đơn huỷ (`BV-THE-DON-HUY`) · hết hạn so `<=`/lệch 90 ngày (`VS-MOC-NGAY-LECH`) · SĐT lấy từ thân (`VS-KHACH-TU-THAN`) · `mo` ghi đè giờ (`VS-MO-GHI-DE`) · không kiểm chủ quán ở PUT (`BV-BO-CHI-CHU-QUAN`) · nhật ký không kiểm quyền (`BV-NHAT-KY-MO`) · 063 bỏ UNIQUE (`BV-BO-UNIQUE-DON`) · mặc định 2 → 3 (`VS-MAC-DINH-GIO`), 90 → 60 (`VS-MAC-DINH-NGAY`) · bỏ bảng khỏi sao lưu (`BV-BO-SAO-LUU`) · công tắc quầy không khoá (`BV-CONG-TAC-KHONG-KHOA`). Tên cuối cùng ghi vào `trang_thai.md` khi làm.

## Chưa kiểm được bằng máy (nói trước)
Google thật (link có mở đúng trang đánh giá không), giao diện trên iPhone, thông báo đẩy (chưa có).

## Bổ sung sau khi agent phụ soát (đã đối chiếu code, không chép nguyên)
- Còn phải làm, cùng trong Phạm vi: `(cd client && npm run build)` + `--day-du` (dist đã commit); đăng ký `chayBaiThat('cong_cu/thu_DANHGIA1.js')` trong `kiem_tra_truoc_khi_giao.js` (chỉ THÊM dòng).
- Bài cũ khoá danh sách nút "Cài đặt quán": `thu_GONMENU1.js` A3c (đúng 8 tên) + `thu_GONMENU2.js` B2c (`[3,4,2,8]`) + `thu_GIAODIEN2.js` (bảng BANG và vòng B1 đọc `QUYEN_THE`, `tab === '…'` trong Settings.jsx). Cả ba cùng loại "bài sửa thường": bản mới đỏ trên gốc (8 nút) — chạy BẢN GỐC trên code mới để xác nhận đỏ rồi mới kết luận.
- `063_danh_gia.js`: chỉ `CREATE TABLE IF NOT EXISTS pos_danh_gia_moi` / `CREATE INDEX IF NOT EXISTS`; KHÔNG viết chữ ALTER / DROP / DELETE FROM / RENAME kể cả ở chú thích (thu_KHO1 B7).
- Giờ: chỉ `getNow()` + `Date.parse(getNow() + 'Z')` (thu_GIOVN1 cấm `'now'`, `'+7 hours'`, `new Date(Date.now()`, `CURRENT_TIMESTAMP` ngoài định nghĩa cột).
- Sao lưu: thêm `pos_danh_gia_moi` vào `BACKUP_TABLES` (chuỗi `CREATE TABLE IF NOT EXISTS` đúng tên để thu_SAOLUU2 thấy). KHÔNG thêm vào `BANG_KHONG_XUAT_EXCEL` (bị khoá nguyên văn). `BANG_KHONG_KHOI_PHUC`: không thêm (không phải sổ tiền; khôi phục file cũ chỉ có thể mời lại một khách) — ghi Phát hiện.
- Ca thử thêm: link bẩn nằm sẵn trong DB (khôi phục sao lưu ghi lại cả `pos_settings`) → `GET` vẫn `moi: null`; thẻ biến mất ĐÚNG mốc hết `cach_ngay`; câu mặc định không chứa chữ nội dung đánh giá (không "5 sao" / "tuyệt vời"…); quyền thẻ: `QUYEN_THE.danhGia === 'chi_chu_quan'` + nút ẩn với người không phải chủ quán; `tuKhoa` không đổi kết quả ô tìm của bài cũ.
- Hợp đồng: sửa dòng "Đánh giá Google: `loi-moi-danh-gia`, `su-kien`…" ở mục "Đã hẹn" (HOP_DONG_API_KH.md ~435) thành tên chốt (3 cửa mới) để không mâu thuẫn.
- Phát hiện sẽ ghi: (a) "mời lúc" = lần App đọc đầu sau N giờ; (b) tắt → GET trả 200 `moi: null` thay vì 404 (khác quy ước "tắt → 404" của mục XOA-TK-1; chọn để App khỏi xử lý lỗi, chủ quán đổi được); (c) "A↔B 403" → 404 / không đổi dòng B; (d) chỉ đơn `completed` + `paid` được mời (đơn nợ chưa thu không); (e) đơn xoá / dọn dữ liệu thử để lại dòng mồ côi vẫn tính "đã mời trong N ngày"; (f) đơn chỉ nạp / mua thẻ vẫn tính.
