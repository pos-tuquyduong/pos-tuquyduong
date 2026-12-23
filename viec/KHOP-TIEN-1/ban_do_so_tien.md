# KHOP-TIEN-1 — Bản đồ số tiền (đọc code HEAD ed6177c, 22.12.2026)

## Tóm tắt cho chủ quán (lời thường)

- **Tin tốt:** quầy, màn khách và App đều tính tiền một đơn bằng **MỘT hàm chung** của máy chủ (`taoDonGoc` trong `server/routes/orders.js`).
  Báo giá App, phiên thu tiền, màn khách và lúc ghi đơn đều gọi lại đúng hàm đó. Không có chỗ nào "tự viết lại cách tính giá" để ra tổng khác.
- **Chỗ dễ lệch** là ở các nơi HIỆN số sau đó: hoá đơn, App, báo cáo, Đối soát, màn quầy. Nhiều nơi không đọc thẳng con số đã lưu mà **suy ngược**
  hoặc **cộng lại** từ các cột khác. Mỗi lần suy lại là một cơ hội lệch một đồng. Bộ kiểm của việc này canh đúng những chỗ đó.
- Mình đếm được **31 đại lượng tiền**, **19 nơi hiện / ghi**, và **14 phát hiện** (mục 5). Có 4 phát hiện có thể là lỗi thật, cần bạn xem
  (P1 két đơn thử, P2 báo cáo ngày, P3 dòng món trên App, P4 làm tròn giá hạng). Theo phiếu, việc này **không sửa** code tiền — chỉ ghi lại.

Cờ dùng trong bảng: **TÍNH LẠI** = số được tính lần hai (dù cùng hàm hay khác hàm) — nguy cơ lệch nếu đầu vào khác nhau. **CHÉP** = công thức viết lại ở
chỗ khác thay vì gọi hàm chung (trái LUAT §2 "một quy tắc — một hàm"). **LỆCH NGHĨA** = cùng tên trường, nghĩa khác nhau.

Nguồn: 4 agent chỉ đọc (đơn quầy · App KH · nơi hiện · hoàn/huỷ/khác) + máy tự đọc lại các dòng mang phát hiện (đánh dấu ✓ đã đọc lại trong lượt).
Số dòng là của HEAD ed6177c; code đổi thì `grep` tên hàm để tìm lại.

## 1. Đường đi của một đơn

**Quầy** (màn Bán hàng KHÔNG gọi `POST /orders` — `client/src/utils/api.js:577-588` không có hàm tạo đơn):
1. `POST /orders/tinh-thu` (`orders.js:1682-1687`) → `taoDon(…, {chiTinh, tinhThu})` → giỏ hiện số máy chủ (`BanHangMoi.jsx:224-242`).
2. `POST /thanh-toan/phien` (`thanh-toan.js:77`) → `giuCho.taoPhien` (`giuCho.js:72-176`): `taoDon` chiTinh lấy `tong` (`:98-100`), giữ ví khách rồi ví mẹ
   (`:115-118`), ghi `pos_phien_thanh_toan` (`:138-139`). Quầy so phiên với số đang hiện trước khi thu (`BanHangMoi.jsx:403`).
3. Chốt: `POST /thanh-toan/phien/:id/chot` (`thanh-toan.js:103-118`) · webhook QR (`:205-294`) · `xac-nhan-tay` (`:130-157`) → `giuCho.chotPhien` (`:181-231`)
   → `taoDon` ghi thật với `taoLuc = phien.tao_luc` (`:202-206`).
- `POST /orders` thẳng (`orders.js:1586`) chỉ còn nhận tiền mặt: cổng `taoDon` (`:219-236`) chặn ví (`VI_PHAI_QUA_PIN`), CK (`CK_PHAI_QUA_PAYOS`), nợ, gói.

