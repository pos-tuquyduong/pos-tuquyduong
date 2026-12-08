# SO-DIA-CHI-1 — kế hoạch (CHỜ DUYỆT)

**Lời thường (3 câu):** Mỗi khách sẽ có một "sổ địa chỉ" tối đa 5 địa chỉ (Nhà / Cơ quan / tự đặt tên), mỗi địa chỉ có thể có vị trí đã xác định
và ghi chú cho shipper; App và quầy cùng dùng một sổ, máy chủ là nơi duy nhất kiểm luật. Quầy chọn địa chỉ trong sổ khi tạo đơn giao, bill in
"Giao về: Cơ quan" + ghi chú cho shipper, và không màn quầy nào còn hiện mã Plus Code. Bạn cần trả lời các câu ở **mục 9** (mỗi câu đã có đề xuất của
mình, chỉ cần gật hoặc sửa) — nhất là câu 1 (sửa bản mẫu giao diện).

Mốc: main f17fa62e (nhánh việc 16d75457). Main đang gộp QUAN-TT-1 (hợp đồng v45), TRAM-GON-1 (bước 075), GIAO-VIEC-1 (bước 076) → việc này lấy
**bước nâng cấp 077** và **hợp đồng v46**. Lúc gộp mà số đã bị chiếm thì chat đổi số (khuôn các lần ghép trước).

---

## 1. Hiện trạng — code đã đọc trong lượt này

| Chỗ | Hành vi hôm nay |
|---|---|
| `server/routes/kh/index.js:54` (`hoSo`) | `dia_chi` của App = cột `pos_customers.address` (MỘT chuỗi, dùng chung quầy — QUYET 31.10) |
| `server/routes/kh/index.js:342` (PUT /toi) | App ghi thẳng `address` (chuanDiaChi ≤ 300, `maKhach.js:71`) |
| `server/routes/customers-v2.js:89–104` (PUT /:phone/address) | quầy ghi thẳng `address`, KHÔNG kiểm độ dài; gọi duy nhất từ `client/src/pages/Customers.jsx:293` |
| `server/utils/maKhach.js:216` | đăng ký App tạo khách kèm `address` (qua `taoKhach`) |
| `server/utils/giaoHang.js:262–275` (`phanGiaiDiaChi`) | chữ → `maViTriLenDau` (mã Plus Code lên ĐẦU) → 5–200 ký tự; cách 1 (gợi ý Ahamove) bắt `ma_goi_y` |
| `server/utils/giaoHang.js:317–358` (`taoBaoPhi`) | lưu `pos_giao_bao_phi` (dia_chi đã xếp mã đầu); quầy `routes/giao-hang.js:33`, App `routes/kh/giao.js:57` |
| `server/utils/giaoHang.js:408–424` (`ghiChuyenDon`) | MỘT chỗ ghi `pos_giao_chuyen` cho cả quầy lẫn App (gọi từ `routes/orders.js:1193`); `ghi_chu` ≤ 300 |
| `server/utils/ahamove.js:87` | `ghi_chu` → `remarks` gửi Ahamove nguyên văn (không nhãn) — đợt chữ KHÔNG cần đổi |
| `server/utils/giaoHang.js:862` (`giaoTrenHoaDon`) | bill: `{ dia_chi, nguoi_nhan, sdt, ghi_chu }`; `client/src/utils/hoaDon.js:259` in "GIAO HÀNG: <dia_chi thô>" (mã lộ); ghi chú KHÔNG in |
| `server/utils/xoaTaiKhoan.js:33, 72, 169–171, 272–279` | xoá TK: `address` → NULL; xoá trắng địa chỉ chuyến / báo phí; `BANG_RIENG`; khôi phục → `chayLaiAnDanh` (chỉ khi dòng khách còn SĐT thật) |
| `server/routes/backup.js:137` | danh sách bảng sao lưu; `cong_cu/thu_SAOLUU2.js` D2c đỏ nếu thiếu bảng |
| `server/nang_cap/chay.js:1–20` | bước chỉ THÊM, một giao dịch, khoá theo số; `themCot` tự sao lưu bảng có dòng |
| Quầy hiện địa chỉ thô (mã lộ) | `pages/GiaoHang/index.jsx:44` (tem túi), `:171` (chi tiết), `pages/Orders/PhanBuoc.jsx:57`, `utils/hoaDon.js:259` (bill), `components/InvoicePreview.jsx:302` (địa chỉ khách trên mẫu bill cũ), `pages/Customers.jsx:437` (ô sửa), `pages/BanHang/KhungGiao.jsx:52` (ô chữ bị thay bằng chuỗi máy chủ đã xếp mã đầu) + `:72` (dòng gợi ý có mã mẫu 7PG7XRXQ+RC) |
| Chữ cũ phải đổi | `KhungGiao.jsx:79` "Ghi chú cho tài xế…", `GiaoHang/index.jsx:172` "Ghi chú tài xế:", `:44` tem "Ghi chú:" |
| Bản mẫu | `ban_mau_pos/DAC_TA.md:86`: "Bản mẫu không có luồng giao hàng — dòng phí giao chỉ thử ở tờ in"; thẻ khách đã chọn ở `ban_mau_pos.html:609–613`; mục 📦 Đơn `:801–866` |
| Dữ liệu "thể trạng / nhu cầu" của khách | `grep -rn "the_trang\|thể trạng" server/routes server/utils` → không có; `nhu_cau` chỉ là của MÓN (bước 068) |

---

## 2. Cấu trúc dữ liệu — bước `server/nang_cap/077_so_dia_chi.js` (chỉ THÊM)

