# TEM-LY-2 — trạng thái

## Ảnh hưởng
- ĐỔI: mẫu tem dán ly (`components/InPhieu.jsx` Tem, `utils/inPhieu.js` dungTem / xepTem); số ly đếm theo cả đơn; `hoa_don` của QUẦY có thêm khối `tem` (tên gọi, cách nhận, bốn số cuối nếu giao hàng); màn In bill & tem có ô số giờ từng nhóm + xem thử tem; màn Chữ gửi khách có bốn ô mới nhóm "Tem ly"; bộ in đã lưu có thêm `gio_ngon` khi chủ quán gõ giờ.
- GIỮ NGUYÊN: bill, phiếu pha chế, mọi số tiền, `/api/kh` và bill trong App (`dungHoaDon` không có khối `tem`), lời gọi khách trong thông báo (`goiKhach`), khổ tem, lọc nhóm in tem, in lại từng ly, nhãn IN LẠI, dải LÀM LẠI, chương trình trạm in ở máy Windows (không phải cài lại).
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng, không đụng tệp nào ở đây.

## Chỗ vá → đột biến
- BV-KHONG-BAN · BV-HO-TEN-DAY-DU · BV-CAT-LAN-ANH · BV-GIU-HO · BV-ANH-ANH · BV-GIU-VAN · BV-HO-CUOI · BV-HO-CUOI-KHONG-DAU · BV-VAN-ANH · BV-KHONG-DAU · BV-HO-THIEU · BV-SDT-TRONG-TEN · BV-SO-NGAN-TRONG-TEN · BV-GHI-CHU-THANH-TEN · BV-TEN-PHONG-LA-GHI-CHU · BV-HUYNH-LA-HO · BV-PHONG-302 · BV-SO-TOAN-KHO · BV-VI-TRI-KHONG-BO · BV-TEN-CONG-LA-GHI-CHU · BV-CAT-CHU-THUONG · BV-DAU-GACH · BV-KHONG-DANH · BV-KHACH-MOI · BV-CHI-XUNG-HO · BV-CUNG-SO-KHAC-NGUOI · BV-GOI-SO · BV-TO-CHUC · BV-CHU-HOA · BV-GOI-DAI · BV-CHI-CHI · BV-XUNG-NGUOI-DAT · BV-SO-NGUOI-DAT · BV-SDT-O-QUAY · BV-APP-THANH-QUAY · BV-SAN-LAY-KHACH-QUAY · BV-LOI-KHO-NEM · BV-BILL-APP-CO-TEM · BV-HOA-DON-THIEU-TEM · BV-SO-LY-TUNG-MON · BV-DEM-CA-BANH · BV-HO-TEN-TREN-TEM · BV-NHAN-MAT · BV-GIO-NHOM-KHAC · BV-GIO-LE-DAU-CHAM · BV-GIO-VO-HAN · BV-GIO-0 · BV-NGAY-BAN-KHI-LAM-LAI · BV-CAU-NHAC-KHI-CHUA-CO-GIO · BV-AN-VAN-IN · BV-CHU-TU-VIET-BI-BO · BV-KHONG-THU · BV-KHONG-THU-NGANG · BV-NHAN-IN-LAI-MOT-DONG · BV-CHU-GIO-HOA · BV-VE-MAT-KHACH · BV-VE-MAT-IN-LAI · BV-VE-MAT-DAU · BV-VE-MAT-COMBO · BV-VE-MAT-SO-DON · BV-KHONG-XEP · VS-LUON-NHO · BV-MAT-GHI-CHU · BV-MAT-TOPPING · BV-LUU-GIO-SAI

