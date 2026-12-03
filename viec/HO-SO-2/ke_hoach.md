# HO-SO-2 — kế hoạch (chờ duyệt)

**Lời thường:** khách làm trắc nghiệm trên App, đồng ý chia sẻ thì App gửi về POS bản rút gọn (thể chính, thể kèm, ngày, phiên bản bộ câu) — POS giữ
5 lần gần nhất, khách xem / xoá được, ở quầy chỉ ai có quyền mới "Xem thể trạng" mới thấy. Thêm email + giới tính cho hồ sơ (khách sửa trên App, quầy sửa
theo quyền sửa khách đang có). Thông tin xuất hoá đơn làm sẵn chỗ lưu + cửa, nhưng có công tắc chủ quán, mặc định TẮT — tắt thì không đâu hiện / nhận.

## Đã đọc (lượt này)
- `server/routes/kh/index.js:41` `hoSo` danh sách trắng (6 trường) · `:224` GET /toi · `:251` PUT /toi (kiểm 400 trước, ngày sinh qua `datNgaySinh`,
  MỘT câu UPDATE) · `:375` 404 đường lạ sau token.
- `server/routes/kh/loi.js:9` bảng `LOI` (mã + lời, `bao()`); `server/middleware/khachAuth.js:39` khách lấy từ token (`req.khach` = cả hàng).
- `server/routes/customers.js:32,198,258,302` các đường quầy trả `SELECT *` pos_customers (qua `boMat`) → cột mới ở `pos_customers` sẽ đi ra mọi đường đó.
- `server/routes/customers-v2.js:73,96` quyền sửa khách đang có ở quầy = `manage_users` (địa chỉ, ghi chú); `:130` mẫu quyền riêng `sua_ngay_sinh`.
- `server/middleware/auth.js:101` `checkPermission` (owner luôn qua); `client/src/contexts/AuthContext.jsx:58` `hasPermission` (owner luôn true).
- `server/routes/users.js:184–208` danh sách quyền "Ai được làm gì" (`all_permissions`, có `nhom`).
- `server/routes/settings.js:114–150` PUT cài đặt: chặn khoá riêng, `kho_*` chỉ owner (`:133`), kiểm '0'/'1' (`:145`).
- `server/routes/backup.js:58` `BACKUP_TABLES` (`bangDangCo` bỏ bảng chưa có), xuất chỉ owner (`:319`, `:380`).
- `server/nang_cap/chay.js` (bước = một giao dịch, `themCot` tự sao lưu bảng), `017_chuong_trinh.js:64` mẫu gieo quyền `INSERT OR IGNORE`; bước cao nhất
  ở main là 049, phiếu chốt số **062**.
- `server/utils/thongTinMon.js:7` `THE_CHAT` (9 mã thể chất chung hai hệ — QUYET_DINH 31.10 "KH-TN-1 dùng lại").
- `server/database.js:94` `pos_customers.email` ĐÃ CÓ (không thêm cột email).
- `client/src/pages/Customers.jsx` 748 dòng (đã quá ~500) — khối mới đặt ở component riêng; `CaiDat/AppKhachHang.jsx` 64 dòng.
- `HOP_DONG_API_KH.md` PHIEN_BAN 26, bảng cửa `:24`, phần máy đọc `:465`, nhật ký `:523`; `cong_cu/thu_HOPDONG_KH.js` canh khớp code.

## Phương án

### 1. Chỗ lưu (bước 062)
- **A (chọn):** `pos_customers` thêm cột `gioi_tinh` (qua `themCot`); bảng mới `pos_kh_the_trang`, `pos_kh_the_trang_nhat_ky`, `pos_khach_hoa_don` (khoá `phone`).
  Gieo quyền `xem_the_trang` (owner 1, manager 1, staff 0 — 1a) và cài đặt `hoa_don_hien` = '0' bằng `INSERT OR IGNORE`. ~45 dòng, 1 file.
- B: bốn cột hoá đơn đặt luôn ở `pos_customers` (đúng chữ phiếu "cột … ở pos_customers"). Rủi ro: mọi đường quầy `SELECT *` (customers.js 4 chỗ,
  customers-v2 2 chỗ, sao lưu, xuất) trả luôn thông tin hoá đơn khi công tắc TẮT → phải lọc ở ≥ 6 đường + đọc cài đặt ở mỗi đường (+~30 dòng, dễ sót — K4).
