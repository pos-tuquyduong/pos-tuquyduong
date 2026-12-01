# KHO-DON-VI-1 — Chọn đơn vị khi gõ số kho (g / kg · ml / lít · gói / chai…) + quy cách đóng gói từng nguyên liệu

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · OPUS. Việc KHO (số tồn + giá nhập → giá vốn) → "Chờ duyệt kế hoạch".
     TRƯỚC khai trương (chủ quán 29.11 12:24 đồng ý). LÀM SAU GIAO-DIEN-4b (Sonnet đang sửa giao diện client/src/pages/Kho/**) — chat ghép main có
     GIAO-DIEN-4b vào nhánh này TRƯỚC khi chủ quán chạy `/lam-viec`; nếu nhánh chưa có commit GIAO-DIEN-4b thì DỪNG hỏi.

     CHỦ QUÁN 29.11 (ảnh màn Tồn kho › Chỉnh tồn tay · Cà phê "Máy ghi 1.000 g. Gõ số đang có thật." + một ô số trần):
       - GIỮ tên "Điều chỉnh tồn tay" (không đổi tiêu đề, không thêm câu giải thích dài).
       - Cạnh ô số có ô CHỌN ĐƠN VỊ: g / kg, ml / lít, và gói / chai / túi… khi nguyên liệu đã khai quy cách; dòng xem trước "→ máy sẽ ghi …".
       - Mỗi nguyên liệu khai QUY CÁCH ĐÓNG GÓI một lần ở Kho › Nguyên liệu (vd Cà phê 1 gói = 500 g; Siro 1 chai = 750 ml); dùng ở Chỉnh tồn tay,
         Nhận hàng, Phát sinh (gõ "3 gói" → máy tự đổi 1.500 g). Đơn vị khác ngoài danh sách: chủ quán chưa nêu → dùng danh sách mặc định A3.

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - 001_kho.js:23–32 kho_nguyen_lieu: don_vi_luu (thường kg), don_vi_hien (thường g), he_so_doi (1 đơn vị hiện = he_so_doi đơn vị lưu; g → kg 0.001);
         gia_nhap = đồng / 1 đơn vị LƯU. nhapSx.js:23 DON_VI_HIEN theo nhóm.
       - Đổi đơn vị HIỆN NAY ở MÀN: chung.js:15 `veLuu(x, heSo)` / `raHien` — ChinhTonTay.jsx:26 (`thuc`), NhanHang.jsx:60 (`luong`, `don_gia` — đơn giá đang
         theo đơn vị nào? kế hoạch ĐỌC và ghi rõ), DatHang.jsx:32–35, KiemKe.jsx:32–39. Máy chủ nhận số đã ở đơn vị LƯU.
       - duong.js:469 POST /chinh-tay (QUAN_LY), POST /phieu-nhan, POST /phieu-phat-sinh, POST /kiem-ke (KHO-GON-1). Bước nâng cấp: main có 001…037. -->

**Chat bàn 43 (29.11):** nhánh đã ghép GIAO-DIEN-4b + MATKHAU-1 (a0a26da4 — hai PR #115, #114 chờ gộp). Bước nâng cấp: 038 đã dùng
(MATKHAU-1), 039 dành cho KH-MUA-2 → việc này dùng **040**.

**Chờ duyệt kế hoạch:** viết `viec/KHO-DON-VI-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Không ai phải tự nhân / chia đơn vị khi gõ số kho: chọn đơn vị ngay cạnh ô số, thấy trước máy sẽ ghi bao nhiêu; gõ theo gói / chai thì máy đổi theo quy cách
chủ quán khai. Tránh lỗi gõ "1" (kg) mà máy hiểu 1 g. Số tồn và giá vốn vẫn ĐÚNG như hôm nay.

## Nghiệm thu
### A. Đơn vị và quy cách (máy chủ — MỘT chỗ đổi)
- A1 Hàm thuần `server/kho/tinh.js` `doiVeLuu(nguyenLieu, so, donVi, quyCach)` → số theo đơn vị LƯU (và `doiRaDonVi` chiều ngược để hiện): cùng loại khối lượng
  g ↔ kg (1.000), cùng loại thể tích ml ↔ lít (1.000) — bảng hằng số có tên MỘT chỗ; đơn vị khác loại (g ↔ ml) → lỗi `DON_VI_KHONG_DOI_DUOC`; đơn vị quy
  cách → nhân số đơn vị lưu của quy cách. Làm tròn: giữ đúng số như `veLuu` hôm nay (ca 1.5 kg, 0.1 lít, 3 gói × 500 g, 333 g / kg ra 0.333).
- A2 Bảng mới `kho_quy_cach (id, nguyen_lieu_id, don_vi, so_luu, …)` qua bước nâng cấp số trống kế tiếp (chỉ THÊM): một nguyên liệu có thể nhiều quy cách
  (gói 500 g, thùng 12 gói…). Sửa / thêm / tắt quy cách: chủ quán / quản lý (cùng quyền sửa nguyên liệu).
- A3 Danh sách tên đơn vị quy cách: hằng số có tên MỘT chỗ — mặc định `gói · chai · túi · hộp · lon · thùng · quả · bó · cái` (đơn vị lẻ khác: thêm vào hằng số sau).
- A4 Các đường ghi số nhận THÊM dạng `{ so, don_vi }` cho mỗi dòng (máy chủ tự đổi bằng A1, KHÔNG tin số đã đổi từ màn); dạng CŨ (số đã ở đơn vị lưu) VẪN chạy
  (máy quầy chưa tải lại — K5). Đường: POST /chinh-tay, /phieu-nhan, /phieu-phat-sinh (+ /kiem-ke nếu kế hoạch thấy rẻ — cùng khuôn).
- A5 GIÁ NHẬP ở Nhận hàng — GIỮ NHƯ HÔM NAY, theo TRỌNG LƯỢNG / THỂ TÍCH (chủ quán 29.11 12:37 đổi ý: "quy đổi theo trọng lượng cho đơn giản"): ô giá LUÔN là
  đồng / 1 đơn vị lưu (đ / kg, đ / lít — NhanHang.jsx:73 placeholder `đ/${d.don_vi_luu}`, :60 gửi `don_gia` thô), DÙ dòng chọn gói / chai. KHÔNG đổi giá theo
  đơn vị đang chọn, KHÔNG nhân / chia giá. Nhãn ô giá luôn ghi rõ "đ / kg" (hoặc đ / lít…) cạnh ô để khỏi nhầm. Không đổi cách tính giá vốn (KHO-2b).
### B. Màn
- B1 Điều chỉnh tồn tay (ChinhTonTay.jsx): GIỮ tên / bố cục; thêm ô chọn đơn vị cạnh ô số (mặc định đơn vị hiện của nguyên liệu); dòng xem trước
  "→ máy sẽ ghi 1.500 g (nhiều hơn 500 g)" / "(ít hơn …)" / "(không đổi)"; dòng "Máy ghi …" hiện thêm đổi gần nhất ("1.000 g = 1 kg").
- B2 Nhận hàng · Phát sinh (· Kiểm kê nếu A4 làm): mỗi dòng một ô chọn đơn vị như B1; tổng / xem trước theo đơn vị lưu.
- B3 Kho › Nguyên liệu (chủ quán / quản lý): khối "Quy cách đóng gói" — chọn tên (A3) + "1 gói = [số] [đơn vị hiện]"; thêm / sửa / tắt. Ô chọn đơn vị ở B1 / B2 chỉ
  hiện quy cách đang bật của đúng nguyên liệu đó.
- B4 Gọn trên điện thoại (390 px không tràn ngang); ô chọn ≥ 44 px; không thêm nút ngoài ô chọn + khối quy cách.
### C. Kiểm
- C1 `cong_cu/thu_KHODONVI1.js` (giả lập máy chủ thật + CSDL thử): ĐỎ trên gốc. Ca bắt buộc: 1,5 kg → 1.500 g (lưu kg 1.5); 750 ml → 0,75 lít; 3 gói × 500 g;
  g → ml chặn; quy cách của nguyên liệu KHÁC → chặn; quy cách đã tắt → chặn; số âm / chữ → 400; dòng chọn 2 gói (gói 500 g) + giá 240.000 → lưu 1 kg · 240.000 đ / kg (giá KHÔNG bị nhân / chia);
  dạng cũ (số đơn vị lưu, không don_vi) → y như hôm nay; nhân viên không sửa được quy cách (403).
- C2 K5 phải KHÔNG bị chặn: mọi đường ghi kho hiện có không gửi don_vi · Đặt hàng (không đổi) · bán hàng trừ kho (không đụng) · kiểm kê mù tối / bàn giao sáng (KHO-GON-1).
- C3 Đột biến: bỏ kiểm loại (g ↔ ml lọt) · tin số màn đã đổi · quy cách khác nguyên liệu lọt · giá bị đổi theo đơn vị đang chọn · nhân / chia nhầm 1.000. Có đối chứng.
- C4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Thử tay (báo cáo): (1) Nguyên liệu Cà phê: thêm quy cách 1 gói = 500 g;
  (2) Điều chỉnh tồn tay Cà phê: chọn "gói", gõ 3 → thấy "→ máy sẽ ghi 1.500 g", lưu, Tồn kho hiện 1.500 g; (3) Nhận hàng 2 gói, ô giá (ghi "đ / kg") gõ 240.000 → phiếu ghi 1 kg · 240.000 đ / kg.

## Phạm vi
- viec/KHO-DON-VI-1/**
- server/kho/**
- server/nang_cap/*_quy_cach.js
- server/routes/backup.js
- client/src/pages/Kho/**
- client/dist/**
- cong_cu/thu_KHODONVI1.js
- cong_cu/thu_SAOLUU2.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng code + ~350 dòng thử. **Phương án đơn giản nhất đã xét:** MỘT hàm đổi ở máy chủ + MỘT ô chọn đơn vị dùng chung cho mọi màn (component nhỏ), giữ dạng
gửi cũ song song; không đổi cột / cách lưu tồn và giá hiện có.

## Đổi cấu trúc DB
có — bảng `kho_quy_cach` (chỉ THÊM). Bảng mới vào sao lưu Excel (BACKUP_TABLES) — sửa thu_SAOLUU2 đúng dòng danh sách theo LUAT §6.7.

## Thư viện mới
không

## Soát bảo mật
có (đường ghi kho + quyền sửa quy cách)

## Cấm
- KHÔNG sửa server/routes/orders.js, server/kho/banHang.js (bán trừ kho), server/routes/kh/**, server/utils/giaoHang.js, server/utils/donApp.js.
- KHÔNG đổi tên "Điều chỉnh tồn tay", không thêm câu giải thích dài (chủ quán 29.11).
