# LOI-NHO-1 — kế hoạch (việc THƯỜNG: chạy thẳng, không chờ duyệt)

Đọc trong lượt này (21.12.2026): `client/src/pages/ManKhach/MaGhep.jsx` · `server/utils/manKhach.js` (moQuay 71–80, HAN_MA_PHUT 31) ·
`server/routes/man-khach.js` · `client/src/pages/BanHang/BanHangMoi.jsx` (177 coManKhach, 634 "Giảm Flash", 668) · `client/src/utils/hoaDon.js`
(CHU_MAC_DINH 46–60, NHOM_CHU 64, docChu 79–92, dinhDangTien 152–155, MAU_XEM_TRUOC 414) · `client/src/components/InvoicePreview.jsx:375` ·
`server/routes/orders.js` (871, 1127, 1638 — trong taoDonGoc / xetMotVoucher, App KH đi chung qua donApp.js:260) · `server/utils/nhanDiem.js:31` ·
`HOP_DONG_API_KH.md` (144 chép NGUYÊN câu DON_FLASH_KHONG_DIEM; 754/989 VOUCHER_PHAN_TRAM_FLASH; dòng 18 "App hiện nguyên error"; v28 tiền lệ "mã cũ, chữ khác" →
tăng PHIEN_BAN) · `server/routes/reports.js:70–83` (top_products) · `client/src/pages/Reports.jsx` (131, 269, 414, 445) · `server/database.js` (173/338/798
cột unit mặc định 'túi'; 1223 gieo chữ 'Giảm Flash sale'; 1286 gieo trần tặng) · `client/src/components/TangKhach.jsx` · `server/viec/tangTay.js` (tranTang 20–23,
VUOT_TRAN 37) · `server/viec/tinh.js:121–125` · `server/routes/settings.js` (104 GET /, 136 GET /:key — chỉ `authenticate`).

## A. Màn khách — quầy biết ngay khi vừa ghép
| | A1 (chọn) | A2 |
|---|---|---|
| Cách | `MaGhep` thêm MỘT `useEffect` nhịp 4 s khi `mo` (khung mở) HOẶC (vừa đóng khung, chưa có màn nào, chưa quá 10 phút = hạn mã) | đẩy từ máy chủ (SSE / kênh mới) |
| File · dòng | 1 file · ~8 dòng | ≥ 3 file · > 60 dòng, cửa mới |
| Rủi ro | hỏi thêm `POST /quay/mo` (2 câu đọc, giữ mã còn hạn — manKhach.js:79) chỉ trong lúc chờ ghép | cửa mới, Render ngủ, trái phiếu "không mở kênh mới" |

- Hằng có tên: `NHIP_CHO_GHEP_MS = 4000` (≤ 5 s phiếu đề xuất) · `CHO_GHEP_SAU_DONG_MS = 10 * 60 * 1000` (= HAN_MA_PHUT máy chủ — mã vừa thấy còn dùng được tối đa chừng ấy).
- Đã ghép (soMay > 0) và khung đóng → chỉ còn nhịp 4 phút cũ (không tăng tải). Chưa từng mở khung → không hỏi mau (chưa ai thấy mã thì không ai ghép được).
- Nhịp tắt khi rời màn (cleanup `clearInterval`), tắt khi đóng khung mà đã ghép / quá 10 phút.
- Không đụng: `useQuayManKhach` (nhịp 4 phút, baoGio / baoThu / PIN), máy chủ, thu hồi, Đổi mã.

## B. "Flash" → "Giờ vàng" (chữ người nhìn thấy)
Grep (không tính chú thích, tên biến, khoá, cửa): quầy 5 chỗ — `hoaDon.js` CHU_MAC_DINH.giam_flash 'Giảm Flash sale', NHOM_CHU 'Dòng giảm Flash',
MAU_XEM_TRUOC 'Đơn Flash'; `InvoicePreview.jsx:375` '⚡ Flash'; `BanHangMoi.jsx:634` 'Giảm Flash'. Máy chủ 4 câu lỗi — orders.js 871 / 1127 / 1638, nhanDiem.js 31.
`menu.js:64` tuKhoa 'flash sale' là TỪ KHOÁ TÌM (không hiện) — giữ để ai gõ "flash" vẫn tìm ra Giờ vàng.
| | B1 (chọn) | B2 |
|---|---|---|
| Quầy | đổi 5 chữ; chữ bill đã LƯU đúng bằng mặc định cũ 'Giảm Flash sale' → `docChu` đọc thành chữ mới (bảng `CHU_CU_MAC_DINH`, 2 dòng). Chữ chủ quán tự gõ khác → giữ nguyên | bước nâng cấp `server/nang_cap/` đổi dữ liệu (khuôn 095) — NGOÀI Phạm vi |
| Máy chủ | **KHÔNG đổi trong việc này** → `## Câu hỏi` | đổi 4 câu + sửa HOP_DONG + PHIEN_BAN 66 — HOP_DONG ngoài Phạm vi, phiếu cấm đổi `/api/kh` |
- Lý do không đổi 4 câu máy chủ: cả 4 nằm trên đường App KH dùng chung (taoDonGoc qua donApp.js:260; nhanDiem qua /api/kh/nhap-ma-bill), App hiện nguyên `error`
  (HOP_DONG:18), HOP_DONG:144 chép nguyên câu nhanDiem; tiền lệ v28 đổi chữ = tăng PHIEN_BAN. Ràng buộc phiếu "không đổi /api/kh" + HOP_DONG ngoài Phạm vi.
