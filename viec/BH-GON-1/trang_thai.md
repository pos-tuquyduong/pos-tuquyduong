# BH-GON-1 — trạng thái

## Ảnh hưởng (rà trước khi viết)
- ĐỔI: khung chiều cao màn Bán hàng ở mọi cỡ máy; 100vh → 100dvh ở body, .app-layout, .sidebar, .login-container; vị trí nút chương trình; máy tính bảng dựng đứng; chỗ nút 🔔 và dải trạm in ở điện thoại, chỉ màn Bán hàng.
- GIỮ NGUYÊN: luật bật / bỏ chương trình, giá, giỏ, cách thu tiền, đơn, máy chủ, `/api/kh`, quyền; máy tính dùng chuột hàng nhóm vẫn xuống dòng; quán một hộ giữ nút 🔔 nổi kéo được.

```
VIỆC:        BH-GON-1 — màn Bán hàng hết bị che, nút chương trình cùng hàng nhóm món
ĐÃ SỬA:      BanHang/NutChuongTrinh.jsx, BanHangMoi.jsx — một hàng: nhóm món → chương trình → Nạp / Gift / Thẻ, đang bật thì đứng đầu, tự kéo tới nhóm đang chọn
             BanHang/banHang.css, index.css — khung cao đúng phần nhìn thấy (100dvh), .bh lấy phần còn lại sau mọi dải ở mọi cỡ máy
             BanHang/tinh.js — máy tính bảng dựng đứng (còn < 600 px cạnh thanh bên) = hai trang Món ↔ Giỏ
             Layout.jsx, DaiHo.jsx, ThanhTramIn.jsx — điện thoại: 🔔 trong dải tên hộ, dải trạm in một dòng
             ban_mau_pos — bản mẫu và đặc tả theo cùng; dựng lại client/dist
BÀI THỬ:     10 bài trên gốc ĐỎ (bang_chung_do.txt), sau sửa XANH; bản mẫu 578 đạt (trước 576)
ĐÃ RÀ K4:    grep "100vh" client/src → mọi height / min-height đều có dòng 100dvh cuối (bài HIENTHI1 A13 khoá); đo 11 cỡ máy × 22 cảnh = 242 màn: 0 lỗi (trước: 10 màn lỗi)
CHƯA KIỂM:   iPhone, iPad thật (giả lập đúng số đo 873 / 932 của ảnh chủ quán gửi)
GIT:         HEAD bên dưới
BÀI HỌC:     KHOÁ 1 (A13: cấm chốt chiều cao bằng 100vh) · NGUYÊN TẮC 0 · BỎ 0
```

SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: 6946e038

Đột biến 13/13 BẮT, đối chứng xanh: BV-KHUNG-100VH · BV-TRANG-100VH · VS-TRU-CUNG · VS-BANG-DUNG · VS-BIEN-768 · VS-RONG-BEN · VS-KEO-NGANG · BV-HAI-HANG · VS-DANG-BAT-O-CUOI · VS-KHONG-CT-MAT-NHOM · VS-CHUA-KHAI-52 · VS-CHUONG-MOI-MAN · VS-DAI-QUEN-CHUONG.
