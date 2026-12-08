# VOUCHER-3 — kế hoạch (máy, 08.12.2026, gốc main `f17fa62e`, phiếu `415b290`)

**Nói ngắn:** mình đã đọc lại code thật cho cả 8 ý của mục VOUCHER-3 trong sổ việc. Cả 6 ý phiếu nêu **vẫn còn đúng** trên main hôm nay (không
việc nào sửa giùm), riêng ý (2) đã được QUYEN-RA-1 làm đỡ một nửa. Ý (7) là bài thử chập chờn; ý (8) nằm ngoài Phạm vi (bộ khung đóng băng).
Mình đề xuất làm 6 phần dưới đây. **Bạn cần:** đọc §9 — bốn câu hỏi, mỗi câu có sẵn đề xuất, chỉ cần trả "đồng ý" hoặc chọn khác.

---

## 1. Từng ý — còn đúng không (code đọc trong lượt này)

| Ý | Còn đúng? | Bằng chứng (file:dòng, đọc 08.12) |
|---|---|---|
| (1) giới hạn số voucher ba nơi | **còn** | `server/routes/orders.js:711` `vouchers.length <= 20` · `server/utils/donApp.js:133` `<= 10` · `server/routes/settings.js:256` `>= 1 && <= 10`. Thêm K4 — số mặc định 3 viết cứng 5 chỗ: `orders.js:1540`, `server/utils/manKhach.js:222`, `client/src/pages/BanHang/BanHangMoi.jsx:155`, `client/src/pages/CaiDat/MauVoucher.jsx:31,39` (+ `max="10"` ở ô nhập) |
| (2) MauVoucher lưu N cần quyền gì | **còn câu hỏi**, phần lỗi đã đỡ | `MauVoucher.jsx:27` `duocLuuCaiDat = duocSua && hasPermission('manage_settings')` (QUYEN-RA-1 L13) → ô bị khoá + câu giải thích, không còn 403 bất ngờ. Máy chủ: `settings.js:143` PUT gác `manage_settings`; mẫu `server/routes/rewards.js:39,52` gác `manage_promotions` |
| (3) phiên CK chưa xét `used_count` | **còn** | `server/utils/giuCho.js:110-112` trong giao dịch tạo phiên chỉ `SELECT … status FROM pos_voucher_grants`, không đọc `used_count / usage_limit` của mã. Phép cùng việc ngoài giao dịch `server/utils/voucherCode.js:117` có xét cả hai → hai vị từ lệch nhau (K4 "MỘT vị từ") |
| (4) bất biến từng đơn cho voucher | **còn** | `cong_cu/gia_lap/bat_bien.js` có I1–I19 (không I10), không có phép nào so `pos_voucher_grants.so_tien_giam` với cột tiền của đơn; `server/utils/doiSoat.js:162-176` (Q19) chỉ cộng tổng ngày |
| (5) hai voucher theo món chồng nhau — phụ thuộc thứ tự món trong giỏ | **còn** | `server/utils/uuDai.js:86` trừ dần `for (const j of v.dong …)` — `v.dong` là chỉ số dòng theo thứ tự giỏ (`orders.js:1560`) |
| (6) voucher % làm tròn ra 0đ báo "không còn món để giảm" | **còn** + **K4 rộng hơn** | `orders.js:908-917` chỉ xét voucher theo món (`!v.dong … continue`). Voucher CẢ ĐƠN hoặc voucher SHIP giảm 0đ thì **không báo gì và vẫn bị tiêu** (ghi `so_tien_giam = 0`, `orders.js:1315-1318`) — xem §6 |
| (7) `thu_gia_lap.js` một ca chập chờn khi chạy song song | **chưa đo** (chưa biết ca nào) | Phát hiện 15.11 của VOUCHER-2; chú thích sẵn `cong_cu/thu_gia_lap.js:306` về T3/T4 đỏ oan dưới tải |
| (8) đề xuất skill: gốc cổng = main | ngoài Phạm vi | sửa `tu_chay/skill_lam_viec.md` — bộ khung đóng băng (LUAT §7). Phiên này đã dùng mốc main `f17fa62e` như chủ quán giao. Không làm, ghi Phát hiện |

