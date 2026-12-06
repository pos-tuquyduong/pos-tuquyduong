# NHU-CAU-1 — kế hoạch (CHỜ DUYỆT)

## Tóm tắt dễ hiểu
Hôm nay 6 nhu cầu (Ngủ ngon, Đẹp da…) viết cứng trong code ở HAI chỗ (máy chủ + màn hình). Việc này chuyển chúng thành DỮ LIỆU (một bảng),
thêm màn sửa danh sách + bảng tick nhanh ở Cài đặt quán › App khách hàng, thêm nhãn "Mới", và báo App KH qua hợp đồng `/api/kh`.
Mã cũ giữ nguyên nên món đã tick không mất gì. **Cần bạn quyết 1 điều (Q1, cuối file) — mình đề xuất sẵn.**

## Đã đọc (HEAD e8ce3df = main 174d1320 + phiếu)
- `server/utils/thongTinMon.js:6` `NHU_CAU` cứng 6 mã; `:18-43` `chuanThongTin` kiểm theo `DANH_SACH` (thuần, không CSDL); `:46-52` `docThongTin`.
- `client/src/utils/thongTinMon.js:5-12` bản sao 6 mã + tên; `:29` `tenNhuCau`. Dùng ở `components/ThongTinMon.jsx:11` (ⓘ quầy `:33`, form Nhập `:55,:81`).
- `server/routes/products.js:241-273` `PUT /thong-tin` (quyền manage_settings) gọi `chuanThongTin(b)`; `:43-82` `layMenuQuay` trải `...p` (có `created_at`)
  + `...docThongTin(p)`; `:27` `GET /` cho CẢ nhân viên lẫn khoá dịch vụ (`authenticateServiceOrUser`); `:414-457` ảnh món (`nhanAnh` riêng tư, không xuất).
  File đang **462 dòng**.
- `server/routes/kh/index.js:53-61` `monKhach` danh sách TRẮNG trường món; `:170-176` `GET /menu` trả `{ data, topping_toi_da_phan }`.
- `server/routes/settings.js:118-232` `PUT /settings`: khoá chỉ chủ quán trả 403 `CHI_CHU_QUAN` (`:136-154`), kiểm hết rồi mới ghi.
- Quyền "chỉ chủ quán": `checkPermission('chi_chu_quan')` — không vai trò nào có, owner luôn qua (`middleware/auth.js:107`; dùng sẵn ở `routes/kh/quay.js:49`).
  Thẻ App khách hàng = `chi_chu_quan` (`client/src/pages/CaiDat/theCaiDat.js:8`, `QuanLy/menu.js:76`).
- Nhật ký sẵn có: `kho_nhat_ky_sua` (bước 049: `doi_tuong, doi_tuong_id INTEGER, ten, truong, cu, moi, ly_do NOT NULL, nguoi, luc, ma_luot`), hàm ghi
  `ghiNhatKy` ở `server/kho/ghiNguyenLieu.js:138` (đã dùng cho đối tượng `mon` ở `kho/cachPha.js:41`) → **dùng lại**, không cần Phát hiện.
- `pos_products.created_at` có sẵn (`database.js` CREATE pos_products; `kho/mon.js:146` ghi khi tạo món) → **không thêm cột** ở 068.
  Dòng rất cũ có thể mang dạng `YYYY-MM-DD HH:MM:SS` (CURRENT_TIMESTAMP) → so sau khi đổi `' '`→`'T'`.
- Sao lưu (`backup.js`): `BANG_KHONG_XUAT_EXCEL` (`:182`) chỉ cho ảnh LỚN ngoài `BACKUP_TABLES`, thêm vào phải hỏi chủ quán (`:178`); tiền lệ ảnh nhỏ nằm TRONG
  sao lưu: `kho_anh_nguyen_lieu` (`:152`, ≤ 23 KB = `GIOI_HAN_ANH_NGUYEN_LIEU` `utils/anhMon.js:9` — base64 vừa một ô Excel), bộ đọc thân riêng ở `kho/duongThe.js:18,36`.
  `thu_SAOLUU2.js` D2c bắt bảng mới của `nang_cap/` thiếu trong `BACKUP_TABLES`. Khôi phục chỉ chạy trang có trong tệp (`utils/khoiPhuc.js:33`).
