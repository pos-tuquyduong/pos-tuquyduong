# ANH-APP-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/ANH-APP-1 · cây sạch · HEAD 21301d1 · FETCH_HEAD 21301d1 (bằng nhau, không kéo)
```
21301d1 PHIEU: ANH-APP-1 — anh nhom / hang / goi nap / qua / o co dinh + thong tin quan sang App KH (hop dong v43), gop ANH-O-1
7842b1f Merge pull request #185 from pos-tuquyduong/viec/WALLET-1
9019678 WALLET-1: chat ban 48 — HEAD DA KIEM 7c1016ee
```

## Nguyên nhân A1 (file:dòng, đọc ở gốc 21301d1)
- `client/src/pages/BanHang/BanHangMoi.jsx`: tab Topping là nút chữ riêng (`NHOM_TOPPING = 'topping_rieng'`), không bọc ô ảnh như tab nhóm thường → màn Bán hàng
  không bao giờ vẽ ảnh Topping. Sửa: `NutTab` (AnhMon.jsx) với `anh={anhNhom[dsRieng[0].category]}` (mã nhóm thật, không mã cứng).
- `client/src/pages/Kho/DanhSachMon.jsx`: bấm ✎ nhóm CỐ ĐỊNH (Topping) chỉ mở khối "số phần tối đa" — không có ô ảnh (ô ảnh nhóm chỉ ở khối nhóm thường)
  → chủ quán không gắn được ảnh Topping. Sửa: một biến `oAnhNhom` dùng cho cả hai khối.

## Chỗ vá → đột biến (viec/ANH-APP-1/dot_bien.py, 49 đột biến)
| Chỗ vá | Đột biến |
|---|---|
| `server/nang_cap/074_anh_the_them.js` — bảng pos_anh_the_them | BV-074-BANG, VS-074-KHOA |
| `server/utils/anhThe.js` — loại `o` (O_CO_DINH, bảng mới) | VS-O-BANG-071, VS-O-KHOA-KE-THUA, VS-O-SAI-SO |
| `server/utils/anhThe.js` — loại `qua` | VS-QUA-BANG-071 |
| `server/utils/anhThe.js` — kemAnh / xoaTheoMa theo bảng của loại | VS-KEM-ANH-BANG-071, VS-XOA-THEO-MA-BANG-071 |
| `server/utils/anhThe.js` — anhOCoDinh | BV-ANH-O-CO-DINH |
| `server/routes/products.js` — gan 'o', GET /nhom o_co_dinh | BV-O-GAN, BV-NHOM-O-CO-DINH |
| `server/routes/rewards.js` — gan 'qua', GET / kèm anh, DELETE xoá ảnh cùng giao dịch | BV-QUA-GAN, BV-REWARDS-DS-ANH, BV-XOA-QUA-ANH, VS-XOA-QUA-NGOAI-GD, VS-TAT-QUA-CUNG-XOA-ANH |
| `server/routes/backup.js` — BANG_KHONG_XUAT_EXCEL | BV-SAO-LUU-MIEN |
| `server/routes/kh/index.js` — /hang anh | BV-HANG-ANH, VS-HANG-LOAI-SAI |
| `server/routes/kh/index.js` — /goi-nap anh | BV-GOINAP-ANH |
| `server/routes/kh/index.js` — /menu nhom_ds | BV-NHOM-DS, VS-NHOM-DS-MOI-NHOM, VS-NHOM-DS-THU-TU, VS-NHOM-DS-LO-ID |
| `server/routes/kh/index.js` — /menu o_co_dinh | BV-MENU-O |
| `server/routes/kh/index.js` — GET /quan | BV-QUAN, VS-QUAN-RONG, VS-QUAN-KHONG-CAT, BV-QUAN-TRAN |
| `server/utils/doiQua.js` — /qua anh | BV-QUA-ANH |
| `client/src/pages/BanHang/AnhMon.jsx` — NutTab | VS-NUTTAB-LUON-NULL, VS-NUTTAB-LUON-O-ANH |
| `client/src/pages/BanHang/AnhMon.jsx` — OAnhCoDinh | VS-O-CO-DINH-MA-CUNG, VS-O-CO-DINH-LOI-TREO, VS-O-CO-DINH-LOAI |
| `client/src/pages/BanHang/AnhMon.jsx` — biểu tượng quà | BV-BIEU-TUONG-QUA |
| `client/src/pages/BanHang/BanHangMoi.jsx` — 4 ô (Topping, Tất cả, Nạp, Thẻ) + anhO | BV-TAB-TOPPING-ANH, VS-TAB-TOPPING-MA-CUNG, BV-TAB-NAP, BV-TAB-THE, BV-TAB-TAT-CA, BV-SET-ANH-O |
| `client/src/pages/CaiDat/GoiNap.jsx` — ô Nạp tiền | BV-GOINAP-O |
| `client/src/pages/CaiDat/HangThe.jsx` — ô Thẻ thành viên | BV-HANGTHE-O |
| `client/src/pages/Kho/DanhSachMon.jsx` — ô Tất cả + ô ảnh nhóm cố định Topping | VS-KHO-O-MOI-NGUOI-SUA, BV-KHO-TOPPING-ANH, VS-KHO-TOPPING-LOAI-O |
| `client/src/pages/Settings.jsx` — ô ảnh quà ở Kho quà | BV-SETTINGS-QUA |
| `client/src/utils/api.js` — đường ghi o / qua + oCoDinh | BV-API-O |

