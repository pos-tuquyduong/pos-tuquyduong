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
- [lần đầu — số hiện hành: 91 ca, xem "Vòng sửa 1"] Bài mới `cong_cu/thu_GIAMDOT1.js` (82 ca, A–F + K1 đối chứng). Gốc 05f69d2: 3 đạt · 79 hỏng; HEAD: 82 đạt · 0 hỏng — chi tiết `bang_chung_do.txt`.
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

## Chỗ vá → đột biến (`viec/GIAM-DOT-1/dot_bien.py`, sau soát vòng 2: 86 đột biến · BẮT 86 · đối chứng XANH GIAMDOT1 91/0 + GIAOMA1 103/0 — lần đầu 73 / 73, 82/0)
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
| orders.js nền mã Ahamove (`maAha` trừ `giamDot`) | BV-AHA-NEN (bài thu_GIAOMA1, ca S5 — soát vòng 2; trước đó ghi nhầm CHƯA KIỂM) |
| backup.js hai bảng mới | bài cũ thu_SAOLUU2 D2 (đã đỏ thật khi thiếu — không đột biến riêng) |
| (vòng 1) dotGiam.js `kiemDot` đợt tắt / bật (`conBan`) | VS-TAT-VAN-KIEM-BAN · VS-BAT-BO-KIEM-BAN (A2h) |
| (vòng 1) client/src/utils/hoaDon.js `tienDuPhong` · InvoicePreview.jsx (3 chỗ gọi) · InvoicePrint.jsx (chép `giam_dot`) | VS-DU-PHONG-BO-DOT (C12) · BV-DU-PHONG-GOI · BV-IN-MAP-DOT (C12b) |
| (vòng 1) BanHang/tinh.js `dongGioMoi` · `toppingMoi` · `nhanDot` · `dongUuDaiDot` | BV-GIO-DOT · BV-TOPPING-DOT (E4) · VS-CHIP-LUON-RONG · BV-UU-DAI-DONG (E4b) |
| (vòng 1) BanHangMoi.jsx (giỏ, giá thẻ món, chip, dòng Ưu đãi) · KhungChonMon.jsx (topping) | BV-GIO-GOI · BV-GIA-THE-MON · BV-KHUNG-TOPPING (E4c) |
| (vòng 1) dotGiam.js `dsDot` / `dangDot` (GET danh sách 2 câu) | không đụng tiền — khoá bằng A1 / A6 (đọc GET) |
| (vòng 1) đường huỷ / đền thật (không sửa code — ca phủ) | C6 · C7 (BV-TIER-GIA-CUOI làm C7 đỏ) · D1b |

Tên đột biến (đủ): VS-TICH-MIN VS-KHONG-TICH-CHONG VS-HANG-TREN-GOC VS-BANG-LAY-HANG VS-DOT-TREN-TONG BV-KHONG-GIAM VS-GIA-0 VS-MA-TREN-GOC
VS-MA-MOT-MON-GOC VS-VOUCHER-TREN-GOC VS-VOUCHER-CON-GOC VS-Q4-BO-DOT VS-GV-LUON-THANG VS-GV-BANG-THANG VS-GV-KHONG-LUOT-HAI VS-GV-BO-HANG
VS-NGAY-DAU VS-NGAY-CUOI VS-KENH-MOI-KENH VS-KENH-BO-CA-HAI VS-HAI-DOT-THAP VS-HAI-DOT-MOI BV-TAT VS-PT-0 VS-PT-91 VS-PT-LE VS-PT-90-CHAN
BV-KIEM-NGAY BV-KIEM-MON BV-MON-LAP VS-MAC-DINH-KHONG-TICH BV-CANH-BAO VS-CANH-BAO-KENH VS-CANH-BAO-NGAY BV-GIAO-DICH-XOA BV-404 BV-QUYEN
BV-VAI-TRO BV-DOT-TAODON VS-FLASH-CONG-DOT VS-GV-KHONG-XET-DOT VS-KENH-LUON-QUAY BV-NGAY-PHIEN BV-TIER-GIA-CUOI BV-GHI-DONG-DOT BV-TRAN-MA
BV-TONG-DOT BV-DISCOUNT-DOT BV-KENH-CHOT BV-KENH-TAO-PHIEN BV-KENH-BAO-GIA BV-BAO-GIA-DONG BV-MAN-KHACH BV-GIAM-MA-HOA-DON BV-HOA-DON-DOT
VS-PHAN-TRAM-GOC BV-BILL-DONG BV-TIEN-DA-TRA BV-DOI-SOAT VS-DOI-SOAT-HUY BV-DOI-SOAT-MAN BV-PRODUCTS VS-PRODUCTS-KENH BV-MENU-GIA-HANG
BV-MENU-UU-DAI VS-MENU-UU-DAI-BO-GV BV-MENU-TOPPING VS-TINH-TICH-MIN BV-TINH-DOT BV-BAN-MAU-CHIP BV-BAN-MAU-GIO VS-MAN-DOT-KHONG-TICH VS-MAN-DOT-NGUONG
VS-TAT-VAN-KIEM-BAN VS-BAT-BO-KIEM-BAN VS-DU-PHONG-BO-DOT BV-DU-PHONG-GOI BV-IN-MAP-DOT BV-GIO-DOT BV-TOPPING-DOT VS-CHIP-LUON-RONG BV-UU-DAI-DONG
BV-GIO-GOI BV-GIA-THE-MON BV-KHUNG-TOPPING BV-AHA-NEN

## Soát lần 1 (`/ra-soat`, agent độc lập — chép nguyên văn)

KHÔNG ĐẠT

Tóm lại: mình không tìm thấy lỗi tính tiền nào. Luật B, Giờ vàng (Q1), mã / voucher sau đợt và mọi đường tạo đơn đều khớp số tính tay. Lý do KHÔNG ĐẠT: nghiệm thu C còn thiếu bài thử (huỷ đơn, hoàn điểm, đền, bản in dự phòng), D còn thiếu một phần, và có vài chỗ xử lý lỗi / quy trình cần sửa nhẹ (liệt kê dưới).

Đã chạy lại trong lượt này, số khớp hồ sơ:
- `node cong_cu/thu_GIAMDOT1.js` → 82 đạt · 0 hỏng.
- `dot_bien.py --goc 05f69d2` → 3 đạt · 79 hỏng (thoát 1).
- `dot_bien.py VS-GV-BO-HANG BV-KENH-CHOT BV-HOA-DON-DOT` → bắt 3/3, đối chứng xanh 82/0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 220 · FAIL 0 · CẢNH BÁO 1. Dòng 38 ghi "dist đã commit KHỚP với src hiện tại".
- `bash ban_mau_pos/chay_thu.sh` → 235 đạt · 0 hỏng.
- `thu_HOPDONG_KH.js` → 189 đạt · 0 hỏng.
- Cây vẫn sạch sau khi chạy.

