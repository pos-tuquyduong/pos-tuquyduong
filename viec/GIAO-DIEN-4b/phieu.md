# GIAO-DIEN-4b — Làm đẹp đợt 1b: màn Kho theo mẫu, vai trò tiếng Việt, chip nhóm một hàng trên điện thoại, bỏ emoji ở các màn hay dùng

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9 — đã có GIAO-DIEN-4 #112, KHO-GON-2 #113). Máy: Claude Code · SONNET.
     Việc GIAO DIỆN (CSS + JSX phần nhìn + client/dist + bài thử) → việc thường: KHÔNG chờ duyệt kế hoạch, chạy thẳng tới hết. KHÔNG đụng server/.
     Tiếp GIAO-DIEN-4 (chủ quán duyệt mẫu 28.11 17:00, khẩu hiệu "Đông Y Dưỡng Thể"). Mẫu: viec/GIAO-DIEN-4/mau_giao_dien.html (màn Kho: thẻ giấy,
     vòng tiến độ, vạch tồn). Biến màu + TieuDeMan + AnhMon đã có từ GIAO-DIEN-4 — DÙNG LẠI, không viết bộ thứ hai.

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - Kho/index.jsx:99 `<h1 className="page-title">📦 Quản lý kho</h1>` (emoji + chưa dùng TieuDeMan).
       - Kho/kho.css:3–4 `.kho-tab` viền xám, `.kho-tab.on` nền XANH NGỌC #0f766e — lạc màu (app đỏ / vàng / kem); :74 khối ≥ 769 px của GIAO-DIEN-3 (giữ).
       - Layout.jsx:142 và :199 vai trò hiện tiếng Anh "Owner" / "Manager" / "Staff".
       - BanHang/banHang.css:94 `.bh-chip-hang { flex-wrap: wrap }` → điện thoại chip nhóm xuống 2 dòng (ảnh GIAO-DIEN-4 banhang_390.png).
       - Emoji .jsx còn 216 chỗ / 45 file; màn hay dùng: Orders 28 · Reports 19 · DoiSoat 11 · Kho/* 19 (XemPhieu 6, NhanHang 4, SanPham 3, NguyenLieu 2,
         ToppingMon 2, index 1…) · DonApp 4 · ViKhach 4 · SoSach 3.
     SONG SONG: MATKHAU-1 (Opus) sửa Customers.jsx + khối chi tiết khách; KH-MUA-2 (Opus) sửa pages/GiaoHang/** → việc này KHÔNG sửa các file đó.
     Settings.jsx (55 emoji) + CaiDat/** + các file in (Invoice*, InPhieu) để đợt sau (GIAO-DIEN-4c). -->

## Mục tiêu
Màn Kho cùng diện mạo với Bán hàng / Quản lý (thẻ giấy, chip đỏ, icon vẽ, không emoji); vai trò dưới tên người dùng bằng tiếng Việt; trên điện thoại hàng
nhóm món ở Bán hàng là MỘT hàng vuốt ngang; các màn hay dùng (Đơn, Báo cáo, Đối soát, Đơn App, Ví khách, Sổ sách) hết emoji. Vị trí nút, chữ trên nút,
hành vi giữ nguyên; vừa khít điện thoại / máy tính bảng / máy tính (GIAO-DIEN-3).

## Nghiệm thu
### A. Kho (`client/src/pages/Kho/**`)
- A1 Tiêu đề Kho dùng `TieuDeMan` (icon lucide Package / Warehouse) thay "📦 Quản lý kho".
- A2 `.kho-tab` theo chip của GIAO-DIEN-4: nền giấy, viền kem; `.on` = đỏ (biến màu chung), KHÔNG còn #0f766e. Điện thoại một hàng vuốt ngang (giữ), ≥ 769 px
  xuống dòng (giữ khối GIAO-DIEN-3).
- A3 Thẻ / khối trong Kho (Việc hôm nay, Tồn kho, thẻ nguyên liệu, Pha chế, Nhận hàng, Diễn biến) dùng nền giấy, viền kem, bo 16px như `.card` chung; nhãn tồn
  (đủ / dưới ngưỡng / hết) theo màu mẫu (vàng nhạt / đỏ), vạch tồn vàng → đỏ khi thấp; chữ than, tiêu đề khối Playfair đỏ đậm. Màu đặt bằng BIẾN chung, không
  rải mã màu mới.
- A4 Emoji trong Kho/* → icon lucide (nút, tiêu đề khối) hoặc bỏ / chữ (chỗ trang trí). Emoji nằm trong phần IN của phiếu kho (inPhieuKho.css / khối in của
  XemPhieu) → GIỮ NGUYÊN, ghi Phát hiện (tờ in không đổi).
### B. Khung chung
- B1 Layout.jsx :142 và :199: vai trò tiếng Việt từ MỘT bảng (owner → "Chủ quán", manager → "Quản lý", staff → "Nhân viên"; vai trò lạ → hiện nguyên mã).
- B2 Bán hàng — điện thoại (≤ 768 px): `.bh-chip-hang` một hàng vuốt ngang (nowrap + overflow-x auto, ẩn thanh cuộn, chip không co chữ); máy tính giữ như nay.
### C. Bỏ emoji ở màn hay dùng
- C1 Orders.jsx, Reports.jsx, components/DoiSoat.jsx, DonApp.jsx, components/ViKhach.jsx, components/SoSach.jsx: emoji → icon lucide (nút / tiêu đề) hoặc
  chữ (trong câu). Dấu ✓ / ✗ trong chữ trạng thái: thay bằng icon lucide Check / X cùng cỡ chữ, hoặc chữ — kế hoạch chọn MỘT cách, dùng thống nhất.
- C2 Chỗ emoji nằm trong chữ máy chủ trả / chữ bài thử đang kiểm → đổi theo LUAT §6.7–6.8 (bài sửa thường, ghi SỐ CA).
### D. Kiểm
- D1 `cong_cu/thu_GIAODIEN4b.js` (đọc file): không emoji trong các file mục A (trừ khối in) + C; `.kho-tab.on` không còn #0f766e và dùng biến đỏ chung; bảng
  vai trò một chỗ (ca vai trò lạ); `.bh-chip-hang` nowrap CHỈ trong @media ≤ 768 px (ca ĐỎ: đặt ngoài @media). ĐỎ trên d4f446a9; đột biến từng vế + đối chứng.
- D2 thu_GIAODIEN3 + thu_GIAODIEN4 vẫn xanh; `bash ban_mau_pos/chay_thu.sh` 186 / 0 (không sửa bản mẫu).
- D3 `cd client && npm run build`; `npm test`; `--day-du`; `node tu_chay/cong.js chay` ĐẠT.
- D4 Có Chrome: chụp Kho (Việc hôm nay, Tồn kho, Pha chế) + Bán hàng ở 390 / 820 / 1.280 px, scrollWidth = bề rộng màn, lưu viec/GIAO-DIEN-4b/. Không có → CHƯA KIỂM.
- D5 Thử tay (báo cáo): (1) điện thoại: Kho — nút đang chọn màu đỏ, không emoji, thẻ giấy; (2) điện thoại: Bán hàng — hàng nhóm món một dòng, vuốt ngang được;
  (3) máy tính: dưới tên hiện "Chủ quán".

### E. Bổ sung 29.11 11:35 (chủ quán gửi ảnh iPhone, POS mở từ màn hình chính)
- E1 **Dải mờ trên cùng:** client/index.html có `apple-mobile-web-app-status-bar-style = black-translucent` nhưng viewport KHÔNG có `viewport-fit=cover` và
  không chỗ nào dùng `env(safe-area-inset-top)` (grep → 0) → nội dung nằm dưới thanh giờ / pin, iPhone phủ một dải mờ lên hàng nút Giao hàng / Màn khách /
  Màn bán hàng. Sửa: nội dung bắt đầu DƯỚI thanh giờ / pin trên mọi màn và trong menu kéo ra (cách gợi ý: thêm `viewport-fit=cover` + `padding-top:
  env(safe-area-inset-top)` cho khung trang trên điện thoại và `.mobile-menu`; nền vùng thanh giờ = màu kem; `theme-color` đổi #FEF7ED). Không thêm
  `user-scalable=no` (T3 của thu_GIAODIEN3). Máy tính / Android không đổi gì khác (env = 0). Ghi CHƯA KIỂM: chỉ thấy được trên iPhone thật.
- E2 **Menu kéo ra (điện thoại, nút "Thêm")** — `.mobile-menu` (index.css ~806) đang nền TRẮNG, `mobile-menu-user` hiện vai trò tiếng Anh: làm như thanh bên
  máy tính (sơn mài đỏ + mây vàng, logo, "Tứ Quý Đường", khẩu hiệu "Đông Y Dưỡng Thể" từ CÙNG hằng số; mục đang chọn vạch vàng; nút Đăng xuất viền vàng
  nhạt); vai trò từ bảng B1. Dùng lại lớp / biến của `.sidebar`, không chép khối CSS thứ hai.
- E3 Thêm vào thu_GIAODIEN4b: viewport có `viewport-fit=cover` + có quy tắc `env(safe-area-inset-top)` trong @media ≤ 768 px; `.mobile-menu` không còn nền
  `white`; vai trò trong menu kéo ra lấy từ bảng B1 (ca ĐỎ: còn "Owner"). Thử tay thêm: (4) iPhone, POS mở từ màn hình chính: hàng nút trên cùng rõ, không mờ;
  (5) bấm "Thêm": menu đỏ sơn mài, dưới tên hiện "Chủ quán".

## Phạm vi
- viec/GIAO-DIEN-4b/**
- client/index.html   <!-- bổ sung 29.11 (mục E1): CHỈ thẻ meta viewport / theme-color / status-bar -->
- client/src/index.css
- client/src/components/Layout.jsx
- client/src/components/TieuDeMan.jsx
- client/src/pages/Kho/**
- client/src/pages/BanHang/banHang.css
- client/src/pages/Orders.jsx
- client/src/pages/Reports.jsx
- client/src/pages/DonApp.jsx
- client/src/components/DoiSoat.jsx
- client/src/components/ViKhach.jsx
- client/src/components/SoSach.jsx
- client/dist/**
- cong_cu/thu_GIAODIEN4b.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng CSS / JSX + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** đổi lớp `.kho-tab` + khối thẻ Kho sang biến / lớp chung của GIAO-DIEN-4; thay emoji
bằng icon lucide có sẵn; không thêm component ngoài TieuDeMan.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không — chỉ phần nhìn.

## Cấm
- KHÔNG sửa server/**, ban_mau_pos/**, client/src/pages/Customers.jsx, client/src/pages/GiaoHang/**, Settings.jsx, client/src/pages/CaiDat/**,
  client/src/components/InvoicePrint.jsx · InPhieu.jsx · InvoicePreview.jsx, client/src/pages/Kho/inPhieuKho.css.
- KHÔNG đổi chữ trên nút, vị trí / thứ tự nút, lời gọi máy chủ, hành vi; KHÔNG thêm nút. Phần in của phiếu kho giữ nguyên.
