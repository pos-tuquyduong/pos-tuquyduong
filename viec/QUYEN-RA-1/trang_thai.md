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

## Phát hiện
Ở `ke_hoach.md` mục 8 (gồm đề xuất luật A9).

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