- `database.js:1223` (gieo 'Giảm Flash sale' cho máy mới) ngoài Phạm vi → `docChu` đọc thành chữ mới nên máy mới vẫn in "Giờ vàng". Ghi Phát hiện.

## C. Một kiểu số tiền "107.750đ"
grep `toLocaleString(` thiếu 'vi-VN' trong client/src: 10 chỗ / 8 file — Orders 223, Refunds 40, Customers 317, DiscountCodes 241, Reports 131 (hàm formatPrice /
formatMoney), ViKhach 16 · 55 · 96, Settings 853, api.js 385 (cauDaGhi). `Intl.NumberFormat` đều đã 'vi-VN'.
| | C1 (chọn) | C2 |
|---|---|---|
| Cách | dùng LẠI `dinhDangTien` (utils/hoaDon.js:152 — tự nhóm bằng dấu chấm, không phụ thuộc ngôn ngữ máy, làm tròn đồng) ở cả 10 chỗ | thêm 'vi-VN' vào 10 lời gọi (không gom về một hàm — phiếu đòi MỘT hàm) |
| File · dòng | 8 file · ~16 dòng | 8 file · 10 dòng |
- Khác biệt hiển thị đã xét: số âm ra "−" (U+2212) thay "-"; số lẻ (trung bình) làm tròn về đồng — tiền là số nguyên đồng (LUAT §2). Ô NHẬP không đổi.

## D. Báo cáo không ghi "túi"
- `reports.js` top_products thêm `MIN(oi.unit) AS unit` (cột đơn vị lưu lúc bán — orders.js:1293). `Reports.jsx:269` → `{p.unit || 'phần'}`.
- Báo cáo Gói (414 tổng "Còn lại", 445 mỗi khách): CỘNG nhiều gói (đơn vị có thể khác nhau, dữ liệu không trả đơn vị gói) → "phần".
- K4: `Settings.jsx` 151/278/280 'túi' = giá trị MẶC ĐỊNH của ô đơn vị khi tạo gói (thẻ "Gói sản phẩm (tạm ngưng)"), không phải chữ hiển thị số lượng — giữ, ghi Phát hiện.
- B phương án (bỏ chữ đơn vị) bị loại: phiếu đòi dùng đơn vị khi rẻ.

## E. Tặng điểm vượt trần báo trước PIN
| | E1 (chọn) | E2 |
|---|---|---|
| Cách | TangKhach đọc `GET /settings/tang_tay_diem_toi_da` (cửa có sẵn, mọi nhân viên đăng nhập đọc được — settings.js:136) lúc mở hộp; vượt → chữ đỏ dưới ô + khoá nút (Tặng / Gửi duyệt) + chặn submit | thêm trường trần vào cửa `useCachLam` (server/viec/ — ngoài Phạm vi) |
| File · dòng | 1 file · ~8 dòng, 0 dòng máy chủ | ≥ 2 file |
- Không mở khoá mới cho nhân viên (cửa đã mở sẵn, chỉ đọc đúng khoá trần). Đọc hỏng / giá trị lạ → không khoá ở màn (máy chủ VẪN chặn VUOT_TRAN — tangTay.js:37).
- Hộp Tặng mount lại mỗi lần mở (Customers.jsx:407 `panel === 'tang'`) → đổi trần ở Cài đặt, mở lại thấy trần mới.

## Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_LOINHO1.js`)
| Nghiệm thu | Ca |
|---|---|
| A ghép xong ≤ 5 s, không tải lại | A1 (khung mở, ghép lúc 3 s → 5 s thấy "Đã ghép: Máy A" + huy hiệu 1) · A2 (đóng khung rồi mới ghép → ≤ 5 s sau thấy) |
| A nhịp tắt khi rời màn, không tăng tải khi đã ghép | A3 (rời màn → 0 nhịp còn chạy) · A4 (đã ghép, khung đóng: 3 phút 50 s không gọi thêm) · A5 (đóng khung lúc đã ghép → về nhịp cũ) · A6 (đóng chưa ghép: quá 10 phút thì thôi hỏi mau) |
| A luồng cũ không đổi (K5) | A7 (chưa từng mở khung, chưa ghép: không hỏi mau) · A8 (nhịp 4 phút vẫn còn — mã hết hạn tự đổi) · A9 (Đổi mã → doiMa) · A10 (menu Thêm › Màn khách mở khung → hỏi mau) |
| B mọi chữ thấy được là "Giờ vàng" | B1 mặc định · B2 tờ in thật (`dungHoaDon` mẫu Flash) · B3 nhãn Cài đặt / Xem trước · B4 quét chữ client/src không còn "Flash" · B5 chữ đã lưu = mặc định cũ → chữ mới · B6 (K5) chữ chủ quán tự gõ giữ nguyên (kể cả có chữ Flash, chuỗi rỗng) |
| C "107.750đ" ở máy en-US | C1 quét client/src: 0 `toLocaleString` / `Intl.NumberFormat` thiếu 'vi-VN' · C2 máy đặt en-US: dinhDangTien(107750) = "107.750đ" · C3 8 file dùng `dinhDangTien` (không hàm thứ hai) |
| D đơn vị món | D1 máy chủ: top_products mang `unit` của dòng bán (ly / hũ) · D2 Reports.jsx không còn "túi" cứng, có `p.unit` + "phần" |
| E báo trước PIN | E1 vượt trần (60 > 50) → chữ đỏ + nút khoá + submit không mở PIN · E2 ngay trần (50) → được · E3 đọc hỏng → không khoá (máy chủ vẫn chặn) · E4 đọc đúng khoá trần |

Đột biến `dot_bien.py` (VS- / BV- cho mỗi chỗ vá) — bảng ở `trang_thai.md`.

## Đường song song đã canh (K4)
- A: hai nhịp (4 phút của hook + nhịp chờ ghép) — cleanup cả hai; `moKhi` (menu Thêm) là đường mở khung thứ hai.
- B: chữ bill có 3 nơi đọc — tờ in (dungHoaDon), Xem trước (InvoicePreview qua dungHoaDon + nhãn ⚡), màn Cài đặt (NHOM_CHU); màn khách (TrangRanh) đã "Giờ vàng".
- C: 10 chỗ / 8 file; `Intl.NumberFormat` 2 chỗ đã đúng.
- D: 3 chỗ "túi" ở Reports.jsx.
- E: hai nút (Tặng — PIN / mật khẩu; Gửi duyệt) cùng một form → khoá ở MỘT vị từ `vuotTran` cho cả nút lẫn submit.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
A7 · A8 · A9 · A10 · B6 · E2 (đúng trần) · E3 (không đọc được trần) · voucher (kiểu voucher không xét trần điểm).

## F. Câu hỏi 1 đã duyệt (22.12) — ba câu máy chủ + hợp đồng v66
- **Phương án A (chọn):** đổi chữ 3 câu tại chỗ — `orders.js` ~871 (voucher % lúc Giờ vàng, không mã), ~1638 `VOUCHER_PHAN_TRAM_FLASH`, `nhanDiem.js` ~31
  `DON_FLASH_KHONG_DIEM` — GIỮ mã. Hợp đồng: dòng chép câu nhanDiem (mục `ly_do_diem`), `PHIEN_BAN` 65 → 66 ở CẢ dòng đầu lẫn khối máy đọc (`"phien_ban"` —
  `thu_HOPDONG_KH.js` so hai chỗ bằng nhau), nhật ký `- v66 ·`. Bài cũ khoá `PHIEN_BAN: 65` chính xác: phiếu kể 3, grep thấy **4** (`thu_GIOVANG1` C24,
  `thu_TANGTAY1` N5d, `thu_DIEMHESO2` A4, **`thu_DIEMHESO3` A2**) — cùng loại, sửa cả 4 (LUAT §6.7/6.8). `thu_VOUCHER2` V3-7e khoá đúng câu ~1638 → đổi câu
  (bài sửa thường, đỏ trên gốc). Ước: 3 dòng code, ~6 dòng hợp đồng, ~6 dòng bài cũ, ~40 dòng bài mới, thư `thu_app_kh.md`.
