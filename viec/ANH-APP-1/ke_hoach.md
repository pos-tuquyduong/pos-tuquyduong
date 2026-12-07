# ANH-APP-1 — kế hoạch (máy, 07.12.2026, gốc 21301d1 = main 7842b1fe + phiếu)

## Code thật đã đọc (lượt này)
- `server/utils/anhThe.js:17-22` LOAI 4 loại; mọi câu SQL viết thẳng `pos_anh_the`.
- `server/nang_cap/071_anh_the.js:9` bảng `pos_anh_the` có `CHECK (loai IN ('nap','gift','hang','nhom'))` → KHÔNG ghi được loại `o` / `qua`.
  `server/nang_cap/chay.js:9` cấm DELETE / DROP trong bước nâng cấp → không dựng lại bảng được.
- `server/routes/rewards.js:149-156` "xoá quà" là XOÁ MỀM (`is_active = 0`), không có xoá cứng; màn `Settings.jsx:503-511` gọi nó là "Ẩn quà".
- `server/routes/kh/index.js:134` /hang · `:179` /menu · `:203` /goi-nap · `:370` /qua (sau xacThucKhach, gọi `doiQua.dsQua` — `utils/doiQua.js:72`).
- `client/src/pages/BanHang/BanHangMoi.jsx:433` tab nhóm vẽ `<AnhTab anh={anhNhom[n]}>`; `:435` tab Topping là `<button>` CHỈ CHỮ (không AnhTab)
  → **nguyên nhân A1**: tab Topping không phải tab nhóm (mã `NHOM_TOPPING = 'topping_rieng'`, `:35`), vẽ riêng mà không gắn ảnh nhóm `topping`.
  `:436` Nạp tiền, `:438` Thẻ thành viên cũng chỉ chữ; `:433` Tất cả = `<LayoutGrid>`.
- `server/routes/backup.js:195` `BANG_KHONG_XUAT_EXCEL` (ảnh base64 vượt ô Excel); `cong_cu/thu_SAOLUU2.js:115`, `cong_cu/thu_ANHMON1.js:286` khoá danh sách BẰNG.
- `server/database.js:1173-1175` store_name / store_address / store_phone ở pos_settings.

## Phần 1 — nơi lưu ảnh loại mới (`o`, `qua`)
- **A** bước 074 dựng lại `pos_anh_the` với CHECK mới: phải DROP / RENAME → trái `chay.js` (chỉ THÊM). Loại.
- **B** bước 074 THÊM bảng `pos_anh_the_them` (cùng 7 cột, khoá (loai, ma), KHÔNG CHECK loại — loại được giữ MỘT chỗ ở `LOAI` của anhThe.js,
  để loại sau không vướng lại). `LOAI[x].bang` chọn bảng; 4 loại cũ giữ `pos_anh_the` (không chép dữ liệu). ~15 dòng. **Chọn B.**
  Kéo theo: `backup.js` thêm bảng vào `BANG_KHONG_XUAT_EXCEL` (cùng lý do ảnh 071 chủ quán đã duyệt "cách 1") + sửa 2 bài khoá danh sách (LUAT §6.7).
  Dòng chú thích backup.js nói "thêm bảng … hỏi chủ quán" → ghi Phát hiện để chủ quán xác nhận (phiếu: chỉ DỪNG HỎI khi đổi trường /api/kh).

## Phần 2 — ba ô cố định (A2)
- Loại `o`, mã có tên `O_CO_DINH = { tat_ca: 1, nap: 2, the: 3 }` (MỘT chỗ, anhThe.js), gắn vào router products (`/api/pos/products/o/:ma/anh`,
  đọc công khai `/api/pos/products/o/anh/:id/:pb`) bằng `gan(...)` một dòng. `anhOCoDinh(db)` → `{ tat_ca, nap, the }` qua kemAnh.
- Đọc ở quầy: `GET /products/nhom` thêm `o_co_dinh` (Bán hàng đã gọi cửa này — không thêm lời gọi).
- Cài đặt: **A** chép khối đọc + OAnhThe vào 3 màn (~3×8 dòng). **B** một component `OAnhCoDinh` (AnhMon.jsx) tự đọc `api.oCoDinh()` + vẽ OAnhThe,
  mỗi màn thêm MỘT dòng (GoiNap → `nap`, HangThe → `the`, Kho › Món & công thức hàng nút nhóm → `tat_ca`). **Chọn B** (ít dòng, một chỗ).
- Bán hàng: **A** viết điều kiện ảnh tại chỗ cho 3 tab chữ. **B** `NutTab` (AnhMon.jsx): có ảnh → ô ảnh nhỏ trước chữ; không ảnh → đúng markup cũ.
  **Chọn B** — vẽ được bằng react-dom thật trong bài thử (khoá nhánh vẽ). Tất cả: `<AnhTab anh={anhO.tat_ca}><LayoutGrid/></AnhTab>`.
- A1 Topping: `NutTab anh={anhNhom[maTopping]}` với `maTopping = dsRieng[0]?.category` (mã nhóm THẬT của topping bán riêng — không chép mã cứng).

