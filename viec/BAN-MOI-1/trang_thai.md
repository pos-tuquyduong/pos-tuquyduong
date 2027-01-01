# BAN-MOI-1 — trạng thái

## Ảnh hưởng
- ĐỔI: mọi trả lời /api/pos thêm tiêu đề `X-Ban` (tên tệp mã quầy đang phục vụ); trang quầy, trang đăng nhập, màn khách tự tải lại khi đã cũ và đang rảnh / vừa chuyển màn; dòng "Cổng QR" ở Cài đặt chỉ nói về hộ đang bán; nút ≥ 40 px trên máy tính bảng cảm ứng; ba hàng đầu thẻ Giờ vàng xuống dòng được; chữ 11 px ở hàng trên màn Bán hàng; chữ hiện "Chi Mai" → "Linh Mai".
- GIỮ NGUYÊN: cách chọn kho lúc test, đường tiền, `/api/kh`, `/api/chimai`, mã `chi_mai`, tên trang trong tệp sao lưu, quán một hộ (không có `cac_ho`), máy chủ vẫn trả đủ các hộ trong `cac_ho`, máy tính dùng chuột giữ cỡ nút cũ.
- Việc mở song song: không nhánh nào đụng cùng tệp (PR mở chỉ #228 cũ).

## Chỗ vá → đột biến
- banQuay.js, index.js: BV-KHONG-NOI-BAN · VS-KHONG-CO-BAN-CUNG-GAN
- banMoi.js: BV-KHONG-CHO-DU-LAU · BV-KHONG-DEM-LAI · BV-LUI-MOC · BV-BO-RANH · BV-BO-GO-DO · BV-CHUONG-CAM · BV-BO-BAN · BV-BO-CHUA-LUU · BV-BO-HOP · BV-TRAM-IN · BV-TAI-DON · BV-LUU-GIA
- api.js, hoQuay.js, TuCapNhat.jsx: BV-API-KHONG-XET · BV-GIO-KHONG-BAO · BV-CHAM-KHONG-DEM · BV-GO-KHONG-NHO · BV-KHONG-HOI-CHUONG · BV-DOI-MAN-KHONG-XET · BV-VE-LAI-LA-TAI
- CongQr.jsx, settings.js: BV-QR-CA-HAI-HO · BV-QR-KHONG-NOI-HO

Đột biến 23/23 BẮT, đối chứng xanh.
