# CAI-DAT-GON-1 — trạng thái

## Ảnh hưởng
- ĐỔI: trang /quan-ly (8 nhóm, danh sách, chữ "đang đặt thế nào"); cửa đọc mới GET /api/pos/settings/tom-tat; tên nút "Thông tin & giờ mở", "Nhãn món", "Quảng cáo", "Gửi thông báo", "Tài khoản", "Nhật ký Cài đặt"; ba mục trước đây không có nút nay có: Trạm in, Chữ gửi khách, và hai thẻ rời (Trạng thái quán, Dọn dữ liệu thử) thành mục trong nhóm; Trạm in, Giao hàng, In bill & tem, nút Hoàn tiền theo kiểu chung; khối Hộ kinh doanh ở Thông tin quán chỉ còn cho người được trao `qt_ho_kenh`; chủ quán không còn dòng chỉ đường. Máy chủ khoá cùng luật: GET /ho, GET /ho/nhat-ky chỉ chủ quán hoặc người được trao `qt_ho_kenh` (trước: ai có Cài đặt quán); GET /settings → cong_qr chỉ nói hộ đang bán, không tên, với người khác. "Đổi hộ ngay" (POST /ho/doi-tay, cần PIN chủ quán) giữ nguyên ở máy chủ.
- GIỮ NGUYÊN: mọi đường dẫn, mã thẻ `?the=`, quyền mở từng màn (client) và quyền ghi (máy chủ), cách in, hàng đợi in, đường tiền, `/api/kh`, `/api/chimai`, cửa GET /settings cũ. `hangDoiIn.js` chỉ xuất thêm hàm `tramSong` đã có.
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng (không đụng tệp nào ở đây). Không có bước nâng cấp CSDL.

## Chỗ vá → đột biến
- BV-CUA-KHONG-VE · BV-NHAN-VIEN-THAY · VS-QUAN-LY-RONG · BV-QUAN-LY-THAY-PHAN-CHU · BV-PIN-KHONG-DO · BV-BIA-GIO · BV-FLASH-LUON-BAT · VS-MA-HET-HAN-NAY · BV-MA-HET-HAN · BV-MA-DA-TAT · BV-NHAN-DAI · BV-NHAN-AN · BV-NGAY-NGHI · BV-TRAM-LUON-CHAY · BV-SAO-LUU-TRE · BV-LO-BAM · BV-LO-PIN · BV-MOT-HONG-HONG-HET · BV-LOI-GIAU · BV-SAI-TEN-PHAN · BV-MAT-MUC · BV-NOI-QUYEN · BV-LAC-QUYEN-THE · BV-LAC-TEN · BV-TIM-RA-HO · BV-PIN-NHAC-TEN · BV-QUAN-LY-KHONG-TRAO · BV-QR-NEU-HO · BV-QR-LUON-HIEN · BV-DO-HET · BV-KHONG-DO · BV-HINH-LA · BV-BAO-LOI-CHE-TRANG · BV-QR-CHO-MOI-NGUOI · BV-MAU-CUNG · BV-HOAN-TIEN-HANG-RIENG · BV-HOAN-TIEN-HO-QUYEN · BV-NUT-NHO · BV-LICH-HONG-NOI-NGHI · BV-MA-CHUA-TOI · BV-VOUCHER-HET-LUOT · BV-DIEM-BANG-0 · BV-CT-HET-HAN · BV-GOI-NAP-TAT · BV-QC-TAT · BV-QC-HET-HAN · BV-NHU-CAU-AN · BV-CO-LY-AN · BV-MAY-THU-HOI · BV-NGUOI-DA-KHOA · BV-DOT-KHONG-CHAY · BV-DOT-SAP · BV-HANG-TAT · BV-KENH-TAT · BV-DANH-GIA-NGUOC · BV-GIAO-HANG-NGUOC · BV-LUON-BAN-THAT · BV-SAO-LUU-BAN-SAO · BV-HO-AI-CUNG-XEM · BV-NK-HO-AI-CUNG-XEM · BV-TEN-HO-RA-CUA · BV-HO-KIA-RA-CUA · VS-CHU-MAT-TEN · BV-KHOA-HO-CA-LO · BV-KHOA-HO-TUNG-CAI · VS-CHU-MAT-KHOA · BV-MAT-TEN-CU

