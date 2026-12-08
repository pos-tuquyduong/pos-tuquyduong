# CHONG-TRUNG-1 — kế hoạch (CHỜ DUYỆT)

Máy lập 06.12.2026 trên phiếu `1614d9e`. Chưa sửa dòng code chạy thật nào — chỉ thêm script đo `viec/CHONG-TRUNG-1/do_A1.js`.
Đã qua một vòng agent phụ soát (4 câu) — các chỗ sửa theo soát ghi ở cuối file.

## Nói gọn cho chủ quán

- **Hôm nay đo thật (giả lập):** bấm "Nạp" hai lần cùng số → khách được nạp **hai lần** (ví 20.000đ thay vì 10.000đ), kể cả hai lần bấm gần như
  cùng lúc. **Điều chỉnh số dư** và **đền bù sự cố** cũng ghi hai lần (đền bù còn trừ điểm hai lần). Huỷ / xoá đơn, hoàn tiền, kết thúc gói, nhập
  gift card, đổi cách trả, thu tiền ở màn Bán hàng thì **đã an toàn** (lần hai bị từ chối hoặc trả đúng kết quả cũ).
- **Cách chữa:** mỗi lần bấm, máy quầy kèm một "mã lượt bấm" ngẫu nhiên; bấm lại cùng thao tác (sau mất mạng / quá lâu) thì gửi **đúng mã cũ**. Máy
  chủ ghi mã cùng lúc với tiền; gặp lại mã → trả kết quả lần đầu, **không ghi thêm**. Bấm nạp lần hai **có chủ ý** (sau khi lần đầu đã báo "Đã nạp")
  là mã mới → vẫn nạp được như bình thường.
- **Bạn cần quyết 3 chỗ** (mục "Câu hỏi"): (1) cho sửa thêm `server/routes/damages.js` (đền bù — đang ghi hai lần); (2) cho sửa thêm
  `server/routes/backup.js` đúng một dòng (bảng mã mới phải có tên trong danh sách sao lưu, bộ kiểm bắt buộc); (3) đồng ý để sau hai đường không màn
  nào dùng tới. Đề xuất của mình: **có · có · để sau**.

## A1 — Bảng rà mọi đường quầy ghi tiền / ví / điểm / gói / kho-kèm-tiền

Nguồn: `grep -rn "router\.\(post\|put\|patch\|delete\)" server/routes/*.js server/kho/duong*.js` (184 dòng) + mọi chỗ gọi `ghiVi` (wallets.js:114) /
`ghiHoan` / ghi `pos_point_transactions` ngoài `server/routes/kh/`. Cột "bấm hai lần hôm nay": **đo** = `node viec/CHONG-TRUNG-1/do_A1.js` trên code gốc
(cùng thân gửi hai lần); **bài** = bài thử sẵn có đã đo đúng cảnh bấm hai lần (tên ca kèm theo).

