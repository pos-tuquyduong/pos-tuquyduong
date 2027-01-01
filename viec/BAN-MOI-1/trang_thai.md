# BAN-MOI-1 — trạng thái

## Ảnh hưởng
- ĐỔI: mọi trả lời /api/pos thêm tiêu đề `X-Ban` (tên tệp mã quầy đang phục vụ); trang quầy, trang đăng nhập, màn khách tự tải lại khi đã cũ và vừa chuyển màn, hoặc màn để yên chưa ai chạm (trước khi tải hỏi máy chủ một câu: /auth/me khi có phiên, /health khi chưa); dòng "Cổng QR" ở Cài đặt chỉ nói về hộ đang bán; nút ≥ 40 px trên máy tính bảng cảm ứng (điện thoại giữ 44 px); ba hàng đầu thẻ Giờ vàng xuống dòng được; chữ hiện "Chi Mai" → "Linh Mai".
- GIỮ NGUYÊN: cách chọn kho lúc test, đường tiền, `/api/kh`, `/api/chimai`, mã `chi_mai`, tên trang trong tệp sao lưu, quán một hộ (không có `cac_ho`), máy chủ vẫn trả đủ các hộ trong `cac_ho`, máy tính dùng chuột giữ cỡ nút cũ.
- Việc mở song song: không nhánh nào đụng cùng tệp (PR mở chỉ #228 cũ).

## Chỗ vá → đột biến
- BV-KHONG-NOI-BAN · VS-KHONG-CO-BAN-CUNG-GAN · BV-BO-TEP-KIEU · BV-KHONG-CHO-DU-LAU · BV-KHONG-DEM-LAI · BV-LUI-MOC · BV-BO-YEN · BV-BO-DA-CHAM · VS-MAN-KHACH-KET · BV-CHUONG-CAM · BV-MAT-KHACH · BV-BO-BAN · BV-BO-CHUA-LUU · BV-BO-HOP · BV-TRAM-IN · BV-TAI-DON · BV-LUU-GIA · BV-API-KHONG-XET · BV-CAT-LOI-GHI · VS-GUI-XONG-VAN-BAN · BV-GIO-KHONG-BAO · BV-MAT-MANG-VAN-TAI · BV-KHONG-XET-LAI · BV-CAU-HOI-MUON · BV-KHONG-HOI-PHIEN · BV-LAN-CHUOT · BV-CHAM-KHONG-NHO · BV-KHONG-HOI-CHUONG · BV-KHONG-HOI-KEM · BV-DOI-MAN-KHONG-XET · BV-VE-LAI-LA-TAI · BV-HOP-THIEU-LOP · BV-HOP-THIEU-CO-DINH · VS-ANH-CHAO-LA-HOP · VS-DIEN-THOAI-TUT-44 · BV-QR-CA-HAI-HO · BV-QR-KHONG-NOI-HO

Đột biến 37/37 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: CHƯA ĐẠT, 2 nặng + 6 vừa. Gốc chung: coi "không ai chạm 3 phút" là rảnh, trong khi màn đang làm dở. Đã đổi luật: đã chạm màn nào thì không tự tải ở màn đó; hỏi được máy chủ rồi mới tải; đếm lời ghi đang bay; không tải khi chuyển màn mang theo khách; bộ nhận hộp thêm `.bh-lop` và khung cố định; điện thoại giữ 44 px; bản chỉ đổi CSS cũng nhận ra.
Lần 2: 8 lỗi lần 1 đã hết; còn 1 vừa (câu hỏi của màn trước về muộn làm mất khách đã chọn) + nhẹ. Đã sửa: nhớ lượt chuyển màn, hỏi /auth/me khi có phiên, lăn chuột là đang đọc. Không sửa: chuyển VỀ màn Bán hàng thường không tự tải vì màn đó gửi lời ghi ngay lúc mở; sang màn khác là tải.

## Phát hiện (chưa làm)
- Ba nút góc màn Bán hàng chữ 10 px: là cỡ đã chốt với nút 58 px (thu_GIAODIEN5 D2b, thu_TAMDUNGBH1 C1). Thử 11 px / 62 px thì viên thông báo ở máy 390 px chỉ còn 31 px → giữ nguyên.
- AuthContext xoá phiên khi /auth/me hỏng vì bất kỳ lý do gì, kể cả mất mạng: bấm F5 lúc mất mạng là bị đăng xuất (có từ trước).

```
VIỆC:        BAN-MOI-1 — quầy tự lên bản mới; cảnh báo QR theo hộ; chỉnh nhỏ giao diện
ĐÃ SỬA:      server/utils/banQuay.js, index.js, settings.js; client utils/banMoi.js, api.js, components/TuCapNhat.jsx, hoQuay.js, ManChay.jsx, CongQr.jsx, GioVang.jsx, index.css; chữ Linh Mai ở 6 tệp; dựng lại client/dist
BÀI THỬ:     thu_BANMOI1 (68), CONGHO1 (58), DOCBAOCAO1 (102), NDAPI1 (90) trên code gốc → ĐỎ; sau sửa → XANH
ĐÃ RÀ K4:    grep "Chi Mai" trong client/src + server; grep lớp nền hộp và position fixed viết thẳng → bộ nhận hộp; vùng KHÔNG đổi ghi ở Ảnh hưởng
CHƯA KIỂM:   iPad, iPhone, PC quầy thật; lúc Render đổi bản thật
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 1 (màn đã có người chạm là đang làm dở, không suy từ thời gian) · BỎ 0
```

SOÁT LẦN CUỐI: chat soát thay

Bộ kiểm đầy đủ trên dc70df547 (trước khi xếp lại commit, cùng nội dung): 294 PASS · 1 FAIL (thu_BOMANCU1 A2b: một chữ trong chú thích). Đã đổi chữ đó ngay sau đó (client/dist không đổi byte nào), thu_BOMANCU1 xanh lại; bộ kiểm đầy đủ trên HEAD do cổng PR chạy.

HEAD ĐÃ KIỂM: 5e4c4d941
