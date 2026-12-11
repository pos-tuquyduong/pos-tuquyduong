# QUAN-TT-2 — kế hoạch

Việc THƯỜNG (không tiền) → chạy thẳng, không chờ duyệt.

## Code đã đọc (lượt này)
- `server/utils/thongTinQuan.js:9-11` — `KHOA_QUAN` (6 trường), `TRAN_QUAN`, `TEN_O`; `kiemCaiDat` :30-51 (vòng qua KHOA_QUAN, email nhánh riêng, còn lại trần);
  cờ web :47-49 kiểm theo `Object.hasOwn(KHOA_QUAN, …)` → trường mới TỰ nhận cờ; `choWeb` :54-58 đọc theo KHOA_QUAN → `/quan` TỰ có trường mới.
- `server/routes/settings.js:277-280` — gọi `thongTinQuan.kiemCaiDat` trước khi ghi khoá nào (luật "sai một khoá thì không ghi khoá nào") — KHÔNG phải sửa.
- `server/routes/kh/index.js:206-210` — `/quan` = `choWeb` — KHÔNG phải sửa.
- `client/src/utils/thongTinQuan.js:9-16` — `O_QUAN` bản sao (trường, khoá, nhãn, hoaDon); `napQuan` / `thanLuuQuan` vòng theo O_QUAN → TỰ có trường mới.
- `client/src/pages/CaiDat/ThongTinQuan.jsx:63-70` — vẽ một hàng mỗi phần tử O_QUAN (ô + tích web + cột hoá đơn "—" khi không `hoaDon`).
- `server/utils/hoSoKhach.js:13` `MAU_MST = /^\d{10}(-\d{3})?$/` — KHÔNG dùng (phiếu cấm, không nhận 12 số).

## K4 — chỗ cùng khuôn
- grep `KHOA_QUAN|O_QUAN|TIEN_TO_AN_WEB|choWeb|kiemCaiDat` (server, client/src, cong_cu): chỉ 2 nguồn danh sách (máy chủ KHOA_QUAN, quầy O_QUAN) + bài
  thu_QUANTT1 (E0 / H1 so hai bên). Mọi đường đọc / ghi khác đi qua hai nguồn này → thêm 6 phần tử là đủ, không đường thứ hai.
- grep `store_` server + client/src: hoá đơn đọc đúng `store_name/address/phone` (dongHoaDon.js:22, routes/hoaDon.js:101, hangDoiIn.js:214) — không
  đụng (phiếu "Không in MST lên hoá đơn"). `store_tax_id` (database.js:1177) chỉ gieo, không đọc → Phát hiện.

## Phương án

### Phần 1 — máy chủ `server/utils/thongTinQuan.js`
- **A (chọn):** thêm 6 cặp vào `KHOA_QUAN`, 5 trần vào `TRAN_QUAN` (150/50/30/150/100), 6 nhãn vào `TEN_O`; hằng `MAU_MST_QUAN = /^(\d{10}|\d{12}|\d{10}-\d{3})$/`;
  trong `kiemCaiDat` thêm nhánh `ma_so_thue` (rỗng được; sai → `MST_SAI`). ~8 dòng. Cờ web + `choWeb` tự có (một nguồn).
- B: bảng mô tả ô `{ khoa, tran, ten, kiem }` thay 3 đối tượng — gọn hơn về lâu dài nhưng đổi ~20 dòng code cũ đang chạy đúng (rủi ro, ngoài mục tiêu).

### Phần 2 — quầy `client/src/utils/thongTinQuan.js` + `ThongTinQuan.jsx`
- **A (chọn):** O_QUAN thêm 6 phần tử có cờ `phapLy: true` (+ `goiY` cho placeholder); màn tách `dong(o)` rồi vẽ ô thường → tiêu đề nhỏ
  "Thông tin pháp lý (hiện ở chân trang web)" → ô pháp lý. Cùng hộp, cùng nút Lưu, cùng tích web. ~6 + ~6 dòng.
- B: mảng O_PHAP_LY riêng — phải nối vào napQuan / thanLuuQuan / bài so hai bên → nhiều chỗ hơn, dễ lệch (K4). Bỏ.

### Phần 3 — hợp đồng `HOP_DONG_API_KH.md`
- PHIEN_BAN 45 → 46 (TẠM), NGAY, dòng bảng `GET /quan`, khối máy đọc `/quan` +6, "Ghi chú v46", dòng nhật ký v46. Không mã lỗi mới của `/api/kh`
  (`MST_SAI` chỉ ở `/api/pos/settings`). ~15 dòng chữ.

### Phần 4 — bài thử
- **A (chọn):** thêm mục `[H]` vào `cong_cu/thu_QUANTT1.js` (dùng lại máy chủ thật + kho tạm + chayMan có sẵn) + sửa đúng các dòng danh sách đang khoá 6 trường
  (§6.7: E0 KHOA, B5 7 khoá, G1/G1b/G1c, C3, G2b 13 khoá, DU). `cong_cu/thu_HOPDONG_KH.js` thêm ca v46 (đỏ trên hợp đồng v45). ~100 dòng.
- B: bài mới `thu_QUANTT2.js` — phải chép ~120 dòng khung (máy chủ, esbuild, chayMan). Bỏ (trùng lặp).

