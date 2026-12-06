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

## Bài học (bước 11)

### Sự cố gom được
1. Stop hook đỏ 3 bài cũ (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) vì kho NÔNG — `git log cbbb809..HEAD` "bad revision"; sau `--unshallow` xanh.
2. Hai lần sửa bài thử trước khi xanh — bài đoán luồng chưa đọc code: B11c dựng `qua_amount` NULL (cột NOT NULL DEFAULT 0, nang_cap/061:20);
   B9f đặt `vi_qr` khi ví đủ tiền (giuCho.js chặn `CACH_KHONG_KHOP`).
3. Tự soát trước /ra-soat bắt: khối `quaKhiTru` chen GIỮA chú thích và thân `donKhongDungQua`; chú thích "Gọi ở ĐÚNG hai chỗ" thành sai khi thêm chỗ gọi thứ ba.
4. /ra-soat (ĐẠT) bắt 3 lỗi nhẹ: chú thích `luc` nói rộng hơn code; ca "báo giá không ghi" (B10b) xanh cả trên gốc mà không có đột biến làm nó đỏ;
   neo đột biến `✗ B2` thiếu dấu cách.
5. Người gác chặn 5 lệnh (đều do cách viết lệnh, không do nội dung): biến `$D` làm đích ghi (B-DICHCHU); `python3 - <<EOF` + lệnh khác (B-PHANTICH);
   `grep -v "^ *$"` (B-PHANTICH, `$"…"`); `grep -rn … .` đọc tới `.replit` (B-BIMAT-CHU); chạy bài thử chứa chữ SECRET khi chưa commit (B-BIMAT-CHU).
6. Vượt ngân sách bài thử: thu_VIQUA2.js 321 dòng / ~150 (khung dựng máy chủ + payOS giả ~120 dòng chép khuôn thu_KHMUA1). Code ~30 dòng / ~60.

### Xếp ngăn
- (1) **KHOÁ** — ngoài Phạm vi (bài cũ + khung). Đề xuất: bài thử dùng `git log <sha>..HEAD` (thu_BH2.js, thu_SAOLUUDEM1.js, thu_NDAPI1.js) gọi
  `git rev-parse --is-shallow-repository` trước; `true` → báo ĐỎ với lời "kho nông — chạy git fetch --unshallow origin <nhánh>" thay vì lỗi git trần.
  Ca đỏ: chạy bài trong bản sao `git clone --depth 1`. Cần `## Bài thử cũ sửa` (bài cũ đổi vẫn xanh trên gốc) — gom vào phiếu HOC sau.
- (2) **BỎ** — đã có ở K1 ("tên bảng, cột, script… tra trong code") và K5 (liệt kê luồng trước khi viết ca); lần này bắt được ở lượt chạy đầu, không tốn vòng soát.
- (3) **NGUYÊN TẮC** — K1 bổ sung (ngoài Phạm vi — đề xuất cho KHUON_LOI.md, mục K1 dòng TU-CHAY-6): "Thêm chỗ gọi mới cho hàm có chú thích LIỆT KÊ chỗ
  gọi ('gọi ở ĐÚNG hai chỗ', 'Dùng ở …') → grep tên hàm trong chú thích, sửa cùng commit. Chèn hàm mới: đặt TRÊN khối chú thích của hàm kề, không
  chen giữa. Đã gây: VI-QUA-2 donKhongDungQua / khaDungVi."
- (4a) **BỎ** — chú thích `luc` là một lần nói quá; K1 TU-CHAY-6 đã có ("Chú thích trong code cũng là khẳng định").
- (4b) **KHOÁ** — ngoài Phạm vi (`tu_chay/cong.js`, khung đóng băng tới khai trương — làm sau). Đề xuất: phép A18 đòi mỗi ca thử có tên trong
  `bang_chung_do.txt` mà XANH trên gốc (vd `✓ B10b`) phải được ít nhất một đột biến trong `dot_bien.py` dùng làm mẫu bắt. Ca đỏ: dot_bien.py VI-QUA-2
  bản trước vòng sửa 1 (không có `✗ B10b `).