```sql
CREATE TABLE IF NOT EXISTS pos_khach_dia_chi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  khach_id INTEGER NOT NULL,          -- pos_customers.id (không SĐT: xoá TK đổi SĐT, id giữ nguyên; App có id từ token)
  ten TEXT NOT NULL,                  -- "Nhà" / "Cơ quan" / "Khác" / tự gõ ≤ 30
  ma_vi_tri TEXT,                     -- Plus Code đầy đủ IN HOA hoặc NULL — chỉ App ghi
  chu TEXT,                           -- "Số nhà, ngõ / ngách, tên đường" (không chứa mã)
  phuong TEXT,                        -- "Phường / Xã" ≤ 60
  ghi_chu TEXT,                       -- "Ghi chú cho shipper" ≤ 200
  mac_dinh INTEGER NOT NULL DEFAULT 0,
  tao_luc TEXT NOT NULL, sua_luc TEXT NOT NULL, sua_boi TEXT,
  CHECK (ma_vi_tri IS NOT NULL OR (chu IS NOT NULL AND length(trim(chu)) >= 5))   -- KHOÁ ở CSDL: không vị trí thì phải có chữ
);
CREATE INDEX IF NOT EXISTS idx_khach_dia_chi_khach ON pos_khach_dia_chi(khach_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_khach_dia_chi_mot_mac_dinh ON pos_khach_dia_chi(khach_id) WHERE mac_dinh = 1;   -- KHOÁ: một mặc định
```
- `themCot('pos_giao_bao_phi', 'dia_chi_id INTEGER')` — báo phí tạo từ địa chỉ nào của sổ.
- `themCot('pos_giao_chuyen', 'giao_ve TEXT')` — tên địa chỉ CHỤP lúc tạo đơn (đổi tên / xoá địa chỉ sau không đổi bill cũ).
- **Chép dữ liệu cũ (một lần, chạy lại không nhân đôi):** mỗi khách có `address` khác rỗng, SĐT không bắt đầu `XOA-`, CHƯA có dòng sổ → một dòng
  `ten 'Nhà'`, `mac_dinh 1`, tách mã bằng `tachMaViTri` (mục 3): đúng một mã → `ma_vi_tri` + `chu` phần còn lại; không mã / ≥ 2 mã khác nhau → `chu`
  = nguyên chuỗi. Câu ghi kèm `WHERE NOT EXISTS (SELECT 1 FROM pos_khach_dia_chi WHERE khach_id = ?)`. Chuỗi cũ không vị trí mà ngắn hơn 5 ký tự
  (CHECK sẽ chặn) → BỎ QUA dòng đó, giữ nguyên `address`, đếm và in một dòng log (dữ liệu cũ — LUAT §6.6: hiện đúng như dữ liệu, không bịa).
  Chuỗi cũ dài hơn 200 (address cho tới 300) → chép NGUYÊN (dữ liệu cũ; trần 200 chỉ áp lúc ghi mới).
- Bước KHÔNG UPDATE bảng cũ nào (`pos_customers` không đổi) → không cần bản `_sao_luu_` cho dữ liệu; hai `themCot` tự sao lưu như mọi bước.
- Kho thử chưa có `pos_customers` / bảng giao → bỏ phần đó (khuôn 051 / 062).

**Đồng bộ `address` (giữ App cũ / bill / quầy chạy nguyên):** `pos_customers.address` = chuỗi ghép của địa chỉ MẶC ĐỊNH (`ghepDiaChi`: mã ĐẦU, rồi chữ,
rồi phường, nối ", " — đúng dạng GIAO-MA-DAU-1), hoặc NULL khi sổ trống. Ghi lại trong CÙNG giao dịch với mọi lần sửa sổ (`dongBoAddress`).

---

## 3. Máy chủ — một module `server/utils/soDiaChi.js` (luật một chỗ)

| Hàm | Việc |
|---|---|
| `kiemDiaChi(b, { choViTri })` | MỘT hàm kiểm cho App và quầy → `{ ten, ma_vi_tri, chu, phuong, ghi_chu }` hoặc `{ loi }`. Tên 1–30; mã đúng mẫu Plus Code đầy đủ (dùng mẫu của `maViTri.js`); quầy (`choViTri: false`) gửi khoá `ma_vi_tri` → `YEU_CAU_KHONG_HOP_LE`; **có vị trí → chữ không bắt buộc (0–200); không vị trí → chữ 5–200 bắt buộc** (`DIA_CHI_CAN_CHU`); chữ chứa mã Plus Code → bỏ mã ra khỏi chữ (vị trí chỉ qua `ma_vi_tri`); phường ≤ 60; ghi chú ≤ 200. Khoá nào có trong thân mới xét (sửa từng phần). |
| `ghepDiaChi(d)` | chuỗi gửi Ahamove / `address`: `[ma_vi_tri, chu, phuong]` bỏ rỗng, nối ", " |
| `dsCuaKhach(khachId)` | danh sách, mặc định trước rồi theo id |
| `them(khachId, b, nguoi, { choViTri })` | một giao dịch: `INSERT … SELECT … WHERE (SELECT COUNT(*) …) < 5` → `changes = 0` → `QUA_SO_DIA_CHI` (chặn đua: hai lượt cùng lúc không qua được 5); địa chỉ đầu tiên tự thành mặc định; `dongBoAddress` |
| `sua(khachId, id, b, nguoi, { choViTri })` | `UPDATE … WHERE id = ? AND khach_id = ?` (`changes = 0` → `DIA_CHI_KHONG_CO` 404 — khách A sửa của B ra 404, không lộ có hay không); `mac_dinh: true` → bỏ mặc định cũ rồi đặt mới, cùng giao dịch (chỉ số `UNIQUE … WHERE mac_dinh = 1` là khoá cuối); `mac_dinh: false` → `YEU_CAU_KHONG_HOP_LE`; ghép lại kiểm "vị trí hoặc chữ" trên dòng SAU khi sửa (CHECK là khoá cuối); `dongBoAddress` |
| `xoa(khachId, id)` | xoá theo `id AND khach_id`; xoá trúng mặc định → địa chỉ còn lại có id nhỏ nhất thành mặc định (câu hỏi 4); `dongBoAddress` |
| `datTuChuoiCu(tx, khachId, chuoi)` | đường CŨ ghi `address` (PUT /toi `dia_chi` của App cũ, đăng ký App): có chữ → sửa địa chỉ mặc định (sổ trống → tạo "Nhà"); rỗng / null → xoá địa chỉ mặc định (câu hỏi 5). Cùng `tachMaViTri` với bước nâng cấp |
| `docChoBaoPhi(id, khachId?)` | dòng sổ để báo phí — có `khachId` (App) thì chỉ dòng của chính khách |

`server/utils/maViTri.js` thêm `tachMaViTri(chu) → { ma, chu }` (dùng lại `MAU_MA` / `QUANH_MA` sẵn có, ~8 dòng). Giới hạn lượt ghi App: `giuLuotBoNho`
(`maKhach.js` — cùng khuôn `kh/giao.js:22`) 30 lượt / khách / giờ + 120 / IP / giờ; quầy không giới hạn (nhân viên đăng nhập).

