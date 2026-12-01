# GON-MENU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: `viec/GON-MENU-1`; cây sạch (không dòng nào ngoài `??`); `git fetch origin viec/GON-MENU-1` được.
- HEAD `34fad97` · FETCH_HEAD `34fad97` — bằng nhau, không kéo. Kho báo nông (`--is-shallow-repository` = true) → đã `git fetch -q --unshallow origin viec/GON-MENU-1`
  (chỉ tải thêm lịch sử), giờ `false`.
- `git log --oneline -3`:
  ```
  34fad97 Ghep main (#120 HAO-HUT-1) vao viec/GON-MENU-1 truoc khi may chay — chat ban 43
  7e14544 Merge pull request #120 from pos-tuquyduong/viec/HAO-HUT-1
  31f94bf PHIEU: GON-MENU-1 — them B6 (nut Xep theo ban chay 30 ngay cho nhom), Pham vi them DanhSachMon / products.js cho B5 B6 — chat ban 43
  ```
- Có commit `PHIEU: GON-MENU-1` (4833cb3, 84f28a9, 31f94bf).

## Đọc phiếu — hai chỗ phiếu tự mâu thuẫn, cách đọc đã chọn
- Dòng `## Cấm` còn ghi "KHÔNG đụng server/**" và "KHÔNG sửa màn Món & công thức", nhưng B5 / B6 và `## Phạm vi` (commit 31f94bf "Phạm vi thêm DanhSachMon /
  products.js cho B5 B6") bắt buộc sửa `server/routes/products.js` + `Kho/DanhSachMon.jsx`. Đọc: Phạm vi + B5/B6 là bản MỚI hơn → chỉ chạm đúng hai file đó
  ở máy chủ / màn Món; KHÔNG chạm file khác trong `server/`, KHÔNG chạm `SanPham.jsx` / `NguyenLieu.jsx` / `DinhMuc.jsx`.
- B5 nói "nhóm Topping không vẽ nút xoá / đổi tên / tắt công tắc" ở "Nhóm & giá bán", mà máy chủ `GET /products/nhom` chưa trả cờ `co_dinh`
  (chỉ `GET /kho/san-pham` có, `duLieu.js:68`). Thêm cờ này vào `GET /products/nhom` (cùng `MA_NHOM_CO_DINH`) — một dòng, trong Phạm vi.

## Ghi chú giữa phiên
- Agent phụ (chỉ đọc) soát kế hoạch trước khi làm: đã nhận ba góp ý — (1) bỏ hook `useNhomKhachMoi`, dùng hàm thuần `taiNhomKhachMoi` / `luuNhomKhachMoi` / `doiThanhVien`, Settings
  giữ state `products` / `signupGroupMembers` / `getUniqueId` / `saving` cho thẻ signup; (2) liệt kê thêm bài cũ sẽ vỡ (GIAODIEN1 D1–D5, KHOIN1 B2, TOPPING2 T53, KHOGON1 E2a, GIAODIEN2, BH2);
  (3) tab Thiết lập của Kho chỉ hiện cho chủ / quản lý — người vai trò khác nhưng có `manage_settings` mất lối (phiếu B1 đã chốt "chỉ chủ quán / quản lý thấy như KHO-MON-1").
- Người gác chặn: `[B-PHANTICH]` nhiều lần (lệnh ghép `&&` / heredoc python / vòng for — viết lại thành lệnh đơn, python đặt trong file nháp), `[B-BIMAT-CHU]` mỗi khi chạy file bài thử có
  cụm bí mật chưa nằm trong commit → commit trước rồi chạy, `[GIT-ADD]` (git add thư mục `client/dist` — thêm từng file), `[SED-I]`, `[B-CHUONGTRINH]` (for), `[CC-LA]` (ScheduleWakeup).
- Stop hook đòi sửa: `npm test` đỏ 9 bài cũ → sửa theo hành vi chủ quán đã duyệt (xem "Bài thử cũ" dưới), không nới phép nào (K8). `thu_gia_lap.js` đỏ một lần ("data/ không đổi" — đổi giờ
  `pos_thu.db`) khi chạy CHỒNG với việc khác → chạy lại MỘT MÌNH: PASS 148 · FAIL 0, không lặp lại.
- Ảnh chụp lộ hai lỗi mình tự làm: (a) từ khoá tìm "topping toi da" chứa chữ "pin" → gõ "pin" ra thêm "Nhóm & giá bán" (bài cũ thu_GIAODIEN2 A2a bắt — đổi thành "so phan toi da");
  (b) "In phiếu kho" hiện hai lần ở Cài đặt kho (tiêu đề của mình + tiêu đề sẵn có của InPhieu) → bỏ tiêu đề của mình, sửa B2a / KHOIN1 B2 / đột biến theo.
- `client/src/pages/CaiDat/NhomGiaBan.jsx` giữ NGUYÊN câu "Giá sửa ở Kho › Sản phẩm; ở đây chỉnh nhóm đặc biệt…" (luật không đổi chữ) — khi sang Kho câu này tự trỏ vào chính nó. Xem Phát hiện.

## Bước 4 — bài thử đỏ trước
- `cong_cu/thu_GONMENU1.js` viết trước, commit rồi chạy trên code chưa vá: **9 đạt · 45 hỏng** lần đầu; bản HIỆN TẠI trên cây gốc `34fad97` (như cổng A11 — `bang_chung_do.txt`): **10 đạt · 48 hỏng**;
  trên code đã vá **77 ca, 77 đạt**. 10 ca xanh trên gốc là ca "phải KHÔNG đổi" / nền (K5) — ghi từng ca trong `bang_chung_do.txt`.
- Bài cũ phải đổi vì hành vi chủ quán đã duyệt (LUẬT §6.8 — bản MỚI đỏ trên gốc, xanh trên code mới; KHÔNG vào `## Bài thử cũ sửa`): BH2 (F6 F7), GIAODIEN1 (D1–D5), GIAODIEN2 (BANG, A1b–d, A2h, B2),
  GIAODIEN4 (E1a–b), KHO2b (G1), KHOGON1 (E2a), KHOMON1 (D1a D1b), KHOIN1 (B2), TOPPING2 (T53). Số ca ở `bang_chung_do.txt` (dòng `SỐ CA`).

## Bảng "chỗ vá → đột biến" (`python3 viec/GON-MENU-1/dot_bien.py` — 56 đột biến, đối chứng XANH 77 · 0, BẮT 56 · SỐNG 0 · HỎNG 0 · LẠC 0; bảng dưới là bản vòng 0, bốn đột biến vòng sửa 1–2 ở ngay dưới bảng)
| Chỗ vá | Đột biến |
|---|---|
| A1/A3 bỏ khối "Món & giá", Gói nạp tiền cuối "Khách & thẻ" — `menu.js` NHOM_QUAN_LY | BV-TRA-KHOI-MON-GIA · VS-GOI-NAP-DAU-KHOI |
| A4 `LOI_TAT` + `timMuc` (nhóm phụ chỉ khi có chuỗi tìm, lọc quyền, lối mới) | VS-LOI-TAT-HIEN-O-LUOI · VS-TIM-LOI-CU · VS-TIM-GIA-BAN-LOI-CU · VS-TIM-KHONG-QUYEN · VS-TIM-BO-TU-KHOA-CU · VS-TIM-MON-MAT · VS-LOI-TAT-KHACH-MAT |
| B3 `duongMoiCuaThe` / App.jsx `CaiDat` / Kho `?muc=` | BV-DONG-THE-CU · VS-CHUYEN-NHAM-THE-KHAC · BV-KHONG-CHUYEN-ROUTE · VS-KHO-BO-MUC · VS-KHO-MUC-KHONG-QUYEN |
| B1 tab "Nhóm & giá bán" (vị trí, quyền, vẽ NhomGiaBan, Settings hết bản cũ, thẻ signup còn nguyên) | VS-TAB-SAI-CHO · VS-NHOM-GIA-KHONG-QUYEN · BV-KHO-KHONG-VE-NHOM-GIA · VS-SETTINGS-CON-BANG-GIA · VS-SIGNUP-MAT-DS |
| B2 In phiếu kho ở Cài đặt kho (quyền, vị trí cuối) | VS-IN-PHIEU-KHONG-QUYEN · VS-IN-PHIEU-LEN-DAU |
| B4 thứ tự TAB_CHINH | VS-TAB-CHINH-CU |
| nhóm khách mới dùng chung (`nhomKhachMoi.js`) | VS-KHACH-MOI-CHEP-O-SETTINGS · VS-KHACH-MOI-TACH-KHOA · VS-KHACH-MOI-CONG-DON |
| B5 máy chủ `co_dinh` · `soMonNhom` · nút Xoá nhóm · chữ "nhóm cố định" · NhomMon | VS-CO-DINH-THIEU · VS-SO-MON-NHOM-BO-AN · VS-XOA-BO-DIEU-KIEN-RONG · VS-XOA-TRUNG-DEM-AN · VS-CO-DINH-CHU-MAT · VS-NHOM-MON-CO-CONG-TAC · VS-NHOM-MON-CO-THUNG-RAC · VS-XOA-KHONG-HOI |
| B6 máy chủ `GET /nhom/ban-chay` (đơn huỷ / hoàn, cửa sổ 30 ngày, món ẩn, nhóm 0 phần, quyền, chỉ đọc) | BV-DUONG-BAN-CHAY · VS-DEM-TINH-DON-HUY · VS-DEM-TINH-DON-HOAN · VS-DEM-BO-TRANG-THAI · VS-NGAY-30-CHAN · VS-NGAY-28-CHAN · VS-BAN-CHAY-BO-MON-AN · VS-DEM-BO-NHOM-0 · VS-DEM-KHONG-QUYEN · VS-DEM-GHI-THU-TU |
| B6 `xepBanChay` + màn (nút, số phần, một PUT) | VS-XEP-TOPPING-KHONG-CUOI · VS-XEP-TOPPING-THEO-SO · VS-XEP-0-PHAN-DAO · VS-XEP-SAP-TANG · VS-XEP-HOA-DAO · VS-XEP-0-LEN-TRUOC · VS-XEP-NHIEU-PUT · VS-NUT-NGOAI-SAP · VS-KHONG-HIEN-SO-PHAN |
- Đột biến ĐÃ BỎ vì TƯƠNG ĐƯƠNG: `VS-XEP-DEM-CHUOI` (bỏ `Number()` trong `xepBanChay`) — phép trừ `so(b) - so(a)` và `so(g) > 0` tự ép chuỗi số về số nên hành vi y hệt.
- Đột biến SỐNG lúc đầu đã sửa: `VS-DEM-GHI-THU-TU` (cộng 1000 cho mọi nhóm không đổi thứ tự → đổi thành đảo dấu); `VS-XOA-BO-DIEU-KIEN-RONG` HỎNG (khớp 2 chỗ) → neo thêm `onClick`.
