# DONG-Y-1 — kế hoạch (chờ duyệt)

**Nói ngắn:** POS sẽ ghi lại "khách X đồng ý Chính sách riêng tư bản số N lúc …" vào một sổ CHỈ THÊM dòng (không sửa, không xoá). App gửi số bản khi khách
đăng ký / đăng nhập (trường tuỳ chọn — App cũ không gửi vẫn chạy như hôm nay), hoặc khi khách bấm đồng ý bản mới (cửa mới `POST /toi/dong-y`). `GET /toi` cho App
biết khách đã đồng ý tới bản nào. Không đụng tiền, không đổi quầy. **Bạn cần:** đọc mục 7 (2 câu hỏi, mỗi câu có đề xuất) rồi trả lời "duyệt" hoặc sửa.

## 1. Code đã đọc (HEAD 4ae8379 = main 9d63f72 + phiếu, lượt này)
- `server/utils/maKhach.js:173` `xacMinhMa(sdt, ma, { ten, xungHo, diaChi })`; `:188–196` bước 3 — CHỈ khi mã đúng + SĐT chưa là khách: `:189`
  `[xhMoi, dcMoi].find(x => x && x.loi)` → XUNG_HO_SAI / DIA_CHI_QUA_DAI (chưa tốn lượt); `:198–201` giữ lượt thử; `:203–219` giao dịch: chiếm mã → `taoKhach`
  (khi `!khach`) → đọc lại id → commit.
- `server/utils/khachMoi.js:10` `taoKhach` trả `{ khach } | { trung: true, khach } | { loi }` — trùng (quầy vừa tạo cùng SĐT) KHÔNG phải lỗi.
- `server/routes/kh/index.js:41` `hoSo` (danh sách trắng, hai cửa đăng nhập + PUT /toi dùng); `:97–108` xac-minh gọi `xacMinhMa(..., { ten, xungHo, diaChi })`;
  `:215` `router.use(xacThucKhach)`; `:224–240` GET /toi, `:236` trả `{ ...hoSo, qr, hang, so_du_vi, co_mat_khau, co_pin }`.
- `server/routes/kh/loi.js` có sẵn `YEU_CAU_KHONG_HOP_LE` 400 — không thêm mã lỗi mới.
- `server/nang_cap/chay.js` mỗi bước một giao dịch, khoá `pos_nang_cap.so`; mẫu bước tạo bảng: `044_am_thanh.js`; sổ chỉ-thêm có sẵn: `017_chuong_trinh.js:33`
  `pos_ngay_sinh_sua` (+ chỉ mục `:42`).
- `server/routes/backup.js:58` `BACKUP_TABLES`, `:119` `pos_ngay_sinh_sua` trong sao lưu; `:177–190` `BANG_KHONG_KHOI_PHUC` có `pos_ngay_sinh_sua` (`:185`);
  `:201` `chanTrangTien` → file có trang của bảng này có dòng → 400 trước mọi xoá / chèn (`:420`, `:452`).
- `server/utils/khoiPhuc.js:61–68` khôi phục = `DELETE FROM <bảng>` + chèn lại — vì vậy bảng sổ phải nằm trong `BANG_KHONG_KHOI_PHUC`.
- `server/utils/chuanHoaGio.js:28–44` chỉ đổi giờ các bảng liệt kê — bảng mới ghi giờ VN từ đầu, không cần thêm.
- `pos_customers.id` `INTEGER PRIMARY KEY AUTOINCREMENT` (`server/database.js:86`) → id không bao giờ dùng lại; dòng đồng ý của khách đã xoá không "rơi" sang khách mới.
- Bài cũ khoá đúng danh sách trường `/toi`: `cong_cu/thu_KH1.js:440` (E1, 11 trường), `cong_cu/thu_ANHMON2.js:213`. Hợp đồng: `HOP_DONG_API_KH.md:3` PHIEN_BAN 26,
  bảng cửa `:24–55`, "Đã hẹn" `:424`, máy đọc `:465`; `cong_cu/thu_HOPDONG_KH.js:272` `THAN` (thân mẫu từng cửa POST), `:287` `coDuong` (`null` vẫn tính là có trường).
