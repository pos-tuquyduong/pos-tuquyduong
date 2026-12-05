# VI-QUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- `git branch --show-current` → viec/VI-QUA-2; `git status --short` sạch.
- HEAD `7086f19` · FETCH_HEAD `7086f19` (bằng nhau — không kéo).
- `git log --oneline -3`:
  - 7086f19 PHIEU: VI-QUA-2 — tra_qua_chao_mung cho App (thu App KH 04.12 muc 1.1) — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 3 — kế hoạch
`ke_hoach.md` xong, đã qua agent phụ chỉ đọc (4 câu) — các điểm nó nêu đã bổ sung ở mục 5b.
Phiếu dặn **Chờ duyệt kế hoạch** → DỪNG ở đây, chưa viết bài thử, chưa sửa code.

## Sự cố
- Stop hook báo `npm test` đỏ 3 bài (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2): kho nông, thiếu commit cũ (`cbbb809` không có). Đã
  `git fetch -q --unshallow origin viec/VI-QUA-2` (chỉ tải lịch sử) → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1 (có từ trước: packages.js:196 route GET
  có lệnh ghi — ngoài Phạm vi, không đụng). Bài học ứng viên: bộ kiểm đỏ vì kho nông nên báo "kho nông — unshallow" thay vì lỗi git trần.

## Phiên tiếp (05.12.2026) — bước 1
- Hook mở phiên kéo 4f4adc25 → 52d63a8b. HEAD `52d63a8b` · FETCH_HEAD `52d63a8b` (bằng nhau).
- `git log --oneline -3`:
  - 52d63a8b PHIEU: VI-QUA-2 — chat ban 46 tra loi cau hoi / duyet ke hoach theo DUYET_TRUOC_10122026
  - 4f4adc25 VI-QUA-2: ghi su co kho nong, npm test xanh 165/0
  - ccea1009 VI-QUA-2: ke hoach cho duyet (Q1-Q4)
- Chat duyệt: Q1 CÓ (wallets.js vào Phạm vi — phương án A), Q2 giữ 404, Q3 như đề xuất, Q4 trả đúng cột + Phát hiện.

## Bước 4–6
- Bài thử `cong_cu/thu_VIQUA2.js`: gốc 2 đạt · 32 hỏng; đã vá 34 · 0 (`bang_chung_do.txt`, `SỐ CA cong_cu/thu_VIQUA2.js: 34`).
- Hai lần sửa bài thử trước khi vá xong (đều do bài, không do code): B11c "đơn cũ qua_amount NULL" không dựng được — cột NOT NULL DEFAULT 0
  (nang_cap/061:20) → đổi thành xem theo mã bill; B9f `vi_qr` khi ví đủ tiền bị `CACH_KHONG_KHOP` (giuCho.js) → giữ hết rồi nạp thêm.
- `npm test -- --day-du`: PASS 170 · FAIL 0 · CẢNH BÁO 1 (cũ: packages.js:196). `thu_HOPDONG_KH.js` 146 · 0 (sau khi khối máy đọc `phien_ban` = 35).

### Chỗ vá → đột biến (`viec/VI-QUA-2/dot_bien.py`, đối chứng thu_VIQUA1 60·0, thu_VIQUA2 34·0 — 14/14 BẮT sau vòng sửa 1)
| Chỗ vá | Đột biến |
|---|---|
| donApp.js `bao.qua_chao_mung_dung_duoc` | BV-BAO-GIA |
| donApp.js quaDungDuoc — min với phần tài khoản giữ | VS-BAO-GIA-CA-QUA · VS-BAO-GIA-BO-TONG · VS-BAO-GIA-BO-KHA-DUNG |
| donApp.js quaDungDuoc — đơn thẻ / nạp | VS-BAO-GIA-THE-NAP |
| donApp.js quaDungDuoc — chỉ quà còn hạn | VS-BAO-GIA-HET-HAN |
| donApp.js quaDungDuoc — CHỈ ĐỌC (không chốt hết hạn) | VS-BAO-GIA-CHOT-HET-HAN (thêm ở vòng sửa 1) |
| viKhach.js quaKhiTru (dùng chung ghiVi + báo giá) | VS-QUA-KHI-TRU (bài VIQUA2) · VS-QUA-KHI-TRU-GHIVI (bài VIQUA1 — chứng minh ghiVi gọi đúng hàm) |
| donApp.js traDon `tra_qua_chao_mung` | BV-TRA-DON · BV-TRA-DON-DOC · VS-TRA-DON-GIU-VI |
| donApp.js chiTietDon `tra_qua_chao_mung` | BV-CHI-TIET · VS-CHI-TIET-GIU-VI |