| # | Đường (file:dòng) | Chống trùng hôm nay | Bấm hai lần hôm nay | Việc này |
|---|---|---|---|---|
| 1 | `POST /wallets/topup` (wallets.js:199) | **không** | **đo:** 200 · 200 · +2 dòng sổ · ví 20.000 (đúng 10.000); song song cũng 200 · 200 · +2 | **VÁ** |
| 2 | `POST /wallets/adjust` (wallets.js:228) | **không** (PIN mỗi lần không chặn lặp) | **đo:** 200 · 200 · +2 dòng · ví 10.000 (đúng 5.000) | **VÁ** |
| 3 | `POST /damages` đền tiền (damages.js:148) | **không** (chỉ trần cộng dồn) | **đo:** 200 · 200 · +2 dòng ví · ví 40.000 (đúng 20.000); đọc: còn trừ điểm 2 lần (`truDiemHoan` damages.js:226), ghi hàng hỏng 2 lần (:221) | **VÁ nếu duyệt Câu hỏi 1** |
| 4 | `POST /orders/:id/pay-debt` (orders.js:1586) | cổng `WHERE … debt_amount = ?` + `changes !== 1` (orders.js:1667–1678) | **đo:** đủ nợ (như màn Lịch sử đơn gửi, Orders.jsx:421) → 200 · 400 DA_THU_ROI · +1 (an toàn); một phần 10.000 → 200 · 200 · +2, còn nợ 30.000 (đúng 40.000) | **ĐỂ SAU** (Câu hỏi 3): không màn nào gửi một phần; quầy không còn ghi nợ (orders.js:214–216) |
| 5 | `POST /orders` đơn thẳng tiền mặt (orders.js:1520) | **không** | **đo:** 200 · 200 · +2 đơn | **ĐỂ SAU** (Câu hỏi 3): không màn nào gọi (`grep "ordersApi.create\|post('/orders'" client/src` = 0); bán ở quầy đi qua phiên (#6–7) |
| 6 | `POST /thanh-toan/phien` (thanh-toan.js:75 → giuCho.js:64) | **có** `ma_gui` (giuCho.js:44–61, 81–82, 96–97, 135–137) | **bài:** thu_KETNOI1 B1*, B3a (gửi lại cùng mã → phiên đã tạo) | giữ |
| 7 | `POST /thanh-toan/phien/:id/chot` (thanh-toan.js:101) | cổng `cho → da_thu` + `lapLai` (giuCho.js:160–166) | **bài:** thu_P3 F7, thu_BH2 R4 (lần hai 200 cùng đơn, ví không trừ thêm) | giữ |
| 8 | `POST /thanh-toan/phien/:id/xac-nhan-tay` (thanh-toan.js:128) — kể cả hoàn hết hàng `hoanTayHetHang` (:30–50) ghi ví | chốt: như #7; hoàn: khoá dòng `tay:<phiên>` (INSERT … ON CONFLICT, thanh-toan.js:179) + `changes !== 1` (:46) | **bài:** thu_KHO3a "Hai người cùng bấm xác nhận tay… ví +đúng số MỘT lần" (:641) | giữ |
| 9 | `PUT /orders/:id/cancel` (orders.js:1787) | `WHERE … status = 'completed'` + changes (orders.js:1837–1849) | **đo:** 200 · 400 DON_KHONG_HUY_DUOC · +1 dòng hoàn; **bài:** thu_HUY1 G5, gia_lap/kich_ban.js:312 | giữ |
| 10 | `DELETE /orders/:id` (orders.js:1960) | hoàn chỉ khi `completed`; đơn đã xoá → 404 | **đo:** 200 · 404 · +1 | giữ |
| 11 | `POST /refunds` (refunds.js:113) | yêu cầu `pending` đã có → 400 (refunds.js:126–127) | **đo:** 200 · 400 · +1 yêu cầu | giữ |
| 12 | `POST /refunds/:id/approve` · `/reject` (refunds.js:152, :202) | `WHERE status = 'pending'` + changes (refunds.js:164–166) | **đo:** approve 200 · 400 YEU_CAU_DA_XU_LY · +1; **bài:** thu_P26b A2d | giữ |
| 13 | `PUT /packages/customer-packages/:id/cancel` (packages.js:243) | `WHERE status = 'active'` + changes (packages.js:264–266) | **đo:** 200 · 400 GOI_KHONG_DUNG_DUOC; **bài:** kich_ban.js:523 (huỷ đơn mua gói chồng nhau) | giữ |
| 14 | `POST /gift-card/nhap` (gift-card.js:75) | trạng thái thẻ + chính người nhập nhập lại → `daNhapTruoc` (utils/giftCard.js:129–151) | **đo:** 200 · 200 · +1 dòng · ví 100.000 (đúng) | giữ |
| 15 | `POST /gift-card/:id/huy` (:125) · `/in` (:106) | huỷ: trạng thái; in: chỉ đếm lần in (không tiền) | đọc | giữ |
| 16 | `POST /orders/:id/doi-cach-tra` (don-mo-rong.js:113) | `WHERE cash_amount = ? AND transfer_amount = ?` + changes (don-mo-rong.js câu ghi :153, kiểm :157–158) | **đo:** 200 · 400 DA_LA_CACH_NAY · tiền mặt 25.000 (đúng) | giữ |
| 17 | `POST /loyalty/doi-qua` · `/redeem` (loyalty.js:98, :72) | `ma_bam` UNIQUE(customer_phone, ma_bam) (utils/doiQua.js:129–130, 167; quầy gửi DoiQua.jsx:36) | **bài:** thu_DOIDIEM1 D1a, D1b | giữ |
| 18 | `POST /loyalty/qua-da-doi/:id/giao` (:110) | trạng thái quà | đọc | giữ |
| 19 | `POST /giao-hang/:id/goi-xe` (giao-hang.js:38 → utils/giaoHang.js:514) | `tu` + `WHERE trang_thai IN (…)` + changes (giaoHang.js:517, 524–529) | đọc: lần hai 409 DANG_GOI_XE | giữ |
| 20 | Kho: `phieu-xuat · phieu-dat · phieu-nhan · phieu-phat-sinh · kiem-ke · chinh-tay` (kho/duong.js:267, 282, 472, 478) | `ma_gui` (duong.js:262–264; kiemKe.js:158, 232, 270) | **bài:** thu_KHO2a C7, thu_KHO2b E1, thu_KHOGON2 E1b, thu_KHOTHE1 T1g | giữ |
| 21 | Kho `phieu/:id/duyet · tu-choi · huy · sua · ket-qua` (duong.js:304–343) | trạng thái phiếu | đọc | giữ |
| 22 | `POST /wallets/:phone/reconcile` · `/reconcile-all` (wallets.js:332, :348) | ghi TUYỆT ĐỐI số dư := tổng sổ — chạy lại vô hại | đọc | giữ |
| 23 | `POST /signup-codes/claim` (signup-codes.js:323; quầy gọi ở Customers.jsx:162) · `/nhan-diem` (:173) | `AND claimed_at IS NULL` / `AND diem_nhan_luc IS NULL` + changes (:272, :396–400) | **bài:** kich_ban.js:252 (hai người /claim chồng nhau → 200 + 409), thu_KH1 H | giữ |
| 24 | Webhook tiền về payOS / SePay / Tingee (thanh-toan.js) | `pos_payos_su_kien.khoa` UNIQUE | **bài:** thu_KHO3a B3c | giữ |
| 25 | `POST /membership/cap` · `/thu-hoi` (membership.js:99, :119) | **không** (không thu tiền) | đọc: hai dòng `cap` | không tiền → Phát hiện |
| 26 | `POST /reports/doi-soat/ghi` (reports.js:407) | **không** | đọc: hai ghi chú | ghi chú, không vào sổ → Phát hiện |
| 27 | `POST /discount-codes/:id/increment-usage` (discount-codes.js:354) | **không** | đọc; không màn nào gọi | đếm lượt → Phát hiện |

Ghi chú: cửa `server/routes/kh/quay.js` dùng JWT nhân viên nhưng không ghi tiền (agent soát đã đọc). Cửa `/api/kh` không đổi (phiếu Cấm).

**Đối soát:** bảng mã mới không phải sổ tiền; lần gửi lại không ghi dòng sổ nào → bất biến của `utils/doiSoat.js` không đổi. Bài thử chạy
`chayDoiSoat` sau mọi ca (A4 "không lệch").

## A2 — Một khuôn chung

### Máy chủ

| | A (chọn) | B |
|---|---|---|
| Cách | Bảng riêng `pos_chong_trung` (mã · đường · người · thân · kết quả · giờ) + MỘT hàm `server/utils/chongTrung.js` bọc `trongGiaoDich` (wallets.js:183) | Cột `ma_gui` UNIQUE trong `pos_balance_transactions` (khuôn `kho_phieu.ma_gui`, `pos_phien_thanh_toan.ma_gui`) |
| Dòng ước | util ~35 + bước 070 ~12 + mỗi route ~4 | bước ~10 + mỗi route ~15 (tự dựng lại câu trả) |
| Rủi ro | thấp; cần 1 dòng ở `backup.js` (Câu hỏi 2) | `themCot` CHÉP cả sổ ví (bảng lớn nhất) lúc khởi động trên Turso; đền "chỉ ghi nhận" không có dòng ví để gắn mã |

Chọn **A**. `server/utils/chongTrung.js`:
- `MAU_MA_GUI = /^[A-Za-z0-9_-]{8,64}$/` (dời từ giuCho.js:45 — giuCho dùng lại, một mẫu), `HAN_MA_GUI_NGAY = 7` (hằng có tên).
- `motLan({ b, duong, nguoi, than }, lam)` → `{ status, body }`. Một lời gọi mỗi route, thay cho `trongGiaoDich(lam)` hiện có:
  - `b.ma_gui` không có → chạy `trongGiaoDich(lam)` y như hôm nay (K5: màn / dữ liệu cũ không đổi gì).
  - sai dạng → 400 `KHOA_GUI_SAI` (mã lỗi đang dùng ở giuCho.js:68).
  - trong giao dịch, câu ĐẦU: tra mã — có, cùng đường + thân → 200 `{ ...kết quả lần đầu, trung: true }`, không ghi gì (khác người cũng vậy — Câu 5: A,
    vòng sửa 4; bản đầu so cả người); khác → 409
    `KHOA_GUI_DA_DUNG` (cùng mã lỗi giuCho.js:54 / donApp).
  - chưa có → `lam(tx)`; thành công → câu CUỐI cùng giao dịch: `INSERT` mã (khoá chính) + kết quả, dọn mã cũ hơn `HAN_MA_GUI_NGAY`. Lỗi (PIN sai,
    thiếu số dư…) → rollback như hôm nay, KHÔNG lưu mã → bấm lại cùng mã được xử lý như mới.
  - kho không xếp hàng giao dịch (Turso — giuCho.js:135 ghi CHƯA KIỂM): đụng khoá chính (`laTrungKhoa`, kho/tinh.js:244) → giao dịch đã rollback (tiền
    KHÔNG ghi) → đọc lại mã → trả kết quả lần đầu.
- `than` = JSON các trường đã chuẩn hoá của đường (SĐT, số tiền, lý do…) — **không có PIN**.
- Bước `server/nang_cap/070_chong_trung.js`: `CREATE TABLE IF NOT EXISTS pos_chong_trung (ma TEXT PRIMARY KEY, duong, nguoi, than, ket_qua, tao_luc)` +
  chỉ mục `tao_luc`. **Sửa so với bản đầu:** `cong_cu/thu_SAOLUU2.js` D2c (:87–111, chạy trong `npm test`) bắt MỌI bảng của `nang_cap/**` phải có tên
  trong `BACKUP_TABLES` của `server/routes/backup.js` → cần một dòng `{ name: 'pos_chong_trung', … }` ở backup.js (ngoài Phạm vi — Câu hỏi 2).
- Route: topup, adjust, damages* đổi `trongGiaoDich(async (tx) => …)` thành `motLan({ … }, async (tx) => …)`; thân tính tiền, quyền, PIN giữ nguyên
  (adjust: PIN vẫn kiểm trước giao dịch như wallets.js:246–247).

### Quầy

| | A | B (chọn) |
|---|---|---|
| Cách | `api.ghiTien(đường, thân)` giữ mã trong bộ nhớ (Map) theo "vân tay" = đường + thân bỏ `pin` | như A nhưng giữ trong `sessionStorage` |
| Dòng ước | ~18 | ~22 |
| Rủi ro | nhân viên bấm F5 khi màn "đứng" → mã mất → ghi lần hai | còn sau F5 trong cùng tab; KHÔNG lưu PIN |

Chọn **B** (+4 dòng): A5 của phiếu chỉ thử tắt / bật wifi, nhưng F5 là phản xạ thường gặp khi mất mạng — đó đúng là lúc cần mã. Luật giữ / bỏ mã:
thành công hoặc lỗi 4xx (máy chủ trả lời rõ: chưa ghi) → bỏ mã, lần sau mã MỚI; mất mạng / quá hạn / 5xx (chưa biết đã ghi chưa) → GIỮ mã.
**Không tự gửi lại** (Cấm K7): `ghiTien` không đặt `thuLai`. Mã sinh bằng `crypto.randomUUID` (cùng cách `maGuiMoi` của pages/Kho/chung.js:17 — api.js
không nhập từ `pages/`, chép một dòng). `walletsApi.topup`, `walletsApi.adjust` gọi `api.ghiTien` (lúc lập kế hoạch: ViKhach.jsx không đổi; **sau Câu 4 (B) ViKhach.jsx có đổi** — ô vàng khi `trung`, mục "Câu 4 — cách B"). Đền bù*: Orders.jsx:301
đang `fetch` trần → `api.ghiTien` (bánh cóc `NGUONG_FETCH` giảm 1, hạ ngưỡng).

## A3 — Áp cho đường nào

- **Vá:** #1 topup, #2 adjust, #3 damages (nếu duyệt Câu hỏi 1).
- **Để sau** (Câu hỏi 3): #4 pay-debt một phần, #5 `POST /orders` thẳng — không màn nào gửi; #5 muốn vá phải gài mã vào thân `taoDonGoc` (~1.300 dòng,
  cũng là đường chốt phiên).