- Thu nhỏ ảnh ở máy: `client/src/pages/Kho/anh.js` `thuNhoAnh` + cài sẵn `ANH_NGUYEN_LIEU` (320 px vuông, trần 23 KB, tự hạ chất lượng) → **gọi lại** (chỉ import).
- Bước nâng cấp lớn nhất trên cây: 064; 065–067 thuộc nhánh khác chưa gộp → dùng **068** như phiếu.

## Phương án

| Phần | A (chọn) | B | Lý do chọn |
|---|---|---|---|
| Lưu nhu cầu | bảng `pos_nhu_cau` (id số tự tăng, `ma` chữ duy nhất, `ten`, `icon`, `thu_tu`, `hien`, `tao_luc`, `sua_luc`) + bảng ảnh `pos_anh_nhu_cau` (khuôn `kho_anh_nguyen_lieu`: ≤ 23 KB, CẢ HAI bảng trong `BACKUP_TABLES`, bảng nhu cầu đứng trước) | ảnh ≤ 200 KB như ảnh món, bảng ảnh vào `BANG_KHONG_XUAT_EXCEL` | A: ảnh nằm trong sao lưu, không phải hỏi thêm chủ quán; ảnh nhu cầu là chấm tròn nhỏ, 320 px đủ nét. "Giới hạn cỡ" của phiếu = 23 KB |
| Mã nhu cầu mới | `nc_` + 8 ký tự hex ngẫu nhiên, không đổi khi đổi tên | mã sinh từ tên | tên đổi được, mã thì không (A1) |
| Kiểm mã của món | `chuanThongTin(b, maNhuCau = [])` nhận danh sách mã từ bảng (tham số mặc định — KHUON_LOI bổ sung 11.11) | hàm tự đọc CSDL | giữ hàm thuần; mặc định `[]` = từ chối mọi mã (an toàn) |
| Mã ẩn | món GIỮ mã ẩn (lưu form không mất tick — A2 "Ẩn để giữ tick"); chỉ `/api/kh` lọc | ẩn = gỡ khỏi món | phiếu A2 / A6 |
| Sửa danh sách | **MỘT** `PUT /nhu-cau` gửi CẢ danh sách theo thứ tự (`[{ ma?, ten, icon, hien }]`, dòng không `ma` = thêm mới; thiếu / trùng / lạ mã → 400, không ghi gì) + `DELETE /nhu-cau/:ma` riêng (cần hỏi lại) + 2 cửa ảnh | 3 cửa thêm / sửa / thứ tự | A ít hơn ~45 dòng (soát kế hoạch đề xuất); cùng nhịp "Lưu một lần" với bảng tick |
| Chỗ đặt cửa (máy chủ) | **router con** `server/routes/nhuCau.js` (bộ đọc thân ảnh riêng như `kho/duongThe.js` — KHÔNG require `products.js`, tránh vòng nạp), gắn trong `products.js` bằng `router.use('/nhu-cau', require('./nhuCau'))` | thêm thẳng ~55 dòng vào `products.js` (462 → ~520) | LUAT §3 "sắp vượt ~500 dòng → tách theo việc". **A cần thêm 1 file vào Phạm vi → Q1.** Không đụng `server/index.js` |
| Luật nghiệp vụ | `server/utils/nhuCau.js`: đọc / lưu danh sách / xoá / lưu bảng tick / ảnh / `laMoi`; mọi ghi nhận `tx` | để trong route | LUAT §3 |
| `moi` + lọc mã ẩn | trong `kh/index.js` `/menu` (đọc danh sách hiện + số ngày MỘT lần, truyền vào `monKhach`) | trong `layMenuQuay` | không đổi dữ liệu quầy / màn khách / đơn App |
| Nhãn Mới — cài đặt | khoá `so_ngay_mon_moi` ở `pos_settings`, kiểm ở `PUT /settings` (chỉ chủ quán; số nguyên 0–365; vắng = 7) | bảng riêng | dùng lại đường cài đặt |
| Tên ở quầy (ⓘ) + form Nhập | `client/src/utils/thongTinMon.js` bỏ mảng `NHU_CAU`, thêm `docNhuCau()` (gọi `GET /products/nhu-cau` một lần, nhớ trong trang) + `tenNhuCau(ma, ds)` | máy chủ gắn tên vào từng món | một yêu cầu nhỏ, không đổi hình dữ liệu món |
| Màn | `pages/CaiDat/NhuCau.jsx` (danh sách + bảng tick, một file) gắn dưới `AppKhachHang.jsx`; biểu tượng `components/BieuTuongNhuCau.jsx` | hai file màn | đủ nhỏ (< 300 dòng) |