Tên đột biến: BV-BAO-GIA, VS-BAO-GIA-CA-QUA, VS-BAO-GIA-BO-TONG, VS-BAO-GIA-BO-KHA-DUNG, VS-BAO-GIA-THE-NAP, VS-BAO-GIA-HET-HAN, VS-BAO-GIA-CHOT-HET-HAN, VS-QUA-KHI-TRU,
VS-QUA-KHI-TRU-GHIVI, BV-TRA-DON, BV-TRA-DON-DOC, VS-TRA-DON-GIU-VI, BV-CHI-TIET, VS-CHI-TIET-GIU-VI.
Không có đột biến cho `Math.max(0, khaDungVi)` trong quaDungDuoc: khả dụng âm chỉ xảy ra khi quà đã hết hạn (khongAm của ghiVi giữ số dư ≥ phần giữ),
lúc đó quaCuaKhach đã trả null → nhánh không với tới. Giữ để cùng hình với giuCho.taoPhien:99 (CHƯA KIỂM được bằng dữ liệu thật).

## Phát hiện
- Q4 (chat duyệt): `GET /don/:ma` của đơn QUẦY có trừ tài khoản mẹ → `tra_qua_chao_mung` gồm cả quà ví mẹ (cột `qua_amount` gộp — orders.js quaDon).
  Đã ghi ở "Ghi chú v35". Đơn App không có ví mẹ.
- Cảnh báo bộ kiểm có từ trước: packages.js:196 route GET có lệnh ghi — ngoài Phạm vi.

## Câu hỏi (đã được chat duyệt 05.12 — chi tiết ở ke_hoach.md mục 5 / 5b)
- Q1 Thêm `server/routes/wallets.js` vào Phạm vi (1 dòng: `ghiVi` gọi `quaKhiTru` chung với báo giá)? Đề xuất: có. Không → phương án B (trong Phạm vi).
- Q2 A4 ghi "403" nhưng code trả 404 `KHONG_THAY_DON` có chủ ý (routes/kh/index.js:364). Đề xuất: giữ 404.
- Q3 Ví không đủ trả cả đơn → báo phần quà `vi_qr` sẽ giữ. Đề xuất: đúng vậy.
- Q4 Đơn quầy có ví mẹ: `qua_amount` gộp quà ví mẹ. Đề xuất: trả đúng cột như phiếu, ghi Phát hiện.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, 05.12) — báo cáo nguyên văn

ĐẠT. Mình không tìm thấy lỗi nào về tiền, bảo mật hay luồng bị chặn nhầm. Có 3 lỗi nhẹ (chú thích và độ phủ bài thử) và 4 nghi ngờ. Mình chạy lại được ba thứ: bài mới (34 đạt · 0 hỏng), bài canh hợp đồng (146 · 0) và đột biến (13/13 bắt, cả hai đối chứng xanh). Riêng `npm test` và `--day-du` mình KHÔNG chạy lại vì không nằm trong danh sách lệnh được phép, nên chỉ có số tự khai trong trang_thai.md.

**ĐẠT** (`npm test` / `--day-du` / `cong.js chay` chờ bước 11)

**LỖI TÌM ĐƯỢC** (đều nhẹ, không đụng tiền):
- `server/utils/donApp.js:245-246`: chú thích quaDungDuoc ghi "Một `luc` cho cả hai lần đọc". Thật ra `luc` chỉ chung cho phép kiểm hạn quà (`quaCuaKhach` + `khaDungVi`). Còn `dangGiu` (`wallets.js:62-67`) tự gọi `getNow()` riêng, không nhận `luc`. Không sai số vì `giuCho.taoPhien` cũng thế, nhưng câu chú thích nói rộng hơn code. Khuôn K1 (TU-CHAY-6: chú thích cũng là khẳng định).
- `viec/VI-QUA-2/dot_bien.py`: khoá "báo giá không ghi gì" (A1 "không giữ chỗ, không ghi gì", ca B10/B10b) không có đột biến nào chứng minh nó bắt được.
  - B10b xanh cả trên gốc (bang_chung_do.txt dòng B10b ✓).
  - B10 đỏ trên gốc chỉ vì thiếu trường, không vì có ghi.
  - Chưa có đột biến kiểu "gọi `chotQuaHetHanVi` trong quaDungDuoc" để thấy B10b ĐỎ. Khuôn K3 (mỗi luồng "phải KHÔNG X" phải trỏ tới một ca + một đột biến bắt được).
- `dot_bien.py`, dòng `VS-QUA-KHI-TRU-GHIVI`: mẫu `r'✗ B2'` không có dấu cách cuối, nên khớp cả B2a, B20… Lần chạy này nó khớp B2a đúng chỗ, nhưng neo lỏng. Khuôn K3 (neo chuỗi ngắn, riêng).

