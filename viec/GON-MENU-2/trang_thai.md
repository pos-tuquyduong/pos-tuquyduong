# Trạng thái GON-MENU-2

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/GON-MENU-2`; HEAD = FETCH_HEAD = `55aaed0` (không cần kéo). `git log --oneline -3` lúc mở phiên:
```
55aaed0 PHIEU: GON-MENU-2 — phieu (chat ban 44, 01.12)
00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7
```
Kho mây mở ở dạng nông (`--is-shallow-repository` = true) nên hai phép dùng lịch sử git (thu_BH2 G1, thu_NDAPI1 A2) đỏ oan; đã `git fetch --unshallow origin viec/GON-MENU-2` (chỉ tải lịch sử, không đổi file) — sau đó xanh.

## Bảng "chỗ vá → đột biến" (viec/GON-MENU-2/dot_bien.py — 69 đột biến, BẮT 69 · SỐNG 0 · HỎNG 0 · LẠC 0, chạy ở HEAD sau vòng sửa 2)
| Chỗ vá | VS- (vá sai) | BV- (bỏ vá) |
|---|---|---|
| NhomGiaBan.jsx: bỏ bảng Nhóm món + ToppingToiDa (A1) | — | BV-NHOM-MON-LAI-O-GIA-BAN · BV-TOPPING-LAI-O-GIA-BAN |
| DanhSachMon.jsx: hai công tắc hiện quầy / App (A2) | VS-CONG-TAC-SAI-TRUONG · VS-CONG-TAC-SAI-ROUTE · VS-CONG-TAC-DONG-BUT-CHI · VS-CONG-TAC-KHONG-KHOA-QUYEN · VS-CONG-TAC-DAO-GIA-TRI · VS-CONG-TAC-DAO-GIA-TRI-APP · VS-CONG-TAC-TICK-DOC-SAI-COT · VS-CONG-TAC-NHAN-DOI-HAM | BV-LAM-GIU-MO |
| DanhSachMon.jsx: bút chì cho nhóm Topping + số phần tối đa (A2) | VS-BUT-CHI-BO-TOPPING · VS-TOPPING-CO-O-DOI-TEN · VS-TOPPING-NHAN-NHOM-THUONG | BV-TOPPING-KHONG-VE · BV-GIU-VIEC-NHOM-CU |
| DanhSachMon.jsx: dòng "Khách thấy trên App" (A2) | VS-XEM-TRUOC-MOI-NGUOI · VS-XEM-TRUOC-DOI-CHU · VS-XEM-TRUOC-THIEU-SO-MON · VS-XEM-TRUOC-KHONG-TAI-LAI · VS-XEM-TRUOC-LOI-TAI-GIU-SO-CU · VS-XEM-TRUOC-HIEN-LUC-CHUA-TAI | — |
| Kho/index.jsx + NhomGiaBan.jsx: tab "Giá bán", câu đầu trang (A3) | VS-TAB-TEN-CU · VS-TAB-KHONG-QUYEN · VS-TAB-DOI-MA · VS-CAU-DAU-TRANG-CU · VS-DAU-TRANG-CU-LOI-THE-PRODUCTS | — |
| NhomGiaBan.jsx: giữ bảng giá + tick voucher + MỘT nút lưu; bảng bọc khung cuộn ngang (A3, K5) | VS-HAI-NUT-LUU · VS-BANG-GIA-TRAN-NGANG | BV-TICK-VOUCHER-MAT · BV-NHOM-DAC-BIET-MAT |
| menu.js: ô tìm chỉ nút của Quản lý (B1) | VS-O-TIM-MAT-NUT-QUAN-LY | BV-TRA-LOI-TAT-O-TIM |
| menu.js: Quản lý 4 khối, lối Hoàn tiền / Hôm nay giữ (B2, K5) | VS-LOI-HOAN-TIEN-MAT · VS-HOM-NAY-MAT · VS-BO-NUT-GOI-NAP · VS-ROUTE-REPORTS-MAT · VS-ROUTE-REFUNDS-MAT | BV-TRA-KHOI-TIEN-BAO-CAO |
| theCaiDat.js `laTheCaiDat` + bảng quyền thẻ (B3) | VS-THE-IN-OBJECT · VS-THE-LUON-DUNG · VS-THE-HASOWN-MOI · VS-THE-QUYEN-SAI · VS-THE-PACKAGES-MAT · VS-NUT-QUAN-LY-THE-LA | — |
| App.jsx `CaiDat()`: thẻ đã dời → Kho; hợp lệ → Settings; còn lại → /quan-ly (B3) | VS-APP-THE-LA-KHONG-QUA-KHO | BV-APP-KHONG-CHUYEN-VE-QUAN-LY |
| Settings.jsx gỡ trang Cài đặt cũ; QuanLy.jsx nhận dòng Cổng QR (B3) | VS-SETTINGS-MAT-NUT-QUAN-LY · VS-CONGQR-MAT · VS-CONGQR-KHONG-QUYEN | BV-SETTINGS-CON-NHOM-THE |
| Kho/index.jsx: một hàng một lúc, "← Việc hằng ngày" (C1–C2) | VS-NUT-VE-SAI-TAB · VS-NUT-VE-BO-HOI · VS-NUT-VE-SAU-TAB · VS-THIET-LAP-LOP-RIENG · VS-THIET-LAP-KHONG-QUYEN · VS-THIET-LAP-DAU-HANG · VS-HANG-THIET-LAP-CHO-MOI-NGUOI · VS-THEM-NHA-CUNG-CAP · VS-DOI-THU-TU-THIET-LAP | BV-THIET-LAP-VAN-HIEN-HANG-CHINH · BV-KHONG-NUT-VE |
| Kho/index.jsx + kho.css: ?muc=, cuộn ngang, quyền tab (C3, K5) | VS-KHO-BO-MUC · VS-KHO-MUC-KHONG-QUYEN · VS-CSS-TAB-KHONG-CUON · VS-CSS-CON-LUAT-RIENG · VS-DUOC-BO-QUYEN | — |
| ESLint: không định danh thiếu / import thừa (D2) | VS-SETTINGS-MAT-IMPORT-QUYEN-THE · VS-DANHSACH-MAT-IMPORT-AUTH | — |

Tên đầy đủ (cổng A17): BV-NHOM-MON-LAI-O-GIA-BAN BV-TOPPING-LAI-O-GIA-BAN VS-CONG-TAC-SAI-TRUONG VS-CONG-TAC-SAI-ROUTE VS-CONG-TAC-DONG-BUT-CHI BV-LAM-GIU-MO VS-CONG-TAC-KHONG-KHOA-QUYEN VS-CONG-TAC-DAO-GIA-TRI VS-CONG-TAC-DAO-GIA-TRI-APP VS-CONG-TAC-TICK-DOC-SAI-COT VS-CONG-TAC-NHAN-DOI-HAM VS-XEM-TRUOC-KHONG-TAI-LAI VS-XEM-TRUOC-LOI-TAI-GIU-SO-CU VS-XEM-TRUOC-HIEN-LUC-CHUA-TAI VS-BANG-GIA-TRAN-NGANG VS-BUT-CHI-BO-TOPPING VS-TOPPING-CO-O-DOI-TEN BV-TOPPING-KHONG-VE VS-TOPPING-NHAN-NHOM-THUONG VS-XEM-TRUOC-MOI-NGUOI VS-XEM-TRUOC-DOI-CHU VS-XEM-TRUOC-THIEU-SO-MON BV-GIU-VIEC-NHOM-CU VS-TAB-TEN-CU VS-TAB-KHONG-QUYEN VS-TAB-DOI-MA VS-CAU-DAU-TRANG-CU VS-DAU-TRANG-CU-LOI-THE-PRODUCTS VS-HAI-NUT-LUU BV-TICK-VOUCHER-MAT BV-NHOM-DAC-BIET-MAT BV-TRA-LOI-TAT-O-TIM VS-O-TIM-MAT-NUT-QUAN-LY BV-TRA-KHOI-TIEN-BAO-CAO VS-LOI-HOAN-TIEN-MAT VS-HOM-NAY-MAT VS-BO-NUT-GOI-NAP VS-ROUTE-REPORTS-MAT VS-ROUTE-REFUNDS-MAT VS-THE-IN-OBJECT VS-THE-LUON-DUNG VS-THE-HASOWN-MOI VS-THE-QUYEN-SAI VS-THE-PACKAGES-MAT VS-NUT-QUAN-LY-THE-LA BV-APP-KHONG-CHUYEN-VE-QUAN-LY VS-APP-THE-LA-KHONG-QUA-KHO BV-SETTINGS-CON-NHOM-THE VS-SETTINGS-MAT-NUT-QUAN-LY VS-CONGQR-MAT VS-CONGQR-KHONG-QUYEN BV-THIET-LAP-VAN-HIEN-HANG-CHINH BV-KHONG-NUT-VE VS-NUT-VE-SAI-TAB VS-NUT-VE-BO-HOI VS-NUT-VE-SAU-TAB VS-THIET-LAP-LOP-RIENG VS-THIET-LAP-KHONG-QUYEN VS-THIET-LAP-DAU-HANG VS-HANG-THIET-LAP-CHO-MOI-NGUOI VS-KHO-BO-MUC VS-KHO-MUC-KHONG-QUYEN VS-CSS-TAB-KHONG-CUON VS-CSS-CON-LUAT-RIENG VS-DUOC-BO-QUYEN VS-THEM-NHA-CUNG-CAP VS-DOI-THU-TU-THIET-LAP VS-SETTINGS-MAT-IMPORT-QUYEN-THE VS-DANHSACH-MAT-IMPORT-AUTH

## Phát hiện (ngoài việc / chỗ phiếu chưa nói — đã chọn cách an toàn)
- **Ký hiệu ⚙ trong phiếu va luật GIAO-DIEN-4b** (thu_GIAODIEN4b A4a: mã Kho không được có emoji / ký hiệu). Không nới phép kiểm (K8): nút ghi là icon bánh răng lucide `<Settings />` + chữ "Thiết lập" — cùng ý "⚙ Thiết lập". "← Việc hằng ngày" giữ nguyên (mũi tên không bị luật cấm, ca 0d).
- **Dòng "Cổng QR: <tên> ✓ / chưa cài ✗" (CongQr.jsx, TINGEE-1) chỉ nằm ở trang Cài đặt cũ** — gỡ trang đó là mất dòng này. Phiếu không nói; giữ bằng cách vẽ `<CongQr />` ở đầu trang Quản lý, chỉ khi có quyền `manage_settings` (QuanLy.jsx). Nếu chủ quán muốn đặt chỗ khác (vd trong thẻ "In bill & tem"), đổi ở một dòng.
- Thẻ `packages` (Gói SP — tạm ngưng) vẫn là thẻ hợp lệ của `/settings?the=packages` (không nút nào trỏ tới; liên kết `/reports?tab=packages` ở Settings.jsx giữ nguyên). Bảng thẻ + quyền dời sang `CaiDat/theCaiDat.js` (MỘT nguồn cho App.jsx và Settings.jsx).
- ToppingToiDa.jsx giữ chỗ cũ (CaiDat/) — chỉ đổi chú thích; DanhSachMon nhập từ đó. `/products/nhom` vẫn còn ở Kho/DinhMuc.jsx (lech_cho_phep) và Kho/SanPham.jsx:150 (tạo nhóm nhanh ngay trong form món — một lối thứ hai để THÊM nhóm, hơi lệch chữ "mọi việc với nhóm chỉ ở DanhSachMon" của phiếu A1) — ngoài Phạm vi (SanPham.jsx không có trong Phạm vi), không đụng; chủ quán xác nhận có giữ lối này không.
- Chú thích cũ ở `client/src/pages/Reports.jsx:26` ("nút Đối soát tiền ở Quản lý" — nút đã bỏ) — ngoài Phạm vi, không sửa. `.ql-mau-luc` (index.css:892) không nhóm nào dùng nữa nhưng thu_GIAODIEN4 E1d khoá bảng bốn màu → giữ. Chú thích đầu dòng `kiem_tra_truoc_khi_giao.js` của GON-MENU-1 ("Quản lý còn 5 khối") là dòng của việc trước — không sửa.
- Ở Thiết lập, hàng chính bị ẩn (phiếu C2) nên huy hiệu "Phiếu chờ duyệt" / "Việc hôm nay" không thấy cho tới khi bấm "← Việc hằng ngày" — hệ quả của thiết kế đã chốt; nếu chủ quán muốn nhắc ngay ở nút ← thì là việc riêng.
- Bấm "Đóng" panel Topping khi ô số phần đã gõ chưa bấm Lưu thì mất số đã gõ (ToppingToiDa có nút Lưu riêng như cũ) — nhẹ, như hành vi ở chỗ cũ.
- Emoji còn ở chỗ khác của client/src (đếm ở GIAODIEN-4 B2) — không thuộc việc này.
- CẢNH BÁO 1 của `npm test` là "route GET có lệnh ghi (1) — packages.js:196" (server/, ngoài Phạm vi, có sẵn trước việc này — không đụng). Ngoài ra bánh cóc báo "route ghi không qua loiGhi = 40 — đã dọn bớt 7 chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 40": cũng có sẵn, ngoài Phạm vi — chủ quán / việc riêng hạ ngưỡng.
- **Chrome đo ra một lỗi bài tĩnh không thấy:** bảng "Quản lý giá bán" (7 cột) làm tab Giá bán tràn ngang ở 390 / 820 px (scrollWidth 886 / 914). Đã bọc khung cuộn ngang (ca A3e + đột biến VS-BANG-GIA-TRAN-NGANG).

## Câu hỏi
Không có.

## Soát độc lập (/ra-soat) — báo cáo chép lại
### Lần 1 (HEAD b86e7a4c) — KHÔNG ĐẠT (chỉ lỗi nhẹ; không đụng tiền; server/ không đổi)
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_GONMENU2.js:60–62 (A2a), :73–75 (A2f) — K3: phép chặn công tắc chỉ soi tên trường. Người soát dựng 3 đột biến (đảo `bat ? 1 : 0` → `bat ? 0 : 1`; `checked` đọc sai cột; nhãn "Hiện ở quầy" gắn nhầm `batApp`) — bài xanh trọn cả ba. 61 đột biến của vòng 0 không có đột biến nào đảo giá trị / đổi `checked` / đổi nhãn.
2. DanhSachMon.jsx:30–33 — K3: đột biến bỏ `dl` khỏi mảng phụ thuộc của `useEffect` dòng "Khách thấy trên App" cũng SỐNG.
3. Chú thích sai tên tab (K1 + K4): nhomKhachMoi.js:2 · Settings.jsx:25 còn "Kho › Nhóm & giá bán"; Reports.jsx:26 còn "nút Đối soát tiền ở Quản lý"; ca A3a của bài dò sau khi bỏ chú thích nên mù hai chỗ đó; thu_KHO2b.js:530 còn tên ca cũ.
4. DanhSachMon.jsx:100 — K5/K7: `xem` khởi tạo `[]` nên lúc chưa tải xong / tải lỗi dòng hiện "Khách thấy trên App: chưa có món nào" — nói sai sự thật (CLAUDE.md §5.8).
5. (nhẹ) panel Topping: "Đóng" khi ô số phần chưa Lưu mất im lặng. 6. (nhẹ) Kho/index.jsx:120–130 huy hiệu hàng chính ẩn ở Thiết lập (hệ quả phiếu C2). 7. (nhẹ) `.ql-mau-luc` không còn nhóm dùng.
NGHIỆM THU: 11/11 mục có bằng chứng (A2, D2 mới ở mức một phần — lỗi 1–2); D3 để bước sau. Đường tiền: `git diff --stat 55aaed05^ HEAD -- server` rỗng. P1: dist khớp src (băm trùng). K4: grep NHOM_THE / theRieng / LOI_TAT / kho-tabs-con / thiet-lap / NhomMon = 0 trong mã (NHOM_THE ở BanHangMoi.jsx là hằng khác). K5: 14 nút `?the=` hợp lệ, `?the=packages|rewards|signup` hợp lệ, dấu trang cũ vẫn chuyển, /reports /refunds /hom-nay còn route, quyền tab Giá bán lọc như cũ.
BÀI HỌC (người soát): KHOÁ — công tắc ghi dữ liệu phải có ca kiểm giá trị gửi lên + nhãn↔hàm + đột biến đảo; phép dò "không còn chữ cũ" quét cả chú thích. NGUYÊN TẮC — dòng thông tin lấy từ máy chủ không được hiện giá trị mặc định lúc chưa tải xong.
→ Xử lý (vòng sửa 1, commit 4491251f · b2124187 · ee1c6198): đột biến SỐNG trước (5/5 SỐNG trên bài vòng 0), thêm ca A2j · A2k · A3a2, `xem` khởi tạo null + `quanLy && xem &&`, sửa chú thích nhomKhachMoi.js / Settings.jsx. Lỗi 3 phần Reports.jsx = ngoài Phạm vi (ghi Phát hiện); 5–7 = ghi Phát hiện.

### Lần 2 (HEAD 4660a4c0) — KHÔNG ĐẠT (nhẹ — chỉ hồ sơ + một nghi ngờ; code vòng 1 sửa đúng)
LỖI TÌM ĐƯỢC: (1) bang_chung_do.txt ghi `SỐ CA thu_GONMENU2.js: 59` nhưng bài in 63 ca (cổng `cong.js chay` đỏ `✗ [A16]`) — K1; (2) trang_thai.md bảng đột biến / "61 BẮT" là của vòng 0, dot_bien.py có 68 tên (cổng tĩnh đỏ `✗ [A17]`) — K1/K4.
NGHI NGỜ: DanhSachMon.jsx:31–33 — nhánh catch chỉ baoLoiTu: lần tải đầu hỏng thì không vẽ (đúng), từ lần 2 hỏng thì dòng vẫn hiện số cũ; không có cờ huỷ cho hai lần đổi `dl` sát nhau (công tắc bị khoá bởi `dang` nên khó xảy ra). Gợi ý `setXem(null)` trong catch. Chú thích cũ ở kiem_tra_truoc_khi_giao.js:851 là của GON-MENU-1; thân bảng NhomGiaBan.jsx không thụt lề lại sau khi bọc div (thẩm mỹ).
XÁC MINH 4 LỖI VÒNG 1: (a) A2j / A2k / A3a2 / A3e đúng; 7 đột biến mới BẮT 7/7, mỗi cái chỉ đỏ đúng một ca; (b) `xem` null + chỉ gán khi thành công đúng; (c) khung cuộn bảng giá: JSX cân, ThanhLuu nằm NGOÀI khung cuộn, ảnh gia_ban_390.png cuộn trong thẻ; (d) chú thích đã sửa, 0 chỗ "Nhóm & giá bán" trong client/src.
NGHIỆM THU: 11/12 mục có bằng chứng (D3 chờ cổng chạy + dòng HEAD ĐÃ KIỂM). Đường tiền rỗng; dist khớp src (băm index-yu_ePYOm.js trùng); K4/K5 như lần 1; ESLint không no-undef / no-unused-vars ở file việc này chạm.
BÀI HỌC (người soát): KHOÁ — cổng nhỏ kiểm số ca / tên đột biến ở hồ sơ khớp HEAD (đã có: A16 · A17 — chính hai cổng này bắt lỗi). NGUYÊN TẮC — hết mỗi vòng sửa, cập nhật mọi con số trong hồ sơ trước khi báo "xong" (đã có ở KHUON_LOI K1 bổ sung 11.11).
→ Xử lý (vòng sửa 2, commit 86635691): `setXem(null)` trong catch (ca A2k đỏ trước, đột biến VS-XEM-TRUOC-LOI-TAI-GIU-SO-CU), cập nhật SỐ CA (59 → 63) + bang_chung_do.txt (gốc 16 đạt · 44 hỏng) + bảng / tên đột biến (69). Chưa thụt lề lại thân bảng NhomGiaBan.jsx (để diff sửa nhỏ nhất; thẩm mỹ).

## Báo cáo 7 mục (CLAUDE.md §7)
```
VIỆC:        GON-MENU-2 — Mỗi thứ MỘT chỗ: nhóm món chỉ ở Món & công thức · bỏ lối trùng ở Quản lý · Kho hai tầng tách bạch
ĐÃ SỬA:      client/src/pages/Kho/DanhSachMon.jsx:25 (duocSua), :32 (setXem(null) khi lỗi), :59–60 (batQuay / batApp), :100 (dòng "Khách thấy trên App"), :108–114 (khối Topping / khối nhóm thường) — bút chì MỌI nhóm: hai công tắc Hiện ở quầy / Hiện trên App (PUT /products/nhom/:ma như NHOM-MON-1), nhóm Topping chỉ mở ToppingToiDa, dòng "Khách thấy trên App" (chủ / quản lý, chỉ vẽ khi đã tải)
             client/src/pages/CaiDat/NhomGiaBan.jsx — bỏ bảng Nhóm món + ToppingToiDa (−~70 dòng), câu đầu trang mới, bảng giá bọc khung cuộn ngang
             client/src/pages/Kho/index.jsx:17 (icon Settings), :54 (TAB_THIET_LAP, tab "Giá bán"), :121–128 (một hàng một lúc) + kho.css — tab "Giá bán"; MỘT hàng một lúc (Thiết lập có icon bánh răng ⇄ "← Việc hằng ngày"); bỏ luật CSS thiet-lap / kho-tabs-con
             client/src/pages/QuanLy/menu.js, QuanLy.jsx — bỏ LOI_TAT + nhóm "Ở Kho và Khách hàng" + khối "Tiền & báo cáo" (còn 4 khối); dòng Cổng QR về đầu trang Quản lý
             client/src/pages/CaiDat/theCaiDat.js (MỚI), App.jsx:54–60 (CaiDat), Settings.jsx — bảng thẻ + quyền MỘT nguồn; /settings trần / thẻ lạ → /quan-ly; gỡ trang Cài đặt cũ (NHOM_THE, hàng thẻ, theRieng ~−130 dòng)
             client/dist/** đã build lại (băm khớp src); cong_cu/thu_GONMENU2.js (MỚI) + 11 bài cũ sửa; kiem_tra_truoc_khi_giao.js — thêm 1 dòng chayBaiThat
BÀI THỬ:     thu_GONMENU2.js chạy trên cây gốc 55aaed0 → ĐỎ 44 / 60 ca (A1a · A2a/c/d/e/f/g/h/i/j/k · A3a/b/e · B1a/b ×12/e · B2a–d/h · B3 hàm/e/f/h · C1a/b/2a–c · D2a); sau khi vá → 63 đạt · 0 hỏng. Đột biến: 69, BẮT 69. 11 bài cũ sửa (đỏ trên gốc, SỐ CA ở bang_chung_do.txt). Chrome 390 / 820 / 1280 px (viec/GON-MENU-2/chup_man_hinh.js): 3 thao tác thử tay xanh, scrollWidth = bề rộng ở mọi trang (sau khi sửa tràn ngang tab Giá bán)
ĐÃ RÀ K4:    grep "NHOM_THE|theRieng|nhomHienDuoc|LOI_TAT|NhomMon|kho-tabs-con|thiet-lap|Nhóm & giá bán" client/src → 0 chỗ trong mã còn dùng (NHOM_THE ở BanHang/BanHangMoi.jsx là hằng khác, vùng Cấm); grep "/products/nhom" → DanhSachMon (đúng chỗ) + SanPham.jsx:150 + DinhMuc.jsx:36 (hợp lệ, ngoài Phạm vi); grep "to=\"/settings\"|navigate('/settings')" → 0; mọi `.catch` nuốt lỗi của dòng mới đã đổi thành setXem(null) + baoLoiTu
CHƯA KIỂM:   (1) Chrome trên điện thoại thật / trình duyệt của quầy — chỉ Chromium của máy mây; (2) quyền nhân viên không có manage_settings (tab Giá bán ẩn, công tắc khoá) chỉ kiểm bằng đọc mã + bài tĩnh, chưa bấm bằng tài khoản đó; (3) hiệu ứng ngược của "tắt Hiện trên App" lên App KH thật — phần máy chủ do thu_NHOMMON1 / thu_TOPPING2 khoá, client chỉ gọi đúng route; (4) dòng "Khách thấy trên App" trên dữ liệu thật của quán (kho thử chỉ có 8 món "chưa bán được" nên hiện "chưa có món nào"); (5) bản dựng Render / Turso; (6) hai bài cũ dùng lịch sử git (thu_BH2 G1, thu_NDAPI1 A2) chỉ xanh sau khi `git fetch --unshallow` — kho mây nông; (7) các cảnh báo có sẵn ở "Phát hiện" (packages.js:196, ngưỡng loiGhi)
GIT:         xem dòng cuối mục "Cổng" bên dưới
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 1 · BỎ 4 — chi tiết bên dưới
```

## Bài học (bước 11)
**KHOÁ (đã làm trong Phạm vi, có ca đỏ trước):**
1. Công tắc ghi dữ liệu phải có ca khoá GIÁ TRỊ gửi lên + nhãn↔hàm + ô tick đọc đúng cột, và đột biến đảo giá trị / đổi nhãn (K3) → ca A2j, 4 đột biến (SỐNG trên bài vòng 0, BẮT sau khi thêm). Lý do: lần 1 chỉ khoá tên trường nên đảo `1 : 0` vẫn xanh.
2. Dòng thông tin lấy từ máy chủ không vẽ lúc chưa tải / tải lỗi (CLAUDE.md §5.8) → ca A2k + đột biến ×3 (khởi tạo `[]`, không tải lại khi `dl` đổi, catch giữ số cũ).
3. Phép dò "không còn chữ cũ" phải quét cả CHÚ THÍCH vì chú thích sai tên tab cũng là hồ sơ sai (K1/K4) → ca A3a2. Và màn có bảng rộng phải bọc khung cuộn: đo bằng Chrome (scrollWidth) mới thấy, bài tĩnh thì không → ca A3e + chup_man_hinh.js giữ phép đo.
**NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, máy KHÔNG tự sửa):** mở K9 "Hiển thị mặc định thay cho số liệu chưa có": `useState([])` / `0` / chuỗi "chưa có …" cho dữ liệu máy chủ làm màn nói sai trong lúc tải hoặc khi lỗi → khởi tạo `null`, chỉ vẽ khi đã có; nhánh lỗi của lần tải SAU phải xoá số cũ. Đã gây: dòng "Khách thấy trên App: chưa có món nào" khi chưa tải (GON-MENU-2 vòng 0). Dấu hiệu: `useState([])` cho dữ liệu có chữ "chưa có" trong nhánh rỗng. Chặn: ca "khởi tạo null + vẽ có điều kiện" và đột biến khởi tạo rỗng.
**BỎ (một lần / đã có khoá):**
- Phiếu ghi ký hiệu ⚙ va luật GIAO-DIEN-4b (đã xử lý bằng icon lucide; đề xuất nhỏ cho chat soạn phiếu: soát luật emoji trước khi ghi ký hiệu vào phiếu — một lần, BỎ).
- Kho mây nông làm hai bài đỏ oan — `/lam-viec` bước 1.3 đã dặn `--unshallow`; BỎ.
- Người gác chặn lệnh: dạng `cmd && cmd` sau lệnh node, `sed -i`, `git add <thư mục>`, chạy file có cụm bí mật trước khi commit — đều có hướng dẫn trong lý do chặn, làm theo; BỎ.
- Số ca / tên đột biến ở hồ sơ lệch sau vòng sửa — cổng A16 · A17 đã bắt (đỏ), không cần khoá mới; BỎ.
## Cổng
`node tu_chay/cong.js chay . 55aaed0^ HEAD viec/GON-MENU-2` (HEAD ac884f67, cây sạch): `✓ CỔNG CHẠY ĐẠT`. Ba CẢNH BÁO A16 (không đỏ): thu_BH2 99 ca trên gốc / 100 ở head, thu_GIAODIEN4 112 / 110, thu_GONMENU2 60 / 63 — bài đổi số ca vì ca hỏng trên gốc ném lỗi sớm hoặc ca bị gộp; bằng chứng đỏ đã xem lại bằng tay ở `bang_chung_do.txt`.
Trước đó: `npm test -- --day-du` PASS 151 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có sẵn); `dot_bien.py` 69/69 BẮT; Chrome 390 / 820 / 1280 px xanh.
GIT: `git log --oneline -2` → `ac884f67 GON-MENU-2: cập nhật hồ sơ sau vòng sửa 2 …` · `86635691 GON-MENU-2: vòng sửa 2 — tải dòng Khách thấy trên App hỏng thì không vẽ số cũ …`; đã `git push -u origin viec/GON-MENU-2`, `git log origin/viec/GON-MENU-2..HEAD` rỗng (lúc ghi). Không merge, không PR.

**Dọn:** không đề xuất xoá lời dặn nào (K1 bổ sung 11.11 "cập nhật mọi con số sau mỗi vòng sửa" vẫn đúng và cổng A16 / A17 chỉ canh số ca / tên đột biến, chưa canh số trong báo cáo).

HEAD ĐÃ KIỂM: ac884f67

## Chat bàn 44 soát lần cuối (02.12.2026 07:20)
- Đọc diff: App.jsx (/settings trần / thẻ lạ → /quan-ly, thẻ hợp lệ qua theCaiDat.js MỘT nguồn), Kho/index.jsx (mỗi lúc một hàng, "← Việc hằng ngày"), DanhSachMon
  (công tắc quầy / App + số phần topping trong bút chì nhóm), NhomGiaBan → tab "Giá bán", menu.js bỏ LOI_TAT + khối Tiền & báo cáo. Chỉ client — không đụng server.
- Ghép main 159e8aed (#125, #126 KHO-THE-1): xung đột chỉ client/dist/index.html → build lại; Kho/index.jsx tự ghép đúng (KHO-THE-1 không đổi hàng tab).
  Trên head: GONMENU2 63/0 · GONMENU1 79/0 · KHOTHE1 104/0 · KHOMON1 121/0 · GIAODIEN4b 61/0 · ANHMON2 26/0. `--day-du` PASS 152 · FAIL 1 (thu_NDAPI1 — môi trường
  hộp cát chat, y trên main).
- Hai chỗ máy tự chọn (bánh răng lucide thay "⚙"; dòng Cổng QR lên đầu Quản lý, chỉ manage_settings) — chat đồng ý. Câu SanPham.jsx:150 (tạo nhóm nhanh từ form món):
  chat đề xuất GIỮ (cùng màn Món & công thức, như tạo nguyên liệu trong công thức) — chờ chủ quán.

HEAD ĐÃ KIỂM: 3de80913

## Chat bàn 44 — ghép lại sau #127 (02.12.2026 07:45)
- Ghép main f5cc05f9 (#127 GIAO-LOI-1): xung đột chỉ client/dist/index.html → build lại (cây code y hệt bản đã chạy thử c4241248). Trên head: GONMENU2 63/0 · GONMENU1 79/0 · GIAOLOI1 35/0 · KHOMON1 121/0 ·
  GIAODIEN4b 61/0. `--day-du` PASS 153 · FAIL 1 (thu_NDAPI1 — môi trường hộp cát chat, y trên main); dist KHỚP src.
- Chủ quán 02.12 07:38: GIỮ tạo nhóm nhanh từ form món (SanPham.jsx) — không đổi gì.

HEAD ĐÃ KIỂM: d1228c5d
