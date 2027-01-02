# TEM-LY-2 — trạng thái

## Ảnh hưởng
- ĐỔI: mẫu tem dán ly (`components/InPhieu.jsx` Tem, `utils/inPhieu.js` dungTem / xepTem); số ly đếm theo cả đơn; `hoa_don` của QUẦY có thêm khối `tem` (tên gọi, cách nhận, bốn số cuối nếu giao hàng); màn In bill & tem có ô số giờ từng nhóm + xem thử tem; màn Chữ gửi khách có bốn ô mới nhóm "Tem ly"; bộ in đã lưu có thêm `gio_ngon` khi chủ quán gõ giờ.
- GIỮ NGUYÊN: bill, phiếu pha chế, mọi số tiền, `/api/kh` và bill trong App (`dungHoaDon` không có khối `tem`), lời gọi khách trong thông báo (`goiKhach`), khổ tem, lọc nhóm in tem, in lại từng ly, nhãn IN LẠI, dải LÀM LẠI, chương trình trạm in ở máy Windows (không phải cài lại).
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng, không đụng tệp nào ở đây.

## Chỗ vá → đột biến
@DOTBIEN@

## Soát độc lập
@SOAT@

## Phát hiện (chưa làm)
- 1. `cong_cu/thu_COLY1.js` ca H1b đỏ sẵn trên main (danh sách trường thiếu `uu_dai_gv_sap`, `uu_dai_dot`); bài này không nằm trong bộ kiểm. Sửa ở DON-KY-THUAT.
- 2. Lệnh in tem đã nằm trong hàng đợi lúc quầy lên bản mới chưa có khối `tem` → tem đó không có tên và cách nhận, món vẫn đủ.
- 3. Đơn tại quầy không phân biệt uống tại chỗ / mang về nên tem chỉ ghi "Tại quầy".
