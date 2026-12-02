# GON-MENU-2 — Mỗi thứ MỘT chỗ: nhóm món chỉ ở Món & công thức · bỏ lối trùng ở Quản lý · Kho hai tầng tách bạch (⚙ Thiết lập / ← Việc hằng ngày)

<!-- Phiếu do chat POS soạn 01.12.2026 17:50 (bàn 44, main 00ce1438 — đã có GON-MENU-1 #124). Máy: Claude Code · SONNET. Việc THƯỜNG (giao diện / bố trí, không tiền)
     → chạy thẳng tới hết, KHÔNG chờ duyệt kế hoạch. Làm TRƯỚC GIAO-DIEN-5 (để lượt làm đẹp áp vào cấu trúc đã gọn). Trước khai trương.
     LỜI CHỦ QUÁN (01.12 16:24–16:49, thử tay GON-MENU-1): "phong cách hiển thị vẫn là giao diện cũ" · "bấm Nhận hàng thì toàn bộ menu nhóm món biến mất" · "chỉ còn ở 1
       chỗ thôi, bây giờ lại có đường dẫn từ Quản lý để đưa vào Thiết lập ở kho là thừa thãi. Rà soát để mỗi thứ ở đúng vị trí cần thiết của nó, không thừa không chồng
       chéo." 17:20: "đồng ý cả 6" (bảng 6 mục của chat — mục 6 thuộc KHO-SUA-LOAT-1, không thuộc phiếu này).
     CHAT ĐÃ ĐỌC (main 00ce1438):
       - Nhóm món quản lý ở HAI nơi: Kho › Món & công thức (DanhSachMon.jsx:3–5 — "+ Nhóm mới", bút chì đổi tên, ↑ ↓ thứ tự nhóm, xoá nhóm rỗng B5, "Xếp theo bán chạy"
         B6) VÀ Kho › Nhóm & giá bán (CaiDat/NhomGiaBan.jsx:198–232 — bảng Nhóm món: Lên / Xuống / Sửa tên / Xoá / Thêm + công tắc hien_quay / hien_app :210–211 +
         "Xem trước khách thấy trên App"); ToppingToiDa (số phần topping tối đa) gắn trong NhomGiaBan.jsx:89; câu đầu trang NhomGiaBan.jsx:87 "Giá sửa ở Kho › Sản phẩm…".
       - Quản lý: ô tìm thêm nhóm "Ở Kho và Khách hàng" từ LOI_TAT (QuanLy/menu.js — Món & công thức, Nhóm & giá bán, In phiếu kho, Danh sách khách); khối "Tiền & báo
         cáo" (Đối soát tiền /reports?tab=doisoat · Hoàn tiền /refunds · Báo cáo doanh thu /reports) trùng thanh trái "Hôm nay" (/hom-nay = Reports, App.jsx:82) và lối
         "Hoàn tiền" ở màn Đơn hàng (menu.js LOI_THEM.orders).
       - `/settings` KHÔNG kèm `?the=` vẫn vẽ trang Cài đặt cũ đủ hàng nhóm (Settings.jsx:820–… — "Bán hàng / Khách hàng / Hệ thống" + nút emoji kiểu cũ) = lối vào thứ hai
         song song Quản lý.
       - Kho hai tầng: hàng Thiết lập chỉ vẽ khi tab hiện tại là tab Thiết lập (Kho/index.jsx:126); nút "Thiết lập" :124 nhỏ / xám; ở Thiết lập vẫn hiện hàng việc hằng ngày. -->

## Mục tiêu
Mỗi chức năng có đúng MỘT chỗ, người dùng không gặp hai lối cho cùng một việc; Kho tách rõ "việc hằng ngày" và "Thiết lập" để không lạc.

## Nghiệm thu
### A. Nhóm món — chỉ ở Kho › Thiết lập › Món & công thức
- A1 Bỏ bảng "Nhóm món" + "Xem trước khách thấy trên App" khỏi NhomGiaBan.jsx. Mọi việc với nhóm (thêm, đổi tên, ↑ ↓, xoá nhóm rỗng, xếp bán chạy) chỉ còn ở DanhSachMon.
- A2 Bút chì nhóm ở DanhSachMon thêm hai công tắc "Hiện ở quầy" / "Hiện trên App" (gọi ĐÚNG route NHOM-MON-1 đang dùng ở NhomGiaBan — không viết route mới); nhóm Topping
  cố định: bút chì chỉ có "Số phần tối đa mỗi topping / ly" (chuyển ToppingToiDa vào đây; logic + khoá cài đặt `topping_toi_da_phan` giữ nguyên) — không có đổi tên / xoá.
  Dòng nhỏ "Khách thấy trên App: Nước ép (6) · Trà (3) …" chuyển về đầu danh sách món (một dòng, chỉ chủ / quản lý).
- A3 Tab "Nhóm & giá bán" đổi tên **"Giá bán"** (mã `nhomgia` giữ — dấu trang cũ / `THE_DA_DOI` vẫn mở đúng); còn: bảng Quản lý giá bán + tick voucher (MỘT nút lưu như cũ),
  nhóm đặc biệt, món tặng khách mới. Câu đầu trang: "Giá từng món sửa ở Món & công thức; ở đây chỉnh giá hàng loạt, nhóm đặc biệt và món tặng khách mới." (chủ quán đồng ý).
### B. Quản lý — chỉ việc của quán (4 khối)
- B1 Bỏ `LOI_TAT` và nhóm "Ở Kho và Khách hàng" khỏi ô tìm (menu.js `timMuc`): ô tìm chỉ tìm nút của Quản lý.
- B2 Bỏ khối "Tiền & báo cáo": Báo cáo + Đối soát chỉ mở từ "Hôm nay" (thanh trái / điện thoại); Hoàn tiền chỉ mở từ màn Đơn hàng (lối LOI_THEM có sẵn). Đường `/reports`,
  `/reports?tab=doisoat`, `/refunds` VẪN mở được (dấu trang cũ không gãy) — chỉ bỏ nút trùng. Quản lý còn 4 khối: Khách & thẻ · Khuyến mãi · Nhân viên · Cài đặt quán.
- B3 `/settings` KHÔNG kèm `?the=` (hoặc `?the=` lạ) → chuyển về `/quan-ly` (App.jsx / Settings.jsx — một chỗ). `/settings?the=<mã>` từ nút Quản lý giữ như nay (một thẻ +
  "← Quản lý"). Bỏ phần vẽ hàng nhóm cũ không còn đường tới (không để code chết); thẻ `packages` (gói tạm ngưng) giữ đường như LOI cũ nếu bài thử cần — ghi Phát hiện.
### C. Kho hai tầng tách bạch
- C1 Nút **"⚙ Thiết lập"** cùng cỡ / kiểu các tab (không xám nhỏ), đặt cuối hàng việc hằng ngày; chỉ chủ / quản lý thấy (như nay).
- C2 Đang ở Thiết lập: ẨN hàng việc hằng ngày; đầu hàng Thiết lập có nút **"← Việc hằng ngày"** (về tab Việc hôm nay). Thứ tự hàng Thiết lập: Món & công thức · Giá bán ·
  Nguyên liệu · Định mức · Hao hụt · Cài đặt kho (Nhà cung cấp do KHO-SUA-LOAT-1 thêm sau — KHÔNG thêm ở đây).
- C3 `/kho?muc=<mã>` mở thẳng tab đó như nay; điện thoại: hai hàng cuộn ngang, không tràn trang.
### D. Kiểm
- D1 `cong_cu/thu_GONMENU2.js` ĐỎ trên gốc: NhomGiaBan không còn bảng nhóm / ToppingToiDa; DanhSachMon có công tắc hien_quay / hien_app gọi đúng route + ToppingToiDa ở nhóm
  Topping; tên tab "Giá bán" + câu mới; menu.js không còn LOI_TAT / khối Tiền & báo cáo, `timMuc('gia ban')` không trả lối Kho; `/settings` trần → /quan-ly; Kho: khi tab
  Thiết lập thì KHÔNG vẽ hàng chính và CÓ nút "← Việc hằng ngày"; khi tab chính thì có "⚙ Thiết lập". Sửa bài cũ khoá hành vi đã đổi (thu_BH2, thu_GONMENU1, thu_GIAODIEN2,
  thu_TOPPING2, thu_KHOMON1… — bài sửa thường, đỏ trên gốc, ghi SỐ CA; LUAT §6.8).
- D2 K5 phải KHÔNG đổi: bật / tắt hiện quầy / App vẫn ghi đúng (bài NHOM-MON-1); số phần topping lưu như TOPPING-2; giá + tick voucher một nút lưu; dấu trang
  `/settings?the=products|inPhieu`, `/reports`, `/refunds` vẫn mở; quyền giữ như cũ (Giá bán: manage_settings).
- D3 `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT; Chrome chụp Kho (tab chính + Thiết lập), Món & công thức (bút chì nhóm thường + Topping), Giá bán,
  Quản lý ở 390 / 820 / 1.280 px, scrollWidth = bề rộng màn. Thử tay (báo cáo): (1) Kho › ⚙ Thiết lập → chỉ còn hàng Thiết lập, bấm "← Việc hằng ngày" quay ra; (2) Món &
  công thức › bút chì một nhóm → tắt "Hiện trên App" rồi bật lại; (3) Quản lý còn 4 khối, gõ "giá" không ra lối sang Kho.

## Phạm vi
- viec/GON-MENU-2/**
- client/src/pages/Kho/**
- client/src/pages/CaiDat/**
- client/src/pages/QuanLy/**
- client/src/pages/Settings.jsx
- client/src/App.jsx
- client/src/index.css
- client/dist/**
- cong_cu/thu_GONMENU2.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code (phần lớn là dời / xoá) + ~250 dòng thử. **Phương án đơn giản nhất đã xét:** dời thành phần có sẵn (ToppingToiDa, công tắc) vào bút chì nhóm; không route
mới; xoá lối trùng thay vì thêm lối mới.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG sửa server/** (route nhóm / topping / giá dùng nguyên); KHÔNG đổi quyền; KHÔNG sửa client/src/pages/BanHang/**, ban_mau_pos/**.
- KHÔNG làm đẹp toàn trang (đó là GIAO-DIEN-5) — chỉ giữ kiểu Kho hiện có cho phần mới; KHÔNG thêm tab Nhà cung cấp (KHO-SUA-LOAT-1).
