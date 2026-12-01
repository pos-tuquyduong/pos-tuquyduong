# Kế hoạch ANH-MON-2 (viết bổ sung sau khi đã đọc code — việc thường, chạy thẳng, không chờ duyệt)

## Phương án
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| A1 cỡ 1000, không phóng | `coDich = Math.min(canh, rong, cao)` — một dòng, `thuNhoAnh` dùng nó cho cả canvas lẫn khung vẽ | sửa riêng nhánh `vuong` bằng `if` | A ngắn hơn, tách được hàm thuần theo phiếu D1 |
| A2 hạ chất lượng | `thuNhoAnh` nhận thêm `tran` + `ha`; có `tran` thì vòng `[chatLuong, ...ha]`; ảnh hoá đơn KHÔNG truyền `tran` → đường cũ một lần | hàm riêng `thuNhoDuoiTran` bọc `thuNhoAnh` | A: ~14 dòng, mọi nơi vẫn gọi `thuNhoAnh(tep, ANH_MON)`; B thêm một hàm export + sửa chỗ gọi |
| Trần ở màn | hằng số có tên `GIOI_HAN_ANH_MON` cạnh `CO_ANH`, chú thích "cùng số máy chủ"; bài thử khoá client = server | tải trần từ máy chủ qua API | máy chủ chưa có cửa đọc cấu hình ảnh; thêm cửa = thêm hợp đồng (ngoài phiếu) |
| B1 | một dòng `GIOI_HAN_ANH` | — | — |
| E1 | `co_pin: laBam(req.khach.pin_code)` — `xacThucKhach` đã `SELECT *` (khachAuth.js:41) nên không cần đọc thêm | đọc thêm một cột theo `req.khach.id` | A: 0 truy vấn thêm |
| C1 / E2 | một lần tăng PHIEN_BAN (chat đổi 24 → 25 lúc ghép main), "Ghi chú v25" (cả co_pin lẫn ảnh) + sửa câu v21 + dòng nhật ký | — | phiếu |

## Ca thử ↔ mục nghiệm thu
| Mục | Ca |
|---|---|
| A1 | thu_ANHMON2 A1–A5 (hằng số, coDich, canvas 3000×2000 → 1000, 640×480 → 480, cắt giữa); A6 hoá đơn không đổi |
| A2 | thu_ANHMON2 B1–B7, B9 (mức 0,7 → 0,6 → 0,5 → 0,4; dừng ở bản đầu ≤ trần; ranh ≤ / <; hết mức → lỗi; máy không ra WebP) |
| màn Sản phẩm | thu_ANHMON2 B8 (không còn số cứng 400 / 120 KB), thu_ANHMON1 H1–H3 |
| B1 | thu_ANHMON2 S1; thu_ANHMON1 C1 (đúng 200 KB → 200), C2 (+1 byte → 413), C4 (201 KB → 413), C4b (121 KB → 200) |
| C1 / E2 | thu_HOPDONG_KH ca v25 (khối máy đọc `khach.co_pin`, dòng bảng chữ, nhật ký v25, "Ghi chú v25", câu v21 đã đổi) |
| E1 / E3 | thu_ANHMON2 E1 (chưa PIN → false) · E2 (đặt PIN → true) · E5 (quầy xoá → false) · E6 (không lộ pin_code / băm) · E3, E4 (không lẫn khách khác, không theo tham số) |
| D1 | thu_ANHMON2 + dot_bien.py 33 đột biến (có đối chứng) |

## Đường song song cần canh (K4) · luồng hợp lệ phải KHÔNG bị chặn (K5)
- `grep "120 KB|400 × 400|CO_ANH = 400"` khắp server/ client/src cong_cu/ HOP_DONG: đã xử lý hết: `products.js` lời báo 413 (nay lấy số từ GIOI_HAN_ANH), `thu_KHOGON2.js` B2b — chat bàn 43 đã đưa vào Phạm vi; còn `anhMon.js:7` là chú thích lịch sử "trước 120 KB".
- Ảnh hoá đơn (ANH_HOA_DON) đi cùng `thuNhoAnh` → ca A6 khoá: cạnh 1280, một lần JPEG 0,6, nặng bao nhiêu cũng không bị vòng hạ chất lượng chặn.
- Luồng hợp lệ: ảnh 400 cũ ≤ 120 KB vẫn nhận (A1 / C1 của ANHMON1) · ảnh 121–200 KB nay nhận (C4b) · ảnh gốc nhỏ giữ cỡ (A5) · bản đầu đã vừa trần không hạ (B2, B4) ·
  `pin_code` kiểu cũ không băm hoặc rỗng → `co_pin: false` (E7, E8) · `xac-minh` / `PUT /toi` không có `co_pin` (E10) · không token vẫn 401 (E9).
- Hai bài cũ khoá giá trị cũ, nay đã vào Phạm vi và sửa: `thu_KH1.js` E1 (đúng 11 trường `/toi`) và `thu_KHOGON2.js` B2b (`CO_ANH = 1000`); lời báo 413: thu_ANHMON1 C2b / C2c.
