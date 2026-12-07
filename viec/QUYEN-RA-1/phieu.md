# QUYEN-RA-1 — "Ai được làm gì" đầy đủ, đúng nghĩa, khớp máy chủ (rà toàn bộ quyền)

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 13:40 (main 174d1320). Máy: Claude Code · OPUS. Phân quyền = bảo mật → CHỜ DUYỆT KẾ HOẠCH.
     Chủ quán 06.12 12:44: "có vẻ 'ai làm được gì' trong quản lý chưa đầy đủ, rà soát kiểm tra"; 13:16: "rà soát thật kỹ trước khi đề xuất để tránh làm đi làm lại".
     CHAT ĐÃ RÀ (main 174d1320, grep `checkPermission(` + `role ===/!== 'owner'` toàn server/, menu client):
     (1) Danh sách màn hiện = server/routes/users.js:183-205 `allPermissions` (15 quyền + 4 nd_* + 3 kho_* + 1 dòng chữ). middleware/auth.js:101-122: owner luôn qua; vai trò khác
         KHÔNG có dòng pos_permissions = CẤM.
     (2) 5 quyền máy chủ ĐANG kiểm mà KHÔNG có ô trên màn: refund_package (packages.js ×2), xac_nhan_ck_tay (thanh-toan.js), xoa_pin_khach (customers.js, thanh-toan.js),
         cap_hang (membership.js ×2), sua_ngay_sinh (customers-v2.js). Gieo ở database.js:1104-1113, nang_cap/013, /017.
     (3) Ô CHẾT (có ô, máy chủ không kiểm ở đâu): view_all_orders, import_data; view_customer_balance chỉ client ẩn / hiện (không chặn ở máy chủ).
     (4) Một quyền làm HAI việc khác nghĩa nhãn: manage_users "Quản lý nhân viên" còn chặn SỬA KHÁCH (customers-v2.js:75 địa chỉ, :98 chiết khấu, :177 hồ sơ) và GÓI
         (packages.js:50,76,128); manage_settings "cài đặt hệ thống" chặn 27 chỗ gồm SỬA MÓN / GIÁ / NHÓM (products.js ×16, product-groups.js), Kho (kho/duong.js, duongThe.js),
         âm thanh, màn khách, quảng cáo, mã đăng ký; manage_products "Quản lý sản phẩm" thật ra chỉ gift card + gói nạp (gift-card.js, goi-nap.js).
     (5) Menu client gác bằng quyền KHÁC máy chủ (client/src/pages/QuanLy/menu.js): "Mã giảm giá" = manage_users nhưng discount-codes.js kiểm manage_promotions;
         "In bill & tem" = manage_users; "Điểm & quà" = manage_settings trong khi loyalty.js / rewards.js dùng cả manage_promotions và manage_settings → người có quyền
         thấy nút rồi bấm bị 403, hoặc có quyền mà không thấy nút.
     (6) Khoá CỨNG chỉ chủ quán, màn không nói: settings.js:137 (kho_*), :141 (hoá đơn đỏ), :146 (danh_gia_*), :153 (quà chào mừng), :432, :459; backup.js:334,368,395,434,463;
         goi-nap.js:18; in.js:35 (trạm in); don-thu.js:11; gift-card.js:114 (in lại gift); users.js:231 (lưu "Ai được làm gì"); `chi_chu_quan` (kh/quay.js, menu App khách hàng,
         PIN, Đánh giá Google — không có dòng nào → chỉ owner). Kho theo VAI TRÒ (kho/duong.js NHAN_VIEN / QUAN_LY / CHU_QUAN ~65 chỗ, kho/quyenKho.js LUON / KHONG_BAO_GIO).
     (7) Nhãn lẫn tiếng Anh: "Manager", "Staff", "Owner", "Export / Import dữ liệu", "admin". -->

**Chờ duyệt kế hoạch** — bước 1–3 (đọc, kế hoạch, agent soát), commit, push, DỪNG. Kế hoạch PHẢI kèm **bảng rà đầy đủ** (mục A1) để chủ quán duyệt MỘT lần.

## Nghiệm thu
- A1 **Bảng rà (trong `ke_hoach.md`, máy tự sinh bằng script, không chép tay)**: mỗi chỗ chặn quyền / vai trò ở `server/` (checkPermission, so `role`, quyenKho, chiChuQuan, kho NHAN_VIEN /
  QUAN_LY / CHU_QUAN, nd_*) → một dòng: `file:dòng` · đường (GET/POST …) · việc làm bằng lời thường · quyền / vai trò đang chặn · nút / màn client tương ứng + quyền client đang gác
  · KHỚP / LỆCH. Script để lại trong `viec/QUYEN-RA-1/` để chạy lại lúc gộp.
- A2 **Một nguồn danh sách quyền** `server/utils/danhSachQuyen.js`: mỗi quyền `{ key, nhom, ten, mo_ta (cho làm gì, ở màn nào), mac_dinh { manager, staff } }` + các dòng CHỈ CHỦ QUÁN
  (không ô tick, chỉ dòng chữ). `users.js` GET trả từ đây; màn "Ai được làm gì" vẽ theo nhóm việc TIẾNG VIỆT (Bán hàng & đơn · Khách & thẻ · Tiền & ví · Khuyến mãi · Món & giá ·
  Kho · App khách hàng · Báo cáo & sao lưu · Nhân viên & cài đặt). Tên vai trò: Chủ quán · Quản lý · Nhân viên (không "Owner / Manager / Staff").
