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

## Bước 8 — soát độc lập (/ra-soat): 3 lượt
**Lần 1 — KHÔNG ĐẠT** (agent độc lập, chép tóm lược; lỗi nặng chép nguyên):
- LỖI NẶNG `client/src/pages/Settings.jsx:5 / :571 / :579` — mình gỡ `api` khỏi import vì NhomMon dời đi, nhưng `loadUuDaiChung` / `saveUuDaiChung` (thẻ Hạng thành viên) còn dùng `api` → `ReferenceError`
  → mở Quản lý › Hạng thành viên báo lỗi, nút Lưu cách dùng mã giảm luôn lỗi. Vite build VẪN xanh; bộ kiểm cũ và ảnh chụp không bắt được. Khuôn K4 (gỡ import dùng chung không grep mọi chỗ dùng — lệnh
  `grep … | head -3` của mình chỉ hiện dòng import nên tưởng hết chỗ dùng) + K3. → Vòng sửa 1: ca thử ĐỎ trước (B7a ESLint no-undef trên 10 file client chạm — đỏ đúng `Settings.jsx:571 / :579`), thêm lại import,
  đột biến VS-SETTINGS-MAT-IMPORT-API.
- Vừa: nhân viên không quyền nào bấm "Quản lý" → màn trống + chữ `Không có mục nào khớp ""` (K5) → câu "Tài khoản này chưa có mục nào ở đây…" (ca B7b, đột biến VS-QUAN-LY-TRONG-CAU-CU).
- Nhẹ: chú thích "6 nhóm" → 5; số phần hiện trước khi PUT xong (B6t, VS-SO-PHAN-TRUOC-LUU); thiếu ca "quầy thấy tab theo thứ tự mới" (B6s — xanh ngay: luồng vốn đúng).
**Lần 2 — ĐẠT** (agent độc lập; xác nhận 5 sửa của vòng 1 có thật; không lỗi chặn). Lỗi nhẹ:
- `menu.js:78` `Object.hasOwn` — API trình duyệt mới (Safari < 15.4 / Chrome < 93 ném TypeError) trong khi `CaiDat` bọc MỌI trang /settings; kho này vốn đã cấm (ca R8 của thu_GIAODIEN4 chỉ canh AnhMon).
  → Vòng sửa 2: ca thử ĐỎ trước (B3f — đỏ đúng `pages/QuanLy/menu.js`), đổi sang `Object.prototype.hasOwnProperty.call`, đột biến VS-HASOWN-MOI.
- số liệu cũ trong hồ sơ (72 ca / 52 đột biến / 9·45) → cập nhật (77 · 56 · 10·48). Tên ca bài cũ còn "6 nhóm" → đổi sang 5 (thu_GIAODIEN2, thu_BH2; số ca không đổi).
- Tổng: 2 vòng sửa (≤ 3). Không cần lần soát thứ ba — lần 2 ĐẠT, lỗi còn lại đã sửa + có ca đỏ + đột biến; vòng sửa 2 chạy lại ĐỦ: thu_GONMENU1 77/0, 56 đột biến BẮT 56, `npm test -- --day-du` PASS 148 · FAIL 0, cổng ĐẠT.
- Đột biến thêm sau soát: VS-SETTINGS-MAT-IMPORT-API · VS-QUAN-LY-TRONG-CAU-CU · VS-SO-PHAN-TRUOC-LUU · VS-HASOWN-MOI (bảng gốc ở trên là bản vòng 0).

## Phát hiện (không sửa — ngoài việc, hoặc cần chủ quán quyết)
1. `NhomGiaBan.jsx` giữ NGUYÊN câu "Giá sửa ở Kho › Sản phẩm; ở đây chỉnh nhóm đặc biệt và món tặng khách mới." (phiếu cấm đổi chữ) — nay đứng NGAY TRONG Kho nên tự trỏ vào chính nó, và tab "Sản phẩm" giờ tên "Món & công thức".
   Đề xuất: đổi thành "Giá từng món sửa ở Món & công thức; ở đây chỉnh nhóm, giá hàng loạt, nhóm đặc biệt và món tặng khách mới." (cần chủ quán gật vì đổi chữ).
