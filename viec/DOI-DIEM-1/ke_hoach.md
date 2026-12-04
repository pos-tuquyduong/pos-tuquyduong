# DOI-DIEM-1 — kế hoạch (ĐÃ DUYỆT 03.12 17:20 — Q1–Q5 CÓ; App đổi voucher không PIN)

Đọc trong lượt này (main/nhánh `9835d23`): `server/routes/rewards.js` (143 dòng), `server/routes/loyalty.js:66–146` (`/redeem`),
`server/utils/voucherCode.js:65–83` (`phatVoucher`), `:107–128` (`xetVoucherConDung`, `mauTuQua`), `server/utils/diemKhach.js` (BALANCE_SQL, `layVoucherKhach`),
`server/utils/pinKhach.js:58–70` (`kiemPin`), `server/utils/giuCho.js:87–92` (PIN kiểm NGOÀI giao dịch), `server/routes/orders.js:1220–1230` (tiêu voucher:
`UPDATE pos_voucher_grants … WHERE id = ? AND status = 'available'`), `server/utils/tienDaTra.js:76` (huỷ đơn trả voucher về `available`),
`server/routes/kh/index.js` (380 dòng), `server/routes/kh/loi.js`, `server/nang_cap/chay.js` (`themCot`, `pos_nang_cap`), `server/routes/backup.js:58–182`,
`server/utils/donThu.js:36–58`, `client/src/pages/Customers.jsx:245–300, 503–545` (đổi quà ở quầy hôm nay: KHÔNG PIN, `fetch` trần),
`client/src/pages/Settings.jsx:408–455` (Kho quà), `client/src/pages/BanHang/ManPin.jsx` (bàn phím PIN dùng lại được).

## 1. Dữ liệu — bước `server/nang_cap/050_doi_diem.js` (chỉ THÊM)
| Đổi | Chi tiết |
|---|---|
| `pos_reward_catalog` + `loai TEXT NOT NULL DEFAULT 'voucher'` | qua `themCot` (tự sao lưu bảng) — quà cũ = voucher (A1) |
| `pos_reward_catalog` + `con INTEGER` | `NULL` với voucher (không đếm); hiện vật bắt buộc số ≥ 0 |
| bảng mới `pos_doi_qua` (sổ đổi quà — phiếu quà) | MỘT dòng cho MỖI lần đổi, cả hai loại: `id, ma_bam UNIQUE (NULL được), customer_phone, reward_id, ten_qua, loai, diem, point_tx_id, ma (voucher: mã voucher · hiện vật: mã phiếu UNIQUE "QA-xxxxxx"), trang_thai ('chua_nhan' / 'da_nhan' — chỉ hiện vật; voucher NULL), het_han (YYYY-MM-DD), tao_luc, tao_boi, nhan_luc, nhan_boi, hoan_luc, hoan_point_tx_id` + chỉ mục `(customer_phone, hoan_luc)` |

Vì sao một bảng cho cả hai loại (thay vì bảng chỉ hiện vật như phiếu ghi): (1) `ma_bam` UNIQUE ở MỘT chỗ chặn "bấm đôi" cho cả hai loại — không phải thêm cột
vào sổ điểm hay sửa `phatVoucher`; (2) "quà đã đổi" (B4, C1) đọc MỘT bảng; (3) hoàn điểm khi hết hạn chỉ áp cho lượt đổi có dòng ở đây → voucher đổi TRƯỚC
bước 050 (dữ liệu cũ) không bị hoàn bất ngờ (LUAT §6.6: dữ liệu cũ → cách an toàn, không hứa điểm). Trạng thái dùng / chưa dùng của voucher VẪN chỉ ở
`pos_voucher_grants` (không chép trạng thái).
Bảng mới vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (dính điểm) ở `server/routes/backup.js`; vào `server/utils/donThu.js` (
theo SĐT/ngày cùng `pos_voucher_grants` — `BANG_THEO_SDT` + `BANG_THEO_NGAY`, để dọn dữ liệu thử không để phiếu trỏ tới dòng điểm đã xoá). `server/database.js`: không cần sửa (bảng tạo ở bước 050) — chỉ sửa nếu bộ kiểm đòi.