`NhomGiaBan.jsx`, `database.js`: dự kiến KHÔNG sửa (form Nhập tự đọc danh sách; bảng mới tạo ở 068). Chỉ đụng nếu bài thử chỉ ra.

## Chi tiết từng phần
1. **068_nhu_cau.js** — `CREATE TABLE IF NOT EXISTS pos_nhu_cau(...)`, `pos_anh_nhu_cau(nhu_cau_id PK, kieu, du_lieu, co, phien_ban, sua_luc)` (không khoá ngoài);
   gieo 6 dòng `ON CONFLICT(ma) DO NOTHING` đúng mã + tên cũ, `icon` theo A4 (ngu_ngon→trang, dep_da→hoa, am_bung→lua, tinh_tao→nang, bo_khi→la, giai_nhiet→giot),
   `thu_tu` 1–6, `hien` 1. Chỉ THÊM bảng (không đụng `pos_products`). Chạy lại không đổi gì.
2. **utils/nhuCau.js** — hằng `BIEU_TUONG` (8 mã), `TEN_TOI_DA = 24`, `SO_NGAY_MOI_MAC_DINH = 7`, `SO_NGAY_MOI_TOI_DA = 365`, `LY_DO_NHAT_KY`.
   `docDs(csdl, { chiHien })` (kèm `anh` đường dẫn, `so_mon`); `luuDs(tx, ds, ai)` (kiểm HẾT trước: đủ mọi mã cũ, không trùng, tên 1–24 ký tự sau trim, icon ∈ 8 mã,
   `hien` 0/1; rồi thêm / sửa / đánh `thu_tu` theo vị trí); `xoa(tx, ma, ai)` = gỡ mã khỏi MỌI `pos_products.nhu_cau` + xoá ảnh + xoá dòng, MỘT giao dịch, trả số món đã gỡ;
   `luuBang(tx, [{ id, nhu_cau[] }], ai)` = kiểm HẾT trước (món có thật, mã ∈ bảng, không trùng) rồi chỉ ghi dòng đổi; mọi ghi → `ghiNhatKy` (`kho_nhat_ky_sua`,
   đối tượng `nhu_cau` / `mon`); `ghiAnh / xoaAnh`; `laMoi(created_at, soNgay, bayGio)` (N = 0 → false; mốc = `truGiay(N·86400)`, so `>=` trên chuỗi đã chuẩn `T`).