2. `Settings.jsx` `firstVisibleTab`: mặc định cũ là thẻ Giá bán; nay chủ quán vào `/settings` trần (không `?the=`) rơi vào "Gói sản phẩm (tạm ngưng)". Không có lối nào trong client trỏ tới `/settings` trần (đã grep) — chỉ dính dấu trang gõ tay.
3. Tab Thiết lập của Kho chỉ chủ quán / quản lý (phiếu B1 chốt như KHO-MON-1). Người vai trò khác nhưng có `manage_settings` (trước đây vào được Giá bán / In phiếu kho ở Cài đặt) mất lối; ô tìm của Quản lý vẫn gợi
   "Nhóm & giá bán" / "In phiếu kho" cho họ (menu.js chỉ lọc theo quyền) và bấm vào thì rơi về "Việc hôm nay". Hôm nay chỉ có owner / manager dùng; cần quyết nếu sau này có vai trò thứ ba.
4. Nút "Xoá nhóm" hiện cả với nhóm gốc rỗng (juice / tea) — bấm hai bước rồi máy chủ trả 409 NHOM_GOC (đúng phiếu: máy chủ chặn cuối; màn không biết nhóm nào là gốc).
5. Quy ước B6 (không nằm trong mục 6 của DAC_TA — chủ quán xem lại): 30 ngày = hôm nay + 29 ngày trước (giờ VN); đơn "chưa thu / nợ" vẫn tính là đã bán; dòng "lấy từ gói" tính là phần đã bán; hoàn tiền MỘT PHẦN không giảm số
   (đơn vẫn `completed`, chỉ huỷ / hoàn hết mới bị loại). Máy chủ dùng `status NOT IN ('cancelled','refunded')` theo phiếu; các báo cáo dùng `status = 'completed'` (an toàn hơn khi có trạng thái mới) — agent soát đề xuất đổi cho
   khớp; hôm nay hai cách ra kết quả như nhau.
6. `CaiDatKho.jsx`: khối In phiếu kho giờ chỉ hiện khi cả ba đường tải của Cài đặt kho (cai-dat-viec, viec-mau, nguyen-lieu) thành công (trước là thẻ độc lập). `NhomGiaBan.jsx`: tải giá và tải nhóm khách mới chạy song song — một vế lỗi
   thì bảng giá trống (nút Lưu vô hiệu nên an toàn; trước kia bảng giá vẫn hiện). `Settings.jsx` thẻ signup: lỗi tải nhóm khách mới giờ báo lỗi (trước nuốt im lặng).
7. Ảnh `anh/kho_nhom_gia_ban_390.png`: bảng "Nhóm món" có thể tràn ngang ở 390 px; chưa đo bản gốc (cùng bảng, dời nguyên) nên chưa biết do việc này hay cũ.
8. "Quản lý" vẫn hiện ở menu của nhân viên không có quyền nào, nhưng lưới giờ trống — ẩn mục hay không là việc GIAO-DIEN-5 (phiếu cấm đụng `DIEN_THOAI`), việc này chỉ thêm câu giải thích.
9. `ke_hoach.md` ghi hook `useNhomKhachMoi`; thực tế làm hàm thuần (theo góp ý agent soát kế hoạch) — kế hoạch giữ nguyên là hồ sơ lịch sử.

## C4 — thử tay cho chủ quán (điện thoại / máy quầy, ba thao tác)
1. Mở **Quản lý**: chỉ còn 5 khối (Khách & thẻ · Khuyến mãi · Tiền & báo cáo · Nhân viên · Cài đặt quán), không còn "Món & giá"; "Gói nạp tiền" nằm cuối "Khách & thẻ". Gõ "giá bán" vào ô tìm → ra "Nhóm & giá bán", bấm vào → mở Kho › Thiết lập › Nhóm & giá bán.
2. **Kho › Thiết lập › Nhóm & giá bán**: gõ tên nhóm mới → "Thêm nhóm" → xoá nhóm đó bằng thùng rác (xác nhận) được. Nhóm **Topping** chỉ có chữ "nhóm cố định" (không công tắc, không Sửa tên, không xoá). Rồi **Món & công thức** → "Sắp thứ tự" →
   bấm "Xếp theo bán chạy (30 ngày)": nhóm bán nhiều lên trước, Topping cuối, mỗi nhóm hiện số phần; vẫn ↑ ↓ tay được.
3. **Kho › Thiết lập › Cài đặt kho** kéo xuống cuối: thấy "In phiếu kho", đổi khổ giấy rồi Lưu → báo đã lưu.

