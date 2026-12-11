# VOUCHER-3 — kế hoạch (máy, 08.12.2026, gốc main `f17fa62e`, phiếu `415b290`)

**Nói ngắn:** mình đã đọc lại code thật cho cả 8 ý của mục VOUCHER-3 trong sổ việc. Cả 6 ý phiếu nêu **vẫn còn đúng** trên main hôm nay (không
việc nào sửa giùm), riêng ý (2) đã được QUYEN-RA-1 làm đỡ một nửa. Soát kế hoạch còn tìm thêm một lỗi cùng khuôn ý (6) nặng hơn: voucher giảm 0đ
**bị tiêu mất**. Ý (7) là bài thử chập chờn; ý (8) nằm ngoài Phạm vi (bộ khung đóng băng).
**Bạn cần:** đọc §9 — bốn câu hỏi, mỗi câu có sẵn đề xuất, chỉ cần trả "đồng ý" hoặc chọn khác.

---

## 1. Từng ý — còn đúng không (code đọc trong lượt này; agent soát đọc lại số dòng — khớp)

| Ý | Còn đúng? | Bằng chứng (file:dòng, đọc 08.12) |
|---|---|---|
| (1) giới hạn số voucher ba nơi | **còn** | `server/routes/orders.js:711` `vouchers.length <= 20` · `server/utils/donApp.js:133` `<= 10` · `server/routes/settings.js:256` regex `^\d{1,2}$` + `1…10`. K4 — số mặc định 3 viết cứng: `orders.js:1540`, `server/utils/manKhach.js:222`, `client/src/pages/BanHang/BanHangMoi.jsx:155`, `client/src/pages/CaiDat/MauVoucher.jsx:31,39` (+ `max="10"` :87), gieo dữ liệu `server/nang_cap/026_voucher.js:51` ('3'), bản mẫu `ban_mau_pos/ban_mau_pos.html:327` (ngoài Phạm vi → Phát hiện) |
| (2) MauVoucher lưu N cần quyền gì | **còn câu hỏi**, phần lỗi đã đỡ | `MauVoucher.jsx:27` `duocLuuCaiDat = duocSua && hasPermission('manage_settings')` (QUYEN-RA-1 L13) → ô bị khoá + câu giải thích, không còn 403 bất ngờ. Máy chủ: `settings.js:143` PUT gác `manage_settings`; mẫu `server/routes/rewards.js:39,52` gác `manage_promotions` |
| (3) phiên CK chưa xét `used_count` | **còn** | `server/utils/giuCho.js:110-112` trong giao dịch tạo phiên chỉ đọc `status` của `pos_voucher_grants`, không đọc `used_count / usage_limit`. Phép cùng việc ngoài giao dịch `server/utils/voucherCode.js:118` xét cả hai → hai vị từ lệch (K4 "MỘT vị từ"). Nguồn làm hai cột lệch trên dữ liệu thật: `server/utils/tienDaTra.js:70-76` (huỷ / hoàn) đưa ví về `available` vô điều kiện nhưng chỉ trừ `used_count` khi khớp loại + trị giá (:71) |
| (4) bất biến từng đơn cho voucher | **còn** | `cong_cu/gia_lap/bat_bien.js` có I1–I19 (không I10), không phép nào so `pos_voucher_grants.so_tien_giam` với cột tiền của đơn; `server/utils/doiSoat.js:162-170` (Q19) chỉ cộng tổng ngày |
| (5) hai voucher theo món chồng nhau — phụ thuộc thứ tự món trong giỏ | **còn** | `server/utils/uuDai.js:86` trừ dần `for (const j of v.dong …)` — `v.dong` theo thứ tự giỏ (`orders.js:1560`) |
| (6) voucher % làm tròn ra 0đ báo "không còn món để giảm" | **còn** + **K4 nặng hơn** | `orders.js:908-917` chỉ xét voucher theo món (`!v.dong \|\| v.ship … continue`). Voucher CẢ ĐƠN / SHIP giảm 0đ → không báo, vẫn bị tiêu (`orders.js:1314-1318` ghi `so_tien_giam = 0`). App: báo giá giấu voucher 0đ (`donApp.js:283` lọc `so_tien > 0`) nhưng tạo phiên vẫn gửi nó (`donApp.js:292`) → tiêu mất |
| (7) `thu_gia_lap.js` một ca chập chờn khi chạy song song | **chưa đo** (chưa biết ca nào) | Phát hiện 15.11 của VOUCHER-2; chú thích sẵn `cong_cu/thu_gia_lap.js:306` về T3/T4 đỏ oan dưới tải |
| (8) đề xuất skill: gốc cổng = main | ngoài Phạm vi | sửa `tu_chay/skill_lam_viec.md` — bộ khung đóng băng (LUAT §7). Phiên này đã dùng mốc main `f17fa62e` như chủ quán giao. Không làm, ghi Phát hiện |

