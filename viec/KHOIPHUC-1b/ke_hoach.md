# KHOIPHUC-1b — kế hoạch (CHỜ DUYỆT)

## 0. Nói gọn cho chủ quán
Việc này làm ba thứ. (1) Lúc khôi phục sổ tiền vào máy trống, máy hôm nay chỉ tự kiểm các "bất biến" (I1–I22); màn Đối soát còn xếp ĐỎ thêm
vài nhóm khác (D1 mã bill nhận trùng, CK tiền về không thành đơn…). Mình đưa danh sách nhóm đó về MỘT chỗ cho cả màn Đối soát lẫn khôi phục — tệp nào
làm màn Đối soát đỏ thì khôi phục bị chặn. (2) Bài diễn tập MỚI (máy A bán thật → tệp → máy B trống → khôi phục) có thêm đơn sàn, hoàn tiền mặt / chuyển
khoản, mã bill nhập qua App, đơn App, quán tặng, hệ số điểm, Giờ vàng — và so màn Đối soát hai máy bằng nhau; bài diễn tập cũ giữ nguyên. (3) Khách xoá
tài khoản SAU giờ sao lưu: lần xoá đó chỉ nằm trên Turso đã hỏng, nên máy không chặn được — ghi rõ cách xử lý trong hướng dẫn 5 bước. Đọc code còn thấy
một lỗ gần đó (mã khách bị cấp lại cho người khác) — bạn quyết có vá trong việc này không. **Bạn cần trả lời 3 câu ở mục 8 (mỗi câu có đề xuất).**