## 2. Một hàm chung — `server/utils/doiQua.js` (mới, ~150 dòng)
- `dsQua(phone)` → quà đang bật, bỏ hiện vật `con = 0` (A1 tự ẩn), mỗi món `{ id, ten, loai, diem, du_diem, con, mo_ta }` + `diem` hiện có. Quầy và App cùng gọi.
- `doiQua({ phone, rewardId, pin, canPin, maBam, chiVoucher, nguoi })`:
  1. đọc quà (bật); `chiVoucher` (App, `/redeem` cũ) mà quà là hiện vật → `QUA_DOI_O_QUAY` (403);
  2. `canPin` → `kiemPin(phone, pin)` NGOÀI giao dịch (bcrypt chậm — đúng khuôn `giuCho.js:87–92`), lỗi PIN trả nguyên mã của `pinKhach.js`;
  3. MỘT giao dịch (`beginTransaction`), điều kiện chặn đua viết NGAY trong câu ghi, kiểm `changes`:
     - hiện vật: `UPDATE pos_reward_catalog SET con = con - 1 WHERE id = ? AND loai = 'hien_vat' AND is_active = 1 AND con > 0` → 0 dòng = `HET_QUA` (409);
     - trừ điểm: `INSERT INTO pos_point_transactions (…'redeem', -cost …) SELECT … WHERE (BALANCE_SQL của phone) >= cost` → 0 dòng = `KHONG_DU_DIEM` (400);
     - voucher → `phatVoucher(tx, mauTuQua(q), phone, 'doi_diem', …)` y như hôm nay; hiện vật → mã phiếu ngẫu nhiên (khuôn `generateVoucherCode`, tiền tố `QA-`);
     - `INSERT pos_doi_qua (… ma_bam …)` — trùng `ma_bam` → lỗi UNIQUE → rollback cả lượt → `DA_DOI_ROI` (409) "Lượt đổi này đã ghi" (bấm đôi = một lần);
  4. trả `{ ma, loai, ten, het_han, diem_da_tru, diem_con }` (+ các trường cũ `/redeem` trả: `code, grant_id, reward_name, discount_type, discount_value, expires_at,
     points_spent, points_left` — giữ cho App cũ / bài cũ).
- `hoanQuaHetHan(phone)` — CHẠY KHI ĐỌC (không hẹn giờ — Render ngủ): gọi đầu `dsQua`, `dsQuaDaDoi`, `layDiemKhach` (một dòng trong `diemKhach.js`) và đầu `doiQua`.
  Chọn dòng `pos_doi_qua` của phone, `hoan_luc IS NULL`, `het_han < hôm nay` (giờ VN, `getNow`), và: hiện vật `trang_thai = 'chua_nhan'`; voucher: grant còn
  `available` và không bị phiên chờ chuyển khoản giữ (`voucherDangGiu` — Q16: voucher đang giữ vẫn dùng được sau hạn). Mỗi dòng MỘT giao dịch:
  - voucher: `UPDATE pos_voucher_grants SET status = 'hoan_diem' WHERE code = ? AND status = 'available'` (0 dòng → bỏ: đơn vừa tiêu — đơn và hoàn loại trừ nhau
    qua CÙNG điều kiện `status = 'available'` mà `orders.js:1224` dùng);
  - `UPDATE pos_doi_qua SET hoan_luc = ?, hoan_point_tx_id = ? WHERE id = ? AND hoan_luc IS NULL [AND trang_thai = 'chua_nhan']` → 0 dòng → rollback (đúng MỘT lần);
  - `INSERT pos_point_transactions type 'hoan_qua', +diem, expires_at NULL` (dòng MỚI, chỉ thêm — triệt đúng dòng `redeem` vĩnh viễn);
  - hiện vật (nếu Q3 = có): `con = con + 1`.