**NGHI NGỜ:**
- Báo giá dùng `ct.total` thô (`donApp.js:289`), còn `giuCho.js:86` dùng `Math.round(tinh.total)`.
  - Nếu tổng có lẻ đồng (giảm %), số báo giá có thể là số lẻ và lệch số trừ thật.
  - `orders.js:892-895` không làm tròn `total` ngay tại chỗ. Mình chưa thấy ca lẻ thật, cũng không có ca thử nào với giảm %, voucher hay phí giao.
- Bài thử không có ca giỏ trộn món + nạp. Mới có B15 (món + thẻ), trong khi kế hoạch 5b ghi "món + thẻ (hoặc món + nạp)". Mình chưa đọc tới đoạn `docGio` để biết App có cho trộn món + nạp không.
- Ngưỡng "khả dụng so với tổng" chỉ có ca dưới (B9, 20.000 < 50.000) và ca giữ hết (B9d). Chưa có ca khả dụng = tổng ± 1. Ngưỡng "quà so với tổng" thì đủ ba ca B3/B4/B5.
- `Math.max(0, …)` trong quaDungDuoc không có đột biến. trang_thai.md tự ghi nhánh này không với tới được: `khongAm` của lệnh điều chỉnh ví giữ số dư ≥ phần giữ + quà (`wallets.js:250-252`), và quà hết hạn thì `quaCuaKhach` trả null. Mình thấy lập luận đúng, đã ghi CHƯA KIỂM.

**Trả lời 8 mục:**
1. **K3:**
   - Gốc 2 đạt · 32 hỏng, sau vá 34 · 0 (bang_chung_do.txt, có dòng `SỐ CA … 34`). Ca so trường mới bằng `===` số tính tay (25.000 × n ly; quà 30.000 / 49.999 / 50.000 / 50.001 / 60.000), không chép công thức máy chủ.
   - `caDatVi` đối chiếu thêm với `pos_orders.qua_amount` thật, nên bài không xanh được nhờ một dấu hiệu suông.
   - Đột biến tự chạy lại: 13/13 BẮT, đối chứng VIQUA1 60·0, VIQUA2 34·0.
2. **K4:** mọi chỗ cùng khuôn đều đã xử lý.
   - Dựng `bao`: 1 chỗ (`donApp.js:279`). `GIA_DA_DOI` ở :352 và :392 dùng lại đối tượng `bao` nên có trường mới.
   - Trả đơn App: `traDon` được gọi 4 chỗ (:338, :351, :400, :548 huỷ đơn), tất cả đi qua :321. `chiTietDon` :530. `dsDon` cố ý không thêm, đúng phiếu và Ghi chú v35.
   - Trừ quà: 1 chỗ (`wallets.js:126`).
   - `qua_amount` chỉ được ghi lúc INSERT (`orders.js:1066/1112`), không có UPDATE.
3. **K5:** không thấy luồng hợp lệ nào hỏng.
   - So `GIA_DA_DOI` chỉ so `tong` (:352, :390), nên trường mới không gây báo đổi giá oan.
   - Không lo vòng require: `wallets.js` chỉ nạp database/auth/helpers/viKhach/pinChuQuan; `quaChaoMung` → khachAuth/khachMoi không nạp donApp; `giuCho.js:14` vốn đã nạp `khaDungVi` ở đầu file.
   - Khách không ví hoặc `qua` NULL → `quaConHan` false → 0 (B1).
   - Đặt `vi` / `vi_qr` / `qr` đều có ca: B2–B5b, B9–B9f, B11b.
   - Chi phí thêm: POST /don giờ đọc thêm 1–3 câu Turso mỗi lần, dù số này chỉ dùng trong thân lỗi `GIA_DA_DOI`.
4. **K1:**
   - Ghi chú v35 khớp code: có ở `trung` (:338/:351); huỷ/hoàn giữ số (không UPDATE); không có ở `GET /don`; có trong `GIA_DA_DOI`.
   - Số dòng trong kế hoạch đúng: `kh/index.js:368`, `061:20` NOT NULL DEFAULT 0.
   - Chỉ chú thích `luc` nói quá (xem LỖI 1).
5. **Đường tiền:**
   - Máy chủ không tin số nào client gửi: SĐT lấy từ token, tổng do máy chủ tính.
   - Báo giá chỉ đọc: `quaCuaKhach` (`quaChaoMung.js:45-48`) và `khaDungVi` (`wallets.js:76-80`) đều chỉ SELECT.
   - `quaKhiTru(quaVi, -soTien)` chính là `Math.min(quaVi, -soTien)` (`viKhach.js:56`), nên ra cùng giá trị với mọi đầu vào, kể cả NaN.