- `kiem_tra_truoc_khi_giao.js:866`, `:873` `chayBaiThat(...)` — chỗ đăng ký bài thử máy chủ thật.

## 2. Thiết kế — phương án A / B, chọn
### P1. Bảng (A1) — `server/nang_cap/048_dong_y_chinh_sach.js` (~15 dòng)
- **A (chọn):** `pos_kh_dong_y (id INTEGER PRIMARY KEY AUTOINCREMENT, khach_id INTEGER NOT NULL, phien_ban INTEGER NOT NULL CHECK (phien_ban BETWEEN 1 AND 9999),
  luc TEXT NOT NULL, nguon TEXT NOT NULL CHECK (nguon IN ('dang_ky','dang_nhap','cua_dong_y')))` + `CREATE INDEX IF NOT EXISTS idx_kh_dong_y_khach ON pos_kh_dong_y(khach_id)`.
  KHÔNG khoá ngoại tới `pos_customers`: (i) khôi phục Excel `DELETE FROM pos_customers` sẽ bị khoá ngoại chặn; (ii) XOA-TK-1 giữ dòng đồng ý sau khi ẩn danh / xoá
  khách (chủ quán 02.12 ý 2). Không cột SĐT / tên. "Chỉ INSERT" khoá bằng phép quét code (P5).
- B: thêm trigger `BEFORE UPDATE / DELETE … RAISE(ABORT)` — khoá cứng ở CSDL. Không chọn: kho chưa dùng trigger chỗ nào; chặn luôn cả việc chủ quán xoá theo yêu
  cầu của khách (NĐ 356) sau này mà không qua bước nâng cấp; phép quét + `BANG_KHONG_KHOI_PHUC` đã phủ mọi đường ghi trong code. (+6 dòng nếu chủ quán muốn.)
### P2. Một hàm đọc + một hàm ghi (A2) — `server/utils/dongY.js` (~30 dòng)
- `chuanPhienBan(v)` → số khi `Number.isInteger(v) && 1 ≤ v ≤ 9999` (chuỗi "1", 1.5, null, {}, [], true → null). Hằng `PHIEN_BAN_TOI_DA = 9999` có tên.
- `docDongY(db, khachId)` → `SELECT MAX(phien_ban) … WHERE khach_id = ?` → số | null.
- `ghiDongY(db, khachId, phienBan, nguon)` → MỘT câu `INSERT INTO pos_kh_dong_y (khach_id, phien_ban, luc, nguon) SELECT ?, ?, ?, ? WHERE ? > COALESCE((SELECT MAX(phien_ban)
  FROM pos_kh_dong_y WHERE khach_id = ?), 0)`; `luc = getNow()`. `db` = module database hoặc `tx` (khuôn `taoKhach`). Hai lần gửi song song cùng số → câu thứ hai thấy MAX
  đã bằng → `changes 0` → một dòng (B3). Ba cửa gọi chung hàm này (xem Q1).
- B: ghi thẳng `INSERT … VALUES` rồi đọc lại để quyết — hai câu, có khe đua (hai dòng). Không chọn.
### P3. Đăng ký / đăng nhập bằng mã (B1) — `maKhach.js` (~8 dòng) + `routes/kh/index.js` (1 dòng)
- Cửa xac-minh truyền thêm `dongY: b.dong_y_chinh_sach` (không có khoá = `undefined`).
- `xacMinhMa`: `const dy = dongY === undefined ? undefined : (chuanPhienBan(dongY) ?? { loi: 'YEU_CAU_KHONG_HOP_LE' })`. Dòng `:189` đổi thành
  `[xhMoi, dcMoi, dy].find(...)` — CÙNG chỗ XUNG_HO_SAI: chỉ chạy khi mã đúng + SĐT chưa là khách, trước `CAN_TEN`, trước khi giữ lượt, trước giao dịch (không tạo
  khách, không tốn lượt). Thứ tự kiểm / đếm lượt khác KHÔNG đổi (Cấm).