- `dsQuaDaDoi(phone)` — dòng `pos_doi_qua` + trạng thái suy ra: hiện vật `cho_nhan / da_nhan / hoan_diem`; voucher theo grant `available / used / hoan_diem`.
- `giaoQua(id, nguoi)` — `UPDATE pos_doi_qua SET trang_thai = 'da_nhan', nhan_luc, nhan_boi WHERE id = ? AND loai = 'hien_vat' AND trang_thai = 'chua_nhan'
  AND hoan_luc IS NULL AND het_han >= hôm nay` → 0 dòng → 409 `QUA_KHONG_GIAO_DUOC` (đã giao / đã hoàn / quá hạn). Bấm đôi "Đã giao" = một lần.
- `layVoucherKhach` (`diemKhach.js`): grant `hoan_diem` hiện `status: 'expired'` (hôm nay nó sẽ thành `used` — sai chữ) — 1 dòng.

## 3. Cửa quầy — `server/routes/loyalty.js` (mọi nhân viên, chủ quán 3a: `authenticate`, không `checkPermission`)
- `GET /loyalty/qua/:phone` → `dsQua` + `dsQuaDaDoi`.
- `POST /loyalty/doi-qua` `{ phone, reward_id, pin, ma_bam }` → `doiQua({ canPin: true })`.
- `POST /loyalty/qua-da-doi/:id/giao` → `giaoQua`.
- `POST /loyalty/redeem` (cũ) → gọi `doiQua({ chiVoucher: true, canPin: <xem Q2> })` — bỏ thân cũ (B1: không chép công thức). Không còn ai trong `client/src`
  gọi cửa này sau khi đổi màn (grep `loyalty/redeem` client = 1 chỗ, `Customers.jsx:283`, sẽ bỏ).

## 4. Cửa App — `server/routes/kh/` (khách lấy từ token — `req.khach.phone`, KHÔNG đọc phone trong thân / tham số)
- `GET /kh/qua` → `dsQua(req.khach.phone)` (mỗi món có `doi_o: 'app' | 'quay'`).
- `POST /kh/qua/:id/doi` `{ ma_bam? }` → `doiQua({ chiVoucher: true, canPin: false })` — **chủ quán 15:57: App đổi voucher KHÔNG cần PIN** (token là đủ). **B3 chọn: App đổi hiện vật → 403 `QUA_DOI_O_QUAY`** — đơn giản
  nhất: không thêm trạng thái "giữ quà", không phải lo giữ chỗ trong kho quà khi khách không tới; khách tới quầy đổi bằng PIN như mọi quà hiện vật.
- `GET /kh/qua-da-doi` → `dsQuaDaDoi(req.khach.phone)`.
- Mã lỗi thêm vào `kh/loi.js`. (Bản đầu ghi App cần PIN — chủ quán đổi 15:57: KHÔNG cần.)
- B4 "mã / QR để quầy quét": App hiện **mã phiếu** (chữ) ở "Quà đã đổi". Quầy tìm bằng hồ sơ khách — quét thẻ thành viên (QUET-1 đang chạy) mở hồ sơ → thấy
  "Ly sứ — chờ nhận" → "Đã giao quà". KHÔNG thêm loại mã quét mới (đơn giản; QUET-1 không đổi). Muốn quét thẳng mã phiếu → việc sau (ghi Phát hiện).