- **Không cần:** #6–#24 đã có mã / cổng trạng thái, có số đo hoặc bài thử. #25–#27 không phải tiền → Phát hiện.
- Không đổi luật tiền / số tiền / quyền — có ca khoá (A3a, A3b dưới).

## A4 — Ca thử (bài mới `cong_cu/thu_CHONGTRUNG1.js`, khuôn thu_KETNOI1.js / thu_NAP1.js; quầy: gói `client/src/utils/api.js` THẬT bằng esbuild)

X ∈ {topup, adjust, damages*}. Số đúng = SỐ TÍNH TAY (nạp 10.000 · chỉnh +5.000 · đền 20.000 · điểm trừ một lần).

| Ca | Nội dung | Nghiệm thu |
|---|---|---|
| A1a | chạy lại đúng các cảnh đo của `do_A1.js` cho #1–#3 trên code gốc → đỏ (2 dòng); sau vá → 1 dòng | A1 (đo bằng giả lập) |
| X1 | cùng mã gửi 2 lần tuần tự → 1 dòng sổ, số dư đúng số tính tay, lần 2: 200 `trung: true`, thân = thân lần 1 | A2, A4 |
| X2 | khác mã 2 lần → 2 dòng (bấm hai lần CÓ CHỦ Ý) | A4, K5 |
| X3 | không mã 2 lần → 2 dòng như hôm nay | A4, K5 |
| X4 | cùng mã 2 yêu cầu SONG SONG (`Promise.all`) → 1 dòng | A4 (hai người cùng bấm) |
| X5 | kho không xếp hàng (ẩn câu tra mã như B1f2 của thu_KETNOI1) → lần 2 đụng khoá chính → 200 `trung`, 1 dòng | A2 (cùng giao dịch, khoá duy nhất) |
| X6 | cùng mã, khác số tiền / khác SĐT → 409 `KHOA_GUI_DA_DUNG`, không thêm dòng | A2 |
| X7 | cùng mã, khác nhân viên → (Câu 5: A, vòng sửa 4) 200 trung, không thêm dòng; X7b khác nhân viên + khác số tiền → 409 | A2 / bảo mật |
| X8 | mã 7 ký tự · 65 ký tự · ký tự lạ → 400 `KHOA_GUI_SAI`; 8 và 64 ký tự → nhận (ngay trên / dưới ngưỡng) | A2 |
| X9 | lần 1 lỗi (adjust PIN sai; adjust âm thiếu số dư) → không lưu mã; lần 2 cùng mã đúng PIN / đủ số dư → 1 dòng | K5 |
| X10 | dọn mã: `tao_luc` cũ hơn hạn 1 giây → bị dọn ở lần ghi sau; trẻ hơn hạn 1 giây → còn | A2 (hằng có tên) |
| X11 | damages*: cùng mã 2 lần → 1 dòng ví, 1 dòng hàng hỏng, điểm trừ 1 lần | A4 |
| A3a | quyền giữ nguyên: topup không quyền `topup_balance` → 403 (có mã hay không); adjust không PIN / PIN sai → như hôm nay | A3 |
| A3b | số tiền giữ nguyên: X1 mỗi đường so số dư / dòng sổ với số tính tay; mã gửi lại KHÔNG làm đổi số của lần đầu | A3 |
| D1 | sau mọi ca: `chayDoiSoat` không có lỗi bất biến | A4 đối soát |
| Q1 | quầy: `walletsApi.topup/adjust` (và đền bù*) gửi `ma_gui` hợp mẫu | A2 |
| Q2 | quầy: lần 1 mất mạng (fetch giả: chuyển tới máy chủ thật rồi vứt câu trả) → bấm lại cùng thân → CÙNG mã; máy chủ ghi 1 dòng | A2, A5 (giả lập) |
| Q3 | quầy: lần 1 thành công → bấm lại cùng thân → mã MỚI; lần 1 lỗi 400 → mã mới | K5 |
| Q4 | quầy: mã còn sau "F5" (nạp lại module, giữ sessionStorage); sessionStorage không chứa PIN | A2 / bảo mật |
| Q5 | quầy: lời gọi ghi tiền lỗi mạng → đúng MỘT lần fetch (không tự gửi lại) | Cấm K7 |
| Q6 | quầy: GET và `taoPhien` (`thuLai: 'co_ma'`) giữ hành vi | K5 |

