# BAN-MOI-1 — trạng thái

## Ảnh hưởng
- ĐỔI: mọi trả lời /api/pos thêm tiêu đề `X-Ban` (tên tệp mã quầy đang phục vụ); trang quầy, trang đăng nhập, màn khách tự tải lại khi đã cũ và vừa chuyển màn, hoặc màn để yên chưa ai chạm (trước khi tải hỏi máy chủ một lời GET /health); dòng "Cổng QR" ở Cài đặt chỉ nói về hộ đang bán; nút ≥ 40 px trên máy tính bảng cảm ứng (điện thoại giữ 44 px); ba hàng đầu thẻ Giờ vàng xuống dòng được; chữ 11 px ở hàng trên màn Bán hàng; chữ hiện "Chi Mai" → "Linh Mai".
- GIỮ NGUYÊN: cách chọn kho lúc test, đường tiền, `/api/kh`, `/api/chimai`, mã `chi_mai`, tên trang trong tệp sao lưu, quán một hộ (không có `cac_ho`), máy chủ vẫn trả đủ các hộ trong `cac_ho`, máy tính dùng chuột giữ cỡ nút cũ.
- Việc mở song song: không nhánh nào đụng cùng tệp (PR mở chỉ #228 cũ).

## Chỗ vá → đột biến
- BV-KHONG-NOI-BAN · VS-KHONG-CO-BAN-CUNG-GAN · BV-BO-TEP-KIEU · BV-KHONG-CHO-DU-LAU · BV-KHONG-DEM-LAI · BV-LUI-MOC · BV-BO-YEN · BV-BO-DA-CHAM · VS-MAN-KHACH-KET · BV-CHUONG-CAM · BV-MAT-KHACH · BV-BO-BAN · BV-BO-CHUA-LUU · BV-BO-HOP · BV-TRAM-IN · BV-TAI-DON · BV-LUU-GIA · BV-API-KHONG-XET · BV-CAT-LOI-GHI · VS-GUI-XONG-VAN-BAN · BV-GIO-KHONG-BAO · BV-MAT-MANG-VAN-TAI · BV-KHONG-XET-LAI · BV-CHAM-KHONG-NHO · BV-KHONG-HOI-CHUONG · BV-KHONG-HOI-KEM · BV-DOI-MAN-KHONG-XET · BV-VE-LAI-LA-TAI · BV-HOP-THIEU-LOP · BV-HOP-THIEU-CO-DINH · VS-ANH-CHAO-LA-HOP · VS-DIEN-THOAI-TUT-44 · BV-QR-CA-HAI-HO · BV-QR-KHONG-NOI-HO

Đột biến 34/34 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: CHƯA ĐẠT, 2 nặng + 6 vừa. Gốc chung: coi "không ai chạm 3 phút" là rảnh, trong khi màn đang làm dở. Đã đổi luật: đã chạm màn nào thì không tự tải ở màn đó; hỏi được máy chủ rồi mới tải; đếm lời ghi đang bay; không tải khi chuyển màn mang theo khách; bộ nhận hộp thêm `.bh-lop` và khung cố định; điện thoại giữ 44 px; bản chỉ đổi CSS cũng nhận ra.