```
LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_GIAMDOT1.js:456 (ca C5) — K3 (tên ca nói một đằng, máy kiểm một nẻo)
    - Tên ca ghi "(duyệt hoàn / đền / trừ điểm khi hoàn)" nhưng chỉ gọi tienDaTraTheoDong.
    - diemThat.js:92 (trừ điểm khi hoàn) và đường đền ở damages.js:186-206 không có ca nào chạy qua.
    - Kế hoạch mục 4/C5 hứa "huỷ cả đơn → hoàn đúng số đã thu"; mục 9.3 hứa thêm C6, C7, C12, B9b. Không có trong bài: grep "C6|C7|C12|B9b|InvoicePreview" = 0.
    - Ca huỷ duy nhất (dòng 486) chỉ UPDATE thẳng status, không đi qua đường huỷ thật.
 2. client/src/components/InvoicePreview.jsx:409-418 · InvoicePrint.jsx:300 — K3 / K4
    - Chỗ vá đụng tiền in trên bill dự phòng nhưng không có ca và không có đột biến.
    - Bảng "Chỗ vá → đột biến" (trang_thai.md:56-71) không liệt kê hai file này.
    - Tương tự cho BanHangMoi.jsx:497 / :566 (chip, dòng "Ưu đãi" ở giỏ) và KhungChonMon.jsx:34 (đợt của topping).
    - LUAT §6.2 đòi đột biến cho mọi chỗ vá của việc tiền.
 3. server/utils/dotGiam.js:59-62 (kiemDot) — K5 (chặn nhầm)
    - Lưu đợt luôn kiểm toàn bộ món "is_active = 1 AND price > 0", kể cả khi chỉ bấm Tắt (bat = false).
    - Đợt có một món đã ngừng bán / về giá 0 → PUT trả 400 DOT_MON_SAI. Chủ quán không Tắt được đợt cho tới khi tự tìm dòng "Món #id" (DotGiam.jsx:39) và bấm Bỏ.
    - Cách sửa: chỉ kiểm món còn bán khi đợt bật, hoặc chỉ kiểm món mới thêm.
 4. server/routes/kh/index.js:198-199 — K4 (đường song song xử lý lỗi khác nhau)
    - /menu thêm docGioVang() vào Promise.all, không try/catch. Lỗi đọc Giờ vàng làm cả menu App trả 500.
    - Trong khi orders.js:801-833 nuốt lỗi Giờ vàng ("coi như không flash, đơn vẫn chạy").
    - Trước việc này /menu không phụ thuộc Giờ vàng. Cách sửa: lỗi → gv = null, uu_dai chỉ còn phần đợt.
 5. Thứ tự commit — K6 (CLAUDE.md §9 "sửa bản mẫu TRƯỚC")
    - Bản mẫu c9088965 commit SAU mã thật 2920856e (chip ở màn Bán hàng).
    - ban_mau_pos.html:242 còn đổi NTL ton 0 → 12, ngoài việc thêm chip.
 6. viec/GIAM-DOT-1/trang_thai.md — LUAT §6.3
    - Chưa ghi kết quả `node tu_chay/cong.js chay`; chưa có `/soat-bao-mat` (phiếu ghi "Soát bảo mật: có").

NGHI NGỜ:
 - orders.js:794 và products.js:59 đọc đợt NGOÀI try. Chú thích nói đây là chủ ý: đọc hỏng thì đơn 500, không bán sai giá.
   Nhưng chay.js:6-7 hứa "bước nâng cấp hỏng → quầy vẫn mở". Bước 083 phải chép _sao_luu cho pos_orders và pos_order_items (hai bảng
   lớn nhất) lúc khởi động trên Turso. Nếu bước này hỏng thì GET /products, tinh-thu và POST /orders cùng 500 → quầy đứng hẳn.
   Rủi ro chưa đo được.
 - Mã giảm / voucher xét đơn tối thiểu trên tienMonThuong TRƯỚC đợt (orders.js:724, :1579).
   Ví dụ: mã tối thiểu 30.000 vẫn nhận Trà 35.000 → 28.000 sau đợt. Hôm nay với giá hạng cũng vậy, nhưng nên hỏi chủ quán.
 - D · "tổng thu không lệch": ca D1 (thu_GIAMDOT1.js:489) chỉ so tổng đơn và số đợt, không so tiền mặt / thực thu của tongHop.
   Chỉ thử kỳ "ngày" (tuần / tháng dùng cùng hàm, không có ca).
 - Q1 chọn Giờ vàng theo giá MỘT ly (giaHang.js:36, giaHangMon với SL 1), còn tinhUuDai tính hạng trên CẢ dòng (uuDai.js:85).
   SL lớn mà số nằm sát biên làm tròn thì có thể chọn lệch 1đ. Chưa dựng được ca.
 - Bản dựng ở thử nghiệm của mình: tinhUuDai(33.333 × 3, đợt 15 % tích, hạng 10 %) → gia_hang 25.500/ly = 76.500, nhưng dòng thật 76.499.
   Lệch 1đ / dòng ở giá trị lưu `tier_unit_price` (điểm, hoàn đọc cột này). Khuôn có sẵn từ trước (hạng cũ cũng vậy), việc này không làm nặng thêm.

ĐÃ RÀ K4:
 - Chỗ đọc `flash || tier || unit`: 6 chỗ — diemThat.js:33, :92 · tienDaTra.js:19 · donApp.js:557/559 · BanHangMoi.jsx:518 · Orders.jsx:227.
   Cả 6 tự đúng vì tier_unit_price nay là giá cuối (orders.js:930).
 - Chỗ suy "giảm mã" từ discount: 4 chỗ — hoaDon.js:96 (đã vá) · tienDaTra.js:27 (đã vá) · InvoicePreview.jsx:409-418 (đã vá, không có ca)
   · reports.js:327 (chưa vá, đã ghi Phát hiện).
 - Chỗ gọi taoDon: 6 chỗ — orders.js:1542, :1599 · giuCho.js:86, :185 · donApp.js:254 · manKhach.js:151. Kênh đúng hết; kênh không đọc từ thân yêu cầu.
   Phiên App gắn phien_id trước khi chốt (donApp.js:405-411); dòng thẻ / gói / nạp mang id âm (orders.js:563, 599, 620, 647).
 - Chỗ gọi giaCacHang / giaHangMon: kh/index.js:63, 69, 78, 92 · products.js:86 — đều truyền đợt.
   manKhach.js:351 (trang Thực đơn của màn khách) chưa có đợt — đã ghi Phát hiện.

ĐƯỜNG TIỀN (P3/P4):
 - Không trường tiền mới nào tin số máy khách gửi: orderItems do máy chủ dựng (orders.js:522-538); % đợt tra DB (dotGiam.js:28-37).
 - Đơn không có món trong đợt tính y như trước. Mình đối chiếu từng nhánh: banGia khi không đợt, gia_hang, voucher, Q4 — đều giống công thức cũ.

ĐƠN GIẢN (§8):
 - routes/dotGiam.js:19-20: GET danh sách đọc từng đợt riêng (docDot, 2 câu mỗi đợt), mà đợt không bao giờ xoá → số câu tăng mãi.
   Gọn hơn: 2 câu (đợt + mọi món) rồi gom trong bộ nhớ.
 - Luật B + Q1 nay có 3 bản: máy chủ (uuDai.js / giaHang.js), quầy xem trước (tinh.js:70-101 giaLuatB / layGv), bản mẫu (giaBan).
   Đúng với kế hoạch đã duyệt, nhưng là rủi ro "chép logic" (CHECKLIST C15).
 - LUAT §3 muốn mục nghiệp vụ mới đặt ở server/<mục>/{duong,tinh,duLieu}.js. Code đặt ở utils/ + routes/ và gắn dưới /api/pos/flash/dot.
   Phạm vi phiếu không có server/dotGiam/** nên chấp nhận được; ghi lại cho lần sau.
 - Quy tắc đối soát có đủ (doiSoat.js:184-190 + DoiSoat.jsx).

NGHIỆM THU:    6/8 mục có bằng chứng · mục thiếu: C, D (một phần)
 A — có: A1–A7, A2b–g, A3b/c, A4b/c, A6b; quyền BV-QUYEN / BV-VAI-TRO.
 B — có: B1–B20, K1 (đối chứng); B17/b/c đủ mọi đường; biên ngày B12.
 C — THIẾU: có C1–C4, C8–C11, nhưng "huỷ / hoàn trả đúng số đã thu" chỉ thử tienDaTra;
     không có ca huỷ qua đường thật, trừ điểm khi hoàn (diemThat:92), đền, bản in dự phòng (lỗi 1–2).
 D — THIẾU MỘT PHẦN: có D1 (ngày), D2; thiếu ca "tổng thu không lệch".
 E — có: E1/b/c, E2/b, E3; chay_thu.sh 235/0 (vi phạm thứ tự bản mẫu ở lỗi 5).
 F — có: F1–F3; thu_HOPDONG_KH 189/0.
 G — có: 82 ca, 73 đột biến bắt 73 (BV-AHA-NEN ghi CHƯA KIỂM).
 H — có: ke_hoach.md §7, 3 thao tác.

CHƯA SOÁT ĐƯỢC:
 - Không xem được demo của chủ quán (bố cục màn Cài đặt phần 3).
 - Không chạy được `node tu_chay/cong.js chay` (không chạy toàn cổng).
 - Không kiểm được thời gian bước 083 trên Turso thật (chép hai bảng đơn).
 - Không thử giao diện thật trên điện thoại.
 - Chưa chạy hết 73 đột biến (chỉ thử 3).
 - Nền mã Ahamove orders.js:957 (máy đã tự ghi CHƯA KIỂM).

BÀI HỌC:
 - KHOÁ: bài thử tiền mới phải nằm trong bộ kiểm.
   thu_GIAMDOT1 chưa nằm trong kiem_tra_truoc_khi_giao.js, nên sau khi gộp không có gì canh lại.
   Phiếu sau thêm `chayBaiThat('cong_cu/thu_GIAMDOT1.js')`.
   Nên thành luật: phiếu tiền phải có file kiem_tra trong Phạm vi.
 - KHOÁ: bảng "chỗ vá → đột biến" phải đủ MỌI file đổi trong diff.
   Cổng nên đối chiếu danh sách file đổi (trừ dist / viec) với bảng.
   Lần này rơi InvoicePreview / InvoicePrint / BanHangMoi / KhungChonMon.
 - NGUYÊN TẮC (K3): ca gộp nhiều đường trong tên ("hoàn / đền / trừ điểm") phải gọi ĐỦ từng đường.
   Mỗi ca "Ca thêm" mà kế hoạch hứa phải có tên ca trong bài — grep tên trước khi báo xong.
 - NGUYÊN TẮC (K4): thêm một lần đọc DB / cấu hình vào route có sẵn thì xử lý lỗi theo CÙNG khuôn với đường song song
   (Giờ vàng: nuốt lỗi ở orders.js, ném lỗi ở /menu).
 - NGUYÊN TẮC (K5): phép kiểm khi lưu cấu hình không được chặn thao tác TẮT. Ca bắt buộc: "tắt đợt có món đã ngừng bán → 200".

## Vòng sửa 1 (theo soát lần 1)
| Lỗi soát | Đã làm | Ca / đột biến |
|---|---|---|
| 1 · C5 tên nói một đằng, thiếu C6 / C7 / C12, huỷ chỉ UPDATE | C5 đổi tên đúng việc nó kiểm (chỉ `tienDaTraTheoDong`). Thêm **C6** huỷ qua đường thật `PUT /api/pos/orders/:id/cancel` (khách lẻ tiền mặt → `pos_hoan_tien_mat` 24.300). Thêm **C7** đền qua đường thật `POST /api/pos/damages` (mount thêm route): 25.201 → 400 VUOT_GIA, 25.200 → 200, điểm `adjust` −25 (`truDiemHoan` — cùng hàm duyệt hoàn gọi ở refunds.js:182). D1 bỏ `UPDATE status` thẳng, dùng đơn huỷ thật của C6. **B9b** của kế hoạch = B9c (voucher % sau đợt + hạng) + B9d (voucher theo món) đã có. **C12** bill dự phòng. | C6, C7, C12 · BV-TIER-GIA-CUOI (đã có) giờ làm đỏ thêm C7 |
| 2 · Bill dự phòng / giỏ / chip / topping không ca, không đột biến | Tách phép thành hàm thuần: `tienDuPhong` (client/src/utils/hoaDon.js — InvoicePreview gọi 3 chỗ), `dongGioMoi` · `toppingMoi` · `nhanDot` · `dongUuDaiDot` (BanHang/tinh.js — BanHangMoi / KhungChonMon gọi). Phần nối dây trong JSX (không chạy được ở bài node) khoá bằng phép E11: mẫu tự tính phải BIẾN MẤT + đủ chỗ gọi. | C12, C12b, E4, E4b, E4c · VS-DU-PHONG-BO-DOT · BV-DU-PHONG-GOI · BV-IN-MAP-DOT · BV-GIO-DOT · BV-TOPPING-DOT · VS-CHIP-LUON-RONG · BV-UU-DAI-DONG · BV-GIO-GOI · BV-GIA-THE-MON · BV-KHUNG-TOPPING |
| 3 · `kiemDot` chặn Tắt đợt có món ngừng bán (K5) | Đợt TẮT chỉ kiểm món có thật; đợt BẬT vẫn đòi món còn bán + có giá (server/utils/dotGiam.js `conBan`). | A2h · VS-TAT-VAN-KIEM-BAN · VS-BAT-BO-KIEM-BAN |
| 4 · `/menu` gọi `docGioVang()` không try/catch | **Không sửa — có căn cứ:** `readFlashState` chỉ ném khi câu đọc `pos_settings` hỏng (flashState.js:28-33; JSON hỏng / % lạ đã tự nuốt ở :37-48). Cùng lượt `/menu` đã đọc `pos_settings` qua `docToiDaPhan` (topping.js:38-41, không bọc) → kết nối hỏng thì `/menu` 500 dù có bọc Giờ vàng; `catch` riêng là mã chết không ca nào chạm được (và K4 bổ sung 12.11 cấm nuốt lỗi im lặng). orders.js:801-833 nuốt vì ĐƠN phải chạy được khi chỉ phần Giờ vàng hỏng — ở `/menu` không có lỗi "chỉ phần Giờ vàng". | — |
| 5 · Bản mẫu commit sau mã thật; NTL `ton` 0 → 12 | Thứ tự commit không sửa lại được (không rebase — luật kho); ghi vào Bài học. NTL `ton: 0 → 12`: món mang đợt phải còn hàng mới vẽ được giá đợt + bấm vào giỏ (ca E1c); `grep NTL ban_mau_pos/thu/` = 0 bài dùng NTL; bản mẫu còn 4 món hết hàng khác (CT1, CT2, CT5, AML) cho các phép "Hết"; `chay_thu.sh` 235/0. | E1, E1c |
| 6 · Chưa có `cong.js chay` và `/soat-bao-mat` | Làm ở bước 8b / 11.4 (sau khi soát code ĐẠT). | — |
| Đơn giản · GET danh sách đợt N+1 | `dsDot()` (utils/dotGiam.js): HAI câu (đợt + mọi món) gom trong bộ nhớ; `docDot` dùng chung hàm dựng `dangDot`. | A1, A6 (đọc GET) |
| Nghi ngờ · D không so tổng thu | **D1b**: tiền mặt bán +72.900, trả ra +24.300, ròng +48.600 = tổng đơn còn hiệu lực; hoàn tiền mặt khách lẻ +24.300. | D1b |
| Nghi ngờ · 083 sao lưu bảng đơn lúc khởi động Turso | Ghi CHƯA KIỂM + Phát hiện (khuôn có sẵn ở bước 024 / 036; không đo được thời gian trên Turso thật từ máy). | — |
| Nghi ngờ · min_order xét trước đợt | Ghi Phát hiện (câu cho chủ quán, không chặn: hôm nay hạng cũng xét như vậy). | — |
| Nghi ngờ · lệch 1đ `tier_unit_price` khi SL lớn | Khuôn có sẵn (hạng cũ cũng chia tròn theo dòng); ghi Phát hiện. | — |

- Bài thử sau vòng 1: **91 ca**. Trên bản TRƯỚC vòng sửa (f54687a): 85 đạt · 6 hỏng — đỏ A2h, C12, C12b, E4, E4b, E4c (C6/C7/D1b là ca phủ đường song song — xanh trên f54687a vì hành vi đã đúng, đỏ trên gốc 05f69d2). [soát 2 sửa số: lần đầu ghi nhầm "85 · 4"]
  Trên gốc 05f69d2: 3 đạt · 88 hỏng.
- 12 đột biến mới: BẮT 12 · đối chứng XANH 91/0. Chạy lại TRỌN bộ: 85 đột biến · BẮT 85 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test -- --day-du` sau vòng 1 (build dist mới): PASS 220 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 có sẵn); dist KHỚP src. Bản mẫu và hợp đồng
  App KH không đổi ở vòng 1 (chay_thu.sh 235/0 và thu_HOPDONG_KH 189/0 từ lượt trước vẫn đúng cho HEAD).