A5 (thử tay) không máy nào làm thay — ghi ở báo cáo mục CHƯA KIỂM + 3 thao tác bên dưới.

Đường song song phải canh (K4): mọi chỗ gọi `ghiVi` từ route quầy — #1–#3, #8 (`hoanTayHetHang`), #9–#14, #24 trong bảng A1; `giuCho.js` dùng chung
`MAU_MA_GUI` → thu_KETNOI1 (B1*) phải còn xanh. Luồng hợp lệ KHÔNG bị chặn: không mã (X3), bấm có chủ ý (X2, Q3), lần đầu lỗi rồi bấm lại (X9), phiên
Bán hàng (Q6 + thu_KETNOI1 + thu_P3), quyền / PIN đúng (A3a).

Đột biến `viec/CHONG-TRUNG-1/dot_bien.py` (mỗi cái một dòng, có đối chứng): `BV-TOPUP` · `BV-ADJUST` · `BV-DAMAGES`* (route bỏ `motLan`) ·
`VS-GHI-SAU-COMMIT` (ghi mã ngoài giao dịch → X4/X5) · `VS-KHONG-SO-THAN` (X6) · `VS-KHONG-SO-NGUOI` (X7 — vòng sửa 4 thay bằng `BV-SO-NGUOI` · `VS-KHAC-NGUOI-BO-SO-THAN`) · `BV-KHI-TRUNG` (X5 → 500) ·
`VS-HAN-NGUONG` (`<` → `<=`, X10) · `VS-MAU-RONG` (`{8,64}` → `{1,64}`, X8) · `VS-LUU-LOI` (lưu mã cả khi lỗi → X9) · `VS-QUAY-MA-MOI` (Q2) ·
`VS-QUAY-GIU-SAU-THANH-CONG` (Q3) · `VS-QUAY-LUU-PIN` (Q4) · `VS-QUAY-TU-GUI-LAI` (`thuLai: 'co_ma'` → Q5) · `BV-QUAY-GAN-MA` (Q1).

