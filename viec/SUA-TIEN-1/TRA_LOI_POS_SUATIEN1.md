# POS → App KH: hợp đồng `/api/kh` v67 (SUA-TIEN-1, chủ quán duyệt 23.12)

Chủ quán chuyển giúp file này cho chat App KH. Chi tiết đầy đủ: `HOP_DONG_API_KH.md` mục "Ghi chú v67" + dòng nhật ký v67.
Số phiên bản lấy kế tiếp của main lúc gộp (main đang 66 → 67; nếu việc khác gộp trước thì số sẽ là số kế tiếp lúc đó).

## Không có cửa mới, không mã lỗi mới, không xoá / đổi tên trường

## 1. `GET /don/:ma` → `mon[].don_gia` (và `mon[].topping[].don_gia`) — ĐỔI NGHĨA, cần App xem lại
- **Trước (v5 – v66):** đơn chưa trả là giá gốc một ly; đơn ĐÃ trả là giá đã giảm hạng / Giờ vàng → `don_gia × so_luong ≠ thanh_tien`.
- **Từ v67:** `don_gia` là giá GỐC một đơn vị ở MỌI trạng thái đơn. Luôn `don_gia × so_luong = thanh_tien` (topping: `don_gia × so_phan ×` số ly).
- Phần giảm vẫn nằm ở `giam` và trên tờ bill `hoa_don[]` (dòng chữ máy chủ dựng) như cũ.
- **App cần làm:** chỗ nào đang hiện `don_gia` của đơn đã trả như "giá sau giảm" → hiện như giá gốc (gạch ngang nếu muốn); giá sau giảm lấy từ bill
  `hoa_don[]`. App không tự tính giá.

## 2. `POST /gio/bao-gia` → `diem_du_kien` — số đổi, nghĩa đúng hơn
- Nay đã TRỪ phần sẽ trả bằng quà chào mừng (đúng bằng `qua_chao_mung_dung_duoc` cùng báo giá) → điểm hứa trên giỏ = điểm cộng thật khi khách trả bằng tài khoản.
- App không phải đổi gì (vẫn hiện số máy chủ trả).

## 3. Giá hạng / đợt / Giờ vàng % (`GET /menu` và báo giá) — chỉ khác 1đ ở giá lẻ
- Máy chủ làm tròn SỐ TIỀN GIẢM tới 1đ rồi lấy giá trừ đi (trước: làm tròn giá sau giảm), và giảm hạng tính theo TỪNG LY (giá ly × số ly).
- Ví dụ: 38.250đ hạng 7 % → mỗi ly giảm 2.678 → 35.572đ/ly (trước 35.573đ); 3 ly = 106.716đ.
- App không phải đổi gì (vẫn hiện số máy chủ trả). App nào tự tính giá xem trước thì đổi theo công thức trên.
