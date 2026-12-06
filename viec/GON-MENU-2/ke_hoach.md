# Kế hoạch GON-MENU-2 — mỗi thứ MỘT chỗ

Việc THƯỜNG (giao diện, không tiền, không server) → chạy thẳng, không chờ duyệt. Đã đọc (lượt này): NhomGiaBan.jsx 1–241, DanhSachMon.jsx 1–146, Kho/index.jsx 1–156,
menu.js 1–110, QuanLy.jsx 1–63, ToppingToiDa.jsx 1–45, App.jsx 51–56 + 70–86, Settings.jsx 31–60, 195–267, 815–940, CongQr.jsx, thu_GONMENU1.js (khuôn bài thử).
Server đã có đủ: `GET /products/nhom/xem-truoc` (products.js:311), `PUT /products/nhom/:ma {hien_quay|hien_app}` (products.js:371–374), `dl.nhom_mon` đã có
`hien_quay, hien_app, co_dinh` (kho/duLieu.js:67) → KHÔNG đụng server.

## Phương án cho từng phần

### A. Nhóm món chỉ ở DanhSachMon
- **A (chọn):** xoá hàm `NhomMon` + `<ToppingToiDa/>` khỏi NhomGiaBan.jsx (−~70 dòng); DanhSachMon: bút chì thêm cho nhóm Topping (chỉ ToppingToiDa), nhóm thường thêm
  hai ô tick `hien_quay` / `hien_app` gọi cùng `PUT /products/nhom/:ma` (+~25 dòng); dòng "Khách thấy trên App" lấy từ `/products/nhom/xem-truoc` (+~8 dòng).
  `lam()` thêm đối số `giuMo` để tick xong KHÔNG đóng bút chì. ToppingToiDa.jsx giữ chỗ cũ (chỉ sửa chú thích đầu file) — 0 dòng dời.
- B (bị loại): chuyển NhomMon sang file mới rồi nhúng vào DanhSachMon — giữ code thừa (bảng Lên / Xuống / Sửa tên đã có ở DanhSachMon), nhiều dòng hơn.
- Tab `nhomgia` đổi tên "Giá bán" + câu đầu trang mới (2 dòng). Mã `nhomgia` + `THE_DA_DOI` giữ.

### B. Quản lý 4 khối
- **A (chọn):** menu.js xoá `LOI_TAT`, nhánh "Ở Kho và Khách hàng" trong `timMuc`, khối "Tiền & báo cáo" (−~15 dòng); QuanLy.jsx bỏ icon Wallet.
  `LOI_THEM.orders` (Hoàn tiền) giữ nguyên. `/reports`, `/reports?tab=doisoat`, `/refunds` giữ route trong App.jsx.
- `/settings` trần hoặc `?the=` lạ → `/quan-ly`: MỘT hàm `laTheCaiDat(the)` (file mới nhỏ `CaiDat/theCaiDat.js` giữ bảng QUYEN_THE dời ra khỏi Settings.jsx, để
  App.jsx và Settings.jsx dùng chung — một nguồn). App.jsx `CaiDat()`: thẻ đã dời → Kho; thẻ hợp lệ → Settings; còn lại → Navigate /quan-ly.
  Settings.jsx: xoá `NHOM_THE` + toàn bộ khối hàng nhóm / hàng thẻ cũ (~130 dòng) + biến `theRieng` (luôn đúng). Thẻ `packages` vẫn là thẻ hợp lệ (mở bằng ?the=packages).
- **Chỗ phiếu chưa nói, chọn cách an toàn:** dòng "Cổng QR: <tên> ✓/✗" (CongQr.jsx) CHỈ vẽ ở trang Cài đặt cũ (Settings.jsx:820 `!theRieng`) → xoá trang cũ là mất
  dòng này. Giữ bằng cách vẽ `<CongQr/>` ở đầu trang Quản lý, chỉ khi có quyền `manage_settings` (+3 dòng). Ghi Phát hiện.
- B (bị loại): giữ trang Cài đặt cũ nhưng ẩn lối vào — để code chết, trái luật phiếu.

### C. Kho hai tầng
- **A (chọn):** index.jsx — khi đang ở tab Thiết lập chỉ vẽ MỘT hàng: "← Việc hằng ngày" + 6 tab Thiết lập; khi ở tab chính vẽ hàng chính + "⚙ Thiết lập" cuối hàng,
  cùng lớp `kho-tab`. kho.css bỏ hai luật `.kho-tab.thiet-lap` và `.kho-tabs-con` (không còn hàng thứ hai). Tab Thiết lập đổi tên 'Giá bán'. Đường `?muc=` giữ nguyên (hopLe).