- (4c) **KHOÁ** — ngoài Phạm vi (`tu_chay/cong.js` A17). Đề xuất: mẫu `r'✗ <mã>'` của đột biến phải kết thúc bằng dấu cách hoặc `\b`. Ca đỏ: `r'✗ B2'`.
- (5) **BỎ** — người gác chặn đúng luật đã ghi trong skill (lệnh script đứng một mình, đích ghi viết thẳng, commit trước khi chạy bài có chữ bí mật);
  làm lại theo hướng dẫn ngay, không tốn kết quả.
- (6) **BỎ** — ngân sách thử không tính khung dựng máy chủ dùng chung; đề xuất (ghi chú cho chat soạn phiếu): việc /api/kh có đặt đơn thật ước ~300 dòng thử.

### Dọn (11.3)
- Không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md mà việc này thêm phép kiểm làm thay. KHUON_LOI.md không đổi (không vượt `khuon_loi_toi_da`).

## Báo cáo 7 mục

VIỆC:        VI-QUA-2 — /api/kh báo phần trả bằng Quà chào mừng (báo giá + đơn) để App hiện dòng "Trả bằng Quà chào mừng"
ĐÃ SỬA:      server/utils/viKhach.js:54-56 — hàm chung `quaKhiTru(quaVi, soTru)` (quà trừ trước); chú thích donKhongDungQua (:58-60) thêm chỗ đọc thứ ba
             server/routes/wallets.js:10,72,126 — ghiVi gọi `quaKhiTru` thay `Math.min` cùng giá trị; chú thích khaDungVi
             server/utils/donApp.js:38-40,245-252 (hàm ở :248-252) — `quaDungDuoc` (min quà còn hạn với phần tài khoản giữ = min(khả dụng, tổng); thẻ / nạp → 0; chỉ đọc)
             server/utils/donApp.js:290 — báo giá `qua_chao_mung_dung_duoc`; :319,323 traDon `tra_qua_chao_mung`; :529-531 chiTietDon `tra_qua_chao_mung`
             HOP_DONG_API_KH.md — PHIEN_BAN 35 (tạm), 3 dòng bảng cửa, khối máy đọc (`phien_ban` + 3 `tra`), "Ghi chú v35", nhật ký v35
             kiem_tra_truoc_khi_giao.js:525 — đăng ký thu_VIQUA2.js (chỉ THÊM)
BÀI THỬ:     cong_cu/thu_VIQUA2.js trên gốc → ĐỎ 2 đạt · 32 hỏng (mọi ca có trường mới; xanh B10b, B13c là ca bất biến); sau vá → XANH 34 · 0.
             Đột biến viec/VI-QUA-2/dot_bien.py: 14/14 BẮT, đối chứng thu_VIQUA1 60·0, thu_VIQUA2 34·0. thu_HOPDONG_KH.js 146·0.
             npm test -- --day-du ở HEAD: PASS 170 · FAIL 0 · CẢNH BÁO 1 (cũ: packages.js:196, ngoài Phạm vi).
             Nghiệm thu đếm đủ:
             - A1 báo giá: B1/B1b (không quà → 0), B2–B5b (có quà, ngay dưới / bằng / ngay trên tổng), B7/B7b (hết hạn, đúng mốc → 0), B8/B8b/B15
               (thẻ / nạp / món + thẻ → 0), B9–B9f (ví ít hơn tổng, phần đang giữ), B10/B10b (không ghi gì; đột biến VS-BAO-GIA-CHOT-HET-HAN); cùng hàm
               trừ ví: VS-QUA-KHI-TRU đỏ CẢ thu_VIQUA2 B2 lẫn thu_VIQUA1 B2a.
             - A2 đơn: B2–B5b + B13 (POST /don = GET /don/:ma = qua_amount), B9b (vi_qr chưa có đơn thật → 0), B9c (QR về → đúng số), B11/B11b/B11c
               (không quà / QR thuần / xem theo mã bill → 0), B11d (gửi lại cùng khoá → cùng số), B12 (huỷ giữ số), B17 (duyệt hoàn giữ số).
             - A3 hợp đồng: HOP_DONG_API_KH.md v35 + thu_HOPDONG_KH.js 146·0.
             - A4: thu_VIQUA2.js đỏ trên gốc (bang_chung_do.txt, SỐ CA 34); ca biên B3/B4/B5; thẻ / nạp B8/B8b; số báo giá = số đơn thật trừ khi đặt `vi`
               (caDatVi mọi ca B2–B5b, B12a, B13a/b, B17a); khách A không đọc đơn B → 404 KHONG_THAY_DON (B14 — chat duyệt Q2 thay 403); hai đơn liên
               tiếp B13 (tổng quà = quà gốc); đột biến + đối chứng 14/14; npm test, --day-du xanh; cong.js chay (dòng dưới); bài canh hợp đồng xanh.