- Trong giao dịch: khai `let laMoi = false` TRƯỚC khối `if (!khach)` (`t` là `const` trong khối `:209` — dùng `t?.trung` ở ngoài sẽ ReferenceError, soát kế hoạch bắt;
  bản đầu viết `!khach`, gọn lại sau soát vòng 1); trong khối: `laMoi = !t.trung`. Sau khi có `kh.id`, trước `commit`: `if (typeof dy === 'number') await ghiDongY(tx, kh.id, dy, laMoi ? 'dang_ky' : 'dang_nhap')`.
  Khách cũ gửi sai → `dy` là `{ loi }` nhưng không vào nhánh `:188` → bỏ qua, đăng nhập như thường (không lộ gì thêm: nhánh 400 chỉ người cầm mã đúng thấy, như XUNG_HO_SAI).
- Trả ra của xac-minh / mat-khau KHÔNG đổi (`hoSo` giữ nguyên — B2). Cửa `POST /dang-nhap/mat-khau` không nhận trường (phiếu chỉ nêu xac-minh).
- B: kiểm trường ở route trước khi gọi `xacMinhMa` — sai chỗ: lộ "SĐT này là khách" cho người không có mã, và chặn oan khách cũ gửi sai. Không chọn.
### P4. `GET /toi` (B2) + `POST /toi/dong-y` (B3) — `routes/kh/index.js` (~14 dòng)
- `/toi`: thêm `dong_y_phien_ban: await docDongY({ queryOne }, req.khach.id)` vào `khach`.
- `POST /toi/dong-y` (sau `router.use(xacThucKhach)`, khách = `req.khach.id`; thân chỉ đọc `phien_ban`): `chuanPhienBan` null → 400 `YEU_CAU_KHONG_HOP_LE`; còn lại
  `ghiDongY(..., 'cua_dong_y')` rồi trả `{ success: true, dong_y_phien_ban: <đọc lại MAX> }` (bằng / nhỏ hơn → không ghi, trả số đang lưu).
### P5. Sao lưu (C1) — `backup.js` (2 dòng), `khoiPhuc.js` KHÔNG đổi
- **A (chọn) — khuôn `pos_ngay_sinh_sua`:** thêm `{ name: 'pos_kh_dong_y', label: 'Sổ đồng ý chính sách App', key: 'id' }` vào `BACKUP_TABLES` + tên vào
  `BANG_KHONG_KHOI_PHUC`. Xuất / sao lưu tự động có bảng; khôi phục file có trang này mà có dòng → 400 `KHOI_PHUC_TRANG_TIEN_BI_CHAN` trước mọi xoá (không ghi đè, không
  xoá dòng đã có); trang trống → bỏ qua, không xoá bảng. D2c của `thu_SAOLUU2` tự xanh khi bảng có trong `BACKUP_TABLES`.
- B: cho khôi phục kiểu "chỉ thêm dòng chưa có" (sửa `khoiPhuc.js`) — thêm ~20 dòng một đường khôi phục mới; sổ bằng chứng không cần khôi phục từ file khi kho Turso
  còn. Không chọn.
### P6. Hợp đồng + thư (B4)
- `HOP_DONG_API_KH.md`: PHIEN_BAN 27 (TẠM — chat đánh lại khi gộp); dòng bảng xac-minh thêm `dong_y_chinh_sach?`; dòng `/toi` thêm `dong_y_phien_ban`; dòng mới
  `POST /toi/dong-y`; "Ghi chú v27"; nhật ký v27; JSON máy đọc (`phien_ban` 27, `/toi` thêm `khach.dong_y_phien_ban`, cửa mới `tra: ["dong_y_phien_ban"]`); "Đã hẹn" thêm
  `CHUA_DONG_Y` (bắt buộc đồng ý — CHƯA bật) + câu "xoá tài khoản giữ dòng đồng ý (chỉ id khách)". KHÔNG thêm `CHUA_DONG_Y` vào `ma_loi` (chưa trả ra được).
