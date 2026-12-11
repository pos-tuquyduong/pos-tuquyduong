# QUAN-TT-1 — kế hoạch (máy, 08.12.2026)

Phiếu: "Không chờ duyệt" → làm thẳng. Code đã đọc trong lượt này (main f17fa62 + phiếu ad36e89):
- `server/routes/kh/index.js:203-214` `KHOA_QUAN` 3 khoá + `zalo: null, email: null` viết tay.
- `server/routes/settings.js:143-276` PUT `/settings` (authenticate + `checkPermission('manage_settings')` + chỉ owner/manager); ghi `String(value)` — không có cách XOÁ một khoá.
- `client/src/utils/hoaDon.js:15,47,55-69` `KHONG_AN` có `ten_quan`; `docChu`: có khoá `invoice_chu_<k>` (kể cả rỗng) là dùng chữ riêng; `dia_chi` mặc định
  = `store_address · store_phone`; ẩn = `invoice_an_<k>`. Mọi đường in (quầy, trạm in `server/utils/hangDoiIn.js`, App `server/utils/dongHoaDon.js`) đều qua `docChu` → MỘT cờ.
- `client/src/pages/InvoiceSettings.jsx:366-372` chỉ ghi `invoice_chu_<k>` đã sửa; ghi `invoice_an_<k>` dạng `"true"/"false"`.
- `client/src/pages/Kho/HopHoi.jsx` — hộp hỏi có sẵn ([Ở lại] + nút đồng ý). CSS `kho-hop*` ở `Kho/kho.css` (một gói CSS chung — `client/dist/assets` một tệp css).
- `client/src/components/thayDoiKho.js` sổ "chưa lưu" (`datChuaLuu` / `coChuaLuu`); Kho/index.jsx:120 đổi tab hỏi bằng HopHoi; Settings.jsx:243 `doiThe` hỏi bằng `window.confirm`.
- `client/src/pages/Kho/ThongTinKhach.jsx` (thu gọn = `setMo(false)` gỡ form) · `components/ThongTinMon.jsx` FormThongTinMon (không biết "có thay đổi").
- `client/src/pages/Kho/SanPham.jsx:178` `lui` chỉ hỏi theo `coDoi` của món (không biết form mô tả).
- `client/src/components/NutLui.jsx` — nút ← của Cài đặt (không hỏi gì).
- Thẻ Cài đặt mới cần sửa `pages/CaiDat/theCaiDat.js` + `pages/QuanLy/menu.js` — **ngoài Phạm vi** (Phạm vi chỉ `pages/**/*.jsx`, `utils/*.js`).

## Phần 1 — chỗ đặt hộp (A1)
- **A (chọn):** đặt hộp trên đầu thẻ "Giờ mở cửa" (`gioHoatDong`, quyền `manage_settings` = quyền PUT /settings), đổi tên thẻ trong `Settings.jsx`
  TEN_THE thành "Thông tin quán · Giờ mở cửa". 1 file mới `CaiDat/ThongTinQuan.jsx` (~80 dòng) + Settings.jsx ~3 dòng. Rủi ro: nút ở trang Quản lý vẫn ghi
  "Giờ mở cửa" (menu.js ngoài Phạm vi) → ghi Phát hiện.
- B: thẻ riêng `thongTinQuan` — cần sửa theCaiDat.js + QuanLy/menu.js (ngoài Phạm vi) → loại.

## Phần 2 — máy chủ (A1, A2, A4)
- **A (chọn):** `server/utils/thongTinQuan.js` mới (~50 dòng): `KHOA_QUAN` 6 trường (MỘT nguồn), `TRAN_QUAN` trần có tên, `TIEN_TO_AN_WEB = 'store_web_an_'`,
  `KHOA_CHU_RIENG` (2 khoá chữ riêng bill xoá được), `kiemCaiDat(settings)` → `{ code, error } | null`, `choWeb(query)` → 6 trường (ẩn / trống → null).
  Email dùng lại `chuanEmail` (`utils/hoSoKhach.js`, mã `EMAIL_SAI` — cùng tình huống, cùng mã). Link: `new URL`, https, không user/pass/cổng, tên miền
  `maps.app.goo.gl` · `maps.google.com` · `goo.gl/maps…` · `(www.)google.com/maps…`; lưu dạng chuẩn `u.href` → `BAN_DO_SAI` (mã mới). Quá trần → `QUA_DAI`
  (mã đã có ở products thong-tin). Cờ web khác `0`/`1` hoặc trường lạ → `CAI_DAT_KHONG_HOP_LE`.
  `settings.js` +~8 dòng: gọi `kiemCaiDat` trước khi ghi (sai một khoá → không ghi khoá nào); `null` cho khoá trong `KHOA_CHU_RIENG` = `DELETE` (nút A3).
  `kh/index.js`: `/quan` gọi `choWeb` — bỏ `KHOA_QUAN` + `zalo: null, email: null` viết tay (−8 / +3 dòng).
