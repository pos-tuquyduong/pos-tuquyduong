# MATKHAU-1 — kế hoạch (chờ duyệt)

**Nói ngắn:** khách App sẽ đăng nhập bằng SĐT + mật khẩu (máy chủ chỉ giữ bản băm — không ai đọc lại được), giữ đăng nhập 90 ngày.
Đổi mật khẩu hoặc quầy bấm "Xoá mật khẩu App" thì mọi máy đang đăng nhập của khách đó bị đăng xuất. Đổi PIN cần PIN cũ, hoặc khách vừa
đăng nhập bằng mã trong 10 phút (quên PIN). Bạn cần: đọc mục 7 (5 câu hỏi, mỗi câu có đề xuất của mình) và trả lời "duyệt" / sửa.

## 1. Code đã đọc (main d4f446a9 = HEAD ce442e7, lượt này)
- `server/middleware/khachAuth.js:11` `HAN_TOKEN = '30d'`; `:25` `kyTokenKhach(id)` ký `{ loai:'kh', id }`; `:28–48` `xacThucKhach` đọc `SELECT *` khách.
- `server/routes/kh/index.js:94–105` xac-minh trả `{ token, khach: hoSo(kh) }`; `:38` `hoSo` danh sách trắng; `:211` GET /toi; `:260–268` /gia-han;
  `:358–368` PUT /pin → `datPin(..., { lanDau: false })` — chỉ cần token; `:213` `router.use(xacThucKhach)`.
- `server/utils/pinKhach.js:27` `datPin` (có cờ `lanDau` = câu ghi tự giữ điều kiện "chưa có PIN"); `:40` `kiemPin` (giữ lượt trước khi so, khoá 5/15);
  `:66` `boMat` bỏ `password`, `pin_code` khỏi mọi câu trả `/customers` (`customers.js:19–24` bọc `res.json`).
- `server/utils/maKhach.js:122` `giuLuotNhanMa` (khuôn "đếm + chèn trong MỘT câu"); `:151` `xacMinhMa`. `pos_kh_lan_thu` đếm KHÔNG lọc `loai`
  (`:126–127`) → không dùng chung bảng này cho mật khẩu (sẽ ăn trần nhận mã bill).
- `server/index.js:61` `req.ip` = IP thật (`utils/ipKhach.js`, DANG-NHAP-2) — dùng `req.ip` là đủ.
- `server/routes/thanh-toan.js:151–171` PIN quầy: đặt lần đầu + `/pin/xoa` (`checkPermission('xoa_pin_khach')`) — KHÔNG đổi.
- `server/database.js:1108–1112` quyền `xoa_pin_khach` owner/manager 1, staff 0; `:1014` bảng `pos_nhat_ky_pin (phone, viec, ly_do, nguoi, luc)`.
- `server/nang_cap/chay.js:22–29` `themCot` (tự sao lưu bảng trước ALTER); bước cuối hiện có `037_anh_mon.js`.
- `server/routes/backup.js:305–311` xuất toàn bộ bảng (chỉ owner) + `:323` cửa tự động mỗi đêm; `:104` đã có `boCot` cho băm PIN chủ quán.
- `client/src/pages/Customers.jsx:546` `<MaDangNhapApp …/>` trong khung chi tiết; `components/MaDangNhapApp.jsx` gọi `api.post` (không fetch trần).
- Bài cũ khoá hành vi sẽ đổi: `cong_cu/thu_KHAPI3.js:306,310` (gia-hạn = 30 ngày); `cong_cu/thu_P3.js:467–470` (E7: A đổi PIN không gửi PIN cũ → 200).
  `HOP_DONG_API_KH.md:3` PHIEN_BAN 21, `:49` PUT /pin, `:304–306` 30 ngày, `:341` mã lỗi PUT /pin, `:398` bảng máy đọc.