- `cong_cu/thu_HOPDONG_KH.js`: `THAN['POST /toi/dong-y'] = () => ({ phien_ban: 1 })` (+1 dòng; không có thân → 400 → bài đỏ) + ca chữ v27 theo khuôn ca v25
  (`thu_HOPDONG_KH.js:154–162`): bảng xac-minh có `dong_y_chinh_sach`, có "Ghi chú v27", "Đã hẹn" có `CHUA_DONG_Y` và câu "giữ dòng đồng ý", `CHUA_DONG_Y` KHÔNG ở `ma_loi`.
- `viec/DONG-Y-1/BAO_APPKH.md` ngắn (khuôn `viec/TOPPING-1/BAO_APPKH.md`).

**Ước lượng code chạy thật:** ~15 + ~30 + ~9 + ~15 + 2 ≈ 71 dòng (ngân sách ~120). Thử: `thu_DONGY1.js` ~330 dòng + sửa 3 bài cũ (~5 dòng) + 1 dòng đăng ký.

## 3. Bài thử `cong_cu/thu_DONGY1.js` — máy chủ thật + CSDL thử (khuôn `thu_KHACHAPP1.js`: chỉ thay `ketNoiKho`, kho file tạm), `--may-chu <thư mục server>` cho đột biến
| Ca | Nghiệm thu | Kiểm |
|---|---|---|
| T1a | A1 | bảng có đúng 5 cột, chỉ mục theo `khach_id`, không cột phone / name; CHECK chặn phien_ban 0 và nguon lạ (chèn tay → lỗi) |
| T1b | A1 | quét `server/**/*.js`: không câu `UPDATE pos_kh_dong_y` / `DELETE FROM pos_kh_dong_y` / `REPLACE INTO pos_kh_dong_y` / `INSERT OR REPLACE`; tên bảng chỉ xuất hiện ở `dongY.js`, bước 048, `backup.js` (vế này thay ca T1c dự kiến cho A2: `routes/kh/` + `maKhach.js` không tự viết SQL) |
| T2a | B1, D1 | SĐT mới + `dong_y_chinh_sach: 3` → 200, ĐÚNG 1 dòng `{khach_id, phien_ban 3, nguon 'dang_ky'}`, `luc` khớp `^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$` và lệch `getNow()` ≤ 5 s; `/toi` → 3 |
| T2b | B1, D2 (K5) | SĐT mới KHÔNG gửi trường → 200, tạo khách, 0 dòng, `/toi` → `null` |
| T2c | B1, D1 | SĐT mới, mã đúng, `"1"`, 0, 10000, 1.5, -1, null, {}, [], true → mỗi giá trị: 400 `YEU_CAU_KHONG_HOP_LE`, KHÔNG có khách, `so_lan_thu` của mã KHÔNG tăng, mã chưa `dung_luc`; rồi gửi lại cùng mã với số đúng → 200 (mã còn dùng được) |
| T2d | B1 | SĐT mới + số đúng nhưng thiếu tên → `CAN_TEN`, 0 dòng (không ghi khi chưa tạo khách) |
| T2e | B1 | SĐT mới, mã SAI + số sai kiểu → `MA_SAI` (không phải 400 mới — không lộ thứ tự kiểm cho người không có mã) |
| T2f | B1 | ngưỡng: 1 và 9999 qua (2 khách mới, mỗi khách 1 dòng); 0 / 10000 chặn (đã trong T2c) |
| T2g | B1 (cùng giao dịch) | bọc `beginTransaction` trong bài thử cho `commit` ném MỘT lần → xac-minh 500, KHÔNG có khách VÀ KHÔNG có dòng đồng ý (bản "ghi SAU commit" KHÔNG bị ca này bắt — T2i làm; sửa sau soát vòng 1–2) |
| T2h | B1 (cùng giao dịch, khách cũ) | như T2g với khách cũ gửi số: commit ném → mã chưa `dung_luc`, 0 dòng `dang_nhap` |
| T2i | B1 (cùng giao dịch — thêm sau soát vòng 1) | câu `INSERT INTO pos_kh_dong_y` TRONG giao dịch ném một lần → 500, KHÔNG có khách, mã chưa dùng, 0 dòng — bản ghi sau commit / ngoài `tx` tạo được khách → ĐỎ |
| T3a | B1 | khách cũ (đã có) + mã đúng + `5` → 200, thêm 1 dòng `dang_nhap` 5 |
| T3b | B1, D2 | khách cũ gửi sai kiểu (`"x"`, null) → vẫn 200 + token, 0 dòng mới |
| T3c | B1 | trường lạ khác trong thân (`abc: 1`) → bỏ qua như hôm nay |
| T3d | B1 | khách quầy tạo hộ (qua `POST /api/pos/customers` thật — màn tạo khách quầy; customers-v2 không có cửa tạo, chỉ gọi cùng `taoKhach` khi sửa địa chỉ / chiết khấu; sửa sau soát vòng 1) → `/toi` `null`; lần đầu đăng nhập App gửi số → dòng `dang_nhap` (không phải `dang_ky`) |
| T3e | B1 (thêm sau soát vòng 1) | khách tạo qua customers-v2 (`PUT /api/pos/v2/customers/:phone/address` cho SĐT mới — chacCoKhach) → `/toi` `null`, 0 dòng |
| T3f | B1 (thêm sau soát vòng 2) | quầy tạo CÙNG SĐT ngay lúc App mở giao dịch (taoKhach trả trùng) → 200, dòng `dang_nhap` (không phải `dang_ky`) |
| T4a | B3 | `/toi/dong-y` lớn hơn → ghi `cua_dong_y`, trả số mới; bằng → không thêm dòng, trả số cũ; nhỏ hơn → không ghi, trả số cũ |
| T4b | B3 | sai kiểu (`"2"`, 0, 10000, 1.5, null, thiếu) → 400 `YEU_CAU_KHONG_HOP_LE`, 0 dòng |
| T4c | B3 (2 người bấm) | 10 lần gửi SONG SONG cùng số → đúng 1 dòng |
| T4d | B3 | không token → 401 `KH_TOKEN_SAI`; token sai → 401 |
| T4e | B3 (A/B) | khách A gửi kèm `khach_id`/`sdt`/`phone` của B → dòng ghi cho A, B không có dòng; `/toi` của B không đổi |
| T4f | B2 (A/B đọc — thêm sau soát vòng 2) | A gọi `/toi?khach_id=<B>&id=<B>&sdt=<B>&phone=<B>` → số của A |
| T5a | B2 | `/toi` có `dong_y_phien_ban` = MAX; xac-minh / PUT /toi KHÔNG có trường này (hoSo không đổi; mat-khau dùng chung `hoSo` — phủ gián tiếp, VS-HOSO-CO-TRUONG) |
| T6a | C1 | `pos_kh_dong_y` trong `BACKUP_TABLES` và `BANG_KHONG_KHOI_PHUC`; xuất toàn bộ có trang; khôi phục file có trang này (có dòng) → 400, số dòng trong bảng không đổi |
| T7 | D2 (K5) | đăng nhập mã khách cũ không gửi trường; đăng nhập mật khẩu không đổi (đã phủ ở `thu_MATKHAU1` — chạy trong `npm test`) |
- D2 bài cũ chạy xanh (cả bộ `npm test`): `thu_KH1`, `thu_KHAPI2`, `thu_KHAPI3`, `thu_KHSDT1`, `thu_KHQUAY1/2`, `thu_MATKHAU1`, `thu_KHACHAPP1`, `thu_SAOLUU2`, `thu_HOPDONG_KH`.
  Bài phải SỬA: `thu_KH1` (E1 thêm `dong_y_phien_ban` — LUAT §6.7, vẫn so BẰNG), `thu_ANHMON2:213` (như trên), `thu_HOPDONG_KH` (thêm THAN), `thu_MATKHAU1`, `thu_KHACHAPP1`,
  `thu_SAOLUU2` chạy xanh. Ba bài sửa đều ĐỎ trên code gốc (gốc thiếu trường / thiếu cửa) → bài sửa thường (LUAT §6.8), có `SỐ CA`, KHÔNG vào `## Bài thử cũ sửa`.
