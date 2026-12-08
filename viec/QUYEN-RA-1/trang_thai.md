# QUYEN-RA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/QUYEN-RA-1`; cây sạch; HEAD = FETCH_HEAD = `3848f80` (không kéo gì). Kho nông (`--is-shallow-repository` = true), không lệch → không cần `--unshallow`.
- `git log --oneline -3`:
  - `3848f80 PHIEU: QUYEN-RA-1 — chat ban 47 (ra quyen theo yeu cau chu quan 06.12)`
  - `174d132 Merge pull request #159 from pos-tuquyduong/viec/TRAM-KHOA-1`
  - `1f20a6b TRAM-KHOA-1: chat ban 47 soat lan cuoi, HEAD DA KIEM 46d2fa6b`

## Tiến độ
- Bước 1–2 xong.
- Bước 3 xong: `ke_hoach.md` (mục 1–11) + bảng rà A1 (mục 12) sinh bằng `python3 viec/QUYEN-RA-1/ra_quyen.py --ghi` (thoát 0: 337 đường, 194 có chặn,
  tự kiểm `checkPermission(` ĐỦ, 0 dòng chưa đọc tay). Cột "Đọc tay" lấy từ `viec/QUYEN-RA-1/doc_tay.json` (194 dòng, 3 agent đọc tay theo nhóm Kho /
  routes a–m / routes o–w + nd, mỗi dòng có chứng cứ file:dòng; mình đã đọc lại các dòng LỆCH nặng: `settings.js:118-130`, `Settings.jsx:45-52, 784-790, 950-956,
  1075-1080, 1136-1139, 1392-1398, 1686-1692, 1773-1780`, `Customers.jsx:255-275, 443-447`, `CaiDat/GiaoHang.jsx:93-104`, `kho/duong.js:186-192`,
  `Kho/DanhSachMon.jsx:100-105`, `Kho/DinhMuc.jsx:70-75`, `damages.js:145-152`, `backup.js` cổng, `users.js:20-26`, `product-groups.js:38-44`).
  Kết quả đọc tay: KHỚP 123 · LỆCH 44 · KHÔNG CÓ NÚT 27.
- Agent soát kế hoạch (chỉ đọc, 4 câu): lần 1 `CẦN SỬA — 6`; đã sửa cả 6 trong `ke_hoach.md` (ghi ở mục 11 của kế hoạch).
- `npm test` trên HEAD (chưa đổi code): lần đầu ĐỎ 3 bài vì kho nông (`thu_BH2` G1 `bad revision 'cbbb809..HEAD'`, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) —
  không phải lỗi mã; `git fetch -q --unshallow origin viec/QUYEN-RA-1` (chỉ tải lịch sử) → chạy lại: PASS 174 · FAIL 0 · CẢNH BÁO 1.
- Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG. Chờ chủ quán trả lời Q1–Q6 (mục 7 của `ke_hoach.md`).

## Câu hỏi
Ở `ke_hoach.md` mục 7 (Q1–Q6). Q4 xin thêm 7 file client vào `## Phạm vi` của phiếu.
- (Q1–Q6 chủ quán đã trả lời — mục Duyệt kế hoạch.)
- **A7 của cổng (chờ chủ quán / chat, máy không sửa phiếu):** `node tu_chay/cong.js tinh . 3848f804^ HEAD viec/QUYEN-RA-1` báo
  `✗ [A7] viec/QUYEN-RA-1/phieu.md / viec/QUYEN-RA-1/bien_ban_soat.json đổi ở commit 51e7090 … — chỉ commit "PHIEU: QUYEN-RA-1" của chủ quán được sửa phiếu`.
  Commit 51e7090f ("QUYEN-RA-1: chu quan duyet ke hoach Q1-Q6 + khoa logo hoa don (chat ban 47), Pham vi them 7 file") do chat ghi lời duyệt + Phạm vi vào
  phiếu nhưng đặt tiêu đề không mở đầu "PHIEU: QUYEN-RA-1". Máy không sửa lịch sử / phiếu. Đề xuất: chat thêm một commit "PHIEU: QUYEN-RA-1 …" (hoặc chủ quán
  xác nhận ngoại lệ) rồi chạy lại cổng.

## Phát hiện
Ở `ke_hoach.md` mục 8 (gồm đề xuất luật A9).
- P1 · `components/ViKhach.jsx` (ngoài Phạm vi) còn đọc `view_customer_balance` — ô đã bỏ (Q2 b), dòng CSDL giữ; giá trị trên Turso CHƯA kiểm: = 0 thì
  ẩn cả khung Ví với quản lý. Kiểm: `SELECT role, allowed FROM pos_permissions WHERE permission='view_customer_balance'`. Sửa ở việc sau.
- P2 · Chú thích còn tên quyền cũ (ngoài Phạm vi): `server/kho/mon.js:8`, `:245`, `server/kho/cachPha.js:4` ghi "manage_settings" (đã là sua_mon_gia);
  `components/HoSoKhach.jsx:3`. K1 — sửa khi chạm tới.
- P3 · `packages.js:196` GET có lệnh ghi — cảnh báo cũ của bộ kiểm, có trước việc này.
- P4 · `/reports` gác ba khoá (view_reports · sua_khach · refund_package): người chỉ có sua_khach / refund_package vào được màn, thẻ khác báo 403 —
  đúng máy chủ nhưng nên ẩn thẻ theo khoá (Reports.jsx ngoài Phạm vi).
- P5 · `Customers.jsx`: ô hồ sơ vẫn gõ được khi không có sua_khach (nút Lưu ẩn) — nên khoá ô cho rõ.
- P6 · Mô tả loại (b) soát lần 3 "không bắt sửa": cancel_order (huỷ đơn giao cần quản lý / chủ quán), sua_khach (mở /reports thẻ Gói), manage_settings
  (ô "Mẫu khách mới" ở MauVoucher lưu ngay khi chọn), nd_* (bốn ô cùng một mô tả), view_reports (ghi đối soát), manage_products (hai nghĩa).
- P7 · `/in/bo-cai` và nhóm 6c (ke_hoach §6) — để việc sau theo Q3; XOA-MON-1 khi gộp đổi `duocXoa` sang `sua_mon_gia` (mục Duyệt kế hoạch Q4).
- P8 · A9 — câu luật "thêm quyền = thêm vào danhSachQuyen.js" cho luật xây app §4 (ke_hoach §8), chat ghi sổ.

## Duyệt kế hoạch (06.12.2026 15:55 — chủ quán duyệt qua chat POS bàn 47)
- **Bảng rà A1: ĐẠT.** Kế hoạch ĐẠT, làm theo các đề xuất của máy:
- Q1 **CÓ** — tách như A5 (2 quyền mới "Sửa thông tin khách & mẫu gói", "Sửa món, giá, nhóm món"; "Quản lý sản phẩm" đổi nhãn "Gift card & gói nạp (xem)"); bước 069
  chép giá trị cũ — không ai đổi quyền lúc nâng cấp. Mẫu gói theo sửa khách như máy đề xuất.
- Q2 **(b)** — bỏ ô "Xem số dư khách".
- Q3 **theo máy chủ** — sửa nút cho khớp chặn thật, không nới chặn nào; 6c để việc sau (Phát hiện).
- Q4 **thêm** 7 file — chat đã ghi vào `## Phạm vi` của phiếu (đúng tên). Lưu ý: XOA-MON-1 (đang gộp) đổi `Kho/SanPham.jsx` + `Kho/index.jsx`: quyền xoá món truyền
  `hasPermission` từ `index.jsx` xuống `SanPham` → `SuaMon` (`duocXoa = hasPermission('manage_settings')`). Khi tách quyền "Sửa món, giá, nhóm món", dòng này đổi theo
  khoá mới (máy chủ `POST /products/:id/xoa` cũng vậy). Chat ghép lúc gộp nếu chạm.
- Q5 **đồng ý** — "Điểm & quà" một quyền manage_promotions (GET `/loyalty/tich-diem` đổi sang manage_promotions; nút trong thẻ gọi `PUT /settings` giữ manage_settings).
- Q6 **giữ luật** — mô tả ô ghi "Lưu cài đặt chung: chỉ Quản lý dù Nhân viên được tick".
- **THÊM (chủ quán chọn "khoá trong việc này"):** `settings.js` POST và DELETE `/settings/logo` gác `checkPermission('manage_settings')` như `PUT /settings`
  (+ nút đổi / xoá logo ở màn ẩn khi không quyền). Ca thử: nhân viên không quyền → 403; quản lý / có quyền → 200 (K5); đột biến bỏ gác từng đường (POST, DELETE).
- Phát hiện khác (A9, `users.js` PUT permissions, `auth.js:100`, kho nông) để việc sau — chat ghi sổ.
→ `/lam-viec QUYEN-RA-1 tiep` (Opus).

## Đối chiếu bản chụp lượt "tiep" (bước 1)
- Nhánh `viec/QUYEN-RA-1`; cây sạch; HEAD = FETCH_HEAD = `51e7090f` (không kéo gì).
- `git log --oneline -3`:
  - `51e7090f QUYEN-RA-1: chu quan duyet ke hoach Q1-Q6 + khoa logo hoa don (chat ban 47), Pham vi them 7 file`
  - `f88f7c7f QUYEN-RA-1: trang thai buoc 1-3, dung cho duyet ke hoach`
  - `7b02c9fa QUYEN-RA-1: ke hoach + bang ra A1 (cho chu quan duyet Q1-Q6)`

## Tiến độ lượt "tiep" (06.12.2026)
- Bước 4–5 xong. Code: `server/utils/danhSachQuyen.js` (MỚI — một nguồn 26 ô + 6 dòng "chỉ chủ quán"), `server/nang_cap/069_tach_quyen.js` (MỚI),
  `users.js` GET quyền dựng từ danh sách; đổi khoá máy chủ (customers-v2 × 3, packages × 3 → `sua_khach`; products × 14, `kho/duong.js`, `kho/duongThe.js`
  → `sua_mon_gia`; `loyalty.js` GET tich-diem → `manage_promotions`; `settings.js` POST / DELETE logo + `checkPermission('manage_settings')`); màn quầy:
  menu, thẻ Cài đặt, App.jsx `CanQuyen`, Settings.jsx (bảng "Ai được làm gì" 9 nhóm, tên vai tiếng Việt, sao lưu, tài khoản chủ quán, không-thẻ-nào,
  nút Lưu theo manage_settings), Customers, Orders, GiaoHang, MauVoucher, Kho (DanhSachMon, DinhMuc, SanPham, ToppingMon, index).
- Nút đổi / xoá logo chỉ ở `InvoiceSettings.jsx:747, :914` (ngoài Phạm vi) — cả màn gác `CanQuyen quyen="manage_settings"` ở `App.jsx` + nút menu "In bill &
  tem" gác manage_settings → người không quyền không tới được nút.
