# KHO-GON-3 — trạng thái

## Ảnh hưởng
- ĐỔI: màn /kho (một trang bốn nhóm, mỗi mục một màn, lớp màn nằm trên đường dẫn); danh sách Nguyên liệu gộp Tồn kho + Nguyên liệu; Thành phẩm dạng dòng; Cài đặt kho tách sáu mục; mũi tên chung `NutLui.jsx` (đi thẳng tới đích thì thế chỗ màn đang mở, tải lại trang vẫn lùi đúng, bấm hai lần chỉ lùi một lớp); menu chính hỏi khi đang gõ dở ở màn con; thẻ của mục Việc nằm trên đường dẫn; cửa đọc mới GET /api/pos/kho/tom-tat; câu đọc "đơn còn hàng chưa về" gộp nhiều đơn.
- GIỮ NGUYÊN: cách tính tồn, lô, phiếu, duyệt, in, quyền ghi, mã chống bấm hai lần, mốc kiểm kê; `/api/kh`, `/api/chimai`; dấu trang cũ `/kho?muc=…`, `?the=`, `?muc=phieu&phieu=`; trường trả về của /kho/goi-y-nhap. Không bước nâng cấp CSDL.
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng, không đụng tệp nào ở đây.

## Chỗ vá → đột biến
- BV-CUA-AI-CUNG-VAO · BV-NHAN-VIEN-THAY-TIEN · BV-VAI-LUON-QUAN-LY · VS-QUAN-LY-MAT-PHAN · BV-SAP-HET-CA-NGUNG · VS-SAP-HET-BO-NGUONG · BV-DON-NHAN-DU-VAN-DEM · BV-DON-CHO-DUYET-DEM · BV-CHUOI-SUA-DUT · BV-PHIEU-HUY-VAN-TINH · BV-HOI-TUNG-DON · BV-DEM-TOPPING · BV-DEM-MON-TAT · BV-HOM-QUA-TINH · BV-HAO-HUT-30 · BV-BKK-KHONG-DO · BV-KHO-GIAY-MOT-LOAI · BV-MOT-HONG-HONG-HET · BV-LOI-GIAU · BV-DOI-TEN-MUC · BV-QUYEN-LE-MO-KHO · BV-HAO-HUT-CHO-NV · BV-GIA-BAN-BO-QUYEN · BV-DAU-TRANG-NL · BV-MAN-CON-LACH · BV-SO-AM · BV-NV-THEM-NL · BV-NV-SUA-LOAT · BV-PHIEU-QUEN-MUC · BV-IN-PHIEU-LAC · BV-LUI-KHONG-THE-CHO · BV-LUI-MAN-DAU · BV-LUI-QUEN-SAU-TAI-LAI · BV-LUI-BUA · BV-LUI-HAI-LOP · BV-TIEN-LAI-CHET-MUI-TEN · BV-QUET-CA-BANG-PHIEU · BV-MAN-QUEN-SO · BV-HAN-MUC-HOI-MAI · BV-CHAM-O-HOI-OAN · VS-DINH-MUC-KHONG-HOI · BV-QUY-CACH-HOI-OAN · BV-PHIEU-THOI-HOI-OAN · BV-PHIEU-MO-SUA-HOI-OAN · BV-NHAP-LO-VANG-RA · VS-XUAT-XONG-KHONG-VE · BV-GO-DO-KHONG-HOI · BV-MENU-KHO-KHONG-HOI · VS-MENU-HOI-OAN · BV-PHA-CHE-HOI-OAN · BV-LUI-MUON · BV-HINH-LA · BV-DO-HET · BV-MAT-CHU-CO-DINH · BV-CHO-DUYET-KHONG-HIEN · BV-LAN-COT · BV-LOI-CHE-TRANG · BV-HOI-KHI-AN · BV-TIM-CO-DAU · BV-NOI-KHONG-KHI-DANG-DOC · BV-SAP-HET-MAN · BV-HAN-NGUOC · BV-NV-TAI-DU-LIEU-SUA · BV-NGUNG-LEN-DAU · BV-O-KIEM-KE-CAO · BV-NUT-DAY-BI-CHE · BV-MUI-TEN-DONG-PHIEU · BV-KIEM-THUA-TRUONG · BV-CHIEU-CU · BV-CAI-DAT-DO-HET

