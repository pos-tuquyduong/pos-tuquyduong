# KH-THEM-TT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/KH-THEM-TT-2`, cây sạch. `git fetch origin viec/KH-THEM-TT-2` → HEAD `11b8838` · FETCH_HEAD `11b8838` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  11b8838 PHIEU: KH-THEM-TT-2 — hoàn một phần, tiền đền trên App (chat POS bàn 54)
  5869e66 Merge pull request #285 from pos-tuquyduong/viec/DOC-BAO-CAO-3
  b9b6cb2 DOC-BAO-CAO-3: chat soát, ghép main — HEAD ĐÃ KIỂM 10ee259a
  ```
- Có commit `PHIEU: KH-THEM-TT-2` → làm tiếp. Phiếu: CHẠY THẲNG tới hết.
- Người gác chặn `memory_list`, `git ls-remote`, `gh` → không đọc được danh sách nhánh / PR đang mở; việc song song lấy theo phiếu (DONVI-1c, chỉ chung
  `kiem_tra_truoc_khi_giao.js`).

## Ảnh hưởng (LUAT §9.1 — grep tên thật, đọc trong lượt này)
- **ĐỔI (chỉ THÊM trường):** `server/utils/donApp.js` — `tomTatDonThat` (hai câu đọc có sẵn: sổ ví, sổ hoàn), `tomDon` (thêm 2 trường), `chiTietDon` (`da_tra_sau_hoan` trừ thêm
  phần đền). Hợp đồng v74 → v75; `cong_cu/khop/bang_noi.js` (danh sách trắng: xếp 2 lá mới); 6 bài ghim số phiên bản.
- **AI ĐỌC:** `tomDon` chỉ được gọi ở `dsDon` + `chiTietDon` (cùng file); hai hàm đó chỉ được `server/routes/kh/index.js` gọi (GET /don, GET /don/:ma) → màn quầy, tờ in, báo cáo không đọc.
- **PHẢI GIỮ NGUYÊN:** `daTraSauHoan`, `soTienHoan` (trần hoàn ở quầy), `damages.js`, `server/hoan/` — không sửa. `hoan_vao_tai_khoan` (chưa huỷ → `null`, đã huỷ → số hoàn, không gồm đền),
  `hoan_ngoai[]` (không có khoản vào tài khoản), `da_tra`, 404 khi đọc đơn người khác.
- **CSDL:** không đổi cấu trúc, không ghi gì.

## Chỗ vá → đột biến (`viec/KH-THEM-TT-2/dot_bien.py`, 29 đột biến — BẮT 29 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| `tomDon` `hoan_vao_tai_khoan_mot_phan` | BV-MP · BV-MP-SO-KHONG · VS-MP-CA-DON-HUY · VS-MP-LAY-SO-VI · VS-MP-NULL |
| `tomTatDonThat` câu sổ hoàn (tách vào tài khoản / ngoài) | VS-MP-LAN-CUOI · VS-MP-MOI-CACH · VS-NGOAI-LAN-VAO-VI · VS-LO-SO-TK |
| `tomDon` `den_bu` | BV-DEN · VS-DEN-BO-DON-HUY · VS-DEN-NULL |
| `tomTatDonThat` câu sổ ví (tách hoàn / đền, chỉ ví chính khách) | VS-DEN-LAN-VAO-HOAN · VS-HOAN-LAN-VAO-DEN · VS-DEN-CA-VI-ME |
| `chiTietDon` `da_tra_sau_hoan` | BV-SAU · VS-SAU-CHI-KHI-CO-HOAN · VS-SAU-CHI-KHI-KHONG-HOAN · VS-SAU-BO-HOAN · VS-SAU-AM · VS-SAU-TRU-HAI-LAN · VS-SAU-TRU-MOT-PHAN-LAN-HAI |
| Hợp đồng v75 · bảng xếp trường | BV-HD-PHIEN-BAN · BV-HD-MAY-DOC · VS-HD-V70-CU · VS-HD-V70-CAU-SAI · BV-HD-V60 · BV-BANG-LA · BV-BANG-LA-MP |

## Soát độc lập lần 1 (`/ra-soat`, nguyên văn báo cáo của agent soát)
~~~
ĐẠT. Không có lỗi tiền, lộ thông tin, ghi CSDL, ngoài Phạm vi hay file Cấm. Có 6 lỗi NHẸ về chữ, hồ sơ và bài thử, nên sửa luôn trong phiếu.

LỖI TÌM ĐƯỢC (đều nhẹ)
1. HOP_DONG_API_KH.md:201-202 (Ghi chú v70) — K4
   - Hai câu cũ còn nguyên: "phần hoàn vào tài khoản nằm trong hoan_vao_tai_khoan" và "Đơn chưa có khoản hoàn nào → bằng da_tra".
   - Câu sau SAI từ v75: đơn chỉ có đền 10.000 trả 45.000, không phải 55.000. Dòng 204 mới chỉ nối thêm câu trỏ sang v75.
   - Sửa: "chưa có khoản hoàn nào (và chưa đền — v75) → bằng da_tra". Giữ các cụm mà thu_HOPDONG_KH.js:278-281 ghim.
2. HOP_DONG_API_KH.md:331 (Ghi chú v60) — K4
   - Vẫn nói khoản hoàn VÀO TÀI KHOẢN chỉ thấy ở GET /vi, và ở hoan_vao_tai_khoan khi đơn da_huy. Không trỏ sang hoan_vao_tai_khoan_mot_phan.
   - Phiếu bảo đọc đúng Ghi chú v60. Sửa: thêm "đơn chưa huỷ: từ v75 xem hoan_vao_tai_khoan_mot_phan".
3. HOP_DONG_API_KH.md:4 — K1: NGAY: 2026-12-26, trong khi nhật ký v75 (dòng 1481) và phiếu ghi 27.12.2026. Các commit lúc 21:4x UTC ngày 26 = 04:4x giờ VN ngày 27.
4. viec/KH-THEM-TT-2/ke_hoach.md:35-36 — K1: bảng ánh xạ lệch tên ca với bài thật (combo D3→D4 · nợ cũ D4→D5 · App chưa trả D5→D6 · làm tròn D6→D7 · kết thúc gói D7→D8 · không âm D8→D10 · duyệt hoàn ví cũ D9). D3 thật là ca ví mẹ thứ hai.
5. Neo đột biến cũ đã rữa — K4 (khoản TU-CHAY-5)
   - Mất hẳn chuỗi gốc: viec/KH-THEM-TT-1/dot_bien.py:28 (SAU, dùng ở 4 đột biến dòng 49-52), và viec/HOAN-TIEN-2/dot_bien.py:29 (APP_Q) + dòng 95 (ít nhất 2 đột biến).
   - ke_hoach.md:17 có nêu rủi ro, nhưng trang_thai.md không ghi thành Phát hiện. Hai file đó ngoài Phạm vi, nên chỉ cần ghi một dòng kèm tên đột biến.
   - Hành vi tương đương đã được bộ mới phủ: VS-SAU-BO-HOAN, VS-SAU-AM, VS-NGOAI-LAN-VAO-VI, D5, D6.
   - Riêng VS-APP-LO-SO-TK (lộ số tài khoản) không có bản thay. Ca H31 của thu_HOANTIEN2 (dòng 263-264) vẫn canh, nhưng chưa có đột biến còn chạy.
6. cong_cu/thu_KHTHEMTT2.js:105,107 — K3 nhẹ
   - A1a / A1b ghi "nguyên câu trả lời viết tay, so bằng", nhưng so_hd: don.so_hd lấy từ chính câu trả lời của App, tức tự so với mình.
   - so_hd đọc ở câu SQL dòng 105 (kèm .catch dự phòng) không dùng tới. Sửa: tính từ mã đơn, hoặc bỏ cột + .catch và ghi rõ trường này không khoá.

TRẢ LỜI TỪNG MỤC
1. K3 — bài thử có giá trị.
   - Tự dựng bản gốc aa8ae57 ở thư mục nháp: 30 đạt · 32 hỏng · 62 ca, khớp bang_chung_do.txt. Trên HEAD: 62 đạt · 0 hỏng.
   - thu_KHTHEMTT2 so SỐ qua cửa thật và so vắng mặt (S1, S2, A1c, D2a), không dò marker. Khối v75 ở thu_HOPDONG_KH.js:300-307 chỉ kiểm chữ CÓ mặt, nên không bắt được lỗi 1 và 2.
   - Tự chạy 7 đột biến: BẮT 7/7, đối chứng xanh (BV-MP, VS-MP-LAY-SO-VI, VS-DEN-CA-VI-ME, VS-DEN-NULL, VS-SAU-AM, VS-SAU-TRU-HAI-LAN, BV-HD-MAY-DOC). 18 cái còn lại chỉ đọc, chưa chạy.
   - Mọi vế ở donApp.js:555-564, 603-604, 660 có đột biến, trừ if (!e) continue (nhánh không tới được).
   - Chưa có đột biến cho lá hoan_vao_tai_khoan_mot_phan ở bang_noi.js:330 (chỉ có den_bu). Không đáng chặn.
2. K4 — code đủ.
   - tomDon gọi ở 2 chỗ (donApp.js:617, 655). da_tra_sau_hoan chỉ có ở 1 chỗ (660).
   - compensation chỉ ghi ở 1 nơi: damages.js:242. giaoHang.js:505 ghi hàng hỏng với action: 'none', refund: 0, nên không phải tiền đền.
   - pos_hoan_tien chỉ INSERT ở 1 nơi (hoan/duLieu.js:118), và vao_vi luôn me: 0 (dòng 128).
   - Không còn bài nào trong cong_cu/ ghim số 74.
   - Chỗ chưa xử lý: lỗi 1, 2, 5.
3. K5 — không thấy luồng nào bị đổi số oan.
   - Tự thêm 3 kịch bản ở bản sao nháp, 8/8 phép xanh (so ba bên): đơn App QR đền → hoàn một phần → hoàn hết; đơn có phí giao 15.000 (sửa cột trực tiếp, không qua chuyến giao thật); đơn có tiền trả lại đã vào ví.
   - Gói / thẻ / nạp / đơn sàn: chanDon chặn hoàn (hoan/duLieu.js:32-35), và damages.js chặn đền → hai trường mới = 0.
   - Đơn thử: đơn có khoản hoàn bị chặn đánh dấu (danhDauThu.js:49-52); đơn đã đền có tiền mặt / CK cũng chặn (dòng 29-33).
   - Tài khoản đã xoá: đơn và sổ ví cùng đổi sang khoá ẩn danh (xoaTaiKhoan.js:45,51,63), nên khách mới dùng lại SĐT không thấy.
   - Tiền lẻ / tiền trả lại: đơn có SĐT luôn là vao_vi (lamTron.js:15, orders.js:1239) → tienMatHoan không cộng thêm → công thức v75 đúng cho mọi đơn App đọc được.
4. K1 — các khẳng định chính đúng với code. Đã đối chiếu: nơi ghi compensation, DON_CO_GOI, soTienHoan trừ đền, kết thúc gói là refund không vào pos_hoan_tien, ai gọi tomDon, 25 đột biến, 62 ca. Thư App đúng: 7 trường hợp, số khớp bảng v75. Sai: lỗi 1, 3, 4.
5. Đường tiền.
   - Không câu GHI nào, không tin số client; khách lấy từ token (routes/kh/index.js:543, 552).
   - da_tra_sau_hoan "cao hơn thực" ở hai trường hợp, đều đã ghi rõ trong v75: đơn huỷ (App không hiện) và gói đã kết thúc có hoàn.
   - den_bu lấy sổ ví, soTienHoan lấy sổ sự cố. Hai sổ ghi cùng giao dịch, chỉ lệch khi dữ liệu hỏng; D10 khoá không âm.
6. P1: không sửa client/src, không cần build.
7. Nghiệm thu: máy chủ thật, kho tạm, đỏ → xanh (tự chạy lại cả hai chiều) · đột biến VS- / BV- + đối chứng (25, tự chạy 7) · so ba bên (qua kiem(); ngoại lệ ở NGHI NGỜ) · chưa hoàn gì A1 · hoàn một phần B1 · hai lần B2
   · tiền mặt + tài khoản B3 · đền một món C1 · đền rồi hoàn nốt C3 (C2: hoàn thêm một phần) · đền rồi huỷ C4, C5 · quà chào mừng D1 · ví mẹ D2, D3 · combo D4 · nợ cũ D5 · App chưa trả D6, D6b · so bằng A1a, A1b (trừ so_hd, lỗi 6)
   · khách A / B → 404 S1–S3 · hợp đồng v75: HOP_DONG_API_KH.md:89-110, 1481, thu_HOPDONG_KH 247/247 · thu_app_kh.md có · --day-du, cong.js chay, soát bảo mật: CHỜ
8. Đơn giản. Code gọn: 1 file, không thêm câu đọc. Không lan man. Gọn hơn được: bỏ .catch ở thu_KHTHEMTT2.js:105.

NGHI NGỜ
- D6 / D6b (đơn App chưa trả, ca bắt buộc) chỉ so App = số tay, không có vế sổ. Hợp lý vì chưa có đơn thật; nên ghi một câu ở CHƯA KIỂM.
- App bản đang chạy nếu đã hiện da_tra_sau_hoan thì đơn có đền sẽ hiện số nhỏ hơn mà chưa có dòng "đã đền" giải thích. Đúng phiếu, chỉ là lưu ý khi chat gửi thư.

NGHIỆM THU: 19/19 mục đã tới lượt có bằng chứng · mục thiếu: không · 3 mục chờ (--day-du, cong.js chay, soát bảo mật).

CHƯA SOÁT ĐƯỢC
- 18/25 đột biến chưa tự chạy lại. Chưa tự chạy đỏ / xanh của 6 bài ghim số (chỉ đọc diff và bằng chứng).
- Đơn giao có chuyến Ahamove thật rồi hoàn / đền: chỉ thử đơn có phí giao, chưa qua luồng chuyến.
- Phần App KH hiển thị (kho khác). Không đối chiếu được thư App 25.12 và lời đồng ý 26.12 mà phiếu dẫn, vì git ls-files không có hai thư đó.

BÀI HỌC
- K4: thêm một trường vào hợp đồng thì grep mọi câu cũ nói về cùng khoản tiền (v14, v60, v70) và SỬA câu đã thành sai, không chỉ nối thêm câu trỏ.
- K4: đổi chuỗi mà đột biến việc cũ đang neo thì ghi tên từng đột biến bị rữa vào Phát hiện, nhất là đột biến bảo mật.
- K3: ca "so bằng nguyên câu" không lấy trường nào từ chính câu trả lời đang kiểm.
~~~

### Vòng sửa 1 (chỉ lỗi nhẹ người soát nêu — không đổi `server/`)
1–2: sửa câu cũ ở Ghi chú v70 và v60; `thu_HOPDONG_KH.js` nay bắt hai câu đó (đỏ ở 25b5498 trước khi sửa hợp đồng: 246 đạt · 1 hỏng), đột biến VS-HD-V70-CAU-SAI, BV-HD-V60. 3: `NGAY` 2026-12-27.
4: tên ca trong kế hoạch. 5: ghi Phát hiện + VS-LO-SO-TK thay đột biến rữa. 6: `so_hd` tính từ mã đơn, bỏ `.catch`. Thêm BV-BANG-LA-MP. Chạy 6 đột biến liên quan: BẮT 6/6, đối chứng xanh.

## Phát hiện (ngoài Phạm vi — không sửa)
- Neo đột biến việc cũ rữa vì hai câu đọc / một biểu thức trong `donApp.js` đổi: `viec/KH-THEM-TT-1/dot_bien.py` BV-DATRA, VS-DATRA-TONG, VS-DATRA-AM, VS-DATRA-APP; `viec/HOAN-TIEN-2/dot_bien.py` VS-APP-HOAN-NGOAI-CO-VAO-VI,
  VS-APP-LO-SO-TK. Chạy lại sẽ báo HỎNG (không khớp chuỗi), không báo xanh oan. Bộ của việc này có đột biến thay cho từng hành vi.
- `server/routes/damages.js` nhận tiền đền lẻ dưới một đồng (chỉ kiểm là số hữu hạn ≥ 0): gọi thẳng API với 1000,5 thì sổ ví và `den_bu` sẽ lẻ. Màn hình quầy: chưa kiểm. Nên chặn ở nơi ghi.
- App bản đang chạy nếu đã hiện `da_tra_sau_hoan`: đơn có tiền đền sẽ hiện số nhỏ hơn trước khi App có dòng "đã đền". Đúng phiếu; chat nhắc App khi gửi thư.

## Soát bảo mật
Lần 1 (`/soat-bao-mat`, trên 07ef1b5): 0 lỗi trước lọc · 0 lỗi sau lọc (không có gì để lọc → không chạy bước 3). Báo cáo nguyên văn:
~~~
# Security review: `viec/KH-THEM-TT-2` (11b8838^ → 07ef1b5)

**Result: no HIGH or MEDIUM vulnerability found. 0 findings.**

This was a read-only review by reading code. I did not run any test, start the server or edit any file. The working tree was clean at the end. The only production code changed is `server/utils/donApp.js`: two read queries, two response fields and one display calculation. It adds no route, no write, no middleware change and no new dependency.

## What I checked

**1. Can customer A see customer B's order or amounts? No.**
- All customer routes registered after `router.use(xacThucKhach)` (`server/routes/kh/index.js:335`) require a customer token. The token is verified with a separate signing key, and the customer row is loaded by the token's `id` (`server/middleware/khachAuth.js:32-55`). Blocked accounts and old sessions are rejected there (lines 45-47).
- `GET /don` and `GET /don/:ma` pass `req.khach.phone`, never a request parameter (`index.js:543`, `552`).
- In `CAU_DON`, both UNION branches filter by the token's phone inside the subquery (`donApp.js:494`, `498`). `WHERE ma_app = ? OR ma_bill = ?` (`donApp.js:641`) applies outside that subquery, so the `OR` cannot escape the phone filter. Another customer's order returns null, then the same `KHONG_THAY_DON` error as an order that does not exist (`index.js:553`).
- `tomTatDonThat` only receives order ids from those filtered rows (`donApp.js:543`, `616`, `654`). Results are keyed by `order_id`, so amounts cannot move between orders on a page.
- It is called only by `dsDon` and `chiTietDon`; no other route reaches the new data.

**2. Can the customer see a parent wallet's amounts? No.**
- `den_bu` and `hoan` come from a query that keeps `o.customer_phone = t.customer_phone` (`donApp.js:555-557`). Rows written to the parent wallet use `order.parent_phone` (`server/routes/wallets.js:166-168`), so they are excluded.
- `hoan_vao_tai_khoan_mot_phan` reads `pos_hoan_tien` without a phone filter. That is safe today: the only writer of `cach = 'vao_vi'` calls `ghiHoan` with `me: 0`, so the money always goes to `order.customer_phone` (`server/hoan/duLieu.js:118-129`, `wallets.js:159-164`).
- Compensation is written only to `order.customer_phone` (`server/routes/damages.js:241-244`).
- I grepped for code that moves an existing order to another customer's phone and found none, apart from account anonymisation.
- `da_tra_sau_hoan` is derived from the order total, refunds and compensation of that order. It does not contain a wallet balance.

**3. Does removing `cach <> 'vao_vi'` expose new rows or columns? No.**
- The query still selects only `order_id, so_tien, cach, luc` (`donApp.js:560`). Bank account (`tai_khoan`), approver (`nguoi`), `khach_sdt` and the receipt image (`anh`) are never read here.
- `vao_vi` rows are only summed into one number (`donApp.js:563`). Only the other rows go into `hoan_ngoai[]`, with the same three keys as before (`donApp.js:564`).
- The response is built from an explicit field list (`tomDon`, `donApp.js:594-610`). The internal `ext` object is not spread into it.

**4. SQL injection: none.**
- The `IN` list is only `?` placeholders, one per id (`donApp.js:546`). The ids are bound and come from `pos_orders.id`, not the client. The new `CASE WHEN` text is constant.
- `:ma` is bound (`donApp.js:641`). `trang` goes through `parseInt` and `Math.max`, and is bound in `LIMIT/OFFSET` (`index.js:542`, `donApp.js:614`).

**5. Client-sent amounts: none trusted.**
- Both endpoints are GET and read no amount from the request. All three figures come from server ledgers.
- `da_tra_sau_hoan` is display-only. The compensation subtraction is in `chiTietDon` (`donApp.js:660`). The shared refund ceiling `daTraSauHoan` (`server/utils/tienDaTra.js:74-78`) was not changed, so counter refund and compensation limits are unaffected.
- The compensation source needs staff login, `manage_orders` and an owner or manager role (`damages.js:150-155`), and has server-side ceilings (`damages.js:228-237`).

**6. Deleted accounts and reused phone numbers: no leak.**
- Deleting an account renames the phone to `XOA-<id>` in `pos_orders`, `pos_balance_transactions` and `pos_hoan_tien` in one transaction, and clears `tai_khoan` (`server/utils/xoaTaiKhoan.js:45`, `52`, `63`, `248-275`). Someone who later registers that number does not match the old orders.
- `pos_orders.id` is `AUTOINCREMENT` (`server/database.js:222`), so refund rows left by a deleted order cannot attach to a new order.

**7. Errors, secrets and other files.**
- Server errors return a generic `LOI_MAY_CHU` message (`server/routes/kh/loi.js:93-97`). The change adds no logging.
- A pattern search of `viec/KH-THEM-TT-2/` found no keys, tokens or real-looking phone numbers.
- `kiem_tra_truoc_khi_giao.js` only gains one line that runs the new test. The `cong_cu/` changes are tests and a field table, and `dot_bien.py` is a developer tool with no untrusted input.

## Repository precedents
- **Webhook signature and replay:** not applicable, no webhook touched.
- **Server must not trust client amounts:** holds (item 5).
- **Seeing or editing another person's data:** holds (items 1, 2 and 6).
- **Guessable short codes:** not worsened. A bill code only resolves within the token owner's own orders.
- **Leaking keys, PINs or tokens:** holds (items 3 and 7).

## Note for later (not a finding)
The safety of `hoan_vao_tai_khoan_mot_phan` depends on `server/hoan/duLieu.js:128` always passing `me: 0`. If a future change lets an approved refund go to a parent wallet, this field would start showing that amount to the child account, because its query has no phone filter. `den_bu` does not have this dependency.
~~~
Lời dặn "Note for later" đã đưa vào Phát hiện / Bài học bên dưới.

SOÁT BẢO MẬT: ĐẠT

## Kiểm (bước 6)
- `npm test -- --day-du` trên 07ef1b5: PASS 272 · FAIL 3. Ba bài đỏ: `thu_BH2.js` G1 (`fatal: bad revision 'cbbb809..HEAD'`), `thu_SAOLUUDEM1.js` B3, `thu_NDAPI1.js` A2 — cả ba so với commit cũ trong lịch sử git, máy mây là kho NÔNG
  (`git rev-parse --is-shallow-repository` = true). Đã `git fetch -q --unshallow origin viec/KH-THEM-TT-2` (chỉ tải lịch sử, cây sạch) → chạy riêng: 100 · 40 · 90 đạt, 0 hỏng. Không liên quan bản vá.
- Lượt đầu suýt đọc nhầm là xanh: lệnh có `| tail` nên mã thoát là của `tail`; đọc dòng `ĐẾM` mới thấy FAIL 3.

## Phát hiện thêm
- (soát bảo mật, không phải lỗi) `hoan_vao_tai_khoan_mot_phan` an toàn vì `server/hoan/duLieu.js` luôn gọi `ghiHoan` với `me: 0`. Sau này cho hoàn có duyệt về ví mẹ thì PHẢI sửa câu gom ở `tomTatDonThat` cùng lúc.
- Bộ kiểm có sẵn báo "chú thích trỏ số dòng cứng ≤ 5 — đếm được 7" (không file nào của việc này) và "thu_gia_lap.js gần hạn (97,6 s / 120 s)" ở một lượt.

## Bài học
Sự cố: người gác chặn `memory_list` [CC-LA], `git ls-remote` [GIT-LENH], cú pháp lạ và `| tee` [B-PHANTICH], `gh` / `nproc` [B-CHUONGTRINH], chạy / nhắc file có chữ khoá bí mật [B-BIMAT-CHU], `sed -i` [SED-I]; soát bắt 6 lỗi nhẹ;
bộ đầy đủ đỏ 3 bài vì kho nông.
- **KHOÁ (đã làm)** — hợp đồng: câu cũ ở v60 / v70 thành sai khi thêm trường → `thu_HOPDONG_KH.js` ca v75 kiểm câu cũ BIẾN MẤT + 2 đột biến.
- **KHOÁ (đề xuất, ngoài Phạm vi)** — `server/routes/damages.js`: tiền đền phải là số nguyên đồng (`Number.isInteger`), ca đỏ: gửi 1000,5 → 400, ví không đổi (thêm vào bài thử đền có sẵn).
- **KHOÁ (đề xuất, ngoài Phạm vi)** — kho nông: bộ kiểm nên báo rõ một câu "kho nông — chạy git fetch --unshallow" khi `is-shallow-repository` = true, thay vì 3 bài đỏ khó hiểu; hoặc hook mở phiên tự tải đủ.
- **NGUYÊN TẮC (đề xuất K4)** — thêm trường vào hợp đồng: grep mọi câu cũ nói về cùng khoản tiền và SỬA câu đã thành sai, không chỉ nối câu trỏ. `KHUON_LOI.md` đang 119 / 120 dòng → gộp vào mục K4 "Sửa / phủ định một câu tài liệu", không thêm dòng.
- **NGUYÊN TẮC (đề xuất K3)** — ca "so bằng nguyên câu trả lời" không lấy trường nào từ chính câu trả lời đang kiểm (`so_hd: don.so_hd`).
- **BỎ** — các lần người gác chặn: đã có hướng dẫn trong lời chặn, viết lệnh đơn giản hơn là xong. Lần sửa `thu_HOPDONG_KH.js` đầu tiên dùng python thay vì Edit (file có chữ khoá bí mật) — người gác không chặn, nội dung không đụng bí mật; lần sau đã dùng Edit.

## Chat POS bàn 54 soát và ghép main (27.12)
Đọc toàn bộ thay đổi `server/utils/donApp.js`: chỉ câu đọc, không đụng `daTraSauHoan`; không thấy lỗi. Ghép main 1f521f76 (DONVI-1b): không vướng.
Chạy lại trên bản ghép 4b4895c6: KHTHEMTT2 62, KHTHEMTT1 51, HOPDONG_KH 247, HOANTIEN2 142, COMBO1c 156, DONVI1b 132; 0 hỏng. Bộ kiểm đầy đủ do cổng GitHub chạy ở PR.

SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 4b4895c6
