# GON-MENU-1 — ra soát (C3): ảnh chụp 390 / 1.280 px

Chụp bằng `node viec/GON-MENU-1/chup_man_hinh.js` (máy chủ THẬT `server/index.js` + `client/dist` đã build, kho tạm trong thư mục tạm, đăng nhập chủ quán). Ảnh ở `viec/GON-MENU-1/anh/`.
Lần chụp cuối: sau khi bỏ tiêu đề thừa "In phiếu kho" (vòng 0); các vòng sửa sau đó (import `api` của Settings, câu màn Quản lý trống, `Object.hasOwn`) không đổi giao diện các màn này.

| Màn | 390 px | 1.280 px | Thấy gì |
|---|---|---|---|
| Quản lý | `anh/quan_ly_390.png` | `anh/quan_ly_1280.png` | 5 khối: Khách & thẻ (Hạng thành viên · Điểm & quà · Gói nạp tiền) · Khuyến mãi · Tiền & báo cáo · Nhân viên · Cài đặt quán (7 nút, không còn "In phiếu kho"); không còn "Món & giá" |
| Kho › Thiết lập › Nhóm & giá bán | `anh/kho_nhom_gia_ban_390.png` | `anh/kho_nhom_gia_ban_1280.png` | tab "Nhóm & giá bán" ngay sau "Món & công thức"; bảng Nhóm món (Topping: chữ "nhóm cố định", chỉ Lên / Xuống), số phần tối đa mỗi topping, bảng Quản lý giá bán |
| Kho › Thiết lập › Cài đặt kho | `anh/kho_cai_dat_kho_390.png` | `anh/kho_cai_dat_kho_1280.png` | cuối màn có khối "In phiếu kho" (khổ giấy + số bản từng loại phiếu, nút Lưu) |

Chạy thật trên trình duyệt (cùng lần chụp):
- `/settings?the=products` → `/kho?muc=nhomgia` · `/settings?the=inPhieu` → `/kho?muc=caidat` · `/settings?the=tiers` → vẫn ở Cài đặt.
- Ô tìm Quản lý: "giá bán" → chỉ "Nhóm & giá bán"; "pin" → chỉ "PIN chủ quán".
- Không có `pageerror` nào trong lần chụp.

Chưa thấy / chưa đo: bảng "Nhóm món" ở 390 px có thể tràn ngang (xem `trang_thai.md` Phát hiện 7); hộp "Xoá nhóm" hai bước và nút "Xếp theo bán chạy" chưa bấm thật trên trình duyệt (cần dữ liệu đơn).