## Bước 10 — BÁO CÁO 7 MỤC
```
VIỆC:        GON-MENU-1 — Gọn Quản lý / Kho: món · nhóm · giá về KHO › Thiết lập; Quản lý chỉ còn người · tiền · khuyến mãi · cài đặt quán
ĐÃ SỬA:      client/src/pages/QuanLy/menu.js (bỏ khối Món & giá, Gói nạp tiền sang Khách & thẻ, LOI_TAT + duongMoiCuaThe) · QuanLy.jsx · App.jsx (CaiDat: lối cũ tự chuyển) ·
             Settings.jsx (gỡ thẻ products + inPhieu; nhóm khách mới gọi hàm chung) · CaiDat/NhomGiaBan.jsx (MỚI — thẻ giá bán + NhomMon dời nguyên, B5 nhóm cố định) ·
             CaiDat/nhomKhachMoi.js (MỚI) · Kho/index.jsx (thứ tự tab B4, tab nhomgia, ?muc=) · Kho/CaiDatKho.jsx (In phiếu kho) · Kho/DanhSachMon.jsx + chung.js (B5 Xoá nhóm,
             B6 Xếp theo bán chạy) · server/routes/products.js (co_dinh trong GET /nhom; GET /nhom/ban-chay) · client/dist · bài thử: thu_GONMENU1 (MỚI) + 9 bài cũ sửa
BÀI THỬ:     thu_GONMENU1.js — trên cây gốc 34fad97: ĐỎ (10 đạt · 48 hỏng — ca xanh là ca "phải KHÔNG đổi"); sau khi vá: XANH 77/77. Đột biến 56/56 BẮT (đối chứng XANH).
             `npm test -- --day-du` PASS 148 · FAIL 0 · CẢNH BÁO 1 (có từ trước); `node tu_chay/cong.js chay` ✓ CỔNG CHẠY ĐẠT. 9 bài cũ sửa theo hành vi chủ quán đã duyệt (§6.8, SỐ CA ở bang_chung_do.txt).
ĐÃ RÀ K4:    grep `the=products|the=inPhieu` trong client/src → 0 chỗ (còn ở menu.js THE_DA_DOI dưới dạng khoá, không phải chuỗi lối) · grep `'products'|'inPhieu'` trong Settings.jsx → 0 · chỗ vẽ nhóm = 2 (NhomMon + DanhSachMon, cả hai
             đã áp "nhóm cố định") · chỗ dùng nhóm khách mới = 2 (NhomGiaBan + thẻ signup, cùng nhomKhachMoi.js) · định danh thiếu (ESLint no-undef, 10 file) → 0 sau vòng sửa 1 · `Object.hasOwn` trong client/src → 0 sau vòng sửa 2.
CHƯA KIỂM:   • Màn React chỉ kiểm bằng regex trên nguồn + ảnh chụp từ máy chủ thật (viec/GON-MENU-1/chup_man_hinh.js), chưa bấm tay các nút (hộp hỏi "Xoá nhóm", "Xếp theo bán chạy" bấm thật, lưu giá) — chủ quán thử C4.
             • Bảng "Nhóm món" ở 390 px có tràn ngang không (Phát hiện 7). • Thẻ Hạng thành viên chạy thật sau sửa lỗi `api` (chỉ ESLint + đọc code, chưa mở trình duyệt vào thẻ đó).
             • Máy quầy / tablet cũ (đã bỏ Object.hasOwn nhưng chưa thử trên máy cũ thật). • Đếm bán chạy với dữ liệu thật của quán (mới thử bằng dữ liệu giả lập: huỷ, hoàn hết, món ẩn, đổi nhóm, biên ngày −29 / −30).
             • Vai trò khác owner / manager (Phát hiện 3). • thu_gia_lap.js đỏ MỘT lần khi chạy chồng việc khác (data/ đổi giờ sửa), chạy lại một mình xanh — không lặp lại.
GIT:         715adeb8 GON-MENU-1: bao cao 7 muc, phat hien, bai hoc, ra_soat.md
             f3d3d2dc GON-MENU-1: cap nhat so lieu (77 ca, 56 dot bien) trong bang chung va trang thai   (nhánh viec/GON-MENU-1 đã push; không merge, không PR)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 1 — chi tiết ở ## Bài học dưới
```