## Soát lần 2 (`/ra-soat`, agent độc lập — chép nguyên văn)

Tóm lại: mình đã soát lại cả nhánh và từng lỗi của lần 1. Năm lỗi đã được xử lý thật, có ca thử và đột biến bắt được. Lỗi 4 không sửa, nhưng lý do có căn cứ đọc được trong code. Không thấy lỗi tính tiền nào. Kết luận vẫn là **KHÔNG ĐẠT** vì còn đúng một chỗ vá tiền không có bài thử: chỗ trừ đợt khỏi ngưỡng mã Ahamove. Máy ghi là "không dựng được", nhưng bài cũ `thu_GIAOMA1.js` đã có sẵn khung để dựng. Ngoài ra có một con số sai trong báo cáo. Cả hai sửa nhỏ, chừng một ca thử và một đột biến.

**Lệnh đã chạy trong lượt này** (cây vẫn sạch sau khi chạy):
- `node cong_cu/thu_GIAMDOT1.js` → 91 đạt · 0 hỏng.
- `dot_bien.py --goc 05f69d2` → 3 đạt · 88 hỏng, thoát 1.
- `dot_bien.py` chạy trọn bộ → đối chứng xanh 91/0; 85 đột biến, bắt 85, không cái nào sống, hỏng hay lạc.
- `dot_bien.py --goc f54687a` → **85 đạt · 6 hỏng**: A2h, C12, C12b, E4, E4b, E4c.
- `chay_thu.sh` → 235/0. `thu_HOPDONG_KH` → 189/0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 220 · FAIL 0 · CẢNH BÁO 1. Phép so dist với src nằm trong số PASS.
- Chạy lại các bài cũ có đụng tới, tất cả xanh: GIAOMA1 101/0 · UUDAI1 88/0 · DOISOAT1 136/0 · HUY1 59/0 · VOUCHER2 146/0 · DIEMMON1 · TOPPING1 105/0 · GIAMCHO1 · SAOLUU2 · KH1 · KHAPI2 · KHMUA1 · HD1 · HDKH1 · GIAO1 · BH2 · GIAODIEN2/5 · GONMENU2 · QUYENRA1 · CHUKHACH1 · KHSP1 · THONGTINMON1 · MANKHACHMENU1 · NAP1 · KHACHCK1 · DIEMTHAT1.
- QUATANG1 ra 116/2 (D1, D2), nhưng y hệt trên gốc 05f69d2 → lỗi có sẵn, không do việc này.

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. server/routes/orders.js:957 — NẶNG (đụng tiền) — K3
    - Chỗ vá: nền mã Ahamove trừ thêm `giamDot`. Số này quyết khách có qua ngưỡng mã giảm phí giao không
      (giaoHang.js:231 `tienMon < cd.ma_nguong`).
    - Không có ca thử, không có đột biến. Kế hoạch §9.5 (ke_hoach.md:238) đã hứa BV-AHA-NEN.
    - trang_thai.md:70 ghi "CHƯA KIỂM — cần dựng báo phí giao + kho mã Ahamove". Lý do không đứng:
      cong_cu/thu_GIAOMA1.js:124 (`caiMa`, ngưỡng 100.000) và :135 (tinh-thu kèm `giao.ma_bao_phi`) đã có sẵn khung đó.
    - Đọc code thì vá đúng hướng (trừ giamDot như mọi khoản giảm khác). Nhưng không có gì canh nếu nó bị gỡ.
    - Cách sửa: một ca qua ngưỡng, chọn số để giá gốc ≥ ngưỡng nhưng giá sau đợt < ngưỡng → không có giảm Ahamove.
      Thêm ca ngay trên ngưỡng, cộng đột biến BV-AHA-NEN.
 2. viec/GIAM-DOT-1/trang_thai.md:216 và bang_chung_do.txt:50 — NHẸ — K1
    - Hai file ghi "f54687a: 85 đạt · 4 hỏng". Số này không cộng ra 91.
    - Chạy lại ra 85 đạt · 6 hỏng: C12b và E4c cũng đỏ trên f54687a.
    - KHUON_LOI bổ sung 11.11 đòi cập nhật mọi số sau mỗi vòng sửa.
