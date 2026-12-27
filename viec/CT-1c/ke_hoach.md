# CT-1c — Kế hoạch (nút chương trình ở Bán hàng, giỏ hai phần, bill chương trình)

Luật tiền không đổi. Máy chủ chỉ đổi cách chạy ở MỘT chỗ (mục 8 của phiếu). Số liệu trên màn đều lấy từ `tinh-thu`.

## 1. Chọn phương án từng phần

| Phần | A | B | Chọn |
|---|---|---|---|
| Logic giỏ hai phần | File mới `BanHang/chuongTrinh.js` (hàm thuần: tách phần, món hợp lệ, đảo món, lý do nút mờ), màn chỉ gọi. ~90 dòng | Viết thẳng trong `BanHangMoi.jsx`. ~70 dòng, không thử được bằng hàm | **A** — thử được từng luật, cùng khuôn `combo.js` |
| Vẽ giỏ | Một hàm vẽ dòng `veDong(d, vt, sl)` dùng cho cả giỏ thường và giỏ hai phần; vị trí dòng máy chủ do hàm tách phần trả | Một nhánh vẽ riêng cho giỏ chương trình | **A** — không có hai bản vẽ dòng |
| Bill quầy / App | Bố cục chương trình là MẶC ĐỊNH của `dungHoaDon`; bill App truyền `ctGon: true` giữ y dòng cũ (`ct_giam`, `ct_khong_diem`) | Đổi cả bill App | **A** — phiếu cấm đổi `/api/kh`; hợp đồng ghi `gach` = giá gốc của món có giá HẠNG, còn lại rỗng |
| Tiền dòng bill | Máy chủ thêm `thanh_tien_ct` = (giá hạng ?? `gia_ct`) × SL ở dòng đơn chương trình; `thanh_tien` giữ nguyên | Đổi nghĩa `thanh_tien` | **A** — bill App đang đọc `thanh_tien`; màn không tự nhân |
| Phiên đang chờ (mục 8) | `ct_chup` thêm `mon_khong` = mã món / topping của ĐƠN đang bật công tắc lúc tạo phiên; chốt đọc bản chụp. Phiên cũ không có khoá → như cũ | Thêm cột | **A** — phiếu: không đổi CSDL |
| Nhãn ở màn Đơn + thẻ khách | Tên chương trình đứng đầu chuỗi món (`COT_MON`, `COT_MON_THE` ở `donQuay.js`) | Cột riêng + sửa `DanhSachDon.jsx`, `Customers.jsx` (NGOÀI phạm vi) | **A** — 1 chỗ, ra đủ 3 màn, không đụng câu đọc danh sách DONVI-1c đang sửa |
| Giá dòng ở chi tiết đơn | Dùng lại `giaDaTra` đã có trong `Orders.jsx` (flash → hạng → `gia_ct`) | Thêm trường `gia_tra` ở `dongChiTiet` | **A** — không có hai phép tính giá đã trả |
| Voucher ở màn khách | `manKhach.baoGio`: giỏ mang chương trình không cho voucher → danh sách rỗng, bỏ mã đã chọn; cho voucher → chỉ voucher tiền cả đơn | Để nguyên (khách bấm được voucher mà quầy không dùng → hai màn khác số) | **A** — phiếu mục 5 "chỉ nối nếu thiếu"; không đụng đường ghi tiền |

Ước lượng: client ~260 dòng, máy chủ ~20 dòng, bản mẫu ~110 dòng, bài thử ~600 dòng.

## 2. Hành vi chi tiết

**Nút.** Một hàng dưới ô khách, mỗi chương trình một nút ảnh + tên; không có chương trình → không vẽ hàng. Lý do mờ (thứ tự): kênh sàn · đang bật giao hàng · gói nạp · gift
· thẻ thành viên · combo. Đang bật thì nút luôn bấm được (để bỏ). Giỏ có dòng "Đang bật <tên> · Bỏ" (chương trình bị tắt giữa chừng vẫn bỏ được).
Khi bật: ẩn tab Combo / Nạp / Gift / Thẻ và ô giao hàng; bỏ mã + voucher đang chọn nếu chương trình không cho.

