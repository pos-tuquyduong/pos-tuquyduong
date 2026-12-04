# HUONG-DAN-PHA-1 — kế hoạch

Việc THƯỜNG, phiếu dặn không chờ duyệt → chạy thẳng tới hết. Đã đọc (lượt này): `server/kho/mon.js` (kiemLuuMon:236, ghiLuuMon:293, PHAN_CONG_THUC:24),
`server/kho/duLieu.js` (luuSanPham:72, docSanPham:54), `server/kho/duong.js` (luuMon:177, QUYEN_MON:176), `server/nang_cap/chay.js` (themCot:25),
`server/routes/backup.js` (BACKUP_TABLES:144 có `kho_san_pham`), `server/utils/khoiPhuc.js` (cột = cột trang ∩ `PRAGMA table_info`),
`client/src/pages/Kho/{SanPham,KhoiCongThuc,PhaChe,chung}.jsx`, `BanHang/KhungChonMon.jsx`, `DonApp.jsx`.

## Điều đọc ra khác với lời phiếu (K1) — ghi để chủ quán biết
1. **Sao lưu / khôi phục không cần sửa `backup.js`.** Xuất = `SELECT *` (backup.js:37), khôi phục = cột của trang ∩ `PRAGMA table_info` (khoiPhuc.js:47) →
   cột mới tự đi theo. A4 chỉ cần bài thử khoá (xuất có `cach_pha`, khôi phục khứ hồi giữ được, bản cũ thiếu cột vẫn khôi phục được).
2. **"Nhật ký sửa như các ô món khác": hôm nay KHÔNG ô nào của món có nhật ký sửa** — `kho_nhat_ky_sua` chỉ dùng cho nguyên liệu / nhà cung cấp
   (ghiNguyenLieu.js DOI_TUONG). Cách an toàn nhất, không hỏi lại: ghi mỗi lần đổi cách pha vào CHÍNH bảng `kho_nhat_ky_sua` (đối tượng `mon`,
   trường `cach_pha`, cũ / mới là chữ, lý do cố định), dùng lại `ghiNhatKy`. Bảng đã nằm trong sao lưu. CHƯA có màn xem — ghi mục Phát hiện.
3. **Thẻ đơn App không có `product_id`** (`/kh/don-app` trả `mon[].ten`, không id; file ngoài Phạm vi) → ở DonApp khớp theo TÊN món
   (món đang bán không trùng tên — `tenTrung` mon.js:~35). Ở KhungChonMon và Pha chế khớp theo id.

## Phương án
### Máy chủ
- **A (chọn)**: cột `cach_pha TEXT` (mảng JSON các bước) ở `kho_san_pham` qua bước 064 (`themCot`, tự sao lưu bảng cũ); file mới `server/kho/cachPha.js`
  (hằng số `BUOC_TOI_DA = 20`, `DAI_TOI_DA = 200`, kiểm, ghi + nhật ký, đọc) ~70 dòng; `mon.js` thêm 6 dòng (nhận `cach_pha` ở `kiemLuuMon`, ghi ở
  `ghiLuuMon`, KHÔNG nằm trong `PHAN_CONG_THUC` → cổng `manage_settings` của route, không thêm quyền); `duLieu.docSanPham` trả `cach_pha` + giới hạn;
  `duong.js` thêm `GET /kho/cach-pha` (NHAN_VIEN = mọi vai trò kho). ~100 dòng.
- B: cột riêng ở bảng mới `kho_cach_pha` (1 dòng / bước). Thêm bảng + khoá ngoại + sao lưu + khôi phục thứ tự cha-con; ~+60 dòng, không lợi gì. Bỏ.
- Hàng không có dòng `kho_san_pham` (món `chua_dinh_luong`): ghi cách pha = `INSERT … ON CONFLICT DO NOTHING` (kieu = 'chua_dinh_luong', đúng giá trị "không dòng"
  đang được `COALESCE` coi) rồi `UPDATE cach_pha`. `luuSanPham` (duLieu:73) chỉ `UPDATE kieu / sua_luc` khi trùng khoá → KHÔNG đụng `cach_pha` (K4: chỗ ghi duy nhất của bảng).
### Giao diện
- **A (chọn)**: `components/CachPha.jsx` (hook `useCachPha` đọc `GET /kho/cach-pha` một lần khi màn mở; `NutCachPha`; `HopCachPha` — lớp phủ `modal-overlay`)
  ~70 dòng, dùng ở 3 nơi mỗi nơi ~3 dòng; `Kho/KhoiCachPha.jsx` ô nhập ~35 dòng; `SanPham.jsx` + `chung.js` ~8 dòng. Bấm nút lấy dữ liệu từ danh sách đã tải (không gọi thêm).
- B: nút gọi máy chủ riêng từng món khi bấm — thêm chỗ lỗi mạng giữa ca bán, nhiều yêu cầu. Bỏ.
- Rebuild `client/dist/` (P1) + `--day-du`.

