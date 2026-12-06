# XOA-MON-1 — Xoá món (vào "Món đã xoá", khôi phục được) · xoá nhóm kèm món

<!-- Phiếu do chat POS bàn 46 soạn 06.12.2026 10:50 (main 03362bc7). Máy: Claude Code · OPUS. Chủ quán 10:40: "bây giờ chưa có nút xoá món/nhóm".
     Mẫu đã cho chủ quán xem: trang mẫu tab ⑨ (artifact 0436f4cb…, "Xoá món / nhóm").
     CHAT ĐÃ ĐỌC (origin/main 03362bc7):
     - server/routes/products.js:97 chú thích "Không có đường xoá cứng (món đã có đơn giữ lịch sử)" → giữ: KHÔNG xoá dòng pos_products.
     - products.js:394-405 DELETE /nhom/:ma: chỉ nhóm không gốc (MA_NHOM_GOC = ['juice','tea'] :278), không cố định, và `NOT EXISTS pos_products WHERE category = ma`
       (kể cả món ẩn) → nhóm còn món là 409 NHOM_CON_MON.
     - client/src/pages/Kho/DanhSachMon.jsx:76-77,120 nút "Xoá nhóm" trong bút chì, MỜ khi nhóm còn món (kể cả món ẩn) → chủ quán tưởng không có nút.
     - server/kho/mon.js:29 tên trùng chỉ xét is_active = 1. Đọc pos_products ở ~40 chỗ (grep "FROM pos_products" server/) — đa số đã lọc is_active.
     Số bước nâng cấp: main tới 064; nhánh KHO-DON-VI-2 giữ 065 → bước này dùng 066 (BUOC-KHOA-1 chặn trùng). -->

**Chờ duyệt kế hoạch** (đụng dữ liệu món mà gói / combo / voucher / công thức trỏ tới). Chat POS duyệt trong khung dưới đây; ngoài khung thì hỏi chủ quán.

## Nghiệm thu
- A0 Kế hoạch: liệt kê MỌI chỗ đọc / chọn món (grep `FROM pos_products`, `products` trong server/ và client/src/) — mỗi chỗ ghi: món đã xoá có cần ẩn không, đã lọc qua
  `is_active` chưa. Liệt kê mọi thứ TRỎ tới món (gói, combo, voucher / mã giảm theo món, công thức kho, topping_cho_mon, quảng cáo, màn khách, nhóm giá theo hạng…) và cách xử lý
  khi món bị xoá. Hỏi chat trước khi chặn xoá vì bất cứ thứ gì.
- A1 Bước nâng cấp `066_xoa_mon.js`: THÊM cột `pos_products.da_xoa INTEGER DEFAULT 0`, `xoa_luc TEXT`, `xoa_boi TEXT` (chỉ thêm, sao lưu theo luật nâng cấp).
- A2 Máy chủ — xoá món: `POST /api/pos/products/:id/xoa` (quyền `manage_settings`, như xoá nhóm): một giao dịch đặt `da_xoa = 1, is_active = 0, xoa_luc = getNow(), xoa_boi`;
  gỡ món khỏi `topping_cho_mon` của món khác (dùng hàm có sẵn ở kho/mon.js, không chép công thức). Đã xoá rồi → 200 lặp lại được. Không thấy → 404 `KHONG_THAY`.
  Khôi phục: `POST /api/pos/products/:id/khoi-phuc` → `da_xoa = 0`, **is_active giữ 0** (chủ quán tự bật bán lại); tên trùng với món đang bán → 409 `TEN_TRUNG`.
  Mọi lỗi mới theo mẫu `{ error, code }`. Ghi nhật ký sửa món như các lần sửa khác.
- A3 Món đã xoá KHÔNG hiện: quầy, App (`/api/kh/menu`), màn khách, danh sách Kho, mọi ô chọn món (topping, món được thêm, công thức, gói, combo, voucher, quảng cáo).
  Đơn cũ / báo cáo / đối soát / lịch sử khách GIỮ tên món như cũ (đọc theo id, không lọc da_xoa).
- A4 Máy chủ — xoá nhóm: DELETE /nhom/:ma cho xoá khi nhóm không còn món **chưa xoá**; tham số `kem_mon=1` → cùng giao dịch xoá (mềm, như A2) mọi món chưa xoá trong nhóm
  rồi xoá nhóm. Món đã xoá của nhóm chuyển về "Chưa xếp nhóm" (category giống món chưa xếp nhóm hiện nay — máy đọc code để biết giá trị đó). Nhóm gốc / cố định
  (Topping) giữ 409 như cũ. Điều kiện chặn đua vẫn nằm trong câu ghi.
- A5 Giao diện (theo mẫu tab ⑨): màn sửa món có nút **"🗑 Xoá món"** cuối form (chủ / quản lý) → hỏi lại ngay trong màn (KHÔNG window.confirm) với số đơn cũ
  ("N đơn cũ vẫn giữ tên món") → Xoá. Danh sách Kho có ngăn **"🗑 Món đã xoá (N)"** cuối trang, mỗi dòng "tên · xoá bởi … ngày" + nút **Khôi phục**.
  Bút chì nhóm: nút "Xoá nhóm" KHÔNG mờ nữa; nhóm còn món → dòng cam "Nhóm còn N món: …" và hộp hỏi "Xoá nhóm và N món". Nhóm cố định không có nút.
- A6 Bài thử ĐỎ trên gốc: xoá món → biến khỏi /products quầy, /api/kh/menu, danh sách Kho, ô chọn topping; đơn cũ có món đó vẫn đọc ra tên; khôi phục → về Kho, is_active 0;
  nhân viên thường → 403 (cả xoá, khôi phục, xoá nhóm kèm món); xoá nhóm kèm món (một giao dịch — đột biến tách 2 giao dịch → BẮT); nhóm cố định → 409; tên trùng khi khôi
  phục → 409; K5: món chưa xoá cùng tên với món đã xoá vẫn thêm / sửa được. Đột biến cho từng chỗ lọc ở A3 (gỡ `da_xoa` khỏi một chỗ → BẮT). `npm test`, `--day-du`,
  `/ra-soat`, `cong.js chay` ĐẠT. Build `client/dist`.
- A7 Thử tay (chủ quán, ≤ 3 thao tác): xoá "Món test" → không còn ở quầy và App → Khôi phục ở "Món đã xoá".

## KHÔNG làm
- Không xoá cứng dòng nào. Không đổi đơn cũ, báo cáo, đối soát. Không đổi giá, gói, voucher (chỉ ẩn món khỏi ô chọn; thứ đã trỏ tới món — ghi trong kế hoạch A0, hỏi chat).

## Phạm vi
- viec/XOA-MON-1/**
- server/nang_cap/066_xoa_mon.js
- server/routes/products.js
- server/kho/**
- server/routes/kh/**
- server/utils/**
- server/routes/quang-cao.js
- server/routes/loyalty.js
- client/src/pages/Kho/**
- client/src/pages/BanHang/**
- client/src/pages/CaiDat/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
có — 066_xoa_mon.js (chỉ thêm cột)

## Thư viện mới
không

## Soát bảo mật
có (route mới, quyền manage_settings)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Đổi cửa /api/kh (nếu có) → cùng PR sửa HOP_DONG_API_KH.md + tăng PHIEN_BAN (số kế tiếp sau bản trên main lúc gộp).
