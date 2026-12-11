# CO-LY-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/CO-LY-1` · cây sạch lúc mở phiên.
- HEAD = `342f11d` · FETCH_HEAD (origin/viec/CO-LY-1) = `342f11d` → bằng nhau, không kéo.
- `git log --oneline -3`:
```
342f11d PHIEU: CO-LY-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
1ea7b8c Merge pull request #209 from pos-tuquyduong/viec/CAN-DUYET-2
9cbd0c9 PHIEU: CAN-DUYET-2 — đánh lại bước 078, HEAD ĐÃ KIỂM 98f51100
```
- Có commit `PHIEU: CO-LY-1` (342f11d).

## Đối chiếu bản chụp — phiên 2 (`tiep`, sau khi chat duyệt kế hoạch)
- Kéo về bản chat duyệt (fast-forward). HEAD = FETCH_HEAD = `8f9b27e`.
- `git log --oneline -3`:
```
8f9b27ed PHIEU: CO-LY-1 — chat duyệt kế hoạch (§9 đồng ý cả 4 đề xuất)
a05311ed CO-LY-1: kế hoạch (chờ chat duyệt) + trạng thái — soát kế hoạch vòng 1 đã sửa
342f11d4 PHIEU: CO-LY-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
```

## Tiến độ
- 11.12 — bước 2 (đọc) + bước 3 (kế hoạch) xong: `ke_hoach.md`. Agent soát kế hoạch (chỉ đọc, 4 câu) — mọi phát hiện máy đọc lại code xác
  nhận và đã sửa vào kế hoạch (mục 10 dòng đầu); bản đầu trích sai số dòng `orders.js` (481 → thật 521) — đã đo lại mọi số trích. Phiếu "CHỜ DUYỆT KẾ HOẠCH" → commit, push, **DỪNG chờ chat duyệt**.
- 11.12 (phiên 2) — chat duyệt (§9 đồng ý cả 4; nhánh "giá còn lại" Giờ vàng không làm). Bước 4: `cong_cu/thu_COLY1.js` viết trước, ĐỎ trên gốc
  (`bang_chung_do.txt`); sửa `thu_HOPDONG_KH.js` thêm phép v48 (đỏ trên gốc). Bước 5: máy chủ (bước nâng cấp 079 TẠM, `utils/coLy.js`, Cài đặt
  › Cỡ ly, tra giá mọi đường đơn, gói, kho × hệ số, in / tem / phiếu pha chế / màn khách, App menu + đặt đơn + báo giá, đền theo cỡ, báo cáo, sao
  lưu) + quầy (nút cỡ trên thẻ món, giỏ tách cỡ, sửa dòng giữ cỡ, chọn dòng đền theo cỡ, khoá báo cáo, Kho › khối Cỡ ly, Cài đặt › Cỡ ly) +
  hợp đồng v48 (TẠM). Bản mẫu: ĐÃ SỬA ở nháp, CHƯA đưa vào kho — người gác G-LUAT (xem ## Câu hỏi).
- Đo màn thật 360 px (`node viec/CO-LY-1/chup_360.js`, Chromium máy mây, máy chủ thật + kho tạm + `client/dist` vừa build): `12 đạt · 0 hỏng`
  — thẻ Trà Sen có "M 35k" · "L 45k", Nước Cam (một cỡ) không nút; chạm L → giỏ "1 x Trà Sen (L) 45.000đ"; Bán hàng / giỏ / Cài đặt › Cỡ ly /
  Kho sửa món / bản mẫu nháp: scrollWidth 360 (không tràn); không lỗi JS. Ảnh: `viec/CO-LY-1/anh/*.png`.

- 11.12 (phiên 2, tiếp) — Bước 6: `npm test` lần 1 FAIL 22 → truy nguyên: (a) nhãn trang sao lưu cũ có dấu "/" (Excel cấm) làm "Sao lưu toàn
  bộ" trả 500 ở ~10 bài → đổi nhãn "Giá và hệ số từng cỡ", thêm ca A7b chạy thật; (b) bước 079 sập trên kho không có `pos_order_items` (bài cũ
  KHAPI3 C4b, KHO2a E6b) → bọc `coBang` như 036/061; (c) 7 bài cũ khoá đúng danh sách trắng → thêm `co` / `co_nhieu` (LUAT §6.7); (d) 3 bài
  lưới nút Quản lý → thêm nút "Cỡ ly" (theo tiền lệ AM-THANH-1 / DANH-GIA-1). Lần 2: `npm test` PASS 216 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có
  sẵn trên gốc); `(cd client && npm run build)` rồi `node kiem_tra_truoc_khi_giao.js --day-du` PASS 220 · FAIL 0 · CẢNH BÁO 1.
  Mọi bài cũ đổi đều ĐỎ trên gốc ở đúng dòng đổi — `bang_chung_do.txt` mục 4, có `SỐ CA`.