---

## 2. Phần (1) — MỘT nguồn cho "tối đa N voucher / đơn"

Lời thường: hôm nay quầy nhận tới 20 mã, App 10 mã, Cài đặt cho đặt 1–10; mặc định 3 viết ở nhiều chỗ. Tiền không lệch (N thật vẫn chặn), nhưng sửa
một chỗ quên chỗ kia là lệch.

- **A (chọn):** `server/utils/voucherCode.js` thêm `VOUCHER_TOI_DA = { mac_dinh: 3, tran: 10 }` + `layToiDaVoucher(db)` (đọc cài đặt; thiếu / hỏng /
  ngoài 1…tran → `mac_dinh`). Ba chỗ chặn dạng (`orders.js:711`, `donApp.js:133`, `settings.js:256` — bỏ regex `\d{1,2}`, dùng `Number.isInteger` +
  `1…tran`) đọc `VOUCHER_TOI_DA.tran` **lúc gọi** (không tách ra lúc `require` — để bài V3-1a đổi được trong tiến trình). Hai chỗ đọc N (`orders.js:1540`,
  `manKhach.js:222`) gọi `layToiDaVoucher`. `026_voucher.js` (đã chạy trên production) giữ nguyên — `mac_dinh` = 3 khớp nó, ghi chú một dòng.
  Quầy: `GET /settings` trả `voucher_toi_da` đã chuẩn hoá (qua `layToiDaVoucher`) + `voucher_toi_da_tran`; `BanHangMoi.jsx` / `MauVoucher.jsx` đọc hai
  số đó, bỏ `|| 3`, `'3'`, `max="10"`. ~22 dòng server, ~5 dòng client + build `dist`.
- B (rút gọn soát đề xuất): chỉ máy chủ; quầy giữ `|| 3` / `max="10"` (gần như không chạy — dòng cài đặt luôn có từ bước 026). Bớt ~5 dòng + một lần
  build, nhưng còn số cứng phía quầy (CLAUDE.md §6 "không viết số cứng"). Không chọn.
- Đổi hành vi duy nhất: quầy gửi 11–20 mã (quầy thật không gửi được — giỏ chặn ở N ≤ 10) nay nhận `400 VOUCHER_SAI_DANG` thay vì lỗi từng mã.
  `/api/kh` không đổi (vẫn ≤ 10, `HOP_DONG_API_KH.md:417`).
- Rủi ro: thấp. Bài nào khoá BẰNG danh sách khoá `GET /settings` thì sửa theo LUAT §6.7.

## 3. Phần (2) — quyền lưu N (CHỈ hỏi, không sửa code nếu Q2 = giữ)
Hiện: người có quyền "Khuyến mãi" sửa được mẫu, nhưng ô "Tối đa N voucher / đơn" và "Mẫu cho ưu đãi khách mới" cần thêm "Cài đặt quán" (ô khoá,
có câu giải thích — QUYEN-RA-1 L13). Phương án:
- **A (đề xuất):** giữ nguyên — N ảnh hưởng mọi đơn (tiền), để người có quyền Cài đặt quán quyết. 0 dòng.
- B: chuyển hai ô sang cửa `PUT /rewards/mau/cai-dat` gác `manage_promotions` (chỉ nhận đúng hai khoá). ~15 dòng server + 3 client + bài thử quyền
  (người chỉ có Khuyến mãi lưu được; không có → 403; khoá khác trong thân → 400). Ra khỏi khuôn QUYEN-RA-1 (PUT /settings = Cài đặt quán).

## 4. Phần (3) — phiên chuyển khoản xét cả lượt của mã
Lời thường: lúc tạo phiên QR / CK tay, máy đọc lại voucher TRONG giao dịch nhưng chỉ nhìn "ví còn available", không nhìn "mã đã hết lượt". Hai cột
lệch nhau (dữ liệu sau huỷ / hoàn — §1, hoặc chen giữa lúc tính và lúc ghi) → phiên vẫn giữ voucher, khách chuyển tiền, tới lúc chốt mới báo lỗi.
- **A (chọn):** tách vị từ `voucherDaDung(v)` trong `voucherCode.js` (`trang_thai !== 'available' || (usage_limit > 0 && used_count >= usage_limit)`);
  `xetVoucherConDung` (:118) và câu đọc `giuCho.js:111` (thêm `JOIN pos_discount_codes` lấy `usage_limit, used_count`) cùng gọi. ~6 dòng.
- B: thêm điều kiện riêng vào giuCho.js. ~3 dòng nhưng hai biểu thức (K4: sẽ lệch lại).
- Rủi ro: K5 — voucher nhiều lượt (`usage_limit` > 1, dữ liệu cũ) còn lượt phải KHÔNG bị chặn → ca riêng.
- KHÔNG làm trong việc này (ghi Phát hiện): sửa nguồn lệch ở `traLuotMa` (`tienDaTra.js:70-76` — vùng huỷ / hoàn CHƯA rà, CLAUDE.md §8); mã khuyến mãi
  chung trong phiên CK không được giữ / xét lượt trong `giuCho.js:109-112` (tới lúc chốt mới báo hết lượt — `orders.js:1285-1290`); `doiQua.js:40,48`
  chỉ xét `status`.

