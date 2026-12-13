# KHACH-LOI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/KHACH-LOI-1`; `git status` sạch; `git fetch`: HEAD = FETCH_HEAD = `eefdf20` (không cần kéo).
- `git log --oneline -3` lúc mở phiên:
  - `eefdf20 PHIEU: KHACH-LOI-1 — 2 lỗi 500 cửa khách cũ + mã lỗi 3 nhánh 404 đơn (gộp P26e)`
  - `961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2`
  - `c1945ef PHIEU: TAM-DUNG-BH-2 — SỐ CA thu_TRAMMAC1 = 53 (cách đếm của A16, như TRAM-MAC-1 / TRAM-GON-1)`

## Chọn cách cho nghiệm thu 1 (sửa hay bỏ cửa)
Grep `customersApi` ngoài `client/src/utils/api.js` = 0 chỗ gọi; `get: (id)` ở api.js:491 không ai dùng; chỉ `cong_cu/thu_P3.js:453` gọi `GET /pos/customers/:id`.
**Chọn SỬA, không bỏ cửa:** đổi 2 truy vấn sang `customer_phone` (4 dòng) rủi ro thấp hơn bỏ cửa; thu_P3 canh cửa này; băm mật khẩu / PIN đã bị `boMat` (customers.js:20)
chặn ở MỘT chỗ — bài thử có ca A5 canh để sửa 500 không mở lỗ lộ băm.

## Nghiệm thu — mỗi mục một dòng bằng chứng
1. `GET /customers/:id` hết 500 → `thu_KHACHLOI1.js` A1–A7 (đỏ trên gốc: HTTP 500 "no such column: customer_id"; xanh sau vá).
2. Thêm khách thiếu SĐT / tên → 400 có `code` → B1–B6; luật "không tạo khách ở quầy" không đụng (chỉ thêm `code` vào nhánh 400 sẵn có) — B7, B8 giữ luồng hợp lệ.
   Ghi chú: "500 khi không SĐT" đã hết từ KHACH-APP-1 (customers.js:545 chú thích); chỗ còn thiếu là `code` ở nhánh kiểm đầu `POST /` — đã thêm.
3. 3 nhánh 404 → C1–C4 (orders.js:185 xem, :1905 huỷ qua `huyDonTrongGiaoDich`, :2135 xoá; status + lời giữ nguyên).
4. Đỏ trên gốc → `bang_chung_do.txt` (9 đạt · 13 hỏng trên gốc; 22 đạt sau vá). K5: A2, B7, B8, C5–C7 xanh trên cả gốc lẫn code vá (A2 đỏ trên gốc vì cùng nguyên nhân 500).
5. Không đụng đường tạo đơn / hoàn tiền / ví / điểm: diff chỉ 4 dòng đổi ở GET /:id, 1 dòng `code` ở POST /, 3 dòng `code` ở orders.js (`git diff --stat`).

## Bảng chỗ vá → đột biến (16 tên, `viec/KHACH-LOI-1/dot_bien.py` — 16/16 BẮT, đối chứng XANH)
| Chỗ vá | Đột biến |
|---|---|
| customers.js GET /:id — truy vấn giao dịch | BV-GD-THEO-ID · VS-GD-KHONG-LOC-KHACH · VS-GD-BO-LIMIT · VS-GD-DAO-THU-TU · VS-GD-LAY-THEO-SDT-CHA |
| customers.js GET /:id — truy vấn đơn | BV-DON-THEO-ID · VS-DON-LAN-KHACH |
| customers.js POST / — `code` nhánh kiểm đầu | BV-POST-CODE · VS-POST-CODE-MOT-MA · VS-POST-CODE-NGUOC |
| orders.js 404 xem | BV-404-XEM · VS-404-XEM-DOI-LOI |
| orders.js 404 huỷ (huyDonTrongGiaoDich) | BV-404-HUY · VS-404-HUY-SAI-MA |
| orders.js 404 xoá | BV-404-XOA · VS-404-XOA-DOI-STATUS |

## Phát hiện (không sửa — ngoài Phạm vi / để việc sau)
- `cong_cu/thu_P3.js:455–458`: chú thích "GET /:id 500 có sẵn (Phát hiện)" nay SAI (cửa trả 200). Không sửa trong việc này: đổi thu_P3 dù chỉ chú thích
  khiến cổng A11 đòi mục `## Bài thử cũ sửa` (xanh trên gốc). Đề xuất việc sau: sửa chú thích + đổi ca thành "10/10 đường 2xx" (ca đỏ trên gốc).
- `PUT /:id/don-thu` (orders.js ~2079) đi qua cùng `huyDonTrongGiaoDich` nên cũng nhận `code` mới — không có ca riêng (cần PIN chủ quán); phủ bởi vá chung 1 dòng.
- `GET /` / `GET /:id/children` / `GET /phone/:phone` / `GET /search` còn `res.status(500).json({ error: err.message })` — lộ lỗi nội bộ (LUAT §4); ngoài phiếu.
- Mã 404 "không tìm thấy đơn" vẫn khác nhau ở nơi khác: `KHONG_THAY_DON` (hoaDon.js:164, hangDoiIn.js:82, signup-codes.js:58), không code ở don-mo-rong.js:73,126, damages.js:186, refunds.js:120.
  Ngoài Phạm vi — đề xuất một việc gộp mã.

## Soát độc lập (bước 3 + 8)
Chưa nhờ agent phụ soát KẾ HOẠCH trước khi code (kế hoạch ghi sau khi bài thử + vá đã xong — lệch thứ tự bước 3); thay bằng `/ra-soat` ở bước 8.
