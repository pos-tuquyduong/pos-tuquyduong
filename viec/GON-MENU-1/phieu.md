# GON-MENU-1 — Gọn Quản lý / Kho: món · nhóm · giá về KHO › Thiết lập; Quản lý chỉ còn người · tiền · khuyến mãi · cài đặt quán

<!-- Phiếu do chat POS soạn 30.11.2026 17:05 (bàn 43, main 10fa29c5). Máy: Claude Code · SONNET. Việc thường (giao diện / điều hướng) → chạy thẳng tới hết.
     CHẠY SAU KHI KHO-MON-1 GỘP: KHO-MON-1 dựng Kho hai tầng ("Thiết lập" + hàng con) — chat ghép main có KHO-MON-1 vào nhánh này TRƯỚC khi máy chạy.
     Chủ quán chốt 30.11 17:00 "theo đề xuất" = 1A 2A 3A trên bản so sánh `viec/GON-MENU-1/ban_thu.html`
     (= https://claude.ai/artifact/Nagp8AgsDguP5LEKRo4eX3). Nguyên tắc chủ quán: "Quản lý chỉ thiên về quản lý và cài đặt; cái gì đang ở kho thì chuyển hết về kho".
     Câu 2A (thứ tự tab Kho hằng ngày) đã giao máy KHO-MON-1 làm luôn — việc này chỉ KIỂM, không làm lại.

     CHAT ĐÃ ĐỌC (main 10fa29c5): client/src/pages/QuanLy/menu.js:44 `NHOM_QUAN_LY` (6 khối; "Món & giá" 3 nút: "Món, giá & công thức" → /kho,
       "Giá bán & nhóm món" → /settings?the=products, "Gói nạp tiền" → /settings?the=goiNap; "Khách & thẻ" có "Danh sách khách" → /customers;
       "Cài đặt quán" có "In phiếu kho" → /settings?the=inPhieu). Settings.jsx: thẻ products = khối nội tuyến ~1071–… (NhomMon :2400, ToppingToiDa,
       bảng "Quản lý giá bán" — state ở Settings); thẻ inPhieu = `<InPhieu />` (:2110). Bài cũ khoá Quản lý: cong_cu/thu_BH2.js, thu_GIAODIEN2.js, thu_GIAODIEN4.js. -->

## Mục tiêu
Muốn sửa gì về MÓN (món, nhóm, giá, công thức, nguyên liệu, in phiếu kho) → vào Kho. Muốn chỉnh quán / người / tiền / khuyến mãi → vào Quản lý.
Mỗi việc MỘT chỗ. Các màn bên trong GIỮ NGUYÊN chữ, nút, quyền, câu lưu — chỉ đổi chỗ đặt.

## Nghiệm thu
### A. Quản lý (1A)
- A1 Bỏ khối "Món & giá". "Gói nạp tiền" chuyển vào khối "Khách & thẻ" (cuối khối, quyền giữ `manage_products`).
- A2 Bỏ nút "Danh sách khách" (đã có ở menu chính "Khách hàng"). Bỏ "In phiếu kho" khỏi "Cài đặt quán".
- A3 Kết quả đúng 5 khối: Khách & thẻ (Hạng thành viên · Điểm & quà · Gói nạp tiền) · Khuyến mãi (4) · Tiền & báo cáo (3) · Nhân viên (2) ·
  Cài đặt quán (Giờ mở cửa · Giao hàng · In bill & tem · Màn khách · PIN chủ quán · Sao lưu · App khách hàng).
- A4 Ô TÌM của Quản lý: gõ "nhóm món", "giá bán", "in phiếu kho", "danh sách khách" vẫn ra lối vào ĐÚNG chỗ mới (Kho › Thiết lập › … / Khách hàng) —
  dữ liệu tìm ở MỘT chỗ trong menu.js, không chép danh sách thứ hai.
### B. Kho › Thiết lập (3A) — chỉ chủ quán / quản lý thấy như KHO-MON-1
- B1 Thêm mục con **"Nhóm & giá bán"** ngay sau "Món & công thức": hiện ĐÚNG nội dung thẻ products hiện nay (bảng Nhóm món, "Số phần tối đa mỗi
  topping", bảng "Quản lý giá bán" + nút lưu). Cách làm đơn giản nhất mà không chép code: tách khối đó thành MỘT thành phần dùng chung, Kho gọi nó;
  KHÔNG để hai bản. Quyền giữ nguyên (`manage_settings` mới sửa; người không quyền thấy như hôm nay).
- B2 "Cài đặt kho" thêm phần **"In phiếu kho"** (`<InPhieu />` nguyên vẹn, quyền `manage_settings`) ở cuối.
- B3 Lối cũ không gãy: `/settings?the=products` và `/settings?the=inPhieu` (dấu trang, lối từ màn khác) → tự chuyển sang đúng mục Kho mới.
  grep mọi chỗ trỏ tới hai lối cũ (client/src) và đổi về lối mới (K4).
- B4 Kiểm 2A đã có (KHO-MON-1): hàng chính Kho = Việc hôm nay · Pha chế · Tồn kho · Nhận hàng · Phát sinh · Đặt hàng · Phiếu · Thiết lập. Thiếu → làm.
### C. Kiểm
- C1 Bài mới `cong_cu/thu_GONMENU1.js`: A3 đúng 5 khối / đúng nút theo quyền chủ quán và nhân viên; A4 bốn từ khoá ra đúng lối; B1 Kho › Thiết lập có
  "Nhóm & giá bán" và thành phần dùng chung chỉ có MỘT định nghĩa (grep); B2 Cài đặt kho có InPhieu; B3 hai lối cũ chuyển đúng; B4 thứ tự tab.
  Đỏ trên gốc. Đột biến + đối chứng: trả lại khối "Món & giá"; bỏ chuyển lối cũ; nhân viên thấy Nhóm & giá bán; từ khoá "in phiếu kho" trỏ lối cũ.
- C2 Bài cũ khoá Quản lý (thu_BH2 / GIAODIEN2 / GIAODIEN4 …) đổi vì chủ quán đã duyệt → bài SỬA thường (LUAT §6.8), ghi SỐ CA.
- C3 `cd client && npm run build`; `npm test`; `--day-du`; `node tu_chay/cong.js chay` ĐẠT. Chụp 390 / 1.280 px: Quản lý, Kho › Thiết lập › Nhóm & giá bán,
  Cài đặt kho → ra_soat.md.
- C4 Thử tay (báo cáo): (1) Quản lý còn 5 khối, không còn "Món & giá"; (2) Kho › Thiết lập › Nhóm & giá bán: thêm một nhóm rồi xoá được;
  (3) Kho › Thiết lập › Cài đặt kho: thấy In phiếu kho, đổi khổ giấy lưu được.

## Phạm vi
- viec/GON-MENU-1/**
- client/src/pages/QuanLy/**
- client/src/pages/Kho/index.jsx
- client/src/pages/Kho/CaiDatKho.jsx
- client/src/pages/Settings.jsx
- client/src/pages/CaiDat/**
- client/src/components/**
- client/src/App.jsx
- client/dist/**
- cong_cu/thu_GONMENU1.js
- cong_cu/thu_BH2.js
- cong_cu/thu_GIAODIEN2.js
- cong_cu/thu_GIAODIEN4.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code (chủ yếu dời + một thành phần dùng chung) + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đổi chữ, nút, câu lưu, quyền của các màn được dời; KHÔNG đụng server/**. KHÔNG sửa màn Món & công thức / Nguyên liệu / Định mức (KHO-MON-1).
- Trong components/** chỉ sửa chỗ trỏ lối cũ; App.jsx chỉ thêm / sửa lối chuyển; kiem_tra_truoc_khi_giao.js chỉ THÊM dòng chạy bài mới.
- KHÔNG đụng phần điện thoại GIAO-DIEN-5 làm (`DIEN_THOAI`, thanh dưới, menu Thêm) — chỉ `NHOM_QUAN_LY` và từ khoá tìm.
