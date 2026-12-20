# DOISOAT-XULY-1 — kế hoạch (CHỜ DUYỆT)

## Tóm tắt bằng lời thường
Màn Đối soát có những dòng ĐỎ "tiền chuyển khoản về mà máy không tạo được đơn" (QR hết hạn rồi khách mới chuyển, khách sửa nội dung, …).
Chủ quán xử lý xong ngoài máy (trả lại tiền, nạp vào tài khoản khách…) nhưng dòng vẫn đỏ mãi. Việc này thêm nút **"Đã xử lý"** trên các dòng
đó: chọn cách đã xử lý + ghi chú + PIN chủ quán → dòng chuyển sang nhóm xám "ĐÃ XỬ LÝ — bởi … lúc … — …". Nút chỉ **ghi nhận**, không đụng
tiền, không sửa dòng tiền gốc. Có nút **"Mở lại"** (cũng PIN + ghi chú) khi đánh dấu nhầm. Kèm hai việc nhỏ: tách ô "điểm trừ" thành
"trừ do huỷ / hoàn đơn" và "trừ do đổi quà"; và đối soát ví một khách không còn đẻ ra ví 0đ cho khách chưa có ví (P25).

## 1. Code thật đã đọc (lượt này)
- `server/utils/doiSoat.js:413-416` (chú thích) + `:418-444` `phepTienVe` — đọc `pos_payos_su_kien` với `ket_qua IN ('chua_khop','khong_phien','vao_vi')`.
  Nguồn dòng: ba cổng (payOS / SePay / Tingee, `utils/congQr.js:20` `congCuaKhoa`) **và** dòng `tay:<phiên>` do `hoanTayHetHang`
  (`routes/thanh-toan.js:30-48`) ghi khi xác nhận tay mà hết hàng (`chua_khop` "HOÀN TIỀN TAY" — ĐỎ, hoặc `vao_vi`). ĐỎ khi `chua_khop` mà chưa
  xác nhận tay và không phải "hai cổng" / "tài khoản khác" (`:440`); `khong_phien` và `vao_vi` (tiền về muộn đã tự cộng ví) → CẦN XEM.
  Dòng "phiên ghi tiền vượt số khoản" (`:427-435`) là loại KHÁC (nghi cộng ví thừa), khoá theo phiên, không theo báo.
- `doiSoat.js:554-563` vòng D1/DEN/CK/XNT/DC: `xepDong` → `do | can_xem | cu`; `ket_qua` = ĐỎ khi `dem.do > 0` (`:596`).
- `doiSoat.js:175-176` ô điểm: `tru` = −Σ điểm âm (trừ `expire`) — gộp `redeem` (đổi quà, `utils/doiQua.js:145`) với `adjust` gắn đơn
  (huỷ / xoá đơn `routes/orders.js:2145-2158` `truDiemDon`; duyệt hoàn / đền bù / kết thúc gói `utils/diemThat.js:167`). Loại điểm hợp lệ
  theo I8 (`cong_cu/gia_lap/bat_bien.js:308-311`): earn, redeem, hoan_qua, adjust gắn đơn, quan_tang (+), expire của XOA-.
  Người đọc `diem.tru`: chỉ `DoiSoat.jsx:235` và `thu_DOISOAT1.js:570, :584` (F3 / F3c).
- `doiSoat.js:486` chú thích cũ "chủ quán chốt giữ floor(total/per)" — sai từ DIEM-THAT-1 (I8 tính theo tiền thật,
  `bat_bien.js:150`, `:223-225`; Phát hiện ở `viec/DIEM-THAT-1/trang_thai.md:144`). Đầu file `doiSoat.js:3` ghi "Hàm ghi duy nhất là `ghiMoi`".
- `cong_cu/thu_DOISOAT1.js:264` (A4) khoá: trong `doiSoat.js` không có chữ `reconcile`, INSERT/UPDATE/DELETE chỉ trong khối `<ghi-moi>`.
  `thu_DOISOAT1.js:737` (H2) khoá trần số câu SQL của một lượt Đối soát → **không được thêm câu**; trạng thái xử lý phải JOIN vào câu `ds` sẵn có.
  `thu_DOISOATNHANH.js:100-102` khoá danh sách bước — không đổi.