## 5. Phần (4) — bất biến I20 "voucher từng đơn"
Lời thường: mỗi đơn có voucher, số giảm ghi ở từng voucher phải khớp số giảm ghi trên đơn. Thêm phép này vào bộ kiểm giả lập và màn Đối soát.
- **A (chọn):** `bat_bien.js` thêm `I20(q)`: với mỗi đơn có ít nhất một voucher ghi số (`so_tien_giam IS NOT NULL`):
  - `Σ so_tien_giam` voucher SHIP = `o.giam_ship` (BẰNG);
  - `M = Σ so_tien_giam` voucher MÓN; `R = o.discount − o.flash_discount − o.tier_discount − M`: đơn KHÔNG có mã chung (cột `discount_code` rỗng hoặc
    chính là mã voucher của đơn — đường ô mã cũ) → `R = 0` (BẰNG); có mã chung → `R ≥ 0`;
  - từng `so_tien_giam ≥ 0` và nguyên.
  Chiều ngược: đơn chưa huỷ có `giam_ship > 0` mà không voucher ship nào → lệch. Mô tả mở đầu `đơn <mã>:` (khoá ngày như I19).
  `doiSoat.js`: `AP_DUNG_TU.I20` = ngày VOUCHER-2 lên main (tra `git log` lúc làm) + `KHOA.I20` theo khuôn I19. ~30 dòng + 2 dòng.
- B: chỉ thêm I20 vào bài thử VOUCHER-2, không vào bộ giả lập / Đối soát. Ít dòng hơn nhưng LUAT §5 đòi quy tắc đối soát trên màn Đối soát.
- Kéo theo (bài cũ khoá đúng số bất biến — LUAT §6.7–8, có `SỐ CA`): `thu_gia_lap.js` ("18 bất biến" → 19: `DONG_DAT`, T0, T9c), `thu_DOISOAT1.js` A1
  (18 → 19); đọc `thu_DONDEP1.js:134`, `thu_TOCDO1.js:228` (chuỗi giả của tiến trình con — có thể không cần đổi). Chữ đầu `bat_bien.js:2`.
- Đơn cũ trước VOUCHER-2 (`so_tien_giam` NULL) không xét — tránh lệch oan trên production.

## 6. Phần (5) + (6) — tính voucher theo món không phụ thuộc thứ tự giỏ; voucher giảm 0đ

### (5) Ví dụ tính tay (giỏ: M1 33.333đ thuộc nhóm, M0 50.000đ) — agent soát tính lại theo `uuDai.js`, khớp
Voucher A "giảm 40.000đ cho {M0, M1}", voucher B "giảm 30.000đ cho {M1}", gửi A trước B.
- Hôm nay, giỏ xếp [M1, M0]: A trừ M1 trước → M1 còn 0, M0 còn 43.333 → B **giảm 0, báo lỗi VOUCHER_HET_MON**, đơn không lưu.
- Hôm nay, giỏ xếp [M0, M1]: A trừ M0 → M0 còn 10.000, M1 còn 33.333 → B giảm 30.000. Tổng 70.000, khách trả 13.333.
- Cùng giỏ, cùng voucher, chỉ khác thứ tự bấm món → một bên lỗi, một bên giảm 70.000.

- **A (đề xuất — Q4):** khi trừ dần một voucher theo món trên các dòng của nó, trừ **trước** ở dòng mà ÍT voucher theo món **xử lý sau** dùng tới
  nhất; hoà thì xếp theo "chữ ký" của dòng = danh sách voucher xử lý sau dùng tới dòng đó (không theo vị trí trong giỏ). "Xử lý sau" theo đúng thứ tự
  tính (`uuDai.js:77`: voucher TIỀN trước, rồi voucher %), không theo thứ tự gửi — gửi [P% {M1}, A tiền {M0, M1}] thì A vẫn tính trước và phải thấy
  P đứng sau. Hai dòng cùng chữ ký thì cùng tập voucher sau dùng tới, chia giữa chúng không đổi số của voucher sau (`coSo` chỉ cộng `conDong`,
  `uuDai.js:76`) → kết quả hoàn toàn không phụ thuộc thứ tự giỏ. Ví dụ trên: A trừ M0 trước → B giảm 30.000, tổng 70.000 **ở mọi thứ tự giỏ**.
  Vẫn phụ thuộc thứ tự GỬI voucher (luật 08.11 — giữ). ~12 dòng, chỉ trong `uuDai.js` (soát rút gọn: không cần gửi khoá món từ `orders.js`;
  `giaHang.js:18` gọi `tinhUuDai` không voucher — không ảnh hưởng).