## 1. Code đã đọc (lượt này, HEAD `ae7f058`)
| Chỗ | Điều rút ra |
|---|---|
| `server/utils/doiSoat.js:521-532` `lechToanSo` | kiểm sổ của khôi phục: CHỈ lặp `BAT_BIEN` (trừ `BO_QUA`) → `phanLoai` → `xepDong(…, null)` |
| `server/utils/doiSoat.js:534-563` `chayLuot` | màn Đối soát: cùng vòng `BAT_BIEN` **cộng** vòng `[['D1', phepD1], ['DEN', phepDenLe], ['CK', phepTienVe], ['XNT', phepXacNhanTay], ['DC', phepSuaTay]]` (danh sách viết thẳng trong thân hàm, dòng 554) |
| `server/utils/doiSoat.js:567-572` | ngày: `SO` "số trống không lý do" → ĐỎ (chỉ kỳ ngày, đọc `soHoaDonNgay`) |
| `server/utils/doiSoat.js:573-578` | ngày: `KET` két đếm tay ≠ sổ → ĐỎ |
| `server/utils/doiSoat.js:580-595` | tuần: `SAN` tiền sàn chuyển về ≠ dự kiến → ĐỎ |
| `server/utils/doiSoat.js:390-401` `phepD1` | ĐỎ (cần xem chỉ khi cài đặt cho nhận điểm nhiều lần); `AP_DUNG_TU.D1 = 2026-10-17` → dòng cũ là LỆCH CŨ |
| `server/utils/doiSoat.js:418-446` `phepTienVe` | CK: tiền về chưa khớp / ghi tiền vượt khoản thật → ĐỎ; không phiên / hai cổng / tài khoản khác / vào ví → CẦN XEM |
| `server/utils/doiSoat.js:406, 467, 476` | DEN, XNT, DC luôn CẦN XEM (không bao giờ ĐỎ) |
| `server/utils/doiSoat.js:476-485` `phepSuaTay` | `Promise.all` hai câu — trong giao dịch khôi phục nên chạy tuần tự (kế hoạch KHOIPHUC-1 §11.8) |
| `server/routes/thanh-toan.js:128` | dòng CK ĐỎ chỉ "gỡ" được bằng xác nhận tay (phiên quầy chờ, đúng số) — dòng lệch số tiền ĐỎ mãi |
| `server/utils/khoiPhuc.js:56-60` `kiemSo` | gọi `lechToanSo(tx.query)`; ĐỎ → ném → rollback |
| `server/routes/backup.js:620-660` | `sauKhi` chế độ sổ tiền: `chayLaiAnDanh` → `kiemSo` → nhật ký; trả `so_sach` |
| `server/routes/backup.js:161` | `pos_hoan_tien` xuất với `boCot: ['anh']` — **ảnh biên lai KHÔNG nằm trong sao lưu** (cột anh_kieu / anh_nguoi / anh_luc thì có) |
| `server/hoan/duLieu.js:57, 166-172` | `co_anh` = `anh IS NOT NULL`; gắn ảnh `WHERE anh IS NULL` → sau khôi phục khoản còn, ảnh mất, gắn lại được |
| `server/utils/xoaTaiKhoan.js:278-313` | `thieuTrangKhach` (gọi `backup.js:603`, NGOÀI giao dịch) đọc nhật ký xoá của CHÍNH máy B — máy trống thì rỗng, không chặn; `chayLaiAnDanh` (TRONG giao dịch, `tx`) đọc nhật ký vừa chép từ TỆP (lần xoá trước giờ sao lưu) |
| `server/routes/backup.js:329-331` | trang `pos_users` LUÔN bỏ (`NHAN_VIEN_KHONG_KHOI_PHUC`) — mã nhân viên trên B là của B, khôi phục không đổi |
| `server/routes/auth.js:20`, `server/nd/xacThuc.js:32, 53-54` | vé quầy mang mã nhân viên; vé `/api/nd` mang `{ nd: id }` và chỉ kiểm `is_active` (không `pv`) |
| `server/routes/kh/index.js:615`, `grep pos_xoa_tai_khoan server` | lần xoá chỉ ghi vào Turso — không gửi đi đâu khác ⇒ xoá SAU giờ sao lưu không có nguồn nào trên máy B |
| `server/middleware/khachAuth.js:3, 24-29` | token App mang `{ id, pv }`, `pv` phải bằng `phien_so` của khách |
| `server/database.js:103-104` | `pos_customers.id` là `AUTOINCREMENT` — chép dòng có mã sẵn ⇒ máy B cấp mã khách kế tiếp sau mã lớn nhất của TỆP |
| `cong_cu/thu_KHOIPHUC1_dien_tap.js` | 4 lượt giả lập A → B; lượt 1 có làm tròn, làm lại, gift, đơn App + chuyến giao CHÈN SQL; ghi CHƯA KIỂM đơn sàn |
| `cong_cu/gia_lap/chay.js:177-273` | máy A = `index.js` THẬT (có `/api/kh`) ⇒ đơn App, nhập mã bill qua App làm được bằng route thật (`kyTokenKhach`, như `thu_DIEMHESO2.js:240-290`) |
| `server/kenh/duong.js:97, 158, 243` | bật kênh (chủ quán + PIN), `POST /kenh/don`, `POST /kenh/doi-soat` — khuôn `thu_KENH1b.js:150-160, 334` |
| `cong_cu/thu_HOANTIEN2.js:117-126, 276` | hoàn: `POST /hoan` → `POST /viec/yeu-cau/:id/duyet` (tiền mặt / CK) → `POST /hoan/:id/anh` |
| `cong_cu/thu_TANGTAY1.js:116-118` | quán tặng: `POST /viec/yeu-cau` loại `tang_tay` → duyệt chủ quán + PIN |
| `cong_cu/thu_GIOVANG1.js:150-155, 194` | Giờ vàng từng món: cài `flash_*` + `flash_mon_gia` (qua `PUT /settings`) rồi bán |
| `server/nang_cap/` (095, 097, 098 có; không có bước DONVI) | DONVI-1a (hộ kinh doanh) **chưa gộp** → không diễn tập, ghi CHƯA KIỂM |

