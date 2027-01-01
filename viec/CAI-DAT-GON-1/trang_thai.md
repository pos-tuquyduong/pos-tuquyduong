# CAI-DAT-GON-1 — trạng thái

## Ảnh hưởng
- ĐỔI: trang /quan-ly (8 nhóm, danh sách, chữ "đang đặt thế nào"); cửa đọc mới GET /api/pos/settings/tom-tat; tên nút "Thông tin & giờ mở", "Nhãn món", "Quảng cáo", "Gửi thông báo", "Tài khoản", "Nhật ký Cài đặt"; ba mục trước đây không có nút nay có: Trạm in, Chữ gửi khách, và hai thẻ rời (Trạng thái quán, Dọn dữ liệu thử) thành mục trong nhóm; Trạm in, Giao hàng, In bill & tem, nút Hoàn tiền theo kiểu chung; khối Hộ kinh doanh ở Thông tin quán chỉ còn cho người được trao `qt_ho_kenh`; chủ quán không còn dòng chỉ đường.
- GIỮ NGUYÊN: mọi đường dẫn, mã thẻ `?the=`, quyền mở từng màn (client) và quyền ghi (máy chủ), cách in, hàng đợi in, đường tiền, `/api/kh`, `/api/chimai`, cửa GET /settings cũ. `hangDoiIn.js` chỉ xuất thêm hàm `tramSong` đã có.
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng (không đụng tệp nào ở đây). Không có bước nâng cấp CSDL.

## Chỗ vá → đột biến
- BV-CUA-KHONG-VE · BV-NHAN-VIEN-THAY · VS-QUAN-LY-RONG · BV-QUAN-LY-THAY-PHAN-CHU · BV-PIN-KHONG-DO · BV-BIA-GIO · BV-FLASH-LUON-BAT · VS-MA-HET-HAN-NAY · BV-MA-HET-HAN · BV-MA-DA-TAT · BV-NHAN-DAI · BV-NHAN-AN · BV-NGAY-NGHI · BV-TRAM-LUON-CHAY · BV-SAO-LUU-TRE · BV-LO-BAM · BV-LO-PIN · BV-MOT-HONG-HONG-HET · BV-LOI-GIAU · BV-SAI-TEN-PHAN · BV-MAT-MUC · BV-NOI-QUYEN · BV-LAC-QUYEN-THE · BV-LAC-TEN · BV-TIM-RA-HO · BV-PIN-NHAC-TEN · BV-QUAN-LY-KHONG-TRAO · BV-QR-NEU-HO · BV-QR-LUON-HIEN · BV-DO-HET · BV-KHONG-DO · BV-HINH-LA · BV-BAO-LOI-CHE-TRANG · BV-QR-CHO-MOI-NGUOI · BV-MAU-CUNG · BV-HOAN-TIEN-HANG-RIENG · BV-HOAN-TIEN-HO-QUYEN · BV-NUT-NHO

Đột biến 38/38 BẮT, đối chứng xanh.

## Soát độc lập
@@SOAT@@

## Phát hiện (chưa làm)
- `thu_THONGBAOKM1.js` U5 đỏ sẵn trên main từ QUYEN-THEM-1 (bài không nằm trong bộ kiểm nên không ai thấy). Đã sửa ca cho đúng luật mới. Các bài khác cùng cảnh, không nằm trong bộ kiểm và đang đỏ sẵn: VIECDUYET1, ANHAPP1 (B4j), LOINHO1 (C1) — cần một việc riêng rà lại: đưa vào bộ kiểm hoặc bỏ.

```
VIỆC:        CAI-DAT-GON-1 — xếp lại trang Cài đặt, đồng bộ màn lệch kiểu
ĐÃ SỬA:      server/utils/tomTatCaiDat.js, routes/settings.js; client pages/QuanLy/*, CaiDat/*, Settings, Orders, InvoiceSettings, TramIn/*, GiaoHang/*, index.css; dựng lại client/dist
BÀI THỬ:     thu_CAIDATGON1 (41) + 19 bài cũ sửa theo chữ / bố cục mới: trên code gốc → ĐỎ; sau sửa → XANH (bang_chung_do.txt)
ĐÃ RÀ K4:    so 28 đường + quyền của trang cũ với trang mới (không lệch); grep "hộ kinh doanh|đổi hộ|linh mai" trong client/src → còn ở chỗ đúng (Cài đặt riêng, phiếu thuế, đơn của hộ kia)
CHƯA KIỂM:   iPad, iPhone, PC quầy thật; máy in thật sau khi đổi kiểu màn Trạm in (không đổi lệnh in)
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 1 (bài thử không nằm trong bộ kiểm thì đỏ cũng không ai biết) · BỎ 0
```