- Chọn A: bảng riêng → chỉ hai cửa chủ động đọc nó, công tắc kiểm ở đúng hai cửa đó. Ít dòng hơn và không có đường song song để sót.

### 2. Quy tắc dùng chung — `server/utils/hoSoKhach.js` (mới, ~95 dòng)
Một quy tắc một hàm, /api/kh và quầy cùng gọi:
- `chuanEmail(v)` → chuỗi đã cắt + chữ thường | `null` (rỗng = xoá) | `{ loi: 'EMAIL_SAI' }` (mẫu `a@b.c`, ≤ 120 ký tự, không khoảng trắng).
- `GIOI_TINH = ['nu','nam','khac','khong_noi']`; `chuanGioiTinh(v)` → mã | `null` | `{ loi: 'GIOI_TINH_SAI' }`.
- `hoaDonBat()` đọc `pos_settings.hoa_don_hien` === '1'. `chuanHoaDon(o)` → `{ ten_don_vi ≤ 200, ma_so_thue /^\d{10}(-\d{3})?$/, dia_chi ≤ 300,
  email_nhan (chuanEmail) }` | `{ loi: 'HOA_DON_SAI' }`; `null` = xoá. `docHoaDon(phone)`, `ghiHoaDon(phone, o, nguoi)` (UPSERT / DELETE).
- Thể trạng: `SO_LAN_GIU = 5` (hằng số có tên); `chuanTheTrang(b)` — `the_chinh` ∈ `THE_CHAT`, `the_kem` mảng 0–2 mã ∈ `THE_CHAT`, khác `the_chinh`,
  không trùng; `phien_ban` chuỗi 1–20 ký tự `[A-Za-z0-9._-]`. **Không có trường nào khác được lưu** (thân có `tra_loi` / `cau` … bị bỏ qua — Cấm).
  `themTheTrang(phone, ban)`: MỘT giao dịch: INSERT (ngày = `getNow()` máy chủ, không tin đồng hồ máy khách) + `DELETE … WHERE phone = ? AND id NOT IN
  (SELECT id … ORDER BY id DESC LIMIT SO_LAN_GIU)` + nhật ký `('gui', phone, 'app_kh', luc)`. `dsTheTrang(phone)` mới trước.
  `xoaTheTrang(phone, id)`: `DELETE … WHERE id = ? AND phone = ?`; `changes = 0` → đọc id: không có → 404, của khách khác → 403; xoá được → nhật ký
  `('xoa', phone, nguoi, luc)` — nhật ký KHÔNG chứa thể / ngày làm / phiên bản.
- B (bỏ): viết thẳng trong hai file route → chép công thức hai nơi (trái LUAT §2 "một quy tắc — một hàm").

### 3. Cửa /api/kh — `server/routes/kh/index.js` (+~40), `loi.js` (+6 mã)
- `hoSo` thêm `email`, `gioi_tinh` (danh sách trắng — mọi cửa trả `khach` có hai trường này: xác minh, mật khẩu, GET/PUT /toi).
- GET /toi: thêm `hoa_don` **chỉ khi công tắc bật** (`{ ten_don_vi, ma_so_thue, dia_chi, email_nhan } | null`); tắt → không có khoá `hoa_don`.
- PUT /toi: nhận `email`, `gioi_tinh` (kiểm cùng lượt kiểm 400 hiện có, TRƯỚC khi ghi gì); `hoa_don`: tắt → 400 `HOA_DON_DANG_TAT`, bật → kiểm rồi ghi.
  Thứ tự ghi giữ như cũ (ngày sinh bị từ chối → không cột nào sửa); `hoa_don` ghi sau câu UPDATE. Trả `khach` (+ `hoa_don` khi bật).
- `POST /the-trang` `{ dong_y: true, the_chinh, the_kem?, phien_ban }` → `ban { id, the_chinh, the_kem[], ngay, phien_ban }`; `dong_y !== true` → 400
  `CHUA_DONG_Y`; sai dạng → 400 `THE_TRANG_SAI`.
- `GET /the-trang` → `data[] { id, the_chinh, the_kem[], ngay, phien_ban }` (của chính khách token, mới trước, ≤ 5).
- `DELETE /the-trang/:id` → `{ da_xoa: true }`; của khách khác → 403 `KHONG_PHAI_CUA_BAN`; không có → 404 `KHONG_TIM_THAY`.
- Mã mới trong `loi.js`: `CHUA_DONG_Y` 400 · `THE_TRANG_SAI` 400 · `KHONG_PHAI_CUA_BAN` 403 · `EMAIL_SAI` 400 · `GIOI_TINH_SAI` 400 · `HOA_DON_SAI` 400 ·
  `HOA_DON_DANG_TAT` 400. Khách LUÔN từ token; `sdt` / `phone` trong thân / tham số bị bỏ qua.

