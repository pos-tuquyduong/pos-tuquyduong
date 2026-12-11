# GIAM-DOT-1 — trạng thái

## Bước 1 · đối chiếu bản chụp (11.12.2026)
- Nhánh: `viec/GIAM-DOT-1` · cây sạch · `git fetch origin viec/GIAM-DOT-1` xong.
- HEAD `5fcf2ed` · FETCH_HEAD `5fcf2ed` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  5fcf2ed PHIEU: GIAM-DOT-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
  1ea7b8c Merge pull request #209 from pos-tuquyduong/viec/CAN-DUYET-2
  9cbd0c9 PHIEU: CAN-DUYET-2 — đánh lại bước 078, HEAD ĐÃ KIỂM 98f51100
  ```
- Có commit `PHIEU: GIAM-DOT-1` (5fcf2ed).

## Bước 2–3 · đọc + kế hoạch
- Đã đọc code thật của mọi đường bị đụng (file:dòng ở `ke_hoach.md` mục 1).
- KHÔNG đọc được demo của chủ quán (artifact 5h54RfbWYb2SpTpVuJPo5t): người gác chặn công cụ đọc artifact (`[CC-LA]`). Bố cục màn Cài đặt
  bám chữ trong phiếu; chỗ cần demo ghi ở câu Q5 của kế hoạch.
- Việc TIỀN, phiếu "CHỜ DUYỆT KẾ HOẠCH" → viết `ke_hoach.md`, nhờ agent phụ soát 4 câu, commit, push, **DỪNG chờ chat duyệt**.

## Câu hỏi
Xem `ke_hoach.md` mục 0 — 7 câu MỚI (Q1–Q7), mỗi câu có đề xuất; chat duyệt "theo đề xuất" là máy làm tiếp.

## Soát kế hoạch (agent phụ, chỉ đọc)
- Không file ngoài Phạm vi. Nhận: ghi giá cuối vào `tier_unit_price` (bớt sửa 6 chỗ đọc giá), Q2 đổi đề xuất thành không topping, thêm 2 đường
  song song (trần mã orders.js:938, nền mã Ahamove :948), câu đọc kênh mới lúc chốt phiên, bản in dự phòng, 12 ca + 13 đột biến — chi tiết `ke_hoach.md` mục 9.
- DỪNG — chờ chat duyệt kế hoạch (Q1–Q7).

## Làm tiếp sau duyệt (11.12.2026, lượt `tiep`)
- Nhánh `viec/GIAM-DOT-1`, cây sạch; hook mở phiên đã kéo 6511ef6 → 05f69d2. HEAD `05f69d2` = FETCH_HEAD `05f69d2`.
  ```
  05f69d2 PHIEU: GIAM-DOT-1 — chat duyệt kế hoạch (Q2 topping CÓ, còn lại đồng ý đề xuất)
  6511ef6 GIAM-DOT-1: kế hoạch (chờ chat duyệt) + trạng thái bước 1
  5fcf2ed PHIEU: GIAM-DOT-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
  ```
- Duyệt: Q1, Q3–Q7 theo đề xuất; **Q2 = CÓ** (topping vào đợt như Giờ vàng; menu App topping + ca B16).
- Kho mở ở dạng NÔNG làm 4 phép đọc lịch sử git đỏ oan (thu_BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2, thu_cong) → `git fetch -q --unshallow origin viec/GIAM-DOT-1`
  (chỉ tải lịch sử, không đổi file) rồi chạy lại: hết đỏ.

## Bước 4–6 · bài thử, sửa, kiểm (11.12.2026)
- Bài mới `cong_cu/thu_GIAMDOT1.js` (82 ca, A–F + K1 đối chứng). Gốc 05f69d2: 3 đạt · 79 hỏng; HEAD: 82 đạt · 0 hỏng — chi tiết `bang_chung_do.txt`.
- 11 bài cũ đổi đúng dòng danh sách (LUAT §6.7: trường menu App `dot`, `gia_dot`, `uu_dai`; nhãn `mk_dot`) và số nút / quyền của nút "Đợt giảm giá"
  (LUAT §6.8 — chủ quán duyệt Q5): mỗi bài đỏ trên gốc, xanh trên HEAD, có `SỐ CA`. Không bài nào thuộc `## Bài thử cũ sửa` (bản gốc của chúng đỏ
  trên code mới).
- thu_KHAPI2 A5 đỏ khi đổi tên biến `tier` → `tierRow` (phép tĩnh tìm `tiLeHangMon(tier, it.is_special_group)`) — K2: truy nguyên, trả tên biến
  về `tier`, không sửa bài.
- thu_SAOLUU2 D2 (bài cũ, không sửa) bắt đúng lỗi thật: hai bảng mới chưa có trong `BACKUP_TABLES` → thêm vào `server/routes/backup.js`;
  `pos_dot_giam_mon` đổi sang khoá `id` riêng + `UNIQUE (dot_id, product_id)` để sao lưu / khôi phục theo khoá `id` như mọi bảng.