## 2. Thiết kế — phương án chọn
### 2a. Nghiệm thu 2 — MỘT danh sách nhóm cho màn Đối soát và kiểm sổ khôi phục
| | A (chọn — theo soát kế hoạch) | B | C |
|---|---|---|---|
| Cách | Đưa danh sách `[['D1', phepD1], ['DEN', …], ['CK', …], ['XNT', …], ['DC', …]]` lên hằng cấp module `PHEP_THEM` + một hàm nhỏ `chayPhepThem(q, xep, them)` chạy vòng đó; `chayLuot` gọi nó (bọc `buoc` + `bangBB` như hôm nay), `lechToanSo` gọi nó sau vòng bất biến | gộp cả vòng `BAT_BIEN` lẫn vòng phép thêm thành một `quetPhep` | `lechToanSo` tự lặp `[['D1', phepD1], …]` |
| Dòng | ~+12 / −8 | ~+18 / −14 | ~+8 |
| Rủi ro | thấp — vòng bất biến của màn (có `buoc`, `bangBB`, `RUT_GON`, `KHOA`) không đụng | đổi thân `chayLuot` nhiều hơn, không thêm gì cho nghiệm thu | **chép danh sách** — phiếu cấm |
Vòng `BAT_BIEN` đã dùng chung một nguồn (`batBien()` + `BO_QUA`, cả hai nơi lặp `Object.keys`) — không cần gộp. Thêm: `phepSuaTay` chạy hai câu **tuần tự**
(`doiSoat.js:477` — chỗ `Promise.all` DUY NHẤT chạy trong giao dịch khôi phục; bốn chỗ còn lại 144, 171, 276, 583 chỉ ở màn / báo cáo).
Nhóm theo kỳ (SO / KET / SAN) → **Q1**. Nếu Q1 = b (đề xuất): thêm `phepSoTrong(q)` (đọc `pos_so_hoa_don` không phiên, không đơn — mọi ngày, `ngay` = ngày
của số) vào `PHEP_THEM` và BỎ khối `SO` riêng của kỳ ngày (`doiSoat.js:567-572`) — `xepDong` lọc theo kỳ như mọi phép khác ⇒ một nguồn; KET, SAN giữ ở màn,
không vào khôi phục. **Đây là đổi hành vi màn mà phiếu không đòi:** Đối soát tuần / tháng sẽ hiện thêm dòng SO đỏ (hôm nay chỉ kỳ ngày).

### 2b. Nghiệm thu 3 — khách xoá tài khoản SAU giờ sao lưu
Sự thật từ code: lần xoá chỉ ghi ở `pos_xoa_tai_khoan` trên Turso (hỏng), không gửi đi đâu khác. Trên máy B: `thieuTrangKhach` (ngoài giao dịch) đọc nhật ký
của chính B — máy trống thì rỗng; `chayLaiAnDanh` (trong giao dịch, `backup.js:625-630`) đọc nhật ký vừa chép từ tệp ⇒ ẩn danh lại đúng khách xoá TRƯỚC giờ
sao lưu. Khách xoá SAU giờ sao lưu: không máy nào biết ⇒ **không chặn được bằng máy** (phiếu cho phép: ghi rõ ở hướng dẫn).
- Khách đó quay lại đủ (SĐT, ví, điểm — cả phần họ đã bỏ khi xoá). Token App họ giữ (nếu còn) mang `pv` cũ = `phien_so` trong tệp ⇒ dùng lại được.
- Hướng dẫn 5 bước (viết MỚI trong `viec/KHOIPHUC-1b/trang_thai.md`, bản đầy đủ thay bản ở `viec/KHOIPHUC-1/` — file đó ngoài Phạm vi, không sửa): bước 5 ghi
  rõ hệ quả + cách xử lý (khách báo lại → khách tự xoá lại trên App; tiền / điểm họ đã bỏ quay lại: chủ quán ghi tay, không tiêu hộ; nên đổi hai khoá ký token
  trên Render — token cũ của mọi người hết hiệu lực).

**Lỗ gần đó (NGOÀI chữ phiếu — Q3):** máy B cấp mã khách kế tiếp sau mã lớn nhất của TỆP (`AUTOINCREMENT`, chép dòng có mã sẵn). Khách đăng ký trên máy A
SAU giờ sao lưu (mã 101, token App `{id:101, pv:0}` còn trên điện thoại) → người đăng ký đầu tiên trên máy B cũng mã 101, `phien_so` 0 ⇒ token cũ đọc được ví /
điểm / đơn của NGƯỜI KHÁC (Render giữ nguyên khoá ký khi chỉ thay Turso). Đây là chuyện "khách TẠO sau giờ sao lưu", không phải "khách xoá" — nghiệm thu 4 chỉ cho
đổi đường khôi phục ở mục 2 và 3, nên cần bạn cho phép.
(Mã NHÂN VIÊN thì khác: trang nhân viên không bao giờ khôi phục — `backup.js:329-331` — mã trên B là của B; token quầy / vé `/api/nd` cũ trùng mã với nhân viên
mới của B là chuyện "thay kho mới mà giữ khoá ký", có từ trước khôi phục ⇒ không vá ở đây, ghi Phát hiện + hướng dẫn đổi khoá ký.)

