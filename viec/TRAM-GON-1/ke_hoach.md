# TRAM-GON-1 — kế hoạch

Đọc trong lượt này (main f17fa62e = HEAD 54fc385):
- `client/src/pages/TramIn/index.jsx:77` `xong` = lệnh không ở cho/dang_in/loi; `:80-93` `dong(l)` một lệnh một hàng (nút In lại `:87-90`);
  `:94` `bang()`; `:154` khối "Đã xong gần đây" = `bang(xong)`; `:124-134` khối In thử lặp `Object.keys(TEN_LOAI)` (thu_INTHU1 C2 khoá dạng này).
- `server/utils/hangDoiIn.js:362-370` `danhSach()` — xong: `ORDER BY l.id DESC LIMIT 30` (theo LỆNH). `:87-93` `themThu` (order 0, nguon thu,
  điều kiện "≤ 1 lệnh chờ / đang in mỗi loại" TRONG câu ghi). `:97-102` `quayGuiThu`. `:46` `mayCuaTo`. `:249-272` `tramNhan` (loaiSan theo máy sẵn sàng).
  `:137` lệnh thử chờ > 300 s → bỏ THU_QUA_HAN. `:293-309` `inLaiLenh` (lệnh thử → `themThu(l.loai)`). `:336-356` `tomTat`.
- `server/routes/in.js:60` `/may/nhan` chỉ đọc `may`, `dia_chi`; `:89-93` `/thu` (authenticate — cùng cổng mọi cửa nhân viên).
- `server/nang_cap/059_tram_in.js` `pos_lenh_in.loai` TEXT không CHECK → thêm loại `hoc_kho` không đổi bảng lệnh.
- `tram_in/tram_in.js:115-129` `inLenh` (vẽ bằng Edge → `M.gui`), `:134` thân `/may/nhan`. `tram_in/may_in.js:49-58` `tsplTem`, `:73` `noi`.
- `client/src/utils/inPhieu.js:30` `docKhoTem`, `:97` `docBoIn` — MỘT nguồn khổ tem (Cài đặt hoá đơn); máy chủ đã nạp hàm quầy bằng `import()` ở
  `server/utils/dongHoaDon.js:15` (tiền lệ).

## Phần A — "Đã xong gần đây" một đơn một dòng

| | Phương án A (chọn) | Phương án B |
|---|---|---|
| Cách | Hàm thuần `gomDonXong(xong)` ở `client/src/utils/tramIn.js` + thành phần `DaXong` (tệp mới `pages/TramIn/DaXong.jsx`, nhận `dong` của màn làm prop) | Viết gom + vẽ thẳng trong `index.jsx` |
| Số file | 3 (+ tramIn.js, DaXong.jsx, index.jsx) | 1 |
| Dòng | ~25 + ~40 + ~3 | ~60 |
| Rủi ro | thấp; thử được hàm thuần + vẽ thành phần ở Node, màn thật ở Chromium | gom lẫn trong màn → chỉ thử được bằng Chromium, index.jsx đã 264 dòng |

Chọn A: nhiều hơn một tệp nhưng thử được ở Node (cổng GitHub không có Chromium), không chép khuôn `dong`.

- Gom: lệnh đơn thật theo `order_id`; lệnh `nguon === 'thu'` (In thử, Học khổ) gom theo LƯỢT = các lệnh thử liền nhau trong danh sách (id giảm dần)
  không xen lệnh đơn thật. Thứ tự dòng = lệnh mới nhất của nhóm.
- Tóm tắt: theo thứ tự bill · tem · pha chế · học khổ; n = số LỆNH của loại đó (vòng sửa 1 — một đơn vị cho mọi loại; liên / ly xem ở hàng chi tiết); n > 1 → "×n"; có in_lai → "· in lại".
- Trạng thái gộp: mọi lệnh `da_in` / `in_tay` → "✓ Đã in" xanh; còn lại (bo, …) → vàng "⚠ có tờ bị bỏ".
- Giờ + người của lệnh MỚI nhất (id lớn nhất) — cùng cách `dong` lấy giờ.
- `SO_DON_HIEN = 5` (client/src/utils/tramIn.js, DaXong dùng). Còn hơn → nút "Xem tất cả (n đơn)" / "Thu gọn". Bấm dòng → ▾ + bảng `dong(l)` (có In lại), bấm lại thu; mặc định thu.
- Máy chủ: `SO_DON_XONG = 30` — CTE chọn 30 "khoá" mới nhất (order_id; lệnh thử: mỗi lệnh một khoá `-id` để lệnh thử không dồn vô hạn) rồi lấy MỌI lệnh
  xong của các khoá đó → đơn ở mép không bị cắt nửa.
- A4: khối lỗi / chờ / đang in giữ `bang()` như cũ — không đụng.
- A5: dòng gộp `flexWrap: 'wrap'`, tóm tắt xuống dòng; ô bấm cao ≥ 44 px.

## Phần B — nút "Học lại khổ tem"

| | Phương án A (chọn) | Phương án B |
|---|---|---|
| Lệnh | loại tờ `hoc_kho`, order 0, nguon `thu` — dùng lại `themThu` / `/thu` / giới hạn 1 lệnh chờ / hạn 300 s | route + hàm riêng `/hoc-kho` |
| Khả năng trạm | trạm gửi `ho_tro: ['hoc_kho']`; máy chủ lưu cột `ho_tro` (bước 075, một cột qua themCot) để màn biết làm mờ nút | không lưu, chỉ lọc theo thân yêu cầu → màn không biết trạm cũ/mới |
| Khổ | máy chủ nạp `docBoIn` của quầy bằng `import()` (một nguồn) → `du_lieu.kho` | trạm vẽ qua Edge để lấy khổ (thêm hàm trang vẽ + ve.js) |
| Dòng | ~30 máy chủ + ~12 trạm + ~10 màn | ~60 |