3. **routes/nhuCau.js** — `GET /` (authenticate — quầy đọc tên) → `{ nhu_cau[], mon[] }` (`mon` = id, tên, nhóm, `is_active`, `nhu_cau[]`); `PUT /`, `PUT /bang`,
   `DELETE /:ma`, `PUT /:ma/anh`, `DELETE /:ma/anh` — tất cả `authenticate + checkPermission('chi_chu_quan')`, ghi trong `trongGiaoDich`; `GET /anh/:id/:phienBan` công khai
   (cùng `loaiAnh`, `CACHE_ANH`, `nosniff`, 404 `ANH_KHONG_CO` như ảnh món). Lỗi mới dạng `{ error, code }`: `TEN_KHONG_HOP_LE`; dùng lại `MA_KHONG_HOP_LE`, `KHONG_THAY`,
   `YEU_CAU_KHONG_HOP_LE`, `ANH_KHONG_HOP_LE`, `ANH_QUA_LON`.
4. **products.js** — `router.use('/nhu-cau', require('./nhuCau'))` (đặt TRƯỚC `PUT /:id`), `PUT /thong-tin` truyền mã từ bảng vào `chuanThongTin`. ~+4 dòng.
5. **kh/index.js** — `/menu` đọc `docDs({ chiHien: true })` + `so_ngay_mon_moi`; `monKhach` thêm `moi`, `nhu_cau` lọc theo mã hiện; trả thêm `nhu_cau_ds[] { ma, ten, icon, anh, thu_tu }`.
   Không xoá / đổi tên trường nào.
6. **settings.js** — `so_ngay_mon_moi`: không phải chủ quán → 403 `CHI_CHU_QUAN`; không phải số nguyên 0–365 → 400 `CAI_DAT_KHONG_HOP_LE` (trước khi ghi khoá nào).
7. **backup.js** — `pos_nhu_cau` rồi `pos_anh_nhu_cau` vào `BACKUP_TABLES` (KHÔNG đụng `BANG_KHONG_XUAT_EXCEL`).
8. **HOP_DONG_API_KH.md** — bảng cửa `/menu` + khối máy đọc (`nhu_cau_ds[].ma|ten|icon|anh|thu_tu`, `data[].moi`); "Ghi chú v36" (8 mã biểu tượng, `anh` ưu tiên hơn `icon`,
   `nhu_cau[]` chỉ mã đang hiện, mã lạ App bỏ qua, ảnh ≤ 23 KB vuông); sửa đoạn ghi chú v4 "nguồn mã" trỏ sang `nhu_cau_ds`; nhật ký v36; `PHIEN_BAN: 36` (chat đánh lại lúc gộp).
9. **Client** — `utils/thongTinMon.js` (bỏ `NHU_CAU`, thêm `docNhuCau`, `tenNhuCau(ma, ds)`); `utils/api.js` `nhuCauApi`; `BieuTuongNhuCau.jsx` (8 SVG nội tuyến + ảnh tròn);
   `ThongTinMon.jsx` (ⓘ + form đọc danh sách; form giữ mã ẩn, bỏ mã không còn trong bảng); `NhuCau.jsx` (A2: ↑↓, ảnh tròn → hộp chọn 8 biểu tượng / "Tải ảnh của bạn",
   ô tên, "N món đang gắn", Ẩn/Hiện, Xoá hỏi lại TRONG màn kèm số món + gợi ý Ẩn, "+ Thêm nhu cầu", Lưu danh sách; A3: bảng tick — món đang bán trước, món tắt bán
   (`is_active = 0`) mờ ở cuối, cột theo thứ tự có ảnh nhỏ + tên, ô 40 px, ô tìm món, chấm vàng món đổi, "Lưu" MỘT `PUT /bang`, "Bỏ thay đổi", báo đã lưu / lỗi;
   điện thoại: mỗi món một thẻ, hàng nút có nhãn; KHÔNG có cột thể chất); `AppKhachHang.jsx` (ô "Nhãn Mới: N ngày" + gắn `NhuCau`); `index.css`; build `client/dist`.
10. **kiem_tra_truoc_khi_giao.js** — thêm `chayBaiThat('cong_cu/thu_NHUCAU1.js')` (chỉ THÊM).