## Phần 3 — ảnh quà (A3)
- Loại `qua` (bảng mới), `gan(router,'qua')` ở rewards.js (`/api/pos/rewards/:id/anh`, công khai `/api/pos/rewards/anh/:id/:pb`); GET /rewards kèm `anh`.
- "Xoá quà" = ẩn mềm (rewards.js:151): làm đúng phiếu — DELETE /:id ẩn quà VÀ xoá ảnh CÙNG giao dịch (`xoaTheoMa`). Nút bật/tắt (PUT is_active)
  giữ ảnh (không phải "xoá"). Ghi Phát hiện. Màn Settings › Kho quà thêm ô ảnh mỗi dòng.

## Phần 4 — /api/kh v43 (A4)
- `/menu`: `nhom_ds[] { ma, ten, anh, thu_tu }` = dòng pos_nhom_mon có ít nhất một món trong `data[]` (topping khi có topping bán riêng — như tab ở quầy;
  nhóm tắt "hiện trên App" không có món trong data → không ra), xếp thu_tu, id; `o_co_dinh { tat_ca, nap, the }`.
- `/hang`, `/goi-nap`: `anh` qua kemAnh. `/qua`: `anh` trong `doiQua.dsQua` (cùng hàm với quầy).
- `/quan` (không token, `giuLuotMenu`): `{ ten, dia_chi, dien_thoai, zalo: null, email: null }`, trống → null.
- HOP_DONG_API_KH.md v43 (bảng cửa, "Ghi chú v43" + NGUYÊN TẮC chủ quán, khối máy đọc, nhật ký). `thu_HOPDONG_KH.js` thêm ca v43.

## Ước lượng
code ~150 dòng (server ~70, client ~50, hợp đồng ngoài ngân sách) · thử ~300 dòng (`cong_cu/thu_ANHAPP1.js` mới, khuôn thu_ANHTHE1.js).

## Ca thử ↔ nghiệm thu (thu_ANHAPP1.js)
- A1: `NutTab` có ảnh → `<img>` + `bh-tab-co-ic`; không ảnh → markup y cũ; BanHangMoi tab Topping truyền `anhNhom[...]` theo `dsRieng[0].category`.
- A2: PUT /products/o/{tat_ca,nap,the}/anh chủ quán 200 → đường có phiên bản; quản lý / nhân viên (đủ manage_*) 403; không token 401; mã lạ 404;
  quá 200 KB 413; ảnh giả 400; đọc công khai 200 đúng byte; đổi ảnh → phiên bản đổi, đường cũ 404; DELETE → null; GET /products/nhom có o_co_dinh;
  ảnh `o` id 1 KHÔNG đọc được qua đường `qua` id 1 (chéo loại). 3 màn Cài đặt có `OAnhCoDinh` đúng mã; OAnhCoDinh dựng thật đọc api.oCoDinh.
  Bán hàng: tab Tất cả AnhTab(anhO.tat_ca) giữ LayoutGrid; Nạp / Thẻ NutTab anh = anhO.nap / anhO.the.
- A3: PUT /rewards/:id/anh chủ quán 200, khác 403, quá cỡ 413; GET /rewards có anh; DELETE /rewards/:id → hàng ảnh = 0 (giao dịch); quà KHÁC giữ ảnh.
- A4: /menu nhom_ds (nhóm có món, kể cả topping bán riêng; nhóm mới thêm bằng SQL tự ra; nhóm tắt hien_app / hết món → không ra; anh null/đúng đường);
  o_co_dinh; /hang anh; /goi-nap anh; /qua anh; /quan không token, trống → null, đủ 5 khoá; kho ảnh hỏng → danh sách vẫn 200, anh null.
- Luồng hợp lệ KHÔNG bị chặn (K5): /menu, /hang, /goi-nap, /qua cũ giữ nguyên mọi trường cũ (thu_HOPDONG_KH); PUT ảnh 4 loại cũ (thu_ANHTHE1 chạy nguyên);
  ẩn quà vẫn 200 khi quà chưa ảnh; bật/tắt quà giữ ảnh.
- Đường song song (K4): mọi câu SQL ảnh trong anhThe.js (gan PUT/DELETE/GET, kemAnh, xoaTheoMa) đều qua `bang`; dsQua dùng chung quầy + App.

## Soát kế hoạch (agent phụ chỉ đọc) — xử lý
1. Ngoài Phạm vi: không.
2. Ngắn hơn: lõi không (CHECK 071 + cấm DROP). `api.oCoDinh` GIỮ: AnhMon.jsx không được nhập utils/api (bài cũ dựng riêng nó) → màn cha đưa `api` vào.
3. Ca thiếu: A3 thêm ca không token 401 + đổi ảnh → đường cũ 404 (đã thêm B3c/B3c2); A4 /quan trần lượt (B4n) + v43 ở thu_HOPDONG_KH.js;
   A5 đột biến VS/BV ở dot_bien.py; A6 thư TRA_LOI_APPKH.md; A7 thao tác thử tay ghi ở trang_thai.md.
4. Đường song song: thêm 3 bài khoá BANG_KHONG_XUAT_EXCEL (thu_NHUCAU1, thu_KHOGON2, thu_ANHTHE1) — sửa theo LUAT §6.7.
   PUT is_active=0 giữ ảnh là CỐ Ý (B3f) — chỉ "xoá" mới xoá ảnh, như phiếu; DELETE chuyển sang giao dịch.
   Gift card App (`/gift-card` mệnh giá), `/qua-da-doi`, hạng trong `/toi`, tab Gift card ở Bán hàng: phiếu KHÔNG đòi → ghi Phát hiện, không làm.
   Quầy dùng chung dsQua nhận thêm `anh` — chỉ thêm trường, không đổi trường cũ.