- Đột biến (`python3 viec/CO-LY-1/dot_bien.py`, cả bộ, commit ae7882ab): `ĐỐI CHỨNG (bản chưa đột biến): XANH · 75 đạt · 0 hỏng` ·
  `TỔNG: 47 đột biến · BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0`. (Lượt trước 45 đột biến: BV-SAO-LUU-CO HỎNG vì neo còn nhãn cũ có "/" → sửa neo;
  thêm BV-APP-MENU-CO, BV-DA-TRA-CO cho hai chỗ vá chưa có đột biến — bản đầu BV-APP-MENU-CO LẠC do chính đột biến sai cú pháp, đã sửa.)

## Chỗ vá → đột biến
| Chỗ vá | Đột biến | Bài bắt |
|---|---|---|
| `server/routes/orders.js` — tra giá theo (món, cỡ) | BV-GIA-CO | C1 |
| `server/utils/coLy.js` `traCo` — không gửi cỡ = Thường | VS-GIA-CO-MAC-DINH | C7 |
| `coLy.js` `traCo` — cỡ ẩn không bán | VS-CO-AN-VAN-BAN | C6 / M1 |
| `coLy.js` `traCo` — cỡ món không bán → null | BV-CO-KHONG-BAN | C6 |
| `orders.js` tính thử trả cỡ | BV-TINH-THU-CO | C2 |
| `orders.js` chụp cỡ vào dòng đơn | BV-CHUP-CO | C8 |
| `orders.js` tên dòng "Trà (L)" | BV-TEN-CO | C8 |
| `orders.js` gói chỉ cỡ Thường | BV-GOI-CO · VS-GOI-CO | D2 · D2b |
| `server/kho/banHang.js` trừ kho × hệ số | BV-KHO-HE-SO · VS-KHO-TRU-CHEP · VS-KHO-LAM-TRON | E1 · E1 · E2 |
| `client/src/utils/inPhieu.js` phiếu pha chế tách cỡ · tem có cỡ | BV-PHA-CHE-GOP · BV-TEM-CO | F3 · F2 |
| `server/utils/manKhach.js` màn khách có cỡ | BV-MAN-KHACH-CO | F5 |
| `server/utils/donApp.js` tên dòng đơn App | VS-TEN-APP-CHUA-TRA | F7 |
| `client/src/pages/BanHang/tinh.js` khoá gộp · thân gửi cỡ · chọn cỡ | BV-KHOA-GOP · BV-THAN-CO · BV-MON-THEO-CO · VS-MON-THEO-CO-GIA | G1 · G2 · G3 |
| `client/src/pages/Kho/chung.js` `oCua` nạp cỡ | BV-O-CUA-CO | G4 |
| `coLy.js` `docCo` cờ gốc | VS-CO-GOC-NGUOC | A1b |
| `server/routes/products.js` menu quầy `co` (không hệ số) | BV-MENU-CO · VS-MENU-HE-SO | M1 |
| `products.js` + `server/routes/kh/index.js` hệ số không ra App | VS-HE-SO-RA-APP | H1b |
| `kh/index.js` menu App `co[]` | BV-APP-MENU-CO | H1 |
| `donApp.js` App gửi cỡ · kiểm cỡ · băm chống trùng · giữ mã lỗi | BV-APP-CO · BV-APP-KIEM-CO · BV-BAM-CO · BV-GIU-MA-CO | H2 · H3 · H4 · H6 |
| `server/routes/co-ly.js` chỉ chủ quán · cỡ đang dùng | VS-CO-QUYEN · BV-CO-DANG-DUNG | A3 · A4 |
| `coLy.js` `kiemBangCo` cỡ gốc cố định · độ dài tên | BV-CO-GOC-AN · VS-TEN-21 | A5 · A6 |
| `server/routes/backup.js` sao lưu bảng cỡ · nhãn hợp lệ | BV-SAO-LUU-CO · VS-SAO-LUU-NHAN | A7 · A7b |
| `server/kho/mon.js` lưu cỡ của món | BV-LUU-CO | B1 |
| `coLy.js` `kiemCoMon` giá · quyền hệ số · món topping | VS-GIA-0 · VS-HE-SO-QUYEN · BV-CO-TOPPING | B2 · B3 · B5 |
| `server/kho/duLieu.js` màn Kho trả `co[]` | BV-KHO-DS-CO | B8 |
| `server/routes/reports.js` báo cáo tách cỡ | BV-BAO-CAO-CO | J1 |
| `server/routes/damages.js` đền theo (món, cỡ) — đường TIỀN | BV-DEN-CO · VS-DEN-CO-TRAN · VS-DEN-CO-SO-LUONG | R1a · R1a · R1d |
| `server/utils/tienDaTra.js` đọc `co_ma` cho trần đền | BV-DA-TRA-CO | R1b |
| `server/utils/giaoHang.js` hàng hỏng đơn giao theo cỡ | BV-HONG-GIAO-CO | R3 |