| | A (đề xuất) | B | C |
|---|---|---|---|
| Cách | Trong CÙNG giao dịch khôi phục sổ tiền (`sauKhi`): đẩy bộ đếm mã `pos_customers` lên một khoảng có tên `KHOANG_MA_SAU_KHOI_PHUC` (1.000.000) qua `sqlite_sequence` — không đổi dòng nào của tệp | A + tăng `phien_so` mọi khách (mọi token App cũ hết hiệu lực — cả khách xoá / đổi mật khẩu sau giờ sao lưu) | Chỉ hướng dẫn đổi khoá ký token trên Render |
| Dòng | ~+4 server, ~+40 bài thử | ~+5 server; **bài KHOIPHUC-1 T1 (so băm bảng khách) phải sửa** — trái chữ nghiệm thu 4 | 0 code |
| Rủi ro | mã khách mới trên B là số lớn (1.000.123) — chỉ là số | mọi khách App đăng nhập lại một lần | lời dặn, không khoá (C16) |

### 2c. Nghiệm thu 1 — diễn tập: bài MỚI `cong_cu/thu_KHOIPHUC1b_dien_tap.js`
Bài cũ `thu_KHOIPHUC1_dien_tap.js` đòi `so_can_xem === 0` (dòng 118) — thêm dữ liệu có nhóm cần xem vào đó là đổi bài cũ (trái nghiệm thu 4) ⇒ **không sửa bài cũ**.
| | A (chọn) | B |
|---|---|---|
| Cách | bài mới, MỘT lượt (KB của lượt 1 + dữ liệu mới), cùng khung con A → tệp → con B; bài cũ vẫn phủ 4 lượt | sửa bài cũ |
| Dòng | ~+220 | ~+150 nhưng phá nghiệm thu 4 |
Máy A (giả lập = `index.js` THẬT) thêm qua ROUTE THẬT:
| Loại | Đường | Ghi chú |
|---|---|---|
| đơn sàn + tiền sàn chuyển về | đặt PIN A; `PUT /kenh/:id` bật kênh (chủ + PIN); `POST /kenh/don` (nv); `POST /kenh/doi-soat` đúng số dự kiến về của tuần | Đối soát tuần A không ĐỎ SAN |
| hoàn tiền mặt + chuyển khoản (+ ảnh) | `POST /hoan` → `POST /viec/yeu-cau/:id/duyet` (tien_mat / chuyen_khoan) → `POST /hoan/:id/anh` | ảnh không vào sao lưu (`boCot`) → B: khoản bằng, `anh IS NULL` (mô tả, không phải phép đỏ) |
| mã bill 8 số qua App | đơn làm tròn không SĐT (khách đưa dư) → `POST /kh/nhap-ma-bill` (token `kyTokenKhach`) | điểm × hệ số + tiền thừa vào ví |
| đơn App KH (phiên → đơn) | `POST /thanh-toan/pin` → `POST /kh/gio/bao-gia` → `POST /kh/don` cách trả ví + PIN | đơn thật có phiên (bài cũ chèn SQL, phien_id NULL) |
| chuyến giao Ahamove | **chèn SQL** (như bài cũ) | Ahamove là dịch vụ ngoài — ghi rõ |
| quán tặng | `POST /viec/yeu-cau` loại `tang_tay` → duyệt chủ + PIN | |
| hệ số điểm | `PUT /kho/mon/:id` `he_so_diem: 3` → bán có SĐT | |
| Giờ vàng từng món | `PUT /settings` `flash_*` cả ngày + `flash_mon_gia` → bán món đó | rồi tắt lại |
| đổi cách trả (DC — CẦN XEM) | `POST /orders/:id/doi-cach-tra` (`server/routes/don-mo-rong.js:113`, CK → tiền mặt, nhật ký `doi`) | nhóm cần xem của `PHEP_THEM` có thật trong tệp; cách dựng đơn CK ở quầy đọc lúc làm |
| hộ kinh doanh (DONVI-1a) | — | chưa gộp → CHƯA KIỂM |
Phép của bài:
- (i) **Đối soát A = B:** con A chạy `chayDoiSoat` (thư viện thật, trong tiến trình) cho MỌI kỳ có dữ liệu (mỗi ngày có đơn, mỗi tuần, mỗi tháng) → `a.json`; con B
  chạy y vậy sau khôi phục → BẰNG nhau (bỏ `hom_nay`). Phép này xanh cả trên gốc (khôi phục vốn chép nguyên) — nó canh "khôi phục không làm lệch sổ", không phải
  phép đỏ của bài.