## Ca thử ↔ Nghiệm thu
| Nghiệm thu | Ca (thu_QUANTT1 trừ khi ghi khác) |
|---|---|
| K1 6 ô, cùng hộp / Lưu / tích web | G1 (12 dòng đúng thứ tự) · G1b nhãn · G1c tích web mỗi dòng · G6 tiêu đề nhỏ nằm GIỮA Link chỉ đường và Tên hộ KD · G2b Lưu gửi 25 khoá (12 store + 12 web + invoice_an_dia_chi) · H1 PUT lưu / đọc đủ 6 ô (cắt khoảng trắng) |
| K1 trần từng ô | A4 (vòng TRAN thêm 5 ô mới): đúng trần → 200, trần + 1 → 400 `QUA_DAI` · H4 mỗi ô: trần + 1 → lời nêu ĐÚNG tên ô |
| K1 MST | H2 nhận 10 số · 12 số · 0123456789-001 (+ khoảng trắng hai đầu) · H3 từ chối 9 · 11 · 13 số liền · chữ · 0123456789-01 · 0123456789-0011 · 012345678901-001 → 400 `MST_SAI`, KHÔNG ghi khoá nào (tên quán + ô pháp lý khác gửi kèm giữ nguyên) · E6 mẫu là hằng có tên, không dùng `MAU_MST` / hoSoKhach |
| K1 ô trống = xoá | H5 lưu '' cho 6 ô (cả MST) → 200, GET /settings đọc '' |
| K2 /quan +6 trường | B1/B2/B3 (vòng theo KHOA → tự phủ 12 trường: hiện, bỏ tích → null, tích lại → hiện) · B5 đúng 13 khoá · B4b chưa nhập → null · H6 PUT thật `store_web_an_ma_so_thue: '1'` → `/quan` ma_so_thue null · E0 KHOA_QUAN 12 trường viết tay · H1(E) quầy O_QUAN = máy chủ |
| K3 hợp đồng | thu_HOPDONG_KH: v46 (khối máy đọc /quan có 6 trường, dòng bảng nhắc, "Ghi chú v46" nhắc từng trường + null, nhật ký v46 QUAN-TT-2, PHIEN_BAN ≥ 46) · I2 tự gọi `/quan` đủ 12 trường |
| K4 đối chứng 6 ô cũ | A1–A7, B1–B4, C, D giữ nguyên (chỉ đổi dòng danh sách) |
| K4 đột biến | dot_bien.py (dưới) |
| K5 thử tay | ghi trong báo cáo |

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Dữ liệu cũ production CHƯA có 6 khoá mới → nạp hộp → Lưu nguyên (thân gửi '' cho 6 ô mới, MST '') → 200: ca H7 (máy chủ thật, thân dựng bằng thanLuuQuan THẬT).
- PUT không đụng ô quán (thẻ Cài đặt khác) → 200: A7 có sẵn. PUT chỉ 6 ô cũ → 200: A1.
- MST có khoảng trắng hai đầu → cắt rồi nhận (H2). Ngày cấp chữ tự do (vd "05/03/2024", "ngày 5 tháng 3 năm 2024") → 200 (H1/H4).

## Đường song song cần canh
- Cờ web trường mới đi qua kiểm `Object.hasOwn(KHOA_QUAN, …)` — A6 có sẵn chặn trường lạ; H6 thử trường mới được NHẬN.
- `choWeb` và `kiemCaiDat` cùng vòng KHOA_QUAN; quầy O_QUAN bản sao → H1 so hai bên.

## Đột biến (dot_bien.py)
- BV-QUANTT2-KHOA-NGUOI-DAI-DIEN (bỏ một khoá khỏi KHOA_QUAN) → E0 / B5 / H1
- VS-QUANTT2-MST-NOI (`\d{10}|\d{12}` → `\d{10,12}`: nhận 11 số) → H3 11 số
- VS-QUANTT2-MST-CHI-NHANH-NOI (`-\d{3}` → `-\d{2,4}`) → H3 chi nhánh
- VS-QUANTT2-MST-BO-NEO (bỏ `^…$`) → H3 13 số liền
- BV-QUANTT2-MST (bỏ kiểm MST) → H3
- VS-QUANTT2-MST-KHONG-RONG (bỏ `v &&` — ô trống bị chặn) → H5 / H7
- BV-QUANTT2-TRAN-NOI-CAP (bỏ trần noi_cap_dkhkd) → H4
- VS-QUANTT2-TRAN-LECH (trần ngay_cap 30 → 31) → H4
- BV-QUANTT2-TEN-O (thiếu nhãn ô mới) → H4 lời lỗi
- BV-QUANTT2-AN-WEB-MOI (choWeb bỏ qua cờ web của trường pháp lý) → B2 / H6
- BV-QUANTT2-QUAY-O (quầy thiếu một ô pháp lý) → H1 / G1
- BV-QUANTT2-TICH-WEB-MOI (màn không vẽ tích web cho ô pháp lý) → G1c
- BV-QUANTT2-TIEU-DE (bỏ tiêu đề nhỏ) → G6
- VS-QUANTT2-TIEU-DE-SAI-CHO (tiêu đề đặt trước mọi ô) → G6
- BV-QUANTT2-HD-MAY-DOC (khối máy đọc thiếu ma_so_thue) → v46 / I2 · BV-QUANTT2-HD-PHIEN-BAN (46 → 45) → v46

## Ngân sách
Code ~25 dòng (≤ 80) · thử ~100 dòng (≤ 150) · hợp đồng ~15 dòng chữ.