**Cửa App (hợp đồng v46)** — khai ở `routes/kh/index.js`, handler ở file mới `routes/kh/diaChi.js` (khuôn `kh/giao.js`):
- `GET /toi` thêm `khach.dia_chi_ds[] { id, ten, dia_chi, chu, phuong, ma_vi_tri, ghi_chu, mac_dinh }` — `dia_chi` = chuỗi ghép (mã ĐẦU, như App đang
  gửi báo phí), `chu` = phần chữ để sửa. `khach.dia_chi` giữ nguyên nghĩa = địa chỉ mặc định.
- `POST /toi/dia-chi` · `PUT /toi/dia-chi/:id` · `DELETE /toi/dia-chi/:id` — khách lấy từ token; trả `dia_chi_ds` mới. Đặt mặc định = `PUT … { mac_dinh: true }`.
  Ghi chú App đang giữ tạm (`kh_ghi_chu_giao`) gửi lên một lần bằng `PUT /toi/dia-chi/<id mặc định> { ghi_chu }` — **không mở cửa riêng** (ít mã hơn).
- `POST /giao/bao-phi` nhận thêm `{ dia_chi_id }` → máy chủ đọc dòng sổ CỦA KHÁCH TOKEN (không có → 404 `DIA_CHI_KHONG_CO`), ghép chuỗi, báo phí theo
  đường chữ, lưu `dia_chi_id` vào báo phí. Không cần gửi `dia_chi_id` lúc đặt đơn (báo phí mang theo — một nguồn, không thể lệch "Giao về").
- Mã lỗi mới (`loi.js`): `QUA_SO_DIA_CHI` 409 · `DIA_CHI_KHONG_CO` 404 · `DIA_CHI_CAN_CHU` 400 · `TEN_DIA_CHI_SAI` 400 · `MA_VI_TRI_SAI` 400 ·
  `GHI_CHU_QUA_DAI` 400. Dùng lại `DIA_CHI_QUA_DAI`, `QUA_NHIEU_LAN`, `YEU_CAU_KHONG_HOP_LE`.
- Hợp đồng ghi bảng "Từ dùng chung" (tu_lieu mục 3) + câu "máy chủ nhận *có vị trí, không chữ* từ v46" (App bỏ chặn "chữ quá ngắn" khi có vị trí).

**Cửa quầy** (`routes/customers-v2.js`, nhân viên đăng nhập; ghi cần `sua_khach` — cùng quyền ô địa chỉ cũ):
- `GET /:phone/dia-chi` → `{ data[] { id, ten, chu, phuong, ghi_chu, mac_dinh, co_vi_tri, ban_do } }` — **KHÔNG có `ma_vi_tri`**, `ban_do` = đường
  dẫn mở bản đồ (link "Xem vị trí trên bản đồ ›"; quầy không hiện mã làm chữ). Không gọi dịch vụ bản đồ nào từ máy chủ.
- `POST /:phone/dia-chi` · `PUT /:phone/dia-chi/:id` — chỉ tên / chữ / phường / ghi chú (câu hỏi 7: quầy không xoá, không đổi mặc định).
- `GET /:phone/don-gan-day` → 3 đơn cuối `{ ngay, ma, mon (tóm tắt), giao_ve | null }` cho "▾ Lịch sử đơn".
- **Bỏ `PUT /:phone/address`** (người gọi duy nhất là ô địa chỉ ở `Customers.jsx`, ô này thay bằng sổ) — bớt một đường ghi `address` song song.
- `POST /api/pos/giao-hang/bao-phi` nhận thêm `{ dia_chi_id }` (cùng hàm với App, không kiểm chủ — nhân viên xem được sổ mọi khách).

**Đơn giao ghi "Giao về"** — một chỗ, `ghiChuyenDon` (cả quầy lẫn App): `giao_ve` = tên địa chỉ `bp.dia_chi_id` **chỉ khi địa chỉ đó thuộc đúng khách của
đơn** (`JOIN pos_customers … pos_orders.customer_phone`); không khớp (nhân viên đổi khách sau khi tính phí) → NULL, bill không in dòng "Giao về".
Ghi chú địa chỉ tự điền vào ô ghi chú đơn ở PHÍA MÀN HÌNH (quầy `KhungGiao`, App) — máy chủ không tự chèn (để nhân viên / khách xoá được cho riêng đơn).
`pos_giao_chuyen.ghi_chu` (≤ 300) giữ nguyên.

**Bill:** `giaoTrenHoaDon` thêm `giao_ve`; `client/src/utils/hoaDon.js` in "GIAO HÀNG: <địa chỉ không mã>" + "Giao về: <tên>" (khi có) + "Ghi chú cho
shipper: <ghi chú>" (khi có). Không chữ → "Đã xác định được vị trí giao hàng".

**Xoá tài khoản / sao lưu:** `xoaTaiKhoan.js` — `DELETE FROM pos_khach_dia_chi WHERE khach_id = ?` (bảng thật + mọi bản `_sao_luu_`) trong giao dịch
xoá; `giao_ve` vào danh sách xoá trắng của chuyến; bảng vào `BANG_RIENG`; `chayLaiAnDanh` xoá dòng sổ của MỌI khách trong `pos_xoa_tai_khoan` khi
file khôi phục mang bảng sổ (kể cả khi dòng khách đã là `XOA-` — lỗ hiện có của khuôn, không để sổ lọt). `backup.js` thêm
`{ name: 'pos_khach_dia_chi', label: 'Khách - Sổ địa chỉ', key: 'id' }`.

---

## 4. Quầy — giao diện

**Đợt 1 (chữ, không dữ liệu):**
- `client/src/utils/diaChi.js` (mới, ~15 dòng) `diaChiHien(chu)`: bỏ mã Plus Code; còn rỗng → "Đã xác định được vị trí giao hàng". Bản sao của mẫu mã
  máy chủ — **bài thử so hai bản trên cùng bộ chuỗi** (khoá đồng bộ, không dựa lời dặn).
- Dùng ở mọi chỗ hiện địa chỉ: GiaoHang (thẻ, chi tiết, tem túi), PhanBuoc, bill (`hoaDon.js`), mẫu bill cũ (`InvoicePreview.jsx:302`), KhungGiao.
- `KhungGiao.jsx`: ô "Số nhà, ngõ / ngách, tên đường" → ô "Phường / Xã" → ô "Ghi chú cho shipper" (chữ mờ "VD: Toà B tầng 5, gọi trước khi tới");
  bỏ dòng mẫu mã 7PG7XRXQ+RC; sau "Tính phí" KHÔNG thay ô chữ bằng chuỗi máy chủ (mã không hiện lại). Gửi máy chủ "chữ, phường".
