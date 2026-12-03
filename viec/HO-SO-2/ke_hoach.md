# HO-SO-2 — kế hoạch (bản 2 — sau "Sửa duyệt 18:10": BỎ HẲN trắc nghiệm)

**Lời thường:** hồ sơ khách có thêm email + giới tính (khách sửa trên App, quầy sửa theo quyền sửa khách đang có). Thông tin xuất hoá đơn làm sẵn chỗ
lưu + cửa, có công tắc chủ quán "Hiện thông tin xuất hoá đơn", mặc định TẮT — tắt thì App và quầy không hiện, /api/kh không trả / không nhận.
Phần trắc nghiệm (bảng, cửa, khối Thể trạng, quyền) **BỎ HẲN** theo chủ quán 17:50 — bản 1 (@41f67e7e) chưa viết dòng code trắc nghiệm nào nên không
có gì phải gỡ ngoài kế hoạch; bước 062 không tạo bảng trắc nghiệm.

Đã duyệt (phiếu "Duyệt kế hoạch 17:20"): bảng riêng cho hoá đơn · 403 · ai sửa được địa chỉ khách thì sửa được 3 ô · ~330 dòng (nay ít hơn vì bỏ trắc nghiệm) ·
giới tính `nu` · `nam` · `khac` · `khong_noi` · null.

## Đã đọc (lượt này + bản 1)
- `server/routes/kh/index.js:41` `hoSo` (danh sách trắng 6 trường), `:224` GET /toi, `:251` PUT /toi (kiểm 400 trước, ngày sinh qua `datNgaySinh` ghi trước,
  MỘT câu UPDATE).
- `server/routes/kh/loi.js:9` bảng `LOI`; `server/middleware/khachAuth.js:39` khách = hàng CSDL theo token.
- `server/routes/customers-v2.js:73,96` quyền sửa khách ở quầy = `manage_users`; `chacCoKhach` tạo khách khi SĐT chưa có (`:22`).
- `server/utils/docKhach.js:14` bốn GET `/v2/customers` chọn trường (không rải `SELECT *`) — không đổi.
- `server/routes/settings.js:114–200` PUT cài đặt: `kho_*` chỉ owner (`:133`), kiểm '0'/'1' (`:145`), ghi bằng UPSERT.
- `server/routes/backup.js:58` `BACKUP_TABLES`; xuất / khôi phục chỉ owner (`:319`, `:380`, `:448`).
- `server/utils/donThu.js:42–60` dọn dữ liệu thử theo SĐT (`BANG_THEO_SDT`, `THU_TU_XOA`, `BANG_KHONG_DON`; bài `thu_KHSDT1.js` dò PRAGMA canh).
- `server/routes/registrations.js:23–41` xoá khách "trắng" (`DAU_VET_KHACH`, ngoài Phạm vi).
- `server/nang_cap/chay.js:84` bước = `chay(tx, { themCot })`; mẫu `038_mat_khau_khach.js`, `017_chuong_trinh.js:64`.
- `server/database.js:94` `pos_customers.email` ĐÃ CÓ — không thêm cột email.
- `client/src/pages/Customers.jsx` 748 dòng; `client/src/pages/CaiDat/AppKhachHang.jsx` 64 dòng (thẻ chỉ chủ quán); `client/src/utils/api.js:297` `api` chung.
- Bài cũ khoá danh sách trường `khach`: `thu_KH1.js:441`, `thu_ANHMON2.js:213` (so BẰNG) — sẽ đỏ khi thêm `email`, `gioi_tinh` → sửa đúng dòng (LUAT §6.7).

## Phương án

### 1. Chỗ lưu — bước `server/nang_cap/062_ho_so.js` (~20 dòng)
- **A (chọn):** `themCot('pos_customers', 'gioi_tinh TEXT')`; bảng mới `pos_khach_hoa_don (id INTEGER PRIMARY KEY, phone TEXT UNIQUE, ten_don_vi, ma_so_thue, dia_chi, email_nhan,
  sua_luc, sua_boi)` (khi làm: có `id` vì donThu xoá dòng theo id — xem chú thích `062_ho_so.js`); `INSERT OR IGNORE pos_settings ('hoa_don_hien', '0')`.
- B: bốn cột hoá đơn ở `pos_customers` → đi ra mọi đường `SELECT *` (customers.js 4 chỗ, xoá khách nhật ký, sao lưu…) khi công tắc TẮT. Bỏ (chat đã duyệt A).