- (ii) **`so_sach` của lượt khôi phục = các dòng cần xem / lệch cũ mà Đối soát A (mọi kỳ) có**, so theo cặp (nhóm, mô tả). Trên gốc khôi phục không liệt kê DC ⇒
  ĐỎ — đây là phép đỏ của bài, nó canh nghiệm thu 2 trên dữ liệu bán thật (bài nhanh canh từng nhóm riêng).
- (iii) phủ: đơn sàn, sàn đã chuyển, hoàn tiền mặt, hoàn CK, nhập mã bill App, đơn App có phiên, quán tặng, món hệ số > 1, đơn Giờ vàng, nhật ký `doi` — loại nào
  0 dòng ở A → ĐỎ (K3: không "đạt" trên bảng rỗng); mọi trang chép BẰNG A từng ô; B sau khôi phục 0 ĐỎ.

### 2d. Nghiệm thu 4 — không đổi gì khác
Không đụng `thucHien`, `mayTrong`, `congSoTien`, PIN, nhật ký, bảng LUÔN BỎ, xem trước. Chỉ `lechToanSo` (thêm `chayPhepThem`) và — nếu Q3 = a — một khối trong
`sauKhi`. `thu_KHOIPHUC1.js` và `thu_KHOIPHUC1_dien_tap.js` KHÔNG sửa, chạy trên code mới phải xanh (người soát đọc: dữ liệu `thu_KHOIPHUC1.js` không có dòng
`adjust` / `tay` / `doi`, chỉ một dòng `claimed_phone` — khả năng cao vẫn xanh; nếu đỏ thì dừng hỏi, không tự sửa bài cũ).

## 3. Ước lượng (ngân sách ~600)
| File | Dòng (±) |
|---|---|
| `server/utils/doiSoat.js` | +16 / −10 (`PHEP_THEM`, `chayPhepThem`, `phepSuaTay` tuần tự, `phepSoTrong` nếu Q1 b) |
| `server/routes/backup.js` | +4 (Q3 a — đẩy bộ đếm mã khách; hằng có tên) |
| `cong_cu/thu_KHOIPHUC1b.js` (mới, bài nhanh, `npm test`) | ~260 |
| `cong_cu/thu_KHOIPHUC1b_dien_tap.js` (mới, `--day-du`) | ~220 |
| `kiem_tra_truoc_khi_giao.js` | +2 (chỉ THÊM dòng chạy hai bài mới) |
| `viec/KHOIPHUC-1b/dot_bien.py` | ~70 |
| **Tổng** | **~575** |
Không đổi cấu trúc DB, không thư viện mới, không đụng `/api/kh`, không sửa `bat_bien.js`, không đụng màn (client).

