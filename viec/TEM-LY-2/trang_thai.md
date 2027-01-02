# TEM-LY-2 — trạng thái

## Ảnh hưởng
- ĐỔI: mẫu tem dán ly (`components/InPhieu.jsx` Tem, `utils/inPhieu.js` dungTem / xepTem); số ly đếm theo cả đơn; `hoa_don` của QUẦY có thêm khối `tem` (tên gọi, cách nhận, bốn số cuối nếu giao hàng); màn In bill & tem có ô số giờ từng nhóm + xem thử tem; màn Chữ gửi khách có bốn ô mới nhóm "Tem ly"; bộ in đã lưu có thêm `gio_ngon` khi chủ quán gõ giờ.
- GIỮ NGUYÊN: bill, phiếu pha chế, mọi số tiền, `/api/kh` và bill trong App (`dungHoaDon` không có khối `tem`), lời gọi khách trong thông báo (`goiKhach`), khổ tem, lọc nhóm in tem, in lại từng ly, nhãn IN LẠI, dải LÀM LẠI, chương trình trạm in ở máy Windows (không phải cài lại).
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng, không đụng tệp nào ở đây.

## Chỗ vá → đột biến
- BV-KHONG-BAN · BV-HO-TEN-DAY-DU · BV-CAT-LAN-ANH · BV-GIU-HO · BV-ANH-ANH · BV-GIU-VAN · BV-HO-CUOI · BV-HO-CUOI-KHONG-DAU · BV-VAN-ANH · BV-KHONG-DAU · BV-HO-THIEU · BV-SDT-TRONG-TEN · BV-SO-NGAN-TRONG-TEN · BV-GHI-CHU-THANH-TEN · BV-TEN-BAN-LA-GHI-CHU · BV-VI-TRI-KHONG-BO · BV-TEN-CONG-LA-GHI-CHU · BV-CAT-CHU-THUONG · BV-DAU-GACH · BV-KHONG-DANH · BV-KHACH-MOI · BV-CHI-XUNG-HO · BV-CUNG-SO-KHAC-NGUOI · BV-GOI-SO · BV-TO-CHUC · BV-CHU-HOA · BV-GOI-DAI · BV-CHI-CHI · BV-XUNG-NGUOI-DAT · BV-SO-NGUOI-DAT · BV-SDT-O-QUAY · BV-APP-THANH-QUAY · BV-SAN-LAY-KHACH-QUAY · BV-LOI-KHO-NEM · BV-BILL-APP-CO-TEM · BV-HOA-DON-THIEU-TEM · BV-SO-LY-TUNG-MON · BV-DEM-CA-BANH · BV-HO-TEN-TREN-TEM · BV-NHAN-MAT · BV-GIO-NHOM-KHAC · BV-GIO-LE-DAU-CHAM · BV-GIO-VO-HAN · BV-GIO-0 · BV-NGAY-BAN-KHI-LAM-LAI · BV-CAU-NHAC-KHI-CHUA-CO-GIO · BV-AN-VAN-IN · BV-CHU-TU-VIET-BI-BO · BV-KHONG-THU · BV-KHONG-THU-NGANG · BV-NHAN-IN-LAI-MOT-DONG · BV-CHU-GIO-HOA · BV-VE-MAT-KHACH · BV-VE-MAT-IN-LAI · BV-VE-MAT-DAU · BV-VE-MAT-COMBO · BV-VE-MAT-SO-DON · BV-KHONG-XEP · VS-LUON-NHO · BV-MAT-GHI-CHU · BV-MAT-TOPPING · BV-LUU-GIO-SAI

Đột biến 62/62 BẮT, đối chứng xanh.

## Soát độc lập
@SOAT@

## Phát hiện (chưa làm)
- 1. `cong_cu/thu_COLY1.js` ca H1b đỏ sẵn trên main (danh sách trường thiếu `uu_dai_gv_sap`, `uu_dai_dot`); bài này không nằm trong bộ kiểm. Sửa ở DON-KY-THUAT.
- 2. Màn In bill & tem mở sẵn từ trước rồi bấm Lưu sẽ ghi đè cả bộ in, mất số giờ vừa gõ ở máy khác (khổ tem cũng đã như vậy từ trước).
- 4. `{gio}` chỉ dùng ở dòng CUỐI tem; gõ vào dòng đầu thì không có số.
- 3. Đơn tại quầy không phân biệt uống tại chỗ / mang về nên tem chỉ ghi "Tại quầy".
