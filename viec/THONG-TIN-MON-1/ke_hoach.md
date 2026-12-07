# THONG-TIN-MON-1 — kế hoạch

Việc không tiền → chạy thẳng (phiếu). Code đọc ở HEAD af91d90 (main 4304155b + phiếu).

## Hiện trạng đã đọc
- `server/utils/thongTinMon.js:8-9` GIOI_HAN {mo_ta 160, cong_dung 160, thanh_phan 200}, COT_THONG_TIN 5 cột; `chuanThongTin` (:18) vòng GIOI_HAN trim + demKyTu;
  `docThongTin` (:47). COT_THONG_TIN chỉ được import (products.js:12), không dùng.
- `server/routes/products.js:253` PUT `/thong-tin` (sua_mon_gia) → chuanThongTin → UPDATE/INSERT theo cột của `kq.doi`; trả `...docThongTin(hang)`.
  `layMenuQuay` (:44) `SELECT p.* … WHERE is_active = 1` + `...docThongTin(p)` (:70). KHÔNG có GET một món.
- `server/routes/kh/index.js:65` monKhach liệt kê TRẮNG từng trường → phải thêm `gioi_thieu`, `youtube`.
- `server/nang_cap/chay.js` tự đọc mọi `NNN_*.js` trong thư mục → KHÔNG cần sửa chay.js; bước mới `073_gioi_thieu_youtube.js` (khuôn 005 / 066).
- Kho: `/kho/san-pham` (server/kho/duLieu.js:58 — NGOÀI phạm vi) KHÔNG trả thông tin khách → khối Kho phải tự đọc. `productsApi.list` (layMenuQuay) chỉ
  có món ĐANG BÁN → món tắt bán không đọc được → cần một cửa đọc theo id.
- Form: `client/src/components/ThongTinMon.jsx` FormThongTinMon (nhu cầu, thể chất, 3 ô chữ, nút "Lưu thông tin món"); chỉ một chỗ dùng:
  `client/src/pages/CaiDat/NhomGiaBan.jsx` (cột "Thông tin món" + dòng mở form).

## Phương án