---

## 2. Phần (1) — MỘT nguồn cho "tối đa N voucher / đơn"

Lời thường: hôm nay quầy nhận tới 20 mã, App 10 mã, Cài đặt cho đặt 1–10; mặc định 3 viết ở 5 chỗ. Tiền không lệch (N thật vẫn chặn), nhưng sửa
một chỗ quên chỗ kia là lệch.

- **A (chọn):** trong `server/utils/voucherCode.js` thêm `VOUCHER_TOI_DA = { mac_dinh: 3, tran: 10 }` và `layToiDaVoucher(db)` (đọc cài đặt,
  thiếu / hỏng → `mac_dinh`). Ba chỗ chặn dạng (`orders.js:711`, `donApp.js:133`, `settings.js:256`) dùng `VOUCHER_TOI_DA.tran`; hai chỗ đọc N
  (`orders.js:1540`, `manKhach.js:222`) gọi `layToiDaVoucher`. `GET /settings` trả thêm `voucher_toi_da` đã chuẩn hoá + `voucher_toi_da_tran`;
  `BanHangMoi.jsx` / `MauVoucher.jsx` đọc hai số đó, bỏ `|| 3`, `'3'`, `max="10"`. ~25 dòng server, ~5 dòng client + build `dist`.
- B: chỉ đổi 20 → 10 ở orders.js, giữ các số cứng còn lại. ~1 dòng. Không đạt "một nguồn" của phiếu.
- Đổi hành vi duy nhất: quầy gửi 11–20 mã (quầy thật không gửi được — giỏ chặn ở N ≤ 10) nay nhận `400 VOUCHER_SAI_DANG` thay vì lỗi từng mã.
  `/api/kh` không đổi (vẫn ≤ 10, `HOP_DONG_API_KH.md:417`) → không tăng hợp đồng cho phần này.
- Rủi ro: thấp. `TRUONG` / danh sách khoá `GET /settings` có bài nào khoá BẰNG thì sửa theo LUAT §6.7.

## 3. Phần (2) — quyền lưu N (CHỈ hỏi, không sửa code nếu Q2 = giữ)
Hiện: người có quyền "Khuyến mãi" sửa được mẫu, nhưng ô "Tối đa N voucher / đơn" và "Mẫu cho ưu đãi khách mới" cần thêm "Cài đặt quán" (ô khoá,
có câu giải thích — QUYEN-RA-1 L13). Phương án:
- **A (đề xuất):** giữ nguyên — N ảnh hưởng mọi đơn (tiền), nên để người có quyền Cài đặt quán quyết. 0 dòng.
- B: chuyển hai ô sang cửa `PUT /rewards/mau/cai-dat` gác `manage_promotions` (chỉ nhận đúng hai khoá). ~15 dòng server + 3 client + bài thử quyền
  (ca người chỉ có Khuyến mãi lưu được; người không có → 403; khoá khác trong thân → 400). Ra khỏi khuôn QUYEN-RA-1 (một màn = một quyền cho PUT /settings).

## 4. Phần (3) — phiên chuyển khoản xét cả lượt của mã
Lời thường: lúc tạo phiên QR / CK tay, máy đọc lại voucher TRONG giao dịch nhưng chỉ nhìn "ví còn available", không nhìn "mã đã hết lượt". Nếu hai
cột lệch nhau (chen giữa lúc tính và lúc ghi), phiên vẫn giữ voucher, khách chuyển tiền, tới lúc chốt mới báo lỗi.
- **A (chọn):** tách vị từ `voucherDaDung(v)` trong `voucherCode.js` (`trang_thai !== 'available' || (usage_limit > 0 && used_count >= usage_limit)`),
  `xetVoucherConDung` (dòng 117) và câu đọc trong `giuCho.js:110` (thêm `JOIN pos_discount_codes` lấy `usage_limit, used_count`) cùng gọi. ~6 dòng.