## Ca thử (cong_cu/thu_GONMENU2.js) ↔ Nghiệm thu
| Mục | Ca |
|---|---|
| A1 | NhomGiaBan: không `function NhomMon`, không `Xem trước`, không `<ToppingToiDa`, không `/products/nhom`; DanhSachMon vẫn có "+ Nhóm mới", Pencil, ↑ ↓, xoá nhóm rỗng, xếp bán chạy (K5) |
| A2 | DanhSachMon: ô tick hien_quay + hien_app gọi `api.put(\`/products/nhom/${…}\`, { hien_quay | hien_app })`; bút chì Topping (`co_dinh`) → `<ToppingToiDa />`, KHÔNG có đổi tên / xoá; dòng "Khách thấy trên App" chỉ khi `quanLy` và gọi `/products/nhom/xem-truoc`; tick KHÔNG đóng bút chì; hai route gọi ĐÚNG là hai route NHOM-MON-1 (so với server/routes/products.js) |
| A3 | `TAB_THIET_LAP`: `nhomgia` tên "Giá bán", quyền manage_settings; câu đầu trang đúng nguyên văn; `THE_DA_DOI.products` vẫn `/kho?muc=nhomgia`; NhomGiaBan còn bảng giá + tick voucher + MỘT nút lưu (`luuTatCaThayDoi`, `updatePricesBatch`) (K5) |
| B1 | menu.js không `LOI_TAT`; `timMuc('gia ban')` không ra lối Kho; `timMuc('')` đủ 4 khối; ô tìm chỉ ra nút của Quản lý |
| B2 | `luoiQuanLy` đúng 4 khối theo thứ tự; không "Tiền & báo cáo"; `loiThem('orders')` vẫn có Hoàn tiền (K5); App.jsx còn route `reports`, `refunds` (K5) |
| B3 | `laTheCaiDat`: mọi `?the=` trong menu.js là thẻ hợp lệ (K5: không nút nào của Quản lý bị đẩy về /quan-ly); '', null, 'lạ', 'constructor', '__proto__' → sai; `packages` đúng; `products` / `inPhieu` vẫn được `duongMoiCuaThe` chuyển trước; App.jsx `CaiDat` có `Navigate to="/quan-ly"`; Settings.jsx hết `NHOM_THE`, `theRieng`, `<CongQr`; QuanLy.jsx có `<CongQr` sau `manage_settings` |
| C1–C2 | index.jsx: nhánh Thiết lập KHÔNG vẽ `TAB_CHINH.map`, CÓ nút "← Việc hằng ngày" gọi `doiTab('viec')`; nhánh chính CÓ "⚙ Thiết lập", cùng `kho-tab`, không còn `thiet-lap` / `kho-tabs-con` ở kho.css; thứ tự tab Thiết lập đúng 6 mã (không `ncc`) |
| C3 | `hopLe` / `useState(... timKiem.get('muc'))` giữ nguyên (K5); kho.css hàng tab `overflow-x: auto` giữ (điện thoại không tràn) |
| D2 | ESLint no-undef trên mọi file đụng (khuôn B7a thu_GONMENU1) |
Đột biến (dot_bien.py): VS- (vá sai) và BV- (bỏ vá) cho từng chỗ vá — ghi bảng vào trang_thai.md.

## Bài cũ phải sửa (hành vi chủ quán duyệt đổi → bài sửa thường, đỏ trên gốc, ghi SỐ CA — LUẬT §6.8)
Chạy `npm test` sau khi vá để biết bài nào đỏ, rồi sửa đúng các dòng khoá hành vi cũ: dự kiến thu_BH2, thu_GONMENU1, thu_GIAODIEN1 / 2 / 4, thu_TOPPING2, thu_KHOMON1,
thu_KHO2b, thu_BAO1a / 1b (số đếm fetch / lỗi theo file).

## Đường song song cần canh (K4) và luồng hợp lệ (K5)
- Mọi chỗ gọi `/products/nhom` ở client: grep `client/src` — chỉ còn DanhSachMon (+ tải danh sách nhóm ở màn khác nếu có); NhomGiaBan hết.
- Mọi chỗ vẽ `LOI_TAT` / "Ở Kho và Khách hàng", `theRieng`, `NHOM_THE`, `kho-tabs-con`, `thiet-lap` — grep trước khi xoá.
- Luồng hợp lệ KHÔNG được chặn: dấu trang `/settings?the=products|inPhieu` (chuyển Kho), `?the=tiers|goiNap|pin|users…` (mở thẻ), `?the=packages`, `/reports`, `/refunds`, `/kho?muc=nhomgia`,
  nhân viên không manage_settings không thấy tab Giá bán (`duoc`), người không quyền vẫn vào được /quan-ly (lưới trống có câu rõ — B7b cũ).
- Số ngân sách: ~250 dòng code (đa phần xoá) + ~250 dòng thử.