### 4. Quầy — máy chủ
- `server/routes/customers-v2.js` (+~35):
  - `GET /:phone/ho-so` (authenticate) → `{ email, gioi_tinh, hoa_don_hien, hoa_don? }` — `hoa_don` chỉ khi bật.
  - `PUT /:phone/ho-so` (`checkPermission('manage_users')` = quyền sửa khách đang có, cùng cửa địa chỉ `:73`) `{ email?, gioi_tinh?, hoa_don? }` — cùng hàm
    kiểm ở utils; `hoa_don` khi tắt → 400 `HOA_DON_DANG_TAT`.
  - `GET /:phone/the-trang` (`checkPermission('xem_the_trang')`) → `data[]`. Không quyền → 403 từ middleware; thể trạng KHÔNG đi qua bất kỳ đường
    `SELECT *` nào (bảng riêng) → "máy chủ không trả trường".
- `server/routes/users.js` (+1): `{ key: 'xem_the_trang', label: 'Xem thể trạng (kết quả trắc nghiệm App)', nhom: 'Khách hàng' }`.
- `server/routes/settings.js` (+3): `hoa_don_hien` chỉ nhận '0'/'1' (thêm vào vị từ `khoaSai` `:145`) và chỉ owner đổi (cùng khuôn `kho_*` `:133`).
- `server/routes/backup.js` (+3): thêm `pos_kh_the_trang`, `pos_kh_the_trang_nhat_ky`, `pos_khach_hoa_don` vào `BACKUP_TABLES` (cột `gioi_tinh` tự đi
  cùng `pos_customers`). Xuất vẫn chỉ owner như hiện có.
- `server/database.js`: KHÔNG đổi (gieo quyền + cài đặt nằm trong bước 062, như 017).
- `server/utils/donThu.js` (+~3, agent soát bắt): dọn dữ liệu thử theo SĐT — thêm `pos_kh_the_trang`, `pos_khach_hoa_don` vào `BANG_THEO_SDT` +
  `THU_TU_XOA` (khách thử bị dọn thì thể trạng / hoá đơn của số đó đi theo); `pos_kh_the_trang_nhat_ky` vào `BANG_KHONG_DON` (sổ chỉ-thêm như
  `pos_nhat_ky_pin`). Không thêm thì `thu_KHSDT1.js` ca D14 (dò PRAGMA) đỏ.

### 5. Quầy — giao diện (`client/src/`, rồi build `dist`)
- **A (chọn):** component mới `client/src/components/HoSoKhach.jsx` (~85 dòng): email, giới tính (xem; sửa khi `hasPermission('manage_users')`),
  khối hoá đơn chỉ khi `hoa_don_hien`, khối **"Thể trạng (App · ngày)"** chỉ khi `hasPermission('xem_the_trang')` (không quyền → không gọi cửa, không vẽ).
  Gọi máy chủ bằng `api.get / api.put` CÓ SẴN của `utils/api.js` (như `Customers.jsx:163` `api.post`) — KHÔNG sửa `api.js` (ngoài Phạm vi), không `fetch`
  trần. `Customers.jsx` +2 dòng (import + đặt component).
- `client/src/pages/CaiDat/AppKhachHang.jsx` (+~12): công tắc "Hiện thông tin xuất hoá đơn" — chỉ hiện với chủ quán (`isAdmin`).
- B (bỏ): viết thẳng vào `Customers.jsx` (748 dòng) → file càng to, trái LUAT §3.
- Thể chất hiện bằng tên tiếng Việt: dùng bảng tên có sẵn nếu client đã có (grep `binh_hoa` trong `client/src` lúc làm); chưa có thì hiện mã.

### 6. Ước lượng
Code: 062 ~45 · utils ~95 · kh ~46 · v2 ~35 · users/settings/backup ~7 · client ~105 ≈ **~330 dòng** (ngân sách ~250). Vượt vì phần giao diện quầy (B1 sửa
email / giới tính + A3 khối thể trạng + công tắc) — không có cách bỏ mà vẫn đạt A3, B1, B2. Thử: `thu_HOSO2.js` ~330 + sửa `thu_HOPDONG_KH` (nếu cần) ≈ **~350**.