- B: chia theo tỉ lệ tiền còn lại từng dòng (làm tròn phần dư lớn nhất). Có làm tròn, bill khó giải thích, ~20 dòng.
- C: chặn hẳn hai voucher theo món chồng nhau (lỗi mới). ~6 dòng nhưng bỏ một cách dùng đang hợp lệ (K5) — không đề xuất.
- Hợp đồng: số App thấy đổi ở ca hiếm này → ghi trong nhật ký cùng lần với (6).

### (6) Voucher giảm 0đ
Ví dụ: M1 33.333đ; voucher A "giảm 33.300đ cho M1", voucher B "giảm 1% cho M1" → B tính trên 33đ còn lại = 0,33 → làm tròn 0đ. Hôm nay báo
"Voucher B không còn món để giảm" — sai, món vẫn còn 33đ.
K4 cùng khuôn (nặng hơn, đụng tiền khách): voucher **cả đơn** hoặc **ship** giảm 0đ thì hôm nay KHÔNG báo gì và voucher **bị tiêu** với 0đ.
Ví dụ: đơn 15.000đ, ba voucher "giảm 10.000đ cả đơn" → 10.000 + 5.000 + **0** — voucher thứ ba mất trắng. Phí giao 30.000đ, ba voucher ship
20.000đ → 20.000 + 10.000 + **0**. App: báo giá giấu voucher 0đ nhưng vẫn gửi nó khi đặt → tiêu mất.
- **A (đề xuất — Q1, Q3):** `tinhVoucher` trả thêm `co_so[]` (tiền làm cơ sở của từng voucher, ~2 dòng `uuDai.js`); MỘT phép trong `orders.js` (thay
  vòng Q24 hiện có, đặt SAU lần tính lại phí Ahamove GIAO-MA-1 `orders.js:952` — `giamVoucher` dùng ở :948 vẫn đúng vì voucher 0đ góp 0; `maChoDon`
  chỉ đọc): voucher giảm 0đ → **không tiêu**.
  - Lời: theo món mà cơ sở = 0 → giữ `VOUCHER_HET_MON` (câu cũ đúng); còn lại (làm tròn ra 0, cả đơn, ship) → mã mới `VOUCHER_KHONG_GIAM`
    "Voucher <MÃ> không giảm thêm được trên đơn này (0đ) — bỏ ra để dùng lần sau".
  - Cách báo theo đường: POST quầy 400 (như Q24) · tinh-thu + báo giá App MỀM (`voucher_loi`) · ô mã cũ MỀM · tạo phiên CK (`giuCho.js:85`
    `chiTinh`) 400 — chưa thu tiền · **chốt phiên (khách đã chuyển tiền): MỀM — bỏ voucher 0đ khỏi đơn, không tiêu, đơn vẫn ghi** (tổng không
    đổi vì voucher đó góp 0đ; không để "khách trả tiền rồi mới báo lỗi"). Ca Q24 (theo món hết món) ở chốt phiên hiện là 400 — đề xuất đổi theo cùng
    luật MỀM ở chốt phiên (Q1).
  - `donApp.js:283` bộ lọc `so_tien > 0` thành thừa → bỏ (1 dòng).
  - ~14 dòng `orders.js` + 2 `uuDai.js` + 1 `donApp.js`; hợp đồng: **số kế tiếp lúc gộp** (hôm nay `PHIEN_BAN: 44`; v44 ghi "đứng sau v43 đang chờ
    gộp" — việc khác có thể lấy 45 trước) + nhật ký + thư App KH (`viec/VOUCHER-3/THU_APPKH.md`).
- B: chỉ đổi câu cho ca % theo món (đúng chữ phiếu), để nguyên voucher cả đơn / ship bị tiêu 0đ → ghi Phát hiện. ~4 dòng. Không đề xuất: khách mất voucher.

---

## 7. Phần (7) — `thu_gia_lap.js` chập chờn
- Đo trước (K1): chạy `thu_gia_lap.js` song song với 3 bài nặng, 5 lần, giữ NGUYÊN đầu ra (không `tail`) trong thư mục nháp → tìm dòng `✗`.
- Ca đỏ do bài (đua trong chính bài, dọn thư mục chung…) → sửa bài; bằng chứng đỏ = cách chạy song song tái hiện được, ghi vào `bang_chung_do.txt`;
  đột biến đưa đúng lỗi cũ trở lại (K3 TACH-GL).
- Ca đỏ do ngưỡng thời gian (T3/T4 — `:306` đã ghi) → **không nới** (K8), ghi số đo + báo chủ quán.
- Không tái hiện được trong 5 lần → ghi **CHƯA KIỂM**, không đếm là phép (K3), không sửa mò.

## 8. Bài thử, đường song song, luồng hợp lệ

**Bài thử** — thêm mục `[V3]` vào `cong_cu/thu_VOUCHER2.js` (dùng lại khung máy chủ thật + `mocTruocTx` + `phat` / `ban` sẵn có; file mới phải chép
~150 dòng khung — tiêu chí 3 "dùng lại"). LUAT §3 "file > 500 dòng tách theo việc": bài đã 1.409 dòng — chủ quán muốn file riêng
`thu_VOUCHER3.js` thì nói ở Q4. Ca I20 bộ dữ liệu tay vào `thu_gia_lap.js` (khuôn LUOI-1 sẵn có).

| Nghiệm thu | Ca (đỏ trên gốc `f17fa62e` → xanh) |
|---|---|
| (1) một nguồn | V3-1a đặt `VOUCHER_TOI_DA.tran = 2` trong tiến trình → quầy 3 mã `VOUCHER_SAI_DANG`, App 3 mã `YEU_CAU_KHONG_HOP_LE`, Cài đặt N=3 → 400 (gốc: không có hằng → đỏ). V3-1b xoá dòng cài đặt + `mac_dinh = 4` → `kiemVoucherDon`, màn khách, `GET /settings` cùng N=4. V3-1c `GET /settings` trả `voucher_toi_da_tran` = tran; màn Cài đặt chạy thật (khung màn hình sẵn có) không còn `max="10"`. K5: V3-1d N=10 gửi 10 mã hợp lệ → không bị chặn dạng; Cài đặt N=10 và N=1 lưu được, 0 và 11 → 400 |
| (2) quyền | chỉ hỏi (Q2). Chọn B → ca quyền như §3 |
| (3) phiên CK | V3-3a `mocTruocTx` đặt `used_count = usage_limit` (ví còn available) → tạo phiên 400 `VOUCHER_DA_DUNG`, 0 phiên chờ (gốc: 200, phiên giữ voucher hết lượt). V3-3b dữ liệu lệch có sẵn TRƯỚC khi tạo phiên (ví available, mã hết lượt) → 400 ngay ở phép ngoài giao dịch (khoá vị từ chung). **Hai người cùng bấm:** Q16d (đơn quầy chen trước giao dịch tạo phiên) + Q16f (hai phiên) giữ xanh. K5: V3-3c mã `usage_limit = 5, used_count = 3` → phiên 200 |
| (4) I20 | `thu_gia_lap.js` bộ tay: sạch (đơn 2 voucher món + 1 ship + mã chung; đơn ô mã cũ) · ship lệch 1đ · món lệch 1đ (không mã chung) · R < 0 có mã chung · `giam_ship` > 0 không voucher ship · `so_tien_giam` âm · đơn cũ NULL không xét (đỏ trên gốc: không có I20). `thu_VOUCHER2` I4 (:776): thêm I20 trên mọi đơn thật → 0 dòng; đột biến `VS-V3-GHI-SO-TIEN` (ghi sai `so_tien_giam` ở `orders.js`) → I20 bắt. `thu_DOISOAT1`: I20 có `KHOA` + `AP_DUNG_TU`, A1 = 19 |
| (5) thứ tự giỏ | V3-5a gọi thẳng `tinhUuDai` với MỌI hoán vị dòng (ví dụ §6 + bộ số lẻ: B = 15% cho M1 → 33.333 × 15% = 4.999,95 → **5.000**) → cùng `giam_voucher` = số tính tay (gốc: hoán vị [M1, M0] ra 0). V3-5c gửi [P% {M1}, A tiền {M0,M1}] (thứ tự xử lý ≠ thứ tự gửi) → mọi hoán vị giỏ cùng số tính tay. V3-5b POST quầy hai thứ tự giỏ → cùng tổng 13.333; V3-5d báo giá App (`/api/kh/gio/bao-gia`) hai thứ tự → cùng số. K5: Q24a–e (cùng tập món) giữ xanh |
| (6) 0đ | V3-6a % theo món làm tròn 0 → `VOUCHER_KHONG_GIAM`, câu mới (gốc: `VOUCHER_HET_MON` "không còn món"). V3-6b ba voucher cả đơn trên đơn 15.000 → POST 400, voucher thứ ba vẫn available, lượt 0 (gốc: 200 + tiêu 0đ). V3-6c ba voucher ship trên phí 30.000 → như trên. V3-6d tinh-thu + báo giá App MỀM (`voucher_loi`), đặt đơn App không tiêu voucher 0đ. V3-6e voucher ship 0đ do mã Ahamove "cho khách" phủ hết phí (phép sau lần tính lại). V3-6f chốt phiên có voucher thành 0đ (dựng bằng `mocTruocTx`) → đơn ghi, voucher đó không tiêu, tổng không đổi. K5: voucher giảm 1đ vẫn qua và tiêu |
| Hợp đồng + thư App KH | `thu_HOPDONG_KH` canh `VOUCHER_KHONG_GIAM` có trong danh sách mã của hợp đồng (:651, :742) và `PHIEN_BAN` tăng; thư `THU_APPKH.md` — máy không kiểm được nội dung đọc hiểu (CHƯA KIỂM: chủ quán chuyển cho App KH) |
| (7) chập chờn | như §7: có ca tái hiện → bằng chứng đỏ + đột biến; không → CHƯA KIỂM |
| Số tiền nguyên, so số tính tay | mọi ca trên so với số viết tay trong bài, có phân số lẻ (V3-5a 4.999,95) |
| App = quầy cùng một hàm | V3-5d, V3-6d qua `/api/kh` (donApp → taoDon) cùng phép với quầy |

**Đường song song (K4) phải canh:** `tinh-thu` · `POST /orders` · tạo phiên + chốt phiên (`giuCho` / `thanh-toan`) · `/api/kh` báo giá + tạo đơn
(donApp) · màn khách (`manKhach.js` N) · ô mã cũ (voucher gửi ở `discount_code`) · lần tính lại GIAO-MA-1. Chỗ tiêu voucher duy nhất `orders.js:1314-1318`
(+ nhánh phòng thủ :1301). Hoá đơn / hoàn / đối soát đọc số đã lưu — không cùng khuôn tính.

**Luồng hợp lệ phải KHÔNG bị chặn (K5), mỗi luồng một ca:** một voucher theo món · hai voucher cùng tập món (Q24) · voucher cả đơn + theo món · voucher
tiền lúc Flash · voucher ship giảm một phần · voucher giảm 1đ · voucher nhiều lượt còn lượt (phiên CK) · N = 10 với 10 mã · đơn cũ không voucher (I20
không xét) · voucher ở ô mã cũ. Toàn bộ `thu_VOUCHER2` cũ (146 ca) + `thu_UUDAI1`, `thu_P20`, `thu_HOPDONG_KH`, `thu_gia_lap` giữ xanh.

**Đột biến** (`viec/VOUCHER-3/dot_bien.py`, mỗi chỗ vá ≥ 1 VS + 1 BV, có ĐỐI CHỨNG): `BV-V3-TRAN-ORDERS` · `BV-V3-TRAN-DONAPP` · `BV-V3-TRAN-CAIDAT` ·
`BV-V3-MACDINH-MANKHACH` · `VS-V3-TRAN-CONG-MOT` · `BV-V3-GIU-LUOT` · `VS-V3-GIU-LUOT-LON-HON` · `BV-V3-I20-SHIP` · `BV-V3-I20-MON` ·
`VS-V3-I20-NOI-BANG` · `VS-V3-GHI-SO-TIEN` · `BV-V3-THU-TU` · `VS-V3-HOA-THEO-VI-TRI` · `VS-V3-SAU-THEO-GUI` · `BV-V3-CAU-0D` · `BV-V3-KHONG-GIAM-CA-DON` ·
`BV-V3-KHONG-GIAM-SHIP` · `VS-V3-0D-TRUOC-AHA` · `VS-V3-CHOT-PHIEN-CUNG`. (Có thể thêm khi làm; không bớt.)

**Ngân sách (máy tự ước):** server ~95 dòng · client ~6 + `dist` · bài thử ~300 · hợp đồng ~12 · thư App KH 1 file. Đổi cấu trúc DB: **không**.
Soát bảo mật (phiếu: có): chạy `/soat-bao-mat` cho cả nhánh; đổi vùng quyền chỉ khi Q2 = B.

**Phát hiện sẽ ghi (ngoài Phạm vi / ngoài việc):** `ban_mau_pos/ban_mau_pos.html:327` `VOUCHER_TOI_DA=3` (bản vẽ đã chốt — chủ quán sửa) · nguồn lệch
`traLuotMa` · mã chung không được giữ trong phiên CK · ý (8).

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần "đồng ý")
- **Q1 (ý 6, mở rộng K4):** voucher CẢ ĐƠN / SHIP giảm 0đ hôm nay bị tiêu mất mà không báo. Mình đề xuất: **không tiêu**; lúc chưa thu tiền thì báo
  quầy / App bỏ voucher đó ra (giống Q24); lúc chốt phiên chuyển khoản (khách đã chuyển tiền) thì **tự bỏ voucher 0đ, đơn vẫn ghi, voucher còn
  nguyên** (tổng không đổi) — cả ca Q24 ở chốt phiên cũng đổi theo. Đồng ý?
