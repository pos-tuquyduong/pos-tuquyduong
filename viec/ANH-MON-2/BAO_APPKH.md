# Báo chat App KH — ANH-MON-2 (POS, hợp đồng `/api/kh` v25)

**Việc là gì:** ảnh món nét hơn cho trang món App, và App biết khách đã đặt PIN chưa. Chỉ hai thay đổi, không cửa mới, không mã lỗi mới.

1. **`GET /toi` thêm `khach.co_pin`** (true / false) cạnh `co_mat_khau`: khách đã đặt PIN hay chưa. Dùng để bắt đặt PIN sau lần nạp đầu. Không bao giờ trả PIN hay chuỗi băm. Chỉ `GET /toi` có trường này (`xac-minh`, `PUT /toi` không đổi). App cũ bỏ qua được.
2. **Ảnh món `anh` (trong `/menu`) lớn hơn:** quầy giờ thu về tối đa **1000 × 1000** (trước 400 × 400), máy chủ nhận ≤ **200 KB** (trước 120 KB). Vẫn là đường dẫn có phiên bản như v21 — App chỉ cần hiện ảnh vào khung như cũ, không đổi code.
3. **Ảnh quầy tải trước đây vẫn là 400 × 400** và vẫn hợp lệ — món nào quán chưa tải lại ảnh thì vẫn mềm khi phóng; quán tải lại từng món ở Kho › Sản phẩm thì mới nét. POS không tự đổi ảnh cũ.
4. Ảnh gốc nhỏ hơn 1000 thì giữ cỡ gốc (không phóng) — App đừng giả định mọi ảnh đúng 1000 × 1000; luôn đặt khung vuông cố định và để ảnh vừa khung.
