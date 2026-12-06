# DON-GOP-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: `viec/DON-GOP-1` · `git rev-parse --short HEAD` = `392b4e8` · `FETCH_HEAD` = `392b4e8` (bằng nhau, không kéo gì) · kho nông (shallow) = true nhưng không lệch.
```
392b4e8 PHIEU: DON-GOP-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)
03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c
```
- Có commit `PHIEU: DON-GOP-1` (392b4e8).

## Ghi chú phiên
- Người gác chặn `mcp__claude-artifacts__read_artifact` → KHÔNG đọc được trang mẫu tab ⑦ trên Artifact; làm theo chữ của phiếu A1–A11. Chủ quán nên đối chiếu bản mẫu mới (`ban_mau_pos/ban_mau_pos.html`) với trang đó.
- Người gác chặn lệnh ghép nhiều lệnh một dòng (`a; b; c`) — dùng mỗi lệnh một lần gọi.

## Câu hỏi
(chưa có)

## Phát hiện
- Màn Bán hàng thật KHÔNG có dãy bill "chờ thu" (grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng), nên nút "Mở ở Bán hàng" chỉ đưa về màn Bán hàng. Đơn Chưa thu / nợ cũ vẫn còn trong dữ liệu; nút "Xác nhận TT" (pay-debt) ở khung chi tiết đơn giữ nguyên như hôm nay (luật 6.6: hiện đúng như dữ liệu, không mở rộng) — chủ quán quyết sau có bỏ không.
- `Layout.jsx` còn `{ to: '/don-app', icon: Bell }` (icon theo đường dẫn) — cấm sửa trong việc này; vô hại sau khi bỏ mục menu.
- `Orders.jsx` ô lọc theo sản phẩm (`filterProduct`) đọc `o.items` nhưng `GET /orders` không trả `items` → chọn sản phẩm là mất hết đơn (lỗi có từ trước, ngoài phạm vi).