- B: kiểm ngay trong settings.js, `/quan` tự đọc — hai nơi giữ danh sách khoá → trái "một nguồn" → loại.

## Phần 3 — quầy (A1–A3)
- **A (chọn):** `client/src/utils/thongTinQuan.js` (~40 dòng, thuần): `O_QUAN` (bản sao trường ↔ khoá + nhãn + dòng bill — bài thử so với máy chủ, khuôn
  KHONG_AN / KHONG_AN_DUOC), `napQuan(settings)`, `thanLuuQuan(v)`, `chuRiengHoaDon(settings)` — **dùng `docChu`** để biết bill đang in gì (một quy tắc,
  một hàm): khoá `invoice_chu_<k>` có mặt VÀ chữ bill ≠ chữ bill khi bỏ khoá đó → hiện dòng vàng.
  Tích hoá đơn: Địa chỉ + SĐT chung MỘT dòng bill `dia_chi` (hoaDon.js:59) → **một tích chung** (hai ô cùng đọc / ghi `invoice_an_dia_chi`, chữ nhỏ
  "địa chỉ + SĐT in chung một dòng"). Lý do: tách hai cờ phải đổi `docChu` + chữ in (phiếu cấm đổi bố cục bill) và tạo cờ thứ hai (A2 cấm).
  Tên: ô tích bật + khoá + "luôn in" (theo `KHONG_AN`). Zalo / Email / Link: "—".
- B: tính "chữ riêng khác hộp" bằng so chuỗi thô store_name / địa chỉ — lệch `docChu` ở ca chữ riêng rỗng (bill in "TỨ QUÝ ĐƯỜNG") → loại.

## Phần 4 — hộp hỏi chưa lưu (A5)
- **A (chọn):** `client/src/utils/chuaLuu.js` (thuần, ~10 dòng): `coThayDoi(goc, giaTri)` + `hoiBo(onDongY)` (chữ hộp "Chưa lưu — bỏ thay đổi?",
  nút [Bỏ thay đổi]). `components/HopChuaLuu.jsx` (~15): hook `useChuaLuu(id, coDoi)` = ghi sổ `thayDoiKho` + hộp `beforeunload` của trình duyệt.
  - FormThongTinMon: giữ `goc` (lưu xong = số máy chủ trả), `onDoi(coDoi)` báo lên; ThongTinKhach thu gọn → HopHoi nếu có đổi.
  - SanPham `lui`: `coDoi || coChuaLuu()` (form mô tả ghi sổ) → HopHoi có sẵn. Đổi tab Kho: Kho/index.jsx đã hỏi theo `coChuaLuu()` → tự có.
  - Thông tin quán: `useChuaLuu` + NutLui hỏi bằng HopHoi khi `coChuaLuu()`; Settings `doiThe` đổi `window.confirm` → HopHoi.