- B: thêm điều kiện riêng vào giuCho.js. ~3 dòng nhưng hai biểu thức (K4: sẽ lệch lại).
- Rủi ro: K5 — voucher nhiều lượt (`usage_limit` > 1, dữ liệu cũ quà đổi điểm) còn lượt phải KHÔNG bị chặn → ca riêng.

## 5. Phần (4) — bất biến I20 "voucher từng đơn"
Lời thường: mỗi đơn có voucher, số giảm ghi ở từng voucher phải khớp số giảm ghi trên đơn. Thêm phép này vào bộ kiểm giả lập và màn Đối soát.
- **A (chọn):** `bat_bien.js` thêm `I20(q)`: với mỗi đơn có ít nhất một voucher ghi số (`so_tien_giam IS NOT NULL`):
  - `Σ so_tien_giam` voucher SHIP = `o.giam_ship` (BẰNG);
  - `M = Σ so_tien_giam` voucher MÓN; `R = o.discount − o.flash_discount − o.tier_discount − M`: đơn KHÔNG có mã chung (cột `discount_code` rỗng hoặc
    chính là mã voucher của đơn — đường ô mã cũ) → `R = 0` (BẰNG); có mã chung → `R ≥ 0`;
  - từng `so_tien_giam ≥ 0` và nguyên.
  Cộng chiều ngược: đơn chưa huỷ có `giam_ship > 0` mà không voucher ship nào → lệch. Mô tả mở đầu `đơn <mã>:` (khoá ngày như I19).
  `doiSoat.js`: `AP_DUNG_TU.I20` = ngày VOUCHER-2 lên main (tra `git log` lúc làm) + `KHOA.I20` theo khuôn I19. ~30 dòng + 2 dòng.
- B: chỉ thêm I20 vào bài thử VOUCHER-2, không vào bộ giả lập / Đối soát. Ít dòng hơn nhưng LUAT §5 đòi quy tắc đối soát trên màn Đối soát.
- Kéo theo (bài cũ khoá đúng số bất biến — sửa theo LUAT §6.7–8, có `SỐ CA`): `thu_gia_lap.js` ("18 bất biến" → 19, `DONG_DAT`, T0, T9c),
  `thu_DOISOAT1.js` A1 (18 → 19); đọc `thu_DONDEP1.js:134`, `thu_TOCDO1.js:228` (chuỗi giả của tiến trình con — có thể không cần đổi). Chữ đầu `bat_bien.js:2`.
- Đơn cũ trước VOUCHER-2 (`so_tien_giam` NULL) không xét — tránh lệch oan trên production.

## 6. Phần (5) + (6) — tính voucher theo món không phụ thuộc thứ tự giỏ; voucher giảm 0đ

### (5) Ví dụ tính tay (giỏ: M1 33.333đ thuộc nhóm, M0 50.000đ)
Voucher A "giảm 40.000đ cho {M0, M1}", voucher B "giảm 30.000đ cho {M1}", gửi A trước B.
- Hôm nay, giỏ xếp [M1, M0]: A trừ M1 trước → M1 còn 0, M0 còn 43.333 → B **giảm 0, báo lỗi VOUCHER_HET_MON**, đơn không lưu.
- Hôm nay, giỏ xếp [M0, M1]: A trừ M0 → M0 còn 10.000, M1 còn 33.333 → B giảm 30.000. Tổng 70.000, khách trả 13.333.
- Cùng giỏ, cùng voucher, chỉ khác thứ tự bấm món → một bên lỗi, một bên giảm 70.000.