- Đăng ký: `kiem_tra_truoc_khi_giao.js` thêm `chayBaiThat('cong_cu/thu_DONGY1.js')`.

## 4. Đột biến `viec/DONG-Y-1/dot_bien.py` (D3) — mỗi cái phải bị ít nhất một ca BẮT; đối chứng = bản chưa đột biến xanh
| Tên | Đưa lỗi gì vào | Ca bắt |
|---|---|---|
| BV-GHI-DANG-KY | xoá lời gọi `ghiDongY` trong `xacMinhMa` | T2a, T3a |
| VS-GHI-SAU-COMMIT | ghi bằng module database SAU `tx.commit()` (thay VS-NGOAI-GIAO-DICH — bản đó chỉ bị bắt vì kho thử khoá ghi 409, soát vòng 1) | T2i |
| BV-KIEM-KIEU | bỏ `dy` khỏi kiểm cùng chỗ XUNG_HO_SAI | T2c |
| VS-TRUNG-LA-MOI | `laMoi = true` khi taoKhach trả trùng (soát vòng 2) | T3f |
| VS-DOC-ROI-GHI | đọc MAX rồi mới INSERT (hai câu, có khe đua) | T4c (rào tất định) |
| VS-DOC-ROI-GHI-2 | cùng lỗi, câu đọc KHÁC (`ORDER BY phien_ban DESC LIMIT 1` qua `query`) — soát vòng 3: rào chỉ khớp `MAX(phien_ban)` thì SỐNG | T4c (rào giữ mọi câu đọc chạm sổ) |
| VS-TOI-ID-TU-QUERY | `/toi` đọc `req.query.khach_id` (soát vòng 2) | T4f |
| VS-HOSO-CO-TRUONG | thêm `dong_y_phien_ban` vào `hoSo` | T5a |
| VS-NHAN-CHUOI | `chuanPhienBan` dùng `Number(v)` | T2c, T4b |
| BV-CHAN-NHO-HON | bỏ `WHERE ? > COALESCE(...)` | T4a, T4c |
| VS-CHONG-GHI-DOI | đổi `>` thành `>=` | T4a (bằng), T4c |
| VS-KHACH-TU-THAN | `/toi/dong-y` lấy `req.body.khach_id ?? req.khach.id` | T4e |
| VS-KIEM-SAU-LUOT | dời kiểm `dy` xuống SAU câu giữ lượt | T2c (so_lan_thu tăng) |
| VS-UPDATE-BANG | thêm `UPDATE pos_kh_dong_y SET luc = ?` vào `dongY.js` | T1b |
| VS-DELETE-BANG | thêm `DELETE FROM pos_kh_dong_y` vào `dongY.js` | T1b |
| BV-TOI | bỏ `dong_y_phien_ban` khỏi `/toi` | T2a, T2b |
| BV-SAO-LUU-KHOI-PHUC | bỏ tên khỏi `BANG_KHONG_KHOI_PHUC` | T6a |
| BV-SAO-LUU-XUAT | bỏ dòng khỏi `BACKUP_TABLES` | T6a |
| VS-NGUON-DANG-KY | luôn ghi `'dang_ky'` | T3a, T3d |
Tổng 19 đột biến (bảng trên — ghi lại sau vòng sửa 4; 12 dòng ban đầu của kế hoạch đã duyệt nay là 19).
Mỗi đột biến chạy được từng tên, có đối chứng, bài sập ≠ BẮT (khuôn `viec/*/dot_bien.py` các việc trước).

