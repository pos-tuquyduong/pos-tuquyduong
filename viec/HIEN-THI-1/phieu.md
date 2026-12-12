# HIEN-THI-1 — iPhone: thanh "Xem giỏ" ở màn Bán hàng bị thanh điều hướng đáy + nút giỏ tròn che; rà soát hiển thị mọi màn trên điện thoại

<!-- Phiếu do chat POS bàn 50 soạn 12.12.2026 08:00 (main d03494df, sau #223). Chủ quán báo 07:54 kèm ảnh `anh_loi_chu_quan_12122026.png`
     (iPhone, PWA, 100 % pin): "Bấm thêm món bị lỗi hiển thị, phần trong giỏ bị che. Rà soát hiển thị cẩn thận."
     Việc THƯỜNG (giao diện) → chạy thẳng tới hết, không chờ duyệt. HẠN CỨNG: cổng ĐẠT trước 16:00 T7 12.12 (giờ chốt gộp 20:00). -->

## Lỗi thấy trong ảnh (đo lại trước khi kết luận — K1)
- Màn Bán hàng (chế độ hai trang, điện thoại), giỏ có món: thanh "Xem giỏ · n món · 77.000đ" (`.bh-thanh-gio`) nằm DƯỚI thanh điều hướng đáy;
  nút giỏ tròn ở giữa che chữ. Phía trên có thêm 2 dải: dải cam "Trạm in đang tắt · Trạm in" và dải vàng "Đang bán không kiểm kho".
- Giả thuyết (CHƯA đo): `.bh` cao `100dvh − --chua-duoi − insets` (banHang.css ~142) KHÔNG trừ chiều cao các dải phía trên (dải trạm in ở khung chung,
  dải bán không kiểm kho), nên đáy `.bh` tụt xuống dưới thanh điều hướng. Đo bằng ảnh chụp Playwright 390×844 (giả lập safe-area 47/34) CÓ và
  KHÔNG có từng dải trước khi sửa. Hàng tiêu đề (Tứ Quý Đ… · Tạm dừng · Giao · Màn khách · Kiểu màn) cũng chật — rà cùng.

## Nghiệm thu
- Cách sửa ưu tiên: bố cục co giãn (khung chính là cột flex cao đúng màn hình, `.bh` lấy phần còn lại `flex: 1; min-height: 0`) thay cho phép trừ
  chiều cao cố định — để mọi dải thêm sau này không làm hỏng lại. MỘT chỗ chừa thanh đáy (giữ biến `--chua-duoi`, không thêm số cứng mới).
- Thanh "Xem giỏ" và mọi nút cuối màn (Thu tiền, In, hộp chọn món `KhungChonMon`, màn PIN, popup) luôn nằm TRỌN trên thanh điều hướng và nút tròn,
  ở 3 cỡ 375×667 (không safe-area), 390×844 và 430×932 (safe-area trên 47 / dưới 34), với: 0 / 1 / 2 dải phía trên; giỏ 1 món và 12 món.
- Rà soát ảnh chụp MỌI màn chính trên điện thoại (Hôm nay, Bán hàng — trang món + trang giỏ, Đơn, Khách, Thêm, Kho, Cài đặt, Việc, Trạm in) ở 390×844
  với 2 dải bật: không chữ / nút nào bị che, cắt, tràn ngang. Lỗi nào thấy → sửa nếu nhỏ, ghi Phát hiện nếu lớn. Ghi danh sách ảnh trước / sau vào
  `viec/HIEN-THI-1/anh/`.
- Máy tính bảng / máy tính (≥ 769 px) KHÔNG đổi bố cục (ảnh trước / sau giống nhau).
- Bài thử Playwright tự động: đo `getBoundingClientRect()` — đáy `.bh-thanh-gio` ≤ đỉnh `.bottom-nav` − phần nút tròn nhô lên, ở các tổ hợp trên.
  Đỏ trên main hiện tại (ít nhất ca có dải), xanh sau vá. Đột biến: bỏ `flex:1`/quay lại phép trừ cố định → ĐỎ.
- Không đổi hành vi bán hàng, không đổi bản mẫu `ban_mau_pos/` (chỉ bố cục). `bash ban_mau_pos/chay_thu.sh` vẫn 266/0.

## Phạm vi
- viec/HIEN-THI-1/**
- client/src/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- tu_thu/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng CSS / JSX + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đụng `server/`, KHÔNG sửa bản mẫu, KHÔNG gộp, KHÔNG đụng main. Không tự thiết kế lại màn (mục 9 CLAUDE.md) — chỉ sửa chỗ bị che / tràn.