**App KH**: `POST /gio/bao-gia` (`kh/index.js:550`) → `donApp.baoGiaKhach` (`donApp.js:334`) → `chiTinh` (`:257`) → `taoDon(…, {chiTinh, tinhThu, kenh:'app'})`.
`POST /don` (`kh/index.js:559`) → `donApp.datDon` (`:353`): báo giá lại (`:372`), lệch `tong_da_xem` → 409 `GIA_DA_DOI` (`:378`); `taoPhien` (lệch → `GIA_DA_DOI`,
`:418-421`); trả ví → `chotPhien` ngay (`:423`); trả QR → webhook → `chotPhien`. **Kết luận:** cùng hàm với quầy (`donApp.js:2-3` ghi rõ không tự tính tiền).

**Giờ vàng hết giữa chừng:** trước lúc tạo phiên → `GIA_DA_DOI`, khách thấy giá mới. Sau lúc tạo phiên (QR chưa về) → chốt theo `phien.tao_luc`
(Giờ vàng `orders.js:824`, đợt `:810`, hạn voucher `:881`) → **giá lúc tạo phiên thắng**. Nhưng hạng (`:795`) và hạn mã giảm (`getToday()`, `:726`) đọc
theo giờ chốt — xem P10.

## 2. Bảng đại lượng — nơi TÍNH / nơi GHI