## 2. Thiết kế từng phần — phương án A / B, chọn
### P1. Phiên hết hạn khi đổi / xoá mật khẩu (A3, C2)
- **A (chọn):** cột `phien_so INTEGER NOT NULL DEFAULT 0` trên `pos_customers`; token mang `pv`. `xacThucKhach`: `(tt.pv ?? 0) !== (khach.phien_so ?? 0)` → 401
  `KH_TOKEN_SAI`. Đổi / đặt / xoá mật khẩu: `phien_so = phien_so + 1` trong CÙNG câu ghi. Token cũ không có `pv` = 0 → vẫn chạy khi khách chưa từng
  đổi (K5: token 30 ngày đang có trên máy). ~8 dòng. Không so giờ (khỏi lệch UTC/VN, khỏi trùng giây).
- B: cột `phien_tu` (giờ VN) so với `iat` của token — phải đổi epoch ↔ giờ VN, token cấp cùng giây với lúc đổi bị nhập nhằng. Nhiều dòng hơn, rủi ro K7.
### P2. "Vừa xác minh mã trong 10 phút" (A3 quên mật khẩu, B2 quên PIN)
- **A (chọn):** token do `/dang-nhap/xac-minh` cấp mang thêm `xm = getNow()` (giờ VN). Cửa đổi mật khẩu / PIN coi là "vừa xác minh" khi
  `tt.xm >= getNow() − 10 phút` (hằng số `XAC_MINH_PHUT = 10` một chỗ, `matKhauKhach.js`). Ký bằng khoá khách → không giả / không kéo dài được;
  gắn đúng MÁY vừa nhận mã; `/gia-han` và token đổi mật khẩu cấp lại KHÔNG mang `xm`. Không thêm cột. ~10 dòng.
- B: cột `xac_minh_luc` trên khách — mọi token cũ (kể cả token bị lộ) đều hưởng 10 phút ngay khi chủ thật nhận mã. Kém an toàn hơn, thêm cột.
### P3. Đếm sai mật khẩu (A2)
- **A (chọn):** bảng mới `pos_kh_sai_mat_khau (id, sdt, ip, tao_luc)` + chỉ mục; `giuLuotMatKhau(sdt, ip)` = MỘT câu `INSERT … SELECT … WHERE
  (đếm theo SĐT trong 15 phút) < 5 AND (đếm theo IP trong 15 phút) < 20` (khuôn `giuLuotNhanMa`) TRƯỚC khi so băm → 100 lượt gửi cùng lúc cũng chỉ so
  tối đa 5. Đúng → `DELETE … WHERE sdt = ?` (xoá đếm sai). Đếm theo SĐT kể cả SĐT không có tài khoản (không lộ). Cửa sổ trượt 15 phút → "hết 15 phút mở lại".
  Hằng số `SAI_TOI_DA = 5`, `KHOA_PHUT = 15`, `SAI_IP_TOI_DA = 20` (Q2) một chỗ. ~20 dòng.
- B: cột `mk_sai`, `mk_khoa_den` trên khách (khuôn `kiemPin`) — SĐT không có tài khoản không có hàng để đếm → lộ "SĐT có tài khoản" qua 429; không đếm IP.
### P4. Đồng thời gian khi sai (A2)
- So `bcrypt.compare` với một BĂM GIẢ (sinh một lần khi nạp module) khi: SĐT không là khách / chưa có mật khẩu. Mọi nhánh sai đi qua đúng một lần compare
  → cùng mã `MAT_KHAU_SAI` 400, cùng lời, thời gian xấp xỉ.
### P5. Chỗ đặt cửa — file riêng (phiếu)
- **A (chọn):** `server/routes/kh/matKhau.js` (router) gắn ở `index.js` MỘT dòng TRƯỚC `router.use(xacThucKhach)`:
  `router.use(require('./matKhau')({ hoSo }))`. Trong đó: `POST /dang-nhap/mat-khau` (không token), `PUT /mat-khau` và `PUT /pin` (gắn `xacThucKhach`
  từng cửa). PUT /pin CŨ ở `index.js:358–368` XOÁ (dời sang) → index.js chỉ thêm 1 dòng mount + 1 trường `co_mat_khau` ở GET /toi + bỏ khối PUT /pin.