- `client/src/components/DoiSoat.jsx:96-109, 154-163` nút "Xác nhận tay → tạo đơn" trên dòng CK (quyền `xac_nhan_ck_tay`); `:235` dòng
  "Điểm: cộng · trừ" (chỉ ở kỳ tháng).
- `server/routes/reports.js:413-457` GET `/doi-soat`, POST `/doi-soat/ghi` (quyền `view_reports`, lỗi qua `loiDoiSoat`).
- `server/routes/wallets.js:232-268` `/adjust` = quyền `adjust_balance` + `kiemPinChuQuan` (`utils/pinChuQuan.js`) + `chinhVi`.
  `wallets.js:309-333` `reconcileWallet`: ví chưa có → `INSERT pos_wallets` (cả khi tổng sổ = 0) — đây là P25. `/:phone/reconcile`
  (`:338`) gọi thẳng; `/reconcile-all` (`:354`) chỉ lấy SĐT có dòng danh sách trắng nhưng vẫn qua cùng hàm; đếm "đã sửa" ở `:373` so CẢ BA cặp
  `balance_* / thuong_* / qua_*`.
- `server/routes/thanh-toan.js:128-147` `xac-nhan-tay` — tạo đơn cho phiên quầy có tiền về muộn; KHÔNG biết gì về "đã xử lý".
- `server/database.js:1072-1100` quyền mặc định: `adjust_balance` chỉ owner; `view_reports` owner + manager.
- Song song phải theo khi thêm bảng: `cong_cu/thu_SAOLUU2.js:87-110` (D2c: mọi bảng mới phải có trong `BACKUP_TABLES` của
  `routes/backup.js`), `backup.js:238-256` `BANG_KHONG_KHOI_PHUC` (sổ tiền không ghi đè bằng file cũ), `utils/xoaTaiKhoan.js:69-77`
  `CHU_TU_DO` (chữ tự do có thể chứa SĐT → ẩn danh khi khách xoá tài khoản). Bài băm / quét `sqlite_master` (XOATK1, KHOIPHUC1, SAOLUU2:70) tự
  thấy bảng mới.
- Bước nâng cấp cuối: `server/nang_cap/098_tang_tay.js` (phiếu: dùng số 100).

## 2. Phương án

### Phần 1 — nút "Đã xử lý" / "Mở lại" (NT1, NT2)
| | A (CHỌN) — bảng mới `pos_tien_ve_xu_ly` | B — dùng lại `pos_doi_soat_ghi` |
|---|---|---|
| Lưu | bước `100_tien_ve_xu_ly.js`: `id, su_kien_id, hanh_dong ('xu_ly'\|'mo_lai'), cach, ghi_chu, nguoi, luc` + chỉ mục `(su_kien_id, id)`. Chỉ THÊM dòng; trạng thái = dòng id lớn nhất của báo đó (khuôn `pos_kenh_chuyen`). | `loai='xu_ly_ck'`, nhét mã báo vào cột `ky` (vốn là ngày), cách xử lý vào `ghi_chu` |
| File | 1 bước nâng cấp + 1 module `server/utils/tienVeDaXuLy.js` + route trong `reports.js` | sửa `kiemTraGhi` / `ghiMoi` của `doiSoat.js` |
| Dòng | ~15 + ~55 + ~12 | ~35 |
| Rủi ro | thấp; cột rõ nghĩa | cột `ky` hai nghĩa; `soKet` / `donThu.js:224` / A4 cùng đọc bảng này; `kiemTraGhi` phình nhánh |
Chọn **A** dù nhiều hơn ~45 dòng: dữ liệu tiền rõ nghĩa (tiêu chí 7 "dễ sửa"), không đụng sổ két, và `doiSoat.js` (636 dòng, quá ~500)
không phình thêm phần ghi — A4 cũng bắt buộc phần ghi nằm ngoài file đó.

Chi tiết A:
- **Cửa:** `POST /api/pos/reports/doi-soat/xu-ly` `{ su_kien_id, hanh_dong: 'xu_ly'|'mo_lai', cach, ghi_chu, pin }`, `authenticate` +
  `checkPermission('adjust_balance')` + PIN chủ quán (`kiemPinChuQuan`, kiểm SAU phần kiểm dữ liệu như `/adjust`). Trả 201 `{ success, data: { id } }`.