- **Phương án B:** gom chữ "Giờ vàng" vào một hằng số trong `server/utils/` rồi ghép vào 3 câu — thêm import ở 2 file, câu khó đọc / khó grep, hợp đồng vẫn phải
  chép câu đầy đủ. Bỏ.
- **Ca thử mới (`thu_LOINHO1.js`):** B9 quét `server/` — chuỗi có khoảng trắng chứa chữ "flash" đứng riêng (bỏ chú thích; `flash_` là tên cột) → 0; ngoại lệ:
  dòng `console.*` (log, người dùng không thấy) và đúng dòng seed `database.js` (ngoài Phạm vi — B5/B8 khoá: bill đọc thành chữ mới). B10 `tinhDiemNhanMa` THẬT với
  đơn có `flash_discount` → 400, mã `DON_FLASH_KHONG_DIEM`, câu mới; ~1638 cặp mã `VOUCHER_PHAN_TRAM_FLASH` + câu mới. B11 hợp đồng: `PHIEN_BAN: 66` + `"phien_ban": 66`,
  nhật ký v66 nêu LOI-NHO-1, câu nhanDiem trong hợp đồng = câu trong code, không còn "Flash sale" trong câu chép. B12 (K5) câu ~871 qua `LY_DO_NGAN` / `lyDoNgan`
  THẬT của `donApp.js` vẫn ra "vì mã giảm giá không còn dùng được".
- **Đường song song (K4):** `donApp.js` `LY_DO_NGAN` phân loại câu ~871 theo chữ "voucher" (lời cho App khi phiên hỏng) → câu mới giữ chữ "voucher" (B12);
  `thu_HOPDONG_KH.js` v61b so (mã, câu) của `nhanDiem.js` với "Ghi chú v61" → sửa đúng dòng đó; `thu_CKNOIDUNG1.js` L14 dùng câu cũ làm ĐẦU VÀO cố định (không đọc
  code, xanh dù code đổi) → không đụng (đổi là "bài thử cũ sửa" xanh trên gốc); client không so chữ câu lỗi (B4 sạch); `database.js` seed + log ngoài Phạm vi.
- **Luồng hợp lệ (K5):** App so MÃ lỗi → mã giữ nguyên (B10, B11); App cũ hiện nguyên câu máy chủ trả → tự thấy chữ mới; lý do ngắn khi phiên App hỏng giữ đúng loại (B12);
  đơn Giờ vàng vẫn 0 điểm, voucher % vẫn bị chặn (chỉ đổi chữ — B10 kiểm 400).
- **LUAT_XAY_APP §9 (main #257):** máy này KHÔNG đọc được (người gác chỉ cho fetch nhánh việc; nhánh việc tách trước #257) — làm theo câu tóm trong phiếu "không ảnh hưởng
  hệ thống đang chạy": chỉ đổi chữ, không đổi mã / trường / cửa, App cũ chạy nguyên.

### F — đính chính sau soát vòng 2 (22.12)
- Tên ca: B10 = câu + mã ~871 / ~1638 đọc trong `orders.js` (tĩnh); B13 = `tinhDiemNhanMa` THẬT; B12 = `lyDoNgan` THẬT (donApp.js nay xuất hàm — bỏ cắt nguồn + `new Function`).
- Đường câu ~871 ra App: ngoài phiên hỏng (`lyDoNgan` → lời ngắn), App báo giá / `POST /don` nhận NGUYÊN câu ở `ma_giam_loi` `{ MA_KHONG_AP_DUNG, error }`
  (`donApp.js` `baoGia` chép `ct.body.error`) — kế hoạch bản đầu bỏ sót (K1). Khoá bằng ca THẬT `thu_VOUCHER2.js` H3-GV (báo giá App, mã chung % lúc Giờ vàng).
- Phiếu C "mọi số tiền / số điểm": thêm `dinhDangSo` trong `utils/hoaDon.js` (dinhDangTien = dinhDangSo + "đ" — vẫn MỘT hàm), số điểm ở 13 chỗ + bill (`soDiem`,
  giữ dấu trừ "-" cũ) đi qua nó. Ca C5 (quét "{…} điểm"), C6 (ô Điểm thẻ khách), C7 (hàm + bill thật).
- `sach` của bài: "/*" chỉ là chú thích khi đứng sau khoảng trắng / dấu code (ca S1) — bản cũ nuốt chuỗi 'image/*' và đoạn code sau nó.
- Hợp đồng: `NGAY` 2026-12-22 cùng lần lên v66; nhật ký v66 nói đúng `ma_giam_loi.error`, `vouchers_xet[].ly_do` / `voucher_loi[].error`, số điểm bill.
