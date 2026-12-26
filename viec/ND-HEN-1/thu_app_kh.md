# POS gửi App KH — hẹn giờ đăng nội dung đã có cửa (`/api/nd` bản 2)

<!-- Máy POS soạn 26.12.2026 (ND-HEN-1). Chat POS gửi SAU KHI đã gộp và máy chủ chạy bản mới. Trả lời thư YEU_CAU_APPKH_GUI_POS_25122026_HENGIO.md. -->

Hợp đồng đầy đủ: `HOP_DONG_API_ND.md` (`PHIEN_BAN: 2`). Chỉ THÊM — App bản đang chạy không gửi `luc` thì mọi câu trả lời giống hệt trước, từng byte.

## Ba cửa
1. **Hẹn giờ:** `POST /api/nd/cap-nhat` gửi `{ ban_goc, ghi_chu?, luc }`, `luc` = giờ Việt Nam `YYYY-MM-DDTHH:mm:ss` (đủ giây, không `Z`, không `+07:00`).
   Trả `{ success, hen: { id, luc, so_muc } }`. Chưa tạo bản mới, nháp còn nguyên.
2. **Danh sách:** `GET /api/nd/hen` (quyền `nd_xem`) → `data[] { id, luc, nguoi, so_muc, khoa[], ghi_chu, trang_thai, ly_do }`. `trang_thai` là `cho` (đang chờ, sớm trước) hoặc `loi` (không
   đăng được, còn hiện 7 ngày). `ly_do` là câu tiếng Việt, hiện nguyên câu cho người dùng.
3. **Huỷ:** `DELETE /api/nd/hen/:id` (quyền `nd_cap_nhat`). Huỷ không đụng tới nháp; nếu nháp đã bị sửa tiếp hoặc bỏ thì nội dung của
   lịch không lấy lại được. Lịch vừa đăng / đã huỷ → 404 `KHONG_TIM_THAY`: tải lại danh sách.

## Mã lỗi mới (đều 400)
- `GIO_HEN_SAI` — sai dạng, đã qua, hoặc xa quá 366 ngày.
- `QUA_NHIEU_HEN` — đã có 20 lịch đang chờ.
- Các mã cũ của `cap-nhat` vẫn như trước: 409 `CO_BAN_MOI_HON`, 400 `KHONG_CO_NHAP`, 413 `QUA_LON`, 403 `KHONG_DU_QUYEN`.

## App cần để ý
- **"Đăng ngay" thì ĐỪNG gửi trường `luc`.** Gửi `luc: null` hay `""` sẽ bị 400 — cố ý, để không lỡ đăng ngay khi người dùng định hẹn.
- **Giờ đăng có thể trễ tối đa khoảng một phút** (máy chủ ngủ lúc tới giờ thì đăng bù khi thức). Nên ghi "khoảng 08:00", đừng đếm ngược tới giây.
- **QUAN TRỌNG — nháp đã hẹn vẫn nằm trong nháp.** Hẹn nội dung Tết cho tuần sau, rồi hôm nay sửa giờ mở cửa và bấm Đăng ngay → nội dung Tết cũng ra khách NGAY (Đăng ngay gộp mọi nháp).
  Hẹn thêm một lịch khác cũng vậy: lịch mới chụp cả các mục của lịch trước. App nên HỎI LẠI khi bấm Đăng / hẹn mà có mục đang chờ ở lịch
  khác (so `khoa[]` của `GET /hen` với danh sách nháp). Người dùng muốn đăng riêng thứ khác thì bỏ nháp các mục đã hẹn (`DELETE /nhap/:khoa`): lịch vẫn đăng đủ vì đã chụp giá trị. NHƯNG đã bỏ
  nháp thì khi HUỶ lịch, hoặc lịch thành `loi` (người hẹn bị khoá, quá 1 MB…), nội dung ấy mất, không cửa nào trả lại — đừng tự bỏ nháp thay người dùng, và nói rõ điều này lúc hỏi.
- Lịch chụp nội dung **lúc bấm hẹn**. Sửa nháp sau đó — kể cả đã Đăng ngay bản sửa — không đổi lịch: tới giờ mục đó về lại nội dung lúc hẹn. Muốn đổi thì huỷ rồi hẹn lại. Nên nói rõ câu này trên màn hẹn giờ.
- Sau khi lịch đăng: nháp giống hệt thì tự hết, nháp đã sửa tiếp thì còn. App đang mở sẵn mà bấm Đăng sẽ gặp 409 `CO_BAN_MOI_HON` như khi có người khác đăng → tải lại rồi làm tiếp.
- Hai lịch cùng một mục, khác giờ: cả hai đều chạy, giờ sau đè giờ trước. "Quay lại bản cũ" không huỷ lịch.
- Lịch chạy dưới tên người đã hẹn: người đó bị khoá hoặc mất quyền "Cập nhật" thì lịch thành `loi`, không đăng.
- Tệp Xuất toàn bộ có thêm `hen[]` (lịch đang chờ); tệp cũ vẫn nhập được. Lịch đã qua giờ lúc nhập → `loi`, không tự đăng. Câu trả lời của nhập có thêm `so_hen`.
- `nhat_ky[]` có thêm bốn việc `hen` · `huy_hen` · `dang_hen` · `hen_loi`, nằm SAU các việc khác — cần đúng thứ tự thời gian thì xếp theo `luc`. Máy đang so danh sách việc cứng thì thêm bốn tên này.