## Bài học (bước 11)
**KHOÁ** (đã làm trong Phạm vi — `cong_cu/thu_GONMENU1.js`, có ca đỏ trước):
1. B7a — ESLint `no-undef` trên các file client việc này chạm (đỏ đúng `Settings.jsx:571/:579` trước khi sửa). Vite build vẫn xanh khi thiếu import nên không có phép nào khác bắt.
2. B3f — client/src không dùng `Object.hasOwn` (đỏ đúng `menu.js` trước khi sửa).
   *Đề xuất khoá chung, ngoài Phạm vi (chat soát gom vào HOC-<n>):* (a) thêm vào `kiem_tra_truoc_khi_giao.js` một phép chạy ESLint `no-undef` trên TOÀN `client/src` — hiện chỉ có phép "build xanh"; ca đỏ: gỡ `api` khỏi import Settings.jsx;
   (b) mở rộng ca R8 của thu_GIAODIEN4 từ "AnhMon không dùng Object.hasOwn" thành mọi file `client/src` (đang chỉ canh một file — lần này lọt vào menu.js); ca đỏ: thêm `Object.hasOwn` vào bất kỳ file nào.
**NGUYÊN TẮC** (ngoài Phạm vi `KHUON_LOI.md` — đề xuất để chat soát ghi):
1. K4 — gỡ import / tên dùng chung khi dời khối khỏi file lớn: grep tên đó SAU khi gỡ và đọc TOÀN KẾT QUẢ (đừng `| head`); kèm ca "phần còn lại của file vẫn chạy" cho MỌI thẻ còn lại dùng chung import / state vừa chạm. Đã gây: `api` ở Settings.jsx → thẻ Hạng thành viên sập, build + bài cũ + ảnh chụp đều xanh.
2. K5 — bỏ khối khỏi menu chung cho mọi người: không chỉ kiểm danh sách nút mà kiểm cả màn hiện ra khi người ÍT quyền nhất bấm vào (lưới trống + dòng "không có mục nào khớp \"\"").
3. K3 — từ khoá tìm / chuỗi con: thử bằng chuỗi ngắn người dùng thật gõ ("pin" nằm trong "to-pp-in-g") — bài cũ thu_GIAODIEN2 A2a bắt được lỗi mình tự gây ở `tuKhoa`; mỗi từ khoá mới thêm vào ô tìm phải chạy lại ca "gõ <từ ngắn> → đúng một lối".
**BỎ** (1): `thu_gia_lap.js` đỏ một lần vì chạy chồng với lệnh khác — chỉ xảy ra khi mình chạy hai việc nặng cùng lúc; chạy lại một mình xanh 2 lần liên tiếp.
**Dọn** (11.3): K8 / CLAUDE.md không có lời dặn nào để đề xuất xoá; `KHUON_LOI.md` không đổi.

## Bước 11.4 — cổng
✓ CỔNG CHẠY ĐẠT (`node tu_chay/cong.js chay . 4833cb3^ HEAD viec/GON-MENU-1`, chạy ở HEAD f3d3d2dc; chỉ còn cảnh báo A16 "bài dừng sớm trên gốc" của BH2 / GIAODIEN4 / GONMENU1 / KHOMON1 — số ca khác nhau vì trên gốc bài dừng
sớm hoặc bài sửa đã thêm / bớt ca; bằng chứng đỏ đã có đủ ở bang_chung_do.txt).
HEAD ĐÃ KIỂM: f3d3d2dc

## Chat bàn 44 soát lần cuối (01.12.2026)
- Ghép main fb52abd9 (#121 sổ quyết định, #122 ANH-MON-2, #123 GIAO-TOA-DO-1): chỉ xung đột client/dist → build lại.
- Chạy trên head: thu_GONMENU1 77/0 · BH2 100/0 · GIAODIEN1 68/0 · GIAODIEN2 113/0 · GIAODIEN4 112/0 · KHO2b 79/0 · KHOGON1 145/0 · KHOIN1 69/0 · KHOMON1 121/0 ·
  TOPPING2 98/0 · ANHMON1 80/0 · ANHMON2 26/0 · GIAOTOADO1 38/0 (SỐ CA không đổi). `--day-du` PASS 149 · FAIL 1 (thu_NDAPI1 — môi trường hộp cát chat, y trên main).
  Cổng tĩnh với mốc origin/main ĐẠT.
- Mâu thuẫn phiếu (Cấm server/** vs B5/B6 + Phạm vi products.js): máy theo Phạm vi — chat đồng ý (phiếu chat soạn sót). 3 câu Phát hiện chuyển chủ quán.

HEAD ĐÃ KIỂM: 974b29d7