## Ngân sách (ước lại)
Máy chủ ≈ 068: 30 · utils/nhuCau.js: 120 · routes/nhuCau.js: 50 · products/kh/settings/backup/thongTinMon: 30 → **≈ 230**.
Giao diện ≈ thongTinMon + api: 25 · BieuTuongNhuCau: 45 · ThongTinMon: 10 · NhuCau.jsx: 220 · AppKhachHang: 20 · css: 30 → **≈ 350**.
Tổng **≈ 580 dòng code** so ngân sách 450 → **vượt ~29%** (trong ngưỡng 30%). Phần lớn do ảnh tải lên + bố cục điện thoại (chủ quán đã chọn).
Thử: `thu_NHUCAU1.js` ≈ 400 + sửa bài cũ ≈ 25.

## Ca thử — ánh xạ 1-1 với Nghiệm thu (`cong_cu/thu_NHUCAU1.js`, kho SQLite tạm, nạp THẬT `server/`; màn dựng THẬT bằng khuôn `chayMan` của `thu_HUONGDANPHA1.js`)
| NT | Ca | Đỏ trên gốc vì |
|---|---|---|
| A1 | A1a sau `initDatabase`: `pos_nhu_cau` đúng 6 mã cũ, thứ tự 1–6, tên cũ, hiện | chưa có bảng |
| A1 | A1b món gắn `["bo_khi","ngu_ngon"]` TRƯỚC 068 (chạy `chayNangCap` với thư mục bước tạm thiếu 068, chèn món, rồi chạy đủ) → còn nguyên; `GET /menu` vẫn trả 2 mã | chưa có 068 |
| A1 | A1c `PUT /thong-tin` mã vừa THÊM → 200; mã đã XOÁ → 400 `MA_KHONG_HOP_LE`; mã ẨN → 200 | mã cứng |
| A1 | A1d nguồn `client/src/utils/thongTinMon.js` không còn mã nhu cầu nào; `server/utils/thongTinMon.js` không còn mảng `NHU_CAU` | còn bản chép |
| A2 | A2a `PUT /nhu-cau` thêm dòng (tên 24 ký tự → 200; 25 → 400; rỗng / toàn dấu cách → 400; icon lạ → 400; thiếu một mã cũ / trùng mã / mã lạ → 400) — mọi ca 400 không ghi gì | chưa có cửa |
| A2 | A2b đổi tên / icon → món vẫn giữ tick, mã không đổi; A2c ẩn → `so_mon` không đổi, tick giữ; A2d đổi thứ tự → `thu_tu` theo vị trí | chưa có cửa |
| A2 | A2e xoá nhu cầu gắn 3 món → 3 món mất ĐÚNG mã đó, mã khác còn, dòng + ảnh mất, nhật ký có; A2f giao dịch: trigger tạm làm hỏng câu ghi cuối → không món nào mất mã, nhu cầu còn | chưa có cửa |
| A2 | A2g ảnh: JPEG / PNG / WebP thật → 200 + đường dẫn; byte giả khai `image/png` → 400; > 23 KB → 413; GET không token → đúng byte + `Cache-Control` immutable + `nosniff`; phiên bản cũ → 404; xoá ảnh → `anh` null | chưa có cửa |
| A2 | A2h màn: đủ hàng (↑ ↓, ảnh tròn, ô tên, "N món đang gắn", Ẩn/Hiện, Xoá); bấm ↓ dòng 1 → thứ tự đổi; bấm Ẩn → nhãn thành Hiện; "+ Thêm nhu cầu" → dòng trống mới; Lưu gọi ĐÚNG MỘT `PUT /nhu-cau` mang cả danh sách | chưa có màn |
| A2 | A2i màn: bấm ảnh tròn → hộp chọn có 8 biểu tượng + nút "Tải ảnh của bạn" (ô chọn tệp); chọn biểu tượng → dòng mang icon đó | chưa có màn |
| A2 | A2j màn: bấm Xoá → hộp hỏi TRONG màn có "N món" + nút Ẩn; nguồn không có `window.confirm`; chưa xác nhận thì không gọi DELETE; xác nhận → đúng một DELETE | chưa có màn |
| A3 | A3a `PUT /bang` 3 món một lần → cả 3 đổi, nhật ký mỗi món; A3b 3 món có 1 mã lạ / 1 món không có → 400, KHÔNG món nào đổi; A3c danh sách rỗng → 400 | chưa có cửa |
| A3 | A3d màn: bấm ô → chấm vàng ở món đó + Lưu hiện; Lưu gọi ĐÚNG MỘT `PUT …/bang` mang đủ món đổi; "Bỏ thay đổi" → hết chấm; lưu xong → thông báo đã lưu; máy chủ trả lỗi → thông báo lỗi, chấm vàng còn | chưa có màn |
| A3 | A3e màn: món `is_active = 0` nằm sau mọi món đang bán và có lớp mờ; đầu cột đúng thứ tự, có biểu tượng nhỏ + tên; ô tìm "trà" → chỉ còn món có chữ "trà" (không phân biệt dấu hoa); không có cột / chữ thể chất | chưa có màn |
| A3 | A3f màn: mỗi món có khối thẻ điện thoại với nút mang nhãn tên nhu cầu (`aria-label` / chữ) — bố cục ẩn / hiện theo màn hình là CSS (CHƯA KIỂM được bằng máy, thử tay) | chưa có màn |
| A3 | A3g form Nhập (`FormThongTinMon`) dựng thật với danh sách có nhu cầu MỚI → có nút nhu cầu mới; món gắn mã ẩn → lưu gửi kèm mã ẩn (L3) | mảng cứng |
| A3 | A3h hai người: xoá nhu cầu X rồi lưu bảng tick có X (danh sách cũ trên màn) → 400, không món nào đổi | chưa có cửa |
| A4 | A4a `BIEU_TUONG` máy chủ = 8 mã đúng thứ tự; A4b `BieuTuongNhuCau` vẽ ĐỦ 8 mã ra `<svg>` khác nhau, có `anh` thì vẽ `<img>`; A4c 6 mã gieo đúng cặp icon | chưa có |
| A5 | A5a `so_ngay_mon_moi` vắng → N = 7: món tạo `now−7 ngày+1 giây` → `moi: true`, `now−7 ngày−1 giây` → `false`; A5b N = 3 hai ca kề; A5c N = 0 → mọi món `false`; A5d `created_at` dạng cũ có dấu cách | chưa có `moi` |
| A5 | A5e `PUT /settings` quản lý → 403 `CHI_CHU_QUAN`; −1 / 366 / "a" / "7.5" → 400; 0 và 365 → 200; A5f màn `AppKhachHang` có ô số ngày, đổi → gửi `{ so_ngay_mon_moi }` | chưa có |
| A6 | A6a `GET /menu` (có VÀ không token) có `nhu_cau_ds` đúng thứ tự `thu_tu`, chỉ nhu cầu hiện, đúng 5 khoá `{ma,ten,icon,anh,thu_tu}`; A6b món có mã ẩn → `nhu_cau[]` không có mã đó; A6c mọi trường cũ của món còn + `moi` | chưa có |
| A6 | A6d `thu_HOPDONG_KH.js` xanh với hợp đồng mới; A6e PHIEN_BAN tăng + nhật ký v36 | hợp đồng chưa có trường |
| A7 | A7a staff VÀ quản lý có `manage_settings` gọi MỌI cửa ghi nhu cầu (`PUT /`, `PUT /bang`, `DELETE /:ma`, `PUT/DELETE /:ma/anh`) → 403, không ghi gì; A7b không token → 401; A7c chủ quán → 200; A7d staff `GET /` → 200 (quầy ⓘ) | chưa có cửa |
| A7 | A7e mỗi lần ghi có dòng `kho_nhat_ky_sua` mang `nguoi` = tài khoản chủ quán, `cu` / `moi` đúng | chưa có |

### Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca
- L1 Kho › Giá bán › Nhập (`PUT /thong-tin`, quản lý có `manage_settings`, KHÔNG phải chủ quán) với mã cũ → 200.
- L2 Món CHƯA có dòng `pos_products` nhập thông tin → 200, tạo dòng (KH-SP-1 B8 giữ).
- L3 Form Nhập lưu món đang gắn mã ẨN → mã ẩn còn (A3g).
- L4 `GET /menu` không token → 200 + `nhu_cau_ds`; ảnh nhu cầu đọc không token (A2g).
- L5 Quầy (staff) đọc `GET /products/nhu-cau` → 200 (A7d).
- L6 Khôi phục bản sao lưu CŨ (không có trang nhu cầu) → bảng nhu cầu còn nguyên — ca gọi đường khôi phục thật nếu gọn, không thì ghi CHƯA KIỂM.
- L7 `PUT /settings` của quản lý với khoá KHÁC (vd `voucher_toi_da`) → 200 — phép chủ quán chỉ gắn `so_ngay_mon_moi`.
- L8 `PUT /nhu-cau` gửi lại đúng danh sách đang có (không đổi gì) → 200, không dòng nhật ký nào.

### Đường song song (K4) cần canh
- Đọc `nhu_cau` của món: `layMenuQuay` (quầy, màn khách, đơn App — giữ nguyên mã thô), `monKhach` (App — lọc), `docThongTin`, `PUT /thong-tin` trả lại,
  `FormThongTinMon`, `NutThongTin`, `NhomGiaBan.jsx:151`. `GET /api/pos/products` (`products.js:27`) cũng mở cho khoá dịch vụ (backend App cũ, `loyalty.js:36` cùng khuôn):
  trả mã THÔ gồm mã ẩn, không `nhu_cau_ds` — giữ nguyên (đường nội bộ, App KH mới chỉ đọc `/api/kh`), ghi một dòng Phát hiện.