### Bản hẹn /api/kh (gửi App KH ngay khi duyệt — KH-DOI-2)
```
GET  /api/kh/qua
  → { success, diem: 1250, data: [ { id, ten, loai: 'voucher'|'hien_vat', diem: 900, du_diem: true,
        con: 2 | null, mo_ta: 'Giảm 20.000đ' | null, doi_o: 'app'|'quay' } ] }      // hiện vật hết (con 0) không có trong danh sách
POST /api/kh/qua/:id/doi   body { ma_bam?: '<chuỗi ngẫu nhiên mỗi lần mở hộp đổi>' }   // KHÔNG PIN (chủ quán 15:57)
  → 200 { success, data: { ma, loai: 'voucher', ten, het_han: 'YYYY-MM-DD', diem_da_tru, diem_con } }
GET  /api/kh/qua-da-doi
  → { success, data: [ { id, ten, loai, diem, ma, trang_thai: 'cho_nhan'|'da_nhan'|'chua_dung'|'da_dung'|'hoan_diem',
        het_han, tao_luc, nhan_luc | null, hoan_luc | null } ] }   // mới trước
Lỗi { error: '<tiếng Việt>', code }:
  400 KHONG_DU_DIEM      'Chưa đủ điểm để đổi quà này'
  404 QUA_KHONG_CO       'Quà không có hoặc đã tắt'
  403 QUA_DOI_O_QUAY     'Quà này đổi tại quầy'
  409 HET_QUA            'Quà này vừa hết'
  409 DA_DOI_ROI         'Lượt đổi này đã ghi — xem Quà đã đổi'
```
`HOP_DONG_API_KH.md`: thêm mục cửa + mã lỗi, `PHIEN_BAN` 26 → 27 (chat đánh lại lúc gộp), nhật ký cuối file. `cong_cu/thu_HOPDONG_KH.js` canh khớp.

## 5. Kho quà — `server/routes/rewards.js` + `client/src/pages/Settings.jsx` (A1, A2)
- POST: nhận `loai` (`voucher` mặc định | `hien_vat`); hiện vật: bắt buộc `con` nguyên ≥ 0, bỏ kiểm trị giá giảm (ghi `discount_value = 0`), `valid_days` = hạn nhận quà.
- PUT: sửa được `con` (hiện vật); KHÔNG đổi `loai` sau khi tạo (đổi loại giữa chừng làm lệch phiếu đã đổi — bỏ qua trường).
- Màn: chọn Loại; hiện vật ẩn ô trị giá / trần, hiện ô "Còn"; bảng thêm cột Loại + Còn (~25 dòng).

## 6. Màn quầy — `client/src/components/DoiQua.jsx` (mới) thay khối đổi quà trong `Customers.jsx:503–545`
- Danh sách `GET /loyalty/qua/:phone`: đủ điểm bấm được, chưa đủ mờ (B2); bấm Đổi → `ManPin` (dùng lại `pages/BanHang/ManPin.jsx`, khách tự bấm) →
  `POST /loyalty/doi-qua` với `ma_bam` sinh MỘT lần khi mở hộp xác nhận → báo xanh "Đã đổi … Còn X điểm"; voucher hiện mã như hôm nay.
- Mục "Quà chờ nhận" (hiện vật `cho_nhan`) + nút "Đã giao quà" (B4). Gọi qua `utils/api.js` (bỏ `loyaltyApi` `fetch` trần nếu hết chỗ dùng).
- `(cd client && npm run build)` + `client/dist/**`.

## 7. Phương án A / B
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| Chặn bấm đôi | `ma_bam` UNIQUE ở `pos_doi_qua` | thêm cột `ma_bam` vào sổ điểm + sửa `phatVoucher` | A: 1 bảng, không đụng sổ điểm / hàm phát voucher |
| Phiếu | 1 bảng cả 2 loại | bảng chỉ hiện vật + hoàn voucher theo `granted_at ≥ lúc chạy 050` | A ít điều kiện hơn, "quà đã đổi" một câu |
| App đổi hiện vật | 403 `QUA_DOI_O_QUAY` | "giữ quà, nhận ở quầy" | A không thêm trạng thái / hạn giữ |
| Quét | mã phiếu chữ + quét thẻ thành viên (QUET-1) | QR riêng cho phiếu + nhánh quét mới | A: 0 dòng ở luồng quét |
| Màn quầy | component mới, `Customers.jsx` gọn lại (748 dòng) | sửa tại chỗ | A: luật §3 file ~500 dòng |
Ước lượng: utils/doiQua ~150 · loyalty +35 (−45 thân cũ) · kh +35 · loi +6 · rewards +20 · 050 ~30 · backup/donThu/diemKhach +4 · DoiQua.jsx ~120 ·
Customers −40 · Settings +25 → **~340 dòng code** (ngân sách ~350). Thử ~450.