**Bỏ chương trình ở:** bấm lại nút · bỏ khách · đổi sang khách KHÁC (giấy tờ của người khác) · đơn mới · đổi kênh · thu xong. "Xoá hết" món thì giữ.

**Tách phần** giống hệt `kiemDonCt`: đi theo thứ tự giỏ, dòng SL > 1 nằm vắt ngang ranh giới thì tách từng đơn vị. Khi đang bật, thêm một món trùng chỉ gộp với dòng nằm TRỌN
ngoài phần miễn (gộp vào dòng miễn sẽ đẩy món miễn khác xuống phần giảm).

**Món hợp lệ** (chỉ để mờ thực đơn / nhãn đỏ, máy chủ vẫn quyết): không bật công tắc · giá cỡ Thường ≤ giá tối đa · thuộc nhóm / món, hoặc cả hai trống = mọi món không phải topping.

**Voucher.** Không cho → ẩn ô mã + chip, thân không mang voucher. Cho → chỉ chip voucher TIỀN; tổng 0đ và chưa chọn voucher nào → ẩn (đã chọn rồi thì vẫn hiện để bỏ được).

**Bill.** Ô `ct_o` + `ct_da_xem` (chỉ khi đơn ghi đã xem và có tên giấy tờ) dưới tên khách; tiêu đề phần theo dòng ly (topping theo ly của nó); `{so}` = số món thật được miễn trên bill;
hai dòng tiền sau Giá gốc, dòng 0đ thì không in. Miễn 0 món: tiêu đề và dòng tiền cùng dùng `ct_tieu_de_ca_don`. Chương trình giảm 0% (chỉ miễn): không in tiêu đề "giảm 0%".
Tắt điểm: không khối điểm, không ô mã nhận điểm / ưu đãi khách mới; ô mã tiền thừa vẫn in.
Chữ mới KHÔNG gieo ở `database.js` (ngoài phạm vi): `docChu` tự lấy mặc định; `thu_HD1` E6 ghi ngoại lệ đúng 8 khoá.

## 3. Ảnh hưởng (LUAT §9.1)

- **ĐỔI:** giỏ / thực đơn khi đang bật chương trình; bill quầy của đơn chương trình; hai cột chữ món (`mon_tom`, `mon_tom_tat`) của đơn chương trình; `ct_chup` của phiên MỚI có thêm
  `mon_khong`; `GET /hoa-don/:id` thêm `mon[].thanh_tien_ct`, `chuong_trinh.da_xem` (chỉ đơn chương trình); `KHONG_AN` hai bản +6 khoá.
- **PHẢI GIỮ NGUYÊN:** khoá giỏ + thân `tinh-thu` / phiên / báo giỏ khi không có chương trình (từng byte); bill đơn thường, combo, sàn; bill App mọi đơn; phiên cũ không có `mon_khong`;
  công thức chương trình; cột CSDL; `/api/kh` + `PHIEN_BAN`.
- **Song song:** DONVI-1c đụng `Orders.jsx`, `orders.js` (câu đọc danh sách) — việc này không đụng câu đó. Người gác chặn `git ls-remote` nên không tự đọc được nhánh khác; dựa vào phiếu.

## 4. Ca thử ↔ nghiệm thu