- Ghi `pos_products.nhu_cau`: `PUT /thong-tin` (form), `PUT /nhu-cau/bang` (lưới), `DELETE /nhu-cau/:ma` (gỡ), khôi phục sao lưu, `kho/mon.js` (kiểm lại: không ghi nhu_cau).
  Khôi phục `pos_products` từ bản cũ có thể mang mã đã xoá → an toàn nhờ: `/api/kh` chỉ ra mã đang hiện; form Nhập bỏ mã không còn trong bảng; lưới tick không vẽ cột lạ
  (LUAT §6.6 — ghi Phát hiện, không chặn khôi phục). Ca: món mang mã lạ `xyz` → `/menu` không có `xyz`; lưu lưới món đó với mã hợp lệ → 200 (mã lạ bị thay).
- Ảnh: cùng `loaiAnh` / `CACHE_ANH` / `DO_DAI_PHIEN_BAN` / `GIOI_HAN_ANH_NGUYEN_LIEU` — không chép hằng số.
- Quyền chủ quán: kiểm ở MỖI cửa ghi của router con (không dựa vào giao diện ẩn thẻ).

## Đột biến dự kiến (`viec/NHU-CAU-1/dot_bien.py`, mỗi cái một dòng, tên viết thẳng)
VS-068-MA-KHAC (gieo `ngu-ngon`) · BV-068-GIEO · BV-CHUAN-BANG (chuanThongTin nhận mọi mã) · VS-CHUAN-CHI-HIEN (từ chối mã ẩn) · BV-LUU-DS-KIEM-TRUOC (ghi từng dòng) ·
VS-LUU-DS-TEN-25 (trần 25) · BV-XOA-GO-MON · VS-XOA-GO-HET (gỡ mọi mã) · BV-XOA-GIAO-DICH (gỡ món ngoài tx) · BV-BANG-KIEM-TRUOC · BV-QUYEN-CHU (manage_settings thay
chi_chu_quan) · BV-QUYEN-BANG (bỏ quyền riêng `PUT /bang`) · BV-MENU-LOC-AN · BV-MENU-DS-AN · VS-MOI-BIEN (`>` thay `>=`) · BV-MOI-KHONG-TAT (N = 0 vẫn tính) ·
BV-ANH-KIEU (bỏ loaiAnh) · VS-ANH-TRAN-LON (trần 200 KB) · BV-CAI-DAT-CHU · VS-CAI-DAT-AM (nhận −1) · BV-NHAT-KY · BV-UI-MOT-YEU-CAU (Lưu gửi từng món) · BV-UI-CHAM-VANG ·
VS-UI-HOI-XOA (window.confirm) · BV-UI-TAT-BAN-CUOI · BV-UI-TIM · BV-BIEU-TUONG-NULL · BV-FORM-GIU-AN. Bảng "chỗ vá → đột biến" ghi ở `trang_thai.md` khi làm.