- B: viết thẳng trong index.js — va KH-MUA-2 đang sửa cùng file.
### P6. Quy tắc + CSDL mật khẩu — `server/utils/matKhauKhach.js` (mới, ~90 dòng)
`luatMatKhau(mk, sdt)` → null | mã lỗi · `dangNhapMatKhau(sdt, mk, ip)` → `{ kh }` | `{ loi }` · `kiemMatKhauCu(kh, mk, ip)` (cùng bộ đếm, SĐT = của token)
· `datMatKhau(khachId, mkMoi)` → phien_so mới · `xoaMatKhau(phone, nguoi)` (+ nhật ký) · `vuaXacMinh(tt)` · `coMatKhau(kh)`. Băm `bcryptjs` cost 10
(cùng `pinKhach`). Không log mật khẩu / băm (lỗi chỉ `err.message` qua `loiMayChu`).
- Luật A1: chuỗi; ≥ 6 ký tự (đếm theo `[...]`); ≤ 72 byte UTF-8 (bcrypt bỏ phần sau 72 byte — cắt im lặng là lỗ) → `MAT_KHAU_YEU`; toàn một ký tự lặp →
  `MAT_KHAU_YEU`; bằng SĐT ở dạng `0xxxxxxxxx`, bỏ số 0 đầu, `84…`, `+84…` → `MAT_KHAU_TRUNG_SDT`.
### P7. Cửa App
- `POST /api/kh/dang-nhap/mat-khau { sdt, mat_khau }`: SĐT sai dạng → `SDT_KHONG_HOP_LE` (chỉ dạng, không lộ); giữ lượt (hết → 429 `QUA_NHIEU_LAN`); so;
  sai → 400 `MAT_KHAU_SAI`; đúng → xoá đếm, `{ success, token (pv = phien_so, KHÔNG xm), khach: hoSo(kh) }`.
- `PUT /api/kh/mat-khau { mat_khau_moi, mat_khau_cu? }` (token): kiểm luật TRƯỚC (không tốn lượt); chưa có mật khẩu → đặt (câu ghi giữ điều kiện
  `mat_khau_bam IS NULL`, mất đua → coi như "đã có"); đã có → `vuaXacMinh` HOẶC `mat_khau_cu` đúng (qua bộ đếm; sai → `MAT_KHAU_SAI`; không gửi →
  400 `CAN_MAT_KHAU_CU`). Ghi băm + `phien_so + 1`, trả `{ success, token }` mới. SĐT chỉ từ token — `sdt`/`phone` trong thân bị bỏ.
- `PUT /api/kh/pin { pin, pin_lai, pin_cu? }` (token): kiểm dạng PIN mới trước; `vuaXacMinh` → `datPin(lanDau:false)`; có `pin_cu` → `kiemPin` (đếm / khoá
  sẵn có: `PIN_SAI` 400, `PIN_DANG_KHOA` 423) rồi `datPin(lanDau:false)`; còn lại → `datPin(lanDau:true)` (đặt lần đầu như cũ; đã có PIN → câu ghi
  changes 0 → trả `CAN_PIN_CU` 400 thay `PIN_DA_CO`). Không đổi `pinKhach.js` ngoài `boMat`.
- `GET /toi`: thêm `co_mat_khau` (chỉ trong `khach` của chính token; KHÔNG vào `hoSo` → xac-minh / PUT /toi không đổi danh sách trường).
- `HAN_TOKEN = '90d'`; `/gia-han` ký với `pv` hiện tại (đã kiểm khớp ở middleware).
### P8. Quầy (C1, C2)
- `POST /api/pos/customers/phone/:phone/xoa-mat-khau` trong `customers.js`, `authenticate + checkPermission('xoa_pin_khach')` (Q1). Ghi
  `mat_khau_bam = NULL, phien_so = phien_so + 1` + một dòng `pos_nhat_ky_pin` `viec = 'xoa_mat_khau_app'`, `nguoi`, `luc = getNow()` (cùng giao dịch).
  Trả `{ success, da_xoa: true|false }` (false = khách chưa có mật khẩu — vẫn ghi phien_so? KHÔNG: chỉ khi có mật khẩu; đỡ đăng xuất oan).