## 8. Ca thử `cong_cu/thu_DOIDIEM1.js` — ánh xạ Nghiệm thu (đỏ trên gốc: cửa mới 404 / cột chưa có)
| Nghiệm thu | Ca |
|---|---|
| A1 | tạo quà hiện vật còn 2 → GET quà có `loai`, `con`; đổi → `con` 1; đổi tới 0 → biến khỏi `dsQua` (quầy + App); quà cũ (không gửi loai) = voucher, `con` null |
| A1 K5 | tạo voucher KHÔNG gửi `loai` (mặc định) vẫn chạy; hiện vật không cần `discount_value`; hiện vật thiếu / âm `con` → 400 |
| A2 | bài giao diện tĩnh: Settings có ô Loại + Còn, ẩn trị giá khi hiện vật (dò nhánh vẽ — đột biến "luôn hiện") + thử tay D4(1) |
| B1 | voucher & hiện vật đổi ở quầy: 1 dòng `redeem` −cost, 1 dòng `pos_doi_qua`, voucher có grant; lỗi giữa chừng (quà tắt giữa đọc và ghi) → không dòng nào (giao dịch) |
| B1 cũ | `/loyalty/redeem` gọi `doiQua` (đột biến chép lại thân cũ → ca "redeem có dòng pos_doi_qua" ĐỎ) |
| B2 PIN | PIN đúng → 200; sai → 400 `PIN_SAI`, không trừ điểm, `con` không đổi; thiếu → 400 (không trừ); khách chưa có PIN → `CHUA_CO_PIN` |
| B2 | không đủ điểm → 400 `KHONG_DU_DIEM`; đủ đúng bằng cost (ngưỡng = ) → 200, ngay dưới (cost−1) → 400; nhân viên quyền thấp nhất (staff) đổi được (3a); đổi 3 lần liền đủ điểm → cả 3 qua (2a, không trần/ngày) |
| B2 bấm đôi | 2 yêu cầu cùng `ma_bam` (song song) → đúng 1 thành công, 1 `DA_DOI_ROI`, điểm trừ 1 lần |
| B2 đua | quà còn 1, hai SĐT đổi song song (ma_bam khác) → 1 thành công, 1 `HET_QUA`, `con` = 0 không âm; một khách đủ điểm cho 1 lượt, 2 quà khác nhau song song → 1 qua, 1 `KHONG_DU_DIEM`, số dư không âm |
| B3 | App đổi hiện vật → 403 `QUA_DOI_O_QUAY` (đúng câu "Quà này đổi tại quầy"); App đổi voucher KHÔNG gửi PIN → 200 (chủ quán 15:57) |
| B4 | quầy `qua-da-doi` thấy `cho_nhan`; App `/kh/qua-da-doi` thấy cùng `ma`; Đã giao → `da_nhan`; bấm lần 2 → 409; giao phiếu đã quá hạn → 409 |
| B5 | voucher đổi, đặt hạn về quá khứ → đọc điểm → +cost đúng một dòng `hoan_qua`, grant `hoan_diem`; đọc lại 3 lần → vẫn một dòng; hai lượt đọc song song → một dòng |
| B5 | hiện vật chưa nhận quá hạn → hoàn; đã nhận → không hoàn; voucher đã dùng → không hoàn; voucher hết hạn đúng hôm nay (`het_han = hôm nay`) → CHƯA hoàn, hôm qua → hoàn (ngưỡng hai phía) |
| B5 | voucher đang bị phiên CK giữ → không hoàn; voucher đổi bằng điểm TRƯỚC bước 050 (không dòng `pos_doi_qua`) → không hoàn |
| B5 K5 | đơn tiêu voucher → huỷ đơn → voucher trả về ví, điểm KHÔNG hoàn lúc huỷ (VOUCHER-2 không đổi); [Q1] sau đó hết hạn → hoàn |
| B5 đua | đơn tiêu voucher và hoàn chạy chen → đúng một bên thắng (đơn thì không hoàn; hoàn thì đơn bị 400 `VOUCHER_DA_DUNG`) |
| C1 | `/kh/qua` liệt kê đủ/chưa đủ; `/kh/qua-da-doi`; **khách A gửi `phone` của B trong thân / tham số** → vẫn đổi bằng điểm A (B không mất điểm); phiếu của B không lộ ở A; không token → 401 |
| C2 | `thu_HOPDONG_KH.js` khớp (cửa mới có trong hợp đồng, `PHIEN_BAN` tăng) |
| D1 K5 | `/loyalty/redeem` cũ bằng khoá dịch vụ (App cũ) vẫn 200 + các bài cũ `thu_P24/P26a/P26c` xanh |
| D4 | thử tay (chủ quán) — 3 thao tác của phiếu |
| D2 | `dot_bien.py` — danh sách đột biến dưới bảng, mỗi tên chạy riêng + đối chứng |
| D3 | `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay` — ghi kết quả vào `trang_thai.md` |
| Q4 | giả lập: đổi hiện vật + hoàn `hoan_qua` → `bat_bien` KHÔNG báo lệch; dòng `redeem` mồ côi (không voucher, không phiếu) → VẪN báo lệch |