Ngoài ra: `npm test`, `(cd client && npm run build)` + `--day-du`, `/ra-soat`, `/soat-bao-mat` (phiếu ghi "có"), `node tu_chay/cong.js chay`. Thêm
`chayBaiThat('cong_cu/thu_CHONGTRUNG1.js')` vào `kiem_tra_truoc_khi_giao.js` (chỉ THÊM).

## A5 — Thử tay (chủ quán, sau khi gộp) — SỬA theo Câu 4 (B), vòng sửa 3
1. Mở hồ sơ khách thử → "Nạp tay (thử)" → gõ 10.000 → bấm "Xác nhận nạp tiền" rồi TẮT wifi ngay (màn báo lỗi mất kết nối / quá lâu).
2. Bật wifi, bấm "Xác nhận nạp tiền" lại (cùng số) → hiện Ô VÀNG "Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. Số dư: …đ. Nếu khách muốn
   nạp THÊM, bấm Nạp lần nữa."; "Lịch sử ví" chỉ MỘT dòng 10.000đ. (Nếu wifi tắt kịp TRƯỚC khi lệnh đi thì lần này báo xanh "Đã nạp" — cũng đúng,
   vẫn chỉ một dòng.)
3. Bấm "Xác nhận nạp tiền" thêm lần nữa (có chủ ý) → báo xanh "Đã nạp", thành HAI dòng (đúng).
Làm tương tự với "Điều chỉnh" (gõ PIN) và "Xử lý sự cố" → "Hoàn tiền" ở màn Đơn hàng: bấm lại sau khi mất mạng → ô vàng, không ghi thêm.
4. (Câu 5: A, vòng sửa 4) Nhân viên A nạp 10.000đ, TẮT wifi lúc bấm như bước 1 → bật wifi, A đăng xuất, nhân viên B đăng nhập TRÊN CÙNG tab → B mở
   đúng khách đó, nạp 10.000đ cùng ghi chú, bấm "Xác nhận nạp tiền" → hiện Ô VÀNG "Lệnh này ĐÃ ghi…"; "Lịch sử ví" chỉ MỘT dòng 10.000đ.