| # | Đại lượng | Nơi TÍNH (file:dòng · hàm · công thức) | Nơi GHI | Cờ |
|---|---|---|---|---|
| 1 | Giá gốc món | `orders.js:537` taoDonGoc: `unitPrice = layTuGoi?0 : rieng?rieng.gia : co.gia`; `itemTotal = unitPrice×sl` (`:538`) | `pos_order_items.unit_price, total_price` (`orders.js:1287-1296`) | — |
| 2 | Cỡ ly | `coLy.js:54-60` traCo: giá cỡ ở `pos_mon_co`; không gửi cỡ = cỡ thường | `pos_order_items.co_ma, co_ten` (`orders.js:544, 1296`) | — |
| 3 | Topping | `topping.js:56-83` dongTopping: mỗi topping một dòng, `quantity = so_phan×sl`, `total = price×phan×sl`; bán riêng `giaBanRieng` (`:86-90`) | `pos_order_items.dong_cha_id` (`orders.js:1295`) | — |
| 4 | Tạm tính | Σ total_price (`orders.js:539, 560, 577, 613, 634, 661`) kể cả gói/thẻ/nạp/gift; riêng món thường: `tamTinh` (`uuDai.js:27`), `tienMonThuong` (`orders.js:689`) | `pos_orders.subtotal` (`:1242`) | hai cơ sở (P7) |
| 5 | Giờ vàng | `giaHang.js:34-38` giaGioVang: `pt ? round(gia×(1−pt/100)) : gia−tru`; `chonGioVang` (`:45-52`); `orders.js:823-842`: `flash += (unit−gv)×qty`; có GV → tắt hạng cả đơn (`:844`), mã % 400 (`:869`) | `pos_orders.flash_discount` (`:1244`), `pos_order_items.flash_unit_price` (`:1294`) | client CHÉP `utils/gioVang.js:5-9` |
| 6 | Giá hạng | `giaHang.js:11-14` tiLeHangMon (0–90 %); `uuDai.js:80-96` banGia ✓: tiền giảm **theo dòng** `round(nen×q×h/100)` (`:86`), giá ly **theo ly** `round(nen×(1−h/100))` (`:93`) | `pos_orders.tier_discount, customer_tier`; `pos_order_items.tier_unit_price` (`orders.js:954, 1294`) | TÍNH LẠI hai kiểu làm tròn (P4) |
| 7 | Đợt giảm | `utils/dotGiam.js:38-49` docDotNgay; `uuDai.js:85` `gd = round(g×(1−pt/100))`; không tích "+ Hạng" → so hạng/đợt theo dòng (`:88`); `tongTheoDot` (`utils/dotGiam.js:141-149`) | `pos_orders.giam_dot` (`:1252`); `pos_order_items.dot_unit_price, dot_id` (`:955, 1295`) | tongTheoDot TÍNH LẠI; client `giaLuatB` so theo ly (P9) |
| 8 | Mã giảm | kiểm `orders.js:705-760`; `uuDai.js:32-46` tinhMa: % `round(conLai×v/100)` ≤ trần, tiền = v, một món `computeItemDiscountAmount` (`itemScopeDiscount.js:42-50`); chọn mã/hạng `uuDai.js:48-59`; cắt lần hai ✓ `orders.js:970-973` theo `subtotal` | `pos_orders.discount_code, discount_type, discount_value` (`:1243-1253`); `pos_discount_codes.used_count` (`:1374-1377`) | TÍNH LẠI (P7); `/discount-codes/validate` CHÉP (`discount-codes.js:80-185`) |
| 9 | Voucher tiền / % | `uuDai.js:103-129` tinhVoucher: tiền trước, % trên phần còn lại `round(tren×v/100)` ≤ trần; bỏ voucher 0đ (`orders.js:931-944`); `giamVoucher` (`:945`) | `pos_voucher_grants.status, used_order_id, so_tien_giam` (`:1398-1399`) | — |
| 10 | Voucher ship | `uuDai.js:130-138`: % trên phí gốc ≤ phí còn lại; tính lại sau mã Ahamove (`orders.js:984-990`) ✓ | `pos_orders.giam_ship` (`:1252`) | — |
| 11 | Phí giao + mã Ahamove | Ahamove báo phí lúc `POST /giao/bao-phi` → `pos_giao_bao_phi.phi` (`giaoHang.js:347`); đơn đọc lại `finalShippingFee = baoPhiGiao.phi` (`orders.js:877`); mã Ahamove `giaoHang.maChoDon` (`:232`); `phiKhachTra = phí − giamAha − giamShip` (`orders.js:989`) ✓ | `pos_orders.shipping_fee = phiKhachTra` (`:1245`) | phí gốc ghép lại 3 nơi (P8) |
| 12 | Quà chào mừng | phát `quaChaoMung.js:33-42`; trừ trước `viKhach.js:58` quaKhiTru = `min(quaVi, soTru)`; `orders.js:1205` | `pos_orders.qua_amount` (`:1252`); `pos_wallets.qua` | App CHÉP `quaDungDuoc` (`donApp.js:267-271` ← `giuCho.js:116`) |
| 13 | Chiết khấu tay | KHÔNG còn (`orders.js:860-863` khối `if (false && …)`; `:769-772`) — đúng QĐ 31.10 | chỉ `discount_reason` | — |
| 14 | Tổng | `orders.js:994-997` ✓ `max(0, subtotal − flash − dot − hạng − mã − voucher + phiKhachTra)`; tổng giảm `:1000` | `pos_orders.total`; `discount` = `discount_amount` = tổng giảm (`:1242-1243`) | LỆCH NGHĨA `discount_amount` (P12) |
| 15 | Phải trả / chia ví | `giuCho.js:100` `tong = round(total)`; `:115-118` `giu = min(khaDung, tong)`, `giuMe = min(khaDungMe, tong−giu)`, `conLai = tong−giu−giuMe`; taoDonGoc đối chiếu `|Σtrả − total| ≤ 1` (`orders.js:1117-1129`) | `pos_phien_thanh_toan.tong, giu_vi, giu_vi_me, con_lai` | client CHÉP `chiaTra` (`BanHang/tinh.js:362-367`) |
| 16 | Trừ tài khoản (ví + ví mẹ) | `wallets.js:78-82` khaDungVi; `orders.js:1191-1206` gọi `ghiVi` (`wallets.js:116-148`): quà trước, thưởng theo tỉ lệ (`viKhach.js:20-24`) | `pos_wallets.balance/thuong/qua/total_spent`; `pos_balance_transactions` 'purchase' | `/toi`, `/nhap-ma-bill`, `/gift-card/nhap` trả `so_du_vi` 3 nghĩa (P11) |
| 17 | Làm tròn tiền mặt | `lamTron.js:12-18` ✓ (khách TK luôn lên → ví; vãng lai ≤500 xuống, >500 lên → 'cho'); gọi `orders.js:1132`, `giuCho.js:44-46`, `manKhach.js:255, 275`; không tròn đơn nạp / gift (`lamTron.js:21`) | `pos_orders.lam_tron, tien_le_trang_thai` (`:1253`) | client CHÉP `BanHang/tinh.js:22-37` (đã có `thu_LAMTRON1` canh) |
| 18 | Lẻ vào ví / tiền thừa | `orders.js:1264-1269`: 'vao_vi' → ghiVi 'tien_le'; 'cho' → ghiMaBill; nhận sau `nhapMaBill.js:40-41, 64-70` | `pos_balance_transactions` 'tien_le' / 'tien_thua' | — |
| 19 | Tiền mặt / CK thực thu, trả lại | tiền mặt thật = `cash_amount + lam_tron`; CK = `con_lai`, webhook phải khớp đúng số (`thanh-toan.js:254`); trả lại `orders.js:1138-1139` / phiên `giuCho.js:195-198` | `pos_orders.cash_amount (chưa tròn), cash_received, change_amount, transfer_amount` | biểu thức `cash_amount + lam_tron` CHÉP 6 nơi (P6) |
| 20 | Điểm lúc bán | `diemThat.js:62-74` tienHangDiem (giá dòng × hệ số, làm tròn xuống một lần) ✓; `:83-88` tienTinhDiem; `:10-15` tienTraDon = `min(tiền trả − quà, total) − ship` (tiền mặt CHƯA tròn — đúng QĐ 16.12 "điểm trên tiền hàng trước làm tròn"); `orders.js:76-88` `floor(tong/per)` | `pos_point_transactions` 'earn' (`orders.js:1457-1463`); `pos_orders.tien_hang_diem` | báo giá `diem_du_kien` TÍNH LẠI (`orders.js:1094`); giá dòng CHÉP 3 nơi (P13) |
| 21 | Hệ số điểm món / đợt nhân điểm | `orders.js:555`, `topping.js:78`; `heSoBan` lấy max, trần 10 (`diemThat.js:35-36`) | `pos_order_items.tich_diem` | — |
| 22 | Điểm qua mã bill (nhân đơn đầu) | `nhanDiem.js:28-45` tinhDiemNhanMa: `diemGoc = floor(tienDiem/per)`, cộng `round(diemGoc×heSo)` hoặc `round(diemGoc×(heSo−1))`; `signup-codes.js:152-180` | `pos_point_transactions` (ghiDiemMaBill) | công tắc tích điểm đọc 2 kiểu (P14) |
| 23 | Hoàn có duyệt (TM / CK / vào TK) | trần `hoan/duLieu.js:43-46` tranHoan; `tienDaTra.js:41-92` tienMatHoan / daTraSauHoan / soTienHoan; vào ví chia TM/CK `hoan/duLieu.js:126`; trừ điểm `diemThat.js:166-191` (khongAm) | `pos_hoan_tien`; `pos_balance_transactions` 'refund'; `pos_point_transactions` adjust | trần hoàn CHÉP 4 nơi (P5) |
| 24 | Hoàn ví kiểu cũ | `refunds.js:135, 178` soTienHoan | `pos_refund_requests`; sổ ví 'refund' | trừ điểm không chặn âm (đúng QĐ 20.12 "chỉ hoàn có duyệt dừng ở 0") |
| 25 | Đền bù | `tienDaTra.js:16-36` tienDaTraTheoDong; trần `damages.js:223-228` | `pos_damage_logs.refund_amount`; sổ ví 'compensation' (khách có SĐT) | khách lẻ: ghi số nhưng không dòng tiền (P5) |
| 26 | Huỷ | `orders.js:1860-1868` chiaHoan; `:1880` phần tiền mặt; `:1889-1917` huyTienLe; điểm `:2157-2166` truDiemDon | sổ ví 'refund' / `pos_hoan_tien_mat` | — |
| 27 | Làm lại | `kho/lamLai.js:2` không đụng tiền / điểm / ví; chỉ giá vốn `:110-126` | `kho_lam_lai.gia_von` | — |
| 28 | Gift card | bán `orders.js:651-674` (`khach_tra×sl`, không tròn, 0 điểm, chỉ tiền thật `viKhach.js:82-87`); nhập `utils/giftCard.js:142-156` (`vao_tk`, thưởng = `vao_tk − khach_tra`) | `pos_gift_card`; sổ ví 'gift_card' | `total_topup` gồm thưởng ở nạp, không ở gift (ghi nhận, không lệch tiền) |
| 29 | Nạp ví | đơn nạp `orders.js:631-647, 1310-1315` (vào ví `vao_tk`, thưởng = `vao_tk − khach_tra`); nạp tay `wallets.js:210-219` | sổ ví 'topup' | két đơn thử (P1) |
| 30 | Thẻ hạng | `membershipStatus.js:34-55`; `orders.js:604-613` `cardPrice = goi.gia`; chỉ tiền mặt / CK | `pos_membership_purchases.price_paid` (`:1444-1449`) | huỷ hoàn đủ giá (ghi nhận) |
| 31 | Đơn kênh sàn | `kenh/tinh.js:11` giá kênh; `:23-29` phí / thuế / dự kiến về; INSERT riêng `kenh/duLieu.js:95-98` (không qua taoDon) | `pos_don_kenh`; `pos_orders.total = san_tra` | `discount = 0` dù `total = subtotal − giam_quan` (P12) |
| + | Hộ kinh doanh (DONVI) | `ho/tinh.js:46-51` hoTheoGio; phiên lấy hộ lúc tạo (`giuCho.js:107, 138`), đơn theo phiên (`:206`) | `ho_id` trên `pos_orders`, `pos_phien_thanh_toan`, vài dòng sổ ví | **chưa nơi nào đọc** (P3b) |