6. **P1:** không có file nào trong `client/src/` bị đổi (`git diff --name-only`).
7. **Đơn giản:**
   - `donApp.js:247`: dựng cả `thanDon(...)` chỉ để hỏi `donKhongDungQua`. Có thể chỉ cần `gio.the || gio.nap`, nhưng cách hiện tại giữ một vị từ chung với chỗ trừ thật, chấp nhận được.
   - `donApp.js:248-249`: `quaCuaKhach` và `khaDungVi` đọc cùng một dòng `pos_wallets` hai lần; gọn hơn là đọc một lần.
   - `donApp.js:289`: có thể tính trường chỉ ở `/gio/bao-gia` và `GIA_DA_DOI` để POST /don đỡ đọc thêm.
   - `quaKhiTru` chỉ bọc một `Math.min`, nhưng đã được chat duyệt Q1. Không có gì sai chỗ.

**NGHIỆM THU:** 4/4 mục có bằng chứng; phần còn chờ bước 11 là `npm test`, `--day-du`, `cong.js chay`.
- A1: B1–B10b (21 ca).
- A2: B2–B5b, B9b/c, B11–B12, B17.
- A3: bảng cửa, khối máy đọc, Ghi chú v35, nhật ký, PHIEN_BAN 35; bài hợp đồng 146·0.
- A4, từng vế:

| Vế | Bằng chứng |
|---|---|
| Có / không quà | B1, B1b, B2 |
| Quà ngay dưới / bằng / ngay trên tổng | B3 / B4 / B5 |
| Thẻ / nạp / trộn món + thẻ → 0 | B8 / B8b / B15 |
| Số báo giá = số trừ thật khi đặt `vi` | `caDatVi`, B13a/b |
| Khách A không đọc đơn B | B14 (404 theo Q2) |
| Đột biến + đối chứng | 13/13 |
| Bài canh hợp đồng | xanh |

**CHƯA SOÁT ĐƯỢC:**
- Không chạy lại `npm test` / `--day-du`, nên các bài cũ khoá danh sách trường (KHMUA1, KHNAP1, KHTHE1…) chưa được xác nhận độc lập; chỉ có số tự khai trong trang_thai.md (170·0).
- Không có tổng lẻ đồng hay giỏ có mã / voucher / phí giao để so số báo giá với phiên.
- Không thử trên Turso thật (độ trễ của các câu đọc thêm).

**BÀI HỌC:**
- KHOÁ: mỗi ca bất biến "không ghi" (B10b) phải đi kèm một đột biến làm nó ĐỎ, vì ca xanh cả trên gốc chưa chứng được gì. Nên thêm vào khuôn `dot_bien.py`. Neo `✗ Bn` trong mẫu đột biến phải có dấu cách hoặc ranh giới từ (luật cho người gác / A17).
- NGUYÊN TẮC (K1): chú thích "một `luc` cho mọi lần đọc" phải nói rõ là lần đọc nào; hàm con tự gọi `getNow()` (như `dangGiu`) thì nằm ngoài lời hứa đó.

## Vòng sửa 1 (lỗi nhẹ — không đụng tiền / bảo mật)
- donApp.js chú thích quaDungDuoc: `luc` chỉ chung cho phép xét HẠN quà; dangGiu tự lấy giờ như giuCho.taoPhien (LỖI 1).
- dot_bien.py thêm `VS-BAO-GIA-CHOT-HET-HAN` (báo giá gọi chotQuaHetHanVi → B10b ĐỎ "2 → 3") — khoá "báo giá không ghi gì" (LỖI 2).
- dot_bien.py neo `VS-QUA-KHI-TRU-GHIVI` thành `✗ B2a ` (LỖI 3). Chạy lại: 14/14 BẮT, đối chứng VIQUA1 60·0 · VIQUA2 34·0.
- NGHI NGỜ làm tròn `ct.total`: datDon đã so `tp.body.phien.tong` (Math.round, giuCho.js:86) `!==` `kq.bao.tong` và đòi `tong_da_xem` nguyên —
  tổng lẻ đồng thì đơn App vốn đã hỏng `GIA_DA_DOI` trước VI-QUA-2; báo giá dùng CÙNG `ct.total` với `tong`. Không đổi; ghi CHƯA KIỂM (không có ca giảm %).
- NGHI NGỜ giỏ món + nạp, ca khả dụng = tổng ± 1, Math.max(0, …): ghi CHƯA KIỂM ở báo cáo 7 mục. Gợi ý "đơn giản" (đọc ví một lần, chỉ tính ở
  /gio/bao-gia) không làm: giữ một vị từ + một đối tượng `bao` chung cho GIA_DA_DOI (thu_KHMUA1 P5 so khoá theo báo giá sống).