## Ngân sách
Code ~110 dòng (util ~35 · bước 070 ~12 · backup.js* 1 · wallets ~8 · damages* ~5 · giuCho ~2 · api.js ~25 · Orders.jsx* ~6) — trong ~200.
Thử ~400 dòng (thu_CHONGTRUNG1.js) + dot_bien.py.

## Câu hỏi (chờ chủ quán)
1. **Đền bù sự cố đang ghi hai lần** (đo: bấm "Hoàn tiền" sự cố 2 lần → ví khách +40.000 thay vì +20.000, điểm trừ hai lần). `server/routes/damages.js`
   KHÔNG nằm trong Phạm vi. Đề xuất: **thêm `server/routes/damages.js` vào Phạm vi**. Không đồng ý → để việc sau.
2. **Bảng mã mới phải có tên trong danh sách sao lưu** (bộ kiểm `thu_SAOLUU2` D2c bắt buộc, chạy trong `npm test`). `server/routes/backup.js` KHÔNG nằm trong
   Phạm vi. Đề xuất: **thêm `server/routes/backup.js` vào Phạm vi** — chỉ thêm một dòng `pos_chong_trung` vào `BACKUP_TABLES`. Không đồng ý → phải đi
   đường B (cột trên sổ ví, chép cả sổ ví lúc nâng cấp) — mình không khuyên.