Ca "hai người cùng bấm" (đụng điểm): có ở B2 bấm đôi, B2 đua, B5 đua.

**Đường song song cần canh (K4):** mọi chỗ trừ điểm (`/redeem` cũ, cửa quầy mới, cửa App) → một hàm; mọi chỗ đổi trạng thái grant (`orders.js:1208` + `:1224` tiêu,
`tienDaTra.js:76` trả, hoàn mới) dùng chung điều kiện `status`; mọi chỗ đọc ví voucher (`layVoucherKhach` quầy + App) hiểu `hoan_diem`; `hoaDon.js:55`
(đếm điểm đã đổi trên bill — dòng `hoan_qua` không có `order_id` nên không lẫn vào); `donThu.js` / `backup.js` biết bảng mới.

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** đổi voucher bằng `/redeem` qua khoá dịch vụ · đổi nhiều lần một ngày · nhân viên quyền thấp · đổi đúng bằng số điểm ·
voucher hoàn về ví sau huỷ đơn vẫn dùng được trước hạn · voucher đang giữ cho phiên CK quá hạn vẫn chốt được · tạo quà voucher không gửi `loai` · App cũ không gửi `ma_bam`.

**Đột biến (dot_bien.py, mỗi chỗ vá VS- + BV-):** bỏ `kiemPin` · PIN kiểm sau khi ghi · bỏ `con > 0` · trừ `con` ngoài giao dịch · bỏ điều kiện số dư trong câu
INSERT (kiểm bằng SELECT trước) · bỏ UNIQUE `ma_bam` · bỏ `hoan_luc IS NULL` (hoàn hai lần) · hoàn không kiểm grant `available` · hoàn cả voucher đang giữ ·
so hạn `<=` thay `<` · App lấy phone từ thân · `/redeem` chép thân cũ (không qua `doiQua`) · App cho đổi hiện vật · giao quà không kiểm `chua_nhan`.

## 9. Câu hỏi MỚI (chưa có trong phiếu / sổ quyết định) — chat hỏi chủ quán
- **Q1** Voucher đổi điểm đã dùng → đơn bị huỷ → voucher về lại ví → sau đó hết hạn chưa dùng: hoàn điểm không? **Đề xuất: CÓ** (khi hết hạn nó đúng là
  "voucher đổi bằng điểm chưa dùng"; lúc huỷ đơn vẫn KHÔNG hoàn như VOUCHER-2). Làm theo đề xuất thì không thêm dòng code nào (điều kiện = grant `available`).