- **Q2 (ý 2):** ô "Tối đa N voucher / đơn" và "Mẫu cho ưu đãi khách mới" — đề xuất **giữ cần quyền "Cài đặt quán"** (N đổi tiền mọi đơn). Hay chuyển
  sang quyền "Khuyến mãi" (phương án B §3)?
- **Q3 (ý 6):** lỗi mới `VOUCHER_KHONG_GIAM`, câu "Voucher <MÃ> không giảm thêm được trên đơn này (0đ) — bỏ ra để dùng lần sau" → hợp đồng App KH
  lên số kế tiếp + thư cho App KH. Đồng ý câu chữ?
- **Q4 (ý 5):** luật trừ dần "dòng ít voucher xử lý sau dùng tới thì trừ trước; hoà theo chữ ký dòng" (phương án A §6) — đồng ý? Và bài thử: thêm mục
  vào `thu_VOUCHER2.js` (đề xuất) hay file riêng `thu_VOUCHER3.js`?

---

## 10. SỬA KẾ HOẠCH theo chủ quán trả lời 10.12 (phiếu `6b8c04c` — Q2, Q4 đồng ý; Q1 + Q3 ĐỔI) — làm luôn, không chờ duyệt lại

**Q1 + Q3 mới — voucher không dùng được thì MỜ, KHÔNG CHO CHỌN, lý do ngay dưới** (thay §6 "(6) A" và Q1/Q3 cũ):
- **MỘT hàm xét một voucher** `xetMotVoucher(ma, ctx, dem)` tách từ khối `sai` của `kiemVoucherDon` (`orders.js:1537-1574`) — `kiemVoucherDon` chỉ còn
  vòng gọi nó (K4: không viết điều kiện thứ hai). Lý do = câu SẴN CÓ của từng điều kiện (đã có trong bản mẫu đã chốt `ban_mau_pos/thu/thu_voucher.js`:
  "Voucher giao hàng chỉ dùng cho đơn giao", "Đơn chưa đủ tối thiểu …", "Mỗi đơn chỉ dùng một voucher giảm %", "Mỗi đơn dùng tối đa N voucher"…) — không
  đổi chữ cũ; thêm lý do **0đ**: `VOUCHER_KHONG_GIAM` "Không giảm được trên đơn này (0đ)"; theo món đã bị voucher trước giảm hết giữ `VOUCHER_HET_MON`.