3. **Để sau hai đường không màn nào dùng:** thu nợ MỘT PHẦN bấm hai lần (màn chỉ thu đủ nợ — đã an toàn) và `POST /orders` tạo đơn thẳng (màn Bán hàng
   đi qua phiên đã có mã). Đề xuất: **để sau**.

## Phát hiện (ngoài phạm vi, không sửa)
- `POST /membership/cap` bấm hai lần ghi hai dòng cấp hạng (không tiền) — membership.js:99.
- `POST /reports/doi-soat/ghi` bấm hai lần ghi hai ghi chú đối soát — reports.js:407.
- `POST /discount-codes/:id/increment-usage` không chặn lặp, không màn nào gọi — discount-codes.js:354.
- `client/src/utils/api.js:431–432` gọi `/customers/:id/balance/topup|adjust` — máy chủ không có đường này (hàm chết).
- `pay-debt` một phần + `POST /orders` thẳng (Câu hỏi 3).

## Soát kế hoạch (agent phụ, 4 câu) — đã sửa
1. Ngoài Phạm vi: bảng mới cần `backup.js` (thu_SAOLUU2 D2c) — bản đầu ghi sai "E8 chỉ canh database.js" → thành Câu hỏi 2.
2. Ngắn hơn: gộp ba lời gọi thành MỘT `motLan` bọc `trongGiaoDich`, dùng lại `laTrungKhoa`; bỏ vá pay-debt (không màn nào gửi một phần) → Câu hỏi 3.
3. Ca thiếu: A1 (đo) và A3 (quyền / số tiền giữ nguyên) chưa có ca → thêm A1a, A3a, A3b; mở rộng `do_A1.js` đo thêm #13, #14, #16, dẫn bài sẵn có cho #6–#24.
4. Sót / sai: #8 dẫn sai cổng (đúng là khoá `tay:<phiên>` + changes) và thiếu `hoanTayHetHang` trong danh sách K4; #23 sai "không màn quầy gọi"
   (Customers.jsx:162); đền bù còn trừ điểm + ghi hàng hỏng hai lần; hàm chết api.js:431–432 → Phát hiện.

## Câu 4 — cách B (chủ quán chọn 08.12.2026 09:49) — kế hoạch vòng sửa 2

