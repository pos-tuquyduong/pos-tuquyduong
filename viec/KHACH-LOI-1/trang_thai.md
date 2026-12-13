# KHACH-LOI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/KHACH-LOI-1`; `git status` sạch; `git fetch`: HEAD = FETCH_HEAD = `eefdf20` (không cần kéo).
- `git log --oneline -3` lúc mở phiên:
  - `eefdf20 PHIEU: KHACH-LOI-1 — 2 lỗi 500 cửa khách cũ + mã lỗi 3 nhánh 404 đơn (gộp P26e)`
  - `961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2`
  - `c1945ef PHIEU: TAM-DUNG-BH-2 — SỐ CA thu_TRAMMAC1 = 53 (cách đếm của A16, như TRAM-MAC-1 / TRAM-GON-1)`
- Kho phiên này là bản NÔNG (`git rev-parse --is-shallow-repository` = true): lần `npm test` đầu đỏ 3 phép (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) vì thiếu commit `cbbb809`
  (`fatal: bad revision 'cbbb809..HEAD'`), KHÔNG do bản vá. Sau `git fetch --unshallow origin viec/KHACH-LOI-1` cả ba xanh (100/0 · 40/0 · 90/0) và `npm test` toàn bộ: PASS 223 · FAIL 0 · CẢNH BÁO 2.

## Chọn cách cho nghiệm thu 1 (sửa hay bỏ cửa)
Grep `customersApi.get` ngoài `client/src/utils/api.js` = 0 chỗ gọi (api.js:491 chỉ khai báo); `customersApi` nói chung CÓ dùng (`client/src/pages/BanHang/ThanhKhach.jsx:7,42` → `getByQR`).
Chỉ `cong_cu/thu_P3.js:453` gọi `GET /pos/customers/:id`.
**Chọn SỬA, không bỏ cửa:** đổi 2 truy vấn sang `customer_phone` (4 dòng) rủi ro thấp hơn bỏ cửa; thu_P3 canh cửa này; băm mật khẩu / PIN đã bị `boMat` (customers.js:22–24)
chặn ở MỘT chỗ — ca A5 canh để sửa 500 không mở lỗ lộ băm. Đã cân nhắc: cửa này giờ trả `SELECT *` của pos_orders / pos_balance_transactions; cửa chỉ cần `authenticate`
(như `GET /orders`, orders.js:89) nên không tăng quyền so với đường đã có.

## Nghiệm thu — mỗi mục một dòng bằng chứng
1. `GET /customers/:id` hết 500 → `thu_KHACHLOI1.js` A1–A8 (đỏ trên gốc: HTTP 500 "no such column: customer_id"; xanh sau vá).
2. Thêm khách thiếu SĐT / tên → 400 có `code` → B1–B6; luật "không tạo khách ở quầy" không đụng (chỉ thêm `code` vào nhánh 400 sẵn có) — B7, B8 giữ luồng hợp lệ.
   Ghi chú: "500 khi không SĐT" đã hết từ KHACH-APP-1 (chú thích ở customers.js:537); chỗ còn thiếu là `code` ở nhánh kiểm đầu `POST /` — đã thêm.
3. 3 nhánh 404 → C1–C4 (orders.js:185 xem, :1905 huỷ qua `huyDonTrongGiaoDich`, :2135 xoá; status + lời giữ nguyên).
4. Đỏ trên gốc, xanh sau vá → `bang_chung_do.txt` (gốc: 9 đạt · 14 hỏng; vá: 23 đạt · 0 hỏng). K5: B7, B8, C5–C7 xanh trên CẢ gốc lẫn code vá; A2 đỏ trên gốc (cùng nguyên nhân 500) và xanh sau vá.
   Bài cũ xanh: `npm test` PASS 223 · FAIL 0 (xem mục Kiểm cuối).
5. Không đụng đường tạo đơn / hoàn tiền / ví / điểm: diff server/ chỉ đổi 2 câu SELECT (đọc), 1 `code` ở POST /, 3 `code` ở orders.js (`git diff eefdf20^ HEAD --stat`).