- **A (đề xuất — Q4):** khi trừ dần voucher theo món trên các dòng của nó, trừ **trước** ở dòng mà ÍT voucher theo món phía sau dùng tới nhất;
  hoà thì theo khoá món cố định (mã món + mã SX + giá + món của ly cha), không theo vị trí trong giỏ. Ví dụ trên: A trừ M0 trước (B không dùng M0) →
  B giảm 30.000, tổng 70.000 **ở mọi thứ tự giỏ**. Dòng cùng khoá thì cùng tập voucher dùng tới, nên chia giữa chúng không đổi số của voucher sau →
  kết quả hoàn toàn không phụ thuộc thứ tự giỏ. Vẫn phụ thuộc thứ tự GỬI voucher (luật 08.11 "theo thứ tự gửi" — giữ). ~12 dòng `uuDai.js` +
  1 dòng `orders.js` (gửi `khoa` từng dòng vào `tinhUuDai`).
- B: chia theo tỉ lệ tiền còn lại từng dòng (làm tròn phần dư lớn nhất). Không phụ thuộc thứ tự nhưng có làm tròn, bill khó giải thích, ~20 dòng.
- C: chặn hẳn hai voucher theo món chồng nhau (lỗi mới). ~6 dòng nhưng bỏ một cách dùng đang hợp lệ (K5) — không đề xuất.
- Hợp đồng: đổi số App thấy ở ca hiếm này → ghi nhật ký v45 (cùng lần với (6)).

### (6) Voucher giảm 0đ
Ví dụ: M1 33.333đ; voucher A "giảm 33.300đ cho M1", voucher B "giảm 1% cho M1" → B tính trên 33đ còn lại = 0,33 → làm tròn 0đ. Hôm nay báo
"Voucher B không còn món để giảm" — sai, món vẫn còn 33đ.
K4 cùng khuôn (nặng hơn, đụng tiền khách): voucher **cả đơn** hoặc voucher **ship** giảm 0đ thì hôm nay KHÔNG báo gì và voucher **bị tiêu** với 0đ.
Ví dụ: đơn 15.000đ, ba voucher "giảm 10.000đ cả đơn" → 10.000 + 5.000 + **0** — voucher thứ ba mất trắng. Hoặc phí giao 30.000đ, ba voucher ship
20.000đ → 20.000 + 10.000 + **0**.
- **A (đề xuất — Q1, Q3):** MỘT phép sau lần tính cuối (SAU lần tính lại phí Ahamove GIAO-MA-1, `orders.js:952`): voucher nào giảm 0đ → không
  tiêu, báo như Q24 (POST / chốt phiên 400, tinh-thu + báo giá App MỀM, ô mã cũ MỀM). Lời: theo món mà các món đã giảm hết → giữ `VOUCHER_HET_MON`;
  còn lại → mã mới `VOUCHER_KHONG_GIAM` "Voucher <MÃ> không giảm thêm được trên đơn này (0đ) — bỏ ra để dùng lần sau". Bỏ voucher 0đ không đổi
  số voucher khác (nó góp 0). ~10 dòng `orders.js` (thay vòng Q24 hiện có), hợp đồng v45 + nhật ký + thư App KH (`viec/VOUCHER-3/THU_APPKH.md`).
- B: chỉ đổi câu cho ca % theo món (đúng chữ phiếu), để nguyên voucher cả đơn / ship bị tiêu 0đ → ghi Phát hiện. ~4 dòng. Không đề xuất: khách mất voucher.

---

## 7. Phần (7) — `thu_gia_lap.js` chập chờn
- Đo trước (K1): chạy `thu_gia_lap.js` song song với 3 bài nặng, 5 lần, giữ NGUYÊN đầu ra (không `tail`) trong thư mục nháp → tìm dòng `✗`.
- Ca đỏ do bài (đua trong chính bài, dọn thư mục chung…) → sửa bài, có đột biến đưa lỗi cũ trở lại (K3 TACH-GL).
- Ca đỏ do ngưỡng thời gian (T3/T4 — `:306` đã ghi) → **không nới** (K8), ghi số đo + báo chủ quán.
- Không tái hiện được trong 5 lần → ghi **CHƯA KIỂM**, không đếm là phép (K3).

## 8. Bài thử, đường song song, luồng hợp lệ

