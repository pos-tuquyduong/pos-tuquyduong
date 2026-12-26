# Thư POS → App KH — bán combo trên App (hợp đồng v74)

Chủ quán chuyển giúp sang chat App KH sau khi việc này được gộp.

**Việc gì:** từ v74 App bán được combo (chủ quán duyệt 26.12). Combo là một món giá cố định gồm nhiều ô; mỗi ô có món mặc định và vài món đổi được, có món phải trả thêm (chênh).
Chỉ THÊM trường — App đang chạy không phải sửa gì, không thấy gì khác cho tới khi App làm màn combo.

**App cần làm (chi tiết và ví dụ ở `HOP_DONG_API_KH.md` → "Ghi chú v74"):**
1. **Đọc:** `GET /menu` có khoá mới `combo[]` (cạnh `data`). Không có combo → `[]`. `het_hang: true` thì làm mờ.
2. **Chọn món:** mỗi ô đúng một món; hiện `chenh` của món đổi. Số phải trả LUÔN lấy từ báo giá, App không tự cộng làm số cuối.
3. **Gửi:** dòng giỏ `{ ma, so_luong, ghi_chu, chon: [{ o, ma, co, topping }] }` ở `POST /gio/bao-gia` và `POST /don`. `o` đếm từ 0, gửi đủ mọi ô kể cả món mặc định. Không gửi giá / chênh (gửi là bị từ chối).
4. **Hiện lại:** báo giá `dong[]` và `GET /don/:ma` `mon[]` trả combo thành MỘT dòng có `thanh_phan[]`. Nhận ra combo bằng `thanh_phan`. `hoa_don[]` đã gom sẵn như bill giấy.
5. **Mã / voucher:** chỉ loại tiền, và khi combo cho phép. Không hợp → báo giá vẫn trả tổng đúng, lý do (mã `COMBO_CHI_VOUCHER_TIEN`) ở `ma_giam_loi` / `voucher_loi[]`; `vouchers_xet[]` cho biết cái nào nên làm mờ.
6. **6 mã lỗi mới** `COMBO_*`: hiện nguyên `error`. Lỗi hết hàng nêu mã của MÓN thiếu, không phải mã combo.

**Trả lời hai câu App hỏi 25.12:**
- (a) Cỡ: CỐ ĐỊNH theo từng lựa chọn. Khách không tự đổi cỡ; quán muốn cho lên cỡ L thì tạo thành một món đổi riêng.
- (b) Topping: như món lẻ, giá thường, trần `topping_toi_da_phan` chung. Món thuộc nhóm đang tắt trên App vẫn có thể nằm trong combo nhưng không có ở `data[]` → App ẩn phần topping của món đó.

**Để App thử màn:** POS xuất được gói mẫu có đơn combo bằng `node cong_cu/khop/chay.js --chi CB --xuat <thư mục>` (đơn CB01…CB18 phía App).

**Sửa chữ App báo:** mục `GET /thong-bao` ghi nhầm "v67" cho tin đăng nhập tại quầy → nay ghi đúng v73.