- thu_GIAODIEN5 E1a bắt mã màu hex trong DotGiam.jsx → chỉ dùng `var(--vang)` / `var(--vang-dam)`.
- thu_CHUKHACH1 D1/D2/D4 (stub taoDon không có `dot`) → `ct.dot || []` ở manKhach.js và donApp.js.
- Gom chặn "dòng không giảm" về MỘT chỗ: `banGia` (uuDai.js) bỏ qua dòng `khong_giam` và dòng giá 0 (lấy từ gói); `dotCua` (orders.js) chỉ tra
  theo product_id (dòng thẻ / gói / nạp mang id âm → không bao giờ trong đợt). Khoá bằng B19 / B19b.
- `npm test -- --day-du`: PASS 220 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 GET ghi — có sẵn từ trước, không thuộc việc này).
- `(cd client && npm run build)` đã chạy, dist commit cùng src. `bash ban_mau_pos/chay_thu.sh`: 235 đạt · 0 hỏng (số phép không giảm).
- `node cong_cu/thu_HOPDONG_KH.js`: 189 đạt · 0 hỏng (hợp đồng v48 TẠM).

## Chỗ vá → đột biến (`viec/GIAM-DOT-1/dot_bien.py`, 73 đột biến · BẮT 73 · đối chứng XANH 82/0)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| uuDai.js `banGia` luật B (tích / không tích / bằng / làm tròn theo ly / khong_giam / giá 0) | VS-TICH-MIN (B2) · VS-KHONG-TICH-CHONG (B3) · VS-HANG-TREN-GOC (B2) · VS-BANG-LAY-HANG (B4) · VS-DOT-TREN-TONG (B5b) · BV-KHONG-GIAM (B19) · VS-GIA-0 (B19b) |
| uuDai.js `tinhUuDai` mã / voucher / Q4 sau đợt | VS-MA-TREN-GOC (B9) · VS-MA-MOT-MON-GOC (C8b) · VS-VOUCHER-TREN-GOC (B9d) · VS-VOUCHER-CON-GOC (B9c) · VS-Q4-BO-DOT (B10) |
| giaHang.js `chonGioVang` (Q1) | VS-GV-LUON-THANG (B7) · VS-GV-BANG-THANG (B6c) · VS-GV-KHONG-LUOT-HAI (B8) · VS-GV-BO-HANG (B7c) |
| dotGiam.js `docDotChay` (ngày VN, kênh, bật, chọn đợt) | VS-NGAY-DAU · VS-NGAY-CUOI (B12) · VS-KENH-MOI-KENH (B11) · VS-KENH-BO-CA-HAI (B1) · VS-HAI-DOT-THAP · VS-HAI-DOT-MOI (B13) · BV-TAT (B11) |
| dotGiam.js `kiemDot` / `canhBaoTrung` / `luuDot` | VS-PT-0 · VS-PT-91 · VS-PT-LE (A2) · VS-PT-90-CHAN (A2b) · BV-KIEM-NGAY (A2c) · BV-KIEM-MON · BV-MON-LAP (A2e) · VS-MAC-DINH-KHONG-TICH (A1b) · BV-CANH-BAO (A4) · VS-CANH-BAO-KENH (A4c) · VS-CANH-BAO-NGAY (A4b) · BV-GIAO-DICH-XOA (A6) · BV-404 (A6b) |
| routes/dotGiam.js cổng | BV-QUYEN (A3) · BV-VAI-TRO (A3b) |
| orders.js taoDonGoc | BV-DOT-TAODON (B1) · VS-FLASH-CONG-DOT (B6) · VS-GV-KHONG-XET-DOT (B7) · VS-KENH-LUON-QUAY (B17b) · BV-NGAY-PHIEN (B18) · BV-TIER-GIA-CUOI (B2) · BV-GHI-DONG-DOT (C1) · BV-TRAN-MA (B20, đột biến kép — lớp chặn thứ hai) · BV-TONG-DOT (B1) · BV-DISCOUNT-DOT (C1) |
| giuCho.js / donApp.js / manKhach.js (kênh, báo giá App, màn khách) | BV-KENH-CHOT (B17c) · BV-KENH-TAO-PHIEN (B17b) · BV-KENH-BAO-GIA (B17b) · BV-BAO-GIA-DONG (C9) · BV-MAN-KHACH (C11) |
| hoaDon.js (máy chủ + client) / tienDaTra.js / doiSoat.js / doiSoatDot.js | BV-GIAM-MA-HOA-DON · BV-HOA-DON-DOT · VS-PHAN-TRAM-GOC (C2) · BV-BILL-DONG (C3) · BV-TIEN-DA-TRA (C8) · BV-DOI-SOAT · VS-DOI-SOAT-HUY (D1) · BV-DOI-SOAT-MAN (D2) |
| products.js / kh/index.js (menu quầy, menu App) | BV-PRODUCTS (E2) · VS-PRODUCTS-KENH (E2b) · BV-MENU-GIA-HANG (F1) · BV-MENU-UU-DAI (F1b) · VS-MENU-UU-DAI-BO-GV (F1c) · BV-MENU-TOPPING (F1e) |
| BanHang/tinh.js · bản mẫu · CaiDat/dotGiamTinh.js | VS-TINH-TICH-MIN · BV-TINH-DOT (E3) · BV-BAN-MAU-CHIP · BV-BAN-MAU-GIO (E1) · VS-MAN-DOT-KHONG-TICH · VS-MAN-DOT-NGUONG (A7) |
| orders.js nền mã Ahamove (`maAha` trừ `giamDot`) | **CHƯA KIỂM** — cần dựng báo phí giao + kho mã Ahamove; không đột biến |
| backup.js hai bảng mới | bài cũ thu_SAOLUU2 D2 (đã đỏ thật khi thiếu — không đột biến riêng) |

