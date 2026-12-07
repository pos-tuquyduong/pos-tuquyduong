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