- `GiaoHang/index.jsx`: "Ghi chú tài xế" → "Ghi chú cho shipper" (chi tiết + tem túi).

**Đợt 2 (sổ địa chỉ):**
- `client/src/components/TheKhach.jsx` (mới) — **thẻ khách gọn dùng chung** đúng tu_lieu mục 4: tên · xưng hô · chip hạng · SĐT che (`090•••4521`) ·
  ô Ví · ô Điểm · một dòng mặc định ("🏠 Nhà · <chữ>" / "<tên>: Đã xác định được vị trí giao hàng", cắt …); ba nút dòng ▸/▾ đóng sẵn: "Địa chỉ (n)"
  (mỗi địa chỉ: tên + chip "mặc định" + chip "đã xác định vị trí", chữ, "Shipper: <ghi chú>", "Xem vị trí trên bản đồ ›"; có quyền thì Thêm / Sửa chữ +
  ghi chú), "Thông tin khách" (ngày sinh, email, giới tính — câu hỏi 8), "Lịch sử đơn" (3 đơn). Dữ liệu tải khi mở ▾ (trừ sổ — dòng mặc định cần ngay).
- Gắn ở: Bán hàng (`ThanhKhach.jsx` khi đã chọn khách), 📦 Đơn (`Orders.jsx` chi tiết đơn có khách), Khách hàng (`Customers.jsx` — thay ô địa chỉ cũ).
- `KhungGiao.jsx`: khách có sổ → hàng chip địa chỉ; chọn một → điền chữ + phường + ghi chú cho shipper (sửa được), "Tính phí" gửi `dia_chi_id`.
  Gõ tay địa chỉ khác vẫn được (đường cũ).
- `utils/api.js` thêm `soDiaChiApi` (không `fetch` trần — bánh cóc).
- `cd client && npm run build` → `client/dist/` (P1).

**Bản mẫu (sửa TRƯỚC mã thật — câu hỏi 1):** `ban_mau_pos.html` + `DAC_TA.md` + `ban_mau_pos/thu/thu_sdc.js` (bài mới): thẻ khách gọn ở Bán hàng và
📦 Đơn; khung giao rút gọn (chip địa chỉ → điền ghi chú cho shipper); tờ in đơn giao 3 dòng. `bash ban_mau_pos/chay_thu.sh` phải ≥ 186 đạt · 0 hỏng.

---

## 5. Phương án A / B (chọn ít dòng nhất mà vẫn đạt nghiệm thu)

| Phần | A (chọn) | B | Vì sao A |
|---|---|---|---|
| Nơi lưu | bảng riêng `pos_khach_dia_chi` + `address` là bản ghép của mặc định | JSON trong một cột `pos_customers.dia_chi_ds` | B không khoá được "5", "một mặc định", "vị trí hoặc chữ" ở CSDL; bảng riêng để chỉ số + CHECK làm khoá |
| Khoá khách | `khach_id` | SĐT (như `pos_khach_hoa_don`) | xoá TK đổi SĐT thành `XOA-<id>`; token App mang id |
| "Giao về" của đơn | `dia_chi_id` đi theo **báo phí**, `ghiChuyenDon` chụp tên | App / quầy gửi `dia_chi_id` lúc đặt đơn | B: id có thể lệch địa chỉ đã báo phí (bill ghi "Cơ quan", xe tới "Nhà"); A một nguồn, ít trường hợp đồng |
| Bỏ mã ở quầy | 1 hàm phía màn hình + bài thử so với máy chủ | máy chủ thêm `dia_chi_hien` vào ~5 câu trả lời quầy | `address` của khách đi ra quầy qua `docKhach` + nhiều đường `SELECT *` — B vẫn phải lọc ở màn hình; A ~6 chỗ gọi một hàm |
| Ghi chú App giữ tạm | dùng `PUT /toi/dia-chi/:id` | cửa riêng | không thêm cửa, không thêm mã |
| Đường ghi `address` cũ | gom về `datTuChuoiCu` (2 chỗ: PUT /toi, đăng ký App); bỏ PUT /:phone/address | giữ cả 3 đường, mỗi đường tự đồng bộ | bớt một đường song song (K4) |

**Ước lượng:** đợt 1 ~60 dòng code + ~150 dòng thử; đợt 2 ~550 dòng code (máy chủ ~300, quầy ~250) + ~650 dòng thử + hợp đồng ~40 dòng.
Tổng code ~610 — **vượt** con số dự kiến ~400 của phiếu: thẻ khách gọn (~180 dòng, ba ngăn ▾ + sửa địa chỉ) và cửa quầy "Lịch sử đơn" không có trong
ước lượng gốc. Muốn giữ ~400 thì bỏ "▾ Lịch sử đơn" / "▾ Thông tin khách" sang việc sau (câu hỏi 10).

File: mới `server/nang_cap/077_so_dia_chi.js`, `server/utils/soDiaChi.js`, `server/routes/kh/diaChi.js`, `client/src/components/TheKhach.jsx`,
`client/src/utils/diaChi.js`; sửa `maViTri.js`, `giaoHang.js`, `kh/index.js`, `kh/giao.js`, `kh/loi.js`, `customers-v2.js`, `giao-hang.js`,
`maKhach.js`, `xoaTaiKhoan.js`, `backup.js`, `KhungGiao.jsx`, `ThanhKhach.jsx`, `Orders.jsx`, `Customers.jsx`, `GiaoHang/index.jsx`, `PhanBuoc.jsx`,
`hoaDon.js`, `InvoicePreview.jsx`, `api.js`, `client/dist/**`, `HOP_DONG_API_KH.md`, bản mẫu. **Tất cả trong Phạm vi** — không xin thêm.

---

## 6. Bảng ca thử — ánh xạ 1-1 mục Nghiệm thu

Bài thử: `cong_cu/thu_SODIACHI1.js` (máy chủ thật + libsql file tạm, khuôn `thu_HOSO2.js`), `cong_cu/thu_SODIACHI1_GD.js` (giao diện: esbuild +
`renderToStaticMarkup`, khuôn `thu_DONGOP1.js`), `ban_mau_pos/thu/thu_sdc.js`. Tất cả ĐỎ trên gốc (chưa có bảng / cửa / chữ mới).