Đọc lượt này: `ViKhach.jsx:48–52` (`xong` báo "Đã nạp" mà không xem `trung`), `Orders.jsx:242–259` (`submitDamage` báo xanh + đóng hộp), `api.js:271–286`
(`ghiTien` thành công — kể cả `trung` — đã `dat(null)` = BỎ mã → "quầy bỏ mã" có sẵn, chỉ cần ca khoá), `chongTrung.js:28` (trả `ket_qua` LẦN ĐẦU + `trung`:
số dư trong đó là số dư NGAY SAU lần ghi đầu — có thể đã cũ), `damages.js` (câu trả không có số dư). `thongBaoKho.js` chỉ có xanh / đỏ và nằm NGOÀI Phạm vi.

| | Ô trong hộp (chọn) | Loại vàng trong kho thông báo |
|---|---|---|
| Lời vàng ở đâu | ô vàng NGAY TRONG hộp đang mở (hộp không đóng — "bấm Nạp lần nữa" bấm được ngay, số đã gõ giữ nguyên) | thêm loại "vàng" vào kho thông báo `thongBaoKho.js` + `ThongBao.jsx` + CSS |
| File | api.js + ViKhach.jsx + Orders.jsx (đều trong Phạm vi) | +3 file NGOÀI Phạm vi → phải hỏi |
| Dòng ước | ~20 | ~35 |

- MỘT câu, MỘT chỗ: `cauDaGhi(sdt, cauThem)` trong `api.js` — "Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. Số dư: …đ. " + câu riêng mỗi màn.
  Số dư đọc LẠI lúc này (`walletsApi.get`) — không lấy số trong câu trả lần đầu (CLAUDE §5.8 không bịa số); đọc hỏng → bỏ vế "Số dư" (không đoán).
  Câu riêng: nạp = nguyên văn chủ quán "Nếu khách muốn nạp THÊM, bấm Nạp lần nữa."; điều chỉnh = "Nếu cần điều chỉnh THÊM, bấm Xác nhận điều chỉnh lần nữa.";
  đền bù = "Nếu cần đền THÊM, bấm Xác nhận lần nữa." (nút thật của hộp). Đền: số dư ví của khách trên đơn (đơn khách lẻ không SĐT → không có vế
  Số dư) — mọi phương án dùng chung, không tách nhánh "chỉ ghi nhận" (ít nhánh hơn, số dư vẫn đúng).
- Không đổi máy chủ, không đổi `ghiTien` (đã bỏ mã khi 200).

Ca mới (bài `thu_CHONGTRUNG1.js`, nhóm [V] — màn THẬT gói esbuild, React thay bằng bộ chạy hook tối giản như thu_HANCHO1, máy chủ thật):
- V1 nạp (màn Ví): lần 1 ghi rồi mất câu trả → giữa chừng ví đổi (chỉnh −3.000) → bấm lại → ô vàng ĐÚNG câu với số dư HIỆN TẠI 7.000 (không 10.000),
  KHÔNG báo xanh "Đã nạp", hộp vẫn mở, MỘT dòng nạp.
- V2 nạp (K5 — bấm có chủ ý sau lời vàng): bấm Nạp lần nữa → mã MỚI, HAI dòng nạp, ví 17.000, báo xanh "Đã nạp", ô vàng biến mất.
- V3 điều chỉnh (màn Ví + ô PIN): lần 1 ghi rồi mất câu trả → bấm lại + PIN → ô vàng đúng câu, ô PIN đóng, không báo xanh, MỘT dòng.
- V4 đền bù (màn Đơn hàng): lần 1 ghi rồi mất câu trả → bấm Xác nhận lại → ô vàng đúng câu (số dư ví khách), hộp sự cố vẫn mở, MỘT dòng hàng hỏng; bấm
  lần nữa → mã MỚI, ghi thêm (K5).
- V5 (K5): lần nạp bình thường (không trùng) → báo xanh "Đã nạp …", hộp đóng, KHÔNG ô vàng.
Đột biến: `BV-VANG-VI` (ViKhach bỏ nhánh trung), `BV-VANG-DEN` (Orders bỏ nhánh trung), `VS-VANG-SO-DU-CU` (lấy số dư câu trả lần đầu),
`VS-VANG-DONG-HOP` (báo vàng rồi đóng hộp), `VS-VANG-GIU-MA` (ghiTien giữ mã khi trung → lần sau vẫn trung).