ĐÃ RÀ K4:    grep "bao:" donApp.js → 1 chỗ dựng báo giá (GIA_DA_DOI dùng lại cùng đối tượng, 2 chỗ); grep "traDon(" → 4 chỗ gọi, cùng một hàm;
             grep "Math.min(quaVi" server/ → 1 chỗ (ghiVi), đã đổi sang quaKhiTru; grep "qua_amount" orders.js → chỉ INSERT, không UPDATE (huỷ / hoàn giữ số);
             dsDon (GET /don) cố ý không thêm (ngoài nghiệm thu, ghi ở Ghi chú v35).
CHƯA KIỂM:   - Tổng lẻ đồng (giảm %) / giỏ có mã, voucher, phí giao: không có ca so số báo giá với phiên (cùng `ct.total` với `tong`; tổng lẻ thì đơn App vốn đã
               GIA_DA_DOI trước việc này).
             - Giỏ trộn món + nạp: không có ca (chỉ món + thẻ B15).
             - Ngưỡng "khả dụng = tổng ± 1": chỉ có ca khả dụng < tổng (B9, B9f) và = 0 (B9d).
             - `Math.max(0, khaDungVi)` trong quaDungDuoc: không có đột biến — khả dụng âm chỉ khi quà đã hết hạn, lúc đó quaCuaKhach trả null.
             - Đơn quầy có ví mẹ: `tra_qua_chao_mung` gồm quà ví mẹ (Q4 — chat duyệt, ghi ở Ghi chú v35) — không có ca thử.
             - Turso thật: báo giá đọc thêm 1–3 câu (cả trong POST /don) — độ trễ chưa đo. Máy không thử trên điện thoại / App thật.
GIT:         f822045a VI-QUA-2: bao cao soat vong 1 (DAT) + vong sua 1
             bc4a0074 VI-QUA-2: soat vong 1 — dot bien VS-BAO-GIA-CHOT-HET-HAN, neo B2a (14/14)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 1 · BỎ 4 — chi tiết ở ## Bài học (đều là đề xuất ngoài Phạm vi, máy không tự làm)

## Cổng (bước 11.4)
- `npm test -- --day-du` ở HEAD f822045a: PASS 170 · FAIL 0 · CẢNH BÁO 1 (cũ: packages.js:196).
- `node tu_chay/cong.js chay . 7086f19d^ HEAD viec/VI-QUA-2`:
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: f822045a

## Chat bàn 46 soát lần cuối (05.12.2026 23:00)
- Ghép main 049a01ab (gồm GIAO-MA-1 v33). Hợp đồng /api/kh: số tạm v35 → **v34** (nhật ký, bảng cửa, khối máy đọc, "Ghi chú v34").
- thu_HOPDONG_KH 146·0 · thu_VIQUA2 34·0 · thu_VIQUA1 60·0 · thu_GIAOMA1 101·0. `--day-du` PASS 170 · FAIL 1 (thu_NDAPI1 — môi trường máy chat, main cùng lỗi) · CẢNH BÁO 1 (cũ).
HEAD ĐÃ KIỂM: bb38fcac