| Nghiệm thu | Ca |
|---|---|
| Nút: ảnh + tên, không có → không vẽ, 6 lý do mờ | `thu_CT1c` nhóm A (hàm) · bản mẫu `thu_chuongtrinh` · kịch bản trình duyệt |
| Hỏi giấy tờ / bỏ bước / bấm lại bỏ / mọi đường bỏ | kịch bản trình duyệt + bản mẫu |
| Giỏ hai phần, tách SL, topping theo ly, đảo món, xoá món miễn, nhãn đỏ khoá thu | `thu_CT1c` nhóm B; B so vị trí dòng với `tinh-thu` THẬT |
| Món hợp lệ = máy chủ | nhóm B: từng món, màn nói hợp lệ ⇔ máy chủ nhận làm món đầu |
| Thân gửi đủ 3 đường; không chương trình → y từng byte | nhóm C |
| Mục 8 phiên chờ + bật công tắc món / topping → chốt được, đúng tiền | nhóm D (món, topping, phiên cũ không khoá, đơn mới sau khi bật) |
| Hai người cùng bấm lượt cuối | đã khoá ở `thu_CT1b` E6 / F10 (máy chủ không đổi) — chạy lại |
| Bill 8 dòng, Σ dòng = tổng, tắt / bật điểm, tiền thừa, ẩn 2 dòng, bill App y cũ | nhóm E + `thu_HD1` |
| Số tính tay = máy chủ = giỏ = màn khách = bill = Đối soát, 15 tình huống, hai hộ, hoàn / huỷ trả lượt | bộ khớp `CT01…` (`cong_cu/khop`) |
| Màn Đơn, chi tiết, thẻ khách | nhóm F |
| Bấm thật 390 / 1024 + ảnh | `ban_sao/kich_ban/20_chuong_trinh.js`, `viec/CT-1c/chup_anh.js` |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** đơn thường khi có chương trình đang chạy nhưng không bấm · khách lẻ dùng chương trình · chương trình không cần giấy · chỉ có một món trong khi miễn
hai món · đơn 0đ thu được · đơn chương trình trừ tài khoản / QR · món thường sau khi bỏ chương trình · combo, gói nạp, gift, thẻ sau khi bỏ.

**Đường song song (K4):** `tinh-thu` · phiên · báo giỏ · báo thu (màn khách) — bốn chỗ dựng thân đều qua `thanTinhThu`; `KHONG_AN` hai bản; `COT_MON` + `COT_MON_THE`; bill quầy qua `danhSachTo`,
xem trước ở Cài đặt gọi thẳng `dungHoaDon`; bill App.

## 5. Bổ sung sau khi agent chỉ đọc soát kế hoạch (4 câu)

- `khoaTinh` hiện cộng theo món rồi sắp theo id → đảo món không đổi khoá, giỏ giữ số cũ. Có chương trình thì khoá thêm id chương trình, "đã xem giấy" và THỨ TỰ dòng.
- Máy chủ tách SL > 1 ở phần miễn thành nhiều dòng → so số dòng (`dongMayChu`) và vị trí dòng phải tính theo khối, không theo dòng giỏ.
- Voucher tiền THEO MÓN máy chủ cũng từ chối → loại như voucher %.
- Bill dự phòng (`InvoicePrint` khi không tải được `/hoa-don`) phải chép `gia_ct`, `giam_ct`; `CHU_CT.khong_diem` của combo tắt điểm giữ nguyên chữ dù chủ quán sửa / ẩn `ct_khong_diem`.
- Đơn tắt điểm: `uu_dai = false` ngay ở `dungMaNhanDiem` → bill và màn khách "Cảm ơn" cùng theo.
- `dienChu` / `MAU_DEM` thêm 6 biến; `cong_cu/khop/bang_noi.js` khai mọi trường mới.
- Dòng "tên hộ · MST · địa chỉ" (DONVI-1b) trên bản mẫu + `thu_hoquay.js`. Bỏ ngoại lệ L4b của `thu_CT1b.js`. Ca hết lượt SĐT. Nhãn ở chi tiết đơn (lấy từ `GET /hoa-don/:id` đang gọi sẵn).
  Ca đền (báo sự cố) đơn chương trình. Màu theo tông hộ: chỉ biến, không mã màu đỏ.
- Phiếu viết `da_xem_giay`; máy chủ (CT-1b) đọc `da_xem_giay_to === true` → gửi đúng tên máy chủ đọc.