NGHI NGỜ:
 - orders.js:794 và products.js:59 đọc đợt ngoài try. Đọc hỏng → POST /orders, tinh-thu, GET /products và /api/kh/menu cùng trả 500.
   Chú thích nói đây là chủ ý. Rủi ro bước 083 hỏng thì cũng như các bước cũ thêm cột vào pos_orders: bước 024, 026, 036 —
   INSERT đơn đằng nào cũng hỏng theo.
   Mình ghi lại cho chủ quán biết, không tính là lỗi.
 - dotGiam.js:59-61 + DotGiam.jsx:38: sửa một đợt đang BẬT có món đã ngừng bán (ví dụ chỉ muốn gia hạn ngày) → 400 với câu chung
   "Có món không tồn tại…". Màn hiện món đó là "Món #id 0đ → 0đ". Người dùng tự tìm và bấm Bỏ được, nên không chặn oan
   hẳn, nhưng câu báo không chỉ ra món nào. NHẸ.
 - Lỗi 4 của lần 1 (kh/index.js:199, docGioVang không bọc): mình chấp nhận lý do của máy.
   flashState.js:28-33 chỉ ném khi đọc pos_settings hỏng. topping.js:38-41 (docToiDaPhan, không bọc) cũng đọc pos_settings
   trong cùng Promise.all. Bọc riêng phần Giờ vàng là mã chết.
NGHIỆM THU:    7/8 mục có bằng chứng · mục thiếu: G (một phần — chỗ vá orders.js:957 không có ca và đột biến; xem lỗi 1)
 A — có: A1–A7, A1b, A2b–h, A3b/c, A4b/c, A6b; BV-QUYEN, BV-VAI-TRO; trạng thái tự tính (dotGiam.js:21-25, A5).
 B — có: B1–B20 và K1 đối chứng.
     Luật B tích / không tích / bằng: uuDai.js:84-99. Q1: giaHang.js:32-36. Q4: uuDai.js:53.
     Mọi đường tạo đơn: B17/b/c; kênh không đọc từ thân yêu cầu (giuCho.js:86, :183; donApp.js:254). Biên ngày: B12.
 C — có: C1–C12, C12b, C8b.
     Huỷ qua đường thật: C6 (PUT /cancel → pos_hoan_tien_mat 24.300).
     Đền qua đường thật: C7 (POST /damages, trần 25.200, truDiemHoan −25; damages.js:209, :228). Bill dự phòng: C12, C12b.
 D — có: D1, D1b (tổng thu không lệch), D2. Tuần / tháng dùng cùng tongHop (doiSoat.js:474).
 E — có: E1/b/c, E2/b, E3, E4/b/c; chay_thu.sh 235/0.
     Thứ tự commit "bản mẫu trước" đã vi phạm và không sửa lại được — máy đã ghi vào Bài học.
 F — có: F1–F3, F1b–e; thu_HOPDONG_KH 189/0; hợp đồng v48 TẠM có ghi chú, khối máy đọc, nhật ký.
 G — thiếu một phần: 85/85 đột biến bắt, nhưng vế orders.js:957 không có (lỗi 1).
 H — có: ke_hoach.md §7, 3 thao tác.
CHƯA SOÁT ĐƯỢC:
 - Chưa chạy `node tu_chay/cong.js chay` và `/soat-bao-mat` — đúng thứ tự, là bước sau.
 - Không xem được demo của chủ quán. Không thử giao diện thật trên điện thoại.
 - Không đo được thời gian bước 083 chép _sao_luu hai bảng đơn trên Turso thật.
 - Nối dây JSX (BanHangMoi, KhungChonMon, InvoicePreview) chỉ khoá bằng phép dò mã nguồn (E4c, C12b — kiểu E11), không chạy cây React.
BÀI HỌC:
 - KHOÁ: chỗ vá tiền ghi "CHƯA KIỂM" phải kèm kết quả `grep -l <hàm> cong_cu/thu_*.js`. Có bài cũ đã dựng sẵn khung thì không được ghi CHƯA KIỂM.
 - NGUYÊN TẮC (K1): số "trên bản trước vòng sửa" phải cộng ra đúng tổng số ca, và phải dán dòng tổng của lần chạy thật.
   Lần này 85 + 4 ≠ 91.
 - ĐƠN GIẢN (không chặn):
   · kh/index.js:63-73 `uuDaiKhach` là luật giá (gọi chonGioVang, giaHangMon) nằm trong file route. LUAT §3 muốn để ở
     utils/giaHang.js, cạnh chonGioVang.
   · BanHang/tinh.js `dongUuDaiDot` viết cứng chữ "Ưu đãi " thay vì dùng khoá chữ cài được `dot`, nên chữ ở giỏ quầy có thể
     khác chữ trên bill.
   · Luật B đang có 3 bản: máy chủ, xem trước ở quầy (tinh.js giaLuatB), bản mẫu. Kế hoạch đã duyệt chỗ này, nhưng là rủi ro
     chép logic (C15).
   · Quy tắc đối soát có đủ (doiSoat.js:184-190, DoiSoat.jsx).
```

Hai file máy cần sửa: `/home/user/pos-tuquyduong/server/routes/orders.js` (thêm ca và đột biến cho dòng 957) và `/home/user/pos-tuquyduong/viec/GIAM-DOT-1/trang_thai.md` cùng `bang_chung_do.txt` (sửa số 85 · 4 thành 85 · 6).

## Vòng sửa 2 (theo soát lần 2)
| Lỗi soát | Đã làm | Ca / đột biến |
|---|---|---|
| 1 · orders.js:957 nền mã Ahamove trừ `giamDot` không ca, không đột biến (NẶNG — K3) | Thêm mục **[S5]** vào bài cũ `cong_cu/thu_GIAOMA1.js` (dùng khung Ahamove giả + kho mã có sẵn): món 111.110 đợt 10 % = 99.999 < ngưỡng 100.000 → KHÔNG gắn mã (giá gốc ≥ ngưỡng — quên trừ đợt sẽ gắn nhầm); 111.111 đợt 10 % = 100.000 = ngưỡng → gắn mã (K5). `dot_bien.py` nhận thêm cột "bài" cho từng đột biến, đối chứng mỗi bài một lần. | S5 (2 ca) · BV-AHA-NEN — BẮT |
| 2 · số "f54687a: 85 · 4" sai (NHẸ — K1) | Sửa thành 85 · 6 (A2h, C12, C12b, E4, E4b, E4c) ở trang_thai.md và bang_chung_do.txt — đúng dòng tổng lần chạy thật. | — |
| Nghi ngờ · sửa đợt BẬT có món đã ngừng bán → 400 câu chung | Không sửa (NHẸ, người soát xác nhận không chặn oan hẳn: màn hiện "Món #id", bấm Bỏ được) — ghi Phát hiện. | — |
| Đơn giản · `uuDaiKhach` trong route; chữ "Ưu đãi " cứng ở giỏ quầy; 3 bản luật B | Không đổi trong việc này (không chặn) — ghi Phát hiện / Bài học. | — |

- thu_GIAOMA1: gốc 05f69d2 101 đạt · 2 hỏng (đỏ đúng 2 ca S5) → HEAD 103 đạt · 0 hỏng. Bài sửa thường (LUAT §6.8: đỏ trên gốc), có `SỐ CA`.
- `node cong_cu/thu_GIAMDOT1.js` vẫn 91 / 0 (bài không đổi ở vòng 2).
- Chạy lại TRỌN `dot_bien.py`: đối chứng GIAMDOT1 91/0 + GIAOMA1 103/0 · 86 đột biến · BẮT 86 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test -- --day-du` sau vòng 2: PASS 220 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 có sẵn); dist KHỚP src (vòng 2 không đụng client/src).

## Soát lần 3 (`/ra-soat`, agent độc lập — chép nguyên văn)

Tóm lại: hai lỗi của lần soát 2 đã được xử lý thật. Ca S5 trong `thu_GIAOMA1.js` đỏ đúng 2 ca trên gốc, đột biến BV-AHA-NEN bị bắt, và con số "85 · 6" giờ đã đúng. Soát lại cả nhánh, mình không thấy lỗi tính tiền nào. Còn đúng một lỗi NHẸ cùng khuôn với lỗi 2 lần trước: `bang_chung_do.txt` vẫn ghi số đột biến cũ (73 / đối chứng 82), trong khi thật đã là 86 cái và đối chứng 91 + 103. Vì chỉ còn lỗi nhẹ, không đụng tiền, nên theo LUAT §6.5 máy làm luôn vòng sửa 4 (sửa đúng hai dòng số), không cần hỏi chủ quán.

**Lệnh đã chạy trong lượt này** (cây vẫn sạch, `git status` rỗng):
- `node cong_cu/thu_GIAMDOT1.js` → 91 đạt · 0 hỏng.
- `node cong_cu/thu_GIAOMA1.js` → 103 đạt · 0 hỏng.
- `dot_bien.py --goc 05f69d2` → 88 dòng ✗, thoát 1, khớp "3 đạt · 88 hỏng".
- `dot_bien.py --goc 05f69d2 GIAOMA1` → 101 đạt · 2 hỏng. Hai ca đỏ đều là S5: gốc tính 131.110 và 131.111, tức mã vẫn được gắn.
- `dot_bien.py BV-AHA-NEN` → đối chứng GIAOMA1 xanh 103/0; BẮT ở dòng "✗ S5 món 111.110", tổng 119.999.
- `dot_bien.py` chạy trọn bộ → đối chứng GIAMDOT1 91/0 + GIAOMA1 103/0; 86 đột biến · BẮT 86 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `bash ban_mau_pos/chay_thu.sh` → 235/0.
- `node cong_cu/thu_HOPDONG_KH.js` → 189/0.

