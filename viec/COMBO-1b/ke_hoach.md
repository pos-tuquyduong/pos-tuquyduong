# Kế hoạch COMBO-1b — combo ở quầy (Cài đặt · Bán hàng · bill · tem · màn khách · Lịch sử đơn)

Phiếu cho chạy thẳng, không dừng chờ duyệt. Code đã đọc ở HEAD `5acd4b6`.

## 1. Phương án từng phần (chọn cách ít dòng nhất mà đủ nghiệm thu)

| Phần | A (chọn) | B (bỏ) — vì sao |
|---|---|---|
| D1 giá lẻ `le` chụp lúc tạo phiên | `combo.moCombo` trả `le[]`; `orders.js` ghi `le` vào `comboChup`; `moCombo` dùng `ct.le` khi đủ ô và > 0, không thì tra giá như cũ. ~8 dòng, 2 file | Chụp cả bảng giá món vào phiên — thừa, đổi khuôn dữ liệu |
| D2 báo giá mềm khi có mã % + Giờ vàng / hai voucher % | Dời nửa "mã" của khối combo lên trước phép chặn Giờ vàng; lỗi `VOUCHER_PHAN_TRAM_*` của giỏ có combo ở `tinh-thu` đổi sang lời `COMBO_CHI_VOUCHER_TIEN`. ~10 dòng, 1 file | Bỏ luôn 400 cho mọi giỏ — đổi luật giỏ thường (cấm) |
| A form combo | `FormCombo.jsx` mới (khối ô + cách giảm + mua kèm), `ChuongTrinh.jsx` thêm chọn Kiểu + kênh. 1 file mới ~150 dòng, 1 file sửa | Màn thứ hai — phiếu cấm |
| B giỏ combo | Dòng combo là MỘT phần tử của `gio` (`combo_id`, `combo`, `chon`), các hàm thuần trong `tinh.js` hiểu nó. `KhungCombo.jsx` mới dùng lại lưới topping của `KhungChonMon.jsx`. | Trải combo thành nhiều dòng giỏ có mã nhóm — mọi thao tác giỏ (sửa SL, xoá, gộp) phải theo nhóm, dài hơn và dễ sót |
| B3 dòng nền xanh | Gọi `tinh-thu` riêng cho một dòng combo, vẽ số máy chủ trả | Màn tự tính — phiếu cấm |
| C bill | `dungHoaDon(…, { gomCombo })` mặc định TẮT; `danhSachTo` (quầy, in lại, trạm in) bật. | Sửa thẳng `dungHoaDon` — làm đổi `hoa_don[]` của `/api/kh` (`dongHoaDon.js` ghép theo vị trí) → cấm |
| C tem | `duLieuVe` gắn `order.combo`, `dungTem` thêm chữ tên combo theo `combo_so` | Thêm cột tên combo vào dòng hàng — đổi DB |
| C màn khách | `manKhach.dungTuThan` gom theo `combo_so` của số máy chủ | Gom ở màn vẽ — hai chỗ vẽ, hai lần viết |
| C Lịch sử đơn | `donQuay.COT_MON` + `COT_SO_MON` đếm một combo = một món, ghi tên combo kèm món bên trong | Gom ở client — client chỉ nhận chuỗi |
| C làm lại / đền | `lamLai.docDon` thêm `trong_combo`; hộp đền lọc `combo_so == null` | — |
| C6 báo cáo | `reports.js` thêm `so_ly_combo`, `Reports.jsx` vẽ dòng nhỏ khi > 0 | — |

## 2. Quy ước dữ liệu ở giỏ

Dòng combo: `{ key, combo_id, combo:<một mục của /dang-chay>, product_name, quantity, note, chon:[{ o, product_id, co, topping }], topping: [], unit_price: combo.gia }`.
Gửi máy chủ đúng `{ combo_id, quantity, note, chon: [{ o, product_id, co, topping }] }` — không giá, không chênh, không tên.
Giá hiện trên dòng giỏ = Σ số máy chủ của các dòng cùng `combo_so`; chưa có số thì hiện giá combo của `/dang-chay` (giá niêm yết), không cộng gì.
Cùng combo + cùng lựa chọn + cùng ghi chú → cộng số lượng.

Bill: dòng combo = Σ tiền các dòng MÓN của combo; món bên trong thụt vào, không tiền, món đổi có "(+10.000đ)"; topping trong combo vẫn là dòng con có tiền như topping
thường. Cộng các dòng có tiền = tổng đơn như trước.

## 3. Ca thử ↔ nghiệm thu

Bài mới `cong_cu/thu_COMBO1b.js` (server thật + hàm thuần client), `ban_mau_pos/thu/thu_combo.js`, `cong_cu/ban_sao/kich_ban/19_combo.js`.