### 2. Quy tắc dùng chung — `server/utils/hoSoKhach.js` (mới, ~55 dòng)
- `chuanEmail(v)` → chuỗi cắt khoảng trắng + chữ thường | `null` (rỗng / null = xoá) | `{ loi: 'EMAIL_SAI' }` (một `@`, có dấu chấm sau `@`, không khoảng trắng,
  ≤ 120 ký tự; không phải chuỗi → lỗi).
- `GIOI_TINH = ['nu','nam','khac','khong_noi']`; `chuanGioiTinh(v)` → mã | `null` | `{ loi: 'GIOI_TINH_SAI' }`.
- `hoaDonBat()` → `pos_settings.hoa_don_hien === '1'`.
- `chuanHoaDon(o)` → `null` (xoá) | `{ ten_don_vi ≤ 200, ma_so_thue /^\d{10}(-\d{3})?$/, dia_chi ≤ 300, email_nhan (chuanEmail) }` (ba ô chữ bắt buộc có, email_nhan
  tuỳ chọn) | `{ loi: 'HOA_DON_SAI' }`.
- `docHoaDon(phone)` → 4 trường | null. `ghiHoaDon(phone, hd, nguoi)` → UPSERT hoặc DELETE khi `hd === null`.
- B (bỏ): viết trong hai route → chép công thức hai nơi (LUAT §2).

### 3. Cửa /api/kh — `routes/kh/index.js` (+~15), `loi.js` (+4 mã)
- `hoSo` thêm `email`, `gioi_tinh` → mọi cửa trả `khach` (xác minh, mật khẩu, GET/PUT /toi) cùng có.
- GET /toi: `hoa_don` (4 trường | null) **chỉ khi bật**; tắt → không có khoá `hoa_don`.
- PUT /toi: `email`, `gioi_tinh` kiểm cùng lượt kiểm 400 hiện có (TRƯỚC khi ghi gì) rồi vào cùng câu UPDATE; `hoa_don`: tắt → 400 `HOA_DON_DANG_TAT`;
  bật → kiểm (400 `HOA_DON_SAI`) TRƯỚC khi ghi gì, ghi sau câu UPDATE; trả `khach` (+ `hoa_don` khi bật). Thứ tự cũ giữ (ngày sinh bị từ chối → không gì
  được ghi). Danh sách khoá "ít nhất một" thêm ba khoá mới.
- Mã mới: `EMAIL_SAI` 400 · `GIOI_TINH_SAI` 400 · `HOA_DON_SAI` 400 · `HOA_DON_DANG_TAT` 400.

### 4. Quầy — máy chủ
- `customers-v2.js` (+~30): `GET /:phone/ho-so` (authenticate — mọi nhân viên đang xem được hồ sơ) → `{ email, gioi_tinh, hoa_don_hien, hoa_don? }` (`hoa_don` chỉ khi
  bật); `PUT /:phone/ho-so` (`checkPermission('manage_users')`) `{ email?, gioi_tinh?, hoa_don? }` — cùng hàm utils; tắt mà gửi `hoa_don` → 400
  `HOA_DON_DANG_TAT`; khách chưa có → 404 (KHÔNG tạo khách — không cần cho 3 ô này).
- `settings.js` (+3): `hoa_don_hien` chỉ '0'/'1' (vị từ `khoaSai`) và chỉ owner đổi (khuôn `kho_*`).
- `backup.js` (+1): `pos_khach_hoa_don` vào `BACKUP_TABLES` (cột `gioi_tinh` tự đi cùng trang Khách hàng).
- `donThu.js` (+2): `pos_khach_hoa_don` vào `BANG_THEO_SDT` + `THU_TU_XOA` (dọn khách thử thì thông tin hoá đơn đi theo).

### 5. Quầy — giao diện (build `dist` sau khi sửa)
- **A (chọn):** `client/src/components/HoSoKhach.jsx` (mới, ~70): email + giới tính (xem; sửa + Lưu khi `hasPermission('manage_users')`), khối hoá đơn chỉ khi
  `hoa_don_hien`. Gọi `api.get / api.put` có sẵn — KHÔNG sửa `utils/api.js` (ngoài Phạm vi), không `fetch` trần. `Customers.jsx` +2 dòng.
- `CaiDat/AppKhachHang.jsx` (+~15): công tắc "Hiện thông tin xuất hoá đơn" (thẻ đã chỉ chủ quán; máy chủ vẫn chặn quản lý).
- B (bỏ): viết thẳng vào `Customers.jsx` (đã 748 dòng).