| Nghiệm thu | Ca |
|---|---|
| Đợt 1 — chữ "Từ dùng chung" + thứ tự ô | GD1 KhungGiao có đúng 3 nhãn theo thứ tự Số nhà → Phường / Xã → Ghi chú cho shipper; GD2 không còn "tài xế" trong chữ ô / tem / chi tiết giao; GD3 chữ mờ đúng nguyên văn |
| Đợt 1 — KHÔNG hiện Plus Code ở màn quầy | GD4 `diaChiHien` ≡ bản máy chủ trên 20 chuỗi (mã đầu / giữa / cuối / lặp / hai mã / không mã / chỉ mã); GD5 dựng GiaoHang thẻ + tem, PhanBuoc, bill (`dungHoaDon`), InvoicePreview với địa chỉ có mã → HTML không chứa mẫu Plus Code; GD6 KhungGiao không còn dòng mẫu mã; S1 cửa quầy `GET /:phone/dia-chi` không có khoá `ma_vi_tri`, không chuỗi mã ngoài `ban_do` |
| Đợt 1 — mã vẫn lưu, vẫn gửi Ahamove ở đầu | S2 báo phí từ địa chỉ có vị trí: `pos_giao_bao_phi.dia_chi` bắt đầu bằng mã (đối chứng GIAO-MA-DAU-1 vẫn xanh) |
| Bản mẫu sửa trước, số phép không giảm | `bash ban_mau_pos/chay_thu.sh` ≥ 186 + phép mới, 0 hỏng (ghi số trước / sau) |
| ≤ 5 địa chỉ | S3 thêm địa chỉ thứ 5 → 200; **thứ 6 → 409 `QUA_SO_DIA_CHI`** (ca 5 và 6); S4 hai lượt POST cùng lúc khi đang có 4 → đúng 1 thành công, tổng 5 (**hai người cùng bấm**) |
| Tên Nhà / Cơ quan / Khác / tự gõ ≤ 30 | S5 tên 30 ký tự → qua; 31 → `TEN_DIA_CHI_SAI`; rỗng → `TEN_DIA_CHI_SAI` |
| Có vị trí → chữ không bắt buộc | S6 App: mã, không chữ → 201 (cả App); S7 quầy: thêm chữ vào địa chỉ đã có vị trí → qua |
| Không vị trí → chữ bắt buộc, MỘT hàm cho App và quầy | S8 App không mã không chữ → `DIA_CHI_CAN_CHU`; S9 quầy cùng thân → cùng mã; S10 chữ 4 ký tự → chặn, 5 → qua (ngưỡng); S11 App sửa: bỏ vị trí của địa chỉ không chữ (`ma_vi_tri: null`) → chặn; S12 ghi thẳng CSDL dòng không mã không chữ → CHECK từ chối (khoá CSDL) |
| Ghi chú cho shipper ≤ 200 | S13 200 → qua, 201 → `GHI_CHU_QUA_DAI` |
| Vị trí khoá — quầy không lấy / sửa | S14 quầy gửi `ma_vi_tri` → 400, sổ không đổi; S15 mã sai mẫu (App) → `MA_VI_TRI_SAI` |
| Một mặc định | S16 địa chỉ đầu tự mặc định; S17 đặt mặc định địa chỉ khác → đúng 1 dòng `mac_dinh = 1`, `address` đổi theo; S18 hai lượt đặt mặc định cùng lúc → vẫn 1; S19 xoá mặc định → địa chỉ id nhỏ nhất còn lại thành mặc định; S20 chỉ số UNIQUE từ chối dòng mặc định thứ hai ghi thẳng |
| Không tự điền chữ từ vị trí, không gọi bản đồ | S21 thêm địa chỉ chỉ có mã → `chu` NULL (không chữ nào được sinh); S22 trong suốt bài không có yêu cầu mạng nào ngoài Ahamove giả (đếm lời gọi `https`) |
| Nâng cấp chuỗi cũ → "Nhà" mặc định, chạy 2 lần | S23 khách có `address` "7PH7VJ5Q+XY, 12 ngõ 74 Trường Chinh" → 1 dòng Nhà, mã tách đúng, mặc định; S24 chạy bước 2 lần (gọi `chay` trực tiếp) → vẫn 1 dòng; S25 khách `XOA-` / `address` rỗng → không dòng; S26 chuỗi cũ 3 ký tự không mã → bỏ qua, `address` giữ nguyên |
| Giữ `khach.dia_chi` = mặc định | S27 `GET /toi` `dia_chi` = `dia_chi_ds[mặc định].dia_chi`; S28 App cũ `PUT /toi { dia_chi }` → địa chỉ mặc định đổi theo, sổ trống thì tạo Nhà; `null` → xoá mặc định (câu hỏi 5); S29 đăng ký App kèm địa chỉ → sổ có Nhà |
| Cửa App theo token; A sửa B → 403/404 | S30 khách A `PUT` / `DELETE` id của B → 404, dòng B không đổi; S31 `GET /toi` của A không chứa địa chỉ của B; S32 `POST /giao/bao-phi { dia_chi_id: <của B> }` → 404 `DIA_CHI_KHONG_CO`, không dòng báo phí mới; S33 không token → 401 |
| Giới hạn lượt | S34 lượt thứ 31 trong giờ (App) → 429 `QUA_NHIEU_LAN`; lượt 30 → qua |
| Ghi chú App giữ tạm gửi lên | S35 `PUT /toi/dia-chi/<id mặc định> { ghi_chu }` → lưu, `GET /toi` trả lại |
| Đơn giao ghi kèm địa chỉ đã chọn → bill "Giao về" + ghi chú | S36 quầy báo phí `dia_chi_id` → đơn → `pos_giao_chuyen.giao_ve` = "Cơ quan"; `GET /hoa-don/:id` `giao.giao_ve`; GD7 `dungHoaDon` in "Giao về: Cơ quan" + "Ghi chú cho shipper: …"; S37 App cùng luồng; S38 đổi khách sau khi tính phí → `giao_ve` NULL; S39 đổi tên địa chỉ sau khi đặt → bill cũ vẫn tên cũ |
| Chọn địa chỉ → ghi chú tự điền, sửa được cho riêng đơn | GD8 KhungGiao chọn chip → ô ghi chú = ghi chú địa chỉ; sửa ô → `giao.ghi_chu` gửi đi là chữ đã sửa, sổ không đổi (S40) |
| `pos_giao_chuyen.ghi_chu` giữ nguyên | S41 đơn gõ tay (không sổ) → ghi chú lưu như cũ (≤ 300), `giao_ve` NULL |
| Quầy xem + chọn + thêm / sửa chữ + ghi chú; không tạo khách | S42 quầy `POST /:phone/dia-chi` với SĐT chưa là khách → 404, không tạo khách; S43 nhân viên không có `sua_khach` → 403 khi ghi, vẫn đọc được |
| Thẻ khách gọn — một thành phần ở 3 màn | GD9 Bán hàng / 📦 Đơn / Khách hàng cùng `import TheKhach`; GD10 dựng thẻ: tên, xưng hô, hạng, SĐT che (không đủ 10 số), Ví, Điểm, dòng mặc định một dòng; GD11 ba nút "Địa chỉ (n)" / "Thông tin khách" / "Lịch sử đơn" đóng sẵn (nội dung không có trong HTML lần dựng đầu); GD12 mặc định không chữ → "<tên>: Đã xác định được vị trí giao hàng"; GD13 đột biến "thẻ trả null" → đỏ |
| Xoá tài khoản xoá cả sổ | S44 xoá TK → 0 dòng sổ (bảng thật + `_sao_luu_`), `giao_ve` của chuyến cũ rỗng; S45 khôi phục file cũ mang sổ của khách đã xoá → `chayLaiAnDanh` xoá lại (cả khi dòng khách đã `XOA-`) |
| Sao lưu mang bảng mới | S46 `thu_SAOLUU2.js` D2c xanh (bảng có trong danh sách); S47 xuất → khôi phục: sổ về đúng |
| Không lộ địa chỉ khách khác | S30–S32 + S48 `GET /toi` chỉ trả trường danh sách trắng (so BẰNG danh sách khoá) |
| Hợp đồng v46 | `cong_cu/thu_HOPDONG_KH.js` xanh sau khi ghi 3 cửa + trường mới; `PHIEN_BAN: 46` |