Đột biến 70/70 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: 1 nặng (bấm "Kho" trên menu lúc đang sửa thì mất, không hỏi), 3 vừa (nhập lô xong văng khỏi thẻ; đọc đơn đang về 150 câu; bài thử xanh oan), 6 nhẹ. Đã sửa 9, để lại 1 (Phát hiện 1).
Lần 2: 2 vừa (năm màn còn quên hỏi; mũi tên chết sau khi bấm Tiến), 2 nhẹ (câu đọc đơn không theo chỉ mục; câu báo sai khi thêm món). Đã sửa hết.
Lần 3: các lỗi trước đã hết; còn 1 vừa (lưu xong hoặc bấm Thôi vẫn bị hỏi oan ở Phiếu, Mức cần giữ, Quy cách), 2 nhẹ. Bảo mật ĐẠT.
Vòng sửa 4 (LUAT_XAY_APP 6.5: còn lỗi không đụng tiền, điểm, ví, bảo mật): sửa đúng các chỗ lần 3 nêu, thêm 5 ca chạy hành vi G1–G5 và 6 đột biến; chat soát thay.

## Phát hiện (chưa làm)
- 1. Nhận hàng, Phát sinh có nhiều bước: mũi tên trên màn về bước trước, còn nút quay lại của điện thoại / trình duyệt ra thẳng trang Kho (như trước nay).
- 2. Nút quay lại của trình duyệt khi đang gõ dở vẫn không hỏi được (cả quầy, không riêng Kho).
- 3. `thu_COLY1.js` H1b, `thu_XOAMON1.js` A5 đỏ sẵn trên main (cùng lỗi trên bản gốc), không do việc này.

```
VIỆC:        KHO-GON-3 — màn Kho gọn như trang Cài đặt
ĐÃ SỬA:      server/kho/tomTat.js (mới), duong.js, nhapHang.js, duLieu.js; client pages/Kho/*, pages/QuanLy/NhomMuc.jsx (mới), pages/Viec/*, components/NutLui.jsx, Layout.jsx; dựng lại client/dist
BÀI THỬ:     thu_KHOGON3 (76) + 27 bài cũ sửa theo chỗ mới: trên code gốc → ĐỎ; sau sửa → XANH (bang_chung_do.txt)
ĐÃ RÀ K4:    grep mọi tệp màn Kho có ô gõ (ca E16 canh) · mọi nơi dùng NutLui, docConLaiDon, "Kho › Thiết lập", /kho?muc= → đã xử lý hết; khẳng định không đổi: xem mục Ảnh hưởng
CHƯA KIỂM:   iPhone, iPad, PC quầy thật; tốc độ trên Turso thật; cử chỉ vuốt lùi của điện thoại
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 1 (ca E16: màn Kho mới có ô gõ mà quên hỏi trước khi rời → đỏ) · NGUYÊN TẮC 1 (dời trạng thái màn lên đường dẫn thì bấm lại đúng mục đó trên menu thành RỜI màn) · BỎ 0
```

SOÁT LẦN CUỐI: chat soát thay
SOÁT BẢO MẬT: ĐẠT

Bộ kiểm đầy đủ: 296 PASS · 1 FAIL (thu_BOMANCU1 A2b: một chú thích ở NutLui.jsx dùng chữ bị cấm). Đã đổi chữ chú thích, chạy lại bài đó xanh; mã chạy không đổi (client/dist giống từng byte). Bộ kiểm đầy đủ trên HEAD do cổng PR chạy.

HEAD ĐÃ KIỂM: d6e9dd3d4