## 4b. Kiểm cuối (D4)
`npm test` · `(không đụng client)` `node kiem_tra_truoc_khi_giao.js --day-du` · `/ra-soat` (≤ 3 vòng) · `/soat-bao-mat` (phiếu: có) · `node tu_chay/cong.js chay . 4ae8379^ HEAD viec/DONG-Y-1`
→ ghi vào `trang_thai.md`, dòng cuối `HEAD ĐÃ KIỂM: <SHA>`.

## 5. Đường song song (K4)
- Ba đường tạo / nhận khách App: xac-minh (sửa), mat-khau (không nhận trường — đúng phiếu), quầy tạo khách (không ghi — chủ quán ý 1): `POST /api/pos/customers` ca T3d, customers-v2 ca T3e; quầy tạo cùng SĐT lúc App đăng ký ca T3f.
- Mọi chỗ trả `khach` cho App: `hoSo` (3 cửa — KHÔNG đổi) và `/toi` (đổi) — T2a / T2b canh `/toi` có trường, T5a canh `hoSo` không có.
- Mọi đường ghi bảng: chỉ `ghiDongY` (T1b quét). Khôi phục Excel = đường xoá chung (`khoiPhuc.js:61`) → chặn bằng `BANG_KHONG_KHOI_PHUC` (T6a).
- Xoá / khôi phục khách (`donThu.js:42–58` dọn khách thử, `registrations.js:36` xoá khách trắng, khôi phục Excel `pos_customers`): dòng đồng ý ở lại MỒ CÔI theo
  `khach_id` — đúng ý chủ quán 02.12 (xoá tài khoản giữ dòng, chỉ id). id `AUTOINCREMENT`, không có câu đổi id / gộp khách (soát grep `UPDATE pos_customers SET id`: 0)
  → dòng không trỏ sang khách khác, TRỪ khi khôi phục `pos_customers` từ file của kho khác / sửa tay (khoiPhuc chèn lại `id` y như file — soát vòng 3, ghi Phát hiện). Không sửa các file đó (ngoài Phạm vi / không cần); ghi Phát hiện.