Lý do bước 075: nút phải biết trạm đang chạy có hiểu lệnh học khổ không (B3 "nút hiện mờ") — trạng thái này phải nằm cùng chỗ với `may` / `bao_luc`
(trạm báo mỗi nhịp). Bảng lệnh KHÔNG đổi.

- `mayCuaTo('hoc_kho')` → `tem` (mọi chế độ). KHÔNG thêm vào MAY_CUA (Object.values(MAY_CUA) dùng làm danh sách máy ở 4 chỗ).
- `tramNhan(may, diaChi, hoTro)`: lưu `ho_tro` đã lọc (chỉ chữ biết); `loaiSan` bỏ `hoc_kho` khi thân yêu cầu không báo hỗ trợ (lọc theo YÊU CẦU, không theo cột lưu —
  trạm cũ không bao giờ nhận dù cột còn giá trị cũ).
- `quayGuiThu('hoc_kho')`: cột `ho_tro` không có → 409 `TRAM_CHUA_HO_TRO` (lời: "Cần cài lại trạm in…"); đang chờ → 409 `DANG_CHO_HOC_KHO`.
- `inLaiLenh` lệnh học khổ: cùng kiểm hỗ trợ trước khi thêm lệnh.
- `tomTat` thêm `hoc_kho: true|false`.
- Trạm: `M.tsplHocKho({rong,cao,khe})` = `SIZE r mm,c mm\r\nGAP k mm,0 mm\r\nGAPDETECT\r\n`; `inLenh` lệnh `hoc_kho` gửi chuỗi đó tới máy tem (không mở trình duyệt),
  rồi hỏi trạng thái như lệnh thường; lỗi → báo lỗi, không tự làm lại.
- Màn: nút + chữ nhỏ cạnh khối In thử; `!tt.hoc_kho` → `disabled` + chữ "Cần cài lại trạm in…". Danh sách: tên loại "Học khổ tem" (TEN_TO riêng — vòng nút In thử
  vẫn lặp TEN_LOAI).

## Ca thử ↔ Nghiệm thu (cong_cu/thu_TRAMGON1.js)

| Nghiệm thu | Ca |
|---|---|
| A1 gom theo đơn, tóm tắt, vàng, in thử tách | G1–G4, G6, G7 (hàm thuần, số viết tay), V4 (chữ vàng / ✓ Đã in), V6 (nhãn "In thử" / "· App"), D1 |
| A2 mở / thu, In lại đúng id, dòng gộp không có nút | V2 (Node: thu mặc định, không "In lại"), D2–D4 (Chromium, màn thật) |
| A3 5 đơn mặc định; 5 không nút / 6 có nút; máy chủ theo số đơn | G5, V1, V3, D4b; S1–S6 (máy chủ thật: đơn 4 lệnh ở mép 30 không bị cắt; 31 đơn → 30; lệnh thử không dồn; 30 đơn × 4 lệnh đủ; cửa sổ 200 lệnh — mép trên S5, mép dưới S6) |
| A4 khối khác giữ nguyên | D5 (lệnh lỗi vẫn một hàng một lệnh có In lại), D5b (Đơn đang chờ in + Đang chờ / đang in) |
| A5 390 px | D6 (Chromium 390 px: không tràn ngang, ô bấm ≥ 44 px) |
| B1 nút + chữ, quyền, ≤ 1 chờ | H1, H6, H6b (ngay trên / ngay dưới, đang in vẫn tính), H7 (hai người bấm cùng lúc), Q1–Q2, D7, D8 |
| B2 hàng đợi → máy tem, TSPL, lỗi không tự làm lại, không đụng tiền | H2–H4, H8, N1, L1, L3, M1–M4 (trạm thật + máy tem giả) |
| B3 trạm cũ | H5 (không ho_tro → không nhận; lệnh thường vẫn chạy K5), H0 (409 TRAM_CHUA_HO_TRO khi trạm chưa báo), L2 (In lại cũng chặn), H9 (ho_tro lạ = trạm cũ), H10 (thiếu cột 075 vẫn in), H11 (chỉ ghi ho_tro khi đổi), D7 (nút mờ + chữ) |
| B4 hướng dẫn | trang_thai.md mục Hướng dẫn chủ quán |

Đường song song (K4): `inLaiLenh` lệnh thử (tạo lệnh học khổ không qua nút) · `tomTat` may_chan (mayCuaTo) · `donHang` THU_QUA_HAN (nguon thu) · `inTay`
(donCho bỏ nguon thu) · `dong()` `TEN_LOAI[l.loai].toLowerCase()` (ném với loại lạ) · danhSach CTE + KHONG_GIFT.

Luồng hợp lệ KHÔNG bị chặn (K5): trạm cũ (không ho_tro) vẫn nhận bill / tem / pha chế / in thử / gift; In thử 3 loại như cũ (thu_INTHU1 xanh); khối lỗi / chờ giữ.

Đột biến: danh sách ĐẦY ĐỦ và bảng chỗ vá → đột biến ở trang_thai.md (một nguồn — tên ở kế hoạch nháp lúc đầu đã đổi khi viết dot_bien.py).