## Bản hẹn /api/kh (KH-TN-1, KH-HOSO-1) — chuyển lên bảng cửa khi gộp, `PHIEN_BAN` kế tiếp (27 nếu chưa ai lấy)
| Cửa | Token | Gửi | Trả |
|---|---|---|---|
| `POST /the-trang` | có | `{ dong_y: true, the_chinh, the_kem?: [], phien_ban }` — App CHỈ gửi khi khách bấm đồng ý | `ban { id, the_chinh, the_kem[], ngay, phien_ban }` |
| `GET /the-trang` | có | — | `data[] { id, the_chinh, the_kem[], ngay, phien_ban }` (≤ 5, mới trước) |
| `DELETE /the-trang/:id` | có | — | `da_xoa` |
| `GET /toi` | có | — | `khach` thêm `email`, `gioi_tinh`; thêm `hoa_don { ten_don_vi, ma_so_thue, dia_chi, email_nhan } \| null` **chỉ khi quán bật** (không có khoá = ẩn ô) |
| `PUT /toi` | có | thêm `email?`, `gioi_tinh?` (`nu`/`nam`/`khac`/`khong_noi`, null = bỏ), `hoa_don?` (khi tắt → 400 `HOA_DON_DANG_TAT`) | `khach` (+ `email`, `gioi_tinh`) |
| xác minh / mật khẩu | — | — | `khach` thêm `email`, `gioi_tinh` |
- `the_chinh`, `the_kem[]` = mã thể chất chung (`binh_hoa … dac_bam`, QUYET_DINH 31.10). KHÔNG gửi câu trả lời — POS bỏ qua mọi trường khác.
- `ngay` do máy chủ ghi (giờ VN). POS giữ 5 lần gần nhất; lần thứ 6 đẩy lần cũ nhất ra.
- Mã lỗi mới: `CHUA_DONG_Y`, `THE_TRANG_SAI`, `KHONG_PHAI_CUA_BAN`, `EMAIL_SAI`, `GIOI_TINH_SAI`, `HOA_DON_SAI`, `HOA_DON_DANG_TAT`.
- `HOP_DONG_API_KH.md`: thêm dòng bảng cửa + "Ghi chú v27" + phần máy đọc + mã lỗi + nhật ký; tăng `PHIEN_BAN`.
- Chính sách riêng tư: không có trong kho POS → `## Phát hiện` P-1 (chat báo App KH đối chiếu văn bản).