- **Xét mọi voucher của khách** (chỉ chế độ tinh-thu — quầy `POST /tinh-thu`, App `bao-gia`, màn khách đều đi `taoDon` tinhThu): sau lần tính cuối
  (sau tính lại phí Ahamove), `vouchers_xet = [{ ma, dung_duoc, ly_do }]` cho mọi dòng ví `available` của SĐT (bỏ dòng `xetVoucherConDung` từ chối — ví
  không hiện): voucher đang chọn → kết quả thật (giảm > 0 / lỗi của nó); voucher chưa chọn → `xetMotVoucher` với số đã nhận + số voucher % hiện có
  (lý do "đủ N", "một voucher %"…), qua thì tính thử `tinhUuDai` với danh sách đang nhận + voucher đó (hàm thuần, không đọc DB thêm) → 0đ là
  `VOUCHER_KHONG_GIAM` / `VOUCHER_HET_MON`. `uuDai.tinhVoucher` trả thêm `co_so[]` để tách hai mã 0đ.
- **Máy chủ chốt chặn** (một phép 0đ thay vòng Q24 `orders.js:905-917`, đặt SAU tính lại GIAO-MA-1): voucher 0đ không bao giờ bị tiêu. POST quầy / tạo
  phiên → 400 `{ error: "Voucher <MÃ>: <lý do>", code, ma }` (như mọi lỗi voucher); tinh-thu / báo giá MỀM (`voucher_loi`); ô mã cũ MỀM (`ma_loi`);
  **chốt phiên** (khách có thể đã chuyển tiền) → mọi voucher lỗi (kể cả 0đ) MỀM: bỏ khỏi đơn, không tiêu, đơn vẫn ghi nếu tổng khớp (bỏ voucher 0đ không đổi
  tổng; voucher còn tiền mà lỗi thì tổng lệch → phép đối chiếu tiền sẵn có chặn như hôm nay).