**Đường song song phải canh (K4):** mọi đường ghi `address` (PUT /toi · đăng ký App · PUT /:phone/address — bỏ · xoá TK · khôi phục) · mọi đường báo
phí (quầy · App) · mọi đường tạo chuyến (`ghiChuyenDon` là một — đã kiểm `orders.js:1193` là chỗ gọi duy nhất) · mọi chỗ hiện địa chỉ ở quầy (bảng mục 1) ·
mọi bảng có dữ liệu khách trong xoá TK (`BANG_RIENG`, `_sao_luu_`).

**Luồng hợp lệ phải KHÔNG bị chặn (K5):**
1. Quầy gõ tay địa chỉ (khách lẻ / khách không có sổ) → báo phí + đơn như hôm nay (S41, đối chứng `thu_GIAO1.js`).
2. App cũ (chưa biết sổ) gửi `{ dia_chi }` chữ ở `/giao/bao-phi` → như hôm nay (S2b).
3. App cũ `PUT /toi { dia_chi }` vẫn 200 (S28).
4. Khách chỉ có vị trí, không chữ → báo phí + đơn được (S6 + S36 biến thể).
5. Khách có sẵn 5 địa chỉ vẫn SỬA / XOÁ / đặt mặc định được (S49).
6. Dữ liệu cũ: khách có `address` dài 201–300 ký tự → nâng cấp chép nguyên, thẻ hiện được (S50); đơn giao cũ không `giao_ve` → bill in như cũ (S51).
7. Đơn App giao đặt bằng báo phí KHÔNG `dia_chi_id` → `giao_ve` NULL, không lỗi (S52).
8. Xoá TK của khách KHÔNG có sổ → như cũ (`thu_XOATK1.js` xanh).

---

## 7. Đột biến (`viec/SO-DIA-CHI-1/dot_bien.py`, mỗi đột biến một dòng, tên nguyên chuỗi)

| Chỗ vá | Đột biến |
|---|---|
| trần 5 | `BV-TRAN-5` bỏ điều kiện đếm · `VS-TRAN-4` đếm `< 4` |
| chữ bắt buộc khi không vị trí | `BV-CHU-BAT-BUOC` bỏ vế trong `kiemDiaChi` · `VS-CHU-LUON-BUOC` bắt chữ cả khi có vị trí · `BV-CHECK-CSDL` bỏ CHECK ở bước 077 · `VS-NGUONG-CHU-4` ngưỡng 4 |
| một mặc định | `BV-BO-MAC-DINH-CU` bỏ câu bỏ mặc định cũ · `BV-CHI-SO-MAC-DINH` bỏ chỉ số UNIQUE |
| theo token | `BV-SUA-THEO-KHACH` bỏ `AND khach_id = ?` ở sửa · `BV-XOA-THEO-KHACH` ở xoá · `BV-BAO-PHI-THEO-KHACH` bỏ lọc khách ở báo phí App |
| quầy không vị trí | `BV-QUAY-VI-TRI` quầy nhận `ma_vi_tri` |
| nâng cấp | `BV-NANG-CAP-LAP` bỏ `NOT EXISTS` · `VS-NANG-CAP-MA-CUOI` tách mã sai (giữ mã trong chữ) |
| đồng bộ `address` | `BV-DONG-BO-ADDRESS` bỏ `dongBoAddress` sau sửa · `BV-PUT-TOI-CU` PUT /toi ghi thẳng `address` như cũ |
| ghép mã đầu | `VS-GHEP-MA-CUOI` ghép mã ở cuối |
| giao về | `BV-GIAO-VE` `ghiChuyenDon` không ghi `giao_ve` · `VS-GIAO-VE-KHONG-KIEM-CHU` bỏ JOIN khách của đơn |
| xoá TK / khôi phục | `BV-XOA-TK-SO` bỏ DELETE sổ · `BV-KHOI-PHUC-SO` bỏ dòng ở `chayLaiAnDanh` · `BV-SAO-LUU-SO` bỏ bảng khỏi danh sách sao lưu |
| giới hạn lượt | `BV-LUOT-DIA-CHI` bỏ `giuLuot` · `VS-LUOT-31` trần 31 |
| Plus Code ở quầy | `BV-AN-MA` `diaChiHien` trả nguyên chuỗi · `BV-AN-MA-BILL` bill dùng `dia_chi` thô · `BV-MA-CUA-QUAY` cửa quầy trả `ma_vi_tri` |
| thẻ khách | `BV-THE-NULL` TheKhach trả null · `VS-THE-MO-SAN` ngăn ▾ mở sẵn |