## Ca thử — `cong_cu/thu_HOSO2.js` (khuôn `thu_KHAPI3.js`: database.js thật trên kho tạm, TZ=UTC), ánh xạ 1-1 Nghiệm thu
| Nghiệm thu | Ca (so status + `code`, không dò lời) |
|---|---|
| A1 | T1 gửi đủ → bảng có đúng 1 dòng, cột chỉ {id, phone, the_chinh, the_kem, ngay, phien_ban} (PRAGMA so BẰNG) · T2 thân có `tra_loi:[…]` → không cột / giá trị nào chứa · T3 gửi 6 lần → còn 5, mất đúng lần ĐẦU (phần tử bị loại là cái cũ nhất; ca 5 lần → còn 5 — biên trên/dưới) · T4 `ngay` = giờ VN máy chủ (TZ=UTC) |
| A2 | T5 thiếu `dong_y` → 400 CHUA_DONG_Y · T6 `dong_y: "true"` / `1` → 400 (chỉ `true`) · T7 mã thể sai / `the_kem` trùng `the_chinh` / 3 mã → 400 THE_TRANG_SAI · T8 GET của mình · T9 A gửi `?sdt=`/thân `sdt` của B → vẫn chỉ của A · T10 A xoá id của B → 403 KHONG_PHAI_CUA_BAN, dòng B còn · T11 xoá của mình → 200, dòng mất, nhật ký có dòng `xoa` KHÔNG chứa mã thể / phiên bản · T12 xoá id không có → 404 · T13 không token → 401 |
| A3 | T14 staff (không quyền) GET /v2/customers/:phone/the-trang → 403 · T15 manager → 200 có dữ liệu · T16 owner → 200 · T17 chủ quán tắt quyền manager → 403 · T18 GET /customers/:id, /customers/phone/:p, /v2/customers/:p, /v2/customers/:p/full KHÔNG có khoá `the_chinh`/`the_trang` · T19 bước 062 gieo `xem_the_trang` owner 1 / manager 1 / staff 0, chạy lại không đè giá trị chủ quán đã đổi |
| B1 | T20 PUT /toi email hợp lệ → GET /toi có; email sai dạng (`a@`, `a b@c.d`, 121 ký tự) → 400 EMAIL_SAI, KHÔNG cột nào đổi (gửi kèm `ten` mới) · T21 gioi_tinh 4 giá trị đúng → 200; `"x"` → 400 GIOI_TINH_SAI · T22 quầy PUT /v2/…/ho-so: staff → 403, manager → 200; email sai → 400 |
| B2 | T23 mặc định tắt: GET /toi KHÔNG có khoá `hoa_don`; PUT /toi có `hoa_don` → 400 HOA_DON_DANG_TAT, không ghi; quầy GET ho-so không có `hoa_don`, PUT → 400 · T24 manager đổi `hoa_don_hien` → 403; owner bật → 200; giá trị `"2"` → 400 · T25 bật: PUT /toi `hoa_don` hợp lệ → GET /toi có; MST sai → 400 HOA_DON_SAI · T26 bật rồi tắt lại → dữ liệu còn trong bảng nhưng không trả ra |
| B3 | T27 khách A GET /toi không có dữ liệu B (email / hoá đơn / thể trạng) · T28 `/export-all` (owner) có trang 3 bảng mới + trang Khách hàng có cột `gioi_tinh`; `/export/pos_kh_the_trang` owner → 200, manager → 403 (luật đang có) · T28b dọn dữ liệu thử một SĐT thử → thể trạng + hoá đơn của số đó mất; `thu_KHSDT1.js` xanh |
| C1 | `thu_HOPDONG_KH.js` (sẵn có) đỏ nếu code có cửa mà hợp đồng chưa ghi → sửa hợp đồng cho xanh |
| D1 K5 | T29 PUT /toi chỉ `ten`/`xung_ho`/`dia_chi`/`ngay_sinh` như cũ → 200, kết quả như trước; `thu_KHAPI2`, `thu_KH1`, `thu_KHAPI3`, `thu_HOPDONG_KH` xanh · T30 ngày sinh đã có + email mới → 409 NGAY_SINH_DA_CO và email KHÔNG đổi (thứ tự ghi cũ) |
| Đua | T31 hai lượt gửi thể trạng cùng lúc ×6 → còn đúng 5 dòng (giao dịch) · T32 hai lượt xoá cùng id → một 200, một 404, nhật ký 1 dòng |

Bài cũ có danh sách TRẮNG trường `khach` (hoSo) — vd `thu_KHAPI3.js` / `thu_HOPDONG_KH.js` — sẽ đỏ khi thêm `email`, `gioi_tinh`: sửa ĐÚNG dòng danh sách
(LUAT §6.7, vẫn so BẰNG), ghi `SỐ CA`. Bài nào bản gốc chạy trên code mới vẫn xanh thì xin `## Bài thử cũ sửa` (§6.9 — chạy kiểm trước khi ghi).

## Đột biến (`viec/HO-SO-2/dot_bien.py`, có đối chứng)
- `BV-DONG-Y` bỏ kiểm `dong_y` → T5 bắt · `VS-DONG-Y-TRUTHY` kiểm `!b.dong_y` thay `!== true` → T6 bắt
- `BV-CHU-XOA` xoá theo id không kèm phone → T10 bắt · `VS-XOA-404` trả 404 thay 403 → T10 bắt
- `VS-GIU-6` LIMIT 6 → T3 bắt · `VS-GIU-XOA-MOI` ORDER ASC (giữ cũ, bỏ mới) → T3 bắt
- `BV-QUYEN-TT` bỏ `checkPermission('xem_the_trang')` → T14 bắt · `VS-QUYEN-NV` gieo staff 1 → T19 bắt
- `BV-EMAIL` bỏ kiểm email → T20 bắt · `VS-EMAIL-GHI-TRUOC` ghi trước khi kiểm ngày sinh → T30 bắt
- `BV-CONG-TAC-NHAN` PUT /toi nhận `hoa_don` khi tắt → T23 bắt · `BV-CONG-TAC-TRA` GET /toi trả `hoa_don` khi tắt → T23 bắt
- `VS-CONG-TAC-QUAN-LY` cho manager đổi `hoa_don_hien` → T24 bắt · `BV-LUU-TRA-LOI` lưu thêm cột thân thô → T1/T2 bắt
- `BV-NHAT-KY-NOI-DUNG` nhật ký ghi `the_chinh` → T11 bắt · `BV-SAO-LUU` bỏ bảng khỏi BACKUP_TABLES → T28 bắt