Tên đột biến (đủ): VS-TICH-MIN VS-KHONG-TICH-CHONG VS-HANG-TREN-GOC VS-BANG-LAY-HANG VS-DOT-TREN-TONG BV-KHONG-GIAM VS-GIA-0 VS-MA-TREN-GOC
VS-MA-MOT-MON-GOC VS-VOUCHER-TREN-GOC VS-VOUCHER-CON-GOC VS-Q4-BO-DOT VS-GV-LUON-THANG VS-GV-BANG-THANG VS-GV-KHONG-LUOT-HAI VS-GV-BO-HANG
VS-NGAY-DAU VS-NGAY-CUOI VS-KENH-MOI-KENH VS-KENH-BO-CA-HAI VS-HAI-DOT-THAP VS-HAI-DOT-MOI BV-TAT VS-PT-0 VS-PT-91 VS-PT-LE VS-PT-90-CHAN
BV-KIEM-NGAY BV-KIEM-MON BV-MON-LAP VS-MAC-DINH-KHONG-TICH BV-CANH-BAO VS-CANH-BAO-KENH VS-CANH-BAO-NGAY BV-GIAO-DICH-XOA BV-404 BV-QUYEN
BV-VAI-TRO BV-DOT-TAODON VS-FLASH-CONG-DOT VS-GV-KHONG-XET-DOT VS-KENH-LUON-QUAY BV-NGAY-PHIEN BV-TIER-GIA-CUOI BV-GHI-DONG-DOT BV-TRAN-MA
BV-TONG-DOT BV-DISCOUNT-DOT BV-KENH-CHOT BV-KENH-TAO-PHIEN BV-KENH-BAO-GIA BV-BAO-GIA-DONG BV-MAN-KHACH BV-GIAM-MA-HOA-DON BV-HOA-DON-DOT
VS-PHAN-TRAM-GOC BV-BILL-DONG BV-TIEN-DA-TRA BV-DOI-SOAT VS-DOI-SOAT-HUY BV-DOI-SOAT-MAN BV-PRODUCTS VS-PRODUCTS-KENH BV-MENU-GIA-HANG
BV-MENU-UU-DAI VS-MENU-UU-DAI-BO-GV BV-MENU-TOPPING VS-TINH-TICH-MIN BV-TINH-DOT BV-BAN-MAU-CHIP BV-BAN-MAU-GIO VS-MAN-DOT-KHONG-TICH VS-MAN-DOT-NGUONG

## Phát hiện
- Người gác chặn tạo `ban_mau_pos/thu/thu_dot.js` (G-LUAT: file luật chỉ sửa được khi Phạm vi ghi ĐÚNG TÊN file, phiếu ghi glob `ban_mau_pos/**`)
  → ca bản mẫu E1/E1b/E1c đặt trong `cong_cu/thu_GIAMDOT1.js`, chạy script bản mẫu trong ngữ cảnh riêng y khuôn `ban_mau_pos/thu/*.js`.
  Đề xuất phiếu sau: ghi đúng tên `ban_mau_pos/thu/thu_dot.js` vào Phạm vi để dời ca về bộ 235 phép của bản mẫu.
- `thu_GIAMDOT1.js` chưa nằm trong `kiem_tra_truoc_khi_giao.js` (file ngoài Phạm vi) → `npm test` CHƯA chạy bài này. Đề xuất (chat duyệt):
  thêm `chayBaiThat('cong_cu/thu_GIAMDOT1.js')` như các bài thu_* khác.
- `server/utils/manKhach.js` trang "Thực đơn" của màn khách vẫn in giá gốc (không chip đợt) — ngoài nghiệm thu (A–H không nhắc màn khách thực đơn).
- `server/routes/reports.js` báo cáo `by_code` cộng `SUM(discount)` — nay `discount` của đơn GỒM giảm đợt, nên cột "giảm theo mã" của đơn có mã + đợt
  sẽ gồm cả tiền đợt. Màn Đối soát (nghiệm thu D) đã tách đợt riêng; báo cáo theo mã cũ ngoài nghiệm thu → ghi lại, chưa sửa.
- Số bước 083 và PHIEN_BAN v48 là TẠM (079–082 đang gộp) — chat đánh lại lúc gộp.