- **Q2** `POST /loyalty/redeem` cũ hôm nay cho NHÂN VIÊN đổi voucher của khách KHÔNG cần PIN → một nhân viên có thể đổi điểm của khách thành voucher (chia sẻ
  được) rồi tự dùng. **Đề xuất:** nhân viên gọi cửa cũ cũng phải gửi PIN; khoá dịch vụ (App cũ) giữ nguyên (D1 K5). Cần: thêm `cong_cu/gia_lap/kich_ban.js`
  vào Phạm vi (3 chỗ gọi `/loyalty/redeem` bằng nhân viên không PIN) và coi `thu_P24.js`, `thu_P26a.js`, `thu_P26c.js` là bài sửa theo hành vi đã duyệt
  (thêm PIN vào lời gọi). Không duyệt → giữ cửa cũ như hôm nay (không PIN) và ghi rõ ở CHƯA KIỂM / soát bảo mật.
- **Q3** Quà hiện vật quá hạn chưa nhận → hoàn điểm; có cộng lại 1 vào "Còn" không? **Đề xuất: CÓ** (món quà vẫn ở quầy; không cộng thì kho quà đếm thiếu dần).

- **Q4 (do agent soát kế hoạch tìm ra, đã kiểm):** đối soát chạy thật trên production dùng bất biến `cong_cu/gia_lap/bat_bien.js` (nạp ở
  `server/utils/doiSoat.js:19`): `bat_bien.js:207–215` đòi MỖI dòng `redeem` có ĐÚNG 1 voucher (`so_qua === 1`) và `:217–219` báo "loại dòng điểm lạ" cho mọi
  type ngoài earn / redeem / adjust-gắn-đơn. Đổi quà hiện vật (không voucher) và dòng hoàn `hoan_qua` sẽ làm màn Đối soát báo lệch giả. Sửa đúng: bất biến
  đếm quà qua `pos_doi_qua` (voucher hoặc phiếu) và nhận `hoan_qua` khi có đúng một dòng `pos_doi_qua.hoan_point_tx_id` trỏ tới. **Cần thêm
  `cong_cu/gia_lap/bat_bien.js` vào Phạm vi.** Cùng loại: `server/routes/registrations.js:23–35` `DAU_VET_KHACH` (khách có dấu vết thì không xoá được) nên
  có `pos_doi_qua` → **thêm `server/routes/registrations.js` vào Phạm vi** (1 dòng).
- **Q5** B4 ghi "mã / QR để quầy quét". Kế hoạch: App hiện mã phiếu (chữ, App tự vẽ QR từ mã nếu muốn), quầy mở hồ sơ bằng quét thẻ thành viên (QUET-1) rồi bấm
  "Đã giao quà" — KHÔNG thêm nhánh quét mã phiếu. Đề xuất: đồng ý cách này (ít dòng; quét thẳng mã phiếu để việc sau nếu cần).

## 10. Phạm vi dùng
`viec/DOI-DIEM-1/**`, `server/nang_cap/050_doi_diem.js`, `server/utils/doiQua.js` (mới), `server/utils/diemKhach.js`, `server/utils/donThu.js`,
`server/routes/loyalty.js`, `server/routes/rewards.js`, `server/routes/kh/index.js`, `server/routes/kh/loi.js`, `server/routes/backup.js`,
`client/src/components/DoiQua.jsx` (mới), `client/src/pages/Customers.jsx`, `client/src/pages/Settings.jsx`, `client/dist/**`, `HOP_DONG_API_KH.md`,
`cong_cu/thu_DOIDIEM1.js` (mới) + (Q4) `cong_cu/gia_lap/bat_bien.js`, `server/routes/registrations.js` + (nếu Q2 duyệt) `cong_cu/thu_P24.js`, `thu_P26a.js`, `thu_P26c.js`, `cong_cu/gia_lap/kich_ban.js` (CẦN thêm Phạm vi).
Không đụng: `orders.js`, `tienDaTra.js`, `voucherCode.js`, sổ việc, `main`.