## 4. Ca thử ↔ nghiệm thu
**Bài nhanh `cong_cu/thu_KHOIPHUC1b.js`** — khuôn `thu_KHOIPHUC1.js`: route sao lưu THẬT, kho tạm, máy A nhỏ dựng bằng SQL đúng bất biến, máy B trống + PIN;
mỗi ca: một dòng "bẩn" đúng MỘT nhóm trên A → (1) `chayDoiSoat` của A ở kỳ chứa dòng đó → (2) xuất tệp → (3) khôi phục vào B.
| Ca | Nghiệm thu | Mong | Gốc |
|---|---|---|---|
| R0 đối chứng: tệp sạch | 2 | Đối soát A XANH; khôi phục 200, `so_sach.do` 0 | xanh (đối chứng) |
| R1 D1: hai mã bill cùng `claimed_phone`, ngày 2026-10-17 | 2 | Đối soát A ĐỎ có D1; khôi phục 400 `KHOI_PHUC_SO_LECH`, `lech` có D1; B vẫn trống (băm) | ĐỎ |
| R1b D1 ngày 2026-10-16 (ngay dưới mốc) | 2, K5 | Đối soát LỆCH CŨ; khôi phục 200, `so_cu` có D1 | ĐỎ (gốc không liệt kê) |
| R1c D1 `diem_nhan_phone` khi cài đặt cho nhận nhiều lần | 2, K5 | CẦN XEM; khôi phục 200 | ĐỎ (không liệt kê) |
| R2 CK: tiền về `chua_khop` lệch số | 2 | Đối soát ĐỎ CK; khôi phục 400, `lech` có CK | ĐỎ |
| R2b CK ngày 2026-01-05 (cũ, ngoài kỳ đang xem) | 2 | khôi phục vẫn 400 (toàn sổ, không lọc kỳ) | ĐỎ |
| R2c CK ghi tiền vượt khoản thật (nhánh `vuot`) | 2 | ĐỎ → 400 | ĐỎ |
| R2d CK `khong_phien` | 2, K5 | CẦN XEM → 200, `can_xem` có CK | ĐỎ (không liệt kê) |
| R3 DEN · R4 XNT · R5 DC (mỗi ca một nhóm, sổ vẫn đúng bất biến) | 2, K5 | CẦN XEM → 200, liệt kê đúng nhóm; nhật ký "cần xem 1" | ĐỎ (không liệt kê) |
| R6 SO số trống không lý do (nếu Q1 b) | 2 | Đối soát ngày ĐỎ SO; khôi phục 400 SO | ĐỎ |
| R7 KET két lệch · R7b SAN sàn lệch (nếu Q1 b) | 2, K5 | Đối soát ngày / tuần ĐỎ; khôi phục 200 (không chặn — đúng Q1) | xanh (canh K5) |
| R8 "MỘT nguồn": `doiSoat.js` kê `phepD1` đúng MỘT lần (trong `PHEP_THEM`); `chayLuot` và `lechToanSo` cùng gọi `chayPhepThem` | 2 | phép tĩnh (đột biến hành vi ở mục 7 canh thật) | ĐỎ |
| R9 ĐỎ bất biến (I4 sổ ví lệch) vẫn chặn như cũ | 2, 4 | 400 có I4 | xanh (canh hồi quy) |
| X2 khách tạo trên A SAU khi xuất tệp (token T, mã n+1) → khôi phục B → B tạo khách mới (nếu Q3 a/b) | Q3 | mã khách mới ≠ n+1; T gọi `GET /kh/toi` → 401 | ĐỎ (gốc: 200, đọc người mới) |
| X4 K5: khách có trong tệp đăng nhập lại (token ký trên B) / đọc ví | 3, K5 | 200, ví = A | xanh |
| X5 khôi phục danh mục trên máy đang bán (không chế độ sổ tiền) | 4, K5 | bộ đếm mã khách KHÔNG bị đẩy | xanh (canh) |
**Nghiệm thu 3 (không chặn được bằng máy):** bằng chứng là hướng dẫn 5 bước trong `trang_thai.md` + ca X1 trong bài nhanh MÔ TẢ hiện trạng đúng như hướng dẫn
ghi (khách xoá trên A sau khi xuất tệp → B: khách quay lại; khách xoá lại qua `/kh/toi/xoa-tai-khoan` trên B → 200, ẩn danh, Đối soát B 0 ĐỎ) — X1 xanh cả trên
gốc, nó là bằng chứng cho lời hướng dẫn, không tính là phép đỏ.
**Diễn tập** (`--day-du`): mục 2c — nghiệm thu 1. **Nghiệm thu 4:** `thu_KHOIPHUC1.js`, `thu_KHOIPHUC1_dien_tap.js` và bài Đối soát cũ (DOISOAT1, DOISOATNHANH,
P3, TIENKHOA2…) chạy trên code mới, không sửa, xanh.

## 5. Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Tệp có dòng CẦN XEM (DEN, XNT, DC, CK không phiên / hai cổng / tài khoản khác / vào ví, D1 khi cho nhận nhiều lần) → vẫn khôi phục, liệt kê — R1c, R2d, R3–R5.
2. Tệp có dòng LỆCH CŨ (D1 trước 17.10) → vẫn khôi phục — R1b.
3. Két lệch / sàn lệch của một ngày cũ (sự thật ngoài máy, không phải tệp hỏng) → vẫn khôi phục (nếu Q1 b) — R7, R7b.
4. Khôi phục danh mục trên máy đang bán — đường cũ, không kiểm sổ, không đẩy bộ đếm — X5 + `thu_SAOLUU2.js`.
5. Màn Đối soát ngày / tuần / tháng: cùng dòng, cùng nhóm, cùng bước như hôm nay (trừ SO thêm ở tuần / tháng nếu Q1 b) — bài Đối soát cũ xanh.
6. Khách trong tệp dùng App bình thường sau khôi phục — X4.