## 3. Nơi HIỆN / GHI — đọc số đã lưu hay tính lại

| # | Nơi | Số hiện · file:dòng | Nguồn |
|---|---|---|---|
| H1 | Lưới món quầy | giá hạng + đợt `BanHangMoi.jsx:273-276, 542, 569`; `BanHang/tinh.js:77-101` giaLuatB | CHÉP (chỉ hiện) |
| H2 | Giỏ quầy | dòng giỏ `BanHangMoi.jsx:581-585` (số máy chủ khi khớp, không thì `tinhGio` `BanHang/tinh.js:128-149`); các dòng giảm + tổng `:632-640, 247` | tinh-thu; dự phòng CHÉP |
| H3 | Thu tiền quầy | trừ TK / còn lại `BanHangMoi.jsx:254` (`chiaTra`); tiền mặt sau tròn `:255`, `ThuTien.jsx:30-31, 60`; trả lại / còn thiếu `ThuTien.jsx:78-95` | TÍNH LẠI ở quầy, phiên máy chủ kiểm lại (`:403`) |
| H4 | Màn xong quầy | tổng `ManKetThuc.jsx:51` (`GET /orders/:id`); trả lại `:53`; "còn …" sau trừ TK `:56` ← `soDuSauDon` (`BanHang/tinh.js:40-41`) | P10b: số dư cũ lúc chọn khách |
| H5 | Màn khách | món + tổng `manKhach.js:185-203` (chạy lại taoDon chiTinh `:176`); lúc thu QR `:233-234` (phiên); tiền mặt `:270-279` (`tienMatThu`); Cảm ơn `:254-262` | TÍNH LẠI cùng hàm |
| H6 | Hoá đơn in (2 liên), in lại, trạm in, App | máy chủ `routes/hoaDon.js:121-189` dungHoaDon (export) → client `utils/hoaDon.js:225-342` dungHoaDon + `danhSachTo` (`:364-367`); trạm in `hangDoiIn.js:230-242`; App `dongHoaDon.js:15, 60-63` (nạp đúng file client) | MỘT hàm dựng; trong đó: giảm mã suy ngược `routes/hoaDon.js:116`, thành tiền dòng `(hạng ?? gốc)×sl` `:170` ✓, phí gốc ghép `utils/hoaDon.js:213-218`, THANH TOÁN = `total + lam_tron` `routes/hoaDon.js:101-108`, tiền mặt `+lam_tron` `utils/hoaDon.js:271` |
| H7 | Bill dự phòng | `InvoicePrint.jsx:289-314`, `InvoicePreview.jsx:350-353, 411-420, 487-495`, `utils/hoaDon.js:202-206` | CHÉP |
| H8 | Tem / phiếu pha chế | `inPhieu.js` không in tiền | — |
| H9 | Lịch sử đơn | tổng từng đơn `DanhSachDon.jsx:45`; dòng "n đơn · tiền" `donGop.js:62-65` (Σ total tự lọc); `todayStats` máy chủ `orders.js:148-167` (đếm cả đơn huỷ, client không dùng) | CHÉP vị từ doanh thu |
| H10 | Chi tiết đơn | `Orders.jsx:581-583, 608-649, 654-693`; tiền mặt `+lam_tron` `:664`; gợi ý đền `:237-243` | đọc cột + CHÉP |
| H11 | Nhật ký đơn | `don-mo-rong.js:82-86` (câu từ `o.total`); ghi `nhatKyDon.js:17-27` | đọc |
| H12 | Báo cáo ngày / kỳ | `reports.js:35-50` ✓ SUM cột theo `sqlTinhDoanhThu`; thực thu `:100, 104` (`doiSoat.soSach`); hoàn / thuần `:96-107`; top món `:70-84` (giá gốc) | P2 |
| H13 | Đối soát | `doiSoat.js:144-167` tienTheoSo ✓; `tongHop :170-275`; `soSach :282-317`; `soKet :320-336`; luật `:403-513` | đọc sổ |
| H14 | Két đơn thử | `utils/donThu.js:85-98` tienMatTheoNgay ✓ (ghi "CÙNG công thức doiSoat") | P1 |
| H15 | Sổ ví | quầy `wallets.js:276-292` → `ViKhach.jsx:144-145`; App `/vi` `lichSuVi.js:39-52`; đối soát ví `wallets.js:327-345` | đọc sổ |
| H16 | Sổ điểm | `diemKhach.js:9-28` → `/loyalty` (`loyalty.js:38-48`) và App `/diem` (`kh/index.js:471-474`) | đọc sổ |
| H17 | App — báo giá | `donApp.js:286-315`: `giam[]` (dot · hang · gio_vang · ma_giam · voucher · voucher_ship · ma_ahamove), `tam_tinh`, `tong`, `phi_giao` (ghép), `diem_du_kien`, `qua_chao_mung_dung_duoc` | chiTiet của taoDon |
| H18 | App — đơn | `POST /don` `tong, giu_vi, con_lai` (`donApp.js:347`); `GET /don` `tong, da_tra, giam` (`:441-545`); `GET /don/:ma` `mon[]` ✓ (`:566-579`) + `hoa_don[]` (H6); `/toi so_du_vi` (`kh/index.js:373`); `/nhap-ma-bill` (`nhapMaBill.js:94-95`) | đọc + TÍNH LẠI (`giamCuaThan` `donApp.js:466-476` cho đơn chưa trả) |
| H19 | Thông báo khách | `thongBao.js:28, 134`, `thong_bao/luat/gioVang.js:16` — không câu nào chứa số đồng (agent grep 0 kết quả); `thong_bao_tien_ve` (`donApp.js:107-115`) có số tiền | đọc |