- **Kiểm (MỘT hàm `kiemXuLy`):** `su_kien_id` số nguyên dương; `hanh_dong` đúng hai giá trị; `cach` ∈ {`hoan_ngoai_may` "Đã hoàn cho khách
  ngoài máy", `da_nap_tk` "Đã nạp vào tài khoản khách", `da_tao_don_tay` "Đã tạo đơn tay", `khac` "Khác"} — chỉ khi `xu_ly`; ghi chú
  ≥ 3 ký tự sau khi cắt trắng (cùng mức `CAN_LY_DO` của `/adjust`), cắt ở 200. Danh sách cách ở MỘT chỗ (máy chủ), trả kèm kết quả Đối soát
  (`kq.cach_xu_ly`) để màn không chép lại.
- **Ghi = MỘT câu có điều kiện (chặn đua, LUAT §5):** `INSERT … SELECT … FROM pos_payos_su_kien s WHERE s.id = ? AND s.ket_qua IN
  ('chua_khop','khong_phien','vao_vi') AND COALESCE((dòng mới nhất của báo).hanh_dong, 'mo_lai') = <'mo_lai' khi xu_ly | 'xu_ly' khi mo_lai>`;
  `changes = 0` → đọc lại để trả 404 `TIEN_VE_KHONG_CO` hoặc 409 `TIEN_VE_DA_XU_LY` / `TIEN_VE_CHUA_XU_LY`. Hai người cùng bấm → một dòng.
  Không câu nào đụng `pos_payos_su_kien`, `pos_wallets`, `pos_balance_transactions`, `pos_orders`.
- **Đối soát đọc (không thêm câu):** câu `ds` của `phepTienVe` thêm `LEFT JOIN pos_tien_ve_xu_ly x ON x.id = (SELECT MAX(id) … WHERE su_kien_id = s.id)`.
  Mỗi dòng CK (cả dòng `tay:`) gắn `su_kien` (mã báo — cho nút). Mới nhất = `xu_ly` → dòng vào nhóm MỚI `da_xu_ly` (không tính vào `do`,
  `ket_qua` không đỏ vì nó) kèm `xu_ly: { cach, cach_ten, ghi_chu, nguoi, luc }`, bỏ `xac_nhan_tay`. Mới nhất = `mo_lai` → về đúng nhóm cũ, mô tả
  nối "— mở lại bởi … lúc …: …". `so_luong.da_xu_ly` đếm riêng. Dòng giữ ngày của báo → cùng kỳ ngày / tuần / tháng.
- **Màn `DoiSoat.jsx`:** nhóm thứ tư "ĐÃ XỬ LÝ" (màu phụ, xám). Dòng CK có `su_kien` và người có `adjust_balance` → nút "Đã xử lý" mở một
  hàng nhỏ ngay dưới dòng: chọn cách · ô ghi chú · ô PIN · "Ghi". Dòng đã xử lý → chữ "Đã xử lý bởi … lúc … — <cách> — <ghi chú>" + nút
  "Mở lại" (ghi chú + PIN). Không có `adjust_balance` → không nút. Khoá bấm đúp bằng `dangGhi` như các nút ghi sẵn có.
  (Cách ngắn hơn đã xét: ba `window.prompt` nối nhau như `xacNhanTay` — tiết kiệm ~20 dòng nhưng PIN hiện chữ rõ trên màn → không chọn.)
- **Sửa chú thích:** `doiSoat.js:3` (thêm: đánh dấu đã xử lý ghi ở `tienVeDaXuLy.js`), `:413-416` (dòng CK có nút Đã xử lý), `DoiSoat.jsx:1-5`.
- **Cố ý KHÔNG đổi:**
  - `soHoaDonNgay` (`doiSoat.js:456-464`) vẫn ghi "có tiền về, xem mục CK" — câu đó chỉ trỏ sang mục CK, vẫn đúng sau khi đánh dấu.
  - `donApp.js:441, 443, 610` (App KH đọc dòng báo) nằm sau `/api/kh` — phiếu Cấm đổi; đánh dấu ở quầy không đổi gì bên App.

### Phần 2 — "Đã nạp vào tài khoản khách" không cộng lần hai (NT2)
- A (CHỌN): nút CHỈ ghi nhận cho mọi cách, kể cả `da_nap_tk` — không có lệnh ghi ví nào trong đường này (bài thử kiểm số dư + sổ ví không đổi).
  Khi tiền CHƯA vào ví mà chủ quán muốn nạp: dùng màn **Nạp tiền có sẵn** (`POST /wallets/topup`, chọn "Chuyển khoản") rồi đánh dấu
  "Đã nạp" — Q2. 0 dòng mới.
- B: thêm nút "Nạp vào ví" gọi `chinhVi` / `ghiVi` từ màn Đối soát. ~40 dòng + ca thử tiền + đột biến; dễ cộng hai lần với dòng `vao_vi`.
  Không chọn: phiếu chỉ cho làm nếu "thấy cần"; đường Nạp tiền sẵn có đủ.

### Phần 3 — tách ô điểm trừ (NT3)
- A (CHỌN): cùng câu `diem` (`doiSoat.js:175`) thêm `tru_doi_qua` = −Σ điểm âm loại `redeem`; `tru_huy = tru − tru_doi_qua` (tổng không đổi
  theo cách dựng); giữ `tru` cho bài cũ F3/F3c. Màn tháng hiện hai dòng: "trừ do huỷ / hoàn đơn" và "trừ do đổi quà". ~4 dòng máy chủ + ~2 màn.
- B: thêm cột theo từng loại (`adjust`, `redeem`, khác) — ba con số, nhiều hơn phiếu cần. Không chọn.
- Sửa chú thích cũ `doiSoat.js:486` → "I8 đã tính điểm theo tiền thật (DIEM-THAT-1)".

### Phần 4 — P25 (NT4)
- A (CHỌN): trong `reconcileWallet` (MỘT hàm cho cả `/:phone/reconcile` và `/reconcile-all`): ví chưa có VÀ tổng sổ / thưởng / quà đều 0 → KHÔNG
  INSERT, trả `balance_before / thuong_before / qua_before` = null VÀ `balance_after / thuong_after / qua_after` = null (cả ba cặp bằng nhau →
  `wallets.js:373` không đếm là "đã sửa"; soát kế hoạch bắt: chỉ null `balance_after` thì vẫn bị đếm). Ví có → y như cũ. Ví chưa có mà sổ ≠ 0 →
  vẫn tạo như cũ (Q4). ~5 dòng; giữ nguyên các mẫu mà E10 / E12 của bộ kiểm soi (`UPDATE pos_wallets SET balance = ?`, `SUM(amount)…DK_LOAI_VI`).
- B: chặn ở route (đọc ví trước khi gọi) — hai chỗ gọi, lệch nhau (K4). Không chọn.

### Song song phải theo (K4)
- Bảng mới → `backup.js` `BACKUP_TABLES` (SAOLUU2 D2c sẽ đỏ nếu thiếu) + `BANG_KHONG_KHOI_PHUC` (file cũ xoá dấu "đã xử lý" → dòng đỏ lại,
  hoặc ngược lại làm sống dấu đã mở lại); `xoaTaiKhoan.js` `CHU_TU_DO`: `pos_tien_ve_xu_ly: ['ghi_chu']`.
- `lechToanSo` (khôi phục) chỉ chạy bất biến, không chạy CK (`doiSoat.js:521-532`) → không đổi.
- Cửa tạo đơn tay `thanh-toan.js` xac-nhan-tay: đánh dấu "đã hoàn ngoài máy" rồi người khác "xác nhận tay" → đơn cho khoản đã trả lại. Màn
  ẩn nút; chặn ở máy chủ là Q3.
- Mọi nguồn dòng CK (payOS / SePay / Tingee / `tay:`) đi chung `pos_payos_su_kien` + `phepTienVe` → một chỗ sửa phủ cả bốn; bài thử có ca từng nguồn.

### Luồng hợp lệ PHẢI KHÔNG bị chặn (K5)
1. Đối soát ngày / tuần / tháng khi bảng xử lý RỖNG → số, nhóm, `ket_qua` y như trước (băm `tien` + danh sách dòng trước / sau bước nâng cấp).
2. "Xác nhận tay → tạo đơn" trên dòng CHƯA xử lý vẫn chạy (bài CKNOIDUNG1 C4h giữ xanh + ca riêng).
3. Mở lại rồi đánh dấu lại được (xu_ly → mo_lai → xu_ly).
4. Đánh dấu dòng CẦN XEM (`vao_vi`, `khong_phien`) được, không chỉ dòng đỏ.
5. Ghi két / sao kê (`/doi-soat/ghi`) không đổi.
6. `/wallets/:phone/reconcile` cho khách có ví lệch → sửa như cũ; khách có ví đúng → không đổi (P21 [C] giữ xanh).

## 3. Ca thử — bài mới `cong_cu/thu_DOISOATXULY1.js` (khuôn kho tạm libsql của `thu_TIENKHOA2.js`), ánh xạ Nghiệm thu
| NT | Ca | Kiểm |
|---|---|---|
| 1 | A1 phiên QR quầy, tiền SePay về sau hết hạn (qua webhook thật, khuôn `thu_SEPAY1`) → Đối soát ngày: dòng CK ở `do`, có `su_kien` | nhóm + `ket_qua` ĐỎ |
| 1 | A2 đánh dấu `hoan_ngoai_may` đúng PIN + ghi chú → 201; dòng vào `da_xu_ly` với người / lúc / cách / ghi chú; `ket_qua` XANH; bảng xử lý đúng 1 dòng | |
| 1 | A3 tiền gốc còn nguyên: băm `pos_payos_su_kien`, `pos_phien_thanh_toan`, `pos_orders`, `pos_wallets`, `pos_balance_transactions` trước = sau | |
| 1 | A4 sai PIN → 400 `PIN_CHU_QUAN_SAI`; thiếu ghi chú / ghi chú "  ab " → 400 `CAN_LY_DO`; cách lạ → 400 `TIEN_VE_CACH_SAI`; nhân viên (staff) và quản lý (không `adjust_balance`) → 403 — mỗi ca: 0 dòng mới, PIN đúng sau đó vẫn ghi được | so đúng `code` + dấu vết |
| 1 | A5 bấm hai lần → lần hai 409 `TIEN_VE_DA_XU_LY`, 1 dòng; **hai người cùng bấm** (Promise.all) → đúng một 201 + một 409, 1 dòng | |
| 1 | A6 mở lại (PIN + ghi chú) → dòng về `do`, mô tả có "mở lại bởi"; bảng có 2 dòng (xu_ly, mo_lai); mở lại khi chưa xử lý → 409 `TIEN_VE_CHUA_XU_LY`; mở lại sai PIN / thiếu ghi chú / nhân viên → chặn, 0 dòng; đánh dấu lại được | |
| 1 | A7 mã báo không phải dòng CK (`ket_qua='khop'`) hoặc không tồn tại → 404 `TIEN_VE_KHONG_CO`, 0 dòng | |
| 1 | A8 mọi nguồn: payOS `chua_khop`, Tingee `chua_khop` + `khong_phien` (CẦN XEM), dòng `tay:<phiên>` "HOÀN TIỀN TAY" — mỗi dòng có `su_kien`, đánh dấu được → vào `da_xu_ly` | mọi cổng |
| 1 | A9 dòng "phiên ghi tiền vượt" KHÔNG có `su_kien` (không nút) | phạm vi nút |
| 1 | A10 dòng đã xử lý không còn `xac_nhan_tay`; dòng chưa xử lý vẫn có (K5) | |
| 1 | A11 màn `DoiSoat.jsx`: nhóm `da_xu_ly` có trong danh sách nhóm; chữ "Đã xử lý bởi"; nút chỉ khi `hasPermission('adjust_balance')`; ô PIN `type="password"` (dò mã nguồn + đột biến nhánh vẽ) | NT1 màn |
| 2 | B1 khách có dòng `vao_vi` (máy đã tự cộng ví) → đánh dấu `da_nap_tk` → số dư ví + số dòng sổ ví không đổi | NT2 |
| 3 | C1 tháng: huỷ đơn có điểm (5 điểm `adjust` gắn đơn) + đổi quà 20 (`redeem`) → `tru_huy` 5, `tru_doi_qua` 20, `tru` 25 (số tính tay) | NT3 |
| 3 | C2 màn `DoiSoat.jsx` vẽ hai dòng "trừ do huỷ / hoàn đơn" và "trừ do đổi quà" (dò mã nguồn + đột biến nhánh vẽ) | |
| 3 | C3 chú thích `doiSoat.js` không còn "giữ floor(total/per)" | |
| 4 | D1 khách chỉ có nợ (dòng `debt_payment`) → `POST /wallets/:sdt/reconcile` → 200, không có dòng `pos_wallets`; khách chưa có gì → cũng không | NT4 |
| 4 | D2 `/reconcile-all` với khách sổ = 0 không ví → không tạo; `fixed` KHÔNG đếm khách đó (ca thiết kế để đỏ nếu chỉ null một cặp) | |
| 4 | D3 (K5) khách có ví lệch → reconcile sửa về tổng sổ như cũ; khách không ví mà sổ ≠ 0 → vẫn tạo ví đúng số (theo Q4) | |
| 5 | E1 ngày / tuần / tháng chứa ngày báo: cùng một dòng, cùng nhóm (`do` trước, `da_xu_ly` sau) ở CẢ BA kỳ; `tien` (tiền mặt, CK, ví, điểm) giống hệt trước / sau đánh dấu | NT5 |
| 5 | E2 bài cũ giữ xanh: `npm test` (DOISOAT1, DOISOATNHANH, P3, SEPAY1, TINGEE1, CKNOIDUNG1, P21, SAOLUU2, XOATK1, KHOIPHUC1…) | |

Đăng ký bài ở `kiem_tra_truoc_khi_giao.js` (`chayBaiThat`). Bài phải ĐỎ trên code gốc (chưa có cửa → 404, chưa có `tru_doi_qua`, reconcile tạo ví).

## 4. Đột biến (`viec/DOISOAT-XULY-1/dot_bien.py`, có đối chứng, chạy từng tên)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| nhóm `da_xu_ly` | `BV-XL-NHOM` (bỏ chuyển nhóm) | A2, E1 |
| kỳ tuần / tháng | `VS-XL-KYNGAY` (chỉ chuyển nhóm khi `kieu === 'ngay'`) | E1 |
| PIN | `BV-XL-PIN` (bỏ `kiemPinChuQuan`) | A4, A6 |
| quyền | `VS-XL-QUYEN` (`view_reports` thay `adjust_balance`) | A4 (quản lý) |
| ghi chú | `VS-XL-GHICHU` (không cắt trắng: "  ab " lọt) | A4 |
| cách | `VS-XL-CACH` (nhận mọi cách) | A4 |
| chặn hai lần | `BV-XL-HAILAN` (bỏ điều kiện "chưa xử lý" trong câu ghi) | A5 |
| dòng mới nhất | `VS-XL-MOINHAT` (`MIN(id)` thay `MAX(id)`) | A6 |
| loại báo | `VS-XL-LOAIBAO` (bỏ `ket_qua IN (…)`) | A7 |
| nút trên dòng vượt | `VS-XL-VUOT` (gắn `su_kien` cho cả dòng "ghi tiền vượt") | A9 |
| ẩn xác nhận tay | `BV-XL-XNTMAN` (giữ `xac_nhan_tay` trên dòng đã xử lý) | A10 |
| tiền gốc | `VS-XL-SUAGOC` (ghi thêm `UPDATE pos_payos_su_kien SET ket_qua='khop'`) | A3 |
| màn | `BV-XL-MAN` (bỏ nhóm `da_xu_ly` khỏi danh sách nhóm) | A11 |
| tách điểm | `BV-DIEM-TACH` (`tru_doi_qua` = 0) · `VS-DIEM-TACH` (lọc `adjust` thay `redeem`) | C1 |
| màn điểm | `BV-DIEM-MAN` (bỏ dòng vẽ) | C2 |
| P25 | `BV-P25` (bỏ điều kiện) · `VS-P25-DEM` (chỉ null `balance_after`) · `VS-P25` (không tạo ví cả khi sổ ≠ 0) | D1 · D2 · D3 |
| (Q3 nếu duyệt) | `BV-XL-XNT` (bỏ chặn xác nhận tay ở máy chủ) | ca Q3 |

## 5. Phạm vi file (đều trong `## Phạm vi`)
`server/nang_cap/100_tien_ve_xu_ly.js` (mới) · `server/utils/tienVeDaXuLy.js` (mới) · `server/routes/reports.js` · `server/utils/doiSoat.js` ·
`server/routes/wallets.js` · `server/routes/backup.js` · `server/utils/xoaTaiKhoan.js` · (Q3) `server/routes/thanh-toan.js` ·
`client/src/components/DoiSoat.jsx` + `client/dist/**` (build) · `cong_cu/thu_DOISOATXULY1.js` (mới) · `kiem_tra_truoc_khi_giao.js` (đăng ký bài) ·
`viec/DOISOAT-XULY-1/**`. Không đụng `/api/kh`, không sửa dòng tiền gốc, không đổi cách tính tổng tiền.

## 6. Ngân sách
Máy chủ ~95 (+6 nếu Q3) · màn ~45 · bài thử ~300 · đột biến ~55 → ~500 dòng (phiếu ~600).

## 7. Câu hỏi cho chủ quán (đề xuất của máy in đậm — chỉ cần xác nhận)
- **Q1 — ai bấm được "Đã xử lý" / "Mở lại"?** Đề xuất: **quyền "Chỉnh số dư" (`adjust_balance`, mặc định chỉ chủ quán) + PIN chủ quán**, giống
  "Chỉnh ví". Quản lý / nhân viên không thấy nút, gọi thẳng máy chủ bị 403.
- **Q2 — có cần nút "Nạp vào ví" ngay trên Đối soát không?** Đề xuất: **không**. Nút chỉ ghi nhận. Muốn nạp khoản tiền về vào tài khoản khách thì
  dùng màn Nạp tiền sẵn có, chọn "Chuyển khoản" (khoản nạp vào đúng sổ chuyển khoản, khớp sao kê), rồi đánh dấu "Đã nạp vào tài khoản khách".
- **Q3 — dòng đã đánh dấu xử lý thì máy chủ có chặn "Xác nhận tay → tạo đơn" cho phiên đó không?** Đề xuất: **có** — trả 409 `TIEN_VE_DA_XU_LY`
  (vd đã trả lại tiền cho khách mà người khác lại tạo đơn → quán mất món). Muốn tạo đơn thì "Mở lại" trước. ~6 dòng ở `thanh-toan.js`.
  Ngoài Nghiệm thu của phiếu → chỉ làm khi chủ quán đồng ý.
- **Q4 — P25: khách CHƯA có ví mà sổ ví có số khác 0** (dữ liệu lệch thật) — đối soát có tạo ví đúng số như hôm nay không? Đề xuất: **giữ tạo**
  (đó là sửa lệch thật); chỉ bỏ tạo ví 0đ như phiếu ghi.
- **Q5 — dòng ĐỎ "phiên ghi tiền vượt số khoản thật"** (nghi cộng ví thừa, khoá theo phiên) không có nút ở việc này. Đề xuất: **để nguyên** — dòng
  đó cần kiểm ví khách, không phải "tiền về không tạo đơn".

## 8. Phát hiện (không sửa ở việc này)
- `congCuaKhoa` (`utils/congQr.js:20`) xếp khoá `tay:<phiên>` vào "payOS" → dòng CK "HOÀN TIỀN TAY" hiện "payOS mã …" dù không phải báo của payOS.
  Chỉ là chữ hiển thị; sửa thì đụng `congQr.js` (dùng ở cổng thanh toán) — để việc sau.
- Số dòng trong sổ việc đã trôi: "doiSoat.js ~118" (ô điểm) nay là `:175`; "~257" (chú thích D2) nay là `:486`.

## 9. Soát kế hoạch (agent chỉ đọc, 18.12)
Đã sửa theo soát: (1) P25 null cả ba cặp `*_after` (bản đầu chỉ null `balance_after` → `wallets.js:373` vẫn đếm "đã sửa"); (2) thêm nguồn dòng
`tay:<phiên>` + ca payOS (A8); (3) thêm ca màn (A11), ẩn xác nhận tay (A10), mở lại sai PIN / thiếu ghi chú / nhân viên (A6); (4) thêm đột biến
cho kỳ tuần / tháng (`VS-XL-KYNGAY`) và dòng vượt (`VS-XL-VUOT`); (5) ghi rõ hai chỗ cố ý không đổi (`soHoaDonNgay`, `donApp.js` sau `/api/kh`).
Không theo: bỏ `kq.cach_xu_ly` (giữ để danh sách cách có MỘT nguồn), dùng `window.prompt` (PIN hiện chữ rõ).