## Đường song song cần canh (K4)
- Mọi cửa trả `khach` qua `hoSo` (xac-minh `:102`, mat-khau `matKhau.dangNhap(hoSo)`, GET/PUT /toi) → thêm trường ở MỘT chỗ `hoSo`.
- Mọi đường quầy `SELECT * pos_customers` → không mang thể trạng / hoá đơn (bảng riêng) — T18 khoá.
- Đường khác trả `SELECT *` hồ sơ khách: `registrations.js:222`, `utils/docKhach.js:15` (các GET `/v2/customers`), `kh/index.js:104` — chỉ mang thêm
  `gioi_tinh` (quầy được xem); thể trạng / hoá đơn ở bảng riêng nên không đi ra (T18 thêm `/v2/customers` danh sách).
- Dọn dữ liệu thử `utils/donThu.js` (xem mục 4). Khôi phục sao lưu (`backup.js:446`, chỉ owner) đưa lại thể trạng đã xoá + ghi được `hoa_don_hien` —
  giữ luật đang có, ghi `## Phát hiện` P-4.
- Hai nơi sửa email / giới tính (App PUT /toi, quầy PUT ho-so) → cùng `chuanEmail` / `chuanGioiTinh`. Hai nơi nhận hoá đơn → cùng `hoaDonBat` + `chuanHoaDon`.
- Đường ghi `pos_settings` (đã grep): `settings.js` PUT / (khoá tuỳ ý → chặn ở đây), `chuong-trinh.js:199`, `quang-cao.js:170`, `tiers.js:31`,
  `am-thanh.js:97` (đều khoá CỐ ĐỊNH của việc mình), khôi phục sao lưu `backup.js:446` (chỉ owner) → chỉ `PUT /settings` cần chặn.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- App cũ gửi PUT /toi không có trường mới (T29); App cũ đọc `khach` có thêm trường (chỉ thêm — không đổi / xoá trường).
- Chủ quán (owner) xem thể trạng dù bảng quyền không có dòng owner (T16). Quản lý mặc định xem được (T15).
- Khách chưa có email / giới tính / hoá đơn: GET trả `null` (dữ liệu cũ, không lỗi).
- Quầy lưu "Sửa thông tin" cũ (ghi chú + địa chỉ + ngày sinh) chạy như cũ — component mới không đụng `handleSaveDetail`.

## Chỗ chọn cần chat xác nhận (đều trong Nghiệm thu, không phải câu hỏi mới)
1. Thông tin hoá đơn ở **bảng riêng** `pos_khach_hoa_don` thay vì cột `pos_customers` (lý do ở mục 1 — tránh lộ qua 6 đường `SELECT *` khi tắt).
2. Giữ **5** lần gần nhất (mặc định phiếu A1). `the_kem` tối đa **2** mã.
3. A↔B: xoá của người khác → **403** (đúng phiếu), dù đơn hàng dùng 404 "không lộ tồn tại" — id thể trạng không mang nội dung.
4. Quyền sửa email / giới tính / hoá đơn ở quầy = `manage_users` (cùng quyền sửa địa chỉ hiện có).
5. Ngân sách code ~330 > ~250 (mục 6).

## Soát kế hoạch (agent phụ chỉ đọc)
Agent phụ (Explore, chỉ đọc) trả lời 4 câu — đã sửa vào kế hoạch:
1. Ngoài Phạm vi: bản đầu thêm hàm vào `client/src/utils/api.js` → bỏ, dùng `api.get/put` có sẵn (`api.js:297`).
2. Ngắn hơn: chỉ bỏ phần `api.js`; ~330 dòng có lý vì A3/B1/B2 đòi giao diện. (Gộp nhật ký vào bảng có sẵn: không có bảng nhật ký khách chung hợp — giữ bảng riêng.)
3. Ca thiếu: B3 "xuất Excel" → thêm T28 (`/export/:table`, cột `gioi_tinh`).
4. Song song sót: `utils/donThu.js` (dọn dữ liệu thử) → thêm vào mục 4 + T28b; khôi phục sao lưu → Phát hiện P-4; đường ghi `pos_settings` → đã grep, xác nhận;
   các đường `SELECT *` khác → ghi vào K4.