```
KHÔNG ĐẠT  (chỉ còn lỗi NHẸ — LUAT §6.5: máy làm vòng sửa 4, không hỏi chủ quán)

LỖI TÌM ĐƯỢC:
 1. viec/GIAM-DOT-1/bang_chung_do.txt:88-89 — K1 (KHUON_LOI bổ sung 11.11: sau mỗi vòng sửa cập nhật MỌI số) — NHẸ
    - Hai dòng vẫn ghi "ĐỐI CHỨNG … XANH · 82 đạt · 0 hỏng" và "TỔNG 73 đột biến · BẮT 73". Không ghi đây là số lần đầu.
    - Lần chạy thật hôm nay ra: đối chứng GIAMDOT1 91/0 + GIAOMA1 103/0, 86 đột biến · BẮT 86.
    - trang_thai.md:56 đã ghi đúng 86, nên hai file đang lệch nhau.
    - Cùng khuôn với lỗi 2 của soát lần 2: vòng 2 sửa "85 · 4" ở dòng 50 nhưng không grep cả file tìm số cũ khác (K4 chặn: chạy lại bằng chứng → grep hồ sơ tìm mọi câu trích số cũ).
    - Cách sửa: thay hai dòng bằng dòng tổng của lần chạy trọn bộ mới nhất; giữ dòng 90-91 (vòng đầu 72) làm lịch sử, ghi rõ "lần đầu".

NGHI NGỜ:
 - ke_hoach.md:237 (§9.5) hứa đột biến VS-GIA-CLIENT ("đọc unit_price client"), nhưng dot_bien.py không có, trang_thai.md cũng không nói đã bỏ.
   Nhánh không sửa chỗ dựng orderItems, nên không phải "chỗ vá thiếu đột biến". Ca B14 (thu_GIAMDOT1.js:369) vẫn canh hành vi.
   Đây là lời hứa trong kế hoạch bị rơi im lặng (K1).
   Nhiều tên ở §6 cũng đã đổi mà không có bảng đối chiếu: VS-GV-CONG→VS-FLASH-CONG-DOT, VS-THOI-DIEM→BV-NGAY-PHIEN, VS-KENH-CA-HAI→VS-KENH-BO-CA-HAI, BV-GOI-GIAM→VS-GIA-0, BV-DISCOUNT→BV-DISCOUNT-DOT.
   Nên thêm một dòng đối chiếu tên (kèm "VS-GIA-CLIENT: bỏ — không có chỗ vá") vào trang_thai.md ở vòng sửa 4.
 - Làm tròn .5 ngay cả khi SL = 1:
   · uuDai.js banGia ghi giamHang = round(gd·q·h/100), còn gia[i] = round(gd·(1−h/100)).
   · Ví dụ: 35.000, đợt 17 % → 29.050; hạng 5 % → khách trả 27.597, nhưng tier_unit_price ghi 27.598.
   · Khuôn có sẵn của giá hạng, đã có Phát hiện "lệch 1đ".
   · Mình đã đọc tienDaTra.js:21,36: hoàn chia theo min(tong, total) rồi làm tròn xuống, nên tổng hoàn không vượt số đã thu. Không tính là lỗi.
 - kh/index.js:68 uu_dai xét Giờ vàng theo từng món đơn lẻ. Trong đơn thật, một dòng khác lấy Giờ vàng thì hạng tắt cả đơn (chonGioVang lượt 2, giaHang.js:34-37).
   Giá hiển thị trên App có thể cao hơn giá thật một chút với giỏ nhiều món. Hợp đồng v48 đã ghi "số tiền chỉ do bao-gia / don quyết" — chấp nhận được.

ĐÃ RÀ (theo 8 mục):
 1. K3:
    - S5 (thu_GIAOMA1.js:753-775) kiểm HÀNH VI chứ không kiểm marker: tổng tinh-thu 124.999 + ma_aha_id của chuyến thật.
    - Đỏ trên gốc (2/2). Đột biến gỡ `- giamDot` ở orders.js:957 làm đỏ đúng ca dưới ngưỡng.
    - Ca bằng ngưỡng 111.111 → 100.000 là ca K5. Số chọn để giá gốc ≥ ngưỡng còn giá sau đợt < ngưỡng (đúng yêu cầu lần 2).
    - dot_bien.py: cột "bài" thứ tư, mỗi bài đối chứng một lần (dòng 230-234); thu_GIAOMA1 đọc máy chủ theo __dirname (dòng 20, 80-88) nên chạy đúng bản sao tạm.
 2. K4:
    - grep "maChoDon(|ma_nguong" trong server → 1 chỗ gọi (orders.js:957), đã trừ giamDot.
    - grep tierDiscountAmount|flashDiscountAmount trong orders.js → trần mã :948, nền Ahamove :957, tổng :970, discount :974 đều trừ / cộng giamDot.
    - Ngưỡng min_order :724 / :1579 xét trước đợt — đã là Phát hiện.
    - Chỗ đọc `flash || tier || unit`: 6 chỗ, đúng vì tier_unit_price = giá cuối.
    - Chỗ suy giảm mã từ discount: hoaDon.js:96, tienDaTra.js:27, client hoaDon.js:172 đã trừ đợt; reports.js by_code là Phát hiện.
 3. K5:
    - kiemDot (dotGiam.js:59-62): Tắt đợt có món ngừng bán → không chặn (A2h).
    - Lưu đợt có món trùng chỉ cảnh báo (A4). Quản lý lưu được (A3c).
    - Đơn không món đợt giữ y số cũ (K1). Dòng thẻ / gói / nạp / giá 0 không giảm đợt (B15, B19, B19b).
    - S5 ca bằng ngưỡng vẫn được gắn mã.
 4. K1: số trong trang_thai.md:56, :216, :306-309 khớp lần chạy thật hôm nay; riêng bang_chung_do.txt:88-89 lệch (lỗi 1).
 5. Đường tiền:
    - % đợt tra DB (dotGiam.js:28-37). Kênh đọc từ tham số hoặc dòng pos_don_app (giuCho.js:86, :183; donApp.js:254; giuCho.js:64 ghi "APP chỉ donApp truyền"), không từ thân yêu cầu.
    - Ngày lấy theo getNow hoặc phien.taoLuc (orders.js:794). Không trường tiền nào tin số máy khách gửi.
 6. P1: vòng 2 chỉ đổi cong_cu/ + viec/ (`git diff --name-only cb4c38a HEAD`). Commit cuối đụng client/src (0cadcf2e) cũng là commit build dist.
 7. Đơn giản:
    - uuDaiKhach nằm trong file route (kh/index.js:66), chữ "Ưu đãi" viết cứng ở giỏ quầy (tinh.js dongUuDaiDot), luật B có 3 bản — đều đã ghi Phát hiện.
    - Quy tắc đối soát có (doiSoat.js:184-190 + DoiSoat.jsx, ca D1/D1b/D2).

NGHIỆM THU:    8/8 mục có bằng chứng · mục thiếu: không
 A — có: A1–A7, A1b, A2b–h, A3b/c, A4b/c, A6b. Quyền cùng cổng Giờ vàng (settings.js:147,156 ↔ routes/dotGiam.js:11-13); BV-QUYEN, BV-VAI-TRO bắt.
 B — có: B1–B20, B5b, B6b/c, B7b/c, B9c/d, B11b, B17b/c, K1; luật B ở uuDai.js:84-96, Q1 ở giaHang.js:32-37.
 C — có: C1–C12, C8b, C12b; huỷ thật C6, đền thật C7. Mọi ca xanh trong lần chạy 91/0.
 D — có: D1, D1b, D2.
 E — có: E1/b/c, E2/b, E3, E4/b/c; chay_thu.sh 235/0.
 F — có: F1–F3, F1b–e; thu_HOPDONG_KH 189/0; HOP_DONG v48 TẠM có ghi chú, khối máy đọc, nhật ký.
 G — có: 86/86 đột biến bắt (đã chạy lại trọn bộ); BV-AHA-NEN nay có ca S5.
 H — có: ke_hoach.md §7, 3 thao tác.

CHƯA SOÁT ĐƯỢC:
 - Không chạy lại `npm test -- --day-du` (~12 phút). Vòng 2 không đụng client/src hay server, nên dựa vào lần chạy PASS 220 của soát 2 và của máy.
 - `node tu_chay/cong.js chay`, `/soat-bao-mat`: chưa làm, đúng thứ tự, không tính lỗi.
 - Không xem được demo của chủ quán. Không thử giao diện thật trên điện thoại. Không đo được bước 083 chép _sao_luu hai bảng đơn trên Turso thật.
 - Nối dây JSX (BanHangMoi, KhungChonMon, InvoicePreview) chỉ khoá bằng phép dò mã nguồn (E4c, C12b).
 - thu_GIAMDOT1 và thu_GIAOMA1 không nằm trong kiem_tra_truoc_khi_giao.js (dòng 526-530): npm test chưa canh S5 sau khi gộp. Đã là Phát hiện; file ngoài Phạm vi.

BÀI HỌC:
 - KHOÁ: số đột biến / đối chứng trong bang_chung_do.txt nên do dot_bien.py tự in ra file (hoặc cổng so dòng "TỔNG n đột biến" với số tên trong DOT_BIEN), không chép tay. Đã ba lần số cũ sót lại sau vòng sửa.
 - NGUYÊN TẮC (K1 / K4): sửa một con số theo soát thì grep CẢ hai file hồ sơ (trang_thai.md + bang_chung_do.txt) tìm mọi dòng "TỔNG|ĐỐI CHỨNG|đạt ·" trước khi commit.
 - NGUYÊN TẮC (K1): đột biến kế hoạch đã hứa mà đổi tên hoặc bỏ thì ghi bảng đối chiếu tên kế hoạch → tên thật / "bỏ vì …" trong trang_thai.md.
```