- `pinKhach.boMat`: bỏ thêm `mat_khau_bam` (và thêm `co_mat_khau`) → mọi đường `/customers` không lộ băm, kể cả đường thêm sau.
- Giao diện: `client/src/components/XoaMatKhauApp.jsx` (~35 dòng, `api.post`, `window.confirm` một bước, báo bằng `baoXong`/`baoLoi` sẵn có) hiện
  ngay dưới `MaDangNhapApp` ở `Customers.jsx:546` khi `hasPermission('xoa_pin_khach')`. Không có "xem mật khẩu". Build `client/dist`.
### P9. Nâng cấp CSDL `server/nang_cap/038_mat_khau_khach.js` (Q3 về số)
`ctx.themCot('pos_customers', 'mat_khau_bam TEXT')`, `ctx.themCot('pos_customers', 'phien_so INTEGER NOT NULL DEFAULT 0')` (hàm `themCot` bọc sẵn số bước — chay.js:53), `CREATE TABLE IF NOT EXISTS
pos_kh_sai_mat_khau …` + `CREATE INDEX IF NOT EXISTS` (sdt, tao_luc) và (ip, tao_luc). Chỉ THÊM. Code đọc cột bằng `?? 0` / `!!` → bước chưa chạy không 500.

## 3. Ước lượng
| File | Dòng code |
|---|---|
| utils/matKhauKhach.js (mới) | ~90 |
| routes/kh/matKhau.js (mới) | ~75 |
| routes/kh/index.js | +3 / −11 |
| routes/kh/loi.js | +5 mã |
| middleware/khachAuth.js | ~12 |
| utils/pinKhach.js (boMat) | ~3 |
| routes/customers.js | ~20 |
| nang_cap/038_mat_khau_khach.js (mới) | ~15 |
| components/XoaMatKhauApp.jsx (mới) + Customers.jsx | ~38 |
| **Tổng** | **~260** (ngân sách ~350) |
Thử: `cong_cu/thu_MATKHAU1.js` ~380 dòng; sửa `thu_KHAPI3.js:306,310` (D1 30 → 90 ngày), `thu_KH1.js:238` (A3 "ĐÚNG 30 ngày" → 90 — soát kế hoạch bắt), `thu_P3.js` (E7 gửi `pin_cu`), `thu_HOPDONG_KH.js` nếu bảng cửa đổi.
Không đổi: `maKhach.js` (xac-minh ký `xm` ở route, không ở hàm), `customers-v2.js`, `kiem_tra_truoc_khi_giao.js`.