## 4. Bất biến đã có (`cong_cu/gia_lap/bat_bien.js`, 21 cái) và chỗ còn trống

Đã có: I1–I9, I11–I22 (mô tả đầu file đó). **Chưa bất biến nào canh:** `total = subtotal − discount + shipping_fee`; Σ `pos_order_items.total_price` = `subtotal`;
`change_amount = cash_received − (cash_amount + lam_tron)`; bill / màn khách / App khớp đơn đã ghi; `ho_id` của đơn = hộ của phiên. → bộ kiểm việc này phủ.

## 5. Phát hiện (KHÔNG sửa trong việc này — ghi để chủ quán / chat xếp việc)

| # | Loại | Nội dung (file:dòng) | Mức |
|---|---|---|---|
| P1 | có thể lỗi | Két **đơn thử**: `utils/donThu.js:97-98` ✓ cộng MỌI dòng 'topup' tiền mặt; `doiSoat.js:152-153` ✓ chỉ cộng dòng `order_id IS NULL`. Đơn gói nạp trả tiền mặt có `order_id` → `donThu` đếm hai lần (một từ đơn, một từ dòng nạp), dù chú thích ghi "CÙNG công thức". | cần xem |
| P2 | có thể lỗi | Báo cáo ngày `reports.js:40-43` ✓: "Tiền mặt" = SUM(`cash_amount`) chưa cộng `lam_tron`, trong khi "Thực thu" (`:100`) có; không có cột ví mẹ → Σ các cách trả ≠ doanh thu khi có ví mẹ / làm tròn. | cần xem |
| P3 | có thể lỗi | App `GET /don/:ma` `mon[]` (`donApp.js:572` ✓): `don_gia = flash‖tier‖unit` nhưng `thanh_tien = total_price` (giá GỐC × SL) → `don_gia × so_luong ≠ thanh_tien` khi có giảm; đơn chưa trả thì `don_gia` = giá gốc. Hai nhánh hai nghĩa. | cần xem |
| P3b | chưa làm | `ho_id` ghi mà **không nơi nào đọc** (grep `server/` chỉ thấy câu ghi + `ho/tinh.js:63`); bill luôn in hộ 1. Đúng sổ việc DONVI-1 "sau khai trương" — bộ kiểm chỉ canh "số về đúng hộ" ở cột. | ghi nhận |
| P4 | có thể lệch 1đ | Giá hạng làm tròn hai kiểu (`uuDai.js:86` theo dòng → `tier_discount`; `:93` theo ly → `tier_unit_price`, nơi điểm / hoàn / bill đọc). Ví dụ tính tay: giá đợt 38.250đ, hạng 7 %: giảm theo dòng `round(2.677,5) = 2.678`, theo ly `38.250 − round(35.572,5) = 2.677` → lệch 1đ. Sổ quyết định **chưa chốt** cách làm tròn → `## Câu hỏi` Q2. | cần chốt |
| P5 | CHÉP | Trần hoàn "đã trả − đã hoàn − đền" dựng 4 nơi: `tienDaTra.js:86-90`, `damages.js:226-228`, `hoan/duLieu.js:43-46`, `tienDaTra.js:130-135` (kết thúc gói, đọc sổ ví, bỏ `pos_hoan_tien`). Đền khách lẻ ghi `refund_amount` mà không dòng tiền, huỷ sau vẫn trừ (`tienDaTra.js:88-90`). | dọn sau |
| P6 | CHÉP | `cash_amount + lam_tron` viết tay 6 nơi: `doiSoat.js:145, 196`, `utils/donThu.js:89-93`, `utils/hoaDon.js:271`, `Orders.jsx:664`, `InvoicePreview.jsx:495`. | dọn sau |
| P7 | TÍNH LẠI | Mã giảm cắt hai lần với hai cơ sở: `uuDai.js:34, 45` theo món thường, rồi `orders.js:970-973` ✓ theo `subtotal` (gồm gói / thẻ / nạp). Lần hai thừa. | dọn sau |
| P8 | TÍNH LẠI | Phí giao gốc ghép `shipping_fee + giam_ship + giam_aha` ở 3 nơi (`donApp.js:310`, `utils/hoaDon.js:213-218`, `BanHangMoi.jsx:638`) vì `chiTiet` không trả phí gốc. | dọn sau |
| P9 | CHÉP | Client chép luật giá để hiện: `giaLuatB` so đợt / hạng **theo ly** (`BanHang/tinh.js:94-101`) còn máy chủ **theo dòng** (`uuDai.js:88`) → lưới món có thể hiện khác giỏ khi SL > 1. Có lưới chặn lúc thu (`BanHangMoi.jsx:403`). | dọn sau |
| P10 | có thể lỗi | Chốt phiên theo `tao_luc` cho Giờ vàng / đợt / voucher, nhưng hạng (`orders.js:795`) và hạn mã (`getToday()`, `:726`) theo giờ CHỐT → hạng / mã hết hạn giữa lúc tạo QR và lúc tiền về: tổng lệch → phiên lỗi → tiền vào ví. (Suy luận từ code; bộ kiểm có ca thử.) | cần xem |
| P10b | hiển thị | Màn xong quầy: "còn …" sau trừ TK tính từ số dư lúc chọn khách (`BanHang/tinh.js:40-41`), không đọc `balance_after`. | dọn sau |
| P11 | LỆCH NGHĨA | `so_du_vi` App: `/toi` = khả dụng (`kh/index.js:137-140`), `/nhap-ma-bill` = `pos_wallets.balance` thô (`nhapMaBill.js:91`), `/gift-card/nhap` = số sau ghi (`utils/giftCard.js:155`). | cần xem |
| P12 | LỆCH NGHĨA | `discount_amount`: cột DB = tổng giảm, phản hồi tạo đơn = mã + giảm ô mã (`orders.js:1101, 1543`). Đơn sàn `discount = 0` dù `total = subtotal − giam_quan` (`kenh/duLieu.js:95-98`). | ghi nhận |
| P13 | CHÉP | Giá dòng `(flash‖tier‖unit)×q` viết lại ở `diemThat.js:63`, `diemThat.js:129`, `tienDaTra.js:19`, `Orders.jsx:237`; hạn điểm theo quý `orders.js:81-86` ↔ `signup-codes.js:299-304`. | dọn sau |
| P14 | CHÉP | Công tắc tích điểm: `tienMoiDiem` chỉ nhận `'true'` (`diemThat.js:46-49`), `nhanDiem.js:33-40` nhận cả `'1'`. | dọn sau |

## 6. Chưa đọc (nói thẳng)
`giaoHang.maChoDon` / `ghiChuyenDon` thân hàm; `ghiDiemMaBill`; `maBill.ghiMaBill`; `kho/banHang.truKhoDon`; `Kenh/BaoCaoKenh.jsx`; `docKhach.js`; toàn bộ
`InvoicePreview.jsx`; `voucherCode.kiemVoucherDon`; màn thu nợ / màn thẻ hạng của client.

**Đã kiểm trích dẫn (22.12, máy):** 331 trích `file:dòng` trong file này — mọi file có thật, mọi số dòng nằm trong file (0 lỗi, sau khi ghi đủ
thư mục cho 5 tên trùng: `routes/hoaDon.js` ↔ `utils/hoaDon.js`, `BanHang/tinh.js`, `utils/dotGiam.js`, `utils/donThu.js`, `utils/giftCard.js`).
Soi nội dung 28 dòng mẫu do agent trích (ngoài các dòng ✓): 28/28 đúng hàm / biểu thức được nói tới. Dòng không ✓ còn lại chưa soi từng dòng.