## Vòng sửa 4 (LUAT §6.5 — soát lần 3 chỉ còn lỗi NHẸ: không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)
- Lỗi 1 (NHẸ — K1): `bang_chung_do.txt` hai dòng đột biến cũ "ĐỐI CHỨNG 82 / TỔNG 73" → dòng tổng của lần chạy trọn bộ mới nhất (đối chứng GIAMDOT1 91/0 +
  GIAOMA1 103/0, 86 · BẮT 86), số cũ giữ làm lịch sử có ghi "lần đầu" / "sau soát vòng 1". Đã grep hai file hồ sơ tìm mọi dòng `TỔNG|ĐỐI CHỨNG|đạt ·`:
  các số còn lại hoặc là số hiện hành, hoặc nằm trong báo cáo soát chép nguyên văn / dòng lịch sử ghi rõ lần.
- Nghi ngờ (K1) — đối chiếu tên đột biến kế hoạch (ke_hoach.md §6, §9.5) → tên thật trong `dot_bien.py`:

  | Kế hoạch | Thật |
  |---|---|
  | VS-GV-CONG | VS-FLASH-CONG-DOT |
  | VS-GV-TAT-HANG | VS-GV-LUON-THANG · VS-GV-KHONG-XET-DOT (B7) |
  | VS-BIEN-NGAY (§9.5 đã thay) | VS-NGAY-DAU · VS-NGAY-CUOI |
  | VS-KENH | VS-KENH-MOI-KENH · VS-KENH-LUON-QUAY |
  | VS-KENH-CA-HAI | VS-KENH-BO-CA-HAI |
  | VS-HAI-DOT | VS-HAI-DOT-THAP · VS-HAI-DOT-MOI |
  | VS-THOI-DIEM | BV-NGAY-PHIEN |
  | BV-GOI-GIAM | VS-GIA-0 (dòng lấy từ gói giá 0) · BV-KHONG-GIAM (dòng thẻ / gói / nạp) |
  | BV-DISCOUNT | BV-DISCOUNT-DOT |
  | BV-DIEM-GIA · BV-HOAN-GIA | bỏ theo §9.5 — thay bằng BV-TIER-GIA-CUOI (C4 / C5 / C7 đỏ) |
  | VS-GIA-CLIENT | **bỏ** — nhánh không sửa chỗ dựng dòng đơn (máy chủ tự tra giá, orders.js `orderItems`); không có chỗ vá để đột biến. Ca B14 canh hành vi. |
  | Các tên còn lại (VS-TICH-MIN, VS-PT-*, BV-TAT, BV-QUYEN, BV-AHA-NEN, BV-TRAN-MA, BV-KENH-CHOT, …) | giữ nguyên tên |

- Nghi ngờ làm tròn .5 (SL 1, đợt 17 % + hạng 5 %: khách trả 27.597, `tier_unit_price` 27.598) và `uu_dai` App xét Giờ vàng theo từng món: người soát kết luận
  không phải lỗi (khuôn có sẵn đã có Phát hiện "lệch 1đ"; hoàn chặn trên theo số đã thu — tienDaTra.js; hợp đồng v48 ghi số tiền do bao-gia / don quyết).
- Vòng 4 chỉ đổi `viec/GIAM-DOT-1/` (hồ sơ) — không code, không bài thử; số bài thử / đột biến giữ nguyên (91 · 103 · 86/86).

SOÁT LẦN CUỐI: chat soát thay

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
- (soát 1) Bước 083 thêm cột cho `pos_orders` / `pos_order_items` → khuôn nâng cấp tự chép `_sao_luu` hai bảng lớn nhất lúc khởi động trên Turso
  (như bước 024 / 036 đã làm). Máy không đo được thời gian trên Turso thật; lần khởi động đầu sau gộp nên theo dõi nhật ký Render.
- (soát 1, câu cho chủ quán — không chặn việc) Mã giảm / voucher xét "đơn tối thiểu" trên tiền món TRƯỚC đợt (orders.js `tienMonThuong`), y như hôm nay
  xét trước hạng: mã tối thiểu 30.000 vẫn nhận Trà 35.000 bán 28.000 sau đợt. Muốn xét SAU đợt thì mở việc riêng.
- (soát 1) Lệch tối đa 1đ / dòng giữa `tier_unit_price × SL` và số dòng thật khi SL lớn và số lẻ (33.333 × 3 đợt 15 % + hạng 10 %: 76.500 vs 76.499) —
  khuôn có sẵn của giá hạng (chia tròn theo dòng), đợt không làm nặng thêm; đền / hoàn đã chặn trên theo số dòng thật (tienDaTra).
- (soát 2) Sửa một đợt đang BẬT mà có món đã ngừng bán (vd chỉ gia hạn ngày) → 400 "Có món không tồn tại, đã ngừng bán hoặc chưa có giá" không chỉ ra món
  nào; màn hiện món đó là "Món #id" — bấm Bỏ là lưu được. Việc sau có thể kèm danh sách món trong câu lỗi.
- (soát 2) `uuDaiKhach` (kh/index.js) là luật giá nằm trong file route — LUAT §3 muốn ở `utils/giaHang.js` cạnh `chonGioVang`; dời khi chạm lần sau.
- (soát 2) Dòng "Ưu đãi <tên đợt>" ở giỏ quầy (`dongUuDaiDot`, tinh.js) viết cứng chữ "Ưu đãi" — bill dùng chữ cài được `chu_khach_dot`; giỏ là màn nhân viên
  nên chưa đổi.
- (soát 1) Bill dự phòng `InvoicePrint.jsx` / `InvoicePreview.jsx` và nối dây màn Bán hàng chỉ khoá bằng phép dò mã nguồn (E11: mẫu tự tính phải biến mất +
  đủ chỗ gọi hàm thuần) — bài node không dựng được cây React của hai màn này.

## Soát bảo mật (`/soat-bao-mat`, lần 1 — subagent độc lập, chỉ đọc; chép nguyên văn)

Số lỗi trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được lỗ hổng nào → không cần bước 3 lọc báo nhầm).

