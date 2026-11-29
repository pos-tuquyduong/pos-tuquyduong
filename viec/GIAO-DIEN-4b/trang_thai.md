# GIAO-DIEN-4b — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/GIAO-DIEN-4b`; fetch xong: HEAD = FETCH_HEAD = `3bf5df5` (hai SHA bằng nhau, không cần kéo). Kho lúc mở là kho nông (không thấy `cbbb809`, làm `thu_BH2` G1 và `thu_NDAPI1` A2 đỏ) → chạy `git fetch --unshallow origin viec/GIAO-DIEN-4b` (chỉ tải thêm lịch sử), hai bài đó hết đỏ.
```
3bf5df5 PHIEU: GIAO-DIEN-4b — Kho theo mau, vai tro tieng Viet, chip nhom mot hang dien thoai, bo emoji man hay dung — chat ban 42
d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2
723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42
```

## Câu hỏi
(không có)

## Phát hiện
1. **Phiếu ghi sai tên lớp ở B2 (K1).** Phiếu và D1 nói hàng nhóm món là `.bh-chip-hang`. Đọc code: hàng nhóm món là `.bh-hang-tren` (banHang.css:21, BanHangMoi.jsx:356) với chip `.bh-tab`. `.bh-chip-hang` là chip ghi chú ly / voucher / màn kết thúc / kiểu màn (BanHangMoi.jsx:496, ChipVoucher.jsx:7, KhungChonMon.jsx:71, ManKetThuc.jsx:52,65) trong cửa sổ nhỏ — để `nowrap` sẽ giấu chip ngoài mép màn. Đã làm đúng Ý phiếu (hàng nhóm một dòng vuốt ngang ≤ 768 px) trên `.bh-hang-tren`; `.bh-chip-hang` giữ nguyên và có ca khoá (B2e). Chủ quán / chat soát xem lại cách ghi trong phiếu.
2. **Vòng tiến độ ở "Việc hôm nay" và vạch tồn theo tỉ lệ (mẫu GIAO-DIEN-4)** không làm: vạch theo % cần chọn "đầy = bao nhiêu" (quyết định nghiệp vụ). Đã làm vạch đáy thẻ CSS thuần: vàng khi dưới tối thiểu, đỏ khi âm (dùng hai lớp `kho-vang` / `kho-am` có sẵn ở TonKho.jsx).
3. **Tờ in phiếu kho** (`XemPhieu.jsx`: 2 ô ☐ ở dòng "tổng cần lấy", `inPhieuKho.css`) giữ nguyên theo A4. Chữ "Thực ra: ________" cũng giữ.
4. Mũi tên `←` `→` `↑` `↓` còn ở nút Quay lại / Lên / Xuống (Kho/index.jsx, KiemKe, NhapSx, PhatSinh, NhanHang, CaiDatKho): không phải emoji → không đổi; bài thử không tính chúng.
5. Còn emoji ngoài phạm vi phiếu (để GIAO-DIEN-4c): Settings.jsx, CaiDat/**, Customers.jsx, GiaoHang/**, các file in — chưa quét lại số dòng.
6. Cổng `cong_cu/gia_lap/*` (chay.js / bat_bien.js / kich_ban.js) không nằm trong Phạm vi `cong_cu/thu_*.js`; không phải sửa chúng (npm test và `--day-du` xanh).
7. `Layout.jsx` có thêm `⏳` ở dải "việc kho chờ gửi" (dòng 115, ngoài danh sách phiếu nhưng trong Phạm vi) → đã đổi sang icon Clock; hàm `tenVaiTro` được `export` từ Layout.jsx để bài thử dựng thật (react-refresh chỉ ảnh hưởng nóng-tải khi dev).

## Quyết định
- ✓ / ✕ (C1) chọn MỘT cách: icon lucide `Check` / `X` cỡ `1em` lớp `.ic` (index.css), giữ nguyên chữ trên nút. Emoji nằm trong câu / placeholder / `<option>` / `confirm()` → bỏ hẳn.
- DoiSoat: bỏ chấm 🔴🟡🟢; bảng `KET` thành `[chữ, màu]` để vẫn thấy màu (ca C1f).
- Orders `getPaymentIcon` trả icon lucide; nhãn tab và nhãn lọc đơn "Đã TT" thành JSX `<>icon + chữ</>`; `key`, `count` không đổi (ca C1d).
- Biến màu mới ở `:root`: `--vang-nhat --vang-dam --do-nhat --luc --luc-nhat` (giá trị lấy từ mẫu GIAO-DIEN-4); `kho.css` không còn mã hex nào (ca A3a).

## Bảng "chỗ vá → đột biến" (viec/GIAO-DIEN-4b/dot_bien.py — 48 đột biến, BẮT 48 · SỐNG 0 · LẠC 0 · HỎNG 0; đối chứng bản chưa đột biến XANH)
| Chỗ vá | Đột biến |
|---|---|
| Kho/index.jsx TieuDeMan | BV-kho-tieu-de-emoji-lai |
| .kho-tab / .on | BV-tab-on-lai-xanh-ngoc · VS-tab-on-do-ma-roi · BV-tab-nen-trang · VS-tab-dien-thoai-xuong-dong · VS-tab-may-tinh-het-xuong-dong |
| thẻ / nhãn / vạch / tiêu đề khối | BV-kho-chon-lai-xanh · VS-the-bo-10px · BV-the-nen-trang · BV-nhan-ton-het-xanh · VS-nhan-ton-duoi-nguong-do · VS-vach-ton-am-mau-vang · BV-vach-ton-vang-mat · BV-kho-muc-mat-playfair · VS-kho-muc-chu-den · VS-kho-rai-ma-hex · BV-bo-bien-luc-nhat |
| emoji trong Kho/* | BV-kho-dau-tich-lai · VS-kho-emoji-viet-escape · VS-kho-emoji-canh-bao-lai · VS-kho-xoa-nham-o-in · VS-kho-doi-nham-o-in-sang-icon |
| vai trò (Layout) | BV-vai-tro-lai-tieng-anh · BV-vai-tro-hai-bang · VS-vai-tro-la-thanh-rong · VS-vai-tro-la-thanh-nhan-vien · VS-vai-tro-khong-hasOwn · VS-vai-tro-chua-co-thanh-null · VS-vai-tro-sai-ten |
| hàng nhóm một dòng | BV-chip-nowrap-ngoai-media · BV-chip-het-nowrap · BV-chip-het-vuot-ngang · BV-chip-het-an-thanh-cuon · VS-chip-bo-flex-none · VS-chip-ep-flex-none-ca-may-tinh · VS-sua-nham-chip-hang-ghi-chu · VS-chip-hang-nhom-doi-ten-lop |
| emoji 6 file C + Layout | BV-orders-bieu-tuong-lai-emoji · VS-orders-emoji-viet-escape · BV-doisoat-chuoi-lai-emoji · VS-doisoat-ket-mat-mau · BV-layout-dong-ho-lai-emoji · BV-donapp-chuong-lai-emoji · VS-reports-quen-import-Check · VS-chu-nut-bi-doi · VS-loc-don-doi-key · VS-orders-nhanh-cho-thu-mat |
| nối vào bộ kiểm | BV-bo-noi-bo-kiem |
Lần chạy đầu có 1 đột biến SỐNG (VS-chip-ep-flex-none-ca-may-tinh: B2c chỉ đọc selector `.bh-hang-tren .bh-tab`, bỏ sót quy tắc gốc `.bh-tab`) → sửa B2c (đọc cả `.bh-tab`) rồi chạy lại: BẮT.

## Dựng chrome (D4) — ảnh lưu cùng thư mục
`kho_viec_*`, `kho_ton_*`, `kho_phache_*`, `banhang_*` ở 390 / 820 / 1280 px (390 px: deviceScaleFactor 2). Chạy trên `client/dist` thật, API GIẢ (route mock — không có máy chủ / dữ liệu thật). scrollWidth = bề rộng màn ở cả 12 ảnh (ĐẠT); 390 px: hàng nhóm món cao 46 px, cuộn ngang được; chữ vai trò thanh bên "Chủ quán" ở 820 / 1280 (và trong hàm). Không có lỗi trang.

## Kiểm
- `node cong_cu/thu_GIAODIEN4b.js` 42 đạt · 0 hỏng; thu_GIAODIEN3 + thu_GIAODIEN4 xanh (nằm trong `npm test`).
- `cong_cu/thu_GOI1.js` 115 đạt · 0 hỏng sau khi sửa B1g, B2c (bản mới đỏ trên gốc, xem bang_chung_do.txt).
- `bash ban_mau_pos/chay_thu.sh`: 186 đạt · 0 hỏng (không sửa bản mẫu).
- `(cd client && npm run build)` xong, `client/dist` đã commit (bbbd8d03).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 141 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn, không do việc này).
- File Cấm không đổi: `git diff --stat 3bf5df5 HEAD -- server ban_mau_pos Customers.jsx GiaoHang Settings.jsx CaiDat InvoicePrint.jsx InPhieu.jsx InvoicePreview.jsx Kho/inPhieuKho.css` → rỗng.

## Nghiệm thu từng mục
- A1 TieuDeMan + Package → ca A1a, A1b · A2 chip đỏ / một hàng / xuống dòng ≥ 769 → A2a–A2f · A3 thẻ giấy, nhãn, vạch, Playfair, biến → A3a–A3g · A4 emoji + giữ ô in → A4a, A4b
- B1 vai trò một bảng → B1a–B1e + ảnh (chữ "Chủ quán") · B2 chip một dòng → B2a–B2f + đo thật 390 px (46 px cao, cuộn được)
- C1 hết emoji 6 file + Layout → C1a–C1f · C2 sửa thu_GOI1 (SỐ CA 115)
- D1 bài thử + 48 đột biến + đối chứng · D2 chay_thu.sh 186/0 · D3 build + `--day-du` · D4 ảnh (API giả) · D5 để chủ quán thử tay: (1) điện thoại — Kho: nút đang chọn đỏ, không emoji, thẻ giấy; (2) điện thoại — Bán hàng: hàng nhóm món một dòng, vuốt ngang được; (3) máy tính: dưới tên hiện "Chủ quán".