| Nghiệm thu | Ca |
|---|---|
| Giỏ gửi đúng dạng, không gửi tiền | G1 thân combo khớp BẰNG từng khoá · G2 gộp cùng lựa chọn · G3 khác lựa chọn / topping / ghi chú → dòng riêng · G4 vị trí dòng và `lines` khi có combo cạnh món topping |
| Tự gỡ voucher | V1 mã % + combo → `ma_loi_code`, tổng không giảm · V2 voucher % ví + combo → `voucher_loi` · V3 voucher tiền giữ · V4 câu báo có tên mã + lý do + "chưa bị tính là đã dùng" · V5 giỏ thường không đổi câu |
| D2 | D2a Giờ vàng + mã % + combo → 200, gỡ · D2b hai voucher % + combo → 200, gỡ bằng lời combo · D2c giỏ KHÔNG combo + Giờ vàng + mã % → vẫn 400 như cũ · D2d POST thật vẫn từ chối |
| D1 | D1a tạo phiên → đổi giá món mặc định → chốt, từng dòng đúng số lúc tạo phiên · D1b phiên cũ không có `le` → như hôm nay · D1c đổi giá món lên rất cao / phần chia ra 0 → vẫn chốt được |
| Bill một dòng | B1 một dòng combo + con, tổng khớp · B2 in lại "IN LẠI · LẦN n", chữ lúc bán khi combo đổi tên · B3 `ct_khong_diem` dưới dòng combo · B4 `dungHoaDon` không cờ (đường `/api/kh`) y như gốc |
| Tem đủ ly | T1 2 combo × 2 ly = 4 tem, có tên combo · T2 món không cần tem không in · T3 đơn thường không có khoá `combo` |
| Màn khách, Lịch sử đơn | M1 màn khách một dòng + con · M2 `mon_tom` / `item_count` · M3 đơn thường y như cũ |
| Làm lại, hoàn / đền | L1 món trong combo có `trong_combo`, đơn thường không có khoá · L2 hộp đền không mời món trong combo |
| Báo cáo | R1 `so_ly_combo` đúng số ly |
| K5 | đơn thường / chương trình người / gói / đơn sàn: các hàm thuần trả y như gốc; bài cũ chạy nguyên |
| Cài đặt | F1 quy đổi % / số tiền → `gia` · F2 thân lưu đúng · F3 lỗi hiện đúng chỗ (trình duyệt) |
| Bản sao toàn hệ | kịch bản 19: tạo combo → tiền mặt → QR → làm lại → huỷ, Đối soát khớp |

Đột biến ở `viec/COMBO-1b/dot_bien.py`: mỗi chỗ vá một `BV-` hoặc `VS-`, có đối chứng.

## 4. Ảnh hưởng (LUAT §9.1)

- **ĐỔI:** `combo.js`, `orders.js` (GET chi tiết + `item_count` + D1 / D2), `donQuay.js`, `hangDoiIn.js`, `manKhach.js`, `reports.js`, `lamLai.js`; client: Cài đặt › Chương trình,
  Bán hàng, bill, tem, màn khách, Đơn, Báo cáo, hộp làm lại; bản mẫu.
- **GIỮ NGUYÊN:** `/api/kh` và `HOP_DONG_API_KH.md`; `dongHoaDon.js`; luật chia tiền, luật voucher của 1a; `settings.js`, `giuCho.js` (CONG-HO-1 đang đụng — không cần sửa, chỉ ghi
  chuỗi JSON có sẵn); màu quầy và dòng hộ trên bill (DONVI-1b); đường đơn sàn; dữ liệu đơn cũ; phiên thanh toán đang dở không có `le`.
- **Ngoài Phạm vi, chỉ ghi Phát hiện:** `customers-v2.js` `mon_tom_tat`, `reports.js` `item_count` nếu lệch, App KH (COMBO-1c).

## 5. Đường song song phải canh (K4)

Tự gỡ voucher có HAI đường ở quầy (`tinh-thu` và giá màn khách ghép đẩy về) → một hàm câu báo dùng chung. `item_count` có hai chỗ (`donQuay.donChoTuTruoc`, `orders` danh sách) → một
hằng. `dungHoaDon` gọi từ `danhSachTo`, xem trước mẫu bill, giỏ sàn, `dongHoaDon` → chỉ `danhSachTo` bật cờ. Dòng giỏ được đọc ở `datDong`, `tpCanTrongGio`, `soDongMayChu`, `viTriMayChu`,
`khoaTinh`, `thanTinhThu`, `tinhGio`, `kiemTraNap`, `layDonRieng` → rà đủ từng hàm.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)

Đơn thường · topping · cỡ · Giờ vàng · thẻ · nạp · lấy từ gói · đơn sàn · mã % không có combo · voucher tiền với combo · phiên cũ chưa có `le` · đền một món thường trong đơn có combo ·
chương trình theo người cũ (lưu lại không mất gì).

## 7. Soát kế hoạch (agent phụ, 4 câu)

1. **Ra ngoài phạm vi?** Không. `damages.js` ngoài Phạm vi nên máy chủ vẫn nhận lệnh đền một món trong combo — chỉ màn không mời; ghi Phát hiện. D2 chỉ mềm ở
   `tinh-thu`, POST thật giữ như cũ.
2. **Cách ngắn hơn?** Một hàm `soDongCua` cho mọi chỗ đếm dòng giỏ; một hằng `COT_SO_MON` cho hai chỗ đếm món — đã làm.
3. **Ca còn thiếu (đã thêm):** khoá hỏi giá đổi khi đổi món / topping (G5) · nhóm Combo chỉ hiện khi có, `het_hang`, mua kèm, mở lại sửa (kịch bản 19) · màn báo nguyên câu
   `COMBO_KHONG_GOP` (B7) · D1 khi món mặc định mất giá (D1d) · form đổi Kiểu, lưu lại chương trình theo người (F) · hai đường tự gỡ (V4).
4. **Đường song song sót (đã xử lý ở client):** bill dự phòng `InvoicePrint`, phiếu pha chế, bảng chi tiết đơn, màn chọn voucher của khách. Ngoài Phạm vi: xem Phát hiện trong `trang_thai.md`.