### 6. Ước lượng
Code: 062 ~20 · utils ~55 · kh ~19 · v2 ~30 · settings/backup/donThu ~6 · client ~87 + build ≈ **~220** (ngân sách ~250). Thử ≈ ~250 + sửa 2 dòng bài cũ.

## Bản hẹn /api/kh (KH-HOSO-1 phần hồ sơ) — `PHIEN_BAN` kế tiếp lúc gộp (27 nếu chưa ai lấy)
| Cửa | Đổi |
|---|---|
| xác minh / mật khẩu / GET /toi / PUT /toi | `khach` thêm `email` (chuỗi \| null), `gioi_tinh` (`nu`/`nam`/`khac`/`khong_noi` \| null) |
| `GET /toi` | thêm `hoa_don { ten_don_vi, ma_so_thue, dia_chi, email_nhan } \| null` **chỉ khi quán bật** — không có khoá = App ẩn ô |
| `PUT /toi` | nhận thêm `email?` (rỗng / null = xoá), `gioi_tinh?` (null = bỏ), `hoa_don?` (null = xoá; quán tắt → 400 `HOA_DON_DANG_TAT`) |
- Mã lỗi mới: `EMAIL_SAI`, `GIOI_TINH_SAI`, `HOA_DON_SAI`, `HOA_DON_DANG_TAT`. Sửa `HOP_DONG_API_KH.md`: bảng cửa, "Ghi chú v27", phần máy đọc, mã lỗi, nhật ký.
- Chính sách riêng tư: không có trong kho POS → `## Phát hiện` P-1.

## Ca thử — `cong_cu/thu_HOSO2.js` (khuôn `thu_KHAPI3.js`: database.js thật trên kho tạm, TZ=UTC), ánh xạ 1-1 Nghiệm thu
| Nghiệm thu | Ca (so status + `code`) |
|---|---|
| B1 App | T1 PUT /toi email hợp lệ (chữ hoa, khoảng trắng) → lưu chữ thường đã cắt, GET /toi có · T2 email sai (`a@`, `a b@c.d`, `@c.d`, 121 ký tự, số 5) → 400 EMAIL_SAI, gửi kèm `ten` mới mà tên KHÔNG đổi · T3 email 120 ký tự → 200 (biên) · T4 `email: ''` / null → xoá · T5 4 giới tính đúng → 200 lưu đúng; `"x"`, `"NU"` → 400 GIOI_TINH_SAI; null → xoá · T6 thứ tự ghi: ngày sinh đã có + email mới → 409 NGAY_SINH_DA_CO, email KHÔNG đổi |
| B1 quầy | T7 staff PUT /v2/…/ho-so → 403; manager → 200 lưu email + giới tính; owner → 200 · T8 quầy email sai → 400 EMAIL_SAI · T9 SĐT chưa là khách → 404, không tạo khách · T10 GET ho-so staff → 200 có email, gioi_tinh |
| B2 | T11 mặc định tắt (bước 062 gieo '0'): GET /toi không có khoá `hoa_don`; PUT /toi `hoa_don` → 400 HOA_DON_DANG_TAT, không ghi (gửi kèm `ten` → tên không đổi) · T12 quầy GET ho-so không có `hoa_don`, `hoa_don_hien` false; PUT `hoa_don` → 400 HOA_DON_DANG_TAT · T13 manager PUT /settings `hoa_don_hien` → 403 CHI_CHU_QUAN; owner `"2"` → 400; owner `"1"` → 200 · T14 bật: PUT /toi `hoa_don` hợp lệ → GET /toi có đủ 4 trường; MST `12345` / thiếu tên → 400 HOA_DON_SAI; `null` → xoá · T15 bật: quầy manager PUT `hoa_don` → GET ho-so có · T16 bật rồi tắt → dòng còn trong bảng nhưng GET /toi + ho-so không trả |
| B3 | T17 khách A GET /toi không có email / hoá đơn của B; A gửi `sdt` của B trong thân PUT → chỉ A đổi · T18 `BACKUP_TABLES` có `pos_khach_hoa_don`; `/export-all` owner có trang của nó + trang Khách hàng có cột `gioi_tinh`; manager → 403 · T19 dọn dữ liệu thử SĐT thử có hoá đơn → dòng `pos_khach_hoa_don` mất (`thu_KHSDT1.js` xanh) |
| C1 | `thu_HOPDONG_KH.js` (có sẵn) khớp hợp đồng ↔ code |
| D1 K5 | T20 PUT /toi chỉ `ten` / `xung_ho` / `dia_chi` / `ngay_sinh` như cũ → 200; PUT /toi `{}` → 400 YEU_CAU_KHONG_HOP_LE như cũ · `thu_KHAPI2`, `thu_KH1`, `thu_KHAPI3`, `thu_MATKHAU1`, `thu_ANHMON2`, `thu_HOPDONG_KH` xanh |
| Bước 062 | T21 cột `gioi_tinh` có, bảng `pos_khach_hoa_don` đúng cột (so BẰNG), `hoa_don_hien` = '0'; chạy lại bước (khởi động lần hai) không đè '1' chủ quán đã bật |
| Đua | T22 hai lượt PUT /toi `hoa_don` cùng lúc → không lỗi khoá trùng (UPSERT), còn đúng 1 dòng |