- A3 **Đủ 5 quyền còn thiếu** (refund_package, xac_nhan_ck_tay, xoa_pin_khach, cap_hang, sua_ngay_sinh) có ô; giá trị đang lưu giữ NGUYÊN.
- A4 **Ô chết**: bỏ khỏi màn view_all_orders, import_data (dòng CSDL giữ, không xoá); view_customer_balance — kế hoạch đề xuất (a) chặn thật ở máy chủ các đường trả số dư, hoặc (b) bỏ ô,
  kèm danh sách đường đang trả số dư → chủ quán chọn.
- A5 **Tách quyền hai nghĩa** (Q1 — chủ quán chọn): manage_users → "Quản lý nhân viên" + quyền mới "Sửa thông tin khách & gói khách"; manage_settings → "Cài đặt quán" + quyền mới
  "Sửa món, giá, nhóm món"; manage_products đổi nhãn đúng việc ("Gift card & gói nạp"). Bước nâng cấp `069` gieo quyền mới = CHÉP giá trị quyền cũ của từng vai trò → KHÔNG ai được thêm
  hay mất việc lúc nâng cấp; bài thử chứng minh.
- A6 **Menu client khớp máy chủ**: mỗi nút ở `QuanLy/menu.js`, `CaiDat/theCaiDat.js`, `Kho/index.jsx` (tab) gác bằng ĐÚNG quyền / vai trò máy chủ dùng cho màn đó (lấy từ A1). Sửa
  "Mã giảm giá", "In bill & tem", "Điểm & quà" và mọi dòng LỆCH khác của A1.
- A7 **Khoá chống quên (bài thử tĩnh, chạy trong `npm test`)**: mọi khoá trong `checkPermission('…')` của server/ PHẢI có trong `danhSachQuyen.js` (hoặc danh sách ngoại lệ có tên:
  `chi_chu_quan`) và ngược lại mọi ô trên màn phải có ít nhất một chỗ máy chủ kiểm. Thêm quyền mới mà quên → đỏ. Đột biến: bỏ một quyền khỏi danh sách → BẮT; thêm ô chết → BẮT.
- A8 **Không đổi ai được làm gì** ngoài A4 / A5 chủ quán duyệt: bài thử chạy máy chủ thật trên kho SQLite tạm, với 3 vai trò × MỌI đường của A1 → mã trả (200 / 403) TRƯỚC và SAU vá BẰNG
  nhau (trừ đúng các dòng chủ quán duyệt đổi). Đây là ca chính của việc (K5).
- A9 Ghi `LUAT_XAY_APP.md` §4 KHÔNG được (máy không sửa) → đề xuất một dòng luật "thêm quyền = thêm vào danhSachQuyen.js" ở Phát hiện cho chat ghi sổ.
- A10 `npm test`, build dist, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT. Thử tay (chủ quán): mở Quản lý › Ai được làm gì trên điện thoại — đọc được hết, đúng tiếng Việt;
  đăng nhập tài khoản quản lý thử: nút nào thấy thì bấm được.

## Câu hỏi máy đưa vào kế hoạch (chủ quán duyệt cùng bảng A1)
- Q1 Tách manage_users / manage_settings như A5 (đề xuất CÓ — chép giá trị cũ nên không ai đổi quyền lúc nâng cấp).
- Q2 view_customer_balance: chặn thật (a) hay bỏ ô (b).
- Q3 Mỗi dòng LỆCH của A1: theo máy chủ (đề xuất) hay theo nút client.

## KHÔNG làm
- Không đổi luật Kho theo vai trò (quyenKho.js LUON / KHONG_BAO_GIO), không đổi luật "chỉ chủ quán" đang có — chỉ HIỆN chúng thành dòng chữ. Không đổi PIN, đăng nhập, hợp đồng /api/kh.

## Phạm vi
- client/src/pages/Customers.jsx
- client/src/pages/Orders.jsx
- client/src/App.jsx
- client/src/pages/Kho/DanhSachMon.jsx
- client/src/pages/Kho/SanPham.jsx
- client/src/pages/Kho/ToppingMon.jsx
- client/src/pages/Kho/DinhMuc.jsx
- viec/QUYEN-RA-1/**
- server/nang_cap/069_*.js
- server/utils/danhSachQuyen.js
- server/middleware/auth.js
- server/routes/*.js
- server/kho/duong.js
- server/kho/duongThe.js
- server/database.js
- client/src/pages/Settings.jsx
- client/src/pages/CaiDat/**
- client/src/pages/QuanLy/menu.js
- client/src/pages/Kho/index.jsx
- client/src/contexts/AuthContext.jsx
- client/src/utils/**
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng sau bảng A1 (dự kiến ~350 code + ~400 thử).

## Đổi cấu trúc DB
có — `server/nang_cap/069_*.js` gieo dòng quyền mới (A5) bằng cách chép giá trị cũ; chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG xoá dòng pos_permissions. KHÔNG nới bất kỳ chặn nào ngoài dòng chủ quán duyệt.