Mỗi đột biến chạy riêng tên, có đối chứng (bản chưa đột biến xanh), bài sập ≠ BẮT (K3, TOC-DO-1). Bảng "chỗ vá → đột biến" chép vào `trang_thai.md` (A17, A18).

---

## 8. Thứ tự làm (sau khi duyệt)

1. Đợt 1: bản mẫu (chữ + tờ in) → `chay_thu.sh` → bài thử đỏ → `diaChi.js` + KhungGiao + GiaoHang + PhanBuoc + bill → build → `npm test` + `--day-du` → commit.
2. Đợt 2: bản mẫu (thẻ khách, chip địa chỉ) → bài thử đỏ (máy chủ + giao diện) → bước 077 + `soDiaChi.js` → cửa App + quầy → báo phí / chuyến / bill →
   xoá TK + sao lưu → `TheKhach.jsx` + 3 màn → build → hợp đồng v46 → đột biến → `npm test`, `--day-du`, cổng → `/ra-soat` → `/soat-bao-mat` → báo cáo.
3. Push sau mỗi đợt.

---

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất — bạn chỉ cần gật hoặc sửa)

1. **Sửa bản mẫu giao diện.** Bản mẫu hiện KHÔNG có luồng giao hàng (`DAC_TA.md:86`). Mình đề xuất thêm vào bản mẫu đúng như tu_lieu mục 4: thẻ khách gọn
   (Bán hàng + 📦 Đơn), khung giao rút gọn (chip địa chỉ → điền ghi chú cho shipper), tờ in đơn giao ("GIAO HÀNG · Giao về · Ghi chú cho shipper").
   **Đề xuất: đồng ý** — bạn duyệt kế hoạch này là duyệt sửa bản mẫu theo mục 4 của tư liệu.
2. **Bill / tem túi bằng giấy có in mã vị trí không?** Phiếu nói "không hiện ở màn nào"; giấy thì chưa nói. **Đề xuất: không in** — tài xế đã có mã
   trong app Ahamove; giấy in chữ, không chữ thì "Đã xác định được vị trí giao hàng".
3. **Dòng gợi ý "Có mã vị trí (vd 7PG7XRXQ+RC) thì dán vào đâu cũng được"** ở ô địa chỉ quầy. **Đề xuất: bỏ dòng này**; nếu nhân viên vẫn dán mã khách
   đọc qua điện thoại thì máy chủ vẫn nhận và đưa mã lên đầu như GIAO-MA-DAU-1.
4. **Khách xoá địa chỉ mặc định** (còn địa chỉ khác). **Đề xuất:** địa chỉ còn lại được tạo sớm nhất tự thành mặc định.
5. **App bản cũ gửi "địa chỉ" kiểu một ô** (trước khi App làm màn sổ). **Đề xuất:** có chữ → sửa địa chỉ mặc định (sổ trống thì tạo "Nhà"); gửi rỗng → xoá
   địa chỉ mặc định.
6. **Phường / Xã khi không có vị trí có bắt buộc không?** **Đề xuất:** máy chủ không bắt buộc (chỉ bắt chữ số nhà, đường ≥ 5 ký tự); App tự nhắc.
7. **Ở quầy có xoá địa chỉ / đổi địa chỉ mặc định không?** Phiếu chỉ ghi "thêm / sửa chữ + ghi chú". **Đề xuất: không** — khách tự làm trên App.
8. **"▾ Thông tin khách" có thể trạng, nhu cầu** — POS chưa lưu thể trạng / nhu cầu của KHÁCH (chỉ có nhu cầu của món). **Đề xuất:** hiện ngày sinh, email,
   giới tính; thể trạng / nhu cầu thêm khi có việc trắc nghiệm thể trạng. Không bịa số liệu.
9. **Chia PR.** **Đề xuất:** làm cả hai đợt trên nhánh này, đợt 1 commit trước. Muốn gộp đợt 1 sớm thì chat mở phiếu đợt 2 riêng sau khi đợt 1 gộp.
10. **Ngân sách** ~610 dòng code (phiếu dự kiến ~400). **Đề xuất: giữ đủ** như mẫu đã duyệt; nếu muốn gọn thì dời "▾ Lịch sử đơn" sang việc sau (bớt ~60 dòng).

---

## 10. Bổ sung sau soát kế hoạch (agent chỉ đọc, 08.12) — các điểm dưới THAY / THÊM vào mục 3–9

Mình đã kiểm từng điểm trong code trước khi ghi (K1).

1. **Cách 1 (gợi ý Ahamove).** `giaoHang.js:263–267`: khi bật khoá gợi ý, `phanGiaiDiaChi` bắt `ma_goi_y`. Báo phí bằng `dia_chi_id` LUÔN đi đường chữ
   (chuỗi ghép từ sổ, `can_xac_nhan` như cách 2 — QUYET 30.11 "cách 2 vĩnh viễn"), kể cả khi cách 1 bật. Ca **S53**: giả bật cách 1 + `dia_chi_id` → báo phí
   được, không đòi `ma_goi_y`; đối chứng: bật cách 1 + gửi chữ trần vẫn `DIA_CHI_PHAI_CHON_GOI_Y` như cũ.
2. **Bớt cửa mới.** "▾ Lịch sử đơn" dùng `GET /:phone/full` sẵn có (`customers-v2.js:234–257`, 20 đơn) — chỉ thêm `giao_ve` + tóm tắt món cho từng đơn (một câu
   cho cả trang), thẻ lấy 3 đơn đầu. **Bỏ `GET /:phone/don-gan-day`.** "▾ Thông tin khách" dùng `GET /:phone/ho-so` sẵn có (`customers-v2.js:185`: email,
   giới tính) + `ngay_sinh` của dòng khách (`docKhach.js:39`).