## 4. Ca thử `cong_cu/thu_MATKHAU1.js` — ánh xạ nghiệm thu (giả lập máy chủ thật + CSDL thử, như thu_P3 / thu_KHAPI3)
| Nghiệm thu | Ca |
|---|---|
| A1 | M1a 5 ký tự → `MAT_KHAU_YEU`, 6 ký tự → 200 (ngay trên / ngay dưới) · M1b `111111`, `aaaaaa` → YEU; `111112` → 200 · M1c bằng SĐT, bỏ 0, `84…`, `+84…` → `TRUNG_SDT`; SĐT có 1 số khác → 200 · M1d > 72 byte → YEU, đúng 72 → 200 · M1e cột lưu bắt đầu `$2`, không bằng chuỗi thô · M1f không đường nào trả băm: quét thân trả của `/kh/*` (toi, xac-minh, dang-nhap, mat-khau, gia-han) + 10 đường `/pos/customers` (khuôn E6 thu_P3) không chứa `mat_khau_bam` lẫn chuỗi băm · M1g log: bắt `console.*` suốt bài, không dòng nào chứa mật khẩu thử / băm |
| A2 | M2a đúng → 200 token + khach (cùng danh sách trường xac-minh) · M2b BỐN sai (SĐT không là khách · khách chưa có mật khẩu · sai mật khẩu · mật khẩu rỗng) → CÙNG status + code + error · M2c đồng thời gian: đếm số lần `bcrypt.compare` được gọi = 1 ở cả 4 nhánh (đo bằng bọc hàm, tất định — không đo đồng hồ) · M2d 4 sai rồi đúng → 200 · M2e 5 sai → lần 6 (dù đúng) 429 `QUA_NHIEU_LAN` · M2f lùi `tao_luc` 15 phút + 1 giây → mở lại 200; lùi 15 phút − 1 giây → vẫn 429 · M2g đúng xoá đếm: 4 sai, đúng, 4 sai nữa → vẫn 200 · M2h 20 lượt sai cùng lúc (Promise.all) → tối đa 5 lượt so · M2i IP: 20 sai trên 20 SĐT khác cùng IP → SĐT thứ 21 429; IP khác → 400 thường |
| A3 | M3a đặt lần đầu không mật khẩu cũ → 200 + token mới · M3b đổi không gửi cũ, token cũ (không xm) → 400 `CAN_MAT_KHAU_CU` · M3c đổi cũ sai → `MAT_KHAU_SAI` + tốn lượt · M3d đổi cũ đúng → 200 · M3e token xac-minh (xm vừa cấp) đổi không cần cũ → 200 · M3f xm lùi 10 phút + 1 giây → `CAN_MAT_KHAU_CU`; 10 phút − 1 giây → 200 · M3g sau đổi: token cũ → 401 ở `/toi`, `/gia-han`, `/pin`; token mới trả về → 200 · M3h đăng nhập mật khẩu mới 200, cũ 400 · M3i khách A gửi `sdt`/`phone` của B → chỉ A đổi, băm B nguyên |
| A4 | M4a token xac-minh / dang-nhap / gia-han `exp − iat = 90 × 86400` · M4b token ký kiểu cũ `{loai,id}` hạn 30 ngày (không pv) → `/toi` 200 khi phien_so = 0 (K5) |
| A5 | M5a `/toi` `co_mat_khau` false trước, true sau đặt · M5b xac-minh / PUT /toi KHÔNG có trường `co_mat_khau` (danh sách trắng hoSo giữ nguyên) |
| B1 | P1a chưa có PIN, không pin_cu → 200 (như cũ) · P1b có PIN, không pin_cu, token không xm → 400 `CAN_PIN_CU`, PIN nguyên · P1c pin_cu sai → `PIN_SAI`, đếm `pin_sai` +1; 5 lần → 423 · P1d pin_cu đúng → 200 · P1e A gửi SĐT của B → PIN B nguyên |
| B2 | P2a xin mã quầy → xac-minh → token xm → đổi PIN không pin_cu → 200 · P2b xm quá 10 phút + 1 giây → `CAN_PIN_CU`; − 1 giây → 200 · P2c token gia-hạn từ token xm → KHÔNG còn xm (`CAN_PIN_CU`) |
| C1 | Q1a staff → 403, băm nguyên · Q1b manager → 200 `da_xoa: true`, cột NULL, 1 dòng `pos_nhat_ky_pin` viec `xoa_mat_khau_app` + nguoi + luc dạng getNow · Q1c owner → 200 · Q1d khách chưa có mật khẩu → `da_xoa: false`, phien_so không đổi · Q1e sau xoá: dang-nhap mật khẩu → `MAT_KHAU_SAI`; xin mã → xac-minh → đặt lại lần đầu 200 · Q1f thân trả `/pos/customers/*` có `co_mat_khau`, không `mat_khau_bam` |
| C2 | Q2a token App trước xoá → 401 sau xoá |
| D1 | M-D0 `HOP_DONG_API_KH.md` PHIEN_BAN > 21 và dòng nhật ký cuối file nhắc MATKHAU-1 · `thu_HOPDONG_KH.js` xanh (bảng máy đọc có 2 cửa mới); `thu_MATKHAU1` M-D kiểm từng mã lỗi mới có trong `loi.js` và hợp đồng |
| D2 | `viec/MATKHAU-1/BAO_APPKH.md` (màn đăng nhập MỘT kiểu: ô mật khẩu + "Đăng nhập bằng mã"; đặt / đổi mật khẩu; quên mật khẩu; quên PIN; mã lỗi; 90 ngày; phiên hết sau đổi) — tài liệu, không bài thử |
| E1 đỏ | Chạy `thu_MATKHAU1.js` trên d4f446a9 → ĐỎ (chưa có cửa `/dang-nhap/mat-khau`, PUT /pin đổi không cần PIN cũ, hạn 30 ngày); ghi `bang_chung_do.txt` + `SỐ CA`. Cách hiểu "lần 5 khoá": lần sai thứ 5 trả `MAT_KHAU_SAI`, từ lượt 6 trở đi (kể cả đúng) 429 — cùng cách `kiemPin` (pinKhach.js:44–47) |
| E4 | Thử tay (chủ quán): (1) quản lý mở khách → "Xoá mật khẩu App" → hộp xác nhận → Đồng ý → báo đã xoá; (2) đăng nhập tài khoản nhân viên → không thấy nút; (3) App cũ của khách đó bị đăng xuất. `window.confirm` một bước: kiểm bằng đọc mã + thử tay (CHƯA KIỂM máy) |
| E2 (K5) | K5a đăng nhập bằng mã như cũ (xin-ma → xac-minh) · K5b khách chưa có mật khẩu dùng mọi cửa token · K5c đặt PIN lần đầu App · K5d token 30 ngày cũ (= M4b) · K5e quầy `POST /pos/thanh-toan/pin` đặt PIN lần đầu → 200; quầy `/pin/xoa` → 200 · K5f mua hàng trừ tài khoản bằng PIN (`giuCho.kiemPin`) vẫn qua sau khi đổi PIN bằng xm |
| Hai người cùng bấm | M2h (đoán song song) · M3j hai PUT /mat-khau đặt lần đầu cùng lúc → đúng một 200, một `CAN_MAT_KHAU_CU` |