**Bài thử** — thêm mục `[V3]` vào `cong_cu/thu_VOUCHER2.js` (dùng lại khung máy chủ thật + `mocTruocTx` + `phat` / `ban` sẵn có; file mới phải chép
~150 dòng khung — tiêu chí 3 "dùng lại"). LUAT §3 "file > 500 dòng tách theo việc": bài đã 1.409 dòng — nếu chủ quán muốn file riêng
`thu_VOUCHER3.js` thì nói ở Q4 (mình đề xuất thêm mục, ít dòng hơn). Ca I20 bộ dữ liệu tay vào `thu_gia_lap.js` (khuôn LUOI-1 sẵn có).

| Nghiệm thu | Ca (đỏ trên gốc `f17fa62e` → xanh) |
|---|---|
| (1) một nguồn | V3-1a đặt `VOUCHER_TOI_DA.tran = 2` trong tiến trình → quầy 3 mã `VOUCHER_SAI_DANG`, App 3 mã `YEU_CAU_KHONG_HOP_LE`, Cài đặt N=3 → 400 (gốc: không có hằng → đỏ). V3-1b xoá dòng cài đặt + `mac_dinh = 4` → `kiemVoucherDon` và màn khách cùng N=4. V3-1c `GET /settings` trả `voucher_toi_da_tran`. K5: V3-1d N=10 gửi 10 mã hợp lệ → không bị chặn dạng |
| (2) quyền | chỉ hỏi (Q2). Chọn B → ca quyền như §3 |
| (3) phiên CK | V3-3a `mocTruocTx` đặt `used_count = usage_limit` (ví còn available) → tạo phiên 400 `VOUCHER_DA_DUNG`, 0 phiên chờ (gốc: 200, phiên giữ voucher hết lượt). **Hai người cùng bấm:** V3-3b đơn quầy chen trước giao dịch tạo phiên (đã có Q16d) giữ xanh. K5: V3-3c mã `usage_limit = 5, used_count = 3` → phiên 200 |
| (4) I20 | `thu_gia_lap.js` bộ tay: sạch (đơn 2 voucher món + 1 ship + mã chung) · ship lệch 1đ · món lệch 1đ (không mã chung) · R < 0 có mã chung · `giam_ship` > 0 không voucher ship · đơn cũ NULL không xét (ca đỏ: gốc không có I20). `thu_VOUCHER2` I4: thêm I20 trên mọi đơn thật → 0 dòng; đột biến ghi sai `so_tien_giam` ở `orders.js` → I20 bắt. `thu_DOISOAT1`: I20 có `KHOA` + `AP_DUNG_TU` |
| (5) thứ tự giỏ | V3-5a gọi thẳng `tinhUuDai` với MỌI hoán vị dòng (ví dụ §6 + bộ số lẻ: B = 15% cho M1 → 33.333 × 15% = 4.999,95 → **5.000**) → cùng `giam_voucher` = số tính tay (gốc: hoán vị [M1, M0] ra 0). V3-5b POST hai thứ tự giỏ → cùng tổng 13.333. K5: Q24a–e (cùng tập món) giữ xanh |
| (6) 0đ | V3-6a % theo món làm tròn 0 → `VOUCHER_KHONG_GIAM`, câu mới (gốc: `VOUCHER_HET_MON` "không còn món"). V3-6b ba voucher cả đơn trên đơn 15.000 → POST 400, voucher thứ ba vẫn available, lượt 0 (gốc: 200 + tiêu 0đ). V3-6c ba voucher ship trên phí 30.000 → như trên. V3-6d tinh-thu / báo giá App MỀM (`voucher_loi`). V3-6e voucher ship 0đ do mã Ahamove "cho khách" phủ hết phí (phép sau lần tính lại). K5: voucher giảm 1đ vẫn qua |
| Số tiền nguyên, so số tính tay | mọi ca trên so với số viết tay trong bài, có phân số lẻ (V3-5a 4.999,95) |
| App = quầy cùng một hàm | V3-6d chạy qua `/api/kh/gio/bao-gia` (donApp → taoDon) cùng câu với quầy; `thu_HOPDONG_KH` canh mã mới có trong hợp đồng |