```
# Soát bảo mật viec/GIAM-DOT-1 (5fcf2ed^..2869d39d): không tìm thấy lỗ hổng

Không có lỗ hổng nào đạt ngưỡng tin cậy để báo (≥ 0.8). Mình chỉ đọc, không sửa file, không commit.

## Những gì đã xem

**1. Cửa mới `/api/pos/flash/dot`** (`server/routes/dotGiam.js`, gắn ở `server/routes/flash.js:26`, `server/index.js:121`)
- Cả GET, POST và PUT `/:id` đều đi qua `authenticate`, rồi `checkPermission('manage_settings')` (`server/middleware/auth.js:101`), rồi `chiQuanLy`. `chiQuanLy` lấy vai trò từ `req.user.role` trong JWT, chỉ cho chủ quán và quản lý.
- Không có cửa xoá. `:id` được kiểm bằng regex `^[1-9]\d{0,9}$`. Lỗi trả theo khuôn `{error, code}`. Lỗi 500 đi qua `loiMayChu`, không lộ chi tiết nội bộ.
- `kiemDot` (`server/utils/dotGiam.js`) chuẩn hoá toàn bộ thân yêu cầu:
  - tên: chuỗi, 1–60 ký tự;
  - ngày: phải là ngày có thật trên lịch;
  - kênh: chỉ nhận giá trị trong danh sách trắng;
  - `bat` và `cong_hang`: chỉ nhận `true` / `false` / không gửi;
  - `product_id` và `pt`: số nguyên, `pt` từ 1 đến 90;
  - tối đa 300 món, không trùng món, món phải có thật trong cơ sở dữ liệu.
- Mọi câu SQL đều dùng tham số `?`, kể cả danh sách `IN (...)` dựng từ số nguyên đã kiểm. Không có SQL injection.
- `luuDot` ghi trong một giao dịch và kiểm `changes` khi sửa.

**2. Đường tiền tạo đơn** (`server/routes/orders.js` khoảng dòng 772–960 và 1174–1230; `server/utils/uuDai.js`; `server/utils/giaHang.js`)
- % đợt lấy từ cơ sở dữ liệu qua `docDotChay`. Kênh và ngày lấy từ `phien`, mà `phien` chỉ do code máy chủ dựng:
  - `POST /orders` truyền `phien = null` (`orders.js:1542`), nên luôn là kênh quầy;
  - `donApp.chiTinh` và `taoPhien` truyền kênh từ code (`donApp.js:254`, `giuCho.js:86`);
  - `chotPhien` suy kênh từ việc có dòng `pos_don_app` trỏ tới phiên hay không (`giuCho.js:183`).
  - Thân yêu cầu không điều khiển được kênh hay ngày.
- `orderItems` dựng hoàn toàn ở máy chủ (`orders.js:526–660`), không trải `...item` từ thân yêu cầu. Vì vậy `dot_unit_price`, `dot_id`, `ten_dot`, `giam_dot` chỉ đến từ `tinhUuDai` / `docDotChay`. Máy khách không cài được giá đợt.
- Dòng thẻ, gói, nạp, gift card (mã sản phẩm âm, `khongGiam`) và dòng giá 0 không bao giờ nhận đợt (`uuDai.js` hàm `banGia`).
- `% pt` bị kẹp 1–90 ngay lúc lưu. Tổng tiền: `giam_dot` được trừ cả ở trần chiết khấu lẫn ở `total`, và `total` có `Math.max(0, …)`. Không thấy đường nào làm tổng âm hay giảm hai lần qua kênh do người ngoài điều khiển.

**3. Cửa App KH `/api/kh/menu`** (`server/routes/kh/index.js`, hàm `dotKhach` / `uuDaiKhach` / `monKhach` / `menuKhach`)
- Thông tin đợt trả cho App đi qua danh sách trắng: chỉ `ten`, `pt`, `cong_hang`, `den`, cùng các giá tính sẵn.
- Không trả `dot_id`, người sửa, giá vốn hay tồn kho. Không có dữ liệu riêng của khách mới nào bị lộ.

**4. Hoàn tiền / đối soát / hoá đơn** (`server/utils/tienDaTra.js:27`, `server/utils/doiSoat.js`, `server/routes/hoaDon.js`, `server/utils/manKhach.js`)
- Chỉ thêm phép trừ `giam_dot` vào cách tính sẵn có.
- Câu SQL đối soát là câu tĩnh có tham số. Hoàn tiền vẫn bị chặn trên bởi `total − shipping_fee`.
- Mình không thấy lỗi phân quyền hay rò dữ liệu. Phần đúng / sai của con số là việc soát nghiệp vụ, không thuộc soát bảo mật.

**5. Sao lưu** (`server/routes/backup.js`): chỉ thêm hai bảng vào danh sách sao lưu, theo khuôn sẵn có.

**6. Phía quầy (client)**
- Các file đã xem: `DotGiam.jsx`, `DoiSoat.jsx`, `doiSoatDot.js`, `InvoicePreview.jsx`, `InvoicePrint.jsx`, `hoaDon.js`, `chuKhach.js`, `api.js`.
- Tên đợt (do quản lý nhập) chỉ được vẽ bằng JSX, nên React tự thoát ký tự. `dangerouslySetInnerHTML` chỉ dùng cho mã QR dạng SVG sẵn có.
- Lối in (`InvoicePrint.jsx:370`, `VeTrang.jsx:84`, `InPhieu.jsx:104`) lấy `innerHTML` của nút đã được React vẽ, nên chữ đã được thoát. Không có XSS lưu trữ qua tên đợt.
- `dotGiamApi` gọi qua `api.js`, không có `fetch` trần.

## Ghi chú, không phải lỗ hổng
- `PUT /flash/dot/:id` cho quản lý sửa mọi đợt. Đây là đúng thiết kế: quán chỉ có một chủ, và quyền đã kiểm ở máy chủ.
- `GET /api/pos/products` (`authenticateServiceOrUser`) giờ trả thêm `dot` kèm `id`. Chỉ nhân viên và SX đã xác thực đọc được, và đây không phải dữ liệu nhạy cảm.
```

SOÁT BẢO MẬT: ĐẠT

## Đếm nghiệm thu (phieu.md `## Nghiệm thu`, đủ 8 mục, không lấy mẫu)

- A · Bảng điều khiển — có: `thu_GIAMDOT1.js` mục [A] (A1–A7, A1b, A2b–A2h, A3b/c, A4b/c, A6b): lưu, % 1–90 (0 / 91 / số lẻ → 400), quyền 403
  cùng cổng Giờ vàng, trạng thái Đang / Sắp / Đã hết, cảnh báo trùng, hai người cùng lưu, Tắt đợt có món ngừng bán; bước `server/nang_cap/083_dot_giam.js`;
  màn `client/src/pages/CaiDat/DotGiam.jsx`. Đột biến BV-QUYEN, BV-VAI-TRO, VS-TAT-VAN-KIEM-BAN, VS-BAT-BO-KIEM-BAN bắt.
- B · Một hàm quyết giá — có: mục [B] (B1–B20, B5b, B6b/c, B7b/c, B9c/d, B11b, B17b/c, K1) — 3 nhánh luật B × thường / có hạng, số tính tay, Giờ vàng hai
  chiều, mã % / voucher sau đợt, biên 00:00 / 23:59:59, sai kênh, hai đợt trùng, client gửi giá thấp bị bỏ qua, mọi đường tạo đơn (quầy, tính thử,
  phiên chuyển khoản, đơn App); luật ở `server/utils/uuDai.js` + `chonGioVang` `server/utils/giaHang.js`. `thu_GIAOMA1.js` [S5] ngưỡng mã Ahamove sau đợt.
- C · Ghi đơn & in — có: mục [C] (C1–C12, C8b, C12b): dòng đơn chụp tên / tiền đợt, bill dòng "Ưu đãi <tên đợt>" (chữ cài được), điểm theo tiền thật,
  huỷ thật C6 (hoàn 24.300), đền thật C7 (chặn 25.201, nhận 25.200), bill dự phòng `tienDuPhong`.
- D · Đối soát — có: mục [D] (D1, D1b, D2): tổng giảm theo đợt theo ngày / tuần / tháng, tách theo đợt; tổng thu không lệch (bán +72.900, trả ra +24.300,
  ròng +48.600).
- E · Quầy — có: mục [E] (E1/b/c, E2/b, E3, E4/b/c) + bản mẫu `ban_mau_pos/ban_mau_pos.html`; `bash ban_mau_pos/chay_thu.sh` 235 đạt · 0 hỏng
  (người soát chạy), số phép không giảm.
- F · App / web — có: mục [F] (F1–F3, F1b–e): `dot`, `gia_dot`, `gia_hang[]` theo luật B, `uu_dai` gồm Giờ vàng, đợt chỉ Quầy không hiện;
  `HOP_DONG_API_KH.md` PHIEN_BAN 48 (TẠM) có ghi chú, khối máy đọc, nhật ký; `thu_HOPDONG_KH.js` 189 đạt · 0 hỏng.
- G · Bài thử — có: `bang_chung_do.txt` — thu_GIAMDOT1 trên gốc 3 đạt · 88 hỏng, HEAD 91 · 0 (`SỐ CA thu_GIAMDOT1.js: 91`); thu_GIAOMA1 gốc 101 · 2,
  HEAD 103 · 0 (`SỐ CA thu_GIAOMA1.js: 103`); `dot_bien.py` 86 đột biến · BẮT 86, đối chứng xanh; ca K5 K1 (đơn không có món đợt tính y số cũ).
- H · Thử tay — có: ba thao tác ở `ke_hoach.md` §7, chép lại ở báo cáo dưới cho chủ quán.

8/8 mục có bằng chứng.

## Báo cáo 7 mục

