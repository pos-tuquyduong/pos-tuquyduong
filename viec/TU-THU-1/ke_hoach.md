# TU-THU-1 — kế hoạch

Việc hạ tầng kiểm, không chờ duyệt. Kế hoạch ghi phương án đã chọn và ánh xạ ca ↔ nghiệm thu.

## Phần 1 — dựng máy chủ an toàn (A1)
- **A (chọn):** `cong_cu/gia_lap/chay.js` THÊM `main(moThu)` + xuất khi bị `require` (cha / con giữ nguyên: `node cong_cu/gia_lap/chay.js` chạy như cũ,
  không đổi tham số / biến môi trường). Bộ tự thử `require` file đó → phép A1 (từ chối khi thấy biến máy thật) chạy NGAY; `main({ thuMuc })`
  dựng máy + dữ liệu mẫu trên kho tạm rồi trả `{ goc, ctx, db }`. ~10 dòng.
- B: bộ tự thử tự sinh tiến trình con `node chay.js` rồi đọc cổng — phải thêm cờ / cách in cổng (đổi cách bật chay.js → phải báo App KH), khó lấy `db` để
  đối chiếu số. Bỏ.
- Rủi ro: App KH sẽ ghép gia_lap — `main` là điểm ghép mới; khoá bằng ca G1 + đột biến `VS-main-thieu-db`.

## Phần 2 — khung chạy + báo cáo (A1, A3)
- **A (chọn):** Node + Playwright (`playwright` 1.63.0 devDependency, cùng bản trình duyệt có sẵn `/opt/pw-browsers` — `npm ci` không tải trình duyệt).
  `cong_cu/tu_thu/chay.js` (bộ chạy + bộ công cụ `t`), `bao_cao.js` (HTML), kịch bản `kich_ban/NN_<tên>.js`. Dùng `client/dist` có sẵn trong git
  (Express phục vụ thẳng — đúng thứ quầy chạy); sửa `client/src` thì build trước như mọi việc.
- B: Python Playwright — phải gọi API / đọc kho qua đường khác, hai ngôn ngữ. Bỏ.
- Khoá mạng: `fetch` tiến trình chỉ 127.0.0.1 / localhost; trình duyệt `route` chặn ngoài nội bộ; Ahamove GIẢ cục bộ; cổng QR SePay với khoá GIẢ +
  webhook ký tới chính máy tự thử.

## Phần 3 — kịch bản (A2)
| Nghiệm thu A2 | Kịch bản (bước) |
|---|---|
| đăng nhập các vai | 01 (sai mật khẩu, nhân viên, chủ quán, đăng xuất) — 2 khung |
| món, topping, ghi chú, tiền mặt, in xem trước, in lại | 02 — 2 khung |
| voucher, khách tạo, PIN, nạp ví, đổi quà | 03 |
| mã, chuyển khoản giả, hạng | 04 — 2 khung |
| Đơn hàng + huỷ + hoàn | 05 — 2 khung |
| Kho: nhận hàng, pha chế, kiểm kê tối, sửa hàng loạt | 06 |
| Giao hàng (Ahamove GIẢ) | 07 |
| Cài đặt chính | 08 (Giờ hoạt động: ô sai đỏ + không ghi; đúng → lưu · Điểm thưởng tắt / bật) |
| Màn khách | 09 (ghép, lúc thu, cảm ơn, thu hồi) |
Mỗi bước: ảnh + chữ xanh / đỏ + số khớp máy chủ (`t.bang` với `t.db`).

## Phần 4 — bài thử
- `cong_cu/tu_thu/thu_tu_thu.js` (không trình duyệt, chạy trong `npm test`): G1 gia_lap main · N1/N2/N3 khoá mạng · A1/A2 Ahamove giả · B1 chữ ký
  ngân hàng giả qua `server/utils/sepay.js kiemBao` · R1 báo cáo · K1 danh sách kịch bản đủ màn A2. Đỏ trên gốc (0/9).
- `viec/TU-THU-1/dot_bien.py` (A7): bản sao thật, đối chứng xanh trước; `BV-nut-da-nhan-tien` (client, dựng lại dist trong bản sao) → ✗ đúng bước 02
  "Đã nhận tiền"; `VS-bo-qua-tien-ve` (máy chủ) → ✗ đúng bước 04 "khách chuyển khoản"; 6 đột biến khung, mỗi cái ✗ đúng một ca của thu_tu_thu.
- A5: chạy cả bộ 3 lần liền, ghi giây.

## Ca ↔ nghiệm thu
A1 → G1, N1, N2, A1, B1 + đột biến VS-main-thieu-db, VS-noi-bo-tien-to, BV-khoa-fetch, VS-xoa-bien-sot-sepay, VS-ky-thieu-gio ·
A2 → 9 kịch bản màn + 00_chan_mang (73 bước) + K1 · A3 → R1 + BV-thoat-html-ly-do + mã thoát 1 khi đột biến (dot_bien kiểm `ma in (0,1)` + dòng tổng) ·
A4 → README + K1 · A5 → 3 lần chạy · A6 → không có trong npm test / cổng (chỉ thu_tu_thu nhẹ) · A7 → BV-nut-da-nhan-tien, VS-bo-qua-tien-ve.

## Soát kế hoạch (agent phụ, 04.12) → đã xử lý
- Biến máy thật A1 không chặn: `KH_JWT_SECRET`, `KH_HOST` → `ahamove_gia.js` xoá thêm `KH_JWT_* / KH_HOST` (ca A1, đột biến VS-xoa-bien-sot-kh).
  `NODE_ENV`, `DB_PATH` chỉ đổi lời lỗi / dòng log (`server/index.js` — đọc) → để nguyên.
- Trình duyệt: preconnect phông chữ, service worker không qua `route()` → proxy chết 127.0.0.1:9 + miễn 127.0.0.1 / localhost (kịch bản 00_chan_mang,
  đột biến BV-trinh-duyet-proxy). Luật phân giải tên thử trước: vô tác dụng khi máy có proxy (đã đo) → bỏ.
- Node `http / https / net` không qua `fetch` → khoá `dns.lookup` + `dns.promises.lookup` chỉ localhost (ca N3, đột biến BV-khoa-dns).
- A2 "số khớp máy chủ": kịch bản đăng nhập thêm đối chiếu tên hiển thị + `last_login` (sai mật khẩu không ghi, đúng thì ghi).
- A3 "chạy ở máy cát chat POS": máy không làm được → CHƯA KIỂM.

## Đường song song (K4)
- Mọi đường ra ngoài của tiến trình: `fetch` (khoá); `grep "require('axios')|require('https')|https.request|http.request|web-push|zalo" server` → không
  chỗ nào (chỉ `@libsql` ở `database.js`, gia_lap trỏ về file kho tạm qua `ketNoiKho`); trình duyệt (route chặn). Biến cổng của máy thật: xoá trước khi
  máy chủ nạp.
- gia_lap: đường cha / con giữ nguyên (`require.main === module`).

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- `node cong_cu/gia_lap/chay.js` chạy như cũ — `--day-du` chạy giả lập xanh.
- fetch 127.0.0.1 vẫn đi (ca N2 vế sau).