- B: chỉ hỏi ở nút thu gọn + beforeunload (~6 dòng ít hơn) — không đạt "chuyển món / rời trang" → loại.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_QUANTT1.js`, máy chủ thật trên kho tạm + màn dựng bằng esbuild khuôn `chayMan` của thu_THONGTINMON1.js)
| Nghiệm thu | Ca |
|---|---|
| A1 lưu + đọc lại 6 ô | A1 PUT 6 ô → GET /settings đúng 6 giá trị (link lưu dạng chuẩn) |
| A1 email | A2 email sai (3 dạng) → 400 EMAIL_SAI, không khoá nào ghi; email 120 ký tự → 200; 121 → EMAIL_SAI |
| A1 link | A3 link sai (http, tên miền khác, google.com/search, goo.gl/abc, user@, cổng, đuôi `.evil.vn`, không giao thức) → BAN_DO_SAI; 5 link đúng → 200 |
| A1 trần | A4 mỗi ô chữ: đúng trần → 200, trần + 1 → QUA_DAI (số viết TAY) |
| A1 quyền | A5 nhân viên không `manage_settings` → 403, giá trị không đổi; K5: chủ quán + quản lý có quyền → 200 |
| A1 cờ web lạ | A6 `store_web_an_ten` = '2' / `store_web_an_la` → CAI_DAT_KHONG_HOP_LE |
| A2 /quan ẩn theo tích | B1 chưa cài cờ → hiện; B2 cờ '1' → null; B3 cờ '0' → hiện; B4 trống → null; B5 đúng 7 khoá (6 + success) gồm `ban_do` |
| A2 tích hoá đơn | C1 `thanLuuQuan` bỏ tích → PUT thật → `docChu(GET /settings)` ẩn `dia_chi`; bật lại → hiện; C2 không ghi `invoice_an_ten_quan`; tên quán không ẩn được (`docChu` + PUT `invoice_an_ten_quan` → KHOA_KHONG_AN_DUOC) |
| A3 chữ riêng | D1 không khoá → không dòng; khoá = chữ tự động → không dòng; khác → dòng đúng chữ; chữ riêng rỗng tên → dòng «TỨ QUÝ ĐƯỜNG»; D2 PUT null → khoá bị XOÁ, `docChu` về store_*; null cho khoá khác không xoá (K5) |
| A4 hợp đồng | thu_HOPDONG_KH.js thêm ca v45 (`ban_do` trong khối máy đọc + bảng, Ghi chú v45, nhật ký, PHIEN_BAN ≥ 45); I2 tự gọi /quan đủ `ban_do`; E1 static: index.js không còn `zalo: null` viết tay, đọc từ util |
| A5 hàm thuần | E2 `coThayDoi` 3 ca: không sửa → false; sửa → true; lưu xong (gốc mới) → false; + gốc null → false |
| A5 màn | F1 ThongTinKhach: sửa → thu gọn → hộp; [Ở lại] form còn; [Bỏ thay đổi] đóng; không sửa → đóng không hỏi; lưu xong → không hỏi. F2 SanPham `lui` đọc `coChuaLuu`. F3 NutLui có sổ chưa lưu → hộp, không đi; [Bỏ] → đi; sổ rỗng → đi ngay. F4 Settings không còn `window.confirm` ở doiThe |
| A1/A2/A3 màn | G1 ThongTinQuan vẽ 6 ô; Tên tích hoá đơn khoá + "luôn in"; Zalo/Email/Link "—"; G2 sửa → Lưu gửi đúng 13 khoá; G3 dòng vàng + nút gửi `null` đúng khoá; G4 không dùng `window.confirm` |
| ngoài: hai danh sách | H1 `O_QUAN` (quầy) = `KHOA_QUAN` (máy chủ) |

Đường song song (K4): mọi đường in đọc `invoice_an_dia_chi` qua `docChu` (quầy, trạm in, App KH) — không đường nào tự dựng dòng địa chỉ; `/quan` là cửa
duy nhất trả thông tin quán cho App. Luồng hợp lệ KHÔNG bị chặn (K5): PUT /settings các khoá khác (không gửi store_*) không qua kiểm mới; giá trị trống
(xoá ô) được; `invoice_chu_*` có giá trị vẫn ghi như cũ (chỉ `null` mới xoá); quản lý có `manage_settings` vẫn lưu được.

Bài cũ phải sửa: `thu_ANHAPP1.js` B4j khoá đúng 5 khoá /quan (danh sách trắng — LUAT §6.7: thêm `ban_do`); `thu_HOPDONG_KH.js` thêm ca v45.

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu)
1. Ngoài Phạm vi: không. Thêm: đăng ký `cong_cu/thu_QUANTT1.js` trong `kiem_tra_truoc_khi_giao.js` (dòng `chayBaiThat`, cạnh THONGTINMON1). `thayDoiKho.js`, CSS chỉ đọc.
2. Ngắn hơn: không có cách ngắn hơn đạt đủ (null→xoá cần cho A3 vì `docChu` coi khoá rỗng là chữ riêng; `doiThe` phải bỏ `window.confirm`). Giữ
   `beforeunload` (A5 "rời trang" gồm đóng / tải lại) và chặn cờ web lạ (khoá rác không vào kho).
3. A6 phần đột biến / cổng: thêm `dot_bien.py` VS + BV mỗi chỗ chặn; `beforeunload` có ca F2b; tích web mỗi dòng có ca G1c.
4. Đường song song: `InvoicePrint.jsx:563-572` — khi cửa hoá đơn lỗi, quầy in bố cục CŨ (`InvoicePreview`, ẩn theo `invoice_config.show.address/phone`, không
   theo `invoice_an_dia_chi`). Phiếu cấm đổi màn In / bố cục → KHÔNG sửa, ghi **Phát hiện**. `hangDoiIn.js:146` gửi mọi khoá `store_%` cho trạm in → khoá
   mới (zalo / email / link / cờ web) cũng tới trạm — là thông tin công khai của quán; ghi vào soát bảo mật. Bài cũ khoá đúng khoá `/quan`: chỉ `thu_ANHAPP1.js` B4j.