- Giờ: `getNow` ở một chỗ (`ghiDongY`), không `CURRENT_TIMESTAMP` (T2a dạng giờ).

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
App cũ đăng ký không gửi trường (T2b) · khách cũ đăng nhập mã không gửi trường (T7, `thu_MATKHAU1`) · khách cũ gửi sai kiểu vẫn vào (T3b) · khách quầy tạo hộ đăng nhập App
(T3d) · ngưỡng 1 / 9999 (T2f) · gửi lại cùng mã sau 400 vẫn dùng được (T2c) · khôi phục file KHÔNG có trang sổ đồng ý vẫn chạy (trang trống → bỏ qua; `thu_SAOLUU2` xanh).

## 7. Câu hỏi cho chủ quán (đề xuất của máy ở mỗi câu)
- **Q1 — khách cũ đăng nhập lại gửi CÙNG số bản đã đồng ý: có ghi thêm dòng không?** Phiếu B1 viết "đúng → ghi `dang_nhap`", còn B3 (cửa đồng ý) chỉ ghi khi số LỚN
  HƠN. **Đề xuất:** dùng chung luật "chỉ ghi khi lớn hơn số đang lưu" cho cả ba cửa (một hàm, một câu SQL): mỗi dòng = lần ĐẦU khách đồng ý bản đó — đủ chứng minh
  "bản số mấy, lúc nào", sổ không phình theo mỗi lần đăng nhập. Nếu bạn muốn lưu MỌI lần đăng nhập có tích đồng ý thì trả lời "Q1 ghi mọi lần" (đổi 1 dòng).
- **Q2 — khoá cứng ở CSDL (trigger cấm sửa / xoá) có cần không?** **Đề xuất: không** (phương án A mục P1) — đã khoá bằng phép quét code + chặn khôi phục; trigger sẽ
  chặn cả lần chủ quán cần xoá theo yêu cầu khách sau này.