## 6. Đường song song (K4)
- Hai nơi chạy nhóm phép thêm: `chayLuot` (màn, `doiSoat.js:554`) và `lechToanSo` (khôi phục) → MỘT `PHEP_THEM` + MỘT `chayPhepThem`. `chayDoiSoat` chỉ được
  gọi ở `server/routes/reports.js:418`; `lechToanSo` chỉ ở `khoiPhuc.js:58`.
- `xepDong` gọi ở 3 chỗ (vòng bất biến, vòng phép thêm, khối SO / KET / SAN của kỳ) — khối SO chuyển vào `PHEP_THEM` (Q1 b), KET / SAN giữ.
- `Promise.all` trong `doiSoat.js`: 5 chỗ (144, 171, 276, 477, 583) — chỉ 477 (`phepSuaTay`) chạy trong giao dịch khôi phục ⇒ chỉ đổi chỗ đó.
- Hai cửa đọc tệp (`/preview-restore`, `/restore`): xem trước KHÔNG chạy kiểm sổ (không đổi). Một cửa gọi `thucHien` (`backup.js:626`).
- Nơi ký token mang mã: App `kyTokenKhach` (mã khách — Q3), quầy `server/routes/auth.js:20` và `/api/nd` `server/nd/xacThuc.js:32` (mã nhân viên — không do
  khôi phục, ghi Phát hiện).
- Nhật ký xoá: `thieuTrangKhach` (máy B, ngoài giao dịch) và `chayLaiAnDanh` (tệp, trong giao dịch) — giữ nguyên cả hai.

## 7. Đột biến dự kiến (`viec/KHOIPHUC-1b/dot_bien.py`, mỗi tên một dòng, có đối chứng)
BV-PHEP-THEM-KHOI-PHUC (lechToanSo bỏ gọi `chayPhepThem` — về như gốc) · VS-PHEP-THEM-BO-D1 · VS-PHEP-THEM-BO-CK · VS-PHEP-THEM-BO-SO (Q1 b) ·
VS-CAN-XEM-THANH-DO (khôi phục bỏ `canXem` của phép) · VS-KHOI-PHUC-LOC-KY (lechToanSo truyền kỳ hôm nay) · VS-CHEP-DANH-SACH (chayLuot giữ danh sách
riêng, lechToanSo dùng bản thiếu một phép) · BV-DAY-MA (Q3 — bỏ đẩy bộ đếm) · VS-DAY-MA-DANH-MUC (đẩy cả ở chế độ danh mục) · VS-DAY-MA-NHO (khoảng 1 — mã
kế tiếp vẫn trùng khi A tạo 2 khách sau giờ sao lưu) · VS-DIEN-TAP-BO-HOAN (thêm `pos_hoan_tien` vào LUON_BO_SO_TIEN → diễn tập ĐỎ) ·
VS-DIEN-TAP-BO-KENH-CHUYEN · VS-SUA-TAY-SONG-SONG (ghi CHƯA KIỂM nếu không dựng được đỏ tất định — K3).

## 8. Câu hỏi cho chủ quán (chờ duyệt)
**Q1 — Ba nhóm ĐỎ "theo kỳ" của màn Đối soát có chặn khôi phục không?** Ngoài các nhóm chạy trên cả sổ, màn còn ba phép chỉ chạy theo kỳ:
SO (ngày có số hoá đơn trống không lý do — máy tự cấp số, trống là hỏng dữ liệu), KET (két ngày đó đếm tay lệch sổ), SAN (tuần đó sàn chuyển về lệch dự kiến).
- a) Chặn cả ba trên toàn sổ (đúng chữ phiếu). Hệ quả: MỘT ngày két đếm lệch (chuyện thường) là chặn mãi đường cứu hộ.
- b) Chặn SO (đưa vào danh sách chung — màn Đối soát tuần / tháng cũng hiện thêm SO đỏ, phiếu không đòi); KHÔNG chặn KET, SAN — hai phép này so với tiền đếm
  tay / tiền sàn thật, tệp không làm sai được; khôi phục chép y nên màn Đối soát máy mới vẫn hiện đúng như máy cũ.
- c) Không chặn cả ba (màn Đối soát không đổi gì).
- **Đề xuất: b.**