```
VIỆC:        GIAM-DOT-1 — Giảm giá theo đợt
ĐÃ SỬA:      server/nang_cap/083_dot_giam.js — bảng pos_dot_giam + pos_dot_giam_mon, cột đợt ở pos_orders / pos_order_items (số bước TẠM)
             server/utils/dotGiam.js — kiemDot (kiểm thân yêu cầu, Tắt đợt không xét món ngừng bán), luuDot (một giao dịch), docDot / dsDot, docDotChay
             server/routes/dotGiam.js + flash.js — cửa /api/pos/flash/dot (cùng quyền Giờ vàng)
             server/utils/uuDai.js tinhUuDai — luật B (đợt → hạng / Giờ vàng, lấy giá có lợi nhất); giaHang.js chonGioVang (Q1)
             server/routes/orders.js — đợt theo kênh + ngày phiên ở mọi đường tạo đơn; giam_dot trừ ở trần chiết khấu, tổng, ngưỡng mã
             server/utils/donApp.js, giuCho.js — kênh App / phiên chuyển khoản do máy chủ quyết
             server/utils/tienDaTra.js, doiSoat.js, manKhach.js, chuKhach.js; routes/hoaDon.js, products.js, backup.js, kh/index.js — bill, đối soát, menu App
             client/src: CaiDat/DotGiam.jsx + dotGiamTinh.js, BanHang/tinh.js (dongGioMoi, toppingMoi, nhanDot, dongUuDaiDot), BanHangMoi.jsx,
             KhungChonMon.jsx, InvoicePreview.jsx / InvoicePrint.jsx / utils/hoaDon.js (tienDuPhong), DoiSoat.jsx + doiSoatDot.js, api.js; build dist
             ban_mau_pos/ban_mau_pos.html — chip −20% + giá sau đợt; HOP_DONG_API_KH.md v48 TẠM
BÀI THỬ:     thu_GIAMDOT1.js trên gốc 05f69d2 → ĐỎ 3 đạt · 88 hỏng (mọi mục A–F); sau vá → XANH 91 · 0.
             thu_GIAOMA1.js thêm [S5] → gốc ĐỎ 101 · 2 (hai ca S5); sau vá XANH 103 · 0.
             dot_bien.py: 86 đột biến VS- / BV- · BẮT 86 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng xanh.
             npm test -- --day-du: PASS 220 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 có sẵn), dist KHỚP src.
             Bài cũ đổi danh sách trường (LUAT §6.7 / §6.8): ANHMON1, BH2, CHUKHACH1, GIAODIEN2, GONMENU1/2, KH1, KHAPI2, KHSP1, QUYENRA1, THONGTINMON1 — xanh.
             /ra-soat 3 lần + vòng sửa 4 (chat soát thay); /soat-bao-mat: 0 lỗi → ĐẠT.
ĐÃ RÀ K4:    grep "tinhUuDai(" server → 1 chỗ gọi trong orders.js:907 (mọi đường quầy / tính thử / phiên / App qua taoDonGoc) + giaHang.js:20 (giá hạng
             menu); grep "flash_discount" tienDaTra.js:27 → trừ thêm giam_dot; hoaDon.js:95 tách giamDot; doiSoat.js thêm cột `dot`, manKhach.js mỗi
             đợt một dòng; grep "data.(subtotal|discount) -" InvoicePreview.jsx → 0 (3 chỗ gom về tienDuPhong, ca C12b); đường huỷ / đền thử thật
             (C6, C7); ngưỡng mã Ahamove orders.js (S5). Đã xử lý hết; báo cáo theo mã cũ (reports.js) ghi Phát hiện.
CHƯA KIỂM:   Không thử giao diện thật trên điện thoại / máy in thật (H là việc chủ quán). Nối dây JSX BanHangMoi / KhungChonMon / InvoicePreview chỉ khoá
             bằng phép dò mã nguồn (E4c, C12b), không dựng cây React. Không đo bước 083 chép _sao_luu hai bảng đơn trên Turso thật (thời gian khởi động).
             thu_GIAMDOT1 / thu_GIAOMA1 [S5] chưa nằm trong kiem_tra_truoc_khi_giao.js (ngoài Phạm vi) → npm test chưa canh. Ca hai người cùng lưu chạy
             tuần tự trong một tiến trình, không phải hai máy thật. Số bước 083 và PHIEN_BAN 48 là TẠM. App KH chưa đọc trường mới (chat gửi thư).
GIT:         994fc282 GIAM-DOT-1: bằng chứng — dòng SỐ CA ghi đủ đường dẫn cong_cu/ (cổng A16)
             b301f409 GIAM-DOT-1: soát bảo mật (0 lỗi — ĐẠT), đếm nghiệm thu 8/8, báo cáo 7 mục, bài học
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 5 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học

### Gom sự cố
- Soát 1 bắt: bảng chỗ vá thiếu file client (bill dự phòng, màn Bán hàng), ca huỷ / đền chỉ tên mà không gọi đường thật, phép lưu đợt chặn cả việc TẮT
  đợt có món ngừng bán (K5).
- Soát 2 bắt: chỗ vá ngưỡng mã Ahamove (orders.js) không có ca + đột biến — đã ghi nhầm vào CHƯA KIỂM trong khi `thu_GIAOMA1.js` có sẵn khung thử;
  số "85 · 4" chép tay sai (thật 85 · 6).
- Soát 3 bắt: số đột biến cũ 73 / 82 còn sót ở `bang_chung_do.txt`; đột biến kế hoạch đổi tên không có bảng đối chiếu.
- Người gác chặn: [B-MANOI] heredoc python nhắc file bảo vệ; [SED-I]; [B-CD-VITRI] mkdir trước cd; [B-PHANTICH] `$'…'` và nối lệnh sau khi chạy script.
  Đều đổi cách làm theo hướng dẫn (script ra nháp, Edit, tách lệnh).
- Lệnh phải làm lại: chép hai file cùng tên `dotGiam.js` vào cùng thư mục nháp (ghi đè) → đổi tên bản lưu.

### Xếp ngăn
- KHOÁ 1 (ngoài Phạm vi — đề xuất): `kiem_tra_truoc_khi_giao.js` thêm `chayBaiThat('cong_cu/thu_GIAMDOT1.js')` và `chayBaiThat('cong_cu/thu_GIAOMA1.js')` như
  các bài thu_* khác (grep hôm nay: cả hai chưa có trong file). Ca đỏ: chạy trên gốc 05f69d2 → GIAMDOT1 88 hỏng, GIAOMA1 2 hỏng (S5). Lý do: npm test hôm nay không canh luật B sau khi gộp.
- KHOÁ 2 (ngoài Phạm vi — đề xuất, tu_chay/cong.js hoặc mẫu dot_bien.py chung): `dot_bien.py` tự ghi dòng "TỔNG n đột biến · BẮT m" + đối chứng vào
  `bang_chung_do.txt`, cổng so số đó với số tên trong DOT_BIEN. Ca đỏ: sửa tay số trong bằng chứng lệch số tên → cổng ✗. Lý do: ba lần số chép tay sai / sót.
- KHOÁ 3 (ngoài Phạm vi — đề xuất, cổng A17/A18): mỗi file `server/` / `client/src/` có trong `git diff --name-only` phải xuất hiện ít nhất một lần trong
  bảng "chỗ vá → đột biến". Ca đỏ: bảng vòng đầu của việc này (thiếu InvoicePreview.jsx, BanHangMoi.jsx). Lý do: soát 1 bắt đúng lỗ này.
- NGUYÊN TẮC 1 (K3): ca mang tên một đường (huỷ, đền) phải GỌI đường đó qua cửa thật, không tự tính lại số. Ví dụ: C6 / C7 vòng đầu chỉ tính số.
- NGUYÊN TẮC 2 (K5): phép kiểm lúc LƯU cấu hình không được chặn thao tác TẮT / gỡ (thao tác làm hệ an toàn hơn). Ví dụ: Tắt đợt có món ngừng bán bị 400.
- NGUYÊN TẮC 3 (K1): trước khi ghi một chỗ vá vào CHƯA KIỂM, grep `cong_cu/thu_*.js` tìm bài cũ đã có khung cho đường đó. Ví dụ: Ahamove → thu_GIAOMA1.
- NGUYÊN TẮC 4 (K1 / K4): sau mỗi vòng sửa, số trong hồ sơ lấy từ lần chạy máy in ra, grep CẢ trang_thai.md lẫn bang_chung_do.txt tìm mọi dòng
  "TỔNG|ĐỐI CHỨNG|đạt ·"; đột biến kế hoạch đổi tên / bỏ thì ghi bảng đối chiếu.
- NGUYÊN TẮC 5 (K7): dòng `SỐ CA` ghi ĐÚNG đường dẫn bài như cổng đọc (`SỐ CA cong_cu/thu_X.js: N`, cong.js:337 khớp nguyên `\S+`), và chạy
  `cong.js chay` ngay sau lần bằng chứng đầu, không để tới cuối. Ví dụ: lần cổng đầu đỏ 13 dòng A16 chỉ vì thiếu tiền tố `cong_cu/`.
- BỎ 3: lần chạy cổng đầu bị dừng vì giới hạn chạy nền 10 phút đặt quá ngắn — đặt lại 90 phút, chạy xong.
- BỎ 1: chép hai file cùng tên vào một thư mục nháp — một lần, đã đổi tên bản lưu.
- BỎ 2: các lần người gác chặn — đều là luật đã có, đã đổi cách làm; không có luật mới cần thêm.
- Dọn: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm làm thay mà việc này phát hiện. Máy không sửa `KHUON_LOI.md`
  (ngoài Phạm vi) — bốn NGUYÊN TẮC trên là đề xuất cho chat soát gom vào HOC-<n>.

## Cổng (`node tu_chay/cong.js chay . 5fcf2ed^ HEAD viec/GIAM-DOT-1`)

Lần 1 (HEAD b301f409) — đỏ, nguyên các dòng ✗:
```
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_ANHMON1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BH2.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_CHUKHACH1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAMDOT1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAODIEN2.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAOMA1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GONMENU1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GONMENU2.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KH1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHAPI2.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHSP1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_QUYENRA1.js: <N>"
✗ [A16] viec/GIAM-DOT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_THONGTINMON1.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 13 lý do
```
Sửa: 13 dòng `SỐ CA thu_…` → `SỐ CA cong_cu/thu_…` (số ca giữ nguyên), commit 994fc282.

Lần 2 (HEAD 994fc282, cây sạch):
```
· CẢNH BÁO A16: `cong_cu/thu_BH2.js` chạy trên gốc in 99 ca ≠ 100 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo BH2 (chỉ cảnh báo, không đỏ): việc này đổi đúng một dòng thu_BH2.js (nhóm Khuyến mãi thêm nút `/settings?the=dotGiam`); gốc in 99 ca
(98 đạt · 1 hỏng F6), head 100 đạt · 0 hỏng — khớp bang_chung_do.txt dòng thu_BH2. Mình chưa truy tới dòng nào của bài sinh ca thứ 100 (CHƯA KIỂM nhẹ).

HEAD ĐÃ KIỂM: 994fc282

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Bước 083 → **087**; hợp đồng v48 → **v54**; ghép uuDai.js với co_so của VOUCHER-3; menu App với hienTrenApp (THONG-BAO-KM-1) và nhan (NHAN-MON-1).
- Phát hiện: cửa ghi đợt giảm (server/routes/dotGiam.js) chưa nằm trong danh sách 24 file của bài NHATKY-CAIDAT-1 → đổi đợt chưa vào Nhật ký Cài đặt — làm sau khai trương.
- Phát hiện: thu_gia_lap.js chạy 96,6 s (> 80 % hạn 120 s) ở máy chat — báo chủ quán, không nới hạn.
- Ghép main sau #219: code không đổi so với 8a9f5eaa đã kiểm (git diff ngoài viec/ rỗng).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: c8390f5e