## Danh sách ca thử (`cong_cu/thu_HUONGDANPHA1.js`) ↔ Nghiệm thu
| Mục | Ca |
|---|---|
| A1 | lưu 3 bước → đọc lại đúng thứ tự · sửa bớt / xoá hết → rỗng · bước 21 → 400 `CACH_PHA_QUA_DAI`… (xem dưới) · bước 200 ký tự qua, 201 → 400 · đúng 20 bước qua, 21 → 400 (ngay trên + ngay dưới) · quản lý (có `manage_settings`) lưu được mà KHÔNG phải chủ quán (K5) · nhân viên không quyền → 403, không ghi · món chưa có dòng `kho_san_pham` lưu được · lưu công thức không làm mất cách pha · lưu cách pha không đổi công thức / lượng / kiểu · nhật ký: đổi → 1 dòng, lưu y nguyên → 0 dòng · hai bước trống / chuỗi toàn khoảng trắng bị bỏ |
| A2 | `GET /kho/cach-pha`: món có bước → có lượng nguyên liệu đọc từ công thức (g, đổi đơn vị hiện), món không bước → vắng · hộp: bước đánh số |
| A2 (vẽ) | `NutCachPha` trả `null` khi trống / có nút khi có; KhungChonMon · DonApp · PhaChe: mount thật (harness esbuild) → có nút khi dữ liệu có, không nút khi vắng (khoá nhánh vẽ) |
| A3 | nhân viên · quản lý · chủ đều GET được; không token → 401; `cach_pha` không có ở `server/routes/kh/**`, `utils` bill / tem; thành phần in không nhập `CachPha` |
| A4 | xuất `kho_san_pham` có cột `cach_pha` · khôi phục khứ hồi · tệp sao lưu CŨ thiếu cột → khôi phục vẫn được, `cach_pha` null · bước 064 chạy lặp lại không lỗi, bảng sao lưu `_sao_luu_064_…` khi có dòng · dữ liệu cũ (null) → `[]` |
| A5 | bài thử ĐỎ trên gốc (bằng chứng) + đột biến `VS-` / `BV-` + đăng ký `chayBaiThat` trong `kiem_tra_truoc_khi_giao.js` |
Mã lỗi (một `code` cho một tình huống): `CACH_PHA_KHONG_HOP_LE` (không phải mảng chữ), `CACH_PHA_QUA_NHIEU` (>20 bước), `CACH_PHA_QUA_DAI` (>200 ký tự / bước).

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Quản lý có `manage_settings` lưu cách pha (không phải chủ). · Lưu món chỉ đổi giá / tên (thân KHÔNG có `cach_pha`) → cách pha cũ giữ nguyên.
- Lưu công thức của chủ quán (PUT /mon có `kieu` + `cong_thuc`) → không xoá cách pha. · Thêm món MỚI không gõ cách pha. · Gửi `cach_pha: []` để xoá.
- Dữ liệu cũ `cach_pha` NULL / JSON hỏng → đọc ra `[]`, không 500.

## Đường song song / K4 (grep trước khi sửa)
`INSERT INTO kho_san_pham` chỉ ở duLieu.js:73 (đã đọc: không đụng cột mới) · `kho_san_pham` ở backup.js:144 (chung) · ba chỗ vẽ nút (KhungChonMon, DonApp, PhaChe)
cùng một component · `/api/kh` không đọc cột này (grep `cach_pha` ngoài `server/kho/`, nâng cấp = rỗng — ca A3).

## Ngân sách
Ước ~170 dòng code + ~350 dòng thử (bài thử dựng màn thật nên dài hơn ~200 dự kiến — nói thẳng).

## Bổ sung sau khi agent phụ soát kế hoạch
- Phải sửa thêm `server/kho/ghiNguyenLieu.js` (trong `server/kho/**`): xuất `ghiNhatKy` + `maLuotMoi` để dùng lại; `nhatKy()` đọc `DOI_TUONG[doiTuong]` nên chưa có màn xem cho `mon` (đã ghi Phát hiện).
- `nguoi` luồn qua `ghiLuuMon(tx, id, p, nguoi)` / `luuMon` ở duong.js (thêm ~3 dòng).
- "chữ thường" của phiếu hiểu là văn bản thuần, KHÔNG đổi hoa/thường (không có ca chuẩn hoá). Máy chủ chỉ trim + bỏ dòng trống.
- Pha chế chỉ liệt kê món Làm sẵn (duLieu.js docMonLamSan) → nút ở Pha chế chỉ có cho món làm sẵn; món pha tại chỗ có nút ở quầy / Đơn App. Ca thử Pha chế dùng món làm sẵn.
- Ô nhập "Cách pha" nằm NGOÀI khối `chuQuan` của SanPham.jsx (quản lý có manage_settings lưu được), không `disabled={!chuQuan}`.
- Thêm ca: lưu cách pha không đổi tồn / phiếu kho (Cấm "không đụng trừ kho"); lỗi mạng khi tải cách pha không làm sập màn bán (A2n).
- A6 thử tay: viết ở báo cáo cuối (2 thao tác).