**Q2 — Dòng CK ĐỎ cũ chặn khôi phục mãi mãi.** Tiền về qua QR mà không thành đơn (lệch số tiền…) là ĐỎ và KHÔNG có nút nào gỡ (chỉ "xác nhận tay" cho phiên quầy
đang chờ đúng số). Màn Đối soát chỉ hiện nó ở kỳ của nó; khôi phục kiểm cả sổ ⇒ một dòng CK ĐỎ từ tháng trước sẽ chặn khôi phục mãi.
- a) Chặn (đúng phiếu — tiền thật chưa xử lý không được chôn lặng). Bạn mở Đối soát › Tháng từng tháng từ khi có QR xem có dòng CK ĐỎ không; có thì báo chat
  để mở việc "gỡ CK đã xử lý" riêng.
- b) Chỉ chặn CK ĐỎ trong 35 ngày gần nhất (cũ hơn → LỆCH CŨ). Thêm một mốc số.
- **Đề xuất: a** (Đối soát các tháng hôm nay không có CK ĐỎ thì a an toàn tuyệt đối).

**Q3 — Có vá lỗ "mã khách bị cấp lại cho người khác" trong việc này không?** (mục 2b — ngoài chữ phiếu; nghiệm thu 4 chỉ cho đổi khôi phục ở mục 2 và 3.)
- a) Vá: đẩy bộ đếm mã khách lên 1.000.000 trong cùng lượt khôi phục sổ tiền (không đổi dòng nào của tệp; hai bài KHOIPHUC-1 cũ vẫn xanh). Hướng dẫn thêm "nên
  đổi hai khoá ký token trên Render".
- b) a + đổi `phien_so` mọi khách ⇒ mọi khách App đăng nhập lại một lần (khách dùng mật khẩu đằng nào cũng phải đặt lại — tệp không mang mật khẩu); bài KHOIPHUC-1
  T1 phải sửa dòng so bảng khách — cần bạn duyệt.
- c) Không vá ở đây — chỉ hướng dẫn đổi khoá ký trên Render; mở việc riêng nếu muốn.
- **Đề xuất: a.**

*Ghi chú (không cần trả lời):* (1) ảnh biên lai hoàn CK không nằm trong sao lưu (`backup.js:161` `boCot: ['anh']`) — sau khôi phục khoản hoàn còn, ảnh mất,
gắn lại được; diễn tập kiểm đúng như vậy. (2) DONVI-1a chưa gộp → không diễn tập. (3) Hai bài mới phải ĐỎ trên gốc (cổng A11): bài nhanh đỏ ở R1/R2/R6/R8,
bài diễn tập đỏ ở phép (ii). Lúc làm mà thấy bài diễn tập xanh trên gốc thì máy dừng hỏi — không tự lách.

## 9. Rủi ro / chưa kiểm được trước
- Thời gian trên Turso: thêm 5–6 phép vào lượt kiểm sổ trong giao dịch (mỗi phép 1–3 câu) — nhỏ so với ~22 bất biến; máy mây không đo được Turso → CHƯA KIỂM.
- Bài diễn tập mới chạy một lượt giả lập + ~12 lượt gọi route — đo trong hạn 120 s của `--day-du`; sát hạn thì báo, không nới.
- `chayPhepThem` đổi thân `chayLuot` (một vòng): bài `thu_DOISOATNHANH.js` canh số câu / bước — chạy trước và sau.

## 10. Soát kế hoạch (agent phụ chỉ đọc, 18.12) — đã sửa theo
1. Hướng dẫn 5 bước viết trong `viec/KHOIPHUC-1b/` (bản cũ ở `viec/KHOIPHUC-1/` ngoài Phạm vi).
2. Không sửa bài diễn tập cũ (dòng 118 đòi "0 cần xem") → bài diễn tập MỚI; nêu rõ phép nào đỏ trên gốc, phép nào chỉ canh.
3. Q3 là việc NGOÀI chữ phiếu — hỏi rõ; bỏ phần mã nhân viên (trang nhân viên không bao giờ khôi phục — `backup.js:329-331`; câu cũ của kế hoạch sai).
4. Gọn hơn: chỉ đưa danh sách phép thêm về một chỗ (`PHEP_THEM` + `chayPhepThem`), không gộp vòng bất biến của màn.
5. Ghi đủ nơi ký token (`auth.js:20`, `nd/xacThuc.js:32` — vé nd không kiểm `pv`); sửa câu về hai nơi đọc nhật ký xoá; số dòng khối SO / KET / SAN; 5 chỗ `Promise.all`.
6. Ca X1 (khách xoá sau giờ sao lưu) xanh cả trên gốc — giữ làm bằng chứng cho lời hướng dẫn, không tính là phép đỏ; X3 (nhân viên) bỏ.