## Bảng chỗ vá → đột biến (19 tên, `viec/KHACH-LOI-1/dot_bien.py` — 19/19 BẮT, đối chứng XANH)
| Chỗ vá | Đột biến |
|---|---|
| customers.js GET /:id — truy vấn giao dịch | BV-GD-THEO-ID · VS-GD-KHONG-LOC-KHACH · VS-GD-BO-LIMIT · VS-GD-DAO-THU-TU · VS-GD-LAY-THEO-SDT-CHA |
| customers.js GET /:id — truy vấn đơn | BV-DON-THEO-ID · VS-DON-LAN-KHACH · VS-DON-BO-LIMIT · VS-DON-DAO-THU-TU · VS-DON-BO-ORDER-BY |
| customers.js POST / — `code` nhánh kiểm đầu | BV-POST-CODE · VS-POST-CODE-MOT-MA · VS-POST-CODE-NGUOC |
| orders.js 404 xem | BV-404-XEM · VS-404-XEM-DOI-LOI |
| orders.js 404 huỷ (huyDonTrongGiaoDich) | BV-404-HUY · VS-404-HUY-SAI-MA |
| orders.js 404 xoá | BV-404-XOA · VS-404-XOA-DOI-STATUS |

## Phát hiện (không sửa — ngoài Phạm vi / để việc sau)
- `cong_cu/thu_P3.js:455–458`: chú thích "GET /:id 500 có sẵn (Phát hiện)" nay SAI (cửa trả 200). Không sửa trong việc này: đổi thu_P3 dù chỉ chú thích
  khiến cổng A11 đòi mục `## Bài thử cũ sửa` (xanh trên gốc). Đề xuất việc sau: sửa chú thích + đổi ca thành "10/10 đường 2xx" (ca đỏ trên gốc).
- customers.js còn 400/404 KHÔNG `code` cùng khuôn: `POST /:id/children` nhánh `!name` (:525); 404 "Không tìm thấy khách hàng" ở :206, 268, 403, 459, 502, 534
  (trong khi :291, :311 có code) — LUAT §2 "cùng tình huống → cùng code"; đề xuất một việc gộp mã `KHONG_TIM_THAY_KHACH`.
- `PUT /:id/don-thu` (orders.js ~2079) đi qua cùng `huyDonTrongGiaoDich` nên cũng nhận `code` mới — không có ca riêng (cần PIN chủ quán); phủ bởi vá chung 1 dòng.
- `GET /` / `GET /:id/children` / `GET /phone/:phone` / `GET /search` còn `res.status(500).json({ error: err.message })` — lộ lỗi nội bộ (LUAT §4); ngoài phiếu.
- Mã 404 "không tìm thấy đơn" vẫn khác nhau ở nơi khác: `KHONG_THAY_DON` (hoaDon.js:164, hangDoiIn.js:82, signup-codes.js:58), không code ở don-mo-rong.js:73,126, damages.js:186, refunds.js:120.
  Ngoài Phạm vi — đề xuất một việc gộp mã.
- Khung: phiên cloud mở ở kho nông → 3 bài cần lịch sử git đỏ oan lúc đầu; `git fetch --unshallow` là bước đầu nên làm (đề xuất cho hook mở phiên).