- **Quầy** `ChipVoucher.jsx`: nhận `xet` (từ `mayChu.vouchers_xet` của tinh-thu sẵn có — không gọi thêm); chip chưa chọn mà `dung_duoc === false` →
  mờ + `disabled` + lý do nhỏ ngay dưới; `BanHangMoi.jsx` `latVoucher` chặn luôn (không lật voucher mờ — chặn ở hàm, không chỉ ở nút). Giỏ đổi → tinh-thu
  chạy lại → xét lại.
- **Màn khách** (đường song song, `manKhach.js`): `dungLai` giữ `S.xet` từ `vouchers_xet`; `lat` từ chối chọn voucher `dung_duoc === false` (409, code của
  điều kiện, câu lý do) ở cả nhân viên chạm lẫn khách chạm; `ly_do` trả cho màn khách có thêm lý do của voucher mờ (màn khách client ngoài Phạm vi — đã
  hiện `ly_do` dưới thẻ, lớp `mk-vc-loi`).
- **App**: `POST /gio/bao-gia` trả thêm `vouchers_xet[] { ma, dung_duoc, ly_do }`; bỏ lọc `so_tien > 0` (`donApp.js:283`) vì voucher 0đ không còn trong
  `vouchers`. Hợp đồng: số kế tiếp (TẠM, chat đánh lại lúc gộp) + nhật ký + `VOUCHER_KHONG_GIAM`; thư App KH `viec/VOUCHER-3/THU_APPKH.md`.