## Bài thử cũ phải đổi (LUAT §6.7 / §6.8 — bài sửa thường, có `SỐ CA`)
- Danh sách TRẮNG khoá món `/menu` thêm `moi` (vẫn so BẰNG): `thu_KH1.js:529`, `thu_KHAPI2.js:275`, `thu_ANHMON1.js:49`, `thu_KHSP1.js:46` (C3).
- `thu_KHSP1.js` D1 (so `NHU_CAU` hai nguồn) → thành: client không còn mảng mã (A1); E1 (bộ khoá từ khối máy đọc) → chỉ lấy đường `data[].…` (khoá cấp ngoài `nhu_cau_ds` không phải khoá món).
- `BANG_KHONG_XUAT_EXCEL` KHÔNG đổi → `thu_ANHMON1.js:279` G5, `thu_KHOGON2.js:371` B5a không bị đụng.
- Theo §6.9 sẽ CHẠY bản gốc các bài trên code mới trước khi xếp; dự kiến đều ĐỎ trên code mới → bài sửa thường, KHÔNG vào `## Bài thử cũ sửa`.

## CHƯA KIỂM được (biết trước)
- Hiển thị thật trên App `tuquyduong.com` (A9) — chủ quán thử tay; App KH làm phần hiển thị theo hợp đồng mới.
- Màu SVG đúng như mẫu artifact (máy không mở được artifact) — chỉ kiểm đủ 8 hình khác nhau.
- Thu nhỏ ảnh ở máy (canvas) và bố cục điện thoại (CSS theo cỡ màn) chỉ chạy trong trình duyệt — thử tay.

## Ghi chú môi trường (không phải lỗi của việc)
- Kho mở dạng NÔNG (`git rev-parse --is-shallow-repository` = true): `npm test` đỏ 3 bài so lịch sử git (`thu_BH2` G1 "bad revision cbbb809", `thu_SAOLUUDEM1` B3,
  `thu_NDAPI1` A2) — bước này CHƯA sửa code nào. Khi làm (sau duyệt) sẽ `git fetch --unshallow` (chỉ tải lịch sử, không đổi file) rồi chạy lại.

## Câu hỏi chờ chủ quán
- **Q1 (Phạm vi):** cửa ghi nhu cầu (~50 dòng) để ở file mới `server/routes/nhuCau.js`, gắn vào `products.js` bằng một dòng (không đụng `server/index.js`).
  Lý do: `products.js` đang 462 dòng, thêm thẳng sẽ ~520 — luật §3 bảo tách theo việc khi gần 500. **Đề xuất: đồng ý, thêm `server/routes/nhuCau.js` vào Phạm vi.**
  Không đồng ý thì mình thêm thẳng vào `products.js`.
- (Chỉ để bạn xác nhận, mình đã chọn sẵn) "Món tắt bán" ở bảng tick = món đã ẩn khỏi bán (`is_active = 0`). "Mới" = tạo trong N ngày tính tới giây; N tối đa 365.
  Ảnh nhu cầu tự thu về 320 × 320, tối đa 23 KB (để nằm được trong file sao lưu Excel).