## 5. Đột biến `viec/MATKHAU-1/dot_bien.py` (có đối chứng bản chưa đột biến xanh; mỗi cái một dòng tên nguyên chuỗi)
`BV-BAM-GIA` (bỏ so băm giả → M2c) · `VS-SAI-6` (5 → 6 lần → M2e) · `VS-GIU-SAU-SO` (giữ lượt SAU khi so → M2h) · `BV-IP` (bỏ vế IP → M2i) ·
`BV-MK-CU` (bỏ kiểm mật khẩu cũ → M3b) · `VS-XM-11` (10 → 11 phút → M3f/P2b) · `BV-XM-GIA-HAN` (gia-hạn chép xm → P2c) · `BV-PHIEN` (bỏ `phien_so + 1`
khi đổi → M3g) · `BV-PHIEN-MW` (middleware bỏ so pv → M3g, Q2a) · `BV-PIN-CU` (PIN đổi không cần cũ — `lanDau:false` ở nhánh cuối → P1b) · `BV-QUYEN-XOA`
(bỏ checkPermission → Q1a) · `BV-PHIEN-XOA` (xoá không tăng phien_so → Q2a) · `BV-BOMAT` (boMat không bỏ mat_khau_bam → M1f/Q1f) · `VS-TRUNG-SDT-0` (bỏ dạng
bỏ-số-0 → M1c) · `VS-72` (bỏ trần 72 byte → M1d) · `VS-SDT-THAN` (lấy SĐT từ thân → M3i) · `VS-HAN-30` (HAN_TOKEN về 30d → M4a).

## 6. Đường song song (K4) và luồng hợp lệ (K5)
- Mọi chỗ ký token khách: `index.js` xac-minh, `/gia-han`, `matKhau.js` dang-nhap + đổi mật khẩu → tất cả qua `kyTokenKhach(id, { pv, xm })` (tham số mặc
  định — bài cũ gọi `kyTokenKhach(id)` vẫn chạy, pv 0). `quay.js` không ký token (đã grep: chỉ `index.js:102,263`).