- **Q4 (5):** phương án A §6 — chữ ký dòng theo thứ tự XỬ LÝ. **Q2:** giữ quyền — không sửa code.
- **Bài thử:** máy chọn — thêm mục `[V3]` vào `thu_VOUCHER2.js` (dùng lại khung); I20 bộ tay vào `thu_gia_lap.js`.

**Ca thêm cho phần đổi** (ánh xạ phiếu "K5 … ca phải KHÔNG mờ cho từng loại; đột biến bỏ lý do 0đ · chip mờ mà vẫn chọn được"):
- V3-X1 tinh-thu có `vouchers_xet` cho MỌI voucher ví (đã chọn + chưa chọn) với `dung_duoc` / `ly_do` đúng từng điều kiện: ship ở đơn tại quán · chưa đủ
  tối thiểu · % thứ hai · % lúc Flash · đủ N · nhóm không có món · 0đ (ship phí 0, % làm tròn 0, cả đơn hết tiền) — so ĐÚNG câu.
- V3-X2 K5 "phải KHÔNG mờ": mỗi loại hợp lệ (tiền cả đơn · % cả đơn · theo món · nhóm có món · ship đơn giao · voucher đang chọn) → `dung_duoc: true`.
- V3-X3 App `bao-gia` có `vouchers_xet` cùng giá trị quầy (cùng hàm).
- V3-X4 màn khách: chạm voucher mờ → 409 + lý do, `chon` không đổi; voucher dùng được vẫn chạm được.
- V3-X5 quầy (khung màn hình thật): chip mờ `disabled` + lý do dưới; bấm (gọi `onLat`) không thêm vào chọn; chip dùng được bấm được.
- V3-X6 chốt phiên có voucher thành 0đ → đơn ghi, voucher còn `available`, lượt 0.
- Đột biến thêm: `BV-V3-LY-DO-0D` (bỏ lý do 0đ trong xét) · `VS-V3-CHIP-MO-VAN-CHON` (chip mờ mà vẫn gọi lật) · `BV-V3-MAN-KHACH-CHAN` ·
  `VS-V3-XET-KHONG-DEM` (xét voucher chưa chọn không tính số đã nhận).

**Phát hiện (ngoài Phạm vi):** bản mẫu `ban_mau_pos/` còn vẽ "chọn rồi viền đỏ" — cần chủ quán cập nhật bản vẽ theo luật mới; client màn khách
(`client/src/pages/ManKhach*`) chưa vẽ mờ (máy chủ đã chặn chạm).
**Hạn:** cổng ĐẠT trước 18:00 11.12; không kịp phần App thì gộp quầy + máy chủ trước, báo chat.

## 11. Phiên 11.12 — chat trả lời Q-A…Q-D (phiếu e8883b95): làm I20, không đổi phần khác
- Q-A: Phạm vi đã ghi đúng tên `cong_cu/gia_lap/bat_bien.js` + `cong_cu/thu_gia_lap.js` → dán I20 theo `I20_cho_pham_vi.md` (§5 phương án A):
  - `bat_bien.js` thêm `I20`, chữ đầu 18 → 19;
  - `doiSoat.js` thêm `AP_DUNG_TU.I20 = '2026-11-15'` và `KHOA.I20`;
  - `thu_DOISOAT1.js` thêm A1 19 và dòng C4 I20;
  - `thu_gia_lap.js` thêm ca "đơn đã hoàn không báo";
  - `thu_VOUCHER2.js` thêm ca V3-4 (I20 trên mọi đơn thật của bài);
  - `dot_bien.py` thêm đường chạy `thu_gia_lap` / `thu_DOISOAT1` và đột biến I20.
- Kéo theo, đo trước: `thu_DOISOAT1` H2 đếm số câu SQL. I20 là một câu SELECT cố định (lượt sạch 60 → 61), không câu theo dòng → nền trần
  53 → 54, ghi lý do ngay dòng đó. Đây là tiền lệ sẵn của chính bài: DOI-DIEM-1, VI-QUA-1, QUA-TANG-1 mỗi việc +1 câu cố định.
- Q-B, Q-C, Q-D: giữ hành vi đang chạy — không đổi code. Q-C ghi Phát hiện.
- Phát hiện 1 (bản mẫu `ban_mau_pos/`): chat cho sửa, nhưng `ban_mau_pos/**` không có trong `## Phạm vi` → không sửa (cổng kiểm Phạm vi), ghi lại.