- Bài thử: `cong_cu/thu_QUYENRA1.js` (MỚI, 63 ca: T danh sách + quét khoá, G máy chủ thật, V dựng màn thật) + 16 bài cũ sửa theo hành vi duyệt. Bằng chứng ĐỎ
  trên gốc 3848f804^: `bang_chung_do.txt` (17 dòng SỐ CA). `npm test`: PASS 175 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196` GET có lệnh ghi — có
  từ trước, không do việc này).
- `viec/QUYEN-RA-1/a8.js` (A8): GỐC so MỚI 320 đường × 3 vai × 5 cấu hình → ĐẠT (0 khác ngoài 9 ô chủ quán duyệt Q5 / logo; 0 ô 401; bảng quyền 0 lệch);
  đối chứng GỐC–GỐC ĐẠT.
- Sự cố trong bước 4 (đầu vào bài học): KHO2a — lượt trước thay CẢ HAI dòng cấp quyền (replace_all) trong khi dòng 342 là cài đặt quán (D10b đỏ) → trả lại
  manage_settings; bài mới xanh oan trên gốc ở V1d (danh sách rỗng) và V5b (không vào được thẻ) → siết; khung giả `thongBaoKho` dùng Proxy rỗng → esbuild
  không chép tên → màn sập ở nhánh báo lỗi; `ra_quyen.py --json` trỏ trường không có (`can`); a8 lần đầu: kho gốc không gieo sẵn dòng `manage_settings` nên
  cấu hình "chỉ manage_settings" không có tác dụng (UPDATE → INSERT … ON CONFLICT) và máy chủ không lên mà bài vẫn chạy tiếp (thêm dừng khi không lên).

## Chỗ vá → đột biến (`viec/QUYEN-RA-1/dot_bien.py`, 30 đột biến, mỗi cái chạy riêng, có đối chứng)
| Chỗ vá | Đột biến | Bài · ca bắt |
|---|---|---|
| `069_tach_quyen.js` cặp chép | `VS-069-CHEP-NHAM` | thu_QUYENRA1 G3b |
| `069_tach_quyen.js` chép giá trị (không gieo hằng) | `VS-069-MAC-DINH-1` | G3b |
| `069_tach_quyen.js` vòng chép | `BV-069` | G3b |
| `danhSachQuyen.js` đủ ô (A3) | `VS-DS-THIEU-QUYEN` | T1c |
| `danhSachQuyen.js` bỏ ô chết (A4) | `VS-DS-O-CHET` | T1c |
| `danhSachQuyen.js` mac_dinh = kho mới (A5) | `VS-MAC-DINH` | G2a |
| `products.js` 14 cổng `sua_mon_gia` | `VS-PRODUCTS-SOT` | T2d |
| `customers-v2.js` cổng `sua_khach` | `VS-KHACH-SOT` | T2c |
| `kho/duong.js` QUYEN_MON | `VS-KHO-MON-SOT` | T2d |
| `loyalty.js` GET tich-diem (Q5) | `VS-TICH-DIEM` | G5e |
| `settings.js` POST /logo | `BV-LOGO-POST` | G4a |
| `settings.js` DELETE /logo | `BV-LOGO-DELETE` | G4a |
| `menu.js` Mã giảm giá (L1) | `VS-MENU-MA-GIAM` | T3d |
| `theCaiDat.js` thẻ Gói (L21) | `VS-THE-GOI` | T3c |
| `App.jsx` CanQuyen (L17) | `VS-APP-CANQUYEN` | T3e |
| `Customers.jsx` nút Lưu (L4) | `VS-KHACH-NUT` | T3f |
| `Orders.jsx` Xử lý sự cố (L6) | `BV-DON-SU-CO` | T3g |
| `GiaoHang.jsx` địa chỉ lấy hàng (L7) | `BV-GIAO-HANG` | T3h |
| `MauVoucher.jsx` hai ô PUT /settings (L13) | `VS-MAU-VOUCHER` | T3i |
| `Kho/SanPham.jsx` duocSua (L5) | `VS-SAN-PHAM` | T3j |
| `Kho/DanhSachMon.jsx` nút sửa (L5) | `VS-NUT-MON` | V6b |
| `Kho/DinhMuc.jsx` Lưu % lệch (L5) | `BV-DINH-MUC` | V7 |
| `Settings.jsx` sao lưu chỉ chủ quán (L3) | `VS-BACKUP-NUT` | V2b |
| `Settings.jsx` dòng chủ quán (L14) | `VS-USERS-DONG-CHU` | V3a |
| `Settings.jsx` ô chọn vai (L14) | `VS-O-CHON-VAI` | V3d |
| `Settings.jsx` tên vai tiếng Việt | `VS-TEN-VAI` | V3c |
| `Settings.jsx` không thẻ nào (L15) | `VS-KHONG-THE` | V4 |
| `Settings.jsx` Lưu "Mã giảm & giá hạng" (L12) | `BV-HANG-LUU` | V5a |
| `Settings.jsx` Lưu điểm thưởng (Q5) | `BV-LOYALTY-LUU` | V5b |
| `users.js` PUT quyền chỉ chủ quán (giữ — a8 canh) | `VS-PUT-QUYEN` | a8: bat_het/manager PUT /users/permissions/:role 403 → 400 |

Kết quả: `python3 viec/QUYEN-RA-1/dot_bien.py` → 29/30 bị bắt (BV-069 HỎNG — neo cũ sai chuỗi) → sửa neo → `python3 viec/QUYEN-RA-1/dot_bien.py BV-069`
→ 1/1 bị bắt. Đối chứng: thu_QUYENRA1 `TỔNG: 63 đạt · 0 hỏng`; a8 `ĐẠT`.

## Soát độc lập lần 1 (`/ra-soat`, agent general-purpose, 06.12.2026) — chép nguyên văn
KẾT LUẬN: KHÔNG ĐẠT

Tóm tắt: phần máy chủ đúng. Bước 069 chép giá trị quyền cũ, các đường đổi khoá đủ 6 + 16 chỗ, logo có cổng đứng trước multer. Bài thử mới có giá trị thật. Nhưng việc này tạo ra một chỗ LỆCH MỚI giữa màn và máy chủ ở Kho › Giá bán, nên mục A6 không đạt. Ngoài ra cổng `/reports` mới chặn nhầm tab Gói, và mô tả một ô sai. A10 chưa đủ bằng chứng.

Lệnh đã chạy trong lượt này:
- `node cong_cu/thu_QUYENRA1.js` → TỔNG 63 đạt · 0 hỏng.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 179 · FAIL 0 · CẢNH BÁO 1, thoát 0.
- `python3 viec/QUYEN-RA-1/dot_bien.py --liet-ke` → 30 đột biến.
- Không chạy lại `--cay-goc` và `a8.js`. Đỏ trên gốc chỉ đọc từ `bang_chung_do.txt`: QUYENRA1 trên gốc thoát 1, 11 đạt · 48 hỏng.

LỖI TÌM ĐƯỢC:

1. `client/src/pages/Kho/index.jsx:57` và `client/src/pages/CaiDat/NhomGiaBan.jsx:52-76` — lệch mới giữa nút và máy chủ (K4, khuôn "một nút gọi hai đường").
   - Việc này đổi khoá tab "Giá bán" sang `sua_mon_gia` (L22).
   - Nhưng nút "Lưu thay đổi" duy nhất của tab (`luuTatCaThayDoi` :72-76) LUÔN gọi hai đường: `savePrices` (PUT `/products/batch/prices`, nay là `sua_mon_gia`, products.js:179) và `saveNhomKM` (PUT `/product-groups/khach_moi/members`, vẫn là `manage_settings`, product-groups.js:44).
   - Hệ quả, khi chủ quán tách hai ô (đúng mục đích của Q1):
     - Ai có `sua_mon_gia` mà không có `manage_settings`: mỗi lần Lưu đều nhận 403 và báo "Chưa lưu được hết". Thanh Lưu không bao giờ về 0.
     - Ai có `manage_settings` mà không có `sua_mon_gia`: mất cột "Voucher KH mới" ở Kho.
   - Trước việc này cả hai đường cùng một khoá nên khớp.
   - Hồ sơ còn sai: `doc_tay.json:940` (dòng product-groups) vẫn ghi "tab nhomgia gác … manage_settings … KHỚP". Lần đọc tay lại sau khi vá đọc theo TỪNG ĐƯỜNG (dòng batch/prices :965 "KHỚP"), nên không thấy một nút gọi hai đường.
   - Không bài thử nào dựng `NhomGiaBan`.
   - Cách sửa gọn: trong `NhomGiaBan`, đặt `duocNhom = hasPermission('manage_settings')`. Chỉ gọi `saveNhomKM` khi tập nhóm đổi VÀ `duocNhom`. Khoá ô tick khi `!duocNhom`. Thêm một ca V cho hai cấu hình đã tách.

2. `client/src/App.jsx:89` — `<CanQuyen quyen="view_reports">` bọc cả `/reports`, chặn nhầm tab Gói (K5 + K1).
   - Tiền đề của L17 trong `ke_hoach.md:232` ("GET /reports/* (view_reports)") sai với tab Gói SP. Tab này nạp bằng:
     - `GET /packages/customer-packages/theo-khach`: chỉ cần đăng nhập (packages.js:193).
     - `/deliveries`: chỉ cần đăng nhập (:221).
     - Kết thúc gói: `refund_package` (:210, :243; nút ở Reports.jsx:462).
   - Lối vào từ `Settings.jsx:821-822` (thẻ Gói, nay gác `sua_khach`) trỏ `/reports?tab=packages&goi=…`.
   - Hệ quả: người có `sua_khach` hoặc `refund_package` mà không có `view_reports` trước đây xem được gói khách và kết thúc gói được. Nay họ bị đẩy về "/" mà không có lời báo.
   - a8 chỉ so máy chủ nên không bắt được. Với cấu hình mặc định (quản lý `view_reports` = 1) không ai mất việc. Với cấu hình tuỳ chỉnh thì mất việc.
   - Cách sửa: gác `/reports` bằng `view_reports || refund_package || sua_khach`, hoặc gác theo tab.

3. `server/utils/danhSachQuyen.js:22` — mô tả ô `topup_balance` ("Nạp tiền vào ví khách bằng tay") thiếu đúng việc mà màn thật dùng (K1, sai yêu cầu A2 "mô tả: cho làm gì, ở màn nào").
   - Quyền này còn gác việc nhập mã gift card vào tài khoản khách: `gift-card.js:75` POST `/gift-card/nhap`; ô nhập ở `GiftCardKhach.jsx:25` (`duocNhap = … hasPermission('topup_balance')`), hiện ở màn Khách.
   - Nút nạp tay thì chỉ chủ quán thấy (L19).
   - Chủ quán đọc mô tả có thể bỏ tick mà không biết quầy sẽ mất ô nhập gift card.

4. Chú thích hoặc chữ trên màn sai so với code, nằm ngay trong các file việc này đã sửa (K1, TU-CHAY-6):
   - `client/src/pages/Customers.jsx:424`: "Chỉ chủ quán sửa được". Nay `sua_ngay_sinh` có ô tick (A3), quản lý có thể được cấp.
   - `client/src/pages/Kho/SanPham.jsx:79`: "Quyền do máy chủ kiểm (manage_settings)". Nay là `sua_mon_gia`.
   - `server/routes/settings.js:112-116`: "Các đường cài đặt khác đều đã kiểm quyền này (products.js:141,188,239 …)". products.js nay dùng `sua_mon_gia`.
   - Ngoài Phạm vi (ghi Phát hiện): `client/src/components/HoSoKhach.jsx:3` còn ghi "manage_users". Kế hoạch §8 đã ghi `kho/cachPha.js:4` và `kho/mon.js:8,245` nhưng sót file này.

NGHI NGỜ:
- Q5 (`ke_hoach.md` §7): kế hoạch viết người có `manage_settings` mà không có `manage_promotions` chỉ "mất quyền XEM cài đặt tích điểm (vốn không lưu được)". Thật ra họ mất cả thẻ Điểm & quà, gồm nút Lưu điểm thưởng `saveLoyalty` (`Settings.jsx:392-400` → PUT `/settings`, `manage_settings`) mà họ ĐANG lưu được. Mặc định không ai bị ảnh hưởng, và chủ quán đã duyệt "một quyền cho cả màn". Nhưng lời giải thích gửi chủ quán chưa đủ.
- Đột biến chưa phủ hết các chỗ vá (việc bảo mật, LUAT §6.2):
  - `packages.js` ×3, `kho/duongThe.js:50`: T2c / T2d đếm bằng nên chắc sẽ bắt, nhưng chưa đột biến chứng minh.
  - `Kho/index.jsx:57` (tab), `ToppingMon.jsx:76`, `Settings.jsx:789` (lối thẻ con loyalty), `users.js` GET dựng từ danh sách: không có đột biến riêng.
- a8 bỏ `/api/nd/*` và `/api/pos/auth*` (`a8.js:109`): 320 đường, so với bảng A1 có 337. A8 đòi "MỌI đường của A1".
- Bảng A1 trong `ke_hoach.md:325` ghi 194 có chặn / 143 không chặn. Chạy `ra_quyen.py` trên HEAD ra 196 / 141 (thêm hai đường logo). Bảng là bản chụp trước khi vá, nhưng hồ sơ không ghi điều đó.
- `Customers.jsx:445`: ẩn nút Lưu nhưng ô ghi chú / địa chỉ vẫn gõ được (nhẹ, giao diện).
- Không có cổng mới nào ở máy chủ chặn nhầm (G5a–G5i). Riêng logo, nhân viên có `manage_settings` vẫn thấy nút ở InvoiceSettings nhưng bị luật vai chặn (Q6, đã duyệt).

NGHIỆM THU: 8/10 mục có bằng chứng · mục thiếu: A6, A10
- A1 ✓ — `ke_hoach.md` §12 sinh bằng `ra_quyen.py`, script để lại trong `viec/QUYEN-RA-1/`.
- A2 ✓ — T1a–T1i, G1a–G1b, V1a–V1d, V3c. Riêng mô tả `topup_balance` sai (lỗi 3).
- A3 ✓ — T1d, G1f.
- A4 ✓ — T1e, G1c.
- A5 ✓ — G3a–G3e, T2c, T2d, đột biến VS-069-*, BV-069.
- A6 ✗ — menu và thẻ khớp (T3c, T3d), nhưng tab Kho › Giá bán tạo lệch mới (lỗi 1), và `/reports` gác sai với tab Gói (lỗi 2).
- A7 ✓ — T2a, T2b; dòng `kiem_tra_truoc_khi_giao.js:907`; đột biến VS-DS-THIEU-QUYEN, VS-DS-O-CHET.
- A8 ✓ — theo `bang_chung_do.txt` (a8 ĐẠT, đối chứng ĐẠT). Mình chưa chạy lại; a8 không gồm nd / auth.
- A9 ✓ — `ke_hoach.md` §8.
- A10 ✗ — có `npm test` và `--day-du` xanh (mình chạy), dist đã build (commit 7f2165de sau 7a25ab05, không còn sửa `client/src` sau đó). CHƯA có `cong.js chay`, `/soat-bao-mat`, thử tay của chủ quán trong `trang_thai.md`.

Các câu soát khác:
- Đường tiền: không trường tiền nào đổi. Các route chỉ đổi tên khoá trong `checkPermission`. 069 chỉ INSERT OR IGNORE, có khoá UNIQUE(role, permission) (`database.js:71-78`). Không thấy vi phạm P3/P4.
- P1: `client/src` không đổi sau commit build; `--day-du` thoát 0.
- Đơn giản (mục 8): không thấy phần thừa đáng kể. Có thể gọn hơn: `SanPham.jsx:118` và `DanhSachMon.jsx:25` mỗi bên tự tính `duocSua`; nên truyền một prop từ SanPham như đã làm với `quanLy`. `mac_dinh` trong `danhSachQuyen.js` là bản số thứ hai chỉ để bài thử đọc, nhưng phiếu A2 bắt có trường này nên chấp nhận.

CHƯA SOÁT ĐƯỢC:
- Bảng `pos_permissions` thật trên Turso (có vai nào có `refund_package` / `sua_khach` mà không có `view_reports`, hay có `manage_settings` mà không có `manage_promotions`), nên không biết lỗi 2 và Q5 có chạm ai hôm nay không.
- Không chạy lại `dot_bien.py --cay-goc` và `a8.js` (chỉ tin `bang_chung_do.txt`).
- Không kiểm được số bước 065–068 / 069 có trùng với nhánh khác đang mở không: người gác chặn `fetch` / `ls-tree` origin/main.
- Chưa thử trên điện thoại.

BÀI HỌC:
- KHOÁ (đề xuất): bài thử "một nút → mọi đường nó gọi → mọi khoá". Khi khoá gác một màn / tab đổi, quét các hàm lưu của màn đó và đòi mọi `checkPermission` của các đường được gọi hoặc ⊆ khoá gác, hoặc có gác riêng ở nút. Lỗi 1 lọt vì bảng A1 và lần đọc tay đi theo từng đường, không theo từng nút.
- NGUYÊN TẮC (KHUON_LOI K4): "Đọc tay lại sau khi vá: đọc theo NÚT / MÀN, không theo đường. Một nút gọi hai đường thuộc hai khoá thì tách khoá ra là tạo lệch mới."
- NGUYÊN TẮC (K5): "Gác cả một màn bằng một quyền chỉ khi MỌI tab của màn dùng quyền đó. Liệt kê đường nạp dữ liệu của từng tab trước khi bọc `CanQuyen`" (lỗi 2: tab Gói chỉ cần đăng nhập + `refund_package`).
- NGUYÊN TẮC (K1): "Mô tả quyền viết từ grep MỌI chỗ `checkPermission('<khoá>')` và MỌI `hasPermission('<khoá>')` của màn, không viết từ tên khoá" (lỗi 3).
- BỎ: không có.

## Vòng sửa 1 (sau soát lần 1) — 06.12.2026

| Lỗi soát | Sửa | Bài thử | Đột biến |
|---|---|---|---|
| 1 · Kho › Giá bán: nút Lưu gọi 2 đường thuộc 2 khoá | `CaiDat/NhomGiaBan.jsx`: `duocNhom = hasPermission('manage_settings')`; nút "Voucher KH mới" `disabled={!duocNhom}`; `luuTatCaThayDoi` chỉ gọi `saveNhomKM` khi `duocNhom` (ô tick khoá nên tập nhóm không đổi) | V8a (sua_mon_gia, không manage_settings: ô khoá, Lưu chỉ gửi giá) · V8b K5 (có cả hai: gửi cả hai) · T3b đếm thêm `NhomGiaBan.jsx` | BV-NHOM-KM · VS-NHOM-O-TICH · VS-NHOM-QUYEN |
| 2 · `/reports` chặn nhầm thẻ Gói SP | `App.jsx`: `CanQuyen` nhận danh sách (có MỘT khoá là vào); `QUYEN_BAO_CAO = ['view_reports', 'sua_khach', 'refund_package']`; `/hom-nay` giữ `view_reports` | T3e (CanQuyen dạng danh sách) · T3e2 (đúng ba khoá) · GONMENU2 B2g | VS-BAO-CAO · VS-CANQUYEN-MOT |
| 3 · mô tả `topup_balance` thiếu việc | `danhSachQuyen.js`: "Khách › Ví › Nạp tay; Khách › Nhập mã gift card vào ví khách" (grep: `wallets.js:199`, `gift-card.js:75`, `GiftCardKhach.jsx:25`) | V1b (mô tả hiện trên màn) | — (chữ) |
| 4 · chú thích / chữ lệch khoá | `Customers.jsx` chữ "Cần quyền "Sửa ngày sinh đã nhập"" thay "Chỉ chủ quán sửa được"; `Kho/SanPham.jsx:79` → sua_mon_gia; `routes/settings.js` chú thích không còn trích số dòng products.js | — (chữ / chú thích) | — |
| Nghi ngờ: chỗ vá chưa có đột biến riêng | — | (đã có) | VS-GOI-XOA-SOT (T2c) · VS-TRANG-THAI-MON (T2d) · VS-THE-GIA-BAN (T3b) · BV-CHEP-NHOM (T3j) · VS-USERS-DS-CHI-CHU (G1d) · VS-LOI-THE-DIEM (T3b) |

Sự cố trong vòng: chú thích mới ở `App.jsx` có chuỗi `customer-packages/*` — bộ bỏ chú thích của bài thử (`boChuThich`) hiểu `/*` là mở
chú thích khối, nuốt dòng `QUYEN_BAO_CAO` → T3b đỏ. Truy nguyên trước (K2), sửa chú thích (bỏ `/*`), không đụng bài thử.
Đột biến VS-USERS-GET viết đầu tiên nhắm `GET /users` (việc này KHÔNG đổi đường đó) → SỐNG; đọc lại báo cáo soát: "users.js GET dựng từ danh
sách" là `GET /users/permissions` → thay bằng VS-USERS-DS-CHI-CHU (bị bắt ở G1d). VS-LOI-THE-DIEM ban đầu mẫu `✗ V` → LẠC (bắt ở T3b) → sửa mẫu.

Trả lời các NGHI NGỜ của soát lần 1:
- Q5: đúng — người có `manage_settings` mà KHÔNG `manage_promotions` mất CẢ thẻ Điểm & quà (kể cả nút Lưu điểm thưởng `saveLoyalty` → PUT /settings
  họ đang lưu được), không chỉ "quyền xem". Mặc định không ai như vậy (quản lý: manage_promotions = 1). Chủ quán đã duyệt "một quyền cho cả màn"
  (Q5); ghi lại lời giải thích đủ ở báo cáo cuối để chủ quán biết khi tự bỏ tick "Khuyến mãi" của Quản lý.
- a8 bỏ `/api/nd/*` và `/api/pos/auth*`: nd có bài riêng (thu_NDAPI1 — cổng nd_* không đổi trong việc này), auth là đăng nhập (phiếu: KHÔNG đổi
  đăng nhập). Ghi ở CHƯA KIỂM: a8 phủ 320/337 đường của bảng A1.
- Bảng A1 (`ke_hoach.md` §12: 194 có chặn / 143 không) là bản chụp TRƯỚC khi vá. Sau vá `ra_quyen.py` ra 196 / 141 — hai đường logo chuyển
  sang có chặn (chủ quán duyệt khoá logo 06.12).
- `Customers.jsx:445` ô ghi chú / địa chỉ vẫn gõ được khi không có `sua_khach` (nút Lưu ẩn, máy chủ 403) → Phát hiện, nhẹ, không sửa ở việc này.

Kiểm sau vòng 1: npm test PASS 175 · FAIL 0 · CẢNH BÁO 1 · `--day-du` PASS 179 · FAIL 0 · CẢNH BÁO 1 · thu_QUYENRA1 66 đạt · 0 hỏng
(trên gốc 12 đạt · 50 hỏng) · thu_GONMENU2 63 · 0 (trên gốc 59 · 4) · đột biến 41/41 bị bắt (đối chứng xanh, a8 ĐẠT).
Tên đột biến (cổng A17): VS-069-CHEP-NHAM · VS-069-MAC-DINH-1 · BV-069 · VS-DS-THIEU-QUYEN · VS-DS-O-CHET · VS-MAC-DINH · VS-PRODUCTS-SOT ·
VS-KHACH-SOT · VS-KHO-MON-SOT · VS-TICH-DIEM · BV-LOGO-POST · BV-LOGO-DELETE · VS-MENU-MA-GIAM · VS-THE-GOI · VS-APP-CANQUYEN · VS-KHACH-NUT ·
BV-DON-SU-CO · BV-GIAO-HANG · VS-MAU-VOUCHER · VS-SAN-PHAM · VS-NUT-MON · BV-DINH-MUC · VS-BACKUP-NUT · VS-USERS-DONG-CHU · VS-O-CHON-VAI ·
VS-TEN-VAI · VS-KHONG-THE · BV-HANG-LUU · BV-LOYALTY-LUU · BV-NHOM-KM · VS-NHOM-O-TICH · VS-NHOM-QUYEN · VS-BAO-CAO · VS-CANQUYEN-MOT ·
VS-GOI-XOA-SOT · VS-TRANG-THAI-MON · VS-THE-GIA-BAN · BV-CHEP-NHOM · VS-USERS-DS-CHI-CHU · VS-LOI-THE-DIEM · VS-PUT-QUYEN.

## Soát độc lập lần 2 (`/ra-soat`, agent general-purpose, 06.12.2026) — chép nguyên văn
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví, bảo mật, không ra ngoài Phạm vi)

Tóm tắt bằng lời thường: cả 4 lỗi của lần soát 1 đã sửa đúng. Bài thử đỏ trên bản gốc, xanh trên bản mới. 11 đột biến mới mình chạy lại đều bị bắt. Máy chủ gốc so với máy chủ mới (a8) và `--day-du` đều xanh. Còn 3 chỗ nhẹ đều thuộc loại "chữ / hồ sơ nói sai hoặc nói thiếu so với code". Chỗ đáng sửa nhất: vòng 1 tạo ra một phụ thuộc mới ở Kho › Giá bán, nhưng mô tả quyền trên màn "Ai được làm gì" chưa nói ra. Theo LUAT §6.5, các lỗi này đi vòng sửa nhẹ, không cần hỏi chủ quán.

Lệnh đã chạy trong lượt này:
- `node cong_cu/thu_QUYENRA1.js` → TỔNG 66 đạt · 0 hỏng.
- `dot_bien.py --cay-goc 3848f804^ --bai cong_cu/thu_QUYENRA1.js --het` → trên cây gốc 12 đạt · 50 hỏng. Có V8a đỏ (`khoa:false`, gửi cả PUT /product-groups); T3e2 nằm trong danh sách hỏng ở `bang_chung_do.txt:59`.
- `dot_bien.py` chạy 11 đột biến vòng 1:
  - Nhóm 1: BV-NHOM-KM, VS-NHOM-O-TICH, VS-NHOM-QUYEN, VS-BAO-CAO, VS-CANQUYEN-MOT → 5/5 bị bắt.
  - Nhóm 2: VS-GOI-XOA-SOT, VS-TRANG-THAI-MON, VS-THE-GIA-BAN, BV-CHEP-NHOM, VS-USERS-DS-CHI-CHU, VS-LOI-THE-DIEM → 6/6 bị bắt.
  - Đối chứng xanh 66/0.
- `a8.js` (bản sao server gốc → mới) → "A8 : ĐẠT — 0 khác · 0 ô 401 · 0 lệch bảng", 320 đường.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 179 · FAIL 0 · CẢNH BÁO 1, thoát 0.
- `ra_quyen.py` → "mọi checkPermission( … ĐỦ · Dòng chưa đọc tay: không còn".
- Cây sạch trước và sau (`git status` rỗng).

LỖI TÌM ĐƯỢC:

1. `server/utils/danhSachQuyen.js:28` (sua_mon_gia) và `:40-41` (manage_settings), cùng `client/src/pages/CaiDat/NhomGiaBan.jsx:139` — K1 + K4, NHẸ.
   - Đây là cùng khuôn với lỗi 3 lần 1 ("mô tả quyền viết từ grep MỌI chỗ"). Vòng 1 chỉ vá `topup_balance`, chưa rà các ô khác.
   - Vòng 1 làm cột "Voucher KH mới" ở Kho › Giá bán cần thêm `manage_settings` (`NhomGiaBan.jsx:21, :78, :139`).
   - Nhưng mô tả `sua_mon_gia` ghi gọn "Kho › Giá bán". Mô tả `manage_settings` không nhắc cột này, chỉ nhắc "Quà khách mới".
   - Trên màn, nút bị khoá (`disabled`) mà không có chữ giải thích, kiểu chữ vẫn `cursor: 'pointer'`.
   - Chủ quán tách hai ô sẽ thấy nút bấm không ăn, mà màn "Ai được làm gì" không cho biết vì sao.
   - Mô tả `manage_settings` cũng còn thiếu các việc mà code thật gác bằng khoá này:
     - In phiếu kho: `Kho/CaiDatKho.jsx:139`.
     - Số phần topping tối đa: `CaiDat/ToppingToiDa.jsx:17`.
     - Nút Lưu điểm thưởng: `Settings.jsx:1191`.
     - Nút Lưu "Mã giảm & giá hạng": `Settings.jsx:1661`.
     - Hai ô của Mẫu voucher: `MauVoucher.jsx:27`.
   - Cách gọn:
     - Thêm "(cột Voucher KH mới cần thêm Cài đặt quán)" vào mô tả `sua_mon_gia`.
     - Thêm "Kho › Giá bán: cột Voucher KH mới · In phiếu kho · Topping tối đa · nút Lưu ở Điểm thưởng / Hạng / Mẫu voucher" vào mô tả `manage_settings`.
     - Thêm `title` hoặc chữ nhỏ "Cần quyền Cài đặt quán" cho nút khi bị khoá.

2. `server/routes/settings.js:117` — K1 + K4 (TU-CHAY-6), NHẸ.
   - Vòng 1 viết lại chính khối chú thích này (dòng 111-116) để bỏ số dòng cứng của products.js. Nhưng dòng 117 cùng khối vẫn ghi "(auth.js:90)".
   - Dòng chủ quán luôn qua thật ra nằm ở `server/middleware/auth.js:107`. Gốc cũng đã là :107, tức chú thích sai từ trước.
   - LUAT §3: "không chú thích số dòng cứng". Sửa: bỏ ":90".

3. `viec/QUYEN-RA-1/ke_hoach.md:232` (dòng L17) — K1 hồ sơ, NHẸ.
   - Vẫn ghi tiền đề cũ "GET /reports/* (view_reports)", tức gác `/reports` bằng một khoá.
   - Lỗi 2 lần 1 đã chứng minh tiền đề này sai. Code nay gác bằng `QUYEN_BAO_CAO` (`App.jsx:71`).
   - `trang_thai.md` có ghi vòng sửa, nhưng bảng L17 trong kế hoạch chưa chú "đã đổi ở vòng sửa 1".

Kiểm lại 4 lỗi cũ:

- Lỗi 1 (Giá bán, một nút gọi hai đường thuộc hai khoá): ĐÚNG.
  - `NhomGiaBan.jsx:21` `duocNhom = hasPermission('manage_settings')`; `:78` chỉ gọi `saveNhomKM` khi có `duocNhom`; `:139` ô tick khoá.
  - `taiNhomKhachMoi` là GET `product-groups.js:23`, chỉ cần đăng nhập, nên tải vẫn được.
  - `doc_tay.json:941-943` đã thêm `sau_va` đúng.
  - V8a đỏ trên gốc, xanh sau vá. Ba đột biến đều bị bắt.

- Lỗi 2 (`/reports`): ĐÚNG.
  - `App.jsx:68` `[].concat(quyen).some(...)`; `:71` `QUYEN_BAO_CAO`; `:92` gác `/reports`.
  - Các đường nạp thẻ Gói SP: `packages.js:193, :221` (chỉ cần đăng nhập), `:210, :243` (`refund_package`).

- Lỗi 3 (mô tả `topup_balance`): ĐÚNG.
  - Dòng `danhSachQuyen.js:22` khớp `wallets.js:199`, `gift-card.js:75`, `GiftCardKhach.jsx:25`.
  - Nhưng cùng khuôn còn ở ô khác (xem lỗi 1 ở trên).

- Lỗi 4 (chú thích / chữ lệch khoá): ĐÚNG ở `Customers.jsx:424`, `SanPham.jsx:79`, `settings.js:112-116`.
  - Còn sót `settings.js:117` (lỗi 2 ở trên).
  - Các chỗ ngoài Phạm vi đã ghi Phát hiện: `components/HoSoKhach.jsx:3` (`trang_thai.md:150`), `kho/cachPha.js:4`, `kho/mon.js:8, :245`.

Trả lời 8 mục soát:

1. K3 — bài thử có giá trị.
   - V8a khoá cả ô khoá lẫn danh sách lệnh ghi, đỏ trên gốc (`thu_QUYENRA1.js:496-509`). V8b là ca K5.
   - T3e / T3e2 / GONMENU2 B2g là phép dò chuỗi mã thật, không dò marker. Một marker suông không làm xanh được:
     - VS-CANQUYEN-MOT (CanQuyen bỏ xử lý danh sách) → T3e bắt.
     - VS-BAO-CAO (danh sách còn một khoá) → T3e2 bắt.

2. K4 — đường song song.
   - Mình rà theo NÚT mọi màn trong Phạm vi đụng ba khoá tách / đổi (`sua_khach` · `sua_mon_gia` · `manage_promotions`):
     - Giá bán: đã vá.
     - SuaMon `luu` / `luuMonKemAnh`: `/kho/mon` + `/products/:id/anh`, cả hai `sua_mon_gia`.
     - DanhSachMon: mọi `/products/nhom*` là `sua_mon_gia`; ToppingToiDa tự gác `manage_settings`.
     - DinhMuc: % lệch có gác riêng; hạn mức chỉ chủ quán.
     - Khách › Lưu: `/discount` + `/address`, cả hai `sua_khach`.
     - Settings › packages: chỉ đường `sua_khach`.
     - Settings › signup: mọi đường `manage_settings`.
     - Settings › loyalty: mỗi nút gác riêng (dòng 1191, `MauVoucher.jsx:27`, TichDiem, QuaChaoMung chỉ chủ quán).
     - Settings › tiers: dòng 1661 gác riêng.
     → 0 nút còn gọi hai khoá mà không gác.
   - App.jsx có 4 route bọc CanQuyen:
     - `/refunds`: mọi đường `approve_refund` (`refunds.js:89, 152, 202`).
     - `/invoice-settings`: đều `manage_settings` hoặc chỉ chủ quán.
     - `/hom-nay` gác `view_reports` dù cùng màn Reports. Khớp nút menu (`menu.js:11, :20`), không có lối nào khác dẫn tới. Chấp nhận được.
     - `/reports`: đã vá.

3. K5 — các luồng hợp lệ qua điều kiện mới đều không bị chặn:
   - Chủ quán (`hasPermission` luôn đúng, `AuthContext.jsx:64`).
   - Có `view_reports` → `/reports`, `/hom-nay`.
   - Có `sua_khach` → link `Settings.jsx:821-822`.
   - Có `refund_package` → gõ địa chỉ.
   - Có `sua_mon_gia` mà không `manage_settings` → V8a; có cả hai → V8b.
   - Không thấy luồng nào bị chặn oan.

4. K1: xem lỗi 1–3.

5. Đường tiền: vòng 1 không đổi máy chủ ngoài chú thích. Không trường tiền nào tin số màn hình gửi. 069 chỉ dùng INSERT OR IGNORE.

6. P1: `client/src` không đổi sau commit build 6ab9720b (`git diff --stat 6ab9720b 7c3058c0` chỉ có `viec/`). `--day-du` thoát 0.

7. Nghiệm thu: xem dòng NGHIỆM THU bên dưới.

8. Đơn giản: không thấy phần thừa trong vòng 1. `CanQuyen` nhận danh sách và `duocNhom ? … : true` đều đã gọn.

NGHI NGỜ:
- `thu_QUYENRA1.js:509` V8b: tên ca nói "ô tick mở", nhưng máy chỉ kiểm `!caHai.khoa`. Nếu nút biến mất thì `khoa = false`, ca vẫn xanh. Nên kiểm thêm `tick && !tick.props.disabled`. Nhẹ, vì V8a cùng đường dựng đã cho thấy nút có mặt.
- T3e / T3e2 so nguyên văn: một lần sửa giữ nguyên hành vi cũng sẽ làm chúng đỏ (giòn, K2). Không có ca dựng App.jsx thật cho người chỉ có `sua_khach` vào `/reports`.
- Người chỉ có `sua_khach` hoặc `refund_package` mà không `view_reports` vào `/reports`:
  - Các thẻ Hàng ngày / Chiết khấu / Đối soát vẫn hiện và báo 403 khi bấm (`Reports.jsx:26, 136-164`).
  - Mô tả `sua_khach` trỏ "Cài đặt › Gói", nhưng thẻ này cố ý không có nút (`menu.js:48`).
  - Có từ trước, nhẹ.
- `Customers.jsx:409-417`: ô ghi chú / địa chỉ vẫn gõ được khi không có `sua_khach`. Đã ghi Phát hiện.

NGHIỆM THU: 9/10 mục có bằng chứng · mục thiếu: A10 (một phần, chưa tới bước)
- A1 ✓ — `ra_quyen.py` tự kiểm ĐỦ, 0 dòng chưa đọc tay; bảng ở `ke_hoach.md` §12.
- A2 ✓ — T1a–T1i, G1a–G1d, V1a–V1d, V3c. Mô tả vẫn còn thiếu như lỗi 1.
- A3 ✓ — T1d, G1f.
- A4 ✓ — T1e, G1c.
- A5 ✓ — G3a–G3e, T2c, T2d, đột biến VS-069-*, BV-069.
- A6 ✓ — T3b–T3j, V6–V8, đã xử lý lệch Giá bán và `/reports`.
- A7 ✓ — T2a, T2b, `kiem_tra_truoc_khi_giao.js:907`, đột biến VS-DS-THIEU-QUYEN, VS-DS-O-CHET.
- A8 ✓ — mình chạy lại `a8.js`: ĐẠT, 320 đường. Không gồm nd / auth: việc này không đổi các đường đó, đã ghi CHƯA KIỂM.
- A9 ✓ — `ke_hoach.md:271`.
- A10 — `npm test`, build dist, `--day-du` đã có (PASS 179 · FAIL 0). Phần chưa tới bước, không tính lỗi bản vá: `/ra-soat` (đang ở bước này), `/soat-bao-mat`, `node tu_chay/cong.js chay`, thử tay của chủ quán.

CHƯA SOÁT ĐƯỢC:
- Bảng `pos_permissions` thật trên Turso: có ai chỉ có `sua_mon_gia` hoặc chỉ có `manage_settings` sau 069 không. Ngay sau nâng cấp hai ô bằng nhau, nên hôm nay chưa ai rơi vào lỗi 1.
- Số bước 065–068 có trùng với nhánh khác đang mở không.
- Giao diện thật trên điện thoại (nút khoá trông thế nào).
- a8 không phủ `/api/nd/*` và `/api/pos/auth*`.

BÀI HỌC:
- NGUYÊN TẮC (K4, KHUON_LOI): "Sửa một lỗi mô tả / chú thích thì grep CẢ danh sách cùng loại (mọi `mo_ta` trong `danhSachQuyen.js`, mọi số dòng trong cùng khối chú thích), không chỉ dòng người soát chỉ ra." Lỗi 1 và 2 lần này đều là phần sót của lỗi 3 và 4 lần trước.
- NGUYÊN TẮC (K1): "Bản vá thêm phụ thuộc quyền mới cho một nút (nút khoá theo khoá B trong màn gác bằng khoá A) thì CÙNG commit sửa mô tả của cả A và B, và thêm chữ giải thích trên nút khoá."
- KHOÁ (đề xuất): một phép trong `thu_QUYENRA1` lấy mỗi file trong `CHO_MAN` có khoá X và đòi mô tả của X trong `danhSachQuyen.js` nhắc tới màn đó. Hoặc tối thiểu, phép tĩnh cấm `\w+\.js:\d+` trong chú thích các file nhánh đã sửa (khuôn E15).
- BỎ: không có.

## Vòng sửa 2 (sau soát lần 2) — 06.12.2026

| Lỗi soát lần 2 | Sửa | Bài thử | Đột biến |
|---|---|---|---|
| 1 · mô tả quyền thiếu việc (cùng khuôn lỗi 3 lần 1) + ô "Voucher KH mới" khoá không lời | `danhSachQuyen.js`: mô tả `manage_settings` viết từ grep MỌI `hasPermission('manage_settings')` của màn (thêm dòng Cổng QR · nút Lưu Điểm thưởng / Hạng / Mẫu voucher · Kho › In phiếu kho · số phần topping tối đa · cột Voucher KH mới); `sua_mon_gia`: "Kho › Giá bán (cột "Voucher KH mới" cần thêm ô "Cài đặt quán")". `NhomGiaBan.jsx`: ô khoá có chữ nổi "Đổi cột này cần thêm quyền "Cài đặt quán"", con trỏ not-allowed | T1j · T1k (tên ô lấy từ danh sách) · V8c; V8a / V8b đòi nút CÓ mặt (nghi ngờ của soát) | VS-MO-TA-CAI-DAT · VS-MO-TA-MON · BV-NHOM-LOI |
| 2 · `settings.js` chú thích "(auth.js:90)" | bỏ số dòng: "(checkPermission trong middleware/auth.js)". Rà K4: grep `\w+\.(js|jsx):\d+` trong 25 tệp code nhánh đổi → chỉ còn đúng chỗ này | — (chú thích) | — |
| 3 · `ke_hoach.md` L17 tiền đề cũ | chú "Vòng sửa 1 … /reports gác QUYEN_BAO_CAO" ngay trong dòng L17 | — (hồ sơ) | — |

Sự cố: biến mới `moTa` trùng tên hàm `moTa` có sẵn trong bài (SyntaxError) → đổi `moTaO`, commit riêng.
Nghi ngờ còn lại của soát lần 2 (không sửa ở việc này, ghi Phát hiện): T3e / T3e2 so nguyên văn (giòn, có đột biến bắt); người chỉ có sua_khach / refund_package vào /reports thấy các thẻ báo cáo khác báo 403 (có từ trước); mô tả sua_khach trỏ "Cài đặt › Gói" mà thẻ không có nút menu (lối vào từ màn Khách, có từ trước).

Kiểm sau vòng 2: npm test PASS 175 · FAIL 0 · CẢNH BÁO 1 · `--day-du` PASS 179 · FAIL 0 · CẢNH BÁO 1 (lần chạy đầu chung đợt với bài trên cây gốc: FAIL 1 ở thu_VOUCHER2 A4 — ca gõ ô rồi chờ 10 ms bấm Lưu, lưu giá trị cũ khi máy nặng; chạy riêng 3/3 lần 146 · 0; chạy lại --day-du MỘT MÌNH: xanh) · thu_QUYENRA1 69 đạt · 0 hỏng (trên gốc 12 · 53) · đột biến ĐỘT BIẾN QUYEN-RA-1: 44/44 bị bắt · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng thu_QUYENRA1 69 · 0; a8 ĐẠT).
Tên đột biến thêm ở vòng 2 (cổng A17): VS-MO-TA-CAI-DAT · VS-MO-TA-MON · BV-NHOM-LOI.

## Soát độc lập lần 3 (`/ra-soat`, agent general-purpose, 06.12.2026 — lần soát CUỐI) — chép nguyên văn
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví hay bảo mật, không ra ngoài Phạm vi, không chạm tệp Cấm)

Tóm tắt bằng lời thường:
- Cả 3 lỗi của lần soát 2 đã sửa đúng. Bài thử mới đỏ trên bản trước vòng 2 và xanh sau vòng 2. 5 đột biến mình chạy lại đều bị bắt. `npm test` và `--day-du` đều xanh.
- Vòng 2 chưa làm đúng bài học của lần soát 2: "rà MỌI mô tả quyền". Vòng 2 chỉ viết lại mô tả của `manage_settings` và `sua_mon_gia`.
- Mình rà đủ 26 mô tả so với mọi chỗ `checkPermission` / `hasPermission` thật. Còn 2 mô tả SAI và một khoá ẩn mà hồ sơ khẳng định sai.
- Ngoài ra còn 2 chỗ nhẹ cùng khuôn với lỗi đã sửa: nút bị khoá hoặc ẩn mà không có lời giải thích, và phụ thuộc quyền chỉ ghi ở một phía.
- Không có lỗi nào đụng tiền hay bảo mật. Theo LUAT §6.5, đi thẳng vòng sửa 4, không cần hỏi chủ quán.

Lệnh mình đã chạy trong lượt này (cây sạch trước và sau, `git status` rỗng):
- `node cong_cu/thu_QUYENRA1.js` → TỔNG 69 đạt · 0 hỏng.
- `dot_bien.py --cay-goc 3848f804^ --bai cong_cu/thu_QUYENRA1.js --het` → thoát 1 · 12 đạt · 53 hỏng (có T1j, T1k, V8a, V8c).
- `dot_bien.py --cay-goc 7c3058c0 --bai cong_cu/thu_QUYENRA1.js --het` (bản TRƯỚC vòng 2) → 66 đạt · 3 hỏng, đúng T1j · T1k · V8c.
- `dot_bien.py VS-MO-TA-CAI-DAT VS-MO-TA-MON BV-NHOM-LOI BV-NHOM-KM VS-NHOM-O-TICH` → 5/5 bị bắt · SỐNG 0 · HỎNG 0 · LẠC 0. Đối chứng xanh 69/0.
- `npm test` → PASS 175 · FAIL 0 · CẢNH BÁO 1.
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy một mình) → PASS 179 · FAIL 0 · CẢNH BÁO 1, thoát 0.
- `python3 viec/QUYEN-RA-1/ra_quyen.py` → "mọi checkPermission( … ĐỦ · Dòng chưa đọc tay: không còn".

LỖI TÌM ĐƯỢC:

1. `server/utils/danhSachQuyen.js:20` (ô `cap_hang`) — mô tả SAI, loại (a) — K1 + K4 (khuôn "rà mọi mo_ta" lần thứ 3) — NHẸ
   - Mô tả ghi "Khách › Hạng thẻ (Kim Cương: chỉ chủ quán)".
   - Code thật:
     - `membership.js:94` chỉ cấp được hạng có `cach_co === 'chi_cap'`, chứ không cấp được hạng nói chung.
     - `:99` và `:119` gác `cap_hang`; `:109` đòi PIN chủ quán mỗi lần.
     - `CapHang.jsx:22` lọc đúng các hạng `chi_cap`; `:62` có ô "PIN chủ quán".
   - Vậy người được tick CẤP ĐƯỢC chính hạng "chỉ cấp" (hôm nay là Kim Cương), miễn là gõ PIN chủ quán. Mô tả nói ngược lại.
   - Mô tả còn viết cứng tên hạng, trái `CLAUDE.md` §5.6 / §6 và CHECKLIST G ("cắm số cứng"). `grep "Kim Cương" server` chỉ ra đúng dòng này.
   - Cách sửa gọn: "Khách › Cấp / thu hồi hạng 'chỉ cấp' — mỗi lần cần PIN chủ quán".

2. `server/utils/danhSachQuyen.js:28` (ô `sua_mon_gia`) — mô tả sai màn, loại (a) — K1 — NHẸ
   - Mô tả ghi "% lệch" nằm trong "Kho › Món & công thức". Thật ra % lệch ở Kho › Định mức (`Kho/DinhMuc.jsx:15, :69-75`). Phiếu A2 đòi "ở màn nào".
   - Cùng ô này: Nhân viên được tick vẫn KHÔNG vào được Kho › Thiết lập, vì hàng Thiết lập chỉ dành cho chủ quán / quản lý (`Kho/index.jsx:73, :127, :134`). `ke_hoach.md:238` (L16) đã duyệt "để vậy".
   - Nhưng mô tả không nói ra điều đó, trong khi `manage_orders` (dòng 17) và `manage_settings` (dòng 43) đều ghi rõ "Nhân viên được tick cũng không làm được". Chủ quán tick cho Nhân viên sẽ không thấy gì xảy ra.
   - Cách sửa: "Kho › Định mức (% lệch)" và thêm "chỉ Quản lý — Nhân viên được tick không vào được Kho › Thiết lập".

3. `server/utils/danhSachQuyen.js:22` (ô `topup_balance`) — loại (a) phía tick — K4 (cùng dòng vòng 1 đã sửa) — NHẸ
   - Mô tả ghi "Khách › Ví › Nạp tay", nhưng nút "Nạp tay (thử)" chỉ chủ quán thấy (`components/ViKhach.jsx:100` `user?.role === 'owner'`; `ke_hoach.md:241` L19).
   - Tick cho Quản lý thì không hiện nút nào ở Ví, chỉ có ô nhập gift card.
   - Cách sửa: "Nạp tay: chỉ chủ quán".

4. `cong_cu/thu_QUYENRA1.js:51` và hồ sơ thiếu Phát hiện — K1 — NHẸ (chạm hiển thị ví, không chạm tiền)
   - Chú thích ghi `view_customer_balance` ở `ViKhach.jsx` là "Phát hiện; luôn đúng vì dòng CSDL giữ (Q2 b)". Cả hai vế đều sai:
     - Không có Phát hiện nào về chỗ này. `ke_hoach.md` §8 (`:270-280`) và `trang_thai.md` không nhắc `ViKhach`.
     - "Giữ dòng" không có nghĩa là giá trị = 1.
   - `ViKhach.jsx:39` vẫn ẩn CẢ khung Ví, gồm nút "Điều chỉnh" (`adjust_balance`, `:99`), khi vai trò không có `view_customer_balance`.
   - Q2 (b) đã bỏ ô này khỏi màn. Vai trò nào trên Turso đang có dòng = 0 thì bị khoá vĩnh viễn: không thấy ví, tick "Điều chỉnh số dư" cũng vô tác dụng, và chủ quán không còn chỗ nào trên màn để bật lại.
   - Kho mới gieo = 1 (`database.js:1066, :1080`) nên mặc định không ai bị ảnh hưởng.
   - Cách sửa: ghi một dòng Phát hiện cho chat ghi sổ ("ViKhach.jsx (ngoài Phạm vi) còn gác bằng khoá đã bỏ ô; kiểm Turso: `SELECT role, allowed FROM pos_permissions WHERE permission='view_customer_balance'`"); sửa chú thích bỏ chữ "luôn đúng". Đây là K1, không phải lỗ bảo mật.

5. Nút phụ thuộc khoá khác bị khoá / ẩn mà không có lời giải thích — K4 (cùng khuôn lỗi 1 lần 2; vòng 2 chỉ vá `NhomGiaBan`) — NHẸ
   - Các chỗ (đều do nhánh này thêm gác `manage_settings`):
     - `client/src/pages/CaiDat/MauVoucher.jsx:87-88, :93`: ô "Tối đa voucher" và ô chọn "Mẫu khách mới" bị khoá, nút Lưu ẩn, không có chữ nào. Chữ ở `:83` chỉ hiện khi thiếu "Khuyến mãi".
     - `client/src/pages/Settings.jsx:1191` (Lưu Điểm thưởng) và `:1661` (Lưu "Mã giảm & giá hạng"): nút ẩn, nhưng các ô vẫn gõ / tick được, không có lời giải thích.
   - Khuôn có sẵn trong kho là chữ "Bạn chỉ xem được." (`CaiDat/ToppingToiDa.jsx:41`).
   - Riêng `NhomGiaBan.jsx:140`: lời giải thích chỉ nằm trong `title`. Trên điện thoại / máy tính bảng của quầy, `title` không hiện, nút lại `disabled` nên chạm không ra gì. Tiêu đề cột `:106` vẫn ghi "bấm để bật hoặc tắt".
   - V8c xanh nhưng chưa đạt mục tiêu "nói vì sao" trên đúng thiết bị chủ quán thử tay (LUAT §6.4).
   - Cách gọn: một dòng chữ nhỏ dưới tiêu đề cột hoặc dưới khối khi thiếu `manage_settings`.

6. `server/utils/danhSachQuyen.js:27` (ô `manage_promotions`) — chỉ chưa liệt kê hết, loại (b) — K4 (soát 2 BÀI HỌC: "sửa mô tả của CẢ A và B") — NHẸ
   - Vòng 2 ghi phụ thuộc ở `sua_mon_gia` ("cần thêm ô Cài đặt quán"). Nhưng `manage_promotions` có đúng loại phụ thuộc đó mà không ghi: nút Lưu Điểm thưởng / Hạng và hai ô Mẫu voucher cần thêm "Cài đặt quán" (`Settings.jsx:1191, :1661`; `MauVoucher.jsx:27`).
   - Phía `manage_settings` (dòng 42) đã nhắc, nên chủ quán bỏ tick "Cài đặt quán" vẫn được báo. Vì vậy chỉ là (b).

Loại (b) khác — mô tả chưa liệt kê hết (không bắt sửa, ghi để biết):
- `cancel_order` (dòng 15): huỷ đơn giao cần quản lý / chủ quán (`giaoHang.js:428`).
- `sua_khach` (dòng 18): cũng mở được `/reports` thẻ Gói (`App.jsx:71`).
- `manage_settings`: ô "Mẫu khách mới" lưu ngay khi chọn, không qua nút Lưu (`MauVoucher.jsx:93`).
- `nd_*` (dòng 32-35): bốn ô cùng một mô tả.
- `view_reports` (dòng 36): còn gồm ghi đối soát (`reports.js:407`).

Kiểm lại 3 lỗi của lần soát 2:
- Lỗi 1 (mô tả + ô khoá không lời): ĐÚNG phần được chỉ ra.
  - `danhSachQuyen.js:28, :41-43`: đối chiếu đủ 7 việc với `hasPermission('manage_settings')`: `NhomGiaBan.jsx:21`, `CaiDatKho.jsx:139`, `ToppingToiDa.jsx:17`, `QuanLy.jsx:35`, `Settings.jsx:1191, :1661`, `MauVoucher.jsx:27`. Cộng các thẻ và nút menu `manage_settings` trong `theCaiDat.js:4-6` và `menu.js:60-73`, cùng `App.jsx:96`.
  - `NhomGiaBan.jsx:139-140` có `title` + `not-allowed`.
  - Nhưng khuôn còn sót ở chỗ khác (lỗi 1–3, 5, 6 ở trên).
- Lỗi 2 (`settings.js:117` số dòng cứng): ĐÚNG.
  - `settings.js:117` nay ghi "(checkPermission trong middleware/auth.js)".
  - Mình grep phần thêm mới của cả nhánh trong 25 tệp `server/` + `client/src/`: không còn `tệp.js:số` nào.
- Lỗi 3 (`ke_hoach.md` L17): ĐÚNG, `ke_hoach.md:232` đã chú vòng sửa 1.

Trả lời 8 mục:

1. K3 — bài thử có giá trị:
   - T1j / T1k / V8c đỏ trên bản trước vòng 2 (7c3058c0), xanh sau. Trên gốc cũng đỏ.
   - V8a / V8b nay đòi nút CÓ (`thu_QUYENRA1.js:512, :515, :518`), đúng nghi ngờ của soát 2.
   - Đột biến VS-MO-TA-CAI-DAT, VS-MO-TA-MON, BV-NHOM-LOI đều bị bắt; đối chứng xanh.
   - T1j / T1k dò chữ trong mô tả. Đó chính là thứ cần khoá, nên "marker suông" ở đây chính là bản vá. Nhưng danh sách `VIEC_CAI_DAT` (`:102`) viết tay: thêm một `hasPermission('manage_settings')` mới ở màn khác thì bài vẫn xanh.
   - V8c chỉ kiểm `title`, không kiểm chữ hiện được trên điện thoại (lỗi 5).

2. K4:
   - 26 ô đối chiếu với 19 khoá `checkPermission` (đếm `grep -o … | uniq -c`: tổng 81 chỗ dạng nháy đơn + 2 dạng nháy kép ở `orders.js:1787`, `wallets.js:228`), cộng `canQuyen` nd (`nd/duong.js`), `quyenKho.js:9-11`, và 27 `hasPermission('…')` cùng các `quyen:` / `QUYEN_THE` ở client.
   - Loại (a) mô tả SAI: `cap_hang`, `sua_mon_gia` (màn % lệch + Nhân viên không vào được), `topup_balance` (Nạp tay chỉ chủ quán).
   - Loại (b) chưa liệt kê hết: `manage_promotions` và các mục (b) ở trên.
   - Còn khuôn "nút khoá không lời" ở 3 chỗ (lỗi 5).

3. K5:
   - Vòng 2 chỉ đổi chữ, `title` và con trỏ; không thêm điều kiện chặn nào, nên không có luồng nào bị chặn oan.
   - Luồng có cả hai khoá: V8b xanh. Chủ quán: `hasPermission` luôn đúng.

4. K1: lỗi 1–4 ở trên. Câu "Rà K4: grep … trong 25 tệp code" của `trang_thai.md` vòng 2 đúng: mình đếm được 25 tệp.

5. Đường tiền:
   - Vòng 2 ở máy chủ chỉ đổi chú thích (`settings.js:117`) và chuỗi mô tả. Không trường tiền nào tin số màn hình gửi.
   - Bước 069 chỉ `INSERT OR IGNORE`.

6. P1:
   - Lần sửa `client/src` cuối là 3ecbe006, build là 84f8e0a2. `git diff --stat 84f8e0a2 HEAD` chỉ có `viec/`.
   - `--day-du` thoát 0.

7. Nghiệm thu: xem dòng NGHIỆM THU.

8. Đơn giản:
   - Vòng 2 gọn. `{ ...kieu(...), cursor }` là được.
   - Gọn hơn:
     - Một dòng chữ "Cần thêm quyền Cài đặt quán" dưới tiêu đề cột thay cho `title`: hiện được cả trên điện thoại, và một chỗ thay cho mỗi nút.
     - Danh sách `VIEC_CAI_DAT` viết tay nên lấy từ `CHO_MAN` (đã có trong bài).

NGHI NGỜ:
- Giá trị thật của `view_customer_balance` trên Turso: có vai trò nào = 0 không. Nếu có, lỗi 4 thành mất việc thật ở Ví.
- `title` trên nút `disabled`: một số trình duyệt máy tính cũng không hiện chữ nổi khi rê chuột lên nút đã khoá. Mình chưa thử thật.
- Mô tả `manage_products` (dòng 26) ghi "(thêm / sửa / in lại gift card: chỉ chủ quán)". `goi-nap.js:18` khoá cả việc thêm / sửa gói nạp chỉ cho chủ quán. Câu đọc được theo hai nghĩa, mình chưa coi là sai.

NGHIỆM THU: 9/10 mục có bằng chứng · mục thiếu: A10 (chưa tới bước, không tính là lỗi bản vá)
- A1 ✓ — `ra_quyen.py` tự kiểm ĐỦ, 0 dòng chưa đọc tay (mình chạy lại); bảng ở `ke_hoach.md` §12.
- A2 ✓ một phần — T1a–T1k, G1a–G1d, V1a–V1d, V3c có bằng chứng. Nhưng mô tả còn 3 ô SAI (lỗi 1–3), trái yêu cầu "mô tả: cho làm gì, ở màn nào".
- A3 ✓ — T1d, G1f.
- A4 ✓ — T1e, G1c. Hệ quả `ViKhach.jsx` chưa ghi Phát hiện (lỗi 4).
- A5 ✓ — G3a–G3e, T2c, T2d, đột biến VS-069-*, BV-069.
- A6 ✓ — T3b–T3j, V6–V8.
- A7 ✓ — T2a, T2b, `kiem_tra_truoc_khi_giao.js` gọi bài trong `npm test`; đột biến VS-DS-THIEU-QUYEN, VS-DS-O-CHET.
- A8 ✓ — a8 ĐẠT theo `bang_chung_do.txt` và soát 2. Vòng 2 không đổi mã trả nào của máy chủ (chỉ chú thích + chuỗi mô tả); lượt này mình không chạy lại a8.
- A9 ✓ — `ke_hoach.md:271-272`.
- A10 — `npm test` PASS 175 / 0, `--day-du` PASS 179 / 0, dist đã build. Chưa tới bước: `/soat-bao-mat`, `node tu_chay/cong.js chay`, báo cáo 7 mục, thử tay của chủ quán.

CHƯA SOÁT ĐƯỢC:
- Bảng `pos_permissions` thật trên Turso (`view_customer_balance`, các cặp `sua_mon_gia` / `manage_settings`).
- Giao diện thật trên điện thoại: `title` ở nút khoá có hiện không, các ô bị khoá trông thế nào.
- Lượt này không chạy lại `a8.js` và không chạy toàn bộ 44 đột biến (chỉ 5, gồm 3 cái mới).
- a8 không phủ `/api/nd/*` và `/api/pos/auth*` (đã ghi từ trước).

BÀI HỌC:
- KHOÁ (đề xuất): T1j viết tay danh sách việc. Nên làm phép lấy mỗi khoá X trong `CHO_MAN` / `hasPermission('X')` của từng màn và đòi mô tả của X nhắc màn đó. Thêm phép tĩnh cấm tên hạng thẻ (lấy từ dữ liệu gieo) trong chuỗi ở `server/utils/` (CLAUDE.md §6).
- NGUYÊN TẮC (K4, KHUON_LOI): "Soát nói 'rà MỌI X' thì vòng sửa phải ghi đủ bảng X → căn cứ file:dòng cho TỪNG phần tử, kể cả phần tử đúng sẵn. Chỉ sửa những phần tử được chỉ tên là sót lần thứ 3 cùng khuôn (topup_balance → manage_settings → cap_hang / sua_mon_gia / topup_balance)."
- NGUYÊN TẮC (K1): "Bỏ một ô khỏi màn mà dòng CSDL giữ: grep mọi chỗ client còn đọc khoá đó. Ghi Phát hiện kèm câu truy vấn giá trị thật trên kho chạy — 'dòng giữ' không có nghĩa là 'giá trị đúng'."
- NGUYÊN TẮC (K3, giao diện): "Lời giải thích cho quầy (điện thoại / máy tính bảng) phải là chữ hiện trên màn, không chỉ là `title`. Bài thử phải kiểm chữ hiện, không kiểm thuộc tính."
- BỎ: không có.

## Vòng sửa 4 (sau soát lần 3 — chat soát thay, LUAT §6.5) — 06.12.2026

Lần soát 3 (cuối) chỉ còn lỗi NHẸ (không tiền / điểm / ví / bảo mật / ngoài Phạm vi / tệp Cấm) → làm vòng sửa 4 ngay trong phiếu, chỉ đúng các lỗi
lần soát nêu + ca thử + đột biến; không gọi agent soát nữa.

| Lỗi soát lần 3 | Sửa (đọc code thật trước) | Bài thử | Đột biến |
|---|---|---|---|
| 1 · `cap_hang` mô tả SAI + tên hạng viết cứng | "Khách › Cấp / thu hồi hạng "chỉ cấp" — mỗi lần cần PIN chủ quán" (membership.js docYeuCau `cach_co !== 'chi_cap'` → 400; /cap và /thu-hoi gác cap_hang + kiemPinChuQuan) | T1l (có "chỉ cấp", "PIN chủ quán"; KHÔNG Kim Cương / Vàng / Bạch Kim) | VS-MO-TA-HANG |
| 2 · `sua_mon_gia` % lệch sai màn + Nhân viên không vào Thiết lập | "…Kho › Định mức (% lệch)…. Chỉ Quản lý — Nhân viên được tick không vào được Kho › Thiết lập" (Kho/index.jsx: TAB_THIET_LAP có 'dm'; nút Thiết lập chỉ khi quanLy = owner / manager) | T1m | VS-MO-TA-LECH |
| 3 · `topup_balance` "Nạp tay" mà nút chỉ chủ quán | "Khách › Nhập mã gift card vào ví khách; Khách › Ví › Nạp tay: chỉ chủ quán" (ViKhach.jsx nút "Nạp tay (thử)" theo `user?.role === 'owner'`) | T1n | VS-MO-TA-NAP |
| 4 · chú thích `thu_QUYENRA1.js` NGOAI_LE_CLIENT sai + thiếu Phát hiện ViKhach | chú thích: "dòng CSDL giữ nhưng giá trị trên kho chạy CHƯA kiểm (= 0 thì ẩn cả khung Ví)"; Phát hiện ghi ở mục `## Phát hiện` (dưới) | — (chú thích bài thử / hồ sơ) | — |
| 5 · nút khoá / ẩn theo manage_settings không có CHỮ HIỆN | NhomGiaBan: chữ dưới tiêu đề cột "Voucher KH mới: cần thêm quyền "Cài đặt quán"" thay "bấm để bật hoặc tắt" khi thiếu quyền; MauVoucher: "Hai ô dưới cần thêm quyền "Cài đặt quán" để lưu." (có Khuyến mãi, thiếu Cài đặt quán); Settings thẻ Điểm thưởng + Hạng: "Nút Lưu phần này cần thêm quyền "Cài đặt quán"." | V8d · V9 (dựng riêng MauVoucher — bộ dựng không vẽ thành phần con) · V5c; mỗi ca có vế K5 "có đủ quyền → 0 câu" | BV-COT-LOI · BV-MAU-LOI · BV-LUU-LOI |
| 6 · `manage_promotions` thiếu phụ thuộc phía còn lại | "… Nút Lưu Điểm thưởng / Hạng / Mẫu voucher cần thêm ô "Cài đặt quán"" | T1o (tên ô lấy từ danh sách) | VS-MO-TA-KM |

Bảng đối chiếu MỌI mô tả (bài học soát lần 3 — ghi đủ, kể cả ô đúng sẵn; căn cứ là các dòng soát lần 3 đã đọc + lượt này):
- Sửa ở vòng 4: cap_hang · sua_mon_gia · topup_balance · manage_promotions (trên).
- Sửa ở vòng 2: manage_settings (7 việc màn + thẻ / menu). Vòng 1: topup_balance (gift card).
- Loại (b) "chưa liệt kê hết", soát lần 3 ghi "không bắt sửa" → không sửa ở việc này, ghi Phát hiện: cancel_order (huỷ đơn giao cần quản lý / chủ quán),
  sua_khach (mở /reports thẻ Gói), manage_settings (ô "Mẫu khách mới" lưu ngay khi chọn), nd_* (bốn ô cùng một mô tả), view_reports (ghi đối soát).
- Soát lần 3 rà đủ 26 ô với 19 khoá `checkPermission` + 27 `hasPermission` ở màn và chỉ nêu các ô trên (loại a / b) cùng nghi ngờ manage_products
  (hai nghĩa — ghi Phát hiện). Lượt này máy KHÔNG rà lại độc lập 22 ô còn lại — ghi ở CHƯA KIỂM.

Sự cố vòng 4: (1) V5c ban đầu đếm câu của MauVoucher trong cây thẻ Điểm & quà → 0 câu: bộ dựng tối giản KHÔNG vẽ thành phần con (MauVoucher, TichDiem)
→ tách V9 dựng riêng MauVoucher.jsx. (2) T3b đỏ vì Settings.jsx thêm 2 chỗ `manage_settings` (dòng chữ mới) → sửa đúng số chốt 3 → 5 (danh sách
trắng của chính bài này, vẫn so BẰNG — LUAT §6.7). (3) `dot_bien.py --cay-goc … --het` in tối đa 60 dòng; trên gốc đúng 60 dòng ✗ nên dòng TỔNG bị cắt
→ lấy TỔNG bằng `node cong_cu/thu_QUYENRA1.js --goc <bản sao gốc 3848f804^ trong nháp>`: 12 đạt · 60 hỏng (khớp 60 dòng ✗).

Kiểm sau vòng 4: npm test PASS 175 · FAIL 0 · CẢNH BÁO 1 · `--day-du` (chạy một mình) PASS 179 · FAIL 0 · CẢNH BÁO 1 · thu_QUYENRA1 76 đạt · 0 hỏng
(trước vòng 4: 68 · 8; trên gốc 12 · 60) · đột biến 51/51 bị bắt (đối chứng xanh, a8 ĐẠT).
Tên đột biến thêm ở vòng 4 (cổng A17): VS-MO-TA-HANG · VS-MO-TA-LECH · VS-MO-TA-NAP · VS-MO-TA-KM · BV-COT-LOI · BV-MAU-LOI · BV-LUU-LOI.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật (`/soat-bao-mat`, subagent general-purpose chỉ đọc, 06.12.2026) — chép nguyên văn

Mốc `3848f804^` → HEAD. Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm).

# Không có lỗ hổng

Mình không tìm thấy lỗ hổng bảo mật nào do nhánh `viec/QUYEN-RA-1` thêm vào (mốc `3848f804^` → HEAD). Không có phát hiện nào đạt ngưỡng tin cậy ≥ 7/10.

## Đã đọc
- Toàn bộ diff máy chủ (`bxcrto3zz.txt`): `server/kho/duong.js`, `server/kho/duongThe.js`, `server/nang_cap/069_tach_quyen.js`, `server/routes/{customers-v2,loyalty,packages,products,settings,users}.js`, `server/utils/danhSachQuyen.js`. Theo `git diff --stat`, chỉ có các tệp máy chủ này đổi.
- `server/middleware/auth.js:101-125`: `checkPermission`. Vai 'owner' luôn qua (dòng 107). Vai khác cần dòng `pos_permissions` có `allowed` bằng 1; không có dòng thì bị chặn 403 (dòng 118).
- `server/database.js:70-79`: bảng `pos_permissions` có `UNIQUE(role, permission)`.
- `server/database.js:1050-1113`: hạt giống quyền. Hạt giống không có `manage_settings`, `sua_khach` hay `sua_mon_gia`.
- `server/routes/users.js:169-248`: GET và PUT `/permissions`.
- `server/routes/loyalty.js:118-153`: GET và PUT `/tich-diem`.
- grep `manage_settings|manage_users|sua_khach|sua_mon_gia|pos_permissions` trên toàn `server/`.
- Diff `client/src`: không có `dangerouslySetInnerHTML`, `innerHTML`, `eval` hay `fetch(` mới. `App.jsx`, `QuanLy/menu.js` và `Kho/index.jsx` chỉ gác ở màn quầy, nên theo tiền lệ 8 không tính là lỗ hổng.

## Trả lời 4 điểm cần soát

**(1) Bước 069 không cấp quyền rộng hơn cũ.**
- Câu lệnh ở `069_tach_quyen.js:17-18` là `INSERT OR IGNORE … SELECT role, ?, allowed, ? FROM pos_permissions WHERE permission = ?`. Nó chép đúng giá trị `allowed` của từng vai. Vai không có dòng quyền cũ thì không sinh dòng mới, và vẫn bị cấm như trước.
- Kho đã có sẵn dòng khoá mới: nhờ khoá `UNIQUE(role, permission)`, lệnh IGNORE giữ nguyên dòng đó. Dòng như vậy chỉ có thể do chủ quán tạo qua PUT `/permissions/:role` (chỉ chủ quán ghi được, `users.js:211`), hoặc do lần chạy trước của chính bước 069. Cả hai trường hợp đều là lựa chọn hợp lệ, không phải leo thang quyền.
- Chạy lại bước 069 không đè giá trị và không sinh dòng trùng.

**(2) Không đường nào mất cổng hay bị nới quyền ngoài phần chủ quán đã duyệt.**
- Mọi chỗ đổi trong `customers-v2.js` (3 chỗ), `packages.js` (3), `products.js` (14), `kho/duong.js:178` và `kho/duongThe.js:50` đều đổi 1-đổi-1 sang khoá mới. Khoá mới có giá trị chép từ khoá cũ, nên ai được làm gì vẫn như trước.
- GET `/loyalty/tich-diem` chuyển sang `manage_promotions`, đúng như chủ quán đã duyệt. Đường này chỉ trả `id`, tên và cờ `tich_diem` (`loyalty.js:130-132`): không có giá, không có giá vốn.
- POST/DELETE `/settings/logo` thêm `checkPermission('manage_settings')` trước `upload.single`, nên cổng chỉ hẹp lại. Phép kiểm vai owner/manager cũ trong thân hàm vẫn còn.
- Các đường khác dùng `manage_settings` hay `manage_users` (`customers.js:445`, `product-groups.js:44`, `signup-codes.js`, `man-khach.js`, `quang-cao.js`, `am-thanh.js`, `users.js`) không đổi.

**(3) `users.js` không lộ thêm và không cho sửa thêm gì.**
- GET `/permissions` vẫn cần `manage_permissions`. Thứ thêm vào chỉ là chữ tĩnh lấy từ `danhSachQuyen.js` (`ten`, `mo_ta`, `nhom`), không có dữ liệu bí mật.
- PUT `/permissions/:role` không đổi, và vẫn chỉ chủ quán ghi được (`users.js:211`).

**(4) Không lộ dữ liệu khách hay giá vốn.** Các đường đổi khoá giữ nguyên thân xử lý. Chỉ có tên quyền trong middleware đổi.

## Ghi chú, không phải lỗ hổng
Một số chú thích còn ghi tên quyền cũ dù code đã đổi sang `sua_mon_gia`: `server/kho/mon.js:8` và `:245`, `server/kho/cachPha.js:4` vẫn ghi "manage_settings". Đây là chú thích lệch, khuôn K1. Không ảnh hưởng bảo mật.

(Hết nguyên văn. Ghi chú của người soát về chú thích lệch → `## Phát hiện` mục P2; `kho/mon.js`, `kho/cachPha.js` ngoài Phạm vi nên không sửa.)

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục

```
VIỆC:        QUYEN-RA-1 — Ra quyền theo yêu cầu chủ quán: một nguồn danh sách quyền, bảng "Ai được làm gì" tiếng Việt, tách quyền hai nghĩa, nút khớp máy chủ
ĐÃ SỬA:      server/utils/danhSachQuyen.js (MỚI, 26 ô · 9 nhóm · dòng "chỉ chủ quán") — một nguồn quyền;
             server/nang_cap/069_tach_quyen.js:17 (MỚI) — INSERT OR IGNORE chép giá trị manage_users → sua_khach, manage_settings → sua_mon_gia theo TỪNG vai;
             server/routes/users.js:169 — GET /permissions dựng từ danh sách (tên, mô tả, nhóm);
             customers-v2.js × 3, packages.js × 3 → sua_khach; products.js × 14, kho/duong.js:178, kho/duongThe.js:50 → sua_mon_gia (22 chỗ, 1-đổi-1);
             loyalty.js:126 GET /tich-diem → manage_promotions (Q5); settings.js:245, :299 POST/DELETE /logo + checkPermission('manage_settings') (khoá logo);
             client: Settings.jsx (bảng 9 nhóm, tên vai tiếng Việt, dòng chữ "cần thêm quyền Cài đặt quán"), App.jsx:71,92 (CanQuyen nhiều khoá, /reports),
             QuanLy/menu.js, CaiDat/theCaiDat.js, NhomGiaBan.jsx:21, MauVoucher.jsx, GiaoHang.jsx, AppKhachHang.jsx, Customers.jsx, Orders.jsx,
             Kho/DanhSachMon, DinhMuc, SanPham, ToppingMon, index.jsx — nút gác đúng khoá máy chủ; client/dist build lại (index-Bhl1ATsk.js).
BÀI THỬ:     cong_cu/thu_QUYENRA1.js (MỚI, 76 ca) trên gốc 3848f804^ → ĐỎ: 12 đạt · 60 hỏng; sau vá → XANH 76 · 0. 16 bài cũ sửa theo hành vi chủ quán duyệt,
             mỗi bài đỏ trên gốc (bang_chung_do.txt, 17 dòng SỐ CA). viec/QUYEN-RA-1/a8.js (A8: 320 đường × 3 vai × 5 cấu hình, GỐC so MỚI) ĐẠT, đối chứng GỐC–GỐC ĐẠT.
             Đột biến: python3 viec/QUYEN-RA-1/dot_bien.py → 51/51 bị bắt · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh).
             npm test PASS 175 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js:196); --day-du (chạy một mình) PASS 179 · FAIL 0 · CẢNH BÁO 1.
ĐÃ RÀ K4:    grep "checkPermission('sua_khach')\|checkPermission('sua_mon_gia')\|canQuyen('sua_mon_gia')" server → 22 chỗ (6 + 16), khoá bằng T2c/T2d so BẰNG;
             grep "manage_settings" trong products.js, kho/duong.js, kho/duongThe.js, customers-v2.js, packages.js → 1 chỗ, là chú thích (kho/duong.js:177), không còn cổng;
             mọi ô mô tả (26) đối chiếu ở bảng vòng sửa 4; khoá màn (hasPermission) quét bằng T3a/T3b.
CHƯA KIỂM:   (1) bảng quyền THẬT trên Turso — máy chỉ chạy kho SQLite tạm; giá trị view_customer_balance thật chưa biết (P1).
             (2) thử tay trên điện thoại: chữ hiện, title, bảng 9 nhóm (ke_hoach §9) — chủ quán làm.
             (3) a8 phủ 320/337 đường của bảng A1 — 17 đường nd_* / đăng nhập không chạy (cần khoá API / PIN), chỉ đọc tay.
             (4) 22 mô tả ô còn lại chỉ người soát lần 3 rà; máy không rà độc lập lại lượt này.
             (5) số bước 069 có trùng nhánh khác đang mở hay không — máy chỉ thấy nhánh này.
             (6) bộ dựng màn tối giản không vẽ thành phần con: màn chỉ kiểm qua thành phần dựng riêng (V9 MauVoucher); TichDiem không dựng riêng.
GIT:         b62a220c QUYEN-RA-1: soat bao mat DAT, bao cao 7 muc, bai hoc; dot_bien.py luon in dong TONG
             6f861011 QUYEN-RA-1 vong sua 4: bang chung … SOAT LAN CUOI: chat soat thay   (lúc kiểm cổng — mục ## Cổng)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 5 · BỎ 3 — chi tiết ở ## Bài học
```

### Đếm nghiệm thu (đủ 10 mục, không lấy mẫu)
- A1 — ĐẠT: `ke_hoach.md` §12 sinh bằng `python3 viec/QUYEN-RA-1/ra_quyen.py --ghi` (337 đường, 194 có chặn, 0 dòng chưa đọc tay); chủ quán duyệt "Bảng rà A1: ĐẠT" (mục Duyệt kế hoạch).
- A2 — ĐẠT: `server/utils/danhSachQuyen.js`; ca T1a–T1i, T1j–T1o, G1a, G1b, G1d, V1a–V1d, V3c.
- A3 — ĐẠT: ca T1d (5 ô có mặt), G1f (giá trị đang lưu đọc đúng).
- A4 — ĐẠT: ca T1e, G1c (view_all_orders, import_data, view_customer_balance không còn ô); dòng CSDL giữ (G3e); Q2 (b) bỏ ô.
- A5 — ĐẠT: ca G2a, G2b, G3a–G3e (069 chép đúng giá trị, chạy lại không đè, vai không dòng cũ không sinh dòng), G5a–G5d, T2c–T2e; đột biến BV-/VS- tương ứng.
- A6 — ĐẠT: ca T3a–T3j, V2a–V2b, V3a–V3d, V4, V5a–V5c, V6a–V6b, V7, V8a–V8d, V9; a8 ĐẠT.
- A7 — ĐẠT: ca T2a (mọi khoá máy chủ có trong danh sách), T2b (mọi ô có chỗ máy chủ kiểm), T3a; đột biến VS-DS-THIEU-QUYEN (bỏ một quyền khỏi danh sách) và VS-DS-O-CHET (thêm ô chết) bị BẮT.
- A8 — ĐẠT: `viec/QUYEN-RA-1/a8.js` GỐC so MỚI 320 đường × 3 vai × 5 cấu hình, 0 khác ngoài 9 ô chủ quán duyệt (Q5 / logo); đối chứng GỐC–GỐC ĐẠT; đột biến chạy cả a8.
- A9 — ĐẠT: đề xuất câu luật ở `ke_hoach.md` §8 (dòng A9), nhắc lại ở `## Phát hiện` P8.
- A10 — máy ĐẠT phần máy: npm test, build dist, --day-du, /ra-soat (3 lần + vòng 4 chat soát thay), /soat-bao-mat ĐẠT; cong.js chay — ở dòng cuối file.
  Phần thử tay của chủ quán (điện thoại, tài khoản quản lý) CHƯA làm — ở CHƯA KIỂM (2).

## Bài học

Sự cố của việc (gom từ trang_thai các vòng + nhật ký người gác `.tu_chay_nhat_ky.jsonl`: 39 lệnh bị chặn, nhiều nhất B-PHANTICH 15 — nối lệnh / for / xargs,
B-CHUONGTRINH 7, B-BIMAT-CHU 7 — chạy bài có cụm bí mật khi chưa commit, B-CD-VITRI 3):

**KHOÁ**
1. `dot_bien.py --cay-goc … --het` cắt 60 dòng làm MẤT dòng TỔNG (vòng 4: gốc có đúng 60 dòng ✗) → đã sửa trong Phạm vi: dòng TỔNG luôn in riêng sau phần cắt.
   Ca đỏ: trên bản trước sửa, `--cay-goc 3848f804^ --bai cong_cu/thu_QUYENRA1.js --het | tail -2` không có "TỔNG"; sau sửa in "TỔNG: 12 đạt · 60 hỏng".
   Đề xuất ngoài Phạm vi: đưa cùng sửa vào khuôn `dot_bien.py` dùng chung của `tu_chay/` (nếu có bản mẫu) — chat soát duyệt.
2. Mô tả ô quyền lệch với màn (soát lần 2 và 3 bắt 7 mô tả sai) → đã khoá bằng T1j–T1o (mỗi mô tả nhắc đúng việc / điều kiện). Đề xuất (việc sau, ngoài
   Phạm vi khung): một phép trong `kiem_tra_truoc_khi_giao.js` tự đối chiếu "màn gác khoá X" (CHO_MAN của thu_QUYENRA1) với mo_ta của X, và phép cấm tên
   hạng thẻ viết cứng trong `server/utils/` (CLAUDE.md §5.6). Ca đỏ: mô tả `cap_hang` bản trước vòng 4 (soát lần 3 bắt: sai việc + tên hạng viết cứng).

**NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md`, máy không sửa — chat ghi sổ)
1. K4 · Sửa MỘT mô tả / MỘT số dòng trong khối → rà MỌI mô tả / mọi số dòng cùng khối. Đã gây: vòng 2 sửa manage_settings, soát lần 3 bắt thêm 4 mô tả
   (cap_hang, sua_mon_gia, topup_balance, manage_promotions); chú thích settings.js trích số dòng cứng.
2. K1 · Rà nút theo NÚT trên màn, không theo ĐƯỜNG máy chủ: một màn nhiều thẻ / cột gọi nhiều đường (NhomGiaBan: giá → sua_mon_gia, cột "Voucher KH mới"
   → PUT /settings manage_settings). Nút bị khoá vì quyền khác phải có CHỮ HIỆN (điện thoại không hiện title).
3. K3 · Bộ dựng màn tối giản KHÔNG vẽ thành phần con — ca đếm chữ trong con ra 0 vẫn "đạt" nếu chỉ so ≥; dựng riêng thành phần con (V9).
   Chú thích có `/*` trong JSX làm `boChuThich` nuốt mã phía sau → bài đỏ oan (K2).
4. K3 · Ca thời gian (thu_VOUCHER2 A4) đỏ khi chạy song song đợt nặng → `--day-du` chạy MỘT MÌNH trước khi viết "xanh".

**BỎ**
1. Biến `moTa` trùng tên trong bài — lỗi gõ một lần, bài sập ngay nên không thể lọt.
2. `doc_tay.json` không có xuống dòng cuối — chỉ ảnh hưởng script sửa một lần.
3. VS-USERS-GET nhắm nhầm đường (SỐNG) → đã thay; khuôn "đột biến SỐNG thì xem lại đích" đã có ở K3.

Dọn (11.3): không đề xuất xoá lời dặn nào — chưa có phép máy mới thay lời dặn trong việc này.

Stop hook trong phiên chỉ đòi commit + push thay đổi chưa commit (đã làm); không đòi git config / amend / rebase.

## Cổng (bước 11.4) — 06.12.2026

GIT (git log --oneline -2 lúc kiểm):
  b62a220c QUYEN-RA-1: soat bao mat DAT, bao cao 7 muc, bai hoc; dot_bien.py luon in dong TONG
  6f861011 QUYEN-RA-1 vong sua 4: bang chung (SO CA 76, do tren goc 12/60, truoc vong 4 68/8, dot bien 51/51), trang_thai + SOAT LAN CUOI: chat soat thay

`node tu_chay/cong.js chay . 3848f804^ HEAD viec/QUYEN-RA-1` đứng ở HEAD b62a220c, cây sạch (lần 2):
✓ CỔNG CHẠY ĐẠT
  kèm ba dòng CẢNH BÁO A16 (không đỏ): thu_BH2 gốc 99 ≠ head 100 ca · thu_KHO3a gốc 138 ≠ head 146 · thu_QUYENRA1 gốc 72 ≠ head 76 — bài thêm ca
  mới mà gốc dừng / thiếu nhánh; SỐ CA ghi theo head đúng luật (bang_chung_do.txt).

Lần 1 (cùng HEAD) ĐỎ 1 lý do, NGUYÊN dòng:
  ✗ bài chạy thật cong_cu/thu_gia_lap.js xanh (80.4 s)  → ✗ data/ không đổi (pos_thu.db:1796560793419.034)  — pos_thu.db:1796561345360.522
  ✗ CỔNG ĐỎ (CHẠY) — 1 lý do
  Truy nguyên (K2): `data/pos_thu.db` đổi lúc 12:39:53 và 12:49:05 — đúng hai lần máy KẾT THÚC LƯỢT khi cổng đang chạy nền; Stop hook
  `.claude/hooks/kiem_truoc_khi_dung.cjs:15` chạy `kiem_tra_truoc_khi_giao.js` song song với cổng → kho thử đổi giữa lúc thu_gia_lap canh A2.
  `node cong_cu/thu_gia_lap.js` chạy riêng: 179 đạt · 0 hỏng. Lần 2 máy giữ lượt mở (`tail --pid`) tới khi cổng xong → ĐẠT. Không do mã của việc.

Cổng tĩnh `node tu_chay/cong.js tinh . 3848f804^ HEAD viec/QUYEN-RA-1` sau lần 2:
  ✗ [A7] viec/QUYEN-RA-1/phieu.md / viec/QUYEN-RA-1/bien_ban_soat.json đổi ở commit 51e7090 "QUYEN-RA-1: chu quan duyet ke hoach Q1-Q6 + khoa logo hoa don (chat ban 47), Pham vi them 7 file" — chỉ commit "PHIEU: QUYEN-RA-1" của chủ quán được sửa phiếu
  ✗ [A19] … thiếu dòng "HEAD ĐÃ KIỂM: <SHA>" (ghi ngay dưới)
  → A7 chờ chủ quán / chat (mục ## Câu hỏi); A20 đã xanh (SOÁT BẢO MẬT: ĐẠT).

Bài học thêm (NGUYÊN TẮC 5, đề xuất KHUON_LOI K3 / K7): cổng `chay` chạy nền > 10 phút — KHÔNG kết thúc lượt khi nó chưa xong: Stop hook chạy bộ kiểm
song song, làm bài canh `data/` đỏ oan. Giữ lượt bằng `tail --pid=<pid> -f /dev/null` (người gác cho qua). Đề xuất KHOÁ (ngoài Phạm vi, chat duyệt):
Stop hook bỏ qua khi có tiến trình `tu_chay/cong.js chay` đang chạy.

HEAD ĐÃ KIỂM: b62a220c

## Chat gỡ ghép main (07.12.2026 07:40 — chat POS bàn 47)
Phiên máy mới mở từ bản chụp cũ (3848f80) không chuyển được nhánh (người gác chặn) → chat tự gỡ 6 tệp + dist trên 493c64ff:
- DinhMuc.jsx / SanPham.jsx: theo khuôn main XOA-MON-1 — màn KHÔNG tự gọi useAuth; `hasPermission` truyền từ Kho/index.jsx (thêm cho DinhMuc). duocSua = hasPermission('sua_mon_gia');
  giữ cả nút Xoá món của main (duocXoa = manage_settings) + ToppingMon/ThanhLuu gác duocSua của việc.
- Settings.jsx: giữ cả cổng "Chỉ chủ quán sửa" của việc và anNut/anSua của main; ô chọn vai theo vaiTroChonDuoc của main (BAO-MAT-POS-3, chặt hơn L14) với nhãn TEN_VAI.
- products.js: xoá nhóm = sua_mon_gia (kế hoạch đã duyệt) + chú thích XOA-MON-1 (kem_mon). POST /:id/xoa · /:id/khoi-phuc GIỮ manage_settings như main.
- settings.js: POST /logo = authenticate + checkPermission('manage_settings') (việc) + nhanLogo (main). Trên main cửa này KHÔNG có cổng quyền — bản ghép vá luôn.
- thu_GONMENU1.js: B5c bản của việc, B5d/B5e bản main (XOA-MON-1).
- thu_QUYENRA1.js (bài của việc): T3j + đột biến VS-SAN-PHAM đổi theo `hasPermission(...)`; V7 truyền hasPermission; V3d theo luật main (quản lý thêm mới chỉ Nhân viên);
  T3b SanPham chốt thêm manage_settings:1 (nút Xoá món); T2e ngoại lệ ĐÚNG một dòng `viecMon` (xoá món); boChuThich không coi `image/*` là mở chú thích (K2: `{/* */}` của main nuốt dòng 127).
- Máy chat: QUYENRA1 76/76 · GONMENU1 79/79 · XOAMON1 79/79 · KHOMON1 121/121 · BAOMATPOS3 42/42 · KHODONVI2 hết đỏ B3h (máy chat thiếu xlsx — cổng GitHub chạy đủ).
- Phát hiện: xoá NHÓM kèm món (kem_mon) cần sua_mon_gia, xoá MỘT món cần manage_settings — hôm nay hai quyền bằng nhau (069 chép), nhưng nếu chủ quán tách thì lệch → hỏi chủ quán.


## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 872e600e không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 77bedcec

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 872e600e không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: f6fce96a

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 872e600e không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: d402cbfe

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 2706a628 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 703ccac9

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main d9f39df2 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: d3aa1c2a

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main d9f39df2 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 07c39a22
