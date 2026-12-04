# GIAO-MA-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/GIAO-MA-1`. Cây sạch lúc đầu. `git fetch origin viec/GIAO-MA-1` xong; HEAD và FETCH_HEAD cùng `9efbd48` → không cần kéo.
- Hai SHA: `9efbd48` · `9efbd48`
- `git log --oneline -3`:
  - `9efbd48 PHIEU: GIAO-MA-1 — kho ma giam phi Ahamove, tu gan khi tien mon >= nguong, cho khach / quan giu (Opus, cho duyet ke hoach, sau GIAO-MA-TAI-1) — chu quan duyet mau 03.12 14:40 — chat ban 45`
  - `883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2`
  - `e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2`
- Thấy commit `PHIEU: GIAO-MA-1` (đầu tiên, `9efbd48`).
- Phiên chạy model cấu hình `claude-sonnet-5-5` (phiếu soạn cho Opus): ghi để chat soát biết nếu kết quả khác tay.

## Tiến độ
- Bước 2 (đọc) xong · Bước 3 (kế hoạch) `ke_hoach.md` viết xong → **DỪNG ở bước 3** (phiếu: "Chờ duyệt kế hoạch"). Chưa sửa code, chưa viết bài thử.
- Kế hoạch có câu hỏi MỚI (dưới) → theo mục "Cách duyệt kế hoạch" của phiếu, chat POS KHÔNG duyệt thay mà hỏi chủ quán.

## Câu hỏi
1. **Tài liệu Ahamove về mã khuyến mãi chưa đọc được (phiếu B2 → "không đọc được → `## Câu hỏi`").** Máy mây không mở được `developers.ahamove.com`
   (DNS `ENOTFOUND` — host ngoài danh sách mạng của phiên). Chỉ có bản tóm tắt tìm kiếm: `promo_code` (chuỗi, tùy chọn, cấp cao nhất) ở cả
   `POST /v3/orders/estimates` lẫn `POST /v3/orders`. **Chưa biết:** (a) `total_price` ở phản hồi estimates / tạo chuyến đã trừ mã chưa, `total_fee` có phải phí
   trước mã; (b) mã sai / hết hạn → Ahamove báo 4xx hay lặng lẽ bỏ qua; (c) estimates có áp mã không. Kế hoạch (phương án A) cần (a) + (c) đúng; (b) quyết cách phát hiện
   "mã hỏng". **Đề xuất:** chat thử Ahamove (khuôn `claude/LUAT_THU_AHAMOVE.md`, bản thử, không sửa code) chạy MỘT lần estimates không mã / có mã thật trên khoá thử rồi dán
   hai thân trả lời (đã che SĐT / địa chỉ) vào đây; hoặc mở host `developers.ahamove.com` cho phiên máy để máy đọc trang. Nếu estimates BỎ QUA mã → dùng phương án B của kế hoạch 3.1
   (chủ quán nhập "giảm X đồng" cho từng lô mã) — cần chủ quán xác nhận vì số khách thấy khi đó là số chủ quán khai, không phải số Ahamove báo.
2. **Phiếu dặn chạy SAU `GIAO-MA-TAI-1` (cùng `giaoHang.js` / `ahamove.js`) và "ghép main mới nhất trước khi làm" — nhưng máy không thấy việc đó:** `viec/` không có thư mục
   `GIAO-MA-TAI-1`, `grep GIAO-MA-TAI` toàn kho chỉ khớp phiếu này, `TIEN_DO_POS.json` không có, nhánh `origin` chỉ có `viec/GIAO-MA-1`; gốc là main `883f237`. Luật máy không
   được `git merge`. **Đề xuất:** nếu `GIAO-MA-TAI-1` còn đang làm → chủ quán / chat gộp xong rồi mới mở lại phiếu này từ main mới (số dòng trong kế hoạch sẽ trôi — đã ghi bằng tên hàm
   ngoài các chỗ trích dòng); nếu việc đó bị bỏ / đổi tên → báo máy để làm tiếp từ `883f237`.
3. **Xin thêm vào Phạm vi:** `server/utils/donThu.js` (dọn dữ liệu thử: phân loại MỌI bảng ở `BANG_KHONG_DON` / `THU_TU_XOA`, `donThu.js:52-57`). Bảng mới của bước 051
   (`pos_ma_ahamove`, `pos_ma_ahamove_dung`) mà không phân loại ở đó thì bộ kiểm / dọn dữ liệu thử có thể đỏ hoặc sót. Phiếu không liệt kê file này. (Luật mục 8: bước 051 đã
   chia sẵn; chỉ xin thêm file, không đổi bước.) Cũng cần xác nhận: màn thẻ "Giao hàng" (nơi hiện dải "sắp hết") nằm trong `client/src/pages/**`? (`QuanLy/menu.js:30` trỏ `/giao-hang`.)

## Soát kế hoạch (agent phụ chỉ đọc)
(chờ kết quả — ghi bên dưới khi có)

## Phát hiện
- Các bài `cong_cu/thu_GIAO1.js` (:149) … đặt `AHAMOVE_BASE_URL` trỏ về một máy Ahamove giả dựng trong bài. CHƯA đọc kỹ máy giả nằm ở đâu (riêng từng bài hay dùng chung) — lúc làm thật phải đọc rồi mới quyết thêm `promo_code` vào đâu (K1).