**Đường song song (K4) phải canh:** `tinh-thu` · `POST /orders` · chốt phiên (`thanh-toan`) · `/api/kh` báo giá + tạo đơn (donApp) · màn khách
(`manKhach.js` N) · ô mã cũ (voucher gửi ở `discount_code`) · lần tính lại GIAO-MA-1. Hoá đơn / hoàn / đối soát đọc số đã lưu (`so_tien_giam`) — không
cùng khuôn tính.

**Luồng hợp lệ phải KHÔNG bị chặn (K5), mỗi luồng một ca:** một voucher theo món · hai voucher cùng tập món (Q24) · voucher cả đơn + theo món · voucher
tiền lúc Flash · voucher ship giảm một phần · voucher nhiều lượt còn lượt (phiên CK) · N = 10 với 10 mã · đơn cũ không voucher (I20 không xét) · voucher
ở ô mã cũ. Toàn bộ `thu_VOUCHER2` cũ (146 ca) + `thu_UUDAI1`, `thu_P20`, `thu_HOPDONG_KH`, `thu_gia_lap` giữ xanh.

**Đột biến** (`viec/VOUCHER-3/dot_bien.py`, mỗi chỗ vá ≥ 1 VS + 1 BV, có ĐỐI CHỨNG): `BV-V3-TRAN-ORDERS` · `BV-V3-TRAN-DONAPP` · `BV-V3-TRAN-CAIDAT` ·
`BV-V3-MACDINH-MANKHACH` · `VS-V3-TRAN-CONG-MOT` · `BV-V3-GIU-LUOT` · `VS-V3-GIU-LUOT-LON-HON` · `BV-V3-I20-SHIP` · `BV-V3-I20-MON` ·
`VS-V3-I20-NOI-BANG` · `VS-V3-GHI-SO-TIEN` · `BV-V3-THU-TU` · `VS-V3-HOA-THEO-VI-TRI` · `BV-V3-CAU-0D` · `BV-V3-KHONG-GIAM-CA-DON` ·
`BV-V3-KHONG-GIAM-SHIP` · `VS-V3-0D-TRUOC-AHA`. (Tên có thể thêm khi làm; không bớt.)

**Ngân sách (máy tự ước):** server ~85 dòng · client ~6 + `dist` · bài thử ~260 · hợp đồng ~12 · thư App KH 1 file. Đổi cấu trúc DB: **không**.
Soát bảo mật (phiếu: có): đổi vùng quyền chỉ khi Q2 = B; còn lại soát theo /soat-bao-mat.

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần "đồng ý")
- **Q1 (ý 6, mở rộng K4):** voucher CẢ ĐƠN / SHIP giảm 0đ hôm nay bị tiêu mất mà không báo. Mình đề xuất xử lý chung với ý (6): **không tiêu, báo
  quầy / App bỏ voucher đó ra** (giống Q24). Đồng ý?
- **Q2 (ý 2):** ô "Tối đa N voucher / đơn" và "Mẫu cho ưu đãi khách mới" — đề xuất **giữ cần quyền "Cài đặt quán"** (N đổi tiền mọi đơn). Hay chuyển
  sang quyền "Khuyến mãi" (phương án B §3)?
- **Q3 (ý 6):** lỗi mới `VOUCHER_KHONG_GIAM`, câu "Voucher <MÃ> không giảm thêm được trên đơn này (0đ) — bỏ ra để dùng lần sau" → hợp đồng App
  KH lên **v45** + thư cho App KH. Đồng ý câu chữ?
- **Q4 (ý 5):** luật trừ dần "dòng ít voucher phía sau dùng tới trừ trước; hoà theo khoá món" (phương án A §6) — đồng ý? Và bài thử: thêm mục vào
  `thu_VOUCHER2.js` (đề xuất) hay file riêng `thu_VOUCHER3.js`?

Ý (8) không làm (ngoài Phạm vi, bộ khung đóng băng) — ghi Phát hiện.
