# P17 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/P17` · cây sạch · `git fetch origin viec/P17` → HEAD `eacfe98` = FETCH_HEAD `eacfe98` (bằng nhau, không kéo).
- Chủ quán nhắn giữa phiên "git pull rồi đọc lại phieu.md": fetch lại → vẫn `eacfe98` = `eacfe98`. Phiếu đã đọc là bản có mục "Máy in"
  (`eacfe98`) và B4b "In lại bất kỳ lúc nào" (`4460294`).
- `git log --oneline -3`:
  - eacfe98 PHIEU: P17 — ghi mau may in se mua (XP-Q80BS + Q361U USB+LAN, ve T6 04), ke hoach khong cho may — chu quan 03.12 15:11 — chat ban 45
  - 4460294 PHIEU: P17 — them B4b in lai bat ky don (in loi / in sai / ket / het giay), nhan vien tu thao tac — chu quan 03.12 15:04 — chat ban 45
  - f26c54e PHIEU: P17 — tram in Windows: in thang bill + tem, hang doi, tam dung in don App (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45

- Kho mở ở dạng nông (`is-shallow-repository` = true): bộ kiểm báo đỏ ở thu_BH2 (`bad revision cbbb809`), thu_SAOLUUDEM1, thu_NDAPI1 vì thiếu
  lịch sử commit — không do file của P17. Đã `git fetch -q --unshallow origin viec/P17` (chỉ tải thêm lịch sử, không đổi file), HEAD vẫn `eacfe98`.

## Bước 3 — kế hoạch (đã duyệt)
Kế hoạch `ke_hoach.md` @4345c5d3. Chủ quán duyệt ở 2da0368a: "Duyệt ke_hoach.md @4345c5d3 đúng như viết" — Câu 1 CÓ (hai máy in cắm
dây mạng cùng modem), Câu 2 CÓ (node.exe tải từ nodejs.org + kiểm mã băm, dùng Edge có sẵn, không thư viện mới), Câu 3 CÓ (tem + phiếu in lại
có "IN LẠI · LẦN n"), Câu 4 CÓ (không sửa bản mẫu, ai bán hàng cũng tạm dừng được đơn App), Câu 5 CHẤP NHẬN ~980 dòng.

## Phiên 03.12 — lệnh "P17 tiep": viết code theo kế hoạch đã duyệt
Commit theo thứ tự: 8c710283 (máy chủ: bước 059, hàng đợi, khoá trạm, cửa /api/pos/in) · 100361a1 (thu_P17) · a152fc48 + 47538904 (trạm
tram_in/ + thu_tram) · c2a9e74d (quầy + dist) · 1caea62f (C6 siết) · 7f4477d1 (đột biến).

Cách làm chính (đọc code trong lượt này):
- Máy chủ: `server/utils/hangDoiIn.js` (hàng đợi, thứ tự B1, App lười theo lượt hỏi, quá giờ → LỖI, in lại lần n), `server/utils/khoaTramIn.js`
  (khoá `tram_…`, chỉ giữ SHA-256, đếm lần SAI theo IP), `server/routes/in.js` (3 loại xác thực), `server/utils/soHoaDonIn.js` (số hoá đơn +
  nhật ký in tách từ settings.js — trạm in xong bill ghi ĐÚNG MỘT dòng như đường trình duyệt).
- Quầy: `InvoicePrint.jsx` hỏi `/in/tom-tat` — bật trạm → bấm In gửi lệnh rồi dừng; chưa bật / hỏi lỗi / `epTrinhDuyet` → in qua trình
  duyệt như cũ (Cấm bỏ — giữ nguyên). In lại: chọn từng ly để in tem (B4b). Mẫu bill tách thành `taiLieuBill()` dùng chung — chữ mẫu KHÔNG đổi.
  `ThanhTramIn.jsx` trong `Layout.jsx` (đỏ / vàng mọi màn + tiếng `in_loi`). Màn `/tram-in` (lệnh, In lại, In bằng máy này, tạm dừng đơn App,
  phần chủ quán). Trang `/tram-in/ve` ngoài đăng nhập, không gọi máy chủ.
- Trạm (`tram_in/`): node.exe chính hãng + Edge có sẵn chạy ẩn qua ống (không mở cổng). Trạm mở `/tram-in/ve`, bơm lệnh, chụp từng tờ, trang
  đổi ra ảnh 1-bit → ESC/POS `GS v 0` + cắt mỗi liên (bill) / TSPL `BITMAP` (tem). Hỏi trạng thái máy mỗi vòng (DLE EOT / ESC !?), báo POS
  ≤ 15 giây. In xong hỏi lại máy: hết giấy giữa chừng → báo LỖI, không tự in lại.
- Xem tận mắt tờ trạm vẽ (Chromium máy mây thay Edge): bill 2 liên "IN LẠI · LẦN 2", tem 40×30, phiếu pha chế — đúng mẫu đường trình duyệt.

Bài cũ phải sửa (bài sửa THƯỜNG — bản gốc chạy trên code mới đỏ, §6 mục 9): `thu_AMTHANH1` E2 (danh sách trắng việc thêm `in_loi`, vẫn so
BẰNG), `thu_NDAPI1` A2 (chú thích dặn ghi số dòng thêm: 25 → 26, một dòng gắn `/api/pos/in`). Bằng chứng: `bang_chung_do.txt`.

Kiểm: `npm test` PASS 162 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước: packages.js:196 GET có ghi). `--day-du` PASS 166 · FAIL 0 · CẢNH BÁO 1.
Cùng khuôn cảnh báo đó: `GET /in/tom-tat` và `GET /in/lenh` cũng ghi (qua hàm phụ, phép quét không thấy — K4 TU-CHAY-6) → đã ghi
`// GET-ghi:` + lý do ngay trên route (hàng đợi tính lười theo lượt hỏi; mọi câu ghi có điều kiện, gọi lặp không nhân đôi — B8 canh).

## Phát hiện
- Bước nâng cấp trên nhánh này dừng ở 049 (`server/nang_cap/`: 045, 049; không có 046–048, 050–058). Phiếu cấp số 059 — `chay.js` chạy
  theo thứ tự tên, không đòi liền số, nên 059 chạy được; chỉ ghi để chat biết các số giữa có thể nằm ở nhánh khác.
- `POST /api/pos/settings/invoice/log` (settings.js) không kiểm `order_id` có thật, trả `err.message` ra ngoài (LUAT §4 "không trả lỗi nội bộ").
  Có từ trước, không thuộc P17 — chỉ ghi.