### Máy chủ
- **A (chọn):** mở rộng `GIOI_HAN` thêm `gioi_thieu: 2000`, `youtube: 300` (MỘT chỗ); vòng chữ cũ chuẩn hoá `\r\n?` → `\n` rồi trim (áp cả ba ô cũ — trình duyệt
  vốn gửi `\n`, chỉ nới); youtube qua `laLinkYoutube` (khuôn `laLinkGoogle` của utils/danhGia.js: `new URL`, `https:`, không userinfo / cổng / khoảng trắng /
  `\`, hostname ∈ 4 tên) → sai `YOUTUBE_SAI`. `docThongTin` + `COT_THONG_TIN` thêm hai trường. products.js: thêm `YOUTUBE_SAI` vào LOI_THONG_TIN +
  cửa đọc `GET /:id/thong-tin` (authenticate — cùng mức đọc GET /nhu-cau; trả khoá món + docThongTin). kh/index.js thêm 2 trường. Bước 073.
  ≈ 35 dòng.
- **B:** thêm thông tin khách vào `/kho/san-pham` (duLieu.js) thay cửa đọc mới — NGOÀI phạm vi → loại. **B2:** khối Kho đọc `productsApi.list` rồi
  tìm theo id — 0 dòng máy chủ nhưng món đang tắt bán không có trong list (nhập trước khi mở bán là việc thật) → loại.

### Giao diện
- **A (chọn):** FormThongTinMon mở rộng: thứ tự theo phiếu (Mô tả ngắn · Thành phần · Công dụng · Nhu cầu · Hợp thể chất · Giới thiệu dài · Link video YouTube),
  ô giới thiệu nhiều dòng có đếm còn lại, ô link một dòng placeholder "Dán link YouTube của món"; prop `chiXem` (không quyền: ô khoá, không nút Lưu).
  File mới `client/src/pages/Kho/ThongTinKhach.jsx` (khối gập "Thông tin cho khách (App)" — đọc `productsApi.thongTin(id)` khi mở, vẽ FormThongTinMon;
  món chưa lưu → "Lưu món trước…"); SanPham.jsx chỉ thêm 2 dòng (import + đặt khối ngay sau thẻ "Thông tin bán"). NhomGiaBan.jsx gỡ cột + form, thêm
  MỘT dòng chữ nhỏ. api.js +1 dòng. thongTinMon.js (client) +2 số. ≈ 90 dòng.
- **B:** viết khối thẳng trong SanPham.jsx (286 dòng → ~330) — gộp thêm việc vào file đã lớn; A tách theo việc (LUAT §3). Cùng số dòng.

Tổng ≈ 125 dòng code (ngân sách ~180).

## `coThongTin` (thẻ ⓘ quầy) — KHÔNG đổi
Thẻ ⓘ ở quầy chỉ vẽ thông tin ngắn (nhu cầu, thể chất, 3 ô chữ). Giới thiệu dài / video là cho App; món chỉ có video mà hiện ⓘ thì thẻ mở ra trống.

## Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_THONGTINMON1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | A1 hai cột có · A2 pos_nang_cap ghi 73 · A3 chạy lại không đổi |
| A2 | B1 ghi đủ 2 trường + đọc lại (PUT trả, GET /:id/thong-tin) · B2 `\r\n` → `\n`, trim, xuống dòng giữ · B3 gioi_thieu 2000 (chữ ngoài BMP) → 200, 2001 → 400 QUA_DAI · B4 youtube 300 → 200, 301 → 400 · B5 youtu.be / watch?v= / /shorts/ / /live/ / m. / www. qua · B6 http://, youtube.com.evil.vn, javascript:, userinfo `youtube.com@evil.vn`, cổng, `\`, khoảng trắng giữa → 400 YOUTUBE_SAI và KHÔNG ghi · B7 rỗng / null = xoá (NULL) · B8 trường vắng giữ nguyên (chỉ gửi mo_ta → 2 trường mới còn) · B9 nhân viên không sua_mon_gia → 403 không ghi; có quyền → 200 (K5) · B10 hằng số máy chủ: GIOI_HAN.gioi_thieu 2000, youtube 300; COT_THONG_TIN có 2 trường · B11 GET /:id/thong-tin món tắt bán vẫn đọc được; id không có → 404 |
| A3 | C1 /menu món đã nhập có 2 trường đúng · C2 món chưa nhập null/null · C3 hợp đồng PHIEN_BAN 42, khối máy đọc có data[].gioi_thieu / youtube, "Ghi chú v42", nhật ký v42 |
| A4 | D1 form có đủ 7 phần theo thứ tự + ô giới thiệu đếm còn lại + ô link placeholder · D2 Lưu gửi gioi_thieu + youtube cùng updateThongTin · D3 `chiXem` → không nút Lưu, ô khoá · D4 khối Kho: món mới → báo "Lưu món trước", không gọi máy chủ; món có id → mở khối đọc `/products/:id/thong-tin` rồi vẽ FormThongTinMon · D5 SanPham.jsx đặt khối ngay sau thẻ "Thông tin bán", truyền quyền · D6 NhomGiaBan không còn FormThongTinMon / ô nhập, có dòng chữ chỉ đường · D7 client GIOI_HAN = máy chủ (5 khoá) |
| A5 | sửa bài khoá danh sách trường /menu (LUAT §6.7): thu_KHSP1, thu_ANHMON1, thu_KH1, thu_KHAPI2 (+ bài nào npm test báo) |
| A6 | `viec/THONG-TIN-MON-1/TRA_LOI_APPKH.md` |
| A7 | báo cáo: 3 thao tác thử tay |

## Đường song song (K4)
- Mọi chỗ trả thông tin món: `docThongTin` (products.js:70 layMenuQuay, :280 PUT) + monKhach kh/index.js:65 — đủ 3 chỗ; cửa đọc mới cũng dùng docThongTin.
- Mọi chỗ ghi: chỉ PUT /thong-tin (grep `mo_ta =`/`thanh_phan` trong server).
- Mọi chỗ vẽ form: chỉ NhomGiaBan → chuyển sang Kho (grep FormThongTinMon).
- Hợp đồng: dòng bảng `/menu`, khối máy đọc, Ghi chú v4 ("Quầy nhập ở Cài đặt → Sản phẩm" → sửa chỉ đường mới).

## Luồng hợp lệ KHÔNG bị chặn (K5)
- PUT chỉ trường cũ (App/form cũ, bài KHSP1) → 200, 2 trường mới giữ nguyên (B8).
- Link YouTube các dạng thật: youtu.be, watch?v=, /shorts/, /live/, m., www., không www (B5).
- Nhân viên được cấp sua_mon_gia → 200 (B9). Món chưa có hàng pos_products (B8 cũ của KHSP1 vẫn chạy).
- Dữ liệu cũ: cột mới NULL → /menu null (C2).

## Đột biến (dot_bien.py)
VS-HOST-DUOI (so tên miền bằng endsWith → `youtube.com.evil.vn`? không — dùng includes), VS-HTTP (nhận http:), VS-2000-LECH (> → >=) , BV-YOUTUBE (bỏ kiểm link),
BV-DEM (bỏ kiểm độ dài giới thiệu), BV-CRLF (bỏ chuẩn hoá), BV-MENU (bỏ 2 trường ở monKhach), BV-DOC (bỏ ở docThongTin), BV-073 (bỏ bước), BV-FORM-KHO
(SanPham không gắn khối), BV-NHOMGIA (NhomGiaBan còn form), VS-CHIXEM (chiXem vẫn hiện nút Lưu).

## Soát kế hoạch (agent phụ chỉ đọc) — đã xử lý
1. Ngoài phạm vi: không. `laLinkYoutube` viết trong `server/utils/thongTinMon.js` (không dời `laLinkGoogle` ra khỏi danhGia.js).
2. Ngắn hơn: không đáng kể. Thêm: sửa lời `QUA_DAI` (products.js) cho đủ trường mới. Chuẩn hoá `\r\n` áp cả 3 ô cũ — giữ (một biểu thức cho mọi ô chữ, chỉ nới).
3. Ca thiếu: A6 / A7 là tài liệu (thư + báo cáo) — đếm ở báo cáo. 390 px: máy không đo (CHƯA KIỂM — ô `width: 100%`, thử tay). baoXong / baoLoiTu: ca D2b, D2d, D4e.
   A5 thêm `thu_HOPDONG_KH.js` (khối máy đọc có trường mới) vào danh sách bài chạy lại.
4. Đường song song bị sót:
   - `cong_cu/thu_NHUCAU1.js:632-651` vẽ FormThongTinMon, bấm "Lưu thông tin món" → GIỮ chữ nút, chạy lại bài này.
   - Ghi `nhu_cau` còn ở bảng tick Cài đặt › App khách hàng › Nhu cầu (`server/utils/nhuCau.js`, `NhuCau.jsx` — NHU-CAU-1 dựng có chủ ý, tick hàng
     loạt) → không gỡ (ngoài phạm vi, không phải "form thông tin món"); ghi Phát hiện.
   - Chữ chỉ đường cũ "Cài đặt → Sản phẩm": `client/src/components/ThongTinMon.jsx:4` (sửa), `HOP_DONG_API_KH.md` Ghi chú v4 (sửa — ca C9).
   - `layMenuQuay` trải `p.*` → quầy `/api/pos/products` cũng có hai trường (ca C4 khoá, chủ ý: cùng docThongTin).