3. **Thứ tự ô ở quầy.** Quầy không có nút lấy vị trí. Chọn chip địa chỉ CÓ vị trí → hàng đầu là dòng khoá chỉ xem "Đã xác định được vị trí giao hàng"
   (+ "Xem vị trí trên bản đồ ›"), rồi ô Số nhà, đường, rồi Ghi chú cho shipper; ô "Phường / Xã" **ẩn**. Gõ tay / chọn địa chỉ không vị trí → không có dòng
   vị trí, ô Phường / Xã hiện. Ca **GD1b** (có vị trí: thứ tự 3 khối, không ô Phường), **GD1c** (không vị trí: có ô Phường, đứng sau ô chữ).
4. **Chữ ở mọi màn + tin gửi Ahamove.** Ca **GD14**: `grep` cả `client/src` không còn "Đã định vị", "Ghi chú cho tài xế", "Ghi chú tài xế"; chữ "Xem vị trí
   trên bản đồ ›" đúng nguyên văn trên thẻ khách và khung giao. Ca **S54**: Ahamove giả bắt thân gọi xe — `remarks` = ghi chú cho shipper của đơn (ghi chú
   đi kèm chuyến, `ahamove.js:87`); không có mã ở `remarks`.
5. **Sao lưu trước nâng cấp.** Bước 077 không UPDATE / DELETE bảng cũ nào (chỉ tạo bảng mới, thêm 2 cột qua `themCot` — hai bảng giao tự có `_sao_luu_077_*`,
   và INSERT vào bảng mới). Theo `chay.js:9–10` chỉ bước đổi dữ liệu mới phải chép. → **câu hỏi 11**. Ca **S57**: sau bước, `pos_customers` giống hệt trước bước
   (so từng dòng), có `_sao_luu_077_pos_giao_chuyen` khi bảng có dòng.
6. **Dòng địa chỉ mặc định trên thẻ.** Nghiệm thu của phiếu + tu_lieu mục 3 (chủ quán 08:21) ghi `"<tên>: <chữ>"`; bản mẫu mục 4 ghi "🏠 Nhà · Số 12…".
   Đề xuất theo mục 3 (quyết định sau): "🏠 Nhà: Số 12 ngõ 74 Trường Chinh, Phường Kim Liên" (biểu tượng chỉ có với Nhà / Cơ quan). → **câu hỏi 12**.
   GD10 so ĐÚNG chuỗi này.
7. **Quầy + địa chỉ chỉ có vị trí.** Ca **S7b**: quầy chỉ sửa ghi chú trên địa chỉ có vị trí, không chữ → 200; ca **S7c**: quầy thêm địa chỉ mới có chữ → 201,
   `co_vi_tri` false.
8. **Plus Code trên thẻ khách.** Dữ liệu cũ có ≥ 2 mã → `chu` còn mã. `diaChiHien` bỏ MỌI mã (không chỉ khi đúng một mã), và `TheKhach` + chip địa chỉ ở
   KhungGiao cũng hiện qua `diaChiHien`. Ca **GD15**: dựng thẻ với `chu` chứa hai mã khác nhau → HTML không có mẫu Plus Code.
9. **Đường ghi `address` lúc tạo khách.** `khachMoi.js:17–27` (`taoKhach`) là MỘT chỗ tạo khách cho mọi đường (đăng ký App `maKhach.js:216`, quầy
   `customers.js:352 / 537`, duyệt đăng ký `registrations.js:136`, bước 020 / 022). Đặt lệnh tạo dòng sổ "Nhà" trong `taoKhach` khi `k.address` có chữ
   (thay cho chỗ gọi riêng ở `maKhach.js`) → mọi đường tạo khách đều đồng bộ. Bước 020 / 022 không truyền `address` → không đụng bảng chưa có trên kho mới.
   Ca S29 giữ; thêm **S29b** gọi `taoKhach` trực tiếp kèm `address`.
   (`registrations.js:43` chép `address` vào nhật ký đồng bộ — chỉ nhật ký, xoá TK đã thay SĐT trong `pos_sync_logs.details`; không đổi.)
10. **Địa chỉ khách trên mẫu bill cũ.** `BanHangMoi.jsx:311` và `Orders.jsx:336` đưa `address` vào `InvoicePrint.jsx:278` → `InvoicePreview.jsx:302`: vá
    ĐÚNG ở `InvoicePreview.jsx:302` (một chỗ vẽ, che cả hai đường). GD5 dựng InvoicePreview với địa chỉ có mã.
11. **Quầy xoá khách "trắng"** (`registrations.js:37, 225` — xoá đăng ký nhầm kèm dòng khách chưa có giao dịch): CÙNG giao dịch xoá dòng sổ của khách đó
    (`changes = 1` → `DELETE FROM pos_khach_dia_chi WHERE khach_id = ?`). Sổ là hồ sơ, không phải dấu vết giao dịch → KHÔNG thêm vào `DAU_VET_KHACH`
    (không chặn xoá). Ca **S55**: khách trắng có sổ → xoá được, không còn dòng sổ mồ côi. Đột biến `BV-XOA-TRANG-SO`.
12. **Khôi phục thiếu trang khách** (`xoaTaiKhoan.js:254–268` `thieuTrangKhach`): bảng sổ vào `BANG_RIENG` → file mang trang sổ mà thiếu trang Khách hàng (khi
    đã có khách xoá TK) bị chặn như mọi bảng dữ liệu khách. Ca **S56** (bị chặn) + **S56b** (có trang khách đủ → khôi phục được).

**Ước lượng sau bổ sung:** code ~600 dòng (bỏ một cửa, thêm vài chỗ gọi), thử ~720 dòng. Đột biến thêm: `BV-CACH1-DIA-CHI-ID`, `BV-XOA-TRANG-SO`,
`BV-TAO-KHACH-SO`, `VS-AN-MA-MOT-MA` (`diaChiHien` chỉ bỏ khi đúng một mã).

### Câu hỏi thêm
11. **Sao lưu `pos_customers` trước bước 077?** Bước không đổi bảng này (chỉ đọc `address`). **Đề xuất: không chép** (bản chép là thêm một bản dữ liệu khách
    phải ẩn danh khi xoá TK). Bạn muốn chắc ăn thì mình chép `_sao_luu_077_pos_customers` — xoá TK đã tự ẩn danh mọi bản `_sao_luu_`.
12. **Dòng mặc định trên thẻ khách**: "🏠 Nhà: <chữ>" (theo "Từ dùng chung" 08:21) hay "🏠 Nhà · <chữ>" (theo bản mẫu)? **Đề xuất:** dấu hai chấm như
    "Từ dùng chung".