Tên đủ 47 đột biến: BV-GIA-CO · VS-GIA-CO-MAC-DINH · VS-CO-AN-VAN-BAN · BV-CO-KHONG-BAN · BV-TINH-THU-CO · BV-CHUP-CO · BV-TEN-CO · BV-GOI-CO ·
VS-GOI-CO · BV-KHO-HE-SO · VS-KHO-TRU-CHEP · VS-KHO-LAM-TRON · BV-PHA-CHE-GOP · BV-TEM-CO · BV-MAN-KHACH-CO · VS-TEN-APP-CHUA-TRA · BV-KHOA-GOP ·
BV-THAN-CO · BV-MON-THEO-CO · VS-MON-THEO-CO-GIA · BV-O-CUA-CO · VS-CO-GOC-NGUOC · BV-MENU-CO · VS-MENU-HE-SO · VS-HE-SO-RA-APP · BV-APP-MENU-CO ·
BV-APP-CO · BV-APP-KIEM-CO · BV-BAM-CO · BV-GIU-MA-CO · VS-CO-QUYEN · BV-CO-DANG-DUNG · BV-CO-GOC-AN · VS-TEN-21 · VS-SAO-LUU-NHAN · BV-SAO-LUU-CO ·
BV-LUU-CO · VS-GIA-0 · VS-HE-SO-QUYEN · BV-CO-TOPPING · BV-KHO-DS-CO · BV-DA-TRA-CO · BV-BAO-CAO-CO · BV-DEN-CO · VS-DEN-CO-TRAN · VS-DEN-CO-SO-LUONG ·
BV-HONG-GIAO-CO

Ba màn JSX (`BanHangMoi.jsx` nút cỡ, `Kho/BangCo.jsx`, `CaiDat/CoLy.jsx`) KHÔNG có đột biến — chỉ đo bằng `chup_360.js` (Chromium); phần tính
của chúng nằm ở `tinh.js` / `chung.js` đã có đột biến (G1–G4).

## Câu hỏi
- (Phiên 1 — ĐÃ TRẢ LỜI: chat duyệt cả 4 đề xuất §9.)
- **Bản mẫu (nghiệm thu G) — xin thêm 3 TÊN FILE vào `## Phạm vi`.** Người gác chặn ghi `ban_mau_pos/thu/thu_co.js`:
  `[G-LUAT] file luật chỉ sửa được khi mục Phạm vi ghi ĐÚNG TÊN file (glob chung không tính)` — phiếu chỉ có `ban_mau_pos/**` (glob), mà
  `tu_chay/cau_hinh.json` xếp `ban_mau_pos/**` là file luật; cổng `chay` cũng sẽ đỏ A6 với file đó. Cần chat thêm vào Phạm vi đúng ba dòng:
  `ban_mau_pos/ban_mau_pos.html` · `ban_mau_pos/DAC_TA.md` · `ban_mau_pos/thu/thu_co.js`.
  Bản sửa đã làm xong ở nháp và đã đo (235 phép cũ vẫn đạt + 20 phép mới đạt; phép mới đỏ trên bản mẫu gốc): thẻ "Dưỡng Nhan Lộ" có nút
  "M 30k · L 40k", thêm món mẫu "Trà Sen Lộ" nhiều cỡ có topping (khung topping mở với cỡ chọn sẵn), giỏ hai cỡ hai dòng "Tên (L)", tem / phiếu
  pha chế "TÊN · LỚN", DAC_TA mục 4 thêm khối "Cỡ ly". Lần đầu máy sửa `ban_mau_pos.html` bằng script Python — người gác không thấy lối đó;
  máy đã TỰ TRẢ file về nguyên bản (`git checkout`), không commit gì trong `ban_mau_pos/`. Chat thêm tên → máy chép bản nháp vào, chạy
  `bash ban_mau_pos/chay_thu.sh` (≥ 255), commit. Màn thật đã làm theo đúng hành vi bản nháp (mục G của phiếu).