## Đột biến (`viec/HO-SO-2/dot_bien.py`, có đối chứng) — danh sách khi lập kế hoạch; danh sách THẬT (24 tên) ở `trang_thai.md`
- `BV-EMAIL` bỏ kiểm email ở hàm chung → T2 bắt · `VS-EMAIL-121` / `VS-EMAIL-119` trần lệch một → T2 / T3 bắt · `VS-EMAIL-GHI-TRUOC` ghi email trước khi kiểm ngày sinh → T6 bắt
- `BV-GIOI-TINH` bỏ kiểm giới tính → T5 bắt
- `BV-QUYEN-HO-SO` bỏ `checkPermission('manage_users')` ở PUT ho-so → T7 bắt
- `BV-CONG-TAC-NHAN` PUT /toi nhận `hoa_don` khi tắt → T11 bắt · `BV-CONG-TAC-TRA` GET /toi trả `hoa_don` khi tắt → T11 bắt · `VS-CONG-TAC-QUAY` quầy trả `hoa_don` khi tắt → T12 bắt
- `VS-CONG-TAC-QUAN-LY` cho manager đổi `hoa_don_hien` → T13 bắt · `VS-CONG-TAC-MAC-DINH` gieo '1' → T11/T21 bắt
- `BV-MST` bỏ kiểm mã số thuế → T14 bắt · `BV-SAO-LUU` bỏ bảng khỏi BACKUP_TABLES → T18 bắt · `BV-DON-THU` bỏ bảng khỏi donThu → T19 bắt

## Đường song song cần canh (K4)
- Mọi cửa trả `khach` qua `hoSo` (xác minh `kh/index.js:102`, `matKhau.dangNhap(hoSo)`, GET/PUT /toi) → thêm trường ở MỘT chỗ.
- Hai nơi sửa email / giới tính / hoá đơn (App PUT /toi, quầy PUT ho-so) → cùng hàm utils; hai nơi đọc công tắc → cùng `hoaDonBat`.
- Đường ghi `pos_settings` (grep bản 1): chỉ `PUT /settings` ghi khoá tuỳ ý → chặn ở đó; khôi phục sao lưu chỉ owner.
- Đường trả `SELECT *` pos_customers (`customers.js:32,198,258,302`, `registrations.js:222`, `kh/index.js:104`) → chỉ mang thêm `gioi_tinh` (quầy được xem);
  hoá đơn ở bảng riêng nên không đi ra.
- Đường xoá khách: dọn dữ liệu thử (`donThu.js`, sửa); xoá khách "trắng" `registrations.js:36` (ngoài Phạm vi) → `## Phát hiện` P-6.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- App cũ gửi PUT /toi không trường mới (T20); App cũ đọc `khach` có thêm trường (chỉ thêm).
- Owner đổi công tắc dù bảng quyền không có dòng owner (T13). Manager sửa email / giới tính (T7).
- Khách chưa có email / giới tính → null (dữ liệu cũ). Email cũ (nếu có trong cột từ trước) trả nguyên như lưu.
- Màn "Sửa thông tin" cũ (ghi chú + địa chỉ + ngày sinh) không đổi — component mới đứng riêng.

## Soát kế hoạch
- Bản 1: agent phụ soát 4 câu (api.js ngoài Phạm vi → bỏ; thiếu ca xuất Excel → T18; `donThu.js` sót → thêm; các đường `SELECT *` → ghi K4).
- Bản 2: chỉ GỠ phần trắc nghiệm theo phiếu "Sửa duyệt 18:10" (bỏ bảng / cửa / quyền / ca / đột biến trắc nghiệm), không thêm việc → không soát lại.