## Phát hiện (ngoài phạm vi / chờ chủ quán — KHÔNG sửa trong việc này)
1. **Thông tin quán của `/quan` chưa có chỗ sửa trên màn POS.** `store_name` / `store_address` / `store_phone` chỉ được gieo một lần (`server/database.js:1173-1175`,
   khi pos_settings rỗng); không màn nào ghi lại ba khoá này (grep `store_name` trong `client/src`: chỉ đọc). "In bill & tem" lưu chữ tên quán / địa chỉ vào
   `invoice_chu_ten_quan` / `invoice_chu_dia_chi` (`client/src/pages/InvoiceSettings.jsx` `chuHdThanhCaiDat`, `client/src/utils/hoaDon.js:47,60`) — bản riêng của
   tờ in, địa chỉ + SĐT gộp một dòng. Theo phiếu, `/quan` đọc đúng store_* (đã ghi rõ trong hợp đồng v43 + thư App). Đề xuất việc sau: ô "Thông tin quán" ở
   Quản lý › Cài đặt quán (tên, địa chỉ, SĐT, Zalo, email) ghi store_* — `/quan` tự có, không đổi hợp đồng.
2. **Giá trị gieo `store_name` = "TÚ QUÝ ĐƯỜNG"** (thiếu dấu móc: "TÚ" thay vì "TỨ") ở `server/database.js:1173`. Nếu production còn giá trị gieo này, App sẽ hiện
   sai tên quán từ `/quan`. Chủ quán kiểm trên production; sửa giá trị là việc của ô sửa ở mục 1 (máy không sửa dữ liệu thật).
3. Zalo / email quán: POS chưa có ô nhập — `/quan` trả `null` (phiếu: để việc sau).
4. Thêm bảng `pos_anh_the_them` vào `BANG_KHONG_XUAT_EXCEL` (`server/routes/backup.js`): cùng lý do và cùng khuôn chủ quán đã duyệt cho `pos_anh_the` (ANH-THE-1,
   07.12 cách 1) — ảnh vượt ô Excel; mất thì tải lại. Chú thích backup.js ghi bảng mới phải nêu lý do — đã ghi. Chủ quán xác nhận lại khi duyệt.
5. "Xoá quà" ở Kho quà là ẩn mềm (is_active = 0) — ảnh xoá cùng giao dịch theo phiếu. Nút bật / tắt (PUT is_active) GIỮ ảnh (tắt tạm rồi bật lại còn ảnh) — chủ ý,
   có ca B3f + đột biến VS-TAT-QUA-CUNG-XOA-ANH.
6. Chưa có `anh` (phiếu không đòi): mệnh giá gift card trên App (`/gift-card`), `/qua-da-doi`, `hang` trong `/toi`; tab Gift card ở màn Bán hàng vẫn chữ trần.
7. Neo đột biến của `viec/ANH-THE-1/dot_bien.py` trỏ câu SQL cũ của anhThe.js (nay viết bằng `${B}`) — bộ đột biến của việc cũ, không chạy trong cổng việc này.

## A7 — chủ quán thử tay trên điện thoại (đăng nhập tài khoản chủ quán)
1. Kho › Thiết lập › Món & công thức → bấm ✎ cạnh nhóm **Topping** → bấm ô ảnh, chọn một ảnh → mở màn Bán hàng: tab **Topping** có ảnh nhỏ trước chữ.
2. Quản lý › Khách & thẻ › Gói nạp tiền → ô "Ảnh ô "Nạp tiền" ở màn Bán hàng" → chọn ảnh → màn Bán hàng: tab **Nạp tiền** có ảnh. (Làm tương tự ô Tất cả ở
   Món & công thức, ô Thẻ thành viên ở Hạng thành viên.)
3. Quản lý › Khách & thẻ › Điểm & quà › thẻ Kho quà → bấm ô ảnh trước tên một quà → chọn ảnh → ảnh hiện ở dòng quà. Mở trên trình duyệt
   `https://www.pos-tuquyduong.io.vn/api/kh/quan` → thấy tên / địa chỉ / SĐT quán (Zalo, email = null).