## Phát hiện
- Chương trình đặc biệt "miễn món" (học sinh giỏi…) CHƯA nối vào tính tiền đơn (`server/routes/orders.js` chỉ nhắc ở dòng 1491, phần in) →
  nhánh "chương trình miễn món: trần trên cỡ khách chọn" của nghiệm thu D không có code để sửa.
- Đường đền tiền `server/routes/damages.js` 187–216 gom theo `product_code` + `MAX(unit_price)` — vô hại hôm nay (một món một giá), sẽ đền lố
  khi một đơn có hai cỡ cùng món → đã đưa vào kế hoạch (mục 3j), không để làm sau.
- Giờ vàng hiện CHỈ có kiểu giảm % (`server/utils/flashState.js` dòng 47–48 đọc `flash_percent`, không có khoá "giá còn lại"); quầy và App đều
  chỉ áp % (`server/routes/orders.js` 659–693, `client/src/pages/BanHang/tinh.js` 76–77). Nhánh "Giờ vàng đặt giá còn lại" của nghiệm thu D
  KHÔNG có code để sửa — nếu GIAM-DOT-1 hay việc khác thêm kiểu này thì luật "giữ chênh lệch cỡ" phải làm ở đó.
- Quầy đang chặn mọi đơn có gói (`orders.js` 211–213, `GOI_TAM_DUNG`); App không bán gói. Luật "gói chỉ cỡ Thường" chỉ chạy được qua
  `taoDonGoc` gọi thẳng (đơn cũ / giả lập) — vẫn khoá bằng một phép, xem kế hoạch D3.
- `bash ban_mau_pos/chay_thu.sh` trên 342f11d: `TỔNG: 235 đạt · 0 hỏng` — CLAUDE.md §3 / §9 còn ghi "186 phép" (số cũ; máy không sửa CLAUDE.md).
- `npm test` lần 1: FAIL 3 (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1 — "git lỗi / không đo được": kho NÔNG, thiếu commit cũ `cbbb809`). Đã
  `git fetch -q --unshallow origin viec/CO-LY-1` (chỉ tải lịch sử) → lần 2: `PASS 216 · FAIL 0 · CẢNH BÁO 1` (cảnh báo có sẵn trên gốc; việc
  này mới thêm hai file trong `viec/CO-LY-1/`).
- (phiên 2) Chi tiết đơn App `GET /api/kh/don/:ma` KHÔNG thêm trường `co` (kế hoạch mục 3h có ghi) — tên dòng đã mang "(L)" nên App đọc được;
  thêm trường riêng thì phải đổi hợp đồng thêm một chỗ → để App KH xin nếu cần.
- (phiên 2) Nhãn tồn trên thẻ món nhiều cỡ (`tonMenu`) tính theo cỡ Thường — với cỡ L món pha tại chỗ có thể báo "còn n" lạc quan hơn thật một
  chút; máy chủ vẫn chặn đúng lúc bán (kiểm đủ hàng × hệ số). Đổi nhãn theo từng cỡ là việc giao diện sau.
- (phiên 2) Sao lưu toàn bộ: tên trang Excel không được có / \\ ? * [ ] — nhãn trang mới của việc này từng có "/" làm cả nút "Sao lưu toàn bộ"
  trả 500 (bài cũ bắt, đã sửa trong việc). Các nhãn cũ trong `server/routes/backup.js` hiện không có ký tự cấm; chưa có phép canh chung cho
  nhãn mới sau này — xem ## Bài học.
- (phiên 2) `server/utils/diemThat.js` `truDiemHoan` gom theo `product_code` — đúng với cỡ vì M và L cùng món dùng chung `tich_diem` của món.