Đột biến 65/65 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: 2 nặng (trường mới chưa khai ở bộ khớp tiền; số điện thoại gõ trong ô tên lọt ra tem), 5 vừa (họ ít gặp, ghi chú sau tên, xưng hô, giao hộ cùng số, bài thử chưa soát đủ dòng), 6 nhẹ. Đã sửa.
Lần 2: 2 nặng do cách sửa lần 1 (tên gõ "Nguyễn thị lan", tên Công / Chung bị cắt), 1 vừa, 4 nhẹ. Đã sửa: bỏ luật cắt theo chữ thường, chỉ cắt cụm ghi chú chắc chắn; khoá bằng 2.300 cách gõ tên.
Lần 3: ĐẠT, chỉ còn nhẹ; đã sửa luôn M1, M2, M3, M5 và phần lớn M4.

## Phát hiện (chưa làm)
- 1. `cong_cu/thu_COLY1.js` ca H1b đỏ sẵn trên main (danh sách trường thiếu `uu_dai_gv_sap`, `uu_dai_dot`); bài này không nằm trong bộ kiểm. Sửa ở DON-KY-THUAT.
- 2. Màn In bill & tem mở sẵn từ trước rồi bấm Lưu sẽ ghi đè cả bộ in, mất số giờ vừa gõ ở máy khác (khổ tem cũng đã như vậy từ trước).
- 4. `{gio}` chỉ dùng ở dòng CUỐI tem; gõ vào dòng đầu thì không có số.
- 3. Đơn tại quầy không phân biệt uống tại chỗ / mang về nên tem chỉ ghi "Tại quầy".
- 5. Ghi chú nhân viên gõ sau tên mà máy không biết ("Chị Lan cạnh chợ") vẫn lẫn vào tên trên tem. Không kê hết được; gõ ghi chú trong ngoặc hoặc sau dấu gạch thì tem bỏ đúng.

```
VIỆC:        TEM-LY-2 — tem dán ly mới
ĐÃ SỬA:      server/utils/temDon.js (mới), routes/hoaDon.js, utils/hangDoiIn.js, thong_bao/loiGoi.js (tách hàm, hành vi cũ); client utils inPhieu.js, hoaDon.js, chuKhach.js; components InPhieu, InvoicePrint, HopLamLai; pages InvoiceSettings, TramIn/VeTrang, CaiDat/ChuKhach; ban_mau_pos; cong_cu/khop/bang_noi.js
BÀI THỬ:     thu_TEMLY2 (113) + 6 bài cũ sửa vì hành vi chủ quán duyệt đổi: trên code gốc → ĐỎ; sau sửa → XANH (bang_chung_do.txt)
ĐÃ RÀ K4:    grep dungTem / dungBoIn: ba đường in đều truyền hoa_don.tem; ManKetThuc chỉ đếm số tem. Khẳng định không đổi: xem mục Ảnh hưởng (người soát so 3.000 đơn: bill, phiếu pha chế giống hệt)
CHƯA KIỂM:   máy in nhiệt thật, độ đọc của chữ nhỏ trên tem quá chật (nhiều topping + ghi chú dài)
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 1 (ca G70: 2.300 cách gõ tên) · NGUYÊN TẮC 1 (luật đoán chữ của người dùng: thử cả bảng cách gõ thường gặp trước khi siết) · BỎ 0
```

## Bài học
- Luật cắt ghi chú theo chữ thường sau chữ hoa làm mất tên của người gõ điện thoại. Luật đoán ý người gõ chỉ cắt cái CHẮC CHẮN không phải tên; không chắc thì giữ.
- Bài thử có phần vẽ bằng Chromium phải in CÙNG số ca khi máy không có Chromium, ghi rõ phần chưa đo.

SOÁT LẦN CUỐI: ĐẠT

Bộ kiểm đầy đủ: 299 PASS · 0 FAIL. Bản mẫu quầy: 582 đạt · 0 hỏng.
Cổng GitHub lần 1 đỏ A16: máy GitHub không có Chromium nên bài thử in ít hơn 3 ca. Đã sửa cho số ca bằng nhau ở mọi máy (chỉ đổi bài thử, mã chạy thật không đổi).

HEAD ĐÃ KIỂM: b3dc39415