- Mọi chỗ đổi `mat_khau_bam` đều tăng `phien_so` trong CÙNG câu (đặt, đổi, xoá quầy) — đột biến BV-PHIEN / BV-PHIEN-XOA.
- Mọi đường trả hàng `pos_customers` ra ngoài: `/customers/*` qua `boMat`; `/kh/*` qua `hoSo`; `docKhach.js` (customers-v2) chọn trường; `registrations.js:222`
  chỉ nhật ký trường chọn (`COT_NHAT_KY_KHACH`) — M1f quét. **SÓT (soát kế hoạch bắt):** `server/utils/donThu.js:31` `COT_BI_MAT = ['pin_code', 'password', 'ma_bam']` che cột bí mật trong bản chụp khách ghi `pos_sync_logs` (mọi nhân viên đọc qua GET /sync/logs) — thiếu `mat_khau_bam` → lộ băm → Q5. Sao lưu `backup.js` → Q4.
- PIN: đường quầy `thanh-toan.js` (đặt lần đầu, xoá) và `giuCho.kiemPin` KHÔNG đổi — K5e, K5f.
- Đếm sai mật khẩu ở cả HAI cửa (đăng nhập, mật khẩu cũ khi đổi) dùng MỘT hàm giữ lượt.

## 7. Câu hỏi cho chủ quán (đề xuất của mình — bạn chỉ cần xác nhận)
- **Q1 Quyền nút "Xoá mật khẩu App":** dùng lại quyền sẵn có `xoa_pin_khach` (chủ quán + quản lý: có; nhân viên: không). Thêm quyền mới phải sửa
  `server/database.js` — ngoài Phạm vi. **Đề xuất: dùng lại.** Nhật ký ghi vào bảng sẵn có `pos_nhat_ky_pin` (việc `xoa_mat_khau_app`).
- **Q2 Trần theo IP:** ngoài 5 lần sai / SĐT / 15 phút, chặn thêm 20 lần sai / IP / 15 phút (chống một máy dò nhiều SĐT; khuôn DANG-NHAP-2 dùng 20 / IP).
  Lưu ý: ai biết SĐT khách có thể cố ý gõ sai 5 lần để khoá đăng nhập MẬT KHẨU của khách đó 15 phút — khách vẫn đăng nhập bằng mã được. **Đề xuất: 20.**
- **Q3 Số bước nâng cấp:** mình đặt `038_mat_khau_khach.js`. Nếu KH-MUA-2 gộp trước và cũng có bước 038 → chat ghép phải đổi số của việc gộp sau
  (trùng số thì bước sau bị BỎ QUA IM LẶNG — xem Phát hiện). **Đề xuất: chat ghép kiểm số khi gộp;** phép kiểm "số bước trùng" để việc sau (HOC).
- **Q5 Nhật ký dọn khách (`server/utils/donThu.js:31`):** bản chụp khách bị dọn ghi vào nhật ký nhân viên xem được; danh sách che cột bí mật chưa có cột mật khẩu mới.
  **Đề xuất: thêm `server/utils/donThu.js` vào Phạm vi** để thêm `'mat_khau_bam'` vào `COT_BI_MAT` (1 dòng) + ca thử M1h. Đây là lỗ bảo mật thật nếu không sửa.
- **Q4 Sao lưu Excel:** tệp sao lưu (chỉ chủ quán; và bản tự động mỗi đêm) đang xuất nguyên bảng khách → sẽ có cột băm mật khẩu (như băm PIN khách đang có).
  Băm không đọc ngược được, nhưng mật khẩu yếu 6 ký tự dò được nếu tệp lộ. **Đề xuất:** thêm `boCot: ['mat_khau_bam']` cho `pos_customers` ở
  `server/routes/backup.js` (cần thêm file này vào Phạm vi; khôi phục từ sao lưu thì khách đặt lại mật khẩu bằng mã). Không duyệt thì giữ như PIN hiện nay.
