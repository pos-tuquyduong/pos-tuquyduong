# Trạng thái GON-MENU-2

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/GON-MENU-2`; HEAD = FETCH_HEAD = `55aaed0` (không cần kéo). `git log --oneline -3` lúc mở phiên:
```
55aaed0 PHIEU: GON-MENU-2 — phieu (chat ban 44, 01.12)
00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7
```
Kho mây mở ở dạng nông (`--is-shallow-repository` = true) nên hai phép dùng lịch sử git (thu_BH2 G1, thu_NDAPI1 A2) đỏ oan; đã `git fetch --unshallow origin viec/GON-MENU-2` (chỉ tải lịch sử, không đổi file) — sau đó xanh.

## Bảng "chỗ vá → đột biến" (viec/GON-MENU-2/dot_bien.py — 61 đột biến, BẮT 61 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | VS- (vá sai) | BV- (bỏ vá) |
|---|---|---|
| NhomGiaBan.jsx: bỏ bảng Nhóm món + ToppingToiDa (A1) | — | BV-NHOM-MON-LAI-O-GIA-BAN · BV-TOPPING-LAI-O-GIA-BAN |
| DanhSachMon.jsx: hai công tắc hiện quầy / App (A2) | VS-CONG-TAC-SAI-TRUONG · VS-CONG-TAC-SAI-ROUTE · VS-CONG-TAC-DONG-BUT-CHI · VS-CONG-TAC-KHONG-KHOA-QUYEN | BV-LAM-GIU-MO |
| DanhSachMon.jsx: bút chì cho nhóm Topping + số phần tối đa (A2) | VS-BUT-CHI-BO-TOPPING · VS-TOPPING-CO-O-DOI-TEN · VS-TOPPING-NHAN-NHOM-THUONG | BV-TOPPING-KHONG-VE · BV-GIU-VIEC-NHOM-CU |
| DanhSachMon.jsx: dòng "Khách thấy trên App" (A2) | VS-XEM-TRUOC-MOI-NGUOI · VS-XEM-TRUOC-DOI-CHU · VS-XEM-TRUOC-THIEU-SO-MON | — |
| Kho/index.jsx + NhomGiaBan.jsx: tab "Giá bán", câu đầu trang (A3) | VS-TAB-TEN-CU · VS-TAB-KHONG-QUYEN · VS-TAB-DOI-MA · VS-CAU-DAU-TRANG-CU · VS-DAU-TRANG-CU-LOI-THE-PRODUCTS | — |
| NhomGiaBan.jsx: giữ bảng giá + tick voucher + MỘT nút lưu (A3, K5) | VS-HAI-NUT-LUU | BV-TICK-VOUCHER-MAT · BV-NHOM-DAC-BIET-MAT |
| menu.js: ô tìm chỉ nút của Quản lý (B1) | VS-O-TIM-MAT-NUT-QUAN-LY | BV-TRA-LOI-TAT-O-TIM |
| menu.js: Quản lý 4 khối, lối Hoàn tiền / Hôm nay giữ (B2, K5) | VS-LOI-HOAN-TIEN-MAT · VS-HOM-NAY-MAT · VS-BO-NUT-GOI-NAP · VS-ROUTE-REPORTS-MAT · VS-ROUTE-REFUNDS-MAT | BV-TRA-KHOI-TIEN-BAO-CAO |
| theCaiDat.js `laTheCaiDat` + bảng quyền thẻ (B3) | VS-THE-IN-OBJECT · VS-THE-LUON-DUNG · VS-THE-HASOWN-MOI · VS-THE-QUYEN-SAI · VS-THE-PACKAGES-MAT · VS-NUT-QUAN-LY-THE-LA | — |
| App.jsx `CaiDat()`: thẻ đã dời → Kho; hợp lệ → Settings; còn lại → /quan-ly (B3) | VS-APP-THE-LA-KHONG-QUA-KHO | BV-APP-KHONG-CHUYEN-VE-QUAN-LY |
| Settings.jsx gỡ trang Cài đặt cũ; QuanLy.jsx nhận dòng Cổng QR (B3) | VS-SETTINGS-MAT-NUT-QUAN-LY · VS-CONGQR-MAT · VS-CONGQR-KHONG-QUYEN | BV-SETTINGS-CON-NHOM-THE |
| Kho/index.jsx: một hàng một lúc, "← Việc hằng ngày" (C1–C2) | VS-NUT-VE-SAI-TAB · VS-NUT-VE-BO-HOI · VS-NUT-VE-SAU-TAB · VS-THIET-LAP-LOP-RIENG · VS-THIET-LAP-KHONG-QUYEN · VS-THIET-LAP-DAU-HANG · VS-HANG-THIET-LAP-CHO-MOI-NGUOI · VS-THEM-NHA-CUNG-CAP · VS-DOI-THU-TU-THIET-LAP | BV-THIET-LAP-VAN-HIEN-HANG-CHINH · BV-KHONG-NUT-VE |
| Kho/index.jsx + kho.css: ?muc=, cuộn ngang, quyền tab (C3, K5) | VS-KHO-BO-MUC · VS-KHO-MUC-KHONG-QUYEN · VS-CSS-TAB-KHONG-CUON · VS-CSS-CON-LUAT-RIENG · VS-DUOC-BO-QUYEN | — |
| ESLint: không định danh thiếu / import thừa (D2) | VS-SETTINGS-MAT-IMPORT-QUYEN-THE · VS-DANHSACH-MAT-IMPORT-AUTH | — |

Tên đầy đủ (cổng A17): BV-NHOM-MON-LAI-O-GIA-BAN BV-TOPPING-LAI-O-GIA-BAN VS-CONG-TAC-SAI-TRUONG VS-CONG-TAC-SAI-ROUTE VS-CONG-TAC-DONG-BUT-CHI BV-LAM-GIU-MO VS-CONG-TAC-KHONG-KHOA-QUYEN VS-BUT-CHI-BO-TOPPING VS-TOPPING-CO-O-DOI-TEN BV-TOPPING-KHONG-VE VS-TOPPING-NHAN-NHOM-THUONG VS-XEM-TRUOC-MOI-NGUOI VS-XEM-TRUOC-DOI-CHU VS-XEM-TRUOC-THIEU-SO-MON BV-GIU-VIEC-NHOM-CU VS-TAB-TEN-CU VS-TAB-KHONG-QUYEN VS-TAB-DOI-MA VS-CAU-DAU-TRANG-CU VS-DAU-TRANG-CU-LOI-THE-PRODUCTS VS-HAI-NUT-LUU BV-TICK-VOUCHER-MAT BV-NHOM-DAC-BIET-MAT BV-TRA-LOI-TAT-O-TIM VS-O-TIM-MAT-NUT-QUAN-LY BV-TRA-KHOI-TIEN-BAO-CAO VS-LOI-HOAN-TIEN-MAT VS-HOM-NAY-MAT VS-BO-NUT-GOI-NAP VS-ROUTE-REPORTS-MAT VS-ROUTE-REFUNDS-MAT VS-THE-IN-OBJECT VS-THE-LUON-DUNG VS-THE-HASOWN-MOI VS-THE-QUYEN-SAI VS-THE-PACKAGES-MAT VS-NUT-QUAN-LY-THE-LA BV-APP-KHONG-CHUYEN-VE-QUAN-LY VS-APP-THE-LA-KHONG-QUA-KHO BV-SETTINGS-CON-NHOM-THE VS-SETTINGS-MAT-NUT-QUAN-LY VS-CONGQR-MAT VS-CONGQR-KHONG-QUYEN BV-THIET-LAP-VAN-HIEN-HANG-CHINH BV-KHONG-NUT-VE VS-NUT-VE-SAI-TAB VS-NUT-VE-BO-HOI VS-NUT-VE-SAU-TAB VS-THIET-LAP-LOP-RIENG VS-THIET-LAP-KHONG-QUYEN VS-THIET-LAP-DAU-HANG VS-HANG-THIET-LAP-CHO-MOI-NGUOI VS-KHO-BO-MUC VS-KHO-MUC-KHONG-QUYEN VS-CSS-TAB-KHONG-CUON VS-CSS-CON-LUAT-RIENG VS-DUOC-BO-QUYEN VS-THEM-NHA-CUNG-CAP VS-DOI-THU-TU-THIET-LAP VS-SETTINGS-MAT-IMPORT-QUYEN-THE VS-DANHSACH-MAT-IMPORT-AUTH

## Phát hiện (ngoài việc / chỗ phiếu chưa nói — đã chọn cách an toàn)
- **Ký hiệu ⚙ trong phiếu va luật GIAO-DIEN-4b** (thu_GIAODIEN4b A4a: mã Kho không được có emoji / ký hiệu). Không nới phép kiểm (K8): nút ghi là icon bánh răng lucide `<Settings />` + chữ "Thiết lập" — cùng ý "⚙ Thiết lập". "← Việc hằng ngày" giữ nguyên (mũi tên không bị luật cấm, ca 0d).
- **Dòng "Cổng QR: <tên> ✓ / chưa cài ✗" (CongQr.jsx, TINGEE-1) chỉ nằm ở trang Cài đặt cũ** — gỡ trang đó là mất dòng này. Phiếu không nói; giữ bằng cách vẽ `<CongQr />` ở đầu trang Quản lý, chỉ khi có quyền `manage_settings` (QuanLy.jsx). Nếu chủ quán muốn đặt chỗ khác (vd trong thẻ "In bill & tem"), đổi ở một dòng.
- Thẻ `packages` (Gói SP — tạm ngưng) vẫn là thẻ hợp lệ của `/settings?the=packages` (không nút nào trỏ tới; liên kết `/reports?tab=packages` ở Settings.jsx giữ nguyên). Bảng thẻ + quyền dời sang `CaiDat/theCaiDat.js` (MỘT nguồn cho App.jsx và Settings.jsx).
- ToppingToiDa.jsx giữ chỗ cũ (CaiDat/) — chỉ đổi chú thích; DanhSachMon nhập từ đó. `/products/nhom` vẫn còn ở Kho/DinhMuc.jsx (lech_cho_phep) và Kho/SanPham.jsx (tạo nhóm nhanh) — hợp lệ, không đụng.
- Emoji còn ở chỗ khác của client/src (đếm ở GIAODIEN-4 B2) — không thuộc việc này.
- CẢNH BÁO 1 của `npm test` là "route GET có lệnh ghi (1) — packages.js:196" (server/, ngoài Phạm vi, có sẵn trước việc này — không đụng). Ngoài ra bánh cóc báo "route ghi không qua loiGhi = 40 — đã dọn bớt 7 chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 40": cũng có sẵn, ngoài Phạm vi (sửa kiem_tra_truoc_khi_giao.js chỉ để thêm dòng chayBaiThat) — chủ quán / việc riêng hạ ngưỡng.

## Câu hỏi
Không có.