Đột biến 67/67 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: không nặng, 4 vừa: đếm cả voucher đã dùng hết; lúc test báo sao lưu trễ oan; tìm "nhân viên" không ra và bài thử cũ bị đổi chữ theo; 11 phần tóm tắt chưa có ca khoá chữ. Nhẹ: thứ hết hạn vẫn đếm, giờ mở hai ca hiếm, tích điểm khác luật lúc bán, mất viền ô đang gõ, ô chọn màu bị bóp, chữ chỉ đường cũ. Đã sửa hết; khoá thêm hai cửa đọc hộ ở máy chủ (người soát nêu: mới kín trên màn).
Lần 2: 4 lỗi vừa lần 1 đã hết, chức năng ĐẠT; còn 1 vừa: cửa /settings vẫn đưa các khoá ho_* (lịch hộ, tiền đầu két) cho mọi nhân viên (có sẵn từ trước). Đã khoá ở cả hai cửa đọc, thêm ca A16d và 3 đột biến.
Lần 3 (chỉ soát bản vá đó): ĐẠT, bảo mật ĐẠT.

## Phát hiện (chưa làm)
- Nhật ký Cài đặt (quyền `xem_nhat_ky_cai_dat`, chủ quán trao) vẫn có dòng "Thông tin quán › Hộ kinh doanh" kèm giá trị cũ → mới; lọc `cua = 'ho_kd'` ở việc kế tiếp. Ô pháp lý "Tên hộ kinh doanh" ở Thông tin quán là giấy tờ của quán hiện trên App, giữ.
- thu_DONVI1a G0b: ca cũ cho quản lý xem hộ (Q4) đổi theo lời chủ quán 01.01.2027.
- `thu_THONGBAOKM1.js` U5 đỏ sẵn trên main từ QUYEN-THEM-1 (bài không nằm trong bộ kiểm nên không ai thấy). Đã sửa ca cho đúng luật mới. Các bài khác cùng cảnh, không nằm trong bộ kiểm và đang đỏ sẵn: VIECDUYET1, ANHAPP1 (B4j), LOINHO1 (C1) — cần một việc riêng rà lại: đưa vào bộ kiểm hoặc bỏ.

```
VIỆC:        CAI-DAT-GON-1 — xếp lại trang Cài đặt, đồng bộ màn lệch kiểu
ĐÃ SỬA:      server/utils/tomTatCaiDat.js, routes/settings.js; client pages/QuanLy/*, CaiDat/*, Settings, Orders, InvoiceSettings, TramIn/*, GiaoHang/*, index.css; dựng lại client/dist
BÀI THỬ:     thu_CAIDATGON1 (54) + 22 bài cũ sửa theo chữ / bố cục mới: trên code gốc → ĐỎ; sau sửa → XANH (bang_chung_do.txt)
ĐÃ RÀ K4:    so 28 đường + quyền của trang cũ với trang mới (không lệch); grep "hộ kinh doanh|đổi hộ|linh mai" trong client/src → còn ở chỗ đúng (Cài đặt riêng, phiếu thuế, đơn của hộ kia)
CHƯA KIỂM:   iPad, iPhone, PC quầy thật; máy in thật sau khi đổi kiểu màn Trạm in (không đổi lệnh in)
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 1 (bài thử không nằm trong bộ kiểm thì đỏ cũng không ai biết) · BỎ 0
```

SOÁT LẦN CUỐI: ĐẠT
SOÁT BẢO MẬT: ĐẠT

Bộ kiểm đầy đủ trên ea3cf343d: 294 PASS · 2 FAIL (thu_CT1a D1, thu_KHSDT1 D12: hai ca dò chữ ở vị trí cũ của nút). Đã sửa hai ca theo chỗ mới, chạy lại xanh; mã quầy không đổi từ lần đó. Bộ kiểm đầy đủ trên HEAD do cổng PR chạy.

HEAD ĐÃ KIỂM: 204aa2ebc