## Soát độc lập — lần 1 (bước 8), báo cáo NGUYÊN VĂN của agent soát
```
KHÔNG ĐẠT (nhẹ: chưa có lỗi tiền hay lộ dữ liệu; hai điều kiện đóng chưa đủ: bài thử bỏ lọt truy vấn đơn, và `npm test` chưa xanh)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KHACHLOI1.js:84,90 + viec/KHACH-LOI-1/dot_bien.py — truy vấn đơn của GET /:id (customers.js:238–244) không có ca khoá `ORDER BY created_at DESC` và `LIMIT 10` — K3.
   (khách A chỉ có 1 đơn lúc gọi A4; truy vấn giao dịch có 3 đột biến, truy vấn đơn chỉ 2; ba đột biến phụ — bỏ LIMIT 10, DESC→ASC, bỏ ORDER BY — đều ra "22 đạt · 0 hỏng" (SỐNG).
   Cần ca khách ≥ 11 đơn + 2 đột biến VS-DON-BO-LIMIT, VS-DON-DAO-THU-TU. Hồ sơ ghi "16/16 BẮT" hứa quá phạm vi thật.)
2. trang_thai.md (mục 4) — không có kết quả `npm test` hay `--day-du`; commit af2f86da ghi "npm test còn 3 phép đỏ chưa truy nguyên" — K1/K7.
3. ke_hoach.md:5 + trang_thai.md "Chọn cách…" — câu "grep `customersApi` ngoài api.js = 0 chỗ gọi" sai chữ: ThanhKhach.jsx:7,42 dùng `customersApi.getByQR`; phải ghi `customersApi.get` — K1.
4. ke_hoach.md:5 — "POST /:id/children đã 400 có code" chỉ đúng một phần: customers.js:525 `!name` KHÔNG có `code`; nhánh `kq.loi` (:541) có — K1/K4.
5. trang_thai.md — số dòng trích trôi: "customers.js:545" thực là 537; "boMat (customers.js:20)" thực là 22–24; "database.js:219–235 pos_orders" thực là 221–251 — K1.
6. trang_thai.md, Nghiệm thu 4 — tự mâu thuẫn: ghi "A2 … xanh trên cả gốc lẫn code vá (A2 đỏ trên gốc…)"; thực tế A2 đỏ trên gốc — K1.

NGHI NGỜ:
- customers.js:347–349 — chú thích "cùng mã với taoKhach bên dưới" chưa đúng 100%: {phone:'abc'} không tên → nhánh kiểm đầu TEN_TRONG, taoKhach xét SĐT trước → SDT_KHONG_HOP_LE.
- customers.js có thêm 404 "Không tìm thấy khách hàng" thiếu `code` ở :206, 268, 403, 459, 502, 534 (:291, :311 có code) — ngoài phiếu, chưa vào Phát hiện.
- GET /:id nay trả `SELECT *` của pos_orders và pos_balance_transactions (trước luôn 500 nên chưa từng lộ). Cửa chỉ `authenticate`; `GET /orders` (orders.js:91) cũng vậy → không tăng quyền. Nên ghi một dòng "đã cân nhắc".
- thu_P3.js:455–458 giờ có chú thích sai — trang_thai đã ghi vào Phát hiện, chấp nhận được.

NGHIỆM THU: 4/5 mục có bằng chứng · mục thiếu: mục 4 (thiếu `npm test` xanh).

CHƯA SOÁT ĐƯỢC: `npm test` / `--day-du` đầy đủ (chạy > 25 phút chưa xong); chạy lại đủ 16 đột biến; `cong.js chay`; thao tác tay trên điện thoại (không có giao diện).

BÀI HỌC:
- KHOÁ: truy vấn có `ORDER BY … LIMIT n` mà phiếu đổi phải có ca "n+1 dòng" + đột biến bỏ LIMIT / đảo thứ tự cho TỪNG truy vấn; hai truy vấn song song thì đột biến phải đối xứng.
- NGUYÊN TẮC: không bàn giao khi `npm test` còn "đỏ chưa truy nguyên"; ghi tên từng phép đỏ + nguyên nhân (K8 chiều ngược).
- NGUYÊN TẮC: lời "không ai gọi" ghi bằng đúng biểu thức grep (`customersApi.get`), không rút gọn thành tên đối tượng (K1).
```
(Các điểm khác agent soát nêu — K3/K4/K5/đường tiền/P1/đơn giản — đều "không lỗi"; ba đột biến phụ của agent là cùng ý với VS-DON-BO-LIMIT / VS-DON-DAO-THU-TU / VS-DON-BO-ORDER-BY.)

## Vòng sửa 1 (sau soát lần 1) — xử lý từng điểm
1. ĐÚNG → thêm ca A8 (khách 12 đơn → recent_orders đúng 10, KL1-C12 … KL1-C03) + 3 đột biến VS-DON-BO-LIMIT / VS-DON-DAO-THU-TU / VS-DON-BO-ORDER-BY, bắt tại A8. Gốc: 9 đạt · 14 hỏng; vá: 23 đạt · 0 hỏng; `SỐ CA` = 23.
2. HẾT HIỆU LỰC → `npm test` đã xanh (PASS 223 · FAIL 0): 3 phép đỏ là do kho nông (xem đầu file), không do diff. Chạy lại sau vòng sửa — kết quả ở "Kiểm cuối".
3, 5, 6. ĐÚNG → sửa trong ke_hoach.md / trang_thai.md (biểu thức grep, số dòng lấy lại bằng grep lượt này, câu về A2).
4. ĐÚNG → ke_hoach ghi đúng :525 không code; thêm vào Phát hiện (ngoài phiếu, KHÔNG sửa).
Nghi ngờ 1: chú thích code đã sửa thành "mã theo trường đang thiếu (cùng bộ mã với taoKhach bên dưới)" (customers.js:348). Nghi ngờ 2, 3: đã ghi Phát hiện / "đã cân nhắc".
