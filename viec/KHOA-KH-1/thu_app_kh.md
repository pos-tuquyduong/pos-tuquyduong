# Thư POS → App KH — hợp đồng `/api/kh` v67 (KHOA-KH-1, nháp — chat gửi qua chủ quán)

**Việc là gì:** chủ quán có thể khoá (hoặc đình chỉ tới hết một ngày) tài khoản của một khách. Khi đó cổng `/api/kh` trả mã lỗi MỚI.

**Mã lỗi mới:** `TK_BI_KHOA` — HTTP 403, thân `{ error, code: "TK_BI_KHOA", khoa_den }`.
- `error`: "Tài khoản đang tạm khoá — liên hệ quán để biết thêm" (App hiện nguyên câu này).
- `khoa_den`: giờ Việt Nam tự mở, dạng `YYYY-MM-DDTHH:mm:ss` không hậu tố (đình chỉ tới hết ngày D → `khoa_den` = 00:00 ngày D+1),
  hoặc `null` = khoá tới khi quán mở. Không có lý do khoá.

**Ở đâu:**
1. Mọi cửa "token: có" (và `GET /menu` khi CÓ gửi token).
2. `POST /dang-nhap/mat-khau` khi mật khẩu ĐÚNG, `POST /dang-nhap/xac-minh` khi mã ĐÚNG — không có `token`. Mật khẩu / mã sai vẫn trả lỗi cũ.
3. `POST /dang-nhap/xin-ma` với SĐT đang khoá: trả y như thường nhưng không gửi mã (khách sẽ không nhận được mã).

**App cần làm:** gặp HTTP 403 với `code: "TK_BI_KHOA"` ở cấp ngoài cùng của thân trả lời, ở bất kỳ cửa nào → xoá token trên máy, về màn đăng nhập, hiện `error`; nếu `khoa_den` khác `null` thì thêm
"tới <ngày giờ>" (đọc như giờ `Asia/Ho_Chi_Minh`, xem mục Giờ của hợp đồng).

**Voucher của người đang bị khoá:** voucher chia sẻ được của một tài khoản đang khoá thì không ai dùng được. Báo giá (HTTP 200) ghi nó trong
`voucher_loi[]` / `vouchers_xet[]` với mã voucher MỚI `VOUCHER_TK_KHOA` (khác `TK_BI_KHOA`) — App vẽ mờ + lý do như mọi voucher không dùng được,
KHÔNG đăng xuất người đang dùng.

**Sau khi quán mở khoá:** token cũ → 401 `KH_TOKEN_SAI` (lúc khoá mọi phiên cũ đã hết) — khách đăng nhập lại như thường. Tiền / điểm / gói / voucher giữ nguyên.

**Tương thích:** không cửa mới, không xoá / đổi tên trường. App bản đang chạy vẫn bị chặn đúng ở mọi thao tác (chỉ chưa tự đăng xuất và hiện câu lỗi chung).

Chi tiết: `HOP_DONG_API_KH.md` → "Ghi chú v67", nhật ký v67.
